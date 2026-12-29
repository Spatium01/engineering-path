/* Outreach derslerinin modelleri. Her sahne: durumlar (kamera), set(id, değer), olc (ölçülen sayılar), parca (dokunulan), tutamak (sürüklenen).
   Katılımcı sayıları ve puanlar örnektir. Katalog: sahne-outreach.md */
(function () {
  "use strict";
  var FRC = window.FRC, T = window.THREE, Q = window.Parts, M = window.Models, E = window.EP, K = FRC.K, PI = Math.PI; if (!T || !K || !Q) return;
  var put = Q.put, box = Q.box, rod = Q.rod, G = E.group, R = E.rbox, clamp = K.clamp, damp = K.damp;
  var KIRMIZI = "#c8322b", KOYU = "#262124", KAGIT = "#f4efe6", YAZI = "#1b1718", SARI = "#f2b632", MAVI = "#3d6fb0", YESIL = "#5fa878", GRI = "#b9b2b0", PIRINC = "#c9a04a";
  function V(p) { return p.isVector3 ? p : new T.Vector3(p[0], p[1], p[2]); }
  function grup(p, x, y, z, ry) { var g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); g.rotation.y = ry || 0; if (p) p.add(g); return g; }
  function lerp(a, b, u) { return a + (b - a) * u; }

  /* ===== çatı: ayarlar S içinde, her adımda başlangıca döner; adlar "ad" ayarıyla açılıp kapanır ===== */
  function sahne(ad, kur) {
    FRC.scene(ad, function (c) {
      var S = { ad: 0 }, adlar = [], s = grup(c.root), k = { S: S, root: s, az: c.reduce, hiz: c.reduce ? 60 : 6,
        ad: function (t, x, y, z, p) { var l = K.label(t, { pos: [x, y, z] }); (p || s).add(l); adlar.push(l); return l; },
        tut: function (o, id, eksen, adim, min, max, kat) { return { o: o, id: id, eksen: eksen, adim: adim, min: min, max: max, kat: kat, oku: function () { return +S[id]; } }; } }, a = kur(k, S), ilk = a.ilk || {};
      function boya() { adlar.forEach(function (l) { l.visible = !!S.ad; }); }
      a.enter = function (d) { Object.assign(S, { ad: 0 }, ilk, (a.durum || {})[d]); boya(); if (a.sifir) a.sifir(d); if (a.deg) a.deg(null, null, d); if (a.update) a.update(0, 0.001, d); };
      a.set = function (id, v, d) { if (typeof v === "string" && v !== "" && !isNaN(+v)) v = +v; S[id] = v; if (id === "ad") boya(); if (a.deg) a.deg(id, v, d); };
      return a;
    });
  }
  var gor = new T.MeshBasicMaterial({ visible: false });
  function dokun(p, w, h, d, x, y, z) { var m = new T.Mesh(new T.BoxGeometry(w, h, d), gor); m.position.set(x || 0, y || 0, z || 0); m.castShadow = false; p.add(m); return m; } /* görünmez alan: ince parçaya dokunma ya da kadraj payı */

  /* ===== masa: katmanlı ahşap tabla, çelik ayak. Üst yüz grubun y = 0'ı ===== */
  function masa(p, w, d, o) {
    o = o || {}; var y = o.y || 0.42, g = grup(p, 0, y, 0), a = new T.Group(), i, c = [["#e3d2b4", 0.045], ["#b98d58", 0.03], ["#d9bd8f", 0.03], ["#b98d58", 0.03]], h = 0;
    c.forEach(function (k, i) { var pl = Q.plate(Q.rr(w - (i ? 0.012 : 0), d - (i ? 0.012 : 0), 0.14), k[1], Q.wood(o.c && !i ? o.c : k[0]), i ? 0 : 0.01); pl.rotation.x = -PI / 2; pl.position.y = -h - k[1] / 2; a.add(pl); h += k[1]; });
    [-1, 1].forEach(function (q) { a.add(put(box(0.16, 0.1, d - 0.5, Q.steel("#3a3437")), q * (w / 2 - 0.6), -h - 0.1, 0)); [-1, 1].forEach(function (r) { a.add(put(Q.lathe([[0.1, 0], [0.12, 0.02], [0.1, y - h - 0.1], [0, y - h - 0.1]], Q.rubber("#1b1718"), 18), q * (w / 2 - 0.6), -y, r * (d / 2 - 0.45))); }); });
    g.add(Q.bake(a)); return g;
  }

  /* ===== baskı: tuval doku. ciz(anahtar, f) yalnız anahtar değişince yeniden çizer ===== */
  function baski(w, h, px, o) {
    o = o || {}; var c = document.createElement("canvas"), x = c.getContext("2d"), t = new T.CanvasTexture(c), son = null, m; c.width = px || 256; c.height = Math.round(c.width * h / w); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    m = new T.Mesh(new T.PlaneGeometry(w, h), o.isik ? new T.MeshBasicMaterial({ map: t, toneMapped: false }) : new T.MeshStandardMaterial({ map: t, roughness: 0.75 })); m.receiveShadow = !o.isik; m.castShadow = false;
    m.userData.ciz = function (k, f) { if (k === son) return m; son = k; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = o.zemin || KAGIT; x.fillRect(0, 0, c.width, c.height); f(x, c.width, c.height); t.needsUpdate = true; return m; }; return m;
  }
  function yaz(x, s, X, Y, b, o) { o = o || {}; x.fillStyle = o.renk || YAZI; x.textAlign = o.hiza || "center"; x.textBaseline = "middle"; do { x.font = "600 " + b + "px 'IBM Plex Sans',sans-serif"; b *= 0.94; } while (o.en && x.measureText(s).width > o.en && b > 6); x.fillText(s, X, Y); }
  function satirlar(x, s, X, Y, b, ara, o) { String(s).split("|").forEach(function (q, i, l) { yaz(x, q, X, Y + (i - (l.length - 1) / 2) * ara, b, o); }); }
  /* kart: XY düzleminde pahlı levha, yüzü +z, ortalı; userData.ciz ile basılır */
  function kart(w, h, o) {
    o = o || {}; var t = o.t || 0.04, g = new T.Group(), f = baski(w * 0.985, h * 0.985, o.px || 256, { zemin: o.zemin || KAGIT }); g.add(Q.plate(Q.rr(w, h, o.r || 0.03), t, Q.plastic(o.govde || o.zemin || KAGIT), Math.min(0.008, t / 4))); f.position.z = t / 2 + 0.002; g.add(f); g.userData.ciz = f.userData.ciz; g.userData.yaz = function (s, r, b) { return f.userData.ciz(s + r + b, function (x, W, H) { var n = s.split("|").length; satirlar(x, s, W / 2, H / 2, (b || 0.62) * H / n * 0.9, H / n * 0.86, { renk: r, en: W * 0.9 }); }); }; if (o.yazi) g.userData.yaz(o.yazi, o.renk, o.b); return g;
  }
  /* ayaklı levha: yuvalı çelik tabana oturur; g.userData.kart */
  function ayakli(p, w, h, x, z, o) {
    o = o || {}; var g = grup(p, x, 0, z, o.ry || 0), k = kart(w, h, o); k.position.set(0, 0.07 + h / 2 * Math.cos(0.16), -h / 2 * Math.sin(0.16)); k.rotation.x = -0.16; g.add(k, put(R(w * 0.72, 0.1, 0.26, 0.04, Q.steel(o.taban || "#4a4346")), 0, 0, 0)); g.userData.kart = k; g.userData.yaz = k.userData.yaz; g.userData.ciz = k.userData.ciz; return g;
  }
  /* dik pano: çerçeveli levha, iki ayak; içi g.userData.ic (XY düzlemi, ortalı, yüzü +z) */
  function pano(p, w, h, o) {
    o = o || {}; var g = grup(p, o.x || 0, 0, o.z || 0), a = new T.Group(), ic = grup(g, 0, (o.y || 0.35) + h / 2, 0), c = Q.alu(o.cerceve || "#cfcac8"), y = o.y || 0.35;
    a.add(put(Q.plate(Q.rr(w, h, 0.04), 0.08, Q.plastic(o.c || "#efeae2"), 0.01), 0, y + h / 2, -0.045)); [-1, 1].forEach(function (k) { a.add(put(box(w + 0.16, 0.1, 0.16, c), 0, y + h / 2 + k * h / 2 - 0.05, -0.04), put(box(0.1, h + 0.1, 0.16, c), k * (w / 2 + 0.03), y - 0.05, -0.04), put(box(0.09, y + 0.05, 0.09, Q.steel("#4a4346")), k * w * 0.36, 0, -0.06), put(R(0.2, 0.08, 1.15, 0.05, Q.steel("#4a4346")), k * w * 0.36, 0, 0)); }); g.add(Q.bake(a)); g.userData.ic = ic; return g;
  }
  /* örnekli yığın: aynı parçadan n tane; yerlestir(i, nesne) konumu verir. kutu: kadraj için en büyük sınır */
  var gm = new T.Object3D();
  function cok(p, geo, mat, n, kutu) { var m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; if (kutu) geo.boundingBox = new T.Box3(V(kutu[0]), V(kutu[1])); p.add(m); m.userData.koy = function (i, x, y, z, s, ry, rx) { gm.position.set(x, y, z); gm.rotation.set(rx || 0, ry || 0, 0); gm.scale.setScalar(s == null ? 1 : s); gm.updateMatrix(); m.setMatrixAt(i, gm.matrix); }; m.userData.bitti = function (a) { m.count = a == null ? n : a; m.instanceMatrix.needsUpdate = true; }; return m; }
  function paraGeo(r, t) { var a = [[0, 0], [r * 0.95, 0], [r, t * 0.15], [r, t * 0.85], [r * 0.95, t], [r * 0.82, t], [r * 0.8, t * 0.9], [0, t * 0.9]]; return E.smooth(new T.LatheGeometry(a.map(function (q) { return new T.Vector2(q[0], q[1]); }), 28)); }
  /* para sütunu: hedef(n) adet; yan yana kol sütun */
  function para(p, en, o) {
    o = o || {}; var r = o.r || 0.26, t = o.t || 0.08, kol = o.kol || 1, sat = Math.ceil(en / kol), m = cok(p, paraGeo(r, t), Q.steel(o.renk || PIRINC), en, [[-r - (kol - 1) * r * 1.05, 0, -r], [r + (kol - 1) * r * 1.05, (o.kadraj || sat) * t, r]]), v = 0, h = 0, son = -1;
    m.material.metalness = 0.55; m.material.roughness = 0.35; m.userData.hedef = function (n) { h = clamp(n, 0, en); }; m.userData.ani = function (n) { v = h = clamp(n, 0, en); son = -1; };
    m.userData.git = function (dt) { if (Math.abs(h - v) > 0.01) { var a = Math.max(8, Math.abs(h - v) * 4) * dt; v = Math.abs(h - v) <= a ? h : v + (h > v ? a : -a); } var n = Math.round(v), i; if (n === son) return; son = n; for (i = 0; i < n; i++) { var s = Math.floor(i / sat), q = i % sat; m.userData.koy(i, (s - (kol - 1) / 2) * r * 2.1 + Math.sin(i * 2.3) * r * 0.03, q * t, Math.cos(i * 1.7) * r * 0.03, 1, i); } m.userData.bitti(n); }; return m;
  }
  /* ip: iki nokta arasında sarkan kordon; yalnız uçlar değişince yeniden kurulur */
  function ip(p, renk, r) { var m = new T.Mesh(new T.BufferGeometry(), E.mat(renk, { roughness: 0.8 })), son = ""; m.castShadow = true; m.frustumCulled = false; p.add(m); m.userData.set = function (a, b, sark) { a = V(a); b = V(b); var k = [a.x, a.y, a.z, b.x, b.y, b.z, sark].map(function (q) { return q.toFixed(3); }).join(); if (k === son) return; son = k; var o = a.clone().add(b).multiplyScalar(0.5); o.y -= sark || 0; m.geometry.dispose(); m.geometry = new T.TubeGeometry(new T.QuadraticBezierCurve3(a, o, b), 22, r || 0.022, 7); m.geometry.computeBoundingSphere(); }; m.userData.set([0, 0, 0], [0.01, 0, 0], 0); return m; }
  function cam(renk, o) { return E.mat(renk || "#dfeef0", { transparent: true, opacity: o || 0.2, roughness: 0.12, depthWrite: false }); }
  /* saydam tüp ya da kutu: içine para ya da kart girer */
  function camKutu(p, w, h, d, x, y, z) { var m = cam(), g = grup(p, x, y, z), k = "#eef4f4"; [[w, h, 0.02, 0, 0, d / 2], [w, h, 0.02, 0, 0, -d / 2], [0.02, h, d, w / 2, 0, 0], [0.02, h, d, -w / 2, 0, 0]].forEach(function (a) { g.add(E.mesh(new T.BoxGeometry(a[0], a[1], a[2]), m, a[3], h / 2, a[5])); }); [0, h].forEach(function (yy) { [-1, 1].forEach(function (s) { g.add(E.mesh(new T.BoxGeometry(w + 0.03, 0.025, 0.03), Q.plastic(k), 0, yy, s * d / 2), E.mesh(new T.BoxGeometry(0.03, 0.025, d + 0.03), Q.plastic(k), s * w / 2, yy, 0)); }); }); return g; }
  function kalem(renk) { var g = G(rod(0.035, 0.95, Q.plastic(renk || "#22324a"), "y", 14), put(rod(0.036, 0.3, Q.steel("#c9c2c0"), "y", 14), 0, -0.1), put(Q.lathe([[0.035, 0], [0.012, -0.12], [0, -0.13]], Q.steel(), 14), 0, -0.475), put(box(0.016, 0.3, 0.02, Q.steel()), 0, 0.15, 0.045)); return Q.bake(g); }
  function kupa(p, x, z, renk) { var g = grup(p, x, 0, z, -0.7); g.add(Q.lathe([[0, 0], [0.2, 0], [0.23, 0.03], [0.24, 0.5], [0.225, 0.52], [0.21, 0.5], [0.2, 0.06], [0, 0.06]], E.mat(renk || "#e9e2d8", { roughness: 0.3 }), 32), put(rod(0.208, 0.01, Q.plastic("#3b2216"), "y", 28), 0, 0.42), put(E.mesh(new T.TorusGeometry(0.13, 0.032, 10, 24, PI), E.mat(renk || "#e9e2d8", { roughness: 0.3 })), 0.235, 0.27, 0, 0, 0, -PI / 2)); Q.bake(g); return g; }

  /* ===== forma: önü +z, omuz çizgisi y = 0, etek aşağıda. 1 birim = 25 cm ===== */
  function forma(renk, serit) {
    var g = new T.Group(), s = new T.Shape(), m = Q.fabric(renk), b; s.moveTo(-0.34, 0.06); s.quadraticCurveTo(0, -0.2, 0.34, 0.06); s.lineTo(0.92, -0.12); s.lineTo(1.42, -0.86); s.lineTo(1.06, -1.1); s.lineTo(0.88, -0.86); s.quadraticCurveTo(0.84, -1.7, 0.9, -2.55); s.quadraticCurveTo(0, -2.66, -0.9, -2.55); s.quadraticCurveTo(-0.84, -1.7, -0.88, -0.86); s.lineTo(-1.06, -1.1); s.lineTo(-1.42, -0.86); s.lineTo(-0.92, -0.12); s.closePath();
    b = new T.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 5, curveSegments: 14 }); b.translate(0, 0, -0.04); g.add(E.mesh(E.smooth(b, 0.3), m)); m.roughness = 0.95;
    [-1, 1].forEach(function (k) { var c = Q.plate(Q.rr(0.45, 0.07, 0.01), 0.245, Q.fabric(serit), 0.01); put(c, k * 1.22, -0.965, 0, 0, 0, k * 0.59); g.add(c); }); var y = E.mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(V([-0.35, 0.05, 0.09]), V([0, -0.24, 0.1]), V([0.35, 0.05, 0.09])), 24, 0.035, 8), Q.fabric(serit)); g.add(y); return Q.bake(g);
  }
  function aski() { var g = new T.Group(); g.add(E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V([-0.85, -0.12, 0]), V([0, 0.2, 0]), V([0.85, -0.12, 0])]), 24, 0.035, 8), Q.steel("#8d8482")), E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V([0, 0.18, 0]), V([0, 0.36, 0]), V([0.09, 0.45, 0]), V([0, 0.55, 0]), V([-0.09, 0.47, 0])]), 24, 0.02, 8), Q.steel())); return Q.bake(g); }
  /* örnek firma işareti: altıgen ve ad; gerçek kurum değildir */
  function logoCiz(x, w, h, ad, renk, no) { var r = h * 0.36, cx = h * 0.5, i; x.fillStyle = renk; x.beginPath(); for (i = 0; i < 6; i++) x.lineTo(cx + Math.cos(i * PI / 3 + (no || 0) * 0.5) * r, h / 2 + Math.sin(i * PI / 3 + (no || 0) * 0.5) * r); x.fill(); yaz(x, ad, h + (w - h) * 0.46, h * 0.53, h * 0.56, { en: (w - h) * 0.92 }); }
  function robot(p, renk, s, x, y, z, ry) { var r = M.robot("swerve", renk); r.scale.setScalar(s); r.position.set(x || 0, y || 0, z || 0); r.rotation.y = ry || 0; if (p) p.add(r); return r; }

  /* 1. FIRST ailesi: aynı ölçekte üç robot, önlerinde yaş cetveli (1 birim = 40 cm) */
  sahne("aile", function (k, S) {
    var p = masa(k.root, 7.8, 4.6), X0 = -2.7, DX = 0.386, i, PR = [["LEGO League", 5, 16, "#d8433b", -2.6], ["Tech Challenge", 12, 18, "#f0a63a", -0.7], ["Robotics Competition", 14, 18, "#7fb2ea", 2.0]], D = [];
    function legoRobot() { var g = new T.Group(), a = new T.Group(); function tug(w, h, d, r, x, y, z) { a.add(put(box(w, h, d, E.mat(r, { roughness: 0.35 }), 0.006), x, y, z)); for (var i = 0; i < Math.round(w / 0.09); i++) for (var j = 0; j < Math.round(d / 0.09); j++) a.add(put(rod(0.026, 0.02, E.mat(r, { roughness: 0.35 }), "y", 12), x + (i - (Math.round(w / 0.09) - 1) / 2) * 0.09, y + h + 0.008, z + (j - (Math.round(d / 0.09) - 1) / 2) * 0.09)); }
      tug(0.45, 0.1, 0.54, "#e8e4e0", 0, 0.12, 0); tug(0.36, 0.14, 0.36, "#f2c230", 0, 0.22, -0.04); tug(0.27, 0.05, 0.09, "#d8433b", 0, 0.12, 0.32); [-0.27, 0.27].forEach(function (x) { a.add(put(rod(0.16, 0.08, Q.rubber(), "x", 28), x, 0.16, -0.08, 0, 0, PI / 2), put(rod(0.09, 0.09, E.mat("#e8e4e0"), "x", 20), x, 0.16, -0.08, 0, 0, PI / 2)); }); a.add(put(E.mesh(new T.SphereGeometry(0.07, 16, 12), Q.steel()), 0, 0.07, 0.24), put(box(0.24, 0.02, 0.16, Q.plastic("#1b1718")), 0, 0.385, -0.04)); [-0.1, 0.1].forEach(function (x) { a.add(put(rod(0.02, 0.34, E.mat("#5b5558"), "z", 10), x, 0.2, 0.42, PI / 2)); }); a.add(put(box(0.44, 0.09, 0.03, E.mat("#d8433b")), 0, 0.15, 0.58)); g.add(Q.bake(a)); return g; }
    function ortaRobot() { var a = new T.Group(); [-0.42, 0.42].forEach(function (x) { a.add(put(Q.tube(0.09, 0.14, 1.05, { p: 0.13, c: "#c9c2c0" }), x, 0.12, 0)); [-0.36, 0.36].forEach(function (z) { a.add(put(rod(0.14, 0.1, Q.rubber(), "x", 26), x * 1.27, 0.14, z, 0, 0, PI / 2), put(rod(0.07, 0.11, Q.alu("#f0a63a"), "x", 18), x * 1.27, 0.14, z, 0, 0, PI / 2)); }); }); [-0.4, 0.4].forEach(function (z) { a.add(put(Q.tube(0.76, 0.12, 0.09, { p: 0.13, c: "#c9c2c0" }), 0, 0.13, z)); }); a.add(put(box(0.74, 0.03, 0.72, Q.plastic("#3b3436")), 0, 0.13, 0), put(box(0.3, 0.09, 0.22, Q.plastic("#1b1718")), -0.12, 0.16, 0.1), put(box(0.26, 0.12, 0.16, Q.plastic("#e8e4e0")), 0.18, 0.16, 0.12)); [-0.26, 0.26].forEach(function (x) { a.add(put(Q.tube(0.07, 1.02, 0.07, { p: 0.1, c: "#a5a0a2" }), x, 0.24, -0.3), put(Q.tube(0.05, 0.75, 0.05, { p: 0.1, c: "#c9c2c0" }), x, 0.62, -0.24)); }); a.add(put(box(0.6, 0.07, 0.07, Q.alu("#a5a0a2")), 0, 1.33, -0.24), put(box(0.12, 0.08, 0.5, Q.alu("#f0a63a")), 0, 0.92, -0.02), put(box(0.36, 0.2, 0.1, Q.plastic("#f0a63a")), 0, 0.84, 0.24), Q.bolts("cap", 0.02, [[-0.42, 0.265, 0.4], [0.42, 0.265, 0.4], [-0.42, 0.265, -0.4], [0.42, 0.265, -0.4]], "y")); var g = new T.Group(); g.add(Q.bake(a)); return g; }
    function buyukRobot() { var g = new T.Group(), a = new T.Group(), r = M.robot("swerve", "#a92e26"); r.scale.setScalar(2.5); r.rotation.y = -PI / 2; g.add(r); [-0.5, 0.5].forEach(function (x) { a.add(put(Q.tube(0.13, 1.9, 0.13, { p: 0.16, c: "#c9c2c0" }), x, 0.45, -0.45), put(Q.tube(0.1, 1.35, 0.1, { p: 0.16, c: "#a5a0a2" }), x, 1.5, -0.32)); }); a.add(put(Q.tube(1.12, 0.13, 0.13, { p: 0.16, c: "#c9c2c0" }), 0, 2.3, -0.45), put(Q.tube(1.1, 0.1, 0.1, { p: 0.16, c: "#a5a0a2" }), 0, 2.82, -0.32), put(Q.tube(0.86, 0.12, 0.12, { p: 0.16, c: "#c9a04a" }), 0, 1.72, -0.2)); [-0.32, 0.32].forEach(function (x) { a.add(put(Q.plate(Q.rr(0.7, 0.34, 0.08), 0.03, Q.alu("#c9a04a")), x, 1.72, 0.14, 0, PI / 2)); }); [0, 1].forEach(function (i) { a.add(put(rod(0.075, 0.62, Q.rubber("#3b3436"), "x", 20), 0, 1.66 + i * 0.16, 0.2 + i * 0.16, 0, 0, PI / 2)); }); g.add(Q.bake(a)); return g; }
    [legoRobot, ortaRobot, buyukRobot].forEach(function (f, i) { var q = PR[i], w = [1.25, 1.75, 2.7][i], g = grup(p, q[4], 0, -0.85), al = E.mat("#5b6472", { roughness: 0.85 }), r = f(), e = kart(Math.max(1.5, w * 0.82), 0.36, { px: 420, yazi: q[0], b: 0.72 }); g.add(Q.plate(Q.rr(w, i === 2 ? 2.5 : w, 0.1), 0.05, al)); g.children[0].rotation.x = -PI / 2; g.children[0].position.y = 0.025; r.position.y = 0.05; g.add(r); e.position.set(0, 0.17, 1.28 + (i === 2 ? 0.14 : 0)); e.rotation.x = -0.4; g.add(e); D.push({ g: g, al: al, u: 0 }); });
    var ct = grup(p, 0, 0, 1.75), cy = baski(6.4, 0.86, 1500, { zemin: "#f1e7cf" }); ct.add(R(6.6, 0.12, 0.98, 0.05, Q.wood("#c49a63"))); cy.rotation.x = -PI / 2; cy.position.y = 0.125; ct.add(cy); ct.rotation.x = 0.32; ct.position.y = 0.14;
    cy.userData.ciz(1, function (x, w, h) { var f = w / 6.4, X = function (v) { return (X0 + (v - 4) * DX + 3.2) * f; }; PR.forEach(function (q, i) { x.fillStyle = q[3]; x.fillRect(X(q[1]), h * (0.05 + i * 0.165), X(q[2]) - X(q[1]), h * 0.145); }); for (var y = 4; y <= 18; y++) { x.fillStyle = YAZI; x.fillRect(X(y) - 2, h * 0.55, 4, h * 0.14); yaz(x, String(y), X(y), h * 0.83, h * 0.24); } });
    var im = grup(ct, X0, 0.13, 0); im.add(put(box(0.05, 0.05, 0.9, Q.plastic("#1b1718")), 0, 0, 0), put(rod(0.04, 0.3, Q.steel(), "y", 14), 0, 0.15, -0.44), put(E.mesh(new T.SphereGeometry(0.14, 22, 16), Q.plastic(KIRMIZI)), 0, 0.38, -0.44)); dokun(im, 0.6, 0.7, 1.2, 0, 0.25, 0);
    k.ad("yaş", 0, 0.75, -0.44, im); function acik() { return PR.filter(function (q) { return S.yas >= q[1] && S.yas <= q[2]; }); }
    return {
      states: { masa: { cam: [0.5, 4.2, 8.6], look: [0, 1, 0] }, adli: { cam: [0.5, 4.2, 8.6], look: [0, 1, 0] } }, durum: { adli: { ad: 1 } }, ilk: { yas: 4 }, sifir: function () { im.position.x = X0; },
      update: function (t, dt) { im.position.x = damp(im.position.x, X0 + (S.yas - 4) * DX, 14, dt); PR.forEach(function (q, i) { var d = D[i], h = S.yas >= q[1] && S.yas <= q[2] ? 1 : 0; d.u = damp(d.u, h, k.hiz, dt); d.al.color.copy(K.col("#5b6472")).lerp(K.col(q[3]), d.u); }); },
      olc: function () { var a = acik(); return [{ k: "acik", ad: "Bu yaşta açık program", v: a.length, h: 0, en: 0, cok: 3 }, { k: "yas", ad: "Yaş", v: S.yas, h: 0, en: 4, cok: 18 }, { k: "program", ad: "En yeni açılan", v: a.length ? a[a.length - 1][0] : "henüz yok" }]; },
      parca: { lego: D[0].g, tech: D[1].g, frc: D[2].g, cetvel: cy }, tutamak: [k.tut(im, "yas", "x", 0.028, 4, 18, 1)]
    };
  });

  /* 2. Yedek parça: komşu takımın motoru bozuk. Verirsen robotu sahaya çıkar; sonraki maçta senin ittifakındadır */
  sahne("yedek", function (k, S) {
    var g0 = grup(k.root), a = new T.Group(), i, SX = 1.15, SZ = -0.3, z = new T.Group(); 
    z.add(put(Q.plate(Q.rr(8.6, 4.7, 0.1), 0.1, Q.plastic("#c6beb4")), 0, 0.05, 0, -PI / 2), put(Q.plate(Q.rr(5.7, 3.7, 0.04), 0.03, E.mat("#565b63", { roughness: 1 })), SX, 0.115, SZ, -PI / 2)); [-1, 1].forEach(function (s) { z.add(put(box(5.7, 0.26, 0.06, Q.alu("#c9c2c0")), SX, 0.1, SZ + s * 1.85), put(box(0.07, 0.26, 3.7, Q.plastic(s < 0 ? KIRMIZI : MAVI)), SX + s * 2.85, 0.1, SZ), put(box(0.03, 0.004, 3.5, Q.plastic("#f4efe6")), SX + s * 0.9, 0.131, SZ)); }); z.add(put(box(0.05, 0.004, 3.5, Q.plastic("#f4efe6")), SX, 0.131, SZ)); g0.add(Q.bake(z));
    var ROB = []; function rob(renk) { var r = M.robot("swerve", renk), g = new T.Group(); r.scale.setScalar(1.35); g.add(r); g0.add(g); return g; }
    var KR = "#b3312a", MV = "#2f62a8", YER = { k: [[-1.0, -1.15], [-1.35, 0.0], [-1.0, 1.15]], m: [[1.0, -1.15], [1.35, 0.0], [1.0, 1.15]] };
    var sen = rob(KR), k2 = rob(KR), k3 = rob(KR), m1 = rob(MV), m2 = rob(MV), kmM = rob(MV), kmK = rob(KR); function bayrak(p, renk, yazi) { var g = grup(p, -0.15, 0.3, 0), kk = kart(0.86, 0.34, { px: 260, zemin: renk, t: 0.02, yazi: yazi, b: 0.8 }); g.add(put(rod(0.015, 0.95, Q.steel(), "y", 8), 0, 0.45, 0)); kk.position.set(0, 0.95, 0.02); g.add(kk); return { g: g, k: kk }; }
    var bs = bayrak(sen, SARI, "sen"), bk1 = bayrak(kmM, KAGIT, "komşu"), bk2 = bayrak(kmK, KAGIT, "komşu");
    var tz = grup(g0, -3.05, 0.1, -0.95), b = new T.Group(); b.add(put(box(1.75, 0.08, 1.45, Q.wood("#d9c19a")), 0, 0.55, 0)); Q.corners(0.78, 0.62, 0).forEach(function (q) { b.add(put(box(0.07, 0.56, 0.07, Q.steel("#4a4346")), q[0], 0, q[2])); }); b.add(put(box(1.5, 0.05, 0.05, Q.steel("#4a4346")), 0, 0.15, 0.62)); tz.add(Q.bake(b));
    var kt = grup(g0, -3.05, 0.1, 1.15, 0.12), c = new T.Group(); [[1.5, 0.45, 0.04, 0, 0.5], [1.5, 0.45, 0.04, 0, -0.5]].forEach(function (q) { c.add(put(box(q[0], q[1], q[2], Q.plastic("#8f2a26")), q[3], 0, q[4])); }); c.add(put(box(0.04, 0.45, 1.04, Q.plastic("#8f2a26")), -0.75, 0, 0), put(box(0.04, 0.45, 1.04, Q.plastic("#8f2a26")), 0.75, 0, 0), put(box(1.5, 0.05, 1.0, Q.plastic("#6b1f1c")), 0, 0, 0)); kt.add(Q.bake(c)); var ke = kart(1.1, 0.3, { px: 300, yazi: "Yedek motorlar", b: 0.78, t: 0.015 }); ke.position.set(0, 0.22, 0.535); kt.add(ke);
    var mt = [0, 1, 2].map(function (i) { var m = Q.motor(0.15, 0.4, { fins: 16, wires: 0, c: "#2f292c" }), g = new T.Group(); m.rotation.x = -PI / 2; g.add(m); g0.add(g); return g; }), bz = grup(tz, 0.5, 0.63, 0.45), bm = Q.motor(0.15, 0.4, { fins: 16, wires: 0, c: "#8a3a2a" }); bm.rotation.set(0, 0.9, 0); bm.position.y = 0.15; bz.add(bm); var by = kart(0.62, 0.26, { px: 220, zemin: KIRMIZI, renk: "#fff", yazi: "yandı", t: 0.015, b: 0.8 }); by.position.set(0, 0.45, 0.1); bz.add(by, put(rod(0.012, 0.3, Q.steel(), "y", 8), 0, 0.3, 0.08));
    var u = 0, w = 0, mn = baski(1.9, 0.5, 420, { zemin: "#22252c", isik: 1 }), mk = grup(g0, SX, 0.1, SZ - 2.0); mk.add(put(box(2.0, 0.6, 0.08, Q.plastic("#1b1718")), 0, 1.0, -0.05), put(box(0.08, 1.05, 0.08, Q.steel("#4a4346")), -0.8, 0, -0.05), put(box(0.08, 1.05, 0.08, Q.steel("#4a4346")), 0.8, 0, -0.05), mn); mn.position.set(0, 1.3, 0.0); dokun(g0, 8.6, 2.0, 4.7, 0, 1.0, 0);
    k.ad("senin yedek kutun", 0, 1.0, 0, kt); k.ad("komşunun tezgâhı", 0, 1.7, 0, tz);
    function koy(o, y, r) { o.position.set(SX + y[0], 0.13, SZ + y[1]); o.rotation.y = r; }
    return {
      states: { saha: { cam: [-0.6, 6.2, 8.4], look: [0, 0.3, 0] }, adli: { cam: [-0.6, 6.2, 8.4], look: [0, 0.3, 0] } }, durum: { adli: { ad: 1 } }, ilk: { ver: 0, mac: 1 }, sifir: function () { u = S.ver ? 1 : 0; w = u; },
      update: function (t, dt) { u = clamp(u + (S.ver ? 1 : -1) * dt * (k.az ? 9 : 1.3), 0, 1); w = clamp(w + (S.ver && u >= 1 ? 1 : S.ver ? 0 : -9) * dt * (k.az ? 9 : 1.1), 0, 1); var e = K.ease.io(u), q = K.ease.io(w), son = S.mac === 2;
        koy(sen, YER.k[0], 0); koy(k2, YER.k[1], 0); koy(m1, YER.m[0], PI); koy(m2, YER.m[1], PI); k3.visible = !son; if (!son) koy(k3, YER.k[2], 0); if (son) { k3.visible = true; k3.children[0].visible = true; }
        /* ikinci maçta komşu kırmızıya geçer; kırmızının üçüncü robotu mavide oynar */ m3g(son); var km = son ? kmK : kmM, H = son ? YER.k[2] : YER.m[2]; kmM.visible = !son; kmK.visible = son; km.position.set(lerp(-3.15, SX + H[0], q), lerp(0.73, 0.13, q) + Math.sin(q * PI) * 0.6, lerp(-1.1, SZ + H[1], q)); km.rotation.y = lerp(-0.6, son ? 0 : PI, q); bk1.g.rotation.y = -kmM.rotation.y; bk2.g.rotation.y = -kmK.rotation.y; bz.visible = u < 0.5;
        mt.forEach(function (m, i) { var A = [-3.5 + i * 0.45, 0.36, 1.15]; if (i === 2) { m.position.set(lerp(A[0], -2.75, e), lerp(A[1], 1.05, e) + Math.sin(e * PI) * 0.9, lerp(A[2], -0.95, e)); m.visible = w < 0.02 || u < 1; } else m.position.set(A[0], A[1], A[2]); });
        var n = S.ver ? 3 : 2; mn.userData.ciz(S.mac + "" + S.ver, function (x, W, h) { x.fillStyle = KR; x.fillRect(0, h * 0.46, W / 2, h); x.fillStyle = MV; x.fillRect(W / 2, h * 0.46, W / 2, h); yaz(x, S.mac + ". maç", W / 2, h * 0.24, h * 0.34, { renk: "#fff" }); yaz(x, (son ? n : 3) + " robot", W * 0.25, h * 0.73, h * 0.32, { renk: "#fff" }); yaz(x, (son ? 3 : n) + " robot", W * 0.75, h * 0.73, h * 0.32, { renk: "#fff" }); });
        function m3g(s) { if (!m3) { m3 = rob(MV); } m3.visible = s; koy(m3, YER.m[2], PI); if (s) k3.visible = false; } },
      olc: function () { var n = S.ver ? 3 : 2; return [{ k: "sen", ad: "Senin ittifakın", v: S.mac === 2 ? n : 3, b: "robot", h: 0, en: 0, cok: 3 }, { k: "karsi", ad: "Karşı ittifak", v: S.mac === 2 ? 3 : n, b: "robot", h: 0, en: 0, cok: 3 }, { k: "komsu", ad: "Komşu takım", v: (S.mac === 2 ? "senin ittifakında" : "rakibin") }, { k: "yedek", ad: "Kutunda", v: S.ver ? 2 : 3, b: "motor", h: 0, en: 0, cok: 3 }]; },
      parca: { kutu: kt, tezgah: tz, sen: sen }, tutamak: []
    }; var m3;
  });

  /* 3. Etkinlik çantası: yedi göz. Deneme seti çoğaldıkça her öğrencinin eli modele daha uzun değer */
  sahne("canta", function (k, S) {
    var p = masa(k.root, 7.2, 4.6), C = grup(p, -1.7, 0, 0.5), a = new T.Group(), i, W = 3.3, Dp = 1.9, ka = grup(C, 0, 0.62, -Dp / 2), seritler = [], ku = [], kp = 1;
    a.add(put(box(W, 0.08, Dp, Q.plastic("#2f3438")), 0, 0, 0)); [-1, 1].forEach(function (s) { a.add(put(box(W, 0.6, 0.08, Q.plastic("#2f3438")), 0, 0, s * Dp / 2), put(box(0.08, 0.6, Dp, Q.plastic("#2f3438")), s * W / 2, 0, 0), put(box(W + 0.1, 0.06, 0.12, Q.alu("#c9c2c0")), 0, 0.56, s * Dp / 2), put(box(0.12, 0.06, Dp + 0.1, Q.alu("#c9c2c0")), s * W / 2, 0.56, 0), put(R(0.26, 0.2, 0.05, 0.03, Q.steel()), s * 0.95, 0.38, Dp / 2 + 0.06)); }); a.add(put(box(W - 0.1, 0.14, Dp - 0.1, Q.rubber("#55595e")), 0, 0.07, 0)); C.add(Q.bake(a));
    var ks = new T.Group(); ks.add(put(box(W + 0.06, 0.22, Dp + 0.06, Q.plastic("#2f3438")), 0, 0, Dp / 2), put(box(W - 0.2, 0.02, Dp - 0.2, Q.rubber("#55595e")), 0, -0.02, Dp / 2)); ka.add(Q.bake(ks));
    function yer(n) { return [-1.2 + (n % 4) * 0.8, 0.21, n < 4 ? -0.45 : 0.45]; }
    for (i = 0; i < 5; i++) { var g = new T.Group(), b = new T.Group(); b.add(R(0.68, 0.36, 0.74, 0.05, Q.plastic("#f0f0ec")), put(R(0.7, 0.07, 0.76, 0.05, Q.plastic(SARI)), 0, 0.34, 0), put(box(0.3, 0.03, 0.06, Q.plastic("#1b1718")), 0, 0.41, 0)); g.add(Q.bake(b)); C.add(g); ku.push({ g: g, u: 0 }); }
    var rb = grup(C), r = M.robot("swerve", "#a92e26"); r.scale.setScalar(1.7); r.position.y = 0; rb.add(r); var gz = grup(C), gm1 = new T.Group(); [-0.16, 0.16].forEach(function (x) { gm1.add(put(Q.lathe([[0.15, -0.05], [0.17, 0], [0.15, 0.08], [0.13, 0.08], [0.13, 0]], Q.plastic("#1b1718"), 26, "z"), x, 0.18, 0, PI / 2 - 0.5), put(rod(0.13, 0.02, E.mat("#9fd0e6", { roughness: 0.1 }), "z", 24), x, 0.19, 0.02, PI / 2 - 0.5)); }); gm1.add(put(E.mesh(new T.TorusGeometry(0.3, 0.03, 8, 30, PI), Q.rubber()), 0, 0.1, -0.05, -PI / 2)); gz.add(Q.bake(gm1));
    var df = grup(C), d1 = kart(0.62, 0.8, { px: 260, t: 0.07, govde: "#22324a", zemin: "#22324a", yazi: "Katılım|defteri", renk: "#fff", b: 0.8 }); d1.rotation.x = -PI / 2; d1.position.y = 0.06; df.add(d1, put(rod(0.025, 0.7, Q.plastic(KIRMIZI), "z", 10), 0.36, 0.06, 0, PI / 2));
    /* öğrenci tahtası: 30 pim, sarı olan o an deneyen */ var Tb = grup(p, 2.15, 0, 0.35), t1 = new T.Group(), pg = E.smooth(new T.LatheGeometry([[0, 0], [0.09, 0], [0.09, 0.05], [0.055, 0.12], [0.05, 0.27], [0, 0.27]].map(function (q) { return new T.Vector2(q[0], q[1]); }), 16)), pim = cok(Tb, pg, new T.MeshStandardMaterial({ roughness: 0.5 }), 30, [[-1.1, 0, -1], [1.1, 0.5, 1]]), bas = cok(Tb, new T.SphereGeometry(0.1, 16, 12), new T.MeshStandardMaterial({ roughness: 0.45 }), 30); t1.add(R(2.5, 0.12, 2.15, 0.08, Q.wood("#b98d58"))); Tb.add(Q.bake(t1)); var et = kart(2.3, 0.4, { px: 520 }); et.position.set(0, 0.2, 1.32); et.rotation.x = -0.45; Tb.add(et);
    for (i = 0; i < 30; i++) { var X = -0.95 + (i % 6) * 0.38, Z = -0.82 + Math.floor(i / 6) * 0.41; pim.userData.koy(i, X, 0.12, Z); bas.userData.koy(i, X, 0.44, Z); pim.setColorAt(i, K.col("#e8e2d8")); bas.setColorAt(i, K.col("#e8e2d8")); } pim.userData.bitti(); bas.userData.bitti();
    k.ad("çanta: 7 göz", 0, 2.4, -0.9, C); k.ad("30 öğrenci", 0, 1.0, -0.6, Tb);
    function dolu() { return S.kit + (S.robot ? 3 : 0) + (S.gozluk ? 1 : 0) + (S.defter ? 1 : 0); } function sure() { return (S.robot ? 30 : 40) * Math.min(30, S.kit * 3) / 30; } function durum() { return dolu() > 7 ? "kapanmıyor" : !S.kit ? "yalnız izlerler" : !S.gozluk ? "gözlük eksik" : !S.defter ? "defter eksik" : "hazır"; }
    function hedefler() { var n = 0, o = {}; if (S.robot) { o.r = [-0.72 + 0.12, 0.2, -0.1]; } var bos = S.robot ? [2, 3, 6, 7, 5, 4, 8, 9] : [0, 1, 2, 3, 4, 5, 6, 7]; if (S.robot) bos = [2, 3, 6, 7, 10, 11, 12, 13]; function al() { var b = bos[n++]; return b < 8 ? yer(b) : [0.45 + (b % 2) * 0.8, 0.68, -0.4 + (b > 11 ? 0.8 : 0)]; } o.k = []; for (var i = 0; i < S.kit; i++) o.k.push(al()); if (S.gozluk) o.g = al(); if (S.defter) o.d = al(); return o; }
    function git(o, h, dis, dt) { var q = o.userData, v = h || dis; if (!q.p) q.p = v.slice(); for (var i = 0; i < 3; i++) q.p[i] = damp(q.p[i], v[i], k.hiz, dt); var m = Math.hypot(q.p[0] - v[0], q.p[2] - v[2]); o.position.set(q.p[0], q.p[1] + Math.min(0.9, m * 0.6), q.p[2]); }
    return {
      states: { masa: { cam: [0.3, 5.0, 8.0], look: [0, 0.6, 0] }, adli: { cam: [0.3, 5.0, 8.0], look: [0, 0.6, 0] } }, durum: { adli: { ad: 1 } }, ilk: { kit: 1, robot: 1, gozluk: 0, defter: 0 }, sifir: function () { ku.map(function (q) { return q.g; }).concat([rb, gz, df]).forEach(function (o) { o.userData.p = null; }); kp = 1; },
      deg: function () { var n = Math.min(30, S.kit * 3), i; for (i = 0; i < 30; i++) { var c = K.col(i < n ? "#f2a01c" : "#e8e2d8"); pim.setColorAt(i, c); bas.setColorAt(i, c); } pim.instanceColor.needsUpdate = bas.instanceColor.needsUpdate = true; et.userData.yaz("aynı anda deneyen " + n + " / 30", YAZI, 0.62); },
      update: function (t, dt) { var h = hedefler(); ku.forEach(function (q, i) { git(q.g, h.k[i], [-1.2 + i * 0.8, 0, -2.0], dt); q.g.rotation.y = 0; }); git(rb, h.r, [4.0, 0, -2.0], dt); git(gz, h.g, [1.95, 0, 1.4 - 0.4], dt); git(df, h.d, [-1.2, 0, 1.36], dt); if (!S.defter) df.position.y = Math.max(0, df.position.y); ka.rotation.x = -1.75; },
      olc: function () { return [{ k: "elde", ad: "Öğrenci başına deneme", v: sure(), b: "dk", h: 0, en: 0, cok: 20 }, { k: "dolu", ad: "Dolu göz", v: dolu(), b: "/ 7", h: 0, en: 0, cok: 10 }, { k: "durum", ad: "Çanta", v: durum() }]; },
      parca: { set: ku[0].g, robot: rb, gozluk: gz, defter: df, ogrenci: Tb }, tutamak: []
    };
  });

  /* saydam kanallar: her kanalda yığılan bilye ya da kart. o: {n, kol, sut, w, h, kart}; hedef(dizi) kanal başına adet */
  function kanallar(p, o) {
    var n = o.n, kol = o.kol, w = o.w, r = o.kart ? 0 : w / (o.sut * 2), t = 0.082, X = function (c) { return (c - (kol - 1) / 2) * (w + 0.1); }, geo = o.kart ? Q.box(w * 0.8, t * 0.8, 0.5, Q.plastic("#fff"), 0.01).geometry : new T.SphereGeometry(r * 0.97, 18, 14), m = cok(p, geo, new T.MeshStandardMaterial({ roughness: o.kart ? 0.7 : 0.3 }), n), b = [], i, a = new T.Group(), top = kol * (w + 0.1) + 0.2;
    a.add(put(R(top, 0.16, 0.95, 0.06, Q.steel("#3f4a56")), 0, -0.16, 0)); for (i = 0; i <= kol; i++) a.add(put(box(0.05, o.h, 0.5, Q.alu("#d8d2d0")), X(i) - (w + 0.1) / 2, 0, 0)); a.add(put(box(top - 0.1, o.h, 0.03, Q.plastic("#dfe5ea")), 0, 0, -0.29)); p.add(Q.bake(a)); var cm = E.mesh(new T.BoxGeometry(top - 0.12, o.h, 0.02), cam(null, 0.12), 0, o.h / 2, 0.27); p.add(cm);
    for (i = 0; i < n; i++) b.push({ c: -1, u: 1, x: 0, y: 0, a: [0, 0], b: [0, 0] });
    function yer(c, s) { if (o.kart) return [X(c) + Math.sin(s * 5) * 0.012, s * t]; var sat = Math.floor(s / o.sut), k = s % o.sut; return [X(c) - w / 2 + r + k * 2 * r, r + sat * 2 * r]; }
    var q = { m: m, X: X, hazne: function (i) { return o.hazne ? o.hazne(i) : [0, o.h + 0.6]; }, hedef: function (d, renk, hemen) { /* yerinde kalabilen kalır, fazlası taşınır */
      var say = d.map(function () { return 0; }), bos = [], c, i; for (i = 0; i < n; i++) { c = b[i].c; if (c >= 0 && c < d.length && say[c] < d[c]) say[c]++; else bos.push(i); } bos.forEach(function (i) { for (c = 0; c < d.length; c++) if (say[c] < d[c]) { say[c]++; b[i].yc = c; return; } b[i].yc = -1; }); var sr = d.map(function () { return 0; });
      b.forEach(function (z, i) { var yeni = bos.indexOf(i) >= 0 ? z.yc : z.c, e = yeni < 0 ? q.hazne(i) : yer(yeni, sr[yeni]++); z.tas = yeni !== z.c; z.c = yeni; if (Math.abs(e[0] - z.b[0]) + Math.abs(e[1] - z.b[1]) > 1e-4) { z.a = [z.x, z.y]; z.b = e; z.u = 0; z.g = z.tas ? (i % 25) * 0.028 : 0; z.h = z.tas ? 1 : 0; } if (hemen) { z.u = 1; } if (renk) m.setColorAt(i, K.col(renk(yeni, i))); }); if (m.instanceColor) m.instanceColor.needsUpdate = true; },
      git: function (dt) { for (var i = 0; i < n; i++) { var z = b[i]; if (z.g > 0) z.g -= dt; else z.u = Math.min(1, z.u + dt * (k0 ? 9 : 1.25)); var e = K.ease.io(z.u), us = o.h + 0.25; z.x = lerp(z.a[0], z.b[0], z.h ? K.ease.io(clamp((z.u - 0.25) / 0.45, 0, 1)) : e); z.y = z.h && z.u < 1 ? (z.u < 0.3 ? lerp(z.a[1], Math.max(us, z.a[1]), K.ease.io(z.u / 0.3)) : z.u < 0.65 ? Math.max(us, z.a[1] < us ? us : lerp(z.a[1], us, (z.u - 0.3) / 0.35)) : lerp(us, z.b[1], Math.pow((z.u - 0.65) / 0.35, 2))) : lerp(z.a[1], z.b[1], e); m.userData.koy(i, z.x, z.y, z.c < 0 && o.hz ? 0 : 0); } m.userData.bitti(); } }, k0 = E.calm; return q;
  }

  /* 4. Etkinlik mi, etki mi: 100 katılımcı, ilgi puanı 1-5. Bilyeler önce ve sonra hangi kanalda? */
  sahne("etki", function (k, S) {
    var p = masa(k.root, 5.6, 3.2), kt = grup(p, 0, 0.16, 0), O = [10, 30, 36, 18, 6], V1 = { gosteri: [9, 28, 37, 19, 7], atolye: [2, 10, 26, 40, 22] }, R5 = ["#d8574c", "#e79a55", "#e9cf6a", "#9cc98a", "#4fa676"], kn, i, ib = grup(kt, 0, 0, 0.36), L = kart(4.6, 0.62, { px: 760 });
    kn = kanallar(kt, { n: 100, kol: 5, sut: 5, w: 0.8, h: 1.75, hazne: function (i) { return [-1.5 + (i % 20) * 0.158, 2.02 + Math.floor(i / 20) * 0.158]; } });
    /* üst hazne: ölçülmemiş katılımcılar */ var hz = new T.Group(); [-1, 1].forEach(function (s) { hz.add(put(box(0.05, 0.95, 0.42, Q.alu("#d8d2d0")), s * 1.66, 1.93, 0), put(box(0.09, 3.45, 0.09, Q.steel("#4a4346")), s * 2.28, -0.05, -0.34), put(box(0.7, 0.06, 0.06, Q.steel("#4a4346")), s * 1.98, 1.88, -0.25)); }); hz.add(put(box(3.36, 0.05, 0.42, Q.alu("#d8d2d0")), 0, 1.88, 0)); var hzz = Q.bake(hz); kt.add(hzz);
    for (i = 0; i < 5; i++) { var e = kart(0.72, 0.36, { px: 160, yazi: String(i + 1), zemin: R5[i], b: 0.95 }); e.position.set(kn.X(i), -0.02, 0.56); e.rotation.x = -0.3; kt.add(e); }
    ib.add(put(E.mesh(new T.ConeGeometry(0.1, 0.24, 4), Q.plastic(KIRMIZI)), 0, 2.02, 0, PI), put(box(0.03, 1.85, 0.02, Q.plastic(KIRMIZI)), 0, 0.1, 0)); L.position.set(0, 3.28, -0.26); kt.add(L); k.ad("ortalama", 0, 2.25, 0, ib);
    function ort(d) { return d.reduce(function (t, n, i) { return t + n * (i + 1); }, 0) / 100; } function dag() { return S.an ? V1[S.tur] : S.on ? O : null; } function deg() { return S.on ? ort(V1[S.tur]) - ort(O) : null; }
    return {
      states: { masa: { cam: [0.4, 2.8, 7.4], look: [0, 1.4, 0] }, adli: { cam: [0.4, 2.8, 7.4], look: [0, 1.4, 0] } }, durum: { adli: { ad: 1 } }, ilk: { tur: "gosteri", on: 1, an: 0 }, sifir: function () { ib.position.x = 0; },
      deg: function (id) { var d = dag(); kn.hedef(d || [0, 0, 0, 0, 0], function (c) { return c < 0 ? "#cfc9c4" : R5[c]; }, id == null); L.userData.yaz((S.an ? (S.tur === "atolye" ? "Atölyeden sonra" : "Gösteriden sonra") : S.on ? "Etkinlikten önce" : "Önce: ölçülmedi"), YAZI, 0.62); ib.visible = !!d; },
      update: function (t, dt) { kn.git(dt); var d = dag(); if (d) ib.position.x = damp(ib.position.x, (ort(d) - 3) * 0.9, k.hiz / 2, dt); },
      olc: function () { var d = dag(), f = deg(); return [{ k: "degisim", ad: "Değişim", v: !S.an ? "daha bitmedi" : f == null ? "bilinmiyor" : f, b: S.an && f != null ? "puan" : "", h: 1, en: 0, cok: 2 }, { k: "ort", ad: "İlgi ortalaması", v: d ? ort(d) : "ölçülmedi", h: 1, en: 1, cok: 5 }, { k: "kisi", ad: "Katılımcı", v: 100, h: 0, en: 0, cok: 100 }]; },
      parca: { ibre: ib, hazne: hzz }, tutamak: []
    };
  });

  /* 5. Grafik: iki sütun aynı, eksenin başladığı yer değişir. Yanda sıfırdan başlayan küçük grafik */
  sahne("grafik", function (k, S) {
    var P = pano(k.root, 3.9, 3.6, { x: -1.35, y: 0.4 }), ic = P.userData.ic, P2 = pano(k.root, 2.0, 2.3, { x: 2.15, y: 0.4, z: 0.3 }), i2 = P2.userData.ic, H = 2.55, Y0 = -1.32, ek = baski(3.8, 3.5, 900, { zemin: "#f6f3ec" }), e2 = baski(1.92, 2.22, 480, { zemin: "#f6f3ec" }), su = [], s2 = [], V0 = { giris: [96, 104], kisi: [80, 62] }, tb = 0; ek.position.z = e2.position.z = 0.004; ic.add(ek); i2.add(e2);
    function sutun(par, w, renk) { var m = E.mesh(new T.BoxGeometry(w, 1, 0.26).translate(0, 0.5, 0.13), Q.plastic(renk)); par.add(m); return m; } [["#7f9fc9"], [SARI]].forEach(function (q, i) { su.push(sutun(ic, 0.85, q[0])); s2.push(sutun(i2, 0.42, q[0])); su[i].position.set(-0.35 + i * 1.3, Y0, 0.01); s2[i].position.set(-0.2 + i * 0.65, -0.78, 0.01); }); ic.add(put(box(3.2, 0.05, 0.34, Q.steel("#4a4346")), 0.25, Y0 - 0.05, 0.17)); i2.add(put(box(1.5, 0.04, 0.32, Q.steel("#4a4346")), 0.12, -0.82, 0.16));
    var kl = grup(ic, 1.72, Y0, 0.2); kl.add(put(R(0.44, 0.2, 0.2, 0.05, Q.plastic(KIRMIZI)), 0, -0.1, 0), put(box(0.05, 0.02, 0.05, Q.steel()), 0, 0.1, 0)); dokun(kl, 0.8, 0.6, 0.4);
    k.ad("eksenin başı", 0, -0.42, 0.2, kl); k.ad("sıfırdan başlayan", 0, 1.45, 0.1, i2);
    function d() { return V0[S.say]; } function h(v) { return Math.max(0.004, (v - tb) / (120 - tb)); }
    return {
      states: { pano: { cam: [0.6, 2.8, 8.6], look: [0, 2.0, 0] }, adli: { cam: [0.6, 2.8, 8.6], look: [0, 2.0, 0] } }, durum: { adli: { ad: 1 } }, ilk: { taban: 90, tam: 0, say: "giris" }, sifir: function () { tb = Math.min(S.taban, S.say === "kisi" ? 60 : 90); },
      deg: function () { P2.visible = !!S.tam; },
      update: function (t, dt) { var th = Math.min(S.taban, S.say === "kisi" ? 60 : 90); tb = Math.abs(th - tb) < 0.05 ? th : damp(tb, th, k.hiz, dt); var v = d(), T0 = Math.round(tb * 10) / 10; su.forEach(function (m, i) { m.scale.y = h(v[i]) * H; s2[i].scale.y = v[i] / 120 * 1.62; });
        ek.userData.ciz([T0, S.say].join(), function (x, w, hh) { var f = w / 3.8, X = function (q) { return (q + 1.9) * f; }, Y = function (q) { return (1.75 - q) * f; }, adm = (120 - T0) > 70 ? 20 : (120 - T0) > 45 ? 10 : 5, q; yaz(x, S.say === "kisi" ? "Farklı kişi" : "Kapıdan giriş", X(0.3), Y(1.52), 0.26 * f); for (q = Math.ceil(T0 / adm) * adm; q <= 120; q += adm) { var y = Y(Y0 + (q - T0) / (120 - T0) * H); x.fillStyle = "#d5cdc0"; x.fillRect(X(-1.05), y - 1, 2.75 * f, 3); yaz(x, String(q), X(-1.15), y - (q - T0 < 1 ? 0.09 * f : 0), 0.17 * f, { hiza: "right" }); } yaz(x, "2025", X(-0.35), Y(Y0 - 0.25), 0.21 * f); yaz(x, "2026", X(0.95), Y(Y0 - 0.25), 0.21 * f); if (T0 > 0) yaz(x, "eksen " + Math.round(T0) + "’dan başlıyor", X(0.3), Y(1.24), 0.15 * f, { renk: "#a92e26" }); });
        e2.userData.ciz(S.say, function (x, w, hh) { var f = w / 1.92, X = function (q) { return (q + 0.96) * f; }, Y = function (q) { return (1.11 - q) * f; }; [0, 40, 80, 120].forEach(function (q) { var y = Y(-0.78 + q / 120 * 1.62); x.fillStyle = "#d5cdc0"; x.fillRect(X(-0.55), y - 1, 1.4 * f, 2); yaz(x, String(q), X(-0.6), y, 0.13 * f, { hiza: "right" }); }); yaz(x, "0’dan", X(0.12), Y(0.99), 0.17 * f); yaz(x, "2025", X(-0.2), Y(-0.97), 0.15 * f); yaz(x, "2026", X(0.45), Y(-0.97), 0.15 * f); }); kl.position.y = Y0; },
      olc: function () { var v = d(), t = Math.min(S.taban, S.say === "kisi" ? 60 : 90); return [{ k: "gorunen", ad: "Sütunlar arasında görünen", v: (v[1] - t) / (v[0] - t), b: "kat", h: 2, en: 0, cok: 2.5 }, { k: "gercek", ad: "Gerçek oran", v: v[1] / v[0], b: "kat", h: 2, en: 0, cok: 2.5 }, { k: "taban", ad: "Eksenin başı", v: t, h: 0, en: 0, cok: 90 }]; },
      parca: { eksen: kl, sutun25: su[0], sutun26: su[1] }, tutamak: [k.tut(kl, "taban", "y", 0.35, 0, 90, 5)]
    };
  });

  /* 6. Anket: 24 cevap kartı soruya göre bölmelere dağılır */
  sahne("anket", function (k, S) {
    var p = masa(k.root, 6.0, 3.4), kt = grup(p, 0, 0.16, 0.1), kn = kanallar(kt, { n: 24, kol: 5, w: 0.86, h: 2.0, kart: 1, hazne: function (i) { return [0, 2.35 + i * 0.03]; } }), SK = kart(5.0, 0.74, { px: 900, t: 0.05 }), et = [], i, a = new T.Group();
    var SR = { begeni: ["Beğendin mi?", ["Evet", "Hayır", "", "", ""], [22, 2, 0, 0, 0], [23, 1, 0, 0, 0]], puan: ["Kaç puan verirsin?", ["1", "2", "3", "4", "5"], [1, 3, 9, 8, 3], [0, 2, 6, 10, 6]], zorluk: ["En çok nerede zorlandın?", ["Kablo", "Kod", "Süre", "Ses", "Hiçbiri"], [11, 5, 3, 1, 4], [2, 5, 3, 1, 13]] };
    [-1, 1].forEach(function (s) { a.add(put(box(0.09, 3.35, 0.09, Q.steel("#4a4346")), s * 2.36, -0.05, -0.34)); }); kt.add(Q.bake(a)); SK.position.set(0, 2.95, -0.27); kt.add(SK); for (i = 0; i < 5; i++) { var e = kart(0.84, 0.36, { px: 240 }); e.position.set(kn.X(i), -0.02, 0.56); e.rotation.x = -0.3; kt.add(e); et.push(e); }
    var ps = grup(p, 2.35, 0, 1.25), pu = kart(0.0 + 1.1, 0.5, { px: 300, zemin: YESIL, yazi: "kablo renkleri|etiketlendi", b: 0.85 }); pu.rotation.x = -PI / 2; pu.position.y = 0.025; ps.add(pu);
    function dag() { return SR[S.soru][S.duzelt ? 3 : 2]; } k.ad("bir kart, bir öğrenci", 0, 2.2, 0.3, kt);
    return {
      states: { masa: { cam: [0.4, 3.0, 7.6], look: [0, 1.5, 0] }, adli: { cam: [0.4, 3.0, 7.6], look: [0, 1.5, 0] } }, durum: { adli: { ad: 1 } }, ilk: { soru: "begeni", duzelt: 0 }, sifir: function () { kn.hedef([0, 0, 0, 0, 0], null, 1); kn.git(0.01); },
      deg: function (id) { var q = SR[S.soru], d = dag(), m = Math.max.apply(null, d); if (id === "soru") { kn.hedef([0, 0, 0, 0, 0], null, 0); } kn.hedef(d, function (c) { return S.soru === "zorluk" ? (c === 4 ? "#7dbb8f" : d[c] === m ? "#e5683f" : "#e9b45a") : "#a9c3e6"; }, 0); SK.userData.yaz(q[0], YAZI, 0.62); et.forEach(function (e, i) { e.visible = !!q[1][i]; if (q[1][i]) e.userData.yaz(q[1][i], YAZI, 0.72); }); ps.visible = !!S.duzelt; },
      update: function (t, dt) { kn.git(dt); },
      olc: function () { var d = dag(), m = Math.max.apply(null, d); return [{ k: "ipucu", ad: "Düzeltilecek yer", v: S.soru !== "zorluk" ? "görünmüyor" : S.duzelt ? "kod" : "kablo bağlama" }, { k: "zorlanan", ad: "Kabloda zorlanan", v: S.soru === "zorluk" ? d[0] : "bilinmiyor", h: 0, en: 0, cok: 24 }, { k: "pay", ad: "En dolu bölme", v: m / 24 * 100, b: "%", h: 0, en: 0, cok: 100 }]; },
      parca: { soru: SK, kablo: et[0] }, tutamak: []
    };
  });

  /* 7. Devam: altı hafta, her hafta 40 yuva. Boş kalan yuva dönmeyen öğrenci, sarı pim yeni gelen */
  sahne("devam", function (k, S) {
    var p = masa(k.root, 8.2, 3.9), D0 = [40, 38, 36, 20, 16, 12], D1 = [40, 38, 36, 34, 32, 30], B = [], i, j, g = E.smooth(new T.LatheGeometry([[0, 0], [0.055, 0], [0.055, 0.14], [0.03, 0.17], [0.075, 0.21], [0.09, 0.27], [0.07, 0.33], [0, 0.35]].map(function (q) { return new T.Vector2(q[0], q[1]); }), 16)), pm = cok(p, g, E.mat("#f1ece2", { roughness: 0.45 }), 240, [[-3.8, 0, -1.2], [3.8, 0.8, 1.2]]), yn = cok(p, g.clone(), E.mat("#f2a01c", { roughness: 0.45 }), 240, [[-3.8, 0, -1.2], [3.8, 0.8, 1.2]]), im = grup(p, 0, 0, 0), v = [], X = function (i) { return -3.25 + i * 1.3; }, Z = function (s) { return -0.98 + s * 0.245; };
    var yk = new T.MeshStandardMaterial({ color: K.col("#4b3a2a"), roughness: 1 }), dl = new T.CircleGeometry(0.062, 14); dl.rotateX(-PI / 2);
    for (i = 0; i < 6; i++) { var b = grup(p, X(i), 0, 0), a = new T.Group(), e = kart(1.12, 0.62, { px: 320 }); a.add(R(1.16, 0.2, 2.16, 0.06, Q.wood("#a9763f"))); a.children[0].position.z = -0.12; for (j = 0; j < 40; j++) { var h = new T.Mesh(dl, yk); h.position.set(-0.42 + (j % 5) * 0.21, 0.203, Z(Math.floor(j / 5))); a.add(h); } b.add(Q.bake(a)); e.position.set(0, 0.27, 1.3); e.rotation.x = -0.42; b.add(e); B.push({ g: b, e: e }); v.push(40); }
    [-1, 1].forEach(function (s) { im.add(put(box(0.045, 0.07, 2.92, Q.plastic(KIRMIZI)), s * 0.622, 0, 0.17), put(box(1.29, 0.07, 0.05, Q.plastic(KIRMIZI)), 0, 0, 0.17 + s * 1.46)); });
    function dz() { return S.saat ? D1 : D0; } k.ad("dönen", -0.3, 0.95, 0, B[2].g); k.ad("yeni gelen: sarı", 0, 1.35, 0, B[4].g);
    return {
      states: { masa: { cam: [0, 5.2, 8.2], look: [0, 0.3, 0] }, adli: { cam: [0, 5.2, 8.2], look: [0, 0.3, 0] } }, durum: { adli: { ad: 1 } }, ilk: { hafta: 1, saat: 0, yeni: 0 }, sifir: function () { v = dz().slice(); im.position.x = X(0); },
      deg: function () { B.forEach(function (b, i) { b.e.userData.yaz(i + 1 + ". hafta|" + (i > 2 && !S.saat ? "Cuma 19.00" : "Çarş. 16.00"), YAZI, 0.8); }); },
      update: function (t, dt) { var d = dz(), a = 0, c = 0, i, j; for (i = 0; i < 6; i++) { v[i] = damp(v[i], d[i], k.hiz, dt); var n = Math.round(v[i]); for (j = 0; j < 40; j++) { var x = X(i) - 0.42 + (j % 5) * 0.21, z = Z(Math.floor(j / 5)); if (j < n) pm.userData.koy(a++, x, 0.17, z); else if (S.yeni) yn.userData.koy(c++, x, 0.17, z); } } pm.userData.bitti(a); yn.userData.bitti(c); im.position.x = damp(im.position.x, X(S.hafta - 1), k.hiz, dt); },
      olc: function () { var d = dz(), h = S.hafta - 1; return [{ k: "oran", ad: "Devam oranı", v: d[h] / 40 * 100, b: "%", h: 0, en: 0, cok: 100 }, { k: "donen", ad: "O hafta dönen", v: d[h], b: "/ 40", h: 0, en: 0, cok: 40 }, { k: "kayip", ad: "O hafta kaybedilen", v: h ? d[h - 1] - d[h] : 0, h: 0, en: 0, cok: 16 }, { k: "toplam", ad: "Salondaki toplam", v: S.yeni ? 40 : d[h], h: 0, en: 0, cok: 40 }]; },
      parca: { hafta1: B[0].g, hafta2: B[1].g, hafta3: B[2].g, hafta4: B[3].g, hafta5: B[4].g, hafta6: B[5].g }, tutamak: []
    };
  });
})();
