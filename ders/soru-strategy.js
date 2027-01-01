/* Sadeleşen ve yeni sorular. Biçim: ders/BICIM.md */
SORU("pt00l05q01", { s: "2026 maçında otonom bitti. Geriye kaç saniyelik sürücülü bölüm kaldı?", sayi: 140, pay: 0, n: "Otonom 20 sn, sürücülü bölüm 140 sn." });
SORU("pt00l05q02", { s: "Işığı sönük, etkin olmayan HUB’a 8 top soktun (2026). Kaç puan alırsın?", sayi: 0, pay: 0, n: "Yalnız etkin HUB’a giren top puan getirir." });
SORU("pt00l05q03", { s: "Robotunun tırmanması 12 sn sürüyor. Maç sonuna 9 sn kala başlarsan?", o: ["Tırmanışı bitiremezsin", "Puanın yarısını alırsın", "Süre sana kadar uzar"], d: 0, n: "Maç süresi beklemez. Tırmanışa gereken süre kadar erken başla." });

SORU("pt00l06q01", { s: "Kılavuz robotun boyuna sınır koyuyor. Bu sınıra ilk ne zaman bakarsın?", o: ["Robot bitince", "İlk eskizden önce", "Denetimde takılınca"], d: 1, n: "Sınır sonradan öğrenilirse parça yeniden yapılır." });
SORU("pt00l06q02", { s: "A: 10 sn'de 6 puan. B: 4 sn'de 4 puan. 40 sn'de hangisi?", o: ["A, 24 puanla", "B, 40 puanla", "İkisi de aynı"], d: 1, n: "A 4 kez yapılır, 24 puan. B 10 kez yapılır, 40 puan." });

SORU("pt00l01q03", { s: "Maçtan hemen önce robot sürücü istasyonuna bağlanmıyor. Sürüş ekibinde bu iş en çok kimin?", o: ["İnsan oyuncunun", "Saha koçunun", "Teknisyenin"], d: 2, n: "Teknisyen robotun kurulumu ve bağlantı sorunları için ekipte durur." });
SORU("pt00l01q11", { s: "İttifakta iki hızlı atıcı var ama yakındaki toplar bitiyor. Üçüncü robot ne yapsın?", o: ["Uzaktaki topları taşısın", "O da aynı yerden atsın", "Maç sonunu beklesin"], d: 0, n: "Atıcıların eksiği top. Onu getiren robot puanı artırır." });

SORU("pt00l07q01", { s: "Kontrolden geçtin, sonra robota yeni bir kol taktın. Sıradaki iş?", o: ["Maçtan sonra haber vermek", "Yeniden kontrole götürmek", "Kolu sökülebilir yapmak"], d: 1, n: "Görevlinin görmediği mekanizma onaylı sayılmaz." });
SORU("pt00l07q02", { s: "Robot, turnuvadan iki hafta önce sınırdan 2 kg ağır çıktı. Ne yaparsın?", o: ["Gereksiz parçayı şimdi ararım", "Turnuva sabahı hafifletirim", "Görevlinin kararını beklerim"], d: 0, n: "Evde zaman ve takım var; turnuvada ikisi de az." });
SORU("pt00l07q03", { s: "Robotu kontrole götürüyorsun. Kol yukarıda, hava deposu dolu. Ne yaparsın?", o: ["Öyle bırakırım, kontrol hızlı geçer", "Gücü keserim, hava kalabilir", "Kolu indirir, gücü keser, havayı boşaltırım"], d: 2, n: "Ana şalter kapanınca ışıklar söner; sonra hava boşalır ve bütün göstergeler sıfırı gösterir." });
SORU("pt00l08q01", { s: "6 gün kaldı, deneme 3 gün ister. A 5 günde biter, B 3 günde. Denenmiş robot için?", o: ["A’yı seçeriz", "B’yi seçeriz", "İkisine birden başlarız"], d: 1, n: "B ve denemesi 6 güne sığar. A’dan sonra denemeye 1 gün kalır." });
SORU("pt00l08q02", { s: "Plan dolu. Biri dördüncü gün yeni bir mekanizma önerdi. İlk soru ne?", o: ["Hangi işin yerini alacak?", "Başka takımda da var mı?", "Kim çizmek ister?"], d: 0, n: "Gün sayısı sabit: eklenen iş başka bir işten zaman alır." });
SORU("pt00l08q03", { s: "Takım “bu yıl tırmanmıyoruz” diye yazdı. Bu ne işe yarar?", o: ["Kılavuzu okumaya gerek kalmaz", "Tırmanma puanı yine gelir", "Emek seçilen işlere gider"], d: 2, n: "Yazılı “hayır”, yarım kalan mekanizmayı önler." });
SORU("pt00l09q01", { s: "Robot 2 m/sn gidiyor. Komut 1,5 saniyede anlaşıldı. Bu sürede kaç m gider?", sayi: 3, pay: 0, n: "Yol = hız × süre: 2 × 1,5 = 3 m." });
SORU("pt00l09q02", { s: "Koç maçta “şey, sol, yok öbür taraf” dedi. Maçtan sonra ne yaparsınız?", o: ["Sürücüyü hemen değiştiririz", "Her yöne tek kelime seçeriz", "Maçta artık hiç konuşmayız"], d: 1, n: "Karışan söz konuşulup düzeltilir, sonra robotla denenir." });
SORU("pt00l09q03", { s: "Operatör, arkadan gelen rakibi koçtan önce gördü. Ne yapar?", o: ["Kısaca haber verir", "Maç bitene kadar susar", "Sürücüye uzun uzun anlatır"], d: 0, n: "Gören haber verir; karar tek yerden çıkar." });
SORU("pt00l02q02", { s: "Görevli takımını maç sırasına çağırdı. Ne yaparsın?", o: ["Robotu alıp sıraya giderim", "Robotu denetime götürürüm", "Pitte bir test daha yaparım"], d: 0, n: "Çağrılan sürüş ekibi robotuyla sıraya gider." });
SORU("pt00l02q11", { s: "Akü 2, tampon 4, cıvata 5 dk. Üç kişi aynı anda: kaç dk?", sayi: 5, pay: 0, n: "İşler birlikte yürür, süreyi en uzunu belirler." });

