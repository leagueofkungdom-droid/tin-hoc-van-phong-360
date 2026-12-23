# Hậu kiểm chuyên sâu Phần IV

Phạm vi: 6 bài (16–21), 36 mục, 18 bài thực hành, 30 câu tự kiểm. Bản đầu qua Website acceptance 51321996599 và Pages 51322033383. Giữ 550 mục tra cứu, không tăng bài lớn.

| Bài | Thực hành | Điểm cần kiểm | Sửa |
|---|---:|---|---|
| 16 | 1 | Email chưa nêu rõ ngày sự kiện ở phần đề nghị | Làm rõ 30/12, không gửi thật. |
| 16 | 2 | Chỉ có TXT, chưa có tệp Word thực sự | Bổ sung DOCX, bảng 6 cột, đối chiếu nguồn. |
| 16 | 3 | Bản sửa cần bằng chứng | Giữ bản trước/sau, mở tệp và ghi phần chưa thực hiện. |
| 17 | 1 | Đáp án một dòng khó đối chiếu từng cột | Bảng 5 việc, 6 cột và workbook. |
| 17 | 2 | Cần kiểm quy ước khoảng bận và thiếu nơi | 0/10/20 phút, chưa suy thời gian di chuyển. |
| 17 | 3 | Cần kiểm cập nhật không đổi phạm vi | 14/16, 87,5%, giữ các mục khác. |
| 18 | 1 | Chỉ có HTML để tự in, chưa có PDF tải trực tiếp | PDF có lớp chữ, tách lệnh đọc tệp, bảng đầy đủ. |
| 18 | 2 | Tên phiên bản không chứng minh hiệu lực | Giữ hai giá trị và trạng thái chưa xác minh. |
| 18 | 3 | Cần nối nguồn thực với báo cáo | Dùng PDF/TXT, dẫn mã mục. |
| 19 | 1 | Đề bài có đáp án sẵn và chưa rõ ca thay số 0 | Loại đáp án khỏi đầu vào, thử riêng bản gốc và bản sao. |
| 19 | 2 | Chỉ có công thức văn bản, chưa có workbook | XLSX có 6 sheet, công thức và biểu đồ; phân biệt cache và tính lại. |
| 19 | 3 | Cần thử độ bền trên bản sao | Tải workbook, thử 10→12 và phục hồi. |
| 20 | 1 | Đáp án chưa tách nội dung, lời nói và thời gian | Bảng đủ 5 slide, 300 giây dự kiến. |
| 20 | 2 | Chưa có PPTX thật | 5 slide, thanh tiến độ, ghi chú. |
| 20 | 3 | Thời lượng là kế hoạch, không phải số đo | Tập nói, kiểm bản rút gọn. |
| 21 | 1 | Thiếu phí giao không đồng nghĩa 0 | 180 đã biết, còn 20 trước phí, tổng cuối chưa rõ. |
| 21 | 2 | Phương án A thiếu hai căn cứ | Không xếp đạt; B đạt theo dữ liệu giả lập. |
| 21 | 3 | Chưa có bộ sản phẩm hoàn chỉnh | Bộ DOCX/XLSX/PPTX/PDF, rubric và quy trình đã chạy. |

## Thực nghiệm tạo sản phẩm thật
Workflow 51322874859 đã thành công. AI biên soạn mã Python, chương trình chạy và mở lại 4 tệp định dạng thật; commit mẫu 0aa70707f0dbe4434f56336a8fb28f4f39296b05.
- part4-bao-cao.docx: 38157 byte, SHA-256 fdacf9f2fe4047356b050613069c53422044abbf9d520a8c68d5c77a094a6635
- part4-san-pham.xlsx: 12938 byte, SHA-256 5dab5302cf9b0e77d110deb2acf365b5d348cf858de230dac972d6ede261b15b
- part4-trinh-bay.pptx: 43429 byte, SHA-256 b428142909a38ebc1c32a00b89796c65a941fd75f82227697cf172c864e197a3
- part4-nguon.pdf: 25494 byte, SHA-256 543961d8dd29053ba295eb00abacdbb42dd6d2e4fb32dc09b0a03fcd328dd80c

Word: bảng 3 hàng gồm tiêu đề và hai dữ liệu, 75%/60%. Excel: 6 sheet, mã 001–006, 4 hợp lệ/1 thiếu/1 lỗi, tổng A=30, B=20, chung=50; tỷ lệ 75%/60%, chi phí đã biết 180 nghìn, còn 20 trước phí giao, phí chưa biết, giao lịch 0/10/20 phút. PowerPoint: 5 slide, ghi chú từng slide, hai tỷ lệ đúng. PDF: 1 trang, văn bản có thể trích xuất S1/S2. Chi tiết, kích thước, băm và phép kiểm tại docs/ai-part4-product-run.json. Mã tái lập tại scripts/build-part4-products.py.

Giới hạn: kiểm cấu trúc và nội dung bằng thư viện, công thức và giá trị cache tính độc lập; chưa xác nhận tính lại bằng Excel thật, chưa kiểm bố cục bằng ảnh render từng trang/slide, chưa thử độc lập các chatbot hoặc người học. Không tuyên bố nghiệm thu chuyên môn/hiệu quả đào tạo toàn diện. Các tệp là mẫu tham chiếu, không thay sản phẩm tự làm. Đối chiếu thêm tài liệu chính thức OpenAI về tạo tệp và phân tích, Microsoft về SUMIFS và ghi chú PowerPoint.
