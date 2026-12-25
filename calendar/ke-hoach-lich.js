// V-F/G: compose existing year and day modules; no additional fortune rules.
(g=>{"use strict";
const node=typeof module!=="undefined",M=node?require("./xem-tuoi-theo-muc-dich.js"):g.XemTuoiMucDich,F=node?require("./tuoi-ngay.js"):g.TuoiNgay;
function years(input,start,end){if(!Number.isInteger(start)||!Number.isInteger(end)||start<1900||end>2100||end<start||end-start>29)throw RangeError("Chọn khoảng tối đa 30 năm âm trong 1900–2100.");return Array.from({length:end-start+1},(_,i)=>M.assess({...input,target:{mode:"year",year:start+i}}));}
function yearDays(input,options={}){const base=M.assess(input),year=base.target.year;if(year<1976||year>2100)throw RangeError("Tra cả năm âm trong phạm vi lịch 1976–2100.");const rows=[],visible=[];for(let i=0;i<14;i++){const y=year+Math.floor(i/12),m=i%12+1;if(y>2100)break;const a=F.scan(input,y+"-"+String(m).padStart(2,"0"),{...options,onlySelectedYear:true});rows.push(...a.rows.filter(d=>!d.otherLunarYear));visible.push(...a.visible);}return {year,base,rows,visible,partial:year===2100};}
const api={years,yearDays};if(node)module.exports=api;else g.KeHoachLich=api;
})(globalThis);