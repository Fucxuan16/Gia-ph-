# Kế hoạch bốn tuần và theo dõi thực tế

Ngày chốt kế hoạch gốc 04/12/2026, giờ Việt Nam. Phân bổ công việc cho một sinh viên, 40 giờ dự kiến, gồm thời gian sửa lỗi và diễn tập. Đây là lịch tự lập. Ngày thi do học phần thông báo, hiện chưa có trong đầu vào. Nguyên mẫu 20–21/11 được ghi ở nhật ký như tiền đề.

## WBS và backlog

| WBS | Công việc | Giờ | Phụ thuộc | Đầu ra và điều kiện đóng |
|---|---|---:|---|---|
| W1.1 | So sánh ý tưởng và chốt phạm vi | 2 | Nguyên mẫu | PROJECT và lý do chọn |
| W1.2 | Viết story, luồng, ma trận yêu cầu | 3 | W1.1 | Tiêu chí Must có ca kiểm chứng |
| W1.3 | Lập lịch, rủi ro và truy vết | 4 | W1.2 | PLAN, RISKS, LOG trong Git |
| W2.1 | Giải thích mô hình cây và kiến trúc | 4 | W1.2 | DESIGN, sơ đồ, API |
| W2.2 | Soát tích hợp và cấu hình | 4 | W2.1 | Dựng Worker và demo localhost |
| W2.3 | Kiểm tra khả dụng ban đầu | 2 | W2.2 | Ghi browser, kích thước và kết quả |
| W3.1 | Kiểm thử dữ liệu, quyền và xung đột | 5 | W2.2 | Kết quả và log tái chạy được |
| W3.2 | Sửa lỗi, kiểm tra lại và xin phản hồi | 5 | W3.1 | Dành 3 giờ cho sửa và thử lại, 2 giờ cho phản hồi |
| W4.1 | Tự nghiệm thu và kiểm tra triển khai | 4 | W3.1–2 | Tag, checklist, xác nhận quyền repo |
| W4.2 | Hoàn thiện báo cáo, slide và diễn tập | 5 | W4.1 | Báo cáo, slide, kịch bản và thời lượng thử |
| W4.3 | Dự phòng bàn giao | 2 | W4.2 | Rà dữ liệu, link, bản offline và sai khác |

## Lịch và mốc tự kiểm tra

| Tuần | Việc và thời lượng | Đầu ra và mốc | Kết quả thực tế đến 04/12 |
|---|---|---|---|
| 1 · 04–10/12 | W1.1–3, 9 giờ | Có phạm vi, kế hoạch gốc và ma trận yêu cầu | Ngày 04/12 đưa hồ sơ vào repo. Tận dụng nguyên mẫu để khởi động việc kiểm chứng trước kế hoạch. Giờ thực tế chưa ghi. |
| 2 · 11–17/12 | W2.1–3, 10 giờ | Tái dựng demo từ bản sạch, diễn giải 3 thành phần, thử màn hình hẹp | Chưa đến mốc. Bản thiết kế và hạ tầng demo đã được chuẩn bị ngày 04/12. |
| 3 · 18–24/12 | W3.1–2, 10 giờ | Chạy lại test, phân loại lỗi và ghi phản hồi thật | Chưa đến mốc. Có kết quả kiểm tra ban đầu ngày 04/12. |
| 4 · 25–31/12 | W4.1–3, 11 giờ | Tự nghiệm thu, kiểm tra truy cập, hoàn thiện báo cáo, diễn tập | Chưa đến mốc. Có gói ứng viên, chưa có nghiệm thu ngày thi. |
| Ngày thi | Theo lịch học phần | Xác nhận repo/tag người chấm mở được, nộp hồ sơ, thuyết trình và demo | Chờ lịch và kênh nộp chính thức |

## Điều chỉnh ngày 05/12/2026

Buổi thi được thông báo vào thứ Bảy 12/12/2026. Bảng bốn tuần phía trên là kế hoạch gốc ngày 04/12. Hạn thi rơi vào đầu tuần 2 của lịch gốc, nên phần nghiệm thu, diễn tập và bàn giao được kéo lên trước 12/12. Các ca mở được xếp theo mức ảnh hưởng đến demo và ghi kết quả theo ngày thực hiện. Chưa có giờ, địa điểm hoặc kênh nộp cụ thể trong thông tin nhận được.

| Mốc | Ưu tiên và thời lượng dự kiến | Phụ thuộc | Kết quả hoặc điều kiện chốt |
|---|---|---|---|
| 05/12 | Rà repo, kiểm lại mã và chuẩn bị hồ sơ | Có bản ứng viên | Repo cũ đã nhận mã. `check` đạt, 15/15 ca API đạt. |
| 06–08/12 | Rà demo và sửa lỗi ảnh hưởng luồng chính, 3 giờ | Mở được bản GitHub | Dự kiến kiểm đăng nhập, thêm/sửa, tải lại, thoát và dự phòng offline. |
| 09–10/12 | Đọc lại mã và diễn tập có bấm giờ, 3 giờ | Có demo chạy | Dự kiến trả lời về Worker, revision, WBS và kết quả kiểm thử. |
| 11/12 | Đối chiếu bốn mục nộp và dành giờ dự phòng, 2 giờ | Đã chạy qua demo | Dự kiến mở PDF, slide, link commit và README trước khi chốt. |
| 12/12 | Nộp, thuyết trình, demo và hỏi đáp | Hướng dẫn thi của học phần | Thực hiện theo giờ và kênh nộp của giảng viên. |

## Cách quản lý cá nhân

- Đầu tuần chọn tối đa hai hạng mục đang làm. Đánh dấu dự kiến, đang làm, chờ kiểm tra hoặc đạt theo bằng chứng. Nếu chưa biết thời lượng thực tế, để trống đến khi ghi nhận.
- Cuối tuần đối chiếu mục tiêu, ghi ngày, giờ đã dùng nếu có, kết quả test, commit và việc chuyển tuần. Thêm dòng vào LOG, giữ bảng kế hoạch gốc trong lịch sử Git.
- Thay đổi phạm vi lấy từ lỗi, phản hồi hoặc ràng buộc kỹ thuật. Ghi tác động đến story, thời gian, dữ liệu và ca thử. Ưu tiên sửa tiêu chí Must trước khi nhận thêm tính năng.
- Mời một người dùng thử 3 thao tác trên dữ liệu hư cấu: mở cây, tìm tên và hiểu thông báo xóa. Ghi ngày, vai trò, nhận xét và cách xử lý vào LOG. Hiện chưa có biên bản phản hồi độc lập cho học phần.
- Điều kiện chốt gồm test tự động đạt, ca UI cốt lõi được diễn tập, repo mở được cho người chấm, Git không chứa bí mật và phiên bản trình bày có link commit hoặc tag xác định được.
