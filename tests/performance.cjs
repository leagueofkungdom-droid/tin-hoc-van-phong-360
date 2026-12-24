// Compare actual Chromium loads against the last accepted pre-split version.
const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const base='http://127.0.0.1:8765/';
const median=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)];
(async()=>{
 const browser=await chromium.launch();
 try{
 const samples={before:[],after:[]};
 for(let i=0;i<3;i++)for(const mode of (i%2?['after','before']:['before','after'])){
  const context=await browser.newContext({viewport:{width:390,height:844}});const p=await context.newPage();
  const cdp=await context.newCDPSession(p);
  await cdp.send('Network.enable');await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:100000,connectionType:'cellular3g'});
  const url=base+(mode==='before'?'bench-before.html':'tin-hoc.html');
  async function load(){
   await p.goto(url,{waitUntil:'load'});
   await p.locator('#results [data-open]').first().waitFor();
   return p.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0],r=performance.getEntriesByType('resource'),paint=performance.getEntriesByName('first-contentful-paint')[0];return {htmlBytes:n.decodedBodySize,transferBytes:n.transferSize+r.reduce((s,x)=>s+x.transferSize,0),fcpMs:paint?Math.round(paint.startTime):null,loadMs:Math.round(n.loadEventEnd),readyMs:Math.round(performance.now())}});
  }
  const cold=await load();await p.goto('about:blank');const warm=await load();
  assert(cold.htmlBytes>0&&cold.readyMs>0&&warm.readyMs>0);samples[mode].push({cold,warm});await context.close()
 }
 const summary={};for(const [mode,rows] of Object.entries(samples)){summary[mode]={};for(const phase of ['cold','warm'])summary[mode][phase]=Object.fromEntries(['htmlBytes','transferBytes','fcpMs','loadMs','readyMs'].map(k=>[k,median(rows.map(x=>x[phase][k]).filter(Number.isFinite))??null]))}
 assert(summary.after.cold.htmlBytes<summary.before.cold.htmlBytes/5,'HTML did not shrink sufficiently');
 console.log('PERF_RESULT '+JSON.stringify({profile:'Chromium 390px, 150ms latency, 200kB/s, local HTTP (uncompressed), 3 trials per version; warm same context',summary,samples}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
