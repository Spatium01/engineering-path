/* Elinle yap: ünite bitince yapılacak kısa gerçek iş. g: 1 ise mentor gözetimi gerekir. */
window.ELINLE = {
  /* mekanik */
  m00: { ad: "Robotun haritasını çıkar", g: 1, m: ["Takım robotu", "Kâğıt", "Kalem", "Koruyucu gözlük"], a: ["Mentorla akünün sökük, havanın boş, kolun ve asansörün aşağıda olduğunu kontrol et.", "Dokunmadan robotu çiz; şasiyi, motorları ve topun yolunu işaretle.", "Çizimini mentora göster, atladığın parçaları ekle."] },
  m01: { ad: "Kolun ucundaki ağırlığı hisset", m: ["Cetvel", "Küçük su şişesi", "Bant"], a: ["Şişeyi cetvelin ortasına bantla, öbür ucu tutup cetveli yatay kaldır.", "Şişeyi uca taşıyıp cetveli aynı yerden yeniden kaldır.", "İki denemede bileğinin ne kadar zorlandığını karşılaştır."] },
  m02: { ad: "Oranı elinle say", m: ["Birbirine geçen iki dişli", "Kalem"], a: ["İki dişlinin de birer dişini kalemle işaretle.", "Büyük dişli bir tur atana kadar küçüğü çevir, turları say.", "Diş sayılarını böl, saydığınla karşılaştır."] },
  m05: { ad: "Kayışın boyunu dişten bul", m: ["Sökük triger kayışı", "Cetvel", "Kalem"], a: ["Kayışta 10 diş aralığını ölç, sonucu 10’a böl.", "Bir dişi işaretleyip kayıştaki bütün dişleri say.", "Aralıkla diş sayısını çarp, kayışın üstündeki yazıyla karşılaştır."] },
  m04: { ad: "Tek rulman mı, iki rulman mı?", m: ["Sökük mil", "İki rulman", "Cetvel"], a: ["Mili tek rulmana takıp ucunun ne kadar oynadığını ölç.", "İkinci rulmanı aralıklı tak, iki rulmanı tutup yeniden ölç.", "İki ölçümü karşılaştır."] },
  m03: { ad: "Hangi yüzey daha çok tutar?", m: ["Düz tahta", "Sökük tekerlek parçası", "Cetvel", "Bez"], a: ["Parçayı tahtaya koy, kayana kadar tahtayı yavaşça eğ, yüksekliği ölç.", "Tahtaya bezi gergin serip aynı denemeyi yap.", "Hangi yüzeyde tahtanın daha çok eğildiğini karşılaştır."] },
  m11: { ad: "Oranla hızı hesapla", m: ["Sökük tekerlek", "Cetvel", "Motor veri sayfası", "Kâğıt"], a: ["Tekerleğin çapını ölçüp çevresini hesapla.", "Motorun boştaki devriyle iki farklı dişli oranı için hızı hesapla.", "İki hızı karşılaştır, kısa yol için hangisini seçeceğini yaz."] },
  m07: { ad: "Kare mi, üçgen mi?", m: ["Dört cetvel veya çubuk", "Paket lastiği"], a: ["Dört çubuğu köşelerinden lastikle bağlayıp bir köşesinden it.", "Bir çubuğu çıkarıp kalan üçünden üçgen kur.", "Üçgeni aynı şekilde it, iki şeklin eğilmesini karşılaştır."] },
  m08: { ad: "Topu ne kadar ezmeli?", m: ["Oyun topu", "İki düz tahta", "Cetvel"], a: ["Topun çapını ölç.", "Topu iki tahta arasında önce az, sonra çok ezip yuvarla; aralıkları ölç.", "Çaptan aralığı çıkar, hangi ezmede daha kolay yuvarlandığını yaz."] },
  m09: { ad: "Cetvellerle kademeli asansör", m: ["Üç cetvel", "Kâğıt", "Kalem"], a: ["Üç cetveli masada üst üste koyup toplu boyu ölç.", "Her cetveli alttakinden yarıdan fazla taşırmadan kaydır.", "Açık boyu ölç, toplu boyla karşılaştır."] },
  m12: { ad: "İki açıdan aynı hedef", m: ["Oyun topu", "Boş kutu", "Metre"], a: ["Kutuyu üç metre öteye koy.", "Topu elle önce alçak, sonra yüksek yayla beşer kez at.", "İki atışın isabet sayısını karşılaştır."] },
  m10: { ad: "Maç arası kontrol listen", g: 1, m: ["Takım robotu", "Kâğıt", "Kalem", "Koruyucu gözlük"], a: ["Mentorla akünün sökük, havanın boş, kolun ve asansörün aşağıda olduğunu kontrol et.", "Gevşek cıvata, kayış ve kablo için bakış sırası yazıp robotu incele.", "Listeni takımın listesiyle karşılaştır, eksikleri ekle."] },

  /* CAD ve üretim */
  c00: { ad: "Parçayı hangi makine keser?", m: ["Üç sökük parça", "Kâğıt", "Kalem"], a: ["Her parça için lazer, freze ya da 3B yazıcı tahmini yaz.", "Parçaların kenarlarındaki ve yüzeylerindeki izleri incele.", "Tahminlerini mentora sorup doğrularıyla karşılaştır."] },
  c01: { ad: "Gerçek plakayı eskize çevir", m: ["Delikli küçük plaka", "Kumpas", "Onshape"], a: ["Plakanın kenarlarını ve delik yerlerini kumpasla ölç.", "Onshape’te eskizi çiz, bütün çizgiler siyah olana kadar kısıtla.", "Bir ölçüyü değiştirip eskizin bozulup bozulmadığına bak."] },
  c02: { ad: "Kutu profili modelle", m: ["Kısa kutu profil", "Kumpas", "Onshape"], a: ["Profilin enini, boyunu ve et kalınlığını ölç.", "Onshape’te profili uzat, bir deliği tekrarlayarak çoğalt.", "Modeldeki ölçüleri gerçek profille karşılaştır."] },
  c05: { ad: "Robotu tek eskizde kur", m: ["Onshape", "Kâğıt", "Kalem"], a: ["Kâğıda robotun yandan görünüşünü ve ana ölçülerini çiz.", "Onshape’te şasiyi, mil yerlerini ve kolu tek eskizde çiz.", "Kol boyunu değiştir, ucun nereye gittiğini karşılaştır."] },
  c03: { ad: "Tekerleği montajda döndür", m: ["Onshape", "İki parçalı hazır model"], a: ["Plakayı montajda sabitle.", "Tekerleği plakaya döner eşleme ile bağla.", "Tekerleği sürükle, yalnız onun döndüğünü kontrol et."] },
  c07: { ad: "10 mm gerçekten 10 mm mi?", m: ["Kumpas", "Sökük mil", "Sökük rulman", "Kâğıt"], a: ["Milin çapını üç ayrı yerden ölç.", "Rulmanın iç çapını ölç.", "Ölçtüklerini parçanın anma ölçüsüyle karşılaştır."] },
  c09: { ad: "Üç görünüşten parçayı tanı", m: ["Küçük sökük parça", "Kâğıt", "Kalem"], a: ["Parçayı önden, üstten ve yandan çiz, ölçüleri yaz.", "Çizimi parçayı görmemiş bir arkadaşına ver.", "Arkadaşının tarif ettiği biçimi gerçek parçayla karşılaştır."] },
  c11: { ad: "Baskı yönünü seç", m: ["Kırık ya da deneme baskısı", "Kâğıt", "Kalem"], a: ["Parçadaki katman çizgilerinin yönünü bul.", "Yükün geldiği yönü çizip nereden ayrılacağını tahmin et.", "Daha sağlam baskı yönünü çiz, mentorun görüşüyle karşılaştır."] },

  /* elektrik ve pnömatik */
  e00: { ad: "Gücün yolunu izle", g: 1, m: ["Takım robotu", "Kâğıt", "Kalem", "Koruyucu gözlük"], a: ["Mentorla akünün sökük, havanın boş, kolun ve asansörün aşağıda olduğunu kontrol et.", "Kabloları çekmeden aküden bir motora giden yolu çiz.", "Çizimini takımın elektrik şemasıyla karşılaştır."] },
  e01: { ad: "Akımı önce hesapla", m: ["Sökük direnç", "Direnç renk tablosu", "Multimetre", "Kâğıt"], a: ["Renk kodundan değeri bul, 12 V’ta geçecek akımı kâğıtta hesapla.", "Multimetreyi ohm konumuna al, boşta duran direnci ölç.", "Ölçtüğün değeri renk koduyla karşılaştır."] },
  e02: { ad: "Yan yana ve art arda ölç", m: ["İki aynı direnç", "Multimetre", "Kâğıt"], a: ["Multimetreyi ohm konumuna al, art arda bağlı iki direnci ölç.", "Aynı dirençleri yan yana birleştirip yeniden ölç.", "İki sonucu hesapladığın değerlerle karşılaştır."] },
  e04: { ad: "Kesicileri ve kabloları eşle", g: 1, m: ["Takım robotu", "Kâğıt", "Koruyucu gözlük"], a: ["Mentorla akünün sökük, havanın boş, kolun ve asansörün aşağıda olduğunu kontrol et.", "Sökmeden her kesicinin değerini ve ona giden kablonun kalınlığını yaz.", "Listeni mentorun gösterdiği kural tablosuyla karşılaştır."] },
  e06: { ad: "Gerilim düşüşünü hesapla", m: ["Kâğıt", "Kalem", "Hesap makinesi"], a: ["12,6 V’luk akü ve 0,020 ohm için 150 A’de uç gerilimini hesapla.", "İç direnci 0,040 ohm yapıp yeniden hesapla.", "Sağlam ve yorgun akünün sonuçlarını karşılaştır."] },
  e03: { ad: "Kablo sağlam mı?", m: ["Multimetre", "İki sökük kablo"], a: ["Multimetreyi süreklilik konumuna al, iki ucu birbirine değdirip dinle.", "Boşta duran her kablonun iki ucuna probları değdir.", "Hangi kablonun ses verdiğini not et, sağlamı ve kopuğu ayır."] },
  m13: { ad: "Havanın yolunu çiz", g: 1, m: ["Pnömatik düzeneği", "Kâğıt", "Koruyucu gözlük"], a: ["Mentorla bak: akü sökük, göstergeler sıfır, kol ve asansör aşağıda.", "Hortum sökmeden havanın depodan silindire yolunu çiz.", "Çizimini takımın pnömatik şemasıyla karşılaştır."] },
  e10: { ad: "Kopuk halkayı bul", m: ["Kâğıt", "Kalem", "Bir takım arkadaşı"], a: ["Sırayla bağlı altı cihazlık bir CAN hattı çiz.", "Arkadaşın gizlice bir kopukluk seçsin; cihazlara yanıt veriyor mu diye sor.", "Bulduğun kopuk yeri arkadaşının seçtiğiyle karşılaştır."] },

  /* yazılım */
  r00: { ad: "Robot gibi döngü çalıştır", m: ["Kâğıt", "Kalem", "Bir takım arkadaşı"], a: ["Kâğıda oku, karar ver, komut ver adımlarını ve bir kural yaz.", "Arkadaşın sensör değeri söylesin, sen on tur komut ver.", "Verdiğin komutları kuralla karşılaştır."] },
  r02: { ad: "Kolu tekerleğe çevir", m: ["Bağlı olmayan oyun kolu", "Kâğıt", "Kalem"], a: ["İleri, dönüş ve ikisi birden için kol değerlerini yaz.", "Her durumda sol ve sağ motor komutunu hesapla.", "Sonuçların beklediğin dönüş yönünü verip vermediğine bak."] },
  r03: { ad: "P kontrolünü yürüyerek dene", m: ["Metre", "Bant", "Bir takım arkadaşı"], a: ["Yere dört metre ileriye hedef çizgisi bantla.", "Arkadaşın her turda kalan yolu ölçsün, sen yarısı kadar ilerle.", "Adımların hedefe yaklaşırken nasıl küçüldüğünü karşılaştır."] },
  r04: { ad: "Titreyen ölçümü süz", m: ["Metre", "Kâğıt", "Kalem"], a: ["Aynı uzaklığı dokuz kez hızlıca ölçüp her sonucu yaz.", "Sonuçları sıralayıp ortanca değeri bul.", "Ortancayı en uzak iki ölçümle karşılaştır."] },
  r07: { ad: "Durum makinesini kartlarla kur", m: ["Küçük kâğıtlar", "Kalem", "Bir takım arkadaşı"], a: ["Bekle, topla, taşı ve at durumlarını ayrı kâğıtlara yazıp oklarla bağla.", "Arkadaşın olayları söylesin, parmağınla durumdan duruma geç.", "Sensör hiç gelmezse takıldığın yeri bul, bir zaman aşımı oku ekle."] },
  r08: { ad: "Tekerlekle mesafe ölç", m: ["Sökük tekerlek", "Metre", "Bant"], a: ["Tekerleğin çapından on turda gideceği yolu hesapla.", "Tekerleğe işaret koyup yerde kaydırmadan on tur yuvarla.", "Metreyle ölçtüğün yolu hesapla karşılaştır."] },
  r09: { ad: "Robotun enini yola sığdır", m: ["Robot eninde karton", "Bant", "Metre"], a: ["Yere dar bir köşesi olan bir otonom yol bantla.", "Kartonun ortasını çizgide tutarak yolu yürü.", "Kartonun kenarlarının nerede engele taşacağını işaretle."] },
  r10: { ad: "Belirtiden nedene git", m: ["Kâğıt", "Kalem", "Bir takım arkadaşı"], a: ["“Robot sola çekiyor” yazıp üç mekanik, üç kod nedeni sırala.", "Arkadaşın gizlice bir neden seçsin; sen tek tek test sorusu sor.", "Kaç soruda bulduğunu ilk sıralamanla karşılaştır."] },

  /* strateji */
  pt00: { ad: "Üç robot, üç rol", m: ["Kâğıt saha çizimi", "Üç küçük parça"], a: ["Üç parçayı robot yapıp her birine ayrı bir rol ver.", "Bir maçı parçaları yürüterek canlandır.", "Hepsi aynı işi yapsaydı nerede sıkışacağını karşılaştır."] },
  sc00: { ad: "Tek robotu say", m: ["Maç videosu", "Kâğıt", "Bir takım arkadaşı"], a: ["Arkadaşınla aynı videoda aynı robotu seç.", "Ayrı ayrı izleyip giren topları çizgiyle say.", "İki sayımı karşılaştır, fark varsa videoya yeniden bak."] },
  sc01: { ad: "Kendi formunla deneme kaydı", m: ["Kâğıt", "Maç videosu", "Kalem"], a: ["Kâğıda dört yer çiz: maç, robot, giren top, tırmanış.", "Videodaki bir robotu izle; gördüğünü yaz, göremediğini boş bırak.", "Videoyu yeniden izleyip kaydınla karşılaştır."] },

  /* medya */
  pm01: { ad: "Markayla mini afiş", m: ["Takımın marka kuralı", "Kâğıt", "Renkli kalemler"], a: ["Logo yerini, iki rengi ve tek başlığı seçip afiş taslağı çiz.", "Taslağı üç adım uzaktan bir arkadaşına göster.", "Arkadaşının okuduğunu anlatmak istediğinle karşılaştır."] },
  pm00: { ad: "Hareketli kareyi yakala", m: ["Telefon", "Oyun topu"], a: ["Loş bir köşede yuvarlanan topun fotoğrafını çek, karede kimse olmasın.", "Aynı çekimi aydınlık bir yerde tekrarla.", "İki fotoğrafın bulanıklığını karşılaştır."] },
  pm02: { ad: "Paylaşmadan önce tara", m: ["Kâğıt", "Kalem", "Bir takım arkadaşı"], a: ["Arkadaşın yüz, yaka kartı ve ekran içeren hayalî bir pit karesi çizsin.", "Paylaşılmaması gereken yerleri daire içine al.", "Bulduklarını takımın paylaşım kurallarıyla karşılaştır."] },

  /* halkla ilişkiler ve bütçe */
  ph01: { ad: "İlk e-posta taslağı", m: ["Kâğıt", "Kalem", "Bir takım arkadaşı"], a: ["Hayalî bir sponsora beş cümlelik e-posta yaz, gönderme.", "Arkadaşın yirmi saniye okuyup ne istediğini söylesin.", "Onun anladığını istediğinle karşılaştır."] },
  ph02: { ad: "Formaya logoları sığdır", m: ["Kâğıt", "Cetvel", "Kalem"], a: ["Kâğıda bir forma çizip üç sponsor kademesi belirle.", "Hayalî on logoyu kademesine göre boyutlandırıp yerleştir.", "Büyük ve küçük katkının yerini ölçüp karşılaştır."] },
  pt01: { ad: "Küçük bütçe, büyük seçim", m: ["Kâğıt", "Kalem", "Hesap makinesi"], a: ["Hayalî bir bütçeyle beş harcama kalemi yazıp topla.", "Gelirin dörtte biri gelmezse neyi keseceğini işaretle.", "Yeni toplamı kalan parayla karşılaştır."] },
  pt02: { ad: "Her kuruşun izini sür", m: ["Uydurma üç fiş", "Kâğıt", "Kalem"], a: ["Her fiş için tarih, iş ve tutarı tabloya yaz.", "Harcamaları toplayıp kalan parayı hesapla.", "Arkadaşının ayrı yaptığı toplamla karşılaştır."] },

  /* outreach */
  po00: { ad: "Etkinlik çantasını hazırla", m: ["Takım çantası", "Kâğıt", "Kalem"], a: ["Bir okul etkinliği için çantaya koyacaklarını yaz.", "Boşta duran malzemeleri listeye göre topla.", "Çantayı takımın etkinlik listesiyle karşılaştır."] },
  po01: { ad: "Aynı sayı, iki grafik", m: ["Kâğıt", "Cetvel", "Kalem"], a: ["40 ve 44 sayılarını sıfırdan başlayan sütunlarla çiz.", "Aynı sayıları 38’den başlayan eksenle yeniden çiz.", "Hangisinin farkı olduğundan büyük gösterdiğini karşılaştır."] },
  po02: { ad: "Soruyu dene, düzelt", m: ["Kâğıt", "Kalem", "Bir takım arkadaşı"], a: ["“Beğendin mi?” ve “Neyi değiştirirdin?” sorularını yaz.", "Arkadaşına ikisini de sorup cevaplarını not et.", "Hangi cevaptan yapılacak bir iş çıktığını karşılaştır."] },

  /* ödül yazımı */
  pa01: { ad: "Hikâyene ödül seç", m: ["Güncel ödül tanımları", "Kâğıt", "Kalem"], a: ["Takımının yaptığı tek bir işi üç cümleyle yaz.", "İki ödül tanımında işine uyan yerlerin altını çiz.", "Altı çizili yerleri karşılaştırıp ödülünü seç."] },
  pa03: { ad: "Yarıya indir, kanıtı koru", m: ["Kâğıt", "Kalem"], a: ["Takımın bir işini altmış kelimeyle, bir sayı kullanarak yaz.", "Metni kanıtı silmeden otuz kelimeye indir.", "İki metni karşılaştır, kaybolan bilgiye bak."] },
  pa00: { ad: "Bir dakikalık jüri provası", m: ["Kronometre", "Bir takım arkadaşı"], a: ["İlk cümleni ve bir kanıtını yaz.", "Arkadaşına bir dakikada anlat.", "Arkadaşının aklında kalanı anlatmak istediğinle karşılaştır."] }
};
