/* ホツマツタヱ図鑑だけで使う部品: 布を織る(ヒーロー・章の帯・名前)・文字の組み立て・アワの歌・40アヤ・后の輪・まわり歌・フトマニ図 */
(function () {
  'use strict';
  var G = window.WG, H = window.HZ, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  if (!G || !H) return;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, N = G.N;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var VN = ['丸', '門の形', '三角', '折れまがる線', '四角'], EL = [['ウツホ', '空'], ['カゼ', '風'], ['ホ', '火'], ['ミツ', '水'], ['ハニ', '土']];
  var CN = { 'ア': '点', 'カ': 'たて線', 'ハ': '2本のたて線', 'ナ': '十字', 'マ': '下へのびるT字', 'タ': 'Y字', 'ラ': 'さかさのY字', 'サ': 'よこ線', 'ヤ': '上へのびるT字' };
  function onSee(el, fn, th) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { fn(true); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { fn(e.isIntersecting); }); }, { threshold: th || .2 }).observe(el);
  }

  /* ---------- 織る: 目の色の番号 → 糸 ---------- */
  // 番号: 0 地 / 1〜5 母音の色 / 6 墨 / 7 耳(ふち)
  var PAL = {
    kinu: ['#F4EAD4', '#2F86B5', '#43844D', '#D3402A', '#2C4A8C', '#B97A12', '#2A2321', '#A8362A'],
    chi: ['#EADBB8', '#2B7BA8', '#3B7945', '#C93A25', '#2C4A8C', '#A66B0C', '#2A2321', '#1D453A'],
    hito: ['#F1DCCF', '#2F86B5', '#43844D', '#C93A25', '#2C4A8C', '#AC6E0E', '#2A2321', '#2C4A8C'],
    matsu: ['#1D453A', '#86C5E6', '#9BD29B', '#FF8468', '#A9BDF2', '#F2BE4B', '#F4EAD4', '#F2BE4B'],
    akane: ['#9E3024', '#A9DAF2', '#BFE5B4', '#FFC2AC', '#C9D3FA', '#F8CF62', '#FFF3DC', '#F8CF62']
  };
  // s = 糸の太さ(画素)。地はたて糸とよこ糸が交互、模様はよこ糸が長く浮く
  function stitch(x, X, Y, s, c, r, v, pal) {
    x.fillStyle = pal[v]; x.fillRect(X, Y, s, s);
    var e = Math.max(1, Math.round(s * .2)), weft = v ? true : (c + r) % 2 === 0;
    x.fillStyle = v ? 'rgba(255,255,255,.26)' : 'rgba(255,255,255,.34)';
    if (weft) x.fillRect(X, Y, s, e); else x.fillRect(X, Y, e, s);
    x.fillStyle = v ? 'rgba(0,0,0,.2)' : 'rgba(80,50,10,.13)';
    if (weft) x.fillRect(X, Y + s - e, s, e); else x.fillRect(X + s - e, Y, e, s);
  }
  function paint(cv, rows, s, pal, from, to) {
    var x = cv.getContext('2d');
    for (var r = from || 0; r < (to == null ? rows.length : to); r++) for (var c = 0; c < rows[r].length; c++) stitch(x, c * s, r * s, s, c, r, rows[r][c], pal);
  }
  function blank(w, h) { var o = []; for (var i = 0; i < h; i++) o.push(new Uint8Array(w)); return o; }
  function stamp(rows, k, X, Y, f) {
    var m = G.cells(k), col = G.vi(k) + 1; f = f || 1;
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) { var v = m[r * N + c]; if (!v) continue; for (var a = 0; a < f; a++) for (var b = 0; b < f; b++) { var R = rows[Y + r * f + a]; if (R && X + c * f + b >= 0 && X + c * f + b < R.length) R[X + c * f + b] = v === 1 ? col : 6; } }
  }
  // 章のさかいの、ななめの綾織り
  function twill(w, col, n) { var o = blank(w, n || 4); for (var r = 0; r < o.length; r++) for (var c = 0; c < w; c++) if ((c + r) % 4 < 2) o[r][c] = col; return o; }
  function ears(rows) { rows.forEach(function (R) { R[0] = R[R.length - 1] = 7; if ((rows.indexOf(R)) % 2) { R[1] = R[R.length - 2] = 7; } }); return rows; }
  // 題名を、perLine 字ずつの帯にする
  function band(kana, perLine, w) {
    var L = perLine >= 12 ? [kana] : [kana.slice(0, 5), kana.slice(5)], o = [];
    L.forEach(function (l) { var b = blank(w, N + 2), x0 = Math.round((w - l.length * 16 + 1) / 2); l.forEach(function (k, i) { stamp(b, k, x0 + i * 16, 1); }); o = o.concat(b); });
    return o;
  }
  var kanaOf = function (a) { return Array.from(a[0] + a[1]); }, roll = function (i) { return i < 16 ? 0 : i < 28 ? 1 : 2; }, RP = ['kinu', 'chi', 'hito'];
  function strip(cv, i) {
    var w = 12 * 16 + 9, rows = ears(blank(w, 1).concat(band(kanaOf(H.AYA[i]), 12, w), blank(w, 1))), s = 3;
    cv.width = w * s; cv.height = rows.length * s; paint(cv, rows, s, PAL[RP[roll(i)]]);
  }

  /* ---------- ヒーローの織り機 ---------- */
  function loom() {
    var box = $('#hzLoom'), cv = $('canvas', box); if (!cv || !cv.getContext) return;
    var x = cv.getContext('2d'), d = Math.min(2, window.devicePixelRatio || 1), W, Hh, s, w, x0, fell, rows, own, n = 0, t0 = 0, raf = 0, see = false, cur = -1, RT = 115;
    function build() {
      var r = box.getBoundingClientRect(); W = Math.round(r.width * d); Hh = Math.round(r.height * d);
      if (!W || !Hh) return;
      cv.width = W; cv.height = Hh;
      var per = r.width > 480 ? 12 : 7; w = per * 16 + 7; s = Math.max(2, Math.floor((W - 28 * d) / w)); w = Math.floor((W - 28 * d) / s); if ((w - per * 16) % 2 === 0) w--; x0 = Math.round((W - w * s) / 2); fell = Math.round((Hh - 176 * d) / s) * s;
      rows = []; own = [];
      H.AYA.forEach(function (a, i) { var b = ears(twill(w, i % 5 + 1).concat(blank(w, 1), band(kanaOf(a), per, w), blank(w, 1))); var mg = (w - per * 16 + 1) / 2 - 3; if (mg > 7) for (var q = 6; q < b.length - 1; q++) for (var c = 4; c < mg; c++) if ((Math.abs((q - 6) % 8 - 4) + c) % 4 === 0) b[q][c] = b[q][w - 1 - c] = i % 5 + 1; b.forEach(function (R) { rows.push(R); own.push(i); }); });
      if (!n) n = Math.ceil(fell / s) + 6;
      full();
    }
    var row = function (i) { return rows[((i % rows.length) + rows.length) % rows.length]; }, who = function (i) { return own[((i % own.length) + own.length) % own.length]; };
    function line(i, Y) { var R = row(i), p = PAL[RP[roll(who(i))]]; for (var c = 0; c < w; c++) stitch(x, x0 + c * s, Y, s, c, i, R[c], p); }
    function full() { x.clearRect(0, 0, W, Hh); for (var k = 1; k * s <= fell + s; k++) line(n - k, fell - k * s); under(0, 0); tag(); }
    function under(p, dir) {
      // まだ織られていない、たて糸・おさ・杼(ひ)
      x.fillStyle = '#2A5C4D'; x.fillRect(0, fell, W, Hh - fell);
      for (var c = 0; c < w; c += 2) { x.fillStyle = c % 8 ? '#D9CCAE' : '#F4EAD4'; x.fillRect(x0 + c * s, fell, Math.max(1, Math.round(s * .5)), Hh - fell); }
      var y = fell + 34 * d, X = dir ? x0 + w * s * (1 - p) : x0 + w * s * p, L = 46 * d;
      x.fillStyle = '#2A2321'; x.fillRect(x0 - 10 * d, y + 26 * d, w * s + 20 * d, 13 * d); x.fillStyle = '#C98A3A'; x.fillRect(x0 - 8 * d, y + 28 * d, w * s + 16 * d, 9 * d);
      x.strokeStyle = '#D3402A'; x.lineWidth = 2 * d; x.beginPath(); x.moveTo(dir ? x0 + w * s : x0, fell); x.quadraticCurveTo((X + (dir ? x0 + w * s : x0)) / 2, fell + 4 * d, X, y); x.stroke();
      x.beginPath(); x.moveTo(X - L, y); x.quadraticCurveTo(X, y - 15 * d, X + L, y); x.quadraticCurveTo(X, y + 15 * d, X - L, y); x.fillStyle = '#F2BE4B'; x.fill(); x.lineWidth = 3 * d; x.strokeStyle = '#2A2321'; x.stroke();
      x.fillStyle = '#D3402A'; x.fillRect(X - 13 * d, y - 3 * d, 26 * d, 6 * d);
    }
    function tag() { var a = who(n - 1); if (a === cur) return; cur = a; $('#hzNo').textContent = a + 1; $('#hzTi').textContent = H.AYA[a][2]; $('#hzKa').textContent = H.AYA[a][0] + ' ' + H.AYA[a][1]; }
    function step(t) {
      raf = 0; if (!see || document.hidden) return;
      if (!t0) t0 = t;
      var p = (t - t0) / RT;
      if (p >= 1) { t0 = t; p = 0; x.drawImage(cv, x0, s, w * s, fell - s, x0, 0, w * s, fell - s); line(n, fell - s); n++; tag(); }
      under(p, n % 2); raf = requestAnimationFrame(step);
    }
    var go = function () { if (!raf && see && !calm) { t0 = 0; raf = requestAnimationFrame(step); } };
    build(); onSee(box, function (v) { see = v; go(); }, .1); document.addEventListener('visibilitychange', go);
    var tm; window.addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(function () { var r = box.getBoundingClientRect(); if (Math.round(r.width * d) !== W || Math.round(r.height * d) !== Hh) build(); }, 160); });
    box.addEventListener('click', function (e) {
      if (e.target.closest('.hh-tag')) { openAya(who(n - 1)); return; }
      var r = cv.getBoundingClientRect(), Y = (e.clientY - r.top) * d; if (Y < fell) openAya(who(n - 1 - Math.floor((fell - Y) / s)));
    });
  }

  /* ---------- 文字の組み立て ---------- */
  var sel = 'ホ', wv = 0;
  function matrix() {
    var t = $('#hzMx'); if (!t) return;
    var fr = function (i) { return '<svg class="wg v' + i + '" viewBox="-46 -46 92 92" aria-hidden="true"><path class="wf" d="' + G.FR[G.V[i]] + '"/></svg>'; };
    var ln = function (r) { return r === 'ア' ? '<svg class="wg" viewBox="-46 -46 92 92" aria-hidden="true"><circle class="wd" r="6"/></svg>' : G.LN[r] ? '<svg class="wg" viewBox="-46 -46 92 92" aria-hidden="true"><path class="wl" d="' + (r === 'マ' ? 'M-30 -14H30M0 -14V34' : r === 'ヤ' ? 'M-30 14H30M0 -34V14' : G.LN[r][0]) + '"/></svg>' : ''; };
    t.innerHTML = '<thead><tr><th scope="col"><span class="vh">行</span></th>' + Array.from(G.V).map(function (v, i) { return '<th scope="col">' + fr(i) + '<small>' + v + '段</small></th>'; }).join('') + '</tr></thead><tbody>' +
      G.ROWS.map(function (r) { return '<tr><th scope="row">' + ln(r[0]) + '<small>' + r[0] + '行</small></th>' + Array.from(r[1]).map(function (k, i) { return k === ' ' ? '<td></td>' : '<td data-r="' + r[0] + '" data-c="' + i + '"><button type="button" data-g="' + k + '" aria-pressed="false" aria-label="' + k + ' のヲシテ">' + G.svg(k) + '<b>' + k + '</b></button></td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
    t.addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (b) pick(b.dataset.g, true); });
    pick(sel, false);
  }
  function pick(k, move) {
    sel = k; var I = G.INFO[k], g = G.DEF[k], v = G.vi(k), odd = I.row === 'ワ';
    $$('#hzMx [data-g]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.g === k); });
    $$('#hzMx td[data-r]').forEach(function (d) { d.classList.toggle('hl', !odd && (d.dataset.r === I.row || +d.dataset.c === v)); });
    var one = function (o) { return G.svg(o); }, h = '';
    if (!odd && k !== 'ル') h = '<div class="hst-eq"><span>' + one({ v: G.V[v], f: G.FR[G.V[v]], l: '', d: [] }) + G.V[v] + 'の' + 'わく</span><i>+</i><span>' + one({ v: G.V[v], f: '', l: I.row === 'ア' ? '' : g.l, d: I.row === 'ア' ? g.d : [] }) + I.row + '行の線</span><i>=</i><span>' + one(k) + k + '</span></div>';
    var hira = String.fromCharCode(k.charCodeAt(0) - 96);
    $('#hzSt').innerHTML = h + '<h3>' + k + '<small>' + hira + '</small></h3><p>' + (odd ? '「ワ・ン・ヲ」だけの、特別な形です。' : k === 'ル' ? '<b>さかさのY字</b>のまわりに、<b>三つの点</b>。' : '<b>' + VN[v] + '</b>のわくに、<b>' + CN[I.row] + '</b>を合わせた形。') + (G.NOTE[k] ? G.NOTE[k] : '') + '</p>' +
      (G.ALT[k] ? '<div class="two"><span>' + one(k) + 'この図鑑の形</span><span>' + G.svg(G.ALT[k][0]) + G.ALT[k][1] + '</span></div>' : '');
    var cv = $('#hzStC'), q = 23, s = 20, rows = blank(q, q); for (var c = 0; c < q; c++) { if (c % 4 < 2) rows[0][c] = rows[q - 1][c] = v + 1; if ((c + 1) % 4 < 2) rows[1][c] = rows[q - 2][c] = v + 1; }
    stamp(rows, k, 4, 4); cv.width = cv.height = q * s;
    cancelAnimationFrame(wv); var x = cv.getContext('2d'), r = 0, P = PAL.kinu;
    if (!move || calm) { paint(cv, rows, s, P); return; }
    x.fillStyle = '#E3D4B4'; x.fillRect(0, 0, q * s, q * s); for (c = 0; c < q; c++) { x.fillStyle = '#CDBB95'; x.fillRect(c * s + s * .4, 0, s * .2, q * s); }
    (function f() { paint(cv, rows, s, P, r, r + 1); if (++r < q) wv = requestAnimationFrame(f); })();
  }

  /* ---------- アワの歌 ---------- */
  var AWA = ['アカハナマ', 'イキヒニミウク', 'フヌムエケ', 'ヘネメオコホノ', 'モトロソヨ', 'ヲテレセヱツル', 'スユンチリ', 'シヰタラサヤワ'];
  function awa() {
    var b = $('#hzAwa'); if (!b) return; var n = 0, at = -1, tm = 0;
    b.innerHTML = AWA.map(function (l, j) { return (j === 4 ? '<div class="aw-m"></div>' : '') + '<div class="aw-r">' + Array.from(l).map(function (k) { return '<button type="button" class="v' + G.vi(k) + '" data-i="' + (n++) + '" aria-label="' + k + '">' + G.svg(k) + '<b>' + k + '</b></button>'; }).join('') + '</div>'; }).join('');
    var B = $$('button', b), go = $('#hzAwaGo'), msg = $('#hzAwaMsg'), idle = msg.innerHTML;
    function show() { B.forEach(function (x, j) { x.classList.toggle('on', j === at); x.classList.toggle('past', j < at); }); if (at >= 0) { var k = B[at].getAttribute('aria-label'); msg.innerHTML = '<b>' + (at + 1) + '音め「' + k + '」</b> ' + G.V[G.vi(k)] + '段・' + (at < 24 ? 'イサナギが歌う前半' : 'イサナミが歌う後半'); } }
    function stop() { clearInterval(tm); tm = 0; go.textContent = '歌の順にたどる'; }
    go.addEventListener('click', function () { if (tm) { stop(); return; } if (at >= 47) at = -1; go.textContent = '止める'; var f = function () { at++; if (at > 47) { at = -1; show(); msg.innerHTML = idle; stop(); return; } show(); }; f(); tm = setInterval(f, 430); });
    b.addEventListener('click', function (e) { var x = e.target.closest('[data-i]'); if (!x) return; stop(); at = +x.dataset.i; show(); });
    var P = [['ア', 5], ['イ', 5], ['ウ', 5], ['エ', 5], ['オ', 10], ['エ', 4], ['ウ', 5], ['イ', 4], ['ア', 5]], y = [126, 100, 74, 48, 22, 48, 74, 100, 126];
    $('#hzAwaW').innerHTML = '<path d="' + P.map(function (p, i) { return (i ? 'L' : 'M') + (18 + i * 33) + ' ' + y[i]; }).join('') + '"/>' + P.map(function (p, i) { return '<g class="v' + G.V.indexOf(p[0]) + '"><circle cx="' + (18 + i * 33) + '" cy="' + y[i] + '" r="' + (9 + p[1] * .75) + '"/><text x="' + (18 + i * 33) + '" y="' + (y[i] + 4.4) + '">' + p[0] + '</text></g>'; }).join('');
  }

  /* ---------- 40アヤ ---------- */
  var RN = [['天の巻', '1〜16アヤ・神々の世', 0, 16], ['地の巻', '17〜28アヤ・国づくり', 16, 28], ['人の巻', '29〜40アヤ・天皇の世', 28, 40]];
  function ayas() {
    var r = $('#hzRoll'), g = $('#hzAya'); if (!r) return;
    r.innerHTML = RN.map(function (x, i) { return '<button type="button" data-r="' + i + '" aria-pressed="false">' + x[0] + '<small>' + x[1] + '</small></button>'; }).join('');
    function show(i) {
      $$('button', r).forEach(function (b, j) { b.setAttribute('aria-pressed', i === j); });
      g.innerHTML = H.AYA.slice(RN[i][2], RN[i][3]).map(function (a, j) { var n = RN[i][2] + j; return '<button type="button" class="ay" data-a="' + n + '"><canvas></canvas><span><i>' + (n + 1) + '</i><b>' + a[2] + '</b><small>' + a[0] + ' ' + a[1] + '</small></span></button>'; }).join('');
      $$('.ay', g).forEach(function (b) { strip($('canvas', b), +b.dataset.a); });
    }
    r.addEventListener('click', function (e) { var b = e.target.closest('[data-r]'); if (b) show(+b.dataset.r); });
    show(0);
  }
  var cur = 0;
  function openAya(i) {
    var a = H.AYA[i], d = $('#dlg'); if (!a || !d) return; cur = i;
    var by = {}; window.ZK.cards.forEach(function (c) { by[c[0]] = c; });
    $('#dlgBody').innerHTML = '<div class="hz-d"><div class="ad-c"><canvas></canvas></div><p class="ad-k">Aya ' + (i + 1) + '</p><h2>' + a[2] + '</h2><p class="ad-t">' + RN[roll(i)][0] + '・' + a[0] + ' ' + a[1] + '</p><p class="ad-b">' + a[3] + '</p>' +
      (a[4] ? '<div class="ad-q"><b>古事記・日本書紀とくらべると</b>' + a[4] + '</div>' : '') + (a[6] ? '<p class="ad-n">' + a[6] + '</p>' : '') +
      '<p class="zr" style="margin:14px 0 0">関連:' + a[5].map(function (z) { return by[z] ? '<button type="button" class="lk" data-z="' + z + '">' + by[z][1] + '</button>' : ''; }).join('') + '</p>' +
      '<div class="ad-nav"><button type="button" class="lk" data-go="-1">← 第' + ((i + 39) % 40 + 1) + 'アヤ</button><button type="button" class="lk" data-go="1">第' + ((i + 1) % 40 + 1) + 'アヤ →</button></div></div>';
    strip($('#dlgBody canvas'), i);
    if (!d.open) d.showModal(); d.scrollTop = 0;
  }

  /* ---------- 十二人の后 ---------- */
  function seg(r1, r2, a1, a2) { var p = function (r, a) { return (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1); }, l = a2 - a1 > Math.PI ? 1 : 0; return 'M' + p(r2, a1) + 'A' + r2 + ' ' + r2 + ' 0 ' + l + ' 1 ' + p(r2, a2) + 'L' + p(r1, a2) + 'A' + r1 + ' ' + r1 + ' 0 ' + l + ' 0 ' + p(r1, a1) + 'Z'; }
  function kisaki() {
    var b = $('#hzKis'); if (!b) return;
    var D = { '北': [-Math.PI / 2, '#CCD6EE', 0, -1], '東': [0, '#D3E6CB', 1, 0], '南': [Math.PI / 2, '#F8D0C3', 0, 1], '西': [Math.PI, '#F3DEB2', -1, 0] }, R = { 'スケ': [62, 112], 'ウチ': [112, 162], 'オシモ': [162, 212] };
    var L = H.KISAKI.concat([['南', '十三人め', 'ウリフヒメ', 'ナカコ', 'セオリツヒメが中宮になって空いた席に、カナヤマヒコの娘が入りました。うるう月の「うるう」は、この姫の名からついたと語られます。']]);
    b.innerHTML = '<svg viewBox="-236 -236 472 472" role="group" aria-label="アマテルを中心に、東西南北に三人ずつ后がならぶ図">' + L.map(function (k, i) {
      if (i === 12) return '<g class="ks-s" data-i="12" tabindex="0" role="button" aria-label="ウリフヒメ"><path d="M190 158a32 32 0 1 1 -.01 0Z" fill="#fff"/><text x="190" y="194">ナカコ</text></g>';
      var d = D[k[0]], r = R[k[1]], m = (r[0] + r[1]) / 2, x = d[2] * m, y = d[3] * m; return '<g class="ks-s" data-i="' + i + '" tabindex="0" role="button" aria-label="' + k[0] + 'の' + k[2] + '"><path d="' + seg(r[0], r[1], d[0] - Math.PI / 4, d[0] + Math.PI / 4) + '" fill="' + d[1] + '"/><text x="' + x + '" y="' + (y + (d[2] || k[2] === k[3] ? 4 : -2)) + '"' + (k[3].length > 3 ? ' style="font-size:10.5px"' : '') + '>' + k[3] + '</text>' + (d[2] || k[2] === k[3] ? '' : '<text class="ks-r" x="0" y="' + (y + 13) + '">' + k[2].replace('サクナダリ ', '') + '</text>') + '</g>';
    }).join('') + '<circle r="61" fill="#1D453A" stroke="#2A2321" stroke-width="3"/><g class="wg v0" style="--v:#F2BE4B;--wl:#F4EAD4" transform="translate(0 -9) scale(.72)">' + G.inner('ア') + '</g><text class="ks-d" y="42" style="fill:#F4EAD4;font-size:14px">アマテル</text>' +
      Object.keys(D).map(function (k) { return '<text class="ks-d" x="' + D[k][2] * 225 + '" y="' + (D[k][3] * 225 + 6) + '">' + k + '</text>'; }).join('') + '</svg>';
    function show(i) { $$('.ks-s', b).forEach(function (g) { g.classList.toggle('on', +g.dataset.i === i); }); var k = L[i]; $('#hzKisT').innerHTML = '<span class="tag">' + (i === 12 ? '南・あとから入った、十三人め' : k[0] + 'の局・' + k[1]) + '</span><h3>' + k[2] + (k[3] !== k[2] ? '<small>よび名は「' + k[3] + '」</small>' : '') + '</h3><p>' + k[4] + '</p>' + (k[5] ? '<p><button type="button" class="lk" data-z="' + k[5] + '">くわしく</button></p>' : ''); }
    b.addEventListener('click', function (e) { var g = e.target.closest('.ks-s'); if (g) show(+g.dataset.i); });
    b.addEventListener('keydown', function (e) { var g = e.target.closest('.ks-s'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(+g.dataset.i); } });
    show(6);
  }

  /* ---------- くらべる ---------- */
  function kiki() {
    var t = $('#hzKiki'); if (!t) return;
    t.innerHTML = '<thead><tr><th scope="col">話題</th><th scope="col">古事記・日本書紀</th><th scope="col">ホツマツタヱ</th></tr></thead><tbody>' + H.KIKI.map(function (k) { return '<tr class="' + k[3] + '"><th scope="row">' + k[0] + '<span class="mk">' + (k[3] === 'dif' ? 'ちがう' : '似ている') + '</span></th><td data-h="古事記・日本書紀">' + k[1] + (k[5] ? '<small>' + k[5] + '</small>' : '') + '</td><td data-h="ホツマツタヱ">' + k[2] + '<button type="button" class="hz-m" data-z="' + k[4] + '">くわしく →</button></td></tr>'; }).join('') + '</tbody>';
  }

  /* ---------- まわり歌 ---------- */
  var SONG = [
    { n: '波をしずめた歌', k: 'ナカキヨノトオノネフリノミナメサメナミノリフネノオトノヨキカナ', t: '長い夜の深い眠りから、みんなが目をさます。波に乗る船の音の、なんとよいことか。', w: 'カナサキが、荒れる海の上でよんだとされる歌' },
    { n: 'ワカヒメの恋の歌', k: 'キシヰコソツマヲミキワニコトノネノトコニワキミヲマツソコヰシキ', t: '紀の国へ来てください。琴の音のそばで、あなたを恋しく待っています。', w: 'ワカヒメが、アチヒコへおくったとされる歌' }];
  function mawari() {
    var b = $('#hzMaw'); if (!b) return; var s = 0, tm = 0, K;
    var go = $('#hzMawGo'), m = $('#hzMawMsg');
    function build() {
      K = Array.from(SONG[s].k); var c = function (i, st) { return '<span class="past" data-p="' + Math.min(i, 30 - i) + '"' + (st || '') + '>' + G.svg(K[i]) + '<b>' + K[i] + '</b></span>'; }, h = '';
      for (var i = 0; i < 15; i++) h += c(i, ' style="grid-row:1;grid-column:' + (i + 1) + '"');
      h += c(15, ' style="grid-row:1/3;grid-column:16"');
      for (i = 0; i < 15; i++) h += c(30 - i, ' style="grid-row:2;grid-column:' + (i + 1) + '"');
      b.innerHTML = h; b.setAttribute('aria-label', K.join('')); m.innerHTML = '<b>' + SONG[s].w + '。</b>' + SONG[s].t;
      $$('#hzMawT .chip').forEach(function (x) { var v = +x.dataset.s === s; x.classList.toggle('on', v); x.setAttribute('aria-pressed', v); });
    }
    function stop() { clearInterval(tm); tm = 0; go.textContent = '両はしから、たどる'; $$('span', b).forEach(function (e) { e.className = 'past'; }); }
    go.addEventListener('click', function () {
      if (tm) { stop(); return; } var p = -1; go.textContent = '止める';
      var f = function () { p++; if (p > 15) { stop(); m.innerHTML = '<b>まんなかの「' + K[15] + '」で出会いました。</b>上の段と下の段は、はじめから終わりまで、同じ文字です。'; return; } $$('span', b).forEach(function (e) { var q = +e.dataset.p; e.className = q === p ? 'on' : q < p ? 'past' : ''; }); m.innerHTML = p < 15 ? '上から' + (p + 1) + '文字めも、下から' + (p + 1) + '文字めも、<b>「' + K[p] + '」</b>' : 'まんなかの1文字は、<b>「' + K[p] + '」</b>'; };
      f(); tm = setInterval(f, 620);
    });
    $('#hzMawT').addEventListener('click', function (e) { var x = e.target.closest('.chip'); if (!x) return; stop(); s = +x.dataset.s; build(); });
    build();
  }

  /* ---------- フトマニ図 ---------- */
  function futo() {
    var b = $('#hzFut'); if (!b) return;
    var R1 = 'トヒカメヱホタミ', R2 = 'イモシフヲアヘス', R3 = 'キニチリコケオレヰサナワヌウムクヨロソノヤマハラエテネセユンツル';
    var T = Math.PI * 2, g = function (k, r, a, sc) { return '<g class="fz-g" transform="translate(' + (r * Math.sin(a)).toFixed(1) + ' ' + (-r * Math.cos(a)).toFixed(1) + ')"><g class="wg v' + G.vi(k) + '" transform="translate(0 -5) scale(' + sc + ')">' + G.inner(k) + '</g><text y="' + (46 * sc + 8.5).toFixed(1) + '">' + k.replace('u', '') + '</text></g>'; };
    var ring = function (n, r1, r2, cells, off) { var o = '<path class="fz-b" fill-rule="evenodd" d="M0 ' + -r2 + 'A' + r2 + ' ' + r2 + ' 0 1 1 -.01 ' + -r2 + 'ZM0 ' + -r1 + 'A' + r1 + ' ' + r1 + ' 0 1 1 -.01 ' + -r1 + 'Z"/>'; for (var i = 0; i < cells; i++) { var a = T * (i + off) / cells; o += '<path class="fz-l" d="M' + (r1 * Math.sin(a)).toFixed(1) + ' ' + (-r1 * Math.cos(a)).toFixed(1) + 'L' + (r2 * Math.sin(a)).toFixed(1) + ' ' + (-r2 * Math.cos(a)).toFixed(1) + '"/>'; } return o; };
    var o = '<g class="fz-r" data-r="3">' + ring(3, 190, 300, 16, 0) + Array.from(R3).map(function (k, i) { return g(k, i % 2 ? 274 : 219, T * (Math.floor(i / 2) + .5) / 16, .42); }).join('') + '</g>' +
      '<g class="fz-r" data-r="2">' + ring(2, 130, 190, 8, 0) + Array.from(R2).map(function (k, i) { return g(k, 160, T * (i + .5) / 8, .44); }).join('') + '</g>' +
      '<g class="fz-r" data-r="1">' + ring(1, 74, 130, 8, .5) + Array.from(R1).map(function (k, i) { return g(k, 102, T * i / 8, .42); }).join('') + '</g>' +
      '<g class="fz-r" data-r="0"><circle class="fz-b" r="74"/>' + g('アu', 45, 0, .4) + g('ウu', 0, 0, .4) + g('ワu', -45, 0, .4) + '</g>';
    b.innerHTML = '<svg class="fz" viewBox="-304 -304 608 608" role="img" aria-label="フトマニ図。中心にア・ウ・ワ、そのまわりにトホカミヱヒタメ、アイフヘモヲスシ、外がわに32の文字">' + o + '</svg>';
    var t = $('#hzFutT');
    function show(i) { $$('.fz-r', b).forEach(function (x) { x.classList.toggle('on', +x.dataset.r === i); }); $$('button', t).forEach(function (x) { x.setAttribute('aria-pressed', +x.dataset.r === i); }); }
    t.addEventListener('click', function (e) { var x = e.target.closest('[data-r]'); if (x) show(+x.dataset.r); }); b.addEventListener('click', function (e) { var x = e.target.closest('.fz-r'); if (x) show(+x.dataset.r); });
    show(1);
  }

  /* ---------- 名前を織る ---------- */
  function maker() {
    var inp = $('#hzIn'); if (!inp) return; var S = { form: 'fuda', th: 'matsu' }, cv = $('#hzArt');
    function art() {
      var R = G.read(inp.value), K = R.kana.slice(0, 24), msg = [], Q = 108, rows = blank(Q, Q), pal = PAL[S.th], i, c, r;
      var use = K.length ? K : Array.from('ホツマツタヱ');
      if (S.form === 'fuda') {
        var n = use.length, C = Math.ceil(Math.sqrt(n)); if (n <= 3) C = n; var LN = Math.ceil(n / C);
        Q = Math.max(C, LN) * 16 + 23; rows = blank(Q, Q);
        use.forEach(function (k, j) { var l = Math.floor(j / C), inL = Math.min(C, n - l * C); stamp(rows, k, Math.round((Q - inL * 16 + 1) / 2) + (j % C) * 16, Math.round((Q - LN * 16 + 1) / 2) + l * 16); });
        var vc = use.map(function (k) { return G.vi(k) + 1; }), h = (Q - 1) / 2;
        for (r = 0; r < Q; r++) for (c = 0; c < Q; c++) {
          var dy = Math.abs(r - h), dx = Math.abs(c - h), e = h - Math.max(dx, dy);
          if (e < 1 || e === 7) rows[r][c] = 7; else if (e >= 2 && e < 6 && (dx + dy) % 4 < 2) rows[r][c] = vc[Math.floor((dx + dy) / 4) % vc.length];
        }
      } else {
        i = 0; for (r = 0; r < 6; r++) for (c = 0; c < 6; c++) stamp(rows, use[i++ % use.length], 6 + c * 16, 6 + r * 16 + 1);
        for (c = 0; c < Q; c++) for (r = 0; r < 4; r++) if ((c + r) % 4 < 2) rows[r][c] = rows[Q - 1 - r][c] = G.vi(use[Math.floor(c / 18) % use.length]) + 1;
      }
      var s = Math.floor(1296 / Q); cv.width = cv.height = Q * s; paint(cv, rows, s, pal); cv.setAttribute('aria-label', use.join('') + ' をヲシテで織った布');
      if (R.bad.length) msg.push('「' + R.bad.slice(0, 6).join('') + '」は文字にできませんでした。漢字は、読みがなで入れてください。');
      if (R.daku) msg.push('゛や゜は、つけずに織っています(「ガ」は「カ」の文字)。');
      if (R.kana.length > 24) msg.push('はじめの24文字を織りました。');
      $('#hzRead').innerHTML = K.slice(0, 24).map(function (k) { return '<span>' + G.svg(k) + k + '</span>'; }).join(''); $('#hzMsg').innerHTML = msg.map(esc).join('<br>');
    }
    $('#hzForm').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; var k = b.dataset.k; S[k] = b.dataset.v; $$('.chip[data-k="' + k + '"]', this).forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); art(); });
    inp.addEventListener('input', art);
    $('#hzSave').addEventListener('click', function () { var a = document.createElement('a'); a.download = 'hotsuma-nuno.png'; a.href = cv.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove(); });
    art();
  }

  function road() { var o = $('#hzRoad'); if (o) o.innerHTML = H.ROAD.map(function (r) { return '<li class="' + r[3] + '"><time>' + r[0] + '</time><i></i><div><h3>' + r[1] + '</h3><p>' + r[2] + '<button type="button" class="hz-m" data-z="' + r[4] + '">くわしく →</button></p></div></li>'; }).join(''); }

  document.addEventListener('DOMContentLoaded', function () {
    $$('[data-w]').forEach(function (e) { e.innerHTML = G.svg(e.dataset.w); });
    $$('[data-fr]').forEach(function (e) { var i = +e.dataset.fr; e.outerHTML = '<svg class="wg v' + i + '" viewBox="-46 -46 92 92" aria-hidden="true"><path class="wf" d="' + G.FR[G.V[i]] + '"/></svg>'; });
    [loom, matrix, awa, ayas, kisaki, kiki, mawari, futo, maker, road].forEach(function (f) { f(); });
    // 図鑑は、はじめ12枚だけ見せる
    var zg = $('#zgrid'), mo = $('#hzMore'); if (zg && mo) { zg.classList.add('fold'); var un = function () { zg.classList.remove('fold'); mo.hidden = true; }; mo.addEventListener('click', un); $('#zfilt').addEventListener('click', un); $('#zq').addEventListener('input', un); }
    document.addEventListener('click', function (e) { var a = e.target.closest('[data-a]'); if (a) { openAya(+a.dataset.a); return; } var n = e.target.closest('[data-go]'); if (n) openAya((cur + +n.dataset.go + 40) % 40); });
    var d = $('#dlg'); if (d) d.addEventListener('keydown', function (e) { if (!$('.hz-d', d)) return; if (e.key === 'ArrowRight') openAya((cur + 1) % 40); if (e.key === 'ArrowLeft') openAya((cur + 39) % 40); });
  });
})();
