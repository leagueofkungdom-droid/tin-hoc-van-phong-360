"use strict";
(()=>{const media=matchMedia("(prefers-reduced-motion: reduce)"),q=document.getElementById("query");let timers=[];
function stop(){timers.forEach(clearTimeout);timers=[]}
if(q){const examples=["Ví dụ: Ghép nhiều file PDF","Ví dụ: Viết Prompt cho AI"];const original=q.getAttribute("placeholder");
 const cancel=()=>{stop();if(q.value||document.activeElement===q)q.placeholder=original};
 if(!media.matches&&!q.value&&!location.search&&!location.hash){
  examples.forEach((value,i)=>timers.push(setTimeout(()=>{if(!media.matches&&!document.hidden&&!q.value&&document.activeElement!==q)q.placeholder=value},(i+1)*3500)));
 }
 for(const event of ["focus","input","pointerdown","compositionstart"])q.addEventListener(event,cancel,{once:false});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});window.addEventListener("pagehide",stop);
}
const demo=document.querySelector(".ai-mini-demo"),replay=document.getElementById("replayDemo");if(demo&&replay)replay.addEventListener("click",()=>{if(media.matches)return;demo.classList.remove("replay");void demo.offsetWidth;demo.classList.add("replay")});
const reduced=()=>{if(media.matches){stop();demo?.classList.remove("replay")}};if(media.addEventListener)media.addEventListener("change",reduced);else if(media.addListener)media.addListener(reduced);
})();