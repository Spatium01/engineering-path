/* İlerleme kaydı: yalnız bu tarayıcıda durur. Önceki sürümün kaydı (ep-oyun) bir kez içeri alınır, kendisi silinmez. Eksik ya da bozuk kayıt oyunu durdurmaz. */
window.KAYIT = (function () {
  "use strict";
  var AD = "ep-muze", K;
  try { K = JSON.parse(localStorage.getItem(AD)); } catch (e) { K = null; }
  function nesne(o) { return o && typeof o === "object" && !Array.isArray(o); }
  if (!nesne(K)) K = {}; if (!nesne(K.ders)) K.ders = {}; K.tekrar = Array.isArray(K.tekrar) ? K.tekrar.filter(function (x, i, l) { return typeof x === "string" && l.indexOf(x) === i; }) : []; if (!Array.isArray(K.gunler)) K.gunler = [];
  if (!(typeof K.xp === "number" && isFinite(K.xp) && K.xp > 0)) K.xp = 0;
  if (!K.eski) { var E = null; try { E = JSON.parse(localStorage.getItem("ep-oyun")); } catch (e) { E = null; }
    if (nesne(E)) { if (nesne(E.ders)) for (var d in E.ders) if (E.ders[d]) K.ders[d] = 1;
      ["tekrar", "gunler"].forEach(function (a) { if (Array.isArray(E[a])) E[a].forEach(function (x) { if (typeof x === "string" && K[a].indexOf(x) < 0) K[a].push(x); }); });
      if (typeof E.xp === "number" && isFinite(E.xp) && E.xp > 0) K.xp += E.xp; if (typeof E.yol === "string" && !K.yol) K.yol = E.yol; if (E.az) K.az = true; K.eski = 1; try { localStorage.setItem(AD, JSON.stringify(K)); } catch (e) { /* kayıt kapalı */ } } }
  var gordum = null; try { gordum = localStorage.getItem(AD); } catch (e) { /* kayıt kapalı */ } /* bu sekmenin depoda son gördüğü kayıt; al() neyin değiştiğini bundan anlar */
  /* aralıklı tekrar: K.ara[soru] = [basamak, gün]. Tekrar'da doğru bilinen soru 1, 7 ve 30 gün sonra yeniden sorulur */
  ["ara", "gec", "sim", "yer", "kanit"].forEach(function (a) { if (!nesne(K[a])) K[a] = {}; });
  /* yarıda kalan ders: K.yer[ders] = [adım, toplam, cevaplar]; cevaplar soru sırasıyla 1 doğru, 0 yanlış, x boş; varsa dördüncüsü çözülen modellerin değerleri. İlk adım yalnız verilmiş cevap varsa yer sayılır (baştan başlatılmış ders). K.kal: en son bırakılan ders, Devam et onu açar */
  function yerIyi(a) { return Array.isArray(a) && a[0] % 1 === 0 && a[1] % 1 === 0 && (a[0] > 1 || a[0] === 1 && /[01]/.test(a[2])) && a[0] < a[1] && a[1] < 100 && /^[01x]*$/.test(a[2]) && (a[3] == null || nesne(a[3])); } for (var yr in K.yer) if (!yerIyi(K.yer[yr])) delete K.yer[yr];
  function birak(id, adim, toplam, cevaplar, kesin, coz, sil) { al(); if (K.ders[id]) return; var e = K.yer[id], a = [e && !kesin ? Math.max(adim, Math.min(e[0], toplam - 1)) : adim, toplam, e && e[2].length === cevaplar.length ? cevaplar.replace(/x/g, function (_, n) { return e[2][n]; }) : cevaplar]; /* boş, başka sekmede verilen cevabı ezmez; geri dönüp bakmak ileri adımı silmez; kesin: ders bu adıma geri gönderdi */ if (coz && Object.keys(coz).length) a[3] = e && e[3] && !sil && e[3].s === coz.s ? cozKat(e[3], coz) : coz; /* çözülen modellerin değerleri; geride kalan sekme öbüründe çözüleni silmez, sil: baştan başlatıldı */ delete K.yer[id]; if (yerIyi(a)) { K.yer[id] = a; K.kal = id; } else if (K.kal === id) delete K.kal; yaz(); }
  /* çözülen modeller {adım: hamleler}: üsttekinin boşu ya da yeniden verilemeyeni (0) alttaki çözümü silmez */
  function cozKat(alt, ust) { var c = Object.assign({}, alt); for (var i in ust) if (ust[i] || c[i] == null) c[i] = ust[i]; return c; }
  /* iki cihazda da yarım ders: ileri adım kalır, cevaplar birleşir; ikisinde de cevaplanmış soruda buradaki geçerli */
  function yerBirlestir(b, y) { if (!b) return y; var i = y[0] > b[0] ? y : b; var o = i === y ? b : y, c = b[3] || i[3] ? cozKat((i[3] ? o[3] && i[3].s === o[3].s : i === y) ? o[3] : null, i[3]) : null; /* adım sırası başka sürümden model alınmaz */ return [i[0], i[1], b[2].length === y[2].length ? b[2].replace(/x/g, function (_, n) { return y[2][n]; }) : i[2]].concat(c ? [c] : []); }
  function yer(id) { var a = !K.ders[id] && K.yer[id]; if (a && a[1] === 9 && /^(pt00l05|m08l02)$/.test(id)) a = [a[0] + (a[0] >= 5), 10]; /* bu iki derse 5. adım sonradan eklendi; ders.js EKLI */ return a ? "Kaldığın yer: " + a[0] + " / " + a[1] : ""; }
  var ARA = [1, 7, 30]; function bugun() { var t = new Date(); return Math.round(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5); }
  /* Tekrar'daki soru K.ara'da da varsa günü gelmiştir, yoksa yanlış bekliyordur; günü gelmemiş soru Tekrar'da durmaz */
  function zamani(k) { for (var i in k.ara) { var a = k.ara[i], n = k.tekrar.indexOf(i); if (!Array.isArray(a) || !(a[0] >= 0 && a[0] < 3) || !isFinite(a[1])) delete k.ara[i]; else if (a[1] > bugun()) { if (n >= 0) k.tekrar.splice(n, 1); } else if (n < 0) k.tekrar.push(i); } } zamani(K);
  window.addEventListener("visibilitychange", function () { zamani(K); }); /* sayfa gece yarısını açık geçerse günü gelenler dönüşte eklenir */
  /* K.yeni = [gün, sorular]: bugün Tekrar'a düşenler; Sıradaki (sirada.js) bunları yarın önerir */
  function yeni(id) { if (!Array.isArray(K.yeni) || K.yeni[0] !== bugun() || !Array.isArray(K.yeni[1])) K.yeni = [bugun(), []]; if (K.yeni[1].indexOf(id) < 0) K.yeni[1].push(id); }
  /* emin: Tekrar'da "Eminim" deyip yanılınan soru sıranın başına geçer; sıra yedek kodunda da durur. derste: dersin kendi sorusu; verilmezse ders dışıdır */
  function cevap(id, ok, emin, derste) { al(); var i = K.tekrar.indexOf(id), n; if (ok) { K.xp += 2; kanitla(id, derste); if (i >= 0) { K.tekrar.splice(i, 1); n = K.ara[id] ? K.ara[id][0] + 1 : 0; if (n < 3) K.ara[id] = [n, bugun() + ARA[n]]; else delete K.ara[id]; } } else { delete K.ara[id]; yeni(id); if (emin) { if (i >= 0) K.tekrar.splice(i, 1); K.tekrar.unshift(id); } else if (i < 0) K.tekrar.push(id); } yaz(); }
  /* K.kanit[soru] = doğru bilinen soru: 1 derste, 2 ders dışında. Ders başına en çok iki soru durur, ders dışındakiler önde */
  function dersi(id) { return id.replace(/[a-z]\d+$/, ""); }
  function kanitla(id, derste) { var s = derste ? 1 : 2; if (K.kanit[id] >= s) return; K.kanit[id] = s; Object.keys(K.kanit).filter(function (i) { return dersi(i) === dersi(id); }).sort(function (a, b) { return K.kanit[b] - K.kanit[a]; }).slice(2).forEach(function (i) { delete K.kanit[i]; }); }
  /* ünitelerin hâli, {ünite: hâl}. ogrendi: dersleri bitti, en az iki soru doğru (ünitede birden çok ders varsa iki ayrı dersten), biri ders dışında, bekleyen yanlış yok; bitti: yalnız dersleri bitti; test: seviye testiyle geçildi; yarim. Aralığı dolduğu için Tekrar'da duran soru yanlış sayılmaz. Sorunun ünitesini sirada.js bulur */
  function haller(yollar, k) {
    var s = kanitlar(yollar, k), h = {};
    yollar.forEach(function (y) { y.u.forEach(function (u) { var a = s[u.id], tek = gerekli(u).length < 2; h[u.id] = gerekli(u).every(function (d) { return k.ders[d.id]; }) ? a.n > 1 && (tek || a.ders.length > 1) && a.dis && !a.yanlis ? "ogrendi" : "bitti" : k.gec[u.id] ? "test" : u.d.some(function (d) { return k.ders[d.id]; }) ? "yarim" : ""; }); }); return h;
  }
  function gerekli(u) { return u.d.filter(function (d) { return !d.ek; }); }
  /* ünitelerin kanıt sayımı: n doğru soru, dis ders dışında bilinen, ders hangi derslerden, eski listeden çıkmış dersin sorusu, yanlis bekleyen */
  function kanitlar(yollar, k) {
    var s = {}; yollar.forEach(function (y) { y.u.forEach(function (u) { s[u.id] = { n: 0, dis: 0, yanlis: 0, ders: [], eski: 0, ids: u.d.map(function (d) { return d.id; }) }; }); });
    function yeri(i) { var u = window.SIRADA.unite(yollar, i); return u ? s[u.id] : {}; } for (var i in k.kanit) { var a = yeri(i); if (!a.ders) continue; a.n++; if (k.kanit[i] === 2) a.dis++; var d = dersi(i); if (a.ids.indexOf(d) < 0) a.eski++; else if (a.ders.indexOf(d) < 0) a.ders.push(d); } k.tekrar.forEach(function (i) { if (!k.ara[i]) yeri(i).yanlis++; }); return s;
  }
  /* {ünite: yazı}: hâlin neye dayandığı; Profil ve Takım haritası aynı yazıyı gösterir */
  function kapsam(yollar, k) {
    var s = kanitlar(yollar, k), h = {};
    yollar.forEach(function (y) { y.u.forEach(function (u) { var a = s[u.id], g = gerekli(u); h[u.id] = [g.filter(function (d) { return k.ders[d.id]; }).length + " / " + g.length + " ders bitti"].concat(a.ders.length ? [a.ders.length + " dersten " + (a.n - a.eski) + " doğru"] : [], a.eski ? ["ünitenin " + (a.ders.length ? "öbür " : "") + "sorularından " + a.eski + " doğru"] : [], a.n ? [a.dis ? a.dis + " doğru ders dışında" : "ders dışında doğru yok"] : ["doğru cevap yok"], a.yanlis ? [a.yanlis + " yanlış bekliyor"] : []).join(" · "); }); }); return h;
  }
  /* yazılan sayı doğru mu: doğru/yanlış, sayı değilse null. 1.250 hem 1,25 hem 1250 olabilir; sıfırla başlayan (0.140) yalnız ondalıktır */
  function sayiMi(y, cevap, pay) { var a = [+y.replace(",", ".")]; if (/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(y)) a.push(+y.replace(/\./g, "").replace(",", ".")); a = a.filter(function (v) { return !isNaN(v); }); return !y || !a.length ? null : a.some(function (v) { return Math.abs(v - cevap) <= (pay || 0) + 1e-9; }); }
  /* simülasyonlar kendi kaydını tutar; burada yalnız biten görevler okunur: [kayıt adı, alan, toplam, görev kimlikleri (yoksa 0, 1, 2 ...)]. Yedekten gelen görev o kayda işlenir; Ayarla ve sür'ün son alanı sürüş tuttuğu için onunki bitti alanına */
  var SIM = { tezgah: ["ep-sim-tezgah", "bitti", 20], kesit: ["ep-kesit", "b", 8, /^(alan|sargi|hali|enkoder|can|kp|kapak|kosu)$/], ariza: ["ep-sim-ariza", "", 14, /^(kutup|pinyon|telsiz|can|enkoder|kol|hava|ters|valf|sinir|fis|pim|eski|pay)$/], saha: ["ep-sim-saha", "son", 8, /^(kalkis|slalom|tur|topla|tasi|bump|yorgun|durma)$/], cizgi: ["ep-sim-cizgi", "bitti", 24, /^((asansor|kol|volan|robot)[0-4]|ikili[0-3])$/], aktarma: ["ep-sim-aktarma", "bitti", 20], yapi: ["ep-sim-yapi", "bitti", 20], atis: ["ep-sim-atis", "bitti", 20], otonom: ["ep-sim-otonom", "bitti", 20], sezon: ["ep-sim-sezon", "bitti", 20], cekis: ["ep-sim-cekis", "bitti", 13, /^((dur|halat)[0-4]|kaygan[0-2])$/], son10: ["ep-sim-son10", "bitti", 6], pid: ["ep-sim-pid", "bitti", 6] };
  function simKayit(i) { var o = null; try { o = JSON.parse(localStorage.getItem(SIM[i][0])); } catch (e) { o = null; } return nesne(o) ? o : {}; }
  function simBiten(i) { var o = simKayit(i), a = SIM[i][1], l = []; (a === "son" ? [o.son, o.bitti] : [a ? o[a] : o]).forEach(function (x) { if (nesne(x)) for (var k in x) if (x[k] && l.indexOf(k) < 0 && (!SIM[i][3] || SIM[i][3].test(k))) l.push(k); }); return l; } /* yalnız gerçek görev; kesit gezilen durağı da yazar */
  function simEkle(i, l) {
    var o = simKayit(i), a = SIM[i][1], var_ = simBiten(i), x; l = l.filter(function (g) { return var_.indexOf(g) < 0 && (SIM[i][3] ? SIM[i][3].test(g) : String(+g) === g && g % 1 === 0 && g >= 0 && +g < SIM[i][2]); }); if (!l.length) return;
    if (a === "son") { a = "bitti"; o.c = o.c || {}; o.son = o.son || {}; } x = a ? nesne(o[a]) ? o[a] : o[a] = {} : o; l.forEach(function (g) { x[g] = a ? 1 : { kez: 1 }; }); try { localStorage.setItem(SIM[i][0], JSON.stringify(o)); } catch (e) { /* kayıt kapalı */ }
  }
  function simOku() { var art = 0; for (var i in SIM) { var n = Math.min(SIM[i][2], simBiten(i).length); if (n > (K.sim[i] || 0)) { art += n - (K.sim[i] || 0); K.sim[i] = n; } } if (art) { K.xp += 10 * art; gunSay(); yaz(); } }
  function gunSay() { var b = new Date().toDateString(); if (K.gunler.indexOf(b) < 0) K.gunler.push(b); }
  if (window.EP) EP.calm = !!K.az || matchMedia("(prefers-reduced-motion:reduce)").matches;
  window.addEventListener("pageshow", function (o) { if (o.persisted) location.reload(); }); /* geri tuşu eski kaydı yenisinin üstüne yazmasın */
  window.addEventListener("storage", function (o) { if (o.key === AD && o.newValue) al(); }); /* iki sekme açıksa öbürünün ilerlemesi buraya da gelsin */
  /* dersin çarpısı gelinen sayfaya döner: derse giden bağlantıya basılınca buranın adresi saklanır (deneme ve bitiş ekranı yeniden açılmaz) */
  window.addEventListener("click", function (o) { var a = o.target.closest && o.target.closest("a[href]"); if (a && /\/ders\.html#/.test(a.href) && !/\/ders\.html$/.test(location.pathname)) try { sessionStorage.setItem("ep-nerden", location.href.replace(/#(bitti|dene|tekrar\/).*/, "")); } catch (e) { /* kapalı */ } }, true);
  /* Depoda başka sekmenin yazdığı varsa buradakiyle birleşir. o: bu sekmenin son gördüğü, b: buradaki, d: depodaki. Yalnız değişen taraf geçer: burada doğru bilinip Tekrar'dan çıkan soru, öbür sekmenin eski listesinden geri gelmez. İkisi de değiştiyse kutular ve listeler içten birleşir, gerisinde buradaki kalır */
  function coz(s) { try { s = JSON.parse(s); } catch (e) { s = null; } return nesne(s) ? s : null; }
  function ayni(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function duzListe(l) { return Array.isArray(l) && l.every(function (x) { return typeof x === "string"; }); }
  function birles(o, b, d) {
    Object.keys(Object.assign({}, o, d)).forEach(function (k) {
      var e = o[k], x = d[k]; if (ayni(e, x)) return; if (ayni(e, b[k])) { if (x === undefined) delete b[k]; else b[k] = x; return; }
      if (nesne(b[k]) && nesne(x)) birles(nesne(e) ? e : {}, b[k], x); else if (duzListe(b[k]) && duzListe(x)) { e = duzListe(e) ? e : []; b[k] = b[k].filter(function (i) { return e.indexOf(i) < 0 || x.indexOf(i) >= 0; }).concat(x.filter(function (i) { return e.indexOf(i) < 0 && b[k].indexOf(i) < 0; })); }
    });
  }
  function al() {
    var s = null, d, o, xp; try { s = localStorage.getItem(AD); } catch (e) { return; } if (s === gordum || !(d = coz(s))) return; o = coz(gordum) || {}; gordum = s; if (nesne(o.ara) && Array.isArray(o.tekrar)) zamani(o); /* günü gelenler buraya açılışta eklendi; öbür sekmede bilinince buradan da çıksın */
    ["ders", "gec", "kanit"].forEach(function (a) { d[a] = Object.assign({}, o[a], d[a]); }); /* bunlar yalnız artar */
    xp = K.xp + Math.max(0, (d.xp || 0) - (o.xp || 0)); birles(o, K, d); K.xp = xp; for (var i in d.sim) K.sim[i] = Math.max(K.sim[i] || 0, d.sim[i]); zamani(K);
  }
  function yaz() {
    al(); try { var s = JSON.stringify(K); localStorage.setItem(AD, s); gordum = s; } catch (e) { if (document.querySelector(".kayityok")) return;
      var b = document.createElement("button"); b.type = "button"; b.className = "kayityok"; b.setAttribute("role", "alert"); b.textContent = "İlerlemen bu tarayıcıya kaydedilemiyor. Sayfayı kapatırsan silinir."; b.onclick = function () { b.hidden = true; }; document.body.append(b); }
  }
  simOku();
  /* Sıradaki ders tek yerden seçilir: yarıda bırakılan ders, ek ders (aşağıda), seçilen rol, sonra başlangıç turu (yalnız tur dersi görmüş olana), sonra çalışılan alan. Geçilen ünitelerin dersleri önerilmez. Dönen: {y, u, d, ne} */
  var GUVENLIK = "e00l06";
  function sonraki() {
    var O = window.OYUN, l = [], rol = (window.ROLLER || []).find(function (r) { return r.id === K.rol; }); O.yollar.forEach(function (y) { y.u.forEach(function (u) { u.d.forEach(function (d) { l.push({ y: y, u: u, d: d }); }); }); });
    function acik(a) { return !K.ders[a.d.id] && !K.gec[a.u.id]; }
    function ilk(idler, ne) { for (var i of idler) { var x = l.find(function (a) { return a.d.id === i; }); if (x && acik(x)) { x.ne = ne; return x; } } }
    var k = K.kal && yer(K.kal) && l.find(function (a) { return a.d.id === K.kal; }); if (k) { k.ne = rol ? rol.d.indexOf(K.kal) >= 0 && "rol" : O.rota.indexOf(K.kal) >= 0 && "tur"; return k; }
    /* atölye güvenliği, on derslik tur ya da rol sırası biter bitmez gelir; ünitesi geçilmiş olsa da. Öteki ekler ünitesi az önce bittiyse hemen, yoksa alanın sırasında */
    function bittiler(idler) { return idler.every(function (i) { return K.ders[i]; }); } var ek = l.find(function (a) { return a.d.id === GUVENLIK && !K.ders[GUVENLIK] && (bittiler(O.rota) || rol && bittiler(rol.d)); }) || l.find(function (a) { return a.d.ek && acik(a) && a.u.d.some(function (d) { return d.id === K.son; }) && a.u.d.every(function (d) { return d.ek || K.ders[d.id]; }); }); if (ek) return ek;
    var x = rol ? ilk(rol.d, "rol") : K.rol === "tur" ? ilk(O.rota, "tur") : null; if (x) return x;
    if (!l.some(function (a) { return K.gec[a.u.id] || K.ders[a.d.id] && a.d.id !== "m02l02" && O.rota.indexOf(a.d.id) < 0; })) { /* m02l02 eskiden turdaydı */ x = ilk(O.rota, "tur"); if (x) return x; }
    var y = O.yollar.find(function (y) { return y.id === K.yol; }) || O.yollar[0], m = l.filter(function (a) { return a.y.g === y.g; }), i = m.findIndex(function (a) { return a.d.id === K.son && a.y === y; }); if (i < 0) i = m.findIndex(function (a) { return a.y === y; }) - 1;
    return m.slice(i + 1).concat(m.slice(0, i + 1), l).find(acik);
  }
  /* sıradaki dersin nedeni: aynı alanda bir sonraki dersse köprü cümlesi, değilse dersin merak sorusu */
  function neden(x) { if (x.d.id === GUVENLIK) return "Atölyeye girmeden önce."; if (x.d.ek) return "İsteğe bağlı ek ders. " + x.d.merak; var l = [].concat.apply([], x.y.u.map(function (u) { return u.d; })), i = l.indexOf(x.d); return (i > 0 && K.son === l[i - 1].id && (window.KOPRU || {})[x.d.id]) || x.d.merak; }
  /* bos: derste boş geçilen sorular; Tekrar'a girer, zaten sırada ya da aralıkta olanın yeri bozulmaz */
  function bitir(a, bos) { K.ders[a.d.id] = 1; delete K.yer[a.d.id]; if (K.kal === a.d.id) delete K.kal; K.yol = a.y.id; K.son = a.d.id; (bos || []).forEach(function (i) { if (!K.ara[i] && K.tekrar.indexOf(i) < 0) { K.tekrar.push(i); yeni(i); } }); gunSay(); yaz(); }
  /* sorunu bildir: sunucu yok; öğrenci hazır metni kopyalayıp takımına yollar */
  function sorun(yer) { var b = dugum("button", "sorun", "Sorun bildir"), son = dugum("span", "sorunson"), k = dugum("span", "sorunkap"); b.type = "button"; son.setAttribute("role", "status"); k.append(b, son);
    b.onclick = function () { var m = "Engineering Path, sorun bildirimi\nYer: " + yer() + "\nEkran: " + innerWidth + "x" + innerHeight + (window.KOYU ? ", koyu" : ", açık") + "\nTarayıcı: " + navigator.userAgent + "\nNe oldu: "; kopyala(m, function (ok) { son.textContent = ok ? "Kopyalandı. Takım sohbetine yapıştır, ne olduğunu yaz." : "Kopyalanamadı. Ders adını takımına yaz: " + yer(); }); }; return k; }
  function kopyala(m, f) { function elle() { var t = dugum("textarea"), ok = false, o = document.activeElement; t.value = m; t.style.cssText = "position:fixed;top:0;opacity:0"; document.body.append(t); t.select(); try { ok = document.execCommand("copy"); } catch (x) { ok = false; } t.remove(); if (o) o.focus({ preventScroll: true }); f(ok); } if (navigator.clipboard) navigator.clipboard.writeText(m).then(function () { f(true); }, elle); else elle(); }
  /* bütün sayfaların üst menüsü; simdi: bulunulan sayfa, y: oyunun adresi (oyunun içinde boş) */
  function ust(simdi, y) {
    var n = K.tekrar.length, h = document.createElement("header"); h.className = "ust";
    h.innerHTML = '<a class="marka" href="' + (y || "#") + '">Engineering Path</a><a class="ara" href="ara.html" aria-label="Ara"' + (simdi === "ara.html" ? ' aria-current="page"' : "") + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M15.500 15.500L21 21"/></svg></a><button class="menu" type="button" aria-expanded="false">Menü</button><nav aria-label="Menü">' + [["koleksiyon.html", "Koleksiyon"], ["dersler.html", "Dersler"], ["simulasyon.html", "Simülasyon"], [y + "#tekrar", "Tekrar" + (n ? "<b>" + n + "</b>" : "")], [y + "#sozluk", "Sözlük"], [y + "#profil", "Profil"]].map(function (a) { return '<a href="' + a[0] + '"' + (a[0] === simdi ? ' aria-current="page"' : "") + ">" + a[1] + "</a>"; }).join("") + "</nav>";
    var m = h.querySelector(".menu"); m.onclick = function () { m.setAttribute("aria-expanded", h.classList.toggle("acildi")); }; /* telefonda menü tek düğmede */
    return h;
  }
  /* ders sonu: ünitenin çekmecesi; yeni biten dersin parçası yuvasına iner */
  function cekmece(u, yeni, hepsi) {
    var a = document.createElement("a"), l = u.d.filter(function (d) { return !d.ek || K.ders[d.id]; }), n = l.filter(function (d) { return K.ders[d.id]; }).length, b = document.createElement("b"), y = document.createElement("div"); a.className = "yuvam"; a.href = "koleksiyon.html";
    l.forEach(function (d) { var i = document.createElement("i"); i.className = (K.ders[d.id] ? "dolu" : "") + (d.id === yeni && !(window.EP && EP.calm) ? " yeni" : ""); y.append(i); }); y.setAttribute("aria-hidden", "true");
    var rota = window.OYUN.rota, t = rota.filter(function (i) { return K.ders[i]; }).length, x = !hepsi && t < rota.length && sonraki(); /* turdaki dersler ayrı ünitelerden: parça sözü değil, turun yeri yazılır */
    b.textContent = hepsi ? "Bir parça kazandın, koleksiyonunda duruyor." : x && x.ne === "tur" ? "Başlangıç turu: " + t + " / " + rota.length + " ders bitti." : u.ad + ": " + (l.length - n) + " ders daha, sonra parçası koleksiyonuna gelir."; a.append(y, b); return a;
  }
  /* yedek kodu: EP1/dersler/tekrar/günler/puan/alan/aralıklar/geçilenler/simülasyon ve yarıda kalan dersler/rol. Elle taşınır; yükleyince iki ilerleme birleşir, hiçbir şey silinmez.
     Simülasyon alanında ayrıca: surum-ders-s (yarım dersin adım sırası sürümü), yeni-gün-sorular (bugün yanlış yapılanlar), son-ders,
     coz-ders-çözülen modellerin değerleri (surum'la birlikte), kanit-1soru-2soru (K.kanit), gorev-simülasyon-görevler (kimlikleriyle), akis-tur-tekrarın adımı-günü-oyunun adımı-oyunlar (K.akis, sirada.js; yoksa x),
     gunun-gün-şık-gün-şık (K.gunun, gunun.js), kapi-kimlik+tahmin+bitti (K.kapi, kapi.js; goz11, geçilen tahmin x). Eski sürüm bunları atlar. */
  function akisKod() {
    var a = K.akis, t, o, l; if (!nesne(a)) return []; t = Array.isArray(a.t) ? a.t : []; o = Array.isArray(a.o) ? a.o : []; l = (duzListe(o[1]) ? o[1] : []).map(function (x) { return x.replace(/^sim\/(\w+)\/index\.html$/, "sim_$1").replace(/\.html$/, "").replace(/-/g, "_"); }).filter(function (x) { return /^[a-z0-9_]+$/.test(x); });
    return [["akis"].concat([a.n, t[0], t[1], o[0]].map(function (x) { return x >= 0 && x % 1 === 0 ? x : "x"; }), l).join("-")];
  }
  function akisYukle(p) {
    var a = K.akis = nesne(K.akis) ? K.akis : {}, s = p.slice(0, 4).map(function (x) { return /^\d{1,6}$/.test(x) ? +x : -1; }), t = Array.isArray(a.t) ? a.t : [-1, -1], o = Array.isArray(a.o) && duzListe(a.o[1]) ? a.o : [0, []];
    var l = p.slice(4).filter(function (x) { return /^[a-z0-9_]+$/.test(x); }).map(function (x) { return /^sim_/.test(x) ? "sim/" + x.slice(4) + "/index.html" : x.replace(/_/g, "-") + ".html"; });
    if (s[0] > (a.n || 0)) a.n = s[0]; if (s[1] >= 0 && (s[2] > t[1] || s[2] === t[1] && s[1] > t[0])) a.t = [s[1], s[2]]; if (s[3] >= 0) a.o = [Math.max(s[3], o[0]), l.filter(function (x) { return o[1].indexOf(x) < 0; }).concat(o[1])];
  }
  function gununKod() { var g = K.gunun, l = []; if (Array.isArray(g)) [[g[0], g[1]]].concat(nesne(g[2]) ? Object.entries(g[2]) : []).forEach(function (x) { if (x[1] === 0 || x[1] === 1 || x[1] === 2) l.push(x[0], x[1]); }); return l.length ? [["gunun"].concat(l).join("-")] : []; }
  function kapiKod() { var l = Object.keys(nesne(K.kapi) ? K.kapi : {}).filter(function (i) { return Array.isArray(K.kapi[i]); }).map(function (i) { var a = K.kapi[i]; return i + (a[0] >= 0 ? a[0] : "x") + (a[1] ? 1 : 0); }); return l.length ? [["kapi"].concat(l).join("-")] : []; }
  /* çözülen modeller koda base64 girer (+ ve / yerine _ ve !); okurken yalnız tanınan biçim geçer. Yer dolarsa en son bırakılan dersler girer, kalanı Profil söyler */
  var COZYER = 22000, ENKOD = 60000; /* ENKOD: takim.js sınırı; modeller kodun geri kalanından artan yere sığar */
  function cozKod() {
    var bos = Math.min(COZYER, ENKOD - kodYaz({}).length), l = {}, eksik = false; [K.kal].concat(Object.keys(K.yer).reverse()).forEach(function (i) { if (!i || l[i] || !K.yer[i] || !K.yer[i][3]) return; var c = Object.assign({}, K.yer[i][3]); delete c.s; if (!Object.keys(c).length) return; c = btoa(JSON.stringify(c)).replace(/\+/g, "_").replace(/\//g, "!").replace(/=/g, ""); var boy = c.length + i.length + 6; /* "coz-", "-", "." */ if (boy > bos) eksik = true; else { bos -= boy; l[i] = c; } });
    return { l: l, eksik: eksik };
  }
  function degerIyi(v) { return typeof v === "number" ? isFinite(v) : typeof v === "string" ? /^[\w-]{0,24}$/.test(v) : Array.isArray(v) && v.length < 9 && v.every(function (x) { return !Array.isArray(x) && degerIyi(x); }); }
  /* n: 2 değerler, 3 zamanlı hamleler; zamanlı dizinin başında adımın basla değerleri zamansız durur */
  function hamleIyi(l, n) { return Array.isArray(l) && l.length <= (n < 3 ? 80 : 60) && l.every(function (x) { return Array.isArray(x) && (x.length === n || n === 3 && x.length === 2) && /^\w{1,24}$/.test(x[0]) && degerIyi(x[1]) && (x.length < 3 || typeof x[2] === "number" && isFinite(x[2])); }); }
  function cozAc(m) { var c; try { c = coz(atob(m.replace(/_/g, "+").replace(/!/g, "/"))); } catch (e) { return null; } return c && Object.keys(c).every(function (i) { var v = c[i]; return /^\d{1,2}$/.test(i) && (v === 0 || hamleIyi(v, 2) || nesne(v) && hamleIyi(v.iz, 3) && typeof v.t === "number" && isFinite(v.t)); }) ? c : null; }
  var ENPUAN = 9999999; /* kodda puana yedi hane var */
  function kod() { return kodYaz(cozKod().l); }
  function kodYaz(cz) { return ["EP1", Object.keys(K.ders).filter(function (i) { return K.ders[i] && /^[a-z0-9]+$/.test(i); }).join("."), K.tekrar.join("."), K.gunler.map(function (g) { var t = new Date(g); return Math.round((t - t.getTimezoneOffset() * 6e4) / 864e5); }).filter(function (g) { return g > 9999 && g < 1e5; }).join("."), Math.min(ENPUAN, Math.floor(K.xp)), K.yol || "", Object.keys(K.ara).map(function (i) { return i + "-" + K.ara[i].join("-"); }).join("."), Object.keys(K.gec).join("."), Object.keys(K.sim).map(function (i) { return i + "-" + K.sim[i]; }).concat(Object.keys(K.yer).filter(yer).map(function (i) { return (K.yer[i][3] && K.yer[i][3].s ? "surum-" + i + "-" + K.yer[i][3].s + "." + (cz[i] ? "coz-" + i + "-" + cz[i] + "." : "") : "") + i + "-" + K.yer[i].slice(0, 3).join("-"); })).concat(Array.isArray(K.yeni) && K.yeni[0] === bugun() && Array.isArray(K.yeni[1]) ? ["yeni-" + K.yeni[0] + "-" + K.yeni[1].join("-")] : [], K.son ? ["son-" + K.son] : [], Object.keys(K.kanit).length ? ["kanit-" + Object.keys(K.kanit).map(function (i) { return K.kanit[i] + i; }).join("-")] : [], Object.keys(SIM).map(function (i) { return ["gorev", i].concat(simBiten(i)).join("-"); }).filter(function (x) { return x.split("-").length > 2; }), akisKod(), gununKod(), kapiKod()).join("."), K.rol || ""].map(function (x) { return String(x).replace(/[\/\s]/g, ""); }).join("/"); }
  function yukle(metin, dersMi, soruMu, yolMu, kuru) { /* dönen: yeni eklenen ders sayısı; kod bozuksa -1. kuru: depoya dokunmaz, yalnız K dolar (takim.js) */
    var p = String(metin).replace(/\s+/g, "").split("/"), n = 0, surum = {}, cozler = {}, gorev = [], bos = !Object.keys(K.ders).length, kalsiz = !yer(K.kal); if (p.length !== 10 || p[0] !== "EP1" || !/^\d{1,7}$/.test(p[4])) return -1;
    var dl = p[1].split(".").filter(Boolean), gl = p[3].split(".").filter(Boolean); if (!dl.every(function (i) { return /^[a-z0-9]+$/.test(i); }) || !gl.every(function (g) { return /^\d{5}$/.test(g); })) return -1;
    dl.filter(dersMi).forEach(function (i) { if (!K.ders[i]) { K.ders[i] = 1; n++; } });
    p[6].split(".").forEach(function (x) { var a = x.split("-"); if (a.length === 3 && soruMu(a[0]) && !K.ara[a[0]] && K.tekrar.indexOf(a[0]) < 0) K.ara[a[0]] = [+a[1], +a[2]]; }); /* günü gelen soru iki listede de durur; basamağı kaybolmasın diye önce aralıklar. Yalnız Tekrar listesindeyse orada yanlış yapılmıştır */ var aralar = p[6].split(".").map(function (x) { return x.split("-")[0]; });
    p[2].split(".").forEach(function (i) { if (!i || !soruMu(i)) return; if (aralar.indexOf(i) < 0) delete K.ara[i]; if (K.tekrar.indexOf(i) < 0) K.tekrar.push(i); }); zamani(K);
    p[7].split(".").forEach(function (i) { if (/^[a-z]+\d+$/.test(i)) K.gec[i] = 1; }); p[8].split(".").forEach(function (x) { var a = x.split("-"), y; if (a[0] === "surum") { if (/^\d$/.test(a[2])) surum[a[1]] = +a[2]; } else if (a[0] === "coz") { if (a.length === 3 && (y = cozAc(a[2]))) cozler[a[1]] = y; } else if (a[0] === "yeni") { if (+a[1] === bugun()) a.slice(2).forEach(function (i) { if (K.tekrar.indexOf(i) >= 0) yeni(i); }); } else if (a[0] === "son") { if (!K.son && dersMi(a[1])) K.son = a[1]; } else if (a[0] === "kanit") a.slice(1).forEach(function (i) { var s = i[0], q = i.slice(1); if ((s === "1" || s === "2") && (soruMu(q) || s === "2" && window.GUNUN && window.GUNUN.kanitMi(q))) kanitla(q, s === "1"); }); else if (a[0] === "gorev") { if (SIM.hasOwnProperty(a[1])) gorev.push(a.slice(1)); } else if (a[0] === "akis") akisYukle(a.slice(1)); else if (a[0] === "gunun") { for (y = 1; y + 1 < a.length; y += 2) if (window.GUNUN && window.GUNUN.yedi(bugun()).indexOf(+a[y]) >= 0 && /^[0-2]$/.test(a[y + 1]) && window.GUNUN.cevap(K.gunun, +a[y]) < 0) K.gunun = window.GUNUN.isle(K.gunun, bugun(), +a[y], +a[y + 1]); } else if (a[0] === "kapi") a.slice(1).forEach(function (i) { var m = /^([a-z]+\d*)([x0-2])([01])$/.exec(i), e; if (!m) return; if (!nesne(K.kapi)) K.kapi = {}; e = Array.isArray(K.kapi[m[1]]) ? K.kapi[m[1]] : [-1, 0]; if (e[0] < 0 && m[2] !== "x") e[0] = +m[2]; if (+m[3]) e[1] = 1; K.kapi[m[1]] = e; }); else if (SIM.hasOwnProperty(a[0]) && +a[1] > (K.sim[a[0]] || 0)) K.sim[a[0]] = Math.min(SIM[a[0]][2], +a[1]); else if (a.length === 4 && dersMi(a[0]) && !K.ders[a[0]] && yerIyi([+a[1], +a[2], a[3]])) { y = [+a[1], +a[2], a[3]]; if (surum[a[0]]) y[3] = Object.assign({ s: surum[a[0]] }, cozler[a[0]]); K.yer[a[0]] = yerBirlestir(K.yer[a[0]], y); if (kalsiz) K.kal = a[0]; } }); if (!K.rol && /^[a-z]+$/.test(p[9])) K.rol = p[9];
    gl.forEach(function (g) { var t = new Date(g * 864e5), s = new Date(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()).toDateString(); if (K.gunler.indexOf(s) < 0) K.gunler.push(s); });
    K.xp = Math.max(K.xp, +p[4]); if ((bos || !K.yol) && yolMu(p[5])) K.yol = p[5]; if (kuru) return n; gorev.forEach(function (g) { simEkle(g[0], g.slice(1)); }); simOku(); yaz(); return n;
  }
  /* arama için yalın yazı: İ/ı, aksan ve noktalama farkı kalkar */
  function duz(s) { return s.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
  function dugum(t, c, y) { var n = document.createElement(t); if (c) n.className = c; if (y) n.textContent = y; return n; }
  /* "Kim haklı?" ve "Sponsora anlat" sorularının konuşmaları */
  function balon(soz) { var k = dugum("div", "balonlar"); soz.forEach(function (s) { var p = dugum("p"); p.append(dugum("b", "", s[0]), dugum("span", "", s[1])); k.append(p); }); return k; }
  /* ünite sonu: atölyede yapılacak kısa iş; isteğe bağlı, ilerlemeyi etkilemez */
  function elinle(u) {
    var w = (window.ELINLE || {})[u.id]; if (!w) return null; var k = dugum("details", "elinle"), b = dugum("summary"), o = dugum("ol");
    b.append(dugum("b", "", "Elinle yap: " + w.ad), dugum("span", "", "Yaklaşık 10 dakika, isteğe bağlı" + (w.g ? ". Mentorunla birlikte yap." : "."))); w.a.forEach(function (x) { o.append(dugum("li", "", x)); }); k.append(b, dugum("p", "", "Gerekenler: " + w.m.join(", ")), o); k.addEventListener("toggle", function () { window.dispatchEvent(new Event("resize")); }); /* model yeni boşluğa sığsın */ return k;
  }
  return { K: K, ust: ust, cekmece: cekmece, yaz: yaz, kod: kod, kodEksik: function () { return cozKod().eksik; }, yukle: yukle, balon: balon, elinle: elinle, duz: duz,
    birak: birak, yer: yer, gunSay: gunSay, cevap: cevap, kanitla: kanitla, haller: haller, kapsam: kapsam, sayiMi: sayiMi, bugun: bugun, SIM: SIM, sonraki: sonraki, neden: neden, bitir: bitir, sorun: sorun, kopyala: kopyala };
})();
