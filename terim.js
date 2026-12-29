/* Oyun metnindeki zor sözcük: dokununca sözlükteki ilk cümlesi açılır (derslerdeki .terim ile aynı görünüş; ders.js oyunlarda yüklenmez, sözlüğün tamamı 685 KB).
   TERIMLE(öğe, en çok kaç): metindeki ilk zor sözcüğü düğme yapar; işaretli sözcük ekranda durdukça ikincisi işaretlenmez, yeni turda yeniden işaretlenir. id: veri.js'teki sözlük maddesi (terim.test.js eşitliği denetler); id yoksa açıklama buranındır. */
(function () {
  "use strict";
  var L = [
    { s: "kilit torku", t: "Mil tutulup durdurulduğunda motorun uyguladığı döndürme etkisi." },
    { s: "iç diren[cç]", id: "internal-resistance", t: "Akünün kendi içindeki direnç." },
    { s: "tork", id: "torque", t: "Bir kuvvetin bir parçayı eksen çevresinde döndürme etkisi." },
    { s: "mil", id: "shaft", t: "Dönmeyi bir parçadan ötekine ileten uzun silindirik ya da altıgen parça." },
    { s: "freze", t: "Dönen kesici uçla metal ya da plastikten parça kesen makine." },
    { s: "dev/dk", id: "rpm", t: "Dönen bir parçanın bir dakikada kaç tam tur attığını gösteren dönme hızı birimi." },
    { s: "n·m", t: "Newton metre, torkun birimi. 1 metrelik kolun ucuna 1 newtonla (yaklaşık 100 gramın ağırlığı) bastığında 1 N·m olur." }
  ], H = "[^a-zçğıöşüâîû0-9]", EK = "(?:n?[ıiuü]n|[yn]?[ıiuüae]|n?[dt][ae]n?|s[ıiuü]|l[ae]r[ıi]?)?", gor = {};
  L.forEach(function (x) { x.r = new RegExp("(^|" + H + ")(" + x.s + EK + ")(?=" + H + "|$)"); });
  function bul(m) { m = m.toLocaleLowerCase("tr"); var en = null; L.forEach(function (x) { var b = !(gor[x.s] && gor[x.s].isConnected) && x.r.exec(m), k; if (!b) return; k = b.index + b[1].length; if (!en || k < en.k) en = { x: x, k: k, n: b[2].length }; }); return en; }
  if (typeof module !== "undefined") { module.exports = { L: L, bul: bul, sifirla: function () { gor = {}; } }; return; }
  var acik = null, kutu;
  function kapat() { if (!acik) return; acik.setAttribute("aria-expanded", "false"); acik.removeAttribute("aria-describedby"); kutu.remove(); acik = null; }
  function ac(b, t) {
    if (acik === b) return kapat(); kapat(); acik = b; b.setAttribute("aria-expanded", "true"); kutu = document.createElement("div"); kutu.className = "terimkutu"; kutu.id = "terimkutu"; kutu.setAttribute("role", "status"); kutu.style.left = "0"; document.body.append(kutu); kutu.textContent = t; b.setAttribute("aria-describedby", "terimkutu");
    var r = b.getBoundingClientRect(), h = kutu.offsetHeight, w = kutu.offsetWidth; kutu.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left)) + "px"; kutu.style.top = Math.max(12, Math.min(innerHeight - h - 12, r.top - h > 90 ? r.top - h - 8 : r.bottom + 8)) + "px";
  }
  window.TERIMLE = function (e, en) {
    if (acik && !acik.isConnected) kapat();
    var y = document.createTreeWalker(e, 4), d = [], q; while ((q = y.nextNode())) if (!q.parentNode.closest("a,button,summary")) d.push(q); en = en || 1;
    d.some(function (m) { var b; while (en && (b = bul(m.data))) { var k = m.splitText(b.k), z = k.splitText(b.n), t = document.createElement("button"); t.type = "button"; t.className = "terim"; t.setAttribute("aria-expanded", "false"); (function (t, s) { t.onclick = function (o) { o.stopPropagation(); ac(t, s); }; })(t, b.x.t); k.replaceWith(t); t.append(k); gor[b.x.s] = t; en--; m = z; } return !en; });
  };
  document.addEventListener("click", function (o) { if (acik && !(o.target.closest && o.target.closest(".terimkutu"))) kapat(); }); document.addEventListener("keydown", function (o) { if (o.key === "Escape") kapat(); }); addEventListener("resize", kapat); addEventListener("scroll", function (o) { if (o.target !== kutu) kapat(); }, true);
  var c = document.createElement("style"); c.textContent = ".terim{display:inline;padding:10px 0;margin:-10px 0;border:0;background:none;color:inherit;font:inherit;letter-spacing:inherit;text-align:inherit;text-decoration:underline dotted;text-decoration-thickness:max(2px,.05em);text-underline-offset:.2em;cursor:pointer}.terim:hover,.terim[aria-expanded=true]{text-decoration-style:solid}.terimkutu{position:fixed;z-index:9;max-width:min(360px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;padding:12px 20px 14px;border-radius:24px;background:var(--dol);color:var(--dy);font-size:17px;font-weight:500;line-height:1.35;letter-spacing:0;text-align:left}"; document.head.append(c);
})();
