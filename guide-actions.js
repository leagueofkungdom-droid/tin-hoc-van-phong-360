"use strict";
(()=>{const gid=document.querySelector("[data-guide-id]")?.dataset.guideId,save=document.getElementById("saveGuide"),copy=document.getElementById("copyKey"),storageKey="thvp360-favorites-v3";
function read(){try{const a=JSON.parse(localStorage.getItem(storageKey)||"[]");return Array.isArray(a)?a:[]}catch{return []}}
function paint(){const on=read().includes(gid);save.textContent=on?"♥ Đã lưu":"♡ Lưu yêu thích";save.setAttribute("aria-pressed",String(on))}
if(gid&&save){save.hidden=false;paint();save.onclick=()=>{const a=read();try{localStorage.setItem(storageKey,JSON.stringify(a.includes(gid)?a.filter(x=>x!==gid):[...a,gid]));paint()}catch{save.textContent="Không thể lưu trên trình duyệt này"}}}
if(copy){copy.hidden=false;copy.onclick=async()=>{try{await navigator.clipboard.writeText(document.getElementById("guideKey").textContent);copy.textContent="Đã sao chép"}catch{copy.textContent="Hãy chọn và sao chép thủ công"}}}
})();
