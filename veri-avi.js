/* Veri sayfası avı: üreticinin dört sayısından (boşta devir, durma torku, durma akımı, boşta akım; 12 V) çizilen doğrusal motor eğrisinde istenen nokta aranır.
   Doğrusal model: devir = w0(1−x), akım = i0+(is−i0)x, güç = tork × açısal hız; x = tork / durma torku. Bulunan avlar "ep-av" kaydında durur. */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var D = typeof module !== "undefined" ? require("./gercek-deger.js") : window.DEGER, PI = Math.PI, V = 12;
  function nokta(m, x) { var o = D.MOTOR[m], n = o.w0 * (1 - x), t = o.ts * x, i = o.i0 + (o.is - o.i0) * x, w = t * n * 2 * PI / 60; return { tork: t, devir: n, akim: i, guc: w, verim: w / (V * i) }; }
  function akimda(m, a) { var o = D.MOTOR[m]; return (a - o.i0) / (o.is - o.i0); }
  function devirde(m, n) { return 1 - n / D.MOTOR[m].w0; }
  function gucte(m, w) { return (1 - Math.sqrt(1 - w / nokta(m, 0.5).guc)) / 2; } /* az akımlı kök */
  function verimde(m) { var o = D.MOTOR[m]; return (Math.sqrt(o.i0 * o.is) - o.i0) / (o.is - o.i0); }
  /* kolaydan zora; b: av başındaki ipucu; o: gösterilen ölçüler (yoksa hepsi), av ilerledikçe çoğalır; c: gösterilen çizgiler (devir, akim, guc); x: cevap; tol: durma torkunun payı */
  var AV = [
    { id: "n8000", m: "n550", s: "Motorun mili dakikada 8000 tur dönüyor. Bu hangi nokta?", c: ["devir"], x: devirde("n550", 8000), tol: 0.035, n: "Yük yokken mil dakikada 11.000 tur döner, buna boşta devir denir. Yük bindikçe hız düz bir çizgiyle iner.", o: ["Devir"], b: "Mavi çizgi hız, sağa gittikçe yük artar. Dik çizgiyi kaydır, hız 8000 dev/dk olunca bırak." },
    { id: "kilit", m: "neo", s: "Mil sıkıştı, motor dönemiyor. Hangi nokta?", c: ["devir", "akim"], x: 1, tol: 0.04, n: "Buna kilit noktası denir, mil durur. Tork (döndürme etkisi) ve akım en yüksektir, elektriğin hepsi ısıya döner.", o: ["Tork", "Devir", "Akım"], b: "Kırmızı çizgi akım, sayıları sağda. Alttaki sayı yükün kendisi: tork, birimi N·m." },
    { id: "x4500", m: "x60", s: "Yük bindi, devir 6000’den 4500’e düştü. Hangi nokta?", c: ["devir"], x: devirde("x60", 4500), tol: 0.035, n: "Devir dörtte bir azaldıysa yük durma torkunun dörtte biridir. Doğrusal modelde kural bu kadar basit.", o: ["Tork", "Devir", "Akım"] },
    { id: "neo40", m: "neo", s: "Motor 40 A çekiyor. Hangi nokta?", c: ["devir", "akim"], x: akimda("neo", 40), tol: 0.035, n: "Akım çizgisi 40 A’ya burada varır. Yük arttıkça akım da aynı oranda artar.", k: "Üretici 40 A’de yaklaşık 380 W yazar.", b: "Akımı sağdaki sayılardan oku. Bulunca güç de görünür: tork ile hızın çarpımı." },
    { id: "x6040", m: "x60", s: "Yine 40 A, bu kez Kraken X60. Hangi nokta?", c: ["devir", "akim"], x: akimda("x60", 40), tol: 0.025, n: "Kraken aynı akımda NEO’dan daha az zorlar ama çok daha hızlı döner. Güç bu yüzden fazladır.", k: "Üretici 40 A’de 413 W ölçmüş." },
    { id: "v100", m: "vortex", s: "Akım 100 A’yı nerede geçer?", c: ["devir", "akim"], x: akimda("vortex", 100), tol: 0.035, n: "Daha kilitlenmeden 100 A’yı geçti. Akım sınırı motoru bu bölgeden uzak tutar." },
    { id: "guc", m: "neo", s: "Motor en yüksek gücü nerede verir?", c: ["devir", "akim"], x: 0.5, tol: 0.05, n: "Durma torkunun yarısında. Tork fazlaysa mil yavaş, hız fazlaysa tork az kalır.", k: "Üretici en yüksek gücü 406 W yazar." },
    { id: "cim200", m: "cim", s: "200 W’ı en az akım çekerek nerede verir?", c: ["guc", "akim"], x: gucte("cim", 200), tol: 0.035, n: "Güç eğrisi 200 W’tan iki kez geçer. Sağdaki noktada aynı güç için dört kat akım çekilir.", k: "Üretici en yüksek gücü 337 W yazar." },
    { id: "verim", m: "x44", s: "Elektriğin en büyük payını harekete çeviren nokta nerede?", c: ["devir", "akim"], x: verimde("x44"), tol: 0.045, n: "Buna en yüksek verim denir. Motor hızlı döner, yükü azdır. Dişli oranı motoru bu bölgede tutacak gibi seçilir.", k: "Üretici en yüksek verimi %81,5 yazar." }
  ];
  /* sonucun altındaki tek ders bağlantısı; konusunu gerçekten işleyen ders yoksa yazılmaz */
  var DERSI = { n8000: ["m11l01", "Motorun karakteri"], kilit: ["m11l01", "Motorun karakteri"], x4500: ["m11l01", "Motorun karakteri"], neo40: ["m11l01", "Motorun karakteri"], x6040: ["m11l01", "Motorun karakteri"], guc: ["m11l01", "Motorun karakteri"], cim200: ["m11l01", "Motorun karakteri"], v100: ["e06l05", "Akım sınırı"] };
  function bak(a, x) { return Math.abs(x - a.x) <= a.tol + 1e-9 ? 0 : x < a.x ? 1 : -1; } /* 0 buldu, 1 sağda, -1 solda */
  function adim(en) { var h = en / 4.5, p = Math.pow(10, Math.floor(Math.log(h) / Math.LN10)), k = h / p; return (k < 1.5 ? 1 : k < 2.25 ? 2 : k < 3.5 ? 2.5 : k < 7.5 ? 5 : 10) * p; }
  if (typeof module !== "undefined") { module.exports = { DERSI: DERSI, AV: AV, nokta: nokta, bak: bak, adim: adim, verimde: verimde }; return; }

  /* ---------- sayfa ---------- */
  var kok = document.getElementById("av"), az = { get matches() { return MQ.matches || !!KAYIT.K.az; } }, MQ = matchMedia("(prefers-reduced-motion:reduce)"), NS = "http://www.w3.org/2000/svg", bulunan, no, a, x, durum, deneme, tez, tezler = {}, son = 0, olcu, gosterdi = false;
  if (KAYIT.K.az) document.documentElement.dataset.az = ""; /* css geçişleri de dursun */
  try { bulunan = JSON.parse(localStorage.getItem("ep-av")); } catch (e) { bulunan = null; } if (!Array.isArray(bulunan)) bulunan = [];
  function n(ad, sinif, yazi) { var e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; }
  function g(ad, o, yazi) { var e = document.createElementNS(NS, ad), i; for (i in o) e.setAttribute(i, o[i]); if (yazi != null) e.textContent = yazi; return e; }
  /* yeni gelen düğme ilk yarım saniyede ve basılı tutulan Enter'da çalışmaz: çift tık bir ekranı atlatmasın */
  function dugme(yazi, f, sinif) { var d = n("button", "dugme" + (sinif ? " " + sinif : ""), yazi), t0 = performance.now(); d.type = "button"; d.onclick = function () { if (performance.now() - t0 > 500) f(); }; d.addEventListener("keydown", function (e) { if (e.repeat && e.key === "Enter") e.preventDefault(); }); return d; }
  function sayi(v, b) { return D.yaz(v, b); }
  function bul(s) { return kok.querySelector(s); }

  function ac(i) {
    no = i; a = AV[no]; x = a.x > 0.6 ? 0.2 : 0.8; if (a.id === "guc") x = 0.12; durum = 0; deneme = 0; var o = D.MOTOR[a.m], sol = n("section", "sor"), h = n("h1", "", a.s), sag = n("section", "tablo"), c = n("canvas", "motor"), alt = n("div", "alt"), s = g("svg", { "class": "egri", role: "slider", tabindex: 0, "aria-label": "Tork", "aria-valuemin": 0, "aria-valuemax": 100 });
    h.tabIndex = -1; c.setAttribute("aria-hidden", "true"); var ad = n("p", "ad"); ad.append(n("b", "", o.ad), n("span", "", no + 1 + " / " + AV.length)); var d = n("p", "neden", a.b || "Çizgiyi eğride kaydır, bulduğun yere bırak."); d.setAttribute("role", "status");
    sol.append(ad, h, c); alt.append(d, dugme("Burası", birak, "bak")); sag.append(s, n("dl", "okuma")); kok.className = "avda"; kok.replaceChildren(KAYIT.ust("veri-avi.html", "index.html"), sol, sag, alt); scrollTo(0, 0);
    tez = window.CIZIM ? tezler[a.m] = tezler[a.m] || CIZIM.tezgah(a.m) : null; boyut(); surukle(s); h.focus({ preventScroll: true }); TERIMLE(h); TERIMLE(d); if (!no && !gosterdi) goster();
  }
  /* ilk avda çizgi bir kez kendiliğinden gidip gelir; dokununca durur */
  function goster() { var bu = a, bas = x, t0 = 0, hiz = x; gosterdi = true; if (az.matches) return; requestAnimationFrame(function kay(z) { t0 = t0 || z; var u = (z - t0 - 700) / 1900; if (a !== bu || durum || deneme || x !== hiz) return; x = hiz = u >= 1 ? bas : bas - 0.22 * Math.pow(Math.sin(PI * Math.max(0, u)), 2); imlec(); if (u < 1) requestAnimationFrame(kay); }); }
  function guclu() { return !a.o && a.c.indexOf("guc") < 0; } /* bulununca güç eğrisi de çizilir */
  function boyut() {
    var s = bul(".egri"), c = bul("canvas"), k = Math.min(2, devicePixelRatio || 1); if (!s) return; c.width = Math.max(1, c.clientWidth * k); c.height = Math.max(1, c.clientHeight * k); if (tez) tez.ciz(c);
    var w = s.clientWidth, h = s.clientHeight, dar = w < 560, L = dar ? 50 : 66, R = a.c.length > 1 ? (dar ? 46 : 60) : 18; olcu = { w: w, h: h, l: L, r: w - R, u: 34, a: h - 60 }; s.setAttribute("viewBox", "0 0 " + w + " " + h); ciz();
  }
  function X(t) { return olcu.l + (olcu.r - olcu.l) * t; } function Y(t) { return olcu.a - (olcu.a - olcu.u) * t; }
  function tavan(ad) { var o = D.MOTOR[a.m]; return ad === "devir" ? o.w0 * 1.06 : ad === "akim" ? o.is * 1.06 : nokta(a.m, 0.5).guc * 1.12; }
  function yol(ad, u) { var p = "", i, k = Math.max(1, Math.round(60 * (u == null ? 1 : u))); for (i = 0; i <= k; i++) p += (i ? "L" : "M") + X(i / 60).toFixed(1) + " " + Y(nokta(a.m, i / 60)[ad] / tavan(ad)).toFixed(1); return p; }
  function ciz() {
    var s = bul(".egri"), o = D.MOTOR[a.m], b = { devir: "dev/dk", akim: "A", guc: "W" }, i, v, ts = adim(o.ts); s.replaceChildren();
    a.c.forEach(function (ad, k) { var t = tavan(ad), h = adim(t); for (v = 0; v <= t; v += h) { if (!k) s.append(g("line", { x1: olcu.l, x2: olcu.r, y1: Y(v / t), y2: Y(v / t), "class": "izgara" })); s.append(g("text", { x: k ? olcu.r + 8 : olcu.l - 8, y: Y(v / t) + 5, "text-anchor": k ? "start" : "end", "class": "s-" + ad }, String(Math.round(v)))); } s.append(g("text", { x: k ? olcu.w - 2 : 2, y: 16, "text-anchor": k ? "end" : "start", "class": "bas s-" + ad }, ({ devir: "Devir, ", akim: "Akım, ", guc: "Güç, " })[ad] + b[ad])); });
    if (no) for (v = 0; v <= o.ts * 1.0001; v += ts) s.append(g("text", { x: X(v / o.ts), y: olcu.a + 34, "text-anchor": "middle" }, String(+v.toFixed(2)).replace(".", ","))); s.append(g("text", { x: (olcu.l + olcu.r) / 2, y: olcu.a + 55, "text-anchor": "middle", "class": "bas" }, no ? "Tork, N·m" : "Yük azdan çoğa →"));
    if (durum) { var sol = Math.max(0, a.x - a.tol), sg = Math.min(1, a.x + a.tol); s.prepend(g("rect", { x: X(sol), y: olcu.u, width: X(sg) - X(sol), height: olcu.a - olcu.u, "class": "bant" })); if (guclu()) s.append(g("path", { d: yol("guc"), "class": "c-guc ek", pathLength: 1 })); }
    a.c.forEach(function (ad) { s.append(g("path", { d: yol(ad), "class": "c-" + ad })); });
    s.append(g("line", { "class": "imlec", y1: olcu.u - 8, y2: olcu.a })); a.c.concat(durum && guclu() ? ["guc"] : []).forEach(function (ad) { if (ad !== "guc" || !durum || a.c.indexOf("guc") >= 0) s.append(g("line", { "class": "kilavuz", "data-k": ad })); s.append(g("circle", { r: 8, "class": "n-" + ad, "data-n": ad })); }); s.append(g("circle", { "class": "tutamak", r: 17, cy: olcu.a })); s.append(g("path", { "class": "ok" })); imlec();
  }
  function imlec() {
    var s = bul(".egri"), p = nokta(a.m, x), i = s.querySelector(".imlec"), cx = X(x), r = bul(".okuma"), l; i.setAttribute("x1", cx); i.setAttribute("x2", cx); s.querySelector(".tutamak").setAttribute("cx", cx); s.querySelector(".ok").setAttribute("d", "M" + (cx - 4) + " " + (olcu.a - 5) + "l-5 5 5 5M" + (cx + 4) + " " + (olcu.a - 5) + "l5 5-5 5");
    Array.prototype.forEach.call(s.querySelectorAll("[data-n]"), function (e) { e.setAttribute("cx", cx); e.setAttribute("cy", Y(p[e.dataset.n] / tavan(e.dataset.n))); });
    Array.prototype.forEach.call(s.querySelectorAll("[data-k]"), function (e) { var y = Y(p[e.dataset.k] / tavan(e.dataset.k)), sagda = a.c.indexOf(e.dataset.k) === 1; e.setAttribute("x1", cx); e.setAttribute("x2", sagda ? olcu.r : olcu.l); e.setAttribute("y1", y); e.setAttribute("y2", y); });
    /* aranan şey bulunana kadar yalnız tork yazar: cevap eksenden okunur */
    l = [["Tork", sayi(p.tork, "N·m")]].concat(durum ? [["Devir", sayi(p.devir, "dev/dk")], ["Akım", sayi(p.akim, "A")], a.id === "verim" ? ["Verim", "%" + Math.round(p.verim * 100)] : ["Güç", sayi(p.guc, "W")]] : [["Devir", "?"], ["Akım", "?"], [a.id === "verim" ? "Verim" : "Güç", "?"]]);
    if (!no && !durum) l[1][1] = sayi(Math.round(p.devir / 100) * 100, "dev/dk"); /* ilk avda hız canlı yazar */ if (a.o) l = l.filter(function (q) { return a.o.indexOf(q[0]) >= 0; }); r.style.gridTemplateColumns = a.o ? "repeat(" + l.length + ",1fr)" : "";
    r.replaceChildren.apply(r, l.map(function (q) { var d = n("div"); d.append(n("dt", "", q[0]), n("dd", "", q[1])); return d; })); s.setAttribute("aria-valuenow", Math.round(x * 100)); s.setAttribute("aria-valuetext", sayi(p.tork, "N·m") + (a.c.indexOf("devir") >= 0 ? ", devir " + Math.round(p.devir / 100) * 100 : "") + (a.c.indexOf("akim") >= 0 ? ", akım " + Math.round(p.akim) + " amper" : "") + (a.c.indexOf("guc") >= 0 ? ", güç " + Math.round(p.guc) + " vat" : ""));
  }
  function koy(v) { if (durum) return; x = Math.max(0, Math.min(1, v)); imlec(); if (az.matches && tez) tez.ciz(bul("canvas")); }
  function surukle(s) {
    var tut = false; function git(e) { var b = s.getBoundingClientRect(); koy((e.clientX - b.left - olcu.l) / (olcu.r - olcu.l)); }
    s.addEventListener("pointerdown", function (e) { if (durum) return; tut = true; s.setPointerCapture(e.pointerId); git(e); }); s.addEventListener("pointermove", function (e) { if (tut) git(e); }); ["pointerup", "pointercancel"].forEach(function (t) { s.addEventListener(t, function () { tut = false; }); });
    s.addEventListener("keydown", function (e) { var h = { ArrowLeft: -0.01, ArrowDown: -0.01, ArrowRight: 0.01, ArrowUp: 0.01, PageDown: -0.1, PageUp: 0.1 }[e.key]; if (h) { e.preventDefault(); koy(x + h * (e.shiftKey ? 5 : 1)); } else if (e.key === "Home" || e.key === "End") { e.preventDefault(); koy(e.key === "Home" ? 0 : 1); } else if (e.key === "Enter" && !durum) { e.preventDefault(); if (!e.repeat) birak(); } });
  }
  function birak() {
    var y = bak(a, x), d = bul(".neden"), alt = bul(".alt"); if (!y) return buldu(true); TINI.cal("yanlis"); deneme++; d.textContent = Math.abs(x - a.x) < a.tol * 2.5 ? (y > 0 ? "Çok yaklaştın, biraz sağa." : "Çok yaklaştın, biraz sola.") : y > 0 ? "Daha sağda, yük daha fazla." : "Daha solda, yük daha az.";
    if (!alt.querySelector(".goster")) alt.insertBefore(dugme("Göster", function () { buldu(false); }, "ikinci goster"), alt.lastChild);
  }
  /* derse gider; geri dönünce kaldığı yerden sürer */
  function dersi(id, sonra) { var d = DERSI[id], l; if (!d) return ""; l = n("a", "dersi", "Dersi: " + d[1]); l.href = "ders.html#" + d[0]; l.onclick = function () { history.replaceState({ sonra: sonra }, ""); }; return l; }
  function donus() { var s = history.state && history.state.sonra; if (s != null) history.replaceState(null, ""); return s; }
  function buldu(kendi) {
    var bu = a, ilk = x, t0 = performance.now(), d = bul(".neden"), alt = bul(".alt"), p; durum = 1; if (kendi) TINI.cal("dogru"); if (bulunan.indexOf(a.id) < 0 && kendi) { bulunan.push(a.id); try { localStorage.setItem("ep-av", JSON.stringify(bulunan)); } catch (e) { /* saklanamazsa oyun yine sürer */ } }
    if (az.matches) x = a.x; ciz(); if (x !== a.x) requestAnimationFrame(function kay(z) { var u = Math.min(1, Math.max(0, (z - t0) / 500)); u = 1 - Math.pow(1 - u, 3); if (a !== bu || !durum) return; x = ilk + (a.x - ilk) * u; imlec(); if (u < 1) requestAnimationFrame(kay); });
    p = nokta(a.m, a.x); d.replaceChildren(n("b", "", kendi ? "Buldun. " : "Burasıydı. "), a.n + " ", dersi(a.id, no + 1)); TERIMLE(d); bul(".egri").setAttribute("aria-disabled", "true");
    var k = D.KAYNAK[D.MOTOR[a.m].k], q = n("details", "kaynak"), ic = n("div"), l = n("a", "", k[0]); l.href = k[1]; l.target = "_blank"; l.rel = "noopener"; q.append(n("summary", "", "Kaynak")); ic.append(l, n("p", "", (a.k ? a.k + " Bu model " + (a.id === "verim" ? "%" + String((p.verim * 100).toFixed(1)).replace(".", ",") : sayi(a.id === "cim200" ? nokta("cim", 0.5).guc : p.guc, "W")) + " verir. " : "") + "Eğri, üreticinin 12 V’taki dört sayısından düz çizgilerle çizilir; gerçek motor biraz farklı davranır.")); q.append(ic);
    var g2 = alt.querySelector(".goster"), ileri = dugme(no + 1 < AV.length ? "Sıradaki av" : "Bitir", function () { if (no + 1 < AV.length) ac(no + 1); else bitti(); }, "bak"); if (g2) g2.remove(); alt.querySelector(".bak").replaceWith(q, ileri); boyut(); ileri.focus({ preventScroll: true });
  }
  function bitti() {
    TINI.cal("bitti"); var h = n("h1", "", "Eğri artık elinde"), l = n("ul", "avlar"), alt = n("div", "alt"); h.tabIndex = -1; a = null; tez = null; AV.forEach(function (v, i) { var li = n("li"), b = n("button", "", v.s); b.type = "button"; b.prepend(n("b", "", D.MOTOR[v.m].ad)); b.onclick = function () { ac(i); }; li.append(b); l.append(li); });
    alt.append(dugme("Baştan oyna", function () { ac(0); }, "bak")); kok.className = "bitti"; kok.replaceChildren(KAYIT.ust("veri-avi.html", "index.html"), h, n("p", "", "Yeni bir motorun veri sayfasında da aynı dört sayıyı ara: boşta devir, durma torku, durma akımı, boşta akım."), l, alt); scrollTo(0, 0); h.focus({ preventScroll: true });
  }
  requestAnimationFrame(function don(z) { requestAnimationFrame(don); var dt = Math.min(0.05, (z - son) / 1000 || 0), c; son = z; if (!tez || document.hidden || az.matches || !a) return; c = bul("canvas"); if (!c) return; tez.don(-nokta(a.m, x).devir / 60 * 2 * PI * dt / 60); tez.ciz(c); }); /* 60 kat yavaş */
  addEventListener("resize", function () { if (a) boyut(); });
  window.AV_DENEME = { ac: ac, koy: koy, birak: birak, AV: AV };
  var ilk = AV.findIndex(function (v) { return bulunan.indexOf(v.id) < 0; }); function basla() { var s = donus(); if (s != null) return s < AV.length ? ac(s) : bitti(); ac(ilk < 0 ? 0 : ilk); } (document.fonts && document.fonts.load ? document.fonts.load("600 20px 'IBM Plex Sans'") : Promise.resolve()).then(basla, basla);
})();
