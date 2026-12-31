/* 家相の計算: 太陽、磁石のずれ、家の中心、方位、張りと欠け、間取りの符号 */
(function (root) {
  'use strict';
  var R = Math.PI / 180, D8 = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'], DN = { n: '北', ne: '北東', e: '東', se: '南東', s: '南', sw: '南西', w: '西', nw: '北西', c: '中心' };
  var GW = 18, GH = 14, M = .91;
  var CITY = [['札幌', 43.06, 141.35], ['仙台', 38.27, 140.87], ['東京', 35.69, 139.69], ['名古屋', 35.18, 136.91], ['大阪', 34.69, 135.50], ['福岡', 33.59, 130.40], ['那覇', 26.21, 127.68]];
  var DAY = { fuyu: 355, haru: 79, natsu: 172 };
  var nm = function (a) { return ((a % 360) + 360) % 360; };
  // 磁石の北が地図の北から西へずれる角度(国土地理院 2020.0年の近似式)
  function decl(lat, lon) { var p = lat - 37, l = lon - 138; return (495.822 + 18.462 * p - 7.726 * l + .007 * p * p - .007 * p * l - .655 * l * l) / 60; }
  // 太陽: 日(1〜365)、時計の時刻(日本標準時)、緯度経度 → 高さと方位(真北から時計まわり)
  function sun(day, h, lat, lon) {
    var B = 2 * Math.PI * (day - 81) / 364, eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
    var g = 2 * Math.PI * (day - 1) / 365, d = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g);
    var st = h + (lon - 135) / 15 + eot / 60, H = (st - 12) * 15 * R, L = lat * R;
    var s = Math.sin(L) * Math.sin(d) + Math.cos(L) * Math.cos(d) * Math.cos(H), alt = Math.asin(s);
    var az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(L) - Math.tan(d) * Math.cos(L));
    return { alt: alt / R, az: nm(az / R + 180) };
  }
  function rise(day, lat, lon) { var a = null, b = null, h; for (h = 3; h <= 21; h += 1 / 60) { var u = sun(day, h, lat, lon).alt > -.83; if (u && a === null) a = h; if (!u && a !== null && b === null) b = h; } return [a, b]; }
  // ---- 間取り: c=ますごとの部屋番号(-1 なし), r=部屋の種類
  var OUT = { baru: 1, niwa: 1 };
  function isH(p, x, y) { if (x < 0 || y < 0 || x >= GW || y >= GH) return false; var i = p.c[y * GW + x]; return i >= 0 && !OUT[p.r[i]]; }
  function cells(p) { var o = [], x, y; for (y = 0; y < GH; y++) for (x = 0; x < GW; x++) if (isH(p, x, y)) o.push([x, y]); return o; }
  function bbox(S) { var a = 99, b = 99, c = -1, d = -1; S.forEach(function (q) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }); return { x: a, y: b, w: c - a + 1, h: d - b + 1 }; }
  // 張りは切り、欠けは埋めた四角: 辺の1/3までしかない列を外から削る
  function trim(S) {
    var s = {}, b = bbox(S), ch = 1; S.forEach(function (q) { s[q[0] + ',' + q[1]] = 1; });
    function n(k, i) { var c = 0, j; if (k) { for (j = b.x; j < b.x + b.w; j++) c += s[j + ',' + i] || 0; } else for (j = b.y; j < b.y + b.h; j++) c += s[i + ',' + j] || 0; return c; }
    while (ch && b.w > 1 && b.h > 1) {
      ch = 0;
      if (n(1, b.y) <= b.w / 3 + 1e-9) { b.y++; b.h--; ch = 1; } else if (n(1, b.y + b.h - 1) <= b.w / 3 + 1e-9) { b.h--; ch = 1; } else if (n(0, b.x) <= b.h / 3 + 1e-9) { b.x++; b.w--; ch = 1; } else if (n(0, b.x + b.w - 1) <= b.h / 3 + 1e-9) { b.w--; ch = 1; }
    }
    return b;
  }
  function center(S, k) {
    var b;
    if (k === 'omosa') { var x = 0, y = 0; S.forEach(function (q) { x += q[0] + .5; y += q[1] + .5; }); return [x / S.length, y / S.length]; }
    b = k === 'nara' ? trim(S) : bbox(S); return [b.x + b.w / 2, b.y + b.h / 2];
  }
  // 方位角 → 八方位。w=45: 45度ずつ, 30: 東西南北30度・四隅60度, 15: 鬼門・裏鬼門は15度だけ(のこりは45度)
  function dir(az, w) { az = nm(az); if (w === 30) { var q = nm(az + 15), k = Math.floor(q / 90), r = q - k * 90; return D8[(k * 2 + (r < 30 ? 0 : 1)) % 8]; } return D8[Math.round(az / 45) % 8]; }
  // 紙の上の点 → 見かた v {c,n,w} での方位角
  function az(p, C, pt, magD) { return nm(Math.atan2(pt[0] - C[0], -(pt[1] - C[1])) / R - p.north + (magD || 0)); }
  // 1840年『家相秘伝集』の割りかた: 家の形に合わせて引きのばした八方と、まん中の一ます(九分の一を八角に)
  function edo(p, b, pt, magD) {
    var cx = b.x + b.w / 2, cy = b.y + b.h / 2, u = (pt[0] - cx) / b.w, v = (pt[1] - cy) / b.h;
    if (Math.abs(u) <= 1 / 6 && Math.abs(v) <= 1 / 6 && Math.abs(u) + Math.abs(v) <= 1 / 6 * 1.4143) return 'c';
    return dir(Math.atan2(u, -v) / R - p.north + (magD || 0), 45);
  }
  var CN = { omosa: '重さのまん中', nara: 'ならした四角のまん中', waku: '外わくのまん中', edo: '1840年の本の割りかた' };
  function views() { var o = []; ['omosa', 'nara', 'waku'].forEach(function (c) { [0, 1].forEach(function (n) { [45, 30].forEach(function (w) { o.push({ c: c, n: n, w: w }); }); }); }); [0, 1].forEach(function (n) { o.push({ c: 'edo', n: n, w: 45 }); }); return o; }
  var VW = views();
  function rooms(p) { var o = {}; p.c.forEach(function (i, k) { if (i < 0) return; var x = k % GW, y = Math.floor(k / GW); (o[i] = o[i] || { i: i, t: p.r[i], q: [] }).q.push([x, y]); }); return Object.keys(o).map(function (k) { var r = o[k], x = 0, y = 0; r.q.forEach(function (q) { x += q[0] + .5; y += q[1] + .5; }); r.m = [x / r.q.length, y / r.q.length]; r.a = r.q.length; return r; }); }
  function has(r, pt) { var x = Math.floor(pt[0] - 1e-6), y = Math.floor(pt[1] - 1e-6), X = Math.floor(pt[0] + 1e-6), Y = Math.floor(pt[1] + 1e-6); return r.q.some(function (q) { return (q[0] === x || q[0] === X) && (q[1] === y || q[1] === Y); }); }
  // 部屋ごとに、14通りの見かたでの方位を出す
  function look(p, D, base) { // base=中心をかりる階
    var S = cells(p), S0 = base ? cells(base) : S; if (!S.length) return null; if (!S0.length) S0 = S; var b = bbox(S0), C = { omosa: center(S0, 'omosa'), nara: center(S0, 'nara'), waku: center(S0, 'waku') }, rs = rooms(p).filter(function (r) { return !OUT[r.t]; });
    C.edo = C.waku;
    rs.forEach(function (r) {
      r.d = VW.map(function (v) { return v.c === 'edo' ? edo(p, b, r.m, v.n ? D : 0) : (Math.hypot(r.m[0] - C[v.c][0], r.m[1] - C[v.c][1]) < .35 ? 'c' : dir(az(p, C[v.c], r.m, v.n ? D : 0), v.w)); });
      r.ctr = ['omosa', 'nara', 'waku'].map(function (k) { return has(r, C[k]); });
      r.n = {}; r.d.forEach(function (d) { r.n[d] = (r.n[d] || 0) + 1; });
    });
    return { S: S, b: b, C: C, rs: rs, trim: trim(S) };
  }
  function share(p, r, C, v, D) { var o = {}, n = 0; r.q.forEach(function (q) { [.25, .75].forEach(function (a) { [.25, .75].forEach(function (b) { var d = dir(az(p, C, [q[0] + a, q[1] + b], v.n ? D : 0), v.w); o[d] = (o[d] || 0) + 1; n++; }); }); }); return Object.keys(o).map(function (k) { return [k, o[k] / n]; }).sort(function (a, b) { return b[1] - a[1]; }); }
  // 外わくのへこみ(つながったかたまりごと)
  function dents(S) {
    var b = bbox(S), s = {}, seen = {}, o = []; S.forEach(function (q) { s[q[0] + ',' + q[1]] = 1; });
    for (var y = b.y; y < b.y + b.h; y++) for (var x = b.x; x < b.x + b.w; x++) {
      var k = x + ',' + y; if (s[k] || seen[k]) continue; var st = [[x, y]], L = []; seen[k] = 1;
      while (st.length) { var q = st.pop(); L.push(q); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var a = q[0] + d[0], c = q[1] + d[1], kk = a + ',' + c; if (a < b.x || c < b.y || a >= b.x + b.w || c >= b.y + b.h || s[kk] || seen[kk]) return; seen[kk] = 1; st.push([a, c]); }); }
      var e = bbox(L), t = e.y === b.y, bt = e.y + e.h === b.y + b.h, l = e.x === b.x, r = e.x + e.w === b.x + b.w; if (!(t || bt || l || r)) continue;
      var rx = (t || bt) ? e.w / b.w : 0, ry = (l || r) ? e.h / b.h : 0;
      o.push({ e: e, a: L.length, r: Math.max(rx, ry), corner: (t || bt) && (l || r), m: [e.x + e.w / 2, e.y + e.h / 2] });
    }
    return o.sort(function (a, c) { return c.a - a.a; });
  }
  // 欠けの四つの決めかた(張りは、のこりの出っぱりが1/3まで、でそろう)
  var KK = [['a', '3分の1までのへこみを、欠けとする'], ['b', '3分の2までのへこみを、欠けとする'], ['c', '3分の1をこえるへこみを、欠けとする'], ['d', '3分の2以上のへこみを、欠けとする']];
  function kake(r) { var e = 1e-6, h = 1 - r <= 1 / 3 + e; return { hari: h, a: r <= 1 / 3 + e, b: r <= 2 / 3 + e, c: r > 1 / 3 + e, d: r >= 2 / 3 - e }; }
  // ---- 壁と窓。辺のキー: h:x:y = ます(x,y)の上の辺, v:x:y = 左の辺
  var OPEN = { ima: 1, daidokoro: 1, rouka: 1, genkan: 1, doma: 1 }, WIN = { ima: [0, 2], kyo: [0, 2], washitsu: [0, 2], shinshitsu: [.8, 2], kodomo: [.8, 2], shosai: [.8, 2], daidokoro: [1.1, 1.8], furo: [1.3, 1.8], toilet: [1.3, 1.8], senmen: [1.3, 1.8], kaidan: [1.2, 1.9], doma: [.9, 1.9] }, ONE = { furo: 1, toilet: 1, senmen: 1, kaidan: 1 };
  function edges(p) {
    var o = [], x, y, bf = {};
    function id(a, b) { return a < 0 || b < 0 || a >= GW || b >= GH ? -1 : p.c[b * GW + a]; }
    function dep(k, x, y, f) { var n = 0, X = f === 'l' ? x - 1 : x, Y = f === 'u' ? y - 1 : y; while (n < 6 && id(X, Y) >= 0 && p.r[id(X, Y)] === 'baru') { n++; X += f === 'l' ? -1 : f === 'r' ? 1 : 0; Y += f === 'u' ? -1 : f === 'd' ? 1 : 0; } return n; } // 面しているベランダの奥行き(ます)
    function put(k, x, y, A, B, side) { // A=上か左の部屋, B=下か右
      if (A === B) return; var ta = A < 0 ? '' : p.r[A], tb = B < 0 ? '' : p.r[B], ha = ta && !OUT[ta], hb = tb && !OUT[tb], key = k + ':' + x + ':' + y;
      if (!ha && !hb) { o.push({ k: key, x: x, y: y, v: k === 'v', ty: 'saku' }); return; }
      if (ha && hb) { var op = (OPEN[ta] && OPEN[tb]) && !((ta === 'genkan' && tb !== 'rouka' && tb !== 'doma') || (tb === 'genkan' && ta !== 'rouka' && ta !== 'doma')); o.push({ k: key, x: x, y: y, v: k === 'v', ty: op ? 'open' : 'naka', A: A, B: B }); return; }
      var r = ha ? A : B, t = p.r[r], face = k === 'h' ? (ha ? 'd' : 'u') : (ha ? 'r' : 'l'), shut = (p.shut || '').indexOf(face) >= 0, rk = r + face + (k === 'h' ? y : x), w = WIN[t] && !shut ? 1 : 0;
      if (p.w && p.w[key] != null) w = p.w[key];
      else if (w && ONE[t]) { if (bf[rk]) w = 0; else bf[rk] = 1; }
      o.push({ k: key, x: x, y: y, v: k === 'v', ty: t === 'genkan' && !shut && !(p.w && p.w[key] != null) ? 'to' : w ? 'mado' : 'soto', r: r, face: face, z: WIN[t] || [.8, 1.9], bd: dep(k, x, y, face) });
    }
    for (y = 0; y <= GH; y++) for (x = 0; x < GW; x++) put('h', x, y, id(x, y - 1), id(x, y));
    for (x = 0; x <= GW; x++) for (y = 0; y < GH; y++) put('v', x, y, id(x - 1, y), id(x, y));
    // 玄関の戸は、いちばん長い面のまん中にひとつ
    var G = {}; o.forEach(function (e) { if (e.ty === 'to') { var q = G[e.r] = G[e.r] || {}, k = e.face + (e.v ? e.x : e.y); (q[k] = q[k] || []).push(e); } });
    Object.keys(G).forEach(function (r) { var b = null; Object.keys(G[r]).forEach(function (k) { if (!b || G[r][k].length > b.length) b = G[r][k]; }); var n = b.length > 3 ? 2 : 1, i = Math.floor((b.length - n) / 2), D = b.slice(i, i + n); Object.keys(G[r]).forEach(function (k) { G[r][k].forEach(function (e) { if (D.indexOf(e) < 0) e.ty = 'soto'; }); }); });
    return o;
  }
  // 家がいくつに分かれているか
  function parts(S) { var m = {}, n = 0; S.forEach(function (q) { m[q[0] + ',' + q[1]] = 1; }); S.forEach(function (q) { if (!m[q[0] + ',' + q[1]]) return; n++; var L = [q]; m[q[0] + ',' + q[1]] = 0; while (L.length) { var a = L.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var k = (a[0] + d[0]) + ',' + (a[1] + d[1]); if (m[k]) { m[k] = 0; L.push([a[0] + d[0], a[1] + d[1]]); } }); } }); return n; }
  var FA = { u: 0, r: 90, d: 180, l: 270 };
  // つながった部屋(仕切りのない部屋)のくみ
  function zones(p, E) { var z = {}, f = function (a) { return z[a] === undefined || z[a] === a ? a : f(z[a]); }; E.forEach(function (e) { if (e.ty === 'open') { var a = f(e.A), b = f(e.B); if (a !== b) z[a] = b; } }); return f; }
  // 窓に日が当たるか: 軒(e m)で隠れる分を引き、残りが1割より多いか。返り=当たる割合
  function hit(e, s, north, eave) { if (s.alt <= 0) return 0; if (e.bd) eave = Math.max(eave || 0, e.bd * M); var g = nm(s.az + north - FA[e.face] + 180) - 180; if (Math.abs(g) >= 88) return 0; if (!eave) return 1; var pr = eave * Math.tan(s.alt * R) / Math.cos(g * R), top = 2.4 - pr, H = e.z[1] - e.z[0]; return Math.max(0, Math.min(1, (top - e.z[0]) / H)); }
  // いま日がとどく部屋: 自分の窓に日が当たるか、続きの部屋の窓から床まで日がとどく部屋
  function lit(p, E, s, eave, f, RS) {
    var o = {}, W = []; if (s.alt < 1) return o; var ta = Math.tan(Math.max(s.alt, 1.2) * R), sa = (s.az + p.north) * R, sx = Math.sin(sa), sy = -Math.cos(sa);
    E.forEach(function (e) { if (e.ty !== 'mado') return; var h = hit(e, s, p.north, eave); if (h > .1) { W.push([e, e.z[0] / M / ta, (e.z[0] + (e.z[1] - e.z[0]) * h) / M / ta, f(e.r)]); o[e.r] = 1; } }); if (!W.length) return o;
    RS.forEach(function (r) {
      var z = f(r.i), L = W.filter(function (w) { return w[3] === z; }); if (!L.length) return;
      if (r.q.some(function (c) { return [.2, .5, .8].some(function (a) { return [.2, .5, .8].some(function (b) { var X = c[0] + a, Y = c[1] + b; return L.some(function (w) {
        var e = w[0], k = e.v ? (e.x - X) / sx : (e.y - Y) / sy; if (!(k > w[1] && k < w[2])) return false; var t = e.v ? Y + sy * k - e.y : X + sx * k - e.x; if (t < .04 || t > .96) return false;
        for (var m = .25; m < k; m += .25) { var x = Math.floor(X + sx * m), y = Math.floor(Y + sy * m), v = x < 0 || y < 0 || x >= GW || y >= GH ? -1 : p.c[y * GW + x]; if (v < 0 || f(v) !== z) return k - m < .3; } return true;
      }); }); }); })) o[r.i] = 2;
    }); return o;
  }
  function hours(p, E, city, eave) { // 部屋ごとに、日がとどく時刻(15分きざみ)
    var f = zones(p, E), RS = rooms(p), o = {}; RS.forEach(function (r) { o[r.i] = { fuyu: [], haru: [], natsu: [] }; });
    ['fuyu', 'haru', 'natsu'].forEach(function (k) { for (var h = 4; h < 20; h += .25) { var l = lit(p, E, sun(DAY[k], h, city[1], city[2]), eave, f, RS); for (var i in l) if (l[i] && o[i]) o[i][k].push(h); } });
    return function (r) { return o[r] || { fuyu: [], haru: [], natsu: [] }; };
  }
  function spans(L) { var o = []; L.forEach(function (h) { var l = o[o.length - 1]; if (l && h - l[1] < .26) l[1] = h; else o.push([h, h]); }); return o.map(function (q) { return [q[0], q[1] + .25]; }); }
  function hm(h) { var m = Math.round(h * 60); return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); }
  // ---- 符号(リンクと保存)
  var T = ['genkan', 'ima', 'daidokoro', 'toilet', 'furo', 'senmen', 'shinshitsu', 'kodomo', 'washitsu', 'shosai', 'kaidan', 'shuno', 'rouka', 'kyo', 'doma', 'shako', 'baru'], A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function enc(p) {
    var u = {}, L = [], s = '', i, n; p.c.forEach(function (v) { if (v >= 0 && u[v] === undefined) { u[v] = L.length; L.push(p.r[v]); } });
    for (i = 0; i < p.c.length; i += n) { var v = p.c[i]; for (n = 1; i + n < p.c.length && p.c[i + n] === v && n < 63; n++); s += A64[v < 0 ? 0 : u[v] + 1] + A64[n]; }
    var w = Object.keys(p.w || {}).filter(function (k) { return /^[hv]:\d+:\d+$/.test(k); }).map(function (k) { var q = k.split(':'); return A64[(q[0] === 'v' ? 32 : 0) + (p.w[k] ? 16 : 0)] + A64[+q[1]] + A64[+q[2]]; }).join('');
    return '1.' + Math.round(nm(p.north)) + '.' + (p.shut || '') + '.' + L.map(function (t) { return A64[T.indexOf(t)]; }).join('') + '.' + s + (w ? '.' + w : '');
  }
  function dec(t) {
    try {
      var q = String(t).split('.'), i, c = [], r, w = {}; if (q[0] !== '1' || q.length < 5 || !/^\d{1,3}$/.test(q[1]) || !/^[udlr]{0,4}$/.test(q[2]) || q[3].length > 50) return null; r = q[3].split('').map(function (x) { return T[A64.indexOf(x)]; }); if (r.some(function (x) { return !x; })) return null;
      for (i = 0; i + 1 < q[4].length; i += 2) { var v = A64.indexOf(q[4][i]) - 1, n = A64.indexOf(q[4][i + 1]); if (v < -1 || v >= r.length || n < 1 || c.length + n > GW * GH) return null; while (n--) c.push(v); }
      if (c.length !== GW * GH || c.every(function (x) { return x < 0; })) return null;
      for (i = 0; q[5] && i + 2 < q[5].length; i += 3) { var a = A64.indexOf(q[5][i]); w[(a & 32 ? 'v' : 'h') + ':' + A64.indexOf(q[5][i + 1]) + ':' + A64.indexOf(q[5][i + 2])] = a & 16 ? 1 : 0; }
      return { c: c, r: r, north: +q[1] % 360, shut: q[2], w: w };
    } catch (e) { return null; }
  }
  // rects: [種類,x,y,幅,高さ]。原点は中央によせる
  function make(rs, o) { o = o || {}; var W = 0, H = 0, c = []; rs.forEach(function (q) { W = Math.max(W, q[1] + q[3]); H = Math.max(H, q[2] + q[4]); }); var ox = Math.floor((GW - W) / 2), oy = Math.floor((GH - H) / 2), i; for (i = 0; i < GW * GH; i++) c.push(-1); var L = []; rs.forEach(function (q) { if (q[0] !== '+') L.push(q[0]); var k = L.length - 1; for (var y = 0; y < q[4]; y++) for (var x = 0; x < q[3]; x++) c[(q[2] + y + oy) * GW + q[1] + x + ox] = k; }); var p = { c: c, r: L, north: o.north || 0, shut: o.shut || '', w: {} }; if (o.nw) { edges(p).forEach(function (e) { if (e.ty === 'mado' && ONE[p.r[e.r]]) p.w[e.k] = 0; }); edges(p).forEach(function (e) { if (e.ty === 'mado' && ONE[p.r[e.r]]) p.w[e.k] = 0; }); } return p; }
  var TPL = [
    { id: 'hira', n: '平屋', s: '約86㎡', p: function () { return make([['washitsu', 0, 0, 4, 4], ['shinshitsu', 4, 0, 4, 4], ['shuno', 8, 0, 2, 2], ['toilet', 10, 0, 1, 2], ['furo', 11, 0, 2, 2], ['senmen', 11, 2, 2, 2], ['rouka', 8, 2, 3, 2], ['+', 8, 4, 2, 1], ['genkan', 8, 5, 2, 3], ['ima', 0, 4, 8, 4], ['daidokoro', 10, 4, 3, 4]]); } },
    { id: 'one', n: 'ワンルーム', s: '約23㎡', p: function () { return make([['genkan', 0, 0, 1, 1], ['daidokoro', 0, 1, 1, 2], ['rouka', 1, 0, 1, 3], ['toilet', 2, 0, 2, 1], ['furo', 2, 1, 2, 2], ['kyo', 0, 3, 4, 4], ['baru', 0, 7, 4, 1]], { shut: 'lr', nw: 1 }); } },
    { id: 'ldk1', n: '1LDK', s: '約41㎡', p: function () { return make([['toilet', 0, 0, 2, 1], ['shuno', 2, 0, 1, 1], ['furo', 0, 1, 2, 2], ['senmen', 2, 1, 1, 2], ['genkan', 3, 0, 1, 1], ['rouka', 3, 1, 1, 2], ['shinshitsu', 4, 0, 3, 4], ['daidokoro', 0, 3, 4, 1], ['ima', 0, 4, 7, 3], ['baru', 0, 7, 7, 1]], { shut: 'lr', nw: 1 }); } },
    { id: 'ldk3', n: '3LDKマンション', s: '約70㎡', p: function () { return make([['kodomo', 0, 0, 3, 4], ['genkan', 3, 0, 1, 2], ['rouka', 3, 2, 1, 5], ['shinshitsu', 4, 0, 3, 4], ['toilet', 0, 4, 1, 2], ['senmen', 1, 4, 2, 2], ['furo', 0, 6, 3, 2], ['shuno', 4, 4, 3, 1], ['daidokoro', 4, 5, 3, 2], ['ima', 3, 7, 4, 5], ['washitsu', 0, 8, 3, 4], ['baru', 0, 12, 7, 2]], { shut: 'lr', nw: 1 }); } },
    { id: 'kai2', n: '二階建ての一階', s: '約46㎡', p: function () { return make([['toilet', 0, 0, 1, 2], ['senmen', 1, 0, 2, 2], ['furo', 0, 2, 3, 2], ['kaidan', 3, 0, 2, 2], ['rouka', 3, 2, 4, 1], ['genkan', 5, 0, 2, 2], ['shuno', 7, 0, 1, 3], ['daidokoro', 0, 4, 3, 3], ['ima', 3, 3, 5, 4]]); } },
    { id: 'el', n: 'L字の家', s: '約91㎡', p: function () { return make([['washitsu', 0, 0, 4, 4], ['kodomo', 4, 0, 4, 4], ['rouka', 0, 4, 8, 1], ['shinshitsu', 0, 5, 4, 5], ['furo', 4, 5, 2, 2], ['senmen', 6, 5, 2, 2], ['shuno', 4, 7, 2, 3], ['toilet', 6, 7, 2, 1], ['shosai', 6, 8, 2, 2], ['genkan', 8, 4, 2, 2], ['ima', 8, 6, 5, 4], ['daidokoro', 10, 4, 3, 2]]); } },
    { id: 'nou', n: '昔の農家', s: '約106㎡', p: function () { return make([['shinshitsu', 0, 0, 5, 4], ['ima', 5, 0, 5, 4], ['washitsu', 0, 4, 5, 4], ['washitsu', 5, 4, 5, 4], ['doma', 10, 0, 6, 8], ['daidokoro', 12, 0, 3, 3]]); } }
  ];
  root.KC = { TPL: TPL, R: R, D8: D8, DN: DN, GW: GW, GH: GH, M: M, CITY: CITY, DAY: DAY, OUT: OUT, nm: nm, decl: decl, sun: sun, rise: rise, isH: isH, cells: cells, bbox: bbox, trim: trim, center: center, dir: dir, az: az, edo: edo, CN: CN, VW: VW, rooms: rooms, look: look, share: share, dents: dents, parts: parts, KK: KK, kake: kake, edges: edges, zones: zones, hit: hit, FA: FA, hours: hours, lit: lit, spans: spans, hm: hm, T: T, enc: enc, dec: dec, make: make, WIN: WIN };
})(typeof window !== 'undefined' ? window : module.exports);
