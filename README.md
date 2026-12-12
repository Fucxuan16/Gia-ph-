# Nếp Nhà · Cây gia phả

Nếp Nhà là ứng dụng để nhiều người xem cùng một cây gia phả. Người xem có thể chọn một người để xem riêng nhánh hoặc tra quan hệ giữa hai người. Người quản lý mở khóa bằng mật khẩu để thêm, sửa hoặc xóa thành viên, cập nhật hồ sơ (ngày sinh/mất, ngày giỗ âm lịch, nơi sinh, tiểu sử và ảnh), và liên kết vợ/chồng. Trang có tìm tên không dấu, thu gọn nhánh, thu phóng, xem quan hệ, dòng thời gian gia đình, nhắc sinh nhật/ngày giỗ trong 30 ngày tới và in/lưu sơ đồ thành PDF. Dữ liệu cây được lưu vào Cloudflare D1; ảnh được lưu trong R2 và hiển thị công khai cùng cây.

Ngày sinh và ngày mất trong hồ sơ dùng dương lịch; ngày giỗ âm lịch được nhập riêng theo dạng `DD/MM`. Nhắc dịp sắp tới chỉ hiển thị trên trang, không gửi thông báo trình duyệt hay email. Nếu ngày giỗ thuộc tháng nhuận, có thể đánh dấu tháng nhuận; năm không có tháng nhuận tương ứng sẽ dùng tháng thường cùng số.

## Bản học phần · buổi thi 12/12/2026

Cập nhật hồ sơ ngày 05/12/2026 cho buổi thi thứ Bảy 12/12/2026. Dùng Node.js 22.13 trở lên, khuyến nghị Node 24. Các lệnh kiểm tra và demo dùng thư viện chuẩn của Node, không cần tài khoản cloud.

```sh
npm run check
npm test
npm run demo
```

Mở đúng địa chỉ loopback mà terminal in ra và lấy mật khẩu demo của lần chạy ngay tại terminal. Cây demo nằm trong SQLite bộ nhớ, gồm 8 người hư cấu. Khởi động lại để trả cây về trạng thái ban đầu. Nếu cổng 8788 đang bận, dùng `npm run demo -- 8789`.

| Cần tìm | Tài liệu |
|---|---|
| Đề tài, user story và nghiệm thu | [PROJECT](docs/PROJECT.md), [RELEASE](docs/RELEASE.md) |
| WBS, kế hoạch gốc và tiến độ | [PLAN](docs/PLAN.md), [LOG](docs/LOG.md) |
| Kiến trúc, dữ liệu và nguồn | [DESIGN](docs/DESIGN.md), [SOURCES](docs/SOURCES.md) |
| Rủi ro, kiểm thử và bằng chứng | [RISKS](docs/RISKS.md), [TEST-REPORT](docs/TEST-REPORT.md), [evidence](docs/evidence/) |
| Kịch bản thi và câu hỏi thường gặp | [DEMO](docs/DEMO.md) |

