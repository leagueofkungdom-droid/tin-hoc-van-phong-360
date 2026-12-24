// Traditional labels: Xie ji bian fang shu, vol. 7, Huang dao hei dao.
// This is a historical classification, not a predictor.
(g=>{"use strict";
const A=typeof module!=="undefined"?require("./am-lich.js"):g.AmLich,T=typeof module!=="undefined"?require("./truc.js"):g.Truc;
const chi="Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi".split(" ");
const names=["Thanh Long","Minh Đường","Thiên Hình","Chu Tước","Kim Quỹ","Bảo Quang","Bạch Hổ","Ngọc Đường","Thiên Lao","Huyền Vũ","Tư Mệnh","Câu Trần"];
const yellow=new Set([0,1,4,5,7,10]),pad=n=>String(n).padStart(2,"0"),iso=(y,m,d)=>y+"-"+pad(m)+"-"+pad(d);
function date(s){if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw new RangeError("Ngày không hợp lệ");const [y,m,d]=s.split("-").map(Number),ms=Date.UTC(y,m-1,d);if(y<1900||y>2100||new Date(ms).toISOString().slice(0,10)!==s)throw new RangeError("Ngày không hợp lệ hoặc ngoài 1900–2100");return {y,m,d,ms}}
function lunar(s){const {y,m,d}=date(s);return A.solarToLunar(y,m,d)}
function age(birth,asof){const b=date(birth),a=date(asof);if(a.ms<b.ms)throw new RangeError("Ngày tính tuổi trước ngày sinh");const years=a.y-b.y-((a.m<b.m||a.m===b.m&&a.d<b.d)?1:0);
let bl=null,al=null;try{bl=lunar(birth);al=lunar(asof)}catch{}
return {years,days:(a.ms-b.ms)/86400000,birthLunar:bl,ageMu:bl&&al?al.year-bl.year+1:null}}
function fromLunar(y,m,d,leap=false){return A.lunarToSolar(y,m,d,leap)}
function label(anchor,branch){const i=(branch-(2*(anchor-2)+24)%12+12)%12;return {name:names[i],group:yellow.has(i)?"Hoàng đạo":"Hắc đạo",index:i}}
function dayInfo(s){const {y,m,d}=date(s),l=lunar(s),truc=T.get(y,m,d),dayChi=chi.indexOf(truc.dayChi),monthChi=chi.indexOf(truc.monthChi);
return {date:s,lunar:l,truc,day:label(monthChi,dayChi),weekday:new Date(Date.UTC(y,m-1,d)).getUTCDay(),hours:chi.map((b,i)=>({branch:b,range:i===0?"00:00–00:59 và 23:00–23:59":pad(2*i-1)+":00–"+pad(2*i)+":59",...label(dayChi,i)}))}}
function month(y,m,filter={}){if(!Number.isInteger(y)||y<1976||y>2100||!Number.isInteger(m)||m<1||m>12)throw new RangeError("Tháng ngoài phạm vi");const out=[];for(let d=1;d<=new Date(Date.UTC(y,m,0)).getUTCDate();d++){const x=dayInfo(iso(y,m,d));if(filter.weekend&&x.weekday!==0&&x.weekday!==6)continue;if(filter.group&&x.day.group!==filter.group)continue;if(filter.truc&&x.truc.name!==filter.truc)continue;out.push(x)}return out}
const api={age,fromLunar,dayInfo,month};if(typeof module!=="undefined")module.exports=api;else g.NgayGioTuoi=api;
})(globalThis);
