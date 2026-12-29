/* Outreach dersleri. Biçim: ders/BICIM.md, modeller: ders/sahne-outreach.md */
DERS("po00l01", { s: ["aile", "masa"], a: [
  { tur: "tahmin", h: "13 yaşındaki kardeşin hangisine henüz katılamaz?", t: "FIRST, bu üç robot programını yürüten kurum.", o: ["LEGO League", "Tech Challenge", "Robotics Competition"], d: 2, ayar: { yas: 13 }, n: "13 yaşında iki program açık. Robotics Competition (FRC) 14’te açılıyor.", i: "LEGO League yaşları ülkeye ve bölüme göre değişir; cetvel kaba gösterim.", y: 27 },
  { tur: "dene", h: "Cetveli FRC’nin açıldığı yaşa getir.", t: "Kaydır ya da cetveldeki işareti sürükle.", c: [{ id: "yas", ad: "Yaş", min: 4, max: 18, adim: 1, ilk: 4 }], hedef: { k: "program", v: "Robotics Competition" }, iste: "FRC’nin robotu da ışıklansın.", n: "14 yaşında üçüncü program da açıldı.", ip: "FRC lise çağı içindir. Yaşı büyüt, hangi programların açıldığını izle." },
  { tur: "bul", h: "Yalnız 14 yaş ve üstüne açık programın robotuna dokun.", p: "frc", ad: { lego: "LEGO League robotu", tech: "Tech Challenge robotu", frc: "Robotics Competition robotu", cetvel: "yaş cetveli" }, n: "Üçünün en büyüğü FRC robotu." },
  { tur: "sirala", h: "Programları başlama yaşına göre diz.", o: ["LEGO League", "Tech Challenge", "Robotics Competition"], n: "Önce LEGO League, sonra Tech Challenge, sonra FRC." },
  { tur: "kural", h: "Üç kapı", kiyas: [["LEGO League", "En küçük yaşlar"], ["Tech Challenge", "12–18 yaş"], ["Robotics Competition", "14–18 yaş"]], i: "Kaynak: firstinspires.org, program sayfası.", y: 27 }
], k: ["po00l01q02", "po00l01q03"], cep: "Küçükler LEGO League, sonra Tech Challenge ve FRC." });

DERS("po00l03", { s: ["yedek", "saha"], a: [
  { tur: "tahmin", h: "Komşunun motoru yandı, sıradaki maçta ortağın. Vermezsen?", t: "İttifak, maçta birlikte oynayan üç takım.", o: ["İttifakın 2 robotla oynar", "Maç ertelenir", "Seni hiç etkilemez"], d: 0, ayar: { mac: 2 }, n: "Komşun sahaya çıkamadı, eksik kalan senin ittifakın oldu." },
  { tur: "dene", h: "İttifakın sahaya 3 robotla çıksın.", basla: { mac: 2 }, c: [{ id: "ver", ad: "Yedek motor", sec: [[0, "Bende kalsın"], [1, "Ver"]], ilk: 0 }], hedef: { k: "sen", en: 3, cok: 3, b: "robot", h: 0 }, n: "Bir yedeğini verdin, kutunda hâlâ 2 motor var.", ip: "Ortağın çıkamazsa ittifakın eksik kalır. Kutundaki yedeğe bak." },
  { tur: "tahmin", h: "Komşun bu kez rakibin. Verirsen ne olur?", basla: { mac: 1 }, o: ["Rakip 3 robotla oynar", "Rakip yine 2 robot kalır", "Senin robotun çıkamaz"], d: 0, ayar: { ver: 1 }, n: "Rakibin tam kadro çıktı. Maçın zorlaştı ama adil oynandı." },
  { tur: "bul", h: "Yardım edebilmeni sağlayan şeye dokun.", p: "kutu", ad: { kutu: "yedek parça kutusu", tezgah: "komşunun tezgâhı", sen: "senin robotun" }, n: "Düzenli tutulan yedek kutusu, zor anda paylaşacak parça demek." },
  { tur: "kural", h: "FIRST’ün beklediği iki tavır", kiyas: [["Duyarlı Profesyonellik", "Sıkı yarışırken saygılı ve yardımsever olmak"], ["İş birlikçi rekabet", "Rakibe yardım edip yine kazanmaya oynamak"]], i: "Bir parça vermek mentorluk sayılmaz; mentorluk düzenli ve süren yardım ister.", y: 27 }
], k: ["po00l03q06", "po00l03q07"], cep: "Rakibine yardım et, sonra sahada onu yenmeye çalış." });

