// Test-only instrumentation: do not alter the shipped source file or its exports.
const fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(__dirname+'/am-lich.js','utf8')
 .replace('cache.set(k, day); return day;','cache.set(k, day); return {k,jde,deltaT:deltaT(jde),day};')
 .replace('const api = { solarToLunar, lunarToSolar, lunarYear, civil, solarTerms, canChiHour };','const api = {newMoon,sector};');
const sandbox={module:{exports:{}}};vm.runInNewContext(src,sandbox);
const A=sandbox.module.exports, input=JSON.parse(fs.readFileSync(0,'utf8'));
console.log(JSON.stringify({moons:input.moons.map(k=>A.newMoon(k)),sectors:input.days.map(j=>A.sector(j))}));