SORU("sc00l02q01", { s: "Gözlem formuna hangisini yazarsın?", o: ["Sürücüsü çok yetenekli", "Bence zayıf bir robot", "4 oyun parçası attı"], d: 2, n: "Sayılabilen olay yazılır. “İyi” ya da “zayıf” kişiden kişiye değişir." });
SORU("sc00l02q03", { s: "Maçın yarısında başka yere bakmak zorunda kaldın. Formda ne yaparsın?", o: ["Tahminimi yazarım", "Kaydın eksik olduğunu belirtirim", "Kaçan yere sıfır yazarım"], d: 1, n: "Görmediğin şey sıfır değildir. Eksik işaretlenirse sonradan videodan tamamlanabilir." });

SORU("sc00l03q01", { s: "Bir robot 5 maçta 6, 2, 7, 5 ve 30 parça attı. Ortancası kaç?", sayi: 6, pay: 0, n: "Dizince 2, 5, 6, 7, 30. Ortadaki 6." });
SORU("sc00l03q03", { s: "Sana her maçta en az 6 parça atan eş lazım. Ortalamaları eşit iki robottan hangisi?", o: ["Her maç 7 ile 9 arası atan", "Bir 2, bir 14 atan", "İkisi aynı işi görür"], d: 0, n: "Ortalama eşit olsa da dağınık robot bazı maçlarda 6’nın altında kalır." });

SORU("sc00l06q01", { s: "2026: berabere, etkin HUB’da 120 top, 55 kule puanı. Kaç sıralama puanı?", sayi: 3, pay: 0, n: "Beraberlik 1, 100 top 1, 50 kule puanı 1." });
SORU("sc00l06q02", { s: "A 6 maçta 15, B 5 maçta 14 sıralama puanı topladı. Hangisi üst sırada?", o: ["A, toplamı daha çok", "B, maç başı puanı daha çok", "İkisi aynı sırada"], d: 1, n: "A 2,50, B 2,80. Sıra maç başına puanla belli olur." });

SORU("sc00l04q02", { s: "Rakip robotlardan biri puanının çoğunu tek bir yoldan geçip topluyor. Planın ne olur?", o: ["Onu hiç hesaba katmam", "Üç robotla peşine düşerim", "Bir robotla o yolu tutarım"], d: 2, n: "Tek savunmacı güçlü yanını yavaşlatır, öbür ikisi puan yapmayı sürdürür." });
SORU("sc00l04q11", { s: "Savunmacın rakibi yavaşlatıyor ama sık sık faul yapıyor. Ona ne dersin?", o: ["Korumalı bölgeye girme", "Daha sert it", "Faulleri dert etme"], d: 0, n: "Faul puanı rakibe gider, savunmanın kazancını siler." });

SORU("sc00l05q01", { s: "Robotun hızlı topluyor ama yavaş atıyor. Seçim listesinin başına kimi yazarsın?", o: ["Hızlı atan robotu", "Senin gibi iyi toplayanı", "En ağır robotu"], d: 0, n: "Eş, senin zayıf işini kapatınca ittifak hızlanır." });
SORU("sc00l05q02", { s: "3. ittifak liderinin davetini reddettin (2026). Sonra ne olur?", o: ["Sonraki lider davet edebilir", "Başka ittifaka seçilemezsin", "Sıralaman değişir"], d: 1, n: "Daveti reddeden takım başka ittifaka seçilemez." });

