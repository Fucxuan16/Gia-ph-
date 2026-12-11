# Kịch bản thuyết trình và demo

Cập nhật 05/12/2026. Buổi thi thứ Bảy 12/12/2026. Bản chạy dùng dữ liệu hư cấu. Dành 7–8 phút cho một lần diễn tập để có số đo tham khảo, rồi điều chỉnh theo thời lượng thi chính thức.

## Chuẩn bị

1. Clone `https://github.com/Fucxuan16/Gia-ph-.git` hoặc tải ZIP từ link commit đã nộp. Dùng Node.js 22.13 trở lên, mở terminal trong thư mục dự án và chạy `npm run check` rồi `npm test`.
2. Chạy `npm run demo`, mở đúng URL in ra và giữ terminal để xem mật khẩu ngẫu nhiên. Có thể dùng `npm run demo -- 8789` nếu cổng mặc định bận.
3. Mở hai hồ sơ trình duyệt hoặc một cửa sổ ẩn danh. Hai tab thường có thể cùng dùng cookie. Khởi động lại demo giữa các lượt tập nếu muốn dữ liệu về trạng thái đầu.

## Trình diễn

| Thời lượng gợi ý | Việc làm | Kết quả quan sát |
|---|---|---|
| 1 phút | Trình bày bài toán, phạm vi và mốc kế hoạch | Một cây chung, hai vai trò, phạm vi gốc duy nhất |
| 1–2 phút | Tìm “pham minh an”, chọn **Xem riêng nhánh**. Chọn Lê Minh Khôi, chọn **Tra quan hệ** rồi gõ “nguyen ha binh”. | Nhánh còn 3 người. Phạm Thị Lan là tổ tiên chung, hai người nối qua hai nhánh riêng. |
| 1 phút | Bấm Quản lý cây, nhập sai một lần rồi nhập mật khẩu của phiên demo | Sai có thông báo. Đúng mở biểu mẫu. |
| 2 phút | Thêm một tên hư cấu dưới Phạm Minh An, sửa tên rồi làm mới cửa sổ khách | Khách thấy cây mới sau khi tải lại, giữ vai trò đọc |
| 1 phút | Chọn nhánh có con, mở xác nhận và bấm Hủy. Xóa người minh họa vừa tạo khi cần. | Hủy giữ nguyên cây. Xóa đã xác nhận có thông báo và cập nhật cây. |
| 1–2 phút | Thoát quản lý. Mở log 409 và chỉ vào SQL có điều kiện revision. Nêu hạn chế. | Phiên hết quyền ghi, giải thích được xung đột mà không ép tình huống trên web thật. |

Nếu mạng lỗi, dùng demo localhost. Nếu trình duyệt chặn phiên ở URL khác, dùng đúng `http://127.0.0.1:<cổng>` đã in. Có thể mở `docs/evidence/` để trình bày dữ liệu và mã trạng thái nếu cần chuyển phương án.

## Hỏi đáp

- **Vì sao lưu snapshot?** Thay đổi cây cần kiểm tra toàn bộ quan hệ. Một dòng với revision giúp ghi có điều kiện. Khi cần nhiều cây hoặc quản lý theo từng người, cân nhắc bảng và nhật ký thay đổi.
- **Nếu ẩn nút sửa, khách vẫn gửi PUT thì sao?** Worker kiểm cookie, hạn phiên và origin trước SQL. TC05–06 xác nhận đường ghi bị từ chối.
- **Xử lý ai lưu trước?** Hai yêu cầu giữ cùng revision. Một lần update thành công, lần còn lại 409 và cần tải lại trước khi chỉnh sửa.
- **Tìm tổ tiên chung thế nào?** Đi từ hai người lên theo `parentId`. Tổ tiên chung gần nhất là nút đầu tiên gặp ở cả hai đường. Mô hình hiện biểu diễn một cha hoặc mẹ đã ghi cho mỗi người.
- **Đo lường chất lượng đến đâu?** Đọc bảng TC/UI theo môi trường. Số đo 500 người là thao tác API trong tiến trình, chưa phải thời gian render, mạng hay SLA production.
- **Quản lý cá nhân thế nào?** Chỉ WBS, rủi ro R03/R05, một thay đổi CH03 và mốc log thật. Phân biệt lịch dự kiến với kết quả có ngày.
- **AI đã làm gì?** Codex hỗ trợ tạo nguyên mẫu, cấu hình, test và hồ sơ. Trình diễn một phần mã tự đọc và giải thích được. Điền phần tự làm theo việc sinh viên xác nhận thực tế.
