# Hậu kiểm nguồn và thực nghiệm Prompt — 23/12/2026

- Giữ 550 bài, 14 chuyên mục và toàn bộ ID.
- Xử lý 4 URL lỗi từ lượt trước bằng tài liệu thay thế đã đọc được: NIST (p-value), Elastic (inverted index), Crossref (metadata), Microsoft (Copilot Word). URL cũ không còn trong catalog.
- Điều chỉnh URL chính cho 59 bài; 74 bài có nhận định cụ thể được đối chiếu với nguồn công khai. 476 bài chưa đối chiếu từng nhận định; ngay cả trong nhóm có nguồn, phần ngoài phạm vi evidence không được chứng nhận.
- Hồ sơ chuyên môn lưu toàn bộ 550 bản ghi, nội dung giải thích, ví dụ, giới hạn nguồn và trạng thái; không dùng nhãn 'đạt toàn diện' nếu còn thiếu minh chứng.
- 74 bài theo nền tảng: ChatGPT 20, Gemini 13, Claude 13, Copilot 15, NotebookLM 13. Tự thử 7 mẫu trong chính phiên ChatGPT, lưu đầu vào và đầu ra, có đối chứng Python cho CSV, Excel giả lập và phép tính. Không phải 7 phiên chạy độc lập; chưa kiểm giao diện tải tệp, tài khoản, phiên bản hoặc 4 nền tảng bên ngoài. Không sử dụng khóa API hay dữ liệu thật.
- Kiểm phép tính đối chứng: RR=2; OR=2,6667; precision=0,8; recall=0,8889; F1=0,61538; lãi hiệu dụng năm 12,6825% khi ghép lãi 1%/tháng; lãi kỳ tương đương 0,948879%/tháng từ 12% hiệu dụng năm; mean gộp=17,5; hiện mắc 20%, nguy cơ 10%, mật độ 2 ca/100 người-tháng, %S=75% trong ví dụ giả lập. Đây là kiểm phép tính, không phải kiểm định lâm sàng.

## Hồ sơ
- [Đối chiếu nhận định từng bài](ai-claim-review-550.json)
- [Ma trận thực nghiệm nền tảng và kết quả mẫu](ai-platform-trials-74.json)

## Giới hạn
HTTP 200 không đồng nghĩa tài liệu phù hợp. Nguồn M39 công khai chỉ xác nhận phạm vi; chi tiết cần toàn văn được cấp quyền. Các nguồn theo nền tảng không thay thử nghiệm thực tế. Nghiệm thu chuyên môn toàn diện và độc lập chưa đạt đủ bằng chứng.

## Kiểm tra HTTP lần tiếp theo
Run 51273657805: 116/118 nguồn AI truy cập thành công. Crossref Support và trang chủ Microsoft Office trả 403 từ runner; thay bằng tài liệu metadata tại crossref.org và hướng dẫn Document Inspector chi tiết. Kết quả HTTP sau thay đổi cần đối chiếu run mới.
