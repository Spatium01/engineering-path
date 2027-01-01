/* İttifak kur: kaptan sensin, altı takımın scout kayıtlarına bakıp iki eş seçersin. Puan, can, seri yok.
   Takımlar, kayıtlar, rakip ve puanlama (parça 2, tırmanış 15) örnek değerdir; belli bir yılın oyunu değildir.
   Sonuç hesaptan çıkar: iki takımın onar maç kaydı birbiriyle ve rakibin on maçıyla eşleşir, 1000 maçın hepsi sayılıp 100 maça ölçeklenir (ittifak.test.js bütün ikilileri sayar). */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var PARCA = 2, TIRMAN = 15, YAKIN = 8, OYNAMA = [6, -20, 30, -2, 12, -30, 2, 20, -12, -6]; /* rakibin on maçı: ortalamasından yüzde kaç saptığı */
  /* at: on maçta attığı parça, null: robot durdu, o maçta hiçbir şey katmaz; top: maçta topladığı; tir: tırmandığı maçlar; sav: karşısındaki robotu yüzde kaç yavaşlattığı. Sıra atış ortalamasına göredir */
  var TAKIM = [
    { id: "nar", ad: "Nar", renk: "#c8322b", tip: "atici", at: [34, 14, 32, null, 33, 16, 36, 13, 30, 34], top: 16, tir: "1000100000", sav: 10 },
    { id: "ayva", ad: "Ayva", renk: "#fbbf24", tip: "atici", at: [19, 18, 20, 18, 17, 19, 20, 18, 19, 18], top: 14, tir: "1101011010", sav: 15 },
    { id: "erik", ad: "Erik", renk: "#8f5a86", tip: "atici", at: [14, 16, 12, 17, 13, 15, 16, 12, null, 15], top: 22, tir: "0110010100", sav: 25 },
    { id: "kestane", ad: "Kestane", renk: "#8a5230", tip: "tirmanan", at: [11, 9, 10, 12, 8, 10, 11, 9, 10, 10], top: 12, tir: "1111111111", sav: 20 },
    { id: "incir", ad: "İncir", renk: "#3f78bd", tip: "toplayan", at: [6, 8, 5, 7, 6, null, 8, 6, 7, 7], top: 34, tir: "0100100010", sav: 15 },
    { id: "zeytin", ad: "Zeytin", renk: "#6f9a5b", tip: "savunma", at: [4, 5, 3, 6, 4, 5, 4, 6, 5, 4], top: 8, tir: "1011010110", sav: 65 }
  ];
  /* at, top: senin robotun; rakip: maç puanı ortalaması, yildiz: bunun en iyi robotundan geleni (en az üçte biri) */
  var DURUM = [
    { ad: "Eksik toplama", soz: "Çok atabiliyorsun ama topladığın yetmiyor.", at: 30, top: 8, rakip: 100, yildiz: 35, ders: ["sc00l05", "İttifak seçimi"] },
    { ad: "Rakipte yıldız", soz: "Rakibin puanının yarısından çoğu tek robottan geliyor.", at: 34, top: 18, rakip: 140, yildiz: 84, ders: ["sc00l04", "Maç planı"] },
    { ad: "Başa baş", soz: "Robotun dengeli, rakip de öyle. Tek kötü maç kaybettirir.", at: 24, top: 22, rakip: 125, yildiz: 44, ders: ["sc00l03", "Sayıları oku"] },
    { ad: "Eksik atış", soz: "Çok topluyorsun ama attığın yetmiyor. Rakibin yıldızı da güçlü.", at: 26, top: 42, rakip: 175, yildiz: 105, ders: ["sc01l04", "Listeyi kur"] }
  ];
  function takim(id) { return TAKIM.find(function (t) { return t.id === id; }); }
  function ort(t) { return t.at.reduce(function (a, x) { return a + (x || 0); }, 0) / t.at.length; }
  function tirman(t) { return t.tir.split("").filter(function (x, i) { return x === "1" && t.at[i] != null; }).length; }
  /* tek maç: eş = [[takım, kayıt sırası], ...]; atilan parça, toplanandan ve atılabilenden az olandır; yalnız en iyi savunmacı sayılır */
  function mac(d, es, sap) {
    var T = d.top, A = d.at, c = 0, s = 0; es.forEach(function (e) { var t = e[0], a = t.at[e[1]]; if (a == null) return; T += t.top; A += a; c += +t.tir[e[1]]; s = Math.max(s, t.sav); });
    var n = Math.min(T, A), o = 1 + (sap || 0) / 100, y = d.yildiz * o * (1 - s / 100), r = (d.rakip - d.yildiz) * o + y; return { T: T, A: A, parca: n, tir: c, puan: n * PARCA + c * TIRMAN, rakip: r, yildiz: y, fark: n * PARCA + c * TIRMAN - r };
  }
  function hepsi(d, a, b) { var l = []; a.at.forEach(function (x, i) { b.at.forEach(function (y, j) { OYNAMA.forEach(function (o) { var m = mac(d, [[a, i], [b, j]], o); m.i = i; m.j = j; m.durdu = x == null || y == null; l.push(m); }); }); }); return l; }
  function top(l, f) { return l.reduce(function (a, x) { return a + f(x); }, 0); }
  function oyna(d, a, b) { var l = hepsi(d, a, b), sira = l.slice().sort(function (x, y) { return x.fark - y.fark || x.i - y.i || x.j - y.j; }), kay = l.filter(function (m) { return m.fark <= 0; }), n = kay.filter(function (m) { return m.durdu; }).length; return { kazan: 100 - Math.round(kay.length / 10), l: l, ornek: sira[500], fark: top(l, function (m) { return m.fark; }) / 1000, durdu: Math.round(n / 10), hep: n === kay.length }; }
  function ikililer(d) { var l = []; TAKIM.forEach(function (a, i) { TAKIM.slice(i + 1).forEach(function (b) { l.push({ a: a.id, b: b.id, kazan: oyna(d, a, b).kazan }); }); }); return l.sort(function (x, y) { return y.kazan - x.kazan; }); }
  /* takım olmasaydı fark ne kadar düşerdi; is: farkı en az 5 puan değiştiren işleri, büyükten küçüğe */
  var ISLER = { at: "Attı", top: "Topladı", tir: "Tırmandı", sav: "Savundu" };
  function eksilt(t, k) { var y = Object.assign({}, t); if (k === "at") y.at = t.at.map(function (x) { return x == null ? null : 0; }); else y[k] = k === "tir" ? "0000000000" : 0; return y; }
  function katki(d, t, o) { var tam = oyna(d, t, o).fark, bos = Object.assign({}, t, { at: t.at.map(function () { return null; }) }), l = Object.keys(ISLER).map(function (k) { return [k, tam - oyna(d, eksilt(t, k), o).fark]; }).sort(function (a, b) { return b[1] - a[1]; }); return { puan: tam - oyna(d, bos, o).fark, is: l.filter(function (x, i) { return !i || x[1] >= 5; }).map(function (x) { return x[0]; }) }; }
  function eksik(d, r) {
    var T = top(r.l, function (m) { return m.T; }) / 1000, A = top(r.l, function (m) { return m.A; }) / 1000, k = 100 - r.kazan;
    if (k && r.durdu * 2 > k) return "Kaybedilen " + k + " maçın " + (r.hep ? "hepsinde" : r.durdu + " tanesinde") + " bir robot durdu.";
    return A - T > 3 ? "Toplama: maç başına " + Math.round(A - T) + " parça daha atılabilirdi." : T - A > 3 ? "Atış: maç başına " + Math.round(T - A) + " parça elde kaldı." : "Tırmanış: maç başına " + (top(r.l, function (m) { return m.tir; }) / 1000).toFixed(1).replace(".", ",") + " robot tırmandı.";
  }
  /* iyi olmayan ikiliye ipucu: biri kalır, öteki değişir. Ancak ikilide zaten olmayan bir iş istenir ve o işi yapan her takım galibiyeti artırır; en çok artıran seçilir */
  var ISTE = [
    ["çok atan", function (t) { return ort(t) >= 18; }],
    ["hem çok hem düzenli atan", function (t) { return ort(t) >= 18 && Math.max.apply(null, t.at) - Math.min.apply(null, t.at) <= 5; }],
    ["çok toplayan", function (t) { return t.top >= 30; }],
    ["hem atan hem toplayan", function (t) { return ort(t) >= 12 && t.top >= 20; }],
    ["her maç tırmanan", function (t) { return tirman(t) >= 9; }],
    ["rakibin en iyi robotunu yavaşlatan", function (t) { return t.sav >= 50; }]
  ];
  function ipucu(a, b, l) {
    var en = null; function kac(x, y) { return l.find(function (p) { return p.a === x.id && p.b === y.id || p.a === y.id && p.b === x.id; }).kazan; }
    [[a, b], [b, a]].forEach(function (p) { ISTE.forEach(function (is, i) { if (is[1](a) || is[1](b)) return; var k = Math.min.apply(null, TAKIM.filter(is[1]).map(function (t) { return kac(p[0], t); })); if (!en || k > en.kazan) en = { is: i, kazan: k, soz: p[0].ad + " kalsın, " + p[1].ad + " yerine " + is[0] + " birini dene." }; }); });
    return en;
  }
  if (typeof module !== "undefined") { module.exports = { TAKIM: TAKIM, DURUM: DURUM, YAKIN: YAKIN, takim: takim, ort: ort, tirman: tirman, mac: mac, oyna: oyna, ikililer: ikililer, katki: katki, eksik: eksik, ipucu: ipucu, ISTE: ISTE }; return; }

  var MQ = matchMedia("(prefers-reduced-motion:reduce)"); function az() { return MQ.matches || !!KAYIT.K.az; } if (KAYIT.K.az) document.documentElement.dataset.az = "";
  /* ---------- sahne: 1 birim yaklaşık 1 m; genel bir saha ---------- */
  var SURE = 8.4, SON = 5.8, UC = 0.7, SAHNE = (function () {
    var T = window.THREE, r, cv = document.createElement("canvas"); if (!T) return null; try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return null; } cv.setAttribute("aria-hidden", "true");
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.55; r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    var Q = Parts, E = EP, PI = Math.PI, put = Q.put, box = Q.box, rod = Q.rod, s = new T.Scene(), kam = new T.PerspectiveCamera(26, 1, 0.1, 100), g = new T.DirectionalLight(0xffffff, 1.5), saha = new T.Group(), w = 1, h = 1, KOYU = "#2a2628";
    s.environment = ISIK(r); g.position.set(-3, 8, 5); g.castShadow = true; g.shadow.mapSize.set(1024, 1024); g.shadow.camera.left = -7; g.shadow.camera.right = 7; g.shadow.camera.top = 5; g.shadow.camera.bottom = -5; g.shadow.radius = 3; s.add(g, saha);
    function mm(c, q) { return E.mat(c, { roughness: q || 0.6 }); }
    function robo(tip, renk) {
      var o = new T.Group(), k0 = new T.Group(), al = Q.alu("#bdb8ba"), ko = Q.plastic(KOYU), vur = Q.rubber("#2f2b2d"), f = Q.rr(1, 1, 0.1), ic = new T.Path(), u, q; ic.moveTo(-0.38, -0.38); ic.lineTo(-0.38, 0.38); ic.lineTo(0.38, 0.38); ic.lineTo(0.38, -0.38); ic.closePath(); f.holes.push(ic);
      k0.add(put(Q.plate(f, 0.19, Q.fabric(renk), 0.035, 8), 0, 0.2, 0, PI / 2), put(box(0.76, 0.02, 0.76, ko), 0, 0.12), put(box(0.3, 0.16, 0.2, Q.plastic("#3a3438")), 0, 0.14, -0.2));
      function levha(p, x) { var y = new T.Shape(); p.forEach(function (n, i) { if (i) y.lineTo(n[0], n[1]); else y.moveTo(n[0], n[1]); }); y.closePath(); return put(Q.plate(y, 0.022, al, 0.004), x, 0, 0, 0, -PI / 2); }
      [-1, 1].forEach(function (k) { k0.add(put(box(0.76, 0.07, 0.045, al), 0, 0.26, k * 0.35), put(box(0.045, 0.07, 0.76, al), k * 0.35, 0.26)); [-1, 1].forEach(function (z) { k0.add(put(rod(0.11, 0.07, Q.rubber(), "x", 22), k * 0.27, 0.11, z * 0.27, 0, 0, PI / 2), put(rod(0.055, 0.17, ko, "y", 16), k * 0.27, 0.39, z * 0.27)); }); });
      if (tip !== "savunma") { u = tip === "toplayan" ? 0.4 : 0.28; q = tip === "toplayan" ? 0.085 : 0.05; [-1, 1].forEach(function (k) { k0.add(levha([[0.3, 0.3], [0.36, 0.26], [0.7, 0.18], [0.76, 0.3], [0.64, 0.44], [0.34, 0.46]], k * u)); }); k0.add(put(rod(q, u * 2 - 0.03, vur, "x", 18), 0, 0.27, 0.66, 0, 0, PI / 2), put(rod(q * 0.8, u * 2 - 0.03, vur, "x", 18), 0, 0.42, 0.52, 0, 0, PI / 2)); }
      if (tip === "atici") { [-1, 1].forEach(function (k) { k0.add(levha([[-0.32, 0.3], [0.02, 0.3], [0.04, 0.62], [-0.04, 0.84], [-0.2, 0.86], [-0.32, 0.62]], k * 0.17)); }); k0.add(put(rod(0.1, 0.29, vur, "x", 24), 0, 0.72, -0.14, 0, 0, PI / 2), put(rod(0.06, 0.14, ko, "x", 18), 0.26, 0.72, -0.14, 0, 0, PI / 2)); }
      if (tip === "toplayan") { [-1, 1].forEach(function (k) { k0.add(put(box(0.03, 0.5, 0.6, al), k * 0.32, 0.3, -0.02)); }); k0.add(put(box(0.66, 0.5, 0.03, al), 0, 0.3, -0.32)); for (u = 0; u < 7; u++) k0.add(E.mesh(new T.SphereGeometry(0.13, 16, 12), mm("#fbbf24", 0.75), (u % 2 - 0.5) * 0.3, 0.45 + Math.floor(u / 4) * 0.2, -0.16 + (u % 4 > 1 ? 0.26 : 0))); }
      if (tip === "savunma") k0.add(put(E.rbox(0.82, 0.16, 0.82, 0.05, Q.alu("#8d8890")), 0, 0.32), put(box(0.9, 0.34, 0.06, Q.alu("#8d8890")), 0, 0.3, 0.42));
      if (tip === "tirmanan") [-1, 1].forEach(function (k) { k0.add(put(box(0.07, 0.72, 0.07, al), k * 0.31, 0.3, -0.1), put(box(0.05, 0.05, 0.2, Q.steel()), k * 0.31, 1.02, -0.02), put(box(0.05, 0.1, 0.03, Q.steel()), k * 0.31, 0.95, 0.07)); });
      o.add(Q.bake(k0)); o.traverse(function (m) { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); return o;
    }
    function hedef(x, renk) { var o = new T.Group(), k0 = new T.Group(), y = 1.35, m; k0.add(put(box(0.8, 0.08, 0.8, Q.plastic(KOYU)), 0, 0), put(box(0.5, y - 0.62, 0.5, Q.plastic("#4a4449")), 0, 0.08)); [-1, 1].forEach(function (k) { [-1, 1].forEach(function (z) { k0.add(put(box(0.06, y - 0.42, 0.06, Q.alu()), k * 0.29, 0.06, z * 0.29)); }); }); m = E.mesh(E.smooth(new T.CylinderGeometry(0.52, 0.3, 0.42, 6, 1, true)), Q.plastic("#d2ccce"), 0, y - 0.25, 0); m.material.side = T.DoubleSide; k0.add(m); o.add(Q.bake(k0), E.mesh(new T.TorusGeometry(0.52, 0.045, 8, 6).rotateX(PI / 2).rotateY(PI / 6), mm(renk), 0, y - 0.03, 0)); o.position.set(x, 0, -1.1); saha.add(o); }
    var BIZ = "#f5f4f4", ONLAR = "#8d8890", zemin = new T.Group(), sicak = new T.Group(); zemin.add(put(box(11, 0.06, 5, mm("#8b868d", 0.95)), 0, -0.06)); saha.add(zemin, sicak);
    [[-2, 0.07, BIZ], [2, 0.07, KOYU], [0, 0.04, "#a39ea6"]].forEach(function (p) { saha.add(put(box(p[1], 0.008, 4.8, mm(p[2], 0.9)), p[0], 0)); }); hedef(-4.3, BIZ); hedef(4.3, KOYU);
    (function () { var k0 = new T.Group(); [-1, 1].forEach(function (k) { k0.add(put(box(0.09, 1.62, 0.09, Q.steel("#8d888c")), -4.4, 0, 1.15 + k * 1.05), put(box(0.6, 0.06, 0.16, Q.plastic(KOYU)), -4.4, 0, 1.15 + k * 1.05)); }); k0.add(put(rod(0.045, 2.1, Q.steel(), "z", 16), -4.4, 1.58, 1.15, PI / 2)); saha.add(Q.bake(k0)); saha.traverse(function (m) { if (m.isMesh) { m.receiveShadow = true; m.castShadow = m.parent !== zemin; } }); })();
    /* seçim yerleri: sarı halkalar */
    var yuva = [-1.75, 1.75].map(function (x) { var m = E.mesh(new T.RingGeometry(0.72, 0.8, 48).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0xfbbf24, toneMapped: false }), x, 0.02, 0); s.add(m); return m; }), sergi = put(Q.lathe([[0, 0], [3, 0], [3, 0.06], [0, 0.06]], mm("#8b868d", 0.95), 72), 0, -0.07, 0); sergi.receiveShadow = true; sergi.scale.z = 0.55; s.add(sergi);
    var R = {}, benler = [robo("atici", "#f5f4f4"), robo("toplayan", "#f5f4f4")], sen, rak = ["atici", "toplayan", "atici"].map(function (t) { var o = robo(t, "#4a4449"); saha.add(o); return o; }); s.add(benler[0], benler[1]); function ben(d) { var k = d.top > d.at + 10 ? 1 : 0; sen = benler[k]; sen.visible = true; benler[1 - k].visible = false; } function getir(id) { if (!R[id]) { R[id] = robo(takim(id).tip, takim(id).renk); s.add(R[id]); } return R[id]; }
    var N = 200, tp = new T.InstancedMesh(new T.SphereGeometry(0.13, 16, 12), mm("#fbbf24", 0.75), N), yer = new T.Object3D(); tp.frustumCulled = false; tp.castShadow = true; saha.add(tp);
    function koy(i, x, y, z, b) { yer.position.set(x, y, z); yer.scale.setScalar(b === 0 ? 1e-5 : 1); yer.updateMatrix(); tp.setMatrixAt(i, yer.matrix); }
    /* maç: her şey zamana bağlı hesaplanır; roller kayıttan gelir */
    var M = null, et = [], YERLER = [[-2.1, 0.2], [-1.5, 1.55], [-1.9, -1.6]], RYER = [[2.3, 0.1], [3, 1.7], [1.2, -1.85]];
    function hazir(d, a, b, m) {
      ben(d);
      var kim = [{ o: sen, ad: "Sen", at: d.at, rol: "at", c: 0 }].concat([[a, m.i], [b, m.j]].map(function (e) { var t = e[0], v = t.at[e[1]]; return { o: getir(t.id), ad: t.ad, at: v || 0, dur: v == null, rol: t.sav > 50 ? "sav" : t.top > 30 ? "top" : "at", c: v == null ? 0 : +t.tir[e[1]] }; })), n = m.parca, A = m.A, l = [], i, k, birik = [0, 0, 0], rn = Math.round(m.rakip / PARCA), yp = m.yildiz / m.rakip, ry = 0;
      for (i = 0; i < n; i++) { k = 0; kim.forEach(function (x, j) { birik[j] += x.at / A; if (birik[j] > birik[k]) k = j; }); birik[k]--; l.push({ k: k, t: 0.3 + i / n * (SON - 0.4), b: 1 }); }
      for (i = 0; i < rn; i++) { ry += yp; k = ry >= 1 ? 0 : 1 + i % 2; if (!k) ry--; l.push({ k: k, t: 0.35 + i / rn * (SON - 0.4), b: 0 }); }
      k = 0; kim.forEach(function (x) { if (x.c) x.bar = k++ ? 1.65 : 0.65; }); M = { kim: kim, l: l, n: n, rn: rn, rakip: m.rakip, puan: m.puan };
    }
    function yum(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
    function rakYer(i, t) { var y = RYER[i]; t = Math.min(t, SON); return [y[0] + Math.sin(t * 1.3 + i * 2) * 0.35, y[1] + Math.sin(t * 1.9 + i) * 0.35]; }
    function bizYer(i, t) { var x = M.kim[i], y = YERLER[i], z = x.dur ? Math.min(t, 1.2) : Math.min(t, SON), p, q; if (x.rol === "top") p = [-0.2 + Math.sin(z * 1.7) * 0.75, (i === 1 ? 0.6 : -0.5) + Math.cos(z * 1.7) * 1.2]; else if (x.rol === "sav" && !x.dur) { q = rakYer(0, t); p = [q[0] + 1.05, q[1] - 0.45]; p = [y[0] + (p[0] - y[0]) * yum(t / 1), y[1] + (p[1] - y[1]) * yum(t / 1)]; } else p = [y[0] + Math.sin(z * 1.4 + i) * 0.35, y[1] + Math.cos(z * 1.7 + i) * 0.3]; if (x.c && t > SON) { q = yum((t - SON) / 1.2); p = [p[0] + (-4.05 - p[0]) * q, p[1] + (x.bar - p[1]) * q]; } return p; }
    function don(o, x, z) { o.rotation.y = Math.atan2(x - o.position.x, z - o.position.z); }
    function maci(t) {
      var i, x, p, q, u, say = [0, 0], top = 0; M.kim.forEach(function (x, i) { p = bizYer(i, t); q = bizYer(i, t + 0.05); x.o.position.set(p[0], x.c ? yum((t - SON - 1.3) / 0.8) * 0.55 : 0, p[1]); if (x.rol === "at" || x.dur) don(x.o, -4.3, -1.1); else if (x.rol === "sav") { u = rakYer(0, t); don(x.o, u[0], u[1]); } else if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 1e-4) don(x.o, q[0], q[1]); if (x.c && t > SON + 0.9) x.o.rotation.y = -PI / 2; });
      rak.forEach(function (o, i) { p = rakYer(i, t); o.position.set(p[0], 0, p[1]); don(o, 4.3, -1.1); });
      M.l.forEach(function (a, n) { u = (t - a.t) / UC; if (u >= 1) say[a.b]++; if (u < 0 || u >= 1 || n >= N - 20) { if (n < N - 20) koy(n, 0, 0, 0, 0); return; } p = a.b ? bizYer(a.k, a.t) : rakYer(a.k, a.t); x = a.b ? -4.3 : 4.3; koy(n, p[0] + (x - p[0]) * u, 0.85 + 0.45 * u + 4.2 * u * (1 - u), p[1] + (-1.1 - p[1]) * u); }); for (n = M.l.length; n < N - 20; n++) koy(n, 0, 0, 0, 0); var n;
      for (i = 0; i < 20; i++) { x = -0.95 + (i * 0.618 % 1) * 1.7; q = -2.1 + i * 0.22; koy(N - 20 + i, x, 0.13, q, M.kim.some(function (k) { return k.rol === "top" && !k.dur && Math.hypot(k.o.position.x - x, k.o.position.z - q) < 0.7; }) ? 0 : 1); } tp.instanceMatrix.needsUpdate = true;
      M.kim.forEach(function (x) { if (x.c && t > SON + 2) top += TIRMAN; }); return [say[1] * PARCA + top, Math.round(M.rakip * say[0] / M.rn)];
    }
    /* köşeler [x, y, z] ekrana sığana kadar uzaklaşır, sonra ortalanır; yon: kameranın durduğu yön */
    var c3 = new T.Vector3(); function kadraj(kose, yon, bak) {
      var d = 12, i, x0, x1, y0, y1, l = Math.hypot(yon[0], yon[1], yon[2]); kam.clearViewOffset(); for (i = 0; i < 6; i++) { kam.position.set(bak[0] + yon[0] / l * d, bak[1] + yon[1] / l * d, bak[2] + yon[2] / l * d); kam.lookAt(bak[0], bak[1], bak[2]); kam.updateMatrixWorld(); x0 = y0 = 9; x1 = y1 = -9; kose.forEach(function (p) { c3.set(p[0], p[1], p[2]).project(kam); x0 = Math.min(x0, c3.x); x1 = Math.max(x1, c3.x); y0 = Math.min(y0, c3.y); y1 = Math.max(y1, c3.y); }); if (i < 5) d *= Math.max((x1 - x0) / 1.94, (y1 - y0) / 1.8); }
      kam.setViewOffset(w, h, (x0 + x1) / 4 * w, -(y0 + y1) / 4 * h - h * 0.03, w, h);
    }
    var SKOSE = [[-3, 0, 0], [3, 0, 0], [0, 0, 1.65], [0, 0, -1.65], [-1.75, 1.6, 0], [1.75, 1.6, 0]], MKOSE = [[-5.2, 0, -2.5], [5.2, 0, -2.5], [-5.2, 0, 2.5], [5.2, 0, 2.5], [-4.3, 2.3, -1.1], [4.3, 2.3, -1.1]];
    function ciz() { r.render(s, kam); }
    var v = new T.Vector3(); function ekran(o, y) { v.set(o.position.x, o.position.y + y, o.position.z).project(kam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; }
    return {
      cv: cv, hazir: hazir,
      /* seçim: ortada sen, iki yanda eşlerin */
      secim: function (sec, d) { M = null; ben(d); saha.visible = false; sergi.visible = true; Object.keys(R).forEach(function (k) { R[k].visible = false; }); sen.position.set(0, 0, 0); sen.rotation.y = 0.5; yuva.forEach(function (m, i) { m.visible = !sec[i]; if (sec[i]) { var o = getir(sec[i]); o.visible = true; o.position.set(i ? 1.75 : -1.75, 0, 0); o.rotation.y = 0.5; } }); kadraj(SKOSE, [0, 0.45, 1], [0, 0.4, 0]); ciz(); return [[sen, "Sen"]].concat(sec.map(function (k) { return [R[k], takim(k).ad]; })).map(function (x) { return [x[1]].concat(ekran(x[0], 1.3)); }); },
      an: function (t) { saha.visible = true; sergi.visible = false; yuva.forEach(function (m) { m.visible = false; }); Object.keys(R).forEach(function (k) { R[k].visible = M.kim.some(function (x) { return x.o === R[k]; }); }); var p = maci(t); kadraj(MKOSE, w < h ? [-1, 0.95, 0] : [0, 0.7, 1], [0, 0.4, 0]); ciz(); return { puan: p, ad: M.kim.map(function (x) { return [x.ad + (x.dur && t > 1.2 ? " durdu" : "")].concat(ekran(x.o, 1.25)); }).concat([["Rakibin en iyisi"].concat(ekran(rak[0], 1.25))]) }; },
      boyut: function () { var k = cv.parentNode; if (!k) return; w = Math.max(1, cv.clientWidth); h = Math.max(1, cv.clientHeight); r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); }
    };
  })();

  /* ---------- sayfa ---------- */
  var kok = document.getElementById("ittifak"), Z = RENK.strategy[0], no = 0, sec = [], asama = "sec", son = 0, saat = 0, an = 0, AD = "ep-ittifak";
  document.body.classList.add("salon"); document.documentElement.style.setProperty("--z", Z); document.querySelector('meta[name="theme-color"]').content = Z;
  function n(t, c, y) { var e = document.createElement(t); if (c) e.className = c; if (y != null) e.textContent = y; return e; }
  function dugme(y, f, c) { var b = n("button", c || "dugme", y); b.type = "button"; b.onclick = f; return b; }
  function bul(s) { return kok.querySelector(s); }
  /* yeni ekranın düğmesi ilk yarım saniyede ve basılı tutulan Enter'da çalışmaz */
  kok.addEventListener("click", function (e) { if (e.target.closest(".isler .dugme") && performance.now() - son < 500) { e.preventDefault(); e.stopPropagation(); } }, true);
  kok.addEventListener("keydown", function (e) { if (e.repeat && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); } }, true);
  /* iyi ittifak kurulan durumlar; Oyna sayfasındaki işaret buna bakar */
  function bitir(i) { var b; try { b = JSON.parse(localStorage.getItem(AD)); } catch (e) { b = null; } if (!Array.isArray(b)) b = []; if (b.indexOf(i) < 0) { b.push(i); try { localStorage.setItem(AD, JSON.stringify(b)); } catch (e) { /* saklanamazsa oyun yine sürer */ } } }
  /* dersten geri dönünce aynı sonuç açılır */
  function sakla() { try { sessionStorage.setItem(AD, JSON.stringify([no, sec])); } catch (e) { /* saklanamazsa baştan açılır */ } }

  var ust = n("section", "durum"), sahne = n("div", "sahne"), skor = n("p", "skor"), adlar = n("div", "adlar"), panel = n("section", "panel"), sekme = n("nav", "sekme"), h1 = n("h1", "", "İttifak kur"), soz = n("p", "soz"), duyur = n("p", "sr"); duyur.setAttribute("role", "status");
  adlar.setAttribute("aria-hidden", "true"); h1.tabIndex = -1; sekme.setAttribute("aria-label", "Durumlar"); soz.id = "soz"; soz.setAttribute("role", "status"); h1.setAttribute("aria-describedby", "soz");
  DURUM.forEach(function (d, i) { var b = dugme(i + 1, function () { git(i); }, " "); b.setAttribute("aria-label", "Durum " + (i + 1) + ": " + d.ad); sekme.append(b); });
  var bas = n("div", "bas"); bas.append(h1, sekme); ust.append(bas, soz, duyur); if (SAHNE) sahne.append(SAHNE.cv, adlar); else sahne.classList.add("yok"); sahne.append(skor); kok.append(KAYIT.ust("ittifak.html", "index.html"), ust, sahne, panel);

  function etiket(l) { while (adlar.children.length < l.length) adlar.append(n("b")); while (adlar.children.length > l.length) adlar.lastChild.remove(); var g = adlar.clientWidth, y = []; l.forEach(function (x, i) { var b = adlar.children[i], e; if (b.textContent !== x[0]) b.textContent = x[0]; e = b.offsetWidth / 2; x = [Math.max(e + 2, Math.min(g - e - 2, x[1])), Math.max(24, x[2])]; function dolu(v) { return v < 24 || y.some(function (q) { return Math.abs(q[0] - x[0]) < q[2] + e + 3 && Math.abs(q[1] - v) < 25; }); } for (var k = 0; k < 40 && dolu(x[1] - k * 5) && dolu(x[1] + k * 5);) k++; x[1] += dolu(x[1] - k * 5) ? k * 5 : -k * 5; y.push([x[0], x[1], e]); b.style.transform = "translate(" + (x[0] - e) + "px," + (x[1] - 24) + "px)"; }); }
  function ciz() { if (!SAHNE) return; if (asama === "sec") etiket(SAHNE.secim(sec, DURUM[no])); else { var x = SAHNE.an(an); etiket(asama === "mac" ? x.ad : x.ad.slice(0, 3)); skorYaz(x.puan); } }
  function skorYaz(p) { skor.replaceChildren(n("span", "", "Siz "), n("b", "", p[0]), n("i", "", "–"), n("b", "", p[1]), n("span", "", " Rakip")); }
  function sayi(x) { return String(Math.round(x)); }

  /* scout tablosu: sütun adları derslerdekiyle aynı */
  function satir(e, ad, o, seri, t, c, s) { var y = n("span", "atis"), k = n("span", "seri"); y.append(n("b", "", o)); if (seri) { seri.forEach(function (v) { var i = n("i", v == null ? "durdu" : ""); if (v != null) i.style.height = Math.max(8, v / 40 * 100) + "%"; k.append(i); }); y.append(k); } e.append(n("span", "ad", ad), y, n("span", "", t), n("span", "", c), n("span", "", s)); return e; }
  function secEkrani(odak) {
    var d = DURUM[no], t = n("div", "tablo"), b = satir(n("div", "satir baslik"), "Takım", "Atış", null, "Toplama", "Tırmanış", "Savunma"), i = n("div", "isler"); asama = "sec"; cancelAnimationFrame(saat); kok.className = "ittifak sec"; skor.replaceChildren(n("span", "", "Rakip ortalama "), n("b", "", d.rakip), n("span", "", " puan, en iyi robotu "), n("b", "", d.yildiz));
    soz.replaceChildren(n("b", "", d.ad + ". "), d.soz); Array.prototype.forEach.call(sekme.children, function (x, j) { if (j === no) x.setAttribute("aria-current", "true"); else x.removeAttribute("aria-current"); });
    var ben = satir(n("div", "satir ben"), "Sen", d.at, null, d.top, "0/10", "yok"); t.append(b, ben); [["b", "maçta top"], ["span:nth-of-type(3)", "maçta top"], ["span:nth-of-type(4)", "10 maçta"], ["span:nth-of-type(5)", "yavaşlatır"]].forEach(function (x) { b.querySelector(x[0]).append(n("small", "", x[1])); }); ben.setAttribute("role", "img"); ben.setAttribute("aria-label", "Senin robotun: atış " + d.at + ", toplama " + d.top + ", tırmanamıyor, savunma yapmıyor"); b.setAttribute("aria-hidden", "true");
    TAKIM.forEach(function (x) { var e = satir(dugme("", function () { tikla(x.id); }, "satir"), x.ad, sayi(ort(x)), x.at, x.top, tirman(x) + "/10", "%" + x.sav), dur = x.at.filter(function (v) { return v == null; }).length; e.style.setProperty("--r", x.renk); e.dataset.id = x.id; e.setAttribute("aria-label", x.ad + ": atış ortalaması " + sayi(ort(x)) + ", maçlarda " + x.at.map(function (v) { return v == null ? "durdu" : v; }).join(", ") + "; toplama " + x.top + ", tırmanış 10 maçta " + tirman(x) + ", savunma yüzde " + x.sav + (dur ? ", " + dur + " maçta durdu" : "")); t.append(e); });
    i.append(n("p", "not_", "Çubuklar on maçın atışı, × robotun durduğu maç. Sayılar örnek."), dugme("Maçı oynat", oynat)); panel.replaceChildren(n("p", "yap", "İki takıma dokun."), t, i); tazele(); boyut(); if (odak) h1.focus({ preventScroll: true });
  }
  function tazele() { panel.querySelectorAll("button.satir").forEach(function (b) { b.setAttribute("aria-pressed", String(sec.indexOf(b.dataset.id) >= 0)); }); var b = bul(".isler .dugme"); b.disabled = sec.length < 2; b.textContent = sec.length < 2 ? (sec.length ? "Bir takım daha seç" : "İki takım seç") : "Maçı oynat"; }
  /* üçüncü seçim en eskisinin yerine geçer */
  function tikla(id) { var i = sec.indexOf(id); if (i >= 0) sec.splice(i, 1); else { if (sec.length === 2) sec.shift(); sec.push(id); } tazele(); ciz(); duyur.textContent = sec.length ? "Seçilen: " + sec.map(function (k) { return takim(k).ad; }).join(" ve ") + "." : "Seçim boş."; }
  /* seçili durum adreste: yenileyince aynı durum açılır */
  function git(i) { no = i; try { history.replaceState(null, "", "#" + (i + 1)); } catch (e) { /* adres değişmezse oyun yine sürer */ } sec = []; son = performance.now(); secEkrani(true); }

  function oynat() {
    var d = DURUM[no], a = takim(sec[0]), b = takim(sec[1]), r = oyna(d, a, b); asama = "mac"; son = performance.now(); if (!SAHNE) return sonuc(r); SAHNE.hazir(d, a, b, r.ornek); if (az()) return sonuc(r);
    kok.className = "ittifak mac"; an = 0; var i = n("div", "isler"), t0 = 0; i.append(dugme("Geç", function () { sonuc(r); }, "dugme ikinci")); panel.replaceChildren(i); boyut(); scrollTo(0, 0); i.lastChild.focus({ preventScroll: true });
    (function kare(z) { saat = requestAnimationFrame(kare); if (z) { if (t0 && !document.hidden) an += Math.min(0.05, (z - t0) / 1000); t0 = z; } ciz(); if (an >= SURE + 0.5) sonuc(r); })();
  }
  function sonuc(r) {
    cancelAnimationFrame(saat); var d = DURUM[no], a = takim(sec[0]), b = takim(sec[1]), l = ikililer(d), en = l[0].kazan, ok = r.kazan >= en - YAKIN, us = l.find(function (x) { return x.a === TAKIM[0].id && x.b === TAKIM[1].id; }), us_ = sec.indexOf(us.a) >= 0 && sec.indexOf(us.b) >= 0;
    asama = "sonuc"; an = SURE; son = performance.now(); kok.className = "ittifak bitti"; var h = n("h2", "", ok ? "İyi ittifak" : "Bir iş eksik kaldı"), k = n("p", "kazan"), s = n("div", "serit"), kt = n("ul", "katki"), p = n("p", "neden"), i = n("div", "isler"), dl = n("a", "dersi", "Dersi: " + d.ders[1]), q = n("details", "hesap"); h.tabIndex = -1; k.id = "kazan"; p.id = "neden"; h.setAttribute("aria-describedby", "kazan neden"); duyur.textContent = ""; TINI.cal(ok ? "hedef" : "yanlis"); if (ok) bitir(no); k.append("100 maçta ", n("b", "", r.kazan), " galibiyet");
    s.setAttribute("aria-hidden", "true"); [[us.kazan, "us"], [r.kazan, "sen"]].forEach(function (x) { var e = n("i", x[1]); e.style.left = x[0] + "%"; s.append(e); });
    [[a, b], [b, a]].forEach(function (x) { var y = katki(d, x[0], x[1]), e = n("li"), c = n("i"); c.style.width = Math.max(2, Math.min(100, y.puan / 80 * 100)) + "%"; c.style.background = x[0].renk; e.append(n("b", "", x[0].ad), n("span", "", y.is.map(function (k, i) { return i ? ISLER[k].toLocaleLowerCase("tr") : ISLER[k]; }).join(", ")), n("em", "", "+" + sayi(y.puan) + " puan"), c); kt.append(e); }); var e = n("li", "eksik"); e.append(n("b", "", "Eksik"), n("span", "", eksik(d, r))); kt.append(e);
    p.append(ok ? "İkisi senin eksiğini kapattı. " : ipucu(a, b, l).soz + " ", us_ ? "Bu, atış ortalaması en yüksek ikili." : "Atış ortalaması en yüksek ikili 100 maçta " + us.kazan + " kazanıyor. ", " "); dl.href = "ders.html#" + d.ders[0]; dl.onclick = sakla; p.append(dl);
    q.append(n("summary", "", "Nasıl hesaplandı?"), n("p", "", "İki takımın 10’ar maçı, rakibin 10 maçıyla tek tek eşleşti. 1000 maçın sonucu 100 maça indirildi. İzlediğin, bunların ortasındaki maç. “+ puan”: Bu takım olmasa puan farkı bu kadar düşerdi. Atılan parça, toplamanın ve atışın küçük olanı kadar. Parça 2, tırmanış 15 puan. Rakip de her maç aynı oynamıyor: puanı ortalamasının yüzde 30 altı ile üstü arasında değişiyor. Savunma, rakibin en iyi robotunun puanını keser. Durdu yazan maçta robot hiçbir şey katmaz. Takımlar uydurma, bütün sayılar örnek."));
    i.append(dugme("Başka ikili dene", function () { son = performance.now(); sec = []; secEkrani(true); }, "dugme" + (ok ? " ikinci" : "")), dugme("Sıradaki durum", function () { git((no + 1) % DURUM.length); }, "dugme" + (ok ? "" : " ikinci"))); panel.replaceChildren(h, k, s, n("p", "acikla", "Sarı sizsiniz, halka atış ortalaması en yüksek ikili."), kt, p, q, i); boyut(); scrollTo(0, 0); h.focus({ preventScroll: true });
  }
  function boyut() { if (SAHNE) { SAHNE.boyut(); ciz(); } }
  addEventListener("resize", boyut); window.ITTIFAK_DENEME = { git: git, tikla: tikla, an: function (t) { cancelAnimationFrame(saat); an = t; ciz(); } };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
    var k; if (DURUM[location.hash.slice(1) - 1]) no = location.hash.slice(1) - 1; try { k = JSON.parse(sessionStorage.getItem(AD)); sessionStorage.removeItem(AD); } catch (e) { k = null; } if (Array.isArray(k) && DURUM[k[0]] && Array.isArray(k[1])) { no = k[0]; sec = k[1].filter(takim).slice(0, 2); } var bitti = sec.length === 2; secEkrani();
    if (bitti) { var d = DURUM[no], r = oyna(d, takim(sec[0]), takim(sec[1])); if (SAHNE) SAHNE.hazir(d, takim(sec[0]), takim(sec[1]), r.ornek); sonuc(r); }
  });
})();
