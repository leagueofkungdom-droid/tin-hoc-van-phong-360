const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true});try{
for(const width of [360,1280]){
const p=await b.newPage({viewport:{width,height:800},timezoneId:'America/Los_Angeles'});const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto('http://127.0.0.1:8765/');await p.locator('.calendar-entry a').click();assert.match(p.url(),/\/calendar\/$/);await p.locator('.day').first().waitFor();
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert(await p.locator('.preview').innerText().then(t=>t.includes('chưa đối chiếu')));
const today=await p.evaluate(()=>new Date(Date.now()+7*3600000).toISOString().slice(0,10));assert.equal(await p.locator('#solar').inputValue(),today);
await p.locator('#solar').fill('1985-01-21');await p.locator('#solar-form button').click();assert.match(await p.locator('#solar-result').innerText(),/1\/1\/1985/);
await p.locator('#lunar-year').selectOption('2033');await p.locator('#lunar-month').selectOption('11:1');await p.locator('#lunar-day').selectOption('1');await p.locator('#lunar-form button').click();assert.match(await p.locator('#lunar-result').innerText(),/22\/12\/2033/);assert(await p.locator('[data-date="2033-12-22"]').innerText().then(t=>t.includes('N')));
await p.locator('#solar').fill('2077-11-16');await p.locator('#solar-form button').click();assert(await p.locator('#uncertain').isVisible());
await p.locator('#solar').fill('1976-01-01');await p.locator('#solar-form button').click();assert(await p.locator('#prev').isDisabled());await p.locator('#next').click();assert.equal(await p.locator('#month').inputValue(),'2');
await p.locator('#solar').fill('2100-12-31');await p.locator('#solar-form button').click();assert(await p.locator('#next').isDisabled());
await p.locator('#today').click();assert.equal(await p.locator('#solar').inputValue(),today);
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);
await p.screenshot({path:'calendar-preview-'+width+'.png',fullPage:true});console.log('UI PASS',width);await p.close();
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
