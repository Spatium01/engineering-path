/* Otonom kur: şerit, sahadaki tutamaklar, oynatma ve beş koşu. Zamanlayıcı hesap.js, program ağacı program.js, yerleşim serit.js, maket maket.js. */
(function () {
  "use strict";
  var H = HESAP, P = PROGRAM, O = GOREV, S = SERIT, M = window.MAKET, $ = function (q) { return document.querySelector(q); }, govde = document.body, PI = Math.PI, ANAHTAR = "ep-sim-otonom";
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function sv(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + "</svg>"; }
  var IKON = { ayni: sv('<path d="M4 9h16M4 15h16"/>'), yaris: sv('<path d="M6 21V4M6 5h12l-3 4 3 4H6"/>'), kosul: sv('<path d="M8.5 9a3.5 3.5 0 117 0c0 2.4-3.5 2.6-3.5 5M12 18.6v.1"/>'), tekrar: sv('<path d="M5 11a7 7 0 0112-4l2 2M19 5v4h-4M19 13a7 7 0 01-12 4l-2-2M5 19v-4h4"/>'), sure: sv('<circle cx="12" cy="13" r="8"/><path d="M12 8.5V13l3 2M9.5 2.5h5"/>'), sensor: sv('<path d="M2.5 12S6 5.5 12 5.5 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.600"/>'), tamam: sv('<path d="M5 13l4.500 4.500L19 7"/>'), olmadi: sv('<path d="M7 7l10 10M17 7L7 17"/>') };
  var EK = { sure: "Süre", sensor: "Sensör", kosul: "Koşul", tekrar: "Tekrar" }, GRUP = { ayni: "Aynı anda: hepsi bitince ilerler", yaris: "Yarış: ilk biten hepsini bitirir", kosul: "Koşul: haznede top varsa, yoksa", tekrar: "Tekrar: bitince baştan" };
  function sinif(k) { return "c-" + (H.KOMUT[k].sub || "bos") + (H.KOMUT[k].sub === "atici" ? " koyu" : ""); }
  function say(v, b) { return O.say(v, b); }

  var kayit; try { kayit = JSON.parse(localStorage.getItem(ANAHTAR)); } catch (e) { kayit = null; } if (!kayit || typeof kayit !== "object" || Array.isArray(kayit)) kayit = {}; ["bitti", "prog"].forEach(function (k) { if (!kayit[k] || typeof kayit[k] !== "object") kayit[k] = {}; });
  function yaz() { try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch (e) { /* kayıt kapalıysa oyun yine çalışır */ } }
  function saglam(l) { /* kayıttan gelen program bozuksa atılır */ return Array.isArray(l) && l.every(function (n) { return n && typeof n === "object" && (H.KOMUT[n.k] && !n.kol && (n.k !== "sur" || isFinite(n.x) && isFinite(n.y)) || /^(ayni|yaris|kosul|tekrar)$/.test(n.k) && Array.isArray(n.kol) && n.kol.length >= (n.k === "tekrar" ? 1 : 2) && n.kol.every(saglam)); }); }

  /* N: sapmasız koşu; B: beş koşu ya da null; gos: ekranda oynayan koşu */
  var gi = 0, g, p = [], N, B = null, gos, sec = null, t = 0, mod = null, Y, geriler = [], temiz = "", ix = 0, telif = 0, sonSoz = "";
  function gor(i) { return i === 20 ? O.SERBEST : O.G[i]; }
  function soyle(s) { if (s !== sonSoz) { sonSoz = s; $("#soz").textContent = s; $("#soz").className = s.length > 62 ? "uzun" : ""; } }

  function ac(i) {
    gi = i; g = gor(i); kayit.son = i; dur(); B = null; geriler = []; sec = null; t = 0; var k = kayit.prog[i]; if (!saglam(k) && g.tasi != null) k = kayit.prog[g.tasi]; p = P.numarala(saglam(k) ? P.kopya(k) : g.hazir ? g.hazir() : []);
    temiz = JSON.stringify(p); rafKur(); if (M) M.halka(g.halka); ekKapat(); soyle(g.y); $("#kay").scrollLeft = 0; degisti(true); yaz();
  }
  function degisti(ilk) { /* program değişti: sapmasız koşu hemen yeniden hesaplanır */
    if (!ilk) { var y = JSON.stringify(p); if (y !== temiz) { geriler.push(temiz); if (geriler.length > 60) geriler.shift(); temiz = y; } kayit.prog[gi] = P.kopya(p); yaz(); soyle(g.y); }
    dur(); B = null; taze(); t = 0; hepsiCiz();
  }
  function taze() { N = O.yargi(g, p, 0); gos = N; N.uc = ucu(N); }
  function ucu(k) { /* robotun son işi bitince oynatma da biter */ var i, a = 0, q = k.kare; for (i = q.length - 1; i > 0; i--) if (Math.abs(q[i][0] - q[i - 1][0]) + Math.abs(q[i][1] - q[i - 1][1]) + Math.abs(q[i][2] - q[i - 1][2]) > 1e-5 || q[i][5] !== q[i - 1][5] || q[i][6] !== q[i - 1][6]) { a = i * H.DT; break; } k.atilan.forEach(function (s) { a = Math.max(a, s.t + 1.6); }); if (k.bitti) a = Math.max(a, k.bitti); return Math.min(H.SURE, Math.max(a + (k.bitti ? 0.5 : 1.6), 1.5)); }
  function hepsiCiz() { seritCiz(); sahaCiz(); panelCiz(); aracCiz(); $("#geri").disabled = !geriler.length; if (!$("#ek").hidden && $("#ek").dataset.ne === "kod") kodCiz(); iste(); }

  /* ===== Şerit ===== */
  var kay = $("#kay"), ic = $("#ic"), blokK = $("#bloklar"), cet = $("#cetvel"), imlec = $("#imlec"), yuva = $("#yuva"), eskiEl = {};
  function olcek() { var W = kay.clientWidth, d = W < 700; return { s: d ? 44 : Math.max(50, (W - 56) / 20.6), rh: innerHeight <= 480 ? 44 : 48, bas: d ? 14 : 28, harf: d ? 7.9 : 8.4 }; }
  function sayac(n, z) { return n.k === "bekle" && !n.sens ? say(n.sn || 1) : null; }
  function uzarMi() { return gi >= 13; }
  function seritCiz() {
    Y = S.yerles(p, gos.iz, olcek()); ic.style.width = Math.ceil(Y.en + 34) + "px"; ic.style.height = Y.boy + 50 + "px"; var kalan = {}, ks = {};
    cet.textContent = ""; var cz = $("#cizgiler") || ic.insertBefore(el("div"), blokK); cz.id = "cizgiler"; cz.textContent = ""; var ox = -99; for (var i = 0; i <= 20; i++) { var x = Y.xt(i), c = el("i", "cz"); c.style.left = x - 1 + "px"; c.style.height = Math.max(Y.boy + 24, kay.clientHeight - 40) + "px"; cz.appendChild(c); if (x - ox > 30) { var s = el("span", "", i === 20 ? "20 sn" : i); s.style.left = x + "px"; cet.appendChild(s); ox = x; } }
    if (cet.lastChild && cet.lastChild.textContent === "20 sn") cet.lastChild.className = "son";
    function al(id, etiket, cls) { var e = eskiEl[id]; if (!e) { e = el(etiket); blokK.appendChild(e); } e.className = cls; kalan[id] = e; return e; }
    Y.grup.forEach(function (q) { var n = q.n, k = q.kopya ? "k" + n.id + "." + (ks[n.id] = (ks[n.id] || 0) + 1) : "g" + n.id, d = 0, a = q; for (var j = 0; j < Y.grup.length; j++) if (Y.grup[j] !== q && Y.grup[j].x <= q.x && Y.grup[j].x + Y.grup[j].w >= q.x + q.w && Y.grup[j].y < q.y) d++;
      var e = al(k, "div", "grup" + (d % 2 ? " g2" : "") + (q.kopya ? " kopya" : "") + (q.yok ? " yok" : "") + (sec === n.id && !q.kopya ? " secili" : "")); yer(e, q); e.innerHTML = ""; e.style.zIndex = d;
      var b = el("button", "basi", IKON[n.k]); b.type = "button"; b.dataset.id = n.id; b.setAttribute("aria-label", GRUP[n.k]); b.title = GRUP[n.k]; if (q.kopya) b.tabIndex = -1; e.appendChild(b);
      if (n.k === "kosul") q.satir.forEach(function (s) { var y = el("span", "dal", s.no ? "yoksa" : "varsa"); y.style.top = s.y - q.y + "px"; y.style.height = s.h + "px"; e.appendChild(y); });
      if (n.k === "kosul" || n.k === "tekrar") q.satir.forEach(function (s) { if (s.l.length) return; var y = el("i", "bosluk"), l = n.k === "kosul" ? 90 : 38; y.style.cssText = "left:" + l + "px;top:" + (s.y - q.y) + "px;height:" + s.h + "px;right:" + (n.sure ? 58 : 8) + "px"; e.appendChild(y); });
      if (n.k === "yaris") e.appendChild(el("i", "yarisuc")); if (n.sure) e.appendChild(saatEl(n));
    });
    Y.blok.forEach(function (q) { var n = q.n, K = H.KOMUT[n.k], k = q.kopya ? "k" + n.id + "." + (ks[n.id] = (ks[n.id] || 0) + 1) : "b" + n.id, son = q.z && q.z.son;
      var e = al(k, "button", "blok " + sinif(n.k) + (!K.son && !n.sens && !n.sure ? " acikuc" : "") + (q.kopya ? " kopya" : "") + (q.yok ? " yok" : "") + (sec === n.id && !q.kopya ? " secili" : "") + (son === "cakisma" ? " kesik" : "") + (!q.kopya && gos.suc === n.id && !gos.oldu && (B || son === "cakisma") ? " suc" : "")); yer(e, q); e.type = "button"; e.dataset.id = n.id; e.style.zIndex = 3; if (q.kopya) e.tabIndex = -1;
      e.setAttribute("aria-label", S.ad(n) + (n.sens ? ", sensörle biter" : "") + (n.sure ? ", en çok " + say(n.sure) + " sn" : "") + (q.yok ? ", çalışmadı" : "")); e.setAttribute("aria-pressed", sec === n.id);
      e.innerHTML = '<span class="g"></span><span class="m">' + S.ad(n) + "</span>"; var uc = el("span", "uc"); if (n.sens) uc.appendChild(el("i", "goz")); if (n.sure) uc.appendChild(saatEl(n)); else if (n.k === "bekle" && !n.sens) { var b = el("i", "tutac genis", say(n.sn || 1)); b.dataset.cek = "sn"; uc.appendChild(b); } else if (n.k === "sur" && !n.sens && uzarMi()) { b = el("i", "tutac"); b.dataset.cek = "hiz"; uc.appendChild(b); } if (uc.firstChild) e.appendChild(uc);
      q.el = e;
    });
    for (var id in eskiEl) if (!kalan[id]) eskiEl[id].remove(); eskiEl = kalan;
    var by = $(".bosyazi"); if (!p.length && !by) { by = el("div", "bosyazi", "Parçayı buraya bırak."); blokK.appendChild(by); } else if (p.length && by) by.remove();
  }
  function yer(e, q) { e.style.left = q.x + "px"; e.style.top = q.y + "px"; e.style.width = q.w + "px"; e.style.height = q.h + "px"; }
  function saatEl(n) { var e = el("i", "saat", say(n.sure)); e.style.fontStyle = "normal"; e.dataset.cek = "sure"; return e; }

  /* ===== Saha ===== */
  function durum(id) { var z = null; H.yapraklar(N.iz, function (q) { if (q.id === id && !z) z = q; }); return z; }
  function surler() { /* her Sür için başladığı yer: koşudan, hiç başlamadıysa bir önceki hedeften */ var a = [], son = [g.basla[0], g.basla[1]]; P.gez(p, function (n) { if (n.k !== "sur") return; var z = durum(n.id), k = z && N.kare[Math.round(z.t0 / H.DT)]; if (k) son = [k[3], k[4]]; a.push({ n: n, a: son, z: z }); son = [n.x, n.y]; }); return a; }
  function sahaCiz() {
    if (!M) return; var A = surler(), kutu = $("#noktalar"), s = "", odak = document.activeElement && document.activeElement.dataset.tut, son = N.kare[N.kare.length - 1];
    M.izYaz(M.iz, gos.kare, 0.075, function (q) { return q[9] & 2 ? M.RENK.toplayici : q[9] & 1 ? M.RENK.surus : M.RENK.bos; }, 0.01); M.izler.forEach(function (o, i) { var k = B && B[i]; if (k) M.izYaz(o, k.kare, 0.026, function () { return M.renk(k.oldu ? "#b5e0c4" : "#f08a86"); }, 0.02 + i * 0.012, (i - 2) * 0.075); else o.visible = false; }); if (B) M.iz.visible = gos !== N;
    kutu.textContent = ""; if (B) { $("#plan").innerHTML = ""; return; }
    A.forEach(function (q) { var n = q.n, e = M.ekran(n.x, n.y, 0), y = H.yol(q.a, n), secili = sec === n.id;
      if (!q.z || secili) s += '<path d="M' + y.map(function (v) { var w = M.ekran(v[0], v[1], H.yer(v[0], v[1])); return w[0].toFixed(1) + " " + w[1].toFixed(1); }).join("L") + '" stroke="#fff" stroke-dasharray="1 9"/>';
      nokta("hedef", n, e, secili, "Sür hedefi"); if (!secili) return; var o = M.ekran(y[24][0], y[24][1], H.yer(y[24][0], y[24][1])); if (y.boy > 0.8) nokta("egme", n, o, true, "Yolun ortası");
      var d = n.yon != null ? n.yon : Math.atan2(n.y - y[46][1], n.x - y[46][0]), u = M.ekran(n.x + Math.cos(d) * 0.85, n.y + Math.sin(d) * 0.85, 0); nokta("burun", n, u, true, "Robotun baktığı yön", Math.atan2(u[1] - e[1], u[0] - e[0])); s += '<path d="M' + e.join(" ") + "L" + u.join(" ") + '" stroke="#5190d6"/>'; });
    P.gez(p, function (n) { if (n.k !== "don" || sec !== n.id) return; var z = durum(n.id), k = N.kare[z ? Math.round(z.t0 / H.DT) : N.kare.length - 1], a = M.ekran(k[0], k[1], 0), u = M.ekran(k[0] + Math.cos(n.yon || 0), k[1] + Math.sin(n.yon || 0), 0); nokta("burun", n, u, true, "Dönülecek yön", Math.atan2(u[1] - a[1], u[0] - a[0])); s += '<path d="M' + a.join(" ") + "L" + u.join(" ") + '" stroke="#5190d6"/>'; });
    $("#plan").innerHTML = s;
    function nokta(ne, n, e, secili, ad, donuk) { var b = el("button", "nokta " + ne + (secili ? " secili" : ""), "<i></i>"); b.type = "button"; b.style.left = e[0] + "px"; b.style.top = e[1] + "px"; b.dataset.tut = ne + n.id; b.dataset.ne = ne; b.dataset.id = n.id; b.setAttribute("aria-label", ad + ". Ok tuşlarıyla oynat."); if (donuk != null) b.firstChild.style.transform = "rotate(" + (donuk + PI * 0.75) + "rad)"; kutu.appendChild(b); if (odak === ne + n.id) b.focus({ preventScroll: true }); }
  }
  function oyna(n, ne, x, y) { /* tutamak sahadaki (x, y) noktasına geldi */
    var A = surler().filter(function (q) { return q.n === n; })[0];
    if (ne === "hedef") { n.x = Math.round(H.kis(x, 0.45, 8) * 20) / 20; n.y = Math.round(H.kis(y, 0.45, H.BOY - 0.45) * 20) / 20; }
    else if (ne === "burun") { var m = [n.x, n.y]; if (n.k === "don") { var z = durum(n.id), k = N.kare[z ? Math.round(z.t0 / H.DT) : N.kare.length - 1]; m = [k[0], k[1]]; } n.yon = Math.round(Math.atan2(y - m[1], x - m[0]) / PI * 36) * PI / 36; }
    else { var a = A.a, dx = n.x - a[0], dy = n.y - a[1], l = Math.hypot(dx, dy) || 1, e = ((y - (a[1] + n.y) / 2) * dx - (x - (a[0] + n.x) / 2) * dy) / l / l; n.eg = Math.abs(e) < 0.03 ? 0 : Math.round(H.kis(e, -1.2, 1.2) * 100) / 100; }
  }

  /* ===== Beş koşu paneli ===== */
  function mini(k) { var s = ""; H.yapraklar(k.iz, function (q) { if (q.t1 - q.t0 < 0.03) return; s += '<s class="c-' + (H.KOMUT[q.k].sub || "bos") + '" style="left:' + q.t0 * 5 + "%;width:" + (q.t1 - q.t0) * 5 + '%;background:var(--c)"></s>'; }); return s; }
  function panelCiz() {
    var b = $("#bes"), tut = B ? B.filter(function (k) { return k.oldu; }).length : 0, bit = B && mod !== "bes", oldu = bit && tut >= O.gecer(g); b.textContent = "";
    $("#kac").textContent = bit ? "5’te " + tut + (g.serbest ? "" : tut < O.gecer(g) ? ", " + O.gecer(g) + " gerek" : "") : "Beş koşu"; if (bit && g.serbest) $("#kac").textContent = "Ortalama " + say(B.reduce(function (a, k) { return a + k.puan; }, 0) / 5, 0) + " top";
    for (var i = 0; i < 5; i++) { var k = B && B[i], u = bit && k, e = el("button", u ? k.oldu ? "iyi" : "kotu" : "", "<i>" + (u ? k.oldu ? IKON.tamam : IKON.olmadi : i + 1) + '</i><div class="mini">' + (k ? mini(k) : "") + (mod === "bes" ? "<u></u>" : "") + "</div><span>" + (u ? k.soz : "&nbsp;") + "</span>"); e.type = "button"; e.disabled = !u; e.dataset.i = i; e.setAttribute("aria-label", i + 1 + ". koşu" + (u ? ": " + k.soz : "")); e.setAttribute("aria-pressed", !!(u && gos === k)); b.appendChild(e); }
    var d = $("#dene"), o = $("#oynat"); d.textContent = "Beş koşu"; if (oldu && !g.serbest) d.innerHTML = gi < 19 ? "Sonraki<span>&nbsp;görev</span>" : "Serbest<span>&nbsp;kur</span>"; d.dataset.ne = oldu && !g.serbest ? "sonraki" : ""; d.disabled = !p.length || mod === "bes"; o.disabled = !p.length || mod === "bes"; oynatYaz(); $("#gorevler").innerHTML = gi === 20 ? "Serbest" : "Görev " + (gi + 1) + "<span>/20</span>";
  }
  function dene() {
    B = O.bes(g, p); B.forEach(function (k) { k.uc = ucu(k); }); gos = B[0]; sec = null; t = 0; mod = "bes"; govde.classList.add("oyna"); hepsiCiz(); soyle("Aynı otonom, beş ayrı koşu.");
    if (EP.calm) { t = 99; besBitti(); } else baslat();
  }
  var duyulan = null; /* aynı programı yeniden izlemek sessiz */
  function tekSonuc() { soyle(N.oldu ? "Bu koşu tuttu. Şimdi beş koşuda sına." : N.soz); if (duyulan !== N) { duyulan = N; tin(N.oldu ? "dogru" : "yanlis"); } }
  function tin(ad) { if (window.TINI) TINI.cal(ad); }
  function besBitti() {
    mod = null; govde.classList.remove("oyna"); if (M) M.hayaletler(null); var tut = B.filter(function (k) { return k.oldu; }).length, f = B.filter(function (k) { return !k.oldu; })[0];
    if (g.serbest) { soyle("En az " + Math.min.apply(null, B.map(function (k) { return k.puan; })) + ", en çok " + Math.max.apply(null, B.map(function (k) { return k.puan; })) + " top."); goster(B[0], 0); return; }
    tin(tut < O.gecer(g) ? "yanlis" : !kayit.bitti[gi] && O.G.every(function (q, i) { return i === gi || kayit.bitti[i]; }) ? "bitti" : "hedef");
    if (tut >= O.gecer(g)) { kayit.bitti[gi] = 1; yaz(); soyle(g.son); goster(B[0], B[0].uc); } else kosuGoster(B.indexOf(f));
  }
  function goster(k, an) { gos = k; t = H.kis(an, 0, H.SURE); hepsiCiz(); kaydir(true); }
  function kosuGoster(i) { var k = B[i], an = 0; dur(); if (!k.oldu) { var z = null; H.yapraklar(k.iz, function (q) { if (q.id === k.suc && !z) z = q; }); var o = k.olay.filter(function (e) { return e.id === k.suc; })[0]; an = o ? o.t + 0.4 : z ? Math.min(z.t1, k.uc) : k.uc; soyle(i + 1 + ". koşu: " + (k.soz === k.eksik || !k.eksik ? k.soz : k.soz + " " + k.eksik)); } else { an = k.uc; soyle(i + 1 + ". koşu tuttu" + (k.puan ? ": " + k.puan + " top." : ".")); } goster(k, an); }

  /* ===== Oynatma ===== */
  var once = 0, donuyor = false, ix2 = null;
  function iste() { if (!donuyor) { donuyor = true; once = 0; requestAnimationFrame(kare); } }
  function baslat() { iste(); }
  function dur() { if (mod === "bes") { B = null; if (M) M.hayaletler(null); } mod = null; govde.classList.remove("oyna"); oynatYaz(); }
  function oynatYaz() { var y = mod === "tek" ? "Dur" : "Oynat", o = $("#oynat"); o.innerHTML = sv(mod === "tek" ? '<path d="M8 5v14M16 5v14"/>' : '<path d="M7 5l12 7-12 7z"/>') + "<span>" + y + "</span>"; o.setAttribute("aria-label", y); }
  function kare(an) {
    var ms = once ? Math.min(an - once, 60) : 16, dt = 0, surdur = false; once = an; donuyor = false;
    if (mod === "tek") { dt = ms / 1000; t += dt; if (t >= gos.uc) { t = gos.uc; dur(); if (gos === N && !g.serbest) tekSonuc(); hepsiCiz(); } else surdur = true; }
    else if (mod === "bes") { dt = ms / 1000 * 3; t += dt; var uc = Math.max.apply(null, B.map(function (k) { return k.uc; })); if (t >= uc) { besBitti(); return; } surdur = true; }
    durumCiz(dt); var h = Y.xt(Math.min(t, H.SURE)); ix2 = ix2 == null || EP.calm || !mod ? h : ix2 + (h - ix2) * Math.min(1, ms / 60); if (Math.abs(ix2 - h) > 0.4) surdur = true; imlec.style.transform = "translateX(" + ix2.toFixed(1) + "px)"; if (mod) kaydir(); if (M) M.ciz(surdur ? ms : 0);
    if (surdur) { donuyor = true; requestAnimationFrame(kare); }
  }
  var sonAktif = "";
  function durumCiz(dt) {
    var a = {}, ids = {}, A = H.calisan(gos, t), y = ""; A.forEach(function (q) { var K = H.KOMUT[q.k], b = P.bul(p, q.id); if (K.sub) a[K.sub] = 1; if (q.k === "bekle" && b && b.n.sens) a.mesafe = 1; ids[q.id] = 1; if (b) y += '<span class="' + sinif(q.k) + '">' + S.ad(b.n) + "</span>"; });
    var az = t < gos.uc; Y.blok.forEach(function (b) { b.el.classList.toggle("calis", !!(mod && az && b.z && b.z.t0 <= t && t < b.z.t1)); });
    imlec.firstChild.textContent = say(Math.min(t, 20)); imlec.classList.toggle("solda", Y.xt(Math.min(t, 20)) < 30); cet.setAttribute("aria-valuenow", say(Math.min(t, 20)).replace(",", ".")); cet.setAttribute("aria-valuetext", say(Math.min(t, 20)) + " sn");
    if (!M) return; var q = M.robot(gos, Math.min(t, H.SURE), dt, t > 0 && az ? a : {}); if (mod === "bes") { M.hayaletler(B, Math.min(t, H.SURE)); M.toplar(B[0], Math.min(t, 20)); M.izler.forEach(function (o) { M.izKadar(o, Math.round(t / H.DT)); }); document.querySelectorAll("#bes u").forEach(function (e, i) { e.style.width = Math.max(0, 100 - t * 5) + "%"; }); } else M.toplar(gos, Math.min(t, 20));
    var k = $("#aktif"); if (mod === "bes" || !(t > 0 && az)) y = ""; if (y !== sonAktif) { k.innerHTML = y; sonAktif = y; } if (y) { var e = M.ekran(q[0], q[1], 0), w = k.offsetWidth; k.style.transform = "translate(" + Math.round(H.kis(e[0] - w / 2, 6, innerWidth - w - 6)) + "px," + Math.round(e[1] + (govde.clientWidth < 901 ? 34 : 58)) + "px)"; }
  }
  function kaydir(hemen) { var q = kay.scrollHeight > kay.clientHeight && Y.blok.filter(function (b) { return b.z && b.z.t0 <= t && t < b.z.t1; })[0]; if (q) { var u = blokK.offsetTop + q.y, a = kay.scrollTop, h = u + q.h + 10 > a + kay.clientHeight ? u + q.h + 10 - kay.clientHeight : u - 40 < a ? u - 40 : a; kay.scrollTop = hemen ? h : a + (h - a) * 0.2; }
    var x = Y.xt(Math.min(t, 20)), l = kay.scrollLeft, w = kay.clientWidth; if (Y.en <= w) return; if (x > l + w * 0.62 || x < l + 30) kay.scrollLeft = hemen ? x - w * 0.5 : l + (x - w * 0.5 - l) * 0.12; }

  /* ===== Düzenleme ===== */
  function secKur(id) { if (sec === id) return; sec = id; if (B) { B = null; gos = N; t = 0; soyle(g.y); } dur(); hepsiCiz(); }
  function yeniNokta(p0) { /* yeni Sür: önceki yerden 1,3 m ötede boş bir yer */ var i, a, x, y; for (i = 0; i < 16; i++) { a = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * PI / 8 + (p0[0] > 3 ? PI : 0); x = p0[0] + Math.cos(a) * 1.3; y = p0[1] + Math.sin(a) * 1.3; if (x > 0.6 && x < 7.8 && y > 0.6 && y < 7.4 && H.KUTU.every(function (k) { return x < k[0] - 0.6 || x > k[2] + 0.6 || y < k[1] - 0.6 || y > k[3] + 0.6; })) return [x, y]; } return p0; }
  function parca(k) { var n = P.yeni(k); if (k === "bekle") n.sn = 1; return n; }
  function yerlesti(n, nokta) { /* yeni parçanın ilk değeri, şeritteki yerine göre */
    if (n.k === "sur" && n.x == null) { if (nokta) { n.x = nokta[0]; n.y = nokta[1]; } else { var once = [g.basla[0], g.basla[1]]; P.gez(p, function (m) { if (m === n) once.dur = 1; if (m.k === "sur" && !once.dur) once = [m.x, m.y]; }); var q = yeniNokta(once); n.x = q[0]; n.y = q[1]; } n.x = Math.round(H.kis(n.x, 0.45, 8) * 20) / 20; n.y = Math.round(H.kis(n.y, 0.45, 7.6) * 20) / 20; }
    if (n.k === "don" && n.yon == null) n.yon = PI / 2; if (n.k === "kol" && n.asagi == null) { var a = false, d = 0; P.gez(p, function (m) { if (m === n) d = 1; if (m.k === "kol" && !d) a = m.asagi; }); n.asagi = !a; }
  }
  function ekTak(k, id) { var b = P.bul(p, id); if (!b) return false; if (k === "sure") { if (!b.n.sure) b.n.sure = 2; } else { if (!H.KOMUT[b.n.k] || !H.KOMUT[b.n.k].sens) { soyle(b.n.kol ? "Sensör’ü grubun değil, komutun üstüne bırak." : S.ad(b.n) + " zaten kendi sensörüyle biter."); return false; } b.n.sens = true; } sec = id; return true; }
  function birak(k, h, tasinan, nokta) { /* k: yeni parça; tasinan: şeritten kalkan düğüm; h: bırakma yeri */
    var n = tasinan;
    if (!n && (k === "sure" || k === "sensor")) return h && h.ustu ? ekTak(k, h.ustu.id) : false;
    if (!n && (k === "kosul" || k === "tekrar") && h.ustu) { n = P.sar(p, h.ustu.id, k); sec = n.id; return true; }
    if (!n && (k === "kosul" || k === "tekrar") && h.hepsi) { n = P.yeni(k); n.kol[0] = p.slice(); p.length = 0; p.push(n); sec = n.id; return true; }
    if (n) { var hd = h.alt || h.grup; if (hd && P.icinde(n, hd) || h.l && icListe(n, h.l)) return false; var ref = h.l && h.l[h.i], b = P.bul(p, n.id); if (h.l && b.l === h.l && (h.i === b.i || h.i === b.i + 1)) return false; b.l.splice(b.i, 1); if (h.l) h = { l: h.l, i: ref ? h.l.indexOf(ref) : h.l.length }; } else n = parca(k);
    P.ekle(p, n, h); yerlesti(n, nokta); P.topla(p); sec = n.id; return true;
  }
  function icListe(n, l) { return !!n.kol && n.kol.some(function (q) { return q === l || q.some(function (m) { return icListe(m, l); }); }); }
  function sil(id) { var b = P.bul(p, id); if (!b) return; b.l.splice(b.i, 1); P.topla(p); sec = null; degisti(); }
  function aracCiz() {
    var a = $("#arac"), b = sec && !B && P.bul(p, sec); a.textContent = ""; if (!b) return; function d(y, f) { var e = el("button", "", y); e.type = "button"; e.onclick = f; a.appendChild(e); }
    if (b.n.sens) d("Sensörü çıkar", function () { delete b.n.sens; degisti(); }); if (b.n.sure) d("Süreyi çıkar", function () { delete b.n.sure; degisti(); }); if (b.n.k === "sur" && b.n.yon != null) d("Yönü bırak", function () { delete b.n.yon; degisti(); }); if (b.n.k === "sur" && b.n.hiz < 1) d("Tam hız", function () { delete b.n.hiz; degisti(); }); d("Sil", function () { sil(b.n.id); });
  }
  function rafKur() { var r = $("#raf"); r.textContent = ""; r.scrollLeft = 0; g.raf.forEach(function (k) { var K = H.KOMUT[k], e = el("button", "parca " + (K ? sinif(k) : k === "sure" || k === "sensor" ? "ek" : "kap") + (g.yeni.indexOf(k) >= 0 && !kayit.bitti[gi] ? " yeni" : ""), (K ? "" : IKON[k]) + (K ? K.ad : EK[k])); e.type = "button"; e.dataset.k = k; r.appendChild(e); }); }
  function dokunEkle(k) { /* rafta dokunma: seçilinin yanına ya da sona */
    var b = sec && !B ? P.bul(p, sec) : null; if (B) { B = null; gos = N; }
    if (k === "sure" || k === "sensor") { if (!b) { P.gez(p, function (n) { if (H.KOMUT[n.k] && !H.KOMUT[n.k].son && !n.sens && !n.sure) b = b || { n: n }; }); } if (!b) return soyle("Önce şeritte bir parça seç."); if (ekTak(k, b.n.id)) degisti(); return; }
    if ((k === "kosul" || k === "tekrar") && b) { birak(k, { ustu: b.n }); return degisti(); } if (k === "tekrar" && p.length) { birak(k, { hepsi: 1 }); return degisti(); }
    if (birak(k, b ? { l: b.l, i: b.i + 1 } : { l: p, i: p.length })) { degisti(); var q = Y.blok.filter(function (q) { return q.id === sec; })[0]; if (q) kay.scrollLeft = Math.max(0, q.x + q.w - kay.clientWidth + 60); }
  }

  /* sürükleme: raftan, şeritten, sahadan */
  var su = null;
  function seritte(x, y) { var r = $("#serit").getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top - 14 && y <= r.bottom; }
  function yolda(x, y) { /* sahada bırakılan parça: yolun en yakın anında çalışan Sür */ var en = 60, r = null; surler().forEach(function (q) { H.yol(q.a, q.n).forEach(function (v) { var e = M.ekran(v[0], v[1], 0), d = Math.hypot(e[0] - x, e[1] - y); if (d < en) { en = d; r = q.n; } }); }); return r; }
  function hedefBul(x, y) {
    var tur = su.k === "sure" || su.k === "sensor" ? "ek" : su.k === "tekrar" ? "kap" : su.k === "kosul" ? "kosul" : "komut"; if (su.n) tur = "komut";
    if (seritte(x, y)) { var r = blokK.getBoundingClientRect(), h = S.bul(Y, p, x - r.left, Math.max(0, y - r.top), tur); return h; }
    if (!M || su.n) return null; var f = $("#yer").getBoundingClientRect(); if (x < f.left || x > f.right || y < f.top - 30 || y > f.bottom) return null;
    if (su.k === "sur") { var q = M.saha(x, y); if (q && q[0] > 0.2 && q[0] < 8.4 && q[1] > 0.2 && q[1] < 7.9) return { l: p, i: p.length, nokta: q, saha: 1 }; return null; }
    var n = yolda(x, y); if (!n) return null; if (tur !== "komut") return { ustu: { id: n.id }, saha: 1 }; var b = P.bul(p, n.id), sb = H.KOMUT[su.k].sub; if (sb && sb !== "surus" && su.k !== "at") return b.ata && (b.ata.k === "ayni" || b.ata.k === "yaris") ? { grup: b.ata.id, saha: 1 } : { alt: n.id, saha: 1 }; return { l: b.l, i: b.i + 1, saha: 1 };
  }
  function yuvaCiz(h) {
    yuva.hidden = !h || !!h.saha; if (!h || h.saha) return; var o = blokK.offsetTop, u = h.ustu; yuva.className = u || h.hepsi ? "ustu" : ""; if (h.hepsi) { yuva.style.cssText = "left:" + 14 + "px;top:" + (o - 3) + "px;width:" + Math.max(60, S.yerles(p, gos.iz, olcek()).blok.reduce(function (a, b) { return Math.max(a, b.x + b.w); }, 0) - 6) + "px;height:" + (Y.boy + 6) + "px"; return; }
    if (u) yuva.style.cssText = "left:" + u.x + "px;top:" + (u.y + o) + "px;width:" + u.w + "px;height:" + u.h + "px"; else if (h.w) yuva.style.cssText = "left:" + h.x + "px;top:" + (h.y + o) + "px;width:" + h.w + "px;height:7px"; else yuva.style.cssText = "left:" + (Math.max(h.x, 6) - 3) + "px;top:" + (h.y + o) + "px;width:6px;height:" + h.h + "px";
  }
  function hayalYap(e) { var h = e.cloneNode(true), r = e.getBoundingClientRect(); h.id = "hayal"; h.className = h.className.replace(/yeni|yok|secili|calis/g, ""); h.style.cssText = "width:" + Math.min(r.width, 220) + "px;height:" + r.height + "px"; govde.appendChild(h); return h; }
  addEventListener("pointerdown", function (o) {
    if (su && o.pointerId === su.id) bitir(o, true); if (o.button || su) return; var a = o.target, cek = a.closest("[data-cek]"), blok = a.closest(".blok"), bas = a.closest(".basi"), pr = a.closest(".parca"), nk = a.closest(".nokta");
    if (mod === "bes") return; var kim = blok || bas || cek && cek.closest(".grup");
    if (cek) { var gid = +(blok ? blok.dataset.id : cek.closest(".grup").querySelector(".basi").dataset.id), b = P.bul(p, gid); if (!b) return; if (B) { B = null; gos = N; } dur(); var z = durum(gid); su = { tip: "cek", ne: cek.dataset.cek, n: b.n, x: o.clientX, ilk: cek.dataset.cek === "hiz" ? b.n.hiz || 1 : b.n[cek.dataset.cek] || 1, sure: cek.dataset.cek === "hiz" ? surSure(b.n, z) : 1, s: olcek().s }; sec = gid; govde.classList.add("cek"); }
    else if (nk) { if (B) return; dur(); var n = P.bul(p, +nk.dataset.id).n; su = { tip: "nokta", ne: nk.dataset.ne, n: n, x: o.clientX, y: o.clientY }; if (sec !== n.id) { sec = n.id; hepsiCiz(); } }
    else if (kim) su = { tip: "tasi", n: P.bul(p, +kim.dataset.id).n, el: blok || kim.closest(".grup"), x: o.clientX, y: o.clientY, bas: !!bas };
    else if (pr) su = { tip: "raf", k: pr.dataset.k, el: pr, x: o.clientX, y: o.clientY };
    else if (a.closest("#cetvel")) { dur(); su = { tip: "zaman" }; panelCiz(); sar(o.clientX); } else return;
    su.id = o.pointerId; if (su.tip !== "raf") { try { ($("#tut")).setPointerCapture(o.pointerId); } catch (e) { /* sahte olayda yakalama olmaz */ } if (o.pointerType !== "mouse") o.preventDefault(); }
  });
  function surSure(n, z) { /* takılan Sür bitmez; uzatma yolun kendi süresine göre */ var q = surler().filter(function (a) { return a.n === n; })[0], v = H.ORNEK.v * (n.hiz || 1), y = H.yol(q.a, n).boy / v + 0.9; return z ? Math.min(z.t1 - z.t0, y) : y; }
  function sar(x) { var r = ic.getBoundingClientRect(), y = Y.tx(x - r.left); t = Math.round(y / 0.02) * 0.02; ix2 = null; iste(); }
  addEventListener("pointermove", function (o) {
    if (!su || o.pointerId !== su.id) return; var dx = o.clientX - su.x, dy = o.clientY - su.y;
    if (su.tip === "zaman") return sar(o.clientX);
    if (su.tip === "nokta") { if (!su.oldu && Math.hypot(dx, dy) < 4) return; su.oldu = true; var q = M.saha(o.clientX, o.clientY); if (q) { oyna(su.n, su.ne, q[0], q[1]); taze(); t = 0; hepsiCiz(); } return; }
    if (su.tip === "cek") { if (!su.oldu && Math.abs(dx) < 3) return; su.oldu = true; var n = su.n, v = su.ilk + dx / su.s; if (su.ne === "hiz") { n.hiz = Math.round(H.kis(su.ilk * su.sure / Math.max(0.1, su.sure + dx / su.s), 0.3, 1) * 20) / 20; if (n.hiz === 1) delete n.hiz; } else n[su.ne] = Math.round(H.kis(v, 0.2, 20) * 10) / 10; taze(); t = 0; hepsiCiz(); return; }
    if (su.raf != null) { $("#raf").scrollLeft = su.raf - dx; return; }
    if (!su.hayal) { if (Math.hypot(dx, dy) < 7) return; var R = $("#raf"); if (su.tip === "raf" && o.pointerType === "touch" && R.scrollWidth > R.clientWidth && Math.abs(dx) > 2 * Math.abs(dy)) { su.raf = R.scrollLeft + dx; return; } if (su.tip === "raf") { try { su.el.setPointerCapture(o.pointerId); } catch (e) { /* tarayıcı bıraktıysa sürer */ } } if (B) { B = null; gos = N; t = 0; hepsiCiz(); } dur(); su.hayal = hayalYap(su.el); su.kx = Math.min(60, su.x - su.el.getBoundingClientRect().left); govde.classList.add("surukle"); if (su.tip === "tasi") su.el.style.opacity = 0.25; }
    su.hayal.style.transform = "translate(" + (o.clientX - su.kx) + "px," + (o.clientY - (o.pointerType === "touch" ? 46 : 24)) + "px)"; su.px = o.clientX; su.py = o.clientY; hedefle(); if (!su.kayar) { su.kayar = true; requestAnimationFrame(kenar); }
  });
  function hedefle() { su.h = hedefBul(su.px, su.py); yuvaCiz(su.h); su.hayal.classList.toggle("disarda", !su.h); }
  function kenar() { /* parça şeridin kenarında tutulurken şerit kayar */
    if (!su || !su.hayal) return; var r = kay.getBoundingClientRect(), a = kay.scrollLeft, b = kay.scrollTop, k = seritte(su.px, su.py) && (su.px > r.right - 36 || su.px < r.left + 36 || su.py > r.bottom - 22 || su.py < r.top + 50); su.bek = k ? (su.bek || 0) + 1 : 0; if (su.bek > 18) { kay.scrollLeft += su.px > r.right - 36 ? 7 : su.px < r.left + 36 ? -7 : 0; kay.scrollTop += su.py > r.bottom - 22 ? 4 : su.py < r.top + 50 ? -4 : 0; } if (kay.scrollLeft !== a || kay.scrollTop !== b) hedefle(); requestAnimationFrame(kenar);
  }
  function bitir(o, iptal) {
    if (!su || o.pointerId !== su.id) return; var s = su; su = null; yuva.hidden = true; govde.classList.remove("surukle", "cek"); if (s.hayal) s.hayal.remove();
    if (s.raf != null) { engelle = performance.now(); return; } if (s.tip === "zaman") return; if (iptal) { hepsiCiz(); return; }
    if (s.tip === "nokta" || s.tip === "cek") { if (s.oldu) degisti(); else hepsiCiz(); return; }
    if (!s.hayal) { if (s.tip === "tasi") { if (s.bas && sec === s.n.id && (s.n.k === "ayni" || s.n.k === "yaris")) cevir(s.n); else if (sec === s.n.id && s.n.k === "kol") { s.n.asagi = !s.n.asagi; degisti(); } else if (s.bas && (s.n.k === "ayni" || s.n.k === "yaris")) { sec = s.n.id; cevir(s.n); } else secKur(s.n.id); } return; }
    s.birakti = true; engelle = performance.now(); if (s.tip === "raf") { if (s.h && birak(s.k, s.h, null, s.h.nokta)) degisti(); else hepsiCiz(); }
    else if (s.h) { if (birak(null, s.h, s.n)) degisti(); else hepsiCiz(); } else if (!seritte(o.clientX, o.clientY)) sil(s.n.id); else hepsiCiz();
  }
  var engelle = 0;
  function cevir(n) { n.k = n.k === "ayni" ? "yaris" : "ayni"; degisti(); soyle(GRUP[n.k] + "."); }
  addEventListener("pointerup", function (o) { bitir(o); }); addEventListener("pointercancel", function (o) { bitir(o, true); });
  $("#raf").addEventListener("click", function (o) { var b = o.target.closest(".parca"); if (b && performance.now() - engelle > 300) dokunEkle(b.dataset.k); });
  blokK.addEventListener("click", function (o) { if (o.detail) return; /* yalnız klavye: fare pointerup'ta işlendi */ var b = o.target.closest(".blok"), h = o.target.closest(".basi"); if (h) { var n = P.bul(p, +h.dataset.id).n; if (sec !== n.id) secKur(n.id); else if (n.k === "ayni" || n.k === "yaris") cevir(n); } else if (b) { n = P.bul(p, +b.dataset.id).n; if (sec === n.id && n.k === "kol") { n.asagi = !n.asagi; degisti(); } else secKur(n.id); } });
  kay.addEventListener("pointerdown", function (o) { if (!o.target.closest(".blok,.grup,#cetvel") && sec) { sec = null; hepsiCiz(); } });
  kay.addEventListener("scroll", function () { imlec.style.top = kay.scrollTop + "px"; });
  /* klavye: sağ-sol sırada taşır, aşağı öncekiyle aynı anda yapar, yukarı gruptan çıkarır, artı-eksi sayıyı değiştirir */
  blokK.addEventListener("keydown", function (o) {
    var e = o.target.closest("[data-id]"); if (!e) return; var id = +e.dataset.id, b = P.bul(p, id), n = b.n, k = o.key, A = { "+": 1, "-": -1 }[k];
    if (k === "Delete" || k === "Backspace") { o.preventDefault(); return sil(id); }
    if (A) { if (n.sure) n.sure = Math.round(H.kis(n.sure + A * 0.1, 0.2, 20) * 10) / 10; else if (n.k === "bekle") n.sn = Math.round(H.kis((n.sn || 1) + A * 0.1, 0.2, 20) * 10) / 10; else if (n.k === "sur" && uzarMi()) n.hiz = Math.round(H.kis((n.hiz || 1) - A * 0.05, 0.3, 1) * 20) / 20; else return; }
    else if (k === "ArrowLeft" && b.i) { b.l.splice(b.i, 1); b.l.splice(b.i - 1, 0, n); } else if (k === "ArrowRight" && b.i < b.l.length - 1) { b.l.splice(b.i, 1); b.l.splice(b.i + 1, 0, n); }
    else if (k === "ArrowDown" && b.i) { var o2 = b.l[b.i - 1]; b.l.splice(b.i, 1); P.ekle(p, n, o2.k === "ayni" || o2.k === "yaris" ? { grup: o2.id } : { alt: o2.id }); }
    else if (k === "ArrowUp" && b.ata) { b.l.splice(b.i, 1); var a = P.bul(p, b.ata.id); a.l.splice(a.i + 1, 0, n); } else return;
    o.preventDefault(); P.topla(p); sec = id; degisti(); var y = blokK.querySelector('[data-id="' + id + '"]'); if (y) y.focus();
  });
  $("#noktalar").addEventListener("keydown", function (o) { var e = o.target.closest(".nokta"), d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[o.key]; if (!e || !d) return; o.preventDefault(); if (dikMi()) d = [d[1], -d[0]]; var n = P.bul(p, +e.dataset.id).n, ne = e.dataset.ne; if (ne === "hedef") oyna(n, ne, n.x + d[0] * 0.1, n.y + d[1] * 0.1); else if (ne === "burun") n.yon = H.aci((n.yon == null ? 0 : n.yon) + (d[0] - d[1]) * -PI / 18); else n.eg = Math.round(H.kis((n.eg || 0) + (d[0] + d[1]) * 0.04, -1.2, 1.2) * 100) / 100; sec = n.id; degisti(); });
  $("#noktalar").addEventListener("focusin", function (o) { var id = +o.target.dataset.id; if (sec !== id && !su) { sec = id; hepsiCiz(); } });
  cet.addEventListener("keydown", function (o) { var d = { ArrowRight: 0.1, ArrowLeft: -0.1, PageUp: 1, PageDown: -1, Home: -99, End: 99 }[o.key]; if (!d) return; o.preventDefault(); dur(); t = H.kis(t + d, 0, o.key === "End" ? gos.uc : 20); panelCiz(); iste(); kaydir(); });

  /* ===== Düğmeler ===== */
  $("#oynat").onclick = function () { if (mod === "tek") { dur(); panelCiz(); iste(); return; } if (t >= gos.uc - 0.05) t = 0; if (EP.calm && t === 0) { /* hareketi azalt: sonu göster */ t = gos.uc; if (gos === N && !g.serbest) tekSonuc(); hepsiCiz(); return; } mod = "tek"; govde.classList.add("oyna"); sec = null; hepsiCiz(); baslat(); };
  $("#dene").onclick = function () { if (this.dataset.ne === "sonraki") ac(gi + 1); else dene(); };
  $("#bes").addEventListener("click", function (o) { var b = o.target.closest("button"); if (b && !b.disabled) kosuGoster(+b.dataset.i); });
  $("#geri").onclick = function () { if (!geriler.length) return; p = JSON.parse(geriler.pop()); temiz = JSON.stringify(p); kayit.prog[gi] = P.kopya(p); yaz(); sec = null; dur(); B = null; taze(); t = 0; soyle(g.y); hepsiCiz(); };
  $("#ipucu").onclick = function () { soyle(sonSoz === g.ip ? g.y : g.ip); };
  function ekKapat() { $("#ek").hidden = true; ["#gorevler", "#kodac", "#bilgi"].forEach(function (q) { $(q).setAttribute("aria-expanded", false); }); $("#panel").style.visibility = ""; }
  function ekAc(d, ne, f) { var k = $("#ek"), a = !k.hidden && k.dataset.ne === ne; ekKapat(); if (a) return; k.hidden = false; k.dataset.ne = ne; k.scrollTop = 0; $(d).setAttribute("aria-expanded", true); if (innerWidth > 900 && innerHeight > 480) $("#panel").style.visibility = "hidden"; f(); }
  function kacir(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function kodCiz() { $("#ek").innerHTML = "<h2>Java karşılığı</h2><pre>" + kacir(P.kod(p)).split("\n").map(function (y) { var b = y.search(/\S/) / 4; return '<span style="padding-left:' + (b * 13 + 26) + 'px">' + y.trim().replace(/(Commands\.\w+|\.(?:withTimeout|until|repeatedly))/g, "<b>$1</b>") + "\n</span>"; }).join("") + "</pre><p>surus, toplayici, atici, kamera ve hazne senin yazdığın alt sistemlerdir. Commands ve sarı adlar WPILib’indir; paket adları sürüme göre değişebilir.</p>"; }
  $("#kodac").onclick = function () { ekAc("#kodac", "kod", kodCiz); };
  $("#bilgi").onclick = function () { ekAc("#bilgi", "bilgi", function () { $("#ek").innerHTML = "<h2>Nasıl çalışıyor?</h2><dl><dt>Yan yana</dt><dd>sequence: biri bitince öbürü</dd><dt>Altlı üstlü</dt><dd>parallel: birlikte, hepsi bitince</dd><dt>Bayrak</dt><dd>race: ilk biten hepsini bitirir</dd><dt>Saat</dt><dd>withTimeout: en çok bu kadar</dd><dt>Göz</dt><dd>until: sensör görünce biter</dd><dt>Soru</dt><dd>either: varsa bu, yoksa öbürü</dd><dt>Halka</dt><dd>repeatedly: bitince baştan</dd></dl><p>Renk alt sistemdir: mavi sürüş, yeşil toplayıcı, kırmızı atıcı, sarı kamera. Aynı renkten iki komut birlikte çalışamaz. Burada sonra gelen öncekini keser; WPILib’de aynı gruba yazarsan kod hiç başlamadan hata verir, ayrı ayrı başlatırsan yeni gelen eskisini keser.</p><p>Tırtıklı uç: komut kendi bitmez.</p><p>Beş koşuda hız, besleme, top yerleri, kayma ve ortak robotun zamanı küçük sapmalar alır. Bir görevin beş şartı hep aynıdır; farkı programın yaratır.</p><p>Komutlar 20 ms’de bir döner. Otonom 20 sn, FUEL 1 puan. Hız, menzil, 10 topluk hazne, kayma ve FUEL dizilişi örnek değerdir.</p><p>Kaynak: 2026 Game Manual (REBUILT), WPILib komut tabanlı programlama belgeleri. Robot: Spatium, örnek robot.</p>"; }); };
  $("#gorevler").onclick = function () { ekAc("#gorevler", "liste", function () { var k = $("#ek"); k.innerHTML = "<h2>Görevler</h2><ol>" + O.G.map(function (q, i) { return '<li><button type="button" data-g="' + i + '"' + (i === gi ? ' aria-current="true"' : "") + "><b>" + (i + 1) + "</b>" + q.ad + (kayit.bitti[i] ? IKON.tamam + '<span class="sr">tamam</span>' : "") + "</button></li>"; }).join("") + '<li><button type="button" data-g="20"' + (gi === 20 ? ' aria-current="true"' : "") + "><b></b>Serbest kur</button></li><li><button type=\"button\" data-g=\"bas\"><b></b>Bu görevi baştan al</button></li></ol>"; var c = k.querySelector("[aria-current]"); if (c) c.scrollIntoView({ block: "center" }); }); };
  $("#ek").addEventListener("click", function (o) { var b = o.target.closest("[data-g]"); if (!b) return; if (b.dataset.g === "bas") { delete kayit.prog[gi]; ac(gi); } else ac(+b.dataset.g); });
  addEventListener("keydown", function (o) { if (o.key === "Escape") { if (su) { var s = su; su = null; if (s.hayal) s.hayal.remove(); yuva.hidden = true; govde.classList.remove("surukle", "cek"); hepsiCiz(); } else ekKapat(); } if ((o.ctrlKey || o.metaKey) && o.key === "z") { o.preventDefault(); $("#geri").click(); } if (o.key === " " && !o.target.closest("button,a,[role=slider]") && p.length && mod !== "bes") { o.preventDefault(); $("#oynat").click(); } });

  /* ===== Yerleşim ===== */
  function dikMi() { return innerWidth <= 900 && innerHeight > innerWidth; }
  function yerles() { if (M) { var r = $("#yer").getBoundingClientRect(), m = innerWidth <= 900 || innerHeight <= 480 ? 4 : 10; M.yerles({ left: r.left + m + (innerWidth > 900 ? 14 : 0), top: r.top + m, width: Math.max(80, r.width - 2 * m - (innerWidth > 900 ? 14 : 0)), height: Math.max(80, r.height - 2 * m) }, dikMi()); } if (p && N) hepsiCiz(); }
  if (!M) $("#yok").hidden = false;
  addEventListener("resize", yerles); ac(H.kis(Math.round(+kayit.son || 0), 0, 20)); yerles(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(yerles);
  window.OTONOM = { durum: function () { return { gi: gi, t: t, mod: mod, prog: P.kopya(p), sec: sec, oldu: B ? B.map(function (k) { return k.oldu; }) : null, bitti: Object.keys(kayit.bitti).length, soz: sonSoz }; } }; /* deneme betiği okur */
})();
