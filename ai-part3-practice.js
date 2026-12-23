"use strict";
(()=>{const btn=document.getElementById("checkJsonTrial");if(!btn)return;
const expected=[{task:"In tài liệu",owner:"An",done:false,quantity:10},{task:"Đặt phòng",owner:null,done:null,quantity:null}];
const status=document.getElementById("jsonTrialStatus");
btn.onclick=()=>{const t=document.getElementById("jsonTrial").value.trim();if(!t||t.length>20000){status.textContent="Nhập kết quả mẫu nhỏ.";return}let x;try{x=JSON.parse(t)}catch{status.textContent="Chưa đạt: JSON không hợp lệ.";return}
if(!Array.isArray(x)||x.length!==2){status.textContent="Chưa đạt: cần mảng đúng 2 dòng.";return}
const errors=[];for(let i=0;i<2;i++){const r=x[i],e=expected[i];if(!r||typeof r!=="object"||Array.isArray(r)){errors.push("Dòng "+(i+1)+" không phải đối tượng");continue}if(Object.keys(r).length!==4||!Object.keys(e).every(k=>Object.prototype.hasOwnProperty.call(r,k)))errors.push("Dòng "+(i+1)+" thiếu/thừa trường");for(const k of Object.keys(e)){if(r[k]!==e[k])errors.push("Dòng "+(i+1)+", trường "+k+" chưa khớp")}}
status.textContent=errors.length?"JSON hợp lệ nhưng chưa đạt: "+errors.join("; ")+".":"Đạt: JSON đúng 2 dòng, 4 trường và giá trị mẫu."};})();
