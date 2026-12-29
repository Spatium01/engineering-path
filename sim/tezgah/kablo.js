/* Kablonun kendisi: 16 noktalı ip. Yerçekimi, bükülme sertliği, pano ve parça çarpışması; durulunca uyur. */
window.KABLO = (function () {
  "use strict";
  var T = THREE, N = 16, HALKA = 46, KENAR = 8, tup = [], i, j;
  for (i = 0; i < HALKA; i++) for (j = 0; j < KENAR; j++) { var a = i * (KENAR + 1) + j, b = a + KENAR + 1; tup.push(a, a + 1, b, b, a + 1, b + 1); }
  function Ip(damar, r) { /* damar: [renk], birden çoksa birbirine burulur */
    this.r = r; this.p = new Float64Array(N * 3); this.o = new Float64Array(N * 3); this.boy = 1; this.uyku = 0; this.kopuk = false; this.g = new T.Group(); this.orta = new Float64Array((HALKA + 1) * 3); this.yol = new Float64Array(HALKA + 1); var ben = this;
    this.tel = damar.map(function (c) { var g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array((HALKA + 1) * (KENAR + 1) * 3), 3)); g.setAttribute("normal", new T.BufferAttribute(new Float32Array((HALKA + 1) * (KENAR + 1) * 3), 3)); g.setIndex(tup);
      var m = new T.MeshStandardMaterial({ color: EP.col(c), roughness: 0.42 }), o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; ben.g.add(o); return o; });
    this.renk = damar.map(function (c) { return EP.col(c); });
  }
  Ip.prototype = {
    /* A, B: [x,y,z]; uçları ve ilk gerçek çıkış yönleri (birim, B'ninki yoksa serbest uç) */
    uc: function (A, da, B, db) { this.A = A; this.da = da; this.B = B; this.db = db; var d = Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); this.boy = d * 1.1 + 0.55; this.uyku = 0; },
    ser: function () { /* ilk biçim: hafif kemer */ for (var i = 0; i < N; i++) { var t = i / (N - 1), k = i * 3; for (var j = 0; j < 3; j++) this.p[k + j] = this.o[k + j] = this.A[j] + (this.B[j] - this.A[j]) * t + (j === 1 ? Math.sin(t * Math.PI) * 0.7 : j === 2 ? Math.sin(t * Math.PI) * 0.12 * (this.yan || 0) : 0); } },
    tut: function () { var p = this.p, s = this.boy / (N - 1), j, e = 3 * (N - 1); for (j = 0; j < 3; j++) { p[j] = this.A[j]; p[3 + j] = this.A[j] + this.da[j] * s; if (!this.db) p[e + j] = this.B[j]; else { p[e + j] = this.B[j]; p[e - 3 + j] = this.B[j] + this.db[j] * s; } } },
    adim: function (kutular) {
      if (this.uyku > 24) return false; var p = this.p, o = this.o, s = this.boy / (N - 1), i, j, k, t, r = this.r, en = 0;
      for (i = 0; i < N * 3; i++) { t = p[i]; p[i] += (p[i] - o[i]) * 0.9 - (i % 3 === 1 ? 0.0045 : 0); o[i] = t; }
      for (k = 0; k < 14; k++) {
        this.tut();
        for (i = 0; i < N - 1; i++) if (!(this.kopuk && i === 7)) bag(p, i, i + 1, s, 0.5, false);
        for (i = 0; i < N - 2; i++) if (!(this.kopuk && (i === 6 || i === 7))) bag(p, i, i + 2, s * 1.86, 0.22, true);
        for (i = 1; i < N - 1; i++) { j = i * 3; if (p[j + 1] < r) { p[j + 1] = r; o[j] += (p[j] - o[j]) * 0.4; o[j + 2] += (p[j + 2] - o[j + 2]) * 0.4; } kutular.forEach(function (q) { it(p, j, q, r); }); }
      }
      this.tut(); for (i = 0; i < N * 3; i++) { t = Math.abs(p[i] - o[i]); if (t > en) en = t; } this.uyku = en < 0.006 ? this.uyku + 1 : 0; return true;
    },
    ciz: function () { /* Catmull-Rom orta çizgi, sonra her damar için boru */
      var p = this.p, c = this.orta, i, j, d, n = this.tel.length, R = this.r, kop = this.kopuk ? HALKA * 7.5 / (N - 1) : -9;
      for (i = 0; i <= HALKA; i++) { var u = i / HALKA * (N - 1), s = Math.min(N - 2, Math.floor(u)), t = u - s, a = Math.max(0, s - 1) * 3, b = s * 3, e = (s + 1) * 3, f = Math.min(N - 1, s + 2) * 3; if (this.kopuk && s === 7) { t = t < 0.5 ? 0 : 1; }
        for (j = 0; j < 3; j++) { var A = p[a + j], B = p[b + j], C = p[e + j], D = p[f + j]; c[i * 3 + j] = 0.5 * (2 * B + (C - A) * t + (2 * A - 5 * B + 4 * C - D) * t * t + (3 * B - A - 3 * C + D) * t * t * t); }
        this.yol[i] = i ? this.yol[i - 1] + Math.hypot(c[i * 3] - c[i * 3 - 3], c[i * 3 + 1] - c[i * 3 - 2], c[i * 3 + 2] - c[i * 3 - 1]) : 0; }
      for (d = 0; d < n; d++) { var g = this.tel[d].geometry, P = g.attributes.position.array, M = g.attributes.normal.array, q = 0, r = n > 1 ? R * 0.62 : R, k = n > 1 ? R * 0.62 : 0, ux = 0, uy = 1, uz = 0;
        for (i = 0; i <= HALKA; i++) { a = Math.max(0, i - 1) * 3; b = Math.min(HALKA, i + 1) * 3; var x = c[b] - c[a], y = c[b + 1] - c[a + 1], z = c[b + 2] - c[a + 2], l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; var o = ux * x + uy * y + uz * z; ux -= o * x; uy -= o * y; uz -= o * z; l = Math.hypot(ux, uy, uz); if (l < 1e-4) { ux = 1; uy = 0; uz = 0; o = x; ux -= o * x; uy -= o * y; uz -= o * z; l = Math.hypot(ux, uy, uz) || 1; } ux /= l; uy /= l; uz /= l; var vx = y * uz - z * uy, vy = z * ux - x * uz, vz = x * uy - y * ux, w = i * 0.55 + d / n * Math.PI * 2, cw = Math.cos(w) * k, sw = Math.sin(w) * k, rr = Math.abs(i - kop) < 1.2 ? 0 : r;
          for (j = 0; j <= KENAR; j++, q += 3) { var h = j / KENAR * Math.PI * 2, ch = Math.cos(h), sh = Math.sin(h), nx = ux * ch + vx * sh, ny = uy * ch + vy * sh, nz = uz * ch + vz * sh; M[q] = nx; M[q + 1] = ny; M[q + 2] = nz; P[q] = c[i * 3] + ux * cw + vx * sw + nx * rr; P[q + 1] = c[i * 3 + 1] + uy * cw + vy * sw + ny * rr; P[q + 2] = c[i * 3 + 2] + uz * cw + vz * sw + nz * rr; } }
        g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }
    },
    nokta: function (s, v) { /* yol boyunca s birim ilerideki yer */ var y = this.yol, a = 0, b = HALKA, m; while (b - a > 1) { m = (a + b) >> 1; if (y[m] <= s) a = m; else b = m; } var t = (s - y[a]) / (y[b] - y[a] || 1), c = this.orta; return v.set(c[a * 3] + (c[b * 3] - c[a * 3]) * t, c[a * 3 + 1] + (c[b * 3 + 1] - c[a * 3 + 1]) * t, c[a * 3 + 2] + (c[b * 3 + 2] - c[a * 3 + 2]) * t); },
    at: function () { this.tel.forEach(function (o) { o.geometry.dispose(); o.material.dispose(); }); if (this.g.parent) this.g.parent.remove(this.g); }
  };
  function bag(p, i, j, s, k, yalnizAc) { i *= 3; j *= 3; var x = p[j] - p[i], y = p[j + 1] - p[i + 1], z = p[j + 2] - p[i + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6; if (yalnizAc && l > s) return; var f = (l - s) / l * k; x *= f; y *= f; z *= f; p[i] += x; p[i + 1] += y; p[i + 2] += z; p[j] -= x; p[j + 1] -= y; p[j + 2] -= z; }
  function it(p, j, q, r) { /* q: [xmin, xmax, ymax, zmin, zmax]; en yakın yüzden dışarı */
    var a = p[j] - q[0] + r, b = q[1] + r - p[j], c = q[2] + r - p[j + 1], d = p[j + 2] - q[3] + r, e = q[4] + r - p[j + 2]; if (a <= 0 || b <= 0 || c <= 0 || d <= 0 || e <= 0) return; var m = Math.min(a, b, c, d, e); if (m === c) p[j + 1] += c; else if (m === a) p[j] -= a; else if (m === b) p[j] += b; else if (m === d) p[j + 2] -= d; else p[j + 2] += e;
  }
  return { Ip: Ip };
})();
