# Hậu kiểm Phần III – 23/12/2026

6 bài, 44 mục, 18 thực hành, 30 câu hỏi; giữ kho 550 mục. Bản đầu đạt acceptance 51317634550. Hậu kiểm 18 bài thực hành:

| Bài | Thực hành | Vấn đề/điểm cần kiểm | Xử lý |
|---|---:|---|---|
| 10 | 1 | Gộp A/B vào cùng lời nhắn | Hai nút riêng, cùng điều kiện, 6 tiêu chí. |
| 10 | 2 | Ràng buộc xung đột | Giữ hai lựa chọn, không tự bỏ điều kiện. |
| 10 | 3 | Nguồn chưa rõ An nhận việc; thiếu bảng đầy đủ | Làm rõ và hoàn chỉnh bảng. |
| 11 | 1 | Có nguy cơ ghép sai nhóm | Giữ phạm vi nhóm A và giá thiếu. |
| 11 | 2 | ASCII khó hiểu, đáp án thiếu cột | Dùng chữ số 0–9, đủ cột. |
| 11 | 3 | Chưa định nghĩa thiếu, chưa so hiệu quả ví dụ | Null rõ, A/B cùng ca. |
| 12 | 1 | Thiếu cột gốc/đơn vị | Đáp án đủ bảng. |
| 12 | 2 | JSON chỉ kiểm bằng mắt | Bộ kiểm cục bộ, nhãn và kiểu rõ. |
| 12 | 3 | Nhật ký sơ lược | Trước/sau/lý do. |
| 13 | 1 | Gộp hai lượt | Tách rà, duyệt, sửa. |
| 13 | 2 | Giữ ngoài phạm vi | Giữ 3 trường và nhật ký. |
| 13 | 3 | Chưa có sản phẩm chuyển tiếp | Gói mẫu đầy đủ. |
| 14 | 1 | Kể chuỗi chưa phải thực hành | 3 lượt có điểm kiểm. |
| 14 | 2 | Điểm chi phí dễ hiểu ngược | Hướng điểm, công thức. |
| 14 | 3 | Prompt không cấp quyền | Giữ bài chỉ đọc, không bật quyền. |
| 15 | 1 | Phiếu từng ca, hướng dẫn có thể chạy lô | 12 lượt, hai mẫu số. |
| 15 | 2 | Điểm tổng che lỗi | Giữ tiêu chí bắt buộc. |
| 15 | 3 | Đáp án chưa đủ sản phẩm | Bảng, hai bản nháp, rubric. |

## Thử nghiệm độc lập
Mô hình Qwen2.5-0.5B-Instruct-Q4_K_M, 4 ca ghép cặp, 2 lượt mỗi phiên bản, 16 phản hồi thật. JSON thuần và đúng toàn bộ: A 0/8, B 0/8. Phân tích phụ bóc đúng một khối Markdown: A 0/8, B 2/8 (P3-03). A có 2 phản hồi bị cắt do giới hạn độ dài; B không bị cắt. Giữ toàn bộ lỗi; không coi đây là bằng chứng B vượt trội. Run 51318623683, raw records docs/ai-part3-ab-results.json. Thêm kết quả vào Bài 15 để người học thấy giới hạn của Prompt. Chưa thử mọi bài, mọi mô hình hoặc người học. Không kết luận hiệu quả đào tạo.

## Tiêu chuẩn
Đối chiếu tài liệu OpenAI và Anthropic về yêu cầu, ví dụ, structured outputs, retrieval, reasoning và evaluation. 6 cầu nối kỹ năng, bài thực hành A/B thật, chuỗi 3 lượt, bộ kiểm JSON cục bộ, bảng nghiệm thu 6 tiêu chí. Tách kiểm số học, thử mô hình và đánh giá người học. Không tăng số bài chính; chưa nghiệm thu độc lập.
