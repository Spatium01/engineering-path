/* Son 10 saniye: saha, hub, tırmanış çubuğu, robot, toplar, kamera. 1 birim = 25 cm; robot +x yönünde gider. */
window.SAHNE = function () {
  "use strict";
  var T = THREE, Q = Parts, E = EP, H = HESAP, PI = Math.PI, K = 4, cv = document.getElementById("alan"), r;
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" }); } catch (e) { return null; }
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.52; r.shadowMap.enabled = !window.HAFIF; r.shadowMap.type = T.PCFSoftShadowMap;
  var s = new T.Scene(), kam = new T.PerspectiveCamera(30, 1, 1, 400), ODA = new T.Color(KOYUTON("#5b3350")); kam.layers.enable(1); s.environment = ISIK(r); r.setClearColor(ODA, 1);
  var gun = new T.DirectionalLight(0xffffff, 1.7); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); gun.shadow.radius = 4; gun.shadow.normalBias = 0.04; gun.shadow.camera.near = 5; gun.shadow.camera.far = 90; s.add(gun, gun.target);
  function V(x, y, z) { return new T.Vector3(x, y, z); }
  function duz(c, o) { return new T.MeshBasicMaterial(Object.assign({ color: E.col(c), toneMapped: false }, o)); }
  var HUBX = -9.8, HUBY = 5.7, CUBUKY = 5.75, MX = -0.55;

  /* ===== Saha ===== */
  var hali = new T.Mesh(new T.PlaneGeometry(120, 34).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: E.col(KOYUTON("#6d7f83")), roughness: 0.95, envMapIntensity: 0.6 })); hali.position.set(4, 0, 9); hali.receiveShadow = true; s.add(hali);
  if (window.KOYU) hali.material.color.copy(E.col("#46565a"));
  function serit(w, d, c, x, z) { var o = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-PI / 2), duz(c)); o.position.set(x, 0.02, z); s.add(o); return o; }
  serit(0.2, 33, "#f5f4f4", 2.1, 8.8);
  (function () { /* saha kenarı: alüminyum korkuluk, saydam pano */
    var b = new T.Group(), x, z = -8; b.add(Q.put(Q.box(120, 0.5, 0.3, Q.alu("#a5a2a6")), 4, 0, z), Q.put(Q.box(120, 0.14, 0.2, Q.alu("#c9c4c6")), 4, 2, z)); for (x = -48; x <= 58; x += 4.8) b.add(Q.put(Q.box(0.2, 2, 0.2, Q.alu("#a5a2a6")), x, 0, z), Q.put(Q.box(0.5, 0.5, 0.08, Q.alu("#8d8789")), x, 0.35, z + 0.18)); s.add(Q.bake(b));
    var c = new T.Mesh(new T.PlaneGeometry(120, 1.5), new T.MeshBasicMaterial({ color: E.col("#c9d6e0"), transparent: true, opacity: 0.14, depthWrite: false })); c.position.set(4, 1.25, z); c.layers.set(1); s.add(c);
  })();
  (function () { /* hub: altı köşe huni, dört ayak */
    var g = new T.Group(), b = new T.Group(), al = Q.alu("#b9b4b5"), i, a, q = Q.plastic("#a92e26"), R = 1.75;
    var h = new T.CylinderGeometry(R, 0.75, 1.5, 6, 1, true), hm = Q.plastic("#a92e26"); hm.side = T.DoubleSide; var hu = E.mesh(E.smooth(h, 0.9), hm, 0, HUBY - 0.75, 0); g.add(hu);
    for (i = 0; i < 6; i++) { a = i * PI / 3 + PI / 6; b.add(Q.put(Q.box(R, 0.16, 0.16, al), Math.cos(a) * R * 0.866, HUBY - 0.04, -Math.sin(a) * R * 0.866, 0, a + PI / 2)); }
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (k) { b.add(Q.put(Q.tube(0.22, HUBY - 1.4, 0.22, { c: "#a9a4a6", p: 0.32 }), k[0] * 0.95, 0, k[1] * 0.95), Q.put(Q.box(0.6, 0.08, 0.6, Q.steel("#8f8b8e")), k[0] * 0.95, 0, k[1] * 0.95)); });
    [0.6, HUBY - 1.6].forEach(function (y) { [1, -1].forEach(function (k) { b.add(Q.put(Q.tube(1.9, 0.2, 0.2, { c: "#a9a4a6", p: 0.32 }), 0, y, k * 0.95), Q.put(Q.tube(0.2, 0.2, 1.9, { c: "#a9a4a6", p: 0.32 }), k * 0.95, y, 0)); }); });
    b.add(Q.put(Q.box(1.9, 0.9, 1.9, q), 0, 0.85, 0)); g.add(Q.bake(b)); g.position.x = HUBX; s.add(g);
  })();
  var bar = new T.Group(); (function () { /* tırmanış çubuğu: iki ayak, çapraz destek, boru */
    var b = new T.Group(), z = 3; [1, -1].forEach(function (k) { b.add(Q.put(Q.tube(0.34, CUBUKY + 0.3, 0.34, { c: "#c9c4c6", p: 0.36 }), 0, 0, k * z), Q.put(Q.box(2.6, 0.14, 0.7, Q.steel("#8f8b8e")), 0, 0, k * z), Q.bolts("hex", 0.09, [[1.05, 0.14, k * z], [-1.05, 0.14, k * z]], "y"));
      [1, -1].forEach(function (q) { var c = Q.tube(1.75, 0.16, 0.16, { c: "#a9a4a6", p: 0.3 }), o = E.group(c); o.position.set(q * 0.62, 0.78, k * z); o.rotation.z = -q * 0.98; b.add(o); }); b.add(Q.put(Q.box(0.5, 0.5, 0.42, Q.plastic("#a92e26")), 0, CUBUKY - 0.25, k * z)); });
    b.add(Q.rod(0.13, 2 * z, Q.steel("#e4dfdd"), "z", 24)); b.children[b.children.length - 1].position.y = CUBUKY; bar.add(Q.bake(b)); s.add(bar);
  })();
  var hedefS = E.group(); (function () { [[0, 1.9, 3.9, 0.12], [0, -1.9, 3.9, 0.12], [1.9, 0, 0.12, 3.9], [-1.9, 0, 0.12, 3.9]].forEach(function (q) { var o = new T.Mesh(new T.PlaneGeometry(q[2], q[3]).rotateX(-PI / 2), duz("#fbbf24")); o.position.set(q[0], 0.025, q[1]); hedefS.add(o); }); s.add(hedefS); })();

  /* ===== Robot ===== */
  var rob = ROBOT.robot(), u = rob.userData, P = u.parts, d = new T.Group(), sal = new T.Group(); rob.position.set(0, -2.2, 0); sal.position.y = 2.2; sal.add(rob); d.add(sal); s.add(d);
  ["frame", "elec"].forEach(function (k) { P[k].traverse(function (o) { o.castShadow = false; }); });
  /* teleskop direkler: basınçla açılır, vinç geri çeker */
  var direk = [1, -1].map(function (k) {
    var g = new T.Group(), al = ["#8d8789", "#a9a4a6", "#c9c4c6"], kat = [0, 1, 2].map(function (i) { var w = 0.26 - i * 0.05, o = Q.bake(E.group(Q.tube(w, 1.6, w, { c: al[i], p: 0.2 }))); g.add(o); return o; }), h = new T.Shape(), a;
    h.moveTo(-0.16, 0); h.lineTo(0.1, 0); h.lineTo(0.1, 0.2); for (a = 0; a <= 8; a++) h.lineTo(0.36 + Math.cos(PI + a / 8 * PI * 0.35) * 0.2, 0.46 - Math.sin(a / 8 * PI * 0.35) * 0.2); h.lineTo(0.62, 0.2); h.lineTo(0.62, 0.36); h.lineTo(0.42, 0.42); h.lineTo(0.2, 0.44); h.lineTo(0.2, 0.62); h.lineTo(0.66, 0.62); h.lineTo(0.66, 0.5); h.lineTo(0.8, 0.5); h.lineTo(0.8, 0.8); h.lineTo(0.02, 0.8); h.lineTo(-0.16, 0.6); h.closePath();
    var kn = Q.bake(E.group(Q.plate(h, 0.14, Q.plastic("#a92e26")), Q.bolts("cap", 0.035, [[-0.03, 0.12, 0.07 * k], [-0.03, 0.4, 0.07 * k]], k > 0 ? "z" : "-z"))); g.add(kn); g.position.set(MX, 0.75, k * 1.53);
    rob.add(Q.bake(E.group(Q.put(Q.box(0.5, 0.14, 0.3, Q.alu("#8d8789")), MX, 0.95, k * 1.42), Q.put(Q.box(0.5, 0.14, 0.3, Q.alu("#8d8789")), MX, 1.95, k * 1.42)))); rob.add(g); return { g: g, kat: kat, kn: kn };
  });
  var UST = 0.75 + 1.6, TAM = CUBUKY - 0.56 - UST; /* kancanın ağzı çubuğa geldiğinde direğin uzaması */
  function direkKoy(uz, eg) { direk.forEach(function (o) { o.kat[0].position.y = 0; o.kat[1].position.y = uz / 2; o.kat[2].position.y = uz; o.kn.position.y = uz + 1.58; o.g.rotation.z = eg; }); }
  /* kompresör ve hava tüpü: arkada, akünün üstünde */
  var komp = Q.bake(E.group(Q.put(Q.motor(0.13, 0.42, { wires: 0 }), 0, 0.15, 0.12), Q.put(Q.box(0.26, 0.32, 0.2, Q.alu("#c9c4c6")), 0, 0.02, -0.2), Q.put(Q.box(0.3, 0.05, 0.75, Q.alu("#8d8789")), 0, -0.02, 0))), tup = Q.bake(E.group(Q.lathe([[0, -0.42], [0.08, -0.4], [0.14, -0.33], [0.14, 0.33], [0.08, 0.4], [0, 0.42]], Q.alu("#e4dfdd"), 28, "z"))), kompG = E.group(komp, tup); tup.position.set(-0.32, 0.14, 0); kompG.position.set(-1.0, 1.72, 0.62); rob.add(kompG);
  var rsl = P.shooter.userData.rsl, fly = P.shooter.userData.fly, kol = P.intake.userData;

  /* ===== Toplar ===== */
  var topG = new T.IcosahedronGeometry(0.29, 4), topM = Q.plastic("#fbbf24"), TOP = [], i; for (i = 0; i < 8; i++) { TOP.push(E.mesh(topG, topM)); s.add(TOP[i]); }
  function yuva(i) { return [0.42 + (i % 2) * 0.62, 1.42 + Math.floor(i / 4) * 0.5, (Math.floor(i / 2) % 2 ? -0.36 : 0.36) + (i % 2 ? 0.08 : -0.08)]; }
  function atis(top, w) { /* w: atıştan beri geçen süre */
    var a = P.shooter.userData.agiz[top.i % 2], x0 = top.x0 + a.x, dx = HUBX - x0, dy = HUBY - 0.2 - a.y, G = 39.2, L = Math.abs(dx), tan = 2.1 - H.kis((L - 9) / 13, 0, 1) * 0.95, /* uzaktan daha yatık */ Tu = Math.sqrt(2 * (L * tan - dy) / G), t = Math.min(w, Tu), o = top.o; if (w > Tu + 0.12) { o.visible = false; return; }
    o.position.set(x0 + dx / Tu * t, a.y + L * tan / Tu * t - G / 2 * t * t - Math.max(0, w - Tu) * 9, a.z * (1 - t / Tu)); o.rotation.z = w * 9;
  }

  var G = null, uz = 0, eg = 0, top = [], yon = 0, sw = 0, sv = 0, faz = 0;
  function kur(g) { G = g; bar.position.x = hedefS.position.x = 0; bar.position.x = g.D * K + MX + 0.4; hedefS.position.x = g.D * K; bar.visible = hedefS.visible = true; direk.forEach(function (o) { o.g.visible = !!g.h; }); bar.visible = !!g.h; sifirla(); }
  function sifirla() { uz = 0; eg = 0; sw = sv = 0; var g = G, n = g.top + (g.yer || []).length; top = TOP.map(function (o, i) { o.visible = i < n; return { o: o, i: i, atis: -1, x0: 0 }; }); kol.arm.rotation.z = PI / 4; kompG.visible = !!g.basinc; }
  /* m: maç, dt: benzetimde geçen süre */
  function koy(m, dt) {
    var g = G, x = m.x * K, y = m.y * K, calis = function (k) { return m.hal[k] === "calis" && !m.kes; }, var_ = m.psi >= (g.basinc ? g.basinc[1] : 0), kalan = (g.D - m.x), hu, he;
    d.position.set(x, 0.02 + y, 0); u.mods.forEach(function (q) { q.userData.wheel.rotation.z -= m.v / 0.0508 * dt; });
    /* gövde yayı: kalkışta arkaya, frende öne; asılınca hafif salınır */
    if (!E.calm) { var iv = m.y > 0 ? 0 : H.kis(m.a || 0, -6, 6) * 0.0045, k = m.y > 0 ? 26 : 200, c = m.y > 0 ? 1.4 : 18, j; if (m.y > 0 && m.y < 0.03 && dt) sv += 0.004; for (j = 0; j < 4; j++) { sv += ((iv - sw) * k - sv * c) * dt / 4; sw += sv * dt / 4; } sal.rotation.z = sw; }
    /* direk */
    if (g.h) { hu = m.not.bos != null || m.not.kanca != null && m.hal.tir === "olmadi" ? 0 : var_ && kalan < 1.6 ? TAM - y : 0; he = kalan < 0.02 && uz > TAM * 0.8 || m.y > 0 ? 0 : 0.17; uz += H.kis(hu - uz, -dt * 6, dt * 9); if (m.y > 0) uz = TAM - y; eg += H.kis((hu ? he : 0) - eg, -dt * 1.1, dt * 1.1); if (m.y > 0) eg = 0; direkKoy(Math.max(0, uz), eg); }
    /* toplayıcı kolu yalnız çalışırken aşağıdadır */
    kol.arm.rotation.z += H.kis((calis("kol") ? 0 : PI / 4) - kol.arm.rotation.z, -dt * 3.2, dt * 1.6); kol.rolls.forEach(function (o) { o.rotation.z += m.kolW * 22 * dt * o.userData.yon; });
    fly.rotation.z -= m.w * 0.08 * dt; faz += dt; komp.position.y = calis("hava") && !E.calm ? Math.sin(faz * 150) * 0.012 : 0;
    /* RSL: çalışırken yanıp söner, kesintide söner */
    rsl.material.emissiveIntensity = m.kes ? 0 : E.calm || Math.sin(faz * 9) > 0 ? 1.1 : 0.15;
    toplar(m, dt);
  }
  function toplar(m, dt) {
    var g = G, x = m.x * K, ic = [], n = 0; top.forEach(function (q, i) {
      if (i < g.top) { ic.push(q); return; } var j = i - g.top, w = m.yer[j], z = j % 2 ? 0.42 : -0.42; if (!g.yer || j >= g.yer.length) return;
      if (w > 0) { ic.push(q); q.al = m.t - w; q.z = z; } else if (w < 0) { var t = m.t + w, gx = g.yer[j] * K; q.o.position.set(gx + Math.min(0.9, t * 2.2), 0.29, z + (z > 0 ? 1 : -1) * Math.min(1.8, t * 4.6)); q.o.rotation.x = t * 4; } else { q.o.position.set(g.yer[j] * K, 0.29, z); } });
    ic.forEach(function (q) { /* sırayla atılır, kalanlar öne kayar */
      if (n < m.atilan) { if (q.atis < 0) { q.atis = m.t; q.x0 = x; } n++; atis(q, m.t - q.atis); return; }
      var p = yuva(n - m.atilan), o = q.o.position, hx = x + p[0], hy = p[1] + m.y * K, hz = p[2], a = q.al; n++;
      if (a != null && a < 0.45) { var e = a / 0.45, f = 1 - e; o.set(x + f * f * 2.05 + 2 * e * f * 1.95 + e * e * p[0], f * f * 0.29 + 2 * e * f * 2.6 + e * e * p[1], q.z * f + p[2] * e); return; }
      if (!dt || a != null && a < 0.5) o.set(hx, hy, hz); else { var h = 1 - Math.exp(-dt * 14); o.x = x + (o.x - q.sx) + (hx - x - (o.x - q.sx)) * h; o.y += (hy - o.y) * Math.max(h, m.vy > 0 ? 1 : 0); o.z += (hz - o.z) * h; } });
    top.forEach(function (q) { q.sx = x; });
  }

  /* ===== Kamera ===== */
  var W = 1, Y = 1, su = null, akici = AKICI(boy);
  function boy() { W = innerWidth; Y = innerHeight; r.setPixelRatio(akici ? akici.oran(W, Y) : AKICI.oran(W, Y)); r.setSize(W, Y, false); kam.aspect = W / Y; kam.updateProjectionMatrix(); }
  function kamera(k, dt) { /* k: {b: bakılan, d: yön, w, h: sığacak ölçü, a: boş alan (piksel)}; döner: hâlâ kayıyor mu */
    var tan = Math.tan(kam.fov * PI / 360), uzk = Math.max(k.w * Y / k.a.w, k.h * Y / k.a.h) / 2 / tan, yn = V(k.d[0], k.d[1], k.d[2]).normalize(), h = { b: V(k.b[0], k.b[1], k.b[2]), d: yn, uz: uzk, x: k.a.x + k.a.w / 2 - W / 2, y: k.a.y + k.a.h / 2 - Y / 2 }, q, fark;
    if (!su || !dt) su = h; q = 1 - Math.exp(-dt * (k.hiz || 3)); fark = su.b.distanceTo(h.b) + Math.abs(su.uz - uzk) + su.d.distanceTo(yn) * 10 + Math.abs(su.y - h.y) / 20;
    su.b.lerp(h.b, q); su.d.lerp(yn, q).normalize(); su.uz += (uzk - su.uz) * q; su.x += (h.x - su.x) * q; su.y += (h.y - su.y) * q; kam.position.copy(su.b).addScaledVector(su.d, su.uz); kam.lookAt(su.b); kam.setViewOffset(W, Y, -su.x, -su.y, W, Y);
    gun.target.position.set(su.b.x, 0, 0); gun.position.set(su.b.x - 12, 34, 18); var c = gun.shadow.camera, z = 15; if (c.right !== z) { c.left = c.bottom = -z; c.right = c.top = z; c.updateProjectionMatrix(); } return fark > 0.03;
  }
  boy();
  return { K: K, HUBX: HUBX, boy: boy, gec: akici.gec, kur: kur, sifirla: sifirla, koy: koy, kamera: kamera, kes: function () { su = null; }, ciz: function () { r.render(s, kam); }, topVar: function () { return top.some(function (q) { return q.atis >= 0 && q.o.visible; }); } };
};
