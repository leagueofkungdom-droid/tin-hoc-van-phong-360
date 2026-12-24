# IV-B — Khảo cứu và thiết kế bộ quy tắc chọn ngày giờ
Ngày 24/12/2026. Trạng thái: thiết kế v0.1, CHƯA phê duyệt triển khai. Không phải lịch chọn ngày đã được kiểm chứng. Mốc ổn định IV-A: b11c44030674afe0107b2a49422e4b5f15caed33 (stable/iv-a).
 
## 1. Nguồn và quyết định phương pháp
- S01: Khâm định Hiệp kỷ biện phương thư (欽定協紀辨方書), bản Tứ khố toàn thư. Quyển 4 về Kiến Trừ; quyển 7 về Hoàng/Hắc đạo; quyển 3–8 về nghĩa lệ; quyển 9 về bảng khởi lệ; quyển 10 về nghi kỵ, sáu mức tương tác, bảng đẳng thứ và phép phô chú; quyển 11 về việc cụ thể. Quyển 20–31 nguyệt biểu, quyển 32 nhật biểu, quyển 33–34 lợi dụng, quyển 35 phụ lục, quyển 36 biện ngoa. Chọn làm hệ quy tắc gốc, không coi là chứng cứ khoa học về may rủi.
  - Quyển 10: https://zh.wikisource.org/wiki/欽定協紀辨方書_(四庫全書本)/卷10
  - Quyển 11: https://zh.wikisource.org/wiki/欽定協紀辨方書_(四庫全書本)/卷11
  - Quyển 9: https://www.shidianguji.com/zh/book/SK1619/chapter/1l9llrk4bizp0
  - Quyển 20: https://zh.wikisource.org/wiki/欽定協紀辨方書_(四庫全書本)/卷20
  - Quyển 32: https://zh.wikisource.org/wiki/欽定協紀辨方書_(四庫全書本)/卷32
  - Quyển 35: https://zh.wikisource.org/wiki/欽定協紀辨方書_(四庫全書本)/卷35
- S02: Tứ khố toàn thư tổng mục, quyển 109, mục Hiệp kỷ: https://zh.wikisource.org/wiki/四庫全書總目_(浙本)/卷109 — xác định cấu trúc và các dị thuyết bị sách bác bỏ, không mặc nhiên gộp với Ngọc Hạp.
- S03: Trung tâm Lưu trữ quốc gia, “Quy trình biên soạn lịch Hiệp kỷ dưới triều Nguyễn”, 05/12/2024: https://www.archives.org.vn/gioi-thieu-tai-lieu-nghiep-vu/quy-trinh-bien-soan-lich-hiep-ky-duoi-trieu-nguyen.htm — chứng cứ lịch sử về sử dụng và điều chỉnh lịch ở Việt Nam, không phải xác nhận mọi công thức thời Thanh được áp dụng nguyên vẹn tại Việt Nam.
- S04: Tạp chí Hán Nôm số 6/2005: https://hannom-en.vass.gov.vn/web/tchn/data/0506v.htm — bối cảnh lịch quan phương và dòng sách chọn ngày dân gian. Chưa có bản Ngọc Hạp Việt Nam cụ thể được đối chiếu trọn vẹn; chưa dùng làm quy tắc chạy.
- S05: Bản ảnh Tứ khố, thư viện CText/CADAL: https://ctext.org/library.pl?if=gb&res=6135 ; quyển 19–20: https://commons.wikimedia.org/wiki/File:CADAL06056517_欽定協紀辨方書·卷十九~卷二十.djvu . Cần kiểm tra bản ảnh cho bảng nguyệt biểu: văn bản Wikisource và Kanripo (https://github.com/kanripo/KR3g0051/blob/master/KR3g0051_019.txt) phần nhiều chỉ có đầu mục và khoảng trống thay cho bảng. Không được coi chỗ trống là không có nghi/kỵ.
- S06: Bản chép đối chiếu khác của quyển 10: https://www.shidianguji.com/zh/book/SK1619/chapter/1l9llrodhe0q0 ; phô chú https://www.shidianguji.com/zh/book/SK1619/chapter/1l9llrodhvktk . Cùng văn bản, không phải bằng chứng độc lập về hiệu quả chọn ngày.

