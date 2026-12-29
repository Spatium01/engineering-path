/* PID sensin: robot tabanında motorlu kol, kuvvet okları, ağırlık, top. 1 birim = 25 cm; kol xy düzleminde döner, mafsal M. */
window.SAHNE = function () {
  "use strict";
  var T = THREE, Q = Parts, E = EP, H = HESAP, PI = Math.PI, K = 4, L = H.L * K, MY = 3.35, cv = document.getElementById("alan"), r;
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" }); } catch (e) { return null; }
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.52; r.shadowMap.enabled = !window.HAFIF; r.shadowMap.type = T.PCFSoftShadowMap;
  var s = new T.Scene(), kam = new T.PerspectiveCamera(28, 1, 1, 400), ODA = new T.Color(KOYUTON("#2b4672")); kam.layers.enable(1); s.environment = ISIK(r); r.setClearColor(ODA, 1);
  var gun = new T.DirectionalLight(0xffffff, 1.7), c = gun.shadow.camera; gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); gun.shadow.radius = 4; gun.shadow.normalBias = 0.04; gun.position.set(-9, 26, 16); c.near = 5; c.far = 70; c.left = c.bottom = -9; c.right = c.top = 9; c.updateProjectionMatrix(); s.add(gun, gun.target);
  function V(x, y, z) { return new T.Vector3(x, y, z); }
  function duz(c, o) { return new T.MeshBasicMaterial(Object.assign({ color: E.col(c), toneMapped: false }, o)); }
  var zem = new T.Mesh(new T.PlaneGeometry(120, 40).rotateX(-PI / 2).translate(0, 0, 11), new T.MeshStandardMaterial({ color: E.col(window.KOYU ? "#46565a" : "#6d7f83"), roughness: 0.95, envMapIntensity: 0.6 })); zem.receiveShadow = true; s.add(zem);
  (function () { var o = new T.Mesh(new T.PlaneGeometry(0.2, 60).rotateX(-PI / 2), duz("#f5f4f4")); o.position.set(-3.4, 0.02, 0); s.add(o); })();

  (function () { /* saha kenarı */
    var b = new T.Group(), x; b.add(Q.put(Q.box(90, 0.5, 0.3, Q.alu("#a5a2a6")), 0, 0, -9), Q.put(Q.box(90, 0.14, 0.2, Q.alu("#c9c4c6")), 0, 2, -9)); for (x = -43.2; x <= 44; x += 4.8) b.add(Q.put(Q.box(0.2, 2, 0.2, Q.alu("#a5a2a6")), x, 0, -9)); s.add(Q.bake(b));
  })();

  /* ===== Taban: robotun şasisi, tamponu ve tekerlekleri ===== */
  var rob = ROBOT.robot(), P = rob.userData.parts; ["hopper", "shooter", "intake", "climb"].forEach(function (k) { P[k].visible = false; }); s.add(rob);

  /* ===== Kule ve kol ===== */
  (function () {
    var b = new T.Group(), k, al = "#c9c4c6"; [1, -1].forEach(function (k) {
      b.add(Q.put(Q.tube(0.3, MY + 0.1, 0.3, { c: al, p: 0.3 }), 0, 0.3, k * 0.62), Q.put(Q.tube(1.9, 0.2, 0.3, { c: "#a9a4a6", p: 0.3 }), -0.1, 0.42, k * 0.62));
      var d = E.group(Q.tube(2.35, 0.16, 0.16, { c: "#a9a4a6", p: 0.3 })); d.position.set(-0.52, 1.42, k * 0.62); d.rotation.z = 1.2; b.add(d); b.add(Q.put(E.group(Q.block(0.6, 0.6, 0.17, 0.09)), 0, MY, k * 0.82, 0, k > 0 ? 0 : PI)); });
    b.add(Q.put(Q.tube(0.22, 0.22, 1.0, { c: "#a9a4a6", p: 0.3 }), 0, 1.5, 0), Q.put(Q.box(0.9, 0.7, 0.08, Q.alu("#8d8789")), -0.32, MY - 1.42, 0.8)); k = Q.motor(0.24, 0.8, {}); k.position.set(-0.5, MY - 1.05, 0.38); b.add(k); s.add(Q.bake(b));
  })();
  var kol = new T.Group(), mod = 2 * Math.hypot(0.5, 0.84) / (56 + 14), DY = Math.atan2(-0.84, -0.5), buyuk = disli(56, 0.12, "#b9b4b5"), kucuk = disli(14, 0.16, "#a92e26"), kG = new T.Group();
  function disli(n, kal, renk) { /* ikisi aynı modülde: merkez uzaklığı = yarıçaplar toplamı */ var o = mod / (2 * Models.gearRadius(1)), g = Models.gear(n, renk, { th: kal / o }); g.scale.setScalar(o); return g; }
  kG.position.set(-0.5, MY - 0.84, 0.95); kG.add(kucuk); s.add(kG);
  (function () {
    var b = new T.Group(), i, p = Q.rr(0.95, 0.5, 0.08); Q.hole(p, 0.28, 0, 0.09); Q.hole(p, -0.28, 0, 0.09);
    b.add(Q.put(Q.tube(L - 0.1, 0.36, 0.3, { c: "#dcd8d7", p: 0.26 }), L / 2 - 0.05, -0.18, 0), Q.put(E.group(Q.hex(0.1, 2.1)), 0, 0, 0.1)); [1, -1].forEach(function (k) { b.add(Q.put(Q.plate(p, 0.05, Q.plastic("#a92e26")), L - 0.3, 0, k * 0.2), Q.put(Q.plate(p, 0.05, Q.alu("#8d8789")), 0.3, 0, k * 0.2), Q.bolts("cap", 0.035, [[L - 0.66, 0.16, k * 0.225], [L - 0.66, -0.16, k * 0.225], [L - 0.3, 0.16, k * 0.225], [L - 0.3, -0.16, k * 0.225], [0.6, 0.16, k * 0.225], [0.6, -0.16, k * 0.225]], k > 0 ? "z" : "-z")); });
    b.add(Q.rod(0.09, 1.1, Q.steel("#e4dfdd"), "z", 20)); b.children[b.children.length - 1].position.x = L; for (i = -1; i < 2; i += 2) { var t = Q.rod(0.2, 0.2, Q.rubber(), "z", 28); t.position.set(L, 0, i * 0.38); b.add(t); }
    kol.add(Q.bake(b)); buyuk.position.z = 0.95; kol.add(buyuk); kol.position.set(0, MY, 0); s.add(kol);
  })();
  var levha = Q.bake(E.group.apply(null, [1, -1].map(function (k) { return E.group(Q.put(Q.box(1.3, 0.62, 0.14, Q.steel("#5a5557")), 1.72, -0.31, k * 0.24), Q.bolts("hex", 0.06, [[1.25, 0.18, k * 0.31], [2.19, 0.18, k * 0.31], [1.25, -0.18, k * 0.31], [2.19, -0.18, k * 0.31]], k > 0 ? "z" : "-z")); }))); kol.add(levha);
  /* ağırlık: uçtaki mile asılır */
  var yuk = Q.bake(E.group(Q.cable([[0, 0.02, 0], [0, -0.3, 0], [0, -0.55, 0]], 0.045, "#12110f"), Q.lathe([[0, -1.25], [0.42, -1.25], [0.46, -1.2], [0.46, -0.74], [0.42, -0.69], [0.12, -0.69], [0.1, -0.5], [0, -0.5]], Q.steel("#5a5557"), 40))); yuk.visible = false; s.add(yuk);
  var top = E.mesh(new T.IcosahedronGeometry(0.34, 4), Q.plastic("#fbbf24")); top.visible = false; s.add(top);

  /* ===== Hedef: yeşil bölge ve çizgi ===== */
  var hed = new T.Group(), dilim = null, hz = new T.Mesh(new T.BoxGeometry(L * 0.42, 0.05, 0.02), duz("#9fc5ad")); hz.position.set(L * 1.28, 0, 0.01); hed.add(hz); hed.position.set(0, MY, 0); s.add(hed);
  function bolge(d) { if (dilim) { hed.remove(dilim); dilim.geometry.dispose(); } dilim = new T.Mesh(new T.RingGeometry(L * 0.35, L * 1.5, 40, 1, -d * H.RAD, 2 * d * H.RAD), duz("#9fc5ad", { transparent: true, opacity: 0.34, side: T.DoubleSide, depthWrite: false }));  dilim.layers.set(1); hed.add(dilim); }

  /* ===== Oklar: gerilimin kola verdiği itme, uca indirgenmiş ===== */
  var OK = 0.42; /* birim / volt */
  function harf(t, c) { var a = document.createElement("canvas"), x = a.getContext("2d"), m, o; a.width = a.height = 128; x.fillStyle = c; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.fillStyle = "#12110f"; x.font = "600 " + (t.length > 2 ? 44 : t.length > 1 ? 60 : 78) + "px 'IBM Plex Sans',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, 64, 69); m = new T.CanvasTexture(a); m.encoding = T.sRGBEncoding; o = new T.Sprite(new T.SpriteMaterial({ map: m, toneMapped: false, depthTest: false })); o.scale.setScalar(0.5); o.renderOrder = 5; o.layers.set(1); return o; }
  function ok(t, c, z) { var g = new T.Group(), m = duz(c), a = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 1, 16).translate(0, 0.5, 0), m), b = new T.Mesh(new T.ConeGeometry(0.2, 0.42, 22).translate(0, 0.21, 0), m), h = harf(t, c); g.add(a, b, h); g.position.z = z; s.add(g);
    return function (x, y, aci, boy) { var u = Math.abs(boy); g.visible = u > 0.1; if (!g.visible) return; g.position.x = x; g.position.y = y; g.rotation.z = aci - PI / 2 + (boy < 0 ? PI : 0); var g0 = Math.max(0.02, u - 0.3); a.scale.y = g0; b.position.y = g0; b.scale.setScalar(Math.min(1, u / 0.5)); h.position.y = g0 + 0.72; }; }
  var okP = ok("P", "#fbbf24", 0.62), okI = ok("I", "#8fbdf0", 0.62), okD = ok("D", "#ea6565", 0.62), okG = ok("kG", "#c9a2dc", 0.62), okEl = ok("Sen", "#ffffff", 0.62), okAg = ok("g", "#d8d4d3", 0.62);

  var carp = null;
  function kur(g) { levha.visible = !!g.kol; bolge(g.el ? 8 : 3); sifirla(); }
  function sifirla() { carp = null; top.visible = yuk.visible = false; }
  function koy(m, dt) {
    var q = m.q, c = Math.cos(q), n = Math.sin(q), ux = L * c, uy = MY + L * n, p = m.pay, i, o; kol.rotation.z = q; kG.rotation.z = Models.meshAngle(q, 56, 14, DY); hed.rotation.z = (m.i ? m.hedef : m.sen.olay[0].hedef * H.RAD);
    function yer(f, oran, v) { f(ux * oran, MY + L * n * oran, q + PI / 2, v * OK); }
    if (m.k) { yer(okP, 1, p.P > 14 ? 14 : p.P < -14 ? -14 : p.P); yer(okD, 0.84, H.kis(p.D, -14, 14)); yer(okI, 0.68, p.I); yer(okG, 0.5, p.G); okEl(0, 0, 0, 0); } else { okP(0, 0, 0, 0); okD(0, 0, 0, 0); okI(0, 0, 0, 0); okG(0, 0, 0, 0); yer(okEl, 1, m.V); }
    var ag = H.tasi(m.kol) * OK; okAg(m.kol.m * K * c, MY + m.kol.m * K * n, -PI / 2, ag); /* kolun kendi ağırlığı, aynı ölçekle */
    /* sıradaki ve son olay */
    for (i = 0; i < m.sen.olay.length; i++) { o = m.sen.olay[i]; var w = m.t - o.t; if (o.yuk) { yuk.visible = w > -0.6; if (yuk.visible) { var u = Math.max(0, -w / 0.6); yuk.position.set(ux, uy + 0.1 * Math.min(1, u * 8), 0.02 + u * u * 6); yuk.rotation.x = 0; yuk.rotation.z = w > 0 && !E.calm ? Math.sin(w * 6) * 0.1 * Math.exp(-w * 1.2) : 0; } }
      if (o.itme) { top.visible = w > -0.55 && w < 1.6; if (w < 0) { carp = null; top.position.set(ux - 1.1 * w, uy + 0.55 - 9 * w, 0); } else { if (!carp) carp = [ux, uy + 0.55]; top.position.set(carp[0] + 4.5 * w, carp[1] + 6 * w - 19.6 * w * w, 0); if (top.position.y < 0.34) top.position.y = 0.34 + Math.abs(Math.sin((w - 0.6) * 5)) * 0.5 * Math.exp(-(w - 0.6) * 3); } } }
  }

  /* ===== Kamera ===== */
  var W = 1, Y = 1, akici = AKICI(boy), al = null;
  function boy() { W = innerWidth; Y = innerHeight; r.setPixelRatio(akici ? akici.oran(W, Y) : AKICI.oran(W, Y)); r.setSize(W, Y, false); kam.aspect = W / Y; if (al) kadraj(al); }
  function kadraj(a) { /* a: yazıların bıraktığı boş alan (piksel) */
    al = a; var tan = Math.tan(kam.fov * PI / 360), uz = Math.max(9.2 * Y / a.w, 7.9 * Y / a.h) / 2 / tan, b = V(0.75, 3.7, 0), d = V(0.3, 0.16, 1).normalize(); kam.position.copy(b).addScaledVector(d, uz); kam.lookAt(b); kam.setViewOffset(W, Y, W / 2 - a.x - a.w / 2, Y / 2 - a.y - a.h / 2, W, Y);
  }
  boy();
  return { boy: boy, gec: akici.gec, kur: kur, sifirla: sifirla, koy: koy, kadraj: kadraj, ciz: function () { r.render(s, kam); } };
};
