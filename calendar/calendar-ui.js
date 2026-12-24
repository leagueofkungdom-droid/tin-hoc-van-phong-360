(function(){
"use strict";
const A=window.AmLich,C=window.CalendarCulture,$=id=>document.getElementById(id),pad=n=>String(n).padStart(2,"0");
const min="1976-01-01",max="2100-12-31",iso=(y,m,d)=>y+"-"+pad(m)+"-"+pad(d);
const parse=s=>s.split("-").map(Number),stamp=s=>Date.parse(s+"T00:00:00Z");
const todayISO=()=>new Date(Date.now()+7*3600000).toISOString().slice(0,10);
const display=s=>s.split("-").reverse().join("/");
const monthLength=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate();
const lunarText=l=>l.day+"/"+l.month+(l.leap?" nhuận":"")+"/"+l.year;
const option=(el,v,label)=>{const o=document.createElement("option");o.value=v;o.textContent=label;el.appendChild(o)};
const clamp=s=>s<min?min:s>max?max:s;
let selected=clamp(todayISO()),year,month;
for(let y=1976;y<=2100;y++)option($("year"),y,y);
for(let m=1;m<=12;m++)option($("month"),m,"Tháng "+m);
for(let y=1975;y<=2100;y++)option($("lunar-year"),y,y);
function lunarOptions(y,selectedMonth,selectedDay){
 const el=$("lunar-month");el.replaceChildren();
 for(const m of A.lunarYear(y))option(el,m.month+":"+Number(m.leap),"Tháng "+m.month+(m.leap?" nhuận":""));
 if(selectedMonth&&Array.from(el.options).some(o=>o.value===selectedMonth))el.value=selectedMonth;
 lunarDays(selectedDay);
}
function lunarDays(day=1){
 const [m,leap]=parseMonth(),x=A.lunarYear(+$("lunar-year").value).find(x=>x.month===m&&x.leap===leap);
 const el=$("lunar-day");el.replaceChildren();for(let d=1;d<=x.days;d++)option(el,d,d);el.value=String(Math.min(day,x.days));
}
function parseMonth(){const [m,l]=$("lunar-month").value.split(":");return [+m,l==="1"]}
const termDescriptions=["Ngày đêm gần bằng nhau","Thanh sáng, dịp tảo mộ","Mưa nuôi ngũ cốc","Bắt đầu mùa hạ","Hạt bắt đầu đầy","Mùa gieo trồng cây có râu","Ngày dài nhất ở Bắc bán cầu","Bắt đầu nóng","Nóng nhiều","Bắt đầu mùa thu","Nóng giảm","Sương trắng","Ngày đêm gần bằng nhau","Sương lạnh","Sương giáng","Bắt đầu mùa đông","Tuyết nhẹ (tên truyền thống)","Tuyết lớn (tên truyền thống)","Đêm dài nhất ở Bắc bán cầu","Rét nhẹ","Rét lớn","Bắt đầu mùa xuân","Mưa xuân","Côn trùng thức giấc (tên truyền thống)"];
function termTime(t){return display(t.local.slice(0,10))+" "+t.local.slice(11,16)+" (xấp xỉ)";}
function renderTerms(){
 const events=A.solarTerms(year),all=[...A.solarTerms(year-1),...events,...A.solarTerms(year+1)];
 const at=selected+"T"+($("hour").value||"12:00")+":00";
 const current=all.filter(t=>t.local<=at).at(-1),next=all.find(t=>t.local>at);
 $("term-current").textContent="Tại "+display(selected)+" "+at.slice(11,16)+": "+current.name+" — "+termDescriptions[current.longitude/15]+".\nBắt đầu: "+termTime(current)+"\nKế tiếp: "+next.name+" — "+termTime(next)+(current.nearMidnight||next.nearMidnight?"\nLưu ý: mốc sát nửa đêm, ngày có thể thay đổi theo mô hình thiên văn.":"");
 const list=$("terms");list.replaceChildren();
 for(const t of events){const li=document.createElement("li");li.textContent=t.name+" · "+termTime(t)+" · "+t.longitude+"°"+(t.central?" · Trung khí":"")+" — "+termDescriptions[t.longitude/15]+(t.nearMidnight?" [sát nửa đêm]":"");list.append(li)}
}
function renderHours(){
 const value=$("hour").value;if(!value){$("hour-result").textContent="Hãy nhập giờ.";return}
 const [h,m]=value.split(":").map(Number),date=parse(selected);
 $("hour-result").textContent=display(selected)+" "+value+": "+A.canChiHour(...date,h,m);
 const list=$("hour-list");list.replaceChildren();
 for(let i=0;i<12;i++){const start=i===0?0:2*i-1,li=document.createElement("li");
 li.textContent=(i===0?"00:00–00:59 và 23:00–23:59":pad(start)+":00–"+pad(start+1)+":59")+" · "+A.canChiHour(...date,start);list.append(li)}
}
function holidaysFor(s,l){return C.observances(...parse(s),l)}
function renderHolidays(){
 const list=$("holiday-list");list.replaceChildren();
 for(let d=1;d<=monthLength(year,month);d++){const s=iso(year,month,d),l=A.solarToLunar(year,month,d);
 for(const name of holidaysFor(s,l)){const li=document.createElement("li");li.append(display(s)+" — ");const a=document.createElement("a");a.href="../articles/"+C.articleId(name)+".html";a.textContent=name;li.append(a);list.append(li)}}
 if(!list.children.length){const li=document.createElement("li");li.textContent="Không có ngày lễ trong danh mục tháng này.";list.append(li)}
}
$("hour").addEventListener("input",()=>{renderHours();renderTerms()});
function choose(s,focus=false){
 if(s<min||s>max)throw new RangeError("Chỉ hỗ trợ từ 01/01/1976 đến 31/12/2100.");
 const l=A.solarToLunar(...parse(s));selected=s;$("ngay-gio-link").href="../ngay-gio-tuoi.html?date="+s;$("truc-link").href="../lich-phap.html?date="+s;[year,month]=parse(s);$("solar").value=s;$("year").value=String(year);$("month").value=String(month);
 $("lunar-year").value=String(l.year);lunarOptions(l.year,l.month+":"+Number(l.leap),l.day);
 $("detail").textContent="Dương lịch: "+display(s)+"\nÂm lịch: "+lunarText(l)+"\nCan Chi ngày: "+l.canChiDay+" · tháng: "+l.canChiMonth+" · năm: "+l.canChiYear;
 const warn=+$("year").value>2050&&A.nearMidnightMonth(s);$("uncertain").hidden=!warn;$("uncertain").textContent=warn?"Lưu ý: Sóc ở ranh giới tháng này dự báo nằm trong 2 phút quanh nửa đêm. Ngày âm có thể thay đổi nếu mô hình thời gian tương lai được cập nhật.":"";
 const holidays=holidaysFor(s,l);if(holidays.length){$("detail").append("\n");for(const name of holidays){const a=document.createElement("a");a.href="../articles/"+C.articleId(name)+".html";a.textContent=name;$("detail").append(a," · ")}}
 render(focus);renderTerms();renderHours();renderHolidays();
}
function render(focus){
 const grid=$("grid");grid.replaceChildren();const first=(new Date(Date.UTC(year,month-1,1)).getUTCDay()+6)%7,days=monthLength(year,month);
 for(let i=0;i<first;i++){const e=document.createElement("span");e.className="blank";e.setAttribute("aria-hidden","true");grid.appendChild(e)}
 for(let d=1;d<=days;d++){
  const s=iso(year,month,d),l=A.solarToLunar(year,month,d),b=document.createElement("button");b.type="button";b.className="day";b.dataset.date=s;b.setAttribute("aria-pressed",String(s===selected));b.setAttribute("aria-label",display(s)+", âm lịch "+lunarText(l));if(s===todayISO())b.setAttribute("aria-current","date");
  const big=document.createElement("strong"),small=document.createElement("small");big.textContent=d;small.textContent=l.day+"/"+l.month+(l.leap?"N":"");b.append(big,small);
  if(l.day===1||l.day===15){const flag=document.createElement("span");flag.className="flag";flag.textContent=l.day===1?"Mùng 1":"Rằm";b.append(flag)}
  const holidays=holidaysFor(s,l),terms=A.solarTerms(year).filter(t=>t.local.startsWith(s));
  if(holidays.length||terms.length){const flag=document.createElement("span");flag.className="flag event-flag";flag.textContent=[holidays.length?"Lễ":"",terms.length?"Tiết":""].filter(Boolean).join(" · ");b.append(flag);b.setAttribute("aria-label",b.getAttribute("aria-label")+", "+[...holidays,...terms.map(t=>t.name)].join(", "))}
  b.addEventListener("click",()=>choose(s,true));grid.append(b);
 }
 $("prev").disabled=year===1976&&month===1;$("next").disabled=year===2100&&month===12;
 if(focus)grid.querySelector('[data-date="'+selected+'"]')?.focus();
}
function go(y,m){if(y<1976||y>2100)return;choose(iso(y,m,Math.min(parse(selected)[2],monthLength(y,m))))}
$("prev").addEventListener("click",()=>go(month===1?year-1:year,month===1?12:month-1));
$("next").addEventListener("click",()=>go(month===12?year+1:year,month===12?1:month+1));
$("year").addEventListener("change",()=>go(+$("year").value,month));$("month").addEventListener("change",()=>go(year,+$("month").value));
$("today").addEventListener("click",()=>choose(clamp(todayISO())));
$("lunar-year").addEventListener("change",()=>lunarOptions(+$("lunar-year").value));$("lunar-month").addEventListener("change",()=>lunarDays());
$("solar-form").addEventListener("submit",e=>{e.preventDefault();try{const s=$("solar").value,l=A.solarToLunar(...parse(s));choose(s);$("solar-result").textContent="Âm lịch: "+lunarText(l)+" · "+l.canChiDay;}catch(err){$("solar-result").textContent=err.message}});
$("lunar-form").addEventListener("submit",e=>{e.preventDefault();try{const [m,leap]=parseMonth(),s=A.lunarToSolar(+$("lunar-year").value,m,+$("lunar-day").value,leap);choose(s);$("lunar-result").textContent="Dương lịch: "+display(s);}catch(err){$("lunar-result").textContent=err.message}});
function countdown(){
 const now=todayISO();if(now<min||now>max){$("tet").textContent="Ngày hiện tại nằm ngoài phạm vi hỗ trợ.";return}
 let y=parse(now)[0],s=A.lunarToSolar(y,1,1);if(s<now){if(y===2100){$("tet").textContent="Tết kế tiếp nằm ngoài phạm vi hỗ trợ.";return}y++;s=A.lunarToSolar(y,1,1)}
 const n=Math.round((stamp(s)-stamp(now))/864e5),l=A.solarToLunar(...parse(s));$("tet").textContent=(n===0?"Hôm nay là Tết!":"Còn "+n+" ngày đến Tết")+" "+l.canChiYear+" ("+display(s)+")";
}
const q=new URLSearchParams(location.search).get("date");if(q&&/^\d{4}-\d{2}-\d{2}$/.test(q)){try{A.solarToLunar(...parse(q));selected=q}catch{}}
choose(selected);countdown();
})();
