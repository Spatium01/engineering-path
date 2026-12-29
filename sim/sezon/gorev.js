/* Yirmi görev. w: hafta, h: haftada kaç pim. Şirket ve kişi adları uydurmadır; tutarlar, saatler ve katılım sayıları örnek değerdir.
   FIRST tarihleri ve tanımları resmî sayfalardan alındı (kontrol: 28 Aralık 2026), kaynağı görevin "Ayrıntı"sında yazar. */
(function (dis) {
  "use strict";
  var ORNEK = "Saatler ve tutarlar örnek değerdir.", PIM = "Bir pim 10 insan saati: iki öğrencinin beşer saati. ";
  var FIA = "Kaynak: FIRST, Submitted Awards sayfası ve FIRST Impact Award Definitions (Ağustos 2026).", YPP = "Kaynak: FIRST Youth Protection Program Guide (Ağustos 2026). Okulunun ve ülkenin kuralı daha sıkıysa o geçerlidir.";
  var AY = ["1 Kas", "16 Kas", "1 Ara", "16 Ara", "1 Oca", "16 Oca", "1 Şub", "16 Şub", "1 Mar", "16 Mar", "1 Nis", "16 Nis"];
  function sabit(id, ad, w1, w, h, renk, ikon) { return { id: id, ad: ad, sabit: w1, w: w, h: h, renk: renk || "robot", ikon: ikon || "robot", robot: renk ? 0 : 1 }; }

  var L = [
    { ad: "Haftaya sığdır", gorev: "Üç işi üç haftaya, sınırı aşmadan yerleştir.", n: 3, kap: 4, is: [
        { id: "liste", ad: "Sponsor listesi", w: 2, h: 2, renk: "sponsor", ikon: "liste", zor: 1 },
        { id: "dosya", ad: "Tanıtım dosyası", w: 1, h: 4, renk: "odul", ikon: "dosya", zor: 1 },
        { id: "stant", ad: "Stant hazırlığı", w: 2, h: 2, renk: "etkinlik", ikon: "stant", zor: 1 }],
      tamam: "Sığdı. Blokların alanı, takımın harcadığı insan saati.", ipucu: "Dosya bir haftanın bütün saatini ister. Onu kenara koy.", coz: { dosya: 3, liste: 1, stant: 1 },
      ayr: [PIM + "Bloğun eni hafta sayısını, boyu haftalık saati gösterir.", "Sarı çubuk o haftanın sınırı. Kancadaki her iki gözlük, yani iki öğrenci, haftada bir pim eder.", ORNEK] },

    { ad: "Önce ne biter?", gorev: "Görüşmeye hazırlıksız gitme: işleri doğru sıraya koy.", n: 5, kap: 3, is: [
        { id: "arastir", ad: "Şirketi araştır", w: 1, h: 2, renk: "sponsor", ikon: "ara", zor: 1 },
        { id: "dosya", ad: "Sponsor dosyası", w: 2, h: 2, renk: "sponsor", ikon: "dosya", zor: 1, once: ["arastir"], mOnce: "Dosya, şirket araştırılmadan yazıldı. Kime yazıldığı belli değil." },
        { id: "gorus", ad: "Görüşme", w: 1, h: 2, renk: "sponsor", ikon: "el", zor: 1, once: ["dosya"], mOnce: "Görüşmeye dosyasız gidildi. Şirket ne istendiğini anlamadı." },
        { id: "tesekkur", ad: "Teşekkür", w: 1, h: 1, renk: "medya", ikon: "mektup", zor: 1, once: ["gorus"], mOnce: "Teşekkür, görüşmeden önce gitti." },
        { id: "ders", ad: "Atölye dersi", w: 3, h: 1, renk: "uye", ikon: "ders", zor: 1 }],
      tamam: "Her iş, kendinden öncekinin üstüne kuruldu.", ipucu: "Zincir beş hafta sürüyor: araştır, yaz, görüş, teşekkür et.", coz: { arastir: 1, dosya: 2, gorus: 4, tesekkur: 5, ders: 1 },
      ayr: ["Birbirini bekleyen işler en uzun zinciri kurar. Zincirin boyu, sezonda en az kaç hafta gerektiğini söyler.", "Atölye dersi kimseyi beklemez. Boş kalan pimlere sığar.", ORNEK] },

    { ad: "Tarihten geriye", gorev: "Impact başvurusunu son haftadan önce gönder.", n: 7, kap: 5, etiket: ["28 Ara", "4 Oca", "11 Oca", "18 Oca", "25 Oca", "1 Şub", "8 Şub"], is: [
        sabit("robot", "Robot yapımı", 3, 5, 3),
        { id: "taslak", ad: "Üç cevabın taslağı", w: 2, h: 3, renk: "odul", ikon: "kalem", zor: 1 },
        { id: "kanit", ad: "Kanıt listesi", w: 2, h: 2, renk: "odul", ikon: "liste", zor: 1 },
        { id: "okuma", ad: "Dışarıdan okuma", w: 1, h: 1, renk: "medya", ikon: "ara", zor: 1, once: ["taslak"] },
        { id: "duzelt", ad: "Düzeltme", w: 1, h: 2, renk: "odul", ikon: "kalem", zor: 1, once: ["okuma", "kanit"], mOnce: "Düzeltme erken başladı: okuma notları ya da kanıt listesi hazır değildi." },
        { id: "ceviri", ad: "İngilizce son hâl", w: 1, h: 2, renk: "odul", ikon: "dosya", zor: 1, once: ["duzelt"] },
        { id: "gonder", ad: "Gönder", w: 1, h: 1, renk: "medya", ikon: "gonder", zor: 1, once: ["ceviri"], son: 6, mSon: "Gönderim son haftaya kaldı. Bir aksilikte başvuru kapanır." }],
      tamam: "Başvuru gitti, bir hafta pay kaldı.", ipucu: "Robot yapımı 11 Ocak haftasında saatin çoğunu alıyor. Büyük blokları ondan önce bitir.", coz: { taslak: 1, kanit: 1, okuma: 3, duzelt: 4, ceviri: 5, gonder: 6 },
      ayr: ["2027 sezonunda FIRST Impact Ödülü başvurusu 11 Şubat 2027, 15.00’te (ABD Doğu saati) kapanır. Türkiye’de saat 23.00’tür. Sezon açılışı 9 Ocak’tır.", "Üç yazılı cevap vardır, her biri boşluklar dahil en çok 4.000 karakterdir. Metin İngilizce girilir; istisnası, kendi dilinde görüşme yapılan turnuvalardır.", "Başvuruyu baş koç ya da onun atadığı öğrenci gönderir. " + FIA] },

    { ad: "Açık vermeden", gorev: "Dört ödemeyi, kasa hiç eksiye düşmeden yap.", n: 6, kasa: 2, para: 1, is: [
        { id: "okul", ad: "Okul desteği", tur: "zarf", para: 4, sabit: 3 }, { id: "ana", ad: "Sponsor desteği", tur: "zarf", para: 7, sabit: 5 }, { id: "aile", ad: "Aile birliği", tur: "zarf", para: 2, sabit: 6 },
        { id: "kayit", ad: "Kayıt ücreti", tur: "zarf", para: -6, son: 5, zor: 1 }, { id: "parca", ad: "Sürüş parçaları", tur: "zarf", para: -4, son: 4, zor: 1 }, { id: "tampon", ad: "Tampon kumaşı", tur: "zarf", para: -1, son: 3, zor: 1 }, { id: "yol", ad: "Yolculuk", tur: "zarf", para: -4, son: 6, zor: 1 }],
      tamam: "Bütçe denkti; önemli olan paranın hangi hafta geldiğiydi.", ipucu: "Önce gelen zarflara bak. Her ödemeyi, parası geldikten sonraya as.", coz: { tampon: 1, parca: 3, kayit: 5, yol: 6 },
      ayr: ["Toplam gelir gidere eşit olsa bile kasa arada eksiye düşebilir. Buna nakit akışı denir.", "Her jeton 1.000 $. Yeşil zarf gelir, kırmızı zarf ödemedir; ödemenin son haftası zarfın üstünde yazar.", "Tutarların hepsi örnek değerdir. Gerçek kayıt ücretini FIRST panelinden kontrol et."] },

    { ad: "Yedek akçe", gorev: "Zorunluları ve en az iki isteği al, kasada hep 3.000 $ kalsın.", n: 5, kasa: 8, para: 1, yedek: 3, yedekSon: 5, is: [
        { id: "okul", ad: "Okul desteği", tur: "zarf", para: 4, sabit: 3 },
        { id: "kirik", ad: "Kırılan motor", tur: "zarf", para: -3, sabit: 5, gizli: 1 },
        { id: "gozluk", ad: "Koruyucu gözlük", tur: "zarf", para: -1, son: 1, zor: 1 }, { id: "aku", ad: "Akü", tur: "zarf", para: -2, son: 3, zor: 1 }, { id: "yedekm", ad: "Yedek motor", tur: "zarf", para: -2, son: 4, zor: 1 },
        { id: "tisort", ad: "Takım tişörtü", tur: "zarf", para: -3, secmeli: 1 }, { id: "afis", ad: "Pit afişi", tur: "zarf", para: -2, secmeli: 1 }, { id: "isik", ad: "Pit ışığı", tur: "zarf", para: -1, secmeli: 1 }],
      hedef: [{ tip: "secmeli", en: 2, m: "Para duruyor ama istekler alınmadı. En az ikisine yer var." }],
      tamam: "Son hafta motor kırıldı, yedek akçe onu karşıladı.", ipucu: "Üç isteğin toplamı 6.000 $. Zorunlulardan sonra buna yer yok.", coz: { gozluk: 1, aku: 2, yedekm: 3, afis: 3, isik: 4 },
      ayr: ["Yedek akçe, ne olacağı bilinmeyen gider için ayrılır. Harcanmazsa gelecek sezona kalır.", "Güvenlik malzemesi ve robotu çalıştıran parça önce gelir; tişört sonraya kalabilir.", "Yedeğin ne kadar olacağına takım karar verir; buradaki 3.000 $ örnek değerdir."] },

    { ad: "Para sonra gelir", gorev: "Kayıt ücretini zamanında ödeyecek kadar erken başvur.", n: 7, kap: 3, kasa: 2, para: 1, is: [
        { id: "hibe", ad: "Hibe başvurusu", w: 2, h: 2, renk: "sponsor", ikon: "dosya", zor: 1, gelir: [5, 3] },
        { id: "gorus", ad: "Sponsor görüşmesi", w: 1, h: 3, renk: "sponsor", ikon: "el", zor: 1, gelir: [3, 2] },
        { id: "stant", ad: "Okul standı", w: 1, h: 2, renk: "etkinlik", ikon: "stant", son: 3, zor: 1 },
        { id: "parca", ad: "Parça siparişi", tur: "zarf", para: -2, son: 5, zor: 1 }, { id: "kayit", ad: "Kayıt ücreti", tur: "zarf", para: -6, son: 6, zor: 1 }],
      tamam: "Para, iş bittikten haftalar sonra geldi ve yine de yetişti.", ipucu: "Hibe, bittikten üç hafta sonra kasaya girer. Altıncı haftadan geriye say.", coz: { hibe: 1, stant: 3, gorus: 4, parca: 5, kayit: 6 },
      ayr: ["Hibe ve sponsorluk parası, söz verildiği gün gelmez; onay, sözleşme ve ödeme süresi vardır.", "Burada hibe 3, görüşme 2 hafta sonra kasaya girer. Bu süreler örnek değerdir; başvurduğun kuruma sor."] },

    { ad: "Sözü takvime koy", gorev: "İki sponsora verilen sözleri zamanında tut.", n: 6, kap: 4, sponsor: [{ ad: "Yıldız Makine" }, { ad: "Deniz Kargo" }], is: [
        sabit("robot", "Robot yapımı", 1, 6, 2),
        { id: "logo", ad: "Tampona logo", w: 1, h: 2, renk: "sponsor", ikon: "logo", son: 3, zor: 1, sponsor: 1 },
        { id: "ziyaret", ad: "Atölye ziyareti", w: 1, h: 2, renk: "sponsor", ikon: "kapi", son: 6, zor: 1, sponsor: 1, once: ["logo"], mOnce: "Yıldız Makine geldiğinde logo daha tamponda yoktu." },
        { id: "mektup", ad: "Teşekkür mektubu", w: 1, h: 1, renk: "medya", ikon: "mektup", son: 2, zor: 1, sponsor: 2 },
        { id: "video", ad: "Tanıtım videosu", w: 3, h: 1, renk: "medya", ikon: "video", son: 6, zor: 1, sponsor: 2 },
        { id: "stant", ad: "Okul standı", w: 2, h: 1, renk: "etkinlik", ikon: "stant", zor: 1 }],
      tamam: "Dört söz de tutuldu. Levhalar yerinde.", ipucu: "Logo ve ziyaret bir haftanın boş saatini tamamen doldurur. Video için yan yana üç hafta ayır.", coz: { logo: 1, mektup: 2, video: 2, stant: 3, ziyaret: 5 },
      ayr: ["Sponsora verilen söz de bir iştir: saati ve son tarihi vardır. Duvardaki levha, o sponsorun takıma güvenini gösterir.", "Söz gecikecekse son tarihten önce haber ver ve yeni tarih öner.", "Şirketler uydurmadır. " + ORNEK] },

    { ad: "Hangi anlaşma?", gorev: "En az 10.000 $ topla, ama tutamayacağın sözü verme.", n: 6, kap: 3, kasa: 0, para: 1, sponsor: [{ ad: "Kuzey Enerji" }, { ad: "Ada Yazılım" }, { ad: "Pota Döküm" }], is: [
        sabit("robot", "Robot yapımı", 1, 6, 1),
        { id: "altin", ad: "Kuzey Enerji", tur: "zarf", para: 8, uygun: [1], ek: "sözü: video, ziyaret, logo, rapor" }, { id: "gumus", ad: "Ada Yazılım", tur: "zarf", para: 5, uygun: [1], ek: "sözü: iki haftalık yazı dizisi, logo" }, { id: "bronz", ad: "Pota Döküm", tur: "zarf", para: 2, uygun: [1], ek: "sözü: teşekkür mektubu" },
        { id: "a1", ad: "Video", w: 3, h: 1, renk: "medya", ikon: "video", son: 4, paket: "altin", sponsor: 1 }, { id: "a2", ad: "Ziyaret", w: 1, h: 2, renk: "sponsor", ikon: "kapi", son: 4, paket: "altin", sponsor: 1 }, { id: "a3", ad: "Logo", w: 1, h: 1, renk: "sponsor", ikon: "logo", son: 4, paket: "altin", sponsor: 1 }, { id: "a4", ad: "Rapor", w: 2, h: 1, renk: "sponsor", ikon: "dosya", son: 4, paket: "altin", sponsor: 1 },
        { id: "g1", ad: "Yazı dizisi", w: 2, h: 1, renk: "medya", ikon: "kalem", son: 4, paket: "gumus", sponsor: 2 }, { id: "g2", ad: "Logo (Ada)", w: 1, h: 1, renk: "sponsor", ikon: "logo", son: 4, paket: "gumus", sponsor: 2 },
        { id: "b1", ad: "Teşekkür", w: 1, h: 1, renk: "medya", ikon: "mektup", son: 6, paket: "bronz", sponsor: 3 }],
      hedef: [{ tip: "gelir", en: 10, m: "Toplanan para 10.000 $ etmiyor." }],
      tamam: "Az söz, tutulan söz. Para da yetti.", ipucu: "İlk dört haftada yalnız sekiz boş pim var. Zarfı bir as, tepsiye düşen işleri say.", coz: { altin: 1, bronz: 1, a1: 1, a2: 4, a3: 1, a4: 2, b1: 5 },
      ayr: ["Her zarf, paranın yanında yapılacak iş getirir. Zarfı ilk haftaya asınca sözleri tepsiye düşer.", "En yüksek teklif en iyi teklif olmayabilir: gelen parayı istenen saate böl.", "Şirketler ve tutarlar örnektir."] },

    { ad: "Sessizlik", gorev: "Sponsoru üç haftadan uzun habersiz bırakma.", n: 9, kap: 3, sponsor: [{ ad: "Yıldız Makine" }], duzen: [{ grup: "haber", aralik: 3, sponsor: 1, m: "Yıldız Makine üç haftadır haber almadı. Güveni azaldı." }], is: [
        sabit("sinav", "Sınav haftası", 3, 1, 3, "izin", "takvim"), sabit("sinav2", "Sınav haftası", 6, 1, 3, "izin", "takvim"),
        { id: "h1", ad: "Kısa haber", w: 1, h: 1, renk: "sponsor", ikon: "mektup", grup: "haber", zor: 1, sponsor: 1 }, { id: "h2", ad: "Atölyeden kare", w: 1, h: 1, renk: "sponsor", ikon: "kamera", grup: "haber", zor: 1, sponsor: 1 }, { id: "h3", ad: "Turnuva daveti", w: 1, h: 1, renk: "sponsor", ikon: "gonder", grup: "haber", zor: 1, sponsor: 1 },
        { id: "parca", ad: "Parça üretimi", w: 2, h: 2, renk: "robot", ikon: "robot", robot: 1, zor: 1 }, { id: "deneme", ad: "Sürüş denemesi", w: 2, h: 2, renk: "robot", ikon: "robot", robot: 1, zor: 1 }, { id: "pit", ad: "Pit düzeni", w: 1, h: 3, renk: "etkinlik", ikon: "stant", zor: 1 }],
      tamam: "Üç kısa haber, dokuz hafta güven.", ipucu: "Üçüncü ve altıncı hafta dolu. Haberi onlardan önce ver.", coz: { h1: 2, h2: 5, h3: 8, parca: 1, deneme: 4, pit: 7 },
      ayr: ["Sponsorluk yenilemesi yıl boyunca kurulur. Kısa ve düzenli haber, yıl sonunda gelen uzun rapordan daha çok iş görür.", "Atölyeden kare paylaşırken yüzü görünen her öğrenci için veli ya da vasi izni gerekir; robotun fotoğrafı yeter.", "Üç hafta bu görevin kuralıdır, resmî bir süre değildir."] },

    { ad: "İki yetişkin", gorev: "Her etkinlikte iki farklı sorumlu yetişkin bulunsun.", n: 5, kap: 4, kart: 1, is: [
        sabit("robot", "Robot yapımı", 2, 1, 2),
        { id: "atolye", ad: "Ortaokul atölyesi", w: 1, h: 3, renk: "etkinlik", ikon: "ders", son: 4, zor: 1, yetiskin: 2 }, { id: "kutup", ad: "Kütüphane gösterisi", w: 1, h: 2, renk: "etkinlik", ikon: "stant", son: 5, zor: 1, yetiskin: 2 }, { id: "hazir", ad: "Malzeme hazırlığı", w: 1, h: 4, renk: "izin", ikon: "kutu", zor: 1 },
        { id: "elif", ad: "Elif Hoca", tur: "kart", kisi: "elif", uygun: [1, 3, 4] }, { id: "can1", ad: "Can Mentor", tur: "kart", kisi: "can", uygun: [2, 3, 5] }, { id: "can2", ad: "Can Mentor", tur: "kart", kisi: "can", uygun: [2, 3, 5] }, { id: "derya", ad: "Derya Mentor", tur: "kart", kisi: "derya", uygun: [2, 4] }],
      tamam: "İki etkinlikte de iki yetişkin vardı.", ipucu: "Kartı tutunca uygun haftaların kancası yanar. Can iki kez gelebilir, ikisini aynı haftaya asma.", coz: { can1: 2, derya: 2, kutup: 2, elif: 3, can2: 3, atolye: 3, hazir: 4 },
      ayr: ["FIRST gençlik koruma programında her takımın iki kayıtlı baş koçu olur. İkisi de en az 21 yaşındadır, taramadan geçer ve her yıl eğitim alır.", "Etkinlikler en az iki yetişkinle gözetilir. Yetişkin, öğrenciyle kimsenin görmediği yerde baş başa kalmaz.", YPP] },

    { ad: "Önce izin", gorev: "Atölye fotoğrafını beşinci haftaya kadar, izinli yayımla.", n: 6, kap: 4, tel: ["sayim", "foto"], is: [
        sabit("robot", "Robot yapımı", 1, 6, 1),
        { id: "form", ad: "Veli izin formu", w: 2, h: 1, renk: "izin", ikon: "izin", zor: 1 },
        { id: "atolye", ad: "Ortaokul atölyesi", w: 1, h: 1, renk: "etkinlik", ikon: "ders", son: 4, zor: 1 },
        { id: "foto", ad: "Fotoğraf çekimi", w: 1, h: 1, renk: "medya", ikon: "kamera", zor: 1, ayni: "atolye", once: ["form"], kanit: 1, mOnce: "Formlar dönmeden fotoğraf çekildi. Bu kareler kullanılamaz.", mAyni: "Fotoğraf çekimi atölye haftasında değildi. Çekecek bir şey yoktu." },
        { id: "sayim", ad: "Katılımcı sayımı", w: 1, h: 1, renk: "odul", ikon: "sayim", zor: 1, ayni: "atolye", kanit: 1, mAyni: "Sayım atölye haftasında yapılmadı. Kaç kişinin geldiği artık bilinmiyor." },
        { id: "yayin", ad: "Yayımla", w: 1, h: 2, renk: "medya", ikon: "gonder", zor: 1, once: ["foto"], son: 5 },
        { id: "izinsiz", ad: "Formu gelmeyen grubun karesi", w: 1, h: 1, renk: "medya", ikon: "kamera", yasak: "Bu grubun izin formu gelmedi. Yüzleri yayımlanamaz; katılımcı sayısı yeter." }],
      tamam: "İzin, fotoğraf, yayın. Bir kare de tepside kaldı.", ipucu: "Formların dönmesi iki hafta sürüyor. Tepsideki her iş yapılmak zorunda değil.", coz: { form: 1, atolye: 3, foto: 3, sayim: 3, yayin: 4 },
      ayr: ["Reşit olmayan birinin fotoğrafı ya da videosu yayımlanmadan önce veli ya da vasi izni alınır. FIRST’te öğrencilerin her sezon başında veli imzalı bir onay formu olur; ziyaretçi okulun öğrencileri için ayrıca izin istersin.", "İzin yoksa yüzü görünmeyen kareler, robot ve katılımcı sayısı kullanılır. Öğrencinin tam adını, okulunu ve iletişim bilgisini fotoğrafa ekleme.", YPP] },

    { ad: "Etkiyi sayıyla göster", gorev: "Atölyenin neyi değiştirdiğini ölçüp başvuruya koy.", n: 7, kap: 4, tel: ["on", "s1", "s2", "son", "grafik"], is: [
        sabit("yuk1", "Robot yapımı", 3, 1, 2), sabit("yuk2", "Robot yapımı", 5, 1, 2),
        { id: "on", ad: "Ön anket", w: 1, h: 1, renk: "odul", ikon: "anket", zor: 1, kanit: 1 },
        { id: "a1", ad: "1. atölye", w: 1, h: 3, renk: "etkinlik", ikon: "ders", zor: 1, once: ["on"], mOnce: "Atölye ön anketten önce başladı. Öğrencilerin önceden ne bildiği artık ölçülemez." }, { id: "s1", ad: "Sayım", w: 1, h: 1, renk: "odul", ikon: "sayim", zor: 1, ayni: "a1", kanit: 1, mAyni: "1. atölyede kimse saymadı. Kaç kişi geldiği bilinmiyor." },
        { id: "a2", ad: "2. atölye", w: 1, h: 3, renk: "etkinlik", ikon: "ders", zor: 1, once: ["a1"] }, { id: "s2", ad: "Sayım", w: 1, h: 1, renk: "odul", ikon: "sayim", zor: 1, ayni: "a2", kanit: 1, mAyni: "2. atölyede kimse saymadı. Kaç kişi geldiği bilinmiyor." },
        { id: "son", ad: "Son anket", w: 1, h: 1, renk: "odul", ikon: "anket", zor: 1, once: ["a2"], kanit: 1, mOnce: "Son anket, atölyeler bitmeden yapıldı." },
        { id: "grafik", ad: "Sonuç grafiği", w: 1, h: 2, renk: "odul", ikon: "grafik", zor: 1, once: ["son"], kanit: 1, son: 7 },
        { id: "abart", ad: "“3.000 kişiye ulaştık”", w: 1, h: 1, renk: "medya", ikon: "mikrofon", yasak: "3.000, fuara gelen kişi sayısı. Standı gören 240 kişi sayıldı; ulaşılan sayı budur." }],
      tamam: "Kaç kişi geldi, ne değişti: ikisi de telde asılı.", ipucu: "Ön anket ilk atölyeden önce biter. Sayım, atölyeyle aynı haftada olur.", coz: { on: 1, a1: 2, s1: 2, a2: 4, s2: 4, son: 5, grafik: 6 },
      ayr: ["Ulaşma (Reached), takımı gerçekten gören ya da onunla etkileşen kişi sayısıdır. Etkinliğe gelen herkes sayılmaz; emin değilsen düşük tahmini yaz.", "Kişi sayısı ulaşmayı, ön ve son anket arasındaki fark değişimi gösterir. Anketi isimsiz yap.", FIA + " Katılım sayıları örnek değerdir."] },

    { ad: "Mentorluk mu, yardım mı?", gorev: "Bir FLL takımına altı hafta boşluksuz mentorluk ver.", n: 8, kap: 4, tel: ["mektup"], duzen: [{ grup: "mentor", aralik: 1, bas: 1, bit: 7, m: "Arada boş hafta kaldı. Düzenli destek yoksa buna mentorluk denmez." }], is: [
        sabit("turnuva", "Deneme turnuvası", 1, 1, 4, "izin", "takvim"),
        { id: "m1", ad: "FLL mentorluğu", w: 2, h: 1, renk: "uye", ikon: "el", grup: "mentor", zor: 1 }, { id: "m2", ad: "FLL mentorluğu", w: 2, h: 1, renk: "uye", ikon: "el", grup: "mentor", zor: 1 }, { id: "m3", ad: "FLL mentorluğu", w: 2, h: 1, renk: "uye", ikon: "el", grup: "mentor", zor: 1 },
        { id: "mektup", ad: "Takımın onay mektubu", w: 1, h: 1, renk: "odul", ikon: "mektup", zor: 1, once: ["m1", "m2", "m3"], kanit: 1, mOnce: "Mektup, mentorluk bitmeden istendi. Karşı takım henüz onaylayamaz." },
        { id: "r1", ad: "Robot yapımı", w: 2, h: 3, renk: "robot", ikon: "robot", robot: 1, zor: 1, son: 7 }, { id: "r2", ad: "Kablolama", w: 2, h: 3, renk: "robot", ikon: "robot", robot: 1, zor: 1, son: 7 },
        { id: "kapi", ad: "Açık kapı günü", w: 1, h: 3, renk: "etkinlik", ikon: "kapi", zor: 1, son: 7 }, { id: "stant", ad: "Okul standı", w: 1, h: 3, renk: "etkinlik", ikon: "stant", zor: 1, son: 7 }],
      tamam: "Altı hafta düzenli destek ve bir onay mektubu.", ipucu: "Mentorluk şeridini ikinci haftadan başlat, ötekileri üstüne kur.", coz: { m1: 2, m2: 4, m3: 6, mektup: 8, r1: 2, r2: 4, kapi: 6, stant: 7 },
      ayr: ["FIRST tanımında mentorluk (Mentored), sezon boyunca düzenli iletişimdir ve karşı takım bunu onaylar. Haftada bir görüşme genel ölçüdür.", "Tek bir soruya cevap vermek, parça vermek ya da atölyeyi bir gün açmak değerlidir ama mentorluk sayılmaz.", FIA] },

    { ad: "Haberin ömrü", gorev: "Duyuruyu zamanında yap, haberi soğumadan ver.", n: 7, kap: 3, is: [
        sabit("s1", "Sınav haftası", 3, 2, 1, "izin", "takvim"),
        { id: "gun", ad: "Açık atölye günü", w: 1, h: 3, renk: "etkinlik", ikon: "kapi", zor: 1 },
        { id: "duyuru", ad: "Duyuru", w: 1, h: 1, renk: "medya", ikon: "mikrofon", zor: 1, ara: ["gun", -3, -2], mAra: "Duyuru iki üç hafta önce çıkmadı. Kimse gününü ayıramadı." },
        { id: "hatirlat", ad: "Hatırlatma", w: 1, h: 1, renk: "medya", ikon: "gonder", zor: 1, ara: ["gun", -1, -1], mAra: "Hatırlatma, etkinlikten hemen önceki haftada değildi. Kayıt olanlar unuttu." },
        { id: "onay", ad: "Metin onayı", w: 1, h: 1, renk: "izin", ikon: "izin", zor: 1, once: ["gun"], mOnce: "Onaylanacak bir haber metni henüz yoktu." },
        { id: "haber", ad: "Haber", w: 1, h: 1, renk: "medya", ikon: "kalem", zor: 1, once: ["onay"], ara: ["gun", 1, 2], mOnce: "Haber, okulun ve velilerin onayından önce çıktı.", mAra: "Haber etkinlikten önce çıktı.", mGec: "Haber geç kaldı. İki haftadan sonra gazete ilgilenmedi." },
        { id: "pit", ad: "Pit tasarımı", w: 2, h: 2, renk: "robot", ikon: "stant", zor: 1 }, { id: "robot", ad: "Robot denemesi", w: 2, h: 2, renk: "robot", ikon: "robot", robot: 1, zor: 1 }],
      tamam: "Duyuru, hatırlatma, gün, onay, haber: hepsi yerinde.", ipucu: "Etkinlik bir haftayı tamamen ister. Önünde üç, arkasında iki hafta bırak.", coz: { gun: 5, duyuru: 2, hatirlat: 4, onay: 6, haber: 7, pit: 1, robot: 6 },
      ayr: ["Duyuru, gelenlerin planlayabileceği kadar erken; haber, olay tazeyken çıkar.", "Haber metnini adı ya da fotoğrafı geçen kişiler ve okul görmeden gönderme. Reşit olmayanlar için veli ya da vasi izni gerekir.", "Haftalar bu görevin kuralıdır; yerel gazetenin süresini kendisine sor."] },

    { ad: "Bir kez fazla mesai", gorev: "Sınırı yalnız bir hafta aşabilirsin. Hangisi?", n: 5, kap: 4, asimHak: 1, is: [
        { id: "sasi", ad: "Şasi", w: 2, h: 3, renk: "robot", ikon: "robot", robot: 1, son: 2, zor: 1 }, { id: "basvuru", ad: "Hibe formu", w: 1, h: 2, renk: "sponsor", ikon: "dosya", son: 2, zor: 1 },
        { id: "pit", ad: "Pit düzeni", w: 1, h: 2, renk: "etkinlik", ikon: "stant", zor: 1 }, { id: "deneme", ad: "Sürüş denemesi", w: 2, h: 4, renk: "robot", ikon: "robot", robot: 1, zor: 1 }],
      tamam: "Fazla mesaiden sonraki hafta hafif kaldı. Takım toparlandı.", ipucu: "Aşımdan sonraki hafta iki pim eksilir. O haftaya küçük bir iş bırak.", coz: { sasi: 1, basvuru: 2, pit: 3, deneme: 4 },
      ayr: ["Sınırın üstüne bir pim çıkmak, sonraki haftadan iki pim götürür. Duvardan inen gözlükleri izle.", "Fazla mesai saati ödünç alır. Üst üste gelirse borç büyür.", "İki pimlik kayıp örnek değerdir; dinlenme ihtiyacı takıma göre değişir."] },

    { ad: "Yeni eller", gorev: "Robot blokları sığmıyor. Önce takımı büyüt.", n: 8, kap: 3, is: [
        { id: "tanis", ad: "Tanışma günü", w: 1, h: 2, renk: "uye", ikon: "kisi", zor: 1 }, { id: "egitim", ad: "Yeni üye eğitimi", w: 2, h: 2, renk: "uye", ikon: "ders", zor: 1, once: ["tanis"], uye: 2, mOnce: "Eğitim var ama gelen yeni üye yok. Önce tanışma günü." },
        { id: "siparis", ad: "Parça siparişi", w: 1, h: 1, renk: "sponsor", ikon: "kutu", son: 3, zor: 1 }, { id: "r1", ad: "Sürüş sistemi", w: 2, h: 4, renk: "robot", ikon: "robot", robot: 1, zor: 1, once: ["siparis"] }, { id: "r2", ad: "Atıcı", w: 2, h: 4, renk: "robot", ikon: "robot", robot: 1, zor: 1, once: ["r1"], son: 7 },
        { id: "rapor", ad: "Sponsor raporu", w: 3, h: 1, renk: "sponsor", ikon: "dosya", zor: 1 }],
      tamam: "Altı pim eğitim, beş haftada on pim kazandırdı.", ipucu: "Eğitim biter bitmez sınır iki pim yükselir. Tanışmayı ilk haftaya, eğitimi hemen ardına koy.", coz: { tanis: 1, siparis: 1, egitim: 2, r1: 4, r2: 6, rapor: 4 },
      ayr: ["Bütün saat robota gidince yeni üye gelmez, takım küçülür. Eğitim önce saat alır, sonra geri verir.", "Yeni üye atölyede tek başına çalışmaz: önce güvenlik eğitimi ve koruyucu gözlük.", "İki pimlik artış örnek değerdir."] },

    { ad: "Salon belirsiz", gorev: "Salon 4. ya da 5. hafta verilecek. Plan ikisinde de tutsun.", n: 7, kap: 4, kart: 1, is: [
        { id: "salon", ad: "Salon gösterisi", belki: [4, 5], w: 1, h: 3, renk: "etkinlik", ikon: "stant", yetiskin: 2 },
        { id: "elif1", ad: "Elif Hoca", tur: "kart", kisi: "elif", uygun: [3, 4, 5] }, { id: "elif2", ad: "Elif Hoca", tur: "kart", kisi: "elif", uygun: [3, 4, 5] }, { id: "can1", ad: "Can Mentor", tur: "kart", kisi: "can", uygun: [4, 5, 6] }, { id: "can2", ad: "Can Mentor", tur: "kart", kisi: "can", uygun: [4, 5, 6] },
        { id: "duyuru", ad: "Ön duyuru", w: 1, h: 1, renk: "medya", ikon: "mikrofon", zor: 1, ara: ["salon", -4, -2], mAra: "Duyuru gösteriden en az iki hafta önce çıkmadı." },
        { id: "sayim", ad: "Sayım görevi", w: 2, h: 1, renk: "odul", ikon: "sayim", zor: 1, kapsa: "salon", kanit: 1, mKapsa: "Gösteri haftasında sayım görevlisi yoktu. Kaç kişi geldiği bilinmiyor." },
        { id: "tesek", ad: "Teşekkür", w: 1, h: 1, renk: "medya", ikon: "mektup", zor: 1, once: ["salon"], mOnce: "Teşekkür, gösteriden önce gitti." },
        { id: "r1", ad: "Robot yapımı", w: 2, h: 3, renk: "robot", ikon: "robot", robot: 1, zor: 1 }, { id: "r2", ad: "Robot denemesi", w: 2, h: 3, renk: "robot", ikon: "robot", robot: 1, zor: 1, once: ["r1"] }, { id: "rapor", ad: "Rapor", w: 1, h: 3, renk: "sponsor", ikon: "dosya", zor: 1 }],
      tel: ["sayim"], tamam: "Salon hangi hafta gelirse gelsin plan ayakta.", ipucu: "4. ve 5. haftanın ikisinde de iki yetişkin ve üç boş pim gerekir.", coz: { elif1: 4, elif2: 5, can1: 4, can2: 5, duyuru: 1, sayim: 4, tesek: 6, r1: 1, r2: 6, rapor: 3 },
      ayr: ["Belirsiz bir tarihe tek plan kurmak yerine iki durumu da taşıyan plan kurulur. Ayrılan boş saat, belirsizliğin bedelidir.", "Hafta ilerleyince önce 4. hafta, sonra 5. hafta denenir.", YPP] },

    { ad: "Devir", gorev: "Son sınıflar 4. haftada ayrılıyor. Bildikleri takımda kalsın.", n: 7, kap: [5, 5, 5, 3, 3, 3, 3], tel: ["arsiv"], is: [
        { id: "alim", ad: "Yeni üye alımı", w: 1, h: 2, renk: "uye", ikon: "kisi", zor: 1 }, { id: "ders", ad: "Devir dersi", w: 2, h: 2, renk: "uye", ikon: "ders", zor: 1, once: ["alim"], son: 3, uye: 1, mSon: "Devir dersi başladığında anlatacak son sınıflar ayrılmıştı.", mOnce: "Devir dersinde öğrenecek yeni üye yoktu." },
        { id: "sayim", ad: "Malzeme sayımı", w: 1, h: 3, renk: "robot", ikon: "kutu", zor: 1, son: 3, mSon: "Dolapların yerini bilenler sayımdan önce ayrıldı." }, { id: "arsiv", ad: "Kanıt arşivi", w: 2, h: 2, renk: "odul", ikon: "dosya", zor: 1, son: 3, kanit: 1, mSon: "Kanıtların nerede durduğunu bilenler ayrıldı. Arşiv eksik kaldı." },
        { id: "butce", ad: "Bütçe kapanışı", w: 1, h: 2, renk: "sponsor", ikon: "liste", zor: 1, son: 5 }, { id: "rapor", ad: "Sponsor raporu", w: 2, h: 1, renk: "sponsor", ikon: "dosya", zor: 1, once: ["butce"], mOnce: "Rapor, bütçe kapanmadan yazıldı. Harcama tablosu boş." }, { id: "yaz", ad: "Yaz atölyesi", w: 2, h: 3, renk: "etkinlik", ikon: "ders", zor: 1, once: ["ders"] }],
      tamam: "Son sınıflar gitti; bilgi, arşiv ve yeni üye kaldı.", ipucu: "İlk üç hafta, son sınıfların bildiğini aktaran işlere ayrılmalı.", coz: { alim: 1, sayim: 1, ders: 2, arsiv: 2, butce: 4, rapor: 5, yaz: 5 },
      ayr: ["Impact Ödülü’nün üçüncü sorusu takımın sürdürülebilirliğini sorar. Devir, bunun en somut kanıtıdır.", "Kanıt arşivi son üç yılı kapsasın: sayım tabloları, onay mektupları, izin formlarının nerede durduğu.", FIA + " " + ORNEK] },

    { ad: "Sezon, dar kasa", gorev: "Bütün sezonu yönet: kasa, sözler, kanıt ve robot bir arada.", n: 12, kap: 4, kasa: 4, para: 1, birim: 20, etiket: AY, tel: ["sayim", "yazi"], sponsor: [{ ad: "Yıldız Makine" }, { ad: "Deniz Kargo" }], is: [
        sabit("turnuva", "Turnuva", 10, 1, 4, "izin", "takvim"),
        { id: "g1", ad: "Yıldız Makine görüşmesi", w: 1, h: 2, renk: "sponsor", ikon: "el", zor: 1, gelir: [6, 1] }, { id: "g2", ad: "Deniz Kargo görüşmesi", w: 1, h: 2, renk: "sponsor", ikon: "el", zor: 1, gelir: [4, 1] },
        { id: "tanis", ad: "Tanışma günü", w: 1, h: 2, renk: "uye", ikon: "kisi", zor: 1 }, { id: "egitim", ad: "Yeni üye eğitimi", w: 2, h: 2, renk: "uye", ikon: "ders", zor: 1, once: ["tanis"], uye: 2 },
        { id: "form", ad: "Veli izin formu", w: 2, h: 1, renk: "izin", ikon: "izin", zor: 1 }, { id: "atolye", ad: "Ortaokul atölyesi", w: 1, h: 3, renk: "etkinlik", ikon: "ders", zor: 1, once: ["form"], mOnce: "Atölye, veli izinleri dönmeden yapıldı. Hiçbir kare kullanılamaz." }, { id: "sayim", ad: "Sayım ve anket", w: 1, h: 1, renk: "odul", ikon: "sayim", zor: 1, ayni: "atolye", kanit: 1, mAyni: "Atölyede kimse saymadı. Başvuruda kanıt yok." },
        { id: "yazi", ad: "Impact cevapları", w: 2, h: 2, renk: "odul", ikon: "kalem", zor: 1, once: ["sayim"], kanit: 1, mOnce: "Cevaplar kanıt toplanmadan yazıldı. Sayı yok." }, { id: "gonder", ad: "Gönder", w: 1, h: 1, renk: "medya", ikon: "gonder", zor: 1, once: ["yazi"], son: 7, mSon: "Başvuru 11 Şubat’ta kapandı, metin gitmedi." },
        { id: "r1", ad: "Robot yapımı", w: 2, h: 4, renk: "robot", ikon: "robot", robot: 1, zor: 1, ilk: 5, son: 9, mIlk: "Oyun 9 Ocak’ta açıklanıyor. Robot ondan önce tasarlanamaz." }, { id: "r2", ad: "Robot denemesi", w: 2, h: 4, renk: "robot", ikon: "robot", robot: 1, zor: 1, once: ["r1"], son: 9 },
        { id: "logo", ad: "Tampona logo", w: 1, h: 1, renk: "sponsor", ikon: "logo", zor: 1, son: 9, sponsor: 1, once: ["r1"], mOnce: "Logo basılacak tampon daha yoktu." }, { id: "gonderi", ad: "Tanıtım yazısı", w: 1, h: 1, renk: "medya", ikon: "kalem", zor: 1, son: 8, sponsor: 2 }, { id: "rapor", ad: "Sezon raporu", w: 1, h: 2, renk: "sponsor", ikon: "dosya", zor: 1, once: ["turnuva"], sponsor: 1, mOnce: "Sezon raporu turnuvadan önce yazıldı. Sonuç yok." },
        { id: "kayit", ad: "Kayıt ücreti", tur: "zarf", para: -6, son: 2, zor: 1 }, { id: "parca", ad: "Parça siparişi", tur: "zarf", para: -5, son: 5, zor: 1 }, { id: "yol", ad: "Yolculuk", tur: "zarf", para: -3, son: 10, zor: 1 }],
      tamam: "Sezon kapandı: borç yok, söz tutuldu, kanıt telde.", ipucu: "Kayıt ücreti Kasım sonunda. Yıldız Makine’yle ilk sütunda görüş, eğitimi Aralık’a yetiştir.", coz: { g1: 1, tanis: 1, egitim: 2, form: 2, atolye: 4, sayim: 4, g2: 4, yazi: 5, r1: 5, gonder: 7, r2: 7, logo: 7, gonderi: 8, rapor: 11, kayit: 2, parca: 5, yol: 9 },
      ayr: ["Her sütun yarım ay, her pim 20 insan saati. Sezon açılışı 9 Ocak 2027, Impact başvurusunun kapanışı 11 Şubat 2027; resmî turnuvalar 3 Mart ile 18 Nisan arasında.", "Kaynak: FIRST takvimi ve Submitted Awards sayfası.", "Kayıt ücreti ve öteki tutarlar örnek değerdir; kayıt tarihini FIRST panelinden kontrol et."] },

    { ad: "Senin sezonun", gorev: "Her işe yer yok. Üç Impact sorusuna kanıt bırakan bir sezon kur.", n: 12, kap: 4, kasa: 4, para: 1, birim: 20, etiket: AY, tel: ["s1", "s2", "mektup", "kullanim", "egitim"], sponsor: [{ ad: "Yıldız Makine" }, { ad: "Deniz Kargo" }, { ad: "Ada Yazılım" }], is: [
        sabit("turnuva", "Turnuva", 10, 1, 4, "izin", "takvim"),
        { id: "y", ad: "Yıldız Makine", tur: "zarf", para: 6, uygun: [1, 2, 3, 4, 5, 6], ek: "sözü: logo, sezon raporu" }, { id: "d", ad: "Deniz Kargo", tur: "zarf", para: 4, uygun: [1, 2, 3, 4, 5, 6], ek: "sözü: tanıtım yazısı" }, { id: "a", ad: "Ada Yazılım", tur: "zarf", para: 7, uygun: [1, 2, 3, 4, 5, 6], ek: "sözü: video, atölye ziyareti" },
        { id: "kayit", ad: "Kayıt ücreti", tur: "zarf", para: -6, son: 2, zor: 1 }, { id: "parca", ad: "Parça siparişi", tur: "zarf", para: -5, son: 5, zor: 1 }, { id: "yol", ad: "Yolculuk", tur: "zarf", para: -3, son: 10, zor: 1 },
        { id: "r1", ad: "Robot yapımı", w: 2, h: 4, renk: "robot", ikon: "robot", robot: 1, zor: 1, ilk: 5, son: 9, mIlk: "Oyun 9 Ocak’ta açıklanıyor. Robot ondan önce tasarlanamaz." }, { id: "r2", ad: "Robot denemesi", w: 2, h: 4, renk: "robot", ikon: "robot", robot: 1, zor: 1, once: ["r1"], son: 9 },
        { id: "a1", ad: "Ortaokul atölyesi", w: 1, h: 3, renk: "etkinlik", ikon: "ders" }, { id: "s1", ad: "Atölye sayımı", w: 1, h: 1, renk: "odul", ikon: "sayim", ayni: "a1", kanit: 1, soru: 1 },
        { id: "a2", ad: "Kütüphane günü", w: 1, h: 2, renk: "etkinlik", ikon: "stant" }, { id: "s2", ad: "Kütüphane sayımı", w: 1, h: 1, renk: "odul", ikon: "sayim", ayni: "a2", kanit: 1, soru: 1 },
        { id: "m", ad: "FLL mentorluğu", w: 4, h: 1, renk: "uye", ikon: "el" }, { id: "mektup", ad: "Onay mektubu", w: 1, h: 1, renk: "odul", ikon: "mektup", once: ["m"], kanit: 1, soru: 2 },
        { id: "k", ad: "Açık kaynak rehber", w: 2, h: 2, renk: "uye", ikon: "dosya" }, { id: "kullanim", ad: "Kullanım sayısı", w: 1, h: 1, renk: "odul", ikon: "grafik", ara: ["k", 2, 9], kanit: 1, soru: 2, mAra: "Rehber yayımlandıktan sonra kullanılması için iki sütun geçmedi." },
        { id: "tanis", ad: "Tanışma günü", w: 1, h: 2, renk: "uye", ikon: "kisi" }, { id: "egitim", ad: "Yeni üye eğitimi", w: 2, h: 2, renk: "uye", ikon: "ders", once: ["tanis"], uye: 2, kanit: 1, soru: 3 },
        { id: "yazi", ad: "Impact cevapları", w: 2, h: 2, renk: "odul", ikon: "kalem", zor: 1, son: 7, mSon: "Başvuru 11 Şubat’ta kapandı, metin yetişmedi.", sorular: 1 },
        { id: "y1", ad: "Tampona logo", w: 1, h: 1, renk: "sponsor", ikon: "logo", son: 9, paket: "y", sponsor: 1 }, { id: "y2", ad: "Sezon raporu", w: 1, h: 2, renk: "sponsor", ikon: "dosya", once: ["turnuva"], paket: "y", sponsor: 1, mOnce: "Sezon raporu turnuvadan önce yazıldı. Sonuç yok." }, { id: "d1", ad: "Tanıtım yazısı", w: 1, h: 1, renk: "medya", ikon: "kalem", son: 8, paket: "d", sponsor: 2 }, { id: "a3", ad: "Tanıtım videosu", w: 3, h: 1, renk: "medya", ikon: "video", son: 8, paket: "a", sponsor: 3 }, { id: "a4", ad: "Atölye ziyareti", w: 1, h: 2, renk: "sponsor", ikon: "kapi", son: 9, paket: "a", sponsor: 3 }],
      hedef: [{ tip: "kasa", en: 3, m: "Gelecek sezona 3.000 $ kalmadı." }, { tip: "soru", soru: 1, en: 1, m: "Birinci soru boş: misyonu yaydığını gösteren bir sayım yok." }, { tip: "soru", soru: 2, en: 1, m: "İkinci soru boş: FIRST topluluğuna etkinin kanıtı yok." }, { tip: "soru", soru: 3, en: 1, m: "Üçüncü soru boş: takımın süreceğini gösteren yeni üye yok." }],
      tamam: "Bu sezon senin. Üç sorunun da telde bir kanıtı var.", ipucu: "Önce sponsorları seç ve kasayı say. Sonra her soru için en az saat isteyen işi bul.", coz: { y: 1, a: 1, kayit: 2, parca: 5, yol: 9, m: 1, tanis: 1, egitim: 2, a2: 4, s2: 4, mektup: 5, yazi: 6, r1: 5, r2: 7, a3: 1, a4: 4, y1: 8, y2: 11 },
      ayr: ["Başvurudaki üç soru: FIRST misyonunu nasıl yayıyorsunuz, FIRST topluluğunu nasıl etkiliyorsunuz, takımınızın sürmesine odaklanarak STEM’in geleceğine nasıl ilham veriyorsunuz?", "Kanıt, cevaplar yazılmadan toplanmış olmalı. Yazı bloğundan sonra biten kanıt başvuruya girmez.", "Birden çok doğru plan var. " + FIA + " Tutarlar ve saatler örnek değerdir."] }
  ];
  if (typeof module !== "undefined") module.exports = L; else dis.GOREVLER = L;
})(this);
