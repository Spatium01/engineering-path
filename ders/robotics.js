/* Yazılım ve kontrol ders metinleri. Biçim: ders/BICIM.md, modeller: ders/sahne-robotics.md */

/* ===== Kod robotta ===== */
DERS("r01l01", { s: ["dongu", "duvar"], a: [
  { tur: "tahmin", h: "Robot mesafeyi 300 ms’de bir okuyor. Ne olur?", t: "Duvara 1,35 m kala fren yapacak. 300 ms, saniyenin onda üçü.", o: ["Duvara çarpar", "Çizgisinde durur", "Frene erken basar"], d: 0, ayar: { periyot: 300, sur: 1 }, n: "İki okuma arasında 90 cm gitti. Fren çizgisini geç fark etti." },
  { tur: "dene", h: "Robotu duvara 50-60 cm kala durdur.", t: "Okuma aralığını ayarla, sonra sür.", c: [{ id: "periyot", ad: "Okuma aralığı", min: 10, max: 500, adim: 10, ilk: 300, b: "ms" }, { id: "sur", dugme: "Sür" }], hedef: { k: "kalan", en: 50, cok: 60, b: "cm", h: 0, olcek: [0, 80] }, n: "Sık okuyan kod fren çizgisini zamanında yakalar.", ip: "Kod seyrek okursa çizgiyi geç fark eder. Okuma aralığını kısalt.", i: "Hız ve fren örnek değerdir." },
  { tur: "kural", h: "Kod bir döngüdür", t: "Oku, karar ver, komut ver; sonra baştan. FRC’de bu çoğunlukla 20 ms sürer.", sayi: [["50 kez/sn", "20 ms’lik döngü"], ["6 cm", "3 m/s hızda iki okuma arası"]] },
  { tur: "bul", h: "Mesafeyi okuyan parçaya dokun.", s: ["dongu", "robot"], p: "sensor", ad: { sensor: "uzaklık sensörü", denetleyici: "denetleyici", motor: "sürüş motoru" }, n: "Sensör ölçer, denetleyici karar verir, motor hareket ettirir." },
  { tur: "bul", h: "Kodu çalıştıran parçaya dokun.", t: "2027’de bu parçanın adı Systemcore.", y: 27, p: "denetleyici", ad: { sensor: "uzaklık sensörü", denetleyici: "denetleyici", motor: "sürüş motoru" }, n: "Denetleyici robotun beynidir: döngü burada döner." }
], k: ["r01l01q04", "r01l01q03"], cep: "Robot oku, karar ver, komut ver döngüsüyle düşünür." });

DERS("r00l01", { s: ["duyu", "genel"], a: [
  { tur: "tahmin", h: "Robotu yerinde çevirirsek açıyı hangisi söyler?", o: ["Jiroskop", "Enkoder", "Işın sensörü"], d: 0, ayar: { don: 90 }, n: "Jiroskop dönüşü ölçer. Kamera da artık etiketi görmüyor." },
  { tur: "dene", h: "Robotu ileri it, enkoderi 1 turu geçir.", t: "Enkoder, tekerleğin dönüşünü sayan sensör.", c: [{ id: "ileri", ad: "İleri it", min: -0.5, max: 0.5, adim: 0.05, ilk: 0, b: "m" }], hedef: { k: "enkoder", en: 1, b: "tur", h: 2, olcek: [-1.6, 1.6] }, n: "Tekerlek döndükçe enkoder sayar. Kod yolu buradan bilir.", ip: "Enkoder dönüş sayar: tekerleğin tam tur atacağı kadar ileri it." },
  { tur: "dene", h: "Robota bir top ver.", t: "Işın sensörü, ışını kesilince haber veren sensör.", c: [{ id: "top", ad: "Top", sec: [["0", "Top yok"], ["1", "Top ver"]], ilk: "0" }], hedef: { k: "isin", v: "top var" }, iste: "Ölçerde “top var” yazsın.", n: "Top ışını kesti. Robot topun içeride olduğunu böyle anlar.", ip: "Sensörün topu fark etmesi için ışının yoluna bir şey girmeli." },
  { tur: "bul", h: "Duvardaki etiketi gören parçaya dokun.", p: "kamera", ad: { enkoder: "enkoder", jiroskop: "jiroskop", isin: "ışın sensörü", kamera: "kamera" }, n: "Kamera etikete bakıp uzaklık ve yön çıkarır." },
  { tur: "kural", h: "Her duyu tek bir soruyu cevaplar", kiyas: [["Enkoder", "Ne kadar döndü?"], ["Jiroskop", "Nereye bakıyorum?"], ["Işın sensörü", "Parça geldi mi?"], ["Kamera", "Karşımda ne var?"]] }
], k: ["r00l01q01", "r00l01q03"], cep: "Robot dünyayı sensörlerinin ölçtüğü kadar bilir." });

DERS("r02l01", { s: ["komut", "tek"], a: [
  { tur: "dene", h: "Kolu it, motoru 150 dev/dk döndür.", t: "Komut −1 ile 1 arasında bir sayı; koddan motora gider.", c: [{ id: "komut", ad: "Komut", min: -1, max: 1, adim: 0.05, ilk: 0 }], hedef: { k: "bos", en: 145, cok: 155, b: "dev/dk", h: 0, olcek: [0, 325] }, n: "0,5 komut, 12 V aküde motora 6 V yollar.", ip: "Komut büyüdükçe devir artar. Devri izleyerek sürgüyü sağa çek." },
  { tur: "tahmin", h: "İki motora da 0,5. Sağdaki frenli. Hızları?", s: ["komut", "iki"], o: ["İkisi de aynı döner", "Frenli olan yavaş döner", "Frenliye fazla gerilim gider"], d: 1, ayar: { yuk: 30, komut: 0.5 }, n: "İkisine de 6 V gitti: biri 150, öbürü 60 dev/dk döndü." },
  { tur: "dene", h: "Frenli motoru 150 dev/dk’ya çıkar.", s: ["komut", "iki"], c: [{ id: "komut", ad: "Komut", min: -1, max: 1, adim: 0.05, ilk: 0.5 }], hedef: { k: "yuklu", en: 140, cok: 160, b: "dev/dk", h: 0, olcek: [0, 325] }, n: "Aynı hız için yüklü motora 0,8 komut gerekti.", ip: "Frenli motor aynı devir için daha çok komut ister. Sürgüyü artır, devri izle." },
  { tur: "dene", h: "Komut 0,8 kalsın. Aküyü zayıflat.", t: "Frenli motoru 100-115 dev/dk’ya indir.", s: ["komut", "iki"], basla: { komut: 0.8 }, c: [{ id: "aku", ad: "Akü", min: 7, max: 13, adim: 0.5, ilk: 12, b: "V" }], hedef: { k: "yuklu", en: 100, cok: 115, b: "dev/dk", h: 0, olcek: [0, 325] }, n: "Komut aynı, akü zayıf: motor yavaşladı.", i: "Motor hızları örnek değerdir.", ip: "Motora giden volt, komut × akü gerilimi. Akü voltunu azalt, devri izle." },
  { tur: "kural", h: "Komut hız değil, görev oranıdır", t: "Görev oranı sürücünün açık kalma payıdır. Hız yüke ve aküye bağlı; ölç.", sayi: [["150", "0,5 komut, boşta (dev/dk)"], ["60", "0,5 komut, frenli (dev/dk)"]] }
], k: ["r02l01q01", "r02l01q05", "r02l01h1"], cep: "0,5 komut yarım hız sözü vermez." });

