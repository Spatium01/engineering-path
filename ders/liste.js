/* Bütün dersler: önce on derslik başlangıç yolu, altında dokuz alan. Alan açılınca üniteleri görünür. */
(function () {
  "use strict";
  var O = window.OYUN, K = KAYIT.K, el = document.getElementById("liste");
  function e(t, o) { var p = t.split("."), n = document.createElement(p[0]), i; n.className = p.slice(1).join(" "); for (i in o) if (i === "ac") n.onclick = o[i]; else if (o[i] != null) n.setAttribute(i, o[i]); for (i = 2; i < arguments.length; i++) if (arguments[i] != null) n.append.apply(n, [].concat(arguments[i])); return n; }
  function tik() { var s = document.createElement("span"); s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'; return s.firstChild; }
  function renk(y) { return "--z:" + RENK[y.id][0]; }
  function sinif(y) { return RENK[y.id][1] === "#fff" ? "salon" : "acik." + y.id; }
  function bitti(d) { return !!K.ders[d.id]; }
  function dersler(y) { return [].concat.apply([], y.u.map(function (u) { return u.d; })); }
  function yer(d, kisa) { var y = KAYIT.yer(d.id); return y ? e("small", {}, kisa ? y.replace("Kaldığın yer:", "Adım") : y) : null; }
  function bul(id) { for (var y of O.yollar) for (var u of y.u) for (var d of u.d) if (d.id === id) return { y: y, d: d }; }
  var rol, rota, sira, kac, acik;
  function durak(a) { var b = bitti(a.d); return e("li." + sinif(a.y), { style: renk(a.y) }, e("a", { href: a.d.adres, "aria-current": sira && a.d === sira.d ? "step" : null }, e("span", {}, a.y.ad), e("b", {}, a.d.ad.replace("profesyonellik", "profesyo\u00ADnellik")), yer(a.d, true), b ? [tik(), e("span.sr", {}, "bitti")] : null)); }
  function alan(y) {
    var l = dersler(y), n = l.filter(bitti).length, ilk = sira && sira.y === y ? sira.d : [].concat.apply([], y.u.map(function (u) { return K.gec[u.id] ? [] : u.d; })).find(function (d) { return !bitti(d); }), ic = e("div.ic", { id: "ic-" + y.id }), k = e("button", { type: "button", "aria-expanded": "false", "aria-controls": "ic-" + y.id, ac: function () { ac(k.getAttribute("aria-expanded") === "true" ? "" : y.id, true); } }, e("span", {}, y.ad), e("small", {}, n ? n + " / " + l.length : l.length + " ders"));
    ic.hidden = true; ic.append(e("div.uniteler", {}, y.u.map(function (u) { return e("section", {}, e("h3", {}, u.ad), e("ul", {}, u.d.map(function (d) { return e("li", {}, e("a", { href: d.adres, "aria-current": d === ilk ? "step" : null }, e("b", {}, d.ad, bitti(d) ? [" ", tik(), e("span.sr", {}, "bitti")] : ""), e("span", {}, d.merak), yer(d))); }))); })));
    return e("section.alan." + sinif(y), { id: "alan-" + y.id, style: renk(y) }, e("h2", {}, k), ic);
  }
  function ac(id, elle) { acik = id; O.yollar.forEach(function (y) { var s = document.getElementById("alan-" + y.id), a = y.id === id; s.querySelector("button").setAttribute("aria-expanded", a); s.querySelector(".ic").hidden = !a; }); if (elle) try { history.replaceState(null, "", id ? "#" + id : location.pathname); } catch (x) { /* file:// */ } if (id) { var t = document.getElementById("alan-" + id).getBoundingClientRect().top; if (!elle || t < 0) scrollBy(0, t); } }
  /* PR holünden gelen ya da başlangıç turu dışında bir PR dersine başlamış olan, kendi yolunu en başta görür */
  function roller() { var l = [{ id: "tur", ad: "Başlangıç turu" }].concat(window.ROLLER || []), hol = ""; try { hol = sessionStorage.getItem("ep-hol"); } catch (x) { /* kapalı */ }
    var pr = hol === "pr" || diger.some(function (y) { return dersler(y).some(function (d) { return KAYIT.yer(d.id) || bitti(d) && O.rota.indexOf(d.id) < 0; }); }); return pr ? l.filter(function (r) { return r.id === "tanitim"; }).concat(l.filter(function (r) { return r.id !== "tanitim"; })) : l; }
  var teknik = O.yollar.filter(function (y) { return y.g === "technical"; }), diger = O.yollar.filter(function (y) { return y.g !== "technical"; });
  function kur() {
  rol = (window.ROLLER || []).find(function (r) { return r.id === K.rol; }); rota = (rol ? rol.d : O.rota).map(bul); sira = KAYIT.sonraki(); kac = rota.filter(function (a) { return bitti(a.d); }).length; var yarim = sira && KAYIT.yer(sira.d.id), secili = rol ? rol.id : sira && sira.ne === "tur" ? "tur" : "";
  el.append(KAYIT.ust("dersler.html", "index.html"), e("section.bas", {}, e("h1", {}, sira ? yarim || Object.keys(K.ders).length ? "Kaldığın yer: " + sira.d.ad : "Buradan başla" : O.yollar.every(function (y) { return dersler(y).every(bitti); }) ? "Bütün dersler bitti" : "Sırada ders kalmadı"), e("p", {}, yarim ? "Adım " + yarim.split(": ")[1] + ". " : "", !sira ? "Öğrendiklerini Tekrar’da tazele" + (document.documentElement.classList.contains("telefon") ? "." : " ya da simülasyonda dene.") : sira.ne ? rol ? rol.is : "FRC’yi baştan sona gösteren on kısa ders." : kac === rota.length ? (rol ? rol.ad + " yolu" : "Başlangıç turu") + " bitti. Başka bir yol ya da alan seç." : sira.y.ad + " alanında çalışıyorsun."), sira ? e("div.baslat", {}, yarim ? e("a.dugme.ikinci", { href: sira.d.adres + "/1" }, "Baştan başla") : null, e("a.dugme", { href: sira.d.adres }, yarim || Object.keys(K.ders).length ? "Devam et" : "İlk dersi aç")) : null),
    e("div.roller", { role: "group", "aria-label": "Ders yolu" }, roller().map(function (r) { return e("button", { type: "button", "aria-pressed": String(secili === r.id), ac: function () { K.rol = secili === r.id ? "" : r.id; delete K.kal; /* seçilen yol yarım dersin önüne geçer */ KAYIT.yaz(); el.textContent = ""; kur(); if (acik) ac(acik, true); [].find.call(el.querySelectorAll(".roller button"), function (b) { return b.textContent === r.ad; }).focus(); } }, r.ad); })),
    e("ol.rota", {}, rota.map(durak)), e("div.alanlar", {}, teknik.concat(diger).map(alan), e("nav.sinif", { "aria-label": "PR denemeleri" }, e("a", { href: "juri.html" }, "Jüri karşısında 60 saniye"), e("a", { href: "afis.html" }, "Afişini yap"), e("a", { href: "pr-gunu.html" }, "PR masasında bir gün"), e("a", { href: "kareyi-sec.html" }, "Kareyi seç"))), e("nav.sinif", { "aria-label": "Sınıfça" }, e("a", { href: "sahtekar.html" }, "Sahtekâr mühendis: tek telefonla sınıf oyunu"), e("a", { href: "mentor.html" }, "Mentorlar için 40 dakikalık planlar")));
  var r = el.querySelector(".rota"), c = r.querySelector("[aria-current]"); if (c) r.scrollLeft = c.parentNode.offsetLeft - parseFloat(getComputedStyle(r).paddingLeft);
  }
  kur();
  function adres() { var id = location.hash.slice(1); if (O.yollar.some(function (y) { return y.id === id; })) ac(id); }
  addEventListener("hashchange", adres); adres();
})();
