/* Yirmi görev ve serbest tezgâh. Her görev başlangıç düzenini, rafı, başarı koşulunu ve ipucunu taşır; çizimden bağımsızdır, testte de koşar. */
(function (dis) {
  "use strict";
  var H = typeof module !== "undefined" ? require("./hesap.js") : dis.HESAP, PAY = 0.05, RPM = 30 / Math.PI;
  function d(n, k) { return { t: "disli", n: n, adet: k || 1 }; } function dar(n) { return { t: "disli", n: n, gen: 6.35, adet: 1 }; }
  function k(n) { return { t: "kasnak", n: n, adet: 1 }; } function z(n) { return { t: "zdisli", n: n, adet: 1 }; } function b(n) { return { t: "kayis", n: n, adet: 1 }; } function x(t, n) { return { t: t, adet: n || 1 }; }
  function C(a, c) { return (a + c) * H.M / 2 + PAY; }
  function mot(tur, px, py) { return { id: "m", tip: "motor", x: px || 0, y: py || 0, motor: tur || "kraken" }; }
  function mil(id, px, py, alan) { var m = { id: id, tip: "mil", x: px, y: py || 0 }; if (alan) m.alan = alan; return m; }
  function p(id, m, kat, tur, n, ek) { var o = { id: id, mil: m, kat: kat, tur: tur }; if (n) o.n = n; if (tur === "disli") o.gen = 12.7; for (var i in ek) o[i] = ek[i]; return o; }
  function yuk(tur, m, ek) { var o = { tur: tur, mil: m }; for (var i in ek) o[i] = ek[i]; return o; }
  function kg(m, a, ust, ek) { var o = yuk("agirlik", m, { kg: a, r: 0.02, ust: ust || 1 }); for (var i in ek) o[i] = ek[i]; return o; }
  function tr(v, n) { return v.toLocaleString("tr", { minimumFractionDigits: n || 0, maximumFractionDigits: n || 0 }); }
  function bul(D, m, f) { return D.par.filter(function (q) { return q.mil === m && f(q); })[0]; }
  function var_(D, m, n) { return !!bul(D, m, function (q) { return q.n === n; }); }
  /* sıradaki eksik diş takımı: [mil, diş] listesi */
  function sira(D, l, son) { for (var i = 0; i < l.length; i++) if (!var_(D, l[i][0], l[i][1])) return { y: l[i][2], raf: l[i][1], mil: l[i][0] }; return son || { y: "Güç ver.", guc: 1 }; }
  function durum(o, kosul) { o.s.sure = kosul ? (o.s.sure || 0) + o.dt : 0; return o.s.sure; }
  var c64 = C(14, 50), c72 = C(18, 54), KY = H.araligi(450, H.yaricap(k(18).t && { tur: "kasnak", n: 18 }), H.yaricap({ tur: "kasnak", n: 36 })), KZ = H.araligi(300, H.yaricap({ tur: "kasnak", n: 18 }), H.yaricap({ tur: "kasnak", n: 36 }));
  function zar(a, c, n) { return H.araligi(n * H.Z25, H.yaricap({ tur: "zdisli", n: a }), H.yaricap({ tur: "zdisli", n: c })); }
  var K10 = zar(16, 32, 58), K11 = zar(16, 48, 66) - 0.6;

  var G = [
    { ad: "İki dişli", y: "Dişliyi boş mile tak, motora güç ver.", son: "Dişler kavradı: güç bir milden öbürüne geçti.", yavas: 1, ok_: 1, kat: 1, yakin: 1,
      D: function () { return { mil: [mot(), mil("c", c64)], par: [p("a", "m", 0, "disli", 14, { sabit: 1 })], bag: [], yuk: yuk("isaret", "c"), sinir: 80 }; }, raf: [d(50)],
      ip: function (D) { return sira(D, [["c", 50, "50 dişi boş mile sürükle."]]); }, ok: function (o) { return durum(o, Math.abs(o.s.wo) > 5) > 0.02; },
      ay: "Motor dişlisinin her dişi, büyük dişliyi bir diş ilerletir. 14 diş bir tur atınca 50 dişli yalnız 14/50 tur döner." },
    { ad: "Kavrama", y: "Dişler değmiyor. Mili kaydır, kavrat.", son: "Merkez uzaklığı doğruysa dişler tam oturur.", yavas: 1, ok_: 1, kat: 1, yakin: 1,
      D: function () { return { mil: [mot(), mil("c", c64 + 15, 0, [30, 0, 66, 0])], par: [p("a", "m", 0, "disli", 14, { sabit: 1 }), p("b", "c", 0, "disli", 50, { sabit: 1 })], bag: [], yuk: yuk("isaret", "c"), sinir: 80 }; }, raf: [],
      ip: function () { return { y: "Sağdaki milin sarı ucunu motora doğru sürükle.", mil: "c" }; }, ok: function (o) { return durum(o, Math.abs(o.s.wo) > 5 && o.S.yol[0].e.durum === "tam") > 0.02; },
      ay: "Uzaksa dişler boşta kalır, yakınsa birbirine çarpar. Doğru uzaklık: iki dişlinin bölüm çapları toplamının yarısı. Mil ucu doğru yere yaklaşınca kendisi oturur." },
    { ad: "Yön", y: "Çıkışı motorla aynı yöne döndür.", son: "Ara dişli yönü çevirdi, oranı değiştirmedi.", yavas: 1, ok_: 1, kat: 1, yakin: 1,
      D: function () { return { mil: [mot(), mil("a", 15.27, 26.44), mil("c", 30.53, 0, [28, -4, 62, 34])], par: [p("a", "m", 0, "disli", 24, { sabit: 1 }), p("b", "c", 0, "disli", 24, { sabit: 1 })], bag: [], yuk: yuk("isaret", "c"), sinir: 80 }; }, raf: [d(24)],
      ip: function (D, S) { if (!var_(D, "a", 24)) return { y: "Boş mile 24 dişi tak: ara dişli.", raf: 24, mil: "a" }; return S.kilit || S.yol.length < 2 ? { y: "Üçü birbirine değerse kilitlenir. Çıkışı yalnız ara dişliye değecek yere kaydır.", mil: "c" } : { y: "Güç ver.", guc: 1 }; },
      ok: function (o) { return durum(o, o.S.oran > 0 && o.s.wo > 5) > 0.02; },
      ay: "Her düz dişli çifti yönü bir kez çevirir. Tek sayıda dişli dizilince ilk ve son aynı yöne döner. Üç dişli üçgen kapatırsa hiçbiri dönemez." },
    { ad: "Oran", y: "Çıkış 3.600 dev/dk dönsün.", son: "24 / 40: motor 6.000, çıkış 3.600 dev/dk.", ok_: 1, kat: 1, yakin: 1,
      D: function () { return { mil: [mot(), mil("c", c64)], par: [], bag: [], yuk: yuk("isaret", "c"), sinir: 80 }; }, raf: [d(14), d(20), d(24), d(32), d(36), d(40), d(44), d(50)],
      ip: function (D) { return sira(D, [["m", 24, "Miller sabit: iki dişlinin toplamı 64 olmalı. Motora 24 tak."], ["c", 40, "6.000 × 24 / 40 = 3.600. Çıkışa 40 tak."]]); },
      ok: function (o) { return durum(o, Math.abs(Math.abs(o.s.wo) * RPM - 3600) < 90) > 0.5; },
      ay: "Çıkış devri = motor devri × süren diş / sürülen diş. Miller yerinden oynamadığında yalnız toplamı 64 olan çiftler kavrar: (24 + 40) × 1,27 / 2 = 40,6 mm." },
    { ad: "Tork", y: "20 kg’ı 1 metre kaldır.", son: "Devir düştü, tork arttı. Yük kalktı.", kat: 1,
      D: function () { return { mil: [mot(), mil("c", c64)], par: [p("a", "m", 0, "disli", 32), p("b", "c", 0, "disli", 32)], bag: [], yuk: kg("c", 20), sinir: 80 }; }, raf: [d(14), d(20), d(24), d(40), d(44), d(50)],
      ip: function (D) { return sira(D, [["m", 14, "Motor zorlanıyor. Motordaki dişliyi küçült: 14."], ["c", 50, "Çıkışı büyüt: 50."]]); }, ok: function (o) { return o.s.x >= 1; },
      ay: "80 A’de Kraken X60 1,55 N·m verir. 20 kg, 20 mm yarıçaplı tamburda 3,9 N·m ister. 14 / 50 torku 3,57 kat artırır." },
    { ad: "İki kademe", y: "Bu kez 60 kg. Bir kademe yetmez.", son: "Oranlar çarpıldı: 3,57 × 3 = 10,7.", kat: 2,
      D: function () { return { mil: [mot(), mil("a", c64), mil("c", c64 + c72)], par: [], bag: [], yuk: kg("c", 60), sinir: 80 }; }, raf: [d(14), d(18), d(24, 2), d(36, 2), d(40), d(48), d(50), d(54)],
      ip: function (D) { return sira(D, [["m", 14, "Motora 14 tak."], ["a", 50, "Orta mile 50 tak: toplam 64."], ["a", 18, "Orta mile bir de 18 tak, üst kata."], ["c", 54, "Çıkışa 54 tak: toplam 72."]]); }, ok: function (o) { return o.s.x >= 1; },
      ay: "Aynı mildeki iki dişli aynı devirde döner; ikinci çift, birincinin yavaşlattığı mili bir daha yavaşlatır. Toplam oran kademe oranlarının çarpımıdır." },
    { ad: "Merkez uzaklığı", y: "Mıknatıs yok. 14 ile 60 diş için mili yerine koy, sonra tak.", son: "(14 + 60) × 1,27 / 2 = 47,0 mm.", kat: 1, yavas: 1, hassas: 1, yakin: 1,
      D: function () { return { mil: [mot(), mil("c", 56, 0, [36, 0, 62, 0])], par: [p("a", "m", 0, "disli", 14, { sabit: 1 })], bag: [], yuk: yuk("isaret", "c"), sinir: 80 }; }, raf: [d(60)],
      ip: function (D) { var c = H.mil(D, "c"); return Math.abs(c.x - 47) > 0.2 && !var_(D, "c", 60) ? { y: "Toplam 74 diş. 74 × 1,27 / 2 mm.", mil: "c" } : !var_(D, "c", 60) ? { y: "Uzaklık tamam: 60 dişi tak.", raf: 60, mil: "c" } : Math.abs(c.x - 47) > 0.2 ? { y: "Dişliyi çıkar, mili 47,0 mm’ye getir.", mil: "c" } : { y: "Güç ver.", guc: 1 }; },
      ok: function (o) { return durum(o, Math.abs(o.s.wo) > 5 && o.S.yol[0].e.durum === "tam") > 0.02; },
      ay: "FRC’de en yaygın dişli 20 DP’dir: inç başına 20 diş, modül 25,4 / 20 = 1,27 mm. Merkez uzaklığı = (diş 1 + diş 2) × 1,27 / 2. Takımlar plakayı çizerken buna genelde 0,05–0,08 mm boşluk ekler." },
    { ad: "Kayış", y: "Tekerlek uzakta: 3.000 dev/dk’ya çıkar.", son: "Kayış uzağa taşıdı, yönü çevirmedi.", kat: 1,
      D: function () { return { mil: [mot(), mil("c", KY - 0.05)], par: [], bag: [], yuk: yuk("atici", "c", { J: 0.0006 }), sinir: 80 }; }, raf: [k(18), k(24), k(30), k(36), b(80), b(90), b(100)],
      ip: function (D) { var s = sira(D, [["m", 18, "Motora 18 dişli kasnak tak."], ["c", 36, "Çıkışa 36: devir yarıya iner."]], 0); return s && s.raf ? s : !D.bag.length ? { y: "90 dişli kayışı kasnağa bırak.", raf: 90 } : D.bag[0].boy !== 90 ? { y: "Bu kayış uymuyor. 90 dişliyi dene.", raf: 90 } : { y: "Güç ver.", guc: 1 }; },
      ok: function (o) { return durum(o, !o.s.atlama && Math.abs(Math.abs(o.s.wo) * RPM - 3000) < 90) > 0.4; },
      ay: "HTD 5 mm triger kayışı: 90 diş × 5 mm = 450 mm. Kayışın boyu sabittir; kasnaklar ve merkez uzaklığı ona göre seçilir. Kısa kayış takılmaz, uzunu sarkar ve atlar." },
    { ad: "Kayış mı zincir mi", y: "Kayış diş atlıyor. 40 kg’ı yine de kaldır.", son: "Zincir çok daha büyük çekişi taşır; ağırdır ve ses yapar.", kat: 2,
      D: function () { return { mil: [mot(), mil("a", c64), mil("c", c64 + KZ - 0.05)], par: [p("a", "m", 0, "disli", 14, { sabit: 1 }), p("b", "a", 0, "disli", 50, { sabit: 1 }), p("e", "a", 1, "kasnak", 18), p("f", "c", 1, "kasnak", 36)], bag: [{ id: "g1", tip: "kayis", a: "e", b: "f", boy: 60 }], yuk: kg("c", 40), sinir: 80 }; }, raf: [z(18), z(36), x("zincir")],
      ip: function (D) { if (bul(D, "a", function (q) { return q.tur === "kasnak"; }) || bul(D, "c", function (q) { return q.tur === "kasnak"; })) return { y: "Kasnakları çıkar: dışarı sürükle.", mil: bul(D, "a", function (q) { return q.tur === "kasnak"; }) ? "a" : "c" }; var s = sira(D, [["a", 18, "Orta mile 18’lik zincir dişlisi tak."], ["c", 36, "Çıkışa 36’lık zincir dişlisi tak."]], 0); return s && s.raf ? s : !D.bag.length ? { y: "Zinciri dişliye bırak.", raf: "zincir" } : { y: "Güç ver.", guc: 1 }; },
      ok: function (o) { return o.s.x >= 1 && !o.s.atlama; },
      ay: "Bu düzende kayıştaki çekiş yaklaşık 340 N’a çıkar. 9 mm genişlikte kayış ve 18 dişli kasnak için atlama sınırı burada 300 N alındı (örnek değer). #25 zincirin en az kopma yükü 3.470 N’dur (ANSI B29.1)." },
    { ad: "Zincir gerginliği", y: "Zincir sarkıyor ve atlıyor. Boşluğunu al.", son: "Gergin zincir atlamaz. Fazla gergini de rulmanı yorar.", kat: 2,
      D: function () { return { mil: [mot(), mil("a", c64), mil("c", c64 + K10 - 9, 0, [c64 + 70, 0, c64 + 130, 0])], par: [p("a", "m", 0, "disli", 14, { sabit: 1 }), p("b", "a", 0, "disli", 50, { sabit: 1 }), p("e", "a", 1, "zdisli", 16, { sabit: 1 }), p("f", "c", 1, "zdisli", 32, { sabit: 1 })], bag: [{ id: "g1", tip: "zincir", a: "e", b: "f", boy: 58, sabit: 1 }], yuk: kg("c", 40), sinir: 80 }; }, raf: [],
      ip: function () { return { y: "Çıkış milinin sarı ucunu dışa çek.", mil: "c" }; }, ok: function (o) { return o.s.x >= 1 && !o.s.atlama; },
      ay: "Zincir baklayla uzar: yarım bakla kullanılmazsa boy 12,7 mm’lik adımlarla değişir. Aradaki fark kanalla, eksantrikle ya da gerdiriciyle alınır." },
    { ad: "Kol", y: "3,6 kg’lık kolu yataya kaldır ve orada tut.", son: "Tork en çok kol yataydayken gerekir.", kat: 3,
      D: function () { return { mil: [mot(), mil("a", c64), mil("e", c64 + c72 * 0.62, c72 * -0.7846), mil("c", c64 + c72 * 0.62 + K11, c72 * -0.7846)], par: [p("p1", "m", 0, "disli", 14, { sabit: 1 }), p("p2", "a", 0, "disli", 50, { sabit: 1 })], bag: [], yuk: yuk("kol", "c", { kg: 3.6, boy: 0.6, ust: 0.12 }), sinir: 40, volt: 0.4 }; }, raf: [d(18), d(24), d(36, 2), d(48), d(54), z(16), z(24), z(40), z(48), x("zincir")],
      ip: function (D) { var s = sira(D, [["a", 18, "Üst milde en küçük dişli: 18."], ["e", 54, "Karşısına 54."], ["e", 16, "Aynı mile 16’lık zincir dişlisi."], ["c", 48, "Kolun miline 48’lik zincir dişlisi."]], 0); return s && s.raf ? s : !D.bag.length ? { y: "Zinciri tak.", raf: "zincir" } : { y: "Güç ver.", guc: 1 }; },
      ok: function (o) { return durum(o, o.s.x >= -0.02) > 0.5; },
      ay: "Yatayda tork = 3,6 kg × 9,81 × 0,6 m = 21,2 N·m. Kol sarkarken neredeyse sıfırdır. Motor 40 A’de 0,77 N·m verir; bu yüzden toplam oran 32 civarında olmalı. Son kademede zincir, dişlilerin yükünü azaltır." },
    { ad: "Diş kopması", y: "Akım sınırı yok. Yük tavana dayanınca diş kopmasın.", son: "Son kademe ya kalın olmalı ya da daha az tork taşımalı.", kat: 2, dayan: 1,
      D: function () { return { mil: [mot(), mil("a", c64), mil("c", c64 + c72)], par: [p("a", "m", 0, "disli", 14), p("b", "a", 0, "disli", 50), p("e", "a", 1, "disli", 18, { gen: 6.35 }), p("f", "c", 1, "disli", 54, { gen: 6.35 })], bag: [], yuk: kg("c", 40, 0.6), sinir: 366 }; }, raf: [d(18), d(54), dar(24), dar(48), d(24), d(40)],
      ip: function (D) { var q = bul(D, "a", function (q) { return q.kat === 1; }), v = bul(D, "c", function () { return true; }); return !(q && q.gen > 7) ? { y: "En çok zorlanan, orta mildeki dar 18 diş. Kalınını tak.", raf: 18, mil: "a" } : !(v && v.gen > 7) ? { y: "Karşısındaki 54 de kalın olmalı.", raf: 54, mil: "c" } : { y: "Güç ver.", guc: 1 }; },
      ok: function (o) { return o.s.ust > 0.8; },
      ay: "Diş kökündeki gerilme Lewis eşitliğiyle bulunur: F = akma × genişlik × modül × Y. 7075-T6 için akma 503 MPa. 18 diş, 6,35 mm genişlik 1.250 N taşır; 366 A’de gelen kuvvet 2.000 N’u geçer. İkinci yol: ilk kademeyi küçültüp ortadaki torku azaltmak." },
    { ad: "Kilit", y: "Güç yukarıda kesilecek. 60 kg düşmesin.", son: "Fren modu yavaşlatır, tutamaz. Cırcır tutar.", kat: 3, kes: 0.5,
      D: function () { return { mil: [mot(), mil("a", c64), mil("c", c64 + c72)], par: [p("a", "m", 0, "disli", 14, { sabit: 1 }), p("b", "a", 0, "disli", 50, { sabit: 1 }), p("e", "a", 1, "disli", 18, { sabit: 1 }), p("f", "c", 1, "disli", 54, { sabit: 1 })], bag: [], yuk: kg("c", 60), sinir: 80 }; }, raf: [x("cirkir")],
      ip: function (D) { var c = D.par.filter(function (q) { return q.tur === "cirkir"; })[0]; return !c ? { y: "Cırcırı bir mile tak.", raf: "cirkir", mil: "c" } : (c.yon || 1) < 0 ? { y: "Cırcır ters: üstüne dokun, çevir.", mil: c.mil } : { y: "Güç ver.", guc: 1 }; },
      ok: function (o) { return o.s.kesildi > 1.6 && o.s.tepe - o.s.x < 0.02; },
      ay: "Düz dişli yolu iki yöne de çalışır: yük motoru geri sürer. Fren modunda motorun sargıları kısa devre edilir; bu yalnız dönerken direnç üretir. Cırcırın tırnağı milin tek yöne dönmesine izin verir." },
    { ad: "İki vites", y: "Rampayı çık, düzde 5 m/s’yi geç.", son: "Düşük viteste tork, yükseğinde hız.", kat: 4,
      D: function () { return { mil: [mot(), mil("a", c64), mil("c", c64 + c72)], par: [p("a", "m", 0, "disli", 14, { sabit: 1 }), p("b", "a", 0, "disli", 50, { sabit: 1 }), p("v", "c", 2, "kavrama", 0, { secim: 1, sabit: 1 })], bag: [], yuk: yuk("surus", "c", { kg: 15, r: 0.0508, rampa: 2, egim: 20 * Math.PI / 180, yol: 12 }), sinir: 40 }; }, raf: [d(18), d(24), d(36, 2), d(48), d(54)],
      ip: function (D, S, s) { var al = D.par.some(function (q) { return q.mil === "a" && q.n === 18; }), r = sira(D, [["a", 18, "Orta mile 18, karşısına 54: düşük vites."], ["c", 54, "Çıkışa 54, 18’in karşısına."]], 0); if (r && r.raf) return r; if (D.par.filter(function (q) { return q.n === 36; }).length < 2) return { y: "İki 36’yı kavramanın öbür yanına karşılıklı tak: yüksek vites.", raf: 36, mil: var_(D, "a", 36) ? "c" : "a" }; return { y: "Düşük vitesle kalk. Rampa bitince çıkıştaki dişlilere dokun: kavrama öbürüne geçer.", kav: 1, guc: 1 }; },
      ok: function (o) { return (o.s.vmax || 0) > 5; },
      ay: "Çıkıştaki dişliler milde serbest döner; ortadaki kavrama birini mile kilitler. İki çiftin toplamı da 72 olduğundan aynı iki milin arasına sığar. Robot 60 kg, motor başına 15 kg alındı; rampa 20°." },
    { ad: "Swerve modülü", y: "Takımın modülü: robot 5 m/s’yi geçsin.", son: "L3: 6,12. En hızlısı, itişi en düşüğü.", kat: 2,
      D: function () { return { mil: [mot("kraken", -93.1, 10.2), mil("a", -62.34, -16.39), mil("e", -1.06, 0.23), { id: "c", tip: "mil", x: 18.27, y: 20.41, alt: 1 }], par: [p("p1", "m", 0, "disli", 14, { sabit: 1 }), p("p2", "a", 0, "disli", 50, { sabit: 1 }), p("p3", "e", 0, "disli", 50, { sabit: 1 })], bag: [], yuk: yuk("surus", "c", { kg: 15, r: 0.0508, rampa: 0, egim: 0, yol: 12, konik: 3 }), sinir: 60 }; }, raf: [d(16), d(17), d(19), d(25), d(27), d(28)],
      ip: function (D) { return sira(D, [["e", 28, "Merkez mile 28 tak: küçük mili hızlandırır."], ["c", 16, "Karşısına 16. Toplam hep 44."]]); }, ok: function (o) { return (o.s.vmax || 0) > 5; },
      ay: "SDS MK4i sürüş yolu: 14 → 50, 50 → 50 (ara dişli), üst çift, sonra 15 : 45 konik. L1 19/25 ile 8,14 · L2 17/27 ile 6,75 · L3 16/28 ile 6,12. 4 inç tekerlek ve 6.000 dev/dk ile yüksüz hızlar 3,9 · 4,7 · 5,2 m/s. Takımın robotunda L3 var." },
    { ad: "Verim", y: "Motor sınırda: 24 kg’ı kaldır.", son: "Her kavrama biraz güç yer. Kısa yol daha verimli.", kat: 1,
      D: function () { function u(q, r, a) { return [q[0] + r * Math.cos(a * Math.PI / 180), q[1] + r * Math.sin(a * Math.PI / 180)]; } var c24 = C(24, 24), a = u([0, 0], C(14, 24), 60), e = u(a, c24, 30), f = u(e, c24, -20), c = u(f, C(24, 50), -50), l = [mot(), mil("a", a[0], a[1]), mil("e", e[0], e[1]), mil("f", f[0], f[1]), mil("c", c[0], c[1], [30, -24, c[0] + 4, 6])]; return { mil: l, par: [p("p1", "m", 0, "disli", 14, { sabit: 1 }), p("p2", "a", 0, "disli", 24), p("p3", "e", 0, "disli", 24), p("p4", "f", 0, "disli", 24), p("p5", "c", 0, "disli", 50, { sabit: 1 })], bag: [], yuk: kg("c", 24), sinir: 80 }; }, raf: [],
      ip: function (D, S) { return S.yol.length > 2 ? { y: "Ara dişliler oranı değiştirmez, güç yer. Onları çıkar, çıkışı motora yaklaştır.", mil: "e" } : S.yol.length ? { y: "Güç ver.", guc: 1 } : { y: "Çıkış milini kalan dişliye yanaştır.", mil: "c" }; },
      ok: function (o) { return o.s.x >= 1; },
      ay: "Oran her durumda 50 / 14 = 3,57. Kademe başına verim 0,95 alındı (örnek değer): dört kavramada 0,81, bir kavramada 0,95. Fark burada 80 A ile kalkıp kalkmamak demek." },
    { ad: "Motor seçimi", y: "Atıcı 1,7 sn’de 5.400 dev/dk’ya çıksın.", son: "Motor ve oran birlikte seçilir.", kat: 1, karne: 1,
      D: function () { return { mil: [mot("neo"), mil("c", c64)], par: [], bag: [], yuk: yuk("atici", "c", { J: 0.0025 }), sinir: 60 }; }, raf: [x("kraken"), x("neo"), x("vortex"), d(24), d(28), d(32, 2), d(36), d(40)],
      ip: function (D) { return D.mil[0].motor === "neo" ? sira(D, [["m", 36, "NEO’nun serbest devri 5.676: atıcıyı biraz hızlandır. Motora 36."], ["c", 28, "Çıkışa 28."]]) : sira(D, [["m", 32, "Bu motorda bire bir yeter: motora 32."], ["c", 32, "Çıkışa da 32."]]); },
      ok: function (o) { if (!o.s.hedefT && Math.abs(o.s.wo) * RPM >= 5400) o.s.hedefT = o.s.t; return o.s.hedefT && o.s.hedefT <= 1.7; }, bitir: function (o) { return o.s.hedefT ? o.s.t > o.s.hedefT + 0.3 : o.s.t > 3; },
      ay: "Motor devrine yaklaştıkça torku düşer. 60 A’de NEO 1,49, Kraken X60 1,16, NEO Vortex 1,02 N·m verir; ama NEO’nun serbest devri 5.676 dev/dk’dır, tepeye yakın gücü kalmaz. Veriler WCP ve REV’in 12 V değerleridir. Tekerleğin ataleti 0,0025 kg·m² (örnek değer)." },
    { ad: "Yer sınırı", y: "40 A ile 60 kg’ı kaldır, dişliler çerçeveye sığsın.", son: "Milleri katlayınca aynı oran yarı yere sığdı.", kat: 3, kutu: [-30, -34, 95, 76], karne: 1,
      D: function () { var A = [-20, -34, 150, 70]; return { mil: [mot(), mil("a", 45, 0, A), mil("e", 92, 0, A), mil("c", 138, 0, A)], par: [p("p1", "m", 0, "disli", 14, { sabit: 1 })], bag: [], yuk: kg("c", 60), sinir: 40 }; }, raf: [d(18, 2), d(24), d(36), d(40), d(48, 2), d(54, 2), d(60)],
      ip: function (D, S) { var s = sira(D, [["a", 40, "İlk kademe küçük kalsın: orta mile 40."], ["a", 18, "Aynı milin üst katına 18."]], 0); if (s && s.raf) return s; if (Math.abs(S.oran) < 18) return { y: "Toplam oran en az 18 olmalı. Üç kademe: 40/14 × 48/18 × 48/18.", mil: "e" }; return { y: "Milleri sırayla dizme, geri katla: çıkış orta milin üstüne gelebilir.", mil: "c" }; },
      ok: function (o) { return o.s.x >= 1 && o.sigdi; },
      ay: "60 kg, 20 mm tamburda 11,8 N·m ister. 40 A’de motor 0,77 N·m verir; üç kademenin kaybıyla oran en az 18 olmalı. Büyük tek dişli yerine küçük kademeler katlanınca daha az yer kaplar, ama kademe başına verim düşer." },
    { ad: "Asansör", y: "12 kg’ı 1 sn’de 1 metre kaldır, 40 A’i geçme.", son: "Bir doğru yok. Kendi çözümünü öbürleriyle karşılaştır.", kat: 3, karne: 1, asansor: 1,
      D: function () { var A = [24, -40, 118, 40]; return { mil: [mot(), mil("a", 48, 0, A), mil("c", 104, 0, A)], par: [], bag: [], yuk: kg("c", 12, 1, { asansor: 1 }), sinir: 40 }; }, raf: [x("kraken"), x("neo"), x("vortex"), d(14), d(18), d(24), d(30), d(36), d(42), d(48), d(50), d(54), d(60)],
      ip: function (D) { return !D.par.length ? { y: "Oran küçükse kalkamaz, büyükse geç kalır. 4 ile 10 arasını dene.", raf: 14, mil: "m" } : { y: "Tambur 20 mm: 1 m için 8 tur. Motor devrini buna böl.", mil: "c" }; },
      ok: function (o) { if (o.s.x >= 1 && !o.s.hedefT) o.s.hedefT = o.s.t; return o.s.hedefT && o.s.hedefT <= 1; }, bitir: function (o) { return o.s.t > 2.5; },
      ay: "Ortalama güç en az 12 × 9,81 × 1 m / 1 sn = 118 W, hızlanma ve kayıplarla iki katından fazla. 40 A burada motor akımının sınırıdır; tork buna bağlıdır, oran torku hıza çevirir." },
    { ad: "Tırmanma", y: "55 kg’lık robotu 2 sn’de 60 cm çek, asılı kalsın.", son: "Oran, yer, dayanım ve kilit aynı kutuda.", kat: 4, kutu: [-30, -38, 96, 88], karne: 1, kes: 0.6, tirman: 1,
      D: function () { var A = [-20, -38, 150, 74]; return { mil: [mot(), mil("a", 45, 0, A), mil("e", 92, 0, A), mil("c", 138, 0, A)], par: [], bag: [], yuk: kg("c", 55, 0.64, { robot: 1 }), sinir: 60 }; }, raf: [d(14), d(18, 2), dar(18), d(24), d(40), d(48, 2), dar(48), d(50), d(54, 2), x("cirkir")],
      ip: function (D, S) { if (!D.par.some(function (q) { return q.tur === "cirkir"; })) return { y: "Önce tutacak parça: cırcırı çıkış miline tak.", raf: "cirkir", mil: "c" }; if (Math.abs(S.oran) < 12) return { y: "60 A’de motor 1,16 N·m verir, tambur 10,8 ister. Oran 13 ile 40 arası olsun.", mil: "a" }; return { y: "Çerçeveye sığdır, sonra dene.", mil: "c" }; },
      ok: function (o) { if (o.s.x >= 0.6 && !o.s.hedefT) o.s.hedefT = o.s.t; return o.s.hedefT && o.s.hedefT <= 2 && o.s.kesildi > 1.5 && o.s.tepe - o.s.x < 0.02 && o.sigdi; }, bitir: function (o) { return o.s.kesildi > 1.8 || o.s.t > 5; },
      ay: "Tamburdaki tork 55 × 9,81 × 0,02 = 10,8 N·m. Oran 12’nin altındaysa kalkmaz, 40’ın üstündeyse yetişmez. Cırcır çıkışa yakın olursa aradaki dişliler tutarken yük taşımaz." }
  ];
  var SERBEST = { ad: "Serbest tezgâh", y: "Ne istersen kur.", serbest: 1, kat: 4, ok_: 1,
    D: function () { var A = [-60, -60, 190, 60]; return { mil: [mot("kraken"), mil("c", 120, 0, A)], par: [], bag: [], yuk: kg("c", 20), sinir: 80 }; },
    raf: [x("mil", 5), x("kraken"), x("neo"), x("vortex"), d(14), d(18, 2), d(24, 2), d(32, 2), d(36, 2), d(40, 2), d(48, 2), d(50, 2), d(54, 2), d(60), k(18), k(24), k(36), b(60), b(70), b(80), b(90), z(16), z(24), z(32), z(48), x("zincir", 2), x("cirkir")],
    yukler: [["Ağırlık", kg("c", 20)], ["Kol", yuk("kol", "c", { kg: 3, boy: 0.6, ust: 0.12 })], ["Atıcı", yuk("atici", "c", { J: 0.0025 })], ["Rampa", yuk("surus", "c", { kg: 15, r: 0.0508, rampa: 2, egim: 20 * Math.PI / 180, yol: 12 })]],
    ip: function (D, S) { if (S.hata.length) return { y: "Kırmızı parçalar birbirine çarpıyor." }; if (!S.oran) return { y: "Motordan çıkış miline kesintisiz bir yol kur.", mil: "c" }; return { y: "Güç ver, yükü izle.", guc: 1 }; }, ok: function () { return false; },
    ay: "Rulman, plaka ve dişliler 20 DP ölçüsündedir. Yüke dokununca başka yük gelir. Akım sınırı aşağıdaki düğmeyle değişir." };

  /* Karne: çözümün artısı ve eksisi. o: {D,S,s} */
  function karne(o, g) {
    var a = [], e = [], s = o.s, S = o.S, kad = S.yol.length, kp = H.kapla(o.D), en = kp[2] - kp[0], boy = kp[3] - kp[1], t = s.hedefT || s.t;
    if (g.yuk !== "atici" && kad === 1) a.push("tek kademe, az parça, az kayıp"); else if (kad >= 3) e.push(kad + " kademe, verim %" + tr(S.verim * 100)); else if (kad === 2) a.push("iki kademe, verim %" + tr(S.verim * 100));
    if (s.zorMax < 0.12) a.push("dişler rahat, dayanımın %" + tr(s.zorMax * 100) + " kadarı"); else if (s.zorMax > 0.35) e.push("dişler zorda, dayanımın %" + tr(s.zorMax * 100) + " kadarı");
    if (g.hedef) { if (t < g.hedef * 0.8) a.push("süre payı geniş"); else if (t > g.hedef * 0.94) e.push("süre sınırda, akü yorulunca yetişmez"); }
    if (Math.abs(S.oran) < (g.az || 0)) e.push("düşük oran, yük ağırlaşırsa kalkmaz"); if (g.cok && Math.abs(S.oran) > g.cok) { a.push("tork payı büyük"); e.push("motor hep yüksek devirde"); }
    if (en * boy < 8000) a.push("az yer kaplıyor"); else if (en > 130) e.push("geniş: " + tr(en) + " mm");
    if (!a.length) a.push("ortada, dengeli bir çözüm"); if (!e.length) e.push("belirgin bir eksiği yok");
    return { oran: Math.abs(S.oran), sure: t, en: en, boy: boy, kad: kad, amp: s.Imax, motor: H.MOTOR[H.mil(o.D, "m").motor].ad, arti: a.slice(0, 2), eksi: e.slice(0, 2) };
  }
  G[16].yuk = "atici"; G[16].hedef = 1.7; G[17].cok = 26; G[18].hedef = 1; G[18].az = 4.6; G[18].cok = 9; G[19].hedef = 2; G[19].cok = 28; G[19].az = 15;
  var A = { G: G, SERBEST: SERBEST, karne: karne, RPM: RPM };
  if (typeof module !== "undefined") module.exports = A; else dis.GOREV = A;
})(typeof window !== "undefined" ? window : this);
