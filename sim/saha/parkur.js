/* Saha, parkurlar, FUEL ve örnek sürücü. Koordinat: x kırmızı duvardan karşıya (16,54 m), y sahanın eni (8,07 m). */
var PARKUR = (function () {
  "use strict";
  var H = typeof HESAP !== "undefined" ? HESAP : require("./hesap.js"), kis = H.kis, PI = Math.PI;
  var EN = 16.54, BOY = 8.07, HX = 4.626, HY = 4.035, BY = 0.165, RAMPA = 0.564, TEPE = 0.06, KEN = 0.597, DIS = 2.45, AYAK = 0.12;
  /* katı kutular [x0, y0, x1, y1]: iki HUB, dört TRENCH ayağı, TOWER. Şasi altı 4 cm iken robot 56,1 cm'dir ve 56,5 cm'lik TRENCH kolunun altından geçer; KOL yüksek şasiyi durdurur */
  var KUTU = [], KOL = [];
  [HX, EN - HX].forEach(function (x) { KUTU.push([x - KEN, HY - KEN, x + KEN, HY + KEN], [x - KEN, HY - DIS - AYAK, x + KEN, HY - DIS], [x - KEN, HY + DIS, x + KEN, HY + DIS + AYAK]); KOL.push([x - KEN, -1, x + KEN, HY - DIS], [x - KEN, HY + DIS, x + KEN, BOY + 1]); });
  KUTU.push([-1, 3.15, 1.05, 4.35], [EN - 1.05, BOY - 4.35, EN + 1, BOY - 3.15]);
  /* atıcı kapağı TRENCH'in önünde ve altında iniktir; inikken atış yapılmaz */
  function kapakInik(b) { return Math.abs(b.y - HY) > DIS && Math.min(Math.abs(b.x - HX), Math.abs(b.x - EN + HX)) < 1.2; }
  function yer(x, y) { var d = Math.min(Math.abs(x - HX), Math.abs(x - EN + HX)), e = Math.abs(y - HY); return d > RAMPA || e < KEN || e > DIS ? 0 : d < TEPE ? BY : BY * (RAMPA - d) / (RAMPA - TEPE); }

  /* kapı: [x0, y0, x1, y1] doğru parçası; robotun merkezi sırayla geçer. Son kapı bitiştir. */
  var M = EN / 2, DIREK = [1.7, 3.25, 4.8, 6.35].map(function (y, i) { return [M + (i % 2 ? -0.3 : 0.3), BOY - y]; });
  var slalom = DIREK.map(function (d, i) { return i % 2 ? [d[0], d[1], d[0] + 1.9, d[1]] : [d[0] - 1.9, d[1], d[0], d[1]]; }), geri = slalom.slice(0, 3).reverse();
  var a1 = [7.2, BOY - 1.45, 10.4, BOY - 1.45], a2 = [7.2, 1.45, 10.4, 1.45];
  var DORT = ["oran", "amper", "kg", "mu"]; /* ayar: masada görünen ayarlar, sec: ilk açılan */
  var LISTE = {
    kalkis: { ad: "Mekik", is: "Çizgiye git, dön, tekrarla.", basla: [8.8, BOY - 0.75, -PI / 2], kapi: [a2, a1, a2, a1, a2], yon: 0, dar: -PI / 2 },
    slalom: { ad: "Slalom", is: "Direklerin arasından iki kez gidip dön.", basla: [M, BOY - 0.7, -PI / 2], kapi: slalom.concat(geri, slalom.slice(1), geri), direk: DIREK, yon: 0, dar: -PI / 2, burun: 1 },
    tur: { ad: "Tur", is: "Orta sahada iki tur at.", basla: [6.3, BOY - 4.6, -PI / 2], kapi: (function () { var t = [[4, 2.1, 7, 2.1], [M, -1, M, 2.1], [9.54, 4, 13, 4], [M, 5.97, M, BOY + 1], [4, 4.4, 7, 4.4]]; return t.concat(t); })(), direk: [[7, 2.1], [9.54, 2.1], [9.54, 5.97], [7, 5.97]], yon: 0, dar: -PI / 2, burun: 1 },
    topla: { ad: "Topla ve at", is: "30 sn'de HUB'a en çok FUEL.", basla: [2.7, 2.2, 0], kapi: [], sure: 30, yon: 0, dar: 0, burun: 1, at: 1, top: toplar, dolu: 8, ayar: DORT.concat("devir", "aci"), sec: "devir" },
    tasi: { ad: "Taşı", is: "40 FUEL'i sarı alana taşı.", basla: [M, 5.6, -PI / 2], kapi: [], bant: [5.3, 6.5, 11.24, BOY], hedef: 40, top: yigin, dolu: 0, yon: 0, dar: -PI / 2, burun: 1, ayar: DORT.concat("alici"), sec: "alici" },
    bump: { ad: "BUMP", is: "HUB'ın çevresinde üç tur: altı BUMP geçişi.", basla: [6.7, HY + 1.52, 0], kapi: (function () { var t = [[HX, HY + KEN, HX, HY + DIS], [1.1, HY, HX - KEN, HY], [HX, HY - DIS, HX, HY - KEN], [HX + KEN, HY, 7.6, HY]]; return t.concat(t, t); })(), sase: 1, yakin: 1, yon: 0, dar: 0, ayar: DORT.concat("aciklik"), sec: "aciklik" },
    yorgun: { ad: "Yorgun akü", is: "Akü %10 dolu. 45 sn'de en çok kapı.", basla: [M, 1.4, PI / 2], kapi: (function () { var t = [], o = [M, HY - 1.25, M, HY + 1.25], i; for (i = 0; i < 40; i++) t.push(o, [HX + KEN, HY, 7, HY], o, [9.54, HY, EN - HX - KEN, HY]); return t; })(), direk: [[7, HY], [9.54, HY]], sure: 45, sarj: 0.1, yon: 0, dar: -PI / 2, burun: 1, sec: "amper" },
    durma: { ad: "Durmadan at", is: "20 sn. Atıcı yalnız robot giderken çalışır.", basla: [2.5, 1.1, PI / 2], kapi: [], sure: 20, yon: 0, dar: 0, burun: 1, at: 1, git: 1, top: toplar, dolu: 20, ayar: ["oran", "amper", "kg", "devir", "aci", "pay"], sec: "pay" }
  };

  function rng(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function toplar() { /* 24 FUEL duvar dibinde, 40 FUEL orta sahada; her denemede aynı yerde */
    var r = rng(2027), t = [], i; for (i = 0; i < 24; i++) t.push([0.45 + (i % 4) * 0.17 + r() * 0.03, 5.45 + Math.floor(i / 4) * 0.17 + r() * 0.03]); for (i = 0; i < 40; i++) t.push([6.3 + r() * 2.6, 0.6 + r() * 6.9]);
    return t.map(function (p) { return { d: "yer", x: p[0], y: p[1], z: 0.075, vx: 0, vy: 0, vz: 0, t: 0 }; });
  }

  function yigin() { /* 52 FUEL sahanın bir yanında */
    var r = rng(1709), t = [], i; for (i = 0; i < 52; i++) t.push({ d: "yer", x: 5.75 + (i % 13) * 0.42 + (r() - 0.5) * 0.2, y: 0.5 + Math.floor(i / 13) * 0.5 + (r() - 0.5) * 0.2, z: 0.075, vx: 0, vy: 0, vz: 0, t: 0 }); return t;
  }

  /* ===== Tek deneme ===== */
  function Deneme(id, c) {
    var P = LISTE[id], b = H.robot(Object.assign({}, c), P.basla[0], P.basla[1], P.basla[2]); this.id = id; this.P = P; this.b = b; this.t = 0; this.kapi = 0; this.ceza = 0; this.bitti = false; this.yurur = false; this.puan = 0; this.atilan = 0; this.kayit = []; this.atis = []; this.r = rng(77);
    this.o = { kayma: 0, kesik: 0, tavan: 0, enV: 13, enHiz: 0, enAmper: 0 }; this.direk = (P.direk || []).map(function () { return 0; }); this.vurus = -9; this.artik = 0; this.kayitT = 0; this.gecis = []; this.son = -1; this.kap = H.hazne(c); this.devir = c.devir; this.sayac = 0;
    this.top = P.top ? P.top() : []; b.n = Math.min(P.dolu || 0, this.kap); for (var i = 0; i < b.n; i++) this.top.push({ d: "robot", x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0 });
    this.al = c.alici; if (P.sarj) { b.sarj = P.sarj; b.V = H.bos(P.sarj); } if (P.sase) { b.sase = true; b.p = b.r = b.vp = b.vr = 0; this.duz = P.basla; this.kurtar = 0; } this.devrilme = 0; this.oturma = 0;
  }
  Deneme.prototype.carp = function (nx, ny, g) { var b = this.b, v = b.vx * nx + b.vy * ny; b.x += nx * g; b.y += ny * g; if (v < 0) { b.vx -= nx * v * 1.12; b.vy -= ny * v * 1.12; if (v < -1.2 && this.t - this.vurus > 0.8) { this.vurus = this.t; if (!this.P.sure && !this.P.hedef) this.ceza += 1; this.olay = "carp"; } } };
  Deneme.prototype.kati = function () {
    var b = this.b, c = Math.cos(b.h), s = Math.sin(b.h), e = H.YARI * (Math.abs(c) + Math.abs(s)), self = this;
    if (b.x < e) this.carp(1, 0, e - b.x); if (b.x > EN - e) this.carp(-1, 0, b.x - EN + e); if (b.y < e) this.carp(0, 1, e - b.y); if (b.y > BOY - e) this.carp(0, -1, b.y - BOY + e);
    (this.P.sase && b.c.aciklik > 4 ? KUTU.concat(KOL) : KUTU).forEach(function (k) { /* dönük kare ile düz kutu: en az itme ekseni */
      var hx = (k[2] - k[0]) / 2, hy = (k[3] - k[1]) / 2, dx = b.x - k[0] - hx, dy = b.y - k[1] - hy; if (Math.abs(dx) > hx + 0.62 || Math.abs(dy) > hy + 0.62) return;
      var en = 9, n; [[1, 0], [0, 1], [c, s], [-s, c]].forEach(function (a, i) { var d = dx * a[0] + dy * a[1], g = (i < 2 ? e : H.YARI) + hx * Math.abs(a[0]) + hy * Math.abs(a[1]) - Math.abs(d); if (g < en) { en = g; n = d < 0 ? [-a[0], -a[1]] : a; } }); if (en > 0) self.carp(n[0], n[1], en);
    });
    (this.P.direk || []).forEach(function (d, i) { if (self.direk[i]) return; var dx = d[0] - b.x, dy = d[1] - b.y, lx = dx * c + dy * s, ly = -dx * s + dy * c; if (Math.abs(lx) < H.YARI + 0.03 && Math.abs(ly) < H.YARI + 0.03) { self.direk[i] = self.t + 0.001; self.yat = self.yat || []; self.yat[i] = Math.atan2(b.vy, b.vx); self.ceza += 1; if (self.P.sure && self.puan) self.puan--; self.olay = "direk"; } });
  };
  /* giris: {x, y} saha yönünde istek (boyu en çok 1), bas: burun yönü (yoksa null), at: ateş */
  Deneme.prototype.adim = function (dt, g) {
    if (this.bitti) return; if (!this.yurur) { if (Math.hypot(g.x, g.y) < 0.15 && !g.at && g.bas == null) return; this.yurur = true; this.ilk = [this.b.x, this.b.y]; this.hedef = this.b.h; }
    var b = this.b, D = 1 / 2400, v = H.tavan(b.c), P = this.P, n;
    var nisan = P.at && g.at, pay = P.git ? b.c.pay : 0, rx = HX - b.vx * pay - b.x, ry = HY - b.vy * pay - b.y;
    if (nisan) this.hedef = Math.atan2(ry, rx); else if (g.bas != null) this.hedef = g.bas; else if (P.burun && Math.hypot(g.x, g.y) > 0.3) this.hedef = Math.atan2(g.y, g.x);
    var it = { vx: g.x * v, vy: g.y * v, w: kis(H.aci(this.hedef - b.h) * 9 + (nisan && pay != null && P.git ? (b.vx * ry - b.vy * rx) / (rx * rx + ry * ry) : 0), -7.5, 7.5) }; /* giderken HUB'ın yönü de döner */
    for (this.artik += dt; this.artik >= D; this.artik -= D) {
      var x = b.x, y = b.y; H.adim(b, it, D, yer); if (this.sayac++ % 8 === 0) this.kati(); this.t += D; if (P.sase) this.govde(D);
      if (b.kayma > 0.6) this.o.kayma += D; if (b.kesik) this.o.kesik += D; if (b.hiz > v * 0.9) this.o.tavan += D; this.o.enV = Math.min(this.o.enV, b.V); this.o.enHiz = Math.max(this.o.enHiz, b.hiz); this.o.enAmper = Math.max(this.o.enAmper, b.cekilen);
      if (P.kapi.length && gec(P.kapi[this.kapi], x, y, b.x, b.y)) { this.gecis.push(this.t); this.olay = "kapi"; if (P.sarj) this.puan++; if (++this.kapi === P.kapi.length) return this.bit(); }
      if (P.sure && this.t >= P.sure || P.hedef && this.puan >= P.hedef) return this.bit(); if (this.t > 90) { this.yarim = true; return this.bit(); }
      if (this.t >= this.kayitT) { this.kayitT += 1 / 30; this.yaz(); }
    }
    if (this.top.length) { n = Math.ceil(dt * 120); for (var i = 0; i < n; i++) this.toplarAdim(dt / n, g); }
  };
  /* BUMP'ta devrilen ya da taban plakası üstünde kalan robot son düz yere konur: 2 s ceza */
  Deneme.prototype.govde = function (D) {
    var b = this.b; if (b.karin) this.oturma += D; this.kurtar = b.devrik || b.karin && b.hiz < 0.15 ? this.kurtar + D : 0;
    if (!b.devrik && !yer(b.x + 0.5, b.y) && !yer(b.x - 0.5, b.y) && Math.abs(b.p) + Math.abs(b.r) < 0.05 && Math.abs(b.x - HX) > 1.1) this.duz = [b.x, b.y, b.h];
    if (this.kurtar > 1.1) { this.ceza += 2; if (b.devrik) this.devrilme++; this.olay = b.devrik ? "devril" : "otur"; this.kurtar = 0; b.x = this.duz[0]; b.y = this.duz[1]; b.h = this.hedef = this.duz[2]; b.vx = b.vy = b.vz = b.w = b.p = b.r = b.vp = b.vr = b.z = b.Fx = b.Fy = 0; b.zc = null; b.devrik = b.karin = false; }
  };
  Deneme.prototype.yaz = function () { var b = this.b, k = function (q) { return Math.round(q * 1000) / 1000; }; this.kayit.push([k(b.x), k(b.y), k(b.h), k(b.z), k(b.hiz || 0), Math.round(b.cekilen || 0), k(Math.min(3, b.kayma)), this.puan, this.kapi, k(b.V)]); };
  Deneme.prototype.bit = function () { this.yaz(); this.bitti = true; this.sonuc = P_(this) ? this.puan : this.t + this.ceza; };
  function P_(d) { return !!d.P.sure; }
  function gec(k, x0, y0, x1, y1) { var ax = k[2] - k[0], ay = k[3] - k[1], c0 = ax * (y0 - k[1]) - ay * (x0 - k[0]), c1 = ax * (y1 - k[1]) - ay * (x1 - k[0]); if (c0 * c1 > 0 || c0 === c1) return false; var u = c0 / (c0 - c1), px = x0 + (x1 - x0) * u - k[0], py = y0 + (y1 - y0) * u - k[1], l = (px * ax + py * ay) / (ax * ax + ay * ay); return l >= 0 && l <= 1; }

  Deneme.prototype.bolge = function () { return this.b.x < HX - 0.2; };
  Deneme.prototype.toplarAdim = function (dt, g) {
    var b = this.b, c = Math.cos(b.h), s = Math.sin(b.h), T = this.top, self = this, i, j, q, Y = H.YARI + 0.07;
    /* atıcı teker: her top devri düşürür, motor geri toplar */
    this.devir += kis(b.c.devir - this.devir, -9999, (b.kesik ? 0 : 2600) * dt); b.ek = this.devir < b.c.devir - 5 ? 380 : 60;
    if (this.P.hedef) { /* toplayıcı merdanesi: her FUEL yavaşlatır, motor geri hızlandırır; hızlı oranın torku azdır. Kavramak için robottan 1,5 kat hızlı dönmeli (örnek) */
      if (!q0(this) && b.n < this.kap) this.itilen = (this.itilen || 0) + dt;
      this.al += (1 - this.al / b.c.alici) * 60 / b.c.alici * dt;
      if (b.y > 6.6 && b.n && this.t - this.son > 0.05) for (i = 0; i < T.length; i++) if (T[i].d === "robot") { q = T[i]; q.d = "yer"; q.tes = 1; q.z = 0.075; q.x = b.x + 0.62 * c - (this.r() - 0.5) * 0.5 * s; q.y = Math.min(BOY - 0.08, b.y + 0.62 * s + (this.r() - 0.5) * 0.5 * c); q.vx = b.vx + 2.2 * c; q.vy = b.vy + 2.2 * s; b.n--; this.puan++; this.son = this.t; this.olay = "puan"; break; }
    }
    if (this.P.at && g.at && b.n && !kapakInik(b) && this.bolge() && (!this.P.git || b.hiz > 1) && this.t - this.son > 0.11 && Math.abs(H.aci(this.hedef - b.h)) < 0.07) for (i = 0; i < T.length; i++) if (T[i].d === "robot") { this.at(T[i]); break; }
    for (i = 0; i < T.length; i++) { q = T[i]; q.t += dt;
      if (q.d === "robot") continue;
      if (q.d === "al") { if (q.t > 0.28) q.d = "robot"; continue; }
      if (q.d === "hub") { if (q.t > 0) { q.d = "yer"; q.x = HX + KEN + 0.1; q.y = HY + (this.r() - 0.5) * 0.7; q.z = 0.075; q.vx = 1.6 + this.r() * 1.6; q.vy = (this.r() - 0.5) * 2; q.vz = 0; } continue; }
      if (q.d === "hava") { var z = q.z; H.ucus(q, dt); var hx = q.x - HX, hy = q.y - HY;
        if (hx > H.HUB.ic && hx < 0.75 && q.vx > 0 && q.z < H.HUB.ag && Math.abs(hy) < 0.6) { if (q.z > H.HUB.ust) { q.vx *= -0.25; q.vy *= 0.5; q.x = HX + H.HUB.ic; } }
        if (z >= H.HUB.ust && q.z < H.HUB.ust && Math.max(Math.abs(hx), Math.abs(hx) / 2 + Math.abs(hy) * 0.866) < H.HUB.ic) { q.d = "hub"; q.t = -0.9 - this.r() * 0.7; if (this.t <= this.P.sure) { this.puan++; this.olay = "puan"; } continue; }
        if (q.z < H.HUB.ust && Math.abs(hx) < KEN + 0.07 && Math.abs(hy) < KEN + 0.07) { if (KEN + 0.07 - Math.abs(hx) < KEN + 0.07 - Math.abs(hy)) { q.x = HX + (hx < 0 ? -1 : 1) * (KEN + 0.08); q.vx *= -0.35; } else { q.y = HY + (hy < 0 ? -1 : 1) * (KEN + 0.08); q.vy *= -0.35; } }
        if (q.z < 0.075) { q.z = 0.075; if (q.vz < -1) { q.vz *= -0.5; q.vx *= 0.75; q.vy *= 0.75; } else { q.vz = 0; q.d = "yer"; } } duvar(q); continue; }
      var dx = q.x - b.x, dy = q.y - b.y, lx = dx * c + dy * s, ly = -dx * s + dy * c;
      if (Math.abs(lx) < 0.75 && Math.abs(ly) < 0.6 && b.z < 0.12) {
        if (b.n < this.kap && !q.tes && (!this.P.hedef || this.al > 1.5 * ((b.vx - q.vx) * c + (b.vy - q.vy) * s)) && lx > 0.4 && lx < 0.66 && Math.abs(ly) < 0.31) { q.d = "al"; this.al *= 0.8; q.t = 0; q.ly = ly; b.n++; this.olay = "al"; continue; }
        if (Math.abs(lx) < Y && Math.abs(ly) < Y) { if (Y - Math.abs(lx) < Y - Math.abs(ly)) lx = lx < 0 ? -Y : Y; else ly = ly < 0 ? -Y : Y; var nx = b.x + lx * c - ly * s, ny = b.y + lx * s + ly * c; q.vx = b.vx * 1.1 + (nx - q.x) * 5; q.vy = b.vy * 1.1 + (ny - q.y) * 5; q.x = nx; q.y = ny; } }
      for (j = i + 1; j < T.length; j++) { var o = T[j]; if (o.d !== "yer") continue; dx = o.x - q.x; dy = o.y - q.y; if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15) continue; var l = Math.hypot(dx, dy) || 0.001; if (l < 0.15) { var k = (0.15 - l) / 2 / l; q.x -= dx * k; q.y -= dy * k; o.x += dx * k; o.y += dy * k; k *= 8; q.vx -= dx * k; q.vy -= dy * k; o.vx += dx * k; o.vy += dy * k; } }
      var e = 0.02, f = Math.exp(-0.9 * dt); q.vx = (q.vx - (yer(q.x + e, q.y) - yer(q.x - e, q.y)) / (2 * e) * 7 * dt) * f; q.vy *= f; q.x += q.vx * dt; q.y += q.vy * dt; q.z = 0.075 + yer(q.x, q.y); duvar(q);
      KUTU.forEach(function (k) { var r = 0.075; if (q.x > k[0] - r && q.x < k[2] + r && q.y > k[1] - r && q.y < k[3] + r) { var m = [q.x - k[0] + r, k[2] + r - q.x, q.y - k[1] + r, k[3] + r - q.y], w = m.indexOf(Math.min.apply(null, m)); if (w < 2) { q.x += w ? m[1] : -m[0]; q.vx *= -0.4; } else { q.y += w === 3 ? m[3] : -m[2]; q.vy *= -0.4; } } });
    }
  };
  function q0(d) { var b = d.b, c = Math.cos(b.h), s = Math.sin(b.h); return d.al > 1.5 * (b.vx * c + b.vy * s) || !d.top.some(function (q) { var x = q.x - b.x, y = q.y - b.y, u = x * c + y * s; return q.d === "yer" && !q.tes && u > 0.4 && u < 0.66 && Math.abs(y * c - x * s) < 0.31; }); }
  function duvar(q) { if (q.x < 0.08) { q.x = 0.08; q.vx = Math.abs(q.vx) * 0.4; } if (q.x > EN - 0.08) { q.x = EN - 0.08; q.vx = -Math.abs(q.vx) * 0.4; } if (q.y < 0.08) { q.y = 0.08; q.vy = Math.abs(q.vy) * 0.4; } if (q.y > BOY - 0.08) { q.y = BOY - 0.08; q.vy = -Math.abs(q.vy) * 0.4; } }
  Deneme.prototype.at = function (q) {
    var b = this.b, c = Math.cos(b.h), s = Math.sin(b.h), r = this.r, v = H.cikis(this.devir) * (1 + (r() - 0.5) * 0.03), a = (b.c.aci + (r() - 0.5) * 1.6) * PI / 180, y = (this.atilan % 2 ? 1 : -1) * 0.08, h = b.h + (r() - 0.5) * 0.03;
    q.d = "hava"; q.t = 0; q.x = b.x + H.AGIZ.x * c - y * s; q.y = b.y + H.AGIZ.x * s + y * c; q.z = b.z + H.AGIZ.z; q.vx = v * Math.cos(a) * Math.cos(h) + b.vx; q.vy = v * Math.cos(a) * Math.sin(h) + b.vy; q.vz = v * Math.sin(a);
    b.n--; this.atilan++; this.son = this.t; this.devir *= 0.985; this.olay = "at"; this.atis.push([this.t, q.x, q.y, q.z, q.vx, q.vy, q.vz].map(function (k) { return Math.round(k * 1000) / 1000; }));
  };

  /* ===== Örnek sürücü: ilk hayaleti sürer ve testte ayarları karşılaştırır ===== */
  function Surucu(d) { this.d = d; this.i = 0; this.at = false; }
  Surucu.prototype.giris = function () {
    var d = this.d, b = d.b, c = b.c, P = d.P, a = 0.8 * Math.min(c.mu * H.G, 4 * c.amper * H.MOTOR.kt * c.oran / H.R / H.kutle(c, b.n)), v = H.tavan(c), g = { x: 0, y: 0, bas: null, at: false }, h, son;
    function git(x, y, uc) { var dx = x - b.x, dy = y - b.y, l = Math.hypot(dx, dy) || 0.01, hiz = Math.min(v, Math.sqrt(uc * uc + 2 * a * l)); g.x = dx / l * hiz; g.y = dy / l * hiz; /* yana savrulmayı düzelt */ var yan = -b.vx * dy / l + b.vy * dx / l; g.x += dy / l * yan * 0.7; g.y -= dx / l * yan * 0.7; l = Math.max(v, Math.hypot(g.x, g.y)); g.x /= l; g.y /= l; return Math.hypot(dx, dy); }
    if (d.id === "kalkis") { h = P.kapi[d.kapi]; son = d.kapi === P.kapi.length - 1; var yn = h[1] < 4 ? -1 : 1; var kal = (h[1] + yn * 0.1 - b.y) * yn, vy = b.vy * yn; g.y = son || kal > (vy > 0 ? vy * vy / (2 * a * 0.95) : 0) ? yn : -yn; g.x = kis((8.8 - b.x) * 0.6, -0.3, 0.3); }
    else if (d.id === "topla") {
      var m = H.menzil(c), u = m ? Math.min((m[0] + m[1]) / 2, 3.4) : 2, kalan = P.sure - d.t, dolu = b.n >= Math.min(d.kap, 24) || kalan < 5 && b.n > 3 || this.at && b.n > 0; this.at = dolu;
      if (dolu) { var e = Math.atan2(kis(b.y - HY, -1.4, 1.4), -1.6), tx = HX + Math.cos(e) * u, ty = HY + Math.sin(e) * u; if (!d.bolge()) { ty = b.y < HY ? 2.5 : 5.55; tx = Math.abs(b.y - ty) < 0.3 ? 3.4 : 6; } var l = git(tx, ty, 0); if (d.bolge() && l < 0.2) { g.at = true; g.x = g.y = 0; } }
      else { var en = 99, t = null; d.top.forEach(function (q) { if (q.d !== "yer" || (d.bolge() ? q.x > HX - 0.7 : q.x < HX + 0.8) || q.x > 11) return; var l = Math.hypot(q.x - b.x, q.y - b.y) + Math.abs(H.aci(Math.atan2(q.y - b.y, q.x - b.x) - b.h)) * 0.4; if (l < en) { en = l; t = q; } }); if (!t && d.bolge()) git(b.x < 3.4 && Math.abs(b.y - 2.5) > 0.3 ? 3.3 : 7, 2.5, v); if (t) { g.bas = Math.atan2(t.y - b.y, t.x - b.x); git(t.x, t.y, 1.5); var ks = 0.55; g.x *= ks; g.y *= ks; } }
    } else if (d.id === "tasi") {
      var dol = b.n >= d.kap || b.n + d.puan >= P.hedef; if (b.n && (this.bos || dol && b.y > 6.6)) { this.bos = true; g.x = 0; g.y = kis((7 - b.y) * 0.4, -0.3, 0.3); g.bas = PI / 2; return g; } this.bos = false;
      if (dol) git(kis(b.x, 6.5, 10), 7.1, 0); else { var ez = 99, tt = null; d.top.forEach(function (q) { if (q.d !== "yer" || q.tes) return; var l = Math.hypot(q.x - b.x, q.y - b.y) + Math.abs(H.aci(Math.atan2(q.y - b.y, q.x - b.x) - b.h)) * 0.5; if (l < ez) { ez = l; tt = q; } }); if (tt) { g.bas = Math.atan2(tt.y - b.y, tt.x - b.x); var sn = Math.min(1, Math.max(0.5, 0.55 * c.alici) / v); git(tt.x, tt.y, 1); if (ez < 1.6 && Math.hypot(g.x, g.y) > sn) { var bl = sn / Math.hypot(g.x, g.y); g.x *= bl; g.y *= bl; } if (Math.abs(H.aci(g.bas - b.h)) > 0.6) { g.x *= 0.2; g.y *= 0.2; } } }
    } else if (d.id === "durma") {
      if (this.y == null) this.y = 1; if (b.y > 6.9) this.y = -1; if (b.y < 1.1) this.y = 1; g.y = this.y * Math.min(1, 1.5 / v); g.x = kis((2.5 - b.x) * 0.5, -0.4, 0.4); g.at = b.n > 0;
    } else {
      var CEVRE = d.id === "bump" ? [[3.1, 5.55], [2.9, 4.9], [2.9, 3.2], [3.3, 2.52], [6.1, 2.52], [6.5, 3.2], [6.5, 4.9], [6.1, 5.55]] : d.id === "yorgun" ? [[M, HY], [7, HY + 1.15], [6.05, HY], [7, HY - 1.15], [M, HY], [9.54, HY + 1.15], [10.5, HY], [9.54, HY - 1.15]] : null;
      if (CEVRE) { p = CEVRE[this.i % 8]; if (Math.hypot(p[0] - b.x, p[1] - b.y) < 0.45) p = CEVRE[++this.i % 8]; git(p[0], p[1], Math.sqrt(a * 0.6)); if (this.hizli) { g.x *= this.hizli; g.y *= this.hizli; } return g; }
      var N = d.id === "slalom" ? this.yol || (this.yol = slalomYolu()) : this.yol || (this.yol = [[6.2, 2.1], [7, 1.3], [9.54, 1.3], [10.34, 2.1], [10.34, 5.97], [9.54, 6.77], [7, 6.77], [6.2, 5.97], [6.2, 2.1], [7, 1.3], [9.54, 1.3], [10.34, 2.1], [10.34, 5.97], [9.54, 6.77], [7, 6.77], [6.2, 5.97], [6.2, 0]]);
      var p = N[this.i]; if (Math.hypot(p[0] - b.x, p[1] - b.y) < (d.id === "slalom" ? 0.3 : 0.55) && this.i < N.length - 1) p = N[++this.i]; git(p[0], p[1], this.i === N.length - 1 ? 9 : d.id === "slalom" ? Math.sqrt(a * 0.4) : Math.sqrt(a * 0.8));
      if (d.id === "slalom") g.bas = -PI / 2; }
    return g;
  };
  function slalomYolu() { var y = []; function gec(i, ters) { var q = DIREK[i], x = q[0] + (i % 2 ? 0.62 : -0.62), s = ters ? 1 : -1; y.push([x, q[1] - s * 0.42], [x, q[1] + s * 0.42]); }
    function tur(a) { a.forEach(function (i) { gec(i); }); y.push([M + 0.3, DIREK[3][1] - 0.85]); [3, 2, 1, 0].forEach(function (i) { gec(i, true); }); } tur([0, 1, 2, 3]); y.push([M - 0.35, DIREK[0][1] + 0.8]); tur([0, 1, 2, 3]); y.push([M - 0.3, 9]); return y; }
  function surdur(id, c) { var d = new Deneme(id, c), s = new Surucu(d), i; for (i = 0; i < 5400 && !d.bitti; i++) d.adim(1 / 60, s.giris()); return d; }

  return { EN: EN, BOY: BOY, HX: HX, HY: HY, BY: BY, RAMPA: RAMPA, TEPE: TEPE, KEN: KEN, DIS: DIS, LISTE: LISTE, KUTU: KUTU, kapakInik: kapakInik, yer: yer, Deneme: Deneme, Surucu: Surucu, surdur: surdur, gec: gec };
})();
if (typeof module !== "undefined") module.exports = PARKUR;
