/* Ara: ders, sözlük terimi, oyun, sayfa ve simülasyon tek kutudan bulunur. Adlar kelime başından, üç harften uzun yazılar kelimenin içinden de tutar. */
(function () {
  "use strict";
  var O = window.OYUN, duz = KAYIT.duz;
  /* [klasör, ad, açıklama, ek arama sözleri]; ilk üçü simulasyon.html ile aynı durur (ara.test.js denetler) */
  var SIM = [["kesit", "İçeri yolculuk", "Robotun içinde, elektrona kadar in.", "motor kesit"], ["tezgah", "Tezgâh", "Devreyi sıfırdan kur, akımı gör.", "elektrik kablo akü devre kesici"], ["aktarma", "Aktarma atölyesi", "Yükü dişliyle kaldır.", "dişli oranı kayış zincir tork"], ["yapi", "Kır ve güçlendir", "Kur, yükle, kır.", "yapı şasi üçgen dayanım"], ["cekis", "Çekiş pisti", "Dur, çek, kay: hepsi tutuş.", "sürtünme tekerlek patinaj"], ["saha", "Ayarla ve sür", "Değeri değiştir, sür, farkı gör.", "sürüş tank swerve"], ["cizgi", "Çizgiyle yönet", "Çiz, makine yapsın.", "grafik kontrol"], ["ariza", "Arıza avı", "Pitte kanıt topla, nedeni bul.", "pit onarım"], ["atis", "Atış poligonu", "Topu HUB’a sok.", "atıcı volan açı"], ["sezon", "Sezon", "İşi, parayı ve sözleri takvime sığdır.", "bütçe plan takım"], ["otonom", "Otonom kur", "20 saniyeyi kendin programla.", "yazılım kod program"], ["son10", "Son 10 saniye", "Akü yorgun: hangi motor ne zaman?", "gerilim çöküşü akım"], ["pid", "PID sensin", "Kolu önce sen tut, sonra koda öğret.", "kontrol yazılım kol kazanç"]];
  /* [adres, ad, açıklama, ek arama sözleri]; telefonda da açılırlar */
  var SAYFA = [["index.html#frc", "FRC nedir?", "Üç karede yarışma, maç ve takım.", "tanıtım nasıl başlarım başlangıç yarışma"], ["index.html#gun", "Günün parçası", "Her gün bir parça, bir cümle, bir soru.", "oyun bugün günlük soru sözlük"], ["afis.html", "Afişini yap", "Takımının afişini yap, uzaktan okunuyor mu bak.", "oyun poster tasarım logo renk medya"], ["juri.html", "Jüri karşısında", "Soruyu 60 saniyede anlat.", "oyun ödül sunum konuşma sponsor"], ["sponsor.html", "Sponsora anlat", "Teknik bir işi, bilmeyen birine üç parçada anlat.", "oyun sponsor cümle jargon sunum medya"], ["kareyi-sec.html", "Kareyi seç", "Doğru anı ve kadrajı bul, paylaşılacak kareyi çek.", "oyun fotoğraf kadraj medya paylaşım sponsor çekim"], ["pr-gunu.html", "PR masasında bir gün", "Yarışma gününde pit masasını sen yönet.", "oyun sponsor medya"], ["kilavuz.html", "Sende robot, bende kılavuz", "İki kişi, tek arıza: konuşarak bulun.", "oyun arıza iki kişilik"], ["sahtekar.html", "Sahtekâr mühendis", "Tek telefonla 4-8 kişi: terimi kim bilmiyor?", "oyun terim grup"], ["goz-karari.html", "Göz kararı", "Dört parçayı hafiften ağıra, yavaştan hızlıya sırala.", "oyun ağırlık tork motor"], ["veri-avi.html", "Veri sayfası avı", "Gerçek motor eğrisinde istenen noktayı bul.", "oyun motor eğri tork akım güç"], ["gercek-boy.html", "Gerçek boyutunda", "Parçaları ekranda gerçek boyunda gör.", "oyun ölçü cıvata vida rulman zincir"], ["kayit-dedektifi.html", "Maç kaydı dedektifi", "Kayıt çizgisinde sorunun başladığı anı bul.", "oyun log gerilim akü bağlantı arıza"], ["tek-ariza.html", "Tek arıza, dört göz", "Duran tekerin nedenini üç kayıtla bul, açıklamayı düzelt.", "oyun arıza teşhis kanıt teker kayıt iletişim"], ["yuz-parca.html", "Yüz parça üret", "Boşluğu ayarla, yüz parçanın kaçı uyuyor gör.", "oyun tolerans üretim boşluk"], ["atolye.html", "Atölyede ne yanlış?", "Üç sahnede tehlikeli olanı bul.", "oyun güvenlik gözlük eldiven matkap tehlike"], ["uc-hak.html", "Üç hakkın var", "Sekiz iyileştirmeden üçünü seç, bedelini robotta gör.", "oyun ağırlık akım motor seçim tasarım"], ["ittifak.html", "İttifak kur", "Scout kayıtlarına bak, iki takım arkadaşı seç.", "oyun ittifak seçimi scout strateji kaptan savunma tırmanış"], ["hangi-parca.html", "Hangi parça?", "Üç görünüşten doğru parçayı bul.", "oyun teknik resim görünüş çizim cad"], ["robotu-kodla.html", "Robotu kodla", "Komutları sırala, robot yapsın.", "oyun yazılım kod komut program"], ["panoyu-kur.html", "Panoyu kur", "Kabloyu ve kesiciyi seç, gücü ver.", "oyun elektrik pano kablo kesici sigorta awg akım akü"],
    ["takim.html", "Takım haritası", "Takımın neyi biliyor, bu hafta ne çalışsın?", "kaptan mentor üye yedek kodu"], ["soru-yaz.html", "Soruyu sen yaz", "Kendi soru kartını yaz, mentoruna ver.", "soru hazırla mentor"], ["mentor.html", "Mentorlar için", "Hazır 40 dakikalık planlar.", "öğretmen ders planı toplantı"], ["koleksiyon.html", "Koleksiyon", "Bitirdiğin ünitelerin parçaları.", "çekmece müze"], ["defter.html", "Cep defteri", "Derslerden cebinde kalan cümleler.", "not özet"], ["index.html#sozluk", "Sözlük", "Terimler, Türkçe ve İngilizce.", "terim kelime anlam"]];
  /* ders, terim ve simülasyonun adında geçmeyen, öğrencinin aradığı sözler */
  var EK = { r06l02: "pid kp", r06l05: "pid kd", r06l06: "pid feedforward", e00l02: "systemcore roborio telsiz radyo wifi", r01l01: "systemcore java python kod programlama", r00l01: "java python kod programlama", r02l01: "java python kod programlama", controller: "systemcore roborio", e00l01: "batarya pil", e06l01: "batarya pil", e06l03: "batarya pil", battery: "batarya pil", e00l05: "sigorta", "circuit-breaker": "sigorta", m07l04: "vida somun kaynak birleştirme", bolt: "vida", e10l06: "lehim pabuç konnektör", m07l01: "kaynak birleştirme", r02l02: "joystick gamepad oyun kolu", r08l01: "joystick gamepad oyun kolu", m11l03: "svörv", m11l04: "svörv", "swerve-drive": "svörv" };
  EK[O.rota[0]] = (EK[O.rota[0]] || "") + " frc nedir nasıl başlarım nereden başlamalıyım ilk ders"; /* yeni gelen ilk dersi bulur */
  /* ek: sıralı sözler [ünite, merak ve eş anlamlılar, alan adı] */
  function kayit(tur, adlar, ek, x, alan) { return { tur: tur, ad: adlar.map(duz), ek: duz(ek), alan: duz(alan || ""), x: x }; }
  var HEP = O.sozluk.map(function (t) { return kayit("terim", [t.tr, t.en], EK[t.id] || "", t); });
  O.yollar.forEach(function (y) { y.u.forEach(function (u) { u.d.forEach(function (d) { HEP.push(kayit("ders", [d.ad], d.merak + " " + u.ad + " " + (EK[d.id] || ""), { d: d, u: u, y: y }, y.ad)); }); }); });
  SIM.forEach(function (s) { HEP.push(kayit("sim", [s[1]], s[2] + " " + s[3] + " simülasyon", s)); });
  SAYFA.forEach(function (s) { HEP.push(kayit("sayfa", [s[1]], s[2] + " " + s[3].replace(/^oyun\b/, "oyun oyunlar oyna"), s)); });
  function bas(yazi, k) { return (" " + yazi).indexOf(" " + k) >= 0; }
  function kok(yazi, k) { return bas(yazi, k) || yazi.split(" ").some(function (w) { return w.length > 3 && k.length - w.length < 3 && k.indexOf(w) === 0; }); } /* "oranı" yazan "oran"ı da bulur */
  function ic(yazi, k) { return k.length > 2 && yazi.indexOf(k) >= 0; }
  /* küçük puan önde: ad aynı, adın başı, ad içinde söz, adın sözleri, ünite ve ek sözler, alan adı, kısa kök; 7 ve sonrası yalnız sözün içinde geçer */
  function puan(k, q, l) {
    var en = 9, hep = k.ad.join(" "), ek = hep + " " + k.ek, alan = ek + " " + k.alan; k.ad.forEach(function (a) { var p = a === q ? 0 : a.indexOf(q) === 0 ? 1 : bas(a, q) ? 2 : l.every(function (s) { return bas(a, s); }) ? 3 : 9; if (p < en) en = p; }); if (en < 9) return en;
    return [[ek, bas], [alan, bas], [alan, kok], [hep, ic], [alan, ic]].reduce(function (p, x, i) { return p < 9 ? p : l.every(function (s) { return x[1](x[0], s); }) ? 4 + i : 9; }, 9);
  }
  function topla(q) { var l = q.split(" "), r = { ders: [], terim: [], sayfa: [], sim: [] }, h = HEP.map(function (k, i) { return [puan(k, q, l), i, k]; }).filter(function (a) { return a[0] < 9; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); if (h.length && h[0][0] < 7) h = h.filter(function (a) { return a[0] < 7; }); /* söz başında bulunan varken "can"ın "parçanın" içinde geçmesi sayılmaz */ h.forEach(function (a) { r[a[2].tur].push(a[2].x); }); return h.length ? r : null; }
  /* bir harf farkı: değişmiş, eksik, fazla ya da yer değiştirmiş */
  function yakin(a, b) { var i = 0, f = a.length - b.length; if (a === b || Math.abs(f) > 1) return a === b; while (i < a.length && a[i] === b[i]) i++; if (f) return f > 0 ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1); return a.slice(i + 1) === b.slice(i + 1) || a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2); }
  var SOZ = null; function sozler() { if (!SOZ) { var s = {}; HEP.forEach(function (k) { (k.ad.join(" ") + " " + k.ek + " " + k.alan).split(" ").forEach(function (w) { if (w.length > 3) s[w] = (s[w] || 0) + 1; }); }); SOZ = Object.keys(s).sort(function (a, b) { return s[b] - s[a]; }); } return SOZ; }
  /* sonuç yoksa bilinmeyen sözler bir harf uzaktaki en sık sözle değişir; dönen r.yerine: aranan söz */
  function bul(metin) {
    var q = duz(metin), bos = { ders: [], terim: [], sayfa: [], sim: [] }; if (!q) return bos; var r = topla(q); if (r) return r;
    var y = q.split(" ").map(function (k) { return k.length < 4 || sozler().some(function (w) { return w.indexOf(k) === 0; }) ? k : sozler().find(function (w) { return yakin(k, w); }) || k; }).join(" "); if (y !== q && (r = topla(y))) { r.yerine = y; return r; } return bos;
  }
  /* hiçbir şey bulunamayınca en çok üç öneri: sözlerden biriyle ya da köküyle bulunanlar; o da yoksa başlangıç */
  function oner(metin) {
    var r, tut = function (k) { return (r = topla(k)) && (r.ders.length || r.terim.length || r.sayfa.length); };
    if (duz(metin).split(" ").some(function (k) { return k.length > 2 && !/^(nasil|nedir|neden|nerede|hangi|icin|bir|ile|kac|var|yok)$/.test(k) && (tut(k) || sozler().filter(function (w) { return k.indexOf(w) === 0; }).sort(function (a, b) { return b.length - a.length; }).some(tut)); })) { var cok = r.ders.length + r.terim.length + r.sayfa.length > 3; return ["ders", "terim", "sayfa"].flatMap(function (t) { return r[t].slice(0, cok ? 1 : 3).map(function (x) { return [t, x]; }); }); }
    return [["sayfa", SAYFA[0]], ["ders", HEP.find(function (k) { return k.tur === "ders" && k.x.d.id === O.rota[0]; }).x], ["sayfa", SAYFA[1]]];
  }
  window.ARA = { bul: bul, oner: oner, SIM: SIM, SAYFA: SAYFA };

  var ana = document.getElementById("ara"); if (!ana) return;
  var K = KAYIT.K, telefon = document.documentElement.classList.contains("telefon"), EN = 6; /* simülasyonlar telefonda yok */
  function e(t, o) { var p = t.split("."), n = document.createElement(p[0]), i; n.className = p.slice(1).join(" "); for (i in o) if (i === "ac") n.onclick = o[i]; else if (o[i] != null) n.setAttribute(i, o[i]); for (i = 2; i < arguments.length; i++) if (arguments[i] != null) n.append.apply(n, [].concat(arguments[i])); return n; }
  function buyuk(s) { return s.charAt(0).toLocaleUpperCase("tr") + s.slice(1); }
  var CIZ = {
    ders: function (a) { return e("a", { href: a.d.adres, style: "--r:" + RENK[a.y.id][0] }, e("b", {}, a.d.ad), e("span", {}, a.y.kisa + ", " + a.u.ad + (K.ders[a.d.id] ? " · bitti" : KAYIT.yer(a.d.id) && " · " + KAYIT.yer(a.d.id)))); },
    terim: function (t) { return e("a", { href: "index.html#sozluk/" + t.id }, e("b", {}, buyuk(t.tr), t.en.toLowerCase() === t.tr.toLowerCase() ? null : e("i", { lang: "en" }, t.en)), e("span", {}, t.t)); },
    sayfa: function (s) { return e("a", { href: s[0] }, e("b", {}, s[1]), e("span", {}, s[2])); },
    sim: function (s) { var y = "sim/" + s[0] + "/"; return e("a", { href: y + "index.html" }, e("img", { src: y + "onizleme.jpg", alt: "", loading: "lazy" }), e("div", {}, e("b", {}, s[1]), e("span", {}, s[2]))); }
  }, BAS = { ders: "Dersler", terim: "Sözlük", sayfa: "Oyunlar ve sayfalar", sim: "Simülasyonlar" };
  var kutu = e("input", { type: "search", placeholder: "Ders, terim, oyun", "aria-label": "Ara", autocomplete: "off", autocapitalize: "off", spellcheck: "false", enterkeyhint: "go" }), say = e("p.sr", { role: "status" }), son = e("div.sonuclar");
  function yaz(q) { kutu.value = q; goster(); kutu.focus(); }
  function goster() {
    var q = kutu.value.trim(), r = bul(q), n = 0; son.textContent = ""; son.className = "sonuclar"; try { history.replaceState(null, "", q ? "#" + encodeURIComponent(q) : location.pathname); } catch (x) { /* file:// */ }
    if (!duz(q)) { say.textContent = ""; say.className = "sr"; son.className = "ornek"; son.append.apply(son, ["Dişli", "Swerve", "Akım", "Jüri"].map(function (s) { return e("button", { type: "button", ac: function () { yaz(s); } }, s); })); return; }
    /* oyunlar ve simülasyonlar aynı sütunda; yazılan bir sayfanın adının başıysa o sütun öne geçer, adı aynı başlayan ders varsa ders önde kalır */
    var basi = function (ad) { return duz(ad).indexOf(r.yerine || duz(q)) === 0; }, sag = e("div", { style: telefon ? null : "display:grid;gap:30px" }), one = r.sayfa.length && (duz(q).indexOf("oyun") === 0 || basi(r.sayfa[0][1])) && !(r.ders.length && basi(r.ders[0].d.ad));
    if (one) son.append(sag); ["ders", "terim", "sayfa", "sim"].forEach(function (t) { var l = r[t]; if (!l.length || t === "sim" && telefon) return; n += l.length; var ul = e("ul"), b = e("section." + t, {}, e("h2", {}, BAS[t]), ul);
      function ekle(x) { ul.append(e("li", {}, CIZ[t](x))); } var en = t === "sayfa" ? l.length : EN; l.slice(0, en).forEach(ekle);
      if (l.length > en) { var d = e("button.dugme.ikinci", { type: "button", ac: function () { d.remove(); l.slice(en).forEach(ekle); ul.children[en].firstChild.focus(); } }, (l.length - en) + " sonuç daha"); b.append(d); } (t === "sayfa" || t === "sim" ? sag : son).append(b); }); if (sag.firstChild) { if (!one) son.append(sag); } else sag.remove();
    say.textContent = n ? n + " sonuç" : ""; say.className = n && r.yerine ? "yok" : "sr"; if (n && r.yerine) { say.style.padding = "0 var(--p) 18px"; say.textContent = "“" + q + "” yerine “" + r.yerine + "” arandı."; } else say.style.padding = "";
    if (!n && r.sim.length) son.append(e("p.yok", { role: "status" }, "Simülasyonlar yalnız bilgisayarda açılır.")); else if (!n) son.append(e("section.oner", {}, e("p.yok", { role: "status" }, "“" + q + "” bulunamadı. Bunlara bak:"), e("ul", {}, oner(q).map(function (x) { return e("li." + x[0], {}, CIZ[x[0]](x[1])); })), e("p.yok", {}, e("a", { href: "dersler.html" }, "Bütün dersler"))));
  }
  kutu.oninput = goster;
  /* klavye: aşağı ve yukarı sonuçlarda gezer, Enter ilk sonucu açar, Esc kutuya döner */
  ana.addEventListener("keydown", function (o) {
    if (o.isComposing || o.altKey || o.ctrlKey || o.metaKey) return; var l = [kutu].concat([].slice.call(son.querySelectorAll("section a,section button"))), i = l.indexOf(document.activeElement); if (i < 0) return;
    if (o.key === "ArrowDown" || o.key === "ArrowUp") { o.preventDefault(); var h = l[Math.max(0, Math.min(l.length - 1, i + (o.key === "ArrowDown" ? 1 : -1)))]; h.focus(); }
    else if (o.key === "Enter" && !i && l[1] && !son.querySelector(".oner")) { o.preventDefault(); l[1].click(); } else if (o.key === "Escape" && i) { kutu.focus(); kutu.select(); }
  });
  ana.append(KAYIT.ust("ara.html", "index.html"), e("h1.sr", {}, "Ara"), e("div.kutu", {}, kutu), say, son);
  try { kutu.value = decodeURIComponent(location.hash.slice(1)); } catch (x) { /* bozuk adres */ } goster(); kutu.focus();
})();
