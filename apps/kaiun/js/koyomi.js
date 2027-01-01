/* 暦の計算(KY)。天体の位置と旧暦は calc.js(MC)。日付はすべて日本時間の通し番号 n。
   節月は「節入りの日をまるごと新しい節月」として数える。不成就日と六曜だけが旧暦の月日で決まる */
(function (root) {
  'use strict';
  var M = root.MC || (typeof require === 'function' ? require('./calc.js') : null);
  var ST = '甲乙丙丁戊己庚辛壬癸', BR = '子丑寅卯辰巳午未申酉戌亥', RO = ['大安', '赤口', '先勝', '友引', '先負', '仏滅'];
  var SY = ['きのえ', 'きのと', 'ひのえ', 'ひのと', 'つちのえ', 'つちのと', 'かのえ', 'かのと', 'みずのえ', 'みずのと'], BY = ['ね', 'うし', 'とら', 'う', 'たつ', 'み', 'うま', 'ひつじ', 'さる', 'とり', 'いぬ', 'い'];
  var CH = '建除満平定執破危成納開閉', XIU = '角亢氐房心尾箕斗牛女虚危室壁奎婁胃昴畢觜参井鬼柳星張翼軫';
  var TN = ['春分', '清明', '穀雨', '立夏', '小満', '芒種', '夏至', '小暑', '大暑', '立秋', '処暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至', '小寒', '大寒', '立春', '雨水', '啓蟄'];
  // 節月ごとの表(1=立春から)。一粒万倍日・三隣亡・母倉日・受死日・十死日・帰忌日・血忌日は日の十二支、月徳日は十干
  var TB = { ichi: '丑午 酉寅 子卯 卯辰 巳午 酉午 子未 卯申 酉午 酉戌 亥子 卯子', sanrin: '亥 寅 午 亥 寅 午 亥 寅 午 亥 寅 午', boso: '子亥 子亥 巳午 寅卯 寅卯 巳午 丑辰未戌 丑辰未戌 巳午 申酉 申酉 巳午', jushi: '戌 辰 亥 巳 子 午 丑 未 寅 申 卯 酉', juushi: '酉 巳 丑 酉 巳 丑 酉 巳 丑 酉 巳 丑', kiko: '丑 寅 子 丑 寅 子 丑 寅 子 丑 寅 子', chiimi: '丑 未 寅 申 卯 酉 辰 戌 巳 亥 午 子' };
  for (var t0 in TB) TB[t0] = TB[t0].split(' ');
  var TOKU = '丙甲壬庚', TENSHA = [14, 30, 44, 0];
  function ks(s) { var o = {}; s.split(' ').forEach(function (x) { for (var i = 0; i < 60; i++) if (ST[i % 10] + BR[i % 12] === x) o[i] = 1; }); return o; }
  var TENON = ks('甲子 乙丑 丙寅 丁卯 戊辰 己卯 庚辰 辛巳 壬午 癸未 己酉 庚戌 辛亥 壬子 癸丑'), DAIMYO = ks('己巳 庚午 辛未 壬申 癸酉 丁丑 己卯 壬午 甲申 丁亥 壬辰 乙未 壬寅 甲辰 乙巳 丙午 丁未 己酉 庚戌 辛亥 丙辰 戊午 己未 庚申 辛酉'), KAMI = ks('乙丑 丁卯 己巳 庚午 壬申 癸酉 丁丑 己卯 壬午 甲申 乙酉 戊子 辛卯 甲午 丙申 丁酉 己亥 庚子 辛丑 癸卯 乙巳 丙午 丁未 戊申 己酉 辛亥 壬子 乙卯 戊午 己未 庚申 辛酉 癸亥');
  var FUJO = { 1: 3, 2: 2, 3: 1, 4: 4, 5: 5, 6: 6 };
  var KEYS = ['tensha', 'ichi', 'taian', 'tora', 'mi', 'tsuchinotomi', 'kinoene', 'new', 'full', 'fujo', 'koshin', 'inu', 'kishuku', 'tenon', 'boso', 'tsukitoku', 'daimyo', 'kamiyoshi', 'sanrin', 'jushi', 'juushi', 'kiko', 'chiimi', 'hassen', 'jippo', 'tenichi', 'doyo', 'butsu', 'shakku', 'tomo', 'sensho', 'senbu'];

  function mod(a, b) { return ((a % b) + b) % b; }
  function kan(n) { return mod(n + 17, 60); }                            // 1970-01-01 = 辛巳(17)。甲子=0
  function kn(i) { return ST[i % 10] + BR[i % 12]; }
  function kny(i) { return SY[i % 10] + (i % 2 ? '' : '') + '・' + BY[i % 12]; }

  /* 二十四節気: 太陽の黄経が15度の倍数になる時刻 */
  var tc = {};
  function slon(ms) { return M.A.SunPosition(M.A.MakeTime(new Date(ms))).elon; }
  function termAt(lon, a) { var b = a + 6 * M.D, x; a -= 6 * M.D; while (b - a > 500) { x = (a + b) / 2; if (M.dif(slon(x), lon) < 0) a = x; else b = x; } return (a + b) / 2; }
  var FX = { '2024-13': -1, '2024-14': -1, '2024-16': -1, '2024-23': 1, '2025-2': -1, '2025-5': -1, '2025-14': 1, '2025-17': -1, '2026-10': -1, '2026-16': -1, '2026-17': -1, '2026-18': -1, '2026-19': -1, '2026-20': -1, '2026-21': -1, '2027-2': -1, '2027-3': -1, '2027-7': 1, '2027-10': 1, '2027-17': 1, '2028-7': -1, '2028-17': -1, '2028-19': -1, '2028-21': -1 };   // 国立天文台の発表と、秒の丸めで1分ちがった時刻を発表の値に合わせる
  function terms(y) {
    if (tc[y]) return tc[y]; var o = [], i; for (i = 0; i < 24; i++) { var lon = mod(285 + i * 15, 360), t = termAt(lon, M.at(M.n2(y, 1, 5), 20) + i * 15.2184 * M.D + Math.sin((i - 5) / 24 * 2 * Math.PI) * 1.9 * M.D); if (FX[y + '-' + i]) t += FX[y + '-' + i] * 6e4; o.push({ n: M.dayOf(Math.floor(t / 6e4 + .5) * 6e4 - 1), t: t, lon: lon, nm: TN[lon / 15] }); } return tc[y] = o;
  }
  // 節月。i 番目の節(小寒=12月節、立春=1月節、…)
  function setsu(n, y) { var t = terms(y), m = 11, i; for (i = 0; i < 24; i += 2) if (t[i].n <= n) m = (i / 2 + 11) % 12 + 1; return m; }   // 1月1日〜小寒の前日は11月節

  /* 国民の祝日(祝日法ができた1948年7月20日から。この先は、いまの法律が変わらないものとして。春分と秋分は天文の計算) */
  var hc = {}, HO = { '1959-04-10': '結婚の儀', '1989-02-24': '大喪の礼', '1990-11-12': '即位礼正殿の儀', '1993-06-09': '結婚の儀', '2019-05-01': '即位の日', '2019-10-22': '即位礼正殿の儀' };
  function hol(y) {
    if (hc[y]) return hc[y]; var o = {}; if (y < 1948) return hc[y] = o;
    var mon = function (m, k) { var a = M.n2(y, m, 1), w = M.ymd(a).w; return a + mod(1 - w, 7) + (k - 1) * 7; }, T = terms(y), put = function (a, b, n, s) { if (y >= a && y <= b) o[n] = s; }, X = 9999, k;
    put(1949, X, M.n2(y, 1, 1), '元日'); put(1949, 1999, M.n2(y, 1, 15), '成人の日'); put(2000, X, mon(1, 2), '成人の日'); put(1967, X, M.n2(y, 2, 11), '建国記念の日'); put(2020, X, M.n2(y, 2, 23), '天皇誕生日'); put(1949, X, T[5].n, '春分の日');
    put(1949, 1988, M.n2(y, 4, 29), '天皇誕生日'); put(1989, 2006, M.n2(y, 4, 29), 'みどりの日'); put(2007, X, M.n2(y, 4, 29), '昭和の日'); put(1949, X, M.n2(y, 5, 3), '憲法記念日'); put(2007, X, M.n2(y, 5, 4), 'みどりの日'); put(1949, X, M.n2(y, 5, 5), 'こどもの日');
    put(1996, 2002, M.n2(y, 7, 20), '海の日'); put(2003, X, y === 2020 ? M.n2(y, 7, 23) : y === 2021 ? M.n2(y, 7, 22) : mon(7, 3), '海の日'); put(2016, X, y === 2020 ? M.n2(y, 8, 10) : y === 2021 ? M.n2(y, 8, 8) : M.n2(y, 8, 11), '山の日');
    put(1966, 2002, M.n2(y, 9, 15), '敬老の日'); put(2003, X, mon(9, 3), '敬老の日'); put(1948, X, T[17].n, '秋分の日'); put(1966, 1999, M.n2(y, 10, 10), '体育の日'); put(2000, 2019, mon(10, 2), '体育の日'); put(2020, X, y === 2020 ? M.n2(y, 7, 24) : y === 2021 ? M.n2(y, 7, 23) : mon(10, 2), 'スポーツの日');
    put(1948, X, M.n2(y, 11, 3), '文化の日'); put(1948, X, M.n2(y, 11, 23), '勤労感謝の日'); put(1989, 2018, M.n2(y, 12, 23), '天皇誕生日'); for (k in HO) if (+k.slice(0, 4) === y) o[M.parse(k)] = HO[k];
    var L = Object.keys(o).map(Number).sort(function (a, b) { return a - b; }), sub = {};
    L.forEach(function (n) { if (M.ymd(n).w === 0 && n >= M.n2(1973, 4, 12)) { var q = n + 1; if (y >= 2007) while (o[q]) q++; if (!o[q]) { o[q] = '振替休日'; sub[q] = 1; } } });
    if (y >= 1986) L.forEach(function (n) { if (o[n + 2] && !sub[n + 2] && !o[n + 1] && M.ymd(n + 1).w !== 0) o[n + 1] = '国民の休日'; });
    return hc[y] = o;
  }

  /* 一日 */
  var dc = {};
  function day(n) {
    if (dc[n]) return dc[n];
    var q = M.ymd(n), k = kan(n), b = BR[k % 12], g = ST[k % 10], T = terms(q.y), sm = setsu(n, q.y), sea = Math.floor((sm - 1) / 3), l = M.lmonth(n), f = {}, i;
    var x = { n: n, y: q.y, m: q.m, d: q.d, w: q.w, k: k, kn: kn(k), ky: SY[k % 10] + BY[k % 12], br: k % 12, sm: sm, sea: sea, l: l, ro: l ? mod(l.m + l.d, 6) : null, ch: mod(k % 12 - (sm + 1), 12), xi: mod(n + 7, 28), hol: hol(q.y)[n] || '', term: null, f: f, ev: [] };
    for (i = 0; i < 24; i++) if (T[i].n === n) x.term = T[i];
    if (k === TENSHA[sea]) f.tensha = 1; if (TB.ichi[sm - 1].indexOf(b) >= 0) f.ichi = 1;
    if (b === '寅') f.tora = 1; if (b === '巳') f.mi = 1; if (b === '戌') f.inu = 1; if (k === 5) f.tsuchinotomi = 1; if (k === 0) f.kinoene = 1; if (k === 56) f.koshin = 1;
    if (x.xi === 22) f.kishuku = 1; if (TENON[k]) f.tenon = 1; if (DAIMYO[k]) f.daimyo = 1; if (KAMI[k]) f.kamiyoshi = 1; if (TOKU[(sm - 1) % 4] === g) f.tsukitoku = 1;
    ['boso', 'sanrin', 'jushi', 'juushi', 'kiko', 'chiimi'].forEach(function (z) { if (TB[z][sm - 1].indexOf(b) >= 0) f[z] = 1; });
    if (k >= 48 && [49, 52, 54, 58].indexOf(k) < 0) f.hassen = 1; if (k >= 20 && k <= 29) f.jippo = 1; if (k >= 29 && k <= 44) f.tenichi = 1;
    var L = mod(slon(M.at(n + 1) - 1), 360), L0 = mod(slon(M.at(n)), 360); if (L % 90 >= 27 && L % 90 < 45 && !(x.term && x.term.lon % 90 === 45)) { f.doyo = 1; if (L0 % 90 < 27) x.doyoIn = 1; }
    if (f.doyo && [['巳午酉'], ['卯辰申'], ['未酉亥'], ['寅卯巳']][sea][0].indexOf(b) >= 0) x.mabi = 1;
    var p = M.phaseOn(n); if (p && p.k === 'new') { f['new'] = 1; x.pt = p.t; } if (p && p.k === 'full') { f.full = 1; x.pt = p.t; }
    if (l) { f[['taian', 'shakku', 'sensho', 'tomo', 'senbu', 'butsu'][x.ro]] = 1; if (mod(l.d - FUJO[(l.m - 1) % 6 + 1], 8) === 0 && l.d >= FUJO[(l.m - 1) % 6 + 1]) f.fujo = 1; }
    if (q.m === 1) { if (f.tora && q.d <= 12) x.ev.push('初寅'); if (f.mi && q.d <= 12) x.ev.push('初巳'); } if (q.m === 2 && b === '午' && q.d <= 12) x.ev.push('初午'); if (q.m === 11 && b === '酉') x.ev.push(q.d <= 12 ? '一の酉' : q.d <= 24 ? '二の酉' : '三の酉');
    return dc[n] = x;
  }
  function year(y) { var o = [], a = M.n2(y, 1, 1), b = M.n2(y + 1, 1, 1); for (; a < b; a++) o.push(day(a)); return o; }
  function next(fn, n, max) { for (var i = 0; i <= (max || 800); i++) { var x = day(n + i); if (fn(x)) return x; } return null; }

  root.KY = { M: M, ST: ST, BR: BR, RO: RO, SY: SY, BY: BY, CH: CH, XIU: XIU, TB: TB, KEYS: KEYS, kan: kan, kn: kn, terms: terms, setsu: setsu, hol: hol, day: day, year: year, next: next, mod: mod };
  if (typeof module === 'object') module.exports = root.KY;
})(typeof window === 'object' ? window : globalThis);
