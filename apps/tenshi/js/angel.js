/* 天使・大天使図鑑の絵。すべてコードで描いています(window.AG) */
(function () {
  'use strict';
  var K = '#2A2321', uid = 0;
  var C = { ruby: '#C8382B', ruby2: '#E2604A', cobalt: '#2C4F9E', cobalt2: '#4B78C8', sky: '#93BFE6', sky2: '#C3DDF2', gold: '#F0B436', gold2: '#F8D77E', em: '#3C8558', em2: '#74B283', vio: '#6E4C9E', vio2: '#A588CC', rose: '#E08FAA', rose2: '#F4C3D1', cream: '#FBF1DA', white: '#FFFDF6', night: '#20254F', night2: '#363E7A', stone: '#8F8A92', stone2: '#C9C4C6', br: '#8A5A3C' };
  function f1(n) { return (Math.round(n * 10) / 10).toString(); }
  function p(d, f, w, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + K + '" stroke-width="' + (w == null ? 2.4 : w) + '" stroke-linejoin="round" stroke-linecap="round"' + (x || '') + '/>'; }
  function l(d, s, w, x) { return '<path d="' + d + '" fill="none" stroke="' + (s || K) + '" stroke-width="' + (w || 2.4) + '" stroke-linejoin="round" stroke-linecap="round"' + (x || '') + '/>'; }
  function c(x, y, r, f, w) { return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="' + (f || 'none') + '" stroke="' + K + '" stroke-width="' + (w == null ? 2.4 : w) + '"/>'; }
  function g(t, s) { return '<g transform="' + t + '">' + s + '</g>'; }
  function star(x, y, r, f, n, w) { n = n || 5; var o = ''; for (var i = 0; i < n * 2; i++) { var a = Math.PI * i / n - Math.PI / 2, q = i % 2 ? r * .42 : r; o += (i ? 'L' : 'M') + f1(x + q * Math.cos(a)) + ' ' + f1(y + q * Math.sin(a)); } return p(o + 'Z', f || C.gold, w == null ? 1.8 : w); }

  /* 羽根 1枚: 根もと(0,0)から x の向きへ */
  function feather(x, y, a, len, w, f, sw, tip) {
    var d = 'M0 0C' + f1(len * .1) + ' ' + f1(-w * .7) + ' ' + f1(len * .55) + ' ' + f1(-w * .62) + ' ' + f1(len * .86) + ' ' + f1(-w * .46) + 'Q' + f1(len * 1.04) + ' ' + f1(-w * .3) + ' ' + f1(len) + ' ' + f1(w * .12) + 'Q' + f1(len * .92) + ' ' + f1(w * .5) + ' ' + f1(len * .7) + ' ' + f1(w * .5) + 'C' + f1(len * .4) + ' ' + f1(w * .5) + ' ' + f1(len * .12) + ' ' + f1(w * .4) + ' 0 0Z';
    var o = p(d, f, sw || 1.7);
    if (tip === 'eye') o += '<ellipse cx="' + f1(len * .8) + '" cy="0" rx="' + f1(w * .42) + '" ry="' + f1(w * .3) + '" fill="#2C4F9E" stroke="#F0B436" stroke-width="1.6"/>';
    else if (tip) o += '<path d="M' + f1(len * .72) + ' ' + f1(-w * .5) + 'L' + f1(len * .86) + ' ' + f1(-w * .46) + 'Q' + f1(len * 1.04) + ' ' + f1(-w * .3) + ' ' + f1(len) + ' ' + f1(w * .12) + 'Q' + f1(len * .92) + ' ' + f1(w * .5) + ' ' + f1(len * .7) + ' ' + f1(w * .5) + 'Z" fill="' + tip + '" stroke="' + K + '" stroke-width="1.2"/>';
    return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') rotate(' + f1(a) + ')">' + o + '</g>';
  }
  /* 右の翼。x=0 が体の中心、y=0 が肩の高さ。cols=[風切り, 雨おおい, 小さい羽根] */
  function wing(o) {
    var s = '', cs = o.cols, L = o.len || 132, up = o.up == null ? 58 : o.up, out = o.out || 62, n = o.n || 8, i, t;
    function bone(t) { var a = 1 - t; return [a * a * 8 + 2 * a * t * (out * .52) + t * t * out, a * a * 6 + 2 * a * t * (-up * 1.18) + t * t * -up]; }
    var rows = [[1, 12.5, n, 62, 100], [.62, 13, n - 1, 58, 104], [.34, 13, n - 2, 50, 108]];
    rows.forEach(function (r, k) {
      for (i = 0; i < r[2]; i++) {
        t = 1 - i / (r[2] - 1); var b = bone(.06 + .94 * t), an = r[4] + (r[3] - r[4]) * Math.pow(t, 1.25), len = L * r[0] * (.56 + .5 * Math.pow(t, .8));
        s += feather(b[0], b[1], an - (o.spread || 0) * t, len, r[1], Array.isArray(cs[k]) ? cs[k][i % cs[k].length] : cs[k], 1.7, k === 0 ? o.tip : k === 1 ? o.tip2 : 0);
      }
    });
    var A = bone(0), B = bone(1);
    s += p('M' + f1(A[0]) + ' ' + f1(A[1] + 6) + 'Q' + f1(out * .5) + ' ' + f1(-up * 1.12) + ' ' + f1(B[0]) + ' ' + f1(B[1] - 5) + 'Q' + f1(B[0] + 11) + ' ' + f1(B[1] - 2) + ' ' + f1(B[0] + 7) + ' ' + f1(B[1] + 9) + 'Q' + f1(out * .52) + ' ' + f1(-up * .82) + ' ' + f1(A[0]) + ' ' + f1(A[1] + 18) + 'Z', Array.isArray(cs[2]) ? cs[2][0] : cs[2], 1.9);
    return s;
  }
  function wings(x, y, o) { var w = wing(o), s = o.s || 1; return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g>' + w + '</g><g transform="scale(-1 1)">' + w + '</g></g>'; }
  var WG = {
    white: { cols: ['#FFFDF6', '#EEF3FA', '#D9E5F3'] }, cream: { cols: ['#FFF8E6', '#F9E6BA', '#F3CF83'] }, gold: { cols: [C.gold2, C.gold, '#D98F24'] }, red: { cols: ['#E2604A', C.ruby, '#9E2A22'] }, blue: { cols: ['#7FAEE0', C.cobalt2, C.cobalt] },
    rainbow: { cols: [['#F4C3D1', '#F8D77E'], ['#74B283', '#5E9FCF'], ['#C8382B', '#C8382B']], tip: C.cobalt2 }, green: { cols: ['#D7E8C6', C.em2, C.em] }, peacock: { cols: ['#8CC9A4', '#3F8E86', C.cobalt], tip: 'eye' }, violet: { cols: ['#E2D6F2', C.vio2, C.vio] }, rose: { cols: ['#FCE6EB', C.rose2, C.rose] },
    flame: { cols: ['#F8D77E', '#EE8B3A', C.ruby] }, dusk: { cols: ['#8C86A6', '#5C5880', '#3B3763'] }, ash: { cols: ['#B9B3B4', '#8F8A92', '#5E5964'] }, star: { cols: ['#363E7A', '#2A3068', C.night], tip: C.gold }, silver: { cols: ['#F2F4F6', '#CCD5DE', '#9FAFBF'], tip: '#B4C5D6' }
  };

  var HAIR = {
    curl: function (h) { return p('M95 112c-8-6-6-16-2-20-4-8 4-18 10-18 4-8 14-8 17-4 4-5 14-3 17 4 8 0 13 10 9 18 5 5 5 14-2 20-3-2-4-9-4-14-6-2-12-8-14-13-6 7-18 11-26 12-1 6-2 11-5 15Z', h); },
    long: function (h) { return p('M90 158c-7-16-1-30 0-50 0-24 13-38 30-38s30 14 30 38c1 20 7 34 0 50-7-1-11-8-9-18 2-12 2-30-1-42-9-2-16-8-19-13-5 7-13 12-21 14-3 11-3 28-1 41 2 10-2 17-9 18Z', h); },
    bob: function (h) { return p('M94 122c-6-10-5-30 2-40 5-8 14-12 24-12s19 4 24 12c7 10 8 30 2 40-6-3-7-12-7-22-6-1-15-5-19-11-4 6-13 10-19 11 0 10-1 19-7 22Z', h); },
    short: function (h) { return p('M97 104c-5-16 3-34 23-34s28 18 23 34c-3-3-4-8-5-12-10 0-19-3-24-8-3 5-8 8-12 9-1 4-2 8-5 11Z', h); }
  };
  function head(o) {
    var s = '', sk = o.skin || '#F8DEC6';
    
    s += p('M112 118v14c0 6 16 6 16 0v-14Z', sk, 2) + p('M99 98c0-16 9-25 21-25s21 9 21 25c0 17-10 29-21 29s-21-12-21-29Z', sk);
    s += o.eyes === 'open' ? '<ellipse cx="111.5" cy="101" rx="2.2" ry="3" fill="' + K + '"/><ellipse cx="128.5" cy="101" rx="2.2" ry="3" fill="' + K + '"/>' + l('M107 94q4-3 8-1M125 93q4-2 8 1', K, 1.7) : l('M107 101q4.5 4 9 0M124 101q4.5 4 9 0', K, 2);
    s += l('M120 102q-2 5 .6 6', K, 1.5) + l(o.stern ? 'M115 116h10' : 'M114.5 114.5q5.500 4 11 0', K, 1.9) + '<circle cx="106" cy="109" r="3.600" fill="#E79A8C" opacity=".55"/><circle cx="134" cy="109" r="3.600" fill="#E79A8C" opacity=".55"/>';
    s += (HAIR[o.style || 'curl'] || HAIR.curl)(o.hair);
    if (o.band) s += l('M98 88q22-13 44 0', K, 6.500) + l('M98 88q22-13 44 0', o.band, 3.600) + c(120, 81.500, 3, C.gold2, 1.5);
    return s;
  }
  function halo(t, col) {
    if (t === 'ring') return '<ellipse cx="120" cy="60" rx="27" ry="7.500" fill="none" stroke="' + K + '" stroke-width="7.500"/><ellipse cx="120" cy="60" rx="27" ry="7.500" fill="none" stroke="' + (col || C.gold) + '" stroke-width="4"/>';
    if (t === 'none') return '';
    var s = c(120, 98, 41, col || C.gold2);
    if (t === 'ray') { s = ''; for (var i = 0; i < 20; i++) { var a = i * Math.PI / 10; s += p('M' + f1(120 + 36 * Math.cos(a - .1)) + ' ' + f1(98 + 36 * Math.sin(a - .1)) + 'L' + f1(120 + (i % 2 ? 50 : 56) * Math.cos(a)) + ' ' + f1(98 + (i % 2 ? 50 : 56) * Math.sin(a)) + 'L' + f1(120 + 36 * Math.cos(a + .1)) + ' ' + f1(98 + 36 * Math.sin(a + .1)) + 'Z', C.gold, 1.6); } return s + c(120, 98, 39, col || C.gold2); }
    if (t === 'dot') { for (var j = 0; j < 18; j++) { var b = j * Math.PI / 9; s += '<circle cx="' + f1(120 + 35.5 * Math.cos(b)) + '" cy="' + f1(98 + 35.5 * Math.sin(b)) + '" r="1.800" fill="' + K + '"/>'; } return s; }
    return s + '<circle cx="120" cy="98" r="35" fill="none" stroke="' + K + '" stroke-width="1.300"/>';
  }
  /* 腕: 肩から手まで。side=1 が向かって右 */
  function arm(side, hx, hy, col, sk) {
    var sx = 120 + side * 21, sy = 146, mx = (sx + hx) / 2 + side * 17, my = (sy + hy) / 2 + 16, dx = hx - mx, dy = hy - my, n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, px = -uy, py = ux, ex = hx - ux * 7, ey = hy - uy * 7;
    return p('M' + f1(sx - side * 7) + ' ' + f1(sy - 9) + 'Q' + f1(mx + side * 9) + ' ' + f1(my - 14) + ' ' + f1(ex + px * 11) + ' ' + f1(ey + py * 11) + 'L' + f1(ex - px * 11) + ' ' + f1(ey - py * 11) + 'Q' + f1(mx - side * 8) + ' ' + f1(my + 8) + ' ' + f1(sx - side * 9) + ' ' + f1(sy + 18) + 'Z', col) + c(hx, hy, 6.800, sk, 2);
  }
  function robe(o) {
    var a = o.robe, b = o.mantle, s = '';
    if (o.armor) {
      s += p('M96 200h48l22 118q-46 12-92 0Z', o.under || C.cream);
      for (var i = 0; i < 6; i++) s += p('M' + (91 + i * 10) + ' 196h9.500l' + f1((i - 2.500) * 1.6) + ' 40h-9.500Z', i % 2 ? C.gold2 : a, 2);
      s += l('M106 246l-6 70M120 246v74M134 246l6 70', K, 1.4) + p('M94 140q26-16 52 0l6 24-6 36q-26 10-52 0l-6-36Z', a) + l('M94 168q13 12 26 0 13 12 26 0M120 138v60M97 186q23 9 46 0', K, 1.800) + p('M91 193q29 11 58 0v9q-29 11-58 0Z', C.gold, 2);
      s += p('M97 136q-14 0-20 15 13 7 24-2ZM143 136q14 0 20 15-13 7-24-2Z', C.gold2, 2);
      return s;
    }
    s += p('M100 136q20-9 40 0 12 12 16 40l14 142q-50 13-100 0l14-142q4-28 16-40Z', a) + l('M101 210l-10 108M113 216l-4 106M128 216l4 106M140 210l10 108', K, 1.4);
    if (o.belt) s += p('M89 187q31 11 62 0l1 9q-32 11-64 0Z', o.belt, 2);
    if (b) s += p('M97 138q-18 10-22 46l-9 126q14 8 30 10 2-74 14-120 5-32 0-60Z', b) + p('M143 138q18 10 22 46l9 126q-14 8-30 10-2-74-14-120-5-32 0-60Z', b) + l('M88 190l-8 118M152 190l8 118', K, 1.3);
    if (o.stole) s += p('M107 134l11 60-3 122h-13l3-118-9-60Z', o.stole, 2) + p('M133 134l-11 60 3 122h13l-3-118 9-60Z', o.stole, 2) + l('M104 240h11M125 240h11M103 262h11M126 262h11M103 284h11M126 284h11', K, 1.6);
    if (o.hem) s += p('M74 296q46 13 92 0l2 21q-48 13-96 0Z', o.hem, 2);
    s += p('M104 135q16 14 32 0l4 6q-20 19-40 0Z', o.collar || C.gold, 2);
    return s;
  }

  /* 持ちもの。(0,0) が手の位置 */
  var IT = {
    spear: function () { return l('M0-96V150', K, 6.500) + l('M0-96V150', C.br, 3.200) + p('M0-126l8 21-8 13-8-13Z', '#DCE3EA') + p('M3-88h34l-9 11 9 11H3Z', C.white, 2) + l('M19-86v18M8-77h22', C.ruby, 3); },
    sword: function () { return p('M-5-10V-98l5-13 5 13V-10Z', '#E3EAF0') + l('M0-96v82', K, 1.2) + p('M-18-12h36v7h-36Z', C.gold, 2) + p('M-3.500-5h7v18h-7Z', C.br, 2) + c(0, 16, 5, C.gold, 2); },
    fsword: function () { return p('M0-120c12 16 4 22 14 34 6 10 2 20-3 26 8 10 4 28-4 38-1 6-13 6-14 0-8-10-10-28-4-38-6-8-8-18-2-28 8-10 8-20 13-32Z', '#EE8B3A') + p('M-4-10V-78l4-12 4 12V-10Z', C.gold2, 1.8) + p('M-16-12h32v7h-32Z', C.gold, 2) + p('M-3.500-5h7v18h-7Z', C.br, 2); },
    scales: function () { return l('M0-8v14M-30 8h60', K, 3.600) + l('M-30 8l-11 24M-30 8l11 24M30 8l-11 24M30 8l11 24', K, 1.600) + p('M-44 32h28q-3 13-14 13T-44 32Z', C.gold, 2) + p('M16 32h28q-3 13-14 13T16 32Z', C.gold, 2) + p('M-33 32q-4-9 3-14 7 5 3 14Z', C.white, 1.6); },
    lily: function () { var f = function (x, y, r, s) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + s + ')">' + p('M0 0C-15-6-20-22-13-34-7-28-3-20 0-8 3-20 7-28 13-34 20-22 15-6 0 0Z', C.white, 2) + p('M0 0C-7-12-7-28 0-40 7-28 7-12 0 0Z', C.white, 2) + l('M0-8v-14', C.gold, 2.600) + '</g>'; }; return l('M0 60C2 20-2-30 0-74', K, 6) + l('M0 60C2 20-2-30 0-74', C.em, 3) + p('M1 16q16-14 26-9-8 14-26 9ZM0-12q-16-14-26-9 8 14 26 9Z', C.em2, 1.8) + l('M0-44q14-4 20-14M0-34q-14-4-20-12', C.em, 3) + f(20, -56, 38, .82) + f(-20, -44, -40, .82) + f(0, -72, 0, 1.05); },
    fish: function () { return p('M-34 0q16-19 42-10l20-12-4 22 4 22-20-12q-26 9-42-10Z', C.sky) + '<circle cx="-22" cy="-2" r="2.600" fill="' + K + '"/>' + l('M-12-9q5 9 0 18M-2-10q5 10 0 20M8-9q4 9 0 18', K, 1.5); },
    staff: function () { return l('M0-92V150', K, 7) + l('M0-92V150', C.br, 3.800) + c(0, -96, 7, C.gold, 2) + p('M4-72q18-2 17 14-1 13-13 12-6-10-4-26Z', '#D9A45C', 2) + l('M5-78l4 8', K, 2); },
    jar: function () { return p('M-10-8h20v-7h-20ZM-14-8h28l3 23q-17 7-34 0Z', C.white) + l('M-14 4q14 6 29 0', C.cobalt2, 3.400) + p('M-8-15q8-9 16 0Z', C.gold, 2); },
    flame: function () { return p('M0 2c-19-2-24-22-13-36 6-8 8-16 5-28 15 8 17 19 16 27 6-3 8-8 8-13 15 21 11 49-16 50Z', '#EE8B3A') + p('M0-3c-11-1-12-13-5-20 4-5 5-9 4-15 9 7 15 34 1 35Z', C.gold2, 1.8); },
    book: function () { return p('M-26-22q13-7 26 0 13-7 26 0v34q-13-7-26 0-13-7-26 0Z', C.cream) + l('M0-22v34M-20-12q8-3 14 0M-20-4q8-3 14 0M6-12q8-3 14 0M6-4q8-3 14 0', K, 1.5); },
    cbook: function (f) { return p('M-22-30h44v52h-44Z', f || C.cobalt) + p('M-15-23h30v38h-30Z', 'none', 1.4) + star(0, -4, 12, C.gold, 6) + p('M22-14h5v8h-5Z', C.gold, 1.6); },
    scroll: function () { return p('M-15-46h30v56h-30Z', C.cream) + p('M-20-52h40v9h-40ZM-20 6h40v9h-40Z', C.gold2, 2) + l('M-8-34h16M-8-25h16M-8-16h16M-8-7h10', K, 1.7); },
    crown: function () { return p('M-22 6l-6-28 14 11 14-20 14 20 14-11-6 28Z', C.gold) + c(-28, -24, 3, C.ruby, 1.600) + c(28, -24, 3, C.ruby, 1.600) + c(0, -32, 3.500, C.cobalt2, 1.600) + l('M-21 0h42', K, 1.600); },
    whip: function () { return l('M0 4V-26', K, 7) + l('M0 4V-26', C.br, 4) + l('M0-26q-16-18-8-46M0-26q2-22 4-54M0-26q18-14 20-42', K, 5) + l('M0-26q-16-18-8-46M0-26q2-22 4-54M0-26q18-14 20-42', C.ruby2, 2.400); },
    rose: function (s) { return '<g transform="scale(' + (s || 1) + ')">' + p('M0-12c10-6 20 4 13 13 5 11-7 18-13 10-6 8-18 1-13-10-7-9 3-19 13-13Z', C.rose) + l('M-4 0q0-6 5-5 6 1 4 7-3 5-9 2', K, 1.700) + '</g>'; },
    horn: function () { return p('M0-5L58-32q12 4 14 16 1 10-6 16L4 6Z', C.gold) + '<ellipse cx="67" cy="-15" rx="7" ry="17" transform="rotate(-16 67 -15)" fill="#8C5A16" stroke="' + K + '" stroke-width="2.200"/>' + p('M-8-3l9-3 3 11-9 1Z', C.gold2, 2) + l('M22-15l5 13M40-23l6 18', K, 1.600); },
    key: function () { return c(0, -40, 13, C.gold) + c(0, -40, 5.500, C.night, 1.800) + p('M-3.500-27h7v44h13v7h-9v7h9v7h-20Z', C.gold, 2); },
    dagger: function () { return p('M-4 6V44l4 11 4-11V6Z', '#E3EAF0', 2) + p('M-13 0h26v6h-26Z', C.gold, 2) + p('M-3.500-15h7V0h-7Z', C.ruby, 2) + c(0, -18, 4.500, C.gold, 1.800); },
    chalice: function () { return p('M-15-26h30q2 20-11 25v12h9v6h-26v-6h9V-1q-13-5-11-25Z', C.gold) + l('M-14-18h28', K, 1.600); },
    heart: function () { return p('M0 16C-26 0-26-20-13-24-5-26 0-20 0-14 0-20 5-26 13-24 26-20 26 0 0 16Z', C.ruby2) + p('M-6-26q-3-10 3-18 1 6 5 8 4-3 3-8 6 9 1 18Z', C.gold, 1.800); },
    mirror: function () { return l('M0 0v30', K, 7) + l('M0 0v30', C.gold, 4) + c(0, -20, 21, C.gold) + c(0, -20, 14.500, C.sky2, 1.800) + l('M-7-24q4-7 10-7', C.white, 3); },
    pen: function () { return g('rotate(28)', p('M0 10C-10-14-9-50 4-66 13-46 10-14 0 10Z', C.white, 2) + l('M0 22L3-56', K, 1.600)); },
    palm: function () { var o = l('M0 40Q6-20-4-84', K, 5) + l('M0 40Q6-20-4-84', C.em, 2.600); for (var i = 0; i < 7; i++) { var y = -78 + i * 13; o += p('M' + f1(-3 + i * .7) + ' ' + y + 'q18-14 30-7-10 13-30 7Z', C.em2, 1.600) + p('M' + f1(-3 + i * .7) + ' ' + y + 'q-18-14-30-7 10 13 30 7Z', C.em2, 1.600); } return o; },
    lantern: function () { return l('M0 0v8', K, 3) + p('M-11 8h22l4 8h-30Z', C.gold, 2) + p('M-13 16h26v26h-26Z', C.gold2, 2) + p('M0 21c7 8 6 16 0 17-6-1-7-9 0-17Z', '#EE8B3A', 1.600) + p('M-16 42h32v6h-32Z', C.gold, 2); },
    crowns3: function () { return g('translate(0 -4) scale(.95)', IT.crown()); },
    wreath: function () { var o = '<ellipse rx="34" ry="13" fill="none" stroke="' + K + '" stroke-width="9"/><ellipse rx="34" ry="13" fill="none" stroke="' + C.em2 + '" stroke-width="5"/>'; for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5; o += c(34 * Math.cos(a), 13 * Math.sin(a), 5.200, [C.gold, C.rose, C.white][i % 3], 1.700); } return o; },
    peacock: function () { return l('M0 40Q4 0-2-50', K, 5) + l('M0 40Q4 0-2-50', C.em, 2.600) + '<ellipse cx="-3" cy="-62" rx="16" ry="21" fill="' + C.em2 + '" stroke="' + K + '" stroke-width="2.200"/><ellipse cx="-3" cy="-59" rx="9.500" ry="12.500" fill="' + C.gold + '" stroke="' + K + '" stroke-width="1.700"/><ellipse cx="-3" cy="-56" rx="5" ry="7" fill="' + C.cobalt + '" stroke="' + K + '" stroke-width="1.500"/>'; }
  };
  function put(n, x, y, s, r, a) { return '<g transform="translate(' + x + ' ' + y + ')' + (r ? ' rotate(' + r + ')' : '') + ' scale(' + (s || 1) + ')">' + IT[n](a) + '</g>'; }

  /* ステンドグラスの地。中心から放射状に色ガラスをならべる */
  function glass(cols, cx, cy, seed, rs, n) {
    rs = rs || [0, 74, 134, 330]; n = n || 14; var o = '', r = seed || 1, k, i;
    function rnd() { r = (r * 16807) % 2147483647; return r / 2147483647; }
    for (k = 1; k < 4; k++) for (i = 0; i < n; i++) {
      var of = k === 2 ? .5 : 0, a = (i + of) * Math.PI * 2 / n, b = (i + 1 + of) * Math.PI * 2 / n, q = [[rs[k - 1], a], [rs[k], a], [rs[k], b], [rs[k - 1], b]].map(function (t) { return f1(cx + t[0] * Math.cos(t[1])) + ' ' + f1(cy + t[0] * Math.sin(t[1])); });
      o += '<path d="M' + q.join('L') + 'Z" fill="' + cols[Math.floor(rnd() * cols.length)] + '"/>';
    }
    return '<rect x="-400" y="-400" width="1200" height="1200" fill="' + cols[0] + '"/><g stroke="' + K + '" stroke-width="1.700" stroke-linejoin="round">' + o + '</g>';
  }
  var ARCH = 'M8 332V124C8 60 58 8 120 8S232 60 232 124V332Z';
  function frame(inner, o) {
    var id = 'ag' + (++uid);
    return '<svg viewBox="0 0 240 340" class="agw" aria-hidden="true"><defs><clipPath id="' + id + '"><path d="' + ARCH + '"/></clipPath></defs><g clip-path="url(#' + id + ')">' + inner + '</g><path d="' + ARCH + '" fill="none" stroke="' + K + '" stroke-width="6"/></svg>';
  }
  function ground(col, col2) { return p('M0 306q60-14 120-4t120-4v44H0Z', col, 2.400) + (col2 ? p('M0 322q70-10 130 0t110-4v24H0Z', col2, 2) : ''); }
  function cloud(x, y, s, f) { return g('translate(' + x + ' ' + y + ') scale(' + s + ')', p('M-60 16c-14 0-18-20-3-24 0-15 20-20 28-9 6-17 34-17 40 0 10-11 28-5 28 9 16 2 16 24 0 24Z', f || C.white, 2.400)); }

  function figure(o) {
    var s = '', sk = o.skin || '#F8DEC6', w = typeof o.wing === 'string' ? WG[o.wing] : o.wing;
    if (o.behind) s += o.behind;
    if (w) { if (o.six) s += wings(120, 216, { cols: w.cols, tip: w.tip, up: -10, out: 40, len: 104, n: 7 }) + wings(120, 150, { cols: w.cols, tip: w.tip, up: 92, out: 34, len: 70, n: 7, spread: 34 }); s += wings(120, 146, { cols: w.cols, tip: w.tip, tip2: w.tip2, up: o.up == null ? 62 : o.up, out: o.out || 62, len: o.wlen || 140, spread: o.spread || 0 }); }
    s += halo(o.halo || 'disc', o.haloC);
    if (o.back) s += p('M94 96c-8 18-5 48-14 72 14 8 66 8 80 0-9-24-6-54-14-72Z', o.hair, 2.2);
    s += robe(o);
    if (o.over) s += o.over;
    s += head({ hair: o.hair || C.br, style: o.style, skin: sk, eyes: o.eyes, back: o.back, band: o.band, stern: o.stern });
    var L = o.lh || [92, 206], R = o.rh || [148, 206], sl = o.sleeve || o.robe;
    if (o.litem) s += o.lback ? put.apply(0, [o.litem[0], L[0], L[1]].concat(o.litem.slice(1))) : ''; if (o.ritem) s += o.rback ? put.apply(0, [o.ritem[0], R[0], R[1]].concat(o.ritem.slice(1))) : '';
    s += arm(-1, L[0], L[1], sl, sk) + arm(1, R[0], R[1], sl, sk);
    if (o.litem && !o.lback) s += put.apply(0, [o.litem[0], L[0], L[1]].concat(o.litem.slice(1))); if (o.ritem && !o.rback) s += put.apply(0, [o.ritem[0], R[0], R[1]].concat(o.ritem.slice(1)));
    if (o.front) s += o.front;
    return s;
  }
  var dragon = p('M36 322c4-26 28-34 48-26 20 9 30 14 50 4 18-10 40-8 52 8 6 8 14 8 22 2-2 18-20 24-34 14-14-10-28-2-44 6-24 10-46 0-62-6-10-4-18 0-20 8Z', C.em, 2.400) + p('M36 322c-14 2-24-6-24-18l12 4c2-12 12-18 24-14 10 4 12 16 2 22Z', C.em2, 2.400) + '<circle cx="34" cy="304" r="2.600" fill="' + K + '"/>' + p('M12 304l-9 5 9 5', C.ruby, 1.800) + p('M96 298l2-14 12 16M128 302l6-14 8 10', C.em2, 2);
  var BG = { blue: ['#2C4F9E', '#3F66B4', '#4B78C8', '#263F86'], red: ['#C8382B', '#B02F26', '#D9513F', '#9E2A22'], green: ['#3C8558', '#4F9969', '#2F6E48', '#74B283'], gold: ['#F0B436', '#F8D77E', '#E9A528', '#F6C95A'], violet: ['#6E4C9E', '#5B3D88', '#8565B3', '#7A55A8'], sky: ['#93BFE6', '#C3DDF2', '#7FAEE0', '#AED0EC'], rose: ['#F4C3D1', '#E9A7BB', '#F8D6DF', '#E08FAA'], night: ['#20254F', '#2A3068', '#363E7A', '#1A1E42'], cream: ['#FBF1DA', '#F6E4B8', '#FFF8E8', '#F2D99C'], teal: ['#2E7E86', '#46999C', '#256870', '#66B1AE'], dusk: ['#5C5880', '#4A4670', '#6F6A93', '#3B3763'], ash: ['#8F8A92', '#A39EA5', '#7A757E', '#B9B3B4'] };
  /* 顔を描かない窓(イスラームの天使) */
  function light(o) { var w = WG[o.wing], s = ''; (o.sets || [[62, 62, 140, 1]]).forEach(function (q) { s += wings(120, 158, { cols: w.cols, tip: w.tip, up: q[0], out: q[1], len: q[2], s: q[3], n: 9 }); }); var r = ''; for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8; r += p('M' + f1(120 + 22 * Math.cos(a - .16)) + ' ' + f1(150 + 22 * Math.sin(a - .16)) + 'L' + f1(120 + (i % 2 ? 40 : 52) * Math.cos(a)) + ' ' + f1(150 + (i % 2 ? 40 : 52) * Math.sin(a)) + 'L' + f1(120 + 22 * Math.cos(a + .16)) + ' ' + f1(150 + 22 * Math.sin(a + .16)) + 'Z', C.gold2, 1.600); } return s + r + star(120, 150, 32, C.white, 8, 2) + c(120, 150, 11, C.gold, 1.800) + (o.front || ''); }
  function stars(a) { return a.map(function (q) { return star(q[0], q[1], q[2], C.gold, q[3] || 5, 1.500); }).join(''); }

  var D = {
    michael: { bg: 'blue', o: { wing: 'white', spread: 16, robe: C.ruby, armor: 1, under: C.cream, hair: '#B8763A', style: 'curl', band: C.ruby, eyes: 'open', stern: 1, halo: 'disc', sleeve: C.gold2, rh: [176, 172], ritem: ['spear', .92, 8], rback: 1, lh: [66, 188], litem: ['scales', .86], front: dragon } },
    gabriel: { bg: 'gold', o: { wing: 'rainbow', robe: C.white, mantle: C.rose, hem: C.gold2, hair: '#E3B252', style: 'long', back: 1, halo: 'dot', haloC: C.white, lh: [74, 182], litem: ['lily', .84, -8], lback: 1, rh: [160, 160], ground: 1, front: ground(C.em2, C.em) } },
    raphael: { bg: 'green', o: { wing: 'cream', robe: C.cobalt2, mantle: C.gold, hair: '#7A4A2C', style: 'bob', halo: 'disc', lh: [70, 184], litem: ['staff', .9], lback: 1, rh: [158, 200], ritem: ['jar', 1.05], front: ground('#D9C08A', '#B99559') + g('translate(196 288) rotate(-10) scale(.92)', IT.fish()) } },
    uriel: { bg: 'violet', o: { wing: 'flame', robe: C.gold, mantle: C.ruby, hair: '#3A2A26', style: 'curl', halo: 'ray', skin: '#E9BE98', rh: [168, 176], ritem: ['flame', .95], lh: [78, 206], litem: ['book', .9], sleeve: C.gold2 } },
    raguel: { bg: 'night', o: { wing: 'silver', robe: C.sky, belt: C.gold, hem: C.cobalt2, hair: '#D8D2CC', style: 'bob', halo: 'disc', haloC: C.sky2, rh: [160, 190], lh: [80, 190], behind: stars([[40, 80, 9], [200, 78, 9], [60, 40, 7], [182, 40, 7]]), front: '<g>' + l('M52 216q68 60 136 0', C.gold, 2) + star(52, 214, 13, C.gold) + c(86, 236, 11, C.white, 2) + star(120, 246, 15, C.gold2, 8) + c(154, 236, 11, C.ruby2, 2) + star(188, 214, 13, C.gold) + '</g>' } },
    sariel: { bg: 'teal', o: { wing: 'violet', robe: C.night2, stole: C.gold2, hair: '#5A3828', style: 'short', halo: 'dot', eyes: 'open', rh: [160, 194], lh: [84, 196], front: g('translate(120 214)', p('M0-44L38-31V4Q32 38 0 52-32 38-38 4V-31Z', C.ruby) + p('M0-32L27-23V3Q22 27 0 38-22 27-27 3V-23Z', C.gold2, 1.800) + star(0, 0, 17, C.cobalt, 6)) } },
    remiel: { bg: 'rose', o: { wing: 'gold', robe: C.white, mantle: C.vio2, hair: '#C98A4A', style: 'long', back: 1, halo: 'ray', lh: [82, 192], rh: [158, 192], front: cloud(56, 312, 1, C.white) + cloud(180, 316, 1.1, C.white) + g('translate(120 292)', [-34, 0, 34].map(function (x) { return p('M' + (x - 9) + ' 8q-3-22 9-32 12 10 9 32-9 6-18 0Z', C.gold2, 2) + l('M' + (x - 3.5) + ' -5q1.500 2 3 0M' + (x + 1) + ' -5q1.500 2 3 0', K, 1.600); }).join('')) } },
    phanuel: { bg: 'cream', o: { wing: 'rose', robe: C.em, mantle: C.cream, hair: '#8A5A3C', style: 'bob', halo: 'disc', haloC: C.gold, lh: [96, 190], rh: [144, 190], front: g('translate(120 208)', c(0, 0, 25, C.gold2) + l('M-10-3q4 4 8 0M3-3q4 4 8 0M-6 9q6 5 12 0', K, 2) + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { var a = i * Math.PI / 4 + .39; return l('M' + f1(31 * Math.cos(a)) + ' ' + f1(31 * Math.sin(a)) + 'L' + f1(39 * Math.cos(a)) + ' ' + f1(39 * Math.sin(a)), C.ruby, 3.500); }).join('')) } },
    selaphiel: { bg: 'sky', o: { wing: 'white', robe: C.vio, mantle: C.sky2, hair: '#6A4632', style: 'long', back: 1, halo: 'disc', lh: [112, 186], rh: [128, 186], over: '', front: p('M120 160c6 8 8 20 7 32h-14c-1-12 1-24 7-32Z', '#F8DEC6', 2.200) + l('M120 162v30', K, 1.500) + p('M108 190h24l4 12h-32Z', C.gold, 2) } },
    jegudiel: { bg: 'red', o: { wing: 'cream', robe: C.cobalt, stole: C.gold, hair: '#33241F', style: 'curl', halo: 'dot', skin: '#DDA77E', eyes: 'open', rh: [166, 176], ritem: ['crown', 1], lh: [72, 190], litem: ['whip', 1.15, -14] } },
    barachiel: { bg: 'gold', o: { wing: 'rose', robe: C.white, mantle: C.em2, hair: '#B8763A', style: 'bob', halo: 'disc', haloC: C.white, lh: [94, 200], rh: [148, 176], ritem: ['rose', 1.15], front: [[74, 264, .8], [100, 236, .7], [98, 290, .9], [142, 236, .7], [166, 262, .8], [138, 286, .9], [120, 312, .8], [40, 300, .9], [204, 306, .9]].map(function (q) { return put('rose', q[0], q[1], q[2]); }).join('') } },
    metatron: { bg: 'night', o: { wing: 'star', six: 1, robe: C.cream, stole: C.cobalt2, hair: '#EFEBE4', style: 'long', back: 1, halo: 'ray', eyes: 'open', rh: [160, 190], ritem: ['pen', .9], lh: [84, 204], litem: ['scroll', .86, -6] } },
    sandalphon: { bg: 'green', o: { wing: 'green', robe: C.br, mantle: C.em, hair: '#4A3026', style: 'long', back: 1, halo: 'disc', skin: '#E3B48C', lh: [82, 184], rh: [158, 184], front: g('translate(120 196)', IT.wreath()) + p('M0 300q26-22 52-6 22-16 46 0 22-14 44 0 24-16 48 0 24-14 50 4v42H0Z', C.em2, 2.400) + p('M26 340v-20h24v20M190 340v-22h26v22', C.cream, 2) + p('M22 321l16-13 16 13ZM186 319l17-14 17 14Z', C.ruby2, 2) } },
    raziel: { bg: 'violet', o: { wing: 'blue', robe: C.night, mantle: C.vio2, hem: C.gold, hair: '#20254F', style: 'bob', halo: 'dot', lh: [100, 206], rh: [142, 206], front: put('cbook', 121, 208, 1.1, 0, C.cobalt) + stars([[40, 60, 6], [200, 60, 6], [30, 280, 6], [212, 282, 6]]) } },
    zaphkiel: { bg: 'dusk', o: { wing: 'silver', robe: C.vio, mantle: C.night, hair: '#C9C4C6', style: 'long', back: 1, halo: 'disc', haloC: C.sky2, eyes: 'open', rh: [160, 184], ritem: ['mirror', .95], lh: [88, 204] } },
    zadkiel: { bg: 'sky', o: { wing: 'violet', robe: C.cobalt, mantle: C.gold2, hair: '#7A4A2C', style: 'short', halo: 'disc', lh: [78, 192], litem: ['dagger', .95], rh: [162, 172], front: ground('#D9C08A', '#B99559') + g('translate(190 288)', p('M-30 2c-6-14 4-24 14-22 8-8 26-4 28 8 4 10-2 18-8 18v12h-7V8h-16v10h-7V8c-3-1-4-3-4-6Z', C.white, 2.200) + p('M6-24c12-4 24 4 24 14 0 6-6 8-12 7-8-2-14-10-12-21Z', '#F3E3C8', 2.200) + p('M8-18c-12 0-14-14-4-17 10-3 16 8 8 12-4 2-7-2-4-5', 'none', 3.600) + '<circle cx="19" cy="-13" r="2" fill="' + K + '"/>') } },
    camael: { bg: 'rose', o: { wing: 'red', robe: C.ruby2, mantle: C.rose2, hair: '#5A2E22', style: 'curl', halo: 'dot', lh: [98, 194], rh: [142, 194], front: put('heart', 120, 206, 1.15) } },
    haniel: { bg: 'teal', o: { wing: 'green', robe: C.rose2, mantle: C.em2, hem: C.gold2, hair: '#E3B252', style: 'long', back: 1, band: C.em, halo: 'disc', rh: [160, 182], ritem: ['mirror', .8], lh: [84, 200], litem: ['rose', 1.1], behind: star(48, 74, 14, C.gold2, 8) } },
    jophiel: { bg: 'cream', o: { wing: 'peacock', robe: C.gold, mantle: C.cobalt, hair: '#33241F', style: 'bob', halo: 'ray', skin: '#E9BE98', rh: [168, 182], ritem: ['fsword', .84, 6], lh: [84, 206], litem: ['book', .82] } },
    jibril: { bg: 'green', l: { wing: 'peacock', sets: [[104, 66, 128, 1], [40, 74, 138, 1], [-14, 52, 124, 1]] } },
    israfil: { bg: 'gold', l: { wing: 'blue', front: put('horn', 92, 254, 1.1, -4) } },
    maut: { bg: 'night', l: { wing: 'star', sets: [[86, 60, 126, 1], [10, 66, 140, 1]], front: g('translate(120 268)', p('M0 24c-16-8-22-22-18-36 8 2 14 8 18 16 4-8 10-14 18-16 4 14-2 28-18 36Z', C.em2, 2.200) + l('M0 24V-2', K, 1.600)) } },
    malik: { bg: 'red', l: { wing: 'ash', front: put('key', 120, 268, .92) + p('M20 336c-2-20 14-24 12-42 14 10 14 22 12 30 6-4 8-10 8-14 12 14 8 26 2 30ZM186 340c-6-8-8-20 4-32 0 6 2 10 6 14-2-10 2-22 14-30-2 18 12 24 10 44Z', '#EE8B3A', 2.200) } },
    harut: { bg: 'dusk', raw: function () { return g('translate(-46 10)', g('translate(0 0)', wings(120, 150, { cols: WG.cream.cols, up: 48, out: 40, len: 92, n: 7 })) + star(120, 142, 24, C.white, 8, 2) + c(120, 142, 8, C.gold, 1.700)) + g('translate(46 46)', wings(120, 150, { cols: WG.blue.cols, up: 48, out: 40, len: 92, n: 7 }) + star(120, 142, 24, C.white, 8, 2) + c(120, 142, 8, C.gold, 1.700)) + p('M0 340v-44h34v-16h26v16h24v-30h20v-16h32v16h20v30h24v-16h26v16h34v44Z', '#D9A45C', 2.400) + l('M0 316h240M34 296v20M84 296v20M156 296v20M206 296v20M60 316v24M120 266v74M180 316v24', K, 1.500) + p('M108 340v-18q12-14 24 0v18Z', C.night, 2); } },
    lucifer: { bg: 'dusk', o: { wing: 'dusk', robe: C.stone2, mantle: C.night2, hair: '#2A2321', style: 'curl', halo: 'none', haloC: C.stone2, eyes: 'open', stern: 1, up: 30, out: 74, wlen: 158, lh: [86, 204], rh: [168, 164], behind: '<g>' + p('M214 26L150 78l18 4Z', C.gold2, 1.800) + '</g>', front: star(174, 146, 21, C.gold2, 8, 2.200) + [[36, 250, 40], [204, 268, 120], [60, 300, 70]].map(function (q) { return feather(q[0], q[1], q[2], 34, 11, '#8C86A6', 1.700); }).join('') } },
    azazel: { bg: 'ash', o: { wing: 'ash', robe: '#4A4048', armor: 1, under: C.stone, hair: '#6B2A20', style: 'short', halo: 'none', eyes: 'open', stern: 1, up: 40, sleeve: '#6B6068', rh: [170, 178], ritem: ['sword', .9, 12], lh: [80, 200], litem: ['mirror', .8, -10], front: p('M0 340l26-40 22 16 26-30 24 34 30-18 26 22 28-34 24 26 34-18v42Z', '#7A6A5C', 2.400) } },
    shemihazah: { bg: 'ash', o: { wing: 'dusk', robe: '#6F6A93', mantle: '#4A4670', hair: '#3A2A26', style: 'long', back: 1, halo: 'none', eyes: 'open', stern: 1, up: 34, lh: [92, 190], rh: [160, 160], front: p('M0 340L60 280l24 18 36-34 40 38 22-16 58 54Z', '#A39EA5', 2.400) + p('M102 281l18-17 19 18-10-3-8 7-9-8Z', C.white, 1.800) + stars([[26, 268, 5], [48, 256, 4], [196, 262, 5], [216, 276, 4], [172, 270, 4]]) } }
  };
  function draw(id) {
    var d = D[id], s = glass(BG[d.bg], 120, 98, id.length * 97 + id.charCodeAt(0) * 13 + id.charCodeAt(1));
    return frame(s + (d.raw ? d.raw() : d.l ? light(d.l) : figure(d.o)));
  }
  window.AG = { draw: draw, C: C, K: K, p: p, l: l, c: c, g: g, star: star, wings: wings, wing: wing, WG: WG, feather: feather, figure: figure, glass: glass, frame: frame, BG: BG, put: put, IT: IT, cloud: cloud, head: head, halo: halo, robe: robe, arm: arm, ground: ground, f1: f1, ids: Object.keys(D) };
})();
