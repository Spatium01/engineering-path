/* Göz kararı: dört parça, tek sıra. Bir oyun beş turdur; görülen turlar "ep-goz" kaydında durur ki sıradaki oyun yenilerini getirsin. Puan, süre ve can yok.
   Değerler gercek-deger.js'ten, çizimler gercek-cizim.js'ten gelir. */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var D = typeof module !== "undefined" ? require("./gercek-deger.js") : window.DEGER, OYUN = 5;
  function dizi(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function karistir(l, r) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
  function dogruSira(t) { return dizi(t.p.length).sort(function (a, b) { return D.deger(t, a) - D.deger(t, b); }); }
  /* başlangıç dizilişi: en az üç parça yanlış yerde */
  function baslangic(t, r) { var d = dogruSira(t), s; do s = karistir(d, r); while (yanlis(t, s).length < 3); return s; }
  function yanlis(t, s) { var d = dogruSira(t); return s.filter(function (x, i) { return x !== d[i]; }); }
  /* beş tur: önce görülmeyenler, aynı ölçüt arka arkaya gelmez */
  /* hiç oynamamış kişiye motor ve malzeme adı istemeyen beş tur gelir */
  var ILK = ["avuc", "teker-hiz", "teker-agirlik", "disli-hiz", "robot-agirlik"];
  function sec(goren, r) {
    if (!goren.length) return ILK.map(function (i) { return D.TUR.find(function (t) { return t.id === i; }); });
    var yeni = karistir(D.TUR.filter(function (t) { return goren.indexOf(t.id) < 0; }), r), eski = karistir(D.TUR.filter(function (t) { return goren.indexOf(t.id) >= 0; }), r), l = [], i;
    function renk(t) { return D.TIP[t.tip][3]; }
    while (l.length < OYUN) { var h = yeni.length ? yeni : eski, son = l[l.length - 1]; for (i = 0; i < h.length && son && renk(h[i]) === renk(son); i++); if (i === h.length && h === yeni && eski.length) { h = eski; for (i = 0; i < h.length && renk(h[i]) === renk(son); i++); } l.push(h.splice(i < h.length ? i : 0, 1)[0]); }
    return l;
  }
  function kat(t) { var d = dogruSira(t), k = D.deger(t, d[3]) / D.deger(t, d[0]); return k < 10 ? String(Math.floor(k * 10) / 10).replace(".", ",") : String(Math.floor(k)); }
  /* sonucun altındaki tek ders bağlantısı; konusunu gerçekten işleyen ders yoksa yazılmaz */
  var DERSI = { "robot-agirlik": ["m03l02", "Devrilme"], "motor-hiz": ["m02l02", "Oran ve hız"], "disli-hiz": ["m02l02", "Oran ve hız"], "teker-hiz": ["r08l02", "Tekerlekten mesafe"], "motor-tork": ["m11l01", "Motorun karakteri"], "yavas-guclu": ["m02l03", "Oran ve tork"], "motor-guc": ["m11l01", "Motorun karakteri"], silindir: ["m13l02", "Silindirin gücü"], "motor-akim": ["m11l01", "Motorun karakteri"] };
  if (typeof module !== "undefined") { module.exports = { DERSI: DERSI, OYUN: OYUN, dogruSira: dogruSira, baslangic: baslangic, yanlis: yanlis, sec: sec, kat: kat }; return; }

  /* ---------- sayfa ---------- */
  var kok = document.getElementById("goz"), az = { get matches() { return MQ.matches || !!KAYIT.K.az; } }, MQ = matchMedia("(prefers-reduced-motion:reduce)"), goren, oyun, no, t, sira, secili = null, bitti, donen = null;
  if (KAYIT.K.az) document.documentElement.dataset.az = ""; /* css geçişleri de dursun */
  try { goren = JSON.parse(localStorage.getItem("ep-goz")); } catch (x) { goren = null; } if (!Array.isArray(goren)) goren = [];
  function n(ad, sinif, yazi) { var e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; }
  /* yeni gelen düğme ilk yarım saniyede ve basılı tutulan Enter'da çalışmaz: çift tık bir ekranı atlatmasın */
  function dugme(yazi, f, sinif) { var d = n("button", "dugme" + (sinif ? " " + sinif : ""), yazi), t0 = performance.now(); d.type = "button"; d.onclick = function () { if (performance.now() - t0 > 500) f(); }; d.addEventListener("keydown", function (e) { if (e.repeat && e.key === "Enter") e.preventDefault(); }); return d; }
  function yatay() { return getComputedStyle(kok.querySelector(".sira")).flexDirection === "row"; }
  function tuvaller(f) { Array.prototype.forEach.call(kok.querySelectorAll(".kart canvas,.ozet canvas"), f); }
  function cizHepsi() { if (window.CIZIM) tuvaller(function (c) { var b = c.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); if (!b.width) return; c.width = Math.round(c.clientWidth * k); c.height = Math.round(c.clientHeight * k); CIZIM.ciz(c.dataset.ad, c, 0); }); }
  /* tutulan parça hafifçe salınır */
  function salla(c) { donen = c; if (!c || az.matches || !window.CIZIM) return; var t0 = performance.now(); requestAnimationFrame(function don(z) { if (!c.isConnected) return; var s = (z - t0) / 1000, bitis = donen !== c; CIZIM.ciz(c.dataset.ad, c, bitis ? 0 : Math.sin(s * 2.4) * 0.45); if (!bitis) requestAnimationFrame(don); }); }

  function basla() { oyun = sec(goren, Math.random); no = 0; tur(); }
  function tur() {
    t = oyun[no]; sira = baslangic(t, Math.random); secili = null; bitti = false; var tip = D.TIP[t.tip], renk = window.KOYUTON(tip[3]);
    if (window.KOYU) renk = { "#9fc5ad": "#35604c", "#5190d6": "#234f80", "#fbbf24": "#6e4c0a", "#ea6565": "#8a3338" }[tip[3]]; document.documentElement.style.setProperty("--z", renk); document.body.className = window.KOYU ? "salon" : "acik";
    var h = n("h1", "", tip[0]), bas = n("header", "bas"), l = n("ol", "sira"), alt = n("div", "alt"), uc = n("div", "uclar"); h.tabIndex = -1;
    bas.append(h, n("p", "", t.ne + (/[?!.]$/.test(t.ne) ? " " : ". ") + "Resimler aynı ölçekte değil.")); uc.append(n("span", "", tip[1]), n("span", "", tip[2])); uc.setAttribute("aria-hidden", "true");
    sira.forEach(function (i) {
      var p = t.p[i], li = n("li"), k = n("button", "kart"), c = n("canvas"), y = n("span", "yazi"); li.dataset.i = i; k.type = "button"; k.setAttribute("aria-pressed", "false"); c.dataset.ad = p[1]; c.setAttribute("aria-hidden", "true"); y.append(n("b", "", p[0]), n("i", "deger")); k.append(n("span", "cubuk"), c, y); li.append(k); l.append(li); tut(li, k);
    });
    var bak = dugme("Sıram hazır", sonuc, "bak"); var d = n("p", "neden", "Parçayı sürükle ya da iki parçaya sırayla dokun."); d.setAttribute("role", "status"); alt.append(d, bak);
    var ust = KAYIT.ust("goz-karari.html", "index.html"), say = n("p", "say", no + 1 + " / " + OYUN); say.setAttribute("aria-label", OYUN + " turdan " + (no + 1) + ".");
    bas.append(say); kok.className = "oyunda"; kok.replaceChildren(ust, bas, uc, l, alt); etiket(); scrollTo(0, 0); cizHepsi(); h.focus({ preventScroll: true });
  }
  function liler() { return Array.from(kok.querySelectorAll(".sira li")); }
  function etiket() { liler().forEach(function (li, i) { var k = li.firstChild; k.setAttribute("aria-label", i + 1 + ". sırada " + t.p[li.dataset.i][0] + (bitti ? ", " + li.querySelector(".deger").textContent + ", sen " + li.dataset.sen + ". sıraya koydun" : "") + (bitti ? "" : ". Ok tuşlarıyla taşı.")); k.setAttribute("aria-pressed", String(secili === li)); }); }
  /* FLIP: diziliş değişir, kartlar eski yerinden yeni yerine kayar */
  function diz(yeni, haric, ms) {
    var l = kok.querySelector(".sira"), hepsi = liler(), odak = document.activeElement, eski = hepsi.map(function (li) { return li.getBoundingClientRect(); }); sira = yeni; yeni.reduce(function (once, i) { var li = hepsi.find(function (x) { return +x.dataset.i === i; }); if (li === haric) return false; if (once) l.insertBefore(li, haric); else l.append(li); return once; }, !!haric); /* sürüklenen kart yerinden sökülmez, dokunma kopmasın */ if (l.contains(odak)) odak.focus({ preventScroll: true });
    hepsi.forEach(function (li, k) { if (li === haric || az.matches) return; var b = li.getBoundingClientRect(), x = eski[k].left - b.left, y = eski[k].top - b.top; if (x || y) li.animate([{ transform: "translate(" + x + "px," + y + "px)" }, { transform: "none" }], { duration: ms || 260, easing: "cubic-bezier(.3,.7,.2,1)" }); }); etiket();
  }
  function tasi(li, yer, ms, haric) { var i = +li.dataset.i, s = sira.filter(function (x) { return x !== i; }); s.splice(yer, 0, i); diz(s, haric, ms); }
  function tut(li, k) {
    var p = null, surdu = false;
    k.addEventListener("pointerdown", function (e) { if (bitti || p || e.button || !e.isPrimary) return; p = { x: e.clientX, y: e.clientY, id: e.pointerId }; surdu = false; ["pointermove", "pointerup", "pointercancel"].forEach(function (o) { addEventListener(o, izle); }); });
    /* sürükleme boyunca pencere dinlenir: imleç karttan hızlı da çıksa kart geride kalmaz */
    function izle(e) { if (e.pointerId !== p.id) return; if (!bitti && e.type !== "pointercancel" && (e.buttons || e.type === "pointerup")) git(e); if (bitti || e.type !== "pointermove" || !e.buttons) birak(); }
    function git(e) {
      var yan = yatay(), f = yan ? e.clientX - p.x : e.clientY - p.y; if (!surdu) { if (Math.abs(f) < 7) return; surdu = true; li.classList.add("tutulan"); secili = null; salla(li.querySelector("canvas")); }
      /* imleç hangi sıraya geldiyse oraya geçer; kart parmağın altında kalır */
      li.style.transform = ""; var b = li.getBoundingClientRect(), a = yan ? "left" : "top", yer = sira.indexOf(+li.dataset.i), hedef = Math.max(0, Math.min(3, yer + Math.round(f / ((yan ? b.width : b.height) + 8))));
      if (hedef !== yer) { tasi(li, hedef, 220, li); p[yan ? "x" : "y"] += li.getBoundingClientRect()[a] - b[a]; }
      li.style.transform = yan ? "translate(" + (e.clientX - p.x) + "px,-6px)" : "translateY(" + (e.clientY - p.y) + "px)";
    }
    function birak() {
      p = null; ["pointermove", "pointerup", "pointercancel"].forEach(function (o) { removeEventListener(o, izle); }); if (!surdu) return; donen = null; li.classList.remove("tutulan"); var m = li.style.transform; li.style.transform = ""; if (!az.matches) li.animate([{ transform: m }, { transform: "none" }], { duration: 200, easing: "ease-out" }); etiket();
      setTimeout(function () { surdu = false; }, 0); /* bırakmanın ardından gelen tık seçim sayılmaz */
    }
    k.addEventListener("click", function () { if (bitti || surdu) return; if (!secili) { secili = li; salla(li.querySelector("canvas")); } else if (secili === li) { secili = null; donen = null; } else { var a = +secili.dataset.i, b = +li.dataset.i; donen = null; secili = null; diz(sira.map(function (x) { return x === a ? b : x === b ? a : x; })); } etiket(); });
    k.addEventListener("keydown", function (e) { var y = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (!y || bitti) return; e.preventDefault(); surdu = false; tasi(li, Math.max(0, Math.min(3, sira.indexOf(+li.dataset.i) + y))); });
  }
  /* derse gider; geri dönünce kaldığı yerden sürer */
  function dersi(id, sonra) { var d = DERSI[id], l; if (!d) return ""; l = n("a", "dersi", "Dersi: " + d[1]); l.href = "ders.html#" + d[0]; l.onclick = function () { history.replaceState({ sonra: sonra, turlar: oyun.map(function (x) { return x.id; }) }, ""); }; return l; }
  function ilk() {
    var s = history.state, l; if (!s || !s.turlar) return basla(); history.replaceState(null, ""); l = s.turlar.map(function (id) { return D.TUR.find(function (x) { return x.id === id; }); }); if (l.length !== OYUN || l.indexOf(undefined) >= 0) return basla();
    oyun = l; no = s.sonra; if (no < OYUN) tur(); else son();
  }
  function sonuc() {
    var y = yanlis(t, sira), d = dogruSira(t), birim = D.TIP[t.tip][4], en = D.deger(t, d[3]), alt = kok.querySelector(".alt"), neden = alt.querySelector(".neden"); bitti = true; secili = null; donen = null; TINI.cal(y.length ? "yanlis" : "dogru");
    liler().forEach(function (li, i) { var v = D.deger(t, +li.dataset.i), iyi = y.indexOf(+li.dataset.i) < 0; li.dataset.sen = i + 1; li.firstChild.append(n("span", "sen", (iyi ? "✓" : "✗") + " sen: " + (i + 1) + ".")); li.style.setProperty("--o", v / en); li.querySelector(".deger").textContent = D.yaz(v, birim); li.classList.add(iyi ? "yerinde" : "kaydi"); }); kok.classList.add("sonucta"); yukselt();
    if (y.length) setTimeout(function () { if (alt.isConnected) diz(d, null, 700); }, az.matches ? 0 : 650); etiket();
    neden.replaceChildren(n("b", "", y.length ? (y.length === 4 ? "Dördünün de yeri başkaymış. " : y.length === 3 ? "Üçü yer değiştirdi. " : "İkisi yer değiştirdi. ") : "Hepsi yerinde. "), t.neden + " ", dersi(t.id, no + 1)); TERIMLE(neden);
    if (goren.indexOf(t.id) < 0) goren.push(t.id); if (goren.length >= D.TUR.length) goren = oyun.map(function (x) { return x.id; }); try { localStorage.setItem("ep-goz", JSON.stringify(goren)); } catch (x) { /* saklanamazsa oyun yine sürer */ }
    var ileri = dugme(no + 1 < OYUN ? "Sıradaki" : "Bitir", function () { if (++no < OYUN) tur(); else son(); }, "bak"); alt.querySelector(".bak").replaceWith(kaynak(t), ileri); ileri.focus({ preventScroll: true });
  }
  /* geniş ekranda parça çubuğunun üstünde durur; ekran değişince yeniden ölçülür */
  function yukselt() { liler().forEach(function (li) { li.style.setProperty("--h", (li.clientHeight - li.querySelector(".yazi").offsetHeight) * 0.52 * li.style.getPropertyValue("--o") + "px"); }); }
  function kaynak(t) {
    var d = n("details", "kaynak"), u = n("ul"), l = []; d.append(n("summary", "", "Kaynak")); t.p.map(function (p) { return p[4]; }).concat(t.ek || []).forEach(function (k) { if (l.indexOf(k) < 0) l.push(k); });
    l.forEach(function (k) { var li = n("li"), a = n("a", "", D.KAYNAK[k][0]); a.href = D.KAYNAK[k][1]; a.target = "_blank"; a.rel = "noopener"; li.append(a); u.append(li); }); if (t.hesap) u.prepend(n("li", "", t.hesap)); u.append(n("li", "", "Çizimler şematiktir, birbirine göre ölçekli değildir.")); d.append(u); return d;
  }
  function son() {
    TINI.cal("bitti"); var h = n("h1", "", "Beş tur bitti"), l = n("ul", "ozet"), alt = n("div", "alt"), bas = n("header", "bas"), dahaVar = D.TUR.some(function (x) { return goren.indexOf(x.id) < 0; }); h.tabIndex = -1; document.documentElement.style.removeProperty("--z"); document.body.className = ""; bas.append(h, n("p", "", "Her turun iki ucu, yan yana."));
    oyun.forEach(function (x) { var d = dogruSira(x), a = x.p[d[0]], b = x.p[d[3]], li = n("li"), c = n("canvas"), y = n("p"); li.style.setProperty("--k", window.KOYU ? window.KOYUTON(D.TIP[x.tip][3]) : D.TIP[x.tip][3]); if (window.KOYU) li.style.setProperty("--k", "var(--ton)"); c.dataset.ad = b[1]; c.setAttribute("aria-hidden", "true"); y.append(n("b", "", b[0]), n("br"), x.tip === "yogunluk" ? "Kilogram başına güçte " + a[0] + " ile arasında " + kat(x) + " kat fark" : a[0] + " ile arasında " + kat(x) + " kat " + ({ agirlik: "ağırlık", hiz: "hız", disli: "hız", kenar: "hız", tork: "tork", guc: "güç", itme: "kuvvet", dayanim: "dayanım", akim: "akım" }[x.tip]) + " farkı"); li.append(c, y); l.append(li); });
    alt.append(dugme(dahaVar ? "Beş yeni tur" : "Beş tur daha", basla, "bak")); kok.className = "oyunda sonda"; kok.replaceChildren(KAYIT.ust("goz-karari.html", "index.html"), bas, l, alt); scrollTo(0, 0);
    cizHepsi(); h.focus({ preventScroll: true });
  }
  var bekle; addEventListener("resize", function () { clearTimeout(bekle); bekle = setTimeout(function () { cizHepsi(); if (kok.classList.contains("sonucta")) yukselt(); }, 120); });
  window.GOZ_DENEME = { tur: function () { return t; }, sira: function () { return sira; }, ac: function (id) { oyun = [D.TUR.find(function (x) { return x.id === id; })].concat(sec([id], Math.random).slice(0, 4)); no = 0; tur(); } };
  (document.fonts && document.fonts.load ? document.fonts.load("600 20px 'IBM Plex Sans'") : Promise.resolve()).then(ilk, ilk);
})();
