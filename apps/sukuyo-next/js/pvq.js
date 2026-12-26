(function () {
  document.body.setAttribute("aria-hidden", "true");
  function run() {
    var q = {}; decodeURIComponent(location.hash.slice(1)).split(";").forEach(function (t) { var i = t.indexOf("="); if (i > 0) q[t.slice(0, i)] = t.slice(i + 1); });
    var $ = function (s) { return document.querySelector(s); };
    if (q.b) { var b = q.b.split("-"); $("#yy").value = b[0]; $("#mm").value = b[1]; $("#dd").value = b[2]; $("#form button").click(); }
    if (q.p) q.p.split("/").forEach(function (t) { var b = t.split("-"); $("#pn").value = b[0]; $("#py").value = b[1]; $("#pm").value = b[2]; $("#pd").value = b[3]; $("#pform button").click(); });
    if (q.z) $(q.z).dispatchEvent(new MouseEvent("click", { bubbles: true }));
    if (q.s) setTimeout(function () { $(q.s).scrollIntoView({ behavior: "instant" }); if (q.o) scrollBy({ top: +q.o, behavior: "instant" }); }, 900);
  }
  addEventListener("hashchange", run); setTimeout(run, 300);
})();
