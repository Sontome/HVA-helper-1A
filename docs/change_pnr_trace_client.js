// =====================================================================
// Mẫu client cho Chrome extension (Manifest V3) — gọi API trace đổi vé.
// Dùng WebCrypto có sẵn trong Chrome, không cần thư viện.
//
// Key nhân viên: lưu trong chrome.storage.local (KHÔNG hard-code trong code
// extension). Nhân viên tự dán key ở trang Options lần đầu.
//
// manifest.json cần:
//   "host_permissions": ["https://<API_DOMAIN>/*"]
// =====================================================================

const API_BASE = "https://<API_DOMAIN>"; // TODO: sửa domain API

const enc = new TextEncoder();
const dec = new TextDecoder();
const b64ToBytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export async function getAgentKey() {
  const { agentKey } = await chrome.storage.local.get("agentKey");
  if (!agentKey) throw new Error("Chưa cấu hình key nhân viên");
  return agentKey;
}

async function api(path, { method = "GET", body } = {}) {
  const res = await fetch(`${API_BASE}/change-pnr/trace${path}`, {
    method,
    headers: {
      "X-Agent-Key": await getAgentKey(),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // 401 sai key | 404 không có trace | 409 người khác đang xử lý | 410 hết hạn/đã dùng
    const err = new Error(data.detail || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// Giải mã payload: HKDF-SHA256(agentKey, salt, info=trace_code) -> AES-256-GCM
async function decryptPayload(p, agentKey) {
  const ikm = await crypto.subtle.importKey("raw", enc.encode(agentKey), "HKDF", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: b64ToBytes(p.salt), info: enc.encode(p.info) },
    ikm,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"],
  );
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: b64ToBytes(p.iv), additionalData: enc.encode(p.aad) },
    key,
    b64ToBytes(p.ct),
  );
  return JSON.parse(dec.decode(plain));
}

const norm = (code) => code.trim().toUpperCase().replace(/[\s-]/g, "");

/** Tra cứu trace -> { info, agent, data: {pnr, namelist, replay_steps, expected_price, ...} } */
export async function lookupTrace(code) {
  const r = await api(`/${norm(code)}`);
  const data = await decryptPayload(r.payload, await getAgentKey());
  return { info: r.info, agent: r.agent, data };
}

/** Gửi response AN -> { found, ss_command, same_as_check } */
export const buildSS = (code, anResponse) =>
  api(`/${norm(code)}/build-ss`, { method: "POST", body: { an_response: anResponse } });

/** Gửi PNR sau SS -> { commands: [{pax_type, cmd, need_md}] } */
export const buildFXQ = (code, pnrResponse) =>
  api(`/${norm(code)}/build-fxq`, { method: "POST", body: { pnr_response: pnrResponse } });

/** prices: [{pax_type, raw}] -> { changed, current_price, expected_price, diff } */
export const comparePrice = (code, prices) =>
  api(`/${norm(code)}/compare-price`, { method: "POST", body: { prices } });

/** result: "success" | "price_changed" | "failed" | "cancelled" */
export const useTrace = (code, result, note) =>
  api(`/${norm(code)}/use`, { method: "POST", body: { result, note } });

// ---------------------------------------------------------------------
// Ví dụ luồng (runCryptic(cmd) = hàm của extension gõ lệnh vào web 1A
// và trả text response; tự xử lý MD khi thấy ")>")
// ---------------------------------------------------------------------
export async function runChange(code, runCryptic, confirmPriceChange) {
  const { data } = await lookupTrace(code);
  try {
    for (const step of data.replay_steps) {
      if (step.type === "cmd") {
        await runCryptic(step.cmd);
      } else if (step.type === "search") {
        const an = await runCryptic(step.cmd);
        var ss = await buildSS(code, an);
        if (!ss.found) throw Object.assign(new Error(ss.message), { result: "failed" });
      } else if (step.type === "sell") {
        var pnrAfterSS = await runCryptic(ss.ss_command);
      } else if (step.type === "price") {
        const { commands } = await buildFXQ(code, pnrAfterSS);
        var prices = [];
        for (const c of commands) {
          let raw = await runCryptic(c.cmd);
          if (c.need_md) raw = await runCryptic("MD");
          prices.push({ pax_type: c.pax_type, raw });
        }
      } else if (step.type === "compare") {
        const cmp = await comparePrice(code, prices);
        if (cmp.changed && !(await confirmPriceChange(cmp))) {
          await runCryptic("IG");
          return useTrace(code, "price_changed", `diff total_new=${cmp.diff.total_new}`);
        }
      } else if (step.type === "commit") {
        for (const cmd of step.cmds) await runCryptic(cmd);
      } else if (step.type === "report") {
        return useTrace(code, "success");
      }
    }
  } catch (e) {
    await runCryptic("IG").catch(() => {});
    await useTrace(code, e.result || "failed", String(e.message).slice(0, 200)).catch(() => {});
    throw e;
  }
}
