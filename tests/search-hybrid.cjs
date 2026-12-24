// Curated regression queries; not an independent benchmark.
const assert=require('node:assert/strict'),fs=require('node:fs'),{create}=require('../search-hybrid.js');
const data=JSON.parse(fs.readFileSync('data/search-index.json','utf8')),s=create(data,JSON.parse(fs.readFileSync('data/search-content.json','utf8')));
const cases=[
  [
    "word có trang cuối thừa không xóa được",
    "word-xoa-trang-trang-thua"
  ],
  [
    "Excel kéo xuống bị mất tiêu đề",
    "excel-co-dinh-hang-va-cot-khi-cuon"
  ],
  [
    "word chữ có gạch đỏ bên dưới",
    "word-tat-gach-chan-do-kiem-tra-chinh-ta"
  ],
  [
    "exel số điện thoại mất số 0 đầu",
    "excel-giu-so-0-dau-ma"
  ],
  [
    "in excel bị tràn sang trang khác",
    "excel-in-bang-excel-vua-mot-trang-giay"
  ],
  [
    "ppt xoa nen anh",
    "powerpoint-xoa-nen-anh"
  ],
  [
    "ppt file nặng quá",
    "powerpoint-giam-dung-luong-tep-powerpoint"
  ],
  [
    "máy tính khởi động quá chậm",
    "windows-kiem-tra-va-han-che-ung-dung-chay-khi-khoi-dong"
  ],
  [
    "khong go duoc tieng viet",
    "windows-sua-loi-go-tieng-viet-khong-ra-dau-hoac-ra-ky-tu-la"
  ],
  [
    "chia man hinh lam 2",
    "windows-chia-doi-man-hinh-de-lam-viec-voi-hai-cua-so"
  ],
  [
    "AI tự nghĩ ra thông tin",
    "ai-ao-giac"
  ],
  [
    "AI không đọc được file",
    "ai-file-khong-doc"
  ],
  [
    "AI nói tạo file nhưng không có file tải xuống",
    "ai-khong-tao-file"
  ],
  [
    "làm sao hỏi AI cho đúng ý",
    "ai-cau-truc"
  ],
  [
    "64 quẻ",
    "kinh-dich-la-gi"
  ],
  [
    "cấu trúc prompt",
    "ai-cau-truc"
  ],
  [
    "đánh số trang word từ trang 3",
    "word-danh-so-trang-bat-dau-tu-trang-3"
  ],
  [
    "chuyển word sang pdf",
    "word-xuat-tai-lieu-word-thanh-pdf"
  ],
  [
    "xóa dữ liệu trùng lặp excel",
    "excel-xoa-du-lieu-trung-lap"
  ],
  [
    "cố định hàng và cột khi cuộn",
    "excel-co-dinh-hang-va-cot-khi-cuon"
  ],
  [
    "tính tổng bằng sum",
    "excel-tinh-tong-bang-sum"
  ],
  [
    "doi ppt sang pdf",
    "powerpoint-xuat-powerpoint-thanh-pdf"
  ],
  [
    "kinh dich",
    "kinh-dich-la-gi"
  ],
  [
    "time machine",
    "macos-time-machine"
  ],
  [
    "excel FILTER",
    "excel-filter"
  ]
];
let top1=0,top3=0;for(const [q,id] of cases){const r=s.search(q).slice(0,3).map(v=>v.x.id);if(r[0]===id)top1++;if(r.includes(id))top3++;else console.error('MISS',q,id,r)}
assert.equal(top3,25);assert(top1>=24);assert.equal(s.search('zzqxvvnonsense').length,0);assert.equal(s.search('').length,0);assert(s.search('prompt','ai').every(r=>r.x.domain==='ai'));console.log(JSON.stringify({cases:cases.length,top1,top3}));

// Each unique category + title must retrieve its exact article first in its own domain.
let exact=0;for(const row of data){const result=s.search(row.category+' '+row.title,row.domain);assert.equal(result[0]?.x.id,row.id,row.id);exact++}console.log(JSON.stringify({categoryTitleChecks:exact,passed:exact}));

