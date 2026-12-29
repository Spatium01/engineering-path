/* PR masası: günün eşyaları seçimlerle masaya gelir. Robot sonradan yüklenir, sayfa onu beklemez.
   PIT.bolge(x, y, w, h) sahnenin duracağı kutu; PIT.koy(i, [ad...]) i. sahnenin eşyaları; PIT.git(i) o eşyalara, PIT.git(-1) bütün masaya bakar. */
window.PIT = (function () {
  "use strict";
  var T = THREE, Q = Parts, G = EP.group, PI = Math.PI, MR = window.MARKA || {}, cv = document.getElementById("sahne"), r, az = matchMedia("(prefers-reduced-motion:reduce)").matches || EP.calm || (window.KAYIT && KAYIT.K.az);
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { return null; }
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.5; r.shadowMap.enabled = !window.HAFIF; r.shadowMap.type = T.PCFSoftShadowMap; r.setClearColor(0, 0);
  var s = new T.Scene(), FOV = 26, TAN = Math.tan(FOV * PI / 360), kam = new T.PerspectiveCamera(FOV, 1, 0.1, 80), W = 1, H = 1, kutu = [0, 0, 1, 1], kirli = 3; kam.layers.enable(1); s.environment = ISIK(r);
  var gun = new T.DirectionalLight(0xffffff, 1.75), gk = gun.shadow.camera; gun.position.set(4, 9, 6); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); gun.shadow.radius = 5; gun.shadow.normalBias = 0.02; gk.left = -6; gk.right = 6; gk.top = 6; gk.bottom = -6; gk.near = 1; gk.far = 24; s.add(gun, gun.target);
  var yer = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: 0.24 })); yer.rotation.x = -PI / 2; yer.receiveShadow = true; s.add(yer);
  function golge(o) { o.traverse(function (n) { if (n.isMesh) { n.castShadow = n.receiveShadow = !n.userData.kaplama; } }); return o; }
  function put(o, x, y, z, a, b, c) { o.position.set(x, y, z); o.rotation.set(a || 0, b || 0, c || 0); return o; }
  function yazi(w, h, zemin, renk, satir, boy) { /* w x h yüzeye yazı */
    var c = document.createElement("canvas"), x, t, m; c.width = 1024; c.height = Math.round(1024 * h / w); x = c.getContext("2d"); t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: 0.8 }));
    function ciz() { x.fillStyle = zemin; x.fillRect(0, 0, c.width, c.height); x.fillStyle = renk; x.textAlign = "center"; x.textBaseline = "middle"; satir.forEach(function (y, i) { var f = "600 " + Math.round(c.height * boy * (i ? 0.5 : 1)) + "px 'IBM Plex Sans',sans-serif", en; x.font = f; en = x.measureText(y).width; if (en > 900) x.font = f.replace(/\d+px/, Math.floor(parseFloat(f.slice(4)) * 900 / en) + "px"); x.fillText(y, 512, c.height * (satir.length > 1 ? 0.38 + i * 0.38 : 0.53)); }); t.needsUpdate = true; kirli = 3; } ciz(); if (document.fonts && document.fonts.load) document.fonts.load("600 40px 'IBM Plex Sans'").then(ciz); return m;
  }
  /* ===== Masa ve pit ===== */
  var TB = 1.55, masa = G(put(EP.rbox(5.1, 0.12, 3.1, 0.05, Q.plastic("#8d8481")), 0, TB - 0.12, 0)); [[-2.3, -1.3], [2.3, -1.3], [-2.3, 1.3], [2.3, 1.3]].forEach(function (p) { masa.add(put(Q.box(0.14, TB - 0.12, 0.14, Q.alu()), p[0], 0, p[1])); });
  masa.add(put(yazi(4.7, 0.75, "#a92e26", "#ffffff", [[MR.no, MR.ad].filter(Boolean).join(" ") || "Spatium"], 0.56), 0, TB - 0.62, 1.4), put(Q.box(4.7, 0.75, 0.02, Q.plastic("#a92e26")), 0, TB - 0.995, 1.385)); s.add(golge(masa));

  /* ===== Eşyalar: kart yazısı "kart:..." ya da parça kimliği; yatık olanlar masaya serilir ===== */
  var YATIK = { pm02: 1, sc00: 1, pt01: 1, pa03: 1 }, bellek = {};
  function kart(y) { var g = G(); [1, -1].forEach(function (i) { var o = G(EP.rbox(1.05, 0.62, 0.03, 0.012, Q.plastic("#f5f4f4"))); if (i > 0) o.add(put(yazi(0.98, 0.55, "#f5f4f4", "#12110f", y.split("|"), y.indexOf("|") > 0 ? 0.34 : 0.4), 0, 0.31, 0.017)); g.add(put(o, 0, 0, i * 0.12, -i * 0.18)); }); return g; }
  function gozluk() { var g = G(), cam = new T.MeshStandardMaterial({ color: EP.col("#bcd6ea"), transparent: true, opacity: 0.45, roughness: 0.08 }), cer = Q.plastic("#a92e26"); [-1, 1].forEach(function (i) { g.add(put(EP.rbox(0.5, 0.44, 0.05, 0.02, cam), i * 0.27, 0, 0.3), put(EP.rbox(0.05, 0.07, 0.6, 0.02, cer), i * 0.54, 0.33, 0.01)); }); g.add(put(EP.rbox(1.12, 0.07, 0.08, 0.03, cer), 0, 0.42, 0.3)); g.scale.setScalar(0.9); return g; }
  function esya(ad) {
    if (bellek[ad]) return bellek[ad]; var g = G(), ic, b, z, m, k; if (ad.slice(0, 5) === "kart:") ic = kart(ad.slice(5)); else if (ad === "gozluk") ic = gozluk(); else ic = PARCA[ad]();
    if (YATIK[ad]) { ic = G(ic); ic.rotation.x = -PI / 2 + 0.06; } ic = G(ic); ic.updateMatrixWorld(true); b = new T.Box3().setFromObject(ic); z = b.getSize(new T.Vector3()); m = b.getCenter(new T.Vector3()); k = (ad.slice(0, 5) === "kart:" ? 0.78 : 0.92) / Math.max(z.x, z.y, z.z); ic.scale.setScalar(k); ic.position.set(-m.x * k, -b.min.y * k, -m.z * k); g.add(ic); golge(g); g.userData.k = 0; g.visible = false; s.add(g); return bellek[ad] = g;
  }
  var YER = [[-1.6, -0.75], [0, -0.75], [1.6, -0.75], [-1.6, 0.78], [0, 0.78], [1.6, 0.78]], sergi = [[], [], [], [], [], []];
  function koy(i, l) { sergi[i].forEach(function (a) { if (l.indexOf(a) < 0) bellek[a].userData.h = 0; }); sergi[i] = l; l.forEach(function (a, j) { var g = esya(a), n = l.length; g.userData.h = 1; g.userData.x = YER[i][0] + (n > 1 ? j ? 0.42 : -0.42 : 0); g.position.set(g.userData.k > 0 ? g.position.x : g.userData.x, TB, YER[i][1] + (j ? -0.1 : 0.12)); g.rotation.y = j ? -0.12 : 0.14; if (az) { g.userData.k = 1; g.position.x = g.userData.x; } }); Object.keys(bellek).forEach(function (a) { if (!sergi.some(function (x) { return x.indexOf(a) >= 0; })) bellek[a].userData.h = 0; }); kirli = 3; }

  /* ===== Robot ===== */
  function betik(l, f) { var k = l.length; l.forEach(function (a) { var b = document.createElement("script"); b.src = a; b.async = false; b.onload = function () { if (!--k) f(); }; document.head.append(b); }); }
  function robotGetir() { betik(["lib/robot.js"], function () { var o = golge(ROBOT.robot()), b, z, k, g; o.updateMatrixWorld(true); b = new T.Box3().setFromObject(o); z = b.getSize(new T.Vector3()); k = 3 / Math.max(z.x, z.z); g = G(o); o.position.y = -b.min.y; g.scale.setScalar(k); put(g, -0.95, 0.02, -3.5, 0, -0.5, 0); s.add(g); kirli = 3; }); }

  /* ===== Kamera: [x, y, z, eğim, yarıçap en, yarıçap boy] ===== */
  var bak = -1, k = [0, 1.35, 0, 0.3, 3.1, 2], he = k.slice();
  function git(i) { bak = i; he = i < 0 ? [0, 1.35, 0, 0.3, 3.1, 2] : [YER[i][0], TB + 0.3, YER[i][1], 0.5, 1.15, 0.85]; if (az) k = he.slice(); kirli = 3; }
  function bolge(x, y, w, h) { kutu = [x, y, Math.max(40, w), Math.max(40, h)]; kirli = 3; }
  function boyut() { W = document.documentElement.clientWidth; H = innerHeight; r.setPixelRatio(AKICI.oran(W, H)); r.setSize(W, H, false); kam.aspect = W / H; kirli = 3; }
  var son = 0; function kare(z) {
    requestAnimationFrame(kare); var dt = Math.min(0.05, (z - son) / 1000 || 0), q = 1 - Math.exp(-dt * 4.2), oyn = false, i, d; son = z; if (document.hidden) return;
    for (i = 0; i < 6; i++) { d = he[i] - k[i]; if (Math.abs(d) > 0.0008) { k[i] += d * q; oyn = true; } }
    Object.keys(bellek).forEach(function (a) { var g = bellek[a], u = g.userData; if (u.k !== u.h) { u.k += (u.h - u.k) * Math.min(1, dt * 6); if (Math.abs(u.h - u.k) < 0.01) u.k = u.h; oyn = true; } g.visible = u.k > 0.01; g.scale.setScalar(Math.max(0.01, u.k)); d = u.x - g.position.x; if (Math.abs(d) > 0.001) { g.position.x += d * q; oyn = true; } });
    if (!oyn && kirli <= 0) return; if (kirli > 0) kirli--;
    d = Math.max(k[4] / (TAN * kutu[2] / H), k[5] / (TAN * kutu[3] / H)); kam.position.set(k[0], k[1] + Math.sin(k[3]) * d, k[2] + Math.cos(k[3]) * d); kam.lookAt(k[0], k[1], k[2]); kam.setViewOffset(W, H, W / 2 - (kutu[0] + kutu[2] / 2), H / 2 - (kutu[1] + kutu[3] / 2), W, H); r.render(s, kam);
  }
  boyut(); addEventListener("load", function () { setTimeout(robotGetir, 300); }); requestAnimationFrame(kare);
  return { koy: koy, git: git, bolge: bolge, boyut: boyut };
})();
