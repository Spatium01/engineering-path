/* "Göz kararı" ve "Veri sayfası avı"nın 3B çizimleri: sitedeki parça kütüphanesinden (lib/parts.js, models.js, frc.js, parcalar.js, sozluk-parca.js) kurulur, şematiktir.
   Tek WebGL çizici vardır; her parça kendi 2B tuvaline kopyalanır, böylece kart taşınırken sahne yeniden kurulmaz. */
window.CIZIM = (function () {
  "use strict";
  var T = window.THREE, r, sahne, kam, hazir = {}, ELLI = 0.02; if (!T) return null;
  try { r = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (x) { return null; }
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.55; r.setClearColor(0, 0);
  sahne = new T.Scene(); sahne.environment = window.ISIK(r); var g = new T.DirectionalLight(0xffffff, 1.7); g.position.set(-3, 5, 7); sahne.add(g); kam = new T.PerspectiveCamera(20, 1, 0.1, 100); kam.layers.enable(1);
  var Q = Parts, M = Models, E = EP, A = ARAC, PI = Math.PI, G = E.group;
  var MOTOR = { neo: "#2b2829", n550: "#2b2829", vortex: "#2b2829", x60: "#2b2829", x44: "#2b2829", cim: "#77736f", red: "#a92e26", falcon: "#2b2829" }, HALKA = { neo: "#c96a2b", n550: "#c96a2b", vortex: "#c96a2b", x60: "#8d8482", x44: "#8d8482", cim: "#c4c2c6", red: "#1f1b1c", falcon: "#c8322a" };
  function motorIc(id) { var o = DEGER.MOTOR[id], a = o.cap / 2 * ELLI, b = o.boy * ELLI; return G(Q.motor(a, b, { c: MOTOR[id], wires: 0 }), A.hal(a * 1.005, a * 0.045, E.metal(HALKA[id]), 0, 0, b * 0.18)); }
  var KUR = {
    motor: function (id) { return id === "kar" ? PARCA["s:gearbox"]() : A.don(motorIc(id), 0.35, PI / 2 - 0.55, 0); },
    teker: function (cap, en, renk) { return A.don(M.wheel(+cap / 2, +en, { y: "#4f9a72", k: "#3a3537", b: "#dedbd8" }[renk]), 0.1, PI / 2 - 0.6, 0); },
    disli: function (n) { return A.don(M.gear(+n, "#dedbd8", { k: 0.05, th: 0.3 }), 0.1, 0.35, 0); },
    zincir: function (k) { var o = PARCA["s:chain"](); o.scale.set(1, +k, +k); return G(o); },
    churro: function () { var s = new T.Shape(), i; for (i = 0; i < 6; i++) s[i ? "lineTo" : "moveTo"](Math.cos(i * PI / 3) * 0.24, Math.sin(i * PI / 3) * 0.24); s.closePath(); Q.hole(s, 0, 0, 0.115); return A.don(Q.plate(s, 2.3, A.al(), 0.01, 24), 0.4, 1, 0.5); },
    mil: function () { return A.don(Q.hex(0.24, 2.3), 0.4, 1, 0.5); },
    silindir: function (c) { var o = PARCA.m13(), k = +c / 1.1; o.scale.set(1, k, k); return G(o); },
    levha: function (c) { var s = Q.rr(2, 1.4, 0.14); [[0.8, 0.5], [-0.8, 0.5], [0.8, -0.5], [-0.8, -0.5]].forEach(function (p) { Q.hole(s, p[0], p[1], 0.1); }); return A.don(Q.plate(s, 0.12, c === "pc" ? E.mat("#a9cfe6", { transparent: true, opacity: 0.62, roughness: 0.08 }) : c === "#f1eeec" ? A.pl(c, 0.6) : A.al(c), 0.02, 32), -0.35, 0.5, 0.05); },
    rulman: function () { return A.don(Q.bearing(0.9, 0.5, "z"), 0.25, 0.5, 0); }, surucu: function () { return A.don(PARCA.r05(), -0.2, 0.4, 0); }, kesici: function () { return A.don(PARCA.e06(), -0.2, 0.4, 0); }, dagitim: function () { return PARCA.e04(); }, aku: function () { return PARCA.e02(); },
    swerve: function () { var s = FRC.robot().userData.parts.swerve0; s.position.set(0, 0, 0); return A.don(s, 0.35, 0.7, 0); }
  };
  /* tek nesne: ortalanır, en geniş kenarı 1 olur */
  function sigdir(ic) {
    ic.updateMatrixWorld(true); var b = new T.Box3().setFromObject(ic), m = b.getCenter(new T.Vector3()), s = 1 / Math.max(b.max.x - b.min.x, b.max.y - b.min.y), dis = new T.Group(); ic.scale.setScalar(s); ic.position.copy(m).multiplyScalar(-s); dis.add(ic); return dis;
  }
  function parca(ad) { var k = ad.split(":"); return hazir[ad] = hazir[ad] || sigdir(G(KUR[k[0]].apply(null, k.slice(1)))); }
  function goster(o, cv) {
    var w = cv.width, h = cv.height, x = cv.getContext("2d"); kam.aspect = w / h; kam.position.set(0, 0, 0.56 / Math.tan(kam.fov * PI / 360) / Math.min(1, w / h)); kam.updateProjectionMatrix(); sahne.add(o); r.setSize(w, h, false); r.render(sahne, kam); sahne.remove(o); x.clearRect(0, 0, w, h); x.drawImage(r.domElement, 0, 0);
  }
  function ciz(ad, cv, aci) { var o = parca(ad); o.rotation.y = aci || 0; goster(o, cv); }
  /* canlı motor: gövde durur, milindeki dişli döner */
  function tezgah(id) {
    var o = DEGER.MOTOR[id], a = o.cap / 2 * ELLI, b = o.boy * ELLI, d = G(M.gear(16, "#dedbd8", { k: 0.062, th: 0.22 }), A.cub(0.07, 0.03, A.pl("#c8322a"), "z", 0.36, 0, 0.12)), dis; d.position.z = b / 2 + a * 0.62; dis = sigdir(G(A.don(G(motorIc(id), d), 0.3, -0.62, 0)));
    return { don: function (x) { d.rotation.z += x; }, ciz: function (cv) { goster(dis, cv); } };
  }
  return { ciz: ciz, tezgah: tezgah };
})();
