(function () {
  'use strict';
  var M = window.MC, P = window.MA, SK = window.SKY, D = M.D, H = M.H, doc = document;
  var $ = function (s, r) { return (r || doc).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || doc).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast('この端末では、保存できませんでした'); return false; } }
  var rm = matchMedia('(prefers-reduced-motion:reduce)').matches, NK = 'uaim_moon_v1', SKY_K = 'uaim_moon_set_v1', DK = 'uaim_moon_days_v1';
  var tt = 0; function toast(s) { var e = $('#toast'); e.textContent = s; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { e.classList.remove('on'); }, 3200); }
  var DIR = ['北', '北北東', '北東', '東北東', '東', '東南東', '南東', '南南東', '南', '南南西', '南西', '西南西', '西', '西北西', '北西', '北北西'];
  function dir(a) { return DIR[Math.round(a / 22.5) % 16]; }
  var CON = { Ari: 'おひつじ座', Tau: 'おうし座', Gem: 'ふたご座', Cnc: 'かに座', Leo: 'しし座', Vir: 'おとめ座', Lib: 'てんびん座', Sco: 'さそり座', Oph: 'へびつかい座', Sgr: 'いて座', Cap: 'やぎ座', Aqr: 'みずがめ座', Psc: 'うお座', Ori: 'オリオン座', Cet: 'くじら座', Aur: 'ぎょしゃ座', Sex: 'ろくぶんぎ座', Crv: 'からす座', Hya: 'うみへび座', Crt: 'コップ座', Sct: 'たて座' };
  var FN = ['ウルフムーン', 'スノームーン', 'ワームムーン', 'ピンクムーン', 'フラワームーン', 'ストロベリームーン', 'バックムーン', 'スタージョンムーン', 'コーンムーン', 'ハンターズムーン', 'ビーバームーン', 'コールドムーン'];
  var PH = { new: '新月', fq: '上弦', full: '満月', lq: '下弦' };

  /* ---------- いま・町 ---------- */
  var TW = window.MTOWN, set = get(SKY_K, {}); if (!set || typeof set !== 'object') set = {};
  function town(n) { return TW.filter(function (t) { return t[0] === n; })[0]; }
  var tw = set.here && set.t === 'いまいる場所' ? ['いまいる場所', set.here[0], set.here[1]] : town(set.t) || town('東京'), pos = function () { return [tw[1], tw[2]]; };
  function now() { return Date.now(); }
  function clampN(n) { return Math.max(M.n2(1900, 1, 1), Math.min(M.n2(2100, 12, 31), n)); }
  var today = clampN(M.dayOf(now()));
  function tonight() { var n = today; return now() < M.sunDay(n, pos()).rise.t ? n - 1 : n; }        // 夜明け前は、まだ前の日の夜
  var sel = tonight(), hr = 21, isNow = false;
  function saveSet() { put(SKY_K, set); }

  /* ---------- 夜の見えかた ---------- */
  function wait(nt) { return nt.rise ? (nt.rise.t - nt.a) / 6e4 : null; }                             // 日の入りから月の出まで(分)
  function waitWord(nt) {
    var w = wait(nt), ag = M.age(M.at(nt.n, 19));
    if (!nt.seg.length || nt.up < 25 * 6e4) return ['none', '月は太陽のそばにいて、見えません。星がいちばんよく見える夜です。'];
    if (nt.up0 && !nt.rise) return nt.set ? ['eve', ag < 2.2 ? '日が沈んだらすぐ、西の低い空をさがしてください。' : '待たなくても、日が沈むと、もう空にいます。'] : ['all', '日が沈むころには、もう空に。ひと晩じゅう見えます。'];
    var dd = M.lday(nt.n), ok = { 17: [25, 105], 18: [70, 170], 19: [105, 245], 20: [170, 330] }[dd], no = ok && (w < ok[0] || w > ok[1]) ? (w > ok[1] ? '名前より、もっと待つ季節です。' : '名前ほどは待たない季節です。') : '';
    if (no) { var q = wait0(w, nt, ag); q[1] = no + q[1]; return q; } return wait0(w, nt, ag);
  }
  function wait0(w, nt, ag) {
    if (w < 25) return ['all', '日が沈むのと、いれかわりにのぼります。'];
    if (w < 105 && M.lday(nt.n) === 16) return ['stand', 'ためらうように、前の晩よりすこしおくれて出てきます。'];
    if (w < 105) return ['stand', '立って待っているうちに、出てきます。'];
    if (w < 170) return ['sit', 'お茶でもいれて、すわって待つくらいの時間です。'];
    if (w < 245) return ['lie', '寝ころんで待つくらいの時間です。'];
    if (nt.rise.t - M.at(nt.n) < 24.2 * H) return ['late', 'お風呂に入って、寝るまえに空を見てください。'];
    return ['sleep', ag > 27.3 ? '夜明け前の東の空に、細く出ます。早起きの人の月です。' : (nt.n === tonight() ? '今夜は' : 'この夜は') + '先に寝て、早起きして会う月です。'];
  }
  function t2(t, n) { return (M.dayOf(t) > n ? '翌' : '') + M.hm(t); }
  function span(nt) {                                                                                 // 「18:28から、朝まで」
    if (!nt.seg.length || nt.up < 25 * 6e4) return 'この夜は、見えません';
    var up = nt.up0 && !nt.rise;
    if (up && !nt.set) return '日の入りから、ひと晩じゅう'; if (up) return '日の入りから、' + t2(nt.set.t, nt.n) + 'まで';
    if (nt.up0 && nt.rise) return t2(nt.set.t, nt.n) + 'まで。また' + t2(nt.rise.t, nt.n) + 'から'; return t2(nt.rise.t, nt.n) + 'から、' + (nt.set ? t2(nt.set.t, nt.n) + 'まで' : '朝まで');
  }
  function spanNow(nt) {                                                                              // 今夜: いま出ているか、もう沈んだか
    var t = now(), L = nt.seg, i; if (nt.n !== tonight() || !L.length || nt.up < 25 * 6e4 || t < nt.a || t > nt.b) return null;
    for (i = 0; i < L.length; i++) { if (t >= L[i][0] && t < L[i][1]) { var q = M.moonAt(t, pos()); return ['いま、出ています。' + (L[i][1] === nt.b ? '朝まで' : M.hm(L[i][1]) + 'まで'), dir(q.az) + 'の空、高さは' + Math.max(1, Math.round(q.alt)) + '度です。']; } if (t < L[i][0]) return M.dayOf(t) > nt.n ? [M.hm(L[i][0]) + 'から、' + (L[i][1] === nt.b ? '朝まで' : M.hm(L[i][1]) + 'まで'), 'まだ、出ていません。'] : null; }
    return ['もう沈みました', '沈んだのは、' + M.hm(L[L.length - 1][1]) + 'です。'];
  }
  function dayMoon() { var t = now(), p = pos(); if (M.sunAt(t, p).alt < 3) return ''; var q = M.moonAt(t, p), el = 180 - M.light(t).i; return q.alt > 8 && el > 35 ? 'いま、昼の空にも白い月がいます(' + dir(q.az) + '、高さ' + Math.round(q.alt) + '度)。' : ''; }
  function shortSpan(nt) { if (!nt.seg.length || nt.up < 25 * 6e4) return '−'; var y = function (t) { return (M.dayOf(t) > nt.n ? '<em>翌</em>' : '') + M.hm(t); }; if (nt.up0 && !nt.rise) return nt.set ? '<u>〜</u>' + y(nt.set.t) + '<s>まで</s>' : 'ひと晩'; return y(nt.rise.t) + '<u>〜</u><s>から</s>'; }
  function events(n) {                                                                                // その日の特別なこと
    var o = [], p = M.phaseOn(n), l = M.lmonth(n), q = M.ymd(n);
    if (p) o.push({ k: p.k, t: PH[p.k] + '(' + q.d + '日 ' + M.hm(p.t) + ')', s: PH[p.k] });
    if (l && !l.leap) { if (l.m === 8 && l.d === 15) o.push({ k: 'mei', t: '中秋の名月', s: '名月' }); if (l.m === 9 && l.d === 13) o.push({ k: 'mei', t: '十三夜(後の月)', s: '後の月' }); if (l.m === 10 && l.d === 10) o.push({ k: 'mei', t: '十日夜(とおかんや)', s: '十日夜' }); }
    (q.m === 12 && q.d === 31 ? ecl(q.y).concat(ecl(q.y + 1)) : ecl(q.y)).forEach(function (e) { if (M.nightOf(e.t) === n && e.kind !== 'penumbral') { var v = eclVis(e); o.push({ k: 'ecl', t: (e.kind === 'total' ? '皆既月食' : '部分月食') + '(' + v.w + ')', s: '月食', e: e, v: v }); } });
    if (p && p.k === 'full') { var f = fulls(q.y).filter(function (x) { return x.n === n; })[0]; if (f && f.near) o.push({ k: 'near', t: q.y + '年で、いちばん近くて大きい満月', s: '最大' }); if (f && f.far) o.push({ k: 'far', t: q.y + '年で、いちばん遠くて小さい満月', s: '最小' }); }
    sols(q.y).forEach(function (x) { if (M.dayOf(x.k.t) === n) o.push({ k: 'sol', t: SKN[x.kind] + '(' + M.hm(x.a.t) + '〜' + M.hm(x.b.t) + ')', s: '日食', so: x }); });
    return o;
  }
  var SKN = { total: '皆既日食', annular: '金環日食', partial: '部分日食' }; function sols(y) { var k = 's' + y + tw.join(); return cc[k] || (cc[k] = y > 2099 ? [] : M.solars(pos(), y, y + 1)); }
  var cc = {}; function ecl(y) { return cc['e' + y] || (cc['e' + y] = M.eclipses(y)); } function fulls(y) { return cc['f' + y] || (cc['f' + y] = M.fulls(y)); }
  function solW(x) { return x.kind === 'total' ? '太陽がすっかりかくれる' : x.kind === 'annular' ? '太陽が輪になる' : '太陽の面積の約' + Math.max(1, Math.round(x.ob * 100)) + '%がかくれる'; }
  function eclVis(e) {                                                                                // この町で、欠けた月が見えるか
    var a = e.t - e.sp, b = e.t + e.sp, st = 6 * 6e4, up = 0, tot = 0, fr = null, to = null, p = pos();
    for (var t = a; t <= b; t += st) if (M.moonAt(t, p).alt > -M.REF) { up++; if (fr == null) fr = t; to = t; if (e.kind === 'total' && Math.abs(t - e.t) <= e.st) tot++; }
    if (!up) return { w: '日本で見えない'.replace('日本', tw[0] === 'いまいる場所' ? 'ここ' : tw[0]), up: 0 };
    return { w: fr > a + st ? (e.kind === 'total' && !tot ? '皆既が終わってからのぼる' : '欠けたままのぼる') : to < b - st ? (e.kind === 'total' && !tot ? '皆既になる前に沈む' : '欠けたまま沈む') : M.moonAt(b, p).alt < 3 ? '終わりは西の地平線すれすれ' : 'はじめから終わりまで見える', up: up, fr: fr, to: to, a: a, b: b };
  }

  /* ---------- 冒頭の空 ---------- */
  var sky = new SK.Sky($('#skc')), hz = $('#hz'), rg = $('#hour'), ghosts = null, timer = 0, lastPo = '', auto = true;
  for (var i = 0; i < TW.length; i++) $('#town').add(new Option(TW[i][0], TW[i][0]));
  if (set.here) $('#town').add(new Option('いまいる場所', 'いまいる場所')); $('#town').add(new Option('現在地をつかう…', '*')); $('#town').value = tw[0];
  function ms() { return M.at(sel, hr); }
  function goodHour(n) {                                                                              // その夜、月が見やすい時刻
    var nt = M.night(n, pos()), t; if (!nt.seg.length || nt.up < 25 * 6e4) return 20;
    if (nt.up0 && !nt.rise) t = nt.set ? Math.min(nt.a + 45 * 6e4, (nt.a + nt.set.t) / 2) : M.at(n, 21); else t = nt.rise.t + 50 * 6e4;
    return Math.max(16, Math.min(32, Math.round(M.hOf(t, n) * 6) / 6));
  }
  function poseOf(nt) {
    var t = ms(), h = hr, m = sky.last; if (m.app > -.6 && (m.nt > .15 || m.app > 4) && m.frac > .012 && nt.seg.length) return h > 30.5 ? 'stand' : 'look';
    if (nt.rise && nt.rise.t > t) { var w = wait(nt), left = (nt.rise.t - t) / H; if (h > 22.4 && left > 1.2) return 'sleep'; if (w < 105) return 'stand'; if (w < 170) return 'sit'; if (w < 245) return left < 3 ? 'lie' : 'sit'; return h > 21.5 ? 'sleep' : 'read'; }
    return h > 22.4 && h < 30 ? 'sleep' : 'read';
  }
  var PW = { stand: '立って待つ人', sit: 'すわって待つ人', look: '縁側で月を見る人', lie: '寝ころんで待つ人', sleep: '先に寝てしまった人', read: '月を待たずに本を読む人' };
  function drawSky() {
    hr = Math.round(hr * 60) / 60;
    var nt = M.night(sel, pos()); sky.draw({ n: sel, ms: ms(), p: pos(), ghosts: ghosts }); var L = sky.last, po = ghosts ? 'look' : poseOf(nt);
    if (po !== lastPo) { hz.innerHTML = SK.house(po); lastPo = po; } hz.style.setProperty('--b', (1 - .42 * L.nt).toFixed(3)); hz.style.setProperty('--l', po === 'sleep' ? .06 : Math.min(1, L.nt * 1.3).toFixed(3));
    var h = Math.floor(hr % 24), mi = Math.round((hr % 1) * 60); if (mi === 60) { mi = 0; h = (h + 1) % 24; } var hs = h + ':' + ('0' + mi).slice(-2), day = hr >= 24 ? sel + 1 : sel;
    $('#hs').textContent = hs; var nowIt = !ghosts && Math.abs(ms() - now()) < 7 * 6e4; $('#hk').textContent = nowIt ? 'いまの空' : auto && !ghosts ? (nt.seg.length && nt.up >= 25 * 6e4 ? (sel === tonight() ? '今夜の見ごろ' : 'この夜の見ごろ') : '星がよく見える夜') : M.md(day) + 'の空'; $('#tnow').hidden = !!ghosts || nowIt || now() < M.at(tonight(), 16) || now() > M.at(tonight(), 32); rg.value = hr; rg.setAttribute('aria-valuetext', M.md(day) + ' ' + hs);
    var tl = function (i, s) { var t = M.nextPhase(i, now()), d = M.dayOf(t) - today; return '<span>' + s + ' ' + M.md(M.dayOf(t)) + ' ' + M.hm(t) + '</span>'; }; $('#pl').innerHTML = '<b>' + M.name(sel).n + '</b><span class="pls">' + (spanNow(nt) || [span(nt)])[0] + '</span><i>' + (M.nextPhase(0, now()) < M.nextPhase(2, now()) ? tl(0, 'つぎの新月') + tl(2, 'つぎの満月') : tl(2, 'つぎの満月') + tl(0, 'つぎの新月')) + '</i>'; $('#hw').innerHTML = ghosts ? '毎晩' + hs + 'の月のうち、空に出ているもの。数字は旧暦の日' : L.app > 80 ? '<b>ほぼ真上</b> 高さ' + Math.round(L.app) + '度' : L.app > -.3 ? '<b>' + dir(L.az) + 'の空</b> 高さ' + Math.max(0, Math.round(L.app)) + '度' : '月は、' + (nt.rise && nt.rise.t > ms() ? 'まだ出ていません' : nt.seg.length && nt.up >= 25 * 6e4 ? 'もう沈みました' : '見えません');
    $('#skc').setAttribute('aria-label', M.md(day, 1) + ' ' + hs + '、' + tw[0] + 'の空。' + (L.app > -.3 ? '月は' + dir(L.az) + '、高さ' + Math.max(0, Math.round(L.app)) + '度。' : '月は地平線の下。') + PW[po] + 'がいます。');
    lens(); $('#skd').textContent = M.md(sel, 1) + 'の夜'; $('#tn').hidden = sel === tonight();
  }
  function lens() { var L = sky.last, e = $('#lens'), z = e.clientWidth || 200, c = P.moonEl(z, L.ph, L.app > -3 ? L.north : 0, { dark: '#24305C', shade: .95, um: L.um, thin: 1 }); e.innerHTML = ''; e.appendChild(c); }
  function stop() { cancelAnimationFrame(timer); clearTimeout(timer); timer = 0; $('#play').setAttribute('aria-pressed', 'false'); $('#play').textContent = rm ? '▶ 1時間すすめる' : innerWidth < 641 ? '▶ 早送り' : '▶ ひと晩を早送り'; }
  $('#play').onclick = function () {
    if (timer) { stop(); return; } auto = false; ghosts = null; gbtn(); if (rm) { hr = hr >= 31.9 ? 16 : Math.min(32, Math.floor(hr + 1.001)); drawSky(); return; } var nt = M.night(sel, pos()), a = 16.5, b = 31.5; if (nt.seg.length) { a = Math.max(16, M.hOf(nt.seg[0][0], sel) - .6); b = Math.min(32, M.hOf(nt.seg[nt.seg.length - 1][1], sel) + .4); }
    this.setAttribute('aria-pressed', 'true'); this.textContent = '■ とめる'; var t0 = 0, dur = Math.max(4, (b - a) * .85) * 1000; (function st(t) { if (!t0) t0 = t || performance.now(); var k = Math.min(1, ((t || t0) - t0) / dur); hr = a + (b - a) * k; drawSky(); if (k < 1) timer = requestAnimationFrame(st); else stop(); })();
  };
  function gbtn() { $('#gho').setAttribute('aria-pressed', ghosts ? 'true' : 'false'); $('#gho').textContent = ghosts ? 'もとの空にもどす' : innerWidth < 641 ? 'ひと月ならべる' : '同じ時刻の月を、ひと月ならべる'; }
  function mkGhosts(k) { var s = M.dayOf(M.lunation(M.lunOfDay(sel))[0]), o = [], h = Math.max(17.5, Math.min(29, hr)), e = M.dayOf(M.lunation(M.lunOfDay(sel) + 1)[0]) - s; hr = h; for (var j = 0; j < Math.min(k, e); j++) { var q = M.pose(M.at(s + j, h), pos()); o.push([q.az, M.app(q.alt), q.ph, q.north, String(j + 1)]); } return o; }
  $('#gho').onclick = function () {
    var on = !ghosts; stop(); if (!on) { ghosts = null; gbtn(); hr = goodHour(sel); drawSky(); return; }
    var k = 1; if (hr < 18 || hr > 29) hr = 19; if (rm) k = 31; ghosts = mkGhosts(k); gbtn(); drawSky(); if ($('#sky').getBoundingClientRect().top < -80) to($('#sky')); if (!rm) (function st() { k++; if (!ghosts || k > 31) { timer = 0; return; } ghosts = mkGhosts(k); drawSky(); timer = setTimeout(st, 90); })();
  };
  rg.oninput = function () { stop(); auto = false; hr = +rg.value; if (ghosts) ghosts = mkGhosts(31); drawSky(); };
  // 空をなぞって、時刻を動かす
  (function () { var c = $('#skc'), x0 = null, h0 = 0; c.addEventListener('pointerdown', function (e) { x0 = e.clientX; h0 = hr; auto = false; c.setPointerCapture(e.pointerId); stop(); }); c.addEventListener('pointermove', function (e) { if (x0 == null) return; hr = Math.max(16, Math.min(32, Math.round((h0 + (e.clientX - x0) / sky.xw * 16.6) * 12) / 12)); if (ghosts) ghosts = mkGhosts(31); drawSky(); }); ['pointerup', 'pointercancel'].forEach(function (k) { c.addEventListener(k, function () { x0 = null; }); }); })();
  function pick(n, keepHour) { sel = clampN(n); if (!keepHour) { ghosts = null; gbtn(); auto = true; hr = goodHour(sel); } else if (ghosts) ghosts = mkGhosts(31); stop(); drawSky(); tonightText(); detail(); mark(); }
  $('#sp').onclick = function () { pick(sel - 1, !!ghosts); syncCal(); }; $('#sn').onclick = function () { pick(sel + 1, !!ghosts); syncCal(); }; $('#tn').onclick = function () { pick(tonight()); syncCal(); }; $('#tnow').onclick = function () { pick(tonight()); auto = false; hr = Math.max(16, Math.min(32, M.hOf(now(), sel))); drawSky(); syncCal(); };
  function syncCal() { var q = M.ymd(sel); if (q.y !== cy || q.m !== cm) { cy = q.y; cm = q.m; drawCal(); } else mark(); }
  $('#town').onchange = function () {
    var v = this.value, me = this; if (v !== '*') { tw = v === 'いまいる場所' ? [v, set.here[0], set.here[1]] : town(v); set.t = v; saveSet(); retown(); return; }
    me.value = tw[0]; if (!navigator.geolocation) { toast('この端末では、現在地がつかえません'); return; } toast('現在地をさがしています');
    navigator.geolocation.getCurrentPosition(function (g) { var la = Math.round(g.coords.latitude * 100) / 100, lo = Math.round(g.coords.longitude * 100) / 100; if (Math.abs(la) > 62) { toast('緯度が高すぎて、計算できません'); return; } set.here = [la, lo]; set.t = 'いまいる場所'; if (!$$('option', me).some(function (o) { return o.value === 'いまいる場所'; })) me.add(new Option('いまいる場所', 'いまいる場所'), 0); me.value = 'いまいる場所'; tw = ['いまいる場所', la, lo]; saveSet(); retown(); toast('いまいる場所で計算しました'); }, function () { toast('現在地がわかりませんでした。町をえらんでください'); }, { timeout: 9000 });
  };
  function retown() { sky.pk = 0; pick(sel); drawCal(); names(); dayOut(); $$('.tw-n').forEach(function (e) { e.textContent = tw[0]; }); }

  /* ---------- 今夜の一文 ---------- */
  function tonightText() {
    var nt = M.night(sel, pos()), nm = M.name(sel), isT = sel === tonight(), w = waitWord(nt), v = events(sel), nn = M.nextPhase(0, now()), nf = M.nextPhase(2, now()), dn = function (t) { var d = M.dayOf(t) - today; return d === 0 ? '今日' : d === 1 ? 'あした' : 'あと' + d + '日'; };
    $('#nowK').textContent = isT ? '今夜の月' + (sel < today ? '(' + M.md(sel) + 'の夕方から、' + M.md(sel + 1) + 'の朝まで)' : '') : M.ymd(sel).y + '年' + M.md(sel, 1) + 'の夜の月';
    $('#nowT').innerHTML = '<span class="ib">' + nm.n + '</span><small>' + nm.y + '</small>'; var sn = spanNow(nt), dm = isT ? dayMoon() : ''; $('#nowS').innerHTML = '<b>' + (sn ? sn[0] : span(nt)) + '</b>' + (sn ? sn[1] : w[1]) + (dm ? '<span class="dm">' + dm + '</span>' : '');
    $('#nowV').innerHTML = v.map(function (x) { return '<span class="bd b-' + x.k + '">' + x.t + '</span>'; }).join('');
    $('#nx').innerHTML = [[nn, '新月', 0], [nf, '満月', 180]].sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return '<button type="button" class="nxb" data-go="' + M.dayOf(x[0]) + '"><i data-ph="' + x[2] + '"></i><span>つぎの' + x[1] + '<b>' + dn(x[0]) + '</b><small>' + M.md(M.dayOf(x[0]), 1) + ' ' + M.hm(x[0]) + '</small></span></button>'; }).join(''); paint($('#nx'), 44);
  }
  function paint(r, z, o) { $$('i[data-ph]', r).forEach(function (e) { if (e.firstChild) return; e.appendChild(P.moonEl(+e.dataset.z || z, +e.dataset.ph, +e.dataset.r || 0, Object.assign({ dark: '#33406F', shade: .97, um: e.dataset.ec ? (e.dataset.ec === 'total' ? { x: .3, y: .2, r: 2.7, tot: true, k: 1 } : { x: -2, y: -1.5, r: 2.66, k: .6 }) : null }, o || {}))); }); }
  doc.addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (!b) return; var n = +b.dataset.go; tab('cal'); set.v = 'm'; pick(n); var q = M.ymd(n); cy = q.y; cm = q.m; view('m'); if (b.dataset.to !== 'stay') to($('#p-cal')); });
  function to(e, f) { e.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'start' }); if (f) { e.setAttribute('tabindex', '-1'); e.focus({ preventScroll: true }); } }

  /* ---------- カレンダー ---------- */
  var cy = M.ymd(sel).y, cm = M.ymd(sel).m, vw = ['m', 'b', 'y', 'l'].indexOf(set.v) >= 0 ? set.v : 'm';
  for (i = 1900; i <= 2100; i++) $('#cy').add(new Option(i + '年', i)); for (i = 1; i <= 12; i++) $('#cm').add(new Option(i + '月', i));
  var ykeep = null; function view(v) { var t = M.ymd(tonight()); if (v === 'y' && vw !== 'y' && !ykeep && t.m === 12 && t.d > 20 && cy === t.y && cy < 2100) { ykeep = [cy, cm]; cy++; } else if (v !== 'y' && ykeep) { if (cy === ykeep[0] + 1 && v !== 'm!') { cy = ykeep[0]; cm = ykeep[1]; } ykeep = null; } if (v === 'm!') v = 'm'; vw = v; set.v = v; $$('#vw button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v ? 'true' : 'false'); }); $('#vm').hidden = v !== 'm'; $('#vb').hidden = v !== 'b'; $('#vy').hidden = v !== 'y'; $('#vl').hidden = v !== 'l'; $('#cnav').hidden = v === 'l'; $('#cm').hidden = v === 'y'; $('#cols').classList.toggle('wide', v === 'y' || v === 'l'); $('#dt').hidden = v === 'y' || v === 'l'; drawCal(); }
  $('#vw').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; view(b.dataset.v); saveSet(); };
  function step(k) { if (vw === 'y') cy += k; else { cm += k; if (cm < 1) { cm = 12; cy--; } if (cm > 12) { cm = 1; cy++; } } if (cy < 1900) { cy = 1900; cm = 1; } if (cy > 2100) { cy = 2100; cm = 12; } drawCal(); }
  $('#pv').onclick = function () { step(-1); }; $('#nm').onclick = function () { step(1); }; $('#cy').onchange = function () { cy = +this.value; drawCal(); }; $('#cm').onchange = function () { cm = +this.value; drawCal(); };
  $('#cnow').onclick = function () { var q = M.ymd(tonight()); cy = q.y; cm = q.m; pick(tonight()); drawCal(); };
  function drawCal() {
    $('#cy').value = cy; $('#cm').value = cm; var q = M.ymd(today); $('#cnow').hidden = cy === q.y && (vw === 'y' || cm === q.m) && sel === tonight(); $('#nnote').hidden = tonight() === today || vw === 'l' || vw === 'y'; $('#nnote').textContent = '0時をすぎても、朝までは前の日の夜として数えています。今日は' + M.md(today, 1) + 'です。';
    $('#pv').disabled = cy === 1900 && (vw === 'y' || cm === 1); $('#nm').disabled = cy === 2100 && (vw === 'y' || cm === 12);
    if (vw === 'm') month(); if (vw === 'b') band(); if (vw === 'y') year(); if (vw === 'l') list();
  }
  function month() {
    var a = M.n2(cy, cm, 1), nd = new Date(Date.UTC(cy, cm, 0)).getUTCDate(), w = M.ymd(a).w, h = '', p = pos();
    for (var j = 0; j < w; j++) h += '<span class="c nil"></span>';
    for (j = 0; j < nd; j++) { var n = a + j, nt = M.night(n, p), v = events(n), pr = v.filter(function (x) { return x.k === 'mei' || x.k === 'ecl' || x.k === 'sol'; })[0] || v[0], nm = M.name(n), dow = (w + j) % 7;
      h += '<button type="button" class="c' + (n === today ? ' today' : '') + (pr ? ' ev e-' + pr.k : '') + (dow === 0 ? ' su' : dow === 6 ? ' sa' : '') + '" data-n="' + n + '" tabindex="' + (n === sel || (j === 0 && (sel < a || sel >= a + nd)) ? 0 : -1) + '" aria-label="' + (j + 1) + '日 ' + nm.n + '。' + span(nt) + (v.length ? '。' + v.map(function (x) { return x.t; }).join('、') : '') + '"><span class="n">' + (j + 1) + '</span><i data-ph="' + M.phaseAt(M.at(n, 21)).toFixed(1) + '"></i><span class="t">' + (pr ? (v.some(function (x) { return x.k === 'near'; }) ? '最大<span class="sp0">満月</span>' : v.some(function (x) { return x.k === 'far'; }) ? '最小<span class="sp0">満月</span>' : pr.s) : '') + '</span><span class="r">' + shortSpan(nt) + '</span></button>'; }
    $('#mg').innerHTML = h; paint($('#mg'), innerWidth < 700 ? 34 : 50, { thin: 1 }); mark(); var mg = $('#mg'); mg.classList.remove('tight'); var tg = $$('.r', mg).some(function (e) { return e.scrollWidth > e.parentNode.clientWidth + 1; }); mg.classList.toggle('tight', tg); $('#mgc').hidden = tg; $('#mgt').hidden = !tg; look(a, nd);
  }
  function look(a, nd) {                                                                              // この月の見どころ
    var q0 = M.ymd(tonight()), cur0 = cy === q0.y && cm === q0.m; if (cur0) nd = Math.max(nd, tonight() + 32 - a); var p = pos(), o = [], n, e = a + nd, t, th = null, st = null, best = null; for (t = M.nextPhase(0, M.at(a)); M.dayOf(t) < e; t = M.nextPhase(0, t + D)) o.push([M.dayOf(t), 0, '新月', M.hm(t) + '。この前後の夜は、月あかりがなく、星がよく見えます。']);
    for (t = M.nextPhase(2, M.at(a)); M.dayOf(t) < e; t = M.nextPhase(2, t + D)) { n = M.dayOf(t); var w = M.nightOf(t), nt = M.night(w, p); o.push([n, 180, '満月', M.hm(t) + '。いちばんまるく見えるのは、' + (w === n ? 'この日の夜。' : '前の' + M.md(w) + 'の夜。')]); }
    for (n = a; n < e; n++) { var z = M.night(n, p), g = M.age(M.at(n, 18)); if (g > .9 && g < 3.4 && z.set && z.set.t - z.a > 50 * 6e4 && (th == null || n - st > 5)) { th = n; st = n; o.push([n, 24, '細い月', '日が沈んでから' + M.hm(z.set.t) + 'まで、西の低い空に。']); } events(n).forEach(function (x) { if (x.k === 'sol') o.push([n, 0, x.t, '最大は' + M.hm(x.so.k.t) + '。専用のめがねなしで、太陽を見ないでください。']); if (x.k === 'mei' || x.k === 'ecl') o.push([n, 180, x.t, x.e ? M.hm(x.e.t - x.e.sp) + 'に欠けはじめます。' : '月の見えるのは、' + span(z) + '。', x.e]); }); }
    if (cur0) o = o.filter(function (x) { return x[0] >= tonight(); }); o.sort(function (x, y) { return x[0] - y[0]; }); $('#lk').innerHTML = o.map(function (x) { return '<li><button type="button" data-n="' + x[0] + '"><i data-ph="' + x[1] + '"' + (x[4] ? ' data-ec="' + x[4].kind + '"' : '') + '></i><span><b>' + M.md(x[0], 1) + ' ' + x[2] + '</b><small>' + x[3] + '</small></span></button></li>'; }).join(''); $('#lkh').textContent = cur0 ? 'これからの、月の見どころ' : cm + '月の、月の見どころ'; paint($('#lk'), 34, { thin: 1 });
  }
  $('#lk').onclick = function (e) { var b = e.target.closest('[data-n]'); if (b) { pick(+b.dataset.n); syncCal(); if (innerWidth < 900) to($('#dt')); } };
  function mark() { $$('#mg .c[data-n],#bd .br').forEach(function (e) { var on = +e.dataset.n === sel; e.classList.toggle('sel', on); if (on) e.setAttribute('aria-current', 'date'); else e.removeAttribute('aria-current'); if (e.classList.contains('c')) e.tabIndex = on ? 0 : -1; }); if (!$('#mg .c[tabindex="0"]') && $('#mg .c[data-n]')) $('#mg .c[data-n]').tabIndex = 0; var q = M.ymd(today); $('#cnow').hidden = cy === q.y && (vw === 'y' || cm === q.m) && sel === tonight(); }
  $('#mg').onclick = function (e) { var b = e.target.closest('[data-n]'); if (!b) return; pick(+b.dataset.n); if (innerWidth < 900) { var r = $('#dt').getBoundingClientRect(); if (r.top > innerHeight - 220) to($('#dt')); } };
  $('#mg').onkeydown = function (e) { var b = e.target.closest('[data-n]'); if (!b) return; var n0 = +b.dataset.n, q0 = M.ymd(n0), mv = function (s) { var y = q0.y, m = q0.m + s; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } return M.n2(y, m, Math.min(q0.d, new Date(Date.UTC(y, m, 0)).getUTCDate())) - n0; }, k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -q0.w, End: 6 - q0.w, PageUp: mv(-1), PageDown: mv(1) }[e.key]; if (k == null) return; e.preventDefault(); var n = clampN(+b.dataset.n + k), q = M.ymd(n); if (q.y !== cy || q.m !== cm) { cy = q.y; cm = q.m; drawCal(); } pick(n); $('#mg [data-n="' + n + '"]').focus(); };
  /* 月あかりの帯 */
  function band() {
    var a = M.n2(cy, cm, 1), nd = new Date(Date.UTC(cy, cm, 0)).getUTCDate(), p = pos(), h = '', X = function (t, n) { return Math.max(0, Math.min(100, (M.hOf(t, n) - 16) / 16 * 100)); };
    for (var j = 0; j < nd; j++) { var n = a + j, nt = M.night(n, p), L = M.light(M.at(n, 21)), v = events(n), nm = M.name(n), sg = nt.seg.map(function (s) { var l = X(s[0], n), r = X(s[1], n); return '<u style="left:' + l.toFixed(2) + '%;width:' + (r - l).toFixed(2) + '%;--o:' + (.2 + .8 * Math.pow(L.frac, .8)).toFixed(2) + '"></u>'; }).join(''), a1 = X(nt.a, n), b1 = X(nt.b, n), a2 = X(nt.dusk || nt.a, n), b2 = X(nt.dawn || nt.b, n);
      h += '<button type="button" class="br' + (n === today ? ' today' : '') + '" data-n="' + n + '" aria-label="' + M.md(n) + ' ' + nm.n + '。' + span(nt) + '"><span class="bn">' + (j + 1) + '<small>' + M.WD[M.ymd(n).w] + '</small></span><i data-ph="' + M.phaseAt(M.at(n, 21)).toFixed(1) + '"></i><span class="bb" style="background:linear-gradient(90deg,var(--dy) ' + a1.toFixed(1) + '%,var(--tw) ' + a1.toFixed(1) + '%,var(--ng) ' + a2.toFixed(1) + '%,var(--ng) ' + b2.toFixed(1) + '%,var(--tw) ' + b1.toFixed(1) + '%,var(--dy) ' + b1.toFixed(1) + '%)">' + sg + '</span><span class="bt">' + (v.length ? '<b>' + v[0].s + '</b>' : nm.n.replace(/の月$/, '')) + '</span></button>'; }
    $('#bd').innerHTML = h; paint($('#bd'), 20); mark();
  }
  $('#bd').onclick = function (e) { var b = e.target.closest('[data-n]'); if (b) { pick(+b.dataset.n); if (innerWidth < 900) toast(M.md(sel, 1) + ' ' + M.name(sel).n + '。' + span(M.night(sel, pos()))); } };
  /* 一年を一枚に */
  function poster(cv, w, y, port, lt) {
    var K = lt ? { b: '#FFFFFF', t: '#1B2548', s: '#55607C', d: '#66738F', m: '#8896B4', f: '#D29A00', n: '#1B2548', w: '#EEF2F8' } : { b: '#17204A', t: '#FFF3C8', s: '#C6D0F0', d: '#93A1CF', m: '#2B376C', f: '#F2C64B', n: '#EEF3F7', w: '#1F2A5C' }, c = cv.getContext('2d'), F = '"Tsukimi Rounded","Zen Kaku Gothic New",sans-serif', G = '"Zen Kaku Gothic New",sans-serif', cols = port ? 12 : 31, rows = port ? 31 : 12, mg = w * (port ? .03 : .035), lh = port ? w * .085 : w * .05, x0 = mg + (port ? w * .055 : w * .04), top = w * (port ? .2 : .095), cw = (w - x0 - mg) / cols, ch = port ? cw * .98 : cw * 1.42, hh = top + lh * .6 + ch * rows + mg * (port ? 1.8 : 1.3); cv.width = w; cv.height = Math.round(hh);
    c.fillStyle = K.b; c.fillRect(0, 0, w, hh); c.fillStyle = K.t; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.font = '700 ' + w * (port ? .075 : .038) + 'px ' + F; c.fillText(y + '年の月', mg, top * (port ? .52 : .62)); c.font = '700 ' + w * (port ? .026 : .0115) + 'px ' + G; c.fillStyle = K.s; c.fillText('月の形は、日本時間の夜9時。金の輪は満月、' + (lt ? '紺の輪は新月' : '白い輪は新月') + '。帯は日曜。', port ? mg : w * .27, top * (port ? .76 : .6)); if (!port) { c.textAlign = 'right'; c.fillText('spirit.u-aim.com/apps/moon/', w - mg, top * .6); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (var r = 0; r < rows; r++) for (var k = 0; k < cols; k++) { var m = port ? k + 1 : r + 1, d = port ? r + 1 : k + 1, x = x0 + cw * (k + .5), yy = top + lh * .6 + ch * (r + .5);
      if ((port ? r : k) === 0) { c.fillStyle = K.t; c.font = '700 ' + w * (port ? .026 : .0135) + 'px ' + F; c.fillText(m + '月', port ? x : mg + w * .012, port ? top + lh * .22 : yy); } if ((port ? k : r) === 0) { c.fillStyle = K.d; c.font = '700 ' + w * (port ? .02 : .0095) + 'px ' + G; c.fillText(d, port ? mg + w * .016 : x, port ? yy : top + lh * .28); }
      var n = M.n2(y, m, d); if (M.ymd(n).m !== m) continue; if (M.ymd(n).w === 0) { c.fillStyle = K.w; c.fillRect(x - cw * .49, yy - ch * .49, cw * .98, ch * .98); } var pn = M.phaseOn(n), rr = cw * (port ? .31 : .37), my = port ? yy - ch * .07 : yy - ch * .07; P.moon(c, x, my, rr, M.phaseAt(M.at(n, 21)), 0, { dark: K.m, shade: lt ? 1 : .97 });
      if (lt) { c.strokeStyle = '#5A6886'; c.lineWidth = w * .0006; c.beginPath(); c.arc(x, my, rr, 0, 7); c.stroke(); }
      if (pn && (pn.k === 'full' || pn.k === 'new')) { c.strokeStyle = pn.k === 'full' ? K.f : K.n; c.lineWidth = Math.max(1, w * (port ? .0036 : .0017)); c.beginPath(); c.arc(x, my, rr + c.lineWidth * 1.6, 0, 7); c.stroke(); c.fillStyle = pn.k === 'full' ? (lt ? '#8A6400' : '#FFD968') : K.n; c.font = '700 ' + w * (port ? .0165 : .0107) + 'px ' + G; c.fillText(M.hm(pn.t), x, yy + ch * (port ? .4 : .41)); } }
    if (port) { c.fillStyle = K.s; c.textAlign = 'right'; c.font = '700 ' + w * .022 + 'px ' + G; c.fillText('spirit.u-aim.com/apps/moon/', w - mg, hh - mg * .8); }
  }
  var yq = null; function year() { var b = $('#yc'), w = $('#vy').clientWidth || 1000, port = w < 760, d = Math.min(2, window.devicePixelRatio || 1); b.hidden = port; $('#yqw').hidden = !port; $('#ym').hidden = port; if (port) quarter(); else poster(b, Math.round(w * d), cy, false); b.style.width = '100%'; b.setAttribute('aria-label', cy + '年の、毎日の月の形の一覧。満月は' + fulls(cy).map(function (f) { return M.md(f.n); }).join('、')); $('#ym').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (m) { return '<button type="button" data-m="' + m + '">' + m + '月</button>'; }).join(''); var f = fulls(cy); $('#yt').innerHTML = '<b>' + cy + '年</b>は、満月が' + f.length + '回、新月が' + M.news(cy).length + '回。いちばん大きい満月は' + M.md(f.filter(function (x) { return x.near; })[0].n) + '、いちばん小さい満月は' + M.md(f.filter(function (x) { return x.far; })[0].n) + 'です。'; $('#ynx').textContent = (cy + 1) + '年を見る'; $('#ynx').hidden = cy > 2099; }
  function quarter() {                                                                                // スマホ: 3か月ずつ
    var t = M.ymd(tonight()), h = ''; if (yq == null) yq = cy === t.y ? Math.floor((t.m - 1) / 3) : 0; $$('#yqs button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.q === yq ? 'true' : 'false'); });
    for (var m = yq * 3 + 1; m <= yq * 3 + 3; m++) { h += '<div><b class="yqm">' + m + '月</b>'; for (var d = 1; d <= new Date(Date.UTC(cy, m, 0)).getUTCDate(); d++) { var n = M.n2(cy, m, d), p = M.phaseOn(n), w = M.ymd(n).w; h += '<button type="button" tabindex="-1" data-n="' + n + '" class="' + (p ? 'k-' + p.k : '') + (w === 0 ? ' su' : w === 6 ? ' sa' : '') + '"><span>' + d + '</span><i data-ph="' + M.phaseAt(M.at(n, 21)).toFixed(1) + '"></i>' + (p && (p.k === 'full' || p.k === 'new') ? '<em>' + PH[p.k] + '<br>' + M.hm(p.t) + '</em>' : '') + '</button>'; } h += '</div>'; }
    $('#yq').innerHTML = h; paint($('#yq'), 22, { thin: 1 });
  }
  $('#yqs').onclick = function (e) { var b = e.target.closest('button'); if (b) { yq = +b.dataset.q; quarter(); } };
  $('#yq').onclick = function (e) { var b = e.target.closest('[data-n]'); if (b) { var n = +b.dataset.n; cm = M.ymd(n).m; pick(n); view('m!'); to($('#dt')); } };
  $('#ysw').onclick = function () { var c = doc.createElement('canvas'); (doc.fonts ? doc.fonts.ready : Promise.resolve()).then(function () { poster(c, 3300, cy, false, true); save(c, 'tsuki-' + cy + '-print.png'); }); };
  $('#ynx').onclick = function () { step(1); to($('#cnav')); };
  $('#yc').onclick = function (e) { var b = this.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height * (this.height / this.width), port = b.width < 640, mg = port ? .03 : .035, x0 = mg + (port ? .055 : .04), top = (port ? .2 : .095) + (port ? .085 : .05) * .6, cw = (1 - x0 - mg) / (port ? 12 : 31), ch = port ? cw * .98 : cw * 1.42, k = Math.floor((x - x0) / cw), r = Math.floor((y - top) / ch), m = port ? k + 1 : r + 1, d = port ? r + 1 : k + 1; if (m < 1 || m > 12 || d < 1 || d > 31) return; var n = M.n2(cy, m, d); if (M.ymd(n).m !== m) return; cm = m; pick(n); view('m!'); to($('#p-cal')); };
  $('#ym').onclick = function (e) { var b = e.target.closest('[data-m]'); if (b) { cm = +b.dataset.m; view('m!'); to($('#p-cal')); } };
  function save(cv, name) { cv.toBlob(function (b) { var u = URL.createObjectURL(b), a = doc.createElement('a'); a.href = u; a.download = name; doc.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000); toast('画像を保存しました'); }, 'image/png'); }
  $('#ys').onclick = function () { var c = doc.createElement('canvas'); (doc.fonts ? doc.fonts.ready : Promise.resolve()).then(function () { poster(c, 3300, cy, false); save(c, 'tsuki-' + cy + '.png'); }); }; $('#ysp').onclick = function () { var c = doc.createElement('canvas'); poster(c, 1500, cy, true); save(c, 'tsuki-' + cy + '-tate.png'); };
  /* これからの予定 */
  function list() {
    var o = [], t = now() - D / 2, k = 0, h = ''; while (o.length < 14) { var a = M.nextPhase(0, t), b = M.nextPhase(2, t); t = Math.min(a, b); o.push([t, t === b]); t += D; }
    $('#nl').innerHTML = o.map(function (x) { var n = M.dayOf(x[0]), v = events(n).filter(function (e) { return e.k === 'near' || e.k === 'far' || e.k === 'ecl'; }); return '<li><button type="button" class="nlb" data-go="' + n + '"><i data-ph="' + (x[1] ? 180 : 0) + '"></i><span><b>' + M.md(n, 1) + '</b><small>' + (x[1] ? '満月 ' : '新月 ') + M.hm(x[0]) + (x[1] ? '・' + FN[M.ymd(n).m - 1] : '') + (v.length ? '<em>' + v.map(function (e) { return e.k === 'near' ? 'この年でいちばん大きい' : e.k === 'far' ? 'この年でいちばん小さい' : e.t; }).join('、') + '</em>' : '') + '</small></span></button></li>'; }).join(''); paint($('#nl'), 38);
    var y0 = M.ymd(today).y, e = []; for (k = y0; k < y0 + 9 && k <= 2100; k++) { ecl(k).forEach(function (x) { if (x.kind === 'penumbral' || x.t + x.sp < now()) return; var v = eclVis(x); if (!v.up) return; e.push('<li><button type="button" class="nlb" data-go="' + M.nightOf(x.t) + '"><i data-ph="180" data-ec="' + x.kind + '"></i><span><b>' + M.ymd(M.nightOf(x.t)).y + '年' + M.md(M.nightOf(x.t), 1) + 'の夜</b><small>' + (x.kind === 'total' ? '皆既月食' : '部分月食') + ' ' + t2(x.t - x.sp, M.nightOf(x.t)) + '〜' + t2(x.t + x.sp, M.nightOf(x.t)) + (x.kind === 'total' ? '<br>赤い時間 ' + t2(x.t - x.st, M.nightOf(x.t)) + '〜' + t2(x.t + x.st, M.nightOf(x.t)) : '') + '<em>' + v.w + '</em></small></span></button></li>'); }); }
    $('#el').innerHTML = e.join(''); paint($('#el'), 38);
    $('#sl').innerHTML = M.solars(pos(), y0, Math.min(2100, y0 + 10)).filter(function (x) { return x.b.t > now(); }).map(function (x) { var n = M.dayOf(x.k.t), w = solW(x), els = ''; if (x.kind === 'partial') { var fd = TW.filter(function (z) { return M.sepSun(x.k.t, [z[1], z[2]]); }).slice(0, 40).map(function (z) { var s = M.solars([z[1], z[2]], M.ymd(n).y, M.ymd(n).y + 1).filter(function (r) { return M.dayOf(r.k.t) === n; })[0]; return s && s.kind !== 'partial' ? [z[0], s.kind] : 0; }).filter(Boolean); if (fd.length) els = '。' + fd.slice(0, 2).map(function (z) { return z[0]; }).join('や') + 'では' + SKN[fd[0][1]]; } w += els; return '<li><button type="button" class="nlb" data-go="' + n + '"><i class="so" style="--k:' + Math.round((1 - Math.sqrt(Math.min(1, x.ob))) * 70) + '%"></i><span><b>' + M.ymd(n).y + '年' + M.md(n, 1) + '</b><small>' + SKN[x.kind] + ' ' + M.hm(x.a.t) + '〜' + M.hm(x.b.t) + '<br>最大は' + M.hm(x.k.t) + '<em>' + w + (x.b.alt < 0 ? '。欠けたまま日の入り' : x.a.alt < 0 ? '。欠けたまま日の出' : '') + '</em></small></span></button></li>'; }).join('') || '<li class="em0">この先10年は、ありません。</li>';
  }
  $('#ics').onclick = function () {
    var o = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Myon//Moon//JA', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:新月と満月'], t = now(), e = t + 400 * D, z = function (n) { return M.key(n).replace(/-/g, ''); }, st = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
    while (1) { var a = M.nextPhase(0, t), b = M.nextPhase(2, t), x = Math.min(a, b); if (x > e) break; var n = M.dayOf(x), f = x === b; o.push('BEGIN:VEVENT', 'UID:' + (f ? 'full' : 'new') + z(n) + '@spirit.u-aim.com', 'DTSTAMP:' + st, 'DTSTART;VALUE=DATE:' + z(n), 'DTEND;VALUE=DATE:' + z(n + 1), 'SUMMARY:' + (f ? '満月 ' : '新月 ') + M.hm(x), 'TRANSP:TRANSPARENT', 'END:VEVENT'); t = x + D; }
    o.push('END:VCALENDAR'); var u = URL.createObjectURL(new Blob([o.join('\r\n')], { type: 'text/calendar' })), l = doc.createElement('a'); l.href = u; l.download = 'moon.ics'; doc.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000); toast('カレンダー用のファイルを保存しました');
  };

  /* ---------- 日のくわしい中身 ---------- */
  function detail() {
    var n = sel, p = pos(), nt = M.night(n, p), md = M.moonDay(n, p), sd = M.sunDay(n, p), nm = M.name(n), t9 = M.at(n, 21), L = M.light(t9), l = M.lmonth(n), q = M.ymd(n), v = events(n), km = M.geoKm(t9), pc = Math.round((384400 / km - 1) * 100), br = M.bright(L.i) * Math.pow(384400 / km, 2), so = v.filter(function (x) { return x.so; })[0], um = v.some(function (x) { return x.e; }), dk = nt.dark.map(function (g) { return t2(g[0], n) + '〜' + t2(g[1], n); }), ev = v.filter(function (x) { return x.e && x.v.up; })[0];
    var row = function (a, b, c) { return '<div><dt>' + a + '</dt><dd>' + b + (c ? '<small>' + c + '</small>' : '') + '</dd></div>'; }, rs = function (x, w) { return x ? M.hm(x.t) + '<small>' + dir(x.az) + '</small>' : 'なし'; };
    $('#dt').innerHTML = '<div class="dnav"><button type="button" data-s="-1" aria-label="前の日">←</button><button type="button" class="lk" data-s="0">カレンダーへ</button><button type="button" data-s="1" aria-label="つぎの日">→</button></div><div class="dh"><div id="dm"></div><div><p class="k">' + q.y + '年' + M.md(n, 1) + '</p><h3>' + nm.n + '</h3><p class="yo">' + nm.y + '</p></div></div>' + (v.length ? '<p class="bds">' + v.map(function (x) { return '<span class="bd b-' + x.k + '">' + x.t + '</span>'; }).join('') + '</p>' : '') +
      '<p class="k ah">' + q.d + '日の夜</p><p class="sp"><b>' + span(nt) + '</b>' + waitWord(nt)[1] + '</p>' + (ev ? '<p class="ecx">月食は、' + t2(ev.e.t - ev.e.sp, n) + 'に欠けはじめ、' + t2(ev.e.t, n) + 'にいちばん深くなり、' + t2(ev.e.t + ev.e.sp, n) + 'に終わります。</p>' : '') + (so ? '<p class="ecx">昼の日食は、' + M.hm(so.so.a.t) + 'に欠けはじめ、' + M.hm(so.so.k.t) + 'に最大(' + solW(so.so) + ')、' + M.hm(so.so.b.t) + 'に終わります。太陽は、専用のめがねなしで見ないでください。</p>' : '') +
      '<p class="k ah">' + q.d + '日の0時から24時まで(' + esc(tw[0]) + ')</p><div class="rst"><div><span>月の出</span><b>' + rs(md.rise) + '</b></div><div><span>南中</span><b>' + (md.tr ? M.hm(md.tr.t) + '<small>高さ' + Math.round(Math.min(md.tr.alt, 180 - md.tr.alt)) + '度</small>' : 'なし') + '</b></div><div><span>月の入り</span><b>' + rs(md.set) + '</b></div></div>' + (!md.rise ? '<p class="small cap">月の出が毎日おそくなるので、出ない日があります。</p>' : '') +
      '<dl class="ds">' + row('月齢', M.noonAge(n).toFixed(1), '正午') + row('旧暦', l ? (l.leap ? '閏' : '') + l.m + '月' + l.d + '日' : nm.d + '日', l ? '' : '月の名の決めかたが、分かれている時期') + row('光っている面', Math.round(L.frac * 100) + '%', um ? '月食の間は、影に入る' : '夜9時') + row('明るさ', um ? '満月なみ' : L.frac < .02 ? 'ほぼ0' : '満月の' + (br < .01 ? '1%以下' : Math.round(br * 100) + '%'), um ? '月食の間は、ずっと暗い' : L.frac < .02 ? '' : '夜9時。100%は、ふつうの距離の満月') + row('地球からの距離', (Math.round(km / 1000) / 10).toFixed(1) + '万km', pc > 0 ? 'いつもより' + pc + '%大きい' : pc < 0 ? 'いつもより' + -pc + '%小さい' : 'いつもの大きさ') + row('月のいる星座', CON[M.constel(t9, p)] || '—', '本当の星空で') + row('日の出・日の入り', M.hm(sd.rise.t) + '・' + M.hm(sd.set.t)) + row('星がよく見える', dk.length ? dk.join('<br>') : 'なし', dk.length ? '空が暗く、月もいない' : '月あかりの夜') + '</dl>' +
      '<div class="act"><button type="button" class="btn btn-s" id="dsky">この夜の空を見る</button><button type="button" class="btn btn-s btn-g" id="dlink">この日のリンク</button></div>';
    $('#dm').appendChild(P.moonEl(92, M.phaseAt(t9), 0, { dark: '#33406F', shade: .97 }));
    $('#dsky').textContent = ev ? '月食の空を見る' : 'この夜の空を見る'; $('#dsky').onclick = function () { if (ev) { auto = false; hr = Math.max(16, Math.min(32, M.hOf(Math.max(ev.v.fr, Math.min(ev.v.to, ev.e.t)), n))); drawSky(); } to($('#sky')); };
    $$('#dt .dnav button').forEach(function (b) { b.onclick = function () { var k = +b.dataset.s; if (!k) { to($('#cnav')); return; } pick(sel + k); syncCal(); var z = $('#dt [data-s="' + k + '"]'); if (z) z.focus({ preventScroll: true }); }; }); $('#dlink').onclick = function () { copy(location.origin + location.pathname + '#d-' + M.key(sel), 'この日のリンクをコピーしました'); };
  }
  function copy(s, m) { (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(s) : Promise.reject()).then(function () { toast(m); }, function () { var a = doc.createElement('textarea'); a.value = s; a.style.cssText = 'position:fixed;top:0;opacity:0'; doc.body.appendChild(a); a.select(); try { doc.execCommand('copy'); toast(m); } catch (e) { toast('コピーできませんでした'); } a.remove(); }); }

  /* ---------- あの日の月 ---------- */
  var days = get(DK, []), dcur = null; if (!Array.isArray(days)) days = []; days = days.filter(function (x) { return x && M.parse(x.k) != null; }).slice(0, 8);
  function dval() { var y = +$('#by').value, m = +$('#bm').value, d = +$('#bd2').value, n = M.parse(y + '-' + m + '-' + d); return n != null && y >= 1900 && y <= 2100 ? n : null; }
  for (i = 1; i <= 12; i++) $('#bm').add(new Option(i, i)); for (i = 1; i <= 31; i++) $('#bd2').add(new Option(i, i));
  $('#bf').onsubmit = function (e) { e.preventDefault(); var n = dval(); if (n == null) { var yy = +$('#by').value, mm = +$('#bm').value, ld = yy ? new Date(Date.UTC(yy, mm, 0)).getUTCDate() : 0, bad = !yy || yy < 1900 || yy > 2100; $('#be').textContent = !yy ? '年を入れてください(西暦で、1900から2100まで)。' : bad ? '調べられるのは、1900年から2100年までです。' : yy + '年の' + mm + '月は、' + ld + '日までです。'; $(bad ? '#by' : '#bd2').focus(); return; } $('#be').textContent = ''; dcur = { n: n, w: $('#bw').value.trim() }; dayOut(); to($('#bo'), 1); };
  function tellPhase(n) { var a = M.at(n, 21), f = M.nextPhase(2, a - 15 * D), b = [M.prevPhase(2, a), M.nextPhase(2, a), M.prevPhase(0, a), M.nextPhase(0, a)].map(function (t, j) { return [M.dayOf(t) - n, j < 2 ? '満月' : '新月']; }).sort(function (x, y) { return Math.abs(x[0]) - Math.abs(y[0]); })[0]; return b[0] === 0 ? b[1] + 'の日' : b[1] + 'の' + Math.abs(b[0]) + '日' + (b[0] > 0 ? '前' : 'あと'); }
  function dayOut() {
    var o = $('#bo'); if (!dcur) { o.hidden = true; return; } o.hidden = false; var n = dcur.n, q = M.ymd(n), nm = M.name(n), nt = M.night(n, pos()), ph = M.phaseAt(M.at(n, 21)), sm = M.same(n, 100), T = M.ymd(today), past = n <= today, w = dcur.w || 'この日';
    var best = sm.filter(function (x) { return Math.abs(x.dp) < 1.01; }), nx = best.filter(function (x) { return x.n >= today; }).slice(0, 3), R0 = 100;
    var near = sm.filter(function (x) { return x.i % 19 === 0 && Math.abs(x.dp) >= 1.01; }), dots = sm.map(function (x) { var c = Math.abs(x.dp), k = c < 1.01, k2 = !k && x.i % 19 === 0; return '<span class="yd' + (k ? ' on' : k2 ? ' on2' : '') + (x.n < today ? ' pa' : '') + '" title="' + x.y + '年">' + '<i data-ph="' + M.phaseAt(M.at(x.n, 21)).toFixed(0) + '"></i>' + (k || k2 ? '<small>' + x.i + '</small>' : '') + '</span>'; }).join('');
    o.innerHTML = '<div class="bc"><div id="bmn"></div><div><p class="k">' + (dcur.w ? esc(dcur.w) + '・' : '') + q.y + '年' + M.md(n, 1) + '</p><h3>' + nm.n + '</h3><p class="yo">' + nm.y + '</p><p>' + tellPhase(n) + '。月齢は' + M.noonAge(n).toFixed(1) + (past ? 'でした' : 'です') + '。</p><p>' + (nt.up < 25 * 6e4 ? tw[0] + 'では、月の見えない夜' + (past ? 'でした。' : 'です。') : tw[0] + 'では、<b>' + span(nt) + '</b>' + (past ? '見えていました。' : '見えます。')) + '</p>' + (past && today - n > 40 ? '<p>この日から今日までに、満月は<b class="big">' + M.countFull(n, today).toLocaleString() + '</b>回のぼりました。</p>' : '') + '</div></div>' +
      (sm.length < 19 ? '' : '<div class="bs"><h3>同じ月が、もどってくる年</h3><p>月の形と日づけは、19年でほぼもとにもどります。' + (nx.length ? 'つぎに、' + q.m + '月' + q.d + '日の月がこの日とほとんど同じになるのは、' + nx.map(function (x) { return '<b>' + x.y + '年</b>(' + x.i + '年後の' + q.m + '月' + q.d + '日)'; }).join('、') + '。' : '') + (near.length ? near.map(function (x) { return x.i; }).join('、') + '年後は、うるう年の入りかたで1日ほどちがいます。' : '') + '</p><div class="yds" role="img" aria-label="' + (sm.length) + '年分の、同じ日づけの月">' + dots + '</div><p class="small">左上が1年後、右下が' + sm.length + '年後。' + (best.length ? '黄色は、月の形がほぼ同じ年。' : '') + (near.length ? '点線は、19年の倍数で、1日ほどちがう年です。' : '') + '</p></div>') +
      '<div class="act"><button type="button" class="btn btn-s" id="bsave">ならべて残す</button><button type="button" class="btn btn-s btn-g" id="bpng">画像にする</button><button type="button" class="btn btn-s btn-g" id="blink">リンクをコピー</button><button type="button" class="btn btn-s btn-g" data-go="' + n + '">この夜の空へ</button></div><p class="small">リンクには、この日づけが入ります。誕生日のときは、送る相手に気をつけてください。</p>';
    $('#bmn').appendChild(P.moonEl(innerWidth < 600 ? 150 : 210, ph, 0, { dark: '#2B376C', shade: .96 })); paint(o, 22);
    $('#bsave').onclick = function () { if (days.some(function (x) { return x.k === M.key(n) && x.w === dcur.w; })) { toast('もう、ならんでいます'); return; } if (days.length >= 8) { toast('ならべられるのは8つまでです'); return; } days.push({ k: M.key(n), w: dcur.w }); if (put(DK, days)) { row8(); toast('下にならべました'); } };
    $('#blink').onclick = function () { copy(location.origin + location.pathname + '#b-' + M.key(n), 'リンクをコピーしました'); }; $('#bpng').onclick = function () { card(n, dcur.w); };
  }
  function row8() {
    var o = $('#br8'); $('#brw').hidden = !days.length; o.innerHTML = days.map(function (x, j) { var n = M.parse(x.k); return [M.phaseAt(M.at(n, 21)), '<li><button type="button" class="r8" data-r="' + j + '"><i data-ph="' + M.phaseAt(M.at(n, 21)).toFixed(1) + '"></i><b>' + esc(x.w || M.ymd(n).y + '年') + '</b><small>' + M.name(n).n + '<br>' + M.ymd(n).y + '.' + M.ymd(n).m + '.' + M.ymd(n).d + '</small></button><button type="button" class="lk" data-x="' + j + '" aria-label="' + esc(x.w || x.k) + 'を消す">消す</button></li>']; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }).join(''); paint(o, 76);
  }
  $('#br8').onclick = function (e) { var a = e.target.closest('[data-r]'), b = e.target.closest('[data-x]'); if (b) { var j = +b.dataset.x, x = days.splice(j, 1)[0]; put(DK, days); row8(); undo('消しました', function () { days.splice(j, 0, x); put(DK, days); row8(); }); } else if (a) { var y = days[+a.dataset.r]; dcur = { n: M.parse(y.k), w: y.w }; fillB(dcur.n, y.w); dayOut(); to($('#bo'), 1); } };
  function fillB(n, w) { var q = M.ymd(n); $('#by').value = q.y; $('#bm').value = q.m; $('#bd2').value = q.d; $('#bw').value = w || ''; }
  var uf = null; function undo(m, f) { uf = f; var e = $('#toast'); e.innerHTML = esc(m) + ' <button type="button" id="ub">もどす</button>'; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { e.classList.remove('on'); }, 7000); $('#ub').onclick = function () { if (uf) uf(); uf = null; e.classList.remove('on'); }; $('#ub').focus({ preventScroll: true }); }
  function card(n, w) {
    var c = doc.createElement('canvas'), W = c.width = 1080, Hh = c.height = 1350, x = c.getContext('2d'), F = '"Tsukimi Rounded","Zen Kaku Gothic New",sans-serif', G = '"Zen Kaku Gothic New",sans-serif', q = M.ymd(n), r = P.rnd(n), g = x.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#131B40'); g.addColorStop(1, '#3B4B87'); x.fillStyle = g; x.fillRect(0, 0, W, Hh); x.fillStyle = '#FFF6D8'; for (var j = 0; j < 150; j++) { x.globalAlpha = .3 + r() * .6; x.beginPath(); x.arc(r() * W, r() * 1100, .8 + r() * 2, 0, 7); x.fill(); } x.globalAlpha = 1;
    var gl = x.createRadialGradient(W / 2, 500, 280, W / 2, 500, 560); gl.addColorStop(0, 'rgba(255,226,140,.3)'); gl.addColorStop(1, 'rgba(255,226,140,0)'); x.fillStyle = gl; x.fillRect(0, 0, W, 1100); P.moon(x, W / 2, 500, 320, M.phaseAt(M.at(n, 21)), 0, { dark: '#2B376C', shade: .95 });
    x.textAlign = 'center'; x.fillStyle = '#FFF6D8'; x.font = '700 104px ' + F; x.fillText(M.name(n).n, W / 2, 1000); x.font = '700 40px ' + G; x.fillStyle = '#D5DDF5'; x.fillText(q.y + '年' + q.m + '月' + q.d + '日の夜の月', W / 2, 1078); if (w) { x.font = '700 46px ' + G; x.fillStyle = '#FFD968'; x.fillText(w, W / 2, 1150); } x.font = '700 28px ' + G; x.fillStyle = '#AEBBE4'; x.fillText('月のカレンダー  spirit.u-aim.com/apps/moon/', W / 2, 1290); save(c, 'moon-' + M.key(n) + '.png');
  }

  /* ---------- 願いノート ---------- 記録の形: { 新月の日付: [{t:願い, d:1=かなった, p:もし〜したら, s:'k'つづける|'l'手放す, r:ふり返り}] } */
  var note = get(NK, {}); if (!note || typeof note !== 'object' || Array.isArray(note)) note = {}; Object.keys(note).forEach(function (k) { if (M.parse(k) == null || !Array.isArray(note[k])) delete note[k]; });
  function wsave() { var o = {}; Object.keys(note).forEach(function (k) { if (note[k].length) o[k] = note[k]; }); return put(NK, o); }
  function curNew() { return M.dayOf(M.lunation(M.lunOfDay(today))[0]); }
  function fullOf(n) { return M.dayOf(M.lunation(M.lunOfDay(n))[2]); }
  function item(k, w, j) {
    var st = w.d ? 'd' : w.s || '', b = [['d', 'かなった'], ['k', 'つづける'], ['l', '手放す']];
    return '<li class="wi' + (st ? ' s-' + st : '') + '"><p class="wt">' + esc(w.t || '') + '</p>' + (w.p ? '<p class="wp">' + esc(w.p) + '</p>' : '') + '<div class="wb"><div class="seg sm" role="group" aria-label="この願いのいま">' + b.map(function (x) { return '<button type="button" data-w="' + k + '|' + j + '|' + x[0] + '" aria-pressed="' + (st === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div><button type="button" class="lk" data-del="' + k + '|' + j + '">消す</button></div><label class="wr1"><span>ひとこと</span><input class="field" data-rf="' + k + '|' + j + '" maxlength="120" value="' + esc(w.r || '') + '" placeholder="どこまで進んだ? 気づいたことは?"></label></li>';
  }
  var wnx = 0; function notes() {
    var c = curNew(), k = M.key(c), f = fullOf(c), nx = M.dayOf(M.lunation(M.lunOfDay(today) + 1)[0]), wax = today < f, L = note[k] || [], left = wax ? f - today : nx - today;
    var LN = M.lunation(M.lunOfDay(today)), LX = M.lunation(M.lunOfDay(today) + 1), ht = function (t, h) { var u = t + h * H; return (M.dayOf(u) === M.dayOf(t) ? '' : M.md(M.dayOf(u)) + 'の') + M.hm(u); }; $('#wtm').textContent = (today === c ? '今日の新月は、' + M.hm(LN[0]) : 'つぎの新月は、' + M.md(nx, 1) + ' ' + M.hm(LX[0])) + '。「8時間以内に書く」という人なら' + ht(today === c ? LN[0] : LX[0], 8) + 'まで、「48時間まで」という人なら' + ht(today === c ? LN[0] : LX[0], 48) + 'までです。';
    var pf = (f - c) / (nx - c) * 100, pt = (today - c) / (nx - c) * 100; $('#wcy').innerHTML = '<div class="cyc"><div class="cyb"><u style="width:' + pt.toFixed(1) + '%"></u>' + [[0, 0, c, '新月に書く', LN[0]], [pf, 180, f, '見なおす', LN[2]], [100, 0, nx, '新月', LX[0]]].map(function (x, j) { return '<span class="cyl p' + j + '" style="left:' + x[0].toFixed(1) + '%"><i data-ph="' + x[1] + '"></i><b>' + M.md(x[2]) + ' <span>' + M.hm(x[4]) + '</span></b><small>' + x[3] + '</small></span>'; }).join('') + '<em style="left:' + pt.toFixed(1) + '%"><span>きょう</span></em></div></div>';
    paint($('#wcy'), 40);
    $('#wh').textContent = M.md(c, 1) + 'の新月からの願い'; $('#wd').textContent = today === c ? '今日が新月です。書くのにちょうどよい日。' : today === f ? '今日は満月。書いた願いを、読みかえしてみてください。' : wax ? '満月まで、あと' + left + '日。今からでも書けます。' : '満月をすぎて、つぎの新月まで' + left + '日。見なおしの時期です。';
    $('#wto').hidden = today <= f; if (today <= f) wnx = 0; $$('#wto button').forEach(function (b) { b.textContent = (+b.dataset.k ? 'つぎの新月(' + M.md(nx) : 'いまの月(' + M.md(c)) + 'から)'; b.setAttribute('aria-pressed', +b.dataset.k === wnx ? 'true' : 'false'); }); var nk = M.key(nx), N = note[nk] || []; $('#wnw').hidden = !N.length; $('#wnh').textContent = M.md(nx, 1) + 'の新月に、もう書いた願い'; $('#wnl').innerHTML = N.map(function (w, j) { return item(nk, w, j); }).join('');
    $('#wl').innerHTML = L.length ? L.map(function (w, j) { return item(k, w, j); }).join('') : '<li class="em0">まだ、ありません。ひとつ書くと、ここにならびます。</li>';
    var pk = Object.keys(note).filter(function (x) { return x !== k && x !== nk && note[x].length; }).sort().reverse(); $('#wpw').hidden = !pk.length; $('#wpn').textContent = pk.reduce(function (s, x) { return s + note[x].length; }, 0) + '件';
    $('#wpl').innerHTML = pk.map(function (x, j) { var n = M.parse(x), d = note[x].filter(function (w) { return w.d; }).length; return '<details' + (j < 1 ? ' open' : '') + '><summary><b>' + M.ymd(n).y + '年' + M.md(n, 1) + 'の新月</b><small>' + note[x].length + '件、かなった' + d + '</small></summary><ul class="wl">' + note[x].map(function (w, i) { return item(x, w, i); }).join('') + '</ul></details>'; }).join('');
    $('#wex').hidden = !pk.length && !L.length;
  }
  $('#wto').onclick = function (e) { var b = e.target.closest('button'); if (b) { wnx = +b.dataset.k; notes(); } };
  $('#w0').oninput = function () { var r = 200 - this.value.length; $('#wct').textContent = r < 60 ? 'あと' + r + '字' : ''; };
  $('#wf').onsubmit = function (e) { e.preventDefault(); var t = $('#w0').value.trim(), a = $('#wa').value.trim(), b = $('#wb1').value.trim(), k = M.key(wnx ? M.dayOf(M.lunation(M.lunOfDay(today) + 1)[0]) : curNew()); if (!t) { $('#we').textContent = '願いを、ひとこと書いてください。'; $('#w0').focus(); return; } $('#we').textContent = ''; var o = { t: t, d: 0 }; if (a || b) o.p = 'もし' + (a || '…') + 'なら、' + (b || '…'); (note[k] = note[k] || []).push(o); if (!wsave()) { note[k].pop(); return; } $('#wct').textContent = $('#w0').value = $('#wa').value = $('#wb1').value = ''; notes(); var fd = fullOf(curNew()); toast(wnx ? M.md(M.parse(k)) + 'の新月のノートに、書きました' : fd > today ? '書きました。満月は' + M.md(fd) + 'です' : '書きました。' + M.md(M.dayOf(M.lunation(M.lunOfDay(today) + 1)[0])) + 'の新月に、見なおしてみてください'); };
  $('#wn').addEventListener('click', function (e) {
    var b = e.target.closest('[data-w]'), x = e.target.closest('[data-del]'), a, w; if (b) { a = b.dataset.w.split('|'); w = note[a[0]][+a[1]]; var on = b.getAttribute('aria-pressed') === 'true'; w.d = !on && a[2] === 'd' ? 1 : 0; if (!on && a[2] !== 'd') w.s = a[2]; else delete w.s; wsave(); notes(); var r = $('[data-w="' + b.dataset.w + '"]'); if (r) r.focus(); if (!on && a[2] === 'k' && a[0] !== M.key(curNew())) { var kk = M.key(curNew()); if (!(note[kk] || []).some(function (z) { return z.t === w.t; })) { (note[kk] = note[kk] || []).push({ t: w.t, d: 0, p: w.p }); if (!w.p) delete note[kk][note[kk].length - 1].p; wsave(); notes(); toast('今の月のノートにも、うつしました'); } } }
    if (x) { a = x.dataset.del.split('|'); w = note[a[0]].splice(+a[1], 1)[0]; wsave(); notes(); undo('消しました', function () { (note[a[0]] = note[a[0]] || []).splice(+a[1], 0, w); wsave(); notes(); }); }
  });
  $('#wn').addEventListener('input', function (e) { var r = e.target.dataset.rf; if (!r) return; var a = r.split('|'), w = note[a[0]][+a[1]]; if (e.target.value.trim()) w.r = e.target.value; else delete w.r; wsave(); });
  $('#wex').onclick = function () { var s = Object.keys(note).filter(function (k) { return note[k].length; }).sort().map(function (k) { return '■ ' + k + ' の新月\n' + note[k].map(function (w) { return '・' + w.t + (w.d ? '(かなった)' : w.s === 'k' ? '(つづける)' : w.s === 'l' ? '(手放す)' : '') + (w.p ? '\n  ' + w.p : '') + (w.r ? '\n  ' + w.r : ''); }).join('\n'); }).join('\n\n'); copy(s, 'ノートの文を、ぜんぶコピーしました'); };

  /* ---------- 月の名前 ---------- */
  var NM = window.MOONN, nmd = 0;
  function nextLday(d) { for (var n = tonight(), k = 0; k < 62; k++, n++) if (M.lday(n) === d) return n; return null; }
  function names() {
    var t = M.lday(tonight()), s = M.dayOf(M.lunation(M.lunOfDay(tonight()))[0]), h = ''; if (!nmd) nmd = NM.some(function (x) { return x.d === t; }) ? t : 17;
    NM.forEach(function (x) { h += '<button type="button" class="nb" data-d="' + x.d + '" aria-pressed="' + (x.d === nmd) + '"><i data-ph="' + Math.min(359, (x.d - .4) / M.S * 360).toFixed(0) + '"></i><b>' + (x.n || M.NM[x.d - 1]) + '</b><small>' + x.d + '日' + (x.d === t ? '<span>・</span><span class="tn">今夜</span>' : '') + '</small></button>'; }); $('#ns').innerHTML = h; paint($('#ns'), 40); nameOut(); var nb = $('#ns [aria-pressed=true]'); if (nb) $('#ns').scrollLeft = nb.offsetLeft - $('#ns').clientWidth / 2 + nb.offsetWidth / 2;
  }
  function nameOut() {
    var x = NM.filter(function (z) { return z.d === nmd; })[0], n = nextLday(nmd), p = pos(), nt = n != null && M.night(n, p); $$('#ns .nb').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.d === nmd ? 'true' : 'false'); });
    $('#no').innerHTML = '<div class="nop">' + (x.w ? '<div class="nopic">' + SK.house(x.w) + '</div>' : '<div class="nomn"></div>') + '</div><div><p class="k">旧暦の' + nmd + '日</p><h3>' + (x.n || M.NM[nmd - 1]) + '</h3><p class="yo">' + (x.y || M.YM[nmd - 1]) + '</p><p>' + x.t + '</p>' + x.h + (n != null ? '<p class="nn"><span>つぎは</span><b>' + M.md(n, 1) + '</b>' + tw[0] + 'では、' + span(nt) + '。</p>' : '') + '</div>'; var e = $('.nomn', $('#no')); if (e) e.appendChild(P.moonEl(200, Math.min(359, (nmd - .4) / M.S * 360), 0, { dark: '#33406F', shade: .97 }));
  }
  $('#ns').onclick = function (e) { var b = e.target.closest('[data-d]'); if (b) { nmd = +b.dataset.d; nameOut(); } };
  function waits() {                                                                                   // 秋と春で、待つ長さをくらべる
    var y = M.ymd(today).y, p = pos(), a = M.lunarDate(y, 8, 15) || 0, sp = M.lunarDate(y, 2, 15) || 0; if (a && a < today - 20) { a = M.lunarDate(y + 1, 8, 15); sp = M.lunarDate(y + 1, 2, 15); } if (!a || !sp) return;
    var H1 = ['十五夜', '十六夜', '立待', '居待', '寝待', '更待'], f = function (n) { return H1.map(function (_, j) { var m = M.night(n + j, p), r = m.rise ? m.rise.t : M.moonDay(n + j, p).rise.t; return { h: M.hOf(r, n + j), t: M.hm(r) }; }); }, A = f(a), B = f(sp), X = function (h) { return ((h - 16.5) / 8.2 * 100).toFixed(1); };
    $('#wt').innerHTML = [['秋', a, A], ['春', sp, B]].map(function (g) { return '<div class="wtr"><p><b>' + g[0] + '</b>' + M.ymd(g[1]).y + '年' + M.md(g[1]) + 'から</p><ol>' + g[2].map(function (q, j) { return '<li style="--x:' + X(q.h) + '%"><span class="wtn">' + H1[j] + '</span><span class="wtl"><i data-ph="' + (178 + j * 12) + '"></i><b>' + q.t + '</b></span></li>'; }).join('') + '</ol></div>'; }).join(''); paint($('#wt'), 24);
  }
  function mooncake() { var y = M.ymd(today).y, h = ''; if (M.lunarDate(y, 10, 10) < today) y++; for (var k = 0; k < 6; k++) { var a = M.lunarDate(y + k, 8, 15), b = M.lunarDate(y + k, 9, 13), c = M.lunarDate(y + k, 10, 10); if (!a) break; var f = M.dayOf(M.nextPhase(2, M.at(a - 3))), d = f - a; h += '<tr' + (k > 1 ? ' class="mo"' : '') + '><th scope="row">' + (y + k) + '年</th><td data-l="中秋の名月"><button type="button" class="lk" data-go="' + a + '">' + M.md(a, 1) + '</button></td><td data-l="本当の満月">' + (d === 0 ? '同じ日' : d + '日あと') + '</td><td data-l="十三夜"><button type="button" class="lk" data-go="' + b + '">' + M.md(b, 1) + '</button></td><td data-l="十日夜">' + (c ? '<button type="button" class="lk" data-go="' + c + '">' + M.md(c, 1) + '</button>' : '') + '</td></tr>'; } $('#mt').innerHTML = h; }
  $('#mtm').onclick = function () { $('.mt').classList.add('all'); this.hidden = true; };
  function eng() { var y = M.ymd(today).y; if (M.ymd(today).m === 12 && M.ymd(today).d > 20) y++; $('#ey').textContent = y; var by = {}; fulls(y).forEach(function (f) { var m = M.ymd(f.n).m; (by[m] = by[m] || []).push(M.md(f.n)); }); var eq = M.at(M.n2(y, 9, 23), 12), hv = fulls(y).slice().sort(function (a, b) { return Math.abs(a.t - eq) - Math.abs(b.t - eq); })[0], hm9 = M.ymd(hv.n).m === 9; $('#en [data-m="9"] .ew').textContent = y + '年は、これが秋分にいちばん近い「ハーベストムーン(収穫月)」です'; $('#en [data-m="9"] .ew').hidden = !hm9; $('#en [data-m="10"] .ew').textContent = hm9 ? 'ハーベストムーンのつぎの満月' : y + '年は、これが秋分にいちばん近い「ハーベストムーン(収穫月)」です'; $$('#en li').forEach(function (e) { $('.ed', e).textContent = (by[+e.dataset.m] || ['満月なし']).join('、'); }); }

  /* ---------- 月の模様 ---------- */
  var RB = {
    jp: { n: '日本のうさぎ', e: [.5, -.08], o: [[[.8, .5], [.93, .3], [.93, .02], [.8, -.2], [.72, -.38], [.55, -.44], [.46, -.6], [.24, -.71], [-.12, -.84], [-.46, -.74], [-.55, -.46], [-.4, -.24], [-.12, -.16], [.14, -.2], [.24, -.02], [.34, .13], [.46, .16], [.44, .34], [.52, .44], [.64, .38], [.68, .16], [.7, .34]], [[-.44, .14], [-.1, .1], [0, .3], [-.1, .52], [-.36, .52], [-.46, .34]], [0, [.36, .1], [.2, .14], [.04, .1], [-.1, .1]]], bar: [.06, -.13, -.23, .27], p: { head: ['tran'], ear1: ['fecu'], ear2: ['nect'], body: ['sere', 'imbr'], usu: ['nubi'] } },
    uk: { n: '横をむくうさぎ', e: [.8, .16], o: [[[.74, -.44], [.86, -.46], [.96, -.24], [.92, -.06], [.95, .14], [.86, .36], [.74, .44], [.66, .34], [.56, .44], [.44, .36], [.42, .16], [.26, .12], [.12, -.08], [.02, -.34], [.08, -.62], [.28, -.7], [.46, -.6], [.56, -.4], [.7, -.22]]], p: { ear1: ['cris'], head: ['fecu'], paw: ['nect'], body: ['tran'], hip: ['sere'] } },
    us: { n: 'はねるうさぎ', e: [-.74, -.26], o: [[[-.93, .06], [-.95, -.2], [-.82, -.46], [-.62, -.66], [-.4, -.82], [0, -.93], [.42, -.86], [.56, -.76], [.3, -.74], [0, -.76], [.24, -.7], [.44, -.6], [.6, -.36], [.74, -.42], [.9, -.44], [.96, -.24], [.86, -.12], [.9, .16], [.84, .42], [.68, .4], [.5, .42], [.42, .18], [.2, .06], [0, -.12], [-.16, .08], [-.02, .3], [-.14, .54], [-.4, .5], [-.56, .56], [-.7, .44], [-.62, .22]]], p: { ear1: ['frig'], head: ['proc'], paw: ['humo', 'nubi'], body: ['imbr', 'sere', 'tran'], leg: ['nect', 'fecu'], tail: ['cris'] } }
  }, PC = { head: ['顔', '#D5523A'], ear1: ['耳', '#F2A03D'], ear2: ['もう一つの耳', '#F7C948'], body: ['体', '#3F7FBF'], usu: ['うす', '#5E9C76'], paw: ['前足', '#8E63B0'], hip: ['おしり', '#5E9C76'], leg: ['後ろ足', '#5E9C76'], tail: ['しっぽ', '#E58BA8'] }, SEA = { tran: '静かの海', fecu: '豊かの海', nect: '神酒(みき)の海', sere: '晴れの海', imbr: '雨の海', nubi: '雲の海', cris: '危難の海', proc: '嵐の大洋', humo: '湿りの海', frig: '氷の海' }, rk = 'jp', fh = 1;
  function curve(x, a, r) { var n = a.length, open = a[0] === 0, q = open ? a.slice(1) : a, m = q.length, i, p = function (i) { return open ? q[Math.max(0, Math.min(m - 1, i))] : q[(i + m) % m]; }; x.beginPath(); x.moveTo(q[0][0] * r, q[0][1] * r); for (i = 0; i < (open ? m - 1 : m); i++) { var A = p(i - 1), B = p(i), C = p(i + 1), E = p(i + 2), k = .17; x.bezierCurveTo((B[0] + (C[0] - A[0]) * k) * r, (B[1] + (C[1] - A[1]) * k) * r, (C[0] - (E[0] - B[0]) * k) * r, (C[1] - (E[1] - B[1]) * k) * r, C[0] * r, C[1] * r); } }
  function face() {
    var c = $('#fc'), z = c.clientWidth || 420, d = Math.min(2, window.devicePixelRatio || 1); c.width = c.height = Math.round(z * d); var x = c.getContext('2d'), r = c.width / 2 - 2, n = tonight(), p = pos(), dd = M.moonDay(M.dayOf(M.nextPhase(2, now())), p), rot = 0, f = M.dayOf(M.nextPhase(2, now())), nt = M.night(f, p), a = nt.rise ? nt.rise.t : nt.a, b = nt.set ? nt.set.t : nt.b, t = a + (b - a) * (fh / 2); rot = M.pose(t, p).north;
    x.translate(r + 2, r + 2); x.save(); P.moon(x, 0, 0, r, 180, rot, {}); var ln = RB[rk].o; x.rotate(rot * Math.PI / 180); x.beginPath(); x.arc(0, 0, r, 0, 7); x.clip(); var g = RB[rk].p; for (var k in g) { x.fillStyle = PC[k][1]; x.globalAlpha = .72; P.MARE.forEach(function (m) { if (g[k].indexOf(m[0]) < 0) return; P.trace(x, P.blob(m, 1.02), r); x.fill(); }); } x.globalAlpha = 1; x.lineJoin = x.lineCap = 'round'; [['#17204A', 9], ['#FFFFFF', 4.5]].forEach(function (w) { x.strokeStyle = w[0]; x.lineWidth = w[1] * r / 200; ln.forEach(function (q) { curve(x, q, r); x.stroke(); }); }); var bq = RB[rk].bar; if (bq) [['#17204A', .105], ['#FFF8DC', .06]].forEach(function (w) { x.strokeStyle = w[0]; x.lineWidth = w[1] * r; x.beginPath(); x.moveTo(bq[0] * r, bq[1] * r); x.lineTo(bq[2] * r, bq[3] * r); x.stroke(); }); var ey = RB[rk].e; x.fillStyle = '#17204A'; x.beginPath(); x.arc(ey[0] * r, ey[1] * r, r * .034, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc((ey[0] + .01) * r, (ey[1] - .012) * r, r * .011, 0, 7); x.fill(); x.restore(); x.globalAlpha = 1;
    $('#fl').innerHTML = Object.keys(g).map(function (k) { return '<li><span style="background:' + PC[k][1] + '"></span><b>' + PC[k][0] + '</b>' + g[k].map(function (s) { return SEA[s]; }).join('、') + '</li>'; }).join(''); $('#ft').textContent = M.md(f, 1) + 'の満月、' + tw[0] + 'で' + M.hm(t) + 'に見える向き。'; $$('#rb button').forEach(function (q) { q.setAttribute('aria-pressed', q.dataset.k === rk ? 'true' : 'false'); }); $$('#fr button').forEach(function (q) { q.setAttribute('aria-pressed', +q.dataset.h === fh ? 'true' : 'false'); });
  }
  $('#rb').onclick = function (e) { var b = e.target.closest('button'); if (b) { rk = b.dataset.k; face(); } }; $('#fr').onclick = function (e) { var b = e.target.closest('button'); if (b) { fh = +b.dataset.h; face(); } };

  /* ---------- タブ ---------- */
  var TB = ['cal', 'day', 'note', 'names', 'face', 'talk', 'way'], done = {}, cur = 'cal';
  function tab(id, f) {
    if (TB.indexOf(id) < 0) return; cur = id; TB.forEach(function (t) { var b = $('#t-' + t), on = t === id; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; $('#p-' + t).hidden = !on; }); var tb = $('#tabs'), b = $('#t-' + id); if (tb.scrollWidth > tb.clientWidth) tb.scrollLeft = b.offsetLeft - tb.clientWidth / 2 + b.offsetWidth / 2;
    if (!done[id]) { done[id] = 1; if (id === 'names') { names(); waits(); mooncake(); eng(); } if (id === 'note') notes(); if (id === 'day') { row8(); if (!dcur) { dcur = { n: M.n2(1969, 7, 21), w: '見本: 人が月に立った日' }; } dayOut(); } } if (id === 'face') face(); if (f) b.focus();
  }
  $('#tabs').onclick = function (e) { var b = e.target.closest('[role=tab]'); if (!b) return; var was = cur; tab(b.id.slice(2)); hist('#' + cur, was !== cur); var r = $('#tabs').getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * .6) to($('#tabs')); };
  $('#tabs').onkeydown = function (e) { var k = { ArrowRight: 1, ArrowLeft: -1, Home: -9, End: 9 }[e.key]; if (!k) return; e.preventDefault(); var j = TB.indexOf(cur); j = k === 9 ? TB.length - 1 : k === -9 ? 0 : (j + k + TB.length) % TB.length; tab(TB[j], 1); hist('#' + cur); };
  function hist(h, p) { try { history[p ? 'pushState' : 'replaceState'](null, '', h); } catch (e) {} }
  function route(first) {
    var h = '', a; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) {} if (!h) { if (!first && cur !== 'cal') tab('cal'); return; } if ((a = /^d-(.+)$/.exec(h)) && M.parse(a[1]) != null) { pick(M.parse(a[1])); var q = M.ymd(sel); cy = q.y; cm = q.m; tab('cal'); view('m'); setTimeout(function () { to(innerWidth < 900 ? $('#dt') : $('#cnav')); }, 60); return; }
    if ((a = /^b-(.+)$/.exec(h)) && M.parse(a[1]) != null) { dcur = { n: clampN(M.parse(a[1])), w: '' }; fillB(dcur.n); done.day = 0; tab('day'); setTimeout(function () { to($('#p-day')); }, 60); return; }
    h = { wn: 'note', nl: 'cal', mg: 'cal' }[h] || h; if (TB.indexOf(h) >= 0) { tab(h); setTimeout(function () { to($('#tabs')); }, 60); }
  }
  addEventListener('popstate', function () { route(); });
  doc.addEventListener('click', function (e) { var a = e.target.closest('a[data-t]'); if (!a) return; e.preventDefault(); tab(a.dataset.t); hist('#' + a.dataset.t); to($('#tabs')); });
  var rz = 0, lw = innerWidth; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (innerWidth === lw) return; lw = innerWidth; sky.size(); drawSky(); drawCal(); if (cur === 'face') face(); }, 160); });
  // 文字を大きくしている人には、詰まらない並べかたにする
  (function () { var b = doc.createElement('i'); b.style.cssText = 'position:absolute;width:1rem;height:1px;visibility:hidden;left:0;top:0'; doc.body.appendChild(b); var f = function () { var on = b.offsetWidth >= 21, h = doc.documentElement; if (h.classList.contains('big') === on) return; h.classList.toggle('big', on); sky.size(); drawSky(); drawCal(); }; f(); if (window.ResizeObserver) new ResizeObserver(f).observe(b); })();
  // 日づけが変わったら、今日を進める
  setInterval(function () { var n = clampN(M.dayOf(now())); if (n !== today) { var wasT = sel === tonight(); today = n; if (wasT) pick(tonight()); drawCal(); if (done.note) notes(); } }, 6e4);

  // 出典が多い所は、たたむ。話は、札でしぼれる
  $$('.srs').forEach(function (e) { var n = $$('.sr', e).length; if (n < 4) return; var d = doc.createElement('details'), m = doc.createElement('summary'); d.className = 'srd'; m.textContent = '出典 ' + n + '件'; e.parentNode.insertBefore(d, e); d.appendChild(m); d.appendChild(e); });
  $('#vls').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; var on = b.getAttribute('aria-pressed') === 'true', v = on ? '' : b.dataset.v; $$('#vls button').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.v === v ? 'true' : 'false'); }); var c = 0; $$('.tkg').forEach(function (g) { var k = 0; $$('details', g).forEach(function (d) { if (d.className) return; var s = !v || !!$('.v' + v, d); d.hidden = !s; if (s) k++; }); g.hidden = !k; c += k; }); $('#vlc').textContent = v ? c + '件。もう一度おすと、全部にもどります。' : ''; };

  /* ---------- はじめ ---------- */
  hr = goodHour(sel); var t0 = tonight(); (function () { var h = M.hOf(now(), t0), nt = M.night(t0, pos()); if (nt.seg.some(function (s) { return now() > s[0] && now() < s[1]; }) && nt.up > 25 * 6e4) hr = Math.max(16, Math.min(32, h)); })();
  $$('.tw-n').forEach(function (e) { e.textContent = tw[0]; }); gbtn(); stop(); drawSky(); tonightText(); detail(); view(vw); tab('cal'); route(1); if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { drawSky(); if (vw === 'y') year(); });
  if (!rm && !location.hash) { var goal = hr, nt0 = M.night(sel, pos()), st0 = nt0.rise && nt0.rise.t < M.at(sel, goal) ? M.hOf(nt0.rise.t, sel) - .3 : Math.max(16, goal - 1.6), b0 = performance.now(); if (goal - st0 > .2) (function an(t) { var k = Math.min(1, Math.max(0, ((t || b0) - b0) / 2600)), e = 1 - Math.pow(1 - k, 3); hr = st0 + (goal - st0) * e; drawSky(); if (k < 1) timer = requestAnimationFrame(an); else timer = 0; })(); }
  window.MOONAPP = { pick: pick, tab: tab, state: function () { return { sel: sel, hr: hr, cur: cur, vw: vw, tw: tw, pose: lastPo }; }, span: span, waitWord: waitWord, events: events };
})();
