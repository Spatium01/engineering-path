/* Ders kapısı: simülasyon ya da kısa oyun açılırken tek bir tahmin sorar, sayfanın kendi bitişinde o tahmine döner ve bağlı dersin havuzundan bir soru sorar. Sayfanın sahnesi iki ekranda da görünür kalır.
   Sayfaya takmak: kapi.css ve kayit.js'ten sonra <script defer src="kapi.js" data-kapi="kimlik">, buraya bir veri satırı.
   h, o, d, n: tahmin, üç şık, doğru sıra no, neden (yoksa yalnız kapanış gelir) · ders: bağlı ders · q: havuz sorusunun kopyası; veri.js 685 KB olduğu için buraya alınır, kaynakla aynı kaldığını kapi.test.js yoklar.
   sahne: görünür kalan çizim, odak: içinde gösterilecek yer [orta x, orta y, en, boy] (0-1), tam: çizim kendi zeminini taşır, pencereyi doldurur · kapak: sahnesi olmayan sayfanın resmi, bos: sahne açılışta boşsa o an gösterilecek resim
   bit: [düğme, yazısı, kaçıncı basış]: o basış kapanışı açar. Yoksa sayfa KAPI.son(sonraki iş) der.
   Kayıt: KAYIT.K.kapi[kimlik] = [tahmin (geçildiyse -1), bittiyse 1, bitiş düğmesine basış]. */
