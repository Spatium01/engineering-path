/* Kareyi seç: medya sorumlusunun gözü. Sahne 8 saniye akar, öğrenci anı ve kadrajı seçip çeker; kare, sahnenin kendisinden ölçülür.
   Ölçüm (olc): konu ayrı bir küçük resme beyaz, gerisi siyah çizilir ve pikseller sayılır. ic: konunun kadraja giren payı, acik: kadrajdaki payının önü açık bölümü, mm: 65 mm enindeki telefon görüntüsünde boyu.
   IS.durum(t) ve karar(is, m) saftır, kareyi-sec.test.js denetler. Yazı sınırı 1,5 mm, 35 cm'den 15 yay dakikasıdır (Medya derslerindeki altyazı ölçüsü). Takım adı marka.js’den gelir; öteki adlar, numara ve şifre örnektir. */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var M = Math, PI = M.PI, SURE = 8, EN = 65, HARF = 1.5, IZ = 1;
  function yum(u) { u = M.max(0, M.min(1, u)); return u * u * (3 - 2 * u); }
  function ara(t, a, b) { return yum((t - a) / (b - a)); }
  function kar(a, b, u) { return a + (b - a) * u; }
  /* omuzdan ele: omuz ve dirsek açısından elin yüksekliği ve öne uzaklığı */
  function el(o, d) { return { y: 1.33 - 0.29 * M.cos(o) - 0.29 * M.cos(o + d), z: 0.29 * M.sin(o) + 0.29 * M.sin(o + d) }; }

  /* kosul: ["tam", konu, en az mm, sözler] konu kadrajda, önü açık ve yeterince büyük; ["oku", yazı, sözler]; ["an", iyi söz]; ["sakla", yazı, sözler]; ["net", sözler]
     konu: [özne, tamlayan]; kam: [göz, bakılan yer, baştaki kayma (sağ, yukarı radyan)] */
  var IS = [
    { id: "duyuru", ad: "Maç duyurusu", istek: "Robotu tanıt. Tamamı görünsün, takım numarası okunsun. Kareyi sürükle, anı çubuktan seç.", yazi: "Bugün sahadayız. Tribünde görüşelim.", kam: [[0.2, 1.35, 6.2], [0, 0.7, 0], [0.2, 0.06]],
      durum: function (t) { return { x: kar(-4.2, 0, ara(t, 0, 2.6)), yon: -PI / 2 * ara(t, 2.6, 3.7) - ara(t, 7.2, 8) * 0.75, rakip: kar(3.6, -4.6, M.max(0, M.min(1, (t - 3.6) / 2.2))) }; },
      iz: function (d, e, dt) { return M.abs(d.x - e.x) / dt * 100 / 125; },
      kosul: [["tam", "robot", 17, ["Robot", "Robotun"]], ["net", "Robot duruyor, kare net.", "Robot hızla geçiyor, karede iz bırakır. Durduğu anı bekle."], ["oku", "numara", "Takım numarası", "Numara yan duruyor, okunmuyor. Robotun dönmesini bekle."]] },
    { id: "atis", ad: "Atış anı", istek: "Topu havadayken yakala. Robot ve hedef de karede olsun.", yazi: "Top havada. Gerisini tribünden izleyin.", kam: [[0.3, 1.5, 6.4], [0.3, 1.05, 0], [-0.24, 0]],
      durum: function (t) { var top = [2.9, 3.5, 4.1].map(function (a) { var u = (t - a) / 1.05; return { u: u, x: kar(-1.45, 1.8, u), y: kar(0.58, 1.6, u) + 4 * 1.05 * u * (1 - u) }; }); return { x: kar(-3.4, -1.2, ara(t, 0, 1.9)), top: top, havada: top.filter(function (b) { return b.u > 0.1 && b.u < 0.9; }).length, gecen: kar(3.4, -4.4, (t - 1.8) / 2.6) }; },
      an: function (d) { return d.havada ? "" : d.top[0].u <= 0.1 ? "Top daha atılmadı. Biraz ileri sar." : "Toplar hedefe girdi, an kaçtı. Geri sar."; },
      kosul: [["an", "Top havadayken çektin."], ["tam", "top", 0.9, ["Top", "Topun"]], ["tam", "robot", 7, ["Robot", "Robotun"]], ["tam", "hedef", 9, ["Hedef", "Hedefin"]]] },
    { id: "sponsor", ad: "Sponsora teşekkür", istek: "Sponsorun adı okunsun. Robottaki takım numarası da görünsün.", yazi: "Örnek Fırın’a teşekkürler. Bu robotta sizin de payınız var.", kam: [[0.1, 1.4, 5.6], [0, 0.95, 0], [-0.17, 0.11]],
      durum: function (t) { return { kalk: ara(t, 1.4, 2.8) - ara(t, 6.6, 7.8), gecen: kar(-3.6, 3.6, (t - 3.1) / 2.2) }; },
      kosul: [["oku", "pano", "Sponsorun adı", "Pano yatık duruyor, sponsorun adı okunmuyor. Kaldırdıkları anı bekle."], ["oku", "numara", "Takım numarası", "Takım numarası yan duruyor, okunmuyor."]] },
    { id: "uye", ad: "Yeni üye çağrısı", istek: "İki üyeyi robotun başında birlikte çalışırken göster. Arkaya da bak.", yazi: "Robotu birlikte yapıyoruz. Sen de gel.", kam: [[0.35, 1.45, 5.7], [0.25, 1.0, 0], [0.13, 0.04]],
      durum: function (t) { var gel = ara(t, 0.4, 2.4), git = ara(t, 6.2, 7.6); return { x: kar(2.9, 0.98, gel) + git * 1.7, yuruyor: gel > 0 && gel < 1 || git > 0 && git < 1, kol: ara(t, 2.3, 3) - ara(t, 5.8, 6.3), gecen: kar(3.8, -3.6, (t - 3.3) / 2.2) }; },
      an: function (d) { return d.x < 1.05 && d.kol > 0.8 ? "" : "İkisi robotun başında birlikte değil. İkisinin de elinin robotta olduğu anı bul."; },
      kosul: [["an", "İkisi de işin başında, ne yaptıkları belli."], ["tam", "yuzler", 4, ["İki üyenin yüzü", "Yüzlerin"]], ["sakla", "sifre", "Arkadaki şifre kadrajın dışında kaldı.", "Arkadaki tahtada Wi-Fi şifresi var. Küçük görünse de yakınlaştırılıp okunur, kadraja alma."], ["tam", "robot", 11, ["Robot", "Robotun"], 0.75]] },
    { id: "odul", ad: "Ödül anı", istek: "Kupa havada olsun. Üç üyenin yüzü ve kupa kesilmesin.", yazi: "Bu kupa bütün takımın.", kam: [[-0.1, 1.55, 6], [0, 1.35, 0], [0.16, -0.16]],
      durum: function (t) { var k = ara(t, 1.3, 2.8) - ara(t, 6.2, 7.6), o = kar(0.75, 2.75, k), d = kar(0.95, 0.2, k), e = el(o, d); return { k: k, omuz: o, dirsek: d, kupa: e.y - 0.02, kupaZ: e.z, gecen: kar(-3.4, 3.4, (t - 2.9) / 2.3) }; },
      an: function (d) { return d.kupa > 1.72 ? "" : "Kupa daha havada değil. En yukarıda olduğu anı bul."; },
      kosul: [["an", "Kupa en yukarıdayken çektin."], ["tam", "kupa", 5.5, ["Kupa", "Kupanın"]], ["tam", "yuzler", 4, ["Üç üyenin yüzü", "Yüzlerin"]], ["sakla", "gecen", "Takımın önünden geçen yok.", "Kadrajda takımın önünden geçen biri var."]] }
  ];
  function bir(x) { return x.toFixed(1).replace(".", ","); }
  /* m: {oge: {ad: {ic, acik, mm, yan}}, an: "" ya da neden, iz: cm}. Dönen: {tamam, soz: [[iyi mi, cümle]]}, en çok üç cümle, önce düzeltilecekler */
  function karar(is, m) {
    var iyi = [], kotu = [];
    is.kosul.forEach(function (k) {
      var o = m.oge && m.oge[k[1]], a = k[3], s;
      if (k[0] === "an") return m.an ? kotu.push(m.an) : iyi.push(k[1]); if (k[0] === "net") return m.iz > IZ ? kotu.push(k[2]) : iyi.push(k[1]);
      if (k[0] === "sakla") return o.ic > 0.02 && o.acik > 0.05 ? kotu.push(k[3]) : iyi.push(k[2]);
      if (k[0] === "tam") { if (m.an && (k[1] === "top" || k[1] === "kupa")) return; /* anı yanlışsa konunun yeri konuşulmaz */ s = o.ic < 0.03 ? a[0] + " kadrajda yok. Uzaklaş ya da kareyi sürükle." : o.ic < (k[4] || 0.95) ? a[0] + " tam sığmamış. Uzaklaş ya da kareyi sürükle." : o.acik < 0.93 ? a[1] + " önü kapalı." + (m.an ? "" : " Önündeki geçince çek.") : o.mm < k[2] ? a[0] + " küçük kalmış. Yakınlaş." : ""; return s ? kotu.push(s) : iyi.push(a[0] + " kadrajda, önü açık."); }
      s = o.ic < 0.03 ? k[2] + " kadrajda yok. Uzaklaş ya da kareyi sürükle." : o.yan ? a : o.ic < 0.97 ? k[2] + " kadrajın kenarında kesilmiş. Kareyi sürükle." : o.acik < 0.88 ? k[2] + " okunmuyor, önünden biri geçiyor." : o.mm < HARF ? k[2] + " okunmaz: harfler telefonda " + bir(M.min(o.mm, HARF - 0.1)) + " mm kalıyor. Yakınlaş." : ""; s ? kotu.push(s) : iyi.push(k[2] + " telefonda okunuyor.");
    });
    return { tamam: !kotu.length, soz: kotu.slice(0, 2).map(function (s) { return [false, s]; }).concat(iyi.slice(0, kotu.length ? 1 : 3).map(function (s) { return [true, s]; })) };
  }
  if (typeof module !== "undefined") { module.exports = { IS: IS, karar: karar, el: el, SURE: SURE }; return; }

  var MQ = matchMedia("(prefers-reduced-motion:reduce)"); function az() { return MQ.matches || !!KAYIT.K.az; } if (KAYIT.K.az) document.documentElement.dataset.az = "";

  /* ---------- 3B ---------- */
  var CIZ = (function () {
    var T = window.THREE, r, cv = document.createElement("canvas"); if (!T) return null; try { r = new T.WebGLRenderer({ canvas: cv, antialias: true }); } catch (e) { return null; } cv.setAttribute("aria-hidden", "true");
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.55; r.shadowMap.enabled = !window.HAFIF; r.shadowMap.type = T.PCFSoftShadowMap;
    var E = EP, Q = Parts, put = Q.put, G = E.group, s = new T.Scene(), kam = new T.PerspectiveCamera(40, 1, 0.5, 60), g = new T.DirectionalLight(0xffffff, 1.7), gk = g.shadow.camera, hazir = {}, simdi, w = 1, h = 1, bak = { x: 0, y: 0, f: 40 };
    kam.layers.enable(1); s.environment = ISIK(r); g.position.set(-3, 7, 6); g.castShadow = true; g.shadow.mapSize.set(2048, 2048); g.shadow.radius = 4; g.shadow.normalBias = 0.02; gk.left = -5; gk.right = 5; gk.top = 4; gk.bottom = -4; gk.near = 1; gk.far = 18; s.add(g);
    var TEN = "#d6b48c", KIR = "#b8332a", SARI = "#fbbf24", KOYU = "#2a2628", MAVI = "#3f6fa8", AK = "#efece9", FORMA = "#8c2a26";
    function pl(c, q) { return E.mat(c, { roughness: q == null ? 0.65 : q }); } function me(c) { return E.mat(c || "#b9b6ba", { roughness: 0.38, metalness: 0.55 }); }
    function kutu(a, b, c, m, x, y, z, q) { return put(E.rbox(a, b, c, q == null ? 0.02 : q, m), x, y, z); } /* y: taban */
    function cub(q, l, m, ax, x, y, z, n) { return put(G(Q.rod(q, l, m, ax, n || 24)), x, y, z); }
    function top(q, m, x, y, z) { return E.mesh(new T.SphereGeometry(q, 24, 16), m, x, y, z); }
    /* yazılı düz levha; boy: ölçülen satırın büyük harf yüksekliği (metre) */
    function yazi(en, by, zemin, l) {
      var c = document.createElement("canvas"), x = c.getContext("2d"), t, o; c.width = 1024; c.height = M.round(1024 * by / en); x.fillStyle = zemin; x.fillRect(0, 0, c.width, c.height); x.textAlign = "center"; x.textBaseline = "middle";
      l.forEach(function (y) { x.font = "600 " + y[1] + "px 'IBM Plex Sans',sans-serif"; x.fillStyle = y[3]; x.fillText(y[0], 512, y[2] * c.height); }); t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
      o = new T.Mesh(new T.PlaneGeometry(en, by), new T.MeshStandardMaterial({ map: t, roughness: 0.8 })); o.receiveShadow = true; o.userData.harf = M.max.apply(0, l.map(function (y) { return y[1]; })) * 0.7 / 1024 * en; return o;
    }
    /* derslerdeki ve atölyedeki yüzü olmayan ahşap figür (atolye.js), boyu 1,72; yüzü +z. Bacaklar kalçadan sallanır */
    function manken(o) {
      var m = new T.Group(), us = pl(o.ust), alt = pl(o.alt || "#3a3f4a"), ten = pl(TEN), u = { omuz: [], dirsek: [], bacak: [], el: [] }, gv;
      [-1, 1].forEach(function (k) {
        var a = put(new T.Group(), k * 0.215, 1.33, 0, 0, 0, k * 0.08), b = put(new T.Group(), 0, -0.29, 0), e = put(new T.Group(), 0, -0.29, 0), f = put(new T.Group(), k * 0.09, 0.85, 0);
        f.add(put(Q.lathe([[0.055, 0], [0.062, 0.36], [0.075, 0.44], [0.088, 0.78], [0, 0.82]], alt, 18), 0, -0.8, 0), kutu(0.11, 0.09, 0.26, pl(KOYU, 0.8), 0, -0.85, 0.045, 0.04)); m.add(f, a, top(0.078, us, k * 0.2, 1.33, 0));
        a.add(put(Q.rod(0.052, 0.3, us, "y", 16), 0, -0.14, 0), b); b.add(top(0.05, ten, 0, 0, 0), put(Q.rod(0.04, 0.26, ten, "y", 16), 0, -0.13, 0), e); e.add(top(0.052, ten, 0, 0, 0)); u.omuz.push(a); u.dirsek.push(b); u.el.push(e); u.bacak.push(f);
      });
      gv = Q.lathe([[0, 0], [0.13, 0.01], [0.15, 0.1], [0.14, 0.24], [0.185, 0.48], [0.17, 0.58], [0.06, 0.64], [0, 0.64]], us, 26); gv.scale.z = 0.66; m.add(put(gv, 0, 0.79, 0), put(Q.rod(0.045, 0.12, ten, "y", 16), 0, 1.45, 0));
      var bas = put(new T.Group(), 0, 1.59, 0.01), kafa = top(0.115, ten, 0, 0, 0), sac = E.mesh(new T.SphereGeometry(0.128, 26, 16, 0, PI * 2, 0, PI * 0.5), pl(o.sac, 0.85), 0, 0.01, -0.012); kafa.scale.set(0.88, 1.12, 0.96); sac.scale.set(0.9, 1.08, 0.98); sac.rotation.x = -0.42; bas.add(kafa, sac); u.bas = bas; m.add(bas);
      bas = put(new T.Group(), 0, 1.59, 0.01); m.add(bas); /* uzun saç ve topuz yüz ölçümüne girmez */ if (o.uzun) { var z = Q.lathe([[0, 0], [0.05, 0.02], [0.095, 0.14], [0.1, 0.26], [0.09, 0.36], [0, 0.4]], pl(o.sac, 0.85), 24); z.scale.z = 0.5; bas.add(put(z, 0, -0.32, -0.1, 0.1)); } if (o.topuz) bas.add(top(0.062, pl(o.sac, 0.85), 0, 0.03, -0.15));
      m.userData = u; kollar(m, 0.05, 0.12); return m;
    }
    function kol(m, i, o, d) { m.userData.omuz[i].rotation.x = -o; m.userData.dirsek[i].rotation.x = -d; } function kollar(m, o, d) { kol(m, 0, o, d); kol(m, 1, o, d); }
    /* yürüyen kişi: adım yoldan hesaplanır */
    function yuru(m, x, sol) { m.position.x = x; m.rotation.y = sol ? -PI / 2 : PI / 2; var a = M.sin(x * 4.4) * 0.42; m.userData.bacak[0].rotation.x = a; m.userData.bacak[1].rotation.x = -a; kol(m, 0, -a * 0.8, 0.25); kol(m, 1, a * 0.8, 0.25); m.position.y = -0.85 * (1 - M.cos(a)); }
    function dur(m) { m.userData.bacak.forEach(function (b) { b.rotation.x = 0; }); m.position.y = 0; }
    function zemin(o, c) { var y = E.mesh(new T.PlaneGeometry(60, 44), pl(c, 0.95), 0, 0, 0); y.rotation.x = -PI / 2; o.add(y); }
    function pit(o) {
      zemin(o, "#8b8683"); var i; for (i = -6; i <= 6; i++) o.add(kutu(1.5, 3.3, 0.05, pl(i % 2 ? "#c9c3be" : "#d3cdc8", 0.95), i * 1.52, 0, -2.1, 0.01)); o.add(cub(0.03, 20, me(), "x", 0, 3.34, -2.08), kutu(40, 12, 0.1, pl("#6f6a6c", 1), 0, 0, -4.5));
      /* takım tezgâhı ve sandıkları */
      o.add(kutu(1.5, 0.06, 0.6, pl("#b98a58", 0.7), -2.6, 0.8, -1.55), kutu(0.5, 0.26, 0.3, pl(KIR), -2.9, 0.86, -1.55, 0.03), kutu(0.52, 0.03, 0.32, pl(KOYU), -2.9, 1.12, -1.55), kutu(0.3, 0.16, 0.24, pl(SARI), -2.35, 0.86, -1.5, 0.03)); [-1, 1].forEach(function (k) { [-1, 1].forEach(function (q) { o.add(kutu(0.06, 0.8, 0.06, me("#8d8a8e"), -2.6 + k * 0.68, 0, -1.55 + q * 0.24, 0.01)); }); });
    }
    function araba(o) { var al = me("#c4c1c6"); o.add(kutu(1.05, 0.05, 0.95, pl("#7a726e"), 0, 0.3, 0)); [-1, 1].forEach(function (k) { [-1, 1].forEach(function (q) { o.add(cub(0.08, 0.05, pl(KOYU), "z", k * 0.42, 0.08, q * 0.38), kutu(0.05, 0.16, 0.08, al, k * 0.42, 0.14, q * 0.38, 0.008)); }); }); }
    function saha(o) {
      zemin(o, "#7d7a7c"); o.add(kutu(44, 14, 0.1, pl("#434b59", 1), 0, 0, -6.4)); var i, k; for (i = 0; i < 4; i++) o.add(kutu(30, 0.42, 0.7, pl(i % 2 ? "#66718a" : "#58637a", 1), 0, i * 0.42, -4.4 - i * 0.45));
      for (i = -9; i <= 9; i++) o.add(kutu(0.05, 0.52, 0.05, me(), i * 1.4, 0, -2.6, 0.01)); [0.06, 0.5].forEach(function (y) { o.add(kutu(26, 0.05, 0.06, me(), 0, y, -2.6, 0.01)); }); k = E.mesh(new T.PlaneGeometry(26, 0.42), E.mat("#dfe6ea", { transparent: true, opacity: 0.3 }), 0, 0.3, -2.6); o.add(k); o.add(put(E.mesh(new T.PlaneGeometry(0.06, 5.2), pl("#f5f4f4", 0.9)), 0, 0.004, 0, -PI / 2));
    }
    /* robot tek: sırası gelen sahneye taşınır. Verisi gelene kadar yerinde sade robot durur, hiç gelmezse o kalır */
    var rob = new T.Group(), numara = []; rob.scale.setScalar(0.25);
    function robotKoy(o) { rob.remove(rob.children[0]); rob.add(o); numara = []; o.traverse(function (x) { if (x.isMesh) { x.castShadow = x.receiveShadow = !x.material.transparent; var p = x.geometry.parameters; if (p && p.width === 1.3 && p.height === 0.406) { x.userData.harf = 0.266; if (!x.userData.one) { x.userData.one = 1; x.translateZ(0.13); x.material.toneMapped = false; } /* kumaşa gömülmesin, ince parçaların arkasında kalmasın */ numara.push(x); } } }); }
    function betik(u, f, h) { var b = document.createElement("script"); b.src = u; b.onload = f; b.onerror = h; document.head.append(b); }
    var sade = FRC.robot(); sade.rotation.y = PI; /* sade robotun numarası arkada, o yüz öne gelir */ robotKoy(sade); function robotGetir(f) { betik("lib/robot.js?v=3", function () { ROBOT.yavas(function (o) { robotKoy(o); f(); }); }, f); }

    /* her sahne: [grup, yerleştir(durum, t), ölçülecekler] */
    var KUR = {
      duyuru: function (o) {
        saha(o); var b = new T.Group(), mv = pl("#2f5f9e", 0.8); [-1, 1].forEach(function (k) { b.add(kutu(0.84, 0.13, 0.09, mv, 0, 0.06, k * 0.38, 0.03), kutu(0.09, 0.13, 0.84, mv, k * 0.38, 0.06, 0, 0.03), kutu(0.05, 0.86, 0.05, me(), 0.1, 0.14, k * 0.2, 0.008)); [-1, 1].forEach(function (q) { b.add(cub(0.05, 0.05, pl(KOYU), "z", k * 0.26, 0.05, q * 0.28)); }); }); b.add(kutu(0.7, 0.03, 0.7, pl(KOYU), 0, 0.14, 0), kutu(0.05, 0.05, 0.45, me(), 0.1, 0.98, 0, 0.008), kutu(0.56, 0.05, 0.3, me("#8d8a8e"), -0.1, 0.62, 0), kutu(0.34, 0.4, 0.4, pl("#d9d5d1"), -0.2, 0.17, 0), put(yazi(0.36, 0.1, "#2f5f9e", [["9991", 270, 0.54, "#f5f4f4"]]), 0, 0.125, 0.427)); b.position.z = 1.55; o.add(b);
        return [function (d) { rob.position.set(d.x, 0, 0); rob.rotation.y = d.yon; b.position.x = d.rakip; b.visible = d.rakip < 3.6 && d.rakip > -4.6; }, { robot: function () { return [rob]; }, numara: function () { return numara; } }];
      },
      atis: function (o) {
        saha(o); var hd = new T.Group(), sar = pl(SARI, 0.7), i, tp = [], p = manken({ ust: "#5b6470", alt: "#2f3238", sac: "#3a2a20" }); hd.add(put(Q.lathe([[0.14, 0], [0.2, 0.05], [0.56, 0.5], [0.6, 0.5], [0.6, 0.55], [0.54, 0.55]], pl(KIR, 0.6), 40), 0, 1.08, 0), kutu(0.7, 0.08, 0.7, pl(KOYU), 0, 0, 0), kutu(0.26, 1.02, 0.26, me("#8d8a8e"), 0, 0.08, 0)); hd.traverse(function (x) { if (x.isMesh) x.material.side = T.DoubleSide; }); hd.position.x = 1.8; o.add(hd); for (i = 0; i < 3; i++) { tp.push(top(0.09, sar, 0, 0, 0)); o.add(tp[i]); } p.position.z = 2.7; o.add(p);
        return [function (d) { rob.position.set(d.x, 0, 0); rob.rotation.y = 0; tp.forEach(function (b, j) { var q = d.top[j]; b.visible = q.u > 0 && q.u < 1; b.position.set(q.x, q.y, 0); b.userData.say = q.u > 0.1 && q.u < 0.9; }); yuru(p, d.gecen, true); }, { robot: function () { return [rob]; }, hedef: function () { return [hd]; }, top: function () { return tp.filter(function (b) { return b.visible && b.userData.say; }); } }];
      },
      sponsor: function (o) {
        pit(o); araba(o); var a = manken({ ust: FORMA, sac: "#4a2f20", uzun: 1 }), b = manken({ ust: FORMA, sac: KOYU }), p = manken({ ust: "#5f7f6b", sac: "#6b4a30", alt: "#2f3238" }), pn = new T.Group(), ic = G(kutu(1.56, 0.5, 0.03, pl("#2a2020"), 0, 0, 0, 0.01)), y = put(yazi(1.5, 0.44, AK, [["TEŞEKKÜRLER", 74, 0.24, "#8c2a26"], ["ÖRNEK FIRIN", 142, 0.63, "#12110f"]]), 0, 0.25, 0.018); a.position.set(-0.95, 0, 0.12); b.position.set(0.95, 0, 0.12); p.position.z = 2.2; ic.add(y); pn.add(ic); o.add(a, b, p, pn);
        return [function (d) { var q = kar(0.42, 0.84, d.kalk), e; rob.position.set(0, 0.35, 0); rob.rotation.y = -PI / 2; kol(a, 1, q, 0.55); kol(b, 0, q, 0.55); e = el(q, 0.55); pn.position.set(0, e.y - 0.08 + d.kalk * 0.02, 0.12 + e.z + 0.07); pn.rotation.x = -(1 - d.kalk) * 1.35; yuru(p, d.gecen); }, { pano: function () { return [y]; }, numara: function () { return numara; } }];
      },
      uye: function (o) {
        pit(o); araba(o); var a = manken({ ust: FORMA, sac: "#3a2a20", topuz: 1 }), b = manken({ ust: FORMA, sac: "#7a4e2c" }), p = manken({ ust: "#54657d", sac: KOYU, alt: "#2f3238" }), an = G(kutu(0.022, 0.24, 0.014, me("#dedbd8"), 0, -0.1, 0, 0.005), E.mesh(new T.TorusGeometry(0.03, 0.012, 10, 20), me("#dedbd8"), 0, 0.15, 0)), t = put(yazi(0.86, 0.56, "#f7f6f4", [["Wi-Fi: pit-ornek", 84, 0.32, "#3a3f4a"], ["Şifre: ornek1234", 100, 0.64, "#a92e26"]]), 2.5, 1.5, -1.36), z = kutu(0.12, 0.09, 0.2, pl(SARI), 0, -0.06, 0.05); a.position.set(-0.95, 0, 0.12); a.rotation.y = PI / 2; a.userData.el[1].add(put(an, 0, 0, 0.03, 1.2)); b.position.z = 0.12; b.userData.el[0].add(z); p.position.z = 2.2;
        o.add(a, b, p, t, kutu(0.92, 0.62, 0.03, me(), 2.5, 1.19, -1.385, 0.01)); [-1, 1].forEach(function (k) { o.add(kutu(0.04, 1.2, 0.04, me(), 2.5 + k * 0.4, 0, -1.4, 0.008)); });
        return [function (d, sn) { var q = M.sin(sn * 3.2) * 0.09; rob.position.set(0, 0.35, 0); rob.rotation.y = -0.62; kol(a, 0, 0.75, 0.5); kol(a, 1, 0.85 + q, 0.55 - q); if (d.yuruyor) yuru(b, d.x, sn < 4); else { b.position.x = d.x; b.rotation.y = -PI / 2; dur(b); } kollar(b, d.yuruyor ? 0.5 : kar(0.4, 0.95, d.kol), 0.6); yuru(p, d.gecen, true); }, { robot: function () { return [rob]; }, yuzler: function () { return [a.userData.bas, b.userData.bas]; }, sifre: function () { return [t]; } }];
      },
      odul: function (o) {
        zemin(o, "#6d686a"); var i, l = [], al = E.mat("#e0b13c", { roughness: 0.28, metalness: 0.7 }), ku = new T.Group(), p = manken({ ust: "#5b6470", sac: "#5a4030", alt: "#2f3238", uzun: 1 }); for (i = -7; i <= 7; i++) o.add(kutu(1.5, 9, 0.08, pl(i % 2 ? "#2f4a6e" : "#35527a", 0.95), i * 1.5, 0, -2, 0.02)); o.add(kutu(8, 0.28, 1.5, pl("#4a4447"), 0, 0, -0.1, 0.02), kutu(8.02, 0.05, 1.52, pl("#c9c3be"), 0, 0.26, -0.1, 0.01));
        [["#4a2f20", 1, 0], [KOYU, 0, 0], ["#8a5a34", 0, 1]].forEach(function (x, j) { var m = manken({ ust: FORMA, sac: x[0], uzun: x[1], topuz: x[2] }); m.position.set((j - 1) * 0.78, 0.31, j === 1 ? 0.12 : 0); l.push(m); o.add(m); }); l[1].userData.omuz.forEach(function (a, j) { a.rotation.z = (j ? -1 : 1) * 0.12; });
        ku.add(Q.lathe([[0, 0], [0.09, 0], [0.09, 0.03], [0.03, 0.06], [0.025, 0.13], [0.08, 0.17], [0.13, 0.27], [0.145, 0.4], [0.13, 0.4], [0.11, 0.28], [0, 0.2]], al, 36), kutu(0.2, 0.07, 0.2, pl(KOYU), 0, -0.07, 0)); [-1, 1].forEach(function (k) { ku.add(put(E.mesh(new T.TorusGeometry(0.06, 0.013, 10, 24), al), k * 0.165, 0.3, 0)); }); o.add(ku); p.position.z = 0.5; /* sahnenin önünden geçer, yüzleri kapatır */ var ust = new T.Group(); ust.position.y = 0.31; ust.add(p); o.add(ust);
        return [function (d) { kollar(l[1], d.omuz, d.dirsek); ku.position.set(0, 0.31 + d.kupa + 0.07, 0.12 + d.kupaZ); kol(l[0], 1, 0.05, 0.1); kol(l[0], 0, kar(0.05, 2.5, d.k), kar(0.1, 0.45, d.k)); kol(l[2], 0, 0.05, 0.1); kol(l[2], 1, kar(0.05, 2.5, d.k), kar(0.1, 0.45, d.k)); yuru(p, d.gecen); }, { kupa: function () { return [ku]; }, gecen: function () { return [p]; }, yuzler: function () { return l.map(function (m) { return m.userData.bas; }); } }];
      }
    };
    function ac(is) { if (simdi) s.remove(simdi.g); if (!hazir[is.id]) { var o = new T.Group(), k = KUR[is.id](o); hazir[is.id] = { g: o, koy: k[0], oge: k[1], is: is, robot: !!k[1].robot || !!k[1].numara }; } simdi = hazir[is.id]; if (simdi.robot) simdi.g.add(rob); s.add(simdi.g); }
    function kamera() { var k = simdi.is.kam, y; kam.position.fromArray(k[0]); kam.rotation.order = "YXZ"; kam.lookAt(k[1][0], k[1][1], k[1][2]); y = kam.rotation; kam.rotation.set(y.x + bak.y, y.y - bak.x, 0); kam.fov = bak.f; kam.aspect = w / h; kam.updateProjectionMatrix(); kam.updateMatrixWorld(true); }
    function sahnele(t) { simdi.koy(simdi.is.durum(t), t); simdi.g.updateMatrixWorld(true); }
    function ciz(t) { if (!simdi) return; sahnele(t); kamera(); r.render(s, kam); }

    /* ---------- ölçüm ---------- */
    var BEYAZ = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }), KARA = new T.MeshBasicMaterial({ color: 0, side: T.DoubleSide }), BOS = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), hf;
    /* konuyu kadrajın üç katı eninde ve boyunda çizer; ortadaki kare kadrajdır. engel: önündekiler de çizilsin */
    function say(l, engel) {
      var n = 240, m = M.round(n * h / w), W = n * 3, H = m * 3, eski = [], p = new Uint8Array(W * H * 4), i, x, y, o = { ic: 0, hep: 0, y0: 1e9, y1: -1 }, ortam = s.environment, golge = r.shadowMap.autoUpdate; if (!hf || hf.width !== W || hf.height !== H) { if (hf) hf.dispose(); hf = new T.WebGLRenderTarget(W, H); }
      var bizim = new Set(); l.forEach(function (a) { a.traverse(function (b) { bizim.add(b); }); }); s.traverse(function (a) { if (!a.isMesh) return; var b = bizim.has(a); eski.push([a, a.material]); if (!b && (!engel || a.material.transparent)) a.material = BOS; else a.material = b ? BEYAZ : KARA; });
      s.environment = null; r.shadowMap.autoUpdate = false; kam.setViewOffset(n, m, -n, -m, W, H); r.setRenderTarget(hf); r.setClearColor(0, 1); r.clear(); r.render(s, kam); r.readRenderTargetPixels(hf, 0, 0, W, H, p); r.setRenderTarget(null); kam.clearViewOffset(); s.environment = ortam; r.shadowMap.autoUpdate = golge; eski.forEach(function (a) { a[0].material = a[1]; });
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (p[(y * W + x) * 4] > 127) { o.hep++; o.y0 = M.min(o.y0, y); o.y1 = M.max(o.y1, y); if (x >= n && x < n * 2 && y >= m && y < m * 2) o.ic++; } o.mm = o.y1 < 0 ? 0 : (o.y1 - o.y0 + 1) / n * EN; return o;
    }
    /* yazının büyük harfi telefonda kaç mm: levhanın izdüşümünden; yan duran yazı ayrıca işaretlenir */
    function harf(a) { var p = a.geometry.parameters, v = [[-0.5, 0], [0.5, 0], [0, -0.5], [0, 0.5]].map(function (q) { var z = new T.Vector3(q[0] * p.width, q[1] * p.height, 0).applyMatrix4(a.matrixWorld).project(kam); return [z.x * EN / 2, z.y * EN / 2 * h / w]; }), en = M.hypot(v[1][0] - v[0][0], v[1][1] - v[0][1]), by = M.hypot(v[3][0] - v[2][0], v[3][1] - v[2][1]), k = a.userData.harf / p.height, nor = new T.Vector3(0, 0, 1).transformDirection(a.matrixWorld), g = kam.position.clone().sub(a.getWorldPosition(new T.Vector3())).normalize(), c = nor.dot(g); return { mm: M.min(by, en * p.height / p.width) * k, c: c }; }
    function olcu(l, tek) { var a = say(l, false), b = a.ic ? say(l, true) : a; return { ic: a.hep ? a.ic / a.hep : 0, acik: a.ic ? b.ic / a.ic : 0, mm: tek ? 0 : a.mm }; }
    function olc(t) {
      var is = simdi.is, m = { oge: {}, an: is.an ? is.an(is.durum(t)) : "", iz: 0 }, e = 0.05; ciz(t); if (is.iz) m.iz = is.iz(is.durum(M.min(SURE, t + e)), is.durum(M.max(0, t - e)), M.min(SURE, t + e) - M.max(0, t - e));
      is.kosul.forEach(function (k) { var ad = k[1], l; if (!simdi.oge[ad] || m.oge[ad]) return; l = simdi.oge[ad](); if (!l.length) return m.oge[ad] = { ic: 0, acik: 0, mm: 0 };
        if (ad === "yuzler") { /* her yüz ayrı ölçülür, en kötüsü sayılır */ return m.oge[ad] = l.map(function (x) { return olcu([x]); }).reduce(function (a, b) { return { ic: M.min(a.ic, b.ic), acik: M.min(a.acik, b.acik), mm: M.min(a.mm, b.mm) }; }); }
        if (ad === "top") { return m.oge[ad] = l.map(function (x) { return olcu([x]); }).reduce(function (a, b) { return b.ic * b.acik > a.ic * a.acik ? b : a; }); }
        if (k[0] === "tam" || ad === "gecen") return m.oge[ad] = olcu(l); var en = l.map(function (x) { return { x: x, h: harf(x) }; }).sort(function (a, b) { return b.h.c - a.h.c; })[0], o = olcu([en.x], true); o.mm = en.h.mm; o.yan = en.h.c < 0.6; m.oge[ad] = o; });
      ciz(t); return m;
    }
    return { cv: cv, ac: ac, ciz: ciz, olc: olc, bak: bak, robotGetir: robotGetir, boyut: function (a, b) { w = a; h = b; r.setPixelRatio(AKICI.oran(a, b)); r.setSize(a, b, false); } };
  })();

  /* ---------- sayfa ---------- */
  var kok = document.getElementById("kare"), R = RENK.media, H = document.documentElement, no = 0, t = 0, oynuyor = false, saat = 0, son = 0, vizor = null, resim = {}, kucuk = {}, biten = [], GENIS = 44; H.style.setProperty("--z", R[0]); document.querySelector('meta[name="theme-color"]').content = R[0]; document.body.classList.add(R[1] === "#fff" ? "salon" : "acik");
  try { biten = JSON.parse(localStorage.getItem("ep-kare")) || []; if (!Array.isArray(biten)) biten = []; } catch (e) { biten = []; }
  function n(ad, c, y) { var e = document.createElement(ad); if (c) e.className = c; if (y != null) e.textContent = y; return e; }
  function sv(d, c) { var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS("http://www.w3.org/2000/svg", "path"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", d); if (c) p.setAttribute("class", c); s.append(p); return s; }
  /* yeni gelen düğme ilk yarım saniyede ve basılı tutulan tuşta çalışmaz */
  function bas(b, f, hemen) { var t0 = performance.now(); b.type = "button"; b.onclick = function () { if (hemen || performance.now() - t0 > 400) f(); }; b.addEventListener("keydown", function (e) { if (e.repeat && !hemen && (e.key === "Enter" || e.key === " ")) e.preventDefault(); }); return b; }
  function dugme(y, f, c) { return bas(n("button", "dugme" + (c ? " " + c : ""), y), f); }
  function yuv(ad, d, f, c) { var b = bas(n("button", "yuv"), f, true); b.setAttribute("aria-label", ad); b.append(sv(d, c)); return b; }
  function genis() { return oran() < 1 ? 54 : GENIS; } function oran() { return innerWidth < 600 ? 4 / 5 : 4 / 3; }
  function sinir() { var b = CIZ.bak; b.f = M.max(9, M.min(genis(), b.f)); b.x = M.max(-0.6, M.min(0.6, b.x)); b.y = M.max(-0.4, M.min(0.4, b.y)); ciz(); }
  function kaydir(x, y) { CIZ.bak.x += x; CIZ.bak.y += y; sinir(); } function yakinlas(k) { CIZ.bak.f = 2 * M.atan(M.tan(CIZ.bak.f * PI / 360) * k) * 360 / PI / 2; sinir(); }
  function ciz() { if (vizor) CIZ.ciz(t); }
  function sigdir() {
    var sh = kok.querySelector(".sahne"), c, W, B, o = oran(), g; if (!sh) return; c = getComputedStyle(sh); W = sh.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); B = sh.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom); W = M.floor(M.max(120, M.min(W, B * o))); B = M.round(W / o);
    if (vizor) { vizor.style.width = W + "px"; vizor.style.height = B + "px"; CIZ.boyut(W, B); sinir(); } else if (g = sh.querySelector(".gonderi")) { g.style.width = W + "px"; B = sh.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom); for (var i = 0; i < 4 && g.offsetHeight > B; i++) g.style.width = M.floor(g.offsetWidth * B / g.offsetHeight * 0.985) + "px"; }
  }
  function zamanYaz() { var z = kok.querySelector(".zaman input"); if (!z) return; z.value = M.round(t * 20); z.setAttribute("aria-valuetext", bir(t) + " saniye"); }
  function oynat(e) { var b = kok.querySelector(".oynat"); oynuyor = e; cancelAnimationFrame(saat); if (b) { b.setAttribute("aria-label", e ? "Durdur" : "Oynat"); b.replaceChildren(e ? sv("M8 5v14M16 5v14") : sv("M7 4.500v15l12.500-7.500z", "dolu")); } if (!e) return; if (t >= SURE) t = 0; son = 0; saat = requestAnimationFrame(akis); }
  function akis(z) { if (!oynuyor || !vizor) return; if (son) t = M.min(SURE, t + M.min(0.1, (z - son) / 1000)); son = z; ciz(); zamanYaz(); if (t >= SURE) return oynat(false); saat = requestAnimationFrame(akis); }

  function ac(i, ayni) {
    no = i; var is = IS[i], sh = n("section", "sahne"), y = n("section", "yan"), v = vizor = n("div", "vizor"), ay = n("div", "kumanda"), z = n("div", "zaman"), k = n("input"), yk = n("div", "yakin"), h = n("h1", "", is.ad), alt = n("div", "alt"), j;
    if (!ayni) { t = 0; CIZ.bak.x = is.kam[2][0]; CIZ.bak.y = is.kam[2][1]; CIZ.bak.f = genis(); } CIZ.ac(is); v.tabIndex = 0; v.setAttribute("role", "group"); v.setAttribute("aria-label", "Vizör. Ok tuşları kadrajı kaydırır, artı ve eksi yakınlaştırır."); v.append(CIZ.cv); for (j = 0; j < 4; j++) v.append(n("i")); tut(v); sh.append(v);
    k.type = "range"; k.min = 0; k.max = SURE * 20; k.step = 1; k.setAttribute("aria-label", "An"); k.oninput = function () { if (oynuyor) oynat(false); t = k.value / 20; k.setAttribute("aria-valuetext", bir(t) + " saniye"); ciz(); }; z.append(yuv("Oynat", "M7 4.500v15l12.500-7.500z", function () { oynat(!oynuyor); }, "dolu"), k); z.firstChild.classList.add("oynat");
    yk.append(n("span", "", "Yakınlık"), yuv("Uzaklaş", "M5 12h14", function () { yakinlas(1.14); }), yuv("Yakınlaş", "M5 12h14M12 5v14", function () { yakinlas(1 / 1.14); })); ay.append(z, yk); h.tabIndex = -1; alt.append(dugme("Çek", cek)); y.append(n("p", "kacinci", i + 1 + " / " + IS.length), h, n("p", "istek", is.istek), ay, alt);
    kok.className = "kare"; kok.replaceChildren(KAYIT.ust("kareyi-sec.html", "index.html"), sh, y); scrollTo(0, 0); sigdir(); zamanYaz(); h.focus({ preventScroll: true }); try { history.replaceState(null, "", "#" + is.id); } catch (e) { /* file:// */ } if (!ayni && !az()) oynat(true); else oynat(false);
  }
  /* tek parmak kaydırır, iki parmak ve tekerlek yakınlaştırır */
  function tut(v) {
    var p = {}, ara0 = 0; function l() { return Object.keys(p).map(function (k) { return p[k]; }); }
    v.onpointerdown = function (e) { p[e.pointerId] = [e.clientX, e.clientY]; ara0 = 0; try { v.setPointerCapture(e.pointerId); } catch (x) { /* bırakılmış */ } };
    v.onpointermove = function (e) { var q = p[e.pointerId], a, d, k; if (!q) return; a = l(); if (a.length === 1) { k = CIZ.bak.f * PI / 180 / v.clientHeight; kaydir(-(e.clientX - q[0]) * k, (e.clientY - q[1]) * k); } p[e.pointerId] = [e.clientX, e.clientY]; if (a.length === 2) { a = l(); d = M.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (ara0 && d) yakinlas(ara0 / d); ara0 = d; } };
    v.onpointerup = v.onpointercancel = function (e) { delete p[e.pointerId]; ara0 = 0; }; v.addEventListener("wheel", function (e) { e.preventDefault(); yakinlas(M.exp(M.max(-60, M.min(60, e.deltaY)) * 0.0022)); }, { passive: false });
  }
  addEventListener("keydown", function (e) {
    if (!vizor || e.ctrlKey || e.metaKey || e.altKey) return; var k = CIZ.bak.f * PI / 180 * 0.05, o = { ArrowLeft: [-k, 0], ArrowRight: [k, 0], ArrowUp: [0, k], ArrowDown: [0, -k] }[e.key];
    if (o && e.target.type !== "range") { e.preventDefault(); kaydir(o[0], o[1]); } else if (e.key === "+" || e.key === "=") { e.preventDefault(); yakinlas(1 / 1.08); } else if (e.key === "-") { e.preventDefault(); yakinlas(1.08); }
  });
  function gonderi(is, c) { var f = n("figure", "gonderi"), a = n("figcaption"); c.setAttribute("role", "img"); c.setAttribute("aria-label", "Çektiğin kare: " + is.ad); a.append(n("b", "", window.MARKA && MARKA.no ? "Takım " + MARKA.no : window.MARKA && MARKA.ad || "Spatium"), is.yazi); f.append(c, a); return f; }
  function kopya(c) { var d = n("canvas"); d.width = c.width; d.height = c.height; d.getContext("2d").drawImage(c, 0, 0); return d; }
  /* kareler bu sekmede kalır: dersten dönünce ve yenileyince bitiş ekranı dolu açılır */
  function sakla() { try { sessionStorage.setItem("ep-kare-resim", JSON.stringify(kucuk)); } catch (e) { /* yer yoksa karesiz sürer */ } }
  function kucult(c) { var d = n("canvas"); d.width = 480; d.height = M.round(480 * c.height / c.width); d.getContext("2d").drawImage(c, 0, 0, d.width, d.height); return d.toDataURL("image/jpeg", 0.8); }
  function getir() { try { kucuk = JSON.parse(sessionStorage.getItem("ep-kare-resim")) || {}; } catch (e) { kucuk = {}; } IS.forEach(function (x) { if (!kucuk[x.id]) return; resim[x.id] = new Image(); resim[x.id].src = kucuk[x.id]; }); }
  function cek() {
    oynat(false); var is = IS[no], m = CIZ.olc(t), s = karar(is, m), c = kopya(CIZ.cv), f, sh = kok.querySelector(".sahne"), y = kok.querySelector(".yan"), h = n("h1", "", s.tamam ? "Bu kare olur" : "Bir kare daha çek"), l = n("ul", "gozlem"), alt = n("div", "alt"), bas1; vizor = null; h.tabIndex = -1;
    TINI.cal(s.tamam ? "dogru" : "yanlis"); if (s.tamam) { resim[is.id] = c; kucuk[is.id] = kucult(c); sakla(); if (biten.indexOf(is.id) < 0) { biten.push(is.id); try { localStorage.setItem("ep-kare", JSON.stringify(biten)); } catch (e) { /* saklanamazsa oyun yine sürer */ } } }
    s.soz.forEach(function (x) { var li = n("li"), p = n("span"); li.append(sv(x[0] ? "M5 12.500l5 5L19.500 7" : "M6.500 6.500l11 11M17.500 6.500l-11 11"), p); p.append(n("span", "sr", x[0] ? "İyi: " : "Düzelt: "), x[1]); l.append(li); });
    function yine() { ac(no, true); } function ileri() { if (no + 1 < IS.length) ac(no + 1); else bitti(); } bas1 = s.tamam ? dugme(no + 1 < IS.length ? "Sıradaki iş" : "Kareleri gör", ileri) : dugme("Yeniden çek", yine); alt.append(bas1, s.tamam ? dugme("Yeniden çek", yine, "ikinci") : dugme(no + 1 < IS.length ? "Bu işi geç" : "Bitir", ileri, "ikinci"));
    f = gonderi(is, c); f.classList.add("gel"); sh.replaceChildren(f); y.classList.add("cekildi"); y.replaceChildren(n("p", "kacinci", is.ad), h, l, alt); sigdir(); h.focus({ preventScroll: true }); window.KARE_DENEME.son = { m: m, s: s };
  }
  function bitti() {
    TINI.cal("bitti"); vizor = null; oynat(false); try { history.replaceState({ bitti: true }, ""); } catch (e) { /* file:// */ } var h = n("h1", "", IS.every(function (x) { return resim[x.id]; }) ? "Beş kare, beş paylaşım" : "Karelerin"), l = n("ul", "isler"), p = n("p", "", "Paylaşmadan önce iki adım daha var: karede görünenlerden izin al, sonra mentora onaylat. "), a = n("a", "", "Dersi: Paylaşmadan önce"), alt = n("div", "altta"); a.href = "ders.html#pm02l01"; p.append(a); h.tabIndex = -1;
    IS.forEach(function (x, i) { var li = n("li"), b = bas(n("button"), function () { ac(i); }); if (resim[x.id]) b.append(gonderi(x, resim[x.id])); else b.append(n("div", "bos", x.ad + (biten.indexOf(x.id) < 0 ? ": bu kareyi daha çekmedin" : ": yeniden çek"))); li.append(b); l.append(li); });
    alt.append(dugme("Baştan oyna", function () { resim = {}; kucuk = {}; sakla(); ac(0); })); kok.className = "bitti"; kok.replaceChildren(KAYIT.ust("kareyi-sec.html", "index.html"), h, p, l, alt); scrollTo(0, 0); h.focus({ preventScroll: true });
  }
  function basla() {
    if (!CIZ) { var h = n("h1", "", "Kareyi seç"); kok.className = "bitti"; return kok.replaceChildren(KAYIT.ust("kareyi-sec.html", "index.html"), h, n("p", "", "Bu oyun 3B sahne çiziyor, bu cihazda açılamadı. Başka bir tarayıcıda dene.")); }
    getir(); if (history.state && history.state.bitti) { bitti(); return CIZ.robotGetir(ciz); }
    var i = IS.findIndex(function (x) { return "#" + x.id === location.hash; }); if (i < 0) i = IS.findIndex(function (x) { return biten.indexOf(x.id) < 0; }); ac(i < 0 ? 0 : i); CIZ.robotGetir(ciz);
  }
  addEventListener("resize", sigdir); window.KARE_DENEME = { IS: IS, CIZ: CIZ, ac: ac, cek: cek, bitti: bitti, git: function (sn, x, y, f) { oynat(false); t = sn; CIZ.bak.x = x; CIZ.bak.y = y; CIZ.bak.f = f; sinir(); zamanYaz(); } };
  (document.fonts ? Promise.all([document.fonts.load("600 30px 'IBM Plex Sans'", "Şş59"), document.fonts.ready]) : Promise.resolve()).then(basla, basla);
})();
