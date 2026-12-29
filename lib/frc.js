/* Gerçek FRC ölçülerinde şematik robot. 1 birim = 25 cm; ileri yönü +x, zemin y=0. Hiçbir takımın CAD'i değildir. */
(function () {
  "use strict";
  var T = THREE, E = EP, Q = Parts, C = E.C, PI = Math.PI, group = E.group, mesh = E.mesh, S = 1.08;
  var dark = Q.plastic("#2e2b2c"), alu = Q.alu("#b9b7b9"), alu2 = Q.alu("#8f8d90"), rub = Q.rubber(), poly = new T.MeshBasicMaterial({ color: E.col("#a9bccb"), transparent: true, opacity: 0.13, depthWrite: false, side: T.DoubleSide });
  /* takımın ayarı (marka.js); dosya yoksa ya da renk bozuksa Spatium'unki */
  var MK = window.MARKA || {}; function renk(h, y) { return /^#[0-9a-f]{6}$/i.test(h) ? h : y; }
  var TAMPON = renk(MK.tampon, C.red), VURGU = renk(MK.vurgu, C.amber), AD = String(MK.ad || "Spatium").trim(), YAZI; AD = AD === "Spatium" ? "SPATIUM" : AD.toLocaleUpperCase("tr"); YAZI = String(MK.no || AD);
  function put(o, x, y, z, rx, ry, rz) { o.position.set(x, y, z); if (arguments.length > 4) o.rotation.set(rx || 0, ry || 0, rz || 0); return o; } /* Parts.put dönüşü sıfırlar, bu korur */
  function cyl(r, l, m, ax, seg) { return Q.rod(r, l, m, ax || "y", seg || 24); }
  function clear(w, h, d, x, y, z, rz) { /* polikarbonat: dolgu çok soluk, kenarı çizgi */
    var g = new T.BoxGeometry(w, h, d), o = group(new T.Mesh(g, poly), new T.LineSegments(new T.EdgesGeometry(g), new T.LineBasicMaterial({ color: E.col("#c9d6e0") })));
    o.children.forEach(function (c) { c.layers.set(1); }); return put(o, x, y, z, 0, 0, rz || 0);
  }
  /* Evolvent dişli çark; r0 ve r1 alt ve üst uçtaki BÖLÜM yarıçapı, farklıysa konik dişli olur. Ekseni y, tabanı y=0, diş 0 +x yönünde.
     İki çark aynı modülde (2r/n), merkez uzaklığı r + r ve açısı es() ile verilirse dişler kavrar. */
  function cog(n, r0, r1, h, m) {
    var L = Math.hypot(h, r0 - r1), c = h / L, e = (r0 - r1) / L, M = 2 * r0 / n, R = r0 / c, rb = R * Math.cos(PI / 9), y = [], P = [], I = [], i, j, k, N; /* R: sırt konisindeki eşdeğer düz dişli; taban dairesi rb'nin altı oyulur, az dişlide eşin tepesi oraya girer */
    function inv(q) { var a = q > rb ? Math.acos(rb / q) : 0; return Math.tan(a) - a; }
    [-1.2, -0.75, -0.3, 0, 0.45, 0.9].forEach(function (u) { var q = R + u * M; y.push([u * M, (PI / 2 / n * c * 0.94 + inv(R) - inv(q)) * q / (r0 + u * M * c) - Math.max(0, rb - q) * 0.35 / (r0 + u * M * c)]); });
    y = y.map(function (q) { return [q[0], -q[1]]; }).concat(y.slice().reverse()); N = n * y.length;
    [[r0, 0, 1], [r1, h, r1 / r0]].forEach(function (u) { for (i = 0; i < n; i++) y.forEach(function (q) { var a = i / n * 2 * PI + q[1], d = u[0] + q[0] * u[2] * c; P.push(Math.cos(a) * d, u[1] + q[0] * u[2] * e, -Math.sin(a) * d); }); });
    P.push(0, P[1], 0, 0, P[N * 3 + 1], 0); for (i = 0; i < N; i++) { j = (i + 1) % N; k = N; I.push(i, j, j + k, i, j + k, i + k, 2 * N, j, i, 2 * N + 1, i + k, j + k); }
    var g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return group(mesh(E.smooth(g), m));
  }
  function es(a, na, nb, yon) { return yon + PI + PI / nb - (a - yon) * na / nb; } /* A'nın açısına göre B'nin açısı: ters döner, dişi boşluğa gelir. yon: A'dan B'ye, x'ten -z'ye doğru */
  function tri(L, r) { /* swerve üst sacı: dik köşesi dışa bakan üçgen, içi boşaltılmış */
    var s = new T.Shape(); s.moveTo(L, L); s.lineTo(-L * 0.75, L); s.lineTo(-L * 0.95, L * 0.72); s.lineTo(L * 0.72, -L * 0.95); s.lineTo(L, -L * 0.75); s.closePath(); return Q.hole(s, 0.02, 0.02, r);
  }
  /* Dış köşesi (+x, +z) yönünde; steer: dönen çatal, wheel: teker. Alttan üste üç dişli düzlemi: yön halkası 48 ve pinyonu 14, aktarma 24-14, tahrik 48-14; tekerde konik 15-45.
     Hepsi şematik, dönüşleri bağlı: teker ya da çatal çevrilince userData.don() çağrılır. */
  function swerve() {
    var g = new T.Group(), top = new T.Group(), motors = new T.Group(), steer = new T.Group(), wheel = new T.Group(), p = Q.plate(tri(0.34, 0.1), 0.03, alu), st = Q.steel(), MY = [[-0.12, 0.225], [0.225, -0.12]], D = Math.hypot(0.12, 0.225), r14 = D * 14 / 62, r48 = D * 48 / 62, A = 0.1411, BR = 0.105, pim = [], mil, orta, i;
    var c5 = [[0.29, 0.29], [0.03, 0.29], [0.29, 0.03], [-0.275, 0.27], [0.27, -0.275]]; p.rotation.x = PI / 2; top.add(put(group(p), 0, 0.595, 0), Q.bolts("cap", 0.018, c5.map(function (c) { return [c[0], 0.61, c[1]]; }), "y")); c5.forEach(function (c) { top.add(put(cyl(0.018, 0.138, alu2), c[0], 0.511, c[1])); });
    MY.forEach(function (c, i) { var m = Q.motor(0.115, 0.3, { wires: 0 }); m.rotation.x = PI / 2; motors.add(put(group(m), c[0], 0.78, c[1])); pim.push(put(Q.bake(group(cog(14, r14, r14, 0.031, st), put(cyl(0.017, i ? 0.05 : 0.15, st), 0, i ? 0.035 : 0.085, 0))), c[0], i ? 0.522 : 0.447, c[1])); });
    orta = put(Q.bake(group(cog(24, A * 24 / 38, A * 24 / 38, 0.03, st), put(cog(48, r48, r48, 0.035, alu2), 0, 0.033, 0), put(cyl(0.03, 0.12, st), 0, 0.06, 0))), 0, 0.487, 0);
    steer.add(put(cog(48, r48, r48, 0.035, alu2), 0, 0.445, 0)); [-0.125, 0.195].forEach(function (z) { steer.add(put(Q.plate(Q.hole(Q.rr(0.16, 0.385, 0.06), 0, -0.0525, 0.035), 0.025, alu), 0, 0.2525, z)); }); Q.bake(steer); Q.bake(top); Q.bake(motors);
    mil = put(Q.bake(group(cog(15, BR * 0.7 / 3, BR / 3, BR * 0.3, st), put(cyl(0.016, 0.24, st), 0, 0.12, 0), put(cog(14, A * 14 / 38, A * 14 / 38, 0.03, st), 0, 0.2135, 0))), 0, 0.2 + BR * 0.7, A); /* koni tepeleri aks üstünde (0; 0,2; A) noktasında buluşur */
    var w = new T.Group(); w.add(Q.lathe([[0.03, -0.075], [0.15, -0.075], [0.16, -0.06], [0.16, 0.06], [0.15, 0.075], [0.03, 0.075]], alu, 32, "z"), Q.lathe([[0.16, -0.075], [0.195, -0.07], [0.2, -0.05], [0.2, 0.05], [0.195, 0.07], [0.16, 0.075]], rub, 32, "z"), put(cyl(0.03, 0.37, st, "z", 6), 0, 0, 0.035), put(cyl(0.07, 0.03, alu, "z"), 0, 0, 0.088));
    for (i = 0; i < 20; i++) { var t = mesh(new T.BoxGeometry(0.012, 0.13, 0.03), rub), h = group(put(t, 0.2, 0, 0, PI / 2 + 0.3 * (i % 2 ? 1 : -1))); h.rotation.z = i / 20 * 2 * PI; w.add(h); }
    var b = cog(45, BR, BR * 0.7, BR * 0.1, st); b.rotation.x = PI / 2; w.add(put(group(b), 0, 0, A - BR / 3)); wheel.add(Q.bake(w)); wheel.position.y = 0.2; steer.add(wheel, mil);
    function don() { var s = steer.rotation.y, a = PI / 2 + PI / 15 + 3 * (wheel.rotation.z - PI / 2), o = es(a, 14, 24, PI / 2) + s; mil.rotation.y = a; orta.rotation.y = o; pim.forEach(function (q, i) { q.rotation.y = es(i ? o : s, 48, 14, Math.atan2(-MY[i][1], MY[i][0])); }); }
    don(); g.add(top, motors, steer, orta, pim[0], pim[1]); g.userData = { top: top, motors: motors, steer: steer, wheel: wheel, don: don, disli: { yon: pim[0], tahrik: pim[1], orta: orta, mil: mil } }; return g;
  }
  function number(txt) { /* verilmezse takımın numarası, o da yoksa adı; uzun yazı sığacak kadar küçülür */
    txt = txt || YAZI; var c = document.createElement("canvas"); c.width = 512; c.height = 160; var x = c.getContext("2d"), t = E.col(TAMPON), f = function (b) { x.font = "600 " + b + "px 'IBM Plex Sans',sans-serif"; }; f(150); f(Math.min(150, 150 * 500 / x.measureText(txt).width)); x.fillStyle = 0.2126 * t.r + 0.7152 * t.g + 0.0722 * t.b > 0.3 ? C.bg : C.ink; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 256, 86);
    var o = new T.Mesh(new T.PlaneGeometry(1.3, 0.406), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true })); o.material.map.encoding = T.sRGBEncoding; o.layers.set(1); return o;
  }
  function sponsor(ad) {
    var c = document.createElement("canvas"), x = c.getContext("2d"), h = 512 / Math.max(3, ad.length), o; c.width = 700; c.height = 512; x.fillStyle = C.ink; x.textAlign = "center"; x.textBaseline = "middle";
    ad.forEach(function (t, i) { var f = function (b) { x.font = "600 " + b + "px 'IBM Plex Sans',sans-serif"; }; f(h * 0.7); f(Math.min(h * 0.7, h * 0.7 * 680 / x.measureText(t).width)); x.fillText(t, 350, 256 + (i - (ad.length - 1) / 2) * h); });
    o = new T.Mesh(new T.PlaneGeometry(1.2, 0.878), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true })); o.material.map.encoding = T.sRGBEncoding; o.layers.set(1); return o;
  }
  function bumper() { /* üç kenar ve ön köşeler; önde intake için açıklık */
    var o = 1.76, i = 1.42, q = 0.2, a = 0.86, s = new T.Shape(), g = new T.Group();
    s.moveTo(i, a); s.lineTo(o, a); s.lineTo(o, o - q); s.quadraticCurveTo(o, o, o - q, o); s.lineTo(-o + q, o); s.quadraticCurveTo(-o, o, -o, o - q); s.lineTo(-o, -o + q); s.quadraticCurveTo(-o, -o, -o + q, -o); s.lineTo(o - q, -o); s.quadraticCurveTo(o, -o, o, -o + q); s.lineTo(o, -a); s.lineTo(i, -a); s.lineTo(i, -i); s.lineTo(-i, -i); s.lineTo(-i, i); s.lineTo(i, i); s.closePath();
    var e = new T.ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.07, bevelOffset: -0.06, bevelSegments: 4, curveSegments: 10 }); e.rotateX(PI / 2); e.translate(0, 0.43, 0);
    g.add(mesh(E.smooth(e, 0.5), Q.fabric(TAMPON)));
    [[0, 1], [0, -1], [-1, 0]].forEach(function (d) { g.add(put(number(), d[0] * (o + 0.004), 0.25, d[1] * (o + 0.004), 0, d[0] ? -PI / 2 : d[1] > 0 ? 0 : PI)); });
    g.position.y = 0.2; return g;
  }
  function frame() {
    var g = new T.Group(), y = 0.24;
    [1, -1].forEach(function (k) { g.add(put(Q.tube(2.8, 0.2, 0.1, { c: "#b9b7b9", p: 0.17 }), 0, y, k * 1.35), put(Q.tube(0.1, 0.2, 2.6, { c: "#b9b7b9", p: 0.17 }), k * 1.35, y, 0)); });
    var s = new T.Shape(), a = 1.33, b = 0.72, i, j; [[a, b], [b, b], [b, a], [-b, a], [-b, b], [-a, b], [-a, -b], [-b, -b], [-b, -a], [b, -a], [b, -b], [a, -b]].forEach(function (p, n) { if (n) s.lineTo(p[0], p[1]); else s.moveTo(p[0], p[1]); }); s.closePath();
    for (i = -9; i < 10; i++) for (j = -9; j < 10; j++) { var x = i * 0.135, z = j * 0.135; if (Math.abs(x) < 0.68 || Math.abs(z) < 0.68) Q.hole(s, x, z, 0.035); }
    var pan = Q.plate(s, 0.02, Q.alu("#77757a"), 0, 6); pan.rotation.x = PI / 2; g.add(put(group(pan), 0, y - 0.02, 0)); return Q.bake(g);
  }
  function electronics() {
    var g = new T.Group(), b = new T.Group(), y = 0.235, box = function (w, h, d, c) { return Q.box(w, h, d, Q.plastic(c || "#2e2b2c")); }, i;
    b.add(put(Q.battery(0.7, 0.62, 0.32, C.red), -0.95, y, 0, 0, PI / 2), put(Q.panel(1, 0.52, 0.12), 0.05, y, -0.42), put(Q.radio(0.34, 0.07, 0.26), 0.95, y, 0.3), put(group(box(0.26, 0.14, 0.2), put(box(0.12, 0.05, 0.08, C.bar), 0, 0.14, 0)), -0.45, y, 0.95));
    b.add(put(group(Q.box(0.62, 0.11, 0.5, Q.alu("#77757a")), put(box(0.56, 0.02, 0.44), 0, 0.11, 0), put(box(0.5, 0.05, 0.06, "#e6e2e2"), 0, 0.12, 0.17), put(box(0.36, 0.05, 0.06, C.amber), -0.05, 0.12, -0.17)), 0.1, y, 0.42));
    for (i = 0; i < 4; i++) b.add(put(group(box(0.2, 0.08, 0.3, "#3b383a"), put(box(0.12, 0.02, 0.2, "#8f8d90"), 0, 0.08, 0)), 0.72 + (i % 2) * 0.27, y, -0.55 + (i > 1 ? 0.42 : 0)));
    /* güç yolu: akü → main breaker → PDH → Systemcore, motor controller, radio */
    var h = y + 0.05, W = [
      ["#d8433f", 0.028, [[-0.85, 0.86, 0.19], [-0.6, 0.85, 0.5], [-0.5, 0.55, 0.8], [-0.45, h, 0.88]]], ["#d8433f", 0.028, [[-0.32, h, 0.92], [-0.15, h, 0.8], [-0.35, h, 0.2], [-0.42, h + 0.05, -0.3]]], ["#1d1a1a", 0.028, [[-0.85, 0.86, -0.19], [-0.62, 0.8, -0.35], [-0.5, h, -0.5], [-0.42, h + 0.05, -0.5]]],
      ["#d8433f", 0.014, [[0, h + 0.05, -0.18], [-0.06, h, 0], [0, h, 0.12], [0.02, h + 0.05, 0.2]]], ["#d8433f", 0.014, [[0.5, h + 0.05, -0.4], [0.6, h, -0.42], [0.72, h, -0.4]]], ["#d8433f", 0.014, [[0.4, h + 0.05, -0.18], [0.7, h, 0.12], [0.88, h, 0.2]]], [C.amber, 0.012, [[0.41, h + 0.05, 0.4], [0.62, h, 0.3], [0.7, h, -0.05], [0.85, h, -0.14]]]
    ], flow = [];
    W.forEach(function (w) { b.add(Q.cable(w[2], w[1], w[0], 28)); if (w[0] === "#d8433f") flow.push(new T.CatmullRomCurve3(w[2].map(function (p) { return new T.Vector3(p[0], p[1] + w[1], p[2]); }))); });
    g.add(Q.bake(b)); g.userData.flow = flow; return g;
  }
  function hopper() {
    var g = new T.Group(), b = new T.Group(), ball = new T.IcosahedronGeometry(0.28, 3), y = Q.plastic(C.amber), i, balls = new T.Group();
    [1, -1].forEach(function (k) { [[1.12, 0.627], [-0.25, 0.44]].forEach(function (q) { b.add(put(Q.tube(0.08, 1.79 - q[1], 0.08, { c: "#b9b7b9", p: 0.17 }), q[0], q[1], k * 1.24)); }); b.add(put(Q.tube(1.45, 0.08, 0.08, { c: "#b9b7b9", p: 0.17 }), 0.435, 1.78, k * 1.24)); });
    b.add(put(Q.tube(0.08, 0.08, 2.4, { c: "#b9b7b9", p: 0.17 }), -0.25, 1.78, 0)); g.add(Q.bake(b));
    g.add(clear(1.36, 1, 0.02, 0.425, 1.28, 1.175), clear(1.36, 1, 0.02, 0.425, 1.28, -1.175), clear(0.02, 1, 2.36, -0.2, 1.28, 0), clear(0.02, 0.5, 2.36, 1.12, 1.5, 0), clear(1.36, 0.02, 2.36, 0.45, 0.8, 0, 0.06));
    var ad = (MK.sponsorlar || []).slice(0, 6); if (ad.length) [1, -1].forEach(function (k) { g.add(put(sponsor(ad), 0.425, 1.28, k * 1.19, 0, k > 0 ? 0 : PI)); }); /* yan polikarbonatın üstünde düz yazı */
    for (i = 0; i < 10; i++) { var o = mesh(ball, y, 0.12 + (i % 2) * 0.58 + (i > 7 ? 0.28 : 0), i > 7 ? 1.55 : 1.1 + (i % 2) * 0.03, i > 7 ? (i - 9) * 0.62 : (Math.floor(i / 2) - 1.5) * 0.59); balls.add(o); }
    g.add(balls); return g;
  }
  function shooter() { /* sabit kule ve dönen taret */
    var g = new T.Group(), b = new T.Group(), t = new T.Group(), head = new T.Group(), y = 1.42, i;
    [1, -1].forEach(function (k) { [-0.55, -1.3].forEach(function (x) { b.add(put(Q.tube(0.1, y - 0.46, 0.1, { c: "#b9b7b9", p: 0.17 }), x, 0.44, k * 0.5)); }); });
    var s = Q.hole(Q.rr(0.95, 1.15, 0.12), 0, 0, 0.27), pl = Q.plate(s, 0.03, alu); pl.rotation.x = PI / 2; b.add(put(group(pl), -0.92, y, 0), Q.bolts("cap", 0.02, Q.corners(0.42, 0.52, 0).map(function (c) { return [c[0] - 0.92, y + 0.02, c[2]]; }), "y"));
    b.add(put(cyl(0.07, 0.05, dark), -1.28, y + 0.03, 0.42)); i = put(cog(14, 0.09625, 0.09625, 0.06, Q.steel()), -0.92, y + 0.02, -0.53625); i.rotation.y = es(0, 64, 14, PI / 2); b.add(i, put(group(put(Q.motor(0.115, 0.3, { wires: 0 }), 0, 0, 0, -PI / 2)), -0.92, y - 0.185, -0.53625)); g.add(Q.bake(b)); /* taret halkasını (64 diş) çeviren pinyon */
    var side = new T.Shape(); side.moveTo(-0.38, 0); side.lineTo(0.36, 0); side.lineTo(0.42, 0.34); side.quadraticCurveTo(0.4, 0.86, 0, 0.9); side.quadraticCurveTo(-0.42, 0.84, -0.42, 0.4); side.closePath(); Q.hole(side, 0, 0.45, 0.05); [[-0.23, 0.17], [0.2, 0.15], [-0.25, 0.62], [0.23, 0.62]].forEach(function (p) { Q.hole(side, p[0], p[1], 0.075); });
    t.add(cog(64, 0.44, 0.44, 0.06, alu2)); [1, -1].forEach(function (k) { t.add(put(Q.plate(side, 0.03, alu), 0, 0.06, k * 0.33), Q.bolts("cap", 0.017, Q.circle(6, 0.09, k * 0.35).map(function (p) { return [p[0], p[1] + 0.51, p[2]]; }), k > 0 ? "z" : "-z")); });
    var hood = new T.CylinderGeometry(0.42, 0.42, 0.62, 28, 1, true, PI * 0.95, PI * 0.8); hood.rotateX(PI / 2); var hm = alu.clone(); hm.side = T.DoubleSide; var kapak = group(mesh(hood, hm)); kapak.position.y = 0.51; head.add(kapak); t.add(put(group(put(Q.motor(0.115, 0.4, { wires: 0 }), 0, 0, 0)), -0.18, 0.28, 0.56), put(Q.tube(0.08, 0.08, 0.62, { c: "#8f8d90", p: 0.17 }), 0.33, 0.1, 0)); Q.bake(t);
    head.add(t); var fly = new T.Group(), f = new T.Group(); for (i = -1; i < 2; i++) f.add(put(Q.lathe([[0.05, -0.05], [0.2, -0.05], [0.21, -0.03], [0.21, 0.03], [0.2, 0.05], [0.05, 0.05]], i ? rub : Q.plastic(VURGU), 28, "z"), 0, 0, i * 0.17)); f.add(cyl(0.035, 0.76, Q.steel(), "z", 6)); for (i = 0; i < 5; i++) f.add(put(cyl(0.022, 0.46, dark, "z", 8), Math.cos(i * 1.257) * 0.13, Math.sin(i * 1.257) * 0.13, 0)); fly.add(Q.bake(f)); fly.position.y = 0.51; head.add(fly);
    head.position.set(-0.92, y + 0.02, 0); g.add(head);
    var lamp = mesh(new T.SphereGeometry(0.075, 18, 12), E.glow(Q.plastic(C.amber), C.amber, 0.7), -1.28, y + 0.1, 0.42); g.add(lamp); g.userData = { head: head, fly: fly, kapak: kapak, rsl: lamp }; return g;
  }
  function intake() { /* bumperın üstünden öne inen intake; ekseni şasinin üst ön kenarında */
    var g = new T.Group(), b = new T.Group(), s = new T.Shape(), rolls = [], pts = [[0, 0.12], [-0.1, 0], [0, -0.12], [0.75, -0.62], [1.05, -0.62], [1.12, -0.42], [0.95, -0.3], [0.55, 0.02]];
    pts.forEach(function (p, i) { if (i) s.lineTo(p[0], p[1]); else s.moveTo(p[0], p[1]); }); s.closePath(); Q.hole(s, 0, 0, 0.04); [[0.3, -0.1, 0.075], [0.55, -0.24, 0.075], [0.8, -0.42, 0.06]].forEach(function (h) { Q.hole(s, h[0], h[1], h[2]); });
    [1, -1].forEach(function (k) { b.add(put(Q.plate(s, 0.035, Q.alu(VURGU)), 0, 0, k * 0.78), Q.bolts("cap", 0.02, [[0.98, -0.5, k * 0.8], [0.62, -0.34, k * 0.8], [0.12, 0.04, k * 0.8]], k > 0 ? "z" : "-z")); });
    b.add(cyl(0.04, 1.7, Q.steel(), "z", 6), put(cyl(0.05, 1.54, alu, "z"), 0.5, -0.06, 0), put(Q.motor(0.1, 0.32, { wires: 0 }), 0.25, 0.12, 0.6)); g.add(Q.bake(b));
    [[0.96, -0.5], [0.66, -0.44]].forEach(function (p) { var r = new T.Group(), q = new T.Group(); q.add(cyl(0.03, 1.55, Q.steel(), "z", 6)); for (var i = 0; i < 9; i++) q.add(put(Q.lathe([[0.03, -0.06], [0.11, -0.06], [0.125, -0.04], [0.125, 0.04], [0.11, 0.06], [0.03, 0.06]], i % 2 ? rub : dark, 20, "z"), 0, 0, (i - 4) * 0.165)); r.add(Q.bake(q)); r.position.set(p[0], p[1], 0); rolls.push(r); g.add(r); });
    g.position.set(1.2, 0.85, 0); g.userData.rolls = rolls; return g;
  }
  function* kur(elek) { /* adım adım: lib/robot.js her karede bir parça kurar, elektriğini kendi verir */
    var g = new T.Group(), p = {}, mods = [], k, f, c = [[1, 1], [1, -1], [-1, -1], [-1, 1]], i;
    for (f of [["frame", frame], ["elec", elek || electronics], ["hopper", hopper], ["shooter", shooter], ["intake", intake], ["bumper", bumper]]) { p[f[0]] = f[1](); yield; }
    for (i = 0; i < 4; i++) { var m = swerve(), h = group(m); m.rotation.y = i * PI / 2; h.position.set(c[i][0] * S, 0, c[i][1] * S); m.userData.yaw = i * PI / 2; m.userData.x = c[i][0] * S; m.userData.y = -c[i][1] * S; mods.push(m); p["swerve" + i] = h; yield; }
    for (k in p) { p[k].userData.home = p[k].position.clone(); g.add(p[k]); }
    g.userData = { parts: p, mods: mods }; return g;
  }
  window.FRC = { S: S, cog: cog, es: es, clear: clear, number: number, ad: AD, kur: kur, robot: function () { var i = kur(), a; while (!(a = i.next()).done); return a.value; } };
})();
