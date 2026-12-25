// IV-D: common Vietnamese folk conventions. Not a forecast.
(g=>{"use strict";
const D=typeof module!=="undefined"?require("./doi-chieu-tuoi.js"):g.DoiChieuTuoi;
const chi="Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi".split(" ");
const groups=[[0,4,8],[2,6,10],[1,5,9],[3,7,11]],periods=[[2,3,4],[8,9,10],[11,0,1],[5,6,7]];
const kl={1:"Kim Lâu Thân",3:"Kim Lâu Thê",6:"Kim Lâu Tử",8:"Kim Lâu Lục Súc"};
const ho=["Nhất Cát","Nhì Nghi","Tam Địa Sát","Tứ Tấn Tài","Ngũ Thọ Tử","Lục Hoang Ốc"];
function kimLau(age){if(!Number.isInteger(age)||age<1)throw RangeError("Tuổi mụ không hợp lệ.");const remainder=age%9;return {remainder,flag:Object.hasOwn(kl,remainder),name:kl[remainder]||"Không phạm Kim Lâu"}}
function hoangOc(age){if(!Number.isInteger(age)||age<1)throw RangeError("Tuổi mụ không hợp lệ.");if(age<10||age>99)return {index:null,name:"Ngoài phạm vi tính (10–99 tuổi mụ)",flag:null};const index=(Math.floor(age/10)-1+age%10)%6;return {index:index+1,name:ho[index],flag:[2,4,5].includes(index)}}
function calculate(birth,target){const b=D.profile(birth),t=D.profile(target);if(t.year<b.year||(b.solar&&t.solar&&t.solar<b.solar))throw RangeError("Thời điểm xem không được trước ngày sinh.");const age=t.year-b.year+1,i=groups.findIndex(a=>a.includes(b.chiIndex)),p=periods[i],position=p.indexOf(t.chiIndex)+1;
const tamTai={flag:position>0,position:position||null,group:groups[i].map(k=>chi[k]),branches:p.map(k=>chi[k])};
const kim=kimLau(age),hoang=hoangOc(age);
return {birth:b,target:t,age,tamTai,kimLau:kim,hoangOc:hoang,allClear:hoang.flag===null?null:!tamTai.flag&&!kim.flag&&!hoang.flag};}
function overview(birth,targetYear){D.profile({mode:"year",year:targetYear});const results=[];for(let y=targetYear;y<=Math.min(2100,targetYear+11);y++)results.push(calculate(birth,{mode:"year",year:y}));return results;}
const api={calculate,overview,kimLau,hoangOc};if(typeof module!=="undefined")module.exports=api;else g.TamTaiKimLau=api;
})(globalThis);