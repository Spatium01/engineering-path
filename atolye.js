/* Atölyede ne yanlış?: üç küçük sahnede tehlikeli olana dokunulur, sahnedeki yanlış düzelir.
   m: FIRST güvenlik kılavuzundaki (Rev. Sep 2026) bölüm numaraları. Kılavuzda olmayanlar: robot lambasının anlamı WPILib'den, kolu takozla destekleme m13l03 dersinden, işlerin sırası bizim önerimiz. Sahneler örnektir, bütün tehlikeleri göstermez.
   y: 1 tehlike, 0 şüpheli görünen ama doğru olan. Biten sahneler "ep-atolye" kaydında durur. */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  /* adresler 2026-12-29'da okundu */
  var KAYNAK = {
    first: ["FIRST güvenlik kılavuzu", "https://www.firstinspires.org/hubfs/web/program/all/safety-manual.pdf"],
    lamba: ["WPILib, durum ışıkları", "https://docs.wpilib.org/en/stable/docs/hardware/hardware-basics/status-lights-ref.html"]
  };
  /* id, y, yer: ekran okuyucuda ve düz görünümde görülen durum (yargı içermez), b: bulunca başlık, n: neden ve ne yapılır, m: kılavuz bölümü */
  var SAHNE = [
    { id: "tezgah", ad: "Tezgâh başı", s: "Tezgâhta ne yanlış?", i: [
      { id: "sac", y: 1, yer: "Matkap başında açık, uzun saç", b: "Saç açık.", n: "Dönen mil saçı kapıp çekebilir; makineye geçmeden saçını topla.", m: "6.1" },
      { id: "eldiven", y: 1, yer: "Matkap başında eldivenli el", b: "Matkapta eldiven.", n: "Dönen uç eldiveni kapıp eli içeri çekebilir; matkap tezgâhında eldiveni çıkar.", m: "3.2.1" },
      { id: "gozluk", y: 1, yer: "Eğe yapan öğrenci, gözleri açıkta", b: "Gözlük yok.", n: "Talaş göze sıçrayabilir; el aletiyle çalışırken de koruyucu gözlük tak.", m: "4.1.1" },
      { id: "terlik", y: 1, yer: "Tezgâh başında terlikli ayak", b: "Ayakta terlik.", n: "Düşen parça ayağı yaralar; ayağın tamamını örten sağlam ayakkabı giy.", m: "4.4.1" },
      { id: "gozlukvar", y: 0, yer: "Matkap başında gözlüklü yüz", b: "Burası doğru.", n: "Koruyucu gözlüğü takılı.", m: "4.1.1" },
      { id: "siper", y: 0, yer: "Matkap ucunun çevresinde saydam siper", b: "Burası doğru.", n: "Saydam siper yerinde. Siperi olmayan makine kullanılmaz.", m: "3.3" },
      { id: "pano", y: 0, yer: "Panoda asılı takımlar", b: "Burası doğru.", n: "Takımlar yerinde, tezgâhın üstü derli toplu.", m: "3.2.2" }] },
    { id: "robot", ad: "Robotun başı", s: "Robota dokunmadan önce ne yanlış?", ders: ["m13l03", "Önce havayı boşalt"], sira: "Robotu devre dışı bırak, kolu indir ya da destekle, gücü kes, havayı boşalt.", i: [
      { id: "kol", y: 1, yer: "Havada duran robot kolu, altı boş", b: "Kol havada, desteği yok.", n: "Güç ya da hava kesilince düşebilir; robotu devre dışı bırak, kolu indir ya da takozla destekle.", m: "3.1.3" },
      { id: "elektrik", y: 1, yer: "Yanan robot lambası, fişi takılı akü", b: "Lamba yanıyor.", n: "Robotta elektrik var; gücü ana kesiciden kes, akünün fişini çek. Sönük lambaya tek başına güvenme.", m: "3.1.1", k: "lamba" },
      { id: "hava", y: 1, yer: "Göstergesi sıfırın üstünde hava deposu", b: "Depoda hava var.", n: "Basınç kolu ansızın oynatabilir; kol güvende, güç kesikken tahliyeyi aç, her göstergede sıfırı gör.", m: "3.1.2" },
      { id: "cekic", y: 1, yer: "Yüksek rafın kenarında çekiç", b: "Çekiç yüksekte, kenarda.", n: "Düşerse altındakine çarpar; yüksekte takım bırakma, işin bitince yerine koy.", m: "3.2.2" },
      { id: "takoz", y: 0, yer: "İki yanında takoz olan teker", b: "Burası doğru.", n: "Tekerin iki yanında takoz var, araba iki yöne de kaymaz.", m: "5.4" },
      { id: "kutu", y: 0, yer: "Alt rafta kapalı takım kutusu", b: "Burası doğru.", n: "Kutu kapalı ve altta, takımlar içinde.", m: "3.2.2" },
      { id: "gozlukvar", y: 0, yer: "Robotun yanında gözlüklü öğrenci", b: "Burası doğru.", n: "Robotta çalışırken koruyucu gözlüğü takılı.", m: "4.1.1" }] },
    { id: "aku", ad: "Akü köşesi", s: "Akü köşesinde ne yanlış?", i: [
      { id: "kutup", y: 1, yer: "Açık akü kutuplarının üstünde anahtar", b: "Anahtar kutupların üstünde.", n: "Metal iki kutba birden değince kısa devre olur, akü patlayabilir; takımı uzak tut, kutupları bantla.", m: "3.5.5" },
      { id: "tasima", y: 1, yer: "Kablosundan tutulup taşınan akü", b: "Akü kablosundan taşınıyor.", n: "Düşen akü gözle görülmeden çatlayıp asit sızdırabilir; kablosundan değil, gövdesinden tut.", m: "3.5.1, 3.5.5" },
      { id: "kablo", y: 1, yer: "Geçidin ortasından geçen kablo", b: "Kablo geçidin ortasında.", n: "Birinin ayağı takılır; kabloyu duvar dibinden geçir, geçidi boş bırak.", m: "7.3.2" },
      { id: "priz", y: 1, yer: "Çoklu prize takılı ikinci çoklu priz", b: "Çoklu priz, çoklu prize takılı.", n: "Birinci priz aşırı yüklenebilir; ikisini de ayrı duvar prizine tak.", m: "3.4" },
      { id: "bantli", y: 0, yer: "Kutupları kaplı akü", b: "Burası doğru.", n: "Kutupları yalıtılmış; yine de üstüne metal koyma.", m: "3.5.5" },
      { id: "sarj", y: 0, yer: "Çevresi boş şarj aleti", b: "Burası doğru.", n: "Çevresi açık, hava dolaşıyor.", m: "3.5.5" },
      { id: "karbonat", y: 0, yer: "Akülerin yanında karbonat kutusu", b: "Burası doğru.", n: "Yeri burası: sızan akü asidini nötrler.", m: "3.5.2" }] }
  ];
  function tehlike(s) { return s.i.filter(function (x) { return x.y; }); }
  /* dokunulan yere en yakın nesne; hepsinden uzaksa yok. p: [[x, y], ...] piksel */
  function yakin(p, x, y, en) { var k = -1, u = en; p.forEach(function (q, i) { var d = Math.hypot(q[0] - x, q[1] - y); if (d < u) { u = d; k = i; } }); return k; }
  if (typeof module !== "undefined") { module.exports = { SAHNE: SAHNE, KAYNAK: KAYNAK, tehlike: tehlike, yakin: yakin }; return; }

  var az = { get matches() { return MQ.matches || !!KAYIT.K.az; } }, MQ = matchMedia("(prefers-reduced-motion:reduce)"), PI = Math.PI;
  /* ---------- üç sahne ---------- */
  var CIZ = (function () {
    var T = window.THREE, r, cv = document.createElement("canvas"); if (!T) return null; try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return null; } cv.setAttribute("aria-hidden", "true");
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.55; r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    var E = EP, Q = Parts, put = Q.put, G = E.group, s = new T.Scene(), kam = new T.PerspectiveCamera(20, 1, 0.1, 100), g = new T.DirectionalLight(0xffffff, 1.7), w = 1, h = 1, kirli = true, hazir = {}, simdi, oynat = [];
    s.environment = ISIK(r); g.position.set(-2.2, 5, 4); g.castShadow = true; g.shadow.mapSize.set(2048, 2048); g.shadow.radius = 5; g.shadow.normalBias = 0.02; var gk = g.shadow.camera; gk.left = -2.6; gk.right = 2.6; gk.top = 2.6; gk.bottom = -2.6; gk.near = 1; gk.far = 12; s.add(g); kam.layers.enable(1);
    var K = !!window.KOYU, TEN = "#d6b48c", KIR = "#b8332a", SARI = "#fbbf24", KOYU = "#2a2628", MAVI = "#3f6fa8", AK = "#efece9", YES = "#4f8f6d";
    function pl(c, q) { return E.mat(c, { roughness: q == null ? 0.6 : q }); } function me(c) { return E.mat(c || "#b9b6ba", { roughness: 0.38, metalness: 0.55 }); }
    function cam(c, o) { return E.mat(c, { transparent: true, opacity: o, roughness: 0.1 }); }
    function kutu(a, b, c, m, x, y, z, q) { return put(E.rbox(a, b, c, q == null ? 0.02 : q, m), x, y, z); } /* y: taban */
    function cub(q, l, m, ax, x, y, z, n) { return put(G(Q.rod(q, l, m, ax, n || 24)), x, y, z); }
    function top(q, m, x, y, z) { return E.mesh(new T.SphereGeometry(q, 24, 16), m, x, y, z); }
    function kab(p, q, c) { return Q.cable(p, q, c, p.length * 14); }
    /* derslerdeki yüzü olmayan ahşap figür (ders/sahne-strategy.js), boyu 1,72. kol: [omuz, dirsek] sağ ve sol */
    function manken(o) {
      var m = new T.Group(), us = pl(o.ust), alt = pl(o.alt || "#3a3f4a"), ten = pl(TEN), u = { el: [], ayak: [] }, gv;
      [-1, 1].forEach(function (k, i) {
        var p = o.kol[i] || o.kol[0], a = put(new T.Group(), k * 0.215, 1.33, 0, -p[0], 0, k * (p[2] || 0.08)), b = put(new T.Group(), 0, -0.29, 0, -p[1]), e = put(new T.Group(), 0, -0.29, 0), f = put(new T.Group(), k * 0.09, 0, o.adim ? k * 0.14 : 0);
        f.add(put(Q.lathe([[0.055, 0], [0.062, 0.36], [0.075, 0.44], [0.088, 0.78], [0, 0.82]], alt, 18), 0, 0.05, 0)); m.add(f, a, top(0.078, us, k * 0.2, 1.33, 0));
        a.add(put(Q.rod(0.052, 0.3, us, "y", 16), 0, -0.14, 0), b); b.add(top(0.05, ten, 0, 0, 0), put(Q.rod(0.04, 0.26, ten, "y", 16), 0, -0.13, 0), e); e.add(top(0.052, ten, 0, 0, 0)); u.el.push(e); u.ayak.push(f);
        if (!o.terlik) f.add(ayakkabi());
      });
      gv = Q.lathe([[0, 0], [0.13, 0.01], [0.15, 0.1], [0.14, 0.24], [0.185, 0.48], [0.17, 0.58], [0.06, 0.64], [0, 0.64]], us, 26); gv.scale.z = 0.66; m.add(put(gv, 0, 0.79, 0), put(Q.rod(0.045, 0.12, ten, "y", 16), 0, 1.45, 0));
      var bas = put(new T.Group(), 0, 1.59, 0.01), kafa = top(0.115, ten, 0, 0, 0); kafa.scale.set(0.88, 1.12, 0.96); bas.add(kafa); u.bas = bas; m.add(bas); if (o.sac) bas.add(tepe(o.sac)); m.userData = u; return m;
    }
    function ayakkabi() { return kutu(0.11, 0.09, 0.26, pl(KOYU, 0.8), 0, 0, 0.045, 0.04); }
    function terlik() { var o = G(kutu(0.12, 0.025, 0.28, pl(MAVI), 0, 0, 0.05, 0.05), kutu(0.085, 0.045, 0.22, pl(TEN), 0, 0.025, 0.055, 0.035)), b = E.mesh(new T.TorusGeometry(0.055, 0.016, 10, 20, PI), pl(MAVI), 0, 0.03, 0.09); b.scale.y = 0.9; o.add(b); return o; }
    function tepe(c) { var o = E.mesh(new T.SphereGeometry(0.128, 26, 16, 0, PI * 2, 0, PI * 0.5), pl(c, 0.85), 0, 0.01, -0.012); o.scale.set(0.9, 1.08, 0.98); o.rotation.x = -0.42; return o; }
    function uzunSac(c) { var o = Q.lathe([[0, 0], [0.05, 0.02], [0.095, 0.2], [0.105, 0.42], [0.09, 0.56], [0, 0.6]], pl(c, 0.85), 26); o.scale.z = 0.5; return G(put(o, 0, -0.52, -0.105, 0.1)); }
    function topuz(c) { return G(top(0.066, pl(c, 0.85), 0, 0.03, -0.155)); }
    function gozluk() { var c = cam("#8fc4ea", 0.6), o = new T.Group(); [-1, 1].forEach(function (k) { o.add(kutu(0.082, 0.062, 0.014, c, k * 0.045, -0.02, 0.117, 0.02), kutu(0.012, 0.018, 0.15, pl(KOYU), k * 0.106, 0.004, 0.035, 0.005), kutu(0.008, 0.05, 0.05, c, k * 0.1, -0.016, 0.085, 0.004)); }); o.add(kutu(0.19, 0.014, 0.018, pl(KOYU), 0, 0.04, 0.115, 0.006)); return o; }
    function eldiven() { var c = pl("#e07b2c", 0.9), o = top(0.075, c, 0, -0.03, 0); o.scale.set(0.85, 1.15, 1); return G(o, put(Q.lathe([[0.055, 0], [0.068, 0.1], [0, 0.1]], c, 20), 0, 0.02, 0)); }
    function tezgah(en, x, der) { var o = new T.Group(), a = me("#8d8a8e"); o.add(kutu(en, 0.06, der, pl("#b98a58", 0.7), x, 0.76, 0, 0.02)); [-1, 1].forEach(function (k) { [-1, 1].forEach(function (q) { o.add(kutu(0.06, 0.76, 0.06, a, x + k * (en / 2 - 0.08), 0, q * (der / 2 - 0.07), 0.01)); }); }); o.add(kutu(en - 0.2, 0.03, der - 0.14, a, x, 0.2, 0, 0.01)); return o; }
    function anahtar(l, m) { var q = new T.Group(), a = E.mesh(new T.TorusGeometry(0.035, 0.013, 10, 20, PI * 1.45), m, l / 2, 0, 0); a.rotation.z = PI * 1.27; q.add(kutu(l - 0.06, 0.02, 0.012, m, 0, -0.01, 0, 0.005), a, E.mesh(new T.TorusGeometry(0.026, 0.011, 10, 20), m, -l / 2, 0, 0)); return q; }
    function cekic() { return G(cub(0.017, 0.34, pl("#c98f4e"), "x", 0, 0, 0), kutu(0.05, 0.05, 0.13, me("#6d696c"), -0.17, -0.025, 0, 0.012)); }
    function aku(o) { /* o.bant: kutuplar yalıtılmış */
      var q = G(kutu(0.3, 0.2, 0.17, pl(AK), 0, 0, 0, 0.012), kutu(0.306, 0.035, 0.176, pl(KOYU), 0, 0.185, 0, 0.01)); [-1, 1].forEach(function (k) { q.add(o && o.bant ? kutu(0.07, 0.055, 0.06, pl(k < 0 ? KIR : "#151213"), k * 0.09, 0.215, 0.03, 0.014) : G(kutu(0.05, 0.03, 0.04, me("#d9d5cf"), k * 0.09, 0.218, 0.03, 0.006), cub(0.012, 0.03, me("#d9d5cf"), "y", k * 0.09, 0.26, 0.03, 6))); }); return q;
    }
    function priz(n) { var o = kutu(0.1 + n * 0.09, 0.09, 0.05, pl(AK), 0, -0.045, 0, 0.018), q = G(o), i; for (i = 0; i < n; i++) q.add(cub(0.03, 0.006, pl("#cfcac6"), "z", (i - (n - 1) / 2) * 0.09, 0, 0.026), cub(0.005, 0.004, pl(KOYU), "z", (i - (n - 1) / 2) * 0.09 - 0.011, 0, 0.03, 8), cub(0.005, 0.004, pl(KOYU), "z", (i - (n - 1) / 2) * 0.09 + 0.011, 0, 0.03, 8)); return q; }
    function fis(x, y, z) { return cub(0.026, 0.05, pl(KOYU), "z", x, y, z); }
    /* sahne kurucuları: p(id, nokta, yanlış hâli, düzelmiş hâli, canlandırma, düzelince nokta) */
    var KUR = {
      tezgah: function (o, p) {
        o.add(tezgah(1.5, 0.05, 0.62), kutu(1.36, 0.72, 0.03, pl(K ? "#5a5250" : "#d8d2ce"), 0.05, 1.18, -0.3, 0.02)); var i, x = me("#77737a");
        for (i = 0; i < 4; i++) o.add(put(anahtar(0.26 + i * 0.03, me()), 0.3 + i * 0.08, 1.66, -0.27, 0, 0, PI / 2)); o.add(put(cekic(), 0.62, 1.62, -0.25, 0, 0, -PI / 2), kutu(0.04, 0.2, 0.025, pl(KIR), 0.06, 1.62, -0.27), kutu(0.012, 0.13, 0.012, me(), 0.06, 1.5, -0.27, 0.004), kutu(0.04, 0.2, 0.025, pl(SARI), 0.16, 1.62, -0.27), kutu(0.012, 0.13, 0.012, me(), 0.16, 1.5, -0.27, 0.004));
        /* sütunlu matkap */
        o.add(kutu(0.3, 0.05, 0.4, me("#5d5a5f"), -0.33, 0.82, 0), cub(0.035, 0.85, x, "y", -0.33, 1.27, -0.13), kutu(0.2, 0.2, 0.42, pl(YES, 0.45), -0.33, 1.52, 0.0, 0.05), kutu(0.16, 0.07, 0.36, pl(KOYU), -0.33, 1.72, -0.01, 0.04), cub(0.07, 0.2, pl(KOYU), "y", -0.33, 1.58, -0.26), kutu(0.28, 0.03, 0.26, me("#8d8a8e"), -0.33, 1.02, 0.08), cub(0.03, 0.08, x, "y", -0.33, 1.48, 0.1), cub(0.022, 0.07, me("#4b484c"), "y", -0.33, 1.41, 0.1), cub(0.008, 0.18, me("#dedbd8"), "y", -0.33, 1.3, 0.1), kutu(0.24, 0.02, 0.13, pl(MAVI), -0.33, 1.05, 0.1, 0.006), kutu(0.04, 0.07, 0.13, pl(MAVI), -0.24, 1.05, 0.1, 0.006), kutu(0.04, 0.07, 0.13, pl(MAVI), -0.4, 1.05, 0.1, 0.006), cub(0.01, 0.14, x, "x", -0.47, 1.09, 0.1), cub(0.007, 0.11, x, "z", -0.54, 1.09, 0.1), kutu(0.12, 0.03, 0.2, me("#dedbd8"), -0.32, 1.085, 0.1, 0.004)); /* parça mengenede */
        for (i = 0; i < 3; i++) { var kl = put(new T.Group(), -0.22, 1.58, 0.1, i * PI * 2 / 3); kl.add(cub(0.009, 0.16, x, "y", 0.02, 0.08, 0), top(0.022, pl(KOYU), 0.02, 0.17, 0)); o.add(kl); }
        var sp = E.mesh(new T.CylinderGeometry(0.085, 0.085, 0.17, 32, 1, true), cam("#8fc4ea", 0.42), -0.33, 1.32, 0.1); sp.material.side = T.DoubleSide; o.add(sp, put(E.mesh(new T.TorusGeometry(0.085, 0.008, 8, 32), pl(SARI)), -0.33, 1.405, 0.1, PI / 2)); p("siper", [-0.33, 1.38, 0.1]);
        var a = put(manken({ ust: MAVI, sac: "#6b3f24", kol: [[0.75, 0.75, -0.1]] }), -0.95, 0, 0.1, 0, PI / 2), ua = a.userData, sk = uzunSac("#6b3f24"), si = topuz("#6b3f24"), e1 = eldiven(), e2 = eldiven(); ua.bas.add(gozluk(), sk, si); ua.el[0].add(e1); ua.el[1].add(e2); o.add(a);
        p("sac", [-1.09, 1.24, 0.1], [sk], [si], null, [-1.12, 1.62, 0.1]); p("eldiven", [-0.48, 1.03, 0.1], [e1, e2], []); p("gozlukvar", [-0.83, 1.62, 0.1]);
        /* mengene ve eğe */
        o.add(kutu(0.16, 0.05, 0.16, pl(KIR), 0.52, 0.82, 0.08), kutu(0.07, 0.12, 0.17, pl(KIR), 0.47, 0.86, 0.08), kutu(0.05, 0.12, 0.17, pl(KIR), 0.585, 0.86, 0.08), kutu(0.045, 0.16, 0.3, me("#c9c5cb"), 0.532, 0.9, 0.08, 0.006), put(G(kutu(0.3, 0.014, 0.035, me("#5d5a5f"), 0, 0, 0, 0.004), cub(0.018, 0.12, pl(SARI), "x", 0.2, 0.007, 0)), 0.56, 1.07, 0.1));
        var b = put(manken({ ust: SARI, sac: KOYU, kol: [[0.6, 0.95, -0.1]], terlik: 1 }), 1.2, 0, 0.1, 0, -PI / 2), ub = b.userData, gz = gozluk(), t1 = terlik(), t2 = terlik(), k1 = ayakkabi(), k2 = ayakkabi(); ub.bas.add(topuz(KOYU), gz); ub.ayak[0].add(t1, k1); ub.ayak[1].add(t2, k2); o.add(b);
        p("gozluk", [1.1, 1.6, 0.1], [], [gz], null, [1.22, 1.78, 0.1]); p("terlik", [1.14, 0.06, 0.12], [t1, t2], [k1, k2]); p("pano", [0.42, 1.6, -0.27]);
      },
      robot: function (o, p) {
        var al = me("#c4c1c6"), i, t = pl("#3a3639");
        /* araba */
        o.add(kutu(1.25, 0.05, 0.85, pl(K ? "#6a625f" : "#8a827e"), 0, 0.3, 0)); [-1, 1].forEach(function (k) { [-1, 1].forEach(function (q) { o.add(cub(0.09, 0.05, pl(KOYU), "z", k * 0.5, 0.09, q * 0.36), kutu(0.05, 0.15, 0.09, al, k * 0.5, 0.16, q * 0.36, 0.008)); }); });
        var tk = new T.Shape(); tk.moveTo(0, 0); tk.lineTo(0.17, 0); tk.lineTo(0, 0.1); tk.closePath(); o.add(put(Q.plate(tk, 0.12, pl(SARI), 0.004), -0.4, 0.0, 0.37), put(Q.plate(tk, 0.12, pl(SARI), 0.004), -0.6, 0.0, 0.37, 0, PI)); p("takoz", [-0.44, 0.09, 0.42]);
        /* robot: tamponlu şasi, kule, kol */
        [-1, 1].forEach(function (k) { o.add(kutu(1.06, 0.13, 0.09, pl(KIR, 0.8), 0, 0.46, k * 0.36, 0.03), kutu(0.09, 0.13, 0.8, pl(KIR, 0.8), k * 0.5, 0.46, 0, 0.03)); [-1, 1].forEach(function (q) { o.add(cub(0.085, 0.06, t, "z", k * 0.36, 0.435, q * 0.26), cub(0.05, 0.14, t, "y", k * 0.36, 0.66, q * 0.24)); }); o.add(put(Q.tube(0.05, 0.62, 0.05, { p: 0.08 }), -0.36, 0.58, k * 0.12)); });
        o.add(kutu(0.94, 0.02, 0.62, t, 0, 0.56, 0), cub(0.03, 0.34, al, "z", -0.36, 1.17, 0));
        var kol = put(new T.Group(), -0.36, 1.17, 0); kol.add(put(Q.tube(0.86, 0.06, 0.06, { p: 0.1 }), 0.4, -0.03, 0), kutu(0.05, 0.2, 0.3, pl(SARI), 0.86, -0.1, 0, 0.01), cub(0.035, 0.3, pl("#3f8a5f", 0.8), "z", 0.93, -0.09, 0), cub(0.035, 0.3, pl("#3f8a5f", 0.8), "z", 0.93, 0.09, 0)); o.add(kol);
        /* silindir kolu taşır: boyu açıyla değişir */
        var sil = put(new T.Group(), -0.05, 0.6, 0), mil = cub(0.014, 0.5, al, "y", 0, 0.45, 0); sil.add(cub(0.036, 0.42, me("#dcd9dd"), "y", 0, 0.21, 0), cub(0.04, 0.04, pl(KOYU), "y", 0, 0.42, 0), mil); o.add(sil);
        function aci(u) { var a = 0.72 - 0.86 * u, x = -0.36 + 0.42 * Math.cos(a), y = 1.17 + 0.42 * Math.sin(a), dx = x + 0.05, dy = y - 0.6; kol.rotation.z = a; sil.rotation.z = -Math.atan2(dx, dy); mil.position.y = Math.hypot(dx, dy) - 0.25; } aci(0);
        var takoz = G(kutu(0.1, 0.45, 0.13, pl("#c98f4e"), 0.3, 0.58, 0), put(kutu(0.16, 0.05, 0.13, pl("#c98f4e"), 0, 0, 0), 0.3, 1.0, 0, 0, 0, -0.14)); o.add(takoz); p("kol", [0.14, 1.6, 0], [], [takoz], aci, [0, 1.13, 0]);
        /* depo ve gösterge */
        o.add(cub(0.075, 0.34, pl(AK, 0.35), "x", -0.1, 0.67, 0.2), kab([[0.07, 0.67, 0.2], [0.15, 0.7, 0.2], [0.12, 0.78, 0.1], [-0.03, 0.66, 0.02]], 0.01, MAVI)); var ib = put(new T.Group(), -0.2, 0.83, 0.33); o.add(cub(0.115, 0.04, al, "z", -0.2, 0.83, 0.3, 40), cub(0.1, 0.006, pl("#fff"), "z", -0.2, 0.83, 0.322, 40), cub(0.014, 0.1, al, "y", -0.2, 0.7, 0.29)); for (i = 0; i <= 6; i++) { var ca = PI * (1.25 - i * 0.25); o.add(put(kutu(0.02, 0.007, 0.004, pl(i > 4 ? KIR : KOYU), 0, 0, 0, 0.001), -0.2 + Math.cos(ca) * 0.08, 0.83 + Math.sin(ca) * 0.08, 0.326, 0, 0, ca)); }
        ib.add(kutu(0.085, 0.013, 0.006, pl(KIR), 0.03, -0.0065, 0, 0.002)); o.add(ib, cub(0.016, 0.02, pl(KOYU), "z", -0.2, 0.83, 0.335)); function ibre(u) { ib.rotation.z = -PI * 0.12 + PI * 1.37 * u; } ibre(0); p("hava", [-0.2, 0.82, 0.32], [], [], ibre, [0, 0.67, 0.27]);
        /* akü ve robot lambası */
        o.add(put(aku({ bant: 1 }), 0.26, 0.58, 0.16), cub(0.02, 0.3, al, "y", 0.42, 0.72, -0.16)); var ym = E.glow(pl("#ff9d1a", 0.3), "#ff9d1a", 1.5), yan = G(cub(0.055, 0.13, ym, "y", 0.42, 0.95, -0.16)), son = G(cub(0.055, 0.13, pl("#7a5a34", 0.4), "y", 0.42, 0.95, -0.16)), hl = E.mesh(new T.SphereGeometry(0.13, 24, 16), new T.MeshBasicMaterial({ color: E.col("#ffb02e"), transparent: true, opacity: 0.3, depthWrite: false }), 0.42, 0.95, -0.16); yan.add(hl);
        var tak = G(kutu(0.1, 0.06, 0.05, pl(KIR), 0.26, 0.9, 0.18, 0.01), kab([[0.17, 0.85, 0.19], [0.18, 0.92, 0.19], [0.22, 0.93, 0.18]], 0.012, KIR), kab([[0.35, 0.85, 0.19], [0.34, 0.92, 0.19], [0.3, 0.93, 0.18]], 0.012, KOYU)), cik = G(kutu(0.05, 0.06, 0.05, pl(KIR), 0.62, 0.42, 0.42, 0.01), kab([[0.17, 0.85, 0.19], [0.3, 0.9, 0.3], [0.52, 0.74, 0.44], [0.62, 0.48, 0.42]], 0.012, KIR), kab([[0.35, 0.85, 0.19], [0.42, 0.88, 0.3], [0.56, 0.74, 0.42], [0.63, 0.48, 0.4]], 0.012, KOYU)); o.add(yan, son, tak, cik); p("elektrik", [0.42, 0.95, -0.12], [yan, tak], [son, cik]);
        /* raf */
        [-1, 1].forEach(function (k) { [-1, 1].forEach(function (q) { o.add(kutu(0.035, 1.72, 0.035, al, -1.32 + k * 0.27, 0, -0.05 + q * 0.17, 0.006)); }); }); [0.28, 0.98, 1.7].forEach(function (y) { o.add(kutu(0.62, 0.035, 0.42, pl("#b98a58", 0.7), -1.32, y, -0.05, 0.008)); });
        o.add(kutu(0.24, 0.16, 0.2, pl(MAVI), -1.38, 1.015, -0.05), kutu(0.16, 0.1, 0.18, pl(SARI), -1.16, 1.015, -0.05)); var c1 = put(cekic(), -1.02, 1.76, 0.08, 0, 0.5, 0), c2 = put(cekic(), -1.3, 0.665, 0.06); c1.scale.setScalar(1.25); o.add(c1, c2); p("cekic", [-1.08, 1.76, 0.1], [c1], [c2], null, [-1.2, 0.68, 0.1]);
        o.add(kutu(0.44, 0.24, 0.24, pl(KIR, 0.4), -1.32, 0.315, 0.0, 0.03), kutu(0.45, 0.05, 0.25, pl(KOYU), -1.32, 0.5, 0.0, 0.02), kutu(0.2, 0.03, 0.03, al, -1.32, 0.59, 0.0, 0.01), kutu(0.06, 0.05, 0.02, me("#e6d27a"), -1.32, 0.46, 0.125, 0.006)); p("kutu", [-1.32, 0.42, 0.12]);
        var a = put(manken({ ust: YES, sac: "#3b2a20", kol: [[0.45, 0.85, -0.1]] }), 1.2, 0, 0.05, 0, -PI / 2); a.userData.bas.add(gozluk()); o.add(a); p("gozlukvar", [1.09, 1.61, 0.05]);
      },
      aku: function (o, p) {
        o.add(tezgah(1.75, -0.6, 0.6), kutu(1.75, 0.95, 0.03, pl(K ? "#5a5250" : "#d8d2ce"), -0.6, 1.05, -0.3, 0.02));
        o.add(put(aku(), -1.22, 0.82, 0.08)); var an = put(anahtar(0.34, me("#8d8a8e")), -1.22, 1.095, 0.11, PI / 2, 0, 0.0), kp = put(new T.Group(), -1.22, 0.82, 0.08); an.scale.setScalar(1.05); [-1, 1].forEach(function (k) { kp.add(kutu(0.07, 0.07, 0.06, pl(k < 0 ? KIR : "#151213"), k * 0.09, 0.21, 0.03, 0.014)); }); o.add(an, kp); p("kutup", [-1.22, 1.06, 0.12], [an], [kp]);
        o.add(put(aku({ bant: 1 }), -0.76, 0.82, 0.08)); p("bantli", [-0.76, 1.03, 0.12]);
        o.add(kutu(0.3, 0.17, 0.2, pl("#c9732b", 0.45), -0.28, 0.84, 0.05, 0.025), kutu(0.16, 0.07, 0.01, pl("#17322a"), -0.32, 0.9, 0.152, 0.004), cub(0.02, 0.02, pl(KOYU), "z", -0.19, 0.93, 0.155), cub(0.012, 0.012, E.glow(pl("#54c98a"), "#54c98a", 1), "z", -0.32, 0.935, 0.16)); p("sarj", [-0.27, 0.93, 0.15]); o.add(kab([[-0.42, 0.88, 0.1], [-0.52, 0.85, 0.24], [-0.76, 0.9, 0.24], [-0.85, 1.05, 0.21], [-0.85, 1.07, 0.13]], 0.01, KIR), kab([[-0.42, 0.86, 0.06], [-0.5, 0.86, 0.2], [-0.6, 0.93, 0.23], [-0.67, 1.05, 0.21], [-0.67, 1.07, 0.13]], 0.01, KOYU));
        o.add(kutu(0.17, 0.25, 0.1, pl("#f4f1ea", 0.8), 0.1, 0.82, 0.08, 0.008), kutu(0.172, 0.08, 0.102, pl(YES), 0.1, 0.94, 0.08, 0.008), yazi("KARBONAT", 0.16, 0.06, 0.1, 0.98, 0.134)); p("karbonat", [0.11, 1.0, 0.13]);
        /* prizler: duvar prizi, ona takılı çoklu priz, ona takılı ikinci */
        [-1.3, 0.06].forEach(function (x) { o.add(kutu(0.13, 0.13, 0.02, pl("#fff"), x, 1.575, -0.27, 0.012), cub(0.04, 0.008, pl("#cfcac6"), "z", x, 1.64, -0.246)); });
        o.add(put(priz(3), -0.93, 1.64, -0.25), put(priz(3), -0.35, 1.64, -0.25), fis(-1.3, 1.64, -0.22), kab([[-1.3, 1.64, -0.2], [-1.25, 1.52, -0.18], [-1.14, 1.55, -0.2], [-1.1, 1.64, -0.24]], 0.012, KOYU)); var z1 = G(fis(-0.84, 1.64, -0.2), kab([[-0.84, 1.64, -0.17], [-0.76, 1.5, -0.14], [-0.6, 1.5, -0.16], [-0.53, 1.64, -0.24]], 0.014, KIR)), z2 = G(fis(0.06, 1.64, -0.22), kab([[0.06, 1.64, -0.2], [0.02, 1.52, -0.18], [-0.1, 1.54, -0.2], [-0.17, 1.64, -0.24]], 0.012, KOYU)); o.add(z1, z2, fis(-0.35, 1.64, -0.2), kab([[-0.35, 1.64, -0.17], [-0.36, 1.45, -0.16], [-0.3, 1.1, -0.2], [-0.28, 0.95, -0.06]], 0.012, KOYU)); p("priz", [-0.7, 1.58, -0.18], [z1], [z2]);
        /* geçitteki kablo */
        var y1 = kab([[-1.0, 0.02, -0.2], [-0.85, 0.02, 0.3], [-0.45, 0.02, 0.62], [-0.2, 0.09, 0.5], [0.05, 0.02, 0.68], [0.45, 0.02, 0.5], [0.9, 0.02, 0.72], [1.5, 0.02, 0.55]], 0.02, "#e07b2c"), y2 = kab([[-1.0, 0.02, -0.2], [-0.6, 0.02, -0.27], [0.2, 0.02, -0.29], [1.5, 0.02, -0.3]], 0.02, "#e07b2c"); o.add(y1, y2); p("kablo", [0.0, 0.05, 0.6], [y1], [y2], null, [0.62, 0.03, -0.28]);
        var a = put(manken({ ust: KIR, sac: "#2a2024", kol: [[0.12, 0.2], [0.12, 0.2]], adim: 1 }), 1.02, 0, 0, 0, -0.5), b = put(manken({ ust: KIR, sac: "#2a2024", kol: [[0.5, 1.0, -0.22]], adim: 1 }), 1.02, 0, 0, 0, -0.5), kt = put(aku({ bant: 1 }), 0.255, 0.3, 0.16), ks = put(aku({ bant: 1 }), 0, 0.9, 0.38); [a, b].forEach(function (m) { m.userData.bas.add(gozluk(), topuz("#2a2024")); });
        a.add(kt, kab([[0.165, 0.54, 0.19], [0.18, 0.66, 0.16], [0.235, 0.76, 0.115]], 0.016, KIR), kab([[0.345, 0.54, 0.19], [0.33, 0.66, 0.16], [0.255, 0.76, 0.115]], 0.016, "#151213")); b.add(ks); o.add(a, b); p("tasima", [1.17, 0.46, 0.26], [a], [b], null, [0.84, 1.02, 0.33]);
      }
    };
    function yazi(t, en, boy, x, y, z) { var c = document.createElement("canvas"), k, m; c.width = 512; c.height = Math.round(512 * boy / en); k = c.getContext("2d"); k.fillStyle = "#4f8f6d"; k.fillRect(0, 0, c.width, c.height); k.fillStyle = "#fff"; k.font = "700 92px 'IBM Plex Sans',sans-serif"; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(t, 256, c.height * 0.54, 480); m = new T.CanvasTexture(c); m.encoding = T.sRGBEncoding; m.anisotropy = 8; return put(new T.Mesh(new T.PlaneGeometry(en, boy), new T.MeshStandardMaterial({ map: m, roughness: 0.7 })), x, y, z); }
    /* yön: [sağa, yukarı] açısı */
    var YON = { tezgah: [0.16, 0.2], robot: [0.14, 0.24], aku: [0.1, 0.26] };
    function sahne(id) {
      if (hazir[id]) return hazir[id]; var o = new T.Group(), H = hazir[id] = { o: o, p: {} };
      KUR[id](o, function (ad, nokta, kotu, iyi, f, son) { H.p[ad] = { ilk: nokta, son: son || nokta, kotu: kotu || [], iyi: iyi || [], f: f }; });
      o.updateMatrixWorld(true); H.kutu = new T.Box3().setFromObject(o); var z = E.rbox(H.kutu.max.x - H.kutu.min.x + 0.24, 0.05, 1.5, 0.12, pl(K ? "#332d2c" : "#dcd6d2", 0.9)); z.position.set((H.kutu.max.x + H.kutu.min.x) / 2, -0.05, 0.12); z.castShadow = false; o.add(z); H.genis = H.kutu.clone().expandByObject(z); return H;
    }
    function hal(q, u) { q.u = u; q.kotu.forEach(function (x) { x.visible = !u; }); q.iyi.forEach(function (x) { x.visible = !!u; }); if (q.f) q.f(u); }
    /* kutunun köşeleri tuvale sığana kadar uzaklaş, ortala */
    function kadraj() {
      if (!simdi) return; var b = kam.aspect < 1.25 ? simdi.kutu : simdi.genis, a = YON[simdi.id], c = b.getCenter(new T.Vector3()), v = new T.Vector3(), R = 8, n, i, x0, x1, y0, y1, tn = Math.tan(kam.fov * PI / 360), sag, yuk;
      for (n = 0; n < 6; n++) {
        kam.position.set(c.x + Math.sin(a[0]) * Math.cos(a[1]) * R, c.y + Math.sin(a[1]) * R, c.z + Math.cos(a[0]) * Math.cos(a[1]) * R); kam.lookAt(c); kam.updateMatrixWorld(); x0 = y0 = 9; x1 = y1 = -9;
        for (i = 0; i < 8; i++) { v.set(i & 1 ? b.min.x : b.max.x, i & 2 ? b.min.y : b.max.y, i & 4 ? b.min.z : b.max.z).project(kam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
        sag = new T.Vector3().setFromMatrixColumn(kam.matrixWorld, 0); yuk = new T.Vector3().setFromMatrixColumn(kam.matrixWorld, 1); c.addScaledVector(sag, (x0 + x1) / 2 * R * tn * kam.aspect).addScaledVector(yuk, (y0 + y1) / 2 * R * tn); R *= Math.max((x1 - x0) / 1.96, (y1 - y0) / 1.94);
      }
    }
    requestAnimationFrame(function don(z) { requestAnimationFrame(don); if (document.hidden || !cv.isConnected) return; oynat = oynat.filter(function (q) { var u = Math.min(1, (z - q.t) / 700); q.p.f(1 - Math.pow(1 - Math.max(0, u), 3)); kirli = true; return u < 1; }); if (kirli) { kirli = false; r.render(s, kam); } });
    return {
      cv: cv,
      ac: function (id, biten) { if (simdi) s.remove(simdi.o); oynat = []; simdi = sahne(id); simdi.id = id; s.add(simdi.o); Object.keys(simdi.p).forEach(function (k) { hal(simdi.p[k], biten.indexOf(k) >= 0 ? 1 : 0); }); kirli = true; },
      duzelt: function (k) { var q = simdi.p[k]; q.u = 1; if (q.f && !az.matches) { q.kotu.forEach(function (x) { x.visible = false; }); q.iyi.forEach(function (x) { x.visible = true; }); oynat.push({ p: q, t: performance.now() }); } else hal(q, 1); kirli = true; },
      boyut: function () { var k = cv.parentNode; if (!k) return; w = Math.max(1, k.clientWidth); h = Math.max(1, k.clientHeight); r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); kadraj(); kirli = true; },
      yer: function (k) { var q = simdi.p[k], v = new T.Vector3().fromArray(q.u ? q.son : q.ilk).project(kam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; }
    };
  })();

  /* ---------- sayfa ---------- */
  if (KAYIT.K.az) document.documentElement.dataset.az = "";
  var kok = document.getElementById("ato"), biten, no, a, bulunan, bakilan; try { biten = JSON.parse(localStorage.getItem("ep-atolye")); } catch (e) { biten = null; } if (!Array.isArray(biten)) biten = [];
  function n(ad, sinif, yazi) { var e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; }
  function dugme(yazi, f, sinif) { var d = n("button", "dugme" + (sinif ? " " + sinif : ""), yazi); d.type = "button"; d.onclick = f; return d; }
  function bul(s) { return kok.querySelector(s); }
  /* düğmeler yer değiştirince ilk yarım saniyedeki tık ve basılı tutulan tuş sayılmaz */
  var degisti = 0; function taze() { degisti = performance.now(); }
  kok.addEventListener("click", function (e) { if (e.target.closest(".alt .dugme") && performance.now() - degisti < 500) { e.preventDefault(); e.stopPropagation(); } }, true);
  kok.addEventListener("keydown", function (e) { if (e.repeat && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); } }, true);

  function ac(i) {
    taze(); no = i; a = SAHNE[no]; bulunan = []; bakilan = [];
    var sor = n("section", "sor"), h = n("h1", "", a.s), ad = n("p", "ad"), sh = n("section", "sahne"), alt = n("div", "alt"), d = n("p", "neden", tehlike(a).length + " tehlike var. Gördüğün yere dokun."); h.tabIndex = -1; d.setAttribute("role", "status");
    ad.append(n("b", "", a.ad), n("span", "say")); sor.append(ad, h); if (CIZ) sh.append(CIZ.cv); else sh.classList.add("duz");
    a.i.map(function (x) { var b = n("button", "nokta"); b.type = "button"; b.dataset.k = x.id; b.setAttribute("aria-label", x.yer); if (!CIZ) b.textContent = x.yer; b.onclick = function (e) { e.stopPropagation(); sec(x); }; return b; }).sort(function (p, q) { return p.dataset.k < q.dataset.k ? -1 : 1; }).forEach(function (b) { sh.append(b); });
    /* parmakla dokununca en yakın nesne seçilir: küçük nesnede de hedef büyük kalır */
    sh.onclick = function (e) { if (!CIZ) return; var b = sh.getBoundingClientRect(), k = yakin(a.i.map(function (x) { return CIZ.yer(x.id); }), e.clientX - b.left, e.clientY - b.top, Math.max(46, b.width * 0.09)); if (k >= 0) sec(a.i[k]); };
    alt.append(d, dugme("İpucu", ipucu, "ikinci ipucu")); kok.className = "ato"; kok.replaceChildren(KAYIT.ust("atolye.html", "index.html"), sor, sh, alt); scrollTo(0, 0); if (CIZ) CIZ.ac(a.id, []); say(); boyut(); h.focus({ preventScroll: true });
  }
  function say() { bul(".say").textContent = bulunan.length + " / " + tehlike(a).length + " bulundu"; }
  function boyut() { if (!CIZ || !bul(".sahne")) return; CIZ.boyut(); a.i.forEach(function (x) { var y = CIZ.yer(x.id), b = bul('[data-k="' + x.id + '"]'); b.style.left = y[0] + "px"; b.style.top = y[1] + "px"; }); }
  function sec(x) {
    var b = bul('[data-k="' + x.id + '"]'), d = bul(".neden"), t = tehlike(a), hepsi; kok.querySelectorAll(".nokta.goster").forEach(function (q) { q.classList.remove("goster"); });
    if (x.y && bulunan.indexOf(x.id) < 0) { bulunan.push(x.id); if (CIZ) CIZ.duzelt(x.id); TINI.cal(bulunan.length === t.length ? "hedef" : "dogru"); } if (!x.y && bakilan.indexOf(x.id) < 0) bakilan.push(x.id);
    if (!x.y) TINI.cal("sec");
    b.classList.add(x.y ? "buldu" : "dogru"); b.setAttribute("aria-label", x.yer + ": " + x.b); d.replaceChildren(n("b", "", x.b + " "), x.n); say(); boyut(); hepsi = bulunan.length === t.length; if (hepsi && a.sira) d.append(" ", n("b", "", "Sıra: "), a.sira); if (hepsi && a.ders) d.append(" ", dersi(a.ders, no + 1)); if (hepsi && !bul(".kaynak")) son();
  }
  function ipucu() { var x = tehlike(a).filter(function (q) { return bulunan.indexOf(q.id) < 0; })[0], b; if (!x) return; b = bul('[data-k="' + x.id + '"]'); kok.querySelectorAll(".nokta.goster").forEach(function (q) { q.classList.remove("goster"); }); b.classList.add("goster"); bul(".neden").textContent = CIZ ? "Halkanın içine bak." : "Şuna bak: " + x.yer + "."; }
  /* derse gider; geri dönünce sıradaki sahneden sürer */
  function dersi(d, sonra) { var l = n("a", "dersi", "Dersi: " + d[1]); l.href = "ders.html#" + d[0]; l.onclick = function () { history.replaceState({ sonra: sonra }, ""); }; return l; }
  function donus() { var s = history.state && history.state.sonra; if (s != null) history.replaceState(null, ""); return s; }
  function kaynak(l) { var q = n("details", "kaynak"), ic = n("div"); q.append(n("summary", "", "Kaynak")); l.forEach(function (k) { var e = n("a", "", KAYNAK[k][0]); e.href = KAYNAK[k][1]; e.target = "_blank"; e.rel = "noopener"; ic.append(e); }); q.append(ic); return q; }
  function son() {
    taze(); var alt = bul(".alt"), ileri = dugme(no + 1 < SAHNE.length ? "Sıradaki sahne" : "Bitir", function () { if (no + 1 < SAHNE.length) ac(no + 1); else KAPI.son(bitti); }, "bak"), q = kaynak(a.i.some(function (x) { return x.k; }) ? ["first", "lamba"] : ["first"]);
    if (biten.indexOf(a.id) < 0) { biten.push(a.id); try { localStorage.setItem("ep-atolye", JSON.stringify(biten)); } catch (e) { /* saklanamazsa oyun yine sürer */ } }
    q.lastChild.append(n("p", "", "Bölümler: " + a.i.map(function (x) { return x.m; }).join(", ").split(", ").filter(function (m, i, l) { return l.indexOf(m) === i; }).sort().join(", ") + ". " + (a.sira ? "Maddeler kılavuzdan, sıra bizim önerimiz. " : "") + "Sahne örnektir, bütün tehlikeleri göstermez.")); alt.replaceChildren(bul(".neden"), q, ileri); boyut(); ileri.focus({ preventScroll: true });
  }
  function bitti() {
    TINI.cal("bitti"); taze(); a = null; var h = n("h1", "", "Şimdi kendi atölyene bak"), l = n("div", "ozet"), alt = n("div", "alt"); h.tabIndex = -1;
    SAHNE.forEach(function (s, i) { var k = n("section"), u = n("ul"); k.append(n("h2", "", s.ad)); tehlike(s).forEach(function (x) { u.append(n("li", "", x.b)); }); k.append(u, dugme("Yeniden bak", function () { ac(i); }, "ikinci")); l.append(k); });
    alt.append(kaynak(["first"]), dugme("Baştan oyna", function () { ac(0); }, "bak")); alt.querySelector(".kaynak div").append(n("p", "", "Kılavuzun sonunda atölyede kullanabileceğin bir kontrol listesi var.")); kok.className = "bitti"; kok.replaceChildren(KAYIT.ust("atolye.html", "index.html"), h, n("p", "", "Gerçek atölyede burada olmayan tehlikeler de var. Kendi atölyende mentorunla bak."), l, alt); scrollTo(0, 0); h.focus({ preventScroll: true });
  }
  function basla() { var s = donus(), i; if (s != null) return s < SAHNE.length ? ac(s) : KAPI.son(bitti); i = SAHNE.findIndex(function (x) { return "#" + x.id === location.hash; }); if (i < 0) i = SAHNE.findIndex(function (x) { return biten.indexOf(x.id) < 0; }); ac(i < 0 ? 0 : i); }
  addEventListener("resize", boyut); window.ATO_DENEME = { SAHNE: SAHNE, ac: ac, sec: function (k) { sec(a.i.find(function (x) { return x.id === k; })); }, bitti: bitti, CIZ: CIZ };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(basla, basla);
})();
