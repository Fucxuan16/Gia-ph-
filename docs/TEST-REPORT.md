# Ca kiểm thử và kết quả

Ngày chạy 04/12/2026, giờ Việt Nam. Windows, Node.js 24.15.0. `npm run check` hoàn thành. `npm test` chạy Worker dựng từ mã nguồn, dùng SQLite bộ nhớ với hai migration và dữ liệu hư cấu. Điều kiện ghi D1 được kiểm qua giao diện tương thích tại chỗ. Log kết quả nguyên vẹn lưu ở [evidence/2026-12-04-api.txt](evidence/2026-12-04-api.txt).

| ID | Yêu cầu | Dữ liệu/thao tác | Kỳ vọng quan sát | Kết quả |
|---|---|---|---|---|
| TC01 | NF04, US07 | GET trang và WOFF2 tiếng Việt | HTML có tiêu đề, tệp đúng kiểu và chữ ký WOFF2 | Đạt |
| TC02 | US01 | Đọc trước và sau khi lưu cây | Dữ liệu chung đúng, khách có canEdit=false | Đạt |
| TC03 | US03 | Mật khẩu sai | 401, không cấp cookie | Đạt |
| TC04 | US03, NF01 | Mật khẩu đúng | 200, cờ cookie đúng, GET có quyền | Đạt |
| TC05 | US03, NF01 | PUT khi là khách | 403, revision giữ nguyên | Đạt |
| TC06 | NF01 | Origin khác với phiên đúng | Ghi và logout khác origin trả 403 | Đạt |
| TC07 | US04 | Tạo gốc, thêm người và đổi tên | Revision tăng, chuẩn hóa tên | Đạt |
| TC08 | US06 | Hai PUT mang cùng revision | Một 200, một 409, cây khớp phản hồi thắng | Đạt |
| TC09 | US04, NF02 | Trùng ID, cha thiếu, hai gốc, vòng | Mỗi trường hợp trả 400, không đổi revision | Đạt |
| TC10 | US05 | Xóa cha bỏ sót con, sau đó xóa nhánh đủ | Bác cây lỗi, lưu xóa hợp lệ và cây trống | Đạt |
| TC11 | US03 | Thoát rồi dùng lại cookie | Xóa cookie và phiên, PUT trả 403 | Đạt |
| TC12 | NF01 | Đặt thời hạn phiên về quá khứ trong DB thử | PUT trả 403 | Đạt |
| TC13 | NF01 | Thử sai 6 lần, thử tiếp, hết cửa sổ | 401, chặn 429, sau đó mở khóa lại được | Đạt |
| TC14 | NF02 | Độ dài khai báo vượt 1 MiB, sai loại nội dung và revision âm | Tương ứng 413, 415 và 400 | Đạt |
| TC15 | NF03 | Ghi và đọc 500 người tổng hợp | Dữ liệu đọc bằng dữ liệu ghi, mục tiêu tại chỗ dưới 1 giây | Đạt trong lần đo 6,3 ms |

Tổng 15 ca API đạt, 0 ca lỗi. TC15 là phép đo một lượt trong tiến trình, không bao gồm HTTP mạng ngoài, render hay tải đồng thời production.

Kiểm lại ngày 05/12/2026 trên Windows, Node.js 24.15.0. `npm run check` thành công và TC01–TC15 đạt 15/15. Xem [log kiểm lại](evidence/2026-12-05-api.txt). Các kết quả giao diện dưới đây ghi theo ngày kiểm ban đầu.

## Kiểm tra tra quan hệ và xem nhánh ngày 05/12/2026

Bản mở rộng đạt 20/20 ca tự động, gồm 15 ca HTTP/API và 5 ca logic gia phả. Cả ba ca giao diện sử dụng cây hư cấu trên trình duyệt desktop ở localhost. Xem [log tính năng](evidence/2026-12-05-kinship.txt).

| ID | Kịch bản | Kết quả |
|---|---|---|
| TC16–TC19 | Tổ tiên chung gần nhất, cùng cha/mẹ, trực hệ hai chiều, ID hoặc dữ liệu không hợp lệ | Đạt |
| TC20 | Hậu duệ thuộc nhánh, người ở nhánh khác nằm ngoài nhánh | Đạt |
| UI07 | Tìm không dấu, so hai người khác nhánh và đọc hai đường dẫn | Hiện Phạm Thị Lan là tổ tiên chung |
| UI08 | Xem riêng nhánh Phạm Minh An rồi trở lại toàn cây | Hiện 3 người trong nhánh và phục hồi 8 người |
| UI09 | Đang lọc nhánh Phạm Minh An, tìm người thuộc nhánh khác | Tự mở toàn cây và chọn người tìm được |

## Kiểm tra giao diện ngày 04/12/2026

Môi trường Chromium trong Codex, Windows, loopback, màn hình desktop, dữ liệu demo hư cấu. Ảnh sau khi thử lưu và thoát ở [evidence/2026-12-04-demo.jpg](evidence/2026-12-04-demo.jpg).

| ID | Quan sát thực tế | Kết luận |
|---|---|---|
| UI01 | Thấy 8 người, ba thế hệ và nút quản lý, có chi tiết người được chọn | Đạt |
| UI02 | Thu gọn nhánh rồi tìm “le minh khoi”, chọn kết quả mở lại nhánh | Đạt |
| UI03 | Nhập sai có thông báo, mật khẩu demo đúng mở biểu mẫu | Đạt |
| UI04 | Thêm người hư cấu dưới Phạm Minh An, đổi tên rồi tải lại thấy tên mới | Đạt |
| UI05 | Mở hộp xóa nhánh có 2 hậu duệ, bấm Hủy và dữ liệu còn | Đạt nhánh hủy. Lưu xóa xác nhận qua TC10 ở API. |
| UI06 | Thoát quản lý rồi tải lại, cây còn, phiên không hiển thị quyền quản lý | Đạt |

Kiểm tra độc lập trên điện thoại, kiểm xóa xác nhận qua UI, đo tải production và kiểm khôi phục dữ liệu thật vẫn mở. Người trình bày có thể thử lại bằng kịch bản DEMO.

## Lỗi và cải tiến

| ID | Hiện tượng và bước tái hiện | Sửa hoặc giảm rủi ro | Thử lại và giới hạn |
|---|---|---|---|
| DEF01 | Ảnh phản hồi của nguyên mẫu cho thấy dấu trong “Nếp Nhà” lệch | Lora/Inter kèm bộ Việt ở 55bf55b | TC01 kiểm font trong bản dựng, ảnh UI tháng 12 cho thấy tiêu đề đọc được. |
| DEF02 | Wrangler dev từng bị giới hạn truy cập đường dẫn trên Windows sandbox | Bổ sung demo độc lập dùng Node SQLite trong bộ nhớ | npm run demo trên localhost chạy và UI01–06 có quan sát. Đây là phương án tách môi trường. |
| DEF03 | Hai phiên có thể giữ cùng bản chụp và cố ghi | Điều kiện revision trong UPDATE | TC08 ghi đồng thời, một yêu cầu 409 và cây đúng phiên thắng. |
