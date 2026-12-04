# Rủi ro và chất lượng

Ngày đánh giá 04/12/2026. Mức đánh giá là nhận định chủ quan cho kế hoạch cá nhân.

| ID | Rủi ro | Dấu hiệu | Mức | Ứng phó và tiêu chí kiểm tra |
|---|---|---|---|---|
| R01 | Công bố tên và quan hệ thật thiếu chủ đích | Dữ liệu thật xuất hiện trong Git, ảnh hoặc URL demo | Cao | Chỉ dùng fixture hư cấu trong kiểm thử/thuyết trình. Rà file theo tag trước khi cấp quyền xem repo. |
| R02 | Quyền quản lý tập trung vào một mật khẩu | Nhiều người biết mật khẩu, thử sai lặp lại | Cao | Secret riêng theo môi trường, cookie có hạn, giới hạn lần thử. Khi mở rộng cần tài khoản riêng và audit. TC03–06, 11–13. |
| R03 | Hai người lưu gần như cùng lúc | UI trả 409 hoặc bản cũ đang mở | Cao | Điều kiện revision và tải lại trước khi nhập lại. TC08. |
| R04 | Xóa nhầm hậu duệ | Nhánh có nhiều người, người bấm chưa đọc số lượng | Cao | Đếm hậu duệ, yêu cầu xác nhận, có bản sao lưu riêng. TC10 và UI05. |
| R05 | Cloud, mạng hoặc môi trường thi gián đoạn | URL không vào, thiếu binding hay quyền truy cập | Cao | Demo localhost dùng SQLite, khởi động lại để reset. Kiểm tra online ở chế độ đọc trước ngày thi. |
| R06 | Cây lớn khó dùng | Vẽ chậm, tên tràn, các nút khó chọn | Trung bình | Thu gọn và tìm người. Kiểm tra bộ 500 qua API. Đo trình duyệt thiết bị thật trước khi cam kết hiệu năng. |
| R07 | Bằng chứng học phần thiếu diễn tiến | Chỉ có một lần tải lên hoặc thiếu ngày | Cao | Giữ commit nguyên mẫu, ghi tiến độ đúng ngày bốn tuần tới. Dùng Git bundle để bảo toàn lịch sử. |
| R08 | Lạm dụng tài khoản quản lý hoặc khóa chung | Một số người dùng chung IP bị khóa trong cửa sổ thử | Trung bình | Demo tách môi trường. Ghi nhận hạn chế và cân nhắc tài khoản riêng, theo từng người. |

## Cổng chất lượng

1. Dựng bundle và kiểm cú pháp qua `npm run check`.
2. Kiểm quyền, dữ liệu, xung đột, xóa nhánh và vòng đời phiên qua `npm test`.
3. Kiểm thao tác UI bằng dữ liệu thử, tách tình huống kiểm tra dự kiến khỏi kết quả có log.
4. Ghi lỗi với bước tái hiện, mong đợi, quan sát, thay đổi liên quan và kết quả thử lại. Rà bí mật, dữ liệu, phiên bản trước khi bàn giao.
