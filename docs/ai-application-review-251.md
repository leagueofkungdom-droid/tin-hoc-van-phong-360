# Đối chứng ứng dụng 251 bài — 23/12/2026

- 251 tình huống giả lập riêng, đầu ra đối chiếu trọng điểm được thêm vào ví dụ thực hành; giữ 550 bài và ID. Các ca cần sản phẩm dài (slide, video, bài kiểm tra...) chỉ nêu phần kiểm trọng điểm, không thay sản phẩm hoàn chỉnh.
- 90 phép kiểm số học, phân nhóm, chuỗi, lịch, dữ liệu giả lập đã thực thi bằng JavaScript và đạt 90/90. Đây không phải thực nghiệm từng Prompt, Excel, Copilot hay giao diện website.
- 161 bài có ca tham chiếu nhưng chưa có phép kiểm thực thi độc lập. Không có lần gọi mô hình AI độc lập mới. Chưa thẩm định độc lập về chuyên môn; không thay đổi trạng thái evidence của 251 bài chỉ vì có ca ứng dụng.
- Tất cả giá, điều khoản, quy định, dữ liệu, mốc giả lập chỉ để luyện tập. Không dùng dữ liệu thật.

Hồ sơ: [251 ca](ai-application-cases-251.json), [hồ sơ 550 bài](ai-claim-review-550.json). Tái lập kiểm quy tắc: `node tests/ai-application-cases.cjs`. Đã thêm vào workflow nghiệm thu; kết quả CI cần xác nhận sau commit.
