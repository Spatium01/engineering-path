/* Ayarla ve Sür: saha, robot, hayalet, iz, kamera. 1 birim = 25 cm; saha (x, y) → sahne (4x, yükseklik, -4y). */
window.CIZIM = (function () {
  "use strict";
  var T = THREE, Q = Parts, E = EP, H = HESAP, P = PARKUR, PI = Math.PI, K = 4, cv = document.getElementById("saha"), r;
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" }); } catch (e) { return null; }
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.52; r.shadowMap.enabled = !window.HAFIF; r.shadowMap.type = T.PCFSoftShadowMap; r.localClippingEnabled = true;
  var s = new T.Scene(), kam = new T.PerspectiveCamera(36, 1, 1, 260), ODA = KOYUTON("#1f5f63"); kam.layers.enable(1); s.environment = ISIK(r); r.setClearColor(new T.Color(ODA), 1);
  var gun = new T.DirectionalLight(0xffffff, 1.7); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); gun.shadow.radius = 4; gun.shadow.normalBias = 0.04; gun.shadow.camera.near = 5; gun.shadow.camera.far = 90; s.add(gun, gun.target);
  function V(x, y, z) { return new T.Vector3(x, y, z); }
  function mat(c, o) { return new T.MeshStandardMaterial(Object.assign({ color: E.col(c), roughness: 0.92, envMapIntensity: 0.6 }, o)); }
  function duz(c, o) { return new T.MeshBasicMaterial(Object.assign({ color: E.col(c), toneMapped: false, transparent: true, depthWrite: false }, o)); }
  function serit(w, d, m, x, y, h) { var o = new T.Mesh(new T.PlaneGeometry(w * K, d * K).rotateX(-PI / 2), m); o.position.set(x * K, h || 0.02, -y * K); o.receiveShadow = !m.isMeshBasicMaterial; return o; }

  /* ===== Saha: ölçüler 2026 REBUILT; parçalar sade ===== */
  var KIR = "#a92e26", MAV = "#3f74b5", W = P.EN, B = P.BOY;
  function hub(renk) { /* gövde 1,19 m kare, ağız 1,06 m altıgen, 1,83 m yukarıda, arkasında ağ */
    var g = new T.Group(), b = new T.Group(), al = Q.alu("#a5a2a6"), dark = Q.plastic("#2b282a"), R = 2.44, i, e;
    b.add(Q.put(Q.box(4.5, 4.7, 4.5, dark), 0, 0.1, 0)); [-2.3, 2.3].forEach(function (x) { [-2.3, 2.3].forEach(function (z) { b.add(Q.put(Q.box(0.18, 4.9, 0.18, al), x, 0, z)); }); });
    [0, 2.4, 4.75].forEach(function (y) { [-2.3, 2.3].forEach(function (k) { b.add(Q.put(Q.box(4.76, 0.16, 0.16, al), 0, y, k), Q.put(Q.box(0.16, 0.16, 4.76, al), k, y, 0)); }); });
    for (i = 0; i < 6; i++) { e = E.group(Q.put(Q.box(R, 0.2, 0.16, Q.plastic(renk)), 0, 7.2, R * 0.866), Q.put(Q.box(0.12, 2.5, 0.12, al), R / 2, 4.8, R * 0.866)); e.rotation.y = i * PI / 3; b.add(e); }
    for (i = -3; i < 4; i++) b.add(Q.put(Q.box(0.05, 5, 0.05, al), i * 0.7, 7.3, -2.2)); for (i = 0; i < 8; i++) b.add(Q.put(Q.box(4.25, 0.05, 0.05, al), 0, 7.9 + i * 0.62, -2.2));
    var koni = Q.plastic("#6a666b"); koni.side = T.DoubleSide; g.add(Q.bake(b), E.mesh(new T.CylinderGeometry(R, 1.5, 2.3, 6, 1, true).rotateY(PI / 6), koni, 0, 6.05, 0)); return g;
  }
  var saha = new T.Group(), hublar = [], duvarlar = [];
  (function () {
    var g = new T.Group(), al = Q.alu("#a5a2a6"), i, zemin = new T.Mesh(new T.BoxGeometry(W * K, 0.6, B * K), mat("#46585a", { roughness: 1, envMapIntensity: 0.5 })); zemin.position.set(W * K / 2, -0.3, -B * K / 2); zemin.receiveShadow = true; saha.add(zemin);
    saha.add(serit(0.05, B, mat("#e6e2e2"), W / 2, B / 2)); [[4.03, KIR], [W - 4.03, MAV]].forEach(function (a) { saha.add(serit(0.05, B, mat(a[1]), a[0], B / 2)); });
    [[P.HX, KIR, -PI / 2], [W - P.HX, MAV, PI / 2]].forEach(function (a) {
      var x = a[0], h = hub(a[1]), m = mat(a[1], { roughness: 0.6, envMapIntensity: 0.8 }); h.position.set(x * K, 0, -P.HY * K); h.rotation.y = a[2]; hublar.push(h); saha.add(h);
      [-1, 1].forEach(function (y) { /* BUMP ve TRENCH */
        var sh = new T.Shape(), R = P.RAMPA * K, t = P.TEPE * K, u = (P.DIS - P.KEN) * K, o, k; sh.moveTo(-R, 0); sh.lineTo(-t, P.BY * K); sh.lineTo(t, P.BY * K); sh.lineTo(R, 0); sh.closePath();
        o = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: u, bevelEnabled: false }), m); o.position.set(x * K, 0, -(P.HY + (y > 0 ? P.DIS : -P.KEN)) * K); o.castShadow = o.receiveShadow = true; saha.add(o);
        k = P.HY + y * (P.DIS + 0.06); g.add(Q.put(Q.box(1.2 * K, 1.02 * K, 0.12 * K, al), x * K, 0, -k * K), Q.put(Q.box(1.2 * K, 0.1 * K, (P.HY - P.DIS - 0.13) * K, Q.plastic("#2b282a")), x * K, 0.565 * K, -(P.HY + y * (P.DIS + 0.13 + P.HY) / 2) * K), Q.put(Q.box(1.24 * K, 0.07 * K, 0.16 * K, Q.plastic(a[1])), x * K, 1.022 * K, -k * K));
      });
    });
    [[0, KIR, 1, 3.75], [W, MAV, -1, B - 3.75]].forEach(function (a) { /* duvar ve TOWER */
      var x = (a[0] - a[2] * 0.05) * K, dv = new T.Group(), cam = FRC.clear(0.05, 0.9 * K, B * K, x, 1.48 * K, -B * K / 2); dv.add(Q.put(Q.box(0.2, 0.92 * K, B * K, Q.plastic("#d9d5d4")), x, 0, -B * K / 2), Q.put(Q.box(0.24, 0.1 * K, B * K, Q.plastic(a[1])), x, 0.92 * K, -B * K / 2), Q.put(Q.box(0.2, 0.06 * K, B * K, al), x, 1.94 * K, -B * K / 2)); for (i = 0; i < 4; i++) dv.add(Q.put(Q.box(0.2, 1 * K, 0.2, al), x, 1 * K, -B * K * i / 3)); dv = E.group(Q.bake(dv), cam); saha.add(dv); duvarlar.push(dv);
      var tx = (a[0] + a[2] * 1) * K; g.add(Q.put(Q.box(1.05 * K, 0.1, 1.14 * K, al), (a[0] + a[2] * 0.525) * K, 0, -a[3] * K)); [-0.41, 0.41].forEach(function (z) { g.add(Q.put(Q.box(0.18, 1.83 * K, 0.18, al), tx, 0, -(a[3] + z) * K)); }); [0.69, 1.14, 1.6].forEach(function (y) { g.add(Q.put(Q.box(0.17, 0.17, 1.19 * K, Q.plastic(a[1])), tx, y * K, -a[3] * K)); });
    });
    [0, B].forEach(function (y) { var z = -y * K + (y ? -0.1 : 0.1); g.add(Q.put(Q.box(W * K, 0.12, 0.16, al), W * K / 2, 0.5 * K, z), Q.put(Q.box(W * K, 0.12, 0.16, al), W * K / 2, 0, z)); for (i = 0; i <= 11; i++) g.add(Q.put(Q.box(0.14, 0.5 * K, 0.14, al), W * K * i / 11, 0, z)); saha.add(FRC.clear(W * K, 0.48 * K, 0.04, W * K / 2, 0.25 * K, z)); });
    saha.add(Q.bake(g)); s.add(saha);
  })();

  /* ===== Robot ve yarı saydam hayaleti ===== */
  var dis = new T.Group(), rb = ROBOT.robot(), parca = rb.userData.parts, mods = rb.userData.mods, SIRA = [0, 1, 2, 3]; dis.add(rb); s.add(dis);
  SIRA = H.MOD.map(function (m) { var i = 0; mods.forEach(function (o, j) { if (o.userData.x * m[0] > 0 && o.userData.y * m[1] > 0) i = j; }); return i; });
  ["frame", "elec", "climb"].forEach(function (k) { parca[k].traverse(function (o) { o.castShadow = false; }); });
  var hg = new T.Group(), hDerin = new T.MeshBasicMaterial({ colorWrite: false }), hRenk = new T.MeshStandardMaterial({ color: E.col("#dfeaf7"), roughness: 0.7, transparent: true, opacity: 0.42, depthWrite: false, envMapIntensity: 0.7 }), hMod = [];
  (function () {
    function kopya(kaynak, ata, hedef, atla) { var ters = new T.Matrix4().copy(ata.matrixWorld).invert(); (function in_(o) { if (o === atla) return; if (o.isMesh && !o.material.map) [hDerin, hRenk].forEach(function (m, i) { var n = new T.Mesh(o.geometry, m); n.matrixAutoUpdate = false; n.matrix.multiplyMatrices(ters, o.matrixWorld); n.renderOrder = 5 + i; hedef.add(n); }); o.children.forEach(in_); })(kaynak); }
    rb.updateMatrixWorld(true); parca.intake.userData.arm.rotation.z = 0.4; rb.updateMatrixWorld(true); ["bumper", "shooter", "hopper", "intake"].forEach(function (k) { kopya(parca[k], rb, hg); });
    mods.forEach(function (m) { var st = new T.Group(), w = new T.Group(); st.position.copy(m.position); kopya(m.userData.steer, m.userData.steer, st, m.userData.wheel); w.position.copy(m.userData.wheel.position); kopya(m.userData.wheel, m.userData.wheel, w); st.add(w); hg.add(st); hMod.push([st, w]); });
    s.add(hg);
  })();

  /* ===== FUEL: sahadakiler ve haznedekiler ===== */
  var topG = new T.SphereGeometry(0.3, 20, 14), topM = mat("#f2c21b", { roughness: 0.7, envMapIntensity: 0.9 }), top = new T.InstancedMesh(topG, topM, 90), ic = new T.InstancedMesh(topG, topM, 42), hTop = new T.InstancedMesh(topG, duz("#dfeaf7", { opacity: 0.5 }), 24), M4 = new T.Matrix4(), i;
  top.castShadow = true; [top, ic, hTop].forEach(function (o) { o.frustumCulled = false; o.count = 0; }); s.add(top, hTop); rb.add(ic);
  for (i = 0; i < 42; i++) { var kat = Math.floor(i / 12), q = i % 12; ic.setMatrixAt(i, M4.makeTranslation(0.25 + Math.floor(q / 4) * 0.58 + (kat % 2) * 0.12, 0.8 + kat * 0.47, -0.86 + (q % 4) * 0.57 + (kat % 2 ? 0.06 : 0))); }

  /* ===== Yerdeki işaretler ===== */
  var isaret = new T.Group(), kapilar = [], direkler = [], halka = null, sinir = [new T.Plane(V(1, 0, 0), 0), new T.Plane(V(0, 0, -1), 0), new T.Plane(V(0, 0, 1), B * K)]; s.add(isaret);
  var yayN = 26, yay = new T.InstancedMesh(new T.SphereGeometry(0.09, 10, 8), duz("#ffffff"), yayN); yay.frustumCulled = false; s.add(yay);
  function kur(id) {
    var L = P.LISTE[id]; isaret.clear ? isaret.clear() : isaret.remove.apply(isaret, isaret.children.slice()); kapilar = []; direkler = [];
    var gor = {}; L.kapi.forEach(function (k) { var a = k.join(); if (!gor[a]) { var x0 = Math.max(k[0], L.yakin ? 0 : P.HX + 0.65), x1 = Math.min(k[2], W - P.HX - 0.65), y0 = Math.max(0, k[1]), y1 = Math.min(B, k[3]), o = serit(Math.max(0.1, x1 - x0), Math.max(0.1, y1 - y0), duz("#ffffff", { opacity: 0.25 }), (x0 + x1) / 2, (y0 + y1) / 2, 0.035 + P.yer((x0 + x1) / 2, (y0 + y1) / 2) * K); gor[a] = o; isaret.add(o); } kapilar.push(gor[a]); });
    (L.direk || []).forEach(function (d) { var g = E.group(E.mesh(new T.CylinderGeometry(0.45, 0.5, 0.14, 28), Q.plastic("#2b282a"), 0, 0.07, 0), E.mesh(new T.CylinderGeometry(0.1, 0.1, 4, 18), Q.plastic("#fbbf24"), 0, 2.1, 0), E.mesh(new T.CylinderGeometry(0.104, 0.104, 0.5, 18), Q.plastic("#e6e2e2"), 0, 3.4, 0)); g.position.set(d[0] * K, 0, -d[1] * K); g.rotation.order = "YXZ"; isaret.add(g); direkler.push(g); });
    if (L.bant) { var bt = L.bant; isaret.add(serit(bt[2] - bt[0], bt[3] - bt[1], duz("#fbbf24", { opacity: 0.35 }), (bt[0] + bt[2]) / 2, (bt[1] + bt[3]) / 2, 0.03)); }
    halka = null; if (L.at) { halka = new T.Mesh(new T.BufferGeometry(), duz("#9fc5ad", { opacity: 0.4, clippingPlanes: sinir })); halka.position.set(P.HX * K, 0.03, -P.HY * K); isaret.add(halka); }
    yay.visible = false; iz.count = 0; lekeN = leke.count = 0;
  }
  function menzil(c) { if (!halka) return; var m = H.menzil(c); halka.visible = !!m; if (m) { halka.geometry.dispose(); halka.geometry = new T.RingGeometry(m[0] * K, m[1] * K, 72, 1, PI / 2, PI).rotateX(-PI / 2); } }
  function kapiRenk(n) { kapilar.forEach(function (o) { o.material.opacity = 0.25; o.material.color.copy(E.col("#ffffff")); }); if (kapilar[n]) { kapilar[n].material.opacity = 1; kapilar[n].material.color.copy(E.col("#fbbf24")); } }
  function yayCiz(c, b) { /* duran robotun atacağı yay */
    var v = H.cikis(c.devir), a = c.aci * PI / 180, co = Math.cos(b.h), si = Math.sin(b.h), t = { x: b.x + H.AGIZ.x * co, y: b.y + H.AGIZ.x * si, z: H.AGIZ.z + (b.z || 0), vx: v * Math.cos(a) * co + (b.vx || 0), vy: v * Math.cos(a) * si + (b.vy || 0), vz: v * Math.sin(a) }, n = 0, k;
    for (k = 0; n < yayN && k < 400; k++) { if (k % 9 === 0) yay.setMatrixAt(n++, M4.makeTranslation(t.x * K, t.z * K, -t.y * K)); H.ucus(t, 0.006); if (t.z < 0 || t.vz < 0 && t.z < H.HUB.ust) break; } yay.count = n; yay.instanceMatrix.needsUpdate = true; yay.visible = true;
  }

  /* ===== İz: yolun üstünde hız, akım ya da kayma rengi; teker kayınca halıda koyu leke ===== */
  var KADEME = ["#5190d6", "#9fc5ad", "#fbbf24", "#ea6565", "#c23a31"].map(E.col), COK = 3000;
  function izKur(gen, h) { var g = new T.BufferGeometry(), ix = [], j; g.setAttribute("position", new T.BufferAttribute(new Float32Array(COK * 6), 3)); g.setAttribute("color", new T.BufferAttribute(new Float32Array(COK * 6), 3)); for (j = 0; j < COK - 1; j++) ix.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 2, j * 2 + 1, j * 2 + 3); g.setIndex(ix); g.setDrawRange(0, 0); var o = new T.Mesh(g, duz("#ffffff", { vertexColors: true, side: T.DoubleSide })); o.frustumCulled = false; o.gen = gen; o.h = h; o.n = 0; s.add(o); return o; }
  var iz = izKur(0.08, 0.055), hIz = izKur(0.13, 0.045); iz.renderOrder = 3; hIz.renderOrder = 2; hIz.material.opacity = 0.45;
  function seviye(q, tur, c) { var v = tur === "akim" ? q[5] / 300 : tur === "kayma" ? q[6] / 1.6 : q[4] / H.tavan(c); return KADEME[Math.max(0, Math.min(4, Math.floor(v * 5)))]; }
  function izCiz(o, k, n, tur, c, duzRenk) { /* yalnız yeni örnekler yazılır */
    var p = o.geometry.attributes.position, r_ = o.geometry.attributes.color, j; if (o.tur !== tur || o.kay !== k || n < o.n) o.n = 0; o.tur = tur; o.kay = k; n = Math.min(n, COK);
    for (j = Math.max(0, o.n - 1); j < n; j++) { var a = k[Math.max(0, j - 1)], b = k[Math.min(k.length - 1, j + 1)], q = k[j], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), h = o.h + Math.max(q[3], P.yer(q[0], q[1])) * K, R = duzRenk || seviye(q, tur, c); if (l < 0.004) { dx = o.dx || 1; dy = o.dy || 0; } else { dx /= l; dy /= l; o.dx = dx; o.dy = dy; }
      p.setXYZ(j * 2, (q[0] - dy * o.gen) * K, h, -(q[1] + dx * o.gen) * K); p.setXYZ(j * 2 + 1, (q[0] + dy * o.gen) * K, h, -(q[1] - dx * o.gen) * K); r_.setXYZ(j * 2, R.r, R.g, R.b); r_.setXYZ(j * 2 + 1, R.r, R.g, R.b); }
    if (o.n !== n) { p.needsUpdate = r_.needsUpdate = true; } o.n = n; o.geometry.setDrawRange(0, Math.max(0, n - 1) * 6); o.visible = n > 1;
  }
  var LEKE = 2600, leke = new T.InstancedMesh(new T.PlaneGeometry(0.3, 0.17).rotateX(-PI / 2), duz("#20292a", { opacity: 0.4 }), LEKE), lekeN = 0, lekeY = []; leke.frustumCulled = false; leke.count = 0; s.add(leke);
  function lekeBirak(b) { b.mod.forEach(function (m, j) { if (m.s < 0.7) return; var c = Math.cos(b.h), n = Math.sin(b.h), x = b.x + H.MOD[j][0] * c - H.MOD[j][1] * n, y = b.y + H.MOD[j][0] * n + H.MOD[j][1] * c, e = lekeY[j]; if (e && Math.hypot(e[0] - x, e[1] - y) < 0.06) return; lekeY[j] = [x, y]; M4.makeRotationY(b.h + m.a); M4.setPosition(x * K, 0.025 + b.z * K, -y * K); leke.setMatrixAt(lekeN++ % LEKE, M4); leke.count = Math.min(lekeN, LEKE); leke.instanceMatrix.needsUpdate = true; }); }

  /* ===== Robotu yerine koy ===== */
  var egik = { p: 0, r: 0, vp: 0, vr: 0 }, kol = PI / 4;
  var SASE = ["frame", "elec", "bumper", "hopper", "shooter", "intake", "climb"], SY = {}; SASE.forEach(function (k) { SY[k] = parca[k].position.y; });
  function robotKoy(b, dt, d) { /* b: hesap.js robotu */
    dis.position.set(b.x * K, b.z * K, -b.y * K); dis.rotation.y = b.h; var co = Math.cos(b.h), si = Math.sin(b.h), ax = b.ax * co + b.ay * si, ay = -b.ax * si + b.ay * co;
    if (E.calm) egik.p = egik.r = 0; else { ax = H.kis(ax, -12, 12); ay = H.kis(ay, -12, 12); for (var j = 0; j < 4; j++) { var h = Math.min(dt, 0.04) / 4; egik.vp += ((ax * 0.0032 - egik.p) * 260 - egik.vp * 20) * h; egik.vr += ((ay * 0.0032 - egik.r) * 260 - egik.vr * 20) * h; egik.p += egik.vp * h; egik.r += egik.vr * h; } }
    rb.rotation.z = egik.p + Math.atan(b.egim[0]); rb.rotation.x = egik.r - Math.atan(b.egim[1]);
    b.mod.forEach(function (m, j) { var u = mods[SIRA[j]].userData; u.steer.rotation.y = m.a; u.wheel.rotation.z -= m.w * dt; });
    var kp = parca.shooter.userData.kapak; kp.rotation.z += H.kis((P.kapakInik(b) ? 0.44 : 0) - kp.rotation.z, -dt * 4, dt * 4);
    SASE.forEach(function (k) { parca[k].position.y = SY[k] + (d && d.P.sase ? (b.c.aciklik - 4) / 100 * K : 0); }); ic.position.y = parca.hopper.position.y - SY.hopper; /* BUMP parkurunda şasi tekerlere göre yükselir */
    var hedef = d && d.P.top ? 0 : PI / 4; kol += H.kis(hedef - kol, -dt * 2.4, dt * 2.4); parca.intake.userData.arm.rotation.z = kol; if (d && d.yurur && d.P.top) { parca.intake.userData.rolls.forEach(function (o) { o.rotation.z += dt * 24 * o.userData.yon; }); parca.shooter.userData.fly.rotation.z -= dt * 30; }
    ic.count = Math.min(42, b.n);
  }
  function toplar(d) { var n = 0; if (d) d.top.forEach(function (q) { if (q.d === "robot" || q.d === "hub") return; if (q.d === "al") { var k = Math.min(1, q.t / 0.28), v = V(2.3 - k * 1.5, 0.3 + Math.sin(k * 1.9) * 0.95, -q.ly * K * (1 - k * 0.3)); rb.updateMatrixWorld(); rb.localToWorld(v); M4.makeTranslation(v.x, v.y, v.z); } else M4.makeTranslation(q.x * K, q.z * K, -q.y * K); top.setMatrixAt(n++, M4); }); top.count = n; top.instanceMatrix.needsUpdate = true; }
  function ara(k, t) { var f = Math.min(k.length - 1.001, Math.max(0, t * 30)), i = Math.floor(f), u = f - i, a = k[i], b = k[Math.min(i + 1, k.length - 1)]; return a.map(function (v, j) { return j === 7 || j === 8 ? v : v + (b[j] - v) * u; }); }
  /* kayıttan sür: grup, modüller ve gidiş yönünden bulunan teker açıları */
  function kayittan(kay, t, g, md) { var q = ara(kay, t), a = ara(kay, t - 0.03), b = ara(kay, t + 0.03), vx = (b[0] - a[0]) / 0.06, vy = (b[1] - a[1]) / 0.06, w = (b[2] - a[2]) / 0.06, co = Math.cos(q[2]), si = Math.sin(q[2]), x = vx * co + vy * si, y = -vx * si + vy * co; g.position.set(q[0] * K, q[3] * K, -q[1] * K); g.rotation.y = q[2]; if (md) md.forEach(function (m, j) { var mx = x - w * mods[j].userData.y / K, my = y + w * mods[j].userData.x / K, v = Math.hypot(mx, my), yon; if (v < 0.1) return; yon = Math.atan2(my, mx); var e = H.aci(yon - m[0].rotation.y); if (Math.abs(e) > PI / 2) { e = H.aci(e - PI); v = -v; } m[0].rotation.y += e * 0.5; m[1].rotation.z -= v / H.R / 60; }); return q; }
  var kendi = mods.map(function (m) { return [m.userData.steer, m.userData.wheel]; });
  function hayalet(kay, t, atis) {
    hg.visible = !!kay; hTop.count = 0; if (!kay) return null; var q = kayittan(kay, t, hg, hMod), u = Math.hypot(hg.position.x - dis.position.x, hg.position.z - dis.position.z) / K; hRenk.opacity = 0.12 + 0.34 * H.kis((u - 0.1) / 0.8, 0, 1); hg.visible = u > 0.06;
    (atis || []).forEach(function (a) { var dt = t - a[0]; if (dt < 0 || dt > 1.3 || hTop.count > 22) return; var o = { x: a[1], y: a[2], z: a[3], vx: a[4], vy: a[5], vz: a[6] }; for (var j = 0; j < dt / 0.02; j++) H.ucus(o, 0.02); if (o.vz < 0 && o.z < H.HUB.ust) return; hTop.setMatrixAt(hTop.count++, M4.makeTranslation(o.x * K, o.z * K, -o.y * K)); }); hTop.instanceMatrix.needsUpdate = true; return q;
  }
  function direkKoy(d) { direkler.forEach(function (g, j) { var t = d && d.direk[j], k = t ? Math.min(1, (d.t - t) / 0.45) : 0; if (E.calm && t) k = 1; g.rotation.y = t ? d.yat[j] : 0; g.rotation.z = -k * k * PI / 2 * 0.98; g.position.y = k * 0.1; }); }

  /* ===== Kamera ===== */
  var G = 1, Y = 1, su = { p: V(0, 0, 0), b: V(0, 0, 0), dx: 0, dy: 0 }, ilk = true;
  function boy() { G = innerWidth; Y = innerHeight; r.setPixelRatio(AKICI.oran(innerWidth, innerHeight) * olc); r.setSize(G, Y, false); kam.aspect = G / Y; kam.updateProjectionMatrix(); }
  var olc = 1, yavas = 0;
  function kamera(p, b, kx, ky, dt) { /* p yeri, b baktığı, kx/ky: resmin ortasının kayması (px) */
    var a = ilk || E.calm ? 1 : 1 - Math.exp(-dt * (dt > 0 ? kamera.hiz || 5 : 0)); ilk = false; su.p.lerp(p, a); su.b.lerp(b, a); su.dx += (kx - su.dx) * a; su.dy += (ky - su.dy) * a;
    kam.position.copy(su.p); kam.lookAt(su.b); kam.setViewOffset(G, Y, -su.dx, -su.dy, G, Y);
  }
  function golge(x, y, q) { gun.target.position.set(x * K, 0, -y * K); gun.position.set(x * K - 14, 36, -y * K + 20); var c = gun.shadow.camera; if (c.right !== q) { c.left = c.bottom = -q; c.right = c.top = q; c.updateProjectionMatrix(); } }
  function hubSoluk(x, y, on) { /* HUB kamera ile robot arasına girince saydamlaşır */
    hublar.forEach(function (h) { h.updateMatrixWorld(); var a = su.p, t, en = 1, hz = 9; if (on) for (t = 0.3; t < 0.98; t += 0.05) { var px = a.x + (x * K - a.x) * t, py = a.y + (1 - a.y) * t, pz = a.z + (-y * K - a.z) * t; if (Math.abs(px - h.position.x) < 3 && Math.abs(pz - h.position.z) < 3 && py < hz) en = 0.22; } h.userData.o = (h.userData.o || 1) + (en - (h.userData.o || 1)) * 0.2; h.traverse(function (o) { if (o.isMesh) { var m = o.material; if (!m.isMaterial) return; if (!o.userData.k) { o.material = m = m.clone(); o.userData.k = 1; } var say = h.userData.o < 0.97; if (m.transparent !== say) { m.transparent = say; m.depthWrite = !say; m.needsUpdate = true; } m.opacity = say ? h.userData.o : 1; } }); });
  }
  function ciz(dt) { if (dt > 0.024) { if (++yavas > 70 && olc > 0.55) { olc *= 0.8; yavas = 0; boy(); } } else yavas = Math.max(0, yavas - 2); r.render(s, kam); }

  return { K: K, V: V, kur: kur, menzil: menzil, kapiRenk: kapiRenk, yayCiz: yayCiz, yay: yay, iz: iz, hIz: hIz, izCiz: izCiz, lekeBirak: lekeBirak, robotKoy: robotKoy, toplar: toplar, hayalet: hayalet, kayittan: kayittan, kendi: kendi, ara: ara, direkKoy: direkKoy, kamera: kamera, golge: golge, hubSoluk: hubSoluk, boy: boy, ciz: ciz, parca: parca, mods: mods, dis: dis, rb: rb, ic: ic, kam: kam, leke: leke, KADEME: ["#5190d6", "#9fc5ad", "#fbbf24", "#ea6565", "#c23a31"], r: r, en: function () { return G; }, yuk: function () { return Y; }, duvar: duvarlar[0], hub: hublar[0] };
})();
