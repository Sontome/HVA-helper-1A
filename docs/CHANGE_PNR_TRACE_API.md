# API Trace đổi vé VNA (1A) — tài liệu cho Chrome extension

Tài liệu này mô tả API phía server (dự án FastAPI `API_Fly`, repo `Sontome/API_Fly`)
mà Chrome extension sẽ gọi. Extension là dự án riêng: **không sửa code server từ dự án extension**.
Cần thay đổi API thì làm trong repo `API_Fly`.

---

## 1. Bối cảnh

1. Hệ thống gọi `POST /change-pnr` để check giá đổi vé trên 1A (Amadeus). Mỗi lần check
   thành công sinh một **trace** có `trace_code` 8 ký tự (vd `YSN6M5M7`).
2. Nhân viên nhập `trace_code` vào extension. Extension tra cứu, nhận thông tin và danh sách
   bước lệnh (`replay_steps`), rồi chạy các lệnh đó trên web 1A (Amadeus Selling Platform) để đổi vé thật.
3. Chỗ trống/giá 1A thay đổi liên tục nên extension **không chạy lại nguyên lệnh SS/FXQ cũ**:
   gửi response 1A mới lên server (helper) để server tính lệnh SS/FXQ mới và so giá.
4. Cuối cùng extension báo kết quả về server (`/use`) để đóng trace và ghi nhận nhân viên.

Trạng thái hiện tại: API đã deploy và test OK (tạo trace → tra cứu → giải mã).
Bước `commit` (lệnh đổi vé thật: ER, reissue...) **chưa định nghĩa**, sẽ bổ sung sau.

---

## 2. Thông tin chung

| Mục | Giá trị |
|---|---|
| Base URL | `https://<API_DOMAIN>` (điền domain thật của API) |
| Prefix | `/change-pnr/trace` |
| Xác thực | Header `X-Agent-Key: cpk_...` — key riêng từng nhân viên |
| Content-Type | `application/json` cho các request POST |
| Lỗi | JSON `{"detail": "<thông báo tiếng Việt>"}` |
| Giới hạn text 1A gửi lên | 60.000 ký tự / trường |

**Key nhân viên**
- Admin tạo trên server: `python3 scripts/create_agent_key.py create NV01 "Tên NV"`
  (ngoài ra có `rotate`, `revoke`, `list`). Key chỉ hiện 1 lần; server chỉ lưu SHA-256.
- Extension **không hard-code key**: nhân viên dán key ở trang Options, lưu `chrome.storage.local`.
- Mọi thao tác được audit theo nhân viên sở hữu key (bảng `change_pnr_trace_events`).

**Thời hạn (tính từ lúc tạo trace)**

| Thao tác | Hạn |
|---|---|
| Tra cứu `GET /{code}` | < 15 phút |
| `build-ss`, `build-fxq`, `compare-price`, `use` | < 20 phút (15 + 5) |

**Vòng đời trace**

```
pending --(GET lần đầu, <15')--> opened (khóa cho nhân viên đó) --(use)--> used (success)
                                                                    \--> aborted (price_changed|failed|cancelled)
pending quá 15' hoặc bất kỳ trace quá 20' --> expired
```
- Trace đã `opened` chỉ nhân viên đã mở mới thao tác được; người khác nhận 409.
- Cùng nhân viên được GET lại (vd mở lại popup) trong 15'.

**Mã lỗi**

| HTTP | Ý nghĩa | Extension nên |
|---|---|---|
| 401 | Thiếu / sai / bị khóa `X-Agent-Key` | Yêu cầu nhập lại key |
| 404 | `trace_code` sai định dạng hoặc không tồn tại | Báo nhập lại mã |
| 409 | Nhân viên khác đang xử lý; hoặc gọi helper khi chưa GET | Báo, dừng |
| 410 | Hết hạn / đã sử dụng / quá thời gian tra cứu | Báo cần check giá lại |
| 422 | Không đọc được response 1A gửi lên, body sai | Hiện `detail`, cho thử lại |
| 503 | Lỗi DB/server | Thử lại sau |

