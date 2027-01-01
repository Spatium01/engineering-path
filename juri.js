/* Jüri karşısında 60 saniye: kartı çek, sesli anlat, arkadaşın duyduklarını işaretlesin; tek başınaysan süre bitince söylediklerini kendin işaretle. Ses alınmaz, puan yok, hiçbir şey kaydedilmez.
   KART: [alan, ders kimliği, soru, duyulacak beş şey, bir dahaki sefere tek cümle]. Beş şey, adı yazılan dersin öğrettiğidir; resmî ödül ölçütü değildir. */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var SURE = 60, KART = [
    ["award-writing", "pa00l05", "Takımınızı bir dakikada tanıtır mısınız?", ["Tek cümlede kim olduğu", "Başta sayılı bir kanıt", "Etkiyi robottan önce anlattı", "Takımın amacı", "Süre dolmadan bitirdi"], "Kısa selam ver, ilk kanıtı hemen söyle."],
    ["award-writing", "pa01l01", "Siz çekilseniz okullardaki atölye sürer mi?", ["Atölyeyi kimin sürdürdüğü", "Ona ne öğrettiğiniz", "Okula ne bıraktığınız", "Kaç okulun kendi yaptığı", "Yardımınızın nasıl sürdüğü"], "Etki, sen yokken de devam ediyorsa güçlüdür."],
    ["award-writing", "pa01l04", "Neden bu ödüle başvurdunuz?", ["Ödülün neye baktığı", "Ona uyan bir kanıt", "İkinci, farklı bir kanıt", "Kanıtın tarihi ya da sayısı", "Güncel kılavuzu okuduğu"], "Önce kanıta bak, sonra ödülü seç. Ölçüt için güncel kılavuza bak."],
    ["award-writing", "pa03l03", "“Robotiği okullara yaydık” diyorsunuz. Nereden belli?", ["Kaç okul", "Kaç öğrenci", "Hangi tarihlerde", "Kaydın nerede durduğu", "Takım dışından kimin onayladığı"], "Her iddianın yanına bir sayı ve bir dayanak koy."],
    ["award-writing", "pa00l01", "Mentorunuz takımda neyi değiştirdi?", ["Mentorun takımdaki işi", "Öğrettiği tek bir şey", "Bunu yaşadığınız bir an", "Artık öğrencinin tek başına yaptığı iş", "Yeni üyelere nasıl geçtiği"], "“Çok yardım etti” yerine tek bir anı anlat."],
    ["outreach", "po01l01", "Bu sezon atölyenizde ne değişti?", ["Etkinliğin ne olduğu", "Kaç kişiye ulaştığı", "Önceki durum", "Sonraki durum", "Bunu nasıl ölçtüğünüz"], "Kişi sayısı erişimdir. Etki, önceyle sonranın farkıdır."],
    ["outreach", "po00l05", "Okula gittiğinizde öğrenciler ne yapıyor?", ["Kaç öğrenci, kaç dakika", "Kendi elleriyle denedikleri", "Kaç deneme seti olduğu", "Güvenlik için ne yaptığınız", "Katılımı nereye yazdığınız"], "Robotu izletmek yetmez, her öğrencinin eli değsin."],
    ["outreach", "po02l02", "Öğrencilerin takıldığı yeri nasıl buldunuz?", ["Sorduğunuz soru", "Kaç kişinin cevapladığı", "En çok takılınan yer", "Neyi değiştirdiğiniz", "Aynı soruyu yeniden sorduğunuz"], "“Beğendin mi?” yerine “Nerede zorlandın?” diye sor."],
    ["outreach", "po02l03", "İlk gelenlerden kaçı geri döndü?", ["İlk hafta kaç kişi vardı", "Onlardan kaçının döndüğü", "Hangi hafta azaldığı", "Nedeni", "Sonra neyi değiştirdiğiniz"], "Salondaki toplamı değil, ilk gelenlerden döneni söyle."],
    ["outreach", "po00l03", "Bir rakibinize yardım ettiniz mi?", ["Kime yardım ettiğiniz", "Ne verdiğiniz ya da yaptığınız", "Size neye mal olduğu", "Neden yaptığınız", "Sonra sahada ne olduğu"], "Duyarlı profesyonelliği tanımlama, yaşadığın anı anlat."],
    ["outreach", "po01l04", "Bu grafikteki sayı neyi sayıyor?", ["Giriş mi, farklı kişi mi", "Kimin saydığı", "Hangi dönem olduğu", "Eksenin nereden başladığı", "Sayının anlatmadığı şey"], "Neyi, kimin, ne zaman saydığını birlikte söyle."],
    ["public-relations", "pt01l01", "Bütçeniz en çok nereye gidiyor?", ["En büyük gider", "Paranın nereden geldiği", "Beklenmeyen gider payı", "Sezon sonunda ne kaldığı", "Bütçeyi kimin tuttuğu"], "En büyük kalemi ve ayırdığın payı ilk cümlede söyle."],
    ["public-relations", "pt01l03", "Plan tutmayınca ne yaptınız?", ["Hangi gider planı aştı", "Ne kadar aştı", "Nedeni", "Neyi kıstığınız", "Yeni plana ne yazdığınız"], "Sapmayı saklama, nasıl fark ettiğini anlat."],
    ["public-relations", "pt02l03", "Sponsorun parasının izini gösterebilir misiniz?", ["Tek bir harcama örneği", "O harcamanın belgesi", "Yazıldığı defter", "Kimlerin görebildiği", "Belge eksikse ne yaptığınız"], "Bir harcamayı seç, paradan parçaya kadar izle."],
    ["public-relations", "ph01l01", "Bir şirket size neden destek olsun?", ["Kim olduğunuz", "Paranın nereye gideceği", "Tek ve net bir istek", "Karşılığında ne olacağı", "Gerçek bir destek örneği"], "Kimsin, para nereye gidecek, ne istiyorsun: üçünü de söyle."],
    ["public-relations", "ph02l01", "Sponsorlarınız takımda nerede görünüyor?", ["Kademelerin neye göre ayrıldığı", "En büyük katkının yeri", "Küçük katkının yeri", "Bunun baştan yazıldığı", "Sponsora nasıl haber verdiğiniz"], "Kademe sınırını ve karşılığını baştan yaz."],
    ["media", "pm00l02", "Bu sezonun en zor anı neydi?", ["Ne yapmak istediğiniz", "Neyin ters gittiği", "İlk denemeniz", "Sonunda ne olduğu", "Ne öğrendiğiniz"], "Engeli saklama, sonucu sona bırak."],
    ["media", "pm02l01", "Paylaşmadan önce neyi kontrol ediyorsunuz?", ["Görünen kişilerin izni", "Adres ya da şifre var mı", "Tam ad okunuyor mu", "Mentorun onayı", "Yayımlayan kişi"], "Adres, ad, şifre, izin: dördünü de say."],
    ["media", "pm02l04", "Sosyal medyanız takıma ne kazandırdı?", ["Paylaşımın amacı", "Kime seslendiği", "Baktığınız sayı", "Değiştirdiğiniz tek şey", "Sonra ne olduğu"], "Beğeniyi değil, amacını sayan sayıyı söyle."],
    ["media", "pm01l01", "Tribünden bakan sizi nasıl tanır?", ["Logo", "Takım rengi", "Ortak forma", "Tampondaki numara", "Pitteki davranışınız"], "Uzaktan önce renk seçilir. Kimlik ise yaşanan davranışla kalır."]
  ];
  /* takımı olmayan için, soru konusuna göre dört bilgi. Hepsi örnek değerdir; takım numarası bilerek yok, gerçek bir takıma benzemesin */
  var ORNEK = {
    "award-writing": ["18 öğrenci, 3 mentor. Amaç: ilçedeki her okulda bir robot atölyesi", "4 okulda atölye, 96 öğrenci; ikisini artık okul kendisi yürütüyor", "Katılım listeleri okulların imzasıyla ortak klasörde", "Mentor kablolamayı öğretti, bu yıl öğrenciler tek başına yaptı"],
    outreach: ["6 haftalık atölye: ilk hafta 24 kişi geldi, onların 17’si son haftada da vardı", "8 deneme seti; her öğrenci 20 dakika kendi eliyle dener", "Dişli oranı sorusunu bilen: atölyeden önce 5, sonra 15 kişi", "Maçtan önce rakip takıma yedek motor sürücüsü verildi"],
    "public-relations": ["Bütçe 400.000 TL; en büyük gider robot parçaları, 180.000 TL", "Beklenmeyen gider payı 40.000 TL; kargo planı 15.000 TL aştı", "Üç sponsor kademesi; en büyük katkının logosu robotta ve formada", "Her harcamanın faturası sponsorların da açabildiği klasörde"],
    media: ["Takım rengi turuncu; forma, afiş ve tampon aynı renkte", "Haftada iki paylaşım. Amaç yeni üye bulmak; 11 başvuru geldi", "Asansörün halatı yarışmadan iki gün önce koptu, üçüncü denemede onarıldı", "Her fotoğrafı bir mentor onaylar; izin listesi ortak klasörde"]
  };
  /* jüri bu soruyu neden sorar; sonuç ekranında çıkar */
  var NEDEN = { "award-writing": "Jüri iddiayı değil kanıtı karşılaştırır; sayı ve örnek akılda kalır.", outreach: "Jüri etkinliği değil, onun değiştirdiği şeyi arar.", "public-relations": "Parasını izleyebilen sponsor yeniden destek verir; jüri bu düzeni arar.", media: "Jüri paylaşımın amacını ve sonucunu duyunca işi bilerek yaptığınızı anlar." };
  function sec(n, r) { return Math.floor(r() * n); }
  /* havuzdaki kartlar bitmeden aynısı çıkmaz */
  function cek(liste, cikan, r) { var k = liste.filter(function (i) { return cikan.indexOf(i) < 0; }), i; if (!k.length) { i = cikan[cikan.length - 1]; cikan.length = 0; k = liste.filter(function (x) { return x !== i; }); } i = k[sec(k.length, r)]; cikan.push(i); return i; }
  function kalan(bas, simdi) { return Math.max(0, SURE - (simdi - bas) / 1000); }
  function ayir(k, duy) { return { soyledi: k[3].filter(function (_, i) { return duy[i]; }), sonra: k[3].filter(function (_, i) { return !duy[i]; }) }; }
  if (typeof module !== "undefined") { module.exports = { KART: KART, ORNEK: ORNEK, SURE: SURE, cek: cek, kalan: kalan, ayir: ayir }; return; }

  var kok = document.getElementById("juri"), H = document.documentElement, tema = document.querySelector('meta[name="theme-color"]'), bosZemin = getComputedStyle(H).getPropertyValue("--z").trim();
  var DERS = {}, KONU = [["hepsi", "Hepsi"], ["award-writing", "Ödül"], ["outreach", "Outreach"], ["public-relations", "Sponsor"], ["media", "Medya"]], konu = "hepsi", cikan = [], saat = 0, tek = false, ornek = false;
  OYUN.yollar.forEach(function (y) { y.u.forEach(function (u) { u.d.forEach(function (d) { DERS[d.id] = d; }); }); });
  function n(t, c, y) { var e = document.createElement(t); if (c) e.className = c; if (y != null) e.textContent = y; return e; }
  function dugme(y, is, c) { var b = n("button", "dugme" + (c ? " " + c : ""), y); b.type = "button"; b.onclick = is; return b; }
  function zemin(r) { clearInterval(saat); document.body.className = r ? (r[1] === "#fff" ? "salon" : "acik") : ""; H.style.setProperty("--z", r ? r[0] : bosZemin); tema.content = r ? r[0] : bosZemin; }
  function kur() {
    zemin(null); kok.className = "kurulum"; var sol = n("div", "anlat"), sag = n("div", "sagi"), l = n("ol", "kural"), f = n("fieldset"), k = n("div", "sec");
    function kural() { l.replaceChildren.apply(l, (tek ? ["Soruyu yüksek sesle oku, biraz düşün.", "60 saniye sesli anlat. Süre bitince söylediklerini kendin işaretle.", "Bak: ne söyledin, bir dahaki sefere ne kalsın?"] : ["Soruyu yüksek sesle oku, cihazı arkadaşına ver.", "60 saniye anlat. Arkadaşın duyduklarını işaretlesin.", "Birlikte bakın: ne söyledin, bir dahaki sefere ne kalsın?"]).map(function (x) { return n("li", "", x); })); } kural(); sol.append(n("h1", "", "Jüri karşısında 60 saniye"), l);
    f.append(n("legend", "", "Soru konusu"), k); KONU.forEach(function (x) { var e = n("label"), i = n("input"); i.type = "radio"; i.name = "konu"; i.checked = x[0] === konu; i.onchange = function () { konu = x[0]; cikan = []; }; e.append(i, n("span", "", x[1])); k.append(e); });
    var g = n("fieldset"), gk = n("div", "sec"), o = n("label", "anahtar"), oi = n("input"); g.append(n("legend", "", "Kiminle?"), gk); oi.type = "checkbox"; oi.checked = ornek; oi.onchange = function () { ornek = oi.checked; }; o.append(oi, "Takımım yok, örnek takım ver"); o.hidden = !tek;
    [["İki kişiyiz", false], ["Tek başıma", true]].forEach(function (x) { var e = n("label"), i = n("input"); i.type = "radio"; i.name = "kim"; i.checked = x[1] === tek; i.onchange = function () { tek = x[1]; o.hidden = !tek; kural(); }; e.append(i, n("span", "", x[0])); gk.append(e); });
    var ilk = !kok.firstChild; sag.append(g, o, f, dugme("Kart çek", yeni, "basla")); kok.replaceChildren(KAYIT.ust("juri.html", "index.html"), sol, sag); scrollTo(0, 0); if (!ilk) odak();
  }
  function ekran(r, sinif, ic) {
    zemin(r); var bas = n("div", "oyunust"), b = n("button", "bitir", "Bitir"); b.type = "button"; b.onclick = kur; bas.append(n("span", "", "Jüri sorusu"), b); kok.className = "oyunda " + sinif; kok.replaceChildren.apply(kok, [bas].concat(ic)); scrollTo(0, 0); odak();
  }
  function odak() { var h = kok.querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  function yeni() { var l = []; KART.forEach(function (k, i) { if (konu === "hepsi" || k[0] === konu) l.push(i); }); kart(KART[cek(l, cikan, Math.random)]); }
  function takim(k) { if (!tek || !ornek) return []; var b = n("section", "takim"), u = n("ul"); ORNEK[k[0]].forEach(function (x) { u.append(n("li", "", x)); }); b.append(n("h2", "", "Örnek takım"), n("p", "", "Uydurma bir takım, sayılar örnek değer. Sorunun gerektirdiğini buradan seç."), u); return [b]; }
  function kart(k) {
    var o = n("div", "orta"), a = n("div", "alt"); o.append(n("h1", "", k[2]), n("p", "", "Yüksek sesle oku, biraz düşün. " + (tek ? "Hazır olunca süreyi başlat." : "Hazır olunca cihazı arkadaşına ver."))); o.append.apply(o, takim(k));
    a.append(dugme(tek ? "Süreyi başlat" : "Cihaz arkadaşımda, başlat", function () { konus(k); }), dugme("Başka soru", yeni, "ikinci")); ekran(RENK[k[0]], "soruda60" + (tek && ornek ? " ornekli" : ""), [o, a]);
  }
  function konus(k) {
    var duy = k[3].map(function () { return false; }), bas = performance.now(), sol = n("div", "zaman"), s = n("b", "", SURE), cub = n("i"), l = n("ul", "duyulan"), sag = n("div", "isaret"), son = n("span", "sr"), ses = -1;
    s.setAttribute("role", "timer"); son.setAttribute("aria-live", "polite"); cub.setAttribute("aria-hidden", "true"); sol.append(s, cub, n("h1", "", k[2]), son);
    function dur() { if (tek) isaretle(k, duy); else sonuc(k, duy); }
    if (tek) sag.append.apply(sag, takim(k).concat(dugme("Anlatım bitti", dur))); else { liste(k, duy, l); sag.append(n("p", "", "Duyduğuna dokun. Listeyi anlatana gösterme."), l, dugme("Anlatım bitti", dur)); }
    ekran(RENK[k[0]], "anlatirken" + (tek ? ornek ? " tek ornekli" : " tek" : ""), [sol, sag]);
    saat = setInterval(function () { var t = kalan(bas, performance.now()), y = Math.ceil(t); s.textContent = y; cub.style.transform = "scaleX(" + t / SURE + ")"; if (y === 10 && ses !== y) { ses = y; son.textContent = "10 saniye kaldı"; } if (!t) { if (tek) TINI.cal("hedef"); dur(); } }, 100);
  }
  function liste(k, duy, l) { k[3].forEach(function (x, i) { var li = n("li"), b = n("button", "", x); b.type = "button"; b.setAttribute("aria-pressed", "false"); b.onclick = function () { duy[i] = !duy[i]; b.setAttribute("aria-pressed", String(duy[i])); }; li.append(b); l.append(li); }); }
  /* tek başına: liste anlatım bitmeden görünmez */
  function isaretle(k, duy) { var o = n("div", "orta"), a = n("div", "alt"), l = n("ul", "duyulan"); liste(k, duy, l); o.append(n("h1", "", "Hangilerini söyledin?"), n("p", "", k[2] + " Yalnız gerçekten söylediğine dokun."), l); a.append(dugme("Sonuca bak", function () { sonuc(k, duy); })); ekran(RENK[k[0]], "soruda60", [o, a]); }
  function sonuc(k, duy) {
    TINI.cal("bitti"); var a = ayir(k, duy), o = n("div", "orta"), iki = n("div", "iki"), alt = n("div", "alt"), d = DERS[k[1]], bag = n("a", "git", "Dersi aç: " + d.ad);
    [["Söyledin", a.soyledi], ["Bir dahaki sefere", a.sonra]].forEach(function (x) { if (!x[1].length) return; var b = n("section"), u = n("ul"); x[1].forEach(function (y) { u.append(n("li", "", y)); }); b.append(n("h2", "", x[0]), u); iki.append(b); });
    bag.href = d.adres; o.append(n("h1", "", k[2]), iki, n("p", "ipucu", k[4]), n("p", "", "Neden? " + NEDEN[k[0]]), bag); alt.append(dugme("Aynı soruyu yeniden anlat", function () { kart(k); }), dugme("Yeni soru", yeni, "ikinci")); ekran(RENK[k[0]], "bitti60", [o, alt]);
  }
  kur();
})();
