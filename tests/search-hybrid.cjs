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
