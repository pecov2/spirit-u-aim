(function () {
  var $ = function (s) { return document.querySelector(s); }, D = document.documentElement;
  document.body.setAttribute("aria-hidden","true"); D.style.display = "none"; setTimeout(function () { D.style.display = ""; dispatchEvent(new Event("resize")); }, 3200);
  function to(s, o) { var e = $(s); scrollTo({ top: e.getBoundingClientRect().top + scrollY - (o || 10), behavior: "instant" }); }
  function ck(s) { $(s).dispatchEvent(new MouseEvent("click", { bubbles: true })); }
  function set(f, y, m, d, t) { $(f + " .fy").value = y; $(f + " .fm").value = m; $(f + " .fd").value = d; $(f + " .ft").value = t || ""; }
  var K = {
    a: function () { scrollTo({ top: 0, behavior: "instant" }); }, 1: function () { set("#bf", 1990, 4, 3, "14:20"); $("#form button").click(); },
    2: function () { to("#res"); }, 3: function () { to("#wh", 60); }, 4: function () { to("#what"); }, 5: function () { to("#sora"); }, 6: function () { to("#seiza12"); }, 7: function () { $("#pform .fn").value = "さくら"; set("#pf", 1988, 10, 21); $("#pform button").click(); }, 8: function () { to("#ai"); }, 9: function () { to("#shikumi"); }, m: function () { to("#mix", 160); }, l: function () { to(".lb", 80); }, c: function () { to("#res .g3", 260); }, 0: function () { to("#zure"); },
    q: function () { to("#rekishi"); }, w: function () { ck('.sg[data-s="9"]'); }, e: function () { $("#dlg").close(); }, r: function () { $("#dlgB").scrollTop = 500; }, t: function () { set("#bf", 1965, 3, 21); $("#form button").click(); }, y: function () { $("#ckR").value = 420; $("#ckR").dispatchEvent(new Event("input")); },
    p: function () { var o = URL.createObjectURL; URL.createObjectURL = function (b) { var u = o.call(URL, b), i = new Image(); i.src = u; i.style.cssText = "position:fixed;left:0;top:0;height:100vh;z-index:9999"; document.body.appendChild(i); URL.createObjectURL = o; return u; }; HTMLAnchorElement.prototype.click = function () {}; $("#save").click(); },
    n: function () { scrollBy({ top: innerHeight - 90, behavior: "instant" }); }, b: function () { scrollBy({ top: -(innerHeight - 90), behavior: "instant" }); }
  };
  addEventListener("keydown", function (e) { if (K[e.key] && !e.ctrlKey) { e.preventDefault(); e.stopPropagation(); K[e.key](); } }, true);
})();
