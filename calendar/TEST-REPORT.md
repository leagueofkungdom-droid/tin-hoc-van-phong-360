# Báo cáo lần 1 — KHÔNG ĐẠT cổng phát hành I-A

Commit lõi và kiểm thử: 4c6db17aa96dd11220ba4c2c01d33e1dcd4e9b97.
Actions: https://github.com/tracuu365/tracuu365.github.io/actions/runs/51547160023
- JS: 126 năm, 1558/1558 tháng so bảng PyEphem, bảng liên tục; 45.656/45.656 ngày đổi hai chiều, 46 tháng nhuận, 31 ngày 29/2, 4 TZ kết quả SHA256 c3a086aa4520ed3d236bc73e8119a924d4d9d2a9f10abf01f2623255b7b70d88. Job roundtrip thành công.
- DE440s: 1554/1558 tháng khớp cả nhãn, ngày bắt đầu, độ dài. 2 ngày sóc lệch -> 4 tháng bị ảnh hưởng. 25 sóc ±10 phút quanh nửa đêm; 129 trung khí ±60 phút được liệt kê trong artifact. 23/25 ngày sóc sát nửa đêm khớp.
- USNO: 284/286 ngày sóc khớp, 2 lệch, 0 lỗi truy cập (23 năm). Không khẳng định USNO độc lập về ephemeris. Cùng hai sai lệch với DE440s.
- 2077-11-15: JS tháng 10 bắt đầu 15/11; JPL UT1 17:01:03 ngày 15/11 và USNO 17:01 -> 16/11 UTC+7. Tháng 9 dài 30 thay vì 29; tháng 10 dài 29 thay vì 30.
- 2085-10-18: JS tháng 9 bắt đầu 18/10; JPL UT1 17:01:00 ngày 18/10 và USNO 17:01 -> 19/10 UTC+7. Tháng 8 dài 30 thay vì 29; tháng 9 dài 29 thay vì 30.
- 2054-05-07: JPL UT1 17:00:58 -> 08/05, JS cũng 08/05.
- DE440s xác nhận Tết 1985 21/01, 2007 17/02, 2030 02/02, 2033 31/01; tháng 2 nhuận 1985 21/03 và tháng 11 nhuận 2033 22/12. Không có sai nhãn tháng nhuận trong lần so sánh này.
- Lịch in: chưa có bản gốc. Hoàng Xuân Hãn dẫn lịch in Hà Nội 1985 trong bài https://www.diendan.org/tai-lieu/doan-ket/nam-at-suu-cam-tinh-con-trau-hai-111au ; thông báo nghỉ Tết 2007 https://baochinhphu.vn/thong-bao-ve-viec-treo-co-va-nghi-tet-dinh-hoi-2007-10239259.htm xác nhận 17/02. Hai nguồn này không thay thế việc xem bản lịch in gốc.
- Mô hình Delta T cho tương lai khác nhau và công thức Meeus xấp xỉ có thể góp phần gây sai lệch. Không đổi đáp án bằng ngoại lệ; chẩn đoán TT và Delta T bằng inspect-core.cjs, diagnose-de440s.py. UT1+7 là dự báo, không thể bảo đảm ngày UTC dân sự năm 2077/2085 ngay hôm nay.
- Python ZIP do người dùng cung cấp cũng đã chạy lại tại môi trường cục bộ: 45.656 ngày, 0 lỗi. Không tính là kiểm chứng độc lập.
- Giữ nguyên mã người dùng; không sửa main, không dựng giao diện. Chưa xác minh giấy phép tái phân phối chính thức. 
