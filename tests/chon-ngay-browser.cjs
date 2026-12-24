const assert=require("node:assert/strict");
const {chromium,webkit,devices}=require("playwright");
const base=process.env.CN_BASE_URL||"http://127.0.0.1:8765/";
(async()=>{for(const [name,type,options] of [["Desktop Chromium",chromium,{viewport:{width:1440,height:900}}],["iPhone 13 WebKit",webkit,{...devices["iPhone 13"]}],["iPhone SE WebKit",webkit,{...devices["iPhone SE"]}]]){
const browser=await type.launch({headless:true});try{const page=await browser.newPage(options),errors=[];page.on("pageerror",e=>errors.push(e.message));
await page.goto(new URL("chon-ngay.html",base).href,{waitUntil:"load"});await page.locator("#cn-activity option").last().waitFor({state:"attached"});assert.equal(await page.locator("#cn-activity option").count(),7);
const month=async s=>{await page.locator("#cn-month").evaluate((el,s)=>{el.value=s;el.dispatchEvent(new Event("change",{bubbles:true}))},s);await page.locator("#cn-form button").click()};
await month("2027-03");assert.equal(await page.locator(".cn-card").count(),31);
assert.equal(await page.locator(".cn-U").count(),0);
await page.locator("#cn-activity").selectOption("3");await page.locator("#cn-status").selectOption("Y");
assert.ok(await page.locator(".cn-card").count()>0);assert.equal(await page.locator(".cn-card").count(),await page.locator(".cn-Y").count());
await page.locator("#cn-status").selectOption("K");assert.ok(await page.locator(".cn-card").count()>0);assert.equal(await page.locator(".cn-card").count(),await page.locator(".cn-K,.cn-G").count());
await page.locator("#cn-status").selectOption("all");await page.locator("#cn-weekend").check();assert.equal(await page.locator(".cn-card").count(),8);
await page.locator("#cn-weekend").uncheck();await page.locator(".cn-card details summary").first().click();assert.equal(await page.locator(".cn-card details").first().locator("li").count(),6);
assert.ok(await page.locator(".cn-card details").first().evaluate(e=>e.open));
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),"horizontal overflow");
for(let m=1;m<=12;m++){const s="2027-"+String(m).padStart(2,"0");await month(s);assert.equal(await page.locator(".cn-card").count(),new Date(2027,m,0).getDate());assert.ok(await page.evaluate(m=>ChonNgay.month(2027,m).every(d=>d.available),m));for(let a=0;a<7;a++){await page.locator("#cn-activity").selectOption(String(a));const expected=await page.evaluate(({m,a})=>ChonNgay.month(2027,m).filter(d=>!d.truc.nearMidnight&&d.states[a]==="Y").length,{m,a});await page.locator("#cn-status").selectOption("Y");assert.equal(await page.locator(".cn-card").count(),expected);assert.equal(await page.locator(".cn-card").count(),await page.locator(".cn-Y").count());await page.locator("#cn-status").selectOption("all");}}
await month("2027-01");await page.locator("#cn-status").selectOption("all");const url=await page.locator(".cn-card a").first().getAttribute("href");await page.locator(".cn-card a").first().click();await page.waitForURL("**/ngay-gio-tuoi.html?date=2027-01-01#tra-ngay");assert.ok(url.includes("2027-01-01"));assert.equal(await page.locator("#lookup-date").inputValue(),"2027-01-01");
assert.ok(await page.locator("#age-form").count());assert.deepEqual(errors,[]);console.log(name+" PASS");
}finally{await browser.close()}}})().catch(e=>{console.error(e);process.exitCode=1});