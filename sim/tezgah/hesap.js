/* Tezgâhın devresi: düğüm gerilimi yöntemi, motor denklemi, kablo ısısı, kesici ısısı. Çizimden bağımsızdır, node ile de çalışır.
   Birimler: V, A, Ω, N·m, rad/s, m, °C, s.
   Kaynaklı: Kraken X60 7,09 N·m, 366 A, 6000 RPM (WCP); NEO 2,6 N·m, 105 A, 5676 RPM (REV / WPILib DCMotor); çöküş 6,75 / 7,5 V (WPILib);
   bakır kablo direnci AWG kesitinden (20 °C). Örnek değer: akü iç direnci, disk ataleti, elektronik kutuların akımı, kesicinin ısınma süresi, kılıf çapı. */
(function (dis) {
  "use strict";
  var AWG = { /* kesit mm², Ω/m, kılıf çapı m */
    6: { A: 13.3, R: 1.296e-3, D: 7.5e-3 }, 12: { A: 3.31, R: 5.211e-3, D: 4.1e-3 }, 14: { A: 2.08, R: 8.286e-3, D: 3.5e-3 }, 18: { A: 0.823, R: 20.95e-3, D: 2.6e-3 }
  };
  var ORTAM = 25, KILIF = 160, BAKIR = 1085; /* oda, kılıfın eridiği, bakırın eridiği sıcaklık */
  var AKU = { yeni: { V: 12.6, R: 0.018 }, yorgun: { V: 12.2, R: 0.045 } }; /* örnek değer */
  var MOTOR = {}; [["kraken", 7.09, 366, 6000, 2], ["neo", 2.6, 105, 5676, 1.8]].forEach(function (m) {
    var R = 12 / m[2]; MOTOR[m[0]] = { R: R, kt: m[1] / m[2], ke: (12 - m[4] * R) / (m[3] * Math.PI / 30), I0: m[4], J: 0.0008, fren: m[1] * 1.25 };
  });
  var UC = { /* tür: uçlar */
    aku: ["+", "-"], ana: ["1", "2"], pdh: ["+", "-", "can"], core: ["+", "-", "r+", "r-", "can", "can2", "s+", "s-", "eth"], radyo: ["+", "-", "eth"], rsl: ["+", "-"], kraken: ["+", "-", "can"], spark: ["+", "-", "can", "faz"], neo: ["faz"], anahtar: ["c", "no", "nc"], direnc: ["can"]
  };
  for (var i = 1; i <= 6; i++) UC.pdh.push("k" + i + "+", "k" + i + "-");
  var SINIR = 1.35 * 1.35, SIFIR = 1; /* kesici: anma akımının 1,35 katı sürekli geçerse atar */

  function parca(id, tur, ek) {
    var p = { id: id, tur: tur };
    if (tur === "aku") p.hal = "yeni"; if (tur === "ana") { p.acik = false; p.isi = 0; } /* acik: güç geçiyor */
    if (tur === "pdh") p.kesici = [0, 0, 0, 0, 0, 0].map(function () { return { A: 0, isi: 0, atti: false }; });
    if (tur === "kraken" || tur === "neo") { p.w = 0; p.yuk = 0; } if (tur === "kraken" || tur === "spark") { p.sinir = 0; p.d = 0; p.I = 0; p.ters = 0; }
    if (tur === "core" || tur === "radyo") p.sure = 0; if (tur === "core") p.cokus = false;
    for (var k in ek) p[k] = ek[k]; return p;
  }
  function kablo(id, a, b, tip, awg, uz) { return { id: id, a: a, b: b, tip: tip, awg: awg, uz: uz, T: ORTAM, I: 0 }; }
  function tur(uc) { return uc.slice(uc.indexOf(".") + 1); } function kimin(uc) { return uc.slice(0, uc.indexOf(".")); }
  function dugum(uc) { return uc.replace(/\.(k\d|r|s)-$/, ".-"); } /* PDH'nin ve Systemcore'un eksileri içeride tek baradır */

  /* veri hatları: aynı ağdaki uçlar */
  function ag(D, uc, tip) {
    var g = {}, q = [uc]; g[uc] = 1; while (q.length) { var u = q.pop(); D.kablo.forEach(function (k) { if (k.tip !== tip || k.kopuk) return; var o = k.a === u ? k.b : k.b === u ? k.a : null; if (o && !g[o]) { g[o] = 1; q.push(o); } }); } return g;
  }
  /* Uzun CAN hattı: Systemcore'un bir ucundan tek sıra gider, 120 Ω'luk bir uçta (PDH ya da direnç) biter. fazla: sırayı bozan kablo */
  function hat(D, u) {
    var r = { sira: [], tamam: false, uc: u, fazla: null }, once = null, gor = {}, kart = kimin(u), ks, son;
    for (;;) {
      gor[u] = 1; r.uc = u; son = D.parca.some(function (p) { return p.id === kimin(u) && (p.tur === "pdh" || p.tur === "direnc"); });
      ks = D.kablo.filter(function (k) { return k.tip === "can" && !k.kopuk && k !== once && (k.a === u || k.b === u); }); if (!ks.length) { r.tamam = son; return r; }
      if (ks.length > 1 || son) { r.fazla = ks[ks.length - 1]; return r; } once = ks[0]; u = once.a === u ? once.b : once.a; if (gor[u] || kimin(u) === kart) { r.fazla = once; return r; } r.sira.push(kimin(u));
    }
  }
  function direnci(k) { return k.kopuk ? Infinity : (k.tip === "guc" ? AWG[k.awg].R * k.uz * (1 + 0.00393 * (k.T - 20)) : 0.05 * k.uz) + 0.001 + (k.gevsek ? 0.05 : 0); } /* iki uçtaki temas 1 mΩ */

  /* G·v = b; kısmi pivotlu eleme */
  function coz(G, b) {
    var n = b.length, i, j, k; for (k = 0; k < n; k++) { var p = k; for (i = k + 1; i < n; i++) if (Math.abs(G[i][k]) > Math.abs(G[p][k])) p = i; var t = G[k]; G[k] = G[p]; G[p] = t; t = b[k]; b[k] = b[p]; b[p] = t;
      for (i = k + 1; i < n; i++) { var f = G[i][k] / G[k][k]; if (!f) continue; for (j = k; j < n; j++) G[i][j] -= f * G[k][j]; b[i] -= f * b[k]; } }
    for (i = n - 1; i >= 0; i--) { for (j = i + 1; j < n; j++) b[i] -= G[i][j] * b[j]; b[i] /= G[i][i]; } return b;
  }
  /* Bütün gerilimler. olcum: {tip:"v"|"ohm", a, b}; ohm kipinde kaynaklar susar, a-b arasına 1 mA verilir. */
  function gerilim(D, olcum) {
    var no = {}, n = 0, ohm = olcum && olcum.tip === "ohm", G = [], b = [];
    D.parca.forEach(function (p) { UC[p.tur].forEach(function (u) { var d = dugum(p.id + "." + u); if (!(d in no)) no[d] = n++; }); }); if (!n) return {};
    for (var i = 0; i < n; i++) { G.push(new Float64Array(n)); G[i][i] = 1e-9; b.push(0); }
    var aku = D.parca.filter(function (p) { return p.tur === "aku"; })[0], ref = no[(aku || D.parca[0]).id + "." + (aku ? "-" : UC[D.parca[0].tur][0])]; G[ref][ref] += 1e3;
    function R(x, y, r) { if (!(r < 1e11)) return; x = no[dugum(x)]; y = no[dugum(y)]; if (x === y) return; var g = 1 / r; G[x][x] += g; G[y][y] += g; G[x][y] -= g; G[y][x] -= g; }
    function I(x, y, a) { b[no[dugum(x)]] += a; b[no[dugum(y)]] -= a; } /* y'den x'e akım kaynağı */
    D.parca.forEach(function (p) {
      var s = p.id + ".", m, k; switch (p.tur) {
        case "aku": k = AKU[p.hal]; if (!ohm) { R(s + "+", s + "-", k.R); I(s + "+", s + "-", k.V / k.R); } break;
        case "ana": if (p.acik) R(s + "1", s + "2", 0.0005); break;
        case "pdh": p.kesici.forEach(function (c, i) { if (c.A && !c.atti) R(s + "+", s + "k" + (i + 1) + "+", 0.0015); }); break;
        case "core": if (!p.tersGel) R(s + "+", s + "-", 20); if (p.calisiyor && p.rsl) R(s + "+", s + "r+", 0.5); R(s + "s+", s + "-", 1e4); if (p.calisiyor && !ohm) I(s + "s+", s + "-", 3.3 / 1e4); break; /* 0,6 A örnek değer */
        case "radyo": if (!p.tersGel) R(s + "+", s + "-", 20); break;
        case "anahtar": R(s + "c", s + (p.bas ? "no" : "nc"), 0.05); break;
        case "rsl": if (!p.tersGel) R(s + "+", s + "-", 200); break;
        case "kraken": case "spark": R(s + "+", s + "-", 400); if (ohm || p.yanik) break;
          if (p.tersAkim) { R(s + "+", s + "-", 0.02); I(s + "-", s + "+", -1.4 / 0.02); break; } /* köprünün gövde diyotları: iki diyot 1,4 V */
          m = p.motor; if (m && p.d > 0) { k = MOTOR[m.tur]; R(s + "+", s + "-", k.R / (p.d * p.d)); I(s + "+", s + "-", p.d * k.ke * m.w / k.R); } break;
      }
    });
    D.kablo.forEach(function (k) { R(k.a, k.b, direnci(k)); if (k.kisa && aku) R(k.b, aku.id + ".-", 0.02); }); /* kisa: soyulmuş + kablo −'ye değiyor */
    if (olcum) { if (ohm) I(olcum.a, olcum.b, 1e-3); else R(olcum.a, olcum.b, 1e7); }
    coz(G, b); var v = {}; for (var d in no) v[d] = b[no[d]]; return v;
  }
  function al(v, u) { return v[dugum(u)] || 0; }

  /* Bir adım. komut: {etkin, gaz (0-1)}. Dönüş: olay listesi. D.v gerilimler, D.Iaku akü akımı. */
  function adim(D, dt, komut) {
    var olay = [], P = D.parca, core = P.filter(function (p) { return p.tur === "core"; })[0], can = core ? Object.assign(ag(D, core.id + ".can", "can"), ag(D, core.id + ".can2", "can")) : {}, eth = core ? ag(D, core.id + ".eth", "eth") : {}, v = D.v || {}, i;
    var radyo = P.filter(function (p) { return p.tur === "radyo" && eth[p.id + ".eth"]; })[0];
    D.bagli = !!(core && core.calisiyor && radyo && radyo.calisiyor); D.etkin = !!(komut.etkin && D.bagli);
    if (core) core.rsl = core.calisiyor && (!D.etkin || (D.sn || 0) % 0.8 < 0.45); D.sn = (D.sn || 0) + dt;
    /* sınır anahtarı panodaysa program yalnız giriş kapalıyken (0 V) motorları döndürür, açılınca frenler */
    D.izin = !P.some(function (p) { return p.tur === "anahtar"; }) || !!core && al(v, core.id + ".s+") - al(v, core.id + ".-") < 1; D.canHata = false;
    var duzgun = {}; if (komut.uzun && core) [".can", ".can2"].forEach(function (u) { var h = hat(D, core.id + u); if (h.tamam) h.sira.forEach(function (id) { duzgun[id] = 1; }); });
    P.forEach(function (p) {
      if (p.tur !== "kraken" && p.tur !== "spark") return; var yanki = komut.uzun && can[p.id + ".can"] && !duzgun[p.id]; if (yanki) D.canHata = true;
      p.motor = p.tur === "kraken" ? p : (function () { var g = ag(D, p.id + ".faz", "faz"); return P.filter(function (q) { return q.tur === "neo" && g[q.id + ".faz"]; })[0]; })();
      p.sur = D.etkin && !core.cokus && !!can[p.id + ".can"] && !(yanki && D.sn % 0.5 < 0.22) && D.izin && !p.yanik && al(v, p.id + ".+") - al(v, p.id + ".-") > 4; p.hedef = p.sur ? Math.min(komut.gaz, (p.dc || 0) + 1.6 * dt) : 0; p.dc = p.hedef;
    });
    for (i = 0; i < 4; i++) { /* doğrusal olmayan parçalar: akım sınırı ve tek yönlü girişler */
      P.forEach(function (p) {
        var u = al(v, p.id + ".+") - al(v, p.id + ".-"), m; if (p.tur === "core" || p.tur === "radyo" || p.tur === "rsl") p.tersGel = u < -0.5;
        if (p.tur === "kraken" || p.tur === "spark") { p.tersAkim = !p.yanik && (p.tersAkim ? u < -1.39 : u < -1.4); p.d = p.hedef; m = p.motor && MOTOR[p.motor.tur]; if (m && p.sinir && u > 1) { var E = m.ke * p.motor.w; p.d = Math.min(p.d, (E + Math.sqrt(E * E + 4 * u * m.R * p.sinir)) / (2 * u)); } }
      });
      v = gerilim(D);
    }
    D.v = v;
    P.forEach(function (p) {
      var s = p.id + ".", u = al(v, s + "+") - al(v, s + "-"), k, m; p.u = u;
      if (p.tur === "aku") { p.I = (AKU[p.hal].V - u) / AKU[p.hal].R; D.Iaku = p.I; D.Vaku = u; }
      if (p.tur === "ana") { p.I = p.acik ? Math.abs(al(v, s + "1") - al(v, s + "2")) / 0.0005 : 0; k = p.I / 120; p.isi += (k * k - p.isi) * (1 - Math.exp(-dt / 25)); if (p.acik && p.isi > SINIR) { p.acik = false; p.isi = 0; olay.push({ tip: "ana", p: p, I: p.I }); } }
      if (p.tur === "pdh") p.kesici.forEach(function (c, i) {
        c.I = c.A && !c.atti ? (al(v, s + "+") - al(v, s + "k" + (i + 1) + "+")) / 0.0015 : 0; k = c.A ? c.I / c.A : 0; c.isi += (k * k - c.isi) * (1 - Math.exp(-dt / 10));
        if (!c.atti && c.A && c.isi > SINIR) { c.atti = true; olay.push({ tip: "kesici", p: p, k: i + 1, A: c.A, I: c.I }); } else if (c.atti && c.isi < SIFIR) { c.atti = false; olay.push({ tip: "sifirlandi", p: p, k: i + 1 }); }
      });
      if (p.tur === "core" || p.tur === "radyo") { p.sure = u > 4.5 ? p.sure + dt : 0; k = p.sure > (p.tur === "core" ? 1.2 : 1.8); if (k && !p.calisiyor) olay.push({ tip: "acildi", p: p }); p.calisiyor = k; }
      if (p.tur === "core") { if (!p.calisiyor) p.cokus = false; else if (!p.cokus && u < 6.75) { p.cokus = true; p.kac = (p.kac || 0) + 1; olay.push({ tip: "cokus", p: p, u: u }); } else if (p.cokus && u > 7.5) p.cokus = false; }
      if (p.tur === "rsl") p.isik = u > 5 ? Math.min(1, u / 12) : 0;
      if (p.tur === "kraken" || p.tur === "spark") {
        m = p.motor; p.I = u / 400; p.Im = 0; if (p.tersAkim) { p.I = (u + 1.4) / 0.02; p.ters += dt; if (!p.tersSoyle) { p.tersSoyle = true; olay.push({ tip: "ters", p: p, I: -p.I }); } if (p.tur === "spark" && p.ters > 0.25) { p.yanik = true; olay.push({ tip: "yandi", p: p }); } } else { p.ters = 0; if (u >= 0) p.tersSoyle = false; }
        if (m && p.d > 0 && !p.tersAkim) { k = MOTOR[m.tur]; p.Im = (p.d * u - k.ke * m.w) / k.R; p.I += p.d * p.Im; } if (m) m.Isurucu = m.Imot = p.Im;
      }
    });
    P.forEach(function (p) { /* mil: J·dw/dt = kt·I − sürtünme − fren */
      var m = MOTOR[p.tur]; if (!m) return; var T = m.kt * (p.Isurucu || 0), F = m.kt * m.I0 + (p.yuk + (D.izin === false ? 0.25 : 0)) * m.fren, w = p.w + T / m.J * dt, f = F / m.J * dt; p.w = Math.abs(w) <= f ? 0 : w - Math.sign(w) * f; p.tork = T; p.Isurucu = 0; p.rpm = p.w * 30 / Math.PI;
    });
    D.kablo.forEach(function (k) {
      k.I = k.kopuk ? 0 : (al(v, k.a) - al(v, k.b)) / direnci(k); if (k.tip !== "guc") return; /* a'dan b'ye artı */
      var a = AWG[k.awg], c = a.A * 1e-6 * 8960 * 385, h = 12 * Math.PI * a.D, g = k.I * k.I * a.R * (1 + 0.00393 * (k.T - 20)); k.T = ORTAM + g / h + (k.T - ORTAM - g / h) * Math.exp(-h * dt / c); /* bakırın ısı sığası, havaya 12 W/m²K */
      if (!k.eridi && k.T > KILIF) { k.eridi = true; olay.push({ tip: "eridi", k: k, I: Math.abs(k.I) }); } if (!k.kopuk && k.T > BAKIR) { k.kopuk = k.koptu = true; olay.push({ tip: "koptu", k: k, I: Math.abs(k.I) }); }
    });
    return olay;
  }
  /* Multimetre. V kipi: 10 MΩ giriş direnci. Ω kipi: devre canlıysa ölçülmez. */
  function olc(D, kip, a, b) {
    if (!a || !b) return null; if (dugum(a) === dugum(b)) return kip === "ohm" ? 0 : 0;
    var v = gerilim(D, { tip: "v", a: a, b: b }), u = al(v, a) - al(v, b); if (kip !== "ohm") return u; if (Math.abs(u) > 0.05) return "canli"; v = gerilim(D, { tip: "ohm", a: a, b: b }); u = (al(v, a) - al(v, b)) / 1e-3; return u > 1e6 ? Infinity : Math.max(0, u);
  }
  var H = { AWG: AWG, AKU: AKU, MOTOR: MOTOR, UC: UC, KILIF: KILIF, parca: parca, kablo: kablo, adim: adim, olc: olc, ag: ag, hat: hat, gerilim: gerilim, tur: tur, kimin: kimin, dugum: dugum };
  if (typeof module !== "undefined") module.exports = H; else dis.HESAP = H;
})(typeof window !== "undefined" ? window : this);
