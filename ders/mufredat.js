/* Müfredat: 247 dersten elenmiş ders listesi. veri.js'ten sonra yüklenir, OYUN.yollar'ı yeniden kurar.
   Ders: [kimlik, ad, merak sorusu]. Eski kimlik kalan derste korunur (ilerleme kaybolmaz); çıkan derslerin soruları OYUN.havuz'da durur. */
(function () {
  "use strict";
  var M = {
    mechanics: [
      ["m00", "Robotu tanı", [["m00l01", "Robotun iskeleti", "Çarpan robot neden dağılmaz?"], ["m00l02", "Dönen parçalar", "Motorun dönüşü tekerleğe nasıl gider?"], ["m00l04", "Topun yolculuğu", "Top yerden hedefe hangi parçalardan geçer?"]]],
      ["m01", "Kuvvet ve tork", [["m01l02", "Kuvvetler toplanır", "İki robot iterse kim kazanır?"], ["m01l03", "Kol uzadıkça", "Aynı motor uzun kolu neden kaldıramaz?"]]],
      ["m02", "Dişliler", [["m02l01", "Dişliler nasıl döner?", "Üç dişliden sonuncusu hangi yöne döner?"], ["m02l02", "Oran ve hız", "6000 tur atan motor tekerleği neden 6000 döndürmez?"], ["m02l03", "Oran ve tork", "Yavaşlayan mil neden güçlenir?"], ["m02l04", "İki kademe", "40 kat yavaşlatmak için dev dişli mi gerek?"], ["m02k1", "Robotu kurtar", "Rampada kalan robotu nasıl çıkarırsın?"]]],
      ["m05", "Kayış ve zincir", [["m05l01", "Triger kayışı", "Kayış neden kaymaz?"], ["m05l03", "Zincir", "Gevşek zincir ne yapar?"], ["m05l04", "Hangisini seçersin?", "Dişli mi, kayış mı, zincir mi?"]]],
      ["m04", "Mil ve rulman", [["m04l02", "Rulman", "Mil plakaya sürtmeden nasıl döner?"], ["m04l03", "İki yerden tut", "Tek yerden tutulan mil neden eğilir?"], ["m04l04", "Mil kaçmasın", "Mili yerinde ne tutar?"]]],
      ["m03", "Denge ve çekiş", [["m03l02", "Devrilme", "Robot neden asansörü açıkken devrilir?"], ["m03l03", "Sürtünme", "Güçlü motor neden yerinde patinaj yapar?"]]],
      ["m11", "Motor ve sürüş", [["m11l01", "Motorun karakteri", "Motor en güçlü ne zaman, en hızlı ne zaman?"], ["m11l02", "Doğru oranı seç", "Hızlı robot neden yarışı kaybedebilir?"], ["m11l03", "Tank mı, swerve mü?", "Yana kaymak ne kazandırır?"], ["m11l04", "Swerve modülünün içi", "Bir tekerleğe neden iki motor?"]]],
      ["m07", "Sağlam yapı", [["m07l01", "Yük nereden geçer?", "Kuvvet şasinin içinde nereye gider?"], ["m07l03", "Üçgen neden sağlam?", "Kare çerçeve neden yamulur?"], ["m07l04", "Cıvata nasıl tutar?", "Cıvatayı sıkmak neden kesilmeyi önler?"], ["m07l05", "Deliği doğru yere del", "Matkap neden parçayı elinden kapar?", 1]]],
      ["m08", "Toplayıcı", [["m08l01", "Topu yakala", "Tekerlek toptan hızlı mı dönmeli?"], ["m08l02", "Sıkıştırma", "Topu ne kadar ezmeli?"], ["m08l05", "Önce kartonla dene", "Metal kesmeden ne öğrenebilirsin?", 1]]],
      ["m09", "Kaldırma ve tırmanma", [["m09l02", "Kademeli asansör", "Asansör kendi boyunun iki katına nasıl çıkar?"], ["m09l04", "Kol ve boşluk", "Kolun ucu neden sallanır?"], ["m09l05", "Tırmanma", "Güç kesilince robot neden düşmez?"]]],
      ["m12", "Atıcı", [["m12l01", "Hız ve açı", "Aynı hedefe kaç farklı atış var?"], ["m12l02", "Topu kavra", "Top neden dönerek çıkar?"], ["m12l03", "Seri atış", "İkinci top neden kısa düşer?"]]],
      ["m10", "Test ve bakım", [["m10l01", "Tek şeyi değiştir", "İki ayarı birden değiştirirsen ne öğrenirsin?"], ["m10l03", "Maç arası 8 dakika", "Önce neye bakarsın?"]]]
    ],
    cad: [
      ["c00", "CAD’e giriş", [["c00l01", "Önce ekranda kır", "Robotu neden önce bilgisayarda kurarız?"], ["c00l04", "Parça nasıl doğar?", "Bu parçayı hangi makine keser?"]]],
      ["c01", "Eskiz", [["c01l01", "Çizgiden parçaya", "İlk çizgiyi nereye çizersin?"], ["c01l03", "Kısıtlar", "Eskiz neden kendi kendine bozulur?"]]],
      ["c02", "Katı model", [["c02l01", "Uzat ve kes", "Kutu profil kaç hamlede çıkar?"], ["c02l03", "Tek sayıyla değiştir", "Tekerlek büyüyünce bütün robot kendini düzeltir mi?"], ["c06l02", "Tekrarlama", "Kırk deliği tek tek mi çizersin?"]]],
      ["c05", "Ana eskiz", [["c05l04", "Robot tek eskizden doğar", "Tasarıma hangi parçadan başlanır?"]]],
      ["c03", "Montaj", [["c03l01", "Parçaları eşle", "Tekerlek döner, plaka neden dönmez?"], ["c08l03", "Hareket hacmi", "Kol inerken neye çarpar?"]]],
      ["c07", "Boşluk ve tolerans", [["c07l01", "Tam ölçü yoktur", "10 mm’lik delik gerçekten 10 mm mi?"], ["c07l02", "Sıkı mı, boş mu?", "Rulman yuvasına neden elle girmez?"]]],
      ["c09", "Teknik resim", [["c09l01", "Üç görünüş", "Önden kare görünen parça küp mü?"], ["c09l02", "Kesit", "İçini görmeden nasıl anlatırsın?"]]],
      ["c11", "Üretim", [["c11l01", "Takım oraya giremez", "Köşeler neden yuvarlak çıkar?"], ["c11l03", "Doğru dosyayı gönder", "Lazere hangi dosya gider?"], ["c11l05", "3B baskının yönü", "Aynı parça neden yan basınca kırılmaz?"]]]
    ],
    electronics: [
      ["e00", "Gücün yolu", [["e00l01", "Aküden motora", "Akım motora varana kadar nerelerden geçer?"], ["e00l02", "Beyin ve ağ", "Motor ne yapacağını nereden bilir?"], ["e00l06", "Atölyede güvenli çalış", "Güç kesikken robot neden hâlâ tehlikeli?", 1]]],
      ["e01", "Devrenin dili", [["e01l01", "Kapalı devre", "Tek kablo neden yetmez?"], ["e01l03", "Gerilim, akım, direnç", "Direnç iki katına çıkarsa akım ne olur?"]]],
      ["e02", "Bağlantı ve güç", [["e02l02", "Yan yana, art arda", "Bir motor sökülünce öbürü neden durmaz?"], ["e02l03", "Güç ve ısı", "Kablo neden ısınır?"], ["e08l01", "Motoru kısmak", "Motor sürücü gerilimi nasıl azaltır?"]]],
      ["e04", "Koruma", [["e00l05", "Doğru kesici, doğru kablo", "Kesici motoru mu korur, kabloyu mu?"], ["e06l05", "Akım sınırı", "Motoru kısınca robot neden hızlanır?"]]],
      ["e06", "Akü zorlanınca", [["e06l01", "Akünün içindeki direnç", "12 volt neden 8 volta düşer?"], ["e06l03", "Gerilim çökmesi", "Robot maçın ortasında neden sustu?"], ["e06l02", "Kablo da harcar", "Uzun ince kablo ne çalar?"], ["e06l06", "Aküyü taşı, şarj et, seç", "Dört dolu aküden hangisi maça gider?", 1]]],
      ["e03", "Ölç", [["e03l01", "Gerilimi ölç", "Uçları nereye değdirirsin?"], ["e03l02", "Süreklilik", "Kablo sağlam mı, kopuk mu?"]]],
      ["m13", "Pnömatik", [["m13l01", "Havanın yolu", "120 psi neden 60’a iner?"], ["m13l02", "Silindirin gücü", "Kalın silindir neden güçlü ama aç?"], ["m13l03", "Önce havayı boşalt", "Kapalı robot neden hâlâ tehlikeli?"]]],
      ["e10", "Arızayı bul", [["e10l01", "Kopuk yeri bul", "Yolu nereden ölçmeye başlarsın?"], ["e10l05", "CAN hattı", "Bir kablo kopunca neden altı cihaz susar?"], ["e10l06", "Sağlam bağlantı", "İyi sıkılmış uç nasıl anlaşılır?"]]]
    ],
    robotics: [
      ["r00", "Kod robotta", [["r01l01", "Robotun döngüsü", "Robot saniyede kaç kez düşünür?"], ["r00l01", "Robotun duyuları", "Robot nerede olduğunu nasıl hisseder?"], ["r02l01", "Motor komutu", "0,5 komutu yarım hız mı demek?"]]],
      ["r02", "Sürmek", [["r02l02", "Koldan tekerleğe", "Kolu yana itince hangi taraf hızlanır?"], ["r08l01", "Sahaya göre sür", "Robot sana dönükken ileri neresi?"], ["r05l02", "Yumuşak kalkış", "Gaza birden basınca ne olur?"]]],
      ["r03", "Geri besleme", [["r03l01", "Hata: hedef eksi ölçüm", "Robot hedefe yaklaştığını nasıl anlar?"], ["r06l02", "P: hatayla orantılı", "Yay gibi davranan motor nerede durur?"], ["r06l05", "D: frene erken bas", "Kol neden hedefi geçip geri döner?"], ["r06l06", "İleri besleme", "Hatayı beklemeden komut verilir mi?"]]],
      ["r04", "Güvenilir ölçüm", [["r04l01", "Sıfırı bul", "Asansör açılışta kaçıncı katta?"], ["r04l03", "Gürültüyü süz", "Sensör titriyor, robot da titremeli mi?"], ["r03l02", "Eşikte titreme", "Bekçi motor neden sürekli açılıp kapanır?"], ["r05l03", "Yazılım sınırı", "Kol kendini kırmadan nasıl durur?"]]],
      ["r07", "Karar vermek", [["r02l03", "Durum makinesi", "Robot şu an ne yaptığını bilir mi?"], ["r07l05", "Komutlar", "Hem sürüp hem nasıl toplar?"], ["r07l03", "Ya hiç gelmezse?", "Sensör bozulursa robot sonsuza kadar bekler mi?"]]],
      ["r08", "Neredeyim?", [["r08l02", "Tekerlekten mesafe", "Tekerlek 10 tur attı, robot kaç metre gitti?"], ["r08l03", "Odometri", "Gözü kapalı yürüyen robot ne kadar şaşar?"], ["r08l05", "AprilTag", "Duvardaki kare robota ne söyler?"]]],
      ["r09", "Otonom", [["r09l01", "Yol ve robotun eni", "Merkez geçti, robot neden çarptı?"], ["r09l02", "Rutini seç", "En çok puan mı, en sağlam puan mı?"]]],
      ["r10", "Kanıtla tanı", [["r10l02", "Kayıtlara bak", "O anda ne oldu?"], ["r10l03", "Belirtiden nedene", "Robot sola çekiyor. Kod mu, mekanik mi?"]]]
    ],
    strategy: [
      ["pt00", "Oyunu anla", [["pt00l05", "Bir FRC maçı", "Maç başlayınca robotlar ne yapıyor?"], ["pt00l06", "Kuraldan robota", "Kılavuzu okuyunca ilk ne çizilir?"], ["pt00l08", "Neyi yapmayacağız?", "Her işi yapan robot neden yetişmez?", 1], ["pt00l01", "Sahadaki roller", "Üç robot aynı işi yaparsa ne olur?"], ["pt00l09", "Kısa komut", "Koç bağırırken robot kaç metre gider?", 1], ["pt00l07", "Teknik kontrol", "Bitmiş robot neden sahaya alınmaz?", 1], ["pt00l02", "Turnuva günü", "Pitte kim ne yapar?"]]],
      ["sc00", "Gözlem ve seçim", [["sc00l02", "Maçta ne yazılır?", "Altı robotu tek kişi izleyebilir mi?"], ["sc00l03", "Sayıları oku", "Ortalaması yüksek takım daha mı iyi?"], ["sc00l06", "Sıralama puanı", "Kaybeden takım nasıl öne geçer?"], ["sc00l04", "Maç planı", "Rakibi görünce plan nasıl değişir?"], ["sc00l05", "İttifak seçimi", "İlk seçimde en iyi robotu mu alırsın?"]]],
      ["sc01", "Scout kaydını tut", [["sc01l01", "Kaydı kim görür?", "Sayıları herkes değiştirebilirse?"], ["sc01l02", "Gördüğünü yaz", "Göremediğin tırmanışa ne yazarsın?"], ["sc01l03", "İnternet yoksa", "Kaydettiğin maç nereye gider?"], ["sc01l04", "Listeyi kur", "En çok atan neden birinci değil?"]]]
    ],
    media: [
      ["pm01", "Takımın yüzü", [["pm01l01", "Kimliği tanı", "Uzaktan bakan takımını tanır mı?"], ["pm01l02", "Marka kuralı", "Beş kişi aynı afişi nasıl yapar?"]]],
      ["pm00", "Sezonu anlat", [["pm00l02", "Hikâyeyi kur", "Çalışan robot mu ilginç, çalışmayan mı?"], ["pm00l05", "Kareyi yakala", "Maç fotoğrafı neden bulanık çıkar?"], ["pm00l06", "İlk üç saniye", "İzleyen videonda neden kalsın?"]]],
      ["pm02", "Güvenli paylaşım", [["pm02l01", "Paylaşmadan önce", "Bu fotoğrafı paylaşabilir misin?"], ["pm02l04", "Ölç ve uyarla", "Çok beğeni alan gönderi işe yaradı mı?"]]]
    ],
    "public-relations": [
      ["ph01", "Sponsora git", [["ph01l01", "Sponsor ne duymak ister?", "Para istemeden önce ne söylersin?"], ["ph01l02", "İlk e-posta", "Hangi e-posta cevap alır?"], ["ph01l03", "Takip", "Cevap gelmedi. Bitti mi?"]]],
      ["ph02", "Karşılığını ver", [["ph02l01", "Kademeler", "Büyük katkı ne kazanır?"], ["ph02l02", "Formadaki yer", "On logo bir formaya nasıl sığar?"], ["ph02l04", "Teşekkür", "Destek geldi. Sponsora ne yazarsın?", 1]]],
      ["pt01", "Bütçe", [["pt01l01", "Bütçeyi yaz", "Sezon en çok neye harcar?"], ["pt01l03", "Plan ve gerçek", "Mart’ta para biterse ne kesilir?"]]],
      ["pt02", "Güven", [["pt02l03", "Her kuruş görünür", "Sponsor “param nereye gitti” derse?"]]]
    ],
    outreach: [
      ["po00", "Neden ulaşırız?", [["po00l01", "FIRST ailesi", "Kaç yaşında başlanır?"], ["po00l03", "Duyarlı profesyonellik", "Rakibine yedek parça verir misin?"], ["po00l05", "İlk etkinliğin", "Bir okula gidiyorsun. Çantada ne var?"]]],
      ["po01", "Etkiyi göster", [["po01l01", "Etkinlik mi, etki mi?", "Yüz kişi geldi. Ne değişti?"], ["po01l04", "Sayıyı doğru anlat", "Bu grafik yalan mı söylüyor?"]]],
      ["po02", "Dinle ve düzelt", [["po02l02", "Soruyu iyi sor", "“Beğendin mi?” neden kötü soru?"], ["po02l03", "Kaçı geri geldi?", "İlk gün 40, son gün 12. Nerede kaybettik?"]]]
    ],
    "award-writing": [
      ["pa01", "Doğru ödül", [["pa00l01", "Ödül haritası", "Hangi ödül neyi görür?"], ["pa01l01", "Impact Ödülü", "En büyük ödül neden robota verilmez?"], ["pa01l04", "Hikâyene uyan ödül", "Takımın hangi ödüle yakışır?"]]],
      ["pa03", "Başvuruyu yaz", [["pa03l02", "Kısalt, kanıtı koru", "4.000 karakterden ne atılır?"], ["pa03l03", "Her iddiaya kanıt", "“Çok çalıştık” neden yetmez?"]]],
      ["pa00", "Jüri karşısında", [["pa00l05", "Jüri görüşmesi", "İlk cümlen ne olmalı?"]]]
    ]
  };
  var O = window.OYUN, havuz = {}, eski = {};
  O.yollar.forEach(function (y) { y.u.forEach(function (u) { u.d.forEach(function (d) { eski[d.id] = d; d.q.forEach(function (q) { havuz[q.id] = q; q.alan = y.id; }); }); }); });
  O.havuz = havuz;
  /* ek: sonradan eklenen ders. Listede, sıradaki derste ve toplamda vardır; ünitenin bitmesi için gerekmez, yoksa üniteyi önceden bitirenin parçası yeniden örtülür */
  O.yollar.forEach(function (y) {
    y.u = M[y.id].map(function (u) { return { id: u[0], ad: u[1], d: u[2].map(function (d) { var e = eski[d[0]] || {}; return { id: d[0], ad: d[1], merak: d[2], ek: d[3], q: e.q || [], adres: e.adres || "ders.html#" + d[0] }; }) }; });
  });
  /* sadeleşen ve yeni sorular (ders/soru-<alan>.js) */
  window.SORU = function (id, s) { var q = havuz[id] = havuz[id] || { id: id }; if (!q.alan) O.yollar.forEach(function (y) { y.u.forEach(function (u) { u.d.forEach(function (d) { if (id.indexOf(d.id) === 0) q.alan = y.id; }); }); }); for (var k in s) q[k] = s[k]; };
  /* yeni başlayanın yolu: alanlardan seçilmiş on ders */
  O.rota = ["pt00l05", "m00l04", "m02l01", "m11l03", "e00l01", "r01l01", "c00l01", "sc00l02", "po00l03", "pa01l01"];
})();
