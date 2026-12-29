/* Atış poligonu: fizik. Birimler SI (m, kg, s, N, A, rad). x ileri, y yukarı, z yana. Çizimden bağımsızdır; tarayıcıda ve node'da çalışır.
   Kaynaklı: FUEL çapı 15 cm, kütlesi 0,203-0,227 kg; HUB ağzı 1,06 m altıgen, 1,83 m yukarıda, gövdesi 1,19 m (2026 oyun kılavuzu); Kraken X60 6000 RPM, 7,09 N·m, 366 A (12 V).
   Örnek değerler ORNEK altındadır: hiçbiri ölçülmüş değildir. */
var HESAP = (function () {
  "use strict";
  var G = 9.81, PI = Math.PI, DER = PI / 180, RPM = 30 / PI, H = 0.00025; /* H: her yerde aynı sabit adım, aynı atış hep aynı sonucu verir */
  var MOTOR = { kt: 7.09 / 366, r: 12 / 366, ke: 12 / (6000 * PI / 30) };
  var TOP = { d: 0.15, m: 0.215 }, HUB = { y: 1.829, ic: 0.53, govde: 0.597, omuz: 1.2 };
  var ORNEK = { rt: 0.0508, mil: 0.62, k: 4000, mu: 0.9, kayis: 0.02, ezme: 1.1, J: 0.0012, disk: 0.0012, giris: 1.4, cd: 0.47, ro: 1.2, fi0: 215, kp: 1.6, sac: { m: 0.02, mu: 0.09, d: 0.0011, aci: 0.45, yan: 0.6 } };
  /* rt: atıcı tekerlek yarıçapı; mil: tekerlek ekseninin yerden yüksekliği; k: köpüğün sertliği (N/m); mu: tutuş; ezme: sıkışan köpüğün yuttuğu pay; J: tekerlek ve milin ataleti; disk: eklenen her volan diski */
  var ALAN = PI * TOP.d * TOP.d / 4, KY = [Math.cos(150 * DER), Math.sin(150 * DER)]; /* tekerlek bu doğrultuda kapağa yaklaşır */
  function kis(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* Tekrarlanabilir rastgelelik: aynı tohum aynı saçılmayı verir */
  function zar(t) { t = (t * 2654435761) >>> 0; function r() { t = (t + 0x6D2B79F5) >>> 0; var x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; } r(); return function () { return (r() + r() + r() + r() - 2) * 1.73; }; } /* yaklaşık normal, sapması 1 */
  function topYap(tohum, sac) { var z = zar(tohum), s = ORNEK.sac; sac = sac || 0; return { m: TOP.m * (1 + s.m * z() * sac), mu: Math.max(0.5, 1 + s.mu * z() * sac), d: TOP.d + s.d * z() * sac, daci: s.aci * z() * sac, dyan: s.yan * z() * sac }; }

  /* ===== Atıcı =====
     ay: {aci: çıkış açısı (derece), rpm: volan hedefi, sik: sıkıştırma (m), ust: üst tekerlek hedefi (null: sabit kapak), disk: eklenen disk, akim: akım sınırı, tutus: tutuş payı, asin: aşınmış tekerleğin yüzey hızı payı} */
  function atalet(ay) { return ORNEK.J + ORNEK.disk * (ay.disk || 0); }
  function atici(ay, hazir) { return { ay: ay, w: hazir ? ay.rpm / RPM : 0, wu: hazir && ay.ust != null ? ay.ust / RPM : 0, I: 0, en: 0 }; }
  function surt(w) { return 0.012 + 0.00004 * w; } /* örnek: rulman ve hava */
  function motorTork(ay, w, hedef) { var I = kis(ORNEK.kp * (hedef - w) + surt(w) / MOTOR.kt, -(ay.akim || 40), ay.akim || 40); return Math.min(I, Math.max(0, (12 - MOTOR.ke * w) / MOTOR.r)); }
  function volanAdim(a, dt, yuk, yukU) { var ay = a.ay, J = atalet(ay); a.I = motorTork(ay, a.w, ay.rpm / RPM); a.w = Math.max(0, a.w + (a.I * MOTOR.kt - (a.w > 0.5 ? surt(a.w) : 0) - (yuk || 0)) / J * dt); if (ay.ust != null) { var I = motorTork(ay, a.wu, ay.ust / RPM); a.wu = Math.max(0, a.wu + (I * MOTOR.kt - (a.wu > 0.5 ? surt(a.wu) : 0) - (yukU || 0)) / J * dt); } }

  /* ===== Temas: top, dönen tekerlek ile kapağın arasında ===== */
  function yaricap(ay, t) { return ORNEK.rt + (t.d - Math.max(0, t.d - TOP.d + ay.sik)) / 2; }
  function temas(a, top) { return { top: top, v: ORNEK.giris, w: 0, s: 0, L: (ORNEK.fi0 - 90 - a.ay.aci) * DER * (ORNEK.rt + TOP.d / 2 - a.ay.sik / 2), w0: a.w, kayma: 0, sure: 0, kayan: 0, bitti: false, N: 0 }; }
  /* a volanı da birlikte ilerletir */
  function temasAdim(a, t, dt) {
    var ay = a.ay, c = Math.max(0, ay.sik + t.top.d - TOP.d), rb = (t.top.d - c) / 2, m = t.top.m, J = 0.4 * m * rb * rb, giris = kis(t.s / 0.02, 0, 1), N = ORNEK.k * c * giris, mu = ORNEK.mu * t.top.mu * (ay.tutus || 1);
    var kw = a.w * ORNEK.rt * (ay.asin || 1) - (t.v + t.w * rb), ust = ay.ust != null ? a.wu * ORNEK.rt : 0, kh = ust - (t.v - t.w * rb), Fw = mu * N * Math.tanh(kw / 0.6), Fh = mu * N * Math.tanh(kh / 0.6), Fe = (0.02 + ORNEK.ezme * c / TOP.d) * N;
    t.v = Math.max(0.05, t.v + (Fw + Fh - G * m) / m * dt); t.w += rb * (Fw - Fh) / J * dt; t.s += t.v * dt; t.sure += dt; t.N = N; t.kayma = kw; if (kw > 1.2) t.kayan += dt;
    volanAdim(a, dt, (Fw + (ay.ust != null ? Fe / 2 : Fe)) * ORNEK.rt, (Fh + Fe / 2) * ORNEK.rt); /* ezilen köpüğün yuttuğu işi volan öder */
    if (t.s >= t.L || t.sure > 0.6) t.bitti = true;
  }
  /* atıcı eksenine göre top merkezi; f: 0 temas başı, 1 çıkış */
  function yer(ay, f, d) { var q = (ORNEK.fi0 + (90 + ay.aci - ORNEK.fi0) * f) * DER, r = ORNEK.rt + TOP.d - (d || TOP.d) / 2 - ay.sik / 2, e = ay.sik / 2; return [Math.cos(q) * r + KY[0] * e, Math.sin(q) * r + KY[1] * e]; }
  /* Çıkan top. yer0: atıcı ekseninin yeri {x, z}, yon: taret açısı (derece, + sağa), arac: aracın hızı {x, z} */
  function cikan(a, t, yer0, yon, arac) {
    var p = yer(a.ay, 1), q = (yon + t.top.dyan) * DER, th = (a.ay.aci + t.top.daci) * DER, c = Math.cos(q), s = Math.sin(q), h = t.v * Math.cos(th);
    return { x: yer0.x + p[0] * c, y: ORNEK.mil + p[1], z: yer0.z + p[0] * s, vx: h * c + (arac ? arac.x : 0), vy: t.v * Math.sin(th), vz: h * s + (arac ? arac.z : 0), w: t.w, ex: [-s, 0, c], m: t.top.m, r: TOP.d / 2, t: 0, tepe: 0, v0: t.v, dus: (t.w0 - a.w) / (t.w0 || 1), kayan: t.kayan / t.sure, hal: "uc" };
  }

  /* ===== Uçuş: çekim, hava direnci, dönme etkisi ===== */
  function kaldirma(S) { S = Math.abs(S); return S < 0.001 ? 0 : 1 / (2 + 1 / S); } /* örnek: küreler için yaygın yaklaşık bağıntı */
  function ucus(b, dt) {
    var v = Math.hypot(b.vx, b.vy, b.vz) || 1e-6, k = 0.5 * ORNEK.ro * ALAN / b.m, d = k * ORNEK.cd * v, l = k * kaldirma(b.w * b.r / v) * v * (b.w < 0 ? -1 : 1), e = b.ex;
    var ax = -d * b.vx + l * (e[1] * b.vz - e[2] * b.vy), ay = -G - d * b.vy + l * (e[2] * b.vx - e[0] * b.vz), az = -d * b.vz + l * (e[0] * b.vy - e[1] * b.vx);
    b.vx += ax * dt; b.vy += ay * dt; b.vz += az * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.t += dt; if (b.y > b.tepe) b.tepe = b.y;
  }

  /* ===== HUB ağzı: altıgen; düz kenarlarından ikisi atıcıya bakar ===== */
  var NOR = [0, 1, 2, 3, 4, 5].map(function (i) { return [Math.cos(i * PI / 3), Math.sin(i * PI / 3)]; });
  function kenar(x, z) { var m = -9, n = null; NOR.forEach(function (q) { var d = x * q[0] + z * q[1]; if (d > m) { m = d; n = q; } }); return { d: m, n: n }; } /* merkezden en uzak kenar yönü */
  function sek(b, nx, ny, nz, e) { var v = b.vx * nx + b.vy * ny + b.vz * nz; if (v >= 0) return false; b.vx -= (1 + e) * v * nx; b.vy -= (1 + e) * v * ny; b.vz -= (1 + e) * v * nz; b.vx *= 0.92; b.vz *= 0.92; b.w *= 0.5; return true; }
  /* h: {x, z}. Olay döndürür: "kenar", "duvar", "girdi" ya da "" */
  function hubCarp(b, h) {
    var x = b.x - h.x, z = b.z - h.z, k = kenar(x, z), r = b.r, dy = b.y - HUB.y, q, l, o = "";
    if (b.hal === "ic") return "";
    if (b.onceki > 0 && dy <= 0 && b.vy < 0 && !b.gecis) b.gecis = { x: x, z: z, aci: Math.atan2(-b.vy, Math.hypot(b.vx, b.vz)) / DER, v: Math.hypot(b.vx, b.vy, b.vz) };
    b.onceki = dy;
    if (Math.abs(dy) < r && Math.abs(k.d - HUB.ic) < r) { q = k.d - HUB.ic; l = Math.hypot(q, dy) || 1e-6; if (l < r) { if (sek(b, k.n[0] * q / l, dy / l, k.n[1] * q / l, 0.42)) o = "kenar"; q = q / l * (r - l); b.x += k.n[0] * q; b.z += k.n[1] * q; b.y += dy / l * (r - l); return o; } }
    var ust = b.gecis && dy > -0.14 && k.d < HUB.ic; /* ağzın içinden geçti; daralan duvarın altında kalmış olamaz */
    if (ust && dy < -0.02) { b.hal = "ic"; return "girdi"; }
    if (dy < 0 && !ust) { var ap = b.y < HUB.omuz ? HUB.govde : HUB.ic - (HUB.y - b.y) * 0.3, n = b.y < HUB.omuz ? (Math.abs(x) > Math.abs(z) ? [Math.sign(x), 0] : [0, Math.sign(z)]) : k.n; l = x * n[0] + z * n[1]; if (l < ap + r) { if (sek(b, n[0], 0, n[1], 0.35)) o = "duvar"; b.x += n[0] * (ap + r - l); b.z += n[1] * (ap + r - l); } }
    return o;
  }
  /* engel: {tur: "duvar", x, y} y yüksekliğinde pano ya da {tur: "kiris", x, y} altı y yüksekliğinde, üstü tavana dek ağla kapalı kiriş */
  function engelCarp(b, e) { if (!e) return ""; var dx = b.x - e.x, r = b.r, t = 0.05, py = e.tur === "duvar" ? Math.min(b.y, e.y) : Math.max(b.y, e.y), px = kis(dx, -t, t), qx = dx - px, qy = b.y - py, l = Math.hypot(qx, qy); if (l >= r) return ""; if (l < 1e-6) { qx = dx < 0 ? -1 : 1; qy = 0; l = 1; } sek(b, qx / l, qy / l, 0, 0.35); b.x += qx / l * Math.max(0, r - l); b.y += qy / l * Math.max(0, r - l); return "engel"; }

  /* Tam atış, çizimsiz: test, ipucu ve çözüm bunu kullanır */
  function at(ay, h, o) {
    o = o || {}; var a = atici(ay, true); if (o.w) a.w = o.w; var t = temas(a, o.top || topYap(1, 0)); while (!t.bitti) temasAdim(a, t, H);
    var b = cikan(a, t, { x: 0, z: 0 }, o.yon || 0, o.arac), s = "", e; while (b.y > b.r && b.t < 4 && b.hal === "uc") { ucus(b, H * 4); e = engelCarp(b, o.engel) || hubCarp(b, h); if (e && !s) s = e; if (e === "girdi") s = s === "girdi" ? s : s + "+girdi"; if (o.yol) o.yol.push([b.x, b.y, b.z]); }
    return { girdi: b.hal === "ic", ilk: s, gecis: b.gecis || null, v: b.v0, w: b.w, dus: b.dus, kayan: b.kayan, tepe: b.tepe, S: t.w * TOP.d / 2 / t.v, sure: t.sure, a: a, b: b };
  }
  /* Topu ağzın ortasına indiren volan hızı; yoksa null. HUB'a çarpmadan, düzlemden geçişe bakar. */
  function coz(ay, d, o) { var lo = 600, hi = 5400, i, m, s, k = {}, uz = { x: 99, z: 0 }; for (i in ay) k[i] = ay[i]; for (i = 0; i < 18; i++) { m = (lo + hi) / 2; k.rpm = m; s = at(k, uz, o).gecis; if (!s || s.x + 99 < d) lo = m; else hi = m; } return m > 5350 ? null : m; }

  /* ===== Mesafe-hız tablosu: oyuncunun kendi noktaları [{d, rpm}] ===== */
  function tablo(T, d) { var t = T.slice().sort(function (a, b) { return a.d - b.d; }), i, n = t.length; if (!n) return null; if (n === 1) return { rpm: t[0].rpm, dis: Math.abs(d - t[0].d) > 0.06 }; for (i = 0; i < n - 2 && d > t[i + 1].d; i++); var a = t[i], b = t[i + 1]; return { rpm: a.rpm + (b.rpm - a.rpm) * (d - a.d) / (b.d - a.d), dis: d < t[0].d - 0.06 || d > t[n - 1].d + 0.06 }; }
  function tabloYaz(T, d, rpm) { var t = T.filter(function (p) { return Math.abs(p.d - d) > 0.15; }); t.push({ d: Math.round(d * 100) / 100, rpm: Math.round(rpm / 10) * 10 }); return t.sort(function (a, b) { return a.d - b.d; }); }

  return { G: G, DER: DER, RPM: RPM, H: H, MOTOR: MOTOR, TOP: TOP, HUB: HUB, ORNEK: ORNEK, KY: KY, NOR: NOR, kis: kis, zar: zar, topYap: topYap, atalet: atalet, atici: atici, volanAdim: volanAdim, temas: temas, temasAdim: temasAdim, yer: yer, cikan: cikan, kaldirma: kaldirma, ucus: ucus, kenar: kenar, hubCarp: hubCarp, engelCarp: engelCarp, at: at, coz: coz, tablo: tablo, tabloYaz: tabloYaz };
})();
if (typeof module !== "undefined") module.exports = HESAP;
