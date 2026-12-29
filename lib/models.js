/* Temel şekillerden kurulan şematik modeller. Gerçek ürün CAD'i değildir. */
(function () {
  "use strict";
  var T = THREE, E = EP, C = E.C, mesh = E.mesh, mat = E.mat, metal = E.metal, group = E.group, rbox = E.rbox, Q = Parts, put = Q.put;
  var P = 0.055; /* diş başına adım yarıçapı katsayısı: r = P * diş / 2 * ... */
  function gearRadius(n, k) { return n * (k || P) / 2; }
  /* Evolvent yan yüzlü diş çevresi; diş 0 merkezi açı 0'da. */
  function teeth(n, m, lite) {
    var s = new T.Shape(), r = n * m / 2, rb = r * Math.cos(20 * Math.PI / 180), ri = r - 1.2 * m, ro = r + m, half = [], i, j;
    function inv(q) { var a = q > rb ? Math.acos(rb / q) : 0; return Math.tan(a) - a; }
    var e = lite ? 1 : 4; for (i = 0; i <= e; i++) { var q = Math.max(ri, rb) + (ro - Math.max(ri, rb)) * i / e; half.push([Math.PI / 2 / n * 0.95 + inv(r) - inv(q), q]); }
    if (!lite) half.unshift([half[0][0] + 0.12 / n, ri + 0.1 * m], [half[0][0] + 0.3 / n, ri]); if (!lite && half[2][1] < ri + 0.12 * m) half.splice(1, 1);
    for (i = 0; i < n; i++) for (j = 0; j < half.length * 2; j++) {
      var h = j < half.length ? half[j] : half[half.length * 2 - 1 - j], a = i / n * Math.PI * 2 + (j < half.length ? -h[0] : h[0]);
      if (!i && !j) s.moveTo(Math.cos(a) * h[1], Math.sin(a) * h[1]); else s.lineTo(Math.cos(a) * h[1], Math.sin(a) * h[1]);
    }
    s.closePath(); return s;
  }
  /* Kollar arası cep: r0-r1 yarıçapları arasında, kol kalınlığı w. */
  function pocket(s, b, step, r0, r1, w) {
    var h = new T.Path(), o = step / 2 - Math.asin(w / 2 / r1), i = step / 2 - Math.asin(Math.min(0.95, w / 2 / r0)), q = Math.min(0.045, (r1 - r0) * 0.25), d = q / r1; if (i < 0.05) i = 0.05;
    function P(r, a) { return [Math.cos(b + a) * r, Math.sin(b + a) * r]; }
    function to(f, a, c) { c ? h.quadraticCurveTo(a[0], a[1], c[0], c[1]) : h[f](a[0], a[1]); }
    to("moveTo", P(r0 + q, -i)); to("lineTo", P(r1 - q, -o)); to("", P(r1, -o), P(r1, -o + d)); h.absarc(0, 0, r1, b - o + d, b + o - d, false); to("", P(r1, o), P(r1 - q, o)); to("lineTo", P(r0 + q, i)); to("", P(r0, i), P(r0, 0)); to("", P(r0, -i), P(r0 + q, -i));
    s.holes.push(h);
  }
  function gear(n, color, o) {
    o = o || {}; var m = o.k || P, r = n * m / 2, ri = r - 1.2 * m, th = o.th || 0.26, s = teeth(n, m), skin = Q.alu(color), f = Math.min(0.21, ri * 0.82), g = new T.Group(), big = r > 0.6;
    if (big) { /* incelen gövde ve hafifletme cepleri */
      var web = new T.Shape(), c = r > 1 ? 6 : 5; web.absarc(0, 0, ri - 0.05, 0, Math.PI * 2, false); Q.hole(s, 0, 0, ri - 0.09);
      for (var i = 0; i < c; i++) pocket(web, i / c * Math.PI * 2, Math.PI * 2 / c, f + 0.07, ri - 0.16, 0.13);
      g.add(Q.plate(web, th * 0.55, skin, 0.012, 16));
    }
    else if (r > 0.4) Q.circle(6, (ri + f) / 2, 0, 0.26).forEach(function (p) { Q.hole(s, p[0], p[1], (ri - f) * 0.27); });
    g.add(Q.plate(s, th, skin, 0.012, big ? 40 : 8));
    [1, -1].forEach(function (k) { /* göbek flanşı, cıvata dairesi */
      var z = k * (big ? th * 0.275 : th / 2), ax = k > 0 ? "z" : "-z", top = k * (th / 2 + 0.03), l = Math.abs(top - z);
      g.add(put(Q.lathe([[f, 0], [f, l - 0.01], [f - 0.01, l], [0.125, l], [0.12, l - 0.02]], Q.steel(), 32, ax), 0, 0, z, k * Math.PI / 2), put(Q.lathe([[0.12, 0], [0.12, 0.03], [0.1, 0.03]], Q.steel("#8d8482"), 24, ax), 0, 0, top, k * Math.PI / 2), put(Q.rod(0.1, 0.004, Q.black(), "z", 6), 0, 0, top + k * 0.026, Math.PI / 2), Q.bolts("cap", 0.02, Q.circle(6, (f + 0.12) / 2, top), ax));
    });
    if (big) g.add(Q.bolts("rivet", 0.018, Q.circle(c, ri - 0.12, th * 0.275, Math.PI / c), "z"));
    g.add(Q.hex(0.085, th + 0.3)); Q.bake(g); g.userData.body = g.children[0]; g.userData.n = n; return g;
  }
  /* A'nın açısından B'nin açısı; phi: A merkezinden B merkezine yön. */
  function meshAngle(aAngle, na, nb, phi) { return phi + Math.PI + Math.PI / nb - (aAngle - phi) * na / nb; }

  /* Zemin: saha halısından bir parça, kenarında beyaz bant. */
  function island(w, d) {
    var g = group(put(Q.box(w, 0.08, d, mat("#4b494c"), 0.01), 0, -0.08)), t = mat(C.ink);
    [[w - 0.3, 0.06, 0, d / 2 - 0.18], [w - 0.3, 0.06, 0, 0.18 - d / 2], [0.06, d - 0.3, w / 2 - 0.18, 0], [0.06, d - 0.3, 0.18 - w / 2, 0]].forEach(function (b) { g.add(mesh(new T.PlaneGeometry(b[0], b[1]).rotateX(-Math.PI / 2), t, b[2], 0.006, b[3])); });
    return Q.bake(g);
  }
  /* Tekerlek: kendi ekseni y (userData.spin), dışarıya x ekseninde durur. */
  function wheel(r, w, color) {
    var lo = r < 0.15, seg = lo ? 20 : 40, g = new T.Group(), h = w / 2, s = new T.Shape(), n = 6, i, k = r * 0.71, rim = Q.alu(color || C.steel), dark = Q.rubber(), nl = lo ? 14 : 26; s.absarc(0, 0, k, 0, Math.PI * 2, false);
    for (i = 0; i < n; i++) pocket(s, i / n * Math.PI * 2, Math.PI * 2 / n, r * 0.34, r * 0.6, r * 0.13);
    g.add(Q.lathe([[r * 0.7, -h * 0.9], [r * 0.86, -h], [r * 0.93, -h * 0.86], [r * 0.955, -h * 0.5], [r * 0.955, h * 0.5], [r * 0.93, h * 0.86], [r * 0.86, h], [r * 0.7, h * 0.9]], dark, seg));
    for (i = 0; i < nl; i++) [1, -1].forEach(function (q) { /* sırt deseni: iki sıra çapraz blok */
      var a = (i + (q > 0 ? 0.5 : 0)) / nl * Math.PI * 2, b = mesh(new T.BoxGeometry(r * 0.16, h * 0.8, r * 0.07), dark); b.rotation.x = q * 0.35; b.position.set(r * 0.965, q * h * 0.46, 0); var t = group(b); t.rotation.y = a; b.castShadow = false; g.add(t);
    });
    g.add(Q.lathe([[r * 0.6, -h * 0.94], [r * 0.72, -h * 0.97], [r * 0.74, -h * 0.9], [r * 0.7, -h * 0.8], [r * 0.7, h * 0.8], [r * 0.74, h * 0.9], [r * 0.72, h * 0.97], [r * 0.6, h * 0.94], [r * 0.58, h * 0.8], [r * 0.58, -h * 0.8], [r * 0.6, -h * 0.94]], rim, seg));
    g.add(put(Q.plate(s, w * 0.34, rim, lo ? 0.002 : 0.008, lo ? 5 : 9), 0, 0, 0, Math.PI / 2));
    [1, -1].forEach(function (q) { var ax = q > 0 ? "y" : "-y"; g.add(put(Q.lathe([[r * 0.27, 0], [r * 0.27, h * 0.6], [r * 0.25, h * 0.66], [r * 0.14, h * 0.66], [r * 0.14, 0]], Q.steel(), lo ? 14 : 28, ax), 0, q * h * 0.3, 0, q > 0 ? 0 : Math.PI), Q.bolts(lo ? "rivet" : "cap", r * 0.035, Q.circle(6, r * 0.205).map(function (p) { return [p[0], q * h * 0.96, p[1]]; }), ax)); });
    g.add(Q.rod(r * 0.13, w * 1.12, Q.steel("#5a5250"), "y", 6), Q.rod(r * 0.04, w * 1.13, Q.black(), "y", 8));
    if (lo) g.traverse(function (o) { o.castShadow = o === g.children[0]; }); /* küçükte gölgeyi yalnız lastik düşürür */
    Q.bake(g); g.rotation.z = Math.PI / 2; var out = group(g); out.userData.spin = g; return out;
  }
  /* Swerve modülünün gövdeye bağlı yanı: üst plaka, iki motor, dişliler. Merkezi modül ekseninde, y=0 plakanın altı. */
  function swerveTop(k, up) {
    var g = new T.Group(), s = Q.rr(0.62 * k, 0.62 * k, 0.09 * k), t = 0.05 * k; [[-0.17, 0.13], [0.17, 0.13]].forEach(function (q) {
      var r = 0.115 * k, l = 0.36 * k, y = up ? t + l / 2 : -l / 2, m = Q.motor(r, l, { fins: 16, c: "#201818", wires: 0 }), c = up ? put(m, q[0] * k, y, q[1] * k, Math.PI / 2) : put(m, q[0] * k, y, q[1] * k, -Math.PI / 2); g.add(c);
      if (up) g.add(Q.cable([[q[0] * k, t + l, q[1] * k], [q[0] * 0.8 * k, t + l + 0.07 * k, q[1] * 0.4 * k], [q[0] * 0.5 * k, t, -0.12 * k]], 0.012 * k, C.bar, 10));
      else g.add(put(gearish(q[0] < 0 ? 14 : 18, 0.0125 * k, 0.05 * k, C.steel), q[0] * k, t + 0.035 * k, q[1] * k, Math.PI / 2));
    });
    g.add(put(Q.plate(s, t, Q.alu("#8d8482"), 0.006 * k), 0, t / 2, 0, Math.PI / 2), put(gearish(40, 0.0085 * k, 0.04 * k, C.steel), 0, t + 0.03 * k, -0.08 * k, Math.PI / 2), Q.bolts("cap", 0.02 * k, Q.corners(0.26 * k, 0.26 * k, t), "y"), put(Q.bearing(0.07 * k, 0.05 * k), 0, t + 0.06 * k, -0.08 * k)); return g;
  }
  /* Süs dişlisi: göbeksiz, hafif; ekseni z. */
  function gearish(n, m, th, color) { var o = Q.plate(teeth(n, m, true), th, Q.alu(color), 0); o.castShadow = false; return o; }
  /* Modülün dönen yanı: çatal, azimut dişlisi. Tekerlek ekseni z, merkez yüksekliği r. */
  function fork(r, w, h) {
    var g = new T.Group(); [1, -1].forEach(function (q) { var s = new T.Shape(); s.moveTo(-r * 0.32, 0); s.lineTo(-r * 0.7, h - r); s.lineTo(r * 0.7, h - r); s.lineTo(r * 0.32, 0); s.absarc(0, 0, r * 0.32, 0, -Math.PI, true); g.add(put(Q.plate(s, r * 0.14, Q.alu("#8d8482"), r * 0.02, 5), 0, r, q * (w / 2 + r * 0.16)), Q.bolts("hex", r * 0.13, [[0, r, q * (w / 2 + r * 0.23)]], q > 0 ? "z" : "-z")); });
    g.add(put(gearish(44, r * 0.05, r * 0.16, C.steel), 0, h, 0, Math.PI / 2)); return g;
  }
  /* Tampon: kumaş kaplı yastık, dikişler, köşe bindirmesi, arkasında ahşap. L x D dış ölçü. */
  function bumper(L, D, h, t, color) {
    var g = new T.Group(), cloth = Q.fabric(color, 0.3 / h), seam = E.mat("#5a1512", { roughness: 0.9 }), u = t * 0.09, q = t * 0.7; if (color === C.blue) seam.color = E.col("#27496e");
    [[L - 2 * t, 0, 1], [L - 2 * t, 0, -1], [D - 2 * t, 1, 1], [D - 2 * t, 1, -1]].forEach(function (b) {
      var s = new T.Group(), l = b[0]; s.add(put(rbox(l + 0.02, h, q, q * 0.4, cloth), 0, 0, t / 2 - q / 2), put(Q.box(l - t * 0.2, h * 0.86, t - q, Q.wood("#a8740b"), 0.004), 0, h * 0.07, -t / 2 + (t - q) / 2));
      [0.24, 0.76].forEach(function (y) { s.add(put(mesh(new T.BoxGeometry(l, u * 0.6, u * 0.6), seam), 0, h * y, t / 2)); }); for (var i = -1; i < 2; i += 2) s.add(put(mesh(new T.BoxGeometry(u, h * 0.8, u * 0.6), seam), i * l * 0.46, h / 2, t / 2));
      s.add(Q.bolts("hex", t * 0.1, [[-l * 0.38, h * 0.5, -t / 2], [0, h * 0.5, -t / 2], [l * 0.38, h * 0.5, -t / 2]], "-z"));
      s.rotation.y = b[1] ? b[2] * Math.PI / 2 : b[2] > 0 ? 0 : Math.PI; s.position.set(b[1] ? b[2] * (L / 2 - t / 2) : 0, 0, b[1] ? 0 : b[2] * (D / 2 - t / 2)); g.add(s);
    });
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (c) { var x = c[0] * (L / 2 - t * 0.47), z = c[1] * (D / 2 - t * 0.47); g.add(put(rbox(t * 1.02, h * 1.015, t * 1.02, t * 0.42, cloth), x, -h * 0.007, z), put(mesh(new T.BoxGeometry(u, h * 0.8, u), seam), x - c[0] * t * 0.45, h / 2, c[1] * D / 2 + c[1] * u * 0.1), put(mesh(new T.BoxGeometry(u, h * 0.8, u), seam), c[0] * L / 2 + c[0] * u * 0.1, h / 2, z - c[1] * t * 0.45)); });
    return g;
  }
  /* 0,7 m kare şasi. İleri yönü +x (heading 0). */
  function robot(kind, color) {
    var g = new T.Group(), s = 0.7, b = new T.Group(), dk = "#2b2424";
    b.add(put(bumper(s + 0.09, s + 0.09, 0.13, 0.085, color), 0, 0.13, 0), put(Q.box(0.54, 0.014, 0.54, Q.plastic("#3a2d2d"), 0.003), 0, 0.125, 0));
    [1, -1].forEach(function (k) { b.add(put(Q.tube(0.6, 0.05, 0.03, { p: 0.045, c: "#6b6060" }), 0, 0.135, k * 0.285), put(Q.tube(0.03, 0.05, 0.54, { p: 0.045, c: "#6b6060" }), k * 0.285, 0.135, 0), put(Q.tube(0.03, 0.04, 0.54, { p: 0.045, c: "#6b6060" }), k * 0.12, 0.14, 0)); });
    b.add(put(Q.battery(0.17, 0.12, 0.1, color), -0.03, 0.15, -0.13), put(Q.panel(0.2, 0.13, 0.022), -0.03, 0.185, 0.1), put(Q.radio(0.07, 0.02, 0.05), -0.2, 0.185, 0), put(rbox(0.07, 0.03, 0.09, 0.01, Q.plastic("#e6e2e2")), 0.09, 0.185, -0.14), Q.bolts("cap", 0.006, Q.corners(0.027, 0.036, 0.215).map(function (p) { return [p[0] + 0.09, p[1], p[2] - 0.14]; }), "y"));
    b.add(Q.harness([[-0.03, 0.27, -0.08], [-0.1, 0.24, -0.02], [-0.09, 0.22, 0.05]], 0.007, [C.bar, dk]), Q.harness([[0.06, 0.21, 0.1], [0.13, 0.225, 0.02], [0.1, 0.215, -0.1]], 0.005, [C.amber, C.ok, C.ink]));
    b.add(Q.bolts("rivet", 0.007, Q.corners(0.285, 0.24, 0.185).concat(Q.corners(0.12, 0.24, 0.18)), "y"));
    var ar = new T.Shape(); ar.moveTo(0.2, 0); ar.lineTo(0, 0.12); ar.lineTo(0, -0.12); ar.closePath();
    var arrow = mesh(new T.ExtrudeGeometry(ar, { depth: 0.03, bevelEnabled: false }), E.glow(mat(C.amber), C.amber, 0.5)); arrow.rotation.x = -Math.PI / 2; arrow.position.set(0.08, 0.27, 0); g.add(arrow);
    b.add(Q.rod(0.008, 0.09, Q.steel(), "y", 8).translateY(0.225).translateX(0.12), Q.rod(0.008, 0.09, Q.steel(), "y", 8).translateY(0.225).translateX(0.2));
    var mods = [];
    if (kind === "swerve") [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (p) {
      var w = wheel(0.085, 0.05, color), m = group(w, Q.bake(fork(0.085, 0.05, 0.195))); w.rotation.y = Math.PI / 2; w.position.y = 0.085; m.position.set(p[0] * 0.22, 0, p[1] * 0.22); g.add(m); mods.push(m);
      var t = swerveTop(0.3, true); t.position.set(p[0] * 0.22, 0.207, p[1] * 0.22); t.rotation.y = p[1] > 0 ? 0 : Math.PI; b.add(t);
    });
    else [1, -1].forEach(function (z) {
      [-0.22, 0, 0.22].forEach(function (x) { var w = wheel(0.09, 0.05, color); w.rotation.y = Math.PI / 2; w.position.set(x, 0.09, z * 0.245); g.add(w); mods.push(w); b.add(put(Q.hex(0.011, 0.09), x, 0.09, z * 0.24)); });
      /* şanzıman: plaka, iki motor, zincir */
      b.add(put(Q.plate(Q.rr(0.17, 0.12, 0.02), 0.012, Q.alu("#6b6060"), 0.002), 0, 0.235, z * 0.2), Q.bolts("cap", 0.007, [[0.07, 0.28, z * 0.207], [-0.07, 0.28, z * 0.207], [0.07, 0.2, z * 0.207], [-0.07, 0.2, z * 0.207]], z > 0 ? "z" : "-z"), put(gearish(24, 0.0035, 0.02, C.steel), 0, 0.225, z * 0.222));
      [-0.042, 0.042].forEach(function (x) { b.add(put(Q.motor(0.033, 0.11, { fins: 14, c: "#201818", wires: 0 }), x, 0.255, z * 0.14, z > 0 ? 0 : Math.PI)); });
      [0.045, 0.135].forEach(function (y) { b.add(put(mesh(new T.BoxGeometry(0.44, 0.01, 0.012), Q.black("#3a3030")), 0, y, z * 0.212)); });
    });
    g.add(Q.bake(b), Q.shade(0.8, 0.8, 0, 0, 0.6, 0.045)); g.userData.mods = mods; return g;
  }
  function lamp() { /* RSL: Fresnel halkalı cam, içinde ışık sütunu */
    var m = mat("#7a3f12", { roughness: 0.22, envMapIntensity: 0.5, transparent: true, opacity: 0.86 }), core = mat("#5a2f0c", { roughness: 0.6 }), pts = [], i, n = 9, b = new T.Group(); [m, core].forEach(function (q) { q.emissive = E.col("#ff8a1c"); q.emissiveIntensity = 0; });
    pts.push([0.32, 0.2]); for (i = 0; i < n; i++) { var y = 0.23 + i * 0.05; pts.push([0.325 - i * 0.002, y], [0.322 - i * 0.002, y + 0.03], [0.292 - i * 0.002, y + 0.042]); }
    for (i = 0; i <= 5; i++) { var a = i / 5 * Math.PI / 2 * 0.94; pts.push([0.29 * Math.cos(a), 0.69 + 0.27 * Math.sin(a)]); if (i < 5) pts.push([0.29 * Math.cos(a + 0.2) + 0.012, 0.69 + 0.27 * Math.sin(a + 0.2) + 0.004]); } pts.push([0, 0.962]);
    b.add(Q.lathe([[0.42, 0], [0.42, 0.05], [0.4, 0.07], [0.375, 0.07], [0.37, 0.16], [0.385, 0.165], [0.385, 0.21], [0.37, 0.225], [0.325, 0.225]], Q.plastic("#1d1717"), 40), Q.bolts("cross", 0.028, Q.circle(4, 0.397, 0, 0.78).map(function (p) { return [p[0], 0.07, p[1]]; }), "y"));
    for (i = 0; i < 28; i++) { a = i / 28 * Math.PI * 2; b.add(put(mesh(new T.BoxGeometry(0.018, 0.07, 0.02), Q.plastic("#2b2222")), Math.cos(a) * 0.374, 0.115, Math.sin(a) * 0.374, 0, -a)); }
    b.add(put(Q.lathe([[0.06, 0], [0.06, 0.05], [0.045, 0.06], [0.045, 0.1], [0.03, 0.1]], Q.plastic("#3a2d2d"), 12, "-z"), 0.14, 0.1, -0.35, -Math.PI / 2));
    var g = group(Q.bake(b), mesh(E.smooth(new T.CylinderGeometry(0.11, 0.14, 0.5, 10)), core, 0, 0.45, 0), Q.lathe(pts, m, 40)), l = new T.PointLight(E.col("#ff9a3c"), 0, 7, 2); l.position.y = 0.9; g.add(l);
    g.userData.set = function (k) { m.emissiveIntensity = k * 0.95; core.emissiveIntensity = k * 2.6; l.intensity = k * 1.6; }; return g;
  }
  /* Tel; iki ucunda yüksük (ucu olmayan yere "end: false"). */
  function tube(a, b, color, bow, r) {
    var mid = a.clone().add(b).multiplyScalar(0.5).add(bow), c = new T.QuadraticBezierCurve3(a, mid, b); r = r || 0.055;
    var o = mesh(new T.TubeGeometry(c, 40, r, 12), mat(color, { roughness: 0.4 })), up = new T.Vector3(0, 1, 0);
    [0, 1].forEach(function (u) { var f = Q.ferrule(color, r); f.position.copy(c.getPoint(u)); f.quaternion.setFromUnitVectors(up, c.getTangent(u).multiplyScalar(u ? 1 : -1)); f.updateMatrix(); o.add(f); });
    return o;
  }
  function crate(kg, size) { /* çıtalı sandık: köşebent, çivi, kaldırma halkası */
    var s = size || 0.5, g = new T.Group(), w = Q.wood(C.amber), dk = Q.wood("#a8740b"), t = s * 0.07, n = 4, h = s / n, i, nail = [];
    g.add(put(Q.box(s - t * 1.6, s - t * 0.6, s - t * 1.6, dk), 0, t * 0.3, 0));
    [0, 1, 2, 3].forEach(function (f) {
      var p = new T.Group(); for (i = 0; i < n; i++) { p.add(put(Q.box(s - t * 0.6, h * 0.9, t * 0.6, w, 0.006), 0, i * h + h * 0.05, s / 2 - t * 0.6)); [-1, 1].forEach(function (k) { nail.push([k * s * 0.4, i * h + h * 0.3], [k * s * 0.4, i * h + h * 0.72]); }); }
      [-1, 1].forEach(function (k) { p.add(put(Q.box(s * 0.13, s, t * 0.5, dk, 0.006), k * s * 0.4, 0, s / 2 - t * 0.2)); }); p.add(put(Q.box(s * 0.1, s * 0.92, t * 0.4, dk, 0.006), -s * 0.32, s * 0.12, s / 2 - t * 0.25, 0, 0, -0.78));
      p.add(Q.bolts("rivet", s * 0.014, nail.map(function (q) { return [q[0], q[1], s / 2 + t * 0.05]; }), "z")); nail = [];
      p.rotation.y = f * Math.PI / 2; g.add(p);
      [0, 1].forEach(function (y) { var c = put(Q.box(s * 0.17, s * 0.17, s * 0.17, Q.steel("#4a4342"), 0.008), s / 2 - s * 0.075, y ? s * 0.84 : -s * 0.01, s / 2 - s * 0.075), q = group(c, Q.bolts("rivet", s * 0.018, [[s * 0.43, y ? s * 0.92 : s * 0.07, s / 2 + s * 0.01]], "z"), Q.bolts("rivet", s * 0.018, [[s / 2 + s * 0.01, y ? s * 0.92 : s * 0.07, s * 0.43]], "x")); q.rotation.y = f * Math.PI / 2; g.add(q); });
    });
    for (i = 0; i < 5; i++) g.add(put(Q.box(s * 0.98, t * 0.4, s * 0.175, w, 0.006), 0, s - t * 0.35, (i - 2) * s * 0.196));
    g.add(put(mesh(new T.TorusGeometry(s * 0.075, s * 0.018, 8, 18), Q.steel()), 0, s + s * 0.06, 0), put(Q.box(s * 0.2, s * 0.03, s * 0.14, Q.steel()), 0, s, 0)); return Q.bake(g);
  }
  window.Models = { gear: gear, gearish: gearish, gearRadius: gearRadius, meshAngle: meshAngle, island: island, robot: robot, wheel: wheel, lamp: lamp, tube: tube, crate: crate, bumper: bumper };
})();
