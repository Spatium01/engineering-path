/* Yüz parça üret: mil ile delik arasındaki boşluk ve makine ayarlanır, 100 parça üretilir, uyan ve uymayan yığılır.
   Model: parçanın boşluğu = verilen boşluk + makinenin kayması + yayılım × normal dağılan sayı. 0'ın altı takılmaz, sınırın üstü boldur.
   Kaynaklı: prototip sınıfı (masaüstü) 3B yazıcı ±0,5 mm, frezede metal (6–30 mm) ±0,1 mm. Örnek kabul: ± sınırı yayılımın üç katı sayılır, mil tam ölçüsündedir; boşluk sınırları ve 0,2 mm kayma örnek değerdir.
   Tohumlar sabittir: aynı ayar hep aynı sonucu verir. Biten işler "ep-parca" kaydında durur. */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var KAYNAK = [["Protolabs Network, üretim standartları", "https://www.hubs.com/manufacturing-standards/"], ["Protolabs Network, ISO 2768 ile CNC toleransı", "https://www.hubs.com/knowledge-base/cnc-machining-iso-based-tolerances-and-finishes/"]]; /* 2026-12-29'da okundu */
  var MAKINE = { yazici: { ad: "3B yazıcı", t: 0.5 }, freze: { ad: "Freze", t: 0.1 } }, HEDEF = 95, ADET = 100, GOZ = 16, EGIM = 0.34;
  /* B: boşluk sınırı (mm), m: seçilebilen makineler, kay: makinenin her delikteki kayması, ilk: başlangıç boşluğu, iz: karşılaştırma için arkada soluk duran makine */
  var IS = [
    { id: "tam", s: "Delik tam mil kadar. Üret, kaçının uyduğunu gör.", tohum: 4, B: 0.3, m: ["freze"], ilk: 0, adim: 0.01, n: "Makine her deliği biraz farklı keser. Boşluk 0 iken yarıya yakını dar çıkar; küçük bir pay hepsini kurtarır." },
    { id: "yazici", s: "Aynı deliği 3B yazıcı basıyor. Sınır bu kez 1 mm.", tohum: 9, B: 1, m: ["yazici"], iz: "freze", ilk: 0.1, adim: 0.02, n: "Soluk yığın aynı boşlukta frezenin. Yazıcınınki çok daha geniş; bu yüzden basılan deliğe daha çok pay verilir." },
    { id: "dar", s: "Boşluk 0,2 mm’yi geçmesin. Hangi makine?", tohum: 16, B: 0.2, m: ["yazici", "freze"], ilk: 0.1, adim: 0.01, n: "Yazıcının yığını bu aralığa sığmaz, boşluğu değiştirmek yetmez. Dar iş için dar yayılan makine gerekir." },
    { id: "kayik", s: "Bu yazıcı her deliği 0,2 mm dar basıyor.", tohum: 25, B: 1, m: ["yazici"], kay: -0.2, ilk: 0.4, adim: 0.02, n: "Yığın olduğu gibi kaydı, genişliği değişmedi. Kaymayı ölçüp çizime eklersin; yayılımı ekleyemezsin." },
    { id: "sinir", s: "Sınır 0,76 mm. Yazıcı buna yeter mi?", tohum: 31, B: 0.76, m: ["yazici", "freze"], ilk: 0.16, adim: 0.02, n: "Yazıcıyla da olur ama yalnız yığını tam ortalarsan. Freze rahat uyar, yazıcıda pay kalmaz." }
  ];
  /* sonucun altındaki tek ders bağlantısı; konusunu gerçekten işleyen ders yoksa yazılmaz */
  var DERSI = { tam: ["c07l02", "Sıkı mı, boş mu?"], yazici: ["c07l01", "Tam ölçü yoktur"], dar: ["c07l01", "Tam ölçü yoktur"], kayik: ["c07l01", "Tam ölçü yoktur"], sinir: ["c07l01", "Tam ölçü yoktur"] };
  function normal(t) { function r() { t = t + 0x6D2B79F5 | 0; var q = Math.imul(t ^ t >>> 15, 1 | t); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; } return function () { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); }; }
  function uret(o, m, bosluk) {
    var z = normal(o.tohum * 2 + (m === "freze" ? 1 : 0)), p = [], say = { girmez: 0, uyar: 0, bol: 0 }, goz = [], i, b, t, g; for (i = 0; i < GOZ; i++) goz.push(0);
    for (i = 0; i < ADET; i++) { b = bosluk + (o.kay || 0) + MAKINE[m].t / 3 * z(); t = b < 0 ? "girmez" : b > o.B ? "bol" : "uyar"; g = Math.max(0, Math.min(GOZ - 1, Math.floor((b / o.B + 0.5) * GOZ / 2))); if (t === "uyar") g = Math.max(4, Math.min(11, g)); else if (t === "bol") g = Math.max(12, g); p.push({ b: b, t: t, g: g, y: goz[g]++ }); say[t]++; }
    return { p: p, say: say, goz: goz, oldu: say.uyar >= HEDEF };
  }
  /* bir parçanın yığındaki kalınlığı (göz birimi); en: en uzun yığın */
  function kalin(o, en) { return Math.min(0.3, ((o.taban - o.kafa * o.b * 1.7 - 22) / o.b / Math.cos(EGIM) - 0.6) / en); }
  function enCok(l) { return Math.max.apply(null, l); }
  function mm(v) { return v.toFixed(2).replace(".", ",") + " mm"; }
  if (typeof module !== "undefined") { module.exports = { DERSI: DERSI, IS: IS, MAKINE: MAKINE, KAYNAK: KAYNAK, HEDEF: HEDEF, ADET: ADET, GOZ: GOZ, normal: normal, uret: uret, mm: mm }; return; }

  /* ---------- çizim: tek WebGL çizici iki tuvale kopyalanır ---------- */
  var az = { get matches() { return MQ.matches || !!KAYIT.K.az; } }, MQ = matchMedia("(prefers-reduced-motion:reduce)"), PI = Math.PI;
  var CIZ = (function () {
    var T = window.THREE, r; if (!T) return null; try { r = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.55; r.setClearColor(0, 0);
    var Q = Parts, G = EP.group, ort = ISIK(r); function sahne() { var s = new T.Scene(), g = new T.DirectionalLight(0xffffff, 1.7); s.environment = ort; g.position.set(-4, 8, 7); s.add(g); return s; }
    function levha(k, kal, rad) { var o = Q.plate(Q.hole(Q.rr(k, k, k * 0.14), 0, 0, rad), kal, Q.alu("#d9d5d3"), kal * 0.12, 40); o.rotation.x = -PI / 2; return G(o); }
    /* yakından bir parça */
    var ys = sahne(), yk = new T.PerspectiveCamera(20, 1, 0.1, 100), mil = Q.rod(0.87, 2.6, Q.steel("#8f8a88"), "y", 48), dip = Q.rod(0.89, 0.02, Q.plastic("#171212"), "y", 48); dip.position.y = -0.36; yk.layers.enable(1); ys.add(levha(2.7, 0.7, 0.8), dip, mil); mil.position.y = 0.55;
    /* üretim: gözler x = 0..16, yığın y = 0'dan yukarı */
    var us = sahne(), uk = new T.OrthographicCamera(0, 1, 1, 0, -200, 200), renk = { ham: "#cfcac8", girmez: "#d9483f", uyar: "#5fa880", bol: "#f0a91c" }, k, acik = EP.col("#f1eeec"), koyu = EP.col("#3a2020"); for (k in renk) renk[k] = EP.col(renk[k]); uk.layers.enable(1); uk.position.set(0, Math.sin(EGIM), Math.cos(EGIM)); uk.lookAt(0, 0, 0);
    function coklu(geo, m) { var o = new T.InstancedMesh(geo, m, ADET); o.frustumCulled = false; us.add(o); return o; }
    var pg = new T.ExtrudeGeometry(Q.hole(Q.rr(0.9, 0.9, 0.14), 0, 0, 0.27), { depth: 1, bevelEnabled: false, curveSegments: 14 }); pg.rotateX(-PI / 2); var plaka = coklu(pg, new T.MeshStandardMaterial({ roughness: 0.45, metalness: 0.25 })), mg = new T.CylinderGeometry(0.27, 0.27, 1, 18); mg.translate(0, 0.5, 0); var miller = coklu(mg, new T.MeshStandardMaterial({ roughness: 0.4, metalness: 0.2 }));
    var kafa = { yazici: G(Q.put(Q.box(1.7, 1, 1.1, Q.plastic("#3a3536")), 0, 1.05, 0), Q.put(Q.box(1.2, 0.36, 0.9, Q.alu()), 0, 0.68, 0), Q.put(EP.mesh(new T.CylinderGeometry(0.34, 0.08, 0.55, 24), Q.steel("#d9a63a")), 0, 0.4, 0)), freze: G(Q.put(Q.rod(0.72, 1.1, Q.alu(), "y", 32), 0, 1.5, 0), Q.put(EP.mesh(new T.CylinderGeometry(0.5, 0.3, 0.4, 24), Q.steel("#8f8a88")), 0, 0.78, 0), Q.put(Q.rod(0.14, 0.7, Q.steel("#d9b36a"), "y", 16), 0, 0.42, 0)) }; for (k in kafa) us.add(kafa[k]);
    var o3 = new T.Object3D(), ara = new T.Color(), sifir = new T.Matrix4().makeScale(0, 0, 0);
    function kopya(s, kam, cv) { var w = cv.width, h = cv.height, x = cv.getContext("2d"); r.setSize(w, h, false); r.render(s, kam); x.clearRect(0, 0, w, h); x.drawImage(r.domElement, 0, 0); }
    return {
      yakin: function (cv, oran) { var c = 1 - 0.32 * oran; mil.scale.set(c, 1, c); yk.aspect = cv.width / cv.height; var R = 2.25 / Math.tan(10 * PI / 180) / Math.min(1, yk.aspect); yk.position.set(0.32 * R, 0.62 * R, 0.72 * R); yk.lookAt(0, 0.35, 0); yk.updateProjectionMatrix(); kopya(ys, yk, cv); return [[0, 1.15, 0.8], [0, -0.05, 1.36]].map(function (p) { var v = new T.Vector3().fromArray(p).project(yk); return [(v.x + 1) / 2, (1 - v.y) / 2]; }); },
      /* o: olcu(), u: üretim ya da null, sure: geçen saniye */
      uretim: function (cv, o, u, m, sure) {
        var b = o.b, tepe = (o.taban - o.kafa * b * 1.7 - 22) / b / Math.cos(EGIM), kal, i, p, s, e, inen = 0, x, y, c; uk.left = -o.sol / b; uk.right = uk.left + o.w / b; uk.top = o.taban / b; uk.bottom = uk.top - o.h / b; uk.updateProjectionMatrix();
        for (k in kafa) { kafa[k].visible = k === m; kafa[k].scale.setScalar(o.kafa); kafa[k].position.set(GOZ / 2, tepe + 0.1, 0); } if (u) kal = kalin(o, u.en);
        for (i = 0; i < ADET; i++) {
          p = u && u.p[i]; s = p ? Math.min(1, (sure - i * 0.028) / 0.6) : -1; if (s <= 0) { plaka.setMatrixAt(i, sifir); miller.setMatrixAt(i, sifir); miller.setColorAt(i, acik); plaka.setColorAt(i, renk.ham); continue; }
          e = 1 - Math.pow(1 - s, 2.2); x = GOZ / 2 + (p.g + 0.5 - GOZ / 2) * e; y = tepe + (p.y * kal - tepe) * s * s; o3.position.set(x, y, 0); o3.rotation.set((1 - s) * 2.2, 0, (1 - s) * (p.g < 8 ? 2.6 : -2.6)); o3.scale.set(1, kal * 0.88, 1); o3.updateMatrix(); plaka.setMatrixAt(i, o3.matrix);
          c = p.t === "uyar" ? 1 : 0.55; o3.scale.set(c, kal * 0.92, c); o3.updateMatrix(); miller.setMatrixAt(i, o3.matrix); miller.setColorAt(i, p.t === "girmez" ? koyu : acik); /* takılmayanda dar delik, uyanda dolu mil, bolda ince mil */ plaka.setColorAt(i, s < 1 ? renk.ham : p.y % 2 ? ara.copy(renk[p.t]).multiplyScalar(0.72) : renk[p.t]); if (s >= 1) inen++;
        }
        plaka.instanceMatrix.needsUpdate = miller.instanceMatrix.needsUpdate = true; plaka.instanceColor.needsUpdate = miller.instanceColor.needsUpdate = true; kopya(us, uk, cv); return inen;
      }
    };
  })();

  /* ---------- sayfa ---------- */
  var kok = document.getElementById("yuz"), NS = "http://www.w3.org/2000/svg", biten, no, a, m, bosluk, sonuc, sure, olcu, TOPLAM = ADET * 0.028 + 0.65, HEDEFYAZI = "Hedef: 100 parçadan en az 95’i uysun.", AD = { girmez: "Takılmaz", uyar: "Uyar", bol: "Bol" };
  try { biten = JSON.parse(localStorage.getItem("ep-parca")); } catch (e) { biten = null; } if (!Array.isArray(biten)) biten = [];
  function n(ad, sinif, yazi) { var e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; }
  function g(ad, o, yazi) { var e = document.createElementNS(NS, ad), i; for (i in o) e.setAttribute(i, o[i]); if (yazi != null) e.textContent = yazi; return e; }
  function dugme(yazi, f, sinif) { var d = n("button", "dugme" + (sinif ? " " + sinif : ""), yazi); d.type = "button"; d.onclick = f; return d; }
  function bul(s) { return kok.querySelector(s); }
  function sapma(k) { return "sapma ± " + String(MAKINE[k].t).replace(".", ",") + " mm"; }

  /* düğmeler yer değiştirince ilk yarım saniyedeki tık ve basılı tutulan tuş sayılmaz: çift tık sonucu atlamasın */
  var degisti = 0; function taze() { degisti = performance.now(); }
  kok.addEventListener("click", function (e) { if (e.target.closest(".alt .dugme") && performance.now() - degisti < 500) { e.preventDefault(); e.stopPropagation(); } }, true);
  kok.addEventListener("keydown", function (e) { if (e.repeat && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); } }, true);

  function ac(i) {
    taze(); no = i; a = IS[no]; m = a.m[0]; bosluk = a.ilk; sonuc = null; sure = 0;
    var sol = n("section", "sor"), h = n("h1", "", a.s), ad = n("p", "ad"), yk = n("div", "yakin"), yc = n("canvas"), or = n("section", "uretim"), uc = n("canvas"), ay = n("section", "duzen"), l = n("label"), r = n("input"), mk = n("div", "makine"), alt = n("div", "alt"), d = n("p", "neden", no ? HEDEFYAZI : "Mil deliğe girecek. Önce Üret’e bas, sonra boşluğu artırıp yeniden dene. " + HEDEFYAZI);
    h.tabIndex = -1; d.setAttribute("role", "status"); ad.append(n("b", "", "100 parça"), n("span", "", no + 1 + " / " + IS.length)); [yc, uc].forEach(function (c) { c.setAttribute("aria-hidden", "true"); }); yk.append(yc, n("span", "", "mil"), n("span", "", "delik")); sol.append(ad, h, yk); or.append(g("svg", { "aria-hidden": "true" }), uc);
    r.type = "range"; r.id = "bosluk"; r.min = 0; r.max = a.B; r.step = a.adim; r.value = bosluk; r.oninput = function () { bosluk = +r.value; ayarla(); }; l.htmlFor = "bosluk"; l.append("Boşluk (delik − mil)", n("output"));
    if (a.m.length > 1) a.m.forEach(function (k) { var b = n("button", "", MAKINE[k].ad); b.type = "button"; b.dataset.m = k; b.append(n("small", "", sapma(k))); b.onclick = function () { if (m === k) return; m = k; sonuc = null; bul(".neden").textContent = HEDEFYAZI; bul(".bak").textContent = "Üret"; ayarla(); ciz(); }; mk.append(b); }); else { var p = n("p", "", MAKINE[m].ad); p.append(n("small", "", sapma(m))); mk.append(p); }
    ay.append(l, r, mk); alt.append(d, dugme("Üret", baslat, "bak")); kok.className = "yuz"; kok.replaceChildren(KAYIT.ust("yuz-parca.html", "index.html"), sol, or, ay, alt); scrollTo(0, 0); ayarla(); boyut(); h.focus({ preventScroll: true }); TERIMLE(d); TERIMLE(mk);
  }
  function ayarla() { bul("output").textContent = mm(bosluk); bul("input").setAttribute("aria-valuetext", mm(bosluk)); Array.prototype.forEach.call(kok.querySelectorAll("[data-m]"), function (b) { b.setAttribute("aria-pressed", String(b.dataset.m === m)); }); yakin(); }
  function yakin() { var k = bul(".yakin"), y; if (!CIZ || !k || !k.clientHeight) return; y = CIZ.yakin(k.firstChild, bosluk / a.B); Array.prototype.forEach.call(k.querySelectorAll("span"), function (e, i) { e.style.left = y[i][0] * 100 + "%"; e.style.top = y[i][1] * 100 + "%"; }); }
  function boyut() {
    var k = Math.min(2, devicePixelRatio || 1); Array.prototype.forEach.call(kok.querySelectorAll("canvas"), function (c) { c.width = Math.max(2, Math.round(c.clientWidth * k)); c.height = Math.max(2, Math.round(c.clientHeight * k)); });
    var o = bul(".uretim"), w = o.clientWidth, h = o.clientHeight, sol = w < 560 ? 6 : 16, b = (w - 2 * sol) / GOZ; olcu = { w: w, h: h, sol: sol, b: b, taban: h - 34 - b * 0.3, kafa: Math.min(2.2, Math.min(w < 560 ? 32 : 46, h * 0.12) / b) }; yakin(); ciz();
  }
  /* bölgeler ve sayılar altta (svg), parçalar üstte (tuval) */
  function ciz() {
    var s = bul(".uretim svg"), o = olcu, x = function (v) { return o.sol + v * o.b; }; s.setAttribute("viewBox", "0 0 " + o.w + " " + o.h); s.replaceChildren();
    [["girmez", 0, 4], ["uyar", 4, 12], ["bol", 12, 16]].forEach(function (q) { var l = q[1] ? x(q[1]) : 0, r = q[2] < 16 ? x(q[2]) : o.w, ort = q[0] === "uyar" ? (l + x(8) - 0.85 * o.kafa * o.b) / 2 : (l + r) / 2; /* ortada makine durur */ s.append(g("rect", { x: l, y: 0, width: r - l, height: o.h, "class": "b-" + q[0] }), g("text", { x: ort, y: 24 }, AD[q[0]]), g("text", { x: ort, y: o.w < 560 ? 50 : 62, "class": "say", "data-t": q[0] }, "")); });
    [4, 12].forEach(function (v) { s.append(g("line", { x1: x(v), x2: x(v), y1: 0, y2: o.h - 28, "class": "sinirc" })); }); [[4, "0"], [8, "boşluk"], [12, mm(a.B)]].forEach(function (q) { s.append(g("text", { x: x(q[0]), y: o.h - 9 }, q[1])); });
    if (sonuc && sonuc.iz) { var iz = sonuc.iz, son = 0; iz.forEach(function (v, i) { if (!v) return; if (v > enCok(iz) * 0.3) son = i; var by = boy(v); s.append(g("rect", { x: x(i), y: o.taban - by, width: o.b, height: by, "class": "iz" })); }); s.append(g("text", { x: x(son + 1) + 6, y: o.taban - boy(enCok(iz)) + 14, "class": "izad" }, MAKINE[a.iz].ad)); }
    kare();
  }
  function boy(v) { return CIZ ? v * kalin(olcu, sonuc.en) * olcu.b * Math.cos(EGIM) : v / sonuc.en * (olcu.taban - 80); }
  function kare() {
    var u = sonuc, inen = u ? ADET : 0, say = { girmez: 0, uyar: 0, bol: 0 }; if (CIZ) inen = CIZ.uretim(bul(".uretim canvas"), olcu, u, m, sure);
    if (u) u.p.slice(0, inen).forEach(function (p) { say[p.t]++; }); Array.prototype.forEach.call(kok.querySelectorAll("[data-t]"), function (e) { e.textContent = u ? say[e.dataset.t] : ""; });
    if (!CIZ) { var s = bul(".uretim svg"); Array.prototype.forEach.call(s.querySelectorAll(".sutun"), function (e) { e.remove(); }); if (u) u.goz.forEach(function (v, i) { var b = boy(v); s.append(g("rect", { x: olcu.sol + i * olcu.b + 2, y: olcu.taban - b, width: olcu.b - 4, height: b, "class": "sutun" })); }); } /* WebGL yoksa düz sütun */
  }
  function kilit(k) { Array.prototype.forEach.call(kok.querySelectorAll(".duzen input,.duzen button"), function (e) { e.disabled = k; }); }
  function baslat() {
    taze();
    var bu = sonuc = uret(a, m, bosluk), iz = a.iz && uret(a, a.iz, bosluk).goz, t0 = 0, d = bul(".bak"); bu.iz = iz; bu.en = Math.max(enCok(bu.goz), iz ? enCok(iz) : 0); if (az.matches || !CIZ) { sure = TOPLAM; return bitir(); } sure = 0; ciz(); kilit(true); d.textContent = "Atla"; d.onclick = function () { sure = TOPLAM; };
    bul(".neden").textContent = "Üretiliyor."; requestAnimationFrame(function don(z) { if (sonuc !== bu) return; t0 = t0 || z - sure * 1000; if (sure < TOPLAM) sure = Math.min(TOPLAM, (z - t0) / 1000); if (sure >= TOPLAM) return bitir(); kare(); requestAnimationFrame(don); });
  }
  /* derse gider; geri dönünce kaldığı yerden sürer */
  function dersi(id, sonra) { var d = DERSI[id], l; if (!d) return ""; l = n("a", "dersi", "Dersi: " + d[1]); l.href = "ders.html#" + d[0]; l.onclick = function () { history.replaceState({ sonra: sonra }, ""); }; return l; }
  function donus() { var s = history.state && history.state.sonra; if (s != null) history.replaceState(null, ""); return s; }
  function bitir() {
    taze();
    var s = sonuc.say, d = bul(".neden"), alt = bul(".alt"); kare(); kilit(false); TINI.cal(sonuc.oldu ? "dogru" : "yanlis");
    if (!sonuc.oldu) { var iki = s.girmez > 4 && s.bol > 4, sigmaz = 2 * 1.96 * MAKINE[m].t / 3 > a.B; /* %95 aralığı sınırdan geniş */ d.replaceChildren(n("b", "", s.uyar + " parça uydu. "), iki ? s.girmez + " tanesi takılmadı, " + s.bol + " tanesi bol. " + (sigmaz ? "Yığın aralığa sığmıyor." : "Yığını ortala.") : s.girmez > s.bol ? s.girmez + " tanesi takılmadı. Boşluğu artır." : s.bol + " tanesi bol kaldı. Boşluğu azalt."); var b = bul(".bak"); b.textContent = "Yeniden üret"; b.onclick = baslat; return boyut(); }
    if (biten.indexOf(a.id) < 0) { biten.push(a.id); try { localStorage.setItem("ep-parca", JSON.stringify(biten)); } catch (e) { /* saklanamazsa oyun yine sürer */ } }
    kilit(true); d.replaceChildren(n("b", "", "Oldu, " + s.uyar + " parça uydu. "), a.n + " ", dersi(a.id, no + 1)); var q = n("details", "kaynak"), ic = n("div"), ileri = dugme(no + 1 < IS.length ? "Sıradaki iş" : "Bitir", function () { if (no + 1 < IS.length) ac(no + 1); else bitti(); }, "bak"); q.append(n("summary", "", "Kaynak")); KAYNAK.forEach(function (k) { var l = n("a", "", k[0]); l.href = k[1]; l.target = "_blank"; l.rel = "noopener"; ic.append(l); });
    ic.append(n("p", "", "± değerleri kaynaktan; ± 0,5 mm prototip sınıfı (masaüstü) 3B yazıcı için, sanayi tipinde ± 0,3 mm. ± sınırı yayılımın üç katı sayıldı. Normal dağılım, boşluk sınırları ve kayma örnek kabuldür. Yakın çizimde boşluk büyütülmüştür. Kendi makinende önce birkaç parça üretip ölç.")); q.append(ic); alt.replaceChildren(d, q, ileri); boyut(); ileri.focus({ preventScroll: true });
  }
  function bitti() {
    TINI.cal("bitti"); var h = n("h1", "", "Beş iş tamam"), l = n("ul", "isler"), alt = n("div", "alt"); h.tabIndex = -1; a = null; sonuc = null; IS.forEach(function (v, i) { var li = n("li"), b = n("button", "", v.m.map(function (k) { return MAKINE[k].ad; }).join(" ya da ") + ", sınır " + mm(v.B)); b.type = "button"; b.prepend(n("b", "", v.s)); b.onclick = function () { ac(i); }; li.append(b); l.append(li); });
    alt.append(dugme("Baştan oyna", function () { ac(0); }, "bak")); kok.className = "bitti"; kok.replaceChildren(KAYIT.ust("yuz-parca.html", "index.html"), h, n("p", "", "Yığının yerini boşlukla, genişliğini makineyle değiştirirsin."), l, alt); scrollTo(0, 0); h.focus({ preventScroll: true });
  }
  addEventListener("resize", function () { if (a) boyut(); });
  window.YUZ_DENEME = { ac: ac, koy: function (v, k) { if (k) { m = k; sonuc = null; ciz(); } bosluk = v; bul("input").value = v; ayarla(); }, uret: function () { bul(".bak").click(); }, bitti: bitti, sonuc: function () { return sonuc; } };
  /* adresin sonuna #dar gibi bir iş adı yazılırsa o iş açılır */
  function basla() { var s = donus(); if (s != null) return s < IS.length ? ac(s) : bitti(); var c = IS.findIndex(function (v) { return "#" + v.id === location.hash; }), i = c >= 0 ? c : IS.findIndex(function (v) { return biten.indexOf(v.id) < 0; }); ac(i < 0 ? 0 : i); }
  (document.fonts && document.fonts.load ? document.fonts.load("600 20px 'IBM Plex Sans'") : Promise.resolve()).then(basla, basla);
})();
