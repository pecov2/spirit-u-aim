/* 天体の位置と、ホロスコープの計算。
   位置は Astronomy Engine(MIT License, Don Cross)で求め、ハウスなどは自前で計算しています。
   Swiss Ephemeris とくらべた差は、太陽・惑星で0.4分角以内、月で1.2分角以内(1900〜2099年)。 */
(function (root) {
  'use strict';
  var L = root.Astronomy, R = Math.PI / 180;
  function rev(x) { return ((x % 360) + 360) % 360; }
  function dif(a, b) { return rev(a - b + 180) - 180; }        // a−b を −180〜180 に
  function sep(a, b) { return Math.abs(dif(a, b)); }
  function sin(x) { return Math.sin(x * R); } function cos(x) { return Math.cos(x * R); } function tan(x) { return Math.tan(x * R); }
  function at2(y, x) { return Math.atan2(y, x) / R; }
  var B = { sun: 'Sun', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto' };
  var KEYS = Object.keys(B), STEP = { sun: 1, moon: .5, mercury: 1, venus: 1, mars: 2, jupiter: 5, saturn: 5, uranus: 5, neptune: 5, pluto: 5 };
  function T(ms) { return L.MakeTime(new Date(ms)); }
  function jd(ms) { return ms / 864e5 + 2440587.5; }
  function node(ms) { var t = (jd(ms) - 2451545) / 36525; return rev(125.0445479 - 1934.1362891 * t + .0020754 * t * t); }   // 平均の昇交点
  function lonT(k, t) { var v = L.RotateVector(L.Rotation_EQJ_ECT(t), L.GeoVector(B[k], t, true)); return rev(at2(v.y, v.x)); }
  function lon(k, ms) { return k === 'node' ? node(ms) : lonT(k, T(ms)); }
  function speed(k, ms) { return dif(lon(k, ms + 216e5), lon(k, ms - 216e5)) * 2; }       // 1日あたり
  function sky(ms) { var t = T(ms), r = L.Rotation_EQJ_ECT(t), o = {}; KEYS.forEach(function (k) { var v = L.RotateVector(r, L.GeoVector(B[k], t, true)); o[k] = rev(at2(v.y, v.x)); }); o.node = node(ms); return o; }

  function ecl(ms) { return L.e_tilt(T(ms)).tobl; }
  function ramc(ms, lonE) { return rev(L.SiderealTime(T(ms)) * 15 + lonE); }
  function angles(ms, lat, lonE) {
    var e = ecl(ms), q = ramc(ms, lonE);
    return { asc: rev(at2(cos(q), -(sin(q) * cos(e) + tan(lat) * sin(e)))), mc: rev(at2(sin(q), cos(q) * cos(e))), q: q, e: e };
  }
  function placidus(a, lat) {
    var e = a.e, q = a.q;
    function lr(ra) { return rev(at2(sin(ra), cos(ra) * cos(e))); }
    function cusp(f, low) {
      var ra = q + (low ? 180 - f * 90 : f * 90);
      for (var n = 0; n < 80; n++) {
        var x = tan(lat) * tan(Math.asin(sin(e) * sin(lr(ra))) / R); if (Math.abs(x) >= 1) return null;
        var s = 90 + Math.asin(x) / R, r2 = low ? q + 180 - f * (180 - s) : q + f * s, d = Math.abs(r2 - ra); ra = r2; if (d < 1e-9) break;
      }
      return lr(ra);
    }
    var c11 = cusp(1 / 3), c12 = cusp(2 / 3), c2 = cusp(2 / 3, 1), c3 = cusp(1 / 3, 1);
    if (c11 == null || c12 == null || c2 == null || c3 == null || Math.abs(lat) >= 66) return null;
    return [a.asc, c2, c3, rev(a.mc + 180), rev(c11 + 180), rev(c12 + 180), rev(a.asc + 180), rev(c2 + 180), rev(c3 + 180), a.mc, c11, c12];
  }
  function houses(ms, lat, lonE, sys) {
    var a = angles(ms, lat, lonE), c = null, i;
    if (sys === 'placidus') { c = placidus(a, lat); if (!c) sys = 'equal'; }
    if (!c) { var s = sys === 'whole' ? Math.floor(a.asc / 30) * 30 : a.asc; c = []; for (i = 0; i < 12; i++) c.push(rev(s + 30 * i)); }
    return { cusp: c, asc: a.asc, mc: a.mc, sys: sys };
  }
  function houseOf(l, cu) { for (var i = 0; i < 12; i++) if (rev(l - cu[i]) < rev(cu[(i + 1) % 12] - cu[i])) return i; return 0; }
  // 太陽の高さ(度)。昼の生まれか夜の生まれかに使う
  function sunAlt(ms, lat, lonE) { var t = T(ms), ob = new L.Observer(lat, lonE, 0), q = L.Equator('Sun', t, ob, true, true); return L.Horizon(t, ob, q.ra, q.dec).altitude; }

  // f(ms) が符号を変える時刻を二分法で
  function root0(f, a, b, tol) { var fa = f(a), m, fm; while (b - a > (tol || 2e4)) { m = (a + b) / 2; fm = f(m); if ((fa < 0) === (fm < 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; }
  // k の黄経が target になる時刻(from から先へ、max 日まで)。逆行で何度か通るときは、すべて返す
  function hits(k, target, from, days, step) {
    var st = (step || STEP[k]) * 864e5, f = function (m) { return dif(lon(k, m), target); }, out = [], a = from, fa = f(a), end = from + days * 864e5;
    while (a < end) { var b = a + st, fb = f(b); if ((fa < 0) !== (fb < 0) && Math.abs(fa) < 90 && Math.abs(fb) < 90) { var t = root0(f, a, b); if (t >= from && t < end) out.push(t); } a = b; fa = fb; }
    return out;
  }
  // 星座(サイン)の移動
  function ingress(k, from, days) {
    var st = STEP[k] * 864e5, out = [], a = from, s = Math.floor(lon(k, a) / 30), end = from + days * 864e5;
    while (a < end) { var b = a + st, s2 = Math.floor(lon(k, b) / 30); if (s2 !== s) { var fw = (s2 - s + 12) % 12 === 1, edge = (fw ? s2 : s) * 30; var t = root0(function (m) { return dif(lon(k, m), edge); }, a, b); if (t < end) out.push({ k: k, t: t, s: s2, back: !fw }); s = s2; } a = b; }
    return out;
  }
  // 逆行のはじまり・おわり
  function stations(k, from, days) {
    var st = 2 * 864e5, f = function (m) { return speed(k, m); }, a = from, fa = f(a), out = [], end = from + days * 864e5;
    while (a < end) { var b = a + st, fb = f(b); if ((fa < 0) !== (fb < 0)) out.push({ k: k, t: root0(f, a, b, 6e4), r: fb < 0 }); a = b; fa = fb; }
    return out;
  }
  function phases(from, n) { var q = L.SearchMoonQuarter(new Date(from)), o = []; while (o.length < n) { if (q.quarter % 2 === 0) o.push({ t: q.time.date.getTime(), full: q.quarter === 2 }); q = L.NextMoonQuarter(q); } return o; }
  // 月のボイドタイム: 星座を移る前の、最後の主要角度(太陽〜冥王星、0/60/90/120/180度)から、移るまで
  function voids(from, days) {
    var ing = ingress('moon', from - 3 * 864e5, days + 6), out = [], H = 36e5, ks = KEYS.slice(2).concat('sun');
    for (var i = 1; i < ing.length; i++) {
      var a = ing[i - 1].t, b = ing[i].t, last = null, p = null;
      for (var t = a; t < b; t += 2 * H) {
        var u = Math.min(t + 2 * H, b), m0 = lon('moon', t), m1 = lon('moon', u);
        ks.forEach(function (k) {
          var d0 = dif(m0, lon(k, t)), d1 = d0 + dif(m1, m0) - dif(lon(k, u), lon(k, t));
          [-180, -120, -90, -60, 0, 60, 90, 120, 180].forEach(function (g) { if (d0 < g && d1 >= g) { var x = root0(function (m) { return dif(lon('moon', m), lon(k, m) + g); }, t, u); if (last == null || x > last) { last = x; p = { k: k, g: Math.abs(g) }; } } });
        });
      }
      if (last == null) last = a;
      if (b > from && last < from + days * 864e5) out.push({ a: last, b: b, s: ing[i].s, by: p });
    }
    return out;
  }
  function chart(ms, pl, sys) {
    var s = sky(ms), o = { ms: ms, p: {} };
    KEYS.concat('node').forEach(function (k) { o.p[k] = { lon: s[k], retro: k !== 'sun' && k !== 'moon' && k !== 'node' && speed(k, ms) < 0 }; });
    if (pl) { o.h = houses(ms, pl[0], pl[1], sys || 'placidus'); KEYS.concat('node').forEach(function (k) { o.p[k].house = houseOf(s[k], o.h.cusp); }); o.alt = sunAlt(ms, pl[0], pl[1]); }
    return o;
  }
  root.EPH = { rev: rev, dif: dif, sep: sep, KEYS: KEYS, lon: lon, speed: speed, sky: sky, chart: chart, houses: houses, houseOf: houseOf, angles: angles, hits: hits, ingress: ingress, stations: stations, phases: phases, voids: voids, sunAlt: sunAlt };
})(window);
