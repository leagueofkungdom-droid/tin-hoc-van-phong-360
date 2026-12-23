# Hậu kiểm nhận định chuyên môn — lượt 2 (23/12/2026)

Đối chiếu trên commit `06cea6c0ab859a28a44fa0fe3e256907c91b71d8`. Không thay đổi số lượng 550 bài, đường dẫn hoặc phân nhóm.

| Hạng mục | Số lượng |
|---|---:|
| Bài chờ từ lượt trước | 476 |
| Khối giải thích đã đọc và phân loại | 476 |
| Bài mới có căn cứ cho nhận định cụ thể | 225 |
| Tổng bài có ít nhất một nhận định được đối chiếu | 299 / 550 |
| Bài vẫn chưa có căn cứ chuyên ngành cụ thể | 251 |
| Bài cập nhật URL chính | 168 |
| Bài chỉnh nội dung/ghi chú | 9 |
| Phép tính/quy tắc ví dụ đối chứng bằng JavaScript | 19/19 |

## Cách đọc hồ sơ

- `source_supported_specific_claim`: đã đối chiếu nhận định cụ thể được ghi trong evidence; không đồng nghĩa toàn bộ bài, ví dụ và mọi nhận định đã được kiểm chứng.
- `calculation_checked_only`: phép tính/quy tắc được đối chứng, nhưng nguồn chuyên ngành vẫn cần bổ sung.
- `editorial_method_review_only`: nội dung dạng khuyến nghị hoặc phương pháp biên soạn; đã đọc phần giải thích, chưa có căn cứ riêng đủ để xác nhận hiệu quả.
- `further_specialist_source_needed`: cần nguồn hoặc thử nghiệm chuyên biệt.

Nguồn ưu tiên: CDC Field Epidemiology Manual, Cochrane Handbook, PRISMA, NIST, Microsoft Learn/Support, Python, MDN, scikit-learn, OWASP, Google for Developers, tài liệu nhà cung cấp AI. Với bài Prompt, nguồn phương pháp chỉ chứng minh nguyên tắc chung, không thay kiểm chứng nghiệp vụ.

## Kết luận

Chưa xác nhận nghiệm thu chuyên môn toàn diện. Không có lần chạy độc lập trên nền tảng AI mới trong lượt này. Những bài vẫn chưa có evidence được lưu theo từng ID, không tự đánh dấu đạt. Xem [hồ sơ toàn bộ 550 bài](ai-claim-review-550.json), trường `round_2` và `deterministic_checks`.

Bổ sung trong cùng lượt: tài liệu token, LLM, temperature, API key, giấy phép model, STROBE, Git, múi giờ, accessibility và HTTP. Đối chiếu nhận định không thay kiểm thử vận hành.
