/* Myon Natural・Myon Travel 共通の動き(部品は side.py、骨組みの見た目は side.css)
   端末の中だけに保存するもの:
     myon-natural-v1 / myon-travel-v1 … { r: 読んだところ, s: とっておいた記事, h: 前にトップを見たときの新着 }
     myon-font-v1 … 文字の大きさ(Myon 本体と共通) */
(function () {
'use strict';
var D = document, W = window, de = D.documentElement, B = D.body, SITE = B.dataset.side, BASE = B.dataset.base;
var $ = function (q, r) { return (r || D).querySelector(q); }, $$ = function (q, r) { return [].slice.call((r || D).querySelectorAll(q)); };
var rm = matchMedia('(prefers-reduced-motion: reduce)').matches, X = SITE === 'travel' ? 'tv' : 'nt';
var KEY = 'myon-' + SITE + '-v1', SAVE = SITE === 'travel' ? '行きたい駅' : 'とっておいた記事';
function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
var M = load(KEY, {}); if (!M || typeof M !== 'object' || Array.isArray(M)) M = {};
M.r = M.r && typeof M.r === 'object' ? M.r : {}; M.s = Array.isArray(M.s) ? M.s : []; M.h = M.h && typeof M.h === 'object' ? M.h : {};
function keep() { store(KEY, M); }
var now = new Date(), pad = function (n) { return ('0' + n).slice(-2); }, ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }, TODAY = ymd(now);

/* ---- 比較表(スマホ): 項目ごと(ぜんぶ)と、品物ごと(A だけ)を切りかえる ---- */
$$('.nf-cmp.stack').forEach(function (t) {
  var th = $$('thead th', t), seg = el('div', 'nf-seg'); if (th.length < 3) return; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', '見るものをえらぶ');
  var pickc = function (k) { $$('button', seg).forEach(function (b, i) { b.setAttribute('aria-pressed', i === k + 1); }); t.classList.toggle('only', k >= 0); $$('tbody tr', t).forEach(function (r) { var c = $$('td:not(.nf-rest)', r); c.forEach(function (d, i) { d.classList.toggle('nf-off', k >= 0 && i !== k); }); r.classList.toggle('nf-off', k >= 0 && (!c[k] || c[k].classList.contains('nf-e'))); }); };
  [null].concat(th).forEach(function (h, i) { var b = el('button', '', i ? String.fromCharCode(64 + i) + ' ' + $('b', h).textContent : 'ぜんぶ'); b.type = 'button'; b.addEventListener('click', function () { pickc(i - 1); }); seg.appendChild(b); });
  t.parentNode.insertBefore(seg, t); pickc(-1);
});

/* ---- 旅のきっぷ(スマホ): 残りの行を開く ---- */
$$('a[href="#ticket"]').forEach(function (a) { a.addEventListener('click', function () { var b = $('.tv-tk-all'); if (b && !b.closest('.open')) { b.quiet = 1; b.click(); } }); });
$$('.tv-tk-all').forEach(function (b) { b.addEventListener('click', function () { var t = b.closest('.tv-ticket'); t.classList.add('open'); $$('details', t).forEach(function (d) { d.open = true; }); var f = $('.x dt', t); if (f && !b.quiet) { f.tabIndex = -1; f.focus({ preventScroll: true }); } }); });

/* ---- 出現 ---- */
var rv = $$('.rv'); rv.forEach(function (e) { if (e.getBoundingClientRect().top < innerHeight * .96) e.classList.add('in'); });
if ('IntersectionObserver' in W && !rm) {
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px 14% 0px' });
  rv.forEach(function (e) { io.observe(e); });
} else rv.forEach(function (e) { e.classList.add('in'); });
$$('.tv-ph img').forEach(function (i) { if (i.complete && !i.naturalWidth) i.parentNode.classList.add('noimg'); });

/* ---- メニュー(開いているあいだは、うしろを操作できないようにする) ---- */
var mb = $('.' + X + '-menu-btn'), nv = $('#' + X + '-nav'), back = $$('main,footer,.sd-chap,.' + X + '-mast,.' + X + '-logo,.sd-go');
function menu(v) { if (!mb) return; mb.setAttribute('aria-expanded', v); de.classList.toggle(X + '-open', v); back.forEach(function (e) { e.inert = v; }); if (v) chapOpen(false); }
if (mb) {
  mb.addEventListener('click', function () { menu(mb.getAttribute('aria-expanded') !== 'true'); });
  nv.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  D.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if (de.classList.contains(X + '-open')) { menu(false); mb.focus(); } else if (chap && !$('#sd-chap-l').hidden) { chapOpen(false); $('button', chap).focus(); } });
  D.addEventListener('click', function (e) { if (de.classList.contains(X + '-open') && !nv.contains(e.target) && !mb.contains(e.target)) menu(false); });
  addEventListener('resize', function () { if (getComputedStyle(mb).display === 'none' && de.classList.contains(X + '-open')) menu(false); });
}
$$('.sd-drop').forEach(function (d) {
  D.addEventListener('click', function (e) { if (!d.contains(e.target)) d.open = false; });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && d.open) { d.open = false; $('summary', d).focus(); } });
});
/* 「さがす」: 検索らんのあるページでは、そこへ移る */
$$('.sd-go').forEach(function (a) { a.addEventListener('click', function (e) { var q = $('#q-list') || $('#q-top'); if (!q) return; e.preventDefault(); scrollTo({ top: Math.max(0, q.getBoundingClientRect().top + scrollY - 120), behavior: 'auto' }); q.focus({ preventScroll: true }); }); });

