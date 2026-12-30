/* Myon 本体の動き(トップ・一覧・記事・アプリ一覧)
   端末の中だけに保存するもの:
     myon-read-v1  … 記事ごとの読んだところ(既読の印、「続きから読む」)
     myon-home-v1  … 前にトップを見たときの新着(「前回のあとの新着」)
     myon-font-v1  … 文字の大きさ
     myon-apps-fav-v1(一覧の☆)と myon-fav-v1(アプリの中の☆)… お気に入り。どちらで付けても両方に出る
     myon-recent-v1 … さいきん開いたアプリ(アプリ側の apps/myon-footer/fav.js も書く) */
(function () {
'use strict';
var D = document, de = D.documentElement, W = window;
var $ = function (q, r) { return (r || D).querySelector(q); }, $$ = function (q, r) { return [].slice.call((r || D).querySelectorAll(q)); };
var rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function el(tag, cls, text) { var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
de.classList.add('js');

/* ---- 出現: 画面に入る少し手前で動きはじめる。最初から見えているものは動かさない ---- */
var els = $$('.rv,.sec-h');
els.forEach(function (e) { if (e.getBoundingClientRect().top < innerHeight * .98) e.classList.add('shown', 'now'); });
if ('IntersectionObserver' in W) {
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('shown'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px 12% 0px' });
  els.forEach(function (e) { io.observe(e); });
} else els.forEach(function (e) { e.classList.add('shown'); });

/* ---- 読んだ記録 ---- */
var READ = 'myon-read-v1', read = load(READ, {});
if (!read || typeof read !== 'object' || Array.isArray(read)) read = {};
function markRead(root) {
  $$('[data-p]', root).forEach(function (c) {
    var r = read[c.dataset.p]; if (!r || $('.rd', c)) return;
    var done = r.d; if (!done && r.p < .08) return;
    var b = el('span', 'rd' + (done ? '' : ' mid'), done ? '読んだ' : '途中');
    var m = $('.row-m,.bc-meta', c); if (m) m.appendChild(b);
    if (done) c.classList.add('is-read');
  });
}
markRead(D);

/* ---- ヘッダー ---- */
var h = $('header.site'), post = $('.post[data-slug]'), art = post && $('.body', post), rp = $('.rp');
var chap = $('#chap'), rail = $('.toc-rail'), tocIn = $('.toc');
var hs = $$('.post .body h2[id]'), rl = rail ? $$('a', rail) : [], cl = chap ? $$('.chap-l a', chap) : [];
var lastY = scrollY, acc = 0;
function chapOpen(v) {
  if (!chap) return; var b = $('button', chap), l = $('#chap-l');
  b.setAttribute('aria-expanded', v); l.hidden = !v;
}
var curK = -2;
function onScroll() {
  var y = scrollY, dy = y - lastY; lastY = y;
  h.classList.toggle('scrolled', y > 8);
  if (!post) return;
  var ab = art.getBoundingClientRect();
  if (rp) rp.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight * .3 - ab.top) / ab.height)).toFixed(4));
  var past = (tocIn || art).getBoundingClientRect().bottom < 60, inArt = ab.bottom > innerHeight * .35;
  /* 記事を読み進めているあいだは上のメニューをたたみ、章の名前だけ残す。少し戻すとメニューが出る */
  acc = (dy > 0) === (acc > 0) ? acc + dy : dy;
  if (chap) {
    var show = past && inArt && cl.length > 0; chap.hidden = !show; if (!show) chapOpen(false);
    if (!show || acc < -24) h.classList.remove('up'); else if (acc > 24 && $('#chap-l').hidden && !h.contains(D.activeElement)) h.classList.add('up');
  }
  var k = -1; hs.forEach(function (x, i) { if (x.getBoundingClientRect().top < innerHeight * .35) k = i; });
  if (rail) rail.classList.toggle('on', past && inArt);
  if (k !== curK) {
    curK = k;
    [rl, cl].forEach(function (L) { L.forEach(function (a, i) { a.classList.toggle('cur', i === k); if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); });
    if (chap && cl.length) { $('.chap-t', chap).textContent = k < 0 ? 'はじめに' : $('b', cl[k]).textContent; $('.chap-n', chap).textContent = k < 0 ? '' : (k + 1) + '/' + cl.length; }
  }
}
addEventListener('scroll', onScroll, { passive: true });
if (chap) {
  $('button', chap).addEventListener('click', function () { chapOpen(this.getAttribute('aria-expanded') !== 'true'); });
  $('#chap-l').addEventListener('click', function (e) { if (e.target.closest('a')) chapOpen(false); });
  D.addEventListener('click', function (e) { if (!chap.contains(e.target)) chapOpen(false); });
}
var gc = $('.g-cat');
if (gc) D.addEventListener('click', function (e) { if (!gc.contains(e.target)) gc.open = false; });

/* ---- 記事: 文字の大きさ・続きから読む・読んだところ ---- */
if (post) {
  var slug = post.dataset.slug, fz = $('#fsize'), FK = 'myon-font-v1';
  var setF = function (v) { de.style.setProperty('--fz', v); $$('button', fz).forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.s === +v); }); };
  if (fz) {
    fz.hidden = false; setF(load(FK, 1));
    fz.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; setF(b.dataset.s); save(FK, +b.dataset.s); });
  }
  var old = read[slug], rs = $('#resume');
  if (rs && old && !old.d && old.p > .08 && (!location.hash || location.hash === '#resume')) {
    var a = el('button', 'resume-b'); a.type = 'button';
    a.appendChild(el('span', 'resume-k', '続きから読む')); a.appendChild(el('span', 'resume-t', old.s ? '「' + old.s + '」のあたりから' : '前回読んだところから'));
    a.onclick = function () {
      var r = art.getBoundingClientRect(), y = scrollY + r.top + r.height * (old.y == null ? old.p - .02 : old.y) - innerHeight * .2 - 30;   // 離れたときに見えていた所(少し手前)
      rs.hidden = true; scrollTo({ top: Math.max(0, y), behavior: 'auto' });
    };
    rs.appendChild(a); rs.hidden = false;
    if (location.hash === '#resume') {                    // トップの「読みかけの記事」から: そのまま続きへ
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
      addEventListener('load', function () { setTimeout(function () { a.onclick(); }, 80); });
    }
  }
  var best = old ? old.p || 0 : 0, first = true, st = 0;
  var note = function () {
    st = 0; var r = art.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .75 - r.top) / r.height));
    if (p < .08) return;
    var o = read[slug] || {}; if (p >= .93) o.d = 1;      // まとめのあたりまで来たら、読んだことにする
    o.p = +p.toFixed(3); o.y = +((innerHeight * .2 - r.top) / r.height).toFixed(4); o.t = Date.now(); o.n = $('h1 .jp').textContent; o.s = curK >= 0 && hs[curK] && $('.jp', hs[curK]) ? $('.jp', hs[curK]).textContent : '';
    read[slug] = o;
    var ks = Object.keys(read); if (ks.length > 400) ks.sort(function (x, y) { return (read[x].t || 0) - (read[y].t || 0); }).slice(0, ks.length - 400).forEach(function (x) { delete read[x]; });
    save(READ, read);
  };
  addEventListener('scroll', function () { if (!st) st = setTimeout(note, 600); }, { passive: true });
}
onScroll();