`trace_code`: 8 ký tự trong `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (không có I, O, 0, 1).
Server tự bỏ khoảng trắng, dấu `-` và đổi sang chữ hoa.

---

## 3. Endpoints

### 3.1 `GET /change-pnr/trace/{code}` — tra cứu

Response 200:
```json
{
  "info": {
    "trace_code": "YSN6M5M7",
    "status": "opened",
    "expires_at": "2026-12-03T09:39:45.221041+00:00",
    "opened_at": "2026-12-03T09:25:03.990878+00:00",
    "pnr_hint": "5I****",
    "route": "SGN-ICN",
    "depdate": "2026-12-26",
    "arrdate": null,
    "pax_count": 1,
    "expected_price": { "penalty_total": 106200, "GRD_TOTAL": 0, "total_new": 106200, "currency": "KRW" }
  },
  "agent": { "code": "NV01", "full_name": "..." },
  "payload": {
    "alg": "AES-256-GCM", "kdf": "HKDF-SHA256",
    "salt": "Y2hhbmdlLXBuci10cmFjZS9hZ2VudC92MQ==",
    "info": "YSN6M5M7", "aad": "YSN6M5M7",
    "iv": "<base64 12 byte>", "ct": "<base64 ciphertext||tag>"
  }
}
```
- `info` là plaintext, không nhạy cảm, có thể hiển thị ngay.
- `route`: `DEP-ARR`, khứ hồi là `DEP-ARR-DEP`. `expires_at` là hạn tra cứu (UTC); hạn thao tác = `expires_at + 5'`.
- `payload` phải giải mã (mục 4) mới có PNR, tên khách, lệnh.

### 3.2 `POST /change-pnr/trace/{code}/build-ss` — tính lệnh SS mới

Request: `{ "an_response": "<toàn bộ text response lệnh AN, gộp các trang MD nếu có>" }`

Response 200:
```json
{ "found": true, "ss_command": "SS1R1", "same_as_check": true, "message": null }
```
`found=false` → `ss_command=null`, `message="Không còn chuyến / hạng đủ chỗ phù hợp"` → dừng, báo `/use` `failed`.
`same_as_check=false` → hạng khác lúc check, giá nhiều khả năng sẽ khác.

### 3.3 `POST /change-pnr/trace/{code}/build-fxq` — tính lệnh FXQ

Request: `{ "pnr_response": "<text PNR trả về sau lệnh SS; nếu có ')>' thì chạy MD và nối các trang bằng \n>" }`

Response 200:
```json
{ "commands": [ { "pax_type": "ADT", "cmd": "FXQ/S2/T14", "need_md": true } ] }
```
- Chạy lần lượt từng `cmd`. `need_md=true` (loại khách chỉ có 1 người) → chạy thêm `MD`,
  giá nằm ở **trang MD**, dùng text trang MD làm `raw` cho compare.
- 422 nếu không tạo được lệnh (không thấy chặng/số vé).
- Dạng lệnh: giá thường ADT `FXQ/S2/T14`, CHD `FXQ/R-CH/S2/T15`, INF `FXQ/R-INF/S2/T16`;
  VFR `FXQ/RVFR,U/...`, STU `FXQ/RSTU,U/...`.

### 3.4 `POST /change-pnr/trace/{code}/compare-price` — so giá

