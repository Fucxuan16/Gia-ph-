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

### Kế hoạch theo tuần

Kế hoạch gốc lập ngày 04/12/2026, tổng 40 giờ dự kiến cho một sinh viên. Do ngày thi là 12/12/2026, các việc của tuần 2–4 được kéo lên trước ngày thi. Cột cuối ghi theo nhật ký Git và hồ sơ trong repo đến hết ngày 12/12/2026.

| Tuần / thời gian | Công việc và mục tiêu tự đặt | Đầu ra dự kiến | Thời lượng / phụ thuộc | Kết quả thực tế và điều chỉnh |
|---|---|---|---|---|
| **Tuần 1**<br>21/11 – 25/11 | Chốt phạm vi và lý do chọn đề tài (so sánh 3 phương án). Viết user story và tiêu chí chấp nhận. Lập WBS, sổ rủi ro, nhật ký thay đổi. | PROJECT, PLAN, RISKS, LOG trong Git. Ma trận yêu cầu có ca kiểm chứng cho mọi tiêu chí Must. | 9 giờ (W1.1–W1.3).<br>Phụ thuộc: nguyên mẫu làm ngày 20–21/11. | 04/12: đưa hồ sơ vào repo. 05/12: có thông báo thi 12/12 nên dồn nghiệm thu, diễn tập lên trước ngày thi; thêm tra quan hệ và xem riêng nhánh (20 ca tự động đạt).<br>Giờ thực tế: [  ] giờ. |
| **Tuần 2**<br>25/11 – 1/12 | Mô tả mô hình cây và kiến trúc. Soát cấu hình, tái dựng demo từ bản sạch. Thử giao diện màn hình hẹp. | DESIGN, sơ đồ kiến trúc và API. Demo chạy ở localhost. Ghi trình duyệt, kích thước và kết quả thử. | 10 giờ (W2.1–W2.3).<br>Phụ thuộc: W1.2 (yêu cầu). | DESIGN và demo độc lập đã có từ 04/12. 11/12: thêm hồ sơ thành viên, ảnh, vợ/chồng, lịch âm, nhắc dịp. 12/12: chụp giao diện desktop và 390 px, không cuộn ngang. Điều chỉnh: phát hiện tra quan hệ và xem nhánh bị mất sau lần gộp mã 11/12, cần khôi phục.<br>Giờ thực tế: [  ] giờ. |
| **Tuần 3**<br>1/12 – 7/12 | Kiểm thử dữ liệu, quyền và xung đột revision. Phân loại, sửa lỗi và kiểm tra lại. Xin một người dùng thử 3 thao tác và ghi phản hồi. | Log kiểm thử chạy lại được. Danh sách lỗi có bước tái hiện. Biên bản phản hồi người dùng. | 10 giờ (W3.1–W3.2).<br>Phụ thuộc: demo chạy được (W2.2). | Làm sớm hơn kế hoạch: 04/12 và 05/12 đạt 15 rồi 20 ca; 12/12 chạy lại 23/23 ca đạt. Lỗi còn mở: ngày mất trước ngày sinh vẫn lưu được (DEF05), mất tra quan hệ trên giao diện (DEF04). Chưa có phản hồi người dùng độc lập. |
| **Tuần 4**<br>7/12 – 11/12 | Tự nghiệm thu và kiểm tra repo mở được cho người chấm. Hoàn thiện báo cáo, slide, kịch bản demo. Diễn tập có bấm giờ. Dành giờ dự phòng. | Repo hoặc tag chốt. Báo cáo, slide thuyết trình, kịch bản demo 7 phút. | 11 giờ (W4.1–W4.3).<br>Phụ thuộc: kết quả kiểm thử tuần 3. | Dồn lên trước 12/12: báo cáo 26 trang và bộ slide hoàn thành ngày 12/12. Chưa làm: diễn tập có bấm giờ, xác nhận quyền truy cập repo của người chấm. |
| **Ngày thi theo kế hoạch**<br>12/12/2026 | Nộp toàn bộ dự án, báo cáo; thuyết trình và demo. | Repo/phiên bản chốt, hồ sơ/log, báo cáo, tài liệu trình bày. | Theo lịch thi học phần. |  |

### Mốc phát triển qua Git

