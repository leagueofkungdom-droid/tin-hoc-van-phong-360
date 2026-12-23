# Hậu kiểm chất lượng chuyên trang AI (23/12/2026)

- Catalog: 550 bài, 14 chuyên mục; 150 bài kiến thức, 100 kỹ thuật Prompt, 200 mẫu và 100 hỏi đáp. Không đổi hoặc xóa ID.
- Đã rà soát tiêu đề và nội dung giải thích của toàn bộ catalog, kiểm tính đầy đủ các trường, sàng lọc trùng lặp; biên tập lại 35 bài có điểm cần chỉnh hoặc cần ví dụ cụ thể hơn.
- Thay URL tham khảo cho 45 bài; gắn nhãn phạm vi nguồn cho 550 bài. Có 24 bài được đối chiếu phạm vi nguồn trong lượt biên tập này (không có nghĩa toàn bộ từng nhận định đã xác minh độc lập).
- Ví dụ ưu tiên: p-value/H₀, calibration, M39, ẩn danh và giả danh, JSON và schema, OR/RR, CI, Excel và số học. Các ví dụ là dữ liệu giả lập.
- Phân biệt tài liệu phương pháp Prompt với tài liệu theo chủ đề; nguồn tổng quan không thay tài liệu chuyên ngành. Không khẳng định nguồn có HTTP 200 là đúng về nội dung.
- Độ dài được đánh giá theo mục đích tra cứu nhanh, không kéo dài tự động để tăng số từ. Các mẫu chưa thực nghiệm trên tất cả nền tảng.
- Bộ lọc phân biệt 4 nhóm nghiệm thu, giữ nguyên 14 chuyên mục và đường dẫn.

## Điều kiện nghiệm thu

1. Cấu trúc: đủ số lượng, ID, trường, trang HTML, sitemap, chỉ mục; chạy CI.
2. Biên tập: đúng mục đích, ví dụ nhất quán, nguồn được ghi rõ phạm vi, không gây hiểu nhầm. Sàng lọc đã thực hiện; các trường hợp rủi ro được sửa chọn lọc.
3. Chuyên môn toàn diện: cần đối chiếu từng nhận định với tài liệu phù hợp, thực nghiệm tác vụ phụ thuộc công cụ theo phiên bản/tài khoản, và thẩm định bởi người có chuyên môn theo lĩnh vực. Chưa chứng nhận đạt điều kiện này. Không ghi nhận nghiệm thu độc lập hoặc thử 550/550 Prompt khi chưa có bằng chứng.

Dữ liệu từng bài: [ai-quality-review-550.json](ai-quality-review-550.json). Báo cáo cố định theo phiên bản đã rà soát; trạng thái CI và deploy phải kiểm tra từ GitHub Actions sau commit.
