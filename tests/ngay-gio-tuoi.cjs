const assert=require('node:assert/strict'),N=require('../calendar/ngay-gio-tuoi.js');
assert.equal(N.age('2000-02-29','2025-02-28').years,24);assert.equal(N.age('2000-02-29','2025-03-01').years,25);assert.equal(N.age('2026-02-16','2026-02-17').ageMu,2);assert.equal(N.age('2026-02-17','2026-02-17').ageMu,1);assert.equal(N.age('1950-01-01','2026-12-24').years,76);assert.equal(N.age('1950-01-01','2026-12-24').ageMu,null);assert.equal(N.fromLunar(2033,11,1,true),'2033-12-22');assert.throws(()=>N.age('2026-02-30','2026-03-01'));assert.throws(()=>N.age('2026-02-20','2026-02-19'));let n=0,checked=0;for(let t=Date.UTC(1976,0,1);t<Date.UTC(2101,0,1);t+=864e5){const s=new Date(t).toISOString().slice(0,10),x=N.dayInfo(s);assert.equal(x.hours.filter(h=>h.group==='Hoàng đạo').length,6);assert.equal(new Set(x.hours.map(h=>h.name)).size,12);if(x.lunar.canChiDay==='Giáp Tý'){assert.deepEqual(x.hours.filter(h=>h.group==='Hoàng đạo').map(h=>h.branch),['Tý','Sửu','Mão','Ngọ','Thân','Dậu']);checked++}n++}assert.equal(n,45656);assert(N.month(2027,2,{weekend:true,group:'Hoàng đạo'}).every(x=>[0,6].includes(x.weekday)&&x.day.group==='Hoàng đạo'));console.log('AGE AND DATE PASS',n,checked,'Giap Ty checks');
// IV-A acceptance: both input modes, boundary and shared data contract.
const A=require('../calendar/am-lich.js'),P=(s,r,time)=>N.birthProfile({calendar:'solar',date:s,time},r);
assert.equal(P('2026-02-16','2026-02-17').yearInfo.canChi,'Ất Tỵ');
assert.equal(P('2026-02-17','2026-02-17').yearInfo.napAm,'Thiên Hà Thủy');
assert.equal(P('1984-02-02','2026-02-17').yearInfo.napAm,'Hải Trung Kim');
assert.equal(P('2000-02-29','2025-03-01').civilAge.years,25);
assert.equal(P('2000-02-29','2025-02-28').civilAge.years,24);
assert.equal(P('2024-01-31','2024-02-29').civilAge.months,1);
assert.equal(P('2024-01-31','2024-02-29').civilAge.days,0);
assert.equal(P('2026-02-17','2026-02-17','23:00').hourCanChi,A.canChiHour(2026,2,17,23));
assert.equal(P('2026-02-17','2026-02-17').hourCanChi,null);
assert.equal(P('1950-01-01','2026-12-24').yearInfo,null);
assert.throws(()=>P('1900-02-29','2026-02-17'));
assert.throws(()=>P('2026-02-17','2026-02-17','24:00'));
assert.throws(()=>N.normalize({calendar:'lunar',year:2026,month:1,day:1}));
assert.throws(()=>N.normalize({calendar:'lunar',year:2026,month:1,day:1,leap:true}));
let total=0,leapDays=0;for(let n=Date.UTC(1976,0,1);n<Date.UTC(2101,0,1);n+=864e5){
 const s=new Date(n).toISOString().slice(0,10),x=P(s,s),l=x.lunar,q=N.birthProfile({calendar:'lunar',year:l.year,month:l.month,day:l.day,leap:l.leap},s);
 assert.deepEqual(q,x);assert.equal(x.civilAge.totalDays,0);assert.equal(x.nominalAge,1);assert.equal(x.yearInfo.canChi,l.canChiYear);
 const m=N.lunarMonths(l.year).find(v=>v.month===l.month&&v.leap===l.leap);assert(m&&m.first<=l.day&&l.day<=m.last);if(l.leap)leapDays++;total++;
}
assert.equal(total,45656);assert(leapDays>0);
for(let i=0;i<60;i++){const x=N.yearInfo(1984+i);assert.equal(x.cycleIndex,i);if(i%2)assert.equal(x.napAm,N.yearInfo(1983+i).napAm)}
console.log('IV-A PASS',JSON.stringify({days:total,leapDays,cycle:60}));
// Independent reference by element, transcribed from headings in Tam mệnh thông hội vol. 1 (classical text).
// https://zh.wikisource.org/zh-hant/三命通會/卷一 ; compare Vietnamese conventional names:
// https://amlichvietnam.vn/kien-thuc/lich-am/60-hoa-giap
const reference=[
 ["Kim","Giáp Tý|Ất Sửu","海中金","Hải Trung Kim"],
 ["Kim","Nhâm Dần|Quý Mão","金泊金","Kim Bạch Kim"],
 ["Kim","Canh Thìn|Tân Tỵ","白蠟金","Bạch Lạp Kim"],
 ["Kim","Giáp Ngọ|Ất Mùi","砂中金","Sa Trung Kim"],
 ["Kim","Nhâm Thân|Quý Dậu","劍鋒金","Kiếm Phong Kim"],
 ["Kim","Canh Tuất|Tân Hợi","釵釧金","Thoa Xuyến Kim"],
 ["Hỏa","Mậu Tý|Kỷ Sửu","霹靂火","Tích Lịch Hỏa"],
 ["Hỏa","Bính Dần|Đinh Mão","爐中火","Lư Trung Hỏa"],
 ["Hỏa","Giáp Thìn|Ất Tỵ","覆燈火","Phú Đăng Hỏa"],
 ["Hỏa","Mậu Ngọ|Kỷ Mùi","天上火","Thiên Thượng Hỏa"],
 ["Hỏa","Bính Thân|Đinh Dậu","山下火","Sơn Hạ Hỏa"],
 ["Hỏa","Giáp Tuất|Ất Hợi","山頭火","Sơn Đầu Hỏa"],
 ["Mộc","Nhâm Tý|Quý Sửu","桑柘木","Tang Đố Mộc"],
 ["Mộc","Canh Dần|Tân Mão","松柏木","Tùng Bách Mộc"],
 ["Mộc","Mậu Thìn|Kỷ Tỵ","大林木","Đại Lâm Mộc"],
 ["Mộc","Nhâm Ngọ|Quý Mùi","楊柳木","Dương Liễu Mộc"],
 ["Mộc","Canh Thân|Tân Dậu","石榴木","Thạch Lựu Mộc"],
 ["Mộc","Mậu Tuất|Kỷ Hợi","平地木","Bình Địa Mộc"],
 ["Thổ","Canh Tý|Tân Sửu","壁上土","Bích Thượng Thổ"],
 ["Thổ","Mậu Dần|Kỷ Mão","城頭土","Thành Đầu Thổ"],
 ["Thổ","Bính Thìn|Đinh Tỵ","砂中土","Sa Trung Thổ"],
 ["Thổ","Canh Ngọ|Tân Mùi","路旁土","Lộ Bàng Thổ"],
 ["Thổ","Mậu Thân|Kỷ Dậu","大驛土","Đại Trạch Thổ"],
 ["Thổ","Bính Tuất|Đinh Hợi","屋上土","Ốc Thượng Thổ"],
 ["Thủy","Bính Tý|Đinh Sửu","澗下水","Giản Hạ Thủy"],
 ["Thủy","Giáp Dần|Ất Mão","大溪水","Đại Khê Thủy"],
 ["Thủy","Nhâm Thìn|Quý Tỵ","長流水","Trường Lưu Thủy"],
 ["Thủy","Bính Ngọ|Đinh Mùi","天河水","Thiên Hà Thủy"],
 ["Thủy","Giáp Thân|Ất Dậu","井泉水","Tuyền Trung Thủy"],
 ["Thủy","Nhâm Tuất|Quý Hợi","大海水","Đại Hải Thủy"]
];
const expected=new Map(reference.flatMap(([element,pair,han,name])=>pair.split("|").map(k=>[k,{element,han,name}])));
assert.equal(expected.size,60);
const seen=new Set();for(let y=1975;y<=2100;y++){const x=N.yearInfo(y),e=expected.get(x.canChi);assert(e);assert.equal(x.napAm,e.name);assert.equal(x.napAmHan,e.han);assert.equal(x.napAmElement,e.element);assert.equal(x.canIndex%2,x.chiIndex%2);assert.equal(x.yinYang,x.canIndex%2?"Âm":"Dương");seen.add(x.canChi)}
assert.equal(seen.size,60);
assert.equal(N.yearInfo(2028).napAmAlias,"Đại Dịch Thổ");
assert.equal(N.yearInfo(2024).napAmAlias,"Phúc Đăng Hỏa");
assert.equal(N.yearInfo(2004).napAmAlias,"Tỉnh Tuyền Thủy");
assert.equal(N.yearInfo(2022).napAmAlias,"Kim Bạc Kim");

