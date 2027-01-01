/* Sezon parçalarının eki: 2003, 2005, 2011, 2015 ve 2017. Dış boylar kaynak/sezonlar.json'dan; kulp, nervür, diş sayısı ve ton görsel temsildir. 1 sahne birimi = 10 cm. */
(function (w) {
  "use strict";
  var asil = w.SEZONPARCA.yap, PI = Math.PI;
  var YAP = {
    kutu2003: function (T, koy, m) { kap(T, koy, m(0x5f93bd, 0.5), m(0x3b6f9c, 0.55), 6.16, 4, 4.38); },
    kasa2015: function (T, koy, m) { kap(T, koy, m(0x8b9095, 0.6), m(0x8b9095, 0.6), 6.8, 3.1, 4.3); },
    tetra: function (T, koy, m) {
      var r = 0.21, a = 8.01 /* kurulu yükseklik 71 cm */, y = a * Math.sqrt(2 / 3), R = a / Math.sqrt(3), p = [0, 1, 2].map(function (i) { return new T.Vector3(R * Math.sin(i * 2 * PI / 3), 0, R * Math.cos(i * 2 * PI / 3)); }), mat = m(0xcf3330, 0.45); p.push(new T.Vector3(0, y, 0));
      p.forEach(function (u, i) { koy(new T.SphereGeometry(r * 1.35, 20, 14), mat, u.x, u.y, u.z); p.slice(i + 1).forEach(function (v) { boru(T, koy, mat, u, v, r); }); });
    },
    kova: function (T, koy, m) {
      var g = m(0x2f7d46, 0.6), d = m(0x25663a, 0.6), P = [[0, 0], [2.05, 0], [2.15, 0.15], [2.55, 6.1], [2.8, 6.15], [2.8, 6.45], [2.6, 6.45]].map(v2(T)), kapak = [[2.62, 6.45], [2.7, 6.7], [2.2, 7.05], [1.1, 7.25], [0.605, 7.3]].map(v2(T));
      koy(new T.LatheGeometry(P, 64), g, 0, 0, 0); koy(new T.LatheGeometry(kapak, 64), d, 0, 0, 0);
      [1, -1].forEach(function (s) { var o = koy(new T.BoxGeometry(0.34, 0.9, 1.3), d, s * 2.52, 5.35, 0); o.scale.x = 0.7; });
    },
    cubuk: function (T, koy, m) { var s = new T.Shape(); s.absarc(0, 0, 0.33, 0, 2 * PI); var o = koy(new T.ExtrudeGeometry(s, { depth: 14, bevelEnabled: false, curveSegments: 32 }), m(0x6cc04a, 0.9), -7, 0, 0); o.rotation.y = PI / 2; },
    disli2017: function (T, koy, m) {
      var n = 10, s = new T.Shape(), R = 1.37, r = 1.06, i, a, b = 2 * PI / n;
      for (i = 0; i < n; i++) { a = i * b; [[r, -0.27], [R, -0.15], [R, 0.15], [r, 0.27]].forEach(function (q, j) { var t = a + q[1] * b, x = q[0] * Math.cos(t), y = q[0] * Math.sin(t); if (i || j) s.lineTo(x, y); else s.moveTo(x, y); }); }
      var h = new T.Path(); h.absarc(0, 0, 0.2, 0, 2 * PI, true); s.holes.push(h);
      for (i = 0; i < 5; i++) { a = i * 2 * PI / 5; h = new T.Path(); h.absarc(0, 0, 0.86, a + 0.16, a + 2 * PI / 5 - 0.16, false); h.absarc(0, 0, 0.44, a + 2 * PI / 5 - 0.3, a + 0.3, true); s.holes.push(h); }
      var o = koy(new T.ExtrudeGeometry(s, { depth: 0.42, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.045, bevelSegments: 3, curveSegments: 24 }), m(0xf2c230, 0.5), 0, 1.4, 0); o.rotation.x = -0.5;
    },
    ucgen2011: function (T, koy, m) { sisme(T, koy, m(0xd8322f, 0.35), 3, 7.6); },
    kare2011: function (T, koy, m) { sisme(T, koy, m(0x2456b8, 0.35), 4, 6.4); }
  };
  function v2(T) { return function (p) { return new T.Vector2(p[0], p[1]); }; }
  function boru(T, koy, mat, a, b, r) { var o = koy(new T.CylinderGeometry(r, r, a.distanceTo(b), 24), mat, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); }
  /* ağzı geniş, dibi dar plastik kap: gövde, ağız kenarı, sabit kapak, nervürler */
  function kap(T, koy, g, d, x, y, z) {
    function yol(a, b, r) { var s = new T.Shape(); s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; }
    var ic = new T.ExtrudeGeometry((function () { var s = yol(x / 2 - 0.2, z / 2 - 0.2, 0.4); s.holes.push(yol(x / 2 - 0.32, z / 2 - 0.32, 0.32)); return s; })(), { depth: y - 0.05, bevelEnabled: false }), p = ic.attributes.position, i, k;
    for (i = 0; i < p.count; i++) { k = 0.86 + 0.14 * p.getZ(i) / y; p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) * k); } ic.computeVertexNormals(); koy(ic, g, 0, 0, 0).rotation.x = -PI / 2;
    koy(new T.ExtrudeGeometry(yol((x / 2 - 0.25) * 0.86, (z / 2 - 0.25) * 0.86, 0.3), { depth: 0.12, bevelEnabled: false }), g, 0, 0, 0).rotation.x = -PI / 2;
    var ag = yol(x / 2, z / 2, 0.5); ag.holes.push(yol(x / 2 - 0.32, z / 2 - 0.32, 0.32)); koy(new T.ExtrudeGeometry(ag, { depth: 0.34, bevelEnabled: false }), d, 0, y - 0.34, 0).rotation.x = -PI / 2;
    koy(new T.ExtrudeGeometry(yol(x / 2 - 0.31, z / 2 - 0.31, 0.32), { depth: 0.1, bevelEnabled: false }), g, 0, y - 0.16, 0).rotation.x = -PI / 2; /* kapak */
    [-1, 1].forEach(function (s) { for (i = -2; i <= 2; i++) { var o = koy(new T.BoxGeometry(0.1, y * 0.72, 0.1), d, i * x * 0.16, y * 0.5, s * (z / 2 - 0.2) * 0.93); o.rotation.x = s * 0.07; } koy(new T.BoxGeometry(0.12, 0.3, z * 0.36), d, s * (x / 2 - 0.2) * 0.98, y * 0.76, 0); });
  }
  /* köşeleri yuvarlak şişme çerçeve; L: bütün genişlik (üçgende köşeden köşeye) */
  function sisme(T, koy, mat, n, L) {
    var r = 0.9, q = 1.05, B = n === 3 ? (L - 2 * (r + q)) / Math.sqrt(3) : (L - 2 * (r + q)) / Math.SQRT2, N = [], i, j, a;
    for (i = 0; i < n; i++) { a = i * 2 * PI / n + (n === 4 ? PI / 4 : 0); for (j = -6; j <= 6; j++) { var t = a + j / 6 * PI / n; N.push(new T.Vector3(B * Math.sin(a) + q * Math.sin(t), r, B * Math.cos(a) + q * Math.cos(t))); } }
    /* düz kenarların ortası da yola girer; eğri taşmasın */
    var Y = []; N.forEach(function (p, i) { Y.push(p); if (i % 13 === 12) { var s = N[(i + 1) % N.length]; for (j = 1; j < 5; j++) Y.push(p.clone().lerp(s, j / 5)); } });
    koy(new T.TubeGeometry(new T.CatmullRomCurve3(Y, true, "centripetal"), 220, r, 28, true), mat, 0, 0, 0);
  }
  w.SEZONPARCA.yap = function (c, ad) {
    if (!Object.prototype.hasOwnProperty.call(YAP, ad)) return asil(c, ad);
    var T = (c && c.THREE) || w.THREE, g = new T.Group(); g.name = "sezon-" + ad;
    YAP[ad](T, function (geo, mat, x, y, z) { var o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; }, function (renk, p) { return new T.MeshStandardMaterial({ color: new T.Color(renk).convertSRGBToLinear(), roughness: p, metalness: 0, side: T.DoubleSide }); });
    g.userData.olcuCm = new T.Box3().setFromObject(g).getSize(new T.Vector3()).toArray().map(function (v) { return Math.round(v * 100) / 10; }); return g;
  };
})(window);
