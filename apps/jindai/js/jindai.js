/* 神代文字図鑑 — 碑の森、見くらべ、一覧、組み立て、絵あて、名前の石碑 */
(function () {
  'use strict';
  var J = window.JD, M = window.JM, O = window.JO, Z = window.ZK, $ = function (s) { return document.querySelector(s); };
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var KAMI = '#F2EBDC', SUMI = '#1C1A1D';
  var GO = ['アイウエオ', 'カキクケコ', 'サシスセソ', 'タチツテト', 'ナニヌネノ', 'ハヒフヘホ', 'マミムメモ', 'ヤ ユ ヨ', 'ラリルレロ', 'ワヰヱヲン'];
  var HIFU = 'ヒフミヨイムナヤコトモチロラネシキルユヰツワヌソヲタハクメカウオエニサリヘテノマスアセヱホレケ'.split('');
  var OLD = 'ア イ ウ エ ヲ カ キ ク ケ コ サ シ ス セ ソ タ チ ツ テ ト ナ ニ ヌ ネ ノ ハ ヒ フ ヘ ホ マ ミ ム メ モ ヤ YI ユ YE ヨ ラ リ ル レ ロ ワ ヰ WU ヱ オ'.split(' ');
  var hira = function (k) { return k.replace(/[ァ-ン]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); }); };
  var esc = window.MZ.esc;

  // カードの絵: 「文字の種類:かな」
  Z.cards.forEach(function (c) {
    var m = /^(\w+):(.+)$/.exec(c[5]);
    if (!m || m[1] === 't') return;
    window.MZ.icons[c[5]] = function () { return '<g transform="translate(40 40) scale(.6)" style="color:' + SUMI + '">' + J.group(J.paths(m[1], m[2])) + '</g>'; };
  });

  /* ===== 一つのことばが、八つの文字に着がえる ===== */
  var words = ['やま', 'みず', 'かみ', 'そら', 'ひふみ', 'こころ', 'りゅう'], cur = '';
  function strip(sc, list, i) {
    var n = list.length, H = window.innerWidth <= 700 ? 165 : 270, step = Math.min(window.innerWidth <= 700 ? 78 : 112, (H - 6) / n), k = step / 100, y0 = (H - step * n) / 2;
    return '<span class="kk-s"><svg viewBox="-50 0 100 ' + H + '" preserveAspectRatio="xMidYMid meet" class="draw" style="--d:' + (i * .06).toFixed(2) + 's" aria-hidden="true">' + list.map(function (c, m) {
      var y = y0 + step * (m + .5);
      if (sc === 'now') return '<text x="0" y="' + (y + 29 * k).toFixed(1) + '" text-anchor="middle" style="font-size:' + (82 * k).toFixed(1) + 'px">' + hira(c) + '</text>';
      var g = J.sub(sc, c), b = J.has(sc, g) ? J.group(J.paths(sc, g), { anim: 1 }) : /<g class="mushi">.*?<\/g>/.exec(J.svg(sc, g))[0];
      return '<g transform="translate(0 ' + y.toFixed(1) + ') scale(' + (k * .96).toFixed(3) + ')">' + b + '</g>';
    }).join('') + '</svg></span>';
  }
  function kikae(w) {
    var r = J.kana(w, 5); if (!r.list.length) { $('#kkMsg').textContent = w ? 'ひらがなか、カタカナで入れてください。' : ''; return; }
    cur = w;
    $('#kk').innerHTML = '<div class="now">' + strip('now', r.list, 0) + '<b>いまのかな</b></div>' + O.map(function (s, i) { return '<button type="button" data-go="' + s + '" aria-label="' + M[s].n + 'で「' + esc(w) + '」。一覧を見る">' + strip(s, r.list, i + 1) + '<b>' + M[s].n.replace('(', '<wbr>(') + '</b><small>' + M[s].y + '</small></button>'; }).join('');
    var m = []; if (r.over) m.push('はじめの5文字だけを書いています。'); if (r.changed) m.push('濁点や小さい字は、神代文字にはないので、もとの大きさのにごらない音で書いています。'); if (r.list.indexOf('ン') >= 0) m.push('「ん」の字があるのは龍体文字だけなので、ほかは「む」で書いています。'); if (r.list.some(function (c) { return 'オヰヱ'.indexOf(c) >= 0; })) m.push('対馬の日文で欠けている字は、もとの紙が虫に食われて、読めなかったところです。');
    $('#kkMsg').textContent = m.join('');
    document.querySelectorAll('#kkChips .chip').forEach(function (b) { var on = b.textContent === w; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  $('#kkChips').innerHTML = words.map(function (w) { return '<button type="button" class="chip">' + w + '</button>'; }).join('');
  $('#kkChips').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (b) { $('#kkIn').value = ''; kikae(b.textContent); } });
  $('#kkIn').addEventListener('input', function (e) { if (e.isComposing) return; kikae(this.value.trim() || 'やま'); }); $('#kkIn').addEventListener('compositionend', function () { kikae(this.value.trim() || 'やま'); });
  $('#kk').addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) { tab(b.dataset.go); go('#list'); } });
  kikae('やま');
  var nar = window.innerWidth <= 700; window.addEventListener('resize', function () { var n = window.innerWidth <= 700; if (n !== nar) { nar = n; kikae(cur); } });
  function go(s) { $(s).scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); }

  /* ===== 文字のくわしい画面 ===== */
  function glyph(sc, id) {
    var k = { YI: 'イ', YE: 'エ', WU: 'ウ' }[id] || id, d = $('#dlg'), all = GO.join('').replace(/ /g, ''), i = all.indexOf(k), m = M[sc], miss = !J.has(sc, id);
    var pr = all[(i + all.length - 1) % all.length], nx = all[(i + 1) % all.length], note = '';
    if (sc === 'ryu' && window.JN[k]) note = window.JN[k];
    if (sc === 'tsushima' && miss) note = 'この字は、もとの紙が虫に食われて読めなかった、と「疑字篇」に書かれています。';
    if (sc === 'ahiru' && k === 'オ') note = '1819年の本では、「お」と「を」に同じ形が使われています。'; if (sc === 'ahiru' && k === 'ア') note = '組み立ての表に「あ」のマスはなく、1819年の本には、このような形でのっています。';
    if (id === 'YI' || id === 'YE' || id === 'WU') note = 'ヤ行・ワ行の場所にある、もう一つの「' + hira(k) + '」です。';
    if ((sc === 'izumo' || sc === 'awa') && (k === 'オ' || k === 'ヲ')) note = '一覧では、「' + hira(k) + '」が' + (k === 'オ' ? 'ワ行' : 'ア行') + 'に入っています。江戸時代のなかばまで信じられていた、古いならびです。';
    if (k === 'ン' && miss) note = 'この文字に「ん」の字はありません。';
    $('#dlgBody').innerHTML = '<div class="gd"><div class="gd-b" id="gdB">' + J.svg(sc, id, { anim: 1, cls: 'draw' }) + '</div><div><p class="en">' + m.yl.replace('年', '').replace('〜', '–') + '</p><h2>' + hira(k) + '</h2><p><b>' + m.n + '</b>の「' + hira(k) + '」。<br>' + m.from + 'をもとに、描きおこしました。</p>' + (miss ? '' : '<button type="button" class="tool" id="gdRe">もう一度書く</button>') + '</div></div>' + (note ? '<p class="gd-n">' + note + '</p>' : '') + (sc === 'ryu' ? '<p class="gd-n">形の見どころは<a href="../ryutai/">龍体文字図鑑</a>へ。</p>' : '') + '<p class="gd-h">同じ「' + hira(k) + '」を、八つの文字で</p><div class="gd-r">' + O.map(function (s) { return '<button type="button" data-g="' + s + ':' + k + '"' + (s === sc ? ' class="on"' : '') + '>' + J.svg(s, k) + M[s].n.replace('(古体)', '') + '</button>'; }).join('') + '</div><div class="gd-f"><button type="button" class="tool" data-g="' + sc + ':' + pr + '">← ' + hira(pr) + '</button><button type="button" class="tool" data-g="' + sc + ':' + nx + '">' + hira(nx) + ' →</button></div>';
    if (!d.open) d.showModal(); d.scrollTop = 0;
    if ($('#gdRe')) $('#gdRe').addEventListener('click', function () { $('#gdB').innerHTML = J.svg(sc, id, { anim: 1, cls: 'draw' }); });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (b) { var p = b.dataset.g.split(':'); glyph(p[0], p[1]); } });

  /* ===== 八つの五十音表 ===== */
  $('#tabs').innerHTML = O.map(function (s) { return '<button type="button" role="tab" id="t-' + s + '" aria-controls="tpan" aria-selected="false" data-t="' + s + '">' + J.svg(s, 'ミ') + M[s].n + '</button>'; }).join('');
  function tab(s) {
    var m = M[s], ls = m.ord === 'ひふみ' ? HIFU : (s === 'izumo' || s === 'awa') ? OLD : s === 'toyo' ? OLD.map(function (k) { return k === 'ヲ' ? 'オ' : k === 'オ' ? 'ヲ' : k; }) : GO.join('').replace(/ /g, '').split('');
    document.querySelectorAll('#tabs button').forEach(function (b) { var on = b.dataset.t === s; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    var old = ls === OLD, n = ls.filter(function (k) { return J.has(s, k); }).length;
    $('#tpan').setAttribute('aria-labelledby', 't-' + s);
    $('#tpan').innerHTML = '<div class="tp-i"><h3>' + m.n + '</h3><p class="rd">' + m.r + '</p><p>' + m.look + '</p><dl><dt>世に出た年</dt><dd>' + m.yl + '。' + m.src + '</dd><dt>どこに伝わったとされるか</dt><dd>' + m.who + '</dd><dt>図のもと</dt><dd>' + m.from + '</dd></dl><button type="button" class="lk" data-z="' + s + '_c">くわしい解説</button></div><div class="tg"><p class="tg-cap">' + (m.ord === 'ひふみ' ? '「ひふみ よいむなや こともちろ…」と、神代文字によくある順にならべています。' : old ? '本のとおりのならびです。赤いところで、「お」と「を」が入れかわっています。' : '五十音の順にならべています。') + (n < ls.length ? '' + ls.length + '音のうち、読めるのは' + n + '字です。' : '') + '</p>' + ls.map(function (k) { var y = { YI: 'イ', YE: 'エ', WU: 'ウ' }[k] || k; return '<button type="button" data-g="' + s + ':' + k + '"' + (old && (k === 'オ' || k === 'ヲ') ? ' class="sw"' : '') + ' aria-label="' + m.n + 'の「' + hira(y) + '」">' + J.svg(s, k) + '<span>' + hira(y) + '</span></button>'; }).join('') + '</div>';
  }
  $('#tabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) tab(b.dataset.t); });
  $('#tabs').addEventListener('keydown', function (e) { var i = O.indexOf((e.target.dataset || {}).t), n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (i < 0 || !n) return; e.preventDefault(); var s = O[(i + n + O.length) % O.length]; tab(s); $('#t-' + s).focus(); });
  tab('kusa');

  /* ===== 碑の森(ヒーロー): 灯りをかざすと、石の文字が読める ===== */
  function slab(g) { // 拓本の石のりんかく(名前の石碑でも使う)
    var P = [[34, 60], [58, 26], [210, 18], [390, 24], [548, 16], [574, 44], [580, 220], [572, 420], [582, 590], [560, 622], [380, 616], [200, 626], [42, 618], [22, 588], [28, 400], [20, 210]];
    g.beginPath(); P.forEach(function (p, n) { var q = P[(n + 1) % P.length], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (!n) g.moveTo(mx, my); else g.lineTo(p[0] + (mx - p[0]) * .1, p[1] + (my - p[1]) * .1), g.quadraticCurveTo(p[0], p[1], mx, my); }); g.closePath();
  }
  (function () {
    var box = $('#mori'), cv = $('#moriCv'), rail = $('#moriG'), cx = cv.getContext('2d'), W = 0, H = 0, S = 1, st = [], lit, lt = document.createElement('canvas'), lx = lt.getContext('2d'), rad = 0, D = 0, mask, raf = 0, on = false, t0 = 0;
    var L = { x: 0, y: 0, tx: 0, ty: 0, free: true, back: 0 }, LET = ['ヒ', 'フ', 'ミ'];
    lt.className = 'lt'; cv.after(lt); // 灯りの当たる円だけを、小さな紙で動かす
    // 石のかたち(幅1、高さ1のなかで)
    var SH = [[[.1, 1], [.03, .5], [.12, .13], [.34, .02], [.66, .04], [.9, .16], [.97, .55], [.9, 1]], [[.06, 1], [.1, .4], [.16, .1], [.55, .0], [.86, .1], [.93, .5], [.96, 1]], [[.04, 1], [.0, .6], [.08, .22], [.4, .06], [.78, .0], [.98, .24], [.94, .7], [.98, 1]], [[.08, 1], [.08, .08], [.14, .03], [.86, .03], [.92, .08], [.92, 1]]];
    var ORD = [0, 3, 2, 1, 3, 0, 1, 2], HG = [.86, 1, .8, .95, .84, 1, .88, .93];
    rail.innerHTML = O.map(function (s, i) { return '<button type="button" data-s="' + s + '" style="--h:' + HG[i] + '" aria-label="' + M[s].n + '、' + M[s].yl + '。一覧を見る"><i></i><span><b>' + M[s].n.replace('(古体)', '') + '</b><em>' + M[s].y + '</em></span></button>'; }).join('');
    function rng(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
    function mk() { var c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; var g = c.getContext('2d'); g.setTransform(S, 0, 0, S, 0, 0); return [c, g]; }
    function shape(g, r, k) {
      var P = SH[ORD[k]].map(function (p) { return [r.x + p[0] * r.w, r.y + p[1] * r.h]; }), n;
      g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (n = 1; n < P.length - 1; n++) { var a = P[n], b = P[n + 1], e = n === P.length - 2; g.quadraticCurveTo(a[0], a[1], e ? b[0] : (a[0] + b[0]) / 2, e ? b[1] : (a[1] + b[1]) / 2); } g.closePath();
    }
    function lay(r) { var c = Math.min(r.w * .74, r.h * .275); return LET.map(function (k, i) { return { k: J.has(r.s, k) ? k : 'ア', x: r.w / 2, y: r.h * .53 - c + i * c, z: c / 100 * .86 }; }); }
    function letters(g, r, col, w) {
      g.strokeStyle = col; g.lineCap = g.lineJoin = 'round';
      lay(r).forEach(function (l) { g.save(); g.translate(r.x + l.x, r.y + l.y); g.scale(l.z, l.z); g.lineWidth = w; J.paths(r.s, l.k).forEach(function (p) { g.stroke(new Path2D(p)); }); g.restore(); });
    }
    function scene(g, light) {
      var R = rng(77), i, x, q, gy = st[0].floor, sm = W < 760;
      q = g.createLinearGradient(0, 0, 0, H); if (light) { q.addColorStop(0, '#2B3244'); q.addColorStop(.6, '#4A4136'); q.addColorStop(1, '#4E4A2C'); } else { q.addColorStop(0, '#0B111D'); q.addColorStop(.55, '#17212E'); q.addColorStop(1, '#0D1512'); } g.fillStyle = q; g.fillRect(0, 0, W, H);
      if (!light) { // 月と、もや
        var mx = W * (sm ? .82 : .76), my = sm ? 78 : 150, mr = sm ? 34 : 74; q = g.createRadialGradient(mx, my, mr * .6, mx, my, mr * 5); q.addColorStop(0, 'rgba(214,224,232,.30)'); q.addColorStop(1, 'rgba(214,224,232,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = '#E4E6DF'; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill(); g.fillStyle = 'rgba(150,164,172,.35)';[[-.3, -.2, .24], [.25, .1, .3], [-.1, .42, .16], [.34, -.42, .13]].forEach(function (p) { g.beginPath(); g.arc(mx + p[0] * mr, my + p[1] * mr, p[2] * mr, 0, 7); g.fill(); });
      }
      // 杉のみき(奥から手前へ)
      for (var d = 0; d < 3; d++) { var n = Math.round(W / (sm ? 46 : 62) / (1 + d * .55)); for (i = 0; i < n; i++) { x = (i + R() * .9) / n * W; if (d && Math.abs(x - W * (sm ? .82 : .76)) < (sm ? 40 : 88)) { R(); R(); continue; } var w = (6 + d * 9 + R() * (6 + d * 8)) * (sm ? .62 : 1), sway = (R() - .5) * 16; g.fillStyle = light ? ['#3B3B3E', '#4C4338', '#5A4732'][d] : ['#1A2532', '#121B26', '#0A1119'][d]; g.beginPath(); g.moveTo(x - w * .34 + sway, 0); g.lineTo(x + w * .34 + sway, 0); g.lineTo(x + w * .5, gy); g.lineTo(x + w * 1.1, gy + 10); g.lineTo(x - w * 1.1, gy + 10); g.lineTo(x - w * .5, gy); g.fill(); if (light && d > 0) { g.strokeStyle = 'rgba(20,14,10,.35)'; g.lineWidth = 1; for (var z = -1; z <= 1; z++) { g.beginPath(); g.moveTo(x + z * w * .2 + sway, 0); g.lineTo(x + z * w * .28, gy); g.stroke(); } } } q = g.createLinearGradient(0, gy - 210 + d * 50, 0, gy + 6); q.addColorStop(0, 'rgba(120,146,160,0)'); q.addColorStop(1, light ? 'rgba(196,168,120,.16)' : 'rgba(120,146,160,.15)'); g.fillStyle = q; g.fillRect(0, gy - 210, W, 230); }
      // 地面
      var rows = {}; st.forEach(function (r) { rows[r.floor] = 1; }); Object.keys(rows).map(Number).sort(function (a, b) { return a - b; }).forEach(function (fy, ri) {
        q = g.createLinearGradient(0, fy - 16, 0, fy + 130); q.addColorStop(0, light ? '#66612F' : '#16221C'); q.addColorStop(1, light ? '#3F3B22' : '#0A120E'); g.fillStyle = q; g.beginPath(); g.moveTo(0, fy - 4); for (x = 0; x <= W; x += 40) g.lineTo(x, fy - 8 + Math.sin(x * .011 + ri * 2) * 6); g.lineTo(W, fy - 8); g.lineTo(W, H); g.lineTo(0, H); g.fill();
        st.forEach(function (r) { if (r.floor === fy) stone(g, r, light); });
        for (i = 0; i < W / 4; i++) { x = R() * W; var gh = 5 + R() * 13; g.strokeStyle = light ? 'rgba(178,176,84,' + (.35 + R() * .5) + ')' : 'rgba(52,78,62,' + (.35 + R() * .5) + ')'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, fy + 9 + R() * 8); g.quadraticCurveTo(x + 1, fy - gh * .3, x + (R() - .5) * 12, fy + 4 - gh); g.stroke(); }
      });
    }
    function stone(g, r, light) {
      var R = rng(31 + r.i * 97), q, n; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(r.x + r.w / 2, r.y + r.h, r.w * .66, 9, 0, 0, 7); g.fill();
      g.save(); shape(g, r, r.i); q = g.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h); if (light) { q.addColorStop(0, '#A99E88'); q.addColorStop(.55, '#8F8571'); q.addColorStop(1, '#6E6853'); } else { q.addColorStop(0, '#46525D'); q.addColorStop(.4, '#2F3942'); q.addColorStop(1, '#1D2527'); } g.fillStyle = q; g.fill(); g.clip();
      for (n = 0; n < r.w * r.h / 34; n++) { var b = R(); g.fillStyle = b > .5 ? (light ? 'rgba(255,244,214,' + (R() * .22) + ')' : 'rgba(190,206,214,' + (R() * .1) + ')') : 'rgba(16,14,12,' + (R() * .3) + ')'; g.fillRect(r.x + R() * r.w, r.y + R() * r.h, .7 + R() * 2.1, .7 + R() * 1.7); }
      for (n = 0; n < 16; n++) { var mx = r.x + (R() < .5 ? R() * .22 : 1 - R() * .22) * r.w, my = r.y + r.h * (.62 + R() * .42), mr = r.w * (.05 + R() * .13); q = g.createRadialGradient(mx, my, 0, mx, my, mr); q.addColorStop(0, light ? 'rgba(126,136,58,.6)' : 'rgba(36,54,44,.6)'); q.addColorStop(1, light ? 'rgba(126,136,58,0)' : 'rgba(36,54,44,0)'); g.fillStyle = q; g.fillRect(mx - mr, my - mr, mr * 2, mr * 2); } // こけ
      g.restore(); shape(g, r, r.i); g.strokeStyle = light ? 'rgba(255,238,196,.35)' : 'rgba(176,198,212,.3)'; g.lineWidth = 1.6; g.stroke();
      g.save(); g.translate(1.6, 2); letters(g, r, light ? 'rgba(255,246,220,.55)' : 'rgba(150,172,186,.18)', 9); g.restore(); letters(g, r, light ? '#231A12' : '#12191F', 8);
    }
    function size() {
      var b = box.getBoundingClientRect(); W = Math.round(b.width); H = Math.round(b.height); if (!W || !H) return; S = Math.min(window.devicePixelRatio || 1, W > 1000 ? 1.5 : 2); cv.width = Math.round(W * S); cv.height = Math.round(H * S);
      st = [].map.call(rail.children, function (e, i) { var r = e.querySelector('i').getBoundingClientRect(); return { i: i, s: O[i], e: e, x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height, floor: Math.round(r.bottom - b.top) }; });
      st.forEach(function (r) { r.e.querySelector('i').innerHTML = '<svg viewBox="0 0 ' + r.w + ' ' + r.h + '" aria-hidden="true">' + lay(r).map(function (l) { return '<g transform="translate(' + l.x.toFixed(1) + ' ' + l.y.toFixed(1) + ') scale(' + l.z.toFixed(3) + ')">' + J.group(J.paths(r.s, l.k)) + '</g>'; }).join('') + '</svg>'; }); // 照らされた文字は、しばらく光る
      cx.setTransform(S, 0, 0, S, 0, 0); scene(cx, false); var a = mk(); scene(a[1], true); lit = a[0];
      rad = Math.round(Math.max(120, Math.min(230, W * .3))); D = rad * 2; lt.width = lt.height = Math.round(D * S); lt.style.width = lt.style.height = D + 'px';
      mask = document.createElement('canvas'); mask.width = mask.height = lt.width; var g = mask.getContext('2d'), q; g.setTransform(S, 0, 0, S, 0, 0); q = g.createRadialGradient(rad, rad, 0, rad, rad, rad); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(.42, 'rgba(0,0,0,.86)'); q.addColorStop(.75, 'rgba(0,0,0,.32)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, D, D);
      if (!L.x) { L.x = L.tx = st[1].x; L.y = L.ty = st[1].y + st[1].h * .5; } draw(0);
    }
    function draw(t) {
      if (!lit) return; var x = Math.round(L.x - rad), y = Math.round(L.y - rad), q;
      lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = 'source-over'; lx.clearRect(0, 0, lt.width, lt.height); lx.drawImage(lit, -x * S, -y * S);
      lx.setTransform(S, 0, 0, S, 0, 0); q = lx.createRadialGradient(rad, rad, 0, rad, rad, rad * .8); q.addColorStop(0, 'rgba(255,178,84,.30)'); q.addColorStop(.35, 'rgba(255,150,60,.13)'); q.addColorStop(1, 'rgba(255,140,50,0)'); lx.fillStyle = q; lx.fillRect(0, 0, D, D);
      lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = 'destination-in'; lx.drawImage(mask, 0, 0);
      lt.style.transform = 'translate(' + x + 'px,' + y + 'px)'; lt.style.opacity = calm ? 1 : (.95 + Math.sin(t / 190) * .03 + Math.sin(t / 83) * .02).toFixed(3);
    }
    function step(t) {
      raf = requestAnimationFrame(step); if (!on || !st.length) { cancelAnimationFrame(raf); raf = 0; return; } if (t - t0 < 24) return; var dt = Math.min(60, t - t0 || 16); t0 = t;
      if (L.free) { var n = st.length, p = (t / 2600) % n, i = Math.floor(p), f = p - i, a = st[i], b = st[(i + 1) % n], e = f < .55 ? 0 : (1 - Math.cos((f - .55) / .45 * Math.PI)) / 2, c = function (r, h) { return h ? r.y + r.h * .5 : r.x + r.w * .5; }; L.tx = c(a) + (c(b) - c(a)) * e; L.ty = c(a, 1) + (c(b, 1) - c(a, 1)) * e + Math.sin(t / 700) * 10; } else if (L.back && t > L.back) { L.free = true; L.back = 0; }
      var k = 1 - Math.pow(.0022, dt / 1000 * (L.free ? .7 : 1.6)); L.x += (L.tx - L.x) * k; L.y += (L.ty - L.y) * k;
      st.forEach(function (r) { var dx = Math.max(0, Math.abs(L.x - r.x - r.w / 2) - r.w * .35), dy = Math.max(0, Math.abs(L.y - r.y - r.h / 2) - r.h * .42), hit = dx * dx + dy * dy < 900; if (hit !== r.on) { r.on = hit; r.e.classList.toggle('lit', hit); } });
      draw(t);
    }
    function run() { if (on && !raf && !calm) { t0 = performance.now(); raf = requestAnimationFrame(step); } }
    function to(x, y, hold) { L.free = false; L.back = hold ? performance.now() + hold : 0; L.tx = x; L.ty = y; if (calm) { L.x = x; L.y = y; draw(0); } }
    box.addEventListener('pointermove', function (e) { var b = box.getBoundingClientRect(); to(e.clientX - b.left, e.clientY - b.top, 5000); }, { passive: true });
    box.addEventListener('pointerleave', function () { L.back = performance.now() + 900; });
    rail.addEventListener('focusin', function (e) { var r = st.filter(function (q) { return q.e === e.target; })[0]; if (r) to(r.x + r.w / 2, r.y + r.h / 2, 8000); });
    rail.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { tab(b.dataset.s); go('#list'); } });
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 160); });
    size(); if (window.ResizeObserver) new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(size, 160); }).observe(box);
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { on = e[0].isIntersecting; run(); }).observe(box); else { on = true; run(); }
  })();

  /* ===== 龍体文字図鑑への帯 ===== */
  $('#rlG').innerHTML = 'アカサタナハマヤラワリユ'.split('').map(function (k) { return '<button type="button" data-g="ryu:' + k + '" aria-label="龍体文字の「' + hira(k) + '」">' + J.svg('ryu', k) + '<span>' + hira(k) + '</span></button>'; }).join('');


  /* ===== 阿比留文字の組み立て ===== */
  (function () {
    var CO = ['ク', 'ス', 'ツ', 'ヌ', 'フ', 'ム', 'ユ', 'ル', 'ウ'], CN = { 'ク': 'カ行', 'ス': 'サ行', 'ツ': 'タ行', 'ヌ': 'ナ行', 'フ': 'ハ行', 'ム': 'マ行', 'ユ': 'ヤ行', 'ル': 'ラ行', 'ウ': 'ワ行' }, VO = ['ア', 'イ', 'ウ', 'エ', 'オ'], c = 'ク', v = 'ア';
    var box = function (t, k, dx) { return '<svg class="gs" viewBox="-50 -50 100 100" aria-hidden="true"><g transform="translate(' + dx + ' 0)">' + J.group(J.part(t, k)) + '</g></svg>'; };
    var cb = function (k) { return box('cons', k, 23); }, vb = function (k) { return box('vow', k, { 'ア': -23, 'イ': -22, 'ウ': -23, 'エ': -18, 'オ': -23 }[k]); };
    function draw() {
      var k = J.P.rows[c]['アイウエオ'.indexOf(v)];
      $('#kmBig').innerHTML = '<svg class="gs draw" viewBox="-50 -50 100 100" aria-hidden="true">' + J.group(J.part('cons', c).concat(J.part('vow', v)), { anim: 1 }) + '</svg>';
      $('#kmTxt').innerHTML = '<b>' + hira(k) + '</b>' + CN[c] + 'の部品 + 「' + hira(v) + '」の部品';
      document.querySelectorAll('#kmC button').forEach(function (b) { var on = b.dataset.k === c; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      document.querySelectorAll('#kmV button').forEach(function (b) { var on = b.dataset.k === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    }
    $('#kmC').innerHTML = CO.map(function (k) { return '<button type="button" data-k="' + k + '">' + cb(k) + '<span>' + CN[k] + '</span></button>'; }).join('');
    $('#kmV').innerHTML = VO.map(function (k) { return '<button type="button" data-k="' + k + '">' + vb(k) + '<span>' + hira(k) + '</span></button>'; }).join('');
    $('#kmC').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { c = b.dataset.k; draw(); } });
    $('#kmV').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { v = b.dataset.k; draw(); } });
    $('#kmHan').innerHTML = [['カ行 k', 'c', 'ク', 'ㄱ'], ['サ行 s', 'c', 'ス', 'ㅅ'], ['タ行 t', 'c', 'ツ', 'ㄷ'], ['ナ行 n', 'c', 'ヌ', 'ㄴ'], ['ハ行 h', 'c', 'フ', 'ㅎ'], ['マ行 m', 'c', 'ム', 'ㅁ'], ['ラ行 r', 'c', 'ル', 'ㄹ', 1], ['「あ」', 'v', 'ア', 'ㅏ'], ['「い」', 'v', 'イ', 'ㅣ'], ['「う」', 'v', 'ウ', 'ㅜ'], ['「お」', 'v', 'オ', 'ㅗ']].map(function (r) { return '<tr' + (r[4] ? ' class="no"' : '') + '><td>' + r[0] + '</td><td>' + (r[1] === 'c' ? cb : vb)(r[2]) + '</td><td lang="ko">' + r[3] + '</td></tr>'; }).join('');
    draw();
  })();

  /* ===== 豊国文字の絵あて ===== */
  (function () {
    var Q = window.JQ, i = 0, ok = 0, sh = function (a) { a = a.slice(); for (var n = a.length - 1; n > 0; n--) { var r = Math.floor(Math.random() * (n + 1)), t = a[n]; a[n] = a[r]; a[r] = t; } return a; };
    function show() {
      var q = Q[i]; $('#qzArt').innerHTML = J.svg('toyo', q[0], { anim: 1, cls: 'draw', label: '豊国文字の絵' });
      $('#qzN').textContent = (i + 1) + ' / ' + Q.length + '問め'; $('#qzA').innerHTML = ''; $('#qzNext').hidden = true;
      $('#qzO').innerHTML = sh([q[1]].concat(q[2])).map(function (a) { return '<button type="button">' + a + '</button>'; }).join('');
    }
    $('#qzO').addEventListener('click', function (e) {
      var b = e.target.closest('button'), q = Q[i]; if (!b || b.disabled) return; var hit = b.textContent === q[1]; if (hit) ok++;
      document.querySelectorAll('#qzO button').forEach(function (x) { x.disabled = true; if (x.textContent === q[1]) x.classList.add('ok'); else if (x === b) x.classList.add('ng'); });
      $('#qzA').innerHTML = '<b>' + (hit ? '正解!' : '答えは「' + q[1] + '」') + '</b> 「' + hira(q[0]) + '」と読みます。' + q[3];
      $('#qzNext').hidden = false; $('#qzNext').textContent = i === Q.length - 1 ? '結果を見る' : 'つぎの絵';
    });
    $('#qzNext').addEventListener('click', function () {
      if (i < Q.length - 1) { i++; show(); return; }
      if ($('#qzO').children.length) { $('#qzN').textContent = '結果'; $('#qzO').innerHTML = ''; $('#qzA').innerHTML = '<b>' + Q.length + '問中 ' + ok + '問 正解</b><br>豊国文字の古体は、日本語の一音に、その音ではじまるものの絵をあてたものが多いとされます。'; this.textContent = 'もう一度'; i = Q.length - 1; } else { i = 0; ok = 0; Q = sh(Q); show(); }
    });
    show();
  })();

  /* ===== なぜ ===== */
  $('#bars').innerHTML = '<div>奈良時代の日本語<i style="width:100%">60</i></div><div>神代文字の多く<i style="width:' + (47 / 60 * 100).toFixed(1) + '%">47</i></div>';
  (function () {
    var row = function (n, ks) { return '<div class="wo-r"><b>' + n + '</b>' + ks.split('').map(function (k) { return '<span' + ('オヲ'.indexOf(k) >= 0 ? ' class="sw"' : '') + '>' + J.svg('izumo', n === 'ワ行' && k === 'ウ' ? 'WU' : k) + hira(k) + '</span>'; }).join('') + '</div>'; };
    $('#wo').innerHTML = '<p class="wo-h">出雲石窟文字の一覧</p>' + row('ア行', 'アイウエヲ') + row('ワ行', 'ワヰウヱオ');
  })();

  /* ===== 世に出た年 ===== */
  (function () {
    var X = function (y) { return 150 + (y - 1762) / (2030 - 1762) * 910; }, o = '<svg viewBox="0 0 1080 420" role="img" aria-label="神代文字が世に出た年をならべた図。1778年から1975年まで">', by = 318, T = 50, lab = function (x, left) { return ' x="' + (left ? x - 33 : x + 33) + '"' + (left ? ' text-anchor="end"' : ''); };
    o += '<path d="M8 ' + by + 'H1068" stroke="#1C1A1D" stroke-width="3"/>'; [1800, 1850, 1900, 1950, 2000].forEach(function (y) { o += '<path d="M' + X(y) + ' ' + (by - 5) + 'v10" stroke="#1C1A1D" stroke-width="2"/><text class="wn-e" x="' + X(y) + '" y="' + (by + 24) + '" text-anchor="middle">' + y + '</text>'; });
    var g = [['kusa', 1778, -42, 2], ['awa', 1779, -42, 1], ['ana', 1804, 0, 3], ['ahiru', 1819, 62, 2], ['izumo', 1819, 62, 1], ['tsushima', 1819, 62, 0], ['toyo', 1837, 176, 0], ['ryu', 1975, 0, 0]];
    g.forEach(function (q) {
      var m = M[q[0]], x0 = X(q[1]), x = x0 + q[2], t = by - 24 - T - q[3] * 72;
      o += '<g class="wn-g" tabindex="0" role="button" data-z="' + q[0] + '_c" aria-label="' + m.n + '、' + m.yl + '"><path d="M' + x0 + ' ' + by + (q[0] === 'toyo' ? 'V' + (by - 12) + 'H' + x + 'V' + (t + T) : 'V' + (t + T / 2) + 'H' + x) + '" fill="none" stroke="#1C1A1D" stroke-width="1.5"/><circle cx="' + x0 + '" cy="' + by + '" r="6" fill="#C6361F"/><rect x="' + (x - T / 2) + '" y="' + t + '" width="' + T + '" height="' + T + '" rx="3"/><g transform="translate(' + x + ' ' + (t + T / 2) + ') scale(.41)">' + J.group(J.paths(q[0], 'ヒ')) + '</g><text class="wn-t"' + lab(x, q[2] < 0) + ' y="' + (t + 20) + '">' + m.n.replace('(古体)', '') + '</text><text class="wn-y"' + lab(x, q[2] < 0) + ' y="' + (t + 41) + '">' + q[1] + '</text></g>';
    });
    [['カ', 'カタカムナ文字', '1960年代', 1967, 1, 'katakamuna', -30], ['ヲ', 'ヲシテ', '1770年代', 1772, 0, 'woshite', -22]].forEach(function (q) { var x = X(q[3]) + q[6], t = by - 24 - T - q[4] * 72; o += '<g class="wn-g h" tabindex="0" role="button" data-z="' + q[5] + '" aria-label="' + q[1] + '、' + q[2] + '"><path d="M' + X(q[3]) + ' ' + by + 'V' + (t + T) + '" stroke="#8d7a5a" stroke-width="1.4" stroke-dasharray="4 4"/><rect x="' + (x - T / 2) + '" y="' + t + '" width="' + T + '" height="' + T + '" rx="3"/><text class="big" x="' + x + '" y="' + (t + 33) + '" text-anchor="middle">' + q[0] + '</text><text class="wn-t"' + lab(x, q[5] === 'woshite') + ' y="' + (t + 20) + '">' + q[1] + '</text><text class="wn-e"' + lab(x, q[5] === 'woshite') + ' y="' + (t + 40) + '">' + q[2] + '</text></g>'; });
    [[1776, '宣長が「お・を」を正す', 'start', 0], [1850, '伴信友が退ける', 'middle', 0], [1936, '狩野亨吉の批判', 'end', 0], [1953, '山田孝雄の論文', 'middle', 1], [2018, '龍体文字のブーム', 'end', 0]].forEach(function (q) { var x = X(q[0]), y = by + 58 + q[3] * 34; o += '<path d="M' + x + ' ' + (by + (q[0] === 1850 || q[0] === 1953 ? 30 : 4)) + 'V' + (y - 16) + '" stroke="#a89a80" stroke-width="1.4"/><text class="wn-e" x="' + (q[2] === 'end' ? x + (q[0] === 1936 ? 34 : 40) : x - (q[2] === 'start' ? 2 : 0)) + '" y="' + y + '" text-anchor="' + q[2] + '">' + q[0] + '年 ' + q[1] + '</text>'; });
    o += '</svg>';
    var L = [[1776, '', '宣長が「お」と「を」を正す'], [1778, 'kusa'], [1779, 'awa'], [1804, 'ana'], [1819, 'ahiru'], [1819, 'izumo'], [1819, 'tsushima'], [1837, 'toyo'], [1850, '', '伴信友が、神代文字を退ける'], [1936, '', '狩野亨吉の批判'], [1953, '', '山田孝雄の論文で、議論がほぼ終わる'], [1975, 'ryu'], [2018, '', '龍体文字のブームがはじまる']];
    $('#wn').innerHTML = '<div class="wn-pc">' + o + '</div><ol class="wn-sp">' + L.map(function (q, i) { var same = i && L[i - 1][0] === q[0]; return '<li' + (q[1] ? '' : ' class="ev"') + '>' + (same ? '' : '<em>' + q[0] + '</em>') + (q[1] ? '<button type="button" data-z="' + q[1] + '_c">' + J.svg(q[1], 'ヒ') + M[q[1]].n + '</button>' : q[2]) + '</li>'; }).join('') + '</ol>';
  })();

  /* ===== 場所 ===== */
  $('#pl').innerHTML = [
    ['ahiru', 'アカギ', '三夜沢赤城神社の「神代文字の碑」', '群馬県前橋市', '参道ぞいに立つ、1870年(明治3年)の碑です。上の一行が阿比留文字できざまれ、平田篤胤のあとをついだ鐵胤と、その子の延胤が文をつくりました。', '前橋市指定重要文化財'],
    ['ahiru', 'クナト', '本村の神代文字碑', '長野県安曇野市豊科', '文政年間(1818〜1830年)の、道の神さまの石碑です。ヤチマタヒコ、ヤチマタヒメ、クナトの三柱の名が、阿比留文字でならびます。1961年に読みとかれました。', '安曇野市有形文化財・南豊科駅の近く'],
    ['ahiru', 'ナマツ', '岩津の「なまず」の歌碑', '徳島県阿波市', '吉野川の岸、大きな常夜灯の下にあります。国学者の岩雲花香が1862年によんだ歌で、ふだんは静かに隠れ、いざというとき動くなまずに、自分の志をたくしたとされます。', '徳島県立博物館の館報で紹介'],
    ['awa', 'クヱラ', '唐桑の御崎神社の石碑', '宮城県気仙沼市', '阿波文字で「クヱラツカ」ときざまれていると、明治の『日本古代文字考』にのっています。白いくじらの伝説にちなむ「鯨塚」とみられます。', 'いまの状態は確かめられていません'],
    ['kusa', 'アキル', '阿伎留神社と琴平社の版木', '東京都あきる野市', '神代文字の歌をほった版木が伝わるとされます。社に古くあったという板は、1830年の火事で失われたといいます。', 'ふだん見られるかは確かめられていません'],
    ['ryu', 'ウマシ', '浮嶋神社の御守り', '愛媛県東温市', 'ウマシアシカビヒコヂを主祭神とする神社です。2022年から、龍体文字の御守りがつくられています。', '数量限定・予約制のことがあります'],
    ['toyo', 'ミオハ', '安閑神社の「神代文字の石」', '滋賀県高島市', 'うずや線がきざまれた、まだだれも読めていない石です。一覧にある神代文字とは別のもので、もとは橋に使われていたと伝わります。', '境内で見られます'],
    ['kusa', 'ヒフミ', '『神字日文伝』の原本', 'おうちのパソコンやスマホ', '国立国会図書館デジタルコレクションで、1819年の本を、全ページ無料で見られます。この図鑑のもとになった本です。', '「神字日文伝」でさがす']
  ].map(function (p) { return '<article><div class="pl-s" aria-hidden="true">' + J.kana(p[1]).list.map(function (k) { return J.svg(p[0], k); }).join('') + '</div><div><h3>' + p[2] + '</h3><p class="wh">' + p[3] + '</p><p>' + p[4] + '</p><p class="kd">' + p[5] + '</p></div></article>'; }).join('');

  /* ===== 名前の石碑 ===== */
  (function () {
    var cv = $('#mkCv'), sc = 'kusa', ink = 'sumi', INK = { sumi: ['#1C1A1D', '#C6361F'], shu: ['#A92A18', '#1C1A1D'], roku: ['#1F5246', '#C6361F'] };
    $('#mkSc').innerHTML = O.map(function (s) { return '<button type="button" class="chip' + (s === sc ? ' on' : '') + '" data-v="' + s + '" aria-pressed="' + (s === sc) + '">' + M[s].n.replace('(古体)', '') + '</button>'; }).join('');
    function draw() {
      var r = J.kana($('#mkIn').value, 10), L = r.list.map(function (k) { return J.sub(sc, k); }), W = 900, H = 1200, g = cv.getContext('2d'); cv.width = W; cv.height = H;
      var s = 7; function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
      g.fillStyle = '#F4EEDF'; g.fillRect(0, 0, W, H); var q, x, y;
      for (q = 0; q < 700; q++) { g.strokeStyle = 'rgba(150,120,70,' + (.05 + rnd() * .1).toFixed(2) + ')'; g.lineWidth = 1; x = rnd() * W; y = rnd() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 34 - 17, y + rnd() * 34 - 17); g.stroke(); }
      g.save(); g.translate(70, 60); g.scale(760 / 600, 960 / 640); slab(g); g.restore(); g.fillStyle = INK[ink][0]; g.fill(); g.save(); g.clip();
      for (q = 0; q < 30; q++) { x = rnd() * W; y = rnd() * H; var R = 90 + rnd() * 200, gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, rnd() > .5 ? 'rgba(242,235,220,.09)' : 'rgba(0,0,0,.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
      g.fillStyle = KAMI; for (q = 0; q < 9000; q++) { var b = rnd(); g.globalAlpha = b * b * .55; g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2, 1 + rnd() * 1.6); } g.globalAlpha = 1;
      var n = L.length, col = n > 5 ? 2 : 1, per = Math.ceil(n / col), cell = Math.min(col === 2 ? 300 : 430, 800 / Math.max(per, 1)), miss = false;
      g.strokeStyle = '#F4EDDD'; g.lineCap = g.lineJoin = 'round';
      L.forEach(function (k, i) { var c = Math.floor(i / per), w = i % per; x = 450 + (col === 2 ? (c ? -1 : 1) * cell * .56 : 0); y = 540 - (per - 1) * cell / 2 + w * cell; if (!J.has(sc, k)) { miss = true; g.fillStyle = 'rgba(244,237,221,.3)'; g.beginPath(); g.ellipse(x, y, cell * .22, cell * .28, .3, 0, 7); g.fill(); return; } g.save(); g.translate(x, y); var z = cell / 100 * .94; g.scale(z, z); g.lineWidth = sc === 'ryu' ? 5.6 : 7; J.paths(sc, k).forEach(function (p) { g.stroke(new Path2D(p)); }); g.restore(); });
      g.fillStyle = INK[ink][0]; for (q = 0; q < 4200; q++) { g.globalAlpha = rnd() * .5; g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2.2, 1 + rnd() * 1.8); } g.globalAlpha = 1; g.restore();
      g.fillStyle = '#2A2321'; g.textAlign = 'left'; g.font = '800 40px "Kaisei Tokumin","Zen Kaku Gothic New",serif'; g.fillText(r.list.length ? hira(r.list.join('')) : '', 84, 1108); g.font = '500 25px "Kaisei Tokumin","Zen Kaku Gothic New",serif'; g.fillText(M[sc].n + 'で書く  ·  Myon 神代文字図鑑', 84, 1150);
      g.save(); g.translate(782, 1106); g.rotate(-.04); g.fillStyle = INK[ink][1]; g.fillRect(-40, -40, 80, 80); g.strokeStyle = KAMI; g.lineWidth = 8; g.scale(.66, .66); (J.paths(sc, 'ミ')).forEach(function (p) { g.stroke(new Path2D(p)); }); g.restore();
      var m = []; if (!r.list.length) m.push('ひらがなか、カタカナで入れてください。'); if (r.drop.length) m.push('「' + r.drop.slice(0, 5).join('') + '」は書けないので、とばしています。'); if (r.over) m.push('はじめの10文字だけを書いています。'); if (r.changed) m.push('濁点・小さい字・「ー」は、神代文字にはありません。'); if (r.list.indexOf('ン') >= 0 && sc !== 'ryu') m.push('「ん」は「む」で書いています。'); if (miss) m.push('かすれているのは、もとの本で虫に食われていた字です。');
      $('#mkMsg').textContent = m.join(''); cv.setAttribute('aria-label', '「' + hira(r.list.join('')) + '」を' + M[sc].n + 'できざんだ石碑の拓本'); $('#mkSave').disabled = !r.list.length;
    }
    function pick(id, f) { $(id).addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; this.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); f(b.dataset.v); draw(); }); }
    pick('#mkSc', function (v) { sc = v; }); pick('#mkInk', function (v) { ink = v; });
    $('#mkIn').addEventListener('input', draw);
    $('#mkSave').addEventListener('click', function () { cv.toBlob(function (b) { var u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'jindai-moji.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }, 'image/png'); });
    draw(); if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('800 40px "Kaisei Tokumin"', 'みゅおん'), document.fonts.load('500 25px "Kaisei Tokumin"', '神代文字')]).then(draw).catch(function () { });
  })();
})();
