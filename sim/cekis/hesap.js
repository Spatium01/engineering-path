/* Çekiş pisti: fizik ve görev verisi. Birimler SI (m, kg, s, N, rad). Çizim yok; tarayıcıda ve node'da çalışır.
   Bütün sayılar örnek değerdir: tutuş katsayıları, kütleler, motor torku, hızlar. */
var HESAP = (function () {
  "use strict";
  var G = 9.81, R = 0.0508, KAYAN = 0.8; /* teker yarıçapı (4 inç teker); kayan tekerin tutuşu, durana göre */
  var TORK = 3.2; /* dört motorun toplam torku, N·m */
  function kis(v, a, b) { return v < a ? a : v > b ? b : v; }
  function aci(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }

  function tutus(mu, kg) { return mu * kg * G; }                     /* Coulomb sınırı: μ·N */
  function motor(oran, tork) { return (tork || TORK) * oran / R; }   /* tekerin yere uyguladığı kuvvet */
  function itme(oran, mu, kg) { return Math.min(motor(oran), tutus(mu, kg)); }
  function frenYolu(v, mu) { return v * v / (2 * mu * G); }

  /* ===== 1. Tam çizgide dur ===== x: ön tamponun yeri, çizgi x = L */
  var TUR = [
    { v: 2.5, mu: 1, L: 6, zemin: "hali", ad: "Halı", n: "Fren yolu hızın karesiyle büyür: 2,5 m/s hızda 32 cm." },
    { v: 5, mu: 1, L: 10, zemin: "hali", ad: "Halı", n: "Hız 2 katına çıktı, fren yolu 4 katına." },
    { v: 5, mu: 0.6, L: 10, zemin: "hali", sert: 1, ad: "Halı, sert tekerlek", n: "Sert tekerlek halıyı daha az tutar; robot aynı hızda daha geç durur." },
    { v: 2.5, mu: 0.25, L: 7, zemin: "cila", ad: "Cilalı zemin", n: "İlk turla aynı hız, dörtte bir tutuş: fren yolu 4 katına çıktı." },
    { v: 4, mu: 0.4, L: 10, zemin: "cila", sert: 0, ad: "Cilalı zemin, yumuşak tekerlek", n: "Yumuşak tekerlek kaygan zeminde biraz daha tutar, ama halı kadar değil." }
  ];
  function Dur(tur) { this.p = tur; this.x = 0; this.v = 0; this.a = 0; this.t = 0; this.xf = null; this.oto = false; this.bitti = false; }
  Dur.prototype.fren = function () { if (this.xf === null && this.v > 0) this.xf = this.x; };
  Dur.prototype.adim = function (dt) {
    if (this.bitti) return; var p = this.p, a, v; this.t += dt;
    if (this.xf === null && this.x > p.L + 1.2) { this.oto = true; this.xf = this.x; } /* hiç basılmadıysa robot kendisi durur */
    a = this.xf !== null ? -p.mu * G : this.v < p.v ? Math.min(3.5, 0.9 * p.mu * G) : 0; v = this.v + a * dt;
    if (a < 0 && v <= 0) { dt = this.v / -a; v = 0; this.bitti = true; } else if (a > 0 && v > p.v) v = p.v;
    this.x += (this.v + v) / 2 * dt; this.v = v; this.a = this.bitti ? 0 : a;
  };
  Dur.prototype.cm = function () { return Math.round((this.p.L - this.x) * 100); }; /* artı: çizgiden önce, eksi: geçti */

  /* ===== 2. Halat çekme ===== */
  var TEKER = { sert: { ad: "Sert", mu: 0.8 }, orta: { ad: "Orta", mu: 1 }, yumusak: { ad: "Yumuşak", mu: 1.2 } };
  var KG = [40, 50, 60], ORAN = [6, 8, 10];
  var RAKIP = [
    { ad: "Tüy", c: { kg: 40, teker: "sert", oran: 8 } },
    { ad: "Fil", c: { kg: 60, teker: "orta", oran: 6 }, kilit: { teker: "orta" } },
    { ad: "Boğa", c: { kg: 60, teker: "sert", oran: 10 }, kilit: { kg: 50 } },
    { ad: "Roket", c: { kg: 50, teker: "yumusak", oran: 10 }, kilit: { kg: 50 } },
    { ad: "Dev", c: { kg: 60, teker: "yumusak", oran: 8 } }
  ];
  function ceker(c) { /* motor sınırı aşarsa teker patinaja geçer ve kayan tutuşla çeker */
    var m = motor(c.oran), s = tutus(TEKER[c.teker].mu, c.kg), p = m > s; return { motor: m, sinir: s, patinaj: p, F: p ? s * KAYAN : m };
  }
  function kazanan(a, b) { var d = ceker(a).F - ceker(b).F; return Math.abs(d) < 0.02 * Math.max(ceker(a).F, ceker(b).F) ? 0 : d > 0 ? 1 : -1; } /* 1: a, -1: b, 0: kimse */
  /* x: halatın ortası; a eksi yöne, b artı yöne çeker */
  function Halat(a, b) { this.a = a; this.b = b; this.A = ceker(a); this.B = ceker(b); this.kim = kazanan(a, b); this.x = 0; this.v = 0; this.t = 0; this.ger = 0; this.wa = this.wb = 0; this.bitti = false; }
  Halat.YOL = 0.5; Halat.GER = 0.8;
  Halat.prototype.adim = function (dt) {
    if (this.bitti) return; this.t += dt; this.ger = kis(this.t / Halat.GER, 0, 1);
    var net = this.kim ? (this.B.F - this.A.F) : 0, k = Math.abs(net) / 0.6, u = kis((this.t - Halat.GER) / 0.5, 0, 1);
    if (this.t > Halat.GER) this.v += (net * u - k * this.v) / (this.a.kg + this.b.kg) * dt;
    this.x += this.v * dt; var self = this;
    [["wa", this.A, -this.v], ["wb", this.B, this.v]].forEach(function (q) { var h = q[1].patinaj ? self.ger * 0.6 : q[2]; self[q[0]] += (h - self[q[0]]) * Math.min(1, dt * 9); }); /* tekerin çevre hızı, m/s; artı: kendi yönüne */
    if (Math.abs(this.x) >= Halat.YOL || !this.kim && this.t > 4) this.bitti = true;
  };

  /* ===== 3. Ya olmasaydı ===== düz, sola viraj, kutuda dur, kızağı it */
  var P = { A: 2.6, r: 0.9, B: 1.8, hiz: 2.4, viraj: 2.3, fren: 5.5, kg: 55, tampon: 7, F: 620, bosluk: 0.6, kizak: { yari: 0.3, kg: 50, F: 500, yol: 0.5 }, alan: [-0.9, -1.1, 5.9, 5.5] };
  P.yay = P.r * Math.PI / 2; P.S = P.A + P.yay + P.B; P.son = [P.A + P.r, P.r + P.B]; P.ky = P.son[1] + 0.43 + P.bosluk + P.kizak.yari;
  function yol(s) {
    if (s <= P.A) return { x: s, y: 0, h: 0, k: 0 };
    if (s < P.A + P.yay) { var a = (s - P.A) / P.r; return { x: P.A + P.r * Math.sin(a), y: P.r * (1 - Math.cos(a)), h: a, k: 1 / P.r }; }
    return { x: P.son[0], y: P.r + s - P.A - P.yay, h: Math.PI / 2, k: 0 };
  }
  function hedefHiz(s) { var v = P.hiz; if (s < P.A + P.yay) v = Math.min(v, Math.sqrt(P.viraj * P.viraj + 2 * P.fren * Math.max(0, P.A - s))); return Math.min(v, Math.sqrt(2 * P.fren * Math.max(0, P.S - s))); }
  /* o: {mu, tampon, fren}. Sonuç: kareler (60/s) ve ölçüler */
  function kosu(o) {
    var kg = P.kg - (o.tampon ? 0 : P.tampon), yari = o.tampon ? 0.43 : 0.35, sinir = tutus(o.mu, kg), it = Math.min(P.F, sinir), x = 0, y = 0, h = 0, vx = 0, vy = 0, w = 0, s = 0, t = 0, dt = 1 / 960, n = 0;
    var hal = "git", bekle = 0, sy = P.ky, sv = 0, sapma = 0, dur = null, takili = 0, ws = 0, wd = 0, kare = [], carpti = false, viraj = false, bitti = "";
    while (!bitti) {
      var j, en = 1e9, q = s, e; for (j = Math.max(0, s - 0.2); j <= Math.min(P.S, s + 0.4); j += 0.01) { e = yol(j); e = Math.hypot(e.x - x, e.y - y); if (e < en) { en = e; q = j; } } if (n % 4 === 0 || q > s) s = Math.max(s, q);
      var p = yol(s), tx = Math.cos(p.h), ty = Math.sin(p.h), yan = -(x - p.x) * ty + (y - p.y) * tx, ileri = (x - p.x) * tx + (y - p.y) * ty; if (hal === "git") sapma = Math.max(sapma, Math.abs(yan)); if (s > P.A) viraj = true;
      var hv = hal === "git" ? (ileri > 0.02 && s >= P.S - 0.02 ? 0 : hedefHiz(s) + (s < 0.05 ? 0.3 : 0)) : hal === "it" ? 0.55 : 0, duz = hal === "dur" ? 0 : kis(-yan * 3, -1, 1) * kis(hv * 2, 0, 1), dx = tx * hv - ty * duz, dy = ty * hv + tx * duz;
      var ax = (dx - vx) * 14 - ty * hv * hv * p.k, ay = (dy - vy) * 14 + tx * hv * hv * p.k, v = Math.hypot(vx, vy), a;
      if (!o.fren && v > 0.02) { var gx = vx / v, gy = vy / v, b = ax * gx + ay * gy; if (b < 0) { ax -= gx * (b + 0.25); ay -= gy * (b + 0.25); } }
      a = Math.hypot(ax, ay); var tavan = it / kg, kay = a > tavan * 1.02; if (a > tavan) { ax *= tavan / a; ay *= tavan / a; }
      var deg = sy - P.kizak.yari - (y + yari), ones = Math.abs(x - P.son[0]) < yari + 0.35 && deg > -0.06;
      if (ones && deg <= 0 && (vy > 0 || ay > 0)) { /* robot ile kızak birlikte */
        if (vy > sv + 1e-9) { if (vy - sv > 0.8) carpti = true; vy = sv = (kg * vy + P.kizak.kg * sv) / (kg + P.kizak.kg); }
        var Fy = ay * kg; if (hal === "it") Fy = it; if (sv <= 1e-6 && Fy <= P.kizak.F) { vy = sv = 0; ay = 0; kay = hal === "it" || kay; if (hal === "it") takili += dt; }
        else { ay = (Fy - P.kizak.F) / (kg + P.kizak.kg); vy = Math.max(0, vy + ay * dt); if (hal === "it") { vy = Math.min(vy, 0.55); kay = false; } sv = vy; ay = 0; }
      } else if (sv > 0) sv = Math.max(0, sv - P.kizak.F / P.kizak.kg * dt);
      vx += ax * dt; vy += ay * dt; x += vx * dt; y += vy * dt; sy += sv * dt;
      var yn = x - P.son[0]; if (!ones && Math.abs(yn) < yari + 0.35 && Math.abs(y - sy) < yari + P.kizak.yari - 0.06) { x = P.son[0] + (yn < 0 ? -1 : 1) * (yari + 0.35); vx = 0; } /* kızağa yandan dayandı */
      if (x > P.alan[2] - yari) { x = P.alan[2] - yari; vx = Math.min(0, vx); } if (y > P.alan[3] - yari) { y = P.alan[3] - yari; vy = Math.min(0, vy); } if (y < P.alan[1] + yari) { y = P.alan[1] + yari; vy = Math.max(0, vy); }
      w += kis(60 * aci(p.h - h) - 14 * w, -35 * o.mu, 35 * o.mu) * dt; h += w * dt; t += dt; v = Math.hypot(vx, vy);
      var iste = Math.hypot(dx, dy); if (iste > 0.05) wd = Math.atan2(dy, dx); else if (v > 0.05) wd = Math.atan2(vy, vx); var hedef = !o.fren && v > iste ? v : kay ? iste : v; ws += (hedef - ws) * 0.03;
      if (hal === "git" && s >= P.S - 0.03 && v < 0.03) { hal = "dur"; dur = { x: x, y: y }; } else if (hal === "dur") { bekle += dt; if (bekle > 0.5) hal = "it"; }
      if (sy - P.ky >= P.kizak.yol) bitti = "itti"; else if (takili > 1.6) bitti = "itemedi"; else if (hal === "it" && y > sy - yari) bitti = "kacirdi"; else if (t > 3 && s < 0.03) bitti = "kalkamadi"; else if (t > 11) bitti = "sure";
      if (n++ % 16 === 0 || bitti) kare.push([x, y, h, ws, wd, sy, kay && v > 0.1 ? 1 : 0, hal === "it" ? 1 : 0]);
    }
    return { kare: kare, t: t, son: bitti, itti: bitti === "itti", it: it, viraj: viraj, sapma: sapma, tasma: dur ? Math.max(0, dur.y - P.son[1]) : null, dur: dur, carpti: carpti };
  }

  return { G: G, R: R, KAYAN: KAYAN, kis: kis, aci: aci, tutus: tutus, motor: motor, itme: itme, frenYolu: frenYolu, TUR: TUR, Dur: Dur, TEKER: TEKER, KG: KG, ORAN: ORAN, RAKIP: RAKIP, ceker: ceker, kazanan: kazanan, Halat: Halat, P: P, yol: yol, kosu: kosu };
})();
if (typeof module === "object" && module.exports) module.exports = HESAP;
