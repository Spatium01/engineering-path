/* Atış poligonu: atölye, deneme HUB'ı, atıcı, toplar, izler, kamera. 1 birim = 25 cm (K = 4); atıcı içi ölçüler cm (C). Atıcı sade bir teknik modeldir, belirli bir ürün değildir. */
window.SAHNE = (function () {
  "use strict";
  var T = THREE, Q = Parts, E = EP, H = HESAP, PI = Math.PI, K = 4, C = 0.04, cv = document.getElementById("poligon"), r;
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" }); } catch (e) { return null; }
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.56; r.shadowMap.enabled = !window.HAFIF; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  var s = new T.Scene(), kam = new T.PerspectiveCamera(50, 1, 0.3, 90), gun = new T.DirectionalLight(0xfff6ea, 1.75); kam.layers.enable(1); s.environment = ISIK(r); r.setClearColor(new T.Color(KOYUTON("#263c63")), 1);
  gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); gun.shadow.radius = 5; gun.shadow.normalBias = 0.035; gun.shadow.bias = -0.0004; gun.position.set(-7, 25, 17); gun.target.position.set(9, 0, -2); (function (c) { c.left = -19; c.right = 21; c.bottom = -15; c.top = 17; c.near = 4; c.far = 60; })(gun.shadow.camera); s.add(gun, gun.target);

  /* ===== Malzeme: metal, kauçuk, köpük ve pleksi birbirinden ayrılır ===== */
  function M(c, rough, metal, o) { return new T.MeshStandardMaterial(Object.assign({ color: E.col(c), roughness: rough == null ? 0.6 : rough, metalness: metal || 0 }, o)); }
  var alu = M("#d3d1d4", 0.36, 0.82), aluK = M("#8f8c92", 0.42, 0.8), siyahAlu = M("#2d2a2f", 0.42, 0.7), celik = M("#dedcdd", 0.22, 0.95), kaucuk = M("#1c1a1c", 0.94), plastik = M("#262326", 0.5), kirmizi = M("#c23a31", 0.36, 0.25), bordo = M("#7c2622", 0.4, 0.3), mavi = M("#5190d6", 0.5), beyaz = M("#efedec", 0.55), yesil = M("#9fc5ad", 0.7), amber = M("#fbbf24", 0.5);
  function duz(c, o) { return new T.MeshBasicMaterial(Object.assign({ color: E.col(c), toneMapped: false }, o)); }
  function mesh(g, m, x, y, z) { var o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = !m.transparent && !m.isMeshBasicMaterial; return o; }
  function put(o, x, y, z, rx, ry, rz) { o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); return o; }
  function G() { var g = new T.Group(), i; for (i = 0; i < arguments.length; i++) g.add(arguments[i]); return g; }
  function kutu(w, h, d, m, x, y, z, b) { var o = Q.box(w, h, d, m, b == null ? Math.min(0.012, w / 6, h / 6, d / 6) : b); o.castShadow = o.receiveShadow = true; o.position.set(x || 0, (y || 0) - h / 2, z || 0); return o; } /* ortası verilen kutu */
  function kc(w, h, d, m, x, y, z, b) { return kutu(w * C, h * C, d * C, m, x * C, y * C, z * C, b); }
  function mil(rr, l, m, ax, x, y, z, seg) { var o = Q.rod(rr * C, l * C, m, ax, seg || 24); o.castShadow = o.receiveShadow = true; o.position.set(x * C, y * C, z * C); return o; }
  function torna(p, m, ax, seg, x, y, z) { var o = Q.lathe(p.map(function (q) { return [q[0] * C, q[1] * C]; }), m, seg || 40, ax); o.castShadow = o.receiveShadow = true; o.position.set((x || 0) * C, (y || 0) * C, (z || 0) * C); return o; }
  function vida(tur, rr, pts, ax) { return Q.bolts(tur, rr * C, pts.map(function (p) { return [p[0] * C, p[1] * C, (p[2] || 0) * C]; }), ax); }
  function sekil(p) { var q = new T.Shape(); p.forEach(function (v, i) { q[i ? "lineTo" : "moveTo"](v[0] * C, v[1] * C); }); q.closePath(); return q; }
  function del(q, x, y, rr) { return Q.hole(q, x * C, y * C, rr * C); }
  function halkaDilim(r0, r1, a, b, m, t, seg) { var q = new T.Shape(); q.absarc(0, 0, r1 * C, a, b, false); q.absarc(0, 0, r0 * C, b, a, true); q.closePath(); var o = Q.plate(q, t * C, m, 0.004, seg || 28); o.castShadow = o.receiveShadow = true; return o; }
  function tuval(w, h, f) { var c = document.createElement("canvas"), x; c.width = w; c.height = h; x = c.getContext("2d"); f(x, w, h); var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t; }
  function yazi(t, boy, renk, o) { /* zemine ya da yüzeye basılı yazı; yüksekliği boy */ var px = 96, w; var tx = tuval(1024, 160, function (x) { x.font = "600 " + px + "px 'IBM Plex Sans',sans-serif"; w = Math.ceil(x.measureText(t).width) + 24; }); tx = tuval(w, 128, function (x) { x.font = "600 " + px + "px 'IBM Plex Sans',sans-serif"; x.fillStyle = renk; x.textBaseline = "middle"; x.fillText(t, 12, 68); }); return new T.Mesh(new T.PlaneGeometry(boy * w / 128 * 1.33, boy * 1.33), new T.MeshStandardMaterial(Object.assign({ map: tx, transparent: true, roughness: 0.9, depthWrite: false }, o))); }
  var lekeT = tuval(128, 128, function (x) { var g = x.createRadialGradient(64, 64, 6, 64, 64, 63); g.addColorStop(0, "rgba(8,10,16,.75)"); g.addColorStop(0.55, "rgba(8,10,16,.32)"); g.addColorStop(1, "rgba(8,10,16,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  function leke(w, d, x, z, k) { var o = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: lekeT, transparent: true, opacity: k || 0.6, depthWrite: false })); o.position.set(x || 0, 0.012, z || 0); o.renderOrder = 1; return o; }
  function profil(w, h, d, m) { return Q.tube(w, h, d, { m: m || alu, p: 0.2, r: 0.045 }); }
  function pis(o) { return Q.bake(o); }
  function gurultu(w, h, taban, n, a, b) { return tuval(w, h, function (x) { x.fillStyle = taban; x.fillRect(0, 0, w, h); for (var i = 0; i < n; i++) { x.fillStyle = "rgba(" + (Q.rnd(i) > 0.5 ? "255,255,255," : "0,0,0,") + (Q.rnd(i + 9) * a).toFixed(3) + ")"; var q = 1 + Q.rnd(i + 3) * b; x.fillRect(Q.rnd(i * 1.7) * w, Q.rnd(i * 2.3 + 5) * h, q, q); } }); }

  /* ===== Top: köpük; dönüşü görülsün diye üstüne kalemle iki çizgi çekilmiş ===== */
  var topT = tuval(512, 256, function (x) { x.fillStyle = "#f4c222"; x.fillRect(0, 0, 512, 256); for (var i = 0; i < 5200; i++) { x.fillStyle = Q.rnd(i) > 0.5 ? "rgba(255,226,120,.35)" : "rgba(170,116,0,.22)"; x.beginPath(); x.arc(Q.rnd(i * 1.3) * 512, Q.rnd(i * 2.1 + 3) * 256, 0.7 + Q.rnd(i + 5) * 1.1, 0, 7); x.fill(); } }), topM = M("#ffffff", 0.86, 0, { map: topT, envMapIntensity: 0.85 });
  var topT2 = tuval(512, 256, function (x) { x.drawImage(topT.image, 0, 0); x.fillStyle = "#1c1a1c"; [0, 256].forEach(function (u) { x.fillRect(u + 122, 0, 12, 256); }); }), topM2 = M("#ffffff", 0.86, 0, { map: topT2, envMapIntensity: 0.85 }), topG = new T.SphereGeometry(0.3, 40, 28).rotateX(PI / 2); /* kutuplar dönme ekseninde */
  /* ===== Atölye ===== */
  var ARKA = -3.5, SON = 8.4, ONU = 6;
  (function () {
    var g = new T.Group(), o = new T.Group(), tavan = new T.Group(), i, j, m, t;
    t = gurultu(512, 512, KOYU ? "#5a5755" : "#b4b1ad", 9000, 0.05, 3); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(6, 5); m = mesh(new T.PlaneGeometry(18 * K, 13 * K).rotateX(-PI / 2), M("#ffffff", 0.42, 0, { map: t, envMapIntensity: 0.7 }), 3 * K, 0, 2 * K); m.castShadow = false; s.add(m); /* cilalı beton */
    for (i = 0; i < 5; i++) { m = new T.Mesh(new T.PlaneGeometry(0.03, 13 * K).rotateX(-PI / 2), M(KOYU ? "#45413f" : "#8f8b87", 0.9)); m.position.set((i * 3 - 4) * K, 0.004, 2 * K); s.add(m); }
    t = gurultu(256, 256, "#4d565f", 14000, 0.13, 2); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(14, 4); m = mesh(new T.BoxGeometry(8.6 * K, 0.04, 2.5 * K), M("#ffffff", 1, 0, { map: t, envMapIntensity: 0.35 }), 3.4 * K, 0.0, -0.1 * K); m.castShadow = false; s.add(m); /* atış halısı */
    [-1.35, 1.15].forEach(function (z) { m = mesh(new T.PlaneGeometry(8.6 * K, 0.05 * K).rotateX(-PI / 2), M("#efedec", 0.8), 3.4 * K, 0.024, z * K); m.castShadow = false; s.add(m); });
    /* duvarlar */
    var duvar = M(KOYUTON("#2b4672"), 0.86, 0, { envMapIntensity: 0.75 }), alt = M(KOYUTON("#223a60"), 0.7, 0, { envMapIntensity: 0.7 }), w = mesh(new T.PlaneGeometry(18 * K, 5 * K), duvar, 3 * K, 2.5 * K, ARKA * K); w.castShadow = false; s.add(w); w = mesh(new T.PlaneGeometry(13 * K, 5 * K).rotateY(-PI / 2), duvar, (SON + 0.35) * K, 2.5 * K, 2 * K); w.castShadow = false; s.add(w);
    o.add(kutu(18 * K, 0.5, 0.08, alt, 3 * K, 0.25, ARKA * K + 0.04), kutu(0.08, 0.5, 13 * K, alt, (SON + 0.33) * K, 0.25, 2 * K));
    m = yazi(window.MARKA && (MARKA.no || MARKA.ad) || "Spatium", 1.15 * K, KOYU ? "#28406a" : "#35548a", { roughness: 0.86, envMapIntensity: 0.75 }); m.position.set(5.1 * K, 2.75 * K, ARKA * K + 0.03); m.receiveShadow = true; s.add(m);
    /* tavan: çelik kiriş ve ışık armatürleri */
    for (i = 0; i < 4; i++) tavan.add(kutu(0.5, 0.9, 13 * K, M(KOYU ? "#253b5e" : "#33507f", 0.6, 0.2), (i * 2.6 - 0.4) * K, 4.55 * K, 2 * K)); var isik = duz("#fffaf0"); for (i = 0; i < 3; i++) for (j = 0; j < 2; j++) { tavan.add(kutu(1.5 * K, 0.22, 0.75, beyaz, (i * 2.6 + 0.9) * K, 4.2 * K, (-1.9 + j * 2.4) * K)); m = new T.Mesh(new T.PlaneGeometry(1.4 * K, 0.55).rotateX(PI / 2), isik); m.position.set((i * 2.6 + 0.9) * K, 4.2 * K - 0.12, (-1.9 + j * 2.4) * K); s.add(m); [-0.6, 0.6].forEach(function (q) { tavan.add(mil(0.6, 40, aluK, "y", ((i * 2.6 + 0.9 + q) * 100), 440, (-1.9 + j * 2.4) * 100, 8)); }); }
    /* tezgâh: ağaç tabla, çelik ayak, çekmece, mengene, delikli pano */
    var tahta = agac(), bx = 0.55, bz = ARKA + 0.42, b = new T.Group(); b.add(kutu(2.6 * K, 0.18, 0.78 * K, tahta, bx * K, 0.9 * K, bz * K, 0.02));
    [-1.2, 1.2].forEach(function (x) { [-0.3, 0.3].forEach(function (z) { b.add(kutu(0.24, 0.87 * K, 0.24, siyahAlu, (bx + x) * K, 0.435 * K, (bz + z) * K)); }); }); b.add(kutu(2.4 * K, 0.1, 0.6 * K, siyahAlu, bx * K, 0.25 * K, bz * K)); 
    var dol = M("#a92e26", 0.42, 0.25); b.add(kutu(0.72 * K, 0.62 * K, 0.6 * K, dol, (bx + 0.78) * K, 0.56 * K, bz * K, 0.03)); for (i = 0; i < 4; i++) b.add(kutu(0.66 * K, 0.13 * K, 0.06, M("#b8382f", 0.4, 0.25), (bx + 0.78) * K, (0.33 + i * 0.15) * K, (bz + 0.305) * K, 0.015), kutu(0.4 * K, 0.07, 0.07, celik, (bx + 0.78) * K, (0.37 + i * 0.15) * K, (bz + 0.325) * K));
    for (i = 0; i < 3; i++) b.add(put(Q.battery(0.72, 0.68, 0.3, i ? "#a92e26" : "#5190d6"), (bx - 0.9 + i * 0.3) * K, 0.265 * K, bz * K, 0, PI / 2)); /* akü rafı */
    b.add(kutu(0.5, 0.16, 0.6, siyahAlu, (bx - 1) * K, 0.94 * K, (bz + 0.2) * K), kutu(0.36, 0.34, 0.26, aluK, (bx - 1) * K, 0.99 * K, (bz + 0.1) * K, 0.03), kutu(0.36, 0.34, 0.2, aluK, (bx - 1) * K, 0.99 * K, (bz + 0.26) * K, 0.03), mil(0.7, 22, celik, "z", (bx - 1) * 100, 99, (bz + 0.3) * 100, 12), mil(0.35, 16, celik, "x", (bx - 1) * 100, 99, (bz + 0.4) * 100, 8));
    b.add(kutu(0.62, 0.34, 0.42, siyahAlu, (bx - 0.35) * K, 0.965 * K, bz * K, 0.03), kutu(0.5, 0.2, 0.03, duz("#9fc5ad"), (bx - 0.35) * K, 0.98 * K, (bz + 0.054) * K)); /* şarj aleti */
    ["#5190d6", "#fbbf24", "#a92e26", "#9fc5ad"].forEach(function (c, i) { b.add(kutu(0.34, 0.24, 0.5, M(c, 0.5), (bx + 0.35 + i * 0.12) * K, 0.955 * K, (bz - 0.18) * K, 0.02)); });
    var pp = Q.rr(2.4 * K, 1.02 * K, 0.06); for (i = 0; i < 22; i++) for (j = 0; j < 9; j++) Q.hole(pp, (i - 10.5) * 0.105 * K, (j - 4) * 0.105 * K, 0.028); m = Q.plate(pp, 0.05, M("#1d2b47", 0.7), 0.008, 5); m.position.set(bx * K, 1.75 * K, ARKA * K + 0.12); m.receiveShadow = true; b.add(m);
    var az = ARKA * K + 0.19; for (i = 0; i < 6; i++) { var l = (0.34 - i * 0.035) * K, x = (bx - 1.02 + i * 0.13) * K, y = 2.13 * K; /* anahtar takımı */ var u = Q.rr(0.09, l, 0.03), a = Q.plate(u, 0.035, celik, 0.006); a.position.set(x, y - l / 2, az); b.add(a, put(anahtar(0.1 + (6 - i) * 0.008), x, y, az), put(anahtar(0.085 + (6 - i) * 0.007), x, y - l, az, 0, 0, PI)); }
    [[-0.1, "#c23a31"], [0.04, "#fbbf24"], [0.18, "#5190d6"], [0.32, "#c23a31"]].forEach(function (q, i) { b.add(put(E.mesh(new T.CylinderGeometry(0.075, 0.06, 0.44, 10), M(q[1], 0.4)), (bx + q[0]) * K, 2.05 * K, az + 0.04), put(E.mesh(new T.CylinderGeometry(0.022, 0.022, 0.62 - i * 0.07, 8), celik), (bx + q[0]) * K, 2.05 * K - 0.5 + i * 0.03, az + 0.04)); });
    b.add(kutu(0.1, 1.1, 0.08, tahta, (bx + 0.6) * K, 1.85 * K, az + 0.02), kutu(0.52, 0.2, 0.18, celik, (bx + 0.6) * K, 2.0 * K, az + 0.04)); /* çekiç */ b.add(kutu(1.3, 0.34, 0.03, celik, (bx + 0.9) * K, 1.5 * K, az), kutu(0.42, 0.36, 0.12, amber, (bx + 0.73) * K, 1.5 * K, az + 0.02, 0.03)); /* gönye */ b.add(put(E.mesh(new T.TorusGeometry(0.33, 0.045, 8, 32), M("#fb8b24", 0.7)), (bx + 0.98) * K, 2.0 * K, az + 0.03), put(E.mesh(new T.TorusGeometry(0.33, 0.045, 8, 32), kaucuk), (bx + 1.0) * K, 1.98 * K, az + 0.1));
    o.add(b); s.add(leke(3.1 * K, 1.3 * K, bx * K, bz * K, 0.5));
    /* raf: FUEL kasaları ve profil boyları */
    var rx = 3.25, rz = ARKA + 0.32; [-0.65, 0.65].forEach(function (x) { [-0.22, 0.22].forEach(function (z) { o.add(kutu(0.16, 2 * K, 0.16, aluK, (rx + x) * K, 1 * K, (rz + z) * K)); }); }); [0.15, 0.78, 1.4, 1.98].forEach(function (y) { o.add(kutu(1.42 * K, 0.1, 0.52 * K, aluK, rx * K, y * K, rz * K)); });
    [[-0.34, 0.15, 1], [0.34, 0.15, 0], [-0.34, 0.78, 0], [0.34, 0.78, 1], [0.32, 1.4, 1]].forEach(function (q, n) { var kr = M(["#3a4a5e", "#7c2622"][q[2]], 0.6), X = (rx + q[0]) * K, Y = q[1] * K + 0.05, Z = rz * K; o.add(kutu(2.3, 0.07, 1.8, kr, X, Y + 0.04, Z)); [-1, 1].forEach(function (e) { o.add(kutu(2.3, 1, 0.06, kr, X, Y + 0.5, Z + e * 0.88), kutu(0.06, 1, 1.8, kr, X + e * 1.12, Y + 0.5, Z)); }); for (i = 0; i < 9; i++) { m = mesh(new T.SphereGeometry(0.3, 18, 12), topM, X - 0.72 + (i % 3) * 0.7 + Q.rnd(i + n) * 0.06, Y + 0.72 + Q.rnd(i * 3 + n) * 0.22, Z - 0.52 + Math.floor(i / 3) * 0.52); m.castShadow = false; s.add(m); } });
    for (i = 0; i < 5; i++) o.add(put(profil(1.1 * K, 0.2, 0.2, i % 2 ? alu : aluK), (rx - 0.1) * K, 1.98 * K + 0.06 + (i > 2 ? 0.21 : 0), (rz - 0.18 + (i % 3) * 0.1 + (i > 2 ? 0.04 : 0)) * K)); s.add(leke(1.9 * K, 0.95 * K, rx * K, rz * K, 0.5));
    /* top tutan ağ perde */
    t = tuval(64, 64, function (x) { x.strokeStyle = "#dfe6ef"; x.lineWidth = 4; x.strokeRect(0, 0, 64, 64); }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(54, 38); m = new T.Mesh(new T.PlaneGeometry(5.6 * K, 3.8 * K, 56, 1), new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.12, opacity: 0.8, side: T.DoubleSide, roughness: 1 })); var p = m.geometry.attributes.position; for (i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 1.5) * 0.22 + Math.sin(p.getX(i) * 3.7) * 0.07); m.geometry.computeVertexNormals(); m.rotation.y = -PI / 2; m.position.set(SON * K, 2.0 * K, -0.5 * K); s.add(m); o.add(put(mil(2.2, 640, celik, "z", 0, 0, 0, 14), (SON - 0.0) * K, 3.93 * K, -0.5 * K, PI / 2));
    g.add(pis(o)); g.traverse(function (n) { n.receiveShadow = true; }); tavan.traverse(function (n) { n.castShadow = false; }); g.add(pis(tavan)); s.add(g);
  })();
  function anahtar(q) { var h = new T.Shape(), i, n = 24; for (i = 0; i <= n; i++) { var a = PI / 2 + 0.55 + i / n * (2 * PI - 1.1); h[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); } h.lineTo(q * 0.42, 0); h.lineTo(-q * 0.42, 0); h.closePath(); return Q.plate(h, 0.045, celik, 0.006); }
  function agac() { var t = tuval(512, 256, function (x) { x.fillStyle = "#c79f6e"; x.fillRect(0, 0, 512, 256); for (var i = 0; i < 90; i++) { x.strokeStyle = "rgba(" + (Q.rnd(i) > 0.4 ? "110,72,34," : "240,208,160,") + (0.08 + Q.rnd(i + 7) * 0.2).toFixed(2) + ")"; x.lineWidth = 0.6 + Q.rnd(i + 2) * 2.4; var y = Q.rnd(i + 4) * 256; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(150, y + Q.rnd(i) * 18 - 9, 340, y - Q.rnd(i + 1) * 20 + 10, 512, y + 4); x.stroke(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(0.35, 0.35); return M("#ffffff", 0.62, 0, { map: t }); }

  /* ===== Zemindeki şerit metre: 0 noktası atıcının ekseni ===== */
  var metre; (function () {
    var L = 7, t = tuval(4096, 64, function (x, w) { x.fillStyle = "#fbbf24"; x.fillRect(0, 0, w, 64); x.fillStyle = "#12110f"; for (var i = 0; i <= L * 20; i++) { var u = i / (L * 20) * w, k = i % 20 === 0 ? 40 : i % 10 === 0 ? 30 : i % 2 ? 10 : 18; x.fillRect(u - 1.5, 0, i % 20 ? 3 : 7, k); } });
    metre = new T.Group(); var o = mesh(new T.PlaneGeometry(L * K, 0.09 * K).rotateX(-PI / 2), M("#ffffff", 0.6, 0, { map: t }), L * K / 2, 0.03, 0.86 * K); o.castShadow = false; metre.add(o); for (var i = 1; i <= L; i++) { var y = yazi(i + " m", 0.19 * K, "#efedec"); y.rotation.x = -PI / 2; y.position.set(i * K, 0.03, 1.03 * K); metre.add(y); }
    o = E.mesh(new T.CylinderGeometry(0.26, 0.26, 0.2, 28), M("#fbbf24", 0.4), -0.02 * K, 0.1, 0.86 * K); metre.add(o, E.mesh(new T.CylinderGeometry(0.15, 0.15, 0.21, 24), plastik, -0.02 * K, 0.105, 0.86 * K)); s.add(metre);
  })();

  var toplar = [], TOPN = 46; (function () { for (var i = 0; i < TOPN; i++) { var d = new T.Group(), m = new T.Mesh(topG, topM2); m.castShadow = m.receiveShadow = true; d.add(m); d.visible = false; s.add(d); toplar.push({ dis: d, ic: m, bos: true }); } })();
  function topAl() { for (var i = 0; i < TOPN; i++) if (toplar[i].bos) { toplar[i].bos = false; toplar[i].dis.visible = true; toplar[i].dis.scale.set(1, 1, 1); toplar[i].dis.rotation.set(0, 0, 0); toplar[i].ic.quaternion.identity(); return toplar[i]; } return null; }
  function topVer(t) { t.bos = true; t.dis.visible = false; if (t.dis.parent !== s) s.add(t.dis); }

  /* ===== Deneme HUB'ı: takımın kendi yaptığı, tekerlekli; ağız ölçüsü resmî, gövdesi ağaç ===== */
  var hub = new T.Group(), hubIsik = M("#c23a31", 0.42, 0.1, { emissive: E.col("#ff5a4a"), emissiveIntensity: 0 }), hubTut, hubLeke;
  (function () {
    var b = new T.Group(), HY = H.HUB.y * K, a = H.HUB.ic * K, kn = a / Math.cos(PI / 6), len = a * 2 * Math.tan(PI / 6), i, e, t = agac(), ust = 1.2 * K, w = 0.56 * K, panel = M("#e9e6e3", 0.5, 0, { side: T.DoubleSide, envMapIntensity: 0.8 });
    for (i = 0; i < 6; i++) {
      e = new T.Group(); e.add(kutu(0.14, 0.17, len + 0.1, hubIsik, a + 0.07, HY - 0.085, 0, 0.03)); e.rotation.y = -i * PI / 3; hub.add(e);
      e = new T.Group(); e.add(vida("cap", 0.9, [[(a + 0.15) / C, (HY - 0.085) / C, -20], [(a + 0.15) / C, (HY - 0.085) / C, 20]], "x")); var g = new T.BufferGeometry(), a1 = 0.355 * K, y0 = HY - 0.17, y1 = ust + 0.1, h0 = a * Math.tan(PI / 6), h1 = a1 * Math.tan(PI / 6); g.setAttribute("position", new T.Float32BufferAttribute([a, y0, h0, a, y0, -h0, a1, y1, -h1, a, y0, h0, a1, y1, -h1, a1, y1, h1], 3)); g.setAttribute("uv", new T.Float32BufferAttribute(new Array(12).fill(0), 2)); g.computeVertexNormals(); e.add(mesh(g, panel)); e.rotation.y = -i * PI / 3; hub.add(e); e.children[1].castShadow = true;
      e = new T.Group(); e.add(kutu(0.16, 0.2, 0.2, siyahAlu, kn + 0.06, HY - 0.09, 0, 0.02)); e.rotation.y = -(i + 0.5) * PI / 3; b.add(e);
    }
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (q) { b.add(put(profil(0.2, ust - 0.35, 0.2), q[0] * w, 0.35, q[1] * w)); var A = new T.Vector3(q[0] * w, ust, q[1] * w), an = Math.atan2(q[1], q[0]), kb = Math.round((an / (PI / 3)) - 0.5) + 0.5, B = new T.Vector3(Math.cos(kb * PI / 3) * kn, HY - 0.16, Math.sin(kb * PI / 3) * kn), y = B.clone().sub(A), d = mesh(new T.CylinderGeometry(0.06, 0.06, y.length(), 14), aluK); d.position.copy(A).addScaledVector(y, 0.5); d.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), y.normalize()); b.add(d);
      b.add(kutu(0.26, 0.05, 0.26, celik, q[0] * w, 0.33, q[1] * w), kutu(0.2, 0.18, 0.05, celik, q[0] * w - 0.03, 0.24, q[1] * w + 0.08), kutu(0.2, 0.18, 0.05, celik, q[0] * w - 0.03, 0.24, q[1] * w - 0.08), put(Q.rod(0.155, 0.1, kaucuk, "z", 24), q[0] * w - 0.05, 0.155, q[1] * w, PI / 2), put(Q.rod(0.08, 0.115, celik, "z", 16), q[0] * w - 0.05, 0.155, q[1] * w, PI / 2)); });
    [0.45, ust - 0.1].forEach(function (y) { [-1, 1].forEach(function (k) { b.add(put(profil(2 * w - 0.2, 0.2, 0.2), 0, y, k * w), put(profil(0.2, 0.2, 2 * w - 0.2), k * w, y, 0)); }); });
    var yan = Q.rr(2 * w - 0.24, ust - 0.78, 0.04); [[0, 1, 0], [0, -1, PI], [1, 0, PI / 2]].forEach(function (q) { var o = Q.plate(yan, 0.07, t, 0.01); put(o, q[0] * w, ust / 2 + 0.17, q[1] * w, 0, q[2]); b.add(o); });
    var on = Q.rr(2 * w - 0.24, ust - 0.78, 0.04), dl = new T.Path(); dl.moveTo(-1.2, -1.85); dl.lineTo(-1.2, -0.6); dl.quadraticCurveTo(-1.2, -0.3, -0.9, -0.3); dl.lineTo(0.9, -0.3); dl.quadraticCurveTo(1.2, -0.3, 1.2, -0.6); dl.lineTo(1.2, -1.85); dl.closePath(); on.holes.push(dl); var o = Q.plate(on, 0.07, t, 0.01); put(o, -w, ust / 2 + 0.17, 0, 0, -PI / 2); b.add(o); /* önde topun geri çıktığı ağız */
    b.add(kutu(2 * w - 0.3, 0.04, 2 * w - 0.3, M("#17171b", 0.9), 0, ust / 2 + 0.6, 0), put(kutu(2.1, 0.06, 2.3, t, 0, 0, 0), -w + 0.55, 0.92, 0, 0, 0, 0.32)); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (q) { b.add(vida("btn", 1, [[(w + 0.05) * -1 / C, (ust / 2 + 0.17 + q[0] * (ust / 2 - 0.55)) / C, q[1] * 44]], "-x"), vida("btn", 1, [[q[1] * 44, (ust / 2 + 0.17 + q[0] * (ust / 2 - 0.55)) / C, (w + 0.05) / C]], "z")); });
    var y = yazi("HUB", 0.62, "#7a5228"); y.position.set(0, ust * 0.62, w + 0.05); hub.add(y); hubTut = G(put(Q.rod(0.055, 1.5, kirmizi, "x", 18), 0, 0, 0.26, 0, 0, PI / 2), kutu(0.09, 0.09, 0.26, siyahAlu, -0.6, 0, 0.13), kutu(0.09, 0.09, 0.26, siyahAlu, 0.6, 0, 0.13)); hubTut.position.set(0, ust - 0.02, w + 0.1); hub.add(hubTut);
    hub.add(pis(b)); hubLeke = leke(1.7 * K, 1.7 * K, 0, 0, 0.55); hub.add(hubLeke); s.add(hub);
  })();
  function hubKoy(x, z) { hub.position.set(x * K, 0, z * K); }

  /* ===== Atıcı ===== */
  var at = new T.Group(), tar = new T.Group(), mk = new T.Group(), araba = new T.Group(), taretG = new T.Group(); s.add(at); at.add(tar, araba); tar.add(mk, taretG); mk.position.y = H.ORNEK.mil * K;
  var pleksi = new T.MeshStandardMaterial({ color: E.col("#cfe0f2"), roughness: 0.08, metalness: 0, transparent: true, opacity: 0.14, depthWrite: false, envMapIntensity: 1.6 }), kenarM = M("#b9d2ea", 0.2, 0, { transparent: true, opacity: 0.55 });
  var p = {}; /* oynar parçalar */
  function tekerlek(rr, en, renk) { /* sırtı çizgili kauçuk, delikli göbek */
    var g = new T.Group(), n = 28, q = new T.Shape(), i, a; for (i = 0; i < n * 2; i++) { a = i / n * PI; var y = (i % 2 ? rr : rr - 0.28) * C, b0 = a - PI / n * 0.36, b1 = a + PI / n * 0.36; q[i ? "lineTo" : "moveTo"](Math.cos(b0) * y, Math.sin(b0) * y); q.lineTo(Math.cos(b1) * y, Math.sin(b1) * y); } q.closePath(); Q.hole(q, 0, 0, rr * 0.7 * C); g.add(Q.plate(q, en * C, renk || kaucuk, 0.004));
    var h = new T.Shape(); h.absarc(0, 0, rr * 0.71 * C, 0, 2 * PI, false); for (i = 0; i < 5; i++) { a = i / 5 * 2 * PI; Q.hole(h, Math.cos(a) * rr * 0.47 * C, Math.sin(a) * rr * 0.47 * C, rr * 0.13 * C); } g.add(Q.plate(h, en * 0.8 * C, alu, 0.004, 24), put(E.mesh(new T.BoxGeometry(rr * 0.5 * C, 0.05 * C + 0.02, 0.01), kirmizi), rr * 0.3 * C, 0, en * 0.4 * C + 0.006)); return g;
  }
  /* Kadran: hem hedefi ayarlayan halka hem gerçek hızı gösteren ibre */
  function kadran(rr, enCok, adim, son) {
    var g = new T.Group(), A0 = 225 * PI / 180, SP = 270 * PI / 180, tx, c = document.createElement("canvas"); c.width = c.height = 512; tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; tx.anisotropy = 8;
    function ciz(gizli, isaret) { var x = c.getContext("2d"), i, a, n = enCok / adim; x.clearRect(0, 0, 512, 512); x.fillStyle = "#141518"; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill(); x.strokeStyle = "#efedec"; x.fillStyle = "#efedec"; x.lineCap = "round"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "600 " + (rr > 7 ? 54 : 58) + "px 'IBM Plex Sans',sans-serif"; if (gizli) { x.lineWidth = 10; x.beginPath(); x.arc(256, 256, 214, -A0, -A0 + SP); x.stroke(); } else for (i = 0; i <= n * 5; i++) { a = A0 - SP * i / (n * 5); if (i % 5 === 0) { x.lineWidth = 9; cizgi(x, a, 190, 226); x.fillText(String(i / 5 * adim / son).replace(".", ","), 256 + Math.cos(a) * 146, 256 - Math.sin(a) * 146); } else { x.lineWidth = 4; cizgi(x, a, 206, 224); } } if (isaret != null) { a = A0 - SP * H.kis(isaret / enCok, 0, 1); x.strokeStyle = "#9fc5ad"; x.lineWidth = 18; cizgi(x, a, 178, 236); } tx.needsUpdate = true; }
    function cizgi(x, a, r0, r1) { x.beginPath(); x.moveTo(256 + Math.cos(a) * r0, 256 - Math.sin(a) * r0); x.lineTo(256 + Math.cos(a) * r1, 256 - Math.sin(a) * r1); x.stroke(); }
    var yuz = new T.Mesh(new T.CircleGeometry(rr * C, 64), new T.MeshStandardMaterial({ map: tx, roughness: 0.55, transparent: true })); yuz.position.z = 0.012; g.add(torna([[0, -0.8], [rr + 0.5, -0.8], [rr + 0.7, -0.5], [rr + 0.7, 0.25], [rr + 0.3, 0.35], [rr, 0.2]], alu, "z", 56), yuz);
    var ibre = new T.Group(), b = Q.plate(sekil([[-1.4, -0.28], [rr * 0.72, -0.1], [rr * 0.72, 0.1], [-1.4, 0.28]]), 0.012, M("#fbbf24", 0.4, 0, { emissive: E.col("#fbbf24"), emissiveIntensity: 0.55 }), 0.002); b.position.z = 0.045; ibre.add(b, mil(0.75, 0.9, siyahAlu, "z", 0, 0, 1.1, 20)); g.add(ibre);
    var kol = new T.Group(); kol.add(put(Q.plate(sekil([[rr - 0.9, 0], [rr + 0.6, -0.75], [rr + 0.6, 0.75]]), 0.03, kirmizi, 0.004), 0, 0, 0.04), torna([[0, -0.6], [1.25, -0.6], [1.45, -0.3], [1.45, 1.1], [1.2, 1.4], [0, 1.4]], kirmizi, "z", 28, rr + 1.6, 0, 0.6)); for (var i = 0; i < 10; i++) { var a = i / 10 * 2 * PI; kol.add(mil(0.16, 1.6, bordo, "z", rr + 1.6 + Math.cos(a) * 1.42, Math.sin(a) * 1.42, 1, 6)); } g.add(kol); ciz();
    g.userData = { ibre: ibre, kol: kol, ciz: ciz, enCok: enCok, rr: rr, aci: function (v) { return A0 - SP * H.kis(v / enCok, 0, 1); }, deger: function (a) { var u = (A0 - a) / SP; while (u < -1 / 6) u += 4 / 3; while (u > 7 / 6) u -= 4 / 3; return H.kis(u, 0, 1) * enCok; } }; return g;
  }
  var VOLAN = [21, -17, 12.5], KADR = 8.2;
  (function () {
    var i, b = new T.Group(), kay = new T.Group(), R0 = 20.08, W = 8.1;
    /* yan plakalar: arkadaki alüminyum, öndeki pleksi */
    function plaka() { var q = sekil([[-22.5, -40], [17, -40], [27, -24], [27, -11], [15, -3], [9, 7], [0, 8.6], [-6.5, 4], [-7.2, -8], [-16.8, -8], [-22.5, -12]]); del(q, 0, 0, 3.4); del(q, 21, -17, 2.4); [[-13, -33, 3.2], [-3.5, -31, 4.6], [9, -29.5, 5.6], [3.4, -15.5, 4.6], [11.5, -10.5, 2.6]].forEach(function (h) { del(q, h[0], h[1], h[2]); }); return q; }
    var ark = Q.plate(plaka(), 0.6 * C, alu, 0.006, 24); ark.position.z = -W * C - 0.012; ark.castShadow = ark.receiveShadow = true; b.add(ark);
    var on = new T.Mesh(new T.ExtrudeGeometry(plaka(), { depth: 0.55 * C, bevelEnabled: false, curveSegments: 24 }), [pleksi, kenarM]); on.position.z = W * C; on.renderOrder = 6; mk.add(on);
    [[-20.5, -38], [14.5, -38], [24.5, -23], [-20.5, -14], [6.4, 4.5]].forEach(function (q) { b.add(mil(0.75, 2 * W, aluK, "z", q[0], q[1], 0, 14), vida("cap", 0.62, [[q[0], q[1], W + 0.6]], "z"), vida("nut", 0.62, [[q[0], q[1], -W - 0.7]], "-z")); });
    b.add(kc(41, 0.6, 18, alu, -2.5, -40.3, 0)); vidaAlt(b);
    /* besleme kanalı: arka kılavuz, ön kılavuz, besleyici tekerlek */
    [-5.6, 5.6].forEach(function (z) { b.add(kc(0.5, 30, 1.5, beyaz, -20.6, -24, z), kc(0.5, 21, 1.5, beyaz, -4.85, -21, z)); }); [-34, -22, -12.5].forEach(function (y) { b.add(kc(0.7, 1.2, 16, siyahAlu, -21.2, y, 0)); }); [-29, -16].forEach(function (y) { b.add(kc(0.7, 1.2, 16, siyahAlu, -4.3, y, 0)); });
    p.bes = new T.Group(); [-3.4, 3.4].forEach(function (z) { p.bes.add(put(tekerlek(3.6, 2.6, yesil), 0, 0, z * C)); }); p.bes.add(mil(0.6, 19, celik, "z", 0, 0, 0, 6)); p.bes.position.set(-1.6 * C, -34.6 * C, 0); mk.add(p.bes); p.kadB = kadran(4.8, 8, 2, 1); p.kadB.position.set(-1.6 * C, -34.6 * C, 11.4 * C); mk.add(p.kadB); b.add(put(Q.motor(2.6 * C, 5.4 * C, { fins: 20, wires: 0 }), -1.6 * C, -34.6 * C, -11.6 * C, 0, PI));
    /* volan: motor arkada, diskler önde, kayışla atıcı miline bağlı */
    b.add(put(Q.motor(3 * C, 7.6 * C, { fins: 30 }), VOLAN[0] * C, VOLAN[1] * C, -13 * C, 0, PI), mil(0.65, 27, celik, "z", VOLAN[0], VOLAN[1], -1.5, 6));
    p.volan = new T.Group(); p.diskler = []; for (i = 0; i < 4; i++) { var d = new T.Group(), q = new T.Shape(); q.absarc(0, 0, 6.6 * C, 0, 2 * PI, false); for (var j = 0; j < 6; j++) Q.hole(q, Math.cos(j / 3 * PI) * 4.1 * C, Math.sin(j / 3 * PI) * 4.1 * C, 1.15 * C); d.add(Q.plate(q, 1.1 * C, M("#b98a4a", 0.3, 0.85), 0.006, 40), vida("cap", 0.35, [[2, 0, 0.5], [-2, 0, 0.5]], "z")); d.position.z = (5.4 - i * 1.5) * C; p.volan.add(d); p.diskler.push(d); }
    p.volan.add(torna([[0, -1], [1.9, -1], [1.9, 9.5], [0, 9.5]], alu, "z", 20, 0, 0, -1)); p.volan.position.set(VOLAN[0] * C, VOLAN[1] * C, 0); mk.add(p.volan);
    p.kad = kadran(KADR, 5500, 1000, 1000); p.kad.position.set(VOLAN[0] * C, VOLAN[1] * C, VOLAN[2] * C); mk.add(p.kad); b.add(mil(1.6, 3.6, siyahAlu, "z", VOLAN[0], VOLAN[1], 10.2, 20));
    [[-1, -1], [1, -1], [1, 1]].forEach(function (k) { b.add(mil(0.42, 3.4, celik, "z", VOLAN[0] + k[0] * 4.4, VOLAN[1] + k[1] * 4.4 + (k[1] > 0 ? -3 : 0), 10.4, 10)); });
    /* tekerlek taşıyıcı: vidayla kapağa yaklaşır */
    p.mil = new T.Group(); [-3.7, 3.7].forEach(function (z) { p.mil.add(put(tekerlek(5.08, 4.4), 0, 0, z * C)); }); p.mil.add(mil(0.65, 21, celik, "z", 0, 0, 0, 6), mil(1.5, 1.2, siyahAlu, "z", 0, 0, -9.7, 24)); kay.add(p.mil);
    var yt = Q.rr(4.6 * C, 4.6 * C, 0.8 * C); [-1, 1].forEach(function (k) { var o = put(Q.plate(Q.hole(yt.clone(), 0, 0, 1.7 * C), 1.1 * C, siyahAlu, 0.006), 0, 0, k * (W + 1.2) * C, 0, 0, 150 * PI / 180); kay.add(o, put(Q.bearing(1.7 * C, 1 * C, "z"), 0, 0, k * (W + 1.5) * C, k * PI / 2)); });
    p.vida = new T.Group(); var vg = new T.Group(); vg.add(mil(0.42, 11, celik, "x", 7, 0, 0, 12), torna([[0, 0], [2.1, 0], [2.3, 0.3], [2.3, 1.9], [2.1, 2.2], [0, 2.2]], kirmizi, "x", 30, 12.2, 0, 0)); for (i = 0; i < 14; i++) vg.add(mil(0.16, 2, bordo, "x", 13.3, Math.cos(i / 7 * PI) * 2.26, Math.sin(i / 7 * PI) * 2.26, 6)); p.vida.add(vg); p.vidaIc = vg; p.vida.rotation.z = -30 * PI / 180; p.vida.position.z = (W + 1.2) * C; kay.add(p.vida); b.add(put(kc(2, 3.4, 1.9, siyahAlu, 0, 0, 0), 8.2 * C * Math.cos(PI / 6), -8.2 * C * Math.sin(PI / 6), (W + 1.2) * C, 0, 0, -PI / 6)); p.kay = kay; mk.add(kay);
    /* kayış */
    p.kayis = new T.Mesh(new T.BufferGeometry(), kaucuk); p.kayis.castShadow = true; mk.add(p.kayis); b.add(mil(1.7, 1.4, siyahAlu, "z", VOLAN[0], VOLAN[1], -9.7, 24));
    /* atış kapağı: iki yanak, saydam sac, ucunda kırmızı tutamak; açı 0'ken çıkış ucu +x ekseninde */
    var kp = p.kapak = new T.Group(), kb = new T.Group(), Y0 = 0, Y1 = 78 * PI / 180, sacG = new T.CylinderGeometry((R0 + 0.15) * C, (R0 + 0.15) * C, 15.6 * C, 48, 1, true, 0, Y1).rotateX(PI / 2), sacM = new T.MeshStandardMaterial({ color: E.col("#dfe9f4"), roughness: 0.16, metalness: 0, transparent: true, opacity: 0.32, side: T.DoubleSide, depthWrite: false, envMapIntensity: 1.5 }); sacG.rotateZ(PI / 2 - 0); /* silindir +y'den başlar */ var sm = new T.Mesh(sacG, sacM); sm.renderOrder = 4; p.sac = sm; kp.add(sm);
    [-1, 1].forEach(function (k) { var z = k * 7.95 * C; kb.add(put(halkaDilim(R0 + 0.2, R0 + 1.9, Y0, Y1, siyahAlu, 0.6), 0, 0, z)); });
    [-1, 1].forEach(function (k) { var z = k * (W + 2.5); [0.13, 1.2].forEach(function (a) { kb.add(put(kc(R0 - 1.4, 1.5, 0.45, alu, (R0 + 3) / 2, 0, 0), Math.cos(a) * (R0 + 2.6) / 2 * C, Math.sin(a) * (R0 + 2.6) / 2 * C, z * C, 0, 0, a)); }); kb.add(put(halkaDilim(2, 3.6, 0, 1.34, alu, 0.45), 0, 0, z * C), put(halkaDilim(R0 + 0.2, R0 + 2, 0.06, 1.28, alu, 0.45), 0, 0, z * C), vida("btn", 0.5, [0.13, 1.2].map(function (a) { return [Math.cos(a) * (R0 + 1.1), Math.sin(a) * (R0 + 1.1), z + 0.25]; }), "z")); [0.13, 1.2].forEach(function (a) { kb.add(mil(0.5, 2.3, aluK, "z", Math.cos(a) * (R0 + 1.1), Math.sin(a) * (R0 + 1.1), k * (W + 1.2), 10)); }); });
    [0.03, 0.5, 1.0, 1.33].forEach(function (a) { kb.add(mil(0.55, 16, aluK, "z", Math.cos(a) * (R0 + 1.05), Math.sin(a) * (R0 + 1.05), 0, 12)); });
    kb.add(put(kc(1.6, 1.3, 27, siyahAlu, 0, 0, 0), (R0 + 1.6) * C, 0.6 * C, 2.2 * C)); p.tutamak = torna([[0, 0], [1.25, 0], [1.5, 0.35], [1.35, 2.5], [1.5, 4.6], [1.25, 5], [0, 5]], kirmizi, "z", 26, R0 + 1.6, 0.6, 12.5); kp.add(pis(kb), p.tutamak); mk.add(kp);
    /* üst tekerlek: kapağın ucuna takılır */
    p.ust = new T.Group(); var ub = new T.Group(); p.ustMil = new T.Group(); [-3.7, 3.7].forEach(function (z) { p.ustMil.add(put(tekerlek(5.08, 4.4, M("#3b4d66", 0.9)), 0, 0, z * C)); }); p.ustMil.add(mil(0.65, 22, celik, "z", 0, 0, 0, 6)); [-1, 1].forEach(function (k) { ub.add(put(kc(9, 3, 0.6, siyahAlu, 0, 0, 0), -3.4 * C, 0, k * (W + 1.7) * C), put(Q.bearing(1.6 * C, 1 * C, "z"), 0, 0, k * (W + 2) * C, k * PI / 2)); }); ub.add(put(Q.motor(2.6 * C, 6 * C, { fins: 24, wires: 0 }), 0, 0, -14 * C, 0, PI)); p.kadU = kadran(5.6, 5500, 1000, 1000); p.kadU.position.z = 12 * C; p.ust.add(pis(ub), p.ustMil, p.kadU); mk.add(p.ust);
    /* şarjör: toplar eğik raydan iner */
    var sj = new T.Group(); [-4.6, 4.6].forEach(function (z) { sj.add(put(mil(0.7, 56, celik, "x", 0, 0, 0, 14), -48 * C, -24 * C, z * C, 0, 0, -PI / 2 - 0.2)); }); [-8.4, 8.4].forEach(function (z) { sj.add(put(mil(0.45, 54, celik, "x", 0, 0, 0, 10), -48 * C, -15.3 * C, z * C, 0, 0, -PI / 2 - 0.2)); }); [-30, -50, -70].forEach(function (x) { var y = -31 + (-x - 12.6) * 0.203; sj.add(put(mil(0.45, 18, celik, "z", 0, 0, 0, 10), x * C, (y - 0.6) * C, 0, PI / 2)); [-8.4, 8.4].forEach(function (z) { sj.add(mil(0.45, 9.4, celik, "y", x, y + 4.2, z, 10)); }); }); p.sarjor = pis(sj); mk.add(p.sarjor); sj = new T.Group(); [-5, 5].forEach(function (z) { sj.add(mil(0.8, 41, aluK, "y", -66, -39.5, z, 14)); }); sj.add(kc(3, 1.4, 16, siyahAlu, -66, -59.5, 0)); p.sarjorAyak = pis(sj); mk.add(p.sarjorAyak);
    mk.add(pis(b)); [ark, b].forEach(function (o) { o.traverse(function (n) { if (n.isMesh) n.castShadow = n.receiveShadow = true; }); });
  })();
  function vidaAlt(b) { b.add(vida("hex", 0.6, [[-20, -40, 6], [-20, -40, -6], [14, -40, 6], [14, -40, -6]].map(function (q) { return [q[0], -40, q[2]]; }), "y")); }

  /* taret: dişli halka ve kırmızı kol */
  (function () {
    var g = Q.plate((function () { var q = new T.Shape(), n = 96, i; for (i = 0; i < n * 2; i++) { var a = i / n * PI, y = (i % 4 < 2 ? 27.2 : 26.2) * C; q[i ? "lineTo" : "moveTo"](Math.cos(a) * y, Math.sin(a) * y); } q.closePath(); Q.hole(q, 0, 0, 20.5 * C); return q; })(), 1.2 * C, alu, 0.006, 48); g.rotation.x = PI / 2; g.position.y = 21.2 * C; g.castShadow = g.receiveShadow = true; taretG.add(g, kc(4, 0.7, 40, siyahAlu, 14, 21.9, 0), kc(4, 0.7, 40, siyahAlu, -15, 21.9, 0));
    p.taretTut = G(kc(3, 1.2, 12, siyahAlu, 0, 21.6, 30), torna([[0, 0], [1.9, 0], [2.2, 0.4], [2, 3], [2.2, 5.6], [1.9, 6], [0, 6]], kirmizi, "y", 28, 0, 22, 35)); taretG.add(p.taretTut);
  })();
  /* tekerlekli deneme arabası: profil şasi, akü, Systemcore, kablo */
  (function () {
    var b = new T.Group(), i; [-19, 19].forEach(function (z) { b.add(put(profil(74 * C, 4 * C, 4 * C), -14 * C, 12 * C, z * C)); }); [-49, 21].forEach(function (x) { b.add(put(profil(4 * C, 4 * C, 34 * C), x * C, 12 * C, 0)); }); b.add(kc(70, 0.6, 42, siyahAlu, -14, 16.4, 0));
    [[-47, 17], [-47, -17], [19, 17], [19, -17]].forEach(function (q) { b.add(kc(6, 0.8, 6, celik, q[0], 11.4, q[1]), kc(4, 5.5, 0.5, celik, q[0] - 0.8, 8.4, q[1] + 1.8), kc(4, 5.5, 0.5, celik, q[0] - 0.8, 8.4, q[1] - 1.8), mil(4.6, 2.6, kaucuk, "z", q[0] - 1.4, 4.7, q[1], 28), mil(2.3, 2.9, aluK, "z", q[0] - 1.4, 4.7, q[1], 20)); });
    [[-24, 15], [-24, -15], [24, 15], [24, -15]].forEach(function (q) { b.add(mil(1, 4, aluK, "y", q[0] * 0.9, 18.6, q[1], 12)); }); b.add(torna([[20.5, 0], [27.4, 0], [27.4, 1], [20.5, 1]], siyahAlu, "y", 56, 0, 19.6, 0));
    b.add(put(Q.battery(18 * C, 15 * C, 7.6 * C, "#a92e26"), -41 * C, 16.8 * C, 9 * C, 0, PI / 2)); var sc = Models.systemcore ? Models.systemcore() : null; if (sc) { sc.scale.setScalar(0.17); sc.position.set(-35 * C, 16.8 * C, -10 * C); araba.add(sc); }
    [["#c23a31", 0.44], ["#141214", 0.28]].forEach(function (q) { b.add(Q.cable([[-1.62, 1.3, q[1]], [-1.4, 1.36, q[1]], [-1.24, 1.1, q[1] + 0.02], [-1.12, 0.74, q[1]], [-0.7, 0.72, q[1] - 0.05]], 0.03, q[0], 40)); });
    araba.add(pis(b), leke(1.15 * K, 0.75 * K, -0.12 * K, 0, 0.7)); araba.traverse(function (n) { if (n.isMesh && !n.material.transparent) n.castShadow = n.receiveShadow = true; });
  })();
  /* robot: hareketli atışta arabanın yerine geçer; o görevde yüklenir */
  var robot = null, robotG = new T.Group(), mods = []; at.add(robotG); robotG.visible = false;
  function robotKur() { robot = ROBOT.robot(); var q = robot.userData.parts; ["shooter", "hopper", "intake", "climb"].forEach(function (k) { if (q[k]) q[k].visible = false; }); mods = robot.userData.mods; robotG.add(robot, leke(1.25 * K, 1.25 * K, 0, 0, 0.7), G(kc(58, 0.6, 50, siyahAlu, 0, 19, 0), torna([[20.5, 0], [27.4, 0], [27.4, 1], [20.5, 1]], siyahAlu, "y", 56, 0, 19.6, 0))); }

  /* ===== Duruma göre parçalar ===== */
  var don = { w: 0, wu: 0, b: 0 };
  function kayisCiz(e) { /* iki kasnağın dış teğeti */
    var A = [e[0], e[1], 1.75], B = [VOLAN[0], VOLAN[1], 1.95], a = Math.atan2(B[1] - A[1], B[0] - A[0]), d = Math.hypot(B[0] - A[0], B[1] - A[1]), f = Math.acos((A[2] - B[2]) / d), pts = [], i, q; for (i = 0; i <= 14; i++) { q = a + f + (2 * PI - 2 * f) * i / 14; pts.push([A[0] + Math.cos(q) * A[2], A[1] + Math.sin(q) * A[2]]); } for (i = 0; i <= 14; i++) { q = a - f + 2 * f * i / 14; pts.push([B[0] + Math.cos(q) * B[2], B[1] + Math.sin(q) * B[2]]); }
    var P = [], n = pts.length, z0 = -10.2, z1 = -9.2; for (i = 0; i < n; i++) { var u = pts[i], v = pts[(i + 1) % n]; [[u, z0], [v, z0], [v, z1], [u, z0], [v, z1], [u, z1]].forEach(function (k) { P.push(k[0][0] * C, k[0][1] * C, k[1] * C); }); } var g = p.kayis.geometry; g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); kaucuk.side = T.DoubleSide;
  }
  var sonSik = -1;
  function ayarla(D) { /* D: {ay, a, yon, bes} */
    var ay = D.ay, e = [H.KY[0] * ay.sik * 100, H.KY[1] * ay.sik * 100]; if (sonSik !== ay.sik) { sonSik = ay.sik; p.kay.position.set(e[0] * C, e[1] * C, 0); kayisCiz(e); p.vidaIc.rotation.x = ay.sik * 900; }
    p.kapak.rotation.z = (90 + ay.aci) * PI / 180; tar.rotation.y = -D.yon * PI / 180; p.diskler.forEach(function (d, i) { d.visible = i < (ay.disk || 0); });
    var u = p.kad.userData; u.kol.rotation.z = u.aci(ay.rpm); u.ibre.rotation.z = u.aci(D.a.w * H.RPM);
    p.kadB.visible = !!D.besAc; if (D.besAc) { u = p.kadB.userData; u.kol.rotation.z = u.ibre.rotation.z = u.aci(D.bes); }
    p.ust.visible = ay.ust != null; p.sac.visible = true; if (ay.ust != null) { var q = (90 + ay.aci) * PI / 180, R = 10.16 + 15; p.ust.position.set(Math.cos(q) * R * C, Math.sin(q) * R * C, 0); u = p.kadU.userData; u.kol.rotation.z = u.aci(ay.ust); u.ibre.rotation.z = u.aci(D.a.wu * H.RPM); }
  }
  function dondur(a, dt, yavas, bes) { /* gerçek hız göz için fazla: hızlıyken görünen dönüş sınırlanır, yavaş çekimde gerçektir */
    var L = yavas ? 1e9 : 17; don.w -= Math.min(a.w * dt, L * dt * H.kis(a.w / 80, 0, 1)); don.wu += Math.min(a.wu * dt, L * dt * H.kis(a.wu / 80, 0, 1)); don.b += bes * dt; p.mil.rotation.z = don.w; p.volan.rotation.z = don.w; p.ustMil.rotation.z = don.wu; p.bes.rotation.z = -don.b;
  }

  var gri = M("#6f6b72", 0.45, 0.6), griK = M("#504c53", 0.5, 0.6), TUT = { kapak: p.tutamak, volan: p.kad.userData.kol, ust: p.kadU.userData.kol, sik: p.vidaIc, taret: p.taretTut, bes: p.kadB.userData.kol, hub: hubTut };
  function tut(id, on) { /* kırmızı olan oynar */ TUT[id].traverse(function (o) { if (!o.isMesh) return; if (!o.userData.asil) o.userData.asil = o.material; var a = o.userData.asil; o.material = on ? a : a === kirmizi ? gri : a === bordo ? griK : a; }); }

  /* ===== Topun atıcı içindeki yeri: yerel cm → dünya ===== */
  var v1 = new T.Vector3(), q1 = new T.Quaternion(), ZE = new T.Vector3(0, 0, 1);
  function icTop(t, x, y, don_, ez) { /* x, y: m; ez: {a: normal açısı, k: sıkışma oranı} */ if (t.dis.parent !== mk) mk.add(t.dis); t.dis.position.set(x * K, y * K, 0); if (ez && ez.k > 0.001) { t.dis.rotation.z = ez.a; t.dis.scale.set(1 - ez.k, 1 + ez.k * 0.45, 1 + ez.k * 0.35); t.ic.rotation.set(0, 0, don_ - ez.a); } else { t.dis.rotation.z = 0; t.dis.scale.set(1, 1, 1); t.ic.rotation.set(0, 0, don_); } }
  function disTop(t, b, dt) { if (t.dis.parent !== s) { t.dis.getWorldQuaternion(q1); t.ic.quaternion.premultiply(q1); s.add(t.dis); t.dis.rotation.set(0, 0, 0); } t.dis.scale.set(1, 1, 1); t.dis.position.set(b.x * K, b.y * K, b.z * K); if (b.w && dt) { v1.set(b.ex[0], b.ex[1], b.ex[2]); q1.setFromAxisAngle(v1, H.kis(b.w * dt, -0.5, 0.5)); t.ic.quaternion.premultiply(q1); } }

  /* ===== İz: havada kalan ince ray ===== */
  var izler = [], IZ = { iyi: "#9fc5ad", kotu: "#ea6565", yeni: "#ffffff" };
  function izBasla() { var g = new T.BufferGeometry(), N = 90, o = new T.Mesh(g, duz(IZ.yeni, { transparent: true, opacity: 0.95, depthWrite: false })); g.setAttribute("position", new T.BufferAttribute(new Float32Array(N * 6 * 3), 3)); var ix = [], i, j; for (i = 0; i < N - 1; i++) for (j = 0; j < 6; j++) { var a = i * 6 + j, b = i * 6 + (j + 1) % 6; ix.push(a, b, a + 6, b, b + 6, a + 6); } g.setIndex(ix); g.setDrawRange(0, 0); o.frustumCulled = false; o.renderOrder = 7; o.userData = { n: 0, N: N, son: null, k: 1 }; s.add(o); izler.push(o); if (izler.length > 40) { s.remove(izler[0]); izler[0].geometry.dispose(); izler.shift(); } return o; }
  function izEkle(o, x, y, z, zorla) { var u = o.userData, P = o.geometry.attributes.position, e = u.son; if (u.n >= u.N) return; if (e && !zorla && Math.hypot(e[0] - x, e[1] - y, e[2] - z) < 0.085) return; var d = e ? [x - e[0], y - e[1], z - e[2]] : [1, 1, 0], l = Math.hypot(d[0], d[1], d[2]) || 1, i, yan = Math.hypot(d[0], d[2]) || 1, A = [-d[2] / yan, 0, d[0] / yan], B = [-d[1] / l * d[0] / yan, yan / l, -d[1] / l * d[2] / yan], R = (0.0045 + 0.0011 * Math.hypot(x, z)) * K; for (i = 0; i < 6; i++) { var c = Math.cos(i / 3 * PI) * R, q = Math.sin(i / 3 * PI) * R; P.setXYZ(u.n * 6 + i, x * K + A[0] * c + B[0] * q, y * K + B[1] * q, z * K + A[2] * c + B[2] * q); } u.n++; u.son = [x, y, z]; P.needsUpdate = true; o.geometry.setDrawRange(0, Math.max(0, u.n - 1) * 36); }
  function izBitti(o, iyi) { o.material.color.copy(E.col(iyi ? IZ.iyi : IZ.kotu)); izler.forEach(function (q, i) { var y = izler.length - 1 - i; q.material.opacity = y === 0 ? 0.95 : y < 12 ? 0.5 : 0.28; }); }
  function izSil() { izler.forEach(function (o) { s.remove(o); o.geometry.dispose(); o.material.dispose(); }); izler = []; }

  /* ağız düzleminde düşme yeri */
  var isN = 0, isaret = new T.InstancedMesh(new T.CylinderGeometry(0.075, 0.075, 0.03, 20), duz("#ffffff"), 60); isaret.count = 0; isaret.frustumCulled = false; hub.add(isaret); var m4 = new T.Matrix4();
  function isaretKoy(x, z) { m4.makeTranslation(x * K, (H.HUB.y + 0.004) * K, z * K); isaret.setMatrixAt(isN++ % 60, m4); isaret.count = Math.min(isN, 60); isaret.instanceMatrix.needsUpdate = true; }
  function isaretSil() { isN = 0; isaret.count = 0; }

  /* kayan tekerlekten kopan kauçuk tozu */
  var toz = [], tozM = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: lekeT, transparent: true, opacity: 0.55, depthWrite: false }), 60); tozM.frustumCulled = false; tozM.count = 0; tozM.renderOrder = 8; mk.add(tozM); var o3 = new T.Object3D();
  function tozAt(x, y, vx, vy) { if (toz.length < 60) toz.push({ x: x, y: y, z: (Math.random() - 0.5) * 0.4, vx: vx + (Math.random() - 0.5) * 0.4, vy: vy + (Math.random() - 0.5) * 0.4, o: 0, s: 0.5 + Math.random() * 0.4 }); }
  function tozTik(dt) { toz = toz.filter(function (t) { t.o += dt; t.x += t.vx * dt; t.y += t.vy * dt; t.vx *= 0.95; t.vy = t.vy * 0.95 + 0.3 * dt; return t.o < t.s; }); tozM.count = toz.length; toz.forEach(function (t, i) { var k = t.o / t.s; o3.position.set(t.x, t.y, t.z + 0.2); o3.scale.setScalar(0.1 + k * 0.32); o3.updateMatrix(); tozM.setMatrixAt(i, o3.matrix); }); tozM.instanceMatrix.needsUpdate = true; return toz.length > 0; }

  /* ===== Engel ve kiriş ===== */
  var engG = new T.Group(); s.add(engG);
  function engel(e) {
    while (engG.children.length) engG.remove(engG.children[0]); if (!e) return; var g = new T.Group(), i, h = e.y * K, en = 1.7 * K;
    if (e.tur === "duvar") { [-1, 1].forEach(function (k) { g.add(put(profil(0.2, h - 0.1, 0.2), 0, 0.05, k * en / 2), kutu(1.9, 0.16, 0.3, siyahAlu, 0, 0.08, k * en / 2), put(kutu(0.12, 1.5, 0.12, aluK, 0, 0, 0), 0.34, 0.66, k * en / 2, 0, 0, 0.5)); }); g.add(kutu(0.2, 0.2, en + 0.2, kirmizi, 0, h - 0.1, 0)); var pn = Q.plate(Q.rr(en - 0.2, h - 1.1, 0.03), 0.06, pleksi.clone(), 0.006); pn.material.opacity = 0.3; pn.material.color.copy(E.col("#9ec2e8")); put(pn, 0, (h - 0.2) / 2 + 0.35, 0, 0, PI / 2); pn.castShadow = false; pn.renderOrder = 3; engG.add(pn); g.add(kutu(0.16, 0.16, en, aluK, 0, 0.72, 0)); engG.add(leke(2.4, en + 1, 0, 0, 0.5)); }
    else { g.add(kutu(0.42, 0.06, 2.9 * K, kirmizi, 0, h + 0.03, 0), kutu(0.42, 0.06, 2.9 * K, kirmizi, 0, h + 0.77, 0), kutu(0.1, 0.72, 2.9 * K, kirmizi, 0, h + 0.4, 0)); [-1.2, 1.2].forEach(function (z) { g.add(mil(0.9, (4.4 - e.y) * 100, celik, "y", 0, (4.4 + e.y) * 50 + 10, z * 100, 10)); }); for (i = 0; i < 6; i++) g.add(vida("hex", 1.1, [[4, e.y * 100 + 10, -120 + i * 48]], "x")); var at_ = tuval(64, 64, function (x) { x.strokeStyle = "#dfe6ef"; x.lineWidth = 4; x.strokeRect(0, 0, 64, 64); }), ab = (4.3 - e.y - 0.2) * K; at_.wrapS = at_.wrapT = T.RepeatWrapping; at_.repeat.set(28, Math.round(ab / K * 10)); var ag = new T.Mesh(new T.PlaneGeometry(2.8 * K, ab).rotateY(-PI / 2), new T.MeshStandardMaterial({ map: at_, transparent: true, alphaTest: 0.12, opacity: 0.8, side: T.DoubleSide, roughness: 1 })); ag.position.set(0, h + 0.8 + ab / 2, 0); engG.add(ag); }
    engG.add(pis(g)); engG.position.x = e.x * K;
  }

  /* ===== Hız okları (hareketli atış): robotun hızı, tarenin yönü, ikisinin toplamı ===== */
  var oklar = new T.Group(), OK = {}; [["arac", "#5190d6"], ["atis", "#fbbf24"], ["top", "#ffffff"]].forEach(function (q, i) { var g = new T.Group(), m = duz(q[1]), a = new T.Mesh(new T.PlaneGeometry(1, 0.24).rotateX(-PI / 2).translate(0.5, 0, 0), m), b = new T.Mesh(new T.CircleGeometry(0.42, 3).rotateX(-PI / 2), m); a.renderOrder = b.renderOrder = 9 + i; a.position.y = b.position.y = i * 0.012; g.add(a, b); oklar.add(g); OK[q[0]] = { g: g, a: a, b: b }; }); oklar.visible = false; oklar.position.y = 0.012 * K; s.add(oklar); /* atışın yapılacağı noktadan çıkar, yerde durur */
  function okKoy(o, x0, z0, x, z) { var l = Math.hypot(x, z) * 2.1; o.g.visible = l > 0.15; o.g.position.set(x0 * 2.1, 0, z0 * 2.1); o.g.rotation.y = -Math.atan2(z, x); o.a.scale.x = Math.max(0.01, l - 0.3); o.b.position.x = l - 0.28; }
  function vektor(v, a) { oklar.visible = !!v; if (!v) return; okKoy(OK.atis, 0, 0, a.x, a.z); okKoy(OK.arac, a.x, a.z, v.x, v.z); okKoy(OK.top, 0, 0, v.x + a.x, v.z + a.z); }

  /* ===== Kamera ===== */
  var W = 1, HH = 1, kon = new T.Vector3(), bak = new T.Vector3(), kon2 = new T.Vector3(), bak2 = new T.Vector3(), yk = 0, YK = 0, ilk = true, alan = { ust: 0, alt: 0 };
  function olc(w, h, ust, alt) { W = w; HH = h; alan.ust = ust; alan.alt = alt; r.setPixelRatio(AKICI.oran(innerWidth, innerHeight)); r.setSize(w, h, false); kam.aspect = w / h; ilk = true; }
  /* Atıcı, HUB ağzı ve yayın tepesi ekrana sığacak en yakın yer aranır; sonuç mesafe ve ekran biçimi değişince yenilenir. */
  var yerler = {};
  function yerAra(hx, hz, u, uc, eng) {
    var key = [Math.round(hx * 5), Math.round(hz * 4), u, W, HH, alan.ust, alan.alt, uc, eng && eng.y].join(); if (yerler[key]) return yerler[key]; hx = Math.round(hx * 5) / 5; hz = Math.round(hz * 4) / 4;
    var dik = W / HH < 0.8, P = [[dik ? -0.32 : -0.36, 0.18, 0.1], [dik ? -0.3 : -0.33, 0.95, 0], [0.33, 0.2, 0.14], [0.1, 0.98, 0.1], [hx - 0.5, 1.83, hz], [hx + (dik ? 0.18 : 0.12), 1.84, hz + 0.5], [hx, 1.5, hz - 0.5], [hx * 0.62, uc ? 3.15 : 2.4, hz * 0.62]], tv = Math.tan(kam.fov * PI / 360), th = tv * W / HH, en = null, enS = 1e9, x, z, y = dik ? 1.5 : 1.16, k; if (u) P.push([0, 0.2, u], [0, 0.2, -u]); if (u >= 0.5) y = 1.75; if (eng) P.push([eng.x, eng.y + (eng.tur === "kiris" ? 0.45 : 0.05), 0.5], [eng.x, eng.y, -0.7]);
    for (x = -3; x <= 1.4; x += 0.1) for (z = 0.7; z <= 6; z += 0.1) { if (x < 0 && -x / z > (dik ? 1.3 : 0.8)) continue; var m = 1e9, M_ = -1e9, bas = Math.hypot(x, z); if (bas > enS) continue; P.forEach(function (q) { var a = Math.atan2(q[0] - x, z - q[2]); m = Math.min(m, a); M_ = Math.max(M_, a); }); if (M_ - m > 2.4) continue;
      for (k = 0.42; k <= 0.58; k += 0.04) { var ya = m + (M_ - m) * k, l = 1e9, r_ = -1e9, t = 1e9, b = -1e9, ok = true, c = Math.cos(ya), s_ = Math.sin(ya); P.forEach(function (q) { var dx = q[0] - x, dz = q[2] - z, f = dx * s_ - dz * c, g = dx * c + dz * s_; if (f < 0.25) { ok = false; return; } l = Math.min(l, g / f); r_ = Math.max(r_, g / f); t = Math.min(t, (q[1] - y) / f); b = Math.max(b, (q[1] - y) / f); }); if (!ok) continue; if (l < -th * 0.96 || r_ > th * 0.98) continue; if (b - t > 2 * tv * (1 - (alan.ust + alan.alt) / HH)) continue; enS = bas; en = [x, y, z, ya, (t + b) / 2]; break; } }
    return yerler[key] = en || [-0.6, y, 5, 0.5, 0];
  }
  /* D: {hd, hhz, uzak, yakin} */
  function kamera(D, dt) {
    var a = W / HH, dik = a < 0.8, ax = at.position.x / K, az = at.position.z / K; kam.fov = dik ? 68 : HH < 480 ? 52 : 58; var q = yerAra(D.kd * Math.cos(D.khz) - ax, D.kd * Math.sin(D.khz) - az, D.uzak || 0, E.calm || D.ucus, D.engel), l = 2; kon2.set(ax + q[0], q[1], az + q[2]); bak2.set(kon2.x + Math.sin(q[3]) * l, kon2.y + q[4] * l, kon2.z - Math.cos(q[3]) * l);
    YK += ((D.yakin && !E.calm ? 1 : 0) - YK) * Math.min(1, dt * 7); if (Math.abs(YK - (D.yakin && !E.calm ? 1 : 0)) < 0.002) YK = D.yakin && !E.calm ? 1 : 0; yk = YK * YK * (3 - 2 * YK);
    if (yk > 0) { kon2.lerp(new T.Vector3(ax - (dik ? 0.35 : 0.05), 0.92, az + (dik ? 0.86 : 0.8)), yk * 0.9); bak2.lerp(new T.Vector3(ax + (dik ? 0 : 0.03), 0.62, az), yk * 0.9); }
    var f = ilk ? 1 : Math.min(1, dt * (yk > 0 ? 14 : 5)); ilk = false; kon.lerp(kon2, f); bak.lerp(bak2, f); kam.position.set(kon.x * K, kon.y * K, kon.z * K); kam.lookAt(bak.x * K, bak.y * K, bak.z * K); kam.setViewOffset(W, HH, 0, (alan.alt - alan.ust) / 2, W, HH); kam.updateProjectionMatrix(); kam.updateMatrixWorld(); return kon.distanceTo(kon2) > 0.002 || YK > 0 && YK < 1;
  }
  function ekran(v) { v.project(kam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * HH, v.z]; }
  function yerel(x, y, z) { return ekran(mk.localToWorld(new T.Vector3(x * C, y * C, z * C))); } /* atıcı içi cm → ekran */
  function dunya(x, y, z) { return ekran(new T.Vector3(x * K, y * K, z * K)); }
  var isin = new T.Raycaster(), duzlem = new T.Plane(), nn = new T.Vector3(), nk = new T.Vector3();
  function isinla(x, y) { isin.setFromCamera({ x: x / W * 2 - 1, y: 1 - y / HH * 2 }, kam); return isin.ray; }
  function yanDuzlem(x, y, z) { /* atıcının yan düzleminde yerel cm */ mk.updateMatrixWorld(); nn.set(0, 0, 1).transformDirection(mk.matrixWorld); nk.set(0, 0, z * C).applyMatrix4(mk.matrixWorld); duzlem.setFromNormalAndCoplanarPoint(nn, nk); var q = isinla(x, y).intersectPlane(duzlem, new T.Vector3()); if (!q) return null; mk.worldToLocal(q); return [q.x / C, q.y / C]; }
  function yerDuzlem(x, y, h) { duzlem.set(nn.set(0, 1, 0), -h * K); var q = isinla(x, y).intersectPlane(duzlem, new T.Vector3()); return q ? [q.x / K, q.z / K] : null; }
  function hubVar(x, y) { return isinla(x, y).intersectsBox(new T.Box3(new T.Vector3(hub.position.x - 2.4, 0, hub.position.z - 2.4), new T.Vector3(hub.position.x + 2.4, 7.4, hub.position.z + 2.4))); }
  function ciz() { r.shadowMap.needsUpdate = true; r.render(s, kam); }

  return { K: K, C: C, p: p, at: at, hub: hub, araba: araba, robotG: robotG, robotKur: robotKur, robotVar: function () { return !!robot; }, mods: function () { return mods; }, metre: metre, taretG: taretG, VOLAN: VOLAN, KADR: KADR, hubIsik: hubIsik, hubKoy: hubKoy, ayarla: ayarla, tut: tut, dondur: dondur, topAl: topAl, topVer: topVer, icTop: icTop, disTop: disTop, izBasla: izBasla, izEkle: izEkle, izBitti: izBitti, izSil: izSil, isaretKoy: isaretKoy, isaretSil: isaretSil, tozAt: tozAt, tozTik: tozTik, engel: engel, vektor: vektor, olc: olc, kamera: kamera, yerel: yerel, dunya: dunya, yanDuzlem: yanDuzlem, yerDuzlem: yerDuzlem, hubVar: hubVar, ciz: ciz, r: r, s: s, kam: kam, SON: SON, ARKA: ARKA };
})();
