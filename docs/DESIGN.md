# Thiết kế, kiến trúc và cấu hình

Cập nhật 04/12/2026. Thiết kế phản ánh mã nguồn bàn giao.

## Kiến trúc triển khai

```mermaid
flowchart LR
    B["Trình duyệt<br/>HTML, CSS, JavaScript, SVG"]
    W["Worker theo origin<br/>Tài nguyên tĩnh + API"]
    D[("D1<br/>Cây, phiên, giới hạn thử")]
    C["Secret TREE_ADMIN_PASSWORD"]
    G["Git / scripts/build.mjs"]
    B <-->|"HTTPS, JSON, cookie"| W
    W <-->|"env.DB, SQL có tham số"| D
    C --> W
    G -->|"dist/server/index.js"| W
```

| Thành phần | Trách nhiệm | Đường dẫn |
|---|---|---|
| Giao diện | Chỉ mục, tính vị trí, vẽ SVG, lọc tên và quản lý biểu mẫu | `web/app.js`, `web/index.html`, `web/style.css` |
| Worker | Định tuyến, tài nguyên, xác thực, validate và ghi có revision | `worker/index.mjs` |
| Cơ sở dữ liệu | Lưu cây theo phiên bản, phiên đã băm và hạn lượt thử | `drizzle/0000_family_tree.sql`, `drizzle/0001_admin_access.sql` |
| Build và môi trường | Đóng gói web/font vào Worker. Chỉ định binding D1 | `scripts/build.mjs`, `wrangler.jsonc`, `.openai/hosting.json` |
| Demo và test | Tái sử dụng Worker với SQLite trong bộ nhớ, chạy loopback | `scripts/demo.mjs`, `scripts/local-d1.mjs`, `test/api.test.mjs` |

Chọn JavaScript thuần để giảm công cụ build và dễ đối chiếu UI với mã. Worker và D1 phù hợp nguyên mẫu vì định tuyến và đọc/ghi dưới cùng origin, bản dựng chỉ có một Worker. Phần dùng cloud vẫn cần hiểu binding, migration, secret và cách dựng lại trên máy.

## Dữ liệu

| Thành phần | Khóa và thuộc tính | Quy tắc |
|---|---|---|
| family_tree | id=1, revision, members_json | Mỗi lần lưu tăng revision. Cây mới bắt đầu khi revision yêu cầu là 0. |
| Thành viên trong JSON | id, name, parentId | ID ổn định, tên 1–100 ký tự sau cắt khoảng trắng. Gốc có parentId=null. |
| admin_sessions | token_hash, expires_at | Cookie gửi token. CSDL giữ hàm băm và hạn phiên. |
| admin_login_limits | visitor_key, expires_at, attempts | Bộ đếm dựa trên khóa dẫn xuất từ địa chỉ, tối đa 6 lần trong cửa sổ 10 phút trước khi bị chặn. |

Duyệt từ gốc để kiểm tra mọi nút đều liên thông. Kết hợp với quy tắc mỗi nút có một cha/mẹ và ID duy nhất, các chu trình bị tách khỏi gốc sẽ bị bác. Giới hạn ứng dụng là 8.000 thành viên và thân yêu cầu ghi tối đa 1 MiB. JSON toàn cây giúp mỗi lần thêm, đổi nhánh, xóa được kiểm tra như một ảnh chụp nhất quán. Chi phí là đọc/ghi và kiểm tra toàn cây, ít thuận lợi cho truy vấn từng quan hệ, nhiều cây và lịch sử chỉnh sửa.

## Hợp đồng API

| Phương thức | Input và quyền | Output và lỗi chính |
|---|---|---|
| GET /api/tree | Công khai. Cookie tùy chọn | members, revision, canEdit. 503 khi lỗi đọc |
| PUT /api/tree | JSON revision và members, cùng origin, cookie còn hạn | 200 tăng revision. 400 dữ liệu lỗi, 403 quyền/origin, 409 xung đột, 413 thân quá lớn, 415 loại nội dung |
| POST /api/admin/session | JSON password, cùng origin | 200 cookie. 401 sai, 429 quá lượt, 503 thiếu secret hoặc lỗi DB |
| DELETE /api/admin/session | Cùng origin, cookie hiện hành nếu có | 200 thu hồi token và xóa cookie |

## Lần theo mã

1. `refreshTree()` gọi GET. `applySnapshot()` đưa dữ liệu vào `indexMembers()`, sau đó `layoutTree()` tính các tầng và vị trí. `drawConnections()` dựng đường nối SVG. `matchingPeople()` chuẩn hóa dấu để lọc tên.
2. `saveMember()` tạo snapshot, giữ ID khi sửa và gửi qua `persistTree()`. `updateTree()` kiểm origin, session, JSON và `validateTree()`. SQL chỉ UPDATE khi revision trong D1 khớp. Nếu không tác động một dòng, trả 409.
3. `askToDelete()` và `removeSelectedBranch()` xác định hậu duệ, hiện số người, rồi chỉ gửi sau xác nhận. Ở tầng Worker, snapshot xóa thiếu hậu duệ bị kiểm tra lại theo quy tắc cha/mẹ hợp lệ.
4. `findRelationship()` trong `web/kinship.js` lần theo `parentId` từ mỗi người rồi chọn tổ tiên đầu tiên xuất hiện ở cả hai đường. Mỗi lần tra tốn thời gian và bộ nhớ tỷ lệ với tổng độ sâu của hai đường. Trình duyệt dùng snapshot đã đọc nên thao tác này không phát sinh API ghi.
5. `layoutTree()` dùng người đầu nhánh làm gốc hiển thị tạm, vẫn giữ số đời của cây đầy đủ. Tìm tên dùng chỉ mục toàn cây. Nếu kết quả nằm ngoài nhánh, giao diện mở lại toàn cây và đưa kết quả vào tầm nhìn.

## Quy ước cấu hình và Git

- `main` giữ phiên bản bàn giao. Một commit cho một thay đổi có thể giải thích, kèm test hoặc log khi phù hợp. Nhánh `feature/<chu-de>` hay `fix/<chu-de>` cho thay đổi có rủi ro. Tag đánh dấu bản đã kiểm tra, không di chuyển tag đã chia sẻ.
- Ghi Node, lockfile, binding DB, cách chạy và tách secret theo môi trường. Không đưa `.env`, `.dev.vars`, dữ liệu gia đình, `dist` hoặc `node_modules` vào repo.
- D1 cloud lưu bền. Demo bộ nhớ khởi tạo từ hai migration SQL và dữ liệu mẫu. Demo minh họa API, không thay thế phép kiểm tra lưu bền trên cloud hoặc cấu hình hạ tầng.

Nguồn kỹ thuật: [Worker fetch](https://developers.cloudflare.com/workers/runtime-apis/handlers/fetch/), [D1 Binding API](https://developers.cloudflare.com/d1/worker-api/), [Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie).
