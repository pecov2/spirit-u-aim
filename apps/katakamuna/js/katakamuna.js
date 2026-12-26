/* カタカムナ図鑑だけで使う部品: ヒーローの渦・八つを重ねる・48文字の図鑑・ウタの渦・名前でつくる・音の数くらべ */
(function () {
  'use strict';
  var G = window.KG, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  if (!G) return;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hira = function (k) { return k.replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); }); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var FAM = { maru: ['円のなかま', '大きな円をもつ文字'], han: ['半円のなかま', '円を半分にした文字'], shi: ['四分円のなかま', '円を四つに分けた文字'], juji: ['十字のなかま', '円がなく、十字をもつ文字'], sen: ['一本線のなかま', '線が1本だけの文字'] };
  var KAZU = { 'ヒ': '一', 'フ': '二', 'ミ': '三', 'ヨ': '四', 'イ': '五', 'ム': '六', 'ナ': '七', 'ヤ': '八', 'コ': '九', 'ト': '十' };
  var A5 = Array.from(G.UTA5), A6 = Array.from(G.UTA6), ORDER = A5.concat(A6.slice(0, 19));

  // 見えているあいだだけ動かす
  function onSee(el, fn, th) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { fn(true); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { fn(e.isIntersecting); }); }, { threshold: th || .25 }).observe(el);
  }

  /* ---------- ヒーロー: 48文字の渦が、中心から描かれていく ---------- */
  function hero() {
    var box = $('#kHero'); if (!box) return;
    var P = G.spiral(48, { r0: 64, turn: 40, gap: 33 }), sc = .4;
    box.innerHTML = '<svg viewBox="-155 -175 330 330" role="img" aria-label="ヤタノカガミの図を中心に、カタカムナ文字48字が渦巻き状にならぶ図"><g class="kh-c kg">' + G.inner(G.CENTER.yata, { anim: 1 }) + '</g>' +
      P.map(function (p, i) { return '<g class="kh-g kg" data-g="' + ORDER[i] + '" style="--n:' + i + '" transform="translate(' + p[0] + ' ' + p[1] + ')"><circle class="kh-hit" r="16"/><g class="kh-s"><g transform="scale(' + sc + ')">' + G.inner(G.DEF[ORDER[i]]) + '</g></g></g>'; }).join('') + '</svg><p class="kh-read" aria-hidden="true"><b id="khK">ヒ</b><span id="khN">第5首 1文字め</span></p>';
    box.classList.add('go');
    var gs = $$('.kh-g', box), i = -1, tm = 0, hold = false;
    function show(n) { gs.forEach(function (g, j) { g.classList.toggle('on', j === n); }); $('#khK').textContent = ORDER[n]; $('#khN').textContent = n < 29 ? '第5首 ' + (n + 1) + '文字め' : '第6首 ' + (n - 28) + '文字め'; }
    gs.forEach(function (g, n) { g.addEventListener('pointerenter', function () { hold = true; show(n); }); g.addEventListener('pointerleave', function () { hold = false; i = n; }); });
    show(0);
    if (calm) return;
    onSee(box, function (v) { clearInterval(tm); if (v) tm = setInterval(function () { if (!hold && !document.hidden) { i = (i + 1) % 48; show(i); } }, 620); });
  }

  /* ---------- 八つを重ねると ---------- */
  function layers() {
    var st = $('#kLay'), row = $('#kLayRow'); if (!st || !row) return;
    var L = ['ヒ', 'フ', 'ミ', 'ヨ', 'イ', 'ム', 'ナ', 'ヤ'], on = [], tm = 0;
    st.innerHTML = '<svg class="kg" viewBox="-42 -42 84 84" role="img" aria-label="選んだ文字を重ねた図"><g class="kl-ghost">' + G.inner(G.CENTER.yata) + '</g>' + L.map(function (k) { return '<g class="kl-one" data-k="' + k + '">' + G.inner(G.DEF[k], { anim: 1 }) + '</g>'; }).join('') + '</svg>';
    row.innerHTML = L.map(function (k) { return '<button type="button" class="kl-b" data-k="' + k + '" aria-pressed="false">' + G.svg(G.DEF[k]) + '<b>' + k + '</b><small>' + KAZU[k] + '</small></button>'; }).join('');
    function draw(last) {
      $$('.kl-one', st).forEach(function (g) { var v = on.indexOf(g.dataset.k) >= 0; g.classList.toggle('on', v); g.classList.toggle('new', v && g.dataset.k === last); });
      $$('.kl-b', row).forEach(function (b) { b.setAttribute('aria-pressed', on.indexOf(b.dataset.k) >= 0); });
      var m = $('#kLayMsg'), full = on.length === 8;
      st.classList.toggle('full', full);
      m.innerHTML = full ? '<b>ヤタノカガミが、できあがり。</b>八つの文字の線と小円を合わせると、中心の図とぴったり同じ形になります。' :
        on.length ? '<b>' + on.join('・') + '</b> を重ねています。あと' + (8 - on.length) + '文字。' : '文字を押すと、まんなかの図に重なります。';
    }
    function stop() { clearInterval(tm); tm = 0; $('#kLayGo').textContent = on.length === 8 ? 'もう一度重ねる' : '順番に重ねる'; }
    function play() {
      if (tm) { stop(); return; }
      on = []; draw(); $('#kLayGo').textContent = '止める';
      var step = function () { var k = L[on.length]; on.push(k); draw(k); if (on.length === 8) stop(); };
      step(); tm = setInterval(step, calm ? 500 : 780);
    }
    row.addEventListener('click', function (e) { var b = e.target.closest('.kl-b'); if (!b) return; if (tm) stop(); var k = b.dataset.k, i = on.indexOf(k); if (i >= 0) on.splice(i, 1); else on.push(k); draw(i < 0 ? k : ''); stop(); });
    $('#kLayGo').addEventListener('click', play);
    draw();
    var once = false; onSee(st, function (v) { if (v && !once) { once = true; if (!on.length) play(); } }, .6);
  }

  /* ---------- 48文字の図鑑 ---------- */
  var seq = ORDER.slice(), cur = 0;
  function tile(k) { return '<button type="button" class="kt" data-g="' + k + '" aria-label="' + k + ' の文字をくわしく見る">' + G.svg(G.DEF[k]) + '<b>' + k + '</b></button>'; }
  function letters(mode) {
    var g = $('#kGrid'); if (!g) return;
    var H = '';
    if (mode === 'aiu') { seq = [].concat.apply([], G.ROWS.map(function (r) { return Array.from(r[1]); })); H = '<div class="kg-aiu">' + G.ROWS.map(function (r) { return '<div class="kg-row"><h3>' + r[0] + '</h3><div>' + Array.from(r[1]).map(tile).join('') + '</div></div>'; }).join('') + '</div>'; }
    else if (mode === 'fam') { seq = []; H = Object.keys(FAM).map(function (f) { var L = seqOf(f); seq = seq.concat(L); return '<div class="kg-fam"><h3>' + FAM[f][0] + '<small>' + FAM[f][1] + '・' + L.length + '文字</small></h3><div>' + L.map(tile).join('') + '</div></div>'; }).join(''); }
    else { seq = ORDER.slice(); H = '<div class="kg-uta"><h3>第5首<small>29音</small></h3><div>' + A5.map(tile).join('') + '</div><h3>第6首<small>前半の19音</small></h3><div>' + A6.slice(0, 19).map(tile).join('') + '</div></div>'; }
    g.innerHTML = H;
    $$('#kModes .chip').forEach(function (b) { var v = b.dataset.m === mode; b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); });
  }
  function seqOf(f) { return ORDER.filter(function (k) { return G.family(k) === f; }); }
  function pos(k) { var i = ORDER.indexOf(k); return i < 29 ? '第5首の' + (i + 1) + '文字め' : '第6首の' + (i - 28) + '文字め'; }
  var small = function (k) { return '<button type="button" class="ks" data-g="' + k + '">' + G.svg(G.DEF[k]) + '<b>' + k + '</b></button>'; };
  function openGlyph(k) {
    var d = $('#dlg'); if (!d || !G.DEF[k]) return;
    cur = Math.max(0, seq.indexOf(k));
    var sib = G.siblings(k), sum = G.sums(k), H = '<div class="kd-top"><button type="button" class="kd-big" id="kdBig" aria-label="もう一度描く">' + G.svg(G.DEF[k], { anim: 1 }) + '<small>押すと、もう一度</small></button><div class="kd-t"><p class="en">' + FAM[G.family(k)][0] + '</p><h2>' + k + '<span>' + hira(k) + '</span></h2><p>' + pos(k) + (KAZU[k] ? '。数では「' + KAZU[k] + '」' : '') + '</p><ol class="kd-parts">' + G.describe(k).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></div></div>';
    if (k === 'レ') H += '<div class="kd-note"><b>資料によって、形が2とおりあります</b><div class="kd-two"><span>' + G.svg(G.DEF['レ']) + '小円あり</span><span>' + G.svg(G.ALT['レ']) + '小円なし</span></div><p>どちらが元の形かを決める手がかりがないので、両方を紹介します。この図鑑では、小円ありで描いています。</p></div>';
    if (k === 'ワ') H += '<p class="kd-one">中心の図「ミクマリ」と同じ、ただ一つの円です。</p>';
    if (k === 'ト') H += '<p class="kd-one">十字だけの文字。ほかの多くの文字の骨組みになっています。</p>';
    if (sib.length) H += '<h3 class="kd-h">かたちのきょうだい</h3><div class="kd-sib">' + sib.map(function (x) { return '<span>' + small(x[0]) + '<small>' + x[1] + '</small></span>'; }).join('') + '</div>';
    if (sum.length) H += '<h3 class="kd-h">重ねると、' + k + ' になる</h3><div class="kd-sum">' + sum.slice(0, 3).map(function (x) { return '<span>' + small(x[0]) + '<i>+</i>' + small(x[1]) + '</span>'; }).join('') + '</div>';
    if (!sib.length && !sum.length) H += '<p class="kd-one">回しても、鏡に映しても、ほかの文字にはならない、ひとりだけの形です。</p>';
    H += '<div class="kd-nav"><button type="button" class="lk" data-go="-1">← ' + seq[(cur + seq.length - 1) % seq.length] + '</button><button type="button" class="lk" data-go="1">' + seq[(cur + 1) % seq.length] + ' →</button></div>';
    $('#dlgBody').innerHTML = '<div class="kd">' + H + '</div>';
    if (!d.open) d.showModal();
    d.scrollTop = 0;
  }
  function redraw(b) { var s = $('svg', b), n = s.cloneNode(true); s.parentNode.replaceChild(n, s); }

  /* ---------- ウタの渦を読む ---------- */
  function curve(r0, turn, end) { var d = '', t = 0, rr = r0; for (; rr < end; t += .08) { rr = Math.min(end, r0 + turn * t / (2 * Math.PI)); d += (d ? 'L' : 'M') + (rr * Math.sin(t)).toFixed(1) + ' ' + (-rr * Math.cos(t)).toFixed(1); } return d; }
  function reader() {
    var box = $('#kUta'); if (!box) return;
    var song = 5, tm = 0, at = -1, list = A5;
    var info = { 5: '29の音がならびます。くりかえしは、一つもありません。', 6: '前の歌に出てこなかった19音が続き、おしまいは「カタカムナ」。ここまでで48の音がそろいます。' };
    function build() {
      list = song === 5 ? A5 : A6; at = -1;
      var P = G.spiral(list.length, { r0: 62, turn: 44, gap: 36 });
      box.innerHTML = '<svg viewBox="-160 -160 320 320" role="img" aria-label="第' + song + '首を渦巻き状にならべた図">' +
        '<path class="ku-line" d="' + curve(62, 44, P[P.length - 1][2]) + '"/><g class="kg ku-c" transform="scale(1.1)">' + G.inner(G.CENTER.yata) + '</g>' +
        P.map(function (p, i) { return '<g class="ku-g kg" data-i="' + i + '" transform="translate(' + p[0] + ' ' + p[1] + ')"><circle class="ku-bg" r="19"/><g transform="scale(.44)">' + G.inner(G.DEF[list[i]]) + '</g></g>'; }).join('') + '</svg>';
      $('#kuInfo').textContent = info[song];
      $$('#kuTabs .chip').forEach(function (b) { var v = +b.dataset.s === song; b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); });
      text();
    }
    function groups() { return song === 5 ? [5, 7, 5, 7, 5] : [7, 5, 7, 5]; }
    function text() {
      var i = 0; $('#kuText').innerHTML = groups().map(function (n) { var h = ''; for (var j = 0; j < n; j++, i++) h += '<span class="' + (i === at ? 'on' : i < at ? 'past' : '') + '" data-i="' + i + '">' + list[i] + '</span>'; return '<span class="ku-w">' + h + '</span>'; }).join('');
      $$('.ku-g', box).forEach(function (g, j) { g.classList.toggle('on', j === at); g.classList.toggle('past', j < at); });
    }
    function stop() { clearInterval(tm); tm = 0; $('#kuPlay').textContent = '渦をたどる'; }
    function play() { if (tm) { stop(); return; } if (at >= list.length - 1) at = -1; $('#kuPlay').textContent = '止める'; var f = function () { at++; if (at >= list.length) { at = list.length - 1; stop(); return; } text(); }; f(); tm = setInterval(f, 560); }
    $('#kuPlay').addEventListener('click', play);
    $('#kuTabs').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; stop(); song = +b.dataset.s; build(); });
    var pick = function (e) { var g = e.target.closest('[data-i]'); if (!g) return; stop(); at = +g.dataset.i; text(); };
    box.addEventListener('click', pick); $('#kuText').addEventListener('click', pick);
    build();
  }

  /* ---------- 80首の渦(どこかで聞いた名前の歌に印) ---------- */
  function songs() {
    var box = $('#k80'); if (!box) return;
    var N = [[1, 'アシアトウアン', '写した人の名? 第1首に出てくる、なぞの名前。', 'ashia'], [2, 'ヤタノカカミ', '中心の図の名前が、歌にも出てきます。', 'yata'], [3, 'フトタマ', '古事記の天岩戸の場面で、占いをする神と同じ名。'], [5, 'ヒフミヨイ', '48の音をめぐる歌の、はじまり。', 'kana48'], [7, 'アマノミナカヌシ', '古事記で最初に現れる三柱の神の名がならびます。'], [13, 'イサナギ', '国生みの神、イザナギとイザナミの名も。'], [15, 'オホヤマツミ', '山の神。中心の図は、ただの円「ミクマリ」。', 'mikumari'], [32, 'イヤシロ', '「イヤシロチ」のもとになったことば。第34首まで続きます。', 'iyashi'], [39, 'カナヤマヒコ', '鉱山と金属の神。製鉄の技術者だった楢崎は、どう読んだのでしょう。'], [47, 'アマテラス', 'ツキヨミ、スサノヲと、三きょうだいの神がそろいます。']];
    var P = G.spiral(80, { r0: 34, turn: 24, gap: 19 }), M = {}; N.forEach(function (n) { M[n[0]] = n; });
    box.innerHTML = '<svg viewBox="-119 -131 250 250" role="group" aria-label="80首を渦にならべた図。印のある歌を選べます"><circle class="k8-c" r="10"/>' + P.map(function (p, i) { var n = M[i + 1]; return n ? '<g class="k8-m" data-n="' + n[0] + '" tabindex="0" role="button" aria-label="第' + n[0] + '首 ' + n[1] + '" transform="translate(' + p[0] + ' ' + p[1] + ')"><circle r="11" class="k8-hit"/><circle r="8.5"/><text y="3.4">' + n[0] + '</text></g>' : '<circle class="k8-d" cx="' + p[0] + '" cy="' + p[1] + '" r="3.6"/>'; }).join('') + '</svg>';
    function show(n) {
      var x = M[n];
      $$('.k8-m', box).forEach(function (g) { g.classList.toggle('on', +g.dataset.n === n); });
      $('#k80Info').innerHTML = '<p class="kicker">No. ' + n + '</p><h3>第' + n + '首<span>' + x[1] + '</span></h3><p>' + x[2] + (x[3] ? ' <button type="button" class="linkbtn" data-z="' + x[3] + '">くわしく</button>' : '') + '</p>';
      $$('#k80List .lk').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.n === n); });
    }
    box.addEventListener('click', function (e) { var g = e.target.closest('.k8-m'); if (g) show(+g.dataset.n); });
    box.addEventListener('keydown', function (e) { var g = e.target.closest('.k8-m'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(+g.dataset.n); } });
    $('#k80List').innerHTML = N.map(function (n) { return '<button type="button" class="lk" data-n="' + n[0] + '"><i>' + n[0] + '</i>' + n[1] + '</button>'; }).join('');
    $('#k80List').addEventListener('click', function (e) { var b = e.target.closest('[data-n]'); if (b) show(+b.dataset.n); });
    show(7);
  }

  /* ---------- 名前でつくる ---------- */
  var TH = { washi: ['#F6EEDD', '#2A2321', '#D9432A'], ai: ['#1E2747', '#F6EEDD', '#F5C04A'], shu: ['#D9432A', '#FFF7E8', '#2A2321'] };
  function maker() {
    var inp = $('#kmIn'); if (!inp) return;
    var S = { form: 'uzu', th: 'ai' }, last = '';
    function art() {
      var R = G.read(inp.value), K = R.kana.slice(0, S.form === 'uzu' ? 60 : 16), c = TH[S.th], b = '', msg = [];
      var g = function (k, x, y, s) { return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + s.toFixed(3) + ')">' + G.inner(typeof k === 'string' ? G.DEF[k] : k) + '</g>'; };
      if (!K.length) { b = g(G.parts(G.CENTER.yata), 300, 300, 4.2); }
      else if (S.form === 'uzu') {
        // 9文字までは中心の図をかこむ輪に、それより長いときは渦にする
        var ring = K.length <= 9, gs = ring ? (K.length <= 5 ? .62 : .5) : .43, rr = K.length <= 5 ? 74 : 68;
        var P = ring ? K.map(function (k, i) { var t = -Math.PI / 2 + i * 2 * Math.PI / K.length; return [rr * Math.cos(t), rr * Math.sin(t), rr]; }) : G.spiral(K.length, { r0: 62, turn: 42, gap: 35 });
        var m = P[P.length - 1][2] + (ring ? 30 * gs + 10 : 22), z = 256 / m;
        b = '<g transform="translate(300 300) scale(' + z.toFixed(3) + ')">' + G.inner(G.CENTER.yata) + P.map(function (p, i) { return g(K[i], p[0], p[1], gs); }).join('') + '</g>';
      } else if (S.form === 'kasane') { b = g(G.union(K.map(function (k) { return G.DEF[k]; })), 300, 300, 6); }
      else {
        var n = K.length, rows = n <= 4 ? 1 : n <= 8 ? 2 : n <= 12 ? 3 : 4, col = Math.ceil(n / rows), cell = Math.min(480 / col, 480 / rows, 210), sc = cell / 92;
        K.forEach(function (k, i) { var r = Math.floor(i / col), inRow = Math.min(col, n - r * col); b += g(k, 300 + (i % col - (inRow - 1) / 2) * cell, 300 + (r - (rows - 1) / 2) * cell, sc); });
      }
      if (R.bad.length) msg.push('「' + R.bad.slice(0, 6).join('') + '」は文字にできませんでした。漢字は、読みがなで入れてください。');
      if (R.daku) msg.push('゛や゜は、つけずに描いています(「ガ」は「カ」の文字)。');
      if (S.form === 'kasane' && K.length > 1) { var key = G.key(G.union(K.map(function (k) { return G.DEF[k]; }))), hit = ''; if (key === G.key(G.parts(G.CENTER.yata))) hit = 'ヤタノカガミ'; else G.KEYS.forEach(function (k) { if (G.key(G.parts(G.DEF[k])) === key) hit = '文字の「' + k + '」'; }); if (hit) msg.push('重ねたら、' + hit + 'と同じ形になりました!'); }
      last = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="1200" height="1200"><rect width="600" height="600" fill="' + c[0] + '"/><g fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' + b.replace(/class="kl" pathLength="1"/g, 'stroke="' + c[1] + '"').replace(/class="kd" pathLength="1"/g, 'stroke="' + c[2] + '"') + '</g></svg>';
      $('#kmArt').innerHTML = last; $('#kmArt svg').setAttribute('role', 'img'); $('#kmArt svg').setAttribute('aria-label', (K.join('') || 'ヤタノカガミ') + ' をカタカムナ文字で描いた図');
      $('#kmRead').textContent = K.join(' '); $('#kmMsg').innerHTML = msg.map(esc).join('<br>');
    }
    $('#kmForm').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; var k = b.dataset.k; S[k] = b.dataset.v; $$('.chip[data-k="' + k + '"]', this).forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); art(); });
    inp.addEventListener('input', art);
    $('#kmSave').addEventListener('click', function () {
      var im = new Image(), u = URL.createObjectURL(new Blob([last], { type: 'image/svg+xml' }));
      im.onload = function () { var c = document.createElement('canvas'); c.width = c.height = 1200; c.getContext('2d').drawImage(im, 0, 0, 1200, 1200); URL.revokeObjectURL(u); var a = document.createElement('a'); a.download = 'katakamuna.png'; a.href = c.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove(); };
      im.src = u;
    });
    art();
  }

  /* ---------- 音の数くらべ ---------- */
  function sounds() {
    var b = $('#kSnd'); if (!b) return;
    var dots = function (n, cls) { var o = ''; for (var i = 0; i < n; i++) o += '<i class="' + (cls ? cls(i) : '') + '"></i>'; return o; };
    b.innerHTML = '<div class="sn-r"><p><b>約60</b>奈良時代の清音</p><div class="sn-d" role="img" aria-label="丸が60個。カタカムナ文字より多い12個は赤い輪">' + dots(60, function (i) { return i >= 48 ? 'lost' : ''; }) + '</div></div><div class="sn-r"><p><b>47+ン</b>カタカムナ文字</p><div class="sn-d" role="img" aria-label="丸が48個。最後の一つは「ん」">' + dots(48, function (i) { return i === 47 ? 'n' : ''; }) + '</div></div>';
  }

  document.addEventListener('DOMContentLoaded', function () {
    $$('[data-kg]').forEach(function (e) { e.innerHTML = G.svg(G.CENTER[e.dataset.kg] || G.DEF[e.dataset.kg], { label: e.dataset.label || '' }); });
    hero(); layers(); letters('aiu'); reader(); songs(); maker(); sounds();
    if ($('#kModes')) $('#kModes').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (b) letters(b.dataset.m); });
    document.addEventListener('click', function (e) {
      var g = e.target.closest('[data-g]'); if (g) { openGlyph(g.dataset.g); return; }
      var n = e.target.closest('[data-go]'); if (n) { openGlyph(seq[(cur + +n.dataset.go + seq.length) % seq.length]); return; }
      var b = e.target.closest('#kdBig'); if (b) redraw(b);
    });
    var d = $('#dlg'); if (d) d.addEventListener('keydown', function (e) { if (!$('.kd', d)) return; if (e.key === 'ArrowRight') openGlyph(seq[(cur + 1) % seq.length]); if (e.key === 'ArrowLeft') openGlyph(seq[(cur + seq.length - 1) % seq.length]); });
  });
})();
