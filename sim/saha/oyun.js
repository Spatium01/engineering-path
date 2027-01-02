/* Ayarla ve Sür: ayar masası, sürüş ve sonuç. Fizik hesap.js + parkur.js, çizim cizim.js. */
(function () {
  "use strict";
  var C = window.CIZIM, H = HESAP, P = PARKUR, D = document, B = D.body, $ = function (i) { return D.getElementById(i); }, K = 4, PI = Math.PI;
  if (!C) { $("yok").hidden = false; return; }
  var ILK = { oran: 6.75, amper: 60, kg: 46, mu: 1.1, devir: 3000, aci: 65, alici: 2, aciklik: 3, pay: 0 };
  var AYAR = {
    oran: { ad: "Dişli oranı", a: 4.5, b: 10, s: 0.25, y: function (v) { return say(v, 2) + "<small> : 1</small>"; } },
    amper: { ad: "Akım sınırı", a: 20, b: 120, s: 5, y: function (v) { return v + "<small> A</small>"; } },
    kg: { ad: "Robot ağırlığı", a: 38, b: H.UST, s: 1, y: function (v) { return v + "<small> kg</small>"; } },
    mu: { ad: "Lastik tutuşu", a: 0.8, b: 1.4, s: 0.05, y: function (v) { return "<small>µ </small>" + say(v, 2); } },
    devir: { ad: "Atıcı devri", a: 2000, b: 4000, s: 50, y: function (v) { return String(v).replace(/(?=\d{3}$)/, ".") + "<small> dev/dk</small>"; } },
    aci: { ad: "Atış açısı", a: 45, b: 78, s: 1, y: function (v) { return v + "°"; } },
    alici: { ad: "Toplayıcı hızı", a: 1.5, b: 8, s: 0.5, y: function (v) { return say(v, 1) + "<small> m/s</small>"; } },
    aciklik: { ad: "Şasi yüksekliği", a: 3, b: 14, s: 1, y: function (v) { return v + "<small> cm</small>"; } },
    pay: { ad: "Nişan payı", a: 0, b: 1.6, s: 0.05, y: function (v) { return say(v, 2) + "<small> sn</small>"; } }
  };
  function ayarlar() { return P.LISTE[S.id].ayar || ["oran", "amper", "kg", "mu"]; }
  function say(v, n) { return v.toFixed(n).replace(".", ","); }

  /* ===== Kayıt ===== */
  var AD = "ep-sim-saha", S; try { S = JSON.parse(localStorage.getItem(AD)); } catch (e) { S = null; }
  if (!S || typeof S !== "object" || !S.c || !S.son) S = { c: ILK, son: {}, id: "kalkis" };
  S.c = Object.assign({}, ILK, S.c); Object.keys(AYAR).forEach(function (k) { var v = +S.c[k]; S.c[k] = v >= AYAR[k].a && v <= AYAR[k].b ? v : ILK[k]; }); if (!P.LISTE[S.id]) S.id = "kalkis";
  function yaz() { try { localStorage.setItem(AD, JSON.stringify(S)); } catch (e) { /* kayıt kapalıysa yarış yine sürer */ } }
  function ozet(d) { return { c: Object.assign({}, d.b.c), sonuc: d.sonuc, gecis: d.gecis, kayit: d.kayit, atis: d.atis }; }
  var ornek = {}; function rakip() { var id = S.id; if (S.son[id]) return S.son[id]; if (!ornek[id]) { ornek[id] = ozet(P.surdur(id, ILK)); ornek[id].ornek = 1; } return ornek[id]; }

  var hal = "ayar", sec = "oran", d, hy, ek = null, g = { x: 0, y: 0, bas: null, at: false }, tus = {}, zaman = 0, oyna = true, renk = "hiz", don = 0, uyari = 0;
  var dokun = matchMedia("(pointer:coarse)").matches; B.classList.toggle("dokun", dokun);
  function ol(h) { hal = h; C.duvar.visible = h !== "sur"; C.hub.visible = true; B.dataset.hal = h; C.kamera.hiz = h === "sur" ? 7 : 4; }
  function dar() { return innerWidth < innerHeight * 0.8; }

  /* ===== Ayar masası ===== */
  Object.keys(P.LISTE).forEach(function (id) { var b = D.createElement("button"); b.type = "button"; b.textContent = P.LISTE[id].ad; b.dataset.id = id; b.onclick = function () { S.id = id; yaz(); sec = P.LISTE[id].sec || (ayarlar().indexOf(sec) < 0 ? "oran" : sec); masa(); }; $("parkurlar").append(b); });
  Object.keys(AYAR).forEach(function (k) { var b = D.createElement("button"); b.type = "button"; b.dataset.k = k; b.onclick = function () { sec = k; goster(); }; $("cipler").append(b); });
  $("k").oninput = function () { S.c[sec] = +$("k").value; goster(); }; $("k").onchange = yaz;
  function masa() { /* parkurun başına dön, ayarı aç */
    ol("ayar"); d = new P.Deneme(S.id, S.c); hy = rakip(); ek = null; C.kur(S.id); C.kapiRenk(-1); C.direkKoy(null); C.toplar(d); $("ad").textContent = d.P.ad; $("is").textContent = d.P.is;
    Array.prototype.forEach.call($("parkurlar").children, function (b) { b.setAttribute("aria-pressed", b.dataset.id === S.id); if (b.dataset.id === S.id) b.parentNode.scrollLeft = b.offsetLeft - b.parentNode.clientWidth / 2 + b.offsetWidth / 2; }); goster();
  }
  function goster() {
    var c = S.c, a = AYAR[sec], A = ayarlar(); if (hal === "ayar") { d = new P.Deneme(S.id, c); if (sec === "kg") d.b.n = H.hazne(c); if (sec === "aciklik") tepeye(d.b); }
    Array.prototype.forEach.call($("cipler").children, function (b) { var k = b.dataset.k; b.hidden = A.indexOf(k) < 0; b.className = A.length % 2 && k === A[A.length - 1] ? "tek" : ""; b.innerHTML = AYAR[k].ad + "<b>" + AYAR[k].y(c[k]) + "</b>"; b.setAttribute("aria-pressed", k === sec); });
    var i = $("k"); i.min = a.a; i.max = a.b; i.step = a.s; i.value = c[sec]; i.setAttribute("aria-valuetext", a.y(c[sec]).replace(/<[^>]+>/g, "")); $("kad").textContent = a.ad; $("soz").textContent = soz(c); egri(c); C.menzil(c);
  }
  /* şasi yüksekliği seçilirken robot BUMP'ın tam tepesinde durur: taban plakası değiyor mu görünür */
  function tepeye(b) { b.x = P.HX; b.y = P.HY + 1.52; b.z = Math.max(P.yer(b.x + H.L, b.y), P.BY - b.c.aciklik / 100); }
  function sarj() { return P.LISTE[S.id].sarj; }
  function enAz(c) { var v, m = { V: 99 }; for (v = 0; v < H.tavan(c); v += 0.1) { var q = H.itme(c, v, sarj()); if (q.V < m.V) m = q; } return m.V; }
  function soz(c) {
    var ka = Math.round(H.kaymaAkimi(c)), V = enAz(c), m;
    if (sec === "alici") return "Robot bunun üçte ikisinden hızlı giderse FUEL'i iter. Hızlı merdane her topta yavaşlar.";
    if (sec === "aciklik") return c.aciklik < 7 ? "Taban plakası BUMP'a değiyor, tekerler boşta." : "Taban plakası değmiyor. Ağırlık merkezi " + Math.round(H.agirlik(c) * 100) + " cm yukarıda" + (H.agirlik(c) * c.mu > H.L ? ": sert dönüşte devrilebilir." : ".");
    if (sec === "pay") { m = kacma(c); return m == null ? "Top HUB'ın ağzına ulaşmıyor." : "1,5 m/s giderken top HUB'ın ortasından " + say(Math.abs(m), 1) + " m " + (Math.abs(m) < 0.05 ? "sapar: tam isabet." : m > 0 ? "ileri kaçar." : "geri kalır."); }
    if (sec === "devir" || sec === "aci") { m = H.menzil(c); return m ? "Yeşil halka menzilin: HUB'a " + say(m[0], 1) + "–" + say(m[1], 1) + " m." : "Top HUB'ın ağzına ulaşmıyor."; }
    if (sec === "kg" && P.LISTE[S.id].hedef) return "Haznesi " + H.hazne(c) + " FUEL alır: " + P.LISTE[S.id].hedef + " FUEL " + Math.ceil(P.LISTE[S.id].hedef / H.hazne(c)) + " sefer.";
    if (sec === "kg") return "Haznesi " + H.hazne(c) + " FUEL alır; akü ve tamponla " + Math.round(H.kutle(c)) + " kg.";
    if (sarj() && sec === "amper" && V >= H.COKUS) return "Akü şimdi en az " + say(V, 1) + " V'ta kalır; boşaldıkça daha çok düşer.";
    if (V < H.COKUS) return "Akü " + say(V, 1) + " V'a düşer, Systemcore motorları keser.";
    if (sec === "oran") return "Tavan hız " + say(H.tavan(c), 1) + " m/s. Oran büyüdükçe itme artar, hız azalır.";
    if (c.amper > ka) return "Teker " + ka + " A'da kayar; fazlası boşa döner.";
    return "Teker " + ka + " A'da kaymaya başlar.";
  }
  /* yana 1,5 m/s giden robotun, seçilen payla attığı top HUB'ın ortasını ne kadar kaçırır (m, + gidiş yönünde) */
  function kacma(c) { var x = P.HX - 2.5, h = Math.atan2(-1.5 * c.pay, 2.5), v = H.cikis(c.devir), a = c.aci * PI / 180, t = { x: x + H.AGIZ.x * Math.cos(h), y: H.AGIZ.x * Math.sin(h), z: H.AGIZ.z, vx: v * Math.cos(a) * Math.cos(h), vy: v * Math.cos(a) * Math.sin(h) + 1.5, vz: v * Math.sin(a) }, i, z; for (i = 0; i < 900; i++) { z = t.z; H.ucus(t, 0.004); if (z >= H.HUB.ust && t.z < H.HUB.ust) return t.y; if (t.z < 0) return null; } return null; }
  /* itme-hız eğrisi: kırmızı kısım tutuşu aşar, sarı kısım aküyü çökertir, kesikli çizgi hayaletin ayarı */
  function egri(c) {
    var X = 8, Yk = 1050, w = 360, h = 168, px = function (v) { return (v / X * w).toFixed(1); }, py = function (F) { return (h - Math.min(F, Yk) / Yk * h).toFixed(1); }, tut = c.mu * H.kutle(c) * H.G, o = "", v, a, b, r;
    function cizgi(c, ek) { var s = "", v; for (v = 0; v <= H.tavan(c) * 1.05 && v < X; v += 0.1) s += (s ? "L" : "M") + px(v) + " " + py(H.itme(c, v, sarj()).F); return '<path d="' + s + '" fill="none" ' + ek + "/>"; }
    if (hy) o += cizgi(hy.c, 'stroke="#fff" stroke-width="2" stroke-dasharray="3 6" opacity=".75"');
    o += '<path d="M0 ' + h + "H" + w + '" stroke="#fff" stroke-width="2"/><path d="M0 ' + py(tut) + "H" + w + '" stroke="#ea6565" stroke-width="2"/><text x="' + w + '" y="' + (py(tut) - 7) + '" text-anchor="end">tutuş sınırı</text>';
    a = H.itme(c, 0, sarj()); for (v = 0.1; v <= H.tavan(c) * 1.06; v += 0.1) { b = H.itme(c, v, sarj()); r = a.V < H.COKUS ? "#fbbf24" : a.F > tut ? "#ea6565" : "#fff"; o += '<path d="M' + px(v - 0.1) + " " + py(a.F) + "L" + px(v) + " " + py(b.F) + '" stroke="' + r + '" stroke-width="6" stroke-linecap="round"/>'; a = b; if (b.F <= 0) break; }
    o += '<text x="0" y="' + (h + 22) + '">itme ↑</text><text x="' + w + '" y="' + (h + 22) + '" text-anchor="end">hız →</text>'; $("egri").firstElementChild.innerHTML = o;
  }

  /* ===== Sürüş ===== */
  function basla() { d = new P.Deneme(S.id, S.c); hy = rakip(); ek = null; ol("sur"); B.classList.toggle("at", !!d.P.at); C.kur(S.id); C.menzil(S.c); C.kapiRenk(0); C.direkKoy(null); g = { x: 0, y: 0, bas: null, at: false }; tus = {}; sol.sil(); sag.sil(); don = 0; $("fark").innerHTML = "<i>" + (dokun ? "Sol sürer, sağ döndürür" : "WASD sürer, Q ve E döndürür" + (d.P.at ? ", boşluk atar" : "")) + "</i>"; $("g-hz").hidden = !d.P.top && !d.P.sarj; $("g-hz").firstChild.textContent = d.P.sarj ? "Doluluk" : "Hazne"; C.leke.count = 0; $("saha").focus({ preventScroll: true }); }
  $("sur").onclick = $("yine").onclick = $("bastan").onclick = basla; $("vazgec").onclick = $("ayarla").onclick = masa;
  var YON = { w: [0, 1], arrowup: [0, 1], s: [0, -1], arrowdown: [0, -1], a: [-1, 0], arrowleft: [-1, 0], d: [1, 0], arrowright: [1, 0] };
  addEventListener("keydown", function (e) {
    var k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey || e.altKey) return; if (hal !== "sur") { if (k === "escape" && hal === "son") masa(); if (k === "r" && hal === "son") basla(); return; }
    if (k === "r") return basla(); if (k === "escape") return masa(); if (YON[k] || k === " " || k === "q" || k === "e" || k === "shift") { if (k === " " && e.target.tagName === "BUTTON") e.target.blur(); tus[k] = 1; e.preventDefault(); }
  });
  addEventListener("keyup", function (e) { delete tus[e.key.toLowerCase()]; if (e.key === " " && hal === "sur") e.preventDefault(); }); addEventListener("blur", function () { tus = {}; });
  /* parmak çubuğu: dokunulan yerde belirir; fare yalnız sürer */
  function cubuk(el) { var o = { id: null, x: 0, y: 0, el: el, bas: function (e) { o.id = e.pointerId; o.x0 = e.clientX; o.y0 = e.clientY; el.style.cssText = "left:" + e.clientX + "px;top:" + e.clientY + "px;right:auto;bottom:auto"; o.git(e); }, git: function (e) { var x = e.clientX - o.x0, y = e.clientY - o.y0, l = Math.hypot(x, y), m = Math.min(1, 52 / (l || 1)); x *= m; y *= m; o.x = x / 52; o.y = -y / 52; el.firstChild.style.transform = "translate(" + x + "px," + y + "px)"; }, sil: function () { o.id = null; o.x = o.y = 0; el.style.cssText = ""; el.firstChild.style.transform = ""; } }; return o; }
  var sol = cubuk($("cubuk").children[0]), sag = cubuk($("cubuk").children[1]), cv = $("saha"), cek = null;
  cv.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" && !dokun) { dokun = true; B.classList.add("dokun"); } if (hal !== "sur") { cek = [e.clientX, bak]; cv.setPointerCapture(e.pointerId); return; } cv.setPointerCapture(e.pointerId); if (e.pointerType === "mouse" || e.clientX < innerWidth * 0.5) { if (sol.id == null) sol.bas(e); } else if (sag.id == null) sag.bas(e); });
  cv.addEventListener("pointermove", function (e) { if (cek && hal !== "sur") bak = cek[1] - (e.clientX - cek[0]) * 0.006; if (e.pointerId === sol.id) sol.git(e); if (e.pointerId === sag.id) sag.git(e); });
  ["pointerup", "pointercancel"].forEach(function (n) { cv.addEventListener(n, function (e) { cek = null; if (e.pointerId === sol.id) sol.sil(); if (e.pointerId === sag.id) sag.sil(); }); });
  var ates = $("ates"), basili = false; ates.onpointerdown = function (e) { basili = true; ates.setPointerCapture(e.pointerId); e.preventDefault(); }; ates.onpointerup = ates.onpointercancel = function () { basili = false; }; ates.oncontextmenu = function (e) { e.preventDefault(); };
  function giris(dt) {
    var x = sol.x, y = sol.y, k, yn = dar() ? d.P.dar : d.P.yon, a, u; for (k in tus) if (YON[k]) { x += YON[k][0]; y += YON[k][1]; } a = Math.hypot(x, y); if (a > 1) { x /= a; y /= a; } if (tus.shift) { x *= 0.45; y *= 0.45; }
    var co = Math.cos(yn), si = Math.sin(yn), X = y * co + x * si, Yy = y * si - x * co; u = 1 - Math.exp(-dt / 0.05); g.x += (X - g.x) * u; g.y += (Yy - g.y) * u; if (!a && Math.hypot(g.x, g.y) < 0.03) g.x = g.y = 0;
    don = (tus.q ? 1 : 0) - (tus.e ? 1 : 0); g.bas = null; if (don) { g.bas = (d.yurur ? d.hedef : d.b.h) + don * 3.6 * dt; } else if (Math.hypot(sag.x, sag.y) > 0.4) g.bas = yn + Math.atan2(-sag.x, sag.y);
    g.at = !!d.P.at && (basili || !!tus[" "]);
  }
  function isaret(t, tur) { $("fark").innerHTML = "<i class='" + (tur || "") + "'>" + t + "</i>"; }
  function tabela() {
    var b = d.b, sure = d.P.sure, t = sure ? Math.max(0, sure - d.t) : d.t + d.ceza; $("saat").textContent = sure ? d.puan : say(t, 1);
    $("g-hiz").textContent = say(b.hiz, 1) + " m/s"; $("g-aku").textContent = say(b.V, 1) + " V"; $("g-aku").className = b.kesik || b.V < 7.5 ? "dus" : ""; if (d.P.sarj) $("g-top").textContent = "%" + Math.round(b.sarj * 100); else if (d.P.top) { $("g-top").textContent = b.n + " / " + d.kap; ates.classList.toggle("kapali", !d.bolge() || !b.n || !!d.P.git && b.hiz < 1); }
    var o = d.olay; d.olay = null; if (o === "kapi") { C.kapiRenk(d.kapi); var f = hy.gecis[d.kapi - 1]; if (f != null) { f = d.t - f; if (Math.abs(f) < 0.005) isaret("Başa baş"); else isaret(say(Math.abs(f), 2) + " sn " + (f < 0 ? "öndesin" : "geridesin"), f < 0 ? "iyi" : "kotu"); } }
    if (o === "carp" || o === "direk") { if (!sure) { if (!d.P.hedef) tin("yanlis"); isaret("Çarptın: 1 sn ceza", "kotu"); } }
    if (o === "devril" || o === "otur") tin("yanlis"), isaret(o === "devril" ? "Devrildin: 2 sn ceza" : "Taban plakası oturdu: 2 sn ceza", "kotu");
    if (d.P.hedef && d.yurur) { var hp = C.ara(hy.kayit, d.t); isaret(d.puan + " / " + d.P.hedef + " · hayalet " + Math.round(hp[7])); }
    if (sure && d.yurur) { if (g.at && !d.bolge() && b.n) isaret("Önce kırmızı bölgeye dön", "kotu"); else if (g.at && d.P.git && b.n && b.hiz < 1) isaret("Durma, giderken at", "kotu"); else { var q = C.ara(hy.kayit, d.t); isaret(say(t, 1) + " sn · hayalet " + Math.round(q[7])); } }
    var s = '<rect x="-34" y="-34" width="68" height="68" rx="10" fill="' + (KOYU ? "#103639" : "#17494c") + '"/>'; b.mod.forEach(function (m, j) { var x = -H.MOD[j][1] / H.L * 34, y = -H.MOD[j][0] / H.L * 34, kay = H.kis(m.s / 1.2, 0, 1); s += '<g transform="translate(' + x + " " + y + ") rotate(" + (-m.a * 180 / PI).toFixed(1) + ')"><rect x="-7" y="-15" width="14" height="30" rx="5" fill="' + (kay > 0.5 ? "#ea6565" : kay > 0.2 ? "#fbbf24" : "#fff") + '"/></g>'; }); $("gosterge").firstElementChild.innerHTML = s;
  }

  function tin(ad) { if (window.TINI) TINI.cal(ad); }
  /* ===== Sonuç ===== */
  function bitir() {
    var id = S.id, o = ozet(d), sure = d.P.sure, r = hy, fark = o.sonuc - r.sonuc, iyi = sure ? fark > 0 : fark < 0, kim = r.ornek ? "Örnek sürüşten " : "Önceki denemenden ";
    tin(d.yarim ? "yanlis" : !S.son[id] && Object.keys(P.LISTE).every(function (k) { return k === id || S.son[k]; }) ? "bitti" : iyi || Math.abs(fark) < 0.005 ? "hedef" : "dogru");
    ek = { ben: o, o: r }; if (!d.yarim) { S.son[id] = o; yaz(); } /* 90 sn dolunca yarım kalan sürüş kaydedilmez */
    $("s-puan").innerHTML = sure ? o.sonuc + "<small>" + (d.P.sarj ? " kapı" : " FUEL") + "</small>" : say(o.sonuc, 2) + "<small> sn</small>";
    var degis = ayarlar().filter(function (k) { return o.c[k] !== r.c[k]; }), yz = function (k, c) { return AYAR[k].y(c[k]).replace(/<[^>]+>/g, "").replace(" : 1", ""); };
    $("s-fark").textContent = d.yarim ? "90 sn doldu, parkur bitmedi. Bu deneme kaydedilmedi." : (Math.abs(fark) < 0.005 ? "Hayaletle aynı" : kim + (sure ? Math.abs(fark) + (iyi ? " fazla" : " eksik") : say(Math.abs(fark), 2) + " sn " + (iyi ? "hızlı" : "yavaş"))) + (degis.length === 1 ? " (" + AYAR[degis[0]].ad.toLowerCase() + " " + yz(degis[0], r.c) + " → " + yz(degis[0], o.c) + ")" : "") + ".";
    $("s-soz").textContent = d.yarim ? "" : teshis(d); zaman = 0; oyna = true; ol("son"); renkSec(renk); C.kapiRenk(-1); C.yay.visible = false;
  }
  function teshis(d) {
    var o = d.o, c = d.b.c, t = d.t, ka = Math.round(H.kaymaAkimi(c)), oran = Math.round(o.tavan / t * 100);
    if (d.P.sarj) return o.kesik > 1 ? "Aküde %" + Math.round(d.b.sarj * 100) + " kaldı, motorlar " + say(o.kesik, 1) + " sn kesildi. Akımı düşür, yük sona kalsın." : d.b.sarj > 0.045 ? "Aküde %" + Math.round(d.b.sarj * 100) + " kaldı. Biraz daha akım kullanabilirsin." : "Aküdeki yükü süreye tam yaydın.";
    if (d.devrilme) return d.devrilme + " kez devrildin. Şasiyi alçalt ya da tutuşu azalt.";
    if (d.P.sase && o.kesik < 0.25) return d.oturma > 0.3 ? "Şasi " + say(d.oturma, 1) + " sn BUMP'a sürttü" + (c.aciklik < 7 ? " ve robotu tuttu. Yükselt." : c.aciklik > 8 ? ": robot fazla yattı. Şasiyi biraz indir." : ": robot yan yattı. BUMP'a düz gir, yavaş dön.") : c.aciklik > 8 ? "Hiç sürtmedin. Şasiyi biraz indirirsen robot daha dik durur." : "Şasi BUMP'a sürtmedi, robot devrilmedi.";
    if (o.kesik > 0.25) return "Akü " + say(o.enV, 1) + " V'a indi, motorlar " + say(o.kesik, 1) + " sn kesildi. Akımı düşür.";
    if (d.P.hedef) return "Haznen " + d.kap + " FUEL aldı: " + Math.ceil(d.P.hedef / d.kap) + " sefer. " + (d.itilen > 1 ? "Toplayıcıdan hızlı gittin, FUEL'i " + say(d.itilen, 1) + " sn ittin." : "Toplayıcın robota yetişti.");
    if (d.P.git && d.atilan > 7 && d.puan < d.atilan * 0.6) return d.atilan + " atışın " + d.puan + " tanesi girdi. " + (kacma(c) == null ? "Top HUB'ın ağzına ulaşmıyor: devri artır." : Math.abs(kacma(c)) < 0.2 ? "Yeşil halkanın içinden at." : kacma(c) > 0 ? "Toplar ileri kaçıyor: payı artır." : "Toplar geride kalıyor: payı azalt.");
    if (d.P.sure) { if (d.atilan < 8) return "Az attın: haznen dolunca yeşil halkaya gir ve at."; if (d.puan < d.atilan * 0.75) return d.atilan + " atışın " + d.puan + " tanesi girdi. Yeşil halkanın içinden at."; return d.atilan + " atışın " + d.puan + " tanesi girdi; haznen " + d.kap + " FUEL alıyor."; }
    if (d.ceza > 1) return d.ceza + " çarpma " + d.ceza + " sn’ye mal oldu. Oranı büyütürsen robot yavaşlar, yönetmesi kolaylaşır.";
    if (o.kayma > t * 0.3 && c.amper > ka * 1.1) return "Tekerler " + say(o.kayma, 1) + " sn kaydı: " + c.amper + " A, tutuşun kaldırdığı " + ka + " A'dan fazla.";
    if (oran > 25) return "Sürenin %" + oran + "'inde tavan hızdaydın. Oranı küçült.";
    if (o.kayma > t * 0.3) return "Tekerler " + say(o.kayma, 1) + " sn kaydı: sınır artık lastiğin.";
    if (oran < 4) return "Tavan hıza hiç çıkmadın. Oranı büyüt, itmen artsın.";
    return "En yüksek hızın " + say(o.enHiz, 1) + " m/s, akü en az " + say(o.enV, 1) + " V.";
  }
  var TUR = { hiz: ["Hız", "yavaş", "hızlı"], akim: ["Akım", "az", "çok"], kayma: ["Kayma", "tutuyor", "kayıyor"] };
  Object.keys(TUR).forEach(function (k) { var b = D.createElement("button"); b.type = "button"; b.textContent = TUR[k][0]; b.dataset.k = k; b.onclick = function () { renkSec(k); }; $("renkler").append(b); });
  function renkSec(k) { renk = k; Array.prototype.forEach.call($("renkler").children, function (b) { b.setAttribute("aria-pressed", b.dataset.k === k); }); $("olcek").innerHTML = TUR[k][1] + C.KADEME.map(function (r) { return '<i style="background:' + r + '"></i>'; }).join("") + TUR[k][2]; if (ek) cizelge(); }
  $("zaman").oninput = function () { oyna = false; zaman = $("zaman").value / 1000 * sonZaman(); };
  function sonZaman() { return Math.max(ek.ben.kayit.length, ek.o.kayit.length) / 30; }

  /* seçilen büyüklüğün zamanla değişimi: beyaz sen, kesikli hayalet, dikey çizgi tekrarın anı */
  function cizelge() {
    var w = 360, h = 120, u = sonZaman(), i = { hiz: 4, akim: 5, kayma: 6 }[renk], en = 0.1, yol = function (k) { return k.map(function (q, j) { return (j ? "L" : "M") + (j / 30 / u * w).toFixed(1) + " " + (h - Math.max(0, q[i]) / en * h).toFixed(1); }).join(""); };
    [ek.ben, ek.o].forEach(function (o) { o.kayit.forEach(function (q) { en = Math.max(en, q[i]); }); }); if (renk === "kayma") en = Math.max(en, 2);
    $("cizelge").innerHTML = '<path d="M0 ' + h + "H" + w + '" stroke="#fff" stroke-width="2"/><path d="' + yol(ek.o.kayit) + '" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 5" opacity=".8"/><path d="' + yol(ek.ben.kayit) + '" fill="none" stroke="#fbbf24" stroke-width="3" stroke-linejoin="round"/><path id="an" d="M0 0V' + h + '" stroke="#fff" stroke-width="2"/><text x="0" y="-8">' + { hiz: say(en, 1) + " m/s", akim: Math.round(en) + " A", kayma: say(en, 1) + " m/s kayma" }[renk] + '</text><text x="' + w + '" y="' + (h + 20) + '" text-anchor="end">' + say(u, 1) + ' sn</text><text x="0" y="' + (h + 20) + '">sarı: sen, kesikli: hayalet</text>';
  }

  /* ===== Kamera yerleri ===== */
  var bak = 0, V = C.V, HAYAL = EP.col("#dfeaf7");
  var ODAK = { oran: [1.0, 0.34, -1.0, 3.7, 0.36], mu: [1.12, 0.2, -1.1, 3, 0.14], amper: [-0.2, 0.4, 0, 6.6, 0.75], kg: [0, 1.1, 0, 12.5, 0.45], alici: [1.2, 1, 0, 9, 0.3], aciklik: [0, 0.9, 0, 9.5, 0.1], pay: [5, 4, 0, 33, 0.62], devir: [5.5, 3.4, 0, 32, 0.62], aci: [5.5, 3.4, 0, 32, 0.62] };
  function masaKamera(dt, t) {
    var goz = sec === "oran" || sec === "mu", b = d.b, o = ODAK[sec], co = Math.cos(b.h), si = Math.sin(b.h), karin = sec === "aciklik", atis = sec === "devir" || sec === "aci" || sec === "pay"; if (atis) b.h = Math.atan2(P.HY - b.y, P.HX - b.x); if (sec === "pay") { b.x = P.HX - 2.5; b.y = P.HY; b.vy = 1.5; b.h = Math.atan2(P.HY - b.y - 1.5 * S.c.pay, P.HX - b.x); } co = Math.cos(b.h); si = Math.sin(b.h);
    var x = b.x * K + o[0] * co + o[2] * si, z = -b.y * K - o[0] * si + o[2] * co, w = innerWidth, h = innerHeight, kisa = h < 481, dr = w < 700, uz = o[3] * (dr ? (atis ? 1.75 : 1.5) : kisa ? 1.15 : w < 1100 ? 1.2 : 1), a = b.h - PI / 2 + (atis ? -0.12 : karin ? 0.06 : goz ? 0.75 : 0.62) + bak + (C.hub.visible = !karin, EP.calm || atis || karin ? 0 : Math.sin(t * 0.25) * 0.12), e = o[4];
    C.kamera(V(x + Math.cos(a) * Math.cos(e) * uz, o[1] + Math.sin(e) * uz + (atis ? 1.5 : 0), z - Math.sin(a) * Math.cos(e) * uz), V(x, o[1], z), dr ? 0 : kisa ? w * 0.18 : 218, dr ? -h * 0.13 : atis ? 0 : -h * 0.03, dt); C.golge(b.x, b.y, atis ? 22 : 8);
    var ic = sec === "amper", p = C.parca; ["bumper", "hopper", "shooter", "intake", "climb"].forEach(function (k) { p[k].visible = !(k === "bumper" ? goz || karin : ic || goz); }); p.elec.visible = !goz;
    if (atis) { C.yayCiz(S.c, b); } else C.yay.visible = false; b.mod.forEach(function (m) { m.w = goz && !EP.calm ? H.tavan(S.c) / H.R * 0.12 : 0; m.a = goz && !EP.calm ? Math.sin(t * 0.5) * 0.5 : 0; });
  }
  function hepsi(v) { for (var k in C.parca) C.parca[k].visible = v; }
  var on = [0, 0];
  function surKamera(dt) { /* sabit yönlü takip: ileri hep ekranın üstüdür */
    var b = d.b, dr = dar(), y = dr ? d.P.dar : d.P.yon, w = innerWidth, h = innerHeight, at = d.P.at || d.P.yakin, uz = at ? (dr ? 46 : 36) : dr ? 44 : 38, e = dr ? 0.95 : 0.88, bag = at ? 0.62 : dr ? 0.75 : 0.3, u = 1 - Math.exp(-dt * 2.5); on[0] += (b.vx * 0.22 - on[0]) * u; on[1] += (b.vy * 0.22 - on[1]) * u;
    var ox = at ? P.HX : P.EN / 2, x = ((b.x + on[0]) * bag + (1 - bag) * ox) * K, yb = at && dr ? 0.9 : bag, z = -((b.y + on[1]) * yb + (1 - yb) * P.BOY / 2) * K, c = Math.cos(y) * Math.cos(e) * uz, s = Math.sin(y) * Math.cos(e) * uz; C.kamera(V(x - c, 1 + Math.sin(e) * uz, z + s), V(x, 1, z), 0, dr ? -h * 0.03 : h * 0.04, dt); C.golge(b.x * bag + (1 - bag) * ox, b.y * bag + (1 - bag) * P.BOY / 2, 26); C.hubSoluk(b.x, b.y, true);
  }
  function sonKamera(dt) { /* tepeden: iki iz yan yana */
    var w = innerWidth, h = innerHeight, dr = dar(), kisa = h < 481, yari = d.P.at || d.P.yakin, mx = yari ? 4.6 : P.EN / 2, my = P.BOY / 2, enX = yari ? 9.2 : 7, y = dr ? -PI / 2 : 0, gen = dr ? enX : P.BOY, yuk = dr ? P.BOY : enX, bosW = dr ? w - 30 : w - (kisa ? 370 : 460), bosH = dr ? h - $("sonuc").offsetHeight - 122 : h - (kisa ? 60 : 110), tan = Math.tan(18 * PI / 180), e = 1.32, uz = Math.max(gen * K * h / bosW, yuk * K * h / bosH) / 2 / tan * 1.03 + 2;
    var c = Math.cos(y) * Math.cos(e) * uz, s = Math.sin(y) * Math.cos(e) * uz; C.kamera(V(mx * K - c, Math.sin(e) * uz, -my * K + s), V(mx * K, 0, -my * K), dr ? 0 : kisa ? 177 : 204, dr ? -h / 2 + 108 + bosH / 2 : kisa ? 14 : 30, dt); C.golge(mx, my, 26); C.hubSoluk(0, 0, false);
  }

  /* ===== Döngü ===== */
  var son = 0, saat = 0;
  function kare(t) {
    requestAnimationFrame(kare); var dt = Math.min(0.05, (t - son) / 1000 || 0); son = t; if (D.hidden) return; saat += dt; adim(dt); C.ciz(dt);
  }
  function adim(dt) {
    if (hal === "ayar") { C.hayalet(null); C.izCiz(C.iz, [], 0); C.izCiz(C.hIz, [], 0); masaKamera(dt, saat); C.robotKoy(d.b, dt, d); C.hubSoluk(0, 0, false); return; }
    if (hal === "sur") {
      hepsi(true); giris(dt); d.adim(dt, g); C.robotKoy(d.b, dt, d); if (d.yurur) C.lekeBirak(d.b); C.toplar(d); C.direkKoy(d); C.hayalet(hy.kayit, d.t, hy.atis);
      C.izCiz(C.iz, d.kayit, d.kayit.length, renk, S.c); C.izCiz(C.hIz, hy.kayit, Math.max(0, Math.min(hy.kayit.length, Math.floor(d.t * 30))), "hayalet", hy.c, HAYAL);
      if (d.P.at && d.bolge() && d.b.n) C.yayCiz({ devir: d.devir, aci: S.c.aci }, d.b); else C.yay.visible = false; surKamera(dt); tabela(); if (d.bitti) bitir(); return;
    }
    if (hal === "son") {
      var u = sonZaman(); if (oyna) { zaman += dt; if (zaman > u + 0.8) zaman = 0; $("zaman").value = Math.min(1, zaman / u) * 1000; } $("an").setAttribute("transform", "translate(" + (Math.min(1, zaman / u) * 360).toFixed(1) + ")"); C.kayittan(ek.ben.kayit, zaman, C.dis, C.kendi); C.rb.rotation.x = C.rb.rotation.z = 0; C.ic.count = 0; C.toplar(null); C.hayalet(ek.o.kayit, zaman, ek.o.atis);
      C.izCiz(C.iz, ek.ben.kayit, ek.ben.kayit.length, renk, ek.ben.c); C.izCiz(C.hIz, ek.o.kayit, ek.o.kayit.length, "hayalet", ek.o.c, HAYAL); sonKamera(dt);
    }
  }
  addEventListener("resize", C.boy); C.boy(); sec = P.LISTE[S.id].sec || sec; masa();
  (D.fonts && D.fonts.ready || Promise.resolve()).then(function () { requestAnimationFrame(kare); });
  window.SIM = { durum: function () { return { hal: hal, d: d, S: S, hy: hy }; }, adim: adim }; /* deneme betikleri için */
})();
