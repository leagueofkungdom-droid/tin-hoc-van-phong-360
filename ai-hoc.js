"use strict";
const $=id=>document.getElementById(id);
const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/[^a-z0-9]+/g," ").trim();
const storage="tracuu365-ai-favorites-v1";
let data=[],limit=12,favorites=[],contentEngine=null;
const initialHash=location.hash;let initialAnchorPending=Boolean(initialHash);for(const type of ["pointerdown","touchstart","wheel","keydown"])window.addEventListener(type,()=>{initialAnchorPending=false},{once:true,passive:true});
function revealAnchor(){if(location.hash==="#practice-library")$("practice-library").open=true;}
function settleInitialAnchor(){if(!initialAnchorPending||location.hash!==initialHash)return;initialAnchorPending=false;const target=$(initialHash.slice(1));if(target)requestAnimationFrame(()=>requestAnimationFrame(()=>{if(location.hash===initialHash)target.scrollIntoView({block:"start",behavior:"instant"})}));}
revealAnchor();window.addEventListener("hashchange",()=>{initialAnchorPending=false;revealAnchor();if(location.hash==="#practice-library")requestAnimationFrame(()=>$("practice-library").scrollIntoView({block:"start"}))});
const progressKey="tracuu365-ai-course-v1";
let completed=[];
try{const x=JSON.parse(localStorage.getItem(progressKey)||"[]");if(Array.isArray(x))completed=[...new Set(x.filter(v=>typeof v==="string"))]}catch{}
try{const x=JSON.parse(localStorage.getItem(storage)||"[]");if(Array.isArray(x))favorites=[...new Set(x.filter(v=>typeof v==="string"))]}catch{}
function refreshSaved(){try{const x=JSON.parse(localStorage.getItem(storage)||"[]");if(Array.isArray(x))favorites=[...new Set(x.filter(v=>typeof v==="string"))]}catch{}}function refreshCourse(){try{const x=JSON.parse(localStorage.getItem(progressKey)||"[]");if(Array.isArray(x))completed=[...new Set(x.filter(v=>typeof v==="string"))]}catch{}}function save(id){refreshSaved();favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];try{localStorage.setItem(storage,JSON.stringify(favorites));return true}catch{return false}}
async function copy(text,status){if(!text){status.textContent="Chưa có nội dung để sao chép.";return false}try{await navigator.clipboard.writeText(text);status.textContent="Đã sao chép";return true}catch{status.textContent="Không sao chép tự động được. Hãy chọn và sao chép nội dung thủ công.";return false}}
const presets={work:["","Soạn báo cáo từ ghi chú công việc","Người đọc: đồng nghiệp hoặc lãnh đạo","","Giữ nguyên tên, số liệu, ngày; không thêm dữ kiện.","Báo cáo ngắn, có mục kết quả và đầu việc"],study:["","Giải thích một chủ đề và tạo bài luyện tập","Người mới học","","Giải thích thuật ngữ, không bỏ qua giới hạn.","Bài học, ví dụ, 3 câu hỏi tự kiểm tra"],research:["","Rà soát tài liệu nghiên cứu","Tài liệu đã được phép sử dụng","","Không tự tạo số liệu hoặc tài liệu tham khảo; giữ mục tiêu và phạm vi.","Bảng vị trí, lỗi, căn cứ, đề xuất"],data:["","Kiểm tra chất lượng và tổng hợp dữ liệu","Bảng dữ liệu giả lập hoặc đã được phép","","Không sửa dữ liệu gốc; ghi mẫu số, biến thiếu, công thức.","Bảng trung gian, kết quả và cách kiểm tra"],code:["","Viết hoặc sửa đoạn mã theo yêu cầu","Môi trường và phiên bản: [điền]","","Không nhúng bí mật; không nói đã chạy nếu chưa chạy.","Mã, hướng dẫn chạy, ca kiểm thử và kết quả thực tế"]};
const fields=["role","task","context","inputData","constraints","format"];
$("preset").onchange=()=>{const p=presets[$("preset").value];if(p){fields.forEach((f,i)=>$(f).value=p[i]);$("output").value="";$("buildStatus").textContent="Đã điền mẫu; chỉnh các trường trước khi tạo."}};
$("build").onclick=()=>{const values=fields.map(f=>$(f).value.trim());if(!values[1]){$("output").value="";$("buildStatus").textContent="Hãy nhập nhiệm vụ."; $("task").focus();return}const labels=["Góc nhìn","Nhiệm vụ","Bối cảnh","Dữ liệu đầu vào","Ràng buộc","Định dạng đầu ra"];let parts=values.flatMap((v,i)=>v?[labels[i]+": "+v]:[]);if($("verify").checked)parts.push("Kiểm chứng: Nêu giả định, nguồn có thể kiểm tra và phần chưa xác minh. Không tự bịa dữ kiện; nếu không đủ dữ liệu hoặc công cụ, nói rõ.");$("output").value=parts.join("\n\n");$("buildStatus").textContent="Đã tạo Prompt."};
$("resetBuilder").onclick=()=>{fields.forEach(f=>$(f).value="");$("preset").value="";$("output").value="";$("verify").checked=true;$("buildStatus").textContent="Đã xóa."};
$("copyBuilt").onclick=async()=>{const ok=await copy($("output").value,$("buildStatus"));if(!ok&&$("output").value){$("output").focus();$("output").select()}};
for(const id of [...fields,"verify"])$(id).addEventListener("input",()=>{if($("output").value)$("buildStatus").textContent="Thông tin đã thay đổi. Bấm Tạo Prompt để cập nhật kết quả."});
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
const kindOf=x=>x.category==="Kỹ thuật Prompt"?"Kỹ thuật Prompt":x.type;
const displayKind=x=>x.lesson?"Hướng dẫn thực hành":x.type==="Hỏi đáp"?"Trả lời nhanh":x.type==="Prompt mẫu"?"Prompt mẫu":x.category==="Kỹ thuật Prompt"?"Kỹ thuật ngắn":"Kiến thức ngắn";
function renderCourse(){const items=data.filter(x=>x.lesson).sort((a,b)=>a.lesson.order-b.lesson.order),container=$("courseModules");container.replaceChildren();const done=items.filter(x=>completed.includes(x.id)).length;$("courseProgress").max=items.length||1;$("courseProgress").value=done;$("courseStatus").textContent=done+"/"+items.length+" bài đã tự học";const next=items.find(x=>!completed.includes(x.id))||items[0];if(next){$("continueCourse").href="ai-bai/"+encodeURIComponent(next.id)+".html";$("continueCourse").textContent=done===items.length?"Ôn lại khóa học":done?"Tiếp tục học":"Bắt đầu bài 1"}for(const module of new Set(items.map(x=>x.lesson.module))){const box=el("section",undefined,"course-module");box.append(el("h3",module));const list=el("ol");for(const x of items.filter(x=>x.lesson.module===module)){const li=el("li"),a=el("a",x.lesson.order+". "+x.lesson.title);a.href="ai-bai/"+encodeURIComponent(x.id)+".html";li.append(a,el("span",(completed.includes(x.id)?"Đã học · ":"")+x.lesson.minutes+" phút","small"));list.append(li)}box.append(list);container.append(box)}}
function render(){
  const phrase=norm($("q").value),q=phrase.split(" ").filter(Boolean),group=$("group").value,kind=$("kind").value,searching=q.length>0,saved=$("favorites").checked;
  document.querySelectorAll(".library-mode").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.kind===kind)));$("faqSuggestions").hidden=Boolean(kind&&kind!=="Hỏi đáp");
  const box=$("results");box.replaceChildren();
  if(!searching&&!group&&!kind&&!saved){$("status").textContent="Nhập từ khóa để tra cứu 550 nội dung.";box.append(el("p","Học theo giáo trình ở trên, hoặc tìm câu hỏi, chủ đề và Prompt mẫu khi cần.","lookup-empty"));$("more").hidden=true;return}
  // FAQs are hidden without search except for explicitly saved items.
  if(!searching&&kind==="Hỏi đáp"&&!saved){$("status").textContent="Nhập từ khóa để tìm câu trả lời nhanh.";box.append(el("p","Ví dụ: AI trả lời sai, không đọc được file, sai công thức Excel.","lookup-empty"));$("more").hidden=true;return}
  let rows=data.filter(x=>{
    if(!searching&&x.type==="Hỏi đáp"&&!saved)return false;
    if(!searching&&!kind&&!saved&&x.type!=="Bài học")return false;
    if(group&&x.category!==group||kind&&kindOf(x)!==kind||saved&&!favorites.includes(x.id))return false;
    return true;
  });
  const snippets=new Map();if(searching&&contentEngine){const byId=new Map(rows.map(x=>[x.id,x]));const ranked=contentEngine.search($("q").value,"ai",new Set(byId.keys()));rows=ranked.map(r=>byId.get(r.x.id));for(const r of ranked)if(r.snippet)snippets.set(r.x.id,r.snippet);}else if(searching){rows=rows.filter(x=>q.every(w=>norm([x.title,x.lesson?.title,x.category,x.summary,x.prompt,x.explanation,x.example,x.note].join(" ")).includes(w)));}
  else if(!saved&&kind!=="Prompt mẫu"){rows.sort((a,b)=>(a.lesson?.order??10000)-(b.lesson?.order??10000));}
  $("status").textContent=rows.length+" bài phù hợp"+(group||kind||saved?" với bộ lọc":"")+" · Hiển thị "+Math.min(limit,rows.length)+"/"+rows.length;
  for(const x of rows.slice(0,limit)){
    const card=el("article",undefined,"card");card.dataset.id=x.id;card.dataset.kind=kindOf(x);
    const title=el("h3"),a=el("a",x.lesson?.title||x.title);a.href="ai-bai/"+encodeURIComponent(x.id)+".html";title.append(a);
    const controls=el("div",undefined,"actions"),open=el("a",x.lesson?"Đọc hướng dẫn":x.type==="Hỏi đáp"?"Xem cách xử lý":x.type==="Prompt mẫu"?"Xem mẫu":"Đọc hướng dẫn","card-link");open.href=a.href;
    const fav=el("button",favorites.includes(x.id)?"♥ Đã lưu":"♡ Lưu");fav.setAttribute("aria-pressed",String(favorites.includes(x.id)));fav.onclick=()=>{const ok=save(x.id);render();if(!ok)$("status").textContent+=" · Không lưu được trên thiết bị."};controls.append(open);
    if(x.type==="Prompt mẫu"){const cp=el("button","Sao chép mẫu"),status=el("span","","small");status.setAttribute("role","status");cp.onclick=()=>copy(x.prompt,status);controls.append(cp,status);}
    controls.append(fav);card.append(el("div",displayKind(x)+" · "+x.category,"tag"),title,el("p",x.type==="Hỏi đáp"?x.explanation:x.summary),controls);if(snippets.has(x.id)){const excerpt=el("p","Trong bài: "+snippets.get(x.id),"small");card.insertBefore(excerpt,controls)}box.append(card);
  }
  if(!rows.length)box.append(el("p",saved&&!searching?"Không có bài đã lưu phù hợp với bộ lọc.":"Không tìm thấy bài phù hợp. Thử từ khóa ngắn hơn hoặc xóa bộ lọc.","lookup-empty"));
  $("more").hidden=rows.length<=limit;
}
function resetList(){limit=12;render()}
for(const id of ["group","kind","favorites"])$(id).addEventListener("change",()=>{resetList();if(id==="kind"&&$("kind").value==="Hỏi đáp"&&!norm($("q").value))$("q").focus()});$("q").addEventListener("input",resetList);$("clear").onclick=()=>{$("group").value=$("kind").value=$("q").value="";$("favorites").checked=false;resetList()};$("more").onclick=()=>{limit+=12;render()};
document.querySelectorAll("[data-group]").forEach(a=>a.onclick=()=>{$("group").value=a.dataset.group; $("kind").value=$("q").value="";$("favorites").checked=false;resetList()});
document.querySelectorAll("[data-kind]").forEach(a=>a.onclick=()=>{$("kind").value=a.dataset.kind;$("group").value=$("q").value="";$("favorites").checked=false;resetList();if(a.dataset.kind==="Hỏi đáp")requestAnimationFrame(()=>$("q").focus({preventScroll:true}))});
document.querySelectorAll("[data-faq-query]").forEach(b=>b.onclick=()=>{$("kind").value="Hỏi đáp";$("group").value="";$("favorites").checked=false;$("q").value=b.dataset.faqQuery;resetList()});
window.addEventListener("storage",e=>{if(e.key===storage||e.key===null){refreshSaved();if(data.length)render()}if(e.key===progressKey||e.key===null){refreshCourse();if(data.length)renderCourse()}});window.addEventListener("pageshow",()=>{refreshSaved();refreshCourse();if(data.length){renderCourse();render()}});
fetch("data/ai-guides.json").then(r=>{if(!r.ok)throw Error("data");return r.json()}).then(rows=>{if(!Array.isArray(rows))throw Error("data");data=rows;if(window.TraCuuSearch)contentEngine=TraCuuSearch.create(data.map(x=>({id:x.id,domain:'ai',category:x.category,title:x.title,summary:x.summary,keywords:x.type+' '+(x.lesson?.title||'')+' '+x.prompt})),{items:data.map(x=>({id:x.id,passages:TraCuuSearch.aiPassages(x)})),extra:[]});for(const group of new Set(data.map(x=>x.category))){const opt=el("option",group);opt.value=group;$("group").append(opt)}renderCourse();render();settleInitialAnchor()}).catch(()=>{$("status").textContent="Không tải được thư viện. Hãy tải lại trang.";settleInitialAnchor()});