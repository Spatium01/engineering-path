/* Bütün sahnelerin robotu: lib/frc.js'teki şematik robotun üstünde ince bir uyarlama. Önce lib/frc.js yüklenir.
   Hiçbir takımın CAD'i değildir. 1 birim = 25 cm; ileri yönü +x, zemin y=0. */
(function () {
  "use strict";
  var T = THREE, Q = Parts, C = EP.C, G = EP.group, put = Q.put, PI = Math.PI, B = 0.96, kaynak = FRC.kur; /* B: tampon 1,76 yerine sahnelerin beklediği 1,69'da biter */
  function boy(o) { var g = []; o.traverse(function (q) { q.position.multiplyScalar(B); if (q.geometry && g.indexOf(q.geometry) < 0) { g.push(q.geometry); q.geometry.scale(B, B, B); } }); }
  function modul(m) { /* gövde köşesine göre dönük kalır; steer açısı doğrudan robotun yönüdür */
    var u = m.userData, h = m.parent, g = new T.Group(), dis = new T.Group(), ic = u.steer, a = u.yaw; g.position.copy(h.position); h.position.set(0, 0, 0); h.remove(m); m.position.set(0, 0, 0); m.remove(ic); ic.rotation.y = 0; dis.add(ic);
    g.add(m, dis); h.add(g); g.userData = { x: u.x * B, y: u.y * B, top: u.top, motors: u.motors, steer: ic, wheel: u.wheel }; return g;
  }
  function box(w, h, d, c, x, y, z) { return put(Q.box(w, h, d, Q.plastic(c)), x, y, z); }
  function kutular() { /* akü, main breaker, Pigeon 2, CANivore, Systemcore: sade kutular */
    var b = new T.Group(), sc;
    b.add(box(0.58, 0.3, 0.72, "#e6e2e2", -1, 0.4, 0), box(0.09, 0.31, 0.74, "#3a2d2d", -0.71, 0.395, 0), box(0.05, 0.08, 0.1, C.bar, -0.65, 0.51, 0.2), box(0.05, 0.08, 0.1, "#171212", -0.65, 0.51, -0.2), box(0.1, 0.32, 0.76, "#a92e26", -1.05, 0.395, 0)); /* akü, tutucusuna yatık */
    b.add(box(0.2, 0.13, 0.3, "#231b1b", -0.27, 0.18, 0.33), box(0.12, 0.05, 0.12, C.bar, -0.27, 0.31, 0.33)); /* main breaker */
    b.add(box(0.2, 0.06, 0.16, "#e6e2e2", 0.2, 0.18, -0.3), box(0.2, 0.08, 0.14, "#c23a31", -0.27, 0.18, -0.3)); /* Pigeon 2, CANivore */
    sc = G(Q.box(0.66, 0.08, 0.42, Q.alu("#a39a98")), box(0.63, 0.05, 0.39, "#2b2222", 0, 0.08, 0), box(0.26, 0.012, 0.15, "#171212", -0.07, 0.13, 0), box(0.22, 0.016, 0.11, "#9fc5ad", -0.07, 0.13, 0)); /* Systemcore: ekran, bir kenarda beş CAN, ötekinde güç, RSL, Ethernet, USB; yanda Smart I/O */
    for (var i = 0; i < 5; i++) sc.add(box(0.07, 0.035, 0.06, C.amber, -0.26 + i * 0.1, 0.125, 0.155)); [C.bar, C.amber, "#e6e2e2", "#5190d6"].forEach(function (c, j) { sc.add(box(j > 2 ? 0.1 : 0.07, 0.035, 0.06, c, -0.24 + j * 0.14, 0.125, -0.155)); }); for (i = 0; i < 6; i++) sc.add(box(0.05, 0.03, 0.035, "#e6e2e2", 0.285, 0.125, -0.13 + i * 0.05));
    sc.position.set(0.66, 0.18, -0.36); b.add(sc);
    return Q.bake(b);
  }
  function wires(g) { /* akü → main breaker → PDH → Systemcore ve dört swerve motoru */
    var y = 0.36, flow = [], b = new T.Group(), red = "#d8433f", W = [
      [red, 0.035, [[-0.62, 0.52, 0.2], [-0.5, 0.5, 0.26], [-0.36, 0.3, 0.33]]], [red, 0.035, [[-0.17, 0.25, 0.33], [-0.12, 0.3, 0.32], [-0.06, 0.3, 0.32]]], ["#1d1a1a", 0.035, [[-0.62, 0.52, -0.2], [-0.45, 0.5, -0.1], [-0.25, 0.36, 0.05], [-0.06, 0.3, 0.2]]],
      [red, 0.016, [[0.5, 0.31, 0.1], [0.6, y, -0.02], [0.7, y, -0.12], [0.74, 0.3, -0.2]]]];
    [[0.724, 1.144], [0.724, -1.144], [-0.724, -1.144], [-0.724, 1.144]].forEach(function (m) { var x = m[0] > 0 ? 0.5 : 0.05, z = m[1] > 0 ? 0.52 : 0.1; W.push([red, 0.018, [[x, 0.31, z], [x + (m[0] - x) * 0.4, y, z + (m[1] - z) * 0.4], [m[0], y, m[1] * 0.8], [m[0], 0.6, m[1]]]]); });
    W.forEach(function (w) { b.add(Q.cable(w[2], w[1], w[0], 28)); if (w[0] === red) flow.push(new T.CatmullRomCurve3(w[2].map(function (p) { return new T.Vector3(p[0], p[1] + w[1], p[2]); }))); });
    g.add(Q.bake(b)); g.userData.flow = flow; return g;
  }
  function elek() { /* arıza, kesit ve ders sahnelerinin gösterdiği yerlerde dururlar; ölçeklenmez */
    var g = wires(new T.Group()), r = G(Q.bake(G(put(Q.radio(0.34, 0.08, 0.26), -0.5, 1.14, -1.25, -PI / 2), put(Q.tube(0.08, 1, 0.08, { p: 0.17 }), -0.5, 0.35, -1.21)))); /* radio kendi direğinde */
    g.children.unshift(G(Q.bake(G(put(Q.panel(0.72, 0.5, 0.12), 0.28, 0.18, 0.31)))), kutular()); g.children.forEach(function (o) { o.parent = g; }); g.add(r); g.userData.radio = r; return g;
  }
  function* kur() {
    var i = kaynak(elek), a, r, P, u, k, kol = new T.Group(); while (!(a = i.next()).done) yield; r = a.value; P = r.userData.parts;
    P.hopper.remove(P.hopper.children[P.hopper.children.length - 1]); /* topları sahneler kendileri koyar */
    r.userData.mods = r.userData.mods.map(modul); P.climb = new T.Group(); r.add(P.climb); /* bu robotta tırmanma kolu yok */
    kol.position.copy(P.intake.position); P.intake.position.set(0, 0, 0); while (P.intake.children.length) kol.add(P.intake.children[0]); P.intake.add(kol); kol.rotation.z = PI / 4; u = P.intake.userData; u.arm = kol; u.rolls.forEach(function (o) { o.userData.yon = -1; });
    P.bumper.add(Q.bake(G(P.bumper.children[0]))); yield;
    r.remove(P.elec); boy(r); r.add(P.elec); u = P.shooter.userData; P.shooter.children.forEach(function (o) { o.position.y -= 0.06; }); /* kapak inikken 56 cm */
    u.agiz = [0.14, -0.14].map(function (z) { return new T.Vector3(-0.88, 2.2, z); });
    for (k in P) P[k].userData.home = P[k].position.clone();
    r.updateMatrixWorld(true); r.userData.kutu = new T.Box3().setFromObject(r); return r;
  }
  /* robot(): hemen kurar. yavas(f): her karede birkaç milisaniye çalışır, sayfa takılmaz; robot(f) biterken verilir */
  var is = kur(), son = null; function ilerle() { var s; if (!son && (s = is.next()).done) son = s.value; return son; }
  window.ROBOT = { robot: function () { while (!ilerle()); return son; }, yavas: function (f) { (function adim() { var t = performance.now(); while (!ilerle() && performance.now() - t < 6); if (son) f(son); else requestAnimationFrame(adim); })(); } };
})();
