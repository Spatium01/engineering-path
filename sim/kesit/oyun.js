/* Yolculuğun kendisi: kamera, geçişler, el hareketleri, görevler, harita, kayıt. */
(function () {
  "use strict";
  var T = THREE, H = HESAP, PI = Math.PI, RD = PI / 180, AK = "ep-kesit", el = function (i) { return document.getElementById(i); }, B = document.body, film = el("film"), cam = el("cam");
  var az = !!EP.calm;
  function sin(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function f(v, n) { return (Math.abs(v) < 0.5 * Math.pow(10, -(n || 0)) ? 0 : v).toLocaleString("tr-TR", { minimumFractionDigits: n || 0, maximumFractionDigits: n || 0 }); }

  /* ---- kayıt ---- */
  var K = null, D = { modul: "L3", kesici: 1, sigorta: 1, enk: 0, kP: 0, kapak: 52, uz: 4.2, kosu: 0, sinir: 0 }, bitti = {}, simdi = 0;
  try { K = JSON.parse(localStorage.getItem(AK)); } catch (e) { K = null; }
  function sayi(x, a, b) { return typeof x === "number" && isFinite(x) && x >= a && x <= b; }
  if (K && typeof K === "object") { var kd = K.d && typeof K.d === "object" ? K.d : {}; if (H.MODUL[kd.modul]) D.modul = kd.modul; if (kd.enk === 1) D.enk = 1; if (sayi(kd.kP, 0, 1)) D.kP = kd.kP; if (sayi(kd.kapak, 40, 80)) D.kapak = kd.kapak; if (sayi(kd.uz, 2, 6)) D.uz = kd.uz; if (sayi(kd.kosu, 0, 110)) D.kosu = kd.kosu; if (K.b && typeof K.b === "object") for (var q0 in K.b) if (K.b[q0] === 1) bitti[q0] = 1; }
  function kaydet() { try { localStorage.setItem(AK, JSON.stringify({ d: D, b: bitti, son: DR[simdi].id })); } catch (e) { /* kayıt kapalıysa yolculuk yine sürer */ } }

  var r; try { r = new T.WebGLRenderer({ canvas: film, antialias: false, powerPreference: "high-performance" }); } catch (e) { r = null; }
  if (!r) { el("soz").textContent = "Yolculuk bu tarayıcıda açılamadı."; el("bilgi").textContent = "3B çizim (WebGL) kapalı görünüyor. Tarayıcı ayarından açıp sayfayı yenile."; document.querySelector(".alt").hidden = true; return; }
  r.localClippingEnabled = true; r.shadowMap.enabled = !window.HAFIF; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  var G = MAKINE.kur(), son = GORUNTU.son(r), s = new T.Scene(), kam = new T.PerspectiveCamera(30, 1, 0.01, 200), sa = GORUNTU.salon(), ze = MAKINE.zemin(), zu = ze.userData.u;
  s.environment = GORUNTU.cevre(r); s.add(sa, ze, G.g);
  var gun = new T.DirectionalLight(0xfff1e0, 1.5), ar = new T.DirectionalLight(0x9fc0ff, 0.5); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); gun.shadow.radius = 3; s.add(gun, gun.target, ar, ar.target);
  function MW(x, y, z) { return [G.yer.x + x * 0.004, 0.163 + y * 0.004, G.yer.z + z * 0.004]; }

  var elde = 0; /* bu durakta kullanıcı bir şey yaptı mı: durağa dönünce eski sonuç ses çıkarmasın */
  function tin(ad) { if (window.TINI) TINI.cal(ad); }
  /* ---- durakların kullandığı ortak yüz ---- */
  var C = { G: G, D: D, f: f, MW: MW, t: 0, motAci: 0, egim: 0, ark: 0, bz: 0, kay: 0, sap: 0, kalan: 0, titre: 0, iz0: null };
  var mesaj = "";
  C.uyar = function (m) { mesaj = m || ""; if (m) { var d = DR[simdi]; d.tam = 0; if (elde && (d.gorev || d.id === "sonuc") && m.indexOf("İçeride") !== 0) tin(m.indexOf("topu soktu") > 0 ? "hedef" : "yanlis"); } yaz(); };
  C.dolu = function (v) { if (!DR[simdi].tam) el("dolu").firstChild.style.transform = "translateX(" + (sin(v, 0, 1) * 100 - 100) + "%)"; };
  C.basardi = function (d, m) { if (d.tam) return; if (elde) tin(!bitti[d.id] && DR.every(function (q) { return !q.gorev || q === d || bitti[q.id]; }) ? "bitti" : "hedef"); d.tam = 0; C.dolu(1); d.tam = 1; mesaj = m; d.bitti = 1; bitti[d.id] = 1; kaydet(); yaz(); };
  C.yaz = function () { kaydet(); yaz(); };
  var DR = DURAKLAR(C); DR.forEach(function (d) { d.bitti = bitti[d.id]; d.oldu = function () { if (!d.gorev && !bitti[d.id]) { bitti[d.id] = 1; kaydet(); } }; });

  /* volan, top ve yörünge */
  C.volan = function (rpm, dt) { G.fly.rotation.z -= 26 * Math.pow(rpm / 6000, 0.7) * dt; if (rpm > 0) C.bz = 1; };
  var EK = G.EK, YR = 0.468;
  C.topYol = function (t, aci) {
    var o = G.top; if (t < 0) { o.visible = false; return; } o.visible = true; C.bz = 1;
    var fi = (aci + 90) * RD, a = (232 + (aci + 90 - 232) * Math.min(1, t / 0.45)) * RD, x = EK.x + Math.cos(a) * YR, y = EK.y + Math.sin(a) * YR, u = Math.max(0, t - 0.45); if (u) { x = EK.x + Math.cos(fi) * YR + Math.sin(fi) * u * 7; y = EK.y + Math.sin(fi) * YR - Math.cos(fi) * u * 7 - u * u * 2; }
    o.position.set(x, y, 0.33); o.rotation.z = -a * 1.6 - u * 3; o.scale.setScalar(Math.min(1, t * 8)); G.topU.uSk.value = Math.min(1, t * 8) * (1 - Math.min(1, u * 5));
  };
  function yer(p) { return [EK.x - 0.35 + p[0] * 4, p[1] * 4]; }
  C.topKoy = function (p) { var q = yer(p); G.top.visible = true; G.top.scale.setScalar(1); G.topU.uSk.value = 0; G.top.position.set(q[0], q[1], 0); G.top.rotation.z -= 0.1; };
  var m4 = new T.Matrix4();
  C.iz = function (n, p) { var o = G.yorunge[n], j = 0, i, x = 0, a, b; o.visible = !!p; if (!p) { if (!n) C.iz0 = null; return; } for (i = 1; i < p.length && j < G.IZN; i++) { a = yer(p[i - 1]); b = yer(p[i]); x += Math.hypot(b[0] - a[0], b[1] - a[1]); if (x > 0.42) { x = 0; o.setMatrixAt(j++, m4.makeTranslation(b[0], b[1], 0)); } } o.count = j; o.instanceMatrix.needsUpdate = true; };
  /* kapağın dosyadaki duruşu: topun ayrıldığı uç */
  var KAP0 = (function () { var en = 999; G.kapak.children.forEach(function (o) { var p = o.geometry.attributes.position; for (var i = 0; i < p.count; i += 3) { var x = p.getX(i), y = p.getY(i), q = Math.hypot(x, y); if (q > 0.72 && q < 0.86) { var a = Math.atan2(y, x) / RD; if (a < 0) a += 360; if (a > 60) en = Math.min(en, a); } } }); return en === 999 ? 150 : en; })();

  /* ---- dişlilerin fazı: birinin dişi ötekinin boşluğuna girer ---- */
  function es(r1, n1, p1, n2, p2) { var a = Math.atan2(-(p2[1] - p1[1]), p2[0] - p1[0]), t = (a - r1) * n1 / 2 / PI; return a + PI - (0.5 - t) * 2 * PI / n2; }
  var mA = G.mA, av = [-62.7, -16.4], me = [-1.3, 0.2], mil0 = [18.5, 20];
  function disliler(yon) {
    var m = C.motAci, th = -PI / 4 * 1 - yon * RD, md = H.MODUL[D.modul], a = es(m, 14, mA, 50, av), c = es(a, 50, av, 50, me), cs = Math.cos(th), sn = Math.sin(th), dx = mil0[0] - me[0], dz = mil0[1] - me[1], mp = [me[0] + dx * cs + dz * sn, me[1] - dx * sn + dz * cs], ml = es(c, md[3], me, md[2], mp) - th;
    G.motor.rot.rotation.y = m; G.pin.rotation.y = m; G.avara.rotation.y = a; G.merkez.rotation.y = c; G.don.rotation.y = th; G.don.position.set(me[0] - (me[0] * cs + me[1] * sn), 0, me[1] - (-me[0] * sn + me[1] * cs)); G.mil.rotation.y = ml; G.teker.rotation.x = ml / 3;
    for (var k in G.cift) { var v = k === D.modul; G.cift[k].ust.visible = G.cift[k].alt.visible = v; if (v) G.cift[k].ust.rotation.y = c; }
  }
  (function () { var dx = av[0] - mA[0], dz = av[1] - mA[1], L = Math.hypot(dx, dz), p = MW(mA[0] + dx / L * 8.89, 105, mA[1] + dz / L * 8.89); G.TEMAS.uTm.value.set(p[0], p[1], p[2]); G.TEMAS.uTy.value.set(-dz / L, 0, dx / L); })();

  /* ---- sahnenin hâli ---- */
  var DUZ = ["robot", "kasa", "mod", "motor", "disli", "rotor", "aku", "kes"], TEK = ["SOL", "SOLM", "SOLK", "akuAk", "artiAk", "anaAk", "kesAk", "sigAk", "motAk", "baraAk", "sarAk", "gor", "fren", "tk", "tb", "bur", "milIz", "cz", "iz", "ez", "its", "yon", "canGu", "bz", "tur", "kapak", "uz", "cizgi", "ciz", "hedefYon"], A = {}, X;
  function bos() { var x = { fren: 1, tur: 2, kapak: D.kapak, uz: 4.2, sarAk: 0.02, akuAk: 0.12, artiAk: 0.3, anaAk: 0.3, motAk: 0.3, sigAk: 0.2, bz: 0.1 }; DUZ.forEach(function (k) { x[k] = [0, -1, 0, 3.4]; }); return x; }
  function hedef() { X = bos(); DR[simdi].X(X); if (!D.kesici) X.akuAk = X.artiAk = X.anaAk = X.motAk = X.sigAk = 0; return X; }
  function yaklas(k) { var fark = 0; DUZ.forEach(function (d) { var t = X[d], a = A[d], i; for (i = 0; i < 4; i++) { fark = Math.max(fark, Math.abs(t[i] - a[i])); a[i] += (t[i] - a[i]) * k; } }); TEK.forEach(function (d) { var t = X[d] || 0; fark = Math.max(fark, Math.abs(t - A[d]) * (d === "yon" || d === "kapak" || d === "hedefYon" ? 0.02 : 1)); A[d] += (t - A[d]) * k; }); return fark; }
  function uygula(dt) {
    DUZ.forEach(function (k) { var a = A[k], L = Math.hypot(a[0], a[1], a[2]) || 1; G.K[k].normal.set(a[0] / L, a[1] / L, a[2] / L); G.K[k].constant = a[3] / L; });
    G.SOL.value = A.SOL; G.SOLM.value = A.SOLM; G.SOLK.value = A.SOLK; G.canUc.visible = !X.iz && DR[simdi].id !== "dis" && DR[simdi].id !== "alan"; var fz = az ? 0 : dt, q = G.kab, id = DR[simdi].id, d = kd1.d;
    [["arti", A.artiAk], ["ana", A.anaAk], ["eksi", A.anaAk], ["motor", A.motAk], ["motorE", A.motAk], ["sys", A.anaAk * 0.4]].forEach(function (p) { var u = q[p[0]].userData.m; u.uAk.value = p[1]; u.uFaz.value += fz * (0.5 + 2.4 * p[1]); });
    G.aku.u.uAk.value = A.akuAk * 0.7; G.aku.u.uFz.value += fz * (0.3 + A.akuAk * 1.6); G.kesici.u.uAk.value = A.kesAk; G.sigorta.u.value = A.sigAk * 0.5; if (id !== "pdh") G.sigorta.s.position.y *= 0.8;
    var kk = D.kesici ? 0 : 1; G.kesici.kol.rotation.z += (kk * 0.2 - G.kesici.kol.rotation.z) * Math.min(1, dt * 22); G.kesici.kl.rotation.z += (kk * 0.95 - 0.3 - G.kesici.kl.rotation.z) * Math.min(1, dt * 16); C.ark = Math.max(0, C.ark - dt); G.kesici.ark.visible = C.ark > 0; if (C.ark > 0) { G.kesici.ark.scale.setScalar(0.4 + Math.random()); C.bz = 1; }
    var mt = G.motor; mt.gor.value = A.gor; if (id !== "alan") mt.sar.forEach(function (w) { w.u.value = A.sarAk * (0.4 + 0.6 * Math.abs(Math.cos(C.motAci * 5 - w.f * 2.094))); }); if (id !== "surucu") { mt.mos.forEach(function (u) { u.value = 0.02; }); mt.bara.forEach(function (u) { u.uAk.value = A.baraAk; }); } else mt.bara.forEach(function (u) { u.uFaz.value += fz * 0.7; });
    G.fren.forEach(function (o) { o.visible = id === "rotor"; o.position.x = o.userData.k * A.fren * 7; });
    G.TEMAS.uTk.value = A.tk; G.TEMAS.uTb.value = A.tb; G.bur.uBur.value = A.bur; G.bur.uIz.value = A.milIz; G.bur.uCz.value = A.cz; [G.pin, G.avara, G.merkez, G.cift[D.modul].ust, G.cift[D.modul].alt].forEach(function (o) { o.userData.iz.value = A.iz * 0.25; });
    G.ez.uEz.value = A.ez; G.ez.uZem.value = A.ez > 0.0005 ? A.ez * 0.9 : -9; G.ez.uIts.value = A.its; G.hali.visible = !!X.hali || (onceki === "hali" && d < 0.95 && !!yol); G.hali.userData.u.uBas.value = 1; G.hali.userData.u.uIt.value = A.its * 20; var yr = A.yon * RD; G.ez.uItY.value.set(Math.cos(yr), 0, Math.sin(yr)); G.ez.uAks.value.set(-Math.sin(yr), 0, Math.cos(yr));
    var kp = DR[simdi].id === "kp" ? DR[simdi].q.a : 0; if (kp) A.yon = kp; disliler(A.yon);
    G.ciz.forEach(function (o, i) { o.visible = A.ciz > 0.02; o.scale.x = 0.01 + 1.5 * A.ciz; o.rotation.y = i ? -A.hedefYon * RD : -A.yon * RD; });
    var cu = G.can.u; cu.uTur.value = A.tur; cu.uGu.value = A.canGu; cu.uBz.value = A.bz; cu.uFz.value += fz * 0.9; G.can.gur.userData.m.uAk.value = A.canGu * 0.8; G.can.gur.userData.m.uFaz.value += fz * 1.2; G.can.ser.visible = id === "can" && !yol; if (G.can.ser.visible) serit(cu.uFz.value, A.bz);
    G.kapak.rotation.z = (A.kapak + 90 - KAP0) * RD; var hb = !!X.hub; G.hub.visible = hb; if (hb) G.hub.position.set(EK.x - 0.35 + (A.uz + C.kalan) * 4, 0, C.sap * 4); if (!X.topVar) G.top.visible = false;
    zu.uKay.value = C.kay; zu.uCiz.value = A.cizgi; zu.uBit.value = X.cizgi ? 10.4 : 1e4; G.g.position.z = C.titre && !az ? Math.sin(C.t * 90) * 0.012 : 0;
    if (id === "tel" || onceki === "tel") elektron(DR[8].y);
  }
  function elektron(y) { var o = G.tel; o.et.forEach(function (e, i) { var j = az ? 0 : C.t * 9; m4.makeTranslation(e.x + Math.sin(j + e.f) * 0.012, ((e.y + y) % 5.4 + 5.4) % 5.4 - 2.7 + Math.cos(j * 1.3 + e.f * 3) * 0.012, e.z); o.el.setMatrixAt(i, m4); }); o.el.instanceMatrix.needsUpdate = true; }
  function serit(fz, bz) { var c = G.can, p = c.ser.geometry.attributes.position, i, x, u, q, bit, y, gr; for (i = 0; i < c.n; i++) { x = -c.L / 2 + c.L * i / (c.n - 1); u = x / 19 - fz; q = Math.floor(u); bit = ((q * 0.37 + 0.21) % 1 + 1) % 1 > 0.45 ? 1 : 0; gr = (Math.sin(x * 2.1 + fz * 71) + Math.sin(x * 4.7 - fz * 113) * 0.7 + Math.sin(x * 9.3 + fz * 37) * 0.5) * bz * 5; y = 17 + bit * 9 + gr; p.setXYZ(i * 2, x, y - 0.45, 0); p.setXYZ(i * 2 + 1, x, y + 0.45, 0); } p.needsUpdate = true; }

  /* ---- kamera: iki durak arasında önce uzaklaşan, sonra yaklaşan kesintisiz yol ---- */
  var kd1 = null, yol = null, onceki = "", W = 1, HH = 1;
  function kamHal(d) { var k = d.kam, o = W / HH; return { h: k.h.slice(), d: k.d * Math.pow(Math.max(1, (d.dar || 1.12) / o), 0.92), a: k.a, e: k.e, ac: k.ac == null ? 0.35 : k.ac }; }
  function zoomYolu(p, q) {
    var ro = 1.15, u = Math.hypot(q.h[0] - p.h[0], q.h[1] - p.h[1], q.h[2] - p.h[2]), w0 = p.d, w1 = q.d, S;
    if (u < 1e-4) { S = Math.log(w1 / w0); return { L: Math.abs(S) / ro + 0.6, al: function (t) { return [t, w0 * Math.exp(S * t)]; } }; }
    function b(i) { var w = i ? w1 : w0; return (w1 * w1 - w0 * w0 + (i ? -1 : 1) * Math.pow(ro, 4) * u * u) / (2 * w * ro * ro * u); } function rr(i) { var x = b(i); return Math.log(-x + Math.sqrt(x * x + 1)); }
    var r0 = rr(0), r1 = rr(1); S = (r1 - r0) / ro; return { L: S, al: function (t) { var x = ro * S * t + r0; return [sin((w0 / (ro * ro) * Math.cosh(r0) * Math.tanh(x) - w0 / (ro * ro) * Math.sinh(r0)) / u, 0, 1), w0 * Math.cosh(r0) / Math.cosh(x)]; } };
  }
  function git(i, hemen) {
    i = sin(i, 0, DR.length - 1); if (harita) haritaKapat(); if (i === simdi && kd1 && !hemen) return; var e = DR[simdi], d = DR[i]; if (kd1) { onceki = e.id; if (e.git) e.git(); } e.tam = 0;
    simdi = i; elde = 0; mesaj = ""; ayrAcik = 0; C.egim = 0; C.kay = 0; C.sap = 0; C.kalan = 0; C.titre = 0; C.iz(0, null); C.iz(1, null); G.top.visible = false; surukle = null; d.dokundu = d.dokundu || 0; if (d.gel) d.gel(); C.dolu(0); hedef();
    if (!kd1 || hemen || az) { kd1 = kamHal(d); DUZ.forEach(function (k) { A[k] = X[k].slice(); }); TEK.forEach(function (k) { A[k] = X[k] || 0; }); yol = null; }
    else { var q = kamHal(d), z = zoomYolu(kd1, q), da = ((q.a - kd1.a) % 360 + 540) % 360 - 180; yol = { p: { h: kd1.h.slice(), d: kd1.d, a: kd1.a, e: kd1.e, ac: kd1.ac }, q: q, da: da, z: z, t: 0, T: sin(z.L * 0.52, 1.2, 3.4) }; }
    uyan = C.t + 1; kaydet(); yaz();
  }
  function kamera(dt) {
    if (yol) { yol.t += dt / yol.T; var t = Math.min(1, yol.t), k = t * t * t * (t * (t * 6 - 15) + 10), v = yol.z.al(k), p = yol.p, q = yol.q, i; for (i = 0; i < 3; i++) kd1.h[i] = p.h[i] + (q.h[i] - p.h[i]) * v[0]; kd1.d = v[1]; kd1.a = p.a + yol.da * k; kd1.e = p.e + (q.e - p.e) * k; kd1.ac = p.ac + (q.ac - p.ac) * k; if (t >= 1) { yol = null; tutKoy(); } }
    else if (DR[simdi].aci) { var ha = DR[simdi].kam.a + DR[simdi].aci(); if (Math.abs(ha - kd1.a) > 0.02) { kd1.a += (ha - kd1.a) * Math.min(1, dt * 10); C.bz = 1; } }
  }
  function kur(o, w, h) {
    var a = o.a * RD, e = o.e * RD, d = o.d, x = o.h[0], y = o.h[1], z = o.h[2]; kam.aspect = w / h; kam.near = d * 0.035; kam.far = Math.max(60, d * 6); kam.position.set(x + d * Math.cos(e) * Math.cos(a), y + d * Math.sin(e), z + d * Math.cos(e) * Math.sin(a)); kam.lookAt(x, y, z); if (o.roll) kam.rotateZ(-o.roll * RD); kam.updateProjectionMatrix(); kam.updateMatrixWorld(); sa.position.copy(kam.position);
    gun.target.position.set(x, y, z); gun.position.set(x - 0.4 * d * 2.5, y + 0.9 * d * 2.5, z + 0.55 * d * 2.5); ar.target.position.set(x, y, z); ar.position.set(x + 1.2 * d, y + 0.8 * d, z - 1.6 * d); var q = d > 15 ? 13 : Math.min(4.6, d * 0.62), c = gun.shadow.camera; c.left = c.bottom = -q; c.right = c.top = q; c.near = d * 0.02; c.far = d * 6; c.updateProjectionMatrix(); gun.shadow.normalBias = q * 0.004; gun.shadow.bias = -0.0004;
    zu.uMer.value.set(x, y, z); zu.uCap.value = d > 15 ? 13 : Math.max(2.5, d * 0.7);
  }

  /* ---- yazılar ---- */
  var ayrAcik = 0, JEST = { yatay: "M3 12h18M7 7.5 2.5 12 7 16.5M17 7.5l4.5 4.5-4.5 4.5", dikey: "M12 3v18M7.5 7 12 2.5 16.5 7M7.5 17l4.5 4.5 4.5-4.5", tur: "M20 12a8 8 0 1 1-2.6-5.9M18 1.8v4.6h-4.6", bas: "M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0" }, sonD = null;
  function koy(i, t) { var e = el(i); if (e.textContent !== t) e.textContent = t; }
  function yaz() {
    var d = DR[simdi]; B.style.setProperty("--z", harita ? "#2a2020" : KOYUTON(d.renk));
    if (harita) { koy("soz", "Nereye girelim?"); koy("bilgi", "Sarı enerjinin, mavi bilginin, kırmızı atışın yolu."); koy("deger", ""); }
    else { koy("soz", d.soz); koy("bilgi", ayrAcik ? "" : d.bilgi); koy("deger", ayrAcik || !d.deger ? "" : d.deger()); }
    var gv = !harita && !ayrAcik && (d.gorev || mesaj); el("gorev").hidden = !gv; el("dolu").style.display = d.gorev ? "" : "none"; koy("hedef", gv ? mesaj || d.gorev : "");
    el("ayrinti").hidden = harita || !ayrAcik; koy("ayrinti", d.ayr); el("ayr").hidden = !!harita; el("ayr").setAttribute("aria-expanded", !!ayrAcik); koy("ayr", ayrAcik ? "Kapat" : "Ayrıntı");
    el("oyna").hidden = harita || ayrAcik || !d.dugme; koy("oyna", d.dugme || ""); el("secenek").hidden = harita || ayrAcik || !d.secenek; if (d.secenek) koy("secenek", d.secenek());
    var kl = !harita && !ayrAcik && d.kol; el("ayar").hidden = !kl; if (kl) { var g = el("kol"); g.min = kl.min; g.max = kl.max; g.step = kl.adim; if (+g.value !== d.kolu()) g.value = d.kolu(); g.style.setProperty("--n", (d.kolu() - kl.min) / (kl.max - kl.min)); koy("ayarad", kl.ad); }
    el("onceki").disabled = simdi === 0; el("ileri").disabled = simdi === DR.length - 1; el("harita").setAttribute("aria-pressed", !!harita); koy("harita", harita ? "Kapat" : "Harita"); el("olcek").hidden = !!harita; uyan = Math.max(uyan, C.t + 0.4);
  }
  function degerYaz() { var d = DR[simdi]; if (!harita && !ayrAcik && d.deger) koy("deger", d.deger()); }
  function olcek() { var pm = HH / (2 * kd1.d * Math.tan(15 * RD)) * 4 / 1000, b = [2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1], i; for (i = 0; i < b.length - 1 && b[i] * pm > 92; i++); var L = b[i], o = el("olcek"); o.firstChild.style.width = Math.max(8, L * pm).toFixed(0) + "px"; var t = L >= 1000 ? f(L / 1000) + " m" : L >= 10 ? f(L / 10) + " cm" : f(L, L < 1 ? 1 : 0) + " mm", y = DR[simdi].yavas; if (y && !yol) t += ", " + y; if (o.lastChild.textContent !== t) o.lastChild.textContent = t; }

  /* ---- el hareketi ---- */
  var surukle = null, P = new T.Vector3(), isin = new T.Raycaster(), pl = new T.Plane(), tutE = el("tut"), sonGir = 0;
  function ekran(p) { P.set(p[0], p[1], p[2]).project(kam); return [(P.x + 1) / 2 * W, (1 - P.y) / 2 * HH]; }
  function tutKoy() { var d = DR[simdi], v = d.jest && d.tut && !d.dokundu && !yol && !harita; tutE.hidden = !v; if (!v) return; if (tutE.dataset.j !== d.jest) { tutE.dataset.j = d.jest; tutE.className = d.jest; tutE.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + JEST[d.jest] + '"/></svg>'; } var q = ekran(d.tut()); tutE.style.transform = "translate(" + sin(q[0], 40, W - 40).toFixed(1) + "px," + sin(q[1], 40, HH - 40).toFixed(1) + "px)"; }
  function aciOku(d, x, y) { var m = d.merkez(); isin.setFromCamera({ x: x / W * 2 - 1, y: 1 - y / HH * 2 }, kam); var ez = d.eksen === "z"; pl.setFromNormalAndCoplanarPoint(new T.Vector3(0, ez ? 0 : 1, ez ? 1 : 0), new T.Vector3(m[0], m[1], m[2])); if (!isin.ray.intersectPlane(pl, P)) return null; return ez ? Math.atan2(P.y - m[1], P.x - m[0]) : Math.atan2(-(P.z - m[2]), P.x - m[0]); }
  function yerel(e) { var q = film.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top]; }
  function dok() { var d = DR[simdi]; elde = 1; sonGir = uyan = C.t; uyan += 0.5; if (!d.dokundu) { d.dokundu = 1; tutKoy(); } }
  film.addEventListener("pointerdown", function (e) { if (yol || harita || surukle || e.button) return; var d = DR[simdi], q = yerel(e); film.setPointerCapture(e.pointerId); surukle = { id: e.pointerId, x: q[0], y: q[1], t: performance.now(), a: d.merkez ? aciOku(d, q[0], q[1]) : 0 }; dok(); if (d.bas) d.bas(); });
  film.addEventListener("pointermove", function (e) { var u = surukle, d = DR[simdi]; if (!u || e.pointerId !== u.id) return; var q = yerel(e), n = Math.min(W, HH), t = performance.now(), a = d.merkez ? aciOku(d, q[0], q[1]) : 0, da = 0; if (d.merkez && a != null && u.a != null) { da = a - u.a; da = (da + 3 * PI) % (2 * PI) - PI; } if (d.sur) d.sur((q[0] - u.x) / n, (u.y - q[1]) / n, da, (t - u.t) / 1000); u.x = q[0]; u.y = q[1]; u.a = a; u.t = t; dok(); });
  function birak(e) { if (!surukle || e.pointerId !== surukle.id) return; surukle = null; if (DR[simdi].birak) DR[simdi].birak(); dok(); }
  film.addEventListener("pointerup", birak); film.addEventListener("pointercancel", birak);
  var kilit = 0, topla = 0;
  window.addEventListener("wheel", function (e) { if (harita || e.ctrlKey) return; var y = el("ayrinti"); if (!y.hidden && y.contains(e.target) && y.scrollHeight > y.clientHeight) return; var t = performance.now(); if (t - kilit < 950) { kilit = Math.max(kilit, t - 700); return; } topla = t - (window.kesitT || 0) > 250 ? e.deltaY : topla + e.deltaY; window.kesitT = t; if (Math.abs(topla) > 40) { kilit = t; git(simdi + (topla > 0 ? 1 : -1)); topla = 0; } }, { passive: true });
  function oyna() { var d = DR[simdi]; if (yol || !d.dugme) return; elde = 1; d.tam = 0; C.dolu(d.id === "kapak" && d.tur ? 0.5 : 0); d.oyna(); dok(); }
  window.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key, h = e.target, d = DR[simdi];
    if (k === "Escape" && harita) { haritaKapat(); el("harita").focus(); return; } if (harita || (h && h.id === "kol")) return;
    if (k === "ArrowDown" || k === "PageDown") { e.preventDefault(); git(simdi + 1); } else if (k === "ArrowUp" || k === "PageUp") { e.preventDefault(); git(simdi - 1); }
    else if ((k === "ArrowLeft" || k === "ArrowRight") && !yol && d.tus) { e.preventDefault(); d.tus(k === "ArrowRight" ? 1 : -1); dok(); } else if ((k === " " || k === "Enter") && h === film) { e.preventDefault(); if (e.repeat || yol) return; if (d.dugme) oyna(); else if (d.id === "kesici") { d.cevir(); dok(); } }
  });
  el("onceki").onclick = function () { git(simdi - 1); }; el("ileri").onclick = function () { var f = function () { git(simdi + 1); }; if (DR[simdi].id === "tel") KAPI.son(f); else f(); }; el("oyna").onclick = oyna;
  el("secenek").onclick = function () { if (!DR[simdi].o) tin("sec"); DR[simdi].sec(); dok(); }; el("ayr").onclick = function () { ayrAcik = !ayrAcik; yaz(); }; el("kol").oninput = function () { var d = DR[simdi]; d.kolu(+this.value); d.tam = 0; mesaj = ""; dok(); yaz(); };

  /* ---- harita: robotun ve modülün kesiti, çevresinde duraklar ---- */
  var harita = 0, sonOdak = null;
  function fotograf(w, h, o, ayar) {
    var po = r.getPixelRatio(), c = document.createElement("canvas"), oy = A.yon, yedek = JSON.stringify(A), sx = X, dp = Math.min(2, window.devicePixelRatio || 1); X = bos(); ayar(X); DUZ.forEach(function (k) { A[k] = X[k].slice(); }); TEK.forEach(function (k) { A[k] = X[k] || 0; }); uygula(0); r.setPixelRatio(1); r.setSize(w * dp, h * dp, false); son.boyut(w * dp | 0, h * dp | 0); kur(o, w, h); r.shadowMap.needsUpdate = true; sa.userData.u.uG.value = 0.25; son.ciz(s, kam, o.d, 0, o.d * 0.05); sa.userData.u.uG.value = 1; c.width = w * dp; c.height = h * dp; c.getContext("2d").drawImage(film, 0, 0, c.width, c.height); c.style.width = w + "px"; c.style.height = h + "px";
    var yr = function (p) { return ekranB(p, w, h); }, nk = o.n.map(yr); A = JSON.parse(yedek); X = sx; r.setPixelRatio(po); boyut(); return { c: c, n: nk };
  }
  function ekranB(p, w, h) { P.set(p[0], p[1], p[2]).project(kam); return [(P.x + 1) / 2 * w, (1 - P.y) / 2 * h]; }
  var ROB = ["robot", "aku", "kesici", "pdh", "can", "kp", "volan", "kapak", "kosu", "sonuc"], RENK = { e: "#fbbf24", b: "#5190d6", a: "#ea6565" };
  function haritaAc() {
    if (yol) { kamera(9); } harita = 1; B.classList.add("haritada"); tutE.hidden = true; yaz(); var k = el("noktalar"), sv = el("cizgiler"); k.hidden = false; k.innerHTML = ""; W = cam.clientWidth; HH = cam.clientHeight; var yan = W > HH * 1.7, gz = W < 700 || HH < 420 ? 106 : 146, sat = "", ic = [DR.filter(function (d) { return ROB.indexOf(d.id) >= 0; }), DR.filter(function (d) { return ROB.indexOf(d.id) < 0; })];
    ic.forEach(function (L, n) {
      var x0 = yan ? n * W / 2 : 0, y0 = yan ? 0 : n * HH * 0.47, w = yan ? W / 2 : W, h = yan ? HH : HH * (n ? 0.53 : 0.47), iw = Math.floor(w - 2 * gz - 2 * (w > 500 ? 40 : 14)), ix = x0 + (w - iw) / 2, ih = Math.floor(Math.min(h - 10, iw * 1.5)), iy = y0 + (h - ih) / 2, pt = L.map(function (d) { return d.nokta || d.kam.h; });
      var en = iw / ih, uz = function (d) { return d * Math.max(1, 1.25 / en); };
      var g = fotograf(iw, ih, n ? { h: MW(-32, 42, 0), d: uz(1.42), a: 84, e: 13, n: pt } : { h: [-0.02, 1.25, 0], d: uz(7.4), a: 72, e: 20, n: pt }, n ? function (X) { var z = G.yer.z + 10.4 * 0.004; X.robot = X.kasa = X.motor = [0, 0, -1, z]; X.SOL = 0.92; } : function (X) { X.robot = [0, 0, -1, 0.52]; });
      g.c.style.left = ix + "px"; g.c.style.top = iy + "px"; k.appendChild(g.c); var sr = L.map(function (d, i) { return { d: d, x: ix + g.n[i][0], y: iy + g.n[i][1] }; }).sort(function (a, b) { return a.x - b.x; }), yr = Math.ceil(sr.length / 2);
      [sr.slice(0, yr), sr.slice(yr)].forEach(function (T2, sg) { T2.sort(function (a, b) { return a.y - b.y; }); var ad = Math.min(62, (h - 6) / T2.length), bs = y0 + (h - ad * T2.length) / 2; T2.forEach(function (q, j) {
        var b = document.createElement("button"), by = bs + ad * j + (ad - 44) / 2, bx = sg ? x0 + w - gz - 4 : x0 + 4, i = DR.indexOf(q.d); b.type = "button"; b.textContent = q.d.ad; b.style.cssText = "left:" + bx + "px;top:" + by + "px;width:" + gz + "px"; if (bitti[q.d.id]) { b.className = "oldu"; b.setAttribute("aria-label", q.d.ad + ", tamamlandı"); } if (i === simdi) { b.className = "simdi"; b.setAttribute("aria-current", "true"); } b.dataset.i = i; b.onclick = function () { var h = +this.dataset.i; haritaKapat(); git(h); film.focus({ preventScroll: true }); }; k.appendChild(b);
        var ex = sg ? bx : bx + gz, r2 = RENK[q.d.yol]; sat += '<path d="M' + ex + " " + (by + 22) + "L" + q.x.toFixed(1) + " " + q.y.toFixed(1) + '" fill="none" stroke="' + r2 + '"/><circle cx="' + q.x.toFixed(1) + '" cy="' + q.y.toFixed(1) + '" r="4.5" fill="' + r2 + '" stroke="none"/>'; }); });
    });
    sv.innerHTML = sat; var od = k.querySelector(".simdi"); if (od) od.focus({ preventScroll: true });
  }
  function haritaKapat() { if (!harita) return; harita = 0; B.classList.remove("haritada"); el("noktalar").hidden = true; el("noktalar").innerHTML = ""; el("cizgiler").innerHTML = ""; boyut(); hedef(); yaz(); tutKoy(); uyan = C.t + 0.5; }
  el("harita").onclick = function () { if (harita) haritaKapat(); else haritaAc(); };

  /* ---- boyut ve döngü ---- */
  var oranP = Math.min(2, window.devicePixelRatio || 1), sure = [], uyan = 0, kare = 0, sonT = 0, hazir = 0;
  function boyut() { W = Math.max(1, cam.clientWidth); HH = Math.max(1, cam.clientHeight); var en = Math.min(oranP, Math.sqrt(2.9e6 / (W * HH))); r.setPixelRatio(en); r.setSize(W, HH, false); son.boyut(Math.floor(W * en), Math.floor(HH * en)); }
  function yenile() { if (harita) { haritaAc(); return; } boyut(); if (kd1 && !yol) { var a = kd1.a; kd1 = kamHal(DR[simdi]); if (DR[simdi].aci) kd1.a = a; } else if (yol) yol.q = kamHal(DR[simdi]); uyan = C.t + 0.5; tutKoy(); }
  window.addEventListener("resize", yenile);
  var rk = new T.Color();
  function dongu(t) {
    requestAnimationFrame(dongu); var gc = Math.min(0.05, (t - sonT) / 1000), ham = t - sonT; sonT = t; if (harita || !kd1 || document.hidden) return; C.t += gc; C.bz = 0; var d = DR[simdi]; kamera(gc); if (d.adim && !yol) d.adim(gc); hedef(); var fr = yaklas(1 - Math.exp(-gc * (yol ? 5 : 20)));
    /* kendi kendine akan yük: kullanıcı yarım dakika dokunmazsa durur */
    var akis = !az && (X.anaAk > 0.05 || X.motAk > 0.05) && C.t - sonGir < 30, canli = yol || fr > 0.0015 || C.t < uyan || akis || (C.bz && (C.t - sonGir < 45 || d.t != null)); if (!canli) return;
    uygula(gc); kd1.roll = yol ? 0 : (kd1.roll || 0) + (C.egim - (kd1.roll || 0)) * Math.min(1, gc * 6); kur(kd1, W, HH); rk.copy(GORUNTU.lin(d.renk)); sa.userData.u.uR.value.lerp(rk, Math.min(1, gc * 3)); zu.uR.value.copy(sa.userData.u.uR.value); if (++kare % 2 || kd1.d < 2) r.shadowMap.needsUpdate = true;
    son.ciz(s, kam, kd1.d * 0.985, X.merceksiz ? 0 : kd1.ac, kd1.d * 0.05); degerYaz(); olcek(); if (!d.dokundu) tutKoy();
    if (!hazir) { hazir = 1; B.classList.add("hazir"); } if (ham < 200) { sure.push(ham); if (sure.length > 45) { sure.sort(function (a, b) { return a - b; }); var o = sure[30]; sure = []; if (o > 24 && oranP > 0.85) { oranP = Math.max(0.85, oranP * 0.82); boyut(); } } }
  }
  boyut(); var bs = 0; DR.forEach(function (d, i) { if (K && K.son === d.id) bs = i; }); var ad = location.hash.slice(1); DR.forEach(function (d, i) { if (d.id === ad) bs = i; }); simdi = bs; git(bs, 1); window.KESIT = { DR: DR, C: C, git: git, hal: function () { return { i: simdi, id: DR[simdi].id, yol: !!yol, W: W, H: HH, oran: r.getPixelRatio(), kare: kare, bitti: bitti }; }, ekran: ekran };
  requestAnimationFrame(function (t) { sonT = t; dongu(t); });
})();