/* ---- 記事を読んでいるとき ---- */
var hd = $('.' + X + '-head'), bar = $('.' + X + '-bar i'), post = $('article[data-slug]'), art = post && $('.' + X + '-body', post), chap = $('.sd-chap');
var hs = art ? $$('h2[id]', art).filter(function (h) { return h.id !== 'pts-h' && h.id !== 'src-h'; }) : [], tocs = [$$('.' + X + '-toc>ol a'), chap ? $$('#sd-chap-l>ol a') : []];
var PH = matchMedia('(max-width:60em)');
var lastY = scrollY, acc = 0, lastH = 0, cur = -2, par = $$('[data-par]');
function chapOpen(v) { if (!chap) return; $('button', chap).setAttribute('aria-expanded', v); $('#sd-chap-l').hidden = !v; de.classList.toggle('sd-lock', v); }
function onScroll() {
  var y = scrollY, dy = y - lastY, H = B.scrollHeight; lastY = y; if (H !== lastH) { lastH = H; dy = 0; }
  hd.classList.toggle('on', y > 10);
  if (!post) return;
  var r = art.getBoundingClientRect();
  if (bar) bar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, (innerHeight * .4 - r.top) / r.height)).toFixed(4) + ')';
  var k = -1; hs.forEach(function (h, i) { if (h.getBoundingClientRect().top < innerHeight * .33) k = i; });
  if (dy) acc = (dy > 0) === (acc > 0) ? acc + dy : dy;
  if (chap) {
    var first = $('.sd-toc', post) || art, show = PH.matches && first.getBoundingClientRect().bottom < 60 && r.bottom > innerHeight * .3; chap.hidden = !show; if (!show) chapOpen(false);
    if (!show || acc < -24) hd.classList.remove('up'); else if (acc > 24 && $('#sd-chap-l').hidden && !hd.contains(D.activeElement)) hd.classList.add('up');
  }
  if (k !== cur) {
    cur = k;
    tocs.forEach(function (L) { L.forEach(function (a, i) { a.classList.toggle('cur', i === k); if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); });
    if (chap) { var t = tocs[1]; $('.sd-chap-t', chap).textContent = k < 0 || !t[k] ? 'はじめに' : $('.jp', t[k]).textContent; $('.sd-chap-n', chap).textContent = k < 0 ? '' : (k + 1) + '/' + t.length; }
  }
}
addEventListener('scroll', onScroll, { passive: true });
if (chap) {
  $('button', chap).addEventListener('click', function () { chapOpen(this.getAttribute('aria-expanded') !== 'true'); });
  $('#sd-chap-l').addEventListener('click', function (e) { if (e.target.closest('a')) chapOpen(false); });
  D.addEventListener('click', function (e) { if (!chap.contains(e.target)) chapOpen(false); });
}
if (post) {
  var slug = post.dataset.slug, name = post.dataset.name;
  /* 文字の大きさ */
  var setF = function (v) { de.style.setProperty('--fz', v); $$('.sd-fz button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.s === +v); }); };
  setF(load('myon-font-v1', 1)); $$('.sd-tools').forEach(function (t) { t.hidden = false; });
  $$('.sd-fz button').forEach(function (b) { b.addEventListener('click', function () { setF(b.dataset.s); store('myon-font-v1', +b.dataset.s); }); });
  /* 続きから */
  var old = M.r[slug], rs = $('.sd-resume');
  if (rs && old && !old.d && old.p > .08) {
    var go = el('button', ''); go.type = 'button'; go.appendChild(el('b', '', '続きから読む')); go.appendChild(el('span', '', old.s ? '前に読んだ章: ' + old.s : '前に読んだところから'));
    go.onclick = function () { var r = art.getBoundingClientRect(); rs.hidden = true; scrollTo({ top: Math.max(0, scrollY + r.top + r.height * (old.y || old.p) - innerHeight * .25), behavior: 'auto' }); };
    rs.appendChild(go); if (!location.hash) rs.hidden = false;
    if (location.hash === '#resume') { try { history.replaceState(null, '', location.pathname); } catch (e) {} var at0 = -1; setTimeout(function () { go.onclick(); at0 = scrollY; }, 60); var ts = el('div', 'sd-toast', '前の続きから開きました'), tb = el('button', '', 'はじめから'); tb.type = 'button'; ts.setAttribute('role', 'status'); tb.onclick = function () { ts.remove(); scrollTo({ top: 0, behavior: 'auto' }); }; ts.appendChild(tb); B.appendChild(ts); setTimeout(function () { ts.remove(); }, 7000); addEventListener('load', function () { setTimeout(function () { if (at0 < 0 || Math.abs(scrollY - at0) < 5) go.onclick(); }, 120); }); }
  }
  /* 図だけを見に来たとき(#fig-…)は、読みすすめるまで「読みかけ」にしない */
  var figY = /^#fig/.test(location.hash) ? -1 : null; if (figY !== null) setTimeout(function () { figY = scrollY; }, 1500);
  var st = 0, note = function () {
    st = 0; if (figY !== null) { if (figY < 0 || Math.abs(scrollY - figY) < innerHeight * 1.5) return; figY = null; } var r = art.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .75 - r.top) / r.height)); if (p < .08) return;
    var o = M.r[slug] || {}, fresh = load(KEY, {}); if (fresh && fresh.r) { M.r = fresh.r; o = M.r[slug] || o; } if (fresh && fresh.s) M.s = fresh.s;
    if (p >= .93) o.d = 1; o.p = +p.toFixed(3); o.y = +((innerHeight * .25 - r.top) / r.height).toFixed(4); o.t = Date.now(); o.n = name; o.s = cur >= 0 && hs[cur] ? ($('.jp', hs[cur]) || hs[cur]).textContent : '';
    M.r[slug] = o; keep();
  };
  addEventListener('scroll', function () { if (!st) st = setTimeout(note, 500); }, { passive: true });
}
onScroll();
/* 行き先に着いたかを確かめる: 途中で書体が届くなどして高さが変わると、手前で止まることがあるので、そのときは続きを進める。読む人が自分で動かしたら、やめる */
var moved = false, idOf = function (h) { h = h.slice(1); try { h = decodeURIComponent(h); } catch (e) {} return h && D.getElementById(h); };
['wheel', 'touchmove', 'keydown', 'mousedown'].forEach(function (t) { addEventListener(t, function () { moved = true; }, { passive: true }); });
function gap(e) { var pt = parseFloat(getComputedStyle(de).scrollPaddingTop) || 0; return Math.min(e.getBoundingClientRect().top - pt - (parseFloat(getComputedStyle(e).scrollMarginTop) || 0), B.scrollHeight - innerHeight - scrollY); }
function arrive(e) {
  var last = -1, same = 0, tries = 0, n = 0, my = arrive.id = (arrive.id || 0) + 1, t = setInterval(function () {
    if (moved || my !== arrive.id || ++n > 60) return clearInterval(t);
    same = Math.abs(scrollY - last) < 1 ? same + 1 : 0; last = scrollY; if (same < 2) return;
    var g = gap(e); if (Math.abs(g) < 6) { if (same > 6) clearInterval(t); return; }
    same = 0; if (tries++ < 3 && Math.abs(g) > 60 && W.MyonFlowTo) W.MyonFlowTo(e); else scrollTo({ top: scrollY + g, behavior: 'instant' });
  }, 90);
}
D.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'), x = a && idOf(a.getAttribute('href')); if (x) { moved = false; arrive(x); } });
if (location.hash.length > 1 && location.hash !== '#resume' && location.hash !== '#q') (function () { var e = idOf(location.hash); if (!e) return; var f = function () { if (!moved && Math.abs(gap(e)) > 5) scrollTo({ top: scrollY + gap(e), behavior: 'instant' }); };
  setTimeout(f, 80); addEventListener('load', function () { setTimeout(f, 60); setTimeout(f, 600); }); if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { setTimeout(f, 80); }); })();

/* ---- とっておく ---- */
function paintSave() { $$('.sd-save').forEach(function (b) { var on = M.s.some(function (x) { return x.s === b.dataset.save; }); b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? (SITE === 'travel' ? '入れました' : 'とっておきました') : (SITE === 'travel' ? '行きたい駅に入れる' : 'とっておく');
    var g = b.nextElementSibling && b.nextElementSibling.classList.contains('sd-see') ? b.nextElementSibling : null; if (on && !g) { g = el('a', 'sd-see', '一覧'); g.href = BASE + 'list/?mine=saved'; g.setAttribute('aria-label', SAVE + 'の一覧を見る'); b.after(g); } if (!on && g) g.remove(); });
  de.classList.toggle('sd-has', M.s.length > 0); $$('.sd-mylink small').forEach(function (n) { n.textContent = M.s.length || ''; }); }
