(function () {
  var $ = function (s) { return document.querySelector(s); }, D = document.documentElement;
  D.style.display = "none"; setTimeout(function () { D.style.display = ""; dispatchEvent(new Event("resize")); }, 3500);
  function to(s) { $(s).scrollIntoView({ behavior: "instant" }); }
  function ck(s) { $(s).dispatchEvent(new MouseEvent("click", { bubbles: true })); }
  var K = {
    a: function () { scrollTo({ top: 0, behavior: "instant" }); },
    1: function () { $("#yy").value = 1965; $("#mm").value = 10; $("#dd").value = 10; $("#form button").click(); },
    2: function () { to("#res"); }, 3: function () { to("#zukan"); }, 4: function () { to("#ai"); },
    5: function () { [["母", 1960, 3, 2], ["父", 1958, 8, 21], ["さくら", 1988, 12, 1]].forEach(function (b) { $("#pn").value = b[0]; $("#py").value = b[1]; $("#pm").value = b[2]; $("#pd").value = b[3]; $("#pform button").click(); }); },
    6: function () { to("#koyomi"); }, 7: function () { to("#sky"); }, 8: function () { to("#yomu"); }, 9: function () { to("#kiku"); }, 0: function () { to("#how"); },
    q: function () { to("#rekishi"); }, w: function () { ck('.zc[data-i="18"]'); }, e: function () { $("#dlg").close(); }, r: function () { $("#dlg").scrollTop = 700; $("#dlg").querySelectorAll("*").forEach(function (x) { x.scrollTop = 700; }); },
    p: function () { var o = URL.createObjectURL; URL.createObjectURL = function (b) { var u = o.call(URL, b), i = new Image(); i.src = u; i.style.cssText = 'position:fixed;left:0;top:0;height:100vh;z-index:9999'; document.body.appendChild(i); URL.createObjectURL = o; return o.call(URL, b); }; HTMLAnchorElement.prototype.click = function () {}; [].slice.call(document.querySelectorAll('#res button')).filter(function (b) { return /画像/.test(b.textContent); })[0].click(); },
    n: function () { scrollBy({ top: innerHeight - 120, behavior: "instant" }); }
  };
  addEventListener("keydown", function (e) { if (K[e.key]) { e.preventDefault(); e.stopPropagation(); K[e.key](); } }, true);
})();
