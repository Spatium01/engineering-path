/* Pit sahnesi: sehpadaki robot, arızaların görünen izleri, aletler. 1 birim = 25 cm, ön +x, sol -z.
   CAN hattı, telsiz kablosu, sigorta, mıknatıs, zincir ve pnömatik devre robotta yoktur; kütüphane parçalarıyla şematik eklenir. */
window.SAHNE = (function () {
  "use strict";
  var T = THREE, E = EP, Q = Parts, C = E.C, PI = Math.PI, M = Math, G = E.group, cv = document.getElementById("sahne"), r;
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { return null; }
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.5; r.shadowMap.enabled = !window.HAFIF; r.shadowMap.type = T.PCFSoftShadowMap; r.setClearColor(0, 0);
  var s = new T.Scene(), FOV = 28, TAN = M.tan(FOV * PI / 360), kam = new T.PerspectiveCamera(FOV, 1, 0.05, 200), W = 1, H = 1; kam.layers.enable(1); s.environment = ISIK(r);
  var gun = new T.DirectionalLight(0xffffff, 1.75), gk = gun.shadow.camera; gun.position.set(3.5, 9, 5); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); gun.shadow.radius = 5; gun.shadow.normalBias = 0.02; gk.left = -4.4; gk.right = 4.4; gk.top = 4.4; gk.bottom = -4.4; gk.near = 1; gk.far = 20; s.add(gun, gun.target);
  var zem = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: 0.26 })); zem.rotation.x = -PI / 2; zem.position.y = -2.6; zem.receiveShadow = true; s.add(zem);
  var fener = new T.SpotLight(0xfff3dc, 0, 0, 0.16, 0.7, 0); s.add(fener, fener.target);

  function put(o, x, y, z, a, b, c) { o.position.set(x, y, z); if (arguments.length > 4) o.rotation.set(a || 0, b || 0, c || 0); return o; }
  function pl(c) { return Q.plastic(c); }
  function B(w, h, d, c, x, y, z) { return put(Q.box(w, h, d, typeof c === "string" ? pl(c) : c), x, y, z); }
  function isikli(c) { return E.glow(pl(c), c, 0); }
  function yuz(w, h, px) { var c = document.createElement("canvas"), t; c.width = px; c.height = M.round(px * h / w); t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; var o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 })); o.x = c.getContext("2d"); o.t = t; return o; }
  function golge(o) { o.traverse(function (n) { if (n.isMesh) n.castShadow = n.receiveShadow = !n.material.transparent; }); return o; }

  /* ===== Robot ve sehpa ===== */
  var rob = ROBOT.robot(), u = rob.userData, P = u.parts; s.add(rob);
  /* gövde kalkınca RSL havada kalmasın diye ince bir direk */
  var direk = G(put(Q.tube(0.09, 0.94, 0.09, { p: 0.12 }), -1.23, 0.4, 0.4), put(Q.box(0.2, 0.02, 0.2, Q.alu()), -1.23, 1.33, 0.4)), rsl = P.shooter.userData.rsl; rob.add(direk, rsl);
  P.dikme = G(put(Q.tube(0.07, 1.25, 0.07, { p: 0.17 }), 1.075, 0.45, 1.19)); rob.add(P.dikme); /* kol vakalarında hazne kalkınca sınır anahtarının dikmesi kalır */
  var ust = ["hopper", "shooter", "climb", "intake", "dikme", "bumper"], acik = 0, acikH = 0, kolda = false;
  var sehpa = (function () {
    var g = G(put(E.rbox(5, 0.12, 3.7, 0.12, pl(KOYU ? "#6b6360" : "#e8e4e1")), 0.35, -0.44, 0)), t = { p: 0.2 }; [[-1.85, -1.55], [-1.85, 1.55], [2.55, -1.55], [2.55, 1.55]].forEach(function (q) { g.add(put(Q.tube(0.2, 1.75, 0.2, t), q[0], -2.2, q[1]), put(Models.wheel(0.17, 0.12, "#8d8482"), q[0], -2.42, q[1])); });
    [-1.55, 1.55].forEach(function (z) { g.add(put(Q.tube(4.2, 0.2, 0.2, t), 0.35, -1.85, z)); }); g.add(put(E.rbox(4.6, 0.06, 3.1, 0.05, pl(KOYU ? "#5b5552" : "#dcd7d4")), 0.35, -1.66, 0));
    [-0.9, 0.9].forEach(function (z) { g.add(put(Q.tube(1.1, 0.48, 0.24, { p: 0.2, c: "#8d8482" }), 0, -0.32, z * 0.4)); });
    g.add(put(Q.battery(0.72, 0.6, 0.45), -1, -1.6, 0.9), put(Q.battery(0.72, 0.6, 0.45), -0.1, -1.6, 0.9), put(E.rbox(1.1, 0.5, 0.6, 0.06, pl(C.red)), 1.5, -1.6, 0.8), B(0.5, 0.06, 0.08, "#231b1b", 1.5, -1.08, 0.8));
    return golge(Q.bake(g));
  })(); s.add(sehpa);
  var dizustu = golge(PARCA.r00()); dizustu.scale.setScalar(0.42); dizustu.position.set(2.2, 0.0, -0.1); dizustu.rotation.y = 1.15; s.add(dizustu);

  /* ===== Multimetre ===== */
  var olcer = new T.Group(), ekran = yuz(0.34, 0.18, 256), prob = new T.Group(), telM = pl(C.red), tel = null;
  (function () { olcer.add(put(E.rbox(0.5, 0.12, 0.82, 0.08, pl(C.amber)), 0, 0, 0), B(0.42, 0.02, 0.74, "#231b1b", 0, 0.115, 0), put(Q.rod(0.1, 0.05, pl("#3a3536"), "y", 28), 0, 0.15, 0.06), B(0.025, 0.02, 0.14, "#f1eeec", 0, 0.175, 0.06)); ekran.rotation.x = -PI / 2; ekran.position.set(0, 0.14, -0.22); olcer.add(ekran); olcer.position.set(2.05, -0.32, 0.8); olcer.rotation.y = 0.9; s.add(golge(olcer)); ekran.receiveShadow = false;
    prob.add(put(Q.rod(0.028, 0.34, telM, "y", 16), 0, 0.3, 0), put(Q.rod(0.034, 0.03, telM, "y", 16), 0, 0.15, 0), put(Q.rod(0.008, 0.16, Q.steel(), "y", 10), 0, 0.08, 0)); prob.scale.setScalar(0.62); prob.visible = false; s.add(golge(prob)); })();
  function ekranYaz(t) { var x = ekran.x; x.fillStyle = "#c3cdb8"; x.fillRect(0, 0, 256, 136); x.fillStyle = "#1f1b1c"; x.font = "600 84px 'IBM Plex Sans',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, 128, 74); ekran.t.needsUpdate = true; } ekranYaz("0,0");
  function dokun(id) { /* kırmızı uç noktaya değer, teli ölçü aletine iner */
    if (tel) { s.remove(tel); tel.geometry.dispose(); tel = null; } prob.visible = !!id; if (!id) return; var p = yer(id).p, a = new T.Vector3(p[0], p[1], p[2]), e = (id === "telT" ? new T.Vector3(0.9, -0.25, 0.5) : new T.Vector3(0.35, 1, -0.45)).normalize(); /* telsizin altına uç yandan girer */ prob.position.copy(a); prob.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), e); a.addScaledVector(e, 0.3);
    tel = Q.cable([a.toArray(), [a.x + 0.1, a.y + 0.05, a.z - 0.13], [a.x + 0.3, a.y - 0.05, a.z - 0.24], [M.max(1.55, a.x + 0.5), 0.5, a.z - 0.3], [2.35, 0.1, 0.45], [1.86, -0.12, 0.86]], 0.009, C.red, 70); tel.castShadow = true; s.add(tel);
  }

  /* ===== Arıza izleri: her biri 0 (sağlam) .. 1 (arızalı) ===== */
  var SX = [1, 1, -1, -1], SZ = [1, -1, -1, 1], iz = {}, ek = new T.Group(); rob.add(ek);
  /* akü kutbu */
  var pabuc = G(put(Q.plate(Q.hole(Q.rr(0.17, 0.11, 0.05), -0.03, 0, 0.022), 0.02, Q.steel("#d9b36a")), 0.03, 0, 0, -PI / 2)), civata = G(Q.bolts("hex", 0.032, [[0, 0, 0]], "y")), pabucE = G(pabuc.clone(), Q.bolts("hex", 0.032, [[0, 0.01, 0]], "y"));
  put(pabuc, -0.65, 0.605, 0.2); put(civata, -0.65, 0.615, 0.2); put(pabucE, -0.65, 0.605, -0.2); ek.add(golge(G(pabuc, civata, pabucE)));
  iz.kutup = function (v) { civata.position.y = 0.615 + 0.035 * v; civata.rotation.z = 0.16 * v; pabuc.rotation.z = -0.1 * v; pabuc.position.y = 0.605 + 0.012 * v; };
  /* motor mili göstergeleri ve yerinden çıkan pinyon */
  var TAH = [[1.25, 0.92], [0.92, -1.25], [-1.25, -0.92], [-0.92, 1.25]]; /* sürüş motorları */
  var miller = [0, 1, 2, 3].map(function (m) { var g = G(put(Q.rod(0.045, 0.05, Q.steel("#8d8482"), "y", 6), 0, 0.025, 0), B(0.012, 0.012, 0.07, "#fbbf24", 0, 0.05, 0.012)); g.position.set(TAH[m][0], 0.904, TAH[m][1]); ek.add(g); return g; });
  var pinyon = G(FRC.cog(14, 0.078, 0.078, 0.07, Q.alu("#fbbf24")), put(Q.rod(0.026, 0.074, Q.black(), "y", 6), 0, 0.036, 0)), toz = new T.InstancedMesh(new T.BoxGeometry(0.012, 0.003, 0.006), Q.steel("#e4e0de"), 46), pin0 = 0; ek.add(golge(pinyon), toz);
  (function () { var o = new T.Object3D(), i; for (i = 0; i < 46; i++) { o.position.set((Q.rnd(i) - 0.5) * 0.36, 0, (Q.rnd(i + 70) - 0.5) * 0.2); o.rotation.y = Q.rnd(i + 9) * 6; o.updateMatrix(); toz.setMatrixAt(i, o.matrix); } })();
  /* sıyrılan pinyon modülün üst plakasında, dış köşede yatar */
  iz.pinyon = function (v, m) { pin0 = m; var x = SX[m], z = SZ[m]; pinyon.visible = toz.visible = v > 0.02; toz.position.set(1.15 * x, 0.607, 1.15 * z); var q = TAH[m]; pinyon.position.set(q[0] + (1.22 * x - q[0]) * v, 0.607 + 0.16 * M.sin(v * PI), q[1] + (1.22 * z - q[1]) * v); pinyon.rotation.set(0.5 * M.sin(v * PI) * z, 2 * v, 0); };
  /* telsiz: besleme kablosu, 10 A sigorta, ışıklar */
  var TEL = [[0.6, 0.31, 0.26], [0.42, 0.42, 0.02], [-0.1, 0.4, -0.12], [-0.42, 0.28, -0.5], [-0.46, 0.3, -0.95], [-0.5, 0.47, -1.2], [-0.5, 0.8, -1.2], [-0.5, 1.13, -1.2]];
  function telCift(y) { return golge(G(Q.cable(y, 0.013, C.red, 90), Q.cable(y.map(function (p) { return [p[0] + 0.028, p[1] + 0.004, p[2] + 0.02]; }), 0.013, "#1d1a1a", 90))); } var telTam = telCift(TEL); ek.add(telTam);
  var sigG = pl("#e6e2e2"), sig = G(B(0.11, 0.1, 0.045, sigG, 0, 0.04, 0), B(0.07, 0.002, 0.02, Q.steel(), 0, 0.142, 0), B(0.018, 0.05, 0.008, Q.steel(), -0.03, 0, 0), B(0.018, 0.05, 0.008, Q.steel(), 0.03, 0, 0)); sig.children[0].material = new T.MeshStandardMaterial({ color: E.col(C.red), roughness: 0.3 }); sig.position.set(0.56, 0.3, 0.33); ek.add(golge(sig));
  var is1 = E.mesh(new T.CircleGeometry(0.05, 24), new T.MeshBasicMaterial({ color: E.col("#0c0909"), transparent: true, opacity: 0.85 }), 0.56, 0.443, 0.33); is1.rotation.x = -PI / 2; is1.scale.set(1, 0.42, 1); ek.add(is1);
  iz.sigorta = function (v) { sig.children[0].material.color.copy(E.col(C.red)).lerp(E.col("#2b1512"), v); is1.material.opacity = 0.9 * v; is1.visible = v > 0.02; };
  var bakir = G(put(Q.rod(0.0155, 0.09, Q.steel("#d98a4a"), "y", 12), -0.5, 0.49, -1.2)), kelepce = G(B(0.2, 0.035, 0.05, "#8d8482", -0.49, 0.47, -1.232), Q.bolts("cap", 0.016, [[-0.42, 0.49, -1.205], [-0.56, 0.49, -1.205]], "z")), kurum = E.mesh(new T.SphereGeometry(0.05, 16, 10), new T.MeshBasicMaterial({ color: E.col("#0c0909"), transparent: true, opacity: 0.55, depthWrite: false }), -0.5, 0.52, -1.222); kurum.scale.set(1.2, 1.1, 0.25); ek.add(golge(G(bakir, kelepce)), kurum);
  iz.ezik = function (v) { bakir.visible = kurum.visible = v > 0.3; kelepce.position.z = 0.03 * v - 0.03 * (1 - v); };
  var isiklar = [-0.09, 0, 0.09].map(function (x) { var m = isikli(C.ok), o = put(E.mesh(new T.SphereGeometry(0.018, 14, 10), m), -0.5 + x, 1.2, -1.337); ek.add(o); return m; });
  /* CAN: dört bağ, dört konnektör */
  var YOL = [[[0.5, 0.32, -0.2], [0.36, 0.42, -0.32], [0.36, 0.42, -0.62], [0.7, 0.43, -1.04]], [[1.12, 0.42, -0.64], [1.1, 0.42, -0.4], [1.1, 0.42, 0.4], [1.12, 0.42, 0.64]], [[0.68, 0.43, 1.05], [0.3, 0.44, 0.86], [-0.3, 0.44, 0.86], [-0.66, 0.43, 1.05]], [[-0.62, 0.44, 1.0], [-0.5, 0.26, 0.5], [-0.5, 0.26, -0.5], [-0.66, 0.43, -1.02]]], KON = [];
  YOL.forEach(function (y) {
    var a = y[1], b = y[2], d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), o = d.clone().cross(new T.Vector3(0, 1, 0)).multiplyScalar(0.016), g = new T.Group(), k = new T.Group(); [[C.amber, 1], ["#58b27e", -1]].forEach(function (c) { ek.add(golge(Q.cable(y.map(function (p) { return [p[0] + o.x * c[1], p[1], p[2] + o.z * c[1]]; }), 0.012, c[0], 60))); });
    g.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.035, (a[2] + b[2]) / 2); g.rotation.y = M.atan2(-d.z, d.x); g.add(B(0.1, 0.07, 0.085, "#231b1b", -0.055, 0, 0), B(0.05, 0.045, 0.06, "#e6e2e2", 0.0, 0.012, 0)); k.add(B(0.1, 0.075, 0.09, "#3a3536", 0.055, -0.002, 0), B(0.05, 0.02, 0.03, C.amber, 0.03, 0.073, 0)); g.add(k); ek.add(golge(g)); KON.push({ g: g, k: k });
  });
  iz.can = function (v, i) { KON.forEach(function (o, j) { o.k.position.x = j === i ? 0.085 * v : 0; o.k.rotation.z = j === i ? -0.2 * v : 0; }); };
  /* enkoder mıknatısları: üstündeki çizgi plakadaki çizgiyle hizalı durmalı */
  var miknatis = [0, 1, 2, 3].map(function (m) {
    var g = new T.Group(), d = new T.Group(), y = pl("#d9b36a"); y.transparent = true; y.opacity = 0.75; d.add(put(E.mesh(new T.CylinderGeometry(0.052, 0.052, 0.035, 32, 1, false, 0, PI), pl(C.red)), 0, 0.02, 0), put(E.mesh(new T.CylinderGeometry(0.052, 0.052, 0.035, 32, 1, false, PI, PI), Q.steel()), 0, 0.02, 0), B(0.05, 0.004, 0.01, "#12110f", 0.025, 0.038, 0)); g.add(B(0.055, 0.006, 0.014, "#f5f4f4", 0.095, 0, 0), put(E.mesh(new T.CylinderGeometry(0.05, 0.056, 0.004, 24), y), 0, 0.002, 0), d); g.position.set(1.037 * SX[m], 0.606, 1.037 * SZ[m]); ek.add(golge(g)); return d;
  });
  iz.miknatis = function (v, m) { miknatis.forEach(function (d, i) { var k = i === m ? v : 0; d.rotation.y = 38 * k * PI / 180; d.position.set(0.03 * k, 0, -0.022 * k); }); };
  /* kol zinciri: 05B, adım 8 mm; 16 dişten 34 dişe */
  var zg = new T.Group(), ADIM = 0.032, R1 = ADIM / 2 / M.sin(PI / 16), R2 = ADIM / 2 / M.sin(PI / 34), ZZ = 0.69, zc = [0.21, 0.86, 1.152, 0.816], N = 0, zp = null, sark = 0, plk, mak, zkay = 0, z0 = new T.Object3D(); rob.add(zg);
  function zinYol(sag) { /* kapalı yol: üst kol düz, alt kol sarkar */
    var dx = zc[2] - zc[0], dy = zc[3] - zc[1], L = M.hypot(dx, dy), f = M.atan2(dy, dx), g = M.asin((R2 - R1) / L), a = [], i, n = 40, t1 = f + PI / 2 + g, b1 = f - PI / 2 - g, p, q, k; /* üst teğet açısı t1, alt teğet b1 */
    p = [zc[0] + R1 * M.cos(t1), zc[1] + R1 * M.sin(t1)]; q = [zc[2] + R2 * M.cos(t1), zc[3] + R2 * M.sin(t1)]; for (i = 0; i < n; i++) { k = i / n; a.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k - 0.1 * sag * k * (1 - k)]); }
    for (i = 0; i < n; i++) { k = t1 + (b1 - t1) * i / n; a.push([zc[2] + R2 * M.cos(k), zc[3] + R2 * M.sin(k)]); }
    p = [zc[2] + R2 * M.cos(b1), zc[3] + R2 * M.sin(b1)]; q = [zc[0] + R1 * M.cos(b1), zc[1] + R1 * M.sin(b1)]; for (i = 0; i < n; i++) { k = i / n; a.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k - (0.04 + 0.6 * sag) * k * (1 - k)]); }
    for (i = 0; i < n; i++) { k = b1 - (2 * PI + b1 - t1) * i / n; a.push([zc[0] + R1 * M.cos(k), zc[1] + R1 * M.sin(k)]); } a.push(a[0]);
    var top = [0]; for (i = 1; i < a.length; i++) top.push(top[i - 1] + M.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1])); return { a: a, t: top, L: top[top.length - 1] };
  }
  function yolda(y, d) { d = (d % y.L + y.L) % y.L; var a = 0, b = y.t.length - 1, m; while (b - a > 1) { m = a + b >> 1; if (y.t[m] <= d) a = m; else b = m; } var k = (d - y.t[a]) / (y.t[b] - y.t[a] || 1); return [y.a[a][0] + (y.a[b][0] - y.a[a][0]) * k, y.a[a][1] + (y.a[b][1] - y.a[a][1]) * k]; }
  function zincirCiz() { zp = zinYol(sark); var p = zp.L / N, i, a, b, j; for (i = 0; i < N; i++) { a = yolda(zp, i * p + zkay); b = yolda(zp, (i + 1) * p + zkay); z0.rotation.set(0, 0, M.atan2(b[1] - a[1], b[0] - a[0])); for (j = 0; j < 2; j++) { z0.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ZZ + (j ? 1 : -1) * (i % 2 ? 0.013 : 0.018)); z0.updateMatrix(); plk.setMatrixAt(i * 2 + j, z0.matrix); } z0.position.set(a[0], a[1], ZZ); z0.updateMatrix(); mak.setMatrixAt(i, z0.matrix); } plk.instanceMatrix.needsUpdate = mak.instanceMatrix.needsUpdate = true; }
  (function () { N = M.round(zinYol(0).L / ADIM / 2) * 2; plk = new T.InstancedMesh(new T.BoxGeometry(ADIM * 1.25, 0.026, 0.004), Q.steel("#c9c2c0"), N * 2); mak = new T.InstancedMesh(new T.CylinderGeometry(0.0095, 0.0095, 0.03, 10).rotateX(PI / 2), Q.steel("#8d8482"), N); plk.castShadow = mak.castShadow = true; plk.frustumCulled = mak.frustumCulled = false; zg.add(plk, mak); zg.add(golge(G(put(Q.rod(R1 - 0.012, 0.012, Q.alu(), "z", 32), zc[0], zc[1], ZZ), put(Q.rod(R2 - 0.012, 0.012, Q.alu(), "z", 48), zc[2], zc[3], ZZ), put(Q.motor(0.115, 0.3, { wires: 0 }), zc[0], zc[1], 0.5), put(Q.tube(0.08, 0.42, 0.08, { p: 0.17 }), zc[0], 0.33, 0.5)))); })();
  var gerdir = G(put(Q.bearing(0.055, 0.05, "z"), 0, 0, 0, PI / 2), Q.bolts("hex", 0.028, [[0, 0, 0.03]], "z"), B(0.05, 0.26, 0.02, "#8d8482", 0, -0.02, -0.04)); zg.add(golge(gerdir));
  iz.zincir = function (v) { if (sark !== v) { sark = v; zincirCiz(); } var y = 0.84 - 0.128 - 0.05; gerdir.position.set(0.62, y - 0.17 * v, ZZ); gerdir.rotation.z = 0.35 * v; };
  /* pnömatik devre */
  var pg = new T.Group(), MAVI = "#5190d6", gost = [], cubuk = new T.Group(), hort = new T.Group(), kol = new T.Group(), puf = [], kompG = new T.Group(); rob.add(pg);
  function saat(x, y, z) { var g = new T.Group(), d = yuz(0.21, 0.21, 256), ib = G(B(0.012, 0.008, 0.085, C.red, 0, 0.012, -0.034), put(Q.rod(0.014, 0.014, pl("#231b1b"), "y", 16), 0, 0.012, 0)), c = d.x, i, a; c.fillStyle = "#f1eeec"; c.fillRect(0, 0, 256, 256); for (i = 0; i <= 15; i++) { a = (-135 + i * 18) * PI / 180; c.strokeStyle = i > 12 ? "#c8322a" : "#1f1b1c"; c.lineWidth = i % 3 ? 4 : 9; c.beginPath(); c.moveTo(128 + M.sin(a) * 118, 128 - M.cos(a) * 118); c.lineTo(128 + M.sin(a) * 94, 128 - M.cos(a) * 94); c.stroke(); } c.fillStyle = "#1f1b1c"; c.font = "600 30px 'IBM Plex Sans',sans-serif"; c.textAlign = "center"; [0, 60, 120].forEach(function (v) { a = (-135 + v * 1.8) * PI / 180; c.fillText(v, 128 + M.sin(a) * 68, 138 - M.cos(a) * 68); }); c.fillText("psi", 128, 226); d.t.needsUpdate = true; d.geometry = new T.CircleGeometry(0.105, 40); d.rotation.x = -PI / 2; d.position.y = 0.002; g.add(d, put(Q.lathe([[0.105, -0.06], [0.12, -0.05], [0.12, 0.012], [0.106, 0.012], [0.105, 0]], pl("#3a3536"), 40), 0, 0, 0), ib); g.position.set(x, y, z); g.rotation.set(0.45, 0, 0); pg.add(golge(g)); gost.push(ib); }
  (function () {
    var bak = new T.Group(); kompG.add(put(Q.motor(0.1, 0.26, { wires: 0, c: "#3a3536" }), 0, 0, 0, 0, PI / 2), put(Q.box(0.14, 0.2, 0.16, Q.alu("#a9a5a6")), 0.2, -0.06, 0), B(0.1, 0.03, 0.12, "#231b1b", 0.2, 0.14, 0)); [0, 1, 2, 3].forEach(function (i) { kompG.add(B(0.15, 0.012, 0.17, Q.alu("#8d8482"), 0.2, -0.03 + i * 0.045, 0)); }); kompG.position.set(-0.24, 0.33, -0.62); pg.add(golge(kompG));
    bak.add(put(Q.lathe([[0, -0.3], [0.06, -0.3], [0.11, -0.25], [0.11, 0.25], [0.06, 0.3], [0, 0.3]], Q.alu("#dedbd8"), 36, "x"), -0.02, 0.32, -0.98), B(0.06, 0.12, 0.12, Q.alu("#8d8482"), 0.24, 0.34, -0.62), B(0.24, 0.09, 0.14, "#231b1b", 0.13, 0.2, -0.42), B(0.05, 0.05, 0.1, C.amber, 0.03, 0.29, -0.42), put(Q.lathe([[0, -0.26], [0.062, -0.26], [0.062, 0.26], [0, 0.26]], Q.alu("#c9c2c0"), 30, "x"), 0, 0.62, -1.18), put(Q.lathe([[0.07, 0], [0.07, 0.05]], pl("#231b1b"), 30, "x"), -0.27, 0.62, -1.18), put(Q.lathe([[0.07, 0], [0.07, 0.05]], pl("#231b1b"), 30, "x"), 0.22, 0.62, -1.18), B(0.06, 0.3, 0.05, "#8d8482", -0.12, 0.28, -1.2), B(0.06, 0.3, 0.05, "#8d8482", 0.12, 0.28, -1.2));
    [[[0.02, 0.42, -0.62], [0.05, 0.46, -0.72], [-0.2, 0.44, -0.86], [-0.26, 0.4, -0.94]], [[0.28, 0.32, -0.98], [0.36, 0.33, -0.96], [0.34, 0.38, -0.8], [0.25, 0.4, -0.68]], [[0.25, 0.4, -0.56], [0.26, 0.38, -0.48], [0.24, 0.3, -0.44]], [[0.2, 0.28, -0.4], [0.32, 0.5, -0.5], [0.36, 0.72, -0.95], [0.24, 0.69, -1.18]]].forEach(function (y) { bak.add(Q.cable(y, 0.017, MAVI, 40)); }); pg.add(golge(Q.bake(bak)));
    hort.add(Q.cable([[0.06, 0.28, -0.4], [-0.2, 0.62, -0.5], [-0.34, 0.78, -0.95], [-0.24, 0.73, -1.18]], 0.017, MAVI, 50), put(Q.rod(0.0172, 0.03, pl("#2b4672"), "y", 14), -0.24, 0.725, -1.18, 0, 0, 0.5)); pg.add(golge(hort), golge(G(put(Q.lathe([[0.034, 0], [0.034, 0.05], [0.026, 0.06]], pl("#231b1b"), 20), -0.24, 0.675, -1.18), put(Q.lathe([[0.034, 0], [0.034, 0.05], [0.026, 0.06]], pl("#231b1b"), 20), 0.24, 0.675, -1.18))));
    cubuk.add(put(Q.rod(0.022, 0.5, Q.steel(), "x", 18), 0, 0, 0), B(0.05, 0.08, 0.08, C.amber, 0.26, -0.04, 0)); cubuk.position.set(0.05, 0.62, -1.18); pg.add(golge(cubuk));
    kol.add(put(Q.rod(0.022, 0.06, Q.steel(), "y", 16), 0, 0, 0), B(0.05, 0.022, 0.17, C.bar, 0, 0.03, -0.06)); kol.position.set(0.36, 0.38, -0.94); pg.add(golge(kol), B(0.08, 0.08, 0.08, Q.steel("#d9b36a"), 0.36, 0.29, -0.94));
    saat(-0.02, 0.5, -0.98); saat(0.24, 0.55, -0.66); for (var i = 0; i < 14; i++) { var o = new T.Mesh(new T.SphereGeometry(0.02, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); o.layers.set(1); pg.add(o); puf.push(o); }
  })();
  iz.hortum = function (v) { hort.position.set(-0.012 * v, 0.035 * v, 0); hort.rotation.z = 0.02 * v; };

  /* ===== Zor vakaların parçaları: her biri yalnız kendi vakasında görünür ===== */
  var OZEL = {}; function ozel(id, g) { g.visible = false; (OZEL[id] = OZEL[id] || []).push(g); rob.add(golge(g)); return g; } iz.ters = function () {};
  /* valf: pnömatik hub, iki telli kablo ve bobinin soketi */
  var hubG = ozel("valf", G()), ucG = new T.Group(), BU = [0.03, 0.352, -0.42], valK = null, valV = -1;
  var hubK = new T.Group(); hubK.position.y = 0.27; hubG.add(hubK); hubK.add(put(E.rbox(0.3, 0.07, 0.22, 0.02, pl("#231b1b")), -0.6, 0.2, -0.62), B(0.17, 0.006, 0.1, "#3a3536", -0.6, 0.271, -0.62), Q.bolts("cap", 0.012, [[-0.73, 0.272, -0.71], [-0.47, 0.272, -0.71], [-0.73, 0.272, -0.53], [-0.47, 0.272, -0.53]], "y")); [0, 1, 2, 3, 4, 5].forEach(function (i) { hubK.add(B(0.032, 0.03, 0.035, i === 5 ? C.amber : "#e6e2e2", -0.7 + i * 0.04, 0.262, -0.535)); }); hubK.add(put(E.mesh(new T.SphereGeometry(0.012, 12, 8), isikli(C.ok)), -0.66, 0.278, -0.65));
  hubG.add(B(0.05, 0.012, 0.06, "#231b1b", 0.03, 0.34, -0.42), B(0.036, 0.03, 0.04, "#e6e2e2", 0.03, 0.348, -0.42), put(Q.rod(0.012, 0.018, Q.steel("#d9b36a"), "y", 14), 0.14, 0.292, -0.42)); hubG.add(ucG);
  ucG.add(B(0.03, 0.03, 0.034, "#f1eeec", 0, 0.012, 0)); [-1, 1].forEach(function (z) { ucG.add(put(Q.rod(0.003, 0.03, Q.steel("#d98a4a"), "y", 8), 0, -0.012, 0.008 * z)); });
  iz.bobin = function (v) { ucG.position.set(BU[0] - 0.085 * v, BU[1] + 0.028 * v + 0.012, BU[2] + 0.06 * v); ucG.rotation.set(0.5 * v, 0, 1.15 * v); if (!hubG.visible || M.abs(valV - v) < 0.01) return; valV = v; if (valK) { valK.children.forEach(function (o) { o.geometry.dispose(); }); hubG.remove(valK); }
    valK = G(); [[C.red, 0.008], ["#1d1a1a", -0.008]].forEach(function (c) { var p = ucG.position, y = M.cos(1.15 * v), x = -M.sin(1.15 * v); valK.add(Q.cable([[-0.5 + c[1], 0.545, -0.53], [-0.49 + c[1], 0.53, -0.46], [-0.36, 0.45, -0.42 + c[1]], [-0.2, 0.4 + 0.02 * v, -0.4 + c[1]], [p.x + x * 0.09, p.y + y * 0.09, p.z + c[1]], [p.x + x * 0.035, p.y + y * 0.035, p.z + c[1]]], 0.0065, c[0], 60)); }); hubG.add(golge(valK)); };
  /* üst sınır anahtarı: küçük mikro anahtar, metal yaprak, iki tel */
  var SN = [1.0, 1.2, 1.1], sinG = ozel("sinir", G()), yaprak = new T.Group(), dugme = B(0.018, 0.016, 0.022, C.red, 0.055, 0.078, 0);
  sinG.add(B(0.2, 0.11, 0.012, Q.alu("#a9a5a6"), 0, -0.03, 0.045), put(E.rbox(0.15, 0.078, 0.055, 0.008, pl("#231b1b")), 0, 0, 0), dugme, put(Q.bolts("cap", 0.011, [[-0.045, 0.02, -0.03], [0.045, 0.02, -0.03]], "z"), 0, 0, 0, 0, PI), yaprak); [-0.05, 0, 0.05].forEach(function (x) { sinG.add(B(0.012, 0.03, 0.004, Q.steel("#d9b36a"), x, -0.028, 0)); });
  yaprak.add(B(0.17, 0.004, 0.034, Q.steel(), 0.085, 0, 0), put(Q.rod(0.013, 0.03, Q.steel(), "z", 16), 0.17, 0.012, -0.015)); yaprak.position.set(-0.07, 0.08, 0); [[C.red, -0.05], ["#1d1a1a", 0.05]].forEach(function (c) { sinG.add(Q.cable([[c[1], -0.02, 0], [c[1], -0.09, 0], [c[1] - 0.03, -0.22, 0.03], [c[1] * 0.3 - 0.06, -0.4, 0.03]], 0.007, c[0], 40)); }); sinG.position.set(SN[0], SN[1], SN[2]);
  iz.sinir = function (v) { yaprak.rotation.z = 0.26 - 0.24 * v; dugme.position.y = 0.078 - 0.01 * v; };
  /* telsizin namlulu fişi ve kelepçesi */
  var fisG = ozel("fis", G()), fisU = new T.Group(), fisK = G(B(0.13, 0.014, 0.075, "#e6e2e2", 0, 0, 0), B(0.014, 0.1, 0.03, "#e6e2e2", -0.062, 0, 0), B(0.014, 0.1, 0.03, "#e6e2e2", 0.062, 0, 0));
  fisU.add(put(Q.rod(0.026, 0.1, pl("#231b1b"), "y", 24), 0, -0.083, 0), put(Q.rod(0.017, 0.055, Q.steel("#d9b36a"), "y", 20), 0, -0.012, 0), put(Q.lathe([[0.014, 0], [0.018, 0.01], [0.022, 0.05], [0.026, 0.055]], pl("#3a3536"), 20), 0, -0.165, 0)); [0, 1, 2, 3].forEach(function (i) { fisU.add(put(E.mesh(new T.TorusGeometry(0.0265, 0.002, 6, 24), pl("#3a3536")), 0, -0.12 + i * 0.018, 0, PI / 2)); }); fisU.scale.setScalar(1.55); fisK.scale.setScalar(1.3); fisG.add(fisU, fisK, put(telCift(TEL.slice(0, 6).concat([[-0.5, 0.75, -1.225], [-0.5, 0.95, -1.235]])), 0.486, -1.148, 1.225)); fisG.position.set(-0.486, 1.148, -1.225);
  iz.fis = function (v) { fisU.position.y = -0.045 * v; fisU.rotation.z = 0.1 * v; fisK.visible = v < 0.5; fisK.position.y = -0.12 - 0.12 * v; };
  /* kolun 40 A kesicisi ve taşıma pimi */
  var kkG = ozel("pim", G()), kkU = G(B(0.1, 0.1, 0.045, new T.MeshStandardMaterial({ color: E.col(C.amber), roughness: 0.3 }), 0, 0.045, 0), B(0.06, 0.002, 0.02, Q.steel(), 0, 0.146, 0), B(0.016, 0.05, 0.008, Q.steel(), -0.028, 0, 0), B(0.016, 0.05, 0.008, Q.steel(), 0.028, 0, 0)); kkG.add(kkU);
  iz.kolKes = function (v) { kkU.position.set(0.3, 0.31 + 0.045 * v, 0.47); kkU.rotation.z = 0.24 * v; };
  var pimG = ozel("pim", G()), serit = new T.Mesh(new T.PlaneGeometry(0.075, 0.34, 1, 14), new T.MeshStandardMaterial({ color: E.col(C.red), roughness: 0.75, side: T.DoubleSide })), sp = serit.geometry.attributes.position; for (var si = 0; si < sp.count; si++) { var sy = 0.17 - sp.getY(si); sp.setZ(si, 0.02 * M.sin(sy * 15)); sp.setX(si, sp.getX(si) + 0.03 * M.sin(sy * 7)); } serit.geometry.computeVertexNormals();
  pimG.add(put(Q.rod(0.016, 0.3, Q.steel(), "z", 18), 0, 0, -0.12), put(Q.rod(0.028, 0.02, Q.steel("#8d8482"), "z", 20), 0, 0, -0.13), put(E.mesh(new T.TorusGeometry(0.04, 0.005, 8, 28), Q.steel()), 0, -0.036, -0.135), put(serit, 0, -0.24, -0.14));
  iz.pim = function (v) { pimG.scale.setScalar(v > 0.02 ? 1 : 0.0001); pimG.position.set(1.42, 0.95, 0.85 - 0.35 * (1 - v)); };
  /* akünün yaş etiketi ve aksa dolanan halı ipliği */
  var etG = ozel("eski", G()), etk = yuz(0.2, 0.13, 256), etY = ""; etk.rotation.set(-PI / 2, 0, PI / 2); etk.position.set(-0.86, 0.703, 0.02); etG.add(etk);
  iz.eski = function (v) { var t = v > 0.5 ? "2021" : "2026"; if (t === etY) return; etY = t; var x = etk.x; x.fillStyle = "#f5f4f4"; x.fillRect(0, 0, 256, 166); x.fillStyle = "#1f1b1c"; x.font = "600 92px 'IBM Plex Sans',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, 128, 88); etk.t.needsUpdate = true; };
  var ipG = G(), ipM = -1; (function () { var a = [], i, t; for (i = 0; i <= 420; i++) { t = i / 420 * 2 * PI * 21; a.push([M.cos(t) * (0.085 + 0.016 * Q.rnd(i)), M.sin(t) * (0.085 + 0.016 * Q.rnd(i + 300)), (Q.rnd(M.floor(i / 9) + 40) - 0.5) * 0.05]); } a.push([0.1, -0.1, 0.02], [0.13, -0.19, 0.03], [0.1, -0.26, 0.02]); ipG.add(Q.cable(a, 0.0045, "#c3d3e2", 1500)); golge(ipG); })();
  iz.iplik = function (v, m) { if (ipM !== m) { ipM = m; u.mods[m].userData.steer.add(ipG); } ipG.visible = v > 0.05; ipG.scale.setScalar(M.max(0.01, v)); var w = u.mods[m].userData.wheel.position; ipG.position.set(w.x, w.y, w.z + IPZ * SZ[m]); };
  /* kol kablosu: kısa bağlanınca kol kalkarken CAN konnektörünü çeker */
  var payG = ozel("pay", G()), payK = null, payS = "", bag2 = put(E.mesh(new T.TorusGeometry(0.066, 0.008, 8, 28), pl("#f1eeec")), 0.075, 0.41, 0.86, 0, PI / 2); payG.add(bag2); iz.pay = function () {};
  function payCiz() { var v = an.pay == null ? 1 : an.pay, aci = dur.kol.kol, t = M.max(0, M.min(1, (aci - 12) / 20)), c = v * t, s0 = v.toFixed(2) + aci.toFixed(1), a = aci * PI / 180, o = KON[2], e, x, y; if (s0 === payS) return; payS = s0; if (payK) { payK.geometry.dispose(); payG.remove(payK); }
    x = 1.152 + 0.34 * M.cos(a) - 0.06 * M.sin(a); y = 0.816 + 0.34 * M.sin(a) + 0.06 * M.cos(a); e = v > 0.5 ? [0.075 + 0.05 * c, 0.475 + 0.03 * c, 0.86] : [0.42, 0.24, 0.72];
    payK = Q.cable([[x, y, 0.62], [1.152 - 0.08 * M.sin(a), 0.887 + 0.02 * M.cos(a), 0.62], [0.86, 0.8 - 0.05 * (1 - c), 0.62], [0.5, 0.66 - 0.24 * (1 - t * v), 0.78], [0.26, 0.565 - 0.13 * (1 - t * v), 0.865], e], 0.014, "#5b3350", 90); payK.castShadow = true; payG.add(payK); bag2.visible = v > 0.5; bag2.position.set(0.075 + 0.05 * c, 0.41 + 0.03 * c, 0.86);
    [0, 1].forEach(function (i) { var q = o.g.children[i]; if (q.userData.x == null) { q.userData.x = q.position.x; q.userData.y = q.position.y; } q.position.x = q.userData.x - 0.08 * c; q.position.y = q.userData.y + 0.03 * c; q.rotation.z = 0.16 * c; }); }
  var IPZ = 0.09;

  /* ===== Yerler: bakılan nokta, yön (dönüş, eğim), sığacak yarıçap ===== */
  function yer(id) {
    var m = +id.slice(-1), k = isNaN(m) ? id : id.slice(0, -1), x = SX[m], z = SZ[m], y = m === 1 ? 1.5 : M.atan2(x, z), a = { p: [0, 0.4, 0], y: 0.75, e: 0.6, r: 1.9 };
    function A(p, yon, e, r) { return { p: p, y: yon, e: e, r: r }; }
    if (isNaN(m)) return ({
      aku: function () { return A([-0.65, 0.63, 0.2], 1.1, 0.75, 0.5); }, akuG: function () { return A([-1.02, 0.72, -0.12], 1.1, 0.75, 0.7); }, kesG: function () { return A([-0.38, 0.33, 0.33], 0.9, 0.85, 0.5); }, kesC: function () { return A([-0.15, 0.33, 0.33], 0.6, 0.85, 0.5); }, kesici: function () { return A([-0.27, 0.36, 0.33], 0.7, 0.85, 0.5); }, pano: function () { return A([-0.05, 0.35, 0.32], 0.5, 0.95, 0.55); }, sys: function () { return A([0.66, 0.34, -0.3], 0.7, 1, 0.55); }, kesSag: function () { return A([0.42, 0.36, 0.5], 0.4, 0.95, 0.5); },
      sigorta: function () { return A([0.56, 0.42, 0.33], 0.7, 0.9, 0.27); }, telG: function () { return A([0.6, 0.33, 0.44], 0.7, 0.9, 0.4); }, telC: function () { return A([0.58, 0.33, 0.22], 0.7, 0.9, 0.4); }, telT: function () { return A([-0.5, 1.1, -1.19], 0.5, 0.35, 0.5); }, telsiz: function () { return A([-0.5, 1.3, -1.3], PI - 0.35, 0.2, 0.6); }, ezik: function () { return A([-0.5, 0.52, -1.19], 0.35, 0.6, 0.27); }, telOrta: function () { return A([-0.42, 0.3, -0.5], 0.6, 0.95, 0.5); },
      kolMot: function () { return A([0.21, 0.86, 0.5], PI + 0.3, 0.6, 0.5); }, gerdirici: function () { return A([0.62, 0.68, 0.72], PI + 0.25, 0.42, 0.5); }, zincir: function () { return A([0.66, 0.84, 0.69], PI + 0.1, 0.4, 0.75); }, mentese: function () { return A([1.152, 0.816, 0.69], PI + 0.5, 0.35, 0.5); }, kolKes: function () { return A([0.3, 0.36, 0.5], PI + 0.3, 1, 0.5); },
      kolKesG: function () { return A([0.26, 0.33, 0.38], PI + 0.3, 1, 0.4); }, kolKesC: function () { return A([0.34, 0.34, 0.56], PI + 0.3, 1, 0.4); }, sinir: function () { return A([SN[0] + 0.03, SN[1] + 0.05, SN[2]], PI + 0.35, 0.45, 0.32); }, kolKab: function () { return A([0.5, 0.56, 0.8], PI + 0.2, 0.5, 0.62); }, kolu: function () { var a = dur.kol.kol * PI / 180; return A([1.152 + 0.55 * M.cos(a), 0.816 + 0.55 * M.sin(a), 0.6], PI + 0.3, 0.42, 1.5); }, diz: function () { return A([2.2, 0.3, -0.1], 1.15, 0.45, 0.75); },
      hub: function () { return A([-0.52, 0.56, -0.55], 0.3, 0.95, 0.42); }, bobin: function () { return A([-0.01, 0.38, -0.4], 0.25, 0.8, 0.27); },
      komp: function () { return A([-0.24, 0.44, -0.62], 0.3, 0.9, 0.45); }, depo: function () { return A([-0.02, 0.5, -0.98], 0.2, 0.95, 0.42); }, vana: function () { return A([0.36, 0.42, -0.94], 0.4, 0.95, 0.42); }, reg: function () { return A([0.24, 0.55, -0.66], 0.3, 0.95, 0.4); }, valf: function () { return A([0.13, 0.3, -0.42], 0.3, 0.95, 0.42); }, hortum: function () { return A([-0.24, 0.72, -1.18], 0.15, 0.7, 0.32); }, silindir: function () { return A([0.12, 0.66, -1.18], 0.25, 0.7, 0.5); }, pno: function () { return A([0.05, 0.45, -0.85], 0.35, 0.95, 0.85); }, rsl: function () { return A([-1.23, 1.4, 0.4], 0.4, 0.3, 0.6); }, kol: function () { return A([0.9, 0.9, 0.2], 2.5, 0.5, 1.7); }
    }[id] || function () { return a; })();
    if (kolda && (k === "mot" || k === "ek")) return A(k === "mot" ? [TAH[m][0], 0.78, TAH[m][1]] : [1.12 * x, 0.6, 0.72 * z], PI + 0.3, 0.85, 0.48); /* kol vakalarında ön taraf kapalı, arkadan bakılır */
    if (k === "tek" && OZEL.eski[0].visible) return A([1.1 * x, 0.2, 1.1 * z], z > 0 ? 0.3 * x : PI - 0.3 * x, 0.08, 0.42); /* aks yandan görünür */
    if (k === "tek") return A([1.02 * x, 0.2, 1.02 * z], y, 0.06, 0.5); if (k === "mil") return A([TAH[m][0], 0.92, TAH[m][1]], m === 1 ? 1.2 : z > 0 ? 0.35 * x : PI - 0.35 * x, 0.7, 0.42); if (k === "yon") return A([1.02 * x, 0.22, 1.02 * z], y, 0.42, 0.62); if (k === "mot") return A([TAH[m][0], 0.78, TAH[m][1]], y - 0.5 * x * z, 0.85, 0.48); if (k === "pin") return A([1.18 * x, 0.62, 1.18 * z], m === 1 ? 1.2 : z > 0 ? 0.35 * x : PI - 0.35 * x, 0.7, 0.42); if (k === "enk") return A([1.037 * x, 0.64, 1.037 * z], y, 0.95, 0.3); if (k === "ek") return A([1.12 * x, 0.6, 0.72 * z], y, 0.8, 0.45);
    if (k === "can") { var p = KON[m].g.position; if (kolda) return A([p.x, p.y + 0.06, p.z], PI + 0.25, 0.75, 0.32); return A([p.x, p.y + 0.06, p.z], [0.7, 1.2, 0.4, 0.3][m], 0.9, 0.3); } return a;
  }

  /* ===== Kamera ===== */
  var k = [0.3, 0.55, 0, 0.75, 0.32, 9], he = k.slice(), kutu = [0, 0, 1, 1], kirli = 3, sade = E.calm;
  function sigdir(rad) { return rad / TAN * M.max(H / kutu[3], H / kutu[2]); }
  function git(id, yakin) { var y = yer(id), a = y.y; while (a - k[3] > PI) a -= 2 * PI; while (a - k[3] < -PI) a += 2 * PI; he = [y.p[0], y.p[1], y.p[2], a, y.e, sigdir(y.r * 0.86 * (yakin || 1))]; kirli = 3; }
  function genel(yon, egim, rad, m) { var a = yon; while (a - k[3] > PI) a -= 2 * PI; while (a - k[3] < -PI) a += 2 * PI; he = [m ? m[0] : 0.2, m ? m[1] : 0.3, m ? m[2] : 0, a, egim, sigdir(rad)]; kirli = 3; }
  function cevir(dx, dy) { he[3] -= dx * 0.006; he[4] = M.max(-0.12, M.min(1.45, he[4] + dy * 0.005)); kirli = 3; }
  function yaklas(c) { he[5] = M.max(1.2, M.min(sigdir(3.4), he[5] * c)); kirli = 3; }
  function bolge(x, y, w, h) { var o = kutu[3] > 1 ? he[5] * M.min(kutu[2], kutu[3]) / H : 0; kutu = [x, y, w, h]; if (o) { he[5] = o * H / M.min(w, h); } kirli = 3; }
  function boyut() { W = document.documentElement.clientWidth; H = innerHeight; r.setPixelRatio(AKICI.oran(innerWidth, innerHeight)); r.setSize(W, H, false); kam.aspect = W / H; kirli = 3; }
  var v3 = new T.Vector3(); function ekranda(p) { v3.set(p[0], p[1], p[2]).project(kam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H, v3.z < 1]; }
  /* uzaktan yakına: fenerin baktığı yer, odak noktasından geçen düzlemde */
  var isiN = [0, 0]; function isikAc(v) { fenerH = v ? 1 : 0; kirli = 3; } function isikYon(x, y) { isiN = [x, y]; kirli = 3; } var fenerK = 0, fenerH = 0, ray = new T.Raycaster(), duz = new T.Plane(), nok = new T.Vector3();

  /* ===== Görünen durum ===== */
  var an = {}, hedefA = {}, son = {}, dur = HESAP.yeni(), itme = [0, 0, 0, 0], tekA = [0, 0, 0, 0], milA = [0, 0, 0, 0], elYon = [0, 0, 0, 0], sars = {}, telV = 1;
  function ariza(a, hemen) { ["kutup", "pinyon", "sigorta", "ezik", "can", "miknatis", "zincir", "hortum", "ters", "bobin", "sinir", "fis", "kolKes", "pim", "eski", "iplik", "pay"].forEach(function (n) { var v = a[n], var_ = v != null && v !== false; hedefA[n] = var_ ? 1 : 0; if (typeof v === "number") son[n] = v; if (hemen) an[n] = hedefA[n]; }); telV = HESAP.bagli(a) ? 1 : 0; kirli = 3; }
  function kur(v) { kolda = v.govde === "kol"; pg.visible = v.govde === "pno"; zg.visible = kolda; kol.rotation.y = 0; for (var n in OZEL) OZEL[n].forEach(function (g) { g.visible = n === v.id; }); telTam.visible = v.id !== "fis"; valV = -1; payS = ""; if (v.id !== "eski") ipG.visible = false; if (v.id !== "pay") [0, 1].forEach(function (i) { var q = KON[2].g.children[i]; if (q.userData.x != null) { q.position.x = q.userData.x; q.position.y = q.userData.y; q.rotation.z = 0; } }); }
  function ac(o, hemen) { acikH = o ? 1 : 0; if (hemen || sade) acik = acikH; kirli = 3; }
  /* elle: iter, çeker, yoklar; görünen tepkiyi arızanın kendisi belirler */
  function el(id, a) {
    var m = +id.slice(-1); if (id.indexOf("tek") === 0) itme[m] = a.pinyon === m ? 15 : a.iplik === m ? 1.2 : 7; else if (id.indexOf("yon") === 0) elYon[m] = 1; else sars[id] = 1; kirli = 3;
  }
  function vana(ackapa) { kol.userData.h = ackapa ? 0 : PI / 2; kirli = 3; }
  function kare(dt, s0, calis) {
    if (s0) dur = s0; var oyn = calis, i, n, d, q = sade ? 1 : 1 - M.exp(-dt * 5.2), son5;
    for (i = 0; i < 6; i++) { d = he[i] - k[i]; if (M.abs(d) > 0.0006) { k[i] += d * q; oyn = true; } }
    if (acik !== acikH) { acik += M.sign(acikH - acik) * dt / 1.1; if (M.abs(acik - acikH) < dt) acik = acikH; oyn = true; }
    ust.forEach(function (n, i) { var z = M.max(0, M.min(1, acik * 1.6 - i * 0.12)), o = P[n]; if ((n === "intake" || n === "dikme") && kolda) z = 0; o.position.y = z * z * 6; o.visible = z < 0.98; }); direk.visible = acik > 0.3;
    for (n in hedefA) { d = hedefA[n]; if (an[n] == null) an[n] = d; if (an[n] !== d) { an[n] += (d - an[n]) * M.min(1, dt * 5); if (M.abs(d - an[n]) < 0.004) an[n] = d; oyn = true; } iz[n](an[n], son[n] || 0); }
    for (n in sars) { if ((sars[n] -= dt / 0.9) <= 0) delete sars[n]; oyn = true; }
    function s1(id, g) { return sars[id] ? M.sin((1 - sars[id]) * 22) * sars[id] * g : 0; }
    pabuc.rotation.y = s1("aku", an.kutup ? 0.5 : 0.015); civata.rotation.y = s1("aku", an.kutup ? 1.4 : 0); 
    KON.forEach(function (o, i) { var b = son.can === i && an.can > 0.5; o.k.position.z = s1("can" + i, b ? 0.05 : 0.004); if (b && sars["can" + i]) o.k.position.x = 0.085 + 0.05 * M.sin(sars["can" + i] * PI); });
    zg.position.y = 0; if (sars.zincir && zg.visible) { sark = an.zincir * (1 + 0.45 * M.sin(sars.zincir * 14) * sars.zincir) + 0.03 * M.sin(sars.zincir * 20) * sars.zincir; zincirCiz(); sark = -1; }
    if (fisG.visible) { fisU.rotation.x = s1("telT", an.fis > 0.5 ? 0.22 : 0.01) + (calis && an.fis > 0.5 ? 0.12 * M.sin(dur.t * 40) * M.min(1, M.abs(dur.mod[0].motor)) : 0) + (dur.temas > 0 ? 0.25 : 0); } if (kkG.visible) kkU.rotation.x = s1("kolKes", an.kolKes > 0.5 ? 0.3 : 0.01); if (sars.sinir) { d = M.sin(sars.sinir * PI); yaprak.rotation.z -= an.sinir > 0.5 ? 0.01 * d : 0.24 * d; dugme.position.y -= an.sinir > 0.5 ? 0 : 0.01 * d; } if (sars.bobin && hubG.visible) ucG.position.x += s1("bobin", an.bobin > 0.5 ? 0.02 : 0.001); if (payG.visible) payCiz();
    hort.position.x += s1("hortum", an.hortum > 0.5 ? 0.03 : 0.003); sig.rotation.z = s1("sigorta", 0.05);
    for (i = 0; i < 4; i++) {
      m1 = u.mods[i].userData; if (itme[i] > 0.02) { itme[i] *= M.exp(-dt * (hedefA.pinyon && son.pinyon === i ? 0.35 : 3.2)); oyn = true; } else itme[i] = 0; tekA[i] += (dur.mod[i].tek * 15 + itme[i]) * dt; milA[i] += (hedefA.ters && son.ters === i ? -1 : 1) * dur.mod[i].motor * 22 * dt + (hedefA.pinyon && son.pinyon === i ? 0 : itme[i] * dt * 2.4);
      m1.wheel.rotation.z = -tekA[i]; miller[i].rotation.y = milA[i]; if (elYon[i] > 0) { elYon[i] = M.max(0, elYon[i] - dt / 2.2); oyn = true; } m1.steer.rotation.y = (dur.mod[i].aci + elAci(i)) * PI / 180;
    }
    var yan = calis ? dur.t % 0.9 < 0.45 : true; rsl.material.emissiveIntensity = yan ? 1.7 : 0; isiklar.forEach(function (m, i) { m.emissiveIntensity = (dur.kop ? 0 : telV) * (calis && i ? 1.2 * (M.sin(dur.t * (17 + i * 9)) > 0 ? 1 : 0.15) : 1.2); m.color.copy(E.col(telV && !dur.kop ? C.ok : "#4a4446")); });
    var arm = P.intake.userData.arm; arm.rotation.z = kolda ? dur.kol.kol * PI / 180 : PI / 4; if (kolda && (calis || dur.elKol)) { zkay = dur.kol.motor * PI / 180 * R1; zincirCiz(); }
    if (pg.visible) {
      gost[0].rotation.y = -(-135 + dur.depo * 1.8) * PI / 180; gost[1].rotation.y = -(-135 + dur.is * 1.8) * PI / 180; cubuk.position.x = 0.05 + 0.24 * dur.sil; kompG.position.y = 0.33 + (dur.komp && calis && !sade ? M.sin(dur.t * 90) * 0.005 : 0); d = (kol.userData.h || 0) - kol.rotation.y; if (M.abs(d) > 0.004) { kol.rotation.y += d * M.min(1, dt * 9); oyn = true; }
      d = an.hortum > 0.5 && dur.is > 5; puf.forEach(function (o, i) { var f = ((dur.t + (sars.hortum ? performance.now() / 1000 : 0)) * 1.6 + i / 14) % 1; o.material.opacity = d ? 0.55 * (1 - f) : 0; o.position.set(-0.26 - f * 0.22 + 0.05 * M.sin(i * 7) * f, 0.74 + f * 0.16, -1.18 + 0.12 * M.cos(i * 5) * f); o.scale.setScalar(0.4 + f * 1.6); }); if (d && sars.hortum) oyn = true;
    }
    fenerK += (fenerH - fenerK) * M.min(1, dt * 7); if (M.abs(fenerH - fenerK) > 0.01) oyn = true; else fenerK = fenerH; r.toneMappingExposure = 0.5 - 0.2 * fenerK; fener.intensity = 6.5 * fenerK;
    if (!oyn && kirli <= 0) return false; if (kirli > 0) kirli--;
    d = k[5]; kam.position.set(k[0] + M.sin(k[3]) * M.cos(k[4]) * d, k[1] + M.sin(k[4]) * d, k[2] + M.cos(k[3]) * M.cos(k[4]) * d); kam.lookAt(k[0], k[1], k[2]); kam.setViewOffset(W, H, W / 2 - (kutu[0] + kutu[2] / 2), H / 2 - (kutu[1] + kutu[3] / 2), W, H); kam.updateMatrixWorld();
    if (fenerK > 0) { ray.setFromCamera({ x: isiN[0], y: isiN[1] }, kam); nok.set(k[0], k[1], k[2]); duz.setFromNormalAndCoplanarPoint(kam.getWorldDirection(v3).negate(), nok); if (ray.ray.intersectPlane(duz, nok)) fener.target.position.copy(nok); fener.position.copy(kam.position).add(v3.set(0, 0.25, 0)); fener.target.updateMatrixWorld(); }
    r.render(s, kam); return true;
  }
  var m1; function elAci(i) { return elYon[i] > 0 ? 25 * M.sin(M.min(1, (1 - elYon[i]) * 1.25) * PI) : 0; }
  boyut();
  return { yer: yer, git: git, genel: genel, cevir: cevir, yaklas: yaklas, bolge: bolge, boyut: boyut, ekran: ekranda, ariza: ariza, kur: kur, ac: ac, el: el, vana: vana, elAci: elAci, itme: function (i) { return itme[i]; }, kare: kare, dokun: dokun, olcerYaz: ekranYaz, isik: isikAc, isikYon: isikYon, boya: function () { kirli = 3; }, r: r, durum: function () { return { k: k, he: he, acik: acik }; }, yakin: function () { return he[5] < sigdir(1.3); } };
})();
