(g=>{"use strict";
// Dates of annual observances, not an official leave/compensatory holiday schedule.
// A leap lunar month does not duplicate an observance in this convention.
const solar={"1/1":"Tết Dương lịch","30/4":"Ngày 30/4","1/5":"Quốc tế Lao động","2/9":"Quốc khánh","22/12":"Ngày thành lập Quân đội nhân dân Việt Nam"};
const lunar={"1/1":"Tết Nguyên đán (mùng 1)","2/1":"Tết Nguyên đán (mùng 2)","3/1":"Tết Nguyên đán (mùng 3)","15/1":"Rằm tháng Giêng","10/3":"Giỗ Tổ Hùng Vương","5/5":"Tết Đoan ngọ","15/7":"Vu Lan","15/8":"Tết Trung thu","23/12":"Tết ông Công, ông Táo"};
function observances(y,m,d,l){
 const out=[];if(solar[d+"/"+m])out.push(solar[d+"/"+m]);
 if(!l.leap&&lunar[l.day+"/"+l.month])out.push(lunar[l.day+"/"+l.month]);
 return out;
}
const api={observances};if(typeof module!=="undefined")module.exports=api;else g.CalendarCulture=api;
})(globalThis);
