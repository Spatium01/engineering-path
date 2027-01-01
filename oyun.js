/* Ekranlar: hol, salon, soru, tekrar, sözlük, profil. Yazılar duvarda durur; .sergi kutusu parçanın yerini verir. */
(function () {
  "use strict";
  /* yayın geçişi: tarayıcı sakladığı eski sayfayı bu yeni betikle açtıysa sayfa bir kez yenilenir. Yenileme yetmezse oyun eksikle sürer */
  var SV = "?v=8", ben = document.currentScript;
  if (ben && /^http/.test(location.protocol) && ben.src.indexOf(SV) < 0) try { if (sessionStorage.getItem("ep-gecis") !== SV) { sessionStorage.setItem("ep-gecis", SV); location.reload(); return; } } catch (o) { /* kapalı */ }
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var O = window.OYUN, S = window.SALON, ana = document.getElementById("ekran"), K = KAYIT.K, yaz = KAYIT.yaz, sahneye = function () {};
  /* oyunun iki girişi; "ana" ikisinin ortak kapısıdır */
  var GIRIS = { muhendislik: ["technical", "Mühendislik", RENK.mechanics[0], "Mekanik, CAD, elektrik, yazılım ve strateji"], pr: ["pr", "PR ve takım", RENK.cad[0], "Medya, sponsorluk, outreach ve ödüller"] }, SIRA = O.yollar.filter(function (y) { return y.g === "technical"; }).concat(O.yollar.filter(function (y) { return y.g !== "technical"; }));

  function e(t, o) { var a = t.split("."), n = document.createElement(a[0]), k; n.className = a.slice(1).join(" "); for (k in o) if (k === "ac") n.onclick = o[k]; else if (o[k] != null && o[k] !== false) n.setAttribute(k, o[k] === true ? "" : o[k]); for (k = 2; k < arguments.length; k++) if (arguments[k] != null && arguments[k] !== false) n.append(arguments[k]); return n; }
  function el(t, o, l) { return e.apply(0, [t, o].concat(l)); }
  function simge(d) { var s = document.createElement("span"); s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; return s.firstChild; }
  var GERI = "M15 5l-7 7 7 7", KAPAT = "M6 6l12 12M18 6L6 18", ILERI = "M9 5l7 7-7 7", TIK = "M5 12.5l4.500 4.500L19 7.500", CARPI = "M7 7l10 10M17 7L7 17";
  function bul(f) { for (var y of O.yollar) for (var u of y.u) for (var d of u.d) { var c = f(d, u, y); if (c) return c; } }
  function dersBul(id) { return bul(function (d, u, y) { return d.id === id && { d: d, u: u, y: y }; }); }
  /* soru havuzda durur; dersi listeden çıkmış olsa da Tekrar'da açılır. Ünitesini sirada.js bulur; yoksa soru yalnız alanıyla görünür (ad) */
  function soruBul(id) { var q = O.havuz[id], y = q && yol(q.alan), u = q && SIRADA.unite(O.yollar, id); if (u) y = O.yollar.find(function (y) { return y.u.indexOf(u) >= 0; }); return y && { q: q, y: y, u: u || y.u[0], ad: u ? u.ad : y.ad }; }
  function yol(id) { return O.yollar.find(function (y) { return y.id === id; }); }
  function biten(u) { return u.d.filter(function (d) { return K.ders[d.id]; }).length; }
  function tamam(u) { return u.d.every(function (d) { return d.ek || K.ders[d.id]; }); }
  /* alanın sıradaki dersi; ana sayfanın önerdiği ders bu alandaysa odur */
  function siradaki(y) { var s = KAYIT.sonraki(); if (s && s.y === y) return s; for (var u of y.u) if (!K.gec[u.id]) for (var d of u.d) if (!K.ders[d.id]) return { d: d, u: u }; }
  function git(d) { return d.adres; }
  function dersSay(y) { var n = 0, t = 0; y.u.forEach(function (u) { n += biten(u); t += u.d.length; }); return [n, t]; }
  function buyuk(s) { return s.charAt(0).toLocaleUpperCase("tr") + s.slice(1); }
  if (!yol(K.yol)) K.yol = "mechanics";

  /* ===== Sorular ve sözlük ilk ekrandan sonra iner (iskelet.js). Onlarsız çizilemeyen ekran açılırsa goster() önce burayı bekler ===== */
  var ICERIK = ["veri.js", "ders/mufredat.js", "ders/soru-mechanics.js", "ders/soru-cad.js", "ders/soru-electronics.js", "ders/soru-robotics.js", "ders/soru-strategy.js", "ders/soru-media.js", "ders/soru-public-relations.js", "ders/soru-outreach.js", "ders/soru-award-writing.js", "ders/seviye.js", "ders/elinle.js", "sozluk-parca.js", "sekiller.js"], GEREK = { ders: 1, tekrar: 1, karma: 1, dene: 1, sozluk: 1, gun: 1, profil: 1, bitti: 1 }, icerik = false, bekleyen = null;
  function icerikGetir(f) {
    if (icerik) return f(true); if (bekleyen) return bekleyen.push(f); bekleyen = [f]; var kalan = ICERIK.length, hata = false;
    ICERIK.forEach(function (u) { var b = document.createElement("script"); b.async = false; b.src = u + SV; b.onload = b.onerror = function (o) { if (o.type === "error") hata = true; if (--kalan) return; var l = bekleyen, N = window.OYUN; bekleyen = null; window.OYUN = O;
      if (!hata) { O.havuz = N.havuz; O.sozluk = N.sozluk; N.yollar.forEach(function (y, i) { y.u.forEach(function (u, j) { u.d.forEach(function (d, k) { O.yollar[i].u[j].d[k].q = d.q; }); }); }); var n = K.tekrar.length; K.tekrar = K.tekrar.filter(soruBul); eskidi = K.tekrar.length < n; icerik = true; }
      l.forEach(function (f) { f(!hata); }); }; document.head.append(b); });
  }
  function yukleniyor() { kur("tanit", null, ust(), e("section.yazi.yalin", { role: "status" }, e("h1", { tabindex: -1 }, "Yükleniyor"))); sahneye = function () { if (S) S.dur(); }; sahneye(); }
  function yuklenmedi() { kur("tanit", null, ust(), e("section.yazi.yalin", {}, e("h1", { tabindex: -1 }, "Bu ekran yüklenemedi"), e("p", {}, "İnternetini kontrol edip yeniden dene."), e("div.ikili", {}, e("button.dugme", { type: "button", ac: function () { ac(); } }, "Yeniden dene")))); sahneye = function () { if (S) S.dur(); }; }

  /* ===== Sahneye bağ ===== */
  /* örtü: 0 kapalı, 1 tepede toplanmış, 2 kalkmış */
  function ort(u) { var n = biten(u), t = u.d.length; return tamam(u) ? 2 : n / t * 0.72; }
  function kutu(n) { var b = n.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }
  function sergile(y, u, o) { if (!S) return; S.boyut(); var n = ana.querySelector(".sergi"); if (!n) return; S.salon({ id: y.id, renk: RENK[y.id][0], u: y.u, i: Math.max(0, y.u.indexOf(u)), hol: girisi(y), kapi: alanlar(girisi(y)).indexOf(y) }, kutu(n), Object.assign({ kalk: ort }, o)); }
  function kur(ad, y) { document.body.className = y ? RENK[y.id][1] === "#fff" ? "salon" : "salon acik " + y.id : "hol"; var z = y ? RENK[y.id][0] : KOYU ? "#12110f" : "#f5f4f4"; document.documentElement.style.setProperty("--z", z); document.querySelector("meta[name=theme-color]").content = y || !KOYU ? z : "#232323"; /* koyu holün duvarı */ ana.className = ad; ana.textContent = ""; for (var i = 2; i < arguments.length; i++) if (arguments[i]) ana.append(arguments[i]); }
  function ust() { return KAYIT.ust("", ""); }
  function girisi(y) { return y.g === "technical" ? "muhendislik" : "pr"; }
  function alanlar(id) { return O.yollar.filter(function (y) { return y.g === GIRIS[id][0]; }); }
  function holVeri(id) { return alanlar(id).map(function (y) { var s = siradaki(y), u = s ? s.u : y.u[y.u.length - 1]; return { renk: RENK[y.id][0], unite: u.id, kalk: ort(u) }; }); }
  /* sıradaki ders bu holdeyse ana sayfadakiyle aynıdır; değilse holün kendi ilk dersi */
  function devam(a, y) { var s = KAYIT.sonraki(), h = s && a.indexOf(s.y) < 0 && [y].concat(a).map(siradaki).find(Boolean); return h ? e("a.dugme", { href: git(h.d) }, devamYazi(h.d)) : tekDevam() || siradakiDugme(); }
  function devamYazi(d) { var y = KAYIT.yer(d.id); return e("span", {}, "Devam et: " + d.ad, y ? e("small", {}, y) : null); }
  function darMi() { return innerWidth < 900 || innerWidth <= 1000 && innerHeight < 500; } /* stil.css ile aynı sınır */
  /* kapıları sahnedeki yerine oturtur; geniş ekranda kapı bağlantının kendisidir */
  function kapilariKoy(id, boy, dar) {
    if (!S) return; S.boyut(); var W = document.documentElement.clientWidth, H = innerHeight, h = S.holler[id]; if (darMi()) { ana.querySelector(".kapilar").classList.remove("kisa"); ana.querySelectorAll(".kapi").forEach(function (n) { n.style.left = n.style.top = n.style.width = n.style.height = ""; }); /* geniş ekrandan daralınca eski ölçü kalmasın */ var k = kutu(ana.querySelector(".sergi")); S.hol(id, k, Math.max(dar[0], 3.5 * k[2] / k[3]), dar[1]); return; }
    var et = Math.max.apply(null, [].map.call(ana.querySelectorAll(".kapi div"), function (n) { return n.offsetHeight; })) + 8, yazi = ana.querySelector(".karsila").getBoundingClientRect().bottom + scrollY + 18; /* kapı üstü yazısı başlığa binmesin */
    var o = Math.min((W - 56) / h.top, H * 0.52 / boy), yer = H * 0.83; if (id === "muhendislik") yer = Math.max(H * 0.75, Math.min(H * 0.8, yazi + et + boy * o)); o = Math.min(o, (yer - yazi - et) / boy); var cy = yer - 2.6 * o; /* yer: kapıların bastığı çizgi; Mühendislikte altında robotun şeridi kalır, kısa pencerede kapılar küçülmesin diye biraz iner */ S.hol(id, [28, cy - 1, h.top * o, 2], h.top, null);
    ana.querySelector(".kapilar").classList.toggle("kisa", S.kapiKutu(id, 0)[2] < 126); /* dar kapıda ders sayısı tek satıra sığmaz, yalnız biten yazılır */
    ana.querySelectorAll(".kapi").forEach(function (n, i) { var b = S.kapiKutu(id, i), u = n.querySelector("div").offsetHeight + 8; n.style.left = b[0] + "px"; n.style.width = b[2] + "px"; n.style.top = b[1] - u + "px"; n.style.height = b[3] + u + "px"; });
  }
  function kapiListe(a) { return el("ul.kapilar", {}, a.map(function (k) { return e("li", {}, e("a.kapi", { href: k[0], style: "--r:" + k[1][0] + ";--ry:" + k[1][1] }, e("div", {}, e("strong", {}, k[2]), el("span", {}, [].concat(k[3]))))); })); }

  function salonIsleri(l) { return l.map(function (y) { var u = (siradaki(y) || { u: y.u[0] }).u; return function () { S.sergiIsit(u, y.u.indexOf(u), ort(u)); }; }); } /* her salonda ilk görünecek parça */

  /* ===== "FRC nedir?": üç kare. İlk girişte bir kez kendiliğinden açılır, sonra ana sayfadaki bağlantıyla (#frc). Sahneler ana girişin ve Mühendislik holünün kendisidir ===== */
  var KARE = [["FRC nedir?", "FRC, lise takımlarının robot yarışmasıdır. Her sezon yeni bir oyun gelir; robotu tasarlar, kurar ve kodlarsın."], ["Maça çık", "Üç takım bir ittifak kurar, karşı ittifakla oynar. Bugünkü rakibin yarın ortağın olabilir."], ["Takımı anlat", "Sponsor bulur, okullara gider, emeğinizi jüriye anlatırsın. En büyük ödül robota değil, yarattığınız etkiye verilir."]];
  function tanitEkrani(i) {
    var basla = !Object.keys(K.ders).length, son = i === KARE.length - 1, geldi = location.hash === "#frc" && history.state ? history.state.tanit : null, taze = true, kapandi = false; K.tanit = 1; yaz();
    function kapat() { if (kapandi) return; kapandi = true; if (geldi != null) history.back(); else if (location.hash.length > 1) location.hash = ""; else ac(); } /* geldi: site içinden açıldıysa önceki ekranın adresi */
    kur("tanit", null, ust(), e("div.sergi"), e("section.yazi", {}, e("div.sirada", {}, el("div.pullar", { role: "img", "aria-label": "FRC nedir? " + KARE.length + " karenin " + (i + 1) + ".si" }, KARE.map(function (_, j) { return e("i", { "class": j === i ? "simdi" : j < i ? "iyi" : null }); })), son ? null : e("button.gec", { type: "button", ac: kapat }, "Geç")),
      e("h1", { tabindex: -1 }, KARE[i][0]), e("p", {}, KARE[i][1]), e("div.ikili", {}, e("button.dugme", { type: "button", ac: function () { if (son) kapat(); else gecir(function () { tanitEkrani(i + 1); sahneye(); basa(); }); } }, !son ? "Sıradaki" : geldi && geldi !== "#" ? "Bitir" : "Ana sayfaya geç"), basla ? tekDevam(true) : null)));
    sahneye = function () {
      if (!S) return; S.boyut(); var k = kutu(ana.querySelector(".sergi")), o = k[2] / k[3], h, gen;
      if (i === 1) { S.holKur("muhendislik", holVeri("muhendislik"), 0); h = S.holler.muhendislik; gen = darMi() ? Math.max(5.2, 3.9 * o) : Math.max(7.6, 4.4 * o); S.hol("muhendislik", k, gen, 0.1 - h.top / 2 + gen / 2); /* sol kenar HUB, robotun gezdiği yer içeride */ if (taze) S.saha().basla(); }
      else { S.holKur("ana", [{ renk: GIRIS.muhendislik[2] }, { renk: GIRIS.pr[2] }]); h = EP.calm; if (!i && taze) EP.calm = true; S.hol("ana", k, Math.max(i ? 4 : 4.6, (i ? 4 : 3.6) * o), S.holler.ana.x[i ? 1 : 0]); if (!i && taze) { if (robotVar()) butunRobot().rotation.y = -0.62; S.ciz(); EP.calm = h; } } /* ilk kare nereden gelinirse gelinsin aynı: kamera yürümeden yerinde, robot aynı açıda */
      taze = false;
      S.bosta([function () { S.holKur("muhendislik", holVeri("muhendislik"), 0); S.holIsit("muhendislik"); }]);
    };
  }

  /* ===== Ana giriş: iki büyük kapı ===== */
  function anaEkrani() {
    var donen = K.gunler.length && K.gunler.indexOf(new Date().toDateString()) < 0 ? O.yollar.reduce(function (n, y) { return y.u.reduce(function (n, u) { return n + u.d.filter(function (d) { return K.ders[d.id]; }).length; }, n); }, 0) : 0; /* başka gün çalışmış, bugün daha ders bitirmemiş */
    var basla = !Object.keys(K.ders).length, M = window.MARKA || {}, takim = M.ad;
    kur("ev ana", null, ust(), e("div.karsila", {}, e("div.satir", {}, e("h1", { tabindex: -1 }, donen ? "Hoş geldin, " + donen + " ders bitti" : "FRC’yi oynayarak öğren"), e("div.bag", {}, e("a.nedir", { href: "#frc" }, "FRC nedir?"), gunGiris()), takim && takim !== "Spatium" ? e("span.takimadi", {}, [takim, M.no].filter(Boolean).join(" ") + " için") : null), siradakiDugme(basla)), e("div.sergi"), kapiListe(["muhendislik", "pr"].map(function (id) { var g = GIRIS[id]; return ["#" + id, [g[2], id === "pr" ? RENK.cad[1] : "#fff"], g[1], g[3]]; })), e("a.dugme.oyunagir", { href: "#oyunlar" }, "Oyna"), e("nav.ekler", { "aria-label": "Diğer sayfalar" }, e("a", { href: "#oyunlar" }, "Oyna"), e("a", { href: "dersler.html" }, "Bütün dersler"), e("a", { href: "simulasyon.html" }, "Simülasyon"), e("a", { href: "sezonlar.html" }, "Sezonlar"), e("a", { href: "mentor.html" }, "Mentorlar için")));
    sahneye = function () { if (S) S.holKur("ana", [{ renk: GIRIS.muhendislik[2] }, { renk: GIRIS.pr[2] }]); kapilariKoy("ana", 3.9, [10.6, 0]); if (S) S.bosta(["muhendislik", "pr"].flatMap(function (id) { var a = holVeri(id); return a.map(function (_, i) { return function () { S.holKur(id, a, i + 1); }; }).concat(function () { S.holIsit(id); }); }).concat(salonIsleri(alanlar("muhendislik")))); };
  }

  /* ===== Günün parçası: her gün sözlükten bir parça, bir cümle, bir soru; önceki altı güne de bakılır (#gun/<gün>). Kaydı gunun.js okur ve yazar; seri ya da ceza yok ===== */
  function gunAdi(g, o) { return new Date(g * 864e5).toLocaleDateString("tr", Object.assign({ timeZone: "UTC" }, o)); }
  function terim(id) { return O.sozluk.find(function (t) { return t.id === id; }); }
  function gunGiris() { var b = GUNUN.cevap(K.gunun, KAYIT.bugun()) >= 0; return e("a.nedir.gunun", { href: "#gun" }, "Günün parçası", b ? simge(TIK) : null, b ? e("span.sr", {}, " bitti") : null); }
  function gunEkrani(hangi) {
    var bugun = KAYIT.bugun(), gun = GUNUN.oku(hangi, bugun), g = GUNUN.sec(gun), t = terim(g.id), p = SOZLUK[g.id], y = yol(p[0]), u = { id: "sozluk", ad: "" }, onceden = GUNUN.cevap(K.gunun, gun), sonra = e("div.sonuc", { role: "status" });
    var sec = el("div.secenek", {}, g.o.map(function (id, i) { return e("button.sik", { type: "button", ac: function () { K.gunun = GUNUN.isle(K.gunun, KAYIT.bugun(), gun, i); if (i === g.d && GUNUN.kanit(gun)) KAYIT.kanitla(GUNUN.kanit(gun)); yaz(); TINI.cal(i === g.d ? "dogru" : "yanlis"); bitir(i); isaretle(); sonra.querySelector("a").focus({ preventScroll: true }); var b = sonra.getBoundingClientRect(); if (b.bottom > innerHeight - 16) scrollBy({ top: b.bottom - innerHeight + 24, behavior: EP.calm ? "auto" : "smooth" }); } }, e("span", {}, buyuk(terim(id).tr))); }));
    function bitir(i) {
      sec.querySelectorAll("button").forEach(function (b, j) { b.disabled = true; if (j === g.d || j === i) { b.classList.add(j === g.d ? "iyi" : "kotu"); b.append(simge(j === g.d ? TIK : CARPI)); } });
      var s = terim(g.o[i]); sonra.append(e("strong", {}, i === g.d ? "Doğru" : "Cevap: " + t.tr), e("p", {}, t.o), i === g.d ? "" : e("p", {}, "Seçtiğin " + s.tr + ": " + GUNUN.cumle(s.t)), siradakiDugme(), e("a.bilen", { href: "#sozluk/" + g.id }, "Sözlükte aç"));
    }
    var gunler = el("nav.yedi", { "aria-label": "Son yedi gün" }, GUNUN.yedi(bugun).map(function (d, i) { return e("a", { href: i ? "#gun/" + d : "#gun", "data-gun": d, "aria-current": d === gun && "page" }, i > 1 ? gunAdi(d, { weekday: "short" }) : i ? "Dün" : "Bugün", i > 1 ? e("span.sr", {}, " " + gunAdi(d, { day: "numeric", month: "long" })) : null); }));
    function isaretle() { gunler.querySelectorAll("a").forEach(function (b) { if (GUNUN.cevap(K.gunun, +b.dataset.gun) >= 0 && !b.querySelector("svg")) b.append(simge(TIK), e("span.sr", {}, " bitti")); }); } isaretle();
    kur("soruda gunde", y, e("header.ust.ders", {}, e("a.yuvarlak", { href: "#", "aria-label": "Ana sayfaya dön" }, simge(KAPAT)), e("strong", {}, gun === bugun ? "Günün parçası" : gun === bugun - 1 ? "Dünün parçası" : gunAdi(gun, { day: "numeric", month: "long", weekday: "long" }))), e("div.vitrin", {}, e("div.sergi")), e("section.yazi", {}, e("h1", { tabindex: -1 }, "Bu hangi parça?"), e("p", {}, GUNUN.cumle(t.t)), sec, sonra, gunler)); if (onceden >= 0) bitir(onceden);
    sahneye = function () { sergile(Object.assign({}, y, { u: [u] }), u, { yakin: true, sekil: p[1], kalk: function () { return 2; } }); };
  }

  /* ===== Oyunlar: [adres, ad, tek satır]; kapağı kapak/<ad>.webp, oyunun kendi sahnesinden. Holde beşten çoksa ilk dördü durur, "Hepsi" bütün oyunların sayfasını (#oyunlar) açar. Sezon da sim/ altındadır: telefonda bağlantısı stil.css'teki ortak kuralla gizlenir ===== */
  var OYNA = { muhendislik: [["goz-karari.html", "Göz kararı", "Dört parçayı ağırlığa ya da hıza göre sırala."], ["veri-avi.html", "Veri sayfası avı", "Gerçek motor eğrisinde istenen noktayı bul."], ["gercek-boy.html", "Gerçek boyutunda", "Parçaları ekranda gerçek boyunda gör."], ["kayit-dedektifi.html", "Maç kaydı dedektifi", "Kayıt çizgisinde sorunun başladığı anı bul."], ["tek-ariza.html", "Tek arıza, dört göz", "Duran tekerin nedenini üç kayıtla bul, açıklamayı düzelt."], ["yuz-parca.html", "Yüz parça üret", "Boşluğu ayarla, kaç parça uyuyor gör."], ["atolye.html", "Atölyede ne yanlış?", "Üç sahnede tehlikeli olanı bul."], ["uc-hak.html", "Üç hakkın var", "Sekiz iyileştirmeden üçünü seç, bedelini gör."], ["hangi-parca.html", "Hangi parça?", "Üç görünüşe bak, doğru parçayı bul."], ["robotu-kodla.html", "Robotu kodla", "Kartları sıraya diz, robot onu yapsın."], ["panoyu-kur.html", "Panoyu kur", "Kabloyu ve kesiciyi seç, gücü ver."], ["ittifak.html", "İttifak kur", "Scout kayıtlarına bak, iki takım arkadaşı seç."], ["kilavuz.html", "Sende robot, bende kılavuz", "İki kişi, tek arıza: konuşarak bulun."], ["sahtekar.html", "Sahtekâr mühendis", "Tek telefonla 4-8 kişi: terimi kim bilmiyor?"]],
    pr: [["pr-gunu.html", "PR masasında bir gün", "Yarışma gününde pit masasını sen yönet."], ["juri.html", "Jüri karşısında", "Soruyu 60 saniyede anlat."], ["afis.html", "Afişini yap", "Takımının afişini yap, uzaktan okunuyor mu bak."], ["sponsor.html", "Sponsora anlat", "Teknik bir işi, bilmeyen birine üç parçada anlat."], ["kareyi-sec.html", "Kareyi seç", "Doğru anı ve kadrajı bul, kareyi çek."], ["sim/sezon/index.html", "Sezon simülasyonu", "İşi, parayı ve sözleri takvime sığdır."]] };
  /* biten oyun: [kayıt adı, kaç kimlik birikince biter]; kaydı olmayan oyun burada yoktur. Göz kararı beş turluk bir oyunla biter, Sezon'un sayısı kayit.js'tedir. Hangi parça 8, Robotu kodla 6'da kalır: sonradan eklenen turlar eski oyuncunun tikini geri almaz */
  var BITER = { "goz-karari.html": ["ep-goz", 5], "veri-avi.html": ["ep-av", 9], "kayit-dedektifi.html": ["ep-dedektif", 8], "tek-ariza.html": ["ep-tekariza", 1], "yuz-parca.html": ["ep-parca", 5], "atolye.html": ["ep-atolye", 3], "hangi-parca.html": ["ep-hangi", 8], "robotu-kodla.html": ["ep-kodla", 6], "ittifak.html": ["ep-ittifak", 4], "panoyu-kur.html": ["ep-pano", 5], "kareyi-sec.html": ["ep-kare", 5] };
  function bittiMi(ad) { if (ad === "sim/sezon/index.html") return K.sim.sezon >= KAYIT.SIM.sezon[2]; var b = BITER[ad], l; try { l = b && JSON.parse(localStorage.getItem(b[0])); } catch (x) { l = null; } return Array.isArray(l) && l.length >= b[1]; }
  function oyna(id) { var l = OYNA[id], cok = l.length > 5; return el("nav.oyna", { "aria-labelledby": "oyna" }, [e("h2", { id: "oyna" }, "Oyna")].concat((cok ? l.slice(0, 4) : l).map(function (o) { return e("a", { href: o[0] }, o[1]); }), cok ? e("a.hepsi", { href: "#oyunlar" }, "Hepsi") : [])); }
  function oyunlarEkrani() {
    var hol = GIRIS.hasOwnProperty(onceki.slice(1)) ? onceki.slice(1) : ""; /* holden gelen hole döner */
    kur("oyunlar", null, ust(), e("div.satir", {}, e("a.yuvarlak", { href: "#" + hol, "aria-label": hol ? GIRIS[hol][1] + " holüne dön" : "Ana sayfaya dön" }, simge(GERI)), e("h1", { tabindex: -1 }, "Oyna")),
      el("div.gruplar", {}, ["muhendislik", "pr"].map(function (id) { return el("section", { "aria-labelledby": "o-" + id }, [e("h2", { id: "o-" + id }, GIRIS[id][1])].concat(OYNA[id].map(function (o) { return e("a", { href: o[0] }, e("img", { src: "kapak/" + o[0].replace(/^sim\/|\/index|\.html$/g, "") + ".webp", alt: "", width: 600, height: 400, loading: "lazy" }), bittiMi(o[0]) ? e("strong.bitmis", {}, o[1], simge(TIK), e("span.sr", {}, " bitti")) : e("strong", {}, o[1]), e("span", {}, o[2])); }))); })));
    sahneye = function () { if (S) S.dur(); };
  }

  /* ===== Mühendislik ve PR holleri ===== */
  function holEkrani(id) {
    var g = GIRIS[id], a = alanlar(id), n = 0, hep = 0, y = a.indexOf(yol(K.yol)) >= 0 ? yol(K.yol) : a[0]; a.forEach(function (y) { hep += y.u.length; y.u.forEach(function (u) { if (tamam(u)) n++; }); });
    kur("ev", null, ust(), e("div.karsila", {}, e("div.satir", {}, e("a.yuvarlak", { href: "#", "aria-label": "Ana girişe dön" }, simge(GERI)), e("div", {}, e("h1", { tabindex: -1 }, g[1]), e("p", {}, n ? hep + " parçadan " + n + " tanesinin örtüsü kalktı." : "Her ders bir parçanın örtüsünü biraz kaldırır."))), devam(a, y)), e("div.sergi"),
      kapiListe(a.map(function (y) { var c = dersSay(y); return ["#alan/" + y.id, RENK[y.id], y.kisa, [e("i", {}, c[1] + " dersten "), c[0] + " bitti"]]; })), oyna(id));
    try { sessionStorage.setItem("ep-hol", id); } catch (x) { /* kapalı */ } /* Dersler, PR'dan gelene PR yolunu önde gösterir */
    sahneye = function () { var v = holVeri(id), az = ilk; if (S) S.holKur(id, v, az ? 1 : v.length); kapilariKoy(id, 3.6, id === "muhendislik" ? [5.2, S && 2.7 - S.holler[id].top / 2] : [3.4, S && S.holler[id].yan]); if (S) S.bosta((az ? v.slice(1).map(function (_, i) { return function () { S.holKur(id, v, i + 2); }; }) : []).concat(salonIsleri(a)), az ? v.length - 1 : 0); }; /* sayfa doğrudan holde açılırsa örtülü parçalar kare kare kurulur, kamera durmadan hepsi yerindedir */
  }

  /* ===== Salon ===== */
  function alanEkrani(id, uid) {
    var y = yol(id); if (!y) return location.replace("#"); var s = siradaki(y), u = y.u.find(function (a) { return a.id === uid; }) || s && s.u || y.u[0], i = y.u.indexOf(u), ilk = s && s.u === u ? s.d : !K.gec[u.id] && u.d.find(function (d) { return !K.ders[d.id]; }); K.yol = y.id; yaz();
    function ok(j, d, ad) { var v = y.u[j]; return v ? e("a.yuvarlak", { href: "#alan/" + y.id + "/" + v.id, "aria-label": ad + ": " + v.ad }, simge(d)) : e("span.yuvarlak.yok", { "aria-hidden": "true" }, simge(d)); }
    kur("oda", y, ust(), e("div.satir", {}, e("a.yuvarlak", { href: "#" + girisi(y), "aria-label": GIRIS[girisi(y)][1] + " holüne dön" }, simge(GERI)), e("h1", { tabindex: -1 }, y.ad)), e("div.sergi"),
      e("section.yazi", {}, e("h2", {}, u.ad), el("ul.dersler", {}, u.d.map(function (d) { return e("li", {}, e("a" + (K.ders[d.id] ? ".bitti" : d === ilk ? ".simdi" : ""), { href: git(d) }, e("span", {}, d.ad, KAYIT.yer(d.id) ? e("small", {}, KAYIT.yer(d.id)) : null), K.ders[d.id] ? simge(TIK) : null, K.ders[d.id] ? e("span.sr", {}, "bitti") : null)); })), e("div.oklar", {}, ok(i - 1, GERI, "Önceki"), ok(i + 1, ILERI, "Sonraki")), !dersSay(y)[0] && !y.u.some(function (a) { return K.gec[a.id]; }) && (window.SEVIYE || {})[y.id] ? e("a.bilen", { href: "#dene/" + y.id }, "Bunları biliyor musun? Kısa bir testle dene.") : null),
      e("nav.ray", { "aria-label": y.ad + " üniteleri" }, el("ul", {}, y.u.map(function (a) { return e("li", {}, e("a", { href: "#alan/" + y.id + "/" + a.id, "aria-current": a === u ? "true" : null }, tamam(a) ? simge(TIK) : null, e("span", {}, a.ad), tamam(a) ? e("span.sr", {}, " bitti") : K.gec[a.id] ? e("small", {}, " testle geçti") : null)); }))));
    var r = ana.querySelector(".ray ul"), c = r.querySelector("[aria-current]"); function ortala(c) { r.scrollLeft = c.offsetLeft - r.clientWidth / 2 + c.offsetWidth / 2; } ortala(c); r.addEventListener("focusin", function (o) { if (o.target.matches(":focus-visible")) ortala(o.target); }); /* klavyeyle gelinen ünite yarım kalmasın */
    sahneye = function () { sergile(y, u); if (S) S.bosta([i + 2, i - 2].filter(function (j) { return y.u[j]; }).map(function (j) { return function () { S.sergiIsit(y.u[j], j, ort(y.u[j])); }; })); };
  }
  addEventListener("keydown", function (o) { if (ana.className !== "oda" || o.altKey || o.ctrlKey || o.metaKey || o.target.closest("input")) return; var d = o.key === "ArrowRight" ? 1 : o.key === "ArrowLeft" ? 0 : -1, a = d >= 0 && ana.querySelectorAll(".oklar>*")[d]; if (a && a.href) location.hash = a.hash; });

  /* ===== Soru ===== */
  function soruEkrani(sorular, bitince, cikis, kalk, deneme) { /* deneme: cevaplar kayda değil bu diziye yazılır; deneme.ek her cevaptan sonra çağrılır, soru ekleyebilir */
    var no = 0, dogru = 0;
    function ciz() {
      var a = sorular[no], q = a.q, sek = SEKIL.soru[q.id], sec = e("div.secenek"), sonra = e("div.sonuc", { role: "status" }), notu = e("p.not", { "aria-live": "polite" }), emin = false, sor = !deneme && el("div.emin", { role: "group", "aria-label": "Emin misin?" }, ["Eminim", "Tahmin ediyorum"].map(function (ad, i) { return e("button", { type: "button", "aria-pressed": "false", ac: function () { emin = !i; sor.childNodes.forEach(function (b, j) { b.setAttribute("aria-pressed", j === i); }); } }, ad); }));
      function sonuc(ok, dugme) {
        sec.querySelectorAll("button,input").forEach(function (b) { if (b.classList.contains("dugme")) b.remove(); else b.disabled = true; }); if (dugme) { dugme.classList.add(ok ? "iyi" : "kotu"); dugme.append(simge(ok ? TIK : CARPI)); }
        if (ok) dogru++; TINI.cal(!ok ? "yanlis" : !deneme && K.tekrar.indexOf(q.id) >= 0 ? "duzelt" : "dogru"); if (deneme) deneme[no] = ok; else { KAYIT.cevap(q.id, ok, emin); sor.querySelectorAll("button").forEach(function (b) { b.disabled = true; }); } if (S) { if (S.sergiler[a.u.id]) S.sergiler[a.u.id].h = kalk(a.u, dogru); if (sek && S.sekiller[sek].userData.cevap) S.sekiller[sek].userData.cevap(); } if (sek) notu.textContent = SEKIL.not(sek, true);
        pul[no].className = cevaplar[no] = ok ? "iyi" : "kotu"; cubuk.setAttribute("aria-valuenow", no + 1); if (S) S.boya();
        var ek = deneme && deneme.ek(); var ileri = e("button.dugme", { ac: function () { ileri.onclick = null; gecir(function () { if (++no < sorular.length) { ciz(); sahneye(); basa(); } else bitince(dogru, sorular.length); }); } }, no + 1 < sorular.length ? "Sıradaki soru" : "Bitir");
        sonra.append(e("strong", {}, ok ? "Doğru" : "Bu sefer olmadı"), ok ? "" : e("span.sr", {}, " Doğru cevap: " + (q.sayi != null ? q.sayi.toLocaleString("tr") : q.sira ? q.sira.join(", ") : q.o[q.d])), e("p", {}, (sor && emin && !ok ? "Emindin; bu soru sonraki Tekrar’da öne gelecek. " : "") + q.n), ek ? e("p", {}, ek) : "", ileri); ileri.focus({ preventScroll: true });
        var b = ileri.getBoundingClientRect(); if (b.bottom > innerHeight - 16) scrollBy({ top: b.bottom - innerHeight + 24, behavior: EP.calm ? "auto" : "smooth" });
      }
      if (q.sayi != null) {
        var kutu = e("input", { type: "text", inputmode: "decimal", autocomplete: "off", "aria-label": "Cevabın", placeholder: "Sayı yaz" }), form = e("form", {}, kutu, e("button.dugme", {}, "Kontrol et")), uyari = e("p.uyari", { role: "status" });
        form.onsubmit = function (o) { o.preventDefault(); var v = kutu.value.trim(), ok = KAYIT.sayiMi(v, q.sayi, q.pay); if (ok === null) { uyari.textContent = "Yalnız sayı yaz."; kutu.focus(); return; } uyari.remove(); kutu.classList.add(ok ? "iyi" : "kotu"); if (!ok) form.after(e("p.dogrusu", {}, "Doğru cevap: " + q.sayi.toLocaleString("tr"))); sonuc(ok); }; sec.append(form, uyari);
      } else if (q.sira) {
        var dizi = [], kontrol = e("button.dugme", { disabled: true, ac: function () { var ok = dizi.join("|") === q.sira.join("|"); sec.querySelectorAll("[data-ad]").forEach(function (b) { var i = q.sira.indexOf(b.dataset.ad), iyi = dizi[i] === b.dataset.ad; b.querySelector("b").textContent = i + 1; b.classList.add(iyi ? "iyi" : "kotu"); }); sonuc(ok); } }, "Kontrol et");
        q.o.forEach(function (o) { var b = e("button.sik", { "data-ad": o, "aria-pressed": "false", ac: function () { var i = dizi.indexOf(o); if (i < 0) dizi.push(o); else dizi.splice(i, 1); sec.querySelectorAll("[data-ad]").forEach(function (c) { var k = dizi.indexOf(c.dataset.ad); c.querySelector("b").textContent = k < 0 ? "" : k + 1; c.setAttribute("aria-pressed", k >= 0); }); kontrol.disabled = dizi.length < q.o.length; } }, e("b"), e("span", {}, o)); sec.append(b); }); sec.append(kontrol);
      } else q.o.forEach(function (o, i) { var b = e("button.sik", { ac: function () { var ok = i === q.d; if (!ok) { var d = sec.children[q.d]; d.classList.add("iyi"); d.append(simge(TIK)); } sonuc(ok, b); } }, e("span", {}, o)); sec.append(b); });
      var pul = sorular.map(function (_, i) { return e("i", { "class": i < no ? cevaplar[i] : i === no ? "simdi" : null }); }), cubuk = el("div.pullar", { role: "progressbar", "aria-label": "Soru", "aria-valuemin": 0, "aria-valuemax": sorular.length, "aria-valuenow": no, "aria-valuetext": sorular.length + " sorudan " + (no + 1) + ". soru" }, pul);
      if (sek) notu.textContent = SEKIL.not(sek);
      kur("soruda", a.y, e("header.ust.ders", {}, e("a.yuvarlak", { href: cikis, "aria-label": "Dersten çık" }, simge(KAPAT)), cubuk), e("div.vitrin", {}, e("div.sergi"), notu), e("section.yazi", {}, e("h1" + (q.s.length > 170 ? ".uzun" : ""), { tabindex: -1 }, q.s), q.soz ? KAYIT.balon(q.soz) : null, sor, sec, sonra));
      sahneye = function () { sergile(a.y, a.u, { sekil: sek, yakin: true, kalk: function (u) { return u === a.u ? kalk(u, dogru) : ort(u); } }); if (S && sek && S.sekiller[sek].userData.sifir) S.sekiller[sek].userData.sifir(); };
    }
    var cevaplar = []; ciz();
  }
  /* Sıradaki (sirada.js): ana giriş, tekrar, tur ve kurtarma dersinin sonu aynı düğmeyi gösterir */
  function siradakiDugme(basla) { var s = SIRADA.simdi(); return s.tur === "ders" && (basla || KAYIT.yer(s.adres.split("#")[1] || "")) ? tekDevam(basla) : e("a.dugme", { href: s.adres }, e("span", {}, s.tur === "ders" ? tekDevam().textContent : "Sıradaki: " + s.ad, e("small", {}, s.neden))); }
  /* Dersler, hol ve ders sonu aynı dersi gösterir */
  function tekDevam(basla) { var s = KAYIT.sonraki(); return s ? e("a.dugme", { href: git(s.d) }, KAYIT.yer(s.d.id) ? devamYazi(s.d) : basla ? "İlk derse başla" : s.ne === "tur" ? "Başlangıç turu " + (O.rota.indexOf(s.d.id) + 1) + "/" + O.rota.length + ": " + s.d.ad : devamYazi(s.d)) : null; }

  /* ===== Önce kendini dene: alan başına beş soru, sonra tek soruyla bilinen her üniteden bir doğrulama sorusu (DOGRULA, ders/seviye.js). İki farklı doğruyla bilinen ünite istenirse geçilir ===== */
  function denemeEkrani(id) {
    var y = yol(id), l = y && (window.SEVIYE || {})[id]; if (!l) return location.replace("#"); var r = [], s = l.map(soruBul).filter(Boolean), ilk = s.length;
    function kac(u, iyi) { return s.filter(function (a, i) { return a.u === u && !r[i] === !iyi; }).length; }
    r.ek = function () { if (r.length !== ilk || s.length > ilk) return ""; var ek = s.filter(function (a) { return !tamam(a.u) && kac(a.u, true) === 1 && !kac(a.u, false); }).map(function (a) { var b = soruBul((window.DOGRULA || {})[a.u.id]); return b && b.u === a.u && b; }).filter(Boolean); s.push.apply(s, ek); return ek.length ? "Bildiğin " + (ek.length > 1 ? "üniteler için birer" : "ünite için bir") + " soru daha." : ""; };
    soruEkrani(s, function () {
      var bil = s.map(function (a) { return a.u; }).filter(function (u, i, t) { return t.indexOf(u) === i && !tamam(u) && kac(u, true) > 1 && !kac(u, false); }), n = r.filter(Boolean).length;
      function gec() { bil.forEach(function (u) { K.gec[u.id] = 1; }); K.yol = id; K.son = ""; delete K.kal; yaz(); location.hash = "#alan/" + id; }
      sonucEkrani(y, s[0].u, n + " / " + s.length + " doğru", bil.length ? "Bildiğin görünen üniteler: " + bil.map(function (u) { return u.ad; }).join(", ") + ". Geçersen dersleri yine açık kalır." : "Baştan başlamak en iyisi. Bu sorular derslerde tek tek açıklanıyor.", [bil.length ? e("button.dugme", { type: "button", ac: gec }, "Bunları geç") : null, e("a.dugme" + (bil.length ? ".ikinci" : ""), { href: "#alan/" + id }, bil.length ? "Hiçbirini geçme" : "Derslere bak")]);
    }, "#alan/" + id, ort, r);
  }
  function basa() { scrollTo(0, 0); var h = ana.querySelector("h1"); if (h) h.focus({ preventScroll: true }); }
  function sonucEkrani(y, u, bas, cumle, dugmeler) { if (!/^#bitti/.test(location.hash)) TINI.cal(bas === "Örtü kalktı" ? "parca" : "bitti"); /* #bitti geri tuşuyla da açılır */ kur("soruda bitis", y, e("header.ust.ders", {}, e("a.yuvarlak", { href: "#alan/" + y.id + "/" + u.id, "aria-label": "Salona dön" }, simge(KAPAT))), e("div.vitrin", {}, e("div.sergi")), el("section.yazi", {}, [e("h1", { tabindex: -1 }, bas), e("p", {}, cumle)].concat(dugmeler).filter(Boolean))); sahneye = function () { sergile(y, u, { yakin: true }); }; sahneye(); basa(); }
  function dersSonu(a, cumle) {
    var once = !a.yeni && tamam(a.u); KAYIT.bitir(a); var son = !once && tamam(a.u), kalan = a.y.u.filter(function (u) { return !tamam(u); }).length;
    sonucEkrani(a.y, a.u, son ? "Örtü kalktı" : "Ders bitti", (son ? a.u.ad + " tamam. " + (kalan ? "Bu salonda " + kalan + " örtü kaldı. " : "Bu salondaki bütün örtüler kalktı. ") + "Parça koleksiyonuna eklendi. " : "") + cumle, [KAYIT.cekmece(a.u, a.d.id, tamam(a.u)), tamam(a.u) ? KAYIT.elinle(a.u) : null, siradakiDugme(), e("a.dugme.ikinci", { href: "#alan/" + a.y.id + "/" + a.u.id }, "Salona dön")].concat(son ? [e("a.dugme.ikinci", { href: "koleksiyon.html" }, "Koleksiyona bak")] : []));
  }
  function dersEkrani(id) { var a = dersBul(id); location.replace(a ? a.d.adres : "dersler.html"); }
  function miniDon(yeni) { var a = dersBul("m02k1"); a.yeni = yeni; dersSonu(a, "Robotu tek hamlede kurtardın."); }

  /* ===== Karışık tur: bütün dersler bitince havuzdan beş soru; biri bitince yenisi hazırdır ===== */
  function siradakineGit() { var a = SIRADA.simdi().adres; SIRADA.git(a); location.replace(a); }
  function karmaEkrani() {
    var s = SIRADA.karma(K, O.yollar, Object.keys(O.havuz).filter(soruBul), Math.random), l = s.map(soruBul); if (!l.length) return siradakineGit(); /* havuzda uygun soru yok: Tekrar ya da oyun */ SIRADA.soruldu(K, s); yaz();
    soruEkrani(l, function (dogru, n) { SIRADA.turBitti(K); KAYIT.gunSay(); yaz(); var b = l[n - 1]; sonucEkrani(b.y, b.u, dogru + " / " + n + " doğru", (dogru < n ? "Yanlışlar Tekrar’da bekliyor. " : "") + BIRAK, [siradakiDugme(), e("a.dugme.ikinci", { href: "#" }, "Ana sayfaya dön")]); }, "#", ort);
  }
  var BIRAK = "Bugünlük bırakabilirsin.";

  /* ===== Tekrar ===== */
  var eskidi = false; /* havuzdan çıkmış soru kayıttan silindi: onun için açılan Kısa tekrar boşsa sıradakine geçilir */
  function tekrarEkrani(basla) {
    var l = K.tekrar.map(soruBul).filter(Boolean), g = [], n = l.length, a = l[0], y = a ? a.y : yol(K.yol), u = a ? a.u : y.u[0];
    if (basla === "sira") l = SIRADA.hazir(K, KAYIT.bugun()).map(soruBul).filter(Boolean); if (basla === "sira" && !l.length && eskidi) { eskidi = false; yaz(); return siradakineGit(); }
    if (basla && l.length) return soruEkrani(l.slice(0, 5), function () { SIRADA.tekrarBitti(K, KAYIT.bugun()); KAYIT.gunSay(); yaz(); var b = l[Math.min(4, l.length - 1)]; sonucEkrani(b.y, b.u, "Tekrar bitti", (K.tekrar.length ? "Geriye " + K.tekrar.length + " soru kaldı. " : "Bekleyen soru kalmadı. ") + BIRAK, [siradakiDugme(), K.tekrar.length ? e("a.dugme.ikinci", { href: "#tekrar" }, "Kalanlara bak") : null]); }, "#tekrar", ort);
    var bekle = Object.keys(K.ara).filter(soruBul), enyakin = Math.min.apply(null, bekle.map(function (i) { return K.ara[i][1] - KAYIT.bugun(); }));
    l.forEach(function (b) { var x = g.find(function (c) { return c.ad === b.ad; }); if (x) x.n++; else g.push({ ad: b.ad, n: 1 }); });
    kur("tekrar", y, ust(), e("div.sergi"), e("section.yazi", {}, e("h1", { tabindex: -1 }, n ? n + " soru seni bekliyor" : "Bekleyen soru yok"), e("p", {}, n ? "Doğru bildiğin soru yarın, sonra bir hafta ve bir ay sonra yeniden sorulur." : bekle.length ? bekle.length + " soru zamanı gelince dönecek. İlki " + (enyakin < 2 ? "yarın." : enyakin + " gün sonra.") : "Yanlış yaptığın sorular burada toplanır."), n ? el("ul.liste", {}, g.map(function (b) { return e("li", {}, e("span", {}, b.ad), e("span", {}, b.n + " soru")); })) : null, n ? e("a.dugme", { href: "#tekrar/basla" }, "Tekrara başla") : siradakiDugme()));
    sahneye = function () { sergile(y, u, { yakin: true }); }; /* yandaki örtü yazının altına girmesin */
  }

  /* ===== Sözlük ===== */
  function sozlukEkrani(id) {
    var t = O.sozluk.find(function (a) { return a.id === id; }), a = t || O.sozluk.find(function (a) { return a.id === "gear"; }), p = SOZLUK[a.id], y = yol(p[0]), u = { id: "sozluk", ad: "" };
    var ara = e("input", { type: "search", placeholder: "Terim ara", "aria-label": "Terim ara", autocomplete: "off" }), liste = e("ul"), yok = e("p.uyari", { role: "status" });
    O.sozluk.forEach(function (c) { liste.append(e("li", { "data-ara": KAYIT.duz(c.tr + " " + c.en) }, e("a", { href: "#sozluk/" + c.id, "aria-current": c === a ? "true" : null }, buyuk(c.tr)))); });
    ara.oninput = function () { var k = KAYIT.duz(ara.value), n = 0; Array.prototype.forEach.call(liste.children, function (l) { l.hidden = l.dataset.ara.indexOf(k) < 0; if (!l.hidden) n++; }); yok.textContent = n ? "" : "Bu adla terim yok."; };
    kur("sozluk" + (t ? " secik" : ""), y, ust(), e("section.arama", {}, e("h1", { tabindex: -1 }, "Sözlük"), ara, yok, liste), e("a.yuvarlak.geri", { href: "#sozluk", "aria-label": "Listeye dön" }, simge(GERI)), e("div.sergi"), e("section.yazi", {}, e("h2", { tabindex: -1 }, buyuk(a.tr)), a.en.toLowerCase() !== a.tr.toLowerCase() ? e("p.en", { lang: "en" }, a.en) : null, e("p", {}, a.t), a.o ? e("p", {}, a.o) : null));
    var su = liste.querySelector("[aria-current]"); if (!darMi()) liste.scrollTop = su.offsetTop - liste.offsetTop - 120;
    sahneye = function () { if (t || !darMi()) sergile(Object.assign({}, y, { u: [u] }), u, { yakin: true, sekil: p[1], kalk: function () { return 2; } }); };
  }

  /* ===== Profil ===== */
  function yedek() {
    var kutu1 = e("input", { type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Yedek kodu", placeholder: "Kodu buraya yapıştır" }), son = e("p", { role: "status" });
    function kopyala() { var kod = KAYIT.kod(); KAYIT.kopyala(kod, function (ok) { if (!ok) { kutu1.value = kod; kutu1.focus(); kutu1.select(); } son.textContent = ok ? "Kopyalandı. Kendine mesaj at ya da bir nota yapıştır." : "Kopyalanamadı. Kod kutuda duruyor, oradan kopyala."; }); }
    var f = e("form", {}, kutu1, e("button.dugme", {}, "Yükle")); f.onsubmit = function (o) { o.preventDefault(); if (!kutu1.value.trim()) return kutu1.focus();
      var n = KAYIT.yukle(kutu1.value, function (i) { return !!dersBul(i); }, function (i) { return !!soruBul(i); }, function (i) { return !!yol(i); }); if (n < 0) { son.textContent = "Bu kod eksik ya da bozuk. Hiçbir şey değişmedi."; return; }
      profilEkrani(); sahneye(); var y = ana.querySelector(".yedek [role=status]"); y.textContent = n ? n + " ders eklendi." : "Yüklendi. Yeni biten ders yok."; y.tabIndex = -1; y.focus({ preventScroll: true }); y.scrollIntoView({ block: "center" }); };
    return e("div.yedek", {}, e("h2", {}, "İlerlemeni taşı"), e("p", {}, "Kodu öbür cihazda yapıştır, kaldığın yerden sür. Kısa oyunların işaretleri bu cihazda kalır." + (KAYIT.kodEksik && KAYIT.kodEksik() ? " Bazı yarım derslerde çözdüğün modeller koda sığmadı; öbür cihazda onları yeniden çözersin." : "")), e("button.dugme", { type: "button", ac: kopyala }, "Kodumu kopyala"), f, son, e("p", {}, "Kaptan mısın? Üyelerin kodlarını ", e("a", { href: "takim.html" }, "Takım haritası"), "’nda topla."));
  }
  /* biten üniteler ve neye dayandıkları; aynı yazıyı Takım haritası da gösterir */
  function kanitListesi(hal) { if (!KAYIT.kapsam) return null;
    var s = KAYIT.kapsam(O.yollar, K), l = []; O.yollar.forEach(function (y) { y.u.forEach(function (u) { if (hal[u.id] === "ogrendi" || hal[u.id] === "bitti") l.push(e("li", {}, e("b", {}, u.ad + ": " + (hal[u.id] === "ogrendi" ? "Öğrendin" : "Bitirdin")), e("span", {}, s[u.id]))); }); });
    return l.length ? e("details.kanitlar", {}, e("summary", {}, "Biten ünitelerin"), el("ul", {}, l)) : null;
  }
  function profilEkrani() {
    var k = e("input", { type: "checkbox", role: "switch", checked: K.az }), hal = KAYIT.haller(O.yollar, K), ogr = Object.keys(hal).filter(function (i) { return hal[i] === "ogrendi"; }).length, dolu = 0, hep = 0, sir = SIRALA(SIRA, K), simn = Object.keys(K.sim).reduce(function (t, i) { return t + K.sim[i]; }, 0); O.yollar.forEach(function (y) { var n = dersSay(y); dolu += n[0]; hep += n[1]; });
    var m = e("input", { type: "checkbox", role: "switch", checked: KOYU }); m.onchange = function () { K.koyu = m.checked; yaz(); if (m.matches(":focus-visible")) try { sessionStorage.setItem("ep-odak", 1); } catch (x) { /* kapalı */ } location.reload(); }; /* renkler ve 3B sahneler baştan kurulsun */
    k.onchange = function () { K.az = k.checked; EP.calm = K.az || matchMedia("(prefers-reduced-motion:reduce)").matches; yaz(); if (S) S.boya(); };
    var t = e("input", { type: "checkbox", role: "switch", checked: !!TINI.ac && TINI.acik() }); t.onchange = function () { TINI.ac(t.checked); TINI.cal("dogru"); };
    kur("profil", null, ust(), e("div.sergi"), e("section.yazi", {}, e("h1", { tabindex: -1 }, dolu ? hep + " dersten " + dolu + " tanesi bitti" : hep + " ders seni bekliyor"), e("p", {}, K.gunler.length + " gün çalıştın, " + K.xp + " puan topladın." + (simn ? " Simülasyonlarda " + simn + " görev bitirdin." : "")), dolu ? e("p", {}, (ogr ? ogr + " üniteyi öğrendin. " : "") + "Bir ünite, dersleri bitince, iki ayrı dersinden soru doğru bilinince ve biri Tekrar’da ya da oyunlarda bilinince öğrenilmiş sayılır.") : null, kanitListesi(hal), sir.son ? e("p.sonparca", {}, "Son parçan: ", e("a", { href: "#alan/" + sir.son.y.id + "/" + sir.son.u.id }, sir.son.u.ad)) : null,
      el("ul.raylar", {}, sir.yollar.map(function (y) { var n = dersSay(y); return e("li", {}, e("a", { href: "#alan/" + y.id, style: "--r:" + RENK[y.id][0] + ";--ry:" + RENK[y.id][1] }, e("span", {}, y.ad), e("span", {}, n[0] + " / " + n[1]), e("i", { "aria-hidden": "true", style: "width:" + 100 * n[0] / n[1] + "%" }))); })), e("div.ayar", {}, e("label.anahtar", {}, e("span", {}, "Koyu mod"), m), e("label.anahtar", {}, e("span", {}, "Hareketi azalt"), k), TINI.ac ? e("label.anahtar", {}, e("span", {}, "Ses efektleri"), t) : null), e("a.dugme.ikinci.defterim", { href: "defter.html" }, "Cep defterini aç"), yedek(), KAYIT.sorun(function () { return "Profil"; })));
    try { if (sessionStorage.getItem("ep-odak")) { sessionStorage.removeItem("ep-odak"); setTimeout(function () { m.focus(); }); } } catch (x) { /* kapalı */ } /* klavyeyle koyu moda geçen, yenilenen sayfada anahtarda kalır */
    sahneye = function () { if (!S) return; S.boyut(); S.holKur("pr", holVeri("pr")); var k = kutu(ana.querySelector(".sergi")); S.hol("pr", k, Math.max(3.4, 3.3 * k[2] / k[3]), S.holler.pr.yan); };
  }

  /* ===== Geçiş: sayfa eskisinden yenisine erir. Bir kapıdan geçiliyorsa önce kamera kapıya yürür. ===== */
  var ilk = true, sira = 0, onceki = "";
  function gecir(f) { function g() { f(); if (S) S.ciz(); } if (EP.calm || !document.startViewTransition || document.hidden) return g(); document.startViewTransition(g).ready.catch(function () {}); }
  function kapiNo(a) { /* bulunulan holün hangi kapısı bu adrese gider */
    var y = a[0] === "alan" ? yol(a[1]) : a[0] === "ders" ? (dersBul(a[1]) || {}).y : null, g = y ? girisi(y) : a[0]; if (ana.className === "ev ana") return Object.keys(GIRIS).indexOf(g); return ana.className === "ev" && y && ana.dataset.hol === g ? alanlar(g).indexOf(y) : -1;
  }
  function goster() {
    var a = location.hash.slice(1).split("/"), ad = a[0];
    if (ad === "frc" && !(history.state && "tanit" in history.state)) history.replaceState({ tanit: ilk ? null : onceki }, ""); /* geri ve ileri bu kaydı korur */
    if (ad === "ders") dersEkrani(a[1]); else if (ad === "alan") alanEkrani(a[1], a[2]); else if (ad === "tekrar") tekrarEkrani(a[1]); else if (ad === "karma") karmaEkrani(); else if (ad === "siradaki") siradakineGit(); else if (ad === "dene") denemeEkrani(a[1]); else if (ad === "sozluk") sozlukEkrani(a[1]); else if (ad === "gun") gunEkrani(a[1]); else if (ad === "oyunlar") oyunlarEkrani(); else if (ad === "profil") profilEkrani(); else if (ad === "bitti" && a[1] === "m02k1" && K.ders.m02k1) miniDon(a[2] === "yeni"); else if (GIRIS.hasOwnProperty(ad)) holEkrani(ad); else if (ad === "frc" || !ad && !K.tanit && !Object.keys(K.ders).length && !Object.keys(K.yer).length) tanitEkrani(0); else anaEkrani();
    ana.dataset.hol = ad; onceki = location.hash; scrollTo(0, 0); sahneye(); if (!ilk) { if (ad === "sozluk" && a[1]) ana.querySelector(".yazi h2").focus({ preventScroll: true }); else basa(); } else if (S) requestAnimationFrame(function () { requestAnimationFrame(function () { icerikGetir(function () { robotGetir(S.robotGeldi); }); }); }); else icerikGetir(function () {}); ilk = false; /* sorular, sonra robot verisi ilk ekrandan sonra iner */
  }
  function ac() {
    var no = ++sira; if (!icerik && GEREK[location.hash.slice(1).split("/")[0]]) { setTimeout(function () { if (no === sira && bekleyen) { yukleniyor(); basa(); } }, 400); return icerikGetir(function (oldu) { if (no !== sira) return; if (oldu) ac(); else { yuklenmedi(); sahneye(); basa(); onceki = location.hash; } }); }
    if (ilk) return goster();
    if (S && S.yaklas(kapiNo(location.hash.slice(1).split("/")))) { ana.classList.add("gidiyor"); setTimeout(function () { if (no === sira) gecir(goster); }, 420); } else gecir(goster);
  }
  /* çift tıkın ikincisi, birincinin açtığı ekrandaki düğmeye geçmesin */
  var tik = null; addEventListener("click", function (o) { if (o.detail > 1 && tik && !tik.isConnected) { o.preventDefault(); o.stopPropagation(); } else tik = o.target; }, true);
  addEventListener("resize", function () { sahneye(); });
  addEventListener("hashchange", ac); document.fonts.load("600 20px 'IBM Plex Sans'").then(ac, ac); /* isimlikler bu yazı tipiyle çizilir */
})();
