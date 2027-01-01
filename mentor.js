/* Mentor planları: 40 dakika = 5 soru + 10 ders + 10 simülasyon + 10 elinle yap + 5 kapanış.
   ders: ders kimliği; el: ELINLE'deki ünite (metni oradan okunur); sim: [klasör, ad, ne yapılır]; tel: bilgisayar yoksa telefonda açılan oyun, aynı 10 dakikada; yok: ikisi de yoksa yapılacak iş. giris ve son: [soru, beklenen cevap]. */
(function () {
  "use strict";
  var SURE = [5, 10, 10, 10, 5];
  var PLAN = [
    { id: "ilk-toplanti", ad: "İlk toplantı", amac: "Yeni gelenler bir maçı ve robotun içini tanır.", ders: "pt00l05", el: "pt00",
      giris: ["Bir robot maçı tek başına kazanabilir mi?", "Zor. Üç robot aynı tarafta oynar, buna ittifak denir."],
      sim: ["kesit", "İçeri yolculuk", "Robotun içine girin. Bir kişi sürsün, ötekiler gördükleri parçanın adını söylesin."],
      tel: ["gercek-boy.html", "Gerçek boyutunda", "Ekranı bir kartla ayarlayın. Rulman, zincir ve cıvatayı bulup robotta nerede durduklarını tahmin edin."],
      yok: "Herkes bir robot çizsin. Oyun parçasını yerden alan, taşıyan ve bırakan yeri işaretlesin.",
      son: ["Üç robot da aynı işi yaparsa ne olur?", "Aynı yerde sıkışırlar, öbür işler boş kalır. İttifak işi bölüşür."] },
    { id: "disli-tork", ad: "Dişli ve tork", amac: "Dişli oranının hızı ve torku nasıl değiştirdiği görülür.", ders: "m02l03", el: "m02",
      giris: ["Aynı motorla daha ağır bir yük nasıl kaldırılır?", "Dişli oranını büyüterek. Mil yavaşlar, torku artar."],
      sim: ["aktarma", "Aktarma atölyesi", "Görevler’den “Tork”u açın, 20 kg’ı 1 metre kaldırın."],
      tel: ["veri-avi.html", "Veri sayfası avı", "İlk iki avı birlikte yapın: kilit noktası ve en yüksek güç."],
      yok: "12 dişli, 48 dişliyi çeviriyor. Oranı, hızı ve torku kâğıtta bulun. Cevap: 4 : 1, hız dörtte bir, tork 4 kat.",
      son: ["Oran 5 : 1. Hız ve tork ne olur?", "Hız beşte bire iner. Kayıp sayılmazsa tork 5 katına çıkar."] },
    { id: "elektrik", ad: "Elektrik güvenliği", amac: "Robota güvenle yaklaşılır, kablo ve kesici birlikte seçilir.", ders: "e00l05", el: "e04",
      giris: ["Robota dokunmadan önce ne yaparsın?", "Robotu devre dışı bırakır, kolu indirir ya da desteklersin. Sonra gücü kesip aküyü söker, pnömatik varsa havayı boşaltırsın."],
      sim: ["tezgah", "Tezgâh", "Görevler’den “Kabloyu kesiciye korut”u açın. Kablo erimesin, kesici atsın."],
      tel: ["atolye.html", "Atölyede ne yanlış?", "“Robotun başı” sahnesini birlikte açın. Dokunmadan önce herkes gördüğü tehlikeyi söylesin."],
      yok: "40, 30 ve 20 A kesiciyi 18, 14 ve 12 AWG kabloyla eşleştirin. Cevap: 40 A ile 12, 30 A ile 14, 20 A ile 18. Güncel kılavuza da bakın.",
      son: ["Kesici motoru mu korur, kabloyu mu?", "Kabloyu. Akım fazla olunca yolu açar, kablo aşırı ısınmaz."] },
    { id: "surus", ad: "Sürüş", amac: "İki tarafın hız farkının robotu nasıl döndürdüğü anlaşılır.", ders: "r02l02", el: "r02",
      giris: ["Tekerlekleri yana dönmeyen robot nasıl sağa döner?", "Sol taraf daha hızlı döner, robot sağa kıvrılır."],
      sim: ["saha", "Ayarla ve sür", "“Slalom”u seçip sırayla sürün. Her turda yalnız bir ayarı değiştirin."],
      tel: ["uc-hak.html", "Üç hakkın var", "Üç kişilik gruplar üç hakkını ayrı ayrı seçsin. Sonra herkes seçiminin bedelini anlatsın."],
      yok: "İki kişi yan yana durup sol ve sağ tekerlek olsun. Grup “düz”, “sağa kavis”, “yerinde dön” desin, ikisi yürüsün.",
      son: ["Sol taraf ileri, sağ taraf aynı hızda geri dönerse?", "Robot olduğu yerde sağa döner."] },
    { id: "ilk-kod", ad: "İlk kod", amac: "Robotun oku, karar ver, komut ver döngüsü kurulur.", ders: "r01l01", el: "r00",
      giris: ["Robot duvara gelmeden durması gerektiğini nereden bilir?", "Sensörü okur, karar verir, motora komut verir. Sonra baştan."],
      sim: ["otonom", "Otonom kur", "İlk iki görevi yapın: “Bir yere git” ve “Sıraya diz”."],
      yok: "Bir kişi robot olsun. Grup ona tek tek komut versin: bir adım ileri, sağa dön, dur. Kapıya kadar götürün.",
      son: ["Sensör saniyede 50 yerine 3 kez okunursa ne olur?", "Robot iki okuma arasında çok yol gider, geç durur."] },
    { id: "scout", ad: "Scout", amac: "Herkes aynı şeyi aynı biçimde saymayı dener.", ders: "sc00l02", el: "sc00",
      giris: ["Altı robotu tek kişi izleyebilir mi?", "Hayır. Gözü birindeyken ötekilerin yaptığını kaçırır."],
      sim: ["atis", "Atış poligonu", "Bir kişi on atış yapsın. Ötekiler gireni ve kaçanı ayrı ayrı yazıp karşılaştırsın."],
      yok: "Bir kişi kutuya on kâğıt top atsın. Ötekiler gireni ve kaçanı ayrı ayrı yazıp karşılaştırsın.",
      son: ["“İyi sürücü” gözlem mi, yorum mu?", "Yorum. Gözlem sayılabilir: “8 atış girdi.”"] },
    { id: "sponsor", ad: "Sponsor mesajı", amac: "Kısa ve net bir ilk e-posta taslağı çıkar.", ders: "ph01l02", el: "ph01",
      giris: ["Bir şirket takıma neden destek olsun?", "Desteğin nereye gittiğini ve karşılığında ne olacağını görürse."],
      sim: ["sezon", "Sezon", "Görevler’den “Önce ne biter?”i açın. İşleri doğru sıraya koyun."],
      tel: ["sponsor.html", "Sponsora anlat", "Bir konu seçin. Her parçada önce herkes oyunu söylesin, sonra dokunun. Çıkan cümleyi e-postaya uyarlayın."],
      yok: "Dört işi kâğıtlara yazıp dizin: görüş, teşekkür et, dosyayı yaz, şirketi araştır. Cevap: araştır, yaz, görüş, teşekkür et.",
      son: ["E-postandaki tek istek ne?", "Net olmalı: “Salı günü 10 dakika görüşebilir miyiz?”"] },
    { id: "atolyesiz", ad: "Atölyesiz bir gün", amac: "Sınıfta, alet kullanmadan sağlam yapı öğrenilir.", ders: "m07l03", el: "m07",
      giris: ["Kare bir çerçeveyi yandan itersen ne olur?", "Yana yatar. Köşeler gevşekse menteşe gibi döner."],
      sim: ["yapi", "Kır ve güçlendir", "Görevler’den “Yana yatan çerçeve”yi açın. Tek parçayla durdurun."],
      tel: ["goz-karari.html", "Göz kararı", "Beş turu birlikte oynayın. Her sıralamadan önce herkes tahminini söylesin."],
      yok: "Çevrenizde üçgen arayın: raf, merdiven, sehpa, köprü fotoğrafı. O parça olmasa neresi yamulurdu?",
      son: ["Kareyi sağlamlaştırmak için ilk ne eklersin?", "Bir çapraz. Kare iki üçgene bölünür."] }
  ];
  if (typeof module !== "undefined") { module.exports = { PLAN: PLAN, SURE: SURE }; return; }

  var kok = document.getElementById("mentor"), DERS = {};
  OYUN.yollar.forEach(function (y) { y.u.forEach(function (u) { u.d.forEach(function (d) { DERS[d.id] = { ad: d.ad, unite: u.ad, alan: y.id, yol: y.ad, adres: d.adres }; }); }); });
  function n(t, c, y) { var e = document.createElement(t); if (c) e.className = c; if (y) e.textContent = y; return e; }
  function bag(adres, ad) { var a = n("a", "git", ad); a.href = adres; return a; }
  function soru(s) { return [n("p", "soru", s[0]), n("p", "cevap", "Beklenen: " + s[1])]; }

  var sol = n("nav", "planlar"), plan = n("article", "plan"), h1 = n("h1", "", "40 dakikalık planlar");
  sol.setAttribute("aria-label", "Planlar");
  PLAN.forEach(function (p) { var a = n("a", "", p.ad); a.href = "#" + p.id; sol.append(a); });
  var govde = n("div", "govde"); govde.append(sol, plan);
  var birlikte = n("p", "birlikte", "Birlikte oynayın:"), ara = n("span"); ara.style.flexBasis = "100%"; /* ikinci satır */ birlikte.append(bag("kilavuz.html", "Sende robot, bende kılavuz"), bag("juri.html", "Jüri karşısında 60 saniye"), bag("goz-karari.html", "Göz kararı"), bag("afis.html", "Afişini yap"), ara, "Takımın için:", bag("takim.html", "Takım haritası"), bag("soru-yaz.html", "Soruyu sen yaz"));
  kok.append(KAYIT.ust("mentor.html", "index.html"), h1, birlikte, govde);

  function ciz(odak) {
    var p = PLAN.filter(function (x) { return "#" + x.id === location.hash; })[0] || PLAN[0], d = DERS[p.ders], w = ELINLE[p.el], r = RENK[d.alan], t = 0;
    Array.prototype.forEach.call(sol.children, function (a) { if (a.hash === "#" + p.id) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    document.title = p.ad + " · Mentor planı · Engineering Path";
    plan.style.setProperty("--r", r[0]); plan.style.setProperty("--ry", r[1]);
    var h = n("h2", "", p.ad), yaz = n("button", "dugme yazdir", "Yazdır"), bas = n("div", "bas"), ol = n("ol", "akis"); h.tabIndex = -1; yaz.type = "button"; yaz.onclick = function () { print(); };
    bas.append(h, yaz);
    var is = n("ol", "is"); w.a.forEach(function (x) { is.append(n("li", "", x)); });
    var pc = n("div", "pcli"), pcsiz = n("div", "pcsiz"), adim = n("p", "", p.sim[2]);
    pc.append(n("h4", "", "Bilgisayar varsa"), bag("sim/" + p.sim[0] + "/index.html", p.sim[1]), adim); pcsiz.append(n("h4", "", "Bilgisayar yoksa")); if (p.tel) pcsiz.append(bag(p.tel[0], p.tel[1]), n("p", "", p.tel[2])); pcsiz.append(n("p", "", (p.tel ? "Telefon da yoksa: " + p.yok.charAt(0).toLocaleLowerCase("tr") + p.yok.slice(1) : p.yok)));
    [
      ["Giriş sorusu", soru(p.giris)],
      ["Ders", [bag(d.adres, d.ad), n("p", "", "Dersler, " + d.yol + ", " + d.unite + ". Tek ekranda birlikte yapın; her tahminde önce herkes el kaldırsın.")]],
      ["Simülasyon", [pc, pcsiz]],
      ["Elinle yap: " + w.ad, [is].concat(w.g ? [n("p", "gozet", "Mentor baştan sona yanında durur.")] : [])],
      ["Kapanış sorusu", soru(p.son)]
    ].forEach(function (b, i) {
      var li = n("li", "sure" + SURE[i]), s = n("div", "dk"), k = n("div", "ic"); s.append(n("b", "", SURE[i] + " dk"), n("span", "", t + "–" + (t += SURE[i]))); k.append(n("h3", "", b[0])); k.append.apply(k, b[1]); li.append(s, k); ol.append(li);
    });
    plan.replaceChildren(bas, n("p", "amac", p.amac), n("p", "hazirla", "Hazırla: ders için bir ekran, " + w.m.map(function (x) { return x === "Onshape" ? x : x.charAt(0).toLocaleLowerCase("tr") + x.slice(1); }).join(", ") + "."), ol);
    if (odak) { h.focus({ preventScroll: true }); if (plan.getBoundingClientRect().top > innerHeight * 0.3 || plan.getBoundingClientRect().top < 0) plan.scrollIntoView({ behavior: KAYIT.K.az || matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); }
  }
  addEventListener("hashchange", function () { ciz(true); }); ciz(false);
})();
