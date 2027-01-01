/* Takım haritası: üyelerin EP1 yedek kodlarından hangi üniteyi kaç kişinin bildiği. Kodlar "ep-takim" kaydında durur, [{ad, kod}]; sunucu yok. Üyeler sıralanmaz, puanlanmaz.
   Bilen: üniteyi öğrenen (kayit.js, haller) ya da anlatan kişi. Anlattı işaretini kaptan ya da mentor koyar; üyenin kaydında durur, [{ad, kod, anlatti: [ünite]}], kodla gelmez. */
(function () {
  "use strict";
  /* yayın geçişi: saklanan eski kayit.js bu yeni betikle açıldıysa sayfa bir kez yenilenir */
  if (typeof document !== "undefined" && !KAYIT.kapsam) try { if (!sessionStorage.getItem("ep-gecis-takim")) { sessionStorage.setItem("ep-gecis-takim", "1"); location.reload(); return; } } catch (o) { /* kapalı */ }
  var AD = "ep-takim", ENUZUN = 40, ENKOD = 60000; /* her sorunun iki listede de durduğu uç kod 47 bin karakter; bir WhatsApp mesajı 65 bin alır */
  var PARCALA = typeof Intl !== "undefined" && Intl.Segmenter;
  /* Kodu kayit.js'in kendi yukle()'si çözer: ilerleme bir an boşaltılır, kod yüklenir, sonuç okunur, ilerleme geri konur. Kuru yükleme depoya dokunmaz; buradaki kayda da açık sekmelere de bir şey geçmez. Bozuk kodda null. */
  function coz(kod, KY, dersMi, soruMu) {
    if (kod.length > ENKOD) return null; var K = KY.K, eski = Object.assign({}, K); function bosalt(y) { for (var i in K) delete K[i]; Object.assign(K, y); }
    try { bosalt({ eski: 1, ders: {}, tekrar: [], gunler: [], xp: 0, ara: {}, gec: {}, sim: {}, yer: {}, kanit: {} }); return KY.yukle(kod, dersMi, soruMu, function () { return false; }, true) < 0 ? null : { ders: K.ders, gec: K.gec, tekrar: K.tekrar, ara: K.ara, kanit: K.kanit }; } finally { bosalt(eski); }
  }
  /* mesajın içinden on parçalı kod alınır; önündeki ve ardındaki yazı atılır, satır kırılmaları silinir */
  function kodu(metin) { metin = String(metin); var m = /EP1\s*(?:\/[^\/]*){8}\/[a-z]*/.exec(metin); return (m ? m[0] : metin).replace(/\s+/g, ""); }
  /* yön ve denetim harfleri atılır; aile gibi birleşik emojiler (U+200D) bölünmez */
  function adi(metin) { var s = String(metin).replace(/\s+/g, " ").replace(/[\p{Cc}\p{Cs}\u200b\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/gu, "").trim(); if (!/[^\s\u200c\u200d\ufe0f]/.test(s)) return ""; return (PARCALA ? Array.from(new Intl.Segmenter("tr").segment(s), function (x) { return x.segment; }) : Array.from(s)).slice(0, ENUZUN).join("").trim(); }
  function ayni(a, b) { return a.toLocaleLowerCase("tr") === b.toLocaleLowerCase("tr"); }
  function durum(uye, u) { return uye.anlatti[u.id] ? "anlatti" : uye.hal[u.id] || "yok"; }
  /* harita satırı: {y, u, i, bilen ve her hâl için adlar}; adlar alfabetik */
  function harita(yollar, uyeler) {
    var l = [], s = uyeler.slice().sort(function (a, b) { return a.ad.localeCompare(b.ad, "tr", { numeric: true }); });
    yollar.forEach(function (y) { y.u.forEach(function (u, i) { var h = { y: y, u: u, i: i, bilen: [], anlatti: [], ogrendi: [], bitti: [], test: [], yarim: [], yok: [] }; s.forEach(function (x) { var d = durum(x, u); h[d].push(x.ad); if (d === "anlatti" || d === "ogrendi") h.bilen.push(x.ad); }); l.push(h); }); }); return l;
  }
  /* her alanda herkesin bilmediği ilk ünite adaydır; anlatabilecek biri olan öne, sonra bitireni olan, sonra az bilinen. Üç alan çıkmazsa sıradaki üniteler tamamlar */
  function oneri(l, n) {
    var gorulen = {}, ilk = [], kalan = []; l.forEach(function (x) { if (x.bilen.length >= n) return; (gorulen[x.y.id] ? kalan : ilk).push(x); gorulen[x.y.id] = 1; });
    function sira(a, b) { return !a.bilen.length - !b.bilen.length || !a.bilen.length && !a.bitti.length - !b.bitti.length || a.bilen.length - b.bilen.length || a.i - b.i; } return ilk.sort(sira).concat(kalan.sort(sira)).slice(0, 3);
  }
  /* geri alma: silinenler bugünkü listeye döner, bu arada eklenenler durur. yeni verilirse o güncelleme eskisiyle değişir */
  function geriAl(simdi, eski, yeni) { var l = simdi.slice(); eski.forEach(function (x) { var i = l.findIndex(function (y) { return ayni(y.ad, x.ad); }); if (i < 0) l.push(x); else if (yeni && l[i].kod === yeni.kod) l[i] = x; }); return l; }
  /* ünitede en az kişinin bitirdiği ders */
  function dersi(u, uyeler) { function say(d) { return uyeler.filter(function (x) { return x.gec[u.id] || x.ders[d.id] || x.anlatti[u.id]; }).length; } return u.d.reduce(function (a, d) { return say(d) < say(a) ? d : a; }); }
  function adlar(l, en) { return l.length > en + 1 ? l.slice(0, en).join(", ") + " ve " + (l.length - en) + " kişi daha" : l.length > 1 ? l.slice(0, -1).join(", ") + " ve " + l[l.length - 1] : l[0]; }
  /* önerinin altındaki söz: yalnız öğrenen ya da anlatan "anlatabilir" */
  function soz(x) { return x.bilen.length ? adlar(x.bilen, 2) + " anlatabilir" : x.bitti.length ? adlar(x.bitti, 2) + " bitirdi, " + (x.bitti.length > 1 ? "anlatmalarını" : "anlatmasını") + " iste" : x.test.length ? adlar(x.test, 2) + " testle geçti, birlikte başlayın" : "Bilen yok, birlikte başlayın"; }
  /* uydurma örnek takım: [ad, alan, sırayla ünitelerin hâli, ...] a anlattı, o öğrendi, b bitirdi, t testle geçti, y yarısında; kayda yazılmaz */
  function ornekTakim(yollar) { return [["Ada", "mechanics", "aaoobby", "cad", "oob"], ["Bora", "electronics", "aootb", "robotics", "oby", "mechanics", "o"], ["Cem", "media", "ob", "public-relations", "aoyt", "outreach", "o"], ["Defne", "mechanics", "tob", "strategy", "ob", "award-writing", "o"]].map(function (x) { var u = { ad: x[0], kod: "", ders: {}, gec: {}, hal: {}, anlatti: {} }, H = { o: "ogrendi", b: "bitti", t: "test", y: "yarim" }; for (var i = 1; i < x.length; i += 2) yollar.forEach(function (y) { if (y.id === x[i]) y.u.slice(0, x[i + 1].length).forEach(function (b, j) { var h = x[i + 1][j]; if (h === "a") u.anlatti[b.id] = 1; else u.hal[b.id] = H[h]; b.d.slice(0, h === "y" ? 1 : 99).forEach(function (d) { u.ders[d.id] = 1; }); }); }); return u; }); }
  if (typeof module !== "undefined") { module.exports = { ornekTakim: ornekTakim, coz: coz, kodu: kodu, adi: adi, ayni: ayni, durum: durum, harita: harita, oneri: oneri, geriAl: geriAl, dersi: dersi, adlar: adlar, soz: soz }; return; }

  var kok = document.getElementById("takim"), DERS = {}, uyeler, okunmayan = [], kapali = false, ornek = null, acik = "", bekleyen = "", onceki = {}; /* ornek: örnek takım açıkken gerçek liste burada bekler; okunmayan: çözülemeyen kayıtlar, silinmeden geri yazılır; kapali: son yazma olmadı, doğru liste bellekte */
  OYUN.yollar.forEach(function (y) { y.u.forEach(function (u) { u.d.forEach(function (d) { DERS[d.id] = 1; }); }); });
  function n(t, c, y) { var e = document.createElement(t); if (c) e.className = c; if (y != null) e.textContent = y; return e; }
  function dugme(y, f, c) { var b = n("button", c, y); b.type = "button"; b.onclick = f; return b; }
  function cozul(kod) { return coz(kod, KAYIT, function (i) { return DERS.hasOwnProperty(i); }, function (i) { return OYUN.havuz.hasOwnProperty(i); }); }
  function uyesi(ad, kod, c, anlatti) { return { ad: ad, kod: kod, ders: c.ders, gec: c.gec, hal: KAYIT.haller(OYUN.yollar, c), kapsam: KAYIT.kapsam(OYUN.yollar, c), anlatti: anlatti || {} }; }
  function oku() { if (kapali || ornek) return; var l; try { l = JSON.parse(localStorage.getItem(AD)); } catch (e) { l = null; } uyeler = []; okunmayan = []; (Array.isArray(l) ? l : []).forEach(function (x) { var c = x && typeof x.ad === "string" && typeof x.kod === "string" && adi(x.ad) && cozul(x.kod); if (c) { var a = {}; (Array.isArray(x.anlatti) ? x.anlatti : []).forEach(function (i) { if (typeof i === "string") a[i] = 1; }); uyeler.push(uyesi(adi(x.ad), x.kod, c, a)); } else if (x) okunmayan.push(x); }); }
  function yaz() { var l = uyeler.map(function (x) { var a = Object.keys(x.anlatti); return a.length ? { ad: x.ad, kod: x.kod, anlatti: a } : { ad: x.ad, kod: x.kod }; }).concat(okunmayan); try { if (l.length) localStorage.setItem(AD, JSON.stringify(l)); else localStorage.removeItem(AD); kapali = false; return ""; } catch (e) { kapali = true; return " Bu tarayıcı saklamıyor, sayfayı kapatınca silinir."; } }

  /* iskelet bir kez kurulur; form yazılanı kaybetmesin diye yeniden çizilmez */
  var yan = n("section", "yan"), hafta = n("section", "hafta"), kisiler = n("section", "kisiler"), ekle = n("details", "ekle"), pano = n("section", "pano"), son = n("p", "son"), f = n("form"), ad = n("input"), kod = n("input");
  son.setAttribute("role", "status"); ad.type = kod.type = "text"; ad.maxLength = 200; ad.placeholder = "Ad ya da takma ad"; kod.placeholder = "Kodu yapıştır (EP1/…)"; ad.setAttribute("aria-label", "Ad ya da takma ad"); kod.setAttribute("aria-label", "Yedek kodu"); ad.autocomplete = kod.autocomplete = "off"; kod.autocapitalize = "off"; ad.spellcheck = kod.spellcheck = false;
  f.append(ad, kod, n("button", "dugme", "Ekle")); ekle.append(n("summary", "", "Üye ekle"), n("p", "", "Üye, Profil’de “Kodumu kopyala”ya basıp kodu sana yollar."), f);
  /* aynı düğme açar ve kapatır, odak yerinde kalır; örnek açıkken ekleme ve silme gizlidir, kayda dokunulmaz */
  var orn = n("section", "orn"), uydurma = n("p"), ac = dugme("", function () { if (Date.now() - ac.son < 400) return; ac.son = Date.now(); if (ornek) { uyeler = ornek; ornek = null; oku(); } else { ornek = uyeler; uyeler = ornekTakim(OYUN.yollar); } acik = ""; soyle(""); ciz(); }, "dugme ikinci"); uydurma.setAttribute("role", "status"); orn.append(uydurma, ac);
  yan.append(n("h1", "", "Takım haritası"), n("p", "kime", "Kaptan ve mentorlar için: üyelerin neyi biliyor, bu hafta ne çalışsınlar?"), orn, hafta, kisiler, ekle, son, n("p", "gizli", "Adlar ve kodlar yalnız bu cihazda durur, hiçbir yere gönderilmez.")); pano.setAttribute("aria-label", "Harita");
  var govde = n("div", "govde"); govde.append(yan, pano); kok.append(KAYIT.ust("takim.html", "index.html"), govde);
  function soyle(y, geri) { son.textContent = y; if (geri) son.append(" ", dugme("Geri al", geri, "metin")); }

  f.onsubmit = function (o) {
    o.preventDefault(); var a = adi(ad.value), k = kodu(kod.value); if (!a) { soyle("Önce bir ad yaz."); return ad.focus(); } if (!k) { soyle("Kodu da yapıştır."); return kod.focus(); }
    var c = cozul(k); if (!c) { soyle("Bu kod eksik ya da bozuk. Üyeden yeniden kopyalamasını iste."); return kod.select(); }
    oku(); var i = uyeler.findIndex(function (x) { return ayni(x.ad, a); }), es = uyeler.find(function (x, j) { return x.kod === k && j !== i; });
    if (es && bekleyen !== a + k) { bekleyen = a + k; return soyle("Bu kod " + es.ad + " adıyla da var. Yine de eklemek için bir daha bas."); }
    bekleyen = ""; var eski = uyeler[i], u = uyesi(a, k, c, eski && eski.anlatti); if (i < 0) uyeler.push(u); else uyeler[i] = u; okunmayan = okunmayan.filter(function (x) { return typeof x.ad !== "string" || !ayni(adi(x.ad), a); });
    var not = yaz(); ciz(); ad.value = kod.value = ""; ad.focus(); soyle((i < 0 ? a + " eklendi." : eski.ad + " zaten vardı, kodu yenilendi. Başka biriyse geri al, adı değiştir.") + (Object.keys(c.ders).length + Object.keys(c.gec).length ? "" : " Henüz biten dersi yok.") + not, eski && function () { oku(); uyeler = geriAl(uyeler, [eski], u); var not = yaz(); ciz(); ad.value = a; kod.value = k; soyle("Geri alındı. Adı değiştirip yeniden ekle." + not); ad.select(); });
  };
  function geriKoy(eski, ham) { return function () { oku(); uyeler = geriAl(uyeler, eski); if (ham) okunmayan = okunmayan.concat(ham); var not = yaz(); ciz(); soyle("Geri alındı." + not); ekle.firstChild.focus(); }; }
  function sil(x) { oku(); var eski = uyeler.filter(function (y) { return ayni(y.ad, x.ad); }); uyeler = uyeler.filter(function (y) { return !ayni(y.ad, x.ad); }); var not = yaz(); ciz(); soyle(x.ad + " silindi." + not, geriKoy(eski)); son.lastChild.focus(); }

  function cizHafta() {
    hafta.textContent = ""; if (!uyeler.length) return; var l = oneri(harita(OYUN.yollar, uyeler), uyeler.length), ul = n("ul"); hafta.append(n("h2", "", "Bu hafta çalışın"));
    l.forEach(function (x) { var li = n("li"), a = n("a"), d = dersi(x.u, uyeler); a.href = d.adres; a.style.setProperty("--r", RENK[x.y.id][0]); a.append(n("b", "", x.u.ad), n("span", "", soz(x))); li.append(a); ul.append(li); });
    hafta.append(l.length ? ul : n("p", "", "Herkes her konuyu öğrendi. Sıra yeni gelenlere anlatmakta."));
  }
  function cizKisiler() {
    kisiler.textContent = ""; if (ornek) { var o = n("ul"); uyeler.forEach(function (x) { o.append(n("li", "sade", x.ad)); }); return kisiler.append(n("h2", "", uyeler.length + " üye"), o); } if (!uyeler.length && !okunmayan.length) return; var ul = n("ul"), bas = n("div", "satirbas"), hep = dugme("Hepsini sil", function () { if (hep.dataset.emin) { oku(); var eski = uyeler, ham = okunmayan; uyeler = []; okunmayan = []; var not = yaz(); ciz(); soyle("Hepsi silindi." + not, geriKoy(eski, ham)); son.lastChild.focus(); } else { hep.dataset.emin = 1; hep.textContent = "Emin misin? Sil"; } }, "metin");
    hep.onblur = function () { delete hep.dataset.emin; hep.textContent = "Hepsini sil"; }; bas.append(n("h2", "", uyeler.length + " üye"), hep);
    uyeler.slice().sort(function (a, b) { return a.ad.localeCompare(b.ad, "tr", { numeric: true }); }).forEach(function (x) { var li = n("li"), b = dugme("×", function () { sil(x); }); b.setAttribute("aria-label", x.ad + " adlı üyeyi sil"); li.append(n("span", "", x.ad), b); ul.append(li); }); kisiler.append(bas, ul); if (okunmayan.length) kisiler.append(n("p", "gizli", okunmayan.length + " kayıt okunamadı. Silinmedi, haritada sayılmıyor."));
  }
  /* üyenin adına basmak anlattı işaretini koyar ya da kaldırır; örnek takımda adlar düz yazıdır */
  function isaretle(ad, u) { oku(); var x = uyeler.find(function (y) { return ayni(y.ad, ad); }); if (!x) return ciz(); if (x.anlatti[u.id]) delete x.anlatti[u.id]; else x.anlatti[u.id] = 1; var not = yaz(); ciz(); soyle(u.ad + ": " + x.ad + (x.anlatti[u.id] ? " anlattı." : " için anlattı işareti kalktı.") + not, function () { isaretle(ad, u); }); var b = [].find.call(pano.querySelectorAll("details[open] .kisi"), function (b) { return b.textContent === x.ad; }); if (b) b.focus({ preventScroll: true }); }
  function satir(ic, ad, l, u) { if (!l.length) return; var p = n("p"); p.append(n("b", "", ad + ":"), " "); if (ornek) p.append(l.join(", ")); else l.forEach(function (k) { var b = dugme(k, function () { isaretle(k, u); }, "kisi"); b.setAttribute("aria-pressed", ad === "Anlattı"); b.setAttribute("aria-label", k + ", anlattı"); p.append(b); var x = (ad === "Öğrendi" || ad === "Bitirdi") && uyeler.find(function (y) { return y.ad === k; }); if (x && x.kapsam) p.append(n("small", "", x.kapsam[u.id])); }); ic.append(p); }
  function cizPano() {
    var l = harita(OYUN.yollar, uyeler), say = uyeler.length; pano.textContent = "";
    [["technical", "Mühendislik"], ["pr", "PR ve takım"]].forEach(function (g) {
      var b = n("div", "grup " + g[0]); b.append(n("h2", "sr", g[1]));
      OYUN.yollar.forEach(function (y) { if (y.g !== g[0]) return; var s = n("section", "dolap " + y.id); s.style.setProperty("--r", RENK[y.id][0]); s.append(n("h3", "", y.kisa));
        l.forEach(function (x) { if (x.y !== y) return; var c = n("details"), t = n("summary"), ic = n("div"), m = x.bilen.length, d = dersi(x.u, uyeler), a = n("a", "", d.ad), no = n("b", "", say ? m : ""); c.dataset.k = say ? m / say : 0; c.style.setProperty("--k", x.u.id in onceki ? onceki[x.u.id] : c.dataset.k); onceki[x.u.id] = c.dataset.k;
          t.append(n("span", "", x.u.ad), no); if (say) t.append(n("span", "sr", " kişi biliyor")); a.href = d.adres; [["Anlattı", "anlatti"], ["Öğrendi", "ogrendi"], ["Bitirdi", "bitti"], ["Testle geçti", "test"], ["Yarısında", "yarim"], ["Başlamadı", "yok"]].forEach(function (h) { satir(ic, h[0], x[h[1]], x.u); }); if (say && !m) ic.prepend(n("p", "", soz(x) + ".")); if (say && !ornek) ic.append(n("p", "", "Anlatan üyenin adına dokun.")); ic.append(n("p", "derse", "Ders:"), a); c.append(t, ic);
          c.open = acik === x.u.id; c.ontoggle = function () { if (c.open) { acik = x.u.id; pano.querySelectorAll("details[open]").forEach(function (o) { if (o !== c) o.open = false; }); } else if (acik === x.u.id) acik = ""; }; s.append(c); }); b.append(s); }); pano.append(b); });
    /* çekmece eski doluluğundan yenisine akar: önce eskisi çizilir, sonra yenisi verilir */
    void pano.offsetWidth; pano.classList.toggle("az", !!KAYIT.K.az); pano.querySelectorAll("details").forEach(function (c) { getComputedStyle(c.firstChild).backgroundSize; c.style.setProperty("--k", c.dataset.k); });
    if (say) pano.append(n("p", "aciklama", "Sayı: üniteyi öğrenen ya da anlatan kişi. Öğrendi: dersler bitti, iki ayrı dersten doğru cevap var, biri ders dışında, bekleyen yanlış yok. Tek dersli ünitede iki soru yeter; her dersten en çok iki doğru sayılır. Üniteye dokun, kim nerede gör."));
  }
  function ciz() { orn.hidden = !ornek && !!uyeler.length; ekle.hidden = !!ornek; uydurma.textContent = ornek ? "Bu takım uydurma, kaydedilmez." : ""; ac.textContent = ornek ? "Örneği kapat" : "Örnek takımla gör"; cizHafta(); cizKisiler(); cizPano(); kok.classList.toggle("bos", !uyeler.length); }
  addEventListener("storage", function (o) { if (o.key === AD || o.key === null) { oku(); ciz(); } }); /* başka sekmede eklenen üye */
  oku(); ciz(); ekle.open = !uyeler.length;
})();
