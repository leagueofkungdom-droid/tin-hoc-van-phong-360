# Thực nghiệm Prompt độc lập

## Thiết kế
- Giữ nguyên catalog 550 bài. 251 tình huống đã công bố là bộ ca tham chiếu, không phải kết quả thực nghiệm.
- Pilot 6 ca mới, mỗi ca 2 lần, ngữ cảnh mới, seed 42/43, temperature 0,2, tối đa 384 token. Chỉ gửi Prompt gốc và dữ liệu giả lập, không gửi đáp án hoặc lịch sử hội thoại. Ca giữ lại khác ví dụ cũ; không tuyên bố chưa từng xuất hiện trong dữ liệu huấn luyện.
- Mô hình thăm dò Qwen2.5-0.5B-Instruct Q4_K_M (Apache-2.0), chạy CPU trên runner chuẩn của kho công khai, không API trả phí hay khóa truy cập. GGUF xác minh SHA-256; llama.cpp server b10362 khóa digest. Đây là mô hình nhỏ, không đại diện cho ChatGPT, Gemini, Claude, Copilot hay NotebookLM.
- Dữ liệu là giả lập, không đưa tài liệu thật hoặc thông tin nhận dạng vào log. Không dùng kết quả pilot để tự động thay nội dung bài.
- Phân biệt **đã sinh đầu ra**, **đạt tiêu chí**, **không đạt**, **chưa đánh giá** và **lỗi thực thi**. Lần chạy có output không mặc định đạt. Chấm từng tiêu chí của ai-independent-pilot.json bằng bằng chứng trích từ output; tiêu chí bắt buộc phải đều đạt mới đạt ca. Nếu bị cắt hoặc thiếu thành phần, đánh giá thiếu, không sửa tay đầu ra gốc. Lưu cả lần thất bại, mẫu số gồm mọi lần yêu cầu; báo riêng lỗi hạ tầng.
- Đối với 251 ca, chạy cùng công cụ cục bộ tương thích OpenAI ở 127.0.0.1:8080: python3 scripts/run-independent-prompts.py --suite application --model TEN_MODEL --limit 251 --repeats 2 --output results.jsonl. Chỉ thực hiện khi môi trường và tài nguyên phù hợp. Với Prompt cần thao tác tệp/ảnh/video, chỉ kiểm tra văn bản không đủ: phải thử trên nền tảng đích.
- 74 bài hướng dẫn theo sản phẩm: dùng hồ sơ ai-platform-trials-74.json, chọn đúng phiên bản, cung cấp tài liệu giả lập và ghi minh chứng thao tác thực tế. Đánh giá riêng từng sản phẩm, không quy đổi từ Qwen hoặc từ kết quả tự áp dụng trong chat.
- Người chấm lưu ID ca, model, phiên bản, lần chạy, từng tiêu chí đạt/không đạt, trích bằng chứng, lỗi nghiêm trọng, kết luận. Không chấm bằng điểm tự đánh giá của AI. Khi có tranh luận chuyên môn, cần người thẩm định lĩnh vực.

## Kết quả
Tại thời điểm tạo bộ thử, chưa có kết quả mô hình độc lập mới. Kết quả gốc lưu ở log và artifact của GitHub Actions; không đánh dấu đã đạt khi chưa xem phản hồi và chấm tiêu chí.
