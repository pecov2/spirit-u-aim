/* 星の絵・星図・今夜の空の計算 */
(function () {
  'use strict';
  var D = window.SD, TAU = Math.PI * 2, rad = Math.PI / 180;

  // ---- 星の絵 (SVG) ----
  function art(k, s) {
    var o = '<circle cx="60" cy="60" r="56" fill="#2B2850"/>' + [[24, 40], [92, 30], [98, 78], [30, 86], [66, 14], [58, 106]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.3" fill="#fff" opacity=".6"/>'; }).join('');
    if (k === 'ple') [[60, 42, 6], [42, 56, 5], [76, 58, 5], [54, 74, 4], [72, 78, 4], [36, 38, 3], [84, 40, 3]].forEach(function (p) { o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] * 2.3 + '" fill="#F5C2D6" opacity=".22"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="#F4F0FF"/>'; });
    if (k === 'sir') o += '<circle cx="60" cy="60" r="30" fill="#7FA9D9" opacity=".32"/><path d="M60 20l7 33 33 7-33 7-7 33-7-33-33-7 33-7z" fill="#fff"/><circle cx="88" cy="82" r="3" fill="#CFE1F5"/>';
    if (k === 'arc') o += '<circle cx="60" cy="60" r="30" fill="#F2A33A" opacity=".28"/><circle cx="60" cy="60" r="18" fill="#F2A33A" stroke="#F5D66D" stroke-width="3"/><path d="M60 28v-8M60 100v-8M28 60h-8M100 60h-8" stroke="#F5D66D" stroke-width="3" stroke-linecap="round"/>';
    if (k === 'and') o += '<g transform="rotate(-25 60 60)"><ellipse cx="60" cy="60" rx="44" ry="16" fill="#9B6FC4" opacity=".55"/><ellipse cx="60" cy="60" rx="29" ry="9" fill="#DCCFF6" opacity=".85"/><path d="M20 62c10 14 58 16 78 0M100 57c-12-13-58-15-78 0" fill="none" stroke="#F1EAFF" stroke-width="1.6" opacity=".7"/></g><circle cx="60" cy="60" r="6" fill="#fff"/>';
    if (k === 'ori') o += '<path d="M34 30L46 56M86 32L74 56M46 58l14 2 14-4M46 58L38 92M74 56L86 90M34 30L60 20 86 32" stroke="#8FD6D2" stroke-width="1.8" fill="none"/>' + [[34, 30, 6, '#F07A5A'], [86, 32, 4, '#fff'], [46, 58, 3.6, '#fff'], [60, 60, 3.6, '#fff'], [74, 56, 3.6, '#fff'], [38, 92, 4, '#fff'], [86, 90, 5.6, '#CFE1F5'], [60, 20, 2.4, '#fff']].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="' + p[3] + '"/>'; }).join('');
    if (k === 'lyr') o += '<path d="M42 90c-9-20-7-44 7-56M78 90c9-20 7-44-7-56M40 90h40M47 42h26" fill="none" stroke="#F5D66D" stroke-width="4" stroke-linecap="round"/><path d="M54 42v48M60 42v48M66 42v48" stroke="#F5D66D" stroke-width="1.6"/><circle cx="49" cy="28" r="10" fill="#fff" opacity=".2"/><circle cx="49" cy="28" r="5.4" fill="#fff"/>';
    if (k === 'gai') o += '<circle cx="60" cy="62" r="34" fill="#7FA9D9"/><path d="M34 46c12-10 22 4 32-4s14-10 20-2c4 8-2 14-12 14-8 0-10 10-18 10-10 0-26-6-22-18ZM50 76c8-4 20-2 24 6 2 6-8 12-16 12-6-2-14-14-8-18Z" fill="#8FBF7F"/><circle cx="60" cy="62" r="34" fill="none" stroke="#DDEBF5" stroke-width="2.4"/>';
    return '<svg viewBox="0 0 120 120" width="' + s + '" height="' + s + '" aria-hidden="true">' + o + '</svg>';
  }

  // ---- 星図 ----
  var HOME = { lyr: [.5, .13], ple: [.2, .25], and: [.81, .24], sir: [.16, .54], arc: [.85, .53], ori: [.5, .42], gai: [.5, .87] };
  var GX = [.36, .64, .28, .72, .2, .8, .43, .57];
  // かすかな背景の星(いつも同じ並び)
  var BG = [], sd = 7; function rnd() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
  for (var i = 0; i < 150; i++) BG.push([rnd(), rnd() * .84, rnd(), rnd() * TAU]);
  // 名前の書かれる真下をさけて、まわりに置く
  var SLOT = [205, 325, 262, 158, 22, 232, 295, 180];
  function place(picks) {
    var n = {};
    return picks.map(function (k, i) {
      var j = n[k] = (n[k] || 0) + 1;
      if (k === 'gai') return { k: k, x: GX[(j - 1) % 8], y: .852 + (j % 3) * .012, i: i };
      var a = SLOT[(j - 1 + D.ORDER.indexOf(k)) % 8] * rad, r = .078 + .009 * ((j * 3) % 5);
      return { k: k, x: HOME[k][0] + Math.cos(a) * r, y: HOME[k][1] + Math.sin(a) * r * .86, i: i };
    });
  }
  // 星を最短でつないで、星座の形にする(最小全域木)
  function tree(P) {
    if (P.length < 2) return [];
    var inT = [0], E = [];
    while (inT.length < P.length) {
      var b = null;
      inT.forEach(function (a) { P.forEach(function (q, j) { if (inT.indexOf(j) > -1) return; var d = Math.hypot(P[a].x - q.x, P[a].y - q.y); if (!b || d < b[2]) b = [a, j, d]; }); });
      inT.push(b[1]); E.push(b);
    }
    return E;
  }
  function star4(c, x, y, r) { c.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? r * .3 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
  function glyph(c, k, x, y, u, on) {
    var col = D.STAR[k].c; c.save(); c.translate(x, y); c.globalAlpha *= on ? 1 : .55;
    var g = c.createRadialGradient(0, 0, 0, 0, 0, u * 2.6); g.addColorStop(0, col + (on ? '88' : '44')); g.addColorStop(1, col + '00'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, u * 2.6, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.strokeStyle = col; c.lineWidth = u * .12; c.lineCap = 'round';
    if (k === 'ple') [[0, -.5, .3], [-.7, 0, .24], [.65, .05, .24], [-.2, .6, .2], [.45, .7, .18], [-.9, -.7, .15], [.9, -.6, .15]].forEach(function (p) { c.beginPath(); c.arc(p[0] * u, p[1] * u, p[2] * u, 0, TAU); c.fill(); });
    if (k === 'sir') { star4(c, 0, 0, u * 1.35); c.fill(); }
    if (k === 'arc') { c.fillStyle = col; c.beginPath(); c.arc(0, 0, u * .72, 0, TAU); c.fill(); c.strokeStyle = '#F5D66D'; c.stroke(); }
    if (k === 'and') { c.rotate(-.45); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, u * 1.4, u * .5, 0, 0, TAU); c.fill(); c.fillStyle = '#F1EAFF'; c.beginPath(); c.ellipse(0, 0, u * .8, u * .26, 0, 0, TAU); c.fill(); }
    if (k === 'ori') { c.beginPath(); c.moveTo(-.8 * u, -1 * u); c.lineTo(-.4 * u, 0); c.lineTo(-.7 * u, u); c.moveTo(.8 * u, -.95 * u); c.lineTo(.4 * u, -.1 * u); c.lineTo(.8 * u, u); c.moveTo(-.4 * u, 0); c.lineTo(.4 * u, -.1 * u); c.stroke(); [[-.8, -1, .22, '#F07A5A'], [.8, -.95, .15], [-.4, 0, .14], [0, -.05, .14], [.4, -.1, .14], [-.7, 1, .15], [.8, 1, .2]].forEach(function (p) { c.fillStyle = p[3] || '#fff'; c.beginPath(); c.arc(p[0] * u, p[1] * u, p[2] * u, 0, TAU); c.fill(); }); }
    if (k === 'lyr') { c.lineWidth = u * .16; c.beginPath(); c.moveTo(-.6 * u, .9 * u); c.quadraticCurveTo(-1 * u, -.2 * u, -.35 * u, -.8 * u); c.moveTo(.6 * u, .9 * u); c.quadraticCurveTo(1 * u, -.2 * u, .35 * u, -.8 * u); c.moveTo(-.65 * u, .9 * u); c.lineTo(.65 * u, .9 * u); c.moveTo(-.5 * u, -.45 * u); c.lineTo(.5 * u, -.45 * u); c.stroke(); c.lineWidth = u * .07; [-.2, 0, .2].forEach(function (v) { c.beginPath(); c.moveTo(v * u, -.45 * u); c.lineTo(v * u, .9 * u); c.stroke(); }); c.beginPath(); c.arc(-.35 * u, -1 * u, .2 * u, 0, TAU); c.fill(); }
    c.restore();
  }
  // 地面に立つ、役割のしるし
  function sign(c, r, x, y, u) {
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = u * .07; c.strokeStyle = '#17152F'; var Y = '#F5D66D', P = '#F4EBD5';
    if (r === 'lig') { c.save(); var bg = c.createLinearGradient(-4 * u, 0, 4 * u, 0); bg.addColorStop(0, '#F5D66D00'); bg.addColorStop(.5, '#F5D66D99'); bg.addColorStop(1, '#F5D66D00'); c.fillStyle = bg; c.beginPath(); c.moveTo(0, -1.62 * u); c.lineTo(4 * u, -2.6 * u); c.lineTo(4 * u, -1 * u); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, -1.62 * u); c.lineTo(-4 * u, -2.6 * u); c.lineTo(-4 * u, -1 * u); c.closePath(); c.fill(); c.restore(); c.fillStyle = P; c.beginPath(); c.moveTo(-.34 * u, 0); c.lineTo(-.2 * u, -1.4 * u); c.lineTo(.2 * u, -1.4 * u); c.lineTo(.34 * u, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#E5502E'; c.fillRect(-.27 * u, -.8 * u, .54 * u, .3 * u); c.fillStyle = Y; c.fillRect(-.2 * u, -1.8 * u, .4 * u, .38 * u); c.strokeRect(-.2 * u, -1.8 * u, .4 * u, .38 * u); c.fillStyle = '#E5502E'; c.beginPath(); c.moveTo(-.3 * u, -1.8 * u); c.lineTo(0, -2.12 * u); c.lineTo(.3 * u, -1.8 * u); c.closePath(); c.fill(); c.stroke(); }
    if (r === 'bel') { c.strokeStyle = P; c.lineWidth = u * .13; c.beginPath(); c.moveTo(-.85 * u, 0); c.lineTo(-.72 * u, -1.75 * u); c.moveTo(.85 * u, 0); c.lineTo(.72 * u, -1.75 * u); c.moveTo(-1.05 * u, -1.75 * u); c.lineTo(1.05 * u, -1.75 * u); c.stroke(); c.fillStyle = Y; c.strokeStyle = '#17152F'; c.lineWidth = u * .07; c.beginPath(); c.moveTo(-.55 * u, -.5 * u); c.quadraticCurveTo(-.36 * u, -.7 * u, -.36 * u, -1.1 * u); c.quadraticCurveTo(-.34 * u, -1.55 * u, 0, -1.55 * u); c.quadraticCurveTo(.34 * u, -1.55 * u, .36 * u, -1.1 * u); c.quadraticCurveTo(.36 * u, -.7 * u, .55 * u, -.5 * u); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(0, -.42 * u, .12 * u, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = Y; c.globalAlpha *= .6; [1.25, 1.6].forEach(function (q) { c.beginPath(); c.arc(0, -.95 * u, q * u, -.5, .35); c.stroke(); c.beginPath(); c.arc(0, -.95 * u, q * u, Math.PI - .35, Math.PI + .5); c.stroke(); }); }
    if (r === 'hea') { c.fillStyle = P; c.beginPath(); c.moveTo(-.75 * u, 0); c.lineTo(-.75 * u, -.8 * u); c.lineTo(0, -1.4 * u); c.lineTo(.75 * u, -.8 * u); c.lineTo(.75 * u, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#E5502E'; c.beginPath(); c.moveTo(-.98 * u, -.7 * u); c.lineTo(0, -1.5 * u); c.lineTo(.98 * u, -.7 * u); c.lineTo(.78 * u, -.6 * u); c.lineTo(0, -1.22 * u); c.lineTo(-.78 * u, -.6 * u); c.closePath(); c.fill(); c.stroke(); c.fillStyle = Y; c.fillRect(-.27 * u, -.6 * u, .54 * u, .42 * u); c.strokeRect(-.27 * u, -.6 * u, .54 * u, .42 * u); c.strokeStyle = P; c.globalAlpha *= .75; c.beginPath(); c.moveTo(.5 * u, -1.35 * u); c.bezierCurveTo(.2 * u, -1.75 * u, .85 * u, -1.8 * u, .5 * u, -2.25 * u); c.stroke(); }
    if (r === 'bri') { c.strokeStyle = P; c.lineWidth = u * .12; c.beginPath(); c.moveTo(-1.7 * u, 0); c.quadraticCurveTo(0, -1.15 * u, 1.7 * u, 0); c.stroke(); c.beginPath(); c.moveTo(-1.7 * u, -.42 * u); c.quadraticCurveTo(0, -1.65 * u, 1.7 * u, -.42 * u); c.stroke(); c.lineWidth = u * .08;[-.95, -.45, 0, .45, .95].forEach(function (v) { var q = 1 - (v / 1.7) * (v / 1.7); c.beginPath(); c.moveTo(v * u, -.575 * q * u); c.lineTo(v * u, (-.42 - .615 * q) * u); c.stroke(); }); c.fillStyle = Y;[-1.7, 1.7].forEach(function (v) { c.beginPath(); c.arc(v * u, -.55 * u, .17 * u, 0, TAU); c.fill(); }); }
    c.restore();
  }
  /* o = {picks, w, h, t(秒), role, fit(0..12), labels, main, sub, grow(0..1: 最後の星の飛びぐあい), lit(0..1), quiet} */
  function chart(c, o) {
    var W = o.w, H = o.h, mn = Math.min(W, H), S = Math.max(mn, Math.min(Math.max(W, H) * .66, mn * 1.35)), t = o.t || 0, X = function (v) { return v * W; }, Y = function (v) { return v * H; };
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#17152F'); g.addColorStop(.6, '#2B2850'); g.addColorStop(.86, '#6B4F86'); g.addColorStop(1, '#6B4F86'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    BG.forEach(function (b) { c.globalAlpha = .22 + .4 * b[2] * (.7 + .3 * Math.sin(t * 1.4 + b[3])); c.fillStyle = '#fff'; c.beginPath(); c.arc(X(b[0]), Y(b[1]), S * (.0012 + .0018 * b[2]), 0, TAU); c.fill(); }); c.globalAlpha = 1;
    // 地面
    c.fillStyle = '#17152F'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, Y(.855)); c.quadraticCurveTo(X(.5), Y(.79), W, Y(.855)); c.lineTo(W, H); c.closePath(); c.fill();
    c.strokeStyle = '#8FBF7F'; c.lineWidth = S * .006; c.beginPath(); c.moveTo(0, Y(.855)); c.quadraticCurveTo(X(.5), Y(.79), W, Y(.855)); c.stroke();
    var P = place(o.picks), cnt = {}; P.forEach(function (p) { cnt[p.k] = (cnt[p.k] || 0) + 1; });
    D.ORDER.forEach(function (k) {
      if (k === 'gai') return; var big = o.main === k ? 1.5 : 1;
      glyph(c, k, X(HOME[k][0]), Y(HOME[k][1]), S * .022 * big, !!cnt[k]);
    });
    // 星座の線
    var E = tree(P), last = P.length - 1, gr = o.grow == null ? 1 : o.grow;
    c.lineCap = 'round';
    E.forEach(function (e, n) {
      var a = P[e[0]], b = P[e[1]], al = (a.i === last || b.i === last) ? Math.max(0, gr * 2 - 1) : 1; if (o.lit != null) al *= Math.max(0, Math.min(1, o.lit * E.length - n)); if (!al) return;
      c.globalAlpha = al * .85; c.strokeStyle = '#F5D66D'; c.lineWidth = S * .0034; c.beginPath(); c.moveTo(X(a.x), Y(a.y)); c.lineTo(X(a.x + (b.x - a.x) * al), Y(a.y + (b.y - a.y) * al)); c.stroke();
    }); c.globalAlpha = 1;
    P.forEach(function (p) {
      var x = X(p.x), y = Y(p.y), q = 1;
      if (p.i === last && gr < 1) { var e = 1 - Math.pow(1 - gr, 3), sx = X(.5), sy = Y(1.05); c.globalAlpha = .5 * (1 - gr); c.strokeStyle = '#fff'; c.lineWidth = S * .004; c.beginPath(); c.moveTo(sx + (x - sx) * Math.max(0, e - .25), sy + (y - sy) * Math.max(0, e - .25)); x = sx + (x - sx) * e; y = sy + (y - sy) * e; c.lineTo(x, y); c.stroke(); c.globalAlpha = 1; }
      var r = S * .0125 * (1 + .12 * Math.sin(t * 2 + p.i)) * q, h = c.createRadialGradient(x, y, 0, x, y, r * 2.6); h.addColorStop(0, D.STAR[p.k].c + 'AA'); h.addColorStop(1, D.STAR[p.k].c + '00'); c.fillStyle = h; c.beginPath(); c.arc(x, y, r * 2.6, 0, TAU); c.fill();
      if (p.k === 'gai') { c.fillStyle = '#F5D66D'; c.fillRect(x - r * .55, y - r * .55, r * 1.1, r * 1.1); } else { c.fillStyle = '#fff'; star4(c, x, y, r); c.fill(); }
    });
    if (o.labels !== false) D.ORDER.forEach(function (k) {
      if (k === 'gai') return; var y = Y(HOME[k][1]) + S * (o.main === k ? .078 : .066);
      c.font = '700 ' + Math.max(10.5, S * .024) + 'px "Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = S * .009; c.strokeStyle = 'rgba(30,27,62,.85)'; c.strokeText(D.STAR[k].s || D.STAR[k].n, X(HOME[k][0]), y); c.fillStyle = cnt[k] ? '#fff' : 'rgba(255,255,255,.66)'; c.fillText(D.STAR[k].s || D.STAR[k].n, X(HOME[k][0]), y);
    });
    if (o.role) sign(c, o.role, X(.5), Y(.835), S * .062);
    // 種: 地球となじんでいるほど、地面に近い
    if (o.fit != null) {
      var f = o.fit / 12, hx = X(.7), gy = Y(.836), hy = gy - S * (.012 + .15 * (1 - f)) + Math.sin(t * 1.1) * S * .004 * (1 - f), sR = S * .013;
      c.setLineDash([S * .004, S * .012]); c.strokeStyle = 'rgba(244,235,213,.7)'; c.lineWidth = S * .003; c.beginPath(); c.moveTo(hx, hy + sR); c.lineTo(hx, gy); c.stroke(); c.setLineDash([]);
      if (f > .66) { c.strokeStyle = '#8FBF7F'; c.fillStyle = '#8FBF7F'; c.lineWidth = S * .006; c.beginPath(); c.moveTo(hx, gy); c.lineTo(hx, gy - S * .06); c.stroke();[-1, 1].forEach(function (d) { c.beginPath(); c.ellipse(hx + d * S * .018, gy - S * .062, S * .019, S * .009, d * -.5, 0, TAU); c.fill(); }); }
      else { c.fillStyle = '#F5D66D'; c.strokeStyle = '#17152F'; c.lineWidth = S * .003; c.beginPath(); c.moveTo(hx, hy - sR * 1.8); c.quadraticCurveTo(hx + sR * 1.5, hy, hx, hy + sR); c.quadraticCurveTo(hx - sR * 1.5, hy, hx, hy - sR * 1.8); c.fill(); c.stroke(); }
    }
  }

  // ---- 今夜の空 ----
  var CITY = [['札幌', 43.06, 141.35], ['仙台', 38.27, 140.87], ['東京', 35.68, 139.77], ['名古屋', 35.18, 136.9], ['大阪', 34.69, 135.5], ['広島', 34.39, 132.46], ['福岡', 33.59, 130.4], ['那覇', 26.21, 127.68]];
  function days(ms) { return ms / 86400000 - 10957.5; } // J2000.0 からの日数
  function altaz(ms, ra, de, lat, lon) {
    var lst = (280.46061837 + 360.98564736629 * days(ms) + lon) * rad, H = lst - ra * rad, la = lat * rad, d = de * rad;
    var al = Math.asin(Math.sin(la) * Math.sin(d) + Math.cos(la) * Math.cos(d) * Math.cos(H));
    var az = Math.atan2(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(la) - Math.cos(d) * Math.sin(la) * Math.cos(H));
    return [al / rad, (az / rad + 360) % 360];
  }
  function sun(ms) { var n = days(ms), L = (280.46 + .9856474 * n) % 360, g = (357.528 + .9856003 * n) * rad, l = (L + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * rad, e = 23.439 * rad; return [Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) / rad, Math.asin(Math.sin(e) * Math.sin(l)) / rad]; }
  var DIR = ['北', '北北東', '北東', '東北東', '東', '東南東', '南東', '南南東', '南', '南南西', '南西', '西南西', '西', '西北西', '北西', '北北西'];
  function dir(a) { return DIR[Math.round(a / 22.5) % 16]; }
  function jst(ms) { var d = new Date(ms + 324e5); return { h: d.getUTCHours(), m: d.getUTCMinutes(), mo: d.getUTCMonth() + 1, d: d.getUTCDate() }; }
  function hm(ms) { var j = jst(ms); return j.h + ':' + ('0' + j.m).slice(-2); }
  function word(al) { return al > 72 ? '頭の真上近く' : al > 50 ? '見上げる高さ' : al > 30 ? '空のまんなかほど' : al > 18 ? 'やや低い空' : '地平線の近く'; }
  // 今夜(日本時間の18時〜翌5時半)、いちばん見やすい時刻をさがす
  function tonight(k, ci, now) {
    var s = D.STAR[k].sky, C = CITY[ci], j = jst(now), base = now - ((j.h * 60 + j.m) * 6e4) - now % 6e4; if (j.h < 4) base -= 864e5; // その日の0時
    if (s.sun) { // 次の日の出
      var st = now, p = null; for (var m = 0; m < 1500; m++) { var ms = st + m * 6e4, u = sun(ms), q = altaz(ms, u[0], u[1], C[1], C[2])[0]; if (p != null && p < -.83 && q >= -.83) return { sun: 1, ms: ms, az: altaz(ms, u[0], u[1], C[1], C[2])[1] }; p = q; } return null;
    }
    var L = [], best = null;
    for (var i = 0; i <= 26; i++) { var ms2 = base + 18 * 36e5 + i * 18e5, u2 = sun(ms2); if (altaz(ms2, u2[0], u2[1], C[1], C[2])[0] > -9) continue; var a = altaz(ms2, s.ra * 15, s.de, C[1], C[2]); if (a[0] < 12) continue; L.push([ms2, a[0], a[1]]); }
    if (!L.length) return { none: 1, mo: bestMonth(s.ra) };
    L.forEach(function (v) { var h = jst(v[0]).h, sc = v[1] - (h >= 23 ? 25 + (h - 23) * 6 : h < 6 ? 34 + h * 6 : 0); if (!best || sc > best[3]) best = [v[0], v[1], v[2], sc]; });
    return { ms: best[0], al: best[1], az: best[2], from: L[0][0], to: L[L.length - 1][0] };
  }
  // 夜9時ごろに南中する月
  function bestMonth(ra) { return ((Math.round((ra - 21 + 24) % 24 / 2 + 9.23 - 1) % 12) + 12) % 12 + 1; }
  window.SKY = { art: art, chart: chart, glyph: glyph, sign: sign, place: place, tree: tree, tonight: tonight, CITY: CITY, dir: dir, hm: hm, jst: jst, word: word, altaz: altaz, sun: sun, bestMonth: bestMonth };
})();