/* ---- スマホのメニュー: ボタンの丸から液体のようにひらく(assets/flow.js) ---- */
var mb = $('.menu-btn'), mn = $('#menu'), rest = $$('main,footer.site,.skip');
var fm = mb && W.FlowMenu ? FlowMenu(mb, mn, { items: '.menu .find,.menu-main a,.menu-k,.menu-cats a,.menu-follow',
  show: function () { mn.classList.remove('closing'); mn.hidden = false; de.classList.add('menu-open'); },
  closing: function () { mn.classList.add('closing'); de.classList.remove('menu-open'); },
  hide: function () { mn.hidden = true; mn.classList.remove('closing'); } }) : null;
function menu(open, kb) {
  if (fm) fm.set(open); else { mb.setAttribute('aria-expanded', open); mn.hidden = !open; de.classList.toggle('menu-open', open); }
  rest.forEach(function (x) { x.inert = open; });      // 開いているあいだ、裏のページへ Tab で抜けない
  mb.querySelector('.menu-t').textContent = open ? '閉じる' : 'メニュー';
  if (open) { h.classList.remove('up'); chapOpen(false); if (kb) $('.menu-main a').focus(); } else if (kb) mb.focus();
}
if (mb) {
  mb.onclick = function (e) { menu(mb.getAttribute('aria-expanded') !== 'true', e.detail === 0); };
  mn.addEventListener('click', function (e) { if (e.target.closest('a') || e.target === mn) menu(false); });
  addEventListener('resize', function () { if (innerWidth > 960 && !mn.hidden) menu(false); });
}
D.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape') return;
  if (mb && mb.getAttribute('aria-expanded') === 'true') menu(false, true);
  else if (chap && !$('#chap-l').hidden) { chapOpen(false); $('button', chap).focus(); }
  else if (gc && gc.open) { gc.open = false; $('summary', gc).focus(); }
});

