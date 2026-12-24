# IV-B.1 — Chỉ mục nguồn nguyệt biểu (bản nghiên cứu 0.1)
Ngày 24/12/2026. Chưa phát hành tính năng. Không phải bảng chọn ngày hoàn chỉnh.

## Kết quả có thể kiểm chứng
- Đã tải và phân tích cả 12 tệp văn bản KR3g0051 (WYG) tương ứng quyển 20–31. Tạo 720 khóa tháng tiết khí × 60 Can Chi, có nguồn, tờ dự kiến và nguyên văn tiêu đề nếu đọc được. Trường expected là dữ liệu tính/đối chiếu, KHÔNG phải nội dung sao chép.
- 717 tiêu đề đọc được theo mẫu; 716/720 hàng khớp Can Chi, Trực, nhóm ngày và tờ; 4 hàng cần xử lý. Nhóm ngày đối chiếu danh sách quyển 9 (寶/義/制/專/伐, mỗi nhóm 12 ngày). Đây là đối chiếu giữa phần văn bản và công thức/danh sách trong cùng tác phẩm, không phải hai chứng bản độc lập.
- 0/720 hàng được xác minh trực tiếp đầy đủ từ ảnh; 0/720 hàng có nghi/kỵ hoàn chỉnh. Các ô sao và nghi/kỵ đều null (chưa đọc), tuyệt đối không dùng như danh sách rỗng hoặc kết luận trung tính. Mọi hàng releaseAllowed=false.
- Tệp research/iv-b/month-headings.jsonl chứa từng bản ghi; manifest.json ghi URL nguồn, số liệu, lỗi và các dòng nguồn chưa gán.
- Tờ dự kiến 3a–32b theo cấu trúc hai mặt mỗi tờ trong bản chép. Các sai khác chữ/tờ cần kiểm tra ảnh, không tự sửa nguyên văn.
- Nhóm Bảo/Nghĩa/Chế/Chuyên/Phạt là nhãn phân loại Can Chi ngày, không phải xếp hạng may rủi.

## Nguồn và trở ngại
1. https://github.com/kanripo/KR3g0051 — tệp 019–030, số tệp không trùng số quyển (quyển 20 = 019).
2. https://zh.wikisource.org/wiki/欽定協紀辨方書_(四庫全書本)/卷20 và quyển 21–31: đối chiếu cấu trúc/tiêu đề. Có tiêu đề thiếu hoặc sai chữ, không đủ nội dung bảng.
3. https://zh.wikisource.org/wiki/欽定協紀辨方書_(四庫全書本)/卷09 — danh sách năm nhóm ngày.
4. https://ctext.org/library.pl?if=gb&res=6135 — danh mục bản ảnh CADAL, Zhejiang University.
5. https://commons.wikimedia.org/wiki/File:CADAL06056517_欽定協紀辨方書·卷十九~卷二十.djvu ; https://commons.wikimedia.org/wiki/File:SSID-12152600_協紀辨方書_卷20-26.pdf — đã tìm thấy bản ảnh. Công cụ mở/screenshot PDF không truy cập được tệp ảnh, ảnh nhúng Shidianguji cũng không mở được; phần trích xuất tự động có lỗi gán cột, không nhập vào dữ liệu. Không coi bản chép thiếu bảng là bản ảnh đã đối chiếu.

## Cổng nghiệm thu tiếp theo
Mở được ảnh bản Văn Uyên Các và lập chỉ mục tờ ảnh thực; chép thử 60 ô tháng Dần theo 4 nhóm nội dung (cát thần, hung thần, nghi, kỵ), đọc kép từng ô và giải quyết sai khác. Ghi nguồn tờ, vị trí cột, chữ gốc, nhãn chuẩn hóa, mức chắc chắn; chỉ gán trạng thái verified nếu đã kiểm chứng đủ phần. Sau mẫu 60 ô mới mở rộng 660 ô còn lại. Không suy từ tiêu đề ra nghi/kỵ. Không dùng phần trích OCR tự động làm nguồn duy nhất. Cần đối chiếu quyển 10–11 và các ngoại lệ trước khi sử dụng bảng vào ngày thực. Không thay mã JS/CSS/HTML hoặc IV-A.
