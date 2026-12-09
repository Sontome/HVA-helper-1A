# CLAUDE.md — Tool Helper 1A (Chrome extension)

## Quy tắc bắt buộc

1. **API server nằm ở repo khác** (`Sontome/API_Fly`, FastAPI). Trong repo này **không sửa,
   không tạo code server**. Mọi hiểu biết về API trace đổi vé chỉ lấy từ
   `docs/CHANGE_PNR_TRACE_API.md` (và mẫu `docs/change_pnr_trace_client.js`).
   Thấy API thiếu/sai thì ghi lại để người dùng chuyển sang repo `API_Fly`, không tự đoán thêm endpoint.
2. **Mọi lần push lên `main` phải hỏi người dùng trước** và chờ đồng ý rõ ràng cho đúng lần push đó.
   Lý do: `install.ps1` cài/cập nhật extension cho nhân viên trực tiếp từ nhánh `main`,
   nên push lên `main` = phát hành.
3. Extension có ba luồng nghiệp vụ tách riêng, người dùng chọn bằng 3 nút riêng trong sidebar:
   **Giữ vé chờ**, **Đổi vé** (theo trace_code) và **Check vé** (theo Google Sheet). Sửa luồng này không được làm hỏng luồng khác.

## Cấu trúc

- Manifest V3, JS thuần, không build, không npm. Mỗi file logic dùng dạng
  `(() => { ...; if (module) module.exports = api; else globalThis.ToolHelperX = api; })()`
  để vừa chạy trong Chrome vừa `require` được trong test Node.
- `bridge.js` (world MAIN): nhận diện session Altea, gửi lệnh cryptic qua endpoint nội bộ của Altea.
- `sidebar.js` (isolated world, shadow DOM đóng): UI; giao tiếp với bridge qua `window.postMessage`
  kênh `altea-sidebar-v1` (hàm `rpc`/`command`).
- `availability.js`, `booking.js`: logic thuần của luồng giữ vé (có test).
- `background.js` + `notification.js`: service worker, gọi API `apilive.hanvietair.com` sau khi giữ vé.
- Test: `node <file>.test.js` (dùng `node:assert`, không framework).

## Luồng đổi vé (đã làm)

- `trace.js`: logic thuần (kiểm tra mã/bước replay, phân trang MD, `runChange`, `cancelChange`, `canConfirm`, `commitChange`). Test: `trace.test.js`.
- `trace-api.js`: gọi `https://apilive.hanvietair.com/change-pnr/trace/...` + giải mã, chạy trong background.
- `options.html/js`: nhân viên dán key `cpk_...` (`chrome.storage.local.agentKey`). Nút mở trang này và nút
  "Xóa key cũ" nằm trong khung ⚙ của sidebar; sidebar chỉ hỏi background "có key không", không đọc giá trị key.
- Quyết định của người dùng (2026-12-04): chạy đến bước so giá rồi **dừng ở màn xem lại**
  (hành trình cũ → mới, giá server lúc check, giá thực tế). Nút **Hủy** chỉ gửi `IG` (không gọi `/use`).
- Quyết định của người dùng (2026-12-04): nút **Xác nhận** cạnh nút Hủy, chỉ bật khi đã chạy xong
  tới so giá và **giá thực tế khớp giá server** (`changed=false`, diff = 0) và còn hạn thao tác.
  Bấm → hộp thoại "Chắc chắn đổi vé?" OK / Cancel. OK → gửi `RF HVA` rồi `ER` (cố định trong
  `trace.js` `COMMIT_COMMANDS`, không lấy `cmds` của bước 8 từ server) → nếu cả hai OK mới gọi
  `/use success`. ER chỉ tính là đã lưu khi phản hồi có dòng `RP/... <PNR>` khớp trace (cảnh báo cần ER lần 2 = chưa lưu). ER lỗi thì không gọi `/use`, quay lại màn xem lại. ER xong mà `/use` lỗi thì nút
  đổi thành "Gửi lại báo hoàn tất" (chỉ gọi lại `/use`, không gửi lại ER).
