/* 隕石図鑑だけで使う部品: 隕石の絵・落下の割合の帯・なかま分けの木・「隕石かも?」チェック。
   zukan.js のあと、DOMContentLoaded の前に読みこむ(絵をカードより先に登録するため)。 */
(function () {
  'use strict';
  var K = '#2A2321', W = '#fff';
  function S(d, f, w) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + K + '" stroke-width="' + (w || 3) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function C(x, y, r, f, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (f || 'none') + '" stroke="' + K + '" stroke-width="' + (w == null ? 3 : w) + '"/>'; }
  function D(x, y, r, f) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"/>'; }
  var ROCK = 'M14 44c-2-14 8-26 20-28 8-8 22-6 28 2 10 4 12 16 8 26 2 12-8 22-20 22-8 4-22 2-28-6-8-2-10-8-8-16Z';
  var I = window.MZ && window.MZ.icons;
  if (!I) return;
  // 石の隕石: 黒い殻と、断面の丸い粒と金属の点
  I.mchon = function () { return S(ROCK, '#3A3532') + S('M24 30c8-8 26-10 36 0 6 10 2 24-10 28-12 4-26-2-28-14Z', '#E8DCC8', 2) + C(34, 38, 5, '#C9B79C', 1.8) + C(48, 34, 4, '#BFAE92', 1.8) + C(44, 48, 4.5, '#C9B79C', 1.8) + D(30, 49, 1.8, '#8A9097') + D(54, 44, 1.6, '#8A9097') + D(40, 30, 1.4, '#8A9097'); };
  I.mchon2 = function () { var o = C(40, 40, 30, '#F4EBD5'); [[30, 30, 8], [50, 34, 6], [36, 52, 7], [54, 52, 5], [24, 46, 4]].forEach(function (p) { o += C(p[0], p[1], p[2], '#D9CBB3', 2) + '<circle cx="' + (p[0] - p[2] / 3) + '" cy="' + (p[1] - p[2] / 3) + '" r="' + (p[2] / 3) + '" fill="#fff" opacity=".8"/>'; }); return o; };
  I.mcarb = function () { return S(ROCK, '#2E2B29') + D(30, 36, 3, '#F4F1EA') + D(46, 30, 2.2, '#F4F1EA') + D(52, 48, 3.4, '#F4F1EA') + D(36, 52, 1.8, '#F4F1EA') + S('M60 14c2 4 6 4 8 0-2 4 0 8 4 8-4 0-6 4-4 8-2-4-6-4-8 0 2-4 0-8-4-8 4 0 6-4 4-8Z', '#9BD2F0', 2); };
  I.mbasalt = function () { return S(ROCK, '#3A3532') + S('M22 34c10-8 28-10 38 0 4 10 0 22-12 26-12 2-24-2-28-12Z', '#BCA98C', 2) + S('M28 40l8-3M40 46l10-4M32 52l6-2M46 36l6-2', 'none', 2); };
  I.miron = function () { return S('M12 46c-2-12 6-24 18-28 10-6 26-4 32 6 8 8 8 22 0 30-8 10-24 12-36 6-8-2-12-8-14-14Z', '#9AA3AB') + C(26, 34, 4, '#7E868E', 2) + C(48, 28, 5, '#7E868E', 2) + C(54, 48, 4, '#7E868E', 2) + C(36, 52, 3.5, '#7E868E', 2) + S('M22 24c6-4 14-6 20-4', 'none', 2).replace('stroke="#2A2321"', 'stroke="#fff"'); };
  I.mwid = function () { var o = S('M10 40L40 10l30 30-30 30Z', '#DCE3EA'); for (var i = -3; i <= 3; i++) { o += S('M' + (26 + i * 7) + ' ' + (18 - i * 2) + 'l26 40', 'none', 1.4) + S('M' + (14 + i * 2) + ' ' + (46 + i * 7) + 'l44-18', 'none', 1.4); } return o + S('M10 40L40 10l30 30-30 30Z'); };
  I.mpall = function () { var o = C(40, 40, 30, '#B8BEC4'); [[28, 28, 7], [46, 24, 6], [54, 42, 8], [36, 44, 8], [26, 54, 5], [46, 58, 6]].forEach(function (p) { o += S('M' + (p[0] - p[2]) + ' ' + p[1] + 'l' + (p[2] * .6) + ' ' + (-p[2]) + 'h' + (p[2] * .9) + 'l' + (p[2] * .6) + ' ' + p[2] + 'l' + (-p[2] * .5) + ' ' + p[2] + 'h' + (-p[2] * 1.1) + 'Z', '#B5D86A', 2); }); return o; };
  I.mmeso = function () { return S(ROCK, '#A9A39A') + S('M22 32l10-4 4 10-10 4Z', '#E8DCC8', 2) + S('M44 26l10 2-2 10-10-2Z', '#D9CBB3', 2) + S('M40 46l12 2-4 10-10-4Z', '#E8DCC8', 2) + D(32, 54, 2, '#DCE3EA') + D(58, 40, 2, '#DCE3EA'); };
  I.vesta = function () { return S('M14 42c0-16 12-28 28-28 14 0 26 12 24 28-2 16-14 26-28 24-14-2-24-10-24-24Z', '#E8C88A') + C(48, 54, 9, '#D4B06E', 2) + C(30, 30, 5, '#D4B06E', 2) + C(50, 28, 3, '#D4B06E', 2) + S('M64 18l8-8M66 26l10-2', 'none', 2.5); };
  I.mmoon = function () { return C(40, 40, 28, '#EEF3F7') + C(30, 32, 6, '#D5DEE6', 2) + C(48, 50, 8, '#D5DEE6', 2) + C(52, 28, 4, '#D5DEE6', 2) + C(28, 52, 3, '#D5DEE6', 2); };
  I.mmars = function () { return C(40, 40, 28, '#E9785A') + S('M18 32c8 2 12-2 20 0s14 6 24 2', 'none', 2.5) + S('M20 50c10-2 14 4 24 2s12-6 18-2', 'none', 2.5) + C(48, 24, 3, '#C65A3E', 2); };
  I.mfire = function () { return S('M10 70L46 30', 'none', 12).replace('stroke="#2A2321"', 'stroke="#F5D66D"') + S('M16 66L46 32', 'none', 6).replace('stroke="#2A2321"', 'stroke="#F2A33A"') + C(54, 24, 14, '#E5502E') + C(54, 24, 7, '#F5D66D', 2); };
  I.mshower = function () { var o = ''; [[20, 18], [44, 10], [62, 26], [30, 40]].forEach(function (p) { o += S('M' + (p[0] - 12) + ' ' + (p[1] + 22) + 'L' + p[0] + ' ' + (p[1] + 6), 'none', 3).replace('stroke="#2A2321"', 'stroke="#F2A33A"') + C(p[0] + 3, p[1] + 3, 5, '#9AA3AB', 2); }); return o + S('M6 68c12-6 24-6 34 0s22 6 34 0', 'none', 3); };
  I.mhouse = function () { return S('M12 40L40 18l28 22v30H12Z', '#FBF1CC') + S('M30 70V52h20v18', '#fff', 2.5) + S('M46 28L58 6', 'none', 3).replace('stroke="#2A2321"', 'stroke="#F2A33A"') + C(44, 30, 5, '#5E5A55', 2) + S('M40 24l-4-4M48 22l2-6', 'none', 2); };
  I.mshrine = function () { return S('M10 22c10 4 50 4 60 0l-2 8c-10 3-46 3-56 0Z', '#E5502E') + S('M16 36h48', 'none', 4) + S('M22 28v44M58 28v44', 'none', 6).replace(/stroke="#2A2321"/, 'stroke="#E5502E"') + S('M22 28v44M58 28v44', 'none', 1.5) + C(40, 60, 8, '#3A3532', 2.5); };
  I.mice = function () { return S('M6 60l16-22 12 10 14-24 26 36Z', '#EEF3F7') + S('M4 62h72', 'none', 3) + C(30, 58, 4, '#3A3532', 2) + C(50, 56, 3, '#3A3532', 2) + S('M60 14l8 0M64 10l0 8', 'none', 2); };
  I.mcrust = function () { return S(ROCK, '#1F1B19', 4) + S('M22 30c4-4 10-6 16-4M46 22c6 0 10 2 12 6', 'none', 2).replace(/stroke="#2A2321"/g, 'stroke="#8A8079"') + S('M30 50c6 4 14 4 20 0', 'none', 2).replace('stroke="#2A2321"', 'stroke="#8A8079"'); };
  I.mregma = function () { return S(ROCK, '#7E7670') + C(30, 34, 6, '#6A625C', 2) + C(48, 30, 7, '#6A625C', 2) + C(44, 50, 6, '#6A625C', 2) + C(26, 50, 4, '#6A625C', 2); };
  I.mcai = function () { return S(ROCK, '#3A3532') + S('M28 30c4-6 14-6 16 0 4 4 0 12-6 12-8 2-12-6-10-12Z', '#FFFFFF', 2) + S('M46 46c4-2 10 0 10 4s-6 6-10 4-4-6 0-8Z', '#F4F1EA', 2) + D(32, 52, 3, '#C9B79C'); };
  I.mpin = function () { return S('M40 72S16 46 16 32a24 24 0 0 1 48 0c0 14-24 40-24 40Z', '#E5502E') + C(40, 32, 9, '#3A3532', 2.5); };
  I.mglass = function () { return S('M40 8l16 14-4 24 10 10-16 18-12-14-14 4 4-20-10-14 14-4Z', '#7FA05B') + S('M34 22l6 10M46 40l-4 10', 'none', 2).replace(/stroke="#2A2321"/g, 'stroke="#D8EBC2"'); };
  I.mq = function () { return S(ROCK, '#C88A5A') + C(30, 36, 3, '#fff', 2) + C(46, 30, 2.5, '#fff', 2) + C(50, 48, 3.5, '#fff', 2) + C(34, 52, 2.5, '#fff', 2) + '<text x="62" y="26" text-anchor="middle" font-size="22" font-weight="900" fill="#E5502E">?</text>'; };

  var esc = window.MZ.esc;
  document.addEventListener('DOMContentLoaded', function () {
    var $ = function (s) { return document.querySelector(s); };
    // 落下の割合の帯(落ちるのが目撃された隕石 約1100個をもとにした割合)
    var bar = $('#mbar');
    if (bar) {
      var seg = [['ordinary', '普通コンドライト', 80, '#D9CBB3'], ['carbonaceous', '炭素質・エンスタタイト', 6, '#5E5A55'], ['achondrite', 'エコンドライト', 8.2, '#E8C88A'], ['iron', '鉄隕石', 4.5, '#9AA3AB'], ['pallasite', '石鉄隕石', 1, '#B9D19E']];
      bar.innerHTML = '<div class="mb-row">' + seg.map(function (s) { return '<button class="mb-s" type="button" data-z="' + s[0] + '" style="flex:' + s[2] + ' 1 0;--c:' + s[3] + '" aria-label="' + esc(s[1]) + ' 約' + s[2] + '%"><span>' + (s[2] >= 6 ? s[2] + '%' : '') + '</span></button>'; }).join('') + '</div>' +
        '<ul class="mb-key">' + seg.map(function (s) { return '<li><i style="background:' + s[3] + '"></i>' + esc(s[1]) + ' <b>約' + s[2] + '%</b></li>'; }).join('') + '</ul>';
    }
    // 「隕石かも?」チェック
    var box = $('#mchk');
    if (!box) return;
    var Q = [
      ['磁石を近づけると、引きつけられる', 2, -2, 'ほとんどの隕石は鉄ニッケルの金属をふくむので、石の隕石でも磁石に引かれます。'],
      ['大きさのわりに、ずっしり重い', 1, -1, '金属をふくむ隕石は、ふつうの石よりかなり重く感じます。'],
      ['表面が、うすい黒い殻でおおわれている(古いものは茶色くさびている)', 1, 0, '空を通ったときの「溶融皮殻」かもしれません。'],
      ['割れ目や角から、ぴかっと光る金属の点が見える', 2, 0, '石の隕石の断面には、小さな金属の粒が散らばっていることが多いです。'],
      ['内側に、丸いつぶつぶ(粒)が見える', 1, 0, 'コンドライトのコンドリュールかもしれません。'],
      ['表面に、小さな穴(気泡)がたくさんあいている', -3, 0, '気泡の多い石は、溶岩や、製鉄でできるスラグであることがほとんどです。'],
      ['キラキラした結晶や、層・しま模様が見える', -2, 0, '層やしま模様は、地球の堆積岩や変成岩によく見られる特徴です。'],
      ['素焼きの陶器の裏にこすると、赤茶色や真っ黒の線がはっきり残る', -2, 0, '赤茶色なら赤鉄鉱、黒なら磁鉄鉱など、隕石によくまちがわれる地球の鉱物かもしれません。']
    ];
    var ans = {};
    box.innerHTML = '<ol class="mq-list">' + Q.map(function (q, i) {
      return '<li class="mq-i"><p>' + esc(q[0]) + '</p><div class="mq-b" role="group" aria-label="' + esc(q[0]) + '">' +
        [['y', 'はい'], ['n', 'いいえ'], ['u', 'わからない']].map(function (a) { return '<button type="button" class="chip" data-q="' + i + '" data-a="' + a[0] + '" aria-pressed="false">' + a[1] + '</button>'; }).join('') + '</div></li>';
    }).join('') + '</ol><div class="mq-res" id="mqRes" aria-live="polite"></div>';
    function result() {
      var n = Object.keys(ans).length, res = $('#mqRes');
      if (n < Q.length) { res.innerHTML = '<p class="small">あと' + (Q.length - n) + '問です(「わからない」でもかまいません)。</p>'; return; }
      var sc = 0, hints = [];
      Q.forEach(function (q, i) { if (ans[i] === 'y') { sc += q[1]; hints.push(q[3]); } else if (ans[i] === 'n') sc += q[2]; });
      var lv = sc >= 4 ? ['隕石の特徴が、いくつもそろっています', '本物かどうかは、成分を分析しないとわかりません。ぜひ博物館や大学の研究者に相談してみてください。', '#F8E27F'] :
        sc >= 1 ? ['隕石の可能性も、ゼロではありません', '隕石らしい特徴と、地球の石らしい特徴がまじっています。気になるなら、写真をとって専門家に相談するのがいちばんの近道です。', '#DCCFF6'] :
        ['地球の石である可能性が高そうです', '隕石によく似た地球の石や鉄くずは、とてもたくさんあります。それでも気になるときは、専門家に見てもらうと確実です。', '#C9DCB4'];
      res.innerHTML = '<div class="mq-card" style="--c:' + lv[2] + '"><p class="kicker">Result</p><h3>' + lv[0] + '</h3><p>' + lv[1] + '</p>' +
        (hints.length ? '<ul>' + hints.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul>' : '') +
        '<p class="small">この判定は、見た目の特徴から考える目安です。隕石かどうかを決めるものではありません。</p><button type="button" class="btn btn-ghost" id="mqAgain">もう一度チェックする</button></div>';
      $('#mqAgain').addEventListener('click', function () { ans = {}; box.querySelectorAll('.chip').forEach(function (b) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }); result(); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.chip[data-q]'); if (!b) return;
      ans[b.dataset.q] = b.dataset.a;
      b.parentNode.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      result();
    });
    result();
  });
})();