const full=JSON.parse(fs.readFileSync('data/search-content.json','utf8'));assert.equal(full.extra.length,36);assert.equal(full.items.length,data.length+full.extra.length);assert(full.items.every(x=>x.passages.length));for(const row of full.extra)assert.equal(s.search(row.category+' '+row.title,'ai')[0]?.x.id,row.id);
const bodyQueries=[["Nhấn Ctrl + Y để làm lại thao tác vừa hoàn tác","word-hoan-tac-thao-tac-vua-lam"],["Tám quái gồm ba hào","kinh-dich-la-gi"],["An kiểm 10 hồ sơ trước 25","ai-ai-la-gi"],["Ngày họp 25/12 không phải hạn chuẩn bị","textbook-01"]];for(const [q,id] of bodyQueries){const r=s.search(q).slice(0,5).find(x=>x.x.id===id);assert(r?.snippet,q+' '+id)}console.log('Full-text evidence tests: '+bodyQueries.length+'; '+full.items.length+' indexed articles');

const synonymCases=[["nối tệp PDF","pdf-merge"],["gop pdf","pdf-merge"],["đóng băng hàng đầu excel","excel-co-dinh-hang-va-cot-khi-cuon"],["dong bang hang dau excel","excel-co-dinh-hang-va-cot-khi-cuon"],["copy văn bản word","word-sao-chep-cat-va-dan-van-ban"],["viet cau lenh cho ai","ai-cau-truc"]];for(const [q,id] of synonymCases){assert(s.search(q).slice(0,3).some(r=>r.x.id===id),q)}console.log('Synonym cases: '+synonymCases.length);