/* ===== Sürmek ===== */
DERS("r02l02", { s: ["kumanda", "tank"], a: [
  { tur: "tahmin", h: "İleri 0,5, sağa 0,5 verirsek robot ne yapar?", t: "Sol çubuk ileri geri, sağ çubuk dönüş.", o: ["Sağa kavis çizer", "Düz ileri gider", "Yerinde sağa döner"], d: 0, ayar: { ileri: 0.5, don: 0.5 }, n: "Sol taraf %100, sağ taraf %0 oldu." },
  { tur: "dene", h: "Robotu yerinde sağa döndür.", c: [{ id: "ileri", ad: "İleri", min: -1, max: 1, adim: 0.1, ilk: 0 }, { id: "don", ad: "Dönüş", min: -1, max: 1, adim: 0.1, ilk: 0 }], hedef: { k: "yol", v: "yerinde sağa" }, iste: "Robot yer değiştirmeden sağa dönsün.", n: "Sol ileri, sağ geri: robot olduğu yerde döner.", ip: "Yerinde dönmek için ileri hız sıfır, iki yan ters yöne: yalnız dönüş ver." },
  { tur: "dene", h: "Şimdi sola kavis çizdir.", c: [{ id: "ileri", ad: "İleri", min: -1, max: 1, adim: 0.1, ilk: 0 }, { id: "don", ad: "Dönüş", min: -1, max: 1, adim: 0.1, ilk: 0 }], hedef: { k: "yol", v: "sola kavis" }, iste: "Robot ilerlerken sola kıvrılsın.", n: "Sağ taraf daha hızlı dönünce robot sola kıvrılır.", ip: "Kavis için ileri ve dönüş birlikte gerekir. Sola dönüş eksi işaretli." },
  { tur: "bul", h: "Robotu döndüren çubuğa dokun.", p: "sagcubuk", ad: { solcubuk: "sol çubuk", sagcubuk: "sağ çubuk", robot: "robot" }, n: "Sağ çubuk iki tarafın hız farkını ayarlar." },
  { tur: "kural", h: "Kod iki çubuğu karıştırır", t: "1’i aşarsa iki taraf da aynı oranda küçülür.", kiyas: [["Sol taraf", "İleri + dönüş"], ["Sağ taraf", "İleri − dönüş"]] }
], k: ["r02l02q02", "r02l02q03"], cep: "Tank robot iki tarafın hız farkıyla döner." });

DERS("r08l01", { s: ["kumanda", "saha"], a: [
  { tur: "tahmin", h: "Robot sana dönük. Çubuğu ileri itersen?", o: ["Sana doğru gelir", "Senden uzağa gider", "Yana gider"], d: 0, ayar: { kip: "robot", yon: 180, ileri: 1 }, n: "“İleri” robotun burnu demekti, burnu da sana bakıyor." },
  { tur: "dene", h: "Robot sana dönükken onu uzaklaştır.", t: "Sürüş kipini seç, sonra çubuğu ileri it.", basla: { yon: 180 }, c: [{ id: "kip", ad: "Sürüş kipi", sec: [["robot", "Robot odaklı"], ["saha", "Saha odaklı"]], ilk: "robot" }, { id: "ileri", ad: "İleri", min: 0, max: 1, adim: 0.1, ilk: 0 }], hedef: { k: "uzaklik", en: 2.3, b: "m", h: 1, olcek: [1, 2.7] }, n: "Saha odaklı kipte ileri, sahada senden uzak demek.", ip: "Hangi kipte “ileri” robotun yüzüne değil sahaya göre? Onu seç ve ileri it." },
  { tur: "dene", h: "Robot odaklı kipte robotu sola gönder.", t: "Önce robotun yönünü çevir, sonra ileri it.", basla: { kip: "robot", yon: 0, ileri: 0 }, c: [{ id: "yon", ad: "Robotun yönü", min: 0, max: 360, adim: 15, ilk: 0, b: "°" }, { id: "ileri", ad: "İleri", min: 0, max: 1, adim: 0.1, ilk: 0 }], hedef: { k: "gidis", v: "sola" }, n: "Robot odaklıda “ileri” burnun baktığı yerdir: yön değişince gidiş de değişir.", ip: "Yön sürgüsüyle burnu sola çevir, sonra ileri it." },
  { tur: "tahmin", h: "Saha odaklı kip, robot sola dönük. İleri itersen?", o: ["Sahada uzağa gider", "Sola gider", "Sana gelir"], d: 0, ayar: { kip: "saha", yon: 90, ileri: 1 }, n: "Burnu nereye bakarsa baksın, ileri komutu sahada uzağa götürür." },
  { tur: "kural", h: "İleri neye göre?", t: "Saha odaklı sürüşte kod robotun yönünü jiroskoptan okur.", kiyas: [["Robot odaklı", "Robotun burnuna göre"], ["Saha odaklı", "Sürücünün durduğu yere göre"]] }
], k: ["r08l01q06", "r08l01q07"], cep: "Saha odaklı sürüşte ileri hep sürücüden uzaktır." });

DERS("r05l02", { s: ["kalkis", "yol"], a: [
  { tur: "tahmin", h: "Yük yukarıda. Gaza birden basarsan?", o: ["Önü havaya kalkar", "Düz ve hızlı kalkar", "Yerinden oynamaz"], d: 0, ayar: { rampa: 0, sur: 1 }, n: "Ağırlık geride kalmak istedi, robot şahlandı." },
  { tur: "dene", h: "Bitişe 1,0-1,2 saniyede var.", t: "Rampa, komutun tam güce çıkma süresi. Şahlanmaya da bak.", c: [{ id: "rampa", ad: "Rampa", min: 0, max: 2, adim: 0.1, ilk: 0, b: "sn" }, { id: "sur", dugme: "Sür" }], hedef: { k: "sure", en: 1, cok: 1.2, b: "sn", h: 2, olcek: [0.8, 1.8] }, n: "Rampa şahlanmayı yumuşattı, süre çok az uzadı.", ip: "Rampa uzadıkça şahlanma azalır, süre artar. Kısa rampalardan başlayıp dene." },
  { tur: "tahmin", h: "Yükü aşağı indirdik. Yine birden basarsan?", o: ["Teker patinaj yapar", "Yine şahlanır", "Hiç kayma olmaz"], d: 0, ayar: { yuk: "alcak", sur: 1 }, n: "Alçak ağırlık devirmiyor, ama tekerlek hâlâ boşa dönüyor." },
  { tur: "bul", h: "Robotu geriye yatıran ağırlığa dokun.", p: "yuk", ad: { yuk: "yukarıdaki yük" }, n: "Ağırlık ne kadar yukarıdaysa robot o kadar kolay yatar." },
  { tur: "kural", h: "Komutu rampayla artır", t: "Kodda komutun saniyede ne kadar değişeceğini sınırlarsın.", kiyas: [["Birden", "Şahlanma ve patinaj"], ["Rampayla", "Sakin kalkış"]], i: "Tutunma ve ağırlık yüksekliği örnek değerdir." }
], k: ["r05l02q02", "r05l02q03"], cep: "Komutu yavaş artır, robot yere bassın.", sim: "cizgi" });

