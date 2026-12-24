# Nguồn và mô hình thử nghiệm v2
- Lõi quy tắc lịch và sóc: bản JS do người dùng cung cấp, tham khảo Meeus 1998 ch. 7, 49; không dùng amlich.js.
- ΔT: Skyfield 1.53 builtin, lấy mẫu cách 30 ngày TT, nội suy tuyến tính. 1634 mẫu, sai số so với mô hình gốc tại các ngày nguyên tối đa 0.00707 giây. Script sample-delta-t.py, run 51554079762. Không phải bảng đáp án lịch. Đối chiếu JPL độc lập về vị trí thiên thể nhưng dùng chung mô hình thời gian. ΔT tương lai là dự báo, UTC tương lai không xác định.
- Kinh độ Mặt Trời: công thức VSOP87D Bretagnon & Francou (1988), lấy hệ số số học Earth L/R từ https://github.com/gmiller123456/vsop87-multilang/blob/master/Languages/JavaScript/vsop87d_small.js (blob 7466bacf462d39750b5903b3f4f785db9a96af1c, tác giả ghi public domain). Tự viết hàm tổng chuỗi; hiệu chỉnh quang sai theo bán kính và FK5 theo Meeus. Chương động IAU 2000B theo bảng ERFA nut00b.c blob d2422c76f3e2ce88f9a80af591d035251d184f7a, giấy phép BSD kèm theo. Không sử dụng mã thư viện lịch Trung Quốc.
- PyEphem baseline giữ nguyên. Chênh lệch dự kiến 4 tháng do hai ngày sóc đã được JPL/USNO xác định, không dùng ngoại lệ trong thư viện.
- Chưa cấp MIT cho toàn bộ dự án khi chưa xác nhận quyền; các giấy phép thành phần ở LICENSES.
- Bản I-A thử nghiệm công khai; chưa nghiệm thu học thuật cuối cùng. Ca tương lai sát 120 giây cần cảnh báo khi công bố. Chưa có bản lịch in gốc.
