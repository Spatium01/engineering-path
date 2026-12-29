/* Ayarla ve Sür: fizik. Birimler SI (m, kg, s, N, A, V, rad). Çizimden bağımsızdır; tarayıcıda ve node'da çalışır.
   Kaynaklı: Kraken X60 6000 RPM, 7,09 N·m, 366 A (12 V); gerilim çöküşü 6,75 V, geri geliş 7,5 V; teker 4 in; robot en çok 52 kg (R103).
   Örnek değerler ORNEK altında toplanmıştır. */
var HESAP = (function () {
  "use strict";
  var G = 9.81, R = 0.0508, MOTOR = { kt: 7.09 / 366, r: 12 / 366, ke: 12 / (6000 * Math.PI / 30) }, COKUS = 6.75, DONUS = 7.5, UST = 52;
  var ORNEK = { voc: 12.7, ic: 0.024, ek: 13, top: 0.215, rotor: 1e-4, teker: 8e-4, agir: 0.24, atan: 0.0508, ah: 10, yay: 36000, sonum: 900 }; /* boş akü gerilimi, akü + kablo direnci, akü ve tampon kütlesi, FUEL kütlesi, eylemsizlikler, ağırlık merkezi, atıcı teker yarıçapı, yüksek akımda alınabilen akü yükü (Ah), teker + halı + şasi esnemesi */
  var L = 0.277, YARI = 0.43, MOD = [[L, -L], [L, L], [-L, L], [-L, -L]];
  function kis(v, a, b) { return v < a ? a : v > b ? b : v; }
  function aci(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }

  function kutle(c, n) { return c.kg + ORNEK.ek + (n || 0) * ORNEK.top; }
  function hazne(c) { return Math.round((c.kg - 38) * 2) + 10; }            /* örnek: her 1 kg hazne 2 FUEL */
  function yuvarlanma(c) { return 0.02 + (c.mu - 0.8) * 0.07; }             /* yumuşak lastik daha çok direnir */
  function tavan(c) { return 12 / MOTOR.ke / c.oran * R; }                  /* yüksüz en yüksek hız, 12 V */
  function kaymaAkimi(c, n) { return c.mu * kutle(c, n) * G * R / (4 * c.oran * MOTOR.kt); } /* bu akımın üstünde teker boşa döner */
  /* s: akünün doluluğu (0–1), verilmezse dolu akü. Boşaldıkça gerilim düşer, iç direnç artar (örnek eğri) */
  function bos(s) { return s == null ? ORNEK.voc : 11.9 + 0.8 * s - 2.2 * Math.exp(-s / 0.03); }
  function direnc(s) { return s == null ? ORNEK.ic : ORNEK.ic * (1 + 0.9 * Math.exp(-s / 0.06)); }
  function aku(guc, s) { var E = bos(s), d = E * E - 4 * direnc(s) * guc; return d <= 0 ? E / 2 : (E + Math.sqrt(d)) / 2; }
  function agirlik(c) { return 0.19 + c.aciklik / 100 + (c.kg - 46) * 0.004; } /* örnek: şasi ve hazne yükseldikçe ağırlık merkezi yükselir (m) */
  /* v hızında dört motorun verebildiği itme; V akü gerilimidir */
  function itme(c, v, s) {
    var w = v / R * c.oran, a = 0, b = ORNEK.voc, V, I = 0, i; /* akım gerilime, gerilim akıma bağlı: ikiye bölerek çöz */
    for (i = 0; i < 24; i++) { V = (a + b) / 2; I = kis((V - MOTOR.ke * w) / MOTOR.r, 0, c.amper); if (aku(4 * I * (I * MOTOR.r + MOTOR.ke * w), s) > V) a = V; else b = V; }
    return { F: 4 * I * MOTOR.kt * c.oran / R, V: V, I: I };
  }

  function robot(c, x, y, h) {
    return { c: c, x: x, y: y, z: 0, h: h, vx: 0, vy: 0, vz: 0, w: 0, V: ORNEK.voc, guc: 0, kesik: false, bekle: 0, n: 0, ax: 0, ay: 0, amper: 0, cekilen: 0, hiz: 0, kayma: 0, hava: false, egim: [0, 0], ek: 0,
      mod: MOD.map(function () { return { a: 0, w: 0, s: 0, I: 0 }; }) };
  }
  /* it: {vx, vy, w} istenen saha hızı; yer(x, y): zemin yüksekliği. dt en çok 0,5 ms. */
  function adim(b, it, dt, yer) {
    var c = b.c, m = kutle(c, b.n), J = m * 0.14, co = Math.cos(b.h), si = Math.sin(b.h), Fx = 0, Fy = 0, M = 0, guc = b.ek, top = 0, kay = 0, i;
    var ix = it.vx * co + it.vy * si, iy = -it.vx * si + it.vy * co, bx = b.vx * co + b.vy * si, by = -b.vx * si + b.vy * co, en = 0, h = [], hedef = [];
    for (i = 0; i < 4; i++) { var tx = ix - it.w * MOD[i][1], ty = iy + it.w * MOD[i][0]; hedef.push([tx, ty]); en = Math.max(en, Math.hypot(tx, ty)); h.push(yer ? yer(b.x + MOD[i][0] * co - MOD[i][1] * si, b.y + MOD[i][0] * si + MOD[i][1] * co) : 0); }
    var olcek = Math.min(1, tavan(c) / (en || 1)), ort = (h[0] + h[1] + h[2] + h[3]) / 4, ex = (h[0] + h[1] - h[2] - h[3]) / (4 * L), ey = (h[1] + h[2] - h[0] - h[3]) / (4 * L);
    if (b.V < COKUS) { b.kesik = true; b.bekle = 0.1; } else if (b.V > DONUS && (b.bekle -= dt) < 0) b.kesik = false; /* sürücüler 0,1 s sonra yeniden devreye girer (örnek) */
    /* dikey: rampadan hızlı çıkan robot havalanır */
    var Ns = b.sase ? sase(b, m, h, yer, dt) : null;
    if (!Ns) { b.hava = b.z > ort + 0.004;
    if (b.hava || b.vz > 0) { b.vz -= G * dt; b.z += b.vz * dt; } if (b.z <= ort) { b.vz = Math.max(0, (ort - b.z) / dt * 0.6); b.vz = Math.min(b.vz, Math.hypot(ex, ey) * Math.hypot(b.vx, b.vy)); b.z = ort; b.egim = [ex, ey]; } }
    var ay = (b.ax * co + b.ay * si), yy = (-b.ax * si + b.ay * co), kd = ORNEK.agir / (2 * L) / (2 * G); /* ivme yükü öbür tekerlere taşır */
    for (i = 0; i < 4; i++) {
      var o = b.mod[i], q = hedef[i], sp = Math.hypot(q[0], q[1]) * olcek, N = Ns ? Ns[i] : b.hava ? 0 : m * G / 4 * Math.max(0.1, 1 - (MOD[i][0] > 0 ? 1 : -1) * ay * kd * 2 - (MOD[i][1] > 0 ? 1 : -1) * yy * kd * 2);
      var vx = bx - b.w * MOD[i][1], vy = by + b.w * MOD[i][0], fark = 0;
      if (sp > 0.02) { fark = aci(Math.atan2(q[1], q[0]) - o.a); if (Math.abs(fark) > Math.PI / 2) { fark = aci(fark - Math.PI); sp = -sp; } o.a = aci(o.a + kis(fark, -22 * dt, 22 * dt)); sp *= Math.max(0, Math.cos(fark)); }
      var ca = Math.cos(o.a), sa = Math.sin(o.a), wm = o.w * c.oran, V = MOTOR.ke * sp / R * c.oran + 0.06 * (sp / R * c.oran - wm);
      var I = b.kesik || b.devrik ? 0 : kis((V - MOTOR.ke * wm) / MOTOR.r, -c.amper, c.amper); if (!b.kesik && !b.devrik) I = kis(I, (-b.V - MOTOR.ke * wm) / MOTOR.r, (b.V - MOTOR.ke * wm) / MOTOR.r);
      /* teker ile halı arasındaki kayma hızı → sürtünme; kaymaya başlayınca tutuş %25 düşer (örnek) */
      var sl = o.w * R - (vx * ca + vy * sa), st = vx * sa - vy * ca, s = Math.hypot(sl, st), mu = c.mu * (1 - 0.25 * kis((s - 0.3) / 0.9, 0, 1)), f = mu * N / Math.max(s, 0.15), fl = f * sl, ft = f * st;
      var J1 = ORNEK.teker + ORNEK.rotor * c.oran * c.oran; o.w += (I * MOTOR.kt * c.oran - fl * R) / J1 * dt; o.s = N ? s : 0; o.I = I;
      var fx = fl * ca - ft * sa, fy = fl * sa + ft * ca; Fx += fx; Fy += fy; M += MOD[i][0] * fy - MOD[i][1] * fx;
      guc += I * (I * MOTOR.r + MOTOR.ke * wm); top += Math.abs(I); kay = Math.max(kay, o.s);
    }
    var hz = Math.hypot(b.vx, b.vy), ro = b.hava ? 0 : yuvarlanma(c) * m * G / Math.max(hz, 0.15), gx = b.hava || Ns ? 0 : m * G;
    if (Ns) { Fx += b.itx * co + b.ity * si; Fy += -b.itx * si + b.ity * co; b.Fx = Fx; b.Fy = Fy; }
    b.ax = (Fx * co - Fy * si - ro * b.vx - gx * (ex * co - ey * si)) / m; b.ay = (Fx * si + Fy * co - ro * b.vy - gx * (ex * si + ey * co)) / m;
    b.vx += b.ax * dt; b.vy += b.ay * dt; b.w += M / J * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.h += b.w * dt;
    b.cekilen = guc / b.V; if (b.sarj != null) b.sarj = Math.max(0, b.sarj - Math.max(0, b.cekilen) * dt / 3600 / ORNEK.ah); b.V += (aku(Math.max(guc, -400), b.sarj) - b.V) * Math.min(1, dt / 0.01); b.amper = top / 4; b.kayma = kay; b.hiz = hz;
  }

  /* BUMP parkuru: gövde yaylı dört tekerin ve taban plakasının üstünde durur; öne arkaya (p) ve yana (r) yatabilir, devrilebilir.
     Dört tekerin yükünü döndürür. */
  function sase(b, m, h, yer, dt) {
    var c = b.c, H = agirlik(c), J = m * 0.1, co = Math.cos(b.h), si = Math.sin(b.h), sp = Math.sin(b.p), cp = Math.cos(b.p), sr = Math.sin(b.r), cr = Math.cos(b.r), N = [], F = 0, Mp = 0, Mr = 0, i, e = 0.004;
    if (b.zc == null) b.zc = h[0] + H; b.itx = b.ity = 0; b.karin = false;
    function temas(x, y, alt, k, s, zem, surt) { /* gövde üstündeki noktanın zemine bastığı kuvvet */
      var X = b.x + x * co - y * si, Y = b.y + x * si + y * co, z = b.zc + x * sp + y * sr - (H - alt) * cp * cr, zm = zem == null ? yer(X, Y) : zem, pen = zm - z; if (pen <= 0) return 0;
      var ex = (yer(X + e, Y) - yer(X - e, Y)) / (2 * e), ey = (yer(X, Y + e) - yer(X, Y - e)) / (2 * e); ex = kis(ex, -0.5, 0.5); ey = kis(ey, -0.5, 0.5);
      var n = Math.max(0, k * pen + s * (ex * b.vx + ey * b.vy - b.vz - x * cp * b.vp - y * cr * b.vr)), hz = Math.max(0.1, Math.hypot(b.vx, b.vy)), fx = -n * ex - surt * n * b.vx / hz, fy = -n * ey - surt * n * b.vy / hz;
      F += n; Mp += n * (x * cp + (H - alt) * sp); Mr += n * (y * cr + (H - alt) * sr); b.itx += fx; b.ity += fy; return n;
    }
    for (i = 0; i < 4; i++) N.push(temas(MOD[i][0], MOD[i][1], 0, ORNEK.yay, ORNEK.sonum, h[i], 0));
    b.hava = !F; [[0, 0], [0.12, 0], [-0.12, 0], [0.42, 0], [-0.42, 0], [0, 0.42], [0, -0.42]].forEach(function (q) { if (temas(q[0], q[1], c.aciklik / 100, ORNEK.yay, ORNEK.sonum, null, 1.3) > 40) b.karin = true; }); /* taban plakasının ortası ve şasinin dört kenarı; cıvata başları ve profil kenarı BUMP'a tutunur (örnek 1,3) */
    var fx = b.Fx || 0, fy = b.Fy || 0; Mp += fx * H * cp; Mr += fy * H * cr; /* yerdeki kuvvet gövdeyi ağırlık merkezi çevresinde döndürür */
    b.vz += (F / m - G) * dt; b.zc += b.vz * dt; b.vp += Mp / J * dt; b.vr += Mr / J * dt; b.p += b.vp * dt; b.r += b.vr * dt;
    if (Math.abs(b.p) > 1 || Math.abs(b.r) > 1) b.devrik = true;
    if (b.devrik) { var q = Math.abs(b.p) > Math.abs(b.r) ? "p" : "r", v = "v" + q; if (Math.abs(b[q]) > 1.5) { b[q] = b[q] < 0 ? -1.5 : 1.5; b[v] = 0; } else b[v] += (b[q] < 0 ? -12 : 12) * dt; b.zc = Math.max(b.zc, YARI * Math.sin(Math.abs(b[q])) + H * Math.cos(b[q])); b.vz = Math.max(0, b.vz); b.vx *= 1 - 5 * dt; b.vy *= 1 - 5 * dt; }
    b.z = b.zc - H * Math.cos(b.p) * Math.cos(b.r); b.egim = [Math.tan(b.p), Math.tan(b.r)]; return N;
  }

  /* ===== Atış ===== */
  var AGIZ = { x: -0.235, z: 0.5475 }, HUB = { ust: 1.829, ic: 0.53, ag: 3.1, yan: 0.597 };
  function cikis(devir) { return 0.5 * devir * Math.PI / 30 * ORNEK.atan; } /* tek yandan iten teker: top, teker yüzeyinin yarı hızında çıkar */
  var SUR = 0.5 * 1.2 * 0.47 * Math.PI * 0.075 * 0.075 / ORNEK.top;        /* hava direnci, 15 cm küre */
  function ucus(t, dt) { var v = Math.hypot(t.vx, t.vy, t.vz) * SUR; t.vx -= t.vx * v * dt; t.vy -= t.vy * v * dt; t.vz -= (G + t.vz * v) * dt; t.x += t.vx * dt; t.y += t.vy * dt; t.z += t.vz * dt; }
  /* Duran robot nişan aldığında topun HUB ağzı yüksekliğine indiği yer: robotun merkezinden uzaklık (yoksa null) */
  function inis(c) {
    var v = cikis(c.devir), a = c.aci * Math.PI / 180, t = { x: AGIZ.x, y: 0, z: AGIZ.z, vx: v * Math.cos(a), vy: 0, vz: v * Math.sin(a) }, i, z;
    for (i = 0; i < 900; i++) { z = t.z; ucus(t, 0.004); if (z >= HUB.ust && t.z < HUB.ust) return t.x; if (t.z < 0) return null; } return null;
  }
  function menzil(c) { var d = inis(c), g = HUB.ic - 0.09; return d == null || d + g < 1.05 ? null : [Math.max(1.05, d - g), d + g]; } /* [en yakın, en uzak] */

  return { G: G, R: R, MOTOR: MOTOR, COKUS: COKUS, DONUS: DONUS, UST: UST, ORNEK: ORNEK, L: L, YARI: YARI, MOD: MOD, AGIZ: AGIZ, HUB: HUB, kis: kis, aci: aci, bos: bos, direnc: direnc, agirlik: agirlik, kutle: kutle, hazne: hazne, tavan: tavan, kaymaAkimi: kaymaAkimi, aku: aku, itme: itme, robot: robot, adim: adim, cikis: cikis, ucus: ucus, inis: inis, menzil: menzil, yuvarlanma: yuvarlanma };
})();
if (typeof module !== "undefined") module.exports = HESAP;
