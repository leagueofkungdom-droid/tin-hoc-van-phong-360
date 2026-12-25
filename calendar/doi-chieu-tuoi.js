// IV-C: traditional birth-year relationships, no predictive scoring.
(g=>{"use strict";
const A=typeof module!=="undefined"?require("./am-lich.js"):g.AmLich,N=typeof module!=="undefined"?require("./ngay-gio-tuoi.js"):g.NgayGioTuoi;
const mod=(x,n)=>(x%n+n)%n,E=["Mộc","Hỏa","Thổ","Kim","Thủy"],chi="Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi".split(" ");
const groups=[[0,4,8],[1,5,9],[2,6,10],[3,7,11]],ge=["Thủy","Kim","Hỏa","Mộc"],hop=[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]],hai=[[0,7],[1,6],[2,5],[3,4],[8,11],[9,10]],pha=[[0,9],[1,4],[2,11],[3,6],[5,8],[7,10]],hinh=[[0,3],[3,0],[2,5],[5,8],[8,2],[1,10],[10,7],[7,1],[4,4],[6,6],[9,9],[11,11]];
const pair=(p,a,b)=>p.some(([i,j])=>i===a&&j===b||i===b&&j===a);
function elementRelation(a,b){const x=E.indexOf(a),y=E.indexOf(b);if(x<0||y<0)throw RangeError("Ngũ hành không hợp lệ.");const d=mod(y-x,5);return {kind:["same","a-generates-b","a-overcomes-b","b-overcomes-a","b-generates-a"][d],text:d===0?a+" đồng hành "+b:d===1?a+" sinh "+b:d===2?a+" khắc "+b:d===3?b+" khắc "+a:b+" sinh "+a};}
function yearProfile(year){if(!Number.isInteger(year)||year<1900||year>2100)throw RangeError("Năm âm phải từ 1900 đến 2100.");return {...N.yearInfo(1984+mod(year-1984,60)),year};}
function profile(input){if(!input||typeof input!=="object")throw TypeError("Thiếu thông tin năm sinh.");if(input.mode==="year")return {...yearProfile(input.year),mode:"year",solar:null};if(input.mode==="solar"){if(typeof input.date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(input.date))throw RangeError("Chọn ngày sinh dương lịch.");const [y,m,d]=input.date.split("-").map(Number),l=A.solarToLunar(y,m,d);return {...yearProfile(l.year),mode:"solar",solar:input.date,lunar:{day:l.day,month:l.month,leap:l.leap,year:l.year},nearMidnight:A.nearMidnightMonth(input.date)};}throw RangeError("Chọn cách nhập hợp lệ.");}
function branchOpposite(a,b){const x=chi.indexOf(a),y=chi.indexOf(b);if(x<0||y<0)throw RangeError("Địa chi không hợp lệ.");return mod(x-y,12)===6;}
function compare(a,b){const A=profile(a),B=profile(b),x=A.chiIndex,y=B.chiIndex,relations=[],add=(id,label,text)=>relations.push({id,label,text});
if(A.canIndex===B.canIndex)add("same-can","Cùng thiên can",A.can);
if(mod(A.canIndex-B.canIndex,10)===5)add("can-hop","Thiên can hợp",A.can+" – "+B.can+" là một cặp ngũ hợp; không mặc định hóa hành.");
if(x===y)add("same-chi","Cùng địa chi",A.chi);
if(pair(hop,x,y))add("luc-hop","Lục hợp",A.chi+" – "+B.chi);
const i=groups.findIndex(g=>g.includes(x)&&g.includes(y)&&x!==y);
if(i>=0)add("tam-hop","Cùng nhóm Tam hợp",groups[i].map(k=>chi[k]).join(" – ")+" (hành "+ge[i]+"); hai chi, chưa đủ bộ ba.");
if(branchOpposite(A.chi,B.chi))add("xung","Lục xung",A.chi+" – "+B.chi);
if(pair(hai,x,y))add("hai","Lục hại",A.chi+" – "+B.chi);
if(pair(pha,x,y))add("pha","Lục phá",A.chi+" – "+B.chi+" (bảng sáu cặp thông dụng; có dị bản).");
const ab=hinh.some(([i,j])=>i===x&&j===y),ba=hinh.some(([i,j])=>i===y&&j===x);
if(ab||ba)add("hinh",x===y?"Tự hình":"Tương hình",x===y?A.chi+" – "+B.chi:ab&&ba?A.chi+" và "+B.chi+" hình nhau":ab?A.chi+" hình "+B.chi:B.chi+" hình "+A.chi);
return {a:A,b:B,relations,elements:[{label:"Hành thiên can",a:A.canElement,b:B.canElement,...elementRelation(A.canElement,B.canElement)},{label:"Hành địa chi",a:A.chiElement,b:B.chiElement,...elementRelation(A.chiElement,B.chiElement)},{label:"Hành nạp âm",a:A.napAmElement,b:B.napAmElement,...elementRelation(A.napAmElement,B.napAmElement)}],sameNapAm:A.napAmIndex===B.napAmIndex};}
const api={profile,compare,elementRelation,branchOpposite};if(typeof module!=="undefined")module.exports=api;else g.DoiChieuTuoi=api;
})(globalThis);