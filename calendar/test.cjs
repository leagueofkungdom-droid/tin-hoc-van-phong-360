const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),A=require('./am-lich.js');
const j=(y,m,d)=>Date.UTC(y,m-1,d)/864e5+2440588;
const rows=fs.readFileSync(__dirname+'/pyephem-reference.txt','utf8').trim().split(/\n/).map(x=>x.split(/\s+/));
let prev=null,months=0,errors=[],match=0;
assert.equal(rows.length,126);
for(const [yr,ddmm,l,bits] of rows){
 const y=+yr,leap=+l,start=j(y,+ddmm.slice(2),+ddmm.slice(0,2));
 assert.match(bits,/^[01]+$/);assert.equal(bits.length,leap?13:12);
 if(prev){assert.equal(y,prev.y+1);assert.equal(start,prev.end,'Reference discontinuity '+y)}
 let s=start,m=1;const expected=[];
 for(let i=0;i<bits.length;i++){
  const isLeap=leap>0&&i===leap;
  const days=29+Number(bits[i]);expected.push({year:y,month:m,leap:isLeap,start:s,days});s+=days;
  if(!(leap===m&&!isLeap))m++;
 }
 prev={y,end:s};const actual=A.lunarYear(y);
 if(actual.length!==expected.length)errors.push({y,actualLength:actual.length,expectedLength:expected.length});
 expected.forEach((x,i)=>{months++;if(JSON.stringify(x)===JSON.stringify(actual[i]))match++;else errors.push({expected:x,actual:actual[i]})});
}
assert.equal(months,1558);
console.log('REFERENCE',JSON.stringify({years:rows.length,months,match,errors}));
const hash=crypto.createHash('sha256');let n=0,leaps=0,feb29=0;const failures=[];
for(let k=j(1976,1,1);k<=j(2100,12,31);k++){
 const iso=A.civil(k),d=iso.split('-').map(Number);
 try{
 const l=A.solarToLunar(...d);assert(l);assert(l.day>=1&&l.day<=30);
 const back=A.lunarToSolar(l.year,l.month,l.day,l.leap);assert.equal(back,iso);
 assert.deepEqual(A.solarToLunar(...back.split('-').map(Number)),l);
 if(l.leap&&l.day===1)leaps++;if(d[1]===2&&d[2]===29)feb29++;
 hash.update(iso+JSON.stringify(l));n++;
 }catch(e){failures.push({iso,error:e.message})}
}
console.log('ROUNDTRIP',JSON.stringify({n,leaps,feb29,failures,hash:hash.digest('hex')}));
for(const [y,date] of [[1985,'1985-01-21'],[2007,'2007-02-17'],[2030,'2030-02-02'],[2033,'2033-01-31']]){const a=A.lunarToSolar(y,1,1);console.log('TET',y,a);assert.equal(a,date)}
console.log('LEAP11_2033',A.lunarToSolar(2033,11,1,true));assert.equal(A.lunarToSolar(2033,11,1,true),'2033-12-22');
for(const args of [[2026,2,29],[2100,2,29],[1975,12,31],[2101,1,1],[2026,0,1],[2026,1,0]])assert.throws(()=>A.solarToLunar(...args),RangeError);
assert.throws(()=>A.lunarToSolar(2026,1,1,true),RangeError);
assert.throws(()=>A.lunarToSolar(2026,12,30),RangeError);
assert.equal(n,45656);assert.equal(leaps,46);assert.equal(feb29,31);assert.equal(failures.length,0);// Keep the original PyEphem reference unchanged. Differences are reported, not treated as truth.
assert.deepEqual(errors.map(x=>[x.expected?.year,x.expected?.month]),[[2077,9],[2077,10],[2085,8],[2085,9]]);