## 2. Phạm vi sản phẩm
IV-B1: năm nhóm công việc, sáu mã thao tác phân biệt; chọn ngày trước, hiển thị các khoảng giờ hiện có dưới nhãn văn hóa. IV-B2: quy tắc chọn giờ theo việc chỉ khi đối chiếu được nhật biểu và phép giờ bổ sung; chưa gán giờ tốt theo mục đích chỉ dựa trên 6 giờ Hoàng đạo. Không đối chiếu tuổi, phương vị nhà, cung phi, Tam Tai, Kim Lâu, Hoang Ốc, 64 quẻ. Không mở rộng sang y khoa, pháp lý, đầu tư.
 
| Mã | Công việc hiện đại | Mục quyển 11 | Ví dụ điều kiện thuận/kỵ ở lớp gốc (chưa xét ngoại lệ) |
|---|---|---|---|
| ENGAGEMENT | Ăn hỏi/đính hôn | 納采問名 | Thiên Hỷ, Tam Hợp / Mãn, Bình, Thu, Bế, Nguyệt Phá |
| WEDDING | Cưới | 嫁娶 | Bất Tương, Thiên Hỷ, Lục Hợp / Bình, Thu, Bế, Nguyệt Phá, ngày Hợi |
| OPEN_BUSINESS | Khai trương | 開市 | Mãn, Thành, Khai, Ngũ Phú / Bình, Thu, Bế, Nguyệt Phá |
| BREAK_GROUND | Động thổ | 興造動土 (修造) | Khai, Tam Hợp / Kiến, Bình, Thu, Bế, Thổ Phủ, Nguyệt Phá |
| MOVE_HOME | Chuyển nhà | 般移 (移徙) | Thành, Khai, Dịch Mã / Bình, Thu, Bế, Quy Kỵ, Nguyệt Phá |
| TRAVEL | Xuất hành | 行幸遣使 (出行同) | Kiến, Khai, Thiên Mã / Bình, Thu, Bế, ngày Tỵ, Nguyệt Phá |

Nguồn từng hàng S01 quyển 11; đây chỉ là trích yếu chọn lọc, không phải danh sách đầy đủ hay kết luận cuối. Nhập trạch theo nghĩa nghi lễ về nhà mới không đồng nhất hoàn toàn với chuyển nhà; quyển 35 đề cập riêng. IV-B1 chỉ gắn nhãn chuyển nhà (tham khảo cho nhập trạch, ghi giới hạn rõ); không tuyên bố đánh giá đầy đủ nhập trạch. Không gộp động thổ với cất nóc (豎柱上梁) hoặc phá thổ (破土). Không gộp khai trương với ký hợp đồng hoặc nạp tài.

## 3. Khung bộ quy tắc
A. Dữ liệu lịch đã có: AmLich, Truc.get, NgayGioTuoi.dayInfo, birthProfile (không gọi ngày sinh trong IV-B). Múi giờ UTC+7; 1976–2100; đổi ngày lúc 00:00; tháng tiết khí theo ngày dân sự có tiết mở tháng, không theo mồng một âm. Tý chia hai đoạn trong ngày dân sự. Các quy tắc cần mốc năm, tháng, mùa riêng phải khai báo đúng nguồn; không dùng năm âm của birthProfile thay cho năm tiết khí. Mốc gần nửa đêm ở cả hai phía đánh dấu chưa chắc chắn. Không sửa nền IV-A.
B. Điều kiện thực tế: khoảng ngày, ngày trong tuần, khung giờ thuận tiện, lịch gia đình, công việc, thời tiết/an toàn và quy định. Lọc thực tế độc lập, không đánh giá phong thủy hay tự kéo dữ liệu cá nhân. Không phù hợp thực tế không được đề xuất dù nhãn truyền thống thuận.
C. Dữ liệu quy tắc: mỗi điều có ruleId, traditionId, sourceId + quyển/mục/tờ, phiên bản văn bản, chữ Hán chuẩn và tên Việt, basis (can/chi ngày, chi tháng tiết khí, ngày âm, tiết khí, năm hoặc giờ), điều kiện áp dụng, nhóm đồng nghĩa, tác động theo activityId, ngoại lệ, trạng thái xác minh (draft/verified/blocked), ví dụ và ca kiểm thử. Mỗi kết quả phải truy vết được. Chưa xác minh thì không chạy; không mặc định false.
D. Xử lý xung đột: lấy nghi/kỵ theo việc ở quyển 11, đối chiếu nghĩa lệ và đẳng thứ quyển 10, áp dụng phép phô chú và điều đặc biệt theo việc. Không cộng điểm, không đếm số sao. Ví dụ Trực Phá và Nguyệt Phá cùng điều kiện ngày đối chi tháng; không tính hai lần. Hoàng đạo là thông tin riêng, không tự hóa giải kỵ. Sáu mức trong quyển 10 phụ thuộc tổ hợp và điều kiện có đức, không phải thang 1–6 chấm điểm ngày. Phải phân biệt hai nhãn cùng có, không ghi cả hai, chuyên kỵ vẫn giữ, và chỉ không ghi kỵ mà chưa ghi nghi. Tạm hoãn kết luận khi thiếu bảng hoặc không giải được ngoại lệ.
E. Kết quả đề xuất: trạng thái nguồn chưa đủ / có ghi nghi / có ghi kỵ / có cả hai theo nguồn / không ghi nghi hoặc kỵ (khác với chưa đủ dữ liệu). Hiện các căn cứ và các quy tắc ngoại lệ đã tác động; tách nhãn thực tế, ngày và giờ. Danh sách ngày xếp thời gian, không điểm may mắn, không xác suất thành công, không buộc kiêng.
 
