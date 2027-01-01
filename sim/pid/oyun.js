/* PID sensin: elle sürme, sürgüler, eğri, görevler. Hesap hesap.js, çizim sahne.js. */
(function () {
  "use strict";
  var D = document, B = D.body, H = HESAP, S, AD = "ep-sim-pid", vir = H.vir, AYAR = { P: ["P", "Uzaklık kadar iter"], I: ["I", "Biriken hatayı kapatır"], D: ["D", "Hıza karşı koyar"], G: ["kG", "Kolun ağırlığını taşır"] };
  function $(i) { return D.getElementById(i); }
  function ekle(ata, tur, cls, yazi) { var e = D.createElement(tur); if (cls) e.className = cls; if (yazi != null) e.textContent = yazi; ata.append(e); return e; }
  var kayit; try { kayit = JSON.parse(localStorage.getItem(AD)); } catch (e) { kayit = null; } if (!kayit || typeof kayit !== "object" || Array.isArray(kayit)) kayit = {}; if (!kayit.bitti || typeof kayit.bitti !== "object") kayit.bitti = {}; if (!kayit.el || typeof kayit.el !== "object") kayit.el = {};
  function yaz() { try { localStorage.setItem(AD, JSON.stringify(kayit)); } catch (e) { /* kayıt kapalıysa oyun yine çalışır */ } }

  var no = 0, g, m, hal = "", ayar = { P: 5, I: 0, D: 0, G: 0 }, onceki = null, birik = 0, sonT = 0, canli = false, bos = 0, c2 = $("egri").getContext("2d"), cizim = null, olc = null; /* cizim: oyuncunun koşudan önce çizdiği eğri, m.iz ile aynı aralıkta */
  function ol(h) { hal = h; B.dataset.hal = h; tahminYaz(); uyan(); }
  function dugmeler(a, y) { [["ana", a], ["yan", y]].forEach(function (q) { var b = $(q[0]); b.hidden = !q[1]; if (q[1]) { b.textContent = q[1][0]; b.onclick = q[1][1]; } }); }
  function yazilar(h, c) { $("baslik").textContent = h; $("cumle").textContent = c; }
  function elAdi() { return H.GOREV.findIndex(function (q) { return q.sen === g.sen; }); } /* aynı deneyi paylaşan görevler aynı elle denemeyi gösterir */
  function hayalet() { var e = kayit.el[elAdi()]; return Array.isArray(e) && e.length > 50 ? e : null; }

  /* ===== Görev ===== */
  function gorevKur(i) {
    no = i; g = H.GOREV[i]; onceki = cizim = null; history.replaceState(null, "", "#" + (i + 1)); var a = $("ayarlar"); a.textContent = "";
    g.ayar.forEach(function (k) { var l = ekle(a, "label"), r, o, q = H.ARALIK[k]; l.style.setProperty("--r", "var(--" + k + ")"); l.title = AYAR[k][1]; ekle(l, "span", "", AYAR[k][0]); r = ekle(l, "input"); r.type = "range"; r.min = q[0]; r.max = q[1]; r.step = q[2]; r.value = ayar[k]; o = ekle(l, "output"); function goster() { o.textContent = vir(+r.value, q[2] < 1 ? 1 : 0); r.setAttribute("aria-valuetext", AYAR[k][0] + " " + o.textContent + ". " + AYAR[k][1]); } goster(); r.oninput = function () { ayar[k] = +r.value; goster(); if (hal !== "hazir") { saklaOnceki(); hazir(true); } }; });
    S.kur(g); gorevCiz(); hazir(); yerles();
  }
  function gorevCiz() { var n = $("gorevler"); n.textContent = ""; H.GOREV.forEach(function (q, i) { var b = ekle(n, "button", kayit.bitti[i] ? "bitti" : "", i + 1); b.type = "button"; b.setAttribute("aria-label", "Görev " + (i + 1) + ": " + q.ad + (kayit.bitti[i] ? ", bitti" : "")); if (i === no) b.setAttribute("aria-current", "true"); b.onclick = function () { gorevKur(i); }; }); }
  function saklaOnceki() { if (m && m.k && m.iz.length > 60) onceki = m.iz; }
  function katsayi() { var k = {}; g.ayar.forEach(function (a) { k[a] = ayar[a]; }); return k; }
  function hazir() { if (hal === "son") cizim = null; m = new H.Kol(g, g.el ? null : katsayi()); S.sifirla(); S.koy(m, 0); yazilar(g.ad, g.soz); dugmeler([g.el ? "Başla" : "Dene", g.el ? elBekle : dene], g.el ? null : ["Elle dene", elBekle]); $("olcu").textContent = ""; if (g.sart) sartlar(); ol("hazir"); gosterge(); }
  function sartlar() { var s = g.sart, l = [["Kalan hata", s.kalan + "°"], ["Aşma", s.asma, "°"], ["Durulma", s.durul, " sn"], ["Sallanma", s.salinim, "°"]]; $("olcu").textContent = ""; l.forEach(function (q) { if (q[1] != null) kart(q[0], "en çok " + (q[2] ? String(q[1]).replace(".", ",") + q[2] : q[1])); }); }
  function kart(ad, deger, cls, sinir) { var d = ekle($("olcu"), "div", cls), t = ekle(d, "dt", "", ""); ekle(t, "span", "", ad); if (sinir) ekle(t, "span", "", sinir); ekle(d, "dd", "", deger); return d; }

  /* ===== Önce çiz, sonra bak: isteğe bağlı, yalnız kontrolcü çalışırken ===== */
  function tahminYaz() {
    var e = $("tahmin"), bek = !g.el && hal === "hazir", s = bek ? cizim ? "Çizdin, şimdi dene." : "İstersen önce çiz: kol nasıl gider?" : hal === "son" && m.k && cizim ? H.fark(cizim, m) : ""; if (bek || hal === "son" && !g.el) B.dataset.ciz = ""; else delete B.dataset.ciz;
    e.hidden = !s; e.children[0].textContent = s; e.children[1].hidden = !(bek && cizim);
  }
  function cizIsle(o) { /* fare nerede: süre ve açı; iki olay arası doldurulur */
    var r = $("egri").getBoundingClientRect(), n = Math.round(g.sen.T / 0.02), i = H.kis(Math.round((o.clientX - r.left - olc.x0) / olc.w * n) - 1, 0, n - 1), q = H.kis(olc.a0 + (olc.y0 - (o.clientY - r.top)) / olc.yk, H.ALT / H.RAD, olc.a1), p = fare.son || [i, q], j, d = Math.abs(i - p[0]);
    if (!cizim) cizim = new Array(n).fill(null); for (j = 0; j <= d; j++) cizim[p[0] + Math.sign(i - p[0]) * j] = p[1] + (q - p[1]) * (d ? j / d : 1); fare.son = [i, q];
  }
  var fare = null;
  $("egri").addEventListener("pointerdown", function (o) { if (o.button || !("ciz" in B.dataset)) return; fare = { x: o.clientX, y: o.clientY, son: null }; $("egri").setPointerCapture(o.pointerId); });
  $("egri").addEventListener("pointermove", function (o) { if (!fare) return; if (!fare.son) { if (Math.hypot(o.clientX - fare.x, o.clientY - fare.y) < 5) return; if (hal === "son") { saklaOnceki(); hazir(); } cizIsle({ clientX: fare.x, clientY: fare.y }); } cizIsle(o); egri(); }); /* tek tık bir şey bozmaz */
  ["pointerup", "pointercancel"].forEach(function (t) { $("egri").addEventListener(t, function () { if (!fare) return; fare = null; if (cizim && cizim.filter(function (q) { return q != null; }).length < 25) cizim = null; else if (t === "pointerup") tin("sec"); tahminYaz(); egri(); }); });
  $("tahmin").querySelector("button").onclick = function () { cizim = null; tahminYaz(); egri(); };

  function tin(ad) { if (window.TINI) TINI.cal(ad); }
  /* ===== Koşular ===== */
  function dene() { saklaOnceki(); m = new H.Kol(g, katsayi()); S.sifirla(); birik = 0; if (hal === "son") yazilar(g.ad, g.soz); sartlar(); dugmeler(["Durdur", hazir], ["Sona git", function () { while (!m.bitti) m.adim(); }]); ol("kos"); }
  function elBekle() { m = new H.Kol(g, null); S.sifirla(); S.koy(m, 0); $("olcu").textContent = ""; yazilar(g.el ? g.ad : "Elle dene", "Fareyi sahneye götür: ortası 0 volt, yukarısı kaldırır, aşağısı indirir. Orta çizgiye gelince başlar. Ok tuşları da olur."); dugmeler(["Vazgeç", hazir]); ol("bekle"); gosterge(); }
  function elBasla() { if (hal === "bekle" && m.el >= 0) { birik = 0; ol("elle"); } }
  function bitir() {
    var el = !m.k, o = m.olc(), son = no === H.GOREV.length - 1; if (el) { kayit.el[elAdi()] = m.iz.map(Math.round); yaz(); }
    if (el && !g.el) { hazir(); yazilar("Senin eğrin kaldı", "Hedefe 8 dereceden yakın " + vir(o.bant, 1) + " sn kaldın. Şimdi aynı işi kontrolcüye yaptır."); return; }
    var ok = m.basari(); tin(!ok ? "yanlis" : !kayit.bitti[no] && H.GOREV.every(function (q, i) { return i === no || kayit.bitti[i]; }) ? "bitti" : "hedef"); if (ok) { kayit.bitti[no] = 1; yaz(); gorevCiz(); } yazilar(ok ? g.el ? "Zormuş" : "Oturdu" : "Olmadı", m.neden()); $("olcu").textContent = ""; m.sonuclar().forEach(function (r) { kart(r[0], r[1], r[2] ? "tamam" : "kotu", r[3] != null ? "sınır " + String(r[3]).replace(".", ",") : ""); });
    var h = hayalet(); if (!el && h) { var n = 0, t = 0, i = 0, he = 0; for (; i < h.length; i++) { t = i * 0.02; g.sen.olay.forEach(function (q) { if (q.hedef != null && t >= q.t) he = q.hedef; }); if (Math.abs(h[i] - he) <= 8) n += 0.02; } kart("8° içinde", "Sen " + vir(n, 1) + " sn, PID " + vir(o.bant, 1) + " sn", "genis"); }
    dugmeler(ok ? [son ? "Başa dön" : "Sonraki görev", function () { gorevKur(son ? 0 : no + 1); }] : ["Yeniden dene", g.el ? elBekle : dene], ok ? ["Yeniden", g.el ? elBekle : dene] : g.el ? ["Sonraki görev", function () { gorevKur(1); }] : ["Elle dene", elBekle]); ol("son"); gosterge(); $("ana").focus({ preventScroll: true });
  }

  /* ===== Göstergeler ===== */
  function gosterge() {
    var v = m.V, d = $("volt"), i = d.querySelector("i"), u = d.querySelector("u"), ek = m.k ? H.VM : H.ELV, y = function (x) { return H.kis(50 - x / ek * 50, 0, 100); }; d.querySelector("b").textContent = (v < -0.05 ? "−" : "") + vir(Math.abs(v), 1) + " V"; i.style.top = Math.min(50, y(v)) + "%"; i.style.height = Math.min(1, Math.abs(v) / ek) * 50 + "%"; u.hidden = hal !== "elle" && hal !== "bekle"; u.style.top = y(m.el) + "%";
    if (g.el && (hal === "elle" || hal === "bekle")) { if (!$("olcu").children.length) kart("Yeşil bölgede", "", "genis"); $("olcu").querySelector("dd").textContent = vir(m.bant, 1) + " / " + g.el + " sn"; } egri();
  }
  function egri() {
    var cv = $("egri"), W = cv.clientWidth, Y = cv.clientHeight, p = Math.min(2, devicePixelRatio || 1), c = c2; if (cv.width !== Math.round(W * p) || cv.height !== Math.round(Y * p)) { cv.width = Math.round(W * p); cv.height = Math.round(Y * p); }
    var st = getComputedStyle(B), altBosluk = parseFloat(st.getPropertyValue("--egri-alt")), dar = !!altBosluk, satir = Y - (dar ? altBosluk - 20 : 12);
    var T = g.sen.T, x0 = 20, w = W - 48, a0 = -50, a1 = 100, ust = 6, alt = Y - (altBosluk || 34), x = function (t) { return x0 + t / T * w; }, y = function (q) { return alt - 6 - (q - a0) / (a1 - a0) * (alt - ust - 12); }, ol = g.sen.olay, h = [], b = g.el ? 8 : 3;
    olc = { x0: x0, w: w, a0: a0, a1: a1, y0: alt - 6, yk: (alt - ust - 12) / (a1 - a0) };
    c.setTransform(p, 0, 0, p, 0, 0); c.clearRect(0, 0, W, Y); c.fillStyle = st.getPropertyValue("--k"); c.beginPath(); if (c.roundRect) c.roundRect(x0, ust, w, alt - ust, 18); else c.rect(x0, ust, w, alt - ust); c.fill(); c.save(); c.clip();
    ol.forEach(function (o) { if (o.hedef != null) h.push([o.t, o.hedef]); }); h.forEach(function (q, i) { var x1 = x(q[0]), x2 = x(h[i + 1] ? h[i + 1][0] : T); c.globalAlpha = 0.4; c.fillStyle = "#9fc5ad"; c.fillRect(x1, y(q[1] + b), x2 - x1, y(q[1] - b) - y(q[1] + b)); c.globalAlpha = 1; c.fillRect(x1, y(q[1]) - 1, x2 - x1, 2); });
    ol.forEach(function (o) { if (o.hedef != null) return; c.fillStyle = "#fff"; c.globalAlpha = 0.5; c.fillRect(x(o.t) - 1, ust, 2, alt - ust); c.globalAlpha = 1; });
    function cizgi(iz, renk, kal, kesik) { c.strokeStyle = renk; c.lineWidth = kal; c.lineJoin = "round"; c.setLineDash(kesik || []); c.beginPath(); iz.forEach(function (q, i) { if (q != null) c[i && iz[i - 1] != null ? "lineTo" : "moveTo"](x((i + 1) * 0.02), y(q)); }); c.stroke(); c.setLineDash([]); }
    if (m.k && cizim) { if (m.iz.length > 1) { /* çizginle kolun arası */ c.fillStyle = "#ea6565"; c.globalAlpha = 0.28; c.beginPath(); for (var i = 0, b0 = -1; i <= m.iz.length; i++) { var dolu = i < m.iz.length && cizim[i] != null; if (dolu && b0 < 0) b0 = i; if (!dolu && b0 >= 0) { var j; for (j = b0; j < i; j++) c[j > b0 ? "lineTo" : "moveTo"](x((j + 1) * 0.02), y(cizim[j])); for (j = i - 1; j >= b0; j--) c.lineTo(x((j + 1) * 0.02), y(m.iz[j])); c.closePath(); b0 = -1; } } c.fill(); c.globalAlpha = 1; } cizgi(cizim, "#ea6565", 3, [9, 6]); }
    var el = m.k && hayalet(); if (el) cizgi(el, "#fbbf24", 2.5, [3, 6]); if (onceki && m.k) { c.globalAlpha = 0.5; cizgi(onceki, "#fff", 1.5); c.globalAlpha = 1; } if (m.iz.length > 1) { cizgi(m.iz, "#fff", 3.5); c.fillStyle = "#fff"; c.beginPath(); c.arc(x(m.t), y(m.q / H.RAD), 6, 0, 7); c.fill(); }
    c.restore(); c.fillStyle = "#fff"; c.textBaseline = "alphabetic"; c.font = '600 15px "IBM Plex Sans",sans-serif'; c.textAlign = "left"; ol.forEach(function (o, i) { var ye = o.hedef != null ? "Hedef " + o.hedef + "°" : o.yuk ? "Ağırlık" : "Darbe", xx = x(o.t); if (o.hedef != null) { var sn = ol.slice(i + 1).filter(function (q) { return q.hedef != null; })[0]; c.textAlign = "right"; c.fillText(ye, x(sn ? sn.t : T) - 12, y(o.hedef + b) - 7); c.textAlign = "left"; } else c.fillText(ye, xx + 8, ust + 22); });
    c.font = (dar ? '500 14px' : '500 15px') + ' "IBM Plex Sans",sans-serif';
    c.fillText("0", x0 + 4, satir); c.textAlign = "right"; c.fillText(T + " sn", x0 + w - 4, satir);
    c.textAlign = "left";
    var xx = x0 + (dar ? 28 : 60), cizgiBoy = dar ? 16 : 30, metinX = cizgiBoy + (dar ? 6 : 8), aralik = dar ? 12 : 30;
    [["Kol", "#fff", 3.5, null, true], ["Önceki", "rgba(255,255,255,.5)", 1.5, null, onceki && m.k], ["Elle sen", "#fbbf24", 2.5, [3, 6], el], ["Çizgin", "#ea6565", 3, [9, 6], m.k && cizim]].forEach(function (q) {
      if (!q[4]) return;
      c.strokeStyle = q[1]; c.lineWidth = q[2]; c.setLineDash(q[3] || []);
      c.beginPath(); c.moveTo(xx, satir - 5); c.lineTo(xx + cizgiBoy, satir - 5); c.stroke(); c.setLineDash([]);
      c.fillText(q[0], xx + metinX, satir); xx += metinX + c.measureText(q[0]).width + aralik;
    });
  }

  /* ===== Fare, klavye, döngü ===== */
  var alan; function yerles() {
    var x = $("panel").getBoundingClientRect().right, e = $("egri").getBoundingClientRect().top;
    var sag = innerWidth >= 768 && innerWidth < 1280 ? $("volt").getBoundingClientRect().left - 10 : innerWidth - 130;
    alan = { x: x, y: 74, w: sag - x, h: e - 80 }; S.kadraj(alan); gosterge();
  }
  addEventListener("pointermove", function (o) { if (dar.open || hal !== "elle" && hal !== "bekle" || o.clientX < alan.x) return; m.el = H.kis((alan.y + alan.h / 2 - o.clientY) / (alan.h / 2) * H.ELV, -H.ELV, H.ELV); if (hal === "bekle") elBasla(); gosterge(); uyan(); });
  addEventListener("keydown", function (o) { if (dar.open) return;
    var v = { ArrowUp: 0.5, ArrowDown: -0.5 }[o.key]; if (v && (hal === "elle" || hal === "bekle")) { o.preventDefault(); m.el = H.kis(Math.round((m.el + v) * 2) / 2, -H.ELV, H.ELV); elBasla(); gosterge(); return; }
    if (o.key !== " " || o.repeat || (o.target.closest && o.target.closest("button,a"))) return; o.preventDefault(); $("ana").click();
  });
  /* Açık görev ve süre korunur. Modal pencere, tahmin sorusu dahil arka planı kilitler. */
  var dar = $("dar");
  dar.oncancel = function (o) { o.preventDefault(); };
  function pencere() {
    if (innerWidth < 768) { if (!dar.open) dar.showModal(); }
    else if (dar.open) dar.close();
  }
  pencere();
  function uyan() { bos = 0; if (!canli) { canli = true; sonT = 0; requestAnimationFrame(kare); } }
  function kare(t) { if (dar.open) { canli = false; return; } if (!canli) return; requestAnimationFrame(kare); if (D.hidden || !S.gec(t)) return; var dt = sonT ? Math.min(0.05, (t - sonT) / 1000) : 0.016; sonT = t; adim(dt); if (bos > 10) canli = false; }
  function adim(dt) { /* her şey durunca çizim de durur */
    var kos = hal === "kos" || hal === "elle"; if (kos) { birik += dt; while (birik >= H.DT && !m.bitti) { m.adim(); birik -= H.DT; } } S.koy(m, dt); if (kos) { gosterge(); if (m.bitti) bitir(); } S.ciz(); bos = kos ? 0 : bos + 1;
  }
  addEventListener("resize", function () { pencere(); if (dar.open || !S) return; S.boy(); yerles(); uyan(); }); D.addEventListener("visibilitychange", function () { sonT = 0; if (D.hidden && hal === "elle") elBekle(); });
  addEventListener("hashchange", function () { var i = +location.hash.slice(1) - 1; if (H.GOREV[i] && i !== no) gorevKur(i); });
  Promise.all([D.fonts.load('600 40px "IBM Plex Sans"', "5m"), D.fonts.load('500 17px "IBM Plex Sans"')]).catch(function () { /* yazı tipi gelmezse yedeği kullanılır */ }).then(function () {
    S = window.SAHNE(); if (!S) { $("yok").hidden = false; return; }
    var i = +location.hash.slice(1) - 1; if (!H.GOREV[i]) { i = H.GOREV.findIndex(function (q, n) { return !kayit.bitti[n]; }); if (i < 0) i = 0; } gorevKur(i);
    window.SIM = { S: S, adim: adim, durum: function () { return { no: no, hal: hal, m: m, ayar: ayar, cizim: cizim, olc: olc, alan: alan, canli: canli }; } }; /* deneme betikleri için */
  });
})();