DERS("po00l05", { s: ["canta", "masa"], a: [
  { tur: "dene", h: "Çanta hazır, deneme en az 15 dk olsun.", t: "Deneme seti, öğrencinin kurduğu düzenek.", basla: { gozluk: 1 }, c: [{ id: "kit", ad: "Deneme seti", min: 0, max: 5, adim: 1, ilk: 1 }, { id: "robot", ad: "Robot", sec: [[1, "Götür"], [0, "Bırak"]], ilk: 1 }, { id: "defter", ad: "Not defteri", sec: [[0, "Yok"], [1, "Var"]], ilk: 0 }], hedef: { k: "durum", v: "hazır", ve: { k: "elde", en: 15, cok: 20 } }, iste: "Herkese en az 15 dakika düşsün.", n: "Setler, gözlük ve defter sığdı. Robot bu kez evde.", ip: "Robot yer tutar. Setlere yer aç, defteri koy." },
  { tur: "tahmin", h: "Robotu bırakıp 5 deneme seti götürürsek?", t: "Etkinlikte 30 öğrenci ve 40 dakika var.", o: ["3 dakikada kalır", "6 dakikaya çıkar", "20 dakikaya çıkar"], d: 2, ayar: { robot: 0, kit: 5 }, n: "3 dakikadan 20 dakikaya: aynı anda 15 öğrenci deniyor.", i: "Sayılar örnek; robot gösterisi 10 dk sayıldı." },
  { tur: "bul", h: "Kaç kişi geldiğini yazacağın şeye dokun.", basla: { robot: 0, kit: 4, gozluk: 1, defter: 1 }, p: "defter", ad: { set: "deneme seti", robot: "robot", gozluk: "gözlük", defter: "not defteri", ogrenci: "öğrenci tahtası" }, n: "Sayıyı ve görüşleri etkinlik biterken yazmazsan unutulur." },
  { tur: "tahmin", h: "Setleri evde unutursak öğrenciler ne yapar?", o: ["Yalnız izler", "Yine kendileri dener"], d: 0, ayar: { kit: 0 }, n: "Gösteri merak uyandırır ama elle denemenin yerini tutmaz." },
  { tur: "kural", h: "Çantayı kişiye ve süreye göre kur", kiyas: [["Deneme seti", "Az kişiye bir set"], ["Gözlük", "Alet olan yerde göz korunur"], ["Defter", "Sayı, okul, görüşler"]] }
], k: ["po00l05q01", "po00l05q02", "po00l05q03"], cep: "Çantayı her öğrencinin eli değecek şekilde hazırla." });

