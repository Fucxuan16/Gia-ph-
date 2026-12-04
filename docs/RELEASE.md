# Phiên bản bàn giao và biên bản tự nghiệm thu

Ngày 04/12/2026. Bản ứng viên học phần **v1.0.0-rc.1**. Đây là tự nghiệm thu kỹ thuật trong môi trường mô phỏng và rà soát bản triển khai trước đó. Mốc thi và xác nhận của người chấm được bổ sung theo lịch học phần.

| Hạng mục | Bằng chứng | Tình trạng |
|---|---|---|
| Khách xem chung và tìm không dấu | TC02, UI01–02 | Đạt ở bản demo |
| Tra quan hệ và xem riêng một nhánh | TC16–TC20, UI07–UI09 | Đạt ở bản demo desktop ngày 05/12 |
| Mở khóa, bảo vệ quyền và thoát | TC03–06, TC11–13, UI03, UI06 | Đạt ở bản demo |
| Thêm, sửa, quản lý quan hệ | TC07, TC09, UI04 | Đạt ở bản demo |
| Xóa nhánh | TC10, UI05 | API xác nhận dữ liệu xóa, UI kiểm nhánh hủy. Còn ca xác nhận xóa trên UI. |
| Lưu cùng revision | TC08 | Đạt ở API |
| Build và demo ngoại tuyến | README, log API, ảnh demo | Đạt trên Windows và Node 24 |
| Bản trực tuyến | Sites v5, nguồn `8a5f9f0`, triển khai thành công ngày 05/12 | Có bản xem công khai. Demo ghi dùng localhost. |
| Tải/đa thiết bị và quyền repo người chấm | Lịch PLAN tuần 2–4, kênh nộp học phần | Chưa đủ bằng chứng hoặc chờ xác nhận |

Mở [Nếp Nhà trực tuyến](https://nep-nha-gia-pha-2m7q.mellowmoth14.chatgpt.site) để xem cây. Dùng bản localhost khi trình diễn dữ liệu hư cấu hoặc khi thử ghi.

## Gói nộp thứ Bảy 12/12/2026

| Sản phẩm | Mục cần gửi |
|---|---|
| Báo cáo cá nhân | PDF có 21 trang nội dung, ngoài bìa và mục lục |
| Mã nguồn và hồ sơ | Link commit chốt trong [repo Gia-ph-](https://github.com/Fucxuan16/Gia-ph-), có mã nguồn, `docs/`, nhật ký và bằng chứng |
| Thuyết trình | Bản PowerPoint 10 slide có ghi chú và tình huống demo |
| Demo | Dùng [DEMO](DEMO.md) hoặc phần chạy nhanh trong [README](../README.md) |

Repo GitHub lưu mã và hồ sơ kỹ thuật. Gửi trực tiếp báo cáo cá nhân và slide qua kênh do học phần thông báo. Giờ thi, kênh nộp và thời lượng chính thức theo thông báo của học phần.

## Nhận và chạy gói nộp

1. Clone repo `Fucxuan16/Gia-ph-` và checkout commit trong link nộp. Tag `v1.0.0-rc.1` có sẵn trong gói Git bundle ứng viên khi cần đối chiếu.
2. Dùng Node.js 22.13 trở lên. Chạy `npm run check`, `npm test` rồi `npm run demo`. Mở URL và lấy mật khẩu ngẫu nhiên của lần chạy từ terminal.
3. Trước ngày thi, rà bìa và slide, kiểm tra link GitHub, diễn tập luồng chính và ghi kết quả theo ngày thực hiện.

Tồn đọng gồm dữ liệu nhiều cây, nhiều quan hệ cha mẹ, lịch sử sửa theo người, báo cáo tải cloud và phép thử trên thiết bị thật. Xem kịch bản DEMO và bảng SOURCES cho nguồn, thư viện và phần hỗ trợ AI.
