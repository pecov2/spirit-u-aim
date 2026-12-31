/* 九星気学: 画面 */
(function () {
  'use strict';
  var K = window.KC, D = window.KD, M = window.KM, KJ = M.KJ, S = D.S, R = D.R;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var KEY = 'uaim_kyusei_v1', KEY2 = 'uaim_kyusei_people_v1', WD = '日月火水木金土';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function sn(s) { return KJ[s] + '白黒碧緑黄白赤白紫'[s - 1]; }
  function md(t) { return t.m + '月' + t.d + '日'; }
  function src(a) { return a && a.length ? '<p class="srcs">' + a.map(function (k) { var x = D.SRC[k]; return '<a href="' + x[1] + '" target="_blank" rel="noopener">' + x[0] + '</a>'; }).join('') + '</p>' : ''; }
  var MIN = K.dn(1900, 2, 6), MAX = K.dn(2050, 11, 30), NOW = Math.min(MAX, Math.max(MIN, K.today()));
  var st = window.KS = { n: NOW, u: 'year', me: null, ppl: load(KEY2) || [], tab: 'me' };
  if (!Array.isArray(st.ppl)) st.ppl = [];
  st.ppl = st.ppl.filter(function (p) { return p && (valid(p.y, p.m, p.d) || p.yo && valid(p.y, 7, 1)); }).slice(0, 8);
  function valid(y, m, d) { if (!(y >= 1900 && y <= 2050 && m >= 1 && m <= 12 && d >= 1)) return false; var t = K.fromDn(K.dn(y, m, d)); return t.m === m && t.d === d && y % 1 === 0; }
  function who() { return (st.me ? [Object.assign({ nm: 'あなた' }, st.me)] : []).concat(st.ppl.map(function (p) { return Object.assign({ nm: p.nm }, p.yo ? Object.assign(K.born(p.y, 7, 1), { g: null, yo: 1 }) : K.born(p.y, p.m, p.d)); })); }

  /* ================= 亀の盤 ================= */
  var center = 5, anim = 0, selR = 0;
  function mine() { return st.guest || st.me; }
  function pt() { var p = K.plates(st.n); return st.u === 'year' ? p.year : st.u === 'month' ? p.month : st.u === 'day' ? p.day : { c: 5, b: null }; }
  $('#km').innerHTML = M.board(5);
  function place(s, x, y) { $('#kmS [data-s="' + s + '"]').setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); }
  function fly(c) {
    var from = [], to = [], s, id = ++anim; for (s = 1; s < 10; s++) { var g = $('#kmS [data-s="' + s + '"]').getAttribute('transform').match(/-?[\d.]+/g).map(Number); from[s] = g; to[s] = M.ctr(K.pal(s, c)); }
    center = c; $('#kmF').innerHTML = '';
    if (RM && RM.matches) { for (s = 1; s < 10; s++) place(s, to[s][0], to[s][1]); flags(); return; }
    var t0 = performance.now(), T = 900;
    (function f(t) {
      if (id !== anim) return; var all = true;
      for (var s = 1; s < 10; s++) { var k = Math.max(0, Math.min(1, (t - t0 - s * 28) / T)); if (k < 1) all = false; var e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, dx = to[s][0] - from[s][0], dy = to[s][1] - from[s][1], L = Math.sqrt(dx * dx + dy * dy) || 1, h = Math.sin(e * Math.PI) * Math.min(46, L * .2); place(s, from[s][0] + dx * e - dy / L * h, from[s][1] + dy * e + dx / L * h); }
      all ? flags() : requestAnimationFrame(f);
    })(t0);
  }
  function flags() {
    var by = {}, w0 = st.guest ? [{ h: st.guest.h, nm: '送られた星' }] : []; w0.concat(who()).forEach(function (p) { (by[p.h] = by[p.h] || []).push(p.nm); });
    $('#kmF').innerHTML = Object.keys(by).map(function (s) { var q = M.ctr(K.pal(+s, center)), a = by[s], t = a.length > 1 ? (a[0] === 'あなた' ? 'あなた+' + (a.length - 1) : a.length + '人') : a[0] === '送られた星' ? 'この星' : a[0].length > 4 ? a[0].slice(0, 3) + '…' : a[0], w = 20; t.split('').forEach(function (c) { w += /[ -~]/.test(c) ? 12 : 20; }); return '<g class="pf" transform="translate(' + q[0].toFixed(1) + ' ' + (q[1] + 40).toFixed(1) + ')"><rect x="' + (-w / 2) + '" y="-13" width="' + w + '" height="27" rx="13.5" fill="#C8321F" stroke="#FFF8E4" stroke-width="2.5"/><text y="8">' + esc(t) + '</text></g>'; }).join('');
    $$('#kmS .st').forEach(function (g) { g.classList.toggle('me', !!by[g.dataset.s]); });
  }
  function unitName() { return { year: '年', month: '月', day: '日', base: 'もと' }[st.u]; }
  function label() {
    var p = K.plates(st.n);
    if (st.u === 'year') return p.year.y + '年 <small>' + p.year.kan + '</small>';
    if (st.u === 'month') { var a = p.s.st && K.fromDn(p.s.st.n), b = p.s.en && K.fromDn(p.s.en.n - 1); return (a ? a.y + '年' + a.m : p.t.m) + '月の盤 <small>' + (a ? a.m + '/' + a.d : '') + '〜' + (b ? b.m + '/' + b.d : '') + '</small>'; }
    if (st.u === 'day') return p.t.y + '年' + md(p.t) + ' <small>' + WD[p.t.w] + '・' + p.day.kan + '</small>';
    return 'もとの並び <small>定位盤</small>';
  }
  function board() {
    var p = pt(), P = K.plates(st.n), b = p.b == null ? [] : K.bad(p, { year: '歳', month: '月', day: '日' }[st.u], mine()), tags = {}, brk = null;
    b.forEach(function (x) { if (x.lv === 2) { (tags[x.p] = tags[x.p] || []).push(x.n); } if (x.id === 'ha') brk = x.b; });
    $$('#kmL .lb').forEach(function (g) { var pl = +g.dataset.p, a = tags[pl] || [], side = pl === 9 || pl === 1; $('.bd', g).innerHTML = a.map(function (t, i) { return '<text x="' + (side ? 34 : 0) + '" y="' + (side ? (i - (a.length - 1) / 2) * 25 - 2 : 27 + i * 25) + '">' + t + '</text>'; }).join(''); g.classList.toggle('on', !!a.length); });
    $$('#km .rm').forEach(function (g) { g.classList.toggle('bad', !!tags[g.dataset.p]); });
    $$('#km .mg').forEach(function (g) { g.classList.toggle('ha', !!brk && g.dataset.b === brk); });
    $('#kmN').innerHTML = label(); $$('#kmU button').forEach(function (e) { e.setAttribute('aria-pressed', e.dataset.u === st.u); });
    $('#kmPrev').disabled = st.u === 'base' || st.n <= MIN || st.u === 'year' && P.year.y <= 1900; $('#kmNext').disabled = st.u === 'base' || st.n >= MAX || st.u === 'year' && P.year.y >= 2050; $('#kmNow').hidden = st.n === NOW && st.u !== 'base';
    var c = p.c, t = '<b>真ん中は' + S[c].n + '。</b>';
    if (st.u === 'base') t = '<b>頭に九、しっぽに一。</b>左に三、右に七、肩に二と四、足に六と八。どこを足しても15になる、もとの並びです。';
    else if (mine()) { var h = K.pal(mine().h, c); t += (st.guest ? '送られてきた' : 'あなたの') + sn(mine().h) + 'は、' + (h === 5 ? '真ん中の部屋' : K.DIR[h] + 'の、' + R[h].k) + 'にいます。'; }
    else t += { year: P.year.y === K.plates(NOW).year.y ? '次は' + (P.year.y + 1) + 'の立春に、いっせいにひっこします。' : '', month: '月の盤は、節入りの日に動きます。', day: '日の盤は、毎日動きます。' }[st.u].replace(/(\d{4})の/, '$1年の');
    $('#kmT').innerHTML = t + '<small>' + (Object.keys(tags).length ? '茶色い部屋は、避ける人がいる方位。' : '') + '部屋を押すと、くわしく出ます。</small>'; $('#kmT').hidden = false; $('#kmK').hidden = false; $('#kmI').innerHTML = ''; selR = 0; $$('#km .rm.sel').forEach(function (g) { g.classList.remove('sel'); });
    var far = st.n !== NOW && st.u !== 'base'; $('#nowB').hidden = !far; $('#nowT').textContent = far ? 'いま見ているのは、' + (st.u === 'year' ? P.year.y + '年' : st.u === 'month' ? $('#kmN').firstChild.textContent.trim() : P.t.y + '年' + md(P.t)) + 'です' : '';
    var nx = K.plates(NOW).year.y + 1; $('#kmGo').hidden = st.u !== 'year' || P.year.y !== nx - 1 || st.n !== NOW; $('#kmGo').textContent = nx + '年の盤へ';
    if (c !== center) fly(c); else { flags(); }
    $('#km').setAttribute('aria-label', '亀の甲羅の盤。南が上。' + $('#kmN').textContent + '。真ん中は' + S[c].n);
  }
  function step(k) {
    var t = K.fromDn(st.n), n = st.n, P = K.plates(st.n);
    if (st.u === 'year') { var y = P.year.y + k, q = K.setsu(Math.max(1900, Math.min(2050, y)), 1); n = y === K.plates(NOW).year.y ? NOW : q.n; }
    else if (st.u === 'month') n = k > 0 ? (P.s.en ? P.s.en.n : n) : (P.s.st ? K.plates(P.s.st.n - 1).s.st.n : n); else n += k;
    go(n);
  }
  function go(n, u) { st.n = Math.max(MIN, Math.min(MAX, n)); if (u) st.u = u; board(); draw(); }
  $('#kmPrev').onclick = function () { step(-1); }; $('#kmNext').onclick = function () { step(1); }; $('#kmNow').onclick = function () { go(NOW, st.u === 'base' ? 'year' : st.u); };
  $('#nowX').onclick = function () { go(NOW, st.u === 'base' ? 'year' : st.u); $('#t-' + st.tab).focus({ preventScroll: true }); };
  $('#kmGo').onclick = function () { step(1); };
  $$('#kmU button').forEach(function (b) { b.onclick = function () { st.u = b.dataset.u; board(); draw(); }; });
  function info(pl) {
    selR = pl; $('#kmT').hidden = true; $('#kmK').hidden = true;
    var p = pt(), s = K.at(pl, p.c), b = p.b == null ? [] : K.bad(p, { year: '歳', month: '月', day: '日' }[st.u], mine()).filter(function (x) { return x.p === pl; }), r = R[pl];
    $$('#km .rm').forEach(function (g) { g.classList.toggle('sel', +g.dataset.p === pl); });
    $('#kmI').innerHTML = '<div class="kmi">' + M.gem(s, 46) + '<p><b>' + K.DIR[pl] + '・' + r.k + '</b> ' + YOMI[pl] + '<br>いまの住人は' + S[s].n + '。' + (st.u === 'base' ? 'ここが、もとの家です。' : 'もとの家は、' + K.DIR[s] + 'です。') + (mine() && s !== mine().h ? '<br>' + sn(mine().h) + 'から見ると、' + { hi: '似た仲間', give: '育てる相手', take: '育ててくれる相手', win: '気をつかう相手', lose: '気をつかう相手' }[K.rel(mine().h, s)] + '。' : '') + (b.length ? '<br>' + b.map(function (x) { return '<a href="#word-' + ({ teki: 'honmei', gteki: 'getsu' }[x.id] || x.id) + '">' + x.n + '</a>'; }).join('、') + 'と呼ばれる方位。' : '') + '</p></div>';
  }
  $('#km').addEventListener('click', function (e) { var g = e.target.closest('.rm,.st,.lb'); if (!g) { var q = document.elementsFromPoint(e.clientX, e.clientY).filter(function (x) { return x.closest && x.closest('.rm,.st'); })[0]; if (!q) return; g = q.closest('.rm,.st'); } info(g.dataset.p ? +g.dataset.p : K.pal(+g.dataset.s, center)); });
  $('#km').addEventListener('mousedown', function (e) { e.preventDefault(); });
  $('#km').addEventListener('keydown', function (e) { var k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k && st.u !== 'base') { e.preventDefault(); step(k); return; } var pl = +e.key, L = [9, 2, 7, 6, 1, 8, 3, 4, 5], u = { ArrowDown: 1, ArrowUp: -1, Enter: 1, ' ': 1 }[e.key]; if (pl >= 1 && pl <= 9) info(pl); else if (u) { e.preventDefault(); info(selR ? L[(L.indexOf(selR) + u + 9) % 9] : 9); } });

  /* ================= 生年月日 ================= */
  function sel(m, d, y) {
    m.innerHTML = '<option value="">月</option>' + Array.from({ length: 12 }, function (_, i) { return '<option value="' + (i + 1) + '">' + (i + 1) + '月</option>'; }).join('');
    function fill() { var n = +m.value ? new Date(Date.UTC(num(y.value) || 2000, +m.value, 0)).getUTCDate() : 31, c = d.value; d.innerHTML = '<option value="">日</option>' + Array.from({ length: n }, function (_, i) { return '<option value="' + (i + 1) + '">' + (i + 1) + '日</option>'; }).join(''); if (c && +c <= n) d.value = c; }
    m.addEventListener('change', fill); y.addEventListener('input', fill); fill(); return fill;
  }
  // 1990 / 昭和60 / S60 / 全角
  function num(v) { v = String(v).normalize('NFKC').replace(/[\s年]/g, '').replace(/元$/, '1'); var a = v.match(/^(明治|大正|昭和|平成|令和|[MTSHR])(\d{1,2})$/i); if (a) { var lim = { 明: 45, m: 45, 大: 15, t: 15, 昭: 64, s: 64, 平: 31, h: 31, 令: 99, r: 99 }[a[1][0].toLowerCase()]; if (+a[2] > lim || +a[2] < 1) return NaN; } if (a) return { 明: 1867, m: 1867, 大: 1911, t: 1911, 昭: 1925, s: 1925, 平: 1988, h: 1988, 令: 2018, r: 2018 }[a[1][0].toLowerCase()] + +a[2]; return /^\d{4}$/.test(v) ? +v : NaN; }
  function read(y, m, d, err, yo) {
    var a = num(y.value), bad = null, t = ''; [y, m, d].forEach(function (e) { e.removeAttribute('aria-invalid'); });
    if (!(a >= 1900 && a <= 2050)) { bad = y; t = /^(昭和|平成|大正|明治|[MTSH])\d+$/i.test(String(y.value).normalize('NFKC').trim()) ? 'その年号に、その年はありません。1990 のような西暦か、次の年号で入れてください。' : '年は、1990 や 昭和60 のように、1900年から2050年で入れてください。'; } else if (yo && !+m.value && !+d.value) { err.textContent = ''; return { y: a, yo: 1 }; } else if (!+m.value) { bad = m; t = '月をえらんでください。'; } else if (!+d.value) { bad = d; t = '日をえらんでください。'; }
    err.textContent = t; if (bad) { bad.setAttribute('aria-invalid', 'true'); bad.focus(); return null; } return { y: a, m: +m.value, d: +d.value };
  }
  var fillD = sel($('#mm'), $('#dd'), $('#yy')), old = load(KEY);
  if (old && valid(+old.y, +old.m, +old.d)) { $('#yy').value = old.y; $('#mm').value = old.m; fillD(); $('#dd').value = old.d; st.me = K.born(+old.y, +old.m, +old.d); $('#form').classList.add('fd'); }
  $('#fdB').onclick = function () { $('#form').classList.remove('fd'); $('#yy').focus(); };
  $('#form').addEventListener('submit', function (e) { e.preventDefault(); var v = read($('#yy'), $('#mm'), $('#dd'), $('#err')); if (!v) { if (!st.guest) $('#ans').hidden = true; if (st.me) $('#err').textContent += '下は、前に入れた日の結果です。'; return; } save(KEY, v); st.me = K.born(v.y, v.m, v.d); st.guest = null; if (st.u === 'base') st.u = 'year'; board(); ans(); tab('me'); if (innerWidth <= 860) scrollTo({ top: $('#ans').getBoundingClientRect().top + scrollY - 8, behavior: RM && RM.matches ? 'auto' : 'smooth' }); });
  // 部屋ごとの一言(年・月・日に共通)
  var YOMI = [null, '休んで、ととのえる', '土台をつくる', '新しく始める', 'つながりが広がる', 'ふりかえり、見なおす', '大きな役をまかされる', '楽しみ、味わう', '変わりめに立つ', 'はっきりと目立つ'];
  function nowT(b) { var P = K.plates(NOW), pl = K.pal(b.h, P.year.c), nx = K.setsu(P.year.y + 1, 1), p2 = nx && K.pal(b.h, K.yearStar(P.year.y + 1)); return '<b>' + P.year.y + '年は、' + R[pl].k + '。</b>' + YOMI[pl] + '年とされます。' + (nx && nx.n - NOW < 62 ? '<br><b>' + (P.year.y + 1) + '年2月からは、' + R[p2].k + '。</b>' + YOMI[p2] + '年とされます。' : ''); }
  function ans() { var b = mine(), e = $('#ans'); e.hidden = !b; if (!b) return; e.innerHTML = M.gem(b.h, 60) + '<p><small>' + (st.guest ? '送られてきた星。本命星は' : b.y + '年' + b.m + '月' + b.d + '日生まれの本命星は') + '</small><b>' + S[b.h].n + '</b><small>月命星は' + S[b.g].n + '</small></p><button type="button" class="btn btn-s btn-g" id="more">くわしく</button><p class="an2">' + nowT(b) + '</p>'; $('#more').onclick = function () { tab('me', true); }; }

  /* ================= タブ ================= */
  var TB = ['me', 'houi', 'koyomi', 'hoshi', 'michi'];
  function tab(id, scroll, keep) {
    st.tab = id; TB.forEach(function (t) { var on = t === id; $('#p-' + t).hidden = !on; var b = $('#t-' + t); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }); $$('.faqs details').forEach(function (e) { e.hidden = e.dataset.t.split(' ').indexOf(id) < 0; });
    document.documentElement.style.scrollPaddingTop = $('#tabs').offsetHeight + 16 + 'px'; draw(); if (!keep) history.replaceState(null, '', '#' + id);
    if (scroll) { var y = $('#tabs').getBoundingClientRect().top + scrollY - 2; scrollTo({ top: y, behavior: RM && RM.matches ? 'auto' : 'smooth' }); }
  }
  $('#tabs').addEventListener('click', function (e) { var b = e.target.closest('[role=tab]'); if (b) tab(b.id.slice(2), (function (t) { return t < 10 || t > innerHeight * .45; })($('#tabs').getBoundingClientRect().top)); });
  $('#tabs').addEventListener('keydown', function (e) { var i = TB.indexOf(st.tab), k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (e.key === 'Home') i = 0; else if (e.key === 'End') i = 4; else if (k) i = (i + k + 5) % 5; else return; e.preventDefault(); tab(TB[i]); $('#t-' + TB[i]).focus(); });
  function draw() { if (st.tab === 'me') pMe(); else if (st.tab === 'houi') window.KH.draw(); else if (st.tab === 'koyomi') pCal(); else if (st.tab === 'hoshi') pYear(); }

  /* ================= わたしの星 ================= */
  var GT = { 木火: '木が燃えて、火になる', 火土: '火が燃えつきて、土になる', 土金: '土の中から、金がとれる', 金水: '冷えた金に、水がつく', 水木: '水が、木を育てる' };
  var KT = { 木土: ['木が、土から養分をとる', '根があるから、土は流れない'], 土水: ['土が、水をせきとめる', '土手があるから、川は流れる'], 水火: ['水が、火を消す', '水と火があるから、お湯がわく'], 火金: ['火が、金をとかす', 'とかすから、鐘ができる'], 金木: ['金のおのが、木を切る', '切るから、家が建つ'] };
  function relText(a, b, na, nb) {
    var x = K.EL[a], y = K.EL[b], r = K.rel(a, b);
    if (r === 'hi') return { k: '比和', t: '同じ「' + x + '」どうし', s: '似ているので話が早い、似すぎてゆずらない。本によって、両方の見かたがあります。', f: '＝' };
    if (r === 'give') return { k: '相生', t: GT[x + y], s: na + 'が' + nb + 'を育てる組みあわせ、とされます。', f: '→' };
    if (r === 'take') return { k: '相生', t: GT[y + x], s: nb + 'が' + na + 'を育てる組みあわせ、とされます。', f: '←' };
    var q = r === 'win' ? KT[x + y] : KT[y + x]; return { k: '相剋', t: q[0], s: '気をつかう組みあわせ、とされます。でも、見かたを変えると「' + q[1] + '」。', f: r === 'win' ? '→' : '←' };
  }
  function why(b) {
    var s = b.s, y1 = K.setsu(b.y, 1), pre = s.ky < b.y, bf = K.before(b.y, b.m, b.d), dg = String(s.ky).split('').reduce(function (a, c) { return a + +c; }, 0), d2 = dg > 9 ? String(dg).split('').reduce(function (a, c) { return a + +c; }, 0) : dg, d3 = d2 > 9 ? 1 + d2 % 10 : d2, r = 11 - d3;
    return '<ol class="why"><li><b>年を決める</b>' + b.y + '年の立春は' + y1.m + '月' + y1.d + '日。' + (pre ? 'あなたはその前の生まれなので、<b>' + s.ky + '年</b>で数えます。' : 'あなたはその日か、あとの生まれなので、そのまま<b>' + b.y + '年</b>です。') + '</li><li><b>本命星を出す</b>' + String(s.ky).split('').join('+') + '=' + dg + (dg > 9 ? '、' + String(dg).split('').join('+') + '=' + d2 : '') + (d2 > 9 ? '、1+' + (d2 % 10) + '=' + d3 : '') + '。11から' + d3 + 'を引いて' + r + (r > 9 ? '、9より大きいので9を引いて' + (r - 9) : '') + '。答えは<b>' + S[b.h].n + '</b>です。</li><li><b>月命星を出す</b>生まれた日は、' + (s.st ? K.fromDn(s.st.n).m + '月' + K.fromDn(s.st.n).d + '日の「' + s.st.name + '」' : '前の年の「大雪」') + 'から始まる月。' + sn(b.h) + 'の年のこの月は、<b>' + S[b.g].n + '</b>が真ん中です。</li></ol>' +
      (bf ? '<p class="edge"><b>節目の日の生まれです。</b>この日の' + bf.on.h + '時' + ('0' + bf.on.mi).slice(-2) + '分ごろが「' + bf.on.name + '」の時刻。日で分ける人は上の答えですが、時刻で分ける人は、それより前に生まれた場合、本命星を' + S[bf.h].n + '、月命星を' + S[bf.g].n + 'と読みます。</p>' : '') +
      (b.sp ? '<p class="edge"><b>日の星は、暦で答えが分かれる時期です。</b>1916〜17年、1928〜29年、1951〜52年、2019〜20年は、折り返しの決めかたがちがい、別の星をのせた暦があります。</p>' : '');
  }
  function yearCells(h, ky) { var o = '', a = ky - 1; for (var y = a; y < a + 9; y++) { var pl = K.pal(h, K.yearStar(y)); o += '<button type="button" data-y="' + y + '" aria-pressed="' + (y === ky) + '"' + (y === K.plates(NOW).year.y ? ' class="now"' : '') + '>' + M.scene(pl) + '<b>' + y + '</b><span>' + R[pl].k.replace('の部屋', '') + '</span></button>'; } return o; }
  function dirs(b, p, u) {   // 方位ごとの札
    var bad = K.bad(p, u, b), g = K.good(b), o = { ng: [], ok: [] };
    [1, 8, 3, 4, 9, 2, 7, 6].forEach(function (pl) { var x = bad.filter(function (q) { return q.p === pl && q.lv === 2; }), w = bad.filter(function (q) { return q.p === pl && q.lv === 1; }), s = K.at(pl, p.c); if (x.length) o.ng.push([pl, ['all', 'me'].map(function (w1) { var z = x.filter(function (q) { return q.who === w1; }).map(function (q) { return q.n; }); return z.length ? '<span>' + z.join('・') + '<small>' + (w1 === 'all' ? 'みんな同じ' : 'あなただけ') + '</small></span>' : ''; }).join('')]); else if (g.best.indexOf(s) >= 0 && !w.length) o.ok.push([pl, sn(s), 1]); else if (g.all.indexOf(s) >= 0) o.ok.push([pl, sn(s), w.length ? -1 : 0, w.map(function (q) { return q.n; }).join('・')]); });
    return o;
  }
  function books(r) { return '<h4>本では、こう読まれる</h4><ul class="bk"><li>' + r.b[0] + '。</li><li>' + r.b[1] + '。</li></ul><p class="small">呼び名は「' + r.nm.join('」「') + '」など、本によってちがいます。</p>' + src(['unki', 'unki2']); }
  function life(r) { return '<h4>暮らしにあてはめると<small>Myonの提案</small></h4><dl class="w3"><div><dt>仕事</dt><dd>' + r.w[0] + '</dd></div><div><dt>人</dt><dd>' + r.w[1] + '</dd></div><div><dt>家</dt><dd>' + r.w[2] + '</dd></div></dl>'; }
  function toM(t) { return t.replace(/年(?=とされ|です|でも|と呼|。)/g, '月'); }
  function lifeS(s) { var l = D.L[s]; return '<dl class="w3"><div><dt>仕事</dt><dd>' + l[0] + '</dd></div><div><dt>人づきあい</dt><dd>' + l[1] + '</dd></div><div><dt>休みかた</dt><dd>' + l[2] + '</dd></div></dl>'; }
  function mdet(b, P) { var pl = K.pal(b.h, P.month.c), r = R[pl], d = dirs(b, P.month, '月'), s = K.fromDn(P.s.st.n), e = P.s.en ? K.fromDn(P.s.en.n - 1) : null; return '<div class="md"><p class="pn">' + s.m + '月' + s.d + '日' + (e ? 'から' + e.m + '月' + e.d + '日' : '') + 'は、' + r.k + '</p><p>' + toM(r.x) + '</p>' + toM(life(r)) + '<p class="mdd"><b>避ける人がいる方位</b>' + d.ng.map(function (x) { return K.DIR[x[0]] + '(' + x[1].replace(/<small>.*?<\/small>/g, '').replace(/<\/span><span>/g, '・').replace(/<[^>]+>/g, '') + ')'; }).join('、') + '</p><p class="mdd ok"><b>吉方位とされる方位</b>' + (d.ok.length ? d.ok.map(function (x) { return K.DIR[x[0]] + (x[2] > 0 ? '(最大吉方)' : x[2] < 0 ? '(ただし' + x[3] + ')' : '') + ybT(x[0], P, b); }).join('、') : 'なし') + '</p></div>'; }
  function guestT(b, P) {
    var c = P.year.c, host = K.pal(b.h, c), come = K.at(b.h, c), nm = '「' + R[b.h].k + '」'; if (host === b.h) return '<h4>星と部屋を、重ねて読む</h4><p>この年は、すべての星が自分の家に帰る年。' + sn(b.h) + 'も、もとの' + nm + 'にいます。九年に一度の、ふりだしの年と読む人もいます。</p>' + src(['yakuU', 'doukaiK']);
    var a = relText(b.h, host, sn(b.h), sn(host)), q = relText(b.h, come, sn(b.h), sn(come));
    return '<h4>星と部屋を、重ねて読む<small>同会・被同会</small></h4><div class="dk"><div>' + M.gem(host, 56) + '<div><p><b>あなたは、' + S[host].n + 'の家へ</b><small>自分から動くこと</small></p><p>' + D.G[host] + '。五行では「' + a.t + '」(' + a.k + ')。</p></div></div><div>' + M.gem(come, 56) + '<div><p><b>あなたの家' + nm + 'には、' + S[come].n + 'が来る</b><small>まわりから来ること</small></p><p>' + D.G[come] + '。五行では「' + q.t + '」(' + q.k + ')。</p></div></div></div><p class="small">動詞は、星のたとえからMyonがえらびました。どちらを重く見るかは、流派でちがいます。</p>' + src(['yakuU', 'doukaiK']);
  }
  var gone = null;
  function pMe() {
    var b = st.guest || st.me, P = K.plates(st.n), el = $('#p-me');
    if (!b) { el.innerHTML = '<div class="ask"><p class="big">生年月日を入れると、甲羅の上にあなたの星の旗が立ちます。</p><p>今年どの部屋にいるか、9年の道のり、避ける人がいる方位と吉方位、家族との組みあわせがわかります。</p><button type="button" class="btn" id="askB">生年月日を入れる</button>' + (gone ? '<button type="button" class="lk" id="undo">消した生年月日を、元にもどす</button>' : '') + '</div>' + yearTable(); if ($('#undo')) $('#undo').onclick = function () { var g = gone; gone = null; $('#yy').value = g.y; $('#mm').value = g.m; fillD(); $('#dd').value = g.d; $('#form').requestSubmit(); }; $('#askB').onclick = function () { $('#yy').focus(); $('#yy').scrollIntoView({ block: 'center' }); }; return; }
    var ky = P.year.y, pl = K.pal(b.h, P.year.c), r = R[pl], inc = b.inc, dd = dirs(b, P.year, '歳'), rl = relText(b.h, b.g, '本命星', '月命星');
    var mon = '', k; var y0 = K.setsu(ky, 1); for (k = 1; k <= 12; k++) { var a = k < 12 ? K.setsu(ky, k) : K.setsu(ky + 1, 0); if (!a) break; var q = K.pal(b.h, K.monthStar(ky, k)); mon += '<button type="button" data-n="' + a.n + '" aria-pressed="' + (P.s.k === k && st.u === 'month') + '"' + (NOW >= a.n && NOW < a.n + 29 && K.plates(NOW).s.k === k ? ' class="now"' : '') + ' style="--c:' + M.W[q][0] + '"><i></i><b>' + a.m + '/' + a.d + '〜</b><span>' + R[q].k.replace('の部屋', '') + '</span></button>'; }
    el.innerHTML = '<div class="mn" role="group" aria-label="この中の目次">' + [['mY', '今年の部屋'], ['mM', '月ごと'], ['mH', '方位'], ['mS', '性格']].concat(st.guest ? [] : [['ppl', '家族を足す']]).map(function (x) { return '<button type="button" data-go="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' + (st.guest ? '<p class="gst">送られてきた星を見ています。<button type="button" class="lk" id="gstX">自分の星を見る</button></p>' : '') +
      '<div class="idc"><div class="idm">' + M.gem(b.h, 116) + '<div><p class="k">本命星<small>生まれた年の星</small></p><h2>' + S[b.h].n + '</h2><p class="yo">' + S[b.h].y + '・' + S[b.h].h + '。</p></div></div><div class="ids"><div>' + M.gem(b.g, 62) + '<p><span class="k">月命星<small>生まれた月の星</small></span><b>' + S[b.g].n + '</b></p></div>' + (b.y ? '<div>' + M.gem(b.ds, 62) + '<p><span class="k">日命星<small>使う人は少なめ</small></span><b>' + S[b.ds].n + '</b></p></div>' : '') + '</div></div>' +
      (b.y ? (K.before(b.y, b.m, b.d) ? '<p class="edge lite">生まれた日が、ちょうど節目の日です。時刻で星が変わる見かたがあります。</p>' : '') + '<details class="fold"' + (K.before(b.y, b.m, b.d) ? ' open' : '') + '><summary>なぜ、この星?</summary>' + why(b) + '</details>' : '') +
      '<section class="blk" id="mY"><h3>' + ky + '年は、' + r.k + '</h3><p class="sub">' + (ky === K.plates(NOW).year.y ? '次の立春、' + (function () { var q = K.setsu(ky + 1, 1); return q ? q.y + '年' + q.m + '月' + q.d + '日の前の日まで。' : ''; })() : (function () { var q = K.setsu(ky, 1), z = K.setsu(ky + 1, 1); return q.y + '年' + q.m + '月' + q.d + '日の立春から' + (z ? '、' + z.y + '年' + (z.m) + '月' + (z.d - 1) + '日まで。' : '。'); })()) + '絵を押すと、ほかの年が見られます。</p>' + (st.n === NOW && P.s.k >= 11 ? '<p><button type="button" class="btn btn-s btn-g" id="nxY">' + (ky + 1) + '年を先に見る</button></p>' : '') +
      '<div class="now9"><div class="big9">' + M.scene(pl) + '<div><p class="pn">' + (pl === 5 ? '真ん中' : K.DIR[pl]) + '・' + r.n + '<small>' + r.t + '</small></p><p>' + r.x + '</p>' + books(r) + '</div></div>' + guestT(b, P) + life(r) + '<p class="small">いちばん高い年は、火の部屋とする本、風の部屋とする本、真ん中から空の部屋とする本に分かれます。</p><div class="y9" role="group" aria-label="9年の道のり">' + yearCells(b.h, ky) + '</div></div>' +
      '<h4 id="mM">' + ky + '年の、月ごとの部屋</h4><div class="m12" role="group" aria-label="月ごとの部屋">' + mon + '</div>' + (st.u === 'month' ? mdet(b, P) : '<p class="small">月を押すと、その月の読みと方位が出ます。</p>') + '</section>' +
      '<section class="blk" id="mH"><h3>' + ky + '年の方位</h3><div class="d2"><div class="ng"><h4>避ける人がいる方位</h4><ul>' + dd.ng.map(function (x) { return '<li><b>' + K.DIR[x[0]] + '</b><div>' + x[1] + '</div></li>'; }).join('') + '</ul></div><div class="ok"><h4>吉方位とされる方位</h4>' + (dd.ok.length ? '<ul>' + dd.ok.map(function (x) { return '<li><b>' + K.DIR[x[0]] + '</b>' + x[1] + 'がいる' + (x[2] > 0 ? '<small>最大吉方</small>' : x[2] < 0 ? '<small>ただし' + x[3] + '。数えない流派もあります</small>' : '<small>本命星だけに合う</small>') + '</li>'; }).join('') + '</ul>' : '<p>この年は、ありません。月や日の盤には出てくることがあります。</p>') + '</div></div>' + (function () { var w = K.bad(P.year, '歳', b).filter(function (q) { return q.lv === 1; }); return w.length ? '<p class="small">月命星でも見る人は、' + w.map(function (q) { return K.DIR[q.p] + '(' + q.n + ')'; }).join('と') + 'も避けます。数えない流派もあるので、上の一覧には入れていません。</p>' : ''; })() + '<p class="small">引っ越しや長い旅は年と月、短い旅は月と日の盤を見る人が多くいます。方位と出来事の関係を確かめた研究は、見つかっていません。</p><button type="button" class="btn btn-s" id="toH">行き先で調べる</button></section>' +
      '<section class="blk" id="mS"><h3>星の性格</h3><div class="pr2"><div><h4>' + S[b.h].n + '<small>外から見えるあなた</small></h4><p>' + S[b.h].now + '</p><p><b>気をつけたいところ</b><br>' + S[b.h].care + '</p>' + oldChips(b.h) + '</div><div><h4>' + S[b.g].n + '<small>内がわのあなた</small></h4><p>' + S[b.g].in + '</p><p class="rl"><b>' + rl.t + '</b>' + (b.h === b.g ? '本命星と月命星が同じ人。外と内で、同じ顔をもつといわれます。' : { hi: '外と内が、似た性質です。', x: '' }[rl.k === '比和' ? 'hi' : 'x'] + (rl.k === '相生' ? '外と内が、自然に助けあうとされます。' : rl.k === '相剋' ? '外と内がちがうぶん、' + '幅がある人、と読むこともできます。' : '')) + '</p></div><div><h4>' + (inc === 5 ? '中宮傾斜' : R[inc].n + '傾斜') + '<small>生まれた月の盤での居場所</small></h4><p>' + (inc === 5 ? '本命星が真ん中にいます。このまま読む人と、反対の卦に読みかえる人がいて、決まりは一つではありません。' : '生まれた月、あなたの星は' + K.DIR[inc] + 'の' + R[inc].k + 'にいました。' + INC[inc]) + '</p></div></div><h4>' + sn(b.h) + 'の、力の出しかた<small>Myonの見立て</small></h4>' + lifeS(b.h) + '<p class="small">性格は、いまの本や記事でよく言われることの一例です。力の出しかたは、星のたとえと五行からMyonが書きました。生まれ年で性格が決まることを確かめた研究は、見つかっていません。</p>' + src(['dmm', 'shuogua', 'stella']) + '</section>' +
      (st.guest ? '' : '<section class="blk" id="ppl"></section>') +
      '<div class="act"><button type="button" class="btn" id="png">この盤を画像で保存</button><button type="button" class="btn btn-g" id="shr">星のリンクを送る</button></div><p class="small">入れた生年月日は、このブラウザーの中にだけ残ります。リンクに入るのは星だけです。保存する画像には、家族の旗の呼び名も入ります。' + (st.guest ? '' : '<button type="button" class="lk" id="del">入れた生年月日を消す</button>') + '</p>';
    $$('.mn button', el).forEach(function (x) { x.onclick = function () { $('#' + x.dataset.go).scrollIntoView({ block: 'start', behavior: RM && RM.matches ? 'auto' : 'smooth' }); }; });
    if ($('#del')) $('#del').onclick = function () { gone = st.me; try { localStorage.removeItem(KEY); } catch (e) {} st.me = null; $('#form').reset(); $('#form').classList.remove('fd'); board(); ans(); tab('me'); toast('生年月日を消しました'); $('#yy').focus(); };
    $$('.y9 button', el).forEach(function (x) { x.onclick = function () { var y = +x.dataset.y; go(y === K.plates(NOW).year.y ? NOW : K.setsu(y, 1).n, 'year'); focusBack('.y9 [data-y="' + y + '"]'); }; });
    $$('.m12 button', el).forEach(function (x) { x.onclick = function () { var n = +x.dataset.n; go(n, 'month'); focusBack('.m12 [data-n="' + n + '"]'); }; });
    if ($('#nxY')) $('#nxY').onclick = function () { go(K.setsu(ky + 1, 1).n, 'year'); focusBack('.y9 [data-y="' + (ky + 1) + '"]'); };
    $('#toH').onclick = function () { tab('houi', true); }; $('#png').onclick = png; $('#shr').onclick = share; if ($('#gstX')) $('#gstX').onclick = function () { st.guest = null; board(); ans(); tab('me'); if (!st.me) $('#yy').focus(); };
    if (!st.guest) people();
  }
  function focusBack(q) { var e = $(q); if (e) e.focus({ preventScroll: true }); }
  var INC = { 1: '人の話をよく聞き、苦労の中で強くなるといわれます。', 2: '人を育て、支える役に向くといわれます。', 3: '先に動いて、道をひらくといわれます。', 4: '人と人をつなぎ、信用を集めるといわれます。', 6: 'まとめ役になり、高い目標をもつといわれます。', 7: '人を楽しませ、場を明るくするといわれます。', 8: 'こつこつ積みあげ、節目で変わるといわれます。', 9: '見つけるのが早く、表に立つといわれます。' };
  function oldChips(s) { return S[s].old.length ? '<p class="oc"><b>古い一覧では、こんなものの仲間</b>' + S[s].old.map(function (x) { return '<span title="' + x[0] + '">' + x[1] + '</span>'; }).join('') + '</p>' : '<p class="oc"><b>古い一覧には、ありません</b>五黄は八つの卦と組にならない、ただ一つの星です。</p>'; }

  /* ---- みんなの星 ---- */
  var pair = [0, 1];
  function pairT(x, y, t) {
    var nx = esc(x.nm), ny = esc(y.nm), P = K.plates(st.n).year, gx = K.good(x).all, gy = K.good(y).all, bx = K.bad(P, '歳', x).concat(K.bad(P, '歳', y)).filter(function (q) { return q.lv === 2; }), g = [1, 8, 3, 4, 9, 2, 7, 6].filter(function (p) { var s = K.at(p, P.c); return gx.indexOf(s) >= 0 && gy.indexOf(s) >= 0 && !bx.some(function (q) { return q.p === p; }); }), r = K.rel(x.h, y.h),
      tip = r === 'hi' ? (x.h === y.h ? '同じ星の二人。得意も苦手も似ているので、役を日替わりにするのも手です。' : '「' + S[x.h].h + '」人と、「' + S[y.h].h + '」人。同じ五行でも、進みかたがちがいます。') : r === 'give' ? nx + 'が手を貸す側になりやすい組。ときどき、役を入れかえてみてください。' : r === 'take' ? ny + 'が手を貸す側になりやすい組。ときどき、役を入れかえてみてください。' : 'ペースがちがう組。急ぐ日と待つ日を、先に話しておくと楽です。',
      m = x.g && y.g ? relText(x.g, y.g, nx, ny) : null;
    return '<dl class="pd"><div><dt>つきあいかた<small>Myonの提案</small></dt><dd>' + tip + '</dd></div>' + (m ? '<div><dt>月命星どうし</dt><dd>' + sn(x.g) + 'と' + sn(y.g) + '。' + m.t + '(' + m.k + ')。</dd></div>' : '') + '<div><dt>' + P.y + '年、二人に共通の吉方位</dt><dd>' + (g.length ? g.map(function (p) { return K.DIR[p]; }).join('、') : 'ありません。月や日の盤には出てくることがあります。') + '</dd></div></dl>';
  }
  function grid(a) { var n3 = function (p) { return '<span>' + esc(p.nm) + '</span>'; }; return '<div class="gw"><table class="gt"><caption>みんなの組みあわせ。押すと、くわしく出ます' + (a.length > 4 ? '。横に動かせます' : '') + '</caption><thead><tr><td></td>' + a.map(function (p) { return '<th scope="col">' + n3(p) + '</th>'; }).join('') + '</tr></thead><tbody>' + a.map(function (p, i) { return '<tr><th scope="row">' + n3(p) + '</th>' + a.map(function (q, j) { if (i === j) return '<td class="o">・</td>'; var t = relText(p.h, q.h, '', ''); return '<td><button type="button" data-p="' + i + '-' + j + '" aria-pressed="' + (pair[0] === i && pair[1] === j) + '" class="r' + { 比和: 1, 相生: 2, 相剋: 3 }[t.k] + '" aria-label="' + esc(p.nm) + 'と' + esc(q.nm) + '、' + t.k + '">' + { 比和: '似る', 相生: '助ける', 相剋: '気づかう' }[t.k] + '</button></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
  function people() {
    var a = who(), el = $('#ppl'), P = K.plates(st.n).year; if (pair[0] >= a.length || pair[1] >= a.length || pair[0] === pair[1]) pair = [0, 1];
    var h = '<h3>みんなの星</h3><p class="sub">家族や友だちを足すと、甲羅の上に旗が立ちます。8人まで。年だけでも足せますが、1月と2月の生まれなら、月と日も入れてください。</p><ul class="pl">' + a.map(function (p, i) { var pl = K.pal(p.h, P.c); return '<li>' + M.gem(p.h, 44) + '<span><b>' + esc(p.nm) + '</b>' + S[p.h].n + '<small>' + P.y + '年は' + R[pl].k + '</small></span>' + (i ? '<button type="button" class="x2" data-i="' + (i - 1) + '" aria-label="' + esc(p.nm) + 'を消す">×</button>' : '') + '</li>'; }).join('') + '</ul>';
    if (st.ppl.length < 8) h += '<form id="pf" class="pf" novalidate><label>呼び名(8文字まで)<input class="field" id="pn" maxlength="8" placeholder="例 母" autocomplete="off"></label><label>生まれた年<input class="field" id="py" maxlength="6" placeholder="例 昭和35" autocomplete="off"></label><label>月<select class="field" id="pm"></select></label><label>日<select class="field" id="pd"></select></label><button class="btn btn-s" type="submit">足す</button><p class="msg" id="pe" role="status"></p></form>';
    if (a.length > 1) { var op = function (v) { return a.map(function (p, i) { return '<option value="' + i + '"' + (i === v ? ' selected' : '') + '>' + esc(p.nm) + '</option>'; }).join(''); }, x = a[pair[0]], y = a[pair[1]], t = relText(x.h, y.h, esc(x.nm), esc(y.nm)); h += '<div class="pw' + (a.length > 2 ? ' g' : '') + '">' + (a.length > 2 ? grid(a) : '') + '<div class="pair"><div class="ps"><select class="field" id="pa" aria-label="ひとりめ">' + op(pair[0]) + '</select><span>と</span><select class="field" id="pb" aria-label="ふたりめ">' + op(pair[1]) + '</select></div><div class="pg">' + M.gem(x.h, 76) + '<i>' + t.f + '</i>' + M.gem(y.h, 76) + '</div><p class="pt"><b>' + t.t + '</b><small>' + t.k + '</small></p><p>' + t.s + '</p>' + pairT(x, y, t) + (K.EL[x.h] + K.EL[y.h] === '水火' || K.EL[x.h] + K.EL[y.h] === '火水' ? '<p class="small">もとの五行では、水と火は助けあう面もある、と天文学者の新城新蔵は1926年に話しています。</p>' : '') + '<p class="small">相性は、五行だけで決める見かたです。生まれ月まで使う本もあり、実際の仲との関係を調べた研究は見つかっていません。</p></div></div>'; }
    el.innerHTML = h;
    $$('.x2', el).forEach(function (b) { b.onclick = function () { st.ppl.splice(+b.dataset.i, 1); save(KEY2, st.ppl); board(); people(); focusBack('#pn'); }; });
    if ($('#pf')) { sel($('#pm'), $('#pd'), $('#py')); $('#pf').onsubmit = function (e) { e.preventDefault(); var v = read($('#py'), $('#pm'), $('#pd'), $('#pe'), true); if (!v) return; v.nm = $('#pn').value.trim() || (st.ppl.length + 2) + '人め'; st.ppl.push(v); save(KEY2, st.ppl); pair = [0, st.ppl.length]; board(); people(); toast(v.nm + 'の旗を立てました'); }; }
    $$('.gt [data-p]', el).forEach(function (b) { b.onclick = function () { pair = b.dataset.p.split('-').map(Number); people(); focusBack('.gt [data-p="' + b.dataset.p + '"]'); }; });
    if ($('#pa')) { $('#pa').onchange = $('#pb').onchange = function () { var i = +$('#pa').value, j = +$('#pb').value; if (i === j) { if (this.id === 'pa') j = (i + 1) % a.length; else i = (j + 1) % a.length; } pair = [i, j]; var id = this.id; people(); focusBack('#' + id); }; }
  }

  /* ================= 年の早見 ================= */
  function yearTable() {
    var P = K.plates(st.n).year, y = P.y, five = K.pal(5, P.c), rows = '', s, q = K.setsu(y, 1);
    for (s = 1; s < 10; s++) { var pl = K.pal(s, P.c), nt = []; if (pl === 5) nt.push('<a href="#word-happou">八方ふさがり</a>'); if (pl === five && s === 5) nt.push('<a href="#word-goou">五黄殺</a>'); if (five !== 5 && pl === K.opp(five)) nt.push('<a href="#word-anken">暗剣殺</a>'); if (pl === K.palAt(((P.b + 6) % 12) * 30, 0)) nt.push('<a href="#word-ha">歳破</a>'); rows += '<tr' + (st.me && st.me.h === s ? ' class="me"' : '') + '><th scope="row"><span class="thg">' + M.gem(s, 34) + '<span>' + S[s].n + '</span></span></th><td>' + (pl === 5 ? '真ん中' : K.DIR[pl]) + '</td><td>' + R[pl].k + '<small>' + YOMI[pl] + '</small></td><td>' + nt.join('、') + '</td></tr>'; }
    return '<section class="blk yt"><h3>' + y + '年、九つの星の居場所</h3><p class="sub">' + q.y + '年' + q.m + '月' + q.d + '日の立春から1年。部屋の下の一言は、本でよく言われる読みを短くしたもの。右の欄は、避ける人がいる方位に当たるときの名前です。</p><div class="ytn"><button type="button" class="btn btn-s btn-g" data-k="-1">' + (y - 1) + '年</button><button type="button" class="btn btn-s btn-g" data-k="1">' + (y + 1) + '年</button></div><table><thead><tr><th scope="col">星</th><th scope="col">方位</th><th scope="col">部屋</th><th scope="col">呼ばれかた</th></tr></thead><tbody>' + rows + '</tbody></table><p class="small">2027年の話は、記事<a href="/posts/kyusei-2027-kyushi-kasei/">「2027年は九紫火星の年」</a>でも読めます。</p></section>';
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('.ytn [data-k]'); if (b) { st.u = 'year'; step(+b.dataset.k); focusBack('#p-' + st.tab + ' .ytn [data-k="' + b.dataset.k + '"]'); } });
  function pYear() { $('#yt').innerHTML = mine() ? yearTable() : ''; }

  /* ================= こよみ ================= */
  // 月の盤でも日の盤でも吉方位で、どちらにも避ける名前(薄もふくむ)がつかない方位
  function yb(p, P, b) { return K.bad(P.year, '歳', b).filter(function (q) { return q.p === p && q.lv === 2; }).map(function (q) { return q.n; }).join('・'); }
  function ybT(p, P, b) { var t = yb(p, P, b); return t ? '(年の盤では' + t + ')' : ''; }
  function both(n, b) { var P = K.plates(n), g = K.good(b).all, x = K.bad(P.month, '月', b), y = K.bad(P.day, '日', b); return [1, 8, 3, 4, 9, 2, 7, 6].filter(function (p) { return g.indexOf(K.at(p, P.month.c)) >= 0 && g.indexOf(K.at(p, P.day.c)) >= 0 && !x.concat(y).some(function (q) { return q.p === p; }) && !yb(p, P, b); }); }
  function dayT(b, P, n) {
    var pl = K.pal(b.h, P.day.c), d = dirs(b, P.day, '日'), f = both(n, b);
    return '<div class="mine"><p class="pn">' + (n === NOW ? '今日の' : 'この日の') + sn(b.h) + 'は、' + R[pl].k + '</p><p>' + YOMI[pl] + '日、と読めます。' + (f.length ? '月の盤と重なる吉方位は、<b>' + f.map(function (p) { return '<span class="nw">' + K.DIR[p] + '</span>'; }).join('、') + '</b>。' : '月の盤と重なる吉方位は、ありません。') + '</p><p class="mdd ok"><b>日の盤の吉方位</b>' + (d.ok.length ? d.ok.map(function (x) { return K.DIR[x[0]] + (x[2] > 0 ? '(最大吉方)' : x[2] < 0 ? '(ただし' + x[3] + ')' : '') + ybT(x[0], P, b); }).join('、') : 'なし') + '</p></div>';
  }
  function pCal() {
    if (st.n < K.dn(1901, 1, 1)) st.n = K.dn(1901, 1, 1); if (st.n > K.dn(2049, 12, 31)) st.n = K.dn(2049, 12, 31); var t = K.fromDn(st.n), P = K.plates(st.n), n0 = K.dn(t.y, t.m, 1), w0 = K.fromDn(n0).w, me = st.me, fit = [], last = new Date(Date.UTC(t.y, t.m, 0)).getUTCDate(), h = '', i, ev = [];
    for (i = 0; i < w0; i++) h += '<span class="e"></span>';
    for (i = 1; i <= last; i++) { var n = n0 + i - 1, d = K.dayStar(n), s = K.sm(t.y, t.m, i), on = s.on, c = (n + 4) % 7; if (on) ev.push(i + '日 ' + on.h + '時' + ('0' + on.mi).slice(-2) + '分ごろ「' + on.name + '」。' + (on.i === 1 ? '年と月' : '月') + 'の星が動きます。'); if (d.turn) ev.push(i + '日 日の星の折り返し。ここから一つずつ' + (d.up ? '増え' : '減り') + '、前の日と同じ星が続きます。'); var fd = me ? both(n, me) : [], mi = me && me.h === d.s; h += '<button type="button" data-n="' + n + '" class="' + (fd.length ? 'fi ' : '') + (mi ? 'mi ' : '') + (c === 0 ? 'su' : c === 6 ? 'sa' : '') + (n === NOW ? ' td' : '') + (on || d.turn ? ' ev' : '') + '" aria-pressed="' + (n === st.n) + '" aria-label="' + t.m + '月' + i + '日 ' + S[d.s].n + (on ? ' ' + on.name : '') + (mi ? ' あなたの星が真ん中' : '') + (fd.length ? ' 吉方位が重なる日' : '') + '"><b>' + i + '</b><i style="--c:' + M.COL[d.s] + '" class="s' + d.s + '">' + KJ[d.s] + '</i>' + (on ? '<em>' + on.name + '</em>' : d.turn ? '<em>折返し</em>' : '') + '</button>'; }
    if (me) for (i = Math.max(NOW, n0); i < Math.max(NOW, n0) + 90 && i <= MAX && fit.length < 6; i++) { var f1 = both(i, me); if (f1.length) fit.push([i, f1]); }
    $('#cal').innerHTML = '<div class="ch"><button type="button" class="sq" data-g="-1" aria-label="前の月">←</button><h3>' + t.y + '年' + t.m + '月</h3><button type="button" class="sq" data-g="1" aria-label="次の月">→</button></div><div class="cj"><label>年<select class="field" id="cY">' + Array.from({ length: 149 }, function (_, q) { return '<option' + (1901 + q === t.y ? ' selected' : '') + '>' + (1901 + q) + '</option>'; }).join('') + '</select></label><label>月<select class="field" id="cM">' + Array.from({ length: 12 }, function (_, q) { return '<option' + (q + 1 === t.m ? ' selected' : '') + '>' + (q + 1) + '</option>'; }).join('') + '</select></label>' + (st.n !== NOW ? '<button type="button" class="lk" id="cT">今日にもどる</button>' : '') + '</div><div class="cw" aria-hidden="true">' + WD.split('').map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div><div class="cg">' + h + '</div>' + (me ? '<p class="clg"><span class="g1">月と日の吉方位が重なる日</span><span class="g2">あなたの星が真ん中の日</span></p><p class="small">年の盤で避ける名前がつく方位は、重なる日からはずしています。</p>' + (fit.length ? '<p class="cfit"><b>' + (n0 > NOW ? 'この月から先の' : 'これからの') + '、重なる日</b>' + fit.map(function (x) { var q = K.fromDn(x[0]); return '<button type="button" data-n="' + x[0] + '">' + q.m + '/' + q.d + '<small>' + x[1].map(function (p) { return K.DIR[p]; }).join('、') + '</small></button>'; }).join('') + '</p>' : '') : '<p class="clg"><button type="button" class="lk" id="cAsk">生年月日を入れると、あなたに合う日にしるしがつきます</button></p>') + (ev.length ? '<ul class="cev">' + ev.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : '') + (K.split(st.n) ? '<p class="edge">この時期の日の星は、暦によってちがいます。ここでは、多くの暦と同じ数えかたにしました。</p>' : K.leap(st.n) ? '<p class="edge">およそ11年に一度の、閏の調整が入るころです。調整のおきかたで、日の星がちがう暦もあります。</p>' : '');
    $('#cY').onchange = $('#cM').onchange = function () { var y = +$('#cY').value, m = +$('#cM').value, q = K.fromDn(NOW), id = this.id; go(q.y === y && q.m === m ? NOW : K.dn(y, m, 1)); focusBack('#' + id); }; if ($('#cT')) $('#cT').onclick = function () { go(NOW); focusBack('#cal .td'); };
    if ($('#cAsk')) $('#cAsk').onclick = function () { $('#yy').focus(); $('#yy').scrollIntoView({ block: 'center' }); };
    $$('#cal .cg button, #cal .cfit button').forEach(function (b) { b.onclick = function () { var n = +b.dataset.n; go(n, 'day'); focusBack('#cal [data-n="' + n + '"]'); }; });
    $('#cal [data-g="-1"]').disabled = t.y === 1901 && t.m === 1; $('#cal [data-g="1"]').disabled = t.y === 2049 && t.m === 12;
    $$('#cal [data-g]').forEach(function (b) { b.onclick = function () { var y = t.y, m = t.m + +b.dataset.g; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } var q = K.fromDn(NOW); go(q.y === y && q.m === m ? NOW : K.dn(y, m, 1)); focusBack('#cal [data-g="' + b.dataset.g + '"]'); }; });
    $('#cday').innerHTML = '<h3>' + t.y + '年' + md(t) + '<small>' + WD[t.w] + '曜日・' + P.day.kan + 'の日</small></h3>' + (me ? dayT(me, P, st.n) : '') + '<div class="tri">' + [['year', '年', P.year], ['month', '月', P.month], ['day', '日', P.day]].map(function (x) { var bd = K.bad(x[2], { year: '歳', month: '月', day: '日' }[x[0]], me), mk = {}; bd.forEach(function (q) { if (q.lv === 2) mk[q.p] = 1; }); var ls = {}; bd.forEach(function (q) { if (q.lv === 2) (ls[q.p] = ls[q.p] || []).push(q.n); }); return '<div><p class="h4">' + x[1] + 'の盤</p>' + M.mini(x[2].c, { me: me && me.h, mark: mk, label: x[1] + 'の盤、真ん中は' + S[x[2].c].n }) + '<p class="tc">真ん中 <b>' + sn(x[2].c) + '</b></p><ul>' + Object.keys(ls).map(function (p) { return '<li><b>' + K.DIR[p] + '</b>' + ls[p].join('・') + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div><p class="small">南が上です。茶色い部屋は避ける人がいる方位' + (me ? '、白い部屋はあなたの星' : '') + '。' + (P.day.up ? 'いまは日の星が増えていく「陽遁」' : 'いまは日の星が減っていく「陰遁」') + 'の時期です。</p><div class="act"><button type="button" class="btn btn-s" id="cH">この日で方位を調べる</button></div>';
    $('#cH').onclick = function () { tab('houi', true); };
  }

  /* ================= 九つの星と言葉 ================= */
  $('#s9').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (s) { var ys = []; for (var y = 1912; y <= 2034; y++) if (K.yearStar(y) === s) ys.push(y); return '<a class="sc" href="#star-' + s + '">' + M.gem(s, 74) + '<span><b>' + S[s].n + '</b><small>' + S[s].y + '</small><span class="q">' + S[s].h + '</span><span class="ys">' + ys.map(function (y) { return '<i>' + y + '</i>'; }).join(' ') + '</span></span></a>'; }).join('');
  function star(s) {
    var x = S[s], r = R[s], k = K.kin(s);
    dlg('<div class="dh">' + M.gem(s, 92) + '<div><p class="k">' + x.y + '</p><h2 id="dlgH">' + x.n + '</h2><p>' + x.h + '。</p></div></div><div class="dsc">' + M.scene(s) + '</div><dl><dt>もとの部屋</dt><dd>' + (s === 5 ? '真ん中。八つの卦と組にならない、ただ一つの星です。' : K.DIR[s] + 'の' + r.k + '(' + r.n + ')。' + r.t + 'にたとえられます。') + '</dd><dt>五行</dt><dd>' + x.n[2] + '</dd><dt>古い一覧にあるもの</dt><dd>' + (x.old.length ? '<ul class="ol">' + x.old.map(function (o) { return '<li><b>' + o[1] + '</b><span lang="zh">' + o[0] + '</span></li>'; }).join('') + '</ul><small>中国の古典『易経』の「説卦伝」から。</small>' : 'ありません。「説卦伝」の一覧は八つの卦のためのもので、五黄の意味はあとの時代にできました。') + '</dd><dt>いまの本でよく言われること</dt><dd>' + x.now + x.care + '</dd><dt>仕事、人づきあい、休みかた(Myonの見立て)</dt><dd>' + D.L[s].join('<br>') + '</dd><dt>五行の色、季節、味</dt><dd>' + { 水: '黒、冬、しおからい', 木: '青(緑)、春、すっぱい', 火: '赤、夏、にがい', 土: '黄、季節の変わりめ、あまい', 金: '白、秋、からい' }[K.EL[s]] + '。星の名前の色とは、合わないこともあります。</dd><dt>食べものの例</dt><dd>' + x.food + '</dd><dt>五行で助けあう星</dt><dd>' + k.map(function (q) { return sn(q); }).join('、') + (s === 5 ? '' : [2, 8, 6, 7, 9].indexOf(s) >= 0 ? '。五黄も仲間ですが、方位では使いません' : '') + '</dd></dl>' + src(['shuogua', 'legge', 'dmm', 'food', 'gogyoC']));
  }
  var ALT = [['引っ越し', '引越し', '引越', 'ひっこし', '転居'], ['厄年', 'やくどし', '厄'], ['丙午', 'ひのえうま'], ['五黄の寅', 'ごおうのとら', '五黄と寅'], ['相性', 'あいしょう', '結婚'], ['八方ふさがり', '八方塞がり', '八方塞り', '塞がり', 'ふさがり', '八方塞'], ['恵方', 'えほう', '恵方巻'], ['大安', '六曜', 'ろくよう'], ['旅行', 'りょこう', '旅'], ['おみくじ', '当たる', 'あたる', '当たり']];
  var WC = 'すべて', words = $('#wl');
  function wlist() { $$('#wf button').forEach(function (b) { b.setAttribute('aria-pressed', b.textContent === WC); }); var q = ($('#wq').value || '').normalize('NFKC').trim(), kata = q.replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); }); var a = D.W.filter(function (w) { return (WC === 'すべて' || w.c === WC) && (!q || (w.n + w.y + w.t).indexOf(q) >= 0 || w.y.indexOf(kata) >= 0 || (w.k || '').indexOf(q) >= 0 || (w.k || '').indexOf(kata) >= 0 || ALT.some(function (a) { return (a.indexOf(q) >= 0 || a.indexOf(kata) >= 0) && a.some(function (z) { return (w.n + w.t).indexOf(z) >= 0; }); })); }); words.innerHTML = a.length ? a.map(function (w) { return '<details id="word-' + w.id + '"><summary><b>' + w.n + '</b><small>' + w.y + '</small></summary><p>' + w.t + '</p>' + src(w.s) + '</details>'; }).join('') : '<p class="none">この言葉の説明は、見つかりません。</p>'; var qs = q ? [q].concat((ALT.filter(function (a) { return a.indexOf(q) >= 0 || a.indexOf(kata) >= 0; })[0] || [])) : [], fq = q ? $$('.faqs details').filter(function (e) { return qs.some(function (z) { return e.textContent.indexOf(z) >= 0; }); }) : []; var o = q ? D.M.map(function (m, i) { return [i, m]; }).filter(function (x) { return qs.some(function (z) { return (x[1][0] + x[1][2]).indexOf(z) >= 0; }); }) : []; $('#wo').innerHTML = (fq.length ? '<p><b>「よくある質問」に答えがあります</b></p><ul>' + fq.map(function (e) { return '<li><a href="#' + e.id + '">' + $('b', e).textContent + '</a></li>'; }).join('') + '</ul>' : '') + (o.length ? '<p><b>「よく聞く話」にも出てきます</b></p><ul>' + o.map(function (x) { return '<li><a href="#my-' + x[0] + '">' + x[1][0] + '</a></li>'; }).join('') + '</ul>' : ''); $('#wn').textContent = a.length + '語'; }
  $('#wf').innerHTML = ['すべて', '避ける', '選ぶ', '盤', '暦', '方角'].map(function (c) { return '<button type="button" aria-pressed="false">' + c + '</button>'; }).join(''); $('#wf').onclick = function (e) { if (e.target.tagName === 'BUTTON') { WC = e.target.textContent; wlist(); } }; $('#wq').oninput = wlist; wlist();

  /* ================= 来た道 ================= */
  (function () {
    var L = [[4, 9, 2], [3, 5, 7], [8, 1, 6], [4, 3, 8], [9, 5, 1], [2, 7, 6], [4, 5, 6], [2, 5, 8]], i = 0, lay = [4, 9, 2, 3, 5, 7, 8, 1, 6];
    function rk() { var on = L[i]; $('#rk').innerHTML = '<svg viewBox="0 0 330 330" role="img" aria-label="洛書の図。' + on.join('+') + '=15">' + lay.map(function (n, j) { var x = 60 + (j % 3) * 105, y = 60 + Math.floor(j / 3) * 105; return '<g transform="translate(' + x + ' ' + y + ')" class="' + (on.indexOf(n) >= 0 ? 'on' : '') + '"><rect x="-48" y="-48" width="96" height="96" rx="16"/>' + M.stones(n, 19, 10.5, n % 2 ? '#fff' : '#26242E') + '</g>'; }).join('') + '</svg>'; $('#rkT').innerHTML = '<b>' + on.join(' + ') + ' = 15</b>'; }
    $('#rkB').onclick = function () { i = (i + 1) % 8; rk(); }; rk();
    (function () {
      function g9(f) { return lay.map(function (n, j) { return f(n, 30 + (j % 3) * 40, 30 + Math.floor(j / 3) * 40); }).join(''); }
      var N = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'], sv = function (h) { return '<svg viewBox="0 0 140 140" aria-hidden="true">' + h + '</svg>'; }, grid = '<path d="M10 10H130V130H10ZM50 10V130M90 10V130M10 50H130M10 90H130" fill="none" stroke="#26242E" stroke-width="2.5"/>';
      var E = [['漢より前', '禹がさずかったのは「九つの決まり」。亀も、数の図も、まだ出てきません。', sv('<rect x="22" y="8" width="96" height="124" fill="#E9D9B2" stroke="#8A6A34" stroke-width="3"/><path d="M41 8V132M60 8V132M79 8V132M98 8V132" stroke="#8A6A34" stroke-width="2"/>' + [31, 50, 69, 88, 108].map(function (x, i) { return '<path d="M' + x + ' 20V' + (92 + i * 6) + '" stroke="#26242E" stroke-width="5" stroke-dasharray="7 6"/>'; }).join('') + '<path d="M22 36H118M22 104H118" stroke="#7A3A16" stroke-width="3"/>')],
        ['漢の時代', '「太一」の神が、九つの宮をめぐる順番に。どの列を足しても15になります。', sv(grid + g9(function (n, x, y) { return '<text x="' + x + '" y="' + (y + 9) + '" text-anchor="middle" font-size="25" font-weight="900" fill="#26242E">' + N[n] + '</text>'; }))],
        ['唐の時代', '一の白から九の紫まで、星の色がそろいます。', sv(grid + g9(function (n, x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="15" fill="' + M.COL[n] + '" stroke="#26242E" stroke-width="2.5"/>'; }))],
        ['11〜12世紀', '白い丸と黒い点の図になり、「洛書」という名前で亀の話と結びつきます。', sv(g9(function (n, x, y) { return '<g transform="translate(' + x + ' ' + y + ')">' + M.stones(n, 9, 4.6, n % 2 ? '#fff' : '#26242E') + '</g>'; }))]];
      $('#evo').innerHTML = E.map(function (e) { return '<li>' + e[2] + '<b>' + e[0] + '</b><p>' + e[1] + '</p></li>'; }).join('');
    })();
    var PC = innerWidth > 860; $('#tl').innerHTML = D.T.map(function (t) { return '<li class="c' + { 中: 1, 日: 2, 米: 3 }[t[1]] + '"><details' + (PC ? ' open' : '') + '><summary><span class="yr">' + t[0] + '</span><b>' + t[2] + '</b></summary><p>' + t[3] + '</p>' + src(t[4]) + '</details></li>'; }).join('');
    var V = { 'ちがう': 'v1', '一部だけ': 'v2', '確かめられない': 'v3', '見かたが分かれる': 'v2' };
    $('#my').innerHTML = D.M.map(function (m, i) { return '<details id="my-' + i + '"><summary><span class="vd ' + V[m[1]] + '">' + m[1] + '</span><b>' + m[0] + '</b></summary><p>' + m[2] + '</p>' + src(m[3]) + '</details>'; }).join('');
    function sv(h, l) { return '<svg class="xp" viewBox="0 0 300 120" preserveAspectRatio="xMinYMid meet" role="img" aria-label="' + l + '">' + h + '</svg>'; }
    function bar(y, w, c, t, v) { return '<rect x="64" y="' + y + '" width="' + w + '" height="30" rx="6" fill="' + c + '"/><text x="0" y="' + (y + 21) + '">' + t + '</text><text x="' + (64 + w + 8) + '" y="' + (y + 21) + '">' + v + '</text>'; }
    function dots(n, tot, col, r, on, off) { var o = ''; for (var i = 0; i < tot; i++) o += '<circle cx="' + (10 + (i % col) * (280 / (col - 1))).toFixed(1) + '" cy="' + (12 + Math.floor(i / col) * r * 2.9).toFixed(1) + '" r="' + r + '" fill="' + (i < n ? on : off) + '"/>'; return o; }
    var PIC = { '0件': sv('<g transform="translate(122 60)"><rect x="-120" y="-46" width="240" height="92" rx="12" fill="#F4F1EA"/><path d="M-90 -18h110M-90 0h150M-90 18h80" stroke="#DDD5C6" stroke-width="9" stroke-linecap="round"/><circle cx="56" cy="4" r="30" fill="#fff" fill-opacity=".75" stroke="#1C4E8C" stroke-width="8"/><path d="M78 27L100 48" stroke="#1C4E8C" stroke-width="12" stroke-linecap="round"/></g>', '本を虫めがねで探す絵'), '4.6%': sv(dots(5, 100, 20, 5.5, '#B92C1A', '#DDD5C6') + '<g transform="translate(0 0)"></g>', '100人のうち、およそ5人'), '0.8%減': sv(bar(22, 160, '#B92C1A', '1966年', '25.4%減') + bar(68, 5, '#1C4E8C', '2026年', '0.8%減(10月まで)'), '1966年は25.4%減、2026年は0.8%減'), '25.8人': sv(bar(22, 129, '#CF7F27', '大安', '25.8人') + bar(68, 96.5, '#8A8378', '仏滅', '19.3人'), '大安25.8人、仏滅19.3人'), '39人': sv('<g>' + dots(34, 39, 13, 8, '#CF7F27', '#DDD5C6') + '</g><g transform="translate(2 0)"><circle cx="8" cy="106" r="6" fill="#CF7F27"/><text x="20" y="111">4点以上 34人</text><circle cx="150" cy="106" r="6" fill="#DDD5C6"/><text x="162" y="111">3点以下 5人</text></g>', '39人のうち34人が、5点中4点以上'), '約1000万組': sv('<g fill="none" stroke-width="7"><circle cx="46" cy="60" r="42" stroke="#1C4E8C"/><circle cx="116" cy="60" r="42" stroke="#CF7F27"/></g><text x="81" y="68" text-anchor="middle" font-size="15">偶然</text>', '二つの輪の重なりは、偶然どおり') };
    $('#xs').innerHTML = D.X.map(function (x) { return '<li>' + PIC[x[0]] + '<b class="nu">' + x[0] + '</b><h4>' + x[1] + '</h4><p>' + x[2] + '</p>' + src(x[3]) + '</li>'; }).join('');
    $('#nn').innerHTML = D.N.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + x[1] + src(x[2]) + '</dd>'; }).join('');
    $('#js').innerHTML = D.J.map(function (x) { return '<li><h4>' + x[0] + '<small>' + x[1] + '</small></h4><p>' + x[2] + '</p>' + src(x[3]) + '</li>'; }).join('');
  })();

  /* ================= 小窓・知らせ・共有 ================= */
  var dl = $('#dlg'), opener = null;
  function dlg(h) { $('#dlgB').innerHTML = h; if (!dl.open) { opener = document.activeElement; dl.showModal(); } dl.scrollTop = 0; $('#dlgX').focus(); }
  $('#dlgX').onclick = function () { dl.close(); }; dl.addEventListener('click', function (e) { if (e.target === dl) dl.close(); });
  dl.addEventListener('close', function () { if (dl.open) return; if (/^#star-/.test(location.hash)) history.replaceState(null, '', '#' + st.tab); if (opener && opener.focus) opener.focus({ preventScroll: true }); });
  var tm; function toast(t) { var e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tm); tm = setTimeout(function () { e.classList.remove('on'); }, 2600); }
  function share() { var b = st.guest || st.me, u = location.origin + location.pathname + '#s-' + b.h + '-' + b.g, t = '本命星は' + S[b.h].n + '、月命星は' + S[b.g].n + '。亀の甲羅の盤で、今年の居場所が見られます。'; if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ title: '九星気学｜Myon ミュオン', text: t, url: u }).catch(function () {}); else copy(u); }
  function copy(u) { (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast('リンクをコピーしました'); }, function () { window.prompt('このリンクをコピーしてください', u); }); }
  function png() {
    var b = st.guest || st.me, P = K.plates(st.n), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1200; c.height = 1500; var css = '.tr{opacity:0}.sts{transform:translateY(-13px)}.tag{transform:translateY(31px)}.me .sts{transform:translateY(-32px) scale(.76)}.me .tag{transform:translateY(11px)}.rm.bad .fl{fill:#8A4413}.hl{stroke:none}.mg.ha{fill:#C8321F}.head,.leg,.tail{}text{font-family:sans-serif;font-weight:900;text-anchor:middle}.br{font-size:20px;fill:#FFE2A0}.tag text{font-size:24px;fill:#2B130A}.lb text{text-anchor:inherit;font-size:28px;fill:#fff}.lb .bd text{font-size:21px;fill:#FFC6B4}.pf text{font-size:20px;fill:#fff}';
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 700" width="1180" height="1215"><style>' + css + '</style>' + $('#km').innerHTML + '</svg>', im = new Image();
    im.onload = function () {
      var g = x.createLinearGradient(0, 0, 0, 1500); g.addColorStop(0, '#0B2150'); g.addColorStop(1, '#2C6FA8'); x.fillStyle = g; x.fillRect(0, 0, 1200, 1500); x.drawImage(im, 10, 215, 1180, 1215);
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '400 64px "Zen Antique Soft",serif'; x.fillText(S[b.h].n, 600, 105); x.font = '700 32px "Zen Kaku Gothic New",sans-serif'; var pl = K.pal(b.h, P.year.c); x.fillText('月命星は' + S[b.g].n + '。' + P.year.y + '年は、' + R[pl].k + '。', 600, 165); x.font = '700 28px "Zen Kaku Gothic New",sans-serif'; x.fillText('Myon ミュオン 九星気学  spirit.u-aim.com/apps/kyusei/', 600, 1462);
      c.toBlob(function (bl) { var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'kyusei-' + S[b.h].n + '.png'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); toast('画像を保存しました'); });
    };
    im.onerror = function () { toast('画像を作れませんでした'); }; var u = st.u; if (u !== 'year') { st.u = 'year'; board(); } setTimeout(function () { s = s.replace(/(<\/style>)[\s\S]*(<\/svg>)/, function (_, p, q) { return p + $('#km').innerHTML + q; }); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); }, u !== 'year' ? 1300 : 0);
  }
  $('#hsrc').innerHTML = src(['kyori', 'kyori2', 'kosyoB', 'kihon', 'gsi', 'usa']);
  window.KA = { tab: tab, go: go, toast: toast, src: src, esc: esc, who: who, sn: sn, copy: copy, md: md, NOW: NOW, focusBack: focusBack, RM: RM };

  /* ================= はじめ ================= */
  function faq(id) { var e = $('#' + id); if (!e) return false; if (!st.tab) tab('me', false, true); e.hidden = false; e.open = true; setTimeout(function () { e.scrollIntoView({ block: 'center' }); }, 30); return true; }
  function route() {
    var h = location.hash.slice(1), a;
    if ((a = h.match(/^star-([1-9])$/))) { if (st.tab !== 'hoshi') tab('hoshi', false, true); star(+a[1]); return true; }
    if ((a = h.match(/^word-(\w+)$/)) && D.W.some(function (w) { return w.id === a[1]; })) { WC = 'すべて'; $('#wq').value = ''; wlist(); if (dl.open) dl.close(); tab('hoshi', false, true); var e = $('#word-' + a[1]); e.open = true; e.scrollIntoView({ block: 'center' }); $('summary', e).focus({ preventScroll: true }); return true; }
    if ((a = h.match(/^my-(\d+)$/)) && D.M[a[1]]) { tab('michi', false, true); var e2 = $('#my-' + a[1]); e2.open = true; e2.scrollIntoView({ block: 'center' }); $('summary', e2).focus({ preventScroll: true }); return true; }
    if ((a = h.match(/^s-([1-9])-([1-9])$/))) { st.guest = { h: +a[1], g: +a[2], inc: K.pal(+a[1], +a[2]) }; board(); ans(); tab('me', false, true); return true; }
    if (/^faq-\d$/.test(h)) return faq(h);
    if (TB.indexOf(h) >= 0) { tab(h, false, true); return true; }
    if (/^h-/.test(h)) { tab('houi', false, true); window.KH.route(h); setTimeout(function () { $('#hr').scrollIntoView({ block: innerWidth > 860 ? 'center' : 'start' }); }, 250); return true; }
    return false;
  }
  window.addEventListener('hashchange', route);
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { $('.river').classList.toggle('off', !e[0].isIntersecting); }).observe($('.river'));
  window.KSTART = function () { board(); ans(); if (!route()) tab('me', false, true); };
})();
