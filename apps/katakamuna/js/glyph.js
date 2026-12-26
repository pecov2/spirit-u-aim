/* カタカムナ文字の形。円・線・小円の部品の組み合わせで、Myon が描きおこしたもの(フォントや画像は使っていません)。
   形は3つの資料を見くらべて確かめ、資料で分かれる「レ」だけ2とおり持っています。
   部品: A1〜A4 = 大きな円の四分の一(右上・左上・左下・右下) / H,V = 横線・縦線 / Hr,Hl,Vt,Vb = その半分
         h2,v2 = 円の中の2本線 / RU = 左右に分かれた半円 / E,NE,N,NW,W,SW,S,SE = 小円の位置 */
(function () {
  'use strict';
  var R = 30, r = 6;
  var DEF = {
    'ア': 'A1 A4 V H E', 'イ': 'A2 A3 V Hl W', 'ウ': 'A1 A2 H V N', 'エ': 'V N S', 'オ': 'A3 H Vb SW',
    'カ': 'H V E', 'キ': 'O V h2', 'ク': 'A1 A4 V NE', 'ケ': 'H V NW SE', 'コ': 'A3 A4 H V E SE',
    'サ': 'O H v2', 'シ': 'A2 A3 V W', 'ス': 'A3 A4 H SE', 'セ': 'H V NE SW', 'ソ': 'A1 A4 V W',
    'タ': 'O H', 'チ': 'H V N', 'ツ': 'H V E N W S', 'テ': 'O H N S', 'ト': 'H V',
    'ナ': 'A3 A4 H V S', 'ニ': 'A1 A2 H S', 'ヌ': 'A4 H Vb SE', 'ネ': 'H V NE NW SW SE', 'ノ': 'O H NW SE',
    'ハ': 'H W E', 'ヒ': 'A1 A4 V Hr E', 'フ': 'A1 A4 V Hr NE', 'ヘ': 'A1 A2 H NW', 'ホ': 'H V W E',
    'マ': 'O N S', 'ミ': 'A1 A4 V Hr N', 'ム': 'A3 A4 H V SW', 'メ': 'O V NW SE', 'モ': 'H NW SE',
    'ヤ': 'A3 A4 H V SE', 'ヰ': 'O h2 v2', 'ユ': 'A2 H Vt NW', 'ヱ': 'A1 H Vt NE', 'ヨ': 'A2 A3 V Hl NW',
    'ラ': 'A3 A4 H N', 'リ': 'O v2', 'ル': 'RU W E', 'レ': 'A1 A4 V E', 'ロ': 'V NE SW',
    'ワ': 'O', 'ヲ': 'A2 Hl V NW', 'ン': 'V W'
  };
  var ALT = { 'レ': 'A1 A4 V' };
  var CENTER = { yata: 'O H V E NE N NW W SW S SE', futo: 'O H V DI', miku: 'O' };
  var ROWS = [['ア行', 'アイウエオ'], ['カ行', 'カキクケコ'], ['サ行', 'サシスセソ'], ['タ行', 'タチツテト'], ['ナ行', 'ナニヌネノ'], ['ハ行', 'ハヒフヘホ'], ['マ行', 'マミムメモ'], ['ヤ行', 'ヤユヨ'], ['ラ行', 'ラリルレロ'], ['ワ行', 'ワヰヱヲン']];
  var UTA5 = 'ヒフミヨイマワリテメクルムナヤコトアウノスヘシレカタチサキ', UTA6 = 'ソラニモロケセユヱヌオヲハエツヰネホンカタカムナ';
  var D = Math.SQRT1_2;
  var POS = { E: [1, 0], NE: [D, -D], N: [0, -1], NW: [-D, -D], W: [-1, 0], SW: [-D, D], S: [0, 1], SE: [D, D] };
  var PN = { E: '右', NE: '右上', N: '上', NW: '左上', W: '左', SW: '左下', S: '下', SE: '右下' };
  var f = function (n) { return +n.toFixed(2); };

  // 部品に分ける(O や H を、向きの計算に使える最小の部品へ)
  function parts(s) {
    var o = [];
    s.split(' ').forEach(function (t) {
      if (t === 'O') o.push('A1', 'A2', 'A3', 'A4'); else if (t === 'H') o.push('Hl', 'Hr'); else if (t === 'V') o.push('Vt', 'Vb'); else if (t) o.push(t);
    });
    return o.filter(function (x, i) { return o.indexOf(x) === i; });
  }
  function key(a) { return a.slice().sort().join(' '); }

  // 部品 → SVG の線
  function paths(a) {
    var has = function (x) { return a.indexOf(x) >= 0; }, L = [];
    var pt = { 1: [R, 0, 0, -R], 2: [0, -R, -R, 0], 3: [-R, 0, 0, R], 4: [0, R, R, 0] };
    if (has('A1') && has('A2') && has('A3') && has('A4')) L.push('M0 ' + -R + 'A' + R + ' ' + R + ' 0 1 1 -0.01 ' + -R + 'Z');
    else {
      // となりあう四分円はつなげて描く
      var i, used = {};
      for (i = 1; i <= 4; i++) {
        var j = i % 4 + 1;
        if (has('A' + i) && has('A' + j) && !used[i] && !used[j]) { used[i] = used[j] = 1; L.push('M' + pt[i][0] + ' ' + pt[i][1] + 'A' + R + ' ' + R + ' 0 0 0 ' + pt[j][2] + ' ' + pt[j][3]); }
      }
      for (i = 1; i <= 4; i++) if (has('A' + i) && !used[i]) L.push('M' + pt[i][0] + ' ' + pt[i][1] + 'A' + R + ' ' + R + ' 0 0 0 ' + pt[i][2] + ' ' + pt[i][3]);
    }
    if (has('RU')) { var c = 6, h = f(Math.sqrt(R * R - c * c)); L.push('M' + -c + ' ' + -h + 'A' + R + ' ' + R + ' 0 0 0 ' + -c + ' ' + h + 'Z', 'M' + c + ' ' + -h + 'A' + R + ' ' + R + ' 0 0 1 ' + c + ' ' + h + 'Z'); }
    if (has('Vt') || has('Vb')) L.push('M0 ' + (has('Vt') ? -R : 0) + 'V' + (has('Vb') ? R : 0));
    if (has('Hl') || has('Hr')) L.push('M' + (has('Hl') ? -R : 0) + ' 0H' + (has('Hr') ? R : 0));
    var q = R / 3, w = f(Math.sqrt(R * R - q * q));
    if (has('h2')) L.push('M' + -w + ' ' + -q + 'H' + w, 'M' + -w + ' ' + q + 'H' + w);
    if (has('v2')) L.push('M' + -q + ' ' + -w + 'V' + w, 'M' + q + ' ' + -w + 'V' + w);
    if (has('DI')) L.push('M0 ' + -R + 'L' + R + ' 0L0 ' + R + 'L' + -R + ' 0Z');
    return L;
  }
  function dots(a) { return Object.keys(POS).filter(function (p) { return a.indexOf(p) >= 0; }); }
  // 中身だけ(<g>の中に置く)。cls: 線 kl / 小円 kd。anim なら書き順のように線が引かれる
  function inner(s, o) {
    o = o || {};
    var a = Array.isArray(s) ? s : parts(s), n = 0;
    var st = function () { return o.anim ? ' style="--i:' + (n++) + '"' : ''; };
    return paths(a).map(function (d) { return '<path class="kl" pathLength="1" d="' + d + '"' + st() + '/>'; }).join('') +
      dots(a).map(function (p) { return '<circle class="kd" pathLength="1" cx="' + f(POS[p][0] * R) + '" cy="' + f(POS[p][1] * R) + '" r="' + r + '"' + st() + '/>'; }).join('');
  }
  function svg(s, o) {
    o = o || {};
    return '<svg class="kg' + (o.anim ? ' kdraw' : '') + (o.cls ? ' ' + o.cls : '') + '" viewBox="-40 -40 80 80"' + (o.label ? ' role="img" aria-label="' + o.label + '"' : ' aria-hidden="true"') + '>' + inner(s, o) + '</svg>';
  }
  function arcs(a) { return a.filter(function (x) { return /^A\d$/.test(x); }); }
  function family(k) { var a = parts(DEF[k]), n = arcs(a).length; return n === 4 ? 'maru' : (n === 2 || a.indexOf('RU') >= 0) ? 'han' : n === 1 ? 'shi' : (a.indexOf('Hl') >= 0 && a.indexOf('Vt') >= 0) ? 'juji' : 'sen'; }
  // 組み立ての説明を、部品から文にする
  function describe(k) {
    var a = parts(DEF[k]), A = arcs(a).join(''), o = [], has = function (x) { return a.indexOf(x) >= 0; };
    var N = { A1A2A3A4: '大きな円', A1A4: '右の半円', A2A3: '左の半円', A1A2: '上の半円', A3A4: '下の半円', A1: '右上の四分円', A2: '左上の四分円', A3: '左下の四分円', A4: '右下の四分円' };
    if (N[A]) o.push(N[A]);
    if (has('RU')) o.push('左右に分かれた半円');
    var Hh = has('Hl') && has('Hr'), Vv = has('Vt') && has('Vb');
    if (Hh && Vv) o.push('十字の線');
    else {
      if (Hh) o.push('横線'); else if (has('Hr')) o.push('中心から右への線'); else if (has('Hl')) o.push('中心から左への線');
      if (Vv) o.push('縦線'); else if (has('Vt')) o.push('中心から上への線'); else if (has('Vb')) o.push('中心から下への線');
    }
    if (has('h2')) o.push('2本の横線'); if (has('v2')) o.push('2本の縦線');
    var d = dots(a);
    if (d.length) o.push('小円' + (d.length > 1 ? d.length + 'つ' : '') + '(' + d.map(function (p) { return PN[p]; }).join('・') + ')');
    return o;
  }
  // 90°ずつ回す・鏡に映す
  var TURN = { A1: 'A2', A2: 'A3', A3: 'A4', A4: 'A1', Hr: 'Vt', Vt: 'Hl', Hl: 'Vb', Vb: 'Hr', h2: 'v2', v2: 'h2', E: 'N', N: 'W', W: 'S', S: 'E', NE: 'NW', NW: 'SW', SW: 'SE', SE: 'NE' };
  var MIRX = { A1: 'A2', A2: 'A1', A3: 'A4', A4: 'A3', Hr: 'Hl', Hl: 'Hr', E: 'W', W: 'E', NE: 'NW', NW: 'NE', SE: 'SW', SW: 'SE' };
  var MIRY = { A1: 'A4', A4: 'A1', A2: 'A3', A3: 'A2', Vt: 'Vb', Vb: 'Vt', N: 'S', S: 'N', NE: 'SE', SE: 'NE', NW: 'SW', SW: 'NW' };
  var KEYS = Object.keys(DEF), IDX = {};
  KEYS.forEach(function (k) { IDX[key(parts(DEF[k]))] = k; });
  function map(a, m) { return a.map(function (x) { return m[x] || x; }); }
  function siblings(k) {
    var a = parts(DEF[k]), o = [], seen = {}; seen[k] = 1;
    if (a.indexOf('RU') >= 0) return o;
    var add = function (b, why) { var t = IDX[key(b)]; if (t && !seen[t]) { seen[t] = 1; o.push([t, why]); } };
    var t1 = map(a, TURN), t2 = map(t1, TURN), t3 = map(t2, TURN);
    add(t3, '右へ90°回す'); add(t1, '左へ90°回す'); add(t2, 'さかさまにする'); add(map(a, MIRX), '左右を鏡に映す'); add(map(a, MIRY), '上下を鏡に映す');
    return o;
  }
  function union(list) { var o = []; list.forEach(function (s) { parts(s).forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); }); return o; }
  // 2つ重ねると、この文字になる組み合わせ(片方がもう片方にふくまれるものは除く)
  function sums(k) {
    var goal = key(parts(DEF[k])), o = [];
    for (var i = 0; i < KEYS.length; i++) for (var j = i + 1; j < KEYS.length; j++) {
      if (KEYS[i] === k || KEYS[j] === k) continue;
      if (key(union([DEF[KEYS[i]], DEF[KEYS[j]]])) === goal) o.push([KEYS[i], KEYS[j]]);
    }
    return o;
  }
  // 文字列 → カタカムナ文字にできる音だけ
  var SMALL = { 'ァ': 'ア', 'ィ': 'イ', 'ゥ': 'ウ', 'ェ': 'エ', 'ォ': 'オ', 'ッ': 'ツ', 'ャ': 'ヤ', 'ュ': 'ユ', 'ョ': 'ヨ', 'ヮ': 'ワ', 'ヵ': 'カ', 'ヶ': 'ケ' };
  function read(str) {
    var out = [], bad = [], daku = false;
    Array.from(String(str).normalize('NFKC').replace(/[ぁ-ゖ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 96); }).normalize('NFD')).forEach(function (c) {
      if (c === '\u3099' || c === '\u309A') { daku = true; return; }
      if (/[\sー・、。=\-]/.test(c)) return;
      c = SMALL[c] || c;
      if (DEF[c]) out.push(c); else bad.push(c);
    });
    return { kana: out, bad: bad, daku: daku };
  }
  // 渦の座標: 中心から外へ、右回り(時計回り)に、ほぼ同じ間かくで
  function spiral(n, o) {
    o = o || {};
    var gap = o.gap || 30, turn = o.turn || 34, r0 = o.r0 || 58, t = o.start == null ? -Math.PI / 2 : o.start, a0 = t, P = [];
    for (var i = 0; i < n; i++) { var rr = r0 + turn * (t - a0) / (2 * Math.PI); P.push([f(rr * Math.cos(t)), f(rr * Math.sin(t)), f(rr)]); t += gap / rr; }
    return P;
  }
  window.KG = { DEF: DEF, ALT: ALT, CENTER: CENTER, ROWS: ROWS, UTA5: UTA5, UTA6: UTA6, KEYS: KEYS, parts: parts, inner: inner, svg: svg, family: family, describe: describe, siblings: siblings, sums: sums, union: union, key: key, read: read, spiral: spiral, R: R };
})();
