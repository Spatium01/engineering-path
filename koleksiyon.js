/* Koleksiyon: biten her ünitenin parçası kendi çekmecesindeki oyuğa oturur; bitmeyenlerin oyuğu boş durur. */
(function () {
  "use strict";
  var O = window.OYUN, S = window.SAHNE, K = KAYIT.K, ana = document.getElementById("ekran"), dolu = 0, hep = 0, kuyruk = [], sir = SIRALA(O.yollar, K), once = sir.yollar[0].g, son = sir.son;
  function e(t, o) { var p = t.split("."), n = document.createElement(p[0]), i; if (p[1]) n.className = p.slice(1).join(" "); for (i in o) if (o[i] != null) n.setAttribute(i, o[i]); for (i = 2; i < arguments.length; i++) if (arguments[i] != null) [].concat(arguments[i]).forEach(function (c) { n.append(c); }); return n; }
  function tamam(u) { return u.d.every(function (d) { return d.ek || K.ders[d.id]; }); }
  O.yollar.forEach(function (y) { y.u.forEach(function (u) { hep++; if (tamam(u)) dolu++; }); });
  /* koyu modda çekmece alan renginin yalnız izini taşır */
  function ton(id) { var c = RENK[id][0], k = [26, 24, 23]; return KOYU ? "#" + k.map(function (z, i) { return ("0" + Math.round(z * 0.62 + parseInt(c.substr(1 + 2 * i, 2), 16) * 0.38).toString(16)).slice(-2); }).join("") : c; }
  ana.className = "ev";
  ana.append(KAYIT.ust("koleksiyon.html", "index.html"),
    e("div.karsila", {}, e("h1", {}, dolu ? hep + " parçadan " + dolu + " tanesi senin" : "Çekmeceler seni bekliyor"), e("p", {}, "Ünite bitince parçası buradaki yerine oturur. ", son ? ["Son parçan: ", e("a", { href: "index.html#alan/" + son.y.id + "/" + son.u.id }, son.u.ad), ". "] : null, e("a", { href: "defter.html" }, "Cep defterini aç"), " ", e("a", { href: "sezonlar.html" }, "Sezonları gez"))),
    e("div.dolap", {}, [["technical", "Mühendislik"], ["pr", "PR ve takım"]].sort(function (a, b) { return (b[0] === once) - (a[0] === once); }).map(function (g) {
      return e("section." + g[0], { "aria-label": g[1] }, e("h2", {}, g[1]), e("div.cekmeceler", {}, sir.yollar.filter(function (y) { return y.g === g[0]; }).map(function (y) {
        var t = y.u.filter(tamam).length, r = [ton(y.id), RENK[y.id][1]];
        return e("a.cekmece." + y.id, { "data-alan": y.id, style: "--z:" + r[0] + ";--y:" + r[1], href: "index.html#alan/" + y.id, "aria-label": y.ad + ", " + y.u.length + " parçadan " + t + " tanesi yerinde" }, e("h3", {}, y.kisa), e("p", {}, t + " / " + y.u.length), e("div.yuvalar", { "aria-hidden": "true" }, y.u.slice().sort(function (a, b) { return son ? (b === son.u) - (a === son.u) : 0; }).map(function (u) { return e("span.yuva", { "data-yuva": u.id, "data-renk": r[0], "data-bos": tamam(u) ? null : "" }); })));
      })));
    })));
  /* geniş ekranda Mühendislik iki sıradır (ikili ve üçlü, 20 sütun). Alanlar yer değiştirince genişlik parça sayısına göre yeniden bölünür; ilk sırada pay koleksiyon.css'tekidir */
  (function () { var l = sir.yollar.filter(function (y) { return y.g === "technical"; }); if (l[0].id === "mechanics" && l[1].id === "cad" && l[4].id === "strategy") return;
    [l.slice(0, 2), l.slice(2)].forEach(function (s) { var top = 0, kalan = 20; s.forEach(function (y) { top += Math.max(5, y.u.length); }); s.forEach(function (y, i) { var p = i === s.length - 1 ? kalan : Math.round(20 * Math.max(5, y.u.length) / top); kalan -= p; ana.querySelector(".cekmece." + y.id).style.setProperty("--en", p); }); }); })();
  /* n oyuk için kutuya en büyük kareyi veren sütun sayısı */
  function sutun(w, h, n) { var iyi = 1, en = 0; for (var c = 1; c <= n; c++) { var s = Math.min(w / c, h / Math.ceil(n / c)); if (s > en) { en = s; iyi = c; } } return iyi; }
  function kutu(n) { var b = n.getBoundingClientRect(); return [b.left + scrollX, b.top + scrollY, b.width, b.height]; }
  function yerles() {
    ana.querySelectorAll(".yuvalar").forEach(function (n) { n.style.gridTemplateColumns = "repeat(" + sutun(n.clientWidth, n.clientHeight, n.children.length) + ",1fr)"; }); if (!S) return; S.boyut();
    ana.querySelectorAll("[data-alan]").forEach(function (n) { var a = S.alan(n.dataset.alan, ton(n.dataset.alan)); a.h = kutu(n); a.k = null; });
    kuyruk = []; ana.querySelectorAll("[data-yuva]").forEach(function (n) { var b = kutu(n); kuyruk.push([n.dataset.yuva, n.dataset.renk, [b[0] + b[2] / 2, b[1] + b[3] / 2, Math.min(b[2], b[3]) * 0.94], n.hasAttribute("data-bos")]); }); siradan();
  }
  /* parçalar sırayla kurulur, ilk açılışta havadan oyuğuna iner */
  function siradan() { var t = performance.now(), k, y, ilk; while ((k = kuyruk[0]) && performance.now() - t < 14) { kuyruk.shift(); y = S.yuva(k[0], k[1]); ilk = !y.k; y.h = k[2]; y.k = k[2].slice(); y.hvar = y.var_ = k[3] ? 0 : 1; y.hyuk = 0; if (ilk && !k[3] && !EP.calm) y.yuk = 0.7; } S.boya(); if (kuyruk.length) requestAnimationFrame(siradan); }
  addEventListener("resize", yerles); Promise.all(["600", "500"].map(function (k) { return document.fonts.load(k + " 20px 'IBM Plex Sans'"); })).then(yerles, yerles); /* iki kalınlık da gelsin: satır kayarsa çekmeceler yerinden oynar */
})();
