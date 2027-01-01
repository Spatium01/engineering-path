/* Strateji derslerinin modelleri. Saha geneldir, belli bir yılın oyunu değildir; sayılar örnektir. Katalog: sahne-strategy.md */
(function () {
  "use strict";
  var FRC = window.FRC, T = window.THREE, Q = window.Parts, E = window.EP, K = FRC.K, PI = Math.PI; if (!T || !K || !Q) return;
  var put = Q.put, box = Q.box, rod = Q.rod, G = E.group, R = E.rbox, clamp = K.clamp, damp = K.damp, lerp = K.lerp;
  var KIRMIZI = "#c8322b", MAVI = "#3f78bd", KOYU = "#2a2628", SARI = "#fbbf24", YESIL = "#7fb795", AK = "#f5f4f4";
  function grup(p, x, y, z, ry) { var g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); g.rotation.y = ry || 0; if (p) p.add(g); return g; }
  function ekle(p) { for (var i = 1; i < arguments.length; i++) p.add(arguments[i]); return p; }
  function sayi(v, h) { return v.toFixed(h || 0).replace(".", ","); }
  function mm(renk, o) { return E.mat(renk, Object.assign({ roughness: 0.6 }, o)); }

  /* ===== çatı: ayarlar S içinde, her adımda başlangıca döner; adlar "ad" ayarıyla açılıp kapanır ===== */
  function sahne(ad, kur) {
    FRC.scene(ad, function (c) {
      var S = { ad: 0 }, adlar = [], s = grup(c.root), k = { S: S, root: s, az: c.reduce, c: c,
        ad: function (t, x, y, z, p) { var l = K.label(t, { pos: [x, y, z] }); (p || s).add(l); adlar.push(l); return l; },
        tut: function (o, id, eksen, adim, min, max, kat) { return { o: o, id: id, eksen: eksen, adim: adim, min: min, max: max, kat: kat, oku: function () { return S[id]; } }; } }, a = kur(k, S), ilk = a.ilk || {}, git = a.update;
      function boya() { adlar.forEach(function (l) { l.visible = !!S.ad; }); }
      a.enter = function (d) { Object.keys(S).forEach(function (i) { delete S[i]; }); Object.assign(S, { ad: 0 }, ilk, (a.durum || {})[d]); boya(); if (a.sifir) a.sifir(d); if (a.deg) a.deg(null, null, d); if (git) git(0, 5, d); };
      a.set = function (id, v, d) { if (typeof v === "string" && v !== "" && !isNaN(+v)) v = +v; S[id] = v; if (id === "ad") boya(); if (a.deg) a.deg(id, v, d); };
      return a;
    });
  }

  /* tuval ekran: ciz(anahtar, f(x, w, h)) yalnız anahtar değişince çalışır; mat: baskı gibi ışık alır */
  function ekran(w, h, px, zemin, mat) {
    var c = document.createElement("canvas"), x = c.getContext("2d"), t = new T.CanvasTexture(c), m, son = null; c.width = px; c.height = Math.round(px * h / w); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    m = new T.Mesh(new T.PlaneGeometry(w, h), mat ? new T.MeshStandardMaterial({ map: t, roughness: 0.7 }) : new T.MeshBasicMaterial({ map: t, toneMapped: false })); m.castShadow = false; m.receiveShadow = !!mat;
    m.userData.ciz = function (k, f) { if (k === son) return; son = k; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.filter = "none"; x.fillStyle = zemin || "#14110f"; x.fillRect(0, 0, c.width, c.height); f(x, c.width, c.height); t.needsUpdate = true; }; m.userData.tuval = c; return m;
  }
  function yaz(x, t, X, Y, px, renk, hiza, sigan) { x.fillStyle = renk || AK; x.textAlign = hiza || "center"; x.textBaseline = "middle"; x.font = "600 " + px + "px 'IBM Plex Sans',sans-serif"; while (sigan && x.measureText(t).width > sigan && px > 6) { px *= 0.94; x.font = "600 " + px + "px 'IBM Plex Sans',sans-serif"; } x.fillText(t, X, Y); }
  function yazili(w, h, zemin, renk, t, px) { var m = ekran(w, h, px || 256, zemin, 1); m.userData.ciz(t, function (x, W, H) { yaz(x, t, W / 2, H * 0.54, H * 0.66, renk, "center", W * 0.9); }); return m; }
  /* iki ayaklı pano: ekranı userData.e */
  function tabela(w, h, px, ayak, renk) {
    var g = new T.Group(), s = new T.Group(), y = ayak || 0.9; s.add(put(R(w + 0.16, h + 0.16, 0.1, 0.05, Q.plastic(renk || KOYU)), 0, y - 0.08));
    [-1, 1].forEach(function (k) { s.add(put(box(0.07, y + h * 0.5, 0.07, Q.alu()), k * w * 0.36, 0, -0.09), put(R(0.12, 0.05, 0.62, 0.02, Q.plastic(KOYU)), k * w * 0.36, 0, -0.09)); });
    g.add(Q.bake(s)); var e = ekran(w, h, px || 512); e.position.set(0, y + h / 2, 0.054); g.add(e); g.userData.e = e; return g;
  }
  var gor = new T.MeshBasicMaterial({ visible: false }); function dokun(p, w, h, d, x, y, z) { var m = new T.Mesh(new T.BoxGeometry(w, h, d), gor); m.castShadow = false; m.position.set(x || 0, y || 0, z || 0); p.add(m); return m; }
  function serit(p, w, d, x, z, renk, y) { var m = E.mesh(new T.PlaneGeometry(w, d).rotateX(-PI / 2), mm(renk || AK, { roughness: 0.9 }), x, y || 0.006, z); m.castShadow = false; p.add(m); return m; }
  /* çok sayıda top: koy(i, x, y, z, ölçek) */
  function toplar(p, n, r, renk) {
    var m = new T.InstancedMesh(new T.SphereGeometry(r, 18, 14), mm(renk || SARI, { roughness: 0.75 }), n), o = new T.Object3D(), i; m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; p.add(m);
    m.koy = function (i, x, y, z, s) { o.position.set(x, y, z); o.scale.setScalar(s == null ? 1 : s || 1e-5); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.instanceMatrix.needsUpdate = true; }; for (i = 0; i < n; i++) m.koy(i, 0, -2, 0, 0); return m;
  }

  /* ===== çizim mankeni: yüzü olmayan ahşap figür; boyu 1,72 birim ===== */
  function manken(o) {
    o = o || {}; var g = new T.Group(), s = new T.Group(), ten = mm("#d6b48c", { roughness: 0.6 }), us = Q.fabric(o.ust || "#e6e2e2"), alt = Q.fabric(o.alt || "#3a3f4a"), k;
    [-1, 1].forEach(function (k) {
      s.add(put(Q.lathe([[0.055, 0], [0.062, 0.36], [0.075, 0.44], [0.088, 0.78], [0, 0.82]], alt, 14), k * 0.09, 0.05, 0), put(R(0.1, 0.07, 0.24, 0.035, Q.rubber()), k * 0.09, 0, 0.04), put(E.mesh(new T.SphereGeometry(0.075, 14, 10), us), k * 0.205, 1.33, 0));
      var a = grup(s, k * 0.225, 1.33, 0), b = grup(a, 0, -0.29, 0); a.rotation.set(-(o.kol == null ? 0.1 : o.kol), 0, k * 0.1); b.rotation.x = -(o.dirsek == null ? 0.15 : o.dirsek);
      a.add(put(rod(0.052, 0.3, us, "y", 12), 0, -0.14)); b.add(E.mesh(new T.SphereGeometry(0.05, 12, 8), ten), put(rod(0.04, 0.26, ten, "y", 12), 0, -0.13), put(E.mesh(new T.SphereGeometry(0.05, 12, 8), ten), 0, -0.28, 0));
    });
    var gv = Q.lathe([[0, 0], [0.13, 0.01], [0.15, 0.1], [0.14, 0.24], [0.185, 0.48], [0.17, 0.58], [0.06, 0.64], [0, 0.64]], us, 22); gv.scale.z = 0.66; s.add(put(gv, 0, 0.79), put(rod(0.045, 0.12, ten, "y", 12), 0, 1.45));
    var bas = E.mesh(new T.SphereGeometry(0.115, 22, 16), ten, 0, 1.59, 0.01); bas.scale.set(0.88, 1.12, 0.96); s.add(bas);
    if (o.sapka) { var sp = E.mesh(new T.SphereGeometry(0.122, 20, 10, 0, PI * 2, 0, PI * 0.45), Q.fabric(o.sapka), 0, 1.615, 0.005), si = put(box(0.17, 0.015, 0.12, Q.fabric(o.sapka)), 0, 1.645, 0.14); s.add(sp, si); }
    g.add(Q.bake(s)); return g;
  }

  /* ===== hafif robot: tamponlu kare şasi, önü +z, tampon dışı 1 birim. tip: atici, toplayan, savunma, tirmanan ===== */
  function robo(o) {
    o = o || {}; var g = new T.Group(), s = new T.Group(), al = Q.alu("#bdb8ba"), ko = Q.plastic(KOYU), t = o.tip || "atici", vurgu = Q.rubber(o.vurgu || "#58a06e"), h = Q.rr(1, 1, 0.1), ic = new T.Path(), pl;
    ic.moveTo(-0.38, -0.38); ic.lineTo(-0.38, 0.38); ic.lineTo(0.38, 0.38); ic.lineTo(0.38, -0.38); ic.closePath(); h.holes.push(ic);
    s.add(put(Q.plate(h, 0.19, Q.fabric(o.renk || KIRMIZI), 0.035, 8), 0, 0.2, 0, PI / 2), put(box(0.76, 0.02, 0.76, ko), 0, 0.12));
    [-1, 1].forEach(function (k) {
      s.add(put(box(0.76, 0.07, 0.045, al), 0, 0.26, k * 0.35), put(box(0.045, 0.07, 0.76, al), k * 0.35, 0.26)); /* şasi tüpleri */
      s.add(put(E.mesh(new T.BoxGeometry(0.8, 0.008, 0.004), mm("#f5f4f4")), 0, 0.2, k * 0.5));
      [-1, 1].forEach(function (q) { s.add(put(Q.lathe([[0.06, -0.035], [0.1, -0.035], [0.11, -0.02], [0.11, 0.02], [0.1, 0.035], [0.06, 0.035]], Q.rubber(), 22, "x"), k * 0.27, 0.11, q * 0.27, 0, 0, PI / 2), put(rod(0.055, 0.17, ko, "y", 16), k * 0.27, 0.39, q * 0.27), put(rod(0.042, 0.012, al, "y", 14), k * 0.27, 0.48, q * 0.27)); });
    });
    s.add(put(box(0.24, 0.16, 0.14, Q.plastic("#3a3438")), 0, 0.14, -0.24), put(box(0.1, 0.02, 0.05, Q.plastic(KIRMIZI)), 0.05, 0.3, -0.24));
    function levha(p, kal, x) { var f = new T.Shape(); p.forEach(function (q, i) { if (i) f.lineTo(q[0], q[1]); else f.moveTo(q[0], q[1]); }); f.closePath(); if (kal) kal.forEach(function (q) { Q.hole(f, q[0], q[1], q[2]); }); return put(Q.plate(f, 0.022, al, 0.004), x, 0, 0, 0, -PI / 2); } /* x: ileri, y: yukarı */
    if (t !== "savunma") { /* ön toplayıcı: iki kol, iki merdane */
      var u = t === "toplayan" ? 0.36 : 0.28, r = t === "toplayan" ? 0.07 : 0.05;
      [-1, 1].forEach(function (k) { s.add(levha([[0.3, 0.3], [0.36, 0.26], [0.66, 0.2], [0.7, 0.3], [0.62, 0.42], [0.34, 0.44]], [[0.5, 0.33, 0.04]], k * u)); });
      s.add(put(rod(r, u * 2 - 0.03, vurgu, "x", 18), 0, 0.27, 0.62, 0, 0, PI / 2), put(rod(r * 0.8, u * 2 - 0.03, vurgu, "x", 18), 0, 0.4, 0.5, 0, 0, PI / 2), put(rod(0.014, u * 2 + 0.06, Q.steel(), "x", 8), 0, 0.27, 0.62, 0, 0, PI / 2));
    }
    if (t === "atici" || t === "toplayan") {
      var hz = t === "toplayan" ? 0.62 : 0.5; /* saydam hazne */
      [-1, 1].forEach(function (k) { pl = E.mesh(new T.BoxGeometry(0.012, hz - 0.3, 0.5), K.mat("glass"), k * 0.3, 0.3 + (hz - 0.3) / 2, 0.06); g.add(pl); s.add(put(box(0.02, 0.02, 0.5, al), k * 0.3, hz, 0.06)); });
    }
    if (t === "atici") { [-1, 1].forEach(function (k) { s.add(levha([[-0.32, 0.3], [0.02, 0.3], [0.04, 0.62], [-0.04, 0.84], [-0.2, 0.86], [-0.32, 0.62]], [[-0.14, 0.44, 0.06], [-0.14, 0.7, 0.03]], k * 0.17)); });
      s.add(put(rod(0.085, 0.29, vurgu, "x", 24), 0, 0.7, -0.14, 0, 0, PI / 2), put(rod(0.02, 0.44, Q.steel(), "x", 8), 0, 0.7, -0.14, 0, 0, PI / 2), put(rod(0.06, 0.14, ko, "x", 18), 0.26, 0.7, -0.14, 0, 0, PI / 2));
      var ka = E.mesh(new T.CylinderGeometry(0.2, 0.2, 0.31, 20, 1, true, PI * 0.95, PI * 0.62), Q.plastic("#d8d2d0"), 0, 0.7, -0.12); ka.material.side = T.DoubleSide; ka.rotation.z = PI / 2; ka.rotation.x = 0.4; s.add(ka); }
    if (t === "savunma") { s.add(put(R(0.72, 0.1, 0.72, 0.04, Q.alu("#8d8890")), 0, 0.32), Q.bolts("cap", 0.02, Q.corners(0.3, 0.3, 0.42), "y")); }
    if (t === "tirmanan" || o.kanca) { [-1, 1].forEach(function (k) { s.add(put(box(0.06, 0.62, 0.06, al), k * 0.31, 0.3, -0.2), put(box(0.045, 0.2, 0.045, Q.steel()), k * 0.31, 0.9, -0.2), put(box(0.045, 0.03, 0.12, Q.steel()), k * 0.31, 1.08, -0.16), put(box(0.045, 0.07, 0.025, Q.steel()), k * 0.31, 1.03, -0.11)); }); }
    g.add(Q.bake(s)); g.userData.agiz = t === "atici" ? 0.86 : 0.6; return g;
  }
  function hali(p, w, d, renk) { var g = grup(p, 0, 0.06, 0); g.add(put(Q.box(w, 0.06, d, mm(renk || "#8b868d", { roughness: 0.95 }), 0.012), 0, -0.06)); return g; }

  /* ===== saha: genel bir oyun alanı, belli bir yılın oyunu değildir. 1 birim yaklaşık 1,3 m; robotlar rahat görülsün diye biraz büyük. Halının üstü y = 0 ===== */
  function korkuluk(p, w, z) { var s = new T.Group(), i, n = Math.round(w / 1.4); s.add(put(box(w, 0.05, 0.05, Q.alu()), 0, 0.3, z), put(box(w, 0.05, 0.05, Q.alu("#8d888c")), 0, 0, z)); for (i = 0; i <= n; i++) s.add(put(box(0.05, 0.32, 0.05, Q.alu()), -w / 2 + i * w / n, 0, z)); p.add(Q.bake(s)); var c = E.mesh(new T.BoxGeometry(w, 0.24, 0.015), K.mat("glass"), 0, 0.18, z); p.add(c); }
  function duvar(p, x, d, renk) { /* sürücü duvarı: alt panel, ittifak şeridi, cam, üç istasyon rafı. Saha tarafı içe bakar */
    var g = grup(p, x, 0, 0), s = new T.Group(), y = x < 0 ? -1 : 1, i; s.add(put(box(0.08, 0.5, d, Q.plastic("#3a3438")), 0, 0), put(box(0.1, 0.07, d, Q.plastic(renk)), 0, 0.5), put(box(0.07, 0.06, d, Q.alu()), 0, 1.24));
    for (i = 0; i <= 3; i++) s.add(put(box(0.06, 1.25, 0.06, Q.alu()), 0, 0, (i / 3 - 0.5) * (d - 0.06)));
    for (i = -1; i <= 1; i++) s.add(put(box(0.34, 0.04, d / 3 - 0.3, Q.alu()), y * 0.2, 0.6, i * d / 3), put(box(0.2, 0.02, 0.32, Q.plastic(KOYU)), y * 0.2, 0.64, i * d / 3), put(box(0.02, 0.2, 0.32, Q.plastic(KOYU)), y * 0.11, 0.66, i * d / 3));
    g.add(Q.bake(s)); g.add(E.mesh(new T.BoxGeometry(0.02, 0.66, d - 0.1), K.mat("glass"), 0, 0.9, 0)); return g; }
  function hedef(p, x, z, renk, yy, k) { /* dört ayaklı huni hedef; k: kenar sayısı (6: 2026 HUB’ı, yoksa yuvarlak); ağzı yy yüksekliğinde, halkası ittifak renginde ışıklı */
    var g = grup(p, x, 0, z), s = new T.Group(), y = yy || 1.35, m = E.glow(mm(renk), renk, 0.35), h, r;
    s.add(put(box(0.8, 0.08, 0.8, Q.plastic(KOYU)), 0, 0), put(box(0.52, y - 0.62, 0.52, Q.plastic("#4a4449")), 0, 0.08)); [-1, 1].forEach(function (k) { [-1, 1].forEach(function (q) { s.add(put(box(0.06, y - 0.42, 0.06, Q.alu()), k * 0.29, 0.06, q * 0.29)); }); });
    h = E.mesh(E.smooth(new T.CylinderGeometry(0.52, 0.3, 0.42, k || 32, 1, true)), Q.plastic("#d2ccce"), 0, y - 0.25, 0); h.material.side = T.DoubleSide; s.add(h, put(rod(0.3, 0.03, Q.black("#171314"), "y", k || 32), 0, y - 0.44)); g.add(Q.bake(s));
    r = E.mesh(new T.TorusGeometry(0.52, 0.035, 8, k || 32).rotateX(PI / 2).rotateY(k ? PI / k : 0), m, 0, y - 0.03, 0); g.add(r); g.userData = { x: x, y: y, z: z, halka: m }; return g; }
  function bar(p, x, z, renk, en) { /* tırmanma demiri */ var g = grup(p, x, 0, z), s = new T.Group(), w = en || 1.9; [-1, 1].forEach(function (k) { s.add(put(box(0.09, 1.62, 0.09, Q.steel("#8d888c")), 0, 0, k * w / 2), put(box(0.6, 0.06, 0.16, Q.plastic(KOYU)), 0, 0, k * w / 2)); }); s.add(put(rod(0.045, w, Q.steel(), "z", 16), 0, 1.58, 0, PI / 2), put(box(0.1, 0.12, 0.3, Q.plastic(renk)), 0, 1.52, w / 2), put(box(0.1, 0.12, 0.3, Q.plastic(renk)), 0, 1.52, -w / 2)); g.add(Q.bake(s)); return g; }
  function sahaKur(p, o) { o = o || {}; var w = o.w || 11, d = o.d || 5.6, g = hali(p, w + 1.6, d + 0.4), x = w / 2;
    serit(g, 0.06, d, 0, 0); [[-1, KIRMIZI], [1, MAVI]].forEach(function (a) { serit(g, 0.07, d, a[0] * (x - 1.9), 0, a[1]); duvar(g, a[0] * (x + 0.05), d, a[1]); }); korkuluk(g, w, -d / 2); if (!o.acik) korkuluk(g, w, d / 2); return g; }

  /* zaman çizelgesi: [t, x, z, bakış] noktaları arasında yumuşak gidiş; aynı noktada bekler */
  function yol(l) { return function (t) { var i = 1, a, b, u, dx, dz; while (i < l.length - 1 && l[i][0] <= t) i++; a = l[i - 1]; b = l[i]; u = K.ease.io(clamp((t - a[0]) / Math.max(0.01, b[0] - a[0]), 0, 1)); dx = b[1] - a[1]; dz = b[2] - a[2];
    return { x: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), a: Math.abs(dx) + Math.abs(dz) > 0.05 && u < 0.86 && b[3] == null ? Math.atan2(dx, dz) : b[3] != null ? b[3] : a[3] == null ? Math.atan2(dx, dz) : a[3] }; }; }
  function don(g, a, dt) { var f = a - g.rotation.y; while (f > PI) f -= 2 * PI; while (f < -PI) f += 2 * PI; g.rotation.y += f * (1 - Math.exp(-9 * dt)); }
  function ucus(m, i, a, b, u, tepe) { /* atılan top */ if (u < 0 || u > 1) return m.koy(i, 0, -2, 0, 0); m.koy(i, lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 4 * tepe * u * (1 - u), lerp(a[2], b[2], u)); }

  /* ===== pt00l05: bir FRC maçı. Zaman ileri geri sarılır; her şey zamana bağlı hesaplanır ===== */
  var yillar = [
    [2023, "kup", "Küp", "Rafa yerleştir", "Platformda dengede kal"],
    [2024, "halka", "Köpük halka", "Yüksek hedefe at", "Zincire asıl"],
    [2025, "coral", "Boru", "Dala geçir", "Kafese asıl"],
    [2026, "top", "Top", "HUB’a at", "Kuleye tırman"]
  ];
  sahne("s_mac", function (k, S) {
    var SON = 160, OTO = 20, TIR = 13, UC = 1.6, ATIS = [[[26, 45, 82, 97, 132, 146], [29, 48, 85, 100, 139], [33, 50, 88, 134]], [[24, 58, 73, 108], [24, 61, 111, 133], [25, 64, 114, 134]]], /* 6 topluk atışlar; hedefin kapalı olduğu sürede atılmaz */ g = sahaKur(k.root, { acik: 1 }), H = [hedef(g, -4.2, -1.45, KIRMIZI, 0, 6), hedef(g, 4.2, -1.45, MAVI, 0, 6)], tp = toplar(g, 90, 0.1), B = [], yer = 0, i, j, seed = 5;
    bar(g, -4.3, 1.35, KIRMIZI, 2.4); bar(g, 4.3, 1.35, MAVI, 2.4); function rs() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
    var zemin = []; for (i = 0; i < 36; i++) zemin.push([-1.25 + (i % 6) * 0.5 + rs() * 0.16, -2.3 + Math.floor(i / 6) * 0.9 + rs() * 0.24]);
    /* 2026: otonom, ilk 10 sn ve son 30 sn iki HUB da etkin; arada 25 saniyede bir sıra değişir (kılavuz 6.4.1; burada önce mavi kapanır) */
    function acik(s, t) { return t < 30 || t >= 130 || Math.floor((t - 30) / 25) % 2 === (s < 0 ? 0 : 1); }
    H.forEach(function (h, i) { var c = i ? MAVI : KIRMIZI, mt = new T.MeshBasicMaterial({ color: c, toneMapped: false }), m = new T.Mesh(new T.CircleGeometry(0.47, 6).rotateX(-PI / 2), mt); m.position.y = h.userData.y - 0.05; h.add(m); h.userData.yak = function (a) { mt.color.set(a ? c : "#171314"); h.userData.halka.emissiveIntensity = a ? 1 : 0; h.userData.halka.color.set(a ? c : "#3a3538"); }; });
    var pano = tabela(3.4, 1.05, 768, 1.5); pano.position.set(0, 0, -3.35); k.root.add(pano); k.root.add(put(Q.box(3, 0.06, 0.9, mm("#8b868d", { roughness: 0.95 })), 0, -0.0, -3.4));
    /* öndeki süre rayı */
    var ray = grup(k.root, 0, 0, 3.75), rs0 = new T.Group(), W = 9, X = function (t) { return (t / SON - 0.5) * W; }; rs0.add(put(R(W + 0.6, 0.16, 0.62, 0.06, Q.plastic(KOYU)), 0, 0));
    [[0, OTO, "#e6e2e2"], [OTO, 130, "#7d8fa8"], [130, SON, SARI]].forEach(function (a) { rs0.add(put(box((a[1] - a[0]) / SON * W - 0.04, 0.03, 0.2, mm(a[2])), (X(a[0]) + X(a[1])) / 2, 0.16)); }); ray.add(Q.bake(rs0));
    var topuz = grup(ray, 0, 0.17, 0); topuz.add(Q.bake(G(put(R(0.2, 0.2, 0.5, 0.05, Q.plastic(KIRMIZI)), 0, 0), put(box(0.03, 0.02, 0.4, mm(AK)), 0, 0.2)))); dokun(topuz, 0.9, 0.9, 1, 0, 0.2);
    k.ad("otonom", X(10), 0.55, 0, ray); k.ad("sürücülü bölüm", X(75), 0.55, 0, ray); k.ad("oyun sonu", X(145), 0.55, 0, ray); k.ad("hedef", -4.2, 1.8, -1.45, g); k.ad("tırmanma demiri", -4.3, 1.95, 1.35, g); k.ad("oyun parçaları", 0, 0.5, 0.2, g);
    for (i = 0; i < 6; i++) { var s = i < 3 ? -1 : 1, r = robo({ renk: s < 0 ? KIRMIZI : MAVI, tip: "atici", kanca: 1 }); r.scale.setScalar(0.72); g.add(r); B.push({ g: r, s: s, n: i % 3, ev: [], yol: null, kol: 0 }); }
    function kur() { /* çizelge: otonomda 3 top + 3 top, sonra toplama turları, sonra tırmanış */
      B.forEach(function (b) { var s = b.s, n = b.n, at = [[-2.5, -2.15], [-2.35, -0.95], [-3.1, 0.15]][n], al = [[-0.75, -2], [-0.8, -0.2], [-0.75, 1.6]][n], tr = [-4.05, [0.55, 1.35, 2.15][n]], cik = SON - (s < 0 ? S.cikis : 20), l, t, m = function (p) { return -s * p; }, yz = function (p) { return Math.atan2(4.2 * s - m(p[0]), -1.45 - p[1]); };
        b.ev = []; function at3(t0, c) { for (var q = 0; q < c; q++) b.ev.push(t0 + q * 0.6); } function nk(t, p, a) { l.push([t, m(p[0]), p[1], a]); }
        var bas = [[-3.6, -2.2], [-3.6, -0.4], [-3.6, 1.3]][n]; l = []; nk(0, bas, -s * PI / 2); nk(1.2 + n * 0.3, bas, -s * PI / 2); nk(4, at, yz(at)); nk(7, at, yz(at)); at3(4.4, 3); nk(11, al); nk(13, al); nk(16, at, yz(at)); at3(16.4, 3); t = 18.5;
        ATIS[s < 0 ? 0 : 1][n].forEach(function (q) { if (q + 4 > cik) return; var f = q - t; nk(t, at, yz(at)); nk(t + f * 0.35, al); nk(t + f * 0.6, [al[0] + 0.2, al[1] + 0.5]); nk(q - 0.5, at, yz(at)); at3(q, 6); t = q + 4; });
        nk(Math.max(t, cik), at, yz(at)); var v = Math.max(t, cik) + 5; nk(v, tr, s * PI / 2); nk(Math.max(SON, v) + 40, tr, s * PI / 2); b.v = v; b.bit = v + TIR - 5; b.yol = yol(l); }); }
    function puan(s, t) { var p = 0; B.forEach(function (b) { if (b.s !== s) return; b.ev.forEach(function (e) { if (e + UC <= t) p++; }); if (b.bit <= Math.min(t, SON)) p += 10; }); /* sürücülüde Kule 1. seviye */ return p; }
    function donem(t) { return t < OTO ? "otonom" : t < 130 ? "sürücülü" : t < SON ? "oyun sonu" : "maç bitti"; }
    function saat(t) { var q = Math.ceil(SON - t - 1e-6); return Math.floor(q / 60) + ":" + ("0" + q % 60).slice(-2); }
    function ciz() { var t = yer; pano.userData.e.userData.ciz(saat(t) + donem(t) + puan(-1, t) + "|" + puan(1, t), function (x, w, h) { x.fillStyle = KIRMIZI; x.fillRect(0, 0, w * 0.26, h); x.fillStyle = MAVI; x.fillRect(w * 0.74, 0, w * 0.26, h); yaz(x, "" + puan(-1, t), w * 0.13, h * 0.54, h * 0.5, AK, "center", w * 0.21); yaz(x, "" + puan(1, t), w * 0.87, h * 0.54, h * 0.5, AK, "center", w * 0.21); yaz(x, saat(t), w / 2, h * 0.4, h * 0.46); yaz(x, donem(t), w / 2, h * 0.8, h * 0.2, SARI); }); }
    var p0 = [];
    /* Bu durumda maç saati ilerlemez. Her yıl yalnız bir kez sayılır. */
    var gorulen, vitrin, kart, ornek, secim;
    function kaldir(o) {
      if (!o) return;
      o.parent.remove(o);
      var kaynak = new Set();
      o.traverse(function (m) {
        if (m.geometry) kaynak.add(m.geometry);
        if (m.material) { kaynak.add(m.material); if (m.material.map) kaynak.add(m.material.map); }
      });
      kaynak.forEach(function (a) { a.dispose(); });
    }
    function kapat() {
      kaldir(vitrin); vitrin = kart = ornek = secim = null;
      k.root.visible = true;
    }
    function yilSec(yil) {
      var d = yillar.find(function (a) { return a[0] === yil; }); if (!d || yil === secim) return;
      kaldir(ornek); secim = yil; gorulen.add(yil);
      ornek = window.SEZONPARCA.yap(k.c, d[1]); ornek.rotation.y = -0.55;
      ornek.position.x = -2.65; ornek.position.y = ornek.userData.olcuCm[1] / 20;
      vitrin.add(ornek);
      kart.userData.ciz(yil, function (x, w, h) {
        function satir(t, y, boy, renk) { yaz(x, t, w * 0.07, h * y, h * boy, renk, "left", w * 0.86); }
        satir(yil + "  /  " + d[2], 0.16, 0.135, SARI);
        satir("HEDEF", 0.365, 0.075, YESIL);
        satir(d[3], 0.50, 0.115, AK);
        satir("MAÇ SONU", 0.695, 0.075, YESIL);
        satir(d[4], 0.83, 0.115, AK);
      });
    }
    function seneAc(d) {
      kapat();
      if (d !== "sezon" || !window.SEZONPARCA) return;
      k.root.visible = false; gorulen = new Set(); vitrin = grup(k.c.root);
      kart = ekran(5.55, 3.8, 1024, KOYU); kart.position.set(2.15, 1.55, 0);
      kart.rotation.x = -Math.atan2(10, 8.4); vitrin.add(kart); yilSec(yillar[0][0]);
    }
    return { states: { sezon: { cam: [0, 10.5, 8.6], look: [0, 0.5, 0.2], fov: 34 }, mac: { cam: [0, 10.5, 8.6], look: [0, 0.5, 0.2], fov: 34 }, adli: { cam: [0, 10.5, 8.6], look: [0, 0.5, 0.2], fov: 34 } }, ilk: { an: 0, cikis: 20, oyna: 0 }, durum: { adli: { ad: 1 } }, sifir: function (d) { yer = 0; seneAc(d); }, exit: kapat,
      deg: function (id, v) { if (vitrin) { if (id === "yil") yilSec(v); return; } if (id === "an") S.oyna = 0; if (id === "oyna" && v && S.an >= SON) { S.an = 0; yer = 0; } kur(); },
      update: function (t, dt) { if (vitrin) return; if (S.oyna) { S.an = Math.min(SON, S.an + dt * 16); if (S.an >= SON) S.oyna = 0; if (window.SAHNELIK) window.SAHNELIK.tutuldu("an", Math.round(S.an)); /* sürgü maçla birlikte yürür */ } var a = yer; yer = Math.abs(S.an - yer) > 4 ? damp(yer, S.an, 7, dt) : S.an; if (dt > 1) yer = S.an; topuz.position.x = X(yer);
        var n = 0; B.forEach(function (b, bi) { var p = b.yol(yer), u = clamp((yer - b.v) / (TIR - 5), 0, 1); b.g.position.set(p.x, K.ease.io(u) * 0.62, p.z); don(b.g, p.a, Math.abs(yer - a) > 1 || dt > 1 ? 9 : dt * 3); p0[bi] = p;
          b.ev.forEach(function (e) { if (n < 40 && yer > e && yer < e + UC) { var h = b.s < 0 ? H[0].userData : H[1].userData; ucus(tp, n++, [p.x, 0.62, p.z], [h.x, h.y - 0.1, h.z], (yer - e) / UC, 0.75); } }); });
        for (i = n; i < 40; i++) tp.koy(i, 0, -2, 0, 0); for (j = 0; j < 36; j++) { var z = zemin[j], yk = p0.some(function (q) { return Math.abs(q.x - z[0]) < 0.42 && Math.abs(q.z - z[1]) < 0.42; }); tp.koy(40 + j, z[0], yk ? -1 : 0.1, z[1], yk ? 0 : 1); } H[0].userData.yak(acik(-1, yer)); H[1].userData.yak(acik(1, yer)); ciz(); },
      olc: function () { if (vitrin) return [{ k: "gorulen", ad: "İncelenen sezon", v: gorulen.size, h: 0, en: 0, cok: yillar.length }]; return [{ k: "puan", ad: "Kırmızı", v: puan(-1, yer), b: "puan", en: 0, cok: 160 }, { k: "donem", ad: yer < OTO ? "Bölüm (robot kendi sürer)" : "Bölüm", v: donem(yer) }, { k: "asili", ad: "Asılı robot", v: B.filter(function (b) { return b.s < 0 && b.bit <= Math.min(yer, SON); }).length + " / 3" }, { k: "hub", ad: "Kırmızı hedef", v: acik(-1, yer) ? "açık" : "kapalı" }]; },
      parca: { hedef: H[0], mavihedef: H[1], bar: g.children.filter(function (o) { return Math.abs(o.position.x) === 4.3; }), pano: pano, robot: B.map(function (b) { return b.g; }) }, tutamak: function () { return vitrin ? [] : [k.tut(topuz, "an", "x", 0.22, 0, SON, 1)]; } };
  });

  if (FRC.scenes && FRC.scenes.s_mac) FRC.scenes.s_mac.yillar = yillar.map(function (d) { return [d[0], String(d[0])]; });

  /* ===== pt00l06: kuraldan robota. gecit: boy sınırı yolu belirler. is: hangi iş süreye değer ===== */
  sahne("s_kural", function (k, S) {
    var g = hali(k.root, 8.6, 4), CM = 0.016, kitap = grup(k.root, -3.1, 0, 2.65, 0.35), gc = grup(g, 0.4, 0, -0.75), kiris, ust, ya, yb, x0 = -3.1, git = 0, sur = 0, carp = 0, i;
    /* robot: boyu değişen direkli */
    var r = grup(g, x0, 0, -0.75, PI / 2), al = Q.alu("#bdb8ba"), alt = robo({ tip: "toplayan" }); alt.scale.setScalar(1.25); r.add(alt); var direk = grup(r, 0, 0.42, -0.2), kafa = grup(r, 0, 1, -0.2);
    [-1, 1].forEach(function (q) { var b = put(box(0.07, 1, 0.07, al), q * 0.3, 0); direk.add(b); }); kafa.add(Q.bake(G(put(box(0.72, 0.09, 0.09, al), 0, -0.09), put(R(0.44, 0.24, 0.3, 0.04, Q.plastic("#d8d2d0")), 0, -0.26, 0.05), put(rod(0.075, 0.46, Q.rubber("#58a06e"), "x", 20), 0, -0.14, 0.22, 0, 0, PI / 2))));
    var cizgi = grup(g, 0, 0, 0.5); /* cetvel */ var ct = ekran(0.34, 150 * CM, 128, "#f2e7c4", 1); ct.userData.ciz("c", function (x, w, h) { for (i = 0; i <= 150; i += 5) { var y = h - i / 150 * h; x.fillStyle = "#2a2628"; x.fillRect(0, y - 1.5, i % 10 ? w * 0.2 : w * 0.34, 3); if (i % 20 === 0 && i) yaz(x, "" + i, w * 0.68, y, h * 0.036, "#2a2628"); } });
    var cs = grup(g, x0 - 0.05, 0, -1.72); cs.add(Q.bake(G(put(box(0.4, 150 * CM + 0.04, 0.05, Q.wood("#c9a86a")), 0, 0, -0.035), put(R(0.8, 0.08, 0.4, 0.03, Q.plastic(KOYU)), 0, 0, -0.03)))); ct.position.set(0, 75 * CM + 0.02, -0.004); cs.add(ct); var ibre = grup(cs, 0, 0, 0.02); ibre.add(box(0.9, 0.03, 0.03, mm(KIRMIZI)));
    /* alçak geçit */ var gs = new T.Group(); [-1, 1].forEach(function (q) { var a = put(box(0.5, 1, 0.1, Q.alu("#a5a0a4")), 0, 0, q * 0.95); a.name = "ayak"; gc.add(a); }); kiris = grup(gc); kiris.add(Q.bake(G(put(box(0.6, 0.16, 2.1, Q.plastic("#4a4449")), 0, 0), put(box(0.61, 0.05, 2.11, mm(SARI)), 0, 0.02)))); var olcu = yazili(1.2, 0.3, "#fbbf24", "#12110f", "56 cm", 256);
    /* uzun yol: rampanın çevresinden */ var ok = grup(g); [[-1.9, -0.1], [-1.35, 0.75], [-0.4, 1.2], [0.7, 1.25], [1.7, 0.85], [2.2, 0]].forEach(function (p) { serit(ok, 0.34, 0.08, p[0], p[1], "#e8d9a8"); }); var rampa = new T.Shape(); rampa.moveTo(-1.1, 0); rampa.lineTo(-0.35, 0.32); rampa.lineTo(0.35, 0.32); rampa.lineTo(1.1, 0); rampa.closePath(); var rm = Q.plate(rampa, 1.2, Q.plastic("#6f8199"), 0.02); rm.position.set(0.4, 0, 1.2); g.add(rm);
    /* açık kılavuz */ var ks = Q.bake(G(put(box(1.5, 0.05, 1.05, Q.plastic("#7a2430")), 0, 0), put(box(0.7, 0.05, 0.97, mm("#f6f1e6")), -0.365, 0.05), put(box(0.7, 0.05, 0.97, mm("#f6f1e6")), 0.365, 0.05))), sy = ekran(1.42, 0.95, 512, "#f6f1e6", 1); kitap.add(ks); sy.rotation.x = -PI / 2; sy.position.y = 0.103; kitap.add(sy); kitap.scale.setScalar(1.15);
    k.ad("alçak geçit", 0.4, 1.35, -0.75, g); k.ad("uzun yol", 0.4, 0.75, 1.3, g); k.ad("kılavuz", 0, 0.3, 0, kitap); k.ad("cetvel", 0, 2.5, 0, cs);
    function sayfa() { sy.userData.ciz("s" + S.gecit, function (x, w, h) { var kk = "#2a2628"; yaz(x, "Kılavuz", w * 0.05, h * 0.1, h * 0.09, kk, "left"); x.fillStyle = "#b9b0a2"; [0.24, 0.33, 0.42, 0.55, 0.64, 0.73, 0.82].forEach(function (y, i) { x.fillRect(w * 0.05, h * y, w * (i % 3 === 2 ? 0.22 : 0.38), h * 0.03); }); x.fillStyle = "#4a4449"; x.fillRect(w * 0.6, h * 0.3, w * 0.32, h * 0.08); x.fillRect(w * 0.61, h * 0.38, w * 0.03, h * 0.38); x.fillRect(w * 0.88, h * 0.38, w * 0.03, h * 0.38); x.fillRect(w * 0.55, h * 0.76, w * 0.42, h * 0.015); x.fillStyle = KIRMIZI; x.fillRect(w * 0.755, h * 0.4, w * 0.008, h * 0.35); yaz(x, S.gecit + " cm", w * 0.76, h * 0.88, h * 0.11, kk); yaz(x, "Alçak geçit", w * 0.76, h * 0.17, h * 0.08, kk); }); }
    function sigar() { return S.boy < S.gecit; } function uzun() { return S.rota === "rampa"; }
    var UZ = yol([[0, x0, -0.75, PI / 2], [0.2, -1.6, 1.2, PI / 2], [0.8, 2.4, 1.2, PI / 2], [1, 3.1, -0.75, PI / 2]]);
    return { states: { gecit: { cam: [1.2, 4.6, 8.6], look: [0, 0.7, 0.2], fov: 34 }, adli: { cam: [1.2, 4.6, 8.6], look: [0, 0.7, 0.2], fov: 34 } }, ilk: { boy: 90, gecit: 56, sur: 0, rota: "gecit" }, durum: { adli: { ad: 1 } }, sifir: function () { git = 0; sur = 0; carp = 0; },
      deg: function (id, v) { if (id === "sur") { git = 0; sur = 1; carp = 0; } else if (id && id !== "ad") { git = 0; sur = 0; carp = 0; } sayfa(); },
      update: function (t, dt) { var y = S.boy * CM, h = S.gecit * CM; kiris.position.y = damp(kiris.position.y, h, 9, dt); gc.children.forEach(function (o) { if (o.name === "ayak") o.scale.y = kiris.position.y; }); kafa.position.y = damp(kafa.position.y, y, 9, dt); direk.children.forEach(function (o) { o.scale.y = Math.max(0.02, kafa.position.y - 0.42); }); ibre.position.y = kafa.position.y;
        if (sur) { var son = uzun() || sigar() ? 1 : 0.36; git = Math.min(son, git + dt * (uzun() ? 0.19 : 0.42)); if (git >= son && son < 1) carp = 1; if (git >= son) sur = 0; }
        if (uzun()) { var q = UZ(git); r.position.set(q.x, Math.abs(q.z - 1.2) < 0.3 ? clamp((1.1 - Math.abs(q.x - 0.4)) / 0.75, 0, 1) * 0.32 : 0, q.z); r.rotation.y = PI / 2; } else r.position.set(x0 + git * 6.2 - (carp ? 0.06 : 0), 0, -0.75); direk.rotation.x = kafa.rotation.x = damp(kafa.rotation.x, carp ? -0.05 : 0, 8, dt); },
      olc: function () { return [{ k: "bosluk", ad: "Üstte kalan boşluk", v: S.gecit - S.boy, b: "cm", en: -90, cok: 50 }, { k: "durum", ad: "Robot", v: sur ? "gidiyor" : carp ? "geçide çarptı" : git >= 1 ? "geçti" : "bekliyor" }, { k: "tur", ad: "Karşıya gidiş", v: uzun() ? 9 : sigar() ? 4 : "geçemez", b: uzun() || sigar() ? "sn" : "", en: 0, cok: 10 }]; },
      parca: { robot: r, gecit: gc, rampa: rm, kitap: kitap, cetvel: cs }, tutamak: [k.tut(kafa, "boy", "y", 0.35, 45, 130, 1)] };
  });

  /* üç iş: yakın hedef, yüksek hedef, tırmanma. Süreye göre hangisi daha çok puan getirir */
  sahne("s_is", function (k, S) {
    var ISLER = { yakin: { ad: "Alçak hedef", p: 2, s: 5 }, yuksek: { ad: "Yüksek hedef", p: 5, s: 8 }, tirman: { ad: "Tırmanma", p: 12, s: 10, bir: 1 } }, AD = ["yakin", "yuksek", "tirman"], g = hali(k.root, 8.8, 4.2), X = [-2.8, 0, 2.8], kart = {}, sut = {}, i, t0 = -1, r = robo({ tip: "atici", kanca: 1, renk: KIRMIZI }), tp = toplar(g, 3, 0.12), rx = 0;
    r.scale.setScalar(0.95); g.add(r); var h1 = hedef(g, X[0], -1.2, "#7fb795", 0.95), h2 = hedef(g, X[1], -1.2, SARI, 2.1), h3 = grup(g, X[2], 0, -1.1, PI / 2); bar(h3, 0, 0, KIRMIZI, 1.7);
    AD.forEach(function (a, i) { var p = grup(k.root, X[i], 0, 2.75), e = ekran(2.3, 1.05, 512, "#f6f1e6", 1); p.add(Q.bake(G(put(R(2.44, 0.07, 1.2, 0.05, Q.plastic(KOYU)), 0, 0)))); e.rotation.x = -PI / 2; e.position.y = 0.075; p.add(e); p.rotation.x = 0; kart[a] = { p: p, e: e }; });
    function kac(a) { var q = ISLER[a], n = Math.floor(S.sure / q.s); return q.bir ? Math.min(1, n) : n; }
    function boya() { AD.forEach(function (a) { var q = ISLER[a], sc = S.is === a; kart[a].e.userData.ciz(a + sc, function (x, w, h) { if (sc) { x.fillStyle = SARI; x.fillRect(0, 0, w, h); } yaz(x, q.ad, w / 2, h * 0.24, h * 0.2, "#12110f"); yaz(x, q.p + " puan", w * 0.28, h * 0.66, h * 0.23, "#12110f", "center", w * 0.46); yaz(x, q.s + " sn", w * 0.74, h * 0.66, h * 0.23, "#12110f"); }); }); }
    k.ad("yakın iş", X[0], 1.35, -1.2, g); k.ad("uzak iş", X[1], 2.5, -1.2, g); k.ad("tek seferlik iş", X[2], 2, -1.1, g);
    return { states: { is: { cam: [0.4, 5.2, 9.2], look: [0, 0.8, 0.5], fov: 34 }, adli: { cam: [0.4, 5.2, 9.2], look: [0, 0.8, 0.5], fov: 34 } }, ilk: { is: "yakin", sure: 30 }, durum: { adli: { ad: 1 } }, sifir: function () { rx = X[0]; t0 = 9; },
      deg: function (id) { if (id && id !== "ad") t0 = 0; boya(); }, 
      update: function (t, dt) { var i = AD.indexOf(S.is), q = ISLER[S.is]; rx = damp(rx, X[i], 5, dt); if (Math.abs(rx - X[i]) < 0.1) t0 += dt; var u = K.ease.io(clamp((t0 - 0.2) / 1.2, 0, 1)), as = S.is === "tirman" && kac("tirman"); r.position.set(rx, damp(r.position.y, as ? u * 0.62 : 0, 9, dt), S.is === "tirman" ? -0.88 : 0.35); r.rotation.y = PI;
        for (i = 0; i < 3; i++) { if (S.is === "tirman" || i >= kac(S.is)) { tp.koy(i, 0, -2, 0, 0); continue; } var h = (S.is === "yakin" ? h1 : h2).userData; ucus(tp, i, [rx, 0.85, 0.3], [h.x, h.y - 0.15, h.z], (t0 - 0.2 - i * 0.35) / 0.8, 0.6); } },
      olc: function () { var q = ISLER[S.is]; return [{ k: "puan", ad: "Toplam", v: kac(S.is) * q.p, b: "puan", en: 0, cok: 40 }, { k: "kez", ad: "Kaç kez", v: kac(S.is), en: 0, cok: 12 }, { k: "saniyelik", ad: "Saniyede", v: kac(S.is) * q.p / S.sure, b: "puan", h: 2, en: 0, cok: 1.2 }]; },
      parca: { yakin: h1, yuksek: h2, tirman: h3, robot: r } };
  });

  /* gidip gelen robot: a ile b arasında, u 0-1 bir tur; uçlarda bekler */
  function mekik(a, b, u) { u = ((u % 1) + 1) % 1; var q = u < 0.12 ? 0 : u < 0.44 ? K.ease.io((u - 0.12) / 0.32) : u < 0.62 ? 1 : u < 0.94 ? 1 - K.ease.io((u - 0.62) / 0.32) : 0; return { x: lerp(a[0], b[0], q), z: lerp(a[1], b[1], q), git: u > 0.12 && u < 0.44 ? 1 : u > 0.62 && u < 0.94 ? -1 : 0, q: q }; }

  /* ===== pt00l01: sahadaki roller. is: üç robota iş ver. ekip: duvarın arkasındaki sürüş takımı ===== */
  sahne("s_rol", function (k, S) {
    var A = grup(k.root), B = grup(k.root), g = sahaKur(A, { w: 9.4, d: 5, acik: 1 }), h = hedef(g, -3.5, -1.3, KIRMIZI), hm = hedef(g, 3.5, -1.3, MAVI), tp = toplar(g, 60, 0.1), biz = [], rak = [], i, ph = 0, akt = 0, can = 0, pano = tabela(3.2, 0.95, 640, 1.4), TIP = { at: "atici", tasi: "toplayan", savun: "savunma" };
    pano.position.set(0, 0, -3.1); A.add(pano); A.add(put(Q.box(2.9, 0.06, 0.8, mm("#8b868d", { roughness: 0.95 })), 0, 0, -3.1));
    for (i = 0; i < 3; i++) { var gr = grup(g), m = {}; Object.keys(TIP).forEach(function (t) { m[t] = robo({ tip: TIP[t], renk: KIRMIZI, vurgu: t === "tasi" ? "#e39a2d" : "#58a06e" }); m[t].scale.setScalar(0.78); gr.add(m[t]); }); biz.push({ g: gr, m: m, l: k.ad("", 0, 1.05, 0, gr) }); var b = robo({ renk: MAVI }); b.scale.setScalar(0.78); g.add(b); rak.push(b); }
    k.ad("bizim hedef", -3.5, 1.75, -1.3, g); k.ad("rakip hedef", 3.5, 1.75, -1.3, g);
    function say(t) { return [S.r1, S.r2, S.r3].filter(function (x) { return x === t; }).length; }
    function hesap() { var a = say("at"), c = say("tasi"), d = say("savun"), kap = [0, 24, 38, 42][a], kendi = [0, 10, 16, 18][a], dolu = Math.min(14 * c, kap), p = kap ? dolu + (1 - dolu / kap) * kendi : 0; return { biz: Math.round(p), rakip: [26, 14, 11, 10][d] }; }
    /* sürüş takımı: duvarın arkasında beş kişi, sırtları bize dönük */
    var e = hali(B, 7.4, 5.4), dv = duvar(e, 0, 5.4, KIRMIZI); dv.rotation.y = -PI / 2; dv.position.set(0, 0, 0.2); dv.scale.x = -1; var er = robo({ renk: KIRMIZI }); er.position.set(-0.9, 0, -1.7); er.rotation.y = PI - 0.4; er.scale.setScalar(1.05); e.add(er); var et = toplar(e, 7, 0.12); [[0.7, -1.4], [1.3, -2], [0.2, -2.2], [2.2, -1.2], [-2.3, -1.3]].forEach(function (p, i) { et.koy(i, p[0], 0.12, p[1]); });
    function yer(x, z, o, r) { var q = grup(e, x, 0, z, r == null ? PI : r); q.add(manken(o)); return q; }
    var surucu = yer(-1, 0.98, { ust: KIRMIZI, kol: 0.6, dirsek: 1 }), oper = yer(0.75, 0.98, { ust: KIRMIZI, kol: 0.6, dirsek: 1 }), koc = yer(-0.1, 1.75, { ust: AK, alt: "#4a4449", kol: 0.2, dirsek: 1.3, sapka: KIRMIZI }), oyuncu = yer(2.75, 0.75, { ust: KIRMIZI, alt: "#6b7484", kol: 0.9, dirsek: 0.7 }), tek = yer(-2.6, 1.35, { ust: "#5b6472", kol: 0.25, dirsek: 0.6 }, PI - 0.5);
    [surucu, oper].forEach(function (q) { q.add(Q.bake(G(put(R(0.26, 0.06, 0.15, 0.03, Q.plastic("#1d1a1c")), 0, 0.98, 0.42), put(rod(0.018, 0.05, Q.rubber(), "y", 10), -0.07, 1.06, 0.42), put(rod(0.018, 0.05, Q.rubber(), "y", 10), 0.07, 1.06, 0.42)))); });
    koc.add(put(box(0.24, 0.015, 0.32, Q.wood("#c9a86a")), 0.12, 1.06, 0.36, 0.5), put(box(0.2, 0.012, 0.27, mm("#f6f1e6")), 0.12, 1.075, 0.365, 0.5)); et.koy(5, 2.75, 1.13, 0.22, 1.15); et.koy(6, 3.2, 0.12, 0.7);
    var kutu = grup(e, -3.05, 0, 0.85, 0.5); kutu.add(Q.bake(G(R(0.62, 0.3, 0.32, 0.04, Q.plastic(KIRMIZI)), put(box(0.56, 0.03, 0.27, Q.plastic(KOYU)), 0, 0.3), put(box(0.3, 0.05, 0.05, Q.steel()), 0, 0.34)))); 
    k.ad("saha koçu", -0.1, 1.98, 1.75, e); k.ad("sürücü", -1, 1.95, 0.98, e); k.ad("ikinci sürücü", 0.75, 1.95, 0.98, e); k.ad("insan oyuncu", 2.75, 1.95, 0.75, e); k.ad("teknisyen", -2.6, 1.95, 1.35, e);
    return { states: { is: { cam: [0, 9, 8.4], look: [0, 0.4, 0], fov: 34 }, adli: { cam: [0, 9, 8.4], look: [0, 0.4, 0], fov: 34 }, ekip: { cam: [2.4, 3.6, 8], look: [0, 0.8, 0], fov: 34 }, ekipadli: { cam: [2.4, 3.6, 8], look: [0, 0.8, 0], fov: 34 } }, ilk: { r1: "at", r2: "at", r3: "at" }, durum: { adli: { ad: 1 }, ekipadli: { ad: 1 } },
      sifir: function (d) { A.visible = d === "is" || d === "adli"; B.visible = !A.visible; can = 0; akt = 0; ph = 0.3; },
      deg: function (id) { if (id && id !== "ad") can = 9; [S.r1, S.r2, S.r3].forEach(function (r, i) { for (var t in TIP) biz[i].m[t].visible = t === r; biz[i].l.setText({ at: "atıcı", tasi: "taşıyıcı", savun: "savunma" }[r]); }); var s = hesap(); pano.userData.e.userData.ciz(s.biz + "|" + s.rakip, function (x, w, h) { x.fillStyle = KIRMIZI; x.fillRect(0, 0, w / 2, h); x.fillStyle = MAVI; x.fillRect(w / 2, 0, w / 2, h); yaz(x, "" + s.biz, w * 0.25, h * 0.42, h * 0.56); yaz(x, "" + s.rakip, w * 0.75, h * 0.42, h * 0.56); yaz(x, "puan / dakika", w * 0.25, h * 0.84, h * 0.17); yaz(x, "puan / dakika", w * 0.75, h * 0.84, h * 0.17); }); },
      update: function (t, dt) { if (!A.visible) return; can -= dt; akt = damp(akt, can > 0 ? 1 : 0, 4, dt); var hz = dt > 1 ? 0 : dt * akt; ph += hz * 0.2; var a = 0, n = 0, c = say("tasi"), d = say("savun"), na = say("at"), D = dt > 1 ? 9 : dt * 2;
        [S.r1, S.r2, S.r3].forEach(function (r, i) { var q, g0 = biz[i].g, yz; if (r === "at") { var sp = [[-2.1, -1.35], [-2.35, -0.25], [-3.2, 0.1]][a], u = ph * (na > 1 ? 0.75 : 1) + a * 0.21; yz = Math.atan2(-3.5 - sp[0], -1.3 - sp[1]); if (c) q = { x: sp[0], z: sp[1], git: 0, q: 0 }; else q = mekik(sp, [[-0.4, -1.5], [-0.3, -0.2], [-0.6, 1.3]][a], u);
              for (var j = 0; j < 3; j++) { var w = c ? (ph * 3 + j / 3 + a * 0.2) % 1 : (((u % 1) + (((u % 1) + 1) % 1 > 0.5 ? -1 : 0)) + 0.06 - j * 0.03) / 0.07; if (akt > 0.1 && w > 0 && w < 1) ucus(tp, n++, [q.x, 0.65, q.z], [-3.5, 1.2, -1.3], w, 0.6); } if (q.git) yz = q.git > 0 ? PI / 2 : -PI / 2; a++; }
            else if (r === "tasi") { q = mekik([-1.2, 1.1 + i * 0.35], [1, 1.75 + i * 0.15], ph * 1.3 + i * 0.31); yz = q.git < 0 || q.q === 0 ? -PI / 2 : PI / 2; if (q.git < 0) for (j = 0; j < 2; j++) tp.koy(n++, q.x - 0.62, 0.1, q.z - 0.16 + j * 0.32); }
            else { var bz = rak[i].position; q = { x: 1.65, z: lerp(bz.z, 0.1, 0.35) + (i - 1) * 0.35 }; yz = PI / 2; }
            g0.position.x = damp(g0.position.x, q.x, dt > 1 ? 99 : 8, dt); g0.position.z = damp(g0.position.z, q.z, dt > 1 ? 99 : 8, dt); don(g0, yz, D); });
        rak.forEach(function (b, i) { var sv = [S.r1, S.r2, S.r3][i] === "savun", q = mekik([[2.2, -1.5], [2.35, -0.1], [3.2, 0.95]][i], [[0.5, -1.7], [0.6, 0.1], [1.95, 1.05]][i], ph * (sv ? 0.45 : 1) + i * 0.3); if (sv) q.x = Math.max(q.x, 2.45); b.position.x = damp(b.position.x, q.x, dt > 1 ? 99 : 8, dt); b.position.z = damp(b.position.z, q.z, dt > 1 ? 99 : 8, dt); don(b, sv || q.git > 0 ? -PI / 2 : PI / 2 + 0.3, D); });
        for (i = 0; i < 8 && c; i++) tp.koy(n++, -1.75 + (i % 3) * 0.26, 0.1, 0.35 + Math.floor(i / 3) * 0.3); for (i = 0; i < 12; i++) tp.koy(n++, -0.1 + (i % 4) * 0.33, 0.1, -2 + Math.floor(i / 4) * 1.7 + (i % 2) * 0.35); for (; n < 60; n++) tp.koy(n, 0, -2, 0, 0); },
      olc: function (d) { if (d === "ekip" || d === "ekipadli") return null; var s = hesap(); return [{ k: "fark", ad: "Fark", v: s.biz - s.rakip, b: "puan/dk", en: -30, cok: 15 }, { k: "biz", ad: "Biz", v: s.biz, b: "puan/dk", en: 0, cok: 42 }, { k: "rakip", ad: "Rakip", v: s.rakip, b: "puan/dk", en: 0, cok: 30 }]; },
      parca: { koc: koc, surucu: surucu, operator: oper, oyuncu: oyuncu, teknisyen: tek } };
  });

  /* ===== pt00l02: turnuva günü. İki maç arasında robotu hazırla; bir dakika yaklaşık 0,7 saniyede geçer ===== */
  sahne("s_pit", function (k, S) {
    var ISLER = [{ id: "civata", ad: "Cıvata kontrolü", d: 5 }, { id: "tampon", ad: "Tampon rengi", d: 4 }, { id: "aku", ad: "Akü değişimi", d: 2 }, { id: "test", ad: "Sistem testi", d: 3 }], g = hali(k.root, 7.6, 5.2, "#77727b"), i, z = 0, kos = 0, plan = { bit: 0, l: [] };
    /* arka duvar: boru çerçeve ve kumaş */ var s = new T.Group(); [-3.6, 0, 3.6].forEach(function (x) { s.add(put(box(0.08, 2.5, 0.08, Q.alu()), x, 0, -2.4), put(box(0.5, 0.05, 0.6, Q.plastic(KOYU)), x, 0, -2.4)); }); s.add(put(box(7.28, 0.08, 0.08, Q.alu()), 0, 2.46, -2.4), put(box(7.1, 1.9, 0.03, Q.fabric("#39465c")), 0, 0.5, -2.4)); g.add(Q.bake(s));
    var pano = ekran(2.9, 1.5, 768), kas = Q.bake(G(R(3.04, 1.64, 0.08, 0.04, Q.plastic(KOYU)))); kas.position.set(-1.8, 0.73, -2.33); g.add(kas); pano.position.set(-1.8, 1.55, -2.28); g.add(pano);
    /* robot arabası */ var ar = grup(g, 0.7, 0, 0.1), as = new T.Group(); as.add(put(R(1.35, 0.07, 1.25, 0.04, Q.wood("#c9a86a")), 0, 0.62)); [-1, 1].forEach(function (q) { [-1, 1].forEach(function (w) { as.add(put(box(0.07, 0.5, 0.07, Q.alu()), q * 0.58, 0.13, w * 0.52), put(rod(0.075, 0.05, Q.rubber(), "x", 18), q * 0.58, 0.075, w * 0.52, 0, 0, PI / 2)); }); as.add(put(box(1.16, 0.06, 0.05, Q.alu()), 0, 0.28, q * 0.52)); }); as.add(put(box(1.2, 0.03, 1.08, Q.plastic("#4a4449")), 0, 0.3)); ar.add(Q.bake(as));
    var kr = robo({ renk: KIRMIZI, kanca: 1 }), mv = robo({ renk: MAVI, kanca: 1 }); [kr, mv].forEach(function (r) { r.position.y = 0.69; r.rotation.y = 0.35; r.scale.setScalar(1.15); ar.add(r); }); var isik = E.glow(mm("#7a3f12"), "#ff8a1c", 0), lm = E.mesh(new T.CylinderGeometry(0.045, 0.045, 0.12, 14), isik, -0.32, 1.32, -0.2); ar.add(lm);
    /* akü şarj istasyonu */ var sj = grup(g, 2.75, 0, -1.35), ss = new T.Group(); ss.add(put(R(1.5, 0.07, 0.75, 0.03, Q.wood("#c9a86a")), 0, 0.85)); [-1, 1].forEach(function (q) { ss.add(put(box(0.06, 0.85, 0.65, Q.alu("#8d888c")), q * 0.66, 0)); }); ss.add(put(box(1.3, 0.04, 0.65, Q.plastic("#4a4449")), 0, 0.35));
    function pil(x, y, zz) { return G(put(R(0.3, 0.27, 0.2, 0.03, Q.plastic("#35302f")), x, y, zz), put(box(0.31, 0.05, 0.21, Q.plastic("#5a5254")), x, y + 0.24, zz), put(box(0.05, 0.03, 0.05, Q.plastic(KIRMIZI)), x - 0.09, y + 0.29, zz), put(box(0.05, 0.03, 0.05, Q.plastic("#12110f")), x + 0.09, y + 0.29, zz)); }
    for (i = 0; i < 3; i++) ss.add(pil(-0.45 + i * 0.45, 0.39, 0)); ss.add(put(R(0.62, 0.3, 0.32, 0.04, Q.plastic("#8f2f2a")), -0.36, 0.92, -0.05), put(box(0.4, 0.12, 0.01, Q.black("#101512")), -0.36, 1.02, 0.115)); sj.add(Q.bake(ss)); var aku = grup(g); aku.add(Q.bake(pil(0, 0, 0)));
    /* takım dolabı */ var dl = grup(g, -2.95, 0, -0.35, PI / 2 - 0.25), ds = new T.Group(); ds.add(put(R(1.1, 0.95, 0.6, 0.04, Q.plastic("#8f2f2a")), 0, 0.12)); for (i = 0; i < 4; i++) ds.add(put(box(1, 0.19, 0.02, Q.plastic("#a93a33")), 0, 0.16 + i * 0.22, 0.305), put(box(0.6, 0.025, 0.03, Q.steel()), 0, 0.29 + i * 0.22, 0.325)); [-1, 1].forEach(function (q) { ds.add(put(rod(0.07, 0.05, Q.rubber(), "x", 16), q * 0.42, 0.07, 0.2, 0, 0, PI / 2)); }); ds.add(put(R(0.34, 0.1, 0.12, 0.03, Q.plastic(SARI)), -0.25, 1.07, 0.05), put(rod(0.03, 0.3, Q.steel(), "x", 10), 0.25, 1.1, 0.05, 0, 0.5, PI / 2)); dl.add(Q.bake(ds));
    /* test masası, dizüstü */ var ms = grup(g, 1.55, 0, -1.75), mo = new T.Group(); mo.add(put(R(0.8, 0.05, 0.6, 0.03, Q.plastic("#d8d2d0")), 0, 0.85)); [-1, 1].forEach(function (q) { mo.add(put(box(0.05, 0.85, 0.5, Q.alu("#8d888c")), q * 0.33, 0)); }); mo.add(put(box(0.46, 0.025, 0.3, Q.plastic("#4a4449")), 0, 0.9, 0.05)); ms.add(Q.bake(mo)); var ek = ekran(0.44, 0.28, 128); ek.position.set(0, 1.07, -0.12); ek.rotation.x = -0.2; ms.add(ek); ms.visible = false;
    var EV = [[-2.9, 1.75, 2.5], [-1.95, 2.05, 2.8], [2.1, 2.05, -2.8], [3, 1.75, -2.5]], IS = { civata: [-0.45, 0.35, PI / 2], tampon: [0.95, 1.35, PI], aku: [1.9, 0.3, -PI / 2], test: [-0.35, -0.55, 1.1] }, kisi = EV.map(function (p, i) { var m = grup(g, p[0], 0, p[1], p[2]); m.add(manken({ ust: [KIRMIZI, "#e6e2e2", "#5f8f75", "#d8a23a"][i], kol: 0.5, dirsek: 0.8 })); return m; });
    function kur() { /* en uzun iş önce, boş kalan kişiye; test herkes elini çekince */
      var bos = [], l = [], i, n = S.kisi; for (i = 0; i < n; i++) bos.push(0); ISLER.slice(0, 3).forEach(function (q) { var a = bos.indexOf(Math.min.apply(0, bos)); l.push({ i: q, k: a, b: bos[a], s: bos[a] + q.d }); bos[a] += q.d; }); var b = Math.max.apply(0, bos); l.push({ i: ISLER[3], k: 0, b: b, s: b + 3 }); plan = { l: l, bit: b + 3 }; }
    k.ad("robot arabası", 0.7, 2, 0.1, g); k.ad("şarj istasyonu", 2.75, 1.5, -1.35, g); k.ad("takım dolabı", -2.95, 1.45, -0.35, g); k.ad("maç takvimi", -1.8, 2.55, -2.3, g);
    return { states: { pit: { cam: [0.6, 4.6, 9], look: [0, 0.9, -0.2], fov: 34 }, adli: { cam: [0.6, 4.6, 9], look: [0, 0.9, -0.2], fov: 34 } }, ilk: { kisi: 1, ara: 10, basla: 0 }, durum: { adli: { ad: 1 } }, sifir: function () { z = 0; kos = 0; },
      deg: function (id) { if (id === "basla") { z = 0; kos = 1; } else if (id === "kisi") { z = 0; kos = 0; } kur(); kisi.forEach(function (m, i) { m.visible = i < S.kisi; }); },
      update: function (t, dt) { if (kos) { z += Math.min(dt, 0.1) / 0.7; if (z >= plan.bit) { z = plan.bit; kos = 0; } } var L = {}; plan.l.forEach(function (q) { L[q.i.id] = clamp((z - q.b) / q.i.d, 0, 1); });
        kisi.forEach(function (m, i) { var p = EV[i]; plan.l.forEach(function (q) { if (q.k === i && z > 0 && z >= q.b && z < q.s) p = IS[q.i.id]; }); m.position.x = damp(m.position.x, p[0], 7, dt); m.position.z = damp(m.position.z, p[1], 7, dt); don(m, p[2], dt > 1 ? 9 : dt); });
        mv.visible = L.tampon >= 1; kr.visible = !mv.visible; isik.emissiveIntensity = L.test > 0 ? (L.test < 1 ? 0.6 + 0.6 * Math.sin(z * 9) : 1.4) : 0; var u = K.ease.io(L.aku); aku.position.set(lerp(2.95, 1.45, u), lerp(0.92, 0.72, u) + Math.sin(PI * u) * 0.5, lerp(-1.3, 0.1, u)); aku.visible = u < 1;
        pano.userData.ciz(Math.round(z * 10) + "|" + S.ara, function (x, w, h) { yaz(x, "Sonraki maça", w * 0.04, h * 0.13, h * 0.11, "#c9c2c0", "left"); var kl = S.ara - z; yaz(x, kl < 0 ? "kaçtı" : sayi(kl, 1) + " dk", w * 0.96, h * 0.13, h * 0.16, kl < 0 ? "#ff8d86" : SARI, "right"); [1, 0, 2, 3].forEach(function (j, r) { var q = ISLER[j], y = h * (0.35 + r * 0.17); yaz(x, q.ad, w * 0.04, y, h * 0.1, AK, "left"); x.fillStyle = "#3a3438"; x.fillRect(w * 0.55, y - h * 0.045, w * 0.3, h * 0.09); x.fillStyle = L[q.id] >= 1 ? YESIL : SARI; x.fillRect(w * 0.55, y - h * 0.045, w * 0.3 * L[q.id], h * 0.09); yaz(x, q.d + " dk", w * 0.96, y, h * 0.1, "#c9c2c0", "right"); }); }); },
      olc: function () { var b = z >= plan.bit; return [{ k: "sure", ad: "Hazırlık", v: b ? plan.bit : "…", b: b ? "dk" : "", en: 0, cok: 16 }, { k: "durum", ad: "Robot", v: b ? (plan.bit <= S.ara ? "maça yetişti" : "maça geç kaldı") : z > 0 ? "hazırlanıyor" : "bekliyor" }, { k: "pay", ad: "Kalan pay", v: b ? S.ara - plan.bit : "…", b: b ? "dk" : "", en: -14, cok: 12 }]; },
      parca: { robot: ar, sarj: sj, dolap: dl, takvim: kas } };
  });

  /* ===== pt00l07: teknik kontrol. Tartı, yerdeki çerçeve, güvenli hâl. 1 birim 40 cm; sayılar örnektir ===== */
  sahne("s_kontrol", function (k, S) {
    var CM = 0.025, g = hali(k.root, 6.6, 5, "#77727b"), r = grup(g, 0, 0, 0.35, PI / 2), al = Q.alu("#bdb8ba"), bot = robo({ tip: "savunma" }), t = tabela(3.1, 1.5, 640, 1.15), e = t.userData.e;
    t.position.set(1.5, 0, -1.75); g.add(t); bot.scale.setScalar(2); r.add(bot);
    /* tartı levhası ve yerdeki 90 cm çerçeve */ var ta = Q.bake(G(put(R(2.7, 0.1, 2.7, 0.04, Q.steel("#8d888c")), 0, 0), put(box(2.5, 0.012, 2.5, Q.rubber()), 0, 0.1))); ta.position.z = 0.35; g.add(ta);
    var ce = grup(g, 0, 0, 0.35), ke = 90 * CM / 2; [-1, 1].forEach(function (q) { serit(ce, 0.07, ke * 2 + 0.14, q * (ke + 0.035), 0, SARI); serit(ce, ke * 2 + 0.14, 0.07, 0, q * (ke + 0.035), SARI); });
    /* toplayıcı: öne açılan iki kol ve merdane */ var to = grup(r, 0, 0.72, 0), ts = new T.Group(); [-1, 1].forEach(function (q) { ts.add(put(box(0.07, 0.1, 1.1, al), q * 0.72, 0, 0.42)); }); ts.add(put(rod(0.07, 1.5, Q.rubber("#58a06e"), "x", 20), 0, 0.05, 0.92, 0, 0, PI / 2)); to.add(Q.bake(ts));
    /* kol: direk ve mafsal */ var di = put(box(0.12, 1.15, 0.12, al), 0, 0.8, -0.62), ko = grup(r, 0, 1.9, -0.62), ks = new T.Group(); ks.add(put(box(0.1, 0.1, 1.35, al), 0, -0.05, 0.62), put(R(0.34, 0.16, 0.24, 0.04, Q.plastic(KOYU)), 0, -0.08, 1.36), put(rod(0.1, 0.2, Q.steel(), "x", 18), 0, 0, 0, 0, 0, PI / 2)); ko.add(Q.bake(ks)); r.add(di);
    /* yedek plaka ve süs levhası: çıkarılınca robotun yanına, yere iner */ var pk = grup(r), su = grup(r); pk.add(Q.bake(G(put(R(0.8, 0.1, 0.62, 0.02, Q.steel()), 0, 0), Q.bolts("cap", 0.035, Q.corners(0.3, 0.22, 0.1), "y")))); su.add(Q.bake(G(put(R(1.1, 0.5, 0.05, 0.02, Q.plastic(SARI)), 0, 0)))); var sy = yazili(1, 0.4, "#fbbf24", "#12110f", "TAKIM", 256); sy.position.set(0, 0.25, 0.03); su.add(sy);
    function kutle() { return 48 + (S.parca === "hepsi" ? 1.5 : 0) + (S.parca === "sade" ? 0 : 3); } function boy() { return 80 + S.uzan; } function sigar() { return boy() <= 90; }
    function git(o, x, y, z, ry, dt) { o.position.set(damp(o.position.x, x, 8, dt), damp(o.position.y, y, 8, dt), damp(o.position.z, z, 8, dt)); o.rotation.y = damp(o.rotation.y, ry, 8, dt); }
    function pano() { var m = S.m; e.userData.ciz([m, S.yeni, S.parca, S.uzan, S.guven].join(), function (x, w, h) {
      function satir(ad, v, y, renk) { yaz(x, ad, w * 0.06, h * y, h * 0.14, AK, "left"); yaz(x, v, w * 0.94, h * y, h * 0.15, renk, "right"); } var K2 = "#ff8d86";
      if (m === "onay") { yaz(x, "Teknik kontrol", w / 2, h * 0.25, h * 0.15, "#c9c2c0"); yaz(x, S.yeni ? "yeniden bakılacak" : "onaylı", w / 2, h * 0.62, h * 0.24, S.yeni ? K2 : YESIL, "center", w * 0.9); }
      else if (m === "tarti") { yaz(x, sayi(kutle(), 1) + " kg", w / 2, h * 0.38, h * 0.36, kutle() > 50 ? K2 : YESIL); yaz(x, "sınır 50 kg", w / 2, h * 0.8, h * 0.15, "#c9c2c0"); }
      else if (m === "cerceve") { satir("Robot", boy() + " cm", 0.24, AK); satir("Çerçeve", "90 cm", 0.5, SARI); yaz(x, sigar() ? "sığdı" : "taştı", w / 2, h * 0.8, h * 0.2, sigar() ? YESIL : K2); }
      else { satir("Güç", "kesik", 0.22, YESIL); satir("Hava deposu", S.guven ? "boş" : "dolu", 0.78, S.guven ? YESIL : K2); satir("Kol", S.guven ? "indi" : "yukarıda", 0.5, S.guven ? YESIL : K2); } }); }
    var V = { cam: [3.2, 4.4, 8.6], look: [0, 1.1, 0], fov: 34 };
    return { states: { adli: V, tarti: V, cerceve: V, guven: V }, ilk: { m: "onay", yeni: 0, parca: "hepsi", uzan: 0, guven: 0 }, durum: { tarti: { m: "tarti" }, cerceve: { m: "cerceve", uzan: 20, parca: "sade" }, guven: { m: "guven", parca: "sade" } },
      deg: function () { ta.visible = S.m === "tarti"; ce.visible = S.m === "cerceve"; di.visible = ko.visible = S.m !== "onay" || !!S.yeni; pano(); },
      update: function (t, dt) { var y0 = S.m === "tarti" ? 0.11 : 0; r.position.y = y0; r.position.x = damp(r.position.x, S.m === "cerceve" ? -S.uzan * CM / 2 : 0, 9, dt); to.position.z = damp(to.position.z, S.uzan * CM, 9, dt); ko.rotation.x = damp(ko.rotation.x, S.m === "guven" && !S.guven ? -0.95 : 0.3, 4, dt);
        var p = S.parca !== "sade", q = S.parca === "hepsi"; git(pk, p ? 0.05 : -1.65, p ? 0.86 : -y0, p ? 0.1 : -0.9, 0, dt); git(su, q ? 0.78 : -1.65, q ? 0.84 : -y0, q ? -0.1 : 0.45, -PI / 2, dt); pk.visible = su.visible = S.m === "tarti"; },
      olc: function () { if (S.m === "tarti") return [{ k: "kutle", ad: "Kütle", v: kutle(), b: "kg", h: 1, en: 44, cok: 54 }]; if (S.m === "cerceve") return [{ k: "durum", ad: "Çerçeve", v: sigar() ? "sığdı" : "taştı" }, { k: "boy", ad: "Robotun boyu", v: boy(), b: "cm", en: 80, cok: 100 }]; return []; },
      parca: { robot: r, pano: t } };
  });

  /* ===== pt00l08: 10 iş günü. Seçilen iş soldaki kuleye, seçilmeyen sağdakine dizilir; blok boyu gün sayısı. Günler ve puanlar örnektir ===== */
  sahne("s_hafta", function (k, S) {
    var B = 0.3, X = [-1.65, 1.65], g = hali(k.root, 7.4, 3), IS = [["surus", "Sürüş", 3, MAVI, AK], ["topla", "Toplayıcı", 3, "#4f8f6b", AK], ["yakin", "Yakın atış", 2, SARI, "#12110f"], ["uzak", "Uzak atış", 3, "#e07b39", "#12110f"], ["tirman", "Tırmanma", 4, KIRMIZI, AK]];
    X.forEach(function (x, i) { var s = new T.Group(); s.add(put(R(2.95, 0.5, 1.2, 0.04, Q.plastic(KOYU)), 0, 0), put(box(0.07, 15 * B + 0.1, 0.07, Q.alu()), -1.4, 0.5, -0.42), put(box(0.07, 15 * B + 0.1, 0.07, Q.alu()), 1.4, 0.5, -0.42), put(box(2.87, 0.07, 0.07, Q.alu()), 0, 15 * B + 0.58, -0.42)); s = Q.bake(s); s.position.x = x; g.add(s); var y = yazili(2.6, 0.44, KOYU, AK, i ? "Bu yıl yok" : "Yapılacak", 512); y.position.set(x, 0.25, 0.606); g.add(y); });
    /* 10 gün çizgisi */ var cz = grup(g, X[0], 0.5 + 10 * B, 0); cz.add(put(box(3.3, 0.05, 0.06, E.glow(mm("#ff5a50"), "#ff5a50", 0.4)), -0.1, -0.025, 0.56)); var et = yazili(1.15, 0.42, "#12110f", "#ff8d86", "10 gün", 256); et.position.set(-2.2, 0.03, 0.6); cz.add(et);
    var blok = IS.map(function (q) { var b = grup(g, X[1], 0.5, 0), h = q[2] * B - 0.03, y = yazili(2.45, Math.min(h * 0.86, 0.52), q[3], q[4], q[1] + " · " + q[2] + " gün", 512); b.add(put(R(2.6, h, 0.95, 0.04, Q.plastic(q[3])), 0, 0)); y.position.set(0, h / 2, 0.479); b.add(y); return b; });
    function var_(id) { return S.hepsi ? 1 : id === "yakin" ? S.atis === "yakin" || S.atis === "iki" : id === "uzak" ? S.atis === "uzak" || S.atis === "iki" : +S[id]; }
    function gun() { return IS.reduce(function (a, q) { return a + (var_(q[0]) ? q[2] : 0); }, 0); }
    function puan() { var y = var_("yakin"), u = var_("uzak"); return !var_("surus") ? 0 : (var_("topla") ? y && u ? 26 : u ? 22 : y ? 20 : 0 : 0) + (var_("tirman") ? 12 : 0); }
    var V = { cam: [0.9, 3.4, 11], look: [0, 2.3, 0], fov: 34 };
    return { states: { adli: V, raf: V }, ilk: { hepsi: 0, surus: 0, topla: 0, atis: "yok", tirman: 0 }, durum: { raf: { surus: 1 } },
      update: function (t, dt) { var h = [0, 0]; IS.forEach(function (q, i) { var n = var_(q[0]) ? 0 : 1, b = blok[i]; b.position.x = damp(b.position.x, X[n], 7, dt); b.position.y = damp(b.position.y, 0.5 + h[n] * B, 7, dt); b.position.z = Math.sin(clamp((b.position.x - X[0]) / (X[1] - X[0]), 0, 1) * PI) * 1.1; h[n] += q[2]; }); },
      olc: function () { var n = gun(); return [{ k: "puan", ad: "Beklenen puan", v: puan(), b: "puan", en: 0, cok: 40 }, { k: "gun", ad: "İş", v: n, b: "gün", en: 0, cok: 15 }, { k: "bos", ad: "Boş kalan", v: 10 - n, b: "gün", en: -5, cok: 10 }]; } };
  });

  /* ===== pt00l09: komut anlaşılana kadar giden yol. Yol = hız × süre; fren yolu sayılmaz. Süreler örnektir ===== */
  sahne("s_cagri", function (k, S) {
    var M = 1.2, X0 = -3.1, Z = 0.45, g = hali(k.root, 8.4, 4, "#77727b"), r = grup(g, 0, 0, Z, PI / 2), bot = robo({ tip: "toplayan" }), en = grup(g, X0 + 4 * M + 0.72, 0, Z), z = 0, kos = 0, bit = 0, sars = 0, i;
    bot.scale.setScalar(0.95); r.add(bot); en.add(Q.bake(G(put(R(0.3, 0.75, 1.5, 0.05, Q.plastic("#4a4449")), 0, 0), put(box(0.31, 0.16, 1.51, mm(SARI)), 0, 0.42))));
    for (i = 0; i <= 4; i++) { serit(g, 0.04, 0.5, X0 + i * M + 0.57, 1.3, AK); var no = yazili(0.85, 0.46, "#77727b", AK, i + " m", 128); no.rotation.x = -PI / 2; no.position.set(X0 + i * M + 0.57, 0.008, 1.75); g.add(no); }
    var ek = [[-2.5, KIRMIZI, 3.3], [0.5, "#5f8f75", 1.5], [2.6, "#d8a23a", 1.5]].map(function (q, i) { var p = grup(g, q[0], 0, -1.35), m = manken({ ust: q[1], kol: i ? 0.4 : 1.1, dirsek: 0.7 }), b = ekran(q[2], 0.62, i ? 256 : 512, AK); p.add(m); b.position.set(q[0] + (i ? 0 : 0.2), 2.2, -1.35); g.add(b); return { p: p, b: b }; });
    function sure() { return (S.soz === "uzun" ? 2 : 0.5) + (S.kisi - 1) * 0.5; } function yol_() { return S.hiz * sure(); } function carpar() { return yol_() >= 4; }
    var V = { cam: [0.6, 4.6, 9], look: [0, 0.8, 0], fov: 34 };
    k.ad("engel", X0 + 4 * M + 0.72, 1.05, Z, g);
    return { states: { adli: V, dur: V }, ilk: { soz: "uzun", kisi: 1, hiz: 3, basla: 0 }, durum: { adli: { ad: 1 } }, sifir: function () { z = 0; kos = 0; bit = 0; sars = 0; },
      deg: function (id) { if (id === "basla") { z = 0; kos = 1; bit = 0; } else if (id && id !== "ad") { z = 0; kos = 0; bit = 0; } ek.forEach(function (q, i) { q.p.visible = q.b.visible = i < S.kisi; q.b.userData.ciz(i + S.soz, function (x, w, h) { yaz(x, i ? i === 1 ? "Sola!" : "Devam!" : S.soz === "uzun" ? "Şey, biraz yavaşla, hatta dur" : "Dur!", w / 2, h * 0.54, h * 0.62, "#12110f", "center", w * 0.92); }); }); },
      update: function (t, dt) { var son = Math.min(4, yol_()); if (kos) { z += Math.min(dt, 0.1) * S.hiz; if (z >= son) { z = son; kos = 0; bit = 1; if (carpar()) sars = 1; } } sars = damp(sars, 0, 5, dt); r.position.x = X0 + z * M; en.rotation.z = -Math.sin(sars * 9) * sars * 0.08; },
      olc: function () { return [{ k: "durum", ad: "Robot", v: bit ? carpar() ? "çarptı" : "durdu" : kos ? "gidiyor" : "bekliyor" }, { k: "yol", ad: "Gittiği yol", v: bit ? Math.min(4, yol_()) : "…", b: bit ? "m" : "", h: 1, en: 0, cok: 4 }, { k: "sure", ad: "Komut süresi", v: sure(), b: "sn", h: 1, en: 0, cok: 3 }]; },
      parca: { robot: r, engel: en } };
  });

  /* ===== sc00l02: altı robot, birkaç gözlemci. Bakmadığın anda atılan sayılmaz ===== */
  function sayac(renk) { /* elde tutulan mekanik sayaç: krom gövde, pencere, basma kolu */
    var g = new T.Group(), s = new T.Group(), kr = Q.steel("#d4cfd0"), kol = grup(g, 0.24, 0.42, 0); s.add(put(Q.lathe([[0, -0.15], [0.32, -0.15], [0.37, -0.1], [0.37, 0.1], [0.32, 0.15], [0, 0.15]], kr, 36, "z"), 0, 0.4, 0, PI / 2), put(R(0.5, 0.09, 0.42, 0.03, Q.plastic(renk)), 0, 0), put(R(0.52, 0.2, 0.05, 0.03, Q.plastic("#1d1a1c")), 0, 0.33, 0.145), put(rod(0.06, 0.07, kr, "x", 16), -0.4, 0.4, 0, 0, 0, PI / 2)); g.add(Q.bake(s)); kol.add(Q.bake(G(put(box(0.1, 0.03, 0.12, kr), 0.12, 0.17), put(box(0.03, 0.16, 0.1, kr), 0.08, 0.03), put(R(0.2, 0.05, 0.16, 0.02, Q.plastic(renk)), 0.15, 0.19))));
    var e = ekran(0.42, 0.15, 128, "#f6f1e6"); e.position.set(0, 0.43, 0.205); g.add(e); g.userData = { kol: kol, yaz: function (n) { e.userData.ciz(n, function (x, w, h) { yaz(x, ("00" + n).slice(-3), w / 2, h * 0.56, h * 0.95, "#12110f"); }); } }; return g; }
  sahne("s_gozlem", function (k, S) {
    var RENK = ["#fbbf24", "#7fb795", "#ea6565", "#8fb8ea", "#e6e2e2", "#d58ad0"], g = sahaKur(k.root, { w: 8.4, d: 4.6, acik: 1 }), SUR = 14, BAK = 1.2, H = [hedef(g, -3.2, 0, KIRMIZI), hedef(g, 3.2, 0, MAVI)], tp = toplar(g, 24, 0.1), rb = [], hl = [], sy = [], i, z = 0, kos = 0, sayim = [0, 0, 0, 0, 0, 0], ger = 0, benim = 0, kolT = 0;
    k.root.position.z = -1.2; var YER = [[-1.5, -1.6], [-1.2, 0.1], [-1.6, 1.6], [1.5, -1.6], [1.2, 0.1], [1.6, 1.6]];
    var OLAY = [[1.3, 3.6, -5, 7.7, 10.1, 12.4], [0.9, 2.9, 5.2, 6.6, 9.2, 11.4, 13], [2.2, 4.6, -7.1, 9.7, 12.1], [1.7, 4.1, 6.2, -8.3, 10.8], [0.6, 3.2, 5.7, 8, 10.4, 12.7], [2.5, 5, 8.8, -11.9]]; /* eksi: hedefi ıskalayan atış */
    var BIR = [0.9, 2.4, -3.6, 4.7, 5.9, 7.4, -8.6, 9.6, 11, 12.6];
    for (i = 0; i < 6; i++) { var r = robo({ renk: i < 3 ? KIRMIZI : MAVI }); r.scale.setScalar(0.85); r.position.set(YER[i][0], 0, YER[i][1]); g.add(r); rb.push(r); var h = E.mesh(new T.TorusGeometry(0.66, 0.045, 8, 44).rotateX(PI / 2), E.glow(mm("#fff"), "#fff", 0.4), 0, 0.03, 0); h.castShadow = false; g.add(h); hl.push(h); }
    var masa = grup(k.root, 0, 0, 3.75), mt = new T.Group(); mt.add(put(R(7.6, 0.1, 1.05, 0.05, Q.wood("#c9a86a")), 0, 0.55)); [-1, 1].forEach(function (q) { mt.add(put(box(0.08, 0.55, 0.8, Q.alu("#8d888c")), q * 3.4, 0)); }); masa.add(Q.bake(mt)); for (i = 0; i < 6; i++) { var c = grup(masa, -3.1 + i * 1.24, 0.65, 0.05), st = {}; RENK.forEach(function (q) { st[q] = null; }); c.scale.setScalar(1.05); sy.push({ g: c, st: st }); }
    function takS(i, renk) { var a = sy[i], j; for (j in a.st) if (a.st[j]) a.st[j].visible = false; if (!a.st[renk]) { a.st[renk] = sayac(renk); a.g.add(a.st[renk]); } a.st[renk].visible = true; a.son = a.st[renk]; }
    var tek = grup(masa, 0, 0.65, 0.05), tekS = sayac("#fbbf24"); tekS.scale.setScalar(1.7); tek.add(tekS); dokun(tek, 1.6, 1.5, 0.9, 0, 0.6);
    function say() { return !!S.tek; } function olay(i) { return say() ? (i === 1 ? BIR : []) : OLAY[i]; }
    function kim(i) { return i % S.gozlemci; } function bakan(o, t) { var l = [], i; for (i = 0; i < 6; i++) if (kim(i) === o) l.push(i); return l[Math.floor(t / BAK) % l.length]; }
    function don2() { z = 0; benim = 0; ger = 0; sayim = [0, 0, 0, 0, 0, 0]; }
    function bas() { if (say()) { benim++; kolT = 1; } }
    k.ad("altı robotun sayacı", 0, 1.75, 0, masa);
    return { states: { izle: { cam: [0, 7.4, 9.6], look: [0, 0.5, 0.6], fov: 34 }, adli: { cam: [0, 7.4, 9.6], look: [0, 0.5, 0.6], fov: 34 }, say: { cam: [0, 6.6, 9.6], look: [0, 0.5, 0.8], fov: 34 } }, ilk: { gozlemci: 1, basla: 0, tek: 0 }, durum: { adli: { ad: 1 }, say: { tek: 1 } }, sifir: function () { kos = 0; don2(); },
      deg: function (id) { if (id === "basla") { don2(); kos = 1; } else if (id === "gozlemci") { don2(); kos = 0; } else if (id === "say") bas(); for (var i = 0; i < 6; i++) { takS(i, RENK[kim(i)]); sy[i].g.visible = !say(); rb[i].visible = !say() || i === 1 || i === 4 || i === 3; } tek.visible = say(); },
      update: function (t, dt) { var n = 0, o, a = z; if (kos) { z += Math.min(dt, 0.1); if (z >= SUR + 0.8) kos = 0; } hl.forEach(function (h) { h.visible = false; }); if (say()) { hl[1].visible = true; hl[1].position.x = rb[1].position.x; hl[1].position.z = rb[1].position.z; hl[1].material.emissive.copy(K.col(SARI)); hl[1].material.color.copy(K.col(SARI)); }
        else for (o = 0; o < Math.min(6, S.gozlemci); o++) { var w = bakan(o, z), hh = hl[w]; hh.visible = true; hh.position.set(rb[w].position.x, 0.03, rb[w].position.z); hh.material.color.copy(K.col(RENK[o])); hh.material.emissive.copy(K.col(RENK[o])); }
        for (var i = 0; i < 6; i++) { var s = i < 3 ? -1 : 1, hd = H[i < 3 ? 0 : 1].userData, sal = kos ? Math.sin(z * 1.1 + i * 2) : 0; rb[i].position.x = damp(rb[i].position.x, YER[i][0] + sal * 0.28, 5, dt); rb[i].position.z = damp(rb[i].position.z, YER[i][1] + (kos ? Math.cos(z * 0.8 + i) * 0.16 : 0), 5, dt); don(rb[i], Math.atan2(hd.x - rb[i].position.x, hd.z - rb[i].position.z), dt > 1 ? 9 : dt);
          olay(i).forEach(function (e) { var is = e > 0, q = Math.abs(e), v = q + 0.65; if (kos || z > SUR) { if (a < v && z >= v && is) { ger++; if (!say() && bakan(kim(i), v) === i) { sayim[i]++; } } } if (z > q && z < v && n < 24) ucus(tp, n++, [rb[i].position.x, 0.72, rb[i].position.z], [hd.x + (is ? 0 : -s * 0.1), is ? hd.y - 0.1 : 0.5, hd.z + (is ? 0 : 0.95)], (z - q) / 0.65, 0.7); if (!is && z >= v && n < 24) tp.koy(n++, hd.x - s * (0.1 + Math.min(0.5, z - v)), 0.1, hd.z + 0.95 + Math.min(0.5, z - v)); }); if (sy[i].son) sy[i].son.userData.yaz(sayim[i]); }
        for (; n < 24; n++) tp.koy(n, 0, -2, 0, 0); kolT = damp(kolT, 0, 12, dt); tekS.userData.kol.rotation.z = -kolT * 0.3; tekS.userData.yaz(benim); },
      olc: function () { var b = !kos && z > SUR, y = sayim.reduce(function (a, c) { return a + c; }, 0); if (say()) return [{ k: "senin", ad: "Senin sayın", v: benim, en: 0, cok: 14 }, { k: "gercek", ad: "Gerçek", v: b ? ger : "…", en: 0, cok: 14 }, { k: "ozet", ad: "Sonuç", v: !b ? "…" : benim === ger ? "tam saydın" : ger + " top girdi, sen " + benim + " saydın" }];
        var fazla = Math.max(0, S.gozlemci - 6); return [{ k: "yakalanan", ad: "Yazılan", v: b ? 100 * y / ger : "…", b: b ? "%" : "", en: 0, cok: 100, uyari: !b ? "" : fazla ? fazla + " gözlemci boş durdu: sahada izlenecek altı robot var." : y < ger ? "Kaçan atış var. Bir gözlemci aynı anda yalnız bir robota bakabilir." : "" }, { k: "bos", ad: "Boş duran", v: fazla, en: 0, cok: 2 }, { k: "yazilan", ad: "Sayaçlar", v: y, en: 0, cok: 32 }, { k: "gercek", ad: "Gerçek", v: b ? ger : "…", en: 0, cok: 32 }]; },
      parca: { sayac: masa, hedef: H[0], robot: rb[1] }, tutamak: function (d) { return d === "say" ? [{ o: tek, id: "bas", eksen: "y", adim: 0, min: 0, max: 0, oku: function () { return 0; }, tut: function (b) { if (b) bas(); } }] : []; } };
  });

  /* ===== sc00l03: sayıları oku. Her cam tüp bir maç; plaka ortalama, bayrak ortanca ===== */
  sahne("s_veri", function (k, S) {
    var A0 = [8, 8, 9, 7, 8], B0 = [2, 14, 3, 13, 8], N = 5, TB = 20, BO = 0.125, dx = 1.12, takim = [], ad = ["A", "B"], cam0 = K.mat("glass"), i;
    function kurT(t, z, x0) {
      var g = grup(k.root, x0, 0, z), s = new T.Group(), W = N * dx + 0.5, r = { g: g, tup: [], sira: [], ort: 0 }; s.add(put(R(W, 0.2, 1, 0.06, Q.wood("#c9a86a")), 0, 0)); for (i = 0; i < N; i++) s.add(put(Q.lathe([[0.2, 0], [0.24, 0], [0.24, 0.07], [0.2, 0.07]], Q.steel(), 28), (i - 2) * dx, 0.2)); g.add(Q.bake(s));
      var ta = yazili(0.5, 0.34, t ? MAVI : KIRMIZI, "#fff", ad[t]); ta.position.set(-W / 2 + 0.32, 0.1, 0.512); ta.scale.set(0.9, 0.45, 1); g.add(ta); g.add(put(box(0.5, 0.01, 0.01, mm(AK)), 0, 0));
      for (i = 0; i < N; i++) { var q = grup(g, (i - 2) * dx, 0.2, 0), c = E.mesh(new T.CylinderGeometry(0.21, 0.21, TB * BO + 0.1, 28, 1, true), cam0, 0, TB * BO / 2 + 0.05, 0), hk = E.mesh(new T.TorusGeometry(0.21, 0.012, 8, 28).rotateX(PI / 2), Q.alu(), 0, TB * BO + 0.1, 0); q.add(c, hk); var tp = toplar(q, TB, 0.1, t ? "#6fa3dc" : "#e0655c"), l = yazili(0.4, 0.2, "#f6f1e6", "#12110f", (i + 1) + ". maç"); l.position.set(0, -0.1, 0.512); q.add(l); var sy = ekran(0.5, 0.36, 128, "#12110f"); sy.position.set(0, 0.17, 0.42); sy.rotation.x = -0.35; q.add(put(box(0.54, 0.02, 0.1, Q.plastic(KOYU)), 0, 0, 0.4)); q.add(sy); r.tup.push({ g: q, tp: tp, v: 0, h: 0, i: i, sy: sy }); }
      var pl = grup(g), pm = K.mat("glass").clone(); pm.color = K.col(SARI); pm.opacity = 0.4; pl.add(E.mesh(new T.BoxGeometry(W - 0.1, 0.035, 0.62), pm)); [-1, 1].forEach(function (q) { pl.add(put(box(0.07, 0.05, 0.7, mm(SARI)), q * (W / 2 - 0.05), -0.025)); g.add(put(rod(0.025, TB * BO + 0.3, Q.steel(), "y", 10), q * (W / 2 - 0.05), 0.2 + (TB * BO + 0.3) / 2, -0.3)); }); r.pl = pl;
      var by = grup(g); by.add(put(rod(0.022, 0.62, Q.steel(), "y", 10), 0, 0.31), put(box(0.44, 0.26, 0.02, mm("#7fb795")), 0.23, 0.35)); var bz = yazili(0.4, 0.2, "#7fb795", "#12110f", "ortanca"); bz.position.set(0.23, 0.48, 0.012); by.add(bz); r.by = by;
      var ez = E.mesh(new T.BoxGeometry(W - 0.1, 0.02, 0.02), mm(AK), 0, 0, 0.3); g.add(ez); r.ez = ez; r.lO = k.ad("ortalama", -W / 2 + 0.4, 0.2, 0, pl); return r; }
    takim = [kurT(0, 0, 0), kurT(1, 0, 0)];
    var raf = grup(k.root), rf = new T.Group(); [-1, 1].forEach(function (q) { [-1.25, 0.1].forEach(function (z) { rf.add(put(box(0.09, 3.1, 0.09, Q.alu()), q * 3.12, 0, z)); }); rf.add(put(box(0.09, 0.09, 1.35, Q.alu()), q * 3.12, 3.02, -0.57)); }); rf.add(put(box(6.3, 0.09, 0.09, Q.alu()), 0, 3.02, 0.1), put(box(6.3, 0.09, 0.09, Q.alu()), 0, 3.02, -1.25)); raf.add(Q.bake(rf));
    function deger(t) { var a = (t ? B0 : A0).slice(); if (S.tek) a[4] = S.son; return a; } function ort(a) { return a.reduce(function (x, y) { return x + y; }, 0) / a.length; } function sirali(a) { return a.slice().sort(function (x, y) { return x - y; }); } function tutan(a) { return a.filter(function (v) { return v >= S.esik; }).length; }
    var son = grup(k.root); dokun(son, 0.7, 4, 0.8, 2 * dx, 2, 0);
    return { states: { tek: { cam: [0.8, 3.3, 9], look: [0, 1.7, 0], fov: 32 }, adli: { cam: [0.8, 3.3, 9], look: [0, 1.7, 0], fov: 32 }, iki: { cam: [0.8, 4.6, 11], look: [0, 2.9, 0], fov: 32 }, ikiadli: { cam: [0.8, 4.6, 11], look: [0, 2.9, 0], fov: 32 } }, ilk: { son: 8, sirali: 0, esik: 0, tek: 0 }, durum: { tek: { tek: 1 }, adli: { tek: 1, ad: 1 }, ikiadli: { ad: 1 } },
      sifir: function (d) { var iki = !S.tek; takim[1].g.visible = raf.visible = iki; takim[0].g.position.set(0, 0, iki ? 0.65 : 0); takim[1].g.position.set(0, 3.11, -0.57); takim.forEach(function (t) { t.tup.forEach(function (q, i) { q.g.position.x = (i - 2) * dx; }); }); },
      deg: function () { takim.forEach(function (t, ti) { var a = deger(ti), o = a.map(function (v, i) { return i; }); o.sort(function (p, q) { return a[p] - a[q] || p - q; }); t.orta = o[2]; t.tup.forEach(function (q, i) { q.v = a[i]; q.yer = S.sirali ? o.indexOf(i) : i; q.sy.userData.ciz(a[i] + "|" + (S.esik && a[i] >= S.esik), function (x, w, h) { if (S.esik && a[i] >= S.esik) { x.fillStyle = YESIL; x.fillRect(0, 0, w, h); } yaz(x, "" + a[i], w / 2, h * 0.56, h * 0.8, S.esik && a[i] >= S.esik ? "#12110f" : AK); }); }); t.ort = ort(a); }); },
      update: function (t, dt) { takim.forEach(function (T0) { T0.tup.forEach(function (q) { q.h = damp(q.h, q.v, 8, dt); q.g.position.x = damp(q.g.position.x, (q.yer - 2) * dx, 5, dt); for (var j = 0; j < TB; j++) q.tp.koy(j, (j % 2 ? 1 : -1) * 0.082, 0.1 + j * BO, (j % 4 < 2 ? 1 : -1) * 0.03, clamp(q.h - j, 0, 1)); }); T0.pl.position.y = damp(T0.pl.position.y, 0.2 + 0.015 + T0.ort * BO, 8, dt); var o = T0.tup[T0.orta]; T0.by.position.set(damp(T0.by.position.x, o.g.position.x + 0.02, 9, dt), damp(T0.by.position.y, 0.2 + TB * BO + 0.1, 8, dt), 0); T0.by.visible = !!S.sirali; T0.ez.visible = S.esik > 0; T0.ez.position.y = damp(T0.ez.position.y, 0.2 + S.esik * BO, 10, dt); }); },
      olc: function () { var a = deger(0), b = deger(1); if (S.tek) { var s = sirali(a); return [{ k: "ortalama", ad: "Ortalama", v: ort(a), b: "parça", h: 1, en: 6, cok: 11 }, { k: "ortanca", ad: "Ortanca", v: s[2], b: "parça", en: 0, cok: 20 }, { k: "yayilim", ad: "En çok ile en az farkı", v: s[4] - s[0], en: 0, cok: 20 }]; }
        return [{ k: "tutanA", ad: "A, eşiği geçen maç", v: tutan(a), en: 0, cok: 5 }, { k: "tutanB", ad: "B, eşiği geçen maç", v: tutan(b), en: 0, cok: 5 }, { k: "ortA", ad: "A ortalaması", v: ort(a), en: 0, cok: 20 }, { k: "ortB", ad: "B ortalaması", v: ort(b), en: 0, cok: 20 }]; },
      parca: { A: takim[0].g, B: takim[1].g }, tutamak: function () { return S.tek ? [k.tut(takim[0].tup[4].g, "son", "y", 0.06, 0, 20, 1)] : []; } };
  });

  /* ===== sc00l06: sıralama puanı. mac: tek maçtan kaç puan çıkar. sira: dört maç sonunda iki takım ===== */
  sahne("s_siralama", function (k, S) {
    var A = grup(k.root), B = grup(k.root), ST = 0.15, i, j; function pul(renk) { return Q.lathe([[0.08, 0], [0.33, 0], [0.36, 0.03], [0.36, 0.1], [0.33, 0.13], [0.08, 0.13]], mm(renk, { roughness: 0.45 }), 36); }
    function yigin(p, x, z) { var g = grup(p, x, 0, z), l = []; g.add(Q.bake(G(Q.lathe([[0, 0], [0.45, 0], [0.45, 0.06], [0.4, 0.1], [0, 0.1]], Q.wood("#c9a86a"), 36), put(rod(0.045, 1.15, Q.steel(), "y", 14), 0, 0.62)))); for (var q = 0; q < 6; q++) { var a = pul(AK), b = pul(SARI); g.add(a, b); l.push({ a: a, b: b, y: 2 }); } g.userData = { l: l, son: 0, bon: 0 }; return g; }
    function yiginGit(g, dt) { g.userData.l.forEach(function (q, i) { var u = g.userData, var1 = i < u.son + u.bon; q.a.visible = var1 && i < u.son; q.b.visible = var1 && i >= u.son; q.y = var1 ? damp(q.y, 0.1 + i * ST, 9 - i * 0.7, dt) : 2.2; q.a.position.y = q.b.position.y = q.y; }); }
    /* tek maç: skor panosu, iki ölçüm sütunu, puan pulları */
    var h1 = hali(A, 7.4, 4), pn = tabela(3.6, 1.1, 768, 2.1); pn.position.set(0, 0, -1.5); h1.add(pn); var yg = yigin(h1, 2.3, 0.75); yg.scale.setScalar(1.25);
    function sutun(x, en, isaretler, renk) { var g = grup(h1, x, 0, 0.7), s = new T.Group(), H = 1.75, d = E.mesh(new T.CylinderGeometry(0.31, 0.31, 1, 32), mm(renk, { roughness: 0.5 }), 0, 0, 0), is = []; s.add(put(Q.lathe([[0, 0], [0.52, 0], [0.52, 0.08], [0.46, 0.13], [0, 0.13]], Q.plastic(KOYU), 36), 0, 0), put(Q.lathe([[0.34, 0], [0.4, 0], [0.4, 0.05], [0.34, 0.05]], Q.alu(), 36), 0, 0.13 + H)); g.add(Q.bake(s), d, E.mesh(new T.CylinderGeometry(0.35, 0.35, H, 36, 1, true), K.mat("glass"), 0, 0.13 + H / 2, 0));
      isaretler.forEach(function (v) { var m = E.glow(mm("#d9cdbb"), SARI, 0), r = E.mesh(new T.TorusGeometry(0.38, 0.028, 8, 36).rotateX(PI / 2), m, 0, 0.13 + v / en * H, 0), l = yazili(0.44, 0.22, "#f6f1e6", "#12110f", "" + v); l.position.set(0.58, 0.13 + v / en * H, 0.2); g.add(r, l); is.push({ v: v, m: m }); }); g.userData = { git: function (v, dt) { this.h = damp(this.h || 0, v / en * H, 7, dt); d.scale.y = Math.max(0.004, this.h); d.position.y = 0.13 + this.h / 2; is.forEach(function (q) { q.m.emissiveIntensity = v >= q.v ? 1 : 0; q.m.color.copy(K.col(v >= q.v ? SARI : "#8d8684")); }); } }; return g; }
    var c1 = sutun(-2.3, 400, [100, 360], "#e0a92a"), c2 = sutun(-0.3, 60, [50], "#6f9fd8"); k.ad("oyun parçası", -2.3, 2.3, 0.7, h1); k.ad("tırmanma puanı", -0.3, 2.3, 0.7, h1); k.ad("sıralama puanı", 2.3, 1.95, 0.75, h1); k.ad("maç sonucu", 0, 3.5, -1.5, h1);
    /* iki takım, dörder maç; arkada sıra direği */
    var h2 = hali(B, 8.8, 4.6), tk = [0, 1].map(function (t) { var z = t ? 1.2 : -0.75, l = [], b = yazili(0.7, 0.5, t ? MAVI : KIRMIZI, "#fff", t ? "B" : "A"); for (i = 0; i < 4; i++) l.push(yigin(h2, -2 + i * 1.12, z)); var ay = Q.bake(G(R(0.84, 0.64, 0.12, 0.04, Q.plastic(KOYU)))); ay.position.set(-3.4, 0, z); h2.add(ay); b.position.set(-3.4, 0.33, z + 0.075); h2.add(b); return l; });
    var dr = grup(h2, 3.35, 0, 0.2); dr.add(Q.bake(G(put(R(1.3, 0.1, 0.8, 0.05, Q.plastic(KOYU)), 0, 0), put(rod(0.045, 3.2, Q.alu(), "y", 16), -0.32, 1.65), put(rod(0.045, 3.2, Q.alu(), "y", 16), 0.32, 1.65)))); for (i = 0; i <= 6; i++) dr.add(put(box(0.9, 0.012, 0.02, mm("#d9cdbb")), 0, 0.2 + i * 0.48, -0.05)); var fl = [0, 1].map(function (t) { var g = grup(dr, t ? 0.32 : -0.32, 0.2, 0.05), e = ekran(0.56, 0.42, 256, t ? MAVI : KIRMIZI); g.add(put(R(0.62, 0.48, 0.06, 0.02, Q.plastic(KOYU)), 0, -0.24)); e.position.z = 0.068; g.add(e); g.userData.e = e; return g; });
    k.ad("A takımı", -3.4, 0.95, -0.75, h2); k.ad("B takımı", -3.4, 0.95, 1.2, h2); k.ad("maç başına puan", 3.35, 3.5, 0.2, h2);
    function ma(t) { var g = t ? S.bGal : S.aGal, b = t ? S.bBonus : S.aBonus; return (g * 3 + b * 4) / 4; }
    function sp() { return { r: { kazandi: 3, berabere: 1, kaybetti: 0 }[S.sonuc], b: (S.parca >= 100 ? 1 : 0) + (S.parca >= 360 ? 1 : 0) + (S.tirman >= 50 ? 1 : 0) }; }
    function mac(d) { return d === "mac" || d === "macadli"; } var V1 = { cam: [0.8, 4, 9], look: [0, 1.4, 0], fov: 34 }, V2 = { cam: [0.4, 5.6, 9], look: [0, 0.9, 0], fov: 34 };
    return { states: { mac: V1, macadli: V1, sira: V2, adli: V2 }, ilk: { parca: 60, tirman: 20, sonuc: "kaybetti", aGal: 3, aBonus: 0, bGal: 2, bBonus: 0 }, durum: { adli: { ad: 1 }, macadli: { ad: 1 } }, sifir: function (d) { A.visible = mac(d); B.visible = !A.visible; },
      deg: function () { var p = sp(), f = { kazandi: [118, 96, "kazandın"], berabere: [104, 104, "berabere"], kaybetti: [92, 115, "kaybettin"] }[S.sonuc]; yg.userData.son = p.r; yg.userData.bon = p.b; pn.userData.e.userData.ciz(S.sonuc, function (x, w, h) { x.fillStyle = KIRMIZI; x.fillRect(0, 0, w * 0.32, h); x.fillStyle = MAVI; x.fillRect(w * 0.68, 0, w * 0.32, h); yaz(x, "" + f[0], w * 0.16, h * 0.54, h * 0.55); yaz(x, "" + f[1], w * 0.84, h * 0.54, h * 0.55); yaz(x, f[2], w / 2, h * 0.54, h * 0.26, AK, "center", w * 0.33); });
        tk.forEach(function (l, t) { l.forEach(function (g, i) { g.userData.son = i < (t ? S.bGal : S.aGal) ? 3 : 0; g.userData.bon = t ? S.bBonus : S.aBonus; }); var v = ma(t); fl[t].userData.e.userData.ciz(v, function (x, w, h) { yaz(x, t ? "B" : "A", w / 2, h * 0.27, h * 0.36); yaz(x, sayi(v, 2), w / 2, h * 0.7, h * 0.4); }); }); },
      update: function (t, dt, d) { if (mac(d)) { yiginGit(yg, dt); c1.userData.git(S.parca, dt); c2.userData.git(S.tirman, dt); } else { tk.forEach(function (l) { l.forEach(function (g) { yiginGit(g, dt); }); }); fl.forEach(function (f, i) { f.position.y = damp(f.position.y, 0.2 + 0.26 + ma(i) * 0.48, 5, dt); }); } },
      olc: function (d) { if (mac(d)) { var p = sp(); return [{ k: "sp", ad: "Sıralama puanı", v: p.r + p.b, en: 0, cok: 6 }, { k: "sonuc", ad: "Sonuçtan", v: p.r, en: 0, cok: 3 }, { k: "ek", ad: "Görevlerden", v: p.b, en: 0, cok: 3 }]; } var a = ma(0), b = ma(1); return [{ k: "b", ad: "B, maç başına", v: b, h: 2, en: 0, cok: 6 }, { k: "a", ad: "A, maç başına", v: a, h: 2, en: 0, cok: 6 }, { k: "onde", ad: "Sıralamada önde", v: a > b ? "A" : b > a ? "B" : "eşit" }]; },
      parca: { pullar: yg, pano: pn, parca: c1, tirman: c2 } };
  });

  /* ===== sc00l04: maç planı. Üçüncü robot atsın mı, savunsun mu; savunursa nerede dursun ===== */
  sahne("s_plan", function (k, S) {
    var g = sahaKur(k.root, { w: 9.4, d: 5, acik: 1 }), H = [hedef(g, -3.5, 1.3, KIRMIZI), hedef(g, 3.5, 1.3, MAVI)], tp = toplar(g, 24, 0.1), i, ph = 0, can = 0, akt = 0, pano = tabela(3.2, 0.95, 640, 1.4), ZR = -1.35, X = function (y) { return -3.4 + y * 0.68; };
    pano.position.set(0, 0, -3.1); k.root.add(pano, put(Q.box(2.9, 0.06, 0.8, mm("#8b868d", { roughness: 0.95 })), 0, 0, -3.1));
    /* rakibin yolu: solda alma yeri, ortada iki engel arası dar geçit, sağda atış yeri */
    var s = new T.Group(); [[0, -2.2, 0.5], [0, -0.15, 0.75]].forEach(function (p) { s.add(put(R(1.3, 0.5, p[2], 0.06, Q.plastic("#5d6b80")), p[0], 0, p[1]), put(box(1.31, 0.06, p[2] + 0.01, mm("#8fa1ba")), p[0], 0.34, p[1])); }); s.add(put(R(0.5, 1.15, 0.9, 0.06, Q.plastic("#4a4449")), -4.3, 0, ZR), put(box(0.6, 0.06, 0.8, mm("#d2ccce")), -3.95, 0.55, ZR)); g.add(Q.bake(s));
    [0, 1].forEach(function (q) { var a = X(q ? 8 : 0), b = X(q ? 10 : 2), l = [[(a + b) / 2, ZR - 0.75, b - a, 0.05], [(a + b) / 2, ZR + 0.75, b - a, 0.05], [q ? a : b, ZR, 0.05, 1.5]]; l.forEach(function (p) { serit(g, p[2], p[3], p[0], p[1], SARI); }); });
    var guc = robo({ renk: MAVI }), r2 = robo({ renk: MAVI }), a1 = robo({ renk: KIRMIZI }), a2 = robo({ renk: KIRMIZI }), sv = robo({ tip: "savunma", renk: KIRMIZI }), at = robo({ renk: KIRMIZI }), uc = grup(g), U = [at, sv]; [guc, r2, a1, a2, sv, at].forEach(function (r) { r.scale.setScalar(0.8); }); g.add(guc, r2, a1, a2); uc.add(sv, at); dokun(uc, 1.1, 1, 1.1, 0, 0.4);
    k.ad("rakibin yolu", 0, 0.95, ZR, g); k.ad("korumalı bölge", X(1), 1.55, ZR, g); k.ad("korumalı bölge", X(9), 0.9, ZR, g); var lb = k.ad("üçüncü robot", 0, 1.1, 0, uc);
    function kat() { if (S.gorev !== "savun") return 1; var d = Math.abs(S.yer - 5); return S.yer < 2 || S.yer > 8 ? 1 : d <= 1 ? 0.4 : d <= 2 ? 0.65 : 0.85; } function faul() { return S.gorev === "savun" && (S.yer < 2 || S.yer > 8) ? 8 : 0; } function hesap() { return { biz: 26 + (S.gorev === "at" ? 10 : 0), rakip: Math.round(10 + S.guc * kat() + faul()) }; }
    return { states: { plan: { cam: [0, 9, 8.4], look: [0, 0.4, 0], fov: 34 }, adli: { cam: [0, 9, 8.4], look: [0, 0.4, 0], fov: 34 } }, ilk: { gorev: "at", yer: 3, guc: 35 }, durum: { adli: { ad: 1 } }, sifir: function () { ph = 0.2; can = 0; akt = 0; },
      deg: function (id) { if (id && id !== "ad") can = 9; sv.visible = S.gorev === "savun"; at.visible = !sv.visible; var h = hesap(); pano.userData.e.userData.ciz(h.biz + "|" + h.rakip, function (x, w, y) { x.fillStyle = KIRMIZI; x.fillRect(0, 0, w / 2, y); x.fillStyle = MAVI; x.fillRect(w / 2, 0, w / 2, y); yaz(x, "" + h.biz, w * 0.25, y * 0.42, y * 0.56); yaz(x, "" + h.rakip, w * 0.75, y * 0.42, y * 0.56); yaz(x, "puan / dakika", w * 0.25, y * 0.84, y * 0.17); yaz(x, "puan / dakika", w * 0.75, y * 0.84, y * 0.17); }); },
      update: function (t, dt) { can -= dt; akt = damp(akt, can > 0 ? 1 : 0, 4, dt); var D = dt > 1 ? 9 : dt * 2, m = dt > 1 ? 99 : 8, n = 0, q, hz = (dt > 1 ? 0 : dt) * akt, ka = kat(); if (S.gorev === "savun") { uc.position.x = damp(uc.position.x, X(S.yer), m, dt); uc.position.z = damp(uc.position.z, ZR, m, dt); don(uc, -PI / 2, D); } else { q = mekik([-3.1, -0.05], [-1.35, -0.25], ph * 1.1); uc.position.x = damp(uc.position.x, q.x, m, dt); uc.position.z = damp(uc.position.z, q.z, m, dt); don(uc, q.git > 0 ? PI / 2 : q.git < 0 ? -PI / 2 : -0.3, D); if (q.q === 0 && akt > 0.2) for (i = 0; i < 2; i++) ucus(tp, n++, [q.x, 0.65, q.z], [-3.5, 1.2, 1.3], ((ph * 9 + i * 0.5) % 1), 0.5); }
        ph += hz * 0.2; guc.userData.ph = (guc.userData.ph || 0.2) + hz * 0.24 * (S.guc / 35 * 0.7 + 0.3) * ka; q = mekik([-3.05, ZR], [2.75, ZR + 0.1], guc.userData.ph); var zg = q.z; if (S.gorev === "savun") { var f = q.x - X(S.yer); if (Math.abs(f) < 1) { zg += (S.yer > 6 || S.yer < 4 ? 0.95 : 0) * (1 - Math.abs(f)); if (S.yer >= 4 && S.yer <= 6 && q.git > 0) q.x = Math.min(q.x, X(S.yer) - 0.95); else if (S.yer >= 4 && S.yer <= 6) q.x = Math.max(q.x, X(S.yer) + 0.95); } } guc.position.x = damp(guc.position.x, q.x, m === 99 ? 99 : 5, dt); guc.position.z = damp(guc.position.z, zg, m === 99 ? 99 : 5, dt); don(guc, q.git > 0 ? PI / 2 : q.git < 0 ? -PI / 2 : q.q === 1 ? 0.3 : -PI / 2, D); if (q.q === 1 && akt > 0.2) for (i = 0; i < 3; i++) ucus(tp, n++, [guc.position.x, 0.65, guc.position.z], [3.5, 1.2, 1.3], ((ph * 9 + i * 0.33) % 1), 0.6);
        [[a1, [-2.2, 1.5], [-0.4, 1.2], 0], [a2, [-2.9, 2.1], [-0.5, 2.1], 0.4], [r2, [2.4, 1.5], [0.7, 1.6], 0.2]].forEach(function (o, j) { var w = mekik(o[1], o[2], ph * 0.9 + o[3]), v = j < 2 ? -1 : 1; o[0].position.x = damp(o[0].position.x, w.x, m, dt); o[0].position.z = damp(o[0].position.z, w.z, m, dt); don(o[0], w.git > 0 ? -v * PI / 2 : v * PI / 2, D); if (w.q === 0 && akt > 0.2) for (i = 0; i < 2; i++) ucus(tp, n++, [w.x, 0.65, w.z], [v * 3.5, 1.2, 1.3], ((ph * 9 + i * 0.5 + j * 0.2) % 1), 0.5); }); for (; n < 24; n++) tp.koy(n, 0, -2, 0, 0); },
      olc: function () { var h = hesap(); return [{ k: "fark", ad: "Fark", v: h.biz - h.rakip, b: "puan/dk", en: -35, cok: 20 }, { k: "biz", ad: "Biz", v: h.biz, b: "puan/dk", en: 0, cok: 40 }, { k: "rakip", ad: "Rakip", v: h.rakip, b: "puan/dk", en: 0, cok: 60 }, { k: "durum", ad: "Üçüncü robot", v: S.gorev === "at" ? "atıyor" : faul() ? "faul yapıyor" : S.yer >= 4 && S.yer <= 6 ? "geçidi tutuyor" : "savunuyor" }]; },
      parca: { guclu: guc, ucuncu: uc, hedef: H[0] }, tutamak: function () { return S.gorev === "savun" ? [k.tut(uc, "yer", "x", 0.018, 0, 10, 0.5)] : []; } };
  });

  /* ===== sc00l05: ittifak seçimi. aday: eş seç, iki sütun birlikte dolsun. sira: yılan sırası ===== */
  sahne("s_secim", function (k, S) {
    var A = grup(k.root), B = grup(k.root), g = hali(A, 9.6, 5), TA = { A: [4, 12], B: [8, 9], C: [13, 3], D: [6, 7], E: [9, 4] }, ADAY = ["B", "C", "D", "E"], rb = {}, i, BO = 0.115;
    function harf(p, t, renk, x, y, z) { var e = yazili(0.46, 0.34, renk, renk === "#f6f1e6" ? "#12110f" : "#fff", t, 128); e.position.set(x, y, z); p.add(e); return e; }
    function robotla(t, x, z) { var r = grup(g, x, 0, z), m = robo({ tip: t === "C" ? "toplayan" : t === "D" ? "savunma" : t === "E" ? "toplayan" : "atici", renk: t === "A" ? KIRMIZI : "#8d8890", vurgu: t === "C" || t === "E" ? "#e39a2d" : "#58a06e" }), kr = robo({ tip: t === "C" || t === "E" ? "toplayan" : t === "D" ? "savunma" : "atici", renk: KIRMIZI, vurgu: t === "C" || t === "E" ? "#e39a2d" : "#58a06e" }); m.scale.setScalar(0.95); kr.scale.setScalar(0.95); r.add(m, kr); r.userData = { m: m, kr: kr, x: x, z: z }; rb[t] = r; var lv = grup(r, 0, 0, 0.88); lv.add(Q.bake(G(put(R(0.62, 0.42, 0.05, 0.02, Q.plastic(KOYU)), 0, 0)))); harf(lv, t, t === "A" ? KIRMIZI : "#f6f1e6", 0, 0.21, 0.05); return r; }
    robotla("A", -3.3, 1.1); ADAY.forEach(function (t, i) { robotla(t, -3.8 + i * 1.6, -1.55); }); var yuva = grup(g, -1.55, 0, 1.1); [[0, -0.62, 1.3, 0.05], [0, 0.62, 1.3, 0.05], [-0.62, 0, 0.05, 1.3], [0.62, 0, 0.05, 1.3]].forEach(function (p) { serit(yuva, p[2], p[3], p[0], p[1], SARI); });
    /* iki cam sütun: toplanan ve atılan; aradaki plaka az olana iner */
    function sut(x, ad) { var c = grup(g, x, 0, 0.2), H = 26 * BO; c.add(Q.bake(G(Q.lathe([[0, 0], [0.5, 0], [0.5, 0.08], [0.44, 0.12], [0, 0.12]], Q.plastic(KOYU), 36), put(Q.lathe([[0.36, 0], [0.42, 0], [0.42, 0.05], [0.36, 0.05]], Q.alu(), 36), 0, 0.12 + H))), E.mesh(new T.CylinderGeometry(0.38, 0.38, H, 36, 1, true), K.mat("glass"), 0, 0.12 + H / 2, 0)); var a = E.mesh(new T.CylinderGeometry(0.33, 0.33, 1, 32), mm(KIRMIZI)), b = E.mesh(new T.CylinderGeometry(0.33, 0.33, 1, 32), mm("#e6e2e2")); c.add(a, b); var e = ekran(0.8, 0.3, 256, "#12110f"); e.position.set(0, 0.24, 0.52); e.rotation.x = -0.35; c.add(e); k.ad(ad, 0, 0.35 + H, 0, c); return { g: c, a: a, b: b, ha: 0, hb: 0, e: e, ad: ad }; }
    var s1 = sut(2.45, "toplama"), s2 = sut(3.95, "atış"), pl = grup(g, 3.2, 0, 0.2), pm = K.mat("glass").clone(); pm.color = K.col(SARI); pm.opacity = 0.5; pl.add(E.mesh(new T.BoxGeometry(2.6, 0.04, 0.95), pm), put(box(0.09, 0.07, 1, mm(SARI)), 1.3, -0.035), put(box(0.09, 0.07, 1, mm(SARI)), -1.3, -0.035)); k.ad("ittifakın hızı", 1.45, 0.1, 0.4, pl);
    /* yılan sırası */ var h2 = hali(B, 9.4, 4.6), h3 = grup(h2), KP = [], pk = [], X = function (i) { return -3.85 + i * 1.1; }; for (i = 0; i < 8; i++) { var q = grup(h2, X(i), 0, -1.55), m = robo({ renk: KIRMIZI }), n = robo({ renk: "#8d8890" }); m.scale.setScalar(0.72); n.scale.setScalar(0.72); q.add(m, n); var kt = grup(q, 0, 0, 0.72); kt.add(Q.bake(G(R(0.56, 0.44, 0.06, 0.02, Q.plastic(KOYU))))); harf(kt, (i + 1) + "", "#f6f1e6", 0, 0.22, 0.05); KP.push({ m: m, n: n }); }
    for (i = 0; i < 16; i++) { var r2 = i > 7, xi = X(r2 ? 15 - i : i), zi = r2 ? 1.55 : 0.3, p = grup(r2 ? h3 : h2, xi, 0, zi), a = Q.lathe([[0, 0], [0.36, 0], [0.38, 0.04], [0.38, 0.12], [0.34, 0.16], [0, 0.16]], mm("#a39ea6"), 36), y = Q.lathe([[0, 0], [0.36, 0], [0.38, 0.04], [0.38, 0.12], [0.34, 0.16], [0, 0.16]], mm(SARI), 36), e = ekran(0.46, 0.34, 128, "#12110f"); e.rotation.x = -PI / 2; e.position.y = 0.168; e.userData.ciz(i, (function (i) { return function (x, w, h) { yaz(x, "" + (i + 1), w / 2, h * 0.55, h * 0.85); }; })(i)); p.add(a, y, e); pk.push({ a: a, y: y }); }
    for (i = 0; i < 7; i++) { serit(h2, 0.3, 0.05, X(i) + 0.55, 0.3, AK); serit(h3, 0.3, 0.05, X(i) + 0.55, 1.55, AK); } serit(h3, 0.05, 0.42, X(7), 0.92, AK); k.ad("ilk tur", X(0), 0.75, 0.3, h2); k.ad("ikinci tur", X(0), 0.05, 2.25, h3); k.ad("ittifak liderleri", X(3) + 0.55, 1.4, -1.55, h2);
    function top() { var a = TA.A, b = TA[S.es] || [0, 0]; return { t: a[0] + b[0], a: a[1] + b[1], b: b }; } function gitti(t) { return S.giden === t; } var W1 = { cam: [0.2, 6, 9], look: [0, 0.8, 0], fov: 34 }, W2 = { cam: [0, 7.5, 7.5], look: [0, 0.2, 0], fov: 34 };
    return { states: { aday: W1, adli: W1, sira: W2, siraadli: W2 }, ilk: { es: "yok", giden: "yok", sira: 1, ikinci: 1 }, durum: { adli: { ad: 1 }, siraadli: { ad: 1 } }, sifir: function (d) { B.visible = d === "sira" || d === "siraadli"; A.visible = !B.visible; },
      deg: function (id, v) { if (id === "giden" && S.es === v) S.es = "yok"; if (id === "es" && gitti(v)) S.es = "yok"; ADAY.forEach(function (t) { rb[t].visible = !gitti(t); }); ["A", "B", "C", "D", "E"].forEach(function (t) { var u = rb[t].userData, b = t === "A" || S.es === t; u.kr.visible = b; u.m.visible = !b; }); var q = top(); [[s1, q.t], [s2, q.a]].forEach(function (o) { o[0].e.userData.ciz(o[1], function (x, w, h) { yaz(x, o[0].ad + " " + o[1], w / 2, h * 0.55, h * 0.62, AK, "center", w * 0.92); }); });
        h3.visible = !!S.ikinci; KP.forEach(function (c, i) { c.m.visible = i === S.sira - 1; c.n.visible = !c.m.visible; }); pk.forEach(function (p, i) { p.y.visible = i === S.sira - 1 || i === 16 - S.sira; p.a.visible = !p.y.visible; }); },
      update: function (t, dt) { if (!A.visible) return; ADAY.forEach(function (t) { var r = rb[t], u = r.userData, s = S.es === t; r.position.x = damp(r.position.x, s ? -1.55 : u.x, 6, dt); r.position.z = damp(r.position.z, s ? 1.1 : u.z, 6, dt); }); var q = top(); [[s1, TA.A[0], q.b[0]], [s2, TA.A[1], q.b[1]]].forEach(function (o) { var s = o[0]; s.ha = damp(s.ha, o[1] * BO, 7, dt); s.hb = damp(s.hb, o[2] * BO, 7, dt); s.a.scale.y = Math.max(0.004, s.ha); s.a.position.y = 0.12 + s.ha / 2; s.b.visible = s.hb > 0.01; s.b.scale.y = Math.max(0.004, s.hb); s.b.position.y = 0.12 + s.ha + s.hb / 2; }); pl.position.y = damp(pl.position.y, 0.12 + Math.min(q.t, q.a) * BO, 7, dt); },
      olc: function (d) { if (!S.ikinci) return []; if (d === "sira" || d === "siraadli") return [{ k: "ilk", ad: "İlk seçimin", v: S.sira, b: ". sıra", en: 1, cok: 16 }, { k: "ikinci", ad: "İkinci seçimin", v: 17 - S.sira, b: ". sıra", en: 1, cok: 16 }, { k: "ara", ad: "Arada seçilen", v: 16 - 2 * S.sira, b: "takım", en: 0, cok: 14 }]; var q = top(), e = TA[S.es]; return [{ k: "hiz", ad: "İttifakın hızı", v: Math.min(q.t, q.a), b: "parça/dk", en: 0, cok: 20 }, { k: "toplama", ad: "Toplama", v: q.t, en: 0, cok: 26 }, { k: "atis", ad: "Atış", v: q.a, en: 0, cok: 26 }, { k: "tek", ad: "Eşin tek başına", v: e ? Math.min(e[0], e[1]) : "…", en: 0, cok: 12 }]; },
      parca: { A: rb.A, B: rb.B, C: rb.C, D: rb.D, E: rb.E, toplama: s1.g, atis: s2.g } };
  });

  /* ===== sc01: scout kaydı. Ekranlardaki form ve defter genel bir örnektir; takımlar ve sayılar uydurmadır ===== */
  sahne("s_scout", function (k, S) {
    var ANA = "#1f5f63", UST = "#2b4672", KAGIT = "#f1f2f0", KART = "#ffffff", CIZGI = "#d3d7d8", KENAR = "#8fa3a6", YAZI = "#1f2a30", SOLUK = "#5a676c", KIZ = "#a92e26", MAV = "#2b568c", KEHRIBAR = "#ffe0a3", O = 0.0052, i;
    /* w × h: ekranın sayfa boyu; dar cihaz 375 × 500, yatay tablet 600 × 480 */
    function cihaz(p, w, h, x, z, ry) {
      var g = grup(p, x, 0.1, z, ry), e = grup(g, 0, 0.12, 0), s = new T.Group(), a = new T.Group(), W = w * O, H = h * O; e.rotation.x = -0.16;
      s.add(put(R(W + 0.16, H + 0.16, 0.12, 0.1, Q.plastic("#1f1b1c")), 0, 0)); e.add(Q.bake(s)); a.add(put(R(W * 0.7, 0.12, 0.9, 0.05, Q.wood("#c9a86a")), 0, 0, -0.1), put(box(0.7, 1.2, 0.08, Q.wood("#c9a86a")), 0, 0.1, -0.42, -0.16)); g.add(Q.bake(a));
      var t = ekran(W, H, w * 2, KAGIT); t.position.set(0, 0.08 + H / 2, 0.066); e.add(t); return { g: g, e: e, t: t, w: w, h: h };
    }
    function alan(tl, x, y, w, h) { return dokun(tl.e, w * O, h * O, 0.06, (x + w / 2 - tl.w / 2) * O, 0.08 + (tl.h - y - h / 2) * O, 0.09); }
    function kutuC(x, X, Y, w, h, r, dolgu, cizgi) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); x.fillStyle = dolgu; x.fill(); if (cizgi) { x.strokeStyle = cizgi; x.lineWidth = 1.5; x.stroke(); } }
    function dugme(x, t, X, Y, w, h, ana, px) { kutuC(x, X, Y, w, h, 10, ana ? ANA : KART, ana ? null : KENAR); yaz(x, t, X + w / 2, Y + h / 2 + 1, px || 19, ana ? "#fff" : ANA, "center", w - 14); }
    function ust(x, a, b, en) { x.fillStyle = UST; x.fillRect(0, 0, en, 76); yaz(x, a, 18, 22, 18, "#fff", "left", 230); yaz(x, b, 18, 52, 32, "#fff", "left", 260); }
    function serit(x, t, sag) { x.fillStyle = ANA; x.fillRect(0, 0, 600, 52); yaz(x, t, 18, 28, 27, "#fff", "left"); if (sag) yaz(x, sag, 582, 28, 27, "#fff", "right"); }
    function sol(x, t, y, px, renk, w) { yaz(x, t, 30, y, px, renk || YAZI, "left", w || 315); }
    function ciz(tl, an, f) { tl.t.userData.ciz(an, function (x, w) { x.scale(w / tl.w, w / tl.w); f(x); }); }

    function masaKur(w) { var g = new T.Group(); g.add(put(R(w, 0.1, 2.9, 0.05, Q.wood("#8f6a45")), 0, 0)); g = Q.bake(g); k.root.add(g); return g; }
    var genis = masaKur(7), dar = masaKur(3.7), A = cihaz(k.root, 375, 500, 1.35, 0.3, -0.12), B = cihaz(k.root, 375, 500, -1.35, 0.3, 0.12), C = cihaz(k.root, 600, 480, 0, 0.3, 0);
    var aAd = [k.ad("ekip dışı", 0, 3.15, 0, A.g), k.ad("sen", 0, 3.15, 0, A.g)]; k.ad("scout sorumlusu", 0, 3.15, 0, B.g);

    /* defter: solda sorumlunun ayarları, sağda ekip dışından bir telefon; link soldan sağa uçar */
    var zarf = grup(k.root), zy = 0; zarf.add(Q.bake((function () { var q = new T.Group(); q.add(put(R(0.5, 0.32, 0.05, 0.03, mm(AK)), 0, 0), put(box(0.2, 0.08, 0.06, mm(SARI)), 0, 0.12)); return q; })()));
    var KISI = [["Ada", "scout"], ["Efe", "scout"], ["Can", "sorumlu"]];
    function defterCiz() { var ek = S.gor === "ekip", so = S.duz === "sorumlu";
      ciz(B, "y" + S.gor + S.duz, function (x) { ust(x, "Scout defteri", "Kim ne yapar?", 375);
        [["Kaydı görür", ek ? "Yalnız ekip" : "Herkes", ek], ["Yanlışı düzeltir", so ? "Can" : "Herkes", so]].forEach(function (q, j) { var y = 88 + j * 82; kutuC(x, 14, y, 347, 74, 12, KART, CIZGI); sol(x, q[0], y + 22, 19, SOLUK); sol(x, q[1], y + 52, 28, q[2] ? ANA : KIZ); });
        KISI.forEach(function (q, j) { var y = 260 + j * 76; kutuC(x, 14, y, 347, 68, 12, KART, CIZGI); sol(x, q[0], y + 36, 30, YAZI, 150); yaz(x, q[1], 345, y + 36, 22, SOLUK, "right"); }); });
      ciz(A, "s" + S.ac + S.gor + S.duz, function (x) { ust(x, S.ac ? "Scout defteri" : "Okul sohbeti", S.ac ? "Kayıtlar" : "Mesajlar", 375);
        if (!S.ac) { sol(x, "Yeni mesaj yok.", 124, 24, SOLUK); return; }
        if (ek) { sol(x, "Defter kapalı", 150, 36); sol(x, "Yalnız ekip görebilir.", 200, 23, SOLUK); return; }
        [["9991 · Q12", "14 top"], ["9992 · Q12", so ? "8 top" : "80 top"], ["9994 · Q12", "11 top"]].forEach(function (q, j) { var y = 92 + j * 92, b = j === 1 && !so; kutuC(x, 14, y, 347, 82, 12, b ? KEHRIBAR : KART, b ? null : CIZGI); yaz(x, q[0], 30, y + (b ? 28 : 42), 26, YAZI, "left"); yaz(x, q[1], 345, y + (b ? 28 : 42), 28, b ? KIZ : YAZI, "right"); if (b) yaz(x, "8’di, değiştirildi", 30, y + 60, 20, "#4b3200", "left"); });
        sol(x, so ? "Herkes okuyor." : "Herkes okuyor ve değiştiriyor.", 400, 23, KIZ); });
    }

    /* maç: küçük saha; robot 14 saniyede 10 top atar, 8'i girer */
    var saha = grup(k.root, -1.95, 0.1, 0), rb = robo({ renk: KIRMIZI }), SUR = 14, z = 0, kos = 0, ger = 0, BIR = [0.9, 2.4, -3.6, 4.7, 5.9, 7.4, -8.6, 9.6, 11, 12.6], tp;
    saha.add(put(R(2.9, 0.04, 2.7, 0.04, Q.plastic("#5b585c")), 0, 0)); var hd = hedef(saha, -0.95, -0.7, KIRMIZI), HU = hd.userData; hd.scale.setScalar(0.62); rb.position.set(0.6, 0.04, 0.5); rb.scale.setScalar(0.85); saha.add(rb); tp = toplar(saha, 10, 0.09);
    function saatC(s) { return Math.floor(s / 60) + ":" + ("0" + Math.floor(s % 60)).slice(-2); }
    function macCiz() { var g = clamp(z / SUR, 0, 1) * 160, gs = Math.floor(g);
      ciz(C, "m" + S.asama + "|" + S.sayi + "|" + gs, function (x) {
        if (S.asama < 1) { serit(x, "Scout formu", "Ada"); kutuC(x, 18, 70, 564, 300, 16, KART, CIZGI); yaz(x, "Maç Q12", 42, 118, 30, SOLUK, "left"); yaz(x, "9993", 42, 220, 116, YAZI, "left"); yaz(x, "Bu maçta izleyeceğin robot", 42, 326, 27, SOLUK, "left"); dugme(x, "Başlat", 18, 392, 564, 74, 1, 32); return; }
        ust(x, "Maç Q12", "9993", 600); yaz(x, "Kalan süre", 582, 22, 18, "#fff", "right"); yaz(x, saatC(160 - gs), 582, 52, 32, "#fff", "right"); x.fillStyle = CIZGI; x.fillRect(0, 76, 600, 8); x.fillStyle = ANA; x.fillRect(0, 76, 600 * g / 160, 8);
        yaz(x, "Giren top", 18, 128, 28, YAZI, "left"); yaz(x, "" + S.sayi, 582, 128, 66, YAZI, "right"); dugme(x, "+1", 14, 172, 572, 210, 1, 110); dugme(x, "Geri al", 14, 396, 572, 72, 0, 28); });
    }
    function arti(n) { if (S.asama > 0) S.sayi = Math.max(0, S.sayi + n); }

    /* maç sonu soruları */
    var TIR = [["denemedi", "Denemedi"], ["olmadi", "Olmadı"], ["l1", "Seviye 1"], ["l2", "Seviye 2"], ["l3", "Seviye 3"]], IZ = [["tum", "Tamamını"], ["kismi", "Yarısını"]];
    function secC(x, l, v, X0, w, sut) { l.forEach(function (q, i) { var X = X0 + i % sut * (w + 8), Y = 122 + Math.floor(i / sut) * 64; kutuC(x, X, Y, w, 56, 10, v === q[0] ? UST : KART, v === q[0] ? null : KENAR); yaz(x, q[1], X + w / 2, Y + 29, 21, v === q[0] ? "#fff" : ANA, "center", w - 8); }); }
    function soruCiz() { ciz(C, "s" + S.tirman + S.izle + S.kayit, function (x) { serit(x, "Scout formu", "9993 · Q12"); kutuC(x, 14, 66, 292, 262, 16, KART, CIZGI); sol(x, "Tırmanış nasıl bitti?", 96, 24); secC(x, TIR, S.tirman, 28, 128, 2); kutuC(x, 318, 66, 268, 198, 16, KART, CIZGI); yaz(x, "Robotu ne kadar gördün?", 334, 96, 21, YAZI, "left", 240); secC(x, IZ, S.izle, 334, 236, 1);
        kutuC(x, 318, 276, 268, 52, 14, KART, CIZGI); yaz(x, "Giren top", 334, 303, 21, YAZI, "left"); yaz(x, "8", 570, 303, 32, YAZI, "right"); if (S.tirman === "bos" && S.kayit) yaz(x, "Tırmanış boş: görülmedi.", 300, 358, 23, SOLUK); dugme(x, S.kayit ? "Kaydedildi" : "Kaydet", 14, 388, 572, 78, 1, 31); }); }

    /* kuyruk: kayıtlar kart olur, bağlantı varken grubun kutusuna gider */
    var kuy = grup(k.root), gk = grup(kuy, 2.5, 0.1, 0.35), md = grup(kuy, -2.2, 0.1, 0.1), N = 5, kart = [], isik = E.mesh(new T.SphereGeometry(0.07, 18, 12), E.glow(mm(YESIL), YESIL, 0.9), 0.42, 0.24, 0.36), bekle = 0, giden = 0;
    gk.add(Q.bake((function () { var q = new T.Group(); q.add(put(R(1.5, 0.08, 1.1, 0.04, Q.wood("#c9a86a")), 0, 0)); [-1, 1].forEach(function (s) { q.add(put(R(0.08, 0.5, 1.1, 0.03, Q.wood("#c9a86a")), s * 0.71, 0), put(R(1.5, 0.5, 0.08, 0.03, Q.wood("#c9a86a")), 0, 0, s * 0.51)); }); return q; })())); var gt = yazili(0.9, 0.3, UST, "#fff", "Defter"); gt.position.set(0, 0.26, 0.556); gk.add(gt);
    md.add(Q.bake((function () { var q = new T.Group(); q.add(put(R(1.2, 0.36, 0.7, 0.08, Q.plastic("#e6e2e2")), 0, 0)); [-1, 1].forEach(function (s) { q.add(put(rod(0.035, 1.1, Q.plastic(KOYU), "y", 12), s * 0.45, 0.85, -0.25)); }); return q; })()), isik);
    k.ad("internet", 0, 1.65, 0, md); k.ad("ortak defter", 0, 1.1, 0, gk);
    for (i = 0; i < N; i++) { var kr = grup(kuy), ky = yazili(0.62, 0.34, "#fffefa", UST, "Q" + (12 + i)); kr.add(put(R(0.66, 0.38, 0.03, 0.02, mm(AK)), 0, -0.19, 0)); ky.position.z = 0.03; kr.add(ky); kart.push(kr); }
    function kuyrukCiz() { ciz(A, "k" + S.net + S.kay + "|" + giden, function (x) { ust(x, "Scout formu", "Kayıtların", 375); if (S.net !== "var") { x.fillStyle = KEHRIBAR; x.fillRect(0, 76, 375, 50); yaz(x, "Bağlantı yok. Devam et.", 187, 102, 23, "#4b3200"); }
        if (!S.kay) sol(x, "Kayıt yok", 172, 24, SOLUK); for (var j = 0; j < S.kay; j++) { var y = 138 + j * 71; kutuC(x, 14, y, 347, 64, 12, KART, CIZGI); yaz(x, "Q" + (12 + j), 30, y + 33, 27, YAZI, "left"); yaz(x, j < giden ? "Defterde" : "Telefonda bekliyor", 346, y + 33, 21, j < giden ? "#2f6b48" : "#8a5a00", "right"); } }); }

    /* eksikler */
    function eksikCiz() { var c = S.yanlis !== "yok"; ciz(C, "e" + S.yanlis + S.acik, function (x) { serit(x, "Maç sonrası kontrol"); kutuC(x, 14, 66, 342, 400, 16, KART, CIZGI); sol(x, c ? "Karar verildi" : "İki kayıt uyuşmuyor", 98, 25, YAZI, 312);
        sol(x, "9993 · Q8", 150, 38); sol(x, "Giren top", 190, 21, SOLUK); [["ada", "Ada: 12"], ["efe", "Efe: 4"]].forEach(function (q, j) { var y = 246 + j * 62; sol(x, q[1], y, 34, S.yanlis === q[0] ? SOLUK : YAZI, 130); if (S.yanlis === q[0]) { kutuC(x, 166, y - 23, 178, 44, 10, KEHRIBAR); yaz(x, "Hesap dışı", 255, y + 1, 20, "#4b3200", "center", 164); } });
        if (c) sol(x, "Kalan kayıt sayılara girdi.", 400, 22, UST, 310); else if (S.acik) { sol(x, "Bu maç takım sayılarına", 388, 22, UST); sol(x, "katılmadı.", 416, 22, UST); }
        [["Yarım gözlem", "9995 · Q9", "yarısı görüldü"], ["Kimse izlemedi", "9991 · Q10", "kayıt yok"]].forEach(function (q, j) { var y = 66 + j * 206; kutuC(x, 368, y, 218, 194, 16, KART, CIZGI); yaz(x, q[0], 384, y + 34, 22, YAZI, "left", 190); yaz(x, q[1], 384, y + 92, 28, YAZI, "left", 190); yaz(x, q[2], 384, y + 140, 20, SOLUK, "left", 190); }); }); }

    /* seçim günü: en az üç maçı olmayan takım bir ölçüte göre sıralanmaz */
    var TK = [["9991", 8, 14, 0.5, 60], ["9992", 8, 11, 2.6, 20], ["9993", 2, 21, 1, null], ["9994", 7, 9, 1.2, 86], ["9995", 8, 12, 0.4, 40], ["9996", 6, 6, 2.1, 17]], OL = { atis: [2, "Atış"], savunma: [3, "Savunma"], tirmanis: [4, "Tırmanış"] };
    function sirala() { var o = OL[S.olcut][0]; return TK.filter(function (t) { return t[1] >= 3 && t[o] != null && S.alinan.indexOf(t[0]) < 0; }).sort(function (a, b) { return b[o] - a[o]; }); }
    function olcu(t) { var v = t[OL[S.olcut][0]]; return v == null ? "—" : S.olcut === "tirmanis" ? "%" + v : "ort. " + sayi(v, S.olcut === "savunma" ? 1 : 0); }
    function listeCiz() { var l = sirala(); ciz(C, "l" + S.olcut + S.alinan.join() + S.acik, function (x) { serit(x, "Seçim listesi"); kutuC(x, 14, 66, 246, 54, 10, KART, KENAR); yaz(x, "Ölçüt: " + OL[S.olcut][1], 28, 94, 23, YAZI, "left", 218); kutuC(x, 14, 132, 246, 240, 16, UST); yaz(x, "Listenin başı", 30, 164, 23, "#fff", "left"); yaz(x, l.length ? l[0][0] : "—", 30, 222, 66, "#fff", "left"); yaz(x, l.length ? olcu(l[0]) : "", 30, 278, 27, "#fff", "left"); if (S.alinan.length) { yaz(x, S.alinan.join(", "), 14, 410, 26, SOLUK, "left", 246); x.fillStyle = KIZ; x.fillRect(10, 408, Math.min(250, x.measureText(S.alinan.join(", ")).width + 8), 3); yaz(x, "başka ittifakta", 14, 444, 21, SOLUK, "left", 246); }
        var y = 66; l.slice(1).forEach(function (t, j) { yaz(x, j + 2 + ". " + t[0], 280, y + 28, 27, YAZI, "left"); yaz(x, olcu(t) + " · " + t[1] + " maç", 584, y + 28, 20, SOLUK, "right", 190); y += 62; }); var az = TK[2]; kutuC(x, 270, y + 4, 316, 58, 10, S.acik ? KEHRIBAR : KART, S.acik ? null : CIZGI); yaz(x, l.length + 1 + ". " + az[0], 280, y + 34, 27, YAZI, "left"); yaz(x, "az veri · " + az[1] + " maç", 576, y + 34, 22, S.acik ? "#4b3200" : SOLUK, "right"); }); }

    /* maç öncesi: altı robotun özeti */
    var ON = [["9993", 2, 21], ["0000", 8, 13], ["9994", 7, 18], ["9991", 8, 22], ["9992", 8, 12], ["9996", 6, 8]];
    function onceCiz() { ciz(C, "o", function (x) { serit(x, "Sıradaki maç", "Q24"); yaz(x, "Bizim ittifak", 18, 78, 23, UST, "left"); yaz(x, "Rakip", 312, 78, 23, MAV, "left"); ON.forEach(function (t, j) { var X = j > 2 ? 306 : 14, y = 98 + j % 3 * 126; kutuC(x, X, y, 280, 116, 14, KART, CIZGI); yaz(x, t[0] + (t[0] === "0000" ? " · biz" : ""), X + 16, y + 34, 32, YAZI, "left"); yaz(x, t[1] + " maç", X + 266, y + 34, 21, SOLUK, "right"); yaz(x, "Ortalama " + t[2] + " puan", X + 16, y + 82, 25, j > 2 ? MAV : UST, "left"); }); }); }

    var kisi = KISI.map(function (q, j) { return alan(B, 14, 260 + j * 76, 347, 68); }), a1 = alan(C, 14, 172, 572, 210), cel = alan(C, 14, 66, 342, 400), yar = alan(C, 368, 66, 218, 194), kim = alan(C, 368, 272, 218, 194), on = ON.map(function (t, j) { return alan(C, j > 2 ? 306 : 14, 98 + j % 3 * 126, 280, 116); });
    function mod() { return k.mod; } function cizHepsi() { ({ defter: defterCiz, mac: macCiz, soru: soruCiz, kuyruk: kuyrukCiz, eksik: eksikCiz, liste: listeCiz, once: onceCiz })[mod()](); }
    var tek = { cam: [0, 2.2, 8.5], look: [0, 1.5, 0], fov: 30 };
    return { states: { defter: tek, defteradli: tek, mac: tek, soru: tek, kuyruk: tek, kuyrukadli: tek, eksik: tek, liste: tek, once: tek },
      ilk: { ac: 0, gor: "herkes", duz: "herkes", asama: 0, sayi: 0, tirman: "bos", izle: "bos", kayit: 0, net: "var", kay: 0, yanlis: "yok", acik: 0, olcut: "atis", alinan: [] }, durum: { defteradli: { ad: 1 }, kuyrukadli: { ad: 1 } },
      sifir: function (d) { k.mod = d.replace("adli", ""); S.alinan = []; z = kos = ger = bekle = giden = 0; zy = 9; var m = k.mod; B.g.visible = m === "defter"; A.g.visible = m === "defter" || m === "kuyruk"; C.g.visible = !A.g.visible; saha.visible = m === "mac"; kuy.visible = m === "kuyruk"; genis.visible = A.g.visible || m === "mac"; dar.visible = !genis.visible; A.g.position.x = m === "defter" ? 1.35 : 0; A.g.rotation.y = m === "defter" ? -0.12 : 0; C.g.position.x = m === "mac" ? 1.5 : 0; kisi.forEach(function (q) { q.visible = m === "defter"; }); aAd[0].visible = aAd[0].visible && m === "defter"; aAd[1].visible = aAd[1].visible && m !== "defter"; a1.visible = m === "mac"; cel.visible = yar.visible = kim.visible = m === "eksik"; on.forEach(function (q) { q.visible = m === "once"; }); kart.forEach(function (q) { q.position.set(0, 1.6, 0.4); q.userData.g = 0; }); },
      deg: function (id) {
        if (id === "ac") zy = 0;
        else if (id === "basla") { S.asama = 1; S.sayi = 0; z = 0; ger = 0; kos = 1; } else if (id === "say") arti(1); else if (id === "geri") arti(-1);
        else if (id === "kaydet") { if (S.kay < N) S.kay++; } else if (id === "alindi") { var l = sirala(); if (l.length) S.alinan = S.alinan.concat(l[0][0]); }
        if (k.mod) cizHepsi(); },
      update: function (t, dt) { var m = mod(), n, q; if (!m) return;
        if (m === "defter") { zy += dt; q = clamp(zy / 0.9, 0, 1); zarf.visible = q < 1; zarf.position.set(lerp(-1.35, 1.35, q), 1.9 + Math.sin(q * PI) * 0.9, 0.9); } else zarf.visible = false;
        if (m === "mac") { var o = z; if (kos) { z += Math.min(dt, 0.1); if (z >= SUR) { z = SUR; kos = 0; } } rb.position.x = 0.6 + (kos ? Math.sin(z * 1.1) * 0.22 : 0); rb.position.z = 0.5 + (kos ? Math.cos(z * 0.8) * 0.14 : 0); rb.rotation.y = Math.atan2(-0.95 - rb.position.x, -0.7 - rb.position.z);
          BIR.forEach(function (e, j) { var is = e > 0, b = Math.abs(e), v = b + 0.65; if (kos && o < v && z >= v && is) ger++; if (z > b && z < v) ucus(tp, j, [rb.position.x, 0.62, rb.position.z], [-0.95 + (is ? 0 : 0.75), is ? HU.y * 0.62 - 0.05 : 0.2, -0.7 + (is ? 0 : 0.5)], (z - b) / 0.65, 0.6); else if (!is && z >= v) tp.koy(j, -0.2 + Math.min(0.4, z - v) * 0.8, 0.13, -0.2 + Math.min(0.4, z - v)); else tp.koy(j, 0, -2, 0, 0); }); macCiz(); }
        if (m === "kuyruk") { if (S.net === "var" && giden < S.kay) { bekle += Math.min(dt, 0.1); if (bekle > 0.45) { bekle = 0; giden++; kuyrukCiz(); } } isik.material.color.copy(K.col(S.net === "var" ? YESIL : "#c8322b")); isik.material.emissive.copy(isik.material.color);
          for (n = 0; n < N; n++) { q = kart[n]; q.visible = n < S.kay; var h = n < giden; q.position.set(damp(q.position.x, h ? 2.5 : 1.3, 6, dt), damp(q.position.y, h ? 0.42 + n * 0.09 : 2.45 - n * 0.42, 6, dt), damp(q.position.z, h ? 0.35 : 0.75, 6, dt)); q.rotation.x = damp(q.rotation.x, h ? -1.35 : 0, 6, dt); } } },
      olc: function () { var m = mod(), l; if (m === "defter") return [{ k: "goren", ad: "Kaydı gören", v: S.gor === "ekip" ? "yalnız ekip" : "herkes" }, { k: "durum", ad: "Defter", v: S.gor === "ekip" ? S.duz === "sorumlu" ? "korunuyor" : "ekipte herkes değiştirir" : S.duz === "sorumlu" ? "herkes okur" : "herkes değiştirir" }]; if (m === "mac") return [{ k: "senin", ad: "Senin sayın", v: S.sayi, en: 0, cok: 14 }, { k: "gercek", ad: "Gerçek", v: z >= SUR ? ger : "…", en: 0, cok: 14 }, { k: "fark", ad: "Fark", v: z >= SUR ? Math.abs(S.sayi - ger) + " top" : "…" }];
        if (m === "soru") return [{ k: "tirmanis", ad: "Tırmanış", v: S.tirman === "bos" ? "görülmedi" : TIR.filter(function (q) { return q[0] === S.tirman; })[0][1] }, { k: "katki", ad: "Ortalamaya", v: S.izle === "bos" ? "…" : S.izle === "tum" ? "girer" : "girmez" }]; if (m === "kuyruk") return [{ k: "bekleyen", ad: "Telefonda bekleyen", v: S.kay - giden, en: 0, cok: N }, { k: "defterde", ad: "Defterdeki kayıt", v: giden, en: 0, cok: N }];
        if (m === "eksik") return [{ k: "kalan", ad: "Takımın sayısı", v: S.yanlis === "yok" ? "yok" : S.yanlis === "ada" ? "4 top" : "12 top" }]; if (m === "liste") { l = sirala(); return [{ k: "ilk", ad: "Listenin başı", v: l.length ? l[0][0] : "—" }]; } return null; },
      parca: { ada: kisi[0], efe: kisi[1], can: kisi[2], arti: a1, celisen: cel, yarim: yar, izlenmeyen: kim, r1: on[0], r2: on[1], r3: on[2], r4: on[3], r5: on[4], r6: on[5] },
      tutamak: function (d) { return d === "mac" ? [{ o: a1, id: "bas", eksen: "y", adim: 0, min: 0, max: 0, oku: function () { return 0; }, tut: function (b) { if (b) { arti(1); macCiz(); } } }] : []; } };
  });
})();