Kho nộp là [Fucxuan16/Gia-ph-](https://github.com/Fucxuan16/Gia-ph-). Chép link commit chốt khi gửi bài để người chấm mở đúng mã và hồ sơ. Báo cáo cá nhân và slide được nộp qua kênh học phần. Git bundle lưu tag ứng viên `v1.0.0-rc.1`. Danh sách bàn giao và lệnh chạy nằm trong [RELEASE](docs/RELEASE.md) và [DEMO](docs/DEMO.md).

## Thư mục dự án

```text
Nep-Nha-Project/
├── web/               Giao diện, mã JavaScript và hình ảnh
├── worker/            API gia phả và phiên quản lý
├── drizzle/           Các tệp SQL tạo bảng D1
├── scripts/           Tệp dựng ứng dụng
├── .openai/           Cấu hình để tạo Site mới trên ChatGPT Sites
├── .dev.vars.example  Tệp mẫu để đặt mật khẩu thử
├── package.json       Lệnh chạy, kiểm tra và triển khai
├── package-lock.json  Phiên bản thư viện dùng với npm ci
└── wrangler.jsonc     Cấu hình Cloudflare Workers và D1
```

## Chạy trên máy

Cần Node.js 22.13 trở lên và npm. Mở terminal trong thư mục dự án. Các lệnh chạy ứng dụng dùng Wrangler với cơ sở dữ liệu local lưu trên đĩa.

```sh
npm ci
```

Sao chép `.dev.vars.example` thành `.dev.vars` rồi điền mật khẩu thử vào `TREE_ADMIN_PASSWORD`. Sau đó chạy:

```sh
npm run dev
```

Mở địa chỉ được Wrangler in ra, thường là `http://localhost:8787`. Lệnh này tạo các bảng trong cơ sở dữ liệu trên máy và dựng ứng dụng. Để kiểm tra cú pháp và dựng mã mà không khởi động web, chạy `npm run check`.

## Triển khai lên Cloudflare

1. Đăng nhập Cloudflare và tạo cơ sở dữ liệu D1.

   ```sh
   npx wrangler login
   npx wrangler d1 create nep-nha
   ```

2. Tạo R2 bucket để lưu ảnh thành viên.

   ```sh
   npx wrangler r2 bucket create nep-nha-photos
   ```

3. Nếu Wrangler hỏi có tự thêm cấu hình D1 hay không, chọn **No** vì dự án đã có cấu hình. Chép ID vừa nhận vào `database_id` trong `wrangler.jsonc`. Giữ tên binding `DB`. Binding R2 `PHOTOS` đã được khai báo sẵn.
4. Tạo tệp `.env.production` cạnh `wrangler.jsonc`. Trong tệp này, đặt biến `TREE_ADMIN_PASSWORD` bằng mật khẩu bạn chọn cho bản online.
5. Tạo bảng và triển khai.

   ```sh
   npm run db:remote
   npm run deploy -- --secrets-file .env.production
   ```

6. Mở URL do Wrangler trả về. Kiểm tra cây ở chế độ xem, sau đó bấm **Quản lý cây** để kiểm tra việc mở khóa. Khi cập nhật mã ở những lần sau, chạy `npm run deploy`. [Tài liệu Cloudflare D1](https://developers.cloudflare.com/d1/get-started/) · [Cloudflare R2](https://developers.cloudflare.com/r2/) · [Quản lý biến bí mật](https://developers.cloudflare.com/workers/configuration/secrets/)

## Khôi phục dữ liệu từ bản sao lưu

Repository này chứa mã nguồn và cấu trúc cơ sở dữ liệu. Dữ liệu thật nằm trong tệp sao lưu gia phả riêng. Để nhập cây từ bản sao lưu vào cơ sở dữ liệu mới, chạy `npm run db:remote` trước, rồi dùng tệp `du-lieu/khoi-phuc.sql` từ ZIP sao lưu. Thay đường dẫn trong lệnh bằng vị trí tệp trên máy bạn.

```sh
npx wrangler d1 execute DB --remote --file "duong-dan/toi/khoi-phuc.sql"
```

Câu lệnh khôi phục nạp dữ liệu khi bảng gia phả chưa có bản ghi. Với cơ sở dữ liệu chạy thử trên máy, dùng `npm run db:local` và đổi `--remote` thành `--local`.

Tuần	Công việc chính	Kết quả thực tế (tóm tắt)
Tuần 1 (04–10/12)	Phạm vi, user story, WBS, rủi ro	Hồ sơ vào repo 04/12; có thông báo thi 12/12 nên dồn việc lên trước
Tuần 2 (11–17/12)	Thiết kế, demo, thử màn hình hẹp	Làm hồ sơ, ảnh, lịch âm 11/12; phát hiện mất tra quan hệ
Tuần 3 (18–24/12)	Kiểm thử, sửa lỗi, xin phản hồi	23/23 ca đạt; còn 2 lỗi mở; chưa có phản hồi độc lập
Tuần 4 (25–31/12)	Nghiệm thu, báo cáo, slide, diễn tập	Báo cáo và slide xong 12/12; chưa diễn tập bấm giờ
Ngày thi 12/12	Nộp, thuyết trình, demo	Để trống, điền sau buổi thi
