(function () {
  'use strict';
  var D = window.SD, K = window.SKY, O = D.ORDER, $ = function (s) { return document.querySelector(s); }, KEY = 'myon-starseed-v2';
  var STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function nm(k) { return D.STAR[k].s || D.STAR[k].n; }
  function src(k) { var s = D.SRC[k]; return '<a href="' + s[2] + '" target="_blank" rel="noopener">' + s[1] + '</a>'; }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* 残せなくても診断はできる */ } }

  // ---- 質問をひとつの列にする ----
  var STEPS = D.QS.map(function (q) { return { t: 's', q: q[0], a: q[1] }; })
    .concat(D.QR.map(function (q) { return { t: 'r', q: q[0], a: q[1] }; }))
    .concat(D.QF.map(function (q) { return { t: 'f', q: q[0], a: q[1].map(function (x, i) { return [i, x]; }) }; }));
  var CH = { s: ['第1章', '星の記憶'], r: ['第2章', '地球での役割'], f: ['第3章', '地球とのなじみ'] };
  var ans = [], tie = null, seed = 1, mode = 'intro', cur = null, busy = false;

  // ---- 計算 ----
  function count(a, from, keys) { var c = {}; keys.forEach(function (k) { c[k] = 0; }); a.slice(from, from + (keys === O ? 14 : 4)).forEach(function (k) { c[k]++; }); return c; }
  function duel(a, x, y) { var n = 0; D.QS.forEach(function (q, i) { var ks = q[1].map(function (v) { return v[0]; }); if (ks.indexOf(x) > -1 && ks.indexOf(y) > -1) n += a[i] === x ? 1 : a[i] === y ? -1 : 0; }); return n; }
  function rank(a, first) { var c = count(a, 0, O); return O.slice().sort(function (x, y) { return (y === first) - (x === first) || c[y] - c[x] || duel(a, y, x) || O.indexOf(x) - O.indexOf(y); }); }
  function topTie(a) { var c = count(a, 0, O), m = Math.max.apply(null, O.map(function (k) { return c[k]; })); return O.filter(function (k) { return c[k] === m; }); }
  function calc(a, first) {
    var r = rank(a, first), c = count(a, 0, O), rc = count(a, 14, D.ROLES), ro = D.ROLES.slice().sort(function (x, y) { return rc[y] - rc[x] || a.lastIndexOf(y) - a.lastIndexOf(x); }), fit = a.slice(18, 22).reduce(function (p, v) { return p + v; }, 0);
    return { a: a, first: first, r: r, c: c, main: r[0], sub: r[1], far: r[6], role: ro[0], fit: fit, lv: fit < 5 ? 0 : fit < 9 ? 1 : 2 };
  }
  function mix(x, y) { return D.MIX[x + '-' + y] || D.MIX[y + '-' + x]; }
  function code(a, first) { return a.slice(0, 14).map(function (k) { return O.indexOf(k); }).join('') + a.slice(14, 18).map(function (k) { return D.ROLES.indexOf(k); }).join('') + a.slice(18, 22).join('') + (first ? O.indexOf(first) : ''); }
  function decode(s) {
    if (!/^[0-6]{14}[0-3]{8}[0-6]?$/.test(s || '')) return null;
    var a = s.split('').map(Number), ok = true, l = a.slice(0, 14).map(function (n, i) { if (!D.QS[i][1].some(function (v) { return v[0] === O[n]; })) ok = false; return O[n]; });
    var first = a.length > 22 ? O[a[22]] : null; l = l.concat(a.slice(14, 18).map(function (n) { return D.ROLES[n]; }), a.slice(18, 22));
    if (!ok || (first && topTie(l).indexOf(first) < 0)) return null; return calc(l, first);
  }

  // ---- 星空 ----
  var cv = $('#sky'), cx = cv.getContext('2d'), t0 = performance.now(), grow = 1, growAt = 0, lit = null, litAt = 0, vis = true, need = true;
  var DEMO = ['ple', 'sir', 'and', 'gai', 'lyr', 'ple', 'arc', 'ori', 'ple', 'and', 'sir', 'gai', 'lyr', 'arc'], demoN = STILL ? 14 : 3, demoAt = 0;
  function lead(from, keys, a) { var c = {}, b = null; a.slice(from).forEach(function (k) { c[k] = (c[k] || 0) + 1; }); keys.forEach(function (k) { if (c[k] && (!b || c[k] > c[b])) b = k; }); return b; }
  function frame(now) {
    if (!vis && !need) return; need = false;
    var r = cv.getBoundingClientRect(), dp = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * dp), h = Math.round(r.height * dp); if (!w || !h) return;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    var o = { w: w, h: h, t: STILL ? 0 : (now - t0) / 1000, picks: [], grow: STILL ? 1 : Math.min(1, (now - growAt) / 800) };
    if (mode === 'intro') { if (!STILL && now - demoAt > 1500) { demoAt = now; demoN = demoN >= 14 ? 3 : demoN + 1; growAt = now; } o.picks = DEMO.slice(0, demoN); }
    else if (cur) { o.picks = cur.a.slice(0, 14); o.role = cur.role; o.fit = cur.fit; o.main = cur.main; if (litAt && !STILL) { o.lit = Math.min(1, (now - litAt) / 1800); o.grow = 1; } }
    else { o.picks = ans.slice(0, 14); if (ans.length > 14) o.role = lead(14, D.ROLES, ans.slice(0, 18)); if (ans.length > 18) { var f = ans.slice(18); o.fit = f.reduce(function (p, v) { return p + v; }, 0) / f.length * 4; } if (ans.length > 14) o.grow = 1; }
    K.chart(cx, o);
  }
  (function loop(now) { if (!STILL) requestAnimationFrame(loop); frame(now || performance.now()); })();
  function redraw() { need = true; if (STILL) frame(performance.now()); }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(cv);
  addEventListener('resize', redraw); if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);

  // ---- 進行 ----
  var stage = $('#stage'), panel = $('#panel');
  function order(n, i) { var a = [0, 1, 2, 3].slice(0, n), s = seed * 31 + i * 17 + 5; for (var j = n - 1; j > 0; j--) { s = (s * 16807) % 2147483647; var k = s % (j + 1), x = a[j]; a[j] = a[k]; a[k] = x; } return a; }
  function dots(i) { return '<div class="dots" aria-hidden="true">' + STEPS.map(function (s, n) { return '<i class="' + (n < i ? 'on' : n === i ? 'now' : '') + (n === 14 || n === 18 ? ' gap' : '') + '"></i>'; }).join('') + '</div>'; }
  function swap(html, focus) { panel.classList.remove('in'); panel.innerHTML = html; void panel.offsetWidth; panel.classList.add('in'); if (focus) { var h = panel.querySelector('[tabindex="-1"]'); if (h) h.focus({ preventScroll: true }); } }
  function topOf(el, gap) { var y = el.getBoundingClientRect().top; if (y < 0 || y > innerHeight * .35) scrollTo({ top: scrollY + y - (gap || 10), behavior: STILL ? 'auto' : 'smooth' }); }
  function ask() {
    var i = ans.length; if (i >= STEPS.length) return settle();
    var s = STEPS[i], c = CH[s.t], od = s.t === 'f' ? [0, 1, 2, 3] : order(4, i);
    swap('<p class="qc"><b>' + c[0] + '</b>' + c[1] + '<span>' + (i + 1) + ' / ' + STEPS.length + '</span></p>' + dots(i) + '<h2 class="qh" tabindex="-1">' + s.q + '</h2><div class="qa" role="group" aria-label="答え">' + od.map(function (n, j) { return '<button type="button" data-a="' + n + '"><i>' + (j + 1) + '</i><span>' + s.a[n][1] + '</span></button>'; }).join('') + '</div><button type="button" class="qb" id="back">' + (i ? '← ひとつ戻る' : '← やめる') + '</button>', true);
  }
  function settle() {
    var tt = topTie(ans);
    if (tt.length > 1 && !tie) {
      swap('<p class="qc"><b>最後の問い</b>' + tt.length + 'つの星が、同じ強さで光っています</p>' + dots(STEPS.length) + '<h2 class="qh" tabindex="-1">目を閉じて。いちばん近くに感じる光は?</h2><div class="qa" role="group" aria-label="答え">' + tt.map(function (k, j) { return '<button type="button" data-tie="' + k + '"><i>' + (j + 1) + '</i><span>' + D.TIE[k] + '</span></button>'; }).join('') + '</div><button type="button" class="qb" id="back">← ひとつ戻る</button>', true); return;
    }
    var res = calc(ans.slice(), tie), st = load(), cd = code(ans, tie), n = K.jst(Date.now());
    st.log = [{ k: cd, d: n.mo + '月' + n.d + '日' }].concat((st.log || []).filter(function (x) { return x.k !== cd; })).slice(0, 5); st.todo = {}; save(st);
    try { history.replaceState(null, '', '#k=' + cd); } catch (e) { /* 何もしない */ }
    show(res, false);
  }
  function start() { ans = []; tie = null; cur = null; litAt = 0; mode = 'quiz'; seed = 1 + Math.floor(Math.random() * 9999); $('#result').hidden = true; stage.className = 'stage quiz'; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* 何もしない */ } ask(); topOf(stage); redraw(); }
  function intro() { mode = 'intro'; ans = []; tie = null; cur = null; stage.className = 'stage'; $('#result').hidden = true; swap(INTRO); past(); redraw(); }
  function choose(b) {
    if (busy) return; busy = true; b.classList.add('sel'); var i = ans.length;
    if (b.dataset.tie) tie = b.dataset.tie; else { ans.push(STEPS[i].t === 'f' ? +b.dataset.a : STEPS[i].a[+b.dataset.a][0]); if (i < 14) growAt = performance.now(); }
    redraw(); setTimeout(function () { busy = false; ask(); }, STILL ? 60 : 340);
  }
  panel.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'start' || b.id === 'again') return start();
    if (b.dataset.a || b.dataset.tie) return choose(b);
    if (b.id === 'back' && !busy) { if (!ans.length) return intro(); ans.pop(); tie = null; ask(); redraw(); }
    if (b.dataset.k) { var r = decode(b.dataset.k); if (r) { try { history.replaceState(null, '', '#k=' + b.dataset.k); } catch (x) { /* 何もしない */ } show(r, false); } }
    if (b.id === 'forget') { save({}); past(); }
  });
  document.addEventListener('keydown', function (e) {
    if (mode !== 'quiz' || cur || e.metaKey || e.ctrlKey || e.altKey) return; var r = stage.getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight - 80) return;
    if (/^[1-7]$/.test(e.key)) { var b = panel.querySelectorAll('.qa button')[+e.key - 1]; if (b) b.click(); }
    if (e.key === 'Backspace' || e.key === 'ArrowLeft') { var k = $('#back'); if (k) { e.preventDefault(); k.click(); } }
  });
  var INTRO = panel.innerHTML;
  function title(r) { return nm(r.main) + 'の' + D.ROLE[r.role].n; }
  function past() {
    var l = load().log || [], el = $('#past'); if (!el) return;
    el.innerHTML = l.length ? '<span>前に出た星</span>' + l.slice(0, 3).map(function (x) { var r = decode(x.k); return r ? '<button type="button" data-k="' + x.k + '">' + title(r) + '<small>' + esc(x.d) + '</small></button>' : ''; }).join('') + '<button type="button" id="forget" class="fg">消す</button>' : '';
  }

  // ---- 今夜の空 ----
  var city = Math.max(0, Math.min(7, load().city == null ? 2 : load().city | 0));
  function sky(k) {
    var s = D.STAR[k].sky, r = K.tonight(k, city, Date.now()), y = new Date().getFullYear(), o = '<div class="tn-h"><b>' + (s.sun ? 'つぎの日の出' : '今夜の' + (k === 'ori' ? 'オリオン' : k === 'lyr' ? 'ヴェガ' : D.STAR[k].n)) + '</b><label>見る場所 <select data-city="' + k + '">' + K.CITY.map(function (c, i) { return '<option value="' + i + '"' + (i === city ? ' selected' : '') + '>' + c[0] + '</option>'; }).join('') + '</select></label></div>';
    if (s.sun) return o + '<div class="tn-b">' + dial(r ? r.az : 90, 0) + '<p><strong>' + (r ? K.hm(r.ms) + 'ごろ、' + K.dir(r.az) : '') + '</strong>あなたの星は、足の下。いちばん近い恒星、太陽が昇る方角です。いまあたっている日ざしは、約8分19秒前に太陽を出た光です。</p></div>';
    var light = s.ly > 1e5 ? '今夜届くのは、約250万年前に出た光。' + s.w + 'です。' : '今夜届くのは、' + (s.ly < 100 ? Math.floor(y - s.ly) + '年ごろ' : '約' + s.ly + '年前、' + s.w) + 'に星を出た光です。';
    if (r.none) return o + '<div class="tn-b">' + dial(null) + '<p><strong>今夜は、おやすみ</strong>この時期は、夜のあいだに高く昇りません。夜9時ごろに高く見えるのは、' + r.mo + '月ごろ。' + light + '</p></div>';
    var j = K.jst(r.ms), h = j.h; return o + '<div class="tn-b">' + dial(r.az, r.al) + '<p><strong>' + (h < 12 ? '明けがた' : '') + K.hm(r.ms) + 'ごろ、' + (r.al > 80 ? 'ほぼ真上' : K.dir(r.az) + 'の、' + K.word(r.al)) + '</strong>目印は、' + s.t + '。' + light + '</p></div>';
  }
  // 空のまるい地図。外側が地平線、まんなかが真上
  function dial(az, al) {
    var o = '<svg class="dial" viewBox="0 0 130 130" aria-hidden="true"><circle cx="65" cy="65" r="50" fill="#17152F" stroke="#8FBF7F" stroke-width="3"/><circle cx="65" cy="65" r="25" fill="none" stroke="#fff" opacity=".25" stroke-dasharray="2 4"/><g fill="#fff" font-size="12" font-weight="700" text-anchor="middle"><text x="65" y="11">北</text><text x="65" y="129">南</text><text x="7" y="69">東</text><text x="123" y="69">西</text></g>';
    if (az != null) { var q = 50 * (90 - al) / 90, x = 65 - Math.sin(az * Math.PI / 180) * q, y = 65 - Math.cos(az * Math.PI / 180) * q; o += '<path d="M65 65L' + x.toFixed(1) + ' ' + y.toFixed(1) + '" stroke="#F5D66D" stroke-width="1.6" stroke-dasharray="3 3"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="9" fill="#F5D66D" opacity=".3"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4.6" fill="#F5D66D"/>'; }
    return o + '</svg>';
  }
  document.addEventListener('change', function (e) {
    var s = e.target; if (s.dataset && s.dataset.city) { city = +s.value; var st = load(); st.city = city; save(st); document.querySelectorAll('[data-sky]').forEach(function (b) { b.innerHTML = sky(b.dataset.sky); }); var n = document.querySelector('[data-sky="' + s.dataset.city + '"] select'); if (n) n.focus(); }
    if (s.dataset && s.dataset.todo) { var a = load(); a.todo = a.todo || {}; a.todo[s.dataset.todo] = s.checked ? 1 : 0; save(a); }
  });

  // ---- 部品 ----
  function voices(l) { return '<ul class="vo">' + l.map(function (v) { return '<li><b>' + D.SRC[v[0]][0] + '</b><p>' + v[1] + '</p><small>' + src(v[0]) + '</small></li>'; }).join('') + '</ul>'; }
  function cells(t) { return '<dl class="cel"><div><dt>人とのつきあい</dt><dd>' + t.love + '</dd></div><div><dt>仕事と学び</dt><dd>' + t.work + '</dd></div><div><dt>しんどい日の戻りかた</dt><dd>' + t.rest + '</dd></div></dl>'; }

  // ---- 結果 ----
  function show(r, shared) {
    cur = r; mode = 'quiz'; litAt = performance.now(); growAt = 0; stage.className = 'stage done';
    var t = D.STAR[r.main], u = D.STAR[r.sub], m = mix(r.main, r.sub), ro = D.ROLE[r.role], f = D.FIT[r.lv];
    swap('<p class="qc"><b>' + (shared ? 'とどいた結果' : 'あなたの星座') + '</b></p><h2 class="rt" tabindex="-1"><span>' + nm(r.main) + 'の</span><span>' + ro.n + '</span></h2><p class="rl">' + D.LINE[r.main][r.role] + '</p><ul class="rk"><li><small>ふるさとの星</small>' + nm(r.main) + '</li><li><small>もうひとつの星</small>' + nm(r.sub) + '</li><li><small>地球での役割</small>' + ro.n + '</li><li><small>地球とのなじみ</small>' + f.n + '</li></ul><div class="hero-btns"><button type="button" class="btn" id="more">くわしく読む</button><button type="button" class="btn btn-ghost" id="again">' + (shared ? '自分も診断する' : 'もう一度') + '</button></div>', true);
    var todo = load().todo || {}, tr = t.tries.concat(f.tries), far = D.STAR[r.far];
    $('#result').innerHTML =
      '<h2 class="sec"><span class="en">Your Reading</span>' + title(r) + 'の、くわしい話</h2>' +
      '<div class="r1" style="--c:' + t.c + '"><div class="r1-a">' + K.art(r.main, 132) + '<p class="en">' + t.en + '</p><h3>' + t.n + '</h3><p class="cat">' + t.cat + '</p></div><div class="r1-b"><p class="big">' + t.self + '</p><h4>あなたの手のなかにあるもの</h4><ul class="gf">' + t.gift.map(function (g) { return '<li>' + g + '</li>'; }).join('') + '</ul><p class="sn"><b>つまずきやすいところ</b>' + t.snag + '</p></div></div>' + cells(t) + '<p class="go"><span>気が合いやすい星 <b>' + nm(t.good) + '</b></span><span>刺激をくれる星 <b>' + nm(t.spark) + '</b></span></p>' +
      '<p class="mi"><small>魂の役目を、ひとことで言うなら</small>' + t.mis + '</p>' +
      '<div class="r2"><div class="mx" style="--c:' + t.c + ';--d:' + u.c + '"><div class="mx-a">' + K.art(r.main, 74) + '<i>×</i>' + K.art(r.sub, 74) + '</div><small>ふたつの星がまざると</small><h3>' + m[0] + '</h3><p>' + m[1] + '</p><h4>' + nm(r.sub) + 'から、もらったもの</h4><ul class="gf"><li>' + u.gift[0] + '</li><li>' + u.gift[1] + '</li></ul><p class="sr">シンシア・A・モーガンは、いくつもの星にひかれるのは迷いではなく、「真実がいくつもの声で話している」のだと書きます。(' + src('morgan') + ')</p></div>' +
      '<div class="ro"><canvas class="sg" width="240" height="190" data-role="' + r.role + '" aria-hidden="true"></canvas><small>地球での役割</small><h3>' + ro.n + '</h3><p class="cat">' + ro.cat + '</p><p>' + ro.t + '</p><p class="sr">' + D.SRC[ro.v[0]][0] + 'は、' + ro.v[1] + '(' + src(ro.v[0]) + ')</p></div></div>' +
      '<div class="ft"><div><small>地球とのなじみ</small><h3>' + f.n + '</h3><div class="mt" role="img" aria-label="12のうち' + r.fit + '"><i style="left:' + (4 + r.fit / 12 * 92) + '%"></i><span>空</span><span>地面</span></div></div><div><p>' + f.t + '</p><p class="sr">' + D.SRC[f.v[0]][0] + 'は、' + f.v[1] + '(' + src(f.v[0]) + ')</p>' + (f.care ? '<p class="care">居場所のなさや、さびしさが長くつづいてつらいときは、星のせいにせず、身近な人や相談窓口、専門家に話してください。</p>' : '') + '</div></div>' +
      '<div class="r3"><div class="td"><h3>今週の、小さなためしごと</h3><p>気になったものだけ、どうぞ。</p>' + tr.map(function (x, i) { return '<label><input type="checkbox" data-todo="' + i + '"' + (!shared && todo[i] ? ' checked' : '') + '><span>' + x + '</span></label>'; }).join('') + '</div><div class="tn" data-sky="' + r.main + '">' + sky(r.main) + '</div></div>' +
      '<h3 class="h3">海外の語り手は、' + nm(r.main) + 'をこう語る</h3>' + voices(t.voice) +
      '<div class="r4"><div class="br"><h3>14の質問で、選んだ星</h3>' + r.r.map(function (k) { return '<div><span>' + nm(k) + '</span><i><b style="width:' + r.c[k] / 8 * 100 + '%;background:' + D.STAR[k].c + '"></b></i><em>' + r.c[k] + '</em></div>'; }).join('') + '<p class="small">どの星も、答えのなかに8回ずつ出てきます。</p></div>' +
      '<details class="fr"><summary><small>この診断を、うたがってみる</small>いちばん遠い星の文も、読んでみる</summary><div><p><b>' + nm(r.far) + '</b>' + far.self + '</p><p>こちらも、少し当たっている気がしませんか。だれにでも合うことを言われると、「自分のことだ」と感じやすい心のくせがあり、心理学では<b>フォアラー効果(バーナム効果)</b>とよばれます。だからこの結果は、正解ではなく、自分を考えるための鏡として使ってください。</p></div></details></div>' +
      '<div class="ac"><button type="button" class="btn" id="png">星座を画像で保存</button><button type="button" class="btn btn-ghost" id="link">結果のリンクをコピー</button><button type="button" class="btn btn-ghost" id="again2">もう一度、診断する</button></div><p class="msg" id="msg" role="status"></p><p class="small">結果は、この端末のなかだけに残ります。リンクを送ると、受けとった人は同じ結果を見られます(選んだ答えの番号がふくまれます)。</p>';
    $('#result').hidden = false; signs(); topOf(stage); redraw();
  }
  function signs() { document.querySelectorAll('canvas.sg').forEach(function (c) { var x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 190); g.addColorStop(0, '#17152F'); g.addColorStop(1, '#6B4F86'); x.fillStyle = g; x.fillRect(0, 0, 240, 190); x.fillStyle = '#17152F'; x.beginPath(); x.moveTo(0, 190); x.lineTo(0, 168); x.quadraticCurveTo(120, 146, 240, 168); x.lineTo(240, 190); x.fill(); x.fillStyle = '#fff';[[30, 30], [70, 60], [190, 26], [215, 80], [120, 22], [24, 96]].forEach(function (p) { x.beginPath(); x.arc(p[0], p[1], 1.6, 0, 7); x.fill(); }); K.sign(x, c.dataset.role, 120, 162, 52); }); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'again2') start();
    if (b.id === 'more') $('#result').scrollIntoView({ behavior: STILL ? 'auto' : 'smooth', block: 'start' });
    if (b.id === 'link') copy(location.origin + location.pathname + '#k=' + code(cur.a, cur.first));
    if (b.id === 'png') png(cur);
  });
  function msg(t) { var m = $('#msg'); if (m) m.textContent = t; }
  function copy(t) {
    function ok() { msg('リンクをコピーしました。'); }
    function old() { var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); var r = false; try { r = document.execCommand('copy'); } catch (e) { /* 下で知らせる */ } a.remove(); if (r) ok(); else msg('コピーできませんでした。アドレス欄のリンクをお使いください。'); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, old); else old();
  }
  // 画像: 縦1080×1350
  function poster(r) {
    var c = document.createElement('canvas'), x = c.getContext('2d'), W = 1080, H = 1350; c.width = W; c.height = H;
    x.fillStyle = '#FBF7EE'; x.fillRect(0, 0, W, H); x.save(); x.beginPath(); if (x.roundRect) x.roundRect(48, 48, W - 96, 900, 36); else x.rect(48, 48, W - 96, 900); x.clip(); x.translate(48, 48);
    K.chart(x, { w: W - 96, h: 900, t: 0, picks: r.a.slice(0, 14), role: r.role, fit: r.fit, main: r.main }); x.restore(); x.strokeStyle = '#2A2321'; x.lineWidth = 6; x.beginPath(); if (x.roundRect) x.roundRect(48, 48, W - 96, 900, 36); else x.rect(48, 48, W - 96, 900); x.stroke();
    var F = '"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif', T = title(r), z = 84; x.fillStyle = '#2A2321'; x.textAlign = 'left'; x.font = '900 ' + z + 'px ' + F; while (x.measureText(T).width > W - 120 && z > 40) { z -= 2; x.font = '900 ' + z + 'px ' + F; } x.fillText(T, 60, 1062);
    var L = D.LINE[r.main][r.role]; z = 36; x.font = '700 ' + z + 'px ' + F; while (x.measureText(L).width > W - 120) { z -= 1; x.font = '700 ' + z + 'px ' + F; } x.fillText(L, 60, 1134);
    x.font = '700 28px ' + F; x.fillStyle = '#6f6662'; x.fillText('もうひとつの星 ' + nm(r.sub) + '  /  ' + D.FIT[r.lv].n, 60, 1194);
    x.fillStyle = '#E5502E'; x.font = '44px Shrikhand,Georgia,serif'; x.fillText('Myon', 60, 1290); x.fillStyle = '#6f6662'; x.font = '700 24px ' + F; x.textAlign = 'right'; x.fillText('スターシード診断  spirit.u-aim.com/apps/starseed/', W - 60, 1288); return c;
  }
  function png(r) {
    msg('画像をつくっています。'); var t = title(r) + D.LINE[r.main][r.role] + 'もうひとつの星スターシード診断' + D.FIT[r.lv].n + O.map(nm).join(''), go = function () {
      poster(r).toBlob(function (b) { if (!b) return msg('画像をつくれませんでした。'); var u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'myon-starseed.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); msg('画像を保存しました。'); }, 'image/png');
    };
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('900 40px "Zen Kaku Gothic New"', t), document.fonts.load('700 40px "Zen Kaku Gothic New"', t), document.fonts.load('40px Shrikhand', 'Myon')]).then(go, go); else go();
  }

  // ---- 星の図鑑 ----
  $('#tabs').innerHTML = O.map(function (k, i) { return '<button type="button" role="tab" id="tab-' + k + '" aria-controls="p-' + k + '" aria-selected="' + !i + '" tabindex="' + (i ? -1 : 0) + '" data-tab="' + k + '" style="--c:' + D.STAR[k].c + '">' + K.art(k, 60) + '<b>' + nm(k) + '</b></button>'; }).join('');
  $('#pans').innerHTML = O.map(function (k, i) {
    var t = D.STAR[k];
    return '<article class="pan" role="tabpanel" id="p-' + k + '" aria-labelledby="tab-' + k + '" style="--c:' + t.c + '"' + (i ? ' hidden' : '') + '><div class="pn-a"><p class="en">' + t.en + '</p><h3>' + t.n + '</h3><p class="cat">' + t.cat + '</p><p>' + t.self + '</p><p class="sn"><b>つまずきやすいところ</b>' + t.snag + '</p><p class="go"><span>気が合いやすい <b>' + nm(t.good) + '</b></span><span>刺激をくれる <b>' + nm(t.spark) + '</b></span></p><h4>海外の語り手の話</h4>' + voices(t.voice) + '</div><div class="pn-b"><div class="fact"><b>天文学で見ると</b><p>' + t.astro + '</p></div><div class="my"><b>神話と伝承</b><p>' + t.myth + '</p></div><div class="tn" data-sky="' + k + '">' + sky(k) + '</div></div></article>';
  }).join('');
  function tab(k, fo) { O.forEach(function (x) { var b = $('#tab-' + x), on = x === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#p-' + x).hidden = !on; if (on && fo) b.focus(); }); }
  $('#tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) tab(b.dataset.tab); });
  $('#tabs').addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], b = e.target.closest('[data-tab]'); if (d && b) { e.preventDefault(); tab(O[(O.indexOf(b.dataset.tab) + d + 7) % 7], true); } });

  // ---- くらべる ----
  $('#counts').innerHTML = D.COUNT.map(function (c) { var o = ''; for (var i = 0; i < 100; i++) o += '<i' + (i < c[1] ? ' class="on"' : '') + '></i>'; return '<div><div class="hun" role="img" aria-label="100人のうち' + (c[1] || '1人より少ない') + '">' + o + '</div><p class="hn">' + c[2] + '</p><b>' + D.SRC[c[0]][0] + '</b><p>' + c[3] + '</p><small>' + src(c[0]) + '</small></div>'; }).join('');
  $('#matrix').innerHTML = '<thead><tr><th scope="col">語り手</th>' + D.MATC.map(function (m) { return '<th scope="col">' + m + '</th>'; }).join('') + '</tr></thead><tbody>' + D.MAT.map(function (r) { return '<tr><th scope="row">' + D.SRC[r[0]][0] + (r[2] ? '<small>ほかに ' + r[2] + '</small>' : '') + '</th>' + r[1].map(function (v, i) { return '<td data-l="' + D.MATC[i] + '" class="v' + v + '">' + (v === 2 ? '<span class="vh">あげている</span>' : v ? '<span class="vh">別の話で登場</span>' : '<span class="vh">なし</span>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  $('#who').innerHTML = D.WHO.map(function (w) { return '<li><b>' + D.SRC[w[0]][0] + '</b><small>' + w[1] + '</small><p>' + w[2] + '</p><span>' + src(w[0]) + '</span></li>'; }).join('');
  $('#hist').innerHTML = D.HIST.map(function (h) { return '<li><time>' + h[0] + '</time><p>' + h[1] + ' <small>' + src(h[2]) + '</small></p></li>'; }).join('');

  // ---- リンクで開かれたとき ----
  past(); var m0 = /#k=(\d+)/.exec(location.hash), r0 = m0 && decode(m0[1]); if (r0) show(r0, !(load().log || []).some(function (x) { return x.k === m0[1]; }));
  addEventListener('hashchange', function () { var m = /#k=(\d+)/.exec(location.hash), r = m && decode(m[1]); if (r) show(r, true); });
  window.SSD = { calc: calc, decode: decode, code: code, topTie: topTie, poster: poster };
})();
