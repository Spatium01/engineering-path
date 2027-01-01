/* Çizgiyle Yönet: oyuncu "zaman içinde nerede olsun" çizgisini çizer, makine onu izler; gerçekte yaptığı ikinci çizgi olur. */
(function () {
  "use strict";
  var H = HESAP, N = H.N, DT = H.DT, $ = function (q) { return document.querySelector(q); }, kc = $("#kagit"), x = kc.getContext("2d"), baslik = $(".soz h1"), oynat = $(".oynat"), sil = $(".sil"), araclar = $(".araclar"), govde = document.body;
  var RENK = [
    { z: "#1f5f63", ton: "#3a7679", ara: "#184c50", cizgi: "#f5f4f4", gercek: "#fbbf24", eski: "#5f9295", yay: "#f5f4f4" },
    { z: "#a92e26", ton: "#bf5a53", ara: "#85221c", cizgi: "#f5f4f4", gercek: "#12110f", eski: "#d08a85", yay: "#fbbf24" },
    { z: "#fbbf24", ton: "#fcd678", ara: "#e3a30f", cizgi: "#12110f", gercek: "#a92e26", eski: "#c9921a", yay: "#12110f", koyu: 1 },
    { z: "#2b4672", ton: "#4b6390", ara: "#1f3558", cizgi: "#f5f4f4", gercek: "#fbbf24", eski: "#6d82a8", yay: "#f5f4f4" },
    { z: "#5b3350", ton: "#7d5a73", ara: "#46263e", cizgi: "#f5f4f4", gercek: "#fbbf24", eski: "#9d8095", yay: "#f5f4f4" }];
  if (KOYU) [{ ton: "#2d6265", ara: "#103639", eski: "#4f8487" }, { ton: "#98413b", ara: "#5e1814", eski: "#b06a65", gercek: "#fbbf24", yay: "#f5f4f4" }, { ton: "#8c6a28", ara: "#523807", eski: "#a98a4e", cizgi: "#f5f4f4", gercek: "#fbbf24", yay: "#f5f4f4", koyu: 0 }, { ton: "#3b5174", ara: "#16263e", eski: "#5f7396" }, { ton: "#634459", ara: "#301a2a", eski: "#8a6d81" }].forEach(function (k, i) { RENK[i].z = KOYUTON(RENK[i].z); Object.assign(RENK[i], k); });
  var AD = { yay: ["Yay", "P"], sonum: ["Sönüm", "D"], agirlik: ["Karşı ağırlık", "İleri besleme"], kova: ["Kova", "I"], hiz: ["Hız beslemesi", "kV"], tasma: ["Kova sınırı", "I sınırı"], dolu: ["Dolu ağırlık", ""], suzgec: ["Süzgeç", ""], aralik: ["Histerezis", ""], ongoru: ["Öngörü", ""], viraj: ["Viraj sınırı", ""], kosul: ["Bekleme açısı", ""], capraz: ["Çapraz", "Besleme"] };
  var kayit; try { kayit = JSON.parse(localStorage.getItem("ep-sim-cizgi")); } catch (e) { kayit = null; } if (!kayit || typeof kayit !== "object" || Array.isArray(kayit)) kayit = {}; if (!kayit.bitti || typeof kayit.bitti !== "object") kayit.bitti = {};
  function yaz() { try { localStorage.setItem("ep-sim-cizgi", JSON.stringify(kayit)); } catch (e) { /* kayıt kapalıysa oyun yine çalışır */ } }
  function say(v, b) { return v.toLocaleString("tr", { minimumFractionDigits: b || 0, maximumFractionDigits: b || 0 }); }

  var o = 0, gi = 0, oda, g, R, mak = null, ayar, ham, cizilen, yolP, c, son = null, eski = null, saat = 0, oynuyor = false, cizim = null, tut = null, Y = null, imlec = 0, yuklendi = false, bekleyen = null, webgl = true, ipucu = 0, P = null, kat = 0, ote = null, elde = 0; /* İkili odada iki çizgi var: kat elde tutulan (0 asansör, 1 kol), ote bekleyen, P çizilen bandın sınırları */

  /* ===== Çizgi ===== */
  function yumusat(a, w) { var b = a.slice(), i, j; for (i = 1; i < a.length - 1; i++) { var t = 0, n = 0; for (j = Math.max(0, i - w); j <= Math.min(a.length - 1, i + w); j++) { t += a[j]; n++; } b[i] = t / n; } return b; }
  function hazirla() { /* parmağın titremesini alır, köşeyi bozmaz */
    if (oda.kod !== "robot") { c = yumusat(yumusat(ham, 2), 2); return; }
    var p = yolP, i, X, Z; if (p.length < 2) { c = p; return; }
    X = p.map(function (q) { return q[0]; }); Z = p.map(function (q) { return q[1]; }); for (i = 0; i < 3; i++) { X = yumusat(X, 2); Z = yumusat(Z, 2); } c = X.map(function (v, j) { return [v, Z[j]]; });
  }
  function pano(k) { /* elde tutulan çizgiyi değiştirir ve sınırlarını kurar */
    if (oda.cift && k !== kat) { var t = { ham: ham, cizilen: cizilen, c: c }; ham = ote.ham; cizilen = ote.cizilen; c = ote.c; ote = t; kat = k; }
    var q = oda.cift ? oda.cift[k] : oda, ara = Y && (Y.dik || Y.kisa ? 14 : 26), h = Y && (oda.cift ? (Y.h - ara) / 2 : Y.h); P = { alt: q.alt, ust: q.ust, bas: g.basla ? g.basla[k] : q.bas, y: Y && (oda.cift && !k ? Y.y + h + ara : Y.y), h: h, ad: oda.cift ? q.ad : g.alan ? "Hız" : "", dip: !k };
  }
  function cizgiler() { return oda.cift ? kat ? [ote.c, c] : [c, ote.c] : c; }
  function noktali(p, i) { var t = i * DT, k = 0, u; while (k < p.length - 2 && p[k + 1][0] < t) k++; u = H.kis((t - p[k][0]) / (p[k + 1][0] - p[k][0]), 0, 1); return p[k][1] + (p[k + 1][1] - p[k][1]) * u * u * (3 - 2 * u); }
  function bosalt(sabit) { ham = []; for (var i = 0; i < N; i++) ham.push(sabit ? noktali(sabit, i) : P.bas); cizilen = sabit ? N - 1 : 0; }
  function temizle() { kat = 0; ote = null; pano(0); yolP = g.bas ? [g.bas.slice()] : null; bosalt(g.sabit); hazirla(); if (oda.cift) { ote = { ham: ham, cizilen: cizilen, c: c }; kat = 1; pano(1); bosalt(); hazirla(); } son = eski = null; saat = 0; oynuyor = false; imlec = 0; ipucu = 0; dinlen(); soyle(g.soz); dugmeler(); iste(); }
  function dinlen() { /* çizgi yokken makine başlangıçta durur */ var a = Object.assign({}, g.ayar, ayar), h = H.yol(g.bas ? [g.bas, [g.bas[0] + 1e-3, g.bas[1]]] : [[0, 0], [1, 0]]); bos = g.bas ? { y: h.ref.map(function () { return g.bas; }), v: h.ref.map(function () { return [0, 0]; }), ugra: (g.ugra || []).map(function () { return -1; }) } : { y: ham.slice(), q: ham.map(function (y) { return Math.asin(H.kis(y / H.KOL.L, -1, 1)); }), top: g.top ? ham.slice() : null, dokuldu: -1, a: a }; if (oda.cift) bos = { y: ote.ham.map(function () { return ote.ham[0]; }), q: ham.map(function (d) { return d * Math.PI / 180; }) }; }
  var bos;
  function varMi() { return oda.kod === "robot" ? yolP.length > 3 : cizilen > 0 && (!ote || ote.cizilen > 0); }
  function hesapla() { son = varMi() ? oda.f(g, cizgiler(), ayar) : null; duyulacak = !!son; }

  /* ===== Yerleşim: kâğıdın yüksekliği ile makinenin yolu aynı ölçektedir ===== */
  function yerles() {
    var W = innerWidth, V = innerHeight, dik = W <= 600 && V > W, kisa = V <= 500 && W > V, pad = dik ? 16 : kisa ? 16 : 28, kod = oda.kod, sag = 0, y;
    if (!dik) sag = kod === "robot" ? (kisa ? 250 : 230) : kod === "asansor" ? Math.round(W * 0.3) : Math.round(W * (kod === "volan" || kod === "ikili" ? 0.36 : 0.38)); else if (kod === "asansor") sag = 0;
    govde.style.setProperty("--sag", sag + "px"); govde.classList.toggle("dik", kod === "robot" && !dik);
    var sz = $(".soz").getBoundingClientRect(), al = $(".alt").getBoundingClientRect(), ust = sz.bottom + (dik ? 10 : kisa ? 12 : 14), alt = kod === "robot" ? (dik ? al.top - 18 : V - (kisa ? 14 : 30)) : al.top - (kisa ? 26 : dik ? g.arac.length ? 46 : 58 : 58), h = alt - ust;
    if (kod === "robot") {
      var a = dik ? H.ROBOT.boy : H.ROBOT.en, b = dik ? H.ROBOT.en : H.ROBOT.boy, s = Math.min((W - 2 * pad - sag) / a, h / b), kx = dik ? (W - a * s) / 2 : pad; Y = { x: kx, y: ust, w: a * s, h: b * s, s: s, don: dik };
      y = { s: s, ox: dik ? kx + a * s : kx, oy: ust + b * s, derin: 0, bak: [0, 0], orta: 1, uzak: 14, golge: dik ? [-2.8, 5, 6.5] : [5, 2.8, 6.5] };
    } else {
      var ar = oda.ust - oda.alt, yan = !dik || kod === "asansor", mw = sag;
      if (dik && yan) { var sa = Math.min(262, (al.top - 8 - ust) / 1.86); mw = Math.round(0.6 * sa); Y = { x: pad, y: ust + 0.27 * sa, w: W - 2 * pad - mw + 8, h: 1.4 * sa }; } else if (yan) Y = { x: pad, y: ust, w: W - 2 * pad - mw, h: h }; else { var mh = Math.round(h * 0.49); Y = { x: pad, y: ust + mh + 6, w: W - 2 * pad, h: h - mh - 6 }; }
      Y.s = Y.h / ar; Y.yan = yan && kod !== "volan" && kod !== "ikili" && !g.alan;
      if (kod === "asansor") y = { s: Y.s, ox: W - (dik ? mw * 0.5 + 2 : mw * 0.55), oy: Y.y + Y.h, derin: 0.12, bak: [-0.42, 0.36] };
      else if (kod === "ikili") { var uy = yan ? (kisa ? 52 : 80) : ust, si = Math.min(((yan ? V - uy - (kisa ? 8 : 26) : h * 0.49)) / (yan ? 1.66 : 1.5), (yan ? mw - 6 : W - 60) / 1.16); y = { s: si, ox: yan ? W - (mw - 1.16 * si) / 2 - 0.34 * si : W / 2 + 0.26 * si, oy: yan ? uy + (V - uy - (kisa ? 8 : 26) + 1.66 * si) / 2 - 0.33 * si : ust + 1.2 * si, derin: 0.12, bak: [-0.42, 0.36] }; }
      else if (kod === "kol") { var sk = yan ? Y.s : Math.min(h * 0.49 / 1.62, (W - 40) / 1.25); y = { s: sk, ox: yan ? Math.min(W - 0.3 * sk, W - mw + 0.92 * sk) : W / 2 + 0.34 * sk, oy: yan ? Y.y + Y.h / 2 : ust + 0.86 * sk, derin: 0.17, bak: [-0.45, 0.35] }; }
      else { /* volan: altta (dik telefonda solda) atıcı, üstte (sağda) uçuş */
        var ax = yan ? W - mw : pad, ay = yan ? (kisa ? 56 : 92) : ust, aw = yan ? mw - pad : W - 2 * pad, ah = yan ? V - ay - 10 : h * 0.49, yt = aw / ah > 1.15; Y.ucus = yt ? { x: ax + aw * 0.42, y: ay, w: aw * 0.58, h: ah } : { x: ax, y: ay, w: aw, h: ah * 0.44 };
        var sv = yt ? Math.min(aw * 0.42 / 0.46, ah / 0.52) : Math.min(aw / 0.5, ah * 0.54 / 0.53); y = { s: sv, ox: yt ? ax + 0.25 * sv : ax + aw / 2, oy: ay + ah - (yt ? 0.27 : 0.3) * sv, derin: 0.24, bak: [0.32, 0.3] };
      }
      y.uzak = kod === "volan" ? 2.2 : 5; y.golge = kod === "asansor" ? [0, 0.75, 1.15] : kod === "ikili" ? [-0.2, 0.6, 1.1] : kod === "kol" ? [-0.25, -0.1, 1.05] : [0, 0, 0.42];
    }
    y.W = W; y.H = V; Y.W = W; Y.H = V; Y.ox = y.ox; Y.oy = y.oy; Y.ms = y.s; Y.dik = dik; Y.kisa = kisa; pano(kat); kc.dataset.yer = [Y.x, Y.y, Y.w, Y.h].map(Math.round); /* deneme betiği okur */
    var d = Math.min(devicePixelRatio || 1, 2); kc.width = W * d; kc.height = V * d; x.setTransform(d, 0, 0, d, 0, 0); if (webgl) MAKINE.yerles(y); iste();
  }
  function X(i) { return Y.x + i / (N - 1) * Y.w; }
  function Yy(v) { return P.y + P.h - (v - P.alt) / (P.ust - P.alt) * P.h; }
  function S(p) { return Y.don ? [Y.x + Y.w - p[1] * Y.s, Y.y + Y.h - p[0] * Y.s] : [Y.x + p[0] * Y.s, Y.y + Y.h - p[1] * Y.s]; } /* saha -> ekran */
  function geri(px, py) { return Y.don ? [(Y.y + Y.h - py) / Y.s, (Y.x + Y.w - px) / Y.s] : [(px - Y.x) / Y.s, (Y.y + Y.h - py) / Y.s]; }

  /* ===== Kâğıt ===== */
  function cek(p, w, r) { if (p.length < 2) return; x.strokeStyle = r; x.lineWidth = w; x.beginPath(); x.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) x.lineTo(p[i][0], p[i][1]); x.stroke(); }
  function murekkep(p, ak, n, r, w0, w1) { /* kalınlığı motorun akımı belirler */
    x.fillStyle = r; var i, w = 0; for (i = 0; i <= n && i < p.length; i++) { w = i ? w + (ak[i] - w) * 0.25 : ak[0]; var q = w0 + (w1 - w0) * Math.min(1, w); x.beginPath(); x.arc(p[i][0], p[i][1], q / 2, 0, 7); x.fill(); if (i) { x.strokeStyle = r; x.lineWidth = q; x.beginPath(); x.moveTo(p[i - 1][0], p[i - 1][1]); x.lineTo(p[i][0], p[i][1]); x.stroke(); } }
  }
  function yayCiz(a, b, t, r) { var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 12) return; var n = Math.round(H.kis(L / 9, 2, 8)), i, gx = -dy / L, gy = dx / L, e = Math.min(11, 5 + L * 0.08); x.strokeStyle = r; x.lineWidth = 2 + t * 3.5; x.beginPath(); x.moveTo(a[0], a[1]); for (i = 0; i < n * 2; i++) { var u = (i + 0.5) / (n * 2) * 0.84 + 0.08, k = i % 2 ? e : -e; x.lineTo(a[0] + dx * u + gx * k, a[1] + dy * u + gy * k); } x.lineTo(b[0], b[1]); x.stroke(); }
  function yazi(t, px, py, b, hiza, r) { x.font = "600 " + b + "px 'IBM Plex Sans',sans-serif"; x.textAlign = hiza || "left"; x.textBaseline = "alphabetic"; x.fillStyle = r || (R.koyu ? "#12110f" : "#f5f4f4"); x.fillText(t, px, py); }
  function kutu(a, b, w, h, r, renk) { x.fillStyle = renk; x.beginPath(); r = Math.min(r, w / 2, h / 2); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.fill(); }
  function isaret(p, t, asagi) { x.strokeStyle = R.koyu ? "#12110f" : "#f5f4f4"; x.lineWidth = 4; x.beginPath(); x.arc(p[0], p[1], 22, 0, 7); x.stroke(); if (!t) return; var sag = p[0] > Y.x + Y.w * 0.7, u = oda.kod === "robot" ? 0.75 * Y.s + 6 : 32, b = Y.kisa || Y.dik ? 17 : 22; if (oda.kod === "robot") yazi(t, p[0] + (sag ? -u : u), p[1] + b * 0.35, b, sag ? "right" : "left"); else yazi(t, p[0] + (sag ? 22 : -22), p[1] + (asagi ? 32 + b * 0.8 : -32), b, sag ? "right" : "left"); }
  function im() { return Math.min(N - 1, saat / DT); }
  function bitti() { return son && !oynuyor && im() >= N - 1; }

  function kagit() {
    x.clearRect(0, 0, Y.W, Y.H); x.lineCap = x.lineJoin = "round"; if (oda.kod === "robot") return saha(); if (!oda.cift) return zaman(son, eski, g.alan ? [{ t0: g.hedef[0].t0, t1: 5, y: 0, tol: 0.022 }] : g.hedef);
    var a = elde = kat; [0, 1].forEach(function (k) { pano(k); zaman(son && Object.assign({ neden: son.neden && son.neden.kat === k ? son.neden : null }, son.p[k]), eski && eski.p[k], g.hedef[k]); }); pano(a);
  }
  function zaman(son, eski, hedef) {
    var kal = Y.dik || Y.kisa ? 7 : 11, i, n = Math.floor(im()), f = Y.dik || Y.kisa ? 13 : 16, alt = P.y + P.h, dip = alt + (Y.kisa ? 18 : 28), iyi = R.koyu ? "#9fc5ad" : "#9fc5ad";
    x.strokeStyle = R.ton; x.lineWidth = 3; x.beginPath(); x.moveTo(Y.x, alt); x.lineTo(Y.x + Y.w, alt); if (P.alt < 0 && oda.cift) { x.moveTo(Y.x, Yy(0)); x.lineTo(Y.x + Y.w, Yy(0)); } x.stroke();
    if (P.ad) yazi(P.ad, Y.x, P.y + f, f); if (g.olay) { x.beginPath(); x.moveTo(X(g.olay[0] / DT), P.y); x.lineTo(X(g.olay[0] / DT), alt); x.stroke(); if (kat || !oda.cift) yazi(g.olay[1], X(g.olay[0] / DT) + 8, alt - 9, f); }
    if (P.dip) for (i = 0; i <= 5; i++) yazi(i + (i === 5 ? " sn" : ""), X(i * 50), dip, f, i ? i === 5 ? "right" : "center" : "left");
    var ref = c.map(function (v, j) { return [X(j), Yy(v)]; }), ger = son && son.y.map(function (v, j) { return [X(j), Yy(v)]; });
    if (g.alan && cizilen) { var al = 0, mo = 0; x.fillStyle = R.ara; x.beginPath(); x.moveTo(X(0), alt); for (i = 0; i < N; i++) { x.lineTo(ref[i][0], ref[i][1]); al += c[i] * DT; mo += c[i] * DT * i; } x.lineTo(X(N - 1), alt); x.fill(); }
    if (son && n > 0 && !g.alan) { x.fillStyle = R.ara; x.beginPath(); x.moveTo(ref[0][0], ref[0][1]); for (i = 1; i <= n; i++) x.lineTo(ref[i][0], ref[i][1]); for (i = n; i >= 0; i--) x.lineTo(ger[i][0], ger[i][1]); x.fill(); }
    (hedef || []).forEach(function (h, j) { var a = X(h.t0 / DT), b = X(h.t1 / DT), t = son && son.bant[j].tamam && n >= h.t1 / DT - 1; if (h.y1 != null) { x.fillStyle = x.strokeStyle = t ? "#74a589" : R.ton; x.lineWidth = 10; x.beginPath(); [[a + 5, h.y + h.tol, 5], [b - 5, h.y1 + h.tol, 5], [b - 5, h.y1 - h.tol, -5], [a + 5, h.y - h.tol, -5]].forEach(function (q) { x.lineTo(q[0], Yy(q[1]) + q[2]); }); x.closePath(); x.fill(); x.stroke(); return; } kutu(a, Yy(h.y + h.tol), b - a, Yy(h.y - h.tol) - Yy(h.y + h.tol), 9, t ? "#74a589" : R.ton); });
    (g.atis || []).forEach(function (q, j) { var b = H.atisBandi(q.d), px = X(q.t / DT), w = Y.dik || Y.kisa ? 22 : 34, s = son && n >= son.atis[j].i ? son.atis[j] : null; x.strokeStyle = R.ton; x.lineWidth = 3; x.beginPath(); x.moveTo(px, Yy(b[0])); x.lineTo(px, Y.y + Y.h); x.stroke(); kutu(px - w / 2, Yy(b[2]), w, Yy(b[0]) - Yy(b[2]), 9, s && s.girdi ? "#74a589" : R.ton); });
    if (son && son.anahtar) [-1, 1].forEach(function (q) { cek(ref.map(function (p, j) { return [p[0], Yy(c[j] + q * ayar.aralik / 2)]; }), 2, R.eski); }); if (son && son.olcum) cek(son.olcum.slice(0, n + 1).map(function (v, j) { return [X(j), Yy(v)]; }), 2, R.eski);
    if (eski) cek(eski.y.map(function (v, j) { return [X(j), Yy(v)]; }), 3, R.eski);
    if (cizilen) cek(ref, g.sabit && !kat ? kal * 0.45 : kal, R.cizgi); else { cek(ref, kal, R.ton); ornek(kal); }
    if (son) {
      murekkep(ger, son.akim, n, R.gercek, kal * 0.4, kal * 1.5); var p = [X(im()), Yy(MAKINE.ara(son.y, im()))], q = [p[0], Yy(MAKINE.ara(c, im()))]; if (!g.alan && !g.role) yayCiz(q, p, yuzde("yay", ayar.yay), R.yay);
      if (Y.yan && mak) { var u = mak.uc(son, im()); x.strokeStyle = R.gercek; x.lineWidth = 3; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(Y.ox + u[0] * Y.ms, p[1]); x.stroke(); }
      x.fillStyle = R.gercek; x.beginPath(); x.arc(p[0], p[1], kal * 1.05, 0, 7); x.fill();
      if (P.dip) { x.fillStyle = R.cizgi; x.beginPath(); x.arc(p[0], alt, Y.dik || Y.kisa ? 8 : 10, 0, 7); x.fill(); }
      if (bitti() && son.neden) { var e = son.neden, d = Math.abs(e.deger); isaret([X(e.i), Yy(son.y[e.i])], /cizgi|dokuldu|carpti|cakisma|bekledi/.test(e.ad) ? "" : e.ad === "titreme" ? say(d) + " A" : e.ad === "role" ? say(d) + " kez" : oda.kod === "volan" ? say(d) + " dev/dk" : kat && oda.cift ? say(d) + "°" : say(d * 100) + " cm", e.deger < 0 || Y.dik && Yy(son.y[e.i]) - P.y < 50); }
    } else if ((cizim || document.activeElement === kc && kc.matches(":focus-visible")) && (!oda.cift || kat === elde)) { x.fillStyle = R.cizgi; x.beginPath(); x.arc(X(imlec), Yy(ham[imlec]), kal * 1.2, 0, 7); x.fill(); }
    if (g.alan && cizilen) yazi(say(al, 2) + " m", X(mo / Math.max(al, 0.01)), Y.dik ? Math.min.apply(null, ref.map(function (p) { return p[1]; })) - 28 : alt - 16, Y.dik || Y.kisa ? 20 : 30, "center");
    if (!P.dip) return; if (Y.w > 420 && !Y.kisa) yazi("Kalınlık: motor akımı. Kütle ve oranlar örnek değer.", Y.x + Y.w, dip + 22, 13, "right"); else if (Y.dik) yazi("Kalınlık: akım. Kütleler örnek değer.", Y.x, dip + 17, 12, "left");
    if (oda.kod === "volan") ucus();
  }
  /* İlk görevde elin ne yapacağını gösteren gezgin nokta */
  function ornek(kal) {
    if (gi && !g.ornek || cizim) return; var no = g.ornek && (oda.cift ? g.ornek[kat] : g.ornek), h = no ? {} : g.hedef ? g.hedef[0] : { t0: g.atis[0].t - 0.6, y: H.atisBandi(g.atis[0].d)[1] }, son1 = h.t0 / DT * 0.85, yv = function (i) { if (no) return noktali(no, i); var u = H.kis((i - 15) / (son1 - 15), 0, 1); u = u * u * (3 - 2 * u); return P.bas + (h.y - P.bas) * u; }, m = EP.calm ? N - 1 : Math.min(N - 1, ipucu * 95), i;
    x.fillStyle = R.cizgi; for (i = 0; i <= m; i += Y.dik ? 11 : 7) { x.beginPath(); x.arc(X(i), Yy(yv(i)), kal * 0.28, 0, 7); x.fill(); } x.beginPath(); x.arc(X(m), Yy(yv(m)), kal * 1.3, 0, 7); x.fill();
  }
  function ucus() { /* şematik yan görünüş: topların gerçek yolu ve HUB ağzı */
    var u = Y.ucus, s = Math.min(u.w / 7.1, u.h / 4.5), yer = u.y + u.h - 6, hx = u.x + u.w - 0.7 * s, o1 = H.VOLAN, kal = Y.dik || Y.kisa ? 4 : 7, t = saat, d = g.atis[0].d, i; g.atis.forEach(function (q) { if (t > q.t + 0.5) { var z = g.atis[g.atis.indexOf(q) + 1]; if (z) d = z.d; } });
    cek([[u.x, yer], [u.x + u.w, yer]], kal * 0.6, R.eski); cek([[hx - o1.yari * s, yer - o1.ust * s], [hx - 0.32 * s, yer - 1.2 * s], [hx - 0.32 * s, yer]], kal, R.cizgi); cek([[hx + o1.yari * s, yer - o1.ust * s], [hx + 0.32 * s, yer - 1.2 * s], [hx + 0.32 * s, yer]], kal, R.cizgi);
    var rx = hx - d * s; kutu(rx - 0.4 * s, yer - 0.4 * s, 0.8 * s, 0.32 * s, 5, R.cizgi); cek([[rx, yer - 0.3 * s], [rx, yer - 0.5 * s]], kal, R.cizgi); if (!Y.kisa) yazi(say(d, 1) + " m", (rx + hx) / 2, yer + (Y.dik ? 16 : 22), Y.dik ? 13 : 16, "center");
    if (son) son.atis.forEach(function (q) { var g0 = t - q.i * DT; if (g0 < 0) return; var a = [], tt, vx = q.v * Math.cos(o1.aci), vy = q.v * Math.sin(o1.aci), x0 = hx - q.d * s, y = 0; for (tt = 0; tt <= g0 && y >= -0.35; tt += 0.02) { y = vy * tt - H.G * tt * tt / 2; if (q.girdi && vy < H.G * tt && o1.cikis + y < 1.3) break; a.push([x0 + vx * tt * s, yer - (o1.cikis + y) * s]); } cek(a, kal * 0.8, q.girdi ? R.cizgi : R.gercek); if (a.length) { var p = a[a.length - 1]; x.fillStyle = q.girdi ? R.cizgi : R.gercek; x.beginPath(); x.arc(p[0], p[1], Math.max(4, 0.12 * s), 0, 7); x.fill(); } });
  }
  function saha() {
    var kal = Y.dik || Y.kisa ? 6 : 9, i, n = Math.floor(im()), b = S(g.bitis), r = 0.5 * Y.s;
    x.strokeStyle = R.ton; x.lineWidth = 4; x.strokeRect(Y.x, Y.y, Y.w, Y.h);
    if (!Y.kisa) yazi((Y.dik ? "" : "Kalınlık: tekerleğin tutunma payı. ") + "Kütle ve sürtünme örnek değer.", Y.x + Y.w, Y.y + Y.h + (Y.dik ? 15 : 21), Y.dik ? 12 : 13, "right");
    x.fillStyle = son && son.tamam && bitti() ? "#74a589" : R.ton; x.beginPath(); x.arc(b[0], b[1], r, 0, 7); x.fill();
    (g.ugra || []).forEach(function (u, j) { var p = S(u); x.fillStyle = son && son.ugra[j] >= 0 && n >= son.ugra[j] ? "#74a589" : R.ton; x.beginPath(); x.arc(p[0], p[1], 0.45 * Y.s, 0, 7); x.fill(); });
    var ref = c.map(S), ger = son && son.y.map(S);
    if (son && n > 0) { x.strokeStyle = R.ara; x.lineWidth = 3; var rr = son.ref.map(S); for (i = 0; i <= n; i += 1) { x.fillStyle = R.ara; if (i) { x.beginPath(); x.moveTo(rr[i - 1][0], rr[i - 1][1]); x.lineTo(rr[i][0], rr[i][1]); x.lineTo(ger[i][0], ger[i][1]); x.lineTo(ger[i - 1][0], ger[i - 1][1]); x.fill(); x.stroke(); } } }
    if (son && son.olcum && n) { cek(son.olcum.slice(0, n + 1).map(S), 3, R.eski); var gl = S(son.olcum[n]), gb = 0.42 * Y.s; x.strokeStyle = R.eski; x.lineWidth = 4; x.strokeRect(gl[0] - gb, gl[1] - gb, 2 * gb, 2 * gb); }
    if (eski) cek(eski.y.map(S), 3, R.eski); if (c.length > 1) cek(ref, kal, R.cizgi); else ornekYol(kal);
    if (son && g.profil) for (i = 0; i < N; i += 10) { var nk = S(son.ref[i]); x.fillStyle = R.z; x.beginPath(); x.arc(nk[0], nk[1], kal * 0.32, 0, 7); x.fill(); }
    if (son) { murekkep(ger, son.akim, n, R.gercek, kal * 0.4, kal * 1.5); if (bitti() && son.neden) isaret(ger[son.neden.i], /cizgi|ugramadi|kisa|yavas/.test(son.neden.ad) ? "" : say(son.neden.deger * 100) + " cm"); }
    if (!varMi() || cizim) { var p = ref[ref.length - 1]; x.fillStyle = R.cizgi; x.beginPath(); x.arc(p[0], p[1], kal * 1.3, 0, 7); x.fill(); }
  }
  function ornekYol(kal) {
    if (gi || cizim) return; var m = EP.calm ? 1 : Math.min(1, ipucu / 2.4), i, f = function (u) { return S([g.bas[0] + (g.bitis[0] - g.bas[0]) * u, 2.8 - 1.85 * Math.pow(Math.sin(Math.PI * u), 0.8)]); };
    x.fillStyle = R.cizgi; for (i = 0; i <= m; i += 0.03) { var p = f(i); x.beginPath(); x.arc(p[0], p[1], kal * 0.3, 0, 7); x.fill(); } p = f(m); x.beginPath(); x.arc(p[0], p[1], kal * 1.3, 0, 7); x.fill();
  }

  /* ===== Döngü ===== */
  var istek = 0, once = 0;
  function iste() { if (!istek) istek = requestAnimationFrame(don); }
  function don(t) {
    istek = 0; var dt = Math.min(0.05, (t - once) / 1000 || 0); once = t; if (!Y) return; var surer = false;
    if (oynuyor) { saat += dt; if (saat >= sure()) { saat = sure(); oynuyor = false; sonuc(); } else surer = true; }
    if (!varMi() && !cizim && (!gi || g.ornek) && !EP.calm) { ipucu += dt; if (ipucu > 3.6) ipucu = 0; surer = true; }
    kagit(); if (mak) { mak.kare(son || bos, im(), saat); if (webgl) MAKINE.ciz(); } if (surer) iste();
  }
  function sure() { return oda.kod === "volan" ? H.SURE + 0.7 : H.SURE; }
  function oyna() { if (!son) return; saat = 0; oynuyor = true; if (EP.calm) { saat = sure(); oynuyor = false; sonuc(); } else soyle(g.soz); dugmeler(); iste(); }
  function soyle(t) { if (baslik.textContent !== t) baslik.textContent = t; }
  var OZEL = { /* yeni görevlerin kendi açıklamaları */
    asansor3: { dokuldu: "Hız birden kesildi: araba durdu, top zıpladı.", gecikme: "Hız zamanında sıfıra inmedi: yavaşlamaya erken başla.", asma: "Hız zamanında sıfıra inmedi: yavaşlamaya erken başla." },
    asansor4: { gecikme: "Sönüm harekete direniyor: araba rafın gerisinde kaldı.", asma: "Hız beslemesi fazla: araba rafın önüne geçti.", sarkma: "Sönüm harekete direniyor: araba rafın gerisinde kaldı." },
    kol4: { sarkma: "Ağırlık az geldi: kol hedefin altında.", yukari: "Ağırlık fazla: kol hedefin üstünde.", gecikme: "Ağırlık az geldi: kol hedefin altında.", asma: "Ağırlık fazla: kol hedefin üstünde." },
    volan3: { titreme: "Yay gürültüyü motora taşıdı: akım titriyor.", surtunme: "Volan çizgiye geç geldi: süzgeç ağır ya da yay gevşek.", hizli: "Süzgeç çok ağır: volan eski hızı görüp fazla hızlandı." },
    volan4: { role: "Aralık dar: motor sürekli açılıp kapandı.", genis: "Aralık geniş: hız atış bandından taştı.", hizli: "Aralık geniş: top, hız tepedeyken çıktı.", surtunme: "Aralık geniş: top, hız dipteyken çıktı.", toparlama: "Aralık geniş: top, hız dipteyken çıktı." },
    robot3: { acildi: "Robot kendini geride sanıyor: virajı kaçırdı.", kaydi: "Robot yanlış yere göre düzeltti: savruldu." },
    robot4: { kaydi: "Viraja hızlı girdi: kaygan zemin tutmadı.", yavas: "Fazla yavaş: 5 sn yetmedi.", acildi: "Robot bitişe zamanında oturamadı." },
    ikili0: { carpti: "Kol rafa çarptı.", cakisma: "Kol toplanmadan raf hizasından geçiyor." }, ikili1: { carpti: "Asansör erken kalktı, kol rafa çarptı.", cakisma: "Asansör erken kalktı, kol rafa çarptı.", bekledi: "Kol o açıya hiç gelmedi: asansör hep bekledi." },
    ikili3: { carpti: "Asansör geride kaldı, kol rafa çarptı.", cakisma: "Kol toplanmadan raf hizasından geçiyor.", gecikme: "Asansör hareketli hedefin gerisinde kaldı.", asma: "Asansör hareketli hedefin önüne geçti." } };
  var YON = { /* tek aracın az mı fazla mı olduğunu hesap söyler: [az, fazla, hiçbir değer yetmiyor] */
    kol0: ["sonum", "Sönüm az: kol daha durulmadı."],
    kol3: ["tasma", "Kova sınırı az: yükü taşımaya yetmiyor.", "Kova fazla doldu: kol fırladı.", "Kova yetişemiyor: çizgiyi daha erken yükselt."],
    ikili2: ["capraz", "Çapraz besleme az: kolun tepkisi arabayı oynattı.", "Çapraz besleme fazla: araba ters yöne itildi.", "Kol çok sert savruluyor: çizgisini yumuşat."],
    robot3: ["ongoru", "Öngörü az: robot kendini geride sanıyor.", "Öngörü fazla: robot kendini ileride sanıyor."] };
  function yonlu(n) { /* yanlışın cümlesi; yön bulunamazsa genel cümle kalır */
    var y = YON[oda.kod + gi], c = cizgiler(), v;
    if (/cizgi|ugramadi|kisa/.test(n.ad)) return ""; if (oda.kod === "ikili" && gi === 2 && n.kat) return "Kol hedef açıya yetişmedi: çizgisini düzelt.";
    if (y) { v = H.yon(oda, g, c, ayar, y[0]); return y[v > 0 ? 1 : v ? 2 : 3] || ""; }
    if (oda.kod === "robot" && g.arac.length === 2 && /kaydi|acildi/.test(n.ad)) { v = H.yon(oda, g, c, ayar, "sonum"); var w = H.yon(oda, g, c, ayar, "yay");
      if (w && (!v || Math.abs(w) < Math.abs(v))) return w > 0 ? "Yay gevşek: robot virajda dışarı açıldı." : "Yay çok sert: tekerlekler tutunamadı."; if (v) return v > 0 ? "Sönüm az: robot savruldu." : "Sönüm fazla: robot kaydı.";
      if (oda.f(g, c, Object.assign({}, ayar, { yay: 3000, sonum: 700 })).tamam) return "Yay ve sönüm bu yola uymuyor: ikisini de değiştir."; }
    return "";
  }
  var duyulacak = false;
  function tin(ad) { if (window.TINI) TINI.cal(ad); }
  function sonuc() {
    var n = son.neden, k = oda.kod, T = {
      cizgi: k === "robot" ? "Çizgin engele robotun yarı eninden yakın." : k === "volan" ? "Çizgin atış anında bandın dışında." : k === "ikili" ? (n && n.kat ? "Kol" : "Asansör") + " çizgin hedef bandın dışına çıkıyor." : "Çizgin hedef bandın dışına çıkıyor.",
      dik: "Çizgi çok dik: motor en çok " + (k === "asansor" ? say(H.ASANSOR.hiz, 1) + " m/s çıkar." : k === "kol" ? say(H.KOL.hiz, 1) + " m/s döndürür." : k === "ikili" ? "bu kadar hızlanır."  : "bu kadar hızlanır."),
      salinim: "Yay var, sönüm yok: salınıyor.", sarkma: "Yük ağır, yay esnedi: hedefin altında asılı kaldı.", yukari: "Fazla itiyorsun: hedefin üstünde kaldı.", gecikme: "Geç kaldı: çizgiyi erken bitir" + (g.arac.indexOf("yay") >= 0 ? " ya da yayı sertleştir." : "."), asma: "Hızla geldi, hedefi aştı.", dokuldu: "Araba sert durdu, top zıpladı.",
      surtunme: "Sürtünme volanı çizginin altında tuttu.", toparlama: "Her top volanı yavaşlattı, bir sonrakine toparlanamadı.", hizli: "Volan çizgiden hızlı: " + (g.arac.indexOf("agirlik") >= 0 ? "ağırlığı azalt." : "yayı sertleştir."),
      kaydi: "Viraj sert: tekerlekler tutunamadı, robot kaydı.", acildi: "Yay gevşek: robot virajda dışarı açıldı.", ugramadi: "Çizgin bir topa uğramıyor.", kisa: "Çizgin bitişe ulaşmıyor." };
    if (k === "asansor" && n && n.ad === "salinim") T.salinim = ayar.sonum < 100 ? "Sönüm az: araba salınıyor." : "Yay çok sert: araba salınıyor."; if (k === "kol" && n && n.ad === "salinim") T.salinim = ayar.sonum < 15 ? "Sönüm az: kol salınıyor." : ayar.kova > 200 ? "Kova çok hızlı doluyor: kol salınıyor." : "Yay çok sert: kol salınıyor.";
    if (k === "volan" && n && n.ad === "surtunme" && ayar.agirlik >= 0.09) T.surtunme = "Yay gevşek: volan çizgiye yetişemedi.";
    Object.assign(T, OZEL[k + gi]); if (g.alan) T.cizgi = "Alan " + say(son.alan, 2) + " m çıktı, raf " + say(g.hedef[0].y, 2) + " m yukarıda.";
    if (duyulacak) tin(!son.tamam ? "yanlis" : !kayit.bitti[k + gi] && H.ODALAR.every(function (q) { return q.gorev.every(function (h, j) { return q.kod === oda.kod && j === gi || kayit.bitti[q.kod + j]; }); }) ? "bitti" : "hedef"); duyulacak = false; /* aynı sonucu yeniden izlemek sessiz */
    if (son.tamam) { kayit.bitti[k + gi] = 1; yaz(); soyle(["Tam yerinde.", "Tam yerinde.", son.atis && son.atis.length > 1 ? "Üçü de içeride." : "İçeride.", "Temiz geçiş.", "İkisi de yerinde."][o]); ustCiz(); } else soyle(yonlu(n) || T[n.ad]);
    dugmeler(); iste();
  }
  function ileri() { return gi < oda.gorev.length - 1 ? [o, gi + 1] : o < H.ODALAR.length - 1 ? [o + 1, 0] : null; }
  function dugmeler() { var tamam = son && son.tamam && bitti() && ileri(); oynat.textContent = oynuyor ? "Durdur" : tamam ? "Sonraki" : son && saat > 0 ? "Yeniden" : "Oynat"; oynat.dataset.is = tamam && !oynuyor ? "ileri" : ""; oynat.disabled = !son; sil.disabled = !varMi() && !(ote && !g.sabit && (cizilen || ote.cizilen)); }

  /* ===== Araçlar: yayı ger, sönümü sık, ağırlık as, kovayı aç ===== */
  function uclar(k) { return H.ARAC[oda.kod][k]; }
  function yuzde(k, v) { var u = uclar(k), t = (v - u[0]) / (u[1] - u[0]); return k === "yay" || k === "sonum" ? Math.cbrt(H.kis(t, 0, 1)) : H.kis(t, 0, 1); }
  function deger(k, t) { var u = uclar(k), v = u[0] + (u[1] - u[0]) * (k === "yay" || k === "sonum" ? t * t * t : t); return u[2] ? Math.round(v / u[2]) * u[2] : v; }
  function birim(k, v) {
    var a = oda.kod, m = a === "asansor" || a === "robot" || a === "ikili"; if (k === "suzgec") return say(v * 1000) + " ms"; if (k === "aralik") return say(v) + " dev/dk"; if (k === "ongoru") return say(v, 2) + " sn"; if (k === "viraj") return say(v, 1) + " m/s²"; if (k === "kosul") return say(v) + "°"; if (k === "capraz") return "%" + say(v * 100); if (k === "tasma") return say(v) + " N·m"; if (k === "hiz") return say(v) + " N·s/m"; if (k === "dolu") return say(v, 1) + " kg";
    if (k === "agirlik") return a === "volan" ? say(v, 2) + " N·m" : say(v, 1) + " kg";
    if (a === "volan") return k === "yay" ? say(v * 1000) + " mN·m·s/rad" : say(v, 3) + " N·m/rad"; if (a === "kol") return say(v) + (k === "yay" ? " N·m/rad" : k === "sonum" ? " N·m·s/rad" : " N·m/(rad·s)"); return m ? say(v) + (k === "yay" ? " N/m" : k === "sonum" ? " N·s/m" : " N/(m·s)") : "";
  }
  function resim(k, t, v) {
    var kx = 52 + t * 86, y = 38, s = "", i, w = 2.5 + t * 4;
    if (k === "yay") { s = '<path d="M6 16v44"/><path style="stroke-width:' + w.toFixed(1) + '" d="M6 38h6'; for (i = 0; i < 12; i++) s += "L" + (12 + (i + 0.5) / 12 * (kx - 26)).toFixed(1) + " " + (i % 2 ? 56 : 20); s += "L" + (kx - 12) + ' 38"/>'; }
    if (k === "sonum") { var p = 8 + t * 10, b = 26 + t * 40; s = '<path d="M' + (kx - 40) + " 18H6v40h" + (kx - 46) + '"/><path d="M' + (kx - 12) + " 38H" + b + '"/><path style="stroke-width:8" d="M' + b + " " + (38 - p) + "v" + 2 * p + '"/>'; }
    if (k === "agirlik" || k === "dolu") { var n = Math.round(t * 9); s = '<path d="M6 38H' + (kx - 12) + '"/>'; for (i = 0; i < n; i++) s += '<path style="stroke-width:6.5" d="M' + (kx - 24 - i * 9.4).toFixed(1) + " " + (i % 3 ? 20 : 14) + "V" + (i % 3 ? 56 : 62) + '"/>'; }
    if (k === "kova") { var h = 36 * t; s = '<path class="su" d="M' + 11 + " " + (58 - h) + "H45V58H11z\"/>" + '<path d="M7 16l3 44h36l3-44"/><path d="M49 38H' + (kx - 12 > 52 ? kx - 12 : 52) + '"/>'; kx = Math.max(kx, 66); }
    if (k === "hiz") { s = '<path d="M6 38H' + (kx - 12) + '"/>'; for (i = 0; i < Math.round(t * 6); i++) s += '<path d="M' + (kx - 34 - i * 14) + ' 22l12 16l-12 16"/>'; }
    if (k === "tasma") { h = 6 + 34 * t; s = '<path class="su" d="M11 ' + (58 - h) + 'H45V58H11z"/><path d="M7 16l3 44h36l1-' + (h + 2).toFixed(0) + '"/><path d="M47 ' + (58 - h).toFixed(0) + 'q9 1 10 12"/>'; kx = Math.max(kx, 74); s += kx > 84 ? '<path d="M66 38H' + (kx - 12) + '"/>' : ""; }
    if (k === "suzgec") { s = '<path d="M6 38'; for (i = 1; i < 10; i++) s += "L" + (6 + i / 10 * (kx - 18)).toFixed(1) + " " + (38 + (i % 2 ? -1 : 1) * 22 * Math.pow(1 - t, 1.5) * (1 - i / 14)).toFixed(1); s += "L" + (kx - 12) + ' 38"/>'; }
    if (k === "aralik") { p = 4 + 18 * t; s = '<path d="M6 ' + (38 - p) + "H" + (kx - 16) + "M6 " + (38 + p) + "H" + (kx - 16) + '"/><path style="stroke-width:3" d="M8 ' + (38 + p) + "L" + (kx - 16) * 0.3 + " " + (38 - p) + "L" + (kx - 16) * 0.6 + " " + (38 + p) + "L" + (kx - 16) * 0.85 + " " + (38 - p) + '"/>'; }
    if (k === "ongoru") s = '<path d="M8 26h24v24H8z"/><path style="stroke-dasharray:1 11" d="M42 38H' + (kx - 12) + '"/>';
    if (k === "viraj") s = '<path style="stroke-width:7;stroke-dasharray:.1 ' + (9 + t * 14).toFixed(1) + '" d="M8 62C' + (kx * 0.55).toFixed(0) + " 62 " + (kx - 14) + " 58 " + (kx - 4) + ' 24"/>'; /* seyrek nokta: hızlı viraj */
    if (k === "kosul") { b = v * Math.PI / 180; s = '<path d="M8 58H44"/><path style="stroke-width:8" d="M8 58L' + (8 + 40 * Math.cos(b)).toFixed(1) + " " + (58 - 40 * Math.sin(b)).toFixed(1) + '"/>'; kx = Math.max(kx, 66); s += kx > 76 ? '<path d="M58 38H' + (kx - 12) + '"/>' : ""; }
    if (k === "capraz") s = '<path style="stroke-width:' + w.toFixed(1) + '" d="M6 20C' + (kx * 0.5) + " 20 " + (kx * 0.4) + " 54 " + (kx - 14) + " 54M6 56C" + (kx * 0.5) + " 56 " + (kx * 0.4) + " 22 " + (kx - 14) + ' 22"/>';
    return (kx < 124 ? '<path class="ray" d="M' + (kx + 14) + ' 38H144"/>' : "") + s + '<circle class="top" cx="' + kx + '" cy="' + y + '" r="13"/>';
  }
  function aracCiz() {
    araclar.textContent = ""; g.arac.forEach(function (k) {
      var e = document.createElement("div"); e.className = "arac"; e.tabIndex = 0; e.setAttribute("role", "slider"); e.setAttribute("aria-label", (k === "agirlik" && g.ayar.dolu != null ? "Boş ağırlık" : AD[k][0]) + (AD[k][1] ? " (" + AD[k][1] + ")" : "")); e.setAttribute("aria-valuemin", 0); e.setAttribute("aria-valuemax", 100); e.innerHTML = '<svg viewBox="0 0 158 72" preserveAspectRatio="xMinYMid" aria-hidden="true"></svg><span></span><small></small>'; araclar.appendChild(e);
      function goster() { var t = yuzde(k, ayar[k]); e.firstChild.innerHTML = resim(k, t, ayar[k]); e.children[1].textContent = k === "agirlik" && g.ayar.dolu != null ? "Boş ağırlık" : AD[k][0]; e.children[2].textContent = (k === "agirlik" || !AD[k][1] ? "" : AD[k][1] + " · ") + birim(k, ayar[k]); e.setAttribute("aria-valuenow", Math.round(t * 100)); e.setAttribute("aria-valuetext", birim(k, ayar[k])); }
      function ata(t) { ayar[k] = deger(k, H.kis(t, 0, 1)); goster(); canli(); }
      var x0 = 0, t0 = 0; goster();
      e.addEventListener("pointerdown", function (ev) { ev.preventDefault(); e.classList.add("fare"); e.focus({ preventScroll: true }); e.setPointerCapture(ev.pointerId); e.classList.add("tut"); x0 = ev.clientX; t0 = yuzde(k, ayar[k]); tut = k; eski = son; });
      e.addEventListener("pointermove", function (ev) { if (tut === k) ata(t0 + (ev.clientX - x0) / (86 * e.clientWidth / 158)); });
      function birak() { if (tut !== k) return; tut = null; e.classList.remove("tut"); if (Math.abs(yuzde(k, ayar[k]) - t0) > 0.005) oyna(); }
      e.addEventListener("pointerup", birak); e.addEventListener("pointercancel", birak);
      e.addEventListener("keydown", function (ev) { e.classList.remove("fare"); var y = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key]; if (y) { ev.preventDefault(); if (!eski) eski = son; ata(yuzde(k, ayar[k]) + y * 0.05); } else if (ev.key === "Enter") oyna(); });
    });
  }
  function canli() { /* araç çekilirken ikinci çizgi gözünün önünde bükülür */ hesapla(); if (son) { saat = H.SURE; oynuyor = false; soyle(g.soz); } dugmeler(); iste(); }

  /* ===== Parmak, fare, klavye ===== */
  function zamana(px) { return Math.round(H.kis((px - Y.x) / Y.w, 0, 1) * (N - 1)); }
  kc.addEventListener("pointerdown", function (ev) {
    if (cizim || !Y) return; ev.preventDefault(); kc.focus({ preventScroll: true }); var px = ev.clientX, py = ev.clientY, rob = oda.kod === "robot";
    if (!rob && son && Math.abs(py - Y.y - Y.h) < 22 && px > Y.x - 20 && px < Y.x + Y.w + 20) { cizim = { id: ev.pointerId, sar: 1 }; oynuyor = false; }
    else {
      if (px < Y.x - 24 || px > Y.x + Y.w + 24 || py < Y.y - 40 || py > Y.y + Y.h + 24) return; var alti = py > Y.y + Y.h / 2; if (alti && g.sabit) return; oynuyor = false; if (son) eski = son; son = null; saat = 0; soyle(g.soz);
      if (rob) { var p = geri(px, py), u = yolP[yolP.length - 1]; if (yolP.length > 1 && (Math.hypot(p[0] - u[0], p[1] - u[1]) > 0.8 || Math.hypot(u[0] - g.bitis[0], u[1] - g.bitis[1]) < 0.35)) yolP = [g.bas.slice()]; cizim = { id: ev.pointerId }; }
      else { if (oda.cift) pano(alti ? 0 : 1); var i = zamana(px); cizim = { id: ev.pointerId, i: i, v: null }; if (i > cizilen && cizilen === 0) for (var j = 1; j < i; j++) ham[j] = P.bas; }
      ekle(ev);
    }
    kc.setPointerCapture(ev.pointerId); if (cizim.sar) saat = zamana(px) * DT; dugmeler(); iste();
  });
  function ekle(ev) {
    if (oda.kod === "robot") { var p = geri(ev.clientX, ev.clientY), u = yolP[yolP.length - 1], d; p[0] = H.kis(p[0], 0.2, H.ROBOT.en - 0.2); p[1] = H.kis(p[1], 0.2, H.ROBOT.boy - 0.2); d = Math.hypot(p[0] - u[0], p[1] - u[1]); for (var k = 1, m = Math.floor(d / 0.08); k <= m; k++) yolP.push([u[0] + (p[0] - u[0]) * k / m, u[1] + (p[1] - u[1]) * k / m]); }
    else {
      var i = zamana(ev.clientX), v = H.kis(P.alt + (P.y + P.h - ev.clientY) / P.h * (P.ust - P.alt), P.alt, P.ust), a = cizim.i, b = cizim.v == null ? v : cizim.v, j; for (j = Math.min(a, i); j <= Math.max(a, i); j++) ham[j] = i === a ? v : b + (v - b) * (j - a) / (i - a);
      ham[0] = P.bas; cizim.i = i; cizim.v = v; imlec = i; if (i >= cizilen) { cizilen = Math.max(1, i); for (j = i + 1; j < N; j++) ham[j] = v; }
    }
    hazirla();
  }
  kc.addEventListener("pointermove", function (ev) { if (!cizim || ev.pointerId !== cizim.id) return; if (cizim.sar) saat = zamana(ev.clientX) * DT; else (ev.getCoalescedEvents && ev.getCoalescedEvents().length ? ev.getCoalescedEvents() : [ev]).forEach(ekle); iste(); });
  function kalk(ev) { if (!cizim || ev.pointerId !== cizim.id) return; var s = cizim.sar; cizim = null; if (s) { dugmeler(); iste(); return; } bitir(); }
  function bitir() { if (oda.kod === "robot" && yolP.length > 3) { var u = yolP[yolP.length - 1]; if (Math.hypot(u[0] - g.bitis[0], u[1] - g.bitis[1]) < 0.6) yolP.push(g.bitis.slice()); hazirla(); } hesapla(); if (son) oyna(); else { if (oda.cift && cizilen) soyle(kat ? "Şimdi asansörün çizgisini çiz." : "Şimdi kolun çizgisini çiz."); dugmeler(); iste(); } }
  kc.addEventListener("pointerup", kalk); kc.addEventListener("pointercancel", kalk);
  kc.addEventListener("keydown", function (ev) {
    var k = ev.key, dx = { ArrowRight: 1, ArrowLeft: -1 }[k] || 0, dy = { ArrowUp: 1, ArrowDown: -1 }[k] || 0; if (k === " " && oda.cift) { ev.preventDefault(); if (!g.sabit) { pano(1 - kat); imlec = 0; iste(); } return; } if (k === "Enter" || k === " ") { ev.preventDefault(); bitir(); return; } if (!dx && !dy && k !== "Backspace") return; ev.preventDefault(); oynuyor = false; if (son) eski = son; son = null; saat = 0; soyle(g.soz);
    if (oda.kod === "robot") {
      var u = yolP[yolP.length - 1], ex = Y.don ? dy : dx, ey = Y.don ? -dx : dy, j; if (k === "Backspace") yolP.splice(Math.max(1, yolP.length - 4)); else for (j = 1; j < 5; j++) yolP.push([H.kis(u[0] + ex * j * 0.08, 0.2, 9.8), H.kis(u[1] + ey * j * 0.08, 0.2, 5.4)]);
    } else {
      var ad = Math.round(0.2 / DT), v; if (dx) { imlec = H.kis(imlec + dx * ad, 0, N - 1); }
      if (dy) { if (!imlec) imlec = ad; v = H.kis(ham[imlec] + dy * (P.ust - P.alt) / 60, P.alt, P.ust); var son1 = imlec >= cizilen; var a = ham[imlec - ad], f = ham[Math.min(N - 1, imlec + ad)]; for (j = 0; j <= ad; j++) ham[imlec - ad + j] = a + (v - a) * j / ad; if (son1) { cizilen = imlec; for (j = imlec; j < N; j++) ham[j] = v; } else for (j = 0; j <= ad && imlec + j < N; j++) ham[imlec + j] = v + (f - v) * j / ad; ham[0] = P.bas; }
    }
    hazirla(); dugmeler(); iste();
  });
  kc.addEventListener("focus", iste); kc.addEventListener("blur", iste);
  oynat.addEventListener("click", function () { if (oynat.dataset.is === "ileri") { var n = ileri(); sec(n[0], n[1]); return; } if (oynuyor) { oynuyor = false; dugmeler(); iste(); } else oyna(); });
  sil.addEventListener("click", temizle);

  /* ===== Gezinme ===== */
  function ustCiz() {
    function dizi(q, l, f, sec) { var e = $(q), odak = e.contains(document.activeElement) ? [].indexOf.call(e.children, document.activeElement) : -1; e.textContent = ""; l.forEach(function (t, i) { var b = document.createElement("button"); b.type = "button"; b.textContent = t; if (i === sec) b.setAttribute("aria-current", "true"); if (q === ".duzey") { var tm = kayit.bitti[oda.kod + i]; if (tm) b.className = "tamam"; b.setAttribute("aria-label", "Görev " + t + (tm ? ", bitti" : "")); } b.addEventListener("click", function () { f(i); }); e.appendChild(b); }); if (odak >= 0) e.children[odak].focus(); }
    dizi(".odalar", H.ODALAR.map(function (q) { return q.ad; }), function (i) { var q = 0; while (q < H.ODALAR[i].gorev.length - 1 && kayit.bitti[H.ODALAR[i].kod + q]) q++; sec(i, q); }, o); dizi(".duzey", oda.gorev.map(function (q, i) { return i + 1; }), function (i) { sec(o, i); }, gi);
  }
  function yukle(f) { /* robot yalnız gerekince okunur */ if (yuklendi) return f(); if (bekleyen) { bekleyen = f; return; } bekleyen = f; var l = ["frc.js", "robot.js"]; (function sira() { if (!l.length) { yuklendi = true; return bekleyen(); } var e = document.createElement("script"); e.src = "../../lib/" + l.shift(); e.onload = sira; e.onerror = function () { soyle("Robot modeli açılamadı."); }; document.head.appendChild(e); })(); }
  function sec(i, j) {
    o = i; gi = j; oda = H.ODALAR[o]; g = oda.gorev[gi]; R = RENK[o]; ayar = Object.assign({}, g.ayar); kayit.son = [o, gi]; yaz(); mak = null;
    var st = govde.style; st.setProperty("--z", R.z); document.documentElement.style.background = R.z; st.setProperty("--ton", R.ton); st.setProperty("--vurgu", R.gercek); govde.classList.toggle("koyu", !!R.koyu); $("meta[name=theme-color]").content = R.z; ustCiz(); aracCiz(); temizle(); yerles();
    function ac() { if (oda !== H.ODALAR[i] || gi !== j || !webgl) return; mak = MAKINE.sec(oda.kod); mak.hazirla(g, Y.don); yerles(); } if (oda.kod === "robot") yukle(ac); else ac();
  }
  try { MAKINE.kur($("#makine")); } catch (e) { webgl = false; var w = document.createElement("p"); w.className = "uyari"; w.textContent = "3B görüntü bu tarayıcıda açılmıyor; çizgiler yine çalışır."; govde.appendChild(w); }
  var ilk = Array.isArray(kayit.son) && H.ODALAR[kayit.son[0]] && H.ODALAR[kayit.son[0]].gorev[kayit.son[1]] ? kayit.son : [0, 0]; sec(ilk[0], ilk[1]);
  addEventListener("resize", function () { yerles(); if (mak && oda.kod === "robot") mak.hazirla(g, Y.don); }); document.addEventListener("visibilitychange", function () { once = performance.now(); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(yerles);
})();
