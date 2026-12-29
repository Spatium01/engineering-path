/* Otonom kur: komut zamanlayıcısı, robot ve FUEL. DOM'suz; tarayıcıda ve node'da çalışır. Birimler SI.
   Komutlar WPILib'deki gibi 20 ms'de bir döner. Saha ölçüleri sim/saha/parkur.js ile aynıdır (2026 REBUILT). Örnek değerler ORNEK altında. */
var HESAP = (function () {
  "use strict";
  var DT = 0.02, SURE = 20, PI = Math.PI;
  var EN = 16.54, BOY = 8.07, HX = 4.626, HY = 4.035, BY = 0.165, RAMPA = 0.564, TEPE = 0.06, KEN = 0.597, DIS = 2.45, AYAK = 0.12, YARI = 0.43, CIZGI = 4.03, ORTA = EN / 2;
  var ORNEK = { v: 3.4, a: 3.8, bump: 2.1, w: 6, kap: 10, kol: 0.7, devir: 1.3, aralik: 0.17, enYakin: 1.3, enUzak: 4.2, agiz: 0.45, etiket: 0.4, onu: 4 };
  /* HUB, iki TRENCH ayağı, TOWER: 56,1 cm'lik robot 56,5 cm'deki TRENCH kolunun altından geçer */
  var KUTU = [[HX - KEN, HY - KEN, HX + KEN, HY + KEN], [HX - KEN, HY - DIS - AYAK, HX + KEN, HY - DIS], [HX - KEN, HY + DIS, HX + KEN, HY + DIS + AYAK], [-1, 3.15, 1.05, 4.35]];
  /* sub: istediği alt sistem; son: kendi biter mi; sens: Sensör parçası takılınca onu bitiren ölçüm */
  var KOMUT = {
    sur: { ad: "Sür", sub: "surus", son: 1, sens: "dolu" }, don: { ad: "Dön", sub: "surus", son: 1 }, nisan: { ad: "Nişan al", sub: "surus", son: 1 },
    kol: { ad: "Kol", sub: "toplayici", son: 1 }, topla: { ad: "Topla", sub: "toplayici", sens: "dolu" },
    hizlan: { ad: "Hızlan", sub: "atici", son: 1 }, at: { ad: "At", sub: "atici", sens: "bos" },
    etiket: { ad: "Etikete bak", sub: "kamera", son: 1 }, bekle: { ad: "Bekle", sub: null, son: 1, sens: "yol" }
  };
  function kis(v, a, b) { return v < a ? a : v > b ? b : v; }
  function aci(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }
  function yer(x, y) { var d = Math.abs(x - HX), e = Math.abs(y - HY); return d > RAMPA || e < KEN || e > DIS ? 0 : d < TEPE ? BY : BY * (RAMPA - d) / (RAMPA - TEPE); }
  function rng(s) { s = (s * 7919 + 13) % 2147483647; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

  /* ===== Koşunun şartları: 0 sapmasız koşu, 1-5 beş koşu. Aynı görevde aynı beş şart gelir; farkı program yaratır. ===== */
  function sart(g, no) {
    var r = rng(no * 31 + (g.tohum || 1) * 97), f = function (a) { return no ? (r() * 2 - 1) * a : 0; }, y = r() * 2 * PI, o = { no: no, r: r, v: 1 + f(0.06), aralik: 1 + f(0.12), yon: no ? y : 0.9, kay: no ? 0.75 + r() * 0.5 : 1, gecik: f(0.6), yayil: no ? 0.09 : 0, saci: no ? 0.06 : 0, bozuk: false };
    if (g.sart) g.sart(o, no); return o;
  }

  /* ===== Yol: iki nokta ve ortasından eğme ===== */
  function yol(a, n) {
    var eg = n.eg || 0, dx = n.x - a[0], dy = n.y - a[1], l = Math.hypot(dx, dy) || 1e-6, kx = (a[0] + n.x) / 2 - dy / l * eg * 2, ky = (a[1] + n.y) / 2 + dx / l * eg * 2, p = [], u = 0, i, q, e;
    for (i = 0; i <= 48; i++) { var k = i / 48, m = 1 - k; q = [m * m * a[0] + 2 * m * k * kx + k * k * n.x, m * m * a[1] + 2 * m * k * ky + k * k * n.y]; if (e) u += Math.hypot(q[0] - e[0], q[1] - e[1]); p.push([q[0], q[1], u]); e = q; } p.boy = u; return p;
  }
  function yolda(p, s) { var a = 0, b = p.length - 1, m; s = kis(s, 0, p.boy); while (b - a > 1) { m = (a + b) >> 1; if (p[m][2] <= s) a = m; else b = m; } var u = (s - p[a][2]) / (p[b][2] - p[a][2] || 1); return [p[a][0] + (p[b][0] - p[a][0]) * u, p[a][1] + (p[b][1] - p[a][1]) * u, Math.atan2(p[b][1] - p[a][1], p[b][0] - p[a][0])]; }

  /* ===== FUEL'in izi: [t, tip, ...]. Aynı kayıt hem koşuda hem geri sarmada okunur. ===== */
  function topYeri(q, t) { /* {d: yer|robot|hava|hub, x, y, z, u} */
    var a = q.iz, i = a.length - 1, k; while (i > 0 && a[i][0] > t) i--; k = a[i]; var u = t - k[0];
    if (k[1] === "kay") { var f = kis(u / k[6], 0, 1); f = 1 - (1 - f) * (1 - f); return { d: "yer", x: k[2] + (k[4] - k[2]) * f, y: k[3] + (k[5] - k[3]) * f, z: 0.075, u: u }; }
    if (k[1] === "hava") return { d: "hava", x: k[2] + k[5] * u, y: k[3] + k[6] * u, z: k[4] + k[7] * u - 4.905 * u * u, u: u };
    return { d: k[1], x: k[2], y: k[3], z: 0.075, u: u };
  }

  /* ===== Dünya ===== */
  function Dunya(g, no) {
    var s = sart(g, no), b = s.basla || g.basla, self = this; this.g = g; this.s = s; this.t = 0; this.x = b[0]; this.y = b[1]; this.h = b[2]; this.ex = s.ex || 0; this.ey = s.ey || 0; /* gerçek = tahmin + hata */ this.acildi = null;
    this.v = 0; this.vy = [0, 0]; this.kol = 1; this.devir = 0; this.sonAt = -9; this.sonAl = -9; this.olay = []; this.kare = []; this.puan = []; this.atilan = []; this.sahip = {}; this.suren = 0; this.don = 0;
    var yn = (g.top || []).slice(); if (s.top) yn = s.top(yn); this.top = yn.map(function (p) { return { iz: [[0, "yer", p[0] + (s.r() - 0.5) * 2 * s.saci, p[1] + (s.r() - 0.5) * 2 * s.saci]], yerde: true }; });
    this.n = s.yuk != null ? s.yuk : g.yuk == null ? 8 : g.yuk; for (var i = 0; i < this.n; i++) this.top.push({ iz: [[0, "robot", 0, 0]], ic: true }); this.toplanan = 0;
    var or = s.ortak || g.ortak; this.ortak = or ? function (t) { return ortakYeri(or, t - self.s.gecik); } : null;
  }
  function ortakYeri(k, t) { var i = 0; if (t <= k[0][0]) return k[0].slice(1); while (i < k.length - 1 && k[i + 1][0] <= t) i++; if (i === k.length - 1) return k[i].slice(1); var a = k[i], b = k[i + 1], u = (t - a[0]) / (b[0] - a[0]); u = u * u * (3 - 2 * u); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + aci(b[3] - a[3]) * u]; }
  Dunya.prototype.yaz = function (tip, id) { var o = this.olay[this.olay.length - 1]; if (!this.olay.some(function (e) { return e.tip === tip && e.id === id; })) this.olay.push({ t: this.t, tip: tip, id: id }); return o; };
  /* Robot (x, y, h) yerine sığar mı? Sığmazsa neye çarptığı. */
  Dunya.prototype.engel = function (x, y, h) {
    var c = Math.cos(h), s = Math.sin(h), e = YARI * (Math.abs(c) + Math.abs(s)), i, o;
    if (x < e || y < e || y > BOY - e) return "duvar";
    for (i = 0; i < KUTU.length; i++) { var k = KUTU[i], hx = (k[2] - k[0]) / 2, hy = (k[3] - k[1]) / 2, dx = x - k[0] - hx, dy = y - k[1] - hy; if ([[1, 0], [0, 1], [c, s], [-s, c]].every(function (a, j) { return (j < 2 ? e : YARI) + hx * Math.abs(a[0]) + hy * Math.abs(a[1]) > Math.abs(dx * a[0] + dy * a[1]); })) return i ? "duvar" : "hub"; }
    if (this.kol < 0.6) for (i = -1; i < 2; i += 2) if (yer(x + 0.6 * c - i * 0.27 * s, y + 0.6 * s + i * 0.27 * c) > 0.03) return "kol";
    if (this.ortak) { o = this.ortak(this.t); if (Math.hypot(o[0] - x, o[1] - y) < 0.98) return "ortak"; }
    return null;
  };
  /* atıcı kapağı TRENCH'in önünde ve altında iniktir; inikken atış yapılmaz */
  function kapakInik(x, y) { return Math.abs(y - HY) > DIS && Math.abs(x - HX) < 1.2; }
  Dunya.prototype.git = function (dx, dy, dh, id) { /* tahmini (dx, dy) ilerletir; kayma gerçeği tahminden ayırır. Dönüş: yol açık mı */
    var l = Math.hypot(dx, dy), h = this.h + dh, s = this.s, kx = 0, ky = 0, v = l / DT, b = yer(this.x, this.y);
    if (l) { var k = (this.g.kayma || 0.12) * s.kay * (b > 0.01 ? 0.32 * v * v / 4 : 0.02) * l * (b > 0.01 ? 1 : v / 3); kx = Math.cos(s.yon) * k; ky = Math.sin(s.yon) * k; }
    var once = this.engel(this.x, this.y, this.h), e = this.engel(this.x + dx + kx, this.y + dy + ky, h);
    if (e && once && e === "ortak") { var o = this.ortak(this.t); if (Math.hypot(o[0] - this.x - dx, o[1] - this.y - dy) > Math.hypot(o[0] - this.x, o[1] - this.y)) e = null; } /* uzaklaşmak serbest */
    if (e) { this.yaz(e, id); this.v = 0; return false; }
    this.x += dx + kx; this.y += dy + ky; this.ex += kx; this.ey += ky; this.h = h; this.v = v; this.vy = l ? [dx / l, dy / l] : this.vy; return true;
  };
  Dunya.prototype.olc = function (ad) { /* sensörler */
    if (ad === "yol") { if (!this.ortak) return true; var o = this.ortak(this.t), dx = o[0] - this.x, dy = o[1] - this.y, c = Math.cos(this.h), s = Math.sin(this.h), lx = dx * c + dy * s, ly = -dx * s + dy * c; return !(lx > 0 && lx < ORNEK.onu && Math.abs(ly) < 1.05); }
    if (this.s.bozuk) return false; return ad === "dolu" ? this.n >= ORNEK.kap : this.n === 0;
  };
  Dunya.prototype.gorur = function () { var dx = HX - this.x, dy = HY - this.y, d = Math.hypot(dx, dy); return d > 0.9 && d < 5 && Math.abs(aci(Math.atan2(dy, dx) - this.h)) < 0.6; };
  Dunya.prototype.ates = function (id) {
    if (!this.n || this.t - this.sonAt < ORNEK.aralik * this.s.aralik) return; if (this.x > HX - 0.2 || kapakInik(this.x, this.y)) { this.yaz("bolge", id); return; }
    var q = this.top.filter(function (a) { return a.ic; })[0], ux = HX - (this.x - this.ex), uy = HY - (this.y - this.ey), d = Math.hypot(ux, uy), r = this.s.r, R = Math.max(0.5, kis(d, ORNEK.enYakin, ORNEK.enUzak) * this.devir * this.devir);
    var Lx = this.x + R * Math.cos(this.h) + (r() + r() - 1) * this.s.yayil * d / 2, Ly = this.y + R * Math.sin(this.h) + (r() + r() - 1) * this.s.yayil * d / 2, m = Math.hypot(Lx - HX, Ly - HY), T = 0.5 + 0.1 * R;
    var co = Math.cos(this.h), si = Math.sin(this.h), y = this.atilan.length % 2 ? 0.08 : -0.08, x0 = this.x - 0.235 * co - y * si, y0 = this.y - 0.235 * si + y * co, z0 = 0.5475 + yer(this.x, this.y), vx = (Lx - x0) / T, vy = (Ly - y0) / T, vz = (1.83 - z0) / T + 4.905 * T, t = this.t;
    q.ic = false; this.n--; this.sonAt = t; q.iz.push([t, "hava", x0, y0, z0, vx, vy, vz]);
    var ok = m < ORNEK.agiz, tip = ok ? null : this.devir < 0.97 ? "devir" : Math.abs(aci(Math.atan2(uy, ux) - this.h)) > 0.05 ? "yon" : d > ORNEK.enUzak || d < ORNEK.enYakin ? "menzil" : "kayma"; this.atilan.push({ t: t, ok: ok, tip: tip, id: id });
    if (ok) { if (t + T <= SURE) this.puan.push(t + T); q.iz.push([t + T, "hub", HX, HY]); var a = (r() - 0.5) * 1.4; q.iz.push([t + T + 0.9, "kay", HX + KEN + 0.1, HY + a * 0.4, HX + KEN + 1.2 + r() * 0.8, HY + a * 1.6, 1.1]); }
    else { this.yaz(tip, id); var T2 = (vz + Math.sqrt(vz * vz + 19.62 * (z0 - 0.075))) / 9.81, X = x0 + vx * T2, Y = y0 + vy * T2, w = Math.atan2(Y - HY, X - HX); if (Math.max(Math.abs(X - HX), Math.abs(Y - HY)) < 0.75) { T2 = T + 0.1; X = HX + Math.cos(w) * 0.95; Y = HY + Math.sin(w) * 0.95; q.iz[q.iz.length - 1][5] = (X - x0) / T2; q.iz[q.iz.length - 1][6] = (Y - y0) / T2; } q.iz.push([t + T2, "kay", kis(X, 0.1, 10), kis(Y, 0.1, BOY - 0.1), kis(X + Math.cos(w) * 0.6, 0.1, 10), kis(Y + Math.sin(w) * 0.6, 0.1, BOY - 0.1), 0.9]); }
    q.yerde = true;
  };
  Dunya.prototype.toplar = function (don) { /* merdane dönüyor ve kol indiyse alır, yoksa tampon iter */
    var c = Math.cos(this.h), s = Math.sin(this.h), self = this, Y = YARI + 0.07; this.top.forEach(function (q) { if (q.ic || !q.yerde) return; var p = topYeri(q, self.t); if (p.d !== "yer") return; var dx = p.x - self.x, dy = p.y - self.y; if (Math.abs(dx) > 1 || Math.abs(dy) > 1) return; var lx = dx * c + dy * s, ly = -dx * s + dy * c;
      if (don && self.kol < 0.15 && self.n < ORNEK.kap && lx > 0.38 && lx < 0.68 && Math.abs(ly) < 0.33) { if (self.t - self.sonAl < 0.07) return; self.sonAl = self.t; q.ic = true; q.iz.push([self.t, "robot", p.x, p.y]); self.n++; self.toplanan++; return; }
      if (Math.abs(lx) < Y && Math.abs(ly) < Y) { if (Y - Math.abs(lx) < Y - Math.abs(ly)) lx = lx < 0 ? -Y : Y; else ly = ly < 0 ? -Y : Y; q.iz.push([self.t, "yer", kis(self.x + lx * c - ly * s, 0.08, 10), kis(self.y + lx * s + ly * c, 0.08, BOY - 0.08)]); } });
  };

  /* ===== Komutlar: her biri başlar, her 20 ms döner, "bitti" der ===== */
  function donus(w, hedef) { var f = aci(hedef - w.h), a = w.don, k = kis(Math.sign(f) * Math.min(ORNEK.w, Math.sqrt(2 * 20 * Math.abs(f)), Math.abs(f) * 14), a - 26 * DT, a + 26 * DT); w.don = k; return k * DT; }
  function hubYon(w) { return Math.atan2(HY - w.y + w.ey, HX - w.x + w.ex); }
  var IS = {
    sur: { basla: function (c, w, n) { c.p = yol([w.x - w.ex, w.y - w.ey], n); c.s = 0; c.v = 0; }, adim: function (c, w, n) {
      var hz = n.hiz || 1, tav = ORNEK.v * hz * w.s.v, kal = c.p.boy - c.s; if (yer(w.x, w.y) > 0.01 || yer(w.x + w.vy[0] * 0.5, w.y + w.vy[1] * 0.5) > 0.01) tav = Math.min(tav, ORNEK.bump * hz); c.v = Math.min(c.v + ORNEK.a * w.s.v * DT, Math.max(tav, c.v - 6 * DT), Math.sqrt(2 * ORNEK.a * kal) + 0.02);
      var a = Math.min(c.s + c.v * DT, c.p.boy), q = yolda(c.p, a), hd = n.yon != null ? n.yon : c.p.boy > 0.25 ? yolda(c.p, Math.min(a + 0.1, c.p.boy - 0.02))[2] : w.h, dh = donus(w, hd), ok = w.git(q[0] - (w.x - w.ex), q[1] - (w.y - w.ey), dh, n.id); if (ok) c.s = a; else { c.v = 0; w.don = 0; }
      return kal < 0.004 && Math.abs(aci(hd - w.h)) < 0.04; } },
    don: { adim: function (c, w, n) { var d = donus(w, n.yon || 0); if (!w.git(0, 0, d, n.id)) w.don = 0; return Math.abs(aci((n.yon || 0) - w.h)) < 0.015; } },
    nisan: { adim: function (c, w, n) { var d = donus(w, hubYon(w)); if (!w.git(0, 0, d, n.id)) w.don = 0; return Math.abs(aci(hubYon(w) - w.h)) < 0.012; } },
    kol: { adim: function (c, w, n) { var h = n.asagi ? 0 : 1; w.kol += kis(h - w.kol, -DT / ORNEK.kol, DT / ORNEK.kol); return Math.abs(w.kol - h) < 1e-6; } },
    topla: { adim: function (c, w, n) { w.merdane = true; if (w.kol > 0.15) w.yaz("kolyukari", n.id); return false; } },
    hizlan: { adim: function (c, w) { w.devir = Math.min(1, w.devir + DT / ORNEK.devir); return w.devir >= 1; } },
    at: { adim: function (c, w, n) { if (!w.n && !w.atilan.length) w.yaz("bosat", n.id); w.ates(n.id); return false; } },
    etiket: { adim: function (c, w, n) { c.u = w.gorur() && !w.s.kor ? (c.u || 0) + DT : 0; if (c.u < 1e-9) w.yaz("gormedi", n.id); if (c.u < ORNEK.etiket) return false; w.ex *= 0.06; w.ey *= 0.06; return true; } },
    bekle: { adim: function (c, w, n) { c.u = c.u == null ? 0 : c.u + DT; return !n.sens && c.u >= (n.sn || 1) - 1e-9; } }
  };

  /* ===== Program ağacı: komut ya da grup {k: ayni|yaris|kosul|tekrar, kol: [sıra, sıra]}. Her düğümde sure (en çok sn), komutta sens olabilir. =====
     Koşu, aynı biçimde bir iz ağacı bırakır: {id, t0, t1, son, kol: [[iz]], tur: [[iz]]}. Şerit bunu çizer. */
  function sira(liste, w) { var i = -1, c = null, iz = []; return { iz: iz, adim: function () { for (;;) { if (!c) { if (++i >= liste.length) return true; c = baslat(liste[i], w); iz.push(c.iz); } if (!c.adim()) return false; c = null; } }, kes: function (n) { if (c) c.kes(n); c = null; i = liste.length; } }; }
  function baslat(n, w) {
    var iz = { id: n.id, k: n.k, t0: w.t, t1: null, son: null }, K = KOMUT[n.k], c, kol, r = { iz: iz };
    function bit(son) { if (iz.t1 != null) return; iz.t1 = w.t; iz.son = son; if (K && K.sub && w.sahip[K.sub] === r) w.sahip[K.sub] = null; }
    if (K) { c = {}; if (K.sub) { if (w.sahip[K.sub]) { w.sahip[K.sub].kes("cakisma"); w.yaz("cakisma", n.id); } w.sahip[K.sub] = r; } if (IS[n.k].basla) IS[n.k].basla(c, w, n); }
    else if (n.k === "tekrar") { iz.tur = []; kol = sira(n.kol[0], w); iz.tur.push(kol.iz); }
    else if (n.k === "kosul") { iz.dal = w.olc("bos") ? 1 : 0; iz.kol = [[], []]; kol = sira(n.kol[iz.dal], w); iz.kol[iz.dal] = kol.iz; }
    else { kol = n.kol.map(function (l) { return sira(l, w); }); iz.kol = kol.map(function (q) { return q.iz; }); iz.bit = kol.map(function () { return false; }); }
    r.kes = function (son) { if (iz.t1 != null) return; if (kol) [].concat(kol).forEach(function (q) { q.kes(son); }); bit(son); };
    r.adim = function () {
      if (iz.t1 != null) return true; var u = w.t - iz.t0, s = false;
      if (n.sure && u >= n.sure - 1e-9) { r.kes("sure"); return true; }
      if (n.sens && K && K.sens && u > 0 && w.olc(K.sens)) { r.kes("sensor"); return true; }
      if (K) s = IS[n.k].adim(c, w, n);
      else if (n.k === "tekrar") { if (!n.kol[0].length) s = true; else if (kol.adim()) { kol = sira(n.kol[0], w); iz.tur.push(kol.iz); } }
      else if (n.k === "kosul") s = kol.adim();
      else { kol.forEach(function (q, i) { if (!iz.bit[i] && q.adim()) iz.bit[i] = true; }); s = n.k === "yaris" ? iz.bit.some(Boolean) : iz.bit.every(Boolean); if (s && n.k === "yaris") kol.forEach(function (q) { q.kes("yaris"); }); }
      if (s) { bit("bitti"); return true; } return false;
    };
    return r;
  }
  /* prog: sıra (liste). Dönüş: kareler, izler, toplar, olaylar, puan */
  function kos(prog, g, no) {
    var w = new Dunya(g, no || 0), s = sira(prog, w), bitti = null, i, N = Math.round(SURE / DT);
    for (i = 0; i <= N; i++) {
      w.t = i * DT; w.merdane = false; var px = w.x, py = w.y; if (bitti == null && s.adim()) bitti = w.t;
      if (!w.sahip.surus) { w.don = 0; if (w.v > 0.05 && px === w.x && py === w.y) { var v = Math.max(0, w.v - 7 * DT); w.git(w.vy[0] * v * DT, w.vy[1] * v * DT, 0, null); w.v = v; } else if (px === w.x && py === w.y) w.v = 0; }
      if (w.devir > 0 && w.devir < 1 && !w.sahip.atici) w.devir = Math.max(0, w.devir - DT * 0.5);
      w.toplar(w.merdane); var o = w.ortak ? w.ortak(w.t) : null;
      if (o && w.acildi == null && !w.olc("yol")) w.kapali = true; else if (w.kapali && w.acildi == null) w.acildi = w.t; /* yolun açıldığı an */
      w.kare.push([w.x, w.y, w.h, w.x - w.ex, w.y - w.ey, w.n, w.kol, w.devir, w.v, (w.sahip.surus ? 1 : 0) | (w.merdane ? 2 : 0) | (w.sahip.atici ? 4 : 0) | (w.sahip.kamera ? 8 : 0), yer(w.x, w.y)]);
    }
    s.kes("son"); w.puan.sort(function (a, b) { return a - b; });
    return { no: no || 0, iz: s.iz, kare: w.kare, top: w.top, olay: w.olay, puan: w.puan.length, puanT: w.puan, atilan: w.atilan, toplanan: w.toplanan, n: w.n, bitti: bitti, x: w.x, y: w.y, h: w.h, hata: Math.hypot(w.ex, w.ey), ortak: w.ortak, acildi: w.acildi, sart: w.s };
  }
  function yapraklar(iz, f) { (iz || []).forEach(function (q) { if (!q.kol && !q.tur) f(q); else (q.kol || q.tur).forEach(function (l) { yapraklar(l, f); }); }); }
  function calisan(k, t) { var a = []; yapraklar(k.iz, function (q) { if (q.t0 <= t && t < q.t1) a.push(q); }); return a; }

  return { DT: DT, SURE: SURE, EN: EN, BOY: BOY, HX: HX, HY: HY, BY: BY, RAMPA: RAMPA, TEPE: TEPE, KEN: KEN, DIS: DIS, YARI: YARI, CIZGI: CIZGI, ORTA: ORTA, KUTU: KUTU, kapakInik: kapakInik, ORNEK: ORNEK, KOMUT: KOMUT, kis: kis, aci: aci, yer: yer, yol: yol, topYeri: topYeri, ortakYeri: ortakYeri, kos: kos, yapraklar: yapraklar, calisan: calisan };
})();
if (typeof module !== "undefined") module.exports = HESAP;
