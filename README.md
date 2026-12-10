# Tool Helper 1A — 0.16.1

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

## Check vé theo Google Sheet (0.15.0)

Cài một lần (người quản lý sheet):
1. Mở Apps Script của sheet, dán nội dung `docs/sheet-check-appscript.gs` (dùng lại `convert1ADate` / `parseSegments` cũ).
2. Trong tiện ích: ⚙ → **Cài đặt Google Sheet** → **Tạo token ngẫu nhiên**, copy token.
3. Apps Script → Project Settings → Script properties: thêm `EXT_TOKEN` = token vừa copy.
4. Deploy → New deployment → Web app, Execute as **Me**, Who has access **Anyone**. Copy link `.../exec`.
5. Dán link vào trang cài đặt tiện ích, bấm **Lưu cài đặt sheet**, rồi **Thử kết nối**.

Mỗi máy nhân viên cần nhập link và token ở trang cài đặt (bước 5) của Chrome trên máy đó.

Chạy: bấm nút **Check vé**, chọn số dòng mỗi lô (mặc định 50, tối đa 500), bấm **Bắt đầu check**. Tiện ích lặp: lấy một lô dòng từ sheet → chạy lệnh trên session đang chọn (gộp trang MD) → gửi kết quả cho sheet ghi một lần → lô tiếp, đến khi hết dòng hoặc bấm **Dừng**. Trong lúc chạy, Giữ vé chờ / Đổi vé bị khóa. Web App gửi IG đầu mỗi lô nên PNR đang mở chưa lưu trên session đó sẽ bị bỏ.

Dòng đang chạy được đánh dấu `PENDING|...` ở cột B; bấm Dừng hoặc lỗi session thì dòng chưa chạy được trả lại, còn nếu tắt trình duyệt giữa chừng thì sau 30 phút dòng tự mở lại.

## Tự mở khóa Altea (0.16.0)

⚙ → mở trang cài đặt (nút **Cài đặt key nhân viên** hoặc **Cài đặt Google Sheet**) → mục **Tự mở khóa Altea**: nhập mật khẩu Altea, tích **Bật tự mở khóa**, bấm Lưu.
Khi Altea hiện màn hình yêu cầu nhập lại mật khẩu, tiện ích tự đóng thông báo, điền mật khẩu và bấm mở khóa. Điền sai 2 lần liên tiếp thì ngừng thử (tránh khóa tài khoản) và báo nhân viên nhập tay.
Mật khẩu lưu không mã hóa trong Chrome của máy đó: chỉ bật trên máy cá nhân.

Check vé gặp màn khóa: tạm dừng (tối đa 5 phút), mở khóa xong thì chạy lại lệnh vừa lỗi và chạy tiếp. Session bị out hẳn (về trang đăng nhập): dừng, dòng đã xong vẫn ghi, dòng chưa chạy được trả lại; đăng nhập lại rồi bấm Bắt đầu check để chạy tiếp.

Test (cần Node.js): `node trace.test.js` (và các file `*.test.js` khác).
