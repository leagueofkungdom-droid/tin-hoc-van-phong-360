# Nguồn và mô hình thử nghiệm v2
- Lõi quy tắc lịch và sóc: bản JS do người dùng cung cấp, tham khảo Meeus 1998 ch. 7, 49; không dùng amlich.js.
- ΔT: Skyfield 1.53 builtin, lấy mẫu cách 30 ngày TT, nội suy tuyến tính. 1634 mẫu, sai số so với mô hình gốc tại các ngày nguyên tối đa 0.00707 giây. Script sample-delta-t.py, run 51554079762. Không phải bảng đáp án lịch. Đối chiếu JPL độc lập về vị trí thiên thể nhưng dùng chung mô hình thời gian. ΔT tương lai là dự báo, UTC tương lai không xác định.
- Kinh độ Mặt Trời: công thức VSOP87D Bretagnon & Francou (1988), lấy hệ số số học Earth L/R từ https://github.com/gmiller123456/vsop87-multilang/blob/master/Languages/JavaScript/vsop87d_small.js (blob 7466bacf462d39750b5903b3f4f785db9a96af1c, tác giả ghi public domain). Tự viết hàm tổng chuỗi; hiệu chỉnh quang sai theo bán kính và FK5 theo Meeus. Chương động IAU 2000B theo bảng ERFA nut00b.c blob d2422c76f3e2ce88f9a80af591d035251d184f7a, giấy phép BSD kèm theo. Không sử dụng mã thư viện lịch Trung Quốc.
- PyEphem baseline giữ nguyên. Chênh lệch dự kiến 4 tháng do hai ngày sóc đã được JPL/USNO xác định, không dùng ngoại lệ trong thư viện.
- Chưa cấp MIT cho toàn bộ dự án khi chưa xác nhận quyền; các giấy phép thành phần ở LICENSES.
- Bản I-A thử nghiệm công khai; chưa nghiệm thu học thuật cuối cùng. Ca tương lai sát 120 giây cần cảnh báo khi công bố. Chưa có bản lịch in gốc.

## I-B (thử nghiệm)
- Tiết khí: chia vòng kinh độ biểu kiến địa tâm của Mặt Trời thành 24 cung 15°, nghiệm số bằng chia đôi, dùng cùng VSOP87D/IAU2000B. Kiểm riêng 3.000 thời điểm TT và ngày UT1+7 với DE440s. Thời điểm hiển thị xấp xỉ, không phải dự báo UTC tuyệt đối.
- Can Chi giờ: giờ Tý 23:00–00:59, nhưng can ngày đổi lúc 00:00. Vì vậy 23:00–23:59 dùng can của ngày đang tra, 00:00–00:59 dùng can của ngày kế tiếp. Không đánh giá tốt/xấu. Công thức Ngũ thử độn, quy ước dân sự hiện đại được lựa chọn cho công cụ.
- Ngày lễ: chỉ ngày kỷ niệm/phong tục; không suy diễn số ngày nghỉ, nghỉ bù, lịch nghỉ lịch sử hoặc tương lai. Nguồn: Điều 112 BLLĐ 45/2019/QH14 (https://luatonline.vn/van-ban/bo-luat-lao-dong-2019/dieu-112/), Cục Du lịch Quốc gia Việt Nam https://vietnamtourism.vn/en/index.php/about/items/2849 ; VNA/Đại sứ quán https://en.vietnamembassy-usa.org/vi/node/665 . Không tự lặp lễ vào tháng nhuận; phong tục địa phương có thể khác.
