/* Ders: tek model, kısa adımlar. Tahmin et, dene, kuralı gör, kanıtla. Metinler ders/<alan>.js, modeller ders/sahne-<alan>.js içinde.
   Adım türleri: tahmin, dene, bul, sirala, kural, soru (havuzdan), cep. Biçimin tamamı ders/BICIM.md'de. */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var O = window.OYUN, S = window.SAHNELIK, FRC = window.FRC, K = KAYIT.K, el = document.getElementById("ders"), kok = document.documentElement, az = EP.calm;
  var ILKHAL = ["pm00l06/3", "sc00l05/3", "r08l05/4", "r08l05/5", "r08l05/8"]; /* modelin bilerek ilk hâline döndüğü adımlar */
  /* 29 Aralık'tan önceki yarım kayıt: bu derslerde ilk adımların sırası değişti. 2. adımda (ya da yazılı adıma kadar) kalmışsa baştan açılır. Yeni kayıtta çözümlerin yanında s durur; 11. turda sırası değişenler ESKI2'de, s: 2. */
  var ESKI = {}; "m02l01 m01l02:3 m02l04 m05l04 m04l03 m03l03 m11l02:3 m07l04:3 m08l01 m09l02 m09l05 m12l02:3 c00l04 c01l03 c06l02:4 c07l01 c09l01 c11l03 e01l03 e02l03 e06l01:3 e03l01 m13l02 e10l05 r09l02 sc00l02:3 sc00l03 sc01l02 sc01l04 pm01l02 pm02l01 ph02l01 pt01l01 pt02l03 po00l05 po02l03 pa01l04".split(" ").forEach(function (x) { x = x.split(":"); ESKI[x[0]] = +x[1] || 2; });
  var ESKI2 = { ph01l01: 2, ph02l04: 2, pa03l02: 4, pa03l03: 4, pm01l01: 4 };
  var EKLI = { pt00l05: 5, m08l02: 5 }; /* bu sıraya sonradan adım eklendi: eski toplamla kaydedilen yer bir ileri kayar */
  function eskiYer(id, y) { if (EKLI[id] && y[1] < L.a.length) { if (y[0] >= EKLI[id]) y[0]++; y[1] = L.a.length; } var s = y[3] && y[3].s; if (s && !(s < 2 && ESKI2[id])) return; if (y[0] <= Math.max(s ? 0 : ESKI[id] || 0, ESKI2[id] || 0)) y[0] = 1; y[3] = { s: 2 }; }
  var canli = null, D = {}, a = null, L = null, no = -1, bitti = {}, sahne = null, sayac = 0;
  window.DERS = function (id, d) { D[id] = d; };
  var AD = { tahmin: "Tahmin et", dene: "Dene", bul: "Bul", sirala: "Sırala", kural: "Kural", soru: "Kanıtla", cep: "Cebinde kalsın" };
  var CIZGI = { sol: "M15 5l-7 7 7 7", kapat: "M6 6l12 12M18 6L6 18", tik: "M5 12.5l4.5 4.5L19 7.5", carpi: "M7 7l10 10M17 7L7 17", ses: "M4 9.500v5h3.500l5 4v-13l-5 4zM16 9a4.500 4.500 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11" };
  var SIM = { tezgah: "Tezgâh", kesit: "İçeri yolculuk", ariza: "Arıza avı", saha: "Ayarla ve sür", cizgi: "Çizgiyle yönet", aktarma: "Aktarma atölyesi", yapi: "Kır ve güçlendir", atis: "Atış poligonu", otonom: "Otonom kur", sezon: "Sezon", cekis: "Çekiş pisti", son10: "Son 10 saniye", pid: "PID sensin" };

  function e(t, o) { var p = t.split("."), n = document.createElement(p[0]), i; n.className = p.slice(1).join(" "); for (i in o) if (i === "ac") n.onclick = o[i]; else if (o[i] != null && o[i] !== false) n.setAttribute(i, o[i] === true ? "" : o[i]); for (i = 2; i < arguments.length; i++) if (arguments[i] != null) n.append.apply(n, [].concat(arguments[i])); return n; }
  function simge(d) { var s = document.createElement("span"); s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + CIZGI[d] + '"/></svg>'; return s.firstChild; }
  function q(s) { return el.querySelector(s); }
  function yazi(v, h) { return (+v).toLocaleString("tr", { minimumFractionDigits: h || 0, maximumFractionDigits: h || 0 }); }
  function bul(id) { for (var y of O.yollar) for (var u of y.u) for (var d of u.d) if (d.id === id) return { y: y, u: u, d: d }; }
  function betik(ad, f) { var s = document.createElement("script"); s.src = ad; s.onload = f; s.onerror = f; document.head.append(s); }

  /* ---------- dinle: tarayıcının kendi Türkçe sesi; yoksa düğme hiç çıkmaz ---------- */
  var KONUS = window.speechSynthesis, soz = null, OKU = { "dev/dk": "devir bölü dakika", "m/s": "metre bölü saniye", sn: "saniye", dk: "dakika", cm: "santimetre", mm: "milimetre" };
  function trSes() { var l = KONUS && window.SpeechSynthesisUtterance ? KONUS.getVoices().filter(function (s) { return /^tr\b|^tr_/i.test(s.lang); }) : []; return l.find(function (s) { return s.localService; }) || l[0]; } /* çevrimdışı ses önde */
  function sus() { if (!soz) return; soz = null; KONUS.cancel(); var b = q(".dinle"); if (b) dinleYaz(b, false); }
  function dinleYaz(b, acik) { b.setAttribute("aria-label", acik ? "Sustur" : "Dinle"); b.title = acik ? "Sustur" : "Dinle"; b.classList.toggle("acik", acik); }
  function dinleKoy() { var f = q(".altta"); if (!f || q(".dinle") || !trSes()) return; var b = e("button.yuvarlak.once.dinle", { type: "button", ac: function () {
      if (soz) return sus(); var d = L.a[no], u = new SpeechSynthesisUtterance((/[.?!…]$/.test(d.h) || !d.t ? d.h : d.h + ".") + (d.t ? " " + d.t : "")); u.text = u.text.replace(/(\d)\s?(dev\/dk|m\/s|sn|dk|cm|mm)(?![\wçğıöşü²³])/g, function (_, s, b) { return s + " " + OKU[b]; });
      u.voice = trSes(); u.lang = "tr-TR"; u.onend = u.onerror = function () { if (soz === u) { soz = null; dinleYaz(b, false); } }; soz = u; KONUS.speak(u); dinleYaz(b, true); } }, simge("ses")); dinleYaz(b, false); sonra.after(b); }
  if (KONUS) { KONUS.onvoiceschanged = dinleKoy; addEventListener("pagehide", sus); } /* ses listesi sonradan gelebilir */

  /* ---------- terimler: derste ilk geçen zor terime dokununca sözlükteki ilk cümlesi açılır ---------- */
  var ZOR = "encoder torque flywheel sketch friction bearing mentor pivot pulley roller extrude timing-belt sprocket load-path bracket origin tube pattern fastened-mate caliper tolerance section-view current voltage resistance internal-resistance current-limit elevator intake shooter threshold game-piece belt shaft sensor feedback hysteresis state-machine timeout gear-ratio odometry alumni-network bumper alliance pit".split(" ");
  var TERIMSIZ = ["c01l01/2", "c03l01/4", "e06l05/5", "m12l03/3", "pm00l05/3", "pt00l01/1", "r00l01/3", "sc00l04/1", "sc00l04/5"], TERIM = null; /* açıklaması cevabı veren ya da sözcüğün başka anlama geldiği adımlar */
  function terimleriKur() {
    var H = "[^a-zçğıöşüâîû0-9]", EK = "(?:[’']?(?:l[ae]r)?(?:[ıiuü]m[ıiuü]z|[ıiuü]n[ıiuü]z|s?[ıiuü]|[ıiuü]m|[ıiuü]n)?(?:n?[ıiuü]n|[yn]?[ıiuüae]|n?[dt][ae](?:n|ki)?|y?l[ae])?(?:[dt][ıiuü]r)?)", SON = { p: "[pb]", "ç": "[çc]", t: "[td]", k: "[kğ]" };
    return O.sozluk.filter(function (x) { return ZOR.indexOf(x.id) >= 0; }).map(function (x) { var s = x.tr.toLocaleLowerCase("tr").replace(/\s*\(.*\)/, ""), k = s.length > 3 && s.slice(-1), w = (SON[k] ? s.slice(0, -1) + SON[k] : s).replace(/ /g, "[ \u00a0]") + EK; return { id: x.id, kok: s.split(" ")[0].slice(0, -1), u: s.length, t: /^.*?[.!?](?=\s|$)/.exec(x.t + " ")[0],
      r: new RegExp("(^|" + H + ")(" + w + ")(?=" + H + "|$)"), kendi: new RegExp("(?:^|[.:?!] )(?:[^ ,.]+ )?" + s + "(?: ?\\([^)]*\\))?(?:,| =)|\\(" + w + "\\)|" + w + " (?:denir|demek)") }; }).sort(function (x, y) { return y.u - x.u; });
  }
  function terimler() { /* adımda en çok bir, derste her terim bir kez; metnin kendisi açıklıyorsa hiç */
    TERIM = TERIM || terimleriKur(); var gor = {};
    L.a.forEach(function (d, i) {
      if (d.tur === "soru" || d.tur === "cep" || TERIMSIZ.indexOf(L.id + "/" + (i + 1)) >= 0) return;
      ["h", "t"].forEach(function (y) { var m = (bagla(d[y]) || "").toLocaleLowerCase("tr"), tam = m;
        TERIM.forEach(function (x) { var b; if (tam.indexOf(x.kok) < 0) return; if (x.kendi.test(tam)) gor[x.id] = 1; while ((b = x.r.exec(m))) { var k = b.index + b[1].length; m = m.slice(0, k) + "#".repeat(b[2].length) + m.slice(k + b[2].length); if (!gor[x.id] && (!d.terim || d.terim.y === y && k < d.terim.k)) d.terim = { y: y, k: k, n: b[2].length, x: x }; } }); });
      if (d.terim) { if (gor[d.terim.x.id]) delete d.terim; else gor[d.terim.x.id] = 1; }
    });
  }
  function terimli(d, y) {
    var s = bagla(d[y]), m = d.terim; if (!m || m.y !== y) return s;
    return [s.slice(0, m.k), e("button.terim", { type: "button", "aria-expanded": "false", ac: function () { var p = q(".tanim"), acik = !p.textContent; p.textContent = acik ? m.x.t : ""; this.setAttribute("aria-expanded", acik); S.yenidenOlc && S.yenidenOlc(); } }, s.slice(m.k, m.k + m.n)), s.slice(m.k + m.n)];
  }

  /* ---------- adımlar ---------- */
  var ADIM = {
    tahmin: function (d, g) {
      var ok = -1; d.o.forEach(function (o, i) { g.append(sik(o, function () { if (ok >= 0) return; ok = i; kilitle(g); isaretle(g.children[d.d], "iyi"); if (i !== d.d) isaretle(g.children[i], "kotu"); TINI.cal(i === d.d ? "dogru" : "sec"); if (d.sonra) git3b(d.sonra); if (d.ayar) for (var k in d.ayar) S.ayar(k, d.ayar[k]);
        soyle(i === d.d ? "Tahminin tuttu." : "Tutmadı, iyi ki denedin.", d.n, i !== d.d && d.o[d.d]); gecti(); })); });
    },
    dene: function (d, g) {
      if (kok.classList.contains("duz")) return d.duz ? disliler(d, g) : soyle("", "Bu adım 3B modelle yapılır, bu tarayıcı onu açamadı. Geçebilirsin; yapılmış sayılmaz.");
      var bas = S.an(), iz = Object.entries(d.basla || {}), basili = false, basim = 0, h = d.hedef, dokundu = 0, sure = 0, tamam = !h, kol = {}, tus = []; if (tamam) gecti();
      /* çözen hamleler sırayla: seçenekler hep (biriken seçimler için), sürgü ve tutamak yalnız son değeriyle */
      function izle(id, v, hep) { if (tamam && !basili) canli = null; if (!hep) iz = iz.filter(function (x, i) { return i < basim || x[0] !== id; }); iz.push([id, v, S.an() - bas]); if (hep) basim = iz.length; } /* basımdan önceki ayar durur: ilk atış onunla yapıldı */
      function ayar(id, v, hep) { izle(id, v, hep); S.ayar(id, v); }
      function ver(id, v) { dokundu = performance.now(); ayar(id, v, true); if (kol[id]) kol[id](v); }
      (d.c || []).forEach(function (c) {
        if (c.dugme) { var sira = g.lastElementChild; if (!sira || !sira.classList.contains("baslar")) { sira = e("div.baslar"); g.append(sira); } var t = e("button.sik.bas", { type: "button", ac: function () { basili = true; TINI.cal("sec"); ver(c.id, c.v == null ? 1 : c.v); } }, c.dugme); tus.push([t, c.v]); sira.append(t); return; }
        if (c.sec) { var kap = e("div.sec", { role: "group", "aria-label": c.ad || "" }); c.sec.forEach(function (o) { kap.append(e("button", { type: "button", "aria-pressed": String(o[0] === c.ilk), ac: function () { TINI.cal("sec"); ver(c.id, o[0]); } }, o[1])); }); kol[c.id] = function (v) { c.sec.forEach(function (o, i) { kap.children[i].setAttribute("aria-pressed", o[0] === v); }); }; g.append(e("div.secim", {}, c.ad ? e("span", { "aria-hidden": "true" }, c.ad) : null, kap)); ayar(c.id, c.ilk, true); return; }
        var b = e("b"), s = e("input", { type: "range", min: c.min, max: c.max, step: c.adim || 1, value: c.ilk }), hane = (String(c.adim || 1).split(".")[1] || "").length;
        /* parmak sürgünün üstünden dikey geçerse sayfa kayar, değer değişmez; yatay çekmek ya da dokunup bırakmak ayarlar */
        var tut = null; function parmak() {
          s.onpointerdown = function (o) { tut = o.pointerType === "touch" ? { v: s.value, x: o.clientX, y: o.clientY } : null; };
          s.onpointermove = function (o) { if (!tut || tut.yatay || tut.dikey) return; var x = Math.abs(o.clientX - tut.x), y = Math.abs(o.clientY - tut.y); if (Math.max(x, y) < 6) return; if (x > y) { tut.yatay = 1; s.oninput(); } else { tut.dikey = 1; s.value = tut.v; } };
          s.onpointerup = function () { var t = tut; tut = null; if (t && t.dikey) s.value = t.v; else if (t && !t.yatay && s.value !== t.v) s.oninput(); };
          s.onpointercancel = function () { if (tut && !tut.yatay) s.value = tut.v; tut = null; };
        }
        function boya(v) { b.textContent = olcuYazi(v, hane, c.b); s.style.setProperty("--o", (v - c.min) / (c.max - c.min)); s.setAttribute("aria-valuetext", b.textContent); }
        s.oninput = function () { if (tut && !tut.yatay) { if (tut.dikey) s.value = tut.v; return; } dokundu = performance.now(); ayar(c.id, +s.value); boya(+s.value); }; parmak(); kol[c.id] = function (v) { s.value = v; boya(+s.value); }; boya(c.ilk); ayar(c.id, c.ilk); g.append(e("label.kay", {}, e("span", {}, c.ad + " ", b), s));
      });
      S.tutuldu = function (id, v) { dokundu = performance.now(); izle(id, v); if (kol[id]) kol[id](v); };
      var ana = e("div.olcu.ana"), olcu = e("div.olcu"), satir = {}; g.append(ana, olcu); if (S.deger()) g.classList.add("olculu");
      if (h) { if (h.k) { var p = q(".isaret") || e("p.isaret", {}, d.iste || "Olması gereken: " + hedefYazi(h)); q(".soz").append(p); } }
      var once = performance.now(), gecen = 0, ip = null, soz2 = "";
      S.olc = function () { var l = S.deger(); if (!l) return; var z = performance.now(), ham = (z - once) / 1000, dt = Math.min(0.1, ham); once = z;
        l.forEach(function (m) { if (m.secili) tus.forEach(function (t) { t[0].setAttribute("aria-pressed", m.secili.indexOf(t[1]) >= 0); }); /* aç kapa düğmeleri: seçilenleri sahne söyler */ var s = satir[m.k], hd = h && h.k === m.k; if (!s) { s = satir[m.k] = e("p" + (hd ? ".hedefli" : ""), {}, e("span", {}, m.ad), e("b")); if (hd) ana.append(s); else olcu.append(s); }
          if (hd && typeof m.v === "number" && !s.children[2]) s.append(e("i.olcek", {}, e("i.bolge"), e("i.ibre"))); /* ölçü sonradan sayıya dönebilir */
          var t = typeof m.v === "string" ? m.v : olcuYazi(m.v, m.h, m.b); if (s.firstChild.textContent !== m.ad) s.firstChild.textContent = m.ad; if (s.dataset.t !== t) { s.dataset.t = t; s.children[1].textContent = t; }
          if (hd && typeof m.v === "number") { var A = h.olcek ? h.olcek[0] : m.en, B = h.olcek ? h.olcek[1] : m.cok, f = function (v) { return Math.max(0, Math.min(1, (v - A) / (B - A))); }, x = f(h.en == null ? A : h.en), y = f(h.cok == null ? B : h.cok), c = s.children[2]; c.style.setProperty("--a", x); c.style.setProperty("--b", y); c.style.setProperty("--v", f(m.v).toFixed(4)); }
          if (hd && !tamam) { var icinde = oldu(h, l); sure = dokundu && icinde ? sure + dt : 0; if (sure > (h.sure || 0.45)) { tamam = true; var son = S.oku(); L.coz[no] = iz.length > 60 ? 0 : basili ? { iz: iz, t: S.an() - bas } : iz.filter(function (x) { return !(x[0] in son); }).map(function (x) { return x.slice(0, 2); }).concat(Object.entries(son)); canli = no + sahne.join(); s.classList.add("oldu"); TINI.cal("hedef"); var i = q(".ipucu"), n = q(".neden").style; n.transition = "none"; n.maxHeight = (i ? i.offsetHeight : 0) + "px"; if (i) i.remove(); soyle("Oldu.", d.n); gecti(); q(".neden").offsetHeight; n.transition = n.maxHeight = ""; /* sonuç, ipucunun yerinden açılır; ekran zıplamaz */ } } });
        /* yanlış değerde nedeni: d.yanlis = [[kumanda, bu değere kadar, söz], ...]; sahne de ölçüsüne uyari: "söz" koyabilir */
        var uy = (l.find(function (x) { return x.uyari; }) || {}).uyari || ""; if ((d.yanlis || uy || soz2) && !tamam && dokundu) { var y = z - dokundu > 400 && !oldu(h, l) && (d.yanlis || []).find(function (x) { var v = iz.filter(function (k) { return k[0] === x[0]; }).pop(); return v && v[1] <= x[1]; }), t = y ? y[2] : z - dokundu > 400 ? uy : ""; if (t !== soz2) { soz2 = t; if (t) soyle("", t); else q(".neden").textContent = ""; } }
        /* takılan öğrenci: kumandaya dokunduktan 20 saniye sonra, eli durunca ipucu kendiliğinden gelir */
        if (!ip || tamam || !dokundu || !ip.parentNode) return; gecen += Math.min(1, ham); if (gecen < 20 || z - dokundu < 800) return; ipAc(); };
      if (d.ip && h) { ip = e("button.ipucu", { type: "button", ac: ipAc }, "İpucu"); g.append(ip); } S.olc();
      function ipAc() { var p = e("p.ipucu", { role: "status" }, d.ip), y = q(".yazi"); ip.replaceWith(p); var t = p.getBoundingClientRect().bottom - y.getBoundingClientRect().bottom + 8; if (t > 0) y.scrollBy({ top: t, behavior: az ? "auto" : "smooth" }); }
    },
    bul: function (d, g) {
      var son = false; function sec(k, yan, dolu) { if (son) return; k = (yan || []).find(function (x) { return x && [].concat(d.p).indexOf(x) >= 0; }) || k; S.temizle(); if (!k) { ort(); return soyle("", (dolu ? "Bu, sorulan parça değil. Başka bir yerine dokun." : "Burası boş. Modelin üstüne dokun.") + cok()); } if (k === d.p || [].concat(d.p).indexOf(k) >= 0) { son = true; TINI.cal("dogru"); S.secildi = null; [].concat(d.p).forEach(function (p) { S.vurgula(p, 0xfbbf24); }); soyle("Buldun.", d.n); gecti(); liste.remove(); } else { TINI.cal("yanlis"); S.vurgula(k, 0x12110f); ort(); soyle("", (adi(d, k) ? "Bu " + adi(d, k) + ". " : "Bu, sorulan parça değil. ") + "Bir daha bak." + cok()); } }
      var yanlis = 0; function cok() { return ++yanlis > 1 ? " İstersen listeden seç." : ""; }
      function ort() { if (d.soluk) [].concat(d.p).forEach(function (p) { S.vurgula(p, 0xbab6b2); }); } ort(); /* cevap zaten renkliyse bulunana dek gri dursun */
      S.secildi = sec; var liste = e("details.liste", {}, e("summary", {}, "Listeden seç"), (S.parcalar ? S.parcalar() : Object.keys(d.ad || {})).filter(function (k) { return d.ad && d.ad[k]; }).map(function (k) { return sik(d.ad[k].charAt(0).toLocaleUpperCase("tr") + d.ad[k].slice(1), function () { sec(k); }); })); g.append(liste); if (kok.classList.contains("duz")) liste.open = true;
    },
    sirala: function (d, g) { sirala(d.o, function (ok) { TINI.cal(ok ? "dogru" : "yanlis"); soyle(ok ? "Sıra doğru." : "Olmadı. Doğru sıra bu; ✕ olanları başka yere koydun.", d.n, !ok && d.o.join(", ")); gecti(); }, g); },
    kural: function (d, g) {
      if (d.sayi) g.append(e("div.sayilar", {}, d.sayi.map(function (x) { return e("p", {}, e("b", {}, x[0]), e("span", {}, x[1])); })));
      if (d.kiyas) g.append(e("div.kiyas", {}, d.kiyas.map(function (x) { return e("p", {}, e("b", {}, x[0]), e("span", {}, x[1])); }))); gecti();
    },
    soru: function (d, g) {
      var s = d.q; if (s.soz) q(".soz").append(KAYIT.balon(s.soz)); function son(ok) { var duzeldi = false; if (L.cevap[s.id] == null) { L.cevap[s.id] = ok; KAYIT.cevap(s.id, ok, false, true); yerYaz(); } else if (ok && !L.cevap[s.id]) { L.duzelt[s.id] = 1; duzeldi = true; } /* ilk cevap sayılır */ TINI.cal(duzeldi ? "duzelt" : ok ? "dogru" : "yanlis"); soyle(duzeldi ? "Şimdi doğru." : ok ? "Doğru." : "Bu sefer olmadı." + (s.sira ? " Doğru sıra bu; ✕ olanları başka yere koydun." : ""), (duzeldi ? "İlk denemede kaçırdın" + (K.tekrar.indexOf(s.id) >= 0 ? ", tekrar listende. " : ". ") : "") + s.n, !ok && s.sayi == null && (s.sira ? s.sira.join(", ") : s.o[s.d])); gecti(); }
      if (s.sayi != null) { var kutu = e("input", { type: "text", inputmode: "decimal", autocomplete: "off", "aria-label": "Cevabın", placeholder: "Sayı yaz" }), f = e("form.sayi", {}, kutu, e("button.dugme", {}, "Kontrol et")); g.append(f);
        f.onsubmit = function (o) { o.preventDefault(); var ok = KAYIT.sayiMi(kutu.value.trim(), s.sayi, s.pay); if (ok === null) { kutu.focus(); return soyle("", "Yalnız sayı yaz."); } kutu.disabled = true; f.lastChild.remove(); f.classList.add(ok ? "iyi" : "kotu"); if (!ok) f.append(e("b", {}, "Doğrusu " + s.sayi.toLocaleString("tr"))); son(ok); }; }
      else if (s.sira) sirala(s.sira, son, g, s.o);
      else s.o.forEach(function (o, i) { g.append(sik(o, function () { kilitle(g); isaretle(g.children[s.d], "iyi"); if (i !== s.d) isaretle(g.children[i], "kotu"); son(i === s.d); })); });
    },
    cep: function (d, g) {
      if (!K.ders[a.d.id]) { yerYaz(); cevaplar(K.yer[a.d.id]); } /* başka sekmede verilen cevap boş sayılmasın */
      var c = Object.keys(L.cevap), ilk = !K.ders[a.d.id], once = a.u.d.every(function (x) { return x.ek || K.ders[x.id]; });
      if (ilk && L.soru && !c.length) { g.append(e("p.skor", {}, "Soruları şimdilik geçtin. Birini bile cevaplayınca ders biter; yanlış yapman sorun değil.")); sonra.textContent = "Soruları şimdi çöz"; sonra.classList.add("hazir"); sonra.onclick = function () { goster(ilkSoru(), -1); }; return; }
      KAYIT.bitir(a, ilk && sorular().filter(function (i) { return L.cevap[i] == null; })); var hepsi = a.u.d.every(function (x) { return x.ek || K.ders[x.id]; }), s = SIRADA.simdi(), sd = s.tur !== "ders" && KAYIT.sonraki(); if (ilk) TINI.cal(hepsi && !once ? "parca" : "bitti");
      var iyi = c.filter(function (i) { return L.cevap[i]; }).length, bos = L.soru - c.length, dz = Object.keys(L.duzelt).length; if (c.length) g.append(e("p.skor", {}, (dz ? "İlk cevabında " : "") + (iyi === L.soru ? L.soru + " sorunun hepsi doğru." : L.soru + " sorudan " + iyi + " doğru" + (bos ? ", " + bos + " boş." : ".")) + (dz ? " " + dz + " yanlışını sonra düzelttin." : "") + (c.length > iyi || ilk && bos ? " " + (c.length > iyi ? ilk && bos ? "Yanlışlar ve boşlar" : "Yanlışlar" : "Boşlar") + " Tekrar’da bekliyor." : "")));
      if (kok.classList.contains("duz") && L.a.some(function (x, i) { return x.tur === "dene" && !bitti[i] && L.coz[i] == null; })) g.append(e("p.skor", {}, "3B model açılmadığı için bazı deneme adımları yapılmadı."));
      g.append(KAYIT.cekmece(a.u, ilk && a.d.id, hepsi)); if (ilk && hepsi && !once) g.append(e("a.odul", { href: "index.html#alan/" + a.y.id + "/" + a.u.id }, e("b", {}, "Örtü kalktı"), e("span", {}, a.u.ad + " salonda seni bekliyor")));
      var is = hepsi && KAYIT.elinle(a.u); if (is) g.append(is);
      if (d.git && d.git[0] !== s.adres) g.append(e("a.odul", { href: d.git[0] }, e("b", {}, d.git[1]), e("span", {}, d.git[2])));
      if (d.sim && SIM[d.sim] && s.adres.indexOf("sim/" + d.sim + "/")) g.append(e("a.odul", { href: "sim/" + d.sim + "/index.html" }, e("b", {}, SIM[d.sim]), e("span", {}, "Öğrendiğini simülasyonda dene"))); gecti();
      if (ilk && (!KAYIT.K.rol || KAYIT.K.rol === "tur") && window.ROLLER && O.rota.indexOf(a.d.id) >= 0 && O.rota.every(function (i) { return K.ders[i]; })) g.append(e("p.nicin", {}, e("b", {}, "Başlangıç turunu bitirdin. "), "Takımda ne yapmak istersin? Dersler ona göre gelsin; sonra Dersler sayfasından değiştirebilirsin."), e("div.rolsec", {}, ROLLER.map(function (r) { return e("button", { type: "button", ac: function () { K.rol = r.id; KAYIT.yaz(); var h = SIRADA.simdi().adres; SIRADA.git(h); location.href = h.replace(/^#/, "index.html#"); } }, r.ad); })));
      g.append(e("p.nicin", {}, e("b", {}, "Sıradaki: " + s.ad + (/[?!.…]$/.test(s.ad) ? " " : ". ")), s.neden + (s.tur === "ders" ? "" : " Bugünlük burada da bırakabilirsin.")));
      if (sd) g.append(e("a.bilen", { href: sd.d.adres }, "Ya da derse geç: " + sd.d.ad));
      g.append(KAYIT.sorun(function () { return a.d.ad + " (" + a.d.id + ")"; }));
      sonra.textContent = "Sıradaki: " + s.ad; sonra.onclick = function () { SIRADA.git(s.adres); location.href = s.adres.replace(/^#/, "index.html#"); };
    }
  };
  /* 3B açılmazsa dişli adımının çizimi: her basışta küçük dişli bir tur, üç kat büyüğü üçte bir tur döner */
  function disliler(d, g) {
    var n = 0, olcu = e("p.skor", { role: "status" }), b = e("button.sik.bas", { type: "button", ac: function () { n++; ciz(); TINI.cal(n === d.duz.tur ? "hedef" : "sec"); if (n === d.duz.tur) { b.disabled = true; L.coz[no] = 0; /* yapıldı, 3B modele verilecek değeri yok */ soyle("Oldu.", d.n); gecti(); } } }, "Bir tur çevir"), k = q(".bosluk");
    function yol(z, r) { var s = ""; for (var i = 0; i < z * 4; i++) { var a = (Math.floor(i / 4) + [-0.3, -0.14, 0.14, 0.3][i % 4]) / z * 2 * Math.PI, m = i % 4 === 1 || i % 4 === 2 ? r + 5 : r - 6; s += (i ? "L" : "M") + (m * Math.cos(a)).toFixed(2) + " " + (m * Math.sin(a)).toFixed(2); } return s + "Z"; }
    k.innerHTML = '<svg class="disliler" viewBox="0 0 270 200" aria-hidden="true"><g transform="translate(42 100)"><g class="d"><path fill="#fbbf24" d="' + yol(10, 30) + '"/><circle cx="17" r="5" fill="#12110f"/></g></g><g transform="translate(162 100) rotate(6)"><g class="d"><path fill="currentColor" d="' + yol(30, 90) + '"/><circle cx="-70" r="7" fill="#fbbf24"/></g></g></svg>';
    function ciz() { var l = k.querySelectorAll(".d"); l[0].style.transform = "rotate(" + 360 * n + "deg)"; l[1].style.transform = "rotate(" + -120 * n + "deg)"; olcu.textContent = "Küçük dişli " + n + " tur, büyük dişli " + yazi(n / 3, n % 3 ? 2 : 0) + " tur döndü."; }
    q("h1").textContent = d.duz.h; q(".soz p").textContent = d.duz.t; g.append(b, olcu); ciz();
  }
  function oldu(h, l) { return [h].concat(h.ve || []).every(function (y) { return l.some(function (x) { return x.k === y.k && tutar(y, x.v); }); }); }
  function tutar(h, v) { return typeof v === "string" ? v === h.v : (h.en == null || v >= h.en) && (h.cok == null || v <= h.cok); }
  /* derste cevaplananlar ve kalınan adım kayda geçer; son adımda hepsi boşsa ilk soruya dönülür */
  function sorular() { return L.a.filter(function (x) { return x.tur === "soru"; }).map(function (x) { return x.q.id; }); }
  function cevaplar(y) { var s = sorular(); if (y && y[2].length === s.length) s.forEach(function (k, i) { if (y[2][i] !== "x") L.cevap[k] = y[2][i] === "1"; }); }
  function ilkSoru() { return L.a.findIndex(function (x) { return x.tur === "soru"; }); }
  function yerYaz(basa) { var son = no === L.a.length - 1; KAYIT.birak(L.id, (son ? ilkSoru() : no) + 1, L.a.length, sorular().map(function (i) { return L.cevap[i] == null ? "x" : +L.cevap[i]; }).join(""), son || basa, L.coz, basa); }
  function olcuYazi(v, h, b) { return b === "%" ? yuzde(yazi(v, h)) : yazi(v, h) + birim(b); }
  function yuzde(y) { return y.replace(/\d/, "%$&"); } /* eksi işareti yüzdenin önünde kalır */
  var BIRIM = { s: "sn", "devir/dk": "dev/dk" };
  function birim(b) { b = BIRIM[b] || b; return !b ? "" : /^[°.]/.test(b) ? b : "\u00a0" + b; }
  function bagla(y) { return y && y.replace(/(\d°?)[-–](?=\d)/g, "$1–\u2060").replace(/(\d) (?=(?:[VAWNLs%°Ω]|mΩ|Nm|N·m|kg|cm|mm|m|sn|psi|AWG|dk|dev\/dk)(?![a-zçğıöşü]))/g, "$1\u00a0"); }
  function hedefYazi(h) { if (h.b === "%" && h.v == null) return yuzde(hedefYazi(Object.assign({}, h, { b: "" }))); var b = birim(h.b), t = h.h || 0; return h.v != null ? h.v : h.en != null && (h.en === h.cok || h.en === -h.cok) ? yazi((h.en + h.cok) / 2, h.en === h.cok ? t : 0) + b : h.en != null && h.cok != null ? yazi(h.en, t) + " – " + yazi(h.cok, t) + b : h.en != null ? "en az " + yazi(h.en, t) + b : "en çok " + yazi(h.cok, t) + b; }
  function sik(o, f) { return e("button.sik", { type: "button", ac: f }, e("span", {}, o)); }
  function kilitle(g) { g.querySelectorAll(".sik").forEach(function (b) { b.disabled = true; }); }
  function isaretle(b, c) { b.classList.add(c); b.append(simge(c === "iyi" ? "tik" : "carpi")); }
  function sirala(dogru, son, g, karisik) {
    var l = karisik || dogru.slice().sort(function (x, y) { return (x + "a").length * 7 % 5 - (y + "a").length * 7 % 5 || x.localeCompare(y, "tr"); }), sec = []; if (l.join() === dogru.join()) l = l.slice(1).concat(l[0]);
    l.forEach(function (o) { var b = sik(o, function () { var i = sec.indexOf(o); if (i < 0) sec.push(o); else sec.splice(i); boya(); if (sec.length === dogru.length) { var ok = sec.join("|") === dogru.join("|"); kilitle(g); g.querySelectorAll(".sik").forEach(function (x) { var n = dogru.indexOf(x.dataset.o); x.querySelector("i").textContent = n + 1; var iyi = sec[n] === x.dataset.o; isaretle(x, iyi ? "iyi" : "kotu"); x.append(e("span.sr", {}, iyi ? ", yeri doğru" : ", yanlış sıraya koydun")); x.style.order = n; }); son(ok); } else TINI.cal("sec"); }); b.dataset.o = o; b.prepend(e("i")); b.classList.add("sirali"); g.append(b); });
    function boya() { g.querySelectorAll(".sirali").forEach(function (b) { var i = sec.indexOf(b.dataset.o); b.firstChild.textContent = i < 0 ? "" : i + 1; b.classList.toggle("secik", i >= 0); }); }
  }

  /* ---------- sayfa ---------- */
  var sonra, once;
  function soyle(bas, soz, dogru) { var n = q(".neden"); n.textContent = ""; n.append(bas ? e("b", {}, bas + " ") : "", dogru ? e("span.sr", {}, "Doğru cevap: " + dogru + ". ") : "", soz || ""); n.classList.add("var"); if (S.yenidenOlc) S.yenidenOlc(); var y = q(".yazi"); y.scrollTop = y.scrollHeight; n.ontransitionend = function () { y.scrollTop = y.scrollHeight; }; }
  /* parçanın adı; adımda yoksa aynı sahneyi kullanan başka adımdan */
  function adi(d, k) { if (d.ad && d.ad[k] || d.yan && d.yan[k]) return d.ad[k] || d.yan[k]; for (var i in D) { var s = D[i].s, b = D[i].a.find(function (x) { s = x.s || s; return s[0] === sahne[0] && x.ad && x.ad[k]; }); if (b) return b.ad[k]; } }
  function gecti() { bitti[no] = 1; sonra.classList.remove("ikinci"); sonra.classList.add("hazir"); if (sonra.textContent === "Geç") sonra.textContent = "Devam"; }
  function git3b(s) { sahne = s; S.goster(s[0], s[1], 1); }
  function nerden() { try { return sessionStorage.getItem("ep-nerden") || "index.html"; } catch (x) { return "index.html"; } } /* derse hangi sayfadan gelindiyse; bilinmiyorsa ana sayfa */
  /* çözülen model sonraki bul, kural ve bitiş adımında çözülmüş durur. Aynı durumda hiç dokunulmaz; geri dönüşte ya da eşdeğer durumda (el değmemiş ölçüler aynı) değerler yeniden verilir.
     Soru ve tahmin ilk hâliyle açılır ki cevabı göstermesin; L.coz[adım]: çözen hamleler; düğmeyle çözülende zamanlarıyla durur ve sahne aynı aralıklarla ekrana çizilmeden ilerletilir, hedef tutmazsa ilk hâl kalır. 0 = yeniden verilemez. */
  function sahnesi(n) { for (; n >= 0; n--) if (L.a[n].s) return L.a[n].s; return L.s; }
  function devral(n, s) {
    var d = L.a[n], k = n, c; if (["bul", "kural", "cep"].indexOf(d.tur) < 0 || d.basla || ILKHAL.indexOf(L.id + "/" + (n + 1)) >= 0) return false; while (--k >= 0) if (L.coz[k] != null && L.a[k].tur === "dene" && sahnesi(k)[0] === s[0]) break; if (k < 0) return false;
    if (canli === k + s.join()) { sahne = s; S.goster(s[0], s[1], 1, true); return true; }
    c = sahnesi(k); if (!L.coz[k] || c[1] !== s[1] && (!(c = S.taban(c[0], c[1])) || c !== S.taban(s[0], s[1]))) return false; git3b(s); c = L.coz[k]; if (Array.isArray(c)) c.forEach(function (x) { S.ayar(x[0], x[1]); }); else if (!S.oynat(c.iz, c.t) || !oldu(L.a[k].hedef, S.deger() || [])) return false; canli = k + s.join(); return true;
  }
  function cik() { location.href = nerden(); }
  function goster(n, yon) {
    sus();
    n = Math.max(0, Math.min(L.a.length - 1, n)); no = n; var d = L.a[n], son = n === L.a.length - 1, g = e("div.is." + d.tur, { role: d.tur === "soru" || d.tur === "tahmin" ? "group" : null });
    S.olc = function () {}; S.tutuldu = function () {}; S.secildi = null; S.temizle && S.temizle();
    sonra = e("button.dugme.sonra" + (d.tur === "kural" || son ? "" : ".ikinci"), { type: "button", ac: function () { goster(no + 1, 1); } }, d.tur === "kural" ? "Devam" : "Geç"); once = e("button.yuvarlak.once", { type: "button", "aria-label": "Önceki adım", disabled: !n, ac: function () { goster(no - 1, -1); } }, simge("sol"));
    var iz = e("div.iz", { role: "group", "aria-label": "Adımlar" }, L.a.map(function (x, i) { return e("button" + (i < n ? ".gecti" : ""), { type: "button", "aria-label": (i + 1) + ". adım: " + AD[x.tur], "aria-current": i === n ? "step" : null, ac: function () { goster(i, i < no ? -1 : 1); } }); }));
    var ay = d.i || d.y ? e("button.bilgi", { type: "button", "aria-expanded": "false", ac: function () { ayr.hidden = !ayr.hidden; this.setAttribute("aria-expanded", !ayr.hidden); } }, "Ayrıntı") : null, ayr = e("p", { id: "ayrinti", hidden: true }, d.i || "", d.y ? " 20" + d.y + " sezonunun kuralı." : "");
    el.textContent = ""; el.append(e("header.ustte", {}, e("a.yuvarlak.cik", { href: nerden(), "aria-label": "Dersten çık" }, simge("kapat")), e("b", {}, a.d.ad), iz, ay), ayr,
      e("section.yazi" + (yon > 0 ? ".gelen" : yon < 0 ? ".donen" : ""), {}, e("div.soz", {}, e("small", {}, AD[d.tur]), e("h1" + ((d.h || "").length > 62 ? ".uzun" : ""), { tabindex: "-1" }, terimli(d, "h")), d.t ? e("p", {}, terimli(d, "t")) : null, d.terim ? e("p.tanim", { role: "status" }) : null, d.tur === "bul" && !/dokun/i.test(d.h + d.t) ? e("p", {}, "Modelde dokun.") : null), g, e("p.neden", { role: "status" })), e("div.bosluk"), e("footer.altta", {}, once, sonra));
    document.title = a.d.ad + " · Engineering Path"; var s = sahnesi(n); if (!devral(n, s)) { canli = null; git3b(s); } if (d.basla) for (var k in d.basla) S.ayar(k, d.basla[k]);
    ADIM[d.tur](d, g); if (bitti[n] && d.tur !== "cep") gecti(); if (yon) yerYaz(); dinleKoy(); q("h1").focus({ preventScroll: true }); scrollTo(0, 0);
    try { history.replaceState(null, "", "#" + a.d.id + (n ? "/" + (n + 1) : "")); } catch (x) { /* file:// altında adres değişmeyebilir */ }
  }
  function adim(m) { var y = K.ders[L.id] ? 0 : K.yer[L.id], k = y ? Math.min(y[0], L.a.length - 1) - 1 : 0, n = m[2] ? +m[2] - 1 : k; return n >= L.a.length - 1 && !K.ders[L.id] ? k : n; } /* adresle son adıma atlamak dersi bitirmesin */
  function ac() {
    var m = /^#([a-z0-9]+)(?:\/(\d+))?$/.exec(location.hash), id = m && m[1]; a = id && bul(id); if (!a) return location.replace("dersler.html"); if (a.d.adres.indexOf("ders.html")) return location.replace(a.d.adres); /* kendi sayfası olan ders */ if (L && L.id === id) return adim(m) !== no ? goster(adim(m), 1) : null;
    var r = RENK[a.y.id]; kok.style.setProperty("--z", r[0]); document.querySelector("meta[name=theme-color]").content = r[0]; document.body.className = "derste " + (r[1] === "#fff" ? "salon" : "acik " + a.y.id);
    function kur() { var d = D[id]; if (!d) { el.textContent = ""; el.append(e("section.yazi.bos", {}, e("h1", {}, "Bu ders daha hazır değil"), e("a.dugme", { href: "dersler.html" }, "Derslere dön"))); return; }
      L = { id: id, coz: { s: 2 }, s: d.s, cevap: {}, duzelt: {}, soru: (d.k || []).length, a: d.a.concat((d.k || []).map(function (k) { var s = O.havuz[k]; if (!s) console.error("Soru yok: " + k); return { tur: "soru", h: s ? s.s : k, q: s }; }).filter(function (x) { return x.q; }), { tur: "cep", h: d.cep, sim: d.sim, git: d.git, i: d.kaynak }) }; bitti = {}; var y = !K.ders[id] && K.yer[id]; if (y) eskiYer(id, y); if (y) L.coz = Object.assign({}, y[3]); cevaplar(y);
      terimler(); goster(adim(m), 0); if (y && !m[2] && no) q(".altta").append(e("button.bastan", { type: "button", ac: basa }, "Baştan başla")); }
    /* yer gerçekten başa alınır, cevaplar durur; yanlışlıkla basan, ilk adımdan çıkmadan geri dönebilir */
    function basa() { var y = K.yer[id].slice(), n = no, c = L.coz; L.coz = { s: 2 }; canli = null; goster(0, -1); yerYaz(true); q(".altta").append(e("button.bastan", { type: "button", ac: function () { L.coz = c; K.yer[id] = y; goster(n, 1); } }, "Kaldığım yere dön")); }
    if (D[id]) return kur(); betik("ders/sahne-" + a.y.id + ".js", function () { betik("ders/" + a.y.id + ".js", kur); });
  }
  addEventListener("hashchange", ac);
  addEventListener("keydown", function (o) { var t = o.target; if (o.metaKey || o.ctrlKey || o.altKey || t.tagName === "INPUT" && o.key !== "Escape" || !L) return; if (o.key === "ArrowRight" || o.key === "PageDown") { o.preventDefault(); if (sonra.classList.contains("hazir") || L.a[no].tur === "kural") sonra.click(); } else if ((o.key === "ArrowLeft" || o.key === "PageUp") && no) { o.preventDefault(); goster(no - 1, -1); } else if (o.key === "Escape") cik(); else if (/^[1-9]$/.test(o.key)) { var b = el.querySelectorAll(".is>.sik")[+o.key - 1]; if (b && !b.disabled) b.click(); } });
  FRC.ders = { D: D, goster: function (n) { goster(n, 1); }, yer: function () { return { L: L, no: no, bitti: bitti }; } }; /* deneme betikleri için */
  document.fonts.load('600 30px "IBM Plex Sans"').then(ac, ac);
})();
