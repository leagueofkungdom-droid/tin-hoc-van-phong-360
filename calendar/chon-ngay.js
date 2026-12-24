// Month-table lookup. Civil dates use existing Vietnamese calendar. No interpolation.
(g=>{"use strict";
const N=typeof module!=="undefined"?require("./ngay-gio-tuoi.js"):g.NgayGioTuoi;
const D=typeof module!=="undefined"?require("./chon-ngay-data.js"):g.ChonNgayData;
const stems="Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý".split(" "),branches="Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi".split(" ");
const cycle=Array.from({length:60},(_,i)=>stems[i%10]+" "+branches[i%12]);
const activities=Object.freeze(["Đính hôn","Ăn hỏi","Cưới gả","Khai trương","Tu tạo, động thổ","Chuyển nhà","Xuất hành"]);
const labels=Object.freeze({Y:"Nên làm theo bảng cổ",K:"Nên kiêng theo bảng cổ",G:"Bảng cổ ghi mọi việc không nên làm",B:"Chưa thống nhất", "-":"Không ghi nên hoặc kiêng",U:"Chưa có dữ liệu"});
function lookupKey(month,canChi){if(!Number.isInteger(month)||month<1||month>12)throw new RangeError("Tháng tiết khí không hợp lệ");const i=cycle.indexOf(canChi);if(i<0)throw new RangeError("Can Chi ngày không hợp lệ");const code=D[month]?.[i];if(code&&!/^[YKGB-]{7}$/.test(code))throw Error("Dữ liệu không hợp lệ");return {month,cycleIndex:i,available:!!code,states:[...(code||"UUUUUUU")]}}
function day(date){const x=N.dayInfo(date),m=(branches.indexOf(x.truc.monthChi)+10)%12+1,k=lookupKey(m,x.lunar.canChiDay);return {...x,...k};}
function month(y,m,{weekend=false}={}){return N.month(y,m,{weekend}).map(x=>{const k=lookupKey((branches.indexOf(x.truc.monthChi)+10)%12+1,x.lunar.canChiDay);return {...x,...k}})}
const api={lookupKey,day,month,activities,labels};if(typeof module!=="undefined")module.exports=api;else g.ChonNgay=api;
})(globalThis);