DERS("po01l01", { s: ["etki", "masa"], a: [
  { tur: "tahmin", h: "Gösteri de atölye de 100 kişi. İlgi hangisinde artar?", t: "Atölyede katılan kendisi yapar. Toplar ilgi puanlarını gösterir.", o: ["Gösteride", "Atölyede", "İkisinde aynı"], d: 1, ayar: { tur: "atolye", an: 1 }, n: "Atölyede ortalama 2,8’den 3,7’ye çıktı.", i: "Puanlar ve anket cevapları örnek; ilgi 1 ile 5 arasında." },
  { tur: "dene", h: "İlgiyi en az 0,8 puan artır.", c: [{ id: "tur", ad: "Etkinlik", sec: [["gosteri", "Gösteri"], ["atolye", "Atölye"]], ilk: "gosteri" }, { id: "an", ad: "Ölçüm", sec: [[0, "Önce"], [1, "Sonra"]], ilk: 0 }], hedef: { k: "degisim", en: 0.8, cok: 1, b: "puan", h: 1 }, n: "Gösteri ortalamayı 0,1 oynatıyor, atölye 0,9 artırıyor.", ip: "Eliyle yapan daha çok etkilenir. Değişim için etkinlik bitince de ölç." },
  { tur: "tahmin", h: "Önceden ölçmediysen sonraki puan neyi gösterir?", basla: { on: 0, tur: "atolye" }, o: ["Ne kadar arttığını", "Kaç kişiye ulaştığını", "Yalnız o günkü durumu"], d: 2, ayar: { an: 1 }, n: "Öncesi yoksa değişim bilinmez. Anketi iki kez yap." },
  { tur: "sirala", h: "Rapor cümlelerini zayıftan güçlüye diz.", o: ["Atölye yaptık", "Atölyeye 100 kişi katıldı", "İlgi puanı 2,8’den 3,7’ye çıktı"], n: "Jüri ve sponsor en çok neyin değiştiğine bakar." },
  { tur: "kural", h: "Üç ayrı şey", kiyas: [["Etkinlik", "Ne yaptın"], ["Erişim", "Kaç kişiye, kaç okula"], ["Etki", "Onlarda ne değişti"]] }
], k: ["po01l01q01", "po01l01q02", "po01l01q05"], cep: "Kişi sayısı erişimdir; etki, önceyle sonranın farkıdır." });

DERS("po01l04", { s: ["grafik", "pano"], a: [
  { tur: "tahmin", h: "2026 sütunu iki kattan uzun. Giriş iki katına mı çıktı?", t: "Giriş, kapıdan her geçişin sayılması.", o: ["Evet, iki katına", "Yarısı kadar arttı", "Çok az arttı"], d: 2, ayar: { taban: 0 }, n: "96’dan 104’e: yalnız 1,08 kat. 90’dan başlayan eksen farkı büyüttü.", i: "Sayılar örnek." },
  { tur: "dene", h: "Şimdi sen yanılt: farkı 2 kattan büyük göster.", t: "Sayılara dokunma, yalnız eksenin başını değiştir.", basla: { taban: 0 }, c: [{ id: "taban", ad: "Eksenin başı", min: 0, max: 90, adim: 5, ilk: 0 }], hedef: { k: "gorunen", en: 2, cok: 2.5, b: "kat", h: 2 }, n: "Aynı sayılar 2,33 kat gibi göründü. Yanıltan eksendi.", ip: "Eksen yukarıdan başlarsa küçük fark büyük görünür. Başlangıcı kaydır." },
  { tur: "tahmin", h: "Giriş yerine farklı kişileri sayarsak 2026 ne olur?", basla: { taban: 0 }, o: ["Yine biraz artar", "Aynı kalır", "Azalır"], d: 2, ayar: { say: "kisi" }, n: "80 kişiden 62’ye düştü. Daha az kişi daha sık gelmiş." },
  { tur: "bul", h: "Farkı şişiren ayar parçasına dokun.", p: "eksen", ad: { eksen: "eksenin başı", sutun25: "2025 sütunu", sutun26: "2026 sütunu" }, n: "Sütun grafiğinde önce eksenin nereden başladığına bak." },
  { tur: "kural", h: "Dürüst sayı", kiyas: [["Eksen", "Sütun grafiği sıfırdan başlar"], ["Birim", "Giriş mi, farklı kişi mi, yaz"], ["Kaynak", "Kim, nasıl saydı"]] }
], k: ["po01l04q01", "po01l04q03", "po01l04q05"], cep: "Ekseni sıfırdan başlat, neyi kimin saydığını yaz." });

