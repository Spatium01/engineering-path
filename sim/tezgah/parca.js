/* Panoya konan parçalar. Gövdeler ortak kütüphaneden; ölçek ve uç yerleri şematiktir.
   Her biri: { g, uc: {ad: {p, d, tip, kutup, ad}}, kutu: [en, boy, derinlik] } */
window.PARCALAR = (function () {
  "use strict";
  var T = THREE, E = EP, C = E.C, Q = Parts, put = Q.put, G = E.group;
  var RENK = { "+": "#c23a31", "-": "#1c1818", can: C.amber, eth: C.blue, faz: "#8d8482", sin: "#9fc5ad", n: "#8d8482" };
  function yazi(t, boy, renk, hiza) { /* düz baskı yazısı, yüzü yukarı */
    var c = document.createElement("canvas"), x = c.getContext("2d"), f = "600 84px 'IBM Plex Sans',sans-serif"; x.font = f; c.width = Math.ceil(x.measureText(t).width) + 12; c.height = 108; x = c.getContext("2d"); x.font = f; x.fillStyle = renk; x.textBaseline = "middle"; x.fillText(t, 6, 56);
    var k = new T.CanvasTexture(c), w = boy * c.width / 84, o; k.anisotropy = 8; k.encoding = T.sRGBEncoding; o = new T.Mesh(new T.PlaneGeometry(w, boy * c.height / 84), new T.MeshBasicMaterial({ map: k, transparent: true, depthWrite: false, toneMapped: false })); o.rotation.x = -Math.PI / 2; o.geometry.translate(hiza === "sol" ? w / 2 : hiza === "sag" ? -w / 2 : 0, 0, 0); o.renderOrder = 1; return o;
  }
  function klemens(kutup) { var r = RENK[kutup]; return G(put(Q.box(0.44, 0.3, 0.44, Q.plastic(r), 0.05), 0, 0, 0), put(Q.rod(0.145, 0.07, Q.steel("#dcd6d3"), "y", 22), 0, 0.33, 0), put(Q.box(0.22, 0.02, 0.04, Q.black()), 0, 0.36, 0, 0, 0.6, 0)); }
  function yap(sabit, uclar, kutu, oynar) { /* uclar: {ad: [x, z, dx, dz, tip, kutup, okunur ad, y, y yönü]} */
    var g = new T.Group(), uc = {}, k; for (k in uclar) { var u = uclar[k], y = u[7] || 0; if (!u[9]) sabit.add(put(klemens(u[5]), u[0], y, u[1])); uc[k] = { p: [u[0], y + 0.34, u[1]], d: [u[2] * 0.8, u[8] == null ? 0.6 : u[8], u[3] * 0.8], tip: u[4], kutup: u[5], ad: u[6] }; }
    g.add(Q.bake(sabit)); if (oynar) g.add(oynar); g.traverse(function (o) { if (o.isMesh && !o.material.transparent) o.castShadow = o.receiveShadow = true; }); return { g: g, uc: uc, kutu: kutu };
  }
  function adla(o, t, x, z) { var y = yazi(t, 0.34, window.KOYU ? "#f5f4f4" : "#12110f"); y.position.set(x, 0.012, z); y.userData.ad = true; o.g.add(y); return o; } /* panoya basılı ad */
  function kol(renk) { return E.glow(E.mat(renk), renk, 0); }
  var KESICI = { 0: null, 10: "#c23a31", 20: C.amber, 40: C.ok }; /* örnek renkler */

  var YAP = {
    aku: function () {
      var s = new T.Group(); var a = Q.battery(2.7, 1.25, 1.7, C.red); a.children.filter(function (o) { return o.geometry && o.geometry.type === "TubeGeometry"; }).forEach(function (o) { a.remove(o); }); /* kütüphanedeki hazır kablolar: burada kabloyu oyuncu çeker */ s.add(a);
      return adla(yap(s, { "+": [-0.73, 0.42, 0, 1, "guc", "+", "akü +", 1.25], "-": [0.73, 0.42, 0, 1, "guc", "-", "akü −", 1.25] }, [2.8, 1.35, 1.8]), "Akü", 0, 1.25);
    },
    ana: function () {
      var s = new T.Group(), k = new T.Group(), m = kol(C.bar); s.add(E.rbox(1.7, 0.62, 1.15, 0.12, Q.plastic("#231b1b")), put(E.rbox(1.25, 0.06, 0.8, 0.1, Q.plastic("#3a2d2d")), 0, 0.62), Q.bolts("cross", 0.05, Q.corners(0.73, 0.45, 0.62), "y"), put(Q.rod(0.09, 0.62, Q.steel("#8d8482"), "z", 16), 0, 0.72, 0));
      k.add(put(Q.box(0.34, 0.6, 0.42, m, 0.06), 0, 0, 0)); k.position.set(0, 0.72, 0); var o = yap(s, { 1: [-1.1, 0, -1, 0, "guc", "+", "ana kesici giriş", 0], 2: [1.1, 0, 1, 0, "guc", "+", "ana kesici çıkış", 0] }, [1.7, 0.7, 1.15], k); adla(o, "Ana kesici", 0, 0.92);
      o.yenile = function (p, dt) { var h = p.acik ? -0.62 : 0.62; k.rotation.z += (h - k.rotation.z) * Math.min(1, dt * 22); m.emissiveIntensity = p.acik ? 0.35 : 0; return Math.abs(h - k.rotation.z) > 0.01; }; return o;
    },
    pdh: function () {
      var s = new T.Group(), u = { "+": [-2.95, -0.5, -1, 0, "guc", "+", "PDH +"], "-": [-2.95, 0.5, -1, 0, "guc", "-", "PDH −"], can: [2.95, 0, 1, 0, "can", "can", "PDH CAN"] }, o, dyn = new T.Group(), kes = [], led = kol(C.ok), i;
      s.add(E.rbox(5.4, 0.42, 2.5, 0.16, Q.plastic("#231b1b")), Q.bolts("btn", 0.06, Q.corners(2.5, 1.05, 0.42), "y")); s.add(put(Q.box(4.4, 0.02, 0.05, led), 0, 0.42, 0));
      for (i = 0; i < 6; i++) { var x = (i % 3 - 1) * 1.62, e = i < 3 ? -1 : 1, n = i + 1; u["k" + n + "+"] = [x - 0.34, e * 1.5, 0, e, "guc", "+", n + ". kanal +"]; u["k" + n + "-"] = [x + 0.34, e * 1.5, 0, e, "guc", "-", n + ". kanal −"];
        s.add(put(Q.box(0.86, 0.05, 0.6, Q.black("#0d0a0a"), 0.02), x, 0.41, e * 0.62)); var t = yazi(String(n), 0.24, "#f5f4f4"); t.position.set(x - 0.62, 0.435, e * 0.62); dyn.add(t);
        var b = new T.Group(), m = kol("#fbbf24"); b.add(put(E.rbox(0.72, 0.34, 0.46, 0.06, m), 0, 0, 0)); b.position.set(x, 0.44, e * 0.62); dyn.add(b); kes.push({ g: b, m: m, A: -1, y: 0 }); }
      var ad = yazi("PDH", 0.34, "#f5f4f4"); ad.rotation.z = Math.PI / 2; ad.position.set(-2.42, 0.435, 0); dyn.add(ad); o = yap(s, u, [5.4, 0.5, 2.5], dyn); o.led = led; o.yuva = kes.map(function (k) { return [k.g.position.x, 0.6, k.g.position.z]; });
      o.yenile = function (p, dt) { var oy = false; led.emissiveIntensity = p.u > 6 ? 1.1 : 0; kes.forEach(function (k, i) { var c = p.kesici[i], h = c.atti ? 0.3 : 0; if (k.A !== c.A) { k.A = c.A; k.g.visible = !!c.A; if (c.A) { k.m.color.copy(E.col(KESICI[c.A])); k.m.emissive.copy(E.col(C.bar)); if (k.t) k.g.remove(k.t); k.t = yazi(String(c.A), 0.25, "#12110f"); k.t.position.y = 0.36; k.g.add(k.t); k.y = 0.7; } } if (Math.abs(h - k.y) > 0.005) { k.y += (h - k.y) * Math.min(1, dt * 18); oy = true; } k.g.position.y = 0.44 + k.y; k.g.rotation.x = (i < 3 ? 1 : -1) * k.y * 0.7; k.m.emissiveIntensity = c.atti ? 0.8 : Math.min(0.5, c.isi * 0.25); }); return oy; }; return o;
    },
    core: function () {
      var K = 0.78, b = Models.systemcore(), s = new T.Group(), son = ""; b.scale.setScalar(K); /* kendi kartı kütüphaneden */
      var o = yap(s, { "+": [-1.9, -1.42, 0, -1, "guc", "+", "Systemcore +"], "-": [-1.28, -1.42, 0, -1, "guc", "-", "Systemcore −"], "r+": [-0.5, -1.42, 0, -1, "guc", "+", "RSL çıkışı +"], "r-": [0.12, -1.42, 0, -1, "guc", "-", "RSL çıkışı −"], eth: [1.25, -1.42, 0, -1, "eth", "eth", "Systemcore Ethernet"], can: [0.94, 1.42, 0, 1, "can", "can", "Systemcore CAN"], can2: [0.27, 1.42, 0, 1, "can", "can", "Systemcore 2. CAN"], "s+": [2.4, -0.36, 1, 0, "sin", "sin", "sinyal girişi"], "s-": [2.4, 0.3, 1, 0, "sin", "-", "sinyal toprağı"] }, [4.35, 0.62, 2.3], b); adla(o, "Systemcore", -1.1, 1.5);
      o.yenile = function (p, dt, D) { var u = p.u || 0, t = p.calisiyor ? (p.cokus ? "ÇÖKÜŞ" : u.toFixed(1).replace(".", ",") + " V") + "|" + (p.cokus ? "motorlar kesik" : D.canHata ? "CAN hatası" : D.etkin ? D.izin ? "ETKİN" : "sınırda" : D.bagli ? "bağlı" : "bağlantı yok") : p.sure > 0 ? "···|açılıyor" : "|"; if (t !== son) { son = t; t = t.split("|"); b.userData.text(t[0], t[1], p.cokus ? "#ea6565" : "#f5f4f4"); b.userData.led(p.cokus ? C.bar : C.ok, p.calisiyor ? 1 : 0); } return p.sure > 0 && !p.calisiyor; }; return o;
    },
    radyo: function () {
      var s = new T.Group(), led = kol(C.ok), d = new T.Group(); s.add(Q.radio(1.7, 0.42, 1.25)); d.add(put(Q.rod(0.07, 0.03, led, "y", 14), 0.55, 0.43, 0.42));
      var o = yap(s, { "+": [-0.62, 0.86, 0, 1, "guc", "+", "telsiz +"], "-": [0, 0.86, 0, 1, "guc", "-", "telsiz −"], eth: [0.62, 0.86, 0, 1, "eth", "eth", "telsiz Ethernet"] }, [1.7, 0.45, 1.25], d); adla(o, "Telsiz", 0, 1.34); o.yenile = function (p) { led.emissiveIntensity = p.calisiyor ? 1.2 : p.sure > 0 && (p.sure * 6 | 0) % 2 ? 0.8 : 0; return p.sure > 0 && !p.calisiyor; }; return o;
    },
    rsl: function () {
      var s = new T.Group(), l = Models.lamp(); l.scale.setScalar(1.25); s.add(Q.box(1.2, 0.05, 1.2, Q.alu("#8d8482"), 0.02)); l.position.y = 0.05; var o = yap(s, { "+": [-0.32, 0.86, 0, 1, "guc", "+", "RSL +"], "-": [0.32, 0.86, 0, 1, "guc", "-", "RSL −"] }, [1.1, 1.2, 1.1], l), son = 0; adla(o, "RSL", 1, 0.2);
      o.yenile = function (p, dt) { var h = p.isik || 0, d = h - son; son += d * Math.min(1, dt * 26); l.userData.set(son * 0.9); return Math.abs(d) > 0.02; }; return o;
    },
    anahtar: function () { /* mikro anahtar: basınca ortak uç NC'den NO'ya geçer */
      var s = new T.Group(), k = new T.Group(), d = new T.Group(), h = 0; s.add(E.rbox(2, 0.1, 1.5, 0.08, Q.alu("#8d8482")), Q.bolts("cap", 0.06, Q.corners(0.84, 0.58, 0.1), "y"), put(E.rbox(1.35, 0.55, 0.6, 0.05, Q.plastic("#231b1b")), 0, 0.1, -0.1), Q.bolts("cross", 0.05, [[-0.45, 0.65, -0.1], [0.45, 0.65, -0.1]], "y"), put(Q.box(0.16, 0.12, 0.16, Q.plastic("#a92e26"), 0.02), 0.12, 0.64, -0.1));
      k.add(put(Q.box(1.3, 0.035, 0.3, Q.steel("#dcd6d3"), 0.008), 0.62, 0, 0), put(Q.rod(0.17, 0.26, Q.plastic("#f5f4f4"), "z", 24), 1.24, 0.12, 0), put(Q.rod(0.05, 0.36, Q.steel("#8d8482"), "z", 14), 1.24, 0.12, 0)); k.position.set(-0.6, 0.72, -0.1); k.rotation.z = 0.3; d.add(k);
      ["COM", "NO", "NC"].forEach(function (t, i) { var y = yazi(t, 0.2, "#12110f"); y.position.set((i - 1) * 0.62, 0.11, 0.43); d.add(y); });
      var o = yap(s, { c: [-0.62, 0.98, 0, 1, "sin", "sin", "ortak uç (COM)"], no: [0, 0.98, 0, 1, "sin", "sin", "normalde açık (NO)"], nc: [0.62, 0.98, 0, 1, "sin", "sin", "normalde kapalı (NC)"] }, [2, 0.75, 1.5], d); adla(o, "Sınır anahtarı", 0, 1.46); o.disk = [0, 0.8, -0.2, 0.75];
      o.yenile = function (p, dt) { h = p.bas ? 0.05 : 0.3; k.rotation.z += (h - k.rotation.z) * Math.min(1, dt * 28); return Math.abs(h - k.rotation.z) > 0.004; }; return o;
    },
    direnc: function () { /* 120 Ω: kahverengi, kırmızı, kahverengi, altın */
      var s = new T.Group(); s.add(E.rbox(1.15, 0.1, 0.9, 0.08, Q.plastic("#1f5f63")), put(Q.lathe([[0, 0], [0.1, 0.01], [0.15, 0.06], [0.15, 0.14], [0.12, 0.2], [0.12, 0.44], [0.15, 0.5], [0.15, 0.58], [0.1, 0.63], [0, 0.64]], Q.plastic("#d9c7a3"), 24), 0.32, 0.27, -0.12, 0, 0, Math.PI / 2));
      [["#6b3f22", 0.22], ["#c23a31", 0.08], ["#6b3f22", -0.04], ["#c59a35", -0.2]].forEach(function (b) { s.add(put(Q.rod(Math.abs(b[1]) > 0.15 ? 0.153 : 0.124, 0.05, Q.plastic(b[0]), "x", 24), -b[1], 0.27, -0.12)); });
      [-1, 1].forEach(function (i) { s.add(put(Q.rod(0.025, 0.14, Q.steel("#dcd6d3"), "x", 10), i * 0.38, 0.27, -0.12), put(Q.rod(0.025, 0.18, Q.steel("#dcd6d3"), "y", 10), i * 0.44, 0.1, -0.12)); });
      return adla(yap(s, { can: [0, 0.62, 0, 1, "can", "can", "120 Ω direnç"] }, [1.15, 0.45, 0.9]), "120 Ω", 0, 1.08);
    },
    spark: function () {
      var s = new T.Group(), led = kol(C.ok), d = new T.Group(), i, t = yazi("SPARK MAX", 0.26, "#f5f4f4"); s.add(E.rbox(2, 0.44, 1.35, 0.1, Q.plastic("#1d1717"))); for (i = 0; i < 9; i++) s.add(put(Q.box(0.07, 0.08, 0.5, Q.alu("#6b6060")), -0.6 + i * 0.15, 0.44, -0.3)); t.position.set(0, 0.45, 0.3); d.add(t, put(Q.rod(0.06, 0.03, led, "y", 12), 0.8, 0.45, -0.45));
      var o = yap(s, { "+": [-1.24, -0.36, -1, 0, "guc", "+", "SPARK MAX +"], "-": [-1.24, 0.3, -1, 0, "guc", "-", "SPARK MAX −"], can: [0, 0.92, 0, 1, "can", "can", "SPARK MAX CAN"], faz: [1.24, 0, 1, 0, "faz", "faz", "SPARK MAX motor çıkışı"] }, [2, 0.55, 1.35], d);
      o.yenile = function (p) { led.emissive.copy(E.col(p.sur ? C.ok : C.blue)); led.emissiveIntensity = p.yanik || !(p.u > 4) ? 0 : 1.1; }; return o;
    },
    kraken: function () { return adla(motor("#1d1919", 0.62, 1.35, { "+": [-1.25, -0.92, -1, 0, "guc", "+", "Kraken +"], "-": [-1.25, -0.28, -1, 0, "guc", "-", "Kraken −"], can: [-1.25, 0.42, -1, 0, "can", "can", "Kraken CAN"] }), "Kraken X60", 0, 1.42); },
    neo: function () { return adla(motor("#4d4648", 0.5, 1.1, { faz: [-1.25, -0.4, -1, 0, "faz", "faz", "NEO fazları"] }), "NEO", 0, 1.42); }
  };
  function motor(renk, r, l, uclar) { /* yatık motor, önünde disk ve fren çenesi */
    var s = new T.Group(), Y = 1.12, d = new T.Group(), disk = new T.Group(), cene = new T.Group(), b = Q.motor(r, l, { c: renk, wires: 0 }), R = 0.98, sh = new T.Shape(), i, h; b.position.set(0, Y, -0.35);
    s.add(E.rbox(2, 0.12, 2.3, 0.1, Q.alu("#8d8482")), Q.bolts("cap", 0.06, Q.corners(0.86, 1, 0.12), "y"), put(Q.box(1.1, Y - r * 0.4, 0.14, Q.alu("#a5a2a6")), 0, 0.1, 0.38), put(Q.box(0.9, Y - r * 0.55, 0.14, Q.alu("#a5a2a6")), 0, 0.1, -0.85));
    sh.absarc(0, 0, R, 0, Math.PI * 2); for (i = 0; i < 5; i++) { h = new T.Path(); var a = i / 5 * Math.PI * 2; h.absarc(Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0.2, 0, Math.PI * 2, true); sh.holes.push(h); }
    disk.add(Q.plate(sh, 0.12, Q.alu("#d9d5d3"), 0.015, 26)); disk.add(put(Q.rod(0.24, 0.2, Q.steel("#4a4342"), "z", 24), 0, 0, 0.04)); disk.add(put(Q.box(0.1, 0.2, 0.02, Q.plastic(C.bar), 0.005), 0, 0.76, 0.075)); disk.position.set(0, Y, 0.72);
    var bas = kol(C.bar); cene.add(put(Q.box(0.3, 0.42, 0.42, Q.plastic("#a92e26"), 0.05), 0, -0.2, 0), put(Q.box(0.12, 0.3, 0.36, bas, 0.02), -0.2, -0.14, 0)); cene.position.set(1.32, Y, 0.72); s.add(put(Q.box(0.16, Y - 0.1, 0.3, Q.alu("#8d8482")), 1.32, 0.05, 0.72), put(Q.box(0.6, 0.1, 0.34, Q.alu("#8d8482")), 1.12, 0.02, 0.72));
    d.add(b, disk, cene); var o = yap(s, uclar, [2.1, 1.75, 2.4], d); o.disk = [0, Y, 0.8, R];
    o.yenile = function (p, dt) { disk.rotation.z -= Math.min(Math.abs(p.w), 34) * Math.sign(p.w) * dt; cene.position.x = 1.32 - 0.1 * (p.yuk || 0); bas.emissiveIntensity = (p.yuk || 0) * 0.7; var k = Math.min(1, Math.abs(p.Imot || 0) / 400); b.position.x = k > 0.1 ? Math.sin(performance.now() * 0.4) * 0.012 * k : 0; return Math.abs(p.w) > 0.01; }; return o;
  }

  /* Multimetre: gövde, ekran, kadran; iki prob ayrı nesne */
  function olcer() {
    var s = new T.Group(), c = document.createElement("canvas"), x = c.getContext("2d"), t = new T.CanvasTexture(c), d = new T.Group(), kad = new T.Group(), son = ""; c.width = 384; c.height = 176; t.encoding = T.sRGBEncoding;
    s.add(E.rbox(2, 0.42, 2.9, 0.22, Q.plastic(C.amber)), put(E.rbox(1.72, 0.05, 2.6, 0.16, Q.plastic("#2a2020")), 0, 0.41)); [["#1c1818", -0.4], ["#c23a31", 0.4]].forEach(function (k) { s.add(put(Q.rod(0.16, 0.12, Q.plastic(k[0]), "y", 20), k[1], 0.48, 1.14)); });
    var ek = new T.Mesh(new T.PlaneGeometry(1.52, 0.7), new T.MeshBasicMaterial({ map: t, toneMapped: false })); ek.rotation.x = -Math.PI / 2; ek.position.set(0, 0.47, -0.8); kad.add(put(Q.rod(0.36, 0.14, Q.plastic("#4d4141"), "y", 32), 0, 0, 0), put(Q.box(0.07, 0.03, 0.3, Q.plastic("#f5f4f4"), 0.005), 0, 0.07, -0.16)); kad.position.set(0, 0.52, 0.34); var v = yazi("V", 0.3, "#f5f4f4"), o = yazi("Ω", 0.3, "#f5f4f4"); v.position.set(-0.56, 0.47, 0.06); o.position.set(0.56, 0.47, 0.06); d.add(ek, kad, v, o);
    var y = yap(s, {}, [2, 0.5, 2.9], d); y.yaz = function (a, kip) { if (a + kip === son) return false; son = a + kip; x.fillStyle = "#9fb0a2"; x.fillRect(0, 0, 384, 176); x.fillStyle = "#12110f"; x.textAlign = "right"; x.textBaseline = "middle"; x.font = "600 104px 'IBM Plex Sans',sans-serif"; x.fillText(a, 366, 94, 340); t.needsUpdate = true; return true; };
    y.cevir = function (kip) { kad.rotation.y = kip === "ohm" ? -0.9 : 0.9; }; y.cevir("v"); y.fis = { r: [0.4, 0.6, 1.14], k: [-0.4, 0.6, 1.14] }; y.yaz("", "v"); return y;
  }
  function prob(renk) { var g = new T.Group(); g.add(Q.bake(G(put(Q.lathe([[0, 0], [0.022, 0.05], [0.03, 0.42]], Q.steel("#e6e2e2"), 14), 0, 0, 0), put(Q.lathe([[0.07, 0.38], [0.16, 0.5], [0.16, 0.56], [0.1, 0.62], [0.115, 1.5], [0.08, 1.66], [0, 1.68]], Q.plastic(renk), 20), 0, 0, 0)))); g.traverse(function (o) { o.castShadow = o.receiveShadow = true; }); g.userData.kuyruk = 1.66; return g; }

  var AD = { aku: "Akü", ana: "Ana kesici", pdh: "PDH", core: "Systemcore", radyo: "Telsiz", rsl: "RSL", spark: "SPARK MAX", kraken: "Kraken X60", neo: "NEO", olcer: "Multimetre", anahtar: "Sınır anahtarı", direnc: "120 Ω direnç" };
  return { YAP: YAP, AD: AD, KESICI: KESICI, yazi: yazi, olcer: olcer, prob: prob };
})();
