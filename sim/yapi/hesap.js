/* Kır ve güçlendir: üç boyutlu çerçeve çözümü. Birimler mm, N, MPa, kg. Çizim yok; node ile test edilir.
   Her profil küçük kiriş elemanlarına bölünür (düğüm başına 6 serbestlik derecesi, Euler-Bernoulli).
   Yapı düzlemde kurulur, çözüm üç boyutludur: düzlem dışı yük ve burulma da hesaba girer. */
(function (kok, yap) { if (typeof module === "object" && module.exports) module.exports = yap(); else kok.HESAP = yap(); })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var G = 9.81, IN = 25.4, INCE = IN / 16, KALIN = IN / 8;
  /* 6061-T6 ekstrüzyon: akma ve çekme en az değerleri (35 ve 38 ksi), delik ezilmesi 2 x çekme. */
  var AL = { E: 68900, G: 26000, ro: 2.7e-6, akma: 241, ezilme: 524 };
  var STOK = {
    k1: { ad: "1×1 ince", h: IN, b: IN, t: INCE, tur: "kutu" },
    k1k: { ad: "1×1 kalın", h: IN, b: IN, t: KALIN, tur: "kutu" },
    k2: { ad: "2×1 ince", h: 2 * IN, b: IN, t: INCE, tur: "kutu" },
    k2k: { ad: "2×1 kalın", h: 2 * IN, b: IN, t: KALIN, tur: "kutu" },
    u2: { ad: "U profil", h: 2 * IN, b: IN, t: KALIN, tur: "u" },
    lama: { ad: "Lama", h: IN, b: KALIN, t: KALIN, tur: "dolu" }
  };
  /* Kesme alanı x kesme dayanımı. Perçin: üretici tablosu, 3/16 in alüminyum, 260 lbf. Cıvatalar: diş dibi alanı x 0,6 x 1034 MPa (SAE sınıf 8). */
  var BAG = {
    percin: { ad: "Perçin", cap: 4.76, kes: 1157, kg: 0.002, bas: 4.6 },
    c10: { ad: "#10-32", cap: 4.83, kes: 7005, kg: 0.007, bas: 4.6 },
    c14: { ad: "1/4-20", cap: 6.35, kes: 10767, kg: 0.014, bas: 6 }
  };
  var ADIM = 50, PLAKA = KALIN; /* eleman boyu hedefi, köşebent sacı */

  function boyut(k, yat) { var s = STOK[k]; return yat ? { h: s.b, b: s.h, t: s.t, tur: s.tur } : { h: s.h, b: s.b, t: s.t, tur: s.tur }; }
  function delikCap(k, tur, yat) { var s = boyut(k, yat); return Math.max(0, Math.round((tur === "yan" ? s.h : s.b) * 0.6)); }
  /* h: düzlem içindeki yükseklik, b: derinlik. Iz düzlem içi, Iy düzlem dışı eğilme. */
  function kesit(k, yat, delik) {
    var s = boyut(k, yat), h = s.h, b = s.b, t = s.t, A, Iz, Iy, J, kt;
    if (s.tur === "dolu") { A = h * b; Iz = b * h * h * h / 12; Iy = h * b * b * b / 12; var u = Math.max(h, b), v = Math.min(h, b); J = u * v * v * v / 3 * (1 - 0.63 * v / u); kt = v / J; }
    else if (s.tur === "kutu") { var hi = h - 2 * t, bi = b - 2 * t, Am = (h - t) * (b - t); A = h * b - hi * bi; Iz = (b * h * h * h - bi * hi * hi * hi) / 12; Iy = (h * b * b * b - hi * bi * bi * bi) / 12; J = 4 * Am * Am * t / (2 * (h - t + b - t)); kt = 1 / (2 * Am * t); }
    else { /* U: gövde büyük kenar; ağız arkaya (dik) ya da aşağı (yatık) bakar */
      var H = Math.max(h, b), B = Math.min(h, b), x = (H * t * t / 2 + 2 * (B - t) * t * (t + (B - t) / 2)) / (H * t + 2 * (B - t) * t), guc, zay;
      A = H * t + 2 * (B - t) * t; guc = (B * H * H * H - (B - t) * Math.pow(H - 2 * t, 3)) / 12;
      zay = H * t * t * t / 12 + H * t * (x - t / 2) * (x - t / 2) + 2 * (t * Math.pow(B - t, 3) / 12 + (B - t) * t * Math.pow(t + (B - t) / 2 - x, 2));
      Iz = h > b ? guc : zay; Iy = h > b ? zay : guc; J = (H + 2 * (B - t)) * t * t * t / 3; kt = t / J;
    }
    if (delik) { var D = delikCap(k, delik, yat), a = delik === "yan" ? h : b, o = delik === "yan" ? b : h, q = 2 * t * D * D * D / 12, w = 2 * t * D * Math.pow((o - t) / 2, 2), c = 1 - 0.6 * D / a; A -= 2 * t * D; if (delik === "yan") { Iz -= q; Iy -= w; } else { Iz -= w; Iy -= q; } J *= c; kt /= c; }
    return { A: A, Iz: Iz, Iy: Iy, J: J, kt: kt, cy: h / 2, cz: b / 2, h: h, b: b, t: t };
  }

  function ebob(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var c = a % b; a = b; b = c; } return a; }
  function ad(p) { return p[0] + "," + p[1]; }
  function boyu(m, p) { return Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]) * p; }
  /* Profilin üstünden geçtiği düğümler, a'dan b'ye. */
  function gecer(m) { var dx = m.b[0] - m.a[0], dy = m.b[1] - m.a[1], n = ebob(dx, dy), o = []; for (var i = 0; i <= n; i++) o.push([m.a[0] + dx * i / n, m.a[1] + dy * i / n]); return o; }
  function elSay(m, p) { var n = gecer(m).length - 1; return n * Math.max(2, Math.round(boyu(m, p) / n / ADIM)); }
  function ustunde(m, q) { return gecer(m).some(function (d) { return d[0] === q[0] && d[1] === q[1]; }); }

  /* İki profil düğüm olmayan yerde kesişir ya da üst üste binerse aynı düzlemde duramaz. */
  function cakisir(m, n) {
    var d = [m.b[0] - m.a[0], m.b[1] - m.a[1]], e = [n.b[0] - n.a[0], n.b[1] - n.a[1]], w = [n.a[0] - m.a[0], n.a[1] - m.a[1]], c = d[0] * e[1] - d[1] * e[0];
    if (!c) { if (d[0] * w[1] - d[1] * w[0]) return false; var L = d[0] * d[0] + d[1] * d[1], s = (w[0] * d[0] + w[1] * d[1]) / L, u = s + (e[0] * d[0] + e[1] * d[1]) / L; return Math.min(1, Math.max(s, u)) - Math.max(0, Math.min(s, u)) > 1e-9; }
    var t = (w[0] * e[1] - w[1] * e[0]) / c, v = (w[0] * d[1] - w[1] * d[0]) / c; if (t < 1e-9 || t > 1 - 1e-9 || v < 1e-9 || v > 1 - 1e-9) { if (t < -1e-9 || t > 1 + 1e-9 || v < -1e-9 || v > 1 + 1e-9) return false; }
    var x = m.a[0] + d[0] * t, y = m.a[1] + d[1] * t; return Math.abs(x - Math.round(x)) > 1e-6 || Math.abs(y - Math.round(y)) > 1e-6;
  }

  /* Düğümdeki profil uçları; ilk sıradaki kesintisiz geçer, ötekiler ona göre kısalır. */
  function uclar(M, q) {
    var l = []; M.uye.forEach(function (m, i) { [0, 1].forEach(function (u) { var p = u ? m.b : m.a, r = u ? m.a : m.b; if (p[0] === q[0] && p[1] === q[1]) { var L = Math.hypot(r[0] - p[0], r[1] - p[1]); l.push({ i: i, u: u, d: [(r[0] - p[0]) / L, (r[1] - p[1]) / L], h: boyut(m.k, m.yat).h, b: boyut(m.k, m.yat).b, L: L * M.p, tur: STOK[m.k].tur }); } }); }); return l;
  }
  function gecenler(M, q) { return M.uye.filter(function (m) { return ustunde(m, q) && ad(m.a) !== ad(q) && ad(m.b) !== ad(q); }); }
  function kesme(M, q) { /* { "üye:uç": ilk kesitin düğüme uzaklığı (eksi: taşar) } */
    var l = uclar(M, q), o = {}, sab = (M.mesnet || []).some(function (s) { return ad(s.p) === ad(q); }), once = gecenler(M, q).map(function (m) { var L = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]); return { d: [(m.b[0] - m.a[0]) / L, (m.b[1] - m.a[1]) / L], h: boyut(m.k, m.yat).h, tam: 1 }; });
    l.sort(function (a, b) { return b.h - a.h || Math.abs(b.d[1]) - Math.abs(a.d[1]) || b.L - a.L || a.i - b.i; });
    l.forEach(function (e) {
      var s = 0, on = 0; once.forEach(function (a) { var sn = Math.abs(a.d[0] * e.d[1] - a.d[1] * e.d[0]), cs = Math.abs(a.d[0] * e.d[0] + a.d[1] * e.d[1]); if (sn > 0.05) s = Math.max(s, Math.min(130, (a.h / 2 + e.h / 2 * cs) / sn)); });
      if (!s && !sab) l.forEach(function (a) { if (a !== e && Math.abs(a.d[0] * e.d[1] - a.d[1] * e.d[0]) > 0.7) on = Math.max(on, a.h / 2); });
      o[e.i + ":" + e.u] = s || -on; once.push(e);
    }); return o;
  }
  /* Bir uçtaki bağlantı elemanlarının yeri: [boyuna, yanlamasına], ilk sıraya göre. Her biri ön ve arka yüzde birer tanedir. */
  function desen(h, n) { var iki = h > 40, s = iki ? 2 : 1, o = []; for (var i = 0; i < n; i++) o.push([Math.floor(i / s) * 22, iki ? (i % 2 ? -1 : 1) * 13 : 0]); return o; }
  function adetler(h) { return h > 40 ? [2, 4, 6] : [2, 3, 4]; }
  function bagi(M, q) { return M.bag && M.bag[ad(q)] || M.bagVar || { b: "percin", n: 1 }; } /* n: kademe 0-2, sayısı adetler(h)[n] */
  function bagliMi(M, q) { return uclar(M, q).length + gecenler(M, q).length > 1; }
  function uclu(M, q) { return uclar(M, q).length > 0 && bagliMi(M, q); }

  function kutle(M) {
    var kg = 0; M.uye.forEach(function (m) {
      var n = elSay(m, M.p), L = boyu(m, M.p), i; for (i = 0; i < n; i++) kg += kesit(m.k, m.yat).A * L / n * AL.ro;
      Object.keys(m.del || {}).forEach(function (e) { var D = delikCap(m.k, m.del[e], m.yat); if (+e < n) kg -= 2 * STOK[m.k].t * Math.PI * D * D / 4 * AL.ro; });
    });
    dugumler(M).forEach(function (q) { if (!uclu(M, q)) return; var b = bagi(M, q); uclar(M, q).forEach(function (e) { var d = desen(e.h, adetler(e.h)[b.n]), l = d[d.length - 1][0] + 24; kg += 2 * (l * e.h * PLAKA * AL.ro + d.length * BAG[b.b].kg); }); });
    return kg;
  }
  function dugumler(M) { var o = {}; M.uye.forEach(function (m) { o[ad(m.a)] = m.a; o[ad(m.b)] = m.b; }); return Object.keys(o).map(function (k) { return o[k]; }); }

  /* ===== Eleman matrisleri ===== */
  function yerel(e, s) {
    var L = e.L, a = AL.E * s.A / L, j = AL.G * s.J / L, z = AL.E * s.Iz, y = AL.E * s.Iy, L2 = L * L, L3 = L2 * L, k = new Float64Array(144);
    function c(i, q, v) { k[i * 12 + q] = k[q * 12 + i] = v; }
    c(0, 0, a); c(6, 6, a); c(0, 6, -a); c(3, 3, j); c(9, 9, j); c(3, 9, -j);
    c(1, 1, 12 * z / L3); c(7, 7, 12 * z / L3); c(1, 7, -12 * z / L3); c(1, 5, 6 * z / L2); c(1, 11, 6 * z / L2); c(5, 7, -6 * z / L2); c(7, 11, -6 * z / L2); c(5, 5, 4 * z / L); c(11, 11, 4 * z / L); c(5, 11, 2 * z / L);
    c(2, 2, 12 * y / L3); c(8, 8, 12 * y / L3); c(2, 8, -12 * y / L3); c(2, 4, -6 * y / L2); c(2, 10, -6 * y / L2); c(4, 8, 6 * y / L2); c(8, 10, 6 * y / L2); c(4, 4, 4 * y / L); c(10, 10, 4 * y / L); c(4, 10, 2 * y / L);
    return k;
  }
  function geometrik(L, N, s) { /* eksenel kuvvetin eğilme rijitliğine etkisi */
    var k = new Float64Array(144), a = N * 6 / (5 * L), b = N / 10, d = N * 2 * L / 15, e = -N * L / 30, r = N * (s.Iy + s.Iz) / (s.A * L);
    function c(i, q, v) { k[i * 12 + q] = k[q * 12 + i] = v; }
    c(1, 1, a); c(7, 7, a); c(1, 7, -a); c(1, 5, b); c(1, 11, b); c(5, 7, -b); c(7, 11, -b); c(5, 5, d); c(11, 11, d); c(5, 11, e);
    c(2, 2, a); c(8, 8, a); c(2, 8, -a); c(2, 4, -b); c(2, 10, -b); c(4, 8, b); c(8, 10, b); c(4, 4, d); c(10, 10, d); c(4, 10, e); c(3, 3, r); c(9, 9, r); c(3, 9, -r);
    return k;
  }
  /* 4 adet 3x3 dönme: yerel = R . genel, satırlar yerel eksenler */
  function don(e, k) {
    var c = e.c, s = e.s, o = new Float64Array(144), i, j, x, y;
    for (i = 0; i < 12; i += 3) for (j = 0; j < 12; j++) { x = k[i * 12 + j]; y = k[(i + 1) * 12 + j]; o[i * 12 + j] = c * x - s * y; o[(i + 1) * 12 + j] = s * x + c * y; o[(i + 2) * 12 + j] = k[(i + 2) * 12 + j]; }
    for (i = 0; i < 12; i++) for (j = 0; j < 12; j += 3) { x = o[i * 12 + j]; y = o[i * 12 + j + 1]; o[i * 12 + j] = c * x - s * y; o[i * 12 + j + 1] = s * x + c * y; }
    return o;
  }
  function yerelU(e, u) { var o = new Float64Array(12), n = [e.a, e.b], i, t, q; for (i = 0; i < 2; i++) for (t = 0; t < 2; t++) { q = n[i] * 6 + t * 3; var w = i * 6 + t * 3; o[w] = e.c * u[q] + e.s * u[q + 1]; o[w + 1] = -e.s * u[q] + e.c * u[q + 1]; o[w + 2] = u[q + 2]; } return o; }

  /* ===== Ağ: düğümler, elemanlar ===== */
  function ag(M) {
    var N = [], yer = {}, E = [], ist = [];
    function dug(x, y, k) { if (k && yer[k] != null) return yer[k]; N.push([x, y]); if (k) yer[k] = N.length - 1; return N.length - 1; }
    M.uye.forEach(function (m, i) {
      var g = gecer(m), n = elSay(m, M.p), s = n / (g.length - 1), L = boyu(m, M.p), c = (m.b[0] - m.a[0]) * M.p / L, t = (m.b[1] - m.a[1]) * M.p / L, l = [], j;
      for (j = 0; j <= n; j++) l.push(dug(m.a[0] * M.p + c * L * j / n, m.a[1] * M.p + t * L * j / n, j % s ? null : ad(g[j / s])));
      ist.push(l); for (j = 0; j < n; j++) E.push({ a: l[j], b: l[j + 1], u: i, j: j, L: L / n, c: c, s: t, k: kesit(m.k, m.yat, m.del && m.del[j]) });
    });
    return { N: N, E: E, ist: ist, yer: yer };
  }
  function bitisik(A) { /* mesnetten başlayan genişlik öncelikli sıra: dar bant */
    var n = A.N.length, k = [], sira = [], g = new Uint8Array(n), i; for (i = 0; i < n; i++) k.push([]); A.E.forEach(function (e) { k[e.a].push(e.b); k[e.b].push(e.a); });
    for (i = 0; i < n; i++) if (!g[i]) { var q = [i]; g[i] = 1; while (q.length) { var x = q.shift(); sira.push(x); k[x].forEach(function (y) { if (!g[y]) { g[y] = 1; q.push(y); } }); } } return sira;
  }
  /* Zarf biçiminde LDLT; sabit serbestlikler köşegene büyük sayı ile değil, satırları silinerek tutulur. */
  function kur(A, serbest, mat) {
    var sira = bitisik(A), no = new Int32Array(A.N.length * 6).fill(-1), n = 0; sira.forEach(function (q) { for (var i = 0; i < 6; i++) if (serbest[q * 6 + i]) no[q * 6 + i] = n++; });
    var ilk = new Int32Array(n), i; for (i = 0; i < n; i++) ilk[i] = i;
    function dizin(e) { var d = [], q; for (q = 0; q < 6; q++) d.push(no[e.a * 6 + q]); for (q = 0; q < 6; q++) d.push(no[e.b * 6 + q]); return d; }
    var D = A.E.map(dizin); D.forEach(function (d) { var m = 1e9; d.forEach(function (x) { if (x >= 0 && x < m) m = x; }); d.forEach(function (x) { if (x >= 0 && m < ilk[x]) ilk[x] = m; }); });
    var bas = new Int32Array(n + 1); for (i = 0; i < n; i++) bas[i + 1] = bas[i] + i - ilk[i] + 1; var v = new Float64Array(bas[n]);
    A.E.forEach(function (e, q) { var k = mat(e), d = D[q], a, b; for (a = 0; a < 12; a++) for (b = 0; b < 12; b++) if (d[a] >= 0 && d[b] >= 0 && d[b] <= d[a]) v[bas[d[a]] + d[b] - ilk[d[a]]] += k[a * 12 + b]; });
    return { n: n, no: no, ilk: ilk, bas: bas, v: v };
  }
  function carpan(S) { /* yerinde LLT; oynar yapı ise false */
    var n = S.n, v = S.v, b = S.bas, f = S.ilk, i, j, k, t, enb = 0; for (i = 0; i < n; i++) enb = Math.max(enb, v[b[i + 1] - 1]);
    for (i = 0; i < n; i++) { var bi = b[i] - f[i]; for (j = f[i]; j <= i; j++) { var bj = b[j] - f[j]; t = v[bi + j]; for (k = Math.max(f[i], f[j]); k < j; k++) t -= v[bi + k] * v[bj + k]; if (j < i) v[bi + j] = t / v[bj + j]; else { if (!(t > enb * 1e-13)) return false; v[bi + i] = Math.sqrt(t); } } } return true;
  }
  function geri(S, x) { var n = S.n, v = S.v, b = S.bas, f = S.ilk, i, k, t, bi; for (i = 0; i < n; i++) { bi = b[i] - f[i]; t = x[i]; for (k = f[i]; k < i; k++) t -= v[bi + k] * x[k]; x[i] = t / v[bi + i]; } for (i = n - 1; i >= 0; i--) { bi = b[i] - f[i]; t = x[i] /= v[bi + i]; for (k = f[i]; k < i; k++) x[k] -= v[bi + k] * t; } return x; }
  function carp(S, x, o) { var n = S.n, v = S.v, b = S.bas, f = S.ilk, i, k, t, bi; o.fill(0); for (i = 0; i < n; i++) { bi = b[i] - f[i]; t = v[bi + i] * x[i]; for (k = f[i]; k < i; k++) { t += v[bi + k] * x[k]; o[k] += v[bi + k] * x[i]; } o[i] += t; } return o; }

  /* Küçük simetrik matrisin özdeğerleri (Jacobi). */
  function jacobi(a, n) {
    var V = [], i, j, k, d, p, q; for (i = 0; i < n; i++) { V.push([]); for (j = 0; j < n; j++) V[i].push(i === j ? 1 : 0); }
    for (d = 0; d < 30; d++) for (p = 0; p < n; p++) for (q = p + 1; q < n; q++) { if (Math.abs(a[p][q]) < 1e-15 * (Math.abs(a[p][p]) + Math.abs(a[q][q]))) continue; var th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = (th < 0 ? -1 : 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c, x, y; for (k = 0; k < n; k++) { x = a[k][p]; y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; } for (k = 0; k < n; k++) { x = a[p][k]; y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; x = V[k][p]; y = V[k][q]; V[k][p] = c * x - s * y; V[k][q] = s * x + c * y; } }
    return { d: a.map(function (r, i) { return r[i]; }), V: V };
  }
  /* En küçük artı burkulma katı: K x = kat . (-Kg) x, alt uzay yinelemesi. */
  function burkulma(A, serbest, S, N) {
    if (!A.E.some(function (e, i) { return N[i] < -1; })) return null;
    var B = kur(A, serbest, function (e) { return don(e, geometrik(e.L, -N[A.E.indexOf(e)], e.k)); }), n = S.n, m = Math.min(6, n), X = [], i, j, k, it, onc = 0, son = null, r = 7;
    function rast() { r = r * 16807 % 2147483647; return r / 2147483647 - 0.5; }
    for (i = 0; i < m; i++) { X.push(new Float64Array(n)); for (j = 0; j < n; j++) X[i][j] = rast(); }
    function nok(a, b) { var t = 0; for (var q = 0; q < n; q++) t += a[q] * b[q]; return t; }
    for (it = 0; it < 60; it++) {
      var Y = X.map(function (x) { return geri(S, carp(B, x, new Float64Array(n))); }), KY = Y.map(function (y, q) { return carp(B, X[q], new Float64Array(n)); }); /* K.Y = B.X */
      for (i = 0; i < m; i++) { for (k = 0; k < i; k++) { var c = nok(Y[i], KY[k]); for (j = 0; j < n; j++) { Y[i][j] -= c * Y[k][j]; KY[i][j] -= c * KY[k][j]; } } var b = Math.sqrt(Math.max(1e-300, nok(Y[i], KY[i]))); for (j = 0; j < n; j++) { Y[i][j] /= b; KY[i][j] /= b; } }
      var BY = Y.map(function (y) { return carp(B, y, new Float64Array(n)); }), a = Y.map(function (y) { return BY.map(function (z) { return nok(y, z); }); }), J = jacobi(a, m);
      X = J.d.map(function (_, q) { var o = new Float64Array(n); for (var w = 0; w < m; w++) for (var z = 0; z < n; z++) o[z] += Y[w][z] * J.V[w][q]; return o; });
      var enb = 0; J.d.forEach(function (d, q) { if (d > J.d[enb]) enb = q; }); var mu = J.d[enb]; son = X[enb]; if (it > 4 && Math.abs(mu - onc) < 1e-5 * Math.abs(mu)) { onc = mu; break; } onc = mu;
    }
    if (!(onc > 1e-9)) return null; var f = new Float64Array(A.N.length * 6), eb = 0; for (i = 0; i < f.length; i++) if (S.no[i] >= 0) f[i] = son[S.no[i]]; for (i = 0; i < f.length; i++) if (i % 6 < 3) eb = Math.max(eb, Math.abs(f[i])); for (i = 0; i < f.length; i++) f[i] /= eb || 1;
    return { kat: 1 / onc, bicim: f };
  }

  /* ===== Bir yük durumunun çözümü. kopuk: { eleman: çarpan } ===== */
  function cozum(M, durum, kopuk) {
    if (!M.uye.length) return null; var A = ag(M), nd = A.N.length, serbest = new Uint8Array(nd * 6).fill(1), yon = M.yon === "zemin" ? 2 : 1, bagsiz = false, i, tut = {};
    (M.mesnet || []).forEach(function (s) { var q = A.yer[ad(s.p)]; if (q == null) return; tut[q] = s.t; for (var i = 0; i < 6; i++) serbest[q * 6 + i] = s.t === "mafsal" ? (i === 5 ? 1 : 0) : s.t === "kayar" ? (i === 0 || i === 5 ? 1 : 0) : s.t === "ayak" ? (i > 2 ? 1 : 0) : 0; });
    (durum.yuk || []).forEach(function (y) { if (A.yer[ad(y.p)] == null) bagsiz = true; }); if (bagsiz) return { eksik: true };
    /* mesnete bağlı olmayan parça var mı */
    var gor = {}, kuy = Object.keys(tut).map(Number), kom = []; for (i = 0; i < nd; i++) kom.push([]); A.E.forEach(function (e) { kom[e.a].push(e.b); kom[e.b].push(e.a); }); kuy.forEach(function (q) { gor[q] = 1; }); while (kuy.length) kom[kuy.pop()].forEach(function (q) { if (!gor[q]) { gor[q] = 1; kuy.push(q); } }); for (i = 0; i < nd; i++) if (!gor[i]) return { eksik: true };
    var f0 = new Float64Array(nd * 6); A.E.forEach(function (e, q) { var w = e.k.A * e.L * AL.ro * G / 2; f0[e.a * 6 + yon] -= w; f0[e.b * 6 + yon] -= w; e.no = q; });
    var S = kur(A, serbest, function (e) { var k = e.k, z = kopuk && kopuk[e.no]; if (z) k = { A: k.A * z[0], Iz: k.Iz * z[1], Iy: k.Iy * z[1], J: k.J * z[1] }; return don(e, yerel(e, k)); });
    if (!carpan(S)) return { oynar: true, A: A };
    function coz(f) { var x = new Float64Array(S.n), u = new Float64Array(nd * 6), q; for (q = 0; q < u.length; q++) if (S.no[q] >= 0) x[S.no[q]] = f[q]; geri(S, x); for (q = 0; q < u.length; q++) if (S.no[q] >= 0) u[q] = x[S.no[q]]; return u; }
    function yukle(kat) { var f = Float64Array.from(f0); durum.yuk.forEach(function (y) { var q = A.yer[ad(y.p)] * 6, z = y.z || 0, F = y.F.map(function (v) { return v * kat; }); f[q] += F[0]; f[q + 1] += F[1]; f[q + 2] += F[2]; f[q + 3] -= z * F[1]; f[q + 4] += z * F[0]; }); return f; }
    var F = 1, bilgi = {};
    if (durum.carp) { /* çarpma: enerjiden eşdeğer durağan kuvvet, F = v . kök(m . k) */
      var y0 = durum.yuk[0], bir = new Float64Array(nd * 6), nq = A.yer[ad(y0.p)] * 6, fb = Math.hypot(y0.F[0], y0.F[1], y0.F[2]); for (i = 0; i < 3; i++) bir[nq + i] = y0.F[i] / fb; var ub = coz(bir), es = 0; for (i = 0; i < 3; i++) es += ub[nq + i] * y0.F[i] / fb;
      var k = 1 / (es + 1 / durum.carp.k); /* N/mm */ F = durum.carp.v * Math.sqrt(durum.carp.m * k * 1000) / fb; bilgi.kuvvet = F * fb; bilgi.k = 1 / es;
    }
    var f = yukle(F), u = coz(f), R = { A: A, u: u, f: f, F: F, kuvvet: bilgi.kuvvet, k: bilgi.k, sag: 0, ic: [], N: [] };
    for (i = 0; i < nd * 6; i += 6) if (Math.hypot(u[i], u[i + 1], u[i + 2]) > 2000) return { oynar: true, A: A };
    A.E.forEach(function (e, q) { var ul = yerelU(e, u), z = kopuk && kopuk[q], s = e.k, k = yerel(e, z ? { A: s.A * z[0], Iz: s.Iz * z[1], Iy: s.Iy * z[1], J: s.J * z[1] } : s), p = new Float64Array(12), a, b; for (a = 0; a < 12; a++) for (b = 0; b < 12; b++) p[a] += k[a * 12 + b] * ul[b]; R.ic.push(p); R.N.push(p[6]); });
    var yl = durum.yuk[0], yq = A.yer[ad(yl.p)] * 6, fl = Math.hypot(yl.F[0], yl.F[1], yl.F[2]); var zz = yl.z || 0; R.sag = Math.abs((u[yq] + zz * u[yq + 4]) * yl.F[0] + (u[yq + 1] - zz * u[yq + 3]) * yl.F[1] + u[yq + 2] * yl.F[2]) / fl;
    if (durum.olc) { yq = A.yer[ad(durum.olc)] * 6; R.sag = Math.hypot(u[yq], u[yq + 1], u[yq + 2]); }
    degerlendir(M, R, kopuk); if (!kopuk) { R.burk = burkulma(A, serbest, S, R.N); if (R.burk) burkYeri(R); } R.kat = Infinity; sec(R); return R;
  }
  /* İstasyon gerilmeleri: [N/A, Mz/Iz, My/Iy, kayma]; oran = eşdeğer gerilme / akma. */
  function degerlendir(M, R, kopuk) {
    var A = R.A, kes = {}; Object.keys(A.yer).forEach(function (k) { var q = k.split(",").map(Number); if (uclu(M, q)) Object.assign(kes, kesme(M, q)); });
    R.ist = A.ist.map(function (l) { return l.map(function () { return [0, 0, 0, 0, 0]; }); }); R.akma = { oran: 0 };
    A.E.forEach(function (e, i) {
      var p = R.ic[i], s = e.k, n = A.ist[e.u].length - 1; if (kopuk && kopuk[i]) return;
      [0, 1].forEach(function (u) {
        var w = u ? 1 : -1, N = w * p[u * 6], T = w * p[u * 6 + 3], My = w * p[u * 6 + 4], Mz = w * p[u * 6 + 5], kc = 0; /* çekme artı */
        if (!u && !e.j) kc = kes[e.u + ":0"]; if (u && e.j === n - 1) kc = kes[e.u + ":1"]; if (kc > 0) { kc = Math.min(1, kc / e.L); var My2 = -w * p[(1 - u) * 6 + 4], Mz2 = -w * p[(1 - u) * 6 + 5]; My += (My2 - My) * kc; Mz += (Mz2 - Mz) * kc; }
        var g = [N / s.A, Mz / s.Iz, My / s.Iy, Math.abs(T) * s.kt], es = Math.abs(g[0]) + Math.abs(g[1]) * s.cy + Math.abs(g[2]) * s.cz, o = Math.sqrt(es * es + 3 * g[3] * g[3]) / AL.akma, st = R.ist[e.u][e.j + u];
        if (o > st[4]) { for (var q = 0; q < 4; q++) st[q] = g[q]; st[4] = o; }
        if (o > R.akma.oran * 1.0001) R.akma = { oran: o, el: i, uye: e.u, j: e.j, u: u, st: e.j + u, g: g, cy: s.cy, cz: s.cz, egme: Math.abs(g[1]) * s.cy + Math.abs(g[2]) * s.cz, eksen: Math.abs(g[0]), kayma: g[3] };
      });
    });
    /* Bağlantılar: düzlem içi kuvvet ve moment, iki yüzdeki elemanlara dağılır. */
    R.bag = { oran: 0 }; R.baglar = [];
    Object.keys(A.yer).forEach(function (k) {
      var q = k.split(",").map(Number); if (!uclu(M, q)) return; var bg = bagi(M, q), B = BAG[bg.b];
      uclar(M, q).forEach(function (e) {
        var son = A.ist[e.i].length - 2, el = -1, d, p, t = STOK[M.uye[e.i].k].t; A.E.some(function (x, i) { if (x.u === e.i && x.j === (e.u ? son : 0)) { el = i; return true; } return false; }); if (kopuk && kopuk[el]) return; p = R.ic[el]; d = desen(e.h, adetler(e.h)[bg.n]);
        var o = e.u * 6, N = p[o], V = p[o + 1], M0 = p[o + 5], T = p[o + 3], My = p[o + 4], ort = [0, 0]; d.forEach(function (x) { ort[0] += x[0] / d.length; ort[1] += x[1] / d.length; });
        var s0 = Math.max(0, kes[e.i + ":" + e.u] || 0) + 12, yon = e.u ? -1 : 1, Mc = M0 - V * yon * (s0 + ort[0]), rr = 0, enb = 0; d.forEach(function (x) { rr += Math.pow(x[0] - ort[0], 2) + Math.pow(x[1] - ort[1], 2); });
        d.forEach(function (x) { var rx = yon * (x[0] - ort[0]), ry = x[1] - ort[1], n2 = 2 * d.length, fx = N / n2 - Mc * ry / (2 * rr), fy = V / n2 + Mc * rx / (2 * rr); enb = Math.max(enb, Math.hypot(Math.abs(fx) + Math.abs(My) / e.b / d.length, Math.abs(fy) + Math.abs(T) / e.b / d.length)); });
        var yir = B.cap * Math.min(t, PLAKA) * AL.ezilme, dayan = Math.min(B.kes, yir), r = { oran: enb / dayan, uye: e.i, uc: e.u, el: el, p: q, tur: yir < B.kes ? "yirtik" : "makas", kuvvet: enb, dayan: dayan }; R.baglar.push(r); if (r.oran > R.bag.oran) R.bag = r;
      });
    });
  }
  function burkYeri(R) { /* burkulma biçiminde en çok eğilen basınç elemanı */
    var top = {}, enb = 0, A = R.A, f = R.burk.bicim; A.E.forEach(function (e, i) { if (R.N[i] >= 0) return; var u = yerelU(e, f), w = e.k.Iz * Math.pow(u[11] - u[5], 2) + e.k.Iy * Math.pow(u[10] - u[4], 2); top[e.u] = (top[e.u] || 0) + w; }); Object.keys(top).forEach(function (k) { if (top[k] > enb) { enb = top[k]; R.burk.uye = +k; } });
    var en = -1; A.E.forEach(function (e, i) { if (e.u !== R.burk.uye) return; var u = yerelU(e, f), w = Math.hypot(u[11] - u[5], u[10] - u[4]); if (w > en) { en = w; R.burk.el = i; R.burk.j = e.j; } });
  }
  function sec(R) { /* ilk hangisi biter */
    var a = [["akma", 1 / R.akma.oran, R.akma], ["bag", 1 / (R.bag.oran || 1e-9), R.bag]]; if (R.burk) a.push(["burkulma", R.burk.kat, R.burk]); a.sort(function (x, y) { return x[1] - y[1]; }); R.kat = a[0][1]; R.neden = a[0][0]; R.yer = a[0][2];
  }
  /* Kırılma zinciri: yük kat'a çıkınca sırayla nereler gider. Yapı ayakta kalırsa durur. */
  function cokus(M, durum, R, kat) {
    var z = [], k = {}, r = R, n; for (n = 0; n < 7; n++) {
      if (!r || r.oynar || r.kat > kat * 1.0001) break; var y = r.yer, t = r.neden, el = y.el; z.push({ tur: t, el: el, uye: y.uye, j: R.A.E[el].j, uc: y.uc, bag: t === "bag" ? y.tur : null, u: y.u || 0, yon: t === "akma" ? [y.g[1], y.g[2]] : null });
      k[el] = t === "bag" ? [1e-7, 1e-7] : t === "burkulma" ? [0.02, 1e-4] : [1, 1e-4]; r = cozum(M, durum, k);
    } return { zincir: z, ayakta: !!(r && !r.oynar && !r.eksik && z.length < 7), son: r };
  }
  function sina(M, durumlar) { return durumlar.map(function (d) { return cozum(M, d); }); }

  return { G: G, AL: AL, STOK: STOK, BAG: BAG, PLAKA: PLAKA, boyut: boyut, kesit: kesit, delikCap: delikCap, ad: ad, boyu: boyu, gecer: gecer, elSay: elSay, ustunde: ustunde, cakisir: cakisir, uclar: uclar, gecenler: gecenler, kesme: kesme, desen: desen, adetler: adetler, bagi: bagi, uclu: uclu, dugumler: dugumler, kutle: kutle, cozum: cozum, cokus: cokus, sina: sina };
});