/* ===== Geri besleme ===== */
DERS("r03l01", { s: ["robotkol", "hata"], a: [
  { tur: "dene", h: "Kolu sarı işarete getir, hata 0 olsun.", t: "Hata, hedef ile ölçüm arasındaki fark. Tutucuda 2023’ün küpü var.", c: [{ id: "aci", ad: "Kol açısı", min: -25, max: 100, adim: 1, ilk: 15, b: "°" }], hedef: { k: "hata", en: 0, cok: 0, b: "°", h: 0, olcek: [-60, 60] }, n: "Ölçüm hedefe eşit: robot “vardım” diyebilir.", ip: "Hata = hedef − ölçüm. Kolu hata sıfır olana kadar sarı işarete götür." },
  { tur: "tahmin", h: "Hedef 60°, kol 80°’ye çıktı. Hata kaç?", t: "Hata = hedef − ölçüm.", o: ["+20°", "−20°", "80°"], d: 1, ayar: { hedef: 60, aci: 80 }, n: "Eksi işareti yönü söyler: kol fazla çıkmış, inmeli." },
  { tur: "dene", h: "Kol 30°’de kalsın. Hatayı +25° yap.", basla: { aci: 30 }, c: [{ id: "hedef", ad: "Hedef", min: -20, max: 95, adim: 5, ilk: 30, b: "°" }], hedef: { k: "hata", en: 24, cok: 26, b: "°", h: 0, olcek: [-60, 60] }, n: "Hedef 55°, ölçüm 30°: kolun 25° yukarı yolu var.", ip: "Hata = hedef − ölçüm. Kol 30°’de; +25° için hedef ne olmalı?" },
  { tur: "kural", h: "Geri besleme hatayla başlar", t: "Büyüklük ne kadar yol kaldığını, işaret hangi yöne gideceğini söyler.", sayi: [["60 − 80 = −20", "Geçmiş, geri dön"], ["55 − 30 = +25", "Daha var, ilerle"]] }
], k: ["r03l01q01", "r03l01q04"], cep: "Hata = hedef eksi ölçüm." });

DERS("r06l02", { s: ["robotkol", "p"], a: [
  { tur: "tahmin", h: "Motor komutu = kP × hata. kP 1 ile kol nerede durur?", t: "Hedef 60°. kP, hatanın kaçla çarpılacağı.", o: ["Tam hedefte", "Hedefin altında", "Hedefin üstünde"], d: 1, ayar: { kp: 1, basla: 1 }, n: "Kol 14° altta kaldı: %14 komut ancak ağırlığı tutuyor." },
  { tur: "dene", h: "Kalan hatayı 5°’nin altına indir.", c: [{ id: "kp", ad: "kP", min: 0, max: 6, adim: 0.5, ilk: 1 }, { id: "basla", dugme: "Başlat" }], hedef: { k: "kalan", cok: 5, b: "°", h: 1, olcek: [0, 40] }, n: "kP büyüdükçe aynı hataya daha güçlü itiş gelir.", ip: "kP büyüdükçe itiş güçlenir, kalan hata küçülür. Artırıp yeniden başlat.", i: "Kol ve motor değerleri örnektir." },
  { tur: "tahmin", h: "kP’yi 6 yaparsak hata tam sıfır olur mu?", o: ["Evet, sıfır olur", "Hayır, biraz hata kalır", "Kol hedefin üstünde durur"], d: 1, ayar: { kp: 6, basla: 1 }, n: "Kol sallanarak oturdu. Ağırlığı tutmak için yine hata gerekiyor." },
  { tur: "dene", h: "Hedefi değiştir, kalan hatayı karşılaştır.", t: "kP 3 sabit. Kol durduğunda yaklaşık 7° hata ve %20 motor komutu gör.", basla: { karsilastir: 1, kp: 3 }, c: [{ id: "hedef", ad: "Hedef açısı", sec: [[60, "60°"], [0, "0°"]], ilk: 60 }, { id: "basla", dugme: "Başlat" }], hedef: { k: "kalan", en: 6.4, cok: 7, b: "°", h: 1, olcek: [0, 10], sure: 0.9, ve: { k: "komut", en: 19, cok: 21 } }, iste: "Her hedefte Başlat’a bas, kol durunca iki sayıya bak.", n: "Yataya yakınken ağırlığı tutmak daha çok komut ister. P bu komutu ancak daha büyük hatayla verir.", ip: "60° ile 0°’yi dene. Yataya yakın kolu tutmak için daha çok motor komutu gerekir." },
  { tur: "kural", h: "P yay gibi çeker", t: "Hata büyükse sert, küçükse hafif iter. Sıfır hatada hiç itmez.", sayi: [["kP × hata", "P komutu"], ["1 × 14 = %14", "kolun durduğu yer"]] }
], k: ["r06l02q01", "r06l02q05", "r06l02h1"], cep: "P hatayla orantılı iter, yük varsa biraz hata bırakır.", sim: "pid" });

DERS("r06l05", { s: ["robotkol", "d"], a: [
  { tur: "tahmin", h: "Kol yalnız P ile hedefe koşuyor. Ne olur?", t: "kP 2, hedef 60°.", o: ["Hedefi geçip döner", "Yumuşakça durur", "Hedefe varamaz"], d: 0, ayar: { kd: 0, basla: 1 }, n: "Hedefe tam hızla geldi, 38° kadar aştı." },
  { tur: "dene", h: "Aşmayı 6°’nin altına indir.", t: "kD, kol hızlandıkça komutu kısan kazanç.", c: [{ id: "kd", ad: "kD", min: 0, max: 0.6, adim: 0.05, ilk: 0 }, { id: "basla", dugme: "Başlat" }], hedef: { k: "asma", cok: 6, b: "°", h: 1, olcek: [0, 40] }, n: "D, hedefe varmadan frene bastı.", ip: "Aşma varsa fren az: kD’yi azar azar artır, her seferinde başlat.", i: "Bu modelde ağırlık önceden karşılanıyor; değerler örnektir." },
  { tur: "tahmin", h: "kP 2 kalsın, kD’yi 0,6 yap. Kol nasıl varır?", t: "Az önce kD 0,3’ü gördün.", basla: { kd: 0.3, kp: 2 }, o: ["Daha çabuk varır", "Daha yavaş varır", "Daha çok aşar"], d: 1, ayar: { kd: 0.6, basla: 1 }, n: "Aşma yok ama kol sürünüyor: fazla D, yavaşlatır.", i: "Bu modelde kol hedefin yakınına kD 0,3’te yarım, 0,6’da yaklaşık bir saniyede gelir." },
  { tur: "dene", h: "Freni sabit tut, itişi ayarla.", t: "kD 0,3 sabit. Hedef 60°. Hedefi en çok 6° aşan kP’yi bul.", basla: { karsilastir: 1, kd: 0.3 }, c: [{ id: "kp", ad: "kP", sec: [[6, "6"], [4, "4"], [2, "2"]], ilk: 6 }, { id: "basla", dugme: "Başlat" }], hedef: { k: "asma", en: 0, cok: 6, b: "°", h: 1, olcek: [0, 20] }, n: "D, hız arttıkça daha çok frenler. Sert P itişinde aynı kD, aşmayı 6° içinde tutamadı.", ip: "Her kP ayarında Başlat’a bas. Aynı frene rağmen aşma büyükse itişi azalt." },
  { tur: "kural", h: "P iter, D frenler", t: "Hedef sabitken kol durursa D sıfırdır.", kiyas: [["P", "Ne kadar uzaktayım?"], ["D", "Ne kadar hızlıyım?"]] }
], k: ["r06l05q01", "r06l05q02", "r06l05q03"], cep: "D hıza bakar ve salınımı söndürür.", sim: "pid" });

