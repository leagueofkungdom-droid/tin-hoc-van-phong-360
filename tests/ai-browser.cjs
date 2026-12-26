// Browser-level AI acceptance: local site, synthetic inputs only.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base='http://127.0.0.1:8765/';
const catalog=JSON.parse(fs.readFileSync('data/ai-guides.json','utf8'));
(async()=>{
 const browser=await chromium.launch();
 try{
 // The homepage's artwork must never push the primary input off a small screen.
 {const context=await browser.newContext({viewport:{width:360,height:640},reducedMotion:'reduce'});const page=await context.newPage();await page.goto(base);
  await page.waitForFunction(()=>!document.getElementById('randomArticle').disabled);
  for(const font of ['normal','xl']){
   await page.evaluate(font=>{localStorage.setItem('tracuu365-font-size-v1',font)},font);await page.reload();
   await page.waitForFunction(font=>document.documentElement.dataset.font===font,font);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'360px overflow at '+font);
   assert(await page.evaluate(()=>{const r=document.querySelector('.portal-primary .portal-card').getBoundingClientRect();return r.top>=0&&r.top<innerHeight&&document.querySelector('header a[href="#search-panel"]')}),'First category not visible at '+font);
   assert.equal(await page.locator('.portal-grid .portal-card').count(),4);assert.equal(await page.locator('.portal-grid .feature-art').count(),4);
   assert.deepEqual(await page.locator('.future-card h3').allTextContents(),['Lịch sử','Địa lý']);assert.equal(await page.locator('.future-card .tag').allTextContents().then(a=>a.filter(x=>x==='Sắp ra mắt').length),2);assert.equal(await page.locator('.portal-grid a[href="van-hoa.html"]').count(),1);
   assert(await page.evaluate(()=>[...document.querySelectorAll('svg use')].every(u=>document.querySelector(u.getAttribute('href')))));
  }
  await context.close();console.log('Homepage artwork mobile: 360px, normal and 20px font, category above fold');
 }
 for(const width of [390,1280]){
  const context=await browser.newContext({viewport:{width,height:844},permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});
  const page=await context.newPage();
  const errors=[],failed=[],files=new Set();let copied=0;
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)failed.push(r.url()+' '+r.status())});
  const overflow=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Overflow '+page.url());
  const copy=async selector=>{
    const b=page.locator(selector).first();const id=await b.getAttribute('data-copy');
    const expected=await page.locator('[id='+JSON.stringify(id)+']').textContent();
    // Some examples deliberately collapse their reference prompt inside a details panel.
    await b.evaluate(el=>{for(let p=el.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true});
    await b.click({timeout:10000});
    await page.waitForFunction(({id})=>[...document.querySelectorAll('[data-copy]')].find(x=>x.dataset.copy===id)?.nextElementSibling?.textContent.includes('Đã sao chép'),{id});
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),expected);copied++;
  };
  for(let n=1;n<=36;n++){
   const id='bai-'+String(n).padStart(2,'0');
   const res=await page.goto(base+'ai-giao-trinh/'+id+'.html');assert(res.ok(),id);
   assert.equal(await page.locator('[data-textbook-id]').getAttribute('data-textbook-id'),id);
   assert(await page.locator('#tu-hoc-nhanh').isVisible(),id);
   assert.equal(await page.locator('#practice > .textbook-practice').count(),n<=4?2:n<=29?3:4,id);
   await overflow();
   try{await copy('[data-copy]')}catch(e){throw new Error(id+' copy: '+e.message)}
   const urls=await page.locator('a[download], a[href^="mau/"]').evaluateAll(a=>a.map(x=>x.href));
   urls.forEach(u=>files.add(u.split('#')[0]));
   await page.locator('#textbookDone').click();
   assert.equal(await page.locator('#textbookDone').getAttribute('aria-pressed'),'true');
   if(n===36){await page.reload();assert.equal(await page.locator('#textbookDone').getAttribute('aria-pressed'),'true')}
  }
  for(const url of files){const r=await context.request.get(url);assert(r.ok(),url);assert((await r.body()).length>0,url);await r.dispose()}
  await page.goto(base+'ai-hoc.html');
  await page.waitForFunction(()=>document.getElementById('status').textContent.includes('Nhập từ khóa để tra cứu'));
  assert.equal(await page.locator('#textbookStatus').textContent(),'36/36 bài đã tự học');
  assert.equal(await page.locator('#textbookContinue').textContent(),'Ôn lại giáo trình');
  await page.goto(base+'ai-giao-trinh/bai-36.html');
  await page.locator('#textbookDone').click();await page.goto(base+'ai-hoc.html');
  assert.equal(await page.locator('#textbookStatus').textContent(),'35/36 bài đã tự học');
  assert((await page.locator('#textbookContinue').getAttribute('href')).endsWith('bai-36.html'));
  await page.waitForFunction(()=>document.getElementById('status').textContent.includes('Nhập từ khóa để tra cứu'));
  // Progress sync across two already-open tabs.
  const other=await context.newPage();await other.goto(base+'ai-giao-trinh/bai-36.html');
  await other.locator('#textbookDone').click();
  await page.waitForFunction(()=>document.getElementById('textbookStatus').textContent==='36/36 bài đã tự học');
  await other.close();
  // Direct anchors and mode controls.
  await page.goto(base+'ai-hoc.html#library');await page.reload();await page.waitForFunction(()=>document.getElementById('status').textContent.includes('Nhập từ khóa để tra cứu'));
  await page.waitForFunction(()=>Math.abs(document.getElementById('library').getBoundingClientRect().top-16)<50);
  assert.equal(await page.locator('.textbook-part[open]').count(),1);
  assert.equal(await page.locator('.quick-nav a').count(),4);
  await page.locator('#library .library-mode[data-kind="Prompt mẫu"]').click();
  assert.equal(await page.locator('#library .library-mode[data-kind="Prompt mẫu"]').getAttribute('aria-pressed'),'true');
  await page.locator('#library .library-mode[data-kind="Hỏi đáp"]').click();
  for(const chip of await page.locator('[data-faq-query]').all()){const id=await chip.getAttribute('data-faq-id');await chip.click();assert(await page.locator('[data-id='+JSON.stringify(id)+']').count(),id)}
  await page.locator('#clear').click();
  await page.locator('.quick-nav a[href="#practice-library"]').click();await page.waitForFunction(()=>document.getElementById('practice-library').open);
  await page.goto(base+'ai-hoc.html#builder');await page.waitForFunction(()=>document.getElementById('status').textContent.includes('Nhập từ khóa để tra cứu'));assert.equal(await page.locator('#role').evaluate(e=>e.tagName),'TEXTAREA');
  await page.locator('#clear').click();
  // Catalog search: exact title and accent-free title for representative types.
  const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d').replace(/Đ/g,'D');
  for(const row of [catalog.find(x=>x.type==='Hỏi đáp'),catalog.find(x=>x.type==='Prompt mẫu'),catalog.find(x=>x.category==='Kỹ thuật Prompt'),catalog.find(x=>x.lesson)]){
   for(const query of [row.title,norm(row.title)]){
    await page.locator('#q').fill(query);
    assert(await page.locator('[data-id='+JSON.stringify(row.id)+']').count(),'Search: '+row.id+' '+query);
   }
  }
  // Saved FAQ remains retrievable without a search; ordinary FAQs are still hidden.
  const faq=catalog.find(x=>x.type==='Hỏi đáp');await page.goto(base+'ai-bai/'+faq.id+'.html');await page.locator('#savePrompt').click();await page.goto(base+'ai-hoc.html');await page.waitForFunction(()=>document.getElementById('status').textContent.includes('Nhập từ khóa để tra cứu'));await page.locator('#favorites').check();assert(await page.locator('[data-id='+JSON.stringify(faq.id)+']').count());
  // Saved items, builder, and no-match state.
  await page.locator('#clear').click();await page.locator('#q').fill('zzzxxyynonexistent');
  assert.equal(await page.locator('#results article').count(),0);
  await page.locator('#clear').click();await page.locator('#preset').selectOption('research');await page.locator('#build').click();
  assert((await page.locator('#output').inputValue()).includes('Nhiệm vụ:'));
  await page.locator('#task').fill('');await page.locator('#build').click();assert.equal(await page.locator('#output').inputValue(),'');
  await page.locator('#resetBuilder').click();await overflow();
  // A deliberately static example; replay is optional and disabled in reduced-motion mode.
  await page.goto(base+'ai-hoc.html');await page.locator('#replayDemo').click();assert(await page.locator('.ai-mini-demo.replay').count());
  await page.emulateMedia({reducedMotion:'reduce'});await page.reload();await page.locator('#replayDemo').click();assert.equal(await page.locator('.ai-mini-demo.replay').count(),0);
  await page.goto(base);assert.equal(await page.locator('.hero').evaluate(e=>getComputedStyle(e).animationName),'none');
  await page.locator('#query').focus();const placeholder=await page.locator('#query').getAttribute('placeholder');assert.equal(placeholder,'Bạn muốn biết gì?');
  await page.emulateMedia({reducedMotion:'no-preference'});
  // Homepage search stays inline; no native suggestion popup, full-text fetch on demand.
  await page.goto(base);await page.waitForFunction(()=>document.getElementById('status').textContent.includes('nội dung bài viết'));
  assert.equal(await page.locator('datalist').count(),0);
  assert.equal(await page.locator('#browseHome').isVisible(),true);await overflow();
  assert.deepEqual(await page.locator('#domain option').evaluateAll(e=>e.map(x=>x.value)),['','tin-hoc','ai','kinh-dich','le-tet','lich-phap']);
  assert.equal(await page.locator('.portal-grid .feature').count(),3);assert.equal(await page.locator('.portal-grid .portal-planned').count(),1);assert.equal(await page.locator('.portal-grid .office a.btn[href="tin-hoc.html"]').count(),1);
  const normal=await page.locator('html').evaluate(e=>parseFloat(getComputedStyle(e).fontSize));assert.equal(normal,width>=960?17:16);
  await page.getByRole('button',{name:'Tăng cỡ chữ'}).click();assert.equal(await page.locator('html').getAttribute('data-font'),'lg');await overflow();
  await page.getByRole('button',{name:'Tăng cỡ chữ'}).click();assert.equal(await page.locator('html').getAttribute('data-font'),'xl');await overflow();
  await page.goto(base+'ai-hoc.html');await page.waitForFunction(()=>document.documentElement.dataset.font==='xl');assert.equal(await page.locator('html').evaluate(e=>getComputedStyle(e).fontSize),'20px');await overflow();
  await page.getByRole('button',{name:'Giảm cỡ chữ'}).click();await page.getByRole('button',{name:'Giảm cỡ chữ'}).click();await page.goto(base);await page.waitForFunction(()=>document.getElementById('status').textContent.includes('nội dung bài viết'));assert.equal(await page.locator('html').getAttribute('data-font'),'normal');
  assert.equal(await page.locator('#quickSearch button').count(),4);assert(!(await page.locator('#portalSearchTools').isVisible()));
  await page.locator('#query').fill('Tám quái gồm ba hào');
  await page.locator('#hits a[href="articles/kinh-dich-la-gi.html"]').waitFor();
  await page.locator('#hits .search-excerpt').first().waitFor();
  assert(await page.locator('#hits .search-excerpt').first().textContent().then(x=>x.includes('Tám quái gồm ba hào')));
  await page.locator('#clear').click();assert(await page.locator('#browseHome').isVisible());
  // Everyday top-ranked results and honest no-match state, using the loaded full-text index.
  const everyday=[["vlokup",["excel-tra-cuu-du-lieu-bang-vlookup"]],["ghep pfd",["pdf-merge"]],["wifi ko vao dc mang",["windows-ket-noi-wi-fi-tren-may-tinh","windows-xu-ly-khi-may-tinh-mat-ket-noi-internet"]],["may tinh cham qua",["windows-kiem-tra-ung-dung-ngon-cpu-ram","windows-kiem-tra-va-han-che-ung-dung-chay-khi-khoi-dong"]],["ai noi sai thi lam sao",["ai-ao-giac","ai-kiem-chung"]],["đổi mật khẩu Gmail",[]],["Facebook bị hack",[]],["điện thoại đầy bộ nhớ",[]]];
  for(const [q,ids] of everyday){await page.locator('#query').fill(q);await page.locator('#search').click();if(ids.length){await page.waitForFunction(ids=>{const link=document.querySelector('#hits article a');return link&&ids.some(id=>link.getAttribute('href').endsWith(id+'.html'))},ids)}else{await page.waitForFunction(()=>document.getElementById('status').textContent.includes('chưa có bài phù hợp'));assert.equal(await page.locator('#hits article').count(),0)}}
  await page.locator('#clear').click();
  // Wikipedia is opt-in only, never on input, submit, or opening the homepage.
  let wikiCalls=0, wikiFail=false, wikiDelay=false, wikiHold=null;
  await page.route('https://vi.wikipedia.org/w/api.php?*',async route=>{
    wikiCalls++;const u=new URL(route.request().url());
    assert.equal(u.searchParams.get('origin'),'*');
    if(wikiFail){await route.fulfill({status:503,body:'Unavailable',headers:{'access-control-allow-origin':'*'}});return}
    if(wikiDelay)await new Promise(resolve=>{wikiHold=resolve});
    const query=u.searchParams.has('list')?{search:[{pageid:42,title:'Chủ đề thử <b>không phải HTML</b>'}]}:{pages:[{pageid:42,title:'Chủ đề thử',extract:'Dữ liệu kiểm thử <script>không thực thi</script>.'}]};
    try{await route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({query})})}catch{}
  });
  await page.locator('#query').fill('kinh dich');await page.locator('#search').click();await page.locator('#hits a[href="articles/kinh-dich-la-gi.html"]').waitFor();
  assert.equal(wikiCalls,0);assert(await page.locator('#wikiPanel').isVisible());
  assert(await page.evaluate(()=>document.getElementById('hits').compareDocumentPosition(document.getElementById('wikiPanel'))&Node.DOCUMENT_POSITION_FOLLOWING));
  await page.locator('#wikiFind').click();await page.locator('.wiki-result h3').waitFor();
  assert.equal(wikiCalls,1);assert((await page.locator('.wiki-result h3').textContent()).includes('<b>'));assert.equal(await page.locator('.wiki-result b').count(),0);
  await page.locator('.wiki-result button').click();await page.locator('.wiki-extract').waitFor();assert.equal(wikiCalls,2);assert.equal(await page.locator('.wiki-result script').count(),0);
  assert.equal(await page.locator('.wiki-source a').count(),2);assert((await page.locator('.wiki-source').textContent()).includes('CC BY-SA 4.0'));assert.equal(new URL(page.url()).origin,new URL(base).origin);await overflow();
  await page.locator('.wiki-result button').click();await page.locator('.wiki-result button').click();await page.locator('.wiki-extract').waitFor();assert.equal(wikiCalls,2);
  await page.locator('#query').fill('một chủ đề thử lỗi');wikiFail=true;await page.locator('#wikiFind').click();await page.waitForFunction(()=>document.getElementById('wikiStatus').textContent.includes('chưa phản hồi'));wikiFail=false;
  await page.locator('#query').fill('chủ đề cũ');wikiDelay=true;await page.locator('#wikiFind').click();await page.waitForFunction(()=>document.getElementById('wikiStatus').textContent.includes('Đang tìm'));await page.locator('#query').fill('chủ đề mới');if(wikiHold)wikiHold();wikiDelay=false;
  assert.equal(await page.locator('.wiki-result').count(),0);await page.locator('#clear').click();assert(!(await page.locator('#wikiPanel').isVisible()));
  await page.unroute('https://vi.wikipedia.org/w/api.php?*');
  // Discovery: stable daily article, actual catalog destinations, no worker or automatic install prompt.
  await page.goto(base);await page.waitForFunction(()=>!document.getElementById('randomArticle').disabled);
  const dailyHref=await page.locator('#dailyLink').getAttribute('href');assert(dailyHref&&fs.existsSync(dailyHref));assert.equal(await page.locator('.portal-picks .portal-link-grid a').count(),4);assert.equal(await page.locator('.daily-art').count(),1);
  await page.reload();await page.waitForFunction(()=>!document.getElementById('randomArticle').disabled);assert.equal(await page.locator('#dailyLink').getAttribute('href'),dailyHref);
  assert.equal(await page.evaluate(async()=>navigator.serviceWorker?(await navigator.serviceWorker.getRegistrations()).length:0),0);
  assert.equal(await page.locator('link[rel="manifest"]').count(),1);assert(await page.locator('#recentList a').count()<=5);await overflow();
  await page.locator('#portalMore > summary').click();assert(await page.locator('#portalMore').evaluate(e=>e.open));
  await page.locator('.install-help summary').click();assert(await page.locator('.install-help').evaluate(e=>e.open));await overflow();
  await page.locator('#randomArticle').click();await page.waitForURL(url=>url.pathname!=='/');assert(fs.existsSync(new URL(page.url()).pathname.slice(1)));await overflow();
  // Reading history and local backup round trip.
  await page.goto(base+'ai-bai/ai-so-sanh.html');assert(await page.locator('.sample-block.result').isVisible());assert.equal(await page.locator('.comparison-grid tbody tr').count(),4);assert(await page.locator('.tc-crumbs').isVisible());assert(await page.locator('.tc-reading-summary').isVisible());assert((await page.locator('.tc-article-meta').textContent()).includes('Biên soạn:'));await overflow();await page.locator('.reading-progress').waitFor({state:'attached'});await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));await page.waitForFunction(()=>Number(document.querySelector('.reading-progress').style.transform.match(/scaleX\(([^)]+)\)/)?.[1])>.9);
  await page.locator('.article-feedback button').first().click();
  await page.goto(base);assert(await page.locator('#recentList a[href="ai-bai/ai-so-sanh.html"]').count());
  await page.goto(base+'du-lieu-ca-nhan.html');await overflow();
  const backupWait=page.waitForEvent('download');await page.locator('#exportBackup').click();const backup=await backupWait;
  const savedBackup=JSON.parse(fs.readFileSync(await backup.path(),'utf8'));assert.equal(savedBackup.site,'tracuu365');assert.equal(savedBackup.data['tracuu365-ai-textbook-v1'].length,36);
  await page.evaluate(()=>localStorage.setItem('tracuu365-ai-textbook-v1','["bai-01"]'));
  await page.locator('#importBackup').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(savedBackup))});
  await page.locator('#mergeBackup').click();await page.waitForFunction(()=>document.getElementById('backupStatus').textContent.includes('Đã gộp'));
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('tracuu365-ai-textbook-v1')).length),36);
  await page.locator('#importBackup').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({site:'tracuu365',version:1,data:{'tracuu365-ai-textbook-v1':['bai-99']}}))});
  await page.locator('#mergeBackup').click();await page.waitForFunction(()=>document.getElementById('backupStatus').textContent.includes('không hợp lệ'));
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('tracuu365-ai-textbook-v1')).length),36);
  // Preserve all four existing storage keys, including partial backups and user preferences.
  const legacy={
   'thvp360-favorites-v3':['word-hoan-tac-thao-tac-vua-lam','excel-tinh-tong-bang-sum'],
   'tracuu365-ai-favorites-v1':['ai-so-sanh','ai-email'],
   'tracuu365-ai-course-v1':['ai-ai-la-gi'],
   'tracuu365-ai-textbook-v1':['bai-01','bai-03']
  };
  await page.evaluate(data=>{for(const [k,v] of Object.entries(data))localStorage.setItem(k,JSON.stringify(v));localStorage.setItem('tracuu365-font-size-v1','lg')},legacy);
  const snapshot=()=>page.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
  const before=await snapshot();
  await page.reload();
  const exportedEvent=page.waitForEvent('download');await page.locator('#exportBackup').click();const exported=JSON.parse(fs.readFileSync(await (await exportedEvent).path(),'utf8'));
  assert.deepEqual(exported.data,legacy);
  async function importText(value,success){
   await page.reload();assert.equal(await page.locator('#backupStatus').textContent(),'');
   await page.locator('#importBackup').setInputFiles({name:'restore.json',mimeType:'application/json',buffer:Buffer.from(value)});
   await page.locator('#mergeBackup').click();
   await page.waitForFunction(success=>{const s=document.getElementById('backupStatus').textContent;return success?s.includes('Đã gộp'):!!s&&!s.includes('Đã gộp')},success);
  }
  await importText(JSON.stringify(exported),true);assert.deepEqual(await snapshot(),before);
  await importText(JSON.stringify({site:'tracuu365',version:1,data:{'tracuu365-ai-textbook-v1':['bai-03','bai-04']}}),true);
  const merged={...before,'tracuu365-ai-textbook-v1':'["bai-01","bai-03","bai-04"]'};
  assert.deepEqual(await snapshot(),merged);
  for(const bad of ['{broken',JSON.stringify({site:'other',version:1,data:legacy}),JSON.stringify({site:'tracuu365',version:1,data:{'tracuu365-ai-textbook-v1':['bai-99']}}),JSON.stringify({site:'tracuu365',version:1,data:{'thvp360-favorites-v3':'wrong'}}),' '.repeat(1000001)]){
   await page.reload();await importText(bad,false);assert.deepEqual(await snapshot(),merged);
  }
  await page.goto(base+'ai-hoc.html');await page.waitForFunction(()=>document.getElementById('textbookStatus').textContent==='3/36 bài đã tự học');
  assert((await page.locator('#textbookContinue').getAttribute('href')).endsWith('bai-02.html'));
  await page.waitForFunction(()=>document.getElementById('courseStatus').textContent==='1/24 bài đã tự học');await overflow();
  await page.goto(base+'ai-bai/ai-so-sanh.html');assert.equal(await page.locator('#savePrompt').getAttribute('aria-pressed'),'true');
  await page.goto(base+'word-hoan-tac-thao-tac-vua-lam.html');assert.equal(await page.locator('#saveGuide').getAttribute('aria-pressed'),'true');
  await page.evaluate(()=>localStorage.setItem('tracuu365-font-size-v1','normal'));
  // Common reading frame: textbook, office, and cultural article.
  await page.goto(base+'ai-giao-trinh/bai-01.html');await page.locator('.tc-reading-summary').waitFor();assert(await page.locator('.tc-crumbs').isVisible());assert.equal(await page.locator('.textbook-toc').count(),1);await overflow();
  await page.goto(base+'word-hoan-tac-thao-tac-vua-lam.html');assert(await page.locator('.tc-reading-summary').isVisible());assert(!(await page.locator('.tc-article-meta').textContent()).includes('Cập nhật:'));await overflow();
  await page.goto(base+'articles/kinh-dich-la-gi.html');assert(await page.locator('.tc-reading-summary').isVisible());assert.equal(await page.locator('a[href="https://www.britannica.com/topic/Yijing"]').getAttribute('target'),'_blank');await page.locator('.article-feedback').waitFor();await overflow();
  await page.goto(base+'ai.html');assert.equal(await page.locator('.category-picker .category-links a').count(),35);assert(!(await page.locator('.category-picker').evaluate(e=>e.open)));await page.locator('.category-picker summary').click();assert(await page.locator('.category-picker').evaluate(e=>e.open));await overflow();
  // Part VIII runs against actual DOM, not mocks.
  await page.goto(base+'ai-giao-trinh/mau/part8-phong-thuc-hanh.html');await overflow();assert.equal(await page.locator('.lab-steps li').count(),5);assert(!(await page.locator('#simulation').isVisible()));
  await page.locator('#query').fill('D5');await page.locator('#searchBtn').click();assert((await page.locator('#found').textContent()).includes('Không tìm thấy'));
  await page.locator('#simBtn').click();assert((await page.locator('#simulation').textContent()).startsWith('REVIEW'));
  await page.locator('#permission').selectOption('yes');await page.locator('#approveBtn').click();await page.locator('#simBtn').click();
  assert((await page.locator('#simulation').textContent()).startsWith('SIMULATED'));
  await page.locator('#simBtn').click();assert((await page.locator('#simulation').textContent()).startsWith('DUPLICATE'));
  await page.locator('#period').fill('W02');await page.locator('#simBtn').click();assert((await page.locator('#simulation').textContent()).startsWith('REVIEW'));
  await page.locator('#k').fill('17');await page.locator('#simBtn').click();assert((await page.locator('#simulation').textContent()).startsWith('BLOCK'));
  await page.locator('#testBtn').click();assert.equal(await page.locator('#testBody tr').count(),55);assert((await page.locator('#testSummary').textContent()).includes('55/55'));
  const downloadPromise=page.waitForEvent('download');await page.locator('#downloadBtn').click();const download=await downloadPromise;
  assert.equal(download.suggestedFilename(),'part8-ket-qua-tu-hoc.json');const saved=JSON.parse(fs.readFileSync(await download.path(),'utf8'));assert.equal(saved.tests.length,55);assert(saved.tests.every(t=>t.pass));
  await overflow();assert.equal(errors.length,0,errors.join('; '));assert.equal(failed.length,0,failed.join('; '));
  console.log(JSON.stringify({width,lessons:36,copied,sampleFiles:files.size,part8:55,errors:errors.length,failedRequests:failed.length}));
  await context.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