Request (1–3 phần tử, mỗi loại khách 1 lần):
```json
{ "prices": [ { "pax_type": "ADT", "raw": "<text response giá (trang MD nếu need_md)>" } ] }
```
Response 200:
```json
{
  "changed": false,
  "current_price":  { "penalty_total": 106200, "GRD_TOTAL": 0, "total_new": 106200 },
  "expected_price": { "penalty_total": 106200, "GRD_TOTAL": 0, "total_new": 106200 },
  "diff":           { "penalty_total": 0, "GRD_TOTAL": 0, "total_new": 0 }
}
```
- `changed=true` → **dừng**, hiện chênh lệch, chỉ đổi vé khi nhân viên xác nhận.
- 422 `"Không đọc được giá <pax_type>"` nếu text không có dạng `TOTAL ...` hoặc `GRAND TOTAL KRW` + `PENALTY KRW`.
- Ý nghĩa: `penalty_total` = phí đổi; `GRD_TOTAL` = chênh lệch giá vé; `total_new` = tổng phải thu.

### 3.5 `POST /change-pnr/trace/{code}/use` — báo kết quả, đóng trace

Request:
```json
{ "result": "success", "note": "tùy chọn, ≤500 ký tự, vd số vé mới. KHÔNG ghi tên khách" }
```
`result`: `success` (→ `used`) | `price_changed` | `failed` | `cancelled` (→ `aborted`).

Response 200:
```json
{ "trace_code": "YSN6M5M7", "status": "used", "use_result": "success",
  "used_at": "2026-12-03T09:30:00+00:00", "used_by": "NV01" }
```
Phải gọi **trước phút 20**, nếu không trace thành `expired` và không ghi nhận ai đã đổi vé.
Lỗi giữa chừng → vẫn cố gọi `/use` với `failed`.

---

## 4. Giải mã payload (WebCrypto, không cần thư viện)

Thuật toán: khóa = `HKDF-SHA256(ikm = agentKey (UTF-8), salt = base64decode(payload.salt), info = UTF-8(payload.info))`
→ 32 byte → `AES-256-GCM` với `iv`, `additionalData = UTF-8(payload.aad)`. `ct` đã gồm tag 16 byte ở cuối
(đúng định dạng WebCrypto cần).

```js
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function decryptPayload(p, agentKey) {
  const ikm = await crypto.subtle.importKey("raw", enc.encode(agentKey), "HKDF", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: b64(p.salt), info: enc.encode(p.info) },
    ikm, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: b64(p.iv), additionalData: enc.encode(p.aad) }, key, b64(p.ct));
  return JSON.parse(dec.decode(plain));
}
```
Không giữ dữ liệu đã giải mã lâu hơn cần thiết (chỉ trong bộ nhớ, không ghi `chrome.storage`).

### Cấu trúc payload sau giải mã (ví dụ thật, đã che dữ liệu khách)

```json
{
  "pnr": "5I****",
  "seg_del": "2",
  "namelist": ["NGUYEN/VAN A ADT "],
  "num_customer": 1,
  "search": { "dep": "SGN", "arr": "ICN", "depdate": "2026-12-26", "deptime": "0925",
              "deptimedone": "1625", "arrdate": null, "arrtime": null, "arrtimedone": null },
  "search_command": "anvn26DECSGN ICN0925",
  "ss_command_at_check": "SS1R1",
  "seg_new": [ { "seg_no": 2, "carrier": "VN", "flight_number": "402", "booking_class": "R",
                 "day": "26DEC", "dow": "6", "trip": "SGNICN", "from_airport": "SGN", "to_airport": "ICN",
                 "status_code": "DK1", "status": "HOLDING", "departure_time": "0925", "arrival_time": "1625",
                 "arrival_day": "26DEC", "ticketed": false, "flown": false, "holding": true } ],
  "price_commands_at_check": [ { "pax_type": "ADT", "cmd": "FXQ/S2/T14", "need_md": true } ],
  "expected_price": { "penalty_total": 106200, "GRD_TOTAL": 0, "total_new": 106200 },
  "replay_steps": [ "... xem mục 5 ..." ]
}
```
- `namelist`: mỗi phần tử có đuôi loại khách (vd `" ADT "`) — cắt khi hiển thị.
- `pnr` là PNR thật (ở đây đã che).