DERS("r06l06", { s: ["robotkol", "ileri"], a: [
  { tur: "dene", h: "Yalnız P ile başlat, kolun durmasını izle.", t: "Hedef 30°, kP 0,6.", c: [{ id: "basla", dugme: "Başlat" }], hedef: { k: "kalan", en: 28, cok: 38, b: "°", h: 1, olcek: [0, 60] }, n: "Kol hedefin yaklaşık 33° altında kaldı.", ip: "“Başlat”a bas ve kol durana kadar bekle." },
  { tur: "tahmin", h: "Ağırlığı tutacak %20’yi baştan eklersek?", t: "Buna ileri besleme denir. kG, kol yataydaki paydır.", o: ["Hata yine aynı kalır", "Hata neredeyse sıfırlanır", "Hata iki katına çıkar"], d: 1, ayar: { kg: 20, basla: 1 }, n: "5-6 saniye izle: ağırlığı artık bu pay taşıyor, P payı sıfıra iniyor." },
  { tur: "dene", h: "Hedef 60°. Kalan hatayı 3°’nin altına indir.", basla: { hedef: 60 }, c: [{ id: "kg", ad: "kG", min: 0, max: 40, adim: 1, ilk: 0, b: "%" }, { id: "basla", dugme: "Başlat" }], hedef: { k: "kalan", cok: 3, b: "°", h: 1, olcek: [0, 60] }, n: "Aynı kG tuttu: pay açıya göre hesaplanır, kol dik dururken sıfırdır.", ip: "Kalan hata yerçekiminden. kG payını artırıp kolun oturmasını bekle." },
  { tur: "tahmin", h: "kG’yi 30 yaparsak kol nerede durur?", t: "Hedef 30°.", o: ["Hedefin üstünde", "Hedefin altında", "Tam hedefte"], d: 0, ayar: { kg: 30, basla: 1 }, n: "Fazla pay da hata yapar: kol yukarıda dengelendi." },
  { tur: "kural", h: "Bildiğin yükü baştan ver", t: "Kalan küçük farkı P düzeltir.", kiyas: [["İleri besleme", "Hatayı beklemeden"], ["Geri besleme", "Hatayı görünce"]], i: "kG kola göre değişir; %20 bu modelin örnek değeridir." }
], k: ["r06l06q01", "r06l06q02"], cep: "Bildiğin kuvveti baştan ver, gerisini geri besleme düzeltsin.", sim: "pid" });

/* ===== Güvenilir ölçüm ===== */
DERS("r04l01", { s: ["sifirla", "kule"], a: [
  { tur: "tahmin", h: "Asansör 45 cm’de açıldı. “2. kata git” dersen?", t: "Enkoder açıldığı yeri 0 sayar. 2. kat 60 cm.", o: ["105 cm’ye çıkar", "Tam 2. kata gider", "15 cm’de kalır"], d: 0, ayar: { konum: 45, ac: 1, kat: 2 }, n: "Kod 60 cm çıktığını sanıyor, cetvelde 105 cm görünüyor." },
  { tur: "bul", h: "Gerçek sıfırı bildiren parçaya dokun.", p: "anahtar", ad: { anahtar: "sınır anahtarı", enkoder: "enkoder", motor: "motor", tasiyici: "taşıyıcı" }, n: "Sınır anahtarı en altta basılır. Yeri hiç değişmez." },
  { tur: "dene", h: "Asansörü gerçekten 2. kata çıkar.", t: "Önce sıfırla, dibe inmesini bekle.", c: [{ id: "sifirla", dugme: "Alta in ve sıfırla", v: 1 }, { id: "kat", dugme: "2. kata git", v: 2 }], hedef: { k: "gercek", en: 58, cok: 62, b: "cm", h: 0, sure: 1, olcek: [0, 140] }, n: "Anahtar basılınca sayaç sıfırlandı. Artık 60 cm gerçekten 60 cm.", ip: "Sayaç nereden saydığını bilmiyor. Önce sıfır noktasını buldur, sonra kata git." },
  { tur: "sirala", h: "Maç başında asansörün sırası ne?", o: ["Robot açılır", "Asansör anahtara iner", "Enkoder sıfırlanır", "Kata gider"], n: "Referans alınmadan kat komutu verilmez." },
  { tur: "kural", h: "Sayaç yeri değil, hareketi sayar", t: "Mutlak enkoder yerini açılışta da bilir; bu modeldeki bilmiyor.", kiyas: [["Enkoder", "Açıldığı yerden beri"], ["Sınır anahtarı", "Gerçek başlangıç noktası"]] }
], k: ["r04l01q02", "r04l01q05", "r04l01a1"], cep: "Açılışta önce referansı bul, sonra hedefe git." });

DERS("r04l03", { s: ["taret", "atis"], a: [
  { tur: "dene", h: "Titremeyi 2°’ye indir.", t: "Taret, son ölçümlerin ortalamasına döner.", c: [{ id: "ornek", ad: "Ortalanan ölçüm", min: 1, max: 40, adim: 1, ilk: 1 }, { id: "calis", dugme: "Çalıştır" }], hedef: { k: "titreme", cok: 2, b: "°", h: 1, olcek: [0, 6] }, n: "Ölçüm arttıkça rastgele oynamalar birbirini götürür.", ip: "Daha çok ölçümün ortalaması daha az titrer. Sayıyı artırıp çalıştır." },
  { tur: "tahmin", h: "Hedef kayıyor, 40 ölçüm ortalıyoruz. Ne olur?", o: ["Daha iyi isabet eder", "Daha çok titrer", "Titremez ama geride kalır"], d: 2, ayar: { ornek: 40, hareket: 1, calis: 1 }, n: "Ortalamada eski ölçümler var: 390 ms gecikti, ıska 6,8° oldu." },
  { tur: "dene", h: "Kayan hedefte ıskayı 3,3°’ye indir.", basla: { hareket: 1 }, c: [{ id: "ornek", ad: "Ortalanan ölçüm", min: 1, max: 40, adim: 1, ilk: 1 }, { id: "calis", dugme: "Çalıştır" }], hedef: { k: "iska", cok: 3.3, b: "°", h: 1, olcek: [0, 7] }, n: "Ne hiç süzmek ne çok süzmek: en iyisi arada.", ip: "Az süzme titretir, çok süzme geciktirir. Sayıyı birer birer artırıp dene.", i: "Gürültü ve hedef hızı örnek değerdir." },
  { tur: "bul", h: "Kameranın izlediği hedefe dokun.", p: "hedef", ad: { hedef: "hedef etiketi", taret: "taret" }, n: "Hedef kımıldarken eski ölçüm artık yanlış yeri gösterir." },
  { tur: "kural", h: "Süzmenin bedeli gecikmedir", t: "Ortalama sabit bir kaymayı düzeltmez.", kiyas: [["Az ölçüm", "Çabuk ama titrek"], ["Çok ölçüm", "Sakin ama geç"]] }
], k: ["r04l03q02", "r04l03q03"], cep: "Gürültüyü süz, ama gecikmeyi de say." });

