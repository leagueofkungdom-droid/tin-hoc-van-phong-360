// Run: node tests/search-test.cjs
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const html = fs.readFileSync(path.join(__dirname,'../data/office-guides.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'../office-library.js'),'utf8');
const start = html.indexOf('const guides=');
const end = html.indexOf('const teachingDiagrams=',start);
if(start<0||end<0) throw new Error('Search source not found');
const context = vm.createContext({localStorage:{getItem:()=>null}});
vm.runInContext(html.slice(start,end)+'\n globalThis.lookup = q => {query=q;return search(docs,clean(q)).map(g=>g.id)};globalThis.catalog=guides;',context);
const tests = [
  {
    "query": "Word Hoàn tác thao tác vừa làm",
    "expected": "word-hoan-tac-thao-tac-vua-lam"
  },
  {
    "query": "Word Hiện hoặc ẩn ký tự định dạng",
    "expected": "word-hien-hoac-an-ky-tu-dinh-dang"
  },
  {
    "query": "Word Dán chữ không bị mang theo định dạng cũ",
    "expected": "word-dan-chu-khong-bi-mang-theo-dinh-dang-cu"
  },
  {
    "query": "Word In đậm văn bản",
    "expected": "word-in-dam-van-ban"
  },
  {
    "query": "Word Đổi font chữ và cỡ chữ",
    "expected": "word-doi-font-chu-va-co-chu"
  },
  {
    "query": "Word Thụt đầu dòng văn bản",
    "expected": "word-thut-dau-dong-van-ban"
  },
  {
    "query": "Word Xóa định dạng chữ bị lộn xộn",
    "expected": "word-xoa-dinh-dang-chu-bi-lon-xon"
  },
  {
    "query": "Word Tạo mục lục tự động",
    "expected": "word-tao-muc-luc-tu-dong"
  },
  {
    "query": "Word Xoay tất cả trang sang ngang hoặc dọc",
    "expected": "word-xoay-tat-ca-trang-sang-ngang-hoac-doc"
  },
  {
    "query": "Word Ẩn số trang ở trang bìa",
    "expected": "word-an-so-trang-o-trang-bia"
  },
  {
    "query": "Word In một số trang nhất định",
    "expected": "word-in-mot-so-trang-nhat-dinh"
  },
  {
    "query": "Word Lặp lại hàng tiêu đề bảng ở trang sau",
    "expected": "word-lap-lai-hang-tieu-de-bang-o-trang-sau"
  },
  {
    "query": "Word Di chuyển ảnh và cho chữ bao quanh ảnh",
    "expected": "word-di-chuyen-anh-va-cho-chu-bao-quanh-anh"
  },
  {
    "query": "Word Xuất tài liệu Word thành PDF",
    "expected": "word-xuat-tai-lieu-word-thanh-pdf"
  },
  {
    "query": "Word Khôi phục tài liệu Word chưa lưu",
    "expected": "word-khoi-phuc-tai-lieu-word-chua-luu"
  },
  {
    "query": "Word So sánh hai bản Word để tìm nội dung thay đổi",
    "expected": "word-so-sanh-hai-ban-word-de-tim-noi-dung-thay-doi"
  },
  {
    "query": "Word Chèn ký tự đặc biệt như °, ±, µ",
    "expected": "word-chen-ky-tu-dac-biet"
  },
  {
    "query": "Word Gõ chỉ số trên và chỉ số dưới",
    "expected": "word-tao-chu-tren-duoi"
  },
  {
    "query": "Word Giữ một đoạn văn ngắn không bị chia đôi trang",
    "expected": "word-giu-doan-khong-tach-trang"
  },
  {
    "query": "Word Đổi màu chữ hoặc tô sáng đoạn văn",
    "expected": "word-doi-mau-chu-va-to-sang"
  },
  {
    "query": "Word Chia đoạn văn thành hai cột",
    "expected": "word-chia-van-ban-thanh-cot"
  },
  {
    "query": "Word Tạo danh mục bảng và danh mục hình tự động",
    "expected": "word-tao-danh-muc-bang-hinh"
  },
  {
    "query": "Word Chia đều chiều rộng cột hoặc chiều cao hàng",
    "expected": "word-chia-deu-hang-cot-bang"
  },
  {
    "query": "Word Chèn bảng Excel vào Word để gửi báo cáo",
    "expected": "word-chen-bang-excel-vao-word"
  },
  {
    "query": "Word Chuyển file Word .doc cũ sang .docx",
    "expected": "word-luu-docx-tu-doc-cu"
  },
  {
    "query": "Excel Định dạng số, tiền tệ và phần trăm",
    "expected": "excel-dinh-dang-so-tien-te-va-phan-tram"
  },
  {
    "query": "Excel Tự động điều chỉnh độ rộng cột",
    "expected": "excel-tu-dong-dieu-chinh-do-rong-cot"
  },
  {
    "query": "Excel Xóa các dòng trống an toàn",
    "expected": "excel-xoa-cac-dong-trong-an-toan"
  },
  {
    "query": "Excel Tính tổng bằng SUM",
    "expected": "excel-tinh-tong-bang-sum"
  },
  {
    "query": "Excel Đếm theo một điều kiện bằng COUNTIF",
    "expected": "excel-dem-theo-mot-dieu-kien-bang-countif"
  },
  {
    "query": "Excel Kết hợp IF với AND",
    "expected": "excel-ket-hop-if-voi-and"
  },
  {
    "query": "Excel Ghép nội dung bằng dấu & hoặc CONCATENATE",
    "expected": "excel-ghep-noi-dung-bang-dau-hoac-concatenate"
  },
  {
    "query": "Excel Xóa dữ liệu trùng lặp",
    "expected": "excel-xoa-du-lieu-trung-lap"
  },
  {
    "query": "Excel Chuyển số lưu dạng văn bản thành số",
    "expected": "excel-chuyen-so-luu-dang-van-ban-thanh-so"
  },
  {
    "query": "Excel Lọc dữ liệu theo màu ô",
    "expected": "excel-loc-du-lieu-theo-mau-o"
  },
  {
    "query": "Excel Thiết lập và xóa vùng in",
    "expected": "excel-thiet-lap-va-xoa-vung-in"
  },
  {
    "query": "Excel Đánh số thứ tự tự động",
    "expected": "excel-danh-so-thu-tu-tu-dong"
  },
  {
    "query": "Excel Tính tỷ lệ phần trăm và tốc độ tăng trưởng",
    "expected": "excel-tinh-ty-le-phan-tram-va-toc-do-tang-truong"
  },
  {
    "query": "Excel Sửa lỗi ô Excel hiện dấu ####",
    "expected": "excel-sua-loi-hien-dau-thang"
  },
  {
    "query": "Excel Sửa lỗi #DIV/0! khi chia cho 0",
    "expected": "excel-sua-loi-div0"
  },
  {
    "query": "Excel Sửa lỗi Excel hiện công thức thay vì kết quả",
    "expected": "excel-cong-thuc-hien-nguyen-chu"
  },
  {
    "query": "Excel Đổi hàng thành cột bằng Transpose",
    "expected": "excel-chuyen-vi-hang-cot"
  },
  {
    "query": "Excel Chèn hoặc xóa hàng, cột trong Excel",
    "expected": "excel-chen-xoa-hang-cot"
  },
  {
    "query": "Excel Đếm theo nhiều điều kiện bằng COUNTIFS",
    "expected": "excel-dem-nhieu-dieu-kien"
  },
  {
    "query": "Excel Làm tròn số bằng ROUND",
    "expected": "excel-lam-tron-so"
  },
  {
    "query": "Excel Lấy ngày hiện tại tự động hoặc cố định",
    "expected": "excel-lay-ngay-hien-tai"
  },
  {
    "query": "Excel Lấy ký tự bên phải hoặc ở giữa bằng RIGHT, MID",
    "expected": "excel-lay-ky-tu-ben-phai-va-giua"
  },
  {
    "query": "Excel Tra cứu dữ liệu bằng INDEX và MATCH",
    "expected": "excel-tra-cuu-index-match"
  },
  {
    "query": "Excel Kiểm tra điều kiện chỉ cần một tiêu chí đúng bằng IF và OR",
    "expected": "excel-su-dung-if-or"
  },
  {
    "query": "Excel In đường lưới hoặc thêm đường viền cho bảng Excel",
    "expected": "excel-in-excel-khong-co-duong-ke"
  },
  {
    "query": "PowerPoint Tạo bài trình chiếu mới",
    "expected": "powerpoint-tao-bai-trinh-chieu-moi"
  },
  {
    "query": "PowerPoint Đổi bố cục slide",
    "expected": "powerpoint-doi-bo-cuc-slide"
  },
  {
    "query": "PowerPoint Xóa hoặc ẩn slide không cần trình chiếu",
    "expected": "powerpoint-xoa-hoac-an-slide-khong-can-trinh-chieu"
  },
  {
    "query": "PowerPoint Chèn hộp văn bản để gõ chữ ở vị trí bất kỳ",
    "expected": "powerpoint-chen-hop-van-ban-de-go-chu-o-vi-tri-bat-ky"
  },
  {
    "query": "PowerPoint Thay một font chữ trên toàn bài",
    "expected": "powerpoint-thay-mot-font-chu-tren-toan-bai"
  },
  {
    "query": "PowerPoint Dùng Slide Master để thống nhất logo, font và bố cục",
    "expected": "powerpoint-dung-slide-master-de-thong-nhat-logo-font-va-bo-cuc"
  },
  {
    "query": "PowerPoint Nhóm và bỏ nhóm nhiều hình hoặc hộp chữ",
    "expected": "powerpoint-nhom-va-bo-nhom-nhieu-hinh-hoac-hop-chu"
  },
  {
    "query": "PowerPoint Chèn ảnh từ máy tính",
    "expected": "powerpoint-chen-anh-tu-may-tinh"
  },
  {
    "query": "PowerPoint Đưa hình lên trước hoặc xuống sau đối tượng khác",
    "expected": "powerpoint-dua-hinh-len-truoc-hoac-xuong-sau-doi-tuong-khac"
  },
  {
    "query": "PowerPoint Chèn biểu đồ từ Excel vào PowerPoint",
    "expected": "powerpoint-chen-bieu-do-tu-excel-vao-powerpoint"
  },
  {
    "query": "PowerPoint Tạo sơ đồ quy trình bằng SmartArt",
    "expected": "powerpoint-tao-so-do-quy-trinh-bang-smartart"
  },
  {
    "query": "PowerPoint Chỉnh thứ tự xuất hiện các hiệu ứng",
    "expected": "powerpoint-chinh-thu-tu-xuat-hien-cac-hieu-ung"
  },
  {
    "query": "PowerPoint Thêm lời thuyết trình dưới slide (Notes)",
    "expected": "powerpoint-them-loi-thuyet-trinh-duoi-slide-notes"
  },
  {
    "query": "PowerPoint Nhảy tới slide số bất kỳ khi đang chiếu",
    "expected": "powerpoint-nhay-toi-slide-so-bat-ky-khi-dang-chieu"
  },
  {
    "query": "PowerPoint In nhiều slide trên một tờ giấy",
    "expected": "powerpoint-in-nhieu-slide-tren-mot-to-giay"
  },
  {
    "query": "PowerPoint Hạn chế lỗi font khi mở PowerPoint trên máy khác",
    "expected": "powerpoint-han-che-loi-font-khi-mo-powerpoint-tren-may-khac"
  },
  {
    "query": "PowerPoint Ghi âm lời thuyết trình cùng slide",
    "expected": "powerpoint-ghi-am-loi-thuyet-trinh-cung-slide"
  },
  {
    "query": "PowerPoint Vẽ hình khối, mũi tên và đường nối",
    "expected": "powerpoint-chen-hinh-mui-ten"
  },
  {
    "query": "PowerPoint Tạo liên kết mở website hoặc chuyển đến slide khác",
    "expected": "powerpoint-tao-lien-ket-tren-slide"
  },
  {
    "query": "PowerPoint Cắt ảnh theo hình tròn hoặc hình khối",
    "expected": "powerpoint-cat-anh-theo-hinh-tron"
  },
  {
    "query": "PowerPoint Cắt ngắn đoạn video hoặc âm thanh trong PowerPoint",
    "expected": "powerpoint-cat-doan-video"
  },
  {
    "query": "PowerPoint Trình chiếu tự động lặp lại liên tục",
    "expected": "powerpoint-trinh-chieu-lap-lai"
  },
  {
    "query": "PowerPoint Tạm ẩn slide bằng màn hình đen hoặc trắng",
    "expected": "powerpoint-man-hinh-den-trang-khi-chieu"
  },
  {
    "query": "PowerPoint Lưu slide thành ảnh PNG hoặc JPG",
    "expected": "powerpoint-xuat-slide-thanh-anh"
  },
  {
    "query": "PowerPoint Kiểm tra thông tin riêng trong PowerPoint trước khi gửi",
    "expected": "powerpoint-kiem-tra-thong-tin-rieng-truoc-khi-gui"
  },
  {
    "query": "Windows Mở File Explorer",
    "expected": "windows-mo-file-explorer"
  },
  {
    "query": "Windows Đổi tên tệp hoặc thư mục",
    "expected": "windows-doi-ten-tep-hoac-thu-muc"
  },
  {
    "query": "Windows Chọn nhiều tệp cùng lúc",
    "expected": "windows-chon-nhieu-tep-cung-luc"
  },
  {
    "query": "Windows Nén file ZIP từ tệp hoặc thư mục",
    "expected": "windows-nen-tep-hoac-thu-muc-thanh-zip"
  },
  {
    "query": "Windows Hiện tệp và thư mục bị ẩn",
    "expected": "windows-hien-tep-va-thu-muc-bi-an"
  },
  {
    "query": "Windows Mở Settings",
    "expected": "windows-mo-settings"
  },
  {
    "query": "Windows Mở nhanh ứng dụng bằng Start",
    "expected": "windows-mo-nhanh-ung-dung-bang-start"
  },
  {
    "query": "Windows Mở lại tab trình duyệt vừa đóng",
    "expected": "windows-mo-lai-tab-trinh-duyet-vua-dong"
  },
  {
    "query": "Windows Chụp riêng cửa sổ đang sử dụng",
    "expected": "windows-chup-rieng-cua-so-dang-su-dung"
  },
  {
    "query": "Windows Chuyển bộ gõ hoặc ngôn ngữ bàn phím",
    "expected": "windows-chuyen-bo-go-hoac-ngon-ngu-ban-phim"
  },
  {
    "query": "Windows Kết nối Wi-Fi trên máy tính",
    "expected": "windows-ket-noi-wi-fi-tren-may-tinh"
  },
  {
    "query": "Windows Thêm máy in vào Windows",
    "expected": "windows-them-may-in-vao-windows"
  },
  {
    "query": "Windows Kết nối máy chiếu hoặc màn hình thứ hai",
    "expected": "windows-ket-noi-may-chieu-hoac-man-hinh-thu-hai"
  },
  {
    "query": "Windows Đóng ứng dụng bị đơ bằng Task Manager",
    "expected": "windows-dong-ung-dung-bi-do-bang-task-manager"
  },
  {
    "query": "Windows Kiểm tra và hạn chế ứng dụng chạy khi khởi động",
    "expected": "windows-kiem-tra-va-han-che-ung-dung-chay-khi-khoi-dong"
  },
  {
    "query": "Windows Sao lưu tài liệu quan trọng an toàn",
    "expected": "windows-sao-luu-tai-lieu-quan-trong-an-toan"
  },
  {
    "query": "Windows Đổi ứng dụng mặc định mở một loại tệp",
    "expected": "windows-doi-ung-dung-mo-tep-mac-dinh"
  },
  {
    "query": "Windows Xem dung lượng và thông tin của tệp hoặc thư mục",
    "expected": "windows-xem-dung-luong-tep-thu-muc"
  },
  {
    "query": "Windows Tệp lớn không chép được vào USB dù còn dung lượng",
    "expected": "windows-file-qua-lon-khong-chep-duoc-vao-usb"
  },
  {
    "query": "Windows Khắc phục máy in báo Offline",
    "expected": "windows-may-in-bao-offline"
  },
  {
    "query": "Windows Chỉnh độ phân giải màn hình",
    "expected": "windows-chinh-do-phan-giai-man-hinh"
  },
  {
    "query": "Windows Chỉnh âm lượng riêng cho từng ứng dụng",
    "expected": "windows-chinh-am-luong-tung-ung-dung"
  },
  {
    "query": "Windows Chỉnh ngày, giờ và múi giờ Windows",
    "expected": "windows-chinh-ngay-gio-mui-gio"
  },
  {
    "query": "Windows Tăng kích thước và đổi màu con trỏ chuột",
    "expected": "windows-tang-kich-thuoc-con-tro-chuot"
  },
  {
    "query": "Windows Chép ảnh từ điện thoại Android vào máy tính bằng cáp USB",
    "expected": "windows-chuyen-anh-tu-dien-thoai-android"
  }
];
const naturalTests = [
  {
    "expected": "word-xoa-trang-trang-thua",
    "query": "word du trang cuoi xoa ko dc"
  },
  {
    "expected": "word-danh-so-trang-bat-dau-tu-trang-3",
    "query": "làm sao đánh số trang word từ trang thứ ba"
  },
  {
    "expected": "word-xoay-rieng-mot-trang-sang-ngang",
    "query": "chỉ muốn một trang word nằm ngang"
  },
  {
    "expected": "word-tao-muc-luc-tu-dong",
    "query": "wrod làm mục lục tự động"
  },
  {
    "expected": "word-gian-dong-va-khoang-cach-giua-cac-doan",
    "query": "word dong cach nhau xa qua"
  },
  {
    "expected": "word-tat-gach-chan-do-kiem-tra-chinh-ta",
    "query": "chữ word có gạch đỏ bên dưới"
  },
  {
    "expected": "word-lap-lai-hang-tieu-de-bang-o-trang-sau",
    "query": "word sang trang sau mất tiêu đề bảng"
  },
  {
    "expected": "word-xuat-tai-lieu-word-thanh-pdf",
    "query": "chuyen word sang pdf"
  },
  {
    "expected": "excel-xuong-dong-trong-cung-mot-o",
    "query": "exel xuống dòng trong 1 ô"
  },
  {
    "expected": "excel-co-dinh-hang-va-cot-khi-cuon",
    "query": "excel cuộn xuống mất hàng đầu"
  },
  {
    "expected": "excel-giu-so-0-dau-ma",
    "query": "excel nhập số điện thoại mất số 0 đầu"
  },
  {
    "expected": "excel-in-bang-excel-vua-mot-trang-giay",
    "query": "in excel bi tran sang trang khac"
  },
  {
    "expected": "excel-sua-loi-hien-dau-thang",
    "query": "excel hien #####"
  },
  {
    "expected": "excel-xoa-du-lieu-trung-lap",
    "query": "excel xoa dong trung lap"
  },
  {
    "expected": "excel-cong-thuc-khong-tu-tinh",
    "query": "excel sửa số mà kết quả không đổi"
  },
  {
    "expected": "excel-tao-danh-sach-xo-xuong",
    "query": "excel tạo ô chọn danh sách"
  },
  {
    "expected": "powerpoint-xoa-nen-anh",
    "query": "ppt xoa nen anh"
  },
  {
    "expected": "powerpoint-trinh-chieu-tu-dau",
    "query": "phim tat chieu ppt tu dau"
  },
  {
    "expected": "powerpoint-thay-mot-font-chu-tren-toan-bai",
    "query": "đổi font tất cả slide powerpoint"
  },
  {
    "expected": "powerpoint-giam-dung-luong-tep-powerpoint",
    "query": "file ppt nang qua"
  },
  {
    "expected": "powerpoint-chieu-slide-cho-khan-gia-xem-loi-nhac-rieng-tren-laptop",
    "query": "chiếu ppt mà chỉ mình nhìn thấy ghi chú"
  },
  {
    "expected": "powerpoint-in-nhieu-slide-tren-mot-to-giay",
    "query": "in 6 slide tren 1 to giay"
  },
  {
    "expected": "powerpoint-xuat-powerpoint-thanh-pdf",
    "query": "doi ppt sang pdf"
  },
  {
    "expected": "powerpoint-doi-ty-le-man-hinh-16-9-hoac-4-3",
    "query": "ppt đổi khổ màn hình 16 9"
  },
  {
    "expected": "windows-dong-ung-dung-bi-do-bang-task-manager",
    "query": "may tinh bi do tat ung dung"
  },
  {
    "expected": "windows-chup-mot-vung-man-hinh",
    "query": "chup 1 phan man hinh win"
  },
  {
    "expected": "windows-tim-file-vua-tai-tu-trinh-duyet",
    "query": "file vua download nam o dau"
  },
  {
    "expected": "windows-may-in-bao-offline",
    "query": "may in bao offline"
  },
  {
    "expected": "windows-sua-loi-go-tieng-viet-khong-ra-dau-hoac-ra-ky-tu-la",
    "query": "may tinh go tieng viet ko ra dau"
  },
  {
    "expected": "windows-file-qua-lon-khong-chep-duoc-vao-usb",
    "query": "usb còn trống mà không chép được file lớn"
  },
  {
    "expected": "windows-khoi-phuc-tep-da-xoa-nham-tu-thung-rac",
    "query": "lỡ xóa file lấy lại thế nào"
  },
  {
    "expected": "windows-chia-doi-man-hinh-de-lam-viec-voi-hai-cua-so",
    "query": "chia man hinh lam 2"
  }
];
tests.push(...naturalTests);
let top1=0,top3=0;
for(const t of tests){const ids=context.lookup(t.query);if(ids[0]===t.expected)top1++;if(ids.slice(0,3).includes(t.expected))top3++;else console.log('MISS',t.query,t.expected,ids.slice(0,3));}
console.log({total:tests.length,top1,top3});
if(top3/tests.length<0.95)process.exitCode=1;

// Full catalog (not a sample): every article must be retrievable by exact title and category + title.
let catalogPass=0;const catalogErrors=[];
for(const g of context.catalog){for(const q of [g.title,g.cat+' '+g.title]){const ids=context.lookup(q);if(ids[0]===g.id)catalogPass++;else catalogErrors.push({id:g.id,q,actual:ids[0]});}}
console.log({fullCatalogQueries:context.catalog.length*2,passed:catalogPass,failed:catalogErrors.length});
if(catalogErrors.length){console.error(catalogErrors);process.exitCode=1;}
