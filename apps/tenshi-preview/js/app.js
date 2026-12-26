/* 天使・大天使図鑑 */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var A = window.AG, S = window.AS, D = window.AD, K = A.K, calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var IX = {}; D.an.forEach(function (a, i) { IX[a[0]] = i; }); var CAT = {}; D.cat.forEach(function (c) { CAT[c[0]] = c; });
  function press(list, f) { list.forEach(function (b) { var v = f(b); b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); }); }
  function seen(el, f, m) { if (!el) return; if (!('IntersectionObserver' in window)) { f(); return; } var o = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { o.disconnect(); f(); } }, { rootMargin: m || '300px' }); o.observe(el); }

  /* ---------- 入口: 九つの輪 ---------- */
  function hero() {
    var box = $('#tnOrb'); if (!box) return;
    var N = [6, 8, 11, 13, 16, 19, 22, 25, 28], R = [60, 89, 118, 146, 174, 202, 230, 258, 286], h = '<svg class="orb-d" aria-hidden="true" width="0" height="0"><defs>';
    for (var i = 0; i < 9; i++) h += '<symbol id="tn' + i + '" viewBox="0 0 60 60" overflow="visible">' + S.choir(i) + '</symbol>';
    h += '</defs></svg><div class="orb-in">';
    for (i = 8; i >= 0; i--) {
      var o = '<circle r="' + R[i] + '" fill="none" stroke="' + S.CH[i] + '" stroke-opacity=".28" stroke-width="25"/>', z = i < 3 ? 31 : 28;
      for (var k = 0; k < N[i]; k++) o += '<use href="#tn' + i + '" x="' + -z / 2 + '" y="' + -z / 2 + '" width="' + z + '" height="' + z + '" transform="rotate(' + (k * 360 / N[i]).toFixed(2) + ') translate(0 ' + -R[i] + ')"/>';
      h += '<svg class="ring" data-i="' + i + '" viewBox="-306 -306 612 612" style="--t:' + (70 + i * 26) + 's" aria-hidden="true">' + o + '</svg>';
    }
    box.innerHTML = h + '<i class="orb-l"></i></div>';
    var cur = -1, tag = $('#tnTag'), auto = 0, n = 0;
    function show(i, dim) { cur = i; $$('.ring', box).forEach(function (r) { r.classList.toggle('on', +r.dataset.i === i); }); box.classList.toggle('dim', !!dim); var c = D.ch[i]; tag.style.setProperty('--c', S.CH[i]); $('#tnTagI').innerHTML = '<svg viewBox="-2 -4 64 66" aria-hidden="true">' + S.choir(i) + '</svg>'; $('#tnTagS').textContent = '内がわから' + (i + 1) + 'つめの輪'; $('#tnTagB').textContent = c[0] + '(' + c[2] + ')'; }
    function at(e) { var r = box.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) / (r.width / 2) * 306, b = 0; R.forEach(function (q, i) { if (Math.abs(q - d) < Math.abs(R[b] - d)) b = i; }); return d > 306 ? -1 : b; }
    box.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var i = at(e); if (i >= 0) { clearInterval(auto); if (i !== cur || !box.classList.contains('dim')) show(i, 1); } });
    box.addEventListener('pointerleave', function () { box.classList.remove('dim'); });
    box.addEventListener('click', function (e) { var i = at(e); if (i >= 0) { clearInterval(auto); show(i, 1); } });
    tag.addEventListener('click', function () { choirShow(cur); $('#choirs').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); });
    show(0); if (!calm) auto = setInterval(function () { n = (n + 1) % 9; show(n); }, 3600);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { box.classList.toggle('off', !e[0].isIntersecting); }).observe(box);
  }

  /* ---------- 天使の窓 ---------- */
  var list = D.an.slice();
  function grid() {
    var b = $('#tnGrid'); if (!b) return; var f = 'all', fil = $('#tnFil');
    b.innerHTML = D.an.map(function (a, i) { return '<button type="button" class="aw" data-a="' + a[0] + '" style="--c:' + CAT[a[3]][2] + '"><span class="aw-p" data-w="' + a[0] + '"></span><b>' + a[1] + '</b><small>' + a[5] + '</small></button>'; }).join('') + '<div class="aw-n" id="tnNo"><h3>28人めの天使には、名前がない</h3><p>聖書の天使のほとんどは、名のりません。名前をたずねたマノアに、天使は「なぜ、名をきくのか。それは、ふしぎというのだ」と答えました(士師記13章)。</p></div>';
    fil.innerHTML = '<button type="button" class="chip" data-f="all">ぜんぶ ' + D.an.length + '</button>' + D.cat.map(function (c) { return '<button type="button" class="chip" data-f="' + c[0] + '"><i style="background:' + c[2] + '"></i>' + c[1] + ' ' + D.an.filter(function (a) { return a[3] === c[0]; }).length + '</button>'; }).join('');
    function go() { press($$('.chip', fil), function (x) { return x.dataset.f === f; }); list = D.an.filter(function (a) { return f === 'all' || a[3] === f; }); $$('.aw', b).forEach(function (x) { x.hidden = f !== 'all' && D.an[IX[x.dataset.a]][3] !== f; }); $('#tnNo').hidden = f !== 'all'; b.classList.toggle('fold', f === 'all' && !b.dataset.open); $('#tnMore').hidden = !(f === 'all' && !b.dataset.open); }
    fil.addEventListener('click', function (e) { var x = e.target.closest('.chip'); if (x) { f = x.dataset.f; go(); } });
    $('#tnMore').addEventListener('click', function () { b.dataset.open = 1; go(); });
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); e.target.innerHTML = A.draw(e.target.dataset.w); } }); }, { rootMargin: '500px' }) : null;
    $$('.aw-p', b).forEach(function (x) { if (io) io.observe(x); else x.innerHTML = A.draw(x.dataset.w); });
    go();
  }
  var dlg = $('#dlg'), body = $('#dlgBody'), now = '';
  function open(id) {
    var a = D.an[IX[id]]; if (!a) return; if (list.indexOf(a) < 0) list = D.an.slice(); now = id;
    var n = list.indexOf(a), pv = list[(n + list.length - 1) % list.length], nx = list[(n + 1) % list.length], c = CAT[a[3]];
    body.innerHTML = '<div class="dw" style="--c:' + c[2] + '"><div class="dw-p">' + A.draw(id) + '</div><div class="dw-t"><p class="dw-c"><i style="background:' + c[2] + '"></i>' + c[1] + '</p><h2>' + a[1] + '</h2><p class="en">' + a[2] + '</p>' +
      (a[6] ? '<div class="nm" aria-label="名前の分解">' + a[6].map(function (q) { return '<span><b class="he" lang="he">' + q[0] + '</b><small>' + q[1] + '</small></span>'; }).join('<i>+</i>') + '</div>' : '') + '<p class="dw-m"><small>名前の意味</small>' + a[4] + '</p></div></div>' +
      '<div class="tri"><span class="t1"><b>書物に書かれていること</b>' + a[8] + '</span><span class="t2"><b>研究でわかっていること</b>' + a[9] + '</span><span class="t3"><b>信仰・言い伝え</b>' + a[10] + '</span></div>' +
      '<div class="dw-f"><div><b>絵での見分けかた</b>' + a[11] + '</div><div><b>出てくる書物</b>' + a[7].join('、') + '</div></div>' +
      '<div class="dw-n"><button type="button" class="lk" data-a="' + pv[0] + '">← ' + pv[1] + '</button><button type="button" class="lk" data-a="' + nx[0] + '">' + nx[1] + ' →</button></div>';
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); } dlg.scrollTop = 0;
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (b) { e.preventDefault(); open(b.dataset.a); } });
  $('#dlgX').addEventListener('click', function () { dlg.close(); }); dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', function (e) { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; var n = list.indexOf(D.an[IX[now]]), m = list.length; open(list[(n + (e.key === 'ArrowRight' ? 1 : m - 1)) % m][0]); });

  /* ---------- 〜エル ---------- */
  function el() {
    var b = $('#tnEl'); if (!b) return; var t = $('#tnElT');
    t.innerHTML = D.el.map(function (q, i) { return '<button type="button" class="chip" data-i="' + i + '">' + q[3] + '</button>'; }).join('');
    function show(i) { var q = D.el[i]; press($$('.chip', t), function (x) { return +x.dataset.i === i; }); b.classList.remove('go'); void b.offsetWidth; b.innerHTML = '<div class="el-r"><span class="el-a"><b class="he" lang="he">' + q[0] + '</b><i>' + q[1] + '</i><small>' + q[2] + '</small></span><span class="el-b"><b class="he" lang="he">אל</b><i>エル</i><small>神</small></span></div><p class="el-n"><b>' + q[3] + '</b>' + q[4] + (q[5] ? '<button type="button" class="tx" data-a="' + q[5] + '">窓を見る</button>' : '') + '</p>'; b.classList.add('go'); }
    t.addEventListener('click', function (e) { var x = e.target.closest('.chip'); if (x) show(+x.dataset.i); }); show(0);
  }

  /* ---------- ことばから描く ---------- */
  function words() {
    var st = $('#tnWs'); if (!st) return; var T = $('#tnWt'), L = $('#tnWl'), go = $('#tnWgo'), all = $('#tnWall'), cur = 0, n = 0;
    T.innerHTML = S.words.map(function (w, i) { return '<button type="button" class="chip" data-i="' + i + '">' + w.t + '</button>'; }).join('');
    function paint(k) {
      n = k; var w = S.words[cur], m = w.q.length;
      $$('.lay', st).forEach(function (g, i) { g.classList.toggle('on', i < n); }); $$('button', L).forEach(function (b, i) { b.classList.toggle('on', i < n); b.setAttribute('aria-pressed', i < n); });
      go.textContent = n >= m ? 'はじめから描く' : 'つぎのことばを描く'; all.hidden = n >= m;
    }
    function show(i, k) {
      cur = i; var w = S.words[i]; press($$('.chip', T), function (x) { return +x.dataset.i === i; });
      st.innerHTML = '<svg viewBox="0 0 360 380" role="img" aria-label="' + w.s + 'のことばから描いた「' + w.t + '」">' + A.glass(A.BG[w.bg], 180, 140, 5 + i * 31, [0, 110, 200, 460], 16) + w.base + w.q.map(function (q) { return '<g class="lay">' + q[1] + '</g>'; }).join('') + '</svg>';
      $('#tnWh').innerHTML = w.t + '<small>' + w.s + '</small>'; L.innerHTML = w.q.map(function (q, j) { return '<li><button type="button" data-j="' + j + '"><i>' + (j + 1) + '</i>' + q[0] + '</button></li>'; }).join(''); $('#tnWn').textContent = w.n; void st.offsetWidth; paint(k);
    }
    T.addEventListener('click', function (e) { var x = e.target.closest('.chip'); if (x) show(+x.dataset.i, 1); });
    L.addEventListener('click', function (e) { var x = e.target.closest('button'); if (!x) return; var j = +x.dataset.j + 1; paint(j === n ? j - 1 : j); });
    go.addEventListener('click', function () { paint(n >= S.words[cur].q.length ? 0 : n + 1); }); all.addEventListener('click', function () { var m = S.words[cur].q.length; if (calm) { paint(m); return; } var f = function () { if (n < m) { paint(n + 1); setTimeout(f, 420); } }; f(); });
    show(0, 1);
  }

  /* ---------- 九階級 ---------- */
  var choirShow = function () { };
  function choirs() {
    var b = $('#tnCh'); if (!b) return; var o = 0, cur = 0, T = $('#tnOrd');
    T.innerHTML = D.ord.map(function (q, i) { return '<button type="button" class="chip" data-i="' + i + '">' + q[0] + 'の順</button>'; }).join('');
    b.innerHTML = D.ch.map(function (c, i) { return '<button type="button" class="cr" data-i="' + i + '" style="--c:' + S.CH[i] + '"><svg viewBox="-3 -4 66 66" aria-hidden="true">' + S.choir(i) + '</svg><span><b>' + c[0] + '</b><small>' + c[2] + '</small></span><em></em></button>'; }).join('');
    function lay() { var q = D.ord[o][2]; $$('.cr', b).forEach(function (r) { var i = +r.dataset.i, p = q.indexOf(i); r.style.setProperty('--p', p); r.classList.toggle('mv', o === 1 && p !== i); $('em', r).textContent = p + 1; }); press($$('.chip', T), function (x) { return +x.dataset.i === o; }); $('#tnOrdN').innerHTML = o ? '<b>' + D.ord[1][1] + '。</b>「権天使」と「力天使」の場所が、入れかわりました。ダンテは『神曲』で、「天国に来たグレゴリウスは、自分のまちがいに気づいて笑った」と書いています。' : '<b>' + D.ord[0][1] + '。</b>神に近い順に、三つずつの組。いま、いちばんよく使われる並びです。'; }
    /* せまい画面では、押した行のすぐ下に解説をひらく */
    function place(go) {
      var ci = $('#tnChI'), nar = window.matchMedia && matchMedia('(max-width:900px)').matches, q = D.ord[o][2], pc = q.indexOf(cur), h = nar ? ci.offsetHeight + 14 : 0;
      $$('.cr', b).forEach(function (r) { r.style.setProperty('--g', (q.indexOf(+r.dataset.i) > pc ? h : 0) + 'px'); });
      b.style.height = nar ? (9 * 62 + h) + 'px' : ''; ci.style.top = nar ? ((pc + 1) * 62 + 2) + 'px' : '';
      if (go && nar) ci.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
    }
    addEventListener('resize', function () { place(); });
    choirShow = function (i, go) {
      cur = i; var c = D.ch[i]; press($$('.cr', b), function (r) { return +r.dataset.i === i; });
      $('#tnChI').innerHTML = '<div class="ci-t" style="--c:' + S.CH[i] + '"><svg viewBox="-3 -4 66 66" aria-hidden="true">' + S.choir(i) + '</svg><div><p>' + c[2] + '</p><h3>' + c[0] + '<small>' + c[1] + '</small></h3></div></div><p>' + c[5] + '</p><dl><dt>ことばの意味</dt><dd>' + c[3] + '</dd><dt>名前のもと</dt><dd>' + c[4] + '</dd><dt>ダンテ『神曲』</dt><dd>' + c[6] + 'を動かす</dd></dl>'; place(go);
    };
    b.addEventListener('click', function (e) { var r = e.target.closest('.cr'); if (r) choirShow(+r.dataset.i, true); });
    T.addEventListener('click', function (e) { var x = e.target.closest('.chip'); if (x) { o = +x.dataset.i; lay(); choirShow(o ? 6 : 0); } });
    lay(); choirShow(0);
  }

  /* ---------- 七大天使の表 ---------- */
  function seven() {
    var t = $('#tnSv'); if (!t) return; var s = D.seven, W = '<svg viewBox="0 0 60 34" aria-hidden="true">' + '<g transform="translate(0 -14)">' + '<path d="M30 34C26 16 10 14 4 20c1 6 5 9 10 10-3 5 1 9 9 8 0 4 5 5 7 2 2 3 7 2 7-2 8 1 12-3 9-8 5-1 9-4 10-10-6-6-22-4-26 14Z" fill="var(--c)" stroke="' + K + '" stroke-width="2.6" stroke-linejoin="round"/></g></svg>', COL = ['#A588CC', '#4B78C8', '#74B283', '#F0B436', '#E08FAA', '#C8382B'];
    t.insertAdjacentHTML('beforeend', '<thead><tr><th scope="col">名前</th>' + s.col.map(function (c) { return '<th scope="col"><b>' + c[0] + '</b><small>' + c[1] + '</small></th>'; }).join('') + '</tr></thead><tbody>' + s.row.map(function (r, i) { return '<tr' + (i < 3 ? ' class="all"' : '') + '><th scope="row">' + (r[1] ? '<button type="button" class="tx" data-a="' + r[1] + '">' + r[0].replace(/(\(.+\))/, '<span class="pn">$1</span>') + '</button>' : r[0]) + '</th>' + r[2].split('').map(function (v, k) { return '<td style="--c:' + COL[k] + '">' + (v === '1' ? W + '<span class="vh">あり</span>' : '<i></i><span class="vh">なし</span>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>');
  }

  /* ---------- 四方の守り ---------- */
  function four() {
    var b = $('#tnF4'); if (!b) return; var T = $('#tnF4t'), P = [[50, 0], [100, 50], [50, 100], [0, 50]];
    T.innerHTML = D.four.map(function (f, i) { return '<button type="button" class="chip" data-i="' + i + '">' + f[1] + '</button>'; }).join('');
    b.innerHTML = '<svg class="f4-b" viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="150" fill="none" stroke="' + K + '" stroke-width="2.500" stroke-dasharray="2 10" stroke-linecap="round"/><path d="M200 170q17 25 80 30-63 5-80 30-17-25-80-30 63-5 80-30Z" fill="#F8D77E" stroke="' + K + '" stroke-width="2.500" stroke-linejoin="round"/></svg><div class="f4-c"></div>' + ['michael', 'gabriel', 'raphael', 'uriel'].map(function (a) { return '<button type="button" class="f4-a" data-k="' + a + '" data-a="' + a + '"><span>' + A.draw(a) + '</span><b>' + D.an[IX[a]][1] + '</b><small></small></button>'; }).join('');
    function show(i) { var f = D.four[i]; press($$('.chip', T), function (x) { return +x.dataset.i === i; }); f[2].forEach(function (a, k) { var e = $('[data-k="' + a + '"]', b); e.style.setProperty('--x', P[k][0]); e.style.setProperty('--y', P[k][1]); $('small', e).textContent = f[3][k]; }); $('.f4-c', b).textContent = f[5]; $('#tnF4n').innerHTML = '<h3>' + f[0] + '<small>' + f[1] + '</small></h3><p>' + f[4] + '</p>'; }
    T.addEventListener('click', function (e) { var x = e.target.closest('.chip'); if (x) show(+x.dataset.i); }); show(0);
  }

  /* ---------- 見分ける ---------- */
  function clue() {
    var T = $('#tnCl'); if (!T) return; var R = $('#tnClr'), on = {};
    var SP = { c0: ['熾天使(セラフィム)', '赤い翼につつまれた顔は、九階級のいちばん上。神や聖母のすぐまわりをとりまきます。'], c1: ['智天使(ケルビム)', '青い翼と顔だけの姿は、セラフィムのとなり。赤と青で、くらべてみてください。'], c2: ['座天使(トロノイ)', '目や翼のついた輪は、エゼキエルの幻から。神の玉座の足もとに描かれます。'], putto: ['プット', 'ルネサンスから広まった、子どもの天使。名前のない、にぎやかな脇役です。'], cupid: ['天使ではなく、キューピッド', '弓矢を持つ翼の子は、ローマ神話の愛の神。天使のプットと、よくまちがえられます。'] };
    function sp(k) { return k === 'putto' ? S.wingh[5]() : k === 'cupid' ? S.wingh[5]() : '<svg viewBox="-6 -8 72 76" aria-hidden="true">' + S.choir(+k[1]) + '</svg>'; }
    T.innerHTML = D.clue.map(function (c) { return '<button type="button" class="chip" data-c="' + c[0] + '">' + c[1] + '</button>'; }).join('');
    function calc() {
      press($$('.chip', T), function (x) { return !!on[x.dataset.c]; }); var sc = {}, any = 0; D.clue.forEach(function (c) { if (!on[c[0]]) return; any = 1; c[2].split(',').forEach(function (q) { q = q.split(':'); sc[q[0]] = (sc[q[0]] || 0) + +q[1]; }); });
      var o = Object.keys(sc).sort(function (a, b) { return sc[b] - sc[a]; }).slice(0, 3);
      if (!any) { R.innerHTML = '<p class="cl-0">絵のなかに見えるものを、いくつでもえらんでください。</p>'; return; }
      R.innerHTML = o.map(function (k, i) { var a = D.an[IX[k]]; return '<div class="cl-r' + (i ? '' : ' top') + '"><div class="cl-p' + (/^c\d/.test(k) ? ' em' : '') + '">' + (a ? A.draw(k) : sp(k)) + '</div><div><p>' + (i ? 'もしかすると' : 'いちばん近いのは') + '</p><h3>' + (a ? a[1] : SP[k][0]) + '</h3><p>' + (a ? a[11] : SP[k][1]) + '</p>' + (a ? '<button type="button" class="tx" data-a="' + k + '">くわしく</button>' : '') + '</div></div>'; }).join('');
    }
    T.addEventListener('click', function (e) { var x = e.target.closest('.chip'); if (x) { on[x.dataset.c] = !on[x.dataset.c]; calc(); } });
    var art = $('#tnArt'), CN = {}; D.clue.forEach(function (c) { CN[c[0]] = c[1]; });
    art.innerHTML = D.art.map(function (a) { return '<li' + (a[6] ? ' class="jp"' : '') + '><p class="ar-w">' + (a[6] ? '<em>日本で見られる</em>' : '') + a[3] + '</p><h4>《' + a[0] + '》</h4><p class="ar-y">' + a[1] + '、' + a[2] + '</p><p>' + a[5] + '</p><button type="button" class="tx" data-cl="' + a[4] + '">手がかり: ' + CN[a[4]] + '</button></li>'; }).join('');
    art.addEventListener('click', function (e) { var x = e.target.closest('[data-cl]'); if (!x) return; on = {}; on[x.dataset.cl] = 1; calc(); T.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); });
    on.lily = 1; seen(T, calc);
  }

  /* ---------- 翼のうつりかわり ---------- */
  function wingh() {
    var b = $('#tnWh7'); if (!b) return;
    b.innerHTML = D.wh.map(function (w, i) { return '<button type="button" class="wh" data-i="' + i + '"><span>' + S.wingh[i]() + '</span><b>' + w[0] + '</b></button>'; }).join('');
    function show(i, mv) { var w = D.wh[i]; press($$('.wh', b), function (x) { return +x.dataset.i === i; }); $('#tnWh7t').innerHTML = '<div><p class="wh-y">' + w[0] + '</p><h3>' + w[1] + '</h3></div><div><p>' + w[2] + '</p><p class="wh-p">見られる場所・作品: ' + w[3] + '</p></div>'; if (mv) { var x = $$('.wh', b)[i]; b.scrollTo({ left: x.offsetLeft - b.clientWidth / 2 + x.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' }); } }
    b.addEventListener('click', function (e) { var x = e.target.closest('.wh'); if (x) show(+x.dataset.i, 1); }); show(0);
  }

  /* ---------- 72の名 ---------- */
  function names72() {
    var b = $('#tnBand'); if (!b) return; var V = [D.verse[0], Array.from(D.verse[1]).reverse().join(''), D.verse[2]], N = D.n72.split('|').map(function (q) { return q.split(','); }), cur = -1, mo = $('#tnM'), da = $('#tnD');
    b.innerHTML = V.map(function (v, k) { return '<div class="bd"><small>' + ['19節', '20節を、うしろから', '21節'][k] + '</small><div class="bd-t">' + Array.from(v).map(function (c, i) { return '<span lang="he" style="--i:' + i + '">' + c + '</span>'; }).join('') + '</div></div>'; }).join('') + '<i class="bd-w"></i>';
    var ML = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    mo.innerHTML = ML.map(function (_, i) { return '<option value="' + (i + 1) + '">' + (i + 1) + '月</option>'; }).join('');
    function days() { var m = +mo.value, d = +da.value || 1; da.innerHTML = ''; for (var i = 1; i <= ML[m - 1]; i++) da.insertAdjacentHTML('beforeend', '<option value="' + i + '">' + i + '日</option>'); da.value = Math.min(d, ML[m - 1]); }
    function ord(m, d) { var o = d; for (var i = 0; i < m - 1; i++) o += ML[i]; return o; }
    function find(T, m, d) { var x = ord(m, d), best = -1, bv = -1, mx = 0, mv = -1; T.forEach(function (q, i) { var v = ord(Math.floor(q / 100), q % 100); if (v <= x && v > bv) { bv = v; best = i; } if (v > mv) { mv = v; mx = i; } }); return best < 0 ? mx : best; }
    function md(o) { o = (o - 1 + 366) % 366 + 1; for (var i = 0; i < 12; i++) { if (o <= ML[i]) return (i + 1) + '月' + o + '日'; o -= ML[i]; } }
    function range(T, i) { var a = T[i], e = T[(i + 1) % 72]; return md(ord(Math.floor(a / 100), a % 100)) + '〜' + md(ord(Math.floor(e / 100), e % 100) - 1); }
    function show(i, from) {
      cur = i; b.style.setProperty('--n', i); $$('.bd-t span', b).forEach(function (s, k) { s.classList.toggle('on', k % 72 === i); }); var q = N[i], e = q[2] === '1' ? 'אל' : 'יה', other = '';
      if (from) { var j = find(D.dB, from[0], from[1]); other = j === i ? '3月20日からはじまる表でも、同じ名前です。' : '3月20日からはじまる別の表では、' + (j + 1) + '番めの「' + N[j][0] + '」になります。'; }
      $('#tnNr').innerHTML = '<p class="nr-n">' + (i + 1) + '<small>/72</small></p><div class="nr-h"><b class="he" lang="he">' + V[0][i] + V[1][i] + V[2][i] + '</b><i>+</i><b class="he e" lang="he">' + e + '</b></div><h3>' + q[0] + '<small>' + q[1] + '</small></h3><p>3月21日からはじまる表では、<b>' + range(D.dA, i) + '</b></p><p class="small">' + other + '</p>';
      $$('#tnAll button').forEach(function (x, k) { x.classList.toggle('on', k === i); });
    }
    function byDate() { show(find(D.dA, +mo.value, +da.value), [+mo.value, +da.value]); }
    mo.addEventListener('change', function () { days(); byDate(); }); da.addEventListener('change', byDate);
    $('#tnPrev').addEventListener('click', function () { show((cur + 71) % 72); }); $('#tnNext').addEventListener('click', function () { show((cur + 1) % 72); });
    $('#tnAll').innerHTML = N.map(function (q, i) { return '<button type="button" data-n="' + i + '"><b class="he" lang="he">' + V[0][i] + V[1][i] + V[2][i] + '</b><span>' + (i + 1) + ' ' + q[0] + '</span><small>' + range(D.dA, i) + '</small></button>'; }).join('');
    $('#tnAll').addEventListener('click', function (e) { var x = e.target.closest('[data-n]'); if (x) { show(+x.dataset.n); $('#tnNr').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); } });
    var t = new Date(); mo.value = t.getMonth() + 1; days(); da.value = t.getDate(); show(0); seen(b, function () { setTimeout(byDate, calm ? 0 : 500); }, '-80px');
  }

  /* ---------- 物語・読みもの・年表・天使の日 ---------- */
  function rest() {
    var b = $('#tnSt'); if (b) b.innerHTML = D.st.map(function (s) { return '<li>' + S.story[s[0]]() + '<div><h3>' + s[1] + '</h3><p class="st-r">' + s[2] + '</p><p>' + s[3] + '</p></div></li>'; }).join('');
    b = $('#tnRd'); if (b) { b.innerHTML = D.rd.map(function (r) { return '<div class="rd t' + r[0] + '"><h3>' + r[1] + '</h3><p>' + r[2] + '</p>' + (r[3] ? '<a href="' + r[3] + '">' + r[4] + ' →</a>' : '') + '</div>'; }).join(''); $('#tnRdM').addEventListener('click', function () { b.classList.remove('fold'); this.hidden = true; }); }
    b = $('#tnTl'); if (b) b.innerHTML = D.tl.map(function (t) { return '<li><b>' + t[0] + '</b><span>' + t[1] + '</span></li>'; }).join('');
    b = $('#tnDay'); if (b) {
      var t = new Date(), y = t.getFullYear(), z = new Date(y, t.getMonth(), t.getDate()), q = D.day.map(function (d) { var x = new Date(y, d[0] - 1, d[1]); if (x < z) x = new Date(y + 1, d[0] - 1, d[1]); return Math.round((x - z) / 864e5); }), m = Math.min.apply(0, q);
      b.innerHTML = D.day.map(function (d, i) { return '<li' + (q[i] === m ? ' class="nx"' : '') + '><p class="dy"><b>' + d[0] + '</b>月<b>' + d[1] + '</b>日</p><h3>' + d[2] + '</h3><p>' + d[3] + '</p>' + (q[i] === m ? '<em>' + (m ? 'つぎの天使の日まで、あと' + m + '日' : 'きょうです') + '</em>' : '') + '</li>'; }).join('');
    }
  }
  [hero, grid, el, words, choirs, seven, four, clue, wingh, names72, rest].forEach(function (f) { try { f(); } catch (e) { if (window.console) console.error(e); } });
  var hs = location.hash.slice(1); if (IX[hs] != null) open(hs);
})();
