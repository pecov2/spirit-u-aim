/* 月の絵と、待つ人の絵。すべてこのページのための自作。海の場所と大きさは、月面の緯度・経度から描いている */
(function (root) {
  'use strict';
  var R = Math.PI / 180;
  function rnd(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // 経度(東が+)・緯度・半径(度)・横の伸び・かたむき・ゆらぎの種
  var MARE = [['tran', 30, 8, 14, 1.12, -14, 1], ['tran', 22, 3, 8, 1.1, 0, 2], ['tran', 40, 5, 8, 1, 0, 3], ['sere', 17.5, 27.5, 11.2, 1.04, 0, 4], ['cris', 59, 17, 8.2, 1.35, 0, 5], ['fecu', 51, -4, 10, .92, 0, 6], ['fecu', 52, -14, 8.4, .8, 0, 7], ['nect', 35, -15, 5.8, 1, 0, 8], ['imbr', -16, 34, 18.5, 1.08, 0, 9], ['imbr', -5, 27, 9, 1, 0, 10], ['vapo', 4, 13, 4.6, 1.1, 0, 11], ['medi', 1, 2, 4, 1.4, 0, 12], ['nubi', -15, -19, 10.5, 1.05, 10, 13], ['cogn', -24, -9, 8.4, 1.1, 0, 14], ['humo', -39, -24, 7, 1, 0, 15], ['proc', -56, 18, 14, .9, 0, 16], ['proc', -50, 4, 13, 1, 0, 17], ['proc', -58, 34, 11, .8, 0, 18], ['proc', -44, 16, 12, 1, 0, 19], ['proc', -42, -6, 9, 1.1, 0, 20], ['insu', -30, 7, 8, 1.1, 0, 21], ['proc', -46, 44, 7, 1.4, 25, 22], ['frig', -30, 57, 3.6, 3.4, -4, 23], ['frig', -5, 57.5, 3.4, 4.2, 2, 24], ['frig', 22, 56, 3.4, 3.4, 5, 25], ['frig', 38, 50, 3.2, 1.6, 12, 26]];
  var DARK = [['plato', -9, 51, 1.7], ['grim', -68, -5.5, 2.6]];
  var RAY = [[-11, -43, 2.6, 46, 11], [-20, 9.6, 2.2, 15, 9], [-38, 8, 1.2, 10, 8], [-47.5, 23.7, 1.4, 7, 6], [61, -9, 1.6, 12, 7], [-21, 75, 1.4, 14, 7], [30, 16, .9, 5, 6], [33, 22, .8, 4, 5]];
  function ort(lon, lat) { return [Math.cos(lat * R) * Math.sin(lon * R), -Math.sin(lat * R), Math.cos(lat * R) * Math.cos(lon * R)]; }
  function blob(m, k) {                                   // 球の上の、ゆらいだ円 → 正面から見た形
    var q = rnd(m[6] * 77 + 5), a = [], i, p1 = q() * 6.3, p2 = q() * 6.3, p3 = q() * 6.3, o = [];
    for (i = 0; i < 56; i++) { var t = i / 56 * 2 * Math.PI, r = m[3] * (k || 1) * (1 + .09 * Math.sin(3 * t + p1) + .06 * Math.sin(5 * t + p2) + .035 * Math.sin(9 * t + p3)), u = r * Math.cos(t) * m[4], v = r * Math.sin(t), c = Math.cos(m[5] * R), s = Math.sin(m[5] * R), x = u * c - v * s, y = u * s + v * c, la = m[2] + y, lo = m[1] + x / Math.max(.3, Math.cos(la * R)); a = ort(lo, la); o.push([a[0], a[1]]); }
    return o;
  }
  function trace(c, o, r) { c.beginPath(); o.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0] * r, p[1] * r); }); c.closePath(); }
  var tex = null, TR = 300;
  function texture() {
    if (tex) return tex; var cv = document.createElement('canvas'), z = TR * 2; cv.width = cv.height = z; var c = cv.getContext('2d'); c.translate(TR, TR); c.beginPath(); c.arc(0, 0, TR, 0, 7); c.clip();
    var g = c.createRadialGradient(-TR * .1, -TR * .1, TR * .2, 0, 0, TR); g.addColorStop(0, '#FFF6D2'); g.addColorStop(.8, '#F9E9B4'); g.addColorStop(1, '#EBD18A'); c.fillStyle = g; c.fillRect(-TR, -TR, z, z);
    var q = rnd(11), i, p;
    c.fillStyle = '#EFD9966E'; for (i = 0; i < 90; i++) { p = ort(q() * 150 - 75, q() * -70 - 8); c.beginPath(); c.ellipse(p[0] * TR, p[1] * TR, 3 + q() * 9, 2 + q() * 7, 0, 0, 7); c.fill(); }
    c.fillStyle = '#E2C681'; MARE.forEach(function (m) { trace(c, blob(m, 1.13), TR); c.fill(); });
    c.fillStyle = '#CFAE6B'; MARE.forEach(function (m) { trace(c, blob(m), TR); c.fill(); });
    c.fillStyle = '#C29E5C'; MARE.forEach(function (m) { if (/tran|nubi|humo|cris|fecu|imbr|proc/.test(m[0])) { trace(c, blob(m, .68), TR); c.globalAlpha = .5; c.fill(); c.globalAlpha = 1; } });
    c.fillStyle = '#B5914F'; DARK.forEach(function (d) { trace(c, blob([0, d[1], d[2], d[3], 1.2, 0, 40]), TR); c.fill(); });
    RAY.forEach(function (y, j) { var w = rnd(j + 60); c.strokeStyle = '#FFF8DC'; c.lineCap = 'round'; for (var i = 0; i < y[4]; i++) { var a = (i + w() * .7) / y[4] * 6.283, l = y[3] * (.45 + w() * .6), k = Math.cos(y[1] * R), e, n = 8; c.globalAlpha = .5; for (e = 0; e < n; e++) { var s0 = y[2] + (l - y[2]) * e / n, s1 = y[2] + (l - y[2]) * (e + 1) / n, A = ort(y[0] + Math.cos(a) * s0 / Math.max(.4, k), y[1] + Math.sin(a) * s0), B = ort(y[0] + Math.cos(a) * s1 / Math.max(.4, k), y[1] + Math.sin(a) * s1); if (A[2] < .05 || B[2] < .05) break; c.lineWidth = Math.max(.6, 4.4 * (1 - e / n) * (y[2] / 2.4)); c.beginPath(); c.moveTo(A[0] * TR, A[1] * TR); c.lineTo(B[0] * TR, B[1] * TR); c.stroke(); } } c.globalAlpha = 1; c.fillStyle = '#FFFBE8'; trace(c, blob([0, y[0], y[1], y[2], 1, 0, 50 + j]), TR); c.fill(); });
    return tex = cv;
  }
  // ph=月の位相(0新月 90上弦 180満月)、rot=月の北の向き(度、時計まわり)
  function moon(c, x, y, r, ph, rot, o) {
    o = o || {}; c.save(); c.translate(x, y); c.rotate((rot || 0) * R); c.beginPath(); c.arc(0, 0, r, 0, 7); c.save(); c.clip();
    if (o.lit) {                                          // うす明るい空: 暗い側は空にとけるので、光る側だけを描く
      var lw = ((ph % 360) + 360) % 360, ls = lw < 180 ? 1 : -1, lk = Math.cos((lw < 180 ? Math.max(36, lw) : Math.min(324, lw)) * R), lt; c.beginPath(); for (lt = -90; lt <= 90; lt += 6) c.lineTo(ls * r * Math.cos(lt * R), r * Math.sin(lt * R)); for (lt = 90; lt >= -90; lt -= 6) c.lineTo(ls * lk * r * Math.cos(lt * R), r * Math.sin(lt * R)); c.closePath(); c.clip();
    }
    c.drawImage(texture(), -r, -r, r * 2, r * 2); if (o.tint) { c.globalAlpha = o.tint; c.globalCompositeOperation = 'multiply'; c.fillStyle = '#F08A4A'; c.fillRect(-r, -r, 2 * r, 2 * r); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
    if (o.lit) { var wl = lw < 180 ? lw : 360 - lw; if (wl < 70) { c.globalAlpha = .75 * (1 - wl / 90); c.fillStyle = '#FFFBE6'; c.fillRect(-r, -r, 2 * r, 2 * r); } c.restore(); c.restore(); return; }
    var bg = r > 90, st = bg ? 30 : r > 16 ? 6 : 2, i, w = ((ph % 360) + 360) % 360; c.fillStyle = o.dark || '#2A3560';
    for (i = 0; i < st; i++) { var q = w + (i - (st - 1) / 2) * (bg ? .36 : r > 16 ? 1.5 : 1) * (w < 180 ? 1 : -1); c.globalAlpha = 1 - Math.pow(1 - (o.shade || .94), 1 / st * 1.0); shadow(c, r + .6, Math.max(0, Math.min(360, q))); c.fill(); }
    if (o.thin && w > 9 && w < 351 && (w < 27 || w > 333)) { var sg = w < 180 ? 1 : -1, kk = Math.cos(27 * R), t; c.globalAlpha = 1; c.fillStyle = '#FFE9A6'; c.beginPath(); for (i = 0; i <= 24; i++) { t = -90 + i * 7.5; c.lineTo(sg * r * Math.cos(t * R), r * Math.sin(t * R)); } for (i = 24; i >= 0; i--) { t = -90 + i * 7.5; c.lineTo(sg * kk * r * Math.cos(t * R), r * Math.sin(t * R)); } c.closePath(); c.fill(); }
    c.globalAlpha = 1; if (o.um) { c.rotate(-(rot || 0) * R); umb(c, r, o.um); } c.restore(); if (o.line) { c.strokeStyle = o.line; c.lineWidth = o.lw || 1; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } c.restore();
  }
  function umb(c, r, u) {                                 // 月食: 地球の影
    var x = u.x * r, y = u.y * r, q = u.r * r, k = u.tot ? 1 : Math.max(0, (u.k - .72) / .28), g = c.createRadialGradient(x, y, q * .2, x, y, q); g.addColorStop(0, 'rgba(96,26,20,' + (.9 - .06 * k) + ')'); g.addColorStop(.72, 'rgba(' + (74 + 74 * k | 0) + ',' + (28 + 30 * k | 0) + ',' + (34 - 2 * k | 0) + ',' + (.9 - .1 * k) + ')'); g.addColorStop(.965, 'rgba(' + (60 + 130 * k | 0) + ',' + (34 + 62 * k | 0) + ',' + (50 + 2 * k | 0) + ',' + (.86 - .2 * k) + ')'); g.addColorStop(1, 'rgba(70,40,54,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill();
  }
  function shadow(c, r, w) {                              // かげの部分
    var wax = w < 180, k = Math.cos(w * R), s = wax ? -1 : 1, i, t; c.beginPath();
    for (i = 0; i <= 24; i++) { t = -90 + i * 7.5; c.lineTo(s * r * Math.cos(t * R), r * Math.sin(t * R)); }
    for (i = 24; i >= 0; i--) { t = -90 + i * 7.5; c.lineTo(-s * k * r * Math.cos(t * R), r * Math.sin(t * R)); } c.closePath();
  }
  function moonEl(px, ph, rot, o) { var d = (o && o.dpr) || Math.min(3, root.devicePixelRatio || 1), cv = document.createElement('canvas'), z = Math.round(px * d); cv.width = cv.height = z; cv.style.width = cv.style.height = px + 'px'; cv.setAttribute('aria-hidden', 'true'); moon(cv.getContext('2d'), z / 2, z / 2, z / 2 - d * .5, ph, rot, o); return cv; }
  root.MA = { texture: texture, moon: moon, moonEl: moonEl, blob: blob, MARE: MARE, ort: ort, rnd: rnd, trace: trace };
})(window);
