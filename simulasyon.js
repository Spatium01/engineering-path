document.getElementById("sim").prepend(KAYIT.ust("simulasyon.html", "index.html"));
/* biten görev sayısı kapakta; sıradaki, sayfa sırasında ilk başlanmamış simülasyondur, hepsi başlandıysa ilk bitmeyen */
(function () {
  var l = [].map.call(document.querySelectorAll('#sim a[href^="sim/"]'), function (a) { var i = a.getAttribute("href").split("/")[1]; return { a: a, n: KAYIT.K.sim[i] || 0, t: KAYIT.SIM[i][2] }; });
  l.forEach(function (x) { if (!x.n) return; var s = document.createElement("em"); s.textContent = x.n === x.t ? "Hepsi bitti" : x.n + " / " + x.t; x.a.append(s); });
  var s = l.find(function (x) { return !x.n; }) || l.find(function (x) { return x.n < x.t; }), b = document.createElement("a"); if (!s) return;
  b.className = "dugme"; b.href = s.a.getAttribute("href"); b.textContent = (l.some(function (x) { return x.n; }) ? "Sıradaki: " : "Buradan başla: ") + s.a.querySelector("b").textContent; document.querySelector(".tepe").append(b);
})();
