/* "Göz kararı" ve "Veri sayfası avı"nın ortak verisi. Her değer üreticinin yazdığı birimle durur (v, birim), sayfada metriğe çevrilir.
   KAYNAK: kısaltma -> [kim, adres]; adresler 2026-12-29'da okundu. Hesapla bulunan değerlerin turunda "hesap" yazar. */
(function () {
  "use strict";
  var W = "https://docs.wcproducts.com/welcome/electronics/", R = "https://docs.revrobotics.com/brushless/", A = "https://andymark.com/products/";
  var KAYNAK = {
    x60: ["WCP, Kraken X60 performansı", W + "kraken-x60/kraken-x60-motor/overview-and-features/motor-performance"], x60a: ["WCP, Kraken X60 ölçüleri", W + "kraken-x60/kraken-x60-motor/overview-and-features/physical-specifications"],
    x44: ["WCP, Kraken X44 performansı", W + "kraken-x44/kraken-x44-motor/overview-and-features/motor-performance"], x44a: ["WCP, Kraken X44 ölçüleri", W + "kraken-x44/kraken-x44-motor/overview-and-features/physical-specifications"],
    neo: ["REV, NEO V1.1", R + "neo/v1.1"], n550: ["REV, NEO 550", R + "neo/550"], vortex: ["REV, NEO Vortex", R + "neo/vortex"], max: ["REV, SPARK MAX", R + "spark-max/specs"],
    falcon: ["CTR Electronics, Falcon 500", "https://store.ctr-electronics.com/products/falcon-500-powered-by-talon-fx"],
    cim: ["AndyMark, CIM", A + "2-5-in-cim-motor"], red: ["AndyMark, 775 RedLine", A + "andymark-775-redline-motor"], kar: ["AndyMark, Snow Blower motoru", A + "snow-blower-motor-with-hex-shaft"],
    rulman: ["AndyMark, FR8ZZ-HexHD rulman", A + "1-2-in-hex-id-1-125-in-od-shielded-flanged-bearing-fr8zz-hexhd"], uyumlu: ["AndyMark, Compliant Wheels", A + "compliant-wheels"], stealth: ["AndyMark, Stealth Wheels", A + "stealth-and-sushi-wheels"], higrip: ["AndyMark, HiGrip Wheels", A + "higrip-wheels"],
    kesici: ["AndyMark, 120 A ana kesici (Eaton Bussmann)", A + "surface-mount-120-amp-breaker-by-eaton-bussmann"], ampd: ["AndyMark, AMPD", A + "ampd-andymark-power-distribution"], aku: ["AndyMark, MK ES17-12 akü", A + "mk-es17-12-12v-sla-battery-set-of-2"], mk4i: ["Swerve Drive Specialties, MK4i", "https://www.swervedrivespecialties.com/products/mk4i-swerve-module"],
    zincir: ["PEER Chain, tek sıra zincir tablosu", "https://www.peerchain.com/wp-content/uploads/2024/09/Single-Strand-Roller-Chain-Size-Chart.pdf"], churro: ["AndyMark, 1/2 inç Churro", A + "1-2-in-churro-different-lengths"], mil: ["AndyMark, 1/2 inç çelik altıgen mil", A + "1-2-in-steel-hex-shaft-stock"],
    disli: ["WCP, dişli formülleri", "https://docs.wcproducts.com/welcome/frc-build-system/belts-chain-and-gears/gears"], smc: ["SMC, NCM silindir kataloğu", "https://ca01.smcworld.com/catalog/BEST-old-en/ncm/spdfdata/ncm_37sp.htm"],
    hdpe: ["Spartech, HDPE", "https://www.spartech.com/media/tds/HDPE.pdf"], pc: ["Plaskolite, TUFFAK GP", "https://plaskolite.com/docs/default-source/pds/pds004_tuf_gp.pdf"], a6061: ["Quickparts, 6061-T6", "https://quickparts.com/wp-content/uploads/2024/05/Aluminum-6061.pdf"], a7075: ["Quickparts, 7075-T6", "https://quickparts.com/wp-content/uploads/2024/05/Aluminum-7075.pdf"]
  };
  /* 12 V'ta: w0 boşta devir (dev/dk), ts durma torku (N·m), is durma akımı (A), i0 boşta akım (A); kg ve W üreticinin yazdığı. Kraken değerleri trapez sürüş içindir. cap, boy: mm, yalnız şematik çizimin oranı için; oyunda sorulmaz (CIM, RedLine, Falcon ve Vortex boyları yaklaşıktır) */
  var MOTOR = {
    neo: { ad: "NEO V1.1", w0: 5676, ts: 2.6, is: 105, i0: 1.8, W: 406, kg: 0.425, cap: 60, boy: 58.25, k: "neo" },
    n550: { ad: "NEO 550", w0: 11000, ts: 0.97, is: 100, i0: 1.4, W: 279, kg: 0.142, cap: 35, boy: 44.5, k: "n550" },
    vortex: { ad: "NEO Vortex", w0: 6784, ts: 3.6, is: 211, i0: 3.6, W: 640, kg: 0.447, cap: 60, boy: 50, k: "vortex" },
    x60: { ad: "Kraken X60", w0: 6000, ts: 7.09, is: 366, i0: 2, W: 1108, lb: 1.2, cap: 60, boy: 75, k: "x60" },
    x44: { ad: "Kraken X44", w0: 7758, ts: 4.11, is: 279, i0: 3, W: 835, lb: 0.75, cap: 44, boy: 75, k: "x44" },
    cim: { ad: "CIM", w0: 5310, ts: 2.425, is: 133, i0: 2.7, W: 337, lb: 2.8, cap: 63.5, boy: 110, k: "cim" },
    red: { ad: "775 RedLine", w0: 21020, ts: 0.7, is: 130, i0: 3.8, W: 380, lb: 0.806, cap: 44, boy: 78, k: "red" },
    falcon: { ad: "Falcon 500", w0: 6380, ts: 4.69, is: 257, i0: 1.5, cap: 60, boy: 70, k: "falcon" },
    kar: { ad: "Snow Blower motoru", w0: 100, ts: 7.91, is: 24, i0: 5, W: 20, lb: 1.1, k: "kar" }
  };
  var LB = 0.45359237, KG = { kg: 1, g: 0.001, lb: LB };
  /* parça satırı: [ad, çizim, değer, üreticinin birimi, kaynak]; çizimler gercek-cizim.js'te */
  function m(id, alan, birim, ek) { var o = MOTOR[id]; return [o.ad, "motor:" + id, o[alan], birim, ek || o.k]; }
  function agir(id, ek) { var o = MOTOR[id]; return [o.ad, "motor:" + id, o.kg || o.lb, o.kg ? "kg" : "lb", ek || o.k]; }
  var CEVIR = {
    agirlik: function (v, b) { return v * KG[b]; }, hiz: function (v) { return v; }, tork: function (v) { return v; }, guc: function (v) { return v; }, akim: function (v) { return v; },
    yogunluk: function (v, b) { return v[0] / (v[1] * KG[b]); }, /* W/kg */ disli: function (v) { return MOTOR.neo.w0 * 12 / v; }, kenar: function (v) { return Math.PI * v * 0.0254 * 1000 / 60; },
    itme: function (v) { return 60 * v * 4.4482216; }, /* 60 psi x in² -> N */ dayanim: function (v, b) { return b === "psi" ? v * 0.00689476 : v; }
  };
  var TUR = [
    { id: "motor-agirlik", tip: "agirlik", ne: "Dört motorun ağırlığı", p: [agir("n550"), agir("x44", "x44a"), agir("x60", "x60a"), agir("cim")], neden: "CIM eski ve fırçalı bir motor. Kraken X60 onun yarısından hafif, üç katından güçlü." },
    { id: "avuc", tip: "agirlik", ne: "Avuca sığan dört parça", p: [["1/2 inç rulman", "rulman", 0.046, "lb", "rulman"], ["3 inç yumuşak teker", "teker:3:1:y", 0.12, "lb", "uyumlu"], ["SPARK MAX", "surucu", 113.3, "g", "max"], agir("neo")], neden: "Motorun içi bakır tel ve çelikle doludur, bu yüzden boyuna göre ağır gelir." },
    { id: "teker-agirlik", tip: "agirlik", ne: "Dört tekerleğin ağırlığı", p: [["2 inç yumuşak teker", "teker:2:0.5:y", 0.035, "lb", "uyumlu"], ["3 inç yumuşak teker", "teker:3:1:y", 0.12, "lb", "uyumlu"], ["4 inç Stealth teker", "teker:4:1:k", 0.3, "lb", "stealth"], ["6 inç HiGrip teker", "teker:6:1:b", 0.5, "lb", "higrip"]], neden: "Teker büyüdükçe ağırlaşır. Dönen ağırlık hızlanmayı da yavaşlatır, gereğinden büyüğünü seçme." },
    { id: "robot-agirlik", tip: "agirlik", ne: "Robotun dört parçası", p: [["Ana kesici", "kesici", 0.24, "lb", "kesici"], ["Güç dağıtım kartı", "dagitim", 1.25, "lb", "ampd"], ["MK4i swerve modülü", "swerve", 6, "lb", "mk4i"], ["Akü", "aku", 12.89, "lb", "aku"]], neden: "Tek akü, iki swerve modülünden ağırdır. Alçağa ve ortaya koyarsan robot zor devrilir." },
    { id: "metre", tip: "agirlik", ne: "Hepsi 30 cm uzunlukta", p: [["#25 zincir", "zincir:1", 0.087, "lb", "zincir"], ["Churro mil, alüminyum", "churro", 0.16, "lb", "churro"], ["#35 zincir", "zincir:1.45", 0.215, "lb", "zincir"], ["Dolu mil, çelik", "mil", 0.74, "lb", "mil"]], neden: "Çelik mil dolu, Churro alüminyum ve içi boş. Aynı boyda çelik olan dört katından ağır.", hesap: "Üretici 1 ayak (30,5 cm) için yazar." },
    { id: "motor-hiz", tip: "hiz", ne: "Boşta dönüş hızı", p: [m("kar", "w0", "dev/dk"), m("cim", "w0", "dev/dk"), m("x44", "w0", "dev/dk"), m("red", "w0", "dev/dk")], neden: "Snow Blower’ın dişli kutusu içinde gelir, hazır yavaştır. RedLine’ı kullanmadan önce sen yavaşlatırsın." },
    { id: "disli-hiz", tip: "disli", ne: "Aynı motor, aynı 12 dişli pinyon. Hangi dişli daha hızlı döner?", p: [["84 diş", "disli:84", 84, "diş", "disli"], ["60 diş", "disli:60", 60, "diş", "disli"], ["36 diş", "disli:36", 36, "diş", "disli"], ["18 diş", "disli:18", 18, "diş", "disli"]], neden: "Diş sayısı iki katına çıkınca devir yarıya iner, tork iki katına çıkar.", hesap: "Hesap: boşta dönen NEO V1.1, 5676 × 12 ÷ diş sayısı.", ek: ["neo"] },
    { id: "teker-hiz", tip: "kenar", ne: "Hepsi dakikada 1000 tur atıyor. Hangisi yolu daha hızlı alır?", p: [["2 inç teker", "teker:2:0.5:y", 2, "inç", "uyumlu"], ["3 inç teker", "teker:3:1:y", 3, "inç", "uyumlu"], ["4 inç teker", "teker:4:1:k", 4, "inç", "stealth"], ["6 inç teker", "teker:6:1:b", 6, "inç", "higrip"]], neden: "Büyük teker bir turda daha çok yol alır. Robot hızlanır ama motor daha çok zorlanır.", hesap: "Hesap: π × çap × devir." },
    { id: "motor-tork", tip: "tork", ne: "Durma torku: mil tutulunca uyguladığı döndürme", p: [m("red", "ts", "N·m"), m("cim", "ts", "N·m"), m("falcon", "ts", "N·m"), m("x60", "ts", "N·m")], neden: "RedLine en hızlı dönenlerden ama en zayıf iteni. Hız ve tork aynı şey değildir." },
    { id: "yavas-guclu", tip: "tork", ne: "Durma torku: mil tutulunca uyguladığı döndürme", p: [m("n550", "ts", "N·m"), m("neo", "ts", "N·m"), m("x44", "ts", "N·m"), m("kar", "ts", "N·m")], neden: "En güçsüz motor en çok zorluyor: Snow Blower’ın dişli kutusu hızı verip tork alır." },
    { id: "motor-guc", tip: "guc", ne: "En yüksek güç", p: [m("kar", "W", "W"), m("n550", "W", "W"), m("vortex", "W", "W"), m("x60", "W", "W")], neden: "Güç, tork ile hızın çarpımıdır. Snow Blower çok zorlar ama yavaş olduğu için gücü azdır." },
    { id: "guc-kilo", tip: "yogunluk", ne: "Kilogram başına düşen güç", p: ["cim", "neo", "vortex", "x60"].map(function (i) { var o = MOTOR[i]; return [o.ad, "motor:" + i, [o.W, o.kg || o.lb], o.kg ? "kg" : "lb", o.k]; }), neden: "Aynı ağırlıktan çok güç almak hafif robot demektir. Kraken X60’ın ağırlığına sürücüsü de dahildir.", hesap: "Hesap: üreticinin en yüksek gücü ÷ ağırlığı.", ek: ["x60a"] },
    { id: "silindir", tip: "itme", ne: "Hepsinde 60 psi hava var. Hangisi daha güçlü iter?", p: [["3/4 inç silindir", "silindir:0.75", 0.442, "in²", "smc"], ["1 1/16 inç silindir", "silindir:1.0625", 0.882, "in²", "smc"], ["1 1/4 inç silindir", "silindir:1.25", 1.227, "in²", "smc"], ["1 1/2 inç silindir", "silindir:1.5", 1.767, "in²", "smc"]], neden: "İtme kuvveti pistonun alanıyla büyür. Çap iki katına çıkınca kuvvet dört kat olur.", hesap: "Hesap: basınç × kataloğun piston alanı, sürtünme yok." },
    { id: "malzeme", tip: "dayanim", ne: "Hangisi kalıcı eğilmeden daha çok yük taşır?", p: [["HDPE", "levha:#f1eeec", 4600, "psi", "hdpe"], ["Polikarbonat", "levha:pc", 9000, "psi", "pc"], ["6061-T6 alüminyum", "levha:#c4c2c6", 40000, "psi", "a6061"], ["7075-T6 alüminyum", "levha:#8f8c94", 73000, "psi", "a7075"]], neden: "Alüminyum daha çok yük taşır. Polikarbonat ise darbede kırılmadan esner, o yüzden koruma sacı olur.", hesap: "Tipik değerler. Metalde akma, plastikte çekme dayanımı." },
    { id: "motor-akim", tip: "akim", ne: "Durma akımı: mil tutulunca çektiği akım", p: [m("kar", "is", "A"), m("neo", "is", "A"), m("vortex", "is", "A"), m("x60", "is", "A")], neden: "Sıkışan motor en çok akımı çeker. Akım sınırı koymazsan kesici atar ya da akü çöker." }
  ];
  var TIP = { /* [başlık, az uç, çok uç, renk, birim] */
    agirlik: ["Hafiften ağıra sırala", "En hafif", "En ağır", "#9fc5ad", "kg"], hiz: ["Yavaştan hızlıya sırala", "En yavaş", "En hızlı", "#5190d6", "dev/dk"], disli: ["Yavaştan hızlıya sırala", "En yavaş", "En hızlı", "#5190d6", "dev/dk"], kenar: ["Yavaştan hızlıya sırala", "En yavaş", "En hızlı", "#5190d6", "m/s"],
    tork: ["Zayıftan güçlüye sırala", "En zayıf", "En güçlü", "#fbbf24", "N·m"], guc: ["Zayıftan güçlüye sırala", "En zayıf", "En güçlü", "#fbbf24", "W"], yogunluk: ["Zayıftan güçlüye sırala", "En zayıf", "En güçlü", "#fbbf24", "W/kg"], itme: ["Zayıftan güçlüye sırala", "En zayıf", "En güçlü", "#fbbf24", "N"], dayanim: ["Zayıftan güçlüye sırala", "En zayıf", "En güçlü", "#fbbf24", "MPa"],
    akim: ["Az akımdan çoğa sırala", "En az", "En çok", "#ea6565", "A"]
  };
  function deger(t, i) { var p = t.p[i]; return CEVIR[t.tip](p[2], p[3]); }
  /* üç anlamlı basamak, Türkçe virgül; 1 kg altı gramla */
  function yaz(v, birim) {
    if (birim === "kg" && v < 1) { v *= 1000; birim = "g"; } var b = v >= 100 ? 0 : v >= 10 ? 1 : 2, s = (v + 1e-9).toFixed(b); if (b) s = s.replace(/\.?0+$/, "");
    s = s.split("."); if (s[0].length > 4) s[0] = s[0].replace(/(\d)(?=(\d{3})+$)/g, "$1."); return s.join(",") + " " + birim;
  }
  var api = { KAYNAK: KAYNAK, MOTOR: MOTOR, TUR: TUR, TIP: TIP, deger: deger, yaz: yaz };
  if (typeof module !== "undefined") module.exports = api; else window.DEGER = api;
})();
