/* Sende robot, bende kılavuz. Robot tarafı sayıları görür ama ne anlama geldiğini bilmez; kılavuz tarafı kuralı ve robot kartını bilir ama robotu görmez.
   Kılavuz hep aynıdır, robotun harfi (A–D) hangi kart sütununun geçerli olduğunu söyler: iki cihaz arasında bağlantı gerekmez, kâğıttan da okunur.
   Sahne, "Arıza avı" simülasyonunun kendi robotu ve hesabıdır (sim/ariza/hesap.js, sahne.js); yalnız robot tarafında yüklenir.
   Kart değerleri (kanal, numara, anahtar boyu...) örnek değerdir; teşhis kuralları gerçek FRC bakımından gelir. */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var HARF = ["A", "B", "C", "D"], MOD = ["Ön sağ", "Ön sol", "Arka sol", "Arka sağ"], HAK = 2;
  /* satır: [ad, A, B, C, D]; çok satırlı kartlar liste */
  var KART = {
    anahtar: ["Akü kutbu anahtarı (mm)", 10, 8, 13, 11],
    direnc: [["1 numaralı akü (mΩ)", 14, 19, 17, 22], ["2 numaralı akü (mΩ)", 18, 15, 12, 17], ["3 numaralı akü (mΩ)", 21, 13, 20, 15], ["4 numaralı akü (mΩ)", 16, 22, 14, 19]],
    pinyon: ["Pinyon (diş)", 13, 12, 14, 15],
    kanal: [["Ön sağ kesici", 0, 9, 10, 19], ["Ön sol kesici", 9, 0, 19, 10], ["Arka sol kesici", 10, 19, 0, 9], ["Arka sağ kesici", 19, 10, 9, 0]],
    hat: ["Hat sırası", "1-3-2-4", "1-4-2-3", "3-1-4-2", "4-2-3-1"], /* Systemcore'dan başlar: ön sol, ön sağ, arka sağ, arka sol */
    sifir: [["Ön sağ sıfırı", 0.118, 0.262, 0.354, 0.487], ["Ön sol sıfırı", 0.262, 0.118, 0.487, 0.354], ["Arka sol sıfırı", 0.354, 0.487, 0.118, 0.262], ["Arka sağ sıfırı", 0.487, 0.354, 0.262, 0.118]],
    konik: ["Konik dişliler bakar", "sağa", "sola", "sola", "sağa"],
    basinc: ["Çalışma basıncı (psi)", 40, 55, 60, 50],
    kolKanal: ["Kolun kanalı", 4, 6, 13, 15],
    giris: ["Üst anahtarın girişi", 0, 2, 1, 3],
    bos: ["Basılı değilken okunan", 1, 0, 1, 0],
    ters: ["“Ters” ayarlı sürücüler", "1 ve 4", "2 ve 3", "1 ve 3", "2 ve 4"],
    telsiz: ["Telsizin kanalı", 20, 21, 22, 23]
  };
  function kart(ad, h, m) { var k = KART[ad]; return (m == null ? k : k[m])[h + 1]; }
  function hat(h) { return kart("hat", h).split("-").map(Number); }
  function tersler(h) { return kart("ters", h).split(" ve ").map(Number); }
  function sayi(v, n) { return v.toFixed(n == null ? 1 : n).replace(".", ","); }
  function sec(l, r) { return l[Math.floor(r() * l.length)]; }
  function dolasik(l, r) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }

  /* Vakalar.
     kur(h, r) -> { tur, o: okumalar, cevap: [adım, ayrıntı], sim: arıza bayrakları, ... }; h robotun harfi (0–3)
     bak: robot tarafının bakabileceği yerler [ad, kamera yeri, gövde açık mı, görünen(o)]
     adim: kimlik -> [ad, ayrıntının adı, seçenekler, birim]
     kural: kılavuzun satırları. eger ve yap testte kılavuzun kendisi gibi çalışır; s ve c okunan metindir. */
  var VAKA = [
    { id: "guc", ad: "Kalkarken gerilim çöküyor", kart: ["anahtar", "direnc"],
      kur: function (h, r) { var eski = r() < 0.5, v, iyi, n = 2 + Math.floor(r() * 2), sira = dolasik([0, 1, 2, 3], r); v = [0, 0, 0, 0]; sira.forEach(function (i, k) { v[i] = k < n ? 12.6 + Math.floor(r() * 5) / 10 : 11.7 + Math.floor(r() * 6) / 10; });
        iyi = [0, 1, 2, 3].filter(function (i) { return v[i] >= 12.5; }).sort(function (a, b) { return kart("direnc", h, a) - kart("direnc", h, b); })[0];
        return { tur: eski ? "eski" : "kutup", o: { aku: eski ? 7.6 + Math.floor(r() * 4) / 10 : 11 + Math.floor(r() * 5) / 10, kes: 7 + Math.floor(r() * 5) / 10, yedek: v }, cevap: eski ? ["aku", iyi + 1] : ["kutup", kart("anahtar", h)], sim: eski ? { eski: true } : { kutup: true } }; },
      bak: [["Akü kutbu, kalkarken", "akuG", 1, function (o) { return sayi(o.aku) + " V"; }], ["Ana kesici girişi, kalkarken", "kesG", 1, function (o) { return sayi(o.kes) + " V"; }], ["Raftaki yedek aküler", "genel", 0, function (o) { return o.yedek.map(function (v, i) { return i + 1 + " numara: " + sayi(v) + " V"; }).join(", "); }]],
      adim: { kutup: ["Akü kutbunun cıvatasını sık", "Anahtar", [8, 10, 11, 13], "mm"], aku: ["Aküyü değiştir", "Yeni akü", [1, 2, 3, 4], "numara"], kesici: ["Ana kesiciyi değiştir"] },
      kural: [{ s: "Akü kutbu 10 V’un üstünde, ana kesici girişi altında", c: "Kayıp ikisinin arasında: kutup cıvatası gevşek. Karttaki anahtarla sıksın.", eger: function (o) { return o.aku > 10 && o.kes < 10; }, yap: function (o, h) { return ["kutup", kart("anahtar", h)]; } },
        { s: "Akü kutbu da 10 V’un altında", c: "Akü yorulmuş, değiştirsin. Raftan 12,5 V ve üstünü gösterenleri ayır, içlerinden iç direnci en küçük olanı söyle.", eger: function (o) { return o.aku < 10; }, yap: function (o, h) { return ["aku", [1, 2, 3, 4].filter(function (i) { return o.yedek[i - 1] >= 12.5; }).sort(function (a, b) { return kart("direnc", h, a - 1) - kart("direnc", h, b - 1); })[0]]; } }],
      neden: { kutup: "Gevşek cıvata direnç yaptı; akım artınca gerilim orada kayboldu.", eski: "Yaşlanan akünün iç direnci büyür; yük binince kendi gerilimi düşer." }, yer: { kutup: "aku", eski: "akuG" } },

    { id: "tekerlek", ad: "Bir tekerlek dönmüyor", kart: ["pinyon", "kanal"],
      kur: function (h, r) { var m = Math.floor(r() * 4), p = r() < 0.5; return { tur: p ? "pinyon" : "kesici", m: m, o: { m: m, mil: p }, cevap: p ? ["pinyon", kart("pinyon", h)] : ["kesici", kart("kanal", h, m)], sim: p ? { pinyon: m } : {}, sus: p ? [] : [m] }; },
      bak: tekerler(function (o, m) { return o.m === m ? "duruyor" : "dönüyor"; }).concat([["Duran tekerleğin motor mili", function (o) { return "mil" + o.m; }, 1, function (o) { return o.mil ? "dönüyor" : "duruyor"; }]]),
      adim: { pinyon: ["Yeni pinyon tak", "Diş sayısı", [12, 13, 14, 15], "diş"], kesici: ["Kesiciyi yerine bastır", "Kanal", [0, 9, 10, 19], ""], motor: ["Motoru değiştir"] },
      kural: [{ s: "Motor mili dönüyor, tekerlek duruyor", c: "Pinyon milden sıyrılmış. Karttaki diş sayısından yenisini taksın.", eger: function (o) { return o.mil; }, yap: function (o, h) { return ["pinyon", kart("pinyon", h)]; } },
        { s: "Motor mili de duruyor", c: "Motora güç gitmiyor. O tekerleğin kesicisini karttan bul, yerine bastırsın.", eger: function (o) { return !o.mil; }, yap: function (o, h) { return ["kesici", kart("kanal", h, o.m)]; } }],
      neden: { pinyon: "Pinyon milden sıyrılınca motor boşa döndü.", kesici: "Kesici yuvasından gevşeyince motor güç alamadı." }, yer: { pinyon: function (o) { return "pin" + o.m; }, kesici: "kesSag" } },

    { id: "can", ad: "CAN listesinde eksik var", kart: ["hat"],
      kur: function (h, r) { var s = hat(h), kon = r() < 0.6, i = kon ? Math.floor(r() * 4) : Math.floor(r() * 3), var_ = {}, sira = [1, 0, 3, 2]; s.forEach(function (id, k) { var_[id] = kon ? k < i : k !== i; });
        return { tur: kon ? "bag" : "surucu", o: { var: var_ }, m: sira[i], bag: i, cevap: [kon ? "kon" : "surucu", s[i]], sim: kon ? { can: i } : {}, sus: kon ? sira.slice(i) : [sira[i]] }; },
      bak: [["CAN listesi", "diz", 0, function (o) { return [1, 2, 3, 4].map(function (i) { return i + (o.var[i] ? " var" : " yok"); }).join(", "); }]].concat(tekerler(function (o, m, z) { return z.sus.indexOf(m) >= 0 ? "duruyor" : "dönüyor"; })),
      adim: { kon: ["Konnektörü it, kilitle", "Hangi sürücünün girişi", [1, 2, 3, 4], "numara"], surucu: ["Kesicisini yerine bastır", "Hangi sürücünün", [1, 2, 3, 4], "numara"], motor: ["Motorları değiştir"] },
      kural: [{ s: "Hat sırasında ilk “yok”tan sonrakilerin hepsi “yok” (ya da o, sıranın sonuncusu)", c: "Hat orada kopmuş. İlk “yok” olan numaranın girişindeki konnektörü itsin.", eger: function (o, h) { var s = hat(h), i = s.findIndex(function (x) { return !o.var[x]; }); return s.slice(i).every(function (x) { return !o.var[x]; }); }, yap: function (o, h) { return ["kon", hat(h).filter(function (x) { return !o.var[x]; })[0]]; } },
        { s: "İlk “yok”tan sonra gelen bir numara “var”", c: "Hat sağlam, yalnız o sürücü güçsüz. Kesicisini yerine bastırsın.", eger: function (o, h) { var s = hat(h), i = s.findIndex(function (x) { return !o.var[x]; }); return s.slice(i).some(function (x) { return o.var[x]; }); }, yap: function (o, h) { return ["surucu", hat(h).filter(function (x) { return !o.var[x]; })[0]]; } }],
      neden: { bag: "Hat bir konnektörde koptu, arkasındaki herkes sustu.", surucu: "Güçsüz sürücü yalnız kendini susturdu, hat çalışmaya devam etti." }, yer: { bag: function (o, z) { return "can" + z.bag; }, surucu: function (o, z) { return "mot" + z.m; } } },

    { id: "yon", ad: "Bir tekerlek yan bakıyor", kart: ["sifir", "konik"],
      kur: function (h, r) { var m = Math.floor(r() * 4), mik = r() < 0.5, d = kart("sifir", h, m), b = mik ? d : sec([0, 1, 2, 3].filter(function (i) { return i !== m; }).map(function (i) { return kart("sifir", h, i); }), r); return { tur: mik ? "miknatis" : "ayar", m: m, o: { m: m, sifir: b }, cevap: mik ? ["miknatis", kart("konik", h)] : ["yaz", d], sim: mik ? { miknatis: m } : {}, yan: mik ? null : m }; },
      bak: tekerler(function (o, m) { return o.m === m ? "yan bakıyor" : "düz"; }).concat([["Yan bakanın kayıtlı sıfırı", "diz", 0, function (o) { return sayi(o.sifir, 3) + " tur"; }]]),
      adim: { miknatis: ["Mıknatısı yapıştır, yeniden sıfırla", "Hizalarken konik dişliler", ["sağa", "sola"], ""], yaz: ["Kayıtlı sıfırı düzelt", "Yeni değer", [0.118, 0.262, 0.354, 0.487], "tur"], motor: ["Yön motorunu değiştir"] },
      kural: [{ s: "Kayıtlı sıfır, karttakiyle aynı", c: "Ayar doğru, mıknatıs yerinden oynamış. Yapıştırsın, dört tekerleği düz hizalayıp sıfırlasın. Konik dişlilerin yönü kartta.", eger: function (o, h) { return o.sifir === kart("sifir", h, o.m); }, yap: function (o, h) { return ["miknatis", kart("konik", h)]; } },
        { s: "Kayıtlı sıfır, karttakinden farklı", c: "Yanlış değer yazılmış. O tekerleğin karttaki değerini girsin.", eger: function (o, h) { return o.sifir !== kart("sifir", h, o.m); }, yap: function (o, h) { return ["yaz", kart("sifir", h, o.m)]; } }],
      neden: { miknatis: "Mıknatıs kayınca enkoder yanlış yönü “düz” sandı.", ayar: "Başka tekerleğin sıfırı yazılınca tekerlek o kadar yan döndü." }, yer: { miknatis: function (o) { return "enk" + o.m; }, ayar: function (o) { return "tek" + o.m; } } },

    { id: "hava", ad: "Kompresör hiç susmuyor", kart: ["basinc"], govde: "pno", not: "Hava hattına dokunmadan önce robotu devre dışı bıraksın, kolu indirsin ya da desteklesin, gücü kessin, tahliye vanasından havayı boşaltsın.",
      kur: function (h, r) { var t = sec(["hortum", "depo", "anahtar"], r); return { tur: t, o: { depo: t === "anahtar" ? 125 : 60 + 5 * Math.floor(r() * 4), vana: t === "hortum" ? "doluyor" : t === "depo" ? "yine dolmuyor" : "zaten dolu" }, cevap: [t, kart("basinc", h)], sim: t === "hortum" ? { hortum: true } : {} }; },
      bak: [["Depo göstergesi", "depo", 1, function (o) { return o.depo + " psi"; }], ["Vanayı kapat, depoya bak", "vana", 1, function (o) { return "Depo " + o.vana; }], ["Kompresör", "komp", 1, function () { return "durmadan çalışıyor"; }]],
      adim: { hortum: ["Valften sonraki hortumu düz kes, yeniden tak", "Sonra regülatörü ayarla", [40, 50, 55, 60], "psi"], depo: ["Depo tarafındaki bağlantıları sık", "Sonra regülatörü ayarla", [40, 50, 55, 60], "psi"], anahtar: ["Basınç anahtarının ezilen kablosunu değiştir", "Sonra regülatörü ayarla", [40, 50, 55, 60], "psi"] },
      kural: [{ s: "Depo 120 psi’yi geçmiş, kompresör hâlâ çalışıyor", c: "Basınç anahtarının iki teli birbirine değiyor, anahtar “dolu” diyemiyor. Ezilen kabloyu değiştirsin.", eger: function (o) { return o.depo >= 115; }, yap: function (o, h) { return ["anahtar", kart("basinc", h)]; } },
        { s: "Depo dolmuyor, vana kapanınca doluyor", c: "Kaçak vananın arkasında. Valften sonraki hortumu düz kesip yeniden taksın.", eger: function (o) { return o.depo < 115 && o.vana === "doluyor"; }, yap: function (o, h) { return ["hortum", kart("basinc", h)]; } },
        { s: "Depo dolmuyor, vana kapanınca da dolmuyor", c: "Kaçak depo tarafında. Oradaki bağlantıları sıksın.", eger: function (o) { return o.depo < 115 && o.vana !== "doluyor"; }, yap: function (o, h) { return ["depo", kart("basinc", h)]; } }],
      son: "Üçünde de onarımdan sonra regülatörü karttaki çalışma basıncına ayarlasın.",
      neden: { hortum: "Eğik kesilen hortum ucu, contadan hava kaçırdı.", depo: "Depo tarafındaki kaçak, basıncın yükselmesini önledi.", anahtar: "Dolunca devreyi açması gereken anahtar, ezilen kablo yüzünden kapalı göründü." }, yer: { hortum: "hortum", depo: "depo", anahtar: "komp" } },

    { id: "kol", ad: "Kol kalkmıyor", kart: ["kolKanal", "giris", "bos"], govde: "kol",
      kur: function (h, r) { var t = sec(["sinir", "kesici", "pim"], r), k = kart("kolKanal", h), g = kart("giris", h), b = kart("bos", h), gir = [0, 1, 2, 3].map(function () { return r() < 0.5 ? 1 : 0; }), ak = {}, bas = dolasik([4, 6, 13, 15].filter(function (x) { return x !== k; }), r);
        gir[g] = t === "sinir" ? 1 - b : b; ak[k] = t === "pim" ? 36 : 0; ak[bas[0]] = t === "pim" ? 0 : 36; ak[bas[1]] = sec([0, 36], r); ak[bas[2]] = 3;
        return { tur: t, o: { giris: gir, akim: ak }, cevap: t === "sinir" ? ["sinir", g] : t === "kesici" ? ["kesici", k] : ["pim", null], sim: t === "sinir" ? { sinir: true } : t === "pim" ? { pim: true } : { kolKes: true } }; },
      bak: [["Kol", "kolu", 1, function () { return "aşağıda, kıpırdamıyor"; }], ["Sınır anahtarı girişleri", "diz", 0, function (o) { return o.giris.map(function (v, i) { return i + ". giriş: " + v; }).join(", "); }], ["Kanal akımları, kol komutu verilirken", "diz", 0, function (o) { return [4, 6, 13, 15].map(function (k) { return k + ". kanal: " + o.akim[k] + " A"; }).join(", "); }]],
      adim: { sinir: ["Sınır anahtarının yaprağını düzelt", "Giriş", [0, 1, 2, 3], ""], kesici: ["Kesiciyi yerine bastır", "Kanal", [4, 6, 13, 15], ""], pim: ["Taşıma pimini çek"], motor: ["Kol motorunu değiştir"] },
      kural: [{ s: "Üst anahtarın girişi “basılı değilken” değerinden farklı", c: "Kol aşağıda ama anahtar basılı görünüyor. Yaprağını düzeltsin.", eger: function (o, h) { return o.giris[kart("giris", h)] !== kart("bos", h); }, yap: function (o, h) { return ["sinir", kart("giris", h)]; } },
        { s: "Anahtar doğru, kolun kanalı 0 A", c: "Motora güç gitmiyor. O kanalın kesicisini yerine bastırsın.", eger: function (o, h) { return o.giris[kart("giris", h)] === kart("bos", h) && o.akim[kart("kolKanal", h)] < 5; }, yap: function (o, h) { return ["kesici", kart("kolKanal", h)]; } },
        { s: "Anahtar doğru, kolun kanalı 30 A’in üstünde", c: "Motor zorlanıyor ama kol kilitli. Taşıma pimini çeksin.", eger: function (o, h) { return o.giris[kart("giris", h)] === kart("bos", h) && o.akim[kart("kolKanal", h)] > 30; }, yap: function () { return ["pim", null]; } }],
      neden: { sinir: "Yaprak eğilince Systemcore kolu yukarıda sandı, motora komut vermedi.", kesici: "Yerinden oynayan kesici kol motorunu güçsüz bıraktı.", pim: "Taşıma pimi takılı unutulmuş; motor kilitli kolu itiyordu." }, yer: { sinir: "sinir", kesici: "kolKes", pim: "mentese" } },

    { id: "duz", ad: "Robot düz gitmiyor", kart: ["ters"],
      kur: function (h, r) { var id = 1 + Math.floor(r() * 4), t = tersler(h), a = {}, s = hat(h); [1, 2, 3, 4].forEach(function (i) { a[i] = t.indexOf(i) >= 0; }); a[id] = !a[id]; var m = [1, 0, 3, 2][s.indexOf(id)]; return { tur: "ters", m: m, o: { ayar: a, m: m }, cevap: ["ayar", id], sim: { ters: m } }; },
      bak: [["Yön ayarları", "diz", 0, function (o) { return [1, 2, 3, 4].map(function (i) { return i + (o.ayar[i] ? " ters" : " normal"); }).join(", "); }]].concat(tekerler(function (o, m) { return o.m === m ? "geriye dönüyor" : "ileri dönüyor"; })),
      adim: { ayar: ["Yön ayarını değiştir", "Hangi sürücünün", [1, 2, 3, 4], "numara"], kablo: ["Motor kablolarının yerini değiştir", "Hangi sürücünün", [1, 2, 3, 4], "numara"], motor: ["Geriye dönen motoru değiştir"] },
      kural: [{ s: "Listede karta uymayan tek bir ayar var", c: "O numaranın yön ayarını değiştirsin. Fırçasız motorda kabloların yeri değiştirilmez, yön yazılımdan seçilir.", eger: function () { return true; }, yap: function (o, h) { var t = tersler(h); return ["ayar", [1, 2, 3, 4].filter(function (i) { return o.ayar[i] !== (t.indexOf(i) >= 0); })[0]]; } }],
      neden: { ters: "Bir motorun yön ayarı yanlış kalınca o tekerlek ötekilere karşı döndü." }, yer: { ters: function (o) { return "tek" + o.m; } } },

    { id: "telsiz", ad: "Telsizin ışığı yanmıyor", kart: ["telsiz"], not: "Sigorta attıysa nedenini bulmadan yenisini takma.",
      kur: function (h, r) { var t = sec(["ezik", "sigorta", "fis"], r), k = kart("telsiz", h), v = {}, b = dolasik([20, 21, 22, 23].filter(function (x) { return x !== k; }), r); v[k] = t === "fis" ? 12.3 : 0; v[b[0]] = 0; v[b[1]] = 0; v[b[2]] = t === "fis" ? 0 : 12.3;
        return { tur: t, o: { v: v, kisa: t === "ezik" }, cevap: t === "fis" ? ["fis", null] : [t, k], sim: { sigorta: true, ezik: t === "ezik" } }; },
      bak: [["Telsiz", "telsiz", 1, function () { return "ışıkları sönük"; }], ["Sigorta çıkışları", "pano", 1, function (o) { return [20, 21, 22, 23].map(function (k) { return k + ". kanal: " + sayi(o.v[k]) + " V"; }).join(", "); }], ["Robot kapalı: telsiz kablosu ile şasi arası", "pano", 1, function (o) { return o.kisa ? "0,2 Ω" : "açık devre"; }]],
      adim: { fis: ["Telsizin fişini it, kelepçele"], ezik: ["Ezilen kabloyu değiştir, yeni sigorta tak", "Kanal", [20, 21, 22, 23], ""], sigorta: ["Gevşeyen sigortayı yerine bastır", "Kanal", [20, 21, 22, 23], ""], telsiz: ["Telsizi değiştir"] },
      kural: [{ s: "Telsizin kanalında 12 V dolayında gerilim var", c: "Güç panodan çıkıyor, telsize varmıyor. Fişi itip kelepçelesin.", eger: function (o, h) { return o.v[kart("telsiz", h)] > 11; }, yap: function () { return ["fis", null]; } },
        { s: "Kanal 0 V, kablo ile şasi arası 1 Ω’un altında", c: "Kablo ezilmiş, şasiye değiyor. Önce kabloyu değiştirsin, sonra o kanala yeni sigorta taksın.", eger: function (o, h) { return o.v[kart("telsiz", h)] < 1 && o.kisa; }, yap: function (o, h) { return ["ezik", kart("telsiz", h)]; } },
        { s: "Kanal 0 V, kablo ile şasi arası açık devre", c: "Kablo sağlam, sigorta gevşemiş. O kanaldakini yerine bastırsın.", eger: function (o, h) { return o.v[kart("telsiz", h)] < 1 && !o.kisa; }, yap: function (o, h) { return ["sigorta", kart("telsiz", h)]; } }],
      neden: { ezik: "Kelepçe kabloyu ezdi, artı tel şasiye değdi, sigorta attı.", sigorta: "Sigorta yuvasında gevşeyince kanalın çıkışı kesildi.", fis: "Kelepçesiz fiş titreşimle yerinden oynadı." }, yer: { ezik: "ezik", sigorta: "sigorta", fis: "telT" } }
  ];
  /* tek satırda dört tekerlek: "Arka sol duruyor, ötekiler dönüyor" */
  function tekerler(f) { return [["Tekerlekler", function (o, z) { return z.sus && z.sus.length > 1 || z.m == null ? "genel" : "tek" + z.m; }, 1, function (o, z) { var d = MOD.map(function (_, m) { return f(o, m, z); }), g = {}; d.forEach(function (x, m) { (g[x] = g[x] || []).push(MOD[m].toLowerCase()); }); var k = Object.keys(g).sort(function (a, b) { return g[a].length - g[b].length; }), y = k.length === 1 ? "Dördü de " + k[0] : g[k[0]].join(", ") + " " + k[0] + ", ötekiler " + k[1]; return y.charAt(0).toUpperCase() + y.slice(1); }]]; }
  function uret(v, h, r) { var z = v.kur(h, r); z.v = v; z.h = h; return z; }
  /* kılavuzu okuyan kişinin vereceği cevap; yalnız okumaları ve robotun harfini bilir */
  function oku(v, h, o) { return v.kural.filter(function (k) { return k.eger(o, h); }).map(function (k) { return k.yap(o, h); }); }
  function dogru(z, adim, ayrinti) { return z.cevap[0] === adim && (z.cevap[1] == null || z.cevap[1] === ayrinti); }
  if (typeof module !== "undefined") { module.exports = { HARF: HARF, MOD: MOD, KART: KART, VAKA: VAKA, uret: uret, oku: oku, dogru: dogru }; return; }
  /* ===== Ekranlar ===== */
  var kok = document.getElementById("kilavuz"), H = document.documentElement, tema = document.querySelector('meta[name="theme-color"]'), bosZemin = getComputedStyle(H).getPropertyValue("--z").trim(), ZEMIN = window.KOYU ? "#184649" : "#1f5f63";
  var B = "Sende robot, bende kılavuz", bekle = [], cikan = [], tur = null, harf = -1, acik = VAKA[0].id;
  var BETIK = "lib/three.min.js lib/model.js malzeme.js lib/core.js lib/parts.js lib/frc.js lib/robot.js lib/models.js lib/systemcore.js isik.js parcalar.js sim/ariza/hesap.js sim/ariza/sahne.js".split(" ");
  function n(t, c, y) { var e = document.createElement(t); if (c) e.className = c; if (y != null) e.textContent = y; return e; }
  function dugme(y, is, c) { var b = n("button", "dugme" + (c ? " " + c : ""), y); b.type = "button"; b.onclick = is; return b; }
  function odak(h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  function ekran(ad, z) { bekle.forEach(clearTimeout); bekle = []; tur = ad === "robotta" ? tur : null; document.body.className = ad + (z ? " salon" : ""); H.style.setProperty("--z", z || bosZemin); tema.content = z || bosZemin; scrollTo(0, 0); }
  function sonra(ms, f) { bekle.push(setTimeout(f, ms)); }
  function pullar(ad, l, secili, is) { var k = n("div", "sec"); l.forEach(function (x) { var e = n("label"), i = n("input"); i.type = "radio"; i.name = ad; i.checked = x[0] === secili; i.onchange = function () { is(x[0]); }; e.append(i, n("span", "", x[1])); k.append(e); }); return k; }
  function kume(ad, k) { var f = n("fieldset"); f.append(n("legend", "", ad), k); return f; }

  function giris() {
    ekran("giriste"); if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    var sol = n("div", "anlat"), sag = n("div", "sagi"), l = n("ol", "kural"), alt = n("p", "kucuk");
    ["Biriniz bozuk robotu görür, öteki kılavuzu okur.", "Birbirinizin ekranına bakmayın, yalnız konuşun.", "Doğru onarımı birlikte bulun."].forEach(function (x) { l.append(n("li", "", x)); }); sol.append(n("h1", "", B), l);
    sag.append(dugme("Robot bende", robotta, "basla"), dugme("Kılavuz bende", okuyan, "ikinci")); alt.append(yazdir("Kılavuzu yazdır")); if (/^http/.test(location.protocol)) alt.append(baglanti()); sag.append(alt);
    var ilk = !kok.firstChild; kok.className = "kurulum"; kok.replaceChildren(KAYIT.ust("kilavuz.html", "index.html"), sol, sag); if (!ilk) odak(sol.firstChild);
  }
  function yazdir(y) { var b = n("button", "git", y); b.type = "button"; b.onclick = function () { if (!document.body.classList.contains("okuyor")) okuyan(); print(); }; return b; }
  function baglanti() { var b = n("button", "git", "Kılavuz bağlantısını kopyala"); b.type = "button"; b.onclick = function () { var m = location.href.split("#")[0] + "#oku"; KAYIT.kopyala(m, function (ok) { b.textContent = ok ? "Kopyalandı" : "Kopyalanamadı. Buradan seçip kopyala:"; if (ok) return; var t = b.nextSibling; if (!t) { t = n("input", "adres"); t.type = "text"; t.readOnly = true; t.setAttribute("aria-label", "Kılavuz bağlantısı"); b.after(t); } t.value = m; t.focus(); t.select(); }); }; return b; }

  /* ===== Kılavuz: ekranda tek belirti, kâğıtta hepsi ===== */
  function okuyan() {
    ekran("okuyor"); history.replaceState(null, "", "#oku"); kok.className = "oku";
    var ust = n("div", "okuust"), nav = n("nav", "belirti"), g = n("div", "sayfalar"), h = n("h1", "", "Kılavuz"), c = n("button", "bitir", "Çık"); c.type = "button"; c.onclick = giris;
    nav.setAttribute("aria-label", "Belirtiler"); ust.append(h, yazdir("Yazdır"), c);
    var ac = n("div", "ac"); ac.append(n("p", "", "Önce robotun harfini ve belirtiyi sor. Sonra ne ölçeceğini söyle, okuduğu sayıya uyan satırı bul."), kume("Robotun harfi", pullar("harf", HARF.map(function (x, i) { return [i, x]; }), harf, function (i) { harf = i; boya(); })));
    VAKA.forEach(function (v) { var b = n("button", "", v.ad); b.type = "button"; b.onclick = function () { acik = v.id; boya(); if (innerWidth < 900) g.scrollIntoView(); }; b.dataset.id = v.id; nav.append(b); g.append(sayfa(v)); });
    g.append(n("p", "kucuk", "Kart değerleri bu oyunun örnek değerleridir. Gerçek robotta önce robotu devre dışı bırak, kolu indir ya da destekle, gücü kesip aküyü sök, havayı boşalt.")); kok.replaceChildren(ust, ac, nav, g); boya(); odak(h);
    function boya() { nav.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.id === acik)); }); g.querySelectorAll("section").forEach(function (s) { s.classList.toggle("secili", s.id === "k-" + acik); }); g.querySelectorAll("[data-h]").forEach(function (e) { e.classList.toggle("benim", +e.dataset.h === harf); }); }
  }
  function sayfa(v) {
    var s = n("section"), d = n("dl"), t = n("table"), r = n("tr"); s.id = "k-" + v.id; s.append(n("h2", "", v.ad)); if (v.not) s.append(n("p", "", v.not));
    v.kural.forEach(function (k) { var w = n("div"); w.append(n("dt", "", k.s), n("dd", "", k.c)); d.append(w); }); s.append(d); if (v.son) s.append(n("p", "", v.son));
    r.append(n("th", "", "Robot kartı")); HARF.forEach(function (x, i) { var e = n("th", "", x); e.scope = "col"; e.dataset.h = i; r.append(e); }); t.append(r);
    v.kart.forEach(function (ad) { (Array.isArray(KART[ad][0]) ? KART[ad] : [KART[ad]]).forEach(function (k) { var q = n("tr"), e = n("th", "", k[0]); e.scope = "row"; q.append(e); k.slice(1).forEach(function (x, i) { var c = n("td", "", deger(x)); c.dataset.h = i; q.append(c); }); t.append(q); }); }); s.append(t); return s;
  }
  function deger(x) { return typeof x === "number" && x % 1 ? sayi(x, 3) : String(x); }

  /* ===== Robot ===== */
  var S = null, s = null, a = {}, sonZ = 0, calis = 0, OZEL = { eski: "eski", sinir: "sinir", pim: "pim", fis: "fis" };
  function yukle(f) { if (window.SAHNE !== undefined) return f(); var k = BETIK.length, bitti = function () { if (!--k) f(); }; BETIK.forEach(function (x) { var e = document.createElement("script"); e.src = x; e.async = false; e.onload = e.onerror = bitti; document.body.append(e); }); }
  function robotta() {
    if (window.SAHNE === undefined) { ekran("yukleniyor", ZEMIN); kok.className = ""; kok.replaceChildren(n("h1", "bekle", "Robot sehpaya konuyor")); }
    yukle(function () { S = window.SAHNE || null; if (S && !sonZ) { dokunma(); sonZ = 1; requestAnimationFrame(kare); } yeni(); });
  }
  function yeni() {
    var l = VAKA.filter(function (v) { return cikan.indexOf(v.id) < 0; }); if (!l.length) { l = VAKA.filter(function (v) { return v.id !== cikan[cikan.length - 1]; }); cikan = []; }
    var v = sec(l, Math.random); cikan.push(v.id); basla(uret(v, Math.floor(Math.random() * 4), Math.random));
  }
  function basla(z) {
    tur = z; ekran("robotta", ZEMIN); z.hak = HAK; s = window.HESAP ? HESAP.yeni() : null; a = z.sim; calis = 0;
    var ust = n("div", "oyunust"), h = n("p", "harf"), c = n("button", "bitir", "Bitir"), pn = n("div", "panel"), b = n("h1", "", z.v.ad), l = n("ul", "bak"), d = n("p", "durum"); c.type = "button"; c.onclick = giris; h.append("Robot ", n("b", "", HARF[z.h])); ust.append(h, c); d.setAttribute("role", "status");
    z.v.bak.forEach(function (k) { var li = n("li"), e = n("button"), o = n("span"); e.type = "button"; e.append(n("b", "", k[0]), o); e.onclick = function () { o.textContent = k[3](z.o, z).split(", ").map(function (x) { return /\d/.test(x) ? x.replace(/ /g, "\u00a0") : x; }).join(", "); l.querySelectorAll("button").forEach(function (x) { x.removeAttribute("aria-current"); }); e.setAttribute("aria-current", "true"); e.classList.add("okundu"); bak(k, z); }; li.append(e); l.append(li); });
    pn.append(b, n("p", "ne", "Harfi ve belirtiyi arkadaşına söyle. O sorunca bak, ne gördüğünü oku."), l, d, dugme("Onarımı seç", function () { onar(z, pn, l, d); }, "onarac")); kok.className = "robot"; kok.replaceChildren(ust, n("div", "bosluk"), pn); odak(b);
    if (S) { S.kur({ id: "yok", govde: z.v.govde }); S.ac(false, true); S.ariza(a, true); S.vana(true); S.boyut(); yerles(); genel(); if (z.v.govde === "pno") { s.depo = z.o.depo; s.is = Math.min(60, z.o.depo); } oynat(); }
  }
  function genel() { S.genel(0.72, 0.42, 2.45, [0, 0.1, 0]); }
  function oynat() { if (!s) return; s.etkin = true; s.t = 0; calis = 5.4; }
  function bak(k, z) { if (!S) return; var y = typeof k[1] === "function" ? k[1](z.o, z) : k[1]; S.ac(!!k[2] && y !== "genel"); s.vana = y !== "vana"; S.vana(s.vana); if (y === "genel") genel(); else S.git(y, 1.35); if (z.v.id !== "telsiz") oynat(); }
  function onar(z, pn, l, d) {
    var f = n("form", "onar"), adim = null, ay = null, ic = n("div"), u = dugme("Uygula", null), g = dugme("Geri dön", null, "ikinci"), ids = Object.keys(z.v.adim), alt = n("div", "alt"), saklanan = Array.from(pn.children);
    u.type = "submit"; u.disabled = true; g.onclick = kapat; alt.append(u, g); saklanan.forEach(function (e) { e.hidden = true; });
    f.append(kume("Hangi onarım?", pullar("adim", ids.map(function (i) { return [i, z.v.adim[i][0]]; }), null, function (i) { adim = i; ay = null; var k = z.v.adim[i]; ic.replaceChildren(); if (k[2]) ic.append(kume(k[1], pullar("ay", k[2].map(function (x) { return [x, deger(x) + (k[3] ? " " + k[3] : "")]; }), null, function (x) { ay = x; u.disabled = false; }))); u.disabled = !!k[2]; })), ic, alt); pn.append(f); f.querySelector("input").focus({ preventScroll: true }); yerles();
    f.onsubmit = function (e) { e.preventDefault(); if (dogru(z, adim, ay)) return bitis(z, true, "Robot çalışıyor"); if (!--z.hak) return bitis(z, false, "Arıza sürüyor"); TINI.cal("yanlis"); kapat(); d.textContent = "Belirti sürüyor. Okuduklarını yeniden söyle, bir deneme daha var."; if (S) { S.ac(false); genel(); oynat(); } };
    function kapat() { f.remove(); saklanan.forEach(function (e) { e.hidden = false; }); yerles(); pn.querySelector(".onarac").focus({ preventScroll: true }); }
  }
  function bitis(z, oldu, baslik) {
    var pn = kok.querySelector(".panel"), h = n("h1", "", baslik), k = z.v.kural.filter(function (x) { return x.eger(z.o, z.h); })[0], ad = z.v.adim[z.cevap[0]], alt = n("div", "alt");
    TINI.cal(oldu ? "hedef" : "yanlis"); pn.replaceChildren(h); if (!oldu) pn.append(n("p", "yol", k.s + "."), n("p", "yol", "Onarım: " + ad[0] + (z.cevap[1] == null ? "" : ". " + ad[1] + ": " + deger(z.cevap[1]) + (ad[3] ? " " + ad[3] : "")) + ".")); pn.append(n("p", "", z.v.neden[z.tur]));
    alt.append(dugme("Yeni arıza", yeni), n("p", "kucuk", "İsterseniz rolleri değiştirin.")); pn.append(alt); odak(h); if (!S) return; yerles();
    var y = z.v.yer[z.tur]; y = typeof y === "function" ? y(z.o, z) : y; calis = 0; s = HESAP.yeni(); if (z.v.govde === "pno") s.depo = 60; if (OZEL[z.tur]) { S.kur({ id: OZEL[z.tur], govde: z.v.govde }); } else if (z.v.id === "kol") S.kur({ id: "pim", govde: "kol" }); S.vana(true); S.ariza(a, true); S.ac(true); S.git(y, 1.3);
    sonra(1500, function () { a = {}; z.sus = null; z.yan = null; z.bitti = true; S.ariza(a); }); sonra(3200, function () { S.ac(false); genel(); oynat(); });
  }
  function yerles() { if (!S) return; var b = kok.querySelector(".bosluk"); if (!b) return; b = b.getBoundingClientRect(); S.bolge(b.left, b.top, b.width, Math.max(80, b.height)); }
  function dokunma() {
    var cv = document.getElementById("sahne"), p = {}, ara = 0; cv.addEventListener("pointerdown", function (e) { cv.setPointerCapture(e.pointerId); p[e.pointerId] = [e.clientX, e.clientY]; ara = 0; });
    cv.addEventListener("pointermove", function (e) { var o = p[e.pointerId], k = Object.keys(p); if (!o) return; p[e.pointerId] = [e.clientX, e.clientY]; if (k.length > 1) { var d = Math.hypot(p[k[0]][0] - p[k[1]][0], p[k[0]][1] - p[k[1]][1]); if (ara) S.yaklas(ara / d); ara = d; } else S.cevir(e.clientX - o[0], e.clientY - o[1]); });
    ["pointerup", "pointercancel"].forEach(function (x) { cv.addEventListener(x, function (e) { delete p[e.pointerId]; ara = 0; }); }); cv.addEventListener("wheel", function (e) { e.preventDefault(); S.yaklas(Math.exp(e.deltaY * 0.0012)); }, { passive: false }); addEventListener("resize", function () { S.boyut(); yerles(); });
  }
  function kare(t) {
    requestAnimationFrame(kare); var dt = Math.min(0.05, (t - sonZ) / 1000 || 0), z = tur, pno, d; sonZ = t; if (document.hidden || !z) return; pno = z.v.govde === "pno";
    if (calis > 0 || pno) {
      d = s.depo; HESAP.adim(s, a, dt); (z.sus || []).forEach(function (m) { s.mod[m].motor = s.mod[m].tek = 0; s.mod[m].aci = s.mod[m].oku = 0; });
      if (pno && !z.bitti) { s.depo = z.tur === "hortum" && !s.vana ? Math.min(120, d + dt * 9) : z.tur === "hortum" ? d + (z.o.depo - d) * Math.min(1, dt * 2) : z.o.depo; s.komp = true; if (z.tur === "hortum" && s.vana) s.is = 40; }
      if ((calis -= dt) <= 0 && !pno) { d = s.kol.kol; s = HESAP.yeni(); s.kol.kol = s.kol.motor = d < 1 ? 0 : d; }
    }
    if (z.yan != null) s.mod[z.yan].aci = s.mod[z.yan].oku + 360 * (z.o.sifir - kart("sifir", z.h, z.yan)); S.kare(dt, s, calis > 0 || pno);
  }
  window.KILAVUZ_DENEME = { basla: basla, tur: function () { return tur; }, VAKA: VAKA, uret: uret, oku: oku };
  addEventListener("hashchange", function () { if (location.hash === "#oku") okuyan(); }); if (location.hash === "#oku") okuyan(); else giris();
})();
