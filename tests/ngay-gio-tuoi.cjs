const assert=require('node:assert/strict'),N=require('../calendar/ngay-gio-tuoi.js');
assert.equal(N.age('2000-02-29','2025-02-28').years,24);assert.equal(N.age('2000-02-29','2025-03-01').years,25);assert.equal(N.age('2026-02-16','2026-02-17').ageMu,2);assert.equal(N.age('2026-02-17','2026-02-17').ageMu,1);assert.equal(N.age('1950-01-01','2026-12-24').years,76);assert.equal(N.age('1950-01-01','2026-12-24').ageMu,null);assert.equal(N.fromLunar(2033,11,1,true),'2033-12-22');assert.throws(()=>N.age('2026-02-30','2026-03-01'));assert.throws(()=>N.age('2026-02-20','2026-02-19'));let n=0,checked=0;for(let t=Date.UTC(1976,0,1);t<Date.UTC(2101,0,1);t+=864e5){const s=new Date(t).toISOString().slice(0,10),x=N.dayInfo(s);assert.equal(x.hours.filter(h=>h.group==='Hoàng đạo').length,6);assert.equal(new Set(x.hours.map(h=>h.name)).size,12);if(x.lunar.canChiDay==='Giáp Tý'){assert.deepEqual(x.hours.filter(h=>h.group==='Hoàng đạo').map(h=>h.branch),['Tý','Sửu','Mão','Ngọ','Thân','Dậu']);checked++}n++}assert.equal(n,45656);assert(N.month(2027,2,{weekend:true,group:'Hoàng đạo'}).every(x=>[0,6].includes(x.weekday)&&x.day.group==='Hoàng đạo'));console.log('AGE AND DATE PASS',n,checked,'Giap Ty checks');
// IV-A acceptance: both input modes, boundary and shared data contract.
const A=require('../calendar/am-lich.js'),P=(s,r,time)=>N.birthProfile({calendar:'solar',date:s,time},r);
assert.equal(P('2026-02-16','2026-02-17').yearInfo.canChi,'Ất Tỵ');
assert.equal(P('2026-02-17','2026-02-17').yearInfo.napAm,'Thiên Hà Thủy');
assert.equal(P('1984-02-02','2026-02-17').yearInfo.napAm,'Hải Trung Kim');
assert.equal(P('2000-02-29','2025-03-01').civilAge.years,25);
assert.equal(P('2000-02-29','2025-02-28').civilAge.years,24);
assert.equal(P('2024-01-31','2024-02-29').civilAge.months,1);
assert.equal(P('2024-01-31','2024-02-29').civilAge.days,0);
assert.equal(P('2026-02-17','2026-02-17','23:00').hourCanChi,A.canChiHour(2026,2,17,23));
assert.equal(P('2026-02-17','2026-02-17').hourCanChi,null);
assert.equal(P('1950-01-01','2026-12-24').yearInfo,null);
assert.throws(()=>P('1900-02-29','2026-02-17'));
assert.throws(()=>P('2026-02-17','2026-02-17','24:00'));
assert.throws(()=>N.normalize({calendar:'lunar',year:2026,month:1,day:1}));
assert.throws(()=>N.normalize({calendar:'lunar',year:2026,month:1,day:1,leap:true}));
let total=0,leapDays=0;for(let n=Date.UTC(1976,0,1);n<Date.UTC(2101,0,1);n+=864e5){
 const s=new Date(n).toISOString().slice(0,10),x=P(s,s),l=x.lunar,q=N.birthProfile({calendar:'lunar',year:l.year,month:l.month,day:l.day,leap:l.leap},s);
 assert.deepEqual(q,x);assert.equal(x.civilAge.totalDays,0);assert.equal(x.nominalAge,1);assert.equal(x.yearInfo.canChi,l.canChiYear);
 const m=N.lunarMonths(l.year).find(v=>v.month===l.month&&v.leap===l.leap);assert(m&&m.first<=l.day&&l.day<=m.last);if(l.leap)leapDays++;total++;
}
assert.equal(total,45656);assert(leapDays>0);
for(let i=0;i<60;i++){const x=N.yearInfo(1984+i);assert.equal(x.cycleIndex,i);if(i%2)assert.equal(x.napAm,N.yearInfo(1983+i).napAm)}
console.log('IV-A PASS',JSON.stringify({days:total,leapDays,cycle:60}));