/* ---- 言葉の照らし合わせ: ひらがな/カタカナ、全角/半角、大文字/小文字のちがいを無視する ---- */
function norm(s) { s = String(s || ''); if (s.normalize) s = s.normalize('NFKC'); return s.toLowerCase().replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); }).replace(/[・\-ー〜~'’]/g, ''); }
/* 話し言葉でも見つかるように: 「お正月の行事」→ 正月・行事。見つからない長い言葉は、うしろを縮めて探す(タロットカード → タロット) */
var TOPIC = { '正月': /おせち|雑煮|初詣|鏡餅|鏡開き|年神|門松|七草|お年玉|年賀|書き初め|初夢|屠蘇|祝い箸|七福神|初日の出|若水/, '年末': /大晦日|大掃除|大祓|除夜|年越し|振り返り/ };   // その行事の中身にあたる記事を上に
var SYN = { 'しんわ': '神話', 'ぶつぞう': '仏像', 'ほとけ': '仏', 'すうひ': '数秘', 'すうひじゅつ': '数秘', 'きゅうせい': '九星', 'せんせいじゅつ': '占星術', 'しゅくよう': '宿曜', 'えき': '易', 'ろくよう': '六曜', 'りゅうせいぐん': '流星群', 'りゅうせい': '流星', 'にっしょく': '日食', 'げっしょく': '月食', 'てつがく': '哲学', 'ぜん': '禅', 'ろうし': '老子', 'ようかい': '妖怪', 'りゅう': '龍', 'じんじゃめぐり': '神社', 'おまもり': 'お守り', 'まもり': 'お守り', 'こきゅう': '呼吸', 'かんしゃ': '感謝', 'じかん': '時間', 'うちゅう': '宇宙', 'わくせい': '惑星', 'たいよう': '太陽', 'はつゆめ': '初夢', 'はつひので': '初日の出', 'かきぞめ': '書き初め', 'ぞうに': '雑煮', 'おとそ': 'お屠蘇', 'とそ': '屠蘇', 'じょやのかね': '除夜の鐘', 'おおはらえ': '大祓', 'かどまつ': '門松', 'しょうちくばい': '松竹梅', 'べんざいてん': '弁財天', 'だいこくてん': '大黒天', 'ごしゅいん': '御朱印', 'せいち': '聖地', 'まほう': '魔術', 'れんきんじゅつ': '錬金術', 'しゅうきょう': '宗教', 'ぶっきょう': '仏教', 'しんとう': '神道', 'よげん': '予言', 'にんそう': '人相', 'かそう': '家相', 'ほうせき': '宝石', 'いんせき': '隕石', 'はっこう': '発酵', 'しんり': '心理', 'もち': '餅', 'かがみもち': '鏡餅', 'しょうがつ': '正月', 'はつもうで': '初詣', 'おおみそか': '大晦日', 'まんげつ': '満月', 'しんげつ': '新月', 'とうじ': '冬至', 'せつぶん': '節分', 'ひがん': '彼岸', 'じんじゃ': '神社', 'かみさま': '神様', 'うらない': '占い', 'せいざ': '星座', 'つき': '月', 'ほし': '星', 'ゆめ': '夢', 'いし': '石', 'そば': '蕎麦', 'しめなわ': 'しめ飾り', 'ねんがじょう': '年賀状', 'おとしだま': 'お年玉', 'たんじょうせき': '誕生石', 'かいうん': '開運', 'てそう': '手相', 'ふうすい': '風水', 'てんし': '天使', 'めいそう': '瞑想', 'えと': '干支', 'しちふくじん': '七福神', 'ななくさ': '七草', 'こころ': '心', '蕎麦': 'そば', '神さま': '神様', '餅つき': '餅' };
var STOP = /^(意味|由来|理由|方法|とは|について|やり方|いつ|なに|何|なぜ|どう|知りたい|教えて|する|こと|もの|ください|アプリ|記事)$/;
function terms(s) {
  s = String(s || ''); if (s.normalize) s = s.normalize('NFKC');
  var t = s.toLowerCase().match(/[一-龥々]+(?:[きしちりいみびぎじけせめれ][一-龥々]+)*|[ァ-ヴー]+|[a-z0-9]+|[ぁ-ん]{2,}/g) || [], o = [];
  t.forEach(function (x) {
    x = x.replace(/^([一-龥々]+)[のをにはがでとへやもな]$/, '$1');
    if (/^[ぁ-ん]+$/.test(x)) x = x.replace(/^お(?=..)/, '').replace(/^(の|を|に|は|が|で|と)(?=..)/, '');
    if (x && !STOP.test(x) && !/^(の|を|に|は|が|で|と|や|も|から|まで|には|では|って|した|して|する)$/.test(x) && o.indexOf(x) < 0) o.push(x);
  });
  return o;
}
function near(list, s) {
  var q = terms(s), N = list.length, sc = new Map(), used = 0;
  q.forEach(function (raw) {
    raw = raw.replace(/^[おご](?=[一-龥々]{2})/, '');
    var alt = [norm(raw)].concat(SYN[raw] ? [norm(SYN[raw])] : []), hit = [], min = /^[一-龥々]+$/.test(raw) ? 2 : 3;
    for (var cut = 0; !hit.length && (cut === 0 || alt[0].length - cut >= min); cut++) {
      var ks = cut ? [alt[0].slice(0, -cut)] : alt;
      list.forEach(function (x) { var a = 0; ks.forEach(function (k) { a = Math.max(a, score(x, k)); }); if (a) hit.push([x, a]); });
    }
    if (!hit.length) return; used++;
    var w = Math.log(1 + N / hit.length); hit.forEach(function (r) { var o = sc.get(r[0]) || [0, 0]; o[0] += (3 + r[1]) * w; o[1]++; sc.set(r[0], o); });
  });
  var L = []; sc.forEach(function (o, x) { L.push([o[0] * (o[1] / Math.max(1, used)), x, o[1]]); });
  L.sort(function (a, b) { return b[0] - a[0]; });
  return L.filter(function (r) { return r[0] >= L[0][0] * .34; }).slice(0, 30);
}
function words(s) { var t = String(s || '').trim(), u = t.replace(/[\s　]*の?(?:無料)?(?:アプリ|記事)$/, ''); return (u || t).split(/[\s　、,]+/).map(function (w) { return norm(w.replace(/^[おご](?=[一-龥々]{2})/, '')); }).filter(Boolean); }
/* 1つの言葉が、題名・キーワード・見出し・説明のどこに出てくるかの点。つき → 月 のような読みかたは、漢字のほうを重く見る */
function score(x, w) {      // 本文にだけ出てくる言葉は、低い点で拾う
  return score0(x, w) || (x._b && w.length > 1 && x._b.indexOf(w) >= 0 ? 1 : 0);
}
function score0(x, w) {
  var f = function (k) { if (!k) return 0; var i = x._t.indexOf(k); return (i === 0 ? 14 : i > 0 ? 9 : 0) + (x._k.indexOf(k) >= 0 ? 5 : 0) + (x._h.indexOf(k) >= 0 ? 3 : 0) + (x._d.indexOf(k) >= 0 ? 3 : 0); };
  var s = SYN[w] ? Math.max(f(norm(SYN[w])), f(w) * .3) : f(w);
  if (s && TOPIC[w] && TOPIC[w].test(x.t || '')) s += 8;
  return s;
}

/* ---- お気に入り・さいきん開いたアプリ ---- */
var FA = 'myon-apps-fav-v1', FB = 'myon-fav-v1', RC = 'myon-recent-v1';
function appKey(u) { var m = String(u).match(/\/apps\/([\w-]+)\//) || String(u).match(/^https:\/\/app\.u-aim\.com\/([\w-]+)/) || String(u).match(/^\/(michishirube)\//); return m ? m[1] : ''; }
function favs() {
  var o = [], a = load(FA, []), b = load(FB, []);
  (Array.isArray(b) ? b : []).forEach(function (f) { if (f && f.k && o.indexOf(f.k) < 0) o.push(f.k); });
  (Array.isArray(a) ? a : []).forEach(function (u) { var k = appKey(u); if (k && o.indexOf(k) < 0) o.push(k); });
  return o;
}
function urlOf(k) { return k === 'michishirube' ? '/michishirube/' : '/apps/' + k + '/'; }
function favToggle(k, name) {
  var on = favs().indexOf(k) >= 0, a = load(FA, []), b = load(FB, []); if (!Array.isArray(a)) a = []; if (!Array.isArray(b)) b = [];
  a = a.filter(function (u) { return appKey(u) !== k; }); b = b.filter(function (f) { return f && f.k !== k; });
  if (!on) { a.unshift(urlOf(k)); b.unshift({ k: k, n: name, t: Date.now() }); }
  save(FA, a); save(FB, b.slice(0, 60));
}
function recents() { var r = load(RC, []); return Array.isArray(r) ? r.filter(function (x) { return x && x.k; }) : []; }

/* ---- トップ: おかえりなさい(2回目から) ---- */
var ag = $('#again');
if (ag) {
  var ids = $$('#latest [data-p]').map(function (c) { return c.dataset.p; }), hm = load('myon-home-v1', null), now = Date.now(), nw = [];
  if (hm && Array.isArray(hm.ids)) {
    nw = now - (hm.t || 0) > 3 * 36e5 ? ids.filter(function (x) { return hm.ids.indexOf(x) < 0; }) : (hm.nw || []);   // 3時間以上あいたら、別の日の訪問とみなす
  }
  nw = nw.filter(function (x) { return !read[x]; });
  save('myon-home-v1', { t: now, ids: ids, nw: nw });
  nw.forEach(function (x) { var c = $('#latest [data-p="' + x + '"]'), m = c && $('.bc-meta', c); if (m) m.insertBefore(el('span', 'rd new', 'NEW'), m.firstChild); });
  var g = $('.again-g', ag), n = 0;
  var tile = function (href, k, t) { var a = el('a', 'again-c'); a.href = href; a.appendChild(el('span', 'again-k', k)); a.appendChild(el('span', 'again-t', t)); g.appendChild(a); n++; };
  var mid = Object.keys(read).filter(function (x) { var r = read[x]; return r.n && !r.d && r.p >= .08; }).sort(function (x, y) { return read[y].t - read[x].t; })[0];
  if (nw.length) {
    var t1 = $('#latest [data-p="' + nw[0] + '"] .jp');
    tile('/posts/' + nw[0] + '/', '前回のあとの新着 ' + nw.length + (nw.length === ids.length ? '本以上' : '本'), t1 ? t1.textContent : '');
    var t2 = nw.length > 1 && $('#latest [data-p="' + nw[1] + '"] .jp'); if (t2) tile('/posts/' + nw[1] + '/', 'もう1本の新着', t2.textContent);
    if (nw.length > 2) { var mr = el('a', 'again-m', 'ほかの新着を見る ↓'); mr.href = '#latest'; $('.again-h', ag).appendChild(mr); }
  }
  if (mid) tile('/posts/' + mid + '/#resume', read[mid].s ? '読みかけ: 「' + read[mid].s + '」から' : '読みかけの記事の続き', read[mid].n);
  var fv = favs(), rc = recents(), box = el('div', 'again-a'), seen = {}, cnt = 0;
  var chip = function (k, name, star) { if (seen[k] || cnt >= 6 || !name) return; seen[k] = 1; cnt++; var a = el('a', '', (star ? '★ ' : '') + name); a.href = urlOf(k); box.appendChild(a); };
  var names = {}; (load(FB, []) || []).forEach(function (f) { if (f) names[f.k] = f.n; }); rc.forEach(function (f) { if (f.n) names[f.k] = f.n; });
  fv.forEach(function (k) { chip(k, names[k], 1); }); rc.forEach(function (f) { chip(f.k, f.n); });
  if (cnt) { var w = el('div', 'again-c wide'); w.appendChild(el('span', 'again-k', 'いつものアプリ')); w.appendChild(box); g.appendChild(w); n++; }
  if (n) ag.hidden = false;
}

addEventListener('pageshow', function (e) { if (e.persisted && (ag || $('#all'))) location.reload(); });   // 「戻る」で開いたときも、読んだ印を新しく

/* ---- 記事一覧: しぼりこみと検索 ---- */
var all = $('#all');
if (all) {
  var cc = $('#cchips'), rowsA = $$('.row', all), mons = $$('.mon', all), wks = $$('.wk', all), hits = $('#hits'), q = $('#q-page'), idx = null, qp = new URLSearchParams(location.search);
  var filt = function (c) {
    $$('button', cc).forEach(function (b) { var on = b.dataset.c === c; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    rowsA.forEach(function (r) { r.hidden = !!c && r.dataset.c !== c; });
    wks.forEach(function (m) { m.hidden = !$('.row:not([hidden])', m); });
    mons.forEach(function (m) { var k = $$('.row:not([hidden])', m).length; m.hidden = !k; $('.mon-h small', m).textContent = k + '本'; });
  };
  var here = function () { var c = $('.on', cc).dataset.c; return location.pathname + (c ? '?c=' + c : ''); };
  cc.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; filt(b.dataset.c); try { history.replaceState(null, '', here()); } catch (x) {} });
  var c0 = (qp.get('c') || '').replace(/[^a-z]/g, ''); if (c0 && $('button[data-c="' + c0 + '"]', cc)) filt(c0);      // 記事から「戻る」で来ても、しぼりこみをそのままに
  var line = function (x) {
    var o = x.g === 'p' && $('[data-p="' + x.u.split('/')[2] + '"]', all);      // 記事は、下の一覧と同じ行に説明を足して出す
    if (o) { o = o.cloneNode(true); o.hidden = false; $$('.rd', o).forEach(function (r) { r.parentNode.removeChild(r); }); $('.row-b', o).insertBefore(el('span', 'row-d', x.d), $('.row-m', o)); return o; }
    var li = el('li', 'row' + (x.i ? '' : ' noimg')), a = el('a'); a.href = x.u; if (x.g === 'p') li.dataset.p = x.u.split('/')[2];
    if (x.i) { var im = el('span', 'row-img'), g = new Image(); g.src = x.i; g.alt = ''; g.loading = 'lazy'; g.width = 400; g.height = 300; im.appendChild(g); a.appendChild(im); }
    var b = el('span', 'row-b'); b.appendChild(el('span', 'row-h', x.t.replace(' | ', '｜'))); b.appendChild(el('span', 'row-d', x.d));
    var m = el('span', 'row-m'); m.appendChild(el('span', 'row-c', x.c)); if (x.m) { var p = x.m.split('-'); m.appendChild(el('span', '', +p[0] + '年' + +p[1] + '月' + +p[2] + '日')); }
    b.appendChild(m); a.appendChild(b); li.appendChild(a); return li;
  };
  var G = [['p', '記事'], ['a', '無料アプリ'], ['n', 'Myon Natural の記事'], ['t', 'Myon Travel の記事']];
  var run = function () {
    var v = q.value.trim(), ws = words(v);
    try { history.replaceState(null, '', v ? '?q=' + encodeURIComponent(v) : here() + location.hash); } catch (e) {}
    hits.hidden = !ws.length; all.hidden = !!ws.length; hits.textContent = '';
    if (!ws.length) return;
    var res = {}, tot = 0, soft = false;
    idx.forEach(function (x) {
      var s = 0, ok = ws.every(function (w) { var a = score(x, w); s += a; return a; });
      if (ok) { (res[x.g] = res[x.g] || []).push([s, x]); tot++; }
    });
    var strong = 0; G.forEach(function (t) { (res[t[0]] || []).forEach(function (r) { if (r[0] > ws.length * 2) strong++; }); });
    if (strong >= 4) { tot = strong; G.forEach(function (t) { if (res[t[0]]) { res[t[0]] = res[t[0]].filter(function (r) { return r[0] > ws.length * 2; }); if (!res[t[0]].length) delete res[t[0]]; } }); }      // 本文にちらっと出るだけのものは、ほかに見つからないときだけ出す
    if (!tot || (tot < 3 && terms(v).length > 1)) {       // ぴったりのものが少ないときは、近いものも足す
      var had = []; Object.keys(res).forEach(function (k) { res[k].forEach(function (r) { had.push(r[1]); }); });
      near(idx, v).forEach(function (r) { if (had.indexOf(r[1]) < 0) { (res[r[1].g] = res[r[1].g] || []).push(r); tot++; soft = true; } });
    }
    $('#hits-s').textContent = tot + '件見つかりました';
    hits.appendChild(el('p', 'hits-n', soft ? '「' + v + '」に近いもの ' + tot + '件' : '「' + v + '」に合うもの ' + tot + '件'));
    var clr = el('button', 'btn sm', '検索をやめて一覧にもどる'); clr.type = 'button'; clr.onclick = function () { q.value = ''; run(); q.focus(); };
    if (!tot) hits.appendChild(el('p', 'empty', '見つかりませんでした。短い言葉や、べつの言い方でためしてみてください(例: 「お正月の飾り」→「正月」)。'));
    if (!tot) {
      var th = $('#themes').cloneNode(true), ap = el('a', 'btn sm', '無料アプリの一覧を見る'); th.removeAttribute('id'); ap.href = '/apps/';
      hits.appendChild(el('p', 'hits-k', 'よく読まれるテーマから')); hits.appendChild(th); hits.appendChild(ap);
    }
    (/アプリ|占い|うらない|診断|図鑑|ゲーム|クイズ/.test(v) ? [G[1], G[0], G[2], G[3]] : G).forEach(function (t) {      // アプリを探していそうな言葉なら、アプリを先に
      var L = res[t[0]]; if (!L) return; L.sort(function (a, b) { return b[0] - a[0] || (b[1].m || '').localeCompare(a[1].m || ''); });
      var s = el('section', 'mon'), hh = el('h2', 'mon-h', t[1]); hh.appendChild(el('small', '', L.length + '件')); s.appendChild(hh);
      var ul = el('ul', 'rows'), lim = t[0] === 'p' ? 12 : 6; L.forEach(function (r, i) { var li = line(r[1]); if (i >= lim) li.hidden = true; ul.appendChild(li); }); s.appendChild(ul);
      if (L.length > lim) { var mb2 = el('button', 'more', 'あと' + (L.length - lim) + '件を見る'); mb2.type = 'button'; mb2.onclick = function () { $$('.row[hidden]', ul).forEach(function (r) { r.hidden = false; }); mb2.remove(); }; s.appendChild(mb2); }
      hits.appendChild(s);
    });
    hits.appendChild(clr); markRead(hits);
  };
  var tm = 0, start = function () {
    if (idx) { run(); return; }
    fetch('/search.json').then(function (r) { return r.json(); }).then(function (j) {
      j.forEach(function (x) { x._t = norm(x.t); x._k = norm(x.k); x._h = norm(x.h); x._d = norm(x.d); x._b = norm(x.b); }); idx = j; run();
    }).catch(function () { hits.hidden = false; hits.textContent = '検索の準備ができませんでした。通信を確かめて、もう一度お試しください。下の一覧からも探せます。'; });
  };
  q.addEventListener('input', function (e) { if (e.isComposing) return; clearTimeout(tm); tm = setTimeout(start, 140); });
  q.addEventListener('compositionend', function () { clearTimeout(tm); tm = setTimeout(start, 60); });
  q.form.addEventListener('submit', function (e) { e.preventDefault(); start(); q.blur(); });
  if (qp.get('q')) { q.value = qp.get('q'); start(); }
  var toFind = function () { scrollTo({ top: 0, behavior: 'auto' }); q.focus({ preventScroll: true }); };
  if (location.hash === '#find') { toFind(); addEventListener('load', function () { setTimeout(toFind, 60); }); }
  $$('.nav-find').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); toFind(); }); });
  var hm2 = load('myon-home-v1', null); ((hm2 && hm2.nw) || []).forEach(function (x) { var c = !read[x] && $('#all [data-p="' + x + '"] .row-m'); if (c) c.insertBefore(el('span', 'rd new', 'NEW'), c.firstChild); });
}

