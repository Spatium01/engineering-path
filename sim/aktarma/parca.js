/* Atölyenin parçaları. Ölçüler mm: dişli 20 DP ve 20° evolvent, HTD 5 mm kasnak, #25 zincir, 1/2" altıgen mil, 1,125" flanşlı rulman.
   Hepsi ölçüsü doğru teknik modeldir, üretici CAD'i değildir. Motorun içi ve kablosu şematiktir. */
window.PARCA = (function () {
  "use strict";
  var T = THREE, Q = Parts, E = EP, H = HESAP, PI = Math.PI, M = H.M, KZ = 14, onbellek = {};
  function bir(k, f) { return onbellek[k] || (onbellek[k] = f()); }
  function mal(renk, p, met, ek) { return new T.MeshStandardMaterial(Object.assign({ color: E.col(renk), roughness: p, metalness: met }, ek)); }
  var R = {
    alu: function () { return mal("#e6e3e1", 0.3, 0.68); }, celik: function () { return mal("#a9a3a2", 0.3, 0.7); }, koyu: function () { return mal("#37322f", 0.42, 0.55); },
    siyah: function () { return mal("#1f1c1d", 0.5, 0.25); }, lastik: function () { return mal("#211f20", 0.85, 0); }, sari: function () { return mal("#fbbf24", 0.42, 0.1); }, kirmizi: function () { return mal("#a92e26", 0.5, 0.05); }, plaka: function () { return mal("#2c2a30", 0.5, 0.45); }
  };
  function ag(g, m, golge) { var o = new T.Mesh(g, m); o.castShadow = golge !== false; o.receiveShadow = true; return o; }
  function koy(o, x, y, z) { o.position.set(x || 0, y || 0, z || 0); return o; }
  function gr() { var g = new T.Group(); for (var i = 0; i < arguments.length; i++) if (arguments[i]) g.add(arguments[i]); return g; }
  /* z ekseninde torna: [yarıçap, z] */
  function torna(p, seg) { var g = new T.LatheGeometry(p.map(function (q) { return new T.Vector2(Math.max(0.001, q[0]), q[1]); }), seg || 48); g.rotateX(PI / 2); g.scale(1, 1, 1); return E.smooth(g); }
  function uzat(s, t, pah, seg) { pah = pah == null ? 0.3 : pah; var g = new T.ExtrudeGeometry(s, { depth: t - 2 * pah, bevelEnabled: pah > 0, bevelSize: pah, bevelThickness: pah, bevelOffset: -pah, bevelSegments: 1, curveSegments: seg || 24 }); g.translate(0, 0, pah - t / 2); return E.smooth(g); }
  function kapat(P) { var s = new T.Shape(); P.forEach(function (p, i) { s[i ? "lineTo" : "moveTo"](p[0], p[1]); }); s.closePath(); return s; }
  function delik(s, x, y, r) { var h = new T.Path(); h.absarc(x, y, r, 0, 2 * PI, true); s.holes.push(h); }
  function kut(a, r) { return [Math.cos(a) * r, Math.sin(a) * r]; }

  /* ---- dişli ---- */
  function disSekli(n, eksik) {
    var r = n * M / 2, rb = r * Math.cos(20 * PI / 180), ri = r - 1.25 * M, ro = r + M, bas = Math.max(ri + 0.12, rb), P = [], yari = [], i, j;
    function inv(q) { var a = q > rb ? Math.acos(rb / q) : 0; return Math.tan(a) - a; }
    for (i = 0; i <= 5; i++) { var q = bas + (ro - bas) * i / 5; yari.push([PI / 2 / n * 0.97 + inv(r) - inv(q), q]); }
    yari.unshift([Math.min(PI / n * 0.93, yari[0][0] + 0.22 / r), ri]);
    for (i = 0; i < n; i++) { var a = i / n * 2 * PI; if (eksik && eksik.indexOf(i) >= 0) { [-0.8, -0.35, 0.1, 0.5, 0.85].forEach(function (k, z) { P.push(kut(a + k * PI / n, ri + [0, 0.55, 0.2, 0.7, 0][z])); }); continue; } for (j = 0; j < yari.length; j++) P.push(kut(a - yari[j][0], yari[j][1])); for (j = yari.length - 1; j >= 0; j--) P.push(kut(a + yari[j][0], yari[j][1])); }
    return kapat(P);
  }
  function cep(s, b, adim, r0, r1, w) { var h = new T.Path(), o = adim / 2 - Math.asin(w / 2 / r1), i = Math.max(0.05, adim / 2 - Math.asin(Math.min(0.95, w / 2 / r0))), k, P = []; for (k = 0; k <= 10; k++) P.push(kut(b - o + 2 * o * k / 10, r1)); for (k = 0; k <= 6; k++) P.push(kut(b + i - 2 * i * k / 6, r0)); P = yumusat(P, 2.2); P.forEach(function (p, j) { h[j ? "lineTo" : "moveTo"](p[0], p[1]); }); h.closePath(); s.holes.push(h); }
  function yumusat(P, r) { /* keskin köşeleri kır */ var o = [], n = P.length, i, k; for (i = 0; i < n; i++) { var a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(u[0], u[1]), lv = Math.hypot(v[0], v[1]), ko = (u[0] * v[0] + u[1] * v[1]) / lu / lv; if (ko < -0.86) { o.push(b); continue; } var q = Math.min(r, lu * 0.45, lv * 0.45), A = [b[0] + u[0] / lu * q, b[1] + u[1] / lu * q], B = [b[0] + v[0] / lv * q, b[1] + v[1] / lv * q]; for (k = 0; k <= 4; k++) { var t = k / 4; o.push([(1 - t) * (1 - t) * A[0] + 2 * t * (1 - t) * b[0] + t * t * B[0], (1 - t) * (1 - t) * A[1] + 2 * t * (1 - t) * b[1] + t * t * B[1]]); } } return o; }
  /* Dönen her parça aynı kalıpta: don (dönen), net (dişler), bul (hızlıyken bulanık yüzey) */
  function kalip(g, don, disler, hizli, renkler) { return { g: g, don: don, net: disler, bul: hizli, mal: renkler }; }
  function bulanik(ri, ro, w, m, ic) { /* bulanık diş bandı: dolu dip, saydam uç */
    var b = m.clone(); b.transparent = true; b.opacity = 0.42; b.depthWrite = false; var o = gr(ag(torna([[ic, -w / 2], [ri, -w / 2], [ri, w / 2], [ic, w / 2]], 64), m)), u = new T.Mesh(torna([[ri, -w / 2 + 0.2], [ro, -w / 2 + 0.6], [ro, w / 2 - 0.6], [ri, w / 2 - 0.2]], 64), b); o.add(u); o.visible = false; o.userData.saydam = b; return o;
  }
  function gobek(r, w, m) { var g = gr(ag(torna([[7.6, -w / 2], [r, -w / 2], [r, w / 2 - 0.6], [r - 0.6, w / 2], [7.6, w / 2]], 40), m)); return g; }
  function civata(n, r, z, b, m) { var im = new T.InstancedMesh(bir("civ" + b, function () { return torna([[0, 0], [b, 0], [b, b * 0.7], [b * 0.9, b * 0.85], [b * 0.5, b * 0.85], [b * 0.5, b * 0.3], [0, b * 0.3]], 14); }), m, n), o = new T.Object3D(); for (var i = 0; i < n; i++) { var p = kut(i / n * 2 * PI + 0.3, r); o.position.set(p[0], p[1], z); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.castShadow = false; im.receiveShadow = true; return im; }
  function disli(n, gen, eksik) {
    gen = gen || 12.7; var r = n * M / 2, ri = r - 1.25 * M, buyuk = n >= 32, ic = buyuk ? ri - 3.6 : 7.4, m = n <= 20 ? R.koyu() : R.alu(), g = new T.Group(), don = new T.Group(), net = new T.Group();
    if (n <= 20) m.color = E.col("#8b8584");
    net.add(ag(bir("d" + n + "_" + gen + (eksik || ""), function () { var s = disSekli(n, eksik); delik(s, 0, 0, Math.min(ic, ri - 0.8)); return uzat(s, gen, 0.35, 40); }), m));
    var gm = buyuk ? m : m;
    if (buyuk) { net.add(ag(bir("w" + n + gen, function () { var s = new T.Shape(), c = n >= 48 ? 6 : 5, i; s.absarc(0, 0, ic + 0.4, 0, 2 * PI, false); delik(s, 0, 0, 7.4); for (i = 0; i < c; i++) cep(s, i / c * 2 * PI, 2 * PI / c, 14.5, ic - 1.4, n >= 48 ? 5 : 4); return uzat(s, gen * 0.42, 0.4, 40); }), m)); net.add(gobek(12.5, gen, m), civata(6, 10.2, gen / 2 - 0.4, 1.1, R.koyu())); }
    else net.add(ag(bir("h" + Math.min(12, Math.round(ri)) + gen, function () { var q = Math.min(11.5, ri - 1); return torna([[7.2, -gen / 2 - 1.2], [q, -gen / 2 - 1.2], [q, gen / 2 + 0.9], [q - 0.6, gen / 2 + 1.4], [7.2, gen / 2 + 1.4]], 40); }), gm));
    var b = bulanik(ri, r + M, gen, m, buyuk ? ic : 7.4); if (buyuk) { var wb = b.userData.saydam.clone(); wb.opacity = 0.62; b.userData.web = wb; b.add(new T.Mesh(torna([[12, -gen * 0.2], [ic, -gen * 0.2], [ic, gen * 0.2], [12, gen * 0.2]], 48), wb), gobek(12.5, gen, m)); }
    don.add(net, b); g.add(don); return kalip(g, don, net, b, [m]);
  }

  /* ---- kasnak, zincir dişlisi ---- */
  function kasnak(n) {
    var r = H.yaricap({ tur: "kasnak", n: n }) - 0.57, m = R.koyu(), f = R.alu(), g = new T.Group(), don = new T.Group(), net = new T.Group();
    net.add(ag(bir("k" + n, function () { var P = [], i, j; for (i = 0; i < n; i++) { var a = i / n * 2 * PI, h = 1.55 / r; for (j = 0; j <= 6; j++) { var t = j / 6 * PI; P.push(kut(a - Math.cos(t) * h, r - Math.sin(t) * 1.9)); } P.push(kut(a + PI / n, r)); } var s = kapat(P); if (n >= 30) for (i = 0; i < 6; i++) { var p = kut(i / 6 * 2 * PI, (r + 8) / 2 + 1.5); delik(s, p[0], p[1], (r - 15) * 0.3); } return uzat(s, 10, 0, 16); }), m));
    var fl = bir("kf" + n, function () { return torna([[r - 2.4, -0.6], [r + 2.6, -0.6], [r + 2.2, 0.6], [r - 2.4, 0.6], [r - 2.4, -0.6]], 64); }); net.add(koy(ag(fl, f), 0, 0, 5.4), koy(ag(fl, f), 0, 0, -5.4)); net.add(ag(bir("kh", function () { return torna([[7.2, -6.8], [11.5, -6.8], [11.5, 6.4], [11, 7], [7.2, 7]], 36); }), f)); don.add(net); g.add(don); return kalip(g, don, net, null, [m, f]);
  }
  function zdisli(n) {
    var r = H.yaricap({ tur: "zdisli", n: n }), m = R.celik(), g = new T.Group(), don = new T.Group(), net = new T.Group();
    net.add(ag(bir("z" + n, function () { var P = [], i, j; for (i = 0; i < n; i++) { var a = (i + 0.5) / n * 2 * PI, c = kut(a, r); for (j = 0; j <= 6; j++) { var t = a + PI + (j / 6 - 0.5) * PI * 0.86; P.push([c[0] + Math.cos(t) * 1.68, c[1] + Math.sin(t) * 1.68]); } P.push(kut(a + PI / n * 0.72, r + 1.7)); P.push(kut(a + PI / n, r + 2.3)); P.push(kut(a + PI / n * 1.28, r + 1.7)); } var s = kapat(P); if (n >= 30) { var c2 = n >= 44 ? 6 : 5; for (i = 0; i < c2; i++) cep(s, i / c2 * 2 * PI, 2 * PI / c2, 15, r - 5, 5); } return uzat(s, 2.8, 0.2, 16); }), m), ag(bir("zh", function () { return torna([[7.2, -5.6], [12, -5.6], [12, 5.4], [11.4, 6], [7.2, 6]], 40); }), m)); if (n >= 22) net.add(civata(6, 13.4, 1.2, 1, R.koyu()));
    don.add(net); g.add(don); return kalip(g, don, net, null, [m]);
  }

  /* ---- cırcır ve kavrama ---- */
  function cirkir() { /* yon: 1 → çıkış artı yöne serbest */
    var m = R.sari(), c = R.celik(), g = new T.Group(), don = new T.Group(), net = new T.Group(), i, P = []; for (i = 0; i < 18; i++) { var a = i / 18 * 2 * PI; P.push(kut(a, 17)); P.push(kut(a + 0.02, 13.8)); } net.add(ag(uzat(kapat(P), 7, 0.25), m), ag(torna([[7.2, -5], [11, -5], [11, 5.4], [7.2, 5.4]], 36), m)); don.add(net);
    var gov = new T.Group(), s = new T.Shape(); s.absarc(0, 0, 23.5, 0, 2 * PI, false); delik(s, 0, 0, 12.4); gov.add(koy(ag(uzat(s, 2.4, 0.3, 48), R.plaka()), 0, 0, -5.4)); gov.add(koy(civata(1, 0, 0, 1.9, c), 0, 21, 3)); gov.add(koy(ag(torna([[0, -7], [2.2, -7], [2.2, 3.4], [0, 3.4]], 18), c), 0, 21, 0));
    var t = new T.Group(), ts = kapat([[-1.6, 2], [2, 2], [3, -1.4], [-9.4, -5.6], [-10.6, -3.6]]); t.add(ag(uzat(ts, 6, 0.3), R.kirmizi())); koy(t, 0, 21, 0); gov.add(t); g.add(don, gov); var o = kalip(g, don, net, null, [m]); o.tirnak = t; o.gov = gov; o.cevir = function (yon) { g.scale.x = yon < 0 ? -1 : 1; }; return o;
  }
  function kavrama() { var m = R.sari(), g = new T.Group(), don = new T.Group(), net = new T.Group(), k = new T.BoxGeometry(5, 5, 4), i; net.add(ag(torna([[7.4, -5], [13, -5], [15.5, -4], [15.5, -1.6], [13.4, -1.6], [13.4, 1.6], [15.5, 1.6], [15.5, 4], [13, 5], [7.4, 5]], 44), m)); for (i = 0; i < 6; i++) [-1, 1].forEach(function (y) { var p = kut(i / 6 * 2 * PI, 10), b = ag(k, m); b.position.set(p[0], p[1], y * 6); b.rotation.z = i / 6 * 2 * PI; net.add(b); }); don.add(net); g.add(don); return kalip(g, don, net, null, [m]); }

  /* ---- mil, rulman, motor, plaka ---- */
  function mil(z0, z1, oynar) {
    var g = new T.Group(), c = R.celik(), L = z1 - z0, don = new T.Group(); don.add(koy(ag(bir("mil" + L, function () { var g = torna([[0, -L / 2], [6.6, -L / 2], [H.ALTI, -L / 2 + 0.8], [H.ALTI, L / 2 - 0.8], [6.6, L / 2], [0, L / 2]], 6); return g; }), c), 0, 0, (z0 + z1) / 2));
    if (oynar) { var s = kapat(Array.from({ length: 48 }, function (_, i) { return kut(i / 48 * 2 * PI, i % 2 ? 9.4 : 8.7); })); don.add(koy(ag(uzat(s, 9, 0.8), R.sari()), 0, 0, z1 - 1)); }
    else don.add(koy(ag(torna([[0, 0], [5.4, 0], [5.4, 2.4], [4.6, 3], [2.2, 3], [2.2, 1.4], [0, 1.4]], 24), R.koyu()), 0, 0, z1 - 0.2));
    g.add(don); return { g: g, don: don };
  }
  function rulman() { var c = R.celik(); return gr(ag(bir("r1", function () { return torna([[14.3, -7], [15.6, -7], [15.6, 0], [15.6, 1.5], [15.1, 1.9], [13, 1.9], [13, 0.8]], 48); }), c), ag(bir("r2", function () { return torna([[13, 0.9], [9.6, 0.9]], 48); }), mal("#2b4672", 0.6, 0)), ag(bir("r3", function () { return torna([[9.6, -2], [9.6, 1.9], [9.2, 2.2], [7, 2.2]], 40); }), c)); }
  var BOY = { kraken: 85, neo: 58, vortex: 64 };
  function motor(tur) { /* ön yüzü z = -6 (plakanın arkası) */
    var L = BOY[tur], g = new T.Group(), govde = mal(tur === "neo" ? "#26221f" : "#1d1a1b", 0.4, 0.35), k = R.alu(), i;
    var P = tur === "neo" ? [[0, -L], [24, -L], [28, -L + 2], [28.6, -L + 8], [28.6, -L + 9], [30, -L + 9], [30, -8], [29, -7], [29, -1], [28, 0], [0, 0]] : [[0, -L], [28.6, -L], [30, -L + 1.4]].concat([0.3, 0.38, 0.46, 0.54, 0.62, 0.7].reduce(function (a, q) { var z = -L + L * q; return a.concat([[30, z], [28.8, z + 0.6], [28.8, z + 2], [30, z + 2.6]]); }, []), [[30, -1.4], [28.6, 0], [0, 0]]);
    var b = ag(torna(P, 72), govde); koy(b, 0, 0, -6); g.add(b); if (tur === "vortex") g.add(koy(ag(torna([[29.2, 0], [30.6, 0], [30.6, 7], [29.2, 7]], 64), mal("#a92e26", 0.45, 0.3)), 0, 0, -28));
    if (tur === "kraken") g.add(koy(ag(torna([[30.05, 0], [30.3, 0.2], [30.3, 5], [30.05, 5.2]], 64), mal("#e8e4e2", 0.5, 0.1)), 0, 0, -20));
    g.add(koy(civata(6, 24, 0, 2.2, k), 0, 0, 0)); [["#c23a31", -4], ["#1c1818", 0], ["#fbbf24", 4]].forEach(function (c) { var cv = new T.CatmullRomCurve3([new T.Vector3(c[1], -26, -L + 6), new T.Vector3(c[1], -34, -L), new T.Vector3(c[1] * 1.2, -46, -L - 4), new T.Vector3(c[1] * 1.4, -66, -L + 4)]); g.add(ag(new T.TubeGeometry(cv, 24, c[0] === "#fbbf24" ? 1.2 : 1.8, 10), mal(c[0], 0.55, 0))); });
    var don = new T.Group(); don.add(koy(ag(torna([[0, -10], [4, -10], [4, 11], [3.2, 12], [0, 12]], 28), R.celik()), 0, 0, KZ - 2)); g.add(don); g.add(koy(ag(torna([[4.4, 0], [9.6, 0], [9.6, 1.4], [9, 2], [4.4, 2]], 36), k), 0, 0, 0)); return { g: g, don: don, govde: govde };
  }
  function kabuk(P) { P = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); function yar(L) { var o = []; L.forEach(function (p) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 1e-9) o.pop(); o.push(p); }); o.pop(); return o; } return yar(P).concat(yar(P.reverse())); }
  /* Plaka: millerin gezebildiği yerlerin çevresine çekilmiş dış çizgi, 1/2" aralıklı delik düzeni, köşelerde distans */
  function plaka(yer, serbest) {
    var P = [], i, j, g = new T.Group(); yer.forEach(function (q) { for (i = 0; i < 40; i++) { var u = kut(i / 40 * 2 * PI, q[2]); P.push([q[0] + u[0], q[1] + u[1]]); } }); var K = kabuk(P), s = kapat(K), b = [1e9, 1e9, -1e9, -1e9]; K.forEach(function (p) { b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); });
    function kenar(x, y) { var e = 1e9; for (var i = 0; i < K.length; i++) { var a = K[i], c = K[(i + 1) % K.length], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; e = Math.min(e, (dx * (y - a[1]) - dy * (x - a[0])) / l); } return e; }
    for (i = Math.ceil(b[0] / 12.7); i * 12.7 < b[2]; i++) for (j = Math.ceil(b[1] / 12.7); j * 12.7 < b[3]; j++) { var x = i * 12.7, y = j * 12.7; if (kenar(x, y) > 6 && serbest.every(function (q) { return Math.hypot(q[0] - x, q[1] - y) > q[2]; })) delik(s, x, y, 2.5); }
    g.add(koy(ag(uzat(s, 6, 0.5, 10), R.plaka()), 0, 0, -3)); var ko = [], n = 5; for (i = 0; i < n; i++) { var a = i / n * 2 * PI + 0.5, en = K.reduce(function (e, p) { var d = p[0] * Math.cos(a) + p[1] * Math.sin(a); return d > e[0] ? [d, p] : e; }, [-1e9])[1], m = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], l = Math.hypot(en[0] - m[0], en[1] - m[1]); en = [en[0] - (en[0] - m[0]) / l * 9, en[1] - (en[1] - m[1]) / l * 9]; if (ko.every(function (q) { return Math.hypot(q[0] - en[0], q[1] - en[1]) > 40; }) && yer.every(function (q) { return q[3] || Math.hypot(q[0] - en[0], q[1] - en[1]) > 20.5; })) ko.push(en); }
    ko.forEach(function (p) { g.add(koy(ag(torna([[0, -34], [5, -34], [5, 0], [0, 0]], 6), R.celik()), p[0], p[1], -6), koy(civata(1, 0, 0, 4.2, R.koyu()), p[0], p[1], 0)); }); return { g: g, b: b };
  }

  /* ---- yükler ---- */
  function yazi(t, w, h, renk, zemin) { var c = document.createElement("canvas"), x = c.getContext("2d"); c.width = 256; c.height = Math.round(256 * h / w); if (zemin) { x.fillStyle = zemin; x.fillRect(0, 0, c.width, c.height); } x.fillStyle = renk; var f = c.height * 0.74; x.font = "600 " + f + "px 'IBM Plex Sans',sans-serif"; while (x.measureText(t).width > c.width * 0.94) x.font = "600 " + (f *= 0.94) + "px 'IBM Plex Sans',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, c.width / 2, c.height / 2 + c.height * 0.05); var d = new T.CanvasTexture(c); d.encoding = T.sRGBEncoding; d.anisotropy = 4; return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: d, transparent: true, toneMapped: false })); }
  function profil(w, h, d) { var g = Q.tube(w * 0.1, h * 0.1, d * 0.1, { c: "#b4b0ae", p: 1.27, r: 0.25 }); g.scale.setScalar(10); return g; } /* delikli kutu profil */
  function kule(Y) { /* 1 m en çok 100 mm, ağır yükte yük makaraya değmesin diye daha kısa; ip tepedeki makaradan iner */
    var g = new T.Group(), Hh = 156, rayli = Y.asansor, W = rayli ? 62 : 56, i, bas = 16, ad = Math.max(1, Math.min(5, Math.round(Y.kg / 12))), hh = Math.min(7, 26 / ad) + 1.4, kop = Y.robot ? 32 : rayli ? 31 : ad * hh + 14, OL = Math.min(100, (Hh - 24 - kop) / Math.max(1, Y.ust)); [-1, 1].forEach(function (k) { g.add(koy(profil(12, Hh, 12), k * W / 2, 0, -14)); }); g.add(koy(profil(W + 12, 12, 12), 0, Hh, -14), koy(ag(E.smooth(new T.BoxGeometry(W + 40, 6, 46)), R.plaka()), 0, -3, -8));
    var mk = gr(ag(torna([[2.5, -3.4], [11, -3.4], [11, -2], [8.4, -0.8], [8.4, 0.8], [11, 2], [11, 3.4], [2.5, 3.4]], 40), R.alu()), ag(torna([[0, -9], [2.4, -9], [2.4, 6], [0, 6]], 20), R.celik())); koy(mk, 0, Hh - 6, 4); g.add(mk);
    var ust = Y.ust > 0.9 ? [0, 0.5, 1] : [0, 0.3, 0.6]; for (i = 0; i <= 10; i++) { var v = i / 10 * ust[2]; g.add(koy(ag(new T.BoxGeometry(i % 5 ? 4 : 8, 0.8, 0.4), R.sari(), false), W / 2 + (i % 5 ? 4 : 2) - 2, bas + v * OL, -7.6)); } ust.forEach(function (v) { g.add(koy(yazi(v.toLocaleString("tr") + " m", 20, 8, "#12110f"), W / 2 + 20, bas + v * OL, -7)); });
    var y = new T.Group(), kas; if (Y.robot) { kas = Models.robot("swerve", "#a92e26"); kas.scale.setScalar(62); kas.position.set(0, 0, 0); kas.rotation.y = -0.6; kas.traverse(function (o) { if (o.isMesh) o.castShadow = true; }); y.add(kas); y.add(koy(ag(new T.CylinderGeometry(1, 1, 16, 10), R.celik()), 0, 24, 0)); }
    else if (rayli) { y.add(koy(ag(uzat(Q.rr(W - 15, 26, 3), 5, 0.4), R.alu()), 0, 13, -6)); [-1, 1].forEach(function (k) { [4, 22].forEach(function (h) { y.add(koy(ag(torna([[0, -4], [4, -4], [4.6, -3], [4.6, 3], [4, 4], [0, 4]], 24), R.siyah()), k * (W / 2 - 10.6), h, -1)); }); }); y.add(koy(ag(torna([[0, 0], [12.5, 0], [13, 0.6], [13, 7], [12.5, 7.6], [0, 7.6]], 48), R.koyu()), 0, 12, -3), koy(yazi(Y.kg + " kg", 20, 9, "#fff"), 0, 12, 5)); y.add(koy(ag(new T.CylinderGeometry(1, 1, 6, 10), R.celik()), 0, 28, 3)); }
    else { for (i = 0; i < ad; i++) { var d = ag(bir("agr" + hh, function () { var g = torna([[2, 0], [17, 0], [18.5, 1], [18.5, hh - 1.8], [17, hh - 0.8], [2, hh - 0.8]], 56); g.rotateX(-PI / 2); return g; }), i === ad - 1 ? R.kirmizi() : R.koyu()); y.add(koy(d, 0, i * hh, 3)); } y.add(koy(ag(new T.CylinderGeometry(1.3, 1.3, ad * hh + 9, 12), R.celik()), 0, (ad * hh + 9) / 2, 3), koy(ag(new T.TorusGeometry(3, 0.9, 10, 24), R.celik()), 0, ad * hh + 11, 3)); var e = yazi(Y.kg + " kg", 26, 11, "#fff", "#2a2020"); y.add(koy(e, 0, ad * hh * 0.5, 22.4)); y.userData.kop = ad * hh + 14; }
    y.userData.kop = y.userData.kop || (Y.robot ? 32 : 31); g.add(y); var ip = ag(new T.CylinderGeometry(0.75, 0.75, 1, 8), mal("#efe9e2", 0.8, 0)); g.add(ip);
    return { olcek: OL, g: g, w: W, h: Hh, mk: mk, tepe: [0, Hh - 6], ayar: function (x, aci) { y.position.y = bas - 14 + x * OL + (Y.robot ? 4 : 0); var a = y.position.y + y.userData.kop, b = Hh - 6; ip.scale.y = Math.max(0.1, b - a); ip.position.set(8.4 * (Y.robot || rayli ? 0 : 0), (a + b) / 2, 3); mk.rotation.z = -aci; } };
  }
  function tambur() { var g = gr(ag(torna([[7, -8], [23, -8], [23, -6.4], [20, -6], [20, 6], [23, 6.4], [23, 8], [7, 8]], 56), R.alu())), i, ip = mal("#efe9e2", 0.8, 0); for (i = 0; i < 6; i++) g.add(koy(ag(new T.TorusGeometry(20.3, 0.85, 8, 56), ip), 0, 0, -4.6 + i * 1.8)); g.add(civata(4, 13, 7.6, 1.6, R.koyu())); return g; }
  function kol(Y) { var L = 120, g = new T.Group(), p = profil(L, 12, 9); p.position.set(L / 2 - 4, -6, 0); g.add(p, ag(torna([[7, -7], [15, -7], [15, 7], [14, 8], [7, 8]], 40), R.koyu())); g.add(civata(4, 11, 7.6, 1.4, R.alu())); var a = ag(torna([[0, -9], [16, -9], [17, -8], [17, 8], [16, 9], [0, 9]], 56), R.kirmizi()); koy(a, L, 0, 0); g.add(a); g.userData.etiket = koy(yazi(Y.kg.toLocaleString("tr") + " kg", 24, 10, "#fff"), L, 0, 9.6); g.add(g.userData.etiket); return g; }
  function teker(r, w) { var g = Models.wheel(r * 0.1, w * 0.1, "#dedbd9"), o = gr(g); g.rotation.y = PI / 2; g.scale.setScalar(10); return o; }
  function volan() { var g = new T.Group(), l = R.lastik(), a = R.alu(), i; [-13, 13].forEach(function (z) { g.add(koy(ag(torna([[31, -9], [36, -9], [38, -7.6], [38, 7.6], [36, 9], [31, 9], [31, -9]], 80), l), 0, 0, z)); var s = new T.Shape(); s.absarc(0, 0, 31.2, 0, 2 * PI, false); for (i = 0; i < 5; i++) cep(s, i / 5 * 2 * PI, 2 * PI / 5, 14, 27.6, 5); g.add(koy(ag(uzat(s, 7, 0.4, 48), a), 0, 0, z)); }); g.add(ag(torna([[7, -22], [12, -22], [12, 22], [7, 22]], 36), a)); var im = ag(new T.BoxGeometry(5, 1.2, 16.4), R.sari()); im.position.set(34.2, 0, 13); g.add(koy(ag(new T.BoxGeometry(4, 3, 18.6), R.sari(), false), 36.2, 0, 13), koy(ag(new T.BoxGeometry(4, 3, 18.6), R.sari(), false), 36.2, 0, -13)); return g; }
  function isaret() { var g = gr(ag(torna([[7, -4], [15, -4], [15.6, -3], [15.6, 3], [15, 4], [7, 4]], 48), R.siyah())), s = kapat([[-3.4, 5], [3.4, 5], [0, 14.4]]); g.add(koy(ag(uzat(s, 1.6, 0.2), R.sari(), false), 0, 0, 4.4)); return g; }
  function yonOk(r) { var s = new T.Shape(), w = 1.5, b = 3.6; s.absarc(0, 0, r + w, 0.25 * PI, 0.72 * PI, false); s.lineTo.apply(s, kut(0.72 * PI, r + w + 3)); s.lineTo.apply(s, kut(0.72 * PI + 7.5 / r, r)); s.lineTo.apply(s, kut(0.72 * PI, r - w - 3)); s.lineTo.apply(s, kut(0.72 * PI, r - w)); s.absarc(0, 0, r - w, 0.72 * PI, 0.25 * PI, true); return ag(uzat(s, 1.2, 0.2, 40), new T.MeshBasicMaterial({ color: E.col("#a92e26"), toneMapped: false, side: T.DoubleSide }), false); }
  function konik(n, r0, r1, h) { /* düz konik: dişler tepeye doğru daralır */ var g = new T.Group(), m = R.celik(), a = Math.atan2(r0 - r1, h), dis = new T.BoxGeometry(2.2, Math.hypot(h, r0 - r1), 2 * PI * r1 / n * 0.5), im = new T.InstancedMesh(dis, m, n), o = new T.Object3D(); g.add(ag(E.smooth(new T.CylinderGeometry(r1 - 1.4, r0 - 1.4, h, 48)), m)); for (var i = 0; i < n; i++) { var t = i / n * 2 * PI; o.rotation.set(0, -t, a); o.position.set(Math.cos(t) * ((r0 + r1) / 2 - 0.9), 0, Math.sin(t) * ((r0 + r1) / 2 - 0.9)); o.rotation.order = "YXZ"; o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.castShadow = true; g.add(im); return g; }
  /* Robotun altından yol akar: robot yerinde kalır, zemin eğimi ve çizgiler gerçek hıza göre kayar. 1 m = 80 mm. */
  function parkur() { var g = new T.Group(), eg = new T.Group(), z = ag(E.smooth(new T.BoxGeometry(128, 6, 74)), mal("#4b494c", 0.95, 0)), i, ser = []; koy(z, 0, -3, 0); eg.add(z); for (i = 0; i < 6; i++) { var s = ag(new T.BoxGeometry(3.4, 0.5, 74), mal("#f5f4f4", 0.8, 0), false); eg.add(s); ser.push(s); } var r = Models.robot("swerve", "#a92e26"); r.scale.setScalar(80); r.traverse(function (o) { if (o.isMesh) o.castShadow = true; }); eg.add(r); eg.rotation.order = "YXZ"; g.add(eg); g.rotation.set(0.32, -0.42, 0, "XYZ"); return { g: g, w: 140, h: 110, ayar: function (x, egim, tekerAci) { eg.rotation.z += (egim - eg.rotation.z) * 0.14; ser.forEach(function (s, i) { var p = ((i * 21.33 - x * 80) % 128 + 128) % 128 - 64; s.position.set(p, 0.05, 0); s.visible = Math.abs(p) < 62; }); (r.userData.mods || []).forEach(function (m) { var w = m.children[0]; if (w && w.userData.spin) w.userData.spin.rotation.y = -tekerAci; }); } }; }

  /* ---- kayış ve zincir ---- */
  var IC = null; function plk() { var s = new T.Shape(), a = H.Z25 / 2, r = 2.95; s.absarc(-a, 0, r, PI * 0.32, PI * 1.68, false); s.quadraticCurveTo(0, -1.5, a - Math.cos(PI * 0.32) * r, -Math.sin(PI * 0.32) * r); s.absarc(a, 0, r, PI * 1.32, PI * 2.68, false); s.quadraticCurveTo(0, 1.5, -a + Math.cos(PI * 0.32) * r, Math.sin(PI * 0.32) * r); return uzat(s, 0.8, 0.1, 8); }
  function birles(l) { var n = 0, a = 0; l = l.map(function (g) { return g.index ? g.toNonIndexed() : g; }); l.forEach(function (g) { n += g.attributes.position.count; }); var P = new Float32Array(n * 3), N = new Float32Array(n * 3), g = new T.BufferGeometry(); l.forEach(function (q) { P.set(q.attributes.position.array, a * 3); N.set(q.attributes.normal.array, a * 3); a += q.attributes.position.count; }); g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3)); return g; }
  function bagSekli(tip) {
    return bir("bag" + tip, function () {
      if (tip === "kayis") { var d = new T.CylinderGeometry(1.5, 1.5, 9, 10); d.rotateX(PI / 2); d.translate(0, -0.7, 0); var b = new T.BoxGeometry(5.5, 1.7, 9); b.translate(0, 0.35, 0); return [birles([b, d])]; }
      var p = plk(), ic = [], dis_ = [], a = H.Z25 / 2; [-1, 1].forEach(function (k) { ic.push(p.clone().translate(0, 0, k * 2)); dis_.push(p.clone().translate(0, 0, k * 3)); var r = new T.CylinderGeometry(1.65, 1.65, 3.2, 14); r.rotateX(PI / 2); ic.push(r.clone().translate(k * a, 0, 0)); var c = new T.CylinderGeometry(1.1, 1.1, 7.6, 10); c.rotateX(PI / 2); dis_.push(c.clone().translate(k * a, 0, 0)); }); return [birles(ic), birles(dis_)];
    });
  }
  function bag(tip, n) { var m = tip === "kayis" ? R.lastik() : mal("#8f8884", 0.32, 0.7), g = new T.Group(), im = bagSekli(tip).map(function (s) { var i = new T.InstancedMesh(s, m, tip === "kayis" ? n : Math.ceil(n / 2)); i.castShadow = i.receiveShadow = true; i.frustumCulled = false; g.add(i); return i; }); return { g: g, im: im, n: n, mal: m, tip: tip }; }

  return { KZ: KZ, R: R, ag: ag, koy: koy, torna: torna, mal: mal, bir: bir, disli: disli, kasnak: kasnak, zdisli: zdisli, cirkir: cirkir, kavrama: kavrama, mil: mil, rulman: rulman, motor: motor, plaka: plaka, kule: kule, tambur: tambur, kol: kol, volan: volan, teker: teker, isaret: isaret, konik: konik, yonOk: yonOk, parkur: parkur, bag: bag, yazi: yazi };
})();
