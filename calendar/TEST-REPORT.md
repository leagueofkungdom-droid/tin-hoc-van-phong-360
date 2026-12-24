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

## Chẩn đoán lần 2 (commit 973ce9ca2ac93e7b2e3cc0646fc54a61862cfa29)
Actions: https://github.com/tracuu365/tracuu365.github.io/actions/runs/51547561688
Job DE440s: 159311360077. Mã lõi không đổi.

Đối chiếu cùng sự kiện thiên văn theo TT rồi quy đổi UT1:
| Ngày sóc theo DE440s UTC+7 | ΔT JS (s) | ΔT Skyfield (s) | JS TT − JPL TT (s) | JS UT1 − JPL UT1 (s) |
|---|---:|---:|---:|---:|
| 2054-05-08 | 101.906 | 72.064 | -5.379 | -35.220 |
| 2072-12-09 | 141.362 | 78.702 | +3.736 | -58.924 |
| 2077-11-16 | 152.203 | 81.080 | -1.495 | -72.618 |
| 2085-10-19 | 169.939 | 85.438 | -2.845 | -87.347 |

Chênh lệch ΔT dự báo là nguyên nhân chính của hai lần đổi ngày; chỉ thay ΔT bằng giá trị Skyfield trong phép chẩn đoán (không sửa lõi), 25/25 ngày sóc sát nửa đêm khớp DE440s. Điều này không bảo đảm ΔT dự báo của Skyfield sẽ là giá trị thực tế trong tương lai.

129 trung khí trong vòng ±60 phút: kiểm tra cung 30° tại 00:00 ngày sự kiện và ngày kế tiếp, tổng 258 lần; 255/258 khớp. Ba trường hợp JS chuyển cung sớm một ngày:
- 1981-03-21: DE440s UT1 1981-03-20 17:02:50, JS cung [0,0], kỳ vọng [11,0].
- 2073-06-21: DE440s UT1 2073-06-20 17:07:45, JS [3,3], kỳ vọng [2,3].
- 2074-08-23: DE440s UT1 2074-08-22 17:01:20, JS [5,5], kỳ vọng [4,5].
Không làm lệch nhãn tháng/tháng nhuận trong bộ đối chiếu này, nhưng phải xử lý trước khi mở rộng tiết khí. Chưa phân tách sai số kinh độ Mặt Trời và ΔT ở ba ca trung khí.

Cổng phát hành vẫn KHÔNG ĐẠT. Chưa sửa lõi theo yêu cầu giữ nguyên logic; không sửa bảng PyEphem. Bước kỹ thuật tiếp theo: thống nhất mô hình ΔT có nguồn và phiên bản, đánh giá độ nhạy các mốc tương lai, cải thiện phép tính kinh độ Mặt Trời rồi kiểm lại toàn bộ; không dùng ngoại lệ hard-code. Không dựng giao diện.

Nguồn bản quyền: bản gốc amlich-aa98.js ở Leipzig không truy cập được khi kiểm tra; một số bản sao ghi quyền dùng cá nhân/phi thương mại. Không lấy mã từ đó; tuyên bố nguồn gốc bản Claude do người dùng cung cấp chưa phải xác minh pháp lý độc lập.

## V2 — kiểm chứng thiên văn đạt (chưa phát hành)
Commit c30847c8fdcb05a389ce8b4b239e79039aad2347; https://github.com/tracuu365/tracuu365.github.io/actions/runs/51554516720
- DE440s 1558/1558 tháng, không sai ngày/độ dài/nhãn; 25/25 sóc sát nửa đêm; 129/129 ca trung khí sát nửa đêm (258/258 phép so cung).
- USNO 286/286, không sai; roundtrip 45656/45656, bốn múi giờ đồng nhất, SHA256 e091aad3bc1058cf57635d27a4bb318608587e60b26d04e2d791cb723d3e068b.
- PyEphem cũ 1554/1558, bốn khác biệt đã giải thích, không sửa bảng.
- Xác định nguồn lịch in cần đối chiếu: Trần Tiến Bình, Lịch Việt Nam thế kỉ XX-XXI (1901-2100) & niên biểu lịch sử Việt Nam, NXB Khoa học Tự nhiên và Công nghệ, 2013, 782 trang. Thư mục https://phucvu.thuvientphcm.gov.vn/Item/ItemDetail/746128 ; chưa đọc được các bảng ngày bên trong sách.
- Tết 1985 xác nhận qua bài Hoàng Xuân Hãn dẫn lịch in Hà Nội; Tết 2007 qua thông báo trên Cổng TTĐT Chính phủ và tin đương thời Tuổi Trẻ https://tuoitre.vn/sang-mai-20-2-2007-tuoi-tre-ra-so-tan-nien-187800.htm . Không coi các website lịch thương mại là nguồn độc lập.
- Bản giao diện thử nghiệm trên nhánh riêng, noindex, không triển khai main. Chưa nghiệm thu lịch in gốc. Mô hình thời gian tương lai có bất định.

## Giao diện I-A — bản thử nghiệm công khai
Nhánh phát triển commit e08680585dedabb27d1be9f4fc5d286edd4a37bb: browser https://github.com/tracuu365/tracuu365.github.io/actions/runs/51556314697 (Chromium, Playwright 1.66.1, 360px và 1280px đều đạt). Audit https://github.com/tracuu365/tracuu365.github.io/actions/runs/51556314671 tất cả job success. Công bố bản thử nghiệm theo yêu cầu người dùng, chưa đủ lịch in gốc để nghiệm thu học thuật cuối cùng. Không index SEO bản thử nghiệm; không mở rộng tiết khí/Can Chi giờ. Không sửa bảng PyEphem.

## I-B — kiểm chứng trước phát hành
Commit b21bfdf81572bee1baed471750a1f3762efad6a9.
- Audit https://github.com/tracuu365/tracuu365.github.io/actions/runs/51560942375 : cả ba job thành công; 45.656 ngày hồi quy, 1.558 tháng DE440s, 286 sóc USNO vẫn đạt.
- 3.000/3.000 tiết khí (125 năm × 24) cùng ngày dự báo UT1+7 và kinh độ với JPL DE440s. Sai số TT lớn nhất 11,657 giây; P95 7,767 giây; không ca >60 giây; 10 mốc ±120 giây quanh nửa đêm.
- Kiểm thử can chi giờ tại 23:59/00:00, ngày lễ cố định và âm lịch, loại trừ lặp lễ trong tháng nhuận.
- Browser https://github.com/tracuu365/tracuu365.github.io/actions/runs/51560942322 : thành công 360 và 1280 px; tra cứu công cụ từ ô tìm kiếm, ngày âm ở trang chủ, danh sách lễ Tết, giờ Tý và 24 tiết khí.
- Lần CI đầu phát hiện ba lỗi bộ kiểm thử (kiểu numpy khi ghi JSON, xuất hàm chẩn đoán sau khi đổi API, kỳ vọng sai ngày 22/12); đã sửa, không điều chỉnh đáp án thiên văn.
- Giữ nhãn thử nghiệm công khai, chưa kiểm đủ bản lịch in gốc. Ngày lễ không phải lịch nghỉ pháp lý; không đánh giá giờ tốt xấu; mô hình thời gian dự báo xa có bất định.
