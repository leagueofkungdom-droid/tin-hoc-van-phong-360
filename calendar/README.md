# Lịch Việt Nam I-A — bản thử nghiệm công khai

Phạm vi 1976–2100, UTC+7. Chạy trực tiếp trong trình duyệt, không gọi API. Xem index.html, SOURCES.md, TEST-REPORT.md. Lõi dựa trên bản Claude người dùng cung cấp, đã nâng cấp ΔT Skyfield 1.53, VSOP87D, IAU 2000B; không dùng amlich.js của Hồ Ngọc Đức. Không cấp MIT cho toàn bộ mã khi chưa xác minh quyền.

Kiểm thử: `node calendar/test.cjs`; `pip install skyfield==1.53`; `python calendar/verify-de440s.py`; `python calendar/diagnose-de440s.py`; `python calendar/verify-usno.py`. Tại root: `npm install --no-save playwright`, `npx playwright install chromium`, chạy `python3 -m http.server 8765` và `node calendar/browser-test.cjs`. Bảng PyEphem chỉ làm baseline; giữ nguyên bốn tháng khác biệt đã được DE440s/USNO kiểm chứng. Lịch in gốc chưa đối chiếu đầy đủ. Dự báo xa có bất định; không khẳng định UTC tương lai chính xác tuyệt đối.
