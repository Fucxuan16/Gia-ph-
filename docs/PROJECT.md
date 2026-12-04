# Khởi tạo và yêu cầu

Cập nhật 04/12/2026, giờ Việt Nam. Đề tài cá nhân: Nếp Nhà, ứng dụng web xem và quản lý cây gia phả. Nguồn nhu cầu là các trao đổi về nguyên mẫu và yêu cầu học phần do người dùng cung cấp. Việc tìm hiểu người dùng dưới đây dựa trên các tình huống sử dụng, chưa có khảo sát định lượng.

## Hình thành ý tưởng

Thang 1–5, điểm cao thuận lợi hơn. Trọng số do người chuẩn bị hồ sơ đề xuất để so sánh cho khung bốn tuần.

| Phương án | Khả thi 40% | Phù hợp nhu cầu 35% | Dễ kiểm chứng 25% | Điểm |
|---|---:|---:|---:|---:|
| Sơ đồ HTML từ một bản chụp dữ liệu | 5 | 3 | 2 | 3,55 |
| Bảng tính với cột thành viên và người cha/mẹ | 4 | 4 | 3 | 3,75 |
| Web Nếp Nhà với cây chung và quyền quản lý | 4 | 5 | 5 | 4,60 |

Bản HTML dễ lưu và gửi nhưng cần tạo lại khi dữ liệu đổi. Bảng tính nhập nhanh nhưng người xem phải tự lần theo nhiều hàng để tìm một nhánh. Nếp Nhà phù hợp vì có nguyên mẫu chạy được, mô hình gốc duy nhất đủ cho demo và có thể kiểm chứng từ giao diện đến API, cơ sở dữ liệu. Chi phí trọng yếu là triển khai, quyền quản lý và kiểm tra dữ liệu.

## Bên liên quan và phạm vi

- **Người xem:** người thân cần đọc tên, thế hệ, quan hệ và tìm người.
- **Người quản lý:** người được giao duy trì cây, cần sửa dữ liệu trong phiên có quyền.
- **Sinh viên:** duy trì backlog, mã, dữ liệu hư cấu, log và bản bàn giao.
- **Người chấm:** cần mở đúng mã theo tag, chạy được demo và truy ra bằng chứng.

MVP có một cây chia sẻ, một quan hệ cha hoặc mẹ cho mỗi nút, một gốc, một quyền quản lý qua mật khẩu chung. Giới hạn mô hình bao gồm nhiều cây độc lập, hai phụ huynh cùng lúc, hôn phối, lịch sử từng thao tác và đồng bộ thời gian thực. Dữ liệu demo chỉ dùng tên minh họa. Quyền đọc của bản public áp dụng cho ai có địa chỉ, vì vậy chỉ đưa tên thật lên khi người quản lý đã quyết định phạm vi công bố.

## User story và tiêu chí chấp nhận

| ID | Ưu tiên | User story | Tiêu chí chấp nhận | Dấu vết |
|---|---|---|---|---|
| US01 | Must | Là người xem, tôi muốn mở cây để đọc quan hệ mà không cần phiên quản lý. | GET trả cây và canEdit=false cho khách. Chọn nút để thấy cha/mẹ và số con. | TC02, UI01 |
| US02 | Must | Là người xem, tôi muốn tìm tên không dấu và mở nhánh để đến đúng người. | Nhập tên không dấu, chọn kết quả và nhánh tổ tiên mở nếu đang thu gọn. | UI02 |
| US03 | Must | Là người quản lý, tôi muốn mở khóa rồi thoát để giới hạn thời gian sửa. | Sai trả 401. Đúng cấp phiên. Thoát thu hồi phiên. | TC03–06, TC11–13, UI03 |
| US04 | Must | Là người quản lý, tôi muốn tạo gốc, thêm con và đổi tên để cập nhật gia phả. | Cây có tối đa một gốc và ID duy nhất. Tải lại vẫn thấy thay đổi. | TC07, TC09, UI04 |
| US05 | Must | Là người quản lý, tôi muốn xác nhận trước khi xóa người hoặc nhánh để tránh mất nhầm. | Hủy giữ cây. Xác nhận xóa đủ hậu duệ. Máy chủ từ chối dữ liệu có cha/mẹ bị thiếu. | TC10, UI05 |
| US06 | Must | Là người quản lý, tôi muốn biết khi phiên bản đã đổi để xử lý chỉnh sửa đồng thời. | Hai yêu cầu cùng revision chỉ có một lần lưu thành công. Yêu cầu bị từ chối thấy lỗi 409. | TC08 |
| US07 | Should | Là người chấm, tôi muốn chạy demo với dữ liệu hư cấu để kiểm tra độc lập. | Có lệnh dựng, test, demo, mật khẩu theo lần chạy và chỉ dẫn bản phát hành. | TC01, TC15, UI06 |
| US08 | Should | Là người xem, tôi muốn tra quan hệ giữa hai người để biết họ gặp nhau ở thế hệ nào. | Tìm người thứ hai không dấu, chỉ ra quan hệ trực hệ, cha/mẹ chung hoặc tổ tiên chung gần nhất và các đường dẫn. | TC16–19, UI07 |
| US09 | Should | Là người xem, tôi muốn tập trung vào một nhánh để dễ đọc cây lớn. | Chỉ vẽ người đầu nhánh và hậu duệ, giữ số đời gốc. Có thể trở lại toàn cây hoặc tìm người ở nhánh khác. | TC20, UI08–09 |

## Luồng cốt lõi

1. Người xem mở trang, trình duyệt gọi GET, lập chỉ mục cây rồi vẽ các thế hệ. Tìm hoặc mở hồ sơ một người.
2. Người quản lý mở hộp Quản lý cây, nhập mật khẩu, nhận cookie phiên rồi thêm, sửa hoặc xác nhận xóa. Trình duyệt gửi cả cây kèm revision. Worker kiểm tra quyền, dữ liệu và revision trước khi lưu.
3. Nếu lưu thành công, trình duyệt hiển thị cây mới. Nếu gặp 409, tải lại cây hiện tại trước khi làm lại thao tác. Nút thoát khóa giao diện và phiên tại máy chủ.

## Yêu cầu phi chức năng và nghiệm thu

| ID | Tiêu chí | Cách kiểm chứng |
|---|---|---|
| NF01 | Máy chủ từ chối ghi khi thiếu phiên hoặc origin sai. Phiên hết hạn sau 8 giờ. | TC04–06, TC11–13 |
| NF02 | Bảo toàn dữ liệu cây khi ID lỗi, quan hệ không hợp lệ, ghi đè hoặc quá dung lượng. | TC08–10, TC14 |
| NF03 | Kiểm tra bộ dữ liệu 500 người, phép đọc và ghi đúng. Kỳ vọng một lần PUT+GET dưới 1 giây trong cùng tiến trình, điều kiện thử ghi trong log. | TC15, số đo nội bộ, đo tải cloud để sau |
| NF04 | Có font tiếng Việt cục bộ, thao tác xem co giãn ở máy tính và thiết bị hẹp. | TC01, UI01–02, kiểm tra trên thiết bị thật còn mở |
| NF05 | Node 22.13+ chạy test và demo. Repo và dữ liệu thử tách khỏi bí mật, dữ liệu gia đình. | README, RELEASE, kiểm tra gói |

Ma trận nghiệm thu và tình trạng cập nhật nằm ở [kiểm thử](TEST-REPORT.md) và [bàn giao](RELEASE.md).