// Exhaustive calendar transitions, plus independent civil-age reconstruction.
let tetCases=0,monthCases=0,hourCases=0;
for(let y=1976;y<=2100;y++){
 const tet=N.fromLunar(y,1,1,false),prior=new Date(Date.parse(tet)-864e5).toISOString().slice(0,10);
 if(prior>="1976-01-01"){assert.equal(P(prior,tet).nominalAge,2);assert.equal(P(tet,tet).nominalAge,1);assert.equal(P(prior,tet).yearInfo.year,y-1);tetCases++}
 for(const m of N.lunarMonths(y)){const start=N.fromLunar(y,m.month,m.first,m.leap),end=N.fromLunar(y,m.month,m.last,m.leap);assert.equal((Date.parse(end)-Date.parse(start))/864e5,m.last-m.first);if(m.last===m.days)assert.throws(()=>N.fromLunar(y,m.month,m.last+1,m.leap));monthCases++}
}
const hanCan="Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý".split(" "),hanChi="Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi".split(" ");
for(let k=0;k<60;k++){const s=new Date(Date.UTC(2026,0,1)+k*864e5).toISOString().slice(0,10),day=P(s,s).lunar.canChiDay,stem=hanCan.indexOf(day.split(" ")[0]);for(let h=0;h<24;h++){const branch=h===23?0:Math.floor((h+1)/2),expected=hanCan[(stem*2+branch)%10]+" "+hanChi[branch];for(const min of ["00","59"]){assert.equal(P(s,s,String(h).padStart(2,"0")+":"+min).hourCanChi,expected);hourCases++}}}
assert.equal(P("2026-02-03","2026-02-17").solarMonth.chi,"Sửu");assert.equal(P("2026-02-04","2026-02-17").solarMonth.chi,"Dần");assert.equal(P("2026-02-04","2026-02-17").yearInfo.canChi,"Ất Tỵ");
assert.equal(P("1900-01-01","1900-01-01").civilAge.totalDays,0);
assert.equal(P("2100-12-31","2100-12-31").civilAge.nextBirthday,"2101-12-31");
assert.equal(P("1976-01-01","1976-01-01").yearInfo.year,1975);
assert.equal(P("1975-12-31","1976-01-01").lunar,null);
assert.equal(P("2000-02-29","2001-02-28").civilAge.years,0);
assert.equal(P("2000-02-29","2001-03-01").civilAge.years,1);
assert.equal(P("2000-02-29","2100-03-01").civilAge.years,100);
assert.throws(()=>P("2100-02-29","2100-03-01"));
assert.throws(()=>N.fromLunar(2025,6,30,true));
assert.equal(N.fromLunar(2025,6,1,true),"2025-07-25");
let ageCases=0;for(const birth of ["1900-01-31","1950-12-31","1976-01-01","1999-02-28","2000-02-29","2024-01-31","2024-02-29","2026-02-17"]){
 const start=Date.parse(birth),end=Date.UTC(2100,11,31);for(let n=start;n<=end;n+=37*864e5){const ref=new Date(n).toISOString().slice(0,10),x=P(birth,ref).civilAge,[by,bm,bd]=birth.split("-").map(Number),ann=new Date(Date.UTC(by+x.years,bm-1,bd));const target=ann.getUTCMonth()+x.months,monthEnd=new Date(Date.UTC(ann.getUTCFullYear(),target+1,0)).getUTCDate(),m=Date.UTC(ann.getUTCFullYear(),target,Math.min(ann.getUTCDate(),monthEnd));assert.equal(m+x.days*864e5,n);assert(x.months>=0&&x.months<=11&&x.days>=0&&x.days<=31);assert(x.daysToBirthday>0);assert.equal(x.totalDays,(n-start)/864e5);ageCases++}}
console.log("IV-A DEEP AUDIT PASS",JSON.stringify({referencePairs:30,referenceCanChi:60,years:126,tetCases,monthCases,hourCases,ageCases}));