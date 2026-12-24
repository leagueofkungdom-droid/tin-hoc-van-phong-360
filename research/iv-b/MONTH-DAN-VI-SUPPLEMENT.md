# IV-B.2 — Đối chiếu bản dịch Việt do người dùng cung cấp
Ngày 24/12/2026. Bản nghiên cứu, chưa phát hành.

## Nguồn mới
Mai Cốc Thành chủ biên, Vũ Hoàng – Lân Bình dịch, NXB Mũi Cà Mau, *Hiệp kỷ biện phương thư*, 2 tập. Trang bản quyền ghi bản dịch dựa trên NXB Cổ tịch Thượng Hải 1995, tham khảo NXB Nhân dân Quảng Tây 1994. PDF thực tế tập I 979 trang, tập II 1001 trang; bản lập chỉ mục tệp trong chat chỉ hiển thị phần đầu. Tập II quyển 20 bắt đầu PDF 312 (trang in 311), 60 tổ hợp tại PDF 314–339 (in 313–338). Tập I bookmark quyển 10 ở PDF 771, quyển 11 ở 846, hữu ích cho ngoại lệ. Không đưa PDF vào repo công khai; chỉ lưu dữ liệu trích yếu và nguồn.

## Kết quả
- Đã trực tiếp đọc ảnh 26 trang dữ liệu tháng Dần và xác định đủ 60 số thứ tự. Trích xuất riêng đầy đủ bốn nhóm nội dung dưới dạng thuật ngữ/nhóm công việc chuẩn hóa tiếng Việt cho 10 hàng trước đây thiếu ảnh Hán. Không dịch ngược thành nguyên văn chữ Hán, không sửa trường Hán null. Tất cả 60 hiện có ít nhất một nguồn nội dung; 50 Hán + 10 Việt. 10 hàng Việt mới cần đọc lại và so ảnh Hán.
- Đối chiếu 7 thuật ngữ công việc trên cả 60 hàng tiếng Việt (tách đính hôn và ăn hỏi vì bản dịch dùng riêng), so với 50 hàng có danh sách Hán: 338/350 trùng trạng thái, 12 khác trạng thái ở 8 hàng; 0 khác không phải chỉ thiếu mục. Đây là phép so theo thuật ngữ bề mặt, không phải kết luận bản nào đúng; '-' là không thấy từ đó, KHÔNG phải trung tính hay được phép. G là mệnh đề chung mọi việc không nên làm, không đồng nhất với danh sách kỵ chi tiết. Với mục 28, bản Việt thiếu dòng Kiêng, đánh dấu rõ. Các thuật ngữ Việt không mặc nhiên tương đương tuyệt đối với chữ Hán. Không gộp đính hôn/ăn hỏi, không chuyển lời kiêng chữa bệnh thành lời khuyên thực tế.
- Phát hiện tiêu đề in sai/khác khóa ở số 21 (GIÁP THÌN), 33 (BÍNH DẦN), giữ nguyên chữ in và liên kết theo số thứ tự; bản Việt 18 ghi Tân Tị, 25 chỉ nêu Tai sát/Thiên hỏa. Không dùng để xác quyết nét chữ Hán. 19, 43, 53 có chi tiết khác lần sửa bản Hán, phải kiểm tra lại. Không giải quyết bằng đa số hoặc sao chép ngày tương tự.
- Chưa đọc đối chiếu toàn bộ bốn danh sách của 50 hàng Hán với bản Việt; chưa xác minh 60 hàng bằng một ảnh Hán độc lập. Bản dịch có thể rút gọn, sai thuật ngữ, sai tiêu đề; chỉ là nguồn bổ trợ, không phải chứng bản Hán độc lập. Chưa đạt nghiệm thu, giữ releaseAllowed=false, không mở rộng 660 hàng. 

## Tệp nghiên cứu
- month-dan-vi-source.json: thông tin nguồn và định nghĩa mã.
- month-dan-vi-missing10.jsonl: bốn nhóm tiếng Việt cho 10 hàng thiếu, dạng phân loại, không phải nguyên văn Hán.
- month-dan-vi-activity-audit.jsonl: 60 hàng đối chiếu 7 thuật ngữ, số trang và sai khác.
- month-dan-vi-audit-status.json: thống kê, các chênh lệch, giới hạn.

## Bước tiếp theo
Đọc kép 10 hàng Việt; đối chiếu đủ bốn nhóm của 50 hàng còn lại, bắt đầu từ những mục có sai khác; khảo cứu các mục quyển 10–11 (bản Hán và bản dịch), chuẩn hóa từ điển có nguồn, giải quyết từng khác biệt hoặc giữ trạng thái chưa đủ. Cần ảnh Hán cho 10 tổ hợp còn thiếu trước khi tuyên bố số hóa nguyên bản Hán đầy đủ. Không sửa IV-A hoặc code vận hành.
