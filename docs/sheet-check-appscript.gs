/**
 * Web App cho nút "Check vé" của tiện ích Tool Helper 1A.
 *
 * Tiện ích gọi POST (Content-Type text/plain, body JSON):
 *   {action:'ping',   token}                      → {ok, sheet, remaining}
 *   {action:'next',   token, limit}               → {ok, before:['IG'], jobs:[{row, cmds:[...]}], remaining}
 *   {action:'submit', token, results, release}    → {ok, written, released}
 *     results: [{row, ok:true, responses:[{cmd, text}]}]   (text = phản hồi thô, đã gộp các trang MD)
 *     release: [row,...]  dòng đã nhận nhưng chưa chạy (bấm Dừng / lỗi session) → mở lại cho lần sau
 *
 * Dòng đã giao cho tiện ích được đánh dấu "PENDING|<thời điểm>" ở cột B, nên 2 máy chạy cùng lúc
 * không lấy trùng dòng. Nếu tiện ích bị tắt giữa chừng, sau CLAIM_MINUTES phút dòng tự mở lại.
 *
 * Cài đặt:
 *  1. Dán file này vào Apps Script của sheet (giữ hoặc bỏ hàm autoCheck cũ đều được).
 *     Nếu project đã có convert1ADate / parseSegments thì xóa bản trùng ở cuối file này.
 *  2. Project Settings → Script properties → thêm EXT_TOKEN = token tạo ở trang cài đặt tiện ích.
 *  3. Deploy → New deployment → Web app: Execute as "Me", Who has access "Anyone".
 *     Copy link .../exec dán vào trang cài đặt tiện ích. Sửa code sau này: Deploy → Manage deployments →
 *     Edit → Version "New version" (giữ nguyên link).
 */
const SHEET_NAME = 'AutoCheckSốVéĐãBay';
const START_ROW = 2;
const WIDTH = 40;              // cột B..AO
const MAX_LIMIT = 500;
const CLAIM_MINUTES = 30;        // lô 500 dòng có thể chạy 10–15 phút
const PENDING = 'PENDING|';
const BEFORE = ['IG'];         // lệnh gửi đầu mỗi lô (như backend code1a). Để [] nếu không muốn IG.
const MAX_CELL = 49000;

function doGet() {
  return json_({ ok: true, info: 'Dùng POST từ tiện ích Tool Helper 1A.' });
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    checkToken_(body.token);
    if (body.action === 'ping') return json_({ ok: true, sheet: SHEET_NAME, remaining: withLock_(() => pick_(0).remaining) });
    if (body.action === 'next') return json_(withLock_(() => next_(body.limit)));
    if (body.action === 'submit') return json_(withLock_(() => submit_(body.results, body.release)));
    return json_({ ok: false, error: 'action không hợp lệ' });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function checkToken_(token) {
  const expected = PropertiesService.getScriptProperties().getProperty('EXT_TOKEN');
  if (!expected) throw new Error('Chưa đặt EXT_TOKEN trong Script properties.');
  if (typeof token !== 'string' || token !== expected) throw new Error('Sai token.');
}

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try { return fn(); } finally { lock.releaseLock(); }
}

function sheet_() {
  const sheet = SpreadsheetApp.getActive().getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('Không thấy sheet ' + SHEET_NAME);
  return sheet;
}

// Chọn các dòng cần check: cột A là số vé 13 chữ số, cột B trống hoặc PENDING đã quá hạn.
function pick_(limit) {
  const sheet = sheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow < START_ROW) return { sheet, jobs: [], remaining: 0, colB: [] };
  const data = sheet.getRange(START_ROW, 1, lastRow - START_ROW + 1, 2).getValues();
  const now = Date.now();
  const jobs = [];
  let remaining = 0;
  data.forEach((r, i) => {
    const soVe = String(r[0] || '').trim();
    if (!/^\d{13}$/.test(soVe)) return;
    const b = String(r[1] || '');
    const stale = b.indexOf(PENDING) === 0 && now - Number(b.slice(PENDING.length)) > CLAIM_MINUTES * 60000;
    if (b && !stale) return;
    remaining++;
    if (jobs.length >= limit) return;
    jobs.push({ row: START_ROW + i, index: i, cmds: ['TWD/TKT' + soVe.slice(0, 3) + '-' + soVe.slice(3)] });
  });
  return { sheet, jobs, remaining, colB: data.map(r => [r[1]]) };
}

