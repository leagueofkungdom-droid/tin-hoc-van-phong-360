const assert=require('node:assert/strict'),A=require('./am-lich.js'),C=require('./culture.js');
let total=0;
for(let y=1976;y<=2100;y++){const t=A.solarTerms(y);assert.equal(t.length,24);assert.equal(new Set(t.map(x=>x.longitude)).size,24);
 for(let i=0;i<t.length;i++){assert(t[i].local.startsWith(String(y)));if(i)assert(t[i].tt>t[i-1].tt);total++}}
assert.equal(total,3000);
for(const [y,m,d,expected] of [[2026,2,17,'Tết Nguyên đán (mùng 1)'],[2026,4,26,'Giỗ Tổ Hùng Vương'],[2020,10,1,'Tết Trung thu'],[2026,9,2,'Quốc khánh']])assert(C.observances(y,m,d,A.solarToLunar(y,m,d)).includes(expected));
assert.deepEqual(C.observances(2033,12,22,{day:1,month:11,leap:true}),['Ngày thành lập Quân đội nhân dân Việt Nam']);
assert(!C.observances(2025,7,25,{day:5,month:5,leap:true}).includes('Tết Đoan ngọ'));
for(let h=0;h<24;h++){assert.equal(A.canChiHour(2026,2,17,h).split(' ').at(-1),'Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi'.split(' ')[Math.floor((h+1)/2)%12])}
assert.equal(A.canChiHour(2026,2,17,23,59),A.canChiHour(2026,2,17,0));
assert.notEqual(A.canChiHour(2026,2,17,23,59),A.canChiHour(2026,2,18,0));
assert.throws(()=>A.canChiHour(2026,2,17,24),RangeError);
console.log('IB PASS',total,'solar terms, hour boundaries, observances');
