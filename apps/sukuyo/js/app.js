(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var S = window.SHUKU, L = window.LUNAR, A = window.SA, G = window.GRP, REL = window.REL, PAIR = window.PAIR, SP = window.SPECIAL, SKY = window.SKY, KYO = window.KYO;
  var KEY = 'uaim_sukuyo_v1', KEYP = 'uaim_sukuyo_people_v1', WD = '日月火水木金土', RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MS = [null, 24, 26, 1, 3, 5, 7, 10, 13, 15, 17, 20, 22]; /* 旧暦1〜12月の1日の宿(月宿傍通暦) */
  var ORD = ['栄', '衰', '安', '危', '成', '壊', '友', '親'], PN = { '命': '命', '業': '業胎', '胎': '業胎', '栄': '栄親', '親': '栄親', '友': '友衰', '衰': '友衰', '安': '安壊', '壊': '安壊', '危': '危成', '成': '危成' };
  var PC = { '命': '#2A2321', '業胎': '#7B4FA0', '栄親': '#D9432B', '友衰': '#D9742B', '安壊': '#3C64C8', '危成': '#4E7A45' };
  var DAY = 864e5, D0 = Date.UTC(L.y0[0], L.y0[1] - 1, L.y0[2]), MON = [];
  (function () { var t = 0, m = L.m0, i, lp; for (i = 0; i < L.len.length; i++) { lp = L.leap.indexOf(i) >= 0; if (i && !lp) m = m % 12 + 1; MON.push([t, m, lp]); t += L.len[i] === '1' ? 30 : 29; } MON.end = t; })();
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rnd(i, k) { var v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }
  function pad(n) { return ('0' + n).slice(-2); }
  function num(y, m, d) { return Math.round((Date.UTC(y, m - 1, d) - D0) / DAY); }
  function ymd(n) { var t = new Date(D0 + n * DAY); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), w: t.getUTCDay() }; }
  function valid(y, m, d) { var t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d; }
  /* その日の旧暦と宿 */
  function at(n) { if (n < 0 || n >= MON.end) return null; var a = 0, b = MON.length - 1, c; while (a < b) { c = (a + b + 1) >> 1; if (MON[c][0] <= n) a = c; else b = c - 1; } var d = n - MON[a][0] + 1; return { m: MON[a][1], d: d, leap: MON[a][2], s: (MS[MON[a][1]] + d - 1) % 27 }; }
  function shuku(y, m, d) { return at(num(y, m, d)); }
  function rel(a, b) { var d = ((b - a) % 27 + 27) % 27, q = d % 9, k = Math.min(d, 27 - d); return { n: q === 0 ? ['命', '業', '胎'][d / 9] : ORD[q - 1], d: d, t: q === 0 ? '' : k <= 4 ? '近' : k <= 8 ? '中' : '遠' }; }
  function special(w, s) { for (var i = 0; i < SP.length; i++) if (SP[i][2][w] === S[s].k) return SP[i]; return null; }
  function lun(r) { return '旧暦' + (r.leap ? '閏' : '') + r.m + '月' + r.d + '日'; }
  function nm(i) { return S[i].k + '宿'; }
  var NOW = (function () { var t = new Date(Date.now() + 9 * 36e5); return num(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()); })();
  if (!at(NOW)) NOW = MON.end - 1;

  /* 月と太陽の位置(黄経・黄緯、2000年分点)。J. Meeus の式のおもな項 */
  function sky(jd) {
    var T = (jd - 2451545) / 36525, R = Math.PI / 180, s = function (x) { return Math.sin(x * R); };
    var Lp = 218.3164477 + 481267.88123421 * T, D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T, m = 134.9633964 + 477198.8675055 * T, F = 93.272095 + 483202.0175233 * T, P = 1.396971 * T + .0003086 * T * T;
    var lo = Lp + 6.288774 * s(m) + 1.274027 * s(2 * D - m) + .658314 * s(2 * D) + .213618 * s(2 * m) - .185116 * s(M) - .114332 * s(2 * F) + .058793 * s(2 * D - 2 * m) + .057066 * s(2 * D - M - m) + .053322 * s(2 * D + m) + .045758 * s(2 * D - M) - .040923 * s(M - m) - .03472 * s(D) - .030383 * s(M + m) + .015327 * s(2 * D - 2 * F) - .012528 * s(m + 2 * F) + .01098 * s(m - 2 * F) + .010675 * s(4 * D - m) + .010034 * s(3 * m);
    var la = 5.128122 * s(F) + .280602 * s(m + F) + .277693 * s(m - F) + .173237 * s(2 * D - F) + .055413 * s(2 * D - m + F) + .046271 * s(2 * D - m - F) + .032573 * s(2 * D + F) + .017198 * s(2 * m + F);
    var sl = 280.46646 + 36000.76983 * T + 1.914602 * s(M) + .019993 * s(2 * M), w = function (x) { return ((x % 360) + 360) % 360; };
    return { lon: w(lo - P), lat: la, sun: w(sl - P) };
  }
  function jdAt(n, h) { return D0 / DAY + 2440587.5 + n + (h - 9) / 24; } /* 日本時間 h 時 */
  function near(lon) { var b = 0, v = 999, i, q; for (i = 0; i < 27; i++) { q = ((lon - KYO[i]) % 360 + 360) % 360; if (q < v) { v = q; b = i; } } return b; }

  /* 保存 */
  var saved = null, people = [];
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
  if (!saved || !valid(+saved.y, +saved.m, +saved.d) || !shuku(+saved.y, +saved.m, +saved.d)) saved = null;
  try { people = (JSON.parse(localStorage.getItem(KEYP)) || []).filter(function (x) { return x && valid(+x.y, +x.m, +x.d) && shuku(+x.y, +x.m, +x.d); }).slice(0, 8); } catch (e) { }
  function keep() { try { localStorage.setItem(KEYP, JSON.stringify(people)); } catch (e) { } }
  var me = saved ? shuku(+saved.y, +saved.m, +saved.d).s : null;

  /* ---------- 入口: 月の宿をならべた輪 ---------- */
  var W = $('#wheel'), RAD = 880, STEP = 360 / 27, cur = 0, raf = 0, busy = false;
  (function () {
    var o = '<circle r="' + RAD + '" class="hill"/><circle r="' + (RAD - 15) + '" class="road"/>', i, a, x;
    for (i = 0; i < 27; i++) {
      a = (i + .5) * STEP; x = i % 3;
      o += '<g transform="rotate(' + a.toFixed(3) + ') translate(0 ' + (-RAD) + ')">' + (x === 0 ? '<path class="tr" d="M0 2v-24M0 -78l-17 27h10l-15 25h44l-15-25h10Z"/>' : x === 1 ? '<path class="tr" d="M0 2v-26"/><circle class="tr" cx="0" cy="-42" r="20"/>' : '<path class="tr" d="M-10 2v-22M12 2v-34M-10 -50c-10 0-14 10-10 18s16 14 20 4 0-22-10-22ZM12 -70c-10 0-14 12-10 22s18 16 20 2 0-24-10-24Z"/>') + '</g>';
    }
    for (i = 0; i < 27; i++) o += '<g class="inn" data-i="' + i + '" transform="rotate(' + (i * STEP).toFixed(3) + ') translate(0 ' + (-RAD) + ') scale(1.16)">' + A.inn(i) + '</g>';
    W.innerHTML = o;
  })();
  var INN = $$('.inn', W), MG = $('#moonG'), tag = $('#tag'), base = { n: NOW, s: at(NOW).s };
  function turn(a) { W.setAttribute('transform', 'rotate(' + (-a * STEP).toFixed(3) + ')'); }
  function light(i) { INN.forEach(function (g, k) { g.classList.toggle('on', k === i); }); }
  function moonDay(d) { MG.innerHTML = A.moon(((Math.round(d) - 1) % 30 + 30) % 30 + 1, 40); }
  function put(s, dd, head, sub) { cur = s; turn(s); light(s); if (dd) moonDay(dd); label(s, head, sub); }
  function label(s, head, sub) { tag.innerHTML = '<small>' + head + '</small><b>' + nm(s) + '<i>' + S[s].y + 'しゅく</i></b><span>' + sub + '</span>'; tag.dataset.i = s; }
  function today() { var r = at(NOW), q = ymd(NOW); return ['今夜の月の宿', q.m + '月' + q.d + '日・' + lun(r)]; }
  function travel(to, dd, done) {
    cancelAnimationFrame(raf); var from = Math.round(cur) % 27, k = ((to - from) % 27 + 27) % 27; if (k < 6) k += 27;
    if (RM) { cur = to; turn(to); light(to); moonDay(dd); done(); return; }
    busy = true; var T = 1500 + k * 62, t0 = null, last = -1;
    function f(t) { if (t0 === null) t0 = t; var x = Math.min(1, (t - t0) / T), e = x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, p = from + k * e, q = Math.round(p); turn(p); if (q !== last) { last = q; light(q % 27); moonDay(dd - (from + k - q)); } if (x < 1) raf = requestAnimationFrame(f); else { cur = to; busy = false; turn(to); done(); } }
    raf = requestAnimationFrame(f);
  }
  function step(v) { if (busy) return; cancelAnimationFrame(raf); var a = cur, b = Math.round(cur) + v, t0 = null, i = ((b % 27) + 27) % 27; label(i, '見てまわる', S[i].key); light(i); if (RM) { cur = i; turn(i); return; } (function f(t) { if (t0 === null && t) t0 = t; var x = t0 === null ? 0 : Math.min(1, (t - t0) / 420), e = 1 - Math.pow(1 - x, 3); cur = a + (b - a) * e; turn(cur); if (x < 1) raf = requestAnimationFrame(f); else cur = i; })(); }
  $('#prev').onclick = function () { step(-1); }; $('#next').onclick = function () { step(1); };
  W.addEventListener('click', function (e) { var g = e.target.closest('.inn'); if (!g) return; var i = +g.dataset.i, k = ((i - Math.round(cur)) % 27 + 27) % 27; if (k > 13) k -= 27; if (k) step(k); else open(i); });
  tag.onclick = function () { open(+tag.dataset.i); };
  (function () { var x0 = null, el = $('#way'); el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true }); el.addEventListener('touchend', function (e) { if (x0 === null) return; var d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 44) step(d < 0 ? 1 : -1); }, { passive: true }); })();

  /* 生まれた日の入力 */
  var yy = $('#yy'), mm = $('#mm'), dd = $('#dd');
  function opt(a, b, t) { var s = '<option value="">--</option>'; for (var i = a; i <= b; i++) s += '<option value="' + i + '">' + i + t + '</option>'; return s; }
  function days(ysel, msel, dsel) { var m = +msel.value, y = +ysel.value || 2000, n = m ? new Date(Date.UTC(y, m, 0)).getUTCDate() : 31, c = dsel.value; dsel.innerHTML = opt(1, n, ''); if (c && +c <= n) dsel.value = c; }
  mm.innerHTML = opt(1, 12, ''); days(yy, mm, dd); mm.onchange = yy.oninput = function () { days(yy, mm, dd); };
  function read(y, m, d, err) { y = +y; m = +m; d = +d; if (!y || !m || !d) { err.textContent = '年・月・日を、すべて入れてください。'; return null; } if (y < 1900 || y > 2032 || !valid(y, m, d)) { err.textContent = '1900年から2032年までの、実際にある日づけを入れてください。'; return null; } err.textContent = ''; return { y: y, m: m, d: d }; }
  $('#form').onsubmit = function (e) {
    e.preventDefault(); var q = read(yy.value, mm.value, dd.value, $('#err')); if (!q) return; if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    try { localStorage.setItem(KEY, JSON.stringify(q)); } catch (er) { } saved = q; var r = shuku(q.y, q.m, q.d); me = r.s;
    label(r.s, '月が、宿をめぐっています', '……'); tag.classList.add('go');
    travel(r.s, r.d, function () { tag.classList.remove('go'); label(r.s, 'あなたの本命宿', lun(r)); result(q, true); sync(); });
  };

  /* ---------- 27宿の中身(結果・図鑑で共通) ---------- */
  function stars(i) { /* その宿の星の並び */
    var P = SKY[i], x = [], y = [], a, b, k, o = '', seen = {}; P.forEach(function (s) { s.forEach(function (q) { x.push(q[0]); y.push(q[1]); }); });
    a = Math.max.apply(0, x); b = Math.max.apply(0, y); k = Math.min(150 / Math.max(.5, a - Math.min.apply(0, x)), 100 / Math.max(.5, b - Math.min.apply(0, y)), 40);
    var ox = (200 - (a - Math.min.apply(0, x)) * k) / 2, oy = (140 - (b - Math.min.apply(0, y)) * k) / 2;
    P.forEach(function (s) { o += '<path d="M' + s.map(function (q) { return (ox + (a - q[0]) * k).toFixed(1) + ' ' + (oy + (b - q[1]) * k).toFixed(1); }).join('L') + '" fill="none" stroke="#A9A3D6" stroke-width="2"/>'; });
    P.forEach(function (s) { s.forEach(function (q) { var id = q.join(); if (seen[id]) return; seen[id] = 1; o += '<circle cx="' + (ox + (a - q[0]) * k).toFixed(1) + '" cy="' + (oy + (b - q[1]) * k).toFixed(1) + '" r="4.500" fill="#FBE58F"/>'; }); });
    return '<svg class="stf" viewBox="0 0 200 140" role="img" aria-label="' + nm(i) + 'の星の並び"><rect width="200" height="140" rx="14" fill="#26234A"/>' + o + '</svg>';
  }
  function now5(s) { return [['いいところ', s.good], ['つまずきやすいところ', s.trap], ['人とのあいだで', s.with], ['力が出る場面', s.work], ['ととのえかた', s.rest]].map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join(''); }
  function book(s) { return '<p class="org">' + s.org + '</p><p class="kan" lang="zh">「' + s.oq + '」</p><dl class="d2"><div><dt>この宿の日に、よいこと</dt><dd>' + s.day + '</dd></div><div><dt>この日に衣を裁つと</dt><dd>' + s.cl[0] + '</dd></div><div><dt>まもり神</dt><dd>' + s.god + '</dd></div><div><dt>形と星の数</dt><dd>' + s.shape + '・' + s.n + '星</dd></div></dl>'; }
  function skyb(i) { var s = S[i]; return '<div class="skb">' + stars(i) + '<dl class="d2 one"><div><dt>中国の星</dt><dd>' + s.cs + '</dd></div><div><dt>インドの星</dt><dd>' + s.is + '</dd></div><div><dt>インドでの名</dt><dd>' + s.sk + '</dd></div><div><dt>二十八宿の動物</dt><dd>' + s.an[1] + '(' + s.an[0] + '曜)</dd></div></dl></div>'; }
  function trio(i) { var s = S[i]; return '<section class="t3"><h4>いまの占いでは</h4><p class="now">' + s.now + '</p><dl class="d5">' + now5(s) + '</dl></section><section class="t1"><h4>『宿曜経』では</h4>' + book(s) + '</section><section class="t2"><h4>夜空では</h4>' + skyb(i) + '</section>'; }
  function gtag(s) { return '<span class="gt" style="--c:' + A.GC[s.g] + '">' + G[s.g][0] + '宿</span>'; }

  /* 結果 */
  function result(q, go) {
    var r = shuku(q.y, q.m, q.d), s = S[r.s], el = $('#res'), n = num(q.y, q.m, q.d), a = near(sky(jdAt(n, 0)).lon), b = near(sky(jdAt(n, 24)).lon), fix = (n >= num(1965, 9, 25) && n <= num(1965, 11, 22)) || (n >= num(1985, 1, 21) && n <= num(1985, 2, 19));
    el.innerHTML = '<div class="rc" style="--c:' + A.GL[s.g] + ';--d:' + A.GC[s.g] + '"><div class="rc-a"><svg viewBox="-78 -176 156 186" aria-hidden="true"><g class="inn on">' + A.inn(r.s) + '</g></svg><p class="en">Your Inn</p><h3 tabindex="-1">' + s.k + '宿<small>' + s.y + 'しゅく</small></h3><p class="rk">' + s.key + '</p>' + gtag(s) + '</div>' +
      '<div class="rc-b"><p class="lab l3">いまの占いでは</p><p class="big">' + s.now + '</p><dl class="d5">' + now5(s) + '</dl></div></div>' +
      (fix ? '<p class="fixn"><b>前の版とちがう宿が出ています。</b>' + (q.y === 1965 ? '1965年9月25日〜11月22日' : '1985年1月21日〜2月19日') + 'は旧暦の月名をまちがえて計算していたため、2026年12月27日に直しました。</p>' : '') +
      '<div class="rw"><section class="t1"><h4>『宿曜経』では</h4>' + book(s) + '</section><section class="t2"><h4>夜空では</h4>' + skyb(r.s) + '</section></div>' +
      '<div class="hw"><h4>どうして' + nm(r.s) + '?</h4><ol><li><span>生まれた日</span><b>' + q.y + '年' + q.m + '月' + q.d + '日</b></li><li><span>旧暦に直すと</span><b>' + (r.leap ? '閏' : '') + r.m + '月' + r.d + '日</b></li><li><span>旧暦' + r.m + '月1日の宿</span><b>' + nm(MS[r.m]) + '</b></li><li><span>' + (r.d === 1 ? 'その日なので' : 'そこから' + (r.d - 1) + 'つ進んで') + '</span><b class="hi">' + nm(r.s) + '</b></li></ol><p>天文計算では、この日の本当の月は' + (a === b ? '一日じゅう' + nm(a) + 'の星のあたりにいました。' : nm(a) + 'の星のあたりから、' + nm(b) + 'のあたりへ動きました。') + '暦の宿とずれる理由は、<a href="#sky">「本当の月」</a>で読めます。</p></div>' +
      '<div class="acts"><a class="btn" href="#ai">相性を見る</a><a class="btn btn-ghost" href="#koyomi">わたしの暦を見る</a><button type="button" class="btn btn-ghost" id="png">画像を保存</button><button type="button" class="btn btn-ghost" id="cp">宿のリンクをコピー</button></div><p class="msg ok" id="cpm" aria-live="polite"></p>';
    el.hidden = false; $('#png').onclick = function () { png(r.s); }; $('#cp').onclick = function () { copy(r.s); };
    if (go) { el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); $('h3', el).focus({ preventScroll: true }); }
  }
  function copy(i) { var u = location.origin + location.pathname + '#shuku-' + (i + 1), m = $('#cpm'); function ok() { m.textContent = nm(i) + 'のリンクをコピーしました。生まれた日は、リンクに入りません。'; } if (navigator.clipboard) navigator.clipboard.writeText(u).then(ok, function () { m.textContent = u; }); else m.textContent = u; }
  function png(i) {
    var s = S[i], w = 1080, h = 1350, cv = document.createElement('canvas'), x = cv.getContext('2d'), im = new Image(), F = '"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif', m = $('#cpm'); cv.width = w; cv.height = h;
    var st = '', k; for (k = 0; k < 46; k++) st += '<circle cx="' + (rnd(k, 1) * 1080).toFixed(0) + '" cy="' + (rnd(k, 2) * 520).toFixed(0) + '" r="' + (k % 4 ? 2.5 : 4.5) + '" fill="#FBE58F" opacity="' + (k % 3 ? .5 : .9) + '"/>';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><style>.lan,.win{fill:#FBE58F}.glow{fill:#FBE58F;opacity:.28}</style><rect width="1080" height="1350" fill="#26234A"/>' + st + '<g transform="translate(870 190) scale(2.2)">' + A.moon(15, 40) + '</g><circle cx="540" cy="2010" r="1340" fill="#3F5F5C" stroke="#2A2321" stroke-width="7"/><g transform="translate(540 676) scale(3)">' + A.inn(i) + '</g><rect x="70" y="740" width="940" height="540" rx="34" fill="#fff" stroke="#2A2321" stroke-width="7"/></svg>';
    im.onload = function () {
      x.drawImage(im, 0, 0); x.fillStyle = '#FBE58F'; x.font = '900 34px ' + F; x.fillText('宿曜占星術', 70, 110); x.fillStyle = '#fff'; x.font = '700 28px ' + F; x.fillText('わたしの月の宿', 70, 156);
      x.fillStyle = '#2A2321'; x.font = '900 92px ' + F; x.fillText(s.k + '宿', 120, 862); var ww = x.measureText(s.k + '宿').width; x.font = '700 32px ' + F; x.fillText(s.y + 'しゅく', 140 + ww, 858); x.fillStyle = '#D9432B'; x.font = '900 36px ' + F; x.fillText(s.key, 120, 926);
      x.fillStyle = '#2A2321'; x.font = '500 33px ' + F; var ln = '', y = 990, j, ch; for (j = 0; j < s.now.length; j++) { ch = s.now[j]; if (x.measureText(ln + ch).width > 830 && '、。'.indexOf(ch) < 0) { x.fillText(ln, 120, y); y += 53; ln = ''; } ln += ch; } x.fillText(ln, 120, y);
      x.fillStyle = '#6f6662'; x.font = '700 26px ' + F; x.fillText('spirit.u-aim.com/apps/sukuyo', 120, 1246);
      cv.toBlob(function (bl) { if (!bl) { m.textContent = '画像をつくれませんでした。'; return; } var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'sukuyo-' + (i + 1) + '.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); m.textContent = '画像をつくりました。'; }, 'image/png');
    };
    im.onerror = function () { m.textContent = '画像をつくれませんでした。'; };
    var go = function () { im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }; if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('900 40px "Zen Kaku Gothic New"', s.k + '宿曜占星術' + s.key), document.fonts.load('700 30px "Zen Kaku Gothic New"', s.now)]).then(go, go); else go();
  }

  /* ---------- 図鑑 ---------- */
  var ORDER = []; (function () { for (var i = 0; i < 27; i++) ORDER.push((i + 2) % 27); })(); /* 『宿曜経』と同じ昴宿から */
  $('#fil').innerHTML = '<button type="button" class="chip on" data-g="">すべて</button>' + G.map(function (g, i) { return '<button type="button" class="chip" data-g="' + i + '" style="--c:' + A.GC[i] + '"><i></i>' + g[0] + '宿</button>'; }).join('');
  $('#grid').innerHTML = ORDER.map(function (i, k) { var s = S[i]; return '<button type="button" class="zc" data-i="' + i + '" data-g="' + s.g + '" style="--c:' + A.GL[s.g] + '"><span class="ze">' + A.em(i) + '</span><span class="zn"><b>' + s.k + '宿</b><i>' + s.y + 'しゅく</i></span><span class="zk">' + s.key + '</span></button>'; }).join('') + '<a class="zmy" href="#start"><b>あなたが生まれた夜、<br>月はどの宿にいた?</b><span>生まれた日からさがす</span></a>';
  $('#fil').onclick = function (e) { var b = e.target.closest('.chip'); if (!b) return; $$('.chip', this).forEach(function (x) { x.classList.toggle('on', x === b); }); var g = b.dataset.g; $('.zmy').hidden = g !== ''; $$('.zc').forEach(function (z) { z.hidden = g !== '' && z.dataset.g !== g; }); $('#gnote').innerHTML = g === '' ? '『宿曜経』は、27の宿を性質で7つの仲間に分けています。名前をえらぶと、その仲間だけが出ます。' : '<b>' + G[g][0] + '宿(' + G[g][1] + 'しゅく)</b> ' + G[g][3] + '宿。' + G[g][4] + 'とされます。' + (g === '3' || g === '4' ? '胃宿は、上巻では急速宿、下巻では猛悪宿に入っています。ここでは上巻にそろえました。' : ''); };
  $('#grid').onclick = function (e) { if (e.target.closest('.zmy')) { e.preventDefault(); $('.yado').scrollIntoView({ behavior: 'smooth' }); setTimeout(function () { $('#yy').focus({ preventScroll: true }); }, 500); return; } var b = e.target.closest('.zc'); if (b) open(+b.dataset.i); };
  var dlg = $('#dlg'), di = 0;
  function open(i) {
    di = i; var s = S[i], h = '<div class="dh" style="--c:' + A.GL[s.g] + '"><svg viewBox="-78 -176 156 186" aria-hidden="true"><g class="inn on">' + A.inn(i) + '</g></svg><div><p class="en">' + (ORDER.indexOf(i) + 1) + ' / 27</p><h3 id="dt">' + s.k + '宿<small>' + s.y + 'しゅく</small></h3><p class="rk">' + s.key + '</p>' + gtag(s) + '</div></div><div class="db">' + trio(i);
    if (me !== null) { var r = rel(me, i); h += '<p class="dm">あなた(' + nm(me) + ')から見ると、<b style="color:' + PC[PN[r.n]] + '">「' + r.n + '」</b>' + (r.t ? 'の' + window.DIST[r.t][0] : '') + 'の宿です。</p>'; }
    $('#dlgB').innerHTML = h + '<div class="dn"><button type="button" class="chip" id="dp">← ' + nm((i + 26) % 27) + '</button><button type="button" class="chip" id="dx">' + nm((i + 1) % 27) + ' →</button></div></div>';
    $('#dp').onclick = function () { open((i + 26) % 27); }; $('#dx').onclick = function () { open((i + 1) % 27); };
    if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
  }
  $('#dlgX').onclick = function () { dlg.close(); }; dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  function hash() { var m = /^#shuku-(\d+)$/.exec(location.hash); if (m && +m[1] >= 1 && +m[1] <= 27) open(+m[1] - 1); }
  window.addEventListener('hashchange', hash);

  /* ---------- 相性 ---------- */
  var s1 = $('#s1'), s2 = $('#s2'), os = ORDER.map(function (i) { return '<option value="' + i + '">' + nm(i) + '(' + S[i].y + ')</option>'; }).join('');
  s1.innerHTML = os; s2.innerHTML = os; $('#k1').innerHTML = '<option value="">えらんでください</option>' + os;
  function side(i, who, x, flip) { return '<g transform="translate(' + x + ' 158)' + '"><g class="inn on">' + A.inn(i) + '</g></g>'; }
  function role(n) { return REL[n][1]; }
  function ai() {
    var a = +s1.value, b = +s2.value, r = rel(a, b), v = rel(b, a), t = PN[r.n], P = PAIR[t], good = '栄安成友親', col = PC[t];
    $('#aires').innerHTML = '<div class="ap" style="--c:' + col + '"><svg viewBox="0 0 620 176" role="img" aria-label="' + nm(a) + 'と' + nm(b) + '"><circle cx="310" cy="6155" r="6000" fill="#3F5F5C"/><path d="M190 120Q310 40 430 120" fill="none" stroke="#FBE58F" stroke-width="4" stroke-dasharray="2 11" stroke-linecap="round"/>' + side(a, 0, 110) + side(b, 0, 510) + '<g transform="translate(310 70) scale(.62)">' + A.moon(15, 40) + '</g></svg><div class="ap-l"><span>あなた<b>' + nm(a) + '</b></span><span>相手<b>' + nm(b) + '</b></span></div></div>' +
      '<div class="ab1"><p class="lab l3">いまの占いでは</p><h3 style="color:' + col + '">' + P[0] + '<small>' + P[1] + (r.t ? '・' + window.DIST[r.t][0] : '') + '</small></h3><p>' + P[2] + '</p>' +
      '<dl class="d5"><div><dt>あなたから見て、相手は「' + r.n + '」</dt><dd>' + role(r.n) + '</dd></div>' + (r.n !== v.n ? '<div><dt>相手から見て、あなたは「' + v.n + '」</dt><dd>' + role(v.n) + '</dd></div>' : '') + (r.t ? '<div><dt>' + window.DIST[r.t][0] + '</dt><dd>' + window.DIST[r.t][1] + 'とされます。</dd></div>' : '') + '<div><dt>気をつけること</dt><dd>' + P[3] + '</dd></div><div><dt>なかよくなるひとこと</dt><dd>' + P[4] + '</dd></div></dl></div>' +
      '<div class="ab2"><p class="lab l1">『宿曜経』では</p><p>『宿曜経』は、相手が自分の「栄・安・成・友・親」なら付きあうのによく、ほかはひかえるように、とします。</p><ul><li class="' + (good.indexOf(r.n) >= 0 ? 'g' : '') + '"><span>相手は「' + r.n + '」</span><b>' + (good.indexOf(r.n) >= 0 ? 'よい' : 'ひかえる') + '</b></li><li class="' + (good.indexOf(v.n) >= 0 ? 'g' : '') + '"><span>あなたは「' + v.n + '」</span><b>' + (good.indexOf(v.n) >= 0 ? 'よい' : 'ひかえる') + '</b></li></ul>' + (t === '安壊' ? '<p class="small">いまは警戒される安壊も、『宿曜経』では「安」の相手はよいほうに入ります。</p>' : t === '業胎' || t === '命' ? '<p class="small">いまは「深い縁」とされるこの間がらも、『宿曜経』ではすすめられていません。昔といまで、読みかたが変わったところです。</p>' : '') + '</div>';
  }
  s1.onchange = function () { ai(); ring(); }; s2.onchange = function () { ai(); ring(); };
  $('#d2').onchange = function () { var p = this.value.split('-'); if (p.length === 3) { var r = valid(+p[0], +p[1], +p[2]) && shuku(+p[0], +p[1], +p[2]); if (r) { s2.value = r.s; ai(); ring(); } } };
  /* 27宿の円 */
  function ring() {
    var a = +s1.value, b = +s2.value, o = '', i, q, x, y, r, t; for (i = 0; i < 3; i++) { q = (i * 9 - .5) * 2 * Math.PI / 27 - Math.PI / 2; o += '<path d="M' + (260 + 92 * Math.cos(q)).toFixed(1) + ' ' + (260 + 92 * Math.sin(q)).toFixed(1) + 'L' + (260 + 250 * Math.cos(q)).toFixed(1) + ' ' + (260 + 250 * Math.sin(q)).toFixed(1) + '" stroke="#2A2321" stroke-width="2.500" stroke-dasharray="3 7" stroke-linecap="round"/>'; }
    var c = '<circle cx="260" cy="260" r="250" fill="#F6F3EE"/><circle cx="260" cy="260" r="92" fill="#fff" stroke="#2A2321" stroke-width="3"/>' + o;
    for (i = 0; i < 27; i++) { t = (a + i) % 27; q = i * 2 * Math.PI / 27 - Math.PI / 2; x = 260 + 208 * Math.cos(q); y = 260 + 208 * Math.sin(q); r = rel(a, t); c += '<text x="' + (260 + 153 * Math.cos(q)).toFixed(1) + '" y="' + (265.5 + 153 * Math.sin(q)).toFixed(1) + '" text-anchor="middle" font-size="16" font-weight="900" fill="' + PC[PN[r.n]] + '">' + r.n + '</text>' + (r.t ? '<text x="' + (260 + 118 * Math.cos(q)).toFixed(1) + '" y="' + (264 + 118 * Math.sin(q)).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#6f6662">' + r.t + '</text>' : '') + '<g class="nd" data-i="' + t + '" tabindex="0" role="button" aria-label="' + nm(t) + '・' + r.n + '"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (t === b ? 24 : 20) + '" fill="' + (i === 0 ? '#2A2321' : A.GL[S[t].g]) + '" stroke="#2A2321" stroke-width="' + (t === b ? 5 : 2.5) + '"/><text x="' + x.toFixed(1) + '" y="' + (y + 7).toFixed(1) + '" text-anchor="middle" font-size="19" font-weight="900" fill="' + (i === 0 ? '#fff' : '#2A2321') + '">' + S[t].k + '</text></g>'; }
    $('#ring').innerHTML = c + '<text x="260" y="262" text-anchor="middle" font-size="42" font-weight="900" fill="#2A2321">' + S[a].k + '</text><text x="260" y="290" text-anchor="middle" font-size="14" font-weight="900" fill="#6f6662">から見た27宿</text>';
  }
  function pick(e) { var g = e.target.closest('.nd'); if (!g || (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return; if (e.type === 'keydown') e.preventDefault(); s2.value = g.dataset.i; ai(); ring(); if (e.type === 'keydown') { var n = $('#ring .nd[data-i="' + s2.value + '"]'); if (n) n.focus(); } }
  $('#ring').addEventListener('click', pick); $('#ring').addEventListener('keydown', pick);

  /* みんなの宿 */
  var pm = $('#pm'), pd = $('#pd'), py = $('#py'); pm.innerHTML = opt(1, 12, ''); days(py, pm, pd); pm.onchange = py.oninput = function () { days(py, pm, pd); };
  $('#pform').onsubmit = function (e) { e.preventDefault(); var er = $('#perr'), q; if (people.length >= 8) { er.textContent = '8人まで入れられます。'; return; } q = read(py.value, pm.value, pd.value, er); if (!q) return; q.n = ($('#pn').value.trim() || 'なまえなし').slice(0, 8); people.push(q); keep(); $('#pn').value = ''; folk(); };
  function folk() {
    var el = $('#folk'), all = (saved ? [{ n: 'わたし', s: shuku(+saved.y, +saved.m, +saved.d).s, me: 1 }] : []).concat(people.map(function (p, i) { return { n: p.n, s: shuku(+p.y, +p.m, +p.d).s, i: i }; }));
    if (!people.length) { el.innerHTML = '<p class="small">家族や友だちを入れると、おたがいの関係が一覧になります。この端末のなかだけに保存されます。</p>'; return; }
    el.innerHTML = '<div class="tw"><table><thead><tr><th scope="col">見る人＼相手</th>' + all.map(function (p) { return '<th scope="col">' + esc(p.n) + '<small>' + nm(p.s) + '</small></th>'; }).join('') + '</tr></thead><tbody>' + all.map(function (a) { return '<tr><th scope="row">' + esc(a.n) + '<small>' + nm(a.s) + '</small>' + (a.me ? '' : '<button type="button" class="del" data-i="' + a.i + '" aria-label="' + esc(a.n) + 'を消す">消す</button>') + '</th>' + all.map(function (b) { if (a === b) return '<td class="x">・</td>'; var r = rel(a.s, b.s); return '<td><button type="button" class="rb" data-a="' + a.s + '" data-b="' + b.s + '" style="--c:' + PC[PN[r.n]] + '"><b>' + r.n + '</b><small>' + (r.t ? r.t : '') + '</small></button></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div><p class="small">左の人から見て、上の人が何にあたるかをあらわします。「近・中・遠」は距離。ます目を押すと、上でくわしく読めます。</p>';
  }
  $('#folk').onclick = function (e) { var d = e.target.closest('.del'), b = e.target.closest('.rb'); if (d) { people.splice(+d.dataset.i, 1); keep(); folk(); } if (b) { s1.value = b.dataset.a; s2.value = b.dataset.b; ai(); ring(); $('#ai').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); } };

  /* ---------- 宿の暦 ---------- */
  var q0 = ymd(NOW), cy = q0.y, cm = q0.m, sel = NOW, k1 = $('#k1');
  k1.onchange = function () { cal(); };
  function cal() {
    var a = k1.value === '' ? null : +k1.value, n0 = num(cy, cm, 1), w0 = ymd(n0).w, len = new Date(Date.UTC(cy, cm, 0)).getUTCDate(), h = '', i, r, x, t, f = at(n0), z = at(n0 + len - 1);
    $('#cT').innerHTML = '<b>' + cy + '年' + cm + '月</b><small>旧暦 ' + (f.leap ? '閏' : '') + f.m + '月' + f.d + '日〜' + (z.leap ? '閏' : '') + z.m + '月' + z.d + '日</small>';
    for (i = 0; i < 7; i++) h += '<span class="wd' + (i === 0 ? ' su' : i === 6 ? ' sa' : '') + '">' + WD[i] + '</span>';
    for (i = 0; i < w0; i++) h += '<span class="nil"></span>';
    for (i = 0; i < len; i++) { r = at(n0 + i); x = a === null ? null : rel(a, r.s).n; t = special((w0 + i) % 7, r.s); h += '<button type="button" class="cd' + (n0 + i === NOW ? ' now' : '') + (n0 + i === sel ? ' on' : '') + '" data-n="' + (n0 + i) + '"' + (x ? ' style="--c:' + PC[PN[x]] + '"' : '') + ' aria-label="' + cm + '月' + (i + 1) + '日 ' + nm(r.s) + (x ? ' ' + x : '') + (t ? ' ' + t[0] : '') + '"><i>' + (i + 1) + '</i><b>' + S[r.s].k + '</b>' + (x ? '<em class="v' + REL[x][3] + '">' + x + '</em>' : '') + (t ? '<u style="background:' + t[4] + '"></u>' : '') + '</button>'; }
    $('#cG').innerHTML = h; $('#cP').disabled = cy === 1900 && cm === 1; $('#cN').disabled = cy === 2032 && cm === 12; dayInfo();
  }
  function dayInfo() {
    var r = at(sel), q = ymd(sel), s = S[r.s], a = k1.value === '' ? null : +k1.value, x = a === null ? null : rel(a, r.s).n, t = special(q.w, r.s);
    $('#cD').innerHTML = '<div class="ch"><svg viewBox="-46 -46 92 92" aria-hidden="true">' + A.moon(r.d, 40) + '</svg><div><p>' + q.y + '年' + q.m + '月' + q.d + '日(' + WD[q.w] + ')・' + lun(r) + '</p><h3>' + nm(r.s) + 'の日<small>' + s.y + 'しゅく</small></h3></div></div>' + (t ? '<p class="spd" style="--c:' + t[4] + '"><b>' + t[0] + '</b>(' + t[1] + ') ' + t[3] + '</p>' : '') + '<dl class="d5">' + (x ? '<div><dt style="color:' + PC[PN[x]] + '">' + nm(a) + 'の人には「' + x + '」の日</dt><dd>' + REL[x][2] + '</dd></div>' : '<div><dt>あなたにとって、どんな日?</dt><dd>上であなたの宿をえらぶと、「栄」「安」などの日がわかります。</dd></div>') + '<div><dt>' + nm(r.s) + 'の日に、よいこと</dt><dd>' + s.day + '</dd></div><div><dt>この日に衣を裁つと</dt><dd>「' + s.cl[0] + '」とされます。' + (s.cl[1] ? '新しい服をおろす日に、どうぞ。' : '') + '</dd></div></dl><button type="button" class="linkbtn" id="cO">' + nm(r.s) + 'をくわしく見る</button>';
    $('#cO').onclick = function () { open(r.s); };
  }
  function mv(v) { cm += v; if (cm < 1) { cm = 12; cy--; } if (cm > 12) { cm = 1; cy++; } var n = num(cy, cm, 1), t = ymd(NOW); sel = t.y === cy && t.m === cm ? NOW : n; cal(); }
  $('#cP').onclick = function () { mv(-1); }; $('#cN').onclick = function () { mv(1); }; $('#cT0').onclick = function () { var t = ymd(NOW); cy = t.y; cm = t.m; sel = NOW; cal(); };
  $('#cG').onclick = function (e) { var b = e.target.closest('.cd'); if (!b) return; sel = +b.dataset.n; $$('.cd', this).forEach(function (x) { x.classList.toggle('on', x === b); }); dayInfo(); };

  /* ---------- 本当の月 ---------- */
  var SX = 9, SW = 360 * SX, SH = 560; function px(l) { return ((390 - l) % 360 + 360) % 360 * SX; } function pyy(b) { return 258 - b * 6.6; }
  (function () {
    var o = '', i, k; for (i = 0; i < 150; i++) o += '<circle cx="' + (rnd(i, 3) * SW).toFixed(0) + '" cy="' + (rnd(i, 4) * SH).toFixed(0) + '" r="' + (i % 5 ? 1.300 : 2.200) + '" fill="#8D86C4" opacity=".6"/>';
    o += '<path d="M0 258H' + SW + '" stroke="#E07A5A" stroke-width="2" stroke-dasharray="10 8"/><text x="14" y="248" class="sl">太陽の通り道(黄道)</text>';
    for (i = 0; i < 27; i++) { o += '<g class="sg" data-i="' + i + '">'; var X = [], seen = {}; SKY[i].forEach(function (s) { var pr = null, d = ''; s.forEach(function (q) { var x = px(q[0]), y = pyy(q[1]); X.push([x, y]); d += (pr === null || Math.abs(pr - x) > 900 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1); pr = x; }); o += '<path d="' + d + '" fill="none" stroke="#A9A3D6" stroke-width="2.200"/>'; });
      X.forEach(function (q) { var id = q.join(); if (seen[id]) return; seen[id] = 1; o += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="4.200" fill="#FBE58F"/>'; });
      var x0 = 0, yb = 0, wrap = X.some(function (q) { return q[0] < 700; }) && X.some(function (q) { return q[0] > SW - 700; }); X.forEach(function (q) { x0 += (wrap && q[0] > SW - 700 ? q[0] - SW : q[0]) / X.length; yb = Math.max(yb, q[1]); }); if (i === 4) x0 -= 34; if (i === 5) x0 += 10; x0 = Math.max(24, x0); o += '<text x="' + x0.toFixed(0) + '" y="' + (yb + 36).toFixed(0) + '" class="sn" text-anchor="middle">' + S[i].k + '</text></g>'; }
    $('#skyS').innerHTML = o + '<g id="skM"></g>';
  })();
  var sd = NOW;
  function skyShow(n, c) {
    sd = n; var p = sky(jdAt(n, 21)), r = at(n), i = near(p.lon), q = ymd(n), d = ((r.s - i + 13) % 27 + 27) % 27 - 13, x = px(p.lon), y = pyy(p.lat), sx = px(p.sun);
    $('#skM').innerHTML = '<g transform="translate(' + sx.toFixed(0) + ' 258)"><circle r="17" fill="#E87950" stroke="#2A2321" stroke-width="3"/><text y="-26" class="sl" text-anchor="middle">太陽</text></g><g transform="translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ')"><circle r="34" fill="#FBE58F" opacity=".2"/><g transform="scale(.6)">' + A.moon(r.d, 40) + '</g><text y="-40" class="sl hi" text-anchor="middle">本当の月</text></g>';
    $$('.sg').forEach(function (g) { g.classList.toggle('cal', +g.dataset.i === r.s); g.classList.toggle('real', +g.dataset.i === i); });
    $('#skT').innerHTML = '<p>' + q.y + '年' + q.m + '月' + q.d + '日、日本時間の21時</p><div><span class="k1">暦の宿<b>' + nm(r.s) + '</b></span><span class="k2">本当の月は<b>' + nm(i) + '</b>のあたり</span></div><p>' + (d === 0 ? 'この日は、暦と空がぴったり合っています。めずらしい日です。' : '暦の宿は、本当の月より' + Math.abs(d) + 'つ' + (d > 0 ? '先を行っています。' : '後ろにいます。')) + '</p>';
    $('#skD').value = q.y + '-' + pad(q.m) + '-' + pad(q.d); if (c) {
      /* 月と暦の宿がいっしょに入るなら、そのあいだを真ん中に */
      var b = $('#skB'), z = ($('#skyS').getBoundingClientRect().width || SW) / SW, xs = +$('.sg.cal text').getAttribute('x'), gap = Math.abs(xs - x) * z, mid = gap < b.clientWidth - 90 ? (x + xs) / 2 : x;
      b.scrollLeft = mid * z - b.clientWidth / 2;
    }
  }
  var skW = 0; addEventListener('resize', function () { var w = $('#skB').clientWidth; if (w !== skW) { skW = w; skyShow(sd, true); } });
  $('#skD').onchange = function () { var p = this.value.split('-'); if (p.length === 3 && valid(+p[0], +p[1], +p[2]) && at(num(+p[0], +p[1], +p[2]))) skyShow(num(+p[0], +p[1], +p[2]), true); };
  $('#skP').onclick = function () { if (at(sd - 1)) skyShow(sd - 1, true); }; $('#skN').onclick = function () { if (at(sd + 1)) skyShow(sd + 1, true); }; $('#sk0').onclick = function () { skyShow(NOW, true); };
  $('#skBd').onclick = function () { if (saved) skyShow(num(+saved.y, +saved.m, +saved.d), true); };

  /* ---------- 生まれた日がわからないとき(『宿曜経』祕密雑占品) ---------- */
  var BODY = [['頭', '昴', 160, 26], ['ひたい', '畢', 160, 50], ['まゆ', '觜', 140, 64], ['目', '参', 178, 72], ['ほお・耳', '井', 128, 86], ['歯', '柳', 160, 98], ['あご', '角', 160, 114], ['首すじ', '星', 182, 126], ['鎖骨', '亢', 142, 142], ['右の肩', '張', 104, 152], ['左の肩', '翼', 216, 152], ['胸', '氐', 160, 170], ['右の腕', '房', 86, 200], ['左の腕', '心', 234, 200], ['みぞおち', '尾', 160, 204], ['右のわき', '箕', 122, 214], ['左のわき', '斗', 198, 214], ['手', '軫', 66, 268], ['おなか', '女', 160, 242], ['下腹', '虚', 160, 268], ['腰', '危', 206, 270], ['右のもも', '室', 134, 316], ['左のもも', '壁', 186, 316], ['ひざ', '奎', 134, 366], ['すね', '婁', 186, 408], ['足', '胃', 134, 458]];
  var KI = {}; S.forEach(function (s, i) { KI[s.k] = i; });
  $('#bodyS').innerHTML = '<g fill="#F2CBA6" stroke="#2A2321" stroke-width="4" stroke-linejoin="round"><path d="M112 146C92 150 84 168 80 194L58 262C54 278 74 284 80 270L108 204ZM208 146C228 150 236 168 240 194L262 262C266 278 246 284 240 270L212 204Z"/><path d="M116 282L118 448C112 462 100 468 106 474H146L156 330H164L174 474H214C220 468 208 462 202 448L204 282Z"/><path d="M144 118V140H176V118Z"/></g><path d="M112 146C130 136 190 136 208 146L214 300H106Z" fill="#D9CDF0" stroke="#2A2321" stroke-width="4" stroke-linejoin="round"/><path d="M122 66C120 20 200 20 198 66 200 100 184 126 160 126S120 100 122 66Z" fill="#F2CBA6" stroke="#2A2321" stroke-width="4"/><path d="M120 62C114 16 150 8 162 16 180 6 208 20 200 62 196 50 184 42 160 42S124 50 120 62Z" fill="#33305A" stroke="#2A2321" stroke-width="4" stroke-linejoin="round"/>' + BODY.map(function (b, i) { return '<g class="bp" data-i="' + i + '" tabindex="0" role="button" aria-label="' + b[0] + '"><circle cx="' + b[2] + '" cy="' + b[3] + '" r="15" fill="transparent"/><circle class="bd" cx="' + b[2] + '" cy="' + b[3] + '" r="6.500"/></g>'; }).join('');
  function body(i) { var b = BODY[i], s = KI[b[1]]; $$('.bp').forEach(function (g) { g.classList.toggle('on', +g.dataset.i === i); }); $('#bodyT').innerHTML = '<div class="bt" style="--c:' + A.GL[S[s].g] + '"><span>' + A.em(s) + '</span><div><small>はじめに触れたのが「' + b[0] + '」なら</small><b>' + nm(s) + '</b><p>' + S[s].key + '</p><button type="button" class="linkbtn">くわしく見る</button></div></div>'; $('#bodyT button').onclick = function () { open(s); }; }
  function bpick(e) { var g = e.target.closest('.bp'); if (!g || (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return; if (e.type === 'keydown') e.preventDefault(); body(+g.dataset.i); }
  $('#bodyS').addEventListener('click', bpick); $('#bodyS').addEventListener('keydown', bpick); body(0);

  /* ---------- はじめの状態 ---------- */
  function sync() { if (me !== null) { s1.value = me; k1.value = me; } $('#skBd').hidden = !saved; ai(); ring(); cal(); folk(); }
  s1.value = 2; s2.value = 15; var td = today();
  if (saved) { yy.value = saved.y; mm.value = saved.m; days(yy, mm, dd); dd.value = saved.d; result(saved, false); }
  put(base.s, at(NOW).d, td[0], td[1]); sync(); skyShow(NOW, false);
  requestAnimationFrame(function () { skyShow(NOW, true); });
  /* 画面に入ったとき、まだ動かしていなければ本当の月を真ん中に */
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); skyShow(sd, true); } }); io.observe($('#skB')); }
  window.__sukuyo = { shuku: shuku, rel: rel, sky: sky, near: near, at: at, num: num, special: special, jdAt: jdAt };
  hash();
})();
