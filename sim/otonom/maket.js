/* Otonom kur: masa üstü saha maketi. Yarım saha, orta çizginin az ötesinden kesik. 1 birim = 25 cm; saha (x, y) → sahne (4x, yükseklik, -4y). */
window.MAKET = (function () {
  "use strict";
  var T = THREE, Q = Parts, E = EP, H = HESAP, PI = Math.PI, K = 4, KES = 9.55, B = H.BOY, cv = document.getElementById("maket"), r;
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { return null; }
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.56; r.shadowMap.enabled = !window.HAFIF; r.shadowMap.type = T.PCFSoftShadowMap; r.setClearColor(0, 0);
  var s = new T.Scene(), kam = new T.PerspectiveCamera(20, 1, 10, 400), M4 = new T.Matrix4(); kam.layers.enable(1); s.environment = ISIK(r);
  var gun = new T.DirectionalLight(0xffffff, 1.75); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); gun.shadow.radius = 5; gun.shadow.normalBias = 0.05; gun.position.set(8, 46, -34); gun.target.position.set(20, 0, -15);
  (function (c) { c.left = -28; c.right = 28; c.top = 26; c.bottom = -26; c.near = 5; c.far = 100; })(gun.shadow.camera); s.add(gun, gun.target);
  function mat(c, o) { return new T.MeshStandardMaterial(Object.assign({ color: E.col(c), roughness: 0.92, envMapIntensity: 0.6 }, o)); }
  function duz(c, o) { return new T.MeshBasicMaterial(Object.assign({ color: E.col(c), toneMapped: false, transparent: true, depthWrite: false }, o)); }
  function kutu(w, h, d, m, x, y, z) { return Q.put(Q.box(w, h, d, m), x, y, z); }

  /* ===== Saha: ölçüler 2026 REBUILT; parçalar sade ===== */
  var hub;
  (function () {
    var g = new T.Group(), al = Q.alu("#b4b0b3"), koyu = Q.plastic("#2b282a"), KIR = "#a92e26", kir = mat(KIR, { roughness: 0.55, envMapIntensity: 0.85 }), W = KES * K, D = B * K, i, o;
    /* halının dokusu */
    var c = document.createElement("canvas"); c.width = c.height = 128; var x = c.getContext("2d"), im = x.createImageData(128, 128), z = 7; for (i = 0; i < 128 * 128; i++) { z = (z * 16807) % 2147483647; var v = 226 + z % 30; im.data.set([v, v, v, 255], i * 4); } x.putImageData(im, 0, 0); var dok = new T.CanvasTexture(c); dok.wrapS = dok.wrapT = T.RepeatWrapping; dok.repeat.set(12, 10); dok.encoding = T.sRGBEncoding;
    /* maketin tablası: açık kaide, üstünde halı; kesik kenarda katlar görünür */
    s.add(kutu(W + 1.6, 1.1, D + 1.6, mat("#e9e5e3", { roughness: 0.7 }), W / 2, -1.42, -D / 2)); s.add(kutu(W + 0.5, 0.22, D + 0.5, mat("#8a8587", { roughness: 0.6 }), W / 2, -0.4, -D / 2));
    o = new T.Mesh(new T.BoxGeometry(W, 0.2, D), mat("#5b6063", { map: dok, roughness: 1, envMapIntensity: 0.5 })); o.position.set(W / 2, -0.1, -D / 2); o.receiveShadow = true; s.add(o);
    var masa = new T.Mesh(new T.PlaneGeometry(400, 400).rotateX(-PI / 2), new T.ShadowMaterial({ opacity: 0.16 })); masa.position.set(20, -1.44, -16); masa.receiveShadow = true; s.add(masa);
    function serit(w, d, c, x, y) { var o = new T.Mesh(new T.PlaneGeometry(w * K, d * K).rotateX(-PI / 2), mat(c)); o.position.set(x * K, 0.02, -y * K); o.receiveShadow = true; s.add(o); } serit(0.07, B, "#f0eceb", H.ORTA, B / 2); serit(0.06, B, KIR, H.CIZGI, B / 2);
    /* HUB: gövde 1,19 m kare, ağız 1,06 m altıgen, 1,83 m yukarıda; yanında AprilTag'ler */
    var b = new T.Group(), R = 2.44; b.add(kutu(4.5, 4.7, 4.5, koyu, 0, 0.1, 0)); [-2.3, 2.3].forEach(function (x) { [-2.3, 2.3].forEach(function (z) { b.add(kutu(0.18, 4.9, 0.18, al, x, 0, z)); }); }); [0, 2.4, 4.75].forEach(function (y) { [-2.3, 2.3].forEach(function (k) { b.add(kutu(4.76, 0.16, 0.16, al, 0, y, k), kutu(0.16, 0.16, 4.76, al, k, y, 0)); }); });
    for (i = 0; i < 6; i++) { o = E.group(kutu(R, 0.2, 0.16, Q.plastic(KIR), 0, 7.2, R * 0.866), kutu(0.12, 2.5, 0.12, al, R / 2, 4.8, R * 0.866)); o.rotation.y = i * PI / 3; b.add(o); }
    for (i = -3; i < 4; i++) b.add(kutu(0.05, 2.6, 0.05, al, i * 0.7, 7.3, -2.2)); for (i = 0; i < 4; i++) b.add(kutu(4.25, 0.05, 0.05, al, 0, 7.9 + i * 0.64, -2.2));
    var koni = Q.plastic("#777277"); koni.side = T.DoubleSide; hub = E.group(Q.bake(b), E.mesh(new T.CylinderGeometry(R, 1.5, 2.3, 6, 1, true).rotateY(PI / 6), koni, 0, 6.05, 0)); hub.position.set(H.HX * K, 0, -H.HY * K); hub.rotation.y = -PI / 2; s.add(hub);
    [[-1, 0, -PI / 2], [0, -1, 0], [0, 1, PI], [1, 0, PI / 2]].forEach(function (a) { [-0.36, 0.36].forEach(function (k) { var e = document.createElement("canvas"); e.width = e.height = 80; var y = e.getContext("2d"), n = 3 + Math.round((a[0] * 5 + a[1] * 11 + k * 9 + 40)), i; y.fillStyle = "#fff"; y.fillRect(0, 0, 80, 80); y.fillStyle = "#12110f"; y.fillRect(8, 8, 64, 64); y.fillStyle = "#fff"; for (i = 0; i < 36; i++) { n = (n * 75 + 74) % 65537; if (n & 1 && i % 6 && i % 6 < 5 && i > 5 && i < 30) y.fillRect(16 + (i % 6) * 8, 16 + Math.floor(i / 6) * 8, 8, 8); }
      var t = new T.CanvasTexture(e); t.encoding = T.sRGBEncoding; var m = new T.Mesh(new T.PlaneGeometry(1.05, 1.05), new T.MeshStandardMaterial({ map: t, roughness: 0.6 })); m.position.set((H.HX + a[0] * 0.606 + (a[1] ? k : 0)) * K, 3.55, -(H.HY + a[1] * 0.606 + (a[0] ? k : 0)) * K); m.rotation.y = a[2]; s.add(m); }); });
    [-1, 1].forEach(function (y) { /* BUMP ve TRENCH */
      var sh = new T.Shape(), a = H.RAMPA * K, t = H.TEPE * K, u = (H.DIS - H.KEN) * K, k = H.HY + y * (H.DIS + 0.06), o; sh.moveTo(-a, 0); sh.lineTo(-t, H.BY * K); sh.lineTo(t, H.BY * K); sh.lineTo(a, 0); sh.closePath(); o = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: u, bevelEnabled: false }), kir); o.position.set(H.HX * K, 0, -(H.HY + (y > 0 ? H.DIS : -H.KEN)) * K); o.castShadow = o.receiveShadow = true; s.add(o);
      g.add(kutu(1.2 * K, 1.02 * K, 0.12 * K, al, H.HX * K, 0, -k * K), kutu(1.2 * K, 0.1 * K, (H.HY - H.DIS - 0.13) * K, Q.plastic("#4a4648"), H.HX * K, 0.565 * K, -(H.HY + y * (H.DIS + 0.13 + H.HY) / 2) * K), kutu(1.24 * K, 0.07 * K, 0.16 * K, Q.plastic(KIR), H.HX * K, 1.022 * K, -k * K)); for (i = -2; i < 3; i++) g.add(kutu(0.14, 0.1, (H.HY - H.DIS - 0.2) * K, al, (H.HX + i * 0.26) * K, 0.665 * K, -(H.HY + y * (H.DIS + 0.13 + H.HY) / 2) * K)); });
    /* duvarlar makette alçak kesilmiştir */
    g.add(kutu(0.24, 0.3 * K, D + 0.24, Q.plastic("#d9d5d4"), -0.12, 0, -D / 2), kutu(0.28, 0.07 * K, D + 0.28, Q.plastic(KIR), -0.12, 0.3 * K, -D / 2)); [0.1, -D - 0.1].forEach(function (z) { g.add(kutu(W, 0.12, 0.16, al, W / 2, 0.2 * K, z), kutu(W, 0.12, 0.16, al, W / 2, 0, z)); for (i = 0; i <= 7; i++) g.add(kutu(0.14, 0.2 * K, 0.14, al, W * i / 7, 0, z)); });
    /* TOWER */
    g.add(kutu(1.05 * K, 0.1, 1.14 * K, al, 0.525 * K, 0, -3.75 * K)); [-0.41, 0.41].forEach(function (z) { g.add(kutu(0.18, 1.83 * K, 0.18, al, K, 0, -(3.75 + z) * K)); }); [0.69, 1.14, 1.6].forEach(function (y) { g.add(kutu(0.17, 0.17, 1.19 * K, Q.plastic(KIR), K, y * K, -3.75 * K)); });
    s.add(Q.bake(g));
  })();

  /* ===== Robot (lib/robot.js). Çalışan alt sistemin parçası yanar. ===== */
  var dis = new T.Group(), rb = ROBOT.robot(), P = rb.userData.parts, mods = rb.userData.mods, isikli = {}; dis.add(rb); s.add(dis); ["frame", "elec", "climb"].forEach(function (k) { P[k].traverse(function (o) { o.castShadow = false; }); });
  (function () { function ayir(ad, g, renk) { var m = null; g.forEach(function (q) { q.traverse(function (o) { if (o.isMesh && o.material.vertexColors) { m = m || o.material.clone(); o.material = m; } }); }); if (m) { m.emissive = E.col(renk); m.emissiveIntensity = 0; isikli[ad] = m; } } ayir("toplayici", [P.intake], "#5fbf86"); ayir("atici", [P.shooter], "#e0483d"); ayir("surus", mods, "#4d95ea"); })();
  /* beş koşu: birinci koşu robotun kendisi, öbür dördü yarı saydam gölgesi (tampon ve hazne) */
  var hay = [], hGeo = [], hDerin = new T.MeshBasicMaterial({ colorWrite: false }), hRenk = new T.MeshStandardMaterial({ color: E.col("#e9eef6"), roughness: 0.7, transparent: true, opacity: 0.34, depthWrite: false, envMapIntensity: 0.8 });
  (function () { rb.updateMatrixWorld(true); [P.bumper, P.hopper].forEach(function (g) { g.traverse(function (o) { if (o.isMesh && o.material.vertexColors) hGeo.push([o.geometry, o.matrixWorld.clone(), o.material]); }); }); for (var i = 0; i < 5; i++) { var g = new T.Group(); if (i) hGeo.forEach(function (q) { [hDerin, hRenk].forEach(function (a, j) { var m = new T.Mesh(q[0], a); m.matrixAutoUpdate = false; m.matrix.copy(q[1]); m.renderOrder = 8 + i * 2 + j; g.add(m); }); }); g.visible = false; s.add(g); hay.push(g); } })();
  /* ortak robot: aynı sürüş tabanı ve hazne, atıcısız ve toplayıcısız; tamponu numarasız */
  var ortak = (function () { var g = new T.Group(), b = new T.Group(), k = mat("#a92e26", { roughness: 0.8 }); [P.frame, P.elec, P.hopper].concat(mods).forEach(function (q) { q.traverse(function (o) { if (!o.isMesh) return; var m = new T.Mesh(o.geometry, o.material); if (mods.indexOf(q) >= 0) m.material = o.material.clone(), m.material.emissiveIntensity = 0; m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); m.castShadow = q === P.hopper; g.add(m); }); }); [1.55, -1.55].forEach(function (z) { b.add(kutu(3.44, 0.5, 0.34, k, 0, 0.18, z), kutu(0.34, 0.5, 2.8, k, z, 0.18, 0)); }); g.add(Q.bake(b)); g.visible = false; s.add(g); return g; })();

  /* ===== FUEL ===== */
  var topG = new T.SphereGeometry(0.3, 18, 12), topM = mat("#f2c21b", { roughness: 0.65, envMapIntensity: 0.9 }), top = new T.InstancedMesh(topG, topM, 140), ic = new T.InstancedMesh(topG, topM, 12), i; top.castShadow = true; [top, ic].forEach(function (o) { o.frustumCulled = false; o.count = 0; }); s.add(top); rb.add(ic);
  for (i = 0; i < 12; i++) ic.setMatrixAt(i, M4.makeTranslation(0.25 + (i % 4 > 1 ? 0.58 : 0) + (i > 7 ? 0.3 : 0), 0.85 + Math.floor(i / 4) * 0.45, -0.8 + (i % 2) * 0.56 + (i % 4 > 1 ? 0.28 : 0) + (i > 3 ? 0.14 : 0)));

  /* ===== Yerdeki işaretler ===== */
  var halka = new T.Group(), halkaIc = new T.Mesh(new T.CircleGeometry(1, 56).rotateX(-PI / 2), duz("#ffffff", { opacity: 0.2 })), halkaD = new T.Mesh(new T.RingGeometry(0.9, 1, 56).rotateX(-PI / 2), duz("#ffffff")); halka.add(halkaIc, halkaD); s.add(halka);
  var sanri = new T.Mesh((function () { var a = new T.Shape(), d = 1.72, e = 1.5; a.moveTo(-d, -d); a.lineTo(d, -d); a.lineTo(d, d); a.lineTo(-d, d); a.closePath(); var h = new T.Path(); h.moveTo(-e, -e); h.lineTo(-e, e); h.lineTo(e, e); h.lineTo(e, -e); h.closePath(); a.holes.push(h); return new T.ShapeGeometry(a).rotateX(-PI / 2); })(), duz("#fbbf24")); sanri.renderOrder = 6; sanri.material.depthTest = false; sanri.visible = false; s.add(sanri); /* robotun kendini sandığı yer */
  function dilim(r, a, c, o) { return new T.Mesh(new T.CircleGeometry(r * K, 30, -a, 2 * a).rotateX(-PI / 2), duz(c, { opacity: o })); }
  var bakis = dilim(5, 0.6, "#fbbf24", 0.3), isin = new T.Mesh(new T.PlaneGeometry(4 * K, 2.1 * K).rotateX(-PI / 2).translate(2 * K, 0, 0), duz("#9fc5ad", { opacity: 0.35 })); [bakis, isin].forEach(function (o) { o.position.y = 0.06; o.visible = false; o.renderOrder = 2; dis.add(o); });

  /* ===== Yol: o an ne çalışıyorsa o renk ===== */
  function izKur() { var g = new T.BufferGeometry(), ix = [], j, N = 1010; g.setAttribute("position", new T.BufferAttribute(new Float32Array(N * 6), 3)); g.setAttribute("color", new T.BufferAttribute(new Float32Array(N * 6), 3)); for (j = 0; j < N - 1; j++) ix.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 2, j * 2 + 1, j * 2 + 3); g.setIndex(ix); g.setDrawRange(0, 0); var o = new T.Mesh(g, duz("#ffffff", { vertexColors: true, side: T.DoubleSide })); o.frustumCulled = false; o.renderOrder = 3; s.add(o); return o; }
  var iz = izKur(), izler = [0, 1, 2, 3, 4].map(izKur), RENK = { surus: E.col("#6fabec"), toplayici: E.col("#a9dcbc"), bos: E.col("#d8d4d3") };
  function izYaz(o, kare, gen, renk, kot, kay) { kay = kay || 0; /* renk(kare) → THREE.Color */
    var p = o.geometry.attributes.position, c = o.geometry.attributes.color, n = 0, j, son = null; for (j = 0; j < kare.length; j++) { var q = kare[j], e = kare[Math.min(j + 1, kare.length - 1)], dx = e[0] - q[0], dy = e[1] - q[1], l = Math.hypot(dx, dy); if (l > 1e-5) son = [dx / l, dy / l]; o.no = o.no || []; if (son && (l > 1e-5 || !n)) { var h = 0.07 + kot + Math.max(q[10], 0) * K, R = renk(q); p.setXYZ(n * 2, (q[0] - son[1] * (kay + gen)) * K, h, -(q[1] + son[0] * (kay + gen)) * K); p.setXYZ(n * 2 + 1, (q[0] - son[1] * (kay - gen)) * K, h, -(q[1] + son[0] * (kay - gen)) * K); c.setXYZ(n * 2, R.r, R.g, R.b); c.setXYZ(n * 2 + 1, R.r, R.g, R.b); n++; } o.no[j] = n; }
    o.no.length = kare.length; p.needsUpdate = c.needsUpdate = true; o.geometry.setDrawRange(0, Math.max(0, n - 1) * 6); o.visible = n > 1;
  }
  function izKadar(o, j) { var n = o.no ? o.no[Math.min(j, o.no.length - 1)] : 0; o.geometry.setDrawRange(0, Math.max(0, n - 1) * 6); }

  /* ===== Yerleştirme ===== */
  function koy(g, q) { var c = Math.cos(q[2]), n = Math.sin(q[2]), a = H.yer(q[0] + c * 0.3, q[1] + n * 0.3), b = H.yer(q[0] - c * 0.3, q[1] - n * 0.3), d = H.yer(q[0] - n * 0.3, q[1] + c * 0.3), e = H.yer(q[0] + n * 0.3, q[1] - c * 0.3); g.position.set(q[0] * K, (a + b + d + e) / 4 * K, -q[1] * K); g.rotation.set(0, q[2], 0); return [Math.atan((a - b) / 0.6), Math.atan((d - e) / 0.6)]; }
  function ara(k, t) { var f = H.kis(t / H.DT, 0, k.length - 1.001), i = Math.floor(f), u = f - i, a = k[i], b = k[i + 1]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + H.aci(b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u, a[4] + (b[4] - a[4]) * u, a[5], a[6] + (b[6] - a[6]) * u, a[7], a[8], a[9], a[10]]; }
  function robot(k, t, dt, aktif) { /* k: koşu, dt: bu karede geçen koşu süresi (geri sarmada eksi) */
    var q = ara(k.kare, t), e = koy(dis, q), a = ara(k.kare, t - 0.02), b = ara(k.kare, t + 0.02), vx = (b[0] - a[0]) / 0.04, vy = (b[1] - a[1]) / 0.04, w = H.aci(b[2] - a[2]) / 0.04, c = Math.cos(q[2]), n = Math.sin(q[2]), x = vx * c + vy * n, y = -vx * n + vy * c;
    rb.rotation.set(-e[1], 0, e[0]); P.shooter.userData.kapak.rotation.z = 0.44 * H.kis((1.2 - Math.abs(q[0] - H.HX)) / 0.3, 0, 1) * (H.kapakInik(q[0], q[1]) ? 1 : 0); mods.forEach(function (m) { var u = m.userData, mx = x - w * u.y / K, my = y + w * u.x / K, v = Math.hypot(mx, my), f; if (v < 0.08) return; f = H.aci(Math.atan2(my, mx) - u.steer.rotation.y); if (Math.abs(f) > PI / 2) { f = H.aci(f - PI); v = -v; } u.steer.rotation.y += f * (dt ? 0.35 : 1); u.wheel.rotation.z -= v / 0.0508 * dt; });
    P.intake.userData.arm.rotation.z = q[6] * PI / 4; if (q[9] & 2) P.intake.userData.rolls.forEach(function (o) { o.rotation.z += dt * 24 * o.userData.yon; }); P.shooter.userData.fly.rotation.z -= dt * 34 * q[7]; ic.count = Math.min(12, q[5]);
    isikli.surus.emissiveIntensity = aktif.surus ? 0.75 : 0; isikli.toplayici.emissiveIntensity = aktif.toplayici ? 0.5 : 0; isikli.atici.emissiveIntensity = aktif.atici ? 0.5 : 0; bakis.visible = !!aktif.kamera; isin.visible = !!aktif.mesafe;
    sanri.visible = Math.hypot(q[0] - q[3], q[1] - q[4]) > 0.16; sanri.position.set(q[3] * K, 0.12 + q[10] * K, -q[4] * K); sanri.rotation.y = q[2];
    if (k.ortak) { ortak.visible = true; koy(ortak, k.ortak(t)); } else ortak.visible = false; return q;
  }
  function toplar(k, t, say) { var n = 0; if (k) k.top.forEach(function (q) { var p = H.topYeri(q, t); if (p.d === "hub") return; if (p.d === "robot") { if (p.u > 0.26 || !p.x) return; var f = p.u / 0.26, v = new T.Vector3(2.3 - f * 1.5, 0.3 + Math.sin(f * 1.9) * 0.95, 0); dis.updateMatrixWorld(); dis.localToWorld(v); M4.makeTranslation(v.x, v.y, v.z); } else M4.makeTranslation(p.x * K, Math.max(p.z, 0.075) * K + (p.d === "yer" ? H.yer(p.x, p.y) * K : 0), -p.y * K); if (n < 140) top.setMatrixAt(n++, M4); }); top.count = n; top.instanceMatrix.needsUpdate = true; }
  function hayaletler(kosular, t) { hay.forEach(function (g, i) { var k = kosular && kosular[i]; g.visible = !!k; if (k) { var q = ara(k.kare, t), e = koy(g, q); g.rotation.order = "YXZ"; g.rotation.x = -e[1]; g.rotation.z = e[0]; } }); }
  function halkaKoy(h) { halka.visible = !!h; if (h) { halka.position.set(h[0] * K, 0.05, -h[1] * K); halka.scale.set((h[2] + 0.12) * K, 1, (h[2] + 0.12) * K); } }

  /* ===== Kamera: maket verilen dikdörtgene sığar. dik: kırmızı duvar altta ===== */
  var G = 1, Y = 1, olc = 1, yavas = 0;
  function yerles(k, dik) {
    G = innerWidth; Y = innerHeight; r.setPixelRatio(AKICI.oran(innerWidth, innerHeight) * olc); r.setSize(G, Y, false); kam.aspect = G / Y; kam.clearViewOffset();
    var o = new T.Vector3(KES * K / 2, 0, -B * K / 2), y = dik ? new T.Vector3(-0.5, 1, 0) : new T.Vector3(0, 1, 0.78), u = 60, i, v = new T.Vector3(), p, a, b, c, d; y.normalize(); hub.children[0].visible = true;
    var N = []; [-0.6, KES * K + 0.6].forEach(function (x) { [0.5, -B * K - 0.5].forEach(function (z) { [-0.8, 1.2].forEach(function (h) { N.push([x, h, z]); }); }); }); N.push([H.HX * K, 1.05 * K, -B * K]); 
    for (i = 0; i < 14; i++) { kam.position.copy(o).addScaledVector(y, u); kam.up.set(0, 1, 0); kam.lookAt(o); kam.updateMatrixWorld(); kam.updateProjectionMatrix(); a = c = 9; b = d = -9; N.forEach(function (n) { v.set(n[0], n[1], n[2]).project(kam); a = Math.min(a, v.x); b = Math.max(b, v.x); c = Math.min(c, v.y); d = Math.max(d, v.y); }); p = Math.max((b - a) / 2 * G / k.width, (d - c) / 2 * Y / k.height); u *= p; }
    var mx = (a + b) / 2, my = (c + d) / 2; kam.setViewOffset(G, Y, (mx + 1) / 2 * G - (k.left + k.width / 2), (1 - my) / 2 * Y - (k.top + k.height / 2), G, Y); kam.updateMatrixWorld();
  }
  function ekran(x, y, z) { var v = new T.Vector3(x * K, (z || 0) * K, -y * K).project(kam); return [(v.x + 1) / 2 * G, (1 - v.y) / 2 * Y]; }
  var isn = new T.Raycaster(), duzlem = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function saha(px, py) { var v = new T.Vector3(); isn.setFromCamera({ x: px / G * 2 - 1, y: 1 - py / Y * 2 }, kam); return isn.ray.intersectPlane(duzlem, v) ? [v.x / K, -v.z / K] : null; }
  function ciz(ms) { if (ms > 30) { if (++yavas > 50 && olc > 0.6) { olc *= 0.8; yavas = 0; r.setPixelRatio(AKICI.oran(innerWidth, innerHeight) * olc); r.setSize(G, Y, false); } } else yavas = Math.max(0, yavas - 1); r.render(s, kam); }
  return { KES: KES, robot: robot, dis: dis, toplar: toplar, hayaletler: hayaletler, halka: halkaKoy, iz: iz, izler: izler, izYaz: izYaz, izKadar: izKadar, RENK: RENK, renk: E.col, yerles: yerles, ekran: ekran, saha: saha, ciz: ciz, ara: ara };
})();
