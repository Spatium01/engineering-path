/* Aktarma atölyesinin hesabı: kavrama geometrisi, güç yolu, motor, yük, arıza. Çizimden bağımsız, node ile de çalışır.
   Birimler: mm (geometri), m, kg, s, N, N·m, V, A, °C.
   Kaynaklı: Kraken X60 6000 RPM, 7,09 N·m, 366 A (WCP); NEO 5676 RPM, 2,6 N·m, 105 A ve NEO Vortex 6784 RPM, 3,6 N·m, 211 A (REV / WPILib DCMotor);
   20 DP dişli (modül 1,27 mm), HTD 5 mm kayış, #25 zincir (6,35 mm adım, en az kopma 3470 N, ANSI B29.1), 1/2" altıgen mil; Lewis diş kökü eşitliği, 7075-T6 akma 503 MPa.
   Örnek değer: kademe verimleri, kayışın atlama kuvveti, motor ısı sığası ve soğuması, mil ataletleri. */
(function (dis) {
  "use strict";
  var PI = Math.PI, G0 = 9.81, M = 1.27, HTD = 5, Z25 = 6.35, ALTI = 7.33, KAT = 16, ORTAM = 25, SICAK = 120;
  var MOTOR = {}; [["kraken", "Kraken X60", 7.09, 366, 6000, 2], ["neo", "NEO", 2.6, 105, 5676, 1.8], ["vortex", "NEO Vortex", 3.6, 211, 6784, 3.6]].forEach(function (m) {
    var R = 12 / m[3]; MOTOR[m[0]] = { ad: m[1], tork: m[2], durma: m[3], rpm: m[4], R: R, kt: m[2] / m[3], ke: (12 - m[5] * R) / (m[4] * PI / 30), I0: m[5], J: 6e-5 };
  });
  var VERIM = { disli: 0.95, kayis: 0.95, zincir: 0.95 }, ISI = { C: 120, R: 1.4 };
  /* Lewis biçim katsayısı, 20° tam boy diş */
  var LEWIS = [[12, 0.245], [14, 0.277], [16, 0.296], [18, 0.309], [20, 0.322], [24, 0.337], [30, 0.359], [36, 0.377], [43, 0.397], [50, 0.409], [60, 0.422], [75, 0.435], [100, 0.447]];
  function lewis(n) { for (var i = 1; i < LEWIS.length; i++) if (n <= LEWIS[i][0]) { var a = LEWIS[i - 1], b = LEWIS[i]; return a[1] + (b[1] - a[1]) * Math.max(0, (n - a[0]) / (b[0] - a[0])); } return 0.447; }

  /* ---- yarıçaplar ---- */
  function yaricap(p) { return p.tur === "disli" ? p.n * M / 2 : p.tur === "kasnak" ? p.n * HTD / (2 * PI) : p.tur === "zdisli" ? Z25 / (2 * Math.sin(PI / p.n)) : p.tur === "cirkir" ? 24 : p.tur === "kavrama" ? 15 : 0; }
  function disYari(p) { var r = yaricap(p); return p.tur === "disli" ? r + M : p.tur === "kasnak" ? r + 2 : p.tur === "zdisli" ? r + 3.4 : r; }
  function dayanim(p) { return 503 * (p.gen || 12.7) * M * lewis(p.n); } /* N: diş kökünün akma sınırı */
  function merkez(a, b) { return yaricap(a) + yaricap(b); }

  /* ---- kayış ve zincir ---- */
  function boyu(C, r1, r2) { var d = Math.abs(r2 - r1), b = Math.max(r1, r2), k = Math.min(r1, r2); if (C <= d) return 2 * PI * b; var a = Math.asin(d / C); return 2 * Math.sqrt(C * C - d * d) + k * (PI - 2 * a) + b * (PI + 2 * a); }
  function araligi(L, r1, r2) { var lo = Math.abs(r2 - r1) + 0.01, hi = L, i, m; for (i = 0; i < 60; i++) { m = (lo + hi) / 2; if (boyu(m, r1, r2) < L) lo = m; else hi = m; } return (lo + hi) / 2; }
  function bakla(C, r1, r2) { return 2 * Math.ceil((boyu(C, r1, r2) - 0.4) / Z25 / 2); } /* yarım bakla yok: sayı çifttir */
  function sarkma(bosluk, C) { return bosluk > 0 ? Math.sqrt(3 * C * bosluk / 8) : 0; }

  function mil(D, id) { return D.mil.filter(function (m) { return m.id === id; })[0]; }
  function par(D, id) { return D.par.filter(function (p) { return p.id === id; })[0]; }
  function ara(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  var TIP = { kayis: "kasnak", zincir: "zdisli" };

  /* İki parçanın teması. bosluk: merkez uzaklığının doğru değerden farkı, mm. */
  function temas(D, a, b) {
    var C = ara(mil(D, a.mil), mil(D, b.mil)), g;
    if (a.tur === "disli" && b.tur === "disli") { g = C - merkez(a, b); return { a: a, b: b, C: C, bosluk: g, durum: g < -0.12 ? "cakisma" : g <= 0.3 ? "tam" : g < 2.2 ? "gevsek" : "ayri" }; }
    g = C - disYari(a) - disYari(b); return { a: a, b: b, C: C, bosluk: g, durum: g < 0 ? "carpma" : "ayri" };
  }
  /* Parça komşu millerden birine değiyor mu: miller bütün katlardan geçer, motor mili yalnız ilk katta, alt'ı olan mil o kattan başlar. */
  function mileDeger(D, p) { var m = mil(D, p.mil); return D.mil.filter(function (o) { return o !== m && !(o.tip === "motor" && p.kat > 0) && !(o.alt > p.kat) && ara(m, o) < disYari(p) + (o.tip === "motor" ? 4 : ALTI) - 0.01; })[0] || null; }
  function bagBilgi(D, b) {
    var a = par(D, b.a), c = par(D, b.b), C = ara(mil(D, a.mil), mil(D, c.mil)), r1 = yaricap(a), r2 = yaricap(c), P = b.tip === "kayis" ? HTD : Z25, L = b.boy * P, g = L - boyu(C, r1, r2);
    return { a: a, b: c, C: C, L: L, bosluk: g, sarkma: sarkma(g, C), enCok: araligi(L, r1, r2) };
  }

  /* Bütün hareket yolu. Düğüm: mil ya da kavramalı milde serbest dönen dişli. */
  function coz(D) {
    var S = { kenar: [], hata: [], k: {}, verim: 1, yol: [], oran: 0, kilit: false }, P = D.par.filter(function (p) { return !p.kirik; }), i, j, kav = {};
    P.forEach(function (p) { if (p.tur === "kavrama") kav[p.mil] = p; });
    function serbest(p) { var k = kav[p.mil]; return !!(k && p !== k && Math.abs(p.kat - k.kat) === 1 && k.secim !== p.kat); }
    function dugum(p) { return serbest(p) ? "p" + p.id : p.mil; }
    S.dugum = dugum;
    for (i = 0; i < P.length; i++) { if (mileDeger(D, P[i])) S.hata.push({ tip: "mil", p: P[i], a: P[i] });
      for (j = i + 1; j < P.length; j++) if (P[i].kat === P[j].kat && P[i].mil !== P[j].mil) {
        var t = temas(D, P[i], P[j]); if (t.durum === "cakisma" || t.durum === "carpma") { S.hata.push({ tip: t.durum, a: t.a, b: t.b, bosluk: t.bosluk }); } else if (t.durum !== "ayri") S.kenar.push({ tip: "disli", a: t.a, b: t.b, oran: -t.a.n / t.b.n, bosluk: t.bosluk, durum: t.durum });
      } }
    D.bag.forEach(function (b) { if (b.koptu) return; var q = bagBilgi(D, b); if (q.a.kirik || q.b.kirik) return; S.kenar.push({ tip: b.tip, bag: b, a: q.a, b: q.b, oran: q.a.n / q.b.n, bosluk: q.bosluk }); });
    if (S.hata.length) S.kilit = true;
    var mot = D.mil.filter(function (m) { return m.tip === "motor"; })[0]; if (!mot) return S; S.k[mot.id] = 1;
    var q = [mot.id], ust = {};
    while (q.length) { var u = q.shift(); S.kenar.forEach(function (e) {
      var x = dugum(e.a), y = dugum(e.b), o, v, k; if (x === u) { v = y; k = e.oran; o = e.b; } else if (y === u) { v = x; k = 1 / e.oran; o = e.a; } else return;
      if (!(v in S.k)) { S.k[v] = S.k[u] * k; ust[v] = { e: e, on: u, giren: o === e.b ? e.a : e.b, cikan: o }; q.push(v); } else if (Math.abs(S.k[v] - S.k[u] * k) > 1e-6) S.kilit = true;
    }); }
    if (D.yuk && D.yuk.mil in S.k) { var n = D.yuk.mil; while (ust[n]) { S.yol.unshift(ust[n]); S.verim *= VERIM[ust[n].e.tip]; n = ust[n].on; } S.oran = 1 / S.k[D.yuk.mil]; }
    return S;
  }

  /* Bir kenarın taşıyabildiği teğet kuvvet, N */
  function sinirKuvvet(e) {
    if (e.tip === "disli") { var k = e.bosluk > 0.3 ? Math.pow(1 - (e.bosluk - 0.3) / 2, 2) * 0.12 : 1; return { F: Math.min(dayanim(e.a), dayanim(e.b)) * k, tur: k < 1 ? "atlama" : "kirik", p: dayanim(e.a) < dayanim(e.b) ? e.a : e.b }; }
    if (e.tip === "kayis") { var s = Math.min(e.a.n, e.b.n); return { F: 300 * Math.min(1, s / 18) * Math.max(0.08, 1 - Math.max(0, e.bosluk - 1) / 6), tur: "atlama" }; } /* 9 mm kayış, örnek değer */
    return e.bosluk > 4 ? { F: Math.max(60, 3470 * 0.12 * Math.exp(-(e.bosluk - 4) / 5)), tur: "atlama" } : { F: 3470, tur: "kopma" };
  }

  /* ---- yükler: x yol (m ya da rad), tork çıkışa ters, J atalet ---- */
  function yukHesap(Y, x) {
    if (Y.tur === "agirlik") return { T: Y.kg * G0 * Y.r, J: Y.kg * Y.r * Y.r + 2e-5, alt: 0, ust: Y.ust, r: Y.r, geri: true };
    if (Y.tur === "kol") return { T: Y.kg * G0 * Y.boy * Math.cos(x), J: Y.kg * Y.boy * Y.boy, alt: -PI / 2, ust: Y.ust, r: 1, geri: true };
    if (Y.tur === "atici") return { T: 0, J: Y.J, alt: -1e9, ust: 1e9, r: 1, geri: false, hava: 2.2e-7 };
    if (Y.tur === "surus") { var e = x < Y.rampa ? Y.egim : 0; return { T: Y.r / (Y.konik || 1) * (Y.kg * G0 * (Math.sin(e) + 0.02 * Math.cos(e))), J: Y.kg * Math.pow(Y.r / (Y.konik || 1), 2) + 1e-5, alt: 0, ust: Y.yol, r: Y.r / (Y.konik || 1), geri: e > 0 }; }
    return { T: 0.004, J: 4e-5, alt: -1e9, ust: 1e9, r: 1, geri: false };
  }
  function basla(D) { return { w: 0, wo: 0, x: D.yuk && D.yuk.tur === "kol" ? -PI / 2 : 0, v: 0, I: 0, T: ORTAM, t: 0, Imax: 0, Tmax: ORTAM, kay: 0, aci: {}, kuvvet: [], Tm: 0, ust: 0, tepe: 0, atlama: 0 }; }

  /* Bir adım. guc: 0-1 gerilim oranı. Olay listesi döner. */
  function adim(D, S, s, dt, guc) {
    var olay = [], mo = D.mil.filter(function (m) { return m.tip === "motor"; })[0]; if (!mo) return olay; var m = MOTOR[mo.motor || "kraken"], sin = D.sinir || 1e9, Y = D.yuk && yukHesap(D.yuk, s.x), V = 12 * guc * (D.volt || 1);
    if (s.kapali) V = 0;
    var bagli = Y && S.oran && !S.kilit && s.kay <= 0, G = Math.abs(S.oran), E = S.verim, i;
    var I = V || !D.bosta ? (V - m.ke * s.w) / m.R : 0; I = Math.max(-sin, Math.min(sin, I)); if (S.kilit) { s.w = 0; I = Math.min(sin, V / m.R); }
    var Tm = m.kt * I, fr = m.kt * m.I0, w, acc, Tout = 0; s.t += dt;
    var cir = null; D.par.forEach(function (p) { if (p.tur === "cirkir" && !p.kirik) cir = p; }); /* yön: 1 yükselmeye izin verir */
    if (S.kilit) { /* dönmez */ }
    else if (!bagli) {
      var ek = s.kay > 0 || !Y ? 0 : 0; w = s.w + Tm / (m.J + ek) * dt; i = fr / m.J * dt; s.w = Math.abs(w) <= i && !V ? 0 : w - Math.sign(w) * Math.min(Math.abs(w), i);
      if (Y) { /* yük kendi başına: kaldırılan iner */ var a = Y.geri && s.x > Y.alt ? -Y.T / Y.J : 0; s.wo += a * dt; s.wo *= Math.exp(-dt * (Y.geri ? 3 : 0.5)); if (cir && cir.mil === D.yuk.mil && s.wo * (cir.yon || 1) < 0) s.wo = 0; }
      if (s.kay > 0) { s.kay -= dt; if (s.kay <= 0) s.w = s.wo * G; }
    } else {
      var hava = (Y.hava || 0) * s.wo * s.wo, Tl = Y.T + hava, J = Y.J + m.J * G * G, wo = s.wo;
      if (s.x <= Y.alt && Y.geri && wo <= 0 && Tm * G * E <= Tl) { wo = 0; acc = 0; Tout = Math.max(0, Tm * G * E); }
      else if (wo > 1e-6 || Tm > 0 && Tm * G * E > Tl) { acc = ((Tm - fr) * (Tm > fr ? G * E : G / E) - Tl) / J; Tout = Tl + Y.J * acc; if (wo + acc * dt < 0) { acc = -wo / dt; } wo += acc * dt; }
      else if (Y.geri && Y.T * E > (Tm + fr) * G) { acc = ((Tm + fr) * G - Y.T * E) / J; Tout = Y.T + Y.J * acc; wo += acc * dt; if (wo > 0) wo = 0; }
      else if (wo < 0) { acc = (Tm * G + fr * G) / J; wo = Math.min(0, wo + acc * dt); Tout = Tm * G; }
      else { acc = 0; wo = 0; Tout = Math.min(Y.T, Math.abs(Tm) * G * E) || Y.T; }
      if (cir && cir.mil in S.k && !s.cirKirik) { var cy = cir.yon || 1; if (wo * cy < 0) { wo = 0; s.tuttu = true; if (cy < 0 && V) s.ters = true; } }
      s.wo = wo; s.w = wo * G;
    }
    if (Y) {
      var v = s.wo * Y.r; s.x += v * dt; s.v = v;
      if (s.x >= Y.ust) { s.x = Y.ust; if (s.wo > 0) { s.wo = 0; if (bagli) s.w = 0; } s.ust += dt; if (bagli) Tout = Math.max(Tout, Tm * G * E); if (!s.tavan) { s.tavan = true; olay.push({ tip: "tavan" }); } } else s.ust = 0;
      if (s.x <= Y.alt) { s.x = Y.alt; if (s.wo < 0) { s.wo = 0; if (bagli) s.w = 0; } }
      s.tepe = Math.max(s.tepe, s.x);
    }
    s.I = I; s.Tm = Tm; s.Tout = Tout; if (V) s.Imax = Math.max(s.Imax, Math.abs(I));
    s.T += (I * I * m.R - (s.T - ORTAM) / ISI.R) / ISI.C * dt; s.Tmax = Math.max(s.Tmax, s.T);
    if (!s.kapali && s.T > SICAK) { s.kapali = true; olay.push({ tip: "sicak" }); } if (s.kapali && s.T < 60) s.kapali = false;
    /* kuvvet yolu: çıkıştan motora */
    s.kuvvet = []; if (bagli) { var T = Math.abs(Tout); for (i = S.yol.length - 1; i >= 0; i--) {
      var e = S.yol[i], F = T / (yaricap(e.cikan) / 1000), c = sinirKuvvet(e.e); s.kuvvet[i] = { F: F, sinir: c.F, oran: F / c.F }; T = F * yaricap(e.giren) / 1000 / VERIM[e.e.tip];
      if (F > c.F) {
        if (c.tur === "kirik") { c.p.kirik = true; olay.push({ tip: "kirik", p: c.p, F: F, sinir: c.F }); }
        else if (c.tur === "kopma") { e.e.bag.koptu = true; olay.push({ tip: "koptu", bag: e.e.bag }); }
        else { s.kay = 0.09; s.atlama++; olay.push({ tip: "atlama", e: e.e, F: F, sinir: c.F }); }
        break;
      }
    } }
    s.zorluk = s.kuvvet.reduce(function (a, k) { return k ? Math.max(a, k.oran) : a; }, 0); s.zorMax = Math.max(s.zorMax || 0, s.zorluk);
    return olay;
  }
  /* Çizimsiz koşu: test ve görev sayıları için. dur(s): true dönerse biter. */
  /* Yavaş kalan düzende toplam oranın yönü: 1 büyürse, -1 küçülürse sonuç iyileşir, 0 oran değil. Aynı düzen %25 farklı oranla yeniden koşulur. */
  function oranYon(D, yol) {
    function dene(k) { var d = JSON.parse(JSON.stringify(D)), S = coz(d), s = basla(d), Y = d.yuk, en = 0; S.oran *= k; while (s.t < 5) { adim(d, S, s, 0.0005, 1); en = Math.max(en, Y.tur === "surus" ? s.v : Y.tur === "atici" ? Math.abs(s.wo) * 30 / PI / 5400 : s.x / yol); if (Y.tur === "surus" ? s.x >= Y.yol : Y.tur === "atici" ? Math.abs(s.wo) * 30 / PI >= 5400 : s.x >= yol) return Y.tur === "surus" ? en : 5 - s.t; } return Y.tur === "surus" ? en : en - 1; }
    var o = dene(1) + 1e-3, a = dene(1.25), b = dene(0.8); return a > o && a >= b ? 1 : b > o ? -1 : 0;
  }
  function kos(D, sure, dur, guc) { var S = coz(D), s = basla(D), dt = 0.0005, ol = [], o; while (s.t < sure) { o = adim(D, S, s, dt, guc ? guc(s) : 1); if (o.length) { o.forEach(function (x) { x.t = s.t; }); ol = ol.concat(o); S = coz(D); } if (dur && dur(s)) break; } return { s: s, S: S, olay: ol }; }

  /* Dişlilerin ucu dahil kapladığı dikdörtgen, mm */
  function kapla(D) { var a = [1e9, 1e9, -1e9, -1e9]; D.par.forEach(function (p) { var m = mil(D, p.mil), r = disYari(p); a[0] = Math.min(a[0], m.x - r); a[1] = Math.min(a[1], m.y - r); a[2] = Math.max(a[2], m.x + r); a[3] = Math.max(a[3], m.y + r); }); return a; }

  /* Mili en yakın doğru merkez uzaklığına oturtur. tut: yakalama payı, mm. Bulamazsa verilen yeri döndürür. */
  function otur(D, m, x, y, tut) {
    var ks = []; D.par.forEach(function (p) { if (p.mil !== m.id) return;
      D.par.forEach(function (o) { if (o.mil === m.id || o.kat !== p.kat) return; var n = mil(D, o.mil); if (p.tur === "disli" && o.tur === "disli") { var C = merkez(p, o) + 0.05; if (Math.abs(Math.hypot(n.x - x, n.y - y) - C) < tut) ks.push([n, C]); } });
      D.bag.forEach(function (b) { if (b.a !== p.id && b.b !== p.id) return; var o = par(D, b.a === p.id ? b.b : b.a), n = mil(D, o.mil), C = araligi(b.boy * (b.tip === "kayis" ? HTD : Z25), yaricap(p), yaricap(o)); if (Math.abs(Math.hypot(n.x - x, n.y - y) - C) < tut) ks.push([n, C]); });
    });
    var x0 = x, y0 = y, i; for (i = 0; i < 40; i++) ks.slice(0, 2).forEach(function (k) { var dx = x - k[0].x, dy = y - k[0].y, d = Math.hypot(dx, dy) || 1; x = k[0].x + dx / d * k[1]; y = k[0].y + dy / d * k[1]; });
    var ol = ks.length && Math.hypot(x - x0, y - y0) < tut * 2.5; return ol ? { x: x, y: y, oturdu: true } : { x: x0, y: y0, oturdu: false };
  }

  var H = { M: M, HTD: HTD, Z25: Z25, ALTI: ALTI, KAT: KAT, ORTAM: ORTAM, SICAK: SICAK, G0: G0, MOTOR: MOTOR, VERIM: VERIM, TIP: TIP, lewis: lewis, dayanim: dayanim, yaricap: yaricap, disYari: disYari, merkez: merkez, boyu: boyu, araligi: araligi, bakla: bakla, sarkma: sarkma, mil: mil, par: par, ara: ara, temas: temas, mileDeger: mileDeger, bagBilgi: bagBilgi, coz: coz, sinirKuvvet: sinirKuvvet, yukHesap: yukHesap, basla: basla, adim: adim, oranYon: oranYon, kos: kos, kapla: kapla, otur: otur };
  if (typeof module !== "undefined") module.exports = H; else dis.HESAP = H;
})(typeof window !== "undefined" ? window : this);
