(()=>{"use strict";const $=id=>document.getElementById(id),T=window.TamTaiKimLau,D=window.DoiChieuTuoi,F=$("tt-form"),keys=["b","t"],el=(tag,s,cls)=>{const x=document.createElement(tag);if(s!=null)x.textContent=s;if(cls)x.className=cls;return x};
const today=new Date(Date.now()+7*3600000).toISOString().slice(0,10);let yr=2026;try{yr=D.profile({mode:"solar",date:today}).year}catch(e){yr=Math.max(1900,Math.min(2100,Number(today.slice(0,4))))}
$("tt-t-year").defaultValue=String(yr);
function clear(msg="Nhập năm sinh và năm cần xem."){$("tt-result").hidden=true;$("tt-status").textContent=msg;for(const id of ["tt-cards","tt-years"])$(id).replaceChildren();$("tt-profile").textContent="";$("tt-summary").textContent="";$("tt-more").open=false}
function mode(k){const y=$("tt-"+k+"-mode").value==="year";for(const [type,show] of [["year",y],["date",!y]]){$("tt-"+k+"-"+type+"-box").hidden=!show;const n=$("tt-"+k+"-"+type);n.disabled=!show;n.required=show}}
function read(k){const m=$("tt-"+k+"-mode").value;if(m==="year"){const v=$("tt-"+k+"-year").value;if(!/^\d{4}$/.test(v))throw Error("Hãy nhập năm âm gồm 4 chữ số.");return {mode:m,year:Number(v)}}return {mode:m,date:$("tt-"+k+"-date").value}}
keys.forEach(k=>{mode(k);$("tt-"+k+"-mode").addEventListener("change",()=>{mode(k);clear()})});F.addEventListener("input",()=>clear());F.addEventListener("reset",()=>setTimeout(()=>{keys.forEach(mode);clear()},0));
const tt=x=>x.flag?"Gặp Tam Tai – năm thứ "+x.position+"/3":"Không gặp Tam Tai",kl=x=>x.name,ho=x=>x.flag===null?x.name:x.name+" · "+(x.flag?"Cung kiêng theo tục":"Cung thuận theo tục");
function card(title,flag,text,reason){const box=el("article",null,"tt-card"),badge=el("p",text,"tt-mark");badge.dataset.flag=String(flag);box.append(el("h3",title),badge,el("p",reason));return box}
F.addEventListener("submit",e=>{e.preventDefault();clear();try{const b=read("b"),t=read("t"),c=T.calculate(b,t);$("tt-profile").textContent="Năm sinh âm: "+c.birth.year+" – "+c.birth.canChi+"\nNăm xem âm: "+c.target.year+" – "+c.target.canChi+"\nTuổi mụ: "+c.age;
$("tt-cards").append(card("Tam Tai",c.tamTai.flag,tt(c.tamTai),"Nhóm "+c.tamTai.group.join(" – ")+"; gặp Tam Tai các năm "+c.tamTai.branches.join(" – ")+"."),
card("Kim Lâu",c.kimLau.flag,kl(c.kimLau),c.age+" chia 9 dư "+c.kimLau.remainder+"."),
card("Hoang Ốc",c.hoangOc.flag,ho(c.hoangOc),c.hoangOc.index===null?"Không suy rộng ngoài khoảng tuổi đã chọn.":"Cung số "+c.hoangOc.index+"/6."));
$("tt-summary").textContent=(c.allClear===null?"Chưa đủ kết quả cả ba.":c.allClear?"Không vướng cả ba quy ước đang xét.":"Có ít nhất một mục kiêng theo quy ước đang xét.")+" Không phải kết luận bắt buộc nên hay không nên làm việc lớn."+(c.birth.nearMidnight||c.target.nearMidnight?" Mốc sóc sát nửa đêm, cần lưu ý nếu gần Tết.":"");
for(const v of T.overview(b,c.target.year)){const a=el("article",null,"tt-year");a.append(el("h3",v.target.year+" · "+v.target.canChi),el("p","Tuổi mụ "+v.age),el("p",tt(v.tamTai)),el("p",kl(v.kimLau)),el("p",ho(v.hoangOc)));$("tt-years").append(a)}
$("tt-status").textContent="Đã tính cho năm "+c.target.year+" âm lịch.";$("tt-result").hidden=false}catch(err){clear(err.message)}});clear();
})();