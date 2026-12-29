/* Kurma tezgâhı: parçayı koy, kabloyu çek, devre canlıdır. Hesap hesap.js'te, ip kablo.js'te. */
(function () {
  "use strict";
  var T = THREE, H = HESAP, P = PARCALAR, E = EP, AK = "ep-sim-tezgah", $ = function (i) { return document.getElementById(i); }, cv = $("pano"), r;
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { document.body.classList.add("yok"); $("cumle").textContent = "Bu tarayıcıda 3B çizim (WebGL) kapalı."; return; }
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.5; r.shadowMap.enabled = !window.HAFIF; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  var sahne = new T.Scene(), kam = new T.PerspectiveCamera(26, 1, 1, 120), gun = new T.DirectionalLight(0xffffff, 1.7), dunya = new T.Group(); kam.layers.enable(1); sahne.environment = ISIK(r); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); gun.shadow.radius = 5; gun.shadow.normalBias = 0.03; gun.position.set(-6, 15, -3); (function (c) { c.left = c.bottom = -11; c.right = c.top = 11; c.near = 1; c.far = 40; })(gun.shadow.camera); sahne.add(gun, gun.target, dunya);

  /* ===== Durum ===== */
  var K = {}; try { K = JSON.parse(localStorage.getItem(AK)) || {}; } catch (e) { K = {}; }
  var D = { parca: [], kablo: [], olcer: null }, N = {}, ip = {}, gorev = typeof K.gorev === "number" ? K.gorev : 0, bitti = K.bitti || {}, sesli = K.ses !== false, awg = 6, komut = { etkin: false, gaz: 1 }, geri = [], secili = null, el = null, imlec = null, basili = null, dik = false, W = 1, HH = 1, kirli = 3, golge = true, sayac = 0, bosa = 0, sozBit = 0, ipucuBit = 0, gecis = 0, vurgu = null, ucusta = 0;
  var YER = { aku: [-7.9, 2.9], ana: [-7.5, -2.7], pdh: [-2.3, -2.1], core: [-1, 2.75], rsl: [2.6, -1.0], radyo: [3.7, 1.9], kraken: [7.4, -2.5], spark: [4.5, -4.2], neo: [7.4, 2.3], olcer: [-4.7, 3.1], anahtar: [4.7, 4.3], direnc: [4.6, -1.3] };
  var YERD = { aku: [-3.5, -6.3], ana: [0.6, -6.9], pdh: [0.9, -3.2], core: [-2.7, 1.2], rsl: [0.9, 1.9], radyo: [3.6, 1.5], kraken: [3.4, 4.7], spark: [-3.3, 5.0], neo: [0.4, 5.6], olcer: [-3.9, 7.0], anahtar: [3, 7.2], direnc: [0.9, -0.4] };
  function en() { return dik ? [10.8, 17.2] : [19.4, 11.4]; }

  /* ===== Pano ===== */
  var panoG = new T.Group(); dunya.add(panoG);
  function panoKur() {
    var o = en(), g = Parts.box(o[0], 0.3, o[1], E.mat(window.KOYU ? "#5b5552" : "#cfc9c5", { roughness: 0.85 }), 0.06), n = [], x, z, d = new T.Object3D(); while (panoG.children.length) panoG.remove(panoG.children[0]); g.position.y = -0.3; g.receiveShadow = true; g.castShadow = false; panoG.add(g);
    var ax = Math.floor((o[0] / 2 - 0.4) / 0.7), az = Math.floor((o[1] / 2 - 0.4) / 0.7); for (x = -ax; x <= ax; x++) for (z = -az; z <= az; z++) n.push([x * 0.7, z * 0.7]); var im = new T.InstancedMesh(new T.CircleGeometry(0.055, 12).rotateX(-Math.PI / 2), E.mat("#9d9591"), n.length); n.forEach(function (p, i) { d.position.set(p[0], 0.004, p[1]); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); panoG.add(im);
  }

  /* ===== Tanecikler: akım, duman, kıvılcım, halkalar ===== */
  var AKIM = 520, boncuk = new T.InstancedMesh(new T.SphereGeometry(1, 16, 12), new T.MeshBasicMaterial({ color: E.col("#fbbf24"), toneMapped: false }), AKIM), tan = [], dum = new T.InstancedMesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({ map: (function () { var c = document.createElement("canvas"), x = c.getContext("2d"), g; c.width = c.height = 64; g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, "rgba(92,84,82,.6)"); g.addColorStop(0.5, "rgba(92,84,82,.3)"); g.addColorStop(1, "rgba(92,84,82,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })(), transparent: true, depthWrite: false, toneMapped: false }), 90), kiv = new T.InstancedMesh(new T.SphereGeometry(1, 6, 5), new T.MeshBasicMaterial({ color: E.col("#fbbf24"), toneMapped: false }), 90), sifir = new T.Object3D(), gv = new T.Vector3();
  [boncuk, dum, kiv].forEach(function (m) { m.frustumCulled = false; m.count = 0; dunya.add(m); });
  var halka = [], hm = new T.MeshBasicMaterial({ color: E.col("#c23a31"), toneMapped: false }); for (var q = 0; q < 44; q++) { var h_ = new T.Mesh(new T.TorusGeometry(0.33, 0.045, 8, 32).rotateX(Math.PI / 2), hm); h_.visible = false; dunya.add(h_); halka.push(h_); }
  function tane(tur, p, n) { if (E.calm && tur === "kiv") n = 2; for (var i = 0; i < n && tan.length < 160; i++) { var a = Math.random() * 6.3, k = tur === "kiv"; tan.push({ t: tur, x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * (k ? 1.8 : 0.12) * Math.random(), vy: k ? 1.5 + Math.random() * 2.5 : 0.7 + Math.random() * 0.4, vz: Math.sin(a) * (k ? 1.8 : 0.12) * Math.random(), o: 0, son: k ? 0.5 + Math.random() * 0.3 : 1.5 + Math.random() }); } }

  /* ===== Parça ve kablo görselleri ===== */
  function bul(id) { return D.parca.filter(function (p) { return p.id === id; })[0]; }
  function ucBilgi(u) { var n = N[H.kimin(u)]; return n && n.uc[H.tur(u)]; }
  function ucYer(u, v) { var p = bul(H.kimin(u)), b = ucBilgi(u); return (v || new T.Vector3()).set(p.x + b.p[0], b.p[1], p.z + b.p[2]); }
  function gorselKoy(p) { var n = P.YAP[p.tur](); n.g.position.set(p.x, 0, p.z); n.dus = E.calm ? 0 : 0.9; dunya.add(n.g); N[p.id] = n; }
  function gorselAt(id) { if (N[id]) { dunya.remove(N[id].g); delete N[id]; } }
  var DAMAR = { can: [E.C.amber, "#5f9a77"], eth: [E.C.blue], faz: ["#c23a31", "#1c1818", "#f5f4f4"], sin: ["#9fc5ad"] }, KALIN = { 6: 0.13, 12: 0.088, 14: 0.075, 18: 0.056 };
  function ipYap(tip, g, kutup) { var o = new KABLO.Ip(tip === "guc" ? [kutup === "-" ? "#1c1818" : "#c23a31"] : DAMAR[tip], tip === "guc" ? KALIN[g] : tip === "eth" ? 0.075 : tip === "faz" ? 0.13 : tip === "sin" ? 0.056 : 0.085); dunya.add(o.g); return o; }
  function ipUc(k) { var i = ip[k.id], a = ucYer(k.a), b = ucYer(k.b), da = ucBilgi(k.a).d, db = ucBilgi(k.b).d; i.uc([a.x, a.y, a.z], da, [b.x, b.y, b.z], db); k.uz = i.boy * 0.1; /* 1 birim = 10 cm */ }
  function ipKoy(k, var_) { var i = ip[k.id] = var_ || ipYap(k.tip, k.awg, k.renk); ipUc(k); if (!var_) { i.yan = (parseInt(k.id.slice(1), 10) % 3) - 1; i.ser(); } i.kopuk = !!k.koptu; i.faz = 0; }
  function kutular() { return D.parca.map(function (p) { var k = N[p.id].kutu; return [p.x - k[0] / 2, p.x + k[0] / 2, k[1], p.z - k[2] / 2, p.z + k[2] / 2]; }).concat(D.olcer ? [[D.olcer.x - 1, D.olcer.x + 1, 0.45, D.olcer.z - 1.45, D.olcer.z + 1.45]] : []); }

  /* ===== Multimetre ===== */
  var M = null, pr = {}, tel = {};
  function olcerKoy(o) { D.olcer = o; M = P.olcer(); M.g.position.set(o.x, 0, o.z); dunya.add(M.g); M.cevir(o.kip); ["r", "k"].forEach(function (c) { pr[c] = P.prob(c === "r" ? "#c23a31" : "#1c1818"); dunya.add(pr[c]); tel[c] = new KABLO.Ip([c === "r" ? "#c23a31" : "#1c1818"], 0.05); dunya.add(tel[c].g); probYer(c); tel[c].ser(); }); }
  function olcerAt() { if (!M) return; dunya.remove(M.g); ["r", "k"].forEach(function (c) { dunya.remove(pr[c]); tel[c].at(); }); M = null; pr = {}; tel = {}; D.olcer = null; }
  function probYer(c, hava) { /* uçta eğik durur, boştayken panoda yatar */
    var o = D.olcer, g = pr[c], u = o[c], v; if (hava) { g.position.copy(hava); g.rotation.set(-0.5, 0, c === "r" ? -0.35 : 0.35); } else if (u) { ucYer(u, g.position); g.position.y += 0.02; g.rotation.set(-0.5, 0, c === "r" ? -0.35 : 0.35); } else { v = o[c + "y"] || [o.x + (dik ? 1 : -1) * (c === "r" ? 1.35 : dik ? 2 : 1.75), o.z + 0.9]; g.position.set(v[0], 0.16, v[1]); g.rotation.set(-Math.PI / 2, 0, 0); }
    g.updateMatrixWorld(true); var f = M.fis[c], a = [o.x + f[0], f[1], o.z + f[2]], b = new T.Vector3(0, g.userData.kuyruk, 0).applyMatrix4(g.matrixWorld), d = new T.Vector3(0, 1, 0).transformDirection(g.matrixWorld); tel[c].uc(a, [0, 0.5, 0.8], [b.x, b.y, b.z], [d.x, d.y, d.z]); tel[c].boy += 0.8;
  }
  function okuma(o) { /* küçük ekranda aletin rakamı okunmaz: yanına büyüğü */ var e = $("okuma"), s; e.hidden = !o.yazi || W >= 901 && HH > 480; if (e.hidden) return; s = ekran(new T.Vector3(o.x, 0.5, o.z - 1.9)); e.textContent = o.yazi; e.style.transform = "translate(" + Math.max(60, Math.min(W - 60, s[0])).toFixed(0) + "px," + Math.max(kutu[1] + 16, Math.min(kutu[1] + kutu[3] - 16, s[1])).toFixed(0) + "px) translate(-50%,-50%)"; }
  function olcYaz() {
    if (!M) { $("okuma").hidden = true; return SES.bip(false); } var o = D.olcer, x = H.olc(D, o.kip, o.r, o.k), t = x == null ? "- - -" : x === "canli" ? "CANLI" : x === Infinity ? "OL" : o.kip === "ohm" ? (x < 1 ? (x * 1000).toFixed(0) + " mΩ" : x < 1000 ? x.toFixed(1).replace(".", ",") + " Ω" : (x / 1000).toFixed(0) + " kΩ") : (Math.abs(x) < 0.005 ? 0 : x).toFixed(2).replace(".", ",").replace("-", "−") + " V";
    if (M.yaz(t, o.kip)) kirli = 2; SES.bip(o.kip === "ohm" && typeof x === "number" && x < 5); o.yazi = x == null ? "" : t; okuma(o); 
  }

  /* ===== Kayıt, geri alma ===== */
  function foto() { return JSON.stringify({ dik: dik, parca: D.parca.map(function (p) { var o = { id: p.id, tur: p.tur, x: p.x, z: p.z, oto: p.oto }; ["hal", "acik", "sinir", "yanik", "frenS"].forEach(function (k) { if (p[k] != null) o[k] = p[k]; }); if (p.kesici) o.A = p.kesici.map(function (c) { return c.A; }); return o; }), kablo: D.kablo.map(function (k) { return { id: k.id, a: k.a, b: k.b, tip: k.tip, awg: k.awg, uz: k.uz, renk: k.renk, gizli: k.gizli, kisa: k.kisa, gevsek: k.gevsek, eridi: k.eridi, koptu: k.koptu }; }), olcer: D.olcer && { x: D.olcer.x, z: D.olcer.z, kip: D.olcer.kip, r: D.olcer.r, k: D.olcer.k } }); }
  function bosalt() { D.parca.forEach(function (p) { gorselAt(p.id); }); D.kablo.forEach(function (k) { ip[k.id].at(); }); ip = {}; olcerAt(); D.parca = []; D.kablo = []; D.v = null; D.bagli = D.etkin = false; secili = null; vurgu = null; }
  function yukle(s, eskiVar) {
    var o = JSON.parse(s), eski = {}; D.parca.forEach(function (p) { eski[p.id] = p; }); bosalt(); o.parca.forEach(function (x) { if (!P.YAP[x.tur]) return; var p = H.parca(x.id, x.tur, x); if (x.A) { p.kesici.forEach(function (c, i) { c.A = x.A[i] || 0; }); delete p.A; } var e = eskiVar && eski[x.id]; if (e) ["w", "sure", "calisiyor"].forEach(function (k) { if (e[k] != null) p[k] = e[k]; }); D.parca.push(p); gorselKoy(p); N[p.id].dus = 0; });
    o.kablo.forEach(function (x) { if (!ucBilgi(x.a) || !ucBilgi(x.b)) return; var k = H.kablo(x.id, x.a, x.b, x.tip, x.awg, x.uz); k.renk = x.renk; k.gizli = x.gizli; k.kisa = x.kisa; k.gevsek = x.gevsek; k.eridi = x.eridi; k.koptu = x.koptu; k.kopuk = x.gizli || x.koptu; D.kablo.push(k); ipKoy(k); sayac = Math.max(sayac, parseInt(k.id.slice(1), 10) + 1); }); if (o.olcer) olcerKoy(o.olcer); if (o.dik !== dik) dizYon(); otur(40); degisti();
  }
  function sakla() { geri.push(foto()); if (geri.length > 60) geri.shift(); $("geri").disabled = false; }
  function kaydet() { try { localStorage.setItem(AK, JSON.stringify({ dis: foto(), gorev: gorev, bitti: bitti, ses: sesli })); } catch (e) { /* kayıt kapalıysa oyun yine çalışır */ } }
  function degisti() { kirli = 4; golge = true; rafYaz(); $("surus").hidden = !GOREV.var_(D, "core"); if (!GOREV.var_(D, "aku")) $("gosterge").hidden = true; kaydet(); }
  function otur(n) { /* ipler yerleşmiş olarak başlasın */ var k = kutular(); for (var i = 0; i < n; i++) D.kablo.forEach(function (w) { ip[w.id].adim(k); }); D.kablo.forEach(function (w) { ip[w.id].ciz(); }); }

  /* ===== Yerleşim ===== */
  function olcu(t) { return t === "olcer" ? [2, 0.5, 2.9] : { aku: [2.8, 1, 2.2], ana: [2.8, 1, 1.2], pdh: [6.4, 1, 3.6], core: [4.9, 1, 3.4], radyo: [1.8, 1, 2], rsl: [1.3, 1, 2], spark: [3, 1, 2], kraken: [3.1, 1, 2.5], neo: [3.1, 1, 2.5], anahtar: [2.1, 1, 2.3], direnc: [1.3, 1, 1.7] }[t]; }
  function kay(t) { return t === "radyo" || t === "rsl" ? [0, 0.35] : t === "kraken" || t === "neo" ? [0.05, 0] : t === "core" ? [0.25, 0] : t === "anahtar" || t === "direnc" ? [0, 0.3] : [0, 0]; } /* uçlarla birlikte kaplanan kutunun ortası */
  function sigar(t, x, z, haric) { var o = en(), a = olcu(t), s = kay(t), hep = D.parca.map(function (p) { return [p.id, p.tur, p.x, p.z]; }); if (D.olcer) hep.push(["olcer", "olcer", D.olcer.x, D.olcer.z]); if (Math.abs(x + s[0]) + a[0] / 2 > o[0] / 2 - 0.1 || Math.abs(z + s[1]) + a[2] / 2 > o[1] / 2 - 0.1) return false; return hep.every(function (p) { if (p[0] === haric) return true; var b = olcu(p[1]), c = kay(p[1]); return Math.abs(x + s[0] - p[2] - c[0]) > (a[0] + b[0]) / 2 - 0.05 || Math.abs(z + s[1] - p[3] - c[1]) > (a[2] + b[2]) / 2 - 0.05; }); }
  function bosYer(t, x, z, haric) { if (sigar(t, x, z, haric)) return [x, z]; var o = en(), iyi = null, en_ = 1e9, i, j; for (i = -o[0] / 2; i <= o[0] / 2; i += 0.3) for (j = -o[1] / 2; j <= o[1] / 2; j += 0.3) { var d = Math.hypot(i - x, j - z); if (d < en_ && sigar(t, i, j, haric)) { en_ = d; iyi = [i, j]; } } return iyi; }
  function dizYon() { /* ekran döndü: elle taşınmamış parçalar yeni yerine geçer, gerisi en yakın boş yere */ var hep = D.parca.slice(), o = D.olcer, Y = dik ? YERD : YER; D.parca = []; D.olcer = null; hep.sort(function (a, b) { return (b.oto ? 1 : 0) - (a.oto ? 1 : 0); }).forEach(function (p) { var h = p.oto ? Y[p.tur] : [p.z, p.x], y = bosYer(p.tur, h[0], h[1]) || h; p.x = y[0]; p.z = y[1]; N[p.id].g.position.set(p.x, 0, p.z); D.parca.push(p); }); if (o) { var y = bosYer("olcer", Y.olcer[0], Y.olcer[1]) || Y.olcer; D.olcer = o; o.x = y[0]; o.z = y[1]; delete o.ry; delete o.ky; M.g.position.set(o.x, 0, o.z); probYer("r"); probYer("k"); } D.kablo.forEach(function (k) { ipUc(k); ip[k.id].ser(); }); }

  /* ===== İşlemler ===== */
  var EN_COK = { aku: 1, ana: 1, pdh: 1, core: 1, radyo: 1, rsl: 1, kraken: 2, spark: 1, neo: 1, olcer: 1, anahtar: 1, direnc: 2 };
  function kac(t) { return t === "olcer" ? (D.olcer ? 1 : 0) : D.parca.filter(function (p) { return p.tur === t; }).length; }
  function koy(t, x, z) {
    if (kac(t) >= EN_COK[t]) return soyle(P.AD[t] + " zaten panoda."); var Y = (dik ? YERD : YER)[t], oto = x == null, y = bosYer(t, oto ? Y[0] : x, oto ? Y[1] : z); if (!y) return soyle("Panoda yer kalmadı."); sakla(); SES.cit(true);
    if (t === "olcer") { olcerKoy({ x: y[0], z: y[1], kip: "v", r: null, k: null }); return degisti(); } var id = t, n = 2; while (bul(id)) id = t + n++; var p = H.parca(id, t, { x: y[0], z: y[1], oto: oto }); if (t === "aku" && H_yorgun()) p.hal = "yorgun"; D.parca.push(p); gorselKoy(p); degisti();
  }
  function H_yorgun() { return !!(GOREV.G[gorev] && GOREV.G[gorev].yorgun); }
  function kaldir(id) { sakla(); if (id === "olcer") { olcerAt(); return degisti(); } D.kablo.slice().forEach(function (k) { if (H.kimin(k.a) === id || H.kimin(k.b) === id) kabloAt(k); }); gorselAt(id); D.parca = D.parca.filter(function (p) { return p.id !== id; }); ["r", "k"].forEach(function (c) { if (D.olcer && D.olcer[c] && H.kimin(D.olcer[c]) === id) { D.olcer[c] = null; probYer(c); } }); secili = null; D.v = null; degisti(); }
  function kabloAt(k) { ip[k.id].at(); delete ip[k.id]; D.kablo = D.kablo.filter(function (x) { return x !== k; }); if (secili && secili.kablo === k) secili = null; }
  function sok(k) { sakla(); if (GOREV.G[gorev] && (GOREV.G[gorev].ariza || GOREV.G[gorev].ara) && !GOREV.arizali(k) && D.kablo.some(GOREV.arizali)) { bosa++; soyle("Bu kablo sağlamdı."); } kabloAt(k); SES.cit(); degisti(); }
  function uygun(a, b) { var x = ucBilgi(a), y = ucBilgi(b); return a !== b && x.tip === y.tip && (x.tip === "guc" ? H.dugum(a) !== H.dugum(b) : H.kimin(a) !== H.kimin(b)) && !D.kablo.some(function (k) { return k.a === a && k.b === b || k.a === b && k.b === a; }) && D.kablo.filter(function (k) { return k.a === b || k.b === b; }).length < (x.tip === "eth" || x.tip === "faz" ? 1 : 3); }
  function bagla(a, b, ipi, g) { sakla(); var t = ucBilgi(a).tip, k = H.kablo("w" + sayac++, a, b, t, t === "guc" ? g || awg : 0, 1); k.renk = ucBilgi(a).kutup; if (ipi) dunya.add(ipi.g); D.kablo.push(k); ipKoy(k, ipi); SES.cit(); var p = ucYer(b); if (t === "guc" && Math.abs((D.v || {})[H.dugum(a)] - (D.v || {})[H.dugum(b)]) > 1) tane("kiv", p, 8); degisti(); return k; }
  function kesiciTak(i, A) { var p = GOREV.var_(D, "pdh"); if (!p) return soyle("Önce PDH’yi panoya koy."); if (i == null) { i = [0, 1, 2, 3, 4, 5].filter(function (n) { return !p.kesici[n].A && GOREV.karsi(D, p.id + ".k" + (n + 1) + "+").length; })[0]; if (i == null) i = [0, 1, 2, 3, 4, 5].filter(function (n) { return !p.kesici[n].A; })[0]; if (i == null) return soyle("Boş kesici yuvası yok."); } sakla(); p.kesici[i] = { A: A, isi: 0, atti: false }; SES.cit(); degisti(); }
  function kabloEkle(x) { var t = ucBilgi(x[0]).tip, k = H.kablo("w" + sayac++, x[0], x[1], t, x[2] || 0, 1); k.renk = ucBilgi(x[0]).kutup; D.kablo.push(k); ipKoy(k); return k; }
  var KUR = { /* görevlerin başlangıç devresi: gorev.js kullanır */
    dik: function () { return dik; },
    koy: function (t, yer) { var Y = dik ? YERD : YER, id = t, n = 2, y, p; while (bul(id)) id = t + n++; y = bosYer(t, Y[yer || t][0], Y[yer || t][1]) || Y[t]; p = H.parca(id, t, { x: y[0], z: y[1], oto: !yer }); D.parca.push(p); gorselKoy(p); N[id].dus = 0; return p; },
    cek: function (a, b, g) { return kabloEkle([a, b, g]); }, sok: function (u) { D.kablo.slice().forEach(function (k) { if (k.a === u || k.b === u) kabloAt(k); }); }
  };
  function tam() { /* hazır devre */
    bosalt(); var Y = dik ? YERD : YER; ["aku", "ana", "pdh", "core", "radyo", "rsl", "kraken"].forEach(function (t) { var p = H.parca(t, t, { x: Y[t][0], z: Y[t][1], oto: true }); D.parca.push(p); gorselKoy(p); N[t].dus = 0; }); var p = bul("pdh"), KN = dik ? [4, 5, 6] : [4, 6, 3]; KN.forEach(function (n, i) { p.kesici[n - 1].A = i < 2 ? 10 : 40; }); bul("ana").acik = true;
    [["aku.+", "ana.1", 6], ["ana.2", "pdh.+", 6], ["aku.-", "pdh.-", 6], ["pdh.k4+", "core.+", 18], ["pdh.k4-", "core.-", 18], ["pdh.k" + KN[1] + "+", "radyo.+", 18], ["pdh.k" + KN[1] + "-", "radyo.-", 18], ["core.r+", "rsl.+", 18], ["core.r-", "rsl.-", 18], ["core.eth", "radyo.eth"], ["core.can", "kraken.can"], ["pdh.k" + KN[2] + "+", "kraken.+", 12], ["pdh.k" + KN[2] + "-", "kraken.-", 12]].forEach(kabloEkle); otur(60);
  }

  /* ===== Söz: ekranda tek cümle ===== */
  var nasilY = "", sonSoz = ""; function yaz(t) { if (t !== sonSoz) { sonSoz = t; $("cumle").textContent = t; } }
  function soyle_(t, sn) { soyle(t, sn); } function soyle(t, sn) { sozBit = performance.now() + (sn || 3.6) * 1000; yaz(t); }
  function sozYenile(n) { if (n < sozBit) return; var g = GOREV.G[gorev]; if (gecis) return; if (n < ipucuBit || g && g.hep) { vurgu = g ? g.ip(D) : GOREV.serbest(D); if (vurgu) { if (vurgu.awg && awg !== vurgu.awg && !el && vurgu.son !== 1) { awg = vurgu.awg; kalinYaz(); } return yaz(vurgu.y === nasilY && GOREV.nasil(vurgu) || vurgu.y); } } vurgu = null; nasilY = ""; yaz(g ? typeof g.y === "function" ? g.y(D) : g.y : D.parca.length ? "Pano senin." : "Bir parçayı panoya sürükle."); }

  /* ===== Görevler ===== */
  function gorevAc(i) {
    gorev = i; bosa = 0; gecis = 0; sozBit = 0; ipucuBit = 0; var g = GOREV.G[i]; if (g) {
      var k = GOREV.var_(D, "kraken"); if (g.kur) { sakla(); if (g.bos) bosalt(); else tam(); g.kur(D, KUR); otur(60); } else if (g.ariza || g.hazir && (!k || GOREV.bozuk(D) || GOREV.telsiz(D) || !GOREV.karsi(D, k.id + ".+").length)) { sakla(); tam(); }
      if (!g.kur) { D.kablo.forEach(function (x) { if (x.gizli) x.kopuk = !!x.koptu; x.gizli = x.kisa = x.gevsek = false; }); D.parca.forEach(function (p) { p.frenS = 0; }); }
      if (g.ariza) { var a = ["core.+", "core.-", "radyo.+", "radyo.-", "kraken.+", "kraken.-"], u = a[Math.floor(Math.random() * a.length)], w = D.kablo.filter(function (k) { return k.a === u || k.b === u; })[0]; w.gizli = w.kopuk = true; }
      var ak = GOREV.var_(D, "aku"); if (ak) ak.hal = g.yorgun ? "yorgun" : "yeni"; if (g.yorgun && gorev === 6) D.parca.forEach(function (p) { if (p.sinir) p.sinir = 0; });
    } $("gorevler").textContent = g ? "Görev " + (i + 1) + "/" + GOREV.G.length : "Görevler"; kartKapat(); degisti();
  }
  function basardi() { var g = GOREV.G[gorev]; bitti[gorev] = 1; kaydet(); soyle(g.son + (g.ariza && bosa ? " Boşa sökülen: " + bosa + "." : ""), 5); gecis = performance.now() + 5000; vurgu = null; }
  function gorevBak(dt, olay, n) { if (gecis) { if (n > gecis) { gecis = 0; var git = function () { gorevAc(gorev + 1 < GOREV.G.length ? gorev + 1 : -1); }; if (gorev === 3) KAPI.son(git); else git(); /* boşta akımı bu görev gösterir */ } return; } var g = GOREV.G[gorev]; if (!g) return; if (g.ok ? g.ok(D, dt) : olay.some(function (e) { return g.olay(e, D); })) basardi(); }
  function tam1(x) { return String(Math.round(Math.abs(x))).replace(/\B(?=(\d{3})+$)/g, "."); }
  function olayla(e) {
    var p, k = e.k && ip[e.k.id], soyle = gecis ? function () {} : soyle_; /* görev bittiyse son cümlesi ekranda kalsın */ kirli = 4; switch (e.tip) {
      case "kesici": SES.cit(true); soyle(e.A + " A kesici attı: hattan " + tam1(e.I) + " A geçti."); break; case "sifirlandi": SES.cit(); break;
      case "ana": SES.cit(true); soyle("Ana kesici attı: " + tam1(e.I) + " A."); break; case "eridi": soyle(e.k.awg + " AWG kılıfı eridi: " + tam1(e.I) + " A taşıdı."); break;
      case "koptu": k.kopuk = true; k.uyku = 0; tane("kiv", k.nokta(k.yol[23], new T.Vector3()), 26); SES.cit(true); soyle("Bakır eridi, kablo koptu: " + tam1(e.I) + " A."); break;
      case "cokus": soyle("Gerilim çöktü: Systemcore motorları kesti.", 2.4); break; case "ters": soyle("Kutuplar ters: " + tam1(e.I) + " A sürücünün içinden geçti."); break;
      case "yandi": p = e.p; tane("kiv", new T.Vector3(p.x, 0.6, p.z), 20); SES.cit(true); soyle("SPARK MAX ters kutupta yandı."); break;
    }
  }

  /* ===== Kamera: pano, yazıların arasında kalan kutuya oturur ===== */
  var bak = { z: 1, x: 0, y: 0 }, kutu = [0, 0, 1, 1], EG = 1;
  function olc() {
    if (W !== innerWidth || HH !== innerHeight) kartKapat(); W = innerWidth; HH = innerHeight; var d = W / HH < 0.8; r.setPixelRatio(AKICI.oran(innerWidth, innerHeight)); r.setSize(W, HH, false); var b = $("bas").getBoundingClientRect(), a = $("alt").getBoundingClientRect(); kutu = [6, b.bottom + 4, W - 12, a.top - b.bottom - 10]; EG = d ? 1.22 : 1.1;
    if (d !== dik) { dik = d; panoKur(); if (D.parca.length || D.olcer) { dizYon(); otur(40); } bak = { z: 1, x: 0, y: 0 }; } kamKur(); kirli = 4; golge = true;
  }
  function kamKur() {
    var o = en(), cx = kutu[0] + kutu[2] / 2, cy = kutu[1] + kutu[3] / 2, a = 5, b = 160, i, v = new T.Vector3(); kam.aspect = W / HH; kam.setViewOffset(W, HH, W / 2 - cx, HH / 2 - cy, W, HH);
    function yer(d) { kam.position.set(bak.x, Math.sin(EG) * d, bak.y + Math.cos(EG) * d); kam.lookAt(bak.x, 0, bak.y); kam.updateMatrixWorld(); kam.updateProjectionMatrix(); }
    var bx = bak.x, by = bak.y, iyi = 1e9, orta = 0; bak.x = 0; for (var q = -1; q <= 1.6; q += 0.1) { a = 5; b = 160; bak.y = q; for (i = 0; i < 18; i++) { var d = (a + b) / 2, sig = true; yer(d); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (k) { v.set(k[0] * o[0] / 2, 0, k[1] * o[1] / 2).project(kam); var x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * HH; if (x < kutu[0] || x > kutu[0] + kutu[2] || y < kutu[1] || y > kutu[1] + kutu[3]) sig = false; }); if (sig) b = d; else a = d; } if (b < iyi) { iyi = b; orta = q; } } bak.x = bx; bak.y = by + orta; yer(iyi * bak.z); bak.y = by;
  }
  function sinirla() { bak.z = Math.max(0.3, Math.min(1, bak.z)); var o = en(), k = 1 - bak.z; bak.x = Math.max(-o[0] / 2 * k * 1.1, Math.min(o[0] / 2 * k * 1.1, bak.x)); bak.y = Math.max(-o[1] / 2 * k * 1.1, Math.min(o[1] / 2 * k * 1.1, bak.y)); if (bak.z > 0.995) bak.x = bak.y = 0; kamKur(); kirli = 2; }
  function ekran(v) { v.project(kam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * HH]; }
  var isin = new T.Raycaster(), duz = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function duzlem(x, y, h) { isin.setFromCamera({ x: x / W * 2 - 1, y: 1 - y / HH * 2 }, kam); duz.constant = -h; return isin.ray.intersectPlane(duz, new T.Vector3()) || new T.Vector3(); }

  /* ===== İsabet ===== */
  function uclar() { var a = []; D.parca.forEach(function (p) { for (var u in N[p.id].uc) a.push(p.id + "." + u); }); return a; }
  function enYakin(x, y, yar, sart) { var e = null, m = yar; uclar().forEach(function (u) { if (sart && !sart(u)) return; var s = ekran(ucYer(u, gv)), d = Math.hypot(s[0] - x, s[1] - y); if (d < m) { m = d; e = u; } }); return e; }
  function isabet(x, y, par) {
    var c, s, i, R = par ? 30 : 20, b = null, yk = 0, m; if (M) for (c in pr) { var A = ekran(new T.Vector3(0, 0.5, 0).applyMatrix4(pr[c].matrixWorld)), B = ekran(new T.Vector3(0, 1.6, 0).applyMatrix4(pr[c].matrixWorld)), t = Math.max(0, Math.min(1, ((x - A[0]) * (B[0] - A[0]) + (y - A[1]) * (B[1] - A[1])) / ((B[0] - A[0]) * (B[0] - A[0]) + (B[1] - A[1]) * (B[1] - A[1]) || 1))); var uz = Math.hypot(x - A[0] - t * (B[0] - A[0]), y - A[1] - t * (B[1] - A[1])); if (uz < (yk || (par ? 20 : 12))) { yk = uz; b = { prob: c }; } } if (b) return b;
    s = enYakin(x, y, R); if (s && (c = GOREV.var_(D, "anahtar"))) { /* küçük ekranda kol, uçların dokunma alanında kalır: yakın olan kazanır */ A = ekran(new T.Vector3(c.x, 0.8, c.z - 0.2)); B = ekran(ucYer(s)); if (Math.hypot(A[0] - x, A[1] - y) < Math.hypot(B[0] - x, B[1] - y)) s = null; } if (s) return { uc: s };
    isin.setFromCamera({ x: x / W * 2 - 1, y: 1 - y / HH * 2 }, kam); D.parca.forEach(function (p) { var n = N[p.id], k; if (n.disk) { var S = new T.Sphere(new T.Vector3(p.x, n.disk[1], p.z + n.disk[2]), n.disk[3] * 0.95); if (isin.ray.intersectsSphere(S)) b = { disk: p.id }; } if (n.yuva) n.yuva.forEach(function (v, i) { k = ekran(new T.Vector3(p.x + v[0], v[1], p.z + v[2])); if (Math.hypot(k[0] - x, k[1] - y) < R) b = { yuva: i, id: p.id }; }); }); if (b) return b;
    m = par ? 16 : 9; D.kablo.forEach(function (k) { var o = ip[k.id].orta; for (i = 3; i < 44; i++) { s = ekran(gv.set(o[i * 3], o[i * 3 + 1], o[i * 3 + 2])); var d = Math.hypot(s[0] - x, s[1] - y); if (d < m) { m = d; b = { kablo: k }; } } }); if (b) return b;
    m = 1e9; D.parca.concat(M ? [{ id: "olcer", x: D.olcer.x, z: D.olcer.z }] : []).forEach(function (p) { var k = p.id === "olcer" ? [2, 0.5, 2.9] : N[p.id].kutu, v = isin.ray.intersectBox(new T.Box3(new T.Vector3(p.x - k[0] / 2, 0, p.z - k[2] / 2), new T.Vector3(p.x + k[0] / 2, k[1], p.z + k[2] / 2)), new T.Vector3()); if (v && v.distanceTo(isin.ray.origin) < m) { m = v.distanceTo(isin.ray.origin); b = { parca: p.id }; } }); return b;
  }

  /* ===== Fare ve parmak ===== */
  var parmak = {}, tutam = null;
  cv.addEventListener("pointerdown", function (e) {
    SES.kur(); if (sesli) SES.ac(true); cv.setPointerCapture(e.pointerId); parmak[e.pointerId] = [e.clientX, e.clientY]; var id = Object.keys(parmak); if (id.length === 2) { birak(true); tutam = { d: 0, z: bak.z }; el = { tur: "kis" }; return; } if (id.length > 2 || e.button) return;
    var x = e.clientX, y = e.clientY, par = e.pointerType === "touch", h = isabet(x, y, par), p; el = { x: x, y: y, x0: x, y0: y, t: performance.now(), oynadi: false, h: h, par: par };
    if (!h) { el.tur = "bos"; el.b = [bak.x, bak.y]; } else if (h.prob) { el.tur = "prob"; el.fark = 0; } else if (h.uc) { el.tur = "kablo"; el.a = h.uc; } else if (h.disk) { el.tur = "disk"; basili = h.disk; } else if (h.parca) { el.tur = "parca"; p = h.parca === "olcer" ? D.olcer : bul(h.parca); var v = duzlem(x, y, 0.3); el.f = [p.x - v.x, p.z - v.z]; el.ilk = [p.x, p.z]; } else el.tur = "dokun"; kirli = 3;
  });
  function kabloBasla(a) { var t = ucBilgi(a), v = ucYer(a); el.ip = ipYap(t.tip, awg, t.kutup); el.ip.uc([v.x, v.y, v.z], t.d, [v.x, v.y + 0.4, v.z + 0.1], null); el.ip.ser(); }
  cv.addEventListener("pointermove", function (e) {
    var x = e.clientX, y = e.clientY; if (parmak[e.pointerId]) parmak[e.pointerId] = [x, y];
    if (!el) { if (e.pointerType !== "touch") ustunde(x, y); return; }
    if (el.tur === "kis") { var a = Object.values(parmak); if (a.length < 2) return; var d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), ox = (a[0][0] + a[1][0]) / 2, oy = (a[0][1] + a[1][1]) / 2; if (tutam.d) { bak.z *= tutam.d / d; var p = duzlem(tutam.x, tutam.y, 0), q = duzlem(ox, oy, 0); bak.x += p.x - q.x; bak.y += p.z - q.z; sinirla(); } tutam.d = d; tutam.x = ox; tutam.y = oy; return; }
    if (!el.oynadi && Math.hypot(x - el.x0, y - el.y0) < (el.par ? 9 : 4)) return; if (!el.oynadi) { el.oynadi = true; if (el.tur === "kablo") kabloBasla(el.a); if (el.tur === "parca" || el.tur === "prob") sakla(); kartKapat(); } surukle(x, y); kirli = 3;
  });
  function surukle(x, y) {
    var v, p, u; el.x = x; el.y = y; switch (el.tur) {
      case "bos": v = duzlem(el.x0, el.y0, 0); p = duzlem(x, y, 0); bak.x = el.b[0] + v.x - p.x; bak.y = el.b[1] + v.z - p.z; if (bak.z < 0.995) sinirla(); else bak.x = bak.y = 0; break;
      case "kablo": u = enYakin(x, y, el.par ? 38 : 28, function (u) { return u !== el.a && uygun(el.a, u); }); el.b = u; v = u ? ucYer(u) : duzlem(x, y, 0.9); el.ip.uc(el.ip.A, el.ip.da, [v.x, v.y, v.z], u ? ucBilgi(u).d : null); ipucuGoster(u || el.a); break;
      case "prob": v = duzlem(x, y - (el.par ? 46 : 10), 0.5); u = enYakin(x, y - (el.par ? 46 : 10), el.par ? 34 : 24); D.olcer[el.h.prob] = u; if (!u) { D.olcer[el.h.prob + "y"] = [v.x, v.z]; probYer(el.h.prob, v); } else probYer(el.h.prob); ipucuGoster(u); break;
      case "parca": v = duzlem(x, y, 0.3); tasi(el.h.parca, v.x + el.f[0], v.z + el.f[1]); break;
      case "yeni": v = duzlem(x, y, 0.3); if (el.kes) { u = yuvaBul(x, y); el.yuva = u; hayalet(el.t0, v, u); } else hayalet(el.t0, v); break;
    }
  }
  function yuvaBul(x, y) { var p = GOREV.var_(D, "pdh"), b = null, m = 44; if (p) N[p.id].yuva.forEach(function (v, i) { var k = ekran(new T.Vector3(p.x + v[0], v[1], p.z + v[2])), d = Math.hypot(k[0] - x, k[1] - y); if (d < m) { m = d; b = i; } }); return b; }
  function tasi(id, x, z) { var o = id === "olcer" ? D.olcer : bul(id), g = id === "olcer" ? M.g : N[id].g; o.x = x; o.z = z; o.oto = false; g.position.set(x, 0.12, z); golge = true; D.kablo.forEach(function (k) { if (H.kimin(k.a) === id || H.kimin(k.b) === id) ipUc(k); }); if (D.olcer) ["r", "k"].forEach(function (c) { if (id === "olcer" || D.olcer[c] && H.kimin(D.olcer[c]) === id) probYer(c); }); }
  var hay = null; function hayalet(t, v, yuva) { if (!hay) { if (t[0] === "k" && +t.slice(1)) { hay = new T.Group(); var a = +t.slice(1), y = P.yazi(String(a), 0.25, "#12110f"); y.position.y = 0.36; hay.add(E.rbox(0.72, 0.34, 0.46, 0.06, E.mat(P.KESICI[a])), y); } else hay = t === "olcer" ? P.olcer().g : P.YAP[t]().g; dunya.add(hay); } var p = yuva != null && GOREV.var_(D, "pdh"); if (p) { var k = N[p.id].yuva[yuva]; hay.position.set(p.x + k[0], 0.75, p.z + k[2]); } else hay.position.set(v.x, 0.35, v.z); golge = true; kirli = 3; }
  function birak(iptal) {
    var b = el, u; el = null; basili = null; $("uc").hidden = true; golge = true; kirli = 4; if (hay) { dunya.remove(hay); hay = null; } if (!b) return;
    if (b.tur === "kablo" && b.ip) { if (!iptal && b.b) bagla(b.a, b.b, b.ip); else { b.ip.at(); u = !iptal && enYakin(b.x, b.y, 22, function (u) { return u !== b.a; }); if (u) soyle(ucBilgi(u).tip !== ucBilgi(b.a).tip ? "Bu uca " + { guc: "güç", sin: "sinyal", can: "CAN", eth: "Ethernet", faz: "motor faz" }[ucBilgi(u).tip] + " kablosu girer." : "Bu iki uç bağlanamaz."); } return; }
    if (b.tur === "parca" && b.oynadi) { var o = b.h.parca === "olcer" ? D.olcer : bul(b.h.parca), t = o.tur || "olcer", y = bosYer(t, Math.round(o.x / 0.1) * 0.1, Math.round(o.z / 0.1) * 0.1, b.h.parca) || b.ilk; tasi(b.h.parca, y[0], y[1]); (o.tur ? N[o.id].g : M.g).position.y = 0; SES.cit(); return degisti(); }
    if (b.tur === "prob" && b.oynadi) { if (!D.olcer[b.h.prob]) probYer(b.h.prob); return degisti(); }
    if (b.tur === "yeni") { if (iptal) return; if (b.kes) { if (b.yuva != null) kesiciTak(b.yuva, b.kes); return; } if (b.icinde) { var v = duzlem(b.x, b.y, 0.3); koy(b.t0, v.x, v.z); } return; }
    if (iptal || b.oynadi) return; var h = b.h; /* dokunuş */
    if (!h) return kartKapat(); if (h.disk) { if (performance.now() - b.t < 240) kartAc({ parca: h.disk }); return; } if (h.uc) return kartAc({ parca: H.kimin(h.uc) }); if (h.yuva != null) return kartAc({ parca: h.id, yuva: h.yuva }); if (h.kablo) return kartAc({ kablo: h.kablo }); if (h.prob) return;
    if (h.parca === "ana") return anaCevir(); if (h.parca === "olcer") return kipCevir(); kartAc({ parca: h.parca });
  }
  function anaCevir() { var a = GOREV.var_(D, "ana"); sakla(); a.acik = !a.acik; a.isi = 0; SES.cit(true); degisti(); } function kipCevir() { D.olcer.kip = D.olcer.kip === "v" ? "ohm" : "v"; M.cevir(D.olcer.kip); SES.cit(); degisti(); }
  function kalk(e) { var iki = el && el.tur === "kis"; delete parmak[e.pointerId]; if (iki) { if (!Object.keys(parmak).length) el = null; return; } birak(e.type === "pointercancel"); }
  cv.addEventListener("pointerup", kalk); cv.addEventListener("pointercancel", kalk); cv.addEventListener("pointerleave", function () { if (!el) $("uc").hidden = true; }); cv.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  cv.addEventListener("wheel", function (e) { e.preventDefault(); var p = duzlem(e.clientX, e.clientY, 0); bak.z *= Math.exp(e.deltaY * 0.0014); sinirla(); if (bak.z < 0.995) { var s = duzlem(e.clientX, e.clientY, 0); bak.x += p.x - s.x; bak.y += p.z - s.z; sinirla(); } }, { passive: false });
  function ustunde(x, y) { var h = isabet(x, y, false); cv.style.cursor = !h ? "default" : h.uc ? "crosshair" : h.prob ? "grab" : "pointer"; if (h && !h.uc && !h.prob) { var p = h.kablo ? null : h.id || h.parca || h.disk, t = p === "olcer" ? "olcer" : p && bul(p).tur, k; if (h.kablo && h.kablo.tip !== "guc") return ipucuGoster(); k = h.kablo ? [x, y] : h.yuva != null ? [x, y] : ekran(new T.Vector3((p === "olcer" ? D.olcer : bul(p)).x, 0.6, (p === "olcer" ? D.olcer : bul(p)).z - (p === "olcer" ? 1.45 : N[p].kutu[2] / 2))); return baloncuk(h.kablo ? GOREV.neAwg(h.kablo.awg) : h.yuva != null ? GOREV.NE.kesici : P.AD[t] + " · " + GOREV.NE[t], k[0], k[1] - 26); } ipucuGoster(h && h.uc); }
  function baloncuk(t, x, y) { var e = $("uc"), w; e.textContent = t; e.hidden = false; w = e.offsetWidth / 2 + 8; e.style.transform = "translate(" + Math.max(w, Math.min(W - w, x)).toFixed(0) + "px," + Math.max(24, y).toFixed(0) + "px) translate(-50%,-50%)"; }
  function ipucuGoster(u) { var e = $("uc"); if (!u) { e.hidden = true; return; } var s = ekran(ucYer(u)); baloncuk(ucBilgi(u).ad, s[0], s[1] - 34); }

  /* ===== Kart: seçilen parça ya da kablo ===== */
  var kartE = $("kart"), kartS = "";
  function kartAc(s) { secili = s; kartS = ""; kartYaz(); var a; if (s.kablo) { var o = ip[s.kablo.id].orta; a = ekran(new T.Vector3(o[69], o[70], o[71])); } else { var p = bul(s.parca); a = ekran(new T.Vector3(p.x, 0.6, p.z)); } var w = kartE.offsetWidth, h = kartE.offsetHeight, y = a[1] - h - 46; if (y < kutu[1]) y = Math.min(a[1] + 60, kutu[1] + kutu[3] - h); kartE.style.left = Math.max(10, Math.min(W - w - 10, a[0] - w / 2)) + "px"; kartE.style.top = Math.max(8, Math.min(HH - h - 8, y)) + "px"; kirli = 2; }
  function kartKapat() { secili = null; kartE.hidden = true; }
  function secenek(ad, op, val, fn) { return '<div class="sec" role="group" aria-label="' + ad + '"><span>' + ad + "</span>" + op.map(function (o) { return '<button type="button" data-is="' + fn + '" data-d="' + o[0] + '" aria-pressed="' + (o[0] === val) + '">' + o[1] + "</button>"; }).join("") + "</div>"; }
  function kartYaz() {
    if (!secili) return; var s = secili, h, c, p; if (s.kablo) { c = s.kablo; h = "<strong>" + (c.tip === "guc" ? c.awg + " AWG" : { can: "CAN", eth: "Ethernet", faz: "Motor fazları", sin: "Sinyal" }[c.tip]) + "</strong>" + (c.tip === "guc" ? '<p class="ne">' + GOREV.neAwg(c.awg) + '</p><p data-c="1"></p>' : "") + '<button type="button" class="dugme" data-is="sok">Sök</button>'; }
    else { p = bul(s.parca); if (!p) return kartKapat(); if (s.yuva != null) h = "<strong>" + (s.yuva + 1) + ". kanal</strong><p class=\"ne\">" + GOREV.NE.kesici + "</p><p data-c=\"1\"></p>" + secenek("Kesici", [[0, "Boş"], [10, "10 A"], [20, "20 A"], [40, "40 A"]], p.kesici[s.yuva].A, "kesici"); else { h = "<strong>" + P.AD[p.tur] + '</strong><p class="ne">' + GOREV.NE[p.tur] + '</p><p data-c="1"></p>'; if (p.tur === "aku") h += secenek("Akü", [["yeni", "Dolu"], ["yorgun", "Yorgun"]], p.hal, "hal"); if (p.tur === "kraken" || p.tur === "spark") h += p.yanik ? '<button type="button" class="dugme" data-is="yenile">Yenisini tak</button>' : secenek("Akım sınırı", [[0, "Yok"], [60, "60 A"], [40, "40 A"]], p.sinir, "sinir"); if (p.tur === "kraken" || p.tur === "neo") h += '<label class="kay"><span>Fren</span><input type="range" min="0" max="100" value="' + (p.frenS || 0) * 100 + '" data-is="fren" aria-label="Fren"></label>'; if (p.tur === "anahtar") h += secenek("Kol", [["0", "Serbest"], ["1", "Basılı"]], p.basS ? "1" : "0", "kol"); if (p.tur === "core") h += '<label class="kay"><span>Gaz</span><input type="range" min="0" max="100" value="' + Math.round(komut.gaz * 100) + '" data-is="gaz" aria-label="Gaz"></label>'; h += '<button type="button" class="dugme ikinci" data-is="kaldir">Kaldır</button>'; } }
    if (h !== kartS) { kartS = h; kartE.innerHTML = h; } kartE.hidden = false; kartCanli();
  }
  function v1(x) { return (Math.abs(x) < 0.05 ? 0 : x).toFixed(1).replace(".", ",").replace("-", "−"); }
  function kartCanli() { var e = kartE.querySelector("[data-c]"), s = secili, p, t = ""; if (!e || !s) return; if (s.kablo) t = tam1(s.kablo.I) + " A · " + Math.round(s.kablo.T) + " °C" + (s.kablo.eridi ? " · kılıfı erimiş" : ""); else { p = bul(s.parca); if (!p) return; if (s.yuva != null) t = p.kesici[s.yuva].atti ? "Attı, soğuyor" : tam1(p.kesici[s.yuva].I || 0) + " A"; else if (p.tur === "anahtar") t = p.bas ? "COM ile NO kapalı" : "COM ile NC kapalı"; else if (p.tur === "direnc") t = ""; else if (p.tur === "neo") t = tam1(p.rpm || 0) + " dev/dk"; else t = v1(p.u || 0) + " V" + (p.tur === "kraken" ? " · " + tam1(p.I) + " A · " + tam1(p.rpm || 0) + " dev/dk" : p.tur === "spark" || p.tur === "aku" ? " · " + tam1(p.I || 0) + " A" : ""); } if (e.textContent !== t) e.textContent = t; }
  kartE.addEventListener("click", function (e) { var b = e.target.closest("button[data-is]"), p; if (!b || !secili) return; p = secili.parca && bul(secili.parca); var d = b.dataset.d; switch (b.dataset.is) {
    case "sok": var k = secili.kablo; kartKapat(); return sok(k); case "kaldir": var i = secili.parca; kartKapat(); return kaldir(i); case "yenile": sakla(); p.yanik = false; p.ters = 0; break; case "kesici": if (+d) kesiciTak(secili.yuva, +d); else { sakla(); p.kesici[secili.yuva] = { A: 0, isi: 0, atti: false }; } break; case "hal": sakla(); p.hal = d; break; case "sinir": sakla(); p.sinir = +d; break; case "kol": p.basS = d === "1"; break; } degisti(); kartYaz(); var y = kartE.querySelector('[aria-pressed="true"]'); if (y) y.focus({ preventScroll: true }); });
  kartE.addEventListener("input", function (e) { var p = secili && bul(secili.parca); if (e.target.dataset.is === "gaz") { komut.gaz = e.target.value / 100; $("gaz").value = e.target.value; kartS = ""; } if (p && e.target.dataset.is === "fren") { p.frenS = e.target.value / 100; kartS = ""; kirli = 3; } });

  /* ===== Raf ===== */
  var RAF = ["aku", "ana", "pdh", "core", "rsl", "radyo", "kraken", "spark", "neo", "olcer", "anahtar", "direnc", "k10", "k20", "k40"], raf = $("raf");
  function resimler() { /* raftaki küçük resimler: parçanın kendisi */
    var s = new T.Scene(), k = new T.PerspectiveCamera(24, 1.25, 0.1, 60), l = new T.DirectionalLight(0xffffff, 1.7), g, b, m, d; s.environment = sahne.environment; l.position.set(-3, 8, 4); s.add(l); k.layers.enable(1); r.setPixelRatio(1); r.setSize(200, 160, false); r.setClearColor(0, 0);
    RAF.forEach(function (t) { if (t[0] === "k" && +t.slice(1)) { var a = +t.slice(1), y = P.yazi(String(a), 0.25, "#12110f"); y.position.y = 0.36; g = new T.Group(); g.add(E.rbox(0.72, 0.34, 0.46, 0.06, E.mat(P.KESICI[a])), y); } else { g = t === "olcer" ? P.olcer().g : P.YAP[t]().g; g.children.slice().forEach(function (o) { if (o.userData.ad) g.remove(o); }); } s.add(g); b = new T.Box3().setFromObject(g); m = b.getCenter(new T.Vector3()); d = b.getSize(new T.Vector3()).length() * (t[0] === "k" && t !== "kraken" ? 2.6 : 2.15); k.position.set(m.x, m.y + d * 0.72, m.z + d * 0.7); k.lookAt(m); r.render(s, k); var c = raf.querySelector('[data-t="' + t + '"] img'); c.src = cv.toDataURL(); s.remove(g); });
  }
  function rafKur() { raf.innerHTML = RAF.map(function (t) { var k = t[0] === "k" && +t.slice(1), a = k ? k + " A kesici" : P.AD[t]; return '<button type="button" data-t="' + t + '" aria-description="' + GOREV.NE[k ? "kesici" : t] + '"' + (k ? ' class="kes"' : "") + '><img alt="" draggable="false"><span>' + ({ anahtar: "Anahtar", direnc: "120 Ω" }[t] || a) + "</span></button>"; }).join(""); $("kalin").innerHTML = "<span>Kablo</span>" + [6, 12, 14, 18].map(function (a) { return '<button type="button" role="radio" data-a="' + a + '" aria-label="' + a + ' AWG" aria-description="' + GOREV.neAwg(a) + '"><i style="width:' + KALIN[a] * 170 + "px;height:" + KALIN[a] * 170 + 'px"></i>' + a + "</button>"; }).join("") + "<span>AWG</span>"; kalinYaz(); }
  function dugmeNe(e) { var b = e.target.closest("button"), k; if (!b || el || e.pointerType === "touch") return; k = b.getBoundingClientRect(); baloncuk(b.getAttribute("aria-description"), k.left + k.width / 2, $("alt").getBoundingClientRect().top - 22); }
  [raf, $("kalin")].forEach(function (g) { g.addEventListener("pointerover", dugmeNe); g.addEventListener("focusin", function (e) { if (e.target.matches(":focus-visible")) dugmeNe(e); }); ["pointerleave", "focusout"].forEach(function (t) { g.addEventListener(t, function () { if (!el) $("uc").hidden = true; }); }); });
  function rafYaz() { var v = vurgu && vurgu.chip; raf.querySelectorAll("button").forEach(function (b) { var t = b.dataset.t, d = EN_COK[t] && kac(t) >= EN_COK[t]; if (t === "anahtar" || t === "direnc") b.hidden = !(!GOREV.G[gorev] || (GOREV.G[gorev].ek || "") === t || kac(t)); b.classList.toggle("bitti", !!d); b.setAttribute("aria-disabled", !!d); b.classList.toggle("goster", v === t); }); raf.classList.toggle("kalabalik", raf.querySelectorAll("button:not([hidden])").length > 13); }
  function kalinYaz() { $("kalin").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-checked", +b.dataset.a === awg); }); }
  $("kalin").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; awg = +b.dataset.a; if (vurgu) vurgu.son = 1; kalinYaz(); });
  function rafKoy(t) { var k = t[0] === "k" && +t.slice(1); if (k) kesiciTak(null, k); else koy(t); }
  var cek = null;
  raf.addEventListener("pointerdown", function (e) { var b = e.target.closest("button"); if (!b || e.button) return; SES.kur(); cek = { t: b.dataset.t, x: e.clientX, y: e.clientY, id: e.pointerId, par: e.pointerType === "touch" }; });
  window.addEventListener("pointermove", function (e) {
    if (!cek || e.pointerId !== cek.id) return; var dx = Math.abs(e.clientX - cek.x), dy = cek.y - e.clientY, k; if (!cek.aktif) { if (cek.par ? dy < 12 || dy < dx : Math.hypot(dx, dy) < 6) return; if (EN_COK[cek.t] && kac(cek.t) >= EN_COK[cek.t]) { soyle(P.AD[cek.t] + " zaten panoda."); cek = null; return; } cek.aktif = true; k = cek.t[0] === "k" && +cek.t.slice(1); el = { tur: "yeni", t0: cek.t, kes: k || 0, x: 0, y: 0 }; kartKapat(); }
    el.icinde = e.clientY < $("alt").getBoundingClientRect().top; surukle(e.clientX, e.clientY - (cek.par ? 40 : 0));
  });
  window.addEventListener("pointerup", function (e) { if (!cek || e.pointerId !== cek.id) return; var a = cek.aktif; cek = null; if (a) { birak(false); yut = performance.now(); } }); window.addEventListener("pointercancel", function (e) { if (cek && e.pointerId === cek.id) { if (cek.aktif) birak(true); cek = null; } });
  var yut = 0; raf.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b && performance.now() - yut > 80) rafKoy(b.dataset.t); }); raf.addEventListener("dragstart", function (e) { e.preventDefault(); });

  /* ===== Düğmeler ===== */
  function etkinYap(a) { if (a && !D.bagli) { var t = GOREV.telsiz(D); soyle(t ? t.y : ((GOREV.var_(D, "core") || {}).calisiyor ? "Telsiz" : "Systemcore") + " açılıyor, bekle."); a = false; } komut.etkin = a; var b = $("etkin"); b.setAttribute("aria-pressed", a); b.textContent = a ? "Durdur" : "Etkinleştir"; kirli = 3; }
  $("etkin").onclick = function () { SES.kur(); etkinYap(!komut.etkin); }; $("gaz").oninput = function () { komut.gaz = this.value / 100; };
  $("geri").onclick = function () { if (!geri.length) return; yukle(geri.pop(), true); kartKapat(); this.disabled = !geri.length; };
  $("ipucu").onclick = function () { nasilY = vurgu ? vurgu.y : ""; /* ipucu zaten ekrandaysa nasıl yapılacağını söyler */ ipucuBit = performance.now() + 9000; sozBit = 0; sozYenile(performance.now()); if (!vurgu) soyle("Devre tamam. Dene.", 2.5); rafYaz(); if (vurgu && vurgu.chip) { var c = raf.querySelector('[data-t="' + vurgu.chip + '"]'); if (c) c.scrollIntoView({ block: "nearest", inline: "center" }); } };
  function sesYaz() { $("ses").setAttribute("aria-pressed", sesli); } $("ses").onclick = function () { sesli = !sesli; SES.ac(sesli); sesYaz(); kaydet(); };
  var dl = $("liste"), BOLUM = ["Kur", "Koru", "Arıza", "Sistem"]; function listeYaz(b) { /* beşerli bölümler */
    dl.innerHTML = '<div class="ustu"><h2>Görevler</h2><button type="button" class="hap yuv" data-k="kapat" aria-label="Kapat"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="bolum" role="group" aria-label="Bölümler">' + BOLUM.map(function (t, i) { return '<button type="button" data-b="' + i + '" aria-pressed="' + (i === b) + '">' + t + "</button>"; }).join("") + "</div><ol>" + GOREV.G.map(function (g, i) { return Math.floor(i / 5) !== b ? "" : '<li><button type="button" data-g="' + i + '"' + (i === gorev ? ' aria-current="true"' : "") + "><b>" + (i + 1) + "</b>" + g.ad + (bitti[i] ? '<svg viewBox="0 0 24 24" role="img" aria-label="bitti"><path d="M5 13l5 5L19 7"/></svg>' : "") + "</button></li>"; }).join("") + '</ol><div class="alti"><button type="button" class="dugme" data-k="serbest">Serbest çalış</button><button type="button" class="dugme ikinci" data-k="hazir">Hazır devre</button><button type="button" class="dugme ikinci" data-k="bos">Panoyu boşalt</button></div><p>Akü iç direnci, disk ve kesici süreleri, gevşek ve kısa devre dirençleri, sinyal gerilimi ve Systemcore ucundaki CAN sonlandırması örnek değerdir. PDH’nin 120 Ω direnci: REV belgesi. Parçalar şematiktir.</p>';
  }
  $("gorevler").onclick = function () { listeYaz(gorev < 0 ? 0 : Math.floor(gorev / 5)); dl.showModal(); };
  dl.addEventListener("click", function (e) { if (e.target === dl) return dl.close(); var b = e.target.closest("button"); if (!b) return; if (b.dataset.b) { listeYaz(+b.dataset.b); return dl.querySelector(".bolum [aria-pressed=true]").focus(); } dl.close(); if (b.dataset.g) return gorevAc(+b.dataset.g); switch (b.dataset.k) { case "serbest": gorevAc(-1); break; case "hazir": sakla(); tam(); degisti(); break; case "bos": sakla(); bosalt(); etkinYap(false); degisti(); break; } });

  /* ===== Klavye ===== */
  cv.addEventListener("keydown", function (e) {
    var k = e.key, a, v, s, m, i; if (k === "b" || k === "B") { a = D.parca.filter(function (p) { return p.tur === "kraken" || p.tur === "neo"; })[0]; if (a) basili = a.id; return; } if (k === " ") { e.preventDefault(); return etkinYap(!komut.etkin); }
    if (k === "Escape") { if (el && el.klavye) { el.ip.at(); el = null; } kartKapat(); imlec = null; $("uc").hidden = true; return; } a = uclar(); if (!a.length) return;
    if (k.slice(0, 5) === "Arrow") { e.preventDefault(); if (!imlec || a.indexOf(imlec) < 0) imlec = a[0]; else { v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k]; s = ekran(ucYer(imlec)); m = 1e9; var yeni = imlec; for (i = 0; i < a.length; i++) { if (a[i] === imlec) continue; var q = ekran(ucYer(a[i])), dx = q[0] - s[0], dy = q[1] - s[1], on = dx * v[0] + dy * v[1], yan = Math.abs(dx * v[1]) + Math.abs(dy * v[0]); if (on > 2 && on + yan * 2.2 < m) { m = on + yan * 2.2; yeni = a[i]; } } imlec = yeni; } if (el && el.klavye) { v = ucYer(imlec); el.b = imlec !== el.a && uygun(el.a, imlec) ? imlec : null; el.ip.uc(el.ip.A, el.ip.da, [v.x, v.y + (el.b ? 0 : 0.5), v.z], el.b ? ucBilgi(imlec).d : null); } ipucuGoster(imlec); cv.setAttribute("aria-description", ucBilgi(imlec).ad); kirli = 3; return; }
    if (!imlec) return; if (k === "Enter") { e.preventDefault(); if (el && el.klavye) { var x = el; el = null; if (x.b) bagla(x.a, x.b, x.ip); else { x.ip.at(); if (imlec !== x.a) soyle("Bu iki uç bağlanamaz."); } } else if (!el) { el = { tur: "kablo", klavye: true, a: imlec }; kabloBasla(imlec); } kirli = 3; }
    if (k === "Delete" || k === "Backspace") { e.preventDefault(); v = D.kablo.filter(function (w) { return w.a === imlec || w.b === imlec; })[0]; if (v) sok(v); } if ((k === "k" || k === "s") && D.olcer) { D.olcer[k === "k" ? "r" : "k"] = imlec; probYer(k === "k" ? "r" : "k"); kirli = 3; }
  });
  cv.addEventListener("keyup", function (e) { if (e.key === "b" || e.key === "B") basili = null; }); window.addEventListener("keydown", function (e) { if ((e.metaKey || e.ctrlKey) && e.key === "z") { e.preventDefault(); $("geri").click(); } if (e.key === "Delete" && secili && secili.kablo && document.activeElement !== cv) { var k = secili.kablo; kartKapat(); sok(k); } });

  /* ===== Gösterge ===== */
  var iz = [], ix = $("iz").getContext("2d"), izT = 0; function izCiz() { var i, w = 480, h = 140; ix.clearRect(0, 0, w, h); function Y(v) { return h - 6 - Math.max(0, Math.min(13, v)) / 13 * (h - 12); } ix.strokeStyle = "#ea6565"; ix.lineWidth = 3; ix.setLineDash([10, 8]); ix.beginPath(); ix.moveTo(0, Y(6.75)); ix.lineTo(w, Y(6.75)); ix.stroke(); ix.setLineDash([]); ix.strokeStyle = "#fff"; ix.lineWidth = 5; ix.lineJoin = "round"; ix.beginPath(); iz.forEach(function (v, i) { var x = w - (iz.length - 1 - i) * 4 - 4; if (i) ix.lineTo(x, Y(v)); else ix.moveTo(x, Y(v)); }); ix.stroke(); }

  /* ===== Döngü ===== */
  var son = 0, ipZ = 0, isiRenk = [E.col("#fbbf24"), E.col("#1a1310"), E.col("#e0451f")];
  function kare(n) {
    requestAnimationFrame(kare); var dt = Math.min(0.05, (n - son) / 1000 || 0.016), i, k, o, p, olay = [], canli = false; son = n;
    if (komut.etkin && !D.bagli && D.sn > 0) etkinYap(false);
    D.parca.forEach(function (p) { if (p.yuk == null || !H.MOTOR[p.tur]) return; var h = Math.max(basili === p.id ? 1 : 0, p.frenS || 0); p.yuk += Math.max(-dt * 6, Math.min(dt * 2.6, h - p.yuk)); });
    D.parca.forEach(function (p) { if (p.tur === "anahtar") p.bas = basili === p.id || !!p.basS; }); komut.uzun = !!(GOREV.G[gorev] && GOREV.G[gorev].uzun);
    if (D.parca.length) { var adet = Math.max(1, Math.round(dt * 240)); for (i = 0; i < adet; i++) olay = olay.concat(H.adim(D, dt / adet, komut)); } olay.forEach(olayla); gorevBak(dt, olay, n);
    /* ipler */
    ipZ += dt; var ks = null; while (ipZ > 1 / 60) { ipZ -= 1 / 60; ks = ks || kutular(); for (k in ip) if (ip[k].adim(ks)) ip[k].degis = true; if (el && el.ip) { el.ip.uyku = 0; el.ip.adim(ks); el.ip.degis = true; } if (M) ["r", "k"].forEach(function (c) { if (tel[c].adim(ks)) tel[c].degis = true; }); if (ipZ > 0.1) ipZ = 0; }
    var hep = D.kablo.map(function (w) { return ip[w.id]; }); if (el && el.ip) hep.push(el.ip); if (M) hep.push(tel.r, tel.k); hep.forEach(function (w) { if (w.degis) { w.degis = false; w.ciz(); golge = canli = true; } });
    /* parçalar */
    for (k in N) { p = bul(k); o = N[k]; if (o.dus > 0) { o.dus = Math.max(0, o.dus - dt * 5); o.g.position.y = o.dus * o.dus; golge = canli = true; } if (o.yenile && o.yenile(p, dt, D)) canli = true; if (p.w > 0.01) golge = true; }
    /* akım boncukları, kablo ısısı */
    var b = 0, ci = 0; D.kablo.forEach(function (w) { o = ip[w.id]; var I = w.tip === "guc" ? w.I : 0, a = Math.abs(I); if (a > 0.05 && !w.kopuk) { canli = true; var L = o.yol[46], hiz = Math.min(7, 0.42 * Math.pow(a, 0.55)) * (E.calm ? 0.35 : 1), gap = 0.62, s; o.faz = (o.faz + Math.sign(I) * hiz * dt + gap * 100) % gap; for (s = o.faz; s < L && b < AKIM; s += gap) { o.nokta(s, sifir.position); sifir.scale.setScalar(Math.max(0.078, o.r * 1.22)); sifir.updateMatrix(); boncuk.setMatrixAt(b++, sifir.matrix); } }
      if (w.tip === "guc") { var m = o.tel[0].material, h = Math.max(0, Math.min(1, (w.T - 60) / 110)); m.color.copy(o.renk[0]); if (w.eridi) m.color.copy(isiRenk[1]); m.emissive.copy(isiRenk[2]); m.emissiveIntensity = h * (w.eridi ? 0.35 + Math.min(1.6, (w.T - 160) / 400) : 0.9); if (w.T > 110) { ci = 1; if (Math.random() < dt * 22) tane("dum", o.nokta(Math.random() * o.yol[46], gv), 1); } } }); boncuk.count = b; boncuk.instanceMatrix.needsUpdate = true;
    D.parca.forEach(function (p) { if (p.tur === "spark" && p.yanik && (p.dumT = (p.dumT || 0) + dt) < 4 && Math.random() < dt * 16) tane("dum", gv.set(p.x, 0.6, p.z), 1); });
    var c1 = 0, c2 = 0; tan = tan.filter(function (t) { t.o += dt / t.son; if (t.o >= 1) return false; t.x += t.vx * dt; t.y += t.vy * dt; t.z += t.vz * dt; if (t.t === "kiv") { t.vy -= 9 * dt; if (t.y < 0.04) { t.y = 0.04; t.vy *= -0.3; } } sifir.position.set(t.x, t.y, t.z); sifir.scale.setScalar(t.t === "kiv" ? 0.05 * (1 - t.o) : 0.1 + 0.34 * Math.sin(Math.min(1, t.o * 1.15) * Math.PI * 0.86)); if (t.t === "dum") sifir.quaternion.copy(kam.quaternion); else sifir.quaternion.identity(); sifir.updateMatrix(); if (t.t === "kiv" && c2 < 90) kiv.setMatrixAt(c2++, sifir.matrix); else if (t.t === "dum" && c1 < 90) dum.setMatrixAt(c1++, sifir.matrix); return true; }); sifir.quaternion.identity(); dum.count = c1; kiv.count = c2; dum.instanceMatrix.needsUpdate = kiv.instanceMatrix.needsUpdate = true; if (tan.length) canli = true;
    /* halkalar: çekilen kablonun gidebileceği uçlar, ipucunun gösterdiği yer */
    sozYenile(n); var hs = [], nb = E.calm ? 1 : 1 + 0.13 * Math.sin(n / 170); if (el && el.tur === "kablo" && el.ip) hs = uclar().filter(function (u) { return uygun(el.a, u); }).map(function (u) { return [ucYer(u), u === el.b ? 1.35 : 0.95]; }); else if (vurgu && !gecis) { if (vurgu.uc) hs = vurgu.uc.filter(function (u) { return u && ucBilgi(u); }).map(function (u) { return [ucYer(u), 1.2 * nb]; }); if (vurgu.parca && bul(vurgu.parca)) { p = bul(vurgu.parca); hs.push([new T.Vector3(p.x, N[p.id].kutu[1] + 0.6, p.z), 2.4 * nb]); } if (vurgu.disk && bul(vurgu.disk)) { p = bul(vurgu.disk); hs.push([new T.Vector3(p.x, 1.12, p.z + 0.95), 3.3 * nb, 1]); } if (vurgu.yuva) { p = GOREV.var_(D, "pdh"); if (p) { o = N[p.id].yuva[vurgu.yuva - 1]; hs.push([new T.Vector3(p.x + o[0], 0.9, p.z + o[2]), 1.5 * nb]); } } if (vurgu.kablo && ip[vurgu.kablo.id]) hs.push([ip[vurgu.kablo.id].nokta(ip[vurgu.kablo.id].yol[23], new T.Vector3()), 1.2 * nb]); } if (imlec && ucBilgi(imlec) && document.activeElement === cv) hs.push([ucYer(imlec), 1.45]);
    halka.forEach(function (h, i) { var q = hs[i]; h.visible = !!q; if (q) { h.position.copy(q[0]); h.position.y += 0.1; h.scale.setScalar(q[1]); h.rotation.x = q[2] ? Math.PI / 2 : 0; canli = true; } }); var vc = (vurgu && vurgu.chip) || ""; if (vc !== kare.vc) { kare.vc = vc; rafYaz(); }
    /* yazılar */
    izT += dt; if (izT > 0.05) { izT = 0; var ak = GOREV.var_(D, "aku"), gs = $("gosterge"); gs.hidden = !ak; if (ak) { iz.push(D.Vaku); if (iz.length > 120) iz.shift(); izCiz(); $("volt").textContent = v1(D.Vaku) + " V"; $("amper").textContent = tam1(D.Iaku) + " A"; if (D.Iaku > 420 && n > sozBit) soyle("Kısa devre: " + tam1(D.Iaku) + " A."); } else iz = []; olcYaz(); if (secili) kartCanli(); $("etkin").classList.toggle("hazir", !!D.bagli); var ro = 0, am = 0; D.parca.forEach(function (p) { if (H.MOTOR[p.tur]) { ro = Math.max(ro, p.rpm || 0); am = Math.max(am, Math.abs(p.Imot || 0)); } }); SES.motor(ro, am); SES.cizirti(ci); }
    if (canli) kirli = 2; if (kirli > 0) { kirli--; if (golge) { r.shadowMap.needsUpdate = true; golge = false; } r.render(sahne, kam); }
  }

  /* ===== Başla ===== */
  rafKur(); sesYaz(); $("geri").disabled = true;
  function basla() {
    resimler(); dik = innerWidth / innerHeight < 0.8; panoKur(); $("gorevler").textContent = GOREV.G[gorev] ? "Görev " + (gorev + 1) + "/" + GOREV.G.length : "Görevler"; if (K.dis) try { yukle(K.dis); } catch (e) { bosalt(); } olc(); degisti(); requestAnimationFrame(kare);
    new ResizeObserver(function () { olc(); }).observe($("bas")); new ResizeObserver(function () { olc(); }).observe($("alt")); window.addEventListener("resize", olc); document.addEventListener("visibilitychange", function () { if (document.hidden) { basili = null; SES.dur(); } else SES.sur(); }); window.addEventListener("blur", function () { basili = null; });
  }
  (document.fonts && document.fonts.load ? Promise.all([document.fonts.load("600 40px 'IBM Plex Sans'"), document.fonts.load("500 40px 'IBM Plex Sans'")]) : Promise.resolve()).then(basla, basla);
  window.TEZGAH = { D: D, prob: function (c) { return ekran(new T.Vector3(0, 1.1, 0).applyMatrix4(pr[c].matrixWorld)); }, ekran: function (u) { return ekran(ucYer(u)); }, ip: function (id, i) { var o = ip[id].orta, k = (i || 23) * 3; return ekran(new T.Vector3(o[k], o[k + 1], o[k + 2])); }, yer: function (x, y, z) { return ekran(new T.Vector3(x, y, z)); }, gorevAc: gorevAc, tam: function () { tam(); degisti(); }, r: r }; /* deneme için */
})();
