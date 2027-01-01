/* Son 10 saniye: çizelge, eğri, görevler. Hesap hesap.js, çizim sahne.js. */
(function () {
  "use strict";
  var D = document, B = D.body, H = HESAP, S, K = 4, AD = "ep-sim-son10", RENK = { sur: "#7fb0e6", at: "#fbbf24", kol: "#9fc5ad", hava: "#f5f4f4", tir: "#ea6565" }, vir = H.vir;
  function $(i) { return D.getElementById(i); }
  function ekle(ata, tur, cls, yazi) { var e = D.createElement(tur); if (cls) e.className = cls; if (yazi != null) e.textContent = yazi; ata.append(e); return e; }
  var kayit; try { kayit = JSON.parse(localStorage.getItem(AD)); } catch (e) { kayit = null; } if (!kayit || typeof kayit !== "object" || Array.isArray(kayit)) kayit = {}; if (!kayit.bitti || typeof kayit.bitti !== "object") kayit.bitti = {};
  function yaz() { try { localStorage.setItem(AD, JSON.stringify(kayit)); } catch (e) { /* kayıt kapalıysa oyun yine çalışır */ } }

  var no = 0, g, plan, m, iz = [], hal = "", sat = {}, birik = 0, sonT = 0, canli = false, bos = 0, kapan = 0, c2 = $("egri").getContext("2d"), alan;
  function ol(h) { hal = h; B.dataset.hal = h; uyan(); }
  function dugmeler(a, y) { [["ana", a], ["yan", y]].forEach(function (q) { var b = $(q[0]); b.hidden = !q[1]; if (q[1]) { b.textContent = q[1][0]; b.onclick = q[1][1]; } }); }
  function yazilar(h, c) { $("baslik").textContent = h; $("cumle").textContent = c; }

  /* ===== Görev ===== */
  function gorevKur(i) {
    no = i; g = H.GOREV[i]; plan = {}; iz = []; g.is.forEach(function (k) { plan[k] = { t: g.bas[k], kis: false }; }); history.replaceState(null, "", "#" + (i + 1));
    var s = $("satirlar"); s.textContent = ""; sat = {}; g.is.forEach(function (k) {
      var e = ekle(s, "div", "satir2"), a = ekle(e, "div", "ad"), r = ekle(e, "div", "ry"), o = {}; e.style.setProperty("--r", RENK[k]); ekle(a, "span", "", H.AD[k]);
      if (g.kisik && k !== "hava") { o.kis = ekle(a, "button", "kis", "Kısık"); o.kis.type = "button"; o.kis.setAttribute("aria-label", H.AD[k] + " kısık güçte"); o.kis.onclick = function () { if (hal === "oyna") return; tin("sec"); plan[k].kis = !plan[k].kis; duzenle(); }; }
      o.kutu = ekle(r, "div", "kutu"); o.kutu.tabIndex = 0; o.kutu.setAttribute("role", "slider"); o.kutu.setAttribute("aria-label", H.AD[k] + " başlangıcı"); o.kutu.setAttribute("aria-valuemin", 0); o.kutu.setAttribute("aria-valuemax", H.SON); o.dolu = ekle(r, "i"); o.yazi = ekle(r, "em"); o.ray = r; sat[k] = o; tut(k, o);
    });
    S.kur(g); S.kes(); gorevCiz(); hazir(); yerles();
  }
  function gorevCiz() { var n = $("gorevler"); n.textContent = ""; H.GOREV.forEach(function (q, i) { var b = ekle(n, "button", kayit.bitti[i] ? "bitti" : "", i + 1); b.type = "button"; b.setAttribute("aria-label", "Görev " + (i + 1) + ": " + q.ad + (kayit.bitti[i] ? ", bitti" : "")); if (i === no) b.setAttribute("aria-current", "true"); b.onclick = function () { gorevKur(i); }; }); }
  function hazir() { m = new H.Mac(g, plan); S.sifirla(); S.koy(m, 0); yazilar(g.ad, g.soz); dugmeler(["Oynat", oynat]); kutular(); ol("hazir"); gosterge(); }
  function duzenle() { if (hal !== "hazir") hazir(); else kutular(); uyan(); }
  function kutular() { g.is.forEach(function (k) { var p = plan[k], o = sat[k], w = H.sure(g, k, p.kis), t = p.t; o.boy = w; o.kutu.style.left = t * 10 + "%"; o.kutu.style.width = Math.min(w, H.SON - t) * 10 + "%"; o.kutu.textContent = vir(t, 1) + " sn"; o.kutu.toggleAttribute("data-sag", t >= H.SON / 2); o.kutu.setAttribute("aria-valuenow", t); o.kutu.setAttribute("aria-valuetext", vir(t, 1) + ". saniyede başlar"); if (o.kis) o.kis.setAttribute("aria-pressed", p.kis); o.dolu.hidden = true; o.yazi.hidden = false; o.yazi.className = "baslangic"; o.yazi.textContent = o.kutu.textContent; }); }
  function tut(k, o) { /* sürükle ya da ok tuşları */
    var x0 = null, t0, e = o.kutu; function git(t) { plan[k].t = Math.round(H.kis(t, 0, 9.5) * 10) / 10; duzenle(); }
    e.addEventListener("pointerdown", function (v) { if (hal === "oyna" || v.button) return; x0 = v.clientX; t0 = plan[k].t; e.setPointerCapture(v.pointerId); }); e.addEventListener("pointermove", function (v) { if (x0 !== null) git(t0 + (v.clientX - x0) / o.ray.clientWidth * H.SON); });
    ["pointerup", "pointercancel"].forEach(function (a) { e.addEventListener(a, function () { x0 = null; }); });
    e.addEventListener("keydown", function (v) { var n = { ArrowLeft: -0.1, ArrowRight: 0.1, ArrowDown: -0.1, ArrowUp: 0.1, PageDown: -1, PageUp: 1, Home: -99, End: 99 }[v.key]; if (!n || hal === "oyna") return; v.preventDefault(); git(plan[k].t + n * (v.shiftKey ? 5 : 1)); });
  }

  function tin(ad) { if (window.TINI) TINI.cal(ad); }
  /* ===== Oynatma ===== */
  function oynat() { m = new H.Mac(g, plan); S.sifirla(); S.koy(m, 0); iz = []; birik = 0; yazilar(g.ad, g.soz); kutular(); dugmeler(["Durdur", hazir]); ol("oyna"); $("ana").focus({ preventScroll: true }); }
  function bitir() {
    var ok = m.basari(); tin(!ok ? "yanlis" : !kayit.bitti[no] && H.GOREV.every(function (q, i) { return i === no || kayit.bitti[i]; }) ? "bitti" : "hedef"); if (ok) { kayit.bitti[no] = 1; yaz(); gorevCiz(); } var son = no === H.GOREV.length - 1;
    yazilar(ok ? "Zamanında" : m.kesinti.length ? "Kesinti" : "Olmadı", m.neden()); dugmeler(ok ? [son ? "Başa dön" : "Sonraki görev", function () { gorevKur(son ? 0 : no + 1); }] : ["Yeniden dene", hazir], ok ? ["Yeniden", hazir] : ["Tekrar izle", oynat]); kapan = 1.2; ol("son"); $("ana").focus({ preventScroll: true });
  }
  function ornekle() { iz.push([m.t, m.V, g.is.map(function (k) { return m.ak[k]; }), m.kes > 0]); }

  /* ===== Göstergeler ===== */
  function gosterge() {
    $("saat").textContent = vir(Math.max(0, H.SON - m.t), 1); $("volt").textContent = m.kes ? "Kesinti" : vir(m.V, 1) + " V"; $("amper").textContent = vir(g.voc, 1) + " V − " + vir(m.I) + " A × " + vir(g.r, 3) + " Ω"; $("guc").classList.toggle("kesik", m.kes > 0);
    var u = $("hedefler"), l = m.hedefler(); while (u.children.length < l.length) ekle(u, "li"); while (u.children.length > l.length) u.lastChild.remove(); l.forEach(function (h, i) { var e = u.children[i], kes = i === l.length - 1, c = kes ? h[1] ? hal === "son" ? "tamam" : "" : "kotu" : h[1] ? "tamam" : hal === "son" ? "kotu" : ""; if (e.textContent !== h[0]) e.textContent = h[0]; if (e.className !== c) e.className = c; });
    if (hal === "oyna" || hal === "son") g.is.forEach(function (k) { var o = sat[k], b = m.bas[k], son = m.son[k] || m.t, w; if (b == null) return; o.kutu.textContent = ""; o.dolu.hidden = false; w = Math.max(0.05, son - b); o.dolu.style.left = b * 10 + "%"; o.dolu.style.width = w * 10 + "%"; o.dolu.style.opacity = m.hal[k] === "olmadi" ? 0.55 : 1;
      var y = k === "sur" ? vir(m.x, 1) + " m" : k === "at" ? m.atilan + " top" : k === "kol" ? m.yer.filter(function (q) { return q > 0; }).length + " top" : k === "hava" ? Math.floor(m.psi) + " psi" : m.hal[k] === "olmadi" ? (m.not.isi ? "100 °C" : "Boşa") : g.isi ? Math.round(m.isi) + " °C" : vir(m.y * 100) + " cm"; o.yazi.hidden = false; o.yazi.textContent = y; var sag = Math.max(son, plan[k].t + Math.min(o.boy, H.SON - plan[k].t)); var ic = sag > 8.9; o.yazi.className = ic ? "icte" : ""; o.yazi.style.left = (ic ? b : sag) * 10 + "%"; });
    var i = $("imlec"), a = $("eksen"); i.hidden = hal !== "oyna"; i.style.left = a.offsetLeft + a.clientWidth * m.t / H.SON + "px"; egri();
  }
  function egri() { /* her iş gerilimden kendi payını yer: üstten aşağı yığılan akımların altı gerilimdir */
    var cv = $("egri"), W = cv.clientWidth, Y = cv.clientHeight, p = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(W * p) || cv.height !== Math.round(Y * p)) { cv.width = Math.round(W * p); cv.height = Math.round(Y * p); }
    var x0 = $("eksen").offsetLeft, w = W - x0, ust = g.voc, alt = 5, y = function (v) { return 10 + (ust - Math.max(alt, v)) / (ust - alt) * (Y - 20); }, x = function (t) { return x0 + t / H.SON * w; }, yk = y(H.VK), st = getComputedStyle(B), i, j, c = c2; c.setTransform(p, 0, 0, p, 0, 0); c.clearRect(0, 0, W, Y);
    c.fillStyle = st.getPropertyValue("--k"); c.beginPath(); if (c.roundRect) c.roundRect(x0, 4, w, Y - 12, 16); else c.rect(x0, 4, w, Y - 12); c.fill(); c.save(); c.clip();
    if (iz.length > 1) { c.fillStyle = "#8f3a45"; iz.forEach(function (q, n) { if (q[3]) { i = Math.round(x(n ? iz[n - 1][0] : 0)); c.fillRect(i, 4, Math.round(x(q[0])) - i, Y - 12); } });
      var tav = iz.map(function () { return ust; }), sabit = 6 * g.r; tav = tav.map(function (v) { return v - sabit; }); g.is.forEach(function (k, n) { c.fillStyle = RENK[k]; c.beginPath(); for (j = 0; j < iz.length; j++) c.lineTo(x(iz[j][0]), y(tav[j])); for (j = iz.length - 1; j >= 0; j--) { tav[j] -= iz[j][2][n] * g.r; c.lineTo(x(iz[j][0]), y(tav[j])); } c.fill(); });
      c.strokeStyle = "#fff"; c.lineWidth = 2.5; c.lineJoin = "round"; c.beginPath(); iz.forEach(function (q) { c.lineTo(x(q[0]), y(q[1])); }); c.stroke(); }
    c.restore(); c.strokeStyle = "#fff"; c.lineWidth = 2; c.setLineDash([7, 6]); c.beginPath(); c.moveTo(x0, yk); c.lineTo(W, yk); c.stroke(); c.setLineDash([]);
    c.fillStyle = "#fff"; c.font = '600 15px "IBM Plex Sans",sans-serif'; c.textBaseline = "middle"; c.textAlign = "left"; c.fillText("Boşta " + vir(ust, 1) + " V", 0, 18); c.fillText("Kesinti 6,75 V", 0, yk - 9); c.font = '500 15px "IBM Plex Sans",sans-serif'; c.fillText("Bütçe " + vir(H.butce(g)) + " A", 0, yk + 11);
  }

  /* ===== Kamera ve döngü ===== */
  function yerles() { var r = $("masa").getBoundingClientRect(); alan = { x: 170, y: 74, w: innerWidth - 170, h: r.top - 80 }; if (m) gosterge(); }
  function kadraj(dt) {
    var x = m.x * K, tir = m.hal.tir === "calis" || m.y > 0, at = m.v < 0.2 && m.hal.at === "calis" && m.w > 200 || S.topVar(), k;
    if (tir) k = { b: [x - 0.2, 3.3, 0], d: [0.42, 0.16, 1], w: 13, h: 7.6 }; else if (at) k = { b: [(x + S.HUBX) / 2 + 0.9, 3.9, 0], d: [0.3, 0.26, 1], w: x - S.HUBX + 7, h: 9.4 }; else k = { b: [x + 1.2, 1.5, 0], d: [0.34, 0.42, 1], w: 14, h: 5 };
    if (hal === "hazir") k = { b: [g.D * K / 2 - 0.2, 1.7, 0], d: [0.3, 0.42, 1], w: g.D * K + 5, h: 6.4 };
    k.a = alan; k.hiz = m.v > 0.2 ? 5 : 2.6; return S.kamera(k, E.calm ? 0 : dt);
  }
  var E = EP;
  /* Açık görev ve süre korunur. Modal pencere, tahmin sorusu dahil arka planı kilitler. */
  var dar = $("dar");
  dar.oncancel = function (o) { o.preventDefault(); };
  function pencere() {
    if (innerWidth < 768) { if (!dar.open) dar.showModal(); }
    else if (dar.open) dar.close();
  }
  pencere();
  function uyan() { bos = 0; if (!canli) { canli = true; sonT = 0; requestAnimationFrame(kare); } }
  function kare(t) { if (dar.open) { canli = false; return; } if (!canli) return; requestAnimationFrame(kare); if (D.hidden || !S.gec(t)) return; var dt = sonT ? Math.min(0.05, (t - sonT) / 1000) : 0.016; sonT = t; adim(dt); if (bos > 20) canli = false; }
  function adim(dt) {
    var n = 0; if (hal === "oyna") { birik += dt; while (birik >= H.DT && !m.bitti) { m.adim(); birik -= H.DT; n++; if (Math.round(m.t / H.DT) % 3 === 0) ornekle(); } S.koy(m, n * H.DT); if (m.bitti) bitir(); gosterge(); }
    else if (hal === "son" && kapan > 0) kapan -= dt;
    var kay = kadraj(dt); S.ciz(); bos = hal === "oyna" || kay || kapan > 0 ? 0 : bos + 1;
  }
  addEventListener("keydown", function (o) { if (dar.open) return; if (o.key !== " " || o.repeat || (o.target.closest && o.target.closest("button,a"))) return; o.preventDefault(); $("ana").click(); });
  addEventListener("resize", function () { pencere(); if (dar.open || !S) return; S.boy(); S.kes(); yerles(); uyan(); }); D.addEventListener("visibilitychange", function () { sonT = 0; });
  addEventListener("hashchange", function () { var i = +location.hash.slice(1) - 1; if (H.GOREV[i] && i !== no) gorevKur(i); });
  Promise.all([D.fonts.load('600 40px "IBM Plex Sans"', "5m"), D.fonts.load('500 17px "IBM Plex Sans"')]).catch(function () { /* yazı tipi gelmezse yedeği kullanılır */ }).then(function () {
    S = window.SAHNE(); if (!S) { $("yok").hidden = false; return; } var e = $("eksen"), i; for (i = 0; i <= 10; i += 2) ekle(e, "span", "", i === 10 ? "10 sn" : i).style.left = i * 10 + "%";
    i = +location.hash.slice(1) - 1; if (!H.GOREV[i]) { i = H.GOREV.findIndex(function (q, n) { return !kayit.bitti[n]; }); if (i < 0) i = 0; } gorevKur(i);
    window.SIM = { S: S, adim: adim, durum: function () { return { no: no, hal: hal, m: m, plan: plan, canli: canli }; } }; /* deneme betikleri için */
  });
})();