DERS("r03l02", { s: ["kompresor", "tezgah"], a: [
  { tur: "tahmin", h: "Motor 115 psi’da kapanıyor, altında açılıyor. Sonra?", t: "psi basınç birimi. Hava tanktan yavaş yavaş kaçıyor.", o: ["Bir kez açılıp öyle kalır", "Bir daha açılmaz", "Durmadan açılıp kapanır"], d: 2, ayar: { bant: 0, calis: 1 }, n: "Tek eşikte motor dakikada 300 kez açılıp kapanıyor." },
  { tur: "dene", h: "Açılmayı dakikada 5-15’e indir.", t: "Açma eşiğini kapama eşiğinin altına çek.", c: [{ id: "bant", ad: "Eşik arası", min: 0, max: 30, adim: 1, ilk: 0, b: "psi" }, { id: "calis", dugme: "Çalıştır", v: 1 }], hedef: { k: "sik", en: 5, cok: 15, b: "kez", h: 0, olcek: [0, 60] }, n: "Motor rahatladı. Karşılığında basınç biraz daha düşüyor.", i: "Basınç ve dolum hızı örnek değerdir.", ip: "Eşikler yakınsa motor sık açılır. Aralığı büyüt, çalıştırıp say." },
  { tur: "tahmin", h: "Eşik arasını 30 psi yaparsak?", o: ["Az açılır, basınç çok düşer", "Az açılır, basınç aynı kalır", "Daha sık açılır"], d: 0, ayar: { bant: 30, calis: 1 }, n: "Dakikada 5 kez açılıyor ama basınç 85 psi’ya iniyor." },
  { tur: "bul", h: "Motora “aç, kapa” diyen parçaya dokun.", p: "salter", ad: { salter: "basınç anahtarı", kompresor: "kompresör", tank: "hava tankı", gosterge: "basınç göstergesi" }, n: "Basınç anahtarı iki eşiği bilen bekçidir." },
  { tur: "kural", h: "İki ayrı eşik kullan", t: "Arada kalan ölçümde eski karar sürer. Buna histerezis denir.", sayi: [["300", "tek eşik, dakikada açılma"], ["14", "10 psi arayla"]] }
], k: ["r03l02q01", "r03l02q03"], cep: "Açma ve kapama eşiğini ayır, titreme biter." });

DERS("r05l03", { s: ["robotkol", "sinir"], a: [
  { tur: "tahmin", h: "Kod 95°’de motoru durduruyor. Kol durur mu?", t: "Metal durdurucu 100°’de. Sınır koddaki bir sayı.", o: ["Yine durdurucuya çarpar", "95°’de tam durur", "Hiç kalkmaz"], d: 0, ayar: { sinir: 95, hiz: 120, kaldir: 1 }, n: "Kol hemen duramaz; 90°/sn hızla çarptı." },
  { tur: "bul", h: "Kolu zorla tutan metal parçaya dokun.", p: "durdurucu", ad: { kol: "kol", durdurucu: "mekanik durdurucu", sinir: "yazılım sınırı" }, n: "Mekanik durdurucu son çaredir; her gün ona çarpılmaz." },
  { tur: "dene", h: "Kolu durdurucuya 5-12° kala durdur.", c: [{ id: "sinir", ad: "Yazılım sınırı", min: 30, max: 110, adim: 1, ilk: 95, b: "°" }, { id: "kaldir", dugme: "Kaldır" }], hedef: { k: "bosluk", en: 5, cok: 12, b: "°", h: 0, olcek: [0, 40] }, n: "Sınır erken gelince kolun yavaşlayacak yeri kaldı.", ip: "Sınır geç gelirse kol duramadan vurur. Sınır açısını azalt ve yeniden kaldır.", i: "Kolun hızı ve yavaşlaması örnek değerdir." },
  { tur: "tahmin", h: "Sınır 80° kalsın, kol daha hızlı kalksın. Ne olur?", t: "Hız 120 yerine 200°/sn.", o: ["Yine rahat durur", "Daha erken durur", "Artık çarpar"], d: 2, ayar: { sinir: 80, hiz: 200, kaldir: 1 }, n: "Hızlı kol daha uzun yolda durur. Sınır hıza göre seçilir." },
  { tur: "kural", h: "Yazılım sınırı önce, metal sonra", t: "Yazılım sınırı enkodere güvenir; sayaç sıfırı yanlışsa sınır da yanlıştır.", kiyas: [["Yazılım sınırı", "Motoru erken keser"], ["Mekanik durdurucu", "Kod yanılırsa tutar"]] }
], k: ["r05l03q02", "r05l03q01"], cep: "Sınırı durma payını hesaba katarak koy." });

/* ===== Karar vermek ===== */
DERS("r02l03", { s: ["toplu", "durum"], a: [
  { tur: "tahmin", h: "Robot boşta, içinde top yok. “At” dersen?", t: "Dört durumu var: boşta, topluyor, hazır, hızlanıyor.", o: ["Hiçbir motor dönmez", "Volan döner, top çıkmaz", "Toplayıcı çalışır"], d: 0, ayar: { olay: "at" }, n: "“At” yalnız top hazırken geçerli. Robot komutu reddetti." },
  { tur: "dene", h: "Bir top at.", t: "Önce topu al, durum HAZIR olunca at.", c: [{ id: "olay", dugme: "Topu al", v: "al" }, { id: "olay", dugme: "At", v: "at" }, { id: "olay", dugme: "İptal", v: "iptal" }], hedef: { k: "atilan", en: 1, b: "", h: 0, olcek: [0, 3] }, n: "Boşta, topluyor, hazır, hızlanıyor: top bu yoldan çıktı.", ip: "Önce “Topu al”; durum HAZIR olunca “At”." },
  { tur: "bul", h: "Robotu HAZIR durumuna geçiren parçaya dokun.", p: "isin", ad: { toplayici: "toplayıcı", isin: "ışın sensörü", volan: "volan", top: "top" }, n: "Işın kesilince kod topun geldiğini anlar ve durum değiştirir." },
  { tur: "sirala", h: "Durumları sırala.", o: ["Boşta", "Topluyor", "Hazır", "Hızlanıyor"], n: "Atış bitince robot yeniden boşta olur." },
  { tur: "kural", h: "Durum makinesi", t: "Robot her an tek bir durumdadır; bir olay onu öbürüne geçirir.", kiyas: [["Durum", "Şu an ne yapıyorum?"], ["Geçiş", "Ne olunca değişirim?"]] }
], k: ["r02l03q02", "r02l03q05"], cep: "Robot durumunu bilirse yanlış anda yanlış iş yapmaz." });

