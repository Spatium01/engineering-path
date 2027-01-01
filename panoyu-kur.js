/* Panoyu kur: robotun elektrik panosunda bir hattın kablosu ve kesicisi seçilir, güç verilir, sonuç 3B panoda görülür.
   Kaynaklı eşleşme ders e00l05 ile aynı: 20 A en az 18 AWG, 30 A en az 14 AWG, 40 A en az 12 AWG; ana kesici 120 A (gercek-deger.js). Sıkışan motorun 100 A çekmesi aynı dersin örneği.
   Ana hat: 6 AWG kablo ile 120 A ana kesici, 2026 oyun kılavuzu R609. Örnek değer: motorların çektiği akım (toplam 90 A) ve hızlandırılmış ısınma. Parça modelleri ders/sahne-electronics.js'teki şematik modellerin aynısıdır.
   Kayıt: "ep-pano" bitirilen turların kimlikleri. */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var DAYANIR = { 18: 20, 14: 30, 12: 40, 6: 120 }, SIKISIK = 100, KABLO = [18, 14, 12], KESICI = [20, 30, 40];
  /* yuk: hattın çektiği akım (A) · k, s: seçilebilen kablo (AWG) ve kesici (A), tek değerse takılıdır · ince: yeten en ince kablo istenir · yol: hattın kendisi */
  var TUR = [
    { id: "surus", yol: 0, ad: "Sürüş motoru", yuk: 40, k: KABLO, s: KESICI, h: "Sürüş motorunu besle", t: "Kabloyu ve kesiciyi seç, sonra gücü ver. AWG küçüldükçe kablo kalınlaşır.", n: "40 A kesici motorun akımını geçirir, 12 AWG kablo da 40 A’e dayanır.", d: "e00l05" },
    { id: "toplayici", yol: 1, ad: "Toplayıcı motoru", yuk: 30, k: [14], s: KESICI, h: "Kablosu çekilmiş, kesicisi eksik", t: "Kablo 14 AWG ve değişmeyecek. Ona uyan kesiciyi seç.", n: "14 AWG kabloyu 30 A kesici korur; motor da normalde 30 A çekiyor.", d: "e00l05" },
    { id: "kucuk", yol: 2, ad: "Küçük motor", yuk: 20, k: KABLO, s: KESICI, ince: 1, h: "En ince güvenli hattı kur", t: "İnce kablo hafiftir, ama kesicisi onu korumalı.", n: "20 A kesici ile 18 AWG yetti. Daha kalını yalnız ağırlık olurdu.", d: "e00l05" },
    { id: "ana", yol: 3, ad: "Bütün robot", yuk: 90, k: [12, 6], s: [40, 120], h: "Şimdi bütün robotu besle", t: "Üç motorun akımı bu tek hattan geçecek. Akü ile güç dağıtımın arasını kur.", n: "Bütün akım ana hattan geçer. Bu yüzden en kalın kablo ve 120 A ana kesici buradadır.", d: "e00l01" },
    { id: "sikis", yol: 0, ad: "Sürüş motoru", yuk: SIKISIK, sik: 1, k: [12], s: [40], h: "Bu kesici hep atıyor", t: "Hat doğru kurulmuş ama motor 100 A çekiyor. Ne yaparsın?", o: [["yeni", "Kesiciyi yenisiyle değiştir", "40 A", { s: 40 }], ["kalin", "Daha kalın kablo çek", "10 AWG", { k: 10 }], ["gider", "Sıkışan cıvatayı çıkar", "", { yuk: 40 }]], n: "Atan kesici bir sorunu haber verir. Önce nedeni bulunur.", d: "e00l05" }
  ];
  var DERS = { e00l05: "Doğru kesici, doğru kablo", e00l01: "Aküden motora" };
  /* tip: oldu · atar (kesici akımı taşımaz) · yanar (kablo aşırı ısınır) · korumasiz (çalışır, sıkışınca kablo aşırı ısınır); kara: kablo kömürleşir · kalin (güvenli ama daha incesi yeter) */
  function sonuc(a, k, s, yuk) {
    yuk = yuk || a.yuk; var d = DAYANIR[k]; if (s < yuk) return { tip: "atar", b: "Kesici attı.", n: a.sik ? "Motor hâlâ sıkışık, 100 A çekiyor. Kesici ısınınca yine atar." : (a.yol === 3 ? "Üç motor birlikte " : "Motor ") + yuk + " A çekiyor, kesici " + s + " A’lik." };
    if (d < yuk) return { tip: "yanar", kara: k === 18 && s === 40, b: "Kablo aşırı ısındı.", n: s + " A kesici " + yuk + " A’i geçirdi, " + k + " AWG kablo dayanamadı." };
    if (d < s) return { tip: "korumasiz", kara: k === 18 && s === 40, b: "Çalıştı ama motor sıkışınca kablo aşırı ısındı.", n: s + " A kesici, " + k + " AWG kablo için fazla büyük." };
    if (a.ince && a.k.some(function (q) { return DAYANIR[q] >= yuk && DAYANIR[q] < d; })) return { tip: "kalin", b: "Güvenli, ama daha incesi de yeter.", n: k + " AWG yerine daha ince bir kablo dene." + (s > yuk ? " Kesiciyi de ona göre küçült." : "") };
    return { tip: "oldu", b: a.sik ? "Sorun buydu." : "Hat çalışıyor.", n: a.n };
  }
  if (typeof module !== "undefined") { module.exports = { TUR: TUR, DAYANIR: DAYANIR, DERS: DERS, sonuc: sonuc }; return; }

  var az = KAYIT.K.az ? { matches: true } : matchMedia("(prefers-reduced-motion:reduce)"), SURE = { oldu: 2, kalin: 2, atar: 2.6, yanar: 3.4, korumasiz: 4.4 }, SIK = 1.9; /* saniye */
  var RENK = { 20: "#e8d34a", 30: "#4f9d63", 40: "#e58a2c", 120: "#a39c99" }, KALIN = { 18: 0.026, 14: 0.04, 12: 0.054, 10: 0.066, 6: 0.085 };
  function n(ad, sinif, yazi) { var e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; }
  function sikis(v, a, b) { return Math.max(0, Math.min(1, (v - a) / (b - a))); }
  /* t anında ne olur: dön (motor), akim (boncuk hızı), isi 0..1, attı mı, kablo yandı mı, motor sıkıştı mı */
  function an(tip, t, kara) {
    var bas = sikis(t, 0, 0.7), son = tip === "yanar" ? 2.9 : 3.9, o = { don: bas, akim: bas, isi: 0, atti: 0, yandi: 0, sik: 0 };
    if (tip === "atar") { o.isi = 0.12 * bas; if (t > 1.5) { o.atti = 1; o.don = o.akim = 0; } } else if (tip === "yanar") { o.isi = sikis(t, 0.5, 2.6); } else if (tip === "korumasiz" && t > SIK) { o.sik = 1; o.don = 0; o.akim = 2; o.isi = sikis(t, SIK, 3.6); }
    if (kara && t > son) { o.yandi = 1; o.don = o.akim = 0; } return o;
  }

  /* ---------- 3B pano ---------- */
  var CIZ = (function () {
    var T = window.THREE, r, cv = document.createElement("canvas"); if (!T) return null; try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return null; } cv.setAttribute("aria-hidden", "true");
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.6; r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    var E = EP, Q = Parts, G = E.group, R = E.rbox, put = Q.put, box = Q.box, rod = Q.rod, PI = Math.PI, s = new T.Scene(), kam = new T.PerspectiveCamera(20, 1, 1, 200), g = new T.DirectionalLight(0xffffff, 1.7), gk = g.shadow.camera, w = 1, h = 1, i; s.environment = ISIK(r); kam.layers.enable(1);
    g.position.set(-4, 14, 7); g.castShadow = true; g.shadow.mapSize.set(2048, 2048); g.shadow.radius = 4; g.shadow.normalBias = 0.03; gk.left = -6; gk.right = 6; gk.top = 5; gk.bottom = -5; gk.near = 1; gk.far = 40; s.add(g);
    var KIRMIZI = "#c8322b", SIYAH = "#171314", BEYAZ = "#e9e5e2", bak = Q.steel("#b7793a");
    /* parçalar */
    function yazi(en, boy, zemin) { var c = document.createElement("canvas"), x = c.getContext("2d"), t = new T.CanvasTexture(c), m; c.width = 256; c.height = Math.round(256 * boy / en); t.encoding = T.sRGBEncoding; t.anisotropy = 4; m = new T.Mesh(new T.PlaneGeometry(en, boy), new T.MeshStandardMaterial({ map: t, roughness: 0.6 })); m.userData.yaz = function (y, renk, z) { var p = c.height * 0.72; x.fillStyle = z || zemin; x.fillRect(0, 0, c.width, c.height); x.fillStyle = renk || SIYAH; x.textAlign = "center"; x.textBaseline = "middle"; do { x.font = "600 " + p + "px 'IBM Plex Sans',sans-serif"; p *= 0.92; } while (x.measureText(y).width > 236); x.fillText(y, 128, c.height * 0.54); t.needsUpdate = true; }; return m; }
    function isik(p, x, y, z, q) { var m = E.glow(E.mat("#30282a", { roughness: 0.3 }), "#7fe0a4", 0), o = E.mesh(new T.SphereGeometry(q, 14, 10), m, x, y, z); o.castShadow = false; p.add(o); return function (k) { m.emissiveIntensity = k; }; }
    function aku() {
      var p = new T.Group(), a = G(R(1.5, 0.84, 0.95, 0.07, Q.plastic("#2f2a2d")), put(R(1.52, 0.17, 0.97, 0.06, Q.plastic("#443d41")), 0, 0.83), put(box(0.54, 0.03, 0.47, Q.plastic("#373134")), 0, 1)), y = yazi(1.1, 0.34, "#a92e26"); [-1, 1].forEach(function (k) { a.add(put(box(0.26, 0.06, 0.26, Q.plastic(k < 0 ? KIRMIZI : SIYAH)), k * 0.45, 0.995, 0.19), put(box(0.17, 0.12, 0.05, Q.steel("#c9c2c0")), k * 0.45, 1.05, 0.19), put(rod(0.1, 0.03, bak, "y", 20), k * 0.45, 1.185, 0.19), Q.bolts("hex", 0.06, [[k * 0.45, 1.2, 0.19]], "y")); });
      [0.18, 0.3, 0.42].forEach(function (v) { a.add(put(box(1.509, 0.02, 0.956, Q.plastic("#231e20"), 0.002), 0, v)); }); p.add(Q.bake(a)); y.position.set(0, 0.56, 0.482); y.userData.yaz("12 V", "#fff"); p.add(y); return p;
    }
    function anaKesici() {
      var p = new T.Group(), a = G(R(0.98, 0.34, 0.6, 0.06, Q.plastic("#242021")), put(R(0.6, 0.1, 0.56, 0.05, Q.plastic("#332d2f")), 0, 0.32), box(1.2, 0.05, 0.3, Q.plastic("#242021"))), kol = new T.Group(), y = yazi(0.44, 0.16, BEYAZ); [-0.4, 0.4].forEach(function (x) { a.add(put(rod(0.075, 0.03, bak, "y", 18), x, 0.355), Q.bolts("nut", 0.075, [[x, 0.365, 0]], "y")); }); a.add(Q.bolts("btn", 0.035, [[-0.54, 0.05, 0], [0.54, 0.05, 0]], "y"), put(rod(0.075, 0.09, Q.plastic(KIRMIZI), "y", 22), -0.14, 0.45, 0.1), put(rod(0.095, 0.03, Q.steel("#8d8482"), "y", 22), -0.14, 0.425, 0.1));
      kol.position.set(0.16, 0.43, 0.02); kol.add(put(box(0.3, 0.045, 0.1, Q.plastic(BEYAZ)), -0.1, 0, -0.14), put(rod(0.045, 0.2, Q.steel(), "z", 14), 0.03, 0.02, -0.14, PI / 2)); p.add(Q.bake(a), kol); y.position.set(0, 0.17, 0.302); p.add(y); p.userData = { kol: kol, yaz: y.userData.yaz }; return p;
    }
    function dalKesici(A) { var p = new T.Group(), c = RENK[A], a = G(put(box(0.24, 0.17, 0.12, Q.plastic(c), 0.018), 0, 0.05)), y = yazi(0.2, 0.12), u = yazi(0.21, 0.1); [-0.07, 0.07].forEach(function (x) { a.add(put(box(0.06, 0.1, 0.016, Q.steel()), x, -0.05)); }); y.userData.yaz(String(A), SIYAH, c); u.userData.yaz(String(A), SIYAH, c); put(y, 0, 0.135, 0.0625); put(u, 0, 0.223, 0, -PI / 2); p.add(Q.bake(a), y, u); p.scale.setScalar(1.45); return p; }
    function dagitim(W, D) {
      var a = G(R(W, 0.24, D, 0.08, Q.plastic("#2a2426")), put(R(W * 0.93, 0.03, D * 0.93, 0.06, Q.plastic("#3b3436")), 0, 0.235)), u = W * 0.156, k, j, x; for (k = -1; k < 2; k += 2) for (j = 0; j < 5; j++) { x = (j - 2) * u; a.add(put(box(u * 0.8, 0.035, D * 0.17, Q.plastic("#171213"), 0.006), x, 0.25, k * D * 0.13), put(box(u * 0.86, 0.1, D * 0.15, Q.plastic("#5a5254")), x, 0.24, k * D * 0.35)); [-1, 1].forEach(function (q) { a.add(put(box(u * 0.3, 0.05, D * 0.09, Q.plastic(q < 0 ? KIRMIZI : "#171213")), x + q * u * 0.2, 0.33, k * D * 0.34)); }); }
      a.add(Q.bolts("btn", 0.035, Q.corners(W * 0.46, D * 0.44, 0.24), "y"), put(box(W * 0.09, 0.12, D * 0.15, Q.plastic(KIRMIZI)), -W * 0.44, 0.25, -D * 0.1), put(box(W * 0.09, 0.12, D * 0.15, Q.plastic("#171213")), -W * 0.44, 0.25, D * 0.1), Q.bolts("hex", 0.045, [[-W * 0.44, 0.37, -D * 0.1], [-W * 0.44, 0.37, D * 0.1]], "y")); return Q.bake(a);
    }
    function surucu() { var p = new T.Group(), a = G(R(0.92, 0.2, 0.56, 0.05, Q.alu("#3a3436")), put(box(0.7, 0.05, 0.5, Q.alu("#2c2628")), 0, 0.19)), j; for (j = 0; j < 8; j++) a.add(put(box(0.04, 0.12, 0.46, Q.alu("#574f52"), 0.006), -0.28 + j * 0.08, 0.2)); a.add(put(box(0.07, 0.12, 0.44, Q.plastic("#171213")), -0.47, 0.04), put(box(0.07, 0.12, 0.44, Q.plastic("#171213")), 0.47, 0.04), Q.bolts("cap", 0.03, [[-0.4, 0.2, 0.22], [0.4, 0.2, 0.22], [-0.4, 0.2, -0.22], [0.4, 0.2, -0.22]], "y")); p.add(Q.bake(a)); p.userData.led = isik(p, 0.4, 0.24, 0.06, 0.05); return p; }
    function motorlu(q, l) {
      var p = new T.Group(), y = q + 0.16, m = Q.motor(q, l, { c: "#2f292c", wires: 0 }), a = new T.Group(), don = new T.Group(), k = q * 0.98, sh = new T.Shape(), j; m.position.y = y; p.add(m, don); don.position.set(0, y, l / 2 + q * 0.42); a.add(box(q * 2.3, 0.06, l * 1.05, Q.alu("#a5a0a2")), Q.bolts("cap", 0.035, Q.corners(q * 1.02, l * 0.42, 0.06), "y")); [-0.3, 0.3].forEach(function (z) { a.add(put(Q.plate(Q.rr(q * 1.7, y - 0.04, 0.05), 0.07, Q.alu("#8d878a")), 0, y / 2 - 0.02, z * l), put(E.mesh(new T.TorusGeometry(q * 1.03, 0.022, 8, 36), Q.steel()), 0, y, z * l)); }); p.add(Q.bake(a));
      sh.absarc(0, 0, k, 0, PI * 2, false); for (j = 0; j < 5; j++) Q.hole(sh, Math.cos(j * PI * 0.4) * k * 0.62, Math.sin(j * PI * 0.4) * k * 0.62, k * 0.2); don.add(Q.bake(G(Q.plate(sh, 0.12, Q.alu("#e6e2e0"), 0.012, 28), put(Q.lathe([[0.09, 0], [0.09, 0.1], [0.07, 0.12], [0, 0.12]], Q.steel(), 18, "z"), 0, 0, 0.05, PI / 2), put(box(k * 0.1, k * 0.26, 0.02, Q.plastic(KIRMIZI), 0.003), 0, k * 0.68, 0.065)))); p.userData = { don: don, y: y, r: q, l: l }; return p;
    }
    /* kablo ve akım boncukları; kalınlık değişince boru yeniden örülür */
    function tel(pts, q, renk, akar) { var c = new T.CatmullRomCurve3(pts.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); }), false, "catmullrom", 0.5), m = E.mesh(new T.BufferGeometry(), E.glow(E.mat(renk, { roughness: 0.42 }), "#ff3a12", 0)), o = { m: m, c: c, renk: renk, q: 0, kur: function (y) { if (y === o.q) return; o.q = y; m.geometry.dispose(); m.geometry = new T.TubeGeometry(c, pts.length * 12, y, 10); } }; o.kur(q); s.add(m); if (akar) o.f = akis(c); return o; }
    var kure = new T.SphereGeometry(1, 12, 8), gm = new T.Object3D(), boncuk = new T.MeshBasicMaterial({ color: E.col("#ffc93d"), toneMapped: false });
    function akis(c) { var L = c.getLength(), say = Math.max(2, Math.round(L / 0.3)), m = new T.InstancedMesh(kure, boncuk, say), P = c.getSpacedPoints(160), f = 0; m.frustumCulled = false; s.add(m); return function (dt, v, q) { m.visible = v > 0; if (!m.visible) return; f = (f + dt * v / L) % 1; for (var j = 0; j < say; j++) { gm.position.copy(P[Math.round((f + j / say) % 1 * 160)]); gm.scale.setScalar(q); gm.updateMatrix(); m.setMatrixAt(j, gm.matrix); } m.instanceMatrix.needsUpdate = true; }; }

    /* yerleşim: solda akü ve ana kesici, ortada güç dağıtım, sağda üç hat */
    var taban = new T.Group(), tp = Q.plate(Q.rr(9.1, 4.9, 0.16), 0.09, Q.plastic("#4b5663"), 0.014), dl = E.mat("#39424d", { roughness: 0.9 }), A = aku(), C = anaKesici(), D = dagitim(2.6, 1.5), X = Models.systemcore(), Rd = new T.Group(), rl = isik(Rd, 0.3, 0.38, 0.28, 0.05), PX = -0.4, YZ = [-0.406, 0, 0.406], SZ = [-1.6, 0, 1.6], hat = [], ana = {}, dg = [], dt0, cg = new T.CircleGeometry(0.028, 10); cg.rotateX(-PI / 2);
    tp.rotation.x = -PI / 2; tp.position.y = -0.045; taban.add(tp); for (i = 0; i < 29; i++) for (var j = 0; j < 15; j++) taban.add(put(new T.Mesh(cg, dl), -4.2 + i * 0.3, 0.003, -2.1 + j * 0.3)); [-1, 1].forEach(function (k) { taban.add(put(Q.tube(8.6, 0.2, 0.2, { p: 0.2, c: "#a5a0a2" }), 0, -0.29, k * 2.15)); }); s.add(Q.bake(taban));
    put(A, -3.45, 0, -1.05); put(C, -1.8, 0, -1.6); put(D, PX, 0, 0, 0, -PI / 2); put(X, -3.1, 0, 1.2); X.scale.setScalar(0.36); put(Rd, -1.6, 0, 1.6); s.add(A, C, D, X, Rd);
    Rd.add(Q.bake(G(R(0.95, 0.38, 0.75, 0.08, Q.plastic(BEYAZ)), put(R(0.7, 0.02, 0.5, 0.05, Q.plastic("#c9c2c0")), 0, 0.375), put(Q.lathe([[0.05, 0], [0.05, 0.08], [0.035, 0.1], [0.03, 0.62], [0, 0.64]], Q.rubber("#3a3335"), 14), -0.3, 0.36, -0.28), put(Q.lathe([[0.05, 0], [0.05, 0.08], [0.035, 0.1], [0.03, 0.62], [0, 0.64]], Q.rubber("#3a3335"), 14), 0.3, 0.36, -0.28))));
    tel([[-0.95, 0.36, 0.33], [-1.25, 0.34, 0.4], [-1.9, 0.08, 0.55], [-2.3, 0.3, 0.75], [-2.36, 0.3, 0.8]], 0.026, KIRMIZI); tel([[-0.95, 0.36, 0.45], [-1.25, 0.3, 0.52], [-1.9, 0.08, 0.68], [-2.2, 0.28, 0.92], [-2.34, 0.3, 0.95]], 0.026, SIYAH); tel([[-0.95, 0.36, 0.73], [-1.15, 0.3, 0.8], [-1.3, 0.1, 1.0], [-1.42, 0.14, 1.24]], 0.026, KIRMIZI); tel([[-0.95, 0.36, 0.85], [-1.08, 0.3, 0.92], [-1.2, 0.1, 1.08], [-1.3, 0.14, 1.24]], 0.026, SIYAH);
    [[0.4, 0.78], [0.34, 0.68], [0.27, 0.56]].forEach(function (o, i) {
      var z = SZ[i], y = YZ[i], U = surucu(), M = motorlu(o[0], o[1]), u = M.userData, x = 3.45 - o[0], H = { U: U, M: M, x: 3.45, z: z, y: y, kes: {}, w: 0, kalk: 0 }; put(U, 1.75, 0, z); put(M, 3.45, 0, z - 0.15); s.add(U, M);
      H.arti = tel([[0.17, 0.37, y - 0.08], [0.42, 0.42, y - 0.1], [0.75, 0.12, y + (z - y) * 0.45 - 0.1], [1.0, 0.1, z - 0.13], [1.28, 0.1, z - 0.13]], 0.05, KIRMIZI, 1); H.eksi = tel([[0.17, 0.37, y + 0.08], [0.42, 0.38, y + 0.1], [0.75, 0.12, y + (z - y) * 0.45 + 0.12], [1.0, 0.1, z + 0.12], [1.28, 0.1, z + 0.12]], 0.05, SIYAH);
      H.faz = [KIRMIZI, SIYAH, BEYAZ].map(function (c, j) { var q = (j - 1) * 0.13; return tel([[2.2, 0.1, z + q], [2.5, 0.08, z + q], [x - 0.15, 0.2, z - 0.15 + q], [x + 0.06, u.y - 0.04, z - 0.15 + q]], 0.036, c, !j); });
      KESICI.forEach(function (a) { var k = dalKesici(a); k.visible = false; s.add(k); H.kes[a] = k; }); hat.push(H);
    });
    ana.arti = [tel([[-3.9, 1.24, -0.86], [-3.8, 1.5, -1.1], [-3.1, 1.42, -1.68], [-2.6, 0.75, -1.78], [-2.2, 0.44, -1.6]], 0.085, KIRMIZI, 1), tel([[-1.4, 0.44, -1.6], [-1.05, 0.52, -1.62], [-0.45, 0.6, -1.6], [-0.25, 0.42, -1.14]], 0.085, KIRMIZI, 1)]; ana.eksi = tel([[-3.0, 1.24, -0.86], [-2.7, 1.42, -0.8], [-2.35, 0.7, -0.72], [-1.95, 0.12, -0.8], [-1.2, 0.12, -1.0], [-0.8, 0.4, -1.2], [-0.55, 0.42, -1.14]], 0.085, SIYAH);
    var civ = new T.Group(); civ.add(put(rod(0.06, 0.6, Q.steel("#fbbf24"), "z", 12), 0, 0, 0, PI / 2), Q.bolts("hex", 0.13, [[0, 0, 0.3]], "z", "#fbbf24")); put(civ, 3.45 + 0.222, 0.66, SZ[0] + 0.52); s.add(civ);
    dt0 = (function () { var c = document.createElement("canvas"), x = c.getContext("2d"), q; c.width = c.height = 64; q = x.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(0.5, "rgba(255,255,255,.55)"); q.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
    var dum = new T.Group(), dw = 0; for (i = 0; i < 14; i++) { var sp = new T.Sprite(new T.SpriteMaterial({ map: dt0, color: E.col(window.KOYU ? "#a39c9e" : "#4a4446"), transparent: true, opacity: 0, depthWrite: false })); dum.add(sp); } s.add(dum);

    var o = null, saat = 0, hedef = { c: new T.Vector3(), m: 20 }, simdi = null, v3 = new T.Vector3(), YON = new T.Vector3(0.04, 0.8, 0.6).normalize();
    /* kutunun köşeleri tuvale sığana kadar uzaklaşır */
    function kadraj(b) {
      var c = new T.Vector3((b[0] + b[1]) / 2, 0.3, (b[2] + b[3]) / 2), N = [], a = 5, e = 90, t, m, j, x0, x1, y0, y1; [b[0], b[1]].forEach(function (x) { [b[2], b[3]].forEach(function (z) { N.push([x, 0, z], [x, b[4] || 0.9, z]); }); }); kam.aspect = w / h; kam.updateProjectionMatrix();
      function bak(m) { kam.position.copy(c).addScaledVector(YON, m); kam.lookAt(c); kam.updateMatrixWorld(); x0 = y0 = 9; x1 = y1 = -9; N.forEach(function (p) { v3.set(p[0], p[1], p[2]).project(kam); x0 = Math.min(x0, v3.x); x1 = Math.max(x1, v3.x); y0 = Math.min(y0, v3.y); y1 = Math.max(y1, v3.y); }); }
      for (j = 0; j < 5; j++) { a = 5; e = 90; for (t = 0; t < 22; t++) { m = (a + e) / 2; bak(m); if (x1 - x0 < 1.95 && y1 - y0 < 1.9) e = m; else a = m; } bak(e); t = Math.tan(10 * PI / 180) * e; c.addScaledVector(new T.Vector3(1, 0, 0), (x0 + x1) / 2 * t * kam.aspect); c.z -= (y0 + y1) / 2 * t / 0.8; } return { c: c, m: e };
    }
    function boncukR(k) { return (KALIN[k] || 0.03) + 0.016; }
    function yer(k) { var z = SZ[k]; return k < 3 ? h > 220 ? [-1.25, 4.6, -2.3, 2.3, 0.9] : [-0.75, 4.6, Math.min(z - 0.75, -0.5), Math.max(z + 0.6, 0.45), 1.05] : [-4.6, 0.35, -2.1, 0.55, 1.4]; }
    function kabloRenk(q, k, yandi) { q.m.material.color.copy(E.col(yandi ? "#0d0b0b" : q.renk)); q.m.material.emissiveIntensity = yandi ? 0 : Math.pow(k, 1.6) * 1.5; }
    return {
      cv: cv,
      boyut: function (W, H) { w = Math.max(2, W); h = Math.max(2, H); r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(w, h, false); if (o) { hedef = kadraj(o.hepsi ? [-4.4, 4.4, -2.2, 2.2, 1] : yer(o.yol)); simdi = { c: hedef.c.clone(), m: hedef.m }; } },
      kur: function (d) { var ay = o && o.yol === d.yol && !o.hepsi === !d.hepsi; o = d; if (ay) return; hedef = kadraj(o.hepsi ? [-4.4, 4.4, -2.2, 2.2, 1] : yer(o.yol)); if (!simdi || az.matches) simdi = { c: hedef.c.clone(), m: hedef.m }; },
      /* etiketlerin tuvaldeki yeri */
      yer: function (ad) { var p = ad === "motor" ? o.yol ? [3.0, 0, SZ[o.yol] + 0.95] : [3.45, 1.12, SZ[0] - 0.6] : ad === "civata" ? [2.75, 0.1, SZ[0] + 0.95] : ad === "surucu" ? [o.yol ? 1.75 : 1.25, 0.45, SZ[o.yol] - 0.3] : ad === "aku" ? [-3.45, 1.05, -1.5] : ad === "ana" ? [-1.8, 0.62, -1.9] : [PX - 0.35, 0.3, 0.1]; v3.set(p[0], p[1], p[2]).project(kam); return [(v3.x + 1) / 2, (1 - v3.y) / 2]; },
      ciz: function (dt) {
        saat += dt; var q = dt ? Math.min(1, dt * 5) : 1, d = o.an, y; simdi.c.lerp(hedef.c, q); simdi.m += (hedef.m - simdi.m) * q; kam.position.copy(simdi.c).addScaledVector(YON, simdi.m); kam.lookAt(simdi.c); kam.updateMatrixWorld(); dum.visible = false;
        hat.forEach(function (H, j) {
          var x = o.hat[j], bu = o.yol === j, c = bu ? d : { don: 0, akim: 0, isi: 0, atti: 0, yandi: 0 }; if (o.yol === 3 && o.guc) c = { don: d.don, akim: d.akim, isi: 0, atti: 0, yandi: 0 };
          [H.arti, H.eksi].forEach(function (t) { t.m.visible = !!x.k; if (x.k) t.kur(KALIN[x.k]); kabloRenk(t, c.isi, c.yandi); }); H.arti.f(dt, x.k ? c.akim * 1.5 : 0, boncukR(x.k)); H.faz[0].f(dt, x.k && x.s ? c.akim * 1.5 : 0, 0.05);
          for (y in H.kes) H.kes[y].visible = +y === x.s; H.kalk += ((c.atti ? 1 : 0) - H.kalk) * (dt ? Math.min(1, dt * 14) : 1); if (H.kes[x.s]) H.kes[x.s].position.set(PX + 0.2, 0.31 + H.kalk * 0.34, H.y);
          H.w += (c.don * 13 - H.w) * (dt ? Math.min(1, dt * (d.sik ? 14 : 3)) : 0); H.M.userData.don.rotation.z -= H.w * dt; H.U.userData.led(c.akim > 0 && !c.atti ? 1.6 : 0);
          if (bu && c.isi > 0.55 || dw && bu) { dum.visible = true; dum.position.copy(H.arti.c.getPoint(0.55)); }
        });
        civ.visible = !!o.civ; if (o.civ) hat[0].M.userData.don.rotation.z = 0.42;
        var m = o.ana, a4 = o.yol === 3, c4 = a4 ? d : { isi: 0, yandi: 0, akim: o.guc ? d.akim : 0, atti: 0 }; C.visible = !!m.s; if (m.s && C.userData.son !== m.s) { C.userData.son = m.s; C.userData.yaz(m.s + " A"); } C.userData.kol.rotation.z += ((c4.atti ? -0.95 : 0) - C.userData.kol.rotation.z) * (dt ? Math.min(1, dt * 12) : 1);
        ana.arti.concat(ana.eksi).forEach(function (t) { t.m.visible = !!m.k; if (m.k) t.kur(KALIN[m.k]); kabloRenk(t, c4.isi, c4.yandi); }); ana.arti.forEach(function (t) { t.f(dt, m.k && m.s ? c4.akim * 1.5 : 0, boncukR(m.k)); }); if (a4 && (d.isi > 0.55 || dw)) { dum.visible = true; dum.position.copy(ana.arti[1].c.getPoint(0.4)); }
        y = o.guc && !d.atti && !d.yandi || !a4; if (X.userData.son !== y) { X.userData.son = y; X.userData.text(y ? "Hazır" : "", "", "#7fe0a4"); } rl(y ? 1.6 : 0);
        dw = d.isi > 0.55 || d.yandi ? Math.min(1, dw + (dt || 1) * 1.6) : 0; if (dum.visible) dum.children.forEach(function (p, j) { var u = (saat * 0.34 + j / 14) % 1; p.position.set(Math.sin(j * 2.4 + u * 3) * 0.22 * u + (j % 3 - 1) * 0.16, u * 1.15, Math.cos(j * 1.7 + u * 2) * 0.14 * u); p.scale.setScalar(0.26 + u * 0.62); p.material.opacity = dw * 0.36 * Math.sin(u * PI); }); r.render(s, kam);
      }
    };
  })() || (function () { /* 3B çizilemeyen cihazda düz şema: kesici, kablo, motor */
    var NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg"), o; sv.setAttribute("viewBox", "0 0 360 150"); sv.setAttribute("aria-hidden", "true"); function p(ad, a, yazi) { var e = document.createElementNS(NS, ad), i; for (i in a) e.setAttribute(i, a[i]); if (yazi) e.textContent = yazi; sv.append(e); }
    return { cv: sv, duz: true, boyut: function () {}, kur: function (d) { o = d; }, ciz: function () {
      var h = o.yol === 3 ? o.ana : o.hat[o.yol], d = o.an; sv.replaceChildren(); if (h.k) p("path", { d: "M70 75H286", stroke: d.yandi ? "#0d0b0b" : d.isi > 0.5 ? "#ff7a2a" : "#c8322b", "stroke-width": KALIN[h.k] * 260 }); p("rect", { x: 20, y: d.atti ? 22 : 45, width: 76, height: 60, rx: 12, fill: h.s ? RENK[h.s] : "none", stroke: "currentColor", "stroke-width": 2 }); if (h.s) p("text", { x: 58, y: d.atti ? 59 : 82, fill: "#12110f" }, h.s + " A"); p("circle", { cx: 300, cy: 75, r: 42, fill: d.don > 0 ? "#9fc5ad" : "#8d878a" }); if (o.civ) p("path", { d: "M270 45L330 105", stroke: "#fbbf24", "stroke-width": 9 }); p("text", { x: 300, y: 82, fill: "#12110f" }, o.yol === 3 ? "robot" : "motor"); } };
  })();

  /* ---------- sayfa ---------- */
  var kok = document.getElementById("pano"), biten, no, a, sec, kos, guc = false; try { biten = JSON.parse(localStorage.getItem("ep-pano")); } catch (e) { biten = null; } if (!Array.isArray(biten)) biten = [];
  if (KAYIT.K.az) document.documentElement.dataset.az = "";
  function dugme(yazi, f, sinif) { var d = n("button", "dugme" + (sinif ? " " + sinif : ""), yazi); d.type = "button"; d.onclick = f; return d; }
  function bul(s) { return kok.querySelector(s); }
  /* düğmeler yer değiştirince ilk yarım saniyedeki tık ve basılı tutulan tuş sayılmaz */
  var degisti = 0; function taze() { degisti = performance.now(); }
  kok.addEventListener("click", function (e) { if (e.target.closest(".alt .dugme") && performance.now() - degisti < 500) { e.preventDefault(); e.stopPropagation(); } }, true);
  kok.addEventListener("keydown", function (e) { if (e.repeat && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); } }, true);
  function de() { var d = bul(".neden"); d.replaceChildren.apply(d, arguments); }
  var DUR = { don: 0, akim: 0, isi: 0, atti: 0, yandi: 0, sik: 0 };
  /* panonun o andaki hâli: önceki turların hatları kurulu, bu turunki seçilene göre */
  function durum() {
    var h = [{ k: 12, s: 40 }, { k: 14, s: 30 }, { k: 18, s: 20 }].map(function (x, i) { return i < a.yol || a.sik ? x : {}; }), bu = { k: sec.k, s: sec.s }, ek = a.o && sec.o ? a.o.filter(function (q) { return q[0] === sec.o; })[0][3] : {}; if (ek.k) bu.k = ek.k; if (ek.s) bu.s = ek.s; if (a.yol < 3) h[a.yol] = bu;
    return { yol: a.yol, hat: h, ana: a.yol === 3 ? bu : { k: 6, s: 120 }, civ: a.sik && !ek.yuk, yuk: ek.yuk || a.yuk, an: kos ? an(kos.r.tip, kos.t, kos.r.kara) : DUR, guc: !!kos, hepsi: !!kos && kos.bitti && kos.r.tip === "oldu" && a.yol === 3 };
  }
  function kesit(k) { var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), q = KALIN[k] * 190; s.setAttribute("viewBox", "0 0 40 40"); s.setAttribute("aria-hidden", "true"); [[q + 2.5, "#c8322b"], [q * 0.82, "#d99a5b"]].forEach(function (x) { var c = document.createElementNS("http://www.w3.org/2000/svg", "circle"); c.setAttribute("cx", 20); c.setAttribute("cy", 20); c.setAttribute("r", x[0]); c.setAttribute("fill", x[1]); s.append(c); }); return s; }
  function grup(ad, tur, l) {
    var g = n("div", "grup"), b = n("b", "", ad), d = n("div", "sira"); g.setAttribute("role", "group"); g.setAttribute("aria-label", ad); g.append(b, d);
    l.forEach(function (v) { var x = n("button", "sik"), o = tur === "o"; x.type = "button"; x.dataset[tur] = o ? v[0] : v; if (tur === "k") x.append(kesit(v)); if (tur === "s") { var i = n("i"); i.style.background = RENK[v]; x.append(i); } x.append(n("span", "", o ? v[1] : v + (tur === "k" ? " AWG" : " A"))); if (o && v[2]) x.append(" ", n("small", "", v[2])); if (l.length === 1 && !o) { x.setAttribute("aria-disabled", "true"); x.append(" ", n("small", "", "takılı")); } x.onclick = function () { sectir(tur, o ? v[0] : v); }; d.append(x); }); return g;
  }
  function sectir(tur, v) { if (kos && (!kos.bitti || kos.r.tip === "oldu") || a[tur].length === 1) return; if (kos) { kos = null; de(a.t); } sec[tur] = v; yenile(); }
  function yenile() { kok.querySelectorAll(".sik").forEach(function (b) { ["k", "s", "o"].forEach(function (t) { if (b.dataset[t] != null) b.setAttribute("aria-pressed", String(b.dataset[t] === String(sec[t]))); }); }); var g = bul(".guc"); if (g) g.disabled = !(sec.k && sec.s && (!a.o || sec.o)); CIZ.kur(durum()); if (az.matches || CIZ.duz) CIZ.ciz(0); etiket(); }
  function ac(i) {
    taze(); no = i; a = TUR[no]; kos = null; sec = { k: a.k.length === 1 ? a.k[0] : null, s: a.s.length === 1 ? a.s[0] : null, o: null };
    var sor = n("section", "sor"), h = n("h1", "", a.h), ad = n("p", "ad"), sh = n("section", "saha"), pr = n("section", "secim"), alt = n("div", "alt"), d = n("p", "neden", a.t); h.tabIndex = -1; d.setAttribute("role", "status"); ad.append(n("b", "", "Panoyu kur"), n("span", "", no + 1 + " / " + TUR.length)); sor.append(ad, h);
    sh.setAttribute("role", "img"); sh.setAttribute("aria-label", "Robotun elektrik panosu. " + a.ad + " " + a.yuk + " amper çekiyor."); sh.append(CIZ.cv); (CIZ.duz ? [["motor", a.ad]] : a.yol === 3 ? [["aku", "Akü"], ["ana", "Ana kesici"], ["pdh", "Güç dağıtım"]] : [["motor", a.ad], a.sik ? ["civata", "Sıkışan cıvata"] : ["surucu", "Sürücü"]]).forEach(function (q) { var e = n("span", CIZ.duz ? "et ust-et" : "et", q[1]); e.dataset.et = q[0]; if (q[0] === "motor") e.append(" ", n("b", "", a.yuk + " A")); sh.append(e); });
    if (a.yol === 3) { var yk = n("span", "et ust-et", "Üç motor birlikte"); yk.append(n("b", "", a.yuk + " A")); sh.append(yk); }
    if (a.o) pr.append(grup("Ne yaparsın?", "o", a.o)); else pr.append(grup("Kablo", "k", a.k), grup(a.yol === 3 ? "Ana kesici" : "Kesici", "s", a.s)); alt.append(d, dugme("Gücü ver", bas, "guc")); kok.className = "pano"; kok.replaceChildren(KAYIT.ust("panoyu-kur.html", "index.html"), sor, sh, pr, alt); scrollTo(0, 0); CIZ.kur(durum()); yenile(); boyut(); h.focus({ preventScroll: true });
  }
  function bas() {
    taze(); if (kos && !kos.bitti) return; var d = durum(); kos = { r: sonuc(a, d.yol === 3 ? d.ana.k : d.hat[a.yol].k, d.yol === 3 ? d.ana.s : d.hat[a.yol].s, d.yuk), t: 0, bitti: false }; de("Güç verildi."); bul(".guc").disabled = true; if (az.matches) { kos.t = SURE[kos.r.tip]; bitir(); }
  }
  function bitir() {
    kos.bitti = true; taze(); var r = kos.r, g = bul(".guc"); TINI.cal(r.tip === "oldu" ? "dogru" : "yanlis"); if (r.tip !== "oldu") { de(n("b", "", r.b + " "), r.n); g.disabled = false; g.textContent = "Yeniden dene"; if (document.activeElement === document.body) g.focus({ preventScroll: true }); CIZ.kur(durum()); if (az.matches || CIZ.duz) CIZ.ciz(0); return; }
    if (biten.indexOf(a.id) < 0) { biten.push(a.id); try { localStorage.setItem("ep-pano", JSON.stringify(biten)); } catch (e) { /* saklanamazsa oyun yine sürer */ } }
    var ileri = dugme(no + 1 < TUR.length ? "Sıradaki hat" : "Bitir", function () { no + 1 < TUR.length ? ac(no + 1) : KAPI.son(bitti); }); kok.querySelectorAll(".sik").forEach(function (b) { b.setAttribute("aria-disabled", "true"); }); de(n("b", "", r.b + " "), r.n + " ", dersi(a.d, no + 1)); g.replaceWith(ileri); if (a.yol === 3) kok.querySelectorAll(".et").forEach(function (e) { e.remove(); }); CIZ.kur(durum()); if (az.matches || CIZ.duz) CIZ.ciz(0); ileri.focus({ preventScroll: true });
  }
  /* derse gider; geri dönünce kaldığı yerden sürer */
  function dersi(d, sonra) { var l = n("a", "dersi", "Dersi: " + DERS[d]); l.href = "ders.html#" + d; l.onclick = function () { history.replaceState({ sonra: sonra }, ""); }; return l; }
  function donus() { var s = history.state && history.state.sonra; if (s != null) history.replaceState(null, ""); return s; }
  function bitti() {
    TINI.cal("bitti"); taze(); a = null; kos = null; var h = n("h1", "", "Pano kuruldu"), l = n("ul", "isler"), alt = n("div", "alt"), p = n("p", "", "Önce motorun çektiği akım, sonra onu geçiren kesici, sonra o kesiciye dayanan kablo. Motor akımları örnek değerdir, ısınma hızlandırıldı: gerçek kesici hemen değil, ısınınca atar. Kendi panonda o yılın kural kitabındaki tabloya bak. "); h.tabIndex = -1;
    TUR.forEach(function (g, i) { var li = n("li"), b = n("button"); b.type = "button"; b.append(n("b", "", g.o ? "Sıkışan motor" : g.ad), n("span", "", g.o ? "Önce nedeni bul" : { surus: "40 A · 12 AWG", toplayici: "30 A · 14 AWG", kucuk: "20 A · 18 AWG", ana: "120 A · 6 AWG" }[g.id])); b.onclick = function () { ac(i); }; li.append(b); l.append(li); }); alt.append(dugme("Baştan oyna", function () { ac(0); })); kok.className = "bitti"; kok.replaceChildren(KAYIT.ust("panoyu-kur.html", "index.html"), h, p, l, alt); scrollTo(0, 0); h.focus({ preventScroll: true });
  }
  function etiket() { kok.querySelectorAll("[data-et]").forEach(function (e) { if (CIZ.duz) { e.lastChild.textContent = durum().yuk + " A"; return; } var p = CIZ.yer(e.dataset.et); var g = e.parentNode.clientWidth, y = e.offsetWidth / 2 + 6; if (e.dataset.et === "motor" && a.yol) p[0] -= e.offsetWidth / 2 / g; /* alt sıralarda etiket motorun solunda biter, komşu motoru örtmez */ e.style.left = Math.max(y, Math.min(g - y, p[0] * g)) + "px"; e.style.top = Math.max(28, Math.min(e.parentNode.clientHeight - 6, p[1] * e.parentNode.clientHeight)) + "px"; if (e.dataset.et === "civata") e.hidden = !durum().civ; if (e.dataset.et === "motor") e.lastChild.textContent = durum().yuk + " A"; }); }
  function boyut() { var s = bul(".saha"); if (!s) return; CIZ.kur(durum()); CIZ.boyut(s.clientWidth, s.clientHeight); CIZ.ciz(0); etiket(); }
  var sonz = 0; requestAnimationFrame(function don(z) {
    requestAnimationFrame(don); var dt = Math.min(0.05, (z - sonz) / 1000 || 0); sonz = z; if (document.hidden || !a || az.matches) return; if (CIZ.duz && !(kos && !kos.bitti)) return;
    if (kos) { var e = kos.t; kos.t += dt; if (!kos.bitti) { if (kos.r.tip === "korumasiz" && e < SIK && kos.t >= SIK) de("Motor sıkıştı, akım arttı."); if (kos.t >= SURE[kos.r.tip]) bitir(); } }
    CIZ.kur(durum()); CIZ.ciz(dt); etiket();
  });
  function basla() { var s = donus(), i; if (s != null) return s < TUR.length ? ac(s) : KAPI.son(bitti); i = TUR.findIndex(function (x) { return "#" + x.id === location.hash; }); if (i < 0) i = TUR.findIndex(function (x) { return biten.indexOf(x.id) < 0; }); ac(i < 0 ? 0 : i); }
  addEventListener("resize", boyut); window.PANO_DENEME = { TUR: TUR, ac: ac, sec: sectir, bas: bas, bitti: bitti, durum: function () { return { no: no, sec: sec, bitti: kos && kos.bitti, tip: kos && kos.r.tip, duz: !!CIZ.duz }; } };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(basla, basla);
})();