Bảng ghi những thay đổi có kết quả kiểm chứng hoặc có bằng chứng đi kèm. Số tuần theo kế hoạch học phần, ngày theo thời điểm thực hiện ghi trong hồ sơ. Xem [lịch sử Git đầy đủ](https://github.com/Fucxuan16/Gia-Pha/commits/main/) và [nhật ký dự án](docs/LOG.md).

| Tuần / ngày | Mục tiêu hoặc thay đổi | Commit/PR/tag | Kết quả kiểm chứng | Quyết định tiếp theo |
|---|---|---|---|---|
| Tuần 1 · 20–21/11/2026 | Khởi tạo nguyên mẫu, lưu cây bằng D1, bổ sung phiên quản lý và phông tiếng Việt | `59ddecd`, `acffb03`, `43beb38`, `55bf55b` ([mã gốc trong nhật ký](docs/LOG.md)) | Có nguyên mẫu. Chưa có kết quả kiểm thử tự động tại mốc này. | Dựng demo độc lập và kiểm thử quyền sửa cây. |
| Tuần 2 · 04/12/2026 | Hoàn thiện thiết kế, dựng demo localhost và bổ sung kiểm thử API | [`93dfa33`](https://github.com/Fucxuan16/Gia-Pha/commit/93dfa33f193dea259f3f2a37d3d3156c17dbbba4), tag `v1.0.0-rc.1` trong Git bundle | **Đạt 15/15 ca API.** Có [log kiểm thử](docs/evidence/2026-12-04-api.txt) và [ảnh demo](docs/evidence/2026-12-04-demo.jpg). | Dùng demo localhost để kiểm lại trước ngày thi. |
| Tuần 3 · 05/12/2026 | Bổ sung tra quan hệ và xem riêng nhánh, kiểm thử logic và giao diện | [`e580488`](https://github.com/Fucxuan16/Gia-Pha/commit/e58048859bed28dc6782951a365fc5861e8ef1ca) | **Đạt 20/20 ca tự động.** Ghi kết quả ba tình huống giao diện desktop trong [báo cáo kiểm thử](docs/TEST-REPORT.md). | Đưa thao tác tra tổ tiên chung vào kịch bản demo. |
| Tuần 4 · 11/12/2026 | Bổ sung hồ sơ, ảnh, liên kết vợ/chồng và nhắc dịp, sau đó gộp mã | [`0cd0bcd`](https://github.com/Fucxuan16/Gia-Pha/commit/0cd0bcdb127fc2c9009d5c5b04be0ebe21544576), [`dba6f5e`](https://github.com/Fucxuan16/Gia-Pha/commit/dba6f5e9c3d5fce66c38fb3dacd48db55a2dcc8d) | **Chưa đạt trên giao diện.** Sau khi gộp mã, tra quan hệ và xem riêng nhánh bị mất. | Khôi phục hai thao tác và kiểm tra lại trên trình duyệt. |
| Ngày thi · 12/12/2026 | Chạy lại kiểm thử và cập nhật tiến độ | [`e9acecc`](https://github.com/Fucxuan16/Gia-Pha/commit/e9acecc371a704400f55d5d46bf9eea9a5d41ab0) (cập nhật tiến độ trong README) | **Đạt 23/23 ca tự động** theo bảng tiến độ. Còn DEF04 (mất tra quan hệ trên giao diện) và DEF05 (vẫn lưu được ngày mất trước ngày sinh). | Ghi rõ lỗi còn mở và gửi link commit tương ứng với bản bàn giao. |

## User story và tiêu chí chấp nhận

**Must** là yêu cầu bắt buộc. **Should** là yêu cầu nên có.

| Mã | Ưu tiên | User story | Tiêu chí chấp nhận |
|---|---|---|---|
| US01 | Must | Là người xem, tôi muốn mở cây gia phả mà không cần nhập mật khẩu để tra cứu thông tin người thân. | Khách xem được cây và không có quyền sửa. Khi chọn một thành viên, hệ thống hiển thị cha hoặc mẹ và số con. |
| US02 | Must | Là người xem, tôi muốn tìm tên không dấu để nhanh chóng đến đúng người trên cây. | Khi chọn kết quả tìm kiếm, hệ thống hiển thị người đó và mở nhánh chứa họ nếu nhánh đang thu gọn. |
| US03 | Must | Là người quản lý, tôi muốn mở khóa bằng mật khẩu và thoát khi làm xong để kiểm soát quyền chỉnh sửa. | Mật khẩu đúng cấp quyền sửa. Mật khẩu sai không cấp quyền. Khi thoát, phiên quản lý hết hiệu lực. |
| US04 | Must | Là người quản lý, tôi muốn tạo người gốc, thêm con và sửa tên để cập nhật cây gia phả. | Cây có tối đa một người gốc, mỗi thành viên có mã riêng và thay đổi đã lưu vẫn hiển thị sau khi tải lại trang. |
| US05 | Must | Là người quản lý, tôi muốn xác nhận trước khi xóa một người hoặc một nhánh để tránh mất dữ liệu do thao tác nhầm. | Bấm **Hủy** giữ nguyên cây. Bấm **Xác nhận** xóa người được chọn và các hậu duệ thuộc nhánh đó. |
| US06 | Must | Là người quản lý, tôi muốn biết khi người khác đã lưu trước tôi để tránh ghi đè thay đổi của họ. | Khi hai lượt lưu dùng cùng phiên bản cây, chỉ lượt đầu thành công. Lượt sau nhận thông báo xung đột và có thể tải lại cây mới nhất. |
| US07 | Should | Là người chấm, tôi muốn chạy bản demo với dữ liệu hư cấu để tự kiểm tra các thao tác mà không cần tài khoản cloud. | Có hướng dẫn chạy kiểm thử và demo. Demo chạy trên máy cục bộ, có cây mẫu và in mật khẩu quản lý ra terminal. |
| US08 | Should | Là người xem, tôi muốn tra quan hệ giữa hai thành viên để biết họ có quan hệ họ hàng như thế nào. | Khi chọn hai người, hệ thống hiển thị quan hệ trực hệ, cha hoặc mẹ chung, hoặc tổ tiên chung gần nhất và đường dẫn tương ứng. |
| US09 | Should | Là người xem, tôi muốn xem riêng một nhánh để dễ theo dõi các thế hệ trong nhánh đó. | Hệ thống chỉ hiển thị người đầu nhánh và hậu duệ, đồng thời giữ nguyên số đời. Người xem có thể quay lại toàn cây hoặc tìm người ở nhánh khác. |

**Tình trạng nghiệm thu:** US08 và US09 đã được thử ngày 05/12/2026. Hai chức năng cần được khôi phục và kiểm thử lại trên giao diện sau lần gộp mã ngày 11/12/2026.


### Rủi ro dự đoán

Mức độ là đánh giá chủ quan của kế hoạch cá nhân, chưa tính theo xác suất và tác động. Các rủi ro R01–R08 được lập ngày 04/12/2026; R09 bổ sung ngày 12/12/2026 vì đã xảy ra thật.

| Mã | Rủi ro | Dấu hiệu | Mức | Ứng phó và cách kiểm tra |
|---|---|---|---|---|
| R01 | Công bố tên và quan hệ thật thiếu chủ đích | Dữ liệu thật xuất hiện trong Git, ảnh hoặc URL demo | Cao | Chỉ dùng dữ liệu hư cấu khi kiểm thử và thuyết trình. Rà tệp theo tag trước khi cấp quyền xem repo. |
| R02 | Quyền quản lý chỉ dựa vào một mật khẩu chung | Nhiều người biết mật khẩu, thử sai lặp lại | Cao | Mật khẩu là secret theo môi trường, cookie có hạn 8 giờ, giới hạn 6 lần thử mỗi 10 phút. Khi mở rộng cần tài khoản riêng và lịch sử sửa. Ca TC03–06, TC11–13. |
| R03 | Hai người lưu gần như cùng lúc | Giao diện báo lỗi 409 hoặc đang mở bản cũ | Cao | Ghi có điều kiện theo revision, tải lại cây trước khi nhập lại. Ca TC08. |
| R04 | Xóa nhầm cả nhánh hậu duệ | Nhánh có nhiều người, người bấm chưa đọc số lượng | Cao | Đếm hậu duệ, yêu cầu xác nhận, có bản sao lưu riêng. Ca TC10, UI05. |
| R05 | Mạng hoặc cloud gián đoạn khi thi | URL không vào được, thiếu quyền hoặc binding | Cao | Dùng demo localhost với SQLite trong bộ nhớ; kiểm tra bản online ở chế độ đọc trước ngày thi. |
| R06 | Cây lớn khó dùng | Vẽ chậm, tên tràn, khó chọn nút | Trung bình | Thu gọn nhánh và tìm người. Đã kiểm 500 người qua API; cần đo trên trình duyệt và thiết bị thật. |
| R07 | Bằng chứng tiến độ học phần thiếu diễn tiến | Chỉ có một lần tải lên, thiếu ngày | Cao | Giữ lịch sử commit, ghi nhật ký theo ngày, lưu Git bundle. |
| R08 | Người dùng chung địa chỉ IP bị khóa đăng nhập | Nhiều người cùng bị chặn trong cửa sổ thử | Trung bình | Demo tách môi trường; ghi nhận là hạn chế, cân nhắc tài khoản theo từng người. |
| R09 | Mất chức năng khi gộp nhánh mã nguồn | Chức năng có trong tài liệu và test nhưng không còn trên giao diện (đã xảy ra với tra quan hệ và xem riêng nhánh sau commit `dba6f5e`) | Cao | Chạy lại kiểm thử và duyệt giao diện sau mỗi lần gộp; khôi phục từ commit `e580488`; thêm kiểm thử giao diện tự động. |
