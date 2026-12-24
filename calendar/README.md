# I-A — thử nghiệm, chưa phát hành

Mã am-lich.js giữ nguyên bản người dùng cung cấp (Claude). Không chép amlich.js Hồ Ngọc Đức; chưa xác minh độc lập nguồn gốc từng dòng hay giấy phép tái phân phối. Bảng PyEphem do người dùng cung cấp chỉ dùng kiểm thử, không phải lịch in hay nguồn độc lập về quy tắc. Tham khảo: Jean Meeus, Astronomical Algorithms, 2nd ed., 1998, ch. 7/25/49; https://eclipse.gsfc.nasa.gov/SEcat5/deltatpoly.html ; https://honguyenviet.com/amlich/calrules_en.html (quy tắc, không dùng mã). JPL DE440s và Skyfield là cùng một nguồn ephemeris; USNO chưa xác minh độc lập về mô hình thiên văn. https://ssd.jpl.nasa.gov/ftp/eph/planets/bsp/de440s.bsp ; https://aa.usno.navy.mil/data/MoonPhases .

Chạy: node calendar/test.cjs ; pip install skyfield==1.53 ; python calendar/verify-de440s.py ; python calendar/verify-usno.py.
DE440s so tất cả tháng, dựng nhãn từ ngày sự kiện trực tiếp; sử dụng UT1+7 cho dự báo tương lai (UTC/leap seconds tương lai chưa biết). USNO so ngày sóc đã công bố đến phút; ca sát nửa đêm cần xem độ phân giải. Không được nghiệm thu chỉ dựa vào round-trip hay bảng PyEphem. Lịch in Việt Nam chưa có bản quét đối chiếu. Không đưa vào main hoặc giao diện khi còn sai lệch hay chưa đạt đối chiếu lịch in.

Rủi ro cần kiểm: sector(start) tại 00:00 có thể xử lý sai trung khí xảy ra chính xác tại ranh giới; phép xấp xỉ kinh độ mặt trời và ΔT có thể làm lệch ngày. lunarYear trả tham chiếu cache có thể bị thay đổi bởi caller; chưa sửa do yêu cầu giữ nguyên logic. Cần kiểm các ca sóc/trung khí gần nửa đêm và độ nhạy ΔT. Không tự chèn ngoại lệ theo bảng.