$$('.sd-save').forEach(function (b) { b.addEventListener('click', function () {
  var f = load(KEY, {}); if (f && f.s) M.s = f.s; var i = M.s.findIndex(function (x) { return x.s === b.dataset.save; });
  if (i >= 0) M.s.splice(i, 1); else M.s.unshift({ s: b.dataset.save, n: post.dataset.name, t: Date.now() }); keep(); paintSave();
}); });
paintSave();

/* ---- 読んだ印・新着の印 ---- */
function mark(root) {
  $$('[data-p]', root).forEach(function (c) {
    var r = M.r[c.dataset.p], m = $('.sd-m', c); if (!m || $('.sd-rd', c)) return;
    if (M.s.some(function (x) { return x.s === c.dataset.p; })) m.appendChild(el('span', 'sd-rd kp', SITE === 'travel' ? '行きたい' : 'とっておき'));
    if (r && (r.d || r.p > .08)) { m.appendChild(el('span', 'sd-rd' + (r.d ? '' : ' mid'), r.d ? '読んだ' : '途中')); if (r.d) c.classList.add('is-read'); }
  });
}
var ag = $('.sd-again');
if (ag) {
  var ids = (ag.dataset.ids || '').split(' '), nw = M.h.ids ? ids.filter(function (x) { return M.h.ids.indexOf(x) < 0; }) : [];
  if (M.h.keep && now - M.h.t < 3 * 36e5) nw = M.h.keep.filter(function (x) { return ids.indexOf(x) >= 0; }).concat(nw.filter(function (x) { return M.h.keep.indexOf(x) < 0; }));
  nw.forEach(function (s) { $$('[data-p="' + s + '"] .sd-m').forEach(function (m) { if (!$('.new', m)) m.insertBefore(el('span', 'sd-rd new', 'NEW'), m.firstChild); }); });
  var half = Object.keys(M.r).filter(function (s) { return !M.r[s].d && M.r[s].p > .08 && ids.indexOf(s) >= 0; }).sort(function (a, b) { return M.r[b].t - M.r[a].t; }).slice(0, 2);
  var box = $('ul', ag), INFO = {}; try { INFO = JSON.parse(ag.dataset.info || '{}'); } catch (e) {}
  var add = function (k, s, n, sub, hash) { var li = el('li'), a = el('a'); a.href = s; a.appendChild(el('span', 'k', k)); a.appendChild(el('b', '', n)); if (sub) a.appendChild(el('span', 's', sub)); li.appendChild(a); box.appendChild(li); };
  if (nw.length && nw.length < ids.length) add('新着', BASE + 'list/?mine=new', '前に来てから、' + nw.length + '本ふえました' + (function () { var t = nw.slice(0, 3).map(function (s) { var e = $('[data-p="' + s + '"] .tv-card-st b, [data-p="' + s + '"] .nt-card-k'); return e ? e.textContent : ''; }).filter(Boolean); return t.length ? '(' + t.join('、') + (nw.length > t.length ? 'など' : '') + ')' : ''; })());
  half.forEach(function (s) { var r = M.r[s]; add('読みかけ', BASE + s + '/#resume', r.n, Math.round(r.p * 100) + '%まで' + (r.s ? '。次は「' + r.s.replace(/[「」]/g, '') + '」のあたりから' : '')); });
  var sv = M.s.filter(function (x) { return ids.indexOf(x.s) >= 0; });
  var svN = sv.length; sv = sv.filter(function (x) { return half.indexOf(x.s) < 0; });
  if (sv.length) {      // とっておいた記事は、1枚にまとめる(旅は時間も添えて、出発前にここで見返せるように)
    var li = el('li', 'sv'), h = el('p', 'k', (SITE === 'travel' ? '行きたい駅' : 'とっておき') + ' ' + svN); li.appendChild(h);
    sv.slice(0, 4).forEach(function (x) { var a = el('a'); a.href = BASE + x.s + '/'; a.appendChild(el('b', '', x.n)); if (INFO[x.s]) a.appendChild(el('span', 's', INFO[x.s])); li.appendChild(a); });
    if (sv.length > 4 || svN > sv.length) { var m = el('a', 'all', svN + '本をまとめて見る →'); m.href = BASE + 'list/?mine=saved'; li.appendChild(m); }
    box.appendChild(li);
  }
  ag.hidden = !box.children.length;
  M.h = { t: M.h.keep && now - M.h.t < 3 * 36e5 ? M.h.t : +now, ids: ids, keep: nw }; keep();
}
mark(D);
/* つぎに読む: まだ読んでいない記事を先に出す */
var nx = $$('.sd-next > *'); if (nx.length > 3) { nx.sort(function (a, b) { var f = function (e) { var r = M.r[(e.dataset.p || ($('[data-p]', e) || { dataset: {} }).dataset.p)]; return r && r.d ? 1 : 0; }; return f(a) - f(b) || nx.indexOf(a) - nx.indexOf(b); }).forEach(function (e, i) { e.hidden = i > 2; e.parentNode.appendChild(e); }); }

/* ---- 行事(旅): きょうを過ぎた日をしまい、近い順にする ---- */
function nextOf(e) {      // 行事 → 次に来る日(始まり, 終わり)。年の決まっている行事は、その年だけ
  var y = now.getFullYear(), s = e.dataset.d, t = e.dataset.to || s, j;
  if (s.length === 10) return t < TODAY ? null : [s, t];
  for (j = -1; j < 2; j++) { var a = (y + j) + '-' + s, b = (y + j + (t < s ? 1 : 0)) + '-' + t; if (b >= TODAY) return [a, b]; }
}
function days(a) { return Math.round((new Date(a + 'T00:00') - new Date(TODAY + 'T00:00')) / 864e5); }
function when(x) { var n = days(x[0]); return n < 0 || (n === 0 && x[1] === x[0]) ? (n === 0 ? 'きょう' : 'いま') : n === 0 ? 'きょうから' : n === 1 ? 'あした' : 'あと' + n + '日'; }
$$('li[data-d]').forEach(function (e) { var x = nextOf(e), b = $('.w', e); if (!b) return; var y0 = now.getFullYear(), en = y0 + '-' + (e.dataset.to || e.dataset.d); if (e.closest('.tv-mon') && e.closest('.tv-mon').dataset.m === String(now.getMonth() + 1) && e.dataset.d.length < 10 && !(e.dataset.to < e.dataset.d) && en < TODAY) x = null; if (!x) { e.classList.add('past'); b.textContent = '終わりました'; } else if (days(x[0]) <= 60) { b.textContent = when(x); e.classList.add('soon'); } });
$$('li[data-z]').forEach(function (e) { var s = e.closest('.tv-mon'), b = $('.w', e); if (s && b && s.dataset.m === String(now.getMonth() + 1) && +s.dataset.m === +e.dataset.z.slice(0, 2) && TODAY.slice(5) > e.dataset.z) { e.classList.add('past'); b.textContent = '終わりました'; } });
/* 行事カレンダー: いま見ている月に印を付け、帯をその月まで送る */
var mons = $('.tv-mons');
if (mons) { var ma = $$('a', mons), mc = null, mo = function () { var k = null, y = mons.getBoundingClientRect().bottom + 90; $$('.tv-mon').forEach(function (s) { if (!s.hidden && s.getBoundingClientRect().top < y) k = s.id; }); if (!k) k = (ma[0].getAttribute('href') || '').slice(1); if (k === mc) return; mc = k; ma.forEach(function (a) { var on = a.getAttribute('href') === '#' + k; if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); if (on && mons.scrollWidth > mons.clientWidth) mons.scrollLeft = a.offsetLeft - mons.clientWidth / 2 + a.offsetWidth / 2; }); }; addEventListener('scroll', mo, { passive: true }); mo(); }
$$('[data-soon]').forEach(function (box) {
  var L = $$('li[data-d]', box).map(function (e) { return [nextOf(e), e]; }), n = +box.dataset.soon;
  L.forEach(function (x) { if (!x[0]) x[1].hidden = true; });
  L.filter(function (x) { return x[0]; }).sort(function (a, b) { var p = a[0][0] < TODAY ? TODAY + '1' : a[0][0] + '0', q = b[0][0] < TODAY ? TODAY + '1' : b[0][0] + '0'; return p < q ? -1 : p > q ? 1 : 0; })
    .forEach(function (x, i) { box.appendChild(x[1]); x[1].hidden = i >= n; var b = $('.w', x[1]); if (b) b.textContent = when(x[0]); });
});