DERS("r07l05", { s: ["komutlar", "alan"], a: [
  { tur: "dene", h: "Topları sırayla toplat.", t: "Komut, robota verilen tek bir iş: sür, topla, at.", c: [{ id: "basla", dugme: "Başlat", v: 1 }], hedef: { k: "sure", en: 6, cok: 9, b: "sn", h: 1, olcek: [0, 9] }, n: "Sür, dur, topla, yine sür: 4 top 7,3 saniye sürdü.", ip: "“Başlat”a bas ve robotun bitirmesini bekle." },
  { tur: "dene", h: "Aynı işi 3 saniyenin altında bitir.", c: [{ id: "duzen", ad: "Düzen", sec: [["sirali", "Sırayla"], ["paralel", "Aynı anda"]], ilk: "sirali" }, { id: "basla", dugme: "Başlat", v: 1 }], hedef: { k: "sure", cok: 3, b: "sn", h: 1, olcek: [0, 9] }, n: "Sürerken topladı: 2,4 saniye. İki iş ayrı parçaları kullanıyor.", ip: "Sürmek ve toplamak ayrı parçalar kullanır: aynı anda yapılabilir." },
  { tur: "tahmin", h: "“Topla” çalışırken “çıkar” komutu gelirse?", t: "İkisi de toplayıcıyı istiyor.", o: ["İkisi birden çalışır", "“Çıkar” sırasını bekler", "“Topla” durur, “çıkar” çalışır"], d: 2, ayar: { duzen: "cakisma", basla: 1 }, n: "Yeni komut toplayıcıyı aldı, robot yalnız 1 top toplayabildi.", i: "WPILib’de varsayılan davranış budur; komutu başka türlü ayarlayabilirsin." },
  { tur: "bul", h: "İki komutun da istediği parçaya dokun.", p: "toplayici", ad: { sasi: "şasi", toplayici: "toplayıcı" }, n: "Böyle bir parçaya kodda alt sistem denir." },
  { tur: "kural", h: "Bir alt sistem, bir komut", t: "Farklı alt sistemlerin komutları birlikte çalışabilir.", kiyas: [["Sırayla", "Biri bitince öbürü"], ["Aynı anda", "Ayrı alt sistemler"]] }
], k: ["r07l05q01", "r07l05q02", "r07l05a1"], cep: "Aynı parçayı iki komut birden kullanamaz.", sim: "otonom" });

DERS("r07l03", { s: ["toplu", "bekle"], a: [
  { tur: "tahmin", h: "Kod “halka gelene kadar bekle” diyor, sensör bozuk.", t: "Robot köpük halka bekliyor (2024). Süre sınırı yok. Sence ne olur?", o: ["Sonsuza kadar bekler", "Biraz sonra vazgeçer", "Halkayı gelmiş sayar"], d: 0, ayar: { zaman: 0, isin: "bozuk", basla: 1 }, n: "Sensör hiç haber vermeyecek, kod da hiç ilerlemeyecek." },
  { tur: "dene", h: "Bozuk sensörde robotu beklemekten kurtar.", t: "Zaman aşımı, beklemenin en uzun süresi.", basla: { isin: "bozuk" }, c: [{ id: "zaman", ad: "Zaman aşımı", min: 0, max: 8, adim: 0.5, ilk: 0, b: "sn" }, { id: "basla", dugme: "Başlat", v: 1 }], hedef: { k: "sonuc", v: "vazgeçti" }, iste: "Robot sonsuza kadar beklemesin.", n: "Süre dolunca kod vazgeçip yoluna devam etti.", ip: "Sensör hiç haber vermezse kodu süre kurtarır. Bir zaman aşımı ver, başlat." },
  { tur: "dene", h: "Sensör sağlam. Halkayı kaçırmayacak süreyi bul.", basla: { isin: "saglam" }, c: [{ id: "zaman", ad: "Zaman aşımı", min: 0.5, max: 8, adim: 0.5, ilk: 1, b: "sn" }, { id: "basla", dugme: "Başlat", v: 1 }], hedef: { k: "sonuc", v: "halka alındı" }, iste: "Süre bitmeden halka alınsın.", n: "Halka 1,6 saniyede geliyor. Sınır normal süreden uzun olmalı.", ip: "Süre, halkanın normal gelişinden uzun olmalı. Artır ve yeniden başlat." },
  { tur: "bul", h: "Kodun beklediği haberi veren parçaya dokun.", p: "isin", ad: { toplayici: "toplayıcı", isin: "ışın sensörü", volan: "volan", top: "köpük halka" }, n: "Kablosu koparsa bu parça susar; kod buna hazır olmalı." },
  { tur: "kural", h: "Her beklemenin bir çıkışı olsun", t: "Süre dolunca ne yapılacağını da yaz: dur, atla ya da haber ver." }
], k: ["r07l03q01", "r07l03q03"], cep: "Sensör beklerken bir süre sınırı koy." });

/* ===== Neredeyim? ===== */
DERS("r08l02", { s: ["tekerlek", "yol"], a: [
  { tur: "dene", h: "Tekerleği yuvarla, 94-98 cm git.", t: "Çapı 10,16 cm. Enkoder turları sayıyor.", c: [{ id: "tur", ad: "Tur", min: 0, max: 4, adim: 0.1, ilk: 0, b: "tur" }], hedef: { k: "metre", en: 94, cok: 98, b: "cm", h: 1, olcek: [0, 130] }, n: "1 turda bir çevre gider: yaklaşık 32 cm. 3 tur 96 cm eder.", ip: "1 turda bir çevre yol gider: π × çap. İstenen yol kaç tur eder?" },
  { tur: "tahmin", h: "Tekerlek aşınıp 9,5 cm’ye indi. Kodun hesabı?", t: "Kod çapı hâlâ 10,16 sanıyor.", o: ["Gerçekle aynı", "Gerçekten fazla", "Gerçekten az"], d: 1, ayar: { cap: 9.5, tur: 4 }, n: "Kod 127,7 cm diyor, şerit metre 119,4 cm." },
  { tur: "dene", h: "Farkı yarım santimin altına indir.", t: "Gerçek çapı kodun bildiği sayıya getir.", basla: { tur: 4 }, c: [{ id: "cap", ad: "Tekerlek çapı", min: 9, max: 11, adim: 0.01, ilk: 9.5, b: "cm" }], hedef: { k: "fark", cok: 0.5, b: "cm", h: 1, olcek: [0, 15] }, n: "Çap doğruysa hesap da doğru. Uygulamada koddaki sayıyı güncellersin.", ip: "Kod çapı 10,16 cm sanıyor. Gerçek çapı bu sayıya yaklaştır." },
  { tur: "kural", h: "Yol = tur × çevre", t: "Motor enkoderi kullanıyorsan önce dişli oranına bölersin.", sayi: [["3,14 × çap", "tekerleğin çevresi"], ["≈ 3,2 m", "10 turda gidilen yol"]] }
], k: ["r08l02q02", "r08l02q03"], cep: "Mesafe hesabı tekerlek çapı kadar doğrudur." });

