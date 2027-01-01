/* 日めくりの束(KP): 一枚を描く・めくる・束を横から見る */
(function (root) {
  'use strict';
  var K = root.KY, D = root.KD, A = root.KA, M = K.M, W = 440, H = 600;
  var PAP = '#FFFDF5', INK = '#17352B', NUM = '"Abril Fatface","Playfair Display",Georgia,serif', KJ = '"Shippori Antique B1","Zen Kaku Gothic New","Hiragino Sans",sans-serif', GO = '"Zen Kaku Gothic New","Hiragino Sans","Yu Gothic",sans-serif';
  var DN = '〇一二三四五六七八九', WN = ['日', '月', '火', '水', '木', '金', '土'], WE = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'], ME = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
  function kj(n) { var t = Math.floor(n / 10), o = n % 10; return (t ? (t > 1 ? DN[t] : '') + '十' : '') + (o || !t ? DN[o] : ''); }
  function ky4(y) { return String(y).replace(/\d/g, function (c) { return DN[+c]; }); }
  var ERA = [['令和', 2019, 5, 1], ['平成', 1989, 1, 8], ['昭和', 1926, 12, 25], ['大正', 1912, 7, 30], ['明治', 1868, 1, 1]];
  function wareki(n) { if (n >= M.n2(2051, 1, 1)) return null; for (var i = 0; i < ERA.length; i++) if (n >= M.n2(ERA[i][1], ERA[i][2], ERA[i][3])) { var y = M.ymd(n).y - ERA[i][1] + 1; return [ERA[i][0], y]; } return ['', 0]; }
  function col(d) { return d.w === 0 || d.hol ? '#C4232E' : d.w === 6 ? '#1F57A6' : '#0B6E4F'; }
  function pal(d) { var c = d ? col(d) : '#0B6E4F'; return { i: INK, p: PAP, y: '#F2B632', r: '#D8352F', b: c === '#C4232E' ? '#0B6E4F' : c, a: '#74BD95', g: INK }; }
  var SAY = ['先に、お茶を一杯。', '爪を切るなら、明るいうちに。', '窓をあけて、ひと呼吸。', '予定は、えんぴつで書く。', '靴をそろえると、朝が早い。', '十分だけ、手をつける。', '返事は、短くても早めに。', '帰り道を、ひとつ変えてみる。', '引き出しを、ひとつだけ。', '今日の空の色を、おぼえておく。', 'いい靴下をはく。', '名前をよんで、あいさつを。', '迷ったら、あたたかいほうを。', '「また今度」に、日づけをつける。', '読みかけの本を、三ページ。', 'おつりを、募金箱に。', '夜は、灯りをひとつ減らす。', '捨てる前に、ありがとう。', '早起きより、早寝から。', '手紙は、切手をはったら半分。', '鏡に、ひとふき。', '好きな器で食べる。', '深呼吸は、吐くほうから。', '電話より、会いにいく。', 'よく眠れば、半分かたづく。', '雨の日の傘を、ほめてみる。', '水を一杯、飲んでから考える。', '写真より先に、目で見る。', 'ゆずった席は、気持ちがいい。', '一番風呂を、だれかに。', '大事なものは、手前に置く。', '花の名前を、ひとつ。', '今日できなくても、明日がある。', '笑った話を、ひとつ持って帰る。', 'メモは、机のまんなかに。', '暦より、天気予報。'];
  function say(d) {
    var n = names(d); if (d.hol === '元日') return 'あたらしい束の、一枚め。'; if (!n.all.length) return '名前のない日。白い紙です。'; if (d.f.tensha) return d.f.ichi ? 'ゆるして、まいて、始める日。' : '天が、ゆるす日。'; if (d.ev.length) { var e = { '初寅': '初寅。毘沙門さまの日。', '初巳': '初巳。弁天さまの日。', '初午': '初午。お稲荷さんの日。', '一の酉': '一の酉。熊手の市がたつ。', '二の酉': '二の酉。熊手の市がたつ。', '三の酉': '三の酉。火の用心。' }[d.ev[0]]; if (e) return e; }
    if (d.term) return d.term.nm + '。' + { '小寒': '寒の入り。', '大寒': 'いちばん寒いころ。', '立春': '春の、いちばんはじめ。', '雨水': '雪が、雨にかわるころ。', '啓蟄': '虫が、土から顔を出す。', '春分': '昼と夜が、ほぼ同じ。', '清明': 'すみわたる春の日。', '穀雨': '種をうるおす雨。', '立夏': '夏の、いちばんはじめ。', '小満': '麦の穂が、みちるころ。', '芒種': '稲を植えるころ。', '夏至': '昼が、いちばん長い日。', '小暑': '暑さのはじまり。', '大暑': 'いちばん暑いころ。', '立秋': '秋の、いちばんはじめ。', '処暑': '暑さが、やむころ。', '白露': '草に、露がおりる。', '秋分': '昼と夜が、ほぼ同じ。', '寒露': '露が、冷たくなる。', '霜降': '霜が、おりるころ。', '立冬': '冬の、いちばんはじめ。', '小雪': '雪が、ちらつくころ。', '大雪': '雪が、つもるころ。', '冬至': '昼が、いちばん短い日。' }[d.term.nm];
    if (d.f.full) return '今夜は、満月。'; if (d.f['new']) return '月のない夜。星がよく見える。'; if (d.f.fujo) return 'ひと休みの日。下調べに。'; return SAY[K.mod(d.n * 7, SAY.length)];
  }
  // 名前をより分ける: main=重なりに数える吉日, note=知らせ, bad=ひかえる名, low=こまかい吉, lowb=こまかい凶
  function names(d) {
    var f = d.f, o = { main: [], note: [], bad: [], low: [], lowb: [], all: [] }; D.ORDER.forEach(function (k) { if (!f[k] || (k === 'mi' && f.tsuchinotomi)) return; var t = D.T[k]; (t.k === 'g' ? o.main : t.k === 'b' ? o.bad : o.note).push(k); });
    if (f.butsu) o.bad.push('butsu'); if (f.shakku) o.bad.push('shakku'); D.LOW.forEach(function (k) { if (f[k]) o.low.push(k); }); D.LOWB.forEach(function (k) { if (f[k]) o.lowb.push(k); });
    o.all = o.main.concat(o.note, o.low.filter(function (k) { return k !== 'tenichi'; }), o.bad, o.lowb.filter(function (k) { return ['hassen', 'jippo', 'doyo'].indexOf(k) < 0; })); o.pt = o.main.reduce(function (a, k) { return a + D.T[k].w; }, 0); return o;
  }

  function vt(c, s, x, y, sz, ls) { c.textAlign = 'center'; c.textBaseline = 'middle'; for (var i = 0; i < s.length; i++) c.fillText(s[i], x, y + i * (sz + (ls || 0)) + sz / 2); }
  // 一枚(440×600)
  function page(c, d, mark) {
    var holn = '', C = col(d), P = pal(d), N = names(d), wr = wareki(d.n), i; c.fillStyle = PAP; c.fillRect(0, 0, W, H);
    c.fillStyle = C; c.font = '400 25px ' + KJ; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; (function (s) { c.font = '400 38px ' + KJ; var lim = W / 2 - c.measureText(kj(d.m) + '月').width / 2 - 26 - 10, z = 25; c.font = '400 25px ' + KJ; z = Math.min(25, 25 * lim / c.measureText(s).width); c.font = '400 ' + z + 'px ' + KJ; c.fillText(s, 26, 46); })(wr ? wr[0] + (wr[1] === 1 ? '元' : kj(wr[1])) + '年' : '西暦'); c.textAlign = 'right'; c.font = '400 27px ' + NUM; c.fillText(d.y, W - 26, 46);
    c.textAlign = 'center'; c.font = '400 38px ' + KJ; c.fillText(kj(d.m) + '月', W / 2, 50); c.font = '900 14px ' + GO; c.letterSpacing = '2px'; c.fillText(ME[d.m - 1], W / 2 + 1, 71); c.letterSpacing = '0px';
    c.fillRect(22, 80, W - 44, 3.4); c.fillRect(22, 86, W - 44, 1.2);
    c.font = '400 ' + (d.d > 9 ? 258 : 276) + 'px ' + NUM; c.textBaseline = 'alphabetic'; var tw = c.measureText(d.d).width, mx = 292, sx = Math.min(1, mx / tw); c.save(); c.translate(W / 2, 286); c.scale(sx, 1); c.fillText(d.d, 0, 0); c.restore();
    // 左: 旧暦 右: 干支
    c.fillStyle = INK; c.font = '400 17px ' + KJ; if (d.l) vt(c, '旧' + (d.l.leap ? '閏' : '') + kj(d.l.m) + '月' + (d.l.d === 1 ? '一日' : kj(d.l.d) + '日'), 36, 102, 17, 2.4); vt(c, d.kn, W - 38, 102, 25, 3); c.font = '700 15px ' + GO; vt(c, d.ky, W - 38, 170, 15, 1);
    if (d.hol || d.term || d.ev.length) { var h = d.hol || (d.term ? d.term.nm : d.ev[0]); holn = h; }
    // 曜日
    c.fillStyle = C; c.fillRect(22, 302, W - 44, 46); c.fillStyle = PAP; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '400 29px ' + KJ; c.fillText(WN[d.w] + '曜日', 34, 326); c.textAlign = 'right'; c.font = '400 22px ' + NUM; c.fillText(WE[d.w], W - 34, 327); if (holn) { c.textAlign = 'center'; c.font = '400 20px ' + KJ; c.fillText(holn, 196, 327, 112); }
    // 絵
    if (N.all.length || d.hol) A.draw(c, A.pick(d), 96, 358, 210, P);
    // 印
    var bs = N.bad.filter(function (k) { return k === 'fujo' || k === 'sanrin'; }).slice(0, 1), gs = N.main.concat(N.note), st; if (gs.length + bs.length > 3) gs = gs.filter(function (k) { return k !== 'taian'; }); st = gs.slice(0, 4 - bs.length).concat(bs); var yy = 360, cx = W - 58;
    st.forEach(function (k, j) { var t = D.T[k], nm = t.n, L = nm.length, two = L > 4, x = W - 24 - 34, hh = L * 17 + 14; if (two) hh = 5 * 15 + 12; if (yy + hh > 520) { yy = 360; cx -= 40; } x = cx; var red = t.k !== 'b'; c.save(); if (red) { c.fillStyle = k === 'tensha' || t.k === 'g' ? '#C4232E' : C; rr(c, x, yy, 34, hh, 5); c.fill(); c.fillStyle = PAP; } else { c.strokeStyle = '#6F6E64'; c.lineWidth = 1.8; rr(c, x + 1, yy + 1, 32, hh - 2, 5); c.stroke(); c.fillStyle = '#55544C'; } c.font = '400 ' + (two ? 15 : 17) + 'px ' + KJ; vt(c, nm, x + 17, yy + (two ? 7 : 7), two ? 15 : 17, 0); c.restore(); yy += hh + 6; });
    var ex = st.length; if (N.pt >= 4) { c.save(); c.translate(62, 400); c.rotate(-.14); c.strokeStyle = '#C4232E'; c.lineWidth = 2.6; c.beginPath(); c.arc(0, 0, 31, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, 26.5, 0, 7); c.lineWidth = 1; c.stroke(); c.fillStyle = '#C4232E'; c.font = '400 16px ' + KJ; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('重なる', 0, -8); c.fillText('日', 0, 11); c.restore(); }
    // 中段
    var y = 522, cw = (W - 44) / 3, cell = [['六曜', d.ro == null ? '―' : K.RO[d.ro]], ['十二直', K.CH[d.ch]], ['二十八宿', K.XIU[d.xi]]]; c.strokeStyle = C; c.lineWidth = 1.6; c.strokeRect(22, y, W - 44, 34); c.beginPath(); c.moveTo(22 + cw * .97, y); c.lineTo(22 + cw * .97, y + 34); c.moveTo(22 + cw * 1.86, y); c.lineTo(22 + cw * 1.86, y + 34); c.stroke();
    [[22, cw * .97], [22 + cw * .97, cw * .89], [22 + cw * 1.86, cw * 1.14]].forEach(function (q, i) { c.fillStyle = C; c.font = '700 14.5px ' + GO; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(cell[i][0], q[0] + 10, y + 18); c.fillStyle = INK; c.font = '400 21px ' + KJ; c.textAlign = 'right'; c.fillText(cell[i][1], q[0] + q[1] - 12, y + 18); });
    c.fillStyle = INK; c.font = '400 20px ' + KJ; c.textAlign = 'center'; c.fillText(say(d), W / 2, 578, W - 50);
    if (mark) { c.save(); c.globalCompositeOperation = 'multiply'; c.strokeStyle = '#E0403A'; c.lineCap = 'round'; c.lineWidth = 7; c.globalAlpha = .82; c.beginPath(); for (i = 0; i <= 60; i++) { var a = -2.1 + i / 60 * 6.7, r = 1 + .05 * Math.sin(a * 2) + i * .0008; c[i ? 'lineTo' : 'moveTo'](W / 2 + Math.cos(a) * 152 * r, 196 + Math.sin(a) * 106 * r); } c.stroke(); c.restore(); }
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  /* ---- めくれる束 ---- */
  // 台紙 520×760。紙は (40,104) から。まわりに、紙がとぶ余白をとる
  var MW = 520, MH = 764, PX = 40, PY = 112, MG = { l: 320, t: 230, r: 60, b: 90 };
  function Pad(cv, opt) {
    var c = cv.getContext('2d'), s = this, cache = {}, an = null, q = 1, dpr = 1, rm = opt.rm; s.n = opt.n; s.p = 0; s.from = null;
    s.size = function () { var w = opt.width(); q = w / MW; dpr = Math.min(2, root.devicePixelRatio || 1); cv.width = Math.round((MW + MG.l + MG.r) * q * dpr); cv.height = Math.round((MH + MG.t + MG.b) * q * dpr); cv.style.width = (MW + MG.l + MG.r) * q + 'px'; cv.style.height = (MH + MG.t + MG.b) * q + 'px'; cv.style.marginLeft = -MG.l * q + 'px'; cv.style.marginTop = -MG.t * q + 'px'; cv.parentNode.style.height = MH * q + 'px'; cv.parentNode.style.width = w + 'px'; cache = {}; s.draw(); };
    s.clear = function () { cache = {}; s.draw(); };
    function img(n, back) {
      var k = n + (back ? 'b' : ''); if (cache[k]) return cache[k]; if (Object.keys(cache).length > 14) cache = {};
      var o = document.createElement('canvas'), z = q * dpr, x; o.width = Math.ceil(W * z); o.height = Math.ceil(H * z); x = o.getContext('2d');
      if (back) { x.fillStyle = '#F4EFDF'; x.fillRect(0, 0, o.width, o.height); x.globalAlpha = .1; x.drawImage(img(n), 0, 0); } else { x.scale(z, z); page(x, K.day(n), opt.mark(n)); } return cache[k] = o;
    }
    function mount() {
      var d = K.day(s.n), a = M.n2(d.y, 1, 1), N = M.n2(d.y + 1, 1, 1) - a, left = N - (s.n - a) - 1, yk = K.mod(d.y - 4, 60);
      c.fillStyle = 'rgba(20,50,40,.16)'; rr(c, 10, 16, MW, MH - 4, 14); c.fill(); c.fillStyle = '#C4232E'; rr(c, 0, 0, MW, MH, 14); c.fill(); c.strokeStyle = '#F2B632'; c.lineWidth = 2; rr(c, 11, 11, MW - 22, MH - 22, 8); c.stroke();
      c.fillStyle = '#17352B'; c.beginPath(); c.arc(MW / 2, 28, 7, 0, 7); c.fill(); c.fillStyle = '#E8D9B0'; c.beginPath(); c.arc(MW / 2 - 1.5, 26.5, 3, 0, 7); c.fill();
      c.fillStyle = '#FFE9B8'; c.textBaseline = 'middle'; c.font = '400 31px ' + KJ; c.textAlign = 'left'; c.fillText(ky4(d.y), 40, 66); c.textAlign = 'right'; c.fillText(K.kn(yk), MW - 104, 66); c.font = '700 14px ' + GO; c.fillText(['ね', 'うし', 'とら', 'う', 'たつ', 'み', 'うま', 'ひつじ', 'さる', 'とり', 'いぬ', 'い'][yk % 12] + 'どし', MW - 104, 92); A.draw(c, A.BRK[yk % 12], MW - 100, 40, 76, { i: '#3A0A0E', p: '#FFF3D6', y: '#F2B632', r: '#E8635A', b: '#F2B632', a: '#F2B632', g: '#8E1620' });
      c.textAlign = 'left'; c.font = '700 14px ' + GO; c.fillText('ミュオンの日めくり', 41, 92);
      // のこりの紙の厚み
      var th = Math.max(0, Math.round(left / 365 * 11)); for (var i = th; i >= 0; i--) { c.fillStyle = i % 2 ? '#E4DCC6' : '#F8F2E2'; c.fillRect(PX + i * .9, PY + i * 1.25, W, H); } c.fillStyle = 'rgba(60,10,10,.25)'; c.fillRect(PX + th * .9, PY + H + th * 1.25, W, 3);
      c.fillStyle = '#FFE9B8'; c.textAlign = 'center'; c.font = '400 19px ' + KJ; c.fillText(left ? 'のこり、' + left + '枚' : 'さいごの一枚', MW / 2, MH - 25);
    }
    function bind() { c.fillStyle = '#17352B'; c.fillRect(PX - 3, PY - 9, W + 6, 15); c.fillStyle = '#F2B632'; [70, 220, 370].forEach(function (x) { rr(c, PX + x - 15, PY - 4, 30, 5, 2.5); c.fill(); }); }
    var an0 = Math.PI * .32, ux = -Math.cos(an0), uy = -Math.sin(an0), rot = Math.atan2(uy, ux), DL = W * Math.cos(an0) + H * Math.sin(an0), R = 46;
    // im を、右下のかどから L だけめくった形で描く。s は、かどからの距離(u の向き)
    function curl(n, L, tx) {
      var F = img(n), B = img(n, true), X = PX, Y = PY; c.save(); if (tx) { c.globalAlpha = tx.a; c.translate(X + W / 2 + tx.x, Y + H / 2 + tx.y); c.rotate(tx.r); c.translate(-X - W / 2, -Y - H / 2); }
      c.translate(X + W, Y + H); c.rotate(rot);                          // いま x 軸が u の向き、原点が右下のかど
      function sheet(im, sh) { c.save(); c.rotate(-rot); c.drawImage(im, -W, -H, W, H); if (sh) { c.fillStyle = sh; c.fillRect(-W, -H, W, H); } c.restore(); }
      var big = 2000; c.save(); c.beginPath(); c.rect(L, -big, big, big * 2); c.clip(); sheet(F); c.restore();
      if (L > 0) {
        var g = c.createLinearGradient(L - R - 34, 0, L + 2, 0); if (!tx) { c.save(); c.rotate(-rot); c.beginPath(); c.rect(-W, -H, W, H); c.clip(); c.rotate(rot); g.addColorStop(0, 'rgba(30,40,30,0)'); g.addColorStop(1, 'rgba(30,40,30,.28)'); c.fillStyle = g; c.fillRect(L - R - 34, -big, R + 36, big * 2); c.restore(); }
        var st = 26, dt = Math.PI * R / st, i, t, t1, p0, p1, th; 
        for (i = 0; i < st; i++) { t = i * dt; if (t > L) break; t1 = Math.min(L, t + dt); p0 = L - R * Math.sin(t / R); p1 = L - R * Math.sin(t1 / R); th = (t + t1) / 2 / R; if (Math.abs(p1 - p0) < .01) continue; strip(i * dt, t1, p0, p1, th < Math.PI / 2 ? F : B, 'rgba(20,35,25,' + (th < Math.PI / 2 ? .05 + .2 * Math.sin(th) : .22 * Math.sin(th)).toFixed(3) + ')'); }
        t = Math.PI * R; if (L > t) { c.save(); c.shadowColor = 'rgba(20,35,25,.3)'; c.shadowBlur = 18 * q * dpr; c.beginPath(); c.rect(L - .6, -big, big, big * 2); c.clip(); c.translate(L - t, 0); c.scale(-1, 1); c.translate(-(L), 0); c.translate(L - t - (L - t), 0); flat(B, L, t); c.restore(); }
      }
      function strip(t0, t1, p0, p1, im, sh) { var s0 = L - t0, s1 = L - t1, k = (p1 - p0) / (s1 - s0), a = Math.min(p0, p1) - .35, b = Math.max(p0, p1) + .35; c.save(); c.beginPath(); c.rect(a, -big, b - a, big * 2); c.clip(); c.transform(k, 0, 0, 1, p0 - s0 * k, 0); sheet(im, sh); c.restore(); }
      function flat() { }
      if (L > Math.PI * R) { var tt = Math.PI * R; c.save(); c.beginPath(); c.rect(L - .5, -big, big, big * 2); c.clip(); c.transform(-1, 0, 0, 1, 2 * L - tt, 0); c.beginPath(); c.rect(-big, -big, big + L - tt + .5, big * 2); c.clip(); c.shadowColor = 'rgba(20,35,25,.35)'; c.shadowBlur = 16 * q * dpr; sheet(B); c.restore(); }
      c.restore();
    }
    s.draw = function () {
      if (!q) return; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); var z = q * dpr; c.setTransform(z, 0, 0, z, MG.l * z, MG.t * z); mount(); c.drawImage(img(s.n), PX, PY, W, H);
      if (s.from != null) { var p = s.p, L = ez(Math.min(1, p / .78)) * (DL + 30), k = Math.max(0, (p - .5) / .5), tx = k > 0 ? { x: 30 * k + 120 * k * k, y: -60 * k + 640 * k * k * k, r: .05 * k + .5 * k * k, a: 1 - Math.pow(k, 4) } : null; curl(s.from, L, tx); }
      bind();
    };
    function ez(x) { return x * x * (3 - 2 * x) * .45 + x * .55; }
    // n の日へ。となりの日なら、めくる
    s.go = function (n, fast) {
      cancelAnimationFrame(an); an = null; var old = s.n; if (n === old && s.from == null) { s.draw(); return; }
      if (rm || fast || Math.abs(n - old) > 400) { s.n = n; s.from = null; s.draw(); return; }
      if (n > old) { s.from = old; s.n = n; run(0, 1, 760); } else { s.from = n; run(1, 0, 620, function () { s.n = n; }); }
    };
    function run(a, b, ms, end) { var t0 = performance.now(); s.p = a; (function f(t) { var k = Math.min(1, Math.max(0, (t - t0) / ms)); s.p = a + (b - a) * (b > a ? k : 1 - Math.pow(1 - k, 2)); if (k >= 1) { an = null; if (end) end(); s.from = null; s.draw(); } else { s.draw(); an = requestAnimationFrame(f); } })(t0); }
    // 手でめくる
    var dr = null, hit = cv.parentNode; hit.addEventListener('pointerdown', function (e) { if (e.button) return; cancelAnimationFrame(an); if (an) { s.from = null; an = null; s.draw(); } dr = { x: e.clientX, y: e.clientY, on: false, n: s.n, t: e.timeStamp }; });
    addEventListener('pointermove', function (e) { if (!dr) return; var dx = e.clientX - dr.x, dy = e.clientY - dr.y; if (!dr.on) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; if (e.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx)) { dr = null; return; } dr.on = true; dr.back = dx > 0 && dx > -dy; try { hit.setPointerCapture(e.pointerId); } catch (_) {} if (dr.back) { s.from = dr.n - 1; } else { s.from = dr.n; s.n = dr.n + 1; } }
      var v = ((dr.back ? dx : -dx) * .8 + (dr.back ? dy : -dy) * .8) / q / 420; s.p = dr.back ? Math.max(0, 1 - Math.max(0, v)) : Math.max(0, Math.min(.96, v)); if (!rm) s.draw(); });
    function up() { if (!dr) return; var w = dr; dr = null; if (!w.on) { opt.pick(1, true); return; } var ok = w.back ? s.p < .72 : s.p > .2; if (w.back) { if (ok) { run(s.p, 0, 420, function () { s.n = w.n - 1; }); opt.set(w.n - 1); } else run(s.p, 1, 300); } else if (ok) { run(s.p, 1, 520); opt.set(w.n + 1); } else run(s.p, 0, 260, function () { s.n = w.n; }); }
    addEventListener('pointerup', up); addEventListener('pointercancel', function () { if (dr && dr.on) { s.from = null; s.n = dr.n; s.draw(); } dr = null; });
  }

  /* ---- 束を横から見る ---- */
  function edge(cv, o) {                                                 // o: y 年, sel, today, shown, hide(さける名)
    var w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, root.devicePixelRatio || 1); if (!w) return; cv.width = w * dpr; cv.height = h * dpr; var c = cv.getContext('2d'); c.scale(dpr, dpr);
    var Y = K.year(o.y), N = Y.length, u = w / N, base = h - 22, ph = h < 130 ? 40 : 66; c.fillStyle = '#A9C2B7'; c.fillRect(0, base, w, 3);
    Y.forEach(function (d, i) {
      var x = i * u, j = K.mod(d.n * 7919, 7) - 3, gone = d.n < o.today && !o.noTorn && o.y === M.ymd(o.today).y, out = o.out && o.out(d), sh = o.shown.filter(function (k) { return d.f[k] && !(k === 'mi' && d.f.tsuchinotomi && o.shown.indexOf('tsuchinotomi') >= 0); }), t = gone ? 13 + K.mod(d.n * 31, 6) : ph + j * .7, bad = sh.length && sh.every(function (k) { return D.T[k].k === 'b'; });
      if (out) t = 7; if (bad && !gone && !out) t -= 13; c.fillStyle = i % 2 ? '#FFFDF5' : '#EFE8D6'; c.fillRect(x, base - t, u + .3, t); if (out) return; if (gone) c.globalAlpha = .5;
      sh = sh.filter(function (k) { return D.T[k].k !== 'b'; }).sort(function (a, b) { return D.T[a].w - D.T[b].w; }).slice(-4); var y = base - t; sh.forEach(function (k) { var b = D.T[k], hh = b.w >= 3 ? 40 : b.w === 2 ? 24 : 9; if (gone) hh *= .5; hh *= h < 130 ? .6 : h < 180 ? .85 : 1; c.fillStyle = b.c; c.fillRect(x - (u < 2 ? .25 : 0), y - hh, Math.max(u, 1.5), hh + .5); y -= hh; }); if (bad) { c.fillStyle = '#8E8C80'; c.fillRect(x, base - t, Math.max(u, 1.2), 4); } c.globalAlpha = 1;
    });
    c.font = '700 12px ' + GO; c.textBaseline = 'top'; c.textAlign = 'left'; c.fillStyle = '#17352B'; Y.forEach(function (d, i) { if (d.d === 1) { c.fillRect(i * u, base + 3, 1.2, 6); c.fillText(d.m + (w > 600 ? '月' : ''), i * u + 3, base + 6); } });
    if (o.sel != null && M.ymd(o.sel).y === o.y) { var i = o.sel - M.n2(o.y, 1, 1), x = (i + .5) * u; c.fillStyle = '#C4232E'; c.fillRect(x - Math.max(1.4, u / 2), 15, Math.max(2.8, u), base - 15); c.beginPath(); c.moveTo(x - 9, 3); c.lineTo(x + 9, 3); c.lineTo(x, 17); c.fill(); }
  }
  root.KP = { page: page, Pad: Pad, edge: edge, names: names, kj: kj, wareki: wareki, col: col, pal: pal, say: say, W: W, H: H, KJ: KJ, GO: GO, NUM: NUM, WN: WN, rr: rr, INK: INK, PAP: PAP };
})(window);