/* ---- さがす ---- */
/* 言いかえ: 左の言葉でさがしたときは、右の言葉でも当てる */
var SYN = { '赤ちゃん': '子ども|乳児', 'えんむすび': '縁結び', 'とりい': '鳥居', 'おまもり': 'お守り', 'たき': '滝', 'しゅくぼう': '宿坊', 'おへんろ': '遍路', 'へんろ': '遍路', 'せかいいさん': '世界遺産', 'いしだん': '石段', 'ちゅうしゃじょう': '駐車場', 'はいかんりょう': '拝観料', 'さんぱい': '参拝', 'まつり': '祭り', '初詣': '元日|歳旦祭', '元旦': '元日|歳旦祭', '元日': '元旦|歳旦祭', 'お正月': '正月|元日|歳旦祭', 'さくら': '桜', '花見': '桜', 'お花見': '桜', '桜': 'さくら', 'ご朱印': '朱印', '車いす': '車椅子', 'こうよう': '紅葉', '行き方': '最寄り駅|アクセス', '行きかた': '最寄り駅|アクセス', 'アクセス': '最寄り駅|行き方', '電車': '最寄り駅', '開門時間': '参拝時間|拝観時間|開門', '何時': '参拝時間|拝観時間|開門', '時間': '参拝時間|拝観時間', '何時から': '参拝時間|拝観時間|開門|開館時間', '営業時間': '参拝時間|拝観時間|開館時間', '拝観時間': '参拝時間', '参拝時間': '拝観時間|開門', '料金': '拝観料|参拝料|入館料|昇殿料', '値段': '拝観料|参拝料|入館料', '関西': '近畿', '関西地方': '近畿', '東海': '中部', '山陰': '島根', '瀬戸内': '広島',
  'サランラップ': 'ラップ', 'のし餅': '切り餅|もち', 'のしもち': '切り餅|もち', '防寒': 'カイロ|毛布|ニット|手袋', 'あったかい': 'カイロ|毛布', '暖かい': 'カイロ|毛布', 'ごしゅいん': '朱印', 'しゅげん': '修験', 'しゅくぼう': '宿坊', 'もみじ': '紅葉', 'ソープ': '石けん', 'そーぷ': '石けん', 'せんざい': '洗剤', '洗ざい': '洗剤', 'あかちゃん': '赤ちゃん', 'こども': '赤ちゃん|子ども', 'おふろ': '風呂', '御朱印': '朱印', '無料': '0円',
  '大晦日': '大みそか|12月31日|除夜', '大みそか': '大晦日|12月31日|除夜', 'おおみそか': '大晦日|大みそか|除夜', '年越し': '大晦日|大みそか|年越', '除夜の鐘': '除夜|大晦日|大みそか', '醤油': 'しょうゆ', '味噌': 'みそ', 'ふろ': '風呂', '服': '衣類|洗濯表示|ニット', '洗い方': '洗濯表示|手洗い', '洗いかた': '洗濯表示|手洗い', 'セーター': 'ニット', '洗剤': '洗浄剤|石けん', 'お茶': '緑茶', 'お酒': '日本酒', '豆': '黒豆',
  '初もうで': '初詣', 'はつもうで': '初詣', '混ぜる': 'まぜる', 'ごみ': '捨て方|捨てる', '洗濯マーク': '洗濯表示', '洗濯記号': '洗濯表示', 'ふとん': '布団', 'ホッカイロ': 'カイロ', '蜂蜜': 'はちみつ', '液漏れ': '液もれ', 'カシミア': 'カシミヤ', '石鹸': '石けん', 'せっけん': '石けん', 'ストーブ': '灯油', 'ダウン': 'ダウンジャケット', '電池': '乾電池', '餅': 'もち', 'おもち': 'もち', '子供': '赤ちゃん|子ども', '子ども': '赤ちゃん', '車椅子': '車いす', 'バリアフリー': '車いす', '御朱印帳': '御朱印', '階段': '石段', 'お寺': '寺' };
