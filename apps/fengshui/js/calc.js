/* 二十四山・八宅・玄空飛星・年の星・魯班尺の計算 */
(function (root) {
  'use strict';
  var N24 = '子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬'.split(''), Y24 = ['ね', 'みずのと', 'うし', 'うしとら', 'とら', 'きのえ', 'う', 'きのと', 'たつ', 'たつみ', 'み', 'ひのえ', 'うま', 'ひのと', 'ひつじ', 'ひつじさる', 'さる', 'かのえ', 'とり', 'かのと', 'いぬ', 'いぬい', 'い', 'みずのえ'];
  var D8 = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'], GN = ['坎', '艮', '震', '巽', '離', '坤', '兌', '乾'], LS = [1, 8, 3, 4, 9, 2, 7, 6];
  // 元: 0地 1天 2人。24山を子から: 子=天,癸=人,丑=地…
  var YU = function (i) { return (i + 1) % 3; };
  // 玄空の陰陽(1=陽): 四正(坎震離兌)は 地陽・天陰・人陰、四隅は 地陰・天陽・人陽
  var YY = function (gi, yu) { return gi % 2 === 0 ? (yu === 0 ? 1 : 0) : (yu === 0 ? 0 : 1); };
  var FLY = [7, 6, 1, 4, 0, 5, 2, 3]; // 中央のつぎに飛ぶ宮(D8の番号): 北西 西 北東 南 北 南西 東 南東
  var w9 = function (n) { return ((n - 1) % 9 + 9) % 9 + 1; };
  function m24(deg) { return Math.round((((deg % 360) + 360) % 360) / 15) % 24; }
  function d8(deg) { return Math.round((((deg % 360) + 360) % 360) / 45) % 8; }
  function edge(deg) { var r = (((deg - 7.5) % 15) + 15) % 15; return Math.min(r, 15 - r); }
  function fly(c, dir) { var o = [], i; for (i = 0; i < 8; i++) o[FLY[i]] = w9(c + dir * (i + 1)); o.c = c; return o; }
  function period(y) { return Math.floor((y - 1864) / 20) % 9 + 1; }
  function stars(faceDeg, p) {
    var fi = m24(faceDeg), si = (fi + 12) % 24, fg = Math.floor(((fi + 1) % 24) / 3), sg = (fg + 4) % 8, base = fly(p, 1);
    function plate(center, own, ownG) { var g = center === 5 ? ownG : LS.indexOf(center); return fly(center, YY(g, YU(own)) ? 1 : -1); }
    var ms = plate(base[sg], si, sg), ws = plate(base[fg], fi, fg), t;
    var a = ms[sg] === p, b = ws[fg] === p, c = ms[fg] === p, d = ws[sg] === p;
    t = a && b ? '旺山旺向' : c && d ? '上山下水' : b && c ? '双星到向' : a && d ? '双星到坐' : 'そのほか';
    return { face: fi, sit: si, fg: fg, sg: sg, base: base, ms: ms, ws: ws, type: t };
  }
  // 八宅: 爻の変化で遊星がきまる(ビット: 1=初 2=中 4=上)
  var BITS = { '坎': 2, '艮': 4, '震': 1, '巽': 6, '離': 5, '坤': 0, '兌': 3, '乾': 7 }, YS = { 0: '伏位', 4: '生気', 6: '五鬼', 3: '天医', 5: '六殺', 7: '延年', 1: '禍害', 2: '絶命' };
  function yusei(g, di) { return YS[BITS[GN[g]] ^ BITS[GN[di]]]; }
  function ds(y) { var s = y; while (s > 9) s = String(s).split('').reduce(function (a, b) { return a + +b; }, 0); return s; }
  function kua(y, m) { var n = m ? w9(11 - ds(y)) : w9(ds(y) + 4); if (n === 5) n = m ? 2 : 8; return LS.indexOf(n); }
  function yearC(y) { return w9(11 - ds(y)); }
  function yearBad(y) { var b = ((y - 4) % 12 + 12) % 12, sz = ['南', '東', '北', '西'][b % 4]; return { b: b, ts: b * 30, sp: (b * 30 + 180) % 360, ss: sz }; }
  function decl(lat, lon) { var p = lat - 37, l = lon - 138; return (495.822 + 18.462 * p - 7.726 * l + .007 * p * p - .007 * p * l - .655 * l * l) / 60; }
  var RO = [['財', 1], ['病', 0], ['離', 0], ['義', 1], ['官', 1], ['劫', 0], ['害', 0], ['本', 1]], DI = [['丁', 1], ['害', 0], ['旺', 1], ['苦', 0], ['義', 1], ['官', 1], ['死', 0], ['興', 1], ['失', 0], ['財', 1]];
  function ruler(cm, L, T) { var w = L / T.length, i = Math.floor((cm % L) / w + 1e-9) % T.length; return { i: i, n: T[i][0], ok: T[i][1] }; }
  root.FC = { N24: N24, Y24: Y24, D8: D8, GN: GN, LS: LS, m24: m24, d8: d8, edge: edge, fly: fly, FLY: FLY, period: period, stars: stars, yusei: yusei, kua: kua, yearC: yearC, yearBad: yearBad, decl: decl, RO: RO, DI: DI, ruler: ruler, YU: YU, YY: YY, w9: w9 };
})(typeof window !== 'undefined' ? window : module.exports);
