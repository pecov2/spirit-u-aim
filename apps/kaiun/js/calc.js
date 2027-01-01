/* 月の計算。天体の位置は Astronomy Engine(MIT License, Don Cross)。
   月の出入りは国立天文台と同じきまり: 月の中心、大気差35分8秒、標高0m、見る人の場所からの見え方。日の出入りは太陽の上のふち。日付はすべて日本時間 */
(function (root) {
  'use strict';
  var A = root.Astronomy || (typeof require === 'function' ? require('./astronomy.js') : null), R = Math.PI / 180, H = 36e5, D = 864e5, JST = 9 * H, REF = 35.1333 / 60, WD = '日月火水木金土';
  var sin = function (x) { return Math.sin(x * R); }, cos = function (x) { return Math.cos(x * R); };
  function rev(x) { return ((x % 360) + 360) % 360; }
  function dif(a, b) { return rev(a - b + 180) - 180; }
  function T(ms) { return A.MakeTime(new Date(ms)); }

  // 地球の自転のおくれ ΔT(秒)。2005年からの実測に合わせ、先の年はゆるやかに標準の式へつなぐ
  var DT = [64.7, 66.1, 67.6, 69.4, 69.1];
  A.SetDeltaTFunction(function (u) { var y = 2000 + u / 365.2425, e = A.DeltaT_EspenakMeeus(u), k; if (y < 2005) return e; if (y < 2025) { k = Math.floor((y - 2005) / 5); return DT[k] + (DT[k + 1] - DT[k]) * ((y - 2005) / 5 - k); } k = Math.min(1, (y - 2025) / 76); return 69.1 + (e - 69.1) * k * k; });

  /* ---- 日付(日本時間の通し番号 n = 1970-01-01 からの日数) ---- */
  function n2(y, m, d) { return Math.round(Date.UTC(y, m - 1, d) / D); }
  function ymd(n) { var x = new Date(n * D); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate(), w: x.getUTCDay() }; }
  function key(n) { return new Date(n * D).toISOString().slice(0, 10); }
  function parse(k) { var a = /^(\d{4})-(\d\d?)-(\d\d?)$/.exec(k || ''); if (!a) return null; var n = n2(+a[1], +a[2], +a[3]), q = ymd(n); return q.m === +a[2] && q.d === +a[3] ? n : null; }
  function at(n, h) { return n * D - JST + (h || 0) * H; }             // 日付 n の h 時(日本時間)の ms
  function dayOf(ms) { return Math.floor((ms + JST) / D); }
  function hOf(ms, n) { return (ms - at(n, 0)) / H; }                   // 日付 n の 0 時からの時間
  function hm(ms) { var t = Math.floor((ms + JST) / 6e4 + .5), x = ((t % 1440) + 1440) % 1440; return Math.floor(x / 60) + ':' + ('0' + x % 60).slice(-2); }
  function md(n, w) { var q = ymd(n); return q.m + '月' + q.d + '日' + (w ? '(' + WD[q.w] + ')' : ''); }

  /* ---- 朔弦望 ---- */
  var S = 29.530588853, lun = {}, NEW0 = Date.UTC(2000, 0, 6, 18, 14);
  var AB = .00569;                                                      // 太陽の光行差(20.5秒角)。暦の計算では「見かけの位置」を使うため
  function phaseAt(ms) { return rev(A.MoonPhase(T(ms)) + AB); }                   // 0=新月 90=上弦 180=満月
  var FIX = [21047679,21282029,21463297,26704840,29553699,29564723,29681881,29977619,30020335,30043198,30063197,30074969,30638595];   // 国立天文台の発表と、秒の丸めで1分ちがった時刻(分)。発表の値に合わせる
  function lunation(k) {                                                // k 番目(2000年1月6日の新月が0): 新月・上弦・満月・下弦の時刻
    if (lun[k]) return lun[k]; var c = NEW0 + k * S * D, o = [];
    for (var i = 0; i < 4; i++) { var g = A.SearchMoonPhase(i ? i * 90 - AB : 360 - AB, T(c + (i * S / 4 - 2) * D), 5); var t = g.date.getTime(); FIX.forEach(function (f) { if (Math.abs(f * 6e4 - t) < 6e4) t = f * 6e4; }); o.push(t); }
    return lun[k] = o;
  }
  function lunK(ms) { var k = Math.round((ms - NEW0) / (S * D)); while (lunation(k)[0] > ms) k--; while (lunation(k + 1)[0] <= ms) k++; return k; }
  function lunOfDay(n) { return lunK(at(n + 1) - 1); }                 // 日付 n をふくむ旧暦の月(新月の日が一日)
  function age(ms) { return (ms - lunation(lunK(ms))[0]) / D; }
  function noonAge(n) { return Math.round(age(at(n, 12)) * 10) / 10; }
  function lday(n) { return n - dayOf(lunation(lunOfDay(n))[0]) + 1; } // 旧暦の何日か
  var F = ['new', 'fq', 'full', 'lq'];
  function phaseOn(n) { var k = lunOfDay(n), o = null; [k - 1, k].forEach(function (j) { lunation(j).forEach(function (t, i) { if (dayOf(t) === n) o = { k: F[i], t: t, i: i }; }); }); return o; }
  function nextPhase(i, ms) { var k = lunK(ms) - 1; while (lunation(k)[i] < ms) k++; return lunation(k)[i]; }
  function prevPhase(i, ms) { var k = lunK(ms) + 1; while (lunation(k)[i] > ms) k--; return lunation(k)[i]; }

  /* ---- 旧暦の月の名(1900〜2032年。宿曜占星術のページと同じ表) ---- */
  var LU = root.LUNAR, L0 = null, LM = [];
  function lmonth(n) {
    if (!LU) return null; if (L0 == null) { L0 = n2(LU.y0[0], LU.y0[1], LU.y0[2]); var s = L0, m = LU.m0, i; for (i = 0; i < LU.len.length; i++) { var lp = LU.leap.indexOf(i) >= 0; if (i && !lp) m = m % 12 + 1; LM.push([s, m, lp]); s += LU.len[i] === '1' ? 30 : 29; } LM.push([s, 0, 0]); }
    if (n < L0) return null; if (n >= LM[LM.length - 1][0]) return lrule(n); var a = 0, b = LM.length - 1; while (b - a > 1) { var c = (a + b) >> 1; if (LM[c][0] <= n) a = c; else b = c; } return { m: LM[a][1], leap: !!LM[a][2], d: n - LM[a][0] + 1 };
  }
  // 表のあと(2033年から)は、中気で月の名を決める。2033年8月25日〜2034年3月19日は、国の決まりがなく、月の名が分かれるので出さない(2033年問題)
  var sui = {}, Q0 = n2(2033, 8, 25), Q1 = n2(2034, 3, 20);
  function slon(ms) { return A.SunPosition(T(ms)).elon; }
  function solst(y) { var a = at(n2(y, 12, 19)), b = at(n2(y, 12, 25)); while (b - a > 1e3) { var m = (a + b) / 2; if (dif(slon(m), 270) < 0) a = m; else b = m; } return dayOf(a); }
  function suiOf(y) {                                                     // 冬至をふくむ月(11月)から、つぎの冬至の月まで
    if (sui[y]) return sui[y]; var k0 = lunOfDay(solst(y)), k1 = lunOfDay(solst(y + 1)), leap = k1 - k0 === 13, o = [], m = 10, u = !leap; for (var k = k0; k < k1; k++) { var s = dayOf(lunation(k)[0]), e = dayOf(lunation(k + 1)[0]), a = Math.floor(rev(slon(at(s))) / 30), b = Math.floor(rev(slon(at(e))) / 30), lp = !u && a === b && k > k0; if (lp) u = true; else m = m % 12 + 1; o.push([s, m, lp]); }
    return sui[y] = o;
  }
  function lrule(n) { if (n >= Q0 && n < Q1) return null; var y = ymd(n).y, l = suiOf(y); if (l[0][0] > n) l = suiOf(y - 1); for (var i = l.length - 1; i >= 0; i--) if (l[i][0] <= n) return { m: l[i][1], leap: l[i][2], d: n - l[i][0] + 1 }; return null; }
  function lunarDate(y, m, d) { for (var n = n2(y, 1, 20), e = n2(y + 1, 2, 25); n < e; n++) { var q = lmonth(n); if (!q) { if (m >= 8 && n > n2(y, 8, 1)) return null; continue; } if (q.m === m && !q.leap && q.d === d) return n; } return null; }

  /* ---- 空のどこにいるか ---- */
  function ob(p) { return new A.Observer(p[0], p[1], 0); }
  function hor(b, ms, p) { var t = T(ms), o = ob(p), e = A.Equator(b, t, o, true, true), h = A.Horizon(t, o, e.ra, e.dec); return { alt: h.altitude, az: h.azimuth, km: e.dist * 149597870.7, ra: e.ra, dec: e.dec }; }
  var moonAt = function (ms, p) { return hor('Moon', ms, p); }, sunAt = function (ms, p) { return hor('Sun', ms, p); };
  function app(alt) { return alt < -1.2 ? alt : alt + 1.02 / Math.tan((alt + 10.3 / (alt + 5.11)) * R) / 60; }   // 大気で浮いて見える分
  function geoKm(ms) { return A.GeoMoon(T(ms)).Length() * 149597870.7; }
  function light(ms) { var i = 180 - Math.acos(Math.max(-1, Math.min(1, A.AngleFromSun('Moon', T(ms)) ? cos(A.AngleFromSun('Moon', T(ms))) : 1))) / R; return { frac: (1 + cos(i)) / 2, i: i }; }   // かがやいている割合と位相角
  function bright(i) { return Math.pow(10, -.4 * (.026 * i + 4e-9 * Math.pow(i, 4))); }   // 満月を1とした明るさ(Krisciunas & Schaefer 1991)

  // 出・入り・南中。from から to までに起きるものを順に
  function cross(b, p, from, to, h0) {
    var st = 30 * 6e4, o = [], f = function (m) { return hor(b, m, p).alt - h0; }, a = from, fa = f(a), pf = null, pa = null;
    while (a < to) {
      var c = Math.min(a + st, to), fc = f(c);
      if ((fa < 0) !== (fc < 0)) o.push(root0(f, a, c, fa));
      else if (pf != null && fa < 0 && fa > pf && fa > fc && fa > -3) { var x = peak(f, pa, c); if (f(x) > 0) { o.push(root0(f, pa, x, f(pa))); o.push(root0(f, x, c, f(x))); } }
      pf = fa; pa = a; a = c; fa = fc;
    }
    return o.map(function (t) { var q = hor(b, t, p); return { t: t, up: hor(b, t + 6e4, p).alt > q.alt, az: q.az }; });
  }
  function root0(f, a, b, fa) { while (b - a > 2e3) { var m = (a + b) / 2, g = f(m); if ((fa < 0) === (g < 0)) { a = m; fa = g; } else b = m; } return (a + b) / 2; }
  function peak(f, a, b) { for (var i = 0; i < 40; i++) { var x = a + (b - a) / 3, y = b - (b - a) / 3; if (f(x) < f(y)) a = x; else b = y; } return (a + b) / 2; }
  function transit(b, p, from, to) {
    var o = [], g = function (m) { var q = hor(b, m, p); return dif(A.SiderealTime(T(m)) * 15 + p[1], q.ra * 15); }, a = from, ga = g(a);
    while (a < to) { var c = Math.min(a + H, to), gc = g(c); if (ga < 0 && gc >= 0 && gc - ga < 90) { var t = root0(g, a, c, ga), q = hor(b, t, p); o.push({ t: t, alt: q.alt, az: q.az }); } a = c; ga = gc; }
    return o;
  }
  var mc = {};
  // 日付 n(0時〜24時)の月の出・南中・月の入り。国立天文台の「各地のこよみ」と同じ数えかた
  function moonDay(n, p) {
    var k = 'm' + n + p; if (mc[k]) return mc[k]; var a = at(n), b = at(n + 1), c = cross('Moon', p, a, b, -REF), r = c.filter(function (x) { return x.up; })[0], s = c.filter(function (x) { return !x.up; })[0];
    return mc[k] = { rise: r || null, set: s || null, tr: transit('Moon', p, a, b)[0] || null };
  }
  function sunDay(n, p) {
    var k = 's' + n + p; if (mc[k]) return mc[k]; var a = at(n), b = at(n + 1), c = cross('Sun', p, a, b, -REF - .2666), w = cross('Sun', p, a, b, -18);
    return mc[k] = { rise: c.filter(function (x) { return x.up; })[0] || null, set: c.filter(function (x) { return !x.up; })[0] || null, dawn: (w.filter(function (x) { return x.up; })[0] || {}).t || null, dusk: (w.filter(function (x) { return !x.up; })[0] || {}).t || null };
  }
  // 日付 n の夜(日の入りから、あくる朝の日の出まで)に、月が出ている時間
  function night(n, p) {
    var k = 'n' + n + p; if (mc[k]) return mc[k];
    var a = sunDay(n, p).set.t, b = sunDay(n + 1, p).rise.t, c = cross('Moon', p, a, b, -REF), on = moonAt(a, p).alt > -REF, seg = [], s = on ? a : null, rise = null, set = null;
    c.forEach(function (x) { if (x.up) { s = x.t; rise = rise || x; } else { seg.push([s, x.t]); s = null; set = x; } }); if (s != null) seg.push([s, b]);
    // 月の出を「待つ」夜か: 日の入りの1時間半前〜あくる日の出の間に出るもの
    var o = { n: n, a: a, b: b, seg: seg, rise: rise, set: set, up0: on, dusk: sunDay(n, p).dusk, dawn: sunDay(n + 1, p).dawn }, up = 0; seg.forEach(function (x) { up += x[1] - x[0]; }); o.up = up;
    if (seg.length) { var g0 = seg[0], g1 = seg[seg.length - 1], tm = on && !rise ? g0[0] : g1[1], el = 180 - light(tm).i; if (el < 10) { o.up = 0; o.near = true; } }   // 太陽に近すぎて、細すぎる月は、出ていても目には見えない
    // 空がすっかり暗く、月もいない時間
    var dk = [], x = o.dusk || a, e = o.dawn || b; seg.forEach(function (g) { if (g[0] > x) dk.push([x, Math.min(g[0], e)]); x = Math.max(x, g[1]); }); if (x < e) dk.push([x, e]); o.dark = dk.filter(function (g) { return g[1] - g[0] > 6e4; });
    return mc[k] = o;
  }
  // 絵のための角度: 月の北と、光っている側が、地平線に対してどちらを向くか(度。0=真上、時計まわり)
  function pose(ms, p) {
    var t = T(ms), o = ob(p), m = hor('Moon', ms, p), s = hor('Sun', ms, p), ec = A.RotateVector(A.InverseRotation(A.Rotation_EQJ_ECT(t)), new A.Vector(0, 0, 1, t)), eq = A.RotateVector(A.Rotation_EQJ_EQD(t), ec), ra = rev(Math.atan2(eq.y, eq.x) / R) / 15, de = Math.asin(eq.z / Math.sqrt(eq.x * eq.x + eq.y * eq.y + eq.z * eq.z)) / R, q = A.Horizon(t, o, ra, de), dir = function (b) { var y = cos(b.altitude != null ? b.altitude : b.alt) * sin(dif(b.azimuth != null ? b.azimuth : b.az, m.az)), al = b.altitude != null ? b.altitude : b.alt, z = sin(al) * cos(m.alt) - cos(al) * sin(m.alt) * cos(dif(b.azimuth != null ? b.azimuth : b.az, m.az)); return Math.atan2(y, z) / R; };
    return { alt: m.alt, az: m.az, km: m.km, north: dir(q), lit: dir(s), sun: s.alt, ph: phaseAt(ms) };
  }
  // 地球の本影が、月のどこにかかっているか。月の半径を1とした画面の向き(上=天頂)で返す。かかっていなければ null
  function umbra(ms, p) {
    var t = T(ms), v = A.GeoVector('Moon', t, true), w = A.GeoVector('Sun', t, true), km = v.Length() * 149597870.7, e = A.EquatorFromVector(v), f = A.EquatorFromVector(new A.Vector(-w.x, -w.y, -w.z, t)), dx = dif(f.ra * 15, e.ra * 15) * cos(e.dec), dy = f.dec - e.dec, pm = Math.asin(6378.14 / km) / R, sm = Math.asin(1737.4 / km) / R, r = 1.02 * (.99834 * pm + .0024 - .2666 / w.Length()), d = Math.sqrt(dx * dx + dy * dy);
    if (d > r + sm) return null; var m = hor('Moon', ms, p), y = cos(p[0]) * sin(dif(0, m.az)), z = sin(p[0]) * cos(m.alt) - cos(p[0]) * sin(m.alt) * cos(m.az), th = Math.atan2(y, z), S1 = Math.sin(th), C1 = Math.cos(th);
    return { x: (dy * S1 - dx * C1) / sm, y: (-dy * C1 - dx * S1) / sm, r: r / sm, tot: d + sm <= r, k: Math.min(1, (r + sm - d) / (2 * sm)) };
  }
  function nightOf(ms) { return dayOf(ms - 12 * H); }                   // その時刻をふくむ夜の日付(正午で区切る)
  function constel(ms, p) { var q = hor('Moon', ms, p), t = T(ms), v = A.RotateVector(A.InverseRotation(A.Rotation_EQJ_EQD(t)), A.VectorFromSphere(new A.Spherical(q.dec, q.ra * 15, 1), t)), e = A.EquatorFromVector(v); return A.Constellation(e.ra, e.dec).symbol; }

  /* ---- 名前 ---- */
  var NM = ['新月', '二日月', '三日月', '四日月', '五日月', '六日月', '七日月', '八日月', '九日月', '十日月', '十一日月', '十二日月', '十三夜', '小望月', '十五夜', '十六夜', '立待月', '居待月', '寝待月', '更待月', '二十一日の月', '二十二日の月', '二十三夜', '二十四日の月', '二十五日の月', '二十六夜', '二十七日の月', '二十八日の月', '二十九日の月', '三十日の月'];
  var YM = ['しんげつ', 'ふつかづき', 'みかづき', 'よっかづき', 'いつかづき', 'むいかづき', 'なのかづき', 'ようかづき', 'ここのかづき', 'とおかづき', 'じゅういちにちづき', 'じゅうににちづき', 'じゅうさんや', 'こもちづき', 'じゅうごや', 'いざよい', 'たちまちづき', 'いまちづき', 'ねまちづき', 'ふけまちづき', 'にじゅういちにちのつき', 'にじゅうににちのつき', 'にじゅうさんや', 'にじゅうよっかのつき', 'にじゅうごにちのつき', 'にじゅうろくや', 'にじゅうしちにちのつき', 'にじゅうはちにちのつき', 'にじゅうくにちのつき', 'さんじゅうにちのつき'];
  function name(n) { var d = lday(n); return { d: d, n: NM[d - 1], y: YM[d - 1] }; }

  /* ---- 満月の大きさ、特別な日 ---- */
  function fulls(y) { var o = [], t = at(n2(y, 1, 1)); while (1) { t = nextPhase(2, t); if (dayOf(t) >= n2(y + 1, 1, 1)) break; o.push({ t: t, n: dayOf(t), km: geoKm(t) }); t += D; } var s = o.slice().sort(function (a, b) { return a.km - b.km; }); s[0].near = 1; s[s.length - 1].far = 1; return o; }
  function news(y) { var o = [], t = at(n2(y, 1, 1)); while (1) { t = nextPhase(0, t); if (dayOf(t) >= n2(y + 1, 1, 1)) break; o.push({ t: t, n: dayOf(t) }); t += D; } return o; }
  function eclipses(y) { var o = [], e = A.SearchLunarEclipse(T(at(n2(y, 1, 1)))); while (dayOf(e.peak.date.getTime()) < n2(y + 1, 1, 1)) { o.push({ kind: e.kind, t: e.peak.date.getTime(), mag: e.obscuration, sp: e.sd_partial * 6e4, st: e.sd_total * 6e4, pe: e.sd_penum * 6e4 }); e = A.NextLunarEclipse(e.peak); } return o; }

  // 町から見える日食(部分日食も)。食分ではなく、太陽のかくれる面積の割合
  function solars(p, y0, y1) { var o = [], e = A.SearchLocalSolarEclipse(T(at(n2(y0, 1, 1))), ob(p)), z = function (x) { return x ? { t: x.time.date.getTime(), alt: x.altitude } : null; }; while (e.peak.time.date.getTime() < at(n2(y1, 1, 1))) { var a = z(e.partial_begin), b = z(e.partial_end), k = z(e.peak); if (Math.max(a.alt, k.alt, b.alt) > 0) o.push({ kind: e.kind, a: a, b: b, k: k, ob: e.obscuration }); e = A.NextLocalSolarEclipse(e.peak.time, ob(p)); } return o; }
  function sepSun(ms, p) { return sunAt(ms, p).alt > -8 && A.AngleBetween(A.GeoVector('Moon', T(ms), true), A.GeoVector('Sun', T(ms), true)) < 2; }
  /* ---- 同じ日付に、同じ月がもどる年 ---- */
  function same(n, max) { var q = ymd(n), p0 = phaseAt(at(n, 21)), o = []; for (var i = 1; i <= (max || 100); i++) { var y = q.y + i, k = n2(y, q.m, q.d); if (q.m === 2 && q.d === 29 && ymd(k).m !== 2) continue; if (y > 2100) break; o.push({ i: i, y: y, n: k, dp: dif(phaseAt(at(k, 21)), p0) / 360 * S }); } return o; }
  function countFull(a, b) { var c = 0, k = lunOfDay(a) - 1, e = lunOfDay(b) + 1; for (; k <= e; k++) { var x = dayOf(lunation(k)[2]); if (x >= a && x <= b) c++; } return c; }

  root.MC = { A: A, D: D, H: H, S: S, REF: REF, WD: WD, rev: rev, dif: dif, n2: n2, ymd: ymd, key: key, parse: parse, at: at, dayOf: dayOf, hOf: hOf, hm: hm, md: md, phaseAt: phaseAt, lunation: lunation, lunK: lunK, lunOfDay: lunOfDay, age: age, noonAge: noonAge, lday: lday, phaseOn: phaseOn, nextPhase: nextPhase, prevPhase: prevPhase, lmonth: lmonth, lrule: lrule, lunarDate: lunarDate, moonAt: moonAt, sunAt: sunAt, app: app, geoKm: geoKm, light: light, bright: bright, moonDay: moonDay, sunDay: sunDay, night: night, pose: pose, constel: constel, umbra: umbra, solars: solars, sepSun: sepSun, nightOf: nightOf, name: name, NM: NM, YM: YM, fulls: fulls, news: news, eclipses: eclipses, same: same, countFull: countFull };
  if (typeof module === 'object') module.exports = root.MC;
})(typeof window === 'object' ? window : globalThis);
