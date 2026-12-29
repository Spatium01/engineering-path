/* Kırılma sonrası hareket: sağlam kalan parçalar katı kümedir, kırılan yer mafsal olur. Şekil eşleme ile çözülür; hesap değil, görüntüdür. */
(function (kok, yap) { if (typeof module === "object" && module.exports) module.exports = yap(); else kok.YIKIM = yap(); })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  /* ag: hesap ağı, P0: [x,y,z] düğüm yerleri (birim), zincir: kırılanlar, sabit: tutulan düğümler, yuk: [{q, kutle, iv:[x,y,z], son}] */
  function kur(A, P0, zincir, mesnet, yuk, g) {
    var p = P0.map(function (q) { return { x: q.slice(), o: q.slice(), v: [0, 0, 0], w: 1, m: 1, r: q.slice() }; }), ist = A.ist.map(function (l) { return l.slice(); }), kir = {}, E = A.E.map(function (e) { return { a: e.a, b: e.b, u: e.u, j: e.j }; }), ek = [], bas = {};
    A.E.forEach(function (e, i) { if (!(e.u in bas)) bas[e.u] = i; });
    zincir.forEach(function (z) {
      if (z.tur === "bag") { var d = z.uc ? ist[z.uye].length - 1 : 0, es = ist[z.uye][d], y = p.push({ x: p[es].x.slice(), o: p[es].x.slice(), v: [0, 0, 0], w: 1, m: 1, r: p[es].x.slice(), kok: es }) - 1; ist[z.uye][d] = y; var e = E[z.el]; if (z.uc) e.b = y; else e.a = y; return; }
      kir[z.el] = 1; if (z.tur === "burkulma") { var n = ist[z.uye].length - 1, b = bas[z.uye], sol = z.j, sag = z.j; while (sol > 0 && !paylas(A, z.uye, sol)) sol--; while (sag < n - 1 && !paylas(A, z.uye, sag + 1)) sag++; kir[b + sol] = 1; kir[b + sag] = 1; }
    });
    var ata = p.map(function (_, i) { return i; }); function bul(i) { while (ata[i] !== i) i = ata[i] = ata[ata[i]]; return i; } E.forEach(function (e, i) { if (!kir[i]) ata[bul(e.a)] = bul(e.b); });
    var K = {}; p.forEach(function (_, i) { var r = bul(i); (K[r] = K[r] || { l: [], q: [0, 0, 0, 1] }).l.push(i); });
    Object.keys(kir).forEach(function (i) { var e = E[i], a = p[e.a].x, b = p[e.b].x, o = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], y = p.push({ x: o.slice(), o: o.slice(), v: [0, 0, 0], w: 1, m: 0.6, r: o.slice(), orta: [e.a, e.b] }) - 1; K[bul(e.a)].l.push(y); if (bul(e.a) !== bul(e.b)) K[bul(e.b)].l.push(y); });
    (yuk || []).forEach(function (y) { p[y.q].m += y.kutle; });
    mesnet.forEach(function (s) { p[s.q].w = 0; }); var sab = {}; mesnet.forEach(function (s) { if (s.t !== "mafsal" && s.t !== "kayar") sab[bul(s.q)] = 1; });
    var kume = Object.keys(K).map(function (r) { var k = K[r]; k.sabit = !!sab[r]; if (k.sabit) k.l.forEach(function (i) { p[i].w = 0; }); var M = 0, c = [0, 0, 0]; k.l.forEach(function (i) { var q = p[i], m = q.w ? q.m : 1e4; k.m = k.m || []; k.m.push(m); M += m; for (var j = 0; j < 3; j++) c[j] += m * q.x[j]; }); k.M = M; k.c0 = c.map(function (v) { return v / M; }); k.d = k.l.map(function (i) { var q = p[i].x; return [q[0] - k.c0[0], q[1] - k.c0[1], q[2] - k.c0[2]]; }); if (k.l.length < 3) k.d.push([0, 0, 0]); return k; });
    var kimin = p.map(function () { return null; }); kume.forEach(function (k) { k.l.forEach(function (i) { if (!kimin[i]) kimin[i] = k; }); });
    return { p: p, ist: ist, kume: kume, kimin: kimin, f: 1, yuk: yuk || [], g: g, t: 0, hiz: 1 };
  }
  function paylas(A, u, st) { var n = A.ist[u][st]; return A.ist.some(function (l, i) { return i !== u && l.indexOf(n) >= 0; }); }
  function dondur(q, v) { var x = q[0], y = q[1], z = q[2], w = q[3], tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; }
  function esle(S, k) { /* kütle merkezine göre en iyi dönme (Müller 2016) */
    var c = [0, 0, 0], i, j, n = k.l.length, a = [0, 0, 0, 0, 0, 0, 0, 0, 0], p = S.p, x; for (i = 0; i < n; i++) { x = p[k.l[i]].x; for (j = 0; j < 3; j++) c[j] += k.m[i] * x[j] / k.M; }
    for (i = 0; i < n; i++) { x = p[k.l[i]].x; var d = k.d[i], m = k.m[i]; for (j = 0; j < 3; j++) { var e = (x[j] - c[j]) * m; a[j] += e * d[0]; a[3 + j] += e * d[1]; a[6 + j] += e * d[2]; } }
    /* çubuk gibi dizilmiş kümede eksen dönmesi belirsiz kalır; küçük birim matris onu eski yönde tutar */
    var iz = 0; for (i = 0; i < n; i++) iz += k.m[i] * (k.d[i][0] * k.d[i][0] + k.d[i][1] * k.d[i][1] + k.d[i][2] * k.d[i][2]); [0, 1, 2].forEach(function (s) { var b = [0, 0, 0]; b[s] = iz * 0.002 + 1e-9; var r = dondur(k.q, b); a[s * 3] += r[0]; a[s * 3 + 1] += r[1]; a[s * 3 + 2] += r[2]; });
    for (var it = 0; it < 6; it++) { var R = [dondur(k.q, [1, 0, 0]), dondur(k.q, [0, 1, 0]), dondur(k.q, [0, 0, 1])], w = [0, 0, 0], b = 1e-9; for (i = 0; i < 3; i++) { var r = R[i], s = [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]]; w[0] += r[1] * s[2] - r[2] * s[1]; w[1] += r[2] * s[0] - r[0] * s[2]; w[2] += r[0] * s[1] - r[1] * s[0]; b += r[0] * s[0] + r[1] * s[1] + r[2] * s[2]; } b = 1 / Math.abs(b); var ac = Math.hypot(w[0], w[1], w[2]) * b; if (ac < 1e-7) break; var h = Math.sin(ac / 2) / ac * b, q = [w[0] * h, w[1] * h, w[2] * h, Math.cos(ac / 2)], o = k.q; k.q = [q[3] * o[0] + q[0] * o[3] + q[1] * o[2] - q[2] * o[1], q[3] * o[1] - q[0] * o[2] + q[1] * o[3] + q[2] * o[0], q[3] * o[2] + q[0] * o[1] - q[1] * o[0] + q[2] * o[3], q[3] * o[3] - q[0] * o[0] - q[1] * o[1] - q[2] * o[2]]; var l = Math.hypot(k.q[0], k.q[1], k.q[2], k.q[3]); k.q = k.q.map(function (v) { return v / l; }); }
    k.c = c;
  }
  function adim(S, dt) {
    var p = S.p, i, j, it; S.t += dt; S.f = S.bosta ? Math.exp(-5 * S.t) * Math.cos(34 * S.t) : 1; if (S.bosta) S.kume.forEach(function (k) { if (k.sabit) k.l.forEach(function (i) { var b = S.bosta[i]; if (b) for (j = 0; j < 3; j++) p[i].x[j] = b[j] + (p[i].r[j] - b[j]) * S.f; }); });
    p.forEach(function (q) { q.o = q.x.slice(); if (!q.w) return; for (j = 0; j < 3; j++) { q.v[j] = (q.v[j] + S.g[j] * dt) * (1 - 0.9 * dt); q.x[j] += q.v[j] * dt; } });
    S.yuk.forEach(function (y) { var q = p[y.q]; if (y.cek) { q.x[1] = q.r[1] + y.cek * (1 - Math.exp(-5 * S.t)); return; } if (!q.w || !y.iv) return; var yol = 0; for (j = 0; j < 3; j++) yol += (q.x[j] - q.r[j]) * y.iv[j]; yol /= Math.hypot(y.iv[0], y.iv[1], y.iv[2]) || 1; if (yol > (y.son || 1)) return; for (j = 0; j < 3; j++) q.x[j] += y.iv[j] * dt * dt; });
    for (it = 0; it < 10; it++) S.kume.forEach(function (k) { if (k.sabit) return; esle(S, k); for (i = 0; i < k.l.length; i++) { var q = p[k.l[i]]; if (!q.w) continue; var d = dondur(k.q, k.d[i]); for (j = 0; j < 3; j++) q.x[j] = k.c[j] + d[j]; } if (S.yer != null) for (i = 0; i < k.l.length; i++) { q = p[k.l[i]]; var alt = S.yer + (q.alt || 0.16); if (q.w && q.x[S.ek] < alt) { q.x[S.ek] = alt; for (j = 0; j < 3; j++) if (j !== S.ek) q.x[j] += (q.o[j] - q.x[j]) * 0.25; } } });
    var e = 0; p.forEach(function (q) { if (!q.w) return; for (j = 0; j < 3; j++) q.v[j] = (q.x[j] - q.o[j]) / dt; e = Math.max(e, Math.hypot(q.v[0], q.v[1], q.v[2])); }); S.enhiz = e; return S;
  }
  return { kur: kur, adim: adim, dondur: dondur };
});
