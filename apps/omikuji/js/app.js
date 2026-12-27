/* Myon おみくじ — 百の引き出し */
(function () {
  'use strict';
  var F = window.OMF, D = window.OMD, A = window.OMA, IT = D.IT;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var LK = ['大吉', '中吉', '小吉', '吉', '末吉', '凶'], ORD = [0, 3, 1, 2, 4, 5];
  var LC = ['#D6402B', '#A86F0F', '#3F7A5E', '#3C64C8', '#7C6BB3', '#5B5450'];
  var LM = ['思いきって動いてよい日', '順調。感謝をそえて', '小さなよいことが多い日', 'おだやかで、安定', 'あとになるほど、ひらく', '休みと支度の札'];
  var KEY = 'uaim_omikuji_v1', YKEY = 'uaim_omikuji_year_v1', SKEY = 'uaim_omikuji_sound';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function now() { return new Date(); }
  function ds(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var KJ = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  function kan(n) { return n === 100 ? '百' : (n >= 20 ? KJ[Math.floor(n / 10)] : '') + (n >= 10 ? '十' : '') + KJ[n % 10]; }
  /* 一枚えらぶ: 百枚のどれも、ちょうど百分の一 */
  function pick() {
    var c = window.crypto || window.msCrypto;
    if (c && c.getRandomValues) { var a = new Uint32Array(1); do { c.getRandomValues(a); } while (a[0] >= 4294967200); return a[0] % 100 + 1; }
    return Math.floor(Math.random() * 100) + 1;
  }
  var st = load(KEY, null); if (!st || typeof st !== 'object') st = {}; if (!Array.isArray(st.hist)) st.hist = [];
  st.hist = st.hist.filter(function (h) { return h && h.d && LK[h.li]; });
  var ys = load(YKEY, {});
  /* 前の版で、きょうもう引いていた人には、同じ吉凶の札を一枚わたす */
  if (st.last && st.last.o && !st.last.n && LK[st.last.o.li]) {
    var cand = F.map(function (x, i) { return [x[0], i + 1]; }).filter(function (x) { return x[0] === st.last.o.li; });
    st.last.n = cand[(st.last.o.no || 1) % cand.length][1];
    if (st.hist[0] && st.hist[0].d === st.last.d && !st.hist[0].n) st.hist[0].n = st.last.n;
    put(KEY, st);
  }
  /* ---------- 札 ---------- */
  function fuda(n, o) {
    o = o || {}; var f = F[n - 1], u = f[1].split('/'), y = f[2].split('/'), it = f[9].split('/');
    return '<article class="fuda" style="--lc:' + LC[f[0]] + ';--mc:' + A.col(f[5]) + '" aria-label="第' + kan(n) + '番 ' + LK[f[0]] + '">' +
      '<header class="f-h"><p class="f-no">第' + kan(n) + '番</p><p class="f-lk">' + LK[f[0]] + '</p><div class="f-art">' + A.art(f[5]) + '</div></header>' +
      '<div class="f-u"><p class="uta">' + u.map(function (a, i) { return '<span class="ku"><ruby>' + a + '<rt>' + y[i] + '</rt></ruby></span>'; }).join('') + '</p><p class="by"><b>' + f[3] + '</b><span>' + f[4].replace(/([0-9]+)/g, '<i>$1</i>') + '</span></p></div>' +
      '<div class="f-t"><p><b>歌のこころ</b>' + f[6] + '</p><p><b>読みとき</b>' + f[7] + '</p></div>' +
      '<dl class="f-i">' + it.map(function (t, i) { return '<div' + (o.q === i ? ' class="on"' : '') + '><dt>' + IT[i] + '</dt><dd>' + t + '</dd></div>'; }).join('') + '</dl>' +
      '<p class="f-d"><b>' + (o.year ? 'ことし' : 'きょう') + 'のひとつ</b>' + f[8] + '</p></article>';
  }
  function shortUta(n) { return F[n - 1][1].split('/').slice(0, 2).join(''); }
  /* ---------- 引き出しの棚 ---------- */
  var W = 56, H = 46, X0 = 40, Y0 = 62;
  function pos(n) { var c = Math.floor((n - 1) / 10), r = (n - 1) % 10; return [X0 + (9 - c) * W, Y0 + r * H]; }
  function vt(s, x, y, z, a) { return s.split('').map(function (ch, i) { return '<text x="' + x + '" y="' + (y + i * z) + '" text-anchor="middle" font-size="' + z + '"' + (a || '') + '>' + ch + '</text>'; }).join(''); }
  function drawer(n, x, y) {
    var k = kan(n), z = k.length > 2 ? 10.5 : 12.5;
    return '<g class="dr" data-n="' + n + '" transform="translate(' + x + ' ' + y + ')"><rect x="1.5" y="1.5" width="' + (W - 3) + '" height="' + (H - 3) + '" rx="3" fill="' + ((n + Math.floor((n - 1) / 10)) % 2 ? '#D94E35' : '#D1452D') + '" stroke="#2A2321" stroke-width="2"/><path d="M5 5H' + (W - 5) + '" stroke="#F08A6E" stroke-width="1.6" opacity=".7"/>' +
      '<rect x="8" y="6" width="18" height="34" rx="1.5" fill="#FFF8E4" stroke="#2A2321" stroke-width="1.4"/><g font-family="\'Yuji Syuku\',serif" fill="#2A2321">' + vt(k, 17, 23 - (k.length - 1) * z / 2 + z * .36, z) + '</g>' +
      '<circle cx="40" cy="19" r="3.2" fill="#F0C34E" stroke="#2A2321" stroke-width="1.6"/><path d="M34.5 22a6.2 7.4 0 1 0 11 0" fill="none" stroke="#2A2321" stroke-width="4"/><path d="M34.5 22a6.2 7.4 0 1 0 11 0" fill="none" stroke="#F0C34E" stroke-width="1.9"/></g>';
  }
  function scene() {
    var s = '<rect x="14" y="40" width="612" height="500" rx="8" fill="#6E1F14" stroke="#2A2321" stroke-width="4"/><path d="M0 22C60 34 120 38 320 38S580 34 640 22L632 52H8Z" fill="#8E2A1B" stroke="#2A2321" stroke-width="4" stroke-linejoin="round"/>' +
      [60, 320, 580].map(function (x) { return '<path d="M' + (x - 26) + ' 41h52l-6 9h-40z" fill="#F0C34E" stroke="#2A2321" stroke-width="2"/>'; }).join('');
    for (var n = 1; n <= 100; n++) { var p = pos(n); s += drawer(n, p[0], p[1]); }
    s += '<path d="M-10 552H650V640H-10Z" fill="#B9764C" stroke="#2A2321" stroke-width="4"/><path d="M-10 552H650V566H-10Z" fill="#D9A06E" stroke="#2A2321" stroke-width="3"/><path d="M20 590C160 584 300 598 620 588M60 614C240 608 420 620 600 612" stroke="#8A5230" stroke-width="2.4" fill="none"/>';
    s += '<g id="omShade" opacity="0"><rect x="16" y="54" width="608" height="484" rx="6" fill="#1B120F"/></g><g id="omOpen"></g>';
    s += '<g id="omTubeW"><ellipse cx="320" cy="604" rx="92" ry="13" fill="#2A2321" opacity=".28"/><g id="omTube"><g id="omStick"><path d="M312 250h16l3 120h-22z" fill="#F7E8C4" stroke="#2A2321" stroke-width="3"/><path d="M312 250h16l.6 24h-17.2z" fill="#D94E35" stroke="#2A2321" stroke-width="3"/></g>' +
      '<path d="M256 356L288 338H352L384 356L380 592L350 606H290L260 592Z" fill="#F1D9A8" stroke="#2A2321" stroke-width="4.5" stroke-linejoin="round"/><path d="M256 356L290 372L290 606L260 592Z" fill="#D9B87C"/><path d="M384 356L350 372L350 606L380 592Z" fill="#E4C78F"/><path d="M290 372V606M350 372V606" stroke="#2A2321" stroke-width="2.4"/><path d="M256 356L290 372H350L384 356L352 338H288Z" fill="#FBEBC6" stroke="#2A2321" stroke-width="4" stroke-linejoin="round"/><ellipse cx="320" cy="355" rx="13" ry="6" fill="#2A2321"/>' +
      '<path d="M257.300 402L290 418H350L382.800 402L382.200 420L350 436H290L257.800 420ZM259.200 548L290 563H350L380.600 548L380.200 566L350 581H290L259.600 566Z" fill="#D94E35" stroke="#2A2321" stroke-width="3" stroke-linejoin="round"/><g font-family="\'Yuji Syuku\',serif" fill="#2A2321">' + vt('おみくじ', 320, 463, 28) + '</g></g></g>';
    s += '<g id="omBig" opacity="0"></g>';
    $('#omScene').innerHTML = '<svg viewBox="0 0 640 636" role="img" aria-label="百の引き出しのある赤い棚と、みくじ筒">' + s + '</svg>';
  }
  /* ---------- 音 ---------- */
  var snd = load(SKEY, 0), ac;
  function noise(t, d, f, g) { if (!ac) return; var n = ac.sampleRate * d, b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (var i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); var s = ac.createBufferSource(), q = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 3; v.gain.value = g; s.connect(q); q.connect(v); v.connect(ac.destination); s.start(ac.currentTime + t); }
  function play(k) { if (!snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); if (k === 'r') for (var i = 0; i < 5; i++) noise(i * .045 + Math.random() * .02, .05, 1500 + Math.random() * 1300, .7); if (k === 'k') noise(0, .09, 900, 1.6); if (k === 'p') noise(0, .32, 3400, .5); } catch (e) {} }
  function sndUI() { var b = $('#omSnd'); b.setAttribute('aria-pressed', !!snd); b.textContent = snd ? '音 オン' : '音 オフ'; }
  /* ---------- 引く ---------- */
  var mode = 'd', q = -1, busy = false, timers = [], finish = null;
  function yearNow() { var d = now(); return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear(); }
  function yearOpen() { return now().getMonth() !== 11; }
  function doneRec() { if (mode === 'd') return st.last && st.last.n && st.last.d === ds(now()) ? st.last : null; return ys[yearNow()] || null; }
  function ui() {
    var Y = yearNow(), rec = doneRec(), b = $('#omGo'), s = $('#omState'), wait = mode === 'y' && !yearOpen();
    $$('#omMode button').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.m === mode); });
    $('#omMode [data-m=y]').textContent = Y + '年の' + ((now().getMonth() === 11 || now().getMonth() === 0) ? '初みくじ' : '一枚');
    b.disabled = busy || wait;
    b.innerHTML = rec ? '引いた札を読む <span aria-hidden="true">↓</span>' : wait ? '1月1日から引けます' : 'みくじ筒をふる';
    if (rec) s.textContent = mode === 'd' ? 'きょうは第' + kan(rec.n) + '番「' + LK[F[rec.n - 1][0]] + '」。つぎの一枚は、日付が変わってから。' : Y + '年は第' + kan(rec.n) + '番。一年のあいだ、いつでも読みかえせます。';
    else if (wait) { var d = now(), t = new Date(Y, 0, 1), dd = Math.round((t - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); s.textContent = Y + '年の初みくじは、1月1日の0時から。あと' + dd + '日です。'; }
    else s.textContent = mode === 'd' ? '一日に一枚。筒を左右にゆらしても引けます。' : '一年に一枚だけの札です。';
    $('#omQs').hidden = !!rec || wait; $('#omScene').classList.toggle('can', !rec && !wait && !busy);
    $('#omShk').hidden = !(('ontouchstart' in window) && window.DeviceMotionEvent) || !!rec || wait || busy;
  }
  function T(f, t) { timers.push(setTimeout(f, t)); }
  function resetScene() { ['#omOpen'].forEach(function (s) { $(s).innerHTML = ''; }); $('#omScene').className = 'scene'; $('#omBig').innerHTML = ''; $('#omBig').setAttribute('opacity', 0); var t = $('#omTube'); t.style.transform = ''; $$('.dr.hit').forEach(function (x) { x.classList.remove('hit'); }); }
  function start() {
    if (busy) return; var rec = doneRec(); if (rec) { show(rec, true); return; } if (mode === 'y' && !yearOpen()) return;
    busy = true; ui(); resetScene(); var n = pick(), sc = $('#omScene'), md = mode, day = ds(now()), Y = yearNow();
    finish = function () {
      timers.forEach(clearTimeout); timers = []; finish = null; busy = false;
      var r = { d: day, n: n, q: q, li: F[n - 1][0] };
      if (md === 'd') { st.last = { d: day, n: n, q: q, o: { li: r.li, no: n } }; st.hist.unshift(r); if (st.hist.length > 1200) st.hist.length = 1200; put(KEY, st); }
      else { ys[Y] = { d: day, n: n, q: q, y: Y }; put(YKEY, ys); }
      sc.className = 'scene done'; cal(); wall(); ui(); show(md === 'd' ? st.last : ys[Y], true, true);
    };
    $('#omState').textContent = 'カラカラ、カラカラ。';
    if (RM) { finish(); return; }
    sc.classList.add('shake'); play('r'); T(function () { play('r'); }, 330); T(function () { play('r'); }, 660); T(function () { play('r'); }, 960);
    T(function () { sc.classList.remove('shake'); sc.classList.add('out'); play('k'); }, 1250);
    T(function () {
      var k = '第' + kan(n) + '番', h = k.length * 46 + 70, y = 300 - h / 2;
      $('#omBig').innerHTML = '<g class="big"><rect x="284" y="' + y + '" width="72" height="' + h + '" rx="8" fill="#F7E8C4" stroke="#2A2321" stroke-width="4.5"/><path d="M286 ' + (y + 30) + 'v-20q0 -8 8 -8h52q8 0 8 8v20z" fill="#D94E35" stroke="#2A2321" stroke-width="3.5"/><g font-family="\'Yuji Syuku\',serif" fill="#2A2321">' + vt(k, 320, y + 74, 44) + '</g></g>';
      $('#omBig').setAttribute('opacity', 1); sc.classList.add('num'); $('#omState').textContent = '第' + kan(n) + '番の引き出しを、あけます。';
    }, 1900);
    T(function () {
      sc.classList.remove('num'); sc.classList.add('open'); play('k'); $('#omBig').setAttribute('opacity', 0); var p = pos(n);
      $('#omOpen').innerHTML = '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><g class="opn" style="transform-origin:28px 23px"><rect x="1.500" y="1.500" width="53" height="43" rx="3" fill="#1B120F" stroke="#F0C34E" stroke-width="2.5"/><g class="slip"><path d="M14 34V-6L20 -10L28 -6L36 -10L42 -6V34Z" fill="#FFFDF6" stroke="#2A2321" stroke-width="2"/><path d="M28 -6V34M20 -10V34M36 -10V34" stroke="#CFC4B0" stroke-width="1.200"/></g><g class="frt">' + drawer(n, 0, 0) + '</g></g></g>';
    }, 3000);
    T(function () { play('p'); finish(); }, 4300);
  }
  function show(r, scroll, fresh) {
    var isY = !!r.y, el = $('#res'); el.hidden = false; el.dataset.n = r.n;
    var n = r.n, li = F[n - 1][0], Q = r.q >= 0 ? r.q : -1;
    el.innerHTML = '<div class="r-in"><p class="r-t"><span>' + (isY ? r.y + '年の一枚' : jd(r.d)) + '</span>' + LK[li] + '。' + LM[li] + '</p>' +
      (Q >= 0 ? '<p class="r-q">聞いたこと「' + IT[Q] + '」には、<b>' + F[n - 1][9].split('/')[Q] + '</b></p>' : '') +
      '<div class="f-w' + (fresh && !RM ? ' un' : '') + '">' + fuda(n, { q: Q, year: isY }) + '</div>' +
      (isY ? '<p class="small r-n">札の「今日」は、「ことし」と読みかえてください。</p>' : '') +
      '<div class="r-a">' + (isY ? '' : '<div class="r-k" role="group" aria-label="この札を"><button type="button" class="btn" data-k="m">枝に結ぶ</button><button type="button" class="btn btn-ghost" data-k="p">持ち帰る</button></div>') +
      '<div class="r-s"><button type="button" class="chip" id="rPng">画像で保存</button><button type="button" class="chip" id="rCp">ことばをコピー</button>' + (navigator.share ? '<button type="button" class="chip" id="rSh">送る</button>' : '') + '</div></div><p class="msg" id="rMsg" role="status"></p></div>';
    var cur = isY ? null : st.hist.filter(function (h) { return h.d === r.d; })[0];
    function kui() { $$('.r-k button', el).forEach(function (b) { b.setAttribute('aria-pressed', !!cur && cur.k === b.dataset.k); }); }
    kui();
    $$('.r-k button', el).forEach(function (b) { b.onclick = function () { if (!cur) return; cur.k = b.dataset.k; put(KEY, st); kui(); CM = null; cal(r.d); play('p'); $('#rMsg').innerHTML = (b.dataset.k === 'm' ? '結びました。' : '持ち帰りました。') + '<a href="#musubi">みくじ掛けを見る</a>'; }; });
    $('#rPng').onclick = function () { png(n, isY ? r.y + '年の一枚' : jd(r.d), isY); };
    var tx = (isY ? r.y + '年の' : 'きょうの') + 'Myonおみくじは、第' + kan(n) + '番「' + LK[li] + '」。\n' + F[n - 1][1].split('/').join(' ') + '(' + F[n - 1][3] + ')\n', url = location.origin + location.pathname + '#fuda-' + n;
    $('#rCp').onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(tx + url) : Promise.reject()).then(function () { $('#rMsg').textContent = 'コピーしました。'; }, function () { window.prompt('この文をコピーしてください', tx + url); }); };
    if ($('#rSh')) $('#rSh').onclick = function () { navigator.share({ text: tx, url: url }).catch(function () {}); };
    if (scroll) setTimeout(function () { el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }, fresh ? 60 : 0);
  }
  function jd(d) { var a = d.split('-'); return +a[1] + '月' + +a[2] + '日の一枚'; }
  /* 筒をゆらす */
  function drag() {
    var sc = $('#omScene'), on = false, x = 0, sum = 0, dx0 = 0, tb = $('#omTube'), moved = 0;
    sc.addEventListener('pointerdown', function (e) { if (busy) { if (finish && performance.now() - t0 > 500) finish(); return; } if (doneRec() || (mode === 'y' && !yearOpen())) return; on = true; x = e.clientX; sum = 0; dx0 = e.clientX; moved = 0; });
    window.addEventListener('pointermove', function (e) { if (!on) return; var d = e.clientX - x; x = e.clientX; sum += Math.abs(d); moved += Math.abs(d); var a = Math.max(-24, Math.min(24, (e.clientX - dx0) / 4)); tb.style.transform = 'rotate(' + a + 'deg)'; if (sum % 60 < 8) play('r'); if (sum > 420) { on = false; tb.style.transform = ''; go(); } });
    window.addEventListener('pointerup', function (e) { if (!on) return; on = false; tb.style.transform = ''; if (moved < 8 && e.target.closest && e.target.closest('#omScene')) go(); });
    window.addEventListener('pointercancel', function () { on = false; tb.style.transform = ''; });
  }
  var t0 = 0; function go() { t0 = performance.now(); start(); }
  function motion() {
    var acc = 0, last = 0, ok = false;
    function h(e) { var a = e.accelerationIncludingGravity || {}; var m = Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0); if (last && Math.abs(m - last) > 9) { acc++; play('r'); } last = m; if (acc > 7) { window.removeEventListener('devicemotion', h); ok = false; acc = 0; last = 0; go(); } }
    $('#omShk').onclick = function () {
      var b = this; function on() { if (ok) return; ok = true; acc = 0; last = 0; window.addEventListener('devicemotion', h); $('#omState').textContent = 'スマホを、カラカラとふってください。'; }
      if (window.DeviceMotionEvent && DeviceMotionEvent.requestPermission) DeviceMotionEvent.requestPermission().then(function (r) { if (r === 'granted') on(); else $('#omState').textContent = '動きの利用が許可されませんでした。ボタンで引けます。'; }, function () { b.hidden = true; }); else on();
    };
  }
  /* ---------- みくじ掛け ---------- */
  var CM = null;
  function knot(c, k) {
    if (k === 'p') return '<svg viewBox="0 0 60 60"><path d="M16 14L22 10L30 14L38 10L44 14V48L38 44L30 48L22 44L16 48Z" fill="#FFFDF6" stroke="#2A2321" stroke-width="2.4" stroke-linejoin="round"/><path d="M22 10V44M30 14V48M38 10V44" stroke="#CFC4B0" stroke-width="1.4"/><path d="M23 2h14v13h-14z" fill="' + c + '" stroke="#2A2321" stroke-width="2.2"/></svg>';
    return '<svg viewBox="0 0 60 60"><path d="M24 20C16 30 12 42 14 54L20 50L26 54C26 42 28 32 33 24Z" fill="#FFFDF6" stroke="#2A2321" stroke-width="2.4" stroke-linejoin="round"/><path d="M36 20C44 28 48 38 47 49L41 46L36 51C35 40 32 32 27 24Z" fill="#fff" stroke="#2A2321" stroke-width="2.4" stroke-linejoin="round"/><path d="M19 9C24 3 36 3 41 9C45 16 41 25 30 26C19 25 15 16 19 9Z" fill="' + c + '" stroke="#2A2321" stroke-width="2.4"/><path d="M22 12C28 9 34 9 38 13M21 18C28 21 34 20 39 16" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>';
  }
  function cal(flash) {
    var d = now(), m = CM || (CM = [d.getFullYear(), d.getMonth()]), by = {}; st.hist.forEach(function (h) { if (!by[h.d]) by[h.d] = h; });
    var f = new Date(m[0], m[1], 1), len = new Date(m[0], m[1] + 1, 0).getDate(), s = '', w = -f.getDay() + 1, t = ds(d), cnt = 0;
    $('#cT').textContent = m[0] + '年 ' + (m[1] + 1) + '月';
    for (; w <= len; w += 7) { s += '<div class="rope">'; for (var i = 0; i < 7; i++) { var n = w + i, k = m[0] + '-' + (m[1] + 1) + '-' + n, h = by[k]; if (n < 1 || n > len) { s += '<span></span>'; continue; } if (h) { cnt++; s += '<button type="button" data-d="' + k + '" class="' + (h.k === 'p' ? 'kp' : 'kn') + (k === flash ? ' fl' : '') + (k === t ? ' td' : '') + '" aria-label="' + (m[1] + 1) + '月' + n + '日 ' + LK[h.li] + '">' + knot(LC[h.li], h.k) + '<small>' + n + '</small></button>'; } else s += '<span class="e' + (k === t ? ' td' : '') + '"><small>' + n + '</small></span>'; } s += '</div>'; }
    $('#cB').innerHTML = s;
    $$('#cB button').forEach(function (b) { b.onclick = function () { var h = by[b.dataset.d]; if (h.n) dlg('<p class="r-t"><span>' + jd(h.d) + '</span>' + LK[h.li] + '</p>' + fuda(h.n, { q: h.q })); else dlg('<p class="r-t"><span>' + jd(h.d) + '</span>' + LK[h.li] + '</p><p>この日は、まえの版のおみくじで引いた札です。歌はありませんが、吉凶の記録はそのまま残しています。</p>'); }; });
    var first = st.hist.length ? st.hist[st.hist.length - 1].d.split('-') : null, cur = m[0] * 12 + m[1];
    $('#cP').disabled = !first || cur <= first[0] * 12 + (first[1] - 1); $('#cN').disabled = cur >= d.getFullYear() * 12 + d.getMonth();
    var al = [0, 0, 0, 0, 0, 0]; st.hist.forEach(function (h) { al[h.li]++; });
    var got = {}; st.hist.forEach(function (h) { if (h.n) got[h.n] = 1; }); var g = Object.keys(got).length;
    $('#cS').innerHTML = st.hist.length ? '<b>これまでに' + st.hist.length + '枚。</b>' + ORD.filter(function (i) { return al[i]; }).map(function (i) { return '<span style="--c:' + LC[i] + '">' + LK[i] + ' ' + al[i] + '</span>'; }).join('') + (g ? '<em>出会った歌 ' + g + ' / 100</em>' : '') : 'まだ一枚もありません。引いた札が、この縄にならんでいきます。';
    var yk = Object.keys(ys).filter(function (y) { return ys[y] && ys[y].n; }).sort().reverse();
    $('#cY').hidden = !yk.length; $('#cY').innerHTML = yk.map(function (y) { return '<button type="button" class="chip" data-y="' + y + '">' + y + '年の一枚を読む</button>'; }).join('');
    $$('#cY button').forEach(function (b) { b.onclick = function () { var r = ys[b.dataset.y]; dlg('<p class="r-t"><span>' + b.dataset.y + '年の一枚</span>' + LK[F[r.n - 1][0]] + '</p>' + fuda(r.n, { q: r.q, year: 1 })); }; });
  }
  /* ---------- 百首 ---------- */
  var sel = 1, fl = -1;
  function match(n) { var f = F[n - 1], v = $('#wQ').value.trim(); return (fl < 0 || f[0] === fl) && (!v || (f[1].replace(/\//g, '') + f[2].replace(/\//g, '') + f[3] + f[4] + f[6]).indexOf(v) >= 0); }
  function wall() {
    var got = {}; st.hist.forEach(function (h) { if (h.n) got[h.n] = 1; }); Object.keys(ys).forEach(function (y) { if (ys[y] && ys[y].n) got[ys[y].n] = 1; });
    var c = 0, firstN = 0, s = ''; for (var n = 1; n <= 100; n++) { var m = match(n); if (m) { c++; firstN = firstN || n; } s += '<button type="button" data-n="' + n + '" class="' + (m ? '' : 'off') + (got[n] ? ' got' : '') + (kan(n).length > 2 ? ' k3' : '') + '"' + (m ? '' : ' tabindex="-1"') + ' style="--c:' + LC[F[n - 1][0]] + '" aria-label="第' + n + '番 ' + LK[F[n - 1][0]] + ' ' + shortUta(n) + '"><span>' + kan(n) + '</span></button>'; }
    $('#wG').innerHTML = s; $('#wC').textContent = c === 100 ? '百枚ぜんぶ' : c ? c + '枚' : '見つかりませんでした。ひらがなでもさがせます。';
    if (c && !match(sel)) sel = firstN; prev();
    $$('#wG button').forEach(function (b) { b.onclick = function () { sel = +b.dataset.n; prev(); if (window.innerWidth < 760) $('#wP').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'nearest' }); }; });
  }
  function prev() {
    $$('#wG button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.n === sel); }); var f = F[sel - 1], u = f[1].split('/');
    $('#wP').innerHTML = '<div class="wp-a">' + A.art(f[5]) + '</div><div class="wp-t"><p class="wp-n" style="--c:' + LC[f[0]] + '">第' + kan(sel) + '番<b>' + LK[f[0]] + '</b></p><p class="wp-u">' + u.slice(0, 3).join('') + '<br>' + u.slice(3).join('') + '</p><p class="wp-b">' + f[3] + '　' + f[4] + '</p></div><button type="button" class="btn btn-ghost" id="wO">札を読む</button>';
    $('#wO').onclick = function () { dlg(fuda(sel)); };
  }
  /* ---------- 割合 ---------- */
  var cnt = [0, 0, 0, 0, 0, 0], tot = 0;
  function own() { var a = [0, 0, 0, 0, 0, 0]; F.forEach(function (x) { a[x[0]]++; }); return a; }
  function dots(l) { return l.map(function (x) { for (var s = '', i = 0; i < x[1]; i++) s += '<i style="--c:' + x[2] + '"></i>'; return s; }).join(''); }
  function odds() {
    var o = own(), zc = { '大吉': LC[0], '吉': LC[3], '半吉': '#8CA3DE', '小吉': LC[2], '末小吉': '#9BC3A9', '末吉': LC[4], '凶': LC[5] };
    var a = ORD.map(function (i) { return [LK[i], o[i], LC[i]]; }), b = D.ZAN.map(function (x) { return [x[0], x[1], zc[x[0]]]; });
    function leg(l) { return '<ul>' + l.map(function (x) { return '<li style="--c:' + x[2] + '">' + x[0] + '<b>' + x[1] + '</b></li>'; }).join('') + '</ul>'; }
    $('#oA').innerHTML = '<div class="dots">' + dots(a) + '</div>' + leg(a); $('#oB').innerHTML = '<div class="dots">' + dots(b) + '</div>' + leg(b);
    bars();
  }
  function bars() {
    var o = own();
    $('#oR').innerHTML = ORD.map(function (i) { var v = tot ? cnt[i] / tot * 100 : 0; return '<li style="--c:' + LC[i] + '"><b>' + LK[i] + '</b><span class="bar"><i style="width:' + v / 30 * 100 + '%"></i><em style="left:' + o[i] / 30 * 100 + '%"></em></span><small>' + (tot ? v.toFixed(1) + '%' : '―') + '</small></li>'; }).join('');
    $('#oT').textContent = tot ? tot.toLocaleString() + '回ためしました。黒い線が、枚数どおりの割合です。' : '黒い線が、枚数どおりの割合です。ためすと、棒がのびます。';
  }
  /* ---------- 読みもの ---------- */
  var IC = {
    mizuura: '<path d="M12 74C26 66 36 82 50 74S76 66 90 74S112 80 118 74V112H12Z" fill="#5FA3C4"/><path d="M34 30L88 20L98 70L44 80Z" fill="#FFFDF6"/><path d="M50 38L56 66M62 36L67 62M74 34L78 56" stroke="#4A7FA5" stroke-dasharray="5 4"/><path d="M20 92C36 86 46 98 60 92S90 86 108 94" stroke="#fff"/>',
    tai: '<path d="M96 16C100 40 80 34 82 54" /><path d="M22 72C30 48 66 44 86 66C94 56 104 52 112 54C108 66 108 78 112 92C102 92 94 86 86 78C66 100 30 96 22 72Z" fill="#E5502E"/><path d="M44 58C52 62 54 80 46 88M62 60L58 66M72 66L68 72M62 76L58 82" stroke="#fff"/><circle cx="36" cy="68" r="4" fill="#fff"/><path d="M58 50C62 42 72 42 78 58" fill="#F5D66D"/>',
    shika: '<path d="M40 100V74C34 66 40 56 52 56H76L82 34L98 38L104 46L92 52L90 74V100H80V80H52V100Z" fill="#C98A5C"/><path d="M86 34C80 26 84 18 78 12M94 36C98 26 94 18 100 12"/><rect x="98" y="42" width="24" height="10" rx="5" fill="#FFFDF6"/><circle cx="56" cy="64" r="2" fill="#fff" stroke="none"/><circle cx="68" cy="68" r="2" fill="#fff" stroke="none"/>',
    yumi: '<path d="M30 12C100 26 100 94 30 108" stroke-width="7"/><path d="M30 12C100 26 100 94 30 108" stroke="#D9472B" stroke-width="3"/><path d="M30 12V108"/><path d="M52 24H64V66H52ZM72 36H84V78H72ZM90 50H102V92H90Z" fill="#FFFDF6"/><path d="M58 32V56M78 44V68M96 58V82" stroke="#4A6FA5"/>',
    omi: '<path d="M34 14H88V106H34Z" fill="#FFFDF6"/><path d="M76 26V84M66 26V72M56 34V88M46 34V78" /><path d="M88 96C100 92 108 84 106 70C96 72 88 80 88 96ZM34 100C22 96 16 88 18 76C28 78 34 86 34 100Z" fill="#5E9A6B"/>',
    norito: '<path d="M62 8V104"/><path d="M62 18H38L50 34H30L46 52H28L42 72H62ZM62 18H86L74 34H94L78 52H96L82 72H62Z" fill="#fff"/><path d="M50 104H74V114H50Z" fill="#B9764C"/>',
    inari: '<path d="M28 26L46 44H78L96 26L98 62C96 84 78 98 62 104C46 98 28 84 26 62Z" fill="#fff"/><path d="M32 34L42 46M92 34L82 46" stroke="#D9472B" stroke-width="5"/><path d="M40 62C44 58 50 58 54 64M70 64C74 58 80 58 84 62"/><path d="M56 82L62 88L68 82Z" fill="#2A2321"/><path d="M52 94H72" stroke="#D9472B" stroke-width="5"/>',
    ringo: '<path d="M62 40C48 28 22 34 24 64C26 90 46 106 62 98C78 106 98 90 100 64C102 34 76 28 62 40Z" fill="#E5502E"/><path d="M62 40C60 28 64 20 70 14"/><path d="M66 26C76 14 92 16 96 22C88 32 74 34 66 26Z" fill="#5E9A6B"/><path d="M36 56C36 48 42 44 46 44" stroke="#fff" stroke-width="4"/>',
    koi: '<path d="M36 10H86V110H36Z" fill="#fff"/><path d="M61 36C54 26 42 32 48 44C52 50 58 54 61 58C64 54 70 50 74 44C80 32 68 26 61 36Z" fill="#E5502E"/><path d="M61 70V98" stroke-width="5"/>',
    uso: '<path d="M40 106V54C36 28 48 14 62 14C78 14 90 28 86 54V106Z" fill="#5E8F9A"/><path d="M42 54C50 64 76 64 84 54V74C74 82 52 82 42 74Z" fill="#E5502E"/><circle cx="54" cy="36" r="4" fill="#fff"/><circle cx="72" cy="36" r="4" fill="#fff"/><path d="M58 44L63 52L68 44Z" fill="#F5D66D"/><path d="M42 90H84M42 98H84" stroke="#fff"/><path d="M40 106H86"/>',
    yokawa: '<path d="M22 20H84V96H22Z" fill="#FFFDF6"/><path d="M34 34H72M34 46H72M34 58H60"/><path d="M106 20L112 28L78 88L68 94L70 82Z" fill="#8A5A3C"/><path d="M70 82L78 88L68 94Z" fill="#2A2321"/>',
    tsujiura: '<path d="M20 78C20 44 50 28 66 44C82 26 112 42 106 78C100 92 82 90 66 70C50 90 26 94 20 78Z" fill="#E9B872"/><path d="M66 44V70M34 66C38 54 48 48 56 50M92 66C90 56 84 50 76 50" /><path d="M58 60L84 14L104 22L74 66Z" fill="#FFFDF6"/><path d="M80 28L92 33M75 38L86 42" stroke="#D9472B"/>'
  };
  function reads() {
    $('#kwL').innerHTML = D.KW.map(function (k) { return '<li style="--bg:' + k[5] + '"><svg viewBox="0 0 124 120" fill="none" stroke="#2A2321" stroke-width="2.800" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + IC[k[0]] + '</svg><h3>' + k[1] + '</h3><p class="pl">' + k[2] + '<span>' + k[3] + '</span></p><p>' + k[4] + '</p></li>'; }).join('');
    $('#koL').innerHTML = D.KO.map(function (k, i) { return '<div><button type="button" aria-expanded="' + (i === 0) + '"><ruby>' + k[0] + '<rt>' + k[1] + '</rt></ruby></button></div>'; }).join('');
    function ko(i) { $$('#koL button').forEach(function (b, j) { b.setAttribute('aria-expanded', i === j); }); $('#koT').innerHTML = '<h3>' + D.KO[i][0] + '<small>' + D.KO[i][1] + '</small></h3><p>' + D.KO[i][2] + '</p>'; }
    $$('#koL button').forEach(function (b, i) { b.onclick = function () { ko(i); }; }); ko(0);
    $('#reL').innerHTML = D.RE.map(function (r) { return '<li class="t' + r[1] + '"><p class="yr">' + r[0] + '</p><div><h3>' + r[2] + '</h3><p>' + r[3] + '</p><p class="sr">' + r[4] + '</p></div></li>'; }).join('');
    $('#taL').innerHTML = D.TA.map(function (t) { return '<li><h3>' + t[0] + '</h3><p class="v ' + t[2] + '">' + t[1] + '</p><p>' + t[3] + '</p></li>'; }).join('');
    var ex = 1; $('#exF').innerHTML = fuda(ex);
    $$('#exL button').forEach(function (b) { b.onclick = function () { $$('#exL button').forEach(function (x) { x.setAttribute('aria-expanded', x === b); }); $$('#exF .hl').forEach(function (x) { x.classList.remove('hl'); }); b.dataset.p.split(',').forEach(function (s) { $$('#exF ' + s).forEach(function (x) { x.classList.add('hl'); }); }); }; }); $('#exL button').click();
  }
  /* ---------- 画像 ---------- */
  function png(n, label, yr) {
    var f = F[n - 1], W2 = 1080, H2 = 1440, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W2; c.height = H2; $('#rMsg').textContent = '画像をつくっています…';
    var S = '"Yuji Syuku",serif', G = '"Zen Kaku Gothic New",sans-serif', all = f.join('') + '第番一二三四五六七八九十百';
    var ready = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('60px "Yuji Syuku"', all), document.fonts.load('700 30px "Zen Kaku Gothic New"', all), document.fonts.load('400 30px "Zen Kaku Gothic New"', all)]).catch(function () {}) : Promise.resolve();
    var im = new Image(), src = A.art(f[5]).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" ');
    var il = new Promise(function (ok) { im.onload = ok; im.onerror = ok; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src); });
    function vert(s, px, py, z, fam, lh) { x.font = z + 'px ' + fam; x.textAlign = 'center'; x.textBaseline = 'middle'; s.split('').forEach(function (ch, i) { x.fillText(ch, px, py + i * (lh || z * 1.08)); }); }
    function wrap(s, px, py, w, z, lh, wt) { x.font = (wt || 400) + ' ' + z + 'px ' + G; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; var l = '', y = py; s.split('').forEach(function (ch) { if (x.measureText(l + ch).width > w && '。、」)'.indexOf(ch) < 0) { x.fillText(l, px, y); y += lh; l = ''; } l += ch; }); x.fillText(l, px, y); return y + lh; }
    Promise.all([ready, il]).then(function () {
      x.fillStyle = '#1F3D36'; x.fillRect(0, 0, W2, H2); x.fillStyle = '#FFFDF6'; x.strokeStyle = '#2A2321'; x.lineWidth = 6; x.fillRect(60, 60, 960, 1320); x.strokeRect(60, 60, 960, 1320); x.fillStyle = LC[f[0]]; for (var i = 0; i < 34; i++) { x.fillRect(82 + i * 27.200, 78, 16, 10); x.fillRect(82 + i * 27.200, 1352, 16, 10); }
      try { x.drawImage(im, 110, 130, 440, 330); } catch (e) {}
      x.fillStyle = '#4a423e'; x.font = '700 28px ' + G; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(label, 110, 520);
      x.fillStyle = '#2A2321'; x.font = '54px ' + S; x.fillText('第' + kan(n) + '番', 110, 590); x.fillStyle = LC[f[0]]; x.font = '118px ' + S; x.fillText(LK[f[0]], 106, 726);
      x.fillStyle = '#2A2321'; var u = f[1].split('/'), ml = Math.max.apply(null, u.map(function (s) { return s.length; })), z = Math.min(66, 590 / ml / 1.08); u.forEach(function (s, i) { vert(s, 944 - i * 80, 170 + (i % 2 ? z * .9 : 0), z, S); });
      x.font = '700 28px ' + G; x.textAlign = 'right'; x.textBaseline = 'alphabetic'; x.fillText(f[3], 980, 806); x.font = '400 22px ' + G; x.fillStyle = '#6f6662'; x.fillText(f[4], 980, 840);
      x.strokeStyle = '#D9CFBC'; x.lineWidth = 3; x.beginPath(); x.moveTo(110, 868); x.lineTo(970, 868); x.stroke();
      x.fillStyle = '#2A2321'; var y = wrap(f[6], 110, 922, 860, 30, 46, 700); y = wrap(f[7], 110, y + 14, 860, 28, 45); x.fillStyle = LC[f[0]]; y = wrap((yr ? 'ことし' : 'きょう') + 'のひとつ　' + f[8], 110, y + 18, 860, 28, 42, 700);
      x.fillStyle = '#6f6662'; x.font = '400 24px ' + G; x.textAlign = 'right'; x.fillText('Myon おみくじ　spirit.u-aim.com/apps/omikuji', 970, 1326);
      c.toBlob(function (b) { var a = document.createElement('a'), o = URL.createObjectURL(b); a.href = o; a.download = 'myon-omikuji-' + n + '.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(o); }, 4000); $('#rMsg').textContent = '画像を保存しました。'; }, 'image/png');
    });
  }
  /* ---------- 窓 ---------- */
  function dlg(h) { $('#dlgBody').innerHTML = h; var d = $('#dlg'); if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); } d.scrollTop = 0; }
  $('#dlgX').onclick = function () { $('#dlg').close(); };
  $('#dlg').addEventListener('click', function (e) { if (e.target === this) this.close(); });
  function hash() { var m = /^#fuda-(\d{1,3})$/.exec(location.hash); if (m && F[m[1] - 1]) { sel = +m[1]; prev(); dlg('<p class="r-t"><span>送られてきた札</span>第' + kan(sel) + '番</p>' + fuda(sel) + '<p class="small">あなたの札は、この窓をとじて、みくじ筒をふって引いてください。</p>'); } }
  /* ---------- はじめる ---------- */
  var d0 = now(); if (d0.getMonth() === 0 && d0.getDate() <= 7 && !ys[d0.getFullYear()]) mode = 'y'; /* 正月のあいだは、初みくじから */
  $$('.more').forEach(function (b) { b.onclick = function () { $(b.dataset.t).classList.remove('sh'); b.hidden = true; }; });
  scene(); sndUI(); drag(); motion();
  $('#omQ').innerHTML = '<button type="button" class="chip" data-q="-1" aria-pressed="true">なんとなく</button>' + IT.map(function (t, i) { return '<button type="button" class="chip" data-q="' + i + '" aria-pressed="false">' + t + '</button>'; }).join('');
  $$('#omQ button').forEach(function (b) { b.onclick = function () { q = +b.dataset.q; $$('#omQ button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }; });
  $('#omGo').onclick = go; $('#omSnd').onclick = function () { snd = snd ? 0 : 1; put(SKEY, snd); sndUI(); play('r'); };
  $$('#omMode button').forEach(function (b) { b.onclick = function () { if (busy) return; mode = b.dataset.m; resetScene(); ui(); var r = doneRec(); if (r) show(r); else { $('#res').hidden = true; $('#res').innerHTML = ''; } }; });
  $('#cP').onclick = function () { CM[1]--; if (CM[1] < 0) { CM[1] = 11; CM[0]--; } cal(); }; $('#cN').onclick = function () { CM[1]++; if (CM[1] > 11) { CM[1] = 0; CM[0]++; } cal(); };
  $('#wF').innerHTML = '<button type="button" class="chip" data-f="-1" aria-pressed="true">すべて</button>' + ORD.map(function (i) { return '<button type="button" class="chip" data-f="' + i + '" aria-pressed="false">' + LK[i] + '</button>'; }).join('');
  $$('#wF button').forEach(function (b) { b.onclick = function () { fl = +b.dataset.f; $$('#wF button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); wall(); }; }); $('#wQ').addEventListener('input', wall);
  $('#oGo').onclick = function () { for (var i = 0; i < 1000; i++) cnt[F[pick() - 1][0]]++; tot += 1000; bars(); };
  $('#cL').innerHTML = '<li>' + knot('#D6402B', 'm') + '結んだ札</li><li>' + knot('#3C64C8', 'p') + '持ち帰った札</li><li>色は吉凶をあらわします</li>';
  cal(); wall(); odds(); reads(); ui(); var r0 = doneRec(); if (r0) show(r0); hash(); window.addEventListener('hashchange', hash);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !busy) { CM = null; cal(); ui(); } });
  window.OM = { pick: pick, kan: kan, fuda: fuda };
})();
