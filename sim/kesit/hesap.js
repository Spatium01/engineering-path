/* Yolculuğun hesabı; çizim yok, node ile denenir.
   Kaynaklı: Kraken X60 (6000 RPM, 7,09 N·m, 366 A, 12 V), SDS MK4i diş sayıları, 4 inç tekerlek, 20 DP dişli, bakırın özdirenci ve taşıyıcı yoğunluğu.
   ÖRNEK işaretli değerler ölçülmedi; davranışı göstermek için seçildi. */
(function (k) {
  "use strict";
  var PI = Math.PI, G = 9.81, KR = { rpm: 6000, tork: 7.09, amp: 366, volt: 12 }, KT = KR.tork / KR.amp, RM = KR.volt / KR.amp, R = 0.0508;
  var MU = 1.1, MUK = 0.85;                       /* ÖRNEK: halıda durgun ve kayan sürtünme */
  var AKU = { bos: 12.7, ic: 0.018 };             /* ÖRNEK: dolu akü, iç direnç ve kablo birlikte */
  /* pinyon, ara dişli, üst çift (tahrik milindeki diş, merkezdeki diş), konik çift */
  var MODUL = { L1: [14, 50, 19, 25, 15, 45], L2: [14, 50, 17, 27, 15, 45], L3: [14, 50, 16, 28, 15, 45] };
  function sin(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function oran(ad) { var d = MODUL[ad]; return d[1] / d[0] * d[2] / d[3] * d[5] / d[4]; }
  function devir(V) { return KR.rpm * V / KR.volt; }
  function tork(A) { return KT * A; }
  function akuV(A) { return AKU.bos - A * AKU.ic; }
  /* Mile yük (N·m) binince durağan hâl; akım sınırına dayanırsa motor durur. */
  function motorYuk(V, yuk, sinir) { var A = yuk / KT, tavan = Math.min(sinir, V / RM), r = devir(V) * (1 - A * RM / V); return A >= tavan || r <= 0 ? { rpm: 0, amp: tavan, tork: tavan * KT, durdu: true } : { rpm: r, amp: A, tork: yuk, durdu: false }; }
  /* Bakırda sürüklenme hızı, m/s. d: tel çapı (m) */
  function surukleme(A, d) { return A / (8.49e28 * 1.602e-19 * PI * d * d / 4); }
  /* 20 DP pinyonda dişe binen teğet kuvvet, N */
  function disKuvvet(A, n) { return tork(A) / (n * 0.00127 / 2); }
  /* Dolu çelik milin burulması, derece. T N·m, L ve d metre, G = 79 GPa */
  function burulma(T, L, d) { return T * L / (79e9 * PI * Math.pow(d, 4) / 32) * 180 / PI; }
  function tutunma(kg) { return MU * kg * G; }                       /* dört tekerlek, N */
  function itme(A, o) { return 4 * tork(A) * o / R; }                /* dört motor, N */
  function kaymaAkimi(kg, o) { return tutunma(kg) / 4 * R / o / KT; }

  /* Tek tekerleğin tutunması: kayınca sürtünme düşer, yeniden tutunmak için itmeyi MUK altına indirmek gerekir. */
  function tutunmaAdim(s, itm, N) { if (!s.kay && itm > MU * N) s.kay = true; else if (s.kay && itm < MUK * N) s.kay = false; s.F = s.kay ? MUK * N : itm; return s; }

  /* ---- sargının ısınması: iki kütle, sargı ve gövde ---- ÖRNEK ısı sığaları ve dirençleri */
  var ISI = { cs: 58, cg: 230, rsg: 1.2, rgo: 2.4, oda: 25, sinir: 120 };
  function isiYeni() { return { s: ISI.oda, g: ISI.oda }; }
  function isiAdim(q, A, dt) { var P = A * A * RM * (1 + 0.00393 * (q.s - 25)), a = (q.s - q.g) / ISI.rsg, n = Math.max(1, Math.ceil(dt / 2)), i, h = dt / n; for (i = 0; i < n; i++) { a = (q.s - q.g) / ISI.rsg; q.s += (P - a) / ISI.cs * h; q.g += (a - (q.g - ISI.oda) / ISI.rgo) / ISI.cg * h; } q.P = P; return q; }
  /* Rampada durmak için motor başına akım */
  function rampaAkim(kg, derece, o) { return kg * G * Math.sin(derece * PI / 180) / 4 * R / o / KT; }

  /* ---- alan ve rotor: senkron tork açısı ---- el alanı, th rotor (elektriksel, radyan) */
  function alanAdim(q, fi, dt) { var n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n, i; for (i = 0; i < n; i++) { var a = 260 * Math.sin(fi - q.th) - 9 * q.w; q.w += a * h; q.th += q.w * h; } q.fark = fi - q.th; return q; }

  /* ---- enkoder ---- */
  function sayim(derece) { var d = ((derece % 360) + 360) % 360; return Math.round(d / 360 * 4096) % 4096; }
  function sapma(derece, yol) { return Math.sin(derece * PI / 180) * yol; }

  /* ---- CAN ---- iki damar arasında kalan parazit, V. Büküm sayısıyla ardışık halkalar birbirini götürür. ÖRNEK genlik */
  function parazit(tur) { return 1.6 / (1 + Math.pow(tur / 1.1, 2)); }

  /* ---- yön denetimi: oransal kazanç, 20 ms döngü ---- */
  var YON = { oran: 150 / 7, J: 0.03, sur: 1.6, sinir: 40, T: 0.02 }; /* ÖRNEK eylemsizlik, sürtünme, akım sınırı */
  function yonYeni(a) { return { a: a || 0, w: 0, V: 0, sayac: 0, t: 0 }; }
  function yonAdim(q, hedef, kP, dt, ek) {
    var n = Math.max(1, Math.round(dt / 0.001)), h = dt / n, i; for (i = 0; i < n; i++) {
      q.sayac -= h; if (q.sayac <= 0) { q.sayac += YON.T; q.V = sin(kP * q.olc, -12, 12) || 0; q.olc = hedef - q.a; } /* ölçüm bir döngü geç işlenir */
      var wm = q.w * PI / 180 * YON.oran, A = sin((q.V - wm / (KR.rpm / KR.volt * 2 * PI / 60)) / RM, -YON.sinir, YON.sinir), M = A * KT * YON.oran + (ek || 0), s = YON.sur, al;
      if (Math.abs(q.w) < 1 && Math.abs(M) < s) { q.w = 0; al = 0; } else al = (M - s * (Math.sign(q.w) || Math.sign(M))) / YON.J; q.w += al * 180 / PI * h; q.a += q.w * h; q.t += h; } return q;
  }
  function yonDene(kP, hedef) { var q = yonYeni(0), as = 0, son = 0, iz = []; while (q.t < 1.5) { yonAdim(q, hedef, kP, 0.002); as = Math.max(as, q.a - hedef); if (Math.abs(q.a - hedef) > 2) son = q.t; iz.push(q.a); } return { asma: as, sure: son, iz: iz, dt: 0.002 }; }

  /* ---- atıcı ---- */
  var ATIC = { J: 0.0016, r: 0.0508, mTop: 0.215, dTop: 0.15, cikis: [0.0, 0.55], agiz: 1.829, acik: 0.53, hiz: 6000 }; /* ÖRNEK: volan eylemsizliği, top kütlesi. Hedef ağzı 72 inç. */
  function volanE(rpm) { var w = rpm * 2 * PI / 60; return 0.5 * ATIC.J * w * w; }
  function cikisHizi(rpm) { return rpm * 2 * PI / 60 * ATIC.r / 2; }        /* top, volanla sabit kapak arasında yuvarlanır: yüzey hızının yarısı */
  function atisSonrasi(rpm) { var v = cikisHizi(rpm), E = 0.5 * ATIC.mTop * v * v * 1.4, k = volanE(rpm) - E; return Math.sqrt(2 * Math.max(0, k) / ATIC.J) * 60 / 2 / PI; }
  function yorunge(rpm, derece, uzak) {
    var v = cikisHizi(rpm), a = derece * PI / 180, x = 0, y = ATIC.cikis[1], vx = v * Math.cos(a), vy = v * Math.sin(a), h = 0.004, iz = [[x, y]], t = 0, A = PI * ATIC.dTop * ATIC.dTop / 4, kd = 0.5 * 1.2 * 0.47 * A / ATIC.mTop, son = { girdi: false, tepe: y, x: 0 };
    while (y > 0.075 && t < 5) { var s = Math.hypot(vx, vy), oy = y; vx -= kd * s * vx * h; vy -= (G + kd * s * vy) * h; x += vx * h; y += vy * h; t += h; son.tepe = Math.max(son.tepe, y); iz.push([x, y]);
      if (oy >= ATIC.agiz && y < ATIC.agiz) { son.x = x; son.girdi = Math.abs(x - uzak) < ATIC.acik - ATIC.dTop / 2; if (son.girdi) break; }
      if (y < ATIC.agiz && y > ATIC.agiz - 0.55 && Math.abs(x - uzak) < ATIC.acik * 0.8 && vx > 0 && x < uzak) { son.carpti = true; break; } }
    son.iz = iz; son.dt = h; son.sure = t; son.xs = x; return son;
  }

  /* ---- duruştan mesafe metre: akü çöküşü ve patinaj hesapta ---- */
  function kosu(d, mesafe) {
    var o = oran(d.modul), v = 0, x = 0, t = 0, dt = 0.005, iz = [[0, 0]], kayma = 0, tut = tutunma(d.kg), Vb = AKU.bos, enAz = Vb;
    while (x < mesafe && t < 30) {
      var rpm = v / (2 * PI * R) * 60 * o, A = sin((Math.min(12, Vb) - rpm / KR.rpm * 12) / RM, 0, d.amp), F = itme(A, o), gor = F;
      var gorev = sin((A * RM + rpm / KR.rpm * 12) / Vb, 0, 1); Vb += (akuV(4 * A * gorev) - Vb) * 0.3; enAz = Math.min(enAz, Vb);
      if (F > tut) { gor = MUK * d.kg * G; kayma += dt; } v += gor / d.kg * dt; x += v * dt; t += dt; iz.push([x, v]);
    }
    return { sure: t, son: v, iz: iz, kayma: kayma, dt: dt, enAz: enAz };
  }
  k.HESAP = { KR: KR, KT: KT, RM: RM, R: R, G: G, MU: MU, MUK: MUK, AKU: AKU, MODUL: MODUL, ISI: ISI, YON: YON, ATIC: ATIC, oran: oran, devir: devir, tork: tork, akuV: akuV, motorYuk: motorYuk, surukleme: surukleme, disKuvvet: disKuvvet, burulma: burulma, tutunma: tutunma, itme: itme, kaymaAkimi: kaymaAkimi, tutunmaAdim: tutunmaAdim, isiYeni: isiYeni, isiAdim: isiAdim, rampaAkim: rampaAkim, alanAdim: alanAdim, sayim: sayim, sapma: sapma, parazit: parazit, yonYeni: yonYeni, yonAdim: yonAdim, yonDene: yonDene, volanE: volanE, cikisHizi: cikisHizi, atisSonrasi: atisSonrasi, yorunge: yorunge, kosu: kosu };
  if (typeof module !== "undefined") module.exports = k.HESAP;
})(typeof window !== "undefined" ? window : {});