/* ---- アプリ一覧: 検索・お気に入り・さいきん開いたアプリ ---- */
var fq = $('#fq');
if (fq) {
  var cards = $$('.app-cat .at'), cats = $$('.app-cat'), tg = $('#ftags'), none = $('#fnone');
  cards.forEach(function (c) { c._o = { c: c, _t: norm($('.at-name', c).textContent), _k: norm((c.dataset.k || '') + ' ' + $('.at-en', c).textContent), _h: norm($('.cat-h', c.closest('.app-cat')).firstChild.textContent), _d: norm($('.at-desc', c).textContent) }; });
  var fres = $('#fres');
  var appRun = function () {
    var v = fq.value.trim(), ws = words(v), L = [], soft = false;
    if (ws.length) {
      cards.forEach(function (c) {
        var o = c._o, s = 0, hit = ws.every(function (w) { var a = score(o, w); s += a; return a; });
        if (hit) L.push([s, o]);
      });
      if (!L.length) { L = near(cards.map(function (c) { return c._o; }), v); soft = L.length > 0; }
      L.sort(function (a, b) { return b[0] - a[0]; });
      if (L.length > 6) L = L.filter(function (r) { return r[0] >= L[0][0] * .3; });     // 名前が合うものがあるとき、説明にちらっと出るだけのものは省く
    }
    fres.textContent = ''; fres.hidden = !L.length;       // 名前が合うものから順に並べる
    L.forEach(function (r) { fres.appendChild(cell(r[1].c)); }); fpaint(1);
    cats.forEach(function (s) { s.classList.toggle('hide', !!ws.length); });
    $('#fcount').textContent = ws.length ? (soft ? '近いもの ' : '') + L.length + '件' : '';
    $$('button', tg).forEach(function (b) { var on = b.textContent === fq.value; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    ['#ffav', '#frec', '#fstart', '.cat-nav', '#fpick'].forEach(function (s) { var e = $(s); if (e) e.classList.toggle('hide', !!ws.length); });
    none.hidden = !ws.length || L.length > 0; none.textContent = '';
    if (!none.hidden) {
      none.appendChild(el('p', '', '「' + v + '」に合うアプリは、まだありません。'));
      var a = el('a', 'btn sm', 'この言葉で記事をさがす'); a.href = '/articles/?q=' + encodeURIComponent(v); none.appendChild(a);
    }
  };
  fq.addEventListener('input', appRun);
  tg.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; fq.value = fq.value === b.textContent ? '' : b.textContent; appRun(); });
  var star = function (w, c) { var b = el('button', 'fav-star'); b.type = 'button'; b.dataset.k = appKey(c.getAttribute('href')); b.dataset.n = $('.at-name', c).textContent; w.appendChild(c); w.appendChild(b); return w; };
  var cell = function (c) { return star(el('div', 'app-cell'), c.cloneNode(true)); };
  cards.concat($$('#fstart .at')).forEach(function (c) { var w = el('div', 'app-cell'); c.parentNode.insertBefore(w, c); star(w, c); });
  /* スマホ: ジャンルごとに5つまで出し、残りは押したら出す(幅の広い画面では CSS が全部出す) */
  var unfold = function (s) { if (!s || !s.classList.contains('fold')) return; s.classList.remove('fold'); $('.fold-b', s).hidden = true; };
  cats.forEach(function (s) {
    var n = $$('.at', s).length - 5; if (n < 2) return; s.classList.add('fold');
    var m = el('button', 'more fold-b', 'あと' + n + '件を見る'); m.type = 'button'; m.onclick = function () { var x = $$('.at', s)[5]; unfold(s); x.focus({ preventScroll: true }); }; s.appendChild(m);
  });
  var clone = function (k) { var c = cards.filter(function (x) { return appKey(x.getAttribute('href')) === k; })[0]; if (!c) return null; c = c.cloneNode(true); c.classList.remove('hide'); return c; };
  var fpaint = function (only) {
    var F = favs();
    $$('.fav-star').forEach(function (b) { var on = F.indexOf(b.dataset.k) >= 0; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.textContent = on ? '★' : '☆'; b.setAttribute('aria-label', b.dataset.n + (on ? 'をお気に入りから外す' : 'をお気に入りに追加')); });
    var put = function (box, grid, L) { grid.textContent = ''; L.forEach(function (k) { var c = clone(k); if (c) grid.appendChild(cell(c)); }); box.hidden = !grid.children.length; };
    if (only === 1) return;
    put($('#ffav'), $('#ffavg'), F); put($('#frec'), $('#frecg'), recents().map(function (r) { return r.k; }).filter(function (k) { return F.indexOf(k) < 0; }).slice(0, 4));
    $('#fstart').hidden = !$('#ffav').hidden || !$('#frec').hidden;      // 2回目からは、自分のアプリを先に
    fpaint(1);
  };
  D.addEventListener('click', function (e) { var b = e.target.closest('.fav-star'); if (b) { favToggle(b.dataset.k, b.dataset.n); fpaint(); } });
  addEventListener('pageshow', fpaint); fpaint();
  /* アプリから「アプリ一覧」で戻ったら、見ていた場所へ */
  var AY = 'myon-apps-y';
  D.addEventListener('click', function (e) { if (e.target.closest('.at')) try { sessionStorage.setItem(AY, JSON.stringify([scrollY, fq.value, cats.map(function (s, i) { return s.classList.contains('fold') ? -1 : i; }).filter(function (i) { return i >= 0; })])); } catch (x) {} });
  if (location.hash.length > 1 && location.hash !== '#back') unfold(D.getElementById(location.hash.slice(1)));
  if (location.hash === '#back') {
    try { history.replaceState(null, '', location.pathname); var ay = JSON.parse(sessionStorage.getItem(AY)); if (ay) { (ay[2] || []).forEach(function (i) { unfold(cats[i]); }); if (ay[1]) { fq.value = ay[1]; appRun(); } addEventListener('load', function () { setTimeout(function () { scrollTo({ top: ay[0], behavior: 'auto' }); }, 60); }); } } catch (x) {}
  }
  $('#frand').addEventListener('click', function () { var c = cards[Math.floor(Math.random() * cards.length)].cloneNode(true); c.classList.remove('hide'); var d = $('#fpick'); d.textContent = ''; d.appendChild(c); });
  var nv = $('.cat-nav-in'), ls = $$('a', nv), cn = $('#cnav'), cb = $('#cnavb');
  var cnOpen = function (v) { cn.classList.toggle('open', v); cb.setAttribute('aria-expanded', v); cb.textContent = v ? 'とじる' : '全ジャンル'; };
  cb.hidden = false; cb.onclick = function () { cnOpen(!cn.classList.contains('open')); };
  nv.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a) { cnOpen(false); unfold($(a.getAttribute('href'))); } });
  D.addEventListener('click', function (e) { if (!cn.contains(e.target)) cnOpen(false); });
  addEventListener('scroll', function () {
    var k = -1; cats.forEach(function (s, i) { if (s.getBoundingClientRect().top < 160) k = i; });
    if (k < 0 && nv.scrollLeft > 0 && scrollY < 400) nv.scrollTo({ left: 0 });
    ls.forEach(function (a, i) { var on = i === k; if (on && !a.classList.contains('cur')) nv.scrollTo({ left: a.offsetLeft - 20, behavior: 'smooth' }); a.classList.toggle('cur', on); });
  }, { passive: true });
}
var ct = $('.cat-tabs-in'), cta = ct && $('[aria-current]', ct); if (cta) ct.scrollLeft = cta.offsetLeft - 20;

