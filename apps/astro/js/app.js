(function () {
  'use strict';
  var E = window.EPH, S = window.SIGNS, P = window.PL, PO = window.PO, HS = window.HS, AS = window.AS, A = window.ART, CK = window.CK, PLACES = window.PLACES;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var DAY = 864e5, HR = 36e5, CALM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MAIN = PO.slice(0, 10), OLD7 = PO.slice(0, 7);
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function si(l) { return Math.floor(E.rev(l) / 30); }
  function dg(l) { var x = E.rev(l) % 30, d = Math.floor(x); return d + '°' + ('0' + Math.floor((x - d) * 60)).slice(-2) + '′'; }
  function p2(n) { return ('0' + n).slice(-2); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

  // ---- 時刻 ----
  // 日本の夏時刻(国立天文台「暦Wiki」の表)。[はじまる日の0時, もどる日の0時]
  var DST = { 1948: [502, 912], 1949: [403, 911], 1950: [507, 910], 1951: [506, 909] };
  function jstOff(y, m, d) { var r = DST[y], v = m * 100 + d; return r && v >= r[0] && v < r[1] ? 600 : 540; }
  function tzOff(ms, tz) {   // 分
    if (tz === 'JST') { var j = new Date(ms + 9 * HR), y = j.getUTCFullYear(); if (!DST[y]) return 540; var a = DST[y], s = Date.UTC(y, Math.floor(a[0] / 100) - 1, a[0] % 100) - 9 * HR, e = Date.UTC(y, Math.floor(a[1] / 100) - 1, a[1] % 100) - 10 * HR; return ms >= s && ms < e ? 600 : 540; }
    try { var o = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date(ms)).forEach(function (x) { o[x.type] = +x.value; }); return Math.round((Date.UTC(o.year, o.month - 1, o.day, o.hour % 24, o.minute, o.second) - Math.floor(ms / 1000) * 1000) / 6e4); } catch (e) { return 540; }
  }
  function toMs(y, m, d, h, mi, tz) { var l = Date.UTC(y, m - 1, d, h, mi); if (tz === 'JST') return l - jstOff(y, m, d) * 6e4; var u = l - tzOff(l, tz) * 6e4; return l - tzOff(u, tz) * 6e4; }
  function loc(ms, tz) { var d = new Date(ms + tzOff(ms, tz || 'JST') * 6e4); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), i: d.getUTCMinutes(), w: '日月火水木金土'[d.getUTCDay()] }; }
  function hm(ms, tz) { var o = loc(ms, tz); return o.h + ':' + p2(o.i); }
  function md(ms, tz) { var o = loc(ms, tz); return o.m + '月' + o.d + '日'; }
  function mdw(ms, tz) { var o = loc(ms, tz); return o.m + '/' + o.d + '(' + o.w + ')'; }
  function wareki(y) { return y >= 2019 ? '令和' + (y - 2018) : y >= 1989 ? '平成' + (y - 1988) : y >= 1926 ? '昭和' + (y - 1925) : y >= 1912 ? '大正' + (y - 1911) : '明治' + (y - 1867); }

  // ---- 生まれの入力 ----
  function birthForm(el, name) {
    function op(a, b) { var o = '<option value="">--</option>'; for (var i = a; i <= b; i++) o += '<option>' + i + '</option>'; return o; }
    var pl = '<optgroup label="日本">' + window.JP.map(function (x, i) { return '<option value="' + i + '"' + (x[0] === '東京' ? ' selected' : '') + '>' + x[0] + '</option>'; }).join('') + '</optgroup><optgroup label="海外">' + window.OV.map(function (x, i) { return '<option value="' + (i + window.JP.length) + '">' + x[0] + '</option>'; }).join('') + '</optgroup>';
    el.innerHTML = '<div class="bf">' + (name ? '<label class="b-n"><span>なまえ</span><input class="field fn" type="text" maxlength="8" placeholder="8文字まで" autocomplete="off"></label>' : '') +
      '<label class="b-y"><span>年(西暦)<i class="wa"></i></span><input class="field fy" type="number" inputmode="numeric" min="1900" max="2099" placeholder="1990"></label><label><span>月</span><select class="field fm">' + op(1, 12) + '</select></label><label><span>日</span><select class="field fd">' + op(1, 31) + '</select></label>' +
      '<label class="b-t"><span>時刻</span><input class="field ft" type="time"></label><label class="b-p"><span>生まれた場所</span><select class="field fp">' + pl + '</select></label></div>';
    var y = $('.fy', el), m = $('.fm', el), d = $('.fd', el);
    y.addEventListener('input', function () { $('.wa', el).textContent = +y.value >= 1900 && +y.value <= 2099 ? wareki(+y.value) + '年' : ''; });
    return {
      get: function () {
        var yy = +y.value, mm = +m.value, dd = +d.value, t = $('.ft', el).value;
        if (!yy || !mm || !dd) return '年・月・日を入れてください。'; if (yy < 1900 || yy > 2099) return '1900年から2099年の年で入れてください。';
        if (dd > new Date(Date.UTC(yy, mm, 0)).getUTCDate()) return mm + '月' + dd + '日は、この年にはありません。';
        return { n: name ? $('.fn', el).value.trim().slice(0, 8) : '', y: yy, m: mm, d: dd, t: t || '', p: PLACES[+$('.fp', el).value][0] };
      },
      set: function (b) { y.value = b.y; m.value = b.m; d.value = b.d; $('.ft', el).value = b.t || ''; PLACES.forEach(function (x, i) { if (x[0] === b.p) $('.fp', el).value = i; }); y.dispatchEvent(new Event('input')); },
      clear: function () { y.value = m.value = d.value = $('.ft', el).value = ''; if (name) $('.fn', el).value = ''; $('.wa', el).textContent = ''; }
    };
  }
  function place(n) { return PLACES.filter(function (x) { return x[0] === n; })[0] || PLACES[12]; }
  function born(b, sys) {   // 入力 → 図
    var q = place(b.p), t = b.t ? b.t.split(':').map(Number) : [12, 0], ms = toMs(b.y, b.m, b.d, t[0], t[1], q[3]);
    var c = E.chart(ms, b.t ? [q[1], q[2]] : null, sys); c.b = b; c.tz = q[3]; c.q = q;
    if (!b.t) { c.d0 = toMs(b.y, b.m, b.d, 0, 0, q[3]); c.d1 = c.d0 + DAY; }
    return c;
  }

  // ---- 入口の時計 ----
  $('#gears').innerHTML = [[60, 16, '#E3B04B', 'g1'], [44, 12, '#E2793C', 'g2'], [40, 11, '#C8922F', 'g3']].map(function (g) { return '<svg class="' + g[3] + '" viewBox="-72 -72 144 144"><g>' + A.gear(g[0], g[1], g[2]) + '</g></svg>'; }).join('');
  var clock = new CK.Clock($('#clock')), TOK = PLACES[12], base = Date.now(), shift = 0, cur = null, anim = 0, atBirth = null;
  function view(ms, q) { var s = E.sky(ms), a = E.angles(ms, q[1], q[2]); return { asc: a.asc, alt: E.sunAlt(ms, q[1], q[2]), p: s }; }
  function show(ms, q, tz) {
    cur = view(ms, q); clock.set(cur); var o = loc(ms, tz || 'JST'), n = si(cur.asc);
    $('#ckT').innerHTML = '<b>' + o.y + '年' + o.m + '月' + o.d + '日(' + o.w + ') ' + o.h + ':' + p2(o.i) + '</b><span>' + esc(q[0]) + 'の空</span>';
    $('#ckS').innerHTML = [['東からのぼる', n], ['太陽', si(cur.p.sun)], ['月', si(cur.p.moon)]].map(function (x) { return '<button type="button" data-s="' + x[1] + '"><i>' + x[0] + '</i>' + A.sg(x[1]) + '<b>' + S[x[1]].k + '</b></button>'; }).join('');
  }
  function tick() { if (!anim && !atBirth) show(base + shift * 6e4, TOK); }
  tick(); setInterval(function () { if (!shift && !atBirth && !document.hidden) { base = Date.now(); tick(); } }, 20000);
  $('#ckR').addEventListener('input', function () { atBirth = null; if (!shift) base = Date.now(); shift = +this.value; tick(); $('#ckN').hidden = !shift; });
  $('#ckN').addEventListener('click', function () { atBirth = null; shift = 0; $('#ckR').value = 0; base = Date.now(); tick(); this.hidden = true; });
  function wind(c, done) {   // 生まれた瞬間まで巻きもどす
    var to = view(c.ms, c.q), fr = cur, sg = c.ms < Date.now() ? -1 : 1, N = { asc: 3, sun: 1, moon: 3, mercury: 2, venus: 2, mars: 1, jupiter: 1, saturn: 1, uranus: 0, neptune: 0, pluto: 0 }, dl = {}, t0 = 0, T = 2600;
    function de(a, b, k) { return sg > 0 ? E.rev(b - a) + 360 * N[k] : -(E.rev(a - b) + 360 * N[k]); }
    dl.asc = de(fr.asc, to.asc, 'asc'); MAIN.forEach(function (k) { dl[k] = N[k] ? de(fr.p[k], to.p[k], k) : E.dif(to.p[k], fr.p[k]); });
    atBirth = c;
    function end() { anim = 0; show(c.ms, c.q, c.tz); $('#ckN').hidden = false; done(); }
    if (CALM) return end(); anim = 1; $('#clockBox').classList.add('go');
    requestAnimationFrame(function fr2(now) {
      if (!t0) t0 = now; var x = Math.min(1, (now - t0) / T), e = x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, v = { asc: fr.asc + dl.asc * e, p: {}, alt: 0 };
      MAIN.forEach(function (k) { v.p[k] = E.rev(fr.p[k] + dl[k] * e); }); v.p.node = 0; var rel = E.rev(v.p.sun - v.asc); v.alt = x > .98 ? to.alt : Math.sin(-rel * Math.PI / 180) * 50; clock.set(v);
      if (x < 1) requestAnimationFrame(fr2); else { $('#clockBox').classList.remove('go'); end(); }
    });
    setTimeout(function () { if (anim) { t0 = -1e9; } }, T + 900);
  }

  // ---- 結果 ----
  var me = null, sys = 'placidus', bf = birthForm($('#bf')), res = $('#res');
  function spanOf(k, c) {   // 時刻がわからない日の、星座の移り変わり
    var a = si(E.lon(k, c.d0)), b = si(E.lon(k, c.d1 - 6e4)); if (a === b) return null; var g = E.ingress(k, c.d0, 1.01)[0]; return g ? { a: a, b: b, t: g.t } : null;
  }
  function trio(c) {
    var o = [['sun', '太陽', '目ざす自分', 'sun'], ['moon', '月', '心の素顔', 'moon'], ['asc', 'のぼる星座(ASC)', '人から見た印象', 'asc']];
    return '<div class="trio">' + o.map(function (x) {
      var k = x[0], l = k === 'asc' ? (c.h ? c.h.asc : null) : c.p[k].lon, sp = !c.b.t && k !== 'asc' ? spanOf(k, c) : null;
      if (l == null) return '<article class="tc off"><p class="tl"><b>' + x[1] + '</b>' + x[2] + '</p><div class="q">?</div><h3>時刻がわかると、出せます</h3><p>生まれた瞬間に、東の地平線からのぼっていた星座です。約2時間で次の星座にかわるので、時刻が必要です。母子手帳に書かれていることが多いですよ。</p></article>';
      if (sp) return '<article class="tc" style="--c:' + S[sp.a].c + '"><p class="tl"><b>' + x[1] + '</b>' + x[2] + '</p><div class="duo">' + A.medal(sp.a) + A.medal(sp.b) + '</div><h3>' + S[sp.a].k + 'か、' + S[sp.b].k + '</h3><p>この日の' + hm(sp.t, c.tz) + 'に、' + x[1] + 'が星座をうつりました。それより前の生まれなら' + S[sp.a].k + '、あとなら' + S[sp.b].k + 'です。</p><p><b>' + S[sp.a].k + '</b> ' + S[sp.a][x[3]] + '</p><p><b>' + S[sp.b].k + '</b> ' + S[sp.b][x[3]] + '</p></article>';
      var i = si(l), s = S[i]; return '<article class="tc" style="--c:' + s.c + '"><p class="tl"><b>' + x[1] + '</b>' + x[2] + '</p>' + A.medal(i) + '<h3>' + s.k + '<small>' + dg(l) + '</small></h3><p>' + s[x[3]] + '</p>' + (k === 'sun' ? '<dl><dt>いいところ</dt><dd>' + s.up + '</dd><dt>つまずきやすいところ</dt><dd>' + s.trip + '</dd></dl>' : k === 'moon' ? '<dl><dt>ほっとするとき</dt><dd>' + s.ma[0] + '</dd><dt>ゆれやすいとき</dt><dd>' + s.ma[1] + '</dd></dl>' : '<dl><dt>一歩めの出しかた</dt><dd>' + s.ma[2] + '</dd><dt>誤解されやすいところ</dt><dd>' + s.ma[3] + '</dd></dl>') + '<button type="button" class="more" data-s="' + i + '">' + s.k + 'をくわしく</button></article>';
    }).join('') + '</div>';
  }
  function reading(c, k) {
    if (k === 'asc') return '';
    var x = c.p[k], i = si(x.lon), s = S[i], p = P[k], key = { sun: 'sun', moon: 'moon', mercury: 'mer', venus: 'ven', mars: 'mar', jupiter: 'jup', saturn: 'sat' }[k], o = '';
    o += '<div class="rh"><svg viewBox="-34 -34 68 68" aria-hidden="true">' + CK.orb(k, 20) + '</svg><div><p>' + p.g + '</p><h3>' + p.k + 'が、' + s.k + '<small>' + dg(x.lon) + '</small></h3></div></div>';
    if (key) o += '<p>' + s[key] + '</p>'; else if (k === 'node') o += '<p>' + s.w + 'ことを、これから育てていく配置、と読みます。反対がわの' + S[(i + 6) % 12].k + 'は、もう持っている力です。</p>';
    else { o += '<p>' + p.t + '</p><p class="small">' + gen(k, c.ms) + '</p>'; }
    if (x.house != null) o += '<p class="hs"><b>' + (x.house + 1) + '</b><span>第' + (x.house + 1) + 'ハウス「' + HS[x.house].n + '」。' + p.d + 'が、「' + HS[x.house].p + '」の場面で出やすい、と読みます。</span></p>';
    if (x.retro) o += '<p class="hs rt"><b>←</b><span>生まれた日、' + p.k + 'は逆行中でした。その力が、まず自分の内がわへ向かう、と読まれます。</span></p>';
    var as = CK.aspects(c.p, MAIN).filter(function (q) { return q.a === k || q.b === k; }).slice(0, 3);
    if (as.length) o += '<ul class="ra">' + as.map(function (q) { var z = q.a === k ? q.b : q.a; return '<li style="--c:' + q.t.c + '">' + A.ag(q.t.a) + P[z].k + 'と' + q.t.j + '(' + q.t.a + '°)</li>'; }).join('') + '</ul>';
    return o;
  }
  function gen(k, ms) {   // 世代の星: その星座にいた期間
    var s = si(E.lon(k, ms)), st = 60 * DAY, a = ms, b = ms, n = 0; while (si(E.lon(k, a)) === s && n++ < 260) a -= st; n = 0; while (si(E.lon(k, b)) === s && n++ < 260) b += st;
    return P[k].k + 'が' + S[s].k + 'にいたのは、' + loc(a + st / 2).y + '年ごろから' + loc(b - st / 2).y + '年ごろ。同じ世代の人は、みんなこの配置です。';
  }
  function table(c) {
    return '<table class="pt"><thead><tr><th scope="col">天体</th><th scope="col">星座</th><th scope="col">度数</th>' + (c.h ? '<th scope="col">部屋</th>' : '') + '</tr></thead><tbody>' + PO.map(function (k) { var x = c.p[k], i = si(x.lon); return '<tr data-r="' + k + '"><th scope="row"><button type="button">' + A.pg(k) + P[k].k + '</button></th><td>' + A.sg(i) + S[i].k + '</td><td class="nu">' + dg(x.lon) + (x.retro ? '<em>逆行</em>' : '') + '</td>' + (c.h ? '<td class="nu">' + (x.house + 1) + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table>';
  }
  function balance(c) {
    var w = { sun: 3, moon: 3, mercury: 2, venus: 2, mars: 2, jupiter: 1, saturn: 1, uranus: .5, neptune: .5, pluto: .5 }, el = { '火': 0, '地': 0, '風': 0, '水': 0 }, mo = { '活動': 0, '不動': 0, '柔軟': 0 }, t = 0;
    MAIN.forEach(function (k) { var s = S[si(c.p[k].lon)]; el[s.el] += w[k]; mo[s.md] += w[k]; t += w[k]; }); if (c.h) { var s = S[si(c.h.asc)]; el[s.el] += 3; mo[s.md] += 3; t += 3; }
    function top(o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }); } var e = top(el), m = top(mo), low = e[3];
    var M = { '活動': '#E8674A', '不動': '#4F9A98', '柔軟': '#A583C9' };
    function bar(o, c) { return '<div class="bar">' + Object.keys(o).map(function (k) { return o[k] ? '<i style="flex:' + o[k] + ';--c:' + c(k) + '"><b>' + k + '</b></i>' : ''; }).join('') + '</div>'; }
    return '<div class="card"><h4>火・地・風・水の、つり合い</h4>' + bar(el, function (k) { return window.EL[k].c; }) + '<p><b>いちばん多いのは「' + e[0] + '」。</b>' + window.EL[e[0]].t + '</p><p class="small">' + e[0] + 'の星座にいるのは、' + MAIN.filter(function (k) { return S[si(c.p[k].lon)].el === e[0]; }).map(function (k) { return P[k].k; }).concat(c.h && S[si(c.h.asc)].el === e[0] ? ['のぼる星座'] : []).join('・') + '。</p>' + (el[low] / t < .06 ? '<p><b>少ないのは「' + low + '」。</b>' + window.EL[low].no + '</p>' : '') + '</div><div class="card"><h4>はじめる・続ける・変わる</h4>' + bar(mo, function (k) { return M[k]; }) + '<p><b>' + m[0] + 'の星座が多め。</b>' + window.MD[m[0]].t + '</p><p class="old"><span class="lab l1">テトラビブロス</span>' + m[0] + 'の星座の心は、「' + window.MD[m[0]].soul + '」。</p></div>';
  }
  function extras(c) {
    var o = '', e = E.rev(c.p.moon.lon - c.p.sun.lon), n = Math.floor(e / 45), f = window.PH[n];
    o += '<div class="card mo"><svg viewBox="-32 -32 64 64" aria-hidden="true">' + CK.moon(26, e) + '</svg><div><h4>' + f[0] + 'の生まれ</h4><p>' + f[1] + (c.b.t ? '' : '<span class="small">(正午の月で見ています)</span>') + '</p></div></div>';
    if (c.h) { var day = c.alt > -.83; o += '<div class="card mo"><svg viewBox="-32 -32 64 64" aria-hidden="true">' + (day ? CK.sun(18) : '<circle r="28" fill="#2D3266" stroke="#2A2321" stroke-width="2.4"/><circle cx="-10" cy="-8" r="2" fill="#FBE58F"/><circle cx="9" cy="-14" r="2.6" fill="#FBE58F"/><circle cx="4" cy="8" r="2" fill="#FBE58F"/><circle cx="-12" cy="12" r="2.4" fill="#FBE58F"/>') + '</svg><div><h4>' + (day ? '昼' : '夜') + 'の生まれ</h4><p>昔の本では、' + (day ? '昼は太陽・木星・土星が力をもつ時間。はっきりした目標が、助けになります。' : '夜は月・金星・火星が力をもつ時間。気持ちや好みを頼りにして、よい道に出ます。') + '</p></div></div>';
      var r = S[si(c.h.asc)], k = r.r2 || r.r, q = c.p[k]; o += '<div class="card mo"><svg viewBox="-32 -32 64 64" aria-hidden="true">' + CK.orb(k, 20) + '</svg><div><h4>案内役は、' + P[k].k + '</h4><p>のぼる星座' + r.k + 'を受けもつ天体です。' + S[si(q.lon)].k + '、第' + (q.house + 1) + 'ハウス「' + HS[q.house].n + '」にいるので、「' + HS[q.house].p + '」が、人生の入口になりやすい、と読みます。</p></div></div>'; }
    pats(c).forEach(function (x) { o += '<div class="card mo"><svg viewBox="-32 -32 64 64" aria-hidden="true">' + x[0] + '</svg><div><h4>' + x[1] + '</h4><p>' + x[2] + '</p></div></div>'; });
    return o;
  }
  function pats(c) {
    var o = [], cnt = {}, K = '#2A2321'; MAIN.forEach(function (k) { var i = si(c.p[k].lon); (cnt[i] = cnt[i] || []).push(k); });
    Object.keys(cnt).forEach(function (i) { if (cnt[i].length >= 4 || (cnt[i].length === 3 && (cnt[i][0] === 'sun' || cnt[i][0] === 'moon') && OLD7.indexOf(cnt[i][2]) >= 0)) o.push([A.medal(+i).replace(/^<svg[^>]*>/, '<g transform="scale(.5)">').replace(/<\/svg>$/, '</g>'), S[i].k + 'に、' + cnt[i].length + 'つ集まる', cnt[i].map(function (k) { return P[k].k; }).join('・') + '。ひとつの星座に天体が集まることを、ステリウムとよびます。「' + S[i].w + '」ことに、力が集中します。']); });
    var L = CK.aspects(c.p, MAIN), g = function (a, b, d) { return L.some(function (x) { return x.t.a === d && ((x.a === a && x.b === b) || (x.a === b && x.b === a)); }); }, tr = null, ts = null;
    MAIN.forEach(function (a, i) { MAIN.forEach(function (b, j) { if (j <= i) return; MAIN.forEach(function (d, k) { if (k > j && !tr && g(a, b, 120) && g(b, d, 120) && g(a, d, 120)) tr = [a, b, d]; if (!ts && d !== a && d !== b && g(a, b, 180) && g(a, d, 90) && g(b, d, 90)) ts = [a, b, d]; }); }); });
    function nm(x) { return x.map(function (k) { return P[k].k; }).join('・'); }
    if (tr) o.push(['<path d="M0 -26L23 16H-23Z" fill="#BFE3DF" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>', '大きな三角がある', nm(tr) + 'が正三角形をつくっています(グランドトライン)。生まれつき、すらすらできることがあるはず。ほめられたことを、思い出してみて。']);
    if (ts) o.push(['<path d="M-26 -12H26L0 18Z" fill="#F7C9BC" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>', 'T字の形がある', nm(ts) + 'が直角三角形をつくっています(Tスクエア)。いつも少し忙しく、だからこそ前へ進む形。力が集まるのは、' + P[ts[2]].k + 'です。']);
    return o.slice(0, 3);
  }
  function aspText(x) {
    var q = { c: 0, s: 1, h: 2 }[x.t.q], t = window.PAIR[x.a + '-' + x.b]; if (t) return t[q];
    if (OLD7.indexOf(x.a) < 0) return '世代で共有する角度。同じころに生まれた人は、みんな持っています。';
    return P[x.a].d + 'に、' + ({ uranus: '天王星の「新しさ」', neptune: '海王星の「夢」', pluto: '冥王星の「深さ」' })[x.b] + 'が加わる。' + window.OUT[x.b][q];
  }
  function aspList(c) { var L = CK.aspects(c.p, MAIN).filter(function (x) { return OLD7.indexOf(x.a) >= 0; }).slice(0, 8); return '<div class="asps">' + L.map(function (x) { return '<div class="asp" style="--c:' + x.t.c + '"><p class="ah">' + A.pg(x.a) + A.ag(x.t.a, 'ag') + A.pg(x.b) + '<b>' + P[x.a].k + 'と' + P[x.b].k + 'が、' + x.t.j + '</b><small>' + x.t.n + ' ' + x.t.a + '°(ずれ ' + x.orb.toFixed(1) + '°)</small></p><p>' + aspText(x) + '</p></div>'; }).join('') + '</div>'; }

  // ---- 人生の時計 ----
  function around(k, tg, c, yr, w) { var h = E.hits(k, tg, c.ms + (yr - w) * 365.2422 * DAY, w * 2 * 365.2422, k === 'saturn' ? 8 : 5); return h; }
  function life(c) {
    var o = [], i, h, b = c.p, Y = 365.2422 * DAY;
    for (i = 1; i <= 7; i++) { h = around('jupiter', b.jupiter.lon, c, i * 11.862, .9); if (h.length) o.push({ k: 'jupiter', h: h, n: '木星がもどる', t: ['はじめての、ひとめぐり。世界がひろがるころ。', '自分で選ぶことが、ふえるころ。', '次にのばしたいことを、決めるころ。', '人に教えることで、またひろがるころ。', '身軽になって、楽しみなおすころ。', '好きだったことに、もう一度出会うころ。', '分けあうよろこびが、ふえるころ。'][i - 1] }); }
    for (i = 1; i <= 3; i++) { h = around('saturn', b.saturn.lon, c, i * 29.457, 1.5); if (h.length) o.push({ k: 'saturn', h: h, n: '土星がもどる(サターンリターン)', t: ['大人の輪郭が、決まってくるころ。仕事や暮らしを見なおす人が多い、とされます。', '積み上げたものを、たしかめるころ。これからの荷物を、選びなおします。', '長い道のりを、ふりかえるころ。'][i - 1] }); }
    h = around('uranus', b.uranus.lon + 180, c, 41.5, 4.5); if (h.length) o.push({ k: 'uranus', h: h, n: '天王星が、向かいがわへ', t: '「このままでいいのかな」と思いやすいころ、とされます。やってみたかったことの、出番です。' });
    h = around('neptune', b.neptune.lon + 90, c, 41, 3.5); if (h.length) o.push({ k: 'neptune', h: h, n: '海王星が、直角の位置へ', t: '夢の形が、かわるころ。あいまいなままで、いい時期もあります。' });
    return o.map(function (x) { x.a = (x.h[0] - c.ms) / Y; x.z = (x.h[x.h.length - 1] - c.ms) / Y; return x; }).filter(function (x) { return x.a < 96; }).sort(function (p, q) { return p.a - q.a; });
  }
  function lifeHtml(c) {
    var L = life(c), Y = 365.2422 * DAY, now = (Date.now() - c.ms) / Y, nx = L.filter(function (x) { return x.z >= now; })[0], o = '<div class="lb" role="img" aria-label="0歳から96歳までの、天体のめぐり">';
    [0, 12, 24, 36, 48, 60, 72, 84, 96].forEach(function (a) { o += '<span class="ly" style="left:' + a / .96 + '%">' + a + '</span>'; });
    L.forEach(function (x) { o += '<i class="lm k-' + x.k + '" style="left:' + (x.a / .96).toFixed(1) + '%;--c:' + P[x.k].c + '">' + A.pg(x.k) + '</i>'; }); if (now > 0 && now < 96) o += '<i class="ln" style="left:' + (now / .96).toFixed(1) + '%"><b>いま</b></i>'; o += '</div>';
    o += '<ol class="ll">' + L.map(function (x) { var a = Math.floor(x.a), s = loc(x.h[0], c.tz), e = loc(x.h[x.h.length - 1], c.tz), w = s.y + '年' + s.m + '月' + (x.h.length > 1 ? '〜' + (e.y !== s.y ? e.y + '年' : '') + e.m + '月' : ''); return '<li class="' + (x === nx ? 'nx' : x.z < now ? 'ps' : '') + '">' + '<b>' + a + '歳</b><div><strong>' + A.pg(x.k) + x.n + '</strong><small>' + w + '</small><p>' + x.t + '</p></div></li>'; }).join('') + '</ol>'; return o;
  }
  function yearRoom(c) {
    var n = loc(Date.now(), 'JST'), b = c.b, age = n.y - b.y - (n.m * 100 + n.d < b.m * 100 + b.d ? 1 : 0); if (age < 0 || !c.h) return '';
    var h = age % 12, s = S[(si(c.h.asc) + h) % 12], k = s.r, q = c.p[k];
    return '<div class="card yr"><p class="yn"><b>' + (h + 1) + '</b>の部屋</p><div><h4>' + age + '歳のいまは、「' + HS[h].n + '」の年</h4><p>' + HS[h].p + 'に、光があたる一年とされます。受けもつ天体は、' + s.k + 'の' + P[k].k + '。生まれた図では' + S[si(q.lon)].k + 'にいます。</p><p class="small">2世紀の占星術師ヴェッティウス・ヴァレンスが使った「年ごとに、ひと部屋ずつ進む」数えかたです。1歳で2番め、12歳で1番めにもどります。</p></div></div>';
  }
  // ---- いまの空と、あなた ----
  var TR = {
    sun: ['に、光があたる数日。', 'に、日ざしのような応援。', 'が、ためされる数日。無理はせずに。'], mercury: ['について、話す、書く。ちょうどよいとき。', 'の、よい知らせやヒント。', 'のことで、行きちがいに注意。読みかえして。'],
    venus: ['に、うれしいことが重なる。', 'が、やわらかくほどける。', 'を、甘やかしすぎないように。'], mars: ['に、火がつく。体を動かすと、うまく使えます。', 'を、行動がうしろから押す。', 'が、せかされやすい。ひと呼吸おいて。'],
    jupiter: ['が、大きくひろがるとき。', 'に、追い風。受けとって、だいじょうぶ。', 'が、ふくらみすぎやすい。約束は、少なめに。'], saturn: ['に、宿題がとどく。時間をかけたものが、残ります。', 'が、地に足をつける。続けてきたことが形に。', 'に、重しがのるとき。休みながら、ひとつずつ。'],
    uranus: ['に、新しい風。予定どおりでなくて、いい。', 'に、思いがけない抜け道。', 'が、ゆさぶられる。変えたかったところから。'], neptune: ['の、輪郭がぼやける。夢を見るには、よいとき。', 'に、想像の力がしみこむ。', 'が、かすみやすい。大事なことは、書いて残して。'],
    pluto: ['が、深いところから変わっていく。', 'に、底力がわく。', 'を、手放すかどうか。急いで決めなくて、いい。']
  };
  function transits(c) {
    var now = Date.now(), s = E.sky(now), o = [], tg = {}; OLD7.forEach(function (k) { if (k === 'moon' && !c.b.t) return; tg[k] = [c.p[k].lon, P[k].k, P[k].d]; }); if (c.h) { tg.asc = [c.h.asc, 'のぼる星座(ASC)', '人に見せる顔']; tg.mc = [c.h.mc, '空のてっぺん(MC)', '社会での役割']; }
    MAIN.forEach(function (k) { if (k === 'moon') return; var ob = { sun: 1.5, mercury: 1.5, venus: 1.5, mars: 1.8 }[k] || 1.6; Object.keys(tg).forEach(function (t) { AS.forEach(function (a) { if (a.a === 60 && MAIN.indexOf(k) < 4) return; var d = Math.abs(E.sep(s[k], tg[t][0]) - a.a); if (d > ob) return; var best = null; [a.a, -a.a].forEach(function (g) { E.hits(k, tg[t][0] + g, now - 45 * DAY, 90, MAIN.indexOf(k) < 5 ? 1 : 3).forEach(function (h) { if (best == null || Math.abs(h - now) < Math.abs(best - now)) best = h; }); }); o.push({ k: k, t: tg[t], a: a, d: d, h: best, w: MAIN.indexOf(k) }); }); }); });
    o.sort(function (a, b) { return b.w - a.w || a.d - b.d; }); var mh = si(s.moon), out = '<p class="now-m">いま、月は<b>' + S[mh].k + '</b>' + (c.h ? 'で、あなたの第' + (E.houseOf(s.moon, c.h.cusp) + 1) + 'ハウス「' + HS[E.houseOf(s.moon, c.h.cusp)].n + '」を通っています。' : 'にいます。') + '心が「' + S[mh].w + '」ことに向きやすい、二日半です。</p>';
    return out + (o.length ? '<ul class="tr">' + o.slice(0, 7).map(function (x) { return '<li style="--c:' + x.a.c + '"><span class="tg">' + A.pg(x.k) + A.ag(x.a.a, 'ag') + '</span><div><b>空の' + P[x.k].k + 'が、あなたの' + x.t[1] + 'と' + x.a.j + '</b><p>' + x.t[2] + TR[x.k][{ c: 0, s: 1, h: 2 }[x.a.q]] + '</p>' + (x.h ? '<small>ぴったりになる日 ' + mdw(x.h) + '</small>' : '') + '</div></li>'; }).join('') + '</ul>' : '<p>きょうは、大きな角度はありません。静かな空です。</p>');
  }
  // ---- 計算の説明 ----
  var IAU = [['おひつじ座', 28.69], ['おうし座', 53.42], ['ふたご座', 90.15], ['かに座', 117.99], ['しし座', 138.04], ['おとめ座', 173.86], ['てんびん座', 217.82], ['さそり座', 241.05], ['へびつかい座', 247.64], ['いて座', 266.24], ['やぎ座', 299.66], ['みずがめ座', 327.49], ['うお座', 351.66]];
  function pre(ms) { return (ms - 946728e6) / (365.25 * DAY) * .013969; }
  function real(l, ms) { l = E.rev(l - pre(ms)); var r = 'うお座'; IAU.forEach(function (x) { if (l >= x[1]) r = x[0]; }); return r; }
  function why(c) {
    var i = si(c.p.sun.lon), a = E.hits('sun', i * 30, c.ms - 33 * DAY, 34)[0], z = E.hits('sun', i * 30 + 30, c.ms - DAY, 33)[0], n = '';
    function t(m) { var o = loc(m, c.tz); return o.m + '月' + o.d + '日 ' + o.h + ':' + p2(o.i); }
    var near = Math.min(Math.abs(c.ms - a), Math.abs(z - c.ms)) < 1.2 * DAY;
    n += '<li><b>太陽の星座</b>この年、太陽が' + S[i].k + 'にいたのは、' + t(a) + 'から、' + t(z) + 'まで。' + (near ? '<strong>境目のすぐ近くの生まれです。</strong>雑誌の日づけ表では、となりの星座になっていることがあります。' : '') + '</li>';
    n += '<li><b>夜空では</b>同じ日、太陽の後ろにあった本物の星座は、' + real(c.p.sun.lon, c.ms) + '。占いの星座と夜空の星座は、<a href="#zure">いまでは、ずれています</a>。</li>';
    if (c.h) n += '<li><b>のぼる星座</b>' + esc(c.b.p) + 'の緯度・経度と、' + c.b.t + 'の恒星時から計算しました。時刻が4分ちがうと、およそ1度うごきます。' + (c.h.asc % 30 < 2 || c.h.asc % 30 > 28 ? '<strong>境目の近くなので、数分のちがいで、となりの星座になります。</strong>' : '') + '</li>'; if (tzOff(c.ms, c.tz) === 600 && c.tz === 'JST') n += '<li><b>夏時刻</b>この日の日本は、時計を1時間進めていました。その分をもどして計算しています。</li>'; if (c.tz !== 'JST') n += '<li><b>時差</b>' + esc(c.b.p) + 'の、その日の時差(世界時から' + (tzOff(c.ms, c.tz) >= 0 ? '+' : '−') + (Math.abs(tzOff(c.ms, c.tz)) / 60).toFixed(1).replace('.0', '') + '時間)で計算しました。</li>';
    return '<ul class="why">' + n + '</ul>';
  }
  var SYS = [['placidus', 'プラシーダス', 'いま、いちばんよく使われる分けかた。のぼるのにかかる時間で、部屋を分けます。'], ['whole', 'ホールサイン', '古代の分けかた。のぼる星座を、まるごと1番めの部屋にします。'], ['equal', 'イコール', 'のぼる点から、30度ずつ、きっちり分けます。']];
  function drawChart() {
    if (me.h) { var q = me.q; me.h = E.houses(me.ms, q[1], q[2], sys); PO.forEach(function (k) { me.p[k].house = E.houseOf(me.p[k].lon, me.h.cusp); }); }
    $('#wh').innerHTML = CK.wheel(me, { label: 'あなたのホロスコープ' }); $('#pt').innerHTML = table(me); if (me.h) { $$('#sys .chip').forEach(function (b) { b.classList.toggle('on', b.dataset.y === sys); b.setAttribute('aria-pressed', b.dataset.y === sys); }); $('#sysN').textContent = me.h.sys !== sys ? '緯度が高い場所では、この分けかたが使えないので、イコールで出しています。' : SYS.filter(function (x) { return x[0] === sys; })[0][2]; }
    pick($('#rd').dataset.k || 'sun');
  }
  function pick(k) { $('#rd').dataset.k = k; $('#rd').innerHTML = reading(me, k); $$('#wh .pg').forEach(function (g) { g.classList.toggle('on', g.dataset.k === k); }); $$('#pt tr').forEach(function (g) { g.classList.toggle('on', g.dataset.r === k); }); $$('#wh .al').forEach(function (g) { g.classList.toggle('dim', g.dataset.p.split(' ').indexOf(k) < 0); }); }
  function title(c) { var s = S[si(c.p.sun.lon)], m = S[si(c.p.moon.lon)], v = !c.b.t && spanOf('sun', c), u = !c.b.t && spanOf('moon', c); return v ? '星座の境目に、生まれた人。' : u ? s.w + '人。' : s === m ? '心も光も、' + s.w + '人。' : m.w + '心で、' + s.w + '人。'; }
  function render(c, quiet) {
    me = c; var b = c.b;
    res.innerHTML = '<div class="r-h"><p class="kicker">Your Sky</p><h2>' + title(c) + '</h2><p class="r-s">' + b.y + '年' + b.m + '月' + b.d + '日 ' + (b.t || '時刻不明(正午で計算)') + '・' + esc(b.p) + '<button type="button" class="linkbtn" id="redo">入れなおす</button></p></div>' + trio(c) +
      '<div class="block"><h3 class="h3"><span class="en">Chart</span>生まれた瞬間の、空の地図</h3><p class="note">' + (c.h ? '左の端が東の地平線。上半分は空の上、下半分は地面の下です。' : '時刻がわからないので、部屋(ハウス)のない図です。') + '天体を押すと、読みが出ます。</p><div class="chart"><div><div id="wh" class="wh"></div>' + (c.h ? '<div class="sys" id="sys" role="group" aria-label="部屋の分けかた">' + SYS.map(function (x) { return '<button type="button" class="chip" data-y="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><p class="small" id="sysN"></p>' : '') + '<ul class="lg"><li><i style="background:#2C8C86"></i>助けあう角度</li><li><i class="ds"></i>張りあう角度</li></ul></div><div><div id="rd" class="rd" aria-live="polite"></div><div id="pt"></div></div></div></div>' +
      '<div class="block"><h3 class="h3"><span class="en">Character</span>図ぜんたいの、かたむき</h3><div class="grid2">' + balance(c) + '</div><div class="grid2 g3">' + extras(c) + '</div></div>' +
      '<div class="block"><h3 class="h3"><span class="en">Aspects</span>天体どうしの、角度</h3><p class="note">ぴったりに近い順に、おもなものを出しています。' + (c.h ? '' : '月は1日に13度ほど動くので、月の角度は正午の位置での目安です。') + '</p>' + aspList(c) + '</div>' +
      '<div class="block"><h3 class="h3"><span class="en">Today</span>いまの空と、あなた</h3>' + transits(c) + yearRoom(c) + '</div>' +
      '<div class="block"><h3 class="h3"><span class="en">Life Clock</span>人生の時計</h3><p class="note">天体が、生まれた日の場所にもどってくるころ。占星術では、ひと区切りの時期とされます。</p>' + lifeHtml(c) + '</div>' +
      '<div class="block"><h3 class="h3"><span class="en">Why</span>どうして、この星座?</h3>' + why(c) + '</div>' +
      '<div class="acts"><button type="button" class="btn" id="save">画像を保存</button><button type="button" class="btn btn-ghost" id="copy">結果をコピー</button><button type="button" class="btn btn-ghost" id="toAi">相性を見る</button><button type="button" class="linkbtn" id="del">この端末の記録を消す</button></div><p class="msg" id="rmsg" aria-live="polite"></p>';
    res.hidden = false; drawChart(); people(); strip();
    if (!quiet) { var h = $('.r-h', res); h.setAttribute('tabindex', '-1'); h.scrollIntoView({ behavior: CALM ? 'auto' : 'smooth', block: 'start' }); h.focus({ preventScroll: true }); }
  }
  $('#form').addEventListener('submit', function (e) { e.preventDefault(); if (anim) return; var b = bf.get(); if (typeof b === 'string') { $('#err').textContent = b; return; } $('#err').textContent = ''; store('uaim_astro_me_v1', b); var c = born(b, sys), box = $('#clockBox'), r = box.getBoundingClientRect(); if (r.top < -80 || r.bottom > innerHeight + 220) box.scrollIntoView({ behavior: CALM ? 'auto' : 'smooth', block: 'center' }); wind(c, function () { setTimeout(function () { render(c); }, CALM ? 0 : 700); }); });
  res.addEventListener('click', function (e) {
    var t = e.target, g = t.closest('.pg'), r = t.closest('tr[data-r]'), y = t.closest('#sys .chip'), b = t.closest('button');
    if (g) return pick(g.dataset.k); if (r) return pick(r.dataset.r); if (y) { sys = y.dataset.y; return drawChart(); } if (!b) return;
    if (b.id === 'redo') { $('#start').scrollIntoView({ behavior: CALM ? 'auto' : 'smooth' }); $('.fy').focus({ preventScroll: true }); }
    if (b.id === 'del') { store('uaim_astro_me_v1', null); store('uaim_astro_people_v1', null); FOLK = []; me = null; res.hidden = true; res.innerHTML = ''; bf.clear(); people(); $('#ckN').click(); $('#start').scrollIntoView(); }
    if (b.id === 'toAi') $('#ai').scrollIntoView({ behavior: CALM ? 'auto' : 'smooth' });
    if (b.id === 'copy') { var s = '太陽 ' + S[si(me.p.sun.lon)].k + ' / 月 ' + S[si(me.p.moon.lon)].k + (me.h ? ' / ASC ' + S[si(me.h.asc)].k : '') + '\n「' + title(me) + '」\nhttps://spirit.u-aim.com/apps/astro/'; (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(function () { $('#rmsg').textContent = 'コピーしました。生年月日は入っていません。'; }, function () { $('#rmsg').textContent = 'コピーできませんでした。'; }); }
    if (b.id === 'save') save();
  });
  function key(e, f) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }
  res.addEventListener('keydown', function (e) { var g = e.target.closest && e.target.closest('.pg'); if (g) key(e, function () { var k = g.dataset.k; pick(k); }); });

  // ---- 画像 ----
  function img(svg) { return new Promise(function (ok, ng) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = ng; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }); }
  function save() {
    var c = me, n = 'xmlns="http://www.w3.org/2000/svg" ', w = CK.wheel(c, {}).replace('<svg ', '<svg ' + n + 'width="880" height="855" ').replace('</svg>', '<style>text{font-family:sans-serif;font-weight:700;font-size:14px}.ax{fill:#fff;font-size:15px}.al{opacity:.8}</style></svg>'), L = [['太陽', si(c.p.sun.lon)], ['月', si(c.p.moon.lon)]]; if (c.h) L.push(['ASC', si(c.h.asc)]);
    $('#rmsg').textContent = '画像をつくっています…';
    Promise.all([img(w)].concat(L.map(function (x) { return img(A.medal(x[1], 200).replace('<svg ', '<svg ' + n)); })).concat(document.fonts ? [document.fonts.load('900 40px "Zen Kaku Gothic New"', title(c)), document.fonts.load('40px Shrikhand', 'Myon')] : [])).then(function (I) {
      var v = document.createElement('canvas'), x = v.getContext('2d'), F = '"Zen Kaku Gothic New","Hiragino Sans",sans-serif'; v.width = 1080; v.height = 1440; x.fillStyle = '#FBF3DF'; x.fillRect(0, 0, 1080, 1440); x.fillStyle = '#1F4E5A'; x.fillRect(0, 0, 1080, 190);
      x.textAlign = 'center'; x.fillStyle = '#fff'; var z = 58; do { x.font = '900 ' + z + 'px ' + F; z -= 2; } while (x.measureText(title(c)).width > 980); x.fillText(title(c), 540, 118); x.drawImage(I[0], 100, 205); var W = 1080 / L.length;
      L.forEach(function (q, i) { var cx = W * i + W / 2; x.drawImage(I[1 + i], cx - 75, 1075, 150, 150); x.fillStyle = '#2A2321'; x.font = '900 24px ' + F; x.fillText(q[0], cx, 1262); x.font = '900 34px ' + F; x.fillText(S[q[1]].k, cx, 1306); });
      x.fillStyle = '#2A2321'; x.fillRect(0, 1352, 1080, 88); x.fillStyle = '#F5D66D'; x.font = '34px Shrikhand,Georgia,serif'; x.textAlign = 'left'; x.fillText('Myon', 50, 1408); x.fillStyle = '#fff'; x.font = '700 24px ' + F; x.textAlign = 'right'; x.fillText('西洋占星術  spirit.u-aim.com/apps/astro', 1030, 1405);
      v.toBlob(function (bl) { var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'myon-horoscope.png'; a.click(); $('#rmsg').textContent = '保存しました。生年月日は入っていません。'; }, 'image/png');
    }).catch(function () { $('#rmsg').textContent = '画像をつくれませんでした。画面の写真で残してください。'; });
  }

  // ---- 空の予定 ----
  var skyDone = false;
  function skyPlan() {
    if (skyDone) return; skyDone = true; var now = Date.now(), s = E.sky(now), rt = MAIN.filter(function (k) { return k !== 'sun' && k !== 'moon' && E.speed(k, now) < 0; });
    $('#skyNow').innerHTML = MAIN.map(function (k) { var i = si(s[k]); return '<button type="button" class="sn" data-s="' + i + '"><svg viewBox="-30 -30 60 60" aria-hidden="true">' + (k === 'moon' ? CK.moon(18, E.rev(s.moon - s.sun)) : CK.orb(k, 17)) + '</svg><span>' + P[k].k + (rt.indexOf(k) >= 0 ? '<em>逆行</em>' : '') + '</span><b>' + S[i].k + '</b><small>' + dg(s[k]) + '</small></button>'; }).join('');
    var V = E.voids(now, 12);
    $('#void').innerHTML = V.slice(0, 5).map(function (v) { var on = now >= v.a && now < v.b; return '<li' + (on ? ' class="on"' : '') + '><b>' + mdw(v.a) + ' ' + hm(v.a) + '</b><span>〜 ' + (md(v.a) === md(v.b) ? '' : mdw(v.b) + ' ') + hm(v.b) + '</span><small>' + (on ? 'いま、ボイド中。' : '') + '月が' + S[v.s].k + 'へ</small></li>'; }).join('');
    var L = []; ['sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'].forEach(function (k) { E.ingress(k, now, 100).forEach(function (x) { L.push({ t: x.t, i: '<svg viewBox="-30 -30 60 60" aria-hidden="true">' + CK.orb(k, 17) + '</svg>', n: P[k].k + 'が、' + S[x.s].k + 'へ' + (x.back ? 'もどる' : ''), d: k === 'sun' ? S[x.s].k + '生まれの季節。「' + S[x.s].w + '」の30日。' : P[k].g + 'が、「' + S[x.s].w + '」ことに向くとされます。' }); }); });
    ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'].forEach(function (k) { E.stations(k, now, 100).forEach(function (x) { L.push({ t: x.t, i: '<svg viewBox="-30 -30 60 60" aria-hidden="true">' + CK.orb(k, 17) + '</svg>', n: P[k].k + 'の逆行が、' + (x.r ? 'はじまる' : 'おわる'), d: x.r ? P[k].g + 'を、見なおす時期とされます。' : '見なおしたことを、進める番です。' }); }); });
    E.phases(now, 8).forEach(function (x) { if (x.t > now + 100 * DAY) return; var i = si(E.lon('moon', x.t)); L.push({ t: x.t, i: '<svg viewBox="-30 -30 60 60" aria-hidden="true">' + CK.moon(18, x.full ? 180 : 0) + '</svg>', n: S[i].k + 'の' + (x.full ? '満月' : '新月'), d: x.full ? '「' + S[i].w + '」ことの、実りを見る夜。' : '「' + S[i].w + '」ことを、はじめるのによいとされます。' }); });
    L.sort(function (a, b) { return a.t - b.t; }); var mo = '', o = ''; L.forEach(function (x) { var q = loc(x.t), h = q.y + '年' + q.m + '月'; if (h !== mo) { o += (mo ? '</ol>' : '') + '<h4>' + h + '</h4><ol>'; mo = h; } o += '<li>' + x.i + '<b>' + q.d + '日<small>(' + q.w + ') ' + q.h + ':' + p2(q.i) + '</small></b><div><strong>' + x.n + '</strong><p>' + x.d + '</p></div></li>'; }); $('#plan').innerHTML = o + '</ol>';
    // 逆行の帯
    var n0 = loc(now), a0 = Date.UTC(n0.y, n0.m - 1, 1) - 9 * HR, a1 = Date.UTC(n0.y, n0.m + 11, 1) - 9 * HR, W0 = a1 - a0, r = '<div class="rb"><div class="rm">'; for (var m = 0; m < 12; m++) r += '<span>' + ((n0.m - 1 + m) % 12 + 1) + '月</span>'; r += '</div>';
    ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'].forEach(function (k) { var st = E.stations(k, a0, W0 / DAY), on = E.speed(k, a0) < 0 ? a0 : null, bars = '', ds = []; st.concat([{ t: a1, end: 1 }]).forEach(function (x) { if (x.r) on = x.t; else if (on != null) { bars += '<i style="left:' + ((on - a0) / W0 * 100).toFixed(1) + '%;width:' + ((x.t - on) / W0 * 100).toFixed(1) + '%;--c:' + P[k].c + '"></i>'; ds.push((on === a0 ? '' : md(on)) + '〜' + (x.end ? '' : md(x.t))); on = null; } }); r += '<div class="rr"><b>' + A.pg(k) + P[k].k + '</b><div class="rt2">' + bars + '</div><small>' + (ds.join('、') || 'なし') + '</small></div>'; });
    $('#retro').innerHTML = r + '<u style="--x:' + ((now - a0) / W0).toFixed(4) + '"></u></div>';
  }

  // ---- 12星座 ----
  function days(i) { var y = loc(Date.now()).y, a = E.hits('sun', i * 30, Date.UTC(y, 0, 1), 366)[0], z = E.hits('sun', (i * 30 + 30) % 360, a + 20 * DAY, 20)[0]; return [a, z]; }
  $('#signs').innerHTML = S.map(function (s, i) { return '<button type="button" class="sg" data-s="' + i + '" style="--c:' + s.c + '">' + A.medal(i) + '<b>' + s.k + '</b><small>' + s.w + '</small><i>' + s.el + '・' + s.md + '</i></button>'; }).join('');
  var dlg = $('#dlg'), dI = 0;
  function openSign(i) {
    var s = S[i], d = days(i), o = (i + 6) % 12, rr = P[s.r].k + (s.r2 ? '(いまは' + P[s.r2].k + ')' : ''); dI = i;
    $('#dlgB').innerHTML = '<div class="dh" style="--c:' + A.BG[i] + '">' + A.medal(i) + '<div><p class="en">' + s.e + '</p><h2 id="dt">' + s.k + '<small>' + s.kj + '</small></h2><p>' + s.w + '星座</p></div></div><div class="db"><dl class="fx"><div><dt>元素</dt><dd>' + s.el + '</dd></div><div><dt>区分</dt><dd>' + s.md + '</dd></div><div><dt>受けもつ天体</dt><dd>' + rr + '</dd></div><div><dt>今年の期間</dt><dd>' + md(d[0]) + '〜' + md(d[1]) + '</dd></div></dl>' +
      '<div class="vo v3"><h3>いまの占いでは</h3><p>' + s.sun + '</p><h4>いいところ</h4><p>' + s.up + '</p><h4>つまずきやすいところ</h4><p>' + s.trip + '</p></div><details class="oth"><summary>ほかの天体が' + s.k + 'にあると</summary><dl>' + [['moon', 'moon'], ['mercury', 'mer'], ['venus', 'ven'], ['mars', 'mar'], ['jupiter', 'jup'], ['saturn', 'sat']].map(function (x) { return '<dt>' + A.pg(x[0]) + P[x[0]].k + '</dt><dd>' + s[x[1]] + '</dd>'; }).join('') + '<dt>ASC</dt><dd>' + s.asc + '</dd></dl></details>' +
      '<div class="vo v1"><h3>『テトラビブロス』では</h3><p>2世紀の学者プトレマイオスは、星座を「天気」でも読みました。' + s.k + 'ぜんたいの天気は、「' + s.old + '」。' + s.md + 'の星座の心は、「' + window.MD[s.md].soul + '」としています。</p></div><div class="vo v2"><h3>空と、季節では</h3><p>' + s.se + '。太陽がこの星座に入るのは、今年は' + md(d[0]) + 'の' + hm(d[0]) + '(日本時間)。</p><p>いま、その日の太陽の後ろに見えるはずの本物の星座は、' + real(i * 30 + 1, Date.now()) + 'です。</p></div><h3 class="dm">神話</h3><p>' + s.my + '</p><p class="dl"><button type="button" class="chip" data-s="' + (i + 11) % 12 + '">← ' + S[(i + 11) % 12].k + '</button><button type="button" class="chip" data-s="' + o + '">向かいは ' + S[o].k + '</button><button type="button" class="chip" data-s="' + (i + 1) % 12 + '">' + S[(i + 1) % 12].k + ' →</button></p></div>';
    if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; $('#dlgB').scrollTop = 0;
  }
  function openPl(k) {
    var p = P[k], now = Date.now(), i = si(E.lon(k, now));
    $('#dlgB').innerHTML = '<div class="dh" style="--c:' + p.c + '55"><svg class="md" viewBox="-40 -40 80 80" aria-hidden="true">' + CK.orb(k, 25) + '</svg><div><p class="en">' + p.e + '</p><h2 id="dt">' + p.k + '</h2><p>' + p.g + '</p></div></div><div class="db"><div class="vo v3"><h3>いまの占いでは</h3><p>' + p.t + '</p></div>' + (p.old ? '<div class="vo v1"><h3>『テトラビブロス』では</h3><p>' + p.old + '</p></div>' : '') + '<div class="vo v2"><h3>空では</h3><p>' + p.cy + (p.yr ? '。' + p.yr : '') + '。</p><p>いまは、' + S[i].k + 'の' + dg(E.lon(k, now)) + 'にいます。</p></div></div>'; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
  }
  document.addEventListener('click', function (e) { var s = e.target.closest('[data-s]'); if (s) { openSign(+s.dataset.s); return; } var k = e.target.closest('.ck-p,.lx[data-k]'); if (k) openPl(k.dataset.k); });
  $('#clock').addEventListener('keydown', function (e) { var g = e.target.closest('[data-s],.ck-p'); if (g) key(e, function () { if (g.dataset.s != null) openSign(+g.dataset.s); else openPl(g.dataset.k); }); });
  $('#dlgX').addEventListener('click', function () { dlg.close(); }); dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  // ---- しくみ ----
  $('#pls').innerHTML = PO.map(function (k) { var p = P[k]; return '<button type="button" class="lx" data-k="' + k + '"><svg viewBox="-34 -34 68 68" aria-hidden="true">' + CK.orb(k, 20) + '</svg><b>' + p.k + '</b><span>' + p.g + '</span></button>'; }).join('');
  function rooms(n) {
    var o = '<svg viewBox="-210 -210 420 420" role="group" aria-label="12の部屋">', i, a, b, c, d; for (i = 0; i < 12; i++) { a = CK.pt(i * 30, 200, 0); b = CK.pt(i * 30 + 30, 200, 0); c = CK.pt(i * 30 + 30, 84, 0); d = CK.pt(i * 30, 84, 0); var m = CK.pt(i * 30 + 15, 146, 0); o += '<g class="rm1' + (i === n ? ' on' : '') + '" data-h="' + i + '" tabindex="0" role="button" aria-label="第' + (i + 1) + 'ハウス ' + HS[i].n + '"><path d="M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'A200 200 0 0 0 ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + 'L' + c[0].toFixed(1) + ' ' + c[1].toFixed(1) + 'A84 84 0 0 1 ' + d[0].toFixed(1) + ' ' + d[1].toFixed(1) + 'Z" fill="' + (i > 5 ? '#D8ECF5' : '#E9DCC6') + '"/><text x="' + m[0].toFixed(1) + '" y="' + (m[1] - 3).toFixed(1) + '" text-anchor="middle" class="rn">' + (i + 1) + '</text><text x="' + m[0].toFixed(1) + '" y="' + (m[1] + 16).toFixed(1) + '" text-anchor="middle" class="rt">' + HS[i].n + '</text></g>'; }
    return o + '<path d="M-209 0H209" stroke="#2A2321" stroke-width="5"/><circle r="84" fill="#FFFDF6" stroke="#2A2321" stroke-width="3"/><path d="M-84 0A84 84 0 0 1 84 0Z" fill="#CFEAF5" stroke="#2A2321" stroke-width="3"/><path d="M-84 0A84 84 0 0 0 84 0Z" fill="#8FB06A" stroke="#2A2321" stroke-width="3"/><path d="M-13 0V-15L0 -27 13 -15V0Z" fill="#FBF3DF" stroke="#2A2321" stroke-width="3" stroke-linejoin="round"/><path d="M-18 -13L0 -29 18 -13" fill="none" stroke="#E2593C" stroke-width="5" stroke-linecap="round"/><text x="-60" y="22" class="rt" text-anchor="middle">東</text><text x="60" y="22" class="rt" text-anchor="middle">西</text><text y="-52" class="rt" text-anchor="middle">空の上</text><text y="52" class="rt" text-anchor="middle">地面の下</text></svg>';
  }
  function room(n) { $('#rooms').innerHTML = rooms(n); $('#roomT').innerHTML = '<p class="yn"><b>' + (n + 1) + '</b>番めの部屋</p><h3>' + HS[n].n + '</h3><p><b>' + HS[n].p + '</b></p><p>' + HS[n].t + '</p>' + (me && me.h ? (function () { var L = PO.filter(function (k) { return me.p[k].house === n; }); return '<p class="mine">あなたの図では、' + (L.length ? '<b>' + L.map(function (k) { return P[k].k; }).join('・') + '</b>がいます。' : '天体はいません。だれもいない部屋が、だめなわけではありません。') + '</p>'; })() : ''); }
  room(0); $('#rooms').addEventListener('click', function (e) { var g = e.target.closest('[data-h]'); if (g) room(+g.dataset.h); }); $('#rooms').addEventListener('keydown', function (e) { var g = e.target.closest('[data-h]'); if (g) key(e, function () { var n = +g.dataset.h; room(n); $('#rooms [data-h="' + n + '"]').focus(); }); });
  function angle(v) {
    var t = AS.filter(function (x) { return Math.abs(x.a - v) <= x.o; })[0], a = CK.pt(0, 92, 0), b = CK.pt(v, 92, 0), c = t ? t.c : '#B9AFA6', o = '<circle r="112" fill="#FFFDF6" stroke="#2A2321" stroke-width="3"/>'; for (var i = 0; i < 12; i++) { var p = CK.pt(i * 30, 112, 0), q = CK.pt(i * 30, 104, 0); o += '<path d="M' + p + 'L' + q + '" stroke="#2A2321" stroke-width="2"/>'; }
    AS.forEach(function (x) { [1].forEach(function (g) { var p = CK.pt(x.a, 124, 0); o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (t === x ? 7 : 4) + '" fill="' + x.c + '" stroke="#2A2321" stroke-width="' + (t === x ? 2.4 : 0) + '"/>'; }); });
    o += '<path d="M' + a + 'L0 0L' + b + '" fill="none" stroke="#2A2321" stroke-width="1.6" stroke-dasharray="3 4"/><path d="M' + a + 'L' + b + '" stroke="' + c + '" stroke-width="' + (t ? 6 : 2.4) + '" stroke-linecap="round"/><g transform="translate(' + a + ')">' + CK.orb('venus', 15) + '</g><g transform="translate(' + b + ')">' + CK.orb('mars', 15) + '</g>'; $('#angS').innerHTML = o;
    $('#angT').innerHTML = '<p class="yn"><b>' + v + '</b>度</p>' + (t ? '<h3 style="color:' + t.c + '">' + t.j + '<small>' + t.n + '</small></h3><p>' + t.t + '</p><p class="old"><span class="lab l1">テトラビブロス</span>' + t.old + '</p>' : '<h3>とくに名前のない角度</h3><p>おたがいを気にせず、それぞれに動きます。0・60・90・120・180度に近づけてみてください。</p>');
  }
  angle(120); $('#angR').addEventListener('input', function () { angle(+this.value); }); $$('#angB .chip').forEach(function (b) { b.addEventListener('click', function () { $('#angR').value = b.dataset.a; angle(+b.dataset.a); }); });

  // ---- つなげて読む ----
  (function () {
    var a = $('#m1'), b = $('#m2'), c = $('#m3'); a.innerHTML = MAIN.map(function (k) { return '<option value="' + k + '">' + P[k].k + '</option>'; }).join(''); b.innerHTML = S.map(function (s, i) { return '<option value="' + i + '">' + s.k + '</option>'; }).join(''); c.innerHTML = HS.map(function (h, i) { return '<option value="' + i + '">第' + (i + 1) + 'ハウス ' + h.n + '</option>'; }).join(''); a.value = 'venus'; b.value = 8; c.value = 2;
    function go() { var k = a.value, s = S[b.value], h = HS[c.value], y = { sun: 'sun', moon: 'moon', mercury: 'mer', venus: 'ven', mars: 'mar', jupiter: 'jup', saturn: 'sat' }[k]; $('#mix').innerHTML = '<div class="mxs"><svg viewBox="-34 -34 68 68" aria-hidden="true">' + CK.orb(k, 20) + '</svg>' + A.medal(+b.value) + '<b class="mxn">' + (+c.value + 1) + '</b></div><p><b>' + P[k].d + '</b>が、<b>' + s.w + '</b>ように動いて、<b>' + h.p + '</b>の場面にあらわれる。</p>' + (y ? '<p class="small">' + s[y] + '</p>' : ''); }
    [a, b, c].forEach(function (x) { x.addEventListener('change', go); }); go();
  })();

  // ---- 占いの星座と、夜空の星座 ----
  function strip() {
    var now = Date.now(), pr = pre(now), W0 = 1200, x = function (l) { return E.rev(l) / 360 * W0; }, o = '<svg viewBox="0 0 1200 190" role="img" aria-label="占いの12星座と、夜空の13星座のならび">', i;
    for (i = 0; i < 12; i++) o += '<rect x="' + i * 100 + '" y="14" width="100" height="62" fill="' + A.BG[i] + '" stroke="#2A2321" stroke-width="2.4"/><g transform="translate(' + (i * 100 + 50) + ' 38) scale(.36)">' + A.draw[i]() + '</g><text x="' + (i * 100 + 50) + '" y="70" text-anchor="middle">' + S[i].k.replace('座', '') + '</text>';
    o += '<g>'; IAU.forEach(function (c, j) { var a = c[1] + pr, b = IAU[(j + 1) % 13][1] + pr, bi = S.map(function (s) { return s.k; }).indexOf(c[0]), col = bi < 0 ? '#F5D66D' : A.BG[bi], xs = [[x(a), x(b)]]; if (x(b) < x(a)) xs = [[x(a), W0], [0, x(b)]]; xs.forEach(function (q) { o += '<rect x="' + q[0].toFixed(1) + '" y="112" width="' + (q[1] - q[0]).toFixed(1) + '" height="62" fill="' + col + '" stroke="#2A2321" stroke-width="2.4"/>'; var w = q[1] - q[0], n = c[0].replace('座', ''), cx = (q[0] + q[1]) / 2; if (bi < 0) o += '<text x="' + cx.toFixed(1) + '" y="140" text-anchor="middle" font-size="12">へびつ</text><text x="' + cx.toFixed(1) + '" y="156" text-anchor="middle" font-size="12">かい</text>'; else if (w > 60) o += (bi >= 0 ? '<g transform="translate(' + cx.toFixed(1) + ' 136) scale(.36)">' + A.draw[bi]() + '</g>' : '') + '<text x="' + cx.toFixed(1) + '" y="168" text-anchor="middle">' + n + '</text>'; else if (w > 15) n.split('').forEach(function (h, u, m) { o += '<text x="' + cx.toFixed(1) + '" y="' + (147 - (m.length - 1) * 7 + u * 14) + '" text-anchor="middle" font-size="12">' + h + '</text>'; }); }); }); o += '</g>';
    var L = [[E.lon('sun', now), 'きょう', '#E2593C']]; if (me) L.push([me.p.sun.lon, '誕生日', '#3C64A8']); L.forEach(function (q) { var X = x(q[0]); o += '<path d="M' + X.toFixed(1) + ' 71l7 12h-14zM' + X.toFixed(1) + ' 117l7 -12h-14z" fill="' + q[2] + '" stroke="#2A2321" stroke-width="2.4" stroke-linejoin="round"/><g transform="translate(' + Math.max(34, Math.min(1166, X)).toFixed(1) + ' 94)"><rect x="-32" y="-13" width="64" height="26" rx="13" fill="' + q[2] + '" stroke="#2A2321" stroke-width="2.4"/><text y="5" text-anchor="middle" font-size="14" style="fill:#fff">' + q[1] + '</text></g>'; });
    $('#strip').innerHTML = o + '</svg>'; var s = si(L[0][0]); $('#stripT').innerHTML = 'きょうの太陽は、占いでは<b>' + S[s].k + '</b>、<span class="nw">夜空では<b>' + real(L[0][0], now) + '</b></span>。' + (me ? 'あなたの誕生日の太陽は、占いでは<b>' + S[si(me.p.sun.lon)].k + '</b>、<span class="nw">夜空では<b>' + real(me.p.sun.lon, me.ms) + '</b></span>でした。' : ''); var bx = $('#strip'); if (bx.scrollWidth > bx.clientWidth) bx.scrollLeft = x(L[L.length - 1][0]) / W0 * bx.scrollWidth - bx.clientWidth / 2;
  }

  // ---- ふたりの相性 ----
  var FOLK = (store('uaim_astro_people_v1') || []).filter(function (b) { return b && b.y && b.m && b.d; }), pf = birthForm($('#pf'), true);
  function people() {
    var L = (me ? [{ n: 'わたし', b: me.b }] : []).concat(FOLK.map(function (b) { return { n: b.n, b: b }; })); var a = $('#pa'), b = $('#pb'), va = a.value, vb = b.value;
    [a, b].forEach(function (s, j) { s.innerHTML = '<option value="">えらんでください</option>' + L.map(function (x, i) { return '<option value="' + i + '">' + esc(x.n) + '(' + S[si(born(x.b).p.sun.lon)].k + ')</option>'; }).join(''); });
    a.value = L[+va] && va !== '' ? va : L.length ? 0 : ''; b.value = L[+vb] && vb !== '' && vb !== a.value ? vb : L.length > 1 ? (a.value === String(L.length - 1) ? 0 : L.length - 1) : '';
    $('#folk').innerHTML = FOLK.map(function (x, i) { return '<li>' + A.medal(si(born(x).p.sun.lon)) + '<b>' + esc(x.n) + '</b><small>' + x.y + '/' + x.m + '/' + x.d + (x.t ? ' ' + x.t : '') + '</small><button type="button" data-d="' + i + '" aria-label="' + esc(x.n) + 'を消す">消す</button></li>'; }).join(''); $('#pick2').hidden = L.length < 2; $('#aiHint').hidden = L.length >= 2; $('#aiHint').textContent = me ? '相手の生まれた日を入れると、ふたりの図が出ます。' : '上で自分の図を作るか、ここでふたり分を入れてください。'; syn._l = L; syn();
  }
  $('#pform').addEventListener('submit', function (e) { e.preventDefault(); var b = pf.get(); if (typeof b === 'string') { $('#perr').textContent = b; return; } if (FOLK.some(function (f) { return f.n === b.n && f.y === b.y && f.m === b.m && f.d === b.d && f.t === b.t; })) { $('#perr').textContent = '同じ人が、もう入っています。'; return; } if (FOLK.length >= 8) { $('#perr').textContent = '入れられるのは8人までです。だれかを消してから、加えてください。'; return; } if (!b.n) b.n = '相手' + (FOLK.length + 1); $('#perr').textContent = ''; FOLK.push(b); store('uaim_astro_people_v1', FOLK); pf.clear(); $('#pb').value = ''; people(); $('#syn').scrollIntoView({ behavior: CALM ? 'auto' : 'smooth', block: 'nearest' }); });
  $('#folk').addEventListener('click', function (e) { var b = e.target.closest('[data-d]'); if (b) { FOLK.splice(+b.dataset.d, 1); store('uaim_astro_people_v1', FOLK); people(); } });
  $('#pa').addEventListener('change', function () { syn(); }); $('#pb').addEventListener('change', function () { syn(); });
  var CROSS = {   // [重なる, 助ける, 張りあう] {a}{b}:その天体の人
    'sun-moon': ['{a}の進む道を、{b}の心がまっすぐ照らす。昔から、よい組み合わせとされてきました。', '{a}ががんばる横で、{b}がほっとできる。役わりが自然に決まります。', '{a}のやりたいことと、{b}の休みたい気持ちが、すれちがう日も。先に予定を言いあうと楽です。'],
    'venus-mars': ['{a}の「好き」に、{b}がすぐ動く。ときめきが、かくせません。', '{a}のよろこぶことを、{b}がさっとしてくれる。', '{a}の好みと、{b}の勢いがぶつかる。それも、惹かれる理由です。'],
    'moon-venus': ['{b}のやさしさが、{a}の心にそのまま届く。', '{b}の選ぶものが、{a}をくつろがせる。', '{a}がさみしいとき、{b}は楽しいことをすすめがち。まず聞くだけで、十分です。'],
    'sun-venus': ['{b}は、{a}のことを見ているだけで、うれしい。', '{a}の夢を、{b}が素敵だと言ってくれる。', '{a}の本気と、{b}の楽しみの配分がちがう。どちらも、大事です。'],
    'sun-mars': ['{b}がいると、{a}に火がつく。いっしょに体を動かすと吉。', '{a}が決めて、{b}が動く。よい相棒です。', '競いあうふたり。勝ち負けのないことを、ひとつ持っておくと平和です。'],
    'moon-mars': ['{b}の勢いが、{a}の心をゆらす。よくも、わるくも。', '{a}が困ると、{b}がすぐ来てくれる。', '{b}のなにげない一言が、{a}にささることも。言いかたを、少しだけやわらかく。'],
    'moon-mercury': ['{b}が、{a}の気持ちを言葉にしてくれる。', '{a}の話を、{b}がよくわかってくれる。', '{b}は正しいことを言い、{a}はわかってほしい。正しさは、あとで。'],
    'sun-mercury': ['{a}の考えを、{b}がうまく言いあらわす。', '話しているうちに、{a}の道が見えてくる。', '{b}の質問が、{a}には少し厳しい。でも、よい質問です。'],
    'sun-saturn': ['{b}が、{a}の夢を形にする手すりになる。', '{b}の助言で、{a}が長つづきする。', '{b}の「まだ早い」が、{a}には重い。ほめる言葉も、いっしょに。'],
    'moon-saturn': ['{b}のそばで、{a}は背すじがのびる。長くつづく組み合わせ。', '{b}の変わらなさが、{a}の安心になる。', '{a}がほしいのは答えより、うなずき。{b}は、少し待ってみて。'],
    'venus-saturn': ['時間をかけて、{a}の愛しかたに{b}がこたえる。', '{b}の誠実さに、{a}が安心する。', '{b}は愛を言葉にするのが苦手かも。{a}から聞いてみて。'],
    'mercury-mercury': ['考える順番が、そっくり。話が早いふたり。', '話題がつきない。', '同じ言葉を、ちがう意味で使っていることがある。たしかめあって。'],
    'moon-moon': ['うれしいときも、しずむときもいっしょ。', '気分の波が、うまく合う。', '休みたい日と、出かけたい日がずれやすい。別々の時間も、大切に。'],
    'venus-venus': ['好きなものが、ほとんど同じ。', '相手の好きなものを、好きになれる。', '趣味はちがう。だから、教えあえる。']
  };
  function cross(z, na, nb) { var k = z.a + '-' + z.b, t = CROSS[k], A1 = na, B1 = nb; if (!t) { t = CROSS[z.b + '-' + z.a]; A1 = nb; B1 = na; } return t ? t[{ c: 0, s: 1, h: 2 }[z.t.q]].replace(/\{a\}/g, function () { return A1; }).replace(/\{b\}/g, function () { return B1; }) : ''; }
  function syn() {
    var L = syn._l || [], a = L[$('#pa').value], b = L[$('#pb').value], el = $('#syn'); if (!a || !b || a === b) { el.hidden = true; el.innerHTML = ''; return; }
    var x = born(a.b), y = born(b.b), LN = [], ks = OLD7; ks.forEach(function (p) { ks.forEach(function (q) { AS.forEach(function (t) { var d = Math.abs(E.sep(x.p[p].lon, y.p[q].lon) - t.a); if (d < (p === 'jupiter' || p === 'saturn' || q === 'jupiter' || q === 'saturn' ? 2.5 : 4)) LN.push({ a: p, b: q, t: t, orb: d }); }); }); }); LN.sort(function (p, q) { return p.orb - q.orb; });
    function rel(p, T) { var d = Math.abs(si(x.p[p].lon) - si(y.p[p].lon)), n = Math.min(d, 12 - d); return [window.REL[n][0], T ? T[n] : window.REL[n][1]]; } var r1 = rel('sun'), r2 = rel('moon', window.REL2), r3 = rel('mercury', window.REL3);
    function find(p, q) { return LN.filter(function (z) { return (z.a === p && z.b === q) || (z.a === q && z.b === p); })[0]; } var lv = find('venus', 'mars'), sm = find('sun', 'moon'), so = 0, ha = 0; LN.forEach(function (z) { if (z.t.q === 'h') ha += 1; else so += 1; });
    var hd = sm && sm.t.q !== 'h' ? '太陽と月が、手をつなぐふたり' : lv ? '目が合うと、火花のちるふたり' : so > ha * 1.6 ? 'いっしょにいると、息がらくなふたり' : ha > so * 1.3 ? 'ちがうからこそ、のびるふたり' : '近づいたり離れたり、よく動くふたり';
    var na = esc(a.n), nb = esc(b.n), T = LN.filter(function (z) { return cross(z, '', ''); }).slice(0, 6);
    el.innerHTML = '<div class="s-h"><div class="who">' + A.medal(si(x.p.sun.lon)) + '<b>' + na + '</b><small>太陽 ' + S[si(x.p.sun.lon)].k + '<br>月 ' + S[si(x.p.moon.lon)].k + '</small></div><h3>' + hd + '</h3><div class="who">' + A.medal(si(y.p.sun.lon)) + '<b>' + nb + '</b><small>太陽 ' + S[si(y.p.sun.lon)].k + '<br>月 ' + S[si(y.p.moon.lon)].k + '</small></div></div>' +
      '<div class="chart"><div class="wh" id="sw">' + CK.wheel(x, { c2: y, lines: LN.filter(function (z) { return z.t.a; }).slice(0, 12), label: 'ふたりを重ねた図' }) + '<p class="small">内がわの白い天体が' + na + '、外がわの色つきが' + nb + '。線は、ふたりのあいだの角度です。</p></div><div class="s-l">' + [['生きかた', '太陽と太陽', r1], ['くつろぎかた', '月と月', r2], ['話しかた', '水星と水星', r3]].map(function (q) { return '<div class="card"><h4>' + q[0] + '<small>' + q[1] + '・' + q[2][0] + '</small></h4><p>' + q[2][1] + '</p></div>'; }).join('') + '<div class="card"><h4>ときめき<small>金星と火星' + (lv ? '・' + lv.t.j : '') + '</small></h4><p>' + (lv ? (lv.t.q === 'h' ? '惹かれるのに、むきにもなる。けんかのあとの仲直りが、上手になるふたりです。' : '「好き」と「動きたい」が、かみ合う角度。いっしょに何かを始めると、もっと近くなります。') : '強い角度はありません。火花より、毎日の親切で育つ関係です。') + '</p></div></div></div>' +
      (T.length ? '<h4 class="h4">ふたりのあいだの、近い角度</h4><div class="asps">' + T.map(function (z) { return '<div class="asp" style="--c:' + z.t.c + '"><p class="ah">' + A.pg(z.a) + A.ag(z.t.a, 'ag') + A.pg(z.b) + '<b>' + na + 'の' + P[z.a].k + 'と、' + nb + 'の' + P[z.b].k + 'が' + z.t.j + '</b></p><p>' + cross(z, na, nb) + '</p></div>'; }).join('') + '</div>' : '') +
      '<p class="small">' + (a.b.t && b.b.t ? '' : '時刻が入っていない人は、正午の空で計算しています。月は1日に約13度うごくので、月の読みは目安です。') + '相性は、別れるかどうかを決めるものではありません。相手の話を聞くきっかけに、どうぞ。</p>'; el.hidden = false;
  }

  // ---- はじまり ----
  var saved = store('uaim_astro_me_v1'); if (saved && saved.y) { bf.set(saved); try { var c0 = born(saved, sys); render(c0, true); $('#back').hidden = false; $('#back').innerHTML = '<a href="#res">前に作った図を見る</a>'; } catch (e) { people(); strip(); } } else { people(); strip(); }
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (x) { if (x.some(function (y) { return y.isIntersecting; })) { io.disconnect(); skyPlan(); } }, { rootMargin: '900px' }); io.observe($('#sora')); setTimeout(skyPlan, 2500); } else skyPlan();
  var hs = /^#sign-(\d+)$/.exec(location.hash); if (hs && +hs[1] >= 1 && +hs[1] <= 12) openSign(+hs[1] - 1);
  window.__astro = { born: born, toMs: toMs, tzOff: tzOff, real: real, life: life, transits: transits, S: S, si: si, spanOf: spanOf, reading: reading, aspText: aspText, openSign: openSign };
})();
