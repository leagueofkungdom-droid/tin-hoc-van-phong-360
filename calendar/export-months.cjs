const A=require('./am-lich.js');console.log(JSON.stringify(Array.from({length:126},(_,i)=>A.lunarYear(1975+i)).flat()));
