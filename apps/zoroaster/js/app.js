/* ゾロアスター教図鑑 */
(function () {
  "use strict";
  var D = window.ZD, A = window.ZA, K = window.ZDC, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var h = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var BG = ["#1B7F86", "#28407C", "#B5482E", "#C98A24", "#5B3A6B"], VO = ["経典・碑文", "研究", "信者の見かた"];
  function voices(a, b, c, n) { return [a, b, c].map(function (t, i) { return t ? '<div class="v v' + (i + 1) + '"><b>' + (n && !i ? n : VO[i]) + "</b><p>" + t + "</p></div>" : ""; }).join(""); }
  function on(sel, f) { var e = $(sel); if (e) e.addEventListener("click", function (ev) { var b = ev.target.closest("[data-i]"); if (b && e.contains(b)) f(+b.dataset.i, b); }); }
  function mark(list, i) { list.forEach(function (b, k) { b.classList.toggle("on", k === i); b.setAttribute("aria-pressed", k === i ? "true" : "false"); }); }

  /* ---------- 十六の火 ---------- */
  (function () {
    var cx = 320, cy = 312, R = 302, r = 208, s = "", i, P = [], num = function (n) { return n.toFixed(1); };
    for (i = 0; i < 16; i++) {
      var d, x, y;
      if (i < 4 || i > 11) { var lft = i < 4, k = lft ? 3 - i : i - 12, x0 = lft ? cx - R : cx + r, y0 = cy + k * 81; d = "M" + x0 + " " + y0 + "h" + (R - r) + "v81h-" + (R - r) + "Z"; x = x0 + (R - r) / 2; y = y0 + 40.5; }
      else { var a = Math.PI + (i - 4) * Math.PI / 8, b = a + Math.PI / 8, m = (a + b) / 2, q = function (ra, t) { return num(cx + ra * Math.cos(t)) + " " + num(cy + ra * Math.sin(t)); }; d = "M" + q(R, a) + "A" + R + " " + R + " 0 0 1 " + q(R, b) + "L" + q(r, b) + "A" + r + " " + r + " 0 0 0 " + q(r, a) + "Z"; x = cx + 255 * Math.cos(m); y = cy + 255 * Math.sin(m); }
      P.push([x, y]);
      s += '<g class="bk" data-i="' + i + '" role="button" tabindex="0" aria-label="' + D.fires[i][1] + '"><path d="' + d + '" fill="' + BG[[0, 1, 2, 3][i % 4]] + '" class="bp"/><svg x="' + num(x - 33) + '" y="' + num(y - 33) + '" width="66" height="66" viewBox="0 0 64 64">' + A.icons[D.fires[i][0]] + '</svg><path d="' + d + '" class="bo"/></g>';
    }
    var mer = "", mx; for (mx = 0; mx < 13; mx++) mer += "M" + (8 + mx * 48) + " 0v-10h8v-10h8v-10h16v10h8v10h8v10Z";
    $("#zrArch").innerHTML = '<svg viewBox="0 0 640 668" role="group" aria-label="十六の火のアーチ"><defs><radialGradient id="gl"><stop offset="0" stop-color="#FFC766" stop-opacity=".95"/><stop offset=".45" stop-color="#F0803A" stop-opacity=".42"/><stop offset="1" stop-color="#F0803A" stop-opacity="0"/></radialGradient></defs>' +
      '<path d="M112 640V312A208 208 0 0 1 528 312V640Z" fill="#0C1126"/><circle id="zrGl" cx="320" cy="430" r="240" fill="url(#gl)" opacity=".2"/><g class="stars" fill="#FBEFD2">' + [[180, 250], [240, 190], [300, 160], [390, 175], [450, 230], [480, 300], [165, 330], [210, 300], [420, 280]].map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (1.4 + i % 3 * .6) + '"/>'; }).join("") + "</g>" + s +
      '<g id="zrEm"></g><g id="zrFl" style="transform:translate(320px,532px) scale(.35)">' + A.flame(0, 0, 1) + "</g>" + A.vase(320, 542, .94) + '<text x="320" y="246" id="zrN" text-anchor="middle">0</text><text x="320" y="274" id="zrU" text-anchor="middle">回、きよめられた火</text><path d="M0 640H640V668H0Z" fill="#E8D6AE"/><path d="M0 640H640" stroke="#17233F" stroke-width="3"/><path d="M0 654H640" stroke="#B9A06B" stroke-width="2" stroke-dasharray="18 6"/></svg>';
    var bk = $$("#zrArch .bk"), lit = 0, cur = -1, tm = 0;
    function cap(i) {
      cur = i; bk.forEach(function (b, k) { b.classList.toggle("cur", k === i); });
      if (i < 0) { $("#zrCap").innerHTML = '<p class="cn">十六の火が、ひとつになりました</p><p>集めてはきよめ、きよめては祈る。それを1,128回。32人の祭司が、およそ一年をかけます。いちばん格の高い火「アータシュ・バフラーム」は、いま世界に九つだけです。</p>'; return; }
      var f = D.fires[i]; $("#zrCap").innerHTML = '<p class="cn"><small>' + (i + 1) + " / 16</small>" + f[1] + "<em>" + f[2] + "回</em></p><p>" + f[3] + "</p>";
    }
    function set(n) { lit = n; var t = 0, k; for (k = 0; k < 16; k++) { bk[k].classList.toggle("lit", k < n); if (k < n) t += D.fires[k][2]; } $("#zrN").textContent = t.toLocaleString("en"); $("#zrFl").style.transform = "translate(320px,532px) scale(" + (.35 + n * .087) + ")"; $("#zrGl").setAttribute("opacity", (.2 + n * .05).toFixed(2)); }
    function ember(i) {
      if (RM) return; var c = document.createElementNS("http://www.w3.org/2000/svg", "g"); c.innerHTML = A.flame(0, 8, .26); $("#zrEm").appendChild(c); var t0 = performance.now(), a = P[i], ex = 320, ey = 505, qx = (a[0] + ex) / 2, qy = Math.min(a[1], ey) - 40;
      (function go(t) { var u = Math.min(1, (t - t0) / 760), v = u * u * (3 - 2 * u), w = 1 - v; c.setAttribute("transform", "translate(" + num(w * w * a[0] + 2 * w * v * qx + v * v * ex) + " " + num(w * w * a[1] + 2 * w * v * qy + v * v * ey) + ")"); if (u < 1) requestAnimationFrame(go); else c.remove(); })(t0);
    }
    function stop() { clearInterval(tm); tm = 0; $("#zrPlay").textContent = "はじめから、火を集める"; }
    function play() { stop(); set(0); cap(0); $("#zrPlay").textContent = "とめる"; var n = 0; function st() { if (n > 15) { stop(); cap(-1); return; } cap(n); ember(n); var k = n; setTimeout(function () { if (lit === k) set(k + 1); }, RM ? 0 : 740); n++; } st(); tm = setInterval(st, 1250); }
    function pick(i) { stop(); set(16); cap(i); ember(i); }
    bk.forEach(function (b, i) { b.addEventListener("click", function () { pick(i); }); b.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(i); } }); });
    $("#zrPlay").addEventListener("click", function () { if (tm) { stop(); set(16); cap(-1); } else play(); });
    $("#zrPv").addEventListener("click", function () { pick(((cur < 0 ? 16 : cur) + 15) % 16); }); $("#zrNx").addEventListener("click", function () { pick((cur + 1) % 16); });
    if (RM || document.hidden) { set(16); cap(-1); } else setTimeout(play, 500);
  })();

  /* ---------- 暦 ---------- */
  var CN = [["シャハンシャーヒー暦", "インドのパールシーの多くが使う暦"], ["カドミー暦", "一部のパールシーが使う、ひと月早い暦"], ["ファスリー暦", "春分から年をはじめる暦。イランの信者の多くが使う形に近い"]];
  function jdn(y, m, d) { var a = Math.floor((14 - m) / 12), Y = y + 4800 - a, M = m + 12 * a - 3; return d + Math.floor((153 * M + 2) / 5) + 365 * Y + Math.floor(Y / 4) - Math.floor(Y / 100) + Math.floor(Y / 400) - 32045; }
  function zcal(k, y, m, d) {
    var J = jdn(y, m, d), n, yr;
    if (k < 2) { var e = J - (k ? 1952063 : 1952093); yr = Math.floor(e / 365) + 1; n = ((e % 365) + 365) % 365; }
    else { var s = jdn(y, 3, 21); if (J < s) { s = jdn(y - 1, 3, 21); yr = y - 631; } else yr = y - 630; n = J - s; }
    return { y: yr, m: n < 360 ? Math.floor(n / 30) : -1, d: n < 360 ? n % 30 : n - 360, n: n };
  }
  function zdate(z) { return z.m < 0 ? "年の終わりの祈りの日" : D.months[z.m] + "の月"; }
  function zname(z) { return z.m < 0 ? (z.d > 4 ? "うるう日" : "ガーサーの日・" + D.gathaDays[z.d]) : D.days[z.d][0] + "の日"; }
  function znh(z) { return zname(z).replace(/(・|^)([^・]+)$/, '$1<span class="nw">$2</span>'); }
  function tile(i, c) { return '<span class="ft" style="--b:' + BG[(i + Math.floor(i / 5)) % 2 ? 1 : 0] + '">' + A.flower(i) + "</span>"; }
  function gathaTile() { return '<span class="ft" style="--b:#5B3A6B">' + A.icon("song", "fw") + "</span>"; }

  var off = 0, cal = 0, now = new Date();
  try { cal = +(localStorage.getItem("uaim_zoroaster_cal_v1") || 0) % 3; } catch (e) { }
  /* 日の出・日の入り(おおよそ)。東京の緯度、時計の時差の経度で計算 */
  function sun(dt) { var st = new Date(dt.getFullYear(), 0, 0), N = Math.floor((dt - st) / 864e5), dc = .4093 * Math.sin(2 * Math.PI * (N - 81) / 365), B = 2 * Math.PI * (N - 81) / 364, eq = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B), tz = -dt.getTimezoneOffset() / 60, lon = tz === 9 ? 139.7 : tz * 15, H = Math.acos(Math.max(-1, Math.min(1, (Math.sin(-.0145) - Math.sin(.6228) * Math.sin(dc)) / (Math.cos(.6228) * Math.cos(dc))))) * 12 / Math.PI, noon = 12 - eq / 60 - (lon - tz * 15) / 15; return [noon - H, noon + H]; }
  function gahNow(dt) { var s = sun(dt), t = dt.getHours() + dt.getMinutes() / 60; return t < s[0] ? 4 : t < 12 ? 0 : t < 15 ? 1 : t < s[1] ? 2 : 3; }
  function today() {
    var t = new Date(now), s = sun(now); if (now.getHours() + now.getMinutes() / 60 < s[0]) t.setDate(t.getDate() - 1); t.setDate(t.getDate() + off);
    var z = zcal(cal, t.getFullYear(), t.getMonth() + 1, t.getDate()), g = z.m < 0, d = g ? null : D.days[z.d];
    $("#zrTd").innerHTML = '<button type="button" class="tdf" id="zrTf"' + (g ? " disabled" : ' aria-label="' + d[0] + 'の日をくわしく見る"') + ">" + (g ? gathaTile() : tile(z.d)) + '</button><div class="tdt"><p class="tdd">' + (t.getMonth() + 1) + "月" + t.getDate() + "日" + (off ? "" : "、きょうは") + '</p><h3>' + znh(z) + '</h3><p class="tdm">' + CN[cal][0] + " " + z.y + "年 " + zdate(z) + (g ? "" : " " + (z.d + 1) + "日目") + "</p>" +
      (g ? "<p>一年は、30日の月が12と、この祈りの日でできています。五日の名は、ザラスシュトラの歌、五つのガーサーからとられています。</p>" : "<p>" + d[2] + '</p><p class="tdw"><b>この日の花</b>' + d[3] + '</p><p class="tdw"><b>この日のすすめ</b>' + d[5] + "</p>") + "</div>";
    if (!g) $("#zrTf").onclick = function () { dayDlg(z.d); };
    mark($$("#zrCal button"), cal); $("#zrCn").textContent = CN[cal][1] + "。";
    $("#zrT0").hidden = !off;
  }
  on("#zrCal", function (i) { cal = i; try { localStorage.setItem("uaim_zoroaster_cal_v1", i); } catch (e) { } today(); });
  $("#zrTp").onclick = function () { off--; today(); }; $("#zrTn").onclick = function () { off++; today(); }; $("#zrT0").onclick = function () { off = 0; today(); };
  function dial() {
    var s = sun(now), e = [s[0], 12, 15, s[1], 24, s[0] + 24], cl = ["#F2C14E", "#F59A2E", "#D8662E", "#5B3A6B", "#28407C"], g = gahNow(now), o = "", i, q = function (r, t) { var a = (t / 24) * 2 * Math.PI + Math.PI / 2; return (100 + r * Math.cos(a)).toFixed(1) + " " + (100 + r * Math.sin(a)).toFixed(1); };
    for (i = 0; i < 5; i++) { var a = e[i] + .06, b = e[i + 1] - .06, lg = b - a > 12 ? 1 : 0; o += '<path d="M' + q(92, a) + "A92 92 0 " + lg + " 1 " + q(92, b) + "L" + q(66, b) + "A66 66 0 " + lg + " 0 " + q(66, a) + 'Z" fill="' + cl[i] + '" class="gh' + (i === g ? " on" : "") + '"/>'; }
    var t = now.getHours() + now.getMinutes() / 60, pt = q(79, t).split(" ");
    $("#zrDial").innerHTML = '<svg viewBox="0 0 200 200" role="img" aria-label="一日の五つの時。いまは' + D.gahs[g][0] + '">' + o + '<g fill="#6f6662" font-size="9" font-weight="700" text-anchor="middle"><text x="100" y="47">正午</text><text x="100" y="161">0時</text></g>' + A.flame(100, 124, .42) + '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="8" fill="' + (t > s[0] && t < s[1] ? "#FFF6D8" : "#DCE4F5") + '" stroke="#17233F" stroke-width="3"/></svg>';
    $("#zrGah").innerHTML = D.gahs.map(function (x, i) { return '<li class="' + (i === g ? "on" : "") + '"><i style="background:' + cl[i] + '"></i><div><b>' + x[0] + "</b><small>" + x[1] + "</small>" + (i === g ? "<p>いまは、この時。" + x[2] + "</p>" : "") + "</div></li>"; }).join("");
  }
  /* 祭り */
  function fests() {
    var y = now.getFullYear(), t0 = jdn(y, now.getMonth() + 1, now.getDate()), L = [], k, fy = function (j) { var d = new Date(Date.UTC(1970, 0, 1) + (j - 2440588) * 864e5); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]; };
    for (k = 0; k < 2; k++) { var s = jdn(y + k, 3, 21); L.push([jdn(y + k, 1, 30), "サデ", "冬のまんなかの、大きなたき火"], [s, "ノウルーズ", "春分の新年(ファスリー暦)"], [s + 102, "ティールガーン", "雨の星に感謝する、水の祭り"], [s + 195, "メヘルガーン", "約束の神ミスラの、秋の祭り"]); }
    [[1952093, "ナウローズ", "パールシーの多くの新年(シャハンシャーヒー暦)"], [1952063, "ナウローズ", "カドミー暦の新年"]].forEach(function (x) { L.push([x[0] + Math.ceil((t0 - x[0]) / 365) * 365, x[1], x[2]]); });
    L = L.filter(function (x) { return x[0] >= t0; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, 6);
    $("#zrFe").innerHTML = L.map(function (x) { var d = fy(x[0]), n = x[0] - t0; return "<li><b>" + (d[0] !== y ? d[0] + "年" : "") + d[1] + "月" + d[2] + "日</b><span>" + x[1] + "<small>" + x[2] + "</small></span><em>" + (n ? "あと" + n + "日" : "きょう") + "</em></li>"; }).join("");
  }
  today(); dial(); fests(); setInterval(function () { now = new Date(); dial(); if (!off) today(); }, 60000);

  /* ---------- 札の窓 ---------- */
  var dlg = $("#dlg"), last = null;
  function open(html) { last = document.activeElement; $("#dlgBody").innerHTML = html; if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute("open", ""); dlg.scrollTop = 0; }
  $("#dlgX").onclick = function () { dlg.close ? dlg.close() : dlg.removeAttribute("open"); };
  dlg.addEventListener("click", function (e) { if (e.target === dlg) $("#dlgX").click(); });
  dlg.addEventListener("close", function () { if (location.hash.indexOf("#roj-") === 0) history.replaceState(null, "", location.pathname + location.search); if (last && last.focus) last.focus({ preventScroll: true }); });
  function dayDlg(i) {
    var d = D.days[i];
    open('<div class="dd">' + tile(i) + '<div><p class="ddn">' + (i + 1) + '日目</p><h2>' + d[0] + "</h2><p class=\"ddo\" lang=\"pal-Latn\">" + d[1] + "</p></div></div><p>" + d[2] + '</p><dl class="dl"><dt>花</dt><dd>' + d[3] + (d[4] ? "<small>" + d[4] + "</small>" : "") + "</dd><dt>すすめ</dt><dd>" + d[5] + '</dd></dl><p class="small">花は中世の本『ブンダヒシュン』、すすめは『アードゥルバードのおしえ』によります。</p><div class="pn"><button type="button" data-d="' + ((i + 29) % 30) + '">← ' + D.days[(i + 29) % 30][0] + '</button><button type="button" data-d="' + ((i + 1) % 30) + '">' + D.days[(i + 1) % 30][0] + " →</button></div>");
  }
  $("#dlgBody").addEventListener("click", function (e) { var b = e.target.closest("[data-d]"), c = e.target.closest("[data-c]"); if (b) dayDlg(+b.dataset.d); if (c) cardDlg(+c.dataset.c); });
  $("#zrAl").innerHTML = D.days.map(function (d, i) { return '<button type="button" class="al" data-i="' + i + '">' + tile(i) + "<b>" + (i + 1) + "</b><span>" + d[0] + "</span><small>" + d[3].replace(/\(.*\)/, "") + "</small></button>"; }).join("");
  on("#zrAl", dayDlg);
  $("#zrAlM").onclick = function () { $("#zrAl").classList.remove("fold"); this.hidden = true; };

  /* ---------- 誕生日の花と、アヴェスター文字 ---------- */
  var AV = { a: 0, "ā": 1, "ə": 8, e: 6, "ē": 7, o: 10, "ō": 11, i: 12, "ī": 13, u: 14, "ū": 15, k: 16, g: 20, c: 23, j: 24, t: 25, d: 27, p: 30, f: 31, b: 32, n: 37, m: 40, y: 43, v: 44, r: 45, s: 47, z: 48, "š": 49, h: 53 };
  var KA = {}; (function () {
    var row = { "": "アイウエオ", k: "カキクケコ", s: "サ_スセソ", t: "タ__テト", n: "ナニヌネノ", h: "ハヒ_ヘホ", m: "マミムメモ", r: "ラリルレロ", g: "ガギグゲゴ", z: "ザ_ズゼゾ", d: "ダ__デド", b: "バビブベボ", p: "パピプペポ" }, k; for (k in row) row[k].split("").forEach(function (c, i) { if (c !== "_") KA[c] = [k, "aiueo"[i]]; });
    var x = { "シ": ["š", "i"], "チ": ["c", "i"], "ツ": ["ts", "u"], "フ": ["f", "u"], "ジ": ["j", "i"], "ヂ": ["j", "i"], "ヅ": ["z", "u"], "ヤ": ["y", "a"], "ユ": ["y", "u"], "ヨ": ["y", "o"], "ワ": ["v", "a"], "ヲ": ["", "o"], "ヴ": ["v", "u"], "ン": ["n", ""] }; for (k in x) KA[k] = x[k];
  })();
  function sounds(s) {
    var o = [], i, t = s.replace(/[ぁ-ゖ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 96); }), dbl = 0, LG = { a: "ā", i: "ī", u: "ū", e: "ē", o: "ō" };
    for (i = 0; i < t.length; i++) {
      var c = t[i], n = t[i + 1], k = KA[c], v;
      if (c === "ー") { v = o[o.length - 1]; if (LG[v]) o[o.length - 1] = LG[v]; continue; }
      if (c === "ッ") { dbl = 1; continue; } if (/[\s・　]/.test(c)) { o.push(" "); continue; } if (!k) continue;
      var con = k[0], vo = k[1], sm = { "ャ": "a", "ュ": "u", "ョ": "o" }[n], sv = { "ァ": "a", "ィ": "i", "ゥ": "u", "ェ": "e", "ォ": "o" }[n];
      if (dbl && con) { o.push(con[0]); } dbl = 0;
      con.split("").forEach(function (q) { o.push(q); });
      if (sm) { if (!/[šcj]/.test(con)) o.push("Y"); vo = sm; i++; } else if (sv) { if (c === "ウ") o.push("v"); vo = sv; i++; }
      if (vo) o.push(vo);
    } return o;
  }
  /* 語の途中の y は i を二つ、v は u を二つならべて書く */
  function avest(o) { var s = "", i; for (i = 0; i < o.length; i++) { var c = o[i], mid = i && o[i - 1] !== " "; if (c === " ") s += " "; else if (c === "Y" || (c === "y" && mid)) s += String.fromCodePoint(0x10B0C, 0x10B0C); else if (c === "v" && mid) s += String.fromCodePoint(0x10B0E, 0x10B0E); else s += String.fromCodePoint(0x10B00 + AV[c]); } return s; }
  var me = null, KEY = "uaim_zoroaster_me_v1";
  function born(d, dawn) { var t = new Date(Date.UTC(d[0], d[1] - 1, d[2])); if (dawn) t.setUTCDate(t.getUTCDate() - 1); return [0, 1, 2].map(function (k) { return zcal(k, t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()); }); }
  function result(sv) {
    var v = $("#zrBd").value, nm = $("#zrNm").value.trim(), p = v.split("-").map(Number), y = p[0]; $("#zrBm").textContent = "";
    if (!v || !(y >= 1880 && y <= 2100)) { if (sv) $("#zrBm").textContent = "1880年から2100年までの日付を入れてください。"; return; }
    var z = born(p, $("#zrDw").checked), snd = sounds(nm), av = avest(snd).trim(); if (nm && !av) $("#zrBm").textContent = "名前は、ひらがなかカタカナで入れてください。";
    me = { b: p, z: z, nm: av ? nm : "", av: av, k: me ? me.k : cal };
    if (sv) try { localStorage.setItem(KEY, JSON.stringify({ b: v, n: nm, w: $("#zrDw").checked })); } catch (e) { }
    $("#zrRs").hidden = false; draw(); 
    $("#zrAv").innerHTML = av ? '<p class="avh">名前を、アヴェスター文字で</p><p class="avb" lang="ae" dir="rtl">' + av + '</p><ol class="avl" dir="rtl">' + snd.filter(function (c) { return c !== " "; }).map(function (c, i, a) { return '<li><b lang="ae">' + avest(i ? ["a", c] : [c]).slice(i ? 2 : 0) + '</b><small dir="ltr">' + c.toLowerCase() + "</small></li>"; }).join("") + "</ol><p class=\"small\">右から左へ読みます。日本語の音に、近い文字をあてたものです。</p>" : "";
  }
  function draw() {
    if (!me) return; var z = me.z[me.k], g = z.m < 0, d = g ? null : D.days[z.d];
    $("#zrRm").innerHTML = '<div class="rmf">' + (g ? gathaTile() : tile(z.d)) + '</div><div class="rmt"><p class="tdm">' + CN[me.k][0] + "では " + zdate(z) + "</p><h3>" + znh(z) + "</h3>" + (g ? "<p>一年の終わりの、祈りの日の生まれです。歌の名をもつ、五日だけの日です。</p>" : "<p>" + d[2] + '</p><p class="tdw"><b>花</b>' + d[3] + '</p><p class="tdw"><b>すすめ</b>' + d[5] + "</p>") + "</div>";
    $("#zrR3").innerHTML = me.z.map(function (z, k) { return '<button type="button" data-i="' + k + '" class="' + (k === me.k ? "on" : "") + '" aria-pressed="' + (k === me.k) + '"><small>' + CN[k][0] + "</small><b>" + zname(z) + "</b><span>" + (z.m < 0 ? "祈りの日" : D.days[z.d][3].replace(/\(.*\)/, "")) + "</span></button>"; }).join("");
  }
  on("#zrR3", function (i) { me.k = i; draw(); });
  $("#zrBf").addEventListener("submit", function (e) { e.preventDefault(); result(1); if (me) $("#zrRs").scrollIntoView({ block: "nearest", behavior: RM ? "auto" : "smooth" }); });
  try { var sv = JSON.parse(localStorage.getItem(KEY) || "null"); if (sv && sv.b) { $("#zrBd").value = sv.b; $("#zrNm").value = sv.n || ""; $("#zrDw").checked = !!sv.w; result(0); } } catch (e) { }
  $("#zrPng").onclick = function () {
    if (!me) return; var b = this, z = me.z[me.k], g = z.m < 0, c = document.createElement("canvas"), x = c.getContext("2d"), im = new Image(), W = 1080, H = 1350; c.width = W; c.height = H; b.disabled = true;
    var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('80px "Zen Antique"', "日のあ"), document.fonts.load('700 30px "Zen Kaku Gothic New"', "日のあ"), document.fonts.load('80px "Noto Sans Avestan"', me.av || "𐬀")]) : Promise.resolve();
    im.onload = function () {
      fonts.catch(function () { }).then(function () {
        var f = function (s) { x.font = s; }, T = function (t, y, s, col, w) { f(s); x.fillStyle = col; x.textAlign = "center"; x.fillText(t, W / 2, y, w || 940); }, ja = '"Zen Antique","Hiragino Mincho ProN",serif', go = '"Zen Kaku Gothic New","Hiragino Sans",sans-serif', i;
        x.fillStyle = "#141B38"; x.fillRect(0, 0, W, H); x.fillStyle = "#FBF3DF"; x.fillRect(46, 106, W - 92, H - 212);
        x.fillStyle = "#C98A24"; for (i = 0; i < 21; i++) { [0, 1].forEach(function (k) { var X = 46 + i * 47.05, Y = k ? H - 106 : 106, s = k ? 1 : -1; x.fillRect(X + 3, Math.min(Y, Y + s * 14), 41, 14); x.fillRect(X + 11, Math.min(Y + s * 14, Y + s * 28), 25, 14); x.fillRect(X + 18, Math.min(Y + s * 28, Y + s * 42), 11, 14); }); }
        x.fillStyle = g ? "#5B3A6B" : BG[(z.d + Math.floor(z.d / 5)) % 2 ? 1 : 0]; x.beginPath(); if (x.roundRect) x.roundRect(290, 170, 500, 500, 40); else x.rect(290, 170, 500, 500); x.fill(); x.drawImage(im, 325, 205, 430, 430);
        T(me.b[0] + "年" + me.b[1] + "月" + me.b[2] + "日生まれ", 742, "700 30px " + go, "#6f6662"); T(zname(z), 836, "76px " + ja, "#17233F"); T(CN[me.k][0] + " " + zdate(z), 892, "700 28px " + go, "#B5482E");
        if (!g) { T("花  " + D.days[z.d][3], 958, "700 34px " + go, "#17233F"); T(D.days[z.d][5], 1010, "700 27px " + go, "#4a423e"); }
        if (me.av) { x.direction = "rtl"; T(me.av, 1120, '84px "Noto Sans Avestan",serif', "#1B7F86"); x.direction = "ltr"; T(me.nm, 1172, "700 26px " + go, "#6f6662"); }
        T("Myon ゾロアスター教図鑑   spirit.u-aim.com/apps/zoroaster", 1216, "700 22px " + go, "#8a7f79");
        c.toBlob(function (bl) { var u = URL.createObjectURL(bl), a = document.createElement("a"); a.href = u; a.download = "zoroaster-day.png"; a.click(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); b.disabled = false; }, "image/png");
      });
    };
    im.onerror = function () { b.disabled = false; $("#zrBm").textContent = "画像をつくれませんでした。"; };
    var sg = (g ? A.icon("song") : A.flower(z.d)).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="860" height="860" '); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(sg);
  };
  $("#zrSh").onclick = function () { if (!me) return; var z = me.z[me.k], b = this, u = location.origin + location.pathname + (z.m < 0 ? "" : "#roj-" + (z.d + 1)), t = "わたしの生まれた日は「" + zname(z) + "」" + (z.m < 0 ? "" : "、花は" + D.days[z.d][3]) + "。ゾロアスター教の暦で、日の名をしらべました。"; if (navigator.share) navigator.share({ text: t, url: u }).catch(function () { }); else if (navigator.clipboard) navigator.clipboard.writeText(t + " " + u).then(function () { b.textContent = "コピーしました"; setTimeout(function () { b.textContent = "リンクを送る"; }, 1800); }); };

  /* ---------- 七つの創造 ---------- */
  $("#zrSv").innerHTML = D.seven.map(function (x, i) { return '<button type="button" data-i="' + i + '" style="--b:' + ["#5D7396", "#1B7F86", "#8A5A2B", "#3F7A4D", "#C98A24", "#28407C", "#B5482E"][i] + '">' + A.icon(x[0]) + "<span>" + x[1].replace("(金属)", "") + "</span></button>"; }).join("");
  function seven(i) { var x = D.seven[i]; mark($$("#zrSv button"), i); $("#zrSd").innerHTML = '<div class="sdi" style="--b:' + $$("#zrSv button")[i].style.getPropertyValue("--b") + '">' + A.icon(x[0]) + '</div><div><p class="tdm">' + (i + 1) + "番めにつくられたもの</p><h3>" + x[1] + "</h3><p>" + x[6] + '</p><dl class="dl"><dt>守り手</dt><dd>' + x[2] + "<small>「" + x[3] + "」という意味</small></dd><dt>祭りの場では</dt><dd>" + x[4] + "</dd><dt>祝う日</dt><dd>" + x[5] + "</dd></dl></div>"; }
  on("#zrSv", seven); seven(6);
  $("#zrAg").innerHTML = D.ages.map(function (x, i) { return '<li style="--b:' + ["#28407C", "#1B7F86", "#5B3A6B", "#C98A24"][i] + '"><div class="agi">' + A.icon(x[3]) + "</div><small>" + x[1] + "</small><b>" + x[0] + "</b><p>" + x[2] + "</p></li>"; }).join("");

  /* ---------- ヤスナ44章 ---------- */
  (function () {
    var p = A.p, c = A.c, s = "", i, st = ""; for (i = 0; i < 80; i++) st += c((i * 556.2) % 900, 14 + (i * i * 5.7) % 240, .9 + (i * 7 % 5) * .42, "#FBEFD2");
    var ph = [-1, -.5, 0, .5, 1].map(function (k, j) { var x = 560 + j * 58, r = 17; return c(x, 78 + Math.abs(j - 2) * 9, r, "#2A3560") + (j === 2 ? c(x, 78, r, "#FFF3C9") : '<path d="M' + x + " " + (78 + Math.abs(j - 2) * 9 - r) + "a" + r + " " + r + " 0 0 " + (j < 2 ? 1 : 0) + " 0 " + 2 * r + "a" + (j % 4 ? r * .02 : r * .6) + " " + r + " 0 0 " + (j < 2 ? 0 : 1) + " 0 " + -2 * r + 'Z" fill="#FFF3C9"/>'); }).join("");
    function cy(x, y, k) { return '<g transform="translate(' + x + " " + y + ") scale(" + k + ')">' + p("M0 0V-14", "", "#6b4a30", 5) + p("M0-120C16-88 22-58 18-32 14-10-14-10-18-32-22-58-16-88 0-120Z", "#2F6E4B") + p("M0-104V-20M0-80L-7-90M0-60L9-72M0-42L-9-54", "", "#5FA070", 2) + "</g>"; }
    $("#zrG").innerHTML = '<svg viewBox="0 0 900 440" preserveAspectRatio="xMidYMax slice" role="img" aria-label="問いをたずねるたびに、世界がえがかれていく絵"><defs><linearGradient id="gz" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F6C46A"/><stop offset=".34" stop-color="#E57E54" stop-opacity=".75"/><stop offset=".62" stop-color="#3B3C7C" stop-opacity=".15"/><stop offset="1" stop-color="#0C1126" stop-opacity="0"/></linearGradient></defs><rect width="900" height="440" fill="#0E1430"/>' +
      '<g class="q" data-q="5"><rect width="900" height="440" fill="url(#gz)"/></g>' +
      '<g class="q" data-q="0">' + st + '<path d="M40 330A430 300 0 0 1 860 330" fill="none" stroke="#F2C14E" stroke-width="2" stroke-dasharray="3 9" stroke-linecap="round"/>' + A.rot(12, function () { return p("M196 82L200 98H192Z", "#F2C14E"); }, 196, 122) + c(196, 122, 22, "#F2C14E") + "</g>" +
      '<g class="q" data-q="1">' + ph + "</g>" +
      '<g class="q" data-q="4">' + p("M300 176C304 158 330 154 340 166 350 146 388 148 392 168 412 166 418 188 402 192H312C300 192 294 184 300 176Z", "#E9EEF7") + p("M640 206C644 190 668 188 676 198 686 182 718 184 722 202 738 202 742 218 730 222H650C640 222 634 214 640 206Z", "#C8D4E8") + p("M402 184C440 172 456 178 480 168M402 190C440 184 460 190 486 182", "", "#F2C14E", 2.4) + [[500, 164, "#C9A777"], [488, 176, "#FBEFD2"]].map(function (a) { return '<g transform="translate(' + a[0] + " " + a[1] + ') scale(1.15)">' + p("M38 22L50 27 57 21M33 24L44 33 53 33M12 22L4 31-6 31M18 24L10 35 1 39", "", "#17233F", 7) + p("M7 16C-3 10-8 16-15 11", "", "#17233F", 8) + p("M6 20C6 11 16 9 26 10 34 11 40 7 46-1L52-8 53-2 61 5 57 10 50 8C49 16 44 22 38 24L20 26C10 27 6 25 6 20Z", a[2], "#17233F", 2.4) + p("M38 22L50 27 57 21M33 24L44 33 53 33M12 22L4 31-6 31M18 24L10 35 1 39", "", a[2], 3.6) + p("M7 16C-3 10-8 16-15 11", "", a[2], 4) + p("M46-2C40 4 36 8 29 9", "", "#B5482E", 3) + "</g>"; }).join("") + "</g>" +
      '<g class="q" data-q="2">' + p("M0 330C120 290 220 312 330 322 450 296 600 286 720 316 800 300 860 306 900 318V440H0Z", "#7A5A3A") + p("M0 366C160 336 330 362 480 354 640 340 780 366 900 352V440H0Z", "#5E4530") + p("M560 312L640 222 700 280 748 232 830 316Z", "#4A3A52") + p("M640 222L620 246 640 252 656 240ZM748 232L734 248 752 254 764 248Z", "#FBEFD2") + "</g>" +
      '<g class="q" data-q="3">' + p("M700 312C640 336 700 352 620 372 540 392 600 414 520 440H660C690 410 640 396 700 376 760 356 720 334 716 312Z", "#3F9BC0") + p("M668 340C660 346 676 352 660 360M620 396C612 402 628 408 612 416", "", "#CBE8F2", 2.6) + cy(90, 352, 1.05) + cy(136, 362, .8) + cy(440, 366, .86) + cy(800, 366, 1.1) + cy(850, 374, .8) + [[230, 392], [286, 410], [360, 400], [470, 410], [760, 410]].map(function (a) { return p("M" + a[0] + " " + a[1] + "v-18", "", "#5FA070", 3) + A.g("translate(" + a[0] + " " + (a[1] - 22) + ")", A.rot(5, function () { return A.e(0, -6, 3.6, 6, "#F2A7BE"); }, 0, 0) + c(0, 0, 2.6, "#F2C14E")); }).join("") + "</g>" +
      '<g class="q" data-q="6">' + p("M250 372V326L296 298 342 326V372Z", "#E8D6AE") + p("M242 330L296 294 350 330", "", "#B5482E", 7) + p("M284 372V348C284 336 308 336 308 348V372Z", "#17233F") + p("M258 336H276V352H258ZM316 336H334V352H316Z", "#F6C46A") + p("M350 300H360L350 312H360M368 280H382L368 296H382", "", "#FBEFD2", 3) + "</g>" +
      '<g class="q" data-q="7">' + '<g transform="translate(170 334) scale(1.25)">' + c(0, 0, 8, "#FBEFD2") + p("M-12 52C-12 24-8 12 0 12S12 24 12 52Z", "#1B7F86") + p("M-8-3C-7-12 7-12 8-3Z", "#FFFFFF") + p("M10 24L24 34", "", "#1B7F86", 5) + c(30, 22, 6, "#FBEFD2") + p("M22 52C22 36 25 29 30 29S38 36 38 52Z", "#D8482B") + "</g></g></svg>";
    $("#zrQ").innerHTML = D.asks.map(function (a, i) { return '<button type="button" data-i="' + i + '"><i>' + (i + 1) + "</i><span>" + a[0] + "<small>" + a[1] + "</small></span></button>"; }).join("");
    var got = {}, B = $$("#zrQ button"); function up() { var n = Object.keys(got).length; $("#zrQe").innerHTML = n < 8 ? "問いは、あと" + (8 - n) + "つ。" : "<b>世界が、えがかれました。</b>詩のなかに、答えのことばはありません。けれど、たずねるたびに、相手の名を呼んでいます。「これを、あなたにたずねます。まことを語ってください、主よ」。"; $("#zrQa").textContent = n < 8 ? "ぜんぶ、たずねる" : "もういちど、はじめから"; }
    function ask(i) { got[i] = 1; B[i].classList.add("on"); $$('#zrG .q[data-q="' + i + '"]').forEach(function (e) { e.classList.add("on"); }); up(); }
    on("#zrQ", ask); up();
    $("#zrQa").onclick = function () { if (Object.keys(got).length > 7) { got = {}; B.concat($$("#zrG .q")).forEach(function (b) { b.classList.remove("on"); }); up(); return; } [5, 0, 1, 2, 4, 3, 6, 7].filter(function (i) { return !got[i]; }).forEach(function (i, k) { setTimeout(function () { ask(i); }, RM ? 0 : k * 480); }); };
    ask(0);
  })();

  /* ---------- チンワトの橋 ---------- */
  (function () {
    var p = A.p, c = A.c, e = A.e, i;
    function soul(x, y, k) { return '<g transform="translate(' + x + " " + y + ") scale(" + (k || 1) + ')">' + c(0, -44, 11, "#FFF6DC") + p("M-17 14C-18-16-10-30 0-30S18-16 17 14C10 8 6 16 0 12-6 16-10 8-17 14Z", "#FFF6DC") + "</g>"; }
    function maid(x, y) { return '<g transform="translate(' + x + " " + y + ')">' + c(0, -64, 34, "#F2C14E").replace("/>", ' opacity=".25"/>') + p("M-12-62C-14-82 14-82 12-62 14-48 12-40 10-36H-10C-12-40-14-48-12-62Z", "#3B2A22") + c(0, -60, 10, "#F9DDC4") + p("M-22 12C-20-22-12-46 0-46S20-22 22 12Z", "#D8482B") + p("M-16-6H16", "", "#F2C14E", 3) + p("M-10-68H10", "", "#F2C14E", 4) + p("M12-34L28-20", "", "#F9DDC4", 5) + A.g("translate(32 -26)", A.rot(5, function () { return e(0, -5, 3, 5, "#FFFFFF"); }, 0, 0) + c(0, 0, 2.4, "#F2C14E")) + "</g>"; }
    function god(x, y, col, top) { return '<g transform="translate(' + x + " " + y + ')">' + (top || "") + c(0, -58, 10, "#F9DDC4") + p("M-9-54C-8-42 8-42 9-54 5-50-5-50-9-54Z", "#3B2A22") + p("M-20 14C-18-24-10-46 0-46S18-24 20 14Z", col) + p("M-11-64V-72L-5-67 0-75 5-67 11-72V-64Z", "#F2C14E") + "</g>"; }
    var dog = function (x) { return '<svg x="' + x + '" y="200" width="44" height="44" viewBox="0 0 64 64">' + A.icons.dog + "</svg>"; };
    $("#zrB").innerHTML = '<svg viewBox="0 0 900 420" preserveAspectRatio="xMidYMid slice" role="img" aria-label="チンワトの橋の絵"><defs><linearGradient id="bz" x1="0" x2="1"><stop offset="0" stop-color="#10163A"/><stop offset=".55" stop-color="#3A3472"/><stop offset="1" stop-color="#F0A85A"/></linearGradient><radialGradient id="bl"><stop offset="0" stop-color="#FFF3C4"/><stop offset="1" stop-color="#FFD27A" stop-opacity="0"/></radialGradient></defs><rect width="900" height="420" fill="#10163A"/><rect class="bs dn" width="900" height="420" fill="url(#bz)"/><g fill="#FBEFD2">' + (function () { var s = ""; for (i = 0; i < 60; i++) s += c((i * 556.2) % 900, 10 + (i * i * 7.3) % 200, .8 + i % 4 * .4, "#FBEFD2"); return s; })() + "</g>" +
      '<circle class="bs lt" cx="830" cy="150" r="230" fill="url(#bl)"/>' +
      /* 1 */ '<g class="bs s0">' + [0, 1, 2].map(function (k) { return c(560 + k * 60, 90 - k * 12, 20, "#FFF3C9") + c(552 + k * 60 + k * 4, 86 - k * 12, 17, "#10163A"); }).join("") + p("M0 330H900V420H0Z", "#2A2350") + p("M250 330V300H520V330", "#8A5A2B") + p("M262 300C262 276 300 276 330 280L508 288V304H262Z", "#FBEFD2") + e(290, 282, 22, 13, "#D9C49A") + '<g class="fl">' + soul(206, 306, 1.15) + "</g>" + [[238, 226], [262, 200], [240, 172]].map(function (a) { return p("M" + a[0] + " " + a[1] + "v-18l10-4v16", "", "#F2C14E", 2.6) + e(a[0] - 3, a[1], 4, 3, "#F2C14E"); }).join("") + A.vase(640, 288, .44) + A.flame(640, 284, .5) + "</g>" +
      /* 2 */ '<g class="bs s1">' + p("M0 340C200 312 420 330 620 318 740 312 840 320 900 312V420H0Z", "#3E5B4A") + p("M880 176C760 150 720 210 610 190 540 178 500 200 440 192M890 230C800 214 740 254 650 240 590 230 560 244 510 238", "", "#FFE6B8", 3).replace("/>", ' opacity=".7"/>') + [[700, 176], [590, 216], [500, 180], [780, 224], [430, 222]].map(function (a) { return A.g("translate(" + a[0] + " " + a[1] + ")", A.rot(5, function () { return e(0, -5, 3.4, 5.4, "#FBDCE5"); }, 0, 0) + c(0, 0, 2.4, "#F2C14E")); }).join("") + soul(300, 318, 1.3) + '<g class="fl">' + maid(480, 322) + "</g></g>" +
      /* 山と橋 */ '<g class="bs mt">' + p("M0 420V268H250L300 300 330 420ZM900 420V268H650L604 300 570 420Z", "#4A3A52") + p("M0 268H252L270 280H0ZM900 268H648L630 280H900Z", "#6E8F5E") + p("M300 420C340 392 380 410 420 396S520 404 560 392 590 408 604 420Z", "#D8482B") + p("M330 410C370 396 400 412 440 402S540 408 570 402", "", "#F2C14E", 3) + "</g>" +
      '<g class="bs br"><path id="zrBr" d="M244 268C380 238 520 238 656 268" fill="none" stroke="#17233F" stroke-width="34" stroke-linecap="round"/><path id="zrBt" d="M244 268C380 238 520 238 656 268" fill="none" stroke="#FBEFD2" stroke-width="26" stroke-linecap="round"/></g>' +
      /* 3 */ '<g class="bs s2">' + soul(70, 252, 1.05) + god(140, 254, "#C98A24", A.rot(10, function () { return p("M0-96L4-80H-4Z", "#F2C14E"); }, 0, -62)) + god(192, 254, "#1B7F86") + god(244, 254, "#7A5BA6") + dog(312) + "</g>" +
      /* 4 */ '<g class="bs s3">' + p("M0 344H900V420H0Z", "#2A2350") + p("M330 314H570V344H330Z", "#4A3A72") + p("M330 314H570", "", "#F2C14E", 4) + god(408, 312, "#7A5BA6") + p("M420 262L448 250", "", "#7A5BA6", 9) + c(449, 249, 5, "#F9DDC4") + p("M450 314V176M318 176H582", "", "#F2C14E", 6) + c(450, 172, 9, "#F2C14E") + '<g class="fl">' + p("M318 176L276 250H360ZM582 176L540 250H624Z", "", "#F2C14E", 2.5) + p("M270 250H366C362 284 274 284 270 250ZM534 250H630C626 284 538 284 534 250Z", "#F2C14E", "#17233F", 2.5) + ["#FFFFFF", "#FBDCE5", "#D8EBC4"].map(function (f, k) { return c(294 + k * 24, 238, 12, f, "#17233F", 2); }).join("") + c(582, 240, 9, "#3A3157", "#17233F", 2) + "</g>" + soul(150, 330, 1.2) + "</g>" +
      /* 5 */ '<g class="bs s4"><g id="zrWk">' + soul(0, 0, 1) + "</g></g>" +
      /* 6 */ '<g class="bs s5">' + p("M150 372H290V420H150ZM310 312H450V420H310ZM470 252H610V420H470ZM630 192H900V420H630Z", "#5A4A7E") + p("M150 372H290V384H150ZM310 312H450V324H310ZM470 252H610V264H470ZM630 192H900V204H630Z", "#F2C14E") + p("M220 330L225 344 240 344 228 353 232 367 220 358 208 367 212 353 200 344 215 344Z", "#FFF3C9") + c(380, 280, 20, "#FFF3C9") + c(372, 274, 17, "#6A5088") + A.rot(10, function () { return p("M540 186L545 200H535Z", "#F2C14E"); }, 540, 218) + c(540, 218, 15, "#F2C14E") + '<g class="fl">' + soul(700, 176, 1.15) + maid(756, 180) + "</g>" + '<text x="220" y="404">よい思い</text><text x="380" y="344">よいことば</text><text x="540" y="284">よい行い</text><text x="770" y="236">はじめのない光</text>' + "</g></svg>";
    var B, cur = 0, good = 1, sv = $("#zrB svg");
    $("#zrBs").innerHTML = D.steps.map(function (s, i) { return '<button type="button" data-i="' + i + '"><i>' + (i + 1) + "</i>" + s[0] + "</button>"; }).join(""); B = $$("#zrBs button");
    function fit() { var n = window.matchMedia && matchMedia("(max-width:760px)").matches; sv.setAttribute("viewBox", (n ? [150, 230, 14, 90, 170, 340][cur] : 0) + " 0 " + (n ? 560 : 900) + " 420"); $("#zrB .s5").setAttribute("transform", n ? "translate(270 126) scale(.7)" : ""); }
    addEventListener("resize", fit);
    function wid() { $("#zrBr").setAttribute("stroke-width", cur === 4 && !good ? 5 : 34); $("#zrBt").setAttribute("stroke-width", cur === 4 && !good ? 1.6 : 26); $("#zrWk").style.transform = good ? "translate(470px,238px)" : "translate(372px,262px) rotate(-24deg)"; mark($$("#zrBg button"), good ? 0 : 1); }
    function go(i) { cur = i; mark(B, i); sv.setAttribute("class", "st" + i); fit(); var s = D.steps[i]; $("#zrBx").innerHTML = "<h3>" + s[0] + "</h3><p>" + s[1] + '</p><p class="srcs">' + s[2] + "</p>"; $("#zrBg").hidden = i !== 4; if (i === 4) good = 1; wid(); $("#zrBn").textContent = i < 5 ? "つぎへ" : "はじめから"; var b = B[i], w = $("#zrBs"); if (w.scrollWidth > w.clientWidth) w.scrollTo({ left: b.offsetLeft - 40, behavior: RM ? "auto" : "smooth" }); }
    on("#zrBs", go); on("#zrBg", function (i) { good = i ? 0 : 1; wid(); }); $("#zrBn").onclick = function () { go((cur + 1) % 6); }; go(0);
  })();

  /* ---------- 火の旅 ---------- */
  (function () {
    var X = function (l) { return (l - 72.35) * 340; }, Y = function (l) { return (21.42 - l) * 300; }, P = D.trip.map(function (t) { return [X(t[3]), Y(t[4])]; }), s = "", i, lb = [[-12, 5, "end"], [14, 14, "start"], [-4, -20, "middle"], [15, 5, "start"], [15, 1, "start"], [15, -2, "start"], [-14, 6, "end"]];
    for (i = 1; i < P.length; i++) s += '<path class="ln" data-l="' + i + '" d="M' + P[i - 1].join(" ") + "Q" + ((P[i - 1][0] + P[i][0]) / 2 + (P[i][1] - P[i - 1][1]) * .18) + " " + ((P[i - 1][1] + P[i][1]) / 2 - (P[i][0] - P[i - 1][0]) * .18) + " " + P[i].join(" ") + '"/>';
    $("#zrM").innerHTML = '<svg viewBox="0 0 420 480" role="img" aria-label="インド西海岸の地図。火がうつった七つの場所"><rect width="420" height="480" fill="#BFE0E4"/>' + A.p("M92 0C96 30 100 62 104 96 122 122 146 142 153 166 164 190 174 216 176 240 174 262 170 280 166 300 156 324 138 346 132 366 126 396 122 430 122 480H420V0Z", "#F2E3BE", "#17233F", 2.5) + A.p("M104 74C150 66 176 40 240 44 300 46 330 20 420 24M150 160C200 148 240 176 300 160S390 172 420 160", "", "#8CC4D0", 4) + A.p("M330 330L352 296 372 326 392 300 416 336ZM300 260L318 232 338 258Z", "#D9C08A") + '<text x="44" y="250" class="sea">アラビア海</text>' + s + P.map(function (p, i) { return '<g class="pt" data-i="' + i + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="18" fill="transparent"/><circle class="dt" cx="' + p[0] + '" cy="' + p[1] + '" r="7"/><text x="' + (p[0] + lb[i][0]) + '" y="' + (p[1] + lb[i][1]) + '" text-anchor="' + lb[i][2] + '">' + D.trip[i][0] + "</text></g>"; }).join("") + '<g id="zrMf">' + A.flame(0, -4, .42) + "</g></svg>";
    $("#zrTl").innerHTML = D.trip.map(function (t, i) { return '<li><button type="button" data-i="' + i + '"><i>' + (i + 1) + "</i><b>" + t[0] + "</b><small>" + t[1] + "</small></button><p>" + t[2] + "</p></li>"; }).join("");
    function go(i) { $$("#zrTl li").forEach(function (l, k) { l.classList.toggle("on", k === i); l.firstChild.setAttribute("aria-expanded", k === i); }); $$("#zrM .pt").forEach(function (l, k) { l.classList.toggle("on", k === i); }); $$("#zrM .ln").forEach(function (l, k) { l.classList.toggle("on", k < i); }); $("#zrMf").style.transform = "translate(" + P[i][0] + "px," + P[i][1] + "px)"; }
    on("#zrTl", go); on("#zrM", go); go(6);
  })();

  /* ---------- 翼のしるし ---------- */
  (function () {
    var p = A.p, k = "#17233F", y = "#E7B84A", b = "#3F9BA0", w = "#FBEFD2", Q = function (x) { return -2 - 30 * Math.sin(x / 262 * 1.9) + x * .05; }, row = function (n, x0, x1, top, len, col) { var s = "", i, w = (x1 - x0) / n; for (i = 0; i < n; i++) { var xa = x0 + i * w, xb = xa + w - 1.2, ya = Q(xa) + top, yb = Q(xb) + top, l = len * (1 - .28 * i / n); s += p("M" + xa.toFixed(1) + " " + ya.toFixed(1) + "L" + xb.toFixed(1) + " " + yb.toFixed(1) + "V" + (yb + l).toFixed(1) + "Q" + ((xa + xb) / 2).toFixed(1) + " " + (yb + l + 9).toFixed(1) + " " + xa.toFixed(1) + " " + (ya + l).toFixed(1) + "Z", col, k, 1.5); } return s; };
    function band() { var u = "", l = "", x; for (x = 16; x <= 262; x += 6) { u += (u ? "L" : "M") + x + " " + (Q(x) - 9).toFixed(1); l = "L" + x + " " + (Q(x) + 5).toFixed(1) + l; } return p(u + "Q276 " + (Q(262) - 2).toFixed(1) + " 262 " + (Q(262) + 5).toFixed(1) + l + "Z", "#B5482E", k, 2.2); }
    function wing(sx) { return '<g transform="translate(300 176) scale(' + sx + ' 1)">' + row(17, 18, 262, 38, 34, y) + row(15, 18, 252, 20, 30, b) + row(13, 18, 240, 3, 28, w) + band() + "</g>"; }
    $("#zrW").innerHTML = '<svg viewBox="0 0 600 330" role="group" aria-label="翼のしるし。部分を押すと、意味が出ます"><g class="wp" data-i="6">' + p("M276 212C250 236 236 252 226 282 218 296 204 292 208 282M324 212C350 236 364 252 374 282 382 296 396 292 392 282", "", k, 9) + p("M276 212C250 236 236 252 226 282 218 296 204 292 208 282M324 212C350 236 364 252 374 282 382 296 396 292 392 282", "", "#B5482E", 5) + '</g><g class="wp" data-i="3">' + wing(1) + wing(-1) + '</g><g class="wp" data-i="5">' + [[0, 216, 34, y], [0, 242, 44, b], [0, 270, 54, y]].map(function (a) { var s = "", i; for (i = 0; i < 6; i++) s += p("M" + (300 - a[2] + i * a[2] / 3) + " " + a[1] + "h" + (a[2] / 3 - 1.6) + "v26q-" + (a[2] / 6 - 1) + " 8-" + (a[2] / 3 - 1.6) + " 0Z", a[3], k, 1.5); return s; }).join("") + '</g><g class="wp" data-i="4">' + A.c(300, 186, 34, "#B5482E", k, 3) + A.c(300, 186, 22, w, k, 2.5) + '</g><g class="wp" data-i="1">' + p("M322 116C338 108 350 100 362 84", "", k, 15) + p("M322 116C338 108 350 100 362 84", "", "#28407C", 10) + p("M356 86L360 64 366 62 367 74 374 68 376 72 368 90Z", "#E9BF96", k, 2) + '</g><g class="wp" data-i="0">' + p("M268 170C266 128 278 104 300 104S334 128 332 170Z", "#28407C", k, 2.5) + p("M280 126C292 138 308 138 320 126M276 146C292 158 308 158 324 146", "", y, 3) + A.c(300, 76, 22, "#E9BF96", k, 2.5) + p("M280 80C280 112 290 124 300 124S320 112 320 80C314 92 306 92 300 90 294 92 286 92 280 80Z", "#3B2A22", k, 2) + p("M286 88L290 92M314 88L310 92M294 100H306M295 108H305", "", "#8C6A4C", 2) + p("M278 66V40H322V66Z", y, k, 2.5) + p("M278 58H322M289 40V56M300 40V56M311 40V56", "", k, 2) + A.c(292, 76, 2, k) + A.c(308, 76, 2, k) + '</g><g class="wp" data-i="2">' + p("M278 122C262 124 250 128 240 134", "", k, 15) + p("M278 122C262 124 250 128 240 134", "", "#28407C", 10) + A.c(222, 128, 17, "none", k, 9) + A.c(222, 128, 17, "none", y, 5) + p("M238 128C230 124 228 132 234 138L244 138Z", "#E9BF96", k, 2) + "</g></svg>";
    var ps = $$("#zrW .wp"); $("#zrWl").innerHTML = D.wing.map(function (x, i) { return '<button type="button" data-i="' + i + '">' + x[0] + "</button>"; }).join("");
    function go(i) { mark($$("#zrWl button"), i); ps.forEach(function (e) { e.classList.toggle("on", +e.dataset.i === i); }); $("#zrW svg").classList.add("sel"); var x = D.wing[i]; $("#zrWx").innerHTML = "<h3>" + x[0] + '</h3><div class="v v3"><b>いま広く語られる意味</b><p>' + x[1] + '</p></div><div class="v v2"><b>研究の見かた</b><p>' + x[2] + "</p></div>"; }
    on("#zrWl", go); on("#zrW", go); go(3);
  })();

  /* ---------- 図鑑 ---------- */
  (function () {
    var cat = "", q = "", col = { god: 1, man: 4, way: 0, life: 2, book: 3, land: 0 };
    $("#zrCc").innerHTML = '<button type="button" class="chip on" data-k="">すべて</button>' + K.cats.map(function (c) { return '<button type="button" class="chip" data-k="' + c[0] + '">' + c[1] + "</button>"; }).join("");
    $("#zrCg").innerHTML = K.cards.map(function (c, i) { return '<button type="button" class="cd" data-i="' + i + '"><span class="ci" style="--b:' + BG[(col[c[2]] + (c[2] === "land" ? i % 3 : 0)) % 5] + '">' + A.icon(c[1]) + "</span><span><b>" + c[3] + "</b><small>" + c[5] + "</small></span></button>"; }).join("");
    var B = $$("#zrCg .cd"), fold = 1;
    function up() { var n = 0; B.forEach(function (b, i) { var c = K.cards[i], ok = (!cat || c[2] === cat) && (!q || c.join(" ").toLowerCase().indexOf(q) >= 0); b.hidden = !ok || (fold && !cat && !q && n >= 16); if (ok) n++; }); $("#zrCn2").textContent = n + "枚"; $("#zrCm").hidden = !(fold && !cat && !q); $("#zrC0").hidden = n > 0; }
    window.addEventListener("load", function () { });
    $("#zrCc").addEventListener("click", function (e) { var b = e.target.closest("[data-k]"); if (!b) return; cat = b.dataset.k; $$("#zrCc .chip").forEach(function (x) { x.classList.toggle("on", x === b); }); up(); });
    $("#zrCq").addEventListener("input", function () { q = this.value.trim().toLowerCase(); up(); }); $("#zrCm").onclick = function () { fold = 0; up(); };
    on("#zrCg", function (i) { cardDlg(i); }); up();
  })();
  function cardDlg(i) { var c = K.cards[i], n = K.cards.length, ct = K.cats.filter(function (x) { return x[0] === c[2]; })[0][1], pv = (i + n - 1) % n, nx = (i + 1) % n; open('<div class="dd"><span class="ci big" style="--b:' + $$("#zrCg .cd")[i].firstChild.style.getPropertyValue("--b") + '">' + A.icon(c[1]) + '</span><div><p class="ddn">' + ct + "</p><h2>" + c[3] + "</h2>" + (c[4] ? '<p class="ddo">' + c[4] + "</p>" : "") + '</div></div><p class="ddl">' + c[5] + "</p>" + voices(c[6], c[7], c[8]) + '<div class="pn"><button type="button" data-c="' + pv + '">← ' + K.cards[pv][3] + '</button><button type="button" data-c="' + nx + '">' + K.cards[nx][3] + " →</button></div>"); }

  /* ---------- いつの人 ---------- */
  (function () {
    var a = -1800, b = -400, pc = function (y) { return ((y - a) / (b - a) * 100).toFixed(2); };
    $("#zrWn").innerHTML = '<div class="wax">' + [-1600, -1200, -800, -400].map(function (y) { return '<i style="left:' + pc(y) + '%"><span>前' + -y + "年</span></i>"; }).join("") + '<u style="left:' + pc(-520) + '%"><span>ダレイオス1世</span></u></div>' + D.when.map(function (w) { var old = w[1] < -5000; return '<div class="wr2 ' + w[5] + '"><div class="wb"><span class="' + (old ? "far" : "") + '" style="' + (old ? "left:0;width:7%" : "left:" + pc(w[1]) + "%;width:" + (pc(w[2]) - pc(w[1])) + "%") + '"></span></div><p><b>' + w[0] + "</b><small>" + w[3] + (old ? "(紀元前6400年ごろ。図のはるか左)" : "") + "</small>" + w[4] + "</p></div>"; }).join("");
    var m = 61000; $("#zrPo").innerHTML = D.pop.map(function (x) { return "<li><span>" + x[0] + (x[2] ? "<small>" + x[2] + "</small>" : "") + '</span><i><u style="width:' + Math.max(.6, x[1] / m * 100) + '%"></u></i><b>' + x[1].toLocaleString("en") + "</b></li>"; }).join("");
    $("#zrTk").innerHTML = D.talk.map(function (t, i) { return '<article><h3><span class="ci" style="--b:' + BG[i % 4] + '">' + A.icon(t[1]) + "</span>" + t[0] + "</h3><dl>" + t[2].map(function (x) { return "<dt>" + x[0] + "</dt><dd>" + x[1] + "</dd>"; }).join("") + "</dl></article>"; }).join("");
    $("#zrF").innerHTML = D.facts.map(function (f, i) { var g = "", k; for (k = 0; k < 4; k++) g += '<svg viewBox="-44 -112 88 116" class="' + (k < f[1] ? "y" : "") + '" aria-hidden="true">' + A.flame(0, 0, 1) + "</svg>"; return '<details' + (i === 5 ? " open" : "") + '><summary><span class="gq">' + f[0] + '</span><span class="gg" role="img" aria-label="たしかさ、4つのうち' + f[1] + '">' + g + '</span><span class="gj">' + f[2] + "</span></summary><div>" + voices(f[3], f[4], f[5], "書かれたもの・記録") + "</div></details>"; }).join("");
    $("#zrY").innerHTML = D.years.map(function (y) { return '<li class="y' + y[2] + '"><b>' + y[0] + "</b><p>" + y[1] + "</p></li>"; }).join("");
  })();
  function hash() { var m = /^#roj-(\d+)$/.exec(location.hash), c = /^#card-(\w+)$/.exec(location.hash); if (m && m[1] > 0 && m[1] < 31) dayDlg(m[1] - 1); if (c) K.cards.forEach(function (x, i) { if (x[0] === c[1]) cardDlg(i); }); }
  addEventListener("hashchange", hash); hash();
})();
