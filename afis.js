/* Afişini yap: takım adı, numara, slogan ve iki renkle A3 afiş. Çizim tuvalde; yazı da logo da cihazdan çıkmaz. Seçimler "ep-afis" kaydında durur.
   Kontrast: WCAG 2 oranı. Okunma uzaklığı yaklaşık: büyük harf boyu 15 yay dakikası (boyun yaklaşık 229 katı), kâğıt A3. */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var EN = 2100, BOY = 2970, KAGIT = 29.7, KAT = 1 / Math.tan(15 / 60 * Math.PI / 180), HARF = 0.698; /* HARF: IBM Plex Sans büyük harf boyu / punto */
  var PALET = [["#a92e26", "#f5f4f4", "Kırmızı"], ["#12110f", "#fbbf24", "Siyah"], ["#1f5f63", "#f5f4f4", "Çam"], ["#2b4672", "#fbbf24", "Gece"], ["#fbbf24", "#12110f", "Sarı"], ["#9fc5ad", "#4a1a1c", "Yeşil"], ["#5b3350", "#f5f4f4", "Erik"], ["#f5f4f4", "#a92e26", "Beyaz"]];
  var DUZEN = [["numara", "Numara"], ["slogan", "Slogan"], ["iki", "İki renk"]], KOSE = [["solust", "Sol üst"], ["sagust", "Sağ üst"], ["solalt", "Sol alt"], ["sagalt", "Sağ alt"]];
  var MARKA = typeof window !== "undefined" && window.MARKA || {}, ILK = { ad: MARKA.ad && MARKA.ad !== "Spatium" ? MARKA.ad : "Takımının adı", no: MARKA.no || "0000", slogan: "Birlikte kuruyoruz", z: "#a92e26", y: "#f5f4f4", duzen: "numara", kose: "sagust", logo: "" };

  function isik(c) { return [1, 3, 5].reduce(function (t, i, k) { var v = parseInt(c.substr(i, 2), 16) / 255; return t + [0.2126, 0.7152, 0.0722][k] * (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); }, 0); }
  function oran(a, b) { a = isik(a); b = isik(b); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); }
  function uzaklik(punto) { return punto * HARF / EN * KAGIT / 100 * KAT; } /* metre */
  function asagi(v, h) { h = Math.pow(10, h); return Math.floor(v * h + 1e-9) / h; } /* gösterilen sayı aşağı yuvarlanır: yazan sınır gerçekten tutar */
  /* yazıyı kutuya en büyük punto ile sığdırır; olc(s): 1 puntodaki genişlik. Dönen: {p, l} */
  function sigdir(s, w, h, ara, olc, enCok) {
    var k = s.split(" "), iyi = null; function dene(l) { var g = Math.max.apply(null, l.map(olc)), p = Math.min(w / g, h / (HARF + (l.length - 1) * ara), enCok || 1e9); if (!iyi || p > iyi.p + 1e-6) iyi = { p: p, l: l }; }
    (function bol(i, l) { if (i === k.length) return dene(l); for (var j = i + 1; j <= k.length; j++) if (l.length < 5) bol(j, l.concat(k.slice(i, j).join(" "))); })(0, []); return iyi;
  }
  function temiz(o) { /* kayıttan gelen her alan denetlenir; bozuk olan başlangıca döner */
    var r = {}, i; o = o && typeof o === "object" ? o : {}; for (i in ILK) r[i] = typeof o[i] === "string" ? o[i] : ILK[i];
    r.ad = r.ad.slice(0, 28); r.slogan = r.slogan.slice(0, 44); r.no = r.no.replace(/\D/g, "").slice(0, 5); ["z", "y"].forEach(function (a) { if (!/^#[0-9a-f]{6}$/i.test(r[a])) r[a] = ILK[a]; });
    if (!DUZEN.some(function (d) { return d[0] === r.duzen; })) r.duzen = ILK.duzen; if (!KOSE.some(function (d) { return d[0] === r.kose; })) r.kose = ILK.kose; if (!/^data:image\/png;base64,/.test(r.logo)) r.logo = ""; return r;
  }
  /* emoji ve bayrak bölünmez */
  function ilkHarf(s) { if (typeof Intl !== "undefined" && Intl.Segmenter) { var g = new Intl.Segmenter("tr").segment(s)[Symbol.iterator]().next(); return g.done ? "" : g.value.segment; } return Array.from(s)[0] || ""; }
  /* yazı satırları düz metne indirilir: boşlar temizlenir */
  function duz(s) { return s.replace(/\s+/g, " ").trim(); }
  function oneri(S, m, logoIsik) { /* m: cizim ölçüleri {buyuk, buyukAd, slogan}: punto; logoIsik: logodan örnek noktaların açıklığı */
    var o = oran(S.z, S.y), l = []; if (o < 4.5) l.push(o < 3 ? "Yazı zeminde kayboluyor. Birini koyu, ötekini açık seç." : "Renkler birbirine yakın. Farkı biraz daha aç.");
    var sinir = m.buyukAd === "Slogan" ? 5 : 10; /* cümle numara kadar büyük olamaz */
    if (!m.buyuk) l.push(S.duzen === "slogan" ? "Sloganını yaz, afişi o dolduracak." : "Numaranı ya da takım adını yaz."); else if (o < 4.5) ; else if (uzaklik(m.buyuk) < sinir) l.push(m.buyukAd + " " + sinir + " metreden okunmaz. Kısaltırsan harfler büyür."); else if (m.slogan && uzaklik(m.slogan) < 3) l.push("Slogan yakından okunur. Kısaltırsan harfler büyür.");
    if (logoIsik && logoIsik.length) { var z = isik(m.logoZemin || S.z), n = logoIsik.filter(function (v) { return (Math.max(z, v) + 0.05) / (Math.min(z, v) + 0.05) < 1.5; }).length; if (n > logoIsik.length * 0.25) l.push("Logon zemine karışıyor. Yerini ya da rengi değiştir."); }
    return l.length ? l : ["Uzaktan okunuyor. Kaydedip basabilirsin."];
  }

  /* ---------- çizim ---------- */
  function ciz(x, S, logo) {
    var P = 140, W = EN - 2 * P, R = 250, M = { buyuk: 0, buyukAd: "", slogan: 0 }, no = S.no, ad = duz(S.ad), SAT = 1.08, /* satır arası: ğ kuyruğu ile Ü noktası değmesin */ slogan = duz(S.slogan), ust = /ust$/.test(S.kose), sol = /^sol/.test(S.kose), z = S.z, y = S.y;
    function f(p) { x.font = "600 " + p + "px 'IBM Plex Sans',sans-serif"; if ("letterSpacing" in x) x.letterSpacing = -0.035 * p + "px"; } function olc(s) { f(1000); return Math.max(1, x.measureText(s).width) / 1000; }
    function yaz(l, p, X, Y, ara, renk, hiza) { f(p); x.fillStyle = renk; x.textBaseline = "alphabetic"; x.textAlign = hiza || "left"; l.forEach(function (s, i) { x.fillText(s, X, Y + p * (HARF + i * ara)); }); } /* Y: ilk satırın büyük harf üstü */
    /* üst ya da alt şerit: logo bir uçta, yazı öbür uçta */
    function serit(ustte, s, renk, zemin, enCok, sat) { var var_ = ust === ustte, Y = ustte ? P : BOY - P - R, b = var_ ? W - R - 90 : W, X = var_ && sol ? EN - P : P, h = var_ && sol ? "right" : "left", k; if (var_) damga(sol ? P : EN - P - R, Y, renk, zemin); if (!s) return 0; k = sigdir(s, b, sat || R, 1.06, olc, enCok); var boy = k.p * (HARF + (k.l.length - 1) * 1.06); yaz(k.l, k.p, X, ustte ? Y : BOY - P - boy, 1.06, renk, h); return k.p; }
    function damga(X, Y, renk, zemin) { if (logo) { var g = logo.naturalWidth || logo.width || 1, h = logo.naturalHeight || logo.height || 1, k = Math.min(R / g, R / h); x.drawImage(logo, X + (sol ? 0 : R - g * k), Y + (R - h * k) / 2, g * k, h * k); return; }
      x.fillStyle = renk; x.beginPath(); x.arc(X + R / 2, Y + R / 2, R / 2, 0, 7); x.fill(); var s = ad.split(" ").slice(0, 2).map(function (a) { return ilkHarf(a).toLocaleUpperCase("tr"); }).join("") || "?", p = Math.min(R * 0.5, R * 0.68 / olc(s)); yaz([s], p, X + R / 2, Y + R / 2 - p * HARF / 2, 1, zemin, "center"); }
    x.fillStyle = z; x.fillRect(0, 0, EN, BOY); var A = P + R + 130, B = BOY - P - R - 130, k, d, g, Y;
    if (S.duzen === "numara") { /* tek fikir: numara kâğıdı doldurur */
      serit(true, ad, y, z, 150); M.slogan = serit(false, slogan, y, z, 230);
      d = !no ? null : no.length < 4 ? [no] : [no.slice(0, no.length - 2), no.slice(-2)]; if (d) { g = Math.max.apply(null, d.map(olc)); k = { l: d, p: Math.min(W * 1.02 / g, (B - A) / (HARF + (d.length - 1) * 0.8)) }; } else k = sigdir(ad || "?", W, B - A, SAT, olc);
      d = d ? 0.8 : SAT; Y = A + (B - A - k.p * (HARF + (k.l.length - 1) * d)) / 2; yaz(k.l, k.p, P - k.p * 0.04, Y, d, y); M.buyuk = no || ad ? k.p : 0; M.buyukAd = no ? "Numara" : "Takım adı";
    } else if (S.duzen === "slogan") { /* tek fikir: cümle */
      serit(true, no || ad, y, z, 260); serit(false, no ? ad : "", y, z, 150);
      if (slogan) { k = sigdir(slogan, W, B - A, SAT, olc); yaz(k.l, k.p, P - k.p * 0.04, ust ? B - k.p * (HARF + (k.l.length - 1) * SAT) : A, SAT, y); M.buyuk = M.slogan = k.p; M.buyukAd = "Slogan"; }
    } else { /* tek fikir: numara iki rengin sınırında, sınırda rengi döner */
      d = no || ad || "?"; var p = Math.min(W * 1.02 / olc(d), 900), H = BOY - P - R - 150 - p * HARF / 2, t = H - p * HARF / 2, X = P - p * 0.04; x.fillStyle = y; x.fillRect(0, 0, EN, H); if (ust) M.logoZemin = y; serit(true, "", z, y); serit(false, no ? ad : "", y, z, 170); M.buyuk = no || ad ? p : 0; M.buyukAd = no ? "Numara" : "Takım adı";
      [[0, H, z], [H, BOY - H, y]].forEach(function (q) { x.save(); x.beginPath(); x.rect(0, q[0], EN, q[1]); x.clip(); yaz([d], p, X, t, 1, q[2]); x.restore(); });
      if (slogan) { Y = ust ? P + R + 110 : P; k = sigdir(slogan, W, t - 260 - Y, SAT, olc, 420); yaz(k.l, k.p, P - k.p * 0.04, Y, SAT, z); M.slogan = k.p; }
    }
    return M;
  }
  if (typeof module !== "undefined") { module.exports = { PALET: PALET, DUZEN: DUZEN, KOSE: KOSE, ILK: ILK, EN: EN, oran: oran, uzaklik: uzaklik, asagi: asagi, ilkHarf: ilkHarf, sigdir: sigdir, temiz: temiz, oneri: oneri, ciz: ciz }; return; }

  /* ---------- sayfa ---------- */
  var AD = "ep-afis", ana = document.getElementById("afis"), S, logo = null, logoIsik = null, uzak = false; try { S = temiz(JSON.parse(localStorage.getItem(AD))); } catch (x) { S = temiz(null); }
  function e(t, o) { var p = t.split("."), n = document.createElement(p[0]), i; n.className = p.slice(1).join(" "); for (i in o) if (i === "ac") n.onclick = o[i]; else if (o[i] != null) n.setAttribute(i, o[i]); for (i = 2; i < arguments.length; i++) if (arguments[i] != null) n.append.apply(n, [].concat(arguments[i])); return n; }
  function sakla() { try { localStorage.setItem(AD, JSON.stringify(S)); } catch (x) { soyle("Seçimlerin bu tarayıcıda saklanamıyor. Afişi kaydetmeyi unutma."); } }
  var tuval = e("canvas", { role: "img" }), kagit = e("div.kagit", {}, tuval), durum = e("p.durum", { role: "status" }), olculer = e("p.olculer"), oneriler = e("p.oneri", { role: "status" }), dugme = [], buyuk = document.createElement("canvas"), bekle = 0;
  buyuk.width = EN; buyuk.height = BOY;
  function soyle(s) { durum.textContent = s; }
  function sayi(v, h) { return v.toLocaleString("tr", { minimumFractionDigits: h, maximumFractionDigits: h }); }
  function kopya(t, w) { /* küçük resim: yarı yarıya küçültülür, kenarlar pürüzsüz kalır */ var a = buyuk, g = EN, b; while (g / 2 > w) { g = Math.round(g / 2); b = document.createElement("canvas"); b.width = g; b.height = Math.round(g * BOY / EN); b.getContext("2d").drawImage(a, 0, 0, b.width, b.height); a = b; } t.width = w; t.height = Math.round(w * BOY / EN); t.getContext("2d").drawImage(a, 0, 0, t.width, t.height); }
  function boya() {
    bekle = 0; var x = buyuk.getContext("2d"), asil = S.duzen, m; dugme.forEach(function (d) { S.duzen = d.id; ciz(x, S, logo); kopya(d.t, 144); }); S.duzen = asil; m = ciz(x, S, logo); kopya(tuval, Math.min(1400, Math.round(Math.max(300, tuval.clientWidth) * Math.min(3, devicePixelRatio || 1))));
    tuval.setAttribute("aria-label", "Afişin: " + [S.no, duz(S.ad), duz(S.slogan)].filter(Boolean).join(", ")); var k = oran(S.z, S.y), oku = m.buyuk && k >= 4.5; olculer.textContent = "Kontrast " + sayi(asagi(k, 1), 1) + " : 1" + (oku ? " · " + m.buyukAd + " yaklaşık " + sayi(asagi(uzaklik(m.buyuk), 0), 0) + " m’den" : ""); if (oku) olculer.append(e("span", {}, " okunur")); var o = oneri(S, m, logoIsik).join(" "); if (oneriler.textContent !== o) oneriler.textContent = o;
  }
  function degis() { soyle(""); sakla(); if (!bekle) bekle = requestAnimationFrame(boya); }
  function alan(id, ad, o) { var i = e("input", Object.assign({ type: "text", spellcheck: "false", autocomplete: "off", value: S[id] }, o)); i.oninput = function () { if (id === "no") i.value = i.value.replace(/\D/g, "").slice(0, 5); S[id] = i.value; degis(); }; return e("label.alan." + id, {}, e("span", {}, ad), i); }
  function grup(id, l, yap) { var k = e("div." + id, { role: "group", "aria-label": id === "kose" ? "Logonun yeri" : "Düzen" }); l.forEach(function (o) { var b = e("button", { type: "button", "aria-pressed": S[id] === o[0], ac: function () { S[id] = o[0]; [].forEach.call(k.children, function (c) { c.setAttribute("aria-pressed", c === b); }); degis(); } }, yap ? yap(o) : o[1]); k.append(b); }); return k; }
  function renkler() {
    var k = e("div.palet", { role: "group", "aria-label": "Hazır renkler" }), z, y; function esle() { z.value = S.z; y.value = S.y; [].forEach.call(k.children, function (b, i) { b.setAttribute("aria-pressed", PALET[i][0] === S.z && PALET[i][1] === S.y); }); }
    PALET.forEach(function (p) { k.append(e("button", { type: "button", "aria-label": p[2] + " zemin", style: "--a:" + p[0] + ";--b:" + p[1], ac: function () { S.z = p[0]; S.y = p[1]; esle(); degis(); } })); });
    function kendi(id, ad) { var i = e("input", { type: "color" }); i.oninput = function () { S[id] = i.value; esle(); degis(); }; return [i, e("label.renk", {}, i, e("span", {}, ad))]; } z = kendi("z", "Zemin"); y = kendi("y", "Yazı"); var iki = e("div.kendi", {}, z[1], y[1]); z = z[0]; y = y[0]; esle(); return e("div", {}, k, iki);
  }
  function logoKur(url, f) { var i = new Image(); i.onload = function () { /* en çok 600 piksel saklanır; dolu noktalardan açıklık örneği alınır */ var g = i.naturalWidth || 600, h = i.naturalHeight || 600, k = Math.min(1, 600 / Math.max(g, h)), c = document.createElement("canvas"), x = c.getContext("2d"), t = [], q, d; c.width = Math.max(1, Math.round(g * k)); c.height = Math.max(1, Math.round(h * k)); x.drawImage(i, 0, 0, c.width, c.height);
      d = x.getImageData(0, 0, c.width, c.height).data; for (q = 0; q < d.length; q += 64) if (d[q + 3] > 128) t.push(isik("#" + [d[q], d[q + 1], d[q + 2]].map(function (v) { return ("0" + v.toString(16)).slice(-2); }).join(""))); logo = c; logoIsik = t; f(c); }; i.onerror = function () { f(null); }; i.src = url; }
  function logoAlani() {
    var d = e("input.sr", { type: "file", accept: "image/png,image/jpeg,image/webp,image/svg+xml", id: "logodosya" }), sec = e("label.dugme.ikinci", { for: "logodosya" }), sil = e("button.sil", { type: "button", ac: function () { logo = null; logoIsik = null; S.logo = ""; esle(); degis(); d.focus({ preventScroll: true }); } }, "Logoyu çıkar"); function esle() { sec.textContent = S.logo ? "Logoyu değiştir" : "Kendi logonu ekle"; sil.hidden = !S.logo; }
    d.onchange = function () { var o = new FileReader(); if (!d.files[0]) return; o.onload = function () { logoKur(o.result, function (c) { d.value = ""; if (!c) return soyle("Bu dosya açılamadı. PNG ya da JPG dene."); S.logo = c.toDataURL("image/png"); soyle(""); esle(); degis(); }); }; o.readAsDataURL(d.files[0]); }; esle();
    return e("div", {}, grup("kose", KOSE), e("div.logosec", {}, d, sec, sil), e("small", {}, "Logon bu cihazda kalır, hiçbir yere gönderilmez."));
  }
  function kaydet() { hazir.then(function () { boya(); buyuk.toBlob(function (b) { if (!b) return soyle("Resim hazırlanamadı. Bir daha dene."); TINI.cal("bitti"); var ad = "afis-" + (S.no || "takim") + ".png", f = null; try { f = new File([b], ad, { type: "image/png" }); } catch (x) { f = null; }
      if (f && matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f] }).then(function () { soyle(""); }, function (x) { if (x.name !== "AbortError") indir(b, ad); }); indir(b, ad); }, "image/png"); }); }
  function indir(b, ad) { var u = URL.createObjectURL(b), a = e("a", { href: u, download: ad }); document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); soyle("Kaydedildi: " + ad); }
  function uzakYaz() { ana.classList.toggle("uzak", uzak); kagit.style.setProperty("--k", 80 / (kagit.offsetHeight || 1)); bak.textContent = uzak ? "Yakına gel" : "10 metreden bak"; bak.setAttribute("aria-pressed", uzak); }

  var bak = e("button.dugme.ikinci.bak", { type: "button", ac: function () { uzak = !uzak; uzakYaz(); } }), bolum = [["yazi", "Yazı", [alan("no", "Numara", { inputmode: "numeric", maxlength: 5 }), alan("ad", "Takım adı", { maxlength: 28 }), alan("slogan", "Slogan", { maxlength: 44 })]], ["duzen", "Düzen", grup("duzen", DUZEN, function (o) { var t = e("canvas", { "aria-hidden": "true" }); dugme.push({ id: o[0], t: t }); return [t, e("span", {}, o[1])]; })], ["renkler", "Renk", renkler()], ["logo", "Logo", logoAlani()]];
  var sekme = e("div.sekme", { role: "group", "aria-label": "Ayarlar" }, bolum.map(function (b, i) { return e("button", { type: "button", "aria-pressed": !i, ac: function () { ana.dataset.b = b[0]; [].forEach.call(sekme.children, function (c, j) { c.setAttribute("aria-pressed", i === j); }); } }, b[1]); })); ana.dataset.b = "yazi";
  ana.append(KAYIT.ust("afis.html", "index.html"), e("div.atolye", {}, e("section.duvar", { "aria-label": "Önizleme" }, kagit, e("p.metre", { "aria-hidden": "true" }, "A3 afiş, 10 metreden yaklaşık böyle görünür")),
    e("section.ayarlar", {}, e("h1", {}, "Afişini yap"), sekme, bolum.map(function (b) { return e("fieldset." + b[0] + "b", {}, e("legend", {}, b[1]), b[2]); })), e("section.sonuclar", {}, olculer, oneriler, e("div.isler", {}, bak, e("button.dugme.kaydet", { type: "button", ac: kaydet }, "Kaydet")), durum)));
  uzakYaz(); addEventListener("resize", function () { uzakYaz(); if (!bekle) bekle = requestAnimationFrame(boya); });
  /* yazı tipi gerçekten çizilebilene dek beklenir: WebKit file:// ile açılınca fonts.load erken dönüyor. En çok 5 sn */
  function yaziGeldi() { var x = document.createElement("canvas").getContext("2d"); function en(f) { x.font = "600 100px " + f; return x.measureText("0000 Birlikte").width; } return en("'IBM Plex Sans',monospace") !== en("monospace") && en("'IBM Plex Sans',serif") !== en("serif"); }
  var hazir = new Promise(function (bitti) { var son = performance.now() + 5000; document.fonts.load("600 100px 'IBM Plex Sans'", "0000 Ağ").catch(function () {}).then(function bak() { if (yaziGeldi() || performance.now() > son) requestAnimationFrame(bitti); else setTimeout(bak, 50); }); }).then(function () { return S.logo && new Promise(function (f) { logoKur(S.logo, f); }); });
  boya(); hazir.then(boya);
})();
