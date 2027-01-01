/* Mekanik derslerinin modelleri. Her sahne: durumlar (kamera), set(id, değer), olc (ölçülen sayılar), parca (dokunulan), tutamak (sürüklenen). */
(function () {
  "use strict";
  var FRC = window.FRC, T = window.THREE, Q = window.Parts, M = window.Models, PI = Math.PI, put = Q && Q.put; if (!T || !FRC.K) return;

  /* İki ya da üç dişli bir plakada; giriş kolu elle çevrilir, çıkış makarası ipteki yükü kaldırır. */
  FRC.scene("disli", function (c) {
    var n = [12, 36], ara = 0, aci = 0, hiz = 0, hedef = 0, yukVar = false, giris = 0.5, kutu = new T.Group(), dis = [], mil = [], x = []; c.root.add(kutu);
    var OLC = 1.5; kutu.scale.setScalar(OLC); kutu.position.y = 2.3;
    var ayak = new T.Group(); [0, 1].forEach(function () { ayak.add(put(Q.tube(0.14, 1.5, 0.14, { p: 0.16, c: "#8d8482" }), 0, -1.5, -0.36)); }); ayak.add(put(Q.box(2.5, 0.09, 1.1, Q.alu("#6b6265"), 0.02), 0, -1.59, -0.1)); kutu.add(ayak);
    var plaka = null, kol = new T.Group(), yuk = new T.Group(), ip = Q.rod(0.012, 1, Q.fabric("#f5f4f4"), "y"), makara = new T.Group();
    kol.add(put(Q.plate(Q.rr(0.62, 0.13, 0.06), 0.06, Q.steel(), 0.012), 0.25, 0, 0.42), put(Q.rod(0.055, 0.3, Q.plastic("#2b2427"), "z"), 0.5, 0, 0.6), Q.bolts("cap", 0.045, [[0, 0, 0.46]], "z"));
    makara.add(Q.lathe([[0.1, -0.16], [0.3, -0.16], [0.3, -0.13], [0.2, -0.12], [0.2, 0.12], [0.3, 0.13], [0.3, 0.16], [0.1, 0.16]], Q.alu("#8d8482"), 40, "z")); makara.position.z = -0.42;
    yuk.add(put(Q.box(0.42, 0.36, 0.42, Q.steel("#4a4342"), 0.03), 0, -0.36, 0), put(Q.rod(0.05, 0.12, Q.steel(), "y"), 0, 0.05, 0)); kutu.add(ip, yuk);
    function kur() {
      dis.concat(mil, plaka || []).forEach(function (o) { kutu.remove(o); }); dis = []; mil = []; var l = ara ? [n[0], ara, n[1]] : n, r = l.map(function (k) { return M.gearRadius(k); }), i; x = [0];
      for (i = 1; i < l.length; i++) x[i] = x[i - 1] + r[i - 1] + r[i]; var orta = (x[x.length - 1] + r[r.length - 1] - r[0]) / 2;
      l.forEach(function (k, j) { var g = M.gear(k, j === 0 ? "#fbbf24" : j === l.length - 1 ? "#dedbd8" : "#9fc5ad"), m = Q.hex(0.085, 1.1); x[j] -= orta; g.position.x = x[j]; m.rotation.x = 0; m.position.x = x[j]; m.position.z = -0.12; dis.push(g); mil.push(m); kutu.add(g, m); });
      var s = Q.rr(x[x.length - 1] - x[0] + r[0] + r[r.length - 1] + 0.24, Math.max.apply(0, r) * 1.1, 0.16); l.forEach(function (_, j) { Q.hole(s, x[j] - (r[r.length - 1] - r[0]) / 2, 0, 0.1); });
      plaka = Q.plate(s, 0.05, Q.alu("#6b6265"), 0.012); plaka.position.set((r[r.length - 1] - r[0]) / 2, 0, -0.24); kutu.add(plaka); ayak.position.x = plaka.position.x; ayak.children.forEach(function (o, j) { if (j < 2) o.position.x = (j ? 1 : -1) * Math.max(0.3, (x[x.length - 1] - x[0]) / 2 - 0.1); }); dis[0].add(kol); mil[mil.length - 1].add(makara); makara.visible = ip.visible = yuk.visible = yukVar; yerles();
    }
    function yerles() { var a = aci, l = ara ? [n[0], ara, n[1]] : n, i; dis.forEach(function (g, j) { if (j) a = M.meshAngle(a, l[j - 1], l[j], 0); g.rotation.z = a; mil[j].rotation.z = a; });
      if (yukVar) { i = x[x.length - 1]; var h = Math.max(-1.5, Math.min(-0.25, -1.45 + Math.abs(aci) * n[0] / n[1] * 0.2)); yuk.position.set(i - 0.2, h, -0.42); ip.position.set(i - 0.2, h / 2 + 0.05, -0.42); ip.scale.y = Math.max(0.05, -h - 0.1); } }
    function cikis() { return aci * n[0] / n[1] * (ara ? 1 : -1); }
    kur();
    return {
      states: { iki: { cam: [1.6, 3.0, 8.5], look: [0, 2.3, 0] }, uc: { cam: [1.6, 3.0, 9.5], look: [0, 2.3, 0] }, yuk: { cam: [2.6, 2.6, 8.8], look: [0, 1.8, 0] } },
      enter: function (d) { var v = d === "yuk", a = d === "uc" ? 20 : 0; if (d === "uc") n = [16, 24]; if (v !== yukVar || a !== ara || d === "uc") { yukVar = v; ara = a; aci = 0; hiz = 0; kur(); } else { hiz = 0; } },
      set: function (id, v) { if (id === "giren" || id === "cikan") { n[id === "giren" ? 0 : 1] = v; kur(); } else if (id === "aci") { aci = v; hiz = 0; yerles(); } else if (id === "motor") hiz = v; },
      update: function (t, dt) { if (!hiz) return; aci -= hiz * dt; if (yukVar && Math.abs(aci) * n[0] / n[1] * 0.2 > 1.2) { hiz = 0; } yerles(); },
      olc: function () { return [{ k: "oran", ad: "Oran", v: n[1] / n[0], b: ": 1", h: 2, en: 0.5, cok: 6 }, { k: "giris", ad: "Giriş", v: Math.abs(aci) / 2 / PI, b: "tur", h: 1, en: 0, cok: 6 }, { k: "cikis", ad: "Çıkış", v: Math.abs(cikis()) / 2 / PI, b: "tur", h: 2, en: 0, cok: 3 }]; },
      get parca() { var p = { giren: dis[0], cikan: dis[dis.length - 1] }; if (ara) p.ara = dis[1]; return p; },
      get tutamak() { return [{ o: dis[0], id: "aci", eksen: "x", adim: -0.02, min: -60, max: 60, oku: function () { return aci; } }]; }
    };
  });

  /* ==== ortak araçlar (aşağıdaki sahneler) ==== */
  var K = FRC.K, E = window.EP, K_AK = 0xf5f4f4, C_SARI = 0xfbbf24, ACIK = "#dedbd8", ORTA = "#a5a2a6", KOYU = "#6b6265", KARA = "#2b2427", SARI = "#fbbf24", YESIL = "#9fc5ad", MAVI = "#5190d6", MY = 0.24, G0 = 9.81;
  function G() { var g = new T.Group(); for (var i = 0; i < arguments.length; i++) if (arguments[i]) g.add(arguments[i]); return g; }
  /* Parça kendi eksenini korur; dönüş verilirse dıştaki gruba yazılır (Parts.put dönüşü sıfırlıyor). */
  function ko(o, x, y, z, rx, ry, rz) { if (rx || ry || rz) { o = G(o); o.rotation.set(rx || 0, ry || 0, rz || 0); } o.position.set(x || 0, y || 0, z || 0); return o; }
  function sinir(v, a, b) { return v < a ? a : v > b ? b : v; }
  function profil(w, h, d, c, p) { return Q.tube(w, h, d, { c: c || "#c9c6c8", p: p }); }
  function seffaf(w, h, d) { var g = new T.BoxGeometry(w, h, d), o = G(new T.Mesh(g, SEF), new T.LineSegments(new T.EdgesGeometry(g), SEFC)); o.children[0].layers.set(1); o.children[1].layers.set(3); return o; }
  var SEF = new T.MeshBasicMaterial({ color: E.col("#dfe6ea"), transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide }), SEFC = new T.LineBasicMaterial({ color: E.col("#f5f4f4"), transparent: true, opacity: 0.55 });
  /* Delikli deney tablası: üst yüzü y = MY. */
  function masa(w, d, c) {
    var g = G(ko(Q.box(w, 0.14, d, Q.alu(c || "#8d8a8e"), 0.03), 0, 0.1, 0)), dl = new T.CircleGeometry(0.045, 10).rotateX(-PI / 2), sy = Q.black("#3a3436"), nx = Math.floor((w - 0.3) / 0.5), nz = Math.floor((d - 0.3) / 0.5), i, j;
    for (i = 0; i <= nx; i++) for (j = 0; j <= nz; j++) { var o = E.mesh(dl, sy, (i - nx / 2) * 0.5, MY + 0.003, (j - nz / 2) * 0.5); o.castShadow = false; g.add(o); }
    Q.corners(w / 2 - 0.35, d / 2 - 0.35, 0.05).forEach(function (p) { g.add(ko(Q.rod(0.17, 0.1, Q.rubber(), "y", 20), p[0], p[1], p[2])); }); return Q.bake(g);
  }
  /* Tabana köşebentle basan dik profil. */
  function direk(h, w, d, c) { var g = G(ko(profil(w, h, d, c), 0, 0, 0)); [1, -1].forEach(function (k) { g.add(ko(Q.gusset(0.42, 0.18), k * (w / 2 + 0.1) - k * 0.09, 0.09, d / 2 + 0.012, 0, k < 0 ? PI : 0, 0)); }); return Q.bake(g); }
  function cubuk(r, m) { var o = E.mesh(new T.CylinderGeometry(r, r, 1, 10), m), a = new T.Vector3(), b = new T.Vector3(), up = new T.Vector3(0, 1, 0); o.ko = function (p, q) { a.fromArray(p); b.fromArray(q); o.position.copy(a).add(b).multiplyScalar(0.5); b.sub(a); var l = b.length(); o.visible = l > 1e-4; if (l > 1e-4) { o.scale.set(1, l, 1); o.quaternion.setFromUnitVectors(up, b.normalize()); } return o; }; return o; }
  function ip(r) { return cubuk(r || 0.022, Q.fabric("#f5f4f4")); }
  /* Askıda ağırlık diskleri; üst ucu y = 0. n disk görünür. */
  function agirlik(en, r) { var g = G(ko(Q.rod(0.035, 0.34 + en * 0.15, Q.steel(), "y"), 0, -(0.34 + en * 0.15) / 2, 0), ko(E.mesh(new T.TorusGeometry(0.09, 0.025, 8, 20), Q.steel()), 0, 0.03, 0)), d = [], i;
    for (i = 0; i < en; i++) { var k = Q.bake(G(Q.lathe([[0.05, 0], [r - 0.03, 0], [r, 0.02], [r, 0.115], [r - 0.03, 0.135], [r * 0.72, 0.135], [r * 0.68, 0.12], [0.05, 0.12]], Q.steel(i % 2 ? "#57504f" : "#4a4342"), 36), ko(Q.box(r * 0.9, 0.1, 0.07, Q.black("#1d1919"), 0), r * 0.5, 0.02, 0))); k.position.y = -(0.34 + en * 0.15) + i * 0.145; g.add(k); d.push(k); }
    g.add(ko(Q.lathe([[0, 0], [r * 0.5, 0], [r * 0.5, 0.04], [0, 0.04]], Q.steel(), 24), 0, -(0.36 + en * 0.15), 0)); g.koy = function (n) { d.forEach(function (o, j) { o.visible = j < n; }); }; return g; }
  /* Köpük top; dikişi dönüşünü gösterir. */
  function topu(r, c) { var s = Q.plastic("#7a5208"), g = G(E.mesh(new T.SphereGeometry(r, 36, 24), Q.plastic(c || SARI))); [[0, 0], [PI / 2, 0], [0, PI / 2]].forEach(function (a) { var o = E.mesh(new T.TorusGeometry(r * 0.998, r * 0.018, 6, 48), s); o.castShadow = false; o.rotation.set(a[0], a[1], 0); g.add(o); }); return Q.bake(g); }
  /* İbreli gösterge, yüzü +z. koy(0..1) */
  function kadran(r) { var g = G(Q.lathe([[0, -0.1 * r], [r, -0.1 * r], [r * 1.06, 0], [r * 1.06, r * 0.12], [r * 0.97, r * 0.12], [r * 0.95, r * 0.05], [0, r * 0.05]], Q.plastic(KARA), 48, "z"), ko(Q.lathe([[r * 0.94, 0], [r * 0.94, 0.01], [0, 0.01]], Q.plastic("#f5f4f4"), 48, "z"), 0, 0, r * 0.055)), i;
    for (i = 0; i <= 20; i++) { var a = (225 - i * 13.5) * PI / 180, b = i % 5 ? 0.09 : 0.18; var t = E.mesh(new T.BoxGeometry(r * b, r * (i % 5 ? 0.02 : 0.04), 0.01), Q.black()); t.castShadow = false; g.add(ko(t, Math.cos(a) * r * (0.86 - b / 2), Math.sin(a) * r * (0.86 - b / 2), r * 0.07 + 0.01, 0, 0, a)); }
    Q.bake(g); var n = G(ko(Q.box(r * 0.8, r * 0.05, 0.02, Q.plastic("#a92e26"), 0), r * 0.28, 0, 0), Q.rod(r * 0.09, 0.05, Q.black(), "z")); n.position.z = r * 0.12; g.add(n); g.koy = function (v) { n.rotation.z = (225 - sinir(v, 0, 1) * 270) * PI / 180; }; g.koy(0); return g; }
  /* Yazılı pano: ciz(x, w, h) tuvale çizer. */
  function pano(w, h, px) { var c = document.createElement("canvas"); c.width = px; c.height = Math.round(px * h / w); var x = c.getContext("2d"), t = new T.CanvasTexture(c), m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false })), g = G(m); t.encoding = T.sRGBEncoding; t.anisotropy = 4; m.position.z = 0.045;
    g.add(Q.bake(G(ko(Q.box(w + 0.16, h + 0.16, 0.07, Q.alu(KOYU), 0.02), 0, -h / 2 - 0.08, 0)))); g.ciz = function (f) { x.clearRect(0, 0, c.width, c.height); f(x, c.width, c.height); t.needsUpdate = true; }; return g; }
  /* Her adım açılışında başlangıç ayarlarını kurar. */
  function baslat(ilk, set) { return { gir: function (d) { for (var k in ilk[d]) set(k, ilk[d][k], d); }, cik: function () {} }; }
  function sigdir() { if (window.SAHNELIK && window.SAHNELIK.yenidenOlc) window.SAHNELIK.yenidenOlc(); }
  function dokun(id, v) { if (window.SAHNELIK && window.SAHNELIK.tutuldu) window.SAHNELIK.tutuldu(id, v); }
  function kapat(l) { l.forEach(function (o) { if (o.parent) o.parent.remove(o); }); l.length = 0; }

  /* ==== robot: 1 birim = 25 cm, önü +x. Genel çizimdir; hiçbir takımın robotu değildir. ==== */
  function kucukModul() {
    var g = new T.Group(), sab = new T.Group(), yon = new T.Group(), w = M.wheel(0.2, 0.15, ACIK); sab.add(ko(Q.box(0.62, 0.035, 0.62, Q.alu("#8d8482"), 0.006), 0, 0.46, 0), Q.bolts("cap", 0.02, Q.corners(0.26, 0.26, 0.495), "y"));
    [[-0.14, 0.16], [0.16, -0.14]].forEach(function (p) { sab.add(ko(Q.motor(0.115, 0.4, { fins: 16, c: "#201818", wires: 0 }), p[0], 0.7, p[1], PI / 2)); });
    [1, -1].forEach(function (k) { yon.add(ko(Q.box(0.18, 0.34, 0.025, Q.alu("#8d8482"), 0.004), 0, 0.09, k * 0.11)); }); yon.add(ko(Q.rod(0.25, 0.05, Q.steel(), "y", 40), 0, 0.42, 0)); Q.bake(sab); Q.bake(yon);
    w.rotation.y = PI / 2; w.position.y = 0.2; yon.add(w); g.add(sab, yon); g.userData = { yon: yon, teker: w.userData.spin }; return g;
  }
  function robotum(o) {
    o = o || {}; var g = new T.Group(), p = {}, a = "#c9c6c8", i, s, k; g.p = p; g.mod = [];
    p.profil = Q.bake(G(ko(profil(2.8, 0.2, 0.1, a, 0.17), 0, 0.24, 1.35), ko(profil(2.8, 0.2, 0.1, a, 0.17), 0, 0.24, -1.35), ko(profil(0.1, 0.2, 2.6, a, 0.17), 1.35, 0.24, 0), ko(profil(0.1, 0.2, 2.6, a, 0.17), -1.35, 0.24, 0), ko(profil(0.1, 0.2, 2.6, a, 0.17), 0.62, 0.24, 0), ko(profil(0.1, 0.2, 2.6, a, 0.17), -0.62, 0.24, 0)));
    p.kosebent = new T.Group(); for (i = 0; i < 4; i++) p.kosebent.add(ko(G(ko(Q.gusset(0.44, 0.13, "#f5f4f4"), -1.33, 0.452, 1.33, -PI / 2)), 0, 0, 0, 0, i * PI / 2 || 1e-9)); [[0.62, 1], [-0.62, 1], [0.62, -1], [-0.62, -1]].forEach(function (q) { p.kosebent.add(ko(Q.gusset(0.34, 0.13, "#f5f4f4"), q[0], 0.452, q[1] * 1.33, q[1] > 0 ? -PI / 2 : PI / 2)); }); Q.bake(p.kosebent);
    s = Q.rr(2.6, 2.6, 0.05); for (i = -7; i < 8; i++) for (k = -7; k < 8; k++) if (Math.abs(i) < 5 || Math.abs(k) < 5) Q.hole(s, i * 0.16, k * 0.16, 0.04); p.altsac = Q.bake(G(ko(Q.plate(s, 0.02, Q.alu("#77757a"), 0, 6), 0, 0.23, 0, PI / 2)));
    p.modul = new T.Group(); [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(function (c, j) { var m = kucukModul(); m.position.set(c[0] * 1.04, 0, c[1] * 1.04); m.children[0].rotation.y = j * PI / 2; p.modul.add(m); g.mod.push(m.userData); });
    var e = G(ko(Q.panel(0.95, 0.5, 0.11), 0.02, 0.26, -0.5), ko(Q.radio(0.32, 0.07, 0.24), 0.95, 0.26, -0.05), ko(Q.box(0.6, 0.11, 0.42, Q.alu("#77757a")), 0.1, 0.26, 0.42), ko(Q.box(0.52, 0.02, 0.34, Q.plastic(KARA)), 0.1, 0.37, 0.42)); for (i = 0; i < 3; i++) e.add(ko(Q.box(0.2, 0.08, 0.28, Q.plastic("#3b383a")), -0.4 + i * 0.27, 0.26, 0.98));
    e.add(Q.cable([[-0.7, 0.85, -0.18], [-0.55, 0.7, -0.4], [-0.42, 0.4, -0.5]], 0.028, "#1d1a1a"), Q.cable([[-0.7, 0.85, 0.18], [-0.5, 0.75, 0.05], [-0.42, 0.42, -0.35]], 0.028, "#da4644"), Q.cable([[0.4, 0.36, -0.3], [0.5, 0.34, 0], [0.3, 0.4, 0.25]], 0.014, SARI)); p.elektronik = Q.bake(e);
    p.aku = Q.bake(G(ko(Q.battery(0.7, 0.62, 0.32, MAVI), 0, 0, 0, 0, PI / 2))); p.aku.position.set(-0.93, 0.26, 0);
    if (o.tampon) { p.tampon = M.bumper(3.62, 3.62, 0.5, 0.36, o.tampon); p.tampon.position.y = 0.2; }
    if (!o.duz) {
      /* depo: direkler ve saydam yanlar */
      var d = new T.Group(); [1, -1].forEach(function (q) { [1.05, -0.2].forEach(function (x) { d.add(ko(profil(0.08, 1.2, 0.08, a, 0.17), x, 0.44, q * 1.2)); }); d.add(ko(profil(1.33, 0.08, 0.08, a, 0.17), 0.425, 1.62, q * 1.2), ko(Q.gusset(0.3, 0.1, "#f5f4f4"), -0.2, 1.62, q * 1.25, q > 0 ? PI : 0, 0, q > 0 ? 0 : -PI / 2)); }); Q.bake(d); d.add(ko(seffaf(1.2, 0.85, 0.02), 0.425, 1.16, 1.2), ko(seffaf(1.2, 0.85, 0.02), 0.425, 1.16, -1.2), ko(seffaf(1.5, 0.02, 2.3), 0.42, 0.78, 0, 0, 0, 0.1)); p.depo = d;
      /* atıcı: iki yan plaka, volan, davlumbaz */
      var t = new T.Group(), y = 1.35, sh = new T.Shape(); [1, -1].forEach(function (q) { [-0.55, -1.25].forEach(function (x) { t.add(ko(profil(0.1, y - 0.42, 0.1, a, 0.17), x, 0.44, q * 0.5)); }); t.add(ko(profil(0.8, 0.1, 0.1, a, 0.17), -0.9, y, q * 0.5)); });
      sh.moveTo(-0.42, 0); sh.lineTo(0.4, 0); sh.lineTo(0.44, 0.34); sh.quadraticCurveTo(0.42, 0.88, 0, 0.94); sh.quadraticCurveTo(-0.46, 0.88, -0.46, 0.4); sh.closePath(); [[0, 0.42, 0.06], [-0.25, 0.17, 0.08], [0.22, 0.15, 0.07], [-0.26, 0.66, 0.08], [0.22, 0.68, 0.07]].forEach(function (h) { Q.hole(sh, h[0], h[1], h[2]); });
      [1, -1].forEach(function (q) { t.add(ko(Q.plate(sh, 0.03, Q.alu(ACIK)), -0.9, y + 0.1, q * 0.42), Q.bolts("cap", 0.02, Q.circle(6, 0.1, q * 0.44).map(function (c) { return [c[0] - 0.9, c[1] + y + 0.52, c[2]]; }), q > 0 ? "z" : "-z")); });
      var hd = new T.CylinderGeometry(0.44, 0.44, 0.8, 28, 1, true, PI * 0.95, PI * 0.8).rotateX(PI / 2), hm = Q.alu("#8d8482"); hm.side = T.DoubleSide; t.add(ko(E.mesh(hd, hm), -0.9, y + 0.52, 0), ko(Q.motor(0.13, 0.42, { wires: 0 }), -0.9, y + 0.3, 0.68)); p.atici = Q.bake(t);
      var v = G(Q.rod(0.035, 0.95, Q.steel(), "z", 6)); [-0.25, 0, 0.25].forEach(function (z) { v.add(ko(Q.lathe([[0.04, -0.07], [0.2, -0.07], [0.22, -0.05], [0.22, 0.05], [0.2, 0.07], [0.04, 0.07]], Q.rubber(z ? "#2b282a" : "#8a6312"), 30, "z"), 0, 0, z)); }); g.volan = Q.bake(v); g.volan.position.set(-0.9, y + 0.52, 0); p.atici.add(g.volan);
      /* besleyici merdanesi */
      var b = G(Q.rod(0.03, 1, Q.steel(), "z", 6)); for (i = -2; i < 3; i++) b.add(ko(Q.rod(0.13, 0.13, Q.rubber(YESIL), "z", 24), 0, 0, i * 0.18)); g.besle = Q.bake(b); g.besle.position.set(-0.3, 0.98, 0); p.besleyici = G(g.besle, Q.bake(G(ko(Q.box(0.3, 0.45, 0.04, Q.alu("#8d8482")), -0.3, 0.72, 0.55), ko(Q.box(0.3, 0.45, 0.04, Q.alu("#8d8482")), -0.3, 0.72, -0.55), ko(profil(0.1, 0.36, 0.1, a, 0.17), -0.3, 0.42, 0.62), ko(profil(0.1, 0.36, 0.1, a, 0.17), -0.3, 0.42, -0.62))));
      /* toplayıcı: tampon üstünden öne iner */
      var n = new T.Group(), r = new T.Shape(); [[0, 0.13], [-0.11, 0], [0, -0.13], [0.72, -0.5], [1.02, -0.5], [1.12, -0.32], [0.95, -0.16], [0.55, 0.08]].forEach(function (q, j) { r[j ? "lineTo" : "moveTo"](q[0], q[1]); }); r.closePath(); [[0.3, -0.07, 0.08], [0.55, -0.18, 0.08], [0.8, -0.32, 0.06]].forEach(function (h) { Q.hole(r, h[0], h[1], h[2]); });
      [1, -1].forEach(function (q) { n.add(ko(Q.plate(r, 0.04, Q.alu(ACIK)), 0, 0, q * 0.95), Q.bolts("cap", 0.022, [[0.98, -0.36, q * 0.97], [0.62, -0.26, q * 0.97], [0, 0, q * 0.97]], q > 0 ? "z" : "-z"), ko(profil(0.1, 0.46, 0.1, a, 0.17), -0.02, -0.56, q * 0.86)); }); n.add(Q.rod(0.04, 2, Q.steel(), "z", 6), ko(Q.motor(0.11, 0.34, { wires: 0 }), 0.24, 0.14, 0.7)); p.toplayici = G(Q.bake(n)); g.merdane = [];
      [[0.98, -0.36], [0.62, -0.26]].forEach(function (q) { var m = G(Q.rod(0.03, 1.9, Q.steel(), "z", 6)); for (var j = -5; j < 6; j++) m.add(ko(Q.lathe([[0.03, -0.06], [0.12, -0.06], [0.14, -0.04], [0.14, 0.04], [0.12, 0.06], [0.03, 0.06]], Q.rubber(YESIL), 22, "z"), 0, 0, j * 0.165)); Q.bake(m); m.position.set(q[0], q[1], 0); g.merdane.push(m); p.toplayici.add(m); }); p.toplayici.position.set(1.3, 1.02, 0);
    }
    for (k in p) g.add(p[k]); return g;
  }

  /* m00l01, m00l04: iskelet, çarpma, topun yolu */
  FRC.scene("robot", function (c) {
    var r = robotum({ tampon: MAVI }), hali = M.island(4.9, 4.7), hali2 = M.island(9, 5.4), duvar = new T.Group(), tp = topu(0.3), ust = ko(E.mesh(new T.BoxGeometry(0.6, 0.6, 0.6), new T.MeshBasicMaterial({ visible: false })), 2.2, 3.3, 0) /* kadraj topun uçtuğu yeri de alsın */, D, hiz = 3, tampon = 1, ac = 0, acG = 0, x = 0, v = 0, faz = 0, ezik = 0, kuvvet = null, yol = 0, V = new T.Vector3(), once = 0;
    duvar.add(ko(Q.box(0.12, 2, 5, Q.plastic("#e6e2e2"), 0.02), 0, 0.12, 0), ko(profil(0.2, 0.2, 5.1, ORTA), 0, 0, 0), ko(profil(0.2, 0.2, 5.1, ORTA), 0, 2.1, 0)); [-2, 0, 2].forEach(function (z) { duvar.add(ko(profil(0.16, 2, 0.16, ORTA), 0.14, 0.1, z)); }); Q.bake(duvar); duvar.position.x = 4.2; c.root.add(hali, hali2, r, duvar, tp, ust);
    var P = new T.CatmullRomCurve3([[2.75, 0.3], [2.35, 0.36], [2.02, 0.72], [1.5, 1.12], [0.95, 1.22], [0.3, 1.16], [-0.12, 1.24], [-0.5, 1.42], [-1.12, 1.72], [-1.2, 2.15], [-0.8, 2.42], [0.3, 2.85], [1.3, 3.15], [2.2, 3.3]].map(function (p) { return new T.Vector3(p[0], p[1], 0); }), false, "centripetal"), YER = [[0.13, "Yerde"], [0.27, "Toplayıcı"], [0.46, "Depo"], [0.56, "Besleyici"], [0.76, "Atıcı"], [2, "Hedefe uçuyor"]];
    function yer() { for (var i = 0; i < YER.length; i++) if (yol < YER[i][0]) return YER[i][1]; }
    function topKoy() { P.getPointAt(yol, V); tp.position.copy(V); }
    function set(id, d) { if (id === "hiz") { hiz = d; if (faz === 2) geri(); } else if (id === "tampon") { tampon = +d; geri(); } else if (id === "ac") ac = d; else if (id === "carp") { geri(); if (+d) { faz = 1; v = hiz * 4; } } else if (id === "yol") { yol = d; topKoy(); } }
    function geri() { faz = 0; v = 0; x = 0; ezik = 0; kuvvet = null; }
    var B = baslat({ iskelet: { ac: 1, tampon: 1, carp: 0 }, carpma: { ac: 0, tampon: 1, hiz: 3, carp: 0 }, yol: { ac: 0, tampon: 1, carp: 0, yol: 0 } }, set);
    return {
      states: { iskelet: { cam: [6, 6.5, 8], look: [0, 1.2, 0] }, carpma: { cam: [-3.5, 4.2, 10], look: [1, 1, 0] }, yol: { cam: [2.2, 3.4, 10], look: [0.6, 1.8, 0] } },
      enter: function (d) { D = d; duvar.visible = hali2.visible = d === "carpma"; hali.visible = !hali2.visible; tp.visible = ust.visible = d === "yol"; B.gir(d); if (d === "iskelet") { acG = 1; yaz(); } }, exit: B.cik, set: set,
      update: function (t, dt) {
        acG = K.damp(acG, ac, 5, dt);
        if (faz === 1) { x += v * dt * 0.6; var son = 5.74 - (tampon ? 1.87 : 1.46); if (x >= son) { x = son; faz = 2; ezik = 1; var s = tampon ? 0.06 : 0.008; kuvvet = 60 * hiz * hiz / 2 / s / 1000; } }
        else if (faz === 2) { ezik = K.damp(ezik, 0, 4, dt); x = K.damp(x, tampon ? 3.6 : 3.95, 3, dt); }
        if (D === "yol") { var h = (yol - once) * 40; once = yol; var y = yer(); if (y === "Toplayıcı") r.merdane.forEach(function (m) { m.rotation.z += h; }); if (y === "Besleyici" || y === "Depo") r.besle.rotation.z += h; if (y === "Atıcı") r.volan.rotation.z += h * 1.6; tp.rotation.z += h * 0.3; }
        yaz();
      },
      olc: function (d) { return d === "carpma" ? [{ k: "kuvvet", ad: "Şasiye gelen kuvvet", v: kuvvet == null ? "–" : kuvvet, b: "kN", h: 1, en: 0, cok: 40 }, { k: "yol", ad: "Yavaşlama yolu", v: tampon ? 60 : 8, b: "mm", h: 0, en: 0, cok: 60 }] : d === "yol" ? [{ k: "yer", ad: "Top şimdi", v: yer() }, { k: "boy", ad: "Yükseklik", v: tp.position.y * 25, b: "cm", h: 0, en: 0, cok: 110 }] : null; },
      get parca() { var p = r.p; return D === "yol" ? { toplayici: p.toplayici, depo: p.depo, besleyici: p.besleyici, atici: p.atici } : { profil: p.profil, kosebent: p.kosebent, tampon: p.tampon, altsac: p.altsac, modul: p.modul, aku: p.aku, atici: p.atici, toplayici: p.toplayici }; },
      get tutamak() { return D === "yol" ? [{ o: tp, id: "yol", eksen: "y", adim: 0.0022, min: 0, max: 1, oku: function () { return yol; } }] : D === "iskelet" ? [{ o: r.p.tampon, id: "ac", eksen: "y", adim: 0.005, min: 0, max: 1, oku: function () { return ac; } }] : []; }
    };
    function yaz() { r.position.x = D === "carpma" ? x - 1.6 : 0; r.p.tampon.visible = !!tampon; r.p.tampon.position.y = 0.2 + acG * 3.1; var e = ezik * (tampon ? 0.06 : 0.01); r.p.tampon.scale.x = 1 - e; r.rotation.z = -ezik * (tampon ? 0.015 : 0.05); r.mod.forEach(function (m) { m.teker.rotation.y = -x * 5; }); r.p.toplayici.visible = D !== "carpma"; }
  });

  /* m10l03: maç arası. Her iş süre yer; hazır olma yüzdesi iş yapıldıkça artar. */
  FRC.scene("pit", function (c) {
    var IS = { aku: [1.5, 35], civata: [2, 25], kayis: [2, 25], tampon: [1, 15], temizlik: [3, 0] }, yap = {}, an = {}, r = robotum({ tampon: MAVI }), araba = new T.Group(), k, sr = [];
    araba.add(ko(Q.box(4.6, 0.12, 3.6, Q.plastic("#3a3436"), 0.03), 0, 1.3, 0), ko(Q.box(4.6, 0.1, 3.6, Q.alu(KOYU), 0.02), 0, 0.42, 0)); Q.corners(2.15, 1.65, 0.36).forEach(function (p) { araba.add(ko(profil(0.16, 1, 0.16, ORTA), p[0], 0.36, p[2]), ko(Q.rod(0.2, 0.12, Q.rubber(), "x", 24), p[0], 0.2, p[2])); });
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (q) { araba.add(ko(Q.box(0.5, 0.3, 0.5, Q.wood("#b98a4a"), 0.02), q[0] * 0.42, 1.42, q[1] * 1.2)); }); araba.add(ko(Q.box(1.4, 0.5, 0.8, Q.plastic("#3f78bd"), 0.04), -1, 0.52, 0.9), ko(Q.box(0.5, 0.06, 0.1, Q.steel()), -1, 1.03, 0.9), ko(Q.box(0.9, 0.36, 0.6, Q.plastic(KARA), 0.04), 0.8, 0.52, 1)); c.root.add(M.island(5.6, 4.8), Q.bake(araba), r); r.position.y = 1.5;
    /* yedek akü, gevşek cıvatalar, düşmüş kayış, kirli alt sac */
    var yedek = Q.bake(G(Q.battery(0.7, 0.62, 0.32, YESIL))); yedek.rotation.y = PI / 2; c.root.add(yedek); var eski = r.p.aku, vd = new T.Group(); r.add(vd); [[1.33, 0.9], [1.33, 1.33], [0.9, 1.33]].forEach(function (p) { var b = Q.bolts("hex", 0.05, [[0, 0, 0]], "y"), m = G(b, ko(Q.rod(0.028, 0.24, Q.steel(), "y"), 0, -0.1, 0)); m.position.set(p[0], 0.47, p[1]); vd.add(m); sr.push(m); });
    var kay = new T.Mesh(new T.TorusGeometry(0.2, 0.03, 8, 40), Q.rubber("#1d1a1a")); kay.castShadow = true; r.p.toplayici.add(kay, ko(Q.rod(0.09, 0.07, Q.alu(ORTA), "z", 24), 0.62, -0.26, 1.04), ko(Q.rod(0.09, 0.07, Q.alu(ORTA), "z", 24), 0.98, -0.36, 1.04));
    var kir = new T.Group(); for (k = 0; k < 9; k++) kir.add(ko(E.mesh(new T.CircleGeometry(0.05 + Q.rnd(k) * 0.07, 9).rotateX(-PI / 2), Q.plastic("#5a4632")), (Q.rnd(k + 9) - 0.5) * 2.6, 1.43, 1.4 + Q.rnd(k + 20) * 0.3)); c.root.add(kir);
    function sifir() { for (k in IS) { yap[k] = 0; an[k] = 0; } }
    function set(id, v) { if (id !== "is") return; if (v === "sifir") sifir(); else if (IS[v] && !yap[v] && kalan() - IS[v][0] >= -1e-6) yap[v] = 1; }
    function kalan() { var s = 8; for (var i in IS) if (yap[i]) s -= IS[i][0]; return s; } function hazir() { var s = 0; for (var i in IS) if (yap[i]) s += IS[i][1]; return s; } sifir();
    function yaz() { var a = an.aku, u = K.ease.io; eski.position.set(-0.93 - u(a) * 1.5, 0.26 + Math.sin(u(a) * PI) * 1.4 - u(a) * 0.05, u(a) * 0.2); eski.visible = a < 0.98; var b = u(sinir(a * 1.6 - 0.6, 0, 1)); yedek.position.set(-0.93, 1.76 + (1 - b) * 1.9, (1 - b) * 0); yedek.visible = a > 0.35;
      sr.forEach(function (m, i) { m.position.y = 0.47 + (1 - an.civata) * (0.13 + i * 0.03); m.rotation.y = an.civata * 14; m.rotation.x = (1 - an.civata) * 0.14 * (i - 1); });
      kay.position.set(0.8, K.lerp(-0.62, -0.31, an.kayis), 1.05); kay.scale.set(K.lerp(0.95, 1.4, an.kayis), K.lerp(1, 0.52, an.kayis), 1); kay.rotation.z = K.lerp(0.5, -0.27, an.kayis);
      r.p.tampon.position.set(0, 0.2 + (1 - an.tampon) * 0.42, 0); r.p.tampon.rotation.z = (1 - an.tampon) * 0.11; kir.children.forEach(function (o) { o.visible = an.temizlik < 0.6; }); }
    var durum = { is: "sifir" }, B = baslat({ pit: durum }, set);
    return { states: { pit: { cam: [5.5, 5.4, 8.5], look: [0, 2.2, 0] } }, enter: function (d) { B.gir("pit"); }, exit: B.cik, set: set,
      update: function (t, dt) { for (k in IS) an[k] = yap[k] ? Math.min(1, an[k] + dt * 1.1) : 0; yaz(); },
      olc: function () { return [{ k: "hazir", ad: "Maça hazır", v: hazir(), b: "%", h: 0, en: 0, cok: 100 }, { k: "kalan", ad: "Kalan süre", v: kalan(), b: "dk", h: 1, en: 0, cok: 8 }]; },
      parca: { aku: eski, civata: vd, kayis: kay, tampon: r.p.tampon, atici: r.p.atici },
      tutamak: [["aku", eski], ["civata", vd], ["kayis", kay], ["tampon", r.p.tampon]].map(function (q) { return { o: q[1], id: "is", eksen: "x", adim: 0, min: 0, max: 0, oku: function () { return 0; }, tut: function (b) { if (b) { set("is", q[0]); dokun("is", q[0]); } } }; }) };
  });

  /* m01l02: iki robot itişir. Kütle 55 + 55 kg; 1 birim = 25 cm, olay 3 kat ağır çekim. */
  FRC.scene("itis", function (c) {
    var sol = 0, sag = 0, x = 0, v = 0, son = 0, SIN = 1.1, a = M.robot("tank", MAVI), b = M.robot("tank", "#4a4648"), oa = K.arrow([0, 0, 0], [1, 0, 0], K_AK, { r: 0.07 }), ob = K.arrow([0, 0, 0], [1, 0, 0], K_AK, { r: 0.07 }), on = K.arrow([0, 0, 0], [1, 0, 0], C_SARI, { r: 0.11 }), la = K.label("0 N"), lb = K.label("0 N"), h = new T.Group();
    [a, b].forEach(function (r, i) { r.scale.setScalar(4); r.children[0].visible = false; r.rotation.y = i ? PI : 0; h.add(r); }); a.position.x = -1.6; b.position.x = 1.6; c.root.add(M.island(8.8, 4.4), h, oa, ob, on, la, lb);
    [-SIN, 0, SIN].forEach(function (q) { var o = E.mesh(new T.PlaneGeometry(0.1, 3.8).rotateX(-PI / 2), Q.plastic(q ? SARI : "#f5f4f4"), q, 0.012, 0); o.castShadow = false; c.root.add(o); });
    function net() { return sol - sag; }
    function set(id, d) { if (id === "sol") sol = d; else if (id === "sag") sag = d; else if (id === "geri") { x = v = 0; } if (!sol && !sag) v = 0; if (Math.abs(x) >= SIN && net() * x < 0) x -= Math.sign(x) * 0.001; yaz(); }
    function yaz() { h.position.x = x; [a, b].forEach(function (r, i) { r.userData.mods.forEach(function (w) { w.userData.spin.rotation.x = (i ? -1 : 1) * x / 0.36; }); }); var y = 1.75, k = 1 / 260; oa.set([x - 0.15 - sol * k, y, 0], [x - 0.15, y, 0]); ob.set([x + 0.15 + sag * k, y, 0], [x + 0.15, y, 0]); la.setText(Math.round(sol) + " N"); lb.setText(Math.round(sag) + " N"); la.position.set(x - 1.6, 2.3, 0); lb.position.set(x + 1.6, 2.3, 0); var n = net() * k * 1.4; on.set([x, 3, 0], [x + n, 3, 0]); }
    var B = baslat({ itis: { sol: 0, sag: 0, geri: 1 } }, set);
    return { states: { itis: { cam: [1.2, 5, 10], look: [0, 1.2, 0] } }, enter: function () { B.gir("itis"); }, exit: B.cik, set: set,
      update: function (t, dt) { v += net() / 110 * 4 * dt / 9; x += v * dt; if (Math.abs(x) >= SIN) { x = sinir(x, -SIN, SIN); if (v * x > 0) v = 0; } yaz(); },
      olc: function () { var n = net(); return [{ k: "net", ad: "Net kuvvet", v: Math.abs(n), b: "N", h: 0, en: 0, cok: 600 }, { k: "yon", ad: "Hızlanma yönü", v: n > 0 ? "sağa" : n < 0 ? "sola" : "yok" }, { k: "ivme", ad: "İvme", v: Math.abs(n) / 110, b: "m/s²", h: 1, en: 0, cok: 6 }]; },
      parca: { sol: a, sag: b },
      tutamak: [{ o: a, id: "sol", eksen: "x", adim: 2, min: 0, max: 600, kat: 10, oku: function () { return sol; } }, { o: b, id: "sag", eksen: "x", adim: -2, min: 0, max: 600, kat: 10, oku: function () { return sag; } }] };
  });

  /* m01l03, m09l04: motorlu kol. 1 birim = 20 cm. Mafsal 30 N·m verebilir (örnek değer). */
  FRC.scene("kol", function (c) {
    var LIM = 30, D, boy = 0.4, yuk = 20, hedef = 0, aci = 0, bosluk = 1, it = 0, itG = 0, Y = 3.1, kol = new T.Group(), kiris = Q.beam(5.2, 0.34, 0.24, ACIK), ag = agirlik(6, 0.42), cark = new T.Group(), pin = M.gear(12, SARI, { th: 0.2, k: 0.06 }), cet = new T.Group(), ibre = K.arrow([0, 0, 0], [0, -1, 0], K_AK, { r: 0.05 });
    /* Motor tablanın arkasında. Mil delikten geçerek öndeki pinyona ulaşır. */
    var tabla = Q.hole(Q.rr(1.5, 0.7, 0.2), -0.51, 0, 0.15); Q.hole(tabla, 0.45, 0, 0.13);
    var ay = new T.Group(); [-0.32, 0.32].forEach(function (z) { ay.add(ko(direk(3.5, 0.3, 0.14), 0, MY, z)); }); ay.add(ko(profil(0.14, 0.14, 0.5), 0, 1.2, 0), ko(Q.block(0.56, 0.56, 0.2, 0.08), 0, Y, 0.43), ko(Q.motor(0.34, 0.95, { wires: 0 }), -0.96, Y, -0.947), ko(Q.plate(tabla, 0.07, Q.alu(KOYU)), -0.45, Y, -0.42), Q.bolts("btn", 0.12, [[0, Y, 0.932]], "z"), ko(Q.box(0.34, 0.2, 0.34, Q.rubber()), 0.45, MY, 0), ko(profil(0.2, 0.9, 0.2), 0.62, MY, 0), ko(Q.box(0.3, 0.12, 0.34, Q.rubber()), 0.62, 1.14, 0)); Q.bake(ay);
    var g48 = M.gear(20, "#8d8a8e", { th: 0.18, k: 0.06 }); cark.add(g48); cark.position.set(0, 0, 0.69); pin.position.set(-0.96, Y, 0.69);
    /* Motor milinin ucu z = -0,251. Pinyon göbeğinin arkası z = 0,44. */
    pin.add(ko(Q.bake(Q.hex(0.058, 0.691)), 0, 0, -0.5955));
    kol.add(kiris, cark, ko(Q.hex(0.12, 1.10), 0, 0, -0.1)); kol.position.y = Y; c.root.add(ko(M.island(7.6, 3.2), 2.1), ko(masa(3, 2.2), 0.2), ay, pin, kol, ag, ibre);
    /* Motor kilitliyken kol boşluk kadar oynar. Yalnız diş yanaklarına
       pay ver. Bölüm daireleri, miller ve delikler yer değiştirmez. */
    function yanak(g) {
      var n = g.userData.n, adim = 2 * PI / n, dip = M.gearRadius(n, 0.06) - 1.2 * 0.06 - 0.014;
      var a = g.userData.body.geometry.attributes, p = a.position, normal = a.normal, kenar = [];
      for (var i = 0; i < p.count; i++) {
        var x = p.getX(i), y = p.getY(i);
        if (x * x + y * y < dip * dip) continue;
        var t = Math.atan2(y, x);
        kenar.push([i, Math.sign(t - Math.round(t / adim) * adim), x, y, normal.getX(i), normal.getY(i)]);
      }
      return function (derece) {
        /* Bu 20/12 çiftinin orta kesitinde yaklaşık 1° serbestlik var.
           Fark dört yanağa bölünür ve 20/n oranıyla mile çevrilir. */
        var pay = D === "bosluk" ? (1 - derece) * PI / 180 * 20 / n / 4 : 0;
        var c = Math.cos(pay), sin = Math.sin(pay);
        kenar.forEach(function (v) {
          var s = v[1] * sin;
          p.setXY(v[0], c * v[2] - s * v[3], s * v[2] + c * v[3]);
          normal.setXY(v[0], c * v[4] - s * v[5], s * v[4] + c * v[5]);
        });
        p.needsUpdate = normal.needsUpdate = true;
      };
    }
    var pinPay, kolPay;
    /* uçtaki cetvel (boşluk durumu) */
    var yz = [], i; cet.add(ko(masa(1.3, 1.3), 0, 0, 0), ko(direk(4, 0.2, 0.14), 0, MY, 0)); for (i = -20; i <= 20; i++) { var o = E.mesh(new T.BoxGeometry(i % 5 ? 0.12 : 0.24, 0.012, 0.01), Q.black()); o.castShadow = false; yz.push(ko(o, -0.13 + (i % 5 ? 0.06 : 0.12) - 0.12, Y + i * 0.025, 0.1)); } cet.add(Q.bake(G.apply(0, [ko(Q.box(0.34, 1.3, 0.04, Q.plastic("#f5f4f4"), 0.005), -0.08, Y - 0.65, 0.07)].concat(yz)))); cet.scale.set(1, 1, 1); c.root.add(cet);
    var yay = Q.box(0.02, 0.05, 0.05, Q.plastic(SARI), 0.004), ucI = G(ko(Q.rod(0.03, 0.4, Q.plastic(SARI), "x"), 0.2, 0, 0)); kol.add(ucI);
    var kavrama, hedefDiregi;
    function koniKoy() {
      if (kavrama || !window.SEZONPARCA || !window.SEZONPARCA.yap) return;
      var koni = window.SEZONPARCA.yap(c, "koni");
      koni.scale.setScalar(10 / 20);
      var kutu = new T.Box3().setFromObject(koni), h = kutu.max.y - kutu.min.y;
      // Uç kelepçesinin altına oturan başlık ve koninin ağzındaki pim.
      kavrama = G(ko(Q.rod(0.12, 0.08, Q.rubber(), "y", 32), 0, -0.235, 0),
        ko(Q.rod(0.055, 0.12, Q.steel(), "y"), 0, -0.335, 0),
        ko(koni, 0, -0.275 - kutu.max.y, 0));
      kavrama.position.x = -0.14; // ucI kiriş ucundan 0,02 ileride.
      ucI.add(kavrama);
      // Direk cetvel tablasına bağlı. En uzun kolda ve ±1,5° uçta da açıklık kalır.
      var alt = MY + 0.06, ust = Y - 0.275 - h - 0.18;
      hedefDiregi = Q.bake(G(ko(Q.box(0.35, 0.06, 0.38, Q.alu(KOYU)), -0.725, MY, 0),
        ko(Q.rod(0.07, ust - alt - 0.09, Q.steel(ACIK), "y", 24), -0.74, (ust + alt - 0.09) / 2, 0),
        ko(Q.rod(0.07, 0.09, Q.plastic(MAVI), "y", 24), -0.74, ust - 0.045, 0),
        Q.bolts("cap", 0.025, [[-0.59, alt, -0.1], [-0.59, alt, 0.1]], "y")));
      cet.add(hedefDiregi);
    }
    function koniCikar() {
      if (!kavrama) return;
      ucI.remove(kavrama); cet.remove(hedefDiregi);
      var kaynak = new Set();
      [kavrama, hedefDiregi].forEach(function (g) {
        g.traverse(function (o) { if (o.isMesh) { kaynak.add(o.geometry); kaynak.add(o.material); } });
      });
      kaynak.forEach(function (o) { o.dispose(); });
      kavrama = hedefDiregi = null;
    }
    function tork() { return yuk * boy * Math.cos(aci * PI / 180); } function gereken() { return yuk * boy; }
    function tasir() { return yuk * boy * Math.cos(hedef * PI / 180) <= LIM + 1e-6; }
    function set(id, v) { if (id === "boy") { boy = v; kiris.userData.set(v * 5); cet.position.x = v * 5 + 0.62; ucI.position.x = v * 5 + 0.02; } else if (id === "yuk") { yuk = v; ag.koy(Math.max(1, Math.round(v / 10))); } else if (id === "aci") { hedef = v; sigdir(); /* kol kalkınca kadraj yeniden ölçülür */ } else if (id === "bosluk") {
        if (!pinPay) { pinPay = yanak(pin); kolPay = yanak(g48); }
        bosluk = v; pinPay(v); kolPay(v);
      } else if (id === "it") it = v; yaz(); }
    function yaz() { var a = (D === "bosluk" ? itG * bosluk / 2 : aci) * PI / 180; kol.rotation.z = a; pin.rotation.z = M.meshAngle(D === "bosluk" ? 0 : a, 20, 12, PI); ag.position.set(Math.cos(a) * boy * 5, Y + Math.sin(a) * boy * 5 - 0.32, 0); var x = ag.position.x, y = ag.position.y - 1.35; ibre.set([x, y, 0], [x, y - Math.max(0.001, yuk / 60 * 1.1), 0]); ibre.visible = D === "tork" && y > 1.2; }
    var B = baslat({ tork: { boy: 0.4, yuk: 20, aci: 0 }, bosluk: { boy: 0.5, bosluk: 2, it: 0 } }, set);
    return { states: { tork: { cam: [2, 4, 10], look: [1.4, 2.4, 0] }, bosluk: { cam: [1.6, 3.8, 9], look: [1.4, 2.6, 0] } },
      enter: function (d) { D = d; if (d === "bosluk") koniKoy(); else koniCikar(); ag.visible = ibre.visible = d === "tork"; cet.visible = ucI.visible = d === "bosluk"; if (d === "tork" && pinPay) { pinPay(0); kolPay(0); } B.gir(d); aci = d === "tork" ? aci : 0; yaz(); if (d === "bosluk") kol.rotation.z = 0; }, exit: koniCikar, set: set,
      update: function (t, dt) { if (D === "bosluk") itG = K.damp(itG, it, 14, dt); else { var h = tasir() ? hedef : -Math.asin(Math.min(0.78, 1.42 / boy / 5)) * 180 / PI; aci = K.damp(aci, h, tasir() ? 5 : 2.6, dt); } yaz(); },
      olc: function (d) { return d === "bosluk" ? [{ k: "uc", ad: "Uçtaki oynama", v: boy * 1000 * bosluk * PI / 180, b: "mm", h: 0, en: 0, cok: 60 }, { k: "bos", ad: "Mafsaldaki boşluk", v: bosluk, b: "°", h: 1, en: 0, cok: 3 }] : [{ k: "tork", ad: "Gereken tork", v: yuk * boy * Math.cos(hedef * PI / 180), b: "N·m", h: 1, en: 0, cok: 60 }, { k: "sinir", ad: "Motorun verdiği", v: LIM, b: "N·m", h: 0, en: 0, cok: 60 }, { k: "durum", ad: "Kol", v: tasir() ? "taşıyor" : "düştü" }]; },
      parca: { mafsal: ay, kol: kiris, yuk: ag, cark: cark, pinyon: pin },
      get tutamak() { return D === "bosluk" ? [{ o: kiris, id: "it", eksen: "y", adim: 0.02, min: -1, max: 1, oku: function () { return it; } }] : [{ o: kiris, id: "boy", eksen: "x", adim: 0.002, min: 0.2, max: 1, kat: 0.05, oku: function () { return boy; } }, { o: ag, id: "boy", eksen: "x", adim: 0.002, min: 0.2, max: 1, kat: 0.05, oku: function () { return boy; } }]; } };
  });

  /* m00l02, m02l02-04: dişli kutusu. Ekseni z; gözlenen dönüş gerçeğin yüzde biri hızında. Diş modülü 1,27 mm/diş, 1 birim = 23 mm. */
  FRC.scene("sanziman", function (c) {
    var D, giren = 12, cikan = 48, k1 = 3, k2 = 3, gaz = 0, aci = 0, mil = "altigen", pinyon = 1, yuk = 8, dev = 0, h = 0, Y, l = [], dl = [], hav = {}, govde = new T.Group(), P = {}, cikisAci = 0, kay = 0; c.root.add(govde);
    var teker = M.wheel(1, 0.5, "#c9c6c8"), motor = Q.motor(0.52, 1.25), kasnak = Q.bake(G(Q.lathe([[0.1, -0.2], [0.46, -0.2], [0.46, -0.16], [0.3, -0.14], [0.3, 0.14], [0.46, 0.16], [0.46, 0.2], [0.1, 0.2]], Q.alu("#8d8482"), 40, "z"), Q.bolts("cap", 0.03, Q.circle(4, 0.2, 0.2), "z"))), ag = agirlik(12, 0.55), halat = ip(0.025), top = masa(6.4, 3.4), sut = [], T1 = 1, RK = 0.025;
    c.root.add(top, ag, halat); var tekerG = G(teker); teker.rotation.y = PI / 2; tekerG.scale.setScalar(1);
    /* M.gear göbeğindeki altıgenin boyu 0,26 + 0,30. İki kademede
       uçları buluşur. Arkada rulmana kadar kalan kısmı aynı dişli taşır. */
    var araMil, kademeArasi = 0.56;
    function al(n, r, y) { var a = n + r + y; if (!hav[a]) hav[a] = M.gear(n, r); return hav[a]; }
    function kur() {
      kapat(l); kapat(sut); dl = []; var iki = D === "iki", d = iki ? (k2 > 1 ? [[12, Math.round(12 * k1)], [12, Math.round(12 * k2)]] : [[12, Math.round(12 * k1)]]) : [[giren, cikan]], x = 0, xs = [0], enb = 0, s, i;
      d.forEach(function (q) { x += M.gearRadius(q[0]) + M.gearRadius(q[1]); xs.push(x); enb = Math.max(enb, M.gearRadius(q[1])); }); Y = Math.max(iki ? 2.2 : 2.35, enb + 0.45); if (D === "tork") Y = 4.4; var orta = x / 2, son = xs.length - 1;
      d.forEach(function (q, j) { var a = al(q[0], j ? "#9fc5ad" : SARI, "a" + j), b = al(q[1], j === d.length - 1 ? ACIK : "#a5a2a6", "b" + j), z = j * kademeArasi; a.position.set(xs[j] - orta, Y, z); b.position.set(xs[j + 1] - orta, Y, z); govde.add(a, b); l.push(a, b); dl.push([a, b, q[0], q[1]]); });
      if (d.length === 2) {
        if (!araMil) araMil = ko(Q.bake(Q.hex(0.085, 1.32)), 0, 0, -0.94);
        dl[0][1].add(araMil);
        sut.push(araMil);
      }
      P.pinyon = dl[0][0]; P.disli = dl[dl.length - 1][1]; P.pinyon.visible = !!pinyon;
      var g = new T.Group(), en = x + 1.5; s = Q.rr(en, 1.15, 0.2); xs.forEach(function (q) { Q.hole(s, q - orta, 0, 0.2); }); Q.corners(en / 2 - 0.16, 0.42, 0).forEach(function (q) { Q.hole(s, q[0], q[2], 0.05); });
      [-0.36, -1.5].forEach(function (z, j) { if (j) { s = Q.rr(en, 1.15, 0.2); xs.slice(1).forEach(function (q) { Q.hole(s, q - orta, 0, 0.2); }); Q.hole(s, -orta, 0, 0.5); } g.add(ko(Q.plate(s, 0.07, Q.alu(j ? "#4d4648" : KOYU), 0.012), 0, Y, z)); });
      Q.corners(en / 2 - 0.16, 0.42, 0).forEach(function (q) { g.add(ko(Q.rod(0.07, 1.1, Q.alu(ACIK), "z", 6), q[0], Y + q[2], -0.93)); }); g.add(Q.bolts("cap", 0.06, Q.corners(en / 2 - 0.16, 0.42, 0).map(function (q) { return [q[0], Y + q[2], -0.32]; }), "z"));
      [-1, 1].forEach(function (k) { [-0.54, -1.32].forEach(function (z) { g.add(ko(profil(0.22, Y - 0.4 - MY, 0.14), k * (en / 2 - 0.3), MY, z)); }); g.add(ko(Q.gusset(0.42, 0.2), k * (en / 2 - 0.3), MY + 0.1, -0.455, 0, k > 0 ? PI : 0, 0)); });
      Q.bake(g); govde.add(g); l.push(g); P.govde = g;
      var r = new T.Group(); xs.slice(1).forEach(function (q) { r.add(ko(Q.bearing(0.21, 0.12), q - orta, Y, -0.3, PI / 2)); }); Q.bake(r); govde.add(r); l.push(r); P.rulman = r;
      motor.position.set(-orta, Y, -0.36 - 0.66); govde.add(motor); l.push(motor); P.motor = motor;
      var uz = D === "hiz" || D === "don" ? 3.3 : D === "tork" ? 2.6 : d.length === 2 ? 1.88 : 1.9, m = mil === "altigen" ? Q.hex(0.11, uz) : Q.bake(G(Q.rod(0.1, uz, Q.steel("#8d8482"), "z", 28))); m = G(m); m.position.set(xs[son] - orta, Y, uz / 2 - 1.6); govde.add(m); l.push(m); P.mil = m; P.milx = xs[son] - orta;
      if (D === "hiz" || D === "don") { tekerG.position.set(xs[son] - orta, Y, 1.35); govde.add(tekerG); l.push(tekerG); P.teker = tekerG; } if (D === "tork") { kasnak.position.set(xs[son] - orta, Y, 0.62); govde.add(kasnak); l.push(kasnak); P.tambur = kasnak; }
      ag.visible = halat.visible = D === "tork";
      if (iki && dev && k2 > 1) { var n = Math.round(12 * k1) * Math.round(12 * k2) / 12, R = n * 0.055 / 2, w = K.gear({ teeth: Math.round(n), pr: R, th: 0.3, bore: 0.3, lighten: 7, mat: Q.alu("#8d8a8e"), mark: false }), q = K.gear({ teeth: 12, pr: 0.33, th: 0.3, bore: 0.1, mat: Q.plastic(SARI), mark: false }), sh = G(ko(w, 0, R + 0.3, -3.6), ko(q, -R - 0.33, R + 0.3, -3.6), ko(profil(0.4, R + 0.3, 0.3), 0, 0, -4), ko(profil(0.26, R + 0.3, 0.2), -R - 0.33, 0, -3.95), ko(Q.box(0.7, 0.16, 1.4, Q.alu(KOYU)), -R - 0.33, 0, -3.8), ko(Q.box(R * 1.1, 0.16, 1.4, Q.alu(KOYU)), 0, 0, -3.8), ko(Q.rod(0.2, 0.7, Q.steel(), "z"), 0, R + 0.3, -3.7)); govde.add(sh); l.push(sh); P.dev = sh; }
      yaz(); sigdir();
    }
    function oran() { return D === "iki" ? Math.round(12 * k1) / 12 * (k2 > 1 ? Math.round(12 * k2) / 12 : 1) : cikan / giren; }
    function yeter() { return T1 * oran() >= yuk * G0 * RK - 1e-9; }
    function yaz() { var a = aci, i; for (i = 0; i < dl.length; i++) { var q = dl[i]; q[0].rotation.z = a; var b = M.meshAngle(a, q[2], q[3], 0); q[1].rotation.z = b; a = b; } if (!pinyon) dl[0][1].rotation.z = cikisAci; else cikisAci = a; var m = mil === "altigen" ? cikisAci - kay : P.t || 0; P.t = m; P.mil.rotation.z = m; if (P.teker) tekerG.rotation.z = m; if (D === "tork") { kasnak.rotation.z = cikisAci; var y = 2.5 + h; ag.position.set(P.milx + 0.3, y, 0.62); halat.ko([P.milx + 0.3, y + 0.05, 0.62], [P.milx + 0.3, Y, 0.62]); } }
    function set(id, v) {
      if (id === "giren") giren = v; else if (id === "cikan") cikan = v; else if (id === "k1") k1 = v; else if (id === "k2") k2 = v; else if (id === "dev") dev = +v; else if (id === "gaz") { gaz = v; return; } else if (id === "motor") { gaz = v ? 100 : 0; if (!v) h = 0; yaz(); return; } else if (id === "aci") { cevir(v - aci); return; } else if (id === "tur") { cevir(-v * 2 * PI - aci); return; } else if (id === "teker") { cevir((v - (P.t || 0)) / (dl[0][2] / dl[0][3]) * -1); return; } else if (id === "yuk") { yuk = v; ag.koy(Math.round(v / 2)); if (!yeter()) h = 0; yaz(); return; } else if (id === "mil") mil = v; else if (id === "pinyon") pinyon = +v; else return;
      if (D === "tork") h = 0; kur();
    }
    function cevir(d) { aci += d; yaz(); }
    var ILK = { don: { giren: 12, cikan: 48, mil: "altigen", pinyon: 1, gaz: 0, sifir: 1 }, hiz: { giren: 12, cikan: 48, mil: "altigen", pinyon: 1, gaz: 0 }, tork: { giren: 12, cikan: 24, mil: "altigen", pinyon: 1, yuk: 12, motor: 0 }, iki: { k1: 3, k2: 3, dev: 0, gaz: 0, pinyon: 1, mil: "altigen" } };
    return { states: { don: { cam: [-6, 3.6, 8], look: [0, 1.8, 0] }, hiz: { cam: [-5, 3.4, 8.6], look: [0, 1.8, 0] }, tork: { cam: [-2.6, 3.6, 10], look: [0, 1.9, 0] }, iki: { cam: [-2.6, 3.4, 9.4], look: [0, 1.8, 0] } },
      enter: function (d) { D = d; var i = ILK[d]; for (var k in i) { if (k === "giren") giren = i[k]; if (k === "cikan") cikan = i[k]; if (k === "k1") k1 = i[k]; if (k === "k2") k2 = i[k]; if (k === "yuk") { yuk = i[k]; ag.koy(yuk / 2); } } mil = "altigen"; pinyon = 1; dev = 0; gaz = 0; aci = 0; cikisAci = 0; h = 0; P = {}; kur(); P.t0 = P.t; }, set: set,
      update: function (t, dt) { if (!gaz) return; var w = gaz / 100 * 6.28; if (D === "tork") { if (!yeter() || h >= 1.1) return; h = Math.min(1.1, h + w * dt / oran() * 0.3); } cevir(-w * dt); },
      olc: function (d) { var o = oran(), n = 6000 * gaz / 100, cn = pinyon && mil === "altigen" ? n / o : 0;
        return d === "don" ? [{ k: "motor", ad: "Motor", v: Math.abs(aci) / 2 / PI, b: "tur", h: 1, en: 0, cok: 12 }, { k: "teker", ad: "Teker", v: Math.abs((P.t || 0) - (P.t0 || 0)) / 2 / PI, b: "tur", h: 2, en: 0, cok: 3 }]
          : d === "hiz" ? [{ k: "cikis", ad: "Teker", v: cn, b: "dev/dk", h: 0, en: 0, cok: 6000 }, { k: "motor", ad: "Motor", v: n, b: "dev/dk", h: 0, en: 0, cok: 6000 }, { k: "oran", ad: "Oran", v: o, b: ": 1", h: 2, en: 1, cok: 6 }]
          : d === "tork" ? [{ k: "tork", ad: "Çıkış torku", v: T1 * o, b: "N·m", h: 1, en: 0, cok: 6 }, { k: "gerek", ad: "Yükün istediği", v: yuk * G0 * RK, b: "N·m", h: 1, en: 0, cok: 6 }, { k: "yukseklik", ad: "Yük kalktı", v: h * 23, b: "mm", h: 0, en: 0, cok: 25 }]
          : [{ k: "oran", ad: "Toplam oran", v: o, b: ": 1", h: 1, en: 1, cok: 36 }, { k: "cap", ad: "En büyük dişli", v: Math.max(Math.round(12 * k1), k2 > 1 ? Math.round(12 * k2) : 0) * 1.27 / 10, b: "cm", h: 1, en: 0, cok: 50 }]; },
      get parca() { var p = { motor: motor, pinyon: P.pinyon, disli: P.disli, mil: P.mil, rulman: P.rulman }; if (D === "don" || D === "hiz") p.teker = tekerG; if (D === "tork") { p.tambur = kasnak; p.yuk = ag; } if (D === "iki" && dl[1]) { p.ara = dl[0][1]; p.pinyon2 = dl[1][0]; } return p; },
      get tutamak() { var a = [{ o: P.pinyon, id: "tur", eksen: "x", adim: 0.0032, min: D === "don" ? -5 : -14, max: D === "don" ? 5 : 14, oku: function () { return -aci / 2 / PI; } }]; if (D === "don") a.push({ o: tekerG, id: "tur", eksen: "x", adim: -0.0064, min: -5, max: 5, oku: a[0].oku }); /* kaydırıcı tekerle de döner */ else if (D === "hiz") a.push({ o: tekerG, id: "teker", eksen: "x", adim: -0.01, min: -40, max: 40, oku: function () { return P.t || 0; } }); return a; } };
  });

  /* m05l01, m05l03, m05l04: kayış, zincir, dişli. 1 birim = 10 cm. Taşıma sınırları örnek değerdir. */
  FRC.scene("kayis", function (c) {
    var D, tur = "triger", gergi = 60, yuk = 5, ara = 40, gaz = 0, yol = 0, aA = 0, aB = 0, l = [], A, B2, bant = null, baklaI = null, disI = null, N = 0, PT = 0.16, L = 0, pts, Y = 2.3, R1, R2, d, Ltop = 0, beta = 0, tit = 0, gr = new T.Group(), dm = new T.Object3D(), P = {}; c.root.add(gr);
    var gerd = new T.Group(); gerd.add(ko(Q.lathe([[0.05, -0.2], [0.24, -0.2], [0.24, -0.16], [0.2, -0.15], [0.2, 0.15], [0.24, 0.16], [0.24, 0.2], [0.05, 0.2]], Q.plastic(YESIL), 30, "z"), 0, 0, 0), Q.rod(0.06, 1, Q.steel(), "z"), Q.bolts("hex", 0.08, [[0, 0, 0.2]], "z")); Q.bake(gerd);
    var bakla = Q.bake((function () { var g = G(), s = Q.rr(0.29, 0.15, 0.075); Q.hole(s, 0.1, 0, 0.03); Q.hole(s, -0.1, 0, 0.03); [1, -1].forEach(function (k) { g.add(ko(Q.plate(s, 0.03, Q.steel("#b9b1af"), 0.004, 5), 0, 0, k * 0.1)); }); g.add(ko(Q.rod(0.055, 0.24, Q.steel("#8d8482"), "z", 10), 0.1), ko(Q.rod(0.055, 0.24, Q.steel("#8d8482"), "z", 10), -0.1)); return g; })()).children[0];
    function sarkma() { return tur === "zincir" ? 45 * Math.pow(1 - gergi / 100, 1.6) : tur === "disli" ? 0 : 16 * Math.pow(1 - gergi / 100, 1.6); }
    function sinirT() { return tur === "duz" ? 0.5 + 0.08 * gergi : tur === "triger" ? 4 + 0.16 * gergi : tur === "zincir" ? 8 + 0.3 * gergi : 45; }
    function kay() { var s = sinirT(); return yuk <= s + 1e-9 ? 0 : sinir((yuk - s) / s * 1.5 + 0.25, 0, 1); }
    function durum() { return !kay() ? "kavrıyor" : tur === "duz" ? "kayıyor" : "diş atlıyor"; }
    function kutle() { var m = d / 10, r = m / 3; return tur === "disli" ? 0.012 * 2800 * 0.55 * PI * 5 * r * r : tur === "zincir" ? 0.14 * (2 * m + 0.5) + 0.25 : 0.08 * (2 * m + 0.5) + 0.12; }
    function path() { var i, n = 26, u, s = sarkma() / 100, p = [], a, x1 = -d / 2, x2 = d / 2, sb, cb; beta = Math.asin((R2 - R1) / d); sb = Math.sin(beta); cb = Math.cos(beta);
      for (i = 0; i <= 20; i++) { u = i / 20; p.push([x1 - sb * R1 + u * (d - sb * (R2 - R1)), cb * (R1 + u * (R2 - R1))]); } for (i = 1; i < n; i++) { a = PI / 2 + beta - i / n * (PI + 2 * beta); p.push([x2 + Math.cos(a) * R2, Math.sin(a) * R2]); }
      for (i = 0; i <= 30; i++) { u = i / 30; p.push([x2 - sb * R2 + u * (x1 - x2 - sb * (R1 - R2)), -cb * (R2 + u * (R1 - R2)) - s * 4 * u * (1 - u)]); } for (i = 1; i < n; i++) { a = -PI / 2 - beta - i / n * (PI - 2 * beta); p.push([x1 + Math.cos(a) * R1, Math.sin(a) * R1]); } p.push(p[0].slice());
      var t = 0; p.forEach(function (q, j) { if (j) t += Math.hypot(q[0] - p[j - 1][0], q[1] - p[j - 1][1]); q[2] = t; }); pts = p; L = t; Ltop = p[20][2]; }
    function nokta(s) { s = ((s % L) + L) % L; var a = 0, b = pts.length - 1, m; while (b - a > 1) { m = (a + b) >> 1; if (pts[m][2] <= s) a = m; else b = m; } var q = pts[a], w = pts[b], u = (s - q[2]) / (w[2] - q[2] || 1); return [q[0] + (w[0] - q[0]) * u, q[1] + (w[1] - q[1]) * u, Math.atan2(w[1] - q[1], w[0] - q[0])]; }
    function serit(w, t) { var n = pts.length, v = [], ix = [], i, j, k, nn = []; for (i = 0; i < n; i++) { var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], h; if (i === 0 || i === n - 1) { a = pts[n - 2]; b = pts[1]; } h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; var nx = -(b[1] - a[1]) / h, ny = (b[0] - a[0]) / h, x = pts[i][0], y = pts[i][1], o = [x + nx * t, y + ny * t], e = [x, y];
        [[o, 1, 0], [o, -1, 0], [e, 1, 1], [e, -1, 1], [o, 1, 2], [e, 1, 2], [o, -1, 3], [e, -1, 3]].forEach(function (q) { v.push(q[0][0], q[0][1], q[1] * w / 2); if (q[2] < 2) nn.push(nx * (q[2] ? -1 : 1), ny * (q[2] ? -1 : 1), 0); else nn.push(0, 0, q[2] === 2 ? 1 : -1); }); }
      for (i = 0; i < n - 1; i++) for (j = 0; j < 4; j++) { k = i * 8 + j * 2; ix.push(k, k + 1, k + 8, k + 1, k + 9, k + 8); } var g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(v, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nn, 3)); g.setIndex(ix); return g; }
    function carkY(n, r, renk) { var g = new T.Group(); if (tur === "duz") g.add(Q.lathe([[0.1, -0.2], [r, -0.2], [r + 0.02, 0], [r, 0.2], [0.1, 0.2]], Q.alu(renk), 56, "z")); else g.add(K.gear({ teeth: n, pr: r - (tur === "zincir" ? 0 : 0.03), add: tur === "zincir" ? 0.05 : 0.03, ded: tur === "zincir" ? 0.06 : 0.05, tip: tur === "zincir" ? 0.1 : 0.2, base: tur === "zincir" ? 0.24 : 0.27, th: tur === "zincir" ? 0.1 : 0.42, bore: 0.12, lighten: r > 0.8 ? 6 : 0, mat: Q.alu(renk), mark: false }));
      if (tur !== "zincir") [1, -1].forEach(function (k) { g.add(ko(Q.lathe([[r > 0.8 ? r * 0.88 : 0.12, -0.02], [r + 0.13, -0.02], [r + 0.13, 0.02], [r > 0.8 ? r * 0.88 : 0.12, 0.02]], Q.alu(renk), 48, "z"), 0, 0, k * 0.24)); }); g.add(ko(Q.lathe([[0.1, 0], [0.28, 0], [0.28, 0.12], [0.1, 0.12]], Q.steel(), 30, "z"), 0, 0, 0.24), Q.bolts("cap", 0.03, Q.circle(6, 0.2, 0.36), "z"), ko(Q.box(0.06, r * 0.42, 0.02, Q.plastic(SARI), 0.004), 0, r > 0.8 ? 0.3 : 0.16, 0.36)); return Q.bake(g); }
    function kur() {
      kapat(l); bant = baklaI = disI = null; d = ara / 10; PT = tur === "zincir" ? 0.2 : 0.16; var n1 = tur === "zincir" ? 16 : 20, dis = tur === "disli"; R1 = dis ? d / 3 : n1 * PT / 2 / PI; R2 = R1 * 2; Y = Math.max(2.3, R2 + 0.45);
      var m = masa(Math.max(5.4, d + 3.4), 2.6), st = new T.Group(); [-d / 2, d / 2].forEach(function (x, i) { st.add(ko(direk(Y + 0.3 - MY, 0.36, 0.22), x, MY, -0.62), ko(Q.block(0.62, 0.62, 0.2, 0.08), x, Y, -0.46)); }); Q.bake(st);
      if (dis) { var k = 0.055, t1 = Math.max(12, Math.round(R1 / k * 2)); k = R1 * 2 / t1; A = M.gear(t1, SARI, { k: k }); B2 = M.gear(t1 * 2, ACIK, { k: k }); A.n = t1; } else { A = carkY(n1, R1, SARI); B2 = carkY(n1 * 2, R2, ACIK); }
      var mA = Q.hex(0.1, 1.3), mB = Q.hex(0.1, 1.3), mo = Q.motor(0.5, 1.1, { wires: 0 }); A.position.set(-d / 2, Y, 0); B2.position.set(d / 2, Y, 0); mA.position.set(-d / 2, Y, -0.3); mB.position.set(d / 2, Y, -0.3); mo.position.set(-d / 2, Y, -1.36); var fr = Q.bake(G(Q.lathe([[0.1, -0.06], [0.72, -0.06], [0.72, 0.06], [0.1, 0.06]], Q.steel("#8d8482"), 48, "z"), Q.bolts("cap", 0.04, Q.circle(6, 0.55, 0.06), "z"))); fr.position.set(d / 2, Y, -1.05);
      l = [m, st, A, B2, mA, mB, mo, fr]; P = { giris: A, cikis: B2, motor: mo, fren: fr };
      if (!dis) { path(); N = Math.round(L / PT); if (tur !== "zincir") { bant = E.mesh(serit(0.38, 0.05), Q.rubber("#1f1c1d"), 0, Y, 0); bant.material.side = T.DoubleSide; l.push(bant); P.bant = bant; }
        if (tur === "triger") { disI = new T.InstancedMesh(new T.CylinderGeometry(0.045, 0.045, 0.37, 8).rotateX(PI / 2), Q.rubber("#1f1c1d"), N); disI.castShadow = true; l.push(disI); disI.position.y = Y; disI.frustumCulled = false; }
        if (tur === "zincir") { baklaI = new T.InstancedMesh(bakla.geometry, bakla.material, N); baklaI.castShadow = baklaI.receiveShadow = true; baklaI.position.y = Y; baklaI.frustumCulled = false; l.push(baklaI); P.bant = baklaI; }
        var kol = Q.bake(G(ko(profil(0.2, 1.25, 0.14), 0, MY, -0.5), ko(Q.box(0.1, 1, 0.02, Q.black()), 0, MY + 0.15, -0.42))); l.push(kol, gerd); P.gerdirici = gerd; }
      l.forEach(function (o) { gr.add(o); }); yaz(1); sigdir();
    }
    function yaz(tam) {
      if (tur === "disli") { A.rotation.z = aA; B2.rotation.z = M.meshAngle(aA, A.n, A.n * 2, 0); return; }
      if (tam) { path(); if (bant) { bant.geometry.dispose(); bant.geometry = serit(0.38, 0.05); } var q = nokta(Ltop + R2 * (PI + 2 * beta) + d * 0.48); gerd.position.set(q[0], Y + q[1] - 0.27, 0); }
      var st1 = PT / R1, st2 = PT / R2, f = (yol % PT) + tit; A.rotation.z = PI / 2 + beta - st1 / 2 + aA; B2.rotation.z = PI / 2 + beta + Ltop / R2 - st2 / 2 + aB; var I = disI || baklaI, i, p, pit = L / N; if (!I) return;
      for (i = 0; i < N; i++) { p = nokta(i * pit + f + (baklaI ? PT / 2 : 0)); dm.position.set(p[0], p[1], 0); dm.rotation.z = p[2]; dm.scale.set(1, 1, baklaI && (i + Math.floor(yol / PT)) % 2 ? 0.74 : 1); dm.updateMatrix(); I.setMatrixAt(i, dm.matrix); } I.instanceMatrix.needsUpdate = true; }
    function don(da) { aA -= da; if (tur === "disli") { yaz(); return; } var g = da * R1 * (1 - kay()); yol += g; aB -= g / R2; tit = kay() && tur !== "duz" ? Math.abs(Math.sin(aA * 9)) * 0.05 : 0; yaz(); }
    function set(id, v) { if (id === "tur") { if (v !== tur) { tur = v; kur(); } } else if (id === "ara") { ara = v; kur(); } else if (id === "gergi") { gergi = v; if (tur !== "disli") yaz(1); } else if (id === "yuk") yuk = v; else if (id === "motor") gaz = v; else if (id === "aci") don(aA - v); }
    var ILK = { triger: { tur: "triger", ara: 40, gergi: 60, yuk: 5, motor: 0 }, zincir: { tur: "zincir", ara: 40, gergi: 15, yuk: 5, motor: 0 }, sec: { tur: "triger", ara: 50, gergi: 60, yuk: 20, motor: 0 } }, a0 = 0, b0 = 0;
    return { states: { triger: { cam: [-2, 3.6, 9], look: [0, 2, 0] }, zincir: { cam: [-2, 3.6, 9], look: [0, 2, 0] }, sec: { cam: [-4, 7.4, 16], look: [0, 3.6, 0] } },
      enter: function (s) { D = s; var i = ILK[s]; tur = i.tur; ara = i.ara; gergi = i.gergi; yuk = i.yuk; gaz = 0; aA = aB = yol = 0; kur(); a0 = aA; b0 = aB; }, set: set,
      update: function (t, dt) { if (gaz) don(gaz * 3 * dt); },
      olc: function (s) { if (s === "sec") return [{ k: "kutle", ad: "Aktarmanın kütlesi", v: kutle(), b: "kg", h: 2, en: 0, cok: 4 }, { k: "sinir", ad: "Taşıyabildiği", v: sinirT(), b: "N·m", h: 0, en: 0, cok: 50 }, { k: "durum", ad: yuk + " N·m yükte", v: tur === "disli" ? "kavrıyor" : durum() }];
        return [{ k: "kayma", ad: tur === "duz" ? "Kayma" : "Atlama", v: kay() * 100, b: "%", h: 0, en: 0, cok: 100 }, { k: "sarkma", ad: "Sarkma", v: sarkma(), b: "mm", h: 0, en: 0, cok: 45 }, { k: "mil", ad: "Mile binen yük", v: 20 + gergi * 4, b: "N", h: 0, en: 0, cok: 420 }]; },
      get parca() { return P; },
      get tutamak() { var a = [{ o: A, id: "aci", eksen: "x", adim: -0.015, min: -200, max: 200, oku: function () { return aA; } }]; if (tur !== "disli") a.push({ o: gerd, id: "gergi", eksen: "y", adim: 0.6, min: 0, max: 100, kat: 1, oku: function () { return gergi; } }); return a; } };
  });

  /* m04l02: rulmanın içi ve sürtünme karşılaştırması. Volan elle çevrilir, bırakılınca kendi durur. */
  FRC.scene("rulman", function (c) {
    var D, yatak = "rulman", acik = 0, ac = 0, a = 0, w = 0, tut = false, Y = 2.5, tur0 = 0, SURT = { yok: 0.042, burc: 0.0144, rulman: 0.0011 }, I = 0.0015, ic = new T.Group(), kafes = new T.Group(), i, st = new T.Group(), s = Q.hole(Q.rr(3.3, 3.3, 0.3), 0, 0, 1.3); Q.corners(1.35, 1.35, 0).forEach(function (p) { Q.hole(s, p[0], p[2], 0.11); });
    st.add(ko(masa(5, 3.4)), ko(Q.plate(s, 0.42, Q.alu(KOYU), 0.02, 40), 0, Y, 0)); [-1, 1].forEach(function (k) { st.add(ko(direk(1.2, 0.36, 0.3), k * 1.15, MY, -0.36), ko(profil(0.3, 0.3, 1.6), k * 1.15, MY, -0.3)); }); st.add(Q.bolts("cap", 0.14, Q.corners(1.35, 1.35, 0).map(function (p) { return [p[0], p[2] + Y, 0.21]; }), "z")); Q.bake(st);
    var dis = Q.bake(G(Q.lathe([[1.07, 0.25], [1.27, 0.25], [1.285, 0.22], [1.285, -0.22], [1.27, -0.25], [1.07, -0.25], [1.07, -0.17], [1.15, -0.1], [1.17, 0], [1.15, 0.1], [1.07, 0.17], [1.07, 0.25]], Q.steel("#c9c2c0"), 64, "z")));
    ic.add(Q.lathe([[0.5, 0.25], [0.76, 0.25], [0.77, 0.17], [0.69, 0.1], [0.67, 0], [0.69, -0.1], [0.77, -0.17], [0.76, -0.25], [0.5, -0.25], [0.5, 0.25]], Q.steel("#c9c2c0"), 64, "z"), ko(Q.box(0.07, 0.16, 0.02, Q.plastic(SARI), 0.004), 0, 0.55, 0.255)); Q.bake(ic);
    var bil = new T.Group(), kf = new T.Group(); for (i = 0; i < 9; i++) { var q = i / 9 * 2 * PI; bil.add(E.mesh(new T.SphereGeometry(0.235, 24, 18), Q.steel(i ? "#f5f4f4" : SARI), Math.cos(q) * 0.92, Math.sin(q) * 0.92, 0)); kf.add(ko(Q.box(0.14, 0.12, 0.2, Q.plastic("#c08a2c"), 0.02), Math.cos(q + PI / 9) * 0.92, Math.sin(q + PI / 9) * 0.92, 0.1, PI / 2, 0, 0)); } kf.add(ko(E.mesh(new T.TorusGeometry(0.92, 0.035, 8, 60), Q.plastic("#c08a2c")), 0, 0, 0.2)); Q.bake(bil); Q.bake(kf);
    var burc = Q.bake(G(Q.lathe([[0.5, 0.3], [1.27, 0.3], [1.3, 0.27], [1.3, -0.22], [0.5, -0.22], [0.5, 0.3]], Q.plastic("#c08a2c"), 60, "z"))), dolu = Q.bake(G(Q.lathe([[0.52, 0.21], [1.31, 0.21], [1.31, -0.21], [0.52, -0.21], [0.52, 0.21]], Q.alu("#a5a2a6"), 60, "z")));
    var mil = Q.bake(G(ko(Q.hex(0.54, 2.6), 0, 0, -0.5))), vol = Q.bake(G(ko(Q.lathe([[0.5, -0.1], [1.7, -0.1], [1.75, -0.22], [2.05, -0.22], [2.1, -0.17], [2.1, 0.17], [2.05, 0.22], [1.75, 0.22], [1.7, 0.1], [0.5, 0.1]], Q.steel("#8d8a8e"), 80, "z"), 0, 0, -1.35), ko(Q.box(0.2, 0.3, 0.46, Q.plastic(SARI), 0.02), 0, 1.78, -1.35)));
    c.root.add(st); [dis, burc, dolu, kafes, ic, mil, vol].forEach(function (o) { o.position.y = Y; c.root.add(o); }); kafes.add(bil, kf);
    function yaz() { var e = K.ease.io(ac), r = yatak === "rulman"; dis.visible = kafes.visible = ic.visible = r; burc.visible = yatak === "burc"; dolu.visible = yatak === "yok"; dis.position.z = e * 0.9; bil.position.z = 0; kafes.position.z = e * 1.9; kf.position.z = e * 0.7; ic.position.z = e * 3.7; mil.visible = vol.visible = ac < 0.5 && D === "dene"; ic.rotation.z = mil.rotation.z = vol.rotation.z = a; kafes.rotation.z = a * 0.37; }
    function set(id, v) { if (id === "yatak") { yatak = v; w = 0; tur0 = a; } else if (id === "acik") acik = v; else if (id === "aci") { a = v; } else if (id === "cevir") { w = v; tur0 = a; } yaz(); }
    var B = baslat({ ic: { yatak: "rulman", acik: 0, cevir: 0 }, dene: { yatak: "yok", acik: 0, cevir: 0 } }, set);
    return { states: { ic: { cam: [2.6, 3.8, 8], look: [0, 2.2, 0] }, dene: { cam: [2.8, 3.8, 8], look: [0, 2.2, 0] } }, enter: function (d) { D = d; a = 0; B.gir(d); ac = acik; yaz(); }, exit: function () { B.cik(); w = 0; }, set: set,
      update: function (t, dt) { ac = K.damp(ac, acik, 5, dt); if (w && !tut) { var k = SURT[yatak] / I * dt; w = Math.abs(w) <= k ? 0 : w - Math.sign(w) * k; a += w * dt * 0.35; } yaz(); },
      olc: function (d) { var T0 = SURT[yatak]; return d === "ic" ? [{ k: "ic", ad: "İç bilezik", v: Math.abs(a) / 2 / PI, b: "tur", h: 1, en: 0, cok: 6 }, { k: "kafes", ad: "Bilyeler", v: Math.abs(a) * 0.37 / 2 / PI, b: "tur", h: 1, en: 0, cok: 3 }, { k: "dis", ad: "Dış bilezik", v: 0, b: "tur", h: 1, en: 0, cok: 6 }] : [{ k: "sure", ad: "Durma süresi", v: 30 * I / T0, b: "sn", h: 0, en: 0, cok: 45 }, { k: "surtunme", ad: "Sürtünme torku", v: T0 * 1000, b: "mN·m", h: 0, en: 0, cok: 45 }, { k: "hiz", ad: "Şimdiki hız", v: Math.abs(w) * 30 / PI, b: "dev/dk", h: 0, en: 0, cok: 290 }]; },
      parca: { dis: dis, ic: ic, bilye: bil, kafes: kf },
      get tutamak() { return [{ o: D === "ic" ? ic : vol, id: "aci", eksen: "x", adim: -0.012, min: -60, max: 60, oku: function () { return a; } }]; } };
  });

  /* m04l03: yük altındaki mil. 1 birim = 40 mm, 12,7 mm altıgen çelik mil; eğilme 20 kat büyütülür. */
  FRC.scene("mil", function (c) {
    var destek = "tek", mes = 120, F = 100, EI = 200e3 * 1563, Bb = 50, Y = 3.4, mil = E.mesh(new T.BufferGeometry(), Q.steel("#a5a2a6")), tk = Q.bake(G(Q.lathe([[0.14, -0.22], [0.62, -0.22], [0.62, -0.17], [0.46, -0.13], [0.46, 0.13], [0.62, 0.17], [0.62, 0.22], [0.14, 0.22]], Q.alu(SARI), 44, "x"), Q.bolts("cap", 0.04, Q.circle(6, 0.26, 0).map(function (p) { return [0.22, p[0], p[1]]; }), "x"))), ag = agirlik(10, 0.5), hal = ip(0.03), ok = K.arrow([0, 0, 0], [0, -1, 0], K_AK, { r: 0.05 }), duz = E.mesh(new T.CylinderGeometry(0.012, 0.012, 1, 6).rotateZ(PI / 2), Q.plastic("#f5f4f4"));
    function yatakli(w) { var g = new T.Group(); g.add(ko(direk(Y + 0.5 - MY, 0.34, 0.6), 0, MY, 0)); [w / 2, -w / 2].forEach(function (x) { g.add(ko(Q.block(0.8, 0.8, 0.24, 0.12), x, Y, 0, 0, x > 0 ? PI / 2 : -PI / 2, 0)); }); return Q.bake(g); }
    var s1 = yatakli(0.34), s2 = yatakli(0.34); c.root.add(ko(masa(8, 2.4), 2.6), s1, s2, mil, tk, ag, hal, ok, duz); duz.castShadow = false;
    function y(x) { var a = mes; if (x <= 0) return 0; if (destek === "tek") return x < a ? F * x * x * (3 * a - x) / 6 / EI : F * a * a * (3 * x - a) / 6 / EI; var L = a + Bb, b = Bb; if (x > a) { x = L - x; b = a; } return F * b * x * (L * L - b * b - x * x) / 6 / L / EI; }
    function yaz() { var p = [], i, n = 30, uz = (mes + Bb + 14) / 40, x0 = -0.5; for (i = 0; i <= n; i++) { var x = x0 + (uz - x0) * i / n; p.push(new T.Vector3(x, Y - y(x * 40) * 20 / 40, 0)); } mil.geometry.dispose(); mil.geometry = E.smooth(new T.TubeGeometry(new T.CatmullRomCurve3(p), 40, 0.17, 6)); var q = mes / 40, h = y(mes) * 20 / 40, e = (y(mes + 1) - y(mes - 1)) / 2 * 20; tk.position.set(q, Y - h, 0); tk.rotation.z = -Math.atan(e); var u = Y - h - 0.46 - 0.35; ag.position.set(q, u, 0); hal.ko([q, Y - h - 0.4, 0], [q, u + 0.05, 0]); ag.koy(Math.round(F / 20)); ok.set([q + 0.85, Y - h, 0], [q + 0.85, Y - h - 0.2 - F / 200 * 0.9, 0]); s2.visible = destek === "cift"; s2.position.x = (mes + Bb) / 40; duz.scale.x = uz + 0.5; duz.position.set((uz - 0.5) / 2, Y, 0.32); }
    function set(id, v) { if (id === "destek") destek = v; else if (id === "mesafe") mes = v; else if (id === "kuvvet") F = v; yaz(); }
    var B = baslat({ egil: { destek: "tek", mesafe: 120, kuvvet: 100 } }, set);
    return { states: { egil: { cam: [2.4, 3.8, 10], look: [2.2, 2.4, 0] } }, enter: function () { B.gir("egil"); }, exit: B.cik, set: set,
      olc: function () { return [{ k: "sehim", ad: "Milin eğilmesi", v: y(mes), b: "mm", h: 2, en: 0, cok: 1.8 }, { k: "moment", ad: "Destekteki moment", v: destek === "tek" ? F * mes / 1000 : 0, b: "N·m", h: 0, en: 0, cok: 40 }]; },
      parca: { mil: mil, teker: tk, destek: s1, destek2: s2 }, tutamak: [{ o: tk, id: "mesafe", eksen: "x", adim: 0.5, min: 40, max: 200, kat: 5, oku: function () { return mes; } }, { o: ag, id: "mesafe", eksen: "x", adim: 0.5, min: 40, max: 200, kat: 5, oku: function () { return mes; } }] };
  });

  /* m04l04: mili eksen boyunca tutmak. 1 birim = 10 mm. */
  FRC.scene("bilezik", function (c) {
    var tutucu = "yok", bos = 1, it = 0, x = 0, a = 0, gaz = 0, Y = 3, st = new T.Group(), hm = new T.Group(), g1 = M.gear(30, ACIK, { th: 1, k: 0.075 }), g2 = M.gear(20, SARI, { th: 1, k: 0.075 }), R1 = 30 * 0.075 / 2, R2 = 20 * 0.075 / 2, bl = [], sg = [], j;
    var s = Q.hole(Q.rr(1.5, 1.7, 0.2), 0, 0, 0.7); st.add(ko(masa(7.4, 3.2), 0.6)); st.add(ko(Q.plate(s, 0.4, Q.alu(KOYU), 0.02, 30), 0, Y, 0, 0, PI / 2, 0), ko(profil(0.4, Y - 0.8 - MY, 1.2), 0, MY, 0), ko(Q.gusset(0.7, 0.3), 0.22, MY + 0.15, 0.62), ko(Q.gusset(0.7, 0.3), -0.22, MY + 0.15, 0.62, 0, PI, 0)); st.add(Q.bolts("cap", 0.07, [[0.21, Y + 0.65, 0.55], [0.21, Y + 0.65, -0.55], [0.21, Y - 0.65, 0.55], [0.21, Y - 0.65, -0.55]], "x")); Q.bake(st);
    var rul = Q.bake(G(Q.bearing(0.7, 0.62, "x"))); rul.position.y = Y; [1, -1].forEach(function (k) { var b = Q.bake(G(Q.lathe([[0.3, -0.25], [0.58, -0.25], [0.62, -0.21], [0.62, 0.21], [0.58, 0.25], [0.3, 0.25]], Q.steel("#4a4342"), 40, "x"), Q.bolts("cap", 0.09, [[0, 0.58, 0]], "y"), ko(Q.box(0.5, 0.04, 0.05, Q.black()), 0, 0.6, 0.2))); bl.push(b); hm.add(b); var h = new T.Shape(); h.absarc(0, 0, 0.44, 0.35, 2 * PI - 0.35, false); h.absarc(0, 0, 0.27, 2 * PI - 0.35, 0.35, true); h.closePath(); var z = Q.bake(G(ko(Q.plate(h, 0.09, Q.steel("#3f78bd"), 0.01, 30), 0, 0, 0, 0, PI / 2, 0))); sg.push(z); hm.add(z); });
    var mil = Q.bake(G(ko(Q.hex(0.3, 6.4), 0.5, 0, 0, 0, PI / 2, 0))); g1.position.set(2.2, 0, 0); g1.rotation.y = PI / 2; hm.add(mil, g1); hm.position.y = Y; var dg = new T.Group(); dg.add(g1); hm.add(dg);
    /* karşı dişli, kendi yatağında */
    var g2k = new T.Group(); g2.rotation.y = PI / 2; g2k.add(g2, Q.bake(G(ko(Q.hex(0.16, 2.2), 0, 0, 0, 0, PI / 2, 0)))); g2k.position.set(2.2, Y - (R1 + R2) * Math.cos(1.0), (R1 + R2) * Math.sin(1.0)); var y2 = g2k.position.y, z2 = g2k.position.z;
    /* Dişliler Y etrafında 90° çevrildi. Yerel düzlemde x = -z. */
    var ph = Math.atan2(y2 - Y, -z2), ayrik = false, faz = 0;
    st = Q.bake(G(st, ko(profil(0.2, y2 + 0.35 - MY, 0.3), 1.3, MY, z2), ko(profil(0.2, y2 + 0.35 - MY, 0.3), 3.1, MY, z2), ko(Q.bearing(0.24, 0.24, "x"), 1.3, y2, z2), ko(Q.bearing(0.24, 0.24, "x"), 3.1, y2, z2)));
    c.root.add(st, rul, hm, g2k);
    var ok = K.arrow([0, 0, 0], [1, 0, 0], K_AK, { r: 0.07 }); c.root.add(ok);
    function sinirX() { return tutucu === "yok" ? 14 : bos / 2; }
    function yaz() { hm.position.x = x / 10; hm.rotation.x = a;
      /* Yüz genişliği 1 birim (10 mm). Ayrılınca karşı mil durur,
         yeniden girerken en yakın diş boşluğuna oturur. */
      if (Math.abs(x) >= 1) ayrik = true;
      else {
        var bAci = M.meshAngle(a, 30, 20, ph), adim = 2 * PI / 20;
        if (ayrik) faz = Math.round((g2k.rotation.x - bAci) / adim) * adim;
        g2k.rotation.x = bAci + faz;
        ayrik = false;
      }
      bl.forEach(function (b, i) { b.visible = tutucu === "bilezik"; b.position.x = (i ? -1 : 1) * (0.31 + 0.25 + bos / 20); }); sg.forEach(function (b, i) { b.visible = tutucu === "segman"; b.position.x = (i ? -1 : 1) * (0.31 + 0.05 + bos / 20); }); ok.set([-3 + x / 10 - (it > 0 ? 1.1 : 0), Y, 0], [-3 + x / 10 - (it > 0 ? 0 : 1.1), Y, 0]); if (Math.abs(it) < 0.05) ok.visible = false; }
    function serbest() { return tutucu === "yok" || bos >= 0.2; }
    function set(id, v) { if (id === "tutucu") tutucu = v; else if (id === "bosluk") bos = v; else if (id === "it") it = v; else if (id === "motor") gaz = +v; yaz(); }
    var B = baslat({ tut: { tutucu: "yok", bosluk: 1, it: 0, motor: 0 } }, set);
    return { states: { tut: { cam: [-1.5, 5, 9], look: [0.6, 2.4, 0] } }, enter: function () { B.gir("tut"); }, exit: B.cik, set: set,
      update: function (t, dt) { x = K.damp(x, it * sinirX(), 9, dt); if (gaz && serbest()) a += dt * 2; yaz(); },
      olc: function () { var k = Math.abs(it) * sinirX(); return [{ k: "oyun", ad: "Mil kaydı", v: k, b: "mm", h: 1, en: 0, cok: 14 }, { k: "temas", ad: "Dişlerin teması", v: Math.max(0, 1 - k / 10) * 100, b: "%", h: 0, en: 0, cok: 100 }, { k: "donus", ad: "Dönüş", v: serbest() ? "serbest" : "sıkışık" }]; },
      get parca() { return { mil: mil, rulman: rul, disli: g1, bilezik: bl[0], segman: sg[0] }; }, tutamak: [{ o: hm, id: "it", eksen: "x", adim: 0.01, min: -1, max: 1, oku: function () { return it; } }] };
  });

  /* m03l02: ağırlık merkezi ve devrilme. 1 birim = 25 cm. Kütleler örnek: taban 40, akü 6, asansör 6, taşıyıcı 8 kg. */
  FRC.scene("denge", function (c) {
    var D, egim = 0, kat = 0, akuY = "alt", fren = 0, dus = 0, YR = 0.26, r = robotum({ duz: 1 }), plat = new T.Group(), rob = new T.Group(), sabit = new T.Group(), kad = new T.Group(), tas = new T.Group(), krk = new T.Group(), jak = cubuk(0.09, Q.steel()), jak2 = cubuk(0.14, Q.alu(KOYU)), kayis = ip(0.03), top = E.mesh(new T.SphereGeometry(0.17, 28, 20), E.glow(Q.plastic(SARI), "#fbbf24", 0.35)), cek = cubuk(0.028, Q.plastic(SARI)), hali = M.island(8.4, 4.8), son = null;
    [0.6, -0.6].forEach(function (z) { sabit.add(ko(profil(0.12, 3.3, 0.16), 0, 0.44, z)); kad.add(ko(profil(0.1, 3.1, 0.12, "#f5f4f4"), 0.13, 0.55, z * 0.84)); sabit.add(ko(Q.gusset(0.4, 0.12), 0.06, 0.5, z + (z > 0 ? 0.1 : -0.1)), ko(profil(0.08, 0.08, 0.08), -0.5, 0.44, z)); }); sabit.add(ko(profil(0.12, 0.12, 1.1), 0, 0.46, 0), ko(profil(0.12, 0.12, 1.1), 0, 3.6, 0)); kad.add(ko(profil(0.1, 0.1, 0.9, "#f5f4f4"), 0.13, 0.6, 0), ko(profil(0.1, 0.1, 0.9, "#f5f4f4"), 0.13, 3.5, 0)); sabit.add(ko(Q.motor(0.14, 0.44, { wires: 0 }), -0.24, 0.7, 0.2));
    tas.add(ko(Q.plate(Q.hole(Q.rr(0.7, 0.8, 0.08), 0, 0, 0.2), 0.05, Q.alu("#8d8482")), 0.26, 0.95, 0, 0, PI / 2, 0), ko(Q.box(0.7, 0.06, 0.08, Q.alu(ACIK)), 0.6, 0.7, 0.3), ko(Q.box(0.7, 0.06, 0.08, Q.alu(ACIK)), 0.6, 0.7, -0.3), ko(Q.motor(0.12, 0.4, { wires: 0 }), 0.42, 1.05, 0, 0, PI / 2, 0), ko(topu(0.3), 0.72, 1.04, 0)); Q.bake(sabit); Q.bake(kad); Q.bake(tas); [sabit, kad, tas].forEach(function (o) { o.position.x -= 0.1; }); r.add(sabit, kad, tas);
    var raf = Q.bake(G(ko(Q.box(0.44, 0.05, 0.9, Q.alu(KOYU)), 0, 0, 0))); r.add(raf); plat.add(ko(Q.box(4.4, 0.16, 4, Q.alu("#77757a"), 0.02), -2.2, 0, 0), ko(M.island(4.2, 3.8), -2.2, 0.17, 0), ko(Q.rod(0.1, 4.2, Q.steel(), "z"), 0, 0.06, 0)); rob.add(r); plat.add(rob); krk.add(plat); c.root.add(hali, krk, jak, jak2, kayis, top, cek);
    function hcg() { return (40 * 0.12 + 6 * (akuY === "alt" ? 0.2 : 0.95) + 6 * (0.5 + kat * 0.2) + 8 * (0.35 + kat)) / 60; } function sin2() { return Math.atan(YR / hcg()) * 180 / PI; }
    function etkin() { return D === "fren" ? Math.atan(fren / G0) * 180 / PI : egim; } function duser() { return etkin() > sin2(); }
    function yaz() { var th = D === "fren" ? 0 : egim * PI / 180, y0 = D === "fren" ? -0.17 : 0.1; plat.visible = true; plat.position.set(D === "fren" ? 2.2 : 2, y0, 0); plat.children[0].visible = plat.children[2].visible = D !== "fren"; plat.children[1].visible = D !== "fren"; plat.rotation.z = -th;
      rob.position.set(-2.2 + 1.04, 0.17, 0); rob.rotation.z = -dus; r.position.x = -1.04; kad.position.y = kat * 2; tas.position.y = kat * 4; var ust = akuY === "ust"; r.p.aku.position.set(ust ? -0.42 : -0.93, ust ? 3.3 : 0.26, 0); raf.visible = ust; raf.position.set(-0.4, 3.24, 0); r.updateMatrixWorld(true);
      var g = c.root.worldToLocal(r.localToWorld(new T.Vector3(0, hcg() * 4, 0))), p = c.root.worldToLocal(r.localToWorld(new T.Vector3(1.04, 0, 0))); top.position.copy(g); top.position.z = 1.25; var a = D === "fren" ? Math.atan(fren / G0) : 0, u = [Math.sin(a), -Math.cos(a)], n = [Math.sin(th), Math.cos(th)], t = ((p.x - g.x) * n[0] + (p.y - g.y) * n[1]) / (u[0] * n[0] + u[1] * n[1]); t = sinir(t || 0, 0, 9); cek.ko([g.x, g.y, 1.25], [g.x + u[0] * t, Math.max(0.02, g.y + u[1] * t), 1.25]);
      var by = 0.1 + Math.sin(th) * 3.9, bx = 2 - Math.cos(th) * 3.9; jak.ko([bx, 0.06, 0], [bx, Math.max(0.12, by), 0]); jak2.ko([bx, 0, 0], [bx, Math.max(0.1, by * 0.5), 0]); if (D === "fren" || egim < 2) jak.visible = jak2.visible = false; var k = c.root.worldToLocal(r.localToWorld(new T.Vector3(-1.35, 0.4, 0))); kayis.ko([k.x, k.y, 0], D === "fren" ? [-3.2, 0.02, 0] : [bx + 0.1, by + 0.15, 0]); kayis.visible = kayis.visible && dus > 0.01; }
    function set(id, v) { if (id === "egim") egim = v; else if (id === "kat") { kat = v; sigdir(); } else if (id === "aku") akuY = v; else if (id === "fren") fren = v; yaz(); }
    var B = baslat({ egim: { egim: 0, kat: 0, aku: "alt" }, fren: { fren: 0, kat: 0, aku: "alt" } }, set);
    return { states: { egim: { cam: [1.4, 4.4, 11], look: [0, 2.4, 0] }, fren: { cam: [1.4, 4.4, 11], look: [0, 2.4, 0] } }, enter: function (d) { D = d; if (d === "egim") fren = 0; else egim = 0; B.gir(d); dus = 0; yaz(); }, exit: B.cik, set: set,
      update: function (t, dt) { dus = K.damp(dus, duser() ? 0.42 : 0, duser() ? 3 : 6, dt); yaz(); },
      olc: function (d) { var s = sin2(); return d === "fren" ? [{ k: "sinir", ad: "Devrilmeden en sert fren", v: G0 * YR / hcg(), b: "m/s²", h: 1, en: 5, cok: 14 }, { k: "cg", ad: "Ağırlık merkezi", v: hcg() * 100, b: "cm", h: 0, en: 15, cok: 50 }, { k: "durum", ad: "Robot", v: duser() ? "devrildi" : "duruyor" }] : [{ k: "sinir", ad: "Devrilme açısı", v: s, b: "°", h: 0, en: 20, cok: 60 }, { k: "cg", ad: "Ağırlık merkezi", v: hcg() * 100, b: "cm", h: 0, en: 15, cok: 50 }, { k: "durum", ad: "Robot", v: duser() ? "devrildi" : "duruyor" }]; },
      parca: { merkez: top, aku: r.p.aku, tasiyici: tas, sasi: r.p.profil },
      get tutamak() { var a = [{ o: tas, id: "kat", eksen: "y", adim: 0.006, min: 0, max: 1.5, kat: 0.05, oku: function () { return kat; } }]; if (D === "egim") a.push({ o: plat.children[1], id: "egim", eksen: "y", adim: 0.1, min: 0, max: 45, kat: 1, oku: function () { return egim; } }); return a; } };
  });

  /* m03l03: çekiş sınırı. Tek teker, üstünde ağırlık, arkada yaylı kantar. 1 birim = 5 cm, teker yarıçapı 5 cm. */
  FRC.scene("cekis", function (c) {
    var tork = 0, yuk = 100, las = "dis", a = 0, uz = 0, MU = { duz: 0.6, dis: 1.1 }, Y = 1.06, ar = new T.Group(), tw = M.wheel(1, 0.6, "#c9c6c8"), td = Q.bake(G(Q.lathe([[0.7, -0.3], [0.96, -0.3], [1, -0.26], [1, 0.26], [0.96, 0.3], [0.7, 0.3]], Q.plastic("#3f78bd"), 60, "z"), Q.lathe([[0.2, -0.12], [0.72, -0.12], [0.72, 0.12], [0.2, 0.12]], Q.alu("#c9c6c8"), 50, "z"), Q.lathe([[0.1, -0.24], [0.3, -0.24], [0.3, 0.24], [0.1, 0.24]], Q.steel(), 30, "z"), Q.bolts("cap", 0.05, Q.circle(6, 0.5, 0.12), "z"))), ds = [], i, kd = kadran(0.75), kf = ip(0.035), iz = E.mesh(new T.PlaneGeometry(1.5, 0.5).rotateX(-PI / 2), Q.plastic("#1b191a"), 0, 0.012, 0), ok = K.arrow([0, 0, 0], [1, 0, 0], K_AK, { r: 0.08 });
    [0.55, -0.55].forEach(function (z) { var s = new T.Shape(); s.moveTo(-0.32, -0.3); s.lineTo(-1.5, 1.05); s.lineTo(-1.5, 1.35); s.lineTo(1.5, 1.35); s.lineTo(1.5, 1.05); s.lineTo(0.32, -0.3); s.quadraticCurveTo(0, -0.45, -0.32, -0.3); Q.hole(s, 0, 0, 0.14); Q.hole(s, -0.75, 0.85, 0.16); Q.hole(s, 0.75, 0.85, 0.16); ar.add(ko(Q.plate(s, 0.08, Q.alu(ACIK)), 0, 0, z), ko(Q.bearing(0.2, 0.1), 0, 0, z + (z > 0 ? 0.05 : -0.05), PI / 2)); });
    ar.add(ko(Q.box(3.1, 0.12, 1.5, Q.alu(KOYU), 0.02), 0, 1.32, 0), ko(Q.motor(0.36, 0.9, { wires: 0 }), 0, 0, -1.12), ko(Q.plate(Q.rr(0.9, 0.9, 0.14), 0.07, Q.alu("#8d8482")), 0, 0, -0.64)); [-1.25, 1.25].forEach(function (x) { ar.add(ko(profil(0.16, 1.2, 0.16), x, 0.12, 0), ko(Q.rod(0.13, 0.3, Q.plastic(KARA), "z", 24), x, -0.92, 0), ko(Q.box(0.2, 1, 0.12, Q.alu("#8d8482")), x, -0.85, 0)); }); ar.add(Q.hex(0.12, 1.5)); Q.bake(ar);
    for (i = 0; i < 6; i++) { var w = Q.bake(G(Q.box(1.5, 0.2, 1, Q.steel(i % 2 ? "#57504f" : "#4a4342"), 0.03), ko(Q.box(0.5, 0.03, 0.12, Q.black("#1d1919")), 0, 0.19, 0.2))); w.position.y = 1.45 + i * 0.21; ds.push(w); ar.add(w); } ar.add(Q.rod(0.05, 1.5, Q.steel(), "y").translateY(2.1));
    tw.rotation.y = PI / 2; var dn = G(tw); ar.add(dn, td); ar.position.set(0.8, Y - 0.04, 0);
    var dr = Q.bake(G(ko(direk(3, 0.4, 0.4), -3.6, 0, -0.1), ko(Q.box(1.2, 0.12, 1.4, Q.alu(KOYU)), -3.6, 0, 0))); kd.position.set(-3.6, 2.5, 0.24); c.root.add(M.island(10, 3.4), dr, kd, kf, ar, iz, ok); iz.position.x = 0.8; iz.castShadow = false;
    function Fm() { return tork / 0.05; } function Fs() { return MU[las] * yuk; } function F() { return Math.min(Fm(), Fs()); } function kayar() { return Fm() > Fs() + 1e-6; }
    function yaz() { dn.visible = las === "dis"; td.visible = !dn.visible; tw.userData.spin.rotation.x = a; td.rotation.z = -a; ds.forEach(function (o, j) { o.visible = j < Math.round(yuk / 50); }); ar.position.x = 0.8 + uz * 0.3; kf.ko([-3.38, 1.6, 0], [ar.position.x - 1.5, Y + 1.2, 0]); iz.visible = kayar(); kd.koy(uz); ok.set([1.9 + uz * 0.3, 0.3, 0.9], [1.9 + uz * 0.3 + F() / 160, 0.3, 0.9]); }
    function set(id, v) { if (id === "tork") tork = v; else if (id === "yuk") yuk = v; else if (id === "lastik") las = v; yaz(); }
    var B = baslat({ cekis: { tork: 0, yuk: 100, lastik: "dis" } }, set);
    return { states: { cekis: { cam: [1.6, 3.4, 10], look: [-0.6, 1.6, 0] } }, enter: function () { B.gir("cekis"); }, exit: B.cik, set: set,
      update: function (t, dt) { var y = K.damp(uz, F() / 400, 6, dt); a += (y - uz) * 0.3; uz = y; if (kayar()) a += dt * sinir((Fm() - Fs()) / 40, 1, 9); yaz(); },
      olc: function () { return [{ k: "itme", ad: "Yere verdiği itme", v: F(), b: "N", h: 0, en: 0, cok: 400 }, { k: "sinir", ad: "Tutunma sınırı", v: Fs(), b: "N", h: 0, en: 0, cok: 400 }, { k: "durum", ad: "Teker", v: kayar() ? "patinajda" : tork ? "tutunuyor" : "duruyor" }]; },
      get parca() { return { teker: dn.visible ? dn : td, kantar: kd, agirlik: ds[0], hali: iz }; }, tutamak: [{ o: dn, id: "tork", eksen: "x", adim: 0.05, min: 0, max: 20, kat: 0.5, oku: function () { return tork; } }, { o: td, id: "tork", eksen: "x", adim: 0.05, min: 0, max: 20, kat: 0.5, oku: function () { return tork; } }] };
  });

  /* m11l01: motor deney tezgâhı. Örnek motor: boşta 6000 dev/dk, durma torku 7 N·m, durma akımı 360 A (12 V). */
  FRC.scene("dinamo", function (c) {
    var T0 = 7, N0 = 6000, A0 = 360, yuk = 0, a = 0, Y = 1.7, w = N0, st = new T.Group(), disk = new T.Group(), kal = new T.Group(), pb = pano(3.7, 2.7, 740), nk = E.mesh(new T.SphereGeometry(0.09, 20, 14), Q.plastic(SARI)), ng = E.mesh(new T.SphereGeometry(0.09, 20, 14), Q.plastic("#f5f4f4")), kor = E.glow(Q.steel("#77706f"), "#ff7a1c", 0), motor = Q.motor(0.75, 2, { fins: 34 }), x0 = 0;
    var mm = ko(motor, -1.9, Y, 0, 0, PI / 2, 0); st.add(ko(masa(6, 2.8), -0.6), ko(Q.plate(Q.hole(Q.rr(2, 2.1, 0.2), 0, 0.1, 0.42), 0.12, Q.alu(KOYU)), -0.78, Y - 0.12, 0, 0, PI / 2, 0), ko(profil(0.4, 0.4, 2), -0.98, MY, 0), ko(Q.box(1.5, 0.7, 0.9, Q.alu("#8d8482"), 0.03), -2, MY, 0), ko(direk(Y + 0.35 - MY, 0.3, 0.5), 1.7, MY, 0), ko(Q.block(0.7, 0.7, 0.24, 0.1), 1.54, Y, 0, 0, -PI / 2, 0));
    kal.add(ko(Q.box(0.5, 0.7, 0.62, Q.alu("#3f78bd"), 0.05), 0.5, Y + 0.55, 0), ko(Q.box(0.22, 0.9, 0.5, Q.alu("#3f78bd"), 0.03), 0.26 + 0.24, MY, -0.95), ko(profil(0.2, 1.75, 0.2), 0.5, MY, -1), ko(profil(0.2, 0.2, 1), 0.5, Y + 1.05, -0.56)); Q.bake(st); Q.bake(kal);
    disk.add(E.mesh(E.smooth(new T.CylinderGeometry(1.02, 1.02, 0.14, 64).rotateZ(PI / 2)), kor)); var dd = G(Q.rod(0.4, 0.3, Q.alu(KOYU), "x", 40), Q.bolts("cap", 0.06, Q.circle(6, 0.28, 0).map(function (p) { return [0.15, p[0], p[1]]; }), "x")); for (var i = 0; i < 18; i++) { var q = i / 18 * 2 * PI; dd.add(ko(Q.rod(0.055, 0.15, Q.black(), "x", 10), 0, Math.cos(q) * (0.62 + (i % 2) * 0.16), Math.sin(q) * (0.62 + (i % 2) * 0.16))); } dd.add(ko(Q.box(0.16, 0.12, 0.1, Q.plastic(SARI), 0.01), 0, 0.86, 0)); Q.bake(dd); disk.add(dd, Q.bake(G(ko(Q.hex(0.13, 2.6), 0.2, 0, 0, 0, PI / 2, 0)))); disk.position.set(0.5, Y, 0);
    var cer = G(pb); cer.position.set(4.6, 2.55, -0.4); cer.rotation.y = 0.3; cer.add(nk, ng, Q.bake(G(ko(profil(0.14, 1.4, 0.14), -1.3, -2.55, -0.06), ko(profil(0.14, 1.4, 0.14), 1.3, -2.55, -0.06), ko(Q.box(0.3, 0.08, 1.1, Q.alu(KOYU)), -1.3, -2.55, 0), ko(Q.box(0.3, 0.08, 1.1, Q.alu(KOYU)), 1.3, -2.55, 0)))); c.root.add(st, mm, kal, disk, cer);
    function hiz(t) { return N0 * (1 - t / T0); } function guc(t) { return t * hiz(t) * 2 * PI / 60; } var PM = guc(T0 / 2), ox = -1.45, oy = -0.85, gx = 2.95, gy = 1.75;
    pb.ciz(function (x, W, H) { x.fillStyle = "#1b1718"; x.fillRect(0, 0, W, H); function X(v) { return (ox + v * gx + 1.85) / 3.7 * W; } function Yy(v) { return (1.35 - oy - v * gy) / 2.7 * H; } x.strokeStyle = "#4d4547"; x.lineWidth = 2; for (var i = 0; i <= 7; i++) { x.beginPath(); x.moveTo(X(i / 7), Yy(0)); x.lineTo(X(i / 7), Yy(1)); x.stroke(); } for (i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(X(0), Yy(i / 4)); x.lineTo(X(1), Yy(i / 4)); x.stroke(); }
      x.lineWidth = 7; x.strokeStyle = "#f5f4f4"; x.beginPath(); x.moveTo(X(0), Yy(1)); x.lineTo(X(1), Yy(0)); x.stroke(); x.strokeStyle = SARI; x.beginPath(); for (i = 0; i <= 60; i++) x.lineTo(X(i / 60), Yy(guc(i / 60 * T0) / PM * 0.95)); x.stroke(); x.font = '600 34px "IBM Plex Sans",sans-serif'; x.fillStyle = "#f5f4f4"; x.fillText("Hız", X(0.03), Yy(1) - 14); x.fillStyle = SARI; x.fillText("Güç", X(0.44), Yy(0.95) - 14); x.fillStyle = "#c9c2c0"; x.textAlign = "center"; x.fillText("0", X(0), Yy(0) + 38); x.fillText("Tork (N·m)", X(0.5), Yy(0) + 38); x.fillText("7", X(1), Yy(0) + 38); });
    function yaz() { var u = yuk / T0; ng.position.set(ox + u * gx, oy + (1 - u) * gy, 0.08); nk.position.set(ox + u * gx, oy + guc(yuk) / PM * 0.95 * gy, 0.08); disk.rotation.x = a; kor.emissiveIntensity = Math.pow(guc(yuk) / PM, 2) * 0.75; kal.position.y = (1 - u) * 0.1; }
    function set(id, v) { if (id === "yuk") yuk = sinir(v, 0, T0); yaz(); }
    var B = baslat({ dinamo: { yuk: 0 } }, set);
    return { states: { dinamo: { cam: [5.4, 3.8, 9], look: [1.2, 1.8, 0] } }, enter: function () { B.gir("dinamo"); }, exit: B.cik, set: set,
      update: function (t, dt) { w = K.damp(w, hiz(yuk), 5, dt); a += w / N0 * 9 * dt; yaz(); },
      olc: function () { return [{ k: "guc", ad: "Güç", v: guc(yuk), b: "W", h: 0, en: 0, cok: 1200 }, { k: "hiz", ad: "Hız", v: hiz(yuk), b: "dev/dk", h: 0, en: 0, cok: 6000 }, { k: "akim", ad: "Akım", v: A0 * yuk / T0, b: "A", h: 0, en: 0, cok: 360 }]; },
      parca: { motor: motor, disk: disk, fren: kal, grafik: cer }, tutamak: [{ o: kal, id: "yuk", eksen: "y", adim: -0.03, min: 0, max: 7, kat: 0.1, oku: function () { return yuk; } }] };
  });

  /* m11l02: sprint. 1 birim = 1 m. 60 kg, dört örnek motor (motor başına 60 A sınırı), teker çapı 10 cm, tutunma 1,1, verim 0,9. */
  FRC.scene("yaris", function (c) {
    var oran = 4, mes = 6, kos = 0, t0 = 0, son = [null, null], x = [0, 0], v = [0, 0], tepe = 0, REF = 7, r = [M.robot("swerve", MAVI), M.robot("swerve", "#4a4648")], l = [K.label("4,0 : 1", { color: "#fbbf24" }), K.label("7,0 : 1")], bit = new T.Group(), X0 = -3.9, Z = 0.62, X = 0.5;
    r.forEach(function (o, i) { o.children[0].visible = false; o.position.z = i ? -Z : Z; c.root.add(o, l[i]); }); c.root.add(M.island(9.8, 2.7)); var bs = E.mesh(new T.PlaneGeometry(0.05, 2.3).rotateX(-PI / 2), Q.plastic("#f5f4f4"), X0 + X, 0.01, 0); bs.castShadow = false; c.root.add(bs);
    var dama = new T.Group(); for (var i = 0; i < 16; i++) for (var j = 0; j < 2; j++) { var o = E.mesh(new T.PlaneGeometry(0.07, 0.14).rotateX(-PI / 2), Q.plastic((i + j) % 2 ? "#f5f4f4" : "#171415"), j * 0.07, 0.011, (i - 7.5) * 0.14); o.castShadow = false; dama.add(o); } bit.add(Q.bake(dama)); [1.22, -1.22].forEach(function (z) { bit.add(ko(profil(0.05, 0.85, 0.05, 0, 0.09), 0.03, 0, z), ko(Q.box(0.2, 0.02, 0.2, Q.alu(KOYU)), 0.03, 0, z)); }); bit.add(ko(profil(0.05, 0.05, 2.5, 0, 0.09), 0.03, 0.85, 0)); c.root.add(bit);
    function kuvvet(hz, o) { var n = hz / 0.05 * o * 60 / 2 / PI, T1 = Math.min(7 * 60 / 360, 7 * Math.max(0, 1 - n / 6000)); return Math.min(4 * T1 * o / 0.05 * 0.9, 1.1 * 60 * G0); }
    function sureBul(o) { var h = 0, y = 0, t = 0; while (y < mes && t < 30) { h += kuvvet(h, o) / 60 * 0.002; y += h * 0.002; t += 0.002; } return t; }
    function sifir() { kos = 0; t0 = 0; x = [0, 0]; v = [0, 0]; son = [null, null]; tepe = 0; yaz(); }
    function yaz() { r.forEach(function (o, i) { o.position.x = X0 + X - 0.4 + x[i]; o.userData.mods.forEach(function (m) { m.children[0].userData.spin.rotation.x = x[i] / 0.085; }); l[i].position.set(o.position.x, i ? 0.75 : 0.45, o.position.z + (i ? -0.2 : 0.45)); }); bit.position.x = X0 + X + mes; }
    function set(id, d) { if (id === "oran") { oran = d; l[0].setText(d.toFixed(1) + " : 1"); sifir(); } else if (id === "mesafe") { mes = d; sifir(); } else if (id === "basla") { sifir(); if (+d) kos = 1; } }
    var B = baslat({ yaris: { oran: 4, mesafe: 6, basla: 0 } }, set);
    return { states: { yaris: { cam: [-1.2, 5.4, 6], look: [0, 0.2, 0] } }, enter: function () { B.gir("yaris"); }, exit: B.cik, set: set,
      update: function (t, dt) { if (!kos) return; var n = 10, h = dt / n, i, k, d = 1; for (k = 0; k < n; k++) { t0 += h; for (i = 0; i < 2; i++) { if (son[i] == null) { v[i] += kuvvet(v[i], i ? REF : oran) / 60 * h; x[i] += v[i] * h; if (i === 0) tepe = Math.max(tepe, v[0]); if (x[i] >= mes) son[i] = t0; } else { v[i] = Math.max(0, v[i] - 22 * h); x[i] = Math.min(x[i] + v[i] * h, 8.2); } d = d && son[i] != null && v[i] <= 0; } } if (d) kos = 0; yaz(); },
      olc: function () { return [{ k: "sure", ad: "Senin süren", v: son[0] == null ? "–" : son[0], b: "sn", h: 2, en: 0.5, cok: 3.5 }, { k: "tepe", ad: "En yüksek hızın", v: tepe, b: "m/s", h: 1, en: 0, cok: 10 }, { k: "rakip", ad: "Öbür robot (7 : 1)", v: son[1] == null ? "–" : son[1], b: "sn", h: 2, en: 0.5, cok: 3.5 }]; },
      parca: { sen: r[0], rakip: r[1], bitis: bit }, _sure: sureBul };
  });

  /* m11l03: tank ve swerve. 1 birim = 25 cm. */
  FRC.scene("surus", function (c) {
    var D, tur = "tank", fark = 80, r = { tank: M.robot("tank", MAVI), swerve: M.robot("swerve", MAVI) }, ist = new T.Group(), hali = M.island(9, 7.6), tk = new T.Group(), ok = [], P = { x: 0, z: 0, a: 0 }, ev = [], ti = 0, sure = null, don = 0, git = 0, ile = 0, yan = 0, dn = 0, X0 = -2.2, ON = 1, i, yer = 0;
    ["tank", "swerve"].forEach(function (k) { r[k].scale.setScalar(4); c.root.add(r[k]); r[k].children[0].material = Q.plastic(SARI); }); ist.add(ko(Q.box(0.3, 1.6, 2.6, Q.plastic("#e6e2e2"), 0.04), 0.1, 0, 0), ko(Q.box(0.34, 0.5, 1.2, Q.plastic(KARA), 0.03), 0.06, 0.7, 0), ko(profil(0.12, 0.14, 2.8), -0.02, 1.6, 0)); [-1.3, 1.3].forEach(function (z) { ist.add(ko(profil(0.14, 1.75, 0.14), -0.06, 0, z)); }); var ser = E.mesh(new T.PlaneGeometry(2.6, 0.08).rotateX(-PI / 2), Q.plastic(SARI), -1.5, 0.012, 0); ser.castShadow = false; ist.add(Q.bake(G(ser))); Q.bake(ist.children[0]);
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (q) { tk.add(ko(Q.box(0.6, 0.6, 0.6, Q.wood("#b98a4a"), 0.02), q[0] * 0.55, 0, q[1] * 0.5)); }); Q.bake(tk); for (i = 0; i < 4; i++) { ok.push(K.arrow([0, 0, 0], [1, 0, 0], K_AK, { r: 0.05 })); c.root.add(ok[i]); } c.root.add(hali, ist, tk);
    function plan() { var f = fark / 100, th = 0.87; ev = []; if (tur === "swerve") ev.push([ON, f, 0, Math.hypot(ON, f) / 2.5]); else { var fx = f / Math.tan(th); if (fx > ON) ev.push([-(fx - ON), 0, 0, (fx - ON) / 2.5 + 0.2]); ev.push([0, 0, th, th / 4 + 0.2], [fx, f, 0, f / Math.sin(th) / 2.5], [0, 0, -th, th / 4 + 0.2]); if (ON > fx) ev.push([ON - fx, 0, 0, (ON - fx) / 2.5]); } }
    function sifir() { git = 0; ti = 0; sure = null; don = 0; P = { x: 0, z: 0, a: 0 }; yer = 0; plan(); }
    function yaz() { var s = D === "serbest"; r.tank.visible = tur === "tank"; r.swerve.visible = !r.tank.visible; var o = r[tur]; o.position.set(s ? 0 : X0 + P.x * 4, s ? 0.55 : 0, s ? 0 : -1.4 + P.z * 4); o.rotation.y = s ? 0 : -P.a; ist.position.set(X0 + ON * 4 + 1.95, 0, -1.4 + fark / 25); ist.visible = !s; tk.visible = s; hali.visible = true;
      ok.forEach(function (k) { k.visible = false; }); if (s) [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (q, j) { var vx, vz; if (tur === "swerve") { vx = ile - dn * q[1] * 0.7; vz = yan + dn * q[0] * 0.7; } else { vx = ile - dn * q[1]; vz = 0; } var h = Math.hypot(vx, vz), px = q[0] * 0.88, pz = q[1] * (tur === "swerve" ? 0.88 : 0.98), g = pz + q[1] * 1.0; if (h > 0.02) ok[j].set([px, 0.95 + 0.4, g], [px + vx * 1.4, 0.95 + 0.4, g + vz * 1.4]); if (tur === "swerve" && h > 0.02) { var m = o.userData.mods[[1, 1, -1, -1].map(function (_, w) { return w; })[j]]; m.rotation.y = -Math.atan2(vz, vx); } }); }
    function donder(d) { r[tur].userData.mods.forEach(function (m) { (tur === "tank" ? m : m.children[0]).userData.spin.rotation.x += d; }); }
    function set(id, v) { if (id === "tur") { tur = v; sifir(); } else if (id === "fark") { fark = v; sifir(); } else if (id === "git") { sifir(); if (+v) git = 1; } else if (id === "ileri") ile = v; else if (id === "yan") yan = v; else if (id === "don") dn = v; yaz(); }
    var B = baslat({ hiza: { tur: "tank", fark: 80, git: 0 }, serbest: { tur: "swerve", ileri: 0, yan: 0, don: 0 } }, set);
    return { states: { hiza: { cam: [-3.5, 8, 9], look: [0, 0.4, 0] }, serbest: { cam: [3.4, 7, 8.4], look: [0, 0.8, 0] } }, enter: function (d) { D = d; B.gir(d); yaz(); sigdir(); }, exit: B.cik, set: set,
      update: function (t, dt) { if (D === "serbest") { var h = Math.max(Math.abs(ile), tur === "swerve" ? Math.abs(yan) : 0, Math.abs(dn)); if (h > 0.02) donder(h * dt * 5 * (tur === "tank" ? Math.sign(ile || 1) : 1)); return; } if (!git) return; ti += dt; var u = ti, x = 0, z = 0, a = 0, tp = 0, i, e, k, dd = 0; for (i = 0; i < ev.length; i++) { e = ev[i]; tp += e[3]; k = sinir(u / e[3], 0, 1); u -= e[3]; var s = K.lerp(k, K.ease.io(k), 0.4); x += e[0] * s; z += e[1] * s; a += e[2] * s; dd += Math.abs(e[2]) * s; if (u < 0) break; }
        var y = Math.hypot(x - P.x, z - P.z); if (tur === "swerve" && y > 1e-4) r.swerve.userData.mods.forEach(function (m) { m.rotation.y = -Math.atan2(z - P.z, x - P.x); }); donder(y / 0.09); P = { x: x, z: z, a: a }; don = dd * 180 / PI; if (ti >= tp) { git = 0; sure = tp; } yaz(); },
      olc: function (d) { if (d === "serbest") return [{ k: "yanhiz", ad: "Yana hız", v: tur === "swerve" ? Math.abs(yan) * 4 : 0, b: "m/s", h: 1, en: 0, cok: 4 }, { k: "ilerihiz", ad: "İleri hız", v: Math.abs(ile) * 4, b: "m/s", h: 1, en: 0, cok: 4 }, { k: "donus", ad: "Dönüş", v: Math.abs(dn) * 360, b: "°/s", h: 0, en: 0, cok: 360 }];
        return [{ k: "sure", ad: "Hizalanma süresi", v: sure == null ? "–" : sure, b: "sn", h: 2, en: 0, cok: 2.5 }, { k: "donus", ad: "Gövde toplam döndü", v: don, b: "°", h: 0, en: 0, cok: 100 }]; },
      get parca() { return { robot: r[tur], istasyon: ist }; } };
  });

  /* m11l04: swerve modülü. 1 birim = 5 cm, teker çapı 10 cm. Oranlar örnektir. */
  FRC.scene("modul", function (c) {
    var yon = 0, yG = 0, tur = 0, ac = 0, acG = 0, st = new T.Group(), plaka = new T.Group(), sm = Q.motor(0.55, 1.75, { fins: 30 }), ym = Q.motor(0.55, 1.75, { fins: 30 }), ust = new T.Group(), donen = new T.Group(), w = M.wheel(1, 0.7, ACIK), i;
    function yatik(o) { return ko(o, 0, 0, 0, -PI / 2, 0, 0); }
    function koni(n, r0, r1, h, m) { var g = G(Q.lathe([[0.08, 0], [r0 - 0.06, 0], [r1 - 0.06, h], [0.08, h]], m, n * 2)), a = Math.atan2(r0 - r1, h), b = new T.BoxGeometry(0.12, Math.hypot(h, r0 - r1), 2 * PI * r1 / n * 0.46); for (var j = 0; j < n; j++) { var q = G(ko(E.mesh(b, m), (r0 + r1) / 2 - 0.05, h / 2, 0, 0, 0, a)); q.rotation.y = j / n * 2 * PI; g.add(q); } return g; }
    st.add(masa(5.4, 5.4), ko(Q.box(2.6, 0.05, 2.6, Q.plastic("#4b494c"), 0.01), 0, MY, 0)); Q.corners(1.75, 1.75, MY).forEach(function (p) { st.add(ko(profil(0.26, 3.1, 0.26), p[0], p[1], p[2])); }); Q.bake(st); var Y0 = MY + 0.05, YP = 3.34;
    var s = Q.hole(Q.rr(3.9, 3.9, 0.3), 0, 0, 0.3); [[-1.1, -1.1], [1.1, -1.1]].forEach(function (p) { Q.hole(s, p[0], p[1], 0.24); }); Q.hole(s, -1.1, 0.85, 0.36); Q.hole(s, 1.1, 0.85, 0.36); plaka.add(ko(Q.plate(s, 0.16, Q.alu("#8d8482"), 0.015), 0, 0.08, 0, PI / 2), Q.bolts("cap", 0.1, Q.corners(1.75, 1.75, 0.16), "y"), ko(Q.bearing(0.32, 0.2), 0, 0.17, 0), ko(Q.lathe([[0.9, -0.24], [1.3, -0.24], [1.34, -0.2], [1.34, 0], [0.9, 0]], Q.alu(KOYU), 56), 0, 0, 0)); Q.bake(plaka);
    function md(m, x) { m.rotation.x = PI / 2; var g = G(m); g.position.set(x, 0, 0); return g; } var S = md(sm, -1.1), YN = md(ym, 1.1); S.position.z = YN.position.z = -1.1;
    /* sürüş yolu: pinyon, büyük dişli, dikey mil, konik */
    var pin = G(yatik(K.gear({ teeth: 14, pr: 0.33, th: 0.22, bore: 0.1, mat: Q.plastic(SARI), mark: false }))), buy = new T.Group(), Rb = Math.hypot(1.1, 1.1) - 0.33; buy.add(yatik(K.gear({ teeth: Math.round(14 * Rb / 0.33), pr: Rb, th: 0.2, bore: 0.12, lighten: 6, mat: Q.alu(ACIK), mark: false })), ko(Q.rod(0.12, 1.75, Q.steel("#8d8482"), "y"), 0, -0.75, 0)); Q.bake(buy); var kon1 = koni(15, 0.3, 0.42, 0.24, Q.steel(SARI)); Q.bake(kon1); ust.add(pin, buy, kon1); pin.position.set(-1.1, 0, -1.1); pin.children[0].castShadow = false; ko(kon1, 0, -1.86, 0);
    /* yön yolu: pinyon ve azimut dişlisi */
    var yp = G(yatik(K.gear({ teeth: 12, pr: 0.3, th: 0.24, bore: 0.1, mat: Q.plastic(MAVI), mark: false }))), Ra = Math.hypot(1.1, 1.1) - 0.3, az = yatik(K.gear({ teeth: Math.round(12 * Ra / 0.3), pr: Ra, th: 0.22, bore: 0.86, mat: Q.alu(ACIK), mark: false }));
    var ck = new T.Group(); ck.add(az); [1, -1].forEach(function (k) { var h = new T.Shape(); h.moveTo(-0.34, -0.1); h.lineTo(-0.8, 1.7); h.lineTo(0.8, 1.7); h.lineTo(0.34, -0.1); h.absarc(0, -0.1, 0.34, 0, -PI, true); Q.hole(h, 0, 0, 0.16); Q.hole(h, 0, 0.95, 0.24); ck.add(ko(Q.plate(h, 0.12, Q.alu(k > 0 ? "#a5a2a6" : "#8d8482")), 0, -1.75, k * 0.66), ko(Q.bearing(0.2, 0.1), 0, -1.75, k * 0.74, k * PI / 2), Q.bolts("cap", 0.06, [[0.55, -0.35, k * 0.73], [-0.55, -0.35, k * 0.73]], k > 0 ? "z" : "-z")); }); Q.bake(ck);
    var tk = new T.Group(), kon2 = koni(45, 0.78, 0.62, 0.18, Q.steel("#a5a2a6")); w.rotation.y = PI / 2; Q.bake(kon2); kon2.rotation.x = PI / 2; var tw = G(w, Q.bake(G(kon2)), Q.bake(G(Q.hex(0.12, 1.6)))); tw.children[1].position.z = 0.36; tk.add(tw); donen.add(ck, tk);
    /* mutlak açı ölçer */
    var enk = Q.bake(G(ko(Q.box(0.6, 0.16, 0.6, Q.plastic(YESIL), 0.03), 0, 0.42, 0), ko(Q.box(0.16, 0.42, 0.7, Q.alu("#8d8482"), 0.01), 0, 0.02 - 0.02, -0.0).translateX(0.62), ko(Q.box(0.8, 0.05, 0.3, Q.alu("#8d8482"), 0.01), 0.3, 0.58, 0), Q.cable([[0.2, 0.5, 0.25], [0.7, 0.6, 0.6], [1.3, 0.3, 0.9], [1.6, 0.05, 1.2]], 0.035, KARA)));
    c.root.add(st, plaka, S, YN, ust, yp, donen, enk);
    function yaz() { var e = K.ease.io(acG); plaka.position.y = YP + e * 1.6; S.position.y = YN.position.y = YP + 0.16 + 0.95 + e * 3.7; enk.position.y = YP + 0.36 + e * 3.3; ust.position.y = YP + 0.36 + e * 2.7; yp.position.set(1.1, YP - 0.36 + e * 0.8, -1.1); donen.position.y = YP - 0.36; ck.position.y = 0; tk.position.y = Y0 + 1 - (YP - 0.36); tk.position.z = 0; var f = yG * PI / 180; donen.rotation.y = f; yp.rotation.y = -f * Ra / 0.3; tw.rotation.z = -tur * 2 * PI; var b = tur * 2 * PI * 3; buy.rotation.y = b; kon1.rotation.y = b; pin.rotation.y = -b * Rb / 0.33; }
    function set(id, v) { if (id === "yon") yon = v; else if (id === "tur") tur = v; else if (id === "acik") ac = v; yaz(); }
    var B = baslat({ modul: { yon: 0, tur: 0, acik: 0 } }, set);
    return { states: { modul: { cam: [4.6, 4.8, 8.4], look: [0, 2.7, 0] } }, enter: function () { B.gir("modul"); yG = yon; yaz(); }, exit: B.cik, set: function (id, v) { set(id, v); if (id === "acik") sigdir(); },
      update: function (t, dt) { yG = K.damp(yG, yon, 8, dt); acG = K.damp(acG, ac, 5, dt); yaz(); },
      olc: function () { return [{ k: "yon", ad: "Tekerin yönü", v: yon, b: "°", h: 0, en: 0, cok: 360 }, { k: "yol", ad: "Gittiği yol", v: Math.abs(tur) * 31.4, b: "cm", h: 0, en: 0, cok: 160 }, { k: "tur", ad: "Teker", v: Math.abs(tur), b: "tur", h: 1, en: 0, cok: 5 }]; },
      parca: { surus: S, yonmotoru: YN, azimut: ck, konik: kon1, teker: tw, enkoder: enk, plaka: plaka }, tutamak: [{ o: tw, id: "tur", eksen: "y", adim: -0.006, min: -5, max: 5, oku: function () { return tur; } }, { o: ck, id: "yon", eksen: "x", adim: 0.6, min: 0, max: 360, kat: 5, oku: function () { return yon; } }, { o: YN, id: "yon", eksen: "x", adim: 0.6, min: 0, max: 360, kat: 5, oku: function () { return yon; } }] };
  });

  /* m07l01: yük yolu. 1 birim = 10 cm; esneme 3 kat büyütülür. */
  FRC.scene("yuk", function (c) {
    var bagli = "profil", F = 100, cap = 0, yol = 0, Y = 0.56, st = {}, P = {}, eg = 0, dg, i, SIRA, ip2 = ip(0.03);
    P.teker = new T.Group(); Q.corners(2.1, 1.35, 0.5).forEach(function (p) { var w = M.wheel(0.5, 0.26, ACIK); w.rotation.y = PI / 2; w.position.set(p[0], p[1], p[2] + (p[2] > 0 ? 0.12 : -0.12)); P.teker.add(w); }); Q.bake(P.teker);
    P.sasi = Q.bake(G(ko(profil(5.4, 0.5, 0.25), 0, Y, 1.05), ko(profil(5.4, 0.5, 0.25), 0, Y, -1.05), ko(profil(0.25, 0.5, 1.85), 2.5, Y, 0), ko(profil(0.25, 0.5, 1.85), -2.5, Y, 0), ko(profil(0.5, 0.5, 1.85), -0.8, Y, 0), Q.hex(0.09, 0.1)));
    P.direk = Q.bake(G(ko(profil(0.5, 3.7, 0.5, 0, 0.22), -0.8, Y + 0.5, 0))); P.kosebent = Q.bake(G(ko(Q.gusset(0.95, 0.42, "#f5f4f4"), -0.8, Y + 0.38, 0.27), ko(Q.gusset(0.95, 0.42, "#f5f4f4"), -0.8, Y + 0.38, -0.27, 0, PI, 0), ko(Q.gusset(0.95, 0.42, "#f5f4f4"), -0.8, Y + 0.38, 0.3, 0, PI, 0)));
    P.kapak = Q.bake(G(ko(Q.box(0.05, 2.3, 1.7, Q.plastic("#3f78bd"), 0.01), 0, 0, 0), Q.bolts("btn", 0.06, [[0.025, 0.2, 0.7], [0.025, 1.15, 0.7], [0.025, 2.1, 0.7], [0.025, 0.2, -0.7], [0.025, 1.15, -0.7], [0.025, 2.1, -0.7]], "x"))); var kd = Q.bake(G([0.7, -0.7].reduce(function (g, z) { g.add(ko(profil(0.12, 2.6, 0.12), -0.1, -0.2, z), ko(profil(0.5, 0.12, 0.12), -0.3, 0.1, z), ko(profil(0.5, 0.12, 0.12), -0.3, 2, z)); return g; }, G())));
    var sh = new T.Shape(); sh.moveTo(0, -0.75); sh.lineTo(0, 0.4); sh.lineTo(1.75, 0.4); sh.lineTo(1.75, 0.1); sh.closePath(); Q.hole(sh, 0.42, 0, 0.2); Q.hole(sh, 0.95, 0.16, 0.13); Q.hole(sh, 1.55, 0.25, 0.06); P.braket = Q.bake(G(ko(Q.plate(sh, 0.09, Q.alu(ACIK)), 0, 0, 0.2), ko(Q.plate(sh, 0.09, Q.alu(ACIK)), 0, 0, -0.2), ko(Q.box(0.09, 1.3, 0.62, Q.alu(ACIK), 0.01), 0.045, -0.8, 0), Q.bolts("hex", 0.075, [[0.09, 0.32, 0.24], [0.09, 0.32, -0.24], [0.09, -0.65, 0.24], [0.09, -0.65, -0.24]], "x"), ko(Q.rod(0.05, 0.6, Q.steel(), "z"), 1.55, 0.25, 0)));
    P.yuk = agirlik(6, 0.5); P.capraz = Q.bake(G(ko(profil(3, 0.28, 0.25), 0, -0.14, 0))); var cp = G(P.capraz); cp.position.set(-1.72, 2.3, 0); cp.rotation.z = 1.02; P.capraz.scale.x = 0.98;
    var hal = M.island(7.4, 4.4); c.root.add(hal, ip2); for (i in P) if (i !== "capraz") c.root.add(P[i]); c.root.add(kd, cp);
    function k() { return bagli === "kapak" ? 8 : cap ? 200 : 60; } function sira() { return bagli === "kapak" ? ["yuk", "braket", "kapak", "direk", "kosebent", "sasi", "teker"] : ["yuk", "braket", "direk", "kosebent", "sasi", "teker"]; } var AD = { yuk: "yük", braket: "braket", kapak: "ince kapak", direk: "direk", kosebent: "köşebent", sasi: "şasi", teker: "teker" };
    function no() { return yol <= 0 ? -1 : Math.min(sira().length - 1, Math.floor(yol * sira().length - 1e-9)); }
    function yaz() { var e = bagli === "kapak", d = eg * 3 / 100, x = e ? -0.12 : -0.55, y = 3.75, a = d / 1.75; P.braket.position.set(x + (e ? 0.02 : 0), y, 0); P.braket.rotation.z = -a; if (e) { P.braket.position.x = -0.1 + Math.sin(a * 0.8) * 1.3; P.braket.position.y = 2.35 + Math.cos(a * 0.8) * 1.4; } x = P.braket.position.x; y = P.braket.position.y; var hx = x + Math.cos(-a) * 1.55 + Math.sin(a) * 0.25, hy = y - Math.sin(a) * 1.55 + Math.cos(a) * 0.25; P.yuk.position.set(hx, hy - 0.42, 0); ip2.ko([hx, hy, 0], [hx, hy - 0.4, 0]); P.kapak.visible = kd.visible = e; P.kapak.position.set(-0.17, 2.35, 0); P.kapak.rotation.z = -a * 0.8; kd.position.set(-0.17, 2.35, 0); cp.visible = !!cap; P.yuk.koy(Math.max(1, Math.round(F / 50)));
      var s = sira(), n = no(); for (var q in P) { var on = s.indexOf(q) >= 0 && s.indexOf(q) <= n; P[q].traverse(function (o) { if (o.isMesh && o.material.emissive) { if (!o.userData.par) { o.userData.par = 1; o.material = o.material.clone(); } if (!o.userData.rk) o.userData.rk = o.material.color.clone(); if (on) o.material.color.copy(E.col(s.indexOf(q) === n ? "#fbbf24" : "#e3c98c")); else o.material.color.copy(o.userData.rk); } }); } }
    function set(id, v) { if (id === "bagli") bagli = v; else if (id === "kuvvet") F = v; else if (id === "capraz") cap = +v; else if (id === "yol") yol = v; yaz(); }
    var B = baslat({ yuk: { bagli: "profil", kuvvet: 100, capraz: 0, yol: 0 } }, set);
    return { states: { yuk: { cam: [3.6, 4.2, 9.6], look: [0, 2, 0] } }, enter: function () { B.gir("yuk"); }, exit: B.cik, set: set, update: function (t, dt) { var h = F / k(); if (Math.abs(h - eg) > 1e-3) { eg = K.damp(eg, h, 7, dt); yaz(); } },
      olc: function () { var n = no(); return [{ k: "esneme", ad: "Ucun çökmesi", v: F / k(), b: "mm", h: 1, en: 0, cok: 38 }, { k: "yer", ad: "Yük şimdi", v: n < 0 ? "–" : AD[sira()[n]] }]; },
      get parca() { var p = {}; ["yuk", "braket", "direk", "kosebent", "sasi", "teker"].forEach(function (q) { p[q] = P[q]; }); if (bagli === "kapak") p.kapak = P.kapak; if (cap) p.capraz = P.capraz; return p; }, tutamak: [{ o: P.yuk, id: "kuvvet", eksen: "y", adim: -1.5, min: 0, max: 300, kat: 10, oku: function () { return F; } }] };
  });

  /* m07l03: dörtgen çerçeve. 1 birim = 20 cm; kenar 60 cm. Yana sertlikler örnek: 0,5 / 12 / 120 N/mm. */
  FRC.scene("cerceve", function (c) {
    var des = "yok", F = 0, g = 0, S = 3, Y = 0.95, RJ = { yok: 0.5, kosebent: 12, capraz: 120 }, KU = { yok: 1080, kosebent: 1240, capraz: 1460 }, w = 0.28, sol = Q.bake(G(ko(profil(w, S - 0.3, w), 0, 0.15, 0))), sag = Q.bake(G(ko(profil(w, S - 0.3, w), 0, 0.15, 0))), ust = Q.bake(G(ko(profil(S + 0.3, w, w), 0, -w / 2, 0))), alt = Q.bake(G(ko(profil(S + 0.3, w, w), 0, -w / 2, 0))), kose = [], cz = Q.bake(G(ko(profil(3.9, 0.24, 0.12, "#5190d6"), 0, -0.12, 0), Q.bolts("hex", 0.08, [[1.86, 0, 0.06], [-1.86, 0, 0.06]], "z"))), ok = K.arrow([0, 0, 0], [1, 0, 0], K_AK, { r: 0.07 }), i;
    var st = Q.bake(G(ko(masa(6.6, 2.4), 0.2), ko(profil(0.4, Y - w / 2 - MY, 1), -1.2, MY, 0), ko(profil(0.4, Y - w / 2 - MY, 1), 1.2, MY, 0), ko(direk(3.95, 0.24, 0.2), 3, MY, -0.5))), cet = [ko(Q.box(2.6, 0.3, 0.04, Q.plastic("#f5f4f4"), 0.005), 0, -0.15, 0)]; for (i = 0; i <= 24; i++) cet.push(ko(E.mesh(new T.BoxGeometry(0.014, i % 4 ? 0.09 : 0.18, 0.01), Q.black()), -1.2 + i * 0.1, 0.13 - (i % 4 ? 0.045 : 0.09), 0.025)); cet = Q.bake(G.apply(0, cet)); cet.position.set(S / 2 + 1.2, Y + S + 0.42, -0.32); var ib = Q.bake(G(ko(Q.box(0.05, 0.5, 0.03, Q.plastic(SARI), 0.004), 0, 0, 0)));
    function pul(x, y) { var p = Q.bake(G(ko(Q.plate(Q.rr(0.5, 0.5, 0.12), 0.05, Q.alu("#8d8482")), 0, 0, 0.17), Q.bolts("hex", 0.09, [[0, 0, 0.2]], "z"))); p.position.set(x, y, 0); return p; } var jp = [pul(-S / 2, Y), pul(S / 2, Y), pul(0, 0), pul(0, 0)]; for (i = 0; i < 4; i++) { var q = Q.bake(G(Q.gusset(0.85, 0.36, "#9fc5ad"))); kose.push(q); c.root.add(q); }
    c.root.add(st, sol, sag, ust, alt, cz, ok, cet, ib); jp.forEach(function (p) { c.root.add(p); }); alt.position.set(0, Y, 0);
    function mm(f) { return Math.min(350, f / RJ[des]); }
    function yaz() { var d = g / 200, a = Math.asin(sinir(d / S, -0.95, 0.95)), dx = Math.sin(a) * S, dy = Math.cos(a) * S; sol.position.set(-S / 2, Y, 0); sag.position.set(S / 2, Y, 0); sol.rotation.z = sag.rotation.z = -a; ust.position.set(dx, Y + dy, 0); jp[2].position.set(-S / 2 + dx, Y + dy, 0); jp[3].position.set(S / 2 + dx, Y + dy, 0); [[-S / 2, Y, 0, 0], [S / 2, Y, 0, PI], [-S / 2 + dx, Y + dy, PI, 0], [S / 2 + dx, Y + dy, PI, PI]].forEach(function (p, j) { kose[j].position.set(p[0], p[1], (p[2] ? 1 : 1) * 0.21); kose[j].rotation.set(p[2], p[3], 0); kose[j].visible = des === "kosebent"; });
      cz.visible = des === "capraz"; cz.position.set(dx / 2, Y + dy / 2, 0.26); cz.rotation.z = Math.atan2(dy, S + dx); ib.position.set(S / 2 + dx, Y + dy + 0.12, -0.26); ok.set([-S / 2 + dx - 0.3 - F / 200, Y + dy, 0], [-S / 2 + dx - 0.3, Y + dy, 0]); }
    function set(id, v) { if (id === "destek") des = v; else if (id === "kuvvet") F = v; yaz(); }
    var B = baslat({ cerceve: { destek: "yok", kuvvet: 0 } }, set);
    return { states: { cerceve: { cam: [2, 3.6, 10], look: [0.3, 2.4, 0] } }, enter: function () { B.gir("cerceve"); }, exit: B.cik, set: set, update: function (t, dt) { g = K.damp(g, mm(F), 7, dt); yaz(); },
      olc: function () { return [{ k: "kayma", ad: "Üst kenar kaydı", v: mm(F), b: "mm", h: 1, en: 0, cok: 350 }, { k: "kutle", ad: "Çerçevenin kütlesi", v: KU[des], b: "g", h: 0, en: 1000, cok: 1500 }]; },
      get parca() { var p = { ust: ust, yan: sol, alt: alt, mafsal: jp[2] }; if (des === "capraz") p.capraz = cz; if (des === "kosebent") p.kosebent = kose[2]; return p; }, tutamak: [{ o: ust, id: "kuvvet", eksen: "x", adim: 1, min: 0, max: 300, kat: 5, oku: function () { return F; } }, { o: jp[2], id: "kuvvet", eksen: "x", adim: 1, min: 0, max: 300, kat: 5, oku: function () { return F; } }] };
  });

  /* m07l04: cıvatalı bağlantının kesiti. M6: ön yük = tork / (0,2 x 6 mm), sürtünme 0,2. 1 birim = 4 mm. */
  FRC.scene("civata", function (c) {
    var sik = 0, cek = 0, kay = 0, don = 0, dg = 0, R = 0.75, H = 1.15, Y = 2.5, RH = R + 0.16;
    function yari(x0, x1, y, m) { var s = new T.Shape(); s.moveTo(x0, 0); s.lineTo(-RH, 0); s.absarc(0, 0, RH, PI, 0, true); s.lineTo(x1, 0); s.lineTo(x1, 2); s.lineTo(x0, 2); s.closePath(); var o = Q.plate(s, H, m, 0.012, 24); return ko(o, 0, y + H / 2, 0, -PI / 2, 0, 0); }
    var ustP = Q.bake(G(yari(-2, 4.2, Y, Q.alu(ACIK)), ko(E.mesh(new T.TorusGeometry(0.28, 0.08, 10, 28), Q.steel()), 4.4, Y + H / 2, -1))), altP = Q.bake(G(yari(-4.2, 2, Y - H, Q.alu("#5f88b5")))), st = Q.bake(G(masa(10.4, 4), ko(Q.box(1.2, Y - H - MY - 0.02, 2, Q.alu(KOYU), 0.03), -3.5, MY, -1), ko(Q.box(1.2, 0.3, 2, Q.alu(KOYU), 0.03), -3.5, Y, -1), Q.bolts("cap", 0.2, [[-3.5, Y + 0.3, -0.5], [-3.5, Y + 0.3, -1.5]], "y")));
    var pr = [[0, 0], [R * 0.9, 0]], i; for (i = 0; i < 17; i++) pr.push([R * 0.86, 0.06 + i * 0.13], [R, 0.125 + i * 0.13]); pr.push([R, 2.4], [R, 4.05]); var civ = new T.Group(); civ.add(ko(Q.lathe(pr, Q.steel("#8d8482"), 36), 0, Y - H - 1.45, 0), ko(Q.lathe([[0, 0], [1.3, 0], [1.3, 0.68], [1.12, 0.84], [0, 0.84]], Q.steel("#8d8482"), 6), 0, Y + H + 0.14, 0), ko(Q.box(0.5, 0.02, 0.1, Q.plastic(SARI), 0), 0.75, Y + H + 0.985, 0)); Q.bake(civ);
    var pul = Q.bake(G(ko(Q.lathe([[R + 0.05, 0], [1.6, 0], [1.6, 0.13], [R + 0.05, 0.13]], Q.steel("#d8d2d0"), 44), 0, Y + H, 0), ko(Q.lathe([[R + 0.05, 0], [1.6, 0], [1.6, 0.13], [R + 0.05, 0.13]], Q.steel("#d8d2d0"), 44), 0, Y - H - 0.13, 0))), som = Q.bake(G(Q.lathe([[R, 0], [1.3, 0], [1.3, 0.72], [1.15, 0.85], [R, 0.85]], Q.steel("#a5a2a6"), 6))); som.position.y = Y - H - 0.98;
    var an = new T.Group(); (function () { var s = new T.Shape(); s.moveTo(-0.35, 1.15); s.lineTo(-1.45, 1.75); s.quadraticCurveTo(-2.1, 1, -1.9, 0); s.quadraticCurveTo(-2.1, -1, -1.45, -1.75); s.lineTo(-0.35, -1.15); s.lineTo(-0.35, -1.14); s.lineTo(1.3, -1.14); s.lineTo(1.3, -1.6); s.lineTo(1.3, -1.6); s.closePath(); var g = new T.Shape(); g.absarc(0, 0, 2, 0.62, 2 * PI - 0.62, false); g.lineTo(1.35, -1.14); g.lineTo(-0.7, -1.14); g.lineTo(-1.3, 0); g.lineTo(-0.7, 1.14); g.lineTo(1.35, 1.14); g.closePath(); an.add(ko(Q.plate(g, 0.42, Q.steel("#c9c2c0"), 0.05, 24), 0, 0, 0, -PI / 2, 0, 0), ko(Q.box(4.2, 0.34, 0.85, Q.steel("#c9c2c0"), 0.08), -3.7, -0.17, 0), ko(Q.box(1.9, 0.44, 0.95, Q.rubber(KARA), 0.1), -5, -0.22, 0)); })(); Q.bake(an); an.position.y = Y + H + 0.56;
    var ok = K.arrow([0, 0, 0], [1, 0, 0], K_AK, { r: 0.1 }), sk = [0, 1, 2, 3].map(function () { return K.arrow([0, 0, 0], [0, 1, 0], C_SARI, { r: 0.08 }); }); c.root.add(st, ustP, altP, civ, pul, som, an, ok); sk.forEach(function (o) { c.root.add(o); });
    function N() { return sik / 0.2 / 0.006; } function tut() { return 0.2 * N(); } function kaydi() { return cek > tut() + 1e-6; }
    function yaz() { ustP.position.x = kay; civ.rotation.y = -dg; an.rotation.y = -dg * 0.18 + 0.75; var l = N() / 10000 * 1.3; sk.forEach(function (o, j) { var x = (j % 2 ? 1 : -1) * 1.95, u = j < 2; if (l < 0.03) { o.visible = false; return; } if (u) o.set([x, Y + H + 0.1 + l + 0.25, 0.1], [x, Y + H + 0.06, 0.1]); else o.set([x, Y - H - 0.1 - l - 0.25, 0.1], [x, Y - H - 0.06, 0.1]); }); ok.set([4.75 + kay, Y + H / 2, -1], [4.75 + kay + cek / 3000 * 1.8, Y + H / 2, -1]); }
    function set(id, v) { if (id === "sik") sik = v; else if (id === "cek") cek = v; yaz(); }
    var B = baslat({ civata: { sik: 0, cek: 0 } }, set);
    return { states: { civata: { cam: [1.6, 4.6, 10], look: [0, 2.3, 0] } }, enter: function () { B.gir("civata"); }, exit: B.cik, set: set, update: function (t, dt) { kay = K.damp(kay, kaydi() ? 0.16 : 0, 10, dt); dg = K.damp(dg, sik * 0.55, 8, dt); yaz(); },
      olc: function () { return [{ k: "tutus", ad: "Sürtünmenin tuttuğu", v: tut(), b: "N", h: 0, en: 0, cok: 2000 }, { k: "onyuk", ad: "Sıkma kuvveti", v: N(), b: "N", h: 0, en: 0, cok: 10000 }, { k: "tasiyan", ad: "Yükü taşıyan", v: !cek ? "yük yok" : kaydi() ? "cıvata gövdesi" : "sürtünme" }]; },
      parca: { civata: civ, somun: som, pul: pul, ustplaka: ustP, altplaka: altP, anahtar: an }, tutamak: [{ o: an, id: "sik", eksen: "x", adim: 0.03, min: 0, max: 12, kat: 0.5, oku: function () { return sik; } }, { o: ustP, id: "cek", eksen: "x", adim: 10, min: 0, max: 3000, kat: 50, oku: function () { return cek; } }] };
  });

  /* m07l05: sütunlu matkapta delik. 1 birim = 1 cm. Kayma değerleri örnektir; uç ekseni x = z = 0. */
  FRC.scene("delme", function (c) {
    var tut = "bos", iz = 1, s = -1, D = "tut", UST = 1.5, KX = 1.2, H = 0.5, don = 0, i;
    function plaka(x) { var k = Q.rr(6, 3, 0.3); if (x !== null) Q.hole(k, KX + x, 0, 0.3); var o = Q.plate(k, H, Q.alu(ACIK), 0.02, 24); return ko(G(ko(o, 0, 0, 0, -PI / 2, 0, 0)), -KX, UST - H / 2, 0); }
    var pl = [plaka(null), plaka(0.02), plaka(0.3)], is = G(pl[0], pl[1], pl[2]), cz = Q.plastic("#a92e26"), cizgi = G(), nokta = ko(E.mesh(new T.CircleGeometry(0.09, 20), Q.black()), 0, UST + 0.012, 0, -PI / 2, 0, 0);
    [[0.95, 0], [-0.95, 0], [0, 0.95], [0, -0.95]].forEach(function (a) { var o = ko(Q.box(a[0] ? 0.9 : 0.045, 0.012, a[0] ? 0.045 : 0.9, cz, 0), a[0], UST + 0.002, a[1]); o.castShadow = false; cizgi.add(o); });
    var capak = new T.Group(); for (i = 0; i < 34; i++) { var a = i / 34 * 2 * PI, h = 0.05 + 0.05 * Math.abs(Math.sin(i * 2.7)); capak.add(ko(E.mesh(new T.ConeGeometry(0.06, h, 5), Q.steel("#57504f")), Math.cos(a) * 0.34, UST + h / 2 - 0.01, Math.sin(a) * 0.34, Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45)); } Q.bake(capak);
    is.add(cizgi, nokta, capak);
    var men = Q.bake(G(ko(Q.box(7.4, 0.3, 6.4, Q.steel("#5f88b5"), 0.06), 0, 0.3, 0), ko(Q.box(6.4, 1.1, 1.1, Q.steel("#5f88b5"), 0.08), 0, 0.6, -2.05), ko(Q.box(6.4, 1.1, 1.1, Q.steel("#5f88b5"), 0.08), 0, 0.6, 2.05), ko(Q.box(5.6, 0.4, 0.3, Q.steel("#8d8482"), 0.02), 0, 0.6, -1.2), ko(Q.box(5.6, 0.4, 0.3, Q.steel("#8d8482"), 0.02), 0, 0.6, 1.2), ko(Q.rod(0.2, 2.2, Q.steel(), "z"), 0, 1, 3.6), ko(Q.rod(0.1, 2.6, Q.steel(), "x"), 0, 1, 4.6), Q.bolts("cap", 0.2, [[3.1, 0.62, 2.7], [-3.1, 0.62, 2.7]], "y"))); men.position.x = -KX;
    var alt = ko(Q.box(5, 0.72, 1.7, Q.plastic("#b98a5a"), 0.03), -KX, 0.28, 0);
    var tez = Q.bake(G(ko(Q.box(13, 0.28, 11, Q.alu(KOYU), 0.08), 0, 0, 0), ko(Q.rod(0.75, 12.4, Q.steel("#c9c2c0"), "y"), 0, 6.2, -5), ko(Q.box(3.2, 2.6, 6.6, Q.plastic("#4f7d68"), 0.3), 0, 8.9, -2.3), ko(Q.box(2.2, 0.5, 2.2, Q.plastic(KARA), 0.1), 0, 8.5, 0), ko(Q.rod(0.13, 2.6, Q.steel(), "x"), 2.4, 9.9, -1), ko(E.mesh(new T.SphereGeometry(0.3, 20, 14), Q.plastic("#a92e26")), 3.7, 9.9, -1)));
    var kisa = ko(Q.box(9.4, 0.28, 8, Q.alu(KOYU), 0.08), -KX, 0, 0.6), mil = ko(Q.rod(0.42, 3.4, Q.steel("#a5a2a6"), "y"), 0, 5, 0);
    var koru = ko(seffaf(2.1, 2.5, 2.1), 0, 7.2, 0); /* saydam koruyucu */
    var uc = new T.Group(), don2 = new T.Group(); uc.add(mil, don2);
    don2.add(ko(Q.lathe([[0.32, 0], [0.62, 0.35], [0.7, 0.6], [0.7, 1.25], [0, 1.25]], Q.steel(KOYU), 28), 0, 2.6, 0), ko(Q.lathe([[0, 0], [0.22, 0.14], [0.22, 2.8], [0, 2.8]], Q.steel("#8d8482"), 24), 0, 0, 0));
    [0, PI].forEach(function (f) { var n = [], j; for (j = 0; j <= 48; j++) { var w = j / 48 * 2.6 * 2 * PI + f; n.push(new T.Vector3(Math.cos(w) * 0.21, 0.12 + j / 48 * 2.1, Math.sin(w) * 0.21)); } don2.add(E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(n), 96, 0.07, 6), Q.steel("#e6e2e0"))); }); Q.bake(don2);
    c.root.add(tez, koru, kisa, men, alt, is, uc);
    function bitti() { return s >= 2.4; } function delik() { return tut === "mengene" && s >= 0.7; }
    function yaz() { var b = s < 0 ? 0 : s, y = b < 0.7 ? 1 - b / 0.7 : tut === "bos" ? sinir((b - 1.9) / 0.5, 0, 1) : b < 1.6 ? -(b - 0.7) / 0.9 : sinir((b - 1.6) / 0.8, 0, 1) * 2 - 1; if (s < 0) y = 1;
      uc.position.y = UST + (y > 0 ? y * 1.9 : tut === "bos" ? 0 : y * 0.75); var k = !iz && tut === "mengene" && s >= 0.5 && s < 2.2 ? sinir((s - 0.5) / 0.2, 0, 1) * sinir((2.2 - s) / 0.3, 0, 1) : 0; uc.rotation.z = k * 0.07; uc.position.x = k * 0.3;
      is.rotation.y = tut === "bos" && s > 0.7 ? -(1 - Math.pow(1 - sinir((s - 0.7) / 1.7, 0, 1), 2)) * 7.1 : 0;
      pl[0].visible = !delik(); pl[1].visible = delik() && !!iz; pl[2].visible = delik() && !iz; nokta.visible = !!iz && !delik(); capak.visible = tut === "mengene" && bitti(); capak.position.x = iz ? 0.02 : 0.3; men.visible = tut === "mengene"; alt.visible = !men.visible; tez.visible = koru.visible = mil.visible = D === "tut"; kisa.visible = !tez.visible; }
    function set(id, v) { if (id === "tut") { tut = v; s = -1; } else if (id === "iz") { iz = +v; s = -1; } else if (id === "basla") s = v ? 0 : -1; else if (id === "delik") s = v ? 3 : -1; yaz(); }
    var ILK = { tut: "bos", iz: 1, basla: 0 }, B = baslat({ tut: ILK, iz: { tut: "mengene", iz: 0, basla: 0 }, yakin: { tut: "mengene", iz: 1, delik: 1 } }, set);
    return { states: { tut: { cam: [5, 8.5, 13], look: [0, 3.6, 0] }, iz: { cam: [3, 8, 11], look: [-0.8, 2, 0] }, yakin: { cam: [2.4, 9, 8], look: [-0.8, 1.8, 0] } }, enter: function (d) { D = d; B.gir(d); }, exit: B.cik, set: set,
      update: function (t, dt) { if (s < 0 || s >= 3) return; s = Math.min(3, s + Math.min(dt, 0.1)); don -= Math.min(dt, 0.1) * 22 * (bitti() ? 0 : 1); don2.rotation.y = don; yaz(); },
      olc: function () { var l = [{ k: "durum", ad: "Sonuç", v: s < 0 ? "bekliyor" : !bitti() ? "deliniyor" : tut === "bos" ? "parça döndü" : "delindi" }]; if (D === "iz") l.unshift({ k: "kayma", ad: "Çizgiden kayma", v: bitti() ? (iz ? 0.2 : 3) : "…", b: bitti() ? "mm" : "", h: 1, en: 0, cok: 4 }); return l; },
      parca: { capak: capak, mengene: men, parca: pl[1], uc: uc }, tutamak: [] };
  });

  /* m08l01, m08l02: toplayıcı. 1 birim = 5 cm; top 15 cm, merdane 5 cm. */
  FRC.scene("toplayici", function (c) {
    var D, hizR = 2, dev = 600, ara = 150, faz = 0, t0 = 0, x = 0, bx = 0, a = 0, ba = 0, son = "–", rob = new T.Group(), tp = topu(1.5), tg = G(tp), R = 0.5, kol = new T.Group(), mer = new T.Group(), zem = M.island(21, 6.5), i, top0 = 6.2, ust = new T.Group(), kay = new T.Group();
    var sh = new T.Shape(); sh.moveTo(-7, 0.5); sh.lineTo(-1.1, 0.5); sh.lineTo(-1.1, 1.1); sh.lineTo(-6, 3.4); sh.lineTo(-7, 3.4); sh.closePath(); Q.hole(sh, -6, 1.6, 0.5); Q.hole(sh, -4.6, 1.3, 0.38); Q.hole(sh, -3.4, 1.05, 0.28);
    [1.9, -1.9].forEach(function (z) { rob.add(ko(Q.plate(sh, 0.12, Q.alu(ACIK)), 0, 0, z)); }); rob.add(ko(profil(5.6, 0.5, 0.25), -4, 0.5, 2.1), ko(profil(5.6, 0.5, 0.25), -4, 0.5, -2.1), ko(profil(0.5, 0.5, 4), -6.9, 0.5, 0)); [-2.4, -6].forEach(function (u) { [2.5, -2.5].forEach(function (z) { var w = M.wheel(0.95, 0.42, ACIK); w.rotation.y = PI / 2; w.position.set(u, 0.95, z); rob.add(w); }); }); rob.add(ko(Q.motor(0.45, 1.1, { wires: 0 }), -5.8, 3.9, 0, 0, PI / 2, 0), ko(Q.box(1.4, 0.12, 3.7, Q.alu(KOYU)), -6.2, 3.36, 0)); Q.bake(rob);
    var ram = Q.bake(G(ko(Q.box(5.5, 0.1, 3.6, Q.plastic("#3b3639"), 0.01), 0, 0, 0))); ram.position.set(-3.75, 1.55, 0); ram.rotation.z = -Math.atan2(2.3, 4.9); rob.add(ram);
    [1.75, -1.75].forEach(function (z) { var s = new T.Shape(); s.moveTo(0, -0.32); s.lineTo(-3.1, 0.25); s.absarc(-3.1, 0.6, 0.35, -PI / 2, PI / 2, true); s.lineTo(0, 0.32); s.absarc(0, 0, 0.32, PI / 2, -PI / 2, true); Q.hole(s, 0, 0, 0.13); Q.hole(s, -3.1, 0.6, 0.13); Q.hole(s, -1.5, 0.27, 0.16); kol.add(ko(Q.plate(s, 0.12, Q.alu("#a5a2a6")), 0, 0, z)); }); kol.add(ko(Q.rod(0.08, 4, Q.steel(), "z"), -3.1, 0.6, 0), ko(Q.motor(0.3, 0.8, { wires: 0 }), 0, 0, -2.3)); Q.bake(kol); mer.add(Q.rod(0.12, 3.8, Q.steel(), "z", 6), Q.lathe([[0.1, -1.55], [R, -1.55], [R, 1.55], [0.1, 1.55]], Q.rubber("#2b282a"), 40, "z")); for (i = 0; i < 6; i++) mer.add(ko(Q.box(0.07, 0.05, 3.1, Q.plastic(i ? "#57504f" : SARI), 0), Math.cos(i * PI / 3) * R, Math.sin(i * PI / 3) * R, 0, 0, 0, i * PI / 3)); Q.bake(mer); ust.add(kol, mer); rob.add(ust);
    var ayak = Q.bake(G(ko(direk(3.3, 0.4, 0.4), -3.1, 0, 2.7), ko(direk(3.3, 0.4, 0.4), -3.1, 0, -2.7))); kay.add(ayak); c.root.add(zem, rob, tg, kay);
    var o1 = K.arrow([0, 0, 0], [1, 0, 0], K_AK, { r: 0.08 }), o2 = K.arrow([0, 0, 0], [1, 0, 0], C_SARI, { r: 0.08 }); c.root.add(o1, o2);
    /* m08l02 son adım, m08l05. Yatık halka geniş bir çatalın arasından düz geçer.
       Topun eğimli rampası, dar şasisi ve çıkıntılı merdanesi bu sırada gizlenir. */
    var H, kalinlik = 50.8, temas = (355.6 - kalinlik) / 100;
    function halkaKur() {
      var halka = window.SEZONPARCA.yap(c, "halka"), sasi = G(), destek = G(), silindir = G(), kafa = G(destek, silindir);
      var tabla = M.island(22, 10.6), grup = G(tabla, halka, sasi), geo = halka.children[0].geometry;
      var konum = geo.attributes.position, ilk = konum.array.slice();
      halka.scale.setScalar(2); // kitaplıkta 10 cm, burada 5 cm
      [-1, 1].forEach(function (k) {
        var z = k * 4.07, kulak = k * 3.81, levha = Q.rr(2.45, 0.55, 0.25);
        sasi.add(ko(profil(7, 0.4, 0.3), -4.28, 0.41, z), ko(profil(0.46, 2.65, 0.3), -1.9, 0.81, z));
        [-1.1, -6.85].forEach(function (u) {
          sasi.add(ko(M.wheel(0.61, 0.38, ACIK), u, 0.61, k * 4.45, 0, PI / 2, 0), ko(Q.rod(0.09, 0.35, Q.steel(), "z"), u, 0.61, k * 4.25));
        });
        [-0.95, -0.45, 0, 0.45, 0.95].forEach(function (u) { Q.hole(levha, u, 0, 0.115); });
        destek.add(ko(Q.plate(levha, 0.14, Q.alu(ORTA)), -0.95, 0, kulak),
          ko(Q.rod(0.1, 0.5, Q.steel(), "z"), -1.9, 0, k * 3.96),
          ko(Q.rod(0.16, 0.06, Q.steel(), "z", 6), -1.9, 0, k * 4.24));
      });
      sasi.add(ko(profil(0.33, 0.4, 8.44), -7.96, 0.41, 0));
      destek.add(ko(Q.motor(0.32, 0.78, { wires: 0 }), 0, 0, -4.34));
      /* Renk şeridi yüzeye işlenir. Dönüşte hiçbir çıkıntı 25 mm yarıçapı aşmaz. */
      var lastik = Q.lathe([[0.1, -3.66], [R, -3.66], [R, 3.66], [0.1, 3.66]], Q.rubber("#2b282a"), 128, "z");
      silindir.add(lastik, Q.rod(0.1, 7.86, Q.steel(), "z", 6));
      Q.bake(silindir); Q.bake(destek); Q.bake(sasi);
      silindir.children.forEach(function (o) {
        var p = o.geometry.attributes.position, renk = o.geometry.attributes.color, sari = E.col(SARI);
        for (var j = 0; j < p.count; j++) if (p.getY(j) > 0.49) renk.setXYZ(j, sari.r, sari.g, sari.b);
      });
      sasi.add(kafa); c.root.add(grup);
      function yazHalka(g) {
        sasi.position.x = x; halka.position.set(bx, kalinlik / 100, 0);
        kafa.position.y = g + R; silindir.rotation.z = -a;
        /* Yalnız merdanenin altındaki köpük ezilir. En geniş üçgenin x açıklığı
           0,39 birimden küçük. 0,4 pay ile üçgen yüzleri de silindirin dışında kalır.
           Alt teğet g, silindir alt yayı en az g + dx² (R = 0,5). */
        var h = kalinlik / 50;
        for (var j = 0; j < konum.count; j++) {
          var dx = Math.max(0, Math.abs(bx - x + 2 * ilk[3 * j]) - 0.4);
          var oran = Math.abs(bx - x) >= 4.056 ? 1 : Math.min(1, (g + dx * dx) / h);
          konum.setY(j, (ilk[3 * j + 1] + h / 4) * oran - h / 4);
        }
        konum.needsUpdate = true; geo.computeVertexNormals();
      }
      function birak() {
        c.root.remove(grup);
        grup.traverse(function (o) { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
      }
      return { yaz: yazHalka, birak: birak, kafa: kafa, parca: { merdane: silindir, kol: destek, halka: halka, sasi: sasi } };
    }
    function cik() { if (H) { H.birak(); H = null; faz = 0; } B.cik(); }
    function gir(d) {
      var halka = d === "sikisHalka" || d === "yakalaHalka";
      if (halka && !H) H = halkaKur();
      if (!halka && H) cik();
      rob.visible = zem.visible = tg.visible = !halka;
      D = d; B.gir(d); yaz();
    }
    function sikis() { return D === "sikis" || D === "sikisHalka"; }
    function ezilme() { return H ? Math.round((kalinlik - ara) * 100) / 100 : 150 - ara; }
    function vs() { return PI * 0.05 * dev / 60; } function sonuc() { if (sikis()) { var s = ezilme(); return s < 5 ? "kayar" : s <= 35 ? "geçer" : "sıkışır"; } var k = vs() / hizR; return k < 1 ? "itildi" : k < 1.5 ? "sekti" : "içeri girdi"; }
    function akim() { var s = ezilme(); return s <= 0 ? 4 : s <= 35 ? 4 + 0.8 * s : Math.min(80, 32 + (s - 35) * 4); }
    function yaz() { var g = sikis() || H ? ara / 50 : 2.7, s = Math.max(0, 3 - g);
      if (H) { H.yaz(g); kay.visible = false; }
      else { ust.position.y = g + R; rob.position.x = x; kay.visible = false; mer.rotation.z = a; var rx = bx - x; tg.position.set(bx, 1.5, 0); tg.scale.set(1, 1, 1); tp.rotation.z = ba;
      if (rx < 1.5 && rx > -1.5) { var q = Math.cos(rx / 1.5 * PI / 2), h = 3 - s * q; tg.scale.set(1 + s * q * 0.14, h / 3, 1 + s * q * 0.14); tg.position.y = h / 2; } if (rx < -1.5) tg.position.y = 1.5 + (-1.5 - rx) * 0.47 + 0.1 * Math.min(1, -1.5 - rx);
      }
      var r = D === "yakala" || D === "yakalaHalka"; o1.set([x - 6.6, 5.2, 0], [x - 6.6 + hizR * 0.9, 5.2, 0]); o2.set([x + 0.0, g + 2 * R + 0.7, 1.9], [x + vs() * 0.9 * 0.5 + 0.35, g + 2 * R + 0.7, 1.9]); o1.visible = r; o2.visible = r; }
    function sifir() { faz = 0; t0 = 0; son = "–"; ba = 0; if (H) { x = sikis() ? 0 : -2.4; bx = sikis() ? 4.15 : 2.2; } else if (D === "sikis") { x = 0; bx = 3.2; } else { x = -2.6; bx = 4.6; } }
    function set(id, v) { if (id === "robot") { hizR = v; sifir(); } else if (id === "merdane") { dev = v; sifir(); } else if (id === "aralik") { ara = H ? sinir(+v, 10, 130) : v; sifir(); } else if (id === "basla") { sifir(); if (+v) faz = 1; } yaz(); }
    var B = baslat({ yakala: { robot: 2, merdane: 600, basla: 0 }, sikis: { aralik: 150, basla: 0 },
      sikisHalka: { aralik: 130, basla: 0 }, yakalaHalka: { aralik: 35, robot: 2, merdane: 600, basla: 0 } }, set);
    return { states: { yakala: { cam: [5, 9, 25], look: [0, 1.8, 0] }, sikis: { cam: [5, 7, 25], look: [-1, 1.8, 0] },
        yakalaHalka: { cam: [5, 9, 25], look: [0, 1.8, 0] }, sikisHalka: { cam: [5, 7, 25], look: [-1, 1.8, 0] } },
      enter: gir, exit: cik, set: set,
      update: function (t, dt) { if (!faz) return; t0 += dt; a += dt * 9; var r = sonuc(), u;
        if (!sikis()) { var v = 5, kavra = H ? temas : 1.35; if (faz === 1) { x += v * dt; if (bx - x <= kavra) { faz = 2; t0 = 0; } } else if (faz === 2) { u = Math.exp(-t0 * 1.6); x += v * u * dt; if (r === "içeri girdi") { var w = 6.2 * dt; bx = Math.max(x - (H ? 4.12 : 4.3), bx + v * u * dt - w); ba += w / 1.5; } else if (r === "itildi") { bx = x + kavra; ba -= v * u * dt / 1.5; } else { bx += (v * u + 2.6 * Math.exp(-t0 * 2)) * dt; ba -= 3 * u * dt; } if (t0 > 2.4) { faz = 0; son = r; } } }
        else { var hdf = H ? (r === "geçer" ? -4.12 : temas) : r === "kayar" ? 1.0 : r === "geçer" ? -4.3 : 0.25, y = bx; bx = Math.max(hdf, bx - 3.4 * dt); ba += (y - bx) / 1.5; if (t0 > 2.6) { faz = 0; son = r; } if (r === "sıkışır" && bx <= hdf) a -= dt * 9; }
        yaz(); },
      olc: function (d) {
        if (d === "sikisHalka") return [{ k: "sikisma", ad: "Halkanın ezilmesi", v: Math.max(0, ezilme()), b: "mm", h: 1, en: 0, cok: 50.8 }, { k: "akim", ad: "Motor akımı", v: akim(), b: "A", h: 1, en: 0, cok: 80 }, { k: "sonuc", ad: "Köpük halka", v: son }];
        return d === "sikis" ? [{ k: "sikisma", ad: "Topun ezilmesi", v: Math.max(0, 150 - ara), b: "mm", h: 0, en: 0, cok: 60 }, { k: "akim", ad: "Motor akımı", v: akim(), b: "A", h: 0, en: 0, cok: 80 }, { k: "sonuc", ad: "Top", v: son }] : [{ k: "yuzey", ad: "Merdane yüzeyi", v: vs(), b: "m/s", h: 1, en: 0, cok: 16 }, { k: "kat", ad: "Robot hızının", v: vs() / hizR, b: "katı", h: 1, en: 0, cok: 6 }, { k: "sonuc", ad: H ? "Köpük halka" : "Top", v: son }]; },
      get parca() { return H ? H.parca : { merdane: mer, kol: kol, top: tg, rampa: ram }; },
      get tutamak() { return sikis() ? [{ o: H ? H.kafa : ust, id: "aralik", eksen: "y", adim: 0.3, min: H ? 10 : 90, max: H ? 60 : 160, kat: H ? 5 : 1, oku: function () { return ara; } }] : []; } };
  });

  /* m09l02: iki kademeli asansör. 1 birim = 25 cm. Kademe 3 kg, taşıyıcı 5 kg (örnek). */
  FRC.scene("asansor", function (c) {
    var kal = 0, tur = "kademeli", U = 3, H = 4.6, Y0 = 0.7, sab = new T.Group(), kad = new T.Group(), tas = new T.Group(), ips = [0, 1, 2, 3, 4, 5].map(function () { return ip(0.028); }), tam = new T.Group(), i;
    sab.add(ko(profil(4.4, 0.24, 0.24), 0, 0.3, 1.5), ko(profil(4.4, 0.24, 0.24), 0, 0.3, -1.5), ko(profil(0.24, 0.24, 2.8), -2.1, 0.3, 0), ko(profil(0.24, 0.24, 2.8), 2.1, 0.3, 0), ko(profil(0.24, 0.24, 2.8), 0, 0.3, 0)); [[2.1, 1.6], [2.1, -1.6], [-2.1, 1.6], [-2.1, -1.6]].forEach(function (p) { sab.add(ko(Q.rod(0.2, 0.3, Q.rubber(), "y"), p[0], 0.15, p[1])); });
    function cer(w, h, t, m, r) { var g = new T.Group(); [1, -1].forEach(function (k) { g.add(ko(profil(t, h, t * 1.3, r), 0, 0, k * w / 2)); }); g.add(ko(profil(t, t, w, r), 0, h - t, 0), ko(profil(t, t, w, r), 0, 0, 0)); return g; }
    sab.add(ko(cer(2.3, H, 0.2, 0, "#c9c6c8"), 0, 0.54, 0)); [1, -1].forEach(function (k) { sab.add(ko(Q.gusset(0.7, 0.24), 0.1, 0.5, k * 1.31, k > 0 ? 0 : 0, 0, 0), ko(profil(0.14, 2.95, 0.14), -1.75, 0.5, k * 1.32, 0, 0, -0.62)); }); kad.add(cer(1.86, H, 0.17, 0, "#f5f4f4")); Q.bake(sab); Q.bake(kad);
    tas.add(ko(Q.plate(Q.hole(Q.rr(1.5, 1.1, 0.12), 0, 0, 0.3), 0.08, Q.alu(KOYU)), 0.24, 0.55, 0, 0, PI / 2, 0)); [1, -1].forEach(function (k) { tas.add(ko(Q.box(1.7, 0.12, 0.14, Q.alu(ACIK)), 1.1, 0, k * 0.5), Q.bolts("cap", 0.06, [[0.28, 0.15, k * 0.6], [0.28, 0.95, k * 0.6]], "x"), ko(Q.rod(0.12, 0.2, Q.plastic(KARA), "z"), 0.05, 0.25, k * 0.78), ko(Q.rod(0.12, 0.2, Q.plastic(KARA), "z"), 0.05, 0.9, k * 0.78)); });
    var sezon = window.SEZONPARCA, kasa;
    if (!sezon || !sezon.yap) tas.add(ko(Q.box(1.1, 0.95, 1.1, Q.plastic(SARI), 0.05), 1.3, 0.12, 0));
    Q.bake(tas);
    function kasaKoy() {
      if (kasa || !sezon || !sezon.yap) return;
      kasa = sezon.yap(c, "kasa");
      kasa.scale.setScalar(10 / 25);
      // Çatalların üstü 0,12. Kılıfın alt yüzünü buraya oturt.
      kasa.position.set(1.25, 0.12 - new T.Box3().setFromObject(kasa).min.y, 0);
      tas.add(kasa);
    }
    function kasaCikar() {
      if (!kasa) return;
      tas.remove(kasa);
      kasa.traverse(function (o) { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
      kasa = null;
    }
    tam.add(Q.lathe([[0.05, -0.3], [0.36, -0.3], [0.36, -0.25], [0.2, -0.24], [0.2, 0.24], [0.36, 0.25], [0.36, 0.3], [0.05, 0.3]], Q.alu(SARI), 36, "z"), Q.rod(0.05, 1.2, Q.steel(), "z", 6), Q.bolts("cap", 0.035, Q.circle(6, 0.28, 0.3), "z")); Q.bake(tam); tam.position.set(-0.75, 0.95, 0); sab = G(sab, Q.bake(G(ko(Q.motor(0.26, 0.7, { wires: 0 }), -0.75, 0.95, -0.95), ko(Q.box(0.6, 0.7, 0.08, Q.alu("#8d8482")), -0.75, 0.54, -0.55), ko(Q.box(0.6, 0.7, 0.08, Q.alu("#8d8482")), -0.75, 0.54, 0.55))));
    function mak(z) { return Q.bake(G(ko(Q.lathe([[0.04, -0.07], [0.2, -0.07], [0.16, 0], [0.2, 0.07], [0.04, 0.07]], Q.plastic(YESIL), 28, "z"), 0, 0, z || 0))); } var m1 = mak(), m2 = mak(), m3 = mak(); m1.position.set(-0.2, 0.54 + H - 0.05, 0); kad.add(m2, m3); m2.position.set(-0.12, H - 0.05, 0.45); m3.position.set(-0.12, 0.15, -0.0);
    var raf = Q.bake(G(ko(direk(6.35, 0.3, 0.3), 0.7, 0, 0.9), ko(direk(6.35, 0.3, 0.3), 0.7, 0, -0.9), ko(Q.box(1.7, 0.12, 2.3, Q.plastic("#e6e2e2"), 0.02), 0.3, 6.35, 0))), hal = M.island(9.6, 5); hal.position.x = 1; raf.position.set(3.9, 0, 0); c.root.add(hal, sab, kad, tas, tam, m1, raf); ips.forEach(function (o) { c.root.add(o); });
    function yer() { var L = kal * (tur === "kademeli" ? U : 2 * U); return tur === "kademeli" ? [L, 2 * L, L] : [Math.max(0, L - U), L, L]; } function F() { return tur === "kademeli" ? 13 * G0 : (kal * 2 > 1 ? 8 : 5) * G0; }
    function yaz() { var p = yer(), k = 0.62 + p[0], t = Y0 + 0.15 + p[1]; kad.position.y = k; tas.position.y = t; tam.rotation.z = -p[2] / 0.2; m1.rotation.z = p[2] / 0.2; var y1 = m1.position.y + 0.18; ips.forEach(function (o) { o.visible = false; });
      if (tur === "kademeli") { ips[0].ko([-0.55, 0.95, 0], [-0.38, y1, 0]); ips[1].ko([-0.2, y1 + 0.02, 0], [-0.2, k + 0.1, 0]); ips[2].ko([-0.32, 0.54 + H, 0.45], [-0.32, k + H - 0.05, 0.45]); ips[3].ko([0.08, k + H - 0.05, 0.45], [0.2, t + 0.9, 0.45]); }
      else { ips[0].ko([-0.55, 0.95, 0], [-0.4, y1, 0]); ips[1].ko([-0.05, y1, 0], [-0.3, k + 0.15, 0]); ips[2].ko([-0.12, k, 0.0], [-0.3, k + H - 0.05, 0.45]); ips[3].ko([0.08, k + H - 0.05, 0.45], [0.2, t + 0.9, 0.45]); } }
    function set(id, v) { if (id === "kaldir") kal = v; else if (id === "tur") tur = v; yaz(); }
    var B = baslat({ asansor: { kaldir: 0, tur: "kademeli" } }, set);
    return { states: { asansor: { cam: [4, 5, 11], look: [0.8, 3.4, 0] } }, enter: function () { kasaKoy(); B.gir("asansor"); }, exit: kasaCikar, set: set,
      olc: function () { var p = yer(); return [{ k: "yuk", ad: "Taşıyıcı yükseldi", v: p[1] * 25, b: "cm", h: 0, en: 0, cok: 150 }, { k: "ip", ad: "Makaraya sarılan ip", v: p[2] * 25, b: "cm", h: 0, en: 0, cok: 150 }, { k: "kuvvet", ad: "İpteki kuvvet", v: F(), b: "N", h: 0, en: 0, cok: 150 }]; },
      parca: { sabit: sab, kademe: kad, tasiyici: tas, tambur: tam, raf: raf }, tutamak: [{ o: tas, id: "kaldir", eksen: "y", adim: 0.003, min: 0, max: 1, oku: function () { return kal; } }, { o: kad, id: "kaldir", eksen: "y", adim: 0.003, min: 0, max: 1, oku: function () { return kal; } }] };
  });

  /* m09l05: tırmanma. 1 birim = 25 cm; robot 60 kg, tambur yarıçapı 2 cm, 20:1 redüktör, motor 7 N·m durma torku / 360 A. */
  FRC.scene("tirman", function (c) {
    var cek = 0, guc = 1, man = 0, h = 0, v = 0, r = robotum({ duz: 1 }), rob = new T.Group(), kol = new T.Group(), kan = new T.Group(), tam = new T.Group(), cl = new T.Group(), i, BY = 7.1, X = 0.1, dis = 14, ipl = ip(0.035), ZT = 0.62;
    var krk = Q.bake(G(ko(direk(BY + 0.35, 0.4, 0.4), X, 0, 2.7), ko(direk(BY + 0.35, 0.4, 0.4), X, 0, -2.7), ko(Q.rod(0.16, 5.6, Q.steel("#a5a2a6"), "z", 24), X, BY, 0))); c.root.add(M.island(7.4, 7.4), krk, rob, kan, ipl); rob.add(r, kol, tam, cl); r.position.x = 0;
    kol.add(ko(profil(0.26, 3.1, 0.26), X - 0.34, 0.44, 0), ko(Q.gusset(0.6, 0.2), X - 0.21, 0.5, 0.15)); kol.add(ko(Q.plate(Q.rr(0.5, 0.8, 0.08), 0.06, Q.alu("#8d8482")), X - 0.34, 0.86, 0.17), ko(Q.motor(0.15, 0.5, { wires: 0 }), X - 0.34, 0.9, -0.4)); Q.bake(kol);
    kan.add(ko(profil(0.18, 3.7, 0.18, "#f5f4f4"), 0, -4.05, 0)); var s = new T.Shape(); s.moveTo(-0.13, -0.5); s.lineTo(-0.13, 0.2); s.absarc(0.34, 0.12, 0.47, PI, 0.15, true); s.lineTo(0.6, 0.1); s.absarc(0.34, 0.12, 0.24, 0, PI, false); s.lineTo(0.12, -0.5); s.closePath(); kan.add(ko(Q.plate(s, 0.16, Q.alu(SARI), 0.015, 20), 0, 0, 0)); Q.bake(kan); kan.position.set(X - 0.34, BY - 0.2, 0);
    /* mandallı çark */
    var cs = new T.Shape(); for (i = 0; i < dis; i++) { var a0 = i / dis * 2 * PI, a1 = (i + 1) / dis * 2 * PI; cs[i ? "lineTo" : "moveTo"](Math.cos(a0) * 0.46, Math.sin(a0) * 0.46); cs.lineTo(Math.cos(a1) * 0.36, Math.sin(a1) * 0.36); } cs.closePath(); tam.add(ko(Q.plate(cs, 0.1, Q.steel("#c9c2c0"), 0.005, 4), 0, 0, 0.36), Q.lathe([[0.04, 0.22], [0.16, 0.22], [0.16, 0.32], [0.04, 0.32]], Q.alu(SARI), 24, "z"), Q.bolts("hex", 0.07, [[0, 0, 0.41]], "z")); Q.bake(tam); tam.position.set(X - 0.34, 1.1, 0);
    var ms = new T.Shape(); ms.moveTo(-0.1, 0); ms.absarc(0, 0, 0.1, PI, 0, false); ms.lineTo(0.05, 0.42); ms.lineTo(-0.12, 0.5); ms.closePath(); cl.add(Q.plate(ms, 0.1, Q.plastic(MAVI), 0.005, 12), Q.bolts("cap", 0.06, [[0, 0, 0.06]], "z")); Q.bake(cl); cl.position.set(X + 0.2, 0.72, 0.36);
    function durum() { return h <= 0.001 ? "yerde" : guc ? "asılı" : man ? "mandalda asılı" : "düşüyor"; }
    function akim() { return h > 0.001 && guc && !man ? 60 * G0 * 0.02 / 20 / 0.85 / 7 * 360 : 0; }
    function yaz() { rob.position.y = h; tam.rotation.z = -h / 0.16; cl.rotation.z = man ? 0.12 : -0.5; ipl.ko([X - 0.2, h + 1.25, 0.27], [X - 0.2, BY - 0.65, 0.12]); }
    function set(id, d) { if (id === "cek") cek = d; else if (id === "guc") guc = +d; else if (id === "mandal") man = +d; yaz(); }
    var B = baslat({ tirman: { cek: 0, guc: 1, mandal: 0 } }, set);
    return { states: { tirman: { cam: [5, 4.6, 11], look: [0, 3.2, 0] } }, enter: function () { B.gir("tirman"); h = 0; yaz(); }, exit: B.cik, set: set,
      update: function (t, dt) { var hd = cek / 25; if (guc) { v = 0; if (hd > h || !man) h = K.damp(h, hd, 5, dt); if (Math.abs(hd - h) < 0.002) h = hd; } else if (man) v = 0; else if (h > 0) { v += 6 * dt; h -= v * dt; if (h <= 0) { h = 0; v = 0; } } yaz(); },
      olc: function () { return [{ k: "yukseklik", ad: "Yerden yükseklik", v: h * 25, b: "cm", h: 0, en: 0, cok: 60 }, { k: "akim", ad: "Asılı tutan akım", v: akim(), b: "A", h: 0, en: 0, cok: 60 }, { k: "durum", ad: "Robot", v: durum() }]; },
      parca: { kanca: kan, tambur: tam, mandal: cl, direk: kol, cubuk: krk }, tutamak: [{ o: cl, id: "mandal", eksen: "x", adim: -0.02, min: 0, max: 1, kat: 1, oku: function () { return man; } }, { o: r, id: "cek", eksen: "y", adim: 0.3, min: 0, max: 60, kat: 1, oku: function () { return cek; } }] };
  });

  /* m12l02: volan ve davlumbaz kesiti. 1 birim = 5 cm; volan 10 cm, top 15 cm. */
  FRC.scene("volan", function (c) {
    var ara = 145, dev = 3000, tur = "tek", faz = 0, u = 0, a = 0, w = 0, spin = 0, X = 0, Y = 4.6, st = new T.Group(), v1 = new T.Group(), v2 = new T.Group(), hd = null, tp = topu(1.5), tg = G(tp), iz = [], i, CIK = 2.1, GIR = -2.0, vx = 0, vy = 0, bw = 0, bitti = false, l = [];
    function volan() { var g = new T.Group(); [-0.62, 0, 0.62].forEach(function (z) { g.add(ko(Q.lathe([[0.62, -0.26], [0.96, -0.26], [1, -0.2], [1, 0.2], [0.96, 0.26], [0.62, 0.26]], Q.rubber(z ? "#2b282a" : "#4b4648"), 48, "z"), 0, 0, z), ko(Q.lathe([[0.1, -0.12], [0.63, -0.12], [0.63, 0.12], [0.1, 0.12]], Q.alu(SARI), 40, "z"), 0, 0, z), Q.bolts("cap", 0.05, Q.circle(6, 0.42, z + 0.12), "z")); }); g.add(Q.hex(0.11, 3.2), ko(Q.box(0.3, 0.09, 0.03, Q.plastic("#f5f4f4"), 0), 0.8, -0.04, 0.89)); return Q.bake(g); } v1 = volan(); v2 = volan();
    st.add(ko(masa(9, 4.4), -0.5), ko(direk(Y + 0.4 - MY, 0.5, 0.3), 0, MY, -1.55), ko(Q.block(0.8, 0.8, 0.24, 0.12), 0, Y, -1.34), ko(Q.motor(0.45, 1.2, { wires: 0 }), 0, Y, -2.4)); Q.bake(st); c.root.add(st, v1, v2, tg); v1.position.y = Y; for (i = 0; i < 14; i++) { var o = E.mesh(new T.SphereGeometry(0.09, 12, 8), Q.plastic("#f5f4f4")); o.castShadow = false; iz.push(o); c.root.add(o); } var ok = K.arrow([0, 0, 0], [1, 0, 0], K_AK, { r: 0.09 }); c.root.add(ok);
    /* topun uçtuğu alan da kadraja girsin diye görünmez kutu */
    var pay = E.mesh(new T.BoxGeometry(6, 2, 0.1), new T.MeshBasicMaterial({ visible: false })); pay.castShadow = false; pay.position.set(1.9, 7.4, 0); c.root.add(pay);
    function gp() { return ara / 50; } function ez() { return Math.max(0, 150 - ara); } function eta() { var e = ez(); return e <= 0 ? 0.15 : Math.min(0.92, 0.35 + e * 0.057) * (e > 35 ? 0.7 : 1); } function vs() { return dev * 2 * PI / 60 * 0.05; } function hiz() { return eta() * vs() * (tur === "tek" ? 0.5 : 1); } function donus() { return tur === "tek" ? hiz() / 0.075 * 60 / 2 / PI : 0; }
    function kur() { kapat(l); var R = 1 + gp(), g = new T.Group(), m = Q.alu("#8d8482"), s = new T.Shape(); m.side = T.DoubleSide; v2.visible = tur === "cift";
      if (tur === "tek") { var yy = new T.Shape(); yy.absarc(0, 0, R + 0.09, CIK, PI - GIR * 0 + 0.25, false); yy.absarc(0, 0, R, PI + 0.25, CIK, true); yy.closePath(); [-0.95, 0.95].forEach(function (z) { g.add(ko(Q.plate(yy, 0.12, Q.alu(ACIK), 0.005, 50), 0, Y, z)); }); g.add(ko(Q.plate(yy, 1.8, Q.plastic("#6f6a6d"), 0.002, 50), 0, Y, 0)); [CIK + 0.1, PI - 0.35, PI + 0.1].forEach(function (q) { g.add(ko(Q.rod(0.09, 2.3, Q.steel(), "z"), Math.cos(q) * (R + 0.2), Y + Math.sin(q) * (R + 0.2), 0)); }); var hx = -R - 0.35; g.add(ko(direk(Y - MY + 0.4, 0.4, 0.3), hx, MY, -1.2), ko(Q.box(0.4, 0.25, 1.2, Q.alu(KOYU)), hx, Y - 0.1, -0.6)); }
      else { v2.position.set(0, Y + 2 + gp(), 0); g.add(ko(profil(0.5, 2 + gp() + 0.5, 0.3), 0, Y + 0.4, -1.55), ko(Q.block(0.8, 0.8, 0.24, 0.12), 0, Y + 2 + gp(), -1.34), ko(Q.motor(0.45, 1.2, { wires: 0 }), 0, Y + 2 + gp(), -2.4), ko(Q.box(3.2, 0.12, 2, Q.plastic("#6f6a6d"), 0.01), -2.8, Y + 1 + gp() / 2 - 1.62, 0), ko(direk(Y + 1 + gp() / 2 - 1.62 - MY, 0.4, 0.3), -3.4, MY, 0)); } Q.bake(g); l = [g]; c.root.add(g); sifir(); }
    function yol(k) { var r = 1 + gp() / 2; if (tur === "cift") return [K.lerp(-3.4, 0, k), Y + r, 0]; var q = PI + 0.15 - k * (PI + 0.15 - CIK); return [Math.cos(q) * r, Y + Math.sin(q) * r, 0]; }
    function sifir() { faz = 0; u = 0; bitti = false; iz.forEach(function (o) { o.visible = false; }); ok.visible = false; tp.rotation.z = 0; koy(0); }
    function koy(k) { var p = yol(k); tg.position.set(p[0], p[1], 0); var e = tur === "tek" ? 1 : k > 0.55 ? 1 : 0, s = Math.min(1.2, ez() / 50) * e, q = tur === "tek" ? Math.atan2(p[1] - Y, p[0]) : PI / 2; tg.rotation.z = q; tg.scale.set(1 - s / 3, 1 + s / 7, 1 + s / 7); }
    function set(id, v) { if (id === "aralik") { ara = v; kur(); } else if (id === "dev") { dev = v; sifir(); } else if (id === "tur") { tur = v; kur(); sigdir(); } else if (id === "at") { sifir(); if (+v) faz = 1; } }
    var B = baslat({ volan: { tur: "tek", aralik: 145, dev: 3000, at: 0 } }, set);
    return { states: { volan: { cam: [1.6, 6, 14], look: [0, 4.4, 0] } }, enter: function () { B.gir("volan"); }, exit: B.cik, set: set,
      update: function (t, dt) { w = K.damp(w, faz ? 1 : 0, 3, dt); a += w * dt * (3 + dev / 500); v1.rotation.z = -a; v2.rotation.z = a; if (!faz) return;
        if (faz === 1) { u += dt * (0.5 + eta() * 0.9); if (u >= 1) { u = 1; faz = 2; koy(1); tg.scale.set(1, 1, 1); var q = tur === "tek" ? CIK - PI / 2 : 0, s = 3.2 + hiz() * 0.45; vx = Math.cos(q) * s; vy = Math.sin(q) * s; if (tur === "tek") { vx = Math.sin(CIK) * s; vy = -Math.cos(CIK) * s; } var p = tg.position; ok.set([p.x, p.y, 1.7], [p.x + vx * 0.28, p.y + vy * 0.28, 1.7]); bitti = true; } else { koy(u); if (tur === "tek") tp.rotation.z += dt * 5; } }
        else { u += dt; var p2 = tg.position; if (p2.x < 4 && p2.y > MY + 1.5) { p2.x += vx * dt; p2.y += vy * dt; vy -= 4 * dt; tp.rotation.z += dt * donus() / 220; } else { faz = 0; tg.position.set(0, 0, 0); koy(0); return; } var n = Math.floor((u - 1) / 0.1); if (n >= 0 && n < 14 && !iz[n].visible && p2.x < 4) { iz[n].visible = true; iz[n].position.copy(p2); } } },
      olc: function () { return [{ k: "hiz", ad: "Topun çıkış hızı", v: bitti ? hiz() : "–", b: "m/s", h: 1, en: 0, cok: 30 }, { k: "donus", ad: "Topun dönüşü", v: bitti ? donus() : "–", b: "dev/dk", h: 0, en: 0, cok: 2000 }, { k: "ezilme", ad: "Topun ezilmesi", v: ez(), b: "mm", h: 0, en: 0, cok: 50 }]; },
      get parca() { return { volan: v1, davlumbaz: l[0], top: tg }; }, tutamak: [{ o: v1, id: "dev", eksen: "x", adim: 20, min: 1000, max: 6000, kat: 100, oku: function () { return dev; } }] };
  });

  /* m10l01, m12l01, m12l03: atış sahası. 1 birim = 1 m. Hava direnci yok. Hedef ağzı 1,83 m yüksekte, 1,2 m geniş. */
  FRC.scene("atis", function (c) {
    var D, aci = 45, hiz = 7, uz = 3, ara = 0.5, kg = 0.5, faz = 0, t0 = 0, HY = 1.83, HR = 0.6, X0 = -2.6, CX = -0.17, CY = 0.66, r = robotum({ duz: 1, tampon: MAVI }), rob = G(r), hed = new T.Group(), toplar = [], iz = [], i, atis = [], son = null, isabet = {}, kay = [], pb = pano(2.3, 1.7, 690), cer = G(pb), nam = new T.Group(), cer2 = new T.Group(), volan = [], sonuc = "–", vol = 1, enaz = 1, girdi = 0, bas = [], AY = "";
    r.scale.setScalar(0.25); rob.position.x = X0; c.root.add(M.island(6.8, 2.9), rob, hed, cer2);
    var ag = new T.Shape(); ag.moveTo(-0.22, -0.16); ag.lineTo(0.12, -0.16); ag.lineTo(0.3, 0.05); ag.lineTo(0.2, 0.2); ag.lineTo(-0.14, 0.18); ag.closePath(); Q.hole(ag, 0, 0, 0.03); [0.12, -0.12].forEach(function (z) { nam.add(ko(Q.plate(ag, 0.012, Q.alu(ACIK), 0.002), 0, 0, z)); }); nam.add(ko(Q.rod(0.05, 0.2, Q.rubber(), "z"), 0.02, -0.06, 0), ko(Q.rod(0.012, 0.3, Q.steel(), "z"), 0.02, -0.06, 0), ko(Q.box(0.36, 0.012, 0.23, Q.alu(KOYU), 0.002), 0.02, 0.185, 0, 0, 0, 0.05), ko(Q.motor(0.035, 0.1, { wires: 0 }), 0.02, -0.06, 0.18)); Q.bake(nam); nam.position.set(CX, CY, 0); rob.add(nam, Q.bake(G(ko(profil(0.04, 0.4, 0.04), CX - 0.05, 0.2, 0.15), ko(profil(0.04, 0.4, 0.04), CX - 0.05, 0.2, -0.15))));
    /* genel hedef: yuvarlak pota, hiçbir sezonun hedefi değil */
    hed.add(ko(E.mesh((function () { var g = new T.CylinderGeometry(HR + 0.06, 0.36, 0.42, 40, 1, true); return g; })(), (function () { var m = Q.plastic("#e6e2e2"); m.side = T.DoubleSide; return m; })()), 0, HY - 0.21, 0), ko(E.mesh(new T.TorusGeometry(HR + 0.06, 0.03, 8, 40).rotateX(PI / 2), Q.plastic(SARI)), 0, HY, 0), ko(Q.box(0.62, HY - 0.42, 0.62, Q.alu("#77757a"), 0.02), 0, 0, 0)); [[0.36, 0.36], [0.36, -0.36], [-0.36, 0.36], [-0.36, -0.36]].forEach(function (p) { hed.add(ko(profil(0.05, HY - 0.36, 0.05, 0, 0.09), p[0], 0, p[1])); }); Q.bake(hed);
    for (i = 0; i < 5; i++) { var b = topu(0.075); toplar.push(b); c.root.add(b); } for (i = 0; i < 60; i++) { var o = E.mesh(new T.SphereGeometry(0.022, 8, 6), Q.plastic("#f5f4f4")); o.castShadow = false; iz.push(o); c.root.add(o); }
    cer.add(Q.bake(G(ko(profil(0.06, 0.7, 0.06, 0, 0.1), -0.85, -1.5, -0.04), ko(profil(0.06, 0.7, 0.06, 0, 0.1), 0.85, -1.5, -0.04), ko(Q.box(0.12, 0.03, 0.5, Q.alu(KOYU)), -0.85, -1.5, 0), ko(Q.box(0.12, 0.03, 0.5, Q.alu(KOYU)), 0.85, -1.5, 0)))); cer.position.set(-1.3, 1.5, -1.1); c.root.add(cer);
    function yazi(v, h) { return v.toFixed(h).replace(".", ","); }
    function menzil(v, q) { var s = v * Math.sin(q * PI / 180), k = s * s - 2 * G0 * (HY - CY); return k < 0 ? null : v * Math.cos(q * PI / 180) * (s + Math.sqrt(k)) / G0 + CX; }
    function hedefX() { return X0 + uz; } function deger(v, q) { var m = menzil(v, q); return m == null ? { s: null, d: "alçak kaldı" } : { s: (m - uz) * 100, d: Math.abs(m - uz) <= HR - 0.05 ? "girdi" : m < uz ? "kısa düştü" : "uzun gitti" }; }
    function tablo() { pb.ciz(function (x, W, H) { x.fillStyle = "#1b1718"; x.fillRect(0, 0, W, H); x.fillStyle = "#f5f4f4"; x.font = '600 40px "IBM Plex Sans",sans-serif'; ["Atış", "Açı", "Hız", "Sapma"].forEach(function (s, i) { x.fillText(s, [30, 165, 310, 470][i], 62); }); x.fillRect(24, 84, W - 48, 4); x.font = '400 40px "IBM Plex Sans",sans-serif'; kay.slice(-6).forEach(function (k, i) { var y = 140 + i * 62, e = kay[kay.length - Math.min(6, kay.length) + i - 1]; [String(k.n), yazi(k.a, 0) + "°", yazi(k.v, 1), k.s == null ? "alçak" : (k.s > 0 ? "+" : "") + yazi(k.s, 0) + " cm"].forEach(function (s, j) { var d = e && ((j === 1 && e.a !== k.a) || (j === 2 && e.v !== k.v)); x.fillStyle = d ? "#fbbf24" : "#f5f4f4"; x.fillText(s, [30, 165, 310, 470][j], y); }); }); }); }
    function sifir() { faz = 0; t0 = 0; atis = []; iz.forEach(function (o) { o.visible = false; }); toplar.forEach(function (o, i) { o.visible = false; }); sonuc = "–"; son = null; vol = enaz = 1; girdi = 0; bas = []; }
    function E0() { return 0.25 * kg * Math.pow(vs0(), 2); } function vs0() { return 20; } /* volan yüzeyi 20 m/s: E = 1/2·(1/2 m r²)·w² = m·v²/4 */
    function firlat(v) { var b = { v: v, t: 0, on: true, i: atis.length, d: deger(v, D === "seri" ? 60 : aci) }; atis.push(b); toplar[b.i].visible = true; if (D !== "seri") son = b; }
    function set(id, v) { var y = id === "at"; if (id === "aci") aci = v; else if (id === "hiz") hiz = v; else if (id === "uzak") { uz = v; isabet = {}; } else if (id === "ara") ara = v; else if (id === "volan") { kg = v; } if (id === "sil") { kay = []; isabet = {}; AY = ""; tablo(); } sifir(); if (y && +v) { faz = 1; } yaz(); }
    function yaz() { nam.rotation.z = (D === "seri" ? 60 : aci) * PI / 180 - 0.78; hed.position.x = hedefX(); cer.visible = D === "deney"; }
    var HS = 0; (function () { var a = 6, b = 12; for (var i = 0; i < 40; i++) { var m = (a + b) / 2; if ((menzil(m, 60) || 0) < 3.5) a = m; else b = m; } HS = a; })();
    var B = baslat({ nisan: { aci: 45, hiz: 6, uzak: 3, at: 0 }, deney: { aci: 60, hiz: 6.5, uzak: 3, sil: 1, at: 0 }, seri: { uzak: 3.5, ara: 0.1, volan: 0.5, at: 0 } }, set);
    function bitir() { faz = 0; if (D === "seri") { sonuc = girdi; return; } sonuc = son.d.d; if (sonuc === "girdi") isabet[aci + "/" + hiz] = 1; if (D === "deney") { var e = kay[kay.length - 1], p = e && (e.a !== aci) + (e.v !== hiz); AY = !e ? "ilk atış" : p === 0 ? "değişen yok" : p === 2 ? "belirsiz" : e.a !== aci ? "açının etkisi" : "hızın etkisi"; kay.push({ n: (e ? e.n : 0) + 1, a: aci, v: hiz, s: son.d.s }); tablo(); } }
    return { states: { nisan: { cam: [1.2, 2.6, 7], look: [0, 1.1, 0] }, deney: { cam: [1.2, 2.6, 7], look: [0, 1.1, 0] }, seri: { cam: [1.2, 2.6, 7], look: [0, 1.1, 0] } },
      enter: function (d) { D = d; B.gir(d); yaz(); }, exit: function () { B.cik(); sifir(); }, set: set,
      update: function (t, dt) { toplar.forEach(function (o, j) { if (atis[j] && atis[j].dus && o.visible) o.position.y = Math.max(0.08, o.position.y - dt * 3); }); if (!faz) return; t0 += dt; var i, dur = true; if (D === "seri") { var ta = 0.3 * kg, E = E0(); vol = Math.sqrt(1 - (1 - vol * vol) * Math.exp(-dt / ta)); if (atis.length < 5 && t0 >= atis.length * ara) { bas.push(vol); enaz = Math.min(enaz, vol); firlat(HS * vol); if (atis[atis.length - 1].d.d === "girdi") girdi++; vol = Math.sqrt(Math.max(0.05, vol * vol - 14 / E)); } if (atis.length < 5) dur = false; } else if (!atis.length) firlat(hiz);
        for (i = 0; i < atis.length; i++) { var b = atis[i], q = (D === "seri" ? 60 : aci) * PI / 180; if (!b.on) continue; b.t += dt; var x = CX + b.v * Math.cos(q) * b.t, y = CY + b.v * Math.sin(q) * b.t - G0 * b.t * b.t / 2, vy = b.v * Math.sin(q) - G0 * b.t; if (b.d.d === "girdi" && vy < 0 && y < HY - 0.12) b.on = false, toplar[i].visible = false; else if (b.d.d !== "girdi" && Math.abs(x - uz) < 0.45 && y < HY - 0.05 && vy < 0) { b.on = false; } else if (b.d.d !== "girdi" && x > uz - 0.72 && x < uz - 0.4 && y < HY - 0.05) { b.on = false; x = uz - 0.75; } else if (y < 0.08 || X0 + x > 3.35) { b.on = false; y = Math.max(0.08, y); } toplar[i].position.set(X0 + x, y, 0); toplar[i].rotation.z += dt * 12; if (!b.on && toplar[i].visible) { b.dus = 1; } dur = dur && !b.on; if (i === atis.length - 1 || D !== "seri") { var n = Math.floor(b.t / 0.035); if (n < 60 && !iz[n].visible) { iz[n].visible = true; iz[n].position.set(X0 + x, y, 0); } } }
        if (dur && atis.length) bitir(); },
      olc: function (d) { if (d === "seri") return [{ k: "isabet", ad: "5 atışta isabet", v: sonuc === "–" ? "–" : girdi, b: "", h: 0, en: 0, cok: 5 }, { k: "enaz", ad: "Volanın en düşük hızı", v: enaz * 100, b: "%", h: 0, en: 40, cok: 100 }, { k: "sure", ad: "Serinin süresi", v: ara * 4, b: "sn", h: 1, en: 0, cok: 4 }]; var s = sonuc === "–" || !son ? "–" : son.d.s == null ? "–" : son.d.s; return d === "deney" ? [{ k: "sapma", ad: "Hedeften sapma", v: s, b: "cm", h: 0, en: -300, cok: 300 }, { k: "ders", ad: "Bu atış neyi gösterdi", v: AY || "–" }] : [{ k: "sapma", ad: "Hedeften sapma", v: s, b: "cm", h: 0, en: -300, cok: 300 }, { k: "sonuc", ad: "Top", v: sonuc }, { k: "yol", ad: "İsabetli ayar", v: Object.keys(isabet).length, b: "", h: 0, en: 0, cok: 5 }]; },
      parca: { atici: nam, hedef: hed, robot: rob, pano: cer }, get tutamak() { return D === "seri" ? [] : [{ o: nam, id: "aci", eksen: "y", adim: 0.2, min: 25, max: 80, kat: 1, oku: function () { return aci; } }]; } };
  });
})();
