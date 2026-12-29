/* Atölye duvarı: delikli sezon panosu, ray üstünde araba, tezgâhtaki bloklar ve takımın durumunu gösteren eşyalar.
   Yerleşim ekranda piksel dikdörtgenleriyle verilir, burada duvar düzlemine (z=0) taşınır. */
window.SAHNE = (function () {
  "use strict";
  var T = THREE, E = EP, Q = Parts, M = Math, PI = M.PI, CZ = CIZIM, H = HESAP, cv = document.getElementById("sahne"), r;
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { return null; }
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.43; r.shadowMap.enabled = !window.HAFIF; r.shadowMap.type = T.PCFSoftShadowMap; r.setClearColor(0, 0);
  var s = new T.Scene(), FOV = 22, VH = 10, UZ = VH / 2 / M.tan(FOV * PI / 360), kam = new T.PerspectiveCamera(FOV, 1, 1, 80), W = 1, HH = 1, wpp = 1; s.environment = ISIK(r); kam.layers.enable(1);
  kam.position.set(0, 3.1, UZ); kam.lookAt(0, 0, 0);
  var gun = new T.DirectionalLight(0xffffff, 1.3), gk = gun.shadow.camera; gun.position.set(-3.4, 4.4, 15); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); gun.shadow.radius = 4; gun.shadow.normalBias = 0.02; gk.near = 2; gk.far = 34; s.add(gun, gun.target);
  var duvar = new T.Mesh(new T.PlaneGeometry(60, 40), new T.ShadowMaterial({ opacity: 0.3 })); duvar.position.z = -0.16; duvar.receiveShadow = true; s.add(duvar);
  var sade = E.calm, kirli = 4, G = null, d = null;

  function put(o, x, y, z, a, b, c) { o.position.set(x, y, z); if (arguments.length > 4) o.rotation.set(a || 0, b || 0, c || 0); return o; }
  function boya(c, p, m) { return new T.MeshStandardMaterial({ color: E.col(c), roughness: p == null ? 0.5 : p, metalness: m || 0 }); }
  function alu(c) { return boya(c || "#c4c2c4", 0.36, 0.65); }
  function yuz(c, w, h, p) { var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = r.capabilities.getMaxAnisotropy(); t.generateMipmaps = false; t.minFilter = T.LinearFilter; var o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: p == null ? 0.5 : p, polygonOffset: true, polygonOffsetFactor: -2 })); o.receiveShadow = true; return o; }
  function golge(o) { o.traverse(function (n) { if (n.isMesh) n.castShadow = n.receiveShadow = !n.material.transparent; }); return o; }
  function sil(o) { if (!o) return; s.remove(o); o.traverse(function (n) { if (n.geometry && !n.geometry.ortak) n.geometry.dispose(); if (n.material && !n.material.ortak) [].concat(n.material).forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); }); }); }
  function plaka(w, h, t, m, q) { return Q.plate(Q.rr(w, h, q), t, m, M.min(t * 0.22, 0.02)); }

  var ray = new T.Raycaster(), duz = new T.Plane(new T.Vector3(0, 0, 1), 0), v = new T.Vector3();
  function dunya(px, py, z) { ray.setFromCamera({ x: px / W * 2 - 1, y: 1 - py / HH * 2 }, kam); duz.constant = -(z || 0); ray.ray.intersectPlane(duz, v); return [v.x, v.y]; }
  function ekran(x, y, z) { v.set(x, y, z || 0).project(kam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * HH]; }

  /* ===== Robot (lib/robot.js). Blok işlendikçe parçaları takılır. ===== */
  var robot = ROBOT.robot(), RP = robot.userData.parts, SIRA = ["elec", "hopper", "shooter", "climb", "intake", "bumper"], rk = SIRA.map(function () { return 1; }), rh = rk.slice(), rsl = RP.shooter.userData.rsl, rGrup = E.group(robot); s.add(rGrup);
  robot.rotation.y = -0.62;

  /* ===== Koruyucu gözlük: bir kez kurulur, ondört kez asılır ===== */
  var gozluk = (function () {
    var g = new T.Group(), cer = boya("#23201f", 0.45), cam = new T.MeshStandardMaterial({ color: E.col("#bcd6e6"), roughness: 0.06, metalness: 0.25 }), sap = boya("#a92e26", 0.5);
    [-1, 1].forEach(function (k) { var c = Q.rr(0.4, 0.29, 0.11), ic = new T.Path(), p = Q.rr(0.31, 0.2, 0.08).getPoints(8); p.forEach(function (q, i) { i ? ic.lineTo(q.x, q.y) : ic.moveTo(q.x, q.y); }); ic.closePath(); c.holes.push(ic); g.add(put(Q.plate(c, 0.08, cer), k * 0.225, 0, 0, 0, k * 0.16), put(Q.plate(Q.rr(0.32, 0.21, 0.08), 0.02, cam), k * 0.225, 0, 0.005, 0, k * 0.16), put(Q.box(0.03, 0.06, 0.34, sap), k * 0.43, 0.02, -0.15, 0, k * 0.05)); });
    g.add(put(Q.box(0.1, 0.05, 0.05, cer), 0, 0.03, 0.02)); g = golge(Q.bake(g)); g.children.forEach(function (m) { m.geometry.ortak = m.material.ortak = 1; }); return g;
  })();

  /* ===== Pano ===== */
  var pano = null, P = {}, esya = {}, ogeler = {}, tel = null, atolye = null, gozler = [], levhalar = [], raflar = null, araba = null, arabaX = 0, arabaH = 0;
  function jetonGeo() { return Q.lathe([[0, -0.5], [0.94, -0.5], [1, -0.38], [1, 0.38], [0.94, 0.5], [0.78, 0.5], [0.76, 0.42], [0, 0.42]], boya("#fff"), 28).geometry; }
  function satirSay(G) { var k = 0, u = 0; for (var w = 1; w <= G.n; w++) k = M.max(k, H.dizi(G.kap, w) || 0); G.is.forEach(function (o) { u += o.uye || 0; }); return G.kap ? k + u + (k + u < 6 ? 1 : 0) : 0; }

  function panoKur(K) {
    sil(pano); pano = new T.Group(); s.add(pano); var n = G.n, R = satirSay(G), pw = K[2], ph = K[3], cs, V, i, w, kx = 26 / 60;
    /* sütun genişliği (px); satır yüksekliği kalan alandan çıkar */
    cs = M.min((pw - 8) / (n + 0.4), 168); var rayP = M.max(34, M.min(52, cs * 0.5)), kartP = G.kart ? M.max(50, M.min(96, cs * 0.95)) : 0, zarfP = G.para ? M.max(48, M.min(R ? 76 : 92, cs * 0.8)) : 0, tupP = G.para ? M.max(56, M.min(R ? 104 : 230, (ph - rayP - zarfP) * (R ? 0.2 : 0.55))) : 0, etP = G.para ? 34 : 0, zk = G.n <= 6 && !R ? 1.75 : 1.4;
    var kalan = ph - rayP - kartP - zarfP * zk - tupP - etP - 10; V = R ? M.max(17, M.min(cs * 1.35, 92, kalan / R)) : 0;
    var top = R * V + rayP + kartP + zarfP * zk + tupP + etP, u = wpp, mx = K[0] + pw / 2, my = K[1] + ph / 2 - top / 2, c0 = dunya(mx - n * cs / 2, my + kartP + R * V, 0);
    P = { zk: zk, cs: cs * u, V: V * u, R: R, x0: c0[0], y0: c0[1], n: n, ray: rayP * u, kart: kartP * u, zarf: zarfP * u, tup: tupP * u, csp: cs, Vp: V, zarfp: zarfP, kartp: kartP, zz: M.min(0.2, cs * u * 0.22) };
    pano.position.set(P.x0, P.y0, 0); var gen = n * P.cs, yuk = R * P.V, on = 0.02, cer = 0.1;
    /* levha ve delikler */
    if (R) {
      pano.add(put(plaka(gen + 0.16, yuk + 0.1, 0.1, boya(KOYU ? "#8f8784" : "#e9e6e3", 0.6), 0.04), gen / 2, yuk / 2, -0.05));
      var dn = M.max(2, M.round(P.cs / 0.27)), dm = 1, adet = n * dn * R * dm, del = new T.InstancedMesh(new T.CircleGeometry(M.min(0.045, P.cs / dn * 0.17, P.V * 0.12), 14), new T.MeshBasicMaterial({ color: E.col(KOYU ? "#3d3735" : "#8f8885") }), adet), mt = new T.Matrix4(), j, k = 0;
      for (i = 0; i < n * dn; i++) for (j = 0; j < R * dm; j++) del.setMatrixAt(k++, mt.makeTranslation((i + 0.5) * P.cs / dn, (j + 0.5) * P.V / dm, 0.004)); pano.add(del);
      for (w = 1; w < n; w++) pano.add(put(new T.Mesh(new T.PlaneGeometry(0.012, yuk), new T.MeshBasicMaterial({ color: E.col(KOYU ? "#45403d" : "#b9b2af") })), w * P.cs, yuk / 2, 0.003));
      for (w = 1; w < R; w++) pano.add(put(new T.Mesh(new T.PlaneGeometry(gen, 0.01), new T.MeshBasicMaterial({ color: E.col(KOYU ? "#5b5552" : "#c9c3bf") })), gen / 2, w * P.V, 0.003));
      [[-cer * 0.9, 1], [gen + cer * 0.9, 1]].forEach(function (q) { pano.add(put(Q.tube(0.13, yuk + 0.36, 0.17, { p: 0.2, m: alu() }), q[0], -0.12, 0)); }); pano.add(put(Q.tube(gen + 0.42, 0.13, 0.17, { p: 0.2, m: alu() }), gen / 2, yuk + 0.05, 0));
      Q.corners(1, 1, 0).forEach(function (q) { pano.add(put(Q.bolts("cap", 0.032, [[0, 0, 0]], "z"), q[0] > 0 ? gen + 0.09 : -0.09, q[2] > 0 ? yuk + 0.12 : 0.06, 0.09)); });
    }
    /* ray, hafta etiketleri */
    var ry = -P.ray; pano.add(put(Q.box(gen + 0.42, P.ray * 0.94, 0.14, boya("#23201f", 0.55)), gen / 2, ry + P.ray * 0.03, 0)); pano.add(put(Q.rod(0.035, gen + 0.3, alu("#e2e0e1"), "x", 16), gen / 2, -0.055, 0.15));
    var c = CZ.tuval(n * cs, rayP - 9, d.px), x = c[1], et; x.fillStyle = "#23201f"; x.fillRect(0, 0, n * cs, rayP); x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "600 " + M.min(18, cs * (G.etiket ? 0.27 : 0.42)) + "px " + CZ.F;
    for (w = 1; w <= n; w++) { et = G.etiket ? G.etiket[w - 1] : cs > 74 ? w + ". hafta" : String(w); if (G.etiket && cs < 40) { x.font = "600 10.5px " + CZ.F; var e2 = et.split(" "); x.fillText(e2[0], (w - 0.5) * cs, rayP * 0.36); x.fillText(e2[1], (w - 0.5) * cs, rayP * 0.68); } else x.fillText(et, (w - 0.5) * cs, rayP * 0.56); }
    pano.add(put(yuz(c[0], gen, P.ray - 9 * u, 0.6), gen / 2, ry + (P.ray - 9 * u) / 2, 0.075));
    /* haftalık sınır çubukları */
    P.sinir = []; if (R) for (w = 1; w <= n; w++) { var b = E.group(plaka(P.cs * 0.98, M.max(0.05, 4.5 * u), 0.05, boya("#f0a900", 0.4, 0.1), 0.02)); b.position.set((w - 0.5) * P.cs, 0, 0.27); pano.add(b); P.sinir.push({ o: b, y: 0, h: 0 }); }
    /* kancalar: yetişkin kartı ve zarf şeridi */
    P.kanca = {}; function kancalar(ad, y) { var bar = Q.box(gen + 0.1, 0.05, 0.05, alu()); pano.add(put(bar, gen / 2, y, 0)); P.kanca[ad] = []; for (var w = 1; w <= n; w++) { var m = boya("#c4c2c4", 0.35, 0.6), h = new T.Mesh(new T.TorusGeometry(0.05, 0.016, 8, 18), m); golge(h); pano.add(put(h, (w - 0.5) * P.cs, y - 0.02, 0.08)); P.kanca[ad].push(m); } }
    if (G.kart) kancalar("kart", yuk + 0.18 + P.kart * 0.9); if (G.para) kancalar("zarf", ry - 0.08);
    /* kasa tüpleri */
    if (G.para) {
      P.tupY = ry - P.zarf * P.zk - P.tup; P.enCok = M.max(8, M.ceil(0.62 * ((G.kasa || 0) + G.is.reduce(function (a, o) { return a + M.max(0, o.para || 0) + (o.gelir ? o.gelir[0] : 0); }, 0)))); P.jr = M.min(P.cs * 0.34, 0.34);
      var cam = new T.MeshStandardMaterial({ color: E.col("#dfeaf0"), transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false }), tb = boya("#23201f", 0.5); P.taban = [];
      pano.add(put(Q.box(gen + 0.2, 0.07, 0.62, tb), gen / 2, P.tupY - 0.05, 0.22));
      for (w = 1; w <= n; w++) { var tp = new T.Mesh(new T.CylinderGeometry(P.jr * 1.14, P.jr * 1.14, P.tup * 0.96, 32, 1, true), cam); tp.layers.set(1); pano.add(put(tp, (w - 0.5) * P.cs, P.tupY + P.tup * 0.49, 0.22)); var hm = boya("#c4c2c4", 0.35, 0.6), hl = new T.Mesh(new T.TorusGeometry(P.jr * 1.14, 0.022, 8, 36), hm); pano.add(put(hl, (w - 0.5) * P.cs, P.tupY + P.tup * 0.97, 0.22, PI / 2)); hl = new T.Mesh(new T.TorusGeometry(P.jr * 1.16, 0.03, 8, 36), hm); pano.add(put(hl, (w - 0.5) * P.cs, P.tupY + 0.04, 0.22, PI / 2)); P.taban.push(hm); }
      P.jeton = new T.InstancedMesh(jetonGeo(), boya("#e8ad2c", 0.32, 0.7), n * 24); P.jeton.castShadow = true; P.jeton.count = 0; pano.add(P.jeton); P.jh = P.tup * 0.92 / P.enCok; P.jet = []; for (w = 0; w < n; w++) P.jet.push(0); P.jetH = P.jet.slice();
      if (G.yedek) { var yb = new T.Mesh(new T.BoxGeometry(gen, 0.03, 0.03), boya("#ea6565", 0.4)); pano.add(put(yb, gen / 2, P.tupY + G.yedek * P.jh, 0.22 + P.jr * 1.2)); }
      P.para = put(yuz(CZ.tuval(n * cs, 22, d.px)[0], gen, 22 * u, 0.6), gen / 2, P.tupY - 0.05 - 21 * u, 0.3); P.para.material.transparent = true; P.para.material.color.set(0); P.para.material.emissive.set(0xffffff); P.para.material.toneMapped = false; P.para.receiveShadow = false; pano.add(P.para);
    }
    golge(pano); P.sinir.forEach(function (c) { c.o.children[0].castShadow = false; }); if (G.para) P.para.castShadow = false; pano.traverse(function (o) { if (o.isMesh && o.material.isMeshBasicMaterial) o.castShadow = false; });
    /* araba: bugün çizgisi */
    araba = new T.Group(); var ak = M.min(P.cs * 0.42, 0.42), ah = P.ray * 0.8; araba.add(put(E.rbox(ak, ah, 0.12, 0.05, boya("#c23a31", 0.38, 0.1)), 0, -P.ray * 0.88, 0.16), put(Q.rod(ak * 0.24, 0.1, alu("#e2e0e1"), "z", 28), 0, -P.ray * 0.48, 0.33), Q.bolts("cap", 0.022, [[-ak * 0.36, -P.ray * 0.2, 0.28], [ak * 0.36, -P.ray * 0.2, 0.28], [-ak * 0.36, -P.ray * 0.76, 0.28], [ak * 0.36, -P.ray * 0.76, 0.28]], "z"));
    if (R) araba.add(put(Q.box(0.035, yuk + 0.02, 0.035, boya("#c23a31", 0.4)), 0, 0, 0.36)); golge(araba); if (R) araba.children[araba.children.length - 1].castShadow = false; pano.add(araba);
    /* bayrak: seçili işin son haftası; iğne: sorunun yeri */
    P.bayrak = golge(E.group(put(Q.rod(0.018, 0.5, alu(), "y", 10), 0, 0.2, 0), put(plaka(0.26, 0.17, 0.03, boya("#c23a31", 0.45), 0.02), -0.13, 0.36, 0))); P.bayrak.position.z = 0.4; P.bayrak.visible = false; pano.add(P.bayrak);
    P.golge = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: E.col("#5190d6"), transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false })); P.golge.visible = false; P.golge.layers.set(1); pano.add(P.golge);
  }
  var igne = golge(E.group(put(new T.Mesh(new T.SphereGeometry(0.085, 24, 16), boya("#d8382e", 0.25)), 0, 0, 0.16), put(Q.rod(0.014, 0.2, alu("#e4e0de"), "z", 8), 0, 0, 0.06))); igne.visible = false; s.add(igne);
  var cerceve = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: E.col("#5190d6"), toneMapped: false })); cerceve.visible = false; s.add(cerceve); /* seçili işin mavi kenarı */

  /* ===== İş nesneleri ===== */
  function sonYazi(o) { return o.son && o.son < G.n ? "en geç " + (G.etiket ? G.etiket[o.son - 1] : o.son + ". hafta") : ""; }
  function ogeKur(o) {
    var g = new T.Group(), w, h, z = P.zz, f;
    if (o.tur === "zarf") { w = M.min(P.cs * 0.92, P.zarf * 1.45); h = P.zarf; g.add(plaka(w, h, 0.03, boya("#f2eadb", 0.75), 0.02)); f = yuz(CZ.zarf(o, w / wpp, h / wpp, d.px, sonYazi(o), H.para), w - 0.015, h - 0.015, 0.75); f.position.z = 0.017; g.add(f); }
    else if (o.tur === "kart") { h = P.kart * 0.8; w = M.min(P.cs * 0.46, h * 0.8); g.add(plaka(w, h, 0.03, boya("#fbfaf9", 0.3), 0.05)); f = yuz(CZ.kart(o, w / wpp, h / wpp, d.px), w - 0.03, h - 0.03, 0.3); f.position.z = 0.017; g.add(f, put(Q.box(w * 0.24, 0.07, 0.03, alu()), 0, h / 2 - 0.02, 0.01)); }
    else {
      w = o.w * P.cs - 0.035; h = o.h * P.V - 0.035; g.add(put(plaka(w, h, z, boya(CZ.RENK[o.renk][0], 0.46, 0.08), M.min(0.06, h * 0.18)), 0, 0, z / 2));
      f = yuz(CZ.blok(o, (w - 0.06) / wpp, (h - 0.06) / wpp, d.px, sonYazi(o)), w - 0.06, h - 0.06, 0.46); f.position.z = z + 0.002; f.material.metalness = 0.08; g.add(f);
      if (P.csp > 48 && P.Vp > 28) { var q = 0.05, a = w / 2 - q, b = h / 2 - q; g.add(Q.bolts("btn", 0.02, [[a, b, z], [-a, b, z], [a, -b, z], [-a, -b, z]], "z")); }
    }
    golge(g); f.castShadow = false; s.add(g); var e = { o: o, g: g, w: w, h: h, p: [0, 0, 0, 1], he: [0, 0, 0, 1], sars: 0, yeni: true }; ogeler[o.id] = e; return e;
  }

  /* Tepsi: bloklar aluminyum raflara dizilir; her işin yeri sabittir */
  function tepsiDiz(K, l) {
    var u = wpp, bo = 9 * u, ts, sat, en = K[2] * u, boy = K[3] * u, i;
    function dene(ts) { var r = [[]], x = 0; l.forEach(function (e) { var w = e.w * ts; if (x + w > en && x) { r.push([]); x = 0; } r[r.length - 1].push(e); x += w + bo; }); var t = r.reduce(function (a, q) { return a + M.max.apply(null, q.map(function (e) { return e.h * ts; }).concat(0)) + 13 * u; }, 0); return t <= boy && l.every(function (e) { return e.w * ts <= en; }) ? r : null; }
    l = l.slice().sort(function (a, b) { return b.h - a.h || b.w - a.w; }); for (ts = 1; ts > 0.3; ts -= 0.02) if ((sat = dene(ts))) break; if (!sat) { ts = 0.3; sat = [l]; }
    sil(raflar); raflar = new T.Group(); s.add(raflar); var alt = dunya(K[0], K[1] + K[3], 0), y = alt[1];
    for (i = sat.length - 1; i >= 0; i--) { var q = sat[i], top = q.reduce(function (a, e) { return a + e.w * ts + bo; }, -bo), x = alt[0] + (d.ortala ? (en - top) / 2 : 0), yk = 0, rf = E.group(put(Q.box(en + 0.1, 0.055, 0.3, alu("#d4d1d1")), alt[0] + en / 2, y, 0.1), put(Q.box(en + 0.1, 0.1, 0.03, alu("#d4d1d1")), alt[0] + en / 2, y, 0.26)); raflar.add(golge(rf));
      q.forEach(function (e) { e.tepsi = [x + e.w * ts / 2, y + 0.06 + e.h * ts / 2, 0.08, ts]; x += e.w * ts + bo; yk = M.max(yk, e.h * ts); }); y += yk + 13 * u; }
  }

  /* ===== Atölye: levhalar, gözlükler, kanıt teli, robot ===== */
  function atolyeKur(K) {
    sil(atolye); atolye = new T.Group(); s.add(atolye); var x = K[0], y = K[1], w = K[2], h = K[3], yan = w > h * 1.25, sp = G.sponsor || [], i, u = wpp, sag; levhalar = []; gozler = []; tel = null; esya = {};
    var kR = yan ? [x, y, w * 0.46, h] : [x, y + h * 0.5, w, h * 0.5], q = yan ? [x + w * 0.5, y, w * 0.5, h] : [x, y, w, h * 0.5 - 6], var3 = (G.kap ? 1 : 0) + (sp.length ? 1 : 0) + (G.tel ? 1 : 0), yy = q[1], pay;
    if (!var3) kR = yan ? [x, y, w, h] : [x, y, w, h * 0.72];
    function dilim(k) { var a = q[3] * k; var o = [q[0], yy, q[2], a]; yy += a; return o; }
    var spk = yan ? 0.8 : 0.62, ag = (G.kap ? 1.1 : 0) + (sp.length ? spk : 0) + (G.tel ? 1.05 : 0); if (!yan && ag < 1.3) ag = 1.3;
    if (sp.length) { var L = dilim(spk / ag), lw = M.min(L[2] / sp.length - 8, 190), lh = M.min(L[3] - 10, lw * 0.5); sp.forEach(function (a, i) {
      var c = dunya(q[0] + q[2] / 2 + (i - (sp.length - 1) / 2) * (lw + 8), L[1] + L[3] / 2, 0), W2 = lw * u, H2 = lh * u, g = new T.Group(), f = yuz(CZ.levha(a.ad, lw, lh, d.px), W2 - 0.03, H2 - 0.03, 0.42); f.material.metalness = 0.35; f.position.set(W2 / 2, -H2 / 2, 0.032);
      var vz = Q.corners(W2 / 2 - 0.06, H2 / 2 - 0.06, 0).map(function (p) { return [p[0] + W2 / 2, p[2] - H2 / 2, 0.03]; }); g.add(put(plaka(W2, H2, 0.05, alu("#d9d5d2"), 0.04), W2 / 2, -H2 / 2, 0), f); var vd = vz.map(function (p) { var b = Q.bolts("btn", 0.028, [p], "z"); g.add(b); return b; }); golge(g); put(g, c[0] - W2 / 2, c[1] + H2 / 2, 0.02); atolye.add(g); levhalar.push({ g: g, v: vd, a: 0, h: 0, y: g.position.y, d: 0, dh: 0 }); }); }
    if (G.kap) { var R = dilim(1.1 / ag), dk = yan ? 0.62 : 0.72, sut = yan ? 7 : 5, sr = M.ceil(14 / sut), sw = M.min(R[2] / sut, (R[3] - 6) / sr / dk), gs = sw * u * 0.98, iks = R[0] + R[2] / 2 - sw * sut / 2, no = 0; for (sag = 0; sag < sr; sag++) { var by = R[1] + R[3] / 2 + (sag - sr / 2) * sw * dk + sw * 0.1, bc = dunya(R[0] + R[2] / 2, by, 0); atolye.add(golge(put(Q.box(sw * sut * u + 0.08, 0.06, 0.05, boya("#d9b48a", 0.7)), bc[0], bc[1] - 0.02, -0.03)));
      for (i = 0; i < sut && no < 14; i++, no++) { var p = dunya(iks + sw * (i + 0.5), by, 0), kn = golge(put(Q.rod(0.017, 0.2, alu("#e2e0e1"), "z", 10), p[0], p[1], 0.06)), gz = gozluk.clone(); gz.scale.setScalar(gs); gz.position.set(p[0], p[1] - gs * 0.12, 0.12 + gs * 0.12); atolye.add(kn, gz); gozler.push({ g: gz, y: p[1] - gs * 0.12, s: gs, v: 1, h: 1 }); } } }
    if (G.tel) { var K3 = dilim(1.05 / ag), n = G.tel.length, kw = M.min(K3[2] / n - 8, 116, (K3[3] - 14) * 0.76), kh = M.min(kw * 1.3, K3[3] - 14), a = dunya(K3[0], K3[1] + 8, 0), b2 = dunya(K3[0] + K3[2], K3[1] + 8, 0); atolye.add(golge(Q.cable([[a[0], a[1], 0.04], [(a[0] + b2[0]) / 2, a[1] - 0.05, 0.06], [b2[0], b2[1], 0.04]], 0.012, "#e6e2e2", 30)), golge(Q.bolts("hex", 0.035, [[a[0], a[1], 0], [b2[0], b2[1], 0]], "z")));
      tel = G.tel.map(function (id, i) { var o = G.is.filter(function (z) { return z.id === id; })[0], c = dunya(K3[0] + K3[2] * (i + 0.5) / n, K3[1] + 10, 0), W3 = kw * u, H3 = kh * u, g = new T.Group(), f = yuz(CZ.kagit(o, kw, kh, d.px), W3, H3, 0.8), kl = put(Q.box(0.06, 0.13, 0.07, boya("#d9b48a", 0.7)), c[0], c[1] - 0.08, 0.07); f.position.y = -H3 / 2; f.material.side = T.DoubleSide; f.castShadow = true; g.add(f); g.position.set(c[0], c[1] - 0.03, 0.05); atolye.add(golge(kl), g); return { id: id, g: g, v: 0, h: 0 }; }); }
    /* robot tezgâhı */
    var tab = dunya(kR[0], kR[1] + kR[3] - (yan ? 12 : 40), 0), tw = kR[2] * u, rs = M.min(tw / 5.3, (kR[3] - 22) * u / 2.75), cx = tab[0] + tw / 2; atolye.add(golge(E.group(put(E.rbox(tw, 0.1, 1.5, 0.05, boya("#d9b48a", 0.62)), cx, tab[1] - 0.1, 0.6), put(Q.box(tw - 0.1, 0.1, 0.06, alu()), cx, tab[1] - 0.2, 1.2))));
    rGrup.position.set(cx - 0.28 * rs, tab[1], 0.62); rGrup.scale.setScalar(rs);
  }

  /* ===== Dışarıya açılan işlevler ===== */
  function boyut() { W = document.documentElement.clientWidth; HH = innerHeight; r.setPixelRatio(AKICI.oran(innerWidth, innerHeight)); r.setSize(W, HH, false); kam.aspect = W / HH; kam.updateProjectionMatrix(); kam.updateMatrixWorld(); wpp = VH / HH; var y = VH / 2 * kam.aspect + 1.5; gk.left = -y; gk.right = y; gk.top = 7.5; gk.bottom = -7.5; gk.updateProjectionMatrix(); gun.shadow.needsUpdate = true; }
  function kur(gorev, yer) { /* yer: {pano, tepsi, atolye: [x,y,w,h], ortala} */
    G = gorev; boyut(); d = { px: M.min(2.5, M.max(1.5, devicePixelRatio || 1)), ortala: yer.ortala }; for (var i in ogeler) sil(ogeler[i].g); ogeler = {}; panoKur(yer.pano); G.is.forEach(function (o) { ogeKur(o); if (o.gelir) ogeKur({ id: "~" + o.id, ad: o.gelir[2] || o.ad, tur: "zarf", para: o.gelir[0], sabit: 1 }); }); d.tepsi = yer.tepsi; d.anah = null; atolyeKur(yer.atolye); kirli = 4;
  }
  function yZarf(sira) { return P.y0 - P.ray - 0.12 - P.zarf / 2 - sira * P.zarf * 0.36; }
  function hedefYer(o, w, y, sira) { /* hafta ve satırdan duvar konumu */
    if (o.tur === "zarf") return [P.x0 + (w - 0.5) * P.cs, yZarf(sira || 0), 0.1 + (sira || 0) * 0.06, 1];
    if (o.tur === "kart") return [P.x0 + (w - 0.5) * P.cs + ((sira || 0) % 2 ? 1 : -1) * P.cs * 0.235, P.y0 + P.R * P.V + 0.16 + P.kart * 0.45, 0.1 + (sira > 1 ? 0.06 : 0), 1];
    return [P.x0 + (w - 1 + o.w / 2) * P.cs, P.y0 + (y + o.h / 2) * P.V, 0.012, 1];
  }
  /* durum: {plan, y, isler, tut, sim, k} */
  var sonD = null;
  function guncelle(D) {
    sonD = D; var sayZ = {}, sayK = {}, var_ = {}, anah; D.isler.forEach(function (o) { var_[o.id] = o; }); anah = G.is.filter(function (o) { return !var_[o.id]; }).map(function (o) { return o.id; }).join();
    if (d.anah !== anah) { d.anah = anah; tepsiDiz(d.tepsi, G.is.filter(function (o) { return !o.sabit && !o.belki && var_[o.id]; }).map(function (o) { return ogeler[o.id]; })); }
    G.is.forEach(function (o0) { var e = ogeler[o0.id], o = var_[o0.id], b; if (!o) { e.g.visible = false; e.yeni = true; return; } b = H.bas(o, D.plan); e.g.visible = !(o.gizli && D.k < b); if (o0.id === D.tut) return;
      var sira = 0; if (b && o.tur) { var t = o.tur === "zarf" ? sayZ : sayK; sira = t[b] = t[b] == null ? 0 : t[b] + 1; }
      e.he = b ? hedefYer(o, b, D.y[o.id] || 0, sira) : e.tepsi; if (e.yeni) { e.p = e.he.slice(); e.yeni = false; if (!b && !sade) e.p[1] += 0.35; } });
    G.is.forEach(function (o) { if (!o.gelir) return; var e = ogeler["~" + o.id], b = H.bas(o, D.plan) ? H.son(o, D.plan) + o.gelir[1] : 0; e.g.visible = b > 0 && b <= G.n; if (!e.g.visible) { e.yeni = true; return; } e.he = hedefYer(e.o, b, 0, sayZ[b] = sayZ[b] == null ? 0 : sayZ[b] + 1); if (e.yeni) { e.p = e.he.slice(); e.yeni = false; } });
    var k = D.k, hf = D.sim.hafta, son = hf[k]; arabaH = k; if (P.sinir.length) P.sinir.forEach(function (c, i) { var kp = i + 1 <= k ? hf[i + 1].kap : i === k && k < G.n ? hf[k + 1].kap : D.bek[i + 1]; c.h = kp * P.V; });
    if (gozler.length) { var ku = k < G.n ? (k ? hf[k + 1].kap : hf[1].kap) : son.kap; gozler.forEach(function (g, i) { g.h = i < ku * 2 ? 1 : 0; }); }
    levhalar.forEach(function (l, i) { var g = son.guven[i]; l.h = g >= 3 ? 0 : g === 2 ? -0.16 : g === 1 ? -0.95 : -1.45; l.k = g; }); if (tel) tel.forEach(function (t) { t.h = son.kanit.indexOf(t.id) >= 0 ? 1 : 0; });
    var top = 0; D.isler.forEach(function (o) { if (o.robot) top += o.w * o.h; }); var ro = top ? son.robot / top : 1; rh = SIRA.map(function (n, i) { return ro >= (i + 1) / SIRA.length - 0.01 || !top ? 1 : 0; });
    if (G.para) { for (var w = 1; w <= G.n; w++) { P.jetH[w - 1] = w <= k ? M.min(P.enCok, M.max(0, hf[w].kasa)) : 0; P.taban[w - 1].color.copy(E.col(w <= k && hf[w].kasa < 0 ? "#e0392e" : "#c4c2c4")); } paraYaz(k, hf); }
    kirli = 3;
  }
  function paraYaz(k, hf) { var cs = P.csp, c = CZ.tuval(G.n * cs, 22, d.px), x = c[1]; x.textAlign = "center"; for (var w = 0; w <= G.n; w++) { if (w > k || !w) continue; var a = hf[w].kasa, t = cs < 54 ? (a < 0 ? "−" : "") + M.abs(a) : H.para(a); x.fillStyle = a < 0 ? "#ff8f86" : "#fff"; x.font = "600 " + M.min(17, cs < 54 ? 14 : cs * 0.21) + "px " + CZ.F; x.fillText(t, (w - 0.5) * cs, 16); } var m = P.para.material; m.map.dispose(); m.map = new T.CanvasTexture(c[0]); m.map.encoding = T.sRGBEncoding; m.map.minFilter = T.LinearFilter; m.emissiveMap = m.map; m.needsUpdate = true; }

  function vur(px, py, pay) { /* en yakın nesne; önde olan kazanır */
    var enY = null, enU = 1e9, id, e, a, b, c; for (id in ogeler) { e = ogeler[id]; if (!e.g.visible || e.o.sabit || e.o.belki) continue; a = ekran(e.p[0] - e.w * e.p[3] / 2, e.p[1] + e.h * e.p[3] / 2, e.p[2]); b = ekran(e.p[0] + e.w * e.p[3] / 2, e.p[1] - e.h * e.p[3] / 2, e.p[2]); c = M.hypot(M.max(a[0] - px, 0, px - b[0]), M.max(a[1] - py, 0, py - b[1])); c -= e.p[2] * 0.5; if (c < enU) { enU = c; enY = id; } }
    var ax = ekran(P.x0 + arabaX * P.cs, P.y0 - P.ray * 0.5, 0.2), ad = M.hypot(M.max(0, M.abs(px - ax[0]) - 14), M.max(0, M.abs(py - ax[1]) - 14)); if (ad < 14 && ad <= M.max(0, enU) + 0.1) return "araba"; return enU <= (pay || 8) ? enY : null;
  }
  function sabitVur(px, py) { for (var id in ogeler) { var e = ogeler[id]; if (!e.g.visible || !(e.o.sabit || e.o.belki)) continue; var a = ekran(e.p[0] - e.w / 2, e.p[1] + e.h / 2, 0.1), b = ekran(e.p[0] + e.w / 2, e.p[1] - e.h / 2, 0.1); if (px > a[0] && px < b[0] && py > a[1] && py < b[1]) return id; } return null; }
  function tasi(id, px, py) { var e = ogeler[id], p = dunya(px, py, 0.5); e.he = [p[0], p[1], 0.5, 1]; e.p[0] = p[0]; e.p[1] = p[1]; kirli = 3; }
  function hafta(px, py, o) { /* sürüklenen işin sol kenarına en yakın hafta; panodan uzaksa 0 */
    var p = dunya(px, py, 0.5), e = ogeler[o.id], w = M.round((p[0] - e.w / 2 - P.x0) / P.cs) + 1, alt = P.y0 - P.ray - (G.para ? P.zarf * P.zk + P.tup : 0) - 0.3, ust = P.y0 + P.R * P.V + P.kart + 0.9; if (o.tur) w = M.floor((p[0] - P.x0) / P.cs) + 1; if (p[1] < alt || p[1] > ust || p[0] < P.x0 - P.cs * 0.8 || p[0] > P.x0 + (P.n + 0.8) * P.cs) return 0; return M.max(1, M.min(P.n - (o.w || 1) + 1, w));
  }
  function hayalet(o, w, y, sira) { if (!o || !w) { if (P.golge && P.golge.visible) { P.golge.visible = false; kirli = 2; } return; } var e = ogeler[o.id], h = hedefYer(o, w, y || 0, sira || 0); P.golge.visible = true; P.golge.position.set(h[0] - P.x0, h[1] - P.y0, 0.03); P.golge.scale.set(e.w, e.h, 1); kirli = 2; }
  function sec(o) { /* seçili işin uygun haftaları ve son tarihi panoda görünür */
    ["kart", "zarf"].forEach(function (n) { (P.kanca[n] || []).forEach(function (m, i) { var a = o && o.tur === n && (!o.uygun || o.uygun.indexOf(i + 1) >= 0) && (!o.son || i + 1 <= o.son); m.color.copy(E.col(a ? "#fbbf24" : "#c4c2c4")); m.emissive.copy(E.col("#fbbf24")); m.emissiveIntensity = a ? 0.7 : 0; }); });
    P.bayrak.visible = !!(o && o.son && !o.sabit); if (P.bayrak.visible) P.bayrak.position.set(o.son * P.cs - 0.02, o.tur ? -P.ray - 0.1 : 0, 0.4); secili = o ? o.id : null; kirli = 3;
  }
  var secili = null, igneE = null;
  function sorun(id, sars) { igneE = id && ogeler[id] ? ogeler[id] : null; if (igneE && sars) igneE.sars = 1; kirli = 3; }
  function kutusu(id) { var e = ogeler[id], a = ekran(e.p[0] - e.w * e.p[3] / 2, e.p[1] + e.h * e.p[3] / 2, e.p[2]), b = ekran(e.p[0] + e.w * e.p[3] / 2, e.p[1] - e.h * e.p[3] / 2, e.p[2]); return [a[0], a[1], b[0] - a[0], b[1] - a[1]]; }
  function yerPx(o, w, y, sira) { var h = hedefYer(o, w, y || 0, sira); return ekran(h[0], h[1], 0.5); }
  function arabaPx(k) { return ekran(P.x0 + k * P.cs, P.y0 - P.ray * 0.5, 0.2); } function arabaHafta(px) { var p = dunya(px, arabaPx(0)[1], 0.2); return M.max(0, M.min(P.n, (p[0] - P.x0) / P.cs)); }

  function kare(dt) {
    if (!G) return false; var oyn = false, q = sade ? 1 : 1 - M.exp(-dt * 13), y = sade ? 1 : 1 - M.exp(-dt * 6), i, id, e, f;
    function yak(a, b, k, es) { var f = b - a; if (M.abs(f) < (es || 0.0008)) return b; oyn = true; return a + f * k; }
    for (id in ogeler) { e = ogeler[id]; for (i = 0; i < 4; i++) e.p[i] = yak(e.p[i], e.he[i], q); if (e.sars > 0) { e.sars = M.max(0, e.sars - dt * 1.8); oyn = true; } f = (id === secili ? 0.05 : 0); e.kal = yak(e.kal || 0, f, q); e.g.position.set(e.p[0] + (sade ? 0 : M.sin(e.sars * 34) * 0.05 * e.sars), e.p[1], e.p[2] + e.kal); e.g.scale.setScalar(e.p[3] * (1 + e.kal * 0.6)); }
    arabaX = yak(arabaX, arabaH, sade ? 1 : 1 - M.exp(-dt * 9)); if (araba) araba.position.x = arabaX * P.cs;
    if (P.sinir) P.sinir.forEach(function (c) { c.y = yak(c.y, c.h, y); c.o.position.y = c.y; });
    gozler.forEach(function (g, i) { g.v = yak(g.v, g.h, y); g.g.visible = g.v > 0.02; g.g.position.y = g.y - (1 - g.v) * g.s * 0.7; g.g.scale.setScalar(g.s * (0.3 + 0.7 * g.v)); });
    levhalar.forEach(function (l) { l.a = yak(l.a, l.h, y); l.g.rotation.z = l.a; l.v[1].visible = l.k >= 3; l.v[3].visible = l.k >= 3; l.v[0].visible = l.k >= 3 || l.k === 2; });
    if (tel) tel.forEach(function (t) { t.v = yak(t.v, t.h, y); t.g.visible = t.v > 0.02; t.g.scale.set(1, M.max(0.02, t.v), 1); t.g.rotation.x = (1 - t.v) * 0.9; });
    SIRA.forEach(function (n, i) { rk[i] = yak(rk[i], rh[i], y); var o = RP[n]; o.visible = rk[i] > 0.02; o.position.y = (1 - rk[i]) * 1.6; }); rsl.visible = rk[3] > 0.5;
    if (P.jeton) { var m = new T.Matrix4(), n = 0, w, j; for (w = 0; w < G.n; w++) { P.jet[w] = yak(P.jet[w], P.jetH[w], y, 0.01); for (j = 0; j < M.min(24, M.ceil(P.jet[w] - 0.02)); j++) { var ek = M.max(0, j + 1 - P.jet[w]); m.makeScale(P.jr, P.jh * 0.9, P.jr); m.setPosition((w + 0.5) * P.cs + (Q.rnd(j * 3 + w) - 0.5) * 0.02, P.tupY + 0.03 + (j + 0.5) * P.jh + ek * 0.25, 0.22); P.jeton.setMatrixAt(n++, m); } } P.jeton.count = n; P.jeton.instanceMatrix.needsUpdate = true; }
    igne.visible = !!(igneE && igneE.g.visible); if (igne.visible) { var g = igneE; igne.position.set(g.g.position.x + g.w * g.p[3] / 2 - 0.09, g.g.position.y + g.h * g.p[3] / 2 - 0.07, g.g.position.z + (g.o.tur ? 0.03 : P.zz)); }
    e = secili && ogeler[secili]; cerceve.visible = !!(e && e.g.visible); if (cerceve.visible) { f = 9 * wpp; cerceve.position.copy(e.g.position); cerceve.position.z += e.o.tur ? -0.004 : 0.012; cerceve.scale.set(e.w * e.g.scale.x + f, e.h * e.g.scale.x + f, 1); }
    if (!oyn && kirli <= 0) return false; if (kirli > 0) kirli--; r.render(s, kam); return true;
  }
  return { kur: kur, guncelle: guncelle, vur: vur, sabitVur: sabitVur, tasi: tasi, hafta: hafta, hayalet: hayalet, sec: sec, sorun: sorun, kutusu: kutusu, yerPx: yerPx, arabaPx: arabaPx, arabaHafta: arabaHafta, araba: function (x) { arabaH = x; kirli = 2; }, kare: kare, boya: function () { kirli = 3; }, r: r, olcu: function () { return P; } };
})();
