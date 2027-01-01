/* Gerçek boyutunda: ekran, ISO/IEC 7810 ID-1 kartla (85,60 × 53,98 mm) ayarlanır; parçalar standart ya da üretici ölçüsüyle, gerçek boyda çizilir.
   Girişte üç küçük tahmin vardır, kart ya da parça gerekmez; "ep-boy-tahmin" bir kez görüldüğünü tutar.
   Kayıt: "ep-boy" = {k: 1 mm kaç CSS pikseli, d: devicePixelRatio, p: pencere oranı (Safari yakınlaştırmada d'yi değiştirmez)}. Ölçüler mm, çizimler düz görünüştür. HTD ölçüleri MISUMI sayfasının arama sonucunda görüldü, sayfa açılamadı; toplam kalınlık üreticiye göre 3,6-3,8 mm. */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var IN = 25.4, PI = Math.PI, KART = [85.6, 53.98], EN_AZ = 2.4, EN_COK = 8.5;
  var A = "https://andymark.com/products/", M = "https://www.mcmaster.com/product/", PEER = ["PEER Chain, zincir tablosu", "https://www.peerchain.com/wp-content/uploads/2024/09/Single-Strand-Roller-Chain-Size-Chart.pdf"], WCP = "https://docs.wcproducts.com/welcome/";
  var C = { celik: "#b9b6ba", koyu: "#3a3537", al: "#d4d1ce", cizgi: "#5f595b", siyah: "#262223", kirmizi: "#c8322a", turuncu: "#c96a2b", bosluk: "var(--z)" };
  function f(v) { return +v.toFixed(3); }
  function daire(x, y, r, d, c) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' + d + '"' + (c ? ' stroke="' + c + '" stroke-width=".25"' : "") + "/>"; }
  function dik(x, y, w, h, d, r) { return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" fill="' + d + '"' + (r ? ' rx="' + f(r) + '"' : "") + "/>"; }
  function sekil(l, d) { return '<path d="M' + l.map(function (p) { return f(p[0]) + " " + f(p[1]); }).join("L") + 'Z" fill="' + d + '"/>'; }
  function alti(x, y, ag, d, a) { var l = [], i, r = ag / Math.sqrt(3); for (i = 0; i < 6; i++) l.push([x + r * Math.cos(i * PI / 3 + (a || 0)), y + r * Math.sin(i * PI / 3 + (a || 0))]); return sekil(l, d); }
  function zincir(P, R, H, D) { /* 4 bakla: dış ve iç plaka sırayla */
    var s = "", i, y = H / 2, w = P * 4 + H; function plaka(x, d) { var h = H / 2, b = H * 0.36; return '<path d="M' + f(x) + " " + f(y - h) + "A" + f(h) + " " + f(h) + " 0 0 0 " + f(x) + " " + f(y + h) + "Q" + f(x + P / 2) + " " + f(y + b) + " " + f(x + P) + " " + f(y + h) + "A" + f(h) + " " + f(h) + " 0 0 0 " + f(x + P) + " " + f(y - h) + "Q" + f(x + P / 2) + " " + f(y - b) + " " + f(x) + " " + f(y - h) + 'Z" fill="' + d + '" stroke="' + C.cizgi + '" stroke-width=".2"/>'; }
    for (i = 1; i < 4; i += 2) s += plaka(H / 2 + i * P, "#928d90"); for (i = 0; i <= 4; i++) s += daire(H / 2 + i * P, y, R / 2, C.al, C.cizgi); for (i = 0; i < 4; i += 2) s += plaka(H / 2 + i * P, C.celik); for (i = 0; i <= 4; i++) s += daire(H / 2 + i * P, y, D / 2, "#77736f", C.cizgi); return [w, H, s];
  }
  function motor(cap, pilot, mil, halka) { var r = cap / 2; return [cap, cap, daire(r, r, r, C.siyah) + daire(r, r, r * 0.93, halka) + daire(r, r, r * 0.87, C.koyu) + daire(r, r, pilot / 2, C.al) + daire(r, r, mil / 2, "#77736f", C.cizgi)]; }
  function disliCark(n, dis, bol, ic, delik, ince) { var l = [], i, r = dis / 2, k = ic / 2, p = 2 * PI / n; for (i = 0; i < n; i++) (ince ? [[-0.34, k], [-0.2, bol / 2], [-0.07, r], [0.07, r], [0.2, bol / 2], [0.34, k]] : [[-0.31, k], [-0.25, bol / 2], [-0.13, r], [0.13, r], [0.25, bol / 2], [0.31, k]]).forEach(function (q) { l.push([r + q[1] * Math.cos((i + q[0]) * p), r + q[1] * Math.sin((i + q[0]) * p)]); }); return [dis, dis, sekil(l, C.celik) + alti(r, r, delik, C.bosluk)]; }
  /* w, h çizimin mm ölçüsü; o: yazılan ölçüler [ad, mm, inç yazısı] */
  var PARCA = [
    { id: "percin", ad: "Perçin", alt: "3/16 inç", o: [["Gövde çapı", 4.76, "3/16"], ["Baş çapı", 9.98, "0,393"]], k: ["McMaster-Carr 97447A055", M + "97447A055/"], c: function () { var b = 0.393 * IN, d = 0.1875 * IN, h = 0.063 * IN, L = 0.55 * IN; return [b, h + L, '<path d="M0 ' + f(h) + "Q" + f(b * 0.1) + " 0 " + f(b / 2) + " 0T" + f(b) + " " + f(h) + 'Z" fill="' + C.al + '"/>' + dik((b - d) / 2, h, d, L, C.celik, 0.5) + dik(b / 2 - d * 0.2, h + L - 0.8, d * 0.4, 0.8, C.koyu)]; } },
    { id: "somun", ad: "Fiberli somun", alt: "10-32", o: [["Anahtar ağzı", 9.53, "3/8"]], k: ["McMaster-Carr 91581A345", M + "91581A345/"], c: function () { var a = 0.375 * IN, w = a * 2 / Math.sqrt(3); return [w, a, alti(w / 2, a / 2, a, C.celik) + daire(w / 2, a / 2, a * 0.44, C.al, C.cizgi) + daire(w / 2, a / 2, 0.19 * IN / 2 + 0.7, "#3f7fc8") + daire(w / 2, a / 2, 0.19 * IN / 2, C.bosluk)]; } },
    { id: "civata", ad: "Cıvata", alt: "10-32, 3/4 inç", o: [["Diş çapı", 4.83, "0,190"], ["Boy, başsız", 19.05, "3/4"], ["Baş çapı", 7.92, "0,312"]], k: ["AFT Fasteners, ASME B18.3 tablosu", "https://www.aftfasteners.com/socket-cap-screws-dimensions-and-mechanical-properties/"], c: function () { var b = 0.312 * IN, d = 0.19 * IN, h = 0.19 * IN, L = 0.75 * IN, s = dik(0, 0, b, h, C.koyu, 0.6), i, a = IN / 32; for (i = 0.8; i < b - 0.5; i += 0.8) s += dik(i, 0.9, 0.25, h - 1.4, "#5a5456"); s += dik((b - d) / 2 + 0.35, h, d - 0.7, L, C.koyu); for (i = 0; i < 24; i++) s += sekil([[(b - d) / 2, h + i * a + a * 0.5], [(b - d) / 2 + 0.4, h + i * a], [(b + d) / 2 - 0.4, h + i * a], [(b + d) / 2, h + i * a + a * 0.5], [(b + d) / 2 - 0.4, h + i * a + a * 0.86], [(b - d) / 2 + 0.4, h + i * a + a * 0.86]], "#4d4749"); return [b, h + L, s]; } },
    { id: "kayis", ad: "HTD kayış", alt: "5 mm diş aralığı", o: [["Diş aralığı", 5, ""], ["Kalınlık", 3.8, ""], ["Diş boyu", 2.06, ""]], k: ["MISUMI, HTD 5M kayış", "https://vn.misumi-ec.com/vona2/detail/110310527489/"], c: function () { var i, n = 7, s = "", t = 3.8 - 2.06, r = 1.52; for (i = 0; i < n; i++) s += '<path d="M' + f(2.5 + i * 5 - r) + " " + f(t - 0.05) + "V" + f(3.8 - r) + "A" + r + " " + r + " 0 0 0 " + f(2.5 + i * 5 + r) + " " + f(3.8 - r) + "V" + f(t - 0.05) + 'Z" fill="' + C.koyu + '"/>'; return [n * 5, 3.8, dik(0, 0, n * 5, t, C.koyu) + s]; } },
    { id: "z25", ad: "#25 zincir", alt: "4 bakla", o: [["Bakla", 6.35, "1/4"], ["Plaka yüksekliği", 5.79, "0,228"]], k: PEER, c: function () { return zincir(0.25 * IN, 0.13 * IN, 0.228 * IN, 0.091 * IN); } },
    { id: "z35", ad: "#35 zincir", alt: "4 bakla", o: [["Bakla", 9.53, "3/8"], ["Plaka yüksekliği", 9.04, "0,356"]], k: PEER, c: function () { return zincir(0.375 * IN, 0.2 * IN, 0.356 * IN, 0.142 * IN); } },
    { id: "mil", ad: "Altıgen mil", alt: "1/2 inç, uçtan", o: [["Düzden düze", 12.7, "1/2"]], k: ["AndyMark, 1/2 inç çelik mil", A + "1-2-in-steel-hex-shaft-stock"], c: function () { var a = 0.5 * IN, w = a * 2 / Math.sqrt(3); return [w, a, alti(w / 2, a / 2, a, C.celik) + daire(w / 2, a / 2, a * 0.42, C.al)]; } },
    { id: "rulman", ad: "Rulman", alt: "1/2 inç altıgen delikli", o: [["Dış çap", 28.58, "1,125"], ["Delik", 12.7, "1/2"]], k: ["AndyMark, R8 altıgen rulman", A + "1-2-in-hex-id-sealed-bearing-r82rs-hex"], c: function () { var d = 1.125 * IN, r = d / 2; return [d, d, daire(r, r, r, C.celik) + daire(r, r, r * 0.86, "#77736f") + daire(r, r, r * 0.84, C.siyah) + daire(r, r, r * 0.66, C.celik) + alti(r, r, 0.5 * IN, C.bosluk)]; } },
    { id: "disli", ad: "Dişli", alt: "18 diş, 20 DP", o: [["Dış çap", 25.4, "1"], ["Bölüm çapı", 22.86, "0,9"]], k: ["WCP, dişli formülleri", WCP + "frc-build-system/belts-chain-and-gears/gears"], c: function () { return disliCark(18, IN, 0.9 * IN, (0.9 - 0.125) * IN, 0.375 * IN); } },
    { id: "zdisli", ad: "#25 zincir dişlisi", alt: "18 diş", o: [["Dış çap", 39.93, "1,572"], ["Bölüm çapı", 36.58, "1,440"]], k: ["AndyMark, 25 serisi zincir dişlisi", A + "25-series-symmetrical-hub-sprockets"], c: function () { return disliCark(18, 1.572 * IN, 1.44 * IN, (1.44 - 0.13) * IN, 0.5 * IN, true); } },
    { id: "profil", ad: "Kutu profil", alt: "2 × 1 inç, uçtan", o: [["Genişlik", 50.8, "2"], ["Yükseklik", 25.4, "1"], ["Et kalınlığı", 3.18, "1/8"]], k: ["AndyMark, kutu profil", A + "pre-drilled-box-tube-extrusion"], c: function () { var t = IN / 8; return [2 * IN, IN, dik(0, 0, 2 * IN, IN, C.celik, 0.6) + dik(t, t, 2 * IN - 2 * t, IN - 2 * t, C.bosluk)]; } },
    { id: "n550", ad: "NEO 550", alt: "önden", o: [["Gövde çapı", 35, ""], ["Mil", 3.18, "1/8"]], k: ["REV, NEO 550", "https://docs.revrobotics.com/brushless/neo/550"], c: function () { return motor(35, 13, 3.175, C.turuncu); } },
    { id: "x60", ad: "Kraken X60", alt: "önden", o: [["Gövde çapı", 60, ""], ["Ön göbek", 19.05, "3/4"]], k: ["WCP, Kraken X60 ölçüleri", WCP + "electronics/kraken-x60/kraken-x60-motor/overview-and-features/physical-specifications"], c: function () { return motor(60, 0.75 * IN, 8, "#77736f"); } }
  ];
  /* giriş tahmini: hangisi daha geniş; ikisi önce aynı ende çizilir */
  var TAHMIN = [["x60", "profil"], ["n550", "zdisli"], ["rulman", "disli"]];
  function yaz(v) { return String(+(+v).toFixed(v < 10 ? 2 : 1)).replace(".", ",") + "\u00a0mm"; }
  function temiz(o) { return o && typeof o === "object" && [o.k, o.d, o.p].every(function (x) { return typeof x === "number" && isFinite(x); }) && o.k >= EN_AZ && o.k <= EN_COK && o.d > 0 && o.p > 0 ? { k: o.k, d: o.d, p: o.p } : null; }
  /* s: kayıt, d ve p: şimdiki değerler, apple: Safari motoru, dokunmatik parmakla büyütme b */
  function kaydi(s, d, p, apple, b) { return Math.abs(d / s.d - 1) > 0.01 || apple && Math.abs(p / s.p - 1) > 0.04 || Math.abs((b || 1) - 1) > 0.01; }
  if (typeof module !== "undefined") { module.exports = { PARCA: PARCA, TAHMIN: TAHMIN, KART: KART, temiz: temiz, kaydi: kaydi, yaz: yaz, EN_AZ: EN_AZ, EN_COK: EN_COK }; return; }

  /* ---------- sayfa ---------- */
  if (KAYIT.K.az) document.documentElement.dataset.az = "";
  if (window.KOYU) { C.koyu = "#8f888b"; C.siyah = "#625b5d"; } /* koyu zeminde koyu parça kaybolmasın */
  var kok = document.getElementById("boy"), S, kartiCiz = null, secili = [], apple = /^Apple/.test(navigator.vendor || ""); try { S = temiz(JSON.parse(localStorage.getItem("ep-boy"))); } catch (x) { S = null; }
  function n(ad, sinif, yazi) { var e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; }
  function dugme(yazi, h, sinif) { var d = n("button", "dugme" + (sinif ? " " + sinif : ""), yazi); d.type = "button"; d.onclick = h; return d; }
  function oran() { return outerWidth && innerWidth ? outerWidth / innerWidth : 1; } function buyutme() { return window.visualViewport ? visualViewport.scale : 1; }
  function svg(w, h, ic, k) { var d = document.createElement("div"); d.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + f(w) + " " + f(h) + '" style="width:' + f(w * k) + "px;height:" + f(h * k) + 'px" aria-hidden="true">' + ic + "</svg>"; return d.firstChild; }

  function parca(id) { return PARCA.find(function (x) { return x.id === id; }); }
  function tahmin(no) {
    var c2 = TAHMIN[no].map(parca), h = n("h1", "", "Hangisi daha geniş?"), d = n("p", "", "İkisini de aynı genişlikte çizdik. Gerçekte hangisi daha geniş?"), bas = n("header", "bas"), ik = n("div", "ikili"), alt = n("div", "altta"), olc = innerWidth >= 600 && innerHeight < 500 ? 0.6 : 1; kartiCiz = null; h.tabIndex = -1; d.setAttribute("role", "status");
    c2.forEach(function (p) { var c = p.c(), b = n("button"), s = svg(c[0], c[1], c[2], 1), e = n("em"); b.type = "button"; b.dataset.id = p.id; b.append(s, n("b", "", p.ad), n("span", "", p.alt), e); b.onclick = function () { sec(p); }; boyla(s, c, 118 * olc / c[0]); ik.append(b); });
    function boyla(s, c, k) { s.style.width = f(c[0] * k) + "px"; s.style.height = f(c[1] * k) + "px"; }
    function sec(p) {
      if (kok.classList.contains("belli")) return; kok.classList.add("belli"); var w = c2.map(function (x) { return x.c()[0]; }), buyuk = c2[w[0] > w[1] ? 0 : 1], son = no === TAHMIN.length - 1, t0 = performance.now(), ileri;
      ik.querySelectorAll("button").forEach(function (b, i) { var x = c2[i]; boyla(b.firstChild, x.c(), 146 * olc / Math.max(w[0], w[1])); b.querySelector("em").textContent = yaz(w[i]); b.setAttribute("aria-disabled", "true"); if (x === buyuk) b.classList.add("buyuk"); if (x === p) b.setAttribute("aria-pressed", "true"); });
      TINI.cal(p === buyuk ? "dogru" : "yanlis"); d.replaceChildren(n("b", "", p === buyuk ? "Evet, " + buyuk.ad + ". " : "Hayır, " + buyuk.ad + " daha geniş. "), "Şimdi birbirine oranları doğru.");
      ileri = dugme(son ? "Gerçek boylarını gör" : "Sıradaki", function () { if (performance.now() - t0 < 500) return; if (son) { secili = TAHMIN[no].slice(); gec(); } else tahmin(no + 1); }, "bak"); alt.replaceChildren(ileri); ileri.focus({ preventScroll: true });
    }
    bas.append(h, d); alt.append(dugme("Tahmini geç", gec, "ikinci")); kok.className = "tahminde"; kok.replaceChildren(KAYIT.ust("gercek-boy.html", "index.html"), bas, ik, alt); scrollTo(0, 0); h.focus({ preventScroll: true });
  }
  function gec() { try { localStorage.setItem("ep-boy-tahmin", "1"); } catch (x) { /* saklanamazsa yine sorulur */ } if (S) tepsi(); else ayar(); }

  function ayar() {
    var h = n("h1", "", "Kartını ekrana koy"), p = n("p", "", "Banka ya da öğrenci kartı olur. Yalnız boyu için: hiçbir bilgi istenmez, kamera açılmaz."), k = S ? S.k : matchMedia("(pointer:coarse)").matches ? 6 : 4.4, kart = n("div", "kartyeri"), alan = n("div", "kartalan"), kum = n("div", "kumanda"), s = n("input"), yaziS = n("span", "", "Kenarlar karta tam otursun"), az = n("button", "yuvarlak", "−"), cok = n("button", "yuvarlak", "+");
    h.tabIndex = -1; s.type = "range"; s.min = EN_AZ; s.max = EN_COK; s.step = 0.01; s.value = k; s.setAttribute("aria-label", "Kart boyu"); az.type = cok.type = "button"; az.setAttribute("aria-label", "Küçült"); cok.setAttribute("aria-label", "Büyüt"); kart.append(yaziS);
    function kur() { var dikey = innerWidth < 600; k = Math.max(EN_AZ, Math.min(EN_COK, k)); kart.style.width = (dikey ? KART[1] : KART[0]) * k + "px"; kart.style.height = (dikey ? KART[0] : KART[1]) * k + "px"; kart.style.borderRadius = 3.18 * k + "px"; s.value = k; s.setAttribute("aria-valuetext", "Kart " + Math.round(KART[0] * k) + " piksel uzunlukta"); }
    s.oninput = function () { k = +s.value; kur(); }; az.onclick = function () { k -= 0.02; kur(); }; cok.onclick = function () { k += 0.02; kur(); };
    var satir = n("div", "satir"), tamam = dugme("Tam oturdu", function () { S = { k: k, d: devicePixelRatio, p: oran() }; try { localStorage.setItem("ep-boy", JSON.stringify(S)); } catch (x) { /* saklanamazsa bu açılışta geçerli kalır */ } tepsi(); }, "bak"); satir.append(az, s, cok); kum.append(satir, tamam); alan.append(kart); var bas = n("header", "bas"); bas.append(h, p);
    kok.className = "ayarda"; kok.replaceChildren(KAYIT.ust("gercek-boy.html", "index.html"), bas, alan, kum); kur(); kartiCiz = kur; scrollTo(0, 0); h.focus({ preventScroll: true });
  }
  function cetvel(k) { var mm = 60, i, s = dik(0, 0, mm, 9, "#fbbf24"); for (i = 0; i <= mm; i++) s += dik(Math.min(mm - 0.2, Math.max(0, i - 0.1)), 0, 0.2, i % 10 ? i % 5 ? 2 : 3 : 4, "#12110f"); for (i = 1; i < 6; i++) s += '<text x="' + i * 10 + '" y="7.8" font-size="3.4" font-weight="600" text-anchor="middle" fill="#12110f">' + i + "</text>"; return svg(mm, 9, s, k); }
  function tepsi() {
    kartiCiz = null;
    var h = n("h1", "", "Gerçek boyutunda"), bas = n("header", "bas"), yan = n("section", "yan"), l = n("ul", "tepsi"), uy = n("p", "uyari"), y = dugme("Kartla ayarla", ayar, "ikinci"); h.tabIndex = -1; yan.setAttribute("aria-label", "Yan yana"); uy.setAttribute("role", "status");
    PARCA.forEach(function (p) { var li = n("li"), b = n("button"), c = p.c(); b.type = "button"; b.dataset.id = p.id; b.append(svg(c[0], c[1], c[2], S.k), n("b", "", p.ad), n("span", "", p.alt)); b.onclick = function () { var i = secili.indexOf(p.id); if (i >= 0) secili.splice(i, 1); else { secili.push(p.id); if (secili.length > 2) secili.shift(); } yanYana(); }; li.append(b); l.append(li); });
    if (!secili.length) secili = ["civata", "rulman"]; bas.append(h, n("p", "", "Elindeki parçayı üstüne koy; parçan yoksa parmağınla ya da bir madeni parayla karşılaştır. İki parça seç, yan yana gelsin."), y, " ", dugme("Tahmin et", function () { tahmin(0); }, "ikinci")); kok.className = "tepside"; kok.replaceChildren(KAYIT.ust("gercek-boy.html", "index.html"), uy, bas, l, yan); yanYana(); denetle(); scrollTo(0, 0); h.focus({ preventScroll: true });
  }
  function yanYana() {
    var yan = kok.querySelector(".yan"), raf = n("div", "raf"), bilgi = n("div", "bilgi"); secili.forEach(function (id) {
      var p = PARCA.find(function (x) { return x.id === id; }), c = p.c(), d = n("div"), a = n("a", "", "Kaynak"), u = n("dl"); raf.append(svg(c[0], c[1], c[2], S.k)); p.o.forEach(function (o) { var q = n("div"); q.append(n("dt", "", o[0]), n("dd", "", yaz(o[1]) + (o[2] ? " (" + o[2] + "\u00a0inç)" : ""))); u.append(q); });
      a.href = p.k[1]; a.target = "_blank"; a.rel = "noopener"; a.title = p.k[0]; a.setAttribute("aria-label", "Kaynak: " + p.k[0]); d.append(n("b", "", p.ad + ", " + p.alt), u, a); bilgi.append(d);
    });
    bilgi.append(n("p", "", secili.length ? "Yazan ölçüler kaynaktan gelir, kalan ayrıntılar şematiktir." : "Bir parça seç.")); var alt = n("div", "zemin"); alt.append(cetvel(S.k)); yan.replaceChildren(raf, alt, bilgi); Array.prototype.forEach.call(kok.querySelectorAll(".tepsi button"), function (b) { b.setAttribute("aria-pressed", String(secili.indexOf(b.dataset.id) >= 0)); });
  }
  function denetle() { var u = kok.querySelector(".uyari"), b; if (!u || !S) return; b = kaydi(S, devicePixelRatio, oran(), apple, buyutme()); if (b === !!u.textContent) return; u.replaceChildren(); if (b) u.append("Yakınlaştırma ya da ekran değişti, boylar artık doğru değil. ", dugme("Yeniden ayarla", ayar)); }
  addEventListener("resize", function () { if (kartiCiz) kartiCiz(); denetle(); }); if (window.visualViewport) visualViewport.addEventListener("resize", denetle);
  /* pencere boyu değişmeden yalnız ekran çözünürlüğü de değişebilir (başka monitör) */
  (function dinle() { matchMedia("(resolution:" + devicePixelRatio + "dppx)").addEventListener("change", function () { denetle(); dinle(); }, { once: true }); })();
  window.BOY_DENEME = { tahmin: tahmin, ayar: ayar }; var gordu; try { gordu = localStorage.getItem("ep-boy-tahmin"); } catch (x) { gordu = null; } if (!gordu) tahmin(0); else if (S) tepsi(); else ayar();
})();
