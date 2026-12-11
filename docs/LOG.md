# Nhật ký và thay đổi

Ngày dưới đây dùng giờ Việt Nam. Các commit nguyên mẫu được giữ với thông điệp gốc. Mục nào thuộc kế hoạch sẽ chỉ bổ sung kết quả khi xảy ra.

Bản Git bundle dùng tên và địa chỉ Git thay thế để không đưa thông tin cá nhân vào gói nộp. Nội dung cây tệp, thứ tự, thông điệp, ngày tác giả và ngày commit được kiểm tra trùng với lịch sử nguồn. Các mã SHA đổi do trường nhận dạng Git thay đổi. Nhật ký dưới đây dẫn mốc của nguyên mẫu, Git bundle và kho GitHub theo từng hiện vật.

| Mã giao việc gốc | Mã trong bản bàn giao | Nội dung |
|---|---|---|
| 59ddecd | c24ad21 | Nguyên mẫu ban đầu |
| acffb03 | 9594a40 | Cây chung và lưu D1 |
| 43beb38 | 69c3ab5 | Phiên quản lý và xóa nhánh |
| 55bf55b | e464fa9 | Font tiếng Việt |
| ce81fbe | 697a5e4 | Thiết lập học phần, demo và kiểm thử |

| Mốc thực tế | Công việc | Bằng chứng | Quyết định tiếp theo |
|---|---|---|---|
| 20/11/2026 | Có phiên bản nguồn đầu của ứng dụng | `59ddecd` trong Git | Kiểm tra kiến trúc dựa trên diff |
| 20/11/2026 | Bổ sung Worker và cây lưu chung | `acffb03` | Giữ revision và dữ liệu trong D1 |
| 20/11/2026 | Bổ sung phiên quản lý, giới hạn thử, luồng xóa | `43beb38` | Kiểm thử quyền và dữ liệu lỗi |
| 21/11/2026 | Bổ sung Lora và Inter cục bộ, sửa chữ tiếng Việt | `55bf55b`, Site v4 | Kiểm font phục vụ đúng MIME |
| 04/12/2026 | Tạo bản bàn giao học phần, thêm demo độc lập và ca tự động | Git theo chủ đề, `test/`, `docs/evidence/` | Khóa kho dữ liệu thử riêng, theo lịch PLAN |
| 04/12/2026 | Chốt kế hoạch gốc, đối chiếu yêu cầu, bổ sung hồ sơ và kịch bản demo | PROJECT, PLAN, DESIGN, RISKS, RELEASE, DEMO | Cập nhật thực tế theo từng tuần |
| 05/12/2026 | Cập nhật bản học phần lên repo Gia-ph-, giữ bốn commit cũ | [`93dfa33`](https://github.com/Fucxuan16/Gia-ph-/commit/93dfa33f193dea259f3f2a37d3d3156c17dbbba4) | Dùng link GitHub để nộp mã và hồ sơ |
| 05/12/2026 | Ghi mốc thi 12/12 và kiểm lại API trên Node 24 | [PLAN](PLAN.md), [log kiểm lại](evidence/2026-12-05-api.txt) | Ưu tiên diễn tập luồng chính và rà gói nộp |
| 05/12/2026 | Bổ sung tra quan hệ và xem riêng một nhánh, chạy 20 ca tự động và thử hai luồng trên trình duyệt desktop | [Log tính năng](evidence/2026-12-05-kinship.txt), US08–US09 | Đưa một ví dụ tra tổ tiên chung vào demo |

| Thay đổi | Nguồn | Tác động và quyết định | Kiểm tra lại |
|---|---|---|---|
| CH01 · Cây dùng chung | Yêu cầu nguyên mẫu xem cùng gia đình | Worker và D1 thay cách lưu bằng cây ở trình duyệt; có thêm chi phí triển khai | TC02, TC07, TC08 |
| CH02 · Quản lý qua mật khẩu và xóa nhánh | Yêu cầu thao tác quản lý | Thêm session và xác nhận nhánh, giới hạn một vai trò sửa | TC03–06, TC10–13 |
| CH03 · Font tiếng Việt | Người dùng gửi ảnh chữ “Nếp Nhà” có dấu lệch | Đóng kèm tập font Việt, giữ font và giấy phép cùng mã | TC01 và kiểm ảnh/màn hình |
| CH04 · Demo độc lập | Yêu cầu đồ án, rủi ro phụ thuộc cloud | SQLite bộ nhớ và fixture hư cấu. Demo chạy cùng Worker qua localhost | TC01–15 và chạy demo |
| CH05 · Điều chỉnh hạn bàn giao | Thông báo ngày thi 12/12 | Giữ kế hoạch bốn tuần gốc, ghép nghiệm thu và diễn tập vào các mốc trước ngày thi | Đối chiếu PLAN, RELEASE và nhật ký thực tế |
| CH06 · Tra cứu cây lớn | Yêu cầu bổ sung tính năng trước buổi thi | Thêm hai thao tác đọc ở trình duyệt, dùng mô hình một cha/mẹ đã có | TC16–TC20, UI07–UI09 |

Khi cập nhật, thêm dòng với ngày, WBS, điều đã làm, URL hoặc commit, kết quả kiểm thử và quyết định tiếp theo. Giờ thực tế, buổi diễn tập và phản hồi độc lập còn chờ ghi nhận.
