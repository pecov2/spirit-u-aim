/* 予言図鑑 */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var Y = window.YS, D = window.YD, S = {}, L = {}, calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  D.S.forEach(function (s, i) { S[s[0]] = { id: s[0], n: s[1], en: s[2], y: s[3], g: s[4].split(' '), w: s[5], t1: s[6], t2: s[7], t3: s[8], app: s[9], i: i, ls: [] }; });
  D.L.forEach(function (l, i) { var o = L[l[0]] = { id: l[0], s: l[1], t: l[2], q: l[3], r: l[4], rl: l[5], e: l[6], el: l[7], k: l[8], kl: l[9], ty: l[10], n: l[11], src: l[12], i: i }; S[l[1]].ls.push(o); });
  var LS = D.L.map(function (l) { return L[l[0]]; }), SS = D.S.map(function (s) { return S[s[0]]; });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function press(list, f) { list.forEach(function (b) { var v = !!f(b); b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); }); }
  function stamp(id, sm) { var s = S[id]; return '<span class="st' + (sm ? ' sm' : '') + '"><span class="st-p">' + Y.art(id) + (sm ? '' : '<span class="st-n"><b>' + s.n + '</b><i>' + s.y + '</i></span>') + '</span></span>'; }
  function span(d) { var a = Math.abs(d); return a < 1.5 ? 'およそ' + Math.max(1, Math.round(a * 12)) + 'か月' : Math.round(a) + '年'; }
  function gap(l) { if (l.r === null || l.e === null) return ''; var d = l.e - l.r; if (l.ty === 'wait') return 'あと' + (Math.round(l.e) - new Date().getFullYear()) + '年'; if (l.id === 'v1') return '亡くなってから12年後の文'; return 'できごとの' + span(d) + (d >= 0 ? 'まえ' : 'あと'); }
  function yl(l) { return l.r === null ? '?' : l.r < 0 ? '前' + (-Math.round(l.r)) : Math.floor(l.r); }

  /* ---------- 入口: 時の便 ---------- */
  var BR = [[-600, .035], [0, .105], [700, .175], [1000, .215], [1500, .315], [1700, .4], [1850, .505], [1900, .585], [1950, .7], [2000, .83], [2030, .905], [5100, .975]];
  function pos(y) { var i; if (y <= BR[0][0]) return BR[0][1]; for (i = 1; i < BR.length; i++) if (y <= BR[i][0]) return BR[i - 1][1] + (y - BR[i - 1][0]) / (BR[i][0] - BR[i - 1][0]) * (BR[i][1] - BR[i - 1][1]); return .985; }
  var ST = $('#ygStage'), AR = LS.filter(function (l) { return l.r !== null && l.e !== null; }), V = null, arcs = [], fly = [], cur = 0, tmr, on = true;
  function curve(l, v) {
    var A = v ? 540 : 1040, ax = v ? 128 : 208, a = pos(l.r) * A, b = pos(l.e) * A, up = l.e >= l.r, dx = Math.abs(b - a), k = l.i * 7 % 26, h = up ? Math.min(v ? 176 : 192, 44 + k + dx * (v ? .42 : .44)) : -Math.min(v ? 70 : 78, 38 + k * .8 + dx * .5), w = Math.max(0, 15 - dx) * .75 * (b < a ? -1 : 1), c1 = [a + (b - a) * .16 - w, -h * 1.33], c2 = [b - (b - a) * .16 + w, -h * 1.33];
    function P(q) { return v ? [ax - q[1], q[0]] : [q[0], ax + q[1]]; }
    return [P([a, 0]), P(c1), P(c2), P([b, 0])];
  }
  function at(c, t) { var u = 1 - t, a = u * u * u, b = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t; return [a * c[0][0] + b * c[1][0] + d * c[2][0] + e * c[3][0], a * c[0][1] + b * c[1][1] + d * c[2][1] + e * c[3][1]]; }
  function f1(n) { return n.toFixed(1); }
  function draw() {
    var v = ST.clientWidth > 0 && ST.clientWidth < 600; if (v === V) return; V = v; arcs = [];
    var W = v ? 320 : 1040, H = v ? 540 : 322, ax = v ? 128 : 208, o = '', A = v ? 540 : 1040;
    var tick = [[-500, '前500年'], [1, '1年'], [1000, '1000年'], [1500, '1500年'], [1800, '1800年'], [1900, '1900年'], [1950, '1950年'], [2000, '2000年']];
    var now = pos(new Date().getFullYear()) * A;
    o += v ? '<rect x="0" y="' + f1(now) + '" width="' + W + '" height="' + f1(H - now) + '" fill="#DCE6F7"/>' : '<rect x="' + f1(now) + '" y="0" width="' + f1(W - now) + '" height="' + H + '" fill="#DCE6F7"/>';
    tick.forEach(function (t) { var p = f1(pos(t[0]) * A); o += v ? '<path class="gl" d="M52 ' + p + 'H' + W + '"/><text class="tt" x="0" y="' + (+p + 4) + '">' + t[1] + '</text>' : '<path class="gl" d="M' + p + ' 0V300"/><text class="tt" text-anchor="middle" x="' + p + '" y="317">' + t[1] + '</text>'; });
    o += v ? '<text class="tt c" x="0" y="' + f1(now + 34) + '">これから</text>' : '<text class="tt c" text-anchor="middle" x="' + f1((now + W) / 2) + '" y="317">これから</text>';
    AR.forEach(function (l, i) { var c = curve(l, v), e = c[3], col = Y.TY[l.ty][1]; arcs.push({ l: l, c: c });
      o += '<g class="ar" data-i="' + i + '"><path class="hit" d="M' + c.map(function (q, k) { return (k === 1 ? 'C' : '') + f1(q[0]) + ' ' + f1(q[1]); }).join(' ') + '"/><path class="ln" stroke="' + col + '"' + (l.ty === 'none' ? ' stroke-dasharray="5 5"' : '') + ' d="M' + c.map(function (q, k) { return (k === 1 ? 'C' : '') + f1(q[0]) + ' ' + f1(q[1]); }).join(' ') + '"/>' + (l.ty === 'miss' ? '<path class="x" stroke="' + col + '" d="M' + f1(e[0] - 4) + ' ' + f1(e[1] - 4) + 'l8 8M' + f1(e[0] + 4) + ' ' + f1(e[1] - 4) + 'l-8 8"/>' : '<circle cx="' + f1(e[0]) + '" cy="' + f1(e[1]) + '" r="3.6" fill="' + (l.ty === 'wait' ? '#fff' : col) + '" stroke="' + col + '" stroke-width="2"/>') + '</g>'; });
    o += v ? '<path d="M' + ax + ' 0V' + H + '" class="axis"/>' : '<path d="M0 ' + ax + 'H' + W + '" class="axis"/>';
    $('#ygUp').textContent = v ? '線の右: 先に書かれた' : '線の上は、できごとより先に書かれた手紙'; $('#ygDn').textContent = v ? '線の左: あとから書かれた' : '線の下は、できごとのあとに書かれた手紙'; $('.sky').classList.toggle('v', v);
    o += '<g id="ygFly"></g>';
    ST.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + AR.length + '通の予言が、書かれた年からできごとの年へ飛ぶようすをあらわした図。上は先に書かれた手紙、下はあとから書かれた手紙">' + o + '</svg>'; ST.classList.toggle('v', v);
    fly = []; focus(cur, true);
  }
  function put(i, big) { var g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = Y.env(0, 0, big ? 34 : 20, big ? '#F5D66D' : '#fff', 0); $('#ygFly').appendChild(g); fly.push({ g: g, i: i, t: 0, big: big, sp: big ? .0055 : .003 + Math.random() * .0025 }); }
  function step() {
    if (!on) return; var k;
    if (fly.filter(function (f) { return !f.big; }).length < 5 && Math.random() < .03) put(Math.floor(Math.random() * arcs.length));
    for (k = fly.length - 1; k >= 0; k--) { var f = fly[k], c = arcs[f.i].c; f.t += f.sp; if (f.t >= 1) { if (f.big) f.t = 0; else { f.g.remove(); fly.splice(k, 1); continue; } } var e = f.t < .5 ? 2 * f.t * f.t : 1 - Math.pow(-2 * f.t + 2, 2) / 2, p = at(c, e), q = at(c, Math.min(1, e + .02)), an = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; if (an > 90) an -= 180; if (an < -90) an += 180; f.g.setAttribute('transform', 'translate(' + f1(p[0]) + ' ' + f1(p[1]) + ') rotate(' + f1(an * .6) + ')'); }
    requestAnimationFrame(step);
  }
  function focus(i, keep) {
    cur = (i + AR.length) % AR.length; var l = AR[cur], t = $('#ygTag');
    $$('.ar', ST).forEach(function (g) { g.classList.toggle('on', +g.dataset.i === cur); }); var gg = $('.ar.on', ST); if (gg) $('#ygFly').parentNode.insertBefore(gg, $('.axis', ST));
    fly.filter(function (f) { return f.big; }).forEach(function (f) { f.g.remove(); fly.splice(fly.indexOf(f), 1); }); put(cur, true); if (calm) { var f = fly[fly.length - 1], p = at(arcs[cur].c, .5); f.g.setAttribute('transform', 'translate(' + p[0] + ' ' + p[1] + ')'); }
    t.innerHTML = '<span class="tg-s">' + stamp(l.s, 1) + '</span><span class="tg-t"><small>' + S[l.s].n + ' ・ ' + l.rl + '</small><b>' + l.t + '</b></span><em style="--k:' + Y.TY[l.ty][1] + '">' + gap(l) + '</em>'; t.dataset.l = l.id;
    if (!keep) auto();
  }
  function auto() { clearInterval(tmr); if (!calm) tmr = setInterval(function () { if (on && !document.hidden && !$('dialog[open]')) focus(cur + 7, true); }, 4200); }
  var order = 0;
  if (ST) {
    cur = Math.max(0, AR.indexOf(L.n2)); draw(); auto(); if (!calm && window.requestAnimationFrame) requestAnimationFrame(step);
    addEventListener('resize', draw);
    ST.addEventListener('click', function (e) { var g = e.target.closest('.ar'); if (g) focus(+g.dataset.i); });
    $('#ygPrev').onclick = function () { focus(cur - 1); }; $('#ygNext').onclick = function () { focus(cur + 1); };
    $('#ygTag').onclick = function () { openL(this.dataset.l); };
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v && !on) { on = true; if (!calm) requestAnimationFrame(step); } else if (!v) on = false; }).observe(ST);
  }

  if ($('#ygHs')) $('#ygHs').innerHTML = stamp('nostra') + Y.mark('wide', '1555', '5月4日', { wave: 1 }).replace('<svg ', '<svg class="pm" ');
  $('#ygVs').innerHTML = stamp('vanga');

  /* ---------- 消印の見かた ---------- */
  var KS = ['hit', 'wide', 'miss', 'after', 'none', 'wait'];
  $('#ygKey').innerHTML = KS.map(function (k) { var n = LS.filter(function (l) { return l.ty === k; }).length; return '<li style="--k:' + Y.TY[k][1] + '"><button type="button" data-k="' + k + '">' + Y.mark(k, n + '通', '') + '<span><b>' + D.TYPE[k][0] + '</b><small>' + D.TYPE[k][1] + '</small></span></button></li>'; }).join('');
  $('#ygKey').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; filt(b.dataset.k); $('#letters').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); });

  /* ---------- 切手帳 ---------- */
  var GR = [['all', 'ぜんぶ'], ['jp', '日本'], ['old', '古代・中世'], ['mid', '16〜19世紀'], ['c20', '20世紀から']];
  $('#ygGr').innerHTML = GR.map(function (g) { return '<button type="button" class="chip" data-g="' + g[0] + '">' + g[1] + '<i>' + (g[0] === 'all' ? SS.length : SS.filter(function (s) { return s.g.indexOf(g[0]) >= 0; }).length) + '</i></button>'; }).join('');
  $('#ygAl').innerHTML = SS.map(function (s) { return '<button type="button" class="sb" data-s="' + s.id + '" aria-label="' + s.n + 'の切手をひらく">' + stamp(s.id) + '</button>'; }).join('');
  function grp(g) { press($$('.chip', $('#ygGr')), function (b) { return b.dataset.g === g; }); $$('.sb', $('#ygAl')).forEach(function (b) { b.hidden = g !== 'all' && S[b.dataset.s].g.indexOf(g) < 0; }); $('#ygAl').classList.toggle('fold', g === 'all' && !$('#ygAl').dataset.open); $('#ygAlM').hidden = g !== 'all' || !!$('#ygAl').dataset.open; }
  $('#ygGr').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (b) grp(b.dataset.g); });
  $('#ygAlM').onclick = function () { $('#ygAl').dataset.open = 1; grp('all'); }; grp('all');
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-s]'), l = e.target.closest('[data-lt]'); if (b) openS(b.dataset.s); else if (l) openL(l.dataset.lt); });

  /* ---------- 手紙 ---------- */
  $('#ygLf').innerHTML = '<button type="button" class="chip" data-k="all">ぜんぶ<i>' + LS.length + '</i></button>' + KS.map(function (k) { return '<button type="button" class="chip" data-k="' + k + '" style="--k:' + Y.TY[k][1] + '"><u></u>' + Y.TY[k][0] + '<i>' + LS.filter(function (l) { return l.ty === k; }).length + '</i></button>'; }).join('');
  $('#ygLs').innerHTML = LS.map(function (l) { return '<button type="button" class="lt" data-lt="' + l.id + '" style="--k:' + Y.TY[l.ty][1] + '"><span class="lt-s">' + stamp(l.s, 1) + Y.mark(l.ty, yl(l), l.r === null ? '年は不明' : '') + '</span><span class="lt-w">' + S[l.s].n + '</span><b>' + l.t + '</b><span class="lt-g">' + (gap(l) || '日付をたどれない') + '</span></button>'; }).join('');
  var lk = 'all', lopen = 0;
  function filt(k) { lk = k; press($$('.chip', $('#ygLf')), function (b) { return b.dataset.k === k; }); var n = 0; $$('.lt', $('#ygLs')).forEach(function (b) { var v = k === 'all' || L[b.dataset.lt].ty === k; if (v) n++; b.hidden = !v || (k === 'all' && !lopen && n > 12); }); $('#ygLm').hidden = k !== 'all' || !!lopen; $('#ygLd').textContent = k === 'all' ? '' : D.TYPE[k][1]; }
  $('#ygLf').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (b) filt(b.dataset.k); }); $('#ygLm').onclick = function () { lopen = 1; filt('all'); }; filt('all');

  /* ---------- くわしく ---------- */
  var dlg = $('#dlg'), body = $('#dlgBody');
  function open() { if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); } dlg.scrollTop = 0; body.parentNode.scrollTop = 0; }
  function line(l) {
    var p = [['w', '書かれた', l.rl, l.r], ['e', 'できごと', l.el, l.e]], q; if (l.kl) p.push(['k', '結びつけられた', l.kl, l.k + (l.k === Math.floor(l.e || 0) ? .3 : 0)]);
    if (l.r !== null && l.e !== null) p.sort(function (a, b) { return a[3] - b[3]; });
    return '<ol class="tm">' + p.map(function (x, i) { var g = i && x[3] !== null && p[i - 1][3] !== null ? Math.abs(x[3] - p[i - 1][3]) : 0; return '<li class="tm-' + x[0] + '">' + (i ? '<i>' + (g > .4 ? span(g) : 'すぐあと') + '</i>' : '') + '<b>' + x[1] + '</b><span>' + (x[2] || 'わからない') + '</span></li>'; }).join('').replace(/<i>すぐあと<\/i>/g, l.r === null || l.e === null ? '<i>?</i>' : '<i>すぐあと</i>') + '</ol>';
  }
  function openL(id) { var l = L[id], s = S[l.s], a = LS[(l.i - 1 + LS.length) % LS.length], b = LS[(l.i + 1) % LS.length];
    body.innerHTML = '<div class="dl"><div class="dl-h"><div class="dl-a"><p>' + s.n + '</p><h2>' + l.t + '</h2></div><button type="button" class="dl-s" data-s="' + s.id + '" aria-label="' + s.n + 'の切手を見る">' + stamp(s.id) + Y.mark(l.ty, yl(l), l.r === null ? '年は不明' : '', { wave: 1 }) + '</button></div><blockquote>' + l.q + '</blockquote>' + line(l) + '<p class="dl-k" style="--k:' + Y.TY[l.ty][1] + '"><b>' + D.TYPE[l.ty][0] + '</b>' + (gap(l) ? '<span>' + gap(l) + '</span>' : '') + '</p><p class="dl-n">' + l.n + '</p><p class="dl-r"><b>たどった記録</b>' + l.src + '</p>' + (l.id === 'n2' ? '<a class="lk" href="#x72" data-close>この詩を、ことばごとに読む</a>' : '') + '<div class="dw-n"><button type="button" class="lk" data-lt="' + a.id + '">← 前の手紙</button><button type="button" class="lk" data-lt="' + b.id + '">つぎの手紙 →</button></div></div>'; dlg.setAttribute('aria-label', '手紙: ' + l.t); open(); }
  function openS(id) { var s = S[id], a = SS[(s.i - 1 + SS.length) % SS.length], b = SS[(s.i + 1) % SS.length];
    body.innerHTML = '<div class="ds"><div class="ds-h"><div class="ds-p">' + stamp(id) + '</div><div><p class="ds-w">' + s.w + '</p><h2>' + s.n + '</h2><p class="en" lang="en">' + s.en + '</p></div></div><div class="tri"><span class="t1"><b>書かれたもの・記録</b>' + s.t1 + '</span><span class="t2"><b>研究者の見かた</b>' + s.t2 + '</span><span class="t3"><b>広まった話・受けとめかた</b>' + s.t3 + '</span></div><h3>この差出人の手紙</h3><ul class="ds-l">' + s.ls.map(function (l) { return '<li><button type="button" data-lt="' + l.id + '" style="--k:' + Y.TY[l.ty][1] + '"><u>' + Y.TY[l.ty][0] + '</u><span>' + l.t + '</span></button></li>'; }).join('') + '</ul>' + (s.app ? '<a class="lk" href="../' + s.app[0] + '/">' + s.app[1] + 'を見る</a>' : '') + '<div class="dw-n"><button type="button" class="lk" data-s="' + a.id + '">← ' + a.n + '</button><button type="button" class="lk" data-s="' + b.id + '">' + b.n + ' →</button></div></div>'; dlg.setAttribute('aria-label', s.n); open(); }
  function shut() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  $('#dlgX').onclick = shut; dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-close]')) shut(); });

  /* ---------- 1999年の詩 ---------- */
  var XL = [[0, 1], [2, 3], [4, 5], [6]], xi = 3, xv = 0;
  function xd() {
    $('#ygX').innerHTML = XL.map(function (r) { return '<p>' + r.map(function (i) { var t = D.X72[i][0]; if (i === 3 && xv) t = 'vn grand Roy d’effrayeur'; return '<button type="button" lang="fr" data-x="' + i + '" class="' + (i === xi ? 'on' : '') + (i === 3 ? ' kw' : '') + '" aria-pressed="' + (i === xi) + '">' + t + '</button>'; }).join(' ') + '</p>'; }).join('');
    var d = D.X72[xi]; $('#ygXn').innerHTML = '<p class="xn-w" lang="fr">' + (xi === 3 && xv ? 'vn grand Roy d’effrayeur' : d[0]) + '</p><h3>' + (xi === 3 ? (xv ? '恐怖の大王' : 'もてなす大王') : d[1]) + '</h3><p>' + d[2] + '</p>';
    $('#ygXr').innerHTML = xv ? '1999年、7の月。<br>天から、<mark>恐怖の大王</mark>が来るだろう。<br>アンゴルモアの大王を、よみがえらせ、<br>その前も後も、マルスがさいわいに治める。' : '1999年、7の月。<br>天から、<mark>もてなす大王</mark>が来るだろう。<br>アンゴルモアの大王を、よみがえらせ、<br>その前も後も、マルスがさいわいに治める。';
    press($$('button', $('#ygXv')), function (b) { return +b.dataset.v === xv; });
  }
  $('#ygX').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { xi = +b.dataset.x; xd(); $('[data-x="' + xi + '"]').focus({ preventScroll: true }); } }); $('#ygXv').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { xv = +b.dataset.v; xi = 3; xd(); } }); xd();

  /* ---------- マヤの長期暦 ---------- */
  function jdn(y, m, d) { var a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3; return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045; }
  function greg(j) { var a = j + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4), d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153); return [100 * b + d - 4800 + Math.floor(m / 10), m + 3 - 12 * Math.floor(m / 10), e - Math.floor((153 * m + 2) / 5) + 1]; }
  var TZ = 'イミシュ,イック,アクバル,カン,チクチャン,キミ,マニック,ラマット,ムルク,オク,チュウェン,エブ,ベン,イシュ,メン,キブ,カバン,エツナブ,カワク,アハウ'.split(','), HB = 'ポープ,ウォ,シップ,ソッツ,セック,シュル,ヤシュキン,モル,チェン,ヤシュ,サック,ケフ,マック,カンキン,ムワン,パシュ,カヤブ,クムク,ワイェブ'.split(',');
  function lc(j) { var n = j - 584283, r = n, u = [2880000, 144000, 7200, 360, 20, 1], v = u.map(function (x) { var q = Math.floor(r / x); r -= q * x; return q; }), h = ((n + 348) % 365 + 365) % 365; if (v[0] === 0 && v[1] === 0) v[1] = 13; return { n: n, v: v, tz: ((n + 3) % 13 + 13) % 13 + 1 + ' ' + TZ[((n + 19) % 20 + 20) % 20], hb: h % 20 + ' ' + HB[Math.floor(h / 20)] }; }
  window.YGL = lc; window.YGJ = jdn;
  var U = [['ピクトゥン', '288万日'], ['バクトゥン', '14万4000日'], ['カトゥン', '7200日'], ['トゥン', '360日'], ['ウィナル', '20日'], ['キン', '1日']], mj = jdn(2012, 12, 21), mp, old = null;
  function md(j) { mj = j; var d = greg(j), x = lc(j), s = x.v.slice(1).join('.'); if (x.v[0]) s = x.v.join('.');
    $('#ygM').innerHTML = x.v.map(function (n, i) { if (!i && !n) return ''; return '<div class="mw' + (old && old[i] !== n ? ' ch' : '') + '"><svg viewBox="0 0 60 60" aria-hidden="true">' + Y.maya(n, 30, 30, 1.35, '#F5D66D') + '</svg><b>' + n + '</b><span>' + U[i][0] + '</span><small>' + U[i][1] + '</small></div>'; }).join(''); old = x.v;
    $('#ygMd').innerHTML = '<b>' + d[0] + '年' + d[1] + '月' + d[2] + '日</b><span>' + s + '</span>'; $('#ygMs').textContent = '260日の暦では「' + x.tz + '」、365日の暦では「' + x.hb + '」。数えはじめの日から、' + x.n.toLocaleString('ja-JP') + '日目です。';
    var a = jdn(2012, 12, 21); $('#ygMn').textContent = j === a ? '13バクトゥンがみちた日。世界中がこの日を見まもりました。' : j === a + 1 ? '終わりの翌日。いちばん右の数字が、1つすすんだだけでした。' : j > jdn(4770, 1, 1) ? 'パレンケの碑文が計算していた、暦の大きな節目のあたりです。ここでも暦は終わりません。' : j > a ? '2012年のあとも、暦はすすみつづけています。' : j === a - 1 ? '「世界の終わり」の前日です。' : j < a && j > a - 60 ? '13バクトゥンがみちるまで、あと' + (a - j) + '日。' : 'むかしの日付も、同じ数えかたであらわせます。';
    var i = $('#ygMi'); if (d[0] < 9999) i.value = ('000' + d[0]).slice(-4) + '-' + ('0' + d[1]).slice(-2) + '-' + ('0' + d[2]).slice(-2); }
  function today() { var t = new Date(); return jdn(t.getFullYear(), t.getMonth() + 1, t.getDate()); }
  $('#ygMc').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; clearInterval(mp); var v = b.dataset.m; if (v === 'play') { var k = jdn(2012, 12, 17); md(k); mp = setInterval(function () { k++; md(k); if (k >= jdn(2012, 12, 25)) clearInterval(mp); }, 850); } else if (v === '+') md(mj + 1); else if (v === '-') md(mj - 1); else if (v === 'now') md(today()); else if (v === 'far') md(584283 + 2880000); else md(jdn(2012, 12, 21)); });
  $('#ygMi').addEventListener('change', function () { var q = this.value.split('-').map(Number); if (q.length === 3 && q[0] > 0) { clearInterval(mp); md(jdn(q[0], q[1], q[2])); } }); md(mj);

  /* ---------- 大本から日月神示へ ---------- */
  $('#ygFl').innerHTML = D.FLOW.map(function (f) { return '<li><i>' + f[0] + '</i><b>' + f[1] + '</b><span>' + f[2] + '</span></li>'; }).join('');
  var KN = [['二二', 'ふじ'], ['八', 'は'], ['八れ', 'はれ'], ['十', 'たり'], ['二ほん', 'にほん'], ['八れ', 'ばれ'], ['◉', 'かみ'], ['の', 'の'], ['九二', 'くに'], ['の', 'の'], ['ま九十', 'まこと'], ['の', 'の'], ['◉', 'かみ'], ['の', 'の'], ['ちから', 'ちから'], ['を', 'を'], ['あら八す', 'あらわす'], ['四', 'よ'], ['十', 'と'], ['七れる', 'なれる']], kn = 0;
  $('#ygK').innerHTML = KN.map(function (k, i) { return '<button type="button" data-k="' + i + '"' + (k[0] === k[1] ? ' class="on pl"' : '') + '><b>' + k[0] + '</b><span>' + k[1] + '</span></button>'; }).join('');
  function kc() { var a = $$('button', $('#ygK')), n = a.filter(function (b) { return !b.classList.contains('on'); }).length; $('#ygKo').hidden = n > 0; $('#ygKa').textContent = n ? 'ぜんぶ読む' : 'もとにもどす'; }
  $('#ygK').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { b.classList.add('on'); kc(); } }); $('#ygKa').onclick = function () { var a = $$('button', $('#ygK')), all = a.every(function (b) { return b.classList.contains('on'); }); a.forEach(function (b, i) { if (all) b.classList.toggle('on', b.classList.contains('pl')); else setTimeout(function () { b.classList.add('on'); kc(); }, calm ? 0 : i * 60); }); kc(); }; kc();
  var KM = { 'ひ': '一', 'び': '一', 'ふ': '二', 'ぶ': '二', 'み': '三', 'よ': '四', 'い': '五', 'む': '六', 'な': '七', 'や': '八', 'は': '八', 'ば': '八', 'こ': '九', 'く': '九', 'ご': '九', 'ぐ': '九', 'と': '十', 'ど': '十' };
  function kv() { var v = $('#ygKi').value.trim().replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); }), n = 0, o = Array.from(v).map(function (c) { if (KM[c]) n++; return KM[c] || c; }).join(''); $('#ygKv').textContent = o || '二二'; $('#ygKw').textContent = v ? (n ? '「' + v + '」のうち、' + n + '文字が数字になりました。' : '数字になる音がありません。別のことばでも、ためしてみてください。') : 'ひらがなで書くと、数字にできる音が、数字にかわります。'; }
  $('#ygKi').addEventListener('input', kv); kv();
  $('#ygC').innerHTML = D.CLAIM.map(function (c) { return '<li style="--k:' + Y.TY[c[3]][1] + '"><h4>' + c[0] + '</h4><p class="cl-v">' + c[1] + '</p><p>' + c[2] + '</p></li>'; }).join('');

  /* ---------- ヴァンガの年表 ---------- */
  $('#ygV').innerHTML = D.VL.map(function (v, i) { return '<li' + (i === 2 || i === 4 ? ' class="hot"' : '') + '><i>' + v[0] + '</i><div><b>' + v[1] + '</b><p>' + v[2] + '</p></div></li>'; }).join('');

  /* ---------- 消印あて ---------- */
  var Q = [], qi = 0, qs = 0, qa = null;
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function qn() { var skip = { m3: 1, v1: 1, mp: 1, am: 1, h2: 1, ho: 1, tu: 1 }, a = LS.filter(function (l) { return l.r !== null && l.e !== null && !skip[l.id] && l.ty !== 'wait' && l.ty !== 'none'; }), f = shuf(a.filter(function (l) { return l.ty !== 'after'; })).slice(0, 4), g = shuf(a.filter(function (l) { return l.ty === 'after'; })).slice(0, 4); Q = shuf(f.concat(g)); qi = qs = 0; qa = null; qd(); }
  function qd() { var b = $('#ygQ'); if (qi >= Q.length) { b.innerHTML = '<div class="qz-e"><p class="qz-n">8通のうち</p><p class="qz-s">' + qs + '<small>通、正解</small></p><p>' + (qs > 6 ? '消印を読む目が、しっかりあります。' : qs > 3 ? '有名な話ほど、書かれた日は知られていないものです。' : 'だいじょうぶ。どれも、本物らしく語りつがれてきた話ばかりです。') + '</p><button type="button" class="btn" id="ygQa">べつの8通で、もう一度</button></div>'; $('#ygQa').onclick = qn; return; }
    var l = Q[qi], ok = qa === null ? null : (qa === 'a') === (l.ty === 'after');
    b.innerHTML = '<p class="qz-c">' + (qi + 1) + ' / ' + Q.length + '通め</p><div class="qz-l"><div class="qz-m">' + stamp(l.s, 1) + (qa === null ? '<span class="qz-h">消印が<br>にじんで<br>読めない</span>' : Y.mark(l.ty, yl(l), '', { wave: 1 })) + '</div><p class="qz-w">' + S[l.s].n + '</p><h3>' + l.t + '</h3><p>' + l.q.replace(/[（(]第.+?番[)）]/, '') + '</p><p class="qz-v"><b>できごと</b>' + l.el + '</p></div>' + (qa === null ? '<p class="qz-q">書かれたのは、できごとの前? あと?</p><div class="qz-b"><button type="button" class="btn" data-a="b">まえに書かれた</button><button type="button" class="btn" data-a="a">あとから書かれた</button></div>' : '<div class="qz-r ' + (ok ? 'ok' : 'ng') + '" role="status"><p><b>' + (ok ? '正解' : 'ざんねん') + '</b>' + l.rl + '。' + gap(l) + 'に書かれました。</p><p>' + l.n + '</p></div><div class="qz-b"><button type="button" class="btn" data-a="n">' + (qi + 1 < Q.length ? 'つぎの手紙' : '結果を見る') + '</button></div>'); }
  $('#ygQ').addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'n') { qi++; qa = null; qd(); } else { qa = b.dataset.a; if ((qa === 'a') === (Q[qi].ty === 'after')) qs++; qd(); } var f = $('#ygQ .btn'); if (f) f.focus({ preventScroll: true }); var r = $('#ygQ').getBoundingClientRect(); if (r.top < 0) scrollBy({ top: r.top - 20, behavior: calm ? 'auto' : 'smooth' }); }); qn();

  /* ---------- 1901年の新聞 ---------- */
  var HR = ['未実現', '一部', '実現'], hs = {};
  $('#ygH').innerHTML = D.H.map(function (h, i) { return '<button type="button" class="hc" data-h="' + i + '" aria-pressed="false"><small>' + (i + 1) + '</small><b>' + h[0] + '</b><span>' + h[1] + '</span><em class="h' + h[2] + '">' + HR[h[2]] + '</em></button>'; }).join('') + '<p class="hl">答えあわせは、文部科学省の『平成17年版 科学技術白書』の分けかたによります。文は、内容をみじかくまとめました。</p>';
  function hc() { var n = Object.keys(hs).length, c = [0, 0, 0]; Object.keys(hs).forEach(function (i) { c[D.H[i][2]]++; }); $$('.hc', $('#ygH')).forEach(function (b) { var v = !!hs[b.dataset.h]; b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); }); $('#ygHn').innerHTML = n ? '<b class="h2">実現 ' + c[2] + '</b><b class="h1">一部 ' + c[1] + '</b><b class="h0">未実現 ' + c[0] + '</b><span>' + n + ' / 23</span>' : '<span>予言を押すと、答えあわせのはんこが出ます。</span>'; $('#ygHa').textContent = n === 23 ? 'はんこを消す' : 'ぜんぶ答えあわせ'; }
  $('#ygH').addEventListener('click', function (e) { var b = e.target.closest('.hc'); if (!b) return; if (hs[b.dataset.h]) delete hs[b.dataset.h]; else hs[b.dataset.h] = 1; hc(); }); $('#ygHa').onclick = function () { var all = Object.keys(hs).length === 23; hs = {}; if (!all) D.H.forEach(function (h, i) { hs[i] = 1; }); hc(); }; hc();
  $('#ygHm').onclick = function () { $('#ygH').classList.remove('fold'); this.hidden = true; };

  /* ---------- どうとでも読める詩 ---------- */
  var pi = -1, ps = {};
  $('#ygPe').innerHTML = D.PEV.map(function (p, i) { return '<button type="button" class="chip" data-p="' + i + '">' + p[0] + '</button>'; }).join('');
  function pd() { $('#ygP').innerHTML = D.POEM.map(function (l, i) { return '<li><b>' + l + '</b>' + (pi < 0 ? '' : '<span>' + D.PEV[pi][1][i] + '</span>') + '</li>'; }).join(''); press($$('.chip', $('#ygPe')), function (b) { return +b.dataset.p === pi; }); var n = Object.keys(ps).length; $('#ygPn').innerHTML = n < 1 ? '下のできごとを、ひとつえらんでください。' : n < 3 ? 'ぴったりに見えますか? では、ほかのできごとでも、ためしてみてください。' : '<b>種あかし:</b> この詩は、このページのために、いま作ったものです。あいまいなことばを4つならべただけで、' + n + 'つのできごとに「当たり」ました。'; }
  $('#ygPe').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (b) { pi = +b.dataset.p; ps[pi] = 1; pd(); } }); pd();
  $('#ygW').innerHTML = D.WHY.map(function (w, i) { return '<li><i>' + (i + 1) + '</i><div><h3>' + w[0] + '</h3><p>' + w[1] + '</p><button type="button" class="tx" data-s="' + w[2] + '">例: ' + S[w[2]].n + '</button></div></li>'; }).join('');

  /* ---------- 未来へ手紙 ---------- */
  var KEY = 'uaim_yogen_letters_v1', M = []; try { M = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { M = []; } if (!Array.isArray(M)) M = [];
  function sv() { try { localStorage.setItem(KEY, JSON.stringify(M)); return true; } catch (e) { return false; } }
  function dstr(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); } function jd(s) { var q = s.split('-'); return +q[0] + '年' + +q[1] + '月' + +q[2] + '日'; }
  function later(k) { var d = new Date(); if (k === 'm') d.setMonth(d.getMonth() + 1); else d.setFullYear(d.getFullYear() + +k); return dstr(d); }
  var wd = later(1); function wdset(v) { wd = v; $('#ygWd').value = v; }
  $('#ygWk').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { wdset(later(b.dataset.w)); press($$('button', this), function (x) { return x === b; }); } }); wdset(wd); $('#ygWd').min = later('m') < dstr(new Date()) ? '' : (function () { var d = new Date(); d.setDate(d.getDate() + 1); return dstr(d); })();
  $('#ygWd').addEventListener('change', function () { if (this.value) wd = this.value; press($$('button', $('#ygWk')), function () { return false; }); });
  $('#ygWp').addEventListener('input', function () { $('#ygWpv').textContent = this.value + '%'; });
  $('#ygWt').addEventListener('input', function () { $('#ygWc').textContent = Array.from(this.value).length + ' / 80'; });
  $('#ygWf').addEventListener('submit', function (e) { e.preventDefault(); var t = $('#ygWt').value.trim(), m = $('#ygWm'); if (!t) { m.textContent = '未来に起きると思うことを、書いてください。'; $('#ygWt').focus(); return; } if (!wd || wd <= dstr(new Date())) { m.textContent = 'ひらく日は、あすより先の日にしてください。'; return; } M.unshift({ i: Date.now(), t: t, d: dstr(new Date()), o: wd, p: +$('#ygWp').value, r: '' }); var ok = sv(); $('#ygWt').value = ''; $('#ygWc').textContent = '0 / 80'; m.textContent = ok ? '封をして、あずかりました。' + jd(wd) + 'にひらけます。' : 'この設定のブラウザーでは保存できません。画像で保存してください。'; ml(); });
  function ml() { var td = dstr(new Date()), dn = M.filter(function (x) { return x.r; }), h = dn.filter(function (x) { return x.r === 'y'; }).length;
    $('#ygMl').innerHTML = M.map(function (x) { var op = x.o <= td, dd = Math.round((new Date(x.o) - new Date(td)) / 864e5); return '<li class="' + (op ? 'op' : '') + '"><div class="ml-t"><small>' + jd(x.d) + 'の消印 ・ 自信' + x.p + '%</small><p>' + (op ? esc(x.t) : 'ひらくのは、' + jd(x.o)) + '</p>' + (op ? '' : '<small>あと' + dd + '日</small>') + '</div><div class="ml-b">' + (op ? (x.r ? '<b>' + (x.r === 'y' ? '起きた' : '起きなかった') + '</b>' : '<button type="button" class="lk" data-r="y" data-i="' + x.i + '">起きた</button><button type="button" class="lk" data-r="n" data-i="' + x.i + '">起きなかった</button>') : '') + '<button type="button" class="lk" data-r="png" data-i="' + x.i + '">はがきにする</button><button type="button" class="lk" data-r="del" data-i="' + x.i + '">捨てる</button></div></li>'; }).join('') + (dn.length ? '<li class="sum">答えあわせした' + dn.length + '通のうち、' + h + '通が起きました。</li>' : ''); }
  $('#ygMl').addEventListener('click', function (e) { var b = e.target.closest('[data-r]'); if (!b) return; var i = +b.dataset.i, x = M.filter(function (q) { return q.i === i; })[0], r = b.dataset.r; if (!x) return; if (r === 'del') { if (b.dataset.sure) M = M.filter(function (q) { return q !== x; }); else { b.dataset.sure = 1; b.textContent = 'ほんとうに捨てる'; return; } } else if (r === 'png') { card(x); return; } else x.r = r; sv(); ml(); }); ml();
  function wrap(g, t, w) { var o = [], c = ''; Array.from(t).forEach(function (ch) { if (ch === '\n' || g.measureText(c + ch).width > w) { o.push(c); c = ch === '\n' ? '' : ch; } else c += ch; }); if (c) o.push(c); return o; }
  function pic(svg, w, h, f) { var i = new Image(); i.onload = function () { f(i); }; i.onerror = function () { f(null); }; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + w + '" height="' + h + '" ')); }
  function card(x) { var c = document.createElement('canvas'), g; c.width = 1480; c.height = 1000; g = c.getContext('2d'); if (!g) return;
    g.fillStyle = '#fff'; g.fillRect(0, 0, 1480, 1000); g.save(); var k, cs = ['#E5502E', '#fff', '#3C64C8', '#fff']; for (k = 0; k < 90; k++) { g.fillStyle = cs[k % 4]; g.beginPath(); g.moveTo(k * 30 - 1000, 1000); g.lineTo(k * 30 - 970, 1000); g.lineTo(k * 30 + 30, 0); g.lineTo(k * 30, 0); g.fill(); } g.restore(); g.fillStyle = '#FFFDF6'; g.fillRect(34, 34, 1412, 932);
    var ff = '"Zen Kaku Gothic New","Hiragino Sans","Yu Gothic",sans-serif'; g.fillStyle = '#2A2321'; g.font = '900 34px ' + ff; g.fillText('未来のわたしへ', 100, 140); g.font = '700 26px ' + ff; g.fillStyle = '#6f6662'; g.fillText(jd(x.o) + 'に、ひらくこと', 100, 186); g.strokeStyle = '#D9D0C2'; g.lineWidth = 2; for (k = 0; k < 6; k++) { g.beginPath(); g.moveTo(100, 372 + k * 88); g.lineTo(1040, 372 + k * 88); g.stroke(); }
    g.fillStyle = '#2A2321'; g.font = '900 50px ' + ff; wrap(g, x.t, 930).slice(0, 6).forEach(function (l, i) { g.fillText(l, 100, 356 + i * 88); }); g.font = '700 26px ' + ff; g.fillText('自信 ' + x.p + '%', 100, 914); g.fillStyle = '#6f6662'; g.fillText('予言図鑑 ・ Myon ミュオン', 1090, 914);
    var q = x.d.split('-'); pic(Y.art('nostra'), 240, 240, function (a) { g.fillStyle = '#fff'; g.strokeStyle = '#D9D0C2'; g.fillRect(1130, 90, 264, 264); g.strokeRect(1130, 90, 264, 264); if (a) g.drawImage(a, 1142, 102, 240, 240); pic(Y.mark('wait', q[0], +q[1] + '月' + +q[2] + '日', { wave: 1 }), 420, 224, function (b) { if (b) g.drawImage(b, 900, 56, 420, 224); c.toBlob(function (bl) { if (!bl) return; var u = URL.createObjectURL(bl), l = document.createElement('a'); l.href = u; l.download = 'mirai-e-' + x.d + '.png'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }, 'image/png'); }); }); }

  /* ---------- 読みもの・年表 ---------- */
  $('#ygRd').innerHTML = D.READ.map(function (r) { return '<article class="rd ' + r[0] + '"><h3>' + r[1] + '</h3><p>' + r[2] + '</p></article>'; }).join('');
  $('#ygTl').innerHTML = D.TL.map(function (t) { return '<li><b>' + t[0] + '</b><span>' + t[1] + '</span></li>'; }).join('');
})();
