# Tài liệu tham khảo và nguồn sử dụng

Cập nhật 04/12/2026.

| Nguồn | Dùng trong dự án |
|---|---|
| Yêu cầu học phần mục 2–4 do người dùng cung cấp | Ma trận hiện vật, lịch bốn tuần, cấu trúc báo cáo |
| Mã Git Nếp Nhà, các commit 59ddecd, acffb03, 43beb38, 55bf55b | Nguyên mẫu và mốc kỹ thuật gốc |
| [Cloudflare Workers Fetch Handler](https://developers.cloudflare.com/workers/runtime-apis/handlers/fetch/) | Hợp đồng Request, Response và binding môi trường |
| [Cloudflare D1 Worker API](https://developers.cloudflare.com/d1/worker-api/) | Chuẩn bị SQL, bind tham số và chạy câu lệnh |
| [Cloudflare D1 Migrations](https://developers.cloudflare.com/d1/reference/migrations/) | Cách quản lý và áp dụng migration |
| [MDN Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie) | Ý nghĩa Secure, HttpOnly, SameSite và cookie có tiền tố |
| [GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases) | Gắn tag cho bản có thể truy vết |
| Lora và Inter, Google Fonts | WOFF2 được đóng kèm. Xem giấy phép trong `web/fonts/OFL-Lora.txt` và `web/fonts/OFL-Inter.txt`. |

Ứng dụng dùng JavaScript, CSS, SVG và Web Crypto. Wrangler khai báo trong package.json và khóa phiên bản trong package-lock.json. Node cung cấp SQLite và test runner cho demo. Không có framework giao diện hay template web bên ngoài được xác nhận. `web/banyan.jpg` và favicon được tái sử dụng từ nguyên mẫu Nếp Nhà. Nguồn gốc ảnh gốc ngoài nguyên mẫu chưa được xác nhận trong hồ sơ bàn giao, cần rà lại trước khi phát hành công khai mã/ảnh.

Codex hỗ trợ dựng ứng dụng trong các lượt trước, chuẩn bị repo, viết ca thử, chạy kiểm tra, thiết kế tài liệu và tạo bộ hồ sơ lần này. Họ tên, MSSV và phần sinh viên thực hiện/kiểm tra độc lập cần được điền dựa trên việc đã thực sự làm. Mô tả công nghệ AI là công cụ hỗ trợ phát triển và soạn hồ sơ.