// Everyday queries: exact top result or an explicitly acceptable equivalent; no match must be empty.
const everydayCases=[
  [
    "vlokup",
    [
      "excel-tra-cuu-du-lieu-bang-vlookup"
    ]
  ],
  [
    "ghep pfd",
    [
      "pdf-merge"
    ]
  ],
  [
    "wifi ko vao dc mang",
    [
      "windows-ket-noi-wi-fi-tren-may-tinh",
      "windows-xu-ly-khi-may-tinh-mat-ket-noi-internet"
    ]
  ],
  [
    "may tinh cham qua",
    [
      "windows-kiem-tra-ung-dung-ngon-cpu-ram",
      "windows-kiem-tra-va-han-che-ung-dung-chay-khi-khoi-dong"
    ]
  ],
  [
    "ai noi sai thi lam sao",
    [
      "ai-ao-giac",
      "ai-kiem-chung"
    ]
  ],
  [
    "đổi mật khẩu Gmail",
    []
  ],
  [
    "Facebook bị hack",
    []
  ],
  [
    "điện thoại đầy bộ nhớ",
    []
  ],
  [
    "exel vlokup",
    [
      "excel-tra-cuu-du-lieu-bang-vlookup"
    ]
  ],
  [
    "xlokup",
    [
      "sheets-xlookup",
      "excel-tra-cuu-xlookup"
    ]
  ],
  [
    "excel xlokup",
    [
      "excel-tra-cuu-xlookup"
    ]
  ],
  [
    "sumfi excel",
    [
      "excel-tinh-tong-theo-mot-dieu-kien-bang-sumif"
    ]
  ],
  [
    "counitf excel",
    [
      "excel-dem-theo-mot-dieu-kien-bang-countif",
      "excel-xac-dinh-trung-bang-countif"
    ]
  ],
  [
    "nối 2 file pfd",
    [
      "pdf-merge"
    ]
  ],
  [
    "wifi mat ket noi",
    [
      "windows-xu-ly-khi-may-tinh-mat-ket-noi-internet",
      "windows-ket-noi-wi-fi-tren-may-tinh"
    ]
  ],
  [
    "laptop lag",
    [
      "windows-kiem-tra-ung-dung-ngon-cpu-ram",
      "windows-kiem-tra-va-han-che-ung-dung-chay-khi-khoi-dong"
    ]
  ],
  [
    "chatgpt tra loi sai",
    [
      "ai-ao-giac",
      "ai-kiem-chung"
    ]
  ],
  [
    "word trang trắng thừa",
    [
      "word-xoa-trang-trang-thua"
    ]
  ],
  [
    "exel keo xuong mat hang dau",
    [
      "excel-co-dinh-hang-va-cot-khi-cuon"
    ]
  ],
  [
    "tat gach do trong word",
    [
      "word-tat-gach-chan-do-kiem-tra-chinh-ta"
    ]
  ],
  [
    "in excel vua 1 trang",
    [
      "excel-in-bang-excel-vua-mot-trang-giay"
    ]
  ],
  [
    "excel giu so 0 dau",
    [
      "excel-giu-so-0-dau-ma"
    ]
  ],
  [
    "ppt xoa nen hinh",
    [
      "powerpoint-xoa-nen-anh"
    ]
  ],
  [
    "doi word thanh pdf",
    [
      "word-xuat-tai-lieu-word-thanh-pdf"
    ]
  ],
  [
    "doi ppt thanh pdf",
    [
      "powerpoint-xuat-powerpoint-thanh-pdf"
    ]
  ],
  [
    "excel xoa dong trung lap",
    [
      "excel-xoa-du-lieu-trung-lap"
    ]
  ],
  [
    "excel tinh tong sum",
    [
      "excel-tinh-tong-bang-sum"
    ]
  ],
  [
    "word copy van ban",
    [
      "word-sao-chep-cat-va-dan-van-ban"
    ]
  ],
  [
    "word hoan tac thao tac",
    [
      "word-hoan-tac-thao-tac-vua-lam"
    ]
  ],
  [
    "windows chup vung man hinh",
    [
      "windows-chup-mot-vung-man-hinh"
    ]
  ],
  [
    "nen file zip windows",
    [
      "windows-nen-tep-hoac-thu-muc-thanh-zip"
    ]
  ],
  [
    "giai nen zip windows",
    [
      "windows-giai-nen-file-zip"
    ]
  ],
  [
    "ai khong doc dc file",
    [
      "ai-file-khong-doc"
    ]
  ],
  [
    "ai hua tao file ko co",
    [
      "ai-khong-tao-file"
    ]
  ],
  [
    "viet cau lenh cho ai",
    [
      "ai-cau-truc"
    ]
  ],
  [
    "ai tom tat tai lieu",
    [
      "ai-tom-tat"
    ]
  ],
  [
    "prompt soan email cong viec",
    [
      "ai-email"
    ]
  ],
  [
    "kinh dich 64 que",
    [
      "kinh-dich-la-gi"
    ]
  ],
  [
    "iphone het dung luong",
    []
  ],
  [
    "zalo bi danh cap tai khoan",
    []
  ],
  [
    "doi password facebook",
    []
  ],
  [
    "gmail quen mat khau",
    []
  ],
  [
    "tiktok bi hack",
    []
  ]
];
for(const [q,ids] of everydayCases){const hits=s.search(q);if(ids.length)assert(ids.includes(hits[0]?.x.id),q+' -> '+hits.slice(0,3).map(x=>x.x.id).join(', '));else assert.equal(hits.length,0,q)}console.log('Everyday cases: '+everydayCases.length+' / '+everydayCases.length+'; no-match: '+everydayCases.filter(x=>!x[1].length).length);

const additionalCases=[["cach cong tien trong excel",["excel-tinh-tong-bang-sum"]],["excel cộng các số",["excel-tinh-tong-bang-sum"]],["cộng tổng cột excel",["excel-tinh-tong-bang-sum"]],["zalo bi mat tin nhan",[]],["lay lai tin nhan zalo",[]],["man hinh may tinh bi xoay ngang",[]],["xoay màn hình laptop",[]],["word xoay trang ngang",["word-xoay-rieng-mot-trang-sang-ngang","word-xoay-tat-ca-trang-sang-ngang-hoac-doc"]]];for(const [q,ids] of additionalCases){const hits=s.search(q);if(ids.length)assert(ids.includes(hits[0]?.x.id),q);else assert.equal(hits.length,0,q)}console.log('Additional everyday cases: '+additionalCases.length);