DERS("po02l02", { s: ["anket", "masa"], a: [
  { tur: "tahmin", h: "“Beğendin mi?”ye 22 evet. Kaçı zorlandı?", t: "Aynı 24 öğrenciye bu kez nerede zorlandığını soruyoruz.", o: ["Hiçbiri", "2 öğrenci", "11 öğrenci"], d: 2, ayar: { soru: "zorluk" }, n: "24 öğrencinin 11’i kabloda zorlanmış. İlk soru bunu sakladı.", i: "Cevaplar örnek." },
  { tur: "dene", h: "Düzeltilecek yeri gösteren soruyu seç.", c: [{ id: "soru", ad: "Soru", sec: [["begeni", "Beğeni"], ["puan", "Puan"], ["zorluk", "Zorluk"]], ilk: "begeni" }], hedef: { k: "ipucu", v: "kablo bağlama" }, iste: "Cevaplar düzeltilecek yeri göstersin.", n: "Zorluğu sorunca neyi değiştireceğin ortaya çıktı.", ip: "Düzeltmek için memnuniyeti değil, öğrencinin takıldığı yeri sor." },
  { tur: "bul", h: "En çok takılınan yerin etiketine dokun.", basla: { soru: "zorluk" }, p: "kablo", ad: { soru: "soru levhası", kablo: "kablo bölmesi" }, n: "Sonraki atölyede ilk bakılacak yer kablolar." },
  { tur: "tahmin", h: "Kablo renklerini etiketleyip aynısını sorarsak?", basla: { soru: "zorluk" }, o: ["Yaklaşık 2’ye iner", "11’de kalır", "Yalnız 1 azalır"], d: 0, ayar: { duzelt: 1 }, n: "11’den 2’ye indi. Aynı soruyu sorduğun için farkı görebildin." },
  { tur: "kural", h: "Soru neyi öğrenmek istediğini belirler", kiyas: [["Beğeni", "Memnun mu"], ["Puan", "Ne kadar memnun"], ["Zorluk", "Neyi değiştirmelisin"]] }
], k: ["po02l02q01", "po02l02q02", "po02l02q04"], cep: "“Nerede zorlandın?” neyi düzelteceğini gösterir." });

DERS("po02l03", { s: ["devam", "masa"], a: [
  { tur: "bul", h: "Bir önceki haftaya göre en çok öğrenci ne zaman kayboldu?", p: "hafta4", ad: { hafta1: "1. hafta", hafta2: "2. hafta", hafta3: "3. hafta", hafta4: "4. hafta", hafta5: "5. hafta", hafta6: "6. hafta" }, n: "Bir haftada 16 kişi gitti. O hafta ne değiştiğine bak." },
  { tur: "tahmin", h: "İlk hafta 40 öğrenci geldi. 4. haftada kaçı döndü?", t: "Devam oranı, ilk gelenlerin yüzde kaçının hâlâ geldiği.", o: ["36", "20", "40"], d: 1, ayar: { hafta: 4 }, n: "20 kişi döndü, oran %50. O hafta saat cumaya alınmıştı.", i: "Sayılar örnek." },
  { tur: "dene", h: "4. haftada oranı %80’in üstüne çıkar.", basla: { hafta: 4 }, c: [{ id: "saat", ad: "4. haftadan", sec: [[0, "Cuma 19.00"], [1, "Çarş. 16.00"]], ilk: 0 }], hedef: { k: "oran", en: 80, cok: 90, b: "%", h: 0 }, n: "Saat değişmeyince 34 öğrenci geri geldi: %85.", ip: "Öğrenciler bir değişiklikten sonra kayboldu. Raftaki saatleri karşılaştır." },
  { tur: "tahmin", h: "Boş yerlere yeni öğrenci alırsak devam oranı?", basla: { hafta: 4 }, o: ["%100 olur", "%75 olur", "%50 kalır"], d: 2, ayar: { yeni: 1 }, n: "Salonda yine 40 kişi var ama ilk gelenlerden 20’si. Toplam, kaybı gizler." },
  { tur: "kural", h: "Devam oranı = dönen ÷ ilk gelen × 100", sayi: [["20 / 40", "%50"], ["34 / 40", "%85"]] }
], k: ["po02l03q01", "po02l03q03", "po02l03q04"], cep: "Salondaki toplamı değil, ilk gelenlerden döneni say." });
