/* Âm lịch Việt Nam 1976–2100, UTC+7. Viết từ công thức của J. Meeus, Astronomical Algorithms. */
(g => {
"use strict";
const sin = d => Math.sin(d * Math.PI / 180);
const jdn = (y, m, d) => Date.UTC(y, m - 1, d) / 864e5 + 2440588;
const civil = j => new Date((j - 2440588) * 864e5).toISOString().slice(0, 10);
function deltaT(jd) { // giây, đa thức Espenak–Meeus
  const y = 2000 + (jd - 2451545) / 365.25;
  if (y < 1986) { const t = y - 1975; return 45.45 + 1.067*t - t*t/260 - t**3/718; }
  const t = y - 2000;
  if (y < 2005) return 63.86 + .3345*t - .060374*t*t + .0017275*t**3 + .000651814*t**4 + .00002373599*t**5;
  if (y < 2050) return 62.92 + .32217*t + .005589*t*t;
  return -20 + 32*((y - 1820)/100)**2 - .5628*(2150 - y);
}
// [hệ số, số mũ E, bội M, bội M', bội F]
const TERMS = [[-.4072,0,0,1,0],[.17241,1,1,0,0],[.01608,0,0,2,0],[.01039,0,0,0,2],[.00739,1,-1,1,0],[-.00514,1,1,1,0],[.00208,2,2,0,0],[-.00111,0,0,1,-2],[-.00057,0,0,1,2],[.00056,1,1,2,0],[-.00042,0,0,3,0],[.00042,1,1,0,2],[.00038,1,1,0,-2],[-.00024,1,-1,2,0],[-.00007,0,2,1,0],[.00004,0,0,2,-2],[.00004,0,3,0,0],[.00003,0,1,1,-2],[.00003,0,0,2,2],[-.00003,0,1,1,2],[.00003,0,-1,1,2],[-.00002,0,-1,1,-2],[-.00002,0,1,3,0],[.00002,0,0,4,0]];
const PLANET = [[299.77,.107408,325],[251.88,.016321,165],[251.83,26.651886,164],[349.42,36.412478,126],[84.66,18.206239,110],[141.74,53.303771,62],[207.14,2.453732,60],[154.84,7.30686,56],[34.52,27.261239,47],[207.19,.121824,42],[291.34,1.844379,40],[161.72,24.198154,37],[239.56,25.513099,35],[331.55,3.592518,23]];
const cache = new Map();
function newMoon(k) { // số ngày Julius (lịch Việt Nam) của ngày sóc
  if (cache.has(k)) return cache.get(k);
  const T = k / 1236.85, E = 1 - .002516*T - .0000074*T*T;
  const M = 2.5534 + 29.1053567*k - .0000014*T*T;
  const P = 201.5643 + 385.81693528*k + .0107582*T*T + .00001238*T**3;
  const F = 160.7108 + 390.67050284*k - .0016118*T*T - .00000227*T**3;
  const O = 124.7746 - 1.56375588*k + .0020672*T*T;
  let jde = 2451550.09766 + 29.530588861*k + .00015437*T*T - .00000015*T**3 - .00017*sin(O);
  for (const [c, e, a, b, f] of TERMS) jde += c * E**e * sin(a*M + b*P + f*F);
  PLANET.forEach(([a, b, c], i) => jde += c * 1e-6 * sin(a + b*k - (i ? 0 : .009173*T*T)));
  const day = Math.floor(jde - deltaT(jde)/86400 + 7/24 + .5);
  cache.set(k, day); return day;
}
function sector(j) { // cung 30° của Mặt Trời lúc 00:00 giờ Việt Nam
  let jd = j - .5 - 7/24; jd += deltaT(jd)/86400;
  const T = (jd - 2451545) / 36525, M = 357.52911 + 35999.05029*T - .0001537*T*T;
  const L = 280.46646 + 36000.76983*T + .0003032*T*T
    + (1.914602 - .004817*T)*sin(M) + (.019993 - .000101*T)*sin(2*M) + .000289*sin(3*M)
    - .00569 - .00478*sin(125.04 - 1934.136*T);
  return Math.floor((((L % 360) + 360) % 360) / 30);
}
function month11(y) { // tháng chứa đông chí
  const end = jdn(y, 12, 31); let k = Math.round((end - 2451550.1) / 29.530588861) + 1;
  while (newMoon(k) > end || sector(newMoon(k)) >= 9) k--;
  return k;
}
function segment(y) { // từ tháng 11 năm y-1 đến trước tháng 11 năm y
  const a = month11(y - 1), b = month11(y), out = [];
  let month = 11, year = y - 1, used = false;
  for (let k = a; k < b; k++) {
    const start = newMoon(k), next = newMoon(k + 1); let leap = false;
    if (k > a) {
      if (b - a === 13 && !used && sector(start) === sector(next)) leap = used = true;
      else { month = month % 12 + 1; if (month === 1) year = y; }
    }
    out.push({ year, month, leap, start, days: next - start });
  }
  return out;
}
const years = new Map();
function lunarYear(y) {
  if (!years.has(y)) years.set(y, [...segment(y), ...segment(y + 1)].filter(m => m.year === y));
  return years.get(y);
}
const MIN = jdn(1976, 1, 1), MAX = jdn(2100, 12, 31);
const inRange = j => { if (j < MIN || j > MAX) throw new RangeError("Chỉ hỗ trợ 1976–2100"); };
const CAN = "Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý".split(" ");
const CHI = "Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi".split(" ");
function solarToLunar(y, m, d) {
  const j = jdn(y, m, d);
  if (![y, m, d].every(Number.isInteger) || civil(j) !== `${y}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}`) throw new RangeError("Ngày không hợp lệ");
  inRange(j);
  for (const ly of [y, y - 1]) {
    const x = lunarYear(ly).find(x => j >= x.start && j < x.start + x.days);
    if (x) return { year: ly, month: x.month, day: j - x.start + 1, leap: x.leap,
      canChiYear: CAN[(ly + 6) % 10] + " " + CHI[(ly + 8) % 12],
      canChiMonth: CAN[(ly*12 + x.month + 3) % 10] + " " + CHI[(x.month + 1) % 12],
      canChiDay: CAN[(j + 9) % 10] + " " + CHI[(j + 1) % 12] };
  }
}
function lunarToSolar(y, m, d, leap = false) {
  const x = [y, m, d].every(Number.isInteger) && y >= 1975 && y <= 2100 && lunarYear(y).find(x => x.month === m && x.leap === leap);
  if (!x || d < 1 || d > x.days) throw new RangeError("Ngày âm không tồn tại");
  const j = x.start + d - 1; inRange(j); return civil(j);
}
const api = { solarToLunar, lunarToSolar, lunarYear, civil };
if (typeof module !== "undefined") module.exports = api; else g.AmLich = api;
})(globalThis);
