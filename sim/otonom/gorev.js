/* Yirmi görev. ok(k): koşu tuttuysa true, tutmadıysa ne eksik kaldığı. hazir: şeritte gelen program. sart: beş koşunun bu göreve özel sapması. */
var GOREV = (function () {
  "use strict";
  var H = typeof HESAP !== "undefined" ? HESAP : require("./hesap.js"), P = typeof PROGRAM !== "undefined" ? PROGRAM : require("./program.js"), Y = P.yeni, PI = Math.PI;
  function yigin(x, y, a, b, d) { var t = [], i, j; for (i = 0; i < a; i++) for (j = 0; j < b; j++) t.push([x + i * d + (j % 2) * 0.03, y + j * d]); return t; }
  /* Depo: duvar dibinde 24 FUEL. Orta: çizgi önündeki yığın. Sayılar ve dizilişler örnek. */
  var DEPO = yigin(0.47, 5.45, 4, 6, 0.165), ORTA = yigin(7.05, 1.7, 5, 17, 0.29), HEP = DEPO.concat(ORTA);
  function say(v, b) { return v.toFixed(b == null ? 1 : b).replace(".", ","); }
  function vardi(k, h) { return Math.hypot(k.x - h[0], k.y - h[1]) < h[2]; }
  function varis(k, h) { for (var i = k.kare.length - 1; i >= 0; i--) if (Math.hypot(k.kare[i][0] - h[0], k.kare[i][1] - h[1]) >= h[2]) return (i + 1) * H.DT; return 0; }
  function puan(n) { return function (k) { return k.puan >= n || k.puan + " top girdi, " + n + " gerek."; }; }
  function hedefte(h) { return function (k) { return vardi(k, h) || "Halkaya varamadı."; }; }
  function hepsi() { var a = arguments; return function (k) { for (var i = 0; i < a.length; i++) { var r = a[i](k); if (r !== true) return r; } return true; }; }
  function sonAn(k, t) { var r = null; H.yapraklar(k.iz, function (q) { if (q.k === t) r = q; }); return r; }

  var HA = [2, 2.2, 0.35], HB = [2.4, 5.2, 0.35], HN = [6.35, 2.5, 0.4], HU = [6.35, 5.1, 0.4];
  var topla = function (x, y, o) { return Y("yaris", { kol: [[Y("sur", Object.assign({ x: x, y: y }, o))], [Y("topla")]] }); };

  var G = [
    { ad: "Bir yere git", y: "Sür parçasını şeride bırak, hedefini halkaya çek.", ip: "Sahadaki mavi noktayı tut, halkanın ortasına taşı.", son: "Sür bir komuttur: başlar, varınca biter.",
      basla: [3.55, 2.2, PI], top: HEP, halka: HA, ok: hedefte(HA) },
    { ad: "Sıraya diz", y: "Toplar neden girmedi? Sırayı düzelt.", ip: "Önce hızlan, sonra nişan al, en son at.", son: "Sırada biri bitmeden öbürü başlamaz.",
      basla: [2.6, 2.2, 0], top: HEP, hazir: function () { return [Y("at", { sure: 2 }), Y("nisan"), Y("hizlan")]; }, ok: puan(7) },
    { ad: "Aynı anda", y: "8 topu ilk 4,5 sn’de at.", ip: "Hızlan’ı Sür’ün altına bırak: ikisi birlikte çalışır.", son: "Farklı alt sistemler birlikte çalışabilir.",
      basla: [0.9, 1.2, 0], top: HEP, hazir: function () { return [Y("sur", { x: 2.4, y: 2.2 }), Y("hizlan"), Y("nisan"), Y("at")]; }, ok: function (k) { var t = k.puanT[7]; return t && t <= 4.5 || (t ? "Son top " + say(t) + " sn’de girdi." : k.puan + " top girdi."); } },
    { ad: "Yolda topla", y: "Depodan en az 8 FUEL al.", ip: "Topla’yı Sür’ün altına bırak: merdane yolda dönsün.", son: "Tekerlek sürer, merdane toplar: iki ayrı alt sistem.",
      basla: [0.72, 4.88, PI / 2], yuk: 0, top: HEP, hazir: function () { return [Y("kol", { asagi: true }), Y("sur", { x: 0.72, y: 6.7 })]; }, ok: function (k) { return k.n >= 8 || k.n + " FUEL aldı."; } },
    { ad: "İlk biten bitirsin", y: "Topla hiç bitmiyor. Robot topları alıp halkaya dönsün.", ip: "Grubun başına dokun: bayrak, ilk biten hepsini bitirir demek.", son: "Yarış: Sür varınca Topla da kesildi.",
      basla: [0.72, 4.88, PI / 2], yuk: 0, top: HEP, halka: HB, hazir: function () { return [Y("kol", { asagi: true }), Y("ayni", { kol: [[Y("sur", { x: 0.72, y: 6.7 })], [Y("topla")]] }), Y("sur", { x: HB[0], y: HB[1] })]; }, ok: hepsi(function (k) { return k.n >= 8 || k.n + " FUEL aldı."; }, hedefte(HB)) },
    { ad: "Süre koy", y: "Topları at, sonra halkaya geç.", ip: "Süre parçasını At’ın üstüne bırak, saatini çek.", son: "Süre dolunca komut kesilir, sıra ilerler.",
      basla: [2.6, 2.4, 0], top: HEP, halka: HN, hazir: function () { return [Y("hizlan"), Y("nisan"), Y("at"), Y("sur", { x: HN[0], y: HN[1] })]; }, ok: hepsi(puan(7), hedefte(HN)) },
    { ad: "Sensör bitirsin", y: "Besleme bazen yavaş. Hazne boşalınca hemen yola çık.", ip: "Sensör parçasını At’ın üstüne bırak, süreyi çıkar.", son: "Süre tahmin eder, sensör bilir.",
      basla: [2.6, 2.4, 0], top: HEP, halka: HN, sart: function (o, no) { o.aralik = [1, 0.8, 1.9, 1.1, 2.4, 1.4][no]; o.yuk = [8, 8, 7, 5, 8, 8][no]; }, hazir: function () { return [Y("hizlan"), Y("nisan"), Y("at", { sure: 1.6 }), Y("sur", { x: HN[0], y: HN[1] })]; },
      ok: hepsi(function (k) { return !k.n || "Haznede " + k.n + " top kaldı."; }, function (k) { var a = sonAn(k, "at"), s = k.atilan[k.atilan.length - 1], b = a && s ? a.t1 - s.t : 0; return b < 0.4 || "Hazne boşken " + say(b) + " sn bekledi."; }, hedefte(HN)) },
    { ad: "Kolu unutma", y: "Robot BUMP’a takılıyor. Orta sahaya geçir.", ip: "Kol parçasını son Sür’den önceye ya da altına bırak.", son: "Kol inikken BUMP geçilmez; kaldırmayı yola sığdırabilirsin.",
      basla: [0.72, 4.88, PI / 2], yuk: 0, top: HEP, halka: HU, hazir: function () { return [Y("kol", { asagi: true }), topla(0.72, 6.6), Y("sur", { x: HU[0], y: HU[1], yon: 0 })]; }, ok: hepsi(hedefte(HU), function (k) { return k.toplanan > 5 || "Topları almadan geçti."; }) },
    { ad: "Aynı tekerlek, iki iş", y: "Bir komut kesiliyor. Hangisi, neden? Düzelt.", ip: "Sür de Nişan al da tekerlekleri ister. Nişan al’ı gruptan çıkar.", son: "Bir alt sistem aynı anda tek komut dinler.",
      basla: [0.9, 1.2, 0], top: HEP, hazir: function () { return [Y("ayni", { kol: [[Y("sur", { x: 2.4, y: 2.2 })], [Y("hizlan")], [Y("nisan")]] }), Y("at", { sure: 2.5 })]; }, ok: puan(7) },
    { ad: "Tekrar et", y: "Depodan en az 16 FUEL at.", ip: "Tekrar’ı şeridin boş yerine bırak: bütün program döner.", son: "Bir tur doğruysa gerisi tekrardır.",
      basla: [1.9, 4.95, PI], yuk: 0, top: HEP, hazir: function () { return [Y("kol", { asagi: true }), Y("hizlan"), Y("sur", { x: 0.72, y: 4.88, yon: PI / 2 }), Y("yaris", { kol: [[Y("sur", { x: 0.72, y: 6.7, sens: true })], [Y("topla")]] }), Y("sur", { x: 1.9, y: 5 }), Y("nisan"), Y("at", { sens: true })]; }, gecer: 4, ok: puan(16) },
    { ad: "Top yoksa?", y: "Depo bazen boş. O zaman öbür yığına git.", ip: "Koşul’u gruptan sonraya bırak. İkinci toplamayı “yoksa” satırına taşı.", son: "Robot sahaya bakıp yolunu seçti.",
      basla: [0.72, 4.88, PI / 2], yuk: 0, top: DEPO.concat(yigin(2.1, 6.85, 6, 3, 0.2)), gecer: 5,
      sart: function (o, no) { if (no === 2 || no === 4) o.top = function (t) { return t.slice(24); }; else { o.ortak = [[0, 2.8, 7.1, PI]]; o.top = function (t) { return t.slice(0, 24); }; } o.gecik = 0; },
      hazir: function () { return [Y("ayni", { kol: [[Y("kol", { asagi: true })], [Y("hizlan")]] }), topla(0.72, 6.6), topla(3.3, 7.2, { yon: 0 }), Y("sur", { x: 2.2, y: 5.3 }), Y("nisan"), Y("at", { sens: true })]; }, ok: puan(6) },
    { ad: "Vazgeçmeyi bil", y: "Atış yeri bazen dolu. Robot yine de topları atsın.", ip: "Sür’e süre koy: yol kapalıysa olduğu yerden atar.", son: "Bitmeyebilecek her komuta bir süre koy.",
      basla: [0.8, 1.0, 0], top: HEP, sart: function (o, no) { o.gecik = 0; if (no === 2 || no === 3 || no === 5) o.ortak = [[0, 2.75, 2.45, PI / 2]]; },
      hazir: function () { return [Y("ayni", { kol: [[Y("sur", { x: 2.75, y: 2.4 })], [Y("hizlan")]] }), Y("nisan"), Y("at", { sens: true })]; }, ok: puan(7) },
    { ad: "İki durum", y: "Top varsa at, yoksa topla; hep dönsün. En az 18 top.", ip: "Tekrar’ın içine Koşul koy. “Varsa” satırı: Nişan al, At. “Yoksa” satırı: toplama yolu.", son: "Bu bir durum makinesi: iki durum, bir soru.",
      basla: [2.0, 4.95, 0], top: HEP, gecer: 4, sart: function (o, no) { o.yuk = [8, 8, 0, 8, 0, 8][no]; },
      hazir: function () { return [Y("ayni", { kol: [[Y("kol", { asagi: true })], [Y("hizlan")]] }), Y("sur", { x: 0.72, y: 4.88, yon: PI / 2 }), Y("yaris", { kol: [[Y("sur", { x: 0.72, y: 6.7, sens: true })], [Y("topla")]] }), Y("sur", { x: 2.0, y: 5 }), Y("nisan"), Y("at", { sens: true })]; }, ok: puan(18) },
    { ad: "Yavaş geç", y: "BUMP’ta tekerlek kayıyor, toplar ıskalıyor. Yavaşlat.", ip: "Sür bloğunun sağ ucunu çekip uzat: aynı yol, daha yavaş.", son: "Kayan tekerlek döner ama gitmez; robot yerini yanlış bilir.",
      basla: [6.6, 2.5, PI], yuk: 10, top: HEP, kayma: 1.6, uzat: true, hazir: function () { return [Y("ayni", { kol: [[Y("sur", { x: 2.5, y: 2.5 })], [Y("hizlan")]] }), Y("nisan"), Y("at", { sens: true })]; }, ok: function (k) { return k.puan >= 8 || k.puan + " top girdi. Konum hatası " + Math.round(k.hata * 100) + " cm."; } },
    { ad: "Etikete bak", y: "Robot yanlış yere kondu, bunu bilmiyor. Etiketten öğrensin.", ip: "Kamera öne bakar. Önce HUB’a dön, etikete bak, sonra yeniden nişan al.", son: "AprilTag’in yeri belli: görünce konum düzelir.",
      basla: [2.1, 1.5, -PI / 2], top: HEP, sart: function (o, no) { var a = [0.8, 2.5, 4.4, 0.3, 5.5, 3.4][no]; o.ex = Math.cos(a) * 0.62; o.ey = Math.sin(a) * 0.62; },
      hazir: function () { return [Y("hizlan"), Y("nisan"), Y("at", { sens: true })]; }, ok: function (k) { return k.puan >= 7 || k.puan + " top girdi. Konum hatası " + Math.round(k.hata * 100) + " cm."; } },
    { ad: "Ortağı bekle", y: "Ortak robot BUMP’tan geçiyor. Çarpma, boşa da bekleme.", ip: "Sensör’ü Bekle’nin üstüne bırak: önü açılınca biter.", son: "Bekle + sensör: ne erken, ne geç.",
      basla: [2.4, 2.5, 0], top: HEP, halka: HN, ortak: [[0, 6.1, 2.5, PI], [1.6, 6.1, 2.5, PI], [4.6, 3.7, 2.5, PI], [6.2, 3.2, 0.8, -PI / 2], [7.4, 1.4, 0.7, PI]], sart: function (o, no) { o.gecik = [0, -1.1, 1.6, 0.4, -0.5, 2.4][no]; },
      hazir: function () { return [Y("bekle", { sn: 1 }), Y("sur", { x: HN[0], y: HN[1] })]; }, ok: hepsi(function (k) { return !k.olay.some(function (o) { return o.tip === "ortak"; }) || "Ortak robota çarptı."; }, function (k) { var s = sonAn(k, "sur"), b = s && k.acildi != null ? s.t0 - k.acildi : 9; return b < 0.6 || "Yol açıkken " + say(b) + " sn bekledi."; }, hedefte(HN)) },
    { ad: "Başka yoldan", y: "Ortak robot alttaki BUMP’ta çalışıyor. Halkaya çarpmadan git.", ip: "Üstteki BUMP boş. Araya ikinci bir Sür koy ya da yolun ortasını çek.", son: "Yolu ortağınla maçtan önce paylaş.",
      basla: [2.4, 3.4, 0], top: HEP, halka: [6.35, 3.6, 0.4], ortak: [[0, 4.6, 2.4, 0], [3, 5.6, 2.2, 0], [6, 4.0, 2.4, 0], [9, 5.4, 2.6, 0], [12, 4.2, 2.4, 0], [20, 5.2, 2.4, 0]], hazir: function () { return [Y("sur", { x: 6.35, y: 3.6 })]; }, ok: hedefte([6.35, 3.6, 0.4]) },
    { ad: "Boş saniye bırakma", y: "Aynı işi hızlandır: 16. top 12 sn’de girsin.", ip: "Birbirini beklemesi gerekmeyenleri altına al: Kol ile Sür, Hızlan ile Sür.", son: "Süreyi en uzun zincir belirler, kısaltmaya oradan başla.",
      basla: [3.55, 2.5, 0], top: HEP, gecer: 4, hazir: function () { return [Y("hizlan"), Y("sur", { x: 2.8, y: 2.5 }), Y("nisan"), Y("at", { sens: true }), Y("sur", { x: 5.9, y: 2.5, yon: 0 }), Y("kol", { asagi: true }), Y("yaris", { kol: [[Y("sur", { x: 7.8, y: 2.5, sens: true, hiz: 0.6 })], [Y("topla")]] }), Y("kol", { asagi: false }), Y("sur", { x: 2.9, y: 2.5 }), Y("nisan"), Y("at", { sens: true })]; },
      ok: function (k) { var t = k.puanT[15]; return t && t <= 12 || (t ? "On altıncı top " + say(t) + " sn’de girdi." : k.puan + " top girdi."); } },
    { ad: "20 sn’de en çok top", y: "Otonomun tamamı senin. En az 24 top.", ip: "Tek tur kaç saniye? En yakın yığından başla, yolda yapılabilecek her işi yola koy.", son: "Bu otonomu sakla: sıradaki görevde sınanacak.",
      basla: [3.55, 5.3, 0], top: HEP, gecer: 4, ok: puan(24) },
    { ad: "Bozuk sensör", y: "Hazne sensörü bazen susuyor. Beş koşuda da en az 18 top at.", ip: "Sensörle biten her komuta süre de koy: hangisi önce gelirse.", son: "Sağlam otonom, bir parça susunca da işini yapar.",
      basla: [3.55, 5.3, 0], top: HEP, tasi: 18, sart: function (o, no) { o.bozuk = no === 2 || no === 4; }, ok: puan(18) }
  ];
  var SERBEST = { ad: "Serbest", y: "Kendi otonomunu kur.", ip: "Parçayı bloğun yanına bırak: sıra. Altına bırak: aynı anda.", basla: [3.55, 5.3, 0], top: HEP, serbest: true, ok: function () { return true; } };
  /* Raf: o göreve kadar öğrenilen bütün parçalar; yeni olan parlar */
  var SIRA = ["sur", "don", "nisan", "kol", "topla", "hizlan", "at", "etiket", "bekle", "sensor", "sure", "kosul", "tekrar"], ILK = { sur: 1, nisan: 2, hizlan: 2, at: 2, kol: 4, topla: 4, sure: 6, sensor: 7, tekrar: 10, kosul: 11, etiket: 15, don: 15, bekle: 16 };
  G.forEach(function (g, i) { g.tohum = i + 1; g.yeni = SIRA.filter(function (k) { return ILK[k] === i + 1; }); g.raf = SIRA.filter(function (k) { return ILK[k] <= i + 1; }); }); SERBEST.raf = SIRA; SERBEST.yeni = []; SERBEST.tohum = 50;

  /* Koşu neden böyle oldu: şeritteki parça ve kısa sebep */
  var SOZ = { kol: "Kol inikken BUMP’a takıldı.", ortak: "Ortak robota dayandı.", hub: "HUB’a dayandı, ilerleyemedi.", duvar: "Duvara dayandı, ilerleyemedi.", bolge: "Kendi bölgesi dışından ya da TRENCH altından atamaz.", devir: "Atıcı hızlanmadan attı, toplar kısa düştü.", yon: "HUB’a bakmadan attı.", menzil: "Menzil dışından attı.", kayma: "Yerini yanlış biliyordu, toplar ıskaladı.", kolyukari: "Kol yukarıdayken top alınmaz.", cakisma: "İki komut aynı alt sistemi istedi, biri kesildi." };
  function neden(k, p) {
    var e = null, son = null, bek = null; ["cakisma", "kol", "ortak", "hub", "duvar"].some(function (t) { return k.olay.some(function (o) { if (o.tip !== t) return false; if (t === "ortak" || t === "hub" || t === "duvar") { var tak = false; H.yapraklar(k.iz, function (q) { if (q.id === o.id && q.son !== "bitti" && q.t1 - o.t > 0.8) tak = true; }); if (!tak) return false; } e = o; return true; }); });
    if (e) return { y: SOZ[e.tip], id: e.id };
    H.yapraklar(k.iz, function (q) { if (q.son === "son") son = q; }); if (son) { var b = P.bul(p, son.id); if (b && son.k === "etiket") return { y: "Etiketi göremedi, bekledi kaldı.", id: son.id }; if (b) { var ust = b, l = b.l, i = b.i; while (ust && i === l.length - 1 && ust.ata) { ust = P.bul(p, ust.ata.id); l = ust.l; i = ust.i; } bek = i < l.length - 1; if (bek && !H.KOMUT[son.k].son) return { y: H.KOMUT[son.k].ad + " hiç bitmedi, sıra ilerlemedi.", id: son.id }; } }
    ["bolge", "devir", "yon", "menzil", "kayma", "kolyukari"].some(function (t) { return k.olay.some(function (o) { if (o.tip !== t) return false; e = o; return true; }); }); return e && { y: SOZ[e.tip], id: e.id };
  }
  function yargi(g, p, no) { var k = H.kos(p, g, no), r = g.ok(k), n = r === true ? null : neden(k, p); k.oldu = r === true; k.soz = r === true ? (k.puan ? k.puan + " top" : "Tamam") : n && n.y || r; k.eksik = r === true ? null : r; k.suc = n && n.id; return k; }
  function bes(g, p) { return [1, 2, 3, 4, 5].map(function (i) { return yargi(g, p, i); }); }
  return { G: G, SERBEST: SERBEST, yargi: yargi, bes: bes, gecer: function (g) { return g.gecer || 5; }, varis: varis, say: say };
})();
if (typeof module !== "undefined") module.exports = GOREV;