---

## 5. `replay_steps` và luồng extension

Mỗi bước có `step` (1..9), `type`, `note`. Thứ tự cố định:

| step | type | Trường | Extension làm |
|---|---|---|---|
| 1 | `cmd` | `cmd: "IG"` | Chạy lệnh |
| 2 | `cmd` | `cmd: "RT<PNR>"` | Chạy lệnh (mở PNR) |
| 3 | `cmd` | `cmd: "XE<seg>"` | Chạy lệnh (xóa chặng cũ) |
| 4 | `search` | `cmd: "anvn..."`, `helper: "build-ss"` | Chạy AN, gom các trang MD → `build-ss` |
| 5 | `sell` | `cmd: null`, `cmd_at_check` | Chạy `ss_command` lấy từ bước 4 |
| 6 | `price` | `cmd: null`, `helper: "build-fxq"`, `cmds_at_check` | PNR sau SS (+MD nếu `)>`) → `build-fxq` → chạy từng FXQ (+MD nếu `need_md`) |
| 7 | `compare` | `helper: "compare-price"` | Gửi giá → nếu `changed` thì dừng hỏi NV |
| 8 | `commit` | `cmds: []` | Lệnh đổi vé thật — **hiện rỗng, sẽ định nghĩa sau** |
| 9 | `report` | `helper: "use"` | Gọi `/use` |

Mã giả:
```
data = decrypt(GET /trace/{code})
try:
  for step in data.replay_steps:
    cmd       -> run(step.cmd)
    search    -> an = run(step.cmd) (+MD); ss = build-ss(an); if !ss.found: fail
    sell      -> pnrText = run(ss.ss_command) (+MD nếu ")>")
    price     -> cmds = build-fxq(pnrText); prices = [ {pax_type, raw: run(c.cmd) hoặc run("MD") nếu need_md} ]
    compare   -> cmp = compare-price(prices); if cmp.changed && !userConfirm(cmp): run("IG"); use("price_changed"); return
    commit    -> for c in step.cmds: run(c)
    report    -> use("success")
except: run("IG"); use("failed", message)
```
`run(cmd)` = phần extension tự làm: gõ lệnh vào màn cryptic của web 1A và đọc text response.
Dấu hiệu còn trang: response chứa `)>` → gửi `MD` để lấy trang tiếp.

---

## 6. Lưu ý khi xây extension

- Manifest V3; `host_permissions` gồm domain API và domain web 1A.
- Gọi API từ service worker/background (tránh lộ key cho content script của trang 1A nếu không cần).
- Không log PNR, tên khách, key ra console khi build production.
- Hiện countdown theo `expires_at` (tra cứu) và `expires_at + 5'` (thao tác).
- Phần chưa có ở server, cần quyết định khi làm extension:
  - Chuỗi lệnh đổi vé thật cho bước `commit` (server đọc từ biến `.env`
    `CHANGE_PNR_COMMIT_COMMANDS`, dạng JSON list, hiện là `[]`).
  - Cơ chế gõ lệnh / đọc response trên web 1A (DOM hay request nội bộ) — tùy extension.

## 7. Test nhanh bằng curl (trên server)

```bash
API=http://127.0.0.1:8000; KEY='cpk_...'; CODE=XXXXXXXX
curl -s $API/change-pnr/trace/$CODE -H "X-Agent-Key: $KEY"
curl -s -X POST $API/change-pnr/trace/$CODE/use -H "X-Agent-Key: $KEY" \
     -H 'Content-Type: application/json' -d '{"result":"cancelled","note":"test"}'
```
Tạo trace để test: `POST /change-pnr` với
`{"pnr","dep","arr","depdate":"YYYY-MM-DD","deptime":"HHMM","deptimedone":"HHMM","seg_del", (arrdate, arrtime, arrtimedone nếu khứ hồi)}`
→ response có `trace_code`.
