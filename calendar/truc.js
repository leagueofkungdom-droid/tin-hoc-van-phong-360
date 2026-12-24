// Original implementation of the named-day convention, not a predictor.
// Source: Qin ding Xie ji bian fang shu, vol. 4, Jian chu shi er shen.
// Civil day of the opening solar term (UTC+7) is assigned to the new month.
(g=>{"use strict";
const A=typeof module!=="undefined"?require("./am-lich.js"):g.AmLich;
const CHI="Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi".split(" ");
const LABELS=Object.freeze([["Kiến","建","Dựng lập, khởi đầu"],["Trừ","除","Loại bỏ, dọn bỏ"],["Mãn","滿","Đầy"],["Bình","平","Bằng, cân bằng"],["Định","定","Ổn định"],["Chấp","執","Nắm giữ, duy trì"],["Phá","破","Phá vỡ"],["Nguy","危","Chênh vênh, nguy"],["Thành","成","Hoàn thành"],["Thu","收","Thu về, thu nhận"],["Khai","開","Mở"],["Bế","閉","Đóng"]].map(Object.freeze));
function get(y,m,d){
 const l=A.solarToLunar(y,m,d),date=[y,String(m).padStart(2,"0"),String(d).padStart(2,"0")].join("-");
 const terms=[...A.solarTerms(y-1),...A.solarTerms(y)].filter(t=>!t.central);
 const opening=terms.filter(t=>t.local.slice(0,10)<=date).at(-1);
 if(!opening)throw Error("Thiếu mốc mở tháng");
 const monthIndex=(Math.floor((opening.longitude-315+360)%360/30)+2)%12;
 const dayIndex=CHI.indexOf(l.canChiDay.split(" ").at(-1));
 const index=(dayIndex-monthIndex+12)%12;
 return Object.freeze({index,name:LABELS[index][0],han:LABELS[index][1],meaning:LABELS[index][2],dayChi:CHI[dayIndex],monthChi:CHI[monthIndex],opening:opening.name,openingDate:opening.local.slice(0,10),nearMidnight:opening.nearMidnight});
}
const api={get,labels:LABELS};if(typeof module!=="undefined")module.exports=api;else g.Truc=api;
})(globalThis);