## 4. Dữ liệu đối chiếu và nghiệm thu trước khi mở tính năng
- Phương án ưu tiên: kiểm kê nguyệt biểu 12 tháng tiết khí × 60 Can Chi = 720 ô cơ sở (không phải 720 ngày liên tiếp). Mỗi ô có bản ảnh/tờ, hai lượt chép đối chiếu, kiểm tra các nhãn nghi/kỵ cho 6 mã. Đọc quyển 10 để xác định điều kiện bổ sung theo ngày thật, không dùng bảng 720 làm toàn bộ lịch (tiết khí, mốc âm lịch, điều kiện khác nếu áp dụng).
- Ví dụ kiểm tra logic có nguồn: tháng Dần, Giáp Tý = Khai; Bính Dần = Kiến; Nhâm Thân = Phá (S01 quyển 20); tháng Mão, Giáp Tý = Thu (quyển 21). Đây chỉ là ca đối chiếu 12 Trực, không phải kết luận chọn ngày. Ví dụ phân biệt việc: Mãn có ghi thuận khai trương, ghi kỵ ăn hỏi ở danh sách gốc; không suy từ đó ra kết quả cuối. Hợi kỵ cưới, Tỵ kỵ xuất hành cần áp dụng ngoại lệ đúng quyển 10; không tự nâng thành cấm tuyệt đối.
- Thử riêng các trường hợp cùng hoàng đạo nhưng khác việc, cùng trực nhưng khác Can Chi, có/không điều kiện hóa giải, không ghi khác thiếu dữ liệu, không có ngày phù hợp thực tế, tháng nhuận không tự đổi chi tháng tiết khí, giáp Tết/Lập Xuân, 00:00/23:00, sát ranh giới tiết khí, 1976/2100. Nhật biểu 60×12=720 ô giờ nếu triển khai IV-B2, cộng kiểm tra giờ có điều kiện mùa/tháng; không suy từ ngày sang giờ.
- Chỉ cho phép phát hành sau khi 100% quy tắc sử dụng có nguồn, điều kiện, ngoại lệ và ca kiểm thử, đối chiếu bản ảnh đầy đủ các ô liên quan, giải quyết chênh lệch với quyển 10/11 hoặc gắn trạng thái chưa đủ và không xếp kết luận, kiểm thử hồi quy IV-A cùng website và Chromium/WebKit. Đối chiếu lịch Việt in gốc nếu có nguồn xác định, ghi rõ khác quy ước; không lấy website dân gian làm chuẩn vàng. Kiểm thử chính xác theo văn bản không chứng minh hiệu quả dự báo.
 
## 5. Cổng phê duyệt tiếp theo
Đã khảo cứu bản chép các mục quyển 10, 11, tiêu đề nguyệt biểu quyển 20, 21, nhật biểu 32, phụ lục 35 và nguồn lịch sử Việt Nam; chưa đọc đủ 720 ô ảnh, chưa trích hết đẳng thứ và ngoại lệ, chưa thiết kế công thức giờ riêng. Bước kế tiếp: khảo cứu/số hóa bảng nguồn và lập ma trận quy tắc đầy đủ trước mọi code chức năng. Không thay HTML, JS, CSS hay dữ liệu hoạt động ở phiên nghiên cứu này.
