# Phiên bản bàn giao và biên bản tự nghiệm thu

Ngày 04/12/2026. Bản ứng viên học phần **v1.0.0-rc.1**. Đây là tự nghiệm thu kỹ thuật trong môi trường mô phỏng và rà soát bản triển khai trước đó. Mốc thi và xác nhận của người chấm được bổ sung theo lịch học phần.

| Hạng mục | Bằng chứng | Tình trạng |
|---|---|---|
| Khách xem chung và tìm không dấu | TC02, UI01–02 | Đạt ở bản demo |
| Mở khóa, bảo vệ quyền và thoát | TC03–06, TC11–13, UI03, UI06 | Đạt ở bản demo |
| Thêm, sửa, quản lý quan hệ | TC07, TC09, UI04 | Đạt ở bản demo |
| Xóa nhánh | TC10, UI05 | API xác nhận dữ liệu xóa, UI kiểm nhánh hủy. Còn ca xác nhận xóa trên UI. |
| Lưu cùng revision | TC08 | Đạt ở API |
| Build và demo ngoại tuyến | README, log API, ảnh demo | Đạt trên Windows và Node 24 |
| Bản triển khai nguyên mẫu | Site v4, nền tảng báo active ngày 04/12, liên kết bên dưới | Có bản chạy công khai cho nguyên mẫu |
| Tải/đa thiết bị và quyền repo người chấm | Lịch PLAN tuần 2–4, kênh nộp học phần | Chưa đủ bằng chứng hoặc chờ xác nhận |

Nguyên mẫu trực tuyến kiểm tra theo thông tin triển khai: [Nếp Nhà](https://nep-nha-gia-pha-2m7q.mellowmoth14.chatgpt.site). Dùng bản localhost khi trình diễn dữ liệu hư cấu hoặc khi thử ghi.

## Nhận và chạy gói nộp

1. Clone `nep-nha-cuoi-ky.bundle` để giữ lịch sử. ZIP nguồn phù hợp đọc và chạy nhưng không thay lịch sử.
2. Checkout `v1.0.0-rc.1`. Chạy `npm run check`, `npm test` rồi `npm run demo`. Lấy mật khẩu ngẫu nhiên của lần chạy từ terminal.
3. Trước ngày thi, xác nhận người chấm mở được repo, chạy lại demo, ghi kết quả có ngày và đánh tag mới nếu thực tế có sửa.

Tồn đọng gồm dữ liệu nhiều cây, nhiều quan hệ cha mẹ, lịch sử sửa theo người, báo cáo tải cloud và phép thử trên thiết bị thật. Xem kịch bản DEMO và bảng SOURCES cho nguồn, thư viện và phần hỗ trợ AI.
