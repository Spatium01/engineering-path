/* Müze: ana giriş (iki büyük kapı), Mühendislik ve PR holleri (alan başına bir kapı) ve renkli salonlar. Her ünite kaidede duran bir parçadır, bitene kadar üstü örtülüdür.
   Birim yaklaşık metredir: duvar z=0, yer y=0. Sayfa yalnız "sergi şu kutuda dursun" der; kamera kaymalı mercekle oraya oturur. */
window.SALON = (function () {
  "use strict";
  var T = THREE, cv = document.getElementById("sahne"), r, W = 1, H = 1, FOV = 26, TAN = Math.tan(FOV * Math.PI / 360);
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" }); } catch (e) { document.documentElement.classList.add("duz"); return null; }
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.5; r.shadowMap.enabled = !window.HAFIF; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  var sahne = new T.Scene(), kok = new T.Group(), kam = new T.PerspectiveCamera(FOV, 1, 0.3, 120), G = EP.group; sahne.add(kok); kam.layers.enable(1); sahne.environment = ISIK(r);
  var gun = new T.DirectionalLight(0xffffff, 1.75); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); gun.shadow.radius = 6; gun.shadow.normalBias = 0.03; gun.shadow.camera.near = 1; gun.shadow.camera.far = 60; sahne.add(gun, gun.target);
  function mat(c, o) { return new T.MeshStandardMaterial(Object.assign({ color: new T.Color(c).convertSRGBToLinear(), roughness: 0.92, envMapIntensity: 0.62 }, o)); }
  function kutu(w, h, d, m, x, y, z) { var o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; }

  /* ===== Yerdeki yansıma: sahne ters çevrilip küçük bir hedefe çizilir, yerin üstüne bulanık serilir ===== */
  var nokta = new T.WebGLRenderTarget(1, 1), ayna = new T.WebGLRenderTarget(4, 4), yerM = mat("#8b8180", { roughness: 0.7 }), yer = new T.Mesh(new T.PlaneGeometry(200, 60), yerM), cila = new T.Mesh(yer.geometry, new T.ShaderMaterial({
    uniforms: { t: { value: ayna.texture }, b: { value: new T.Vector2(1, 1) } }, transparent: true, depthWrite: false, toneMapped: false, vertexShader: "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "uniform sampler2D t;uniform vec2 b;void main(){vec2 u=gl_FragCoord.xy/b;vec3 c=vec3(0.);float w=0.;for(int i=-2;i<=2;i++)for(int j=-1;j<=1;j++){float k=exp(-float(i*i)*.3-float(j*j)*.45);c+=k*texture2D(t,u+vec2(float(j)*.0028,float(i)*.0062)).rgb;w+=k;}gl_FragColor=vec4(c/w,.34);}" }));
  yer.rotation.x = cila.rotation.x = -Math.PI / 2; yer.position.z = cila.position.z = 20; cila.position.y = 0.003; yer.receiveShadow = true; sahne.add(yer, cila);

  /* ===== Işık halkası: raydaki lambanın duvara vurduğu yer ===== */
  var hale = (function () { var c = document.createElement("canvas"), x, g; c.width = c.height = 256; x = c.getContext("2d"); g = x.createRadialGradient(128, 108, 8, 128, 128, 126); g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(0.45, "rgba(255,255,255,.24)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new T.CanvasTexture(c); })();
  function isikHalkasi(w, h, x, y, z, guc) { var o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: hale, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: guc || 0.2 })); o.position.set(x, y, z); return o; }

  /* ===== Parça ve örtüsü ===== */
  function duzVeri(o) { var e = true; o.traverse(function (n) { if (n.isMesh) ["position", "normal", "uv", "color"].forEach(function (k) { var a = n.geometry.attributes[k]; if (a && !(a.array instanceof Float32Array)) e = false; }); }); return e; }
  var SATIR = 60, HALKA = 56, DILIM = 168, KAIDE = 0.86, YARI = 0.56, keten = mat("#dad6d3", { roughness: 0.96, side: T.DoubleSide, envMapIntensity: 0.5 }), kaideM = mat("#dcd9d8", { roughness: 0.8 });
  /* parçayı kaideye oturtur: en uzun kenarı 1,1; tabanı y=0 */
  function oturt(ad) {
    var ic = new T.Group(); ic.add(PARCA[ad]()); ic.updateMatrixWorld(true); ic.traverse(function (o) { if (o.isMesh) { o.castShadow = o.receiveShadow = !o.userData.kaplama; o.layers.set(0); } });
    var b = new T.Box3().setFromObject(ic), s = b.getSize(new T.Vector3()), m = b.getCenter(new T.Vector3()), k = 1.1 / Math.max(s.x, s.y), v = ic.children[0].userData, bekle = false; ic.traverse(function (o) { if (o.userData.bekle) bekle = true; }); ic.scale.setScalar(k); ic.position.set(-m.x * k, -b.min.y * k + 0.04, -m.z * k);
    var g = new T.Group(); g.add(ic); g.userData = { boy: s.y * k + 0.04, adim: v.adim, cevap: v.cevap, sifir: v.sifir, ic: ic, bekle: bekle }; if (!v.adim && !bekle && duzVeri(g)) Parts.bake(ic); return g;
  }
  /* Örtünün yolu: parçanın dışbükey kabuğu üstten sarılır, en geniş yerden sonra kumaş dik iner.
     yol[satır][açı] = [x, y, z]; ilk yarı tepeden kenara, ikinci yarı kenardan kaidenin altına. */
  function yol(p) {
    var boy = p.userData.boy, nk = [], n = [], i, j, q, v = new T.Vector3(), ters = new T.Matrix4(), adet = 0, C = [0, boy * 0.45, 0]; p.updateMatrixWorld(true); ters.copy(p.matrixWorld).invert();
    p.traverse(function (o) { if (o.isMesh && o.geometry.attributes.position) adet += o.geometry.attributes.position.count; }); var adim = Math.max(1, Math.floor(adet / 7000));
    p.traverse(function (o) { if (!o.isMesh || !o.geometry.attributes.position) return; var a = o.geometry.attributes.position, m = new T.Matrix4().multiplyMatrices(ters, o.matrixWorld); if (o.isInstancedMesh) return; for (j = 0; j < a.count; j += adim) { v.fromBufferAttribute(a, j).applyMatrix4(m); nk.push(v.x, v.y - C[1], v.z); } });
    [[-YARI, YARI], [YARI, YARI], [YARI, -YARI], [-YARI, -YARI]].forEach(function (k) { nk.push(k[0], -C[1] - 0.02, k[1]); });
    for (i = 0; i < 8; i++) for (j = 0; j < 28; j++) { var e = i / 8 * Math.PI / 2, a = (j + i % 2 / 2) / 28 * Math.PI * 2, x = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e), -9]; n.push(x); } n.push([0, 1, 0, -9]);
    n.forEach(function (x) { for (var k = 0; k < nk.length; k += 3) { /* kaidenin köşeleri yalnız yana iten yönlerde sayılır */ var d = nk[k] * x[0] + nk[k + 1] * x[1] + nk[k + 2] * x[2]; if (d > x[3]) x[3] = d; } x[3] += 0.03; });
    var yolu = [], U = n.length, dz = new Float64Array(U * 4); n.forEach(function (x, k) { dz.set(x, k * 4); }); for (i = 0; i <= SATIR; i++) yolu.push([]);
    for (j = 0; j < DILIM; j++) { var b = j / DILIM * Math.PI * 2, cx = Math.cos(b), cz = Math.sin(b), yt = new Float64Array(U); for (q = 0; q < U; q++) yt[q] = dz[q * 4] * cx + dz[q * 4 + 2] * cz;
      for (i = 0; i <= SATIR; i++) { var t = i / SATIR, r = 9, d;
        if (t <= 0.5) { var el = (1 - Math.pow(t * 2, 0.8)) * Math.PI / 2, ce = Math.cos(el), se = Math.sin(el); for (q = 0; q < U; q++) { d = yt[q] * ce + dz[q * 4 + 1] * se; if (d > 0.02) r = Math.min(r, dz[q * 4 + 3] / d); } yolu[i].push([cx * r * ce, C[1] + se * r, cz * r * ce]); }
        else { var y = -(t - 0.5) * 2 * (C[1] + 0.36); for (q = 0; q < U; q++) if (yt[q] > 0.02) r = Math.min(r, (dz[q * 4 + 3] - dz[q * 4 + 1] * y) / yt[q]); yolu[i].push([cx * r, C[1] + y, cz * r]); } } }
    return yolu;
  }
  function ortu(p, tohum) {
    var g = new T.BufferGeometry(), po = new Float32Array((HALKA + 1) * (DILIM + 1) * 3), ix = [], i, j, k = yol(p), boy = p.userData.boy; for (i = 0; i < HALKA; i++) for (j = 0; j < DILIM; j++) { var a = i * (DILIM + 1) + j, b = a + DILIM + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    g.setAttribute("position", new T.BufferAttribute(po, 3)); g.setIndex(ix); var o = new T.Mesh(g, keten), f = [], son = -1; o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
    /* kıvrımlar: dar sırtlı, geniş oluklu ve düzensiz aralıklı */
    for (j = 0; j < DILIM; j++) { var t = j / DILIM * Math.PI * 2, w = t + 0.22 * Math.sin(2 * t + tohum) + 0.12 * Math.sin(5 * t + 2 * tohum); f.push(Math.pow(0.5 + 0.5 * Math.sin(11 * w + tohum), 2.2) * (0.75 + 0.25 * Math.sin(3 * t + tohum)) + 0.35 * Math.pow(0.5 + 0.5 * Math.sin(19 * w + 2.3 * tohum), 2)); }
    /* kalk: 0 yere kadar örtülü, 1 etek tepeye toplanmış; 1-2 arası uçup gider. Önden biraz daha çok kalkar. */
    o.userData.kalk = function (q) {
      if (q === son) return; son = q; o.visible = q < 1.98; if (!o.visible) return; var u = Math.min(1, q), uc = q > 1 ? (q - 1) * (q - 1) * 3.4 : 0, n = 0;
      for (var i = 0; i <= HALKA; i++) { var v = i / HALKA; for (var j = 0; j <= DILIM; j++, n += 3) {
        var m = j % DILIM, a = m / DILIM * Math.PI * 2, on = Math.min(1, u * (1 + 0.45 * Math.sin(a - 0.5 + 0.3 * Math.sin(tohum)) * (1 - u))), S = v * (1 - 0.7 * on) * SATIR, s0 = Math.min(SATIR - 1, Math.floor(S)), h = S - s0, A = k[s0][m], B = k[s0 + 1][m], x = A[0] + (B[0] - A[0]) * h, y = A[1] + (B[1] - A[1]) * h, z = A[2] + (B[2] - A[2]) * h, t = Math.max(0, S / SATIR - 0.3) / 0.7, kat = f[m] * (0.13 * t * Math.sqrt(t) + 0.09 * u * v * v * v), R = Math.hypot(x, z) || 1;
        po[n] = x * (1 + kat / R); po[n + 1] = y - 0.035 * v * v * f[m] + 0.02 * v * v * Math.sin(3 * a + tohum) + uc; po[n + 2] = z * (1 + kat / R);
      } }
      g.attributes.position.needsUpdate = true; g.computeVertexNormals(); var no = g.attributes.normal; for (i = 0; i <= HALKA; i++) { a = i * (DILIM + 1); b = a + DILIM; no.setXYZ(b, no.getX(a), no.getY(a), no.getZ(a)); }
    }; return o;
  }
  function plaka(yazi) { /* kaidenin önündeki pirinç isimlik */
    var c = document.createElement("canvas"), x, t, w; c.width = 640; c.height = 112; x = c.getContext("2d"); x.fillStyle = "#cfa75a"; x.fillRect(0, 0, 640, 112); x.fillStyle = "#2a1c08"; x.textAlign = "center"; x.textBaseline = "middle"; for (w = 52; w > 24; w -= 2) { x.font = "600 " + w + "px 'IBM Plex Sans',sans-serif"; if (x.measureText(yazi).width < 590) break; } x.fillText(yazi, 320, 58);
    t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; var o = new T.Mesh(new T.BoxGeometry(0.8, 0.14, 0.012), [0, 0, 0, 0, 1, 0].map(function (k) { return k ? new T.MeshStandardMaterial({ map: t, roughness: 0.45, metalness: 0.35 }) : mat("#a37c35", { metalness: 0.5, roughness: 0.4 }); })); o.receiveShadow = true; return o;
  }
  function sergi(ad, yazi, i) {
    var g = new T.Group(), p = oturt(ad), o = ortu(p, 1 + i * 1.7), ka = kutu(YARI * 2 - 0.06, KAIDE, YARI * 2 - 0.06, kaideM, 0, KAIDE / 2, 0); 
    p.position.y = o.position.y = KAIDE; g.add(ka, p, o); if (yazi) { var l = plaka(yazi); l.position.set(0, KAIDE - 0.44, YARI - 0.022); g.add(l); } return { g: g, p: p, o: o, k: 0, h: 0, ad: ad };
  }

  /* ===== Salon ===== */
  var ARA = 5.3, ON = 1.55, salon = new T.Group(), duvar = kutu(200, 9, 0.2, mat("#7d211c", window.KOYU ? { envMapIntensity: 0.3, roughness: 1 } : null), 40, 4.5, -0.1), supur = kutu(200, 0.16, 0.05, mat("#120d0c", { roughness: 0.6 }), 40, 0.08, 0.025), sergiler = {}, sekiller = {}, su = null; duvar.castShadow = supur.castShadow = false; salon.add(duvar, supur);
  for (var h = 0; h < 14; h++) salon.add(isikHalkasi(3.8, 4.4, h * ARA, 1.9, 0.012, 0.14));

  /* ===== Holler: "ana" iki büyük kapı (robot ve PR düzeni), "muhendislik" ve "pr" alan kapıları ===== */
  var OLCU = { ana: { kapi: 5.6, boy: 3.9, adim: 6.4, ek: 0, arka: 4.4, z: -1.9 }, muhendislik: { kapi: 1.75, boy: 3.6, adim: 2.1, sol: 2.6, ek: 3.1, arka: 3.1, z: -1.05 }, pr: { kapi: 1.8, boy: 3.6, adim: 2.2, ek: 3.3, arka: 3.1, z: -1.05 } };
  var holler = {}, hol = null, holM = window.KOYU ? mat("#141211", { envMapIntensity: 0.3, roughness: 1 }) : mat("#eeeded", { envMapIntensity: 0.62 }), altlikM = mat(window.KOYU ? "#4a4442" : "#dcd9d8", { roughness: 0.75 }), robot = null, duzenler = {};
  function altlik(x, z, R) { var o = new T.Mesh(new T.CylinderGeometry(R, R, 0.22, 72), altlikM); o.position.set(x, 0.11, z); o.castShadow = o.receiveShadow = true; return o; }
  function golgeli(o) { o.traverse(function (n) { if (n.isMesh) n.castShadow = n.receiveShadow = true; }); return o; }
  function robotKoy(g, x, y, z, boy, aci) { if (!robotVar()) return; if (!robot) { robot = golgeli(butunRobot()); var b = robot.userData.kutu, o = b.getSize(new T.Vector3()); robot.userData.en = Math.max(o.x, o.z); robot.userData.alt = b.min.y; } var k = boy / robot.userData.en; robot.scale.setScalar(k); robot.userData.k = k; robot.position.set(x, y - robot.userData.alt * k, z); robot.rotation.y = aci; g.add(robot); }
  /* Altlığın üstünde küçük sergi: [parça, x, z, kaide boyu, ölçek, açı] */
  var DUZEN = {
    pr: [["ph01", 0.05, -0.62, 1.35, 1.3, -0.35], ["pm02", -1.05, -0.1, 0.8, 0.95, 0.3], ["pa00", 1.08, -0.05, 0.7, 1, -0.25], ["pm00", 0.02, 0.85, 0.3, 1, 0.2]],
    muhendislik: [["m02", 0.05, -0.62, 1.35, 1.3, -0.3], ["e00", -1.05, -0.1, 0.8, 0.95, 0.3], ["m01", 1.08, -0.05, 0.7, 0.95, -0.35], ["m04", 0.02, 0.85, 0.3, 0.95, 0.2]]
  };
  function duzenKoy(ad, g, x, z, k) {
    var d = duzenler[ad]; if (!d) { d = duzenler[ad] = new T.Group(); DUZEN[ad].forEach(function (a) { var p = oturt(a[0]); p.scale.setScalar(a[4]); p.position.set(a[1], a[3], a[2]); p.rotation.y = a[5]; d.add(kutu(0.98, a[3], 0.98, kaideM, a[1], a[3] / 2, a[2]), p); }); }
    d.scale.setScalar(k); d.position.set(x, 0.22, z); g.add(d);
  }
  function holKur(id, alanlar, kac) { /* [{renk, unite, kalk}]; kac: yalnız ilk kaç parça (boşta parça parça kurulurken) */
    var h = holler[id], q = OLCU[id], n = alanlar.length; if (!h) {
      var bas = q.sol || 0, top = bas + (n - 1) * q.adim + q.kapi + q.ek, s = new T.Shape(), g, d; h = holler[id] = { g: new T.Group(), x: [], sergi: [], top: top, q: q }; alanlar.forEach(function (_, i) { h.x.push(-top / 2 + bas + q.kapi / 2 + i * q.adim); });
      s.moveTo(-60, 0); h.x.forEach(function (k) { s.lineTo(k - q.kapi / 2, 0); s.lineTo(k - q.kapi / 2, q.boy); s.lineTo(k + q.kapi / 2, q.boy); s.lineTo(k + q.kapi / 2, 0); }); s.lineTo(60, 0); s.lineTo(60, 26); s.lineTo(-60, 26); s.closePath();
      g = new T.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false }); g.translate(0, 0, -0.4); d = new T.Mesh(g, holM); d.receiveShadow = d.castShadow = true; h.g.add(d);
      alanlar.forEach(function (a, i) { var m = mat(a.renk, { side: T.DoubleSide, envMapIntensity: 0.95 }), ic = new T.Group(), arka = new T.Mesh(new T.PlaneGeometry(q.adim - 0.02, 7), m), yan; arka.position.set(0, 3.5, -q.arka); ic.add(arka); [-1, 1].forEach(function (e) { yan = new T.Mesh(new T.PlaneGeometry(q.arka - 0.4, 7), m); yan.rotation.y = Math.PI / 2; yan.position.set(e * (q.adim / 2 - 0.02), 3.5, -(q.arka + 0.4) / 2); ic.add(yan); }); ic.add(isikHalkasi(q.kapi * 1.5, 4, 0, 2.2, 0.02 - q.arka, 0.12)); ic.position.x = h.x[i]; h.g.add(ic); });
      if (id === "ana") h.x.forEach(function (x) { h.g.add(altlik(x, q.z, 2.1)); }); if (q.ek) { h.yan = top / 2 - 1.62; h.g.add(altlik(h.yan, 0.9, 1.15)); } h.g.visible = false; kok.add(h.g);
    }
    if (id !== "ana") alanlar.slice(0, kac).forEach(function (a, i) { var e = h.sergi[i]; if (e && e.ad !== a.unite) { h.g.remove(e.g); e = null; } if (!e) { e = h.sergi[i] = sergi(a.unite, null, i); e.g.scale.setScalar(1.2); h.g.add(e.g); } e.h = e.k = a.kalk; e.o.userData.kalk(e.k); });
    if (yer_ === id) { parcaYeri(h); kirli = golge = true; }
  }
  function parcaYeri(h) { h.sergi.forEach(function (e, i) { e.g.position.set(h.x[i] - (h.x[i] - he[0]) * h.q.z / he[3], 0, h.q.z); }); } /* parça kapının ortasında görünsün */
  /* Mühendislik holünün sahası: robot 1,5 birim enindedir, HUB solda duvara dayanır */
  var saha = null, SK = 0.379; function sahaKur() {
    var h = hol, t = h.top / 2, R; robotKoy(h.g, 0, 0, 0, robot ? robot.userData.en : 1, 0); R = robot || bosRobot(); if (saha && robot && saha.bos) { h.g.remove(saha.g); saha = null; } if (!saha) { R.scale.setScalar(1); R.position.set(0, -R.userData.alt, 0); saha = SAHA(R, { x0: (2 - t) / SK, x1: (W < 900 ? 5 - t : h.yan - 2.15) / SK, z0: 1.75 / SK, z1: 3.7 / SK }, (1.3 - t) / SK, 1.02 / SK); saha.g.scale.setScalar(SK); golgeli(saha.g); h.g.add(saha.g); saha.bos = !robot; }
    if (robot) { robot.scale.setScalar(1); robot.position.y = -robot.userData.alt; saha.g.add(robot); saha.tik(1e-4); }
  }
  function bosRobot() { var g = new T.Group(), k = new T.Group(); g.userData = { alt: 0, mods: [], parts: { intake: { userData: { arm: k, rolls: [] } }, shooter: { userData: { fly: k, rsl: { material: {} } } } } }; return g; } /* robot gelene kadar sahada yalnız HUB ve toplar durur */
  /* ===== Robot sonradan gelir: o anki kare üstte kalır ve eriyerek kaybolur; altında robot ve beklenen parçalar yerlerine konur ===== */
  var geldi = false, eski = null;
  function eskiKare() { if (EP.calm) return; var c = eski = document.createElement("canvas"); c.className = "eski"; c.width = cv.width; c.height = cv.height; c.getContext("2d").drawImage(cv, 0, 0); cv.after(c); requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.add("eri"); setTimeout(eskiSil, 700, c); }); }); }
  function eskiSil(c) { if (c) c.remove(); if (c === eski) eski = null; }
  function robotYerles() {
    if (yer_ === "ana") anaRobot(); else if (yer_ === "muhendislik") sahaKur();
    var l = Object.keys(sergiler).map(function (n) { return sergiler[n]; }), n, p; Object.keys(holler).forEach(function (id) { l = l.concat(holler[id].sergi); });
    l.forEach(function (e) { if (!e || !e.p.userData.bekle) return; p = oturt(e.ad); if (butunRobot().userData.yedek) p.scale.setScalar(0.85); /* örtü asıl parçaya göre dikildi */ p.position.copy(e.p.position); p.visible = e.p.visible; e.g.remove(e.p); e.g.add(p); e.p = p; });
    for (n in sekiller) if (sekiller[n].userData.bekle) { p = oturt(n); p.position.copy(sekiller[n].position); p.rotation.copy(sekiller[n].rotation); p.visible = sekiller[n].visible; salon.remove(sekiller[n]); salon.add(p); if (su === sekiller[n]) su = p; sekiller[n] = p; }
    kirli = golge = true;
  }
  function anaRobot() { robotKoy(hol.g, hol.x[0], 0.22, OLCU.ana.z, 3.05, -0.62); }
  salon.visible = false; kok.add(salon);

  /* ===== Kamera: k şimdiki, he hedef [x, y, z, uzaklık, dönüş, eğim, kutu ortası x, y] ===== */
  var k = null, he = null, hz = [0, 0, 0, 0, 0, 0, 0, 0], giren = -1, sonSalon = null, kirli = true, golge = true, fare = [0, 0], fk = [0, 0], yer_ = null;
  function kadraj(x, y, z, genis, kutu, don, egim) { return [x, y, z, genis * H / (2 * TAN * kutu[2]), don || 0, egim || 0, kutu[0] + kutu[2] / 2, kutu[1] + kutu[3] / 2]; } /* genis birim, kutunun genişliğini doldurur */
  function sigdir(gen, boy, kutu) { return Math.max(gen, boy * kutu[2] / kutu[3]); }
  function gunAyar(tip, x) { var s = tip === "hol" ? 9 : 5.6, c = gun.shadow.camera; c.left = -s; c.right = s; c.top = s; c.bottom = -s; c.updateProjectionMatrix(); gun.target.position.set(x, 1.6, 0); gun.position.set(x - (tip === "hol" ? 6 : 4.2), tip === "hol" ? 11 : 9, tip === "hol" ? 14 : 9.5); golge = true; }
  function sahneSec(ad, renk) { /* ad: hol adı; renk verilirse salon */
    if (hol) hol.g.visible = false; hol = renk ? null : holler[ad]; salon.visible = !!renk; if (hol) hol.g.visible = true; if (renk) duvar.material.color.set(renk).convertSRGBToLinear(); yerM.color.set(window.KOYU ? "#2f2a29" : renk ? "#8f8786" : "#b3adac").convertSRGBToLinear(); r.setClearColor(renk || (window.KOYU ? 0x12110f : 0xf5f4f4), 1); yer_ = renk || ad; gunAyar(renk ? "salon" : "hol", renk ? he[0] : 0);
    if (ad === "ana") { anaRobot(); duzenKoy("pr", hol.g, hol.x[1], OLCU.ana.z, 1); } else if (ad === "muhendislik") { sahaKur(); duzenKoy(ad, hol.g, hol.yan, 0.9, 0.72); } else if (ad === "pr") duzenKoy(ad, hol.g, hol.yan, 0.9, 0.72);
  }
  /* Bir kapıdan geçiş: kamera kapıya hızlanır (yaklas), sayfa eriyerek değişir, yeni yerde aynı yönde yavaşlar. Dönüşte aynı kapıdan geri çekilir. Karartma yok. */
  function kapida(h, i) { return [h.x[i], 1.7, -2, h.q.kapi * 1.9, 0, 0, W < 900 ? he[6] : W / 2, he[7]]; }
  function yaklas(i) { if (!hol || !k || EP.calm || !(i >= 0)) return false; he = kapida(hol, i); giren = i; return true; }
  function gec(ac, cikis) { var ileri = giren >= 0; giren = -1; ac(); k = he.slice(); hz.fill(0); if (EP.calm) return; if (ileri) { k[3] *= 1.35; hz[3] = -k[3] * 0.8; } else if (cikis >= 0) k = kapida(hol, cikis); else k[3] *= 1.05; }

  /* genis: kutunun enine sığacak birim; x verilmezse holün ortası */
  function holGit(id, kutu, gen, x) {
    eskiSil(eski);
    var h = holler[id]; he = kadraj(x == null ? 0 : x, x == null ? 2.6 : 1.4, x == null ? 0 : 1.6, gen, kutu); if (id !== "ana") parcaYeri(h);
    if (yer_ === id) { giren = -1; kirli = golge = true; } else gec(function () { sahneSec(id); }, salon.visible ? sonSalon.hol === id ? sonSalon.kapi : -1 : id === "ana" ? ["muhendislik", "pr"].indexOf(yer_) : -1);
  }
  /* a: {id, renk, u:[{id, ad}], i, hol, kapi}, kutu: serginin duracağı yer, o: {sekil, kalk(ünite) -> 0..2, yakin} */
  function sergiKur(u, i, kalk) { var e = sergiler[u.id]; if (!e) { e = sergiler[u.id] = sergi(u.id, u.ad, i); e.g.position.set(i * ARA, 0, ON); e.g.rotation.y = 0.3; e.g.visible = false; salon.add(e.g); e.h = e.k = kalk; e.o.userData.kalk(e.k); } return e; }
  function salonGit(a, kutu, o) {
    eskiSil(eski); sonSalon = a; a.u.forEach(function (u, i) { var e = Math.abs(i - a.i) < 2 ? sergiKur(u, i, o.kalk(u)) : sergiler[u.id]; if (e) { e.h = o.kalk(u); if (Math.abs(i - a.i) > 1) e.k = e.h; } });
    var n; for (n in sergiler) sergiler[n].g.visible = a.u.some(function (u) { return u.id === n; }); var e = sergiler[a.u[a.i].id], s = o.sekil; e.p.visible = !s; e.gizli = !!s; for (n in sekiller) sekiller[n].visible = false; a.u.forEach(function (u) { var q = sergiler[u.id]; if (q && q !== e) { q.p.visible = true; q.gizli = false; } });
    if (s) { if (!sekiller[s]) { sekiller[s] = oturt(s); salon.add(sekiller[s]); } sekiller[s].visible = true; sekiller[s].position.set(a.i * ARA, KAIDE, ON); sekiller[s].rotation.y = 0.12; } su = s ? sekiller[s] : null;
    var x = a.i * ARA; he = kadraj(x, o.yakin ? 1.42 : 1.12, ON, sigdir(1.55, o.yakin ? 1.5 : 2.4, kutu), kutu, 0, 0.05);
    if (yer_ === a.renk) gunAyar("salon", x); else gec(function () { sahneSec(null, a.renk); }, -1); kirli = golge = true;
  }
  /* ===== Boşta hazırlık: gidilebilecek yerler önceden kurulur ve ekran kartına yüklenir; geçişte takılma olmaz ===== */
  var isler = [], acil = 0, ara = 0, gk = new T.PerspectiveCamera(70, 1, 0.1, 200); gk.layers.enable(1);
  function isit(g, x) { /* yalnız g'yi tek piksele çizer */
    var acik = [hol && hol.g, salon].filter(function (o) { return o && o.visible; }), s = g.parent === salon, gor = [], n; acik.forEach(function (o) { o.visible = false; }); if (s) { salon.visible = true; for (n in sergiler) { gor.push([sergiler[n].g, sergiler[n].g.visible]); sergiler[n].g.visible = false; } } else gor.push([g, false]);
    g.visible = true; gk.position.set(x, 3, s ? 6 : 14); gk.lookAt(x, 1.5, 0); gk.updateMatrixWorld(); r.setRenderTarget(nokta); r.render(sahne, gk); r.setRenderTarget(null); gor.forEach(function (o) { o[0].visible = o[1]; }); salon.visible = false; acik.forEach(function (o) { o.visible = true; });
  }
  function holIsit(id) { if (yer_ === id) return; if (id === "muhendislik") duzenKoy(id, holler[id].g, holler[id].yan, 0.9, 0.72); isit(holler[id].g, 0); }
  function sergiIsit(u, i, kalk) { if (sergiler[u.id]) return; isit(sergiKur(u, i, kalk).g, i * ARA); }

  /* holdeki kapıların ekrandaki yeri; kamera hedefe varmış gibi hesaplanır */
  function kapiKutu(id, i) { var h = holler[id], q = h.q, o = H / (2 * TAN * (he[3] + he[2])), x = he[6] + (h.x[i] - he[0]) * o, a = he[7] - (q.boy - he[1]) * o, b = he[7] + he[1] * o; return [x - q.kapi / 2 * o, a, q.kapi * o, b - a]; }

  var akis = window.AKICI(function () { boyut(); }), tek = false;
  function boyut() { W = document.documentElement.clientWidth; H = innerHeight; var p = akis.oran(W, H); r.setPixelRatio(p); r.setSize(W, H, false); ayna.setSize(Math.ceil(W * p / 2), Math.ceil(H * p / 2)); cila.material.uniforms.b.value.set(Math.floor(W * p), Math.floor(H * p)); kam.aspect = W / H; kirli = true; }
  addEventListener("pointermove", function (o) { if (o.pointerType === "mouse") { fare = [o.clientX / W - 0.5, o.clientY / H - 0.5]; } }, { passive: true });
  var son = 0; function kare(t) { requestAnimationFrame(kare); if (akis.gec(t)) adim(t); }
  function adim(t) {
    var dt = Math.min(0.05, (t - son) / 1000 || 0), i, q, n, e, oyn = kirli || geldi, sak = EP.calm; son = t; if (!he) return; if (!k) k = he.slice();
    /* yay: kamera durduğu yerden yumuşak hızlanır, hedefte yumuşak durur */
    var y = giren >= 0 ? 9.5 : 6.2, w = y * dt, u = 1 / (1 + w + 0.48 * w * w + 0.235 * w * w * w), yuru = false; for (i = 0; i < 8; i++) { q = k[i] - he[i]; e = (hz[i] + y * q) * dt; hz[i] = (hz[i] - y * e) * u; q = he[i] + (q + e) * u; if (sak || Math.abs(q - he[i]) < 0.0008 && Math.abs(hz[i]) < 0.01) { q = he[i]; hz[i] = 0; } if (q !== k[i]) yuru = oyn = true; k[i] = q; }
    if (acil) { acil--; isler.shift()(); } else if (yuru) ara = 0.35; else if (isler.length && (ara -= dt) < 0) { ara = 0.09; isler.shift()(); }
    for (i = 0; i < 2; i++) { q = fk[i] + ((sak || hol ? 0 : fare[i]) - fk[i]) * (1 - Math.exp(-dt * 4)); if (Math.abs(q - fk[i]) > 0.0004) { fk[i] = q; oyn = true; } }
    if (salon.visible) { for (n in sergiler) { e = sergiler[n]; if (e.k !== e.h) { e.k = sak ? e.h : e.k + Math.max(-1, Math.min(1, (e.h - e.k) * 6)) * dt * (e.k > 1 ? 1.5 : 0.9); if (Math.abs(e.k - e.h) < 0.004) e.k = e.h; oyn = golge = true; } e.o.userData.kalk(e.k); if (e.gizli) e.o.visible = false; else e.o.visible = e.k < 1.98; if (e.g.visible && e.p.visible && e.k > 0.05 && e.p.userData.adim && e.p.userData.adim(dt)) oyn = golge = true; } if (su && su.userData.adim && su.userData.adim(dt)) oyn = golge = true; }
    if (hol && !sak && dt && robot && yer_ !== "pr") { if (yer_ === "ana") robot.rotation.y += dt * 0.12; else saha.tik(dt); oyn = golge = true; }
    if (!oyn) return; var zor = kirli; kirli = false; tek = !tek; /* boştaki harekette gölge ve yansıma dönüşümlü yenilenir */ var a = k[4] + fk[0] * 0.22, b = k[5] + fk[1] * 0.07, d = k[3]; kam.position.set(k[0] + Math.sin(a) * d * Math.cos(b), Math.max(0.12, k[1] + Math.sin(b) * d), k[2] + Math.cos(a) * d * Math.cos(b)); kam.lookAt(k[0], k[1], k[2]); kam.setViewOffset(W, H, W / 2 - k[6], H / 2 - k[7], W, H);
    /* Aynanın çizilmediği karede gölgeyi doğrudan ana geçişte güncelle.
       Ayna varsa gölgeyi önce düz modelden al, ters modele bırakma. */
    var yansit = !window.HAFIF && (zor || yuru || !tek);
    if (golge && (zor || tek)) {
      golge = false;
      r.shadowMap.needsUpdate = true;
      if (yansit) { r.setRenderTarget(nokta); r.render(sahne, kam); r.setRenderTarget(null); }
    }
    if (window.HAFIF) cila.visible = false;
    else if (yansit) { yer.visible = cila.visible = false; kok.scale.y = -1; r.setRenderTarget(ayna); r.render(sahne, kam); r.setRenderTarget(null); kok.scale.y = 1; yer.visible = cila.visible = true; }
    r.render(sahne, kam);
    if (geldi && !yuru && giren < 0) { geldi = false; eskiKare(); robotYerles(); }
  }
  cv.addEventListener("webglcontextrestored", function () { location.reload(); });
  boyut(); requestAnimationFrame(kare);
  return { holKur: holKur, hol: holGit, salon: salonGit, yaklas: yaklas, ciz: function () { kirli = golge = true; adim(son); }, bosta: function (l, n) { isler = l; acil = n || 0; }, dur: function () { he = yer_ = null; }, holIsit: holIsit, sergiIsit: sergiIsit, kapiKutu: kapiKutu, boyut: boyut, boya: function () { kirli = golge = true; }, saha: function () { return saha; }, robotGeldi: function () { geldi = kirli = true; }, sergiler: sergiler, sekiller: sekiller, holler: holler, r: r };
})();
