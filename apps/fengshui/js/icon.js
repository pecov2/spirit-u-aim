/* 場所の小さな絵 */
(function () {
  var K = ' stroke="#2A2321" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"', b = '#1F6483', g = '#4A9A83', r = '#C6472E', y = '#E9C46A', w = '#FFFBEF', t = '#35505B', s = '#EBDDB6';
  var p = function (d, f) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + K + '/>'; }, sc = function (o) { return '<svg viewBox="0 0 96 72" aria-hidden="true"><rect width="96" height="72" rx="9" fill="' + s + '"/>' + o + '</svg>'; };
  var hill = function (x, yy, a, h, f) { return p('M' + (x - a) + ' ' + yy + 'C' + (x - a * .8) + ' ' + (yy - h * .7) + ' ' + (x - a * .35) + ' ' + (yy - h) + ' ' + x + ' ' + (yy - h) + 'S' + (x + a * .8) + ' ' + (yy - h * .7) + ' ' + (x + a) + ' ' + yy + 'Z', f); };
  var hall = function (x, yy, k) { return '<g transform="translate(' + x + ' ' + yy + ') scale(' + (k || 1) + ')">' + p('M-14 -10H14V0H-14Z', w) + p('M-3 -7H3V0H-3Z', r) + p('M-21 -9C-14 -11 -11 -15 -10 -20H10C11 -15 14 -11 21 -9Z', t) + '</g>'; };
  window.FI = {
    seoul: sc(hill(48, 46, 34, 36, b) + hill(16, 52, 18, 18, g) + hill(80, 52, 18, 18, g) + hall(48, 60, .95) + p('M4 66C24 60 40 70 56 64S84 64 92 62')),
    tomb: sc(hill(48, 44, 42, 28, b) + hill(48, 54, 22, 18, g) + hall(48, 60, .7) + p('M42 72L46 61M54 72L50 61')),
    hue: sc(hill(48, 36, 40, 12, g) + p('M8 40H88V54H8Z', '#C98B5A') + p('M36 54V42Q48 34 60 42V54', w) + hall(48, 40, .8) + p('M4 62C24 58 40 66 56 62S84 60 92 62')),
    tulou: sc(p('M12 34C12 22 84 22 84 34V52C84 66 12 66 12 52Z', '#C99A5B') + p('M12 34C12 46 84 46 84 34S12 22 12 34Z', t) + p('M30 34C30 40 66 40 66 34S30 28 30 34Z', s) + p('M43 60V50H53V61', '#3A2A22') + p('M22 48V52M32 51V55M64 55V51M74 52V48')),
    disney: sc(p('M20 62V36H76V62Z', w) + p('M40 62V48Q48 40 56 48V62Z', b) + p('M16 36L28 18 40 36Z', r) + p('M56 36L68 18 80 36Z', r) + p('M36 36L48 12 60 36Z', b) + p('M48 12V5L55 8 48 10', y)),
    fount: sc([14, 28, 60, 74].map(function (x, i) { return p('M' + x + ' 46V' + [22, 12, 12, 22][i] + 'H' + (x + 9) + 'V46Z', '#8FBFC4'); }).join('') + p('M22 56C22 48 74 48 74 56S22 64 22 56Z', '#C98B5A') + p('M30 50Q40 28 48 50Q56 28 66 50M48 50V34')),
    shuri: sc(p('M10 62V48H86V62Z', '#E7DCC0') + p('M22 48V34H74V48Z', r) + p('M14 35C24 32 28 26 30 20H66C68 26 72 32 82 35Z', '#8C2F20') + p('M38 21C40 14 56 14 58 21', '#A5331F') + p('M42 48V38H54V48', '#3A2A22') + p('M28 40H34M62 40H68')),
    shisa: sc(p('M20 62C18 48 26 44 30 42C24 30 34 18 48 20C64 22 66 36 60 42C74 44 78 54 76 62Z', '#B9B4A6') + p('M36 32H42M50 32H56M40 40Q46 46 54 39') + p('M30 28L26 20 36 22M58 26L66 20 62 32') + p('M10 62H88')),
    tarama: sc(p('M0 60C24 54 72 54 96 60V72H0Z', '#8FBFC4') + p('M10 56C20 50 76 50 86 56Z', '#D9C48C') + [16, 24, 33, 43, 53, 63, 72, 80].map(function (x, i) { return '<circle cx="' + x + '" cy="' + (44 - Math.sin((i + .5) / 8 * 3.14) * 12) + '" r="8" fill="' + (i % 2 ? g : '#2C5F50') + '"' + K + '/>'; }).join('') + hall(48, 55, .55)),
    heian: sc(hill(20, 40, 24, 20, g) + hill(76, 40, 24, 22, g) + hill(48, 32, 26, 16, b) + p('M24 40H72V66H24Z', w) + p('M36 40V66M48 40V66M60 40V66M24 49H72M24 58H72') + p('M42 40H54V47H42Z', r)),
    jing: sc(hill(48, 34, 24, 22, g) + p('M43 13H53V8L48 4 43 8Z', y) + p('M10 60V48H86V60Z', '#B5361F') + hall(48, 48, 1.05) + p('M14 66C34 62 62 70 82 65')),
    edo: sc(p('M12 62L20 46H76L84 62Z', '#B9B4A6') + p('M30 46V36H66V46Z', w) + p('M24 37L34 28H62L72 37Z', t) + p('M38 28V22H58V28Z', w) + p('M32 23L42 14H54L64 23Z', t) + hall(80, 24, .5) + p('M70 34L76 28')),
    hole: sc(hill(48, 40, 46, 30, g) + p('M20 64V16C34 12 62 12 76 16V64Z', '#A9D0D2') + p('M40 24H58V42H40Z', '#4A9A83') + p('M20 26H40M20 36H40M20 46H76M20 55H76M58 26H76M58 36H76')),
    hsbc: sc(p('M58 64V20L72 6 82 20V64Z', '#8FBFC4') + p('M58 20L82 40M82 20L58 40M58 42L82 64M82 42L58 64') + p('M14 64V26H44V64Z', '#CFCBBd') + p('M14 36H44M14 48H44M24 26V64M34 26V64') + p('M22 26V20L40 12M22 20H30', r)),
    cow: sc(hill(48, 34, 40, 20, g) + [16, 34, 52, 70].map(function (x, i) { return p('M' + x + ' 48V' + (i % 2 ? 36 : 39) + 'H' + (x + 13) + 'V48Z', w) + p('M' + (x - 2) + ' ' + (i % 2 ? 36 : 39) + 'H' + (x + 15), t); }).join('') + p('M24 54H72C70 68 26 68 24 54Z', '#8FBFC4') + p('M34 60H46M52 59H62'))
  };
})();
