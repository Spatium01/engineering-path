/* Cep defteri: biten derslerin cep cümlesi ünite ünite. Cümleler ders/<alan>.js içinde durur; yalnız biten dersi olan alanın dosyası yüklenir. */
(function () {
  "use strict";
  var K = KAYIT.K, ana = document.getElementById("defter"), CEP = { m02k1: "Dişli oranı büyüdükçe teker yavaşlar ama daha güçlü iter." }; /* kendi sayfası olan ders */
  window.DERS = function (id, d) { CEP[id] = d.cep; };
  function e(t, o) { var p = t.split("."), n = document.createElement(p[0]), i; n.className = p.slice(1).join(" "); for (i in o) if (i === "ac") n.onclick = o[i]; else if (o[i] != null) n.setAttribute(i, o[i]); for (i = 2; i < arguments.length; i++) if (arguments[i] != null) n.append.apply(n, [].concat(arguments[i])); return n; }
  function biten(u) { return u.d.filter(function (d) { return K.ders[d.id]; }); }
  function ders(d) { return e("li", {}, e("a", { href: d.adres }, CEP[d.id] ? [e("b", {}, CEP[d.id]), e("span", {}, d.ad)] : e("b", {}, d.ad))); } /* dosya yüklenmediyse ders adı kalır */
  var yol = OYUN.yollar.filter(function (y) { return y.u.some(function (u) { return biten(u).length; }); }), n = 0; yol.forEach(function (y) { y.u.forEach(function (u) { n += biten(u).length; }); });
  ana.append(KAYIT.ust("defter.html", "index.html"));
  if (!n) { var s = KAYIT.sonraki(); ana.append(e("section.bos", {}, e("h1", {}, "Cep defterin henüz boş"), e("p", {}, "Bitirdiğin her ders buraya aklında kalacak tek bir cümle bırakır."), s ? e("a.dugme", { href: s.d.adres }, "Sıradaki ders: " + s.d.ad) : null)); return; }
  Promise.all(yol.map(function (y) { return new Promise(function (f) { var b = document.createElement("script"); b.src = "ders/" + y.id + ".js"; b.onload = b.onerror = f; document.head.append(b); }); })).then(function () {
    ana.append(e("div.tepe", {}, e("div", {}, e("h1", {}, "Cep defteri"), e("p", {}, "Bitirdiğin " + n + " dersten aklında kalacaklar")), e("button.dugme", { type: "button", ac: function () { print(); } }, "Yazdır")));
    yol.forEach(function (y) { ana.append(e("section.alan", { style: "--r:" + RENK[y.id][0] }, e("h2", {}, y.ad), e("div.uniteler", {}, y.u.filter(function (u) { return biten(u).length; }).map(function (u) { return e("section", {}, e("h3", {}, u.ad), e("ul", {}, biten(u).map(ders))); })))); });
  });
})();
