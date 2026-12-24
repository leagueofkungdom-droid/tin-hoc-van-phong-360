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
let bl=birth>="1976-01-01"?lunar(birth):null,al=asof>="1976-01-01"?lunar(asof):null;
return {years,days:(a.ms-b.ms)/86400000,birthLunar:bl,ageMu:bl&&al?al.year-bl.year+1:null}}
function fromLunar(y,m,d,leap=false){return A.lunarToSolar(y,m,d,leap)}
function label(anchor,branch){const i=(branch-(2*(anchor-2)+24)%12+12)%12;return {name:names[i],group:yellow.has(i)?"Hoàng đạo":"Hắc đạo",index:i}}
function dayInfo(s){const {y,m,d}=date(s),l=lunar(s),truc=T.get(y,m,d),dayChi=chi.indexOf(truc.dayChi),monthChi=chi.indexOf(truc.monthChi);
return {date:s,lunar:l,truc,day:label(monthChi,dayChi),weekday:new Date(Date.UTC(y,m-1,d)).getUTCDay(),hours:chi.map((b,i)=>({branch:b,range:i===0?"00:00–00:59 và 23:00–23:59":pad(2*i-1)+":00–"+pad(2*i)+":59",...label(dayChi,i)}))}}
function month(y,m,filter={}){if(!Number.isInteger(y)||y<1976||y>2100||!Number.isInteger(m)||m<1||m>12)throw new RangeError("Tháng ngoài phạm vi");const out=[];for(let d=1;d<=new Date(Date.UTC(y,m,0)).getUTCDate();d++){const x=dayInfo(iso(y,m,d));if(filter.weekend&&x.weekday!==0&&x.weekday!==6)continue;if(filter.group&&x.day.group!==filter.group)continue;if(filter.truc&&x.truc.name!==filter.truc)continue;out.push(x)}return out}
// IV-A: stable birth profile for later calendar and age comparisons.
const DAY=864e5, MIN="1976-01-01",MAX="2100-12-31";
const can="Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý".split(" ");
const animals="Chuột Trâu Hổ Mèo Rồng Rắn Ngựa Dê Khỉ Gà Chó Lợn".split(" ");
const canElements="Mộc Mộc Hỏa Hỏa Thổ Thổ Kim Kim Thủy Thủy".split(" ");
const chiElements="Thủy Thổ Mộc Mộc Thổ Hỏa Hỏa Thổ Kim Kim Thổ Thủy".split(" ");
const nap=Object.freeze("Hải Trung Kim|Lư Trung Hỏa|Đại Lâm Mộc|Lộ Bàng Thổ|Kiếm Phong Kim|Sơn Đầu Hỏa|Giản Hạ Thủy|Thành Đầu Thổ|Bạch Lạp Kim|Dương Liễu Mộc|Tuyền Trung Thủy|Ốc Thượng Thổ|Tích Lịch Hỏa|Tùng Bách Mộc|Trường Lưu Thủy|Sa Trung Kim|Sơn Hạ Hỏa|Bình Địa Mộc|Bích Thượng Thổ|Kim Bạch Kim|Phú Đăng Hỏa|Thiên Hà Thủy|Đại Trạch Thổ|Thoa Xuyến Kim|Tang Đố Mộc|Đại Khê Thủy|Sa Trung Thổ|Thiên Thượng Hỏa|Thạch Lựu Mộc|Đại Hải Thủy".split("|"));
// Names in the cited Tam mệnh thông hội transcription, in cycle order.
const napHan=Object.freeze("海中金|爐中火|大林木|路旁土|劍鋒金|山頭火|澗下水|城頭土|白蠟金|楊柳木|井泉水|屋上土|霹靂火|松柏木|長流水|砂中金|山下火|平地木|壁上土|金泊金|覆燈火|天河水|大驛土|釵釧金|桑柘木|大溪水|砂中土|天上火|石榴木|大海水".split("|"));
const napAliases=Object.freeze({1:"Lô Trung Hỏa",10:"Tỉnh Tuyền Thủy",19:"Kim Bạc Kim",20:"Phúc Đăng Hỏa",22:"Đại Dịch Thổ"});
const mod=(n,m)=>(n%m+m)%m;
function yearInfo(y){
 if(!Number.isInteger(y)||y<1975||y>2100)throw RangeError("Năm âm ngoài phạm vi.");
 const cycleIndex=mod(y-1984,60),canIndex=cycleIndex%10,chiIndex=cycleIndex%12,napAm=nap[Math.floor(cycleIndex/2)];
 return {year:y,cycleIndex,canIndex,chiIndex,can:can[canIndex],chi:chi[chiIndex],canChi:can[canIndex]+" "+chi[chiIndex],animal:animals[chiIndex],yinYang:cycleIndex%2?"Âm":"Dương",canElement:canElements[canIndex],chiElement:chiElements[chiIndex],napAm,napAmIndex:Math.floor(cycleIndex/2),napAmHan:napHan[Math.floor(cycleIndex/2)],napAmAlias:napAliases[Math.floor(cycleIndex/2)]??null,napAmElement:napAm.split(" ").at(-1)};
}
function lunarMonths(y){
 if(!Number.isInteger(y)||y<1975||y>2100)throw RangeError("Năm âm ngoài phạm vi.");
 return A.lunarYear(y).map(x=>({month:x.month,leap:x.leap,days:x.days,first:Math.max(1,1+(Date.parse(MIN)-Date.parse(A.civil(x.start)))/DAY),last:Math.min(x.days,1+(Date.parse(MAX)-Date.parse(A.civil(x.start)))/DAY)})).filter(x=>x.first<=x.last);
}
function normalize(input){
 if(!input||typeof input!=="object")throw TypeError("Thiếu ngày sinh.");
 if(input.calendar==="solar"){date(input.date);return input.date}
 if(input.calendar==="lunar"){if(typeof input.leap!=="boolean")throw RangeError("Phải chọn tháng thường hoặc nhuận.");return fromLunar(input.year,input.month,input.day,input.leap)}
 throw RangeError("Chọn âm lịch hoặc dương lịch.");
}
// Keep existing March 1 anniversary for Feb 29 in non-leap years.
function anniversary(b,y){return new Date(Date.UTC(y,b.m-1,b.d)).toISOString().slice(0,10)}
function addMonths(s,n){const [y,m,d]=s.split("-").map(Number),k=y*12+m-1+n,Y=Math.floor(k/12),M=mod(k,12)+1;return iso(Y,M,Math.min(d,new Date(Date.UTC(Y,M,0)).getUTCDate()))}
function birthProfile(input,asOf){
 const solar=normalize(input),a=age(solar,asOf),b=date(solar),ref=date(asOf),time=input.time??null;
 if(time!==null&&(typeof time!=="string"||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)))throw RangeError("Giờ sinh không hợp lệ.");
 const anchor=anniversary(b,b.y+a.years),next=anniversary(b,b.y+a.years+1),an=date(anchor);
 let months=Math.min(11,(ref.y-an.y)*12+ref.m-an.m);if(addMonths(anchor,months)>asOf)months--;
 const civilAge={years:a.years,months,days:(ref.ms-Date.parse(addMonths(anchor,months)))/DAY,totalDays:a.days,nextBirthday:next,daysToBirthday:(Date.parse(next)-ref.ms)/DAY,birthdayToday:anchor===asOf};
 const result={schemaVersion:1,timezone:"UTC+07:00",conventions:{yearBoundary:"lunar-new-year",dayBoundary:"00:00",solarMonthBoundary:"civil-opening-day",leapBirthday:"march-1",nominalAge:"lunar-year-difference-plus-one"},solar,asOf,time,civilAge,lunar:a.birthLunar,nominalAge:a.ageMu,yearInfo:null,hourCanChi:null,solarMonth:null,warnings:[]};
 const today=new Date(Date.now()+7*3600000).toISOString().slice(0,10);
 if(solar>today||asOf>today)result.warnings.push("Ngày tương lai: đây là phép tính giả định; thông tin âm lịch và tiết khí (nếu có) là dự báo.");
 if(!a.birthLunar){result.warnings.push("Chưa hỗ trợ lịch âm Việt Nam trước 01/01/1976; chỉ có tuổi dương.");return result}
 const l=a.birthLunar,t=T.get(b.y,b.m,b.d);
 result.yearInfo=yearInfo(l.year);if(result.yearInfo.canChi!==l.canChiYear)throw Error("Can Chi năm không nhất quán.");
 result.solarMonth={chi:t.monthChi,opening:t.opening,openingDate:t.openingDate,convention:"civil-opening-day"};
 if(time!==null)result.hourCanChi=A.canChiHour(b.y,b.m,b.d,...time.split(":").map(Number));
 if(A.nearMidnightMonth(solar)||A.nearMidnightMonth(asOf))result.warnings.push("Mốc sóc sát nửa đêm theo mô hình; cần đối chiếu lịch khi sát ranh giới.");
 const nextDay=new Date(b.ms+DAY).toISOString().slice(0,10);
 const nextOpening=A.solarTerms(b.y).some(x=>!x.central&&x.nearMidnight&&x.local.slice(0,10)===nextDay);
 if(t.nearMidnight||nextOpening)result.warnings.push("Mốc mở tháng tiết khí sát nửa đêm; chi tháng có thể thay đổi khi mô hình cập nhật.");
 return result;
}
const api={age,fromLunar,dayInfo,month,birthProfile,normalize,lunarMonths,yearInfo};if(typeof module!=="undefined")module.exports=api;else g.NgayGioTuoi=api;
})(globalThis);