function next_(limit) {
  const n = Math.min(Math.max(parseInt(limit, 10) || 50, 1), MAX_LIMIT);
  const picked = pick_(n);
  if (!picked.jobs.length) return { ok: true, before: [], jobs: [], remaining: 0 };
  // Đánh dấu đã giao (ghi cả cột B một lần cho đỡ tốn quota).
  const stamp = PENDING + Date.now();
  picked.jobs.forEach(j => { picked.colB[j.index][0] = stamp; });
  picked.sheet.getRange(START_ROW, 2, picked.colB.length, 1).setValues(picked.colB);
  return {
    ok: true,
    before: BEFORE,
    jobs: picked.jobs.map(j => ({ row: j.row, cmds: j.cmds })),
    remaining: picked.remaining - picked.jobs.length
  };
}

function submit_(results, release) {
  results = Array.isArray(results) ? results : [];
  release = Array.isArray(release) ? release : [];
  const rows = results.map(r => r && r.row).concat(release).filter(r => Number.isInteger(r) && r >= START_ROW);
  if (!rows.length) return { ok: true, written: 0, released: 0 };
  const sheet = sheet_();
  const minRow = Math.min.apply(null, rows), maxRow = Math.max.apply(null, rows);
  const out = sheet.getRange(minRow, 2, maxRow - minRow + 1, WIDTH).getValues();
  const todayText = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy');
  const pending = i => String(out[i][0] || '').indexOf(PENDING) === 0;
  let written = 0, released = 0;

  results.forEach(r => {
    if (!r || !Number.isInteger(r.row)) return;
    const i = r.row - minRow;
    if (i < 0 || i >= out.length || !pending(i)) return; // chỉ ghi vào dòng đang chờ, không đè dữ liệu tay
    const line = new Array(WIDTH).fill('');
    if (!r.ok) {
      line[0] = 'ERROR: ' + String(r.error || '').slice(0, 500);
      line[1] = 'ERROR';
      line[4] = todayText;
    } else {
      const raw = (r.responses || []).map(x => String(x && x.text || '')).join('\n').slice(0, MAX_CELL);
      fillRow_(line, raw, todayText);
    }
    out[i] = line;
    written++;
  });
  release.forEach(row => {
    const i = row - minRow;
    if (i < 0 || i >= out.length || !pending(i)) return;
    out[i][0] = '';
    released++;
  });
  sheet.getRange(minRow, 2, out.length, WIDTH).setValues(out);
  return { ok: true, written, released };
}

// Giống hệt cách parse trong autoCheckSoVeDaBay_onlyEmpty_andParse_batchWrite.
function fillRow_(line, raw, todayText) {
  line[0] = raw;                                        // B raw
  line[1] = raw.includes('TKT-') ? 'FOUND' : 'NOT FOUND'; // C
  line[4] = todayText;                                  // F ngày check
  if (!raw.includes('TKT-')) return;
  const pnr = raw.match(/LOC-([A-Z0-9]+)/);
  if (pnr) line[2] = pnr[1];                            // D PNR
  const name = raw.match(/\d+\.(.+?)\s+(MS|MR|MRS)/);
  if (name) line[3] = name[1].trim();                   // E tên
  const doiMatch = raw.match(/DOI-(\d{2}[A-Z]{3}\d{2})/);
  if (!doiMatch) return;
  const doiObj = convert1ADate(doiMatch[1]);
  if (!doiObj) return;
  line[5] = doiObj.text;                                // G DOI
  let col = 6;                                          // H..
  parseSegments(raw, doiObj).forEach(s => {
    if (col + 1 >= WIDTH) return;
    line[col++] = s.dateTime;
    line[col++] = s.status;
  });
}

// ---- Hai hàm dưới giữ nguyên từ script cũ. Nếu project đã có thì xóa phần này. ----
function convert1ADate(dateStr) {
  const monthMap = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
  const d = parseInt(dateStr.slice(0, 2), 10);
  const m = monthMap[dateStr.slice(2, 5)];
  const y = 2000 + parseInt(dateStr.slice(5, 7), 10);
  if (!m) return null;
  return { d, m, y, text: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}` };
}

function parseSegments(raw, doiObj) {
  const segments = [];
  const monthMap = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
  raw.split('\n').forEach(line => {
    const m = line.match(/\s(\d{2})([A-Z]{3})(\d{2})(\d{2}).+?\s([A-Z])\s+/);
    if (!m) return;
    const day = parseInt(m[1], 10);
    const mon = monthMap[m[2]];
    const hour = m[3];
    const min = m[4];
    const status = m[5];
    let year = doiObj.y;
    if (mon < doiObj.m) year += 1;
    segments.push({ dateTime: `${String(day).padStart(2, '0')}/${String(mon).padStart(2, '0')}/${year} ${hour}:${min}`, status });
  });
  return segments;
}
