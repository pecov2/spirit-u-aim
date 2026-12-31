/* 紙の家: 間取りの紙から壁を起こし、日ざしを入れて描く */
(function () {
  'use strict';
  var K = window.KC, R = K.R, M = K.M, HD = 1.72, HT = 2.4, INK = '#23272B', SHU = '#C23A22';
  var NAME = { genkan: '玄関', ima: '居間', daidokoro: '台所', toilet: 'トイレ', furo: '浴室', senmen: '洗面', shinshitsu: '寝室', kodomo: '子ども', washitsu: '和室', shosai: '書斎', kaidan: '階段', shuno: '収納', rouka: '廊下', kyo: '居室', doma: '土間', shako: '車庫', baru: 'ベランダ' };
  var COL = { genkan: '#CFC6B4', ima: '#E6C58F', daidokoro: '#E0A97E', toilet: '#A9C6CC', furo: '#8FB9C6', senmen: '#BBD3D3', shinshitsu: '#C9BBD3', kodomo: '#EBD08A', washitsu: '#BCCB93', shosai: '#C7B79A', kaidan: '#D8C9AE', shuno: '#DDD6C6', rouka: '#EADFC8', kyo: '#E6C58F', doma: '#BDAF98', shako: '#C6C6C0', baru: '#E9E6DA' };
  function clamp(a, b, c) { return a < b ? b : a > c ? c : a; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function hex(h, k) { var n = parseInt(h.slice(1), 16), f = function (v) { return Math.round(clamp(v * k, 0, 255)); }; return 'rgb(' + f(n >> 16) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')'; }

  function Oko(cv, o) {
    this.cv = cv; this.g = cv.getContext('2d'); this.t = 0; this.yaw = o.yaw == null ? -24 : o.yaw; this.day = 'fuyu'; this.h = 9; this.city = K.CITY[2]; this.eave = .6; this.kimon = true; this.v = { c: 'omosa', n: 0, w: 45 }; this.o = o; this.dpr = 1; this.W = 0; this.H = 0; this.bright = -1;
  }
  var P = Oko.prototype;
  P.plan = function (p, un) { this.p = p; this.un = un || null; this.up_ = 0; this.E = K.edges(p); this.S = K.cells(p); if (!this.S.length) { this.b = null; return; } this.b = K.bbox(un ? this.S.concat(K.cells(un)) : this.S); this.uE = un ? K.edges(un).filter(function (e) { return e.ty !== 'open' && e.ty !== 'naka' && e.ty !== 'saku'; }) : null; this.uS = un ? K.cells(un) : null; this.C = K.center(this.S, this.v.c === 'edo' ? 'waku' : this.v.c); this.rs = K.rooms(p); this.zf = K.zones(p, this.E); var z = {}, f = this.zf; this.rs.forEach(function (r) { var k = f(r.i); (z[k] = z[k] || []).push(r); }); this.Z = z; var b = this.b; this.mid = [b.x + b.w / 2, b.y + b.h / 2]; this.Rr = Math.hypot(b.w, b.h) / 2 + 1.7; };
  P.size = function () { var r = this.cv.getBoundingClientRect(); if (!r.width) return false; var d = Math.min(2, window.devicePixelRatio || 1); if (this.W !== r.width || this.H !== r.height || this.dpr !== d) { this.W = r.width; this.H = r.height; this.dpr = d; this.cv.width = Math.round(r.width * d); this.cv.height = Math.round(r.height * d); } return true; };
  P.sun = function () { return K.sun(K.DAY[this.day], this.h, this.city[1], this.city[2]); };
  P.cam = function () { var t = ease(clamp(this.t, 0, 1)), th = mix(90, 43, t) * R, y = this.yaw * R * t; this.c_ = { cy: Math.cos(y), sy: Math.sin(y), st: Math.sin(th), ct: Math.cos(th) }; var rr = this.Rr, tp = { fuyu: .8, haru: .95, natsu: 1.16 }[this.day], up = mix(1, tp, t), dn = mix(1, .8, t), pt = this.pt || 0, s = Math.min((this.W - 44) / (rr * 2), (this.H - 44 - pt) / (rr * (up + dn))); if (this.plain) s *= 1.28; this.s = s; this.ox = this.W / 2; this.oy = (this.H + pt) / 2 + (up - dn) * rr * s / 2; return t; };
  P.pj = function (x, y, z) { z = (z || 0) + this.up_; var c = this.c_, X = x - this.mid[0], Y = y - this.mid[1]; return [this.ox + (X * c.cy - Y * c.sy) * this.s, this.oy + ((X * c.sy + Y * c.cy) * c.st - (z || 0) * c.ct) * this.s]; };
  P.poly = function (L, z) { var g = this.g, i, q; g.beginPath(); for (i = 0; i < L.length; i++) { q = this.pj(L[i][0], L[i][1], L[i][2] != null ? L[i][2] : z || 0); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.closePath(); };
  P.cellsPath = function (q) { var g = this.g, me = this; g.beginPath(); q.forEach(function (c) { var e = .012, a = me.pj(c[0] - e, c[1] - e), b = me.pj(c[0] + 1 + e, c[1] - e), d = me.pj(c[0] + 1 + e, c[1] + 1 + e), f = me.pj(c[0] - e, c[1] + 1 + e); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(d[0], d[1]); g.lineTo(f[0], f[1]); g.closePath(); }); };
  P.dirPt = function (az, r) { var a = (az + this.p.north) * R; return [this.mid[0] + Math.sin(a) * r, this.mid[1] - Math.cos(a) * r]; };
  P.arc = function () { var o = [], h, me = this, rs = K.rise(K.DAY[this.day], this.city[1], this.city[2]); for (h = rs[0]; h <= rs[1] + .001; h += .1) o.push(me.sunPt(h)); return { L: o, a: rs[0], b: rs[1] }; };
  P.sunPt = function (h) { var s = K.sun(K.DAY[this.day], h, this.city[1], this.city[2]), r = this.Rr * .98, a = s.alt * R, q = this.dirPt(s.az, r * Math.cos(a)); var z = this.pj(q[0], q[1], Math.max(0, r * Math.sin(a))); return [z[0], z[1], h]; };
  P.draw = function () {
    if (!this.size()) return; var g = this.g, me = this, d = this.dpr; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, this.W, this.H); if (!this.b) return;
    var t = this.cam(), b = this.b, s = this.sun(), up = s.alt > 0, sa = (s.az + this.p.north) * R, sx = Math.sin(sa), sy = -Math.cos(sa), ta = Math.tan(Math.max(s.alt, 1.2) * R), dim = up ? clamp(s.alt / 14, .25, 1) : 0, fs = clamp(this.s * .62, 11, 26);
    // 紙
    var m = 2.3, pp = [[b.x - m, b.y - m], [b.x + b.w + m, b.y - m], [b.x + b.w + m, b.y + b.h + m], [b.x - m, b.y + b.h + m]];
    g.save(); g.shadowColor = 'rgba(38,44,20,.38)'; g.shadowBlur = 18; g.shadowOffsetY = 7; this.poly(pp); g.fillStyle = up ? '#FBF8EE' : '#D9DCE0'; g.fill(); g.restore();
    g.lineWidth = 1; g.strokeStyle = 'rgba(35,39,43,.07)'; for (var i = 0; i <= b.w + 4; i++) { var A = this.pj(b.x - 2 + i, b.y - m), B = this.pj(b.x - 2 + i, b.y + b.h + m); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); } for (i = 0; i <= b.h + 4; i++) { A = this.pj(b.x - m, b.y - 2 + i); B = this.pj(b.x + b.w + m, b.y - 2 + i); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); }
    // 鬼門と裏鬼門
    if (this.kimon) this.wedge(t);
    // 外の影
    if (up && t > .15) { var L = Math.min(HD / ta, 11) * t, hx = -sx * L, hy = -sy * L; g.save(); this.poly([[b.x - 9, b.y - 9], [b.x + b.w + 9, b.y - 9], [b.x + b.w + 9, b.y + b.h + 9], [b.x - 9, b.y + b.h + 9]]); g.beginPath(); this.E.forEach(function (e) { if (e.ty === 'naka' || e.ty === 'open' || e.ty === 'saku') return; var a = [e.x, e.y], c = e.v ? [e.x, e.y + 1] : [e.x + 1, e.y], q = [a, c, [c[0] + hx, c[1] + hy], [a[0] + hx, a[1] + hy]], ar = (c[0] - a[0]) * hy - (c[1] - a[1]) * hx; if (ar < 0) q.reverse(); q.forEach(function (z, j) { var w = me.pj(z[0], z[1]); j ? g.lineTo(w[0], w[1]) : g.moveTo(w[0], w[1]); }); g.closePath(); }); this.S.forEach(function (c) { [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(function (k, j) { var w = me.pj(c[0] + k[0] + hx, c[1] + k[1] + hy); j ? g.lineTo(w[0], w[1]) : g.moveTo(w[0], w[1]); }); g.closePath(); }); g.fillStyle = 'rgba(48,58,80,' + (.2 * t) + ')'; g.fill('nonzero'); g.restore(); }
    // 下の階を、うすい箱で
    this.up_ = 0; if (this.uS) { this.cellsPath(this.uS); g.fillStyle = 'rgba(214,205,178,' + (.9 - .2 * t) + ')'; g.fill(); this.uE.map(function (e) { return { e: e, d: (e.x - me.mid[0]) * me.c_.sy + (e.y - me.mid[1]) * me.c_.cy }; }).sort(function (a, b) { return a.d - b.d; }).forEach(function (w) { var e = w.e, a = [e.x, e.y], b = e.v ? [e.x, e.y + 1] : [e.x + 1, e.y], z = HD * t; me.poly([a.concat(0), b.concat(0), b.concat(z), a.concat(z)]); g.fillStyle = 'rgba(240,232,208,.8)'; g.fill(); g.strokeStyle = 'rgba(35,39,43,.35)'; g.lineWidth = 1; g.stroke(); }); this.up_ = HD * t + .02; }
    // ゆか
    this.rs.forEach(function (r) { me.cellsPath(r.q); g.fillStyle = COL[r.t] || '#ddd'; g.fill(); me.tex(r); });
    if (t > .02) { this.cellsPath(this.S); g.fillStyle = 'rgba(40,48,72,' + (up ? .2 : .5) * t + ')'; g.fill(); }
    // 日だまり
    if (up && t > .2) this.light(s, sx, sy, ta, t, dim);
    // 起きていく壁
    var c_ = this.c_, W = this.E.map(function (e) { var mx = e.v ? e.x : e.x + .5, my = e.v ? e.y + .5 : e.y; return { e: e, d: (mx - me.mid[0]) * c_.sy + (my - me.mid[1]) * c_.cy, mx: mx, my: my }; }).sort(function (a, c) { return a.d - c.d; });
    this.names(t, fs, 0);
    W.forEach(function (w) { me.wall(w, t, s, up, sx, sy); });
    var U_ = this.up_; this.up_ = 0; if (t > .3 && !this.plain) this.sky(t, s, up); this.up_ = U_; this.names(t, fs, 1); this.up_ = 0; this.ring(t, fs, up); if (t > .3 && !this.plain) this.sol(up, t);
  };
  P.tex = function (r) {
    var g = this.g, me = this; if (this.s < 9) return; g.strokeStyle = 'rgba(35,39,43,.13)'; g.lineWidth = 1; g.beginPath();
    function ln(a, b, c, d) { var p = me.pj(a, b), q = me.pj(c, d); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); }
    if (r.t === 'washitsu') r.q.forEach(function (c) { if ((c[0] + c[1]) % 2) ln(c[0], c[1], c[0] + 1, c[1]); else ln(c[0], c[1], c[0], c[1] + 1); });
    else if (/ima|kyo|rouka|shosai|kodomo|shinshitsu|daidokoro/.test(r.t)) r.q.forEach(function (c) { [.25, .5, .75, 1].forEach(function (k) { ln(c[0], c[1] + k, c[0] + 1, c[1] + k); }); });
    else if (r.t === 'kaidan') r.q.forEach(function (c) { [0, .33, .66].forEach(function (k) { ln(c[0], c[1] + k, c[0] + 1, c[1] + k); }); });
    else if (/furo|toilet|senmen|genkan/.test(r.t)) r.q.forEach(function (c) { [0, .5].forEach(function (k) { ln(c[0], c[1] + k, c[0] + 1, c[1] + k); ln(c[0] + k, c[1], c[0] + k, c[1] + 1); }); });
    g.stroke();
  };
  P.wedge = function (t) {
    var g = this.g, me = this, w = this.v.w === 30 ? 30 : this.v.w === 15 ? 7.5 : 22.5, D = this.v.n ? K.decl(this.city[1], this.city[2]) : 0, C = this.C;
    [[45, '鬼門'], [225, '裏鬼門']].forEach(function (k) {
      var L = [C], a; for (a = -w; a <= w + .01; a += w / 8) { var q = (k[0] + a - D + me.p.north) * R, r = me.Rr + .1; L.push([C[0] + Math.sin(q) * r, C[1] - Math.cos(q) * r]); }
      me.poly(L); var u = k[0] > 90 ? '138,63,119' : '194,58,34'; g.fillStyle = 'rgba(' + u + ',.13)'; g.fill(); g.strokeStyle = 'rgba(' + u + ',.6)'; g.lineWidth = 1.3; g.stroke();
      k[2] = L;
    });
    this.wL = 1;
  };
  P.light = function (s, sx, sy, ta, t, dim) {
    var g = this.g, me = this, f = this.zf, by = {};
    this.E.forEach(function (e) { if (e.ty !== 'mado') return; var h = K.hit(e, s, me.p.north, me.eave); if (h <= 0) return; var z0 = e.z[0] / M, z1 = (e.z[0] + (e.z[1] - e.z[0]) * h) / M, k0 = z0 / ta, k1 = Math.min(z1 / ta, 22), a = e.v ? [e.x, e.y + .06] : [e.x + .06, e.y], b = e.v ? [e.x, e.y + .94] : [e.x + .94, e.y]; var k = f(e.r); (by[k] = by[k] || []).push([[a[0] - sx * k0, a[1] - sy * k0], [b[0] - sx * k0, b[1] - sy * k0], [b[0] - sx * k1, b[1] - sy * k1], [a[0] - sx * k1, a[1] - sy * k1]]); e.on = h; });
    Object.keys(by).forEach(function (k) { g.save(); g.beginPath(); (me.Z[k] || []).forEach(function (r) { r.q.forEach(function (c) { var q = [me.pj(c[0], c[1]), me.pj(c[0] + 1, c[1]), me.pj(c[0] + 1, c[1] + 1), me.pj(c[0], c[1] + 1)]; g.moveTo(q[0][0], q[0][1]); g.lineTo(q[1][0], q[1][1]); g.lineTo(q[2][0], q[2][1]); g.lineTo(q[3][0], q[3][1]); g.closePath(); }); }); g.clip(); by[k].forEach(function (L) { me.poly(L); g.fillStyle = 'rgba(255,216,92,' + (.34 + .5 * dim) * t + ')'; g.fill(); }); g.restore(); });
  };
  P.wall = function (w, t, s, up, sx, sy) {
    var e = w.e, g = this.g, a = [e.x, e.y], b = e.v ? [e.x, e.y + 1] : [e.x + 1, e.y], me = this; if (e.ty === 'open') { if (t < .5) return; A = this.pj(a[0], a[1]); B = this.pj(b[0], b[1]); g.strokeStyle = 'rgba(35,39,43,.28)'; g.setLineDash([3, 4]); g.lineWidth = 1; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); g.setLineDash([]); return; }
    var out = e.ty !== 'naka' && e.ty !== 'saku', nx = 0, ny = 0, A, B; if (e.face) { nx = e.face === 'r' ? 1 : e.face === 'l' ? -1 : 0; ny = e.face === 'd' ? 1 : e.face === 'u' ? -1 : 0; } else if (e.v) nx = 1; else ny = 1;
    // ひと足ずつ遅れて起きる
    if (e.far == null) this.ends(); var far = e.far || 0, u = ease(clamp(this.t * 1.7 - (1 - far) * .55, 0, 1)), ph = u * Math.PI / 2, hd = e.ty === 'saku' ? .55 : out ? HD : HD * .94, fx = nx * hd * Math.cos(ph), fy = ny * hd * Math.cos(ph), fz = hd * Math.sin(ph), al = out ? 1 : u;
    if (al < .03) { A = this.pj(a[0], a[1]); B = this.pj(b[0], b[1]); g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); return; }
    var fr = (nx * this.c_.sy + ny * this.c_.cy) * u, lit = up ? clamp((nx * sx + ny * sy), 0, 1) : 0, op = out ? (fr > .05 ? mix(1, .3, u) : .97) : mix(.0, .52, u), k = up ? .86 + .14 * lit : .62; if (e.ty === 'saku') op = .35;
    function pt(q, z) { return [q[0] + fx * z, q[1] + fy * z, fz * z]; }
    this.poly([a.concat(0), b.concat(0), pt(b, 1), pt(a, 1)]); g.globalAlpha = op; g.fillStyle = hex(out ? '#FFFDF4' : '#F6EFDE', k); g.fill(); g.globalAlpha = 1;
    if (e.ty === 'mado' || e.ty === 'to') {
      var z0 = e.ty === 'to' ? 0 : e.z[0] / HT, z1 = e.ty === 'to' ? .84 : e.z[1] / HT, i0 = .07, i1 = .93, aa = [mix(a[0], b[0], i0), mix(a[1], b[1], i0)], bb = [mix(a[0], b[0], i1), mix(a[1], b[1], i1)], on = up && e.on;
      this.poly([pt(aa, z0), pt(bb, z0), pt(bb, z1), pt(aa, z1)]); g.globalAlpha = fr > .05 ? .62 : .95; g.fillStyle = e.ty === 'to' ? hex('#8A5E3C', up ? 1 : .6) : on ? '#FFE27A' : up ? '#CFE0E4' : '#F3C96A'; g.fill(); g.globalAlpha = 1; g.strokeStyle = 'rgba(35,39,43,.75)'; g.lineWidth = .9; g.stroke();
      if (e.ty === 'mado' && this.s > 12) { g.beginPath();[.5].forEach(function (x) { var p = me.pjv(pt([mix(aa[0], bb[0], x), mix(aa[1], bb[1], x)], z0)), q = me.pjv(pt([mix(aa[0], bb[0], x), mix(aa[1], bb[1], x)], z1)); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); });[.5].forEach(function (z) { var zz = mix(z0, z1, z), p = me.pjv(pt(aa, zz)), q = me.pjv(pt(bb, zz)); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); }); g.stroke(); }
    }
    e.on = 0;
    A = this.pjv(pt(a, 1)); B = this.pjv(pt(b, 1)); var A0 = this.pj(a[0], a[1]), B0 = this.pj(b[0], b[1]); g.strokeStyle = INK; g.lineWidth = out ? 1.7 : 1.2; g.globalAlpha = out ? 1 : .35 + .5 * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.moveTo(A0[0], A0[1]); g.lineTo(B0[0], B0[1]); g.stroke();
    g.lineWidth = 1.2; g.beginPath(); if (e.e0) { g.moveTo(A0[0], A0[1]); g.lineTo(A[0], A[1]); } if (e.e1) { g.moveTo(B0[0], B0[1]); g.lineTo(B[0], B[1]); } g.stroke(); g.globalAlpha = 1;
  };
  P.pjv = function (q) { return this.pj(q[0], q[1], q[2]); };
  // 壁のつなぎ目: 同じ線の上で続くところには縦線を引かない
  P.ends = function () { var m = {}; this.E.forEach(function (e) { if (e.ty !== 'open') m[e.k] = e.face || 'n'; }); this.E.forEach(function (e) { var a = e.v ? 'v:' + e.x + ':' + (e.y - 1) : 'h:' + (e.x - 1) + ':' + e.y, b = e.v ? 'v:' + e.x + ':' + (e.y + 1) : 'h:' + (e.x + 1) + ':' + e.y, f = e.face || 'n'; e.e0 = m[a] !== f; e.e1 = m[b] !== f; }); this.runs(); };
  P.runs = function () { var me = this, m = {}; this.E.forEach(function (e) { m[e.k] = e; }); this.E.forEach(function (e) { if (e.far != null || e.ty === 'open') return; var L = [e], q = e, k; while (!q.e1) { k = q.v ? 'v:' + q.x + ':' + (q.y + 1) : 'h:' + (q.x + 1) + ':' + q.y; q = m[k]; if (!q || q.ty === 'open') break; L.push(q); } q = e; while (!q.e0) { k = q.v ? 'v:' + q.x + ':' + (q.y - 1) : 'h:' + (q.x - 1) + ':' + q.y; q = m[k]; if (!q || q.ty === 'open') break; L.push(q); } var x = 0, y = 0; L.forEach(function (z) { x += z.v ? z.x : z.x + .5; y += z.v ? z.y + .5 : z.y; }); var f = Math.min(1, Math.hypot(x / L.length - me.mid[0], y / L.length - me.mid[1]) / me.Rr); L.forEach(function (z) { z.far = f; }); }); };
  P.names = function (t, fs, pass) {
    var g = this.g, me = this; if (pass === 0 && t < .5) { } else if (pass !== 1) return; if (pass === 0) return;
    this.rs.forEach(function (r) {
      var n = NAME[r.t], q = me.spot(r), w = q[2], h = q[3], vert = w < h && w < n.length * .8, sz = Math.min(.95, vert ? Math.min(w * .7, h / n.length * .9) : Math.min(h * .66, w / n.length * .92)); if (me.o.wide) sz = Math.min(sz, 1);
      var c = me.pj(q[0], q[1]), f = sz * me.s; if (f < 7.2) return; var x = me.pj(q[0] + 1, q[1]), y = me.pj(q[0], q[1] + 1); g.save(); g.setTransform(me.dpr * (x[0] - c[0]) / me.s, me.dpr * (x[1] - c[1]) / me.s, me.dpr * (y[0] - c[0]) / me.s, me.dpr * (y[1] - c[1]) / me.s, me.dpr * c[0], me.dpr * c[1]); g.font = '400 ' + f + 'px "Yuji Syuku","Hiragino Mincho ProN",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      n.split('').forEach(function (ch, i) { var k = i - (n.length - 1) / 2, X = vert ? 0 : k * f, Y = vert ? k * f : 0; g.strokeStyle = 'rgba(255,253,244,.8)'; g.lineWidth = f * .2; g.strokeText(ch, X, Y); }); n.split('').forEach(function (ch, i) { var k = i - (n.length - 1) / 2, X = vert ? 0 : k * f, Y = vert ? k * f : 0; g.fillStyle = INK; g.fillText(ch, X, Y); }); g.restore();
    });
  };
  // 名前を置く、いちばん大きい四角
  P.spot = function (r) { if (r.sp) return r.sp; var s = {}, best = [r.m[0], r.m[1], 1, 1], bv = 0; r.q.forEach(function (c) { s[c[0] + ',' + c[1]] = 1; }); r.q.forEach(function (c) { var W = 99; for (var h = 0; s[c[0] + ',' + (c[1] + h)]; h++) { var w = 0; while (w < W && s[(c[0] + w) + ',' + (c[1] + h)]) w++; W = Math.min(W, w); var v = W * (h + 1); if (v > bv) { bv = v; best = [c[0] + W / 2, c[1] + (h + 1) / 2, W, h + 1]; } } }); return r.sp = best; };
  P.ring = function (t, fs, up) {
    if (this.plain) return;
    var g = this.g, me = this; g.textAlign = 'center'; g.textBaseline = 'middle'; var f = clamp(this.s * .8, 14, 24);
    var L = []; for (var a = 0; a < 360; a += 4) L.push(this.dirPt(a, this.Rr)); this.poly(L); g.strokeStyle = 'rgba(35,39,43,.55)'; g.lineWidth = 1.1; g.setLineDash([2, 5]); g.stroke(); g.setLineDash([]);
    var D = this.kimon && this.v.n ? K.decl(this.city[1], this.city[2]) : 0;
    ['北', '東', '南', '西'].forEach(function (n, i) { var q = me.dirPt(i * 90 - D, me.Rr), p = me.pj(q[0], q[1]); g.beginPath(); g.arc(p[0], p[1], f * .82, 0, 7); g.fillStyle = INK; g.fill(); g.fillStyle = '#FFFDF4'; g.font = '700 ' + f + 'px "Zen Kaku Gothic New",sans-serif'; g.fillText(n, p[0], p[1] + 1); });
    if (this.kimon) [[45, '鬼門'], [225, '裏鬼門']].forEach(function (k) { var q = me.dirPt(k[0] - D, me.Rr), p = me.pj(q[0], q[1]), w = (k[1].length + .9) * f * .86; g.fillStyle = k[0] > 90 ? '#8A3F77' : SHU; g.beginPath(); if (g.roundRect) g.roundRect(p[0] - w / 2, p[1] - f * .72, w, f * 1.44, 4); else g.rect(p[0] - w / 2, p[1] - f * .72, w, f * 1.44); g.fill(); g.fillStyle = '#fff'; g.font = '700 ' + f * .86 + 'px "Zen Kaku Gothic New",sans-serif'; g.fillText(k[1], p[0], p[1] + 1); });
  };
  P.sky = function (t, s, up) {
    var g = this.g, A = this.arc(), i; g.save(); g.globalAlpha = clamp((t - .3) / .5, 0, 1); g.beginPath(); A.L.forEach(function (q, i) { i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.strokeStyle = 'rgba(255,253,244,.85)'; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#B8791C'; g.lineWidth = 2; g.setLineDash([1, 6]); g.lineCap = 'round'; g.stroke(); g.setLineDash([]);
    for (i = Math.ceil(A.a); i <= A.b; i++) { var q = this.sunPt(i); g.beginPath(); g.arc(q[0], q[1], i % 3 ? 1.8 : 3.4, 0, 7); g.fillStyle = '#7A4E0C'; g.fill(); }
    g.restore();
  };
  P.sol = function (up, t) { // 太陽は、いちばん手前に
    var g = this.g, q; g.save(); g.globalAlpha = clamp((t - .3) / .5, 0, 1); if (up) { q = this.sunPt(this.h); var r = clamp(this.W * .026, 13, 22), gr = g.createRadialGradient(q[0], q[1], r * .4, q[0], q[1], r * 2.6); gr.addColorStop(0, 'rgba(255,206,70,.75)'); gr.addColorStop(1, 'rgba(255,206,70,0)'); g.fillStyle = gr; g.beginPath(); g.arc(q[0], q[1], r * 2.6, 0, 7); g.fill(); g.beginPath(); g.arc(q[0], q[1], r, 0, 7); g.fillStyle = '#F2A81D'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke(); this.sp = q; var S_ = this.sun(); if (S_.alt > 32 && t > .85) { var gp = this.dirPt(S_.az, this.Rr * .98 * Math.cos(S_.alt * R)), gq = this.pj(gp[0], gp[1]); g.strokeStyle = 'rgba(122,78,12,.8)'; g.lineWidth = 1.4; g.setLineDash([2, 4]); g.beginPath(); g.moveTo(q[0], q[1] + r); g.lineTo(gq[0], gq[1]); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(gq[0], gq[1], 3.4, 0, 7); g.fillStyle = '#7A4E0C'; g.fill(); var tx = '高さ' + Math.round(S_.alt) + '度', fz = clamp(this.s * .5, 12, 16); g.font = '700 ' + fz + 'px "Zen Kaku Gothic New",sans-serif'; g.textAlign = q[0] > this.W * .7 ? 'right' : 'left'; g.textBaseline = 'middle'; var ex = q[0] + (q[0] > this.W * .7 ? -r - 6 : r + 6); g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,253,244,.9)'; g.lineWidth = 4; g.strokeText(tx, ex, q[1]); g.fillStyle = INK; g.fillText(tx, ex, q[1]); } } else this.sp = null; g.restore();
  };
  // 指のそばの時刻
  P.near = function (x, y) { var b = null, d = 1e9, A = this.arc(); A.L.forEach(function (q) { var e = Math.hypot(q[0] - x, q[1] - y); if (e < d) { d = e; b = q[2]; } }); return b == null ? null : clamp(b, A.a + .02, A.b - .02); };
  window.OKO = Oko; window.OKN = NAME; window.OKC = COL;
})();
