# Tool Helper 1A — 0.14.0

## Cập nhật

Trong chrome://extensions, bấm Reload tiện ích rồi tải lại tab Altea. Bản này dùng service worker và quyền truy cập https://.......... để gọi hai API sau giữ vé. Chấp nhận quyền truy cập này nếu Chrome yêu cầu khi cập nhật. Mặc định công cụ thu gọn ở mép trái; bấm mũi tên để mở.



irm https://raw.githubusercontent.com/Sontome/HVA-helper-1A/main/install.ps1 | iex



%LOCALAPPDATA%\Hanvietair\ToolHelper1A\extension

## Đổi vé theo trace (0.14.0)

1. Lần đầu: bấm nút ⚙ góc trên bên phải → **Cài đặt key nhân viên**, dán key `cpk_...` do admin cấp, bấm Lưu. Nút **Xóa key cũ** cũng nằm ở đây.
2. Bấm nút **Đổi vé** (cạnh nút **Giữ vé chờ**), nhập mã trace 8 ký tự, bấm **Tra cứu**.
3. Kiểm tra thông tin và hạn thời gian, bấm **Chạy đổi vé**. Tiện ích chạy IG → mở PNR → xóa chặng cũ → tìm chuyến → SS → FXQ → so giá, rồi dừng. Chưa lưu (ER) gì.
4. Màn **Xem lại**: hành trình cũ / mới, giá lúc check và giá thực tế. Hai nút:
   - **Xác nhận đổi vé**: chỉ bấm được khi giá thực tế khớp giá lúc check. Bấm sẽ hỏi lại "Chắc chắn đổi vé?" (OK / Cancel). OK → gửi `RF HVA` rồi `ER` để lưu PNR, rồi báo server hoàn tất.
   - **Hủy (IG)**: bỏ mọi thay đổi chưa lưu; trace vẫn mở, chạy lại được nếu còn hạn.

Lỗi giữa chừng: tiện ích tự gửi IG; trace vẫn mở, bấm Chạy đổi vé để thử lại nếu còn hạn. Trace phải xử lý trong 20 phút kể từ lúc check giá.

Test (cần Node.js): `node trace.test.js` (và các file `*.test.js` khác).
