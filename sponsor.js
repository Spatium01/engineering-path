/* Sponsora anlat: teknik bir işi, robotu ilk kez gören birine üç parçada anlat. Puan yok, hiçbir şey kaydedilmez. Nermin Hanım kurmacadır.
   KONU.p: [ne yapıyor, neden önemli, ona ne faydası var]; her parçada üç seçenek: [söz, tür, sponsorun tepkisi]. tür: "" anlaşılır, "j" jargon, "b" belirsiz, "a" abartı.
   Söz bir cümleye her birleşimde oturur: "<1>, böylece <2>. <3>." Sayılar uydurulmaz, köşeli boşluk bırakılır (sponsor.test.js denetler); böyle sözün dördüncü öğesi, seçerken görünen düz hâlidir. */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var KONU = [
    { id: "swerve", ad: "Swerve", ders: ["m11l03", "Tank mı, swerve mü?"], p: [
      [["Robotumuzun her tekerleği ayrı ayrı yön değiştiriyor", "", "Her biri başka yöne mi? Tamam, anladım."], ["Robotumuz dört modüllü, tam holonomik bir sürüş sistemi kullanıyor", "j", "Holonomik ne demek?"], ["Robotumuzda çok gelişmiş bir tekerlek sistemi var", "b", "Gelişmiş derken? Ne yapıyor?"]],
      [["robot hiç dönmeden yana kayıp engelden kaçabiliyor", "", "Dar yerde işe yarar bu."], ["robot öteleme ile dönmeyi birbirinden bağımsız olarak yapıyor", "j", "Öteleme mi? Neyi erteliyor?"], ["sahada robotu artık kimse durduramıyor", "a", "Kimse mi? Kanıtı var mı?"]],
      [["Logonuz bu robotun üstünde [maç sayısı] maça çıkacak", "", "Robotla beraber sahada yani. Güzel.", "Logonuz bu robotun üstünde oynadığımız her maça çıkacak"], ["Desteğiniz bize olduğu kadar size de çok büyük değer katacak", "b", "Ne katacak mesela?"], ["Logonuzu bu robot sayesinde bütün Türkiye görecek", "a", "Bütün Türkiye mi? Nasıl?"]]] },
    { id: "goruntu", ad: "Görüntü işleme", ders: ["r08l05", "AprilTag"], p: [
      [["Robotumuzdaki kamera, sahadaki kare işaretleri tanıyor", "", "Telefonun karekod okuması gibi."], ["Robotumuz AprilTag’lerden poz kestirimi yapıyor", "j", "Kestirim derken neyi buluyor?"], ["Robotumuz sahada olup biten her şeyi tıpkı insan gibi görüyor", "a", "İnsan gibi mi? Emin misin?"]],
      [["robot sahanın neresinde olduğunu hesaplıyor", "", "Demek yolunu kendi buluyor."], ["robot eskisinden çok daha akıllı davranıyor", "b", "Akıllı olunca ne yapıyor?"], ["odometride biriken hatayı maç içinde düzeltiyoruz", "j", "Odometri nedir? Orada koptum."]],
      [["Desteğiniz bu kameraya gidecek, çalıştığı gün size göstereceğiz", "", "Gelirim. Kendi gözümle görmek isterim."], ["Şirketiniz yapay zekânın öncüsü olarak tanınacak", "a", "Ben fırıncıyım. O nasıl olacak?"], ["Bu projede yer almak firmanıza çok büyük bir prestij sağlayacak", "b", "Prestij derken? Ne göreceğim?"]]] },
    { id: "disli", ad: "Dişli oranı", ders: ["m02l03", "Oran ve tork"], p: [
      [["Dişlilerle motorun dönüşünü yavaşlatıp çevirme kuvvetini artırıyoruz", "", "Bisikletin yokuş vitesi gibi."], ["Motorun çıkış milindeki torku iki kademeli bir redüksiyonla yükseltiyoruz", "j", "Redüksiyon mu? Orada kaçırdım."], ["Motorumuzu çok özel dişlilerle güçlendiriyoruz", "b", "Özel olan tarafı ne?"]],
      [["küçük bir motor ağır bir kolu kaldırabiliyor", "", "Küçük motor, ağır iş. Güzel."], ["robotun kaldıramayacağı hiçbir yük kalmıyor", "a", "Un kamyonumu da kaldırır mı?"], ["motor durma akımından uzakta, verimli bölgede çalışıyor", "j", "Durma akımı mı? Anlamadım."]],
      [["Desteğinizle aldığımız dişlileri size robotun üstünde göstereceğiz", "", "Param neye gitmiş, görürüm. Güzel."], ["Siz de bu güzel yolculuğun bir parçası olacaksınız", "b", "Parçası olunca ne oluyor?"], ["Takıma verdiğiniz her lira size en kısa zamanda kat kat geri dönecek", "a", "Kat kat mı? Hesabını göster."]]] },
    { id: "cad", ad: "Bilgisayarda tasarım", ders: ["c00l01", "Önce ekranda kır"], p: [
      [["Robotun her parçasını önce bilgisayarda çiziyoruz", "", "Evin planını çizmek gibi."], ["Robotu parametrik bir CAD montajı olarak modelliyoruz", "j", "Parametrik mi? Baştan anlatsana."], ["Robotu bilgisayarda tek bir hata yapmadan tasarlıyoruz", "a", "Hiç mi hata çıkmıyor?"]],
      [["çarpışan parçaları daha malzeme kesmeden görüyoruz", "", "Malzeme boşa gitmiyor yani."], ["montajda girişim analizini erkenden yapıyoruz", "j", "Girişim analizi neyi gösteriyor?"], ["bütün işimizi çok daha profesyonel bir şekilde yürütüyoruz", "b", "Profesyonel olunca ne değişiyor?"]],
      [["Logonuzun robottaki yerini önce çizimde size göstereceğiz", "", "Önce görmek iyi olur."], ["Desteğinizin karşılığında takım olarak elimizden geleni yapacağız", "b", "Elinizden ne geliyor?"], ["Logonuz dünyanın en iyi robotunun üstünde duracak", "a", "En iyisi olduğunu kim söyledi?"]]] },
    { id: "yon", ad: "Yön sensörü", ders: ["r08l01", "Sahaya göre sür"], p: [
      [["Robotumuzdaki küçük bir sensör, robotun ne kadar döndüğünü ölçüyor", "", "Döndüğünü kendi biliyor yani."], ["Robotumuz IMU’dan gelen sapma açısını sürekli okuyor", "j", "IMU mu? O da ne?"], ["Robotumuzda benzerlerinden çok daha üstün bir yön bulma teknolojisi var", "b", "Üstün olan tarafı ne?"]],
      [["kolu ileri itince robot ne yöne bakarsa baksın aynı yöne gidiyor", "", "Sürmesi kolay olur o zaman."], ["saha referanslı sürüş yapabiliyoruz", "j", "Referans derken neyi kastediyorsun?"], ["sürücümüz artık asla hata yapmıyor", "a", "Asla mı? Ben her gün yapıyorum."]],
      [["Sezon sonunda [saat sayısı] saatlik çalışmayı size bir sayfada anlatacağız", "", "Tek sayfaysa okurum.", "Sezon sonunda kaç saat çalıştığımızı size bir sayfada anlatacağız"], ["Yaptığınız bu iyiliği takım olarak hiçbir zaman unutmayacağız", "b", "Sağ ol. Peki ben ne göreceğim?"], ["Bu destek sayesinde müşterileriniz ikiye katlanacak", "a", "İkiye mi? Nereden biliyorsun?"]]] },
    { id: "hava", ad: "Pnömatik", ders: ["m13l02", "Silindirin gücü"], p: [
      [["Sıkıştırılmış havayla bir çubuğu ileri geri itiyoruz", "", "Otobüs kapısı gibi. Tıss diye."], ["Çift etkili silindiri solenoid valfle sürüyoruz", "j", "Valf tamam da gerisi ne?"], ["Robotumuzda havayla çalışan harika bir sistem var", "b", "Harika da ne işe yarıyor?"]],
      [["robot bir mandalı tek hamlede açıp kapatabiliyor", "", "Tek hamle. Anladım."], ["silindir 60 psi altında strok sonuna hızla ulaşıyor", "j", "Psi ne, strok ne?"], ["robotun mandalı hiçbir zaman bozulmuyor", "a", "Hiç mi? Benim fırın bile bozuluyor."]],
      [["Bu silindiri [okul sayısı] okulda öğrencilere denetirken logonuz masamızda duracak", "", "Çocuklar denesin, hoşuma gitti.", "Bu silindiri gittiğimiz okullarda öğrencilere denetirken logonuz masamızda duracak"], ["Bu iş birliği iki taraf için de çok verimli olacak", "b", "Bana verimi ne?"], ["Sizin sayenizde bütün öğrenciler mühendis olacak", "a", "Bütün öğrenciler mi?"]]] }
  ], SORU = ["Ne yapıyor?", "Neden önemli?", "Nermin Hanım’a ne faydası var?"];
  function duz(o) { return o[3] || o[0]; }
  function parcalar(k, s, sade) { var l = k.p.map(function (p, i) { return sade ? duz(p[s[i]]) : p[s[i]][0]; }); return [l[0] + ", böylece ", l[1] + ". ", l[2] + "."]; }
  function cumle(k, s) { return parcalar(k, s).join(""); }
  /* sonuçta ilk altı çizili yerin nedeni, türüne göre */
  var NEDEN = { j: "söz teknik, ilk kez duyan bilemez. ", b: "sözde ne olduğu belli değil. ", a: "söz fazla büyük, kanıtlaması zor. " };
  /* cümlenin sponsora net gelmeyen parçaları */
  function takilan(k, s) { return [0, 1, 2].filter(function (i) { return s[i] != null && k.p[i][s[i]][1]; }); }
  function net(k, s) { return [0, 1, 2].filter(function (i) { return s[i] != null && !k.p[i][s[i]][1]; }).length; }
  if (typeof module !== "undefined") { module.exports = { KONU: KONU, cumle: cumle, takilan: takilan, net: net }; return; }

  /* ---------- modeller: tek çizici, her görüntü kendi 2B tuvaline kopyalanır ---------- */
  var MQ = matchMedia("(prefers-reduced-motion:reduce)"); function az() { return MQ.matches || !!KAYIT.K.az; } if (KAYIT.K.az) document.documentElement.dataset.az = "";
  var MODEL = (function () {
    var T = window.THREE, r; if (!T) return null; try { r = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (x) { return null; }
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.55; r.setClearColor(0, 0);
    var s = new T.Scene(), kam = new T.PerspectiveCamera(20, 1, 0.1, 100), g = new T.DirectionalLight(0xffffff, 1.7), G = EP.group, A = ARAC, PI = Math.PI, hazir = {}; s.environment = ISIK(r); g.position.set(-3, 5, 7); s.add(g); kam.layers.enable(1);
    /* her biri [nesne, kıpırdat(saniye)] */
    var KUR = {
      swerve: function () { var o = FRC.robot().userData.parts.swerve0, u = o.children[0].userData; o.position.set(0, 0, 0); return [A.don(o, 0.3, 0.6, 0), function (t) { u.steer.rotation.y = Math.sin(t * 0.9) * 0.9; u.wheel.rotation.z = -t * 1.6; u.don(); }]; },
      goruntu: function () { var kamera = PARCA.r01(), kare = PARCA.r09(), k = G(kamera), e = G(kare); k.scale.setScalar(0.72); k.position.set(-0.62, -0.62, 0.9); e.position.set(0.55, 0.45, -0.4); return [A.don(G(k, e), 0.08, -0.35, 0), function (t) { k.rotation.y = 0.42 + Math.sin(t * 0.9) * 0.22; k.rotation.x = -0.2; }]; },
      disli: function () { var o = PARCA.m02(), a = o.children[0], b = o.children[1], f = Math.atan2(0.6, 0.8); return [A.don(o, -0.25, 0.4, 0), function (t) { a.rotation.z = t * 0.35; b.rotation.z = Models.meshAngle(t * 0.35, 30, 14, f); }]; },
      /* önce çizgiler, sonra parçanın kendisi */
      cad: function () { var o = PARCA.c00(), c = new T.LineBasicMaterial({ color: 0xffffff }), m = [], l = []; o.updateMatrixWorld(true); o.traverse(function (x) { if (x.isMesh) l.push(x); }); l.forEach(function (x) { x.material = x.material.clone(); x.material.transparent = true; m.push(x.material); x.add(new T.LineSegments(new T.EdgesGeometry(x.geometry, 30), c)); }); return [A.don(o, -0.35, 0.5, 0.05), function (t) { var z = t % 7, k = t === 0 ? 1 : Math.max(0, Math.min(1, z < 5.6 ? (z - 1.2) / 1.2 : (6.6 - z))); m.forEach(function (x) { x.opacity = k; x.depthWrite = k > 0.9; }); }]; },
      yon: function () { var o = PARCA.r03(), d = [o.children[1], o.children[2]]; return [o, function (t) { d[0].rotation.x = 0.7 + Math.sin(t * 0.7) * 0.5; d[1].rotation.y = 0.9 + t * 0.6; }]; },
      hava: function () { var o = PARCA.m13(), l = o.children[0].children[0].children, a = [l[3], l[4]], x0 = a.map(function (y) { return y.position.x; }), h = 0; return [G(o), function (t) { var z = t % 3.4; h = t === 0 ? 0 : z < 1.4 ? 0 : z < 1.6 ? (z - 1.4) / 0.2 : z < 3 ? 1 : (3.4 - z) / 0.4; a.forEach(function (y, i) { y.position.x = x0[i] - h * 0.62; }); }]; }
    };
    function getir(id) { if (hazir[id]) return hazir[id]; var k = KUR[id](), ic = k[0], b, m, o, dis = new T.Group(); k[1](0); ic.updateMatrixWorld(true); b = new T.Box3().setFromObject(ic); m = b.getCenter(new T.Vector3()); o = 1 / Math.max(b.max.x - b.min.x, b.max.y - b.min.y); ic.scale.multiplyScalar(o); ic.position.copy(m).multiplyScalar(-o); dis.add(ic); return hazir[id] = [dis, k[1]]; }
    function kopyala(cv, c) { var x = cv.getContext("2d"), w = cv.width, h = cv.height, k = Math.min(c.width, c.height), kk = Math.min(w, h); x.clearRect(0, 0, w, h); x.drawImage(c, (c.width - k) / 2, (c.height - k) / 2, k, k, (w - kk) / 2, (h - kk) / 2, kk, kk); }
    return function (id, t, tuval) { var o = getir(id), en = Math.max.apply(null, tuval.map(function (c) { return Math.min(c.width, c.height); })); if (!en) return; o[1](t); kam.aspect = 1; kam.position.set(0, 0, 0.58 / Math.tan(kam.fov * PI / 360)); kam.updateProjectionMatrix(); s.add(o[0]); if (r.domElement.width !== en) r.setSize(en, en, false); r.render(s, kam); s.remove(o[0]); tuval.forEach(function (c) { kopyala(c, r.domElement); }); };
  })();

  var kok = document.getElementById("sponsor"), H = document.documentElement, Z = RENK["public-relations"][0], tema = document.querySelector('meta[name="theme-color"]'), k, s, dizi, saat = 0;
  document.body.classList.add("salon"); H.style.setProperty("--z", Z); tema.content = Z; if (!MODEL) document.body.classList.add("modelsiz");
  function n(t, c, y) { var e = document.createElement(t); if (c) e.className = c; if (y != null) e.textContent = y; return e; }
  /* yeni gelen düğme ilk yarım saniyede ve basılı tutulan Enter'da çalışmaz: çift tık bir ekranı atlatmasın */
  function bas(b, f) { var t0 = performance.now(); b.type = "button"; b.onclick = function () { if (performance.now() - t0 > 500) f(); }; b.addEventListener("keydown", function (e) { if (e.repeat && e.key === "Enter") e.preventDefault(); }); return b; }
  function dugme(y, f, c) { return bas(n("button", c || "dugme", y), f); }
  function karistir() { var l = [0, 1, 2], i, j, t; for (i = 2; i; i--) { j = Math.floor(Math.random() * (i + 1)); t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
  function tuval(c) { var e = n("canvas", c); e.setAttribute("aria-hidden", "true"); return e; }
  function olc(l) { var o = Math.min(2, devicePixelRatio || 1); l.forEach(function (c) { c.width = Math.round(c.clientWidth * o); c.height = Math.round(c.clientHeight * o); }); return l; }
  function oynat() {
    cancelAnimationFrame(saat); if (!MODEL) return; var l = Array.from(kok.querySelectorAll("canvas")); olc(l);
    if (!k) return l.forEach(function (c) { MODEL(c.dataset.id, 0, [c]); }); var id = k.id, t0 = performance.now(); if (az()) return MODEL(id, 0, l);
    (function don(z) { saat = requestAnimationFrame(don); if (!document.hidden) MODEL(id, Math.max(0.001, (z || t0) - t0) / 1000, l); })(t0);
  }
  function ekran(c, ic) { var ilk = !kok.firstChild; kok.className = c; kok.replaceChildren.apply(kok, ic); scrollTo(0, 0); var h = kok.querySelector("h1"); h.tabIndex = -1; if (!ilk) h.focus({ preventScroll: true }); oynat(); }
  function adres(d) { try { history.replaceState(d, ""); } catch (x) { /* file:// */ } }

  function giris() {
    k = null; adres(null); var l = n("div", "konular"), y = n("div", "yazi"); y.append(n("h1", "", "Sponsora anlat"), n("p", "", "Nermin Hanım fırıncı. Takımına destek olmayı düşünüyor ama robotu ilk kez görüyor. Bir konu seç, ona üç parçada anlat."));
    KONU.forEach(function (x) { var b = bas(n("button", "konu"), function () { sec(x); }), c = tuval(""); c.dataset.id = x.id; b.append(c, n("b", "", x.ad)); l.append(b); }); ekran("giris", [KAYIT.ust("sponsor.html", "index.html"), y, l]);
  }
  function sec(x) { k = x; s = [null, null, null]; dizi = [karistir(), karistir(), karistir()]; sor(0); }
  function ust() { var u = n("div", "oyunust"); u.append(n("span", "", k.ad), dugme("Bitir", giris, "bitir")); return u; }
  /* sponsorun aklındaki görüntü: anladıkça netleşir */
  function karsi(soz) { var b = n("section", "karsi"), a = n("div", "akil"), m = n("div", "soz"), p = n("p", "", soz); p.setAttribute("role", "status"); a.append(tuval("")); a.dataset.net = net(k, s); m.append(n("h2", "", "Nermin Hanım"), p); b.append(a, m); return b; }
  function sahne(soz) { var d = n("div", "sahne"); d.append(tuval("model"), karsi(soz)); return d; }
  function sor(i, duzelt) {
    var sag = n("div", "kur"), c = n("p", "cumle"), l = n("div", "secenek"), ileri = dugme(duzelt || i === 2 ? "Cümleyi gör" : "Devam", function () { if (duzelt || i === 2) son(); else sor(i + 1); }), h = n("h1", "", SORU[i]), sah;
    function yaz() { var hep = k.p.map(function (p, j) { return s[j] == null ? null : parcalar(k, s.map(function (x) { return x || 0; }), true)[j]; }); c.replaceChildren.apply(c, hep.map(function (y, j) { return y == null ? n("i", j === i ? "simdi" : "") : n("span", j === i ? "simdi" : "", y); })); }
    dizi[i].forEach(function (j) { var o = k.p[i][j], b = bas(n("button", "sik", duz(o).charAt(0).toLocaleUpperCase("tr") + duz(o).slice(1)), function () {
      s[i] = j; Array.prototype.forEach.call(l.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); }); sah.querySelector(".soz p").textContent = o[2]; sah.querySelector(".akil").dataset.net = net(k, s); sah.querySelector(".karsi").dataset.tur = o[1] || "net"; ileri.disabled = false; yaz();
    }); b.setAttribute("aria-pressed", String(s[i] === j)); l.append(b); });
    sah = sahne(s[i] != null ? k.p[i][s[i]][2] : i ? "Dinliyorum." : "Bu ne işe yarıyor?"); if (s[i] != null) sah.querySelector(".karsi").dataset.tur = k.p[i][s[i]][1] || "net"; ileri.disabled = s[i] == null; yaz();
    c.setAttribute("aria-label", "Kurduğun cümle"); sag.append(n("p", "adim", (i + 1) + " / 3"), h, l, c, ileri); ekran("oyunda", [ust(), sah, sag]);
  }
  function son() {
    var t = takilan(k, s); TINI.cal(t.length ? "sec" : "hedef"); var sag = n("div", "kur"), c = n("p", "buyuk"), alt = n("div", "alt"), m = cumle(k, s), sonuc = n("div", "sonuc"), d = n("a", "git", "Dersi: " + k.ders[1]), h = n("h1", "", t.length ? "Biraz daha açabilirsin" : "Nermin Hanım anladı");
    parcalar(k, s).forEach(function (y, i) { if (t.indexOf(i) < 0) return c.append(y); var b = n("a", "duzelt", y.trim()), t0 = performance.now(); b.href = "#"; b.onclick = function (o) { o.preventDefault(); if (performance.now() - t0 > 500) sor(i, true); }; b.setAttribute("aria-label", "Değiştir: " + y.trim()); c.append(b, " "); });
    sonuc.setAttribute("role", "status"); d.href = "ders.html#" + k.ders[0];
    alt.append(dugme("Kopyala", function () { KAYIT.kopyala(m, function (ok) { sonuc.textContent = ok ? "Kopyalandı." : "Kopyalanamadı. Buradan seçip kopyala:"; if (ok) return; var a = n("textarea"); a.readOnly = true; a.rows = 5; a.value = m; a.setAttribute("aria-label", "Cümlen"); sonuc.append(a); a.focus(); a.select(); }); }), dugme("Başka konu", giris, "dugme ikinci"));
    var t1 = performance.now(); alt.append(d); d.onclick = function (o) { if (performance.now() - t1 < 500) return o.preventDefault(); try { sessionStorage.setItem("ep-sponsor", JSON.stringify({ konu: k.id, s: s })); } catch (x) { /* saklanamazsa konu listesi açılır */ } };
    sag.append(h, c, n("p", "notum", (t.length ? (t.length > 1 ? "İlk altı çizili " : "Altı çizili ") + NEDEN[k.p[t[0]][s[t[0]]][1]] + "Dokun, başka bir söz seç." : "Kendi takımına uydur, tutamayacağın sözü çıkar.") + (m.indexOf("[") >= 0 ? " Köşeli yere gerçek sayını yaz." : "")), alt, sonuc);
    ekran("oyunda bitti", [ust(), sahne(t.length ? k.p[t[0]][s[t[0]]][2] : "Şimdi bunu ben de anlatabilirim."), sag]); adres({ konu: k.id, s: s });
  }
  /* dersten geri dönünce cümle yerinde */
  function ilk() { var d = history.state, x; try { d = d || JSON.parse(sessionStorage.getItem("ep-sponsor")); sessionStorage.removeItem("ep-sponsor"); } catch (y) { /* kapalı */ } x = d && KONU.find(function (y) { return y.id === d.konu; }); if (!x || !Array.isArray(d.s) || d.s.length !== 3 || !d.s.every(function (y) { return y === 0 || y === 1 || y === 2; })) return giris(); k = x; s = d.s; dizi = [karistir(), karistir(), karistir()]; son(); }
  var bekle; addEventListener("resize", function () { clearTimeout(bekle); bekle = setTimeout(oynat, 120); }); ilk();
})();
