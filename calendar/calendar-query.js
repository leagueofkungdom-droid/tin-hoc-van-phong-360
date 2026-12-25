// Recognize construction-year questions and reuse IV-E.
(g=>{"use strict";
const node=typeof module!=="undefined",D=node?require("./doi-chieu-tuoi.js"):g.DoiChieuTuoi,M=node?require("./xem-tuoi-theo-muc-dich.js"):g.XemTuoiMucDich;
const norm=s=>String(s??"").toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/đ/g,"d").replace(/[^a-z0-9]+/g," ").trim();
const house=/(?:^| )(?:lam nha|xay nha|xay dung nha|dong tho|cat nha)(?: |$)/;
function parse(raw){const s=norm(raw);if(!house.test(s))return null;
const years=[...s.matchAll(/\b\d{4}\b/g)].map(m=>({v:Number(m[0]),pos:m.index}));
const mark=s.match(/\b(?:sinh(?: nam)?|tuoi) (\d{4})\b/),first=s.match(/^(?:nam )?(\d{4})\s+(?:lam nha|xay nha|xay dung nha|dong tho|cat nha)\b/);
const date=String(raw).normalize("NFD").replace(/\p{M}/gu,"").replace(/đ/g,"d").toLowerCase().match(/\bsinh(?: ngay)?\s+(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})\b/);
if(!(mark||first||date||/\b(?:nam nao|nam tot|nam dep|sinh|nam nay|nam sau)\b/.test(s)))return null;
let b,at=-1;
if(date){const [,d,m,y]=date;b={mode:"solar",date:y+"-"+m.padStart(2,"0")+"-"+d.padStart(2,"0")};at=years.findIndex(x=>x.v===Number(y));}
else if(mark||first){const m=mark||first;b={mode:"year",year:Number(m[1])};at=years.findIndex(x=>x.pos===m.index+m[0].indexOf(m[1]));}
else return {error:"Bạn hãy nhập năm sinh cụ thể, ví dụ: Sinh năm 1986 làm nhà năm nào. Nếu sinh sát Tết, nhập ngày sinh đầy đủ."};
const other=years.filter((_,i)=>i!==at).map(x=>x.v);
if(other.length>2)return {error:"Hãy nhập một năm cần xem hoặc khoảng từ năm này đến năm khác."};
if(other.length===2&&!/\b(?:tu|den|toi|giai doan|khoang)\b/.test(s)&&!/\d{4}\s*[-–—]\s*\d{4}/.test(raw))return {error:"Hãy ghi rõ khoảng năm, ví dụ từ 2027 đến 2035."};
return {birth:b,start:other[0]??null,end:other[1]??other[0]??null,relative:other.length?null:/\bnam (?:sau|toi)\b/.test(s)?"next":/\bnam nay\b/.test(s)?"current":null};
}
function answer(raw,currentYear){const p=parse(raw);if(!p||p.error)return p;try{const profile=D.profile(p.birth);if(!Number.isInteger(currentYear))currentYear=D.profile({mode:"solar",date:new Date(Date.now()+7*3600000).toISOString().slice(0,10)}).year;
const start=p.start??(p.relative==="next"?currentYear+1:currentYear),end=p.end??(p.relative?start:Math.min(2100,start+9));if(start<profile.year||start<1900||end>2100||end<start||end-start>29)throw RangeError("Chọn khoảng năm âm hợp lệ, không trước năm sinh, tối đa 30 năm trong 1900–2100.");
const results=Array.from({length:end-start+1},(_,i)=>M.assess({purpose:"house",birth:p.birth,target:{mode:"year",year:start+i}}));
return {profile,birth:p.birth,start,end,defaultRange:p.start===null&&!p.relative,results,clear:results.filter(x=>x.summary==="no-listed-restriction"&&!x.nearMidnight).map(x=>x.target.year)};
}catch(e){return {error:e.message}}}
const api={parse,answer};if(node)module.exports=api;else g.CalendarQuery=api;
})(globalThis);