DERS("r08l03", { s: ["odometri", "tur"], a: [
  { tur: "dene", h: "Bir tur sür, şaşmayı gör.", t: "Sarı çerçeve robotun kendini sandığı yer.", c: [{ id: "sur", dugme: "Sür" }], hedef: { k: "sasma", en: 10, cok: 14, b: "cm", h: 0, olcek: [0, 75] }, n: "Kaygan şeritte boşa dönen tekerleği de yol saydı.", ip: "“Sür”e bas ve turun bitmesini bekle." },
  { tur: "tahmin", h: "1 turda 12 cm şaştı. 3 turda ne olur?", o: ["Yine 12 cm kadar", "36 cm kadar", "Kendiliğinden sıfırlanır"], d: 1, ayar: { kayma: 20, tur: 3, sur: 1 }, n: "Her turda aynı hata üstüne eklendi." },
  { tur: "dene", h: "3 turda şaşmayı 8 cm’nin altında tut.", t: "AprilTag, yeri sahada bilinen işaret.", basla: { tur: 3 }, c: [{ id: "etiket", ad: "Düzeltme", sec: [["0", "Etiketsiz"], ["1", "AprilTag açık"]], ilk: "0" }, { id: "sur", dugme: "Sür" }], hedef: { k: "sasma", cok: 8, b: "cm", h: 0, olcek: [0, 75] }, n: "Etiketi her görüşte hata silindi; yalnız son kayma kaldı.", i: "Kayma oranı örnek değerdir.", ip: "Teker kayınca hesap şaşar. Sahadaki bilinen işaretten düzeltme aç, sonra sür." },
  { tur: "bul", h: "Robotun kendini sandığı yere dokun.", p: "tahmin", ad: { robot: "robot", tahmin: "tahmin çerçevesi", etiket: "AprilTag" }, n: "Kod sahayı görmez; bu çerçeve yalnız bir hesaptır." },
  { tur: "kural", h: "Odometri hata biriktirir", t: "Odometri, tekerlek ve jiroskopla konumu hesaplamaktır.", kiyas: [["Odometri", "Hep çalışır, yavaşça kayar"], ["Kamera", "Arada bir düzeltir"]] }
], k: ["r08l03q05", "r08l03q06", "r08l03h1"], cep: "Odometri kayar; dışarıdan ölçümle düzelt." });

DERS("r08l05", { s: ["etiketgor", "duvar"], a: [
  { tur: "tahmin", h: "Etiket 2 m’den 74 piksel. 1 m’den kaç görünür?", t: "Piksel, görüntüdeki en küçük nokta.", o: ["Yine 74", "Yaklaşık 150", "Yaklaşık 37"], d: 1, ayar: { uzak: 1 }, n: "Uzaklık yarıya inince etiketin boyu iki katına çıktı." },
  { tur: "dene", h: "Etiket 95-105 piksel görünsün.", c: [{ id: "uzak", ad: "Uzaklık", min: 0.6, max: 2.7, adim: 0.1, ilk: 2, b: "m" }], hedef: { k: "piksel", en: 95, cok: 105, b: "piksel", h: 0, olcek: [50, 250] }, n: "Kamera boydan yaklaşık 1,5 m hesapladı.", i: "Etiket ve kamera ölçüleri örnek değerdir.", ip: "Uzaktaki etiket küçük görünür. Pikseli izleyerek uzaklığı ayarla." },
  { tur: "dene", h: "Robotu etiketi görmeyene kadar çevir.", c: [{ id: "aci", ad: "Dönüş", min: -50, max: 50, adim: 5, ilk: 0, b: "°" }], hedef: { k: "gorus", v: "görmüyor" }, iste: "Kamera etiketi artık görmesin.", n: "Kamera dar bir açıyı görür. Etiket çıkınca ölçüm de biter.", ip: "Kameranın görüş açısı dar. Etiket kadrajdan çıkana kadar çevir." },
  { tur: "bul", h: "Etikete bakan parçaya dokun.", p: "kamera", ad: { etiket: "AprilTag", kamera: "kamera", robot: "robot" }, n: "Kameranın robottaki yeri de kodda doğru yazılmalı." },
  { tur: "kural", h: "Kare üç şey söyler", t: "Her etiketin sahadaki yeri bellidir; robot kendi yerini buradan bulur.", kiyas: [["Deseni", "Hangi etiket"], ["Boyu", "Ne kadar uzak"], ["Görüntüdeki yeri", "Hangi yönde"]] }
], k: ["r08l05q01", "r08l05q02"], cep: "Bilinen etiketi gören robot yerini düzeltir." });

/* ===== Otonom ===== */
DERS("r09l01", { s: ["rota", "yol"], a: [
  { tur: "tahmin", h: "Çizgi engelin 30 cm yanından geçiyor. Robot?", t: "Çizgi robotun ortasını gösterir. Robot 88 cm eninde.", o: ["Engele çarpar", "Rahatça geçer", "Engele varmadan durur"], d: 0, ayar: { pay: 0.3, sur: 1 }, n: "Merkez geçti ama gövdenin yarısı 44 cm: köşe engele değdi." },
  { tur: "dene", h: "Robotu engelden geçir.", t: "Pay, engel ile çizgi arasındaki uzaklık.", c: [{ id: "pay", ad: "Pay", min: 0.1, max: 1, adim: 0.05, ilk: 0.3, b: "m" }, { id: "sur", dugme: "Sür" }], hedef: { k: "sonuc", v: "geçti" }, iste: "Robot engele çarpmadan yolu bitirsin.", n: "Pay yarı enden büyük olunca geçti. Sarı alan süpürülen yer.", ip: "Pay, robotun yarı eninden büyük olmalı. Payı artırıp sür." },
  { tur: "tahmin", h: "Toplayıcı açık. 60 cm pay yeter mi?", o: ["Yeter", "Yeter, toplayıcı kendi kapanır", "Yetmez, çarpar"], d: 2, ayar: { alma: "acik", pay: 0.6, sur: 1 }, n: "Açılan toplayıcı robotu büyüttü." },
  { tur: "dene", h: "Toplayıcı açıkken de geçir.", basla: { alma: "acik" }, c: [{ id: "pay", ad: "Pay", min: 0.1, max: 1, adim: 0.05, ilk: 0.6, b: "m" }, { id: "sur", dugme: "Sür" }], hedef: { k: "sonuc", v: "geçti" }, iste: "Açık toplayıcı da engele değmesin.", n: "Yol, robotun o anki en geniş hâline göre çizilir.", ip: "Toplayıcı açıkken robot daha geniş: daha çok pay gerekir." },
  { tur: "kural", h: "Merkezi değil gövdeyi düşün", t: "Tamponu, açılan mekanizmayı ve küçük bir güven payını ekle.", sayi: [["44 cm", "bu robotun yarı eni"]] }
], k: ["r09l01q02", "r09l01q05", "r09l01a1"], cep: "Yol çizerken robotun enini ve açık parçalarını say.", sim: "otonom" });