/* ---- 流れる帯: スクロールの速さと向きで、流れが速くなる ---- */
var tk = $('.ticker-in');
if (tk && tk.getAnimations && !rm) {
  var an = tk.getAnimations()[0], ly = scrollY, v = 1;
  addEventListener('scroll', function () { var d = scrollY - ly; ly = scrollY; v = Math.max(-5, Math.min(5, d / 6)) || v; }, { passive: true });
  (function loop() { if (an) { var t = Math.abs(v) < 1 ? Math.sign(v || 1) : v; an.playbackRate += (t - an.playbackRate) * .08; v *= .93; if (Math.abs(v) < 1) v = Math.sign(v || 1); } requestAnimationFrame(loop); })();
}
/* ---- トップ: 目が指先を追い、リボンがゆれる ---- */
var ha = $('.hero-art svg');
if (ha && !rm) {
  var pu = $('.hero-eye .pupil', ha), fl = $('.flow', ha);
  addEventListener('pointermove', function (e) {
    var r = ha.getBoundingClientRect(), dx = e.clientX - r.left - r.width * .458, dy = e.clientY - r.top - r.height * .5, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 300);
    if (pu) pu.style.transform = 'translate(' + dx / d * 11 * m + 'px,' + dy / d * 7 * m + 'px)';
    if (fl) fl.style.translate = (e.clientX / innerWidth - .5) * -14 + 'px ' + (e.clientY / innerHeight - .5) * -10 + 'px';
  }, { passive: true });
}
/* ---- 今日の月: 直前の新月の時刻(Meeus の式の主な項)からの日数 ---- */
var mo = $('[data-moon]');
if (mo) {
  var S = 29.530588853, R = Math.PI / 180;
  var nm = function (k) {
    var T = k / 1236.85, E = 1 - .002516 * T, M = (2.5534 + 29.1053567 * k) * R, L = (201.5643 + 385.81693528 * k) * R, F = (160.7108 + 390.67050284 * k) * R, s = Math.sin;
    var j = 2451550.09766 + S * k + .00015437 * T * T - .4072 * s(L) + .17241 * E * s(M) + .01608 * s(2 * L) + .01039 * s(2 * F) + .00739 * E * s(L - M) - .00514 * E * s(L + M) + .00208 * E * E * s(2 * M);
    return (j - 2440587.5) * 864e5 - 70e3;
  };
  var t0 = Date.now(), k0 = Math.floor((t0 - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / S) + 1; while (nm(k0) > t0) k0--;
  var age = (t0 - nm(k0)) / 864e5, p = Math.min(.9999, age / ((nm(k0 + 1) - nm(k0)) / 864e5)), r = 20, k = Math.cos(2 * Math.PI * p), rx = Math.abs(k) * r;
  var d = p < .5 ? 'M24 4A20 20 0 0 1 24 44A' + rx + ' 20 0 0 ' + (p < .25 ? 0 : 1) + ' 24 4Z' : 'M24 4A20 20 0 0 0 24 44A' + rx + ' 20 0 0 ' + (p > .75 ? 1 : 0) + ' 24 4Z';
  var N = [[1.8, '新月'], [5.5, '三日月'], [9.2, '上弦の月'], [12.9, '十三夜'], [16.6, '満月'], [20.3, '寝待月'], [24, '下弦の月'], [27.7, '有明の月'], [31, '新月']].find(function (x) { return age < x[0]; })[1];
  $('.lit', mo).setAttribute('d', d); $('.mo-age', mo).textContent = '月齢 ' + age.toFixed(1); $('.mo-name', mo).textContent = N + 'のころ';
}
})();
