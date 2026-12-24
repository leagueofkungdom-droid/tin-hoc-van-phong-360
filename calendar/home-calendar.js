"use strict";
(()=>{const e=document.getElementById("home-lunar-today");if(!e)return;
let loaded=false;function render(){try{const s=new Date(Date.now()+7*3600000).toISOString().slice(0,10),a=AmLich.solarToLunar(...s.split("-").map(Number));e.textContent="Hôm nay (giờ Việt Nam): "+a.day+"/"+a.month+(a.leap?" nhuận":"")+" âm lịch · "+a.canChiYear}catch{}}
function load(){if(loaded)return;loaded=true;const s=document.createElement("script");s.src="calendar/am-lich.js";s.onload=render;document.head.appendChild(s)}
if("IntersectionObserver" in window){const ob=new IntersectionObserver(entries=>{if(entries.some(x=>x.isIntersecting)){ob.disconnect();load()}},{rootMargin:"200px"});ob.observe(e)}else load();
window.addEventListener("pageshow",()=>{if(window.AmLich)render()});
})();