DERS("r09l02", { s: ["rutin", "alan"], a: [
  { tur: "dene", h: "Provasız en yüksek ortalamayı bul.", t: "Rutin, otonomda yapılacak işlerin hazır sırası. Ortalama en az 12 olsun.", c: [{ id: "rutin", ad: "Rutin", sec: [["kisa", "1 boru"], ["orta", "3 boru"], ["uzun", "5 boru"]], ilk: "kisa" }, { id: "oyna", dugme: "10 maç oyna", v: 1 }], hedef: { k: "ortalama", en: 12, b: "", h: 1, olcek: [0, 25] }, n: "3 borulu rutin 13 ortalama verdi: uzun olandan iyi.", ip: "Uzun rutin her zaman iyi değil. Rutinleri onar maç oynatıp ortalamaları kıyasla." },
  { tur: "tahmin", h: "Hiç prova etmeden 5 boruluk rutini seçtik. Sonuç?", o: ["Her maç 25 puan", "Her maç 5 puan", "Çoğu maç 0 puan"], d: 2, ayar: { rutin: "uzun", prova: 0, oyna: 1 }, n: "10 maçın 6’sı sıfır. Ortalama yalnız 10 puan.", i: "Boru başına 5 puan ve başarı oranları örnektir, gerçek oyun kuralı değil." },
  { tur: "dene", h: "Prova ekle, ortalamayı 14’e çıkar.", c: [{ id: "rutin", ad: "Rutin", sec: [["kisa", "1 boru"], ["orta", "3 boru"], ["uzun", "5 boru"]], ilk: "orta" }, { id: "prova", ad: "Prova sayısı", min: 0, max: 20, adim: 1, ilk: 0 }, { id: "oyna", dugme: "10 maç oyna", v: 1 }], hedef: { k: "ortalama", en: 14, b: "", h: 1, olcek: [0, 25] }, n: "Prova başarı oranını yükseltti. En kötü maça da bak.", ip: "Prova başarıyı artırır. Rutini değiştirmeden prova sayısını artır, yeniden oyna." },
  { tur: "tahmin", h: "5 boru, 5 prova: ortalama 17,5. En kötü maç?", o: ["0 puan", "15 puan", "17 puan"], d: 0, ayar: { rutin: "uzun", prova: 5, oyna: 1 }, n: "Ortalama yüksek ama bazı maçlarda hâlâ hiç puan yok." },
  { tur: "kural", h: "İki sayıya birden bak", t: "Hangisinin önemli olduğuna maçın durumu karar verir.", kiyas: [["Ortalama", "Uzun vadede ne getirir"], ["En kötü maç", "Ne kadar güvenebilirsin"]] }
], k: ["r09l02h1", "r09l02q06"], cep: "En çok puan ile en sağlam puan aynı olmayabilir.", sim: "otonom" });

/* ===== Kanıtla tanı ===== */
DERS("r10l02", { s: ["kayit", "oynat"], a: [
  { tur: "tahmin", h: "Robot maçta birden durdu. Sürücü kolu bırakmış mı?", t: "Kayıt, robotun maç boyunca yazdığı sayılar. 6,5. saniyeye bakacağız.", o: ["Evet, komut %0", "Hayır, komut sürüyor"], d: 1, ayar: { an: 6.5 }, n: "Komut −%40, hız 0, gerilim 6,3 V. Sürücü hâlâ sürüyordu.", i: "Bu kayıt kurgudur." },
  { tur: "tahmin", h: "5. saniyede aynı komut vardı. Gerilim kaçtı?", o: ["12 V’a yakın", "6 V’a yakın", "0 V"], d: 0, ayar: { an: 5 }, n: "Sürmek tek başına gerilimi az düşürüyor. Sorun sonradan başlamış." },
  { tur: "dene", h: "Gerilimin 7 V’un altına indiği anı bul.", c: [{ id: "an", ad: "Zaman", min: 0, max: 10, adim: 0.1, ilk: 0, b: "sn" }], hedef: { k: "gerilim", cok: 7, b: "V", h: 1, olcek: [6, 12.5] }, n: "Çökme, atıcının volanı hızlanırken 5,8. saniyede başlıyor.", ip: "Gerilimi izle, zamanı yavaşça ilerlet; 7 V’un altına ilk indiği anda dur." },
  { tur: "bul", h: "O sırada çalışmaya başlayan parçaya dokun.", p: "atici", ad: { robot: "robot", atici: "atıcı", ekran: "kayıt ekranı" }, n: "Atıcı ve sürüş aynı aküden beslenir." },
  { tur: "sirala", h: "Olayları sırala.", o: ["Sürücü geri sürer", "Volan hızlanır", "Gerilim çöker", "Robot durur"], n: "Aynı zaman çizgisi neyin önce geldiğini gösterir." },
  { tur: "kural", h: "Tahmin etme, kayda bak", t: "İstenen komut ile olan hareketi aynı anda yan yana oku." }
], k: ["r10l02h1", "r10l02q04"], cep: "Kayıt, o anda ne istendiğini ve ne olduğunu gösterir." });

DERS("r10l03", { s: ["teshis", "pist"], a: [
  { tur: "dene", h: "Üç robot da sola çekiyor. Komutu farklı olanı bul.", t: "Bir robot seç ve sür.", c: [{ id: "ariza", ad: "Robot", sec: [["kod", "Robot A"], ["mekanik", "Robot B"], ["tekerlek", "Robot C"]], ilk: "mekanik" }, { id: "sur", dugme: "Sür" }], hedef: { k: "komutfark", en: 15, b: "%", h: 0, olcek: [0, 20] }, n: "A’nın soluna %20 az komut gidiyor. Kod ya da kumanda ayarı.", ip: "Robotları tek tek sür; komut değerlerinde sol ile sağı kıyasla." },
  { tur: "dene", h: "Tekerlekleri eşit döndüğü hâlde sapanı bul.", c: [{ id: "ariza", ad: "Robot", sec: [["kod", "Robot A"], ["mekanik", "Robot B"], ["tekerlek", "Robot C"]], ilk: "kod" }, { id: "sur", dugme: "Sür" }], hedef: { k: "hizfark", cok: 1, b: "%", h: 0, olcek: [0, 20] }, n: "C’de komut ve enkoder eşit: sol tekerlek zeminde kayıyor.", ip: "Robotları sür; enkoderler eşitken yine de sapan robotu ara." },
  { tur: "tahmin", h: "C’yi takoza koyup test edersek sorun görünür mü?", t: "Takozda tekerlekler havada döner.", o: ["Görünmez", "Görünür"], d: 0, ayar: { ariza: "tekerlek", test: "takoz", sur: 1 }, n: "Havada her şey normal. Kayma ancak yerde ortaya çıkar." },
  { tur: "bul", h: "C’de kayan tarafa dokun.", p: "solteker", ad: { solteker: "sol tekerlekler", sagteker: "sağ tekerlekler", elektronik: "elektronik ve gövde" }, n: "Aşınmış ya da yağlanmış tekerleği gözle de kontrol et." },
  { tur: "kural", h: "Her ölçüm bir şüpheyi eler", kiyas: [["Komut farklı", "Kod ya da ayar"], ["Komut eşit, hız farklı", "Mekanik ya da motor"], ["İkisi eşit, yine sapıyor", "Tekerlek ve zemin"]], i: "Arıza oranları örnektir. Gerçek robotta başka nedenler de olabilir." }
], k: ["r10l03q01", "r10l03q03"], cep: "Belirtiden tahmin kur, onu ayıracak testi yap." });
