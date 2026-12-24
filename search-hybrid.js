/* Tra Cuu 365: local hybrid search; no external model or network requests. */
(function(root){
"use strict";
const norm=s=>String(s??"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/[^a-z0-9]+/g," ").trim();
const stop=new Set("toi minh em anh chi ban muon lam the nao de cach huong dan cho hoi xin giup voi nhu trong khi bi phai bang cua mot cac nhung nay do la tu va tren tai co duoc khong thi sao hay rat".split(" "));
const aliases={wrod:"word",exel:"excel",excell:"excel",ppt:"powerpoint",powerpoin:"powerpoint",pp:"powerpoint",win:"windows",ko:"khong",k:"khong",kg:"khong",file:"tep",files:"tep",folder:"thu muc",download:"tai",upload:"tai len",prompt:"prompt"};
const raw=s=>norm(s).split(" ").filter(Boolean);
const normalized=s=>raw(s).flatMap(w=>(aliases[w]||w).split(" ")).join(" ");
const tokens=s=>[...new Set(normalized(s).split(" ").filter(w=>w&&!stop.has(w)))];
const intents=[
[/\b(?:noi|gop|ghep|hop nhat|merge)\b.*\bpdf\b|\bpdf\b.*\b(?:noi|gop|ghep|hop nhat|merge)\b/,"pdf ghep nhieu tep pdf"],
[/\b(?:dong bang|freeze)\b.*\b(?:hang|dong|cot|pane|panes)\b|\bexcel\b.*\b(?:dong bang|freeze)\b/,"excel co dinh hang va cot khi cuon"],
[/\b(?:copy|sao chep)\b.*\bvan ban\b.*\bword\b|\bword\b.*\b(?:copy|sao chep)\b.*\bvan ban\b/,"word sao chep cat va dan van ban"],
[/\b(?:viet|tao|cach viet)\b.*\b(?:cau lenh|loi giao viec|yeu cau)\b.*\bai\b|\bai\b.*\b(?:viet|tao)\b.*\b(?:cau lenh|loi giao viec)\b/,"cau truc prompt"],
[/\b(?:trang (?:cuoi|giua).*(?:thua|trong|trang)|(?:thua|trong|trang).*(?:trang cuoi)|trang (?:trang|trong).*(?:xoa|bo)|xoa.*trang (?:trang|trong))\b/,"word xoa trang trang thua"],
[/\b(?:cuon|keo xuong|lan xuong|truot xuong).*(?:mat|khong thay|khong nhin|bien mat).*(?:tieu de|hang dau|dong dau|ten cot)\b/,"excel co dinh hang cot cuon"],
[/\b(?:giu|khoa|co dinh).*(?:tieu de|hang dau|dong dau|ten cot)\b/,"excel co dinh hang cot cuon"],
[/\b(?:so 0|so khong).*(?:dau|bien mat)|\b(?:so dien thoai|ma so).*(?:mat|thieu).*(?:0|so khong)\b/,"excel giu so 0 dau ma so dien thoai"],
[/\b(?:in|in an).*(?:tran|lech|vua|gon).*(?:trang|giay)\b/,"excel in bang vua mot trang giay"],
[/\b(?:gach|chan).*(?:do|chinh ta)\b/,"word tat gach chan do kiem tra chinh ta"],
[/\b(?:tep|bai|slide|powerpoint).*(?:nang|dung luong|qua lon).*(?:powerpoint|slide|ppt)?\b/,"giam dung luong tep powerpoint"],
[/\b(?:xoa|bo|tach).*(?:nen|background).*(?:anh|hinh)\b/,"xoa nen anh"],
[/\b(?:may|may tinh|laptop).*(?:mo len|khoi dong).*(?:cham|lau)\b/,"windows kiem tra han che ung dung chay khoi dong"],
[/\b(?:may|may tinh|windows).*(?:go|danh).*(?:tieng viet|dau).*(?:khong|loi|sai|mat)|\b(?:khong go|khong danh).*(?:tieng viet|co dau)\b/,"windows sua loi go tieng viet khong ra dau"],
[/\b(?:chia|tach).*(?:man hinh).*(?:2|hai|doi)\b/,"windows chia doi man hinh hai cua so"],
[/\b(?:ai).*(?:bia|tu nghi|tu che|tu tao).*(?:thong tin|du kien|so lieu|nguon|tai lieu|trich dan)\b/,"ai bia thong tin"],
[/\b(?:ai).*(?:khong|loi|khong the).*(?:doc|mo).*(?:tep|pdf|tai lieu)\b/,"ai khong doc duoc tep"],
[/\b(?:ai).*(?:hua|noi|bao|tao).*(?:tep).*(?:khong co|khong tai|mat|rong)\b/,"ai hua tao tep khong co tep tai xuong"],
[/\b(?:ai).*(?:hoi|giao viec|viet yeu cau).*(?:dung|ro|hieu|y)\b|\b(?:hoi|giao viec|viet yeu cau).*(?:ai).*(?:dung|ro|hieu|y)\b/,"cau truc prompt"],
[/\b(?:chu dich|64 que|bat quai)\b/,"kinh dich"]
];
// Sparse weighted word vectors plus character trigrams (word-boundary aware).
const gram=s=>{const set=new Set();for(const w of tokens(s))if(w.length>=3){const v="^"+w+"$";for(let i=0;i<v.length-2;i++)set.add(v.slice(i,i+3))}return set};
const apps=new Set("word excel powerpoint windows sheets docs slides forms drive calendar gmail outlook teams pdf zotero python sql chrome firefox iphone android macos notebooklm claude copilot".split(" "));
const inc=(m,k,n)=>m.set(k,(m.get(k)||0)+n);
function create(rows,full=null){
 const bodies=new Map((full?.items||[]).map(x=>[x.id,x.passages]));
 const ids=new Set(rows.map(x=>x.id));rows=[...rows,...(full?.extra||[]).filter(x=>!ids.has(x.id))];
 const df=new Map(),gdf=new Map(),docs=rows.map(x=>{
  const title=normalized(x.title),cat=normalized(x.category),terms=new Map();
  for(const [s,w] of [[x.title,5],[x.category,3],[x.summary,2],[x.keywords,1]])for(const k of tokens(s))inc(terms,k,w);
  const gs=gram(x.title+" "+x.category);for(const k of terms.keys())inc(df,k,1);for(const k of gs)inc(gdf,k,1);
  const passages=(bodies.get(x.id)||[]).filter(s=>typeof s==="string"&&s.trim()).map(text=>({text,n:normalized(text),words:new Set(tokens(text))}));
  const bodyWords=new Set(passages.flatMap(p=>[...p.words]));
  return {x,title,cat,terms,gs,titleTokens:new Set(tokens(x.title)),catTokens:new Set(tokens(x.category)),passages,bodyWords};
 });
 const N=docs.length,idf=(k,m)=>Math.log(1+(N-(m.get(k)||0)+.5)/((m.get(k)||0)+.5)),wIdf=new Map([...df].map(([k])=>[k,idf(k,df)])),gIdf=new Map([...gdf].map(([k])=>[k,idf(k,gdf)]));
 for(const d of docs){d.vector=new Map([...d.terms].map(([k,v])=>[k,(1+Math.log(v))*wIdf.get(k)]));d.length=Math.sqrt([...d.vector.values()].reduce((s,v)=>s+v*v,0))||1;d.gLength=Math.sqrt([...d.gs].reduce((s,k)=>s+(gIdf.get(k)||0)**2,0))||1;}
 function queryVector(s){const ts=tokens(s),weights=new Map(ts.map(k=>[k,wIdf.get(k)||idf(k,df)])),gs=gram(s),gl=Math.sqrt([...gs].reduce((a,k)=>a+(gIdf.get(k)||idf(k,gdf))**2,0))||1;return {s:normalized(s),ts,weights,length:Math.sqrt([...weights.values()].reduce((a,w)=>a+w*w,0))||1,gs,gl}}
 function score(d,q){
  if(!q.ts.length)return {score:0,coverage:0};
  let dot=0,covered=0,total=0,title=0,cat=0;
  for(const [k,w] of q.weights){total+=w;if(d.vector.has(k)){covered+=w;dot+=w*d.vector.get(k);if(d.titleTokens.has(k))title+=w;if(d.catTokens.has(k))cat+=w}}
  let gd=0;for(const k of q.gs)if(d.gs.has(k))gd+=(gIdf.get(k)||0)**2;
  const coverage=covered/(total||1),cos=dot/(q.length*d.length),gc=gd/(q.gl*d.gLength);
  const app=q.ts.filter(w=>apps.has(w)),domainMatch=!app.length||app.some(w=>d.catTokens.has(w)||d.titleTokens.has(w));
  let score=48*cos+35*coverage+25*title/(total||1)+7*cat/(total||1)+14*gc;
  if(d.title.includes(q.s)&&q.s.length>2)score+=45;
  if(d.title===q.s||d.cat+" "+d.title===q.s||d.title+" "+d.cat===q.s)score+=160;
  if(d.cat===q.s)score+=65;
  if(!domainMatch)score*=.65;
  const admitted=coverage>=.42&&(coverage>=.68||title>0||cos>.22)||coverage>=.25&&gc>.40&&q.ts.length>=2||coverage===0&&gc>.72&&q.ts.length===1&&q.ts[0].length>=5;
  return {score:admitted?score:0,coverage,gc};
 }
 const bodyDf=new Map();for(const d of docs)for(const w of d.bodyWords)inc(bodyDf,w,1);
 function bodyMatch(d,q,weights,total){
  if(!d.passages.length)return null;
  const potential=weights.reduce((a,[w,v])=>a+(d.bodyWords.has(w)||d.catTokens.has(w)?v:0),0)/total;
  if(potential<.48)return null;
  let best=null;
  for(const p of d.passages){
   let covered=0,actual=0,hits=0;
   for(const [w,v] of weights){if(p.words.has(w)){covered+=v;actual+=v;hits++}else if(d.catTokens.has(w))covered+=v;}
   if(!hits)continue;
   const coverage=covered/total,phrase=q.ts.length>=2&&(" "+p.n+" ").includes(" "+q.s+" ");
   if(!phrase&&(coverage<.72||hits<Math.min(2,q.ts.length)))continue;
   if(q.ts.length===1&&q.ts[0].length<3)continue;
   const score=phrase?95+Math.min(12,q.ts.length*2):48*coverage+20*actual/total+Math.min(10,hits*2);
   if(!best||score>best.score)best={score,coverage,text:p.text};
  }
  return best;
 }
 function snippet(text,q){
  const words=text.split(/\s+/),wanted=new Set(q.ts),i=words.findIndex(w=>tokens(w).some(t=>wanted.has(t)));
  const start=Math.max(0,i-7);let end=start,len=0;
  while(end<words.length&&(len+words[end].length+1<=240||end===start)){len+=words[end++].length+1}
  return (start?"… ":"")+words.slice(start,end).join(" ")+(end<words.length?" …":"");
 }
 function search(value,domain="",allowed=null){
  const original=queryVector(String(value??"").slice(0,240));
  if(!original.ts.length)return [];
  const intentText=original.s.replace(/\b(?:chatgpt|gemini|claude|copilot)\b/g,"ai");
  const named=original.ts.filter(w=>apps.has(w));
  const expansions=intents.filter(([re])=>re.test(intentText)).map(([,s])=>queryVector(s)).filter(q=>!named.length||!q.ts.some(w=>apps.has(w))||q.ts.some(w=>named.includes(w)));
  // Intent expansions are only used when the original query has a recognizable pattern.
  const result=[],weights=original.ts.map(w=>[w,idf(w,bodyDf)]),total=weights.reduce((a,x)=>a+x[1],0)||1;
  for(const d of docs){if(domain&&d.x.domain!==domain||allowed&&!allowed.has(d.x.id))continue;let best=score(d,original),mode="keyword";for(const q of expansions){const v=score(d,q);if(v.score*.88>best.score){best={...v,score:v.score*.88};mode="related"}}
   const body=bodyMatch(d,original,weights,total);
   if(body&&body.score>best.score){best={score:body.score,coverage:body.coverage};mode="content";}
   if(best.score>0){const exact=d.title===original.s||d.cat+" "+d.title===original.s||d.title+" "+d.cat===original.s;result.push({x:d.x,score:best.score,coverage:best.coverage,mode,exact,snippet:body?snippet(body.text,original):""});}
  }
  result.sort((a,b)=>Number(b.exact)-Number(a.exact)||b.score-a.score||a.x.title.localeCompare(b.x.title,"vi"));
  if(!result.length||result[0].score<24)return [];
  const floor=Math.max(20,result[0].score*.31);
  return result.filter((r,i)=>i===0||r.exact||r.score>=floor);
 }
 return {search,size:docs.length};
}
function aiPassages(x){return [x.bad,x.prompt,x.explanation,x.example,x.note,...(x.lesson?.objectives||[]),...(x.lesson?.sections||[]).flatMap(s=>[s.title,s.text]),...["exercise","answer","question","solution"].map(k=>x.lesson?.[k]),x.lesson?.workshop?.prompt].filter(s=>typeof s==="string"&&s.trim())}
const api={create,norm,aiPassages};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.TraCuuSearch=api;
})(typeof globalThis!=="undefined"?globalThis:this);
