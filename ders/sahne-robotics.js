/* Yazılım ve kontrol derslerinin modelleri. Durum, ayar ve sayıların listesi: sahne-robotics.md.
   Hesaplar metre, saniye, derece ile yapılır; her sahne kendi ölçeğiyle büyütülür. Robot genel bir FRC robotudur, bir takımın ya da ürünün çizimi değildir. */
(function () {
  "use strict";
  var FRC = window.FRC, T = window.THREE, E = window.EP, Q = window.Parts, M = window.Models; if (!T || !Q || !FRC.K) return;
  var K = FRC.K, PI = Math.PI, DER = PI / 180, grup = E.group, kis = K.clamp;
  var SARI = "#fbbf24", KIRMIZI = "#ea6565", MAVI = "#5190d6", YESIL = "#9fc5ad", KAGIT = "#f5f4f4", SOLUK = "#b0a0a0", GECE = "#12110f";

  /* ===== Araçlar ===== */
  function koy(o, x, y, z, rx, ry, rz) { o.position.set(x || 0, y || 0, z || 0); if (arguments.length > 4) o.rotation.set(rx || 0, ry || 0, rz || 0); return o; } /* Parts.put'tan farkı: açı verilmezse dönüş kalır */
  function kutu(w, h, d, m) { return Q.box(w, h, d, typeof m === "string" ? Q.plastic(m) : m, 0.004); }
  function duz(c, o) { return new T.MeshBasicMaterial(Object.assign({ color: K.col(c), toneMapped: false }, o || {})); }
  function golgesiz(o) { o.traverse(function (n) { if (n.isMesh) n.castShadow = false; }); return o; }
  function sayi(v, h) { return (+v).toLocaleString("tr", { minimumFractionDigits: h || 0, maximumFractionDigits: h || 0 }); }
  function yakin(v, h, d) { return v < h ? Math.min(h, v + d) : Math.max(h, v - d); }
  /* İvmeli hareket: s = {x, v}; hedefe hız ve ivme sınırıyla gider, zamanında frenler. */
  function git(s, h, vm, a, dt) { var d = h - s.x, v = Math.sqrt(2 * a * Math.abs(d)) * 0.96; v = Math.min(vm, v) * (d < 0 ? -1 : 1); s.v = yakin(s.v, v, a * 1.15 * dt); if (Math.abs(d) < 0.003 && Math.abs(s.v) < a * 0.05) { s.x = h; s.v = 0; } else s.x += s.v * dt; return s; }
  /* Kareyi küçük eşit adımlara böler: hesap ekran hızına bağlı kalmaz. */
  function adimla(dt, h, f) { var n = Math.max(1, Math.round(dt / h)); while (n--) f(dt > 0 ? h : 0); }
  function dunya(c, k) { var g = new T.Group(); g.scale.setScalar(k); g.position.y = 0.03 * k; c.root.add(g); return g; }

  var tuy = null;
  function haliDoku() { if (tuy) return tuy; var c = document.createElement("canvas"), x = c.getContext("2d"), i, v; c.width = c.height = 256; x.fillStyle = "#6e6c70"; x.fillRect(0, 0, 256, 256); for (i = 0; i < 9000; i++) { v = 88 + Math.floor(Q.rnd(i) * 44); x.fillStyle = "rgb(" + v + "," + v + "," + (v + 3) + ")"; x.fillRect(Q.rnd(i + 0.3) * 256, Q.rnd(i + 0.7) * 256, 2, 2); } tuy = c; return c; }
  /* Saha halısı: üst yüzü y = 0. */
  function hali(w, d, r) {
    var t = new T.CanvasTexture(haliDoku()); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
    var s = Q.rr(w, d, r || 0.04), g = new T.ShapeGeometry(s, 8), p = g.attributes.position, u = g.attributes.uv, i; for (i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 0.6, p.getY(i) / 0.6);
    var ust = E.mesh(g, E.mat("#ffffff", { map: t, roughness: 1 })), alt = Q.plate(s, 0.028, Q.plastic("#3f3d42"), 0.002); ust.castShadow = false; ust.rotation.x = -PI / 2; ust.position.y = 0.0004; alt.rotation.x = -PI / 2; alt.position.y = -0.0146;
    var o = grup(alt, ust); o.userData.doku = t; return o;
  }
  /* Yere yapışık bant */
  function bant(x0, z0, x1, z1, w, c) { var L = Math.hypot(x1 - x0, z1 - z0), m = E.mesh(new T.PlaneGeometry(L, w || 0.05), Q.plastic(c || KAGIT)); m.castShadow = false; m.rotation.set(-PI / 2, 0, -Math.atan2(z1 - z0, x1 - x0)); m.position.set((x0 + x1) / 2, 0.002, (z0 + z1) / 2); return m; }
  /* Yere düşen işaretler: sayısı sabit, eskisi yenisine yer açar. */
  function izler(n, r, c, y) {
    var g = new T.CylinderGeometry(r, r, 0.003, 18), o = new T.InstancedMesh(g, duz(c), n), m = new T.Matrix4(), i = 0; o.frustumCulled = false; o.castShadow = o.receiveShadow = false;
    o.koy = function (x, z) { m.makeTranslation(x, y || 0.004, z); o.setMatrixAt(i % n, m); i++; o.instanceMatrix.needsUpdate = true; };
    o.sil = function () { m.makeScale(0, 0, 0); for (var k = 0; k < n; k++) o.setMatrixAt(k, m); i = 0; o.instanceMatrix.needsUpdate = true; }; o.sil(); return o;
  }
  /* Kesintisiz yer izi: noktalar geldikçe uzayan şerit */
  function serit(n, w, c, y) {
    var g = new T.BufferGeometry(), p = new Float32Array(n * 6), d = [], i, k = 0, sx = 0, sz = 0, o; for (i = 0; i < n - 1; i++) d.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setIndex(d); g.boundingBox = new T.Box3(new T.Vector3(), new T.Vector3()); o = new T.Mesh(g, duz(c, { side: T.DoubleSide })); o.frustumCulled = false;
    o.koy = function (x, z) { if (k >= n) return; if (k) { var a = x - sx, b = z - sz, L = Math.hypot(a, b); if (L < 0.012) return; a /= L; b /= L; if (k === 1) { p.set([sx - b * w / 2, y, sz + a * w / 2, sx + b * w / 2, y, sz - a * w / 2], 0); } p.set([x - b * w / 2, y, z + a * w / 2, x + b * w / 2, y, z - a * w / 2], k * 6); } sx = x; sz = z; k++; g.setDrawRange(0, Math.max(0, k - 1) * 6); g.attributes.position.needsUpdate = true; };
    o.sil = function () { k = 0; g.setDrawRange(0, 0); }; o.sil(); return o;
  }

  /* Pit ekranı: ayaklı monitör. x: tuval kalemi, W x H piksel; ciz() bitince tazele() çağrılır. */
  function ekran(w, h, ayak, o) {
    o = o || {}; var g = new T.Group(), b = new T.Group(), c = document.createElement("canvas"), W = 1000, H = Math.round(1000 * h / w); c.width = W; c.height = H; var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; t.minFilter = T.LinearFilter;
    var kasa = Q.plate(Q.rr(w + 0.05, h + 0.05, 0.025), 0.035, Q.plastic("#1b1818"), 0.004), cam = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false }));
    b.add(koy(kasa, 0, 0, 0), koy(kutu(w * 0.42, h * 0.5, 0.03, "#2b2727"), 0, -h * 0.25, -0.03)); Q.bake(b); b.position.y = ayak + h / 2; cam.position.set(0, ayak + h / 2, 0.0185); g.add(b, cam);
    if (!o.ayaksiz) { var a = new T.Group(), y = ayak + h * 0.4; a.add(koy(Q.tube(0.05, y, 0.05, { p: 0.06, c: "#8f8d90" }), 0, 0.012, -0.075), koy(kutu(0.16, 0.12, 0.02, "#2b2727"), 0, ayak + h * 0.28, -0.05)); [1, -1].forEach(function (s) { a.add(koy(Q.tube(0.05, 0.04, 0.42, { p: 0.06, c: "#8f8d90" }), s * w * 0.28, 0, 0)); }); a.add(koy(Q.tube(w * 0.56, 0.04, 0.05, { p: 0.06, c: "#8f8d90" }), 0, 0, -0.075)); g.add(Q.bake(a)); }
    var e = { g: g, cam: cam, x: c.getContext("2d"), W: W, H: H, tazele: function () { t.needsUpdate = true; } };
    e.sil = function () { e.x.fillStyle = GECE; e.x.fillRect(0, 0, W, H); };
    e.yaz = function (s, x, y, boy, renk, hiza) { e.x.font = "600 " + boy + 'px "IBM Plex Sans",system-ui,sans-serif'; e.x.textAlign = hiza || "left"; e.x.textBaseline = "middle"; e.x.fillStyle = renk || KAGIT; e.x.fillText(s, x, y); };
    e.alan = function (x, y, w, h, r, renk) { var q = e.x; r = Math.max(0, Math.min(r, w / 2, h / 2)); q.fillStyle = renk; q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.fill(); };
    e.hat = function (p, renk, kal) { if (p.length < 2) return; var q = e.x; q.strokeStyle = renk; q.lineWidth = kal || 7; q.lineJoin = q.lineCap = "round"; q.beginPath(); p.forEach(function (n, i) { if (i) q.lineTo(n[0], n[1]); else q.moveTo(n[0], n[1]); }); q.stroke(); };
    return e;
  }
  /* Zaman grafiği: k = {x, y, w, h, t: [t0, t1], v: [v0, v1]}; X ve Y değerleri piksele çevirir. */
  function eksen(e, k) {
    k.X = function (t) { return k.x + (t - k.t[0]) / (k.t[1] - k.t[0]) * k.w; }; k.Y = function (v) { return k.y + k.h - (kis(v, k.v[0], k.v[1]) - k.v[0]) / (k.v[1] - k.v[0]) * k.h; };
    k.cerceve = function () { e.hat([[k.x, k.y], [k.x, k.y + k.h], [k.x + k.w, k.y + k.h]], "#5f5252", 4); }; k.seri = function (p, renk, kal) { e.hat(p.map(function (n) { return [k.X(n[0]), k.Y(n[1])]; }), renk, kal); }; k.yatay = function (v, renk, kal) { e.x.setLineDash([18, 16]); e.hat([[k.x, k.Y(v)], [k.x + k.w, k.Y(v)]], renk, kal || 5); e.x.setLineDash([]); }; return k;
  }

  /* ===== Robot ===== ileri +x, sol -z, boyu 0,7 m; tampon dahil 0,88 m */
  function tampon(renk, onAcik) {
    var o = 0.44, i = 0.365, q = 0.085, s = new T.Shape(), a = 0.26;
    if (onAcik) { s.moveTo(i, a); s.lineTo(o, a); s.lineTo(o, o - q); s.quadraticCurveTo(o, o, o - q, o); s.lineTo(-o + q, o); s.quadraticCurveTo(-o, o, -o, o - q); s.lineTo(-o, -o + q); s.quadraticCurveTo(-o, -o, -o + q, -o); s.lineTo(o - q, -o); s.quadraticCurveTo(o, -o, o, -o + q); s.lineTo(o, -a); s.lineTo(i, -a); s.lineTo(i, -i); s.lineTo(-i, -i); s.lineTo(-i, i); s.lineTo(i, i); s.closePath(); }
    else { s = Q.rr(o * 2, o * 2, q); s.holes.push(new T.Path([[-i, -i], [-i, i], [i, i], [i, -i]].map(function (p) { return new T.Vector2(p[0], p[1]); }))); }
    var e = new T.ExtrudeGeometry(s, { depth: 0.095, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelOffset: -0.018, bevelSegments: 4, curveSegments: 10 }); e.rotateX(-PI / 2); e.translate(0, 0.073, 0);
    var g = grup(E.mesh(E.smooth(e, 0.5), E.mat(renk, { roughness: 0.85 }))), dik = Q.plastic(renk === "#2f62a3" ? "#1d3f6b" : "#7c1d19"); /* dikiş */
    [0, 1, 2, 3].forEach(function (k) { if (onAcik && !k) return; var d = grup(koy(E.mesh(new T.BoxGeometry(0.003, 0.003, 0.68), dik), o + 0.0005, 0.098, 0), koy(E.mesh(new T.BoxGeometry(0.003, 0.003, 0.68), dik), o + 0.0005, 0.148, 0)); d.rotation.y = k * PI / 2; g.add(golgesiz(d)); }); return g;
  }
  function genis(r, x, y, z) { var m = new T.Mesh(new T.SphereGeometry(r, 10, 8), new T.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); return m; } /* küçük parçayı parmakla tutmayı kolaylaştıran görünmez hacim */
  function kosebent(s, w) { var h = new T.Shape(), a = w / 2; h.moveTo(-a, -a); h.lineTo(s, -a); h.lineTo(s, a); h.lineTo(a, s); h.lineTo(-a, s); h.closePath(); return grup(Q.plate(h, 0.005, Q.alu("#8f8d90"), 0.0008), Q.bolts("rivet", 0.005, [[0, 0, 0.0025], [s * 0.45, 0, 0.0025], [s * 0.85, 0, 0.0025], [0, s * 0.45, 0.0025], [0, s * 0.85, 0.0025]], "z")); }
  function disli(n, r, t, c) { return Q.plate((function () { var s = new T.Shape(), i, m = 2 * r / n; for (i = 0; i < n * 4; i++) { var a = i / n / 4 * 2 * PI, q = i % 4 < 2 ? r + m * 0.8 : r - m; if (i) s.lineTo(Math.cos(a) * q, Math.sin(a) * q); else s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return s; })(), t, Q.steel(c || "#c9c2c0"), 0); }
  function modul() { /* swerve modülü: don (yön), sp (tekerlek) ayrı döner */
    var g = new T.Group(), b = new T.Group(), don = new T.Group(), c = new T.Group(), w = M.wheel(0.05, 0.038, "#b9b7b9"), p = Q.plate(Q.rr(0.19, 0.19, 0.02), 0.009, Q.alu("#b9b7b9"), 0.001);
    b.add(koy(p, 0, 0.142, 0, PI / 2), Q.bolts("cap", 0.0055, Q.corners(0.083, 0.083, 0.1465).concat([[0.083, 0.1465, 0], [0, 0.1465, 0.083]]), "y"));
    [[-0.045, 0.045], [0.045, -0.045]].forEach(function (q) { b.add(koy(Q.motor(0.031, 0.105, { fins: 14, c: "#262122", wires: 0 }), q[0], 0.2, q[1], PI / 2), koy(kutu(0.05, 0.014, 0.022, "#171414"), q[0], 0.252, q[1])); });
    b.add(koy(disli(40, 0.036, 0.007), 0.045, 0.15, 0.045, PI / 2), koy(Q.lathe([[0, 0], [0.02, 0], [0.02, 0.028], [0.017, 0.032], [0, 0.032]], Q.plastic("#2b2727"), 20), 0.045, 0.153, 0.045)); g.add(Q.bake(b));
    [1, -1].forEach(function (k) { c.add(koy(Q.plate(Q.rr(0.062, 0.095, 0.02), 0.006, Q.alu("#8f8d90"), 0.001), 0, 0.083, k * 0.027), Q.bolts("hex", 0.008, [[0, 0.05, k * 0.031]], k > 0 ? "z" : "-z")); }); c.add(koy(disli(56, 0.066, 0.008, "#8f8d90"), 0, 0.13, 0, PI / 2)); don.add(Q.bake(c)); w.rotation.y = PI / 2; w.position.y = 0.05; don.add(w); g.add(don); return { g: g, don: don, sp: w.userData.spin };
  }
  function pil() { return Q.battery(0.18, 0.15, 0.08, "#a92e26"); }
  function robot(o) {
    o = o || {}; var g = new T.Group(), b = new T.Group(), al = "#b9b7b9", tek = [], r = { g: g, tek: tek, renk: o.renk === "mavi" ? "#2f62a3" : "#b3302a" }, i;
    if (o.tampon !== 0) { r.tampon = tampon(r.renk, o.alma); g.add(r.tampon); }
    [1, -1].forEach(function (k) { b.add(koy(Q.tube(0.7, 0.05, 0.026, { p: 0.05, c: al }), 0, 0.085, k * 0.337), koy(Q.tube(0.026, 0.05, 0.648, { p: 0.05, c: al }), k * 0.337, 0.085, 0)); });
    var tb = Q.rr(0.64, 0.42, 0.01), z; for (i = -5; i < 6; i++) for (z = -3; z < 4; z++) Q.hole(tb, i * 0.055, z * 0.055, 0.009); b.add(koy(Q.plate(tb, 0.006, Q.alu("#77757a"), 0), 0, 0.083, 0, PI / 2));
    /* elektronik */
    b.add(koy(pil(), o.pil || -0.19, 0.088, 0, 0, PI / 2), koy(Q.panel(0.2, 0.11, 0.022), 0.03, 0.088, -0.13), koy(Q.radio(0.075, 0.018, 0.055), 0.2, 0.088, -0.14));
    if (!o.ayrik) b.add(koy(denetleyici(), 0.05, 0.088, 0.1));
    for (i = 0; i < 4; i++) b.add(koy(kutu(0.035, 0.02, 0.06, "#3b383a"), 0.17 + (i % 2) * 0.05, 0.088, i > 1 ? 0.13 : 0.03));
    b.add(Q.harness([[-0.15, 0.235, -0.02], [-0.09, 0.2, -0.06], [-0.04, 0.115, -0.1]], 0.0055, ["#c8362f", "#171212"]), Q.harness([[0.03, 0.112, -0.08], [0.06, 0.13, 0], [0.05, 0.115, 0.06]], 0.0035, [SARI, "#5b8069", KAGIT]), Q.cable([[0.1, 0.11, -0.08], [0.17, 0.13, -0.03], [0.17, 0.11, 0.02]], 0.004, "#c8362f"));
    if (o.tip === "tank") {
      [1, -1].forEach(function (k) {
        [-0.24, 0, 0.24].forEach(function (x) { var w = M.wheel(0.0762, 0.036, "#b9b7b9"); w.rotation.y = PI / 2; w.position.set(x, 0.0762, k * 0.295); g.add(w); tek.push({ sp: w.userData.spin, z: k * 0.295, r: 0.0762 }); });
        b.add(koy(Q.tube(0.7, 0.05, 0.026, { p: 0.05, c: al }), 0, 0.085, k * 0.25), koy(Q.plate(Q.rr(0.15, 0.13, 0.02), 0.007, Q.alu("#77757a"), 0.001), 0, 0.19, k * 0.235)); [-0.038, 0.038].forEach(function (x) { b.add(koy(Q.motor(0.031, 0.1, { fins: 14, c: "#262122", wires: 0 }), x, 0.205, k * 0.175, 0, k > 0 ? 0 : PI)); });
        b.add(koy(disli(30, 0.032, 0.008), 0, 0.165, k * 0.245)); [0.05, 0.103].forEach(function (y) { b.add(koy(kutu(0.48, 0.006, 0.006, "#2b2727"), 0, y, k * 0.27)); }); });
    } else [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (c) { var m = modul(), h = grup(m.g); m.g.rotation.y = c[0] > 0 ? (c[1] > 0 ? 0 : PI / 2) : (c[1] > 0 ? -PI / 2 : PI); koy(h, c[0] * 0.245, 0, c[1] * 0.245); g.add(h); tek.push({ sp: m.sp, don: m.don, kok: m.g.rotation.y, x: c[0] * 0.245, z: c[1] * 0.245, r: 0.05 }); });
    if (o.kule) { /* üst mekanizmanın oturduğu iki direk */
      var H = o.kule, kx = o.kx || 0; [1, -1].forEach(function (k) { b.add(koy(Q.tube(0.04, H - 0.135, 0.04, { p: 0.05, c: al }), kx, 0.135, k * 0.15), koy(Q.tube(0.5, 0.03, 0.026, { p: 0.05, c: al }), -0.02, 0.135, k * 0.15));
        var L = Math.hypot(0.2, H * 0.55), d = koy(Q.tube(L, 0.026, 0.026, { p: 0.05, c: "#8f8d90" }), kx - 0.1, 0.15 + H * 0.275, k * 0.15); d.rotation.z = Math.atan2(H * 0.55, 0.2); b.add(d, koy(kosebent(0.07, 0.036), kx, 0.16, k * 0.1725, 0, k > 0 ? 0 : PI, 0)); });
      b.add(koy(Q.tube(0.03, 0.03, 0.3, { p: 0.05, c: al }), kx, H * 0.62, 0));
    }
    if (o.kamera) b.add(koy(kamera(), o.kamera[0], o.kamera[1], o.kamera[2]));
    g.add(Q.bake(b)); r.govde = b;
    if (o.alma) { r.alma = toplayici(); g.add(r.alma.g); }
    if (o.atici) { r.atici = atici(); g.add(r.atici.g); }
    /* v ileri, w sola dönüş (rad/s), vy sola hız; tekerlekleri buna göre çevirir */
    r.sur = function (dt, v, w, vy) { tek.forEach(function (t) { if (t.don) { var a = v + w * t.z, b = (vy || 0) + w * t.x, h = Math.hypot(a, b); if (h > 0.02) { var hd = Math.atan2(b, a), f = Math.atan2(Math.sin(hd - (t.a || 0)), Math.cos(hd - (t.a || 0))); if (Math.abs(f) > PI / 2 + 0.02) { hd += PI; h = -h; f = Math.atan2(Math.sin(hd - (t.a || 0)), Math.cos(hd - (t.a || 0))); } t.a = (t.a || 0) + kis(f, -14 * dt, 14 * dt); t.don.rotation.y = t.a - t.kok; } else h = 0; t.sp.rotation.x += h / t.r * dt; } else t.sp.rotation.x += (v + w * t.z) / t.r * dt; }); };
    return r;
  }
  /* Ana denetleyici (Systemcore): şematik kutu */
  function denetleyici() { var g = grup(kutu(0.15, 0.022, 0.09, Q.alu("#8d8482")), koy(kutu(0.142, 0.012, 0.082, "#231d1d"), 0, 0.021, 0), koy(kutu(0.055, 0.002, 0.032, "#5190d6"), -0.018, 0.0325, 0), koy(kutu(0.008, 0.003, 0.008, "#9fc5ad"), 0.03, 0.0325, 0)), i; for (i = 0; i < 5; i++) g.add(koy(kutu(0.014, 0.008, 0.01, "#e6e2e2"), -0.05 + i * 0.022, 0.032, 0.033)); g.add(koy(kutu(0.02, 0.009, 0.012, SARI), -0.05, 0.032, -0.032), Q.bolts("cap", 0.003, Q.corners(0.066, 0.036, 0.033), "y")); return g; }
  function kamera() { return grup(koy(kutu(0.03, 0.05, 0.075, "#1d1919"), 0, 0, 0), koy(Q.lathe([[0.014, 0], [0.014, 0.012], [0.011, 0.014], [0.009, 0.008], [0, 0.008]], Q.plastic("#3a3536"), 20, "x"), 0.015, 0.026, 0), koy(Q.rod(0.0085, 0.002, E.mat("#27486b", { roughness: 0.12, metalness: 0.3 }), "x", 18), 0.0245, 0.026, 0), koy(kutu(0.012, 0.03, 0.05, Q.alu()), -0.02, -0.02, 0)); }
  function merdane(L, r, n) { var q = new T.Group(), i; q.add(Q.rod(0.007, L, Q.steel(), "z", 6)); for (i = 0; i < n; i++) q.add(koy(Q.lathe([[0.007, -0.016], [r * 0.9, -0.016], [r, -0.01], [r, 0.01], [r * 0.9, 0.016], [0.007, 0.016]], i % 2 ? Q.rubber("#38332f") : Q.plastic("#8f4a12"), 18, "z"), 0, 0, (i - (n - 1) / 2) * (L - 0.05) / (n - 1))); return grup(Q.bake(q)); }
  function toplayici() { /* tamponun üstünden öne inen toplayıcı */
    var g = new T.Group(), b = new T.Group(), s = new T.Shape(), m = [], p = [[0, 0.03], [-0.03, 0], [0, -0.03], [0.17, -0.15], [0.26, -0.15], [0.275, -0.1], [0.23, -0.07], [0.13, 0.015]]; p.forEach(function (q, i) { if (i) s.lineTo(q[0], q[1]); else s.moveTo(q[0], q[1]); }); s.closePath(); [[0.07, -0.02, 0.018], [0.13, -0.055, 0.02], [0.19, -0.1, 0.015]].forEach(function (h) { Q.hole(s, h[0], h[1], h[2]); });
    [1, -1].forEach(function (k) { b.add(koy(Q.plate(s, 0.008, Q.alu("#b9b7b9"), 0.001), 0, 0, k * 0.235), Q.bolts("cap", 0.005, [[0.24, -0.125, k * 0.24], [0.155, -0.085, k * 0.24], [0.03, 0.01, k * 0.24]], k > 0 ? "z" : "-z")); }); b.add(Q.rod(0.009, 0.5, Q.steel(), "z", 6), koy(Q.rod(0.011, 0.462, Q.alu(), "z"), 0.12, -0.01, 0), koy(Q.motor(0.024, 0.08, { wires: 0, fins: 12, c: "#262122" }), 0.05, 0.035, 0.18), koy(kutu(0.02, 0.08, 0.03, Q.alu()), -0.005, -0.075, 0.2), koy(kutu(0.02, 0.08, 0.03, Q.alu()), -0.005, -0.075, -0.2)); g.add(Q.bake(b));
    [[0.235, -0.12], [0.155, -0.1]].forEach(function (q) { var r = merdane(0.47, 0.032, 9); r.position.set(q[0], q[1], 0); m.push(r); g.add(r); }); g.position.set(0.31, 0.24, 0); return { g: g, m: m, don: function (a) { m.forEach(function (r) { r.rotation.z -= a; }); } };
  }
  function atici() { /* arkada eğimli hazne ve volanlı atıcı */
    var g = new T.Group(), b = new T.Group(), s = new T.Shape(), v = merdane(0.3, 0.05, 5); s.moveTo(-0.13, 0); s.lineTo(0.1, 0); s.lineTo(0.13, 0.1); s.lineTo(0.06, 0.29); s.quadraticCurveTo(-0.02, 0.35, -0.1, 0.29); s.lineTo(-0.14, 0.12); s.closePath(); Q.hole(s, -0.03, 0.21, 0.018); [[-0.05, 0.07, 0.03], [0.045, 0.07, 0.03]].forEach(function (h) { Q.hole(s, h[0], h[1], h[2]); });
    [1, -1].forEach(function (k) { b.add(koy(Q.plate(s, 0.008, Q.alu("#b9b7b9"), 0.001), 0, 0, k * 0.17), Q.bolts("cap", 0.005, Q.circle(6, 0.03, k * 0.175).map(function (p) { return [p[0] - 0.03, p[1] + 0.21, p[2]]; }), k > 0 ? "z" : "-z")); });
    var kp = new T.CylinderGeometry(0.115, 0.115, 0.33, 22, 1, true, PI * 1.02, PI * 0.62), pm = Q.alu("#8f8d90").clone(); pm.side = T.DoubleSide; kp.rotateX(PI / 2); b.add(koy(E.mesh(kp, pm), -0.03, 0.21, 0), koy(Q.motor(0.031, 0.1, { wires: 0, fins: 14, c: "#262122" }), -0.03, 0.09, 0.225), koy(Q.tube(0.03, 0.03, 0.33, { p: 0.05, c: "#8f8d90" }), 0.08, 0.02, 0), koy(kutu(0.24, 0.012, 0.36, Q.alu("#77757a")), 0, -0.012, 0)); g.add(Q.bake(b)); v.position.set(-0.03, 0.21, 0); g.add(v); g.position.set(-0.13, 0.27, 0);
    var ay = new T.Group(); [[0.1, 1], [0.1, -1], [-0.11, 1], [-0.11, -1]].forEach(function (p) { ay.add(koy(Q.tube(0.026, 0.13, 0.026, { p: 0.05, c: "#b9b7b9" }), p[0], -0.14, p[1] * 0.15)); }); g.add(Q.bake(ay)); return { g: g, v: v };
  }
  /* Elle oynanan oyun parçası: süngerimsi sarı top, çapı 15 cm */
  function top(r) { return E.mesh(new T.SphereGeometry(r || 0.075, 28, 20), E.mat("#f0b323", { roughness: 0.95 })); }

  /* ===== dongu: r01l01 ===== Robot duvara sürer; mesafe sensörünü her döngüde bir kez okur. Yerdeki her nokta bir döngü. */
  FRC.scene("dongu", function (c) {
    var g = dunya(c, 2.4), V = 3, A = 6, DUR = 0.6, ESIK = DUR + V * V / 2 / A, BAS = 2.6, DX = 1.75, yol = new T.Group(), P = 0.02, s = {}, sar = 0, son = 0, kod = 0;
    var r = robot({ ayrik: 1, atici: 1 }), beyin = denetleyici(), goz = grup(koy(Q.tube(0.03, 0.06, 0.03, { p: 0.05, c: "#b9b7b9" }), 0.335, 0.135, 0), koy(kamera(), 0.345, 0.2, 0)), ek = ekran(1.7, 0.78, 0.5), nokta = izler(70, 0.022, SARI), isin = new T.Mesh(new T.BoxGeometry(1, 0.006, 0.006), duz("#ea3b32"));
    beyin.position.set(0.08, 0.09, 0.09); beyin.scale.setScalar(1.25); r.g.add(beyin, goz); g.add(hali(3.9, 1.5), yol, r.g); ek.g.position.set(0.55, 0, -1.0); yol.add(ek.g, nokta, isin);
    yol.add(bant(DX - DUR, -0.7, DX - DUR, 0.7, 0.04), bant(DX - ESIK, -0.7, DX - ESIK, 0.7, 0.04, SARI));
    var duvar = new T.Group(), db = new T.Group(); db.add(koy(kutu(0.05, 0.5, 1.4, Q.alu("#b9b7b9")), 0.03, 0, 0), koy(Q.tube(0.05, 0.05, 1.44, { p: 0.09, c: "#8f8d90" }), 0.03, 0.5, 0), koy(kutu(0.012, 0.09, 1.4, "#b3302a"), 0, 0.36, 0)); [-0.62, 0, 0.62].forEach(function (z) { db.add(Q.bolts("cap", 0.012, [[0.004, 0.06, z], [0.004, 0.28, z]], "-x"), koy(Q.tube(0.35, 0.04, 0.04, { p: 0.09, c: "#8f8d90" }), 0.22, 0, z)); }); duvar.add(Q.bake(db)); duvar.position.x = DX; yol.add(duvar);
    yol.add(K.label("duracağı çizgi", { pos: [DX - DUR, 0.04, 0.86] }), K.label("fren çizgisi", { pos: [DX - ESIK - 0.12, 0.04, 0.86] }));
    function basa() { s = { t: 0, d: BAS, v: 0, fren: 0, git: 0, n: 0, carp: 0 }; var t = V / A + (BAS - ESIK - V * V / 2 / A) / V; s.sonraki = (t - 0.002) % P; nokta.sil(); son = -9; ciz(); }
    function ciz() { /* ekrandaki üç satır: hangi satır çalışıyorsa o yanar */
      ek.sil(); ek.yaz("Her " + Math.round(P * 1000) + " ms’de bir:", 60, 80, 54, KAGIT); var y = s.git && s.v !== 0 || kod, i = P < 0.12 && s.git ? 3 : Math.min(2, Math.floor((s.t - son) / P * 3)), l = ["1  uzaklığı oku", "2  1,35 m’den azsa: fren", "3  motora komut ver"];
      l.forEach(function (a, k) { var ac = s.git && y && (i === 3 || i === k); if (ac) ek.alan(40, 136 + k * 96, 920, 84, 20, SARI); ek.yaz(a, 70, 180 + k * 96, 52, ac ? GECE : SOLUK); }); ek.yaz("Okunan: " + (s.okunan == null ? "–" : sayi(s.okunan, 2) + " m"), 940, 80, 54, YESIL, "right"); ek.tazele();
    }
    function yer() { r.g.position.x = DX - s.d - 0.442; var x0 = r.g.position.x + 0.37, L = DX - x0; isin.scale.x = L; isin.position.set(x0 + L / 2, 0.226, 0); duvar.rotation.z = -sar * Math.sin(sar * 40) * 0.12; if (!yol.visible) r.g.position.x = 0; }
    basa(); yer();
    return {
      states: { duvar: { cam: [-6.4, 5.2, 7.2], look: [0, 0.8, 0] }, robot: { cam: [4.2, 4, 6.5], look: [0, 0.8, 0] } },
      enter: function (d) { yol.visible = d !== "robot"; g.children[0].visible = d !== "robot"; basa(); s.okunan = null; yer(); if (d === "robot") r.g.position.x = 0; ciz(); },
      set: function (id, v) { if (id === "periyot") { P = kis(+v, 10, 500) / 1000; basa(); yer(); } else if (id === "sur") { basa(); s.git = +v; if (!s.git) s.okunan = null; yer(); ciz(); } },
      update: function (t, dt, d) { if (d === "robot" || !s.git) return; var once = s.d;
        adimla(dt, 1 / 480, function (h) { s.t += h; if (s.t >= s.sonraki) { s.okunan = s.d; son = s.sonraki; s.sonraki += P; if (s.v > 0.02 || !s.fren) nokta.koy(DX - s.d - 0.02, 0.56); if (s.d < ESIK) s.fren = 1; }
          s.v = s.carp ? yakin(s.v, 0, 3 * h) : yakin(s.v, s.fren ? 0 : V, A * h); s.d -= s.v * h; if (s.d <= 0 && !s.carp) { s.carp = s.v; s.d = 0; s.v *= -0.16; sar = Math.min(0.5, s.carp / 5); } });
        r.sur(1, (once - s.d), 0); sar = Math.max(0, sar - dt * 0.8); yer(); ciz(); },
      olc: function () { var b = s.git && s.t > 0.5 && !s.v; return [{ k: "kalan", ad: "Durunca duvara kalan", v: !b ? "–" : s.carp ? 0 : Math.max(0, s.d * 100), b: b ? "cm" : "", h: 0, en: 0, cok: 300 }, { k: "sik", ad: "Döngü sıklığı", v: 1 / P, b: "kez/sn", h: 0, en: 2, cok: 100 }, { k: "aralik", ad: "İki okuma arası yol", v: V * P * 100, b: "cm", h: 0, en: 3, cok: 150 }]; },
      parca: { sensor: goz, denetleyici: beyin, motor: r.tek[1].don.parent }
    };
  });

  /* ===== duyu: r00l01 ===== Açık robot, dört duyu. İtince, çevirince ya da top verince yalnız ilgili sayı değişir. */
  FRC.scene("duyu", function (c) {
    var g = dunya(c, 3), x = { x: 0, v: 0 }, a = { x: 0, v: 0 }, tp = { x: 0, v: 0 }, hx = 0, ha = 0, ht = 0, isik = {}, eski = {}, ek = ekran(1.35, 0.78, 0.62), DX = 1.15;
    var r = robot({ alma: 1, tampon: 1 }), enk = grup(Q.lathe([[0, 0], [0.026, 0], [0.026, 0.03], [0.021, 0.036], [0, 0.036]], Q.plastic("#1d1919"), 24), koy(Q.rod(0.013, 0.003, Q.plastic(SARI), "y", 20), 0, 0.037, 0), Q.cable([[-0.02, 0.012, 0], [-0.07, 0.03, 0.02], [-0.13, -0.03, 0.03]], 0.004, "#5b8069"));
    var jir = grup(kutu(0.085, 0.026, 0.06, "#1d1919"), koy(kutu(0.05, 0.002, 0.034, MAVI), 0, 0.026, 0), Q.bolts("cap", 0.004, Q.corners(0.036, 0.024, 0.026), "y")), kol = grup(koy(Q.tube(0.04, 0.42, 0.04, { p: 0.05, c: "#b9b7b9" }), 0, 0.135, 0), koy(kamera(), 0.02, 0.56, 0)), raf = new T.Group(), foton = new T.Group(), isn = new T.Mesh(new T.BoxGeometry(0.004, 0.004, 0.28), duz("#ea3b32")), t = top(0.07);
    enk.position.set(0.29, 0.147, 0.2); jir.position.set(0.06, 0.225, -0.0); kol.position.set(-0.3, 0, 0);
    [1, -1].forEach(function (k) { raf.add(koy(Q.tube(0.44, 0.026, 0.026, { p: 0.05, c: "#8f8d90" }), 0.06, 0.19, k * 0.05), koy(kutu(0.46, 0.13, 0.006, Q.alu("#b9b7b9")), 0.06, 0.2, k * 0.115)); foton.add(koy(kutu(0.03, 0.04, 0.024, "#1d1919"), 0, 0, k * 0.145), koy(Q.rod(0.008, 0.004, Q.plastic("#ea3b32"), "z", 14), 0, 0.02, k * 0.132)); }); raf.add(koy(Q.tube(0.026, 0.1, 0.3, { p: 0.05, c: "#b9b7b9" }), -0.16, 0.1, 0));
    jir.position.set(-0.2, 0.2, 0); isn.position.y = 0.02; foton.add(isn); foton.position.set(0.06, 0.27, 0); Q.bake(raf); r.g.add(enk, jir, kol, raf, foton, t); g.add(hali(2.7, 1.4), r.g, ek.g); ek.g.position.set(0.15, 0, -0.95);
    var et = grup(etiket(0.3), koy(Q.tube(0.05, 0.42, 0.05, { p: 0.09, c: "#8f8d90" }), 0, 0, 0), koy(Q.tube(0.05, 0.05, 0.4, { p: 0.09, c: "#8f8d90" }), 0, 0, 0)); et.children[0].position.set(-0.04, 0.55, 0); et.children[0].rotation.y = -PI / 2; et.position.set(DX + 0.1, 0, 0); g.add(et);
    function oku() { var k = Math.atan2(0 - 0, DX - x.x), f = Math.abs(Math.atan2(Math.sin(k - a.x * DER), Math.cos(k - a.x * DER))) / DER; return { enk: x.x / (PI * 0.1016), jir: a.x, isin: tp.x > 0.5 ? "top var" : "boş", kam: f < 32 ? DX - x.x * 1 + 0.3 * 0 : null }; }
    function ciz(dt) { var o = oku(), l = [["Enkoder", sayi(o.enk, 2) + " tur", "enk"], ["Jiroskop", Math.round(o.jir) + "°", "jir"], ["Işın sensörü", o.isin, "isin"], ["Kamera", o.kam == null ? "etiket yok" : sayi(o.kam, 2) + " m", "kam"]], d = 0;
      l.forEach(function (s) { if (eski[s[2]] !== s[1]) { if (eski[s[2]] != null) isik[s[2]] = 0.7; eski[s[2]] = s[1]; d = 1; } if (isik[s[2]] > 0) { isik[s[2]] -= dt; d = 1; } }); if (!d) return; ek.sil();
      l.forEach(function (s, i) { var y = 80 + i * 138, ac = isik[s[2]] > 0; if (ac) ek.alan(30, y - 58, 940, 116, 24, SARI); ek.yaz(s[0], 64, y, 58, ac ? GECE : SOLUK); ek.yaz(s[1], 936, y, 66, ac ? GECE : KAGIT, "right"); }); ek.tazele(); }
    function yer() { r.g.position.x = x.x; r.g.rotation.y = a.x * DER; var u = tp.x; t.visible = u > 0.01; t.position.set(K.lerp(0.62, 0.06, u), K.lerp(0.075, 0.285, K.ease.io(kis(u * 1.7 - 0.15, 0, 1))), 0); isn.visible = u < 0.9; }
    return {
      states: { genel: { cam: [-2.8, 4.4, 7.4], look: [0, 0.9, 0] } },
      enter: function () { x = { x: 0, v: 0 }; a = { x: 0, v: 0 }; tp = { x: 0, v: 0 }; hx = ha = ht = 0; eski = {}; isik = {}; yer(); ciz(0); },
      set: function (id, v) { if (id === "ileri") hx = kis(+v, -0.5, 0.5); else if (id === "don") ha = kis(+v, -180, 180); else if (id === "top") ht = +v ? 1 : 0; },
      update: function (z, dt) { var ox = x.x, oa = a.x, ot = tp.x; adimla(dt, 1 / 120, function (h) { git(x, hx, 0.8, 2, h); git(a, ha, 200, 500, h); git(tp, ht, 1.1, 4, h); }); if (dt > 0 && (ox !== x.x || oa !== a.x)) r.sur(dt, (x.x - ox) / dt * Math.cos(a.x * DER), (a.x - oa) * DER / dt, -(0) - (x.x - ox) / dt * Math.sin(a.x * DER)); if (ot !== tp.x) r.alma.don(-(tp.x - ot) * 14); yer(); ciz(dt); },
      olc: function () { var o = oku(); return [{ k: "enkoder", ad: "Enkoder", v: o.enk, b: "tur", h: 2, en: -2, cok: 2 }, { k: "aci", ad: "Jiroskop", v: o.jir, b: "°", h: 0, en: -180, cok: 180 }, { k: "isin", ad: "Işın sensörü", v: o.isin }]; },
      parca: { enkoder: enk, jiroskop: jir, isin: foton, kamera: kol },
      tutamak: [{ o: r.g, id: "don", eksen: "x", adim: 0.7, min: -180, max: 180, oku: function () { return ha; } }]
    };
  });

  /* AprilTag benzeri işaret: 8 x 8 kare, desen temsilidir. Yüzü +z, ortalı; n: siyah karenin kenarı (m). */
  var DESEN = ["10110010", "01001101", "11010110", "00111001", "10010111", "01101010"].map(function (s) { return s.slice(0, 6); });
  function etiketDoku() { var c = document.createElement("canvas"), x = c.getContext("2d"), i, j; c.width = c.height = 500; x.fillStyle = "#f5f4f4"; x.fillRect(0, 0, 500, 500); x.fillStyle = "#12110f"; x.fillRect(50, 50, 400, 400); x.fillStyle = "#f5f4f4"; for (i = 0; i < 6; i++) for (j = 0; j < 6; j++) if (DESEN[i][j] === "1") x.fillRect(99 + j * 50, 99 + i * 50, 52, 52); return c; }
  function etiket(n) { var t = new T.CanvasTexture(etiketDoku()); t.encoding = T.sRGBEncoding; t.anisotropy = 8; var w = n * 1.25, m = E.mesh(new T.PlaneGeometry(w, w), E.mat("#ffffff", { map: t, roughness: 0.8 })); m.position.z = 0.0065; return grup(Q.plate(Q.rr(w + 0.02, w + 0.02, 0.012), 0.012, Q.plastic("#e6e2e2"), 0.002), m); }

  /* ===== komut: r02l01 ===== Aynı komutu alan iki motor: soldaki boşta, sağdaki frenli. */
  FRC.scene("komut", function (c) {
    var g = dunya(c, 5.4), kmt = 0, yuk = 0, aku = 12, b = new T.Group(), un = [], tek = 1, kol = new T.Group(), et = [];
    b.add(koy(kutu(1.5, 0.03, 0.62, Q.alu("#77757a")), 0, 0, 0)); [[-0.7, 0.26], [0.7, 0.26], [-0.7, -0.26], [0.7, -0.26]].forEach(function (p) { b.add(Q.bolts("cap", 0.012, [[p[0], 0.03, p[1]]], "y")); });
    function birim(x, fren) { var u = new T.Group(), d = new T.Group(), n = new T.Group(), s = Q.rr(0.3, 0.36, 0.03), dk = Q.rr(0, 0, 0), i, m = Q.motor(0.062, 0.18, { c: "#262122" }); Q.hole(s, 0, 0.03, 0.04); d.add(koy(Q.plate(s, 0.014, Q.alu("#b9b7b9"), 0.002), 0, 0.21, 0), koy(kutu(0.3, 0.014, 0.16, Q.alu("#b9b7b9")), 0, 0.03, -0.075), Q.bolts("cap", 0.009, [[-0.12, 0.36, 0.007], [0.12, 0.36, 0.007], [-0.12, 0.08, 0.007], [0.12, 0.08, 0.007]], "z"), Q.bolts("cap", 0.008, [[-0.11, 0.044, -0.12], [0.11, 0.044, -0.12]], "y"));
      d.add(koy(Q.rod(0.068, 0.07, Q.alu("#8f8d90"), "z", 30), 0, 0.24, -0.045), koy(Q.bearing(0.036, 0.02, "z"), 0, 0.24, 0.008, PI / 2)); m.position.set(0, 0.24, -0.17); u.add(m);
      dk = new T.Shape(); dk.absarc(0, 0, 0.15, 0, PI * 2); for (i = 0; i < 6; i++) Q.hole(dk, Math.cos(i * PI / 3) * 0.085, Math.sin(i * PI / 3) * 0.085, 0.028); n.add(Q.plate(dk, 0.012, Q.steel("#4b474a"), 0.002, 30), koy(Q.lathe([[0, 0], [0.036, 0], [0.036, 0.02], [0.03, 0.026], [0, 0.026]], Q.alu("#8f8d90"), 28, "z"), 0, 0, 0.004), Q.bolts("cap", 0.005, Q.circle(6, 0.025, 0.03), "z"), koy(Q.rod(0.014, 0.12, Q.steel("#5a5250"), "z", 6), 0, 0, -0.02)); n.add(koy(kutu(0.022, 0.045, 0.005, SARI), 0, 0.102, 0.007)); var sp = grup(Q.bake(n)); sp.position.set(0, 0.24, 0.07); u.add(sp); u.userData = { sp: sp, isi: m.userData.body.material };
      if (fren) { [1, -1].forEach(function (k) { d.add(koy(kutu(0.05, 0.075, 0.018, "#b3302a"), 0.14, 0.2, 0.07 + k * 0.017)); }); d.add(koy(kutu(0.03, 0.1, 0.075, "#2b2727"), 0.168, 0.19, 0.07), koy(kutu(0.07, 0.16, 0.05, Q.alu("#8f8d90")), 0.175, 0.03, 0.07), Q.bolts("cap", 0.007, [[0.16, 0.265, 0.107], [0.176, 0.215, 0.107]], "z")); }
      u.add(Q.bake(d)); u.position.x = x; g.add(u); return u; }
    un = [birim(-0.38, 0), birim(0.38, 1)]; b.add(koy(kutu(0.17, 0.05, 0.12, "#2b2727"), 0, 0.03, -0.17), koy(kutu(0.1, 0.004, 0.06, "#5b8069"), 0, 0.08, -0.17)); var kb = [-1, 1].map(function (k) { var h = Q.harness([[k * 0.09, 0.055, -0.17], [k * 0.18, 0.05, -0.2], [k * 0.3, 0.06, -0.26], [k * 0.36, 0.16, -0.2]], 0.006, ["#c8362f", "#171212", KAGIT]); g.add(h); return h; });
    /* komut kolu */
    b.add(koy(kutu(0.2, 0.05, 0.14, "#2b2727"), 0, 0.03, 0.22), koy(kutu(0.02, 0.004, 0.11, "#0c0909"), 0, 0.08, 0.22)); kol.add(koy(Q.rod(0.008, 0.13, Q.steel(), "y", 12), 0, 0.065, 0), koy(E.mesh(new T.SphereGeometry(0.026, 22, 16), Q.plastic(SARI)), 0, 0.14, 0)); kol.add(genis(0.065, 0, 0.12, 0)); kol.position.set(0, 0.07, 0.22); g.add(Q.bake(b), kol);
    et = [K.label("", { pos: [-0.38, 0.5, 0.05] }), K.label("", { pos: [0.38, 0.5, 0.05] })]; g.add(et[0], et[1]);
    var w = [0, 0]; function hedef(i) { var h = 300 * Math.abs(kmt) * aku / 12 - (i ? 300 * yuk / 100 : 0); return Math.max(0, h) * (kmt < 0 ? -1 : 1); }
    return {
      states: { tek: { cam: [2.6, 3.8, 7.6], look: [0, 1, 0] }, iki: { cam: [2.6, 3.8, 7.6], look: [0, 1, 0] } },
      enter: function (d) { tek = d === "tek"; un[1].visible = et[1].visible = kb[1].visible = !tek; kmt = 0; aku = 12; yuk = tek ? 0 : 30; w = [0, 0]; },
      set: function (id, v) { v = +v; if (id === "komut") kmt = kis(v, -1, 1); else if (id === "yuk") yuk = kis(v, 0, 100); else if (id === "aku") aku = kis(v, 7, 13); },
      update: function (t, dt) { for (var i = 0; i < 2; i++) { w[i] = K.damp(w[i], hedef(i), 5, dt); if (Math.abs(w[i] - hedef(i)) < 0.3) w[i] = hedef(i); un[i].userData.sp.rotation.z -= w[i] / 60 * 2 * PI * dt; et[i].setText((i ? "frenli" : "boşta") + " · " + Math.round(Math.abs(w[i])) + " dev/dk"); var zor = i && Math.abs(kmt) > 0.02 ? kis(yuk / 100, 0, Math.abs(kmt)) : 0; un[i].userData.isi.emissiveIntensity = K.damp(un[i].userData.isi.emissiveIntensity, zor * zor * 0.8, 1, dt); } kol.rotation.x = K.damp(kol.rotation.x, -kmt * 0.75, 14, dt); },
      olc: function () { var l = [{ k: "bos", ad: "Boştaki motor", v: Math.abs(w[0]), b: "dev/dk", h: 0, en: 0, cok: 325 }]; if (!tek) l.push({ k: "yuklu", ad: "Frenli motor", v: Math.abs(w[1]), b: "dev/dk", h: 0, en: 0, cok: 325 }); l.push({ k: "gerilim", ad: "Motora giden gerilim", v: kmt * aku, b: "V", h: 1, en: -13, cok: 13 }); return l; },
      get parca() { var p = { bosta: un[0], kol: kol }; if (!tek) p.frenli = un[1]; return p; },
      tutamak: [{ o: kol, id: "komut", eksen: "y", adim: 0.008, min: -1, max: 1, kat: 0.05, oku: function () { return kmt; } }]
    };
  });

  /* ===== kumanda: r02l02 (tank), r08l01 (saha) ===== */
  function gamepad() {
    var g = new T.Group(), b = new T.Group(), s = new T.Shape(), ck = []; s.moveTo(-0.045, 0.045); s.quadraticCurveTo(0, 0.04, 0.045, 0.045); s.bezierCurveTo(0.075, 0.052, 0.083, 0.02, 0.09, -0.02); s.bezierCurveTo(0.097, -0.06, 0.075, -0.075, 0.06, -0.055); s.bezierCurveTo(0.045, -0.03, 0.04, -0.03, 0, -0.03); s.bezierCurveTo(-0.04, -0.03, -0.045, -0.03, -0.06, -0.055); s.bezierCurveTo(-0.075, -0.075, -0.097, -0.06, -0.09, -0.02); s.bezierCurveTo(-0.083, 0.02, -0.075, 0.052, -0.045, 0.045); s.closePath();
    var e = new T.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.009, bevelThickness: 0.011, bevelOffset: -0.004, bevelSegments: 6, curveSegments: 16 }); b.add(E.mesh(E.smooth(e, 0.4), E.mat("#2f2c2e", { roughness: 0.6 })));
    [["#5b8069", 0.052, 0], [KIRMIZI, 0.064, 0.012], [MAVI, 0.04, 0.012], [SARI, 0.052, 0.024]].forEach(function (d) { b.add(koy(Q.rod(0.0052, 0.006, Q.plastic(d[0]), "z", 18), d[1], d[2] + 0.004, 0.025)); }); b.add(koy(kutu(0.026, 0.009, 0.005, "#171414"), -0.03, -0.018, 0.021), koy(kutu(0.009, 0.026, 0.005, "#171414"), -0.03, -0.0265, 0.021)); [-0.012, 0.012].forEach(function (x) { b.add(koy(Q.rod(0.0032, 0.004, Q.plastic("#8f8d90"), "z", 12), x, 0.014, 0.024)); });
    [[-0.054, 0.014], [0.028, -0.014]].forEach(function (p) { b.add(koy(Q.lathe([[0.0165, 0], [0.0165, 0.004], [0.013, 0.005], [0.011, 0], [0, 0]], Q.plastic("#171414"), 28, "z"), p[0], p[1], 0.022)); var k = grup(koy(Q.rod(0.0045, 0.018, Q.plastic("#171414"), "z", 12), 0, 0, 0.009), koy(Q.lathe([[0, 0], [0.0125, 0], [0.0135, 0.002], [0.0125, 0.0045], [0.009, 0.003], [0, 0.0025]], Q.rubber("#c9c2c0"), 28, "z"), 0, 0, 0.017)); k.add(genis(0.024, 0, 0, 0.012)); k.position.set(p[0], p[1], 0.022); ck.push(k); g.add(k); });
    g.add(Q.bake(b)); g.userData.cubuk = ck; return g;
  }
  FRC.scene("kumanda", function (c) {
    var g = dunya(c, 2.7), tank = robot({ tip: "tank", tampon: 1, atici: 1 }), sw = robot({ alma: 1, atici: 1, renk: "kirmizi" }), pad = gamepad(), masa = new T.Group(), H1 = hali(3, 3, 0.05), H2 = hali(3.4, 3.2), st = "tank", ileri = 0, don = 0, yon = 0, kip = "robot", yan = 0, vL = 0, vR = 0, p = { x: 0, z: 0, a: 90 }, q = { x: 0, z: -0.2, vx: 0, vz: 0, a: 90, w: 0 };
    /* kayan halı: robot ortada kalır, zemin altından akar */
    (function () { var cv = document.createElement("canvas"), x = cv.getContext("2d"); cv.width = cv.height = 512; x.drawImage(haliDoku(), 0, 0, 256, 256); x.drawImage(haliDoku(), 256, 0, 256, 256); x.drawImage(haliDoku(), 0, 256, 256, 256); x.drawImage(haliDoku(), 256, 256, 256, 256); x.fillStyle = "#e6e2e2"; x.fillRect(0, 0, 512, 14); x.fillRect(0, 0, 14, 512); var t = H1.userData.doku; t.image = cv; t.repeat.set(0.6, 0.6); t.needsUpdate = true; })();
    masa.add(koy(Q.tube(0.05, 0.3, 0.05, { p: 0.06, c: "#8f8d90" }), -0.2, 0, 0), koy(Q.tube(0.05, 0.3, 0.05, { p: 0.06, c: "#8f8d90" }), 0.2, 0, 0), koy(Q.plate(Q.rr(0.8, 0.52, 0.03), 0.014, Q.alu("#b9b7b9"), 0.002), 0, 0.34, 0, -0.95)); Q.bake(masa); pad.scale.setScalar(3.9); pad.position.set(0, 0.36, 0.018); pad.rotation.x = -0.95; var kum = grup(masa, pad); g.add(H1, H2, tank.g, sw.g, kum);
    var ok = [K.arrow([0, 0, 0], [0, 0, -0.5], 0xfbbf24, { r: 0.018 }), K.arrow([0, 0, 0], [0, 0, -0.5], 0xfbbf24, { r: 0.018 })], yonOk = K.arrow([0, 0.6, 0], [0.4, 0.6, 0], 0xfbbf24, { r: 0.018 }), sahaOk = K.arrow([1.35, 0.03, 0.9], [1.35, 0.03, -0.9], 0xf5f4f4, { r: 0.018 }); tank.g.add(ok[0], ok[1]); sw.g.add(yonOk); g.add(sahaOk);
    var saha = grup(bant(-1.6, 1.1, 1.6, 1.1, 0.05, "#d8433f"), bant(-1.6, -1.5, 1.6, -1.5, 0.05), bant(-1.6, 1.1, -1.6, -1.5, 0.05), bant(1.6, 1.1, 1.6, -1.5, 0.05), K.label("saha ileri", { pos: [1.35, 0.2, -1.15] })); g.add(saha); var on = K.label("ön", { pos: [0.8, 0.1, 0], color: SARI }); sw.g.add(on); tank.g.add(K.label("ön", { pos: [0.5, 0.3, 0], color: SARI }), K.label("sol", { pos: [-0.2, 0.16, -0.62] }), K.label("sağ", { pos: [-0.2, 0.16, 0.62] }));
    function gidis() { var h = Math.hypot(q.vx, q.vz); if (h < 0.05) return "duruyor"; return Math.abs(q.vz) >= Math.abs(q.vx) ? (q.vz < 0 ? "uzağa" : "sana doğru") : q.vx > 0 ? "sağa" : "sola"; }
    function don2() { var d = vL - vR; if (Math.abs(vL) + Math.abs(vR) < 0.04) return "duruyor"; if (Math.abs(d) < 0.05) return vL > 0 ? "düz ileri" : "düz geri"; if (Math.abs(vL + vR) < 0.06) return d > 0 ? "yerinde sağa" : "yerinde sola"; return d * (vL + vR > 0 ? 1 : -1) > 0 ? "sağa kavis" : "sola kavis"; }
    function karis() { var l = ileri + don, r = ileri - don, m = Math.max(1, Math.abs(l), Math.abs(r)); return [l / m, r / m]; }
    return {
      states: { tank: { cam: [-1.3, 7, 8.4], look: [0, 0.4, 0.3] }, saha: { cam: [-0.6, 6.2, 9.4], look: [0, 0.4, 0.2] } },
      enter: function (d) { st = d; var t = d === "tank"; H1.visible = tank.g.visible = t; H2.visible = sw.g.visible = saha.visible = sahaOk.visible = !t; ileri = don = yan = 0; vL = vR = 0; p = { x: 0, z: 0, a: 90 }; yon = 0; kip = "robot"; q = { x: 0, z: -0.15, vx: 0, vz: 0, a: 90, w: 0 }; kum.position.set(0, 0, t ? 1.75 : 1.65); this.update(0, 0); },
      set: function (id, v) { if (id === "ileri") ileri = kis(+v, -1, 1); else if (id === "don") don = kis(+v, -1, 1); else if (id === "yan") yan = kis(+v, -1, 1); else if (id === "yon") yon = kis(+v, 0, 360); else if (id === "kip") kip = v; else if (id === "orta") { q.x = 0; q.z = -0.15; q.vx = q.vz = 0; } },
      update: function (t, dt) {
        var ck = pad.userData.cubuk; ck[0].rotation.x = K.damp(ck[0].rotation.x, -ileri * 0.42, 16, dt); ck[0].rotation.y = K.damp(ck[0].rotation.y, (st === "saha" ? yan : 0) * 0.42, 16, dt); ck[1].rotation.y = K.damp(ck[1].rotation.y, (st === "tank" ? don : 0) * 0.42, 16, dt);
        if (st === "tank") { var k = karis(); vL = yakin(vL, k[0], 2.6 * dt); vR = yakin(vR, k[1], 2.6 * dt); var v = (vL + vR) / 2, w = (vR - vL) / 0.59; p.a += w / DER * dt; p.x += Math.cos(p.a * DER) * v * dt; p.z -= Math.sin(p.a * DER) * v * dt; tank.g.rotation.y = p.a * DER; H1.userData.doku.offset.set(p.x / 0.6 * 0.6, -p.z / 0.6 * 0.6); tank.sur(dt, v, w); [vL, vR].forEach(function (h, i) { var z = i ? 0.56 : -0.56; ok[i].set([-h * 0.32, 0.13, z], [h * 0.32 + 0.0001, 0.13, z]); ok[i].visible = Math.abs(h) > 0.03; }); return; }
        /* saha: yon = 0 robotun önü karşıya (sürücüden uzağa) bakar */
        var A = 90 + yon, f = Math.atan2(Math.sin((A - q.a) * DER), Math.cos((A - q.a) * DER)) / DER, oa = q.a; q.w = yakin(q.w, kis(f * 6, -240, 240), 900 * dt); if (Math.abs(f) < 0.3 && Math.abs(q.w) < 20) { q.a = A; q.w = 0; } else q.a += q.w * dt;
        var b = kip === "saha" ? 90 : q.a, ax = Math.cos(b * DER) * ileri + Math.sin(b * DER) * yan, az = -Math.sin(b * DER) * ileri + Math.cos(b * DER) * yan, S = [1.1, 0.95]; [["x", "vx", ax * 1.1, -S[0], S[0]], ["z", "vz", az * 1.1, -0.98, 0.5]].forEach(function (n) { var kalan = n[2] > 0 ? n[4] - q[n[0]] : q[n[0]] - n[3], lim = Math.sqrt(Math.max(0, 2 * 2.4 * kalan)) * 0.95; q[n[1]] = yakin(q[n[1]], kis(n[2], -lim, lim), 3.2 * dt); q[n[0]] = kis(q[n[0]] + q[n[1]] * dt, n[3], n[4]); });
        sw.g.position.set(q.x, 0, q.z); sw.g.rotation.y = q.a * DER; var ca = Math.cos(q.a * DER), sa = Math.sin(q.a * DER), vf = q.vx * ca - q.vz * sa, vl = -q.vx * sa - q.vz * ca; sw.sur(dt, vf, dt ? (q.a - oa) * DER / dt : 0, vl); var h2 = Math.hypot(vf, vl); yonOk.set([0, 0.68, 0], [vf * 0.6, 0.68, -vl * 0.6]); yonOk.visible = h2 > 0.05;
      },
      olc: function () { if (st === "tank") return [{ k: "sol", ad: "Sol taraf", v: vL * 100, b: "%", h: 0, en: -100, cok: 100 }, { k: "sag", ad: "Sağ taraf", v: vR * 100, b: "%", h: 0, en: -100, cok: 100 }, { k: "yol", ad: "Robot", v: don2() }]; return [{ k: "gidis", ad: "Robot gidiyor", v: gidis() }, { k: "uzaklik", ad: "Sana uzaklığı", v: 1.65 - q.z, b: "m", h: 1, en: 1, cok: 2.7 }]; },
      get parca() { return st === "tank" ? { solcubuk: pad.userData.cubuk[0], sagcubuk: pad.userData.cubuk[1], robot: tank.g } : { solcubuk: pad.userData.cubuk[0], robot: sw.g }; },
      get tutamak() { var c = pad.userData.cubuk, l = [{ o: c[0], id: "ileri", eksen: "y", adim: 0.011, min: -1, max: 1, kat: 0.05, oku: function () { return ileri; } }]; if (st === "tank") l.push({ o: c[1], id: "don", eksen: "x", adim: 0.011, min: -1, max: 1, kat: 0.05, oku: function () { return don; } }); return l; }
    };
  });

  /* ===== kalkis: r05l02 ===== Hız komutu ya birden ya da rampayla verilir; ağırlık yukarıdaysa robot şahlanır. */
  FRC.scene("kalkis", function (c) {
    var g = dunya(c, 2.35), V = 3, X0 = -1.35, L = 2.2, ramp = 0, yuk = "yuksek", s = {}, KH = 1.02, r = robot({ kule: 1.1, kx: -0.02, kamera: [0.2, 0.16, 0.2] }), mil = new T.Group(), tas = new T.Group(), th = { x: 1, v: 0 }, iz = [serit(300, 0.045, "#2b2829", 0.003), serit(300, 0.045, "#2b2829", 0.003)], ek = ekran(1.5, 0.76, 0.75), ks = eksen(ek, { x: 90, y: 110, w: 850, h: 330, t: [0, 2.2], v: [0, 3.3] }), nk = [], nr = [];
    tas.add(koy(kutu(0.03, 0.2, 0.36, Q.alu("#8f8d90")), 0.035, -0.1, 0), koy(kutu(0.2, 0.012, 0.3, Q.alu("#b9b7b9")), 0.14, -0.1, 0), koy(kutu(0.2, 0.09, 0.012, Q.alu("#b9b7b9")), 0.14, -0.09, 0.145), koy(kutu(0.2, 0.09, 0.012, Q.alu("#b9b7b9")), 0.14, -0.09, -0.145), Q.bolts("cap", 0.007, [[0.052, 0.07, 0.15], [0.052, 0.07, -0.15], [0.052, -0.06, 0.15], [0.052, -0.06, -0.15]], "x"), koy(Q.motor(0.03, 0.1, { wires: 0, fins: 14, c: "#262122" }), 0.0, 0.04, 0)); Q.bake(tas); tas.add(koy(top(0.075), 0.145, -0.01, 0.072), koy(top(0.075), 0.145, -0.01, -0.072)); r.g.add(tas);
    r.g.position.x = 0.245; mil.add(r.g); g.add(hali(4.3, 1.5), mil, iz[0], iz[1], bant(X0 + 0.44, -0.7, X0 + 0.44, 0.7, 0.04), bant(X0 + 0.44 + L, -0.7, X0 + 0.44 + L, 0.7, 0.04, SARI), K.label("başlangıç", { pos: [X0 + 0.44, 0.03, 0.86] }), K.label("bitiş", { pos: [X0 + 0.44 + L, 0.03, 0.86] }), ek.g); ek.g.position.set(0.1, 0, -1.0);
    function basa(gt) { s = { t: 0, x: 0, v: 0, tek: 0, p: 0, w: 0, enP: 0, kay: 0, sure: null, git: gt, dur: 0 }; iz[0].sil(); iz[1].sil(); nk = [[0, 0]]; nr = [[0, 0]]; yer(); ciz(); }
    function yer() { mil.position.x = X0 - 0.245 + s.x; mil.rotation.z = s.p; tas.position.y = K.lerp(0.42, KH, th.x); }
    function ciz() { ek.sil(); ks.cerceve(); ks.seri(nk, SARI, 9); ks.seri(nr, KAGIT, 9); ek.yaz("komut", 90, 56, 48, SARI); ek.yaz("robotun hızı", 290, 56, 48, KAGIT); ek.yaz("zaman", 940, 474, 40, SOLUK, "right"); ek.tazele(); }
    return {
      states: { yol: { cam: [-6, 4.8, 7.6], look: [0, 1, 0] } },
      enter: function () { yuk = "yuksek"; th = { x: 1, v: 0 }; ramp = 0; basa(0); },
      set: function (id, v) { if (id === "rampa") { ramp = kis(+v, 0, 2); basa(0); } else if (id === "yuk") { yuk = v; basa(0); } else if (id === "sur") basa(+v ? 1 : 0); },
      update: function (t, dt) { var oy = th.x; git(th, yuk === "yuksek" ? 1 : 0, 1.6, 4, dt); if (oy !== th.x) yer(); if (!s.git || dt <= 0) return; if (Math.abs(th.x - (yuk === "yuksek" ? 1 : 0)) > 0.01) return; var ox = s.x, ot = s.tek, n = 0;
        adimla(dt, 1 / 480, function (h) { s.t += h; n += h; var MU = 9.8, hh = K.lerp(0.24, 0.55, th.x), bit = s.x > L + 0.05, k; if (bit && !s.dur) { s.dur = s.t; s.vb = s.v; } k = s.dur ? Math.max(0, s.vb - 4.6 * (s.t - s.dur)) : ramp < 0.02 ? V : Math.min(V, V * s.t / ramp);
          var a0 = s.v; s.tek = yakin(s.tek, k, 22 * h); var ist = (s.tek - s.v) / h, a = kis(ist, -MU, MU); if (Math.abs(ist) > MU + 0.01) a *= 0.82; s.v += a * h; s.x += s.v * h; s.kay = Math.max(s.kay, s.dur ? 0 : (s.tek - s.v) / V * 100);
          var m = a * hh - 9.81 * 0.3 * Math.cos(s.p); s.w += m / 0.5 * h; s.p += s.w * h; if (s.p < 0) { s.p = 0; s.w = s.w < -0.35 ? -s.w * 0.22 : 0; } if (s.p > 27 * DER) { s.p = 27 * DER; s.w = 0; } s.enP = Math.max(s.enP, s.p / DER); if (s.sure == null && s.x >= L) s.sure = s.t; if (s.dur && s.v < 0.01 && s.p === 0 && s.w === 0) s.git = 0;
          if (s.tek - s.v > 0.25 && !s.dur) iz.forEach(function (q, i) { q.koy(X0 - 0.245 + s.x, i ? 0.245 : -0.245); }); s.k = k; });
        nk.push([s.t, s.k]); nr.push([s.t, s.v]); r.sur(n, n ? (s.x - ox) / n + (s.tek - s.v) : 0, 0); yer(); ciz(); },
      olc: function () { return [{ k: "egim", ad: "En çok şahlanma", v: s.t > 0.8 || s.sure != null ? s.enP : "–", b: s.t > 0.8 || s.sure != null ? "°" : "", h: 0, en: 0, cok: 30 }, { k: "sure", ad: "Bitişe süre", v: s.sure == null ? "–" : s.sure, b: s.sure == null ? "" : "sn", h: 2, en: 0.8, cok: 2.2 }, { k: "kayma", ad: "Tekerlek patinajı", v: s.kay, b: "%", h: 0, en: 0, cok: 100 }]; },
      parca: { yuk: tas }
    };
  });

  /* ===== robotkol: r03l01 (hata), r06l02 (p), r06l05 (d), r06l06 (ileri), r05l03 (sinir) =====
     Kol: eylemsizlik 2,5 kg·m2, sürtünme 6 N·m·s, ağırlık torku yatayda 18 N·m, tam komutta motor torku 90 N·m (örnek değerler). */
  FRC.scene("robotkol", function (c) {
    var g = dunya(c, 3.3), I = 2.5, B = 6, G = 18, TAM = 90, ALT = -25, UST = 100, PX = -0.12, PY = 0.8, st = "hata", th = ALT, w = 0, hedef = 60, kp = 1, kd = 0, kg = 0, el = 0, acik = 0, kom = [0, 0, 0], t0 = 0, nk = [], son = [], tepe = null, asma = 0, bekle = 0, sinir = 80, hiz = 120, s = {}, sars = 0;
    var r = robot({ kule: PY + 0.06, kx: PX, pil: -0.22 }), kol = new T.Group(), kb = new T.Group(), hay = new T.Group(), olcek = new T.Group(), ek = ekran(1.2, 0.8, 0.86), ks = eksen(ek, { x: 60, y: 130, w: 890, h: 470, t: [0, 4], v: [-30, 110] });
    /* kol: iki kutu profil, uçta tutucu ve oyun parçası */
    [1, -1].forEach(function (k) { kb.add(koy(Q.tube(0.66, 0.045, 0.03, { p: 0.05, c: "#d8d2d0" }), 0.31, -0.0225, k * 0.225), koy(Q.lathe([[0, 0], [0.045, 0], [0.045, 0.012], [0.04, 0.016], [0, 0.016]], Q.alu("#8f8d90"), 30, k > 0 ? "z" : "-z"), 0, 0, k * 0.24), Q.bolts("cap", 0.005, Q.circle(6, 0.033, k * 0.256), k > 0 ? "z" : "-z")); }); kb.add(Q.rod(0.014, 0.52, Q.steel("#5a5250"), "z", 6), koy(Q.tube(0.045, 0.045, 0.42, { p: 0.05, c: "#b9b7b9" }), 0.5, -0.0225, 0), koy(disli(44, 0.085, 0.01), 0, 0, 0.19));
    var sezon = window.SEZONPARCA, tutucu;
    if (sezon && sezon.yap) kol.add(Q.bake(kb));
    else {
      [1, -1].forEach(function (k) { kb.add(koy(Q.plate(Q.hole(Q.rr(0.17, 0.12, 0.03), -0.03, 0, 0.022), 0.008, Q.alu("#8f8d90"), 0.001), 0.68, 0, k * 0.205), Q.bolts("cap", 0.005, [[0.62, 0.035, k * 0.21], [0.62, -0.035, k * 0.21]], k > 0 ? "z" : "-z")); }); [0.075, -0.075].forEach(function (y) { var m = merdane(0.4, 0.028, 7); m.position.set(0.71, y, 0); kb.add(m); }); kol.add(Q.bake(kb), koy(top(0.075), 0.79, 0, 0));
    }
    function kupKoy() {
      if (tutucu || !sezon || !sezon.yap) return;
      var kup = sezon.yap(c, "kup"), yan = new T.Shape(), x = 0.71, r = 0.028;
      kup.scale.setScalar(10 / 100); // Kolun yerel birimi metre.
      var y = new T.Box3().setFromObject(kup).max.y + r;
      // Çatallar kolun iki profiline, merdaneler küpün karşılıklı yüzlerine oturur.
      yan.moveTo(0.59, -0.02); yan.lineTo(x - 0.02, -y - 0.014);
      yan.quadraticCurveTo(x + 0.025, -y - 0.04, x + 0.023, -y + 0.012);
      yan.lineTo(0.645, 0); yan.lineTo(x + 0.023, y - 0.012);
      yan.quadraticCurveTo(x + 0.025, y + 0.04, x - 0.02, y + 0.014);
      yan.lineTo(0.59, 0.02); yan.closePath();
      tutucu = new T.Group();
      [1, -1].forEach(function (k) {
        tutucu.add(koy(Q.plate(yan, 0.01, Q.alu("#8f8d90"), 0.001), 0, 0, k * 0.205),
          Q.bolts("cap", 0.007, [[x, y, k * 0.21], [x, -y, k * 0.21]], k > 0 ? "z" : "-z"),
          Q.bolts("cap", 0.006, [[0.605, 0, k * 0.24], [0.63, 0, k * 0.24]], k > 0 ? "z" : "-z"),
          koy(merdane(0.4, r, 7), x, k * y, 0));
      });
      Q.bake(tutucu);
      tutucu.add(koy(kup, x, 0, 0));
      kol.add(tutucu);
    }
    function kupCikar() {
      if (!tutucu) return;
      kol.remove(tutucu);
      tutucu.traverse(function (o) { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
      tutucu = null;
    }
    /* açı ölçeği */
    (function () { var s2 = new T.Shape(), i, R = 0.42, cv = document.createElement("canvas"), x = cv.getContext("2d"), tx; s2.absarc(0, 0, R, -32 * DER, 112 * DER); s2.absarc(0, 0, 0.12, 112 * DER, -32 * DER, true); s2.closePath(); olcek.add(Q.plate(s2, 0.01, Q.plastic("#262223"), 0.001, 40)); cv.width = cv.height = 1024; x.translate(512, 512); x.fillStyle = x.strokeStyle = "#f5f4f4"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = '600 58px "IBM Plex Sans",sans-serif';
      for (i = -30; i <= 110; i += 5) { var a = i * DER, u = i % 30 === 0, f = 512 / 0.43; x.lineWidth = u ? 9 : 4; x.beginPath(); x.moveTo(Math.cos(a) * 0.41 * f, -Math.sin(a) * 0.41 * f); x.lineTo(Math.cos(a) * (u ? 0.375 : 0.393) * f, -Math.sin(a) * (u ? 0.375 : 0.393) * f); x.stroke(); if (u) x.fillText(i + "°", Math.cos(a) * 0.325 * f, -Math.sin(a) * 0.325 * f); } tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; tx.anisotropy = 8; var m = new T.Mesh(new T.PlaneGeometry(0.86, 0.86), new T.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, depthWrite: false })); m.position.z = 0.006; m.layers.set(1); olcek.add(m); })();
    olcek.position.set(PX, PY, 0.186); kol.position.set(PX, PY, 0); hay.position.set(PX, PY, 0.255);
    hay.add(koy(new T.Mesh(new T.BoxGeometry(0.54, 0.012, 0.006), duz(SARI)), 0.7, 0, 0), koy(new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.008, 28).rotateX(PI / 2), duz(SARI)), 0.98, 0, 0)); var hl = K.label("hedef", { pos: [1.1, 0, 0], color: SARI }); hay.add(hl, genis(0.09, 0.98, 0, 0));
    /* hata yayı */
    var N = 48, yg = new T.BufferGeometry(), yp = new Float32Array((N + 1) * 6), yi = [], i; for (i = 0; i < N; i++) yi.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); yg.setAttribute("position", new T.BufferAttribute(yp, 3)); yg.setIndex(yi); yg.boundingBox = new T.Box3(new T.Vector3(), new T.Vector3(0.1, 0.1, 0)); var yay = new T.Mesh(yg, duz("#ea3b32", { side: T.DoubleSide })); yay.frustumCulled = false; yay.position.set(PX, PY, 0.194);
    function yayla(a, b) { for (var i = 0; i <= N; i++) { var q = (a + (b - a) * i / N) * DER, x = Math.cos(q), y = Math.sin(q); yp.set([x * 0.2, y * 0.2, 0, x * 0.255, y * 0.255, 0], i * 6); } yg.attributes.position.needsUpdate = true; yay.visible = Math.abs(a - b) > 0.6; }
    /* mekanik durdurucu ve yazılım sınırı */
    var dur = new T.Group(), sn = grup(koy(new T.Mesh(new T.BoxGeometry(0.3, 0.01, 0.006), duz("#ea3b32")), 0.37, 0, 0), K.label("yazılım sınırı", { pos: [1.02, 0, 0], color: KIRMIZI })); sn.position.set(PX, PY, 0.2);
    dur.add(koy(kutu(0.05, 0.07, 0.03, Q.steel("#8f8d90")), 0, -0.035, 0), koy(kutu(0.018, 0.05, 0.03, "#2b2727"), 0.032, -0.025, 0)); var da = (UST + 11) * DER; Q.bake(dur); dur.position.set(PX + Math.cos(da) * 0.36, PY + Math.sin(da) * 0.36, 0.215); dur.rotation.z = da - PI / 2; sn.add(genis(0.08, 0.5, 0, 0.03)); var dl = K.label("durdurucu", { pos: [PX - 0.24, PY + 0.1, 0.215] });
    g.add(hali(2.0, 1.2), r.g, olcek, kol, hay, yay, dur, sn, dl, ek.g); ek.g.position.set(-1.02, 0, -0.55); r.g.position.x = 0;
    function motor(u) { u = kis(u, -100, 100); return u; }
    function basla() { th = ALT; w = 0; nk = [[0, th]]; t0 = 0; son = []; tepe = null; asma = 0; acik = 1; }
    function ciz() { var h = hedef - th; ek.sil();
      if (st === "hata") { [["Hedef", hedef, SARI], ["Ölçüm", th, KAGIT], ["Hata", h, KIRMIZI]].forEach(function (a, i) { var y = 125 + i * 208; if (i === 2) ek.hat([[60, y - 104], [940, y - 104]], "#5f5252", 5); ek.yaz(a[0], 60, y, 84, a[2]); ek.yaz((i === 2 && Math.round(a[1]) > 0 ? "+" : "") + sayi(Math.round(a[1])) + "°", 940, y, 120, a[2], "right"); }); }
      else if (st === "sinir") { var d = s.git && th >= sinir; ek.yaz("açı ≥ " + Math.round(sinir) + "° ise motoru durdur", 60, 110, 62, d ? GECE : KAGIT); if (d) { ek.alan(36, 58, 928, 104, 24, SARI); ek.yaz("açı ≥ " + Math.round(sinir) + "° ise motoru durdur", 60, 110, 62, GECE); } [["Açı", Math.round(th) + "°"], ["Motor", !s.git ? "kapalı" : d ? "dur" : "yukarı"], ["Kol hızı", Math.round(Math.abs(w)) + " °/sn"]].forEach(function (a, i) { ek.yaz(a[0], 60, 270 + i * 140, 66, SOLUK); ek.yaz(a[1], 940, 270 + i * 140, 84, KAGIT, "right"); }); }
      else { ks.cerceve(); ks.yatay(hedef, SARI, 7); ks.seri(nk, KAGIT, 9); ek.yaz("hedef", 60, 66, 54, SARI); ek.yaz("kolun açısı", 250, 66, 54, KAGIT); if (st === "ileri") { ek.yaz("ileri besleme %" + Math.round(kom[2]), 60, 634, 46, YESIL); ek.yaz("P %" + Math.round(kom[0]), 940, 634, 46, KIRMIZI, "right"); } else ek.yaz("zaman", 940, 634, 44, SOLUK, "right"); }
      ek.tazele(); }
    function yer() { kol.rotation.z = th * DER; hay.rotation.z = hedef * DER; sn.rotation.z = sinir * DER; yayla(th, hedef); if (st === "sinir") yay.visible = false; r.g.rotation.z = Math.sin(sars * 45) * sars * 0.02; }
    return {
      states: { hata: { cam: [1.2, 3.6, 9], look: [0, 1.6, 0] }, p: { cam: [1.2, 3.6, 9], look: [0, 1.6, 0] }, d: { cam: [1.2, 3.6, 9], look: [0, 1.6, 0] }, ileri: { cam: [1.2, 3.6, 9], look: [0, 1.6, 0] }, sinir: { cam: [1.2, 3.6, 9], look: [0, 1.6, 0] } },
      exit: kupCikar,
      enter: function (d) { kupKoy(); st = d; acik = 0; w = 0; th = d === "hata" ? 15 : ALT; el = 15; hedef = d === "ileri" ? 30 : 60; kp = d === "d" ? 2 : d === "ileri" ? 0.6 : 1; kd = 0; kg = 0; kom = [0, 0, 0]; nk = []; son = []; tepe = null; asma = 0; t0 = 0; sinir = 95; hiz = 120; s = { git: 0, carp: 0 }; sars = 0; hay.visible = d !== "sinir"; sn.visible = dur.visible = dl.visible = d === "sinir"; yer(); ciz(); },
      set: function (id, v) { v = +v;
        /* Karşılaştırma adımlarında her ayar aynı başlangıçtan, Başlat ile denenir. */
        if (id === "karsilastir") { s.karsilastir = v; bekle = 0; return; }
        if (s.karsilastir && (id === "hedef" || id === "kp")) {
          acik = 0; th = ALT; w = 0; tepe = null; asma = 0; nk = []; kom = [0, 0, 0];
        }
        if (id === "aci") { el = kis(v, ALT, UST); } else if (id === "hedef") { hedef = kis(v, -20, 95); son = []; tepe = null; asma = 0; nk = []; t0 = 0; }
        else if (id === "kp" || id === "kd" || id === "kg") { if (id === "kp") kp = kis(v, 0, 6); if (id === "kd") kd = kis(v, 0, 0.6); if (id === "kg") kg = kis(v, 0, 40); if (acik && st !== "ileri") bekle = 0.35; son = []; }
        else if (id === "basla") { if (v) basla(); else { acik = 0; th = ALT; w = 0; } } else if (id === "sinir") { sinir = kis(v, 30, 110); s = { git: 0, carp: 0 }; th = ALT; w = 0; } else if (id === "hiz") { hiz = kis(v, 20, 240); s = { git: 0, carp: 0 }; th = ALT; w = 0; } else if (id === "kaldir") { th = ALT; w = 0; s = { git: v ? 1 : 0, carp: 0, bitti: 0 }; } },
      update: function (t, dt) {
        if (dt <= 0) return; sars = Math.max(0, sars - dt * 1.6);
        if (st === "hata") th = K.damp(th, el, 14, dt), Math.abs(th - el) < 0.05 && (th = el);
        else if (st === "sinir") { if (s.git) adimla(dt, 1 / 480, function (h) { if (th >= sinir) { w = yakin(w, 0, 620 * h); if (!w) s.bitti = 1; } else w = yakin(w, hiz, 700 * h); th += w * h; if (th >= UST) { th = UST; if (w > 3) { s.carp = Math.max(s.carp, w); sars = kis(w / 120, 0.25, 1); w = -w * 0.25; s.bitti = 1; sinir < UST ? 0 : 0; } } if (s.carp && w < 0) w = yakin(w, 0, 200 * h); if (s.carp && s.bitti && Math.abs(w) < 1) { w = 0; s.git = sinir < UST ? s.git : 0; } }); }
        else { if (bekle > 0) { bekle -= dt; if (bekle <= 0) basla(); } if (acik) adimla(dt, 1 / 480, function (h) { var e = hedef - th, u; kom = [kp * e, -kd * w, st === "ileri" ? kg * Math.cos(th * DER) : st === "d" ? G / TAM * 100 * Math.cos(th * DER) : 0]; u = kis(kom[0] + kom[1] + kom[2], -100, 100); w += ((u / 100 * TAM - G * Math.cos(th * DER)) - B * w * DER) / I / DER * h; th += w * h; if (th < ALT) { th = ALT; w = Math.max(0, w); } if (th > UST + 5) { th = UST + 5; w = -w * 0.3; } t0 += h; if (tepe == null && (th > hedef && w <= 0 || Math.abs(e) < 1.5 && Math.abs(w) < 6)) tepe = 1; asma = Math.max(asma, th - hedef); });
          if (acik) { if (t0 <= 4) nk.push([t0, th]); son.push([t0, Math.abs(hedef - th)]); while (son.length && son[0][0] < t0 - 0.8) son.shift(); } }
        yer(); ciz(); },
      olc: function () { var e = hedef - th, k = son.length ? son.reduce(function (a, n) { return Math.max(a, n[1]); }, 0) : Math.abs(e);
        if (st === "hata") return [{ k: "hata", ad: "Hata", v: e, b: "°", h: 0, en: -100, cok: 100 }, { k: "olcum", ad: "Ölçüm", v: th, b: "°", h: 0, en: -25, cok: 100 }, { k: "hedef", ad: "Hedef", v: hedef, b: "°", h: 0, en: -20, cok: 95 }];
        if (st === "p") return [{ k: "kalan", ad: "Kalan hata", v: k, b: "°", h: 1, en: 0, cok: 40 }, { k: "komut", ad: "Motor komutu", v: acik ? kis(kom[0], -100, 100) : 0, b: "%", h: 0, en: -100, cok: 100 }];
        if (st === "d") return [{ k: "asma", ad: "Hedefi aşma", v: tepe ? asma : "–", b: tepe ? "°" : "", h: 1, en: 0, cok: 50 }, { k: "kalan", ad: "Kalan hata", v: k, b: "°", h: 1, en: 0, cok: 80 }];
        if (st === "ileri") return [{ k: "kalan", ad: "Kalan hata", v: k, b: "°", h: 1, en: 0, cok: 60 }, { k: "ff", ad: "İleri besleme payı", v: acik ? kom[2] : 0, b: "%", h: 0, en: 0, cok: 40 }, { k: "p", ad: "P payı", v: acik ? kis(kom[0], -100, 100) : 0, b: "%", h: 0, en: -40, cok: 60 }];
        var bit = s.bitti && Math.abs(w) < 1; return [{ k: "bosluk", ad: "Durdurucuya kalan", v: bit ? Math.max(0, s.carp ? 0 : UST - th) : "–", b: bit ? "°" : "", h: 0, en: 0, cok: 60 }, { k: "carpma", ad: "Çarpma hızı", v: s.carp || 0, b: "°/sn", h: 0, en: 0, cok: 240 }]; },
      get parca() { return st === "sinir" ? { kol: kol, durdurucu: dur, sinir: sn } : { kol: kol, hedef: hay, olcek: olcek }; },
      get tutamak() {
        if (s.karsilastir) return st === "d" ? [] : [{ o: hay, id: "hedef", eksen: "y", adim: 0.35, min: 0, max: 60, kat: 60, oku: function () { return hedef; } }];
        return st === "hata" ? [{ o: hay, id: "hedef", eksen: "y", adim: 0.35, min: -20, max: 95, kat: 1, oku: function () { return hedef; } }, { o: kol, id: "aci", eksen: "y", adim: 0.35, min: ALT, max: UST, kat: 1, oku: function () { return el; } }] : st === "sinir" ? [{ o: sn, id: "sinir", eksen: "y", adim: 0.3, min: 30, max: 110, kat: 1, oku: function () { return sinir; } }] : [{ o: hay, id: "hedef", eksen: "y", adim: 0.35, min: -20, max: 95, kat: 1, oku: function () { return hedef; } }]; }
    };
  });

  /* ===== asansor: r04l01 ===== Enkoder açıldığı yeri sıfır sayar; alttaki anahtar gerçek sıfırı verir. */
  FRC.scene("sifirla", function (c) {
    var g = dunya(c, 3.5), H = 1.4, y = { x: 0.45, v: 0 }, en = 0, sf = 0.45, hd = 0.45, kip = "", acik = 1, bas = 0, KAT = { 1: 0.1, 2: 0.6, 3: 1.15 }, r = robot({ tampon: 1 }), b = new T.Group(), ts = new T.Group(), d = new T.Group(), an = new T.Group(), Z = 0.2, F = 0.06;
    r.g.rotation.y = -PI / 2; g.add(hali(1.6, 1.4), r.g);
    [1, -1].forEach(function (k) { b.add(koy(Q.tube(0.045, H + 0.2, 0.045, { p: 0.05, c: "#b9b7b9" }), k * Z, 0.135, 0), koy(kosebent(0.08, 0.04), k * Z, 0.17, 0.025, 0, k > 0 ? PI : 0), koy(kosebent(0.08, 0.04), k * Z, H + 0.315, 0.025, 0, k > 0 ? PI : 0, 0)); b.add(koy(Q.tube(0.026, 0.05, 0.3, { p: 0.05, c: "#8f8d90" }), k * Z, 0.135, -0.17)); var L = 0.75, e = koy(Q.tube(0.026, L, 0.026, { p: 0.05, c: "#8f8d90" }), k * Z, 0.17, -0.3); e.rotation.x = 0.4; b.add(e); });
    b.add(koy(Q.tube(0.45, 0.045, 0.045, { p: 0.05, c: "#b9b7b9" }), 0, H + 0.29, 0), koy(Q.tube(0.45, 0.045, 0.045, { p: 0.05, c: "#b9b7b9" }), 0, 0.135, 0), koy(Q.rod(0.03, 0.03, Q.alu("#8f8d90"), "z", 28), 0, H + 0.26, 0.03), koy(Q.rod(0.03, 0.03, Q.alu("#8f8d90"), "z", 28), 0, 0.215, 0.03), koy(kutu(0.004, H + 0.045, 0.018, Q.rubber()), 0.03, 0.215, 0.03), koy(kutu(0.004, H + 0.045, 0.018, Q.rubber()), -0.03, 0.215, 0.03)); g.add(Q.bake(b));
    var mt = grup(koy(Q.motor(0.036, 0.12, { wires: 0, fins: 16, c: "#262122" }), 0, 0.215, -0.07), koy(kutu(0.09, 0.09, 0.05, Q.alu("#77757a")), 0, 0.17, -0.02)), enk = grup(koy(Q.lathe([[0, 0], [0.024, 0], [0.024, 0.024], [0.02, 0.03], [0, 0.03]], Q.plastic("#1d1919"), 24, "z"), 0, 0.215, 0.05), koy(Q.rod(0.012, 0.003, Q.plastic(SARI), "z", 20), 0, 0.215, 0.081)); g.add(mt, enk);
    /* taşıyıcı */
    ts.add(koy(kutu(0.36, 0.16, 0.012, Q.alu("#d8d2d0")), 0, 0, 0.045), koy(kutu(0.24, 0.012, 0.18, Q.alu("#b9b7b9")), 0, 0, 0.14), koy(kutu(0.012, 0.09, 0.18, Q.alu("#b9b7b9")), 0.114, 0.01, 0.14), koy(kutu(0.012, 0.09, 0.18, Q.alu("#b9b7b9")), -0.114, 0.01, 0.14), Q.bolts("cap", 0.007, [[0.15, 0.13, 0.051], [-0.15, 0.13, 0.051], [0.15, 0.03, 0.051], [-0.15, 0.03, 0.051]], "z")); [1, -1].forEach(function (k) { [0.03, 0.13].forEach(function (yy) { ts.add(koy(Q.rod(0.014, 0.016, Q.steel(), "x", 18), k * (Z - 0.034), yy, 0)); }); }); ts.add(koy(kutu(0.05, 0.012, 0.02, SARI), 0.205, 0, 0.055)); Q.bake(ts); ts.add(koy(top(0.075), 0, 0.09, 0.15)); g.add(ts);
    /* cetvel */
    (function () { var cv = document.createElement("canvas"), x = cv.getContext("2d"), i; cv.width = 128; cv.height = 1800; x.fillStyle = "#f5f4f4"; x.fillRect(0, 0, 128, 1800); x.fillStyle = "#12110f"; x.font = '600 50px "IBM Plex Sans",sans-serif'; x.textAlign = "right"; x.textBaseline = "middle"; for (i = 0; i <= 140; i += 2) { var yy = 1800 - (i + 5) * 12; x.fillRect(0, yy - 2, i % 10 ? 18 : 36, 4); if (i % 20 === 0) x.fillText(i, 122, yy); } var t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 8; var m = new T.Mesh(new T.PlaneGeometry(0.1067, 1.5), E.mat("#ffffff", { map: t })), k = Q.plate(Q.rr(0.115, 1.51, 0.008), 0.008, Q.alu("#8f8d90"), 0.001); m.position.z = 0.005; var gr = grup(k, m); gr.position.set(Z + 0.095, 0.27 + 0.7, 0.03); g.add(gr); })();
    [1, 2, 3].forEach(function (k) { var l = grup(koy(kutu(0.075, 0.012, 0.03, "#b3302a"), 0, -0.006, 0), K.label(k + ". kat", { pos: [-0.12, 0, 0] })); l.position.set(-Z - 0.055, 0.27 + KAT[k], 0.03); g.add(l); });
    /* sınır anahtarı */
    an.add(koy(kutu(0.055, 0.04, 0.03, "#2b2727"), 0, 0, 0), Q.bolts("cap", 0.005, [[-0.017, 0.02, 0.015], [0.017, 0.02, 0.015]], "z")); var dil = grup(koy(kutu(0.06, 0.004, 0.018, Q.steel()), 0.022, 0, 0), koy(Q.rod(0.007, 0.014, Q.plastic("#e6e2e2"), "z", 16), 0.05, 0.006, 0)), isik = new T.Mesh(new T.SphereGeometry(0.008, 14, 10), duz("#4d4141")); dil.position.set(-0.022, 0.042, 0); isik.position.set(-0.018, 0.032, 0.016); an.add(dil, isik); an.position.set(-0.12, 0.2, 0.055); g.add(an);
    var lE = K.label("", { pos: [0.02, 0.215, 0.16] }), lG = K.label("", { pos: [0.33, 0, 0.12] }); g.add(lE); ts.add(lG); lG.visible = false;
    function yer() { ts.position.y = 0.27 + y.x; var b2 = y.x < 0.012; dil.rotation.z = b2 ? -0.05 : 0.32; isik.material.color.copy(K.col(b2 ? "#57d36b" : "#4d4141")); lE.setText(acik ? "enkoder " + sayi(Math.round(en * 100)) + " cm" : "robot kapalı"); }
    return {
      states: { kule: { cam: [2.4, 4.2, 9], look: [0, 2.6, 0] } },
      enter: function () { y = { x: 0.45, v: 0 }; sf = 0.45; en = 0; acik = 1; kip = ""; yer(); },
      set: function (id, v) { v = +v; if (id === "konum") { y.x = kis(v / 100, 0, H); y.v = 0; acik = 0; kip = ""; yer(); } else if (id === "ac") { if (v) { acik = 1; sf = y.x; en = 0; } else { acik = 0; kip = ""; y.v = 0; } yer(); } else if (id === "kat" && KAT[v]) { if (!acik) { acik = 1; sf = y.x; } kip = "kat"; hd = KAT[v]; } else if (id === "sifirla" && v) { if (!acik) { acik = 1; sf = y.x; } kip = "in"; } },
      update: function (t, dt) { if (!kip || dt <= 0) return; adimla(dt, 1 / 240, function (h) {
          if (kip === "in") { y.v = yakin(y.v, y.x < 0.12 ? -0.12 : -0.42, 1.5 * h); y.x += y.v * h; if (y.x <= 0.002) { y.x = 0; y.v = 0; sf = 0; kip = ""; } }
          else if (kip === "kat") { git(y, kis(hd + sf, -0.05, H + 0.2), 1.3, 3, h); if (y.x >= H) { y.x = H; y.v = 0; kip = ""; } if (y.x <= 0) { y.x = 0; y.v = 0; kip = ""; } } }); en = y.x - sf; yer(); if (!acik) en = 0; },
      olc: function () { return [{ k: "enkoder", ad: "Enkoder", v: acik ? en * 100 : "kapalı", b: acik ? "cm" : "", h: 0, en: -140, cok: 140 }, { k: "gercek", ad: "Cetvel (gerçek)", v: y.x * 100, b: "cm", h: 0, en: 0, cok: 140 }, { k: "fark", ad: "Fark", v: acik ? Math.abs(sf) * 100 : "–", b: acik ? "cm" : "", h: 0, en: 0, cok: 140 }]; },
      parca: { anahtar: an, enkoder: enk, motor: mt, tasiyici: ts },
      get tutamak() { return [{ o: ts, id: "konum", eksen: "y", adim: 0.35, min: 0, max: 140, kat: 1, oku: function () { return y.x * 100; } }]; }
    };
  });

  /* ===== kompresor: r03l02 ===== Basınç düşünce motor açılır, dolunca kapanır. İki eşiğin arası açılıp kapanma sayısını belirler. */
  FRC.scene("kompresor", function (c) {
    var g = dunya(c, 5.6), UST = 115, bant = 0, p = 108, ac = 0, git1 = 0, faz = 0, say = 0, sallan = 0, b = new T.Group(), komp = new T.Group(), gos = new T.Group(), sal = new T.Group(), tank = new T.Group(), igne = new T.Group(), rot = new T.Group(), i, cv = document.createElement("canvas"), x = cv.getContext("2d"), tx, lamba = new T.Mesh(new T.SphereGeometry(0.014, 18, 12), duz("#4d4141")), et = K.label("motor kapalı", { pos: [-0.4, 0.36, 0.1] });
    b.add(koy(kutu(1.36, 0.024, 0.66, Q.alu("#77757a")), 0, 0, 0)); [[-0.63, 0.28], [0.63, 0.28], [-0.63, -0.28], [0.63, -0.28]].forEach(function (q) { b.add(Q.bolts("cap", 0.012, [[q[0], 0.024, q[1]]], "y")); });
    /* kompresör: motor gövdesi, krank kutusu, silindir kafası */
    var mb = new T.Group(); mb.add(koy(Q.lathe([[0, -0.11], [0.05, -0.11], [0.057, -0.1], [0.057, 0.09], [0, 0.09]], Q.plastic("#262122"), 36, "x"), -0.09, 0.1, 0), koy(kutu(0.1, 0.13, 0.12, Q.alu("#8f8d90")), 0.06, 0.03, 0)); for (i = 0; i < 6; i++) mb.add(koy(kutu(0.1, 0.006, 0.1, Q.alu("#b9b7b9")), 0.06, 0.17 + i * 0.014, 0)); mb.add(koy(kutu(0.085, 0.022, 0.085, Q.alu("#8f8d90")), 0.06, 0.255, 0), Q.bolts("cap", 0.007, [[0.025, 0.277, 0.034], [0.095, 0.277, 0.034], [0.025, 0.277, -0.034], [0.095, 0.277, -0.034]], "y"), koy(kutu(0.26, 0.02, 0.13, Q.rubber()), -0.03, 0.024, 0)); [-0.16, -0.04].forEach(function (z) { mb.add(koy(Q.rod(0.0595, 0.012, Q.steel(), "x", 36), z, 0.1, 0)); });
    rot.add(koy(Q.rod(0.034, 0.012, Q.alu("#d8d2d0"), "x", 28), 0, 0, 0), koy(kutu(0.014, 0.022, 0.012, SARI), 0.003, 0.008, 0)); rot.position.set(-0.208, 0.1, 0); for (i = 0; i < 5; i++) rot.add(koy(Q.rod(0.005, 0.014, Q.black(), "x", 10), 0, Math.cos(i * 1.257) * 0.022, Math.sin(i * 1.257) * 0.022)); komp.add(Q.bake(mb), rot); komp.position.set(-0.4, 0, 0.08);
    /* hava tankları */
    [-0.1, 0.09].forEach(function (z) { tank.add(koy(Q.lathe([[0, -0.2], [0.03, -0.197], [0.066, -0.17], [0.07, -0.15], [0.07, 0.15], [0.066, 0.17], [0.03, 0.197], [0, 0.2]], Q.alu("#d8d2d0"), 40, "x"), 0, 0.105, z), koy(Q.rod(0.014, 0.05, Q.steel("#b8791f"), "x", 6), -0.21, 0.105, z)); [-0.11, 0.11].forEach(function (u) { tank.add(koy(kutu(0.02, 0.05, 0.13, "#2b2727"), u, 0.024, z), koy(Q.rod(0.072, 0.012, Q.plastic("#2b2727"), "x", 40), u, 0.105, z)); }); }); Q.bake(tank); tank.position.set(0.13, 0, -0.14);
    /* gösterge */
    cv.width = cv.height = 640; tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; tx.anisotropy = 8; function aci(v) { return (225 - v / 140 * 270) * DER; }
    function kadran() { x.fillStyle = "#f5f4f4"; x.beginPath(); x.arc(320, 320, 320, 0, 7); x.fill(); x.lineWidth = 34; x.strokeStyle = SARI; x.beginPath(); x.arc(320, 320, 262, -aci(UST - bant), -aci(UST) + 0.02); x.stroke(); x.strokeStyle = x.fillStyle = GECE; x.textAlign = "center"; x.textBaseline = "middle"; x.font = '600 50px "IBM Plex Sans",sans-serif'; for (var v = 0; v <= 140; v += 5) { var a = aci(v), u = v % 20 === 0; x.lineWidth = u ? 8 : 4; x.beginPath(); x.moveTo(320 + Math.cos(a) * 290, 320 - Math.sin(a) * 290); x.lineTo(320 + Math.cos(a) * (u ? 246 : 266), 320 - Math.sin(a) * (u ? 246 : 266)); x.stroke(); if (u) x.fillText(v, 320 + Math.cos(a) * 200, 320 - Math.sin(a) * 200); } x.font = '600 44px "IBM Plex Sans",sans-serif'; x.fillText("psi", 320, 470); tx.needsUpdate = true; }
    var yz = new T.Mesh(new T.CircleGeometry(0.135, 48), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); yz.position.z = 0.026; igne.add(koy(new T.Mesh(new T.BoxGeometry(0.115, 0.007, 0.004), duz("#c8362f")), 0.043, 0, 0), koy(Q.rod(0.013, 0.01, Q.plastic("#1d1919"), "z", 20), 0, 0, 0)); igne.position.z = 0.032; gos.add(koy(Q.lathe([[0, -0.03], [0.14, -0.03], [0.15, -0.02], [0.15, 0.028], [0.143, 0.034], [0.137, 0.028], [0.137, 0.02], [0, 0.02]], Q.steel("#8f8d90"), 56, "z"), 0, 0, 0), yz, igne, koy(Q.rod(0.016, 0.17, Q.steel("#b8791f"), "y", 6), 0, -0.2, 0)); gos.position.set(0.44, 0.3, 0.14); b.add(koy(kutu(0.09, 0.05, 0.09, Q.steel("#b8791f")), 0.44, 0.024, 0.14));
    sal.add(koy(kutu(0.13, 0.05, 0.09, "#2b2727"), 0, 0, 0), koy(Q.rod(0.022, 0.05, Q.steel("#b8791f"), "y", 6), -0.03, 0.07, 0), koy(kutu(0.05, 0.004, 0.05, "#e6e2e2"), 0.03, 0.05, 0)); Q.bake(sal); lamba.position.set(0.03, 0.062, 0); sal.add(lamba); sal.position.set(0.04, 0.024, 0.2);
    /* hortum ve kablo */
    b.add(Q.cable([[-0.34, 0.29, 0.08], [-0.27, 0.36, 0.02], [-0.16, 0.24, -0.14], [-0.09, 0.105, -0.24]], 0.009, "#2f62a3"), Q.cable([[-0.09, 0.105, -0.05], [-0.13, 0.1, 0.03], [-0.06, 0.13, 0.15], [0.01, 0.12, 0.2]], 0.009, "#2f62a3"), Q.cable([[0.01, 0.12, 0.2], [0.12, 0.13, 0.24], [0.3, 0.06, 0.2], [0.42, 0.05, 0.16]], 0.009, "#2f62a3"), Q.harness([[-0.02, 0.045, 0.24], [-0.14, 0.035, 0.27], [-0.3, 0.04, 0.24], [-0.42, 0.06, 0.15]], 0.006, ["#c8362f", "#171212"]));
    g.add(Q.bake(b), komp, tank, gos, sal, et);
    function sik() { return 60 / ((bant + 0.48) * (1 / 6 + 1 / 4)); }
    return {
      states: { tezgah: { cam: [1.2, 4, 8], look: [0, 0.9, 0] } },
      enter: function () { bant = 0; p = 108; ac = 0; git1 = 0; say = 0; kadran(); this.update(0, 0); },
      set: function (id, v) { v = +v; if (id === "bant") { bant = kis(v, 0, 30); say = 0; kadran(); } else if (id === "calis") { git1 = v; if (!v) { ac = 0; p = 108; } } },
      update: function (t, dt) { if (git1) adimla(dt, 1 / 120, function (h) { p += (ac ? 6 : -4) * h; if (!ac && p <= UST - bant - 0.24) { ac = 1; say++; } else if (ac && p >= UST + 0.24) ac = 0; }); faz = K.damp(faz, ac ? 26 : 0, 9, dt); rot.rotation.x += faz * dt; sallan += dt; komp.position.y = faz > 3 ? Math.abs(Math.sin(sallan * 55)) * 0.0025 : 0; igne.rotation.z = aci(p); lamba.material.color.copy(K.col(ac ? "#57d36b" : "#4d4141")); et.setText(ac ? "motor açık" : "motor kapalı"); },
      olc: function () { return [{ k: "sik", ad: "Dakikada açılma", v: git1 ? sik() : "–", b: git1 ? "kez" : "", h: 0, en: 0, cok: 300 }, { k: "enaz", ad: "En düşük basınç", v: UST - bant, b: "psi", h: 0, en: 85, cok: 115 }, { k: "basinc", ad: "Şimdiki basınç", v: p, b: "psi", h: 0, en: 80, cok: 120 }]; },
      parca: { kompresor: komp, tank: tank, gosterge: gos, salter: sal }
    };
  });

  /* ===== taret: r04l03 ===== Taret, kameranın gürültülü açı ölçümüyle hedefi izler. Ortalama titremeyi azaltır, gecikmeyi artırır. */
  FRC.scene("taret", function (c) {
    var g = dunya(c, 2.7), SG = 3, N = 1, hareket = 0, tp = 0, tv = 0, faz = 0, ta = 0, tw = 0, acik = 0, tk = 0, k = 0, buf = [], ham = [], suz = [], gz = [], z = 0, orta = 0;
    var r = robot({ kamera: [0.27, 0.18, 0.1] }), tr = new T.Group(), tb = new T.Group(), a = atici(), ek = ekran(1.35, 0.74, 0.86), ks = eksen(ek, { x: 60, y: 110, w: 890, h: 400, t: [0, 3], v: [-28, 28] }), hd = new T.Group(), isin = new T.Mesh(new T.CylinderGeometry(0.005, 0.005, 1, 8).rotateZ(PI / 2).translate(0.5, 0, 0), duz("#ea3b32")), leke = new T.Mesh(new T.CircleGeometry(0.035, 24).rotateY(-PI / 2), duz("#ea3b32", { side: T.DoubleSide })), D = 1.75, X = -0.75, ray = new T.Group();
    a.g.children[2].visible = false; a.g.position.set(0, 0.03, 0); a.g.rotation.y = PI; tb.add(koy(disli(72, 0.19, 0.014, "#8f8d90"), 0, 0, 0, PI / 2), koy(Q.lathe([[0.1, 0], [0.17, 0], [0.17, 0.012], [0.1, 0.012]], Q.plastic("#2b2727"), 40), 0, 0.006, 0)); tr.add(Q.bake(tb), a.g); tr.position.set(0, 0.29, 0); r.g.add(tr); var ayk = new T.Group(); [[0.13, 0.13], [0.13, -0.13], [-0.13, 0.13], [-0.13, -0.13]].forEach(function (q) { ayk.add(koy(Q.tube(0.026, 0.14, 0.026, { p: 0.05, c: "#b9b7b9" }), q[0], 0.135, q[1])); }); ayk.add(koy(kutu(0.32, 0.008, 0.32, Q.alu("#77757a")), 0, 0.275, 0)); r.g.add(Q.bake(ayk)); r.g.position.x = X;
    ray.add(koy(Q.tube(0.05, 0.05, 1.7, { p: 0.1, c: "#8f8d90" }), 0, 0.2, 0)); [0.7, -0.7].forEach(function (q) { ray.add(koy(Q.tube(0.05, 0.2, 0.05, { p: 0.06, c: "#8f8d90" }), 0, 0, q), koy(Q.tube(0.4, 0.04, 0.05, { p: 0.06, c: "#8f8d90" }), 0, 0, q)); }); Q.bake(ray); ray.position.x = X + D + 0.05;
    var hy = grup(etiket(0.24), koy(Q.tube(0.04, 0.3, 0.04, { p: 0.06, c: "#b9b7b9" }), 0, -0.45, -0.03), koy(kutu(0.1, 0.07, 0.08, "#2b2727"), 0, -0.46, -0.02)); hy.rotation.y = -PI / 2; hy.position.set(0, 0.68, 0); hd.add(hy); hd.position.x = X + D; g.add(hali(2.6, 1.8), r.g, ray, hd, isin, leke, ek.g); ek.g.position.set(-0.1, 0, -1.15);
    function gur() { k++; var u = Q.rnd(k + 0.11) + 1e-6, v = Q.rnd(k * 1.7 + 0.37); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * PI * v); }
    function yer() { var z2 = -Math.tan(tp * DER) * D, h; hd.position.z = z2; tr.rotation.y = ta * DER; h = Math.tan(ta * DER) * D; isin.position.set(X, 0.68, 0); isin.rotation.y = ta * DER; isin.scale.x = Math.hypot(D - 0.04, h); leke.position.set(X + D - 0.03, 0.68, -h); }
    function ciz() { ek.sil(); ks.t = z > 3 ? [z - 3, z] : [0, 3]; ks.cerceve(); ks.seri(gz, SARI, 8); ks.seri(ham, "#6f6262", 4); ks.seri(suz, KAGIT, 8); ek.yaz("hedef", 60, 56, 48, SARI); ek.yaz("ölçüm", 230, 56, 48, "#a39393"); ek.yaz("taretin açısı", 400, 56, 48, KAGIT); ek.tazele(); }
    function titreme() { return 2 * SG / Math.sqrt(N); } function gecik() { return (N - 1) / 2 * 20; }
    return {
      states: { atis: { cam: [-4.6, 4.8, 7.4], look: [0, 1, 0] } },
      enter: function () { N = 1; hareket = 0; tp = tv = faz = ta = tw = acik = tk = z = orta = 0; buf = []; ham = []; suz = []; gz = []; k = 0; yer(); ciz(); },
      set: function (id, v) { v = +v; if (id === "ornek") { N = Math.round(kis(v, 1, 40)); } else if (id === "calis") { acik = v; } else if (id === "hareket") hareket = v ? 1 : 0; },
      update: function (t, dt) { if (dt <= 0 || !acik) return; adimla(dt, 1 / 200, function (h) { z += h; faz += (hareket ? 1 : 0) * h; var ht = hareket ? 18 * Math.asin(Math.sin(faz * 15 / 18)) : 0, hv = (ht - tp) / h; tv = yakin(tv, kis(hv * 0.2, -15, 15), 60 * h); tp += tv * h; tk += h; if (tk >= 0.02) { tk -= 0.02; var o = tp + gur() * SG; buf.push(o); while (buf.length > N) buf.shift(); orta = buf.reduce(function (x, y) { return x + y; }, 0) / buf.length; ham.push([z, o]); suz.push([z, ta]); gz.push([z, tp]); [ham, suz, gz].forEach(function (l) { while (l.length && l[0][0] < z - 3) l.shift(); }); }
          var f = kis((orta - ta) * 30, -320, 320); tw = yakin(tw, f, 9000 * h); ta += tw * h; }); yer(); ciz(); },
      olc: function () { var l = [{ k: "titreme", ad: "Titreme", v: titreme(), b: "°", h: 1, en: 0, cok: 6 }, { k: "gecikme", ad: "Gecikme", v: gecik(), b: "ms", h: 0, en: 0, cok: 400 }]; l.push({ k: "iska", ad: "En kötü ıska", v: titreme() + (hareket ? 15 * gecik() / 1000 : 0), b: "°", h: 1, en: 0, cok: 8 }); return l; },
      parca: { taret: tr, hedef: hd }
    };
  });

  /* ===== toplu: r02l03 (durum), r07l03 (bekle) ===== Yandan açık mekanizma: toplayıcı, ışın sensörü, volan. */
  FRC.scene("toplu", function (c) {
    var g = dunya(c, 3.6), st = "durum", D = "BOŞTA", top1 = top(0.075), u = 0, uv = 0, cark = 0, at = 0, redd = 0, red = "", bek = 0, zaman = 0, bozuk = 0, son = "–", kos = 0, atilan = 0, dT = 0, ucus = 0, merT = 0, gor = 0;
    var r = robot({ alma: 1 }), b = new T.Group(), ek = ekran(1.75, 0.72, 0.98), isn = new T.Mesh(new T.CylinderGeometry(0.004, 0.004, 0.36, 8).rotateX(PI / 2), duz("#ea3b32")), foto = new T.Group(), lam = new T.Mesh(new T.SphereGeometry(0.011, 14, 10), duz("#4d4141")), v = merdane(0.24, 0.06, 5), mr = [], yol = new T.CatmullRomCurve3([[0.62, 0.075, 0], [0.5, 0.13, 0], [0.36, 0.25, 0], [0.18, 0.315, 0], [0.02, 0.33, 0], [-0.12, 0.35, 0], [-0.2, 0.44, 0], [-0.16, 0.58, 0], [0.0, 0.72, 0]].map(function (p) { return new T.Vector3(p[0], p[1], p[2]); }));
    [1, -1].forEach(function (k) { b.add(koy(Q.tube(0.5, 0.026, 0.026, { p: 0.05, c: "#8f8d90" }), 0.03, 0.225, k * 0.125)); [0.24, -0.2].forEach(function (x) { b.add(koy(Q.tube(0.026, 0.1, 0.026, { p: 0.05, c: "#b9b7b9" }), x, 0.135, k * 0.125)); }); });
    var s = new T.Shape(); s.moveTo(-0.3, 0); s.lineTo(0.02, 0); s.lineTo(0.04, 0.16); s.quadraticCurveTo(0, 0.34, -0.16, 0.36); s.quadraticCurveTo(-0.3, 0.34, -0.32, 0.18); s.closePath(); Q.hole(s, -0.075, 0.23, 0.02); Q.hole(s, -0.22, 0.1, 0.035); b.add(koy(Q.plate(s, 0.008, Q.alu("#b9b7b9"), 0.001), 0, 0.23, -0.14)); [0, 0.1, 0.2].forEach(function (x) { var m = merdane(0.24, 0.024, 5); m.position.set(0.22 - x * 1.05, 0.232, 0); mr.push(m); r.g.add(m); });
    var kp = new T.CylinderGeometry(0.21, 0.21, 0.25, 26, 1, true, PI * 1.12, PI * 0.72), pm = Q.alu("#8f8d90").clone(); pm.side = T.DoubleSide; kp.rotateX(PI / 2); b.add(koy(E.mesh(kp, pm), -0.075, 0.47, 0), koy(Q.motor(0.032, 0.1, { wires: 0, fins: 14, c: "#262122" }), -0.075, 0.46, -0.2)); r.g.add(Q.bake(b)); v.position.set(-0.075, 0.46, 0); r.g.add(v);
    [1, -1].forEach(function (k) { foto.add(koy(kutu(0.035, 0.05, 0.026, "#1d1919"), 0, 0, k * 0.165), koy(Q.rod(0.009, 0.004, Q.plastic("#ea3b32"), "z", 14), 0, 0.028, k * 0.15), koy(kutu(0.02, 0.09, 0.012, Q.alu("#8f8d90")), 0, -0.08, k * 0.17)); }); isn.position.y = 0.028; lam.position.set(0, 0.058, 0.165); foto.add(isn, lam); foto.position.set(0.02, 0.33, 0); r.g.add(foto, top1); g.add(hali(1.9, 1.3), r.g, ek.g); ek.g.position.set(0.05, 0, -0.75);
    var halka = null, alindi = "top alındı", parca = { toplayici: r.alma.g, isin: foto, volan: v, top: top1 };
    function halkaBirak() {
      if (!halka) return;
      r.g.remove(halka);
      halka.traverse(function (m) { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } });
      halka = null; parca.top = top1;
    }
    function duzenle() {
      var kullan = st === "bekle" && window.SEZONPARCA && window.SEZONPARCA.yap;
      if (!kullan) halkaBirak();
      else if (!halka) {
        halka = window.SEZONPARCA.yap(c, "halka");
        halka.scale.setScalar(0.1); /* kitaplık desimetre, bu sahne metre */
        r.g.add(halka); parca.top = halka;
      }
      alindi = halka ? "halka alındı" : "top alındı";
      // Halka dar top kanalına girmez. Ön merdanelerin altında, halıda yatık kalır.
      r.alma.m[0].position.y = halka ? 0.0832 - 0.24 : -0.12;
      r.alma.m[1].position.y = halka ? 0.0832 - 0.24 : -0.1;
      // Işın çiftini ön yanaklara as. Merkez ışını halkanın kesit yüksekliğinde.
      foto.position.set(halka ? 0.4148 : 0.02, halka ? 0.0538 : 0.33, 0);
      foto.rotation.z = halka ? PI : 0;
      foto.scale.z = halka ? 1.35 : 1;
      lam.position.y = halka ? -0.036 : 0.058;
    }
    var AD = ["BOŞTA", "TOPLUYOR", "HAZIR", "HIZLANIYOR"], NE = { "BOŞTA": "motorlar dursun", "TOPLUYOR": "merdaneler dönsün", "HAZIR": "topu tut", "HIZLANIYOR": "volan dönsün, hızda at" };
    function gec(y) { D = y; dT = 0; red = ""; }
    function ciz() { ek.sil(); if (st === "durum") { AD.forEach(function (a, i) { var x = 30 + (i % 2) * 478, y = 26 + Math.floor(i / 2) * 142, ac = D === a; ek.alan(x, y, 462, 122, 26, ac ? SARI : "#2b2525"); ek.yaz(a, x + 231, y + 63, 58, ac ? GECE : SOLUK, "center"); }); ek.yaz(red && redd > 0 ? red : NE[D], 500, 358, 50, red && redd > 0 ? KIRMIZI : KAGIT, "center"); }
      else { ek.yaz(halka ? "Köpük halka gelene kadar bekle" : "Top gelene kadar bekle", 50, 70, halka ? 48 : 56, KAGIT); ek.yaz(zaman ? "ya da " + sayi(zaman, 1) + " s dolunca vazgeç" : "süre sınırı yok", 50, 150, 56, zaman ? SARI : SOLUK); ek.alan(50, 214, 900, 40, 20, "#2b2525"); if (bek > 0) ek.alan(50, 214, 900 * kis(bek / 8, 0.045, 1), 40, 20, son === "vazgeçti" ? KIRMIZI : son === alindi ? YESIL : SARI); if (zaman) ek.alan(50 + 900 * zaman / 8 - 4, 200, 8, 68, 3, KAGIT); ek.yaz(son === "–" ? "başlamadı" : son, 50, 340, 74, son === "vazgeçti" ? KIRMIZI : son === alindi ? YESIL : KAGIT); ek.yaz(sayi(bek, 1) + " sn", 950, 340, 74, KAGIT, "right"); } ek.tazele(); }
    function yer() {
      top1.visible = !halka && ucus < 0.62;
      if (halka) {
        // u = 0,42 anında ön kenar x = 0,4148 m. u = 0,5 sonunda ışın hâlâ köpükte.
        halka.position.set(0.7228 - 0.31 * u, 0.0258, 0);
        isn.visible = u <= 0.42;
      } else {
        if (u <= 1) top1.position.copy(yol.getPoint(kis(u, 0, 1)));
        isn.visible = !(u > 0.4 && u < 0.6 && !ucus);
      }
      lam.material.color.copy(K.col(gor ? "#57d36b" : "#4d4141"));
    }
    function bas() { D = "BOŞTA"; u = 0; uv = 0; cark = 0; atilan = 0; red = ""; redd = 0; bek = 0; kos = 0; son = "–"; dT = 0; ucus = 0; gor = 0; }
    return {
      states: { durum: { cam: [1.6, 3.8, 8.6], look: [0, 1.2, 0] }, bekle: { cam: [1.6, 3.8, 8.6], look: [0, 1.2, 0] } },
      exit: halkaBirak,
      enter: function (d) { st = d; duzenle(); bozuk = 0; zaman = 0; bas(); yer(); ciz(); },
      set: function (id, x) {
        if (id === "olay") { var ok = 0; if (x === "al" && D === "BOŞTA") { gec("TOPLUYOR"); ok = 1; if (ucus) { u = 0; ucus = 0; } } else if (x === "at" && D === "HAZIR") { gec("HIZLANIYOR"); ok = 1; } else if (x === "iptal" && D !== "BOŞTA") { if (u < 0.4) { gec("BOŞTA"); } else gec("HAZIR"); ok = 1; } if (!ok && x !== "0") { red = "bu durumda geçersiz"; redd = 1.4; } }
        else if (id === "zaman") { zaman = kis(+x, 0, 8); bas(); } else if (id === "isin") { bozuk = x === "bozuk" ? 1 : 0; bas(); } else if (id === "basla") { bas(); if (+x) { kos = 1; son = "bekliyor"; D = "TOPLUYOR"; } } yer(); ciz(); },
      update: function (t, dt) { if (dt <= 0) return; redd = Math.max(0, redd - dt); dT += dt; var al = D === "TOPLUYOR", hiz = 0;
        if (al) { hiz = u < 0.5 ? 0.34 : 0; uv = yakin(uv, hiz, 1.4 * dt); u = Math.min(0.5, u + uv * dt); gor = u > 0.42 && !bozuk ? 1 : 0; if (gor && u >= 0.497 && st === "durum") gec("HAZIR"); } else uv = 0;
        merT = K.damp(merT, al ? 16 : 0, 8, dt); r.alma.don(-merT * dt); mr.forEach(function (m) { m.rotation.z += merT * dt; });
        if (st === "bekle" && kos && son === "bekliyor") { bek = Math.min(8, bek + dt); if (gor && u >= 0.497) { son = alindi; D = "BOŞTA"; } else if (zaman && bek >= zaman) { son = "vazgeçti"; D = "BOŞTA"; } }
        cark = K.damp(cark, D === "HIZLANIYOR" ? 3150 : 0, D === "HIZLANIYOR" ? 2.2 : 1.1, dt); if (cark < 5) cark = 0; v.rotation.z += cark / 60 * 2 * PI * dt * 0.25;
        if (D === "HIZLANIYOR" && (cark > 3000 || ucus)) { if (u < 1) { u = Math.min(1, u + dt * (u < 0.62 ? 0.8 : 2.6)); gor = u < 0.6 ? gor : 0; } else { ucus += dt; var q = ucus; top1.position.set(0 + 3.2 * q, 0.72 + 3 * q - 4.9 * q * q, 0); if (ucus > 0.62) { atilan++; gec("BOŞTA"); } } }
        yer(); ciz(); },
      olc: function () { return st === "durum" ? [{ k: "durum", ad: "Durum", v: D }, { k: "cark", ad: "Volan", v: Math.round(cark / 50) * 50, b: "dev/dk", h: 0, en: 0, cok: 3200 }, { k: "atilan", ad: "Atılan top", v: atilan, b: "", h: 0, en: 0, cok: 5 }] : [{ k: "sonuc", ad: "Sonuç", v: son }, { k: "bekleme", ad: "Bekleme", v: bek, b: "sn", h: 1, en: 0, cok: 8 }]; },
      parca: parca
    };
  });

  /* ===== komutlar: r07l05 ===== Aynı iş sırayla ya da aynı anda; iki komut aynı parçayı isterse yalnız sonuncusu çalışır. */
  FRC.scene("komutlar", function (c) {
    var g = dunya(c, 2.4), X0 = -1.55, P = [0.55, 1.15, 1.75, 2.35], SON = 2.75, duzen = "sirali", s = {}, r = robot({ alma: 1, atici: 1 }), T1 = P.map(function () { return top(0.075); }), ek = ekran(1.8, 0.74, 0.72), m = { x: 0, v: 0 }, mer = 0;
    g.add(hali(3.9, 1.5), r.g, ek.g, bant(-1.8, -0.62, 1.8, -0.62, 0.03), bant(-1.8, 0.62, 1.8, 0.62, 0.03)); T1.forEach(function (t) { g.add(t); }); ek.g.position.set(0.15, 0, -1.05);
    function basa(k) { s = { git: k, t: 0, al: 0, i: 0, sure: 0, say: 0, L: [[], [], []], alT: 0 }; m = { x: 0, v: 0 }; T1.forEach(function (t, i) { t.visible = true; t.position.set(X0 + 0.62 + P[i], 0.075, 0); t.userData.a = 0; }); yer(); ciz(); }
    function yer() { r.g.position.x = X0 + m.x; }
    function kay(i, ad, renk) { var l = s.L[i], n = l[l.length - 1]; if (n && n.ad === ad && s.t - n.b < 0.06) n.b = s.t; else l.push({ a: s.t, b: s.t, ad: ad, r: renk }); }
    function ciz() { ek.sil(); var S = 9; [["Şasi", 0], ["Toplayıcı", 1]].forEach(function (a) { var y = 60 + a[1] * 130; ek.yaz(a[0], 36, y + 42, 50, SOLUK); ek.alan(290, y, 680, 84, 14, "#2b2525"); s.L[a[1]].forEach(function (n) { var x = 290 + n.a / S * 680, w = Math.max(6, (n.b - n.a) / S * 680); ek.alan(x, y, w, 84, 10, n.r); if (w > 130) ek.yaz(n.ad, x + w / 2, y + 44, 40, GECE, "center"); }); }); ek.yaz(sayi(s.sure, 1) + " sn", 970, 358, 60, KAGIT, "right"); ek.yaz(s.not || (duzen === "sirali" ? "biri bitince öbürü" : duzen === "paralel" ? "ikisi aynı anda" : "ikisi de toplayıcıyı istiyor"), 36, 358, 48, s.not ? KIRMIZI : KAGIT); ek.tazele(); }
    basa(0);
    return {
      states: { alan: { cam: [-4.6, 5, 7.6], look: [0, 0.8, 0] } },
      enter: function () { duzen = "sirali"; basa(0); },
      set: function (id, v) { if (id === "duzen") { duzen = v; basa(0); } else if (id === "basla") basa(+v ? 1 : 0); },
      update: function (t, dt) { if (!s.git || dt <= 0) return; var ox = m.x, don = 0;
        adimla(dt, 1 / 240, function (h) { if (!s.git) return; s.t += h; var sir = duzen === "sirali", hedef = sir && s.i < 4 ? P[s.i] - 0.06 : SON;
          if (s.alT > 0) { s.alT -= h; don = 1; kay(1, "topla", SARI); if (s.alT <= 0) { s.i++; } }
          else { git(m, hedef, sir ? 1.9 : 1.5, 2.6, h); if (Math.abs(m.v) > 0.01) kay(0, "sür", MAVI); if (sir && s.i < 4 && m.x >= hedef - 0.002) s.alT = 0.75; }
          if (duzen === "paralel") { don = 1; kay(1, "topla", SARI); } if (duzen === "cakisma") { if (s.t < 0.9) { don = 1; kay(1, "topla", SARI); } else { don = -1; s.not = "“çıkar” geldi, “topla” durdu"; kay(1, "çıkar", KIRMIZI); } }
          T1.forEach(function (q, i) { if (!q.userData.a && don > 0 && m.x > P[i] - 0.09) { q.userData.a = 0.001; s.say++; } if (q.userData.a) { q.userData.a = Math.min(1, q.userData.a + h * 2.4); if (q.userData.a >= 1) q.visible = false; } else if (don <= 0 && m.x > P[i] - 0.05) q.position.x = X0 + 0.62 + m.x + 0.05 + 0 * i; });
          s.sure = s.t; if (m.x >= SON && !m.v && s.alT <= 0) { s.git = 0; } });
        T1.forEach(function (q, i) { var a = q.userData.a; if (a) q.position.set(X0 + m.x + 0.6 - 0.5 * a, 0.075 + 0.2 * K.ease.io(a), 0); }); mer = K.damp(mer, don * 16, 9, dt); r.alma.don(-mer * dt); r.sur(dt, (m.x - ox) / dt, 0); yer(); ciz(); },
      olc: function () { var b = !s.git && s.t > 1; return [{ k: "sure", ad: "Toplam süre", v: b ? s.sure : "–", b: b ? "sn" : "", h: 1, en: 0, cok: 9 }, { k: "top", ad: "Toplanan top", v: s.say, b: "", h: 0, en: 0, cok: 4 }]; },
      parca: { sasi: r.g.children[1], toplayici: r.alma.g }
    };
  });

  /* ===== tekerlek: r08l02 ===== Yuvarlanan modül ve şerit metre. */
  FRC.scene("tekerlek", function (c) {
    var g = dunya(c, 5), KOD = 10.16, cap = 10.16, m = { x: 0, v: 0 }, h = 0, X0 = -0.6, md = modul(), ar = new T.Group(), b = new T.Group(), iz = izler(12, 0.011, SARI, 0.006), kay = 0, ex = 0, lb = K.label("", { pos: [0, 0.42, 0] }), sp = md.sp.parent;
    b.add(koy(Q.tube(0.34, 0.04, 0.026, { p: 0.05, c: "#b9b7b9" }), -0.02, 0.1, -0.11), koy(Q.tube(0.026, 0.04, 0.2, { p: 0.05, c: "#b9b7b9" }), -0.17, 0.1, 0), koy(Q.tube(0.026, 0.026, 0.42, { p: 0.05, c: "#8f8d90" }), -0.17, 0.14, 0)); [1, -1].forEach(function (k) { b.add(koy(kutu(0.03, 0.09, 0.014, Q.alu("#8f8d90")), -0.17, 0.05, k * 0.2)); }); ar.add(Q.bake(b)); var ts = [1, -1].map(function (k) { var w = M.wheel(0.035, 0.02, "#b9b7b9"); w.rotation.y = PI / 2; w.position.set(-0.17, 0.035, k * 0.222); ar.add(w); return w.userData.spin; });
    var bn = koy(kutu(0.016, 0.03, 0.006, SARI), 0, 0, 0), isr = grup(bn); bn.position.set(0, 0.02, 0.0225); md.don.add(isr); isr.position.y = 0.05; ar.add(md.g, lb); g.add(hali(1.66, 0.74), ar, iz);
    (function () { var cv = document.createElement("canvas"), x = cv.getContext("2d"), i; cv.width = 1540; cv.height = 110; x.fillStyle = SARI; x.fillRect(0, 0, 1540, 110); x.fillStyle = "#12110f"; x.font = '600 54px "IBM Plex Sans",sans-serif'; x.textAlign = "center"; x.textBaseline = "middle"; for (i = 0; i <= 132; i += 2) { var q = 40 + i * 11; x.fillRect(q - 1.5, 0, 3, i % 10 ? 22 : 40); if (i % 20 === 0) x.fillText(i, q, 76); } var t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 16; var L = 1540 / 1100, y = new T.Mesh(new T.PlaneGeometry(L, 0.1), E.mat("#ffffff", { map: t })); y.rotation.x = -PI / 2; y.position.set(X0 + L / 2 - 40 / 1100, 0.005, 0.27); y.receiveShadow = true; g.add(y, koy(kutu(0.07, 0.07, 0.05, "#2b2727"), X0 - 0.09, 0, 0.27)); })();
    var ib = koy(kutu(0.006, 0.003, 0.24, "#ea3b32"), 0, 0.006, 0.2); ar.add(ib);
    function gercek() { return PI * cap / 100 * m.x; }
    function yer(dt) { var x = gercek(), k = cap / KOD; ar.position.x = X0 + x; sp.scale.setScalar(k); isr.scale.setScalar(k); sp.position.y = 0.05; md.g.position.y = 0.05 * (k - 1); md.sp.rotation.x = m.x * 2 * PI; isr.rotation.z = -m.x * 2 * PI; ts.forEach(function (w) { w.rotation.x = x / 0.035; }); lb.setText("enkoder " + sayi(m.x, 1) + " tur"); }
    return {
      states: { yol: { cam: [1.6, 2.7, 7.6], look: [0, 0.6, 0] } },
      enter: function () { cap = KOD; m = { x: 0, v: 0 }; h = 0; ex = 0; iz.sil(); iz.koy(X0, 0.17); yer(); },
      set: function (id, v) { v = +v; if (id === "tur") h = kis(v, 0, 4); else if (id === "cap") { cap = kis(v, 9, 11); iz.sil(); for (var i = 0; i <= m.x + 1e-6; i++) iz.koy(X0 + PI * cap / 100 * i, 0.17); ex = Math.floor(m.x + 1e-6); yer(); } },
      update: function (t, dt) { if (dt <= 0 || (m.x === h && !m.v)) return; adimla(dt, 1 / 240, function (d) { git(m, h, 2.2, 4, d); }); var n = Math.floor(m.x + 1e-3); if (n !== ex) { iz.sil(); for (var i = 0; i <= n; i++) iz.koy(X0 + PI * cap / 100 * i, 0.17); ex = n; } yer(); },
      olc: function () { return [{ k: "metre", ad: "Şerit metre", v: gercek() * 100, b: "cm", h: 1, en: 0, cok: 140 }, { k: "kod", ad: "Kodun hesabı", v: PI * KOD * m.x, b: "cm", h: 1, en: 0, cok: 140 }, { k: "fark", ad: "Fark", v: Math.abs(PI * m.x * (KOD - cap)), b: "cm", h: 1, en: 0, cok: 20 }]; },
      parca: { modul: md.g },
      tutamak: [{ o: ar, id: "tur", eksen: "x", adim: 0.012, min: 0, max: 4, kat: 0.1, oku: function () { return h; } }]
    };
  });

  /* Uçları yuvarlak tur yolu: ön düzlükte +x yönünde başlar, sola döner. yolda(a, r, s) -> x, z, h (yön), k (eğrilik). */
  function yolda(a, r, s) { var D = 2 * (a - r), Y = PI * r, L = 2 * D + 2 * Y, u = ((s % L) + L) % L, q; if (u < D) return { x: -D / 2 + u, z: r, h: 0, k: 0 }; u -= D; if (u < Y) { q = u / r; return { x: D / 2 + Math.sin(q) * r, z: Math.cos(q) * r, h: q, k: 1 / r }; } u -= Y; if (u < D) return { x: D / 2 - u, z: -r, h: PI, k: 0 }; u -= D; q = u / r; return { x: -D / 2 - Math.sin(q) * r, z: -Math.cos(q) * r, h: PI + q, k: 1 / r }; }
  function direk(n, y) { var e = etiket(n); e.position.set(0, y, 0.03); return grup(e, Q.bake(grup(koy(Q.tube(0.04, y + 0.05, 0.04, { p: 0.06, c: "#b9b7b9" }), 0, 0, 0), koy(Q.tube(0.34, 0.04, 0.04, { p: 0.06, c: "#8f8d90" }), 0, 0, 0)))); }

  /* ===== odometri: r08l03 ===== Kaygan şeritte tekerlek boşa döner; robotun hesabı gerçek yerin önüne geçer ve hata birikir. */
  FRC.scene("odometri", function (c) {
    var g = dunya(c, 2.5), A = 0.98, R = 0.52, D = 2 * (A - R), TUR = 2 * D + 2 * PI * R, kayma = 20, turS = 1, duz2 = 0, s = {}, r = robot({ alma: 1, kamera: [0.27, 0.2, 0.12] }), h = new T.Group(), iz = serit(900, 0.03, KAGIT, 0.004), iz2 = serit(900, 0.03, SARI, 0.005), sm = duz(SARI, { transparent: true, opacity: 0.35, depthWrite: false }), i, tg = direk(0.24, 0.6);
    var cs = Q.rr(0.88, 0.88, 0.09), dl = Q.rr(0.8, 0.8, 0.06); cs.holes.push(dl); h.add(koy(new T.Mesh(new T.ShapeGeometry(cs, 10), duz(SARI)), 0, 0.02, 0, -PI / 2), koy(new T.Mesh(new T.ShapeGeometry(Q.rr(0.8, 0.8, 0.06), 10), sm), 0, 0.018, 0, -PI / 2)); var ok = new T.Shape(); ok.moveTo(0.36, 0); ok.lineTo(0.24, 0.09); ok.lineTo(0.24, -0.09); h.add(koy(new T.Mesh(new T.ShapeGeometry(ok), duz(SARI)), 0, 0.022, 0, -PI / 2));
    var kay = new T.Mesh(new T.PlaneGeometry(0.6, 0.9), duz("#cfe0ee")); kay.rotation.x = -PI / 2; kay.position.set(0.02, 0.0022, R + 0.02); tg.rotation.y = -PI / 2; tg.position.set(1.72, 0, R); g.add(hali(3.3, 2.15), kay, iz, iz2, r.g, h, tg, K.label("kaygan şerit", { pos: [0.02, 0.02, R + 0.56] }), K.label("AprilTag", { pos: [1.72, 0.92, R] }));
    var lb = K.label("robotun sandığı yer", { pos: [0, 0.75, 0], color: SARI }); g.add(lb);
    function basa(k) { s = { git: k, v: 0, y: 0, ex: 0, tx: 0, bit: 0 }; iz.sil(); iz2.sil(); yer(); }
    function yer() { var p = yolda(A, R, s.y + 0.0001); r.g.position.set(p.x, 0, p.z); r.g.rotation.y = p.h; h.position.set(p.x + s.ex, 0, p.z); h.rotation.y = p.h; lb.position.set(p.x + s.ex, 0.75, p.z); lb.visible = Math.abs(s.ex) > 0.02; iz.koy(p.x, p.z); iz2.koy(p.x + s.ex, p.z); return p; }
    basa(0);
    return {
      states: { tur: { cam: [-3.2, 6, 7.4], look: [0, 0.4, 0] } },
      enter: function () { kayma = 20; turS = 1; duz2 = 0; basa(0); },
      set: function (id, v) { v = +v; if (id === "kayma") { kayma = kis(v, 0, 40); basa(0); } else if (id === "tur") { turS = Math.round(kis(v, 1, 3)); basa(0); } else if (id === "etiket") { duz2 = v; basa(0); } else if (id === "sur") basa(v ? 1 : 0); },
      update: function (t, dt) { if (!s.git || dt <= 0) return; var p, bos = 0; adimla(dt, 1 / 120, function (q) { if (!s.git) return; var kal = turS * TUR - s.y; s.v = Math.min(1.15, s.v + 1.4 * q, Math.sqrt(2 * 1.4 * Math.max(0, kal)) + 0.01); var d = Math.min(kal, s.v * q); s.y += d; p = yolda(A, R, s.y); bos = p.h === 0 && p.k === 0 && p.x > -0.28 && p.x < 0.32; if (bos) s.tx += d * kayma / 100; if (duz2 && p.k === 0 && p.h === 0 && p.x > 0.36) s.tx *= Math.exp(-14 * q); s.ex = s.tx; if (kal - d < 0.002) { s.git = 0; s.v = 0; s.bit = 1; } yer(); }); p = yolda(A, R, s.y); r.sur(dt, s.v * (bos ? 1 + kayma / 100 : 1), s.v * p.k); },
      olc: function () { return [{ k: "sasma", ad: "Şaşma", v: s.bit ? Math.abs(s.ex) * 100 : "–", b: s.bit ? "cm" : "", h: 0, en: 0, cok: 75 }, { k: "yol", ad: "Gidilen yol", v: s.y, b: "m", h: 1, en: 0, cok: 16 }]; },
      parca: { robot: r.g, tahmin: h, etiket: tg }
    };
  });

  /* ===== etiketgor: r08l05 ===== Etiketin görüntüdeki boyu uzaklığı, yeri yönü söyler. */
  FRC.scene("etiketgor", function (c) {
    var g = dunya(c, 2.4), F = 900, N = 0.165, X = 1.5, uz = { x: 2, v: 0 }, hu = 2, ac = { x: 0, v: 0 }, ha = 0, r = robot({ kamera: [0.3, 0.42, 0] }), ek = ekran(1.6, 0.9, 0.55), tk = etiketDoku(), YA = Math.atan(640 / F), ks = new T.Shape(), i, dv = new T.Group();
    r.g.add(koy(Q.tube(0.04, 0.3, 0.04, { p: 0.06, c: "#b9b7b9" }), 0.3, 0.13, 0)); dv.add(koy(kutu(0.05, 0.85, 1.5, Q.plastic("#d8d2d0")), 0, 0, 0)); [1, -1].forEach(function (k) { dv.add(koy(Q.tube(0.06, 0.92, 0.06, { p: 0.06, c: "#8f8d90" }), 0.02, 0, k * 0.76)); }); Q.bake(dv); var e = etiket(N); e.rotation.y = -PI / 2; e.position.set(-0.035, 0.45, 0); dv.add(e); dv.position.x = X + 0.03;
    ks.moveTo(0, 0); for (i = -12; i <= 12; i++) ks.lineTo(Math.cos(YA * i / 12) * 1.1, Math.sin(YA * i / 12) * 1.1); var kn = koy(new T.Mesh(new T.ShapeGeometry(ks), duz(SARI, { transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide })), 0.3, 0.008, 0, -PI / 2); r.g.add(kn); g.add(hali(3.9, 1.6), r.g, dv, ek.g, koy(new T.Mesh(new T.BoxGeometry(0.001, 0.001, 0.001), duz(GECE)), 0, 0, 0)); ek.g.position.set(-0.55, 0, -1.05);
    [1, 2, 3].forEach(function (m) { g.add(bant(X - m, 0.6, X - m, 0.76, 0.03), K.label(m + " m", { pos: [X - m, 0.02, 0.9] })); });
    var o = {}; function hes() { var a = ac.x * DER, dx = uz.x + 0.3 * (1 - Math.cos(a)), dz = 0.3 * Math.sin(a), dik = dx * Math.cos(a) - dz * Math.sin(a), yn = dx * Math.sin(a) + dz * Math.cos(a), u = F * yn / dik, px = F * N / dik; o = { px: px, u: u, gor: Math.abs(u) + px / 2 < 640, m: Math.hypot(dik, yn) }; }
    function yer() { hes(); r.g.position.x = X - uz.x - 0.3; r.g.rotation.y = ac.x * DER; var q = 1000 / 1280, H = 562, x = ek.x, w = o.px * 1.25 * q, cx = 500 + o.u * q, cy = 250; ek.sil(); x.fillStyle = "#8a8587"; x.fillRect(0, 0, 1000, H); x.fillStyle = "#d8d2d0"; var dw = 1.5 / N * o.px * q, dh = 0.85 / N * o.px * q, us = cy - 0.4 / N * o.px * q; x.fillRect(cx - dw / 2, us, dw, dh); x.fillStyle = "#6e6c70"; x.fillRect(0, cy + 0.45 / N * o.px * q, 1000, H); if (o.gor) { x.drawImage(tk, cx - w / 2, cy - w / 2, w, w); x.strokeStyle = SARI; x.lineWidth = 7; x.strokeRect(cx - w * 0.4 - 5, cy - w * 0.4 - 5, w * 0.8 + 10, w * 0.8 + 10); } ek.alan(0, 470, 1000, 100, 0, GECE); ek.yaz(o.gor ? "etiketin boyu " + Math.round(o.px) + " piksel" : "etiket görünmüyor", 30, 518, 54, o.gor ? KAGIT : KIRMIZI); if (o.gor) ek.yaz("uzaklık " + sayi(o.m, 1) + " m", 970, 518, 54, SARI, "right"); ek.tazele(); }
    return {
      states: { duvar: { cam: [-3, 5, 7.8], look: [0, 0.8, 0] } },
      enter: function () { uz = { x: 2, v: 0 }; ac = { x: 0, v: 0 }; hu = 2; ha = 0; yer(); },
      set: function (id, v) { v = +v; if (id === "uzak") hu = kis(v, 0.6, 2.7); else if (id === "aci") ha = kis(v, -50, 50); },
      update: function (t, dt) { if (dt <= 0 || (uz.x === hu && ac.x === ha)) return; var ox = uz.x, oa = ac.x; adimla(dt, 1 / 240, function (q) { git(uz, hu, 1.4, 2.5, q); git(ac, ha, 110, 260, q); if (Math.abs(ac.x - ha) < 0.05) ac.x = ha; if (Math.abs(uz.x - hu) < 0.002) uz.x = hu; }); r.sur(dt, (ox - uz.x) / dt, (ac.x - oa) * DER / dt); yer(); },
      olc: function () { return [{ k: "piksel", ad: "Etiketin boyu", v: o.gor ? o.px : "–", b: o.gor ? "piksel" : "", h: 0, en: 50, cok: 250 }, { k: "mesafe", ad: "Hesaplanan uzaklık", v: o.gor ? o.m : "–", b: o.gor ? "m" : "", h: 2, en: 0.6, cok: 2.7 }, { k: "gorus", ad: "Kamera", v: o.gor ? "görüyor" : "görmüyor" }]; },
      parca: { etiket: e, kamera: r.govde, robot: r.g },
      tutamak: [{ o: r.g, id: "uzak", eksen: "x", adim: -0.008, min: 0.6, max: 2.7, kat: 0.1, oku: function () { return hu; } }]
    };
  });

  /* ===== rota: r09l01 ===== Çizgi robotun merkezinindir. Engelle çizgi arasındaki pay robotun yarı eninden küçükse robot çarpar. */
  FRC.scene("rota", function (c) {
    var g = dunya(c, 2.35), ZF = -0.3, EN = 0.25, Z0 = -0.45, XB = 1.5, pay = 0.3, al = 0, AL = 0.21, s = {}, r = robot({ alma: 1 }), en = new T.Group(), iz = serit(260, 0.035, KAGIT, 0.006), nk = new T.Group(), n = 120, sg = new T.BufferGeometry(), sp = new Float32Array((n + 1) * 6), si = [], i, vur = new T.Mesh(new T.RingGeometry(0.1, 0.15, 32), duz("#ea3b32")), sars = 0, taban = r.alma.g.rotation.z;
    for (i = 0; i < n; i++) si.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); sg.setAttribute("position", new T.BufferAttribute(sp, 3)); sg.setIndex(si); sg.boundingBox = new T.Box3(new T.Vector3(-1, 0, -0.5), new T.Vector3(1, 0, 0.5)); var sup = new T.Mesh(sg, duz(SARI, { transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide })); sup.frustumCulled = false;
    en.add(koy(kutu(EN * 2, 0.5, 0.7, Q.plastic("#2f62a3")), 0, 0, 0), koy(kutu(EN * 2 + 0.03, 0.05, 0.73, Q.alu("#b9b7b9")), 0, 0.5, 0), koy(kutu(EN * 2 + 0.01, 0.1, 0.71, Q.plastic(KAGIT)), 0, 0.28, 0)); Q.bake(en); en.position.set(0, 0, ZF - 0.35);
    nk.add(koy(Q.rod(0.05, 0.02, Q.plastic(SARI), "y", 28), 0, 0.012, 0), koy(new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.16, 10), duz(SARI)), 0, 0.09, 0), koy(new T.Mesh(new T.SphereGeometry(0.05, 20, 14), duz(SARI)), 0, 0.2, 0), genis(0.13, 0, 0.16, 0)); vur.rotation.x = -PI / 2; g.add(koy(hali(4.2, 2.3), 0, 0, 0.12), en, sup, iz, r.g, nk, vur); var lb = K.label("", { pos: [0, 0.02, 0] }); g.add(lb);
    function z(x) { var a = kis((XB - Math.abs(x)) / (XB - 0.6), 0, 1); a = a * a * (3 - 2 * a); return Z0 + (ZF + pay - Z0) * a; }
    function on() { return 0.44 + (al ? AL : 0); }
    function ustu(X) { var m = 9, x; for (x = Math.max(-XB, X - on()); x <= Math.min(XB, X + 0.44) + 1e-6; x += 0.02) m = Math.min(m, z(x)); return m - 0.44; }
    function altu(X) { var m = -9, x; for (x = Math.max(-XB, X - on()); x <= Math.min(XB, X + 0.44) + 1e-6; x += 0.02) m = Math.max(m, z(x)); return m + 0.44; }
    function bosluk() { var m = 9, x; for (x = -EN; x <= EN + 1e-6; x += 0.025) m = Math.min(m, ustu(x) - ZF); return m; }
    function kur() { var i, X; for (i = 0; i <= n; i++) { X = -XB - 0.44 + (2 * XB + 0.44 + on()) * i / n; sp.set([X, 0.004, ustu(X), X, 0.004, altu(X)], i * 6); } sg.attributes.position.needsUpdate = true; iz.sil(); for (X = -XB; X <= XB; X += 0.02) iz.koy(X, z(X)); nk.position.set(0, 0, ZF + pay); lb.position.set(0, 0.02, ZF + pay + 0.66); lb.setText("pay " + Math.round(pay * 100) + " cm"); }
    function basa(k) { s = { git: k, m: { x: -XB, v: 0 }, carp: 0, bit: 0 }; vur.visible = false; en.rotation.z = 0; yer(); }
    function yer() { r.g.position.set(s.m.x, 0, z(s.m.x)); }
    return {
      states: { yol: { cam: [-2.4, 6, 7.6], look: [0, 0.4, 0] } },
      enter: function () { pay = 0.3; al = 0; sars = 0; r.alma.g.visible = false; kur(); basa(0); },
      set: function (id, v) { if (id === "pay") { pay = kis(+v, 0.1, 1); kur(); basa(0); } else if (id === "alma") { al = v === "acik" ? 1 : 0; r.alma.g.visible = !!al; kur(); basa(0); } else if (id === "sur") basa(+v ? 1 : 0); },
      update: function (t, dt) { if (dt <= 0) return; if (sars > 0) { sars = Math.max(0, sars - dt * 2); en.rotation.z = -Math.sin(sars * 26) * sars * 0.05; } if (!s.git) return; var ox = s.m.x, oz = z(ox); adimla(dt, 1 / 240, function (q) { if (!s.git) return; git(s.m, XB, 1.5, 2.2, q); var x = s.m.x; if (x + on() > -EN && x - 0.44 < EN && z(x) - 0.44 < ZF) { s.git = 0; s.carp = 1; sars = 1; s.m.v = 0; s.m.x = x - 0.012; vur.visible = true; vur.position.set(kis(x + on(), -EN, EN), 0.56, ZF - 0.05); } else if (x >= XB) { s.git = 0; s.bit = 1; } }); r.sur(dt, (s.m.x - ox) / dt, 0, -(z(s.m.x) - oz) / dt); if (al) r.alma.don(-6 * dt); yer(); },
      olc: function () { var b = bosluk() * 100; return [{ k: "bosluk", ad: "En dar yerde boşluk", v: b, b: "cm", h: 0, en: -45, cok: 56 }, { k: "sonuc", ad: "Sonuç", v: s.carp ? "çarptı" : s.bit ? "geçti" : "–" }]; },
      parca: { robot: r.g, engel: en, nokta: nk },
      get tutamak() { return [{ o: nk, id: "pay", eksen: "y", adim: -0.005, min: 0.1, max: 1, kat: 0.05, oku: function () { return pay; } }]; }
    };
  });

  /* ===== rutin: r09l02 ===== Üç otonom rutini, aynı 10 maçta. Puanlar ve başarı oranları örnektir (parça başına 5 puan). */
  FRC.scene("rutin", function (c) {
    var g = dunya(c, 2.45), A = 0.98, R = 0.5, D = 2 * (A - R), L = 2 * D + 2 * PI * R, YER = [0.62, 1.15, 1.85, 2.75, 3.6], RT = { kisa: { n: 1, b: 1, e: 1, f: 0, v: 1.1 }, orta: { n: 3, b: 0.8, e: 1, f: 5, v: 1.3 }, uzun: { n: 5, b: 0.4, e: 0.95, f: 0, v: 1.75 } }, ES = [0.55, 0.15, 0.75, 0.35, 0.95, 0.05, 0.65, 0.25, 0.85, 0.45], rt = "kisa", prova = 0, s = {}, r = robot({ alma: 1, atici: 1 }), tp = [], boru = !!(window.SEZONPARCA && window.SEZONPARCA.yap), ek = ekran(1.7, 0.8, 0.62), iz = serit(400, 0.035, SARI, 0.004), mer = 0;
    g.add(koy(hali(3.1, 2.25), 0, 0, 0.06), iz, r.g, ek.g); ek.g.position.set(-0.1, 0, -1.28); g.add(koy(kutu(3.1, 0.1, 0.05, Q.alu("#b9b7b9")), 0, 0, 1.13));
    function parcalariKur() {
      if (tp.length) return;
      // Yerel ölçek metre. Boru, uzun ekseni merdanelere paralel olarak yerde yatar.
      if (boru) r.alma.m.forEach(function (m) { m.position.y = 0.1467 - 0.24; });
      tp = YER.map(function () {
        var t = boru ? window.SEZONPARCA.yap(c, "coral") : top(0.075);
        if (boru) t.scale.setScalar(0.1);
        g.add(t); return t;
      });
    }
    function parcalariBirak() {
      tp.forEach(function (t) {
        g.remove(t);
        t.traverse(function (m) { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } });
      });
      tp = [];
    }
    function oran() { var q = RT[rt]; return q.b + (q.e - q.b) * (1 - Math.exp(-prova / 7)); } function puan(i) { var q = RT[rt]; return ES[i] < oran() ? q.n * 5 : q.f; }
    function hepsi() { return ES.map(function (e, i) { return puan(i); }); }
    function top0(i) { var p = yolda(A, R, YER[i]); return [p.x + Math.cos(p.h) * 0.62, p.z - Math.sin(p.h) * 0.62]; }
    function basa(k) { parcalariKur(); var q = RT[rt], i; s = { git: k, y: 0, v: 0, yan: 0, w: 0, al: 0, cub: 0, bek: 0, iyi: puan(0) === q.n * 5, a: YER.map(function () { return 0; }) }; tp.forEach(function (t, i) { var p = top0(i); t.visible = i < q.n; t.position.set(p[0], boru ? 0.05755 : 0.075, p[1]); if (boru) t.rotation.set(PI / 2, yolda(A, R, YER[i]).h, 0, "YZX"); }); iz.sil(); for (i = 0; i <= YER[q.n - 1] + 0.12; i += 0.02) { var p = yolda(A, R, i); iz.koy(p.x, p.z); } yer(); ciz(); }
    function yer() { var p = yolda(A, R, s.y); r.g.position.set(p.x + Math.sin(p.h) * s.yan * -1, 0, p.z + s.yan); r.g.rotation.y = p.h + s.w; }
    function ciz() { var h = hepsi(), i, o; ek.sil(); ek.yaz("10 maçta otonom puanı", 40, 50, 52, KAGIT); ek.hat([[40, 410], [960, 410]], "#5f5252", 5); for (i = 0; i < 10; i++) { var x = 48 + i * 92; ek.yaz(i + 1, x + 36, 444, 38, SOLUK, "center"); if (i < s.cub) { o = h[i] / 25 * 270; ek.alan(x, 410 - Math.max(6, o), 72, Math.max(6, o), 8, h[i] === RT[rt].n * 5 ? SARI : KIRMIZI); ek.yaz(h[i], x + 36, 384 - Math.max(6, o), 42, KAGIT, "center"); } } ek.tazele(); }
    basa(0);
    return {
      states: { alan: { cam: [-3, 5.6, 7.6], look: [0, 0.8, 0] } },
      exit: parcalariBirak,
      enter: function () { rt = "kisa"; prova = 0; basa(0); },
      set: function (id, v) { if (id === "rutin" && RT[v]) { rt = v; basa(0); } else if (id === "prova") { prova = kis(+v, 0, 20); basa(0); } else if (id === "oyna") basa(+v ? 1 : 0); },
      update: function (t, dt) { if (!s.git || dt <= 0) return; var q = RT[rt], son = YER[q.n - 1] + 0.12, oy = s.y, p;
        if (s.git === 1) { adimla(dt, 1 / 120, function (h) { if (s.git !== 1) return; var kac = !s.iyi && s.y > (rt === "orta" ? YER[0] + 0.1 : 0.12), kal = son - s.y; if (kac) { s.v = Math.max(0, s.v - 2.1 * h); s.w = yakin(s.w, -0.25, 0.9 * h); s.yan = Math.min(0.04, s.yan + s.v * h * 0.3); } else s.v = Math.min(q.v, s.v + 2 * h, Math.sqrt(4 * Math.max(0, kal)) + 0.02); s.y += Math.min(kal, s.v * h); tp.forEach(function (t2, i) { if (i < q.n && !s.a[i] && s.y > YER[i] - 0.03 && !kac) { s.a[i] = 0.001; s.al++; } if (s.a[i]) s.a[i] = Math.min(1, s.a[i] + h * 2.6); }); if (kal < 0.003 || kac && s.v < 0.01) { s.bek += h; if (s.bek > 0.4) { s.git = 2; s.cub = 1; s.bek = 0; } } });
          p = yolda(A, R, s.y); r.sur(dt, (s.y - oy) / dt, (s.y - oy) / dt * p.k); mer = 14; r.alma.don(-mer * dt); yer(); tp.forEach(function (t2, i) { var a = s.a[i]; if (!a) return; t2.visible = a < 1; r.g.updateMatrix(); if (boru) {
            // Yerdeki boruyu ön merdanelerin altına yuvarla. Dar şasinin içine geçirme.
            var yol = 0.185 * a;
            t2.rotation.set(PI / 2, r.g.rotation.y, yol / 0.05715, "YZX");
            t2.position.set(0.65 - yol, 0.05755, 0).applyMatrix4(r.g.matrix);
          } else t2.position.set(0.6 - 0.5 * a, 0.075 + 0.2 * K.ease.io(a), 0).applyMatrix4(r.g.matrix); }); }
        else { s.bek += dt; s.cub = Math.min(10, 1 + Math.floor(s.bek / 0.22)); if (s.cub >= 10) s.git = 0; } ciz(); },
      olc: function () { var b = s.cub >= 10, h = hepsi(), o = h.reduce(function (a, x) { return a + x; }, 0) / 10; return [{ k: "ortalama", ad: "Ortalama puan", v: b ? o : "–", b: "", h: 1, en: 0, cok: 25 }, { k: "enaz", ad: "En kötü maç", v: b ? Math.min.apply(0, h) : "–", b: "", h: 0, en: 0, cok: 15 }, { k: "basari", ad: "Tamamlanan maç", v: b ? h.filter(function (x) { return x === RT[rt].n * 5; }).length : "–", b: "", h: 0, en: 0, cok: 10 }]; },
      parca: { robot: r.g, ekran: ek.g }
    };
  });

  /* ===== kayit: r10l02 ===== Kayıt ileri geri sarılır: volan hızlanırken akü gerilimi çöker, komut dururken robot yavaşlar. */
  FRC.scene("kayit", function (c) {
    var g = dunya(c, 2.4), SON = 10, H = 1 / 60, tb = [], an = 0, ist = 0, r = robot({ atici: 1 }), ek = ekran(2.2, 1.15, 0.6), i, x = 0, v = 0, u = 12.4, vl = 0, oy = 0;
    for (i = 0; i <= SON / H; i++) { var t = i * H, km = t > 0.8 && t < 3 ? 40 : t > 4 && t < 8.3 ? -40 : 0, vk = t > 5.8 && t < 8.8 ? 1 : 0, cok = t > 5.8 && t < 7.1 ? Math.min(1, (t - 5.8) / 0.25) * Math.min(1, (7.1 - t) / 0.45) : 0, hu = 12.4 - Math.abs(km) * 0.02 - 5.3 * cok, ks = u < 6.9 && km ? 0 : 1; u = K.damp(u, hu, 25, H); v = yakin(v, km / 40 * 0.95 * ks, (ks ? 2 : 2.6) * H); x += v * H; vl = K.damp(vl, vk ? 1 : 0, 0.9, H); oy += vl * 70 * H; tb.push([t, km, v, u, x, oy, vl]); }
    g.add(hali(3.7, 1.35), r.g, ek.g); ek.g.position.set(0, 0, -0.92);
    var AD = [["sürüş komutu", 1, -50, 50, SARI], ["robotun hızı", 2, -1.2, 1.2, KAGIT], ["akü gerilimi", 3, 5, 14, KIRMIZI], ["volan hızı", 6, -0.1, 1.1, MAVI]];
    function n() { return tb[Math.round(kis(an, 0, SON) / H)]; }
    function yer() { var q = n(); var yl = q[4] * 0.8; /* yol halıya sığsın */ r.g.position.x = -0.3 + yl; r.tek.forEach(function (w) { w.sp.rotation.x = yl / w.r; }); r.atici.v.rotation.z = q[5] * 0.3; ek.sil(); AD.forEach(function (a, k) { var y = 14 + k * 118, X = function (t) { return 330 + t / SON * 640; }, Y = function (v) { return y + 96 - (v - a[2]) / (a[3] - a[2]) * 88; }; ek.alan(330, y, 640, 104, 0, "#221d1d"); if (k < 2) ek.hat([[330, Y(0)], [970, Y(0)]], "#4a4040", 3); ek.hat(tb.filter(function (z, i) { return i % 4 === 0; }).map(function (z) { return [X(z[0]), Y(z[a[1]])]; }), a[4], 6); ek.yaz(a[0], 20, y + 52, 44, a[4]); if (k === 3) { ek.hat([[X(an), 8], [X(an), 480]], KAGIT, 5); ek.yaz(sayi(an, 1) + " sn", kis(X(an), 390, 910), 503, 40, KAGIT, "center"); } }); ek.tazele(); }
    return {
      states: { oynat: { cam: [-1.4, 4.4, 8.2], look: [0, 1.2, 0] } },
      enter: function () { an = ist = 0; yer(); },
      set: function (id, v) { if (id === "an") ist = kis(+v, 0, SON); },
      update: function (t, dt) { if (dt <= 0 || an === ist) return; an = K.damp(an, ist, 12, dt); if (Math.abs(an - ist) < 0.01) an = ist; yer(); },
      olc: function () { var q = n(); return [{ k: "komut", ad: "Sürüş komutu", v: q[1], b: "%", h: 0, en: -40, cok: 40 }, { k: "hiz", ad: "Robotun hızı", v: Math.abs(q[2]), b: "m/s", h: 1, en: 0, cok: 1 }, { k: "gerilim", ad: "Akü gerilimi", v: q[3], b: "V", h: 1, en: 6, cok: 12.5 }]; },
      parca: { robot: r.g, atici: r.atici.g, ekran: ek.g },
      get tutamak() { return [{ o: ek.g, id: "an", eksen: "x", adim: 0.02, min: 0, max: SON, kat: 0.1, oku: function () { return ist; } }]; }
    };
  });

  /* ===== teshis: r10l03 ===== Robot sola çekiyor. Komut, takozdaki hız ve zemindeki sapma nedeni ayırır. */
  FRC.scene("teshis", function (c) {
    var g = dunya(c, 2.5), AR = { kod: [80, 1, 1], mekanik: [100, 0.8, 1], tekerlek: [100, 1, 0.8] }, ar = "kod", ts = "zemin", s = {}, r = robot({ tip: "tank", tampon: 0 }), sol = new T.Group(), sag = new T.Group(), tz = new T.Group(), dn = r.govde, ek = ekran(1.6, 0.74, 0.62), iz = serit(300, 0.035, SARI, 0.005), X0 = -1.15;
    r.tek.forEach(function (w) { var q = w.sp; while (q.parent && q.parent !== r.g) q = q.parent; (w.z < 0 ? sol : sag).add(q); }); r.g.add(sol, sag); [[-0.12, 1], [0.12, 1], [-0.12, -1], [0.12, -1]].forEach(function (p) { tz.add(koy(kutu(0.085, 0.183, 0.05, Q.plastic("#b98a4e")), p[0], 0, p[1] * 0.341)); }); Q.bake(tz); var cz = bant(X0, 0, 1.55, 0, 0.03);
    g.add(koy(hali(3.4, 1.7), 0, 0, -0.1), cz, iz, r.g, tz, ek.g); ek.g.position.set(0.1, 0, -1.2); var lS = K.label("sol", { pos: [0, 0.34, -0.36] }), lR = K.label("sağ", { pos: [0, 0.34, 0.36] }); r.g.add(lS, lR);
    function hizlar() { var a = AR[ar], v = 1.3, kl = a[0] / 100, ol = kl * a[1]; return { kl: a[0], kr: 100, ol: ol * v, or: v, gl: ol * a[2] * v, gr: v }; }
    function basa(k) { s = { git: k, t: 0, f: 0, x: X0, z: 0, h: 0, olc: 0 }; iz.sil(); tz.visible = ts === "takoz"; yer(); ciz(); }
    function yer() { var tk = ts === "takoz"; r.g.position.set(tk ? 0 : s.x, tk ? 0.1 : 0, s.z); r.g.rotation.y = s.h; }
    function ciz() { var q = hizlar(); ek.sil(); ek.yaz("komut", 470, 60, 50, SOLUK, "center"); ek.yaz("enkoder hızı", 800, 60, 50, SOLUK, "center"); [["Sol", q.kl, q.ol], ["Sağ", q.kr, q.or]].forEach(function (a, i) { var y = 180 + i * 150; ek.yaz(a[0], 50, y, 84, KAGIT); ek.yaz(s.olc ? "%" + a[1] : "–", 470, y, 84, i || a[1] === q.kr ? KAGIT : KIRMIZI, "center"); ek.yaz(s.olc ? sayi(a[2], 2) + " m/s" : "–", 800, y, 84, i || Math.abs(a[2] - q.or) < 0.01 ? KAGIT : KIRMIZI, "center"); }); ek.tazele(); }
    return {
      states: { pist: { cam: [-3.4, 5, 7.6], look: [0, 0.8, 0] } },
      enter: function () { ar = "kod"; ts = "zemin"; basa(0); },
      set: function (id, v) { if (id === "ariza" && AR[v]) { ar = v; basa(0); } else if (id === "test") { ts = v === "takoz" ? "takoz" : "zemin"; basa(0); } else if (id === "sur") basa(+v ? 1 : 0); },
      update: function (t, dt) { if (!s.git || dt <= 0) return; var q = hizlar(), tk = ts === "takoz"; adimla(dt, 1 / 120, function (h) { s.t += h; var son = tk ? s.t > 3 : s.x > 0.75; s.f = yakin(s.f, son ? 0 : 1, 1.6 * h); if (!tk) { var v = (q.gl + q.gr) / 2 * s.f, w = (q.gr - q.gl) / 0.59 * s.f; s.h += w * h * 0.55; s.x += Math.cos(s.h) * v * h; s.z -= Math.sin(s.h) * v * h; iz.koy(s.x, s.z); } if (s.f > 0.95) s.olc = 1; if (son && !s.f) { s.git = 0; } }); r.tek.forEach(function (w) { w.sp.rotation.x += (w.z < 0 ? q.ol : q.or) * s.f / w.r * dt; }); yer(); ciz(); },
      olc: function () { var q = hizlar(), o = s.olc; return [{ k: "komutfark", ad: "Komut farkı", v: o ? q.kr - q.kl : "–", b: o ? "%" : "", h: 0, en: 0, cok: 20 }, { k: "hizfark", ad: "Enkoder hız farkı", v: o ? (q.or - q.ol) / q.or * 100 : "–", b: o ? "%" : "", h: 0, en: 0, cok: 20 }, { k: "sapma", ad: "Çizgiden sapma", v: ts === "takoz" || !o || s.git ? "–" : Math.abs(s.z) * 100, b: ts === "takoz" || !o || s.git ? "" : "cm", h: 0, en: 0, cok: 60 }]; },
      parca: { solteker: sol, sagteker: sag, elektronik: dn }
    };
  });
})();
