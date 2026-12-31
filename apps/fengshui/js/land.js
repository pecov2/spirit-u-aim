/* 風を蔵し、水を得る: 地形の模型に、家を置いてみる */
(function () {
  'use strict';
  var P = window.FP, $ = function (s) { return document.querySelector(s); };
  var cv = $('#fsLand'), bg = $('#fsLandB'); if (!cv) return;
  var RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // 地面の座標: x=西から東(0-1000)、y=北から南(0-640)。絵は南の空から北を見たところ
  var KY = .6, TOP = 205, WH = TOP + 640 * KY + 10;
  var HILLS = [
    { id: 'far', x: 500, y: 34, w: 640, h: 178, seed: 21, n: 7, tone: 'blue', fix: 1 },
    { id: 'back', x: 500, y: 168, w: 330, h: 128, seed: 5, n: 6, tone: 'blue', trees: 16 },
    { id: 'west', x: 226, y: 322, w: 236, h: 104, seed: 12, n: 5, tone: 'green', trees: 14 },
    { id: 'east', x: 776, y: 312, w: 250, h: 120, seed: 33, n: 5, tone: 'blue', trees: 14 },
    { id: 'lone', x: 900, y: 508, w: 128, h: 92, seed: 44, n: 3, tone: 'bare', fix: 1 },
    { id: 'front', x: 520, y: 606, w: 190, h: 40, seed: 9, n: 5, tone: 'green', trees: 9 }
  ];
  var DECO = [[-190, 90, 420, 150, 61], [-150, 330, 260, 92, 63], [1290, 340, 300, 88, 64], [60, 40, 300, 118, 65], [940, 44, 300, 110, 66]];
  var RIV = [[1500, 392], [1220, 408], [1010, 402], [860, 432], [742, 424], [640, 446], [505, 482], [380, 458], [270, 440], [120, 470], [-60, 520], [-420, 540]];
  var on = { back: 1, west: 1, east: 1, front: 1, river: 1 }, wind = 1, WX = .3; // 1=冬の北風 -1=夏の南風
  var hs = { x: 262, y: 596 }, found = false, foundT = 0, sw = 1, k = 1, ox = 0, oy = 0, ctx, dpr, sprites = [], base, parts = [], motes = [], raf = 0, vis = true;
  var act = function () { return HILLS.filter(function (m) { return m.fix || on[m.id]; }); };
  var SX = function (x) { return x * k + ox; }, SY = function (y, h) { return (TOP + y * KY - (h || 0)) * k + oy; };
  function ground(x, y) { var z = 0; act().forEach(function (m) { var dx = (x - m.x) / (m.w * .36), dy = (y - m.y + 8) / (m.w * .22); z += m.h * Math.exp(-dx * dx - dy * dy); }); return z; }
  var RS = []; (function () { for (var i = 0; i < RIV.length - 1; i++) for (var t = 0; t < 1; t += .05) RS.push([RIV[i][0] + (RIV[i + 1][0] - RIV[i][0]) * t, RIV[i][1] + (RIV[i + 1][1] - RIV[i][1]) * t]); })();
  function rivD(x, y) { if (!on.river) return 999; var b = 1e9; RS.forEach(function (p) { var d = Math.hypot(p[0] - x, p[1] - y); if (d < b) b = d; }); return b; }
  function air(x, y, W) { // 風の強さ(0-1.3)と向き。W=調べる風(なければ、いまの風)
    var wind0 = W || wind; return air0(x, y, wind0);
  }
  function air0(x, y, wind) {
    var u = wind * WX, v = wind, s = 1; act().forEach(function (m) {
      var R = m.w * .3, dx = x - m.x, dy = y - m.y, r2 = Math.max(dx * dx + dy * dy, R * R * .95), a = R * R / (r2 * r2) * Math.min(1, m.h / 90);
      u += -wind * a * 2 * dx * dy; v += wind * a * (dx * dx - dy * dy);
      var d = dy * wind; if (d > -10) { var q = (dx - WX * Math.max(0, d) * wind * wind * (wind > 0 ? 1 : 1) * .55 * (wind > 0 ? 1 : -1)) / (m.w * .44); s *= 1 - (m.id === 'far' ? .4 : 1) * Math.min(.9, m.h / 118 * .88) * Math.exp(-q * q * q * q) * Math.exp(-Math.max(0, d) / (m.h * 2.3)) * Math.min(1, (d + 10) / 26); }
    });
    var z = ground(x, y); s *= 1 + Math.min(.45, z / 170); if (z > 34) s = Math.max(s, .62 + Math.min(.45, (z - 34) / 110)); var n = Math.hypot(u, v) || 1; return { u: u / n, v: v / n, s: Math.max(.05, Math.min(1.35, s * (.55 + .45 * Math.min(1.5, n)))) };
  }
  function sun(x, y) { var b = 0; act().forEach(function (m) { var d = m.y - y; if (d > 0 && Math.abs(x - m.x) < m.w * .42) b = Math.max(b, m.h * (1 - Math.abs(x - m.x) / (m.w * .6)) / d); }); return b > .6 ? 0 : b > .38 ? .5 : 1; }
  // ---- 絵 ----
  function layer(m) { var pad = 26, w = (m.w * 1.24 + pad * 2) * k, h = (m.h * 1.3 + pad * 2) * k, c = document.createElement('canvas'); c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr); var g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(dpr * k, 0, 0, dpr * k, 0, 0); P.mountain(g, Object.assign({}, m, { x: m.w * .62 + pad, y: m.h * 1.1 + pad })); return { c: c, x: m.x - m.w * .62 - pad, y: TOP + m.y * KY - m.h * 1.1 - pad, w: w, h: h, m: m, key: m.y }; }
  function build() {
    var r = cv.getBoundingClientRect(); if (!r.width) return; dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); ctx = cv.getContext('2d', { willReadFrequently: true }); bg.width = cv.width; bg.height = cv.height;
    var nar = r.width < 900; k = nar ? Math.min(r.width / 800, (r.height - 70) / WH) : r.height / WH;
    ox = nar ? r.width / 2 - 545 * k : Math.min(r.width * .43, r.width - 640 * k) - 500 * k; oy = r.height - WH * k - (nar ? 36 : 0); sw = r.width;
    var g = bg.getContext('2d', { willReadFrequently: true }); g.setTransform(dpr, 0, 0, dpr, 0, 0); P.silk(g, r.width, r.height, 4);
    g.save(); g.translate(ox, oy); g.scale(k, k);
    DECO.forEach(function (d, i) { P.mountain(g, { x: d[0], y: TOP + d[1] * KY, w: d[2], h: d[3], seed: d[4], n: 5, tone: 'far', line: 'rgba(70,90,92,.45)' }); });
    P.mist(g, 500, TOP + 90, 1300, 90, .55);
    // 畑と草
    var R = P.rng(8); g.strokeStyle = 'rgba(96,120,70,.32)'; g.lineWidth = 1; for (var i = 0; i < 260; i++) { var x = -300 + R() * 1700, y = 200 + R() * 430; if (rivD(x, y) < 34) continue; var sy = TOP + y * KY; g.beginPath(); g.moveTo(x, sy); g.lineTo(x + 2, sy - 5); g.moveTo(x + 4, sy); g.lineTo(x + 4, sy - 6); g.moveTo(x + 8, sy); g.lineTo(x + 6, sy - 5); g.stroke(); }
    if (on.river) P.river(g, RIV.map(function (p) { return [p[0], TOP + p[1] * KY]; }), 25); g.restore();
    sprites = act().map(layer).sort(function (a, b) { return a.key - b.key; });
    sprites.forEach(function (q) { g.drawImage(q.c, SX(q.x), q.y * k + oy, q.w, q.h); }); depth(r.width, r.height);
    if (!parts.length) for (i = 0; i < (nar ? 110 : 230); i++) parts.push(born({}, true));
  }
  // どの山が手前にあるかの地図(風が山の後ろにかくれるように)
  var DM, DW, DH, Q = 4; function depth(w, h) { DW = Math.ceil(w / Q); DH = Math.ceil(h / Q); DM = new Float32Array(DW * DH).fill(-999); var c = document.createElement('canvas'); c.width = DW; c.height = DH; var g = c.getContext('2d', { willReadFrequently: true }); sprites.forEach(function (s) { g.clearRect(0, 0, DW, DH); g.drawImage(s.c, SX(s.x) / Q, (s.y * k + oy) / Q, s.w / Q, s.h / Q); var d = g.getImageData(0, 0, DW, DH).data; for (var i = 0; i < DW * DH; i++) if (d[i * 4 + 3] > 110) DM[i] = s.key; }); }
  function hid(x, y, wy) { var i = (y / Q | 0) * DW + (x / Q | 0); return x >= 0 && x < DW * Q && y >= 0 && DM[i] > wy + 1; }
  var LO = -260, HI = 1420;
  function born(p, any) { var nar = sw < 900, q = sw / k; p.x = nar ? 545 - q / 2 - 40 + Math.random() * (q + 80) : LO + Math.random() * (HI - LO); p.y = any ? Math.random() * 660 - 10 : (wind > 0 ? -20 : 660); p.t = []; p.a = 0; p.f = Math.random() * 200; p.l = 260 + Math.random() * 260; return p; }
  function step() {
    parts.forEach(function (p) { var a = air(p.x, p.y), v = .7 + a.s * 2.3; p.s = a.s; a.u += Math.sin((p.y + p.f) / 26) * .16; p.t.push([p.x, p.y, ground(p.x, p.y) * .8]); if (p.t.length > 24) p.t.shift(); p.x += a.u * v; p.y += a.v * v; p.a++; if (p.y > 670 || p.y < -30 || p.a > p.l || (p.a > 40 && Math.hypot(p.x - p.t[0][0], p.y - p.t[0][1]) < 6)) born(p, p.a > p.l); });
    if (found && motes.length < 46) motes.push({ a: Math.random() * 6.3, r: 60 + Math.random() * 90, t: 0, z: Math.random() });
    if (!found) motes.length = 0; motes.forEach(function (m) { m.t++; m.a += .012; m.r *= .992; if (m.r < 14) { m.r = 90 + Math.random() * 70; m.t = 0; } });
  }
  function streaks() {
    ctx.lineCap = 'round'; var c = wind > 0 ? '255,255,255' : '255,247,205', B = [[], [], [], []];
    parts.forEach(function (p) { if (p.t.length < 3) return; B[Math.min(3, Math.floor(Math.min(1, p.a / 14) * Math.min(1, p.s * 1.1) * 4))].push(p); });
    B.forEach(function (L, j) { if (!L.length) return; ctx.beginPath(); L.forEach(function (p) { var t = p.t, pen = false; for (var i = 0; i < t.length; i++) { var X = SX(t[i][0]), Y = SY(t[i][1], t[i][2] + 7); if (hid(X, Y, t[i][1])) { pen = false; continue; } if (pen) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); pen = true; } }); ctx.strokeStyle = 'rgba(' + c + ',' + [.3, .5, .75, .95][j] + ')'; ctx.lineWidth = [1, 1.25, 1.6, 2][j] * Math.max(.8, k); ctx.stroke(); });
  }
  function vein(t) { // 龍脈の金の線
    if (!found) return; var g = Math.min(1, (t - foundT) / 1500), pt = [[250, 34, 62], [330, 34, 84], [400, 34, 118], [452, 34, 162], [505, 34, 172], [552, 40, 140], [566, 80, 96], [536, 130, 92], [500, 164, 116], [486, 190, 78], [500, 230, 34], [hs.x, hs.y - 18, 26]].map(function (q) { return [SX(q[0]), SY(q[1], q[2])]; });
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; var len = 900 * k; ctx.setLineDash([len * g, len]); [['rgba(255,226,140,.35)', 11], ['rgba(255,214,96,.75)', 4.5], ['#FFF7DA', 1.6]].forEach(function (s) { ctx.beginPath(); P.smooth(ctx, pt); ctx.strokeStyle = s[0]; ctx.lineWidth = s[1] * Math.max(.7, k); ctx.stroke(); }); ctx.restore();
  }
  function draw(t) {
    if (!ctx) return; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cv.width / dpr, cv.height / dpr); streaks(); vein(t); me();
    function me() { if (found) { var q = SX(hs.x), w = SY(hs.y), r = 74 * k, g = ctx.createRadialGradient(q, w - 8 * k, 0, q, w - 8 * k, r); g.addColorStop(0, 'rgba(255,224,130,.85)'); g.addColorStop(1, 'rgba(255,224,130,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(q, w - 4 * k, r, r * .55, 0, 0, 7); ctx.fill(); }
      P.house(ctx, SX(hs.x), SY(hs.y, ground(hs.x, hs.y) * .82), 1.02 * k + .12); if (found) motes.forEach(function (m) { var a = Math.min(1, m.t / 30); ctx.beginPath(); ctx.arc(SX(hs.x + Math.cos(m.a) * m.r), SY(hs.y + Math.sin(m.a) * m.r * .8, 6 + m.z * 34), (1.2 + m.z * 1.6), 0, 7); ctx.fillStyle = 'rgba(255,206,84,' + (.9 * a) + ')'; ctx.fill(); }); }
    sprites.forEach(function (s) { if (s.key > hs.y && Math.abs(s.m.x - hs.x) < s.m.w * .75 && (s.key - hs.y) * KY < s.m.h * 1.2) { ctx.save(); ctx.beginPath(); ctx.rect(SX(hs.x) - 44 * k, SY(hs.y, ground(hs.x, hs.y) * .82) - 44 * k, 88 * k, 56 * k); ctx.clip(); ctx.drawImage(s.c, SX(s.x), s.y * k + oy, s.w, s.h); ctx.restore(); } });
  }
  var cost = 6, skip = 0; function loop(t) { raf = 0; if (!vis || document.hidden) return; raf = requestAnimationFrame(loop); if (skip-- > 0) return; var a = performance.now(); step(); draw(t); cost = cost * .9 + (performance.now() - a) * .1; skip = cost > 22 ? 2 : cost > 9 ? 1 : 0; window.FLC = cost; }
  function go() { if (RM) { for (var i = 0; i < 40; i++) step(); foundT = -9999; draw(0); } else if (!raf) raf = requestAnimationFrame(loop); }
  // ---- 読み ----
  var W = { a: '古典', b: '記録・研究', c: 'いまの目' };
  function read() {
    var x = hs.x, y = hs.y, z = ground(x, y), a = air(x, y), c = air(x, y, 1).s, d = rivD(x, y), s = sun(x, y), pk = null; act().forEach(function (m) { if (Math.abs(x - m.x) < m.w * .3 && Math.abs(y - m.y) < m.w * .17) pk = m; });
    var o = { w: a.s, c: c, d: d, s: s, z: z }, over = on.river && RS.some(function (q) { return Math.abs(q[0] - x) < 40 && q[1] < y; }), lap = x > 330 && x < 680 && y > 230 && y < 420;
    if (d < 17) o.r = ['川の中', '水は気を止めるもの。その水に入ってしまっては、家になりません。', '川の流れは時代でうつります。昔、川だった土地かどうかは、古い地図で確かめられます。'];
    else if (pk && pk.id === 'lone' && z > 26) o.r = ['独山(どくざん)', '『葬書』は、ひとつだけ離れて立つ山「独山」には葬らない、と書きます。気は、山の連なりに沿って来ると考えるからです。', '四方から風が当たります。見晴らしはよくても、水を運びあげる手間がかかります。'];
    else if (z > 34) o.r = ['山の上', '「気は風に乗れば散る」。高いところは風が通りぬけ、気が散ると考えます。', '風が強く、水が遠い場所。斜面のそばは、がけくずれにも気をつけたいところです。'];
    else if (d < 46) o.r = ['川ぎわ', '水は近いほどよいわけではありません。激しく鳴る流れを、『葬書』は「悲しみ泣く」と呼んで嫌います。', '大雨のとき、まっさきに水がくる場所。ほんとうの土地選びなら、まずハザードマップです。'];
    else if (s < .5) o.r = ['山の北がわ', '山の日かげは「陰」の土地。山を背に、南へひらく形とは、逆の向きです。', '冬の低い太陽は、すぐ南の山に隠れます。寒く、洗たくものも乾きにくそうです。'];
    else if (lap && !on.back) o.r = ['背に山がない', 'すぐ後ろの山「主山」がなくなり、龍脈が、ここへ届かなくなりました。', (wind > 0 ? '北風が、じかに当たります。' : '夏の南風は通りますが、冬は北風がじかに当たります。') + (on.river ? '' : '前の川もなく、気を止めるものがありません。') + '後ろの山をもどすと、風の線が変わります。'];
    else if (c > .62) o.r = ['風のふきさらし', '「気は風に乗れば散る」。集めた気がとどまらない場所、と読みます。', '冬の北風をさえぎるものがありません。畑には広くてよい土地です。'];
    else if (over) o.r = ['川の向こう岸', '山を背に、水を前に。風水が好む順番とは逆で、川が、背中の山とのあいだを切ってしまいます。', '日あたりはよく、ひらけた土地です。北の山から遠いので、冬の風よけにはなりません。'];
    else if (d > 195) o.r = [on.river ? '水の遠い場所' : '水のない土地', '「風水の法は、水を得るを上とし、風を蔵するはこれに次ぐ」。まず水、というのが『葬書』の順番です。', '井戸や水道のない時代、水場の遠さは、毎日の仕事の重さでした。'];
    else if (c > .4) o.r = ['あと、もう少し', '風は弱まってきました。背中の山に、もう少し抱かれるところはないでしょうか。', '山のかげに入るほど、北風は弱くなります。'];
    else if (!lap) o.r = ['脇の山のかげ', '風は弱まりますが、奥から来た「主山」の龍脈は、ここへは届きません。', '小さな山のふもとにも、冬の風をよける場所はできます。'];
    else { o.ok = 1; o.r = ['穴(けつ)', '後ろの山が風をさえぎり、前の川が気を止める。山の連なり「龍脈」を来た気が、ここに集まると考えます。風水が探した場所です。', wind > 0 ? '江西省の村をコンピューターで再現した研究では、いちばん山に守られた村で、冬の風が秒速1.9mから0.3〜1mまで弱まりました。' : '夏の南風は、低い山と川をこえて入ってきます。冬は守られ、夏は通る。暮らしやすい形でもあります。']; }
    return o;
  }
  var bar = function (v) { return '<i style="--v:' + Math.round(Math.max(4, Math.min(100, v * 100))) + '%"></i>'; };
  function show(first) {
    var o = read(), was = found; found = !!o.ok; if (found && !was) { foundT = performance.now(); motes.length = 0; }
    var wn = o.w < .3 ? 'おだやか' : o.w < .5 ? '弱い' : o.w < .8 ? '吹く' : 'つよい', dn = !on.river ? '川がない' : o.d < 17 ? '川の中' : o.d < 46 ? '近すぎる' : o.d < 195 ? 'ほどよい' : '遠い', sn = o.s === 1 ? 'よくあたる' : o.s ? '少しかげる' : '日かげ';
    $('#fsRead').innerHTML = '<p class="rn' + (found ? ' ok' : '') + '"><small>いまの場所</small>' + o.r[0] + '</p><div class="rt"><p><span class="tg v1">古典</span>' + o.r[1] + '</p><p><span class="tg v2">いまの目で</span>' + o.r[2] + '</p></div>';
    $('#fsMeter').innerHTML = '<li><b>' + (wind > 0 ? '冬の北風' : '夏の南風') + '</b>' + bar(o.w / 1.2) + '<em>' + wn + '</em></li><li><b>川まで</b>' + (on.river ? '<i class="rb" style="--v:' + Math.round(Math.min(98, o.d / 3)) + '%"></i>' : '<i class="rb nr"></i>') + '<em>' + dn + '</em></li><li><b>冬の日あたり</b>' + bar(o.s) + '<em>' + sn + '</em></li>';
    $('#fsBar').innerHTML = '<b>' + o.r[0].replace(/\(.*/, '') + '</b>' + (wind > 0 ? '北風 ' : '南風 ') + wn + ' ・ 川 ' + dn; $('#fsBar').classList.toggle('ok', found);
    cv.setAttribute('aria-valuetext', o.r[0] + '。風は' + wn + '、川は' + dn + '、日あたりは' + sn); $('#fsScroll').classList.toggle('found', found); if (RM && !first) go();
  }
  var tries = 0; function tried() { tries++; if (tries >= 4 && !found) { var b = $('#fsGo [data-p="505,332"]'); b.classList.add('hot'); } }
  function put(x, y) { hs.x = Math.max(120, Math.min(1010, x)); hs.y = Math.max(70, Math.min(632, y)); show(); if (RM) go(); }
  var drag = false; function at(e) { var r = cv.getBoundingClientRect(), x = (e.clientX - r.left - ox) / k, sy = (e.clientY - r.top - oy) / k + 12, y = (sy - TOP) / KY; for (var i = 0; i < 3; i++) y = (sy - TOP + ground(x, y) * .82 * (i ? 1 : .6)) / KY; put(x, y); }
  cv.addEventListener('pointerdown', function (e) { var r = cv.getBoundingClientRect(), hx = SX(hs.x), hy = SY(hs.y, ground(hs.x, hs.y) * .82), near = Math.hypot(e.clientX - r.left - hx, e.clientY - r.top - hy + 14) < 46; if (e.pointerType === 'mouse' || near) { drag = true; cv.setPointerCapture(e.pointerId); at(e); e.preventDefault(); } hint(); });
  cv.addEventListener('pointermove', function (e) { if (drag) at(e); }); cv.addEventListener('pointerup', function () { drag = false; }); cv.addEventListener('pointercancel', function () { drag = false; });
  cv.addEventListener('click', function (e) { at(e); tried(); }); cv.addEventListener('touchmove', function (e) { if (drag) e.preventDefault(); }, { passive: false });
  cv.addEventListener('keydown', function (e) { var m = { ArrowLeft: [-18, 0], ArrowRight: [18, 0], ArrowUp: [0, -18], ArrowDown: [0, 18] }[e.key]; if (m) { e.preventDefault(); hint(); put(hs.x + m[0], hs.y + m[1]); } });
  function hintAt() { var h = $('#fsHint'), r = cv.getBoundingClientRect(); if (h && !h.classList.contains('off')) { var l = Math.max(130, SX(hs.x)); h.style.left = l + 'px'; h.style.setProperty('--ax', (SX(hs.x) - l) + 'px'); h.style.top = (SY(hs.y) - 46 * k - 48) + 'px'; } }
  function hint() { var h = $('#fsHint'); if (h) h.classList.add('off'); }
  $('#fsWind').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; wind = +b.dataset.w; this.querySelectorAll('button').forEach(function (q) { q.setAttribute('aria-pressed', q === b); }); parts.forEach(function (p) { born(p, true); }); show(); });
  $('#fsHill').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var i = b.dataset.h; on[i] = on[i] ? 0 : 1; b.setAttribute('aria-pressed', !!on[i]); build(); show(); });
  var anim = 0; $('#fsGo').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; hint(); tried(); var q = b.dataset.p.split(','), x0 = hs.x, y0 = hs.y, t0 = performance.now(), id = ++anim; if (RM) return put(+q[0], +q[1]); (function f() { if (id !== anim) return; var t = Math.min(1, (performance.now() - t0) / 700), u = t * t * (3 - 2 * t); put(x0 + (q[0] - x0) * u, y0 + (q[1] - y0) * u); if (t < 1) requestAnimationFrame(f); })(); });
  build(); show(true); hintAt(); go();
  var rt, lw = innerWidth; addEventListener('resize', function () { if (innerWidth === lw) return; lw = innerWidth; clearTimeout(rt); rt = setTimeout(function () { build(); hintAt(); go(); }, 120); });
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) go(); }).observe(cv); document.addEventListener('visibilitychange', function () { if (!document.hidden && vis) go(); });
  window.FL = { put: put, read: read, hs: hs };
})();
