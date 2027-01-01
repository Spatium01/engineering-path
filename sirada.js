/* Sıradaki: oyuncu bir şeyi bitirince ne yapsın? Karar yalnız sec() içinde verilir; ana giriş, ders, tekrar ve tur sonu aynı cevabı gösterir. Başka sayfalar index.html#siradaki adresine yollar.
   Sıra: yarım kalan ders, günü gelmiş Tekrar (en çok 5 soru), üç adımda bir oyun, sıradaki ders; dersler bitince Günün parçası ve bitmeyen 5 soruluk turlar.
   Adım: biten ders ya da biten tur. Kayıt K.akis = { n: biten tur sayısı, t: [adım, gün] son Tekrar, o: [adım, [açılan oyunlar, en yenisi sonda]], s: [turda son sorulanlar] }. Yoksa ya da bozuksa baştan sayılır.
   Açmak K.akis.o'da, bitirmek K.kapi'de (kapi.js) durur; açılıp bitirilmeyen oyun oynanmış sayılmaz. K.biten: kapi.js'in yazdığı, daha buraya işlenmemiş bitişler. */
(function () {
  "use strict";
  /* [adres, ad, ilgili üniteler, kapi.js kimliği]. Ünitelerin biri kapanış dersinin ünitesidir. Kimliği olmayanın bitişi yoktur, açılması yeter. Birden çok kişi isteyenler (Kılavuz, Sahtekâr) önerilmez */
  var L = [["goz-karari.html", "Göz kararı", "m00 m07 m11", "goz"], ["veri-avi.html", "Veri sayfası avı", "m11 e02", "veri"], ["gercek-boy.html", "Gerçek boyutunda", "m00 m04 c07"], ["kayit-dedektifi.html", "Maç kaydı dedektifi", "r10 e06", "dedektif"], ["tek-ariza.html", "Tek arıza, dört göz", "e10 r10 pm02"], ["yuz-parca.html", "Yüz parça üret", "c07 c11", "yuz"], ["atolye.html", "Atölyede ne yanlış?", "m13 m10 e03", "atolye"],
    ["uc-hak.html", "Üç hakkın var", "pt00 m10 m11", "uchak"], ["hangi-parca.html", "Hangi parça?", "c09 c03 c01", "parca"], ["robotu-kodla.html", "Robotu kodla", "r00 r07 r09", "kodla"], ["panoyu-kur.html", "Panoyu kur", "e00 e04 e02", "pano"], ["ittifak.html", "İttifak kur", "sc00 sc01", "ittifak"],
    ["pr-gunu.html", "PR masasında bir gün", "pm02 po00 ph01", "pr"], ["juri.html", "Jüri karşısında", "pa00 pa01 pa03"], ["afis.html", "Afişini yap", "pm01 pm00", "afis"], ["sponsor.html", "Sponsora anlat", "ph01 ph02 pt02", "sponsor"], ["kareyi-sec.html", "Kareyi seç", "pm00", "kare"],
    ["sim/aktarma/index.html", "Aktarma atölyesi", "m02 m05 m01", "aktarma"], ["sim/kesit/index.html", "İçeri yolculuk", "m00 e00 r00 e01", "kesit"], ["sim/tezgah/index.html", "Tezgâh", "e01 e02 e03 m11", "tezgah"], ["sim/yapi/index.html", "Kır ve güçlendir", "m07", "yapi"], ["sim/cekis/index.html", "Çekiş pisti", "m03", "cekis"], ["sim/saha/index.html", "Ayarla ve sür", "m11 r02", "saha"], ["sim/cizgi/index.html", "Çizgiyle yönet", "r07 r04 r02", "cizgi"], ["sim/ariza/index.html", "Arıza avı", "e10", "ariza"],
    ["sim/atis/index.html", "Atış poligonu", "m12", "atis"], ["sim/sezon/index.html", "Sezon", "pt01 m10", "sezon"], ["sim/otonom/index.html", "Otonom kur", "r09 r08 r07", "otonom"], ["sim/son10/index.html", "Son 10 saniye", "e06 m09", "son10"], ["sim/pid/index.html", "PID sensin", "r03", "pid"]];
  function dizi(x) { return Array.isArray(x) ? x : []; }
  function akis(K) { return K.akis && typeof K.akis === "object" && !Array.isArray(K.akis) ? K.akis : {}; }
  function adim(K) { return Object.keys(K.ders).filter(function (i) { return K.ders[i]; }).length + (akis(K).n || 0); }
  /* günü gelen sorular: bugün yanlış yapılan (K.yeni) yarını bekler */
  function hazir(K, bugun) { var y = dizi(K.yeni), b = y[0] === bugun ? dizi(y[1]) : []; return K.tekrar.filter(function (i) { return b.indexOf(i) < 0; }); }
  /* listeden çıkmış derslerin (ve ayrılan soruların) bugünkü ünitesi; soruların metnine göre. "": yalnız alanı belli */
  var ESKI = { m06l01: "m11", m06l02: "m03", m06l03: "m03", m06l04: "m11", c04l01: "c01", c04l02: "c01", c04l03: "c01", c04l04: "c01", c06l01: "c02", c06l03: "c02", c06l04: "c02", c08l01: "c03", c08l02: "c03", c08l04: "c03",
    c10l01: "c02", c10l02: "c02", c10l03: "c11", c10l04: "c07", c10l04q02: "c02", c10l04q04: "c02", c10l04q05: "c03", e05l01: "e02", e05l02: "e02", e05l03: "e02", e05l04: "e02", e07l01: "e03", e07l02: "e03", e07l03: "", e07l04: "e03", e09l01: "", e09l02: "", e09l03: "", e09l04: "",
    r01l02: "r00", r01l03: "r00", r01l04: "r00", e08l02: "r10", e08l03: "r04", e08l04: "r04", r05l01: "r00", r05l04: "r03", r06l01: "r03", r06l03: "r03", r06l04: "r03", ph00l01: "ph01", ph00l02: "", ph00l02q05: "ph01", ph00l03: "po00", ph00l04: "ph01", ph00l04q05: "ph02" };
  /* sorunun ünitesi: dersinden, ESKI'den, kimliğin başından. Hiçbiri yoksa undefined */
  var esYol, es; /* ders ve ünite kimliği > ünite; müfredat başına bir kez kurulur */
  function unite(yollar, id) {
    if (esYol !== yollar) { esYol = yollar; es = Object.create(null); yollar.forEach(function (y) { y.u.forEach(function (u) { es[u.id] = u; u.d.forEach(function (x) { es[x.id] = u; }); }); }); }
    var d = id.replace(/[a-z]\d+$/, ""), k = ESKI[id] != null ? ESKI[id] : ESKI[d]; return es[d] || es[k != null ? k : (id.match(/^[a-z]+\d+/) || [])[0]];
  }
  /* takılınan üniteler, en çok takılınan başta: yalnız bekleyen yanlışlar. Doğru bilinip günü yeniden gelen soru (K.ara) sayılmaz */
  function zayif(K, yollar) { var l = []; K.tekrar.forEach(function (i) { var u = !K.ara[i] && unite(yollar, i), x = l.find(function (x) { return x.u === u; }); if (x) x.n++; else if (u) l.push({ u: u, n: 1 }); }); return l.sort(function (a, b) { return b.n - a.n; }); }

  /* turun iki konusu: en çok takılınan altı ünite sırayla döner */
  function konular(K, yollar) { var z = zayif(K, yollar).slice(0, 6), n = akis(K).n || 0; return z.length < 3 ? z : [z[n % z.length], z[(n + 1) % z.length]]; }

  function alan(yollar, u) { return yollar.find(function (y) { return y.u.indexOf(u) >= 0; }); }
  /* yakın: 0 aynı ünite, 1 aynı alan, 2 keşif. Son oynanan beş oyun ve en son açılan yinelenmez; keşif yalnız aynı girişten (Mühendislik ya da PR) hiç açılmamış oyundur. p > 2: uygun değil. Eşitlikte hiç açılmamış, sonra en eski */
  function oyunSec(K, yollar, u, y, telefon) {
    var acilan = dizi(dizi(akis(K).o)[1]), kapi = K.kapi || {}, son = acilan.filter(function (a) { var o = L.find(function (o) { return o[0] === a; }); return o && (!o[3] || dizi(kapi[o[3]])[1]); }).slice(-5);
    return L.filter(function (o) { return !telefon || o[0].indexOf("sim/"); }).map(function (o) {
      var l = o[2].split(" "), n = acilan.indexOf(o[0]), yakin = u && l.indexOf(u.id) >= 0 ? 0 : y && y.u.some(function (a) { return l.indexOf(a.id) >= 0; }) ? 1 : 2; if (n < 0 && dizi(kapi[o[3]])[1]) n = 0; /* listeden açılmadan bitirilmiş */
      var giris = n < 0 && (!y || yollar.some(function (z) { return z.g === y.g && z.u.some(function (a) { return l.indexOf(a.id) >= 0; }); }));
      return { o: o, yakin: yakin, p: o[0] === acilan[acilan.length - 1] ? 9 : yakin < 2 ? son.indexOf(o[0]) >= 0 ? 6 : yakin : giris ? 2 : 7, n: n };
    }).sort(function (a, b) { return a.p - b.p || a.n - b.n; })[0];
  }
  /* v: { K, yollar, bugun, ders: KAYIT.sonraki(), neden: o dersin nedeni, telefon, idler: havuzdaki sorular (inmediyse boş) }. Dönen: { tur, ad, adres, neden } */
  function sec(v) {
    var K = v.K, a = akis(K), n = adim(K), d = v.ders && v.ders.d, h = hazir(K, v.bugun).filter(function (i) { return !v.idler || !v.idler.length || v.idler.indexOf(i) >= 0; }), t = dizi(a.t), fark = n - (dizi(a.o)[0] || 0), z, u, y, o, kalan;
    function ders() { return { tur: "ders", ad: d.ad, adres: d.adres, neden: v.neden }; }
    if (d && K.yer[d.id]) return ders();
    if (h.length && !(t[0] === n && t[1] === v.bugun)) return { tur: "tekrar", ad: "Kısa tekrar", adres: "#tekrar/sira", neden: h.length > 5 ? "Bekleyen " + h.length + " sorudan beşi." : h.every(function (i) { return K.ara[i]; }) ? "Zamanı gelen " + h.length + " soru." : "Daha önce takıldığın " + h.length + " soru." };
    function oyun(zorla) { /* uygun oyun yoksa boş döner; zorla: başka hiçbir şey kalmadı */
      z = !d && konular(K, v.yollar)[0]; u = z ? z.u : K.son && unite(v.yollar, K.son + "q1"); y = alan(v.yollar, u) || v.yollar.find(function (y) { return y.id === K.yol; }); o = oyunSec(K, v.yollar, u, y, v.telefon); if (o.p > 2 && !zorla) return null;
      return { tur: "oyun", ad: o.o[1], adres: o.o[0], neden: !z && !K.son ? "Araya kısa bir oyun." : o.yakin === 2 ? "Farklı bir şey dene." : (o.yakin ? "Aynı alandan: " + y.ad : (z ? "Takıldığın konu: " : "Son çalıştığın konu: ") + u.ad).replace(/([^?!.…])$/, "$1.") + " Bir de oynayarak dene." }; }
    if (fark > 0 && fark % 3 === 0 && (o = oyun())) return o; /* öneriyi geçen de, uygun oyun bulunmayan da üç adım sonra yenisini görür */
    if (d) return ders();
    if (!(dizi(K.gunun)[0] === v.bugun && K.gunun[1] >= 0)) return { tur: "gun", ad: "Günün parçası", adres: "#gun", neden: "Bugünün tek sorusu." };
    kalan = v.idler && v.idler.length ? uygun(K, v.idler).length : 5;
    if (!kalan) return K.tekrar.length && !(t[0] === n && t[1] === v.bugun) ? { tur: "tekrar", ad: "Kısa tekrar", adres: "#tekrar/basla", neden: "Bekleyen " + K.tekrar.length + " soru." } : oyun(true);
    z = konular(K, v.yollar);
    return { tur: "karma", ad: "Karışık tur", adres: "#karma/" + ((a.n || 0) + 1), neden: kalan < 5 ? "Havuzda " + kalan + " soru kaldı." : z.length > 1 ? "Takıldığın konular önde: " + z.map(function (x) { return x.u.ad; }).join(", ") + "." : z.length ? "Takıldığın konu önde: " + alan(v.yollar, z[0].u).kisa + ", " + z[0].u.ad + "." : "Bütün alanlardan beş soru." };
  }
  /* tura girebilenler: Tekrar'ı bekleyenler ve son 20 soru dışındakiler */
  function uygun(K, idler) { var yok = new Set(K.tekrar.concat(Object.keys(K.ara), dizi(akis(K).s).slice(-20))); return idler.filter(function (i) { return !yok.has(i); }); }
  /* turun soruları, en çok beş: ilk üçü takılınan konulardan, gerisi her yerden; bir üniteden (ünitesi yoksa eski dersten) en çok iki, başka soru kalmadıysa daha çok. Uzun süredir sorulmayan öndedir. rast: 0-1 arası sayı veren işlev */
  function karma(K, yollar, idler, rast) {
    var s = dizi(akis(K).s), z = konular(K, yollar), say = {}, sec = [];
    var l = uygun(K, idler).map(function (i) { var u = unite(yollar, i); return { i: i, u: u, k: u ? u.id : i.slice(0, 6), p: s.lastIndexOf(i) + rast() }; }).sort(function (a, b) { return a.p - b.p; });
    function al(n, cok, f) { l.forEach(function (x) { if (sec.length < n && sec.indexOf(x) < 0 && f(x) && (say[x.k] || 0) < cok) { sec.push(x); say[x.k] = (say[x.k] || 0) + 1; } }); }
    function hep() { return true; }
    al(3, 2, function (x) { return z.some(function (a) { return a.u === x.u; }); }); al(5, 2, hep); al(5, 5, hep); return sec.map(function (x) { return x.i; });
  }
  /* kayda işle */
  function soruldu(K, idler) { var a = K.akis = akis(K); a.s = dizi(a.s).concat(idler).slice(-200); }
  function turBitti(K) { var a = K.akis = akis(K); a.n = (a.n || 0) + 1; }
  function tekrarBitti(K, bugun) { var a = K.akis = akis(K); a.t = [adim(K), bugun]; }
  function oynandi(K, adres) { var a = K.akis = akis(K); a.o = [adim(K), dizi(dizi(a.o)[1]).filter(function (x) { return x !== adres; }).concat(adres)]; }
  function bitenler(K) { dizi(K.biten).forEach(function (i) { var o = L.find(function (o) { return o[3] === i; }); if (o) oynandi(K, o[0]); }); delete K.biten; }

  var S = { L: L, ESKI: ESKI, unite: unite, sec: sec, hazir: hazir, karma: karma, soruldu: soruldu, turBitti: turBitti, tekrarBitti: tekrarBitti, oynandi: oynandi, bitenler: bitenler };
  if (typeof module === "object") { module.exports = S; return; }
  window.SIRADA = S;
  S.simdi = function () { if (KAYIT.K.biten) { bitenler(KAYIT.K); KAYIT.yaz(); } var x = KAYIT.sonraki(); return sec({ K: KAYIT.K, yollar: OYUN.yollar, bugun: KAYIT.bugun(), ders: x, neden: x && (KAYIT.yer(x.d.id) || KAYIT.neden(x)), telefon: document.documentElement.classList.contains("telefon"), idler: Object.keys(OYUN.havuz || {}) }); };
  S.git = function (adres) { if (L.some(function (o) { return o[0] === adres; })) { oynandi(KAYIT.K, adres); KAYIT.yaz(); } };
  /* oyunu listeden kendi seçen de açmış sayılır */
  addEventListener("click", function (o) { var a = o.target.closest && o.target.closest("a[href]"); if (a) S.git(a.getAttribute("href")); }, true);
})();