function norm(s) { s = String(s || ''); if (s.normalize) s = s.normalize('NFKC'); return s.toLowerCase().replace(/東京都/g, '東京').replace(/とうきょうと/g, 'とうきょう').replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); }).replace(/[・\-〜~'’]/g, '').replace(/づ/g, 'ず').replace(/ぢ/g, 'じ'); }
var STOP = /^(から|意味|理由|方法|とは|について|やり方|仕方|しかた|なに|何|なぜ|どう|どこ|どれ|いつ|知りたい|教えて|する|した|こと|もの|選び方|えらびかた|記事|の|を|に|は|が|で|と|や|も|から|まで|には|では|って|違い|ちがい|行ける|行きたい|見たい|おすすめ|ある|いい|よい)$/;
function terms(s) {
  s = String(s || ''); if (s.normalize) s = s.normalize('NFKC'); var o = [], sp = /[\s　、,]/.test(s.trim());
  var raw = s.trim().split(/[\s　、,。??!!「」]+/).filter(Boolean);
  if (!sp && raw.length === 1 && raw[0].length <= 4 && !/[のをはがとに]/.test(raw[0].slice(1, -1))) return [norm(raw[0])];
  raw.forEach(function (x) { if (SYN[x] || (x.length <= 4 && !/[のをはがとに]/.test(x.slice(1, -1)) && !STOP.test(x))) { o.push(norm(x)); return; } (x.match(/\d+月|[一-龥々]+(?:[きしちりいみけせめれえ](?=[一-龥々])[一-龥々]+)*|[ァ-ヴー]+|[A-Za-z0-9]+|[ぁ-ん]{2,}/g) || [x]).forEach(function (t) {
    if (/^[ぁ-ん]+$/.test(t)) { t.split(/(?:のしかた|とは|って|から|まで|[のをはがとでに](?=[ぁ-ん]{2}))/).forEach(function (u) { if (u.length > 1 && !STOP.test(u)) o.push(norm(u)); }); return; }
    if (!STOP.test(t)) o.push(norm(t)); }); });
  return o.filter(function (x, i) { return o.indexOf(x) === i; });
}
function yomiHit(y, w) { if (w.length < 3) return /^[ぁ-ん]+$/.test(w) ? (y.split('|').indexOf(w) >= 0 ? 8 : ('|' + y).indexOf('|' + w) >= 0 ? 2 : 0) : 0; if (!/^[ぁ-ん]+$/.test(w)) return 0; var i = y.replace(/\|/g, '').indexOf(w); if (i < 0) return 0; return y.split('|').some(function (p) { return p.indexOf(w) === 0; }) ? 8 : w.length > 2 ? 4 : 0; }
/* 数字で始まる言葉(「1月」)は、「11月」に当てない */
function at(s, w) { var i = s.indexOf(w); if (/^\d/.test(w)) while (i > 0 && /\d/.test(s[i - 1])) i = s.indexOf(w, i + 1); return i; }
function one(x, w) { var i = at(x._t, w), s = (i === 0 ? 14 : i > 0 ? 10 : 0) + (at(x._k, w) >= 0 ? 7 : 0) + (/^[ぁ-ん]{1,2}$/.test(w) ? 0 : (at(x._h, w) >= 0 ? 4 : 0) + (at(x._d, w) >= 0 ? 3 : 0)); if (!s && x.r && w.length > 1 && x.r.indexOf(w) >= 0) s = 9; return s || yomiHit(x.y, w) || (yomiHit(x.z || '', w) > (w.length < 3 ? 7 : 0) ? 3 : 0) || (x._a && x._a.indexOf(w) >= 0 ? 2.5 : 0) || ((w.length > 1 || /[一-龥]/.test(w)) && !/^[ぁ-ん]{1,2}$/.test(w) && at(x._b, w) >= 0 ? 1 : 0); }
/* ほかの言葉といっしょのときは、無くてもよい言葉(「伊勢 行き方」の「行き方」など) */
var nSYN = {}, nOPT = {}; '行き方 行きかた アクセス 電車 開門時間 何時 時間 営業時間 拝観時間 参拝時間 料金 値段 表示 ラベル 読み方 見方 使い方 歩き方 参拝 注意 神社 寺 お寺'.split(' ').forEach(function (w) { nOPT[norm(w)] = 1; });
/* ひらがな・カタカナのちがいを越えて、もとの文の中の位置をさがす */
function nfind(b, a) { var t = '', m = [], i; for (i = 0; i < b.length; i++) { var c = norm(b[i]); for (var j = 0; j < c.length; j++) m.push(i); t += c; } i = t.indexOf(a); return i < 0 ? null : [m[i], m[i + a.length - 1] + 1]; }
function snip(x, w) {      // 本文の中の、言葉のまわり
  var b = String(x.b).split('‖')[0], i = -1, k = ''; [w].concat(nSYN[w] || []).some(function (a) { if (/^[ぁ-ん]{1,2}$/.test(a)) return false; var f = nfind(b, a); if (!f) return false; i = f[0]; k = b.slice(f[0], f[1]); return true; });
  if (i < 0) return null; var h = b.slice(Math.max(0, i - 16), i), m = h.match(/^.*[。 」)](?=[^。 」)])/); h = m && m[0].length < h.length ? h.slice(m[0].length) : (i > 16 ? '…' : '') + h;
  return [h, k, b.slice(i + k.length, i + k.length + 20) + '…'];
}
function hit(x, w) { var s = one(x, w); (nSYN[w] || []).forEach(function (a) { var t = one(x, a); t = t > 6 ? Math.round(t * .6) : t; if (t > s) s = t; }); if (!s && w.length > 2) { var w2 = w.replace(/^お/, ''); if (w2 !== w) s = one(x, w2); } return s; }
Object.keys(SYN).forEach(function (k) { nSYN[norm(k)] = SYN[k].split('|').map(norm); });
function prep(j) { j.forEach(function (x) { var ar = /北海道・東北|中部・北陸|中国・四国|九州・沖縄/.exec(x.k); if (ar) { x.a = ar[0]; x._a = norm(ar[0]); x.k = x.k.replace(ar[0], ''); } x._t = norm(x.t); x._k = norm(x.k); x._h = norm(x.h); x._d = norm(x.d); x._b = norm(x.b); x.y = norm(x.y); x.z = norm(x.z); }); return j; }
/* 打っているあいだに出す候補(トップの検索) */
$$('.sd-find-top').forEach(function (f) {
  var q = $('input', f), box = el('div', 'sd-sug'), J = null, busy = false, tm = 0; box.hidden = true; f.appendChild(box);
  var sec = f.closest('section,header'), mo2 = new MutationObserver(function () { if (sec) sec.classList.toggle('sug-on', !box.hidden); }); mo2.observe(box, { attributes: true, attributeFilter: ['hidden'] });
  var draw = function () {
    var v = q.value.trim(), ws = terms(v); if (!v || !J) { box.hidden = true; return; } if (!ws.length) ws = [norm(v)];
    var R = J.map(function (x) { var t = 0, ok = ws.every(function (w) { var s = hit(x, w); t += s; return s > 1 || nOPT[w]; }); return [ok && t ? t : 0, x]; }).filter(function (a) { return a[0]; }).sort(function (a, b) { return b[0] - a[0]; }); R = R.filter(function (a) { return a[0] >= R[0][0] * .25; }).slice(0, 5);
    box.textContent = '';
    R.forEach(function (a) { var x = a[1], l = el('a'), p = /^(.{6,}?)[|｜。](?!」)(.+)$/.exec(String(x.t).replace(/([?？])(?!」)/, '$1|')); p = p ? [p[1], p[2]] : [x.t]; l.href = x.u; if (SITE === 'natural') { var im = el('img'); im.src = BASE + 'plates/' + x.s + '.svg'; im.alt = ''; l.appendChild(im); } var t = el('span'); t.appendChild(el('b', '', p[0])); if (p[1]) t.appendChild(el('small', '', p[1])); l.appendChild(t); box.appendChild(l); });
    var all = el('a', 'all', '「' + v + '」で' + (R.length ? 'ぜんぶ' : '本文まで') + 'さがす →'); all.href = BASE + 'list/?q=' + encodeURIComponent(v); box.appendChild(all); box.hidden = false;
  };
  var go = function () { if (J) return draw(); if (busy) return; busy = true; fetch(BASE + 'search.json').then(function (r) { return r.json(); }).then(function (j) { J = prep(j); draw(); }).catch(function () { busy = false; }); };
  q.addEventListener('focus', go); q.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(go, 120); }); q.addEventListener('compositionend', go);
  f.addEventListener('keydown', function (e) { var L = $$('a', box), i = L.indexOf(D.activeElement); if (box.hidden) return; if (e.key === 'ArrowDown' && L[i + 1]) { e.preventDefault(); L[i + 1].focus(); } else if (e.key === 'ArrowUp') { e.preventDefault(); (i > 0 ? L[i - 1] : q).focus(); } else if (e.key === 'Escape') { q.focus(); box.hidden = true; } });
  D.addEventListener('click', function (e) { if (!f.contains(e.target)) box.hidden = true; });
  f.addEventListener('focusout', function (e) { if (e.relatedTarget && !f.contains(e.relatedTarget)) box.hidden = true; });
});
var list = $('.sd-list');
if (list) {
  if (location.hash === '#q') { var q0 = $('#q-list'); if (q0) q0.focus({ preventScroll: true }); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
  var rows = $$('.sd-row', list), q = $('#q-list'), cnt = $('.sd-count'), none = $('.sd-none'), idx = null, sel = {}, qp = new URLSearchParams(location.search), orig = rows.slice(), clr = $('.sd-clear'), fb = $$('.sd-f button');
  var ul = $('.sd-rows', list), mine = $('.sd-mine');
  if (mine) {      // 自分のしるし(とっておき・途中・新着)でも絞れるように
    var nk = (M.h.keep || []); rows.forEach(function (r) { var s = r.dataset.p, m = M.r[s] || {}, f = ''; if (M.s.some(function (x) { return x.s === s; })) f += ' mine:saved'; if (!m.d && m.p > .08) f += ' mine:half'; if (nk.indexOf(s) >= 0) f += ' mine:new'; r.dataset.f += f; });
    rows.forEach(function (r) { var m = $('.sd-m', r); if (nk.indexOf(r.dataset.p) >= 0 && !$('.new', m)) m.insertBefore(el('span', 'sd-rd new', 'NEW'), m.firstChild); });
    $$('button', mine).forEach(function (b) { b.hidden = !rows.some(function (r) { return (' ' + r.dataset.f + ' ').indexOf(' mine:' + b.dataset.v + ' ') >= 0; }); }); mine.hidden = !$$('button:not([hidden])', mine).length;
  }
  var url = function () { var u = new URLSearchParams(), v = q.value.trim(); if (v) u.set('q', v); Object.keys(sel).forEach(function (k) { if (sel[k]) u.set(k, sel[k]); }); var s = u.toString(); try { history.replaceState(null, '', location.pathname + (s ? '?' + s : '')); } catch (e) {} };
  var fits = function (r, skip) { return Object.keys(sel).every(function (k) { return k === skip || !sel[k] || (' ' + r.dataset.f + ' ').indexOf(' ' + k + ':' + sel[k] + ' ') >= 0; }); };
  var run = function () {
    var ws = terms(q.value), v = q.value.trim(), S = new Map(), soft = false, low = {}, why = {}; url();
    if (v && idx) {
      if (!ws.length) ws = [norm(v)];
      var need = ws.filter(function (w) { return !nOPT[w]; }); if (!need.length) need = ws;
      idx.forEach(function (x) { var t = 0, n = 0, lo = ''; ws.forEach(function (w) { var s = hit(x, w); if (s) { if (need.indexOf(w) >= 0) { n++; if (s < 2 && !lo) lo = w; } t += s; } }); if (n === need.length) { S.set(x.s, t); if (lo) low[x.s] = snip(x, lo) || ['近い言葉が本文に出てきます', '', '']; } });
      if (need.length > 1) idx.forEach(function (x) { if (!S.has(x.s) && need.some(function (w) { return one(x, w) >= 8 && idx.filter(function (z) { return one(z, w) >= 8; }).length < 3; })) S.set(x.s, 9); });      // 名前が当たった記事は落とさない
      if (!S.size && ws.length > 1) { soft = true; idx.forEach(function (x) { var t = 0; ws.forEach(function (w) { t += hit(x, w); }); if (t > (/^[ぁ-んー]+$/.test(norm(v)) ? 7 : 3)) S.set(x.s, t); }); }
      if (!S.size) { soft = true; idx.forEach(function (x) { var t = 0, m = 0; ws.forEach(function (w) { for (var i = 0; i + 2 <= w.length; i++) { var g = w.substr(i, 2); if (/^[ぁ-んー]+$/.test(g)) continue; m++; if (x._t.indexOf(g) >= 0) t++; } }); if (t && t >= m * .5) S.set(x.s, t * 3); }); /* 言葉の半分以上が題に重なるものだけ */ }
      /* 「関東 寺」のような種類の言葉は、しぼりこみとして扱う */
      if (SITE === 'travel' && ws.length > 1) ws.forEach(function (w) {
        var kd = { '寺': 'temple', 'お寺': 'temple', '神社': 'shrine' }[w]; if (!kd) return;
        var ok = rows.filter(function (r) { return (' ' + r.dataset.f + ' ').indexOf(' kind:' + kd + ' ') >= 0; }).map(function (r) { return r.dataset.p; }), T = new Map();
        S.forEach(function (n, k) { if (ok.indexOf(k) >= 0) T.set(k, n); }); if (T.size) S = T;
      });
      /* 題や説明に言葉が見えない記事には、本文のどこで当たったかを添える */
      if (!soft) idx.forEach(function (x) { if (!S.has(x.s) || low[x.s]) return; var r = rows.filter(function (y) { return y.dataset.p === x.s; })[0], t = r ? norm(r.textContent) : ''; if (!r || ws.some(function (w) { return t.indexOf(w) >= 0; })) return; ws.some(function (w) { var sn = x._a && x._a.indexOf(w) >= 0 ? ['', x.a, '地方の駅です'] : snip(x, w); if (sn) why[x.s] = sn; return sn; }); });
      var tp = Math.max.apply(null, [0].concat(Array.from(S.values()))); if (tp >= 7) Array.from(S.keys()).forEach(function (k) { if (S.get(k) === 2 && !low[k]) S.delete(k); });      // 読みの頭だけが似ている記事は、ほかに当たりがあれば出さない
      var top = Math.max.apply(null, [0].concat(Array.from(S.values()))); if (!soft && Array.from(S.keys()).some(function (k) { return !(k in low); })) Object.keys(low).forEach(function (k) { S.set(k, .5); });
    }
    var n = 0, order = v && idx ? rows.slice().sort(function (a, b) { return (S.get(b.dataset.p) || 0) - (S.get(a.dataset.p) || 0) || orig.indexOf(a) - orig.indexOf(b); }) : sel.near ? rows.slice().sort(function (a, b) { return (+a.dataset.w || 99) - (+b.dataset.w || 99); }) : orig, weak = false;
    $$('.sd-weak', ul).forEach(function (e) { e.remove(); });
    $$('.sd-hit', ul).forEach(function (e) { e.remove(); });
    order.forEach(function (r) { var ok = fits(r) && (!v || !idx || S.has(r.dataset.p)); r.hidden = !ok; if (ok) { n++; var sn = v && idx && (low[r.dataset.p] || why[r.dataset.p]); if (sn) { var h = el('span', 'sd-hit', sn[0]); h.appendChild(el('mark', '', sn[1])); h.appendChild(D.createTextNode(sn[2])); var sm = $('.sd-m', r); sm.parentNode.insertBefore(h, sm); } if (v && idx && S.get(r.dataset.p) === .5 && !weak) { weak = true; if (n > 1) ul.appendChild(el('li', 'sd-weak', '本文に、この言葉か近い言葉が出てくる記事')); } } ul.appendChild(r); });
    var f = Object.keys(sel).filter(function (k) { return sel[k]; }).map(function (k) { var b = $('.sd-f button[data-k="' + k + '"][data-v="' + sel[k] + '"]'); return b ? b.dataset.n || b.textContent : ''; });
    var main = 0; order.forEach(function (r) { if (!r.hidden && !(v && idx && S.get(r.dataset.p) === .5)) main++; });
    cnt.textContent = (v ? '「' + v + '」' + (soft && n ? 'に近い記事 ' : ' ') : '') + (f.length ? f.join('・') + ' ' : '') + (weak && main ? main + '本と、本文に出てくる' + (n - main) + '本' : n && v && idx && !soft && order.every(function (r) { return r.hidden || low[r.dataset.p]; }) ? '本文に出てくる ' + n + '本' : n + '本' + (!v && !f.length ? '(新しい順)' : sel.near && !v ? '(歩く時間の短い順)' : ''));
    var tf = $('.sd-tofig'); if (SITE === 'natural') { if (!tf) { tf = el('a', 'sd-tofig', '図と表でもさがす →'); cnt.parentNode.appendChild(tf); } tf.hidden = !v; tf.href = BASE + 'figures/?q=' + encodeURIComponent(v); }
    none.hidden = n > 0; if (!n) { var a = $('.sd-main', none); if (a) { a.href = '/articles/?q=' + encodeURIComponent(v); a.hidden = !v; } }
    clr.hidden = !v && !f.length; $$('[data-on]', ul).forEach(function (e) { var p = e.dataset.on.split(':'); e.hidden = sel[p[0]] !== p[1]; });
    fb.forEach(function (b) {
      var k = b.dataset.k, on = (sel[k] || '') === b.dataset.v; b.setAttribute('aria-pressed', on);
      if (b.dataset.v) { var c = rows.filter(function (r) { return fits(r, k) && (!v || !idx || S.has(r.dataset.p)) && (' ' + r.dataset.f + ' ').indexOf(' ' + k + ':' + b.dataset.v + ' ') >= 0; }).length, s = $('small', b); if (s) s.textContent = c; b.classList.toggle('zero', !c && !on); }
    });
    var F0 = $('.sd-fs'); F0.classList.toggle('q', !!v && n > 0); $$('.sd-fs .sd-f').forEach(function (g) { g.classList.toggle('none', !$('button:not(.zero):not([hidden])', g)); });
    var fd = $('.sd-fold'); if (fd) fd.hidden = !$$('.sd-fs .sd-f:not(.none)').length;
  };
  var start = function () {
    if (idx || !q.value.trim()) { run(); return; }
    fetch(list.dataset.src).then(function (r) { return r.json(); }).then(function (j) { idx = prep(j); run(); })
      .catch(function () { cnt.textContent = '検索の準備ができませんでした。通信を確かめて、もう一度お試しください。'; });
  };
  fb.forEach(function (b) { b.addEventListener('click', function () { var k = b.dataset.k; sel[k] = sel[k] === b.dataset.v ? '' : b.dataset.v; run(); }); });
  clr.addEventListener('click', function () { sel = {}; q.value = ''; run(); q.focus(); });
  var tm = 0; q.addEventListener('input', function (e) { if (e.isComposing) return; clearTimeout(tm); tm = setTimeout(start, 150); }); q.addEventListener('compositionend', function () { clearTimeout(tm); tm = setTimeout(start, 60); });
  q.form.addEventListener('submit', function (e) { e.preventDefault(); start(); q.blur(); cnt.scrollIntoView({ block: 'nearest' }); });
  fb.forEach(function (b) { var v = qp.get(b.dataset.k); if (v && v === b.dataset.v) { sel[b.dataset.k] = v; var d = b.closest('details'); if (d) d.open = true; } });
  if (sel.mine) fb.forEach(function (b) { if (b.dataset.k === 'mine' && b.dataset.v === sel.mine && b.hidden) sel.mine = ''; });
  var fs0 = $('.sd-fs'), fold = $('.sd-fold'), setFold = function (v) { fs0.classList.toggle('fold', v); fold.setAttribute('aria-expanded', !v); };
  if (fold) { fold.hidden = false; fold.addEventListener('click', function () { setFold(!fs0.classList.contains('fold')); }); setFold(true); q.form.addEventListener('submit', function () { setFold(true); }); }
  if (qp.get('mine') === 'saved' && !sel.mine) { var em = $('.sd-emp'); if (em) em.hidden = false; }
  if (qp.get('mine') === 'saved') {      // とっておいたものを見返すページ: 見出しを変え、行ごとに外せるようにする
    var h1 = $('h1'); h1.textContent = SAVE; D.title = SAVE + D.title.slice(D.title.indexOf('｜')); $$('.' + X + '-nav a[aria-current]').forEach(function (a) { a.removeAttribute('aria-current'); }); $$('.' + X + '-nav .sd-mylink').forEach(function (a) { a.setAttribute('aria-current', 'page'); });
    var ld = $('.' + X + '-lead-s'), cb = $('.' + X + '-crumb'); if (ld) ld.textContent = '記事や一覧のしおりで入れたものが、この端末に残ります。もう一度押すと外れます。'; if (cb && cb.lastChild) cb.lastChild.textContent = ' / ' + SAVE;
  }
  rows.forEach(function (r) {
    var b = el('button', 'sd-bm'), nm = (($('.tv-rw-k>b', r) || $('.t-m', r) || r).textContent || '').trim(), paint = function () { var on = M.s.some(function (x) { return x.s === r.dataset.p; }); b.setAttribute('aria-pressed', on); b.title = on ? 'はずす' : (SITE === 'travel' ? '行きたい駅に入れる' : 'とっておく'); };
    b.type = 'button'; b.setAttribute('aria-label', nm + 'を' + SAVE + 'に入れる'); b.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5h10v15l-5-3.6-5 3.6z"/></svg>'; paint();
    b.addEventListener('click', function () { var f = load(KEY, {}); if (f && f.s) M.s = f.s; var i = M.s.findIndex(function (x) { return x.s === r.dataset.p; }), k = $('.sd-rd.kp', r); if (i >= 0) { M.s.splice(i, 1); r.dataset.f = r.dataset.f.replace(' mine:saved', ''); if (k) k.remove(); } else { M.s.unshift({ s: r.dataset.p, n: nm, t: Date.now() }); r.dataset.f += ' mine:saved'; var sb = $('.sd-mine button[data-v=saved]'); if (sb) { sb.hidden = false; $('.sd-mine').hidden = false; } } keep(); paintSave(); paint(); if (sel.mine) run(); });
    r.appendChild(b);
  });
  if (qp.get('q')) q.value = qp.get('q'); list.classList.add('ready'); start();
  addEventListener('pageshow', function (e) { if (e.persisted) mark(D); });
}
/* 図の引き出し: 種類・章でしぼる */
var fg = $('.sd-figs');
if (fg) {
  var fs = $$('li[data-f]', fg), bs = $$('.sd-f button'), fc = $('.sd-count'), pick = {}, uq = new URLSearchParams(location.search), unit = fg.dataset.u || '点';
  var show = function () {
    var n = 0; bs.forEach(function (x) { x.setAttribute('aria-pressed', (pick[x.dataset.k] || '') === x.dataset.v); });
    fs.forEach(function (l) { l.hidden = !Object.keys(pick).every(function (j) { return !pick[j] || (' ' + l.dataset.f + ' ').indexOf(' ' + j + ':' + pick[j] + ' ') >= 0; }); if (!l.hidden) n++; });
    $$('.sd-fg', fg).forEach(function (g) { var k = $$('li[data-f]:not([hidden])', g).length; g.hidden = !k; var a = g.id && $('a[href="#' + g.id + '"] small'); if (a) { a.textContent = k + unit; a.parentNode.classList.toggle('zero', !k); } }); fc.textContent = n + unit;
    var u = new URLSearchParams(); Object.keys(pick).forEach(function (k) { if (pick[k]) u.set(k, pick[k]); }); var qv = $('.sd-figq input'); if (qv && qv.value.trim()) u.set('q', qv.value.trim()); u = u.toString(); try { history.replaceState(history.state, '', location.pathname + (u ? '?' + u : '') + location.hash); } catch (e) {}
  };
  var fq = $('.sd-figq input'), txt = fs.map(function (l) { return norm(l.textContent + ' ' + (l.dataset.w || '')).replace(/\s+/g, ''); }), ttl = fs.map(function (l) { return norm(($('b', l) || l).textContent).replace(/\s+/g, ''); }), show0 = show;
  if (fq) { show = function () { show0(); var ws = terms(fq.value), v = fq.value.trim(), n = 0; if (v && !ws.length) ws = [norm(v)]; fs.forEach(function (l, i) { if (!l.hidden && !ws.every(function (w) { return txt[i].indexOf(w) >= 0 || (nSYN[w] || []).some(function (a) { return txt[i].indexOf(a) >= 0; }) || (w.length > 2 && txt[i].indexOf(w.replace(/^お/, '')) >= 0); })) l.hidden = true; if (!l.hidden) n++; l.style.order = v && !ws.every(function (w) { return ttl[i].indexOf(w) >= 0; }) ? 1 : ''; }); fg.classList.toggle('q', !!v); var fsx = $('.sd-fs'); if (fsx) fsx.classList.toggle('qh', !!v); $$('.sd-fg', fg).forEach(function (g) { g.style.order = v && !$$('li[data-f]:not([hidden])', g).some(function (l) { return !l.style.order; }) ? 1 : ''; }); var srt = function (box, L) { L.forEach(function (e, i) { if (e._i === undefined) e._i = i; }); L.sort(function (a, b) { return (+a.style.order || 0) - (+b.style.order || 0) || a._i - b._i; }).forEach(function (e) { box.appendChild(e); }); }; if (SITE === 'natural') { $$('.sd-fg ul', fg).forEach(function (u) { srt(u, $$('li[data-f]', u)); }); srt(fg, $$('.sd-fg', fg)); } var jp = $('.nt-jmp'); if (jp) jp.hidden = !!v; $$('.sd-fg', fg).forEach(function (g) { g.hidden = !$('li[data-f]:not([hidden])', g); }); $$('.sd-fg[id]', fg).forEach(function (g) { var a = $('a[href="#' + g.id + '"]'); if (a) { var k = $$('li[data-f]:not([hidden])', g).length; $('small', a).textContent = k + unit; a.hidden = !k; } });
    var pk = Object.keys(pick).some(function (k) { return pick[k]; }), nn = $('.sd-none'), c2 = $('.sd-clear'); fc.textContent = (v ? '「' + v + '」 ' : '') + n + unit; if (c2) c2.hidden = !v && !pk; if (nn) { nn.hidden = n > 0; var il = $('.sd-inlist', nn); il.hidden = !v; il.href = BASE + 'list/?q=' + encodeURIComponent(v); } };
    if (uq.get('q')) fq.value = uq.get('q'); var cl = $('.sd-clear'); if (cl) cl.addEventListener('click', function () { fq.value = ''; pick = {}; show(); fq.focus(); }); fq.addEventListener('input', function () { show(); }); fq.form.addEventListener('submit', function (e) { e.preventDefault(); fq.blur(); }); }
  bs.forEach(function (b) { if (b.dataset.v && uq.get(b.dataset.k) === b.dataset.v) pick[b.dataset.k] = b.dataset.v; b.addEventListener('click', function () { pick[b.dataset.k] = b.dataset.v; show(); }); });
  var show1 = show; show = function () { show1(); mgroup(); more(); };
  function sameDay() { $$('.tv-mon .tv-tt', fg).forEach(function (o) { var last = ''; $$('li', o).forEach(function (l) { if (l.hidden) return; var k = l.dataset.d && !l.classList.contains('past') ? l.dataset.d.slice(-5) + '/' + (l.dataset.to || '') : ''; l.classList.toggle('same', !!k && k === last); last = k; }); }); }
  function mgroup() { $$('.tv-mon .tv-tt', fg).forEach(function (o) { var L = $$('li[data-f]:not([hidden])', o), past = L.filter(function (l) { return l.classList.contains('past'); }), c = $('.tv-cont:not(.end)', o), e = $('.tv-cont.end', o); if (c) { var x = c.nextElementSibling, k = 0; while (x) { if (x.dataset.f && !x.hidden && !x.classList.contains('past')) k++; x = x.nextElementSibling; } c.hidden = !k; } if (past.length && !e) { e = el('li', 'tv-cont end', '終わった行事'); o.appendChild(e); } if (e) e.hidden = !past.length; }); sameDay(); }
  /* 図の一覧は、スマホでは話題ごとに4点まで見せて、残りはたたむ */
  function more() { if (SITE !== 'natural') return; var small = matchMedia('(max-width:45em)').matches && !Object.keys(pick).some(function (k) { return pick[k]; }) && !(fq && fq.value.trim()); $$('.sd-fg', fg).forEach(function (g) { var L = $$('li[data-f]', g), b = $('.sd-more', g), cut = small && L.length > 5 && !g.dataset.open; L.forEach(function (l, i) { l.classList.toggle('sd-cut', cut && i > 3); }); if (cut && !b) { b = el('button', 'sd-more', '残り' + (L.length - 4) + '点を見る'); b.type = 'button'; b.onclick = function () { g.dataset.open = 1; more(); var n = $$('li[data-f] a', g)[4]; if (n) n.focus({ preventScroll: true }); }; g.appendChild(b); } if (b) b.hidden = !cut; }); }
  mgroup(); more();
  if (Object.keys(pick).length || (fq && fq.value)) show();
  addEventListener('pageshow', function () { if (fq && fq.value) show(); });
}
})();