- Quyết định của người dùng (2026-12-04): lỗi giữa chừng **chỉ gửi `IG`, không gọi `/use failed`**
  (lỗi có thể do web/mạng gián đoạn). Trace giữ nguyên, nhân viên chạy lại cùng mã nếu còn hạn.
  Điều này khác mã giả trong `docs/` — làm theo quyết định của người dùng.

## Lưu ý khi làm luồng đổi vé

- Mẫu client trong `docs/` dùng `export` (ES module) — phải chuyển sang dạng script như trên.
- Gọi API trace và giữ key nhân viên (`X-Agent-Key`) ở background; không hard-code key,
  không ghi dữ liệu đã giải mã (PNR, tên khách) vào `chrome.storage`, không `console.log` chúng.
- Không gửi `ER` khi chưa so giá xong, giá chưa khớp, hoặc nhân viên chưa bấm OK.
- Lỗi giữa chừng: chỉ gửi `IG` (xem quyết định ở trên).

## Luồng Check vé theo Google Sheet (0.15.0)

- `sheetcheck.js`: logic thuần (`normalizeBatch`, `runPaged`, `runBatch`, `runLoop`). Test: `sheetcheck.test.js`
  (test này chạy cả `docs/sheet-check-appscript.gs` với SpreadsheetApp giả lập).
- `sheet-api.js`: gọi Web App Apps Script (POST text/plain, token trong body), chạy trong background.
  Link Web App + token lưu `chrome.storage.local.sheetUrl/sheetToken`, nhập ở options; sidebar chỉ hỏi "đã cài chưa".
- `docs/sheet-check-appscript.gs`: mã phía sheet do người dùng dán vào Apps Script (không phải server API_Fly).
  Giao thức: `ping` / `next` (trả `{before, jobs:[{row,cmds}], remaining}`, đánh dấu cột B `PENDING|ts`) /
  `submit` (`results` + `release`; chỉ ghi dòng còn PENDING).
- Quyết định của người dùng (2026-12-09): chạy khi nhân viên bấm nút; trong lúc chạy khóa 2 module kia
  (khung Check vé nằm ngoài `fieldset#controls` để nút Dừng vẫn bấm được); dùng session đang chọn;
  chạy lệnh theo danh sách sheet gửi, không giới hạn loại lệnh (chỉ chặn lệnh rỗng/xuống dòng/quá dài);
  xử lý theo lô (mặc định 50 dòng) để tránh quá quota sheet.
- Lỗi phía Altea/bridge giữa lô: gửi phần đã xong + `release` dòng chưa chạy, rồi dừng.

## Tự mở khóa Altea (0.16.0)

- `unlock.js` (isolated world, mọi frame): thấy `#eusermanagement_logout_lock_PASSWORD_id_input` hiện ra thì
  xin mật khẩu từ background (`unlock-password`, chỉ trả khi `autoUnlock===true`), điền rồi bấm
  `#eusermanagement_logout_lock_save_id`. Bấm `#uicAlertBox_ok` chỉ khi màn khóa có trong trang hoặc nội dung thông báo nói về khóa/phiên.
  Sai 2 lần liên tiếp thì ngừng thử. Báo sidebar qua postMessage kênh `altea-unlock-v1` (locked/attempt/unlocked/failed), không gửi mật khẩu.
- Mật khẩu: `chrome.storage.local.alteaPassword` + `autoUnlock`, nhập ở options. Không log, không gửi đi đâu.
- Quyết định của người dùng (2026-12-09): session out thì Check vé dừng (không ghi lỗi vào sheet, trả dòng chưa chạy);
  gặp màn khóa thì tạm dừng chờ mở khóa (tối đa 5 phút), chạy lại lệnh vừa lỗi một lần rồi chạy tiếp.