SORU("sc01l01q01", { s: "Defteri yalnız ekibe açtın, linki yanlışlıkla okul sohbetine düştü. Ne olur?", o: ["Ekip dışından kimse göremez", "Linki açan herkes görür", "Hepsi kendiliğinden silinir"], d: 0, n: "Link yalnız adrestir. Kimin göreceğini paylaşım ayarı belirler." });
SORU("sc01l01q02", { s: "Maç programını scout defterine ne zaman yazarsın?", o: ["Son maç bitince", "Maçlar başlamadan", "Kayıtlar eksik çıkınca"], d: 1, n: "Program baştan yazılıysa herkes hangi maçta hangi robotu izleyeceğini bilir." });
SORU("sc01l02q01", { s: "Bir maçın tırmanış sorusunu boş bıraktın. Robotun tırmanış oranına ne olur?", o: ["O maç başarısız sayılır", "O maç başarılı sayılır", "O maç orana katılmaz"], d: 2, n: "Boş yer “bilinmiyor” demek. “Olmadı” yazsaydın başarısız deneme sayılır, oran düşerdi." });
SORU("sc01l02q02", { s: "Sayaç 7'yken top girdi, +1'e iki kez bastın. Bir kez geri alırsan?", o: ["8", "7", "0"], d: 0, n: "Geri al yalnız son basışı siler: 9’dan 8’e iner. Bir top girdi, 8 doğru." });
SORU("sc01l03q01", { s: "İnternetsiz salonda kaydın yanında “telefonda bekliyor” yazıyor. Bu ne demek?", o: ["Kayıt silindi", "Kaydı yeniden yazmalısın", "İnternet gelince gönderilecek"], d: 2, n: "Kayıt telefonda durur, bağlantı gelince ortak deftere geçer." });
SORU("sc01l03q02", { s: "İki scout aynı robota aynı maçta 10 ve 3 yazdı. İlk işin ne?", o: ["Ortalamasını yazmak", "Videodan doğrusunu bulmak", "İkisini de silmek"], d: 1, n: "Ortalama da yanlış olur. Video doğrusunu gösterir, yanlış kayıt hesap dışı kalır." });
SORU("sc01l04q01", { s: "Bir takımın yanında “az veri” yazıyor. Ne yaparsın?", o: ["Listeden silerim", "Birinci sıraya alırım", "Bir maçını daha izletirim"], d: 2, n: "Az veri kötü robot demek değil. Bir iki maç şans olabilir; daha çok maç görünce karar verirsin." });
SORU("sc01l04q02", { s: "Bir takım pitte “her maç tırmanıyoruz” dedi. Kayıtlarda 6 maçta 1 tırmanış var. Hangisine bakarsın?", o: ["Maç kayıtlarına", "Pitte söylenene", "Takımın sıralamasına"], d: 0, n: "Pit bilgisi takımın beyanı. Kayıt ise sahada görülen." });

/* simülasyon ve kısa oyunların kapanış soruları; kopyası kapi.js'te */
SORU("sc00l05q03", { s: "Atışın güçlü ama top toplayamıyorsun. Hangi ortağı seçersin?", o: ["Yerden iyi toplayanı", "Senden çok atanı", "Senin gibi yalnız atanı"], d: 0, n: "Eksik işi yapan ortak sana top getirir. İki atıcı, topsuz kalırsa ikisi de bekler." });

/* Kısaltılan havuz soruları (29 Aralık); doğru cevapları veri.js'teki gibi */
SORU("pt00l03q01", { s: "2026 el kitabında SÜRÜŞ TAKIMI en çok kaç kişi?", n: "En çok 5 kişi, en fazla biri öğrenci olmayan. Sayı sezona göre değişebilir, güncel el kitabına bak." });
SORU("sc00l02q05", { s: "5 maçın birinde kayıt yok. Kalan 4 maçta toplam 20 parça. Maç ortalaması?", n: "20 / 4 = 5. Kayıtsız maçı sıfır sayma; veri yok, skor yok demek değil." });
SORU("sc00l04q01", { s: "Robotun uzaktan atışta güçlü, yerden toplamada zayıf. Seni en iyi kim tamamlar?", o: ["Senin atış noktandan çok hızlı atan robot", "Yerden hızlı ve güvenilir toplayan robot", "Yerden toplamada zorlanan robot"], n: "İyi eş, zayıf olduğun işi üstlenir. Sana en çok benzeyen robot en uyumlusu değildir." });
SORU("sc00l04q03", { s: "En çok puan yapan aday, seninle aynı dar alandan atıyor. Ne yaparsın?", o: ["Birlikte skoru diğer adaylarla kıyaslarım", "En yüksek puanlı diye hemen onu seçerim", "Aynı alan diye bakmadan elerim"], n: "Aynı yeri isteyen robotlar birbirini bekletebilir. Tek robot puanlarını toplamak yanıltır." });
SORU("sc00l02q04", { s: "Robot 4 maçta 3, 5, 2 ve 6 parça attı. Maç ortalaması?", n: "(3 + 5 + 2 + 6) / 4 = 4. Maç sayıları farklı takımları toplamla değil ortalamayla kıyasla." });
SORU("sc00l03q02", { s: "A: 8, 8, 9, 7. B: 2, 14, 3, 13 parça. Ortalamaların farkı kaç?", n: "İkisinin ortalaması 8, fark 0. Yine de aynı değiller: A çok daha istikrarlı." });
