(function () {
  var $ = function (s) { return document.querySelector(s); }, D = document.documentElement;
  document.body.setAttribute("aria-hidden","true"); D.style.display = "none"; setTimeout(function () { D.style.display = ""; dispatchEvent(new Event("resize")); }, 3200);
  function to(s, o) { var e = $(s); scrollTo({ top: e.getBoundingClientRect().top + scrollY - (o || 10), behavior: "instant" }); }
  function ck(s) { $(s).dispatchEvent(new MouseEvent("click", { bubbles: true })); }
  var K = {
    a: function () { scrollTo({ top: 0, behavior: "instant" }); }, 1: function () { to("#read"); }, 2: function () { to("#stamps"); }, 3: function () { to("#letters"); }, 4: function () { to("#x72"); }, 5: function () { to("#maya"); }, 6: function () { to("#omoto"); }, 7: function () { to("#vanga"); }, 8: function () { to("#quiz"); }, 9: function () { to("#hochi"); }, 0: function () { to("#poem"); },
    w: function () { to("#write"); }, r: function () { to("#reading"); }, f: function () { to("#faq"); },
    s: function () { ck('.sb[data-s="nostra"]'); }, l: function () { ck('.lt[data-lt="n2"]'); }, x: function () { $("#dlg").close(); }, k: function () { ck("#ygKa"); }, h: function () { ck("#ygHa"); }, q: function () { ck('#ygQ [data-a]'); }, p: function () { ck('#ygPe .chip'); }, g: function () { ck('[data-m=far]'); },
    v: function () { $("#ygWt").value = "来年の桜は、4月になるまえに満開になる"; $("#ygWf button.btn").click(); },
    c: function () { var o = URL.createObjectURL; URL.createObjectURL = function (b) { var u = o.call(URL, b), i = new Image(); i.src = u; i.style.cssText = "position:fixed;left:0;top:0;width:100vw;z-index:9999"; document.body.appendChild(i); URL.createObjectURL = o; return u; }; HTMLAnchorElement.prototype.click = function () {}; ck('#ygMl [data-r=png]'); },
    n: function () { scrollBy({ top: innerHeight - 90, behavior: "instant" }); }, b: function () { scrollBy({ top: -(innerHeight - 90), behavior: "instant" }); }
  };
  addEventListener("keydown", function (e) { if (K[e.key] && !e.ctrlKey && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); e.stopPropagation(); K[e.key](); } }, true);
})();
