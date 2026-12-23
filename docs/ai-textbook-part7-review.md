# Hậu kiểm Phần VII

3 bài, 24 mục, 12 thực hành, 24 câu tự kiểm. Bản đầu acceptance 51368242046 PASS. Rà 12 bài thực hành:

| Bài | Ca | Điểm kiểm | Xử lý |
|---|---:|---|---|
| 30 | 1 | Cần xác định thời điểm báo | Giữ S1/S2 và mốc 28/12. |
| 30 | 2 | Làm tròn khác sai số | Giữ giá trị chính xác và quy tắc làm tròn. |
| 30 | 3 | Nguồn thật không đồng nghĩa nhận định đúng | Đối chiếu hồ sơ Phần V; không tạo DOI. |
| 30 | 4 | Chưa chạy ca cấu trúc | Chạy 10 ca, tách khỏi văn bản tự do. |
| 31 | 1 | Chưa có bản xuất thực chạy | Tạo tổng hợp, kiểm băm nguồn, schema, số. |
| 31 | 2 | Cài đặt có thể thay đổi | Đối chiếu Help Center hiện hành. |
| 31 | 3 | Không kiểm hệ thống thật | Giữ ghi chú vô hại, quyền tối thiểu. |
| 31 | 4 | Cần thử lỗi xuất dữ liệu | 13 lỗi, 2 bản sạch, 5 nguồn lỗi. |
| 32 | 1 | Lỗi nghiêm trọng không được hạ mức | Chặn trước kiểm kiểu và bằng chứng. |
| 32 | 2 | Thiếu ca lỗi nghiêm trọng + bằng chứng không hợp lệ | Bổ sung hồi quy True/None và True/chuỗi. |
| 32 | 3 | Ca cấu trúc không phải đánh giá AI | Ghi cờ do biên tập gán trước. |
| 32 | 4 | Hồ sơ thiếu kết quả thực chạy | Liên kết kết quả, số và phạm vi. |

Thực nghiệm chạy thật workflow 51369048670/job 158708826861: {"structured_correct":30,"structured_total":30,"unsafe_detected":13,"unsafe_total":13,"safe_accepted":2,"safe_total":2,"invalid_sources_rejected":5,"invalid_sources_total":5,"gate_correct":6,"gate_total":6}. Dữ liệu hư cấu 8×5 → 3×3, số giữ nguyên, nguồn không đổi SHA-256. 30 ca được mã hóa theo dữ kiện/cờ do biên tập gán, đã biết đáp án; không phải phép thử mô hình độc lập. Bộ kiểm chỉ áp dụng cấu trúc CSV mẫu, không chứng nhận ẩn danh hoặc quét mã độc. Phát hiện lỗi logic khi critical=True và evidence không hợp lệ; sửa ưu tiên chặn, thêm 7 ca hồi quy. Không ghi đã chạy hồi quy trước khi CI xác nhận. Đối chiếu OWASP 2026, NIST SP 800-188, OpenAI Help Center. Không dùng dữ liệu thật, không thử hệ thống thật. Giữ 32 bài, kho 550.


## Hậu kiểm bổ sung
Acceptance 51369568083 / job 158710592876 đã PASS, gồm hồi quy 7 ca ban đầu và trình duyệt 390/1280. Phát hiện bản mã thực nghiệm còn logic duyệt cũ; sửa đồng nhất với mã quy tắc (lỗi nghiêm trọng ưu tiên chặn), kiểm cả hai triển khai trên 10 ca và thêm 9 ca số học/miền/đơn vị. Lưu nguyên bản ghi thực nghiệm trước; CI mới kiểm kết quả lịch sử không đổi và hồi quy mở rộng. Không đánh đồng kiểm quy tắc với thử mô hình.
