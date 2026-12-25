(()=>{"use strict";
const $=id=>document.getElementById(id),N=window.ChonNgay;
const today=new Date(Date.now()+7*3600000).toISOString().slice(0,10);
const initial=today<"1976-01-01"?"1976-01":today>"2100-12-31"?"2100-12":today.slice(0,7);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
N.activities.forEach((n,i)=>{const o=el("option",n);o.value=String(i);$("cn-activity").append(o)});
const q=new URLSearchParams(location.search),qa=q.get("activity"),qm=q.get("month");$("cn-activity").value=/^[0-6]$/.test(qa??"")?qa:"2";$("cn-month").value=qm&&/^\d{4}-(0[1-9]|1[0-2])$/.test(qm)&&qm>="1976-01"&&qm<="2100-12"?qm:initial;
const display=s=>s.split("-").reverse().join("/");
function render(){const list=$("cn-days");list.replaceChildren();try{
 const value=$("cn-month").value;if(!/^\d{4}-\d{2}$/.test(value))throw Error("Hãy chọn tháng dương lịch.");
 const [y,m]=value.split("-").map(Number),i=Number($("cn-activity").value),filter=$("cn-status").value;
 const rows=N.month(y,m,{weekend:$("cn-weekend").checked});const counts={Y:0,K:0,G:0,B:0,"-":0,U:0};
 const state=x=>x.truc.nearMidnight?"U":x.states[i];for(const x of rows)counts[state(x)]++;
 const visible=rows.filter(x=>filter==="all"||filter==="Y"&&state(x)==="Y"||filter==="K"&&["K","G"].includes(state(x)));
 $("cn-result").textContent=rows.length+" ngày · "+counts.Y+" ghi nên làm · "+(counts.K+counts.G)+" ghi nên kiêng · "+(counts.B+counts["-"]+counts.U)+" chưa có kết luận. Đang hiển thị "+visible.length+" ngày.";
 if(!visible.length){list.append(el("p","Không có ngày khớp bộ lọc. Hãy xem tất cả ngày hoặc đổi tháng."));return}
 for(const x of visible){const k=state(x),card=el("article",null,"cn-card"),title=el("h3",display(x.date)+" · "+["Chủ nhật","Thứ hai","Thứ ba","Thứ tư","Thứ năm","Thứ sáu","Thứ bảy"][x.weekday]);card.append(title,el("p",x.lunar.day+"/"+x.lunar.month+(x.lunar.leap?" nhuận":"")+" âm · "+x.lunar.canChiDay+" · Trực "+x.truc.name,"cn-meta"),el("p",N.labels[k],"cn-badge cn-"+(k==="-"?"neutral":k)));
 if(x.truc.nearMidnight)card.append(el("p","Sát ranh giới tiết khí; tạm không kết luận.","note"));
 const details=el("details"),summary=el("summary","Xem giờ hoàng đạo (chung)");details.append(summary);const hours=el("ul");for(const h of x.hours.filter(h=>h.group==="Hoàng đạo"))hours.append(el("li",h.branch+" · "+h.range));details.append(hours,el("p","Nhãn giờ chung, không phải giờ riêng cho công việc.","note"));card.append(details);
 const link=el("a","Tra ngày giờ chi tiết →");link.href="ngay-gio-tuoi.html?date="+x.date+"#tra-ngay";card.append(link);list.append(card)}
 }catch(e){$("cn-result").textContent=e.message;}}
$("cn-form").addEventListener("submit",e=>{e.preventDefault();render()});$("cn-form").addEventListener("change",render);render();
})();