(function () {
  "use strict";
  var VERI = {
    aktarma: { ders: ["m02l03", "Oran ve tork"], sahne: "#film", odak: [0.45, 0.43, 0.5, 0.6], tam: 1,
      h: "Motora 14 dişli, yükün miline 50 dişli çark taktın. Milde ne değişir?", o: ["Tork da hız da artar", "Tork artar, hız düşer", "Tork düşer, hız artar"], d: 1, n: "Küçük dişli büyüğünü döndürünce tork artar, devir aynı oranda düşer.",
      q: { id: "m02l03q06", s: "10 dişli çark, 40 dişli çarkı döndürüyor. Çıkış torku ne olur?", o: ["Yaklaşık 4 katına çıkar", "Dörtte bire iner", "Aynı kalır"], d: 0, n: "40 bölü 10, 4 eder; birazı sürtünmeye gider. Hız ise dörtte bire iner." } },
    ariza: { ders: ["e10l01", "Kopuk yeri bul"], sahne: "#sahne", odak: [0.74, 0.45, 0.5, 0.9], tam: 1,
      h: "Motor dönüyor ama tekerlek dönmüyor. Arıza nerede?", o: ["Motorun içinde", "Robotun kodunda", "Motorla tekerlek arasında"], d: 2, n: "Motor döndüğüne göre güç de komut da geliyor. Hareket, tekerleğe giden yolda kayboluyor.",
      q: { id: "e10l01q06", s: "Motor hiç dönmüyor. İlk adımın ne olur?", o: ["Hemen yeni motor takmak", "Kablosuna ve konnektörüne bakmak", "Kodu baştan yazmak"], d: 1, n: "Bağlantıya bakmak kısa sürer. Motoru boşuna değiştirirsen arıza yerinde kalır." } },
    atolye: { ders: ["m13l03", "Önce havayı boşalt"], sahne: "canvas",
      h: "Robotun gücünü ana kesiciden kestin. Havadaki kolu ne oynatabilir?", o: ["Depodaki hava ya da kendi ağırlığı", "Hiçbir şey, elektrik yok", "Sürücünün verdiği komut"], d: 0, n: "Gücü kesmek havayı boşaltmaz, kolu da tutmaz.",
      q: { id: "m13l03q06", s: "Elektrik kesik ama depoda hava var. Kola el uzatılır mı?", o: ["Evet, elektrik yok", "Evet, eldiven takılırsa", "Hayır, önce hava boşaltılır"], d: 2, n: "Basınçlı hava, elektrik olmadan da kolu itebilir. Havayı boşalt, göstergede sıfırı gör." } },
    dedektif: { ders: ["r10l02", "Kayıtlara bak"], sahne: "canvas",
      h: "Robot durdu, kayıtta akü gerilimi dibe vurmuş. Suçlu kim?", o: ["Akü: zayıflamış olmalı", "Akım çizgisine de bakmalı", "Motorlar: çok akım çekmiş"], d: 1, n: "Bir vakada akım çok yüksekti, ötekinde akü zayıftı. İkisini akım çizgisi ayırdı.",
      q: { id: "r10l02q06", s: "Kayıtta gerilim düşmüş, akım çok yüksek. İlk şüpheli ne?", o: ["Aynı anda binen ağır yük", "Telsizin kopması", "Kirli sensör"], d: 0, n: "Yüksek akım akünün gerilimini düşürür. Akım düşükken çökseydi aküden şüphelenirdin." } },
    pano: { ders: ["e00l05", "Doğru kesici, doğru kablo"], sahne: "canvas",
      h: "İnce 18 AWG kabloya 40 A kesici taktın, motor 40 A çekiyor. Ne olur?", o: ["Kesici hemen atar", "Motor akımsız kalıp durur", "Kablo aşırı ısınır"], d: 2, n: "40 A kesici 40 A’i geçirir, atmaz. 18 AWG kablo ise en çok 20 A kesici ister.",
      q: { id: "e00l05q04", s: "12 AWG kabloya en çok kaç amperlik kesici takılır?", o: ["20 A", "40 A", "120 A"], d: 1, n: "FRC kuralında 40 A kesici en az 12 AWG kablo ister. Daha büyük kesici bu kabloyu korumaz." } },
    son10: { ders: ["e06l03", "Gerilim çökmesi"], sahne: "#alan", odak: [0.3, 0.3, 0.4, 0.5], tam: 1, bit: ["#ana", "Sonraki görev", 1],
      h: "Robot aynı anda hem kalkıyor hem atıcıyı hızlandırıyor. Akü gerilimi ne olur?", o: ["Çok düşer, motorlar kesilebilir", "Hiç değişmez", "Yükselir"], d: 0, n: "İki yüksek akım üst üste binince gerilim çöker. İşleri kaydırınca sınırın üstünde kaldı.",
      q: { id: "e06l03q06", s: "Maçın sonunda akü gerilimi çöküyor. Ne yaparsın?", o: ["Bütün işleri birlikte başlatırım", "Telsizi kapatırım", "Ağır işleri sıraya koyarım"], d: 2, n: "Yüksek akımlar üst üste binmeyince gerilim daha az düşer. Telsizin akımı motorların yanında küçüktür." } },
    pid: { ders: ["r06l02", "P: hatayla orantılı"], sahne: "#alan", odak: [0.57, 0.42, 0.4, 0.55], tam: 1, bit: ["#ana,#yan", "Sonraki görev", 2],
      h: "Ağır kolu yalnız P sürüyor. Kol sallanmayı bırakınca nerede durur?", o: ["Tam hedefte", "Hedefin altında", "Hedefin üstünde"], d: 1, n: "Hedefe yaklaşınca P’nin itmesi küçülür. Kolun ağırlığı onu aşağıda tutar.",
      q: { id: "r06l02q06", s: "Kol hedefe yaklaştıkça P’nin verdiği itme ne olur?", o: ["Büyür", "Küçülür", "Hiç değişmez"], d: 1, n: "P itmeyi hataya göre verir. Hata küçüldükçe itme de küçülür." } },
    atis: { ders: ["m12l01", "Hız ve açı"], sahne: "#poligon", odak: [0.5, 0.55, 0.8, 0.8], tam: 1, bit: ["#at", "Sıradaki görev", 3],
      h: "3 metredeki hedefe kaç ayrı yayla top sokabilirsin?", o: ["Yalnız biriyle", "Hiçbiriyle", "Hem yatık hem dik yayla"], d: 2, n: "Açı değişince hızı da ayarladın; iki yay da aynı ağza indi.",
      q: { id: "m12l01q07", s: "Top hedefin önüne düşüyor. Açıyı değiştirmeden ne yaparsın?", o: ["Volanı hızlandırırım", "Volanı yavaşlatırım", "Topu neredeyse hiç sıkıştırmam"], d: 0, n: "Hızlı çıkan top daha uzağa gider. Çok az sıkıştırınca top kayar ve yavaş çıkar." } },
    cekis: { ders: ["m03l03", "Sürtünme"], sahne: "#alan", odak: [0.55, 0.5, 0.45, 0.5], tam: 1, bit: ["#ana,#yan", "Sonraki tur", 2],
      h: "Robotun hızı iki katına çıktı. Fren yolu ne olur?", o: ["4 katına çıkar", "2 katına çıkar", "Aynı kalır"], d: 0, n: "Fren yolu hızın karesiyle büyür: hız 2 katıysa yol 4 katı.",
      q: { id: "m03l03q06", s: "Kaygan zeminde fren yolu neden uzar?", o: ["Robot orada daha ağırdır", "Tekerlek zemini daha az tutar", "Motor orada daha güçlüdür"], d: 1, n: "Robotu tekerlekle zemin arasındaki sürtünme durdurur. O azalınca durmak uzun sürer." } },
    tezgah: { ders: ["m11l01", "Motorun karakteri"], sahne: "#pano", odak: [0.5, 0.45, 0.8, 0.7], tam: 1, bos: "sim/tezgah/onizleme.jpg",
      h: "Büyük bir motor boşta, tam hızda dönüyor. Ne kadar akım çeker?", o: ["En yüksek akımını", "Birkaç amper", "Hiç akım çekmez"], d: 1, n: "Yük yokken motor yalnız kendini döndürür. Akım, mil zorlanınca yükselir.",
      q: { id: "m11l01q06", s: "Motorun yükü arttı, mili yavaşladı. Çektiği akım ne olur?", o: ["Azalır", "Sıfıra iner", "Artar"], d: 2, n: "Yük arttıkça motor yavaşlar ve daha çok akım çeker. En çoğunu mil durunca çeker." } },
    yapi: { ders: ["m07l01", "Yük nereden geçer?"], sahne: "#alan", odak: [0.45, 0.35, 0.5, 0.6], tam: 1, bit: ["#sina", "Sonraki", 4],
      h: "Dikdörtgen profili yatık değil, dik koydun. Ne değişir?", o: ["Hiçbir şey, ağırlığı aynı", "Daha çok sarkar", "Aynı ağırlıkla daha az sarkar"], d: 2, n: "Yükseklik artınca profil eğilmeye daha çok direnir. Gram eklemedin.",
      q: { id: "m07l01q07", s: "Yükü kolun ucundan duvara yaklaştırdın. Sarkma ne olur?", o: ["Azalır", "Artar", "Aynı kalır"], d: 0, n: "Yük duvara yaklaşınca kolu daha az büker. Ağır parça bu yüzden gövdeye yakın durur." } },
    otonom: { ders: ["r07l05", "Komutlar"], sahne: "#maket", odak: [0.35, 0.35, 0.55, 0.6], tam: 1, bit: ["#dene", "Sonraki görev", 3],
      h: "Robot yolda giderken atıcısını da hızlandırabilir mi?", o: ["Evet, ikisi ayrı parçalar", "Hayır, önce durmalı", "Yalnız sürücü isterse"], d: 0, n: "Tekerlekler ve atıcı farklı alt sistemlerdir. Komutları birlikte çalışabilir.",
      q: { id: "r07l05q03", s: "Bir komut hiç bitmeyebilir. Programa ne eklersin?", o: ["Aynı komuttan bir tane daha", "Süre sınırı", "Daha hızlı bir motor"], d: 1, n: "Süre dolunca komut kesilir, sıra ilerler. Yoksa robot o adımda takılır kalır." } },
    saha: { ders: ["m11l02", "Doğru oranı seç"], sahne: "#saha", odak: [0.6, 0.4, 0.6, 0.7], tam: 1, bit: ["#sonuc button", "", 2],
      h: "Tekerlekler kaymıyor. Dişli oranını büyütürsen robot nasıl değişir?", o: ["Hem hızlanır hem güçlenir", "Güçlü kalkar, tavan hızı düşer", "Yalnız daha hafif olur"], d: 1, n: "Oran, motorun hızını itme kuvvetine çevirir. Biri artarken öteki azalır.",
      q: { id: "m11l02q09", s: "Robotun tavan hızı düşük kalıyor. Dişli oranını ne yaparsın?", o: ["Büyütürüm", "Değiştirmem, hız orana bağlı değil", "Küçültürüm"], d: 2, n: "Oran küçülünce tekerlek daha hızlı döner. Karşılığında motorun itişi zayıflar." } },
    cizgi: { ders: ["r05l02", "Yumuşak kalkış"], sahne: "#makine", odak: [0.83, 0.5, 0.3, 0.85], tam: 1, bit: [".oynat", "Sonraki", 1],
      h: "Yükseklik çizgisi bir yerde dimdik yükseliyor. Asansör orada ne yapıyor?", o: ["Duruyor", "Yavaşça çıkıyor", "Hızla çıkıyor"], d: 2, n: "Çizgi ne kadar dikse hareket o kadar hızlıdır. Fazla dik çizgiye motor yetişemez.",
      q: { id: "r05l02q06", s: "Kalkışta tekerlek kayıyor. Hız çizgisini nasıl değiştirirsin?", o: ["Daha yavaş yükseltirim", "Daha dik yükseltirim", "Çizgiyi olduğu gibi bırakırım"], d: 0, n: "Hız yavaş artınca gereken itme küçülür. Tekerlek de zemini bırakmaz." } },
    sezon: { ders: ["pt01l03", "Plan ve gerçek"], sahne: "#sahne", odak: [0.35, 0.5, 0.55, 0.8], tam: 1, bit: ["#ilerlet", "Sonraki görev", 1],
      h: "Haftaya takımın saatinden fazla iş koydun. Sonra ne olur?", o: ["Sonraki hafta yorgun başlar", "İşler yine zamanında biter", "Takıma ek saat gelir"], d: 0, n: "Fazla mesai bir sonraki haftanın gücünden yer. İşi haftalara yaymak bunu önler.",
      q: { id: "pt01l03q06", s: "Plan ile gerçek her hafta biraz ayrışıyor. Ne yaparsın?", o: ["Planı bir daha açmam", "Her hafta karşılaştırıp düzeltirim", "Sezon sonunu beklerim"], d: 1, n: "Farkı erken gören takım kalan işi yeniden dağıtabilir. Sezon sonunda düzeltecek zaman kalmaz." } },
    kesit: { ders: ["e01l01", "Kapalı devre"], sahne: "#film", odak: [0.5, 0.5, 0.8, 0.6], tam: 1,
      h: "1 mm kalınlığındaki telden 30 A geçiyor. Elektronlar ne hızla ilerler?", o: ["Işık hızıyla", "Saniyede birkaç milimetre", "Yarış arabası kadar"], d: 1, n: "30 A’de saniyede yaklaşık 3 mm yol alırlar. Hızlı olan, onları iten etkidir.",
      q: { id: "e01l01q06", s: "Devre kapanınca lamba neden hemen yanar?", o: ["Elektronlar ışık hızıyla koşar", "Lamba elektrik biriktirir", "Teldeki elektronlar birlikte harekete geçer"], d: 2, n: "Tel baştan sona elektronla doludur. İtme hepsine çok çabuk ulaşır, elektronlar ise yavaş ilerler." } },
    afis: { ders: ["pm00l06", "İlk üç saniye"], sahne: "canvas", bit: ["button", "Kaydet", 1],
      h: "Takım numarası uzaktan okunsun. En çok hangisi işe yarar?", o: ["Daha çok renk", "Daha uzun slogan", "Büyük ve zıt renkli rakam"], d: 2, n: "Uzaktan okunmayı rakamın boyu ve zeminle farkı belirler. Süs ve yazı yer kaplar.",
      q: { id: "pm00l06q03", s: "Beyaz zeminde sarı yazı uzaktan seçilmiyor. İlk neyi değiştirirsin?", o: ["Yazı ile zemin arasındaki kontrastı", "Afişin kâğıdını", "Takımın adını"], d: 0, n: "Koyu zeminde açık, açık zeminde koyu yazı uzaktan seçilir. Sonra yazıyı büyütürsün." } },
    goz: { ders: ["m11l01", "Motorun karakteri"], kapak: "kapak/goz-karari.webp", bit: ["button", "Bitir", 1],
      q: { id: "m11l01q07", s: "Motorun durma akımı neyi anlatır?", o: ["Boşta dönerken çektiği akımı", "Mili dururken çektiği akımı", "Kablosunun taşıdığı akımı"], d: 1, n: "Mil dönemeyince motor en çok akımı çeker. Uzun sürerse motor ısınır." } },
    parca: { ders: ["c09l01", "Üç görünüş"], kapak: "kapak/hangi-parca.webp", bit: ["button", "Bitir", 1],
      q: { id: "c09l01q06", s: "Parçanın derinliğini hangi görünüş vermez?", o: ["Üstten görünüş", "Soldan görünüş", "Önden görünüş"], d: 2, n: "Önden bakınca en ve yükseklik görünür. Derinlik üstten ve yandan okunur." } },
    ittifak: { ders: ["sc00l05", "İttifak seçimi"], sahne: "canvas", odak: [0.5, 0.5, 0.55, 0.7], bit: ["button", "Sıradaki durum", 1],
      h: "İttifak ortağını seçiyorsun. Önce neye bakarsın?", o: ["Senin eksiğini kapatıyor mu", "En çok atan mı", "Sıralamada kaçıncı"], d: 0, n: "Aynı işi yapan iki robot aynı topu bekler. Eksik iş kapanınca ittifak daha çok kazanır.",
      q: { id: "sc00l05q03", s: "Atışın güçlü ama top toplayamıyorsun. Hangi ortağı seçersin?", o: ["Yerden iyi toplayanı", "Senden çok atanı", "Senin gibi yalnız atanı"], d: 0, n: "Eksik işi yapan ortak sana top getirir. İki atıcı, topsuz kalırsa ikisi de bekler." } },
    kare: { ders: ["pm00l05", "Kareyi yakala"], sahne: "canvas", bit: ["button", "Kareleri gör", 1],
      h: "Atışı tek karede anlatacaksın. Hangi anı seçersin?", o: ["Top robotun içindeyken", "Top havadayken", "Top hedefe girdikten sonra"], d: 1, n: "Top havadayken robot, top ve hedef aynı karede görünür. Ne olduğu yazısız anlaşılır.",
      q: { id: "pm00l05q03", s: "Robot karede çok küçük kaldı. İlk çözüm ne?", o: ["Sonradan parlaklığı artırmak", "Yaklaşıp kareyi doldurmak", "Üstüne uzun yazı eklemek"], d: 1, n: "Konu kareyi doldurunca göz onu hemen bulur. Sonradan büyütmek ayrıntıyı bozar." } },
    kilavuz: { ders: ["r10l03", "Belirtiden nedene"], kapak: "kapak/kilavuz.webp", bit: ["button", "Yeni arıza", 1],
      q: { id: "r10l03q06", s: "Arızayı arkadaşına anlatıyorsun. Hangi söz en yararlı?", o: ["Robot yine bozuldu", "Motor kötü görünüyor", "Sol ön motorun kablosu çıkık"], d: 2, n: "Parçanın adı, yeri ve gördüğün şey aramayı kısaltır. Yorum, nereye bakılacağını söylemez." } },
    pr: { ders: ["pm02l01", "Paylaşmadan önce"], kapak: "kapak/pr-gunu.webp", bit: ["button", "Günün özeti", 1],
      q: { id: "pm02l01q12", s: "Çocukların göründüğü fotoğrafı paylaşacaksın. Önce ne gerekir?", o: ["Velilerinin izni", "Güzel bir filtre", "Uzun bir etiket listesi"], d: 0, n: "Yayılan fotoğraf geri alınamaz. İzni paylaşmadan önce alırsın." } },
    kodla: { ders: ["r07l05", "Komutlar"], sahne: "canvas", bit: ["button", "Sonraki görev", 3],
      h: "Robotun “ilerle” ve “dön” komutlarının yerini değiştirdin. Aynı yere varır mı?", o: ["Evet, komutlar aynı", "Evet, ama daha geç", "Hayır, başka yere varır"], d: 2, n: "Robot baktığı yöne gider. Önce dönmek, gideceği yönü değiştirir.",
      q: { id: "r07l05q04", s: "Kodda ‘at’ komutu ‘dön’den önce yazılmış. Robot ne yapar?", o: ["Önce döner, sonra atar", "Dönmeden, baktığı yöne atar", "Sırayı kendisi düzeltir"], d: 1, n: "Robot komutları yazıldığı sırayla yapar. Doğru iş, yanlış sırada yanlış sonuç verir." } },
    sponsor: { ders: ["ph01l01", "Sponsor ne duymak ister?"], kapak: "kapak/sponsor.webp", bit: ["button", "Başka konu", 1],
      h: "Fırıncı robotu ilk kez görüyor. Ona nasıl anlatırsın?", o: ["Ne yaptığını sade sözle", "Teknik adlarını sayarak", "Çok gelişmiş olduğunu söyleyerek"], d: 0, n: "Sade söz gözünde canlanır. Teknik ad sorusunu artırır, övgü ise bir şey anlatmaz.",
      q: { id: "ph01l01q05", s: "Sponsor “Swerve nedir?” diye sordu. Hangisi daha iyi cevap?", o: ["Dört modüllü holonomik sürüş", "Çok gelişmiş bir sistem", "Her tekerlek ayrı yöne dönebiliyor"], d: 2, n: "Bildiği sözlerle anlatınca gözünde canlanır. Teknik ad ya da övgü bir şey göstermez." } },
    uchak: { ders: ["m11l02", "Doğru oranı seç"], sahne: "canvas", bit: ["button", "Başka üçlü dene", 1],
      h: "Robota güçlü bir parça ekledin. Robot her işte iyileşir mi?", o: ["Evet, güç her işe yarar", "Hayır, eklemenin bir bedeli olur", "Evet, yeterince denersen"], d: 1, n: "Her ek ağırlık, akım ya da yapım saati ister. Bu yüzden önce hedef seçilir.",
      q: { id: "m11l02q10", s: "Robot ağırlaştı, itme kuvveti aynı kaldı. Kalkışı nasıl değişir?", o: ["Yavaşlar", "Hızlanır", "Hiç değişmez"], d: 0, n: "Aynı kuvvet daha ağır robotu daha yavaş hızlandırır. Eklenen her parçanın bir bedeli vardır." } },
    veri: { ders: ["m11l01", "Motorun karakteri"], kapak: "kapak/veri-avi.webp", bit: ["button", "Bitir", 1],
      h: "Motor en yüksek gücünü ne zaman verir?", o: ["Mili durduğunda", "Boşta en hızlı dönerken", "Boştaki hızının yarısında"], d: 2, n: "Güç, tork ile hızın çarpımıdır. İkisi de orta değerdeyken çarpım en büyüktür.",
      q: { id: "m11l01q08", s: "Motor yüksüz dönüyor. Torku nasıldır?", o: ["En yüksek değerindedir", "Sıfıra yakındır", "Tam yarısıdır"], d: 1, n: "Yük yokken itecek bir şey de yoktur. Yük bindikçe tork artar, devir düşer." } },
    yuz: { ders: ["c07l01", "Tam ölçü yoktur"], sahne: "canvas", bit: ["button", "Bitir", 1],
      h: "Makine ortalamada tam ölçüyü tutuyor. Deliği mil kadar çizdin. 100 parçanın kaçı takılmaz?", o: ["Yarıya yakını", "Hiçbiri", "Yalnız bir ikisi"], d: 0, n: "Makine her deliği biraz farklı keser. Küçük bir boşluk payı hepsini kurtarır.",
      q: { id: "c07l01q06", s: "Yazıcı her deliği 0,2 mm dar basıyor. Ne yaparsın?", o: ["Mili 0,2 mm kalın çizerim", "Hiçbir şeyi değiştirmem", "Deliği 0,2 mm büyük çizerim"], d: 2, n: "Hep aynı yöndeki kayma ölçülüp çizime eklenir. Rastgele yayılımı ise boşlukla karşılarsın." } }
  };
  if (typeof module !== "undefined") { module.exports = VERI; return; }

  var bu = document.currentScript, id = bu.dataset.kapi, v = VERI[id], K = KAYIT.K, H = document.documentElement, az = K.az || matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (!K.kapi || typeof K.kapi !== "object") K.kapi = {};
  function yaz(t, b) { K.kapi[id] = [t, b]; KAYIT.yaz(); }
  function cal(ad) { if (window.TINI) TINI.cal(ad); } /* tini.js olmayan simülasyonlar sessiz */
  function e(ad, sinif, yazi) { var x = document.createElement(ad); if (sinif) x.className = sinif; if (yazi != null) x.textContent = yazi; return x; }
  function bag(yazi, adres) { var a = e("a", "", yazi); a.href = new URL(adres, bu.src).href; return a; }
  function isaretle(b, iyi) { b.classList.add(iyi ? "iyi" : "kotu"); b.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (iyi ? "M5 12.5l4.5 4.5L19 7.5" : "M7 7l10 10M17 7L7 17") + '"/></svg>'); }
  function siklar(l, f) { return l.map(function (o, i) { var b = e("button", "sik"); b.type = "button"; b.append(e("span", "", o)); b.onclick = function () { f(i); }; return b; }); }
  function sonucla(l, d, s) { l.forEach(function (b) { b.disabled = true; }); isaretle(l[d], true); if (s >= 0 && s !== d) isaretle(l[s], false); }
  /* sahneyi panelin boş bıraktığı yere oturtur; sayfa çizmeyi sürdürür, yalnız yeri kayar */
  function pencere(p) {
    var c = null, x = 0, y = 0, s = 1, acik = true;
    function yerles() {
      if (!acik) return; var k = document.querySelector(v.sahne);
      if (k !== c) { if (c) c.classList.remove("kapisahne"); c = k; x = y = 0; s = 1; if (c) { c.classList.add("kapisahne"); c.style.translate = c.style.scale = ""; } }
      if (c) {
        var b = c.getBoundingClientRect(), a = p.getBoundingClientRect(), W = innerWidth, V = innerHeight, yan = a.width < W - 2, o = v.odak && (yan || v.tam) ? v.odak : [0.5, 0.5, 1, 1], L = yan ? a.right : 0, G = W - L, B = yan ? V : a.top, w = b.width / s, h = b.height / s, bx = b.left - x, by = b.top - y, n;
        if (w && h && G > 0 && B > 0) {
          n = Math.min(G / (o[2] * w), B / (o[3] * h)); n = v.tam ? Math.max(n, G / w, B / h) : Math.min(n * 0.92, 1.6);
          var X = L + G / 2 - o[0] * w * n, Y = B / 2 - o[1] * h * n; if (v.tam) { X = Math.min(L, Math.max(W - w * n, X)); Y = Math.min(0, Math.max(B - h * n, Y)); }
          if (Math.abs(X - bx - x) + Math.abs(Y - by - y) + Math.abs(n - s) * w > 0.5) { x = X - bx; y = Y - by; s = n; c.style.translate = x + "px " + y + "px"; c.style.scale = s; }
        }
      }
      requestAnimationFrame(yerles);
    }
    yerles();
    return function () { acik = false; if (!c) return; if (!az) c.classList.add("doner"); c.style.translate = c.style.scale = ""; setTimeout(function () { c.classList.remove("kapisahne", "doner"); dispatchEvent(new Event("resize")); }, az ? 0 : 450); };
  }
  /* cik: kapı kapanırken altta hazırlanacak iş */
  function ekran(ad, cik, resim) {
    var p = e("dialog", "derskapi"), b = e("section"), alt = e("footer"), d = e("button", "dugme"), gitti = 0, birak = function () { }, is; p.setAttribute("aria-label", ad); d.type = "button"; alt.append(d); p.append(b);
    if (resim) { var r = e("img"); r.alt = ""; r.src = new URL(resim, bu.src).href; p.append(r); }
    function kapan() { p.close(); p.remove(); var h = document.querySelector("h1[tabindex],canvas[tabindex]"); if (h) h.focus({ preventScroll: true }); }
    d.onclick = function () { is(); }; p.oncancel = function (o) { o.preventDefault(); d.click(); };
    H.classList.add("kapida"); document.body.append(p); p.showModal(); if (v.sahne && !resim) birak = pencere(b);
    return {
      alt: alt, ikincil: function () { d.classList.add("ikinci"); }, hazir: function (yazi, sonra) { if (sonra) is = sonra; d.textContent = yazi; d.classList.remove("ikinci"); },
      koy: function (l, yazi, sonra) { b.replaceChildren.apply(b, l.concat(alt)); d.textContent = yazi; d.classList.toggle("ikinci", yazi === "Geç"); is = sonra; b.scrollTop = 0; var h = b.querySelector("h2"); h.tabIndex = -1; h.focus({ preventScroll: true }); },
      cik: function () { if (gitti) return; gitti = 1; cik(); H.classList.remove("kapida"); birak(); if (az) return kapan(); p.classList.add("gider"); setTimeout(kapan, 450); }
    };
  }

  function sor() {
    var t = -1, d = e("p", "kapineden tek"), E = ekran("Tahmin et", function () { yaz(t, 0); }, v.bos || v.kapak), l = siklar(v.o, function (i) { t = i; yaz(t, 0); cal("sec"); l.forEach(function (b, j) { b.setAttribute("aria-pressed", i === j); }); d.textContent = "Sakladık. Dene, sonunda bakarız."; E.hazir("Başla"); });
    d.setAttribute("role", "status"); E.koy([e("small", "", "Tahmin et"), e("h2", "", v.h)].concat(l, d), "Geç", E.cik);
  }
  /* f: sayfanın kendi sıradaki işi. Kapanış bir kez gelir; geldikten sonra f hemen çalışır */
  function son(f) {
    var h = K.kapi[id] || [-1, 0], t = h[0]; if (h[1]) return f(); K.biten = (Array.isArray(K.biten) ? K.biten : []).concat(id); /* sirada.js okur */ yaz(t, 1); var E = ekran("Kapanış", f, v.kapak);
    /* asıl yol büyük düğme, oyunda kalmak ikincil */
    function yol() { var s = bag("Sıradaki", "index.html#siradaki"); s.className = "dugme"; E.ikincil(); E.alt.append(s, bag("Dersi: " + v.ders[1], "ders.html#" + v.ders[0])); }
    function kanitla() {
      var n = e("p", "kapineden"), l = siklar(v.q.o, function (i) {
        var ok = i === v.q.d; sonucla(l, v.q.d, i); cal(ok ? "dogru" : "yanlis"); KAYIT.cevap(v.q.id, ok); n.append(e("b", "", ok ? "Doğru. " : "Bu sefer olmadı. "), v.q.n); if (!ok) n.append(" Tekrar’da yine soracağız.");
        E.hazir("Oyunda kal", E.cik); yol(); E.alt.scrollIntoView({ block: "end", behavior: az ? "auto" : "smooth" });
      });
      n.setAttribute("role", "status"); E.koy([e("small", "", "Bir soru"), e("h2", "", v.q.s)].concat(l, n), "Geç", function () { E.koy([e("small", "", "Bitti"), e("h2", "", "Yola devam edelim mi?")], "Oyunda kal", E.cik); yol(); });
    }
    if (!v.h) return kanitla();
    var l = siklar(v.o), n = e("p", "kapineden"); sonucla(l, v.d, t); n.append(e("b", "", t === v.d ? "Doğru bildin. " : t < 0 ? "Cevap bu. " : "Öyle olmadı. "), v.n);
    E.koy([e("small", "", "Tahminine dön"), e("h2", "", v.h)].concat(l, n), "Devam", kanitla);
  }
  window.KAPI = { son: son };
  if (v.bit) addEventListener("click", function (o) {
    var b = o.target.closest(v.bit[0]), h = K.kapi[id] || [-1, 0]; if (h[1] || !b || v.bit[1] && b.textContent.replace(/\s+/g, " ").trim() !== v.bit[1]) return;
    h[2] = (h[2] || 0) + 1; K.kapi[id] = h; if (h[2] < v.bit[2]) return KAYIT.yaz(); o.preventDefault(); o.stopImmediatePropagation(); son(function () { b.click(); });
  }, true);
  if (v.h && !K.kapi[id]) sor();
})();
