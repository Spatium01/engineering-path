/* PR masasında bir gün: altı sahne, her birinde üç makul seçenek. Puan yok; her seçimin kazandırdığı ve bedeli var, sonraki sahnelere ve akşamki özete taşınır.
   Kişiler ve olaylar kurmacadır. s: o ana kadarki seçimler, örn. "bca"; v(s, "1b") birinci sahnede b seçildi mi.
   Seçenek: [ad, kazandığın, bedeli, masaya gelen eşya, eğilim]. Metinler s'ye göre değişebilir (fonksiyon). */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  function v(s, k) { return s[+k[0] - 1] === k[1]; }
  var SAHNE = [
    { saat: "08.30", ad: "Sponsor erken geldi", neden: "Sponsor önce parasının nereye gittiğini merak eder.", esya: "ph00",
      metin: function () { return "Destekçiniz Deniz Hanım yarım saat erken geldi. Robot sökük, sunumu yapacak Arda henüz yolda."; },
      sec: [["Sökük robotu göster", "Desteğinin hangi parçaya gittiğini kendi gözüyle gördü.", "Pitteki bakım yarım saat gecikti.", "m11", "insan"],
        ["Masada harcama defterini aç", "Her harcamanın belgesini gördü, güveni arttı.", "Robotu göremeden ayrıldı. Öğleden sonra yine uğrayacak.", "pt01", "kanit"],
        ["İlk maça çağır, sonra konuş", "Takımı sahada izledi, heyecanlandı.", "Soruları cevapsız kaldı. Akşama yazmaya söz verdin.", "ph01", "zaman"]] },
    { saat: "10.00", ad: "Paylaşım yanlış anlaşıldı", neden: "Yanlış anlama bekledikçe büyür; muhatabı duyunca küçülür.", esya: "pm02",
      metin: function (s) { return "Maç videonuzda “Rakip dayanamadı” yazıyor. Rakip takım bunu alay sandı." + (v(s, "1a") ? " Mentorunuz hâlâ geciken bakımın başında." : v(s, "1c") ? " Deniz Hanım da videoyu görmüş." : " Yorumlar uzuyor."); },
      sec: [["Sil, kısa bir özür yaz", "Yanlış anlama daha fazla yayılmadı.", "Görmeyenler ne silindiğini sormaya başladı.", "kart:Özür dileriz", "zaman"],
        ["Önce rakip pite git", "Yüz yüze konuştunuz, kırgınlık kalmadı.", "Sen dönene kadar video yirmi dakika daha yayında kaldı.", "pm01", "insan"],
        ["Yazıyı mentorla düzelt", "Yeni yazı iki takımı da anlattı, video yerinde kaldı.", function (s) { return v(s, "1a") ? "Mentor robotu bıraktı, bakım biraz daha uzadı." : "Doğru cümleyi bulmak yarım saat sürdü."; }, "r00", "kanit"]] },
    { saat: "11.20", ad: "Jüri erken uğradı", neden: "Jüri ezberi değil, işi yapanın anlattığını arar.", esya: "sc00",
      metin: function (s) { return "İki jüri üyesi pite geldi. Sunuma hazırlanan üç kişiden yalnız sen buradasın." + (v(s, "2a") ? " İlk soruları silinen video." : v(s, "2b") ? " Rakip pitte seni konuşurken görmüşler." : " Ellerindeki telefonda yeni yazınız açık."); },
      sec: [["Hemen sen başla", "Jüriyi bekletmedin, atölyeyi sayılarla anlattın.", "Robot sorularında takıldın, iki cevap eksik kaldı.", "po01", "zaman"],
        ["Beş dakika iste", "Üçünüz toplandınız, herkes kendi işini anlattı.", "Görüşme kısaldı, atölye sayılarına sıra gelmedi.", "m10", "kanit"],
        ["Robotun başındaki Ece’yi çağır", "Ece yaptığı parçayı anlattı, jüri sorularını ona sordu.", function (s) { return v(s, "1a") ? "Sabah geciken bakım yine durdu, kontrol listesi yarım kaldı." : "Robotun kontrol listesi yarım kaldı."; }, "m04", "insan"]] },
    { saat: "13.00", ad: "Can robota dokunmak istiyor", neden: "Çocuk eliyle denediğini hatırlar; pitte ise önce güvenlik gelir.", esya: "gozluk",
      metin: function (s) { return "Sekiz yaşındaki Can pitin önünde, ailesiyle. İçeride matkap çalışıyor." + (v(s, "1b") ? " Deniz Hanım da robotu görmeye geldi." : v(s, "3c") ? " Ece yarım kalan listeyi bitirmeye uğraşıyor." : " Sıradaki maça az kaldı."); },
      sec: [["İşi durdur, gözlük tak, robotu göster", function (s) { return "Robot kapalıyken Can tekerleği eliyle çevirdi." + (v(s, "1b") ? " Deniz Hanım da robotu gördü." : ""); }, function (s) { return v(s, "3c") ? "Pit on dakika durdu, Ece’nin listesi yine bekledi." : "Pitte iş on dakika durdu."; }, "m01", "insan"],
        ["Masada dişlileri eline ver", "İki dişlinin ters yöne döndüğünü kendi buldu.", function (s) { return "Robota yaklaşamadı, gözü pitte kaldı." + (v(s, "1b") ? " Deniz Hanım da robotu göremedi." : ""); }, "m02", "kanit"],
        ["Maçtan sonraya saat ver", "Pit güvende kaldı, iş aksamadı.", function (s) { return "15.10 için söz verdin, unutmaman gerek." + (v(s, "1b") ? " Deniz Hanım bekleyemedi." : ""); }, "kart:15.10|Can", "zaman"]] },
    { saat: "14.30", ad: "Haberci fotoğraf istiyor", neden: "İzin, fotoğraf çekilmeden alınır; yayılan kare geri gelmez.", esya: "pm00",
      metin: function (s) { return "Yerel gazeteci bütün takımı çekmek istiyor. İki üyenin fotoğraf izni yok." + (v(s, "4a") ? " Can’ın robotla anını da soruyor." : v(s, "4b") ? " Dişlilerle oynayan Can’ı da soruyor." : " Can’a verdiğin saate kırk dakika var."); },
      sec: [["Yalnız izni olanları çek", "Haber gülen yüzlerle çıktı.", "İki arkadaşın kenarda bekledi, birinin canı sıkıldı.", "kart:İzin var", "zaman"],
        ["Robotu ve çalışan elleri çek", "Kimse dışarıda kalmadı, kimsenin yüzü görünmedi.", "Haber küçük çıktı, takımı tanıtan bir yazı istediler.", "m05", "insan"],
        ["Ailelerden izin iste", "Bir aile hemen izin verdi, kararı onlara bıraktın.", function (s) { return "Öbür cevap gelmedi, haber yarına kaldı." + (v(s, "4c") ? " Telefondayken 15.10’u kaçırdın." : ""); }, "kart:İzin|bekleniyor", "kanit"]] },
    { saat: "16.00", ad: "Yirmi dakikan kaldı", neden: "Kısa sürede biten tek iş, yarım kalan üç işten iyidir.", esya: "pa03",
      metin: function (s) { return "Herkes toplanıyor. Kalan sürede tek bir işi düzgün bitirebilirsin." + (v(s, "4c") ? v(s, "5c") ? " Can’a robotu senin yerine Ece göstermiş." : " Can 15.10’da geldi, robotu gördü." : v(s, "5a") ? " Fotoğrafta olmayan iki arkadaşın masayı siliyor." : " Pit ilk kez sessiz."); },
      sec: [["Teşekkürleri yaz", function (s) { return "Deniz Hanım" + (v(s, "2b") ? ", rakip takım" : "") + " ve gönüllüler adlarıyla teşekkür aldı."; }, "Günün sayıları deftere girmedi.", "kart:Teşekkürler", "insan"],
        ["Günün kayıtlarını gir", function (s) { return "Ziyaretçiler ve harcamalar yazıldı." + (v(s, "3b") ? " Jüriye söyleyemediğin sayılar da hazır." : ""); }, "Teşekkürler yarına kaldı.", "sc01", "kanit"],
        ["Yarının nöbetini kur", function (s) { return "Yarın pitte her an sunumu bilen iki kişi olacak." + (v(s, "3a") ? " Eksik kalan cevapları da paylaştınız." : v(s, "3c") ? " Kontrol listesine de sahip çıkan var." : ""); }, "Teşekkürler ve kayıtlar yarına kaldı.", "kart:Yarın|nöbet", "zaman"]] }
  ];
  /* akşama açık kalan işler: [koşul, iş, ona çalıştıran dersin kimliği ve adı]. veri.js burada yüklenmez; ders gerçekten var mı, adı aynı mı pr-gunu.test.js bakar */
  var KALAN = [
    [function (s) { return v(s, "1b") && !v(s, "4a"); }, "Deniz Hanım’a robotu göster", "ph01l03", "Takip"], [function (s) { return v(s, "1c") && !v(s, "6a"); }, "Deniz Hanım’ın sorularını cevapla", "ph01l01", "Sponsor ne duymak ister?"], [function (s) { return v(s, "2a"); }, "Silinen videoyu soranlara ne olduğunu yaz", "pm02l01", "Paylaşmadan önce"],
    [function (s) { return v(s, "3a") && !v(s, "6c"); }, "Jüride takıldığın iki soruya çalış", "pa00l05", "Jüri görüşmesi"], [function (s) { return v(s, "3b") && !v(s, "6b"); }, "Atölye sayılarını sunumun başına al", "pa00l05", "Jüri görüşmesi"], [function (s) { return v(s, "3c") && !v(s, "6c"); }, "Robotun kontrol listesini bitir", "m10l03", "Maç arası 8 dakika"],
    [function (s) { return v(s, "4c") && v(s, "5c"); }, "Can’a 15.10’u neden kaçırdığını yaz", "po00l03", "Duyarlı profesyonellik"], [function (s) { return v(s, "5a"); }, "Fotoğrafta olmayan iki arkadaşınla konuş", "pm02l01", "Paylaşmadan önce"], [function (s) { return v(s, "5b"); }, "Gazeteciye tanıtım yazısını gönder", "pm00l02", "Hikâyeyi kur"], [function (s) { return v(s, "5c"); }, "Öbür ailenin cevabını gazeteciye ilet", "pm02l01", "Paylaşmadan önce"],
    [function (s) { return !v(s, "6a"); }, "Teşekkürleri yaz", "ph02l04", "Teşekkür"], [function (s) { return !v(s, "6b"); }, "Günün kayıtlarını gir", "pt02l03", "Her kuruş görünür"]
  ];
  var EGILIM = { insan: "Bugün en çok insanlara vakit ayırdın.", kanit: "Bugün en çok işi sağlama aldın.", zaman: "Bugün en çok zamanı korudun." };
  function soyle(x, s) { return typeof x === "function" ? x(s) : x; }
  function no(c) { return "abc".indexOf(c); }
  function ozet(s) {
    var say = {}, en, l; SAHNE.forEach(function (x, i) { var e = x.sec[no(s[i])][4]; say[e] = (say[e] || 0) + 1; }); l = Object.keys(say).sort(function (a, b) { return say[b] - say[a]; }); en = l.length > 1 && say[l[0]] === say[l[1]] ? "Bugün tek bir şeye yaslanmadın, duruma göre seçtin." : EGILIM[l[0]];
    return { cumle: en, iz: SAHNE.map(function (x, i) { var c = x.sec[no(s[i])]; return [x.saat, c[0], soyle(c[1], s)]; }), kalan: KALAN.filter(function (k) { return k[0](s); }).map(function (k) { return k.slice(1); }) };
  }
  if (typeof module !== "undefined") { module.exports = { SAHNE: SAHNE, ozet: ozet, soyle: soyle }; return; }

  var kok = document.getElementById("gun"), H = document.documentElement, P = window.PIT, tema = document.querySelector('meta[name="theme-color"]'), z = RENK["public-relations"][0], s = "";
  document.body.classList.add("salon"); H.style.setProperty("--z", z); tema.content = z; if (!P) document.body.classList.add("duz");
  function n(t, c, y) { var e = document.createElement(t); if (c) e.className = c; if (y != null) e.textContent = y; return e; }
  function dugme(y, is, c) { var b = n("button", c || "dugme", y); b.type = "button"; b.onclick = is; return b; }
  function ekran(sinif, ust, ic) { var p = n("div", "metin"), b = n("div", "pencere"), ilk = !kok.firstChild, h; p.append.apply(p, ic); kok.className = sinif; kok.replaceChildren(ust, b, p); scrollTo(0, 0); h = p.querySelector("h1"); if (!ilk) { h.tabIndex = -1; h.focus({ preventScroll: true }); } yerles(); }
  function yerles() { var b = kok.querySelector(".pencere"); if (!P || !b) return; b = b.getBoundingClientRect(); P.bolge(b.left, b.top, b.width, b.height); }
  function pullar(i) { var u = n("div", "oyunust"), p = n("div", "pullar"); p.setAttribute("role", "img"); p.setAttribute("aria-label", "Sahne " + (i + 1) + ", toplam " + SAHNE.length); SAHNE.forEach(function (_, j) { p.append(n("i", j === i ? "simdi" : j < i ? "iyi" : "")); }); u.append(p, dugme("Bitir", giris, "bitir")); return u; }
  function adres(h) { try { history.replaceState(null, "", h || location.pathname); } catch (x) { /* file:// */ } }
  function giris() { s = ""; if (location.hash) adres(""); if (P) { for (var i = 0; i < 6; i++) P.koy(i, []); P.koy(0, ["ph00"]); P.koy(1, ["pm02"]); P.koy(4, ["pm00"]); P.git(-1); }
    ekran("giris", KAYIT.ust("pr-gunu.html", "index.html"), [n("h1", "", "PR masasında bir gün"), n("p", "", "Yarışma günü pitin önündeki masa sende. Altı an gelecek, her birinde bir yol seç. Hiçbiri bedava değil."), dugme("Günü başlat", function () { if (P) for (var i = 0; i < 6; i++) P.koy(i, []); sahne(0); })]); }
  function sahne(i) {
    var x = SAHNE[i], l = n("div", "secenek"); if (P) { P.koy(i, [x.esya]); P.git(i); }
    x.sec.forEach(function (c, j) { l.append(dugme(c[0], function () { s += "abc"[j]; TINI.cal("sec"); sonuc(i); }, "sik")); });
    ekran("an", pullar(i), [n("p", "saat", x.saat), n("h1", "", x.ad), n("p", "", x.metin(s)), l]);
  }
  function sonuc(i) {
    var x = SAHNE[i], c = x.sec[no(s[i])], d = n("dl"); if (P) P.koy(i, [x.esya, c[3]]);
    [["Kazandın", c[1]], ["Bedeli", c[2]]].forEach(function (y) { var w = n("div"); w.append(n("dt", "", y[0]), n("dd", "", soyle(y[1], s))); d.append(w); });
    ekran("an", pullar(i), [n("p", "saat", x.saat), n("h1", "", c[0]), d, n("p", "", "Neden önemli? " + x.neden), dugme(i < 5 ? "Saat " + SAHNE[i + 1].saat : "Günün özeti", function () { if (i < 5) sahne(i + 1); else son(); })]);
  }
  function son() {
    TINI.cal("bitti"); var o = ozet(s), iz = n("ol", "iz"), k = n("ul", "kalan"), alt = n("div", "alt"), ust = n("div", "oyunust"); ust.append(n("span", "", "Günün özeti"), dugme("Bitir", giris, "bitir")); if (P) { P.git(-1); }
    o.iz.forEach(function (y) { var li = n("li"), w = n("div"); w.append(n("strong", "", y[1]), n("p", "", y[2])); li.append(n("b", "", y[0]), w); iz.append(li); }); o.kalan.forEach(function (y) { var li = n("li"), a = n("a"), w = n("span", "", y[0]); a.href = "ders.html#" + y[1]; w.append(n("small", "", "Ders: " + y[2])); a.append(w); li.append(a); k.append(li); });
    adres("#aksam/" + s); /* dersin çarpısı bu özete döner */
    alt.append(dugme("Günü yeniden yaşa", function () { s = ""; adres(""); for (var i = 0; P && i < 6; i++) P.koy(i, []); sahne(0); })); ekran("aksam", ust, [n("h1", "", o.cumle), n("h2", "", "Yarına kalanlar"), k, n("h2", "", "Günün izi"), iz, alt]);
  }
  addEventListener("resize", function () { if (P) P.boyut(); yerles(); }); if (document.fonts) document.fonts.ready.then(yerles); var don = location.hash.match(/^#aksam\/([abc]{6})$/);
  if (don) { s = don[1]; SAHNE.forEach(function (x, i) { if (P) P.koy(i, [x.esya, x.sec[no(s[i])][3]]); }); son(); } else giris();
})();
