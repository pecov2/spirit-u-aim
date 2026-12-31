/* 青緑山水のえのぐ箱: 山・川・木・家を canvas にかく(風水図鑑) */
(function () {
  'use strict';
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var TONES = {
    blue: ['#1D5577', '#2C7690', '#5A9F8D', '#A9B98A', '#DCC592'],
    green: ['#2E7A78', '#4A9A83', '#82B48A', '#BFC38F', '#DFC996'],
    far: ['#7FA5A8', '#9DB9AE', '#BBC7AD', '#D3CDA6', '#E3D3A6'],
    bare: ['#A9784A', '#BE9159', '#CFAA6C', '#DBBE85', '#E2CB97'],
    winter: ['#54707C', '#7C949A', '#A5B3AE', '#C9C7AC', '#DCCB9F']
  };
  function smooth(c, p) { c.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length - 1; i++) { var a = p[i], b = p[i + 1]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } var l = p[p.length - 1]; c.lineTo(l[0], l[1]); }
  // ひとつの峰: まるみのある柱のような、青緑山水の形
  function lobe(R, x, y, w, h) {
    var L = [], N = 7, lean = (R() - .5) * w * .22, i, t, b;
    for (i = 0; i <= N; i++) { t = i / N; b = (i > 0 && i < N) ? (R() - .35) * w * .09 : 0; L.push([x - w / 2 * Math.pow(1 - t, .62) - b + lean * t * t, y - h * (1 - Math.pow(1 - t, 1.5))]); }
    for (i = N - 1; i >= 0; i--) { t = i / N; b = i > 0 ? (R() - .35) * w * .09 : 0; L.push([x + w / 2 * Math.pow(1 - t, .62) + b + lean * t * t, y - h * (1 - Math.pow(1 - t, 1.5))]); }
    return { p: L, x: x, y: y, w: w, h: h, lean: lean, s: R() };
  }
  function paintLobe(c, o, tone, line, gold) {
    var T = TONES[tone] || TONES.blue, g = c.createLinearGradient(0, o.y - o.h, 0, o.y);
    g.addColorStop(0, T[0]); g.addColorStop(.28, T[1]); g.addColorStop(.56, T[2]); g.addColorStop(.8, T[3]); g.addColorStop(1, T[4] + '00');
    c.beginPath(); smooth(c, o.p); c.closePath(); c.fillStyle = g; c.fill();
    c.save(); c.beginPath(); smooth(c, o.p); c.closePath(); c.clip();
    // 光の側
    var s = c.createLinearGradient(o.x - o.w / 2, 0, o.x + o.w / 2, 0); s.addColorStop(0, 'rgba(255,246,214,.30)'); s.addColorStop(.45, 'rgba(255,246,214,0)'); s.addColorStop(1, 'rgba(12,38,52,.26)');
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = s; c.fillRect(o.x - o.w, o.y - o.h * 1.05, o.w * 2, o.h * .82); c.globalCompositeOperation = 'source-over';
    // 皴(しわ)
    var n = Math.max(2, Math.round(o.w / 26)), i;
    for (i = 0; i < n; i++) { var f = (i + .6) / n - .5, sx = o.x + o.lean * .8 + f * o.w * .34, ex = o.x + f * o.w * .95; c.beginPath(); c.moveTo(sx, o.y - o.h * (.93 - Math.abs(f) * .75)); c.bezierCurveTo(sx + f * 10, o.y - o.h * .62, ex - f * 14, o.y - o.h * .5, ex, o.y - o.h * .2); c.strokeStyle = i % 2 ? 'rgba(20,48,58,.20)' : 'rgba(250,240,200,.26)'; c.lineWidth = Math.max(.7, o.h / 90); c.stroke(); }
    c.restore();
    var k = c.createLinearGradient(0, o.y - o.h, 0, o.y); k.addColorStop(0, line || 'rgba(28,42,48,.9)'); k.addColorStop(.6, 'rgba(60,62,50,.45)'); k.addColorStop(.95, 'rgba(90,80,50,0)');
    c.beginPath(); smooth(c, o.p); c.strokeStyle = k; c.lineWidth = Math.max(.8, Math.min(1.7, o.h / 80)); c.lineJoin = 'round'; c.stroke();
    if (gold) { c.save(); c.translate(o.x, o.y); c.scale(.93, .95); c.translate(-o.x, -o.y); var q = c.createLinearGradient(0, o.y - o.h, 0, o.y - o.h * .45); q.addColorStop(0, 'rgba(244,208,120,.9)'); q.addColorStop(1, 'rgba(244,208,120,0)'); c.beginPath(); smooth(c, o.p); c.strokeStyle = q; c.lineWidth = Math.max(.6, o.h / 130); c.stroke(); c.restore(); }
  }
  function mountain(c, m) {
    var R = rng(m.seed || 7), a = [], i, dx, w = m.w, h = m.h, n = m.n || 6;
    a.push(lobe(R, m.x + (m.lean || 0) * w, m.y, w * .52, h));
    for (i = 0; i < n; i++) { dx = ((i + .5) / n - .5) * .96 + (R() - .5) * .08; a.push(lobe(R, m.x + dx * w, m.y + h * .05 * R() + Math.abs(dx) * h * .03, w * (.26 + R() * .13), h * Math.max(.22, (1 - Math.abs(dx) * 1.55)) * (.62 + R() * .26))); }
    var small = Math.round(n * 1.4); for (i = 0; i < small; i++) { dx = ((i + .5) / small - .5) * 1.06 + (R() - .5) * .06; a.push(lobe(R, m.x + dx * w, m.y + h * (.07 + R() * .06), w * (.13 + R() * .08), h * (.16 + R() * .16) * (1 - Math.abs(dx) * .7))); }
    a.sort(function (p, q) { return p.y - q.y; });
    a.forEach(function (o, j) { paintLobe(c, o, j % 3 === 2 && m.tone === 'blue' ? 'green' : (m.tone || 'blue'), m.line, m.tone !== 'far'); });
    if (m.trees) for (i = 0; i < m.trees; i++) { dx = (R() - .5) * 1.02; pine(c, m.x + dx * w, m.y + h * (.04 + R() * .12), 9 + R() * 9, R); }
  }
  function pine(c, x, y, s, R) {
    R = R || Math.random; c.strokeStyle = '#5a4330'; c.lineWidth = Math.max(.8, s * .09); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + s * .12, y - s * .5, x - s * .02, y - s); c.stroke();
    for (var i = 0; i < 4; i++) { var yy = y - s * (.42 + i * .19), ww = s * (.46 - i * .08); c.beginPath(); c.ellipse(x + (i % 2 ? .1 : -.1) * s, yy, ww, s * .13, 0, 0, 7); c.fillStyle = i % 2 ? '#3E7A5C' : '#2C5F50'; c.fill(); }
  }
  function broad(c, x, y, s, col) { c.strokeStyle = '#5a4330'; c.lineWidth = Math.max(1, s * .1); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - s * .6); c.stroke(); [[0, -.86, .32], [-.24, -.66, .26], [.24, -.68, .26], [0, -.6, .26]].forEach(function (a, i) { c.beginPath(); c.arc(x + a[0] * s, y + a[1] * s, a[2] * s, 0, 7); c.fillStyle = i % 2 ? (col || '#6BA27C') : '#4E8A6A'; c.fill(); }); }
  function river(c, pts, w, o) {
    o = o || {}; var i, p; function path() { c.beginPath(); smooth(c, pts); }
    c.lineCap = 'butt'; c.lineJoin = 'round'; path(); c.strokeStyle = 'rgba(70,84,70,.35)'; c.lineWidth = w + 3; c.stroke(); path(); c.strokeStyle = o.c || '#8FBFC4'; c.lineWidth = w; c.stroke(); path(); c.strokeStyle = 'rgba(232,244,240,.55)'; c.lineWidth = w * .62; c.stroke();
    c.save(); c.setLineDash([26, 20, 9, 26]); for (i = -1; i <= 1; i++) { c.lineDashOffset = i * 23; c.save(); c.translate(0, i * w * .24); path(); c.strokeStyle = 'rgba(44,104,124,.55)'; c.lineWidth = 1.1; c.stroke(); c.restore(); } c.restore();
  }
  // 家(正面が手前=南)
  function house(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    c.fillStyle = 'rgba(60,44,30,.18)'; c.beginPath(); c.ellipse(0, 3, 31, 6, 0, 0, 7); c.fill();
    c.fillStyle = '#F7EFD9'; c.strokeStyle = '#2A2321'; c.lineWidth = 1.5; c.beginPath(); c.rect(-20, -17, 40, 18); c.fill(); c.stroke();
    c.fillStyle = '#C6472E'; [-20, -8, 5, 17].forEach(function (q) { c.fillRect(q, -17, 3, 18); });
    c.fillStyle = '#3A2A22'; c.fillRect(-5, -11, 10, 12);
    c.beginPath(); c.moveTo(-31, -15); c.quadraticCurveTo(-19, -19, -14, -31); c.lineTo(14, -31); c.quadraticCurveTo(19, -19, 31, -15); c.quadraticCurveTo(0, -20, -31, -15); c.closePath(); c.fillStyle = '#35505B'; c.fill(); c.stroke();
    c.strokeStyle = 'rgba(240,226,180,.5)'; c.lineWidth = .8; for (var i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 5.4, -30); c.quadraticCurveTo(i * 7, -23, i * 10.5, -18); c.stroke(); }
    c.strokeStyle = '#2A2321'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-16, -31.5); c.lineTo(16, -31.5); c.stroke(); c.restore();
  }
  function silk(c, w, h, seed) {
    var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#EBDDB6'); g.addColorStop(.5, '#E7D3A4'); g.addColorStop(1, '#DFC68F'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.globalAlpha = .05; c.fillStyle = '#6b4a1e'; for (var x = 0; x < w; x += 3) c.fillRect(x, 0, 1, h); c.globalAlpha = .035; for (var y = 0; y < h; y += 3) c.fillRect(0, y, w, 1); c.globalAlpha = 1;
    var R = rng(seed || 3); for (var i = 0; i < 9; i++) { var r = 60 + R() * 200, a = R() * w, b = R() * h, q = c.createRadialGradient(a, b, 0, a, b, r); q.addColorStop(0, 'rgba(150,104,44,.07)'); q.addColorStop(1, 'rgba(150,104,44,0)'); c.fillStyle = q; c.fillRect(a - r, b - r, r * 2, r * 2); }
  }
  function mist(c, x, y, w, h, a) { c.save(); c.translate(x, y); c.scale(1, h / w); var g = c.createRadialGradient(0, 0, 0, 0, 0, w / 2); g.addColorStop(0, 'rgba(244,232,200,' + (a || .7) + ')'); g.addColorStop(1, 'rgba(244,232,200,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w / 2, 0, 7); c.fill(); c.restore(); }
  function fit(cv, W, H) { var d = Math.min(2, window.devicePixelRatio || 1), r = cv.getBoundingClientRect(), w = r.width || W; cv.width = Math.round(w * d); cv.height = Math.round(w * H / W * d); var c = cv.getContext('2d', { willReadFrequently: true }); c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); return c; }
  window.FP = { rng: rng, mountain: mountain, river: river, pine: pine, broad: broad, house: house, silk: silk, mist: mist, smooth: smooth, fit: fit, TONES: TONES };
})();
