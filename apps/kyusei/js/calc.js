/* 九星気学の計算: 年・月・日の星、宮、凶方位・吉方位、傾斜宮、方角 */
(function (root) {
  'use strict';
  var RAW = root.KSETSU || '', Y0 = 1900, Y1 = 2050;
  var BR = '子丑寅卯辰巳午未申酉戌亥', KAN = '甲乙丙丁戊己庚辛壬癸';
  var SN = ['小寒', '立春', '啓蟄', '清明', '立夏', '芒種', '小暑', '立秋', '白露', '寒露', '立冬', '大雪'];
  var DIR = [null, '北', '南西', '東', '南東', '真ん中', '北西', '西', '北東', '南'];         // 定位の数 → 方位
  var ANG = [null, 0, 225, 90, 135, null, 315, 270, 45, 180];
  var EL = [null, '水', '土', '木', '木', '土', '金', '金', '土', '火'];
  var GEN = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' }, KOKU = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };
  function w9(n) { return ((n - 1) % 9 + 9) % 9 + 1; }
  function dn(y, m, d) { return Math.round(Date.UTC(y, m - 1, d) / 864e5); }
  function fromDn(n) { var t = new Date(n * 864e5); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), w: t.getUTCDay(), n: n }; }
  function setsu(y, i) { if (y < Y0 || y > Y1) return null; var s = RAW.substr((y - Y0) * 96 + i * 8, 8); return { m: +s.slice(0, 2), d: +s.slice(2, 4), h: +s.slice(4, 6), mi: +s.slice(6, 8), n: dn(y, +s.slice(0, 2), +s.slice(2, 4)), name: SN[i], y: y, i: i }; }
  // 節月: k=1(寅月、立春から)〜12(丑月、小寒から)、ky=立春で区切った年
  function sm(y, m, d) {
    var n = dn(y, m, d), i, k = -1; for (i = 0; i < 12; i++) if (n >= setsu(y, i).n) k = i;
    var ky = k < 1 ? y - 1 : y, mk = k === -1 ? 11 : k === 0 ? 12 : k;
    var st = k === -1 ? (y > Y0 ? setsu(y - 1, 11) : null) : setsu(y, k), en = k === 11 ? (y < Y1 ? setsu(y + 1, 0) : null) : setsu(y, k + 1);
    return { ky: ky, k: mk, st: st, en: en, on: st && st.n === n ? st : null };
  }
  function yearStar(ky) { return (((10 - ky % 9) % 9) + 9) % 9 + 1; }
  function monthStar(ky, k) { var s = [8, 2, 5][(yearStar(ky) - 1) % 3]; return w9(s - (k - 1)); }
  // 日の星(夏至・冬至に近い甲子で折り返す。閏は210日目の甲午)
  var LEAP = ['1905-12-21', '1917-06-21', '1928-12-20', '1939-12-23', '1951-12-20', '1962-12-22', '1974-06-22', '1985-12-21', '1997-06-21', '2008-12-20', '2020-06-20', '2031-12-20', '2042-12-22'];
  function p(s) { var a = s.split('-'); return dn(+a[0], +a[1], +a[2]); }
  var SW = (function () { var L = LEAP.map(p), o = [], d = p('1899-12-22'), yo = true, end = p('2051-02-01'), pre = false; o.push([d, yo, 1, 0]); while (d < end) { yo = !yo; var lp = !pre && L.indexOf(d + 210) >= 0; d += lp || pre ? 210 : 180; pre = lp; o.push([d, yo, lp ? (yo ? 7 : 3) : yo ? 1 : 9, lp ? 1 : 0]); } return o; })();
  function dayStar(n) { var i = SW.length - 1; while (SW[i][0] > n) i--; var k = n - SW[i][0]; return { s: w9(SW[i][2] + (SW[i][1] ? k : -k)), up: SW[i][1], turn: k === 0, next: SW[i + 1] ? SW[i + 1][0] : null, from: SW[i][0] }; }
  // 暦によって日の星がちがう時期
  var SPLIT = [['1916-12-23', '1917-07-20'], ['1928-05-24', '1929-01-18'], ['1951-05-24', '1952-01-18'], ['2019-11-23', '2020-07-19']].map(function (a) { return [p(a[0]), p(a[1])]; });
  function split(n) { return SPLIT.some(function (a) { return n >= a[0] && n <= a[1]; }); }
  function leap(n) { return LEAP.some(function (a) { return Math.abs(n - p(a)) <= 45; }); }
  function kanshi(n) { var k = ((n + 17) % 60 + 60) % 60; return { t: KAN[k % 10] + BR[k % 12], b: k % 12, k: k }; }
  function yKan(y) { return KAN[((y - 4) % 10 + 10) % 10] + BR[((y - 4) % 12 + 12) % 12]; }
  function pal(star, c) { return w9(star - c + 5); }
  function at(pl, c) { return w9(c + pl - 5); }
  function opp(pl) { return pl === 5 ? 5 : 10 - pl; }
  // その日の三つの盤
  function plates(n) {
    var t = fromDn(n), s = sm(t.y, t.m, t.d), ks = kanshi(n);
    return { t: t, s: s, year: { c: yearStar(s.ky), b: ((s.ky - 4) % 12 + 12) % 12, y: s.ky, kan: yKan(s.ky) }, month: { c: monthStar(s.ky, s.k), b: (s.k + 1) % 12, k: s.k }, day: { c: dayStar(n).s, b: ks.b, kan: ks.t, up: dayStar(n).up } };
  }
  // 角度 → 宮。mode 0: 30度と60度 / 1: 45度ずつ
  function palAt(a, mode) { a = (a % 360 + 360) % 360; if (mode) return [1, 8, 3, 4, 9, 2, 7, 6][Math.floor(((a + 22.5) % 360) / 45)]; return a >= 345 || a < 15 ? 1 : a < 75 ? 8 : a < 105 ? 3 : a < 165 ? 4 : a < 195 ? 9 : a < 255 ? 2 : a < 285 ? 7 : 6; }
  function range(pl, mode) { if (pl === 5) return null; var c = ANG[pl], h = mode ? 22.5 : [1, 3, 7, 9].indexOf(pl) >= 0 ? 15 : 30; return [c - h, c + h]; }
  function edge(a, mode) { var e = mode ? [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5] : [15, 75, 105, 165, 195, 255, 285, 345], b = 999, w = 0; a = (a % 360 + 360) % 360; e.forEach(function (x) { var d = Math.abs(x - a); d = Math.min(d, 360 - d); if (d < b) { b = d; w = x; } }); return { d: b, at: w }; }
  // 盤ごとの、避けるとされる方位。kind: all=だれでも me=本人
  function bad(pt, unit, me) {
    var o = [], five = pal(5, pt.c), brk = (pt.b + 6) % 12, push = function (pl, id, n, who, lv) { if (pl !== 5) o.push({ p: pl, id: id, n: n, who: who, lv: lv }); };
    if (five !== 5) { push(five, 'goou', '五黄殺', 'all', 2); push(opp(five), 'anken', '暗剣殺', 'all', 2); }
    var a = brk * 30; o.push({ p: palAt(a, 0), id: 'ha', n: unit + '破', who: 'all', lv: 2, a: a, b: BR[brk] });
    if (me && me.h) { var h = pal(me.h, pt.c); if (h !== 5) { push(h, 'honmei', '本命殺', 'me', 2); push(opp(h), 'teki', '本命的殺', 'me', 2); } }
    if (me && me.g && me.g !== me.h) { var g = pal(me.g, pt.c); if (g !== 5) { push(g, 'getsu', '月命殺', 'me', 1); push(opp(g), 'gteki', '月命的殺', 'me', 1); } }
    return o;
  }
  function kin(s) { var e = EL[s], o = []; for (var i = 1; i < 10; i++) if (i !== 5 && i !== s && (EL[i] === e || GEN[EL[i]] === e || GEN[e] === EL[i])) o.push(i); return o; }
  function good(me) { var a = kin(me.h), b = me.g ? kin(me.g) : a, best = a.filter(function (s) { return b.indexOf(s) >= 0; }); return { all: a, best: best }; }
  function born(y, m, d) { var n = dn(y, m, d), s = sm(y, m, d), h = yearStar(s.ky), g = monthStar(s.ky, s.k), ds = dayStar(n); return { y: y, m: m, d: d, n: n, h: h, g: g, ds: ds.s, sp: split(n), s: s, inc: pal(h, g) }; }
  // 節入りの日に生まれた人の、もう一つの読み(時刻で分ける場合に、その前)
  function before(y, m, d) { var s = sm(y, m, d); if (!s.on) return null; var q = fromDn(dn(y, m, d) - 1), b = born(q.y, q.m, q.d); return { on: s.on, h: b.h, g: b.g }; }
  function rel(a, b) { var x = EL[a], y = EL[b]; return x === y ? 'hi' : GEN[x] === y ? 'give' : GEN[y] === x ? 'take' : KOKU[x] === y ? 'win' : 'lose'; }
  // 地図: メルカトル図法の直線の角度(北が0度、右まわり)と、距離
  var R = Math.PI / 180; function my(l) { return Math.log(Math.tan(Math.PI / 4 + l * R / 2)) / R; }
  function bearing(a, b) { return ((Math.atan2(b.lo - a.lo, my(b.la) - my(a.la)) / R) + 360) % 360; }
  function dist(a, b) { var s = Math.sin((b.la - a.la) * R / 2), t = Math.sin((b.lo - a.lo) * R / 2); return 12742 * Math.asin(Math.sqrt(s * s + Math.cos(a.la * R) * Math.cos(b.la * R) * t * t)); }
  function decl(la, lo) { var x = la - 37, l = lo - 138; return (495.822 + 18.462 * x - 7.726 * l + .007 * x * x - .007 * x * l - .655 * l * l) / 60; }   // 西へのずれ(国土地理院 2020.0)
  function today() { var t = new Date(Date.now() + 9 * 36e5); return dn(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()); }
  root.KC = { Y0: Y0, Y1: Y1, BR: BR, DIR: DIR, ANG: ANG, EL: EL, GEN: GEN, w9: w9, dn: dn, fromDn: fromDn, setsu: setsu, sm: sm, yearStar: yearStar, monthStar: monthStar, dayStar: dayStar, SW: SW, split: split, leap: leap, kanshi: kanshi, yKan: yKan, pal: pal, at: at, opp: opp, plates: plates, palAt: palAt, range: range, edge: edge, bad: bad, kin: kin, good: good, born: born, before: before, rel: rel, bearing: bearing, dist: dist, decl: decl, today: today, my: my };
})(typeof window !== 'undefined' ? window : globalThis);
