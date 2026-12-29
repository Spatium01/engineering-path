/* Çizgiyle Yönet: fizik. Tarayıcıda window.HESAP, node'da module.exports.
   Çizgi 20 ms'de bir örneklenir: FRC kontrol döngüsünün süresi. Denetleyici de 20 ms'de bir karar verir, fizik 1 ms'lik sabit adımla (yarı örtük Euler) ilerler.
   Motor tork denetimindedir: istenen tork, akım sınırını ve 12 V'un o hızda verebildiğini aşamaz.
   KAYNAKLI: Kraken X60 6000 RPM, 7,09 N·m, 366 A (WCP); MK4i L2 6,75:1; 4 in tekerlek; HUB ağzı 72 in yükseklikte.
   ÖRNEK DEĞER: kütleler, akım sınırları, dişli oranları, verim, sürtünme, rotor ataleti, volan ataleti, lastik tutuşu, gürültü, gecikme, ikili kulenin bütün ölçüleri. */
(function (dis) {
  "use strict";
  var G = 9.81, DT = 0.02, ALT = 20, H = DT / ALT, SURE = 5, N = Math.round(SURE / DT) + 1;
  var MOTOR = { V: 12, I: 366, T: 7.09, W: 6000 * Math.PI / 30, J: 5e-5 }; MOTOR.R = MOTOR.V / MOTOR.I; MOTOR.Kt = MOTOR.T / MOTOR.I; MOTOR.Ke = MOTOR.V / MOTOR.W;
  function kis(x, a, b) { return x < a ? a : x > b ? b : x; }

  /* Motorun w hızında verebildiği akım aralığı. */
  function akimAraligi(w, sinir) { return [Math.max(-sinir, Math.min(0, (-MOTOR.V - MOTOR.Ke * w) / MOTOR.R)), Math.min(sinir, Math.max(0, (MOTOR.V - MOTOR.Ke * w) / MOTOR.R))]; }

  var ASANSOR = { boy: 1.4, araba: 5, oran: 10, r: 0.0222, verim: 0.9, sinir: 60, kuru: 6, viskoz: 8 };
  ASANSOR.hiz = MOTOR.W / ASANSOR.oran * ASANSOR.r;
  var KOL = { L: 0.8, boru: 2, uc: 1.2, oran: 200, verim: 0.8, sinir: 40, kuru: 0.3, viskoz: 0.3 };
  KOL.hiz = MOTOR.W / KOL.oran * KOL.L; KOL.denge = (KOL.boru / 2 + KOL.uc); /* uçta kaç kg'lık karşı ağırlık dengeler */
  var VOLAN = { J: 0.002, r: 0.0508, sinir: 60, kuru: 0.04, viskoz: 2e-4, aci: 65 * Math.PI / 180, cikis: 0.5, ust: 72 * 0.0254, yari: 41.7 * 0.0254 / 2, topR: 0.075, topM: 0.21 };
  var ROBOT = { m: 62, oran: 6.75, r: 0.0508, verim: 0.9, sinir: 80, mu: 1.1, kayma: 0.85, yaricap: 0.45, en: 10, boy: 5.6 };
  ROBOT.hiz = MOTOR.W / ROBOT.oran * ROBOT.r;

  /* Tek eksenli mekanizma. o: { atalet(t), yuk(q,t), oran, kol, verim, sinir, kuru, viskoz, alt, ust, on(q,ref,t), olcum: sönüm yalnız ölçülen hıza direnir, kilit: bu ana dek yerinden oynayamaz }; ref: hedef dizisi (q biriminde). */
  function izle(o, ref, a) {
    var n = ref.length, q = ref[0], v = 0, top = 0, cik = { q: [], akim: [], doyma: [], v: [] }, i, k, kat = o.oran * MOTOR.Kt * o.verim / o.kol;
    for (i = 0; i < n; i++) {
      var t = i * DT, e = ref[i] - q, vr = i && i < n - 1 ? (ref[i + 1] - ref[i - 1]) / (2 * DT) : 0;
      top = kis(top + (a.kova || 0) * e * DT, -o.sinir * kat, o.sinir * kat); if (a.tasma != null) top = kis(top, -a.tasma, a.tasma);
      var ist = (a.yay || 0) * e + (o.olcum ? (a.hiz || 0) * vr - a.sonum * v : (a.sonum || 0) * (vr - v)) + top + (o.on ? o.on(q, ref[i], t) : 0), ak = 0, dol = 0;
      cik.q.push(q); cik.v.push(v);
      for (k = 0; k < ALT; k++) {
        var s = akimAraligi(v / o.kol * o.oran, o.sinir), I = ist / kat, Ik = kis(I, s[0], s[1]); if (Ik !== I) dol++; if (t < o.kilit) { ak += Math.abs(Ik); continue; }
        var J = o.atalet(t), net = Ik * kat - o.yuk(q, t) - o.viskoz * v;
        if (Math.abs(v) < 1e-4 * o.kol * 50 && Math.abs(net) <= o.kuru) { v = 0; net = 0; } else net -= o.kuru * Math.sign(v || net);
        var v0 = v; v += net / J * H; if (v0 && v0 * v < 0 && Math.abs(net) < 2 * o.kuru) v = 0;
        q += v * H; if (q < o.alt) { q = o.alt; v = Math.max(0, v); } if (q > o.ust) { q = o.ust; v = Math.min(0, v); }
        if (o.adim) o.adim(q, v, t + (k + 1) * H); ak += Math.abs(Ik);
      }
      cik.akim.push(ak / ALT / o.sinir); cik.doyma.push(dol > ALT / 2);
    }
    return cik;
  }

  function hy(h, t) { return h.y1 == null ? h.y : h.y + (h.y1 - h.y) * kis((t - h.t0) / (h.t1 - h.t0), 0, 1); } /* y1 varsa hedef yürür */
  function bantlar(g, y) { /* her hedef aralığında kalındı mı */
    return g.hedef.map(function (h) { var tam = true, ilk = -1, i; for (i = Math.round(h.t0 / DT); i <= Math.round(h.t1 / DT); i++) if (Math.abs(y[i] - hy(h, i * DT)) > h.tol) { tam = false; if (ilk < 0) ilk = i; } return { tamam: tam, ilk: ilk }; });
  }
  /* Neden tutmadı: çizginin kendisi, motorun sınırı, salınım, asılı kalma ya da gecikme. */
  function neden(g, c, r, y) {
    var b = bantlar(g, y), k = b.findIndex(function (x) { return !x.tamam; }); if (k < 0) return null;
    var h = g.hedef[k], i0 = Math.round(h.t0 / DT), i1 = Math.round(h.t1 / DT), i, ci = 0, gec = 0, enk = 0, sec = b[k].ilk, don = 0, son = 0, ort = 0, hiz = 0;
    for (i = i0; i <= i1; i++) { if (Math.abs(c[i] - hy(h, i * DT)) > h.tol) ci++; var e = y[i] - hy(h, i * DT); ort += e / (i1 - i0 + 1); if (Math.abs(e) > Math.abs(enk)) { enk = e; sec = i; } if (Math.abs(e) > h.tol * 0.5) { var s = Math.sign(e); if (son && s !== son) don++; son = s; } }
    for (i = Math.max(0, b[k].ilk - 30); i <= b[k].ilk; i++) { if (r.doyma[i]) gec++; }
    if (ci > (i1 - i0) * 0.12) return { ad: "cizgi", i: sec, deger: 0 };
    if (don >= 2) return { ad: "salinim", i: sec, deger: enk };
    if (gec > 4) return { ad: "dik", i: b[k].ilk, deger: y[b[k].ilk] - c[b[k].ilk] };
    for (i = i1 - 15; i < i1; i++) hiz = Math.max(hiz, Math.abs(y[i + 1] - y[i]) / DT);
    if (h.y1 == null && Math.abs(y[i1] - h.y) > h.tol * 0.8) return { ad: ort < 0 ? "sarkma" : "yukari", i: i1, deger: y[i1] - h.y };
    return { ad: ort < 0 ? "gecikme" : "asma", i: sec, deger: enk };
  }

  function asansor(g, c, a) {
    var o = ASANSOR, m = o.araba + (g.yuk || 0), don = MOTOR.J * o.oran * o.oran / (o.r * o.r), top = [], hb = c[0], vb = 0, dok = -1, say = 0, enY = 0, ek = g.ek, yol = 0;
    if (g.alan) c = c.map(function (v, i) { return yol += i ? (c[i - 1] + v) / 2 * DT : 0; }); /* çizilen hızdır; altında kalan alan yoldur */
    function kg(t) { return m + (ek && t >= ek.t ? ek.kg : 0); }
    var r = izle({ atalet: function (t) { return kg(t) + don; }, yuk: function (q, t) { return kg(t) * G; }, oran: o.oran, kol: o.r, verim: o.verim, sinir: o.sinir, kuru: o.kuru, viskoz: o.viskoz, alt: 0, ust: o.boy, olcum: g.olcum,
      on: function () { return (a.agirlik || 0) * G; },
      adim: g.top ? function (x, v) { /* top tasta serbest durur: araba yerçekiminden hızlı yavaşlarsa havalanır */
        vb -= G * H; hb += vb * H; if (dok < 0) { if (hb <= x) { hb = x; if (vb < v) vb = v; } enY = Math.max(enY, hb - x); if (hb - x > g.top) dok = Math.floor(say / ALT); } else if (hb < -0.02) { hb = -0.02; vb = 0; }
        if (++say % ALT === 0) top.push(hb);
      } : null }, c, a);
    r.y = r.q; if (g.top) { r.top = top; r.dokuldu = dok; r.zipla = enY; }
    var n = neden(g, c, r, r.y); if (dok >= 0 && (!n || n.i > dok || n.ad !== "cizgi")) n = { ad: "dokuldu", i: dok, deger: enY }; r.neden = n; r.tamam = !n; r.bant = bantlar(g, r.y); if (g.alan) { r.konum = r.y; r.y = r.v; r.alan = yol; } return r;
  }

  function kol(g, c, a) {
    var o = KOL, ek = g.ek, don = MOTOR.J * o.oran * o.oran, u = 0.95 * o.L;
    function uc(t) { return o.uc + (g.yuk || 0) + (ek && t >= ek.t ? ek.kg : 0); }
    var ref = Array.prototype.map.call(c, function (y) { return Math.asin(kis(y, -u, u) / o.L); });
    var r = izle({ atalet: function (t) { return don + o.boru * o.L * o.L / 3 + uc(t) * o.L * o.L; }, yuk: function (q, t) { return (o.boru / 2 + uc(t)) * o.L * G * Math.cos(q); }, oran: o.oran, kol: 1, verim: o.verim, sinir: o.sinir, kuru: o.kuru, viskoz: o.viskoz, alt: -1.25, ust: 1.25, kilit: g.kilit,
      on: function (q, rf, t) { return (a.dolu != null && t < ek.t ? a.dolu : a.agirlik || 0) * o.L * G * Math.cos(q); } }, ref, a);
    r.y = r.q.map(function (q) { return o.L * Math.sin(q); }); r.neden = neden(g, c, r, r.y); r.tamam = !r.neden; r.bant = bantlar(g, r.y); return r;
  }

  /* Topun uçuşu (hava direnci yok): çıkış hızı v, HUB ağzı hizasına inerken ulaştığı uzaklık. */
  function menzil(v) { var o = VOLAN, vy = v * Math.sin(o.aci), h = o.ust - o.cikis, d = vy * vy - 2 * G * h; return d < 0 ? 0 : v * Math.cos(o.aci) * (vy + Math.sqrt(d)) / G; }
  function gerekenHiz(d) { var o = VOLAN, h = o.ust - o.cikis; return Math.sqrt(G * d * d / (2 * Math.pow(Math.cos(o.aci), 2) * (d * Math.tan(o.aci) - h))); }
  /* Tek volan ve sabit başlık arasında yuvarlanan top, volanın çevre hızının yarısıyla çıkar. */
  function rpm(v) { return 2 * v / VOLAN.r * 30 / Math.PI; }
  function topHizi(w) { return w * VOLAN.r / 2; }
  function atisBandi(d) { var p = VOLAN.yari - VOLAN.topR; return [rpm(gerekenHiz(d - p)), rpm(gerekenHiz(d)), rpm(gerekenHiz(d + p))]; }

  function rast(i) { var v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return 2 * (v - Math.floor(v)) - 1; } /* her koşuda aynı gürültü */
  function volan(g, c, a) { /* çizgi RPM; yay N·m/(rad/s), kova N·m/rad, ağırlık N·m */
    var o = VOLAN, w = c[0] * Math.PI / 30, top = 0, r = { y: [], akim: [], doyma: [], atis: [] }, J = o.J + MOTOR.J, n = c.length, i, k, sira = 0, ol = w, ac = 0, onI = 0, tb = Math.round(g.atis[0].t / DT); if (g.gurultu) { r.olcum = []; r.titre = 0; } if (g.role) r.anahtar = [];
    for (i = 0; i < n; i++) {
      var rf = c[i] * Math.PI / 30, e, kat = MOTOR.Kt, ak = 0, dol = 0; r.y.push(w * 30 / Math.PI);
      ol = g.gurultu ? ol + (w + g.gurultu * rast(i) * Math.PI / 30 - ol) * DT / (DT + a.suzgec) : w; e = rf - ol; if (r.olcum) r.olcum.push(ol * 30 / Math.PI);
      top = kis(top + (a.kova || 0) * e * DT, -o.sinir * kat, o.sinir * kat); var ist = (a.yay || 0) * e + top + (rf > 5 ? a.agirlik || 0 : 0);
      if (g.role) { var yb = a.aralik * Math.PI / 60; if (!ac && w < rf - yb) { ac = 1; r.anahtar.push(i); } else if (ac && w > rf + yb) ac = 0; ist = ac ? g.role * kat : 0; } /* röle: ya tam açık ya kapalı */
      while (sira < g.atis.length && Math.round(g.atis[sira].t / DT) === i) { /* atış: topun aldığı itme volandan çıkar; dolu küre için volanın payı 0,7·m·v */
        var v = topHizi(w), d = g.atis[sira].d, x = menzil(v); r.atis.push({ i: i, v: v, d: d, x: x, w: w * 30 / Math.PI, girdi: Math.abs(x - d) <= o.yari - o.topR }); w = Math.max(0, w - 0.7 * o.topM * v * o.r / J); sira++;
      }
      for (k = 0; k < ALT; k++) { var s = akimAraligi(w, o.sinir), I = ist / kat, Ik = kis(I, s[0], s[1]); if (Ik !== I) dol++; w += (Ik * kat - (w > 0.5 ? o.kuru : 0) - o.viskoz * w) / J * H; if (w < 0) w = 0; ak += Math.abs(Ik); }
      if (r.olcum && i > tb - 50 && i <= tb) r.titre += Math.abs(ak / ALT - onI) / 50; onI = ak / ALT;
      r.akim.push(ak / ALT / o.sinir); r.doyma.push(dol > ALT / 2);
    }
    r.tamam = r.atis.every(function (q) { return q.girdi; }); r.neden = null;
    if (!r.tamam) {
      var f = r.atis.filter(function (q) { return !q.girdi; })[0], b = atisBandi(f.d), yer = r.atis.indexOf(f), ad;
      if (c[f.i] < b[0] || c[f.i] > b[2]) ad = "cizgi"; else if (f.w > b[2]) ad = "hizli"; else if (yer && f.i - r.atis[yer - 1].i < 40) ad = "toparlama"; else if (r.doyma.slice(Math.max(0, f.i - 10), f.i).filter(Boolean).length > 4) ad = "dik"; else ad = "surtunme";
      r.neden = { ad: ad, i: f.i, deger: f.w - c[f.i], uzak: f.x - f.d };
    } else if (g.gurultu && r.titre > g.titreSinir) r.neden = { ad: "titreme", i: tb, deger: r.titre }; else if (g.role && (k = r.y.findIndex(function (q, i) { return i > tb - 50 && i < tb && (q < atisBandi(g.atis[0].d)[0] || q > atisBandi(g.atis[0].d)[2]); })) >= 0) r.neden = { ad: "genis", i: k, deger: r.y[k] - c[k] }; else if (g.role && r.anahtar.length > g.enCok) r.neden = { ad: "role", i: r.anahtar[g.enCok], deger: r.anahtar.length };
    r.tamam = !r.neden;
    return r;
  }

  /* Yol: [x,y] noktaları (m) -> eşit aralıklı yol -> yumuşak kalkış ve duruşlu zaman çizelgesi. */
  function yol(p) {
    var s = [0], i; for (i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    var L = s[s.length - 1], ta = 0.8, sinir = N - 1 - 15, vc = L / (sinir * DT - ta), r = [], j = 0;
    for (i = 0; i < N; i++) { var t = Math.min(i, sinir) * DT, T = sinir * DT, d = t < ta ? vc * t * t / (2 * ta) : t > T - ta ? L - vc * Math.pow(T - t, 2) / (2 * ta) : vc * (t - ta / 2); while (j < s.length - 2 && s[j + 1] < d) j++; var u = s[j + 1] > s[j] ? kis((d - s[j]) / (s[j + 1] - s[j]), 0, 1) : 0, q = p[Math.min(j + 1, p.length - 1)]; r.push([p[j][0] + (q[0] - p[j][0]) * u, p[j][1] + (q[1] - p[j][1]) * u]); }
    return { ref: r, L: L, hiz: vc };
  }
  /* Viraj sınırı: hız her noktada √(ivme·yarıçap) değerini aşmaz; düzde hızlanıp viraja frenle girer. */
  function profil(p, viraj, o) {
    var s = [0], i, D = 0.05; for (i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    var L = s[s.length - 1], n = Math.max(2, Math.round(L / D)), q = [], j = 0, v = [], r = [], t = 0, k; D = L / n;
    for (i = 0; i <= n; i++) { while (j < s.length - 2 && s[j + 1] < i * D) j++; var u = s[j + 1] > s[j] ? kis((i * D - s[j]) / (s[j + 1] - s[j]), 0, 1) : 0; q.push([p[j][0] + (p[j + 1][0] - p[j][0]) * u, p[j][1] + (p[j + 1][1] - p[j][1]) * u]); }
    for (i = 0; i <= n; i++) { var a = q[Math.max(0, i - 6)], b = q[i], c = q[Math.min(n, i + 6)], x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = c[0] - b[0], y2 = c[1] - b[1], aci = i > 5 && i < n - 5 ? Math.abs(Math.atan2(x1 * y2 - y1 * x2, x1 * x2 + y1 * y2)) : 0; v.push(Math.min(o.hiz, Math.sqrt(viraj * 6 * D / Math.max(1e-6, aci)))); }
    v[0] = v[n] = 0; for (i = 1; i <= n; i++) v[i] = Math.min(v[i], Math.sqrt(v[i - 1] * v[i - 1] + 2 * o.ivme * D)); for (i = n - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] * v[i + 1] + 2 * o.ivme * D));
    var z = [0]; for (i = 1; i <= n; i++) z.push(z[i - 1] + 2 * D / Math.max(0.05, v[i] + v[i - 1]));
    for (i = 0, k = 0; i < N; i++) { t = i * DT; while (k < n - 1 && z[k + 1] < t) k++; u = kis((t - z[k]) / (z[k + 1] - z[k]), 0, 1); r.push([q[k][0] + (q[k + 1][0] - q[k][0]) * u, q[k][1] + (q[k + 1][1] - q[k][1]) * u]); }
    return { ref: r, L: L, hiz: Math.max.apply(null, v), T: z[n], son: q[n] };
  }
  function kutuya(x, y, k) { return Math.hypot(Math.max(k[0] - x, 0, x - k[2]), Math.max(k[1] - y, 0, y - k[3])); }
  function robot(g, p, a) {
    var o = ROBOT, Y = g.profil ? profil(p, a.viraj, g.profil) : yol(p), c = Y.ref, x = c[0][0], y = c[0][1], vx = 0, vy = 0, r = { y: [], akim: [], doyma: [], v: [], ref: c, L: Y.L, hiz: Y.hiz, carpti: -1 }, i, k, tut = (g.mu || o.mu) * o.m * G, gec = Math.round((g.gecikme || 0) / DT), kat = 4 * MOTOR.Kt * o.oran * o.verim / o.r;
    for (i = 0; i < N; i++) {
      r.y.push([x, y]); r.v.push([vx, vy]); var es = r.y[Math.max(0, i - gec)], mx = es[0] + vx * (a.ongoru || 0), my = es[1] + vy * (a.ongoru || 0); if (gec) (r.olcum = r.olcum || []).push([mx, my]); /* kamera gec adım önceki yeri bildirir */
      var q = c[Math.min(N - 1, i + 1)], w = c[Math.max(0, i - 1)], b = (i && i < N - 1 ? 2 : 1) * DT, fx = a.yay * (c[i][0] - mx) + a.sonum * ((q[0] - w[0]) / b - vx), fy = a.yay * (c[i][1] - my) + a.sonum * ((q[1] - w[1]) / b - vy), F = Math.hypot(fx, fy), kay = 0;
      if (F > tut) { kay = 1; fx *= tut * o.kayma / F; fy *= tut * o.kayma / F; }
      if (r.carpti < 0) for (k = 0; k < ALT; k++) {
        var v = Math.hypot(vx, vy), gx = fx, gy = fy; if (v > 0.05) { var ile = (fx * vx + fy * vy) / v, enc = akimAraligi(v / o.r * o.oran, o.sinir)[1] * kat; if (ile > enc) { gx -= (ile - enc) * vx / v; gy -= (ile - enc) * vy / v; } }
        vx += gx / o.m * H; vy += gy / o.m * H; x += vx * H; y += vy * H;
      }
      r.akim.push(Math.min(1, F / tut)); r.doyma.push(!!kay);
      if (r.carpti < 0 && (x < o.yaricap || y < o.yaricap || x > o.en - o.yaricap || y > o.boy - o.yaricap || (g.engel || []).some(function (e) { return kutuya(x, y, e) < o.yaricap; }))) { r.carpti = i; vx = vy = 0; }
    }
    r.ugra = (g.ugra || []).map(function (u) { return r.y.findIndex(function (s) { return Math.hypot(s[0] - u[0], s[1] - u[1]) < 0.45; }); });
    var son = r.y[N - 1], uz = Math.hypot(son[0] - g.bitis[0], son[1] - g.bitis[1]), sonc = c[N - 1], cu = Math.hypot(sonc[0] - g.bitis[0], sonc[1] - g.bitis[1]), kayan = r.doyma.filter(Boolean).length, n = null;
    function sapma(i) { return Math.hypot(r.y[i][0] - c[i][0], r.y[i][1] - c[i][1]); }
    var enI = 0; for (i = 0; i < N; i++) if ((r.carpti < 0 || i <= r.carpti) && sapma(i) > sapma(enI)) enI = i;
    var cizgiCarpar = c.some(function (s) { return (g.engel || []).some(function (e) { return kutuya(s[0], s[1], e) < o.yaricap; }); });
    if (r.carpti >= 0) n = { ad: cizgiCarpar ? "cizgi" : r.doyma.slice(0, r.carpti).some(Boolean) ? "kaydi" : "acildi", i: r.carpti, deger: sapma(r.carpti) };
    else if (r.ugra.indexOf(-1) >= 0) { var u = g.ugra[r.ugra.indexOf(-1)], yakin = c.some(function (s) { return Math.hypot(s[0] - u[0], s[1] - u[1]) < 0.45; }); n = { ad: !yakin ? "ugramadi" : kayan ? "kaydi" : "acildi", i: enI, deger: sapma(enI) }; }
    else if (uz > 0.3 || Math.hypot(vx, vy) > 0.4) n = { ad: cu > 0.3 ? (Y.son && Math.hypot(Y.son[0] - g.bitis[0], Y.son[1] - g.bitis[1]) < 0.3 ? "yavas" : "kisa") : kayan ? "kaydi" : "acildi", i: cu > 0.3 ? N - 1 : enI, deger: cu > 0.3 ? cu : sapma(enI) };
    r.neden = n; r.tamam = !n; return r;
  }

  /* İkili: asansörün arabasında kısa bir kol. Kolun ayarı hazırdır; kolun yaptığı ivme arabaya tepki olarak biner (arabanın kola etkisi hesaba katılmaz). c: [asansör m, kol derece] */
  var IKILI = { boy: 0.8, araba: 4, L: 0.45, boru: 0.7, uc: 0.5, oran: 120, sinir: 40, mil: 0.1, raf: [-0.75, 0.59, -0.27, 0.62], pay: 0.045, yay: 260, sonum: 30 };
  function carpar(y, q) { var o = IKILI, j; for (j = 0; j <= 9; j++) if (kutuya(-o.L * j / 9 * Math.cos(q), y + o.mil + o.L * j / 9 * Math.sin(q), o.raf) < o.pay) return true; return false; }
  function ikili(g, c, a) {
    var A = ASANSOR, o = IKILI, D = Math.PI / 180, ek = g.ek, i, j = 0, ref = c[0], r;
    function yk(t) { return ek && t >= ek.t ? ek.kg : 0; }
    function agirMerkez(t) { return (o.boru / 2 + o.uc + yk(t)) * o.L; }
    var kl = izle({ atalet: function (t) { return MOTOR.J * o.oran * o.oran + o.boru * o.L * o.L / 3 + (o.uc + yk(t)) * o.L * o.L; }, yuk: function (q, t) { return agirMerkez(t) * G * Math.cos(q); }, oran: o.oran, kol: 1, verim: 0.8, sinir: g.kolSinir || o.sinir, kuru: 0.1, viskoz: 0.1, alt: -1.5, ust: 1.5, on: function (q, rf, t) { return agirMerkez(t) * G * Math.cos(q); } }, c[1].map(function (d) { return d * D; }), { yay: o.yay, sonum: o.sonum });
    if (a.kosul != null) ref = c[0].map(function (v, i) { if (!i) return v; if (c[0][j] >= g.esik || c[0][j + 1] < g.esik || kl.q[i] >= a.kosul * D) j = Math.min(N - 1, j + 1); return c[0][j]; }); /* koşul: kol o açıya gelene dek asansörün saati durur */
    var tepki = kl.q.map(function (q, i) { var al = i ? (kl.v[Math.min(N - 1, i + 1)] - kl.v[i - 1]) / (2 * DT) : 0; return agirMerkez(i * DT) * (al * Math.cos(q) - kl.v[i] * kl.v[i] * Math.sin(q)); });
    function kg(t) { return o.araba + o.boru + o.uc + yk(t); }
    function ti(t) { return Math.min(N - 1, Math.round(t / DT)); }
    var as = izle({ atalet: function (t) { return kg(t) + MOTOR.J * A.oran * A.oran / (A.r * A.r); }, yuk: function (q, t) { return kg(t) * G + tepki[ti(t)]; }, oran: A.oran, kol: A.r, verim: A.verim, sinir: A.sinir, kuru: A.kuru, viskoz: A.viskoz, alt: 0, ust: o.boy, olcum: g.olcum,
      on: function (q, rf, t) { return (kg(0) + (ek && t >= ek.t ? a.dolu || 0 : 0)) * G + (a.capraz || 0) * tepki[Math.max(0, ti(t) - 1)]; } }, ref, a);
    var kd = kl.q.map(function (q) { return q / D; }), carp = g.rafsiz ? -1 : as.q.findIndex(function (y, i) { return carpar(y, kl.q[i]); });
    if (carp >= 0) for (i = carp + 1; i < N; i++) { as.q[i] = as.q[carp]; kd[i] = kd[carp]; kl.q[i] = kl.q[carp]; as.akim[i] = kl.akim[i] = 0; }
    r = { y: as.q, q: kl.q, carpti: carp, ref: ref, p: [{ y: as.q, akim: as.akim, bant: bantlar({ hedef: g.hedef[0] }, as.q) }, { y: kd, akim: kl.akim, bant: bantlar({ hedef: g.hedef[1] }, kd) }] };
    var n = null, n0 = a.kosul != null && ref[N - 1] < c[0][N - 1] - 0.05 ? { ad: "bekledi", i: N - 1, deger: 0 } : neden({ hedef: g.hedef[0] }, ref, as, as.q), n1 = neden({ hedef: g.hedef[1] }, c[1], kl, kd); if (n0) n0.kat = 0; if (n1) n1.kat = 1;
    if (carp >= 0) n = { ad: ref.some(function (y, i) { return carpar(y, c[1][i] * D); }) ? "cakisma" : "carpti", i: carp, deger: 0, kat: 0 };
    else n = n0 && n1 ? (n1.i < n0.i ? n1 : n0) : n0 || n1;
    r.neden = n; r.tamam = !n; return r;
  }

  /* Görevler. ayar: başlangıç; arac: oyuncunun elindeki araçlar; hedef: [t0,t1] boyunca y ± tol (m). */
  var ODALAR = [
    { ad: "Asansör", kod: "asansor", f: asansor, alt: 0, ust: 1.4, bas: 0, gorev: [
      { soz: "Çiz: asansör raf hizasına çıksın.", hedef: [{ t0: 2.4, t1: 5, y: 1, tol: 0.035 }], arac: [], ayar: { yay: 1500, sonum: 200, agirlik: 5, kova: 0 } },
      { soz: "6 kg akü bindi. Karşı ağırlık as.", yuk: 6, hedef: [{ t0: 2.8, t1: 5, y: 0.9, tol: 0.03 }], arac: ["agirlik"], ayar: { yay: 800, sonum: 200, agirlik: 0, kova: 0 } },
      { soz: "Topu zıplatmadan rafa yetiştir.", yuk: 0.2, top: 0.012, hedef: [{ t0: 1.7, t1: 5, y: 1.1, tol: 0.03 }], arac: ["yay", "sonum"], ayar: { yay: 400, sonum: 15, agirlik: 5, kova: 0 } },
      { soz: "Şimdi hızı çiz: alttaki alan yoldur. 1,2 m çık ve dur.", alan: 1, yuk: 0.2, top: 0.012, ornek: [[0, 0], [0.3, 0], [0.7, 0.95], [1.6, 0.95], [2, 0], [5, 0]], hedef: [{ t0: 2.4, t1: 5, y: 1.2, tol: 0.04 }], arac: [], ayar: { yay: 3000, sonum: 400, agirlik: 5.2, kova: 0 } },
      { soz: "Raf hareketli: yanında git.", olcum: 1, hedef: [{ t0: 1.8, t1: 5, y: 0.35, y1: 1.2, tol: 0.035 }], arac: ["hiz"], ayar: { yay: 1200, sonum: 700, hiz: 0, agirlik: 5, kova: 0 } }] },
    { ad: "Kol", kod: "kol", f: kol, alt: -0.7, ust: 0.7, bas: -0.5, gorev: [
      { soz: "Sallanan kolu rafta durdur.", hedef: [{ t0: 2.2, t1: 5, y: 0.35, tol: 0.03 }], arac: ["sonum"], ayar: { yay: 60, sonum: 0, agirlik: KOL.denge, kova: 0 } },
      { soz: "Kol yük alınca da yerinden oynamasın.", ek: { t: 2.2, kg: 1.5 }, hedef: [{ t0: 1.4, t1: 2.1, y: 0.25, tol: 0.03 }, { t0: 3.6, t1: 5, y: 0.25, tol: 0.03 }], arac: ["yay", "kova"], ayar: { yay: 140, sonum: 40, agirlik: KOL.denge, kova: 0 } },
      { soz: "Üç rafta sırayla dur.", hedef: [{ t0: 0.9, t1: 1.6, y: -0.3, tol: 0.03 }, { t0: 2.4, t1: 3.1, y: 0.1, tol: 0.03 }, { t0: 3.9, t1: 5, y: 0.5, tol: 0.03 }], arac: ["yay", "sonum", "agirlik", "kova"], ayar: { yay: 70, sonum: 3, agirlik: 0, kova: 0 } },
      { soz: "Kol kilitli, kova doluyor. Kilit açılınca fırlamasın.", kilit: 1.6, olay: [1.6, "kilit açılır"], ek: { t: -1, kg: 2.5 }, hedef: [{ t0: 3.1, t1: 5, y: 0.3, tol: 0.035 }], arac: ["tasma"], ayar: { yay: 110, sonum: 52, agirlik: KOL.denge, kova: 340, tasma: 50 } },
      { soz: "Kol yükü bırakıyor: dolu ve boş için ayrı ağırlık as.", yuk: 2, ek: { t: 2.6, kg: -2 }, olay: [2.6, "yük düşer"], hedef: [{ t0: 1.5, t1: 2.5, y: 0.3, tol: 0.03 }, { t0: 3.4, t1: 5, y: 0.3, tol: 0.03 }], arac: ["dolu", "agirlik"], ayar: { yay: 120, sonum: 60, agirlik: 3.2, dolu: 3.2, kova: 0 } }] },
    { ad: "Volan", kod: "volan", f: volan, alt: 0, ust: 4500, bas: 0, gorev: [
      { soz: "Volanı atış hızına getir.", atis: [{ t: 3, d: 3 }], arac: ["agirlik"], ayar: { yay: 0.0045, sonum: 0, agirlik: 0, kova: 0 } },
      { soz: "Üç topu aynı hızla at.", atis: [{ t: 2.8, d: 4.2 }, { t: 3.15, d: 4.2 }, { t: 3.5, d: 4.2 }], arac: ["yay", "kova"], ayar: { yay: 0.004, sonum: 0, agirlik: 0.1, kova: 0 } },
      { soz: "Robot geri çekiliyor: her atış daha uzak.", atis: [{ t: 1.4, d: 2 }, { t: 2.8, d: 3.6 }, { t: 4.2, d: 5.6 }], arac: ["yay", "agirlik", "kova"], ayar: { yay: 0.002, sonum: 0, agirlik: 0, kova: 0 } },
      { soz: "Hız sensörü gürültülü: motoru titretmeden üç topu at.", gurultu: 110, titreSinir: 3, atis: [{ t: 2.8, d: 3.6 }, { t: 3.15, d: 3.6 }, { t: 3.5, d: 3.6 }], arac: ["yay", "suzgec"], ayar: { yay: 0.02, sonum: 0, agirlik: 0.1, kova: 0, suzgec: 0 } },
      { soz: "Motor ya açık ya kapalı. En çok 12 açılışla üç topu at.", role: 30, enCok: 12, atis: [{ t: 2.6, d: 3 }, { t: 3.4, d: 3 }, { t: 4.2, d: 3 }], arac: ["aralik"], ayar: { yay: 0, sonum: 0, agirlik: 0, kova: 0, aralik: 0 } }] },
    { ad: "Robot", kod: "robot", f: robot, gorev: [
      { soz: "Engelin çevresinden bitişe git.", bas: [1.1, 2.8], bitis: [8.9, 2.8], engel: [[4.6, 1.7, 5.4, 3.9]], arac: [], ayar: { yay: 3000, sonum: 700 } },
      { soz: "Üç topa uğra, bitişte dur.", bas: [1.1, 2.8], bitis: [8.9, 2.8], ugra: [[3, 1.4], [5, 4.2], [7, 1.4]], arac: ["yay", "sonum"], ayar: { yay: 350, sonum: 60 } },
      { soz: "İki kapıdan sıyrılmadan geç.", bas: [1.1, 1.2], bitis: [8.9, 4.4], engel: [[3.3, 0, 3.5, 3.5], [6.5, 2.1, 6.7, 5.6]], arac: ["yay", "sonum"], ayar: { yay: 500, sonum: 150 } },
      { soz: "Kamera yeri geç bildiriyor. İleriyi kestir, kapılardan geç.", gecikme: 0.24, bas: [1.1, 4.4], bitis: [8.9, 1.2], engel: [[3.3, 2.1, 3.5, 5.6], [6.5, 0, 6.7, 3.5]], arac: ["ongoru"], ayar: { yay: 1000, sonum: 450, ongoru: 0 } },
      { soz: "Zemin kaygan. Virajda yavaşla ama 5 sn’de bitir.", mu: 0.6, profil: { hiz: 4.2, ivme: 3.6 }, bas: [1.1, 1.2], bitis: [1.1, 4.4], engel: [[0, 2.7, 3.4, 2.9]], arac: ["viraj"], ayar: { yay: 3000, sonum: 700, viraj: 14 } }] },
    { ad: "İkili", kod: "ikili", f: ikili, alt: 0, ust: 1, cift: [{ ad: "Asansör", alt: 0, ust: 0.8, bas: 0 }, { ad: "Kol", alt: -80, ust: 80, bas: 0 }], gorev: [
      { soz: "İki çizgi çiz: kolu topla, rafı geç, üstünde uzat.", ornek: [[[0, 0], [1, 0], [2.2, 0.68], [5, 0.68]], [[0, 0], [0.9, 75], [2.2, 75], [3.1, 0], [5, 0]]], hedef: [[{ t0: 3.4, t1: 5, y: 0.68, tol: 0.05 }], [{ t0: 3.4, t1: 5, y: 0, tol: 7 }]], arac: [], ayar: { yay: 3000, sonum: 400 } },
      { soz: "Asansörün çizgisi hazır, kol ağır. Kaç dereceyi beklesin?", sabit: [[0, 0], [0.1, 0], [0.9, 0.68], [5, 0.68]], esik: 0.03, kolSinir: 7, hedef: [[{ t0: 3.6, t1: 5, y: 0.68, tol: 0.05 }], [{ t0: 3.6, t1: 5, y: 0, tol: 7 }]], arac: ["kosul"], ayar: { yay: 3000, sonum: 400, kosul: 0 } },
      { soz: "Kol savruldukça asansörü itiyor. Asansör yerinde kalsın.", rafsiz: 1, ek: { t: -1, kg: 2.5 }, sabit: [[0, 0.3], [5, 0.3]], basla: [0.3, -50], hedef: [[{ t0: 0.2, t1: 5, y: 0.3, tol: 0.02 }], [{ t0: 1.6, t1: 2.4, y: 50, tol: 8 }, { t0: 3, t1: 5, y: -50, tol: 8 }]], arac: ["capraz"], ayar: { yay: 300, sonum: 40, capraz: 0 } },
      { soz: "Parçayı al, rafı geç, hareketli hedefe yetiş.", olcum: 1, ek: { t: 1, kg: 3 }, olay: [1, "parça gelir"], hedef: [[{ t0: 3.4, t1: 4.3, y: 0.64, y1: 0.76, tol: 0.03 }, { t0: 4.6, t1: 5, y: 0.76, tol: 0.03 }], [{ t0: 0.7, t1: 1.1, y: 0, tol: 7 }, { t0: 3.6, t1: 5, y: 0, tol: 7 }]], arac: ["dolu", "hiz"], ayar: { yay: 500, sonum: 300, hiz: 0, dolu: 0 } }] }
  ];
  /* hiz N·s/m, tasma N·m, dolu kg, suzgec s, aralik RPM, ongoru s, viraj m/s², kosul derece, capraz oran. */
  /* Araçların uçları; yay ve sönümde ara değerler küpüyle, ötekilerde düz artar. */
  var ARAC = {
    asansor: { yay: [150, 6000], sonum: [0, 900], agirlik: [0, 20, 0.5], kova: [0, 4000], hiz: [0, 1200, 10] },
    kol: { yay: [30, 900], sonum: [0, 120], agirlik: [0, 5, 0.1], kova: [0, 600], tasma: [0, 50, 1], dolu: [0, 5, 0.1] },
    volan: { yay: [0.001, 0.06], agirlik: [0, 0.3, 0.01], kova: [0, 0.12], suzgec: [0, 0.4, 0.005], aralik: [0, 600, 10] },
    robot: { yay: [150, 12000], sonum: [0, 3000], ongoru: [0, 0.6, 0.01], viraj: [1, 14, 0.1] },
    ikili: { yay: [150, 6000], dolu: [0, 4, 0.1], hiz: [0, 600, 10], kosul: [0, 80, 1], capraz: [0, 2, 0.05] }
  };
  /* Yanlış sonuçta aracın hangi yöne gitmesi gerektiği: artı artır, eksi azalt, 0 bu çizgi o araçla çözülmez. Büyüklüğü, çözen en yakın değere kaç ellide bir uzaklık olduğudur. */
  function yon(oda, g, c, a, k) {
    var u = ARAC[oda.kod][k], kup = k === "yay" || k === "sonum", n0 = oda.f(g, c, a).neden, i, y, v, b, n; if (!n0) return 0;
    var t0 = (a[k] - u[0]) / (u[1] - u[0]); if (kup) t0 = Math.cbrt(t0);
    for (i = 1; i <= 50; i++) for (y = -1; y <= 1; y += 2) { v = t0 + y * i / 50; if (v < -1e-9 || v > 1 + 1e-9) continue; b = Object.assign({}, a); b[k] = u[0] + (u[1] - u[0]) * (kup ? v * v * v : v); n = oda.f(g, c, b).neden; if (!n || (n0.kat === 0 && n.kat === 1)) return y * i; }
    return 0;
  }
  var API = { DT: DT, yon: yon, N: N, IKILI: IKILI, hy: hy, carpar: carpar, profil: profil, SURE: SURE, G: G, MOTOR: MOTOR, ASANSOR: ASANSOR, KOL: KOL, VOLAN: VOLAN, ROBOT: ROBOT, ODALAR: ODALAR, ARAC: ARAC, akimAraligi: akimAraligi, menzil: menzil, gerekenHiz: gerekenHiz, atisBandi: atisBandi, rpm: rpm, topHizi: topHizi, yol: yol, kis: kis };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else dis.HESAP = API;
})(this);
