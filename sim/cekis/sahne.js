/* Çekiş pisti: pist, halat, parkur, robotlar, büyüteç, kamera. 1 birim = 25 cm; (x, y) metre → sahne (4x, yükseklik, -4y). */
window.SAHNE = function () {
  "use strict";
  var T = THREE, Q = Parts, E = EP, H = HESAP, P = H.P, PI = Math.PI, K = 4, cv = document.getElementById("alan"), r;
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" }); } catch (e) { return null; }
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.52; r.shadowMap.enabled = !window.HAFIF; r.shadowMap.type = T.PCFSoftShadowMap; r.autoClear = false;
  var s = new T.Scene(), kam = new T.PerspectiveCamera(30, 1, 1, 400), ODA = new T.Color(KOYUTON("#4a1a1c")), KOYU_ODA = new T.Color(window.KOYU ? "#5a4744" : "#8d7a76"); /* ikincisi büyütecin arkası */ kam.layers.enable(1); s.environment = ISIK(r); r.setClearColor(ODA, 1);
  var gun = new T.DirectionalLight(0xffffff, 1.7); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); gun.shadow.radius = 4; gun.shadow.normalBias = 0.04; gun.shadow.camera.near = 5; gun.shadow.camera.far = 90; s.add(gun, gun.target);
  function V(x, y, z) { return new T.Vector3(x, y, z); }
  function mat(c, o) { return new T.MeshStandardMaterial(Object.assign({ color: E.col(c), roughness: 0.92, envMapIntensity: 0.6 }, o)); }
  function duz(c, o) { return new T.MeshBasicMaterial(Object.assign({ color: E.col(c), toneMapped: false, transparent: true, depthWrite: false }, o)); }
  function serit(w, d, m, x, y, h) { var o = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), m); o.scale.set(w * K, 1, d * K); o.position.set(x * K, h || 0.02, -y * K); o.receiveShadow = !m.isMeshBasicMaterial; return o; }
  function yazi(t, boy, renk) { /* yere yazılan ölçü */
    var c = document.createElement("canvas"), x = c.getContext("2d"), m; c.width = 256; c.height = 128; x.font = "600 92px 'IBM Plex Sans',sans-serif"; x.fillStyle = renk || "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, 128, 68); m = new T.CanvasTexture(c); m.encoding = T.sRGBEncoding; m.anisotropy = 8; return serit(boy * 2, boy, duz("#ffffff", { map: m }), 0, 0, 0.03);
  }
  var HALI = "#6d7f83", CILA = "#c3cfd6";
  function kasa(x0, x1, y0, y1, m) { /* yükseltilmiş pist tablası, kenarında alüminyum köşebent */
    var g = new T.Group(), o = new T.Mesh(new T.BoxGeometry((x1 - x0) * K, 0.5, (y1 - y0) * K), m), al = Q.alu("#a5a2a6"), b = new T.Group(); o.position.set((x0 + x1) / 2 * K, -0.25, -(y0 + y1) / 2 * K); o.receiveShadow = true;
    [y0, y1].forEach(function (y) { b.add(Q.put(Q.box((x1 - x0) * K + 0.3, 0.52, 0.15, al), (x0 + x1) / 2 * K, -0.5, -y * K + (y === y0 ? 0.075 : -0.075))); }); [x0, x1].forEach(function (x) { b.add(Q.put(Q.box(0.15, 0.52, (y1 - y0) * K, al), x * K + (x === x0 ? -0.075 : 0.075), -0.5, -(y0 + y1) / 2 * K)); });
    g.add(o, Q.bake(b)); return g;
  }
  function minder(w, d, x, y) { return Q.put(Q.box(w * K, 0.9, d * K, Q.fabric("#2b4672"), 0.06), x * K, 0, -y * K); }

  /* ===== Robotlar ===== */
  var LASTIK = { sert: "#dcd6cc", orta: "#5190d6", yumusak: "#1f5f63" };
  function lastik() { /* tekere geçen tırnaklı lastik; rengi sertliğini, beyaz işareti dönüşünü gösterir */
    var g = new T.Group(), m = mat("#5190d6", { roughness: 0.85 }), b = new T.Group(), i, t; b.add(Q.lathe([[0.17, -0.085], [0.205, -0.08], [0.205, 0.08], [0.17, 0.085]], m, 40, "z"));
    for (i = 0; i < 10; i++) { t = new T.Group(); t.add(Q.put(Q.box(0.05, 0.03, 0.18, m, 0.006), 0, 0.198, 0)); t.rotation.z = i / 10 * PI * 2; b.add(t); }
    b = Q.bake(b); b.children.forEach(function (o) { o.material = m; o.geometry.deleteAttribute("color"); }); g.add(b, Q.put(Q.box(0.045, 0.02, 0.19, Q.plastic("#ffffff"), 0.004), 0, 0.216, 0)); g.userData.m = m; return g;
  }
  function agirliklar(yer) { /* her 10 kg için bir çift çelik levha */
    return [0, 1].map(function (i) { var g = new T.Group(); [1, -1].forEach(function (k) { var b = Q.box(1.5, 0.34, 0.13, Q.steel("#8f8b8e")); g.add(Q.put(b, 0, yer.y + i * 0.38, k * yer.z), Q.bolts("hex", 0.035, [[-0.62, yer.y + 0.17 + i * 0.38, k * (yer.z + 0.066)], [0.62, yer.y + 0.17 + i * 0.38, k * (yer.z + 0.066)]], k > 0 ? "z" : "-z")); }); return Q.bake(g); });
  }
  function sar(rb, yaw, yer) {
    var d = new T.Group(), u = rb.userData, o = { d: d, rb: rb, parca: u.parts, mods: u.mods, lastik: [], yaw: yaw, e: 0, ve: 0, kg: agirliklar(yer) }; d.add(rb); rb.position.y = 0.02;
    u.mods.forEach(function (m) { var l = lastik(); m.userData.wheel.add(l); o.lastik.push(l); if (yaw) { m.userData.steer.rotation.y = -m.userData.yaw; m.userData.don(); } }); o.kg.forEach(function (g) { rb.add(g); g.visible = false; }); s.add(d); return o;
  }
  var ben = sar(ROBOT.robot(), false, { y: 0.62, z: 1.44 }), rak = sar(FRC.robot(), true, { y: 0.62, z: 1.44 });
  ["frame", "elec", "climb"].forEach(function (k) { ben.parca[k].traverse(function (o) { o.castShadow = false; }); }); ben.parca.intake.userData.arm.rotation.z = PI / 4;
  function lastikTak(o, tur) { o.lastik.forEach(function (l) { l.userData.m.color.copy(E.col(LASTIK[tur])); }); }
  function agirlikTak(o, kg) { o.kg.forEach(function (g, i) { g.visible = kg >= 50 + i * 10; }); }
  function tekerDon(o, hiz, dt, yon) { o.mods.forEach(function (m) { m.userData.wheel.rotation.z -= hiz / H.R * dt; if (yon != null && !o.yaw) m.userData.steer.rotation.y = yon; if (m.userData.don) m.userData.don(); }); }
  function yat(o, ivme, dt) { /* gövdenin yaylı yatışı: frende öne, kalkışta arkaya */
    if (E.calm) { o.rb.rotation.z = 0; return; } var i, h = Math.min(dt, 0.04) / 4; ivme = H.kis(ivme, -10, 10); for (i = 0; i < 4; i++) { o.ve += ((ivme * 0.0042 - o.e) * 240 - o.ve * 20) * h; o.e += o.ve * h; } o.rb.rotation.z = o.e;
  }
  var ghost = new T.Group(), hDerin = new T.MeshBasicMaterial({ colorWrite: false }), hRenk = new T.MeshStandardMaterial({ color: E.col("#cfe6d8"), roughness: 0.7, transparent: true, opacity: 0.42, depthWrite: false, envMapIntensity: 0.7 });
  (function () { var ters; ben.d.updateMatrixWorld(true); ters = ben.rb.matrixWorld.clone().invert(); ["bumper", "hopper", "shooter", "intake"].forEach(function (k) { ben.parca[k].traverse(function (o) { if (o.isMesh && !o.material.map) [hDerin, hRenk].forEach(function (m, i) { var n = new T.Mesh(o.geometry, m); n.matrixAutoUpdate = false; n.matrix.multiplyMatrices(ters, o.matrixWorld); n.renderOrder = 5 + i; ghost.add(n); }); }); }); s.add(ghost); })();

  /* ===== 1. Pist ===== */
  var g1 = new T.Group(), pistM = mat(HALI), cizgi = new T.Group(), iz1 = [], olcM = [], fren1 = serit(1, 0.07, duz("#ffffff"), 0, 0, 0.034), fark = serit(1, 0.09, duz("#fbbf24"), 0, 0, 0.036), dogru = serit(0.05, 0.34, duz("#9fc5ad"), 0, 0, 0.037);
  s.add(g1); olcM.push(fren1.material); g1.add(kasa(-1.6, 15, -1, 1, pistM), cizgi, fren1, fark, dogru);
  (function () { var i, y; cizgi.add(serit(0.07, 2, duz("#fbbf24"), 0.035, 0, 0.028)); for (i = 1; i < 6; i++) { y = serit(0.02, 2, duz("#ffffff", { opacity: 0.55 }), -i, 0, 0.026); olcM.push(y.material); cizgi.add(y); y = yazi(i + " m", 0.26); y.position.set(-i * K, 0.03, 0.78 * K); olcM.push(y.material); cizgi.add(y); }
    cizgi.add(minder(0.4, 1.9, 4.2, 0)); [0.29, -0.29].forEach(function (z) { var o = serit(1, 0.05, duz("#14100f", { opacity: 0.5 }), 0, z, 0.024); iz1.push(o); g1.add(o); }); })();
  function pistKur(t) { cizgi.position.x = t.L * K; pistM.color.copy(E.col(KOYUTON(t.zemin === "cila" ? CILA : HALI))); pistM.roughness = t.zemin === "cila" ? 0.16 : 0.95; pistM.envMapIntensity = t.zemin === "cila" ? 1 : 0.6; olcM.forEach(function (m) { m.color.copy(E.col(t.zemin === "cila" && !window.KOYU ? "#2a2020" : "#ffffff")); }); /* açık zeminde koyu ölçüler */ lastikTak(ben, t.sert === 1 ? "sert" : t.sert === 0 ? "yumusak" : "orta"); }
  function aralik(o, a, b) { o.visible = Math.abs(b - a) > 0.004; o.scale.x = Math.max(0.004, Math.abs(b - a)) * K; o.position.x = (a + b) / 2 * K; }
  function durKoy(d, dt) { /* dt: benzetim zamanı */
    ben.d.position.set((d.x - 0.43) * K, 0, 0); ben.d.rotation.y = 0; tekerDon(ben, d.xf === null ? d.v : 0, dt, 0); var f = d.xf !== null, L = d.p.L;
    iz1.forEach(function (o) { if (f) aralik(o, d.xf - 0.14, d.x - 0.71); o.visible = f && o.visible; }); if (f) aralik(fren1, d.xf, d.x); fren1.visible = f; fren1.position.z = 0.56 * K; fark.position.z = 0.56 * K;
    if (d.bitti) aralik(fark, L, d.x); fark.visible = fark.visible && d.bitti; fark.material.color.copy(E.col(d.cm() < 0 ? "#ea6565" : "#fbbf24")); dogru.visible = d.bitti; dogru.position.set((L - H.frenYolu(d.p.v, d.p.mu)) * K, 0.037, 0.56 * K);
  }

  /* ===== 2. Halat ===== */
  var g2 = new T.Group(), bayrak = new T.Group(), halatM = mat("#d8c39a", { roughness: 0.9 }), halat = new T.Mesh(new T.BufferGeometry(), halatM), D0 = 1.12; s.add(g2); halat.castShadow = true;
  g2.add(kasa(-2.35, 2.35, -0.95, 0.95, mat(KOYUTON(HALI))), serit(0.04, 1.9, duz("#ffffff"), 0, 0, 0.026), halat, bayrak); [-1, 1].forEach(function (k) { g2.add(serit(0.05, 1.9, duz("#fbbf24"), k * H.Halat.YOL, 0, 0.026)); });
  bayrak.add(Q.put(Q.box(0.07, 0.5, 0.02, Q.plastic("#a92e26"), 0.004), 0, -0.56, 0), Q.rod(0.085, 0.16, Q.plastic("#a92e26"), "x"));
  function halatKoy(h, dt) {
    var g = h ? h.ger : 0, u = g * g * (3 - 2 * g), x = h ? h.x : 0, a = -(D0 + 0.07 * u) + x, b = D0 + 0.07 * u + x, y = 0.5, sark = 0.42 * (1 - u), n = V(a * K + 1.42, y, 0), m = V(b * K - 1.42, y, 0);
    ben.d.position.set(a * K, 0, 0); ben.d.rotation.y = PI; rak.d.position.set(b * K, 0, 0); if (h) { tekerDon(ben, h.wa, dt, 0); tekerDon(rak, h.wb, dt); }
    halat.geometry.dispose(); halat.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([n, V(n.x * 0.6 + m.x * 0.4, y - sark * 0.95, 0), V((n.x + m.x) / 2, y - sark, 0), V(n.x * 0.4 + m.x * 0.6, y - sark * 0.95, 0), m]), 28, 0.05, 8); bayrak.position.set((n.x + m.x) / 2, y - sark, 0);
  }
  function rakipKur(i) { var c = H.RAKIP[i].c, p = rak.parca; p.hopper.visible = i === 1 || i === 4; p.shooter.visible = i === 2 || i === 4; p.intake.visible = i !== 0; lastikTak(rak, c.teker); agirlikTak(rak, c.kg); }

  /* ===== 3. Parkur ===== */
  var g3 = new T.Group(), alanM = mat(HALI), kizak = new T.Group(), N3 = 720, cizgiM = duz("#ffffff", { opacity: 0.75 }); s.add(g3);
  (function () {
    var A = P.alan, i, e, f, n = 60, ky = P.son; g3.add(kasa(A[0], A[2], A[1], A[3], alanM), minder(0.18, A[3] - A[1], A[2] + 0.12, (A[1] + A[3]) / 2), minder(A[2] - A[0], 0.18, (A[0] + A[2]) / 2, A[3] + 0.12));
    for (i = 0; i < n; i += 2) { e = H.yol(P.S * i / n); f = H.yol(P.S * (i + 1) / n); var o = serit(Math.hypot(f.x - e.x, f.y - e.y), 0.035, cizgiM, (e.x + f.x) / 2, (e.y + f.y) / 2, 0.022); o.rotation.y = Math.atan2(f.y - e.y, f.x - e.x); g3.add(o); }
    [[0, -0.52, 1.08, 0.04], [0, 0.52, 1.08, 0.04], [-0.52, 0, 0.04, 1], [0.52, 0, 0.04, 1]].forEach(function (q) { g3.add(serit(q[2], q[3], duz("#fbbf24"), ky[0] + q[0], ky[1] + q[1], 0.024)); });
    g3.add(serit(1.1, 0.05, duz("#9fc5ad"), ky[0], P.ky + P.kizak.yari + P.kizak.yol, 0.024));
    var b = new T.Group(), w = Q.wood("#c49a5e"), st = Q.steel("#8f8b8e"); [-0.95, 0.95].forEach(function (x) { b.add(Q.put(Q.box(0.3, 0.3, 2.4, w), x, 0, 0)); }); b.add(Q.put(Q.box(2.8, 0.2, 2.1, w), 0, 0.3, 0)); for (i = 0; i < 3; i++) b.add(Q.put(Q.box(1.7 - i * 0.1, 0.2, 1.5, st), 0, 0.5 + i * 0.21, 0)); b.add(Q.put(Q.box(2.8, 0.5, 0.14, Q.fabric("#2b4672")), 0, 0.12, 1.13), Q.bolts("hex", 0.07, [[-1.2, 0.5, 0.7], [1.2, 0.5, 0.7], [-1.2, 0.5, -0.7], [1.2, 0.5, -0.7]], "y")); kizak.add(Q.bake(b)); g3.add(kizak);
  })();
  function izKur(gen, h, renk) { var g = new T.BufferGeometry(), ix = [], j; g.setAttribute("position", new T.BufferAttribute(new Float32Array(N3 * 6), 3)); for (j = 0; j < N3 - 1; j++) ix.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 2, j * 2 + 1, j * 2 + 3); g.setIndex(ix); g.setDrawRange(0, 0); var o = new T.Mesh(g, duz(renk, { side: T.DoubleSide })); o.frustumCulled = false; o.gen = gen; o.h = h; g3.add(o); return o; }
  var izB = izKur(0.045, 0.05, "#ea6565"), izN = izKur(0.075, 0.04, "#9fc5ad"); izN.renderOrder = 1; izB.renderOrder = 2;
  function izYaz(o, k) { /* yolun tamamı bir kez yazılır, sonra yalnız görünen boyu değişir */
    var p = o.geometry.attributes.position, j, dx = 1, dy = 0; for (j = 0; j < k.length && j < N3; j++) { var a = k[Math.max(0, j - 2)], b = k[Math.min(k.length - 1, j + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 0.004) { dx = (b[0] - a[0]) / l; dy = (b[1] - a[1]) / l; } p.setXYZ(j * 2, (k[j][0] - dy * o.gen) * K, o.h, -(k[j][1] + dx * o.gen) * K); p.setXYZ(j * 2 + 1, (k[j][0] + dy * o.gen) * K, o.h, -(k[j][1] - dx * o.gen) * K); } p.needsUpdate = true; o.n = Math.min(k.length, N3);
  }
  function izBoy(o, n) { o.geometry.setDrawRange(0, Math.max(0, Math.min(n, o.n || 0) - 1) * 6); }
  function ara(k, t) { var f = Math.min(k.length - 1.001, Math.max(0, t * 60)), i = Math.floor(f), u = f - i, a = k[i], b = k[Math.min(i + 1, k.length - 1)]; return a.map(function (v, j) { return j === 4 ? v + H.aci(b[4] - v) * u : v + (b[j] - v) * u; }); }
  var yon3 = 0;
  function parkurKoy(k, t, dt, normal) { /* k: oynayan koşu, normal: hayalet ya da boş */
    var q = ara(k.kare, t), a = ara(k.kare, t - 0.04), c = ara(k.kare, t - 0.08), iv, v1 = Math.hypot(q[0] - a[0], q[1] - a[1]) / 0.04, v0 = Math.hypot(a[0] - c[0], a[1] - c[1]) / 0.04; ben.d.position.set(q[0] * K, 0, -q[1] * K); ben.d.rotation.y = q[2]; iv = t > 0.08 && dt ? (v1 - v0) / 0.04 : 0; yat(ben, iv, dt || 0.016);
    var h = q[3], e = H.aci(q[4] - q[2] - yon3); if (Math.abs(e) > PI / 2) { e = H.aci(e - PI); h = -h; } yon3 = H.aci(yon3 + H.kis(e, -dt * 14, dt * 14)); if (!t) yon3 = 0; tekerDon(ben, h, dt, yon3); kizak.position.set(P.son[0] * K, 0, -q[5] * K); izBoy(izB, Math.floor(t * 60) + 1);
    ghost.visible = false; izBoy(izN, 0); if (normal) { var n = ara(normal.kare, t); ghost.position.set(n[0] * K, 0.02, -n[1] * K); ghost.rotation.y = n[2]; var u = Math.hypot(n[0] - q[0], n[1] - q[1]) + Math.abs(n[2] - q[2]); ghost.visible = u > 0.05; hRenk.opacity = 0.16 + 0.34 * H.kis(u / 0.5, 0, 1); izBoy(izN, Math.floor(t * 60) + 1); }
    return q;
  }
  function zemin3(mu) { var u = 1 - mu; alanM.color.copy(E.col(KOYUTON(HALI))).lerp(E.col(window.KOYU ? "#7f9cb0" : "#cfe4f2"), Math.pow(u, 0.8)); alanM.roughness = 0.95 - 0.85 * u; cizgiM.color.copy(E.col(u > 0.35 && !window.KOYU ? "#2a2020" : "#ffffff")); alanM.envMapIntensity = 0.6 + 0.4 * u; }

  /* ===== Büyüteç: tekerin yakın görünüşü, daire içinde ===== */
  var rt = [0, 1].map(function () { var t = new T.WebGLRenderTarget(384, 384); t.texture.encoding = T.sRGBEncoding; return t; }), bk = new T.PerspectiveCamera(20, 1, 0.5, 60), us = new T.Scene(), uk = new T.OrthographicCamera(0, 1, 0, 1, -1, 1); bk.layers.enable(1);
  var daire = rt.map(function (t) { var o = new T.Mesh(new T.CircleGeometry(1, 72), new T.MeshBasicMaterial({ map: t.texture, toneMapped: false, depthTest: false })); us.add(o); o.visible = false; return o; }), mercek = [];
  function buyutec(l) { mercek = l; daire.forEach(function (o, i) { o.visible = !!l[i]; }); } /* [{o: robot, m: modül, x, y, r}] piksel */
  function mercekCiz() {
    r.shadowMap.autoUpdate = false; r.toneMappingExposure = 0.68; r.setClearColor(KOYU_ODA, 1); mercek.forEach(function (l, i) { var o = l.o, m = o.mods[l.m], w = V(0, 0, 0), b = o.parca.bumper.visible, z; m.userData.wheel.getWorldPosition(w); z = o.d.worldToLocal(w.clone()).z > 0 ? 1 : -1; bk.position.copy(V(0.25, 0.3, z * 3.4).applyAxisAngle(V(0, 1, 0), o.d.rotation.y).add(w)); w.y += 0.06; bk.lookAt(w);
      o.parca.bumper.visible = false; r.setRenderTarget(rt[i]); r.clear(); r.render(s, bk); o.parca.bumper.visible = b; daire[i].position.set(l.x, l.y, 0); daire[i].scale.set(l.r, -l.r, 1); daire[i].material.side = T.DoubleSide; });
    r.toneMappingExposure = 0.52; r.setClearColor(ODA, 1); r.setRenderTarget(null); r.shadowMap.autoUpdate = true;
  }

  /* ===== Kamera: istenen genişlik ve yükseklik, yazıların bıraktığı boş alana sığar ===== */
  var G = 1, Y = 1, su = null, akici = AKICI(boy);
  function boy() { G = innerWidth; Y = innerHeight; r.setPixelRatio(akici ? akici.oran(G, Y) : AKICI.oran(G, Y)); r.setSize(G, Y, false); kam.aspect = G / Y; kam.updateProjectionMatrix(); uk.right = G; uk.bottom = Y; uk.updateProjectionMatrix(); }
  function kamera(k, dt) { /* k: {b: bakılan [x,y,z] sahne, d: yön, w, h: sığacak ölçü, a: {x,y,w,h} boş alan}; döner: hâlâ kayıyor mu */
    var tan = Math.tan(kam.fov * PI / 360), uz = Math.max(k.w * Y / k.a.w, k.h * Y / k.a.h) / 2 / tan, d = V(k.d[0], k.d[1], k.d[2]).normalize(), h = { b: V(k.b[0], k.b[1], k.b[2]), d: d, uz: uz, x: k.a.x + k.a.w / 2 - G / 2, y: k.a.y + k.a.h / 2 - Y / 2 }, u, fark;
    if (!su || E.calm || !dt) su = h; u = 1 - Math.exp(-dt * (k.hiz || 5)); fark = su.b.distanceTo(h.b) + Math.abs(su.uz - uz) + su.d.distanceTo(d) * 10 + Math.abs(su.x - h.x) / 20 + Math.abs(su.y - h.y) / 20;
    su.b.lerp(h.b, u); su.d.lerp(d, u).normalize(); su.uz += (uz - su.uz) * u; su.x += (h.x - su.x) * u; su.y += (h.y - su.y) * u;
    kam.position.copy(su.b).addScaledVector(su.d, su.uz); kam.lookAt(su.b); kam.setViewOffset(G, Y, -su.x, -su.y, G, Y); return fark > 0.03;
  }
  function golge(x, y, q) { gun.target.position.set(x * K, 0, -y * K); gun.position.set(x * K - 13, 34, -y * K + 20); var c = gun.shadow.camera; if (c.right !== q) { c.left = c.bottom = -q; c.right = c.top = q; c.updateProjectionMatrix(); } }
  function ciz() { r.clear(); r.render(s, kam); if (mercek.length) { mercekCiz(); r.clearDepth(); r.render(us, uk); } }
  function oyun(ad) { g1.visible = ad === "dur"; g2.visible = ad === "halat"; g3.visible = ad === "kaygan"; rak.d.visible = ad === "halat"; ghost.visible = false; ben.parca.bumper.visible = ad !== "halat"; rak.parca.bumper.visible = false; agirlikTak(ben, 0); ben.e = ben.ve = 0; ben.rb.rotation.z = 0; su = null; buyutec([]); }

  boy();
  return { K: K, r: r, kam: kam, ben: ben, rak: rak, boy: boy, gec: akici.gec, kamera: kamera, golge: golge, ciz: ciz, oyun: oyun, buyutec: buyutec, yat: yat, lastikTak: lastikTak, agirlikTak: agirlikTak,
    pistKur: pistKur, durKoy: durKoy, halatKoy: halatKoy, rakipKur: rakipKur, parkurKoy: parkurKoy, izYaz: izYaz, izBoy: izBoy, renk3: function (c) { izB.material.color.copy(E.col(c)); }, izB: izB, izN: izN, zemin3: zemin3 };
};
