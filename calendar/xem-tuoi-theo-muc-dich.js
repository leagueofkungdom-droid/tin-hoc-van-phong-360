// IV-E: reuse IV-C and IV-D; no new calendar or age formulas.
(g=>{"use strict";
const D=typeof module!=="undefined"?require("./doi-chieu-tuoi.js"):g.DoiChieuTuoi,T=typeof module!=="undefined"?require("./tam-tai-kim-lau-hoang-oc.js"):g.TamTaiKimLau;
const activities={wedding:"2",house:"4",opening:"3"};
function assess({purpose,birth,partner,target,includeTamTai=false}){
if(!Object.hasOwn(activities,purpose))throw RangeError("Chọn mục đích hợp lệ.");
const p=T.calculate(birth,target),rows=[],add=(id,label,flag,value,person="")=>rows.push({id,label,flag,value,person});
const kim=(x,person)=>add("kim-lau","Kim Lâu",x.kimLau.flag,x.kimLau.name+" · tuổi mụ "+x.age,person);
const tam=(x,person)=>add("tam-tai","Tam Tai",x.tamTai.flag,x.tamTai.flag?"Gặp Tam Tai – năm "+x.tamTai.position+"/3":"Không gặp Tam Tai",person);
let second=null,comparison=null;
if(purpose==="wedding"){if(!partner)throw RangeError("Nhập năm sinh của cả hai người.");second=T.calculate(partner,target);comparison=D.compare(birth,partner);kim(p,"Cô dâu");if(includeTamTai){tam(p,"Cô dâu");tam(second,"Người còn lại");}}
if(purpose==="house"){tam(p,"Người xem tuổi");kim(p,"Người xem tuổi");add("hoang-oc","Hoang Ốc",p.hoangOc.flag,p.hoangOc.name);}
if(purpose==="opening"&&includeTamTai)tam(p,"Người xem tuổi");
const summary=!rows.length?"reference-only":rows.some(x=>x.flag===true)?"has-customary-restriction":rows.some(x=>x.flag===null)?"incomplete":"no-listed-restriction";
return {purpose,first:{profile:p.birth,age:p.age},second:second?{profile:second.birth,age:second.age}:null,target:p.target,comparison,rows,summary,activity:activities[purpose],nearMidnight:!!(p.birth.nearMidnight||p.target.nearMidnight||second?.birth.nearMidnight)};
}
function dayLink(result){return "chon-ngay.html?activity="+result.activity+(result.target.solar?"&month="+result.target.solar.slice(0,7):"");}
const api={assess,dayLink};if(typeof module!=="undefined")module.exports=api;else g.XemTuoiMucDich=api;
})(globalThis);