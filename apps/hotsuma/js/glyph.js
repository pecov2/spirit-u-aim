/* ヲシテの形。母音のわく(5つ)と、子音の線(10)の組み合わせから、Myon が描きおこしたもの(フォントや画像は使っていません)。
   形は公開されている3つの一覧(活字ふうの表・組み立ての表・写本ふうの筆文字)を見くらべて確かめました。
   資料で形が分かれる ル・ヲ・ン などは ALT と NOTE に入れています。
   座標は中心が 0,0。f = わく(母音)の線、l = 子音の線、d = 点 [x, y, 半径] */
(function () {
  'use strict';
  var FR = {
    'ア': 'M0 -26A26 26 0 1 1 -.01 -26Z',
    'イ': 'M-24 29V-8Q-24 -26 -6 -26H6Q24 -26 24 -8V29',
    'ウ': 'M0 -28L29 24H-29Z',
    'エ': 'M-23 -27H23V-9H-23V9H23V29',
    'オ': 'M-25 -25H25V25H-25Z'
  };
  var ROWS = [['ア', 'アイウエオ'], ['カ', 'カキクケコ'], ['ハ', 'ハヒフヘホ'], ['ナ', 'ナニヌネノ'], ['マ', 'マミムメモ'], ['タ', 'タチツテト'], ['ラ', 'ラリルレロ'], ['サ', 'サシスセソ'], ['ヤ', 'ヤヰユヱヨ'], ['ワ', 'ワ ン ヲ']];
  var V = 'アイウエオ';
  // 子音の線: [ア段, イ段, ウ段, エ段, オ段]
  var LN = {
    'カ': ['M0 -26V26', 'M0 -37V36', 'M0 -28V24', 'M0 -38V37', 'M0 -25V25'],
    'ハ': ['M-9 -24V24M9 -24V24', 'M-8 -26V29M8 -26V29', 'M-8 -12V24M8 -12V24', 'M-8 -27V-9M8 -27V-9', 'M-8 -25V25M8 -25V25'],
    'ナ': ['M0 -26V26M-26 0H26', 'M0 -37V36M-37 2H37', 'M0 -28V36M-37 5H37', 'M0 -38V37M-37 -18H37', 'M0 -25V25M-25 0H25'],
    'マ': ['M-38 0H38M0 0V38', 'M-37 0H37M0 0V32', 'M-37 2H37M0 2V38', 'M-37 -18H37M0 -18V37', 'M-37 -4H37M0 -4V38'],
    'タ': ['M-32 -34L0 0L32 -34M0 0V38', 'M-27 -42L0 -20L27 -42M0 -20V36', 'M-34 -34L0 0L34 -34M0 0V38', 'M-26 -42L0 -21L26 -42M0 -21V37', 'M-27 -42L0 -20L27 -42M0 -20V38'],
    'ラ': ['M0 -38V2L-32 36M0 2L32 36', 'M0 -38V-6L-30 31M0 -6L30 31', 'M0 -34V4L-34 34M0 4L34 34', 'M0 -40V8L-28 40M0 8L28 40', 'M0 -40V20L-27 42M0 20L27 42'],
    'サ': ['M-38 0H38', 'M-37 0H37', 'M-37 4H37', 'M-37 -18H37', 'M-37 0H37'],
    'ヤ': ['M-38 0H38M0 -38V0', 'M-37 0H37M0 -38V0', 'M-37 6H37M0 -38V6', 'M-37 -18H37M0 -40V-18', 'M-37 4H37M0 -38V4']
  };
  var DEF = {}, INFO = {};
  ROWS.forEach(function (r) {
    Array.from(r[1]).forEach(function (k, i) {
      if (k === ' ') return;
      var g = { v: V[i], f: FR[V[i]], l: '', d: [] };
      if (r[0] === 'ア') g.d = [[0, i === 2 ? 7 : i === 3 ? -18 : 0, i === 3 ? 4.2 : 5.4]];
      else if (LN[r[0]]) g.l = LN[r[0]][i];
      DEF[k] = g; INFO[k] = { row: r[0], v: V[i] };
    });
  });
  // ト・ロ は四角を小さく、線を外へのばす
  DEF['ト'].f = 'M-25 -20H25V20H-25Z'; DEF['ロ'].f = 'M-25 -20H25V20H-25Z'; DEF['チ'].f = 'M-24 31V-20H24V31'; DEF['テ'].f = 'M-22 -21H22V-6H-22V9H22V29'; DEF['レ'].f = 'M-22 -28H22V-13H-22V2H22V18';
  // ル: 三角のわくが、三つの点になる形(3つの一覧のうち2つ)
  DEF['ル'].f = ''; DEF['ル'].d = [[-20, -14, 5], [20, -14, 5], [0, 28, 5]]; DEF['ル'].dv = 1;
  // ワの行だけは、組み立てのしくみからはずれる
  DEF['ワ'] = { v: 'ア', f: 'M-26 0L0 -28L28 0L-9 37M-26 0L0 28', l: '', d: [[0, 0, 5]] };
  DEF['ン'] = { v: 'ウ', f: 'M0 -34L34 0L0 34L-34 0Z', l: 'M-31 -31L31 31M31 -31L-31 31', d: [] };
  DEF['ヲ'] = { v: 'オ', f: 'M-24 -24H24V24H-24Z', l: 'M0 -35L35 0L0 35L-35 0Z', d: [[0, 0, 5]] };
  var ALT = {
    'ル': [{ v: 'ウ', f: 'M0 -30L27 18H-27Z', l: 'M0 -40V18L-22 40M0 18L22 40', d: [] }, '三角のわくをもつ形'],
    'ヲ': [{ v: 'オ', f: 'M-24 -24H24V24H-24Z', l: 'M0 -35L35 0L0 35L-35 0Z', d: [] }, 'まんなかの点がない形'],
    'ト': [{ v: 'オ', f: 'M-25 -25H25V25H-25Z', l: 'M-33 -33L0 0L33 -33M0 0V36', d: [] }, '線が四角のまんなかで分かれる形']
  };
  var NOTE = {
    'ル': 'この音だけ、三角のわくが消えて「三つの点」になる一覧と、三角のまま描く一覧があります。この図鑑では、写本ふうの筆文字に近い、三つの点の形で描いています。',
    'ヲ': '四角と、ななめの四角を重ねた八つの角の星。点のある一覧と、ない一覧があります。',
    'ン': '線の格子です。格子の細かさや、線ののばしかたは、資料によって少しずつちがいます。',
    'ト': '写本ふうの図には、線が四角のまんなかで分かれる形もあります。',
    'ワ': 'ア段なのに、わくは丸ではなく、すそののびたひし形。ワ・ン・ヲの三つだけが、組み立ての決まりからはずれています。'
  };
  // うずまきのア・ワ(フトマニ図の中心などに出てくる特別な文字)
  function whirl(dir) { var d = '', t; for (t = 0; t < 6.2 * Math.PI; t += .22) { var r = 2 + t * 1.45; d += (d ? 'L' : 'M') + (dir * r * Math.cos(t)).toFixed(1) + ' ' + (r * Math.sin(t)).toFixed(1); } return d; }
  var SP = { 'アu': { v: 'ア', f: whirl(-1), l: '', d: [] }, 'ワu': { v: 'ア', f: whirl(1), l: '', d: [] }, 'ウu': { v: 'ウ', f: 'M-13 -34V-14Q-34 0 -30 18Q-26 32 -12 28L0 20L12 28Q26 32 30 18Q34 0 13 -14V-34', l: 'M0 -9A11 11 0 1 1 -.01 -9Z', d: [[0, 2, 3.4]] } };
  var get = function (k) { return typeof k === 'string' ? (DEF[k] || SP[k]) : k; };

  // 線の文字。わくは母音の色(--vア など)、子音の線は墨。
  function inner(k, o) {
    var g = get(k), n = 0; o = o || {};
    if (!g) return '';
    var st = function () { return o.anim ? ' style="--i:' + (n++) + '"' : ''; };
    return (g.f ? '<path class="wf" pathLength="1" d="' + g.f + '"' + st() + '/>' : '') + (g.l ? g.l.split('M').filter(Boolean).map(function (d) { return '<path class="wl" pathLength="1" d="M' + d + '"' + st() + '/>'; }).join('') : '') +
      g.d.map(function (p) { return '<circle class="' + (g.dv ? 'wdv' : 'wd') + '" cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '"' + st() + '/>'; }).join('');
  }
  function svg(k, o) {
    o = o || {}; var g = get(k);
    return '<svg class="wg v' + V.indexOf(g.v) + (o.anim ? ' wdraw' : '') + (o.cls ? ' ' + o.cls : '') + '" viewBox="-46 -46 92 92"' + (o.label ? ' role="img" aria-label="' + o.label + '"' : ' aria-hidden="true"') + '>' + inner(k, o) + '</svg>';
  }

  // 布の目(15×15)にのせた文字。1 = わく、2 = 線・点
  var N = 15, CELL = {};
  function put(m, x, y, t) { var c = Math.round((x + 42) / 6), r = Math.round((y + 42) / 6); if (c >= 0 && r >= 0 && c < N && r < N && m[r * N + c] !== 2) m[r * N + c] = t; }
  function walk(m, d, t) {
    // 使っているのは M L H V A Q Z だけ。短くきざんで目に落とす
    var tk = d.match(/[MLHVAQZ]|-?\d*\.?\d+/g), i = 0, x = 0, y = 0, sx = 0, sy = 0, c = '', num = function () { return parseFloat(tk[i++]); };
    var line = function (X, Y) { var s = Math.max(1, Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y)) / 1.5)); for (var j = 0; j <= s; j++) put(m, x + (X - x) * j / s, y + (Y - y) * j / s, t); x = X; y = Y; };
    while (i < tk.length) {
      if (/[A-Z]/.test(tk[i])) c = tk[i++];
      if (c === 'M') { x = sx = num(); y = sy = num(); c = 'L'; }
      else if (c === 'L') line(num(), num());
      else if (c === 'H') line(num(), y);
      else if (c === 'V') line(x, num());
      else if (c === 'Q') { var a = num(), b = num(), X = num(), Y = num(), x0 = x, y0 = y; for (var q = 1; q <= 12; q++) { var u = q / 12; line((1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * a + u * u * X, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * b + u * u * Y); } }
      else if (c === 'A') { var R = num(); num(); num(); num(); num(); num(); num(); var cy = y + R; for (var w = 0; w <= 120; w++) put(m, R * Math.sin(w * Math.PI / 60), cy - R * Math.cos(w * Math.PI / 60), t); }
      else if (c === 'Z') { line(sx, sy); }
    }
  }
  function cells(k) {
    if (CELL[k]) return CELL[k];
    var g = get(k), m = new Uint8Array(N * N);
    if (g.f === FR['ア']) [-1, 0, 1].forEach(function (a) { [[a, -4], [a, 4], [-4, a], [4, a]].forEach(function (p) { m[(7 + p[1]) * N + 7 + p[0]] = 1; }); }), [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { m[(7 + 3 * a) * N + 7 + 2 * b] = m[(7 + 2 * a) * N + 7 + 3 * b] = 1; }); });
    else if (g.f) walk(m, g.f, 1);
    if (g.l) walk(m, g.l, 2);
    g.d.forEach(function (p) { put(m, p[0], p[1], g.dv ? 1 : 2); if (p[2] > 4.5) { put(m, p[0] - 3, p[1], g.dv ? 1 : 2); } });
    return (CELL[k] = m);
  }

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
  window.WG = { DEF: DEF, INFO: INFO, ALT: ALT, NOTE: NOTE, SP: SP, FR: FR, LN: LN, ROWS: ROWS, V: V, KEYS: Object.keys(DEF), N: N, inner: inner, svg: svg, cells: cells, read: read, vi: function (k) { return V.indexOf(get(k).v); } };
})();
