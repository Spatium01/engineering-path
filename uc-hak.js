/* Üç hakkın var: örnek bir robota sekiz iyileştirmeden üçü takılır; ağırlık, akım, yapım süresi ve üç hedefin sonucu aynı anda değişir.
   Kaynaklı: motorların boşta hızı, durma torku ve akımı, motor ağırlıkları (gercek-deger.js), SPARK MAX 113,3 g, MK4i L2 oranı 6,75:1, 6,75 V kesme ve 7,5 V geri gelme.
   Kalan her sayı örnek değerdir: 52 kg robot, 20 saatlik yapım süresi, 0,2 sn kesilme, 8 m yol, 1,1 tutunma, 0,85 verim, akünün 12,5 V'u ve 0,020 Ω'u, akım sınırları, parça ağırlıkları, saatler, top süreleri. */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var DG = typeof require !== "undefined" && typeof module !== "undefined" ? require("./gercek-deger.js") : window.DEGER, MT = DG.MOTOR, LB = 0.45359237, KG0 = 52, YOL = 8, OHM = 0.02, BOS = 12.5, SURE = 20, KES = 6.75, GERI = 7.5;
  /* adresler 2026-12-29'da okundu */
  var KAYNAK = {
    x60: DG.KAYNAK.x60, neo: DG.KAYNAK.neo, max: DG.KAYNAK.max, oran: ["AndyMark, SDS dişli setleri (6,75:1)", "https://andymark.com/products/sds-gear-ratio-kits"],
    cokme: ["WPILib, Systemcore Brownout", "https://docs.wpilib.org/en/stable/docs/software/systemcore-info/systemcore-brownouts.html"]
  };
  /* kg: eklenen ağırlık, sa: yapım süresi, k: kazancı, b: bedeli */
  var KART = [
    { id: "motor", ad: "Kraken sürüş", kg: 4 * (MT.x60.lb * LB - MT.neo.kg - 0.1133), sa: 6, k: "Dört sürüş motoru güçlenir, yüksek hızda da iter.", b: "Sınır koymazsan çok akım çeker." },
    { id: "sinir", ad: "Akım sınırı", kg: 0, sa: 1, k: "Motor başına 45 A sınır aküyü rahatlatır.", b: "Kalkış biraz yavaşlar." },
    { id: "kasa", ad: "Hafif şasi", kg: -5, sa: 12, k: "Saclar boşalır, 5 kg hafifler, çabuk hızlanır.", b: "En uzun süren iş: 12 saat." },
    { id: "kol", ad: "Güçlü kol", kg: 0.9, sa: 6, k: "Toplayıcı kolu çarpınca eğilmez.", b: "0,9 kg ve 6 saat; tur hızlanmaz." },
    { id: "volan", ad: "Ağır volan", kg: 1.2, sa: 4, k: "Volan her topta daha az yavaşlar.", b: "1,2 kg; hızına daha geç çıkar." },
    { id: "atici", ad: "Çift motor", kg: MT.x60.lb * LB + 0.3, sa: 5, k: "Volan her toptan sonra çabuk toparlanır.", b: "Sürerken de 15 A fazladan akım." },
    { id: "depo", ad: "Büyük depo", kg: 2.5, sa: 10, k: "Bir turda 10 yerine 16 top taşır.", b: "2,5 kg ve 10 saat." },
    { id: "kablo", ad: "Sağlam kablo", kg: 0.1, sa: 3, k: "Akü bağlantısı çarpmada gevşemez.", b: "3 saat; tur hızlanmaz." }
  ];
  var DERSI = { motor: ["e06l03", "Gerilim çökmesi"], sinir: ["e06l05", "Akım sınırı"], volan: ["m12l03", "Seri atış"], atici: ["m12l03", "Seri atış"], kablo: ["e10l06", "Sağlam bağlantı"] };
  var ZAYIF = { kol: "toplayıcı kolu", kablo: "akü bağlantısı", gerilim: "gerilim payı" };
  function kart(id) { return KART.find(function (k) { return k.id === id; }); }
  /* sürüş küçük adımlarla hesaplanır: 8 m git, dur, dön; motor torku akımla, akım gerilimle sınırlı */
  function hesap(sec) {
    function v(k) { return sec.indexOf(k) >= 0; } var kg = KG0, sa = 0; sec.forEach(function (k) { kg += kart(k).kg; sa += kart(k).sa; });
    var m = v("motor") ? MT.x60 : MT.neo, L = v("sinir") ? 45 : v("motor") ? 90 : 70, R = 12 / m.is, ke = 12 / (m.w0 * 2 * Math.PI / 60), kt = m.ts / m.is, G = 6.75, r = 0.0508, fren = 1.1 * 9.81, top = v("depo") ? 16 : 10, yan = 20 + (v("atici") ? 15 : 0);
    var x = 0, h = 0, t = 0, kes = 0, V = BOS, en = BOS, say = 0, dt = 0.002, w, I, A;
    while (h * h / (2 * fren) < YOL - x) {
      w = h / r * G; I = 0; A = yan; if (kes > 0) kes -= dt; else { I = Math.max(0, Math.min(L, (V - ke * w) / R)); A += 4 * I * (I * R + ke * w) / V; }
      V += (BOS - A * OHM - V) * 0.3; en = Math.min(en, V); if (V < KES && kes <= 0) { kes = 0.2; say++; } h += Math.min(fren, 4 * I * kt * G * 0.85 / r / kg) * dt; x += h * dt; t += dt;
    }
    var tur = 2 * (t + h / fren), ara = 0.4 * (v("atici") ? 0.6 : 1) * (v("volan") ? 0.7 : 1), don = tur + (v("volan") ? v("atici") ? 0.2 : 0.4 : 0) + top * (0.1 + ara), z = [];
    if (!v("kol")) z.push("kol"); if (!v("kablo")) z.push("kablo"); if (en < GERI) z.push("gerilim");
    return { kg: kg, sa: sa, A: (BOS - en) / OHM, V: en, say: say, tur: tur, atis: 60 / don * top, zayif: z };
  }
  var ILK = hesap([]);
  if (typeof module !== "undefined") { module.exports = { KART: KART, DERSI: DERSI, KAYNAK: KAYNAK, ZAYIF: ZAYIF, ILK: ILK, hesap: hesap, SURE: SURE, KES: KES, GERI: GERI, OHM: OHM, BOS: BOS }; return; }

  var az = { get matches() { return MQ.matches || !!KAYIT.K.az; } }, MQ = matchMedia("(prefers-reduced-motion:reduce)"), PI = Math.PI;
  /* ---------- robot: lib/frc.js'teki şematik robot, 1 birim 25 cm, önü +x ---------- */
  var ROB = (function () {
    var T = window.THREE, r, cv = document.createElement("canvas"); if (!T) return null; try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return null; } cv.setAttribute("aria-hidden", "true");
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.55; r.setClearColor(0, 0);
    var Q = Parts, E = EP, G = E.group, put = Q.put, s = new T.Scene(), kam = new T.PerspectiveCamera(20, 1, 0.1, 100), g = new T.DirectionalLight(0xffffff, 1.7), rob = FRC.robot(), P = rob.userData.parts, w = 1, h = 1, kirli = true; s.environment = ISIK(r); P.bumper.traverse(function (o) { if (o.isMesh && o.material.map && o.geometry.type === "PlaneGeometry") o.visible = false; }); /* örnek robotun numarası yok */ g.position.set(-3, 6, 5); kam.add(g); s.add(kam, rob); kam.layers.enable(1);
    function pl(c, q) { return E.mat(c, { roughness: q == null ? 0.5 : q }); } function cub(q, l, m, ax, x, y, z) { return put(G(Q.rod(q, l, m, ax, 32)), x, y, z); } var MAVI = "#3f7fc8", al = Q.alu("#c4c2c6"), koyu = pl("#4b484c"), YENI = {}, ESKI = {};
    function yeni(k, o) { (YENI[k] = YENI[k] || []).push(o); return o; } function eski(k, o) { (ESKI[k] = ESKI[k] || []).push(o); return o; }
    for (var i = 0; i < 4; i++) P["swerve" + i].children[0].add(yeni("motor", G(cub(0.145, 0.56, pl("#232021", 0.35), "y", -0.12, 0.74, 0.225), cub(0.15, 0.09, pl(MAVI, 0.35), "y", -0.12, 0.9, 0.225), cub(0.11, 0.03, al, "y", -0.12, 1.035, 0.225))));
    var c = document.createElement("canvas"), x = c.getContext("2d"), tx; c.width = 320; c.height = 160; x.fillStyle = MAVI; x.fillRect(0, 0, 320, 160); x.fillStyle = "#fff"; x.font = "700 104px 'IBM Plex Sans',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("45 A", 160, 86); tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding;
    rob.add(yeni("sinir", G(put(E.rbox(0.66, 0.36, 0.1, 0.04, pl(MAVI)), -0.92, 0.86, 0.62), put(new T.Mesh(new T.PlaneGeometry(0.58, 0.29), new T.MeshStandardMaterial({ map: tx, roughness: 0.5 })), -0.92, 1.04, 0.675))));
    [1, -1].forEach(function (k) { /* yan sac: dolu ya da boşaltılmış */
      function sac(bos) { var f = Q.rr(1.5, 0.44, 0.05), a, b, q; for (a = 0; bos && a < 6; a++) { b = -0.52 + a * 0.208; q = new T.Path(); (a % 2 ? [[b - 0.14, 0.16], [b + 0.14, 0.16], [b, -0.12]] : [[b - 0.14, -0.16], [b, 0.12], [b + 0.14, -0.16]]).forEach(function (n, j) { if (j) q.lineTo(n[0], n[1]); else q.moveTo(n[0], n[1]); }); q.closePath(); f.holes.push(q); } return put(G(Q.plate(f, 0.035, bos ? al : koyu, 0.005, 10)), 0.44, 0.72, k * 1.33); }
      rob.add(eski("kasa", sac(0)), yeni("kasa", sac(1)));
      var f = new T.Shape(); [[-0.12, 0.17], [-0.16, -0.05], [0, -0.18], [0.72, -0.7], [1.08, -0.7], [1.18, -0.4], [0.97, -0.24], [0.56, 0.08]].forEach(function (n, j) { if (j) f.lineTo(n[0], n[1]); else f.moveTo(n[0], n[1]); }); f.closePath(); P.intake.add(yeni("kol", put(G(Q.plate(f, 0.09, pl(MAVI, 0.4), 0.012)), 0, 0, k * 0.86)));
    });
    P.intake.add(yeni("kol", cub(0.06, 1.7, pl(MAVI, 0.4), "z", 0.42, 0.02, 0)));
    var bas = P.shooter.userData.head; bas.add(yeni("volan", put(G(Q.lathe([[0.05, -0.05], [0.24, -0.05], [0.26, -0.08], [0.4, -0.08], [0.41, -0.06], [0.41, 0.06], [0.4, 0.08], [0.26, 0.08], [0.24, 0.05], [0.05, 0.05]], Q.steel("#b9b4b2"), 48, "z"), cub(0.1, 0.13, pl(MAVI), "z", 0, 0, 0)), 0, 0.51, -0.5)));
    bas.add(yeni("atici", G(cub(0.135, 0.44, pl("#232021", 0.35), "z", 0.2, 0.28, 0.58), cub(0.14, 0.08, pl(MAVI, 0.35), "z", 0.2, 0.28, 0.7), cub(0.1, 0.02, al, "z", 0.2, 0.28, 0.81))));
    var d = yeni("depo", new T.Group()), top = new T.IcosahedronGeometry(0.28, 3); [1, -1].forEach(function (k) { [-0.25, 1.12].forEach(function (q) { d.add(put(Q.tube(0.08, 0.6, 0.08, { c: MAVI, p: 0.17 }), q, 1.84, k * 1.24)); }); d.add(put(Q.tube(1.45, 0.08, 0.08, { c: MAVI, p: 0.17 }), 0.435, 2.42, k * 1.24), FRC.clear(1.36, 0.56, 0.02, 0.425, 2.13, k * 1.175)); }); d.add(put(Q.tube(0.08, 0.08, 2.4, { c: MAVI, p: 0.17 }), 1.12, 2.42, 0), put(Q.tube(0.08, 0.08, 2.4, { c: MAVI, p: 0.17 }), -0.25, 2.42, 0), FRC.clear(0.02, 0.56, 2.36, 1.12, 2.13, 0), FRC.clear(0.02, 0.56, 2.36, -0.2, 2.13, 0));
    for (i = 0; i < 6; i++) d.add(E.mesh(top, pl("#fbbf24", 0.75), 0.14 + (i % 2) * 0.6, 2.05 + (i % 3) * 0.04, (Math.floor(i / 2) - 1) * 0.68)); rob.add(d);
    /* akü kablosu: sarkan ya da bağlı */
    rob.add(eski("kablo", G(Q.cable([[-0.88, 0.86, 0.2], [-1.2, 1.25, 0.5], [-1.75, 1.15, 0.75], [-1.92, 0.8, 1.0], [-1.6, 0.72, 1.3], [-1.1, 0.5, 1.1]], 0.035, "#d8433f", 60), Q.cable([[-0.88, 0.86, -0.2], [-1.3, 1.15, 0.1], [-1.85, 1.0, 0.35], [-1.95, 0.76, 0.75], [-1.55, 0.74, 1.05], [-1.0, 0.5, 0.95]], 0.035, "#1d1a1a", 60))), yeni("kablo", G(Q.harness([[-1.0, 0.95, 0.12], [-1.28, 0.92, 0.2], [-1.36, 0.8, 0.5], [-1.36, 0.78, 0.8], [-1.3, 0.62, 1.05]], 0.035, ["#d8433f", "#1d1a1a"]), put(E.rbox(0.2, 0.1, 0.3, 0.03, pl(MAVI)), -1.0, 0.89, 0.0))));
    /* bakış yönü ve numaranın konabileceği yerler; yerler parçanın üstünde */
    var bak = { motor: 0.7, sinir: -0.15, kasa: 0.2, kol: 0.95, volan: PI + 0.35, atici: -0.1, depo: 0.55, kablo: -0.75 }, nok = {
      motor: [0, 1, 2, 3].map(function (i) { return [YENI.motor[i], -0.12, 0.8, 0.225]; }), sinir: [[rob, -0.92, 1.04, 0.67]], kasa: [[rob, 0.44, 0.72, 1.34], [rob, 0.44, 0.72, -1.34]], kol: [[P.intake, 0.6, -0.25, 0.9], [P.intake, 0.6, -0.25, -0.9], [P.intake, 0.42, 0.08, 0]],
      volan: [[YENI.volan[0], 0, 0.33, -0.08], [YENI.volan[0], 0.33, 0, -0.08], [YENI.volan[0], -0.33, 0, -0.08]], atici: [[YENI.atici[0], 0.2, 0.28, 0.7]], depo: [[d, 0.435, 2.42, 1.28], [d, 0.435, 2.42, -1.28], [d, 1.16, 2.42, 0]], kablo: [[rob, -1.36, 0.82, 0.65], [rob, -1.0, 0.94, 0]]
    }, sira = {}, gor = {}, dur = 0, isin = new T.Raycaster(), aci = 0.62, hedef = 0.62, EGIM = 0.3;
    function kam_() { var tn = Math.tan(kam.fov * PI / 360), R = Math.max(2.75 / (tn * kam.aspect), 1.72 / tn); kam.position.set(0.1 + Math.sin(aci) * Math.cos(EGIM) * R, 1.05 + Math.sin(EGIM) * R, Math.cos(aci) * Math.cos(EGIM) * R); kam.lookAt(0.1, 1.05, 0); kam.updateMatrixWorld(); }
    function uz(k, i) { var q = nok[k][i]; return q[0].localToWorld(new T.Vector3(q[1], q[2], q[3])); }
    /* parça önde mi: kameradan çıkan ışın önce ona mı değiyor (cam sayılmaz) */
    function onde(k, i) {
      var v = uz(k, i), m = v.distanceTo(kam.position), h; isin.layers.enable(1); isin.setFromCamera(v.clone().project(kam), kam);
      h = isin.intersectObject(rob, true).find(function (x) { for (var o = x.object; o; o = o.parent) if (!o.visible) return false; return x.object.isMesh && !x.object.material.transparent; }); if (!h || h.distance > m - 0.08) return true;
      for (var o = h.object; o; o = o.parent) if (YENI[k].indexOf(o) >= 0) return true; return false;
    }
    function bakin() { s.updateMatrixWorld(true); Object.keys(YENI).forEach(function (k) { if (!YENI[k][0].visible) return; var i = nok[k].findIndex(function (_, i) { return onde(k, i); }); gor[k] = i >= 0; if (i >= 0) sira[k] = i; }); }
    function ciz() { kam_(); r.render(s, kam); if (ROB && ROB.cizildi) ROB.cizildi(); }
    var son = 0; requestAnimationFrame(function don(z) { requestAnimationFrame(don); var dt = Math.min(0.05, (z - son) / 1000 || 0); son = z; if (document.hidden || !cv.isConnected) return; if (Math.abs(hedef - aci) > 0.002) { aci = az.matches ? hedef : aci + (hedef - aci) * (1 - Math.exp(-5 * dt)); kirli = true; } if (kirli) { kirli = false; dur = 0; ciz(); } else if (dur < 1 && ++dur === 1) { bakin(); if (ROB.cizildi) ROB.cizildi(); } });
    return {
      cv: cv, tak: function (sec) { KART.forEach(function (k) { var v = sec.indexOf(k.id) >= 0; (YENI[k.id] || []).forEach(function (o) { o.visible = v; }); (ESKI[k.id] || []).forEach(function (o) { o.visible = !v; }); }); kirli = true; },
      don: function (k) { var y = k ? bak[k] : 0.62; hedef = y + Math.round((aci - y) / (2 * PI)) * 2 * PI; kirli = true; }, cevir: function (x) { hedef = aci = aci - x * 0.009; kirli = true; }, ciz: ciz,
      yer: function (k) { var v = uz(k, sira[k] || 0).project(kam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h, gor[k] !== false]; },
      boyut: function () { var k = cv.parentNode; if (!k) return; w = Math.max(1, k.clientWidth); h = Math.max(1, k.clientHeight); r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); ciz(); }
    };
  })();

  /* ---------- sayfa ---------- */
  if (KAYIT.K.az) document.documentElement.dataset.az = "";
  var kok = document.getElementById("hak"), sec = [];
  function n(ad, sinif, yazi) { var e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; }
  function dugme(yazi, f, sinif) { var d = n("button", "dugme" + (sinif ? " " + sinif : ""), yazi); d.type = "button"; d.onclick = f; return d; }
  function bul(s) { return kok.querySelector(s); } function yaz(v, k) { return v.toFixed(k).replace(".", ",").replace("-", "−"); }
  var degisti = 0; function taze() { degisti = performance.now(); }
  kok.addEventListener("click", function (e) { if (e.target.closest(".alt .dugme") && performance.now() - degisti < 500) { e.preventDefault(); e.stopPropagation(); } }, true);
  kok.addEventListener("keydown", function (e) { if (e.repeat && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); } }, true);
  function dersi(id) { var d = DERSI[id], l; if (!d) return ""; l = n("a", "dersi", "Dersi: " + d[1]); l.href = "ders.html#" + d[0]; l.onclick = function () { history.replaceState({ sonra: sec }, ""); }; return l; }
  function donus() { var s = history.state && history.state.sonra; if (s != null) history.replaceState(null, ""); return s; }

  function kur() {
    var sor = n("section", "sor"), ad = n("p", "ad"), rb = n("div", "robot"), hd = n("div", "sonuc"), cb = n("dl", "cubuklar"), kt = n("div", "kartlar"), alt = n("div", "alt"), d = n("p", "neden"), q = n("details", "kaynak"), ic = n("div");
    ad.append(n("b", "say"), n("span", "", "örnek robot, örnek değerler")); sor.append(n("h1", "", "Üç hakkın var"), ad); if (ROB) { rb.append(ROB.cv); surukle(rb); } else rb.classList.add("yok"); d.setAttribute("role", "status");
    [["tur", "Hızlı tur"], ["atis", "Çok atan"], ["zayif", "Dayanıklı"]].forEach(function (x) { var k = n("button"); k.type = "button"; k.dataset.k = x[0]; k.onclick = function () { hedefle(x[0]); }; k.append(n("b", "", x[1]), n("span")); hd.append(k); }); hd.setAttribute("role", "group"); hd.setAttribute("aria-label", "Hedefin");
    [["kg", "Ağırlık"], ["A", "En yüksek akım"], ["sa", "Yapım süresi"]].forEach(function (x) { var k = n("div"); k.dataset.k = x[0]; var iz = n("span"); iz.append(n("i"), n("u")); k.append(n("dt", "", x[1]), n("dd"), iz); cb.append(k); });
    KART.forEach(function (k) { var b = n("button", "", k.ad); b.type = "button"; b.dataset.k = k.id; b.append(n("small", "", (Math.abs(k.kg) < 0.05 ? "" : yaz(k.kg, 1).replace(",0", "") + "\u00a0kg, ") + k.sa + "\u00a0sa"), n("em")); b.onclick = function () { bas(k.id); }; kt.append(b); });
    q.append(n("summary", "", "Kaynak")); Object.keys(KAYNAK).forEach(function (k) { var l = n("a", "", KAYNAK[k][0]); l.href = KAYNAK[k][1]; l.target = "_blank"; l.rel = "noopener"; ic.append(l); }); ic.append(n("p", "", "Motorların hızı, torku, akımı ve ağırlığı, 6,75:1 oran ve 6,75 V kesme sınırı kaynaktan. Örnek değerler: robotun ve parçaların ağırlığı, 8 m yol, saatler ve 20 saatlik süre, top süreleri, akım sınırları, akünün 12,5 V’u ve 0,020 Ω’u, tutunma 1,1, verim 0,85, 0,2 saniyelik kesilme.")); q.append(ic);
    alt.append(d, q, dugme("Sıfırla", sifirla, "ikinci")); kok.className = "hak"; kok.replaceChildren(KAYIT.ust("uc-hak.html", "index.html"), sor, rb, hd, cb, kt, alt); tazele(); boyut();
  }
  function surukle(k) {
    var x = 0, tut = false; function birakti() { tut = false; removeEventListener("pointermove", oyna); ["pointerup", "pointercancel", "blur"].forEach(function (a) { removeEventListener(a, birakti); }); } function oyna(e) { if (!e.buttons || !k.isConnected) birakti(); else if (e.pointerId === tut) { ROB.cevir(e.clientX - x); x = e.clientX; } }
    k.addEventListener("pointerdown", function (e) { if (e.button || tut !== false) return; tut = e.pointerId; x = e.clientX; addEventListener("pointermove", oyna); ["pointerup", "pointercancel", "blur"].forEach(function (a) { addEventListener(a, birakti); }); });
  }
  /* hedef: tek dokunuşla seçilir, sonuç cümlesi ona göre konuşur */
  var hedef = null, HEDEF = { tur: "Hedefin hızlı tur", atis: "Hedefin çok atış", zayif: "Hedefin dayanıklılık" };
  function hedefle(k) { hedef = k; try { sessionStorage.setItem("ep-uc-hak-hedef", k); } catch (e) { /* saklanamazsa oyun yine sürer */ } var s = tazele(); if (s.sa > SURE) yetmez(s); else if (sec.length === 3) sonuc(s); else giris(); }
  var SOZ = { tur: ["hızlı", "yavaş"], atis: ["fazla", "az"], zayif: ["giderildi", "eklendi"] };
  /* sayılar, çubuklar, kartlar, robot */
  function tazele() {
    var s = hesap(sec), F = { tur: [yaz(s.tur, 2) + " sn", ILK.tur - s.tur, yaz(Math.abs(s.tur - ILK.tur), 2), 0.005], atis: [Math.round(s.atis) + " top", s.atis - ILK.atis, Math.abs(Math.round(s.atis) - Math.round(ILK.atis)), 0.5], zayif: [s.zayif.length + " zayıf yer", ILK.zayif.length - s.zayif.length, Math.abs(s.zayif.length - ILK.zayif.length), 0.5] };
    try { sessionStorage.setItem("ep-uc-hak", JSON.stringify(sec)); } catch (e) { /* saklanamazsa oyun yine sürer */ }
    bul(".say").textContent = sec.length < 3 ? 3 - sec.length + " hak kaldı" : "Hakların bitti";
    Object.keys(F).forEach(function (k) { var e = bul('.sonuc [data-k="' + k + '"]'), f = F[k], y = f[1] > f[3] ? 1 : f[1] < -f[3] ? -1 : 0; e.className = y > 0 ? "iyi" : y < 0 ? "kotu" : ""; e.setAttribute("aria-pressed", hedef === k); e.lastChild.replaceChildren(f[0], n("small", "", y ? (y > 0 ? "▲ " : "▼ ") + f[2] + " " + SOZ[k][y > 0 ? 0 : 1] : k === "atis" ? "1 dakikada" : k === "tur" ? "8 m git, dön" : "kol, kablo, gerilim")); });
    bul(".sonuc").classList.toggle("sec", !hedef && !sec.length);
    var C = { kg: [yaz(s.kg, 1) + " kg", (Math.min(s.kg, KG0) - 46) / 12, Math.abs(s.kg - KG0) / 12, (KG0 - 46) / 12], A: [Math.round(s.A) + " A", 0, s.A / 320, (BOS - KES) / OHM / 320], sa: [s.sa + "/" + SURE + " sa", 0, s.sa / 30, SURE / 30] };
    Object.keys(C).forEach(function (k) { var e = bul('.cubuklar [data-k="' + k + '"]'), f = C[k], c = e.querySelector("i"), u = e.querySelector("u"); e.children[1].textContent = f[0]; c.style.left = f[1] * 100 + "%"; c.style.width = Math.max(f[2] * 100, 0) + "%"; u.style.left = f[3] * 100 + "%"; }); bul('.cubuklar [data-k="A"]').className = s.say ? "asti" : ""; bul('.cubuklar [data-k="sa"]').className = s.sa > SURE ? "asti" : "";
    kok.querySelectorAll(".kartlar button").forEach(function (b) { var i = sec.indexOf(b.dataset.k); b.setAttribute("aria-pressed", i >= 0); b.querySelector("em").textContent = i < 0 ? "" : i + 1; b.classList.toggle("dolu", i < 0 && sec.length === 3); });
    if (ROB) { bul(".robot").querySelectorAll("b").forEach(function (b) { b.remove(); }); sec.forEach(function (k, i) { var b = n("b", "", i + 1); b.dataset.k = k; b.setAttribute("aria-hidden", "true"); bul(".robot").append(b); }); ROB.tak(sec); ROB.cizildi = function () { var dolu = []; if (!bul(".robot")) return; var son = sec[sec.length - 1], B = Array.prototype.map.call(bul(".robot").querySelectorAll("b"), function (b) { return [b, ROB.yer(b.dataset.k)]; }); /* önce son seçilen, sonra önde olanlar yerleşir */ B.sort(function (a, b) { return (b[0].dataset.k === son) - (a[0].dataset.k === son) || b[1][2] - a[1][2]; }); B.forEach(function (q) { var b = q[0], y = q[1], yon = y[0] > bul(".robot").clientWidth / 2 ? -6 : 6; while (dolu.some(function (q) { return Math.hypot(q[0] - y[0], q[1] - y[1]) < 28; })) y[0] += yon; dolu.push(y); b.className = y[2] ? "" : "arka"; b.style.left = y[0] + "px"; b.style.top = y[1] + "px"; }); }; ROB.cizildi(); }
    var bosalt = bul(".alt .dugme"); bosalt.textContent = sec.length === 3 ? "Başka üçlü dene" : "Sıfırla"; bosalt.disabled = !sec.length; bosalt.classList.toggle("ikinci", sec.length < 3); return s;
  }
  function soz(b, t, id) { bul(".neden").replaceChildren(n("b", "", b + " "), t + " ", id ? dersi(id) : ""); }
  function bas(id) {
    var i = sec.indexOf(id), k = kart(id), s, y, en, once = sec.length; if (i < 0 && once === 3) return soz("Üç hakkın da dolu.", "Önce seçtiklerinden birini bırak.");
    if (i >= 0) sec.splice(i, 1); else sec.push(id); if (sec.length === 3 || once === 3) taze(); s = tazele(); if (ROB) ROB.don(i < 0 ? id : null); if (i >= 0) return sec.length ? soz(k.ad + " çıktı.", "Bir hakkın geri geldi.") : giris();
    if (s.sa > SURE || sec.length === 3) TINI.cal(s.sa > SURE || s.say ? "yanlis" : "hedef"); if (s.sa > SURE) return yetmez(s); if (sec.length === 3) return sonuc(s);
    if (s.say) return soz("Gerilim çöktü.", "Akü " + yaz(KES, 2) + " V’un altına indi, motorlar kesildi, tur uzadı." + (sec.indexOf("sinir") < 0 ? " Akım sınırı bunu önler." : ""), "motor");
    soz(k.k, "Bedeli: " + k.b.charAt(0).toLocaleLowerCase("tr") + k.b.slice(1), id);
  }
  function yetmez(s) { soz("Yetişmez.", "Seçtiklerin " + s.sa + " saat istiyor, " + SURE + " saatin var. Birini bırak, yerine kısa süren bir iş seç."); }
  function sonuc(s) {
    var z = s.zayif.map(function (q) { return ZAYIF[q]; }).join(", "), t = Math.round((s.tur / ILK.tur - 1) * 100), a = Math.round((s.atis / ILK.atis - 1) * 100); if (s.sa > SURE) return yetmez(s);
    if (s.say) return soz("Gerilim çöktü.", "Akım sınırı olmadan motorlar kesiliyor, tur uzuyor. Zayıf kalan: " + z + ".", "motor");
    var T = "tur " + (t ? "%" + Math.abs(t) + (t < 0 ? " hızlandı" : " yavaşladı") : "aynı"), At = "atış " + (a ? "%" + Math.abs(a) + (a > 0 ? " arttı" : " azaldı") : "aynı"), Zy = z ? "zayıf kalan: " + z : "zayıf yer kalmadı", H = HEDEF[hedef];
    if (H) return soz(H + ": " + (hedef === "tur" ? T : hedef === "atis" ? At : s.zayif.length ? s.zayif.length + " zayıf yer kaldı" : "zayıf yer yok") + ".", "Öbür yanda " + (hedef === "tur" ? At + ", " + Zy : hedef === "atis" ? T + ", " + Zy : T + ", " + At) + ". Tek doğru yok.");
    soz("Tur " + (t ? "%" + Math.abs(t) + (t < 0 ? " hızlandı" : " yavaşladı") : "aynı sürede") + ", atış " + (a ? "%" + Math.abs(a) + (a > 0 ? " arttı" : " azaldı") : "aynı") + ".", (z ? "Zayıf kalan: " + z + ". " : "Zayıf yer kalmadı. ") + "Tek doğru yok, hedefin belirler.");
  }
  function giris() { bul(".neden").textContent = !hedef ? "Önce hedefini seç: hızlı tur mu, çok atış mı, dayanıklılık mı? Sonra ona göre üç iyileştirme tak." : HEDEF[hedef] + ". Ona yarayan üç iyileştirme seç, neyin değiştiğini gör. Dik çizgi sınırı gösterir."; }
  function sifirla() { sec = []; taze(); tazele(); giris(); if (ROB) ROB.don(null); bul(".kartlar button").focus({ preventScroll: true }); }
  function boyut() { if (ROB && bul(".robot")) ROB.boyut(); }
  function basla() { var s = donus(); try { hedef = sessionStorage.getItem("ep-uc-hak-hedef"); if (!HEDEF[hedef]) hedef = null; } catch (e) { hedef = null; } if (!s) try { s = JSON.parse(sessionStorage.getItem("ep-uc-hak")); } catch (e) { s = null; } sec = Array.isArray(s) ? s.filter(kart).slice(0, 3) : []; kur(); if (sec.length === 3) sonuc(hesap(sec)); else if (hesap(sec).sa > SURE) yetmez(hesap(sec)); else giris(); }
  addEventListener("resize", boyut); window.HAK_DENEME = { bas: bas, hedefle: hedefle, sifirla: sifirla, hesap: hesap, sec: function () { return sec; }, ROB: ROB };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(basla, basla);
})();
