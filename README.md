# Tool Helper 1A — 0.13.0

## Cập nhật

Trong chrome://extensions, bấm Reload tiện ích rồi tải lại tab Altea. Bản này dùng service worker và quyền truy cập https://.......... để gọi hai API sau giữ vé. Chấp nhận quyền truy cập này nếu Chrome yêu cầu khi cập nhật. Mặc định công cụ thu gọn ở mép trái; bấm mũi tên để mở.



irm https://raw.githubusercontent.com/Sontome/HVA-helper-1A/main/install.ps1 | iex



%LOCALAPPDATA%\Hanvietair\ToolHelper1A\extension

## Đổi vé theo trace (0.13.0)

1. Lần đầu: bấm **Cài đặt key nhân viên** trong sidebar (hoặc chuột phải icon tiện ích → Tùy chọn), dán key `cpk_...` do admin cấp, bấm Lưu.
2. Ở ô **Module**, chọn **Đổi vé (trace)**, nhập mã trace 8 ký tự, bấm **Tra cứu**.
3. Kiểm tra thông tin và hạn thời gian, bấm **Chạy đổi vé**. Tiện ích chạy IG → mở PNR → xóa chặng cũ → tìm chuyến → SS → FXQ → so giá, rồi dừng. Chưa lưu (ER) gì.
4. Màn **Xem lại**: hành trình cũ / mới, giá lúc check và giá thực tế. Hiện chỉ có nút **Hủy (IG)**: bỏ mọi thay đổi chưa lưu; trace vẫn mở, chạy lại được nếu còn hạn. Nút xác nhận đổi vé sẽ bổ sung sau.

Lỗi giữa chừng: tiện ích tự gửi IG; trace vẫn mở, bấm Chạy đổi vé để thử lại nếu còn hạn. Trace phải xử lý trong 20 phút kể từ lúc check giá.

Test (cần Node.js): `node trace.test.js` (và các file `*.test.js` khác).
