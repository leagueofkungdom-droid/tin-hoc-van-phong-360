// IV-F: combine existing year assessment and monthly lookup; no composite fortune score.
(g=>{"use strict";
const D=typeof module!=="undefined"?require("./doi-chieu-tuoi.js"):g.DoiChieuTuoi,M=typeof module!=="undefined"?require("./xem-tuoi-theo-muc-dich.js"):g.XemTuoiMucDich,C=typeof module!=="undefined"?require("./chon-ngay.js"):g.ChonNgay;
const subactivities={wedding:[0,1,2],house:[4],opening:[3]};
function scan(input,month,options={}){
 const base=M.assess(input);
 if(typeof month!=="string"||!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))throw RangeError("Chọn tháng dương lịch.");
 const [y,m]=month.split("-").map(Number),activity=options.activity??Number(base.activity);
 if(!subactivities[base.purpose].includes(activity))throw RangeError("Công việc không phù hợp mục đích.");
 const persons=[{name:base.purpose==="wedding"?"Cô dâu":"Người xem tuổi",profile:base.first.profile}];if(base.second)persons.push({name:"Người còn lại",profile:base.second.profile});
 const against=branch=>persons.filter(p=>D.branchOpposite(p.profile.chi,branch)).map(p=>p.name+" ("+p.profile.chi+")");
 const rows=C.month(y,m,{weekend:!!options.weekend}).map(d=>{
 const state=d.truc.nearMidnight?"U":d.states[activity],tooEarly=persons.some(p=>d.lunar.year<p.profile.year||(p.profile.solar&&d.date<p.profile.solar));
 const year=tooEarly?null:M.assess({...input,target:{mode:"solar",date:d.date}});
 const hours=d.hours.filter(h=>h.group==="Hoàng đạo").map(h=>({...h,opposed:against(h.branch)}));
 return {date:d.date,weekday:d.weekday,lunar:d.lunar,truc:d.truc,dayState:state,opposed:against(d.truc.dayChi),year,hours,tooEarly,otherLunarYear:d.lunar.year!==base.target.year};
 });
 const visible=rows.filter(d=>(!options.onlyYi||d.dayState==="Y")&&(!options.excludeOpposed||!d.opposed.length)&&(!options.onlySelectedYear||!d.otherLunarYear)&&(!options.onlyYearClear||d.year?.summary==="no-listed-restriction"&&!d.year.nearMidnight)&&!d.tooEarly);
 return {activity,month,base,rows,visible};
}
const api={scan};if(typeof module!=="undefined")module.exports=api;else g.TuoiNgay=api;
})(globalThis);