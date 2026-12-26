/* 神代文字・龍体文字図鑑 — 石碑の拓本、見くらべ、一覧、組み立て、絵あて、名前の石碑 */
(function () {
  'use strict';
  var J = window.JD, M = window.JM, O = window.JO, Z = window.ZK, $ = function (s) { return document.querySelector(s); };
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var KAMI = '#F2EBDC', SUMI = '#1C1A1D';
  var GO = ['アイウエオ', 'カキクケコ', 'サシスセソ', 'タチツテト', 'ナニヌネノ', 'ハヒフヘホ', 'マミムメモ', 'ヤ ユ ヨ', 'ラリルレロ', 'ワヰヱヲン'];
  var HIFU = 'ヒフミヨイムナヤコトモチロラネシキルユヰツワヌソヲタハクメカウオエニサリヘテノマスアセヱホレケ'.split('');
  var OLD = 'ア イ ウ エ ヲ カ キ ク ケ コ サ シ ス セ ソ タ チ ツ テ ト ナ ニ ヌ ネ ノ ハ ヒ フ ヘ ホ マ ミ ム メ モ ヤ YI ユ YE ヨ ラ リ ル レ ロ ワ ヰ WU ヱ オ'.split(' ');
  var hira = function (k) { return k.replace(/[ァ-ン]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); }); };
  var esc = window.MZ.esc;

  // カードの絵: 「文字の種類:かな」
  Z.cards.forEach(function (c) {
    var m = /^(\w+):(.+)$/.exec(c[5]);
    if (!m || m[1] === 't') return;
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
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (v) { cv.addEventListener(v, function (e) { if (v === 'pointerup' && down && moved < 12) { var p = pos(e), l = hit(p[0], p[1]); if (l) glyph('ryu', l.k); else dab(p[0], p[1], 60, .7); } down = null; last = null; }); });
    $('#stAll').addEventListener('click', function () { cancelAnimationFrame(raf); run(true); });
    $('#stNew').addEventListener('click', function () { fresh(); say('', '紙の上をこすると、石にきざまれた文字が写ります'); });
    size(); fresh(); setTimeout(function () { run(false); }, calm ? 0 : 450);
    var w0 = cv.clientWidth, tm; window.addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(function () { if (Math.abs(cv.clientWidth - w0) < 40) return; w0 = cv.clientWidth; size(); fresh(); var c = calm; calm = true; run(false); calm = c; }, 250); });
    window.JD.slab = slab;
  })();

  /* ===== 一つのことばが、八つの文字に着がえる ===== */
  var words = ['やま', 'みず', 'かみ', 'そら', 'ひふみ', 'こころ', 'りゅう'], cur = '';
  function strip(sc, list, i) {
    var n = list.length, H = window.innerWidth <= 700 ? 165 : 270, step = Math.min(window.innerWidth <= 700 ? 78 : 112, (H - 6) / n), k = step / 100, y0 = (H - step * n) / 2;
    return '<span class="kk-s"><svg viewBox="-50 0 100 ' + H + '" preserveAspectRatio="xMidYMid meet" class="draw" style="--d:' + (i * .06).toFixed(2) + 's" aria-hidden="true">' + list.map(function (c, m) {
      var y = y0 + step * (m + .5);
      if (sc === 'now') return '<text x="0" y="' + (y + 29 * k).toFixed(1) + '" text-anchor="middle" style="font-size:' + (82 * k).toFixed(1) + 'px">' + hira(c) + '</text>';
      var g = J.sub(sc, c), b = J.has(sc, g) ? J.group(J.paths(sc, g), { anim: 1 }) : /<g class="mushi">.*?<\/g>/.exec(J.svg(sc, g))[0];
      return '<g transform="translate(0 ' + y.toFixed(1) + ') scale(' + (k * .96).toFixed(3) + ')">' + b + '</g>';
    }).join('') + '</svg></span>';
  }
  function kikae(w) {
    var r = J.kana(w, 5); if (!r.list.length) { $('#kkMsg').textContent = w ? 'ひらがなか、カタカナで入れてください。' : ''; return; }
    cur = w;
    $('#kk').innerHTML = '<div class="now">' + strip('now', r.list, 0) + '<b>いまのかな</b></div>' + O.map(function (s, i) { return '<button type="button" data-go="' + s + '" aria-label="' + M[s].n + 'で「' + esc(w) + '」。一覧を見る">' + strip(s, r.list, i + 1) + '<b>' + M[s].n.replace('(', '<wbr>(') + '</b><small>' + M[s].y + '</small></button>'; }).join('');
    var m = []; if (r.over) m.push('はじめの5文字だけを書いています。'); if (r.changed) m.push('濁点や小さい字は、神代文字にはないので、もとの大きさのにごらない音で書いています。'); if (r.list.indexOf('ン') >= 0) m.push('「ん」の字があるのは龍体文字だけなので、ほかは「む」で書いています。'); if (r.list.some(function (c) { return 'オヰヱ'.indexOf(c) >= 0; })) m.push('対馬の日文で欠けている字は、もとの紙が虫に食われて、読めなかったところです。');
    $('#kkMsg').textContent = m.join('');
    document.querySelectorAll('#kkChips .chip').forEach(function (b) { var on = b.textContent === w; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  $('#kkChips').innerHTML = words.map(function (w) { return '<button type="button" class="chip">' + w + '</button>'; }).join('');
  $('#kkChips').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (b) { $('#kkIn').value = ''; kikae(b.textContent); } });
  $('#kkIn').addEventListener('input', function (e) { if (e.isComposing) return; kikae(this.value.trim() || 'やま'); }); $('#kkIn').addEventListener('compositionend', function () { kikae(this.value.trim() || 'やま'); });
  $('#kk').addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) { tab(b.dataset.go); go('#list'); } });
  kikae('やま');
  var nar = window.innerWidth <= 700; window.addEventListener('resize', function () { var n = window.innerWidth <= 700; if (n !== nar) { nar = n; kikae(cur); } });
  function go(s) { $(s).scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); }

  /* ===== 龍体文字48音 ===== */
  $('#ryGrid').innerHTML = GO.map(function (r) { return r.split('').map(function (k) { return k === ' ' ? '<i aria-hidden="true"></i>' : '<button type="button" data-g="ryu:' + k + '"' + (window.JN[k] ? ' class="df"' : '') + ' aria-label="龍体文字の「' + hira(k) + '」">' + J.svg('ryu', k) + '<span>' + hira(k) + '</span></button>'; }).join(''); }).join('');
  $('#ryGrid').insertAdjacentHTML('afterend', '<p class="fine"><span style="color:var(--shu)">●</span> は、1975年の一覧と形や場所がちがう字です(見くらべてわかったものだけ)。くわしい画面に、ちがいを書いています。</p>');

  /* ===== 文字のくわしい画面 ===== */
  function glyph(sc, id) {
    var k = { YI: 'イ', YE: 'エ', WU: 'ウ' }[id] || id, d = $('#dlg'), all = GO.join('').replace(/ /g, ''), i = all.indexOf(k), m = M[sc], miss = !J.has(sc, id);
    var pr = all[(i + all.length - 1) % all.length], nx = all[(i + 1) % all.length], note = '';
    if (sc === 'ryu' && window.JN[k]) note = window.JN[k];
    if (sc === 'tsushima' && miss) note = 'この字は、もとの紙が虫に食われて読めなかった、と「疑字篇」に書かれています。';
    if (sc === 'ahiru' && k === 'オ') note = '1819年の本では、「お」と「を」に同じ形が使われています。'; if (sc === 'ahiru' && k === 'ア') note = '組み立ての表に「あ」のマスはなく、1819年の本には、このような形でのっています。';
    if (id === 'YI' || id === 'YE' || id === 'WU') note = 'ヤ行・ワ行の場所にある、もう一つの「' + hira(k) + '」です。';
    if ((sc === 'izumo' || sc === 'awa') && (k === 'オ' || k === 'ヲ')) note = '一覧では、「' + hira(k) + '」が' + (k === 'オ' ? 'ワ行' : 'ア行') + 'に入っています。江戸時代のなかばまで信じられていた、古いならびです。';
    if (k === 'ン' && miss) note = 'この文字に「ん」の字はありません。';
    $('#dlgBody').innerHTML = '<div class="gd"><div class="gd-b" id="gdB">' + J.svg(sc, id, { anim: 1, cls: 'draw' }) + '</div><div><p class="en">' + m.yl.replace('年', '').replace('〜', '–') + '</p><h2>' + hira(k) + '</h2><p><b>' + m.n + '</b>の「' + hira(k) + '」。<br>' + m.from + 'をもとに、描きおこしました。</p>' + (miss ? '' : '<button type="button" class="tool" id="gdRe">もう一度書く</button>') + '</div></div>' + (note ? '<p class="gd-n">' + note + '</p>' : '') + '<p class="gd-h">同じ「' + hira(k) + '」を、八つの文字で</p><div class="gd-r">' + O.map(function (s) { return '<button type="button" data-g="' + s + ':' + k + '"' + (s === sc ? ' class="on"' : '') + '>' + J.svg(s, k) + M[s].n.replace('(古体)', '') + '</button>'; }).join('') + '</div><div class="gd-f"><button type="button" class="tool" data-g="' + sc + ':' + pr + '">← ' + hira(pr) + '</button><button type="button" class="tool" data-g="' + sc + ':' + nx + '">' + hira(nx) + ' →</button></div>';
    if (!d.open) d.showModal(); d.scrollTop = 0;
    if ($('#gdRe')) $('#gdRe').addEventListener('click', function () { $('#gdB').innerHTML = J.svg(sc, id, { anim: 1, cls: 'draw' }); });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (b) { var p = b.dataset.g.split(':'); glyph(p[0], p[1]); } });

  /* ===== 八つの五十音表 ===== */
  $('#tabs').innerHTML = O.map(function (s) { return '<button type="button" role="tab" id="t-' + s + '" aria-controls="tpan" aria-selected="false" data-t="' + s + '">' + J.svg(s, 'ミ') + M[s].n + '</button>'; }).join('');
  function tab(s) {
    var m = M[s], ls = m.ord === 'ひふみ' ? HIFU : (s === 'izumo' || s === 'awa') ? OLD : s === 'toyo' ? OLD.map(function (k) { return k === 'ヲ' ? 'オ' : k === 'オ' ? 'ヲ' : k; }) : GO.join('').replace(/ /g, '').split('');
    document.querySelectorAll('#tabs button').forEach(function (b) { var on = b.dataset.t === s; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    var old = ls === OLD, n = ls.filter(function (k) { return J.has(s, k); }).length;
    $('#tpan').setAttribute('aria-labelledby', 't-' + s);
    $('#tpan').innerHTML = '<div class="tp-i"><h3>' + m.n + '</h3><p class="rd">' + m.r + '</p><p>' + m.look + '</p><dl><dt>世に出た年</dt><dd>' + m.yl + '。' + m.src + '</dd><dt>どこに伝わったとされるか</dt><dd>' + m.who + '</dd><dt>図のもと</dt><dd>' + m.from + '</dd></dl><button type="button" class="lk" data-z="' + s + '_c">くわしい解説</button></div><div class="tg"><p class="tg-cap">' + (m.ord === 'ひふみ' ? '「ひふみ よいむなや こともちろ…」と、神代文字によくある順にならべています。' : old ? '本のとおりのならびです。赤いところで、「お」と「を」が入れかわっています。' : '五十音の順にならべています。') + (n < ls.length ? '' + ls.length + '音のうち、読めるのは' + n + '字です。' : '') + '</p>' + ls.map(function (k) { var y = { YI: 'イ', YE: 'エ', WU: 'ウ' }[k] || k; return '<button type="button" data-g="' + s + ':' + k + '"' + (old && (k === 'オ' || k === 'ヲ') ? ' class="sw"' : '') + ' aria-label="' + m.n + 'の「' + hira(y) + '」">' + J.svg(s, k) + '<span>' + hira(y) + '</span></button>'; }).join('') + '</div>';
  }
  $('#tabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) tab(b.dataset.t); });
  $('#tabs').addEventListener('keydown', function (e) { var i = O.indexOf((e.target.dataset || {}).t), n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (i < 0 || !n) return; e.preventDefault(); var s = O[(i + n + O.length) % O.length]; tab(s); $('#t-' + s).focus(); });
  tab('izumo');

  /* ===== 阿比留文字の組み立て ===== */
  (function () {
    var CO = ['ク', 'ス', 'ツ', 'ヌ', 'フ', 'ム', 'ユ', 'ル', 'ウ'], CN = { 'ク': 'カ行', 'ス': 'サ行', 'ツ': 'タ行', 'ヌ': 'ナ行', 'フ': 'ハ行', 'ム': 'マ行', 'ユ': 'ヤ行', 'ル': 'ラ行', 'ウ': 'ワ行' }, VO = ['ア', 'イ', 'ウ', 'エ', 'オ'], c = 'ク', v = 'ア';
    var box = function (t, k, dx) { return '<svg class="gs" viewBox="-50 -50 100 100" aria-hidden="true"><g transform="translate(' + dx + ' 0)">' + J.group(J.part(t, k)) + '</g></svg>'; };
    var cb = function (k) { return box('cons', k, 23); }, vb = function (k) { return box('vow', k, { 'ア': -23, 'イ': -22, 'ウ': -23, 'エ': -18, 'オ': -23 }[k]); };
    function draw() {
      var k = J.P.rows[c]['アイウエオ'.indexOf(v)];
      $('#kmBig').innerHTML = '<svg class="gs draw" viewBox="-50 -50 100 100" aria-hidden="true">' + J.group(J.part('cons', c).concat(J.part('vow', v)), { anim: 1 }) + '</svg>';
      $('#kmTxt').innerHTML = '<b>' + hira(k) + '</b>' + CN[c] + 'の部品 + 「' + hira(v) + '」の部品';
      document.querySelectorAll('#kmC button').forEach(function (b) { var on = b.dataset.k === c; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      document.querySelectorAll('#kmV button').forEach(function (b) { var on = b.dataset.k === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    }
    $('#kmC').innerHTML = CO.map(function (k) { return '<button type="button" data-k="' + k + '">' + cb(k) + '<span>' + CN[k] + '</span></button>'; }).join('');
    $('#kmV').innerHTML = VO.map(function (k) { return '<button type="button" data-k="' + k + '">' + vb(k) + '<span>' + hira(k) + '</span></button>'; }).join('');
    $('#kmC').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { c = b.dataset.k; draw(); } });
    $('#kmV').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { v = b.dataset.k; draw(); } });
    $('#kmHan').innerHTML = [['カ行 k', 'c', 'ク', 'ㄱ'], ['サ行 s', 'c', 'ス', 'ㅅ'], ['タ行 t', 'c', 'ツ', 'ㄷ'], ['ナ行 n', 'c', 'ヌ', 'ㄴ'], ['ハ行 h', 'c', 'フ', 'ㅎ'], ['マ行 m', 'c', 'ム', 'ㅁ'], ['ラ行 r', 'c', 'ル', 'ㄹ', 1], ['「あ」', 'v', 'ア', 'ㅏ'], ['「い」', 'v', 'イ', 'ㅣ'], ['「う」', 'v', 'ウ', 'ㅜ'], ['「お」', 'v', 'オ', 'ㅗ']].map(function (r) { return '<tr' + (r[4] ? ' class="no"' : '') + '><td>' + r[0] + '</td><td>' + (r[1] === 'c' ? cb : vb)(r[2]) + '</td><td lang="ko">' + r[3] + '</td></tr>'; }).join('');
    draw();
  })();

  /* ===== 豊国文字の絵あて ===== */
  (function () {
    var Q = window.JQ, i = 0, ok = 0, sh = function (a) { a = a.slice(); for (var n = a.length - 1; n > 0; n--) { var r = Math.floor(Math.random() * (n + 1)), t = a[n]; a[n] = a[r]; a[r] = t; } return a; };
    function show() {
      var q = Q[i]; $('#qzArt').innerHTML = J.svg('toyo', q[0], { anim: 1, cls: 'draw', label: '豊国文字の絵' });
      $('#qzN').textContent = (i + 1) + ' / ' + Q.length + '問め'; $('#qzA').innerHTML = ''; $('#qzNext').hidden = true;
      $('#qzO').innerHTML = sh([q[1]].concat(q[2])).map(function (a) { return '<button type="button">' + a + '</button>'; }).join('');
    }
    $('#qzO').addEventListener('click', function (e) {
      var b = e.target.closest('button'), q = Q[i]; if (!b || b.disabled) return; var hit = b.textContent === q[1]; if (hit) ok++;
      document.querySelectorAll('#qzO button').forEach(function (x) { x.disabled = true; if (x.textContent === q[1]) x.classList.add('ok'); else if (x === b) x.classList.add('ng'); });
      $('#qzA').innerHTML = '<b>' + (hit ? '正解!' : '答えは「' + q[1] + '」') + '</b> 「' + hira(q[0]) + '」と読みます。' + q[3];
      $('#qzNext').hidden = false; $('#qzNext').textContent = i === Q.length - 1 ? '結果を見る' : 'つぎの絵';
    });
    $('#qzNext').addEventListener('click', function () {
      if (i < Q.length - 1) { i++; show(); return; }
      if ($('#qzO').children.length) { $('#qzN').textContent = '結果'; $('#qzO').innerHTML = ''; $('#qzA').innerHTML = '<b>' + Q.length + '問中 ' + ok + '問 正解</b><br>豊国文字の古体は、日本語の一音に、その音ではじまるものの絵をあてたものが多いとされます。'; this.textContent = 'もう一度'; i = Q.length - 1; } else { i = 0; ok = 0; Q = sh(Q); show(); }
    });
    show();
  })();

  /* ===== なぜ ===== */
  $('#bars').innerHTML = '<div>奈良時代の日本語<i style="width:100%">60</i></div><div>神代文字の多く<i style="width:' + (47 / 60 * 100).toFixed(1) + '%">47</i></div>';
  (function () {
    var row = function (n, ks) { return '<div class="wo-r"><b>' + n + '</b>' + ks.split('').map(function (k) { return '<span' + ('オヲ'.indexOf(k) >= 0 ? ' class="sw"' : '') + '>' + J.svg('izumo', n === 'ワ行' && k === 'ウ' ? 'WU' : k) + hira(k) + '</span>'; }).join('') + '</div>'; };
    $('#wo').innerHTML = '<p class="wo-h">出雲石窟文字の一覧</p>' + row('ア行', 'アイウエヲ') + row('ワ行', 'ワヰウヱオ');
  })();

  /* ===== 世に出た年 ===== */
  (function () {
    var X = function (y) { return 150 + (y - 1762) / (2030 - 1762) * 910; }, o = '<svg viewBox="0 0 1080 420" role="img" aria-label="神代文字が世に出た年をならべた図。1778年から1975年まで">', by = 318, T = 50, lab = function (x, left) { return ' x="' + (left ? x - 33 : x + 33) + '"' + (left ? ' text-anchor="end"' : ''); };
    o += '<path d="M8 ' + by + 'H1068" stroke="#1C1A1D" stroke-width="3"/>'; [1800, 1850, 1900, 1950, 2000].forEach(function (y) { o += '<path d="M' + X(y) + ' ' + (by - 5) + 'v10" stroke="#1C1A1D" stroke-width="2"/><text class="wn-e" x="' + X(y) + '" y="' + (by + 24) + '" text-anchor="middle">' + y + '</text>'; });
    var g = [['kusa', 1778, -42, 2], ['awa', 1779, -42, 1], ['ana', 1804, 0, 3], ['ahiru', 1819, 62, 2], ['izumo', 1819, 62, 1], ['tsushima', 1819, 62, 0], ['toyo', 1837, 176, 0], ['ryu', 1975, 0, 0]];
    g.forEach(function (q) {
      var m = M[q[0]], x0 = X(q[1]), x = x0 + q[2], t = by - 24 - T - q[3] * 72;
      o += '<g class="wn-g" tabindex="0" role="button" data-z="' + q[0] + '_c" aria-label="' + m.n + '、' + m.yl + '"><path d="M' + x0 + ' ' + by + (q[0] === 'toyo' ? 'V' + (by - 12) + 'H' + x + 'V' + (t + T) : 'V' + (t + T / 2) + 'H' + x) + '" fill="none" stroke="#1C1A1D" stroke-width="1.5"/><circle cx="' + x0 + '" cy="' + by + '" r="6" fill="#C6361F"/><rect x="' + (x - T / 2) + '" y="' + t + '" width="' + T + '" height="' + T + '" rx="3"/><g transform="translate(' + x + ' ' + (t + T / 2) + ') scale(.41)">' + J.group(J.paths(q[0], 'ヒ')) + '</g><text class="wn-t"' + lab(x, q[2] < 0) + ' y="' + (t + 20) + '">' + m.n.replace('(古体)', '') + '</text><text class="wn-y"' + lab(x, q[2] < 0) + ' y="' + (t + 41) + '">' + q[1] + '</text></g>';
    });
    [['カ', 'カタカムナ文字', '1960年代', 1967, 1, 'katakamuna', -30], ['ヲ', 'ヲシテ', '1770年代', 1772, 0, 'woshite', -22]].forEach(function (q) { var x = X(q[3]) + q[6], t = by - 24 - T - q[4] * 72; o += '<g class="wn-g h" tabindex="0" role="button" data-z="' + q[5] + '" aria-label="' + q[1] + '、' + q[2] + '"><path d="M' + X(q[3]) + ' ' + by + 'V' + (t + T) + '" stroke="#8d7a5a" stroke-width="1.4" stroke-dasharray="4 4"/><rect x="' + (x - T / 2) + '" y="' + t + '" width="' + T + '" height="' + T + '" rx="3"/><text class="big" x="' + x + '" y="' + (t + 33) + '" text-anchor="middle">' + q[0] + '</text><text class="wn-t"' + lab(x, q[5] === 'woshite') + ' y="' + (t + 20) + '">' + q[1] + '</text><text class="wn-e"' + lab(x, q[5] === 'woshite') + ' y="' + (t + 40) + '">' + q[2] + '</text></g>'; });
    [[1776, '宣長が「お・を」を正す', 'start', 0], [1850, '伴信友が退ける', 'middle', 0], [1936, '狩野亨吉の批判', 'end', 0], [1953, '山田孝雄の論文', 'middle', 1], [2018, '龍体文字のブーム', 'end', 0]].forEach(function (q) { var x = X(q[0]), y = by + 58 + q[3] * 34; o += '<path d="M' + x + ' ' + (by + (q[0] === 1850 || q[0] === 1953 ? 30 : 4)) + 'V' + (y - 16) + '" stroke="#a89a80" stroke-width="1.4"/><text class="wn-e" x="' + (q[2] === 'end' ? x + (q[0] === 1936 ? 34 : 40) : x - (q[2] === 'start' ? 2 : 0)) + '" y="' + y + '" text-anchor="' + q[2] + '">' + q[0] + '年 ' + q[1] + '</text>'; });
    o += '</svg>';
    var L = [[1776, '', '宣長が「お」と「を」を正す'], [1778, 'kusa'], [1779, 'awa'], [1804, 'ana'], [1819, 'ahiru'], [1819, 'izumo'], [1819, 'tsushima'], [1837, 'toyo'], [1850, '', '伴信友が、神代文字を退ける'], [1936, '', '狩野亨吉の批判'], [1953, '', '山田孝雄の論文で、議論がほぼ終わる'], [1975, 'ryu'], [2018, '', '龍体文字のブームがはじまる']];
    $('#wn').innerHTML = '<div class="wn-pc">' + o + '</div><ol class="wn-sp">' + L.map(function (q, i) { var same = i && L[i - 1][0] === q[0]; return '<li' + (q[1] ? '' : ' class="ev"') + '>' + (same ? '' : '<em>' + q[0] + '</em>') + (q[1] ? '<button type="button" data-z="' + q[1] + '_c">' + J.svg(q[1], 'ヒ') + M[q[1]].n + '</button>' : q[2]) + '</li>'; }).join('') + '</ol>';
  })();

  /* ===== 場所 ===== */
  $('#pl').innerHTML = [
    ['ahiru', 'アカギ', '三夜沢赤城神社の「神代文字の碑」', '群馬県前橋市', '参道ぞいに立つ、1870年(明治3年)の碑です。上の一行が阿比留文字できざまれ、平田篤胤のあとをついだ鐵胤と、その子の延胤が文をつくりました。', '前橋市指定重要文化財'],
    ['ahiru', 'クナト', '本村の神代文字碑', '長野県安曇野市豊科', '文政年間(1818〜1830年)の、道の神さまの石碑です。ヤチマタヒコ、ヤチマタヒメ、クナトの三柱の名が、阿比留文字でならびます。1961年に読みとかれました。', '安曇野市有形文化財・南豊科駅の近く'],
    ['ahiru', 'ナマツ', '岩津の「なまず」の歌碑', '徳島県阿波市', '吉野川の岸、大きな常夜灯の下にあります。国学者の岩雲花香が1862年によんだ歌で、ふだんは静かに隠れ、いざというとき動くなまずに、自分の志をたくしたとされます。', '徳島県立博物館の館報で紹介'],
    ['awa', 'クヱラ', '唐桑の御崎神社の石碑', '宮城県気仙沼市', '阿波文字で「クヱラツカ」ときざまれていると、明治の『日本古代文字考』にのっています。白いくじらの伝説にちなむ「鯨塚」とみられます。', 'いまの状態は確かめられていません'],
    ['kusa', 'アキル', '阿伎留神社と琴平社の版木', '東京都あきる野市', '神代文字の歌をほった版木が伝わるとされます。社に古くあったという板は、1830年の火事で失われたといいます。', 'ふだん見られるかは確かめられていません'],
    ['ryu', 'ウマシ', '浮嶋神社の御守り', '愛媛県東温市', 'ウマシアシカビヒコヂを主祭神とする神社です。2022年から、龍体文字の御守りがつくられています。', '数量限定・予約制のことがあります'],
    ['toyo', 'ミオハ', '安閑神社の「神代文字の石」', '滋賀県高島市', 'うずや線がきざまれた、まだだれも読めていない石です。一覧にある神代文字とは別のもので、もとは橋に使われていたと伝わります。', '境内で見られます'],
    ['kusa', 'ヒフミ', '『神字日文伝』の原本', 'おうちのパソコンやスマホ', '国立国会図書館デジタルコレクションで、1819年の本を、全ページ無料で見られます。この図鑑のもとになった本です。', '「神字日文伝」でさがす']
  ].map(function (p) { return '<article><div class="pl-s" aria-hidden="true">' + J.kana(p[1]).list.map(function (k) { return J.svg(p[0], k); }).join('') + '</div><div><h3>' + p[2] + '</h3><p class="wh">' + p[3] + '</p><p>' + p[4] + '</p><p class="kd">' + p[5] + '</p></div></article>'; }).join('');

  /* ===== 名前の石碑 ===== */
  (function () {
    var cv = $('#mkCv'), sc = 'ryu', ink = 'sumi', INK = { sumi: ['#1C1A1D', '#C6361F'], shu: ['#A92A18', '#1C1A1D'], roku: ['#1F5246', '#C6361F'] };
    $('#mkSc').innerHTML = ['ryu'].concat(O.filter(function (s) { return s !== 'ryu'; })).map(function (s) { return '<button type="button" class="chip' + (s === sc ? ' on' : '') + '" data-v="' + s + '" aria-pressed="' + (s === sc) + '">' + M[s].n.replace('(古体)', '') + '</button>'; }).join('');
    function draw() {
      var r = J.kana($('#mkIn').value, 10), L = r.list.map(function (k) { return J.sub(sc, k); }), W = 900, H = 1200, g = cv.getContext('2d'); cv.width = W; cv.height = H;
      var s = 7; function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
      g.fillStyle = '#F4EEDF'; g.fillRect(0, 0, W, H); var q, x, y;
      for (q = 0; q < 700; q++) { g.strokeStyle = 'rgba(150,120,70,' + (.05 + rnd() * .1).toFixed(2) + ')'; g.lineWidth = 1; x = rnd() * W; y = rnd() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 34 - 17, y + rnd() * 34 - 17); g.stroke(); }
      g.save(); g.translate(70, 60); g.scale(760 / 600, 960 / 640); window.JD.slab(g); g.restore(); g.fillStyle = INK[ink][0]; g.fill(); g.save(); g.clip();
      for (q = 0; q < 30; q++) { x = rnd() * W; y = rnd() * H; var R = 90 + rnd() * 200, gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, rnd() > .5 ? 'rgba(242,235,220,.09)' : 'rgba(0,0,0,.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
      g.fillStyle = KAMI; for (q = 0; q < 9000; q++) { var b = rnd(); g.globalAlpha = b * b * .55; g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2, 1 + rnd() * 1.6); } g.globalAlpha = 1;
      var n = L.length, col = n > 5 ? 2 : 1, per = Math.ceil(n / col), cell = Math.min(col === 2 ? 300 : 430, 800 / Math.max(per, 1)), miss = false;
      g.strokeStyle = '#F4EDDD'; g.lineCap = g.lineJoin = 'round';
      L.forEach(function (k, i) { var c = Math.floor(i / per), w = i % per; x = 450 + (col === 2 ? (c ? -1 : 1) * cell * .56 : 0); y = 540 - (per - 1) * cell / 2 + w * cell; if (!J.has(sc, k)) { miss = true; g.fillStyle = 'rgba(244,237,221,.3)'; g.beginPath(); g.ellipse(x, y, cell * .22, cell * .28, .3, 0, 7); g.fill(); return; } g.save(); g.translate(x, y); var z = cell / 100 * .94; g.scale(z, z); g.lineWidth = sc === 'ryu' ? 5.6 : 7; J.paths(sc, k).forEach(function (p) { g.stroke(new Path2D(p)); }); g.restore(); });
      g.fillStyle = INK[ink][0]; for (q = 0; q < 4200; q++) { g.globalAlpha = rnd() * .5; g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2.2, 1 + rnd() * 1.8); } g.globalAlpha = 1; g.restore();
      g.fillStyle = '#2A2321'; g.textAlign = 'left'; g.font = '800 40px "Kaisei Tokumin","Zen Kaku Gothic New",serif'; g.fillText(r.list.length ? hira(r.list.join('')) : '', 84, 1108); g.font = '500 25px "Kaisei Tokumin","Zen Kaku Gothic New",serif'; g.fillText(M[sc].n + 'で書く  ·  Myon 神代文字・龍体文字図鑑', 84, 1150);
      g.save(); g.translate(782, 1106); g.rotate(-.04); g.fillStyle = INK[ink][1]; g.fillRect(-40, -40, 80, 80); g.strokeStyle = KAMI; g.lineWidth = 8; g.scale(.66, .66); (J.paths(sc, 'ミ')).forEach(function (p) { g.stroke(new Path2D(p)); }); g.restore();
      var m = []; if (!r.list.length) m.push('ひらがなか、カタカナで入れてください。'); if (r.drop.length) m.push('「' + r.drop.slice(0, 5).join('') + '」は書けないので、とばしています。'); if (r.over) m.push('はじめの10文字だけを書いています。'); if (r.changed) m.push('濁点・小さい字・「ー」は、神代文字にはありません。'); if (r.list.indexOf('ン') >= 0 && sc !== 'ryu') m.push('「ん」は「む」で書いています。'); if (miss) m.push('かすれているのは、もとの本で虫に食われていた字です。');
      $('#mkMsg').textContent = m.join(''); cv.setAttribute('aria-label', '「' + hira(r.list.join('')) + '」を' + M[sc].n + 'できざんだ石碑の拓本'); $('#mkSave').disabled = !r.list.length;
    }
    function pick(id, f) { $(id).addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; this.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); f(b.dataset.v); draw(); }); }
    pick('#mkSc', function (v) { sc = v; }); pick('#mkInk', function (v) { ink = v; });
    $('#mkIn').addEventListener('input', draw);
    $('#mkSave').addEventListener('click', function () { cv.toBlob(function (b) { var u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'jindai-moji.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }, 'image/png'); });
    draw(); if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('800 40px "Kaisei Tokumin"', 'みゅおん'), document.fonts.load('500 25px "Kaisei Tokumin"', '神代文字')]).then(draw).catch(function () { });
  })();
})();
