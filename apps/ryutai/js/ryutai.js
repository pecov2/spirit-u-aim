/* 龍体文字図鑑 — 龍の拓本、48音と部品、50字から48字へ、話を確かめる、なぞり書き、掛け軸、本棚 */
(function () {
  'use strict';
  var J = window.JD, Z = window.ZK, R = window.RL, $ = function (s) { return document.querySelector(s); };
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var KAMI = '#F2EBDC', SUMI = '#1C1A1D';
  var GO = ['アイウエオ', 'カキクケコ', 'サシスセソ', 'タチツテト', 'ナニヌネノ', 'ハヒフヘホ', 'マミムメモ', 'ヤ ユ ヨ', 'ラリルレロ', 'ワヰヱヲン'], ALL = GO.join('').replace(/ /g, '');
  var hira = function (k) { return k.replace(/[ァ-ン]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); }); };

  Z.cards.forEach(function (c) {
    var m = /^(\w+):(.+)$/.exec(c[5]);
    window.MZ.icons[c[5]] = function () { return '<g transform="translate(40 40) scale(.6)" style="color:' + SUMI + '">' + J.group(J.paths(m[1], m[2])) + '</g>'; };
  });

  /* ===== 紙に写しとる(ヒーロー) ===== */
  (function () {
    var cv = $('#stele'); if (!cv) return;
    var W = 600, H = 640, dpr = Math.min(window.devicePixelRatio || 1, 2), S = 1, cx = cv.getContext('2d');
    var ink, tmp, tx, letters = [], raf = 0, seen = {}, total = 0, done = false, auto = false;
    var rnd = (function () { var s = 20261226; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
    // 龍の体になる曲線
    var N = 700, C = [], L = [0], i;
    for (i = 0; i <= N; i++) {
      var t = i / N, u = -.2 * Math.PI + t * 4.5 * Math.PI, a = 198 - 22 * t;
      C.push([304 + a * Math.cos(u), 146 + 105 * (u / Math.PI + 1.45 * Math.sin(2 * u) / (2 * Math.PI)) * (1 - .06 * t)]);
      if (i) L.push(L[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]));
    }
    function at(d) { var k = 1; while (k < N && L[k] < d) k++; var q = (d - L[k - 1]) / (L[k] - L[k - 1] || 1), p = C[k - 1], r = C[k]; return { x: p[0] + (r[0] - p[0]) * q, y: p[1] + (r[1] - p[1]) * q, dx: r[0] - p[0], dy: r[1] - p[1] }; }
    var all = GO.join('').replace(/ /g, '').split('');
    var sz = function (n) { return 1 - .52 * Math.pow(n / 47, 1.15); }, sum = 0; all.forEach(function (k, n) { sum += sz(n); });
    var len = L[N], unit = len * .985 / sum, d = len * .008;
    all.forEach(function (k, n) {
      var s = unit * sz(n), p = at(d + s / 2), w = Math.abs(p.dx) / (Math.abs(p.dx) + Math.abs(p.dy) + 1e-6);
      letters.push({ k: k, x: p.x, y: p.y, s: s, r: Math.atan(p.dy / (p.dx || 1e-6)) * w * w }); d += s;
    });
    function edge(side) { // 体の輪郭
      var o = 'M'; for (var q = 0; q <= 160; q++) { var dd = len * q / 160, p = at(Math.max(.5, dd)), h = Math.hypot(p.dx, p.dy) || 1, n = q / 160 * 47, w = unit * sz(n) * .53 * (q > 150 ? (160 - q) / 10 : 1); o += (q ? 'L' : '') + (p.x - p.dy / h * w * side).toFixed(1) + ' ' + (p.y + p.dx / h * w * side).toFixed(1); } return new Path2D(o);
    }
    var HEAD = ['M27 6C33-26 14-56-22-60-44-62-54-58-66-52-84-44-98-46-108-40-116-34-114-24-104-21-88-18-66-20-48-8', 'M-100-20C-92-8-70 0-48 4-36 8-30 12-27 20', 'M-86-20l4 9 5-8M-70-18l4 9 5-6', 'M-64-40C-58-48-46-47-41-38-49-33-58-34-64-40Z', 'M-68-54C-56-64-42-62-34-54', 'M-20-60C-14-82 6-96 34-96M-2-80C2-92-2-100-8-108', 'M-104-34C-128-52-146-40-150-22-153-8-172-6-182-16', 'M-92-6C-112 6-106 26-124 32-138 36-146 28-146 18', 'M6-54C22-60 34-58 46-66M18-40C34-44 44-38 58-44M26-22C40-24 50-16 64-20'];
    var TAIL = ['M0 0C-14 8-30 4-42-8', 'M2 4C-10 20-28 24-46 16', 'M6 4C4 20-8 34-26 38'];
    function strokes(g, fn) { // 石にきざまれた線をぜんぶ描く
      g.lineCap = g.lineJoin = 'round';
      g.save(); g.lineWidth = 2.6; g.stroke(edge(1)); g.stroke(edge(-1)); g.restore();
      letters.forEach(function (l) { g.save(); g.translate(l.x, l.y); g.rotate(l.r); var k = l.s / 100 * 1.13; g.scale(k, k); g.lineWidth = 3.4 / k * Math.max(.72, l.s / 62); J.paths('ryu', l.k).forEach(function (p) { g.stroke(new Path2D(p)); }); g.restore(); });
      var h = at(.5); g.save(); g.translate(h.x, h.y - 2); g.rotate(.1); g.scale(.92, .92); g.lineWidth = 3.4; HEAD.forEach(function (p) { g.stroke(new Path2D(p)); }); g.beginPath(); g.arc(-52, -40, 3.2, 0, 7); g.fillStyle = g.strokeStyle; g.fill(); g.restore();
      var e = at(len - .5); g.save(); g.translate(e.x, e.y); g.rotate(Math.atan2(e.dy, e.dx) - 2.45); g.scale(.72, .72); g.lineWidth = 3.8; TAIL.forEach(function (p) { g.stroke(new Path2D(p)); }); g.restore();
    }
    function slab(g, grow) { // 石碑のりんかく
      var P = [[34, 60], [58, 26], [210, 18], [390, 24], [548, 16], [574, 44], [580, 220], [572, 420], [582, 590], [560, 622], [380, 616], [200, 626], [42, 618], [22, 588], [28, 400], [20, 210]];
      g.beginPath(); P.forEach(function (p, n) { var q = P[(n + 1) % P.length], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (!n) g.moveTo(mx, my); else g.lineTo(p[0] + (mx - p[0]) * .1, p[1] + (my - p[1]) * .1), g.quadraticCurveTo(p[0], p[1], mx, my); }); g.closePath();
    }
    function mk() { var c = document.createElement('canvas'); c.width = W * S; c.height = H * S; var g = c.getContext('2d'); g.scale(S, S); return [c, g]; }
    function paper(g) {
      g.clearRect(0, 0, W, H);
      g.fillStyle = '#F4EEDF'; g.fillRect(4, 2, W - 8, H - 4);
      var r2 = 1; for (var q = 0; q < 420; q++) { r2 = rnd(); g.strokeStyle = 'rgba(150,120,70,' + (.05 + r2 * .1).toFixed(2) + ')'; g.lineWidth = .7; var x = rnd() * W, y = rnd() * H; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + rnd() * 14 - 7, y + rnd() * 14 - 7, x + rnd() * 26 - 13, y + rnd() * 26 - 13); g.stroke(); }
      // うきでた下の石
      g.save(); g.shadowColor = 'rgba(90,64,30,.26)'; g.shadowBlur = 7 * S; g.shadowOffsetY = 2 * S; slab(g); g.fillStyle = '#F6F1E4'; g.fill(); g.restore();
      g.save(); slab(g); g.clip(); g.save(); g.translate(1.2, 1.6); g.strokeStyle = 'rgba(255,255,255,.9)'; strokes(g); g.restore();
      g.strokeStyle = 'rgba(116,88,48,.2)'; strokes(g); g.restore();
    }
    function build() {
      var a = mk(); ink = a[0]; var g = a[1];
      slab(g); g.fillStyle = '#201D21'; g.fill(); g.save(); slab(g); g.clip();
      for (var q = 0; q < 26; q++) { var x = rnd() * W, y = rnd() * H, r = 50 + rnd() * 120, gr = g.createRadialGradient(x, y, 0, x, y, r), li = rnd() > .5; gr.addColorStop(0, li ? 'rgba(242,235,220,.07)' : 'rgba(0,0,0,.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
      g.fillStyle = 'rgba(242,235,220,.5)'; for (q = 0; q < 5200; q++) { var b = rnd(); g.globalAlpha = b * b * .5; g.fillRect(rnd() * W, rnd() * H, .6 + rnd() * 1.5, .6 + rnd() * 1.2); } g.globalAlpha = 1;
      g.strokeStyle = 'rgba(242,235,220,.62)'; g.lineWidth = 1.1; [[560, 300, 470, 330, 424, 402], [40, 470, 96, 492, 120, 560], [150, 22, 170, 60, 148, 96]].forEach(function (c) { g.beginPath(); g.moveTo(c[0], c[1]); for (var m = 1; m < 12; m++) { var f = m / 12; g.lineTo(c[0] * (1 - f) * (1 - f) + 2 * c[2] * f * (1 - f) + c[4] * f * f + rnd() * 6 - 3, c[1] * (1 - f) * (1 - f) + 2 * c[3] * f * (1 - f) + c[5] * f * f + rnd() * 6 - 3); } g.stroke(); });
      g.strokeStyle = '#F1EADB'; strokes(g);
      g.fillStyle = '#201D21'; for (q = 0; q < 2600; q++) { g.globalAlpha = rnd() * .55; g.fillRect(rnd() * W, rnd() * H, .7 + rnd() * 1.6, .7 + rnd() * 1.2); } g.globalAlpha = 1; g.restore();
      tmp = document.createElement('canvas'); tmp.width = tmp.height = Math.ceil(160 * S); tx = tmp.getContext('2d');
    }
    var GX = 20, GY = 21;
    function mark(x, y, r) { for (var gx = 0; gx < GX; gx++) for (var gy = 0; gy < GY; gy++) { var X = 34 + gx * 28, Y = 34 + gy * 28.6; if (!seen[gx + '_' + gy] && Math.hypot(X - x, Y - y) < r * .8) { seen[gx + '_' + gy] = 1; total++; } } if (!done && total > GX * GY * .97) finish(); }
    function dab(x, y, r, al) { // たんぽで、ぽんと墨をのせる
      var n = Math.ceil(r * 2 * S), g = tx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, tmp.width, tmp.height);
      var c = n / 2, gr = g.createRadialGradient(c, c, 0, c, c, c); gr.addColorStop(0, 'rgba(0,0,0,' + al + ')'); gr.addColorStop(.8, 'rgba(0,0,0,' + al * .86 + ')'); gr.addColorStop(.93, 'rgba(0,0,0,' + al * .3 + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, n, n);
      g.globalCompositeOperation = 'destination-out'; for (var q = 0; q < 70; q++) { var an = Math.random() * 6.3, ra = c * (.45 + .55 * Math.sqrt(Math.random())); g.globalAlpha = .7; g.beginPath(); g.arc(c + Math.cos(an) * ra, c + Math.sin(an) * ra, Math.random() * 2.1 * S, 0, 7); g.fill(); } g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-in'; g.drawImage(ink, Math.round((x - r) * S), Math.round((y - r) * S), n, n, 0, 0, n, n);
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(tmp, 0, 0, n, n, Math.round((x - r) * S), Math.round((y - r) * S), n, n); cx.setTransform(S, 0, 0, S, 0, 0);
      mark(x, y, r);
    }
    function seal() {
      cx.save(); cx.translate(86, 566); cx.rotate(-.05); cx.fillStyle = 'rgba(198,54,31,.95)'; cx.beginPath(); if (cx.roundRect) cx.roundRect(-29, -29, 58, 58, 5); else cx.rect(-29, -29, 58, 58); cx.fill();
      cx.strokeStyle = KAMI; cx.lineWidth = 9; cx.lineCap = cx.lineJoin = 'round'; cx.scale(.27, .27); cx.translate(0, -48); J.paths('ryu', 'リ').forEach(function (p) { cx.stroke(new Path2D(p)); }); cx.translate(0, 96); J.paths('ryu', 'ユ').forEach(function (p) { cx.stroke(new Path2D(p)); }); cx.restore();
    }
    function finish() { done = true; seal(); say('', 'ぜんぶ写しとれました。朱い印は「リ・ユ」です'); }
    function say(b, s) { $('#stRead b').textContent = b; $('#stRead span').textContent = s; }
    function fresh() { cancelAnimationFrame(raf); seen = {}; total = 0; done = false; auto = false; cx.setTransform(S, 0, 0, S, 0, 0); paper(cx); }
    function run(full) { // 尾から頭へ、龍をなぞる
      var pts = [], q; for (q = 0; q <= 104; q++) { var p = at(len * (1 - q / 104) + .01); pts.push([p.x + Math.random() * 16 - 8, p.y + Math.random() * 16 - 8, 34 + 22 * q / 104, .62]); pts.push([p.x + Math.random() * 26 - 13, p.y + Math.random() * 26 - 13, 30 + 20 * q / 104, .62]); }
      var h = at(1); [[-30, -40], [-70, -36], [-104, -30], [-20, -74], [18, -92], [-60, -10], [-130, -30], [40, -40], [-140, 14], [-168, -14], [-90, -40], [-40, -30], [24, -60], [0, -100], [-110, 0]].forEach(function (c) { pts.push([h.x + c[0], h.y + c[1], 50, .6], [h.x + c[0] + 8, h.y + c[1] - 6, 46, .6]); });
      if (full) { pts = []; for (var y = 20; y < 640; y += 34) for (var x = 14; x < 600; x += 34) pts.push([x + Math.random() * 14 - 7, y + Math.random() * 14 - 7, 52, .72]); pts = pts.concat(pts.map(function (p) { return [p[0] + 9, p[1] - 8, 46, .5]; })); pts.sort(function (a, b) { return (a[1] + a[0] * .5) - (b[1] + b[0] * .5); }); }
      if (calm) { pts.forEach(function (p) { dab.apply(null, p); }); if (full && !done) finish(); return; }
      var t0 = 0, n = 0, dur = full ? 1500 : 3000; auto = true;
      (function step(t) { if (!t0) t0 = t || performance.now(); var goal = Math.min(pts.length, Math.ceil(((t || t0) - t0) / dur * pts.length)); while (n < goal) dab.apply(null, pts[n++]); if (n < pts.length) raf = requestAnimationFrame(step); else { auto = false; if (full && !done) finish(); } })(performance.now());
    }
    function size() { var w = cv.clientWidth || 560; S = Math.min(2, Math.max(1, w * dpr / W)); cv.width = Math.round(W * S); cv.height = Math.round(H * S); build(); }
    function pos(e) { var b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; }
    function hit(x, y) { var o = null, m = 1e9; letters.forEach(function (l) { var q = Math.hypot(l.x - x, l.y - y); if (q < l.s * .56 && q < m) { m = q; o = l; } }); return o; }
    var last = null, down = null, moved = 0;
    cv.addEventListener('pointerdown', function (e) { down = last = pos(e); moved = 0; if (e.pointerType === 'mouse') try { cv.setPointerCapture(e.pointerId); } catch (x) { } });
    cv.addEventListener('pointermove', function (e) {
      var p = pos(e), l = hit(p[0], p[1]);
      if (l) say(hira(l.k), '龍体文字の「' + hira(l.k) + '」。押すとくわしく見られます'); 
      if (e.pointerType === 'mouse' || down) { var f = last || p, dd = Math.hypot(p[0] - f[0], p[1] - f[1]), n = Math.max(1, Math.ceil(dd / 13)); moved += dd; if (dd > 1.5) for (var q = 1; q <= n; q++) dab(f[0] + (p[0] - f[0]) * q / n, f[1] + (p[1] - f[1]) * q / n, 42, .3); last = p; }
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (v) { cv.addEventListener(v, function (e) { if (v === 'pointerup' && down && moved < 12) { var p = pos(e), l = hit(p[0], p[1]); if (l) glyph(l.k); else dab(p[0], p[1], 60, .7); } down = null; last = null; }); });
    $('#stAll').addEventListener('click', function () { cancelAnimationFrame(raf); run(true); });
    $('#stNew').addEventListener('click', function () { fresh(); say('', '紙の上をこすると、石にきざまれた文字が写ります'); });
    size(); fresh(); setTimeout(function () { run(false); }, calm ? 0 : 450);
    var w0 = cv.clientWidth, tm; window.addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(function () { if (Math.abs(cv.clientWidth - w0) < 40) return; w0 = cv.clientWidth; size(); fresh(); var c = calm; calm = true; run(false); calm = c; }, 250); });

  })();

  /* ===== 48音と、部品 ===== */
  $('#ryGrid').innerHTML = GO.map(function (r) { return r.split('').map(function (k) { return k === ' ' ? '<i aria-hidden="true"></i>' : '<button type="button" data-g="' + k + '"' + (R[k][2] ? ' class="df"' : '') + ' aria-label="龍体文字の「' + hira(k) + '」">' + J.svg('ryu', k) + '<span>' + hira(k) + '</span></button>'; }).join(''); }).join('');
  (function () {
    var cnt = {}, cur = ''; ALL.split('').forEach(function (k) { R[k][0].split(' ').forEach(function (p) { cnt[p] = (cnt[p] || 0) + 1; }); });
    // 部品のしるし(その形を、ひと目で)
    var IC = { b: ['M-40-14H40', 'M-24-14V20', 'M22-14V20'], r: ['M0-20A20 20 0 1 1-.1-20Z'], h: ['M-38 6H38', 'M-8 6V-14C-8-34 18-34 16-14'], w: ['M-40 6C-26-26-14-26 0 4S26 32 40-6'], s: ['M-22-20H22V22H-22Z'], d: ['M-24-12H18', 'M-24 10H8', 'M26 18l4 6'] };
    $('#pt').innerHTML = window.RP.map(function (p) { return '<button type="button" data-p="' + p[0] + '" aria-pressed="false"><svg viewBox="-50 -40 100 80" aria-hidden="true">' + J.group(IC[p[0]]) + '</svg><b>' + p[1].replace(/(長い|出る|短い)/, '$1<wbr>') + '</b><em>' + cnt[p[0]] + '<small>字</small></em></button>'; }).join('');
    function set(p) {
      cur = p; $('#ptN').textContent = p ? window.RP.filter(function (x) { return x[0] === p; })[0].slice(1).join(': ') + '。48字のうち' + cnt[p] + '字にあります。' : '48字のうち43字が、上に長い横線をもっています。まず、部品を一つえらんでみてください。';
      document.querySelectorAll('#pt button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.p === p); });
      $('#ryGrid').classList.toggle('flt', !!p);
      document.querySelectorAll('#ryGrid button').forEach(function (b) { b.classList.toggle('hit', !!p && R[b.dataset.g][0].split(' ').indexOf(p) >= 0); });
    }
    $('#pt').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) set(b.dataset.p === cur ? '' : b.dataset.p); }); set('');
  })();

  function glyph(k) {
    var d = $('#dlg'), i = ALL.indexOf(k), pr = ALL[(i + 47) % 48], nx = ALL[(i + 1) % 48], r = R[k], old = J.has('r75', k) ? k : k === 'ツ' ? 'TU' : '';
    $('#dlgBody').innerHTML = '<div class="gd"><div class="gd-b" id="gdB">' + J.svg('ryu', k, { anim: 1, cls: 'draw' }) + '</div><div><p class="en">' + (i + 1) + ' / 48</p><h2>' + hira(k) + '</h2><p>' + r[1] + '</p></div></div>' +
      '<div class="gd-p">' + window.RP.filter(function (p) { return r[0].split(' ').indexOf(p[0]) >= 0; }).map(function (p) { return '<span>' + p[1] + '</span>'; }).join('') + '</div>' +
      (r[2] ? '<div class="gd-o' + (old ? '' : ' one') + '">' + (old ? '<div class="gd-v"><span>' + J.svg('r75', old) + (k === 'ツ' ? '深い波の形' : '1975年の形') + '</span><span>' + J.svg('ryu', k) + (k === 'ツ' ? 'ゆるい波の形' : 'いまの形') + '</span></div>' : '') + '<p>' + r[2] + '</p></div>' : '<p class="gd-s">1975年の一覧と、ほぼ同じ形です。</p>') +
      '<div class="gd-a"><button type="button" class="tool" id="gdRe">もう一度書く</button><button type="button" class="tool" id="gdTr">この字をなぞる</button><a class="tool" href="../jindai/#list">ほかの神代文字を見る</a></div>' +
      '<div class="gd-f"><button type="button" class="tool" data-g="' + pr + '">← ' + hira(pr) + '</button><button type="button" class="tool" data-g="' + nx + '">' + hira(nx) + ' →</button></div>';
    if (!d.open) d.showModal(); d.scrollTop = 0;
    $('#gdRe').addEventListener('click', function () { $('#gdB').innerHTML = J.svg('ryu', k, { anim: 1, cls: 'draw' }); });
    $('#gdTr').addEventListener('click', function () { d.close(); trace(k); $('#trace').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (b) glyph(b.dataset.g); });

  /* ===== 50字から、48字へ ===== */
  (function () {
    var T = ['アイウエオ', 'カキクケコ', 'サシスセソ', 'タチツテト', 'ナニヌネノ', 'ハヒフヘホ', 'マミムメモ', ['ヤ', 'YI', 'ユ', 'YE', 'ヨ'], 'ラリルレロ', ['ワ', 'ヰ', 'WU', 'ヱ', 'ヲ'], ['ン', 'END']], G = J.G.r75, has = function (k) { return !!G[k]; };
    var cell = function (k) {
      var y = { YI: 'い', YE: 'え', WU: 'う', END: '?' }[k] || hira(k), gone = 'YI WU END'.split(' ').indexOf(k) >= 0 || k === 'ヱ', mv = k === 'YE';
      var g = mv ? J.svg('ryu', 'ヱ') : has(k) ? J.svg('r75', k) : J.svg('ryu', k);
      return '<span class="' + (gone ? 'gone' : mv ? 'mv' : has(k) ? 'cg' : '') + '">' + g + '<small>' + y + '</small></span>';
    };
    $('#chT').innerHTML = '<p class="ch-h">1975年の一覧</p><div class="ch-g">' + T.map(function (r) { return '<div>' + (typeof r === 'string' ? r.split('') : r).map(cell).join('') + '</div>'; }).join('') + '</div><p class="ch-k"><span><i class="gone"></i>いまの一覧にない字</span><span><i class="mv"></i>「ゑ」の場所へ移った字</span><span><i class="cg"></i>形が変わった字</span></p>';
    var L = 'ケイカヌヘヨチトネヰヱ'.split(''), box = $('#chS');
    $('#chC').innerHTML = L.map(function (k) { return '<button type="button" data-k="' + k + '" aria-pressed="false">' + hira(k) + '</button>'; }).join('');
    function show(k) {
      box.innerHTML = '<div class="ch-v"><figure>' + J.svg('r75', k, { anim: 1, cls: 'draw' }) + '<figcaption>1975年</figcaption></figure><svg class="ch-a" viewBox="0 0 40 24" aria-hidden="true"><path d="M2 12H36M27 3l9 9-9 9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><figure>' + J.svg('ryu', k, { anim: 1, cls: 'draw' }) + '<figcaption>いま</figcaption></figure></div><p>' + R[k][2] + '</p>';
      document.querySelectorAll('#chC button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === k); });
    }
    $('#chC').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) show(b.dataset.k); }); show('ケ');
  })();

  /* ===== たしかめる ===== */
  $('#ck').innerHTML = window.RC.map(function (c) { return '<li class="' + c[2] + '"><div><span class="ck-b">' + c[1] + '</span><h3>「' + c[0] + '」</h3></div><p>' + c[3] + '</p></li>'; }).join('');

  /* ===== なぞって書く ===== */
  var trace = (function () {
    var cv = $('#trCv'), cx = cv.getContext('2d'), W = 600, S = 1, k = 'リ', guide = true, ink = document.createElement('canvas'), ix = ink.getContext('2d'), pts = [], hit = [], raf = 0, last = null, wd = 15;
    function sample() { // お手本の線の上に、点をならべる
      pts = []; hit = []; var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      if (!p.getTotalLength) return;
      J.paths('ryu', k).forEach(function (d) { p.setAttribute('d', d); var n = p.getTotalLength(); for (var i = 0; i <= n; i += 3) { var q = p.getPointAtLength(i); pts.push([W / 2 + q.x * 5.2, W / 2 + q.y * 5.2]); } });
    }
    function paper(g) {
      g.fillStyle = '#F6F1E4'; g.fillRect(0, 0, W, W); g.strokeStyle = 'rgba(198,54,31,.34)'; g.lineWidth = 2; g.strokeRect(18, 18, W - 36, W - 36);
      g.setLineDash([9, 9]); g.lineWidth = 1.2; g.beginPath(); [[W / 2, 18, W / 2, W - 18], [18, W / 2, W - 18, W / 2]].forEach(function (l) { g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); }); g.stroke(); g.setLineDash([]);
    }
    function letter(g, col, w, f) { g.save(); g.translate(W / 2, W / 2); g.scale(5.2, 5.2); g.lineWidth = w / 5.2; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = col; var P = J.paths('ryu', k); P.forEach(function (d, i) { if (f === undefined || i < Math.floor(f)) g.stroke(new Path2D(d)); else if (i < f) { g.save(); g.setLineDash([(f - i) * 420 / 5.2, 9999]); g.stroke(new Path2D(d)); g.restore(); } }); g.restore(); }
    function draw(demo) { cx.setTransform(S, 0, 0, S, 0, 0); paper(cx); if (guide) letter(cx, '#DAD3C4', 26); if (demo !== undefined) letter(cx, 'rgba(47,107,92,.85)', 20, demo); cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(ink, 0, 0); }
    function clear() { cancelAnimationFrame(raf); ix.setTransform(1, 0, 0, 1, 0, 0); ix.clearRect(0, 0, ink.width, ink.height); hit = []; draw(); }
    function say(t) { $('#trM').textContent = t; }
    function size() { S = Math.max(1, Math.min(2, (cv.clientWidth || 560) * Math.min(window.devicePixelRatio || 1, 2) / W)); cv.width = cv.height = ink.width = ink.height = Math.round(W * S); }
    function set(n) { k = n; $('#trK').textContent = hira(k); $('#trT').textContent = R[k][1]; sample(); clear(); say('うすい線の上を、ゆっくりなぞってみてください。'); document.querySelectorAll('#trG button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === k); }); }
    function pos(e) { var b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * W]; }
    function stroke(a, b) { // 速く動かすと細く、ゆっくりだと太く
      var d = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.max(9, 23 - d * .55), n = Math.max(1, Math.ceil(d / 3)); ix.setTransform(S, 0, 0, S, 0, 0); ix.fillStyle = SUMI;
      for (var i = 1; i <= n; i++) { wd += (t - wd) * .12; var x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n; ix.beginPath(); ix.arc(x, y, wd / 2, 0, 7); ix.fill(); }
      pts.forEach(function (p, j) { if (!hit[j] && Math.hypot(p[0] - b[0], p[1] - b[1]) < 24) hit[j] = 1; });
    }
    cv.addEventListener('pointerdown', function (e) { cancelAnimationFrame(raf); last = pos(e); wd = 16; try { cv.setPointerCapture(e.pointerId); } catch (x) { } stroke(last, last); draw(); e.preventDefault(); });
    cv.addEventListener('pointermove', function (e) { if (!last) return; var p = pos(e); stroke(last, p); last = p; draw(); });
    ['pointerup', 'pointercancel'].forEach(function (v) { cv.addEventListener(v, function () {
      if (!last) return; last = null; if (!pts.length) return; var n = Math.round(hit.filter(Boolean).length / pts.length * 100);
      say(n >= 92 ? 'さいごまでなぞれました。「お手本をかくす」と、自分の字だけが見られます。' : 'お手本の' + n + '%をなぞりました。');
    }); });
    $('#trClear').addEventListener('click', function () { clear(); say('新しい紙にしました。'); });
    $('#trGuide').addEventListener('click', function () { guide = !guide; this.textContent = guide ? 'お手本をかくす' : 'お手本を出す'; draw(); });
    $('#trNext').addEventListener('click', function () { set(ALL[(ALL.indexOf(k) + 1) % 48]); });
    $('#trDemo').addEventListener('click', function () { cancelAnimationFrame(raf); clear(); var n = J.paths('ryu', k).length, t0 = 0; if (calm) { draw(n); return; } say('線があらわれる順は、書きかたの一例です。決まった書き順はありません。'); (function f(t) { t0 = t0 || t; var q = Math.min(n, (t - t0) / 420); draw(q); if (q < n) raf = requestAnimationFrame(f); else setTimeout(function () { if (!last) draw(); }, 1100); })(performance.now()); });
    $('#trSave').addEventListener('click', function () { save(cv, 'ryutai-' + ALL.indexOf(k) + '.png'); });
    $('#trG').innerHTML = ALL.split('').map(function (c) { return '<button type="button" data-k="' + c + '" aria-pressed="false">' + hira(c) + '</button>'; }).join('');
    $('#trG').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) set(b.dataset.k); });
    size(); set('リ'); return set;
  })();
  function save(cv, name) { cv.toBlob(function (b) { var u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }, 'image/png'); }

  /* ===== 掛け軸 ===== */
  (function () {
    var cv = $('#mkCv'), ink = 'ai', C = { ai: ['#223A5E', '#2C4A75', '#C9A24A'], shu: ['#9E2F1C', '#B5402B', '#E3BE6A'], roku: ['#235448', '#2F6B5C', '#D9B65E'] }, EX = ['ありがとう', 'りゅう', 'こころ', 'ゆめ', 'いのち', 'はる'];
    $('#mkEx').innerHTML = EX.map(function (w) { return '<button type="button" class="chip">' + w + '</button>'; }).join('');
    function draw() {
      var r = J.kana($('#mkIn').value, 6), L = r.list, W = 800, H = 1360, g = cv.getContext('2d'), c = C[ink], s = 11, q, x, y; function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
      cv.width = W; cv.height = H; g.fillStyle = '#FBF8F1'; g.fillRect(0, 0, W, H);
      // ひもと軸
      g.strokeStyle = c[2]; g.lineWidth = 4; g.beginPath(); g.moveTo(230, 62); g.lineTo(400, 14); g.lineTo(570, 62); g.stroke(); g.fillStyle = '#4A3423'; g.fillRect(64, 58, 672, 16);
      g.fillStyle = c[0]; g.fillRect(74, 74, 652, 1226);
      // うろこの布
      g.save(); g.beginPath(); g.rect(74, 74, 652, 1226); g.clip(); g.lineWidth = 2; g.strokeStyle = c[1]; for (y = 74; y < 1320; y += 22) for (x = 74 + (Math.round((y - 74) / 22) % 2) * 22; x < 750; x += 44) { g.beginPath(); g.arc(x, y, 22, 0, Math.PI); g.stroke(); g.beginPath(); g.arc(x, y, 14, 0, Math.PI); g.stroke(); } g.restore();
      g.fillStyle = c[2]; g.fillRect(122, 196, 556, 960); g.fillStyle = '#F5EFDF'; g.fillRect(132, 206, 536, 940);
      for (q = 0; q < 420; q++) { g.strokeStyle = 'rgba(150,120,70,' + (.05 + rnd() * .1).toFixed(2) + ')'; g.lineWidth = 1; x = 132 + rnd() * 520; y = 206 + rnd() * 920; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 16, y + rnd() * 16); g.stroke(); }
      g.fillStyle = '#4A3423'; g.fillRect(74, 1290, 652, 22); g.fillStyle = '#1C1A1D'; g.fillRect(40, 1284, 40, 34); g.fillRect(720, 1284, 40, 34);
      var n = L.length, cell = Math.min(330, 800 / Math.max(n, 1)); g.strokeStyle = SUMI; g.lineCap = g.lineJoin = 'round';
      L.forEach(function (k, i) { g.save(); g.translate(400, 250 + 400 - n * cell / 2 + (i + .5) * cell); var z = Math.min(3.9, cell / 100 * 1.42); g.scale(z, z); g.lineWidth = 5.2; J.paths('ryu', k).forEach(function (p) { g.stroke(new Path2D(p)); }); g.restore(); });
      g.fillStyle = '#5b4c45'; g.textAlign = 'left'; g.font = '800 30px "Kaisei Tokumin","Zen Kaku Gothic New",serif'; var raw = $('#mkIn').value.trim(); g.fillText(r.over || r.drop.length ? hira(L.join('')) : raw, 162, 1112);
      g.save(); g.translate(616, 1094); g.rotate(-.04); g.fillStyle = '#C6361F'; g.fillRect(-28, -28, 56, 56); g.strokeStyle = KAMI; g.lineWidth = 9; g.scale(.46, .46); J.paths('ryu', 'リ').forEach(function (p) { g.stroke(new Path2D(p)); }); g.restore();
      g.fillStyle = c[2]; g.textAlign = 'center'; g.font = '500 20px "Kaisei Tokumin","Zen Kaku Gothic New",serif'; g.fillText('Myon 龍体文字図鑑', 400, 1236);
      var m = []; if (!n) m.push('ひらがなか、カタカナで入れてください。'); if (r.drop.length) m.push('「' + r.drop.slice(0, 5).join('') + '」は書けないので、とばしています。'); if (r.over) m.push('はじめの6文字だけを書いています。'); if (r.changed) m.push('濁点・小さい字・「ー」はないので、にごらない大きな字で書いています。');
      $('#mkMsg').textContent = m.join(''); cv.setAttribute('aria-label', '「' + hira(L.join('')) + '」を龍体文字で書いた掛け軸'); $('#mkSave').disabled = !n;
    }
    $('#mkInk').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; this.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); ink = b.dataset.v; draw(); });
    $('#mkEx').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (b) { $('#mkIn').value = b.textContent; draw(); } });
    $('#mkIn').addEventListener('input', draw); $('#mkSave').addEventListener('click', function () { save(cv, 'ryutai-kakejiku.png'); });
    draw(); if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('800 30px "Kaisei Tokumin"', 'ありがとう'), document.fonts.load('500 20px "Kaisei Tokumin"', '龍体文字図鑑')]).then(draw).catch(function () { });
  })();

  /* ===== 本棚 ===== */
  $('#bk').innerHTML = window.RB.map(function (b, i) { return '<button type="button" data-b="' + i + '" style="--c:' + b[4] + ';--h:' + b[5] + '%" aria-label="' + b[1] + '、' + b[0].replace('.', '年') + (b[0].indexOf('.') > 0 ? '月' : '年') + '">' + (b[6] ? '<i></i>' : '') + '<b>' + b[1] + '</b><em>' + b[0].slice(0, 4) + '</em></button>'; }).join('');
  $('#bk').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var r = window.RB[+b.dataset.b], d = r[0].split('.');
    document.querySelectorAll('#bk button').forEach(function (x) { x.classList.toggle('on', x === b); });
    $('#bkR').innerHTML = '<b>' + r[1] + '</b><span>' + r[2] + ' / ' + r[3] + ' / ' + d[0] + '年' + (d[1] ? d[1] + '月' : '') + '</span>';
  });

  /* ===== 神代文字図鑑へ ===== */
  $('#toG').innerHTML = ['kusa:カ', 'awa:ミ', 'ana:ヨ', 'ahiru:モ', 'izumo:シ', 'tsushima:チ', 'toyo:メ', 'ryu:リ'].map(function (x) { x = x.split(':'); return J.svg(x[0], x[1]); }).join('');
})();
