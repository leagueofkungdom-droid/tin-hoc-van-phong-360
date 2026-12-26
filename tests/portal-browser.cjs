const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base='http://127.0.0.1:8765/';
(async()=>{
 fs.mkdirSync('portal-screenshots',{recursive:true});
 const browser=await chromium.launch();
 try{
 for(const width of [360,1280]){
 const context=await browser.newContext({viewport:{width,height:width===360?800:900},reducedMotion:'reduce'});
 const page=await context.newPage();const errors=[],failed=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)failed.push(r.url()+' '+r.status())});
 for(const path of ['','tin-hoc.html','ai-hoc.html','van-hoa.html']){
 const response=await page.goto(base+path);assert(response.ok(),path);
 await page.locator('h1').waitFor();
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Overflow '+path+' '+width);
 assert(await page.locator('header a[href="./"]').count(),'Home link '+path);
 const hrefs=await page.locator('a[href],link[href],script[src],img[src]').evaluateAll(es=>[...new Set(es.map(e=>e.getAttribute('href')||e.getAttribute('src')).filter(Boolean))]);
 for(const href of hrefs){if(/^(?:https?:|mailto:|tel:|data:|javascript:|#)/i.test(href))continue;const u=new URL(href,base+path);if(u.origin!==new URL(base).origin)continue;const local=decodeURIComponent(u.pathname.slice(1));assert(fs.existsSync(local.endsWith('/')||!local?local+'index.html':local),'Missing '+href+' in '+path)}
 if(!path){
 assert.equal(await page.locator('.portal-grid .portal-card').count(),4);
 assert(await page.evaluate(()=>document.querySelector('.portal-primary .portal-card').getBoundingClientRect().top<innerHeight),'First category not visible');
 assert(await page.evaluate(()=>document.querySelector('#search-panel').getBoundingClientRect().bottom<=document.querySelector('.portal-grid').getBoundingClientRect().top),'Search must precede categories');
 assert(await page.evaluate(()=>document.querySelector('main').firstElementChild.matches('.portal-search')&&document.querySelector('#search-panel').getBoundingClientRect().bottom<=document.querySelector('.hero').getBoundingClientRect().top),'Search must precede introduction');
 assert(await page.evaluate(()=>document.querySelector('#query').getBoundingClientRect().top<160),'Search input too far down the page');
 assert(await page.evaluate(()=>document.querySelector('#search-panel').getBoundingClientRect().height<=95),'Idle search is too tall');
 assert(!(await page.locator('#portalSearchTools').isVisible()));assert(!(await page.locator('#status').isVisible()));assert(!(await page.locator('#clear').isVisible()));
 assert.equal(await page.locator('#search').innerText(),'Hỏi đáp nhanh');
 assert(await page.locator('#search').evaluate(e=>{const r=document.createRange();r.selectNodeContents(e);const text=r.getBoundingClientRect(),box=e.getBoundingClientRect();return text.left>=box.left&&text.right<=box.right&&text.top>=box.top&&text.bottom<=box.bottom&&getComputedStyle(e).whiteSpace==='nowrap'}),'Search label clipped or wrapped');
 await page.evaluate(()=>scrollTo(0,0));
 if(width===1280){const positions=await page.locator('.portal-grid .portal-card .feature-heading h3').evaluateAll(es=>es.map(e=>({text:e.textContent,bottom:e.getBoundingClientRect().bottom})));assert(positions.every(e=>e.bottom<=900),'Desktop main category headings below fold: '+JSON.stringify(positions));}
 await page.locator('#home-lunar-today').scrollIntoViewIfNeeded();await page.waitForFunction(()=>document.getElementById('home-lunar-today').textContent.includes('Hôm nay'));await page.evaluate(()=>scrollTo(0,0));
 }
 await page.screenshot({path:'portal-screenshots/'+(path.replace('.html','')||'home')+'-'+width+'.png',animations:'disabled'});
 }
 await page.goto(base);await page.locator('header a[href="#search-panel"]').click();await page.locator('#query').fill('vlokup');await page.locator('#hits a[href="excel-tra-cuu-du-lieu-bang-vlookup.html"]').first().waitFor();assert(!(await page.locator('#browseHome').isVisible()));assert(await page.locator('#portalSearchTools').isVisible());await page.locator('.portal-options summary').click();assert(await page.locator('#domain').isVisible());assert(await page.locator('#quickSearch button').first().isVisible());await page.locator('#clear').click();assert(await page.locator('#browseHome').isVisible());assert(!(await page.locator('#portalSearchTools').isVisible()));assert(!(await page.locator('#status').isVisible()));
 await page.goto(base+'excel-tra-cuu-du-lieu-bang-vlookup.html');
 assert(await page.locator('#liveValue').textContent().then(t=>t.replace(/[^0-9]/g,'').includes('195000')));
 await page.locator('[data-preset="space"]').click();assert((await page.locator('#liveValue').textContent()).includes('#N/A'));
 await page.locator('[data-preset="ref"]').click();assert((await page.locator('#liveValue').textContent()).includes('#REF!'));
 await page.locator('#resetBtn').click();assert(await page.locator('#liveValue').textContent().then(t=>t.replace(/[^0-9]/g,'').includes('195000')));
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'VLOOKUP overflow');
 assert.equal(errors.length,0,errors.join('; '));assert.equal(failed.length,0,failed.join('; '));
 console.log('Portal: '+width+'px, 4 pages, internal resources, search and clear passed');await context.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
