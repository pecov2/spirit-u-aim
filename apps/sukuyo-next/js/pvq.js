(function () {
  var q = new URLSearchParams(location.search), $ = function (s) { return document.querySelector(s); };
  if (!q.has("q")) return;
  document.body.setAttribute("aria-hidden", "true");
  if (q.get("b")) { var b = q.get("b").split("-"); $("#y").value = b[0]; $("#m").value = b[1]; $("#d").value = b[2]; $("#form button").click(); }
  if (q.get("z")) setTimeout(function () { $(q.get("z")).click(); }, 600);
  if (q.get("s")) setTimeout(function () { $(q.get("s")).scrollIntoView({ behavior: "instant" }); }, 1200);
})();
