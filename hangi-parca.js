/* Hangi parça?: üç görünüşten dört parçanın doğrusunu bul. Seçilen parça çizimin üstünde yuvarlanır ve her görünüşe oturur.
   Görünüşler elle çizilmez: aynı küp ağından hem 3B yüzeyler hem kenarlar üretilir, kenarın önü kapalıysa kesik çizgi olur.
   Yerleşim ders c09l01 ile aynı: önden görünüşün sağında soldan, altında üstten görünüş (ISO-E, birinci izdüşüm). Parçalar örnektir.
   Kayıt: "ep-hangi" bitirilen turların kimlikleri. */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var R = 0.34, N = 8, PI = Math.PI, EKS = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  /* Parça = kutu + işlemler. x sağa, y yukarı, z öne; aralıklar dahil. "-" boşalt · "c" cep: boşluktur, yarı saydam turda yüzü görünür · "+" doldur · "d" delik (eksen) · "p" silindir (eksen) · "k" kama (kesilen köşenin iki yönü). ic: parçalar yarı saydam çizilir, içteki delik görünür */
  var TUR = [
    { id: "basamak", s: "Basamağı bul", d: [3, 3, 3, ["-", 0, 2, 2, 2, 1, 2]], y: [[3, 3, 3, ["-", 0, 2, 2, 2, 1, 1]], [3, 3, 3, ["-", 0, 2, 1, 2, 1, 2]], [3, 3, 3, ["-", 1, 2, 2, 2, 1, 2]]], n: "Soldan görünüş basamağın derinliğini ve yüksekliğini gösterdi." },
    { id: "kose", s: "Köşeden ne kadar kesilmiş?", d: [3, 2, 3, ["-", 2, 2, 1, 1, 2, 2]], y: [[3, 2, 3, ["-", 1, 2, 1, 1, 2, 2]], [3, 2, 3, ["-", 2, 2, 1, 1, 1, 2]], [3, 2, 3, ["-", 2, 2, 0, 1, 2, 2]]], n: "Kesiğin enini üstten görünüş, ne kadar aşağı indiğini önden görünüş gösterdi." },
    { id: "kama", s: "Eğik yüzeyi ara", d: [3, 2, 3, ["-", 0, 2, 1, 1, 2, 2], ["k", 0, 2, 1, 1, 1, 1, "+y", "+z"]], y: [[3, 2, 3, ["-", 0, 2, 1, 1, 1, 2]], [3, 2, 3, ["k", 0, 2, 1, 1, 2, 2, "+y", "+z"]], [3, 2, 3, ["-", 0, 2, 1, 1, 2, 2]]], n: "Eğik yüzey önden ve üstten düz görünür. Onu yalnız soldan görünüş ele verir." },
    { id: "delik", ic: 1, s: "Kesik çizgi, arkada kalan kenardır", d: [3, 2, 3, ["d", 1, 1, 0, 1, 1, 1, "y"]], y: [[3, 2, 3, ["d", 1, 1, 0, 1, 0, 0, "y"]], [3, 2, 3, ["d", 1, 1, 1, 1, 0, 2, "z"]], [3, 2, 3, ["d", 1, 1, 1, 1, 1, 1, "y"]]], n: "Kesik çizgiler alta kadar indi: delik parçayı boydan boya geçiyor." },
    { id: "kanal", s: "Kanalın iki yanı aynı mı?", d: [3, 3, 3, ["-", 1, 1, 1, 2, 0, 2], ["-", 0, 0, 2, 2, 0, 2]], y: [[3, 3, 3, ["-", 1, 1, 1, 2, 0, 2]], [3, 3, 3, ["-", 1, 1, 1, 2, 1, 2], ["-", 0, 0, 2, 2, 0, 2]], [3, 3, 3, ["-", 1, 1, 2, 2, 0, 2], ["-", 0, 0, 2, 2, 0, 2]]], n: "Önden görünüş alçak yanı, üstten görünüş kanalın boydan boya gittiğini gösterdi." },
    { id: "pim", s: "Pim nerede duruyor?", d: [3, 3, 3, ["-", 0, 2, 1, 2, 0, 2], ["+", 0, 2, 1, 1, 0, 0], ["p", 2, 2, 1, 2, 2, 2, "y"]], y: [[3, 3, 3, ["-", 0, 2, 1, 2, 0, 2], ["+", 0, 2, 1, 1, 0, 0], ["p", 2, 2, 1, 1, 2, 2, "y"]], [3, 3, 3, ["-", 0, 2, 1, 2, 0, 2], ["+", 0, 2, 1, 1, 0, 0], ["p", 0, 0, 1, 2, 2, 2, "y"]], [3, 3, 3, ["-", 0, 2, 1, 2, 0, 2], ["+", 0, 2, 1, 1, 0, 0], ["p", 2, 2, 1, 2, 1, 1, "y"]]], n: "Pimin yerini üstten, boyunu önden görünüş verdi." },
    { id: "braket", s: "Motor braketi: delik ve destek nerede?", d: [3, 3, 3, ["-", 0, 2, 1, 2, 1, 2], ["d", 1, 1, 2, 2, 0, 0, "z"], ["k", 0, 0, 1, 1, 1, 1, "+y", "+z"]], y: [[3, 3, 3, ["-", 0, 2, 1, 2, 1, 2], ["d", 1, 1, 2, 2, 0, 0, "z"], ["k", 2, 2, 1, 1, 1, 1, "+y", "+z"]], [3, 3, 3, ["-", 0, 2, 1, 2, 1, 2], ["d", 1, 1, 2, 2, 0, 0, "z"], ["+", 0, 0, 1, 1, 1, 1]], [3, 3, 3, ["-", 0, 2, 1, 2, 1, 2], ["d", 1, 1, 1, 1, 0, 0, "z"], ["k", 0, 0, 1, 1, 1, 1, "+y", "+z"]]], n: "Desteğin eğimi soldan, hangi yanda durduğu önden göründü." },
    { id: "gizli", ic: 1, s: "Bu kez fark içeride", d: [3, 3, 3, ["d", 1, 1, 1, 2, 1, 1, "y"], ["d", 0, 0, 1, 1, 1, 1, "x"], ["k", 0, 2, 2, 2, 2, 2, "+y", "+z"]], y: [[3, 3, 3, ["d", 1, 1, 1, 2, 1, 1, "y"], ["d", 2, 2, 1, 1, 1, 1, "x"], ["k", 0, 2, 2, 2, 2, 2, "+y", "+z"]], [3, 3, 3, ["d", 1, 1, 0, 2, 1, 1, "y"], ["d", 0, 0, 1, 1, 1, 1, "x"], ["k", 0, 2, 2, 2, 2, 2, "+y", "+z"]], [3, 3, 3, ["d", 1, 1, 1, 2, 1, 1, "y"], ["d", 1, 1, 1, 1, 0, 0, "z"], ["k", 0, 2, 2, 2, 2, 2, "+y", "+z"]]], n: "Yan delik solda, dik delik alta varmadan bitiyor. İkisini de kesik çizgiler söyledi." },
    { id: "pah", s: "Hangi kenar kırılmış?", d: [3, 2, 3, ["k", 2, 2, 1, 1, 0, 2, "+y", "+x"]], y: [[3, 2, 3, ["k", 2, 2, 1, 1, 1, 2, "+y", "+x"]], [3, 2, 3, ["-", 2, 2, 1, 1, 0, 2]], [3, 2, 3, ["k", 2, 2, 1, 1, 0, 2, "+y", "+x"], ["k", 0, 0, 1, 1, 0, 2, "+y", "-x"]]], n: "Pahın eğimini önden, kenar boyunca gittiğini üstten görünüş gösterdi." },
    { id: "merdiven", s: "Kaç basamak var, ne kadar geniş?", d: [3, 3, 3, ["-", 0, 2, 1, 2, 2, 2], ["-", 0, 2, 2, 2, 1, 1]], y: [[3, 3, 3, ["-", 0, 1, 1, 2, 2, 2], ["-", 0, 1, 2, 2, 1, 1]], [3, 3, 3, ["-", 0, 2, 1, 2, 2, 2]], [3, 3, 3, ["-", 0, 2, 2, 2, 1, 2], ["-", 2, 2, 1, 1, 2, 2]]], n: "Soldan görünüş basamakları saydı. Önden görünüş duvardan duvara gittiklerini gösterdi." },
    { id: "ayna", s: "Ayna eşine dikkat", d: [3, 3, 3, ["-", 0, 2, 1, 2, 0, 2], ["+", 0, 0, 1, 2, 0, 0], ["+", 1, 1, 1, 1, 0, 0]], y: [[3, 3, 3, ["-", 0, 2, 1, 2, 0, 2], ["+", 2, 2, 1, 2, 0, 0], ["+", 1, 1, 1, 1, 0, 0]], [3, 3, 3, ["-", 0, 2, 1, 2, 0, 2], ["+", 0, 0, 1, 2, 0, 0], ["+", 1, 2, 1, 1, 0, 0]], [3, 3, 3, ["-", 0, 2, 1, 2, 0, 2], ["+", 0, 1, 1, 2, 0, 0]]], n: "Ayna eşi çevirince bile aynı parça olmaz. Uzun ucun hangi yanda olduğunu önden görünüş söyledi." },
    { id: "cep", ic: 1, s: "Cebin dibi nerede?", d: [3, 3, 3, ["c", 1, 1, 1, 2, 1, 1]], y: [[3, 3, 3, ["c", 1, 1, 2, 2, 1, 1]], [3, 3, 3, ["c", 1, 1, 0, 2, 1, 1]], [3, 3, 3, ["c", 1, 1, 1, 2, 1, 2]]], n: "Üstten bakınca cebin dibi belli olmaz. Derinliği önden görünüşteki kesik çizgi verdi." },
    { id: "capraz", ic: 1, s: "Hangi delik üstte?", d: [3, 3, 3, ["d", 0, 2, 0, 0, 1, 1, "x"], ["d", 1, 1, 2, 2, 0, 2, "z"]], y: [[3, 3, 3, ["d", 0, 2, 0, 0, 1, 1, "x"], ["d", 1, 1, 2, 2, 2, 2, "z"]], [3, 3, 3, ["d", 0, 1, 0, 0, 1, 1, "x"], ["d", 1, 1, 2, 2, 0, 2, "z"]], [3, 3, 3, ["d", 0, 2, 1, 1, 1, 1, "x"], ["d", 1, 1, 2, 2, 0, 2, "z"]]], n: "Delik, baktığın yönde daire olur. Öteki iki görünüşte boyunu kesik çizgiler verir." },
    { id: "govde", ic: 1, s: "Cep alttan mı, üstten mi?", d: [3, 3, 3, ["c", 1, 1, 0, 1, 1, 1], ["d", 2, 2, 0, 0, 1, 1, "x"], ["k", 0, 2, 2, 2, 2, 2, "+y", "+z"]], y: [[3, 3, 3, ["c", 1, 1, 1, 2, 1, 1], ["d", 2, 2, 1, 1, 1, 1, "x"], ["k", 0, 2, 2, 2, 2, 2, "+y", "+z"]], [3, 3, 3, ["c", 1, 1, 0, 1, 1, 1], ["d", 0, 0, 0, 0, 1, 1, "x"], ["k", 0, 2, 2, 2, 2, 2, "+y", "+z"]], [3, 3, 3, ["c", 1, 1, 0, 2, 1, 1], ["d", 2, 2, 0, 0, 1, 1, "x"], ["k", 0, 2, 2, 2, 2, 2, "+y", "+z"]]], n: "Üstten görünüşte cep kesik çizgili: ağzı altta. Yan deliğin sağda olduğunu önden görünüş gösterdi." }
  ];
  /* görünüş: göz yönü, kâğıtta sağ, kâğıtta aşağı */
  var GOR = [{ id: "on", ad: "Önden", g: [0, 0, 1], u: [1, 0, 0], v: [0, -1, 0] }, { id: "sol", ad: "Soldan", g: [-1, 0, 0], u: [0, 0, 1], v: [0, -1, 0] }, { id: "ust", ad: "Üstten", g: [0, 1, 0], u: [1, 0, 0], v: [0, 0, 1] }];
  function nok(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function ek(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function eks(h) { return "xyz".indexOf(h); }

  function kur(t) {
    var w = t[0], h = t[1], d = t[2], C = {}, POL = [], x, y, z;
    for (x = 0; x < w; x++) for (y = 0; y < h; y++) for (z = 0; z < d; z++) C[[x, y, z]] = { t: "+" };
    t.slice(3).forEach(function (o) { for (x = o[1]; x <= o[2]; x++) for (y = o[3]; y <= o[4]; y++) for (z = o[5]; z <= o[6]; z++) if (o[0] === "-") delete C[[x, y, z]]; else C[[x, y, z]] = o[0] === "k" ? { t: "k", a: eks(o[7][1]), sa: o[7][0] === "+" ? 1 : -1, b: eks(o[8][1]), sb: o[8][0] === "+" ? 1 : -1 } : { t: o[0], a: eks(o[7] || "x") }; });
    /* hücrenin e eksenine dik yüzünde, q yönündeki çeyrek dolu mu: [daire dışı, daire içi] */
    function dolu(c, e, s, qe, qs) { if (!c || c.t === "c") return [0, 0]; if (c.t === "d") return e === c.a ? [1, 0] : [1, 1]; if (c.t === "p") return e === c.a ? [0, 1] : [0, 0]; if (c.t === "k") { var v = e === c.a ? s !== c.sa : e === c.b ? s !== c.sb : qe === c.a ? qs !== c.sa : qs !== c.sb; return [+v, +v]; } return [1, 1]; }
    function ara(o, u) { return ek(o, [u[0] - o[0], u[1] - o[1], u[2] - o[2]], R / Math.SQRT1_2); }
    function pol(p, n, uc, ic) { POL.push({ p: p, n: n, ic: ic, u: uc || p.slice(2).map(function (_, i) { return [p[0], p[i + 1], p[i + 2]]; }) }); }
    /* birim yüzler: iki komşu hücreden yalnız biri doluysa yüzey vardır */
    [0, 1, 2].forEach(function (e) { var i = (e + 1) % 3, j = (e + 2) % 3, bo = [w, h, d], m = [0, 0, 0]; for (m[e] = 0; m[e] <= bo[e]; m[e]++) for (m[i] = 0; m[i] < bo[i]; m[i]++) for (m[j] = 0; m[j] < bo[j]; m[j]++) {
      var B = C[m], A = C[ek(m, EKS[e], -1)], o = ek(ek(m, EKS[i], 0.5), EKS[j], 0.5); if (!A && !B) continue;
      [0, 1, 2, 3].forEach(function (k) { var qe = k % 2 ? j : i, qs = k < 2 ? 1 : -1, fa = dolu(A, e, 1, qe, qs), fb = dolu(B, e, -1, qe, qs), t0 = k * PI / 2 - PI / 4, yay = [], kenar = [], q; function nk(r, a) { return ek(ek(o, EKS[i], r * Math.cos(a)), EKS[j], r * Math.sin(a)); }
        for (q = 0; q <= N; q++) { yay.push(nk(R, t0 + q / N * PI / 2)); } var a1 = nk(Math.SQRT1_2, t0), a2 = nk(Math.SQRT1_2, t0 + PI / 2); for (q = 0; q <= N; q++) kenar.push(ek(a1, [a2[0] - a1[0], a2[1] - a1[1], a2[2] - a1[2]], q / N));
        [0, 1].forEach(function (ic) { if (fa[ic] === fb[ic]) return; var n = EKS[e].map(function (v) { return v * (fa[ic] ? 1 : -1); }), uc = [], bos = fa[ic] ? B : A; if (ic) return pol([o].concat(yay), n, null, !!bos && /[dc]/.test(bos.t)); for (q = 0; q < N; q++) uc.push([yay[q], kenar[q], kenar[q + 1]], [yay[q], kenar[q + 1], yay[q + 1]]); pol(yay.concat([a2, a1]), n, uc, !!bos && bos.t === "c"); }); });
    } });
    Object.keys(C).forEach(function (k) { var c = C[k], o = k.split(",").map(function (v) { return +v + 0.5; }), q; if (c.t === "k") { var s = 3 - c.a - c.b, u = ek(ek(o, EKS[c.a], c.sa / 2), EKS[c.b], -c.sb / 2), v = ek(ek(o, EKS[c.a], -c.sa / 2), EKS[c.b], c.sb / 2), r = Math.SQRT1_2, h; h = [u, ara(o, u), o, ara(o, v), v]; pol(h.map(function (p) { return ek(p, EKS[s], -0.5); }).concat(h.reverse().map(function (p) { return ek(p, EKS[s], 0.5); })), ek(ek([0, 0, 0], EKS[c.a], c.sa * r), EKS[c.b], c.sb * r)); }
      if (c.t === "d" || c.t === "p") { var i = (c.a + 1) % 3, j = (c.a + 2) % 3; for (q = 0; q < N * 4; q++) { var a = [q, q + 1].map(function (m) { var t = m / N * PI / 2 - PI / 4; return ek(ek(o, EKS[i], R * Math.cos(t)), EKS[j], R * Math.sin(t)); }), t = (q + 0.5) / N * PI / 2 - PI / 4, y = c.t === "p" ? 1 : -1; pol([ek(a[0], EKS[c.a], -0.5), ek(a[1], EKS[c.a], -0.5), ek(a[1], EKS[c.a], 0.5), ek(a[0], EKS[c.a], 0.5)], ek(ek([0, 0, 0], EKS[i], y * Math.cos(t)), EKS[j], y * Math.sin(t)), null, c.t === "d"); } } });
    var K = {}; function yz(p) { return p.map(function (v) { return Math.round(v * 1e4); }).join(); }
    POL.forEach(function (f) { f.p.forEach(function (a, i) { var b = f.p[(i + 1) % f.p.length], x = yz(a), y = yz(b), k = x < y ? x + "|" + y : y + "|" + x; (K[k] = K[k] || { a: a, b: b, n: [] }).n.push(f.n); }); });
    function icinde(p) { var m = p.map(Math.floor), c = C[m], q; if (!c || c.t === "c") return false; q = p.map(function (v, i) { return v - m[i] - 0.5; }); if (c.t === "k") return q[c.a] * c.sa + q[c.b] * c.sb < 0; if (c.t === "+") return true; var r = Math.hypot(q[(c.a + 1) % 3], q[(c.a + 2) % 3]); return c.t === "d" ? r > R : r < R; }
    return { b: [w, h, d], pol: POL, kenar: Object.keys(K).map(function (k) { return K[k]; }), icinde: icinde };
  }
  function kose(k) { return k.n.some(function (a, i) { return k.n.some(function (b, j) { return j > i && nok(a, b) < 0.8; }); }); }
  /* bir yönden bakınca çıkan çizgi parçaları: [u1, v1, u2, v2, görünür mü] */
  function gorunus(P, G) {
    var o = {}, uz = P.b[0] + P.b[1] + P.b[2];
    function acik(p) { for (var s = 0.012; s < uz; s += 0.04) if (P.icinde(ek(p, G.g, s))) return 0; return 1; }
    P.kenar.forEach(function (k) {
      if (!kose(k) && !(k.n.length === 2 && nok(k.n[0], G.g) * nok(k.n[1], G.g) < -1e-4)) return;
      var a = [nok(k.a, G.u), nok(k.a, G.v)], b = [nok(k.b, G.u), nok(k.b, G.v)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), bol = L > 0.99 && L < 1.01 ? [0, 0.5 - R, 0.5, 0.5 + R, 1] : L > 0.3 ? [0, 1 / 3, 2 / 3, 1] : [0, 1], i; if (L < 0.02) return;
      var dik = ek(ek([0, 0, 0], G.u, -(b[1] - a[1]) / L), G.v, (b[0] - a[0]) / L); if (a[0] > b[0] + 1e-6 || Math.abs(a[0] - b[0]) < 1e-6 && a[1] > b[1]) { i = a; a = b; b = i; i = { a: k.b, b: k.a }; } else i = k;
      var yon = [i.b[0] - i.a[0], i.b[1] - i.a[1], i.b[2] - i.a[2]]; for (i = i.a, L = 0; L < bol.length - 1; L++) { var m = ek(i, yon, (bol[L] + bol[L + 1]) / 2), g = acik(ek(m, dik, 0.004)) || acik(ek(m, dik, -0.004)), q = [0, 1].map(function (c) { return a[c] + (b[c] - a[c]) * bol[L]; }).concat([0, 1].map(function (c) { return a[c] + (b[c] - a[c]) * bol[L + 1]; })), n = q.map(function (v) { return Math.round(v * 500); }).join(); if (!o[n] || g > o[n][4]) o[n] = q.concat(g); }
    });
    /* yatay ve dikey çizgilerde üst üste binenler tek çizgi olur; görünen çizgi kesik olanı örter */
    var D = {}, son = {}; function koy(q) { son[q.slice(0, 4).map(function (v) { return Math.round(v * 500); }).join()] = q; }
    Object.keys(o).forEach(function (k) { var q = o[k], e = Math.abs(q[1] - q[3]) < 1e-6 ? 0 : Math.abs(q[0] - q[2]) < 1e-6 ? 1 : -1, c; if (e < 0) return koy(q); c = e + "|" + Math.round(q[1 - e] * 1e4); (D[c] = D[c] || []).push([Math.min(q[e], q[e + 2]), Math.max(q[e], q[e + 2]), q[4]]); });
    Object.keys(D).forEach(function (c) { var l = D[c], e = +c[0], y = c.slice(2) / 1e4, u = l.reduce(function (a, q) { return a.concat(q[0], q[1]); }, []).sort(function (a, b) { return a - b; }), acikta = null; u.forEach(function (a, i) { var b = u[i + 1], m = (a + b) / 2, g = -1; if (i + 1 < u.length && b - a > 1e-6) l.forEach(function (q) { if (q[0] < m && q[1] > m) g = Math.max(g, q[2]); }); else if (i + 1 < u.length) return; if (acikta && acikta[2] === g) return void (acikta[1] = b); if (acikta) koy(e ? [y, acikta[0], y, acikta[1], acikta[2]] : [acikta[0], y, acikta[1], y, acikta[2]]); acikta = g < 0 ? null : [a, b, g]; }); });
    return son;
  }
  function imza(o) { return Object.keys(o).map(function (k) { return k + (o[k][4] ? "+" : "-"); }).sort(); }
  /* iki çizimde ortak olmayan parçalar */
  function fark(a, b) { var B = {}; imza(b).forEach(function (k) { B[k] = 1; }); return imza(a).filter(function (k) { return !B[k]; }).map(function (k) { return a[k.slice(0, -1)]; }); }
  function ayni(a, b) { return !fark(a, b).length && !fark(b, a).length; }
  /* uç uca parçalar tek yola */
  function yol(l) { var uc = {}, s = ""; function z(x, y) { return Math.round(x * 500) + "," + Math.round(y * 500); } l = l.slice(); l.forEach(function (q) { [[0, 1], [2, 3]].forEach(function (i) { var k = z(q[i[0]], q[i[1]]); (uc[k] = uc[k] || []).push(q); }); });
    var son = new Set(); l.slice().sort(function (p, q) { return (uc[z(p[0], p[1])].length === 1 ? 0 : 1) - (uc[z(q[0], q[1])].length === 1 ? 0 : 1); }).forEach(function (q) { if (son.has(q)) return; son.add(q); var x = q[2], y = q[3], ox = x - q[0], oy = y - q[1], n; s += "M" + f(q[0]) + " " + f(q[1]) + "L" + f(x) + " " + f(y);
      for (;;) { n = uc[z(x, y)].filter(function (t) { return !son.has(t); }).map(function (t) { var ters = z(t[2], t[3]) === z(x, y), a = ters ? t[0] : t[2], b = ters ? t[1] : t[3]; return [t, a, b, ((a - x) * ox + (b - y) * oy) / Math.hypot(a - x, b - y) / Math.hypot(ox, oy)]; }).sort(function (a, b) { return b[3] - a[3]; })[0]; if (!n || n[3] < 0.7) break; son.add(n[0]); ox = n[1] - x; oy = n[2] - y; x = n[1]; y = n[2]; s += "L" + f(x) + " " + f(y); } }); return s; }
  function f(v) { return +v.toFixed(3); }
  /* ekran okuyucu için: şıkkın ve çizimin sözle anlatımı. Yerler birimle; parçada soldan, alttan, önden, çizimde kâğıdın solundan ve altından */
  function ond(v) { return String(+v.toFixed(1)).replace(".", ","); }
  function anlat(t) {
    var AD = { "-": "boşluk", c: "cep", "+": "dolgu" }, BAK = { "+x": "sağa", "-x": "sola", "+y": "yukarı", "-y": "aşağı", "+z": "öne", "-z": "arkaya" }, YON = { x: "yatay", y: "dikey", z: "önden arkaya" };
    return "En " + t[0] + ", boy " + t[1] + ", derinlik " + t[2] + ". " + t.slice(3).map(function (o) { return (AD[o[0]] || (o[0] === "k" ? BAK[o[7]] + " ve " + BAK[o[8]] + " bakan eğik yüz" : "") || YON[o[7]] + (o[0] === "d" ? " delik" : " silindir")) + ": soldan " + o[1] + "-" + (o[2] + 1) + ", alttan " + o[3] + "-" + (o[4] + 1) + ", önden " + (t[2] - 1 - o[6]) + "-" + (t[2] - o[5]); }).join("; ") + ".";
  }
  function resimAnlat(o) {
    var l = Object.keys(o).map(function (k) { return o[k]; }), u = [].concat.apply([], l.map(function (q) { return [q[0], q[2]]; })), v = [].concat.apply([], l.map(function (q) { return [q[1], q[3]]; })), x0 = Math.min.apply(0, u), x1 = Math.max.apply(0, u), y1 = Math.max.apply(0, v), y0 = Math.min.apply(0, v), kenar = 0, s = [], EGIK = {}, D = [];
    function tur(q) { return q[4] ? "" : "kesik "; } function es(a, b) { return Math.abs(a - b) < 1e-3; }
    l.forEach(function (q) { var dx = q[2] - q[0], dy = q[3] - q[1], a = Math.min(q[0], q[2]) - x0, b = Math.max(q[0], q[2]) - x0, c = y1 - Math.max(q[1], q[3]), e = y1 - Math.min(q[1], q[3]), k;
      if (es(dy, 0)) { if (es(b - a, x1 - x0) && (es(c, 0) || es(c, y1 - y0)) && q[4]) return void kenar++; s.push(tur(q) + "yatay çizgi: alttan " + ond(c) + ", soldan " + ond(a) + "-" + ond(b)); }
      else if (es(dx, 0)) { if (es(e - c, y1 - y0) && (es(a, 0) || es(a, x1 - x0)) && q[4]) return void kenar++; s.push(tur(q) + "dikey çizgi: soldan " + ond(a) + ", alttan " + ond(c) + "-" + ond(e)); }
      else if (es(Math.abs(dx), Math.abs(dy))) { k = [dx * dy > 0, Math.round(100 * (dx * dy > 0 ? q[1] - q[0] : q[1] + q[0])), q[4]].join(); if (!EGIK[k]) { EGIK[k] = { q: q, a: a, b: b, c: c, e: e }; } else { k = EGIK[k]; k.a = Math.min(k.a, a); k.b = Math.max(k.b, b); k.c = Math.min(k.c, c); k.e = Math.max(k.e, e); } }
      else { k = D.find(function (d) { return d.q[4] === q[4] && Math.hypot((d.a + d.b) / 2 - a, (d.c + d.e) / 2 - c) < 1; }); if (!k) D.push({ q: q, a: a, b: b, c: c, e: e }); else { k.a = Math.min(k.a, a); k.b = Math.max(k.b, b); k.c = Math.min(k.c, c); k.e = Math.max(k.e, e); } } });
    Object.keys(EGIK).forEach(function (k) { k = EGIK[k]; s.push(tur(k.q) + "eğik çizgi: soldan " + ond(k.a) + "-" + ond(k.b) + ", alttan " + ond(k.c) + "-" + ond(k.e)); }); D.forEach(function (k) { s.push(tur(k.q) + "daire: ortası soldan " + ond((k.a + k.b) / 2) + ", alttan " + ond((k.c + k.e) / 2)); });
    return "en " + ond(x1 - x0) + ", boy " + ond(y1 - y0) + (kenar === 4 ? " dikdörtgen" : ", " + kenar + " kenarı tam") + (s.length ? "; " + s.join("; ") : "") + ".";
  }
  if (typeof module !== "undefined") { module.exports = { TUR: TUR, GOR: GOR, kur: kur, gorunus: gorunus, ayni: ayni, fark: fark, yol: yol, anlat: anlat, resimAnlat: resimAnlat, DERS: ["c09l01", "Üç görünüş"] }; return; }
  /* ---------- 3B: bütün parçalar tek tuvalde, piksel ölçülü paralel bakışta; bu yüzden çizimin üstüne birebir oturur ---------- */
  var az = KAYIT.K.az ? { matches: true } : matchMedia("(prefers-reduced-motion:reduce)"), YAW = 0.62, EGIM = 0.52, YUZ = { on: "#fbbf24", sol: "#5f97d6", ust: "#8fc3a1" };
  var CIZ = (function () {
    var T = window.THREE, r, cv = document.createElement("canvas"); if (!T) return null; try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return null; } cv.setAttribute("aria-hidden", "true");
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.62; r.setClearColor(0, 0);
    var s = new T.Scene(), kam = new T.OrthographicCamera(0, 1, 0, -1, -3000, 3000), g = new T.DirectionalLight(0xffffff, 1.25), w = 1, h = 1, l = [], kirli = true, yaw = YAW, salla = 0, son = 0, is = null, mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 8 }), cam = mat.clone(), delik = new T.MeshStandardMaterial({ color: new T.Color(window.KOYU ? "#f5f4f4" : "#2a2628").convertSRGBToLinear(), roughness: 0.7, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 8 }), ciz_ = new T.LineBasicMaterial({ color: "#1c1a1b", transparent: true }), yazi; cam.transparent = true; cam.opacity = 0.5; s.environment = ISIK(r); g.position.set(-0.5, 0.9, 1); s.add(g);
    function renk(n) { var c = new T.Color(n[2] > 0.99 ? YUZ.on : n[0] < -0.99 ? YUZ.sol : n[1] > 0.99 ? YUZ.ust : "#a9a5a8"); return c.convertSRGBToLinear(); }
    function kart() { if (yazi) return yazi; var c = document.createElement("canvas"), x = c.getContext("2d"), t; c.width = 256; c.height = 128; x.fillStyle = window.KOYU ? "#f5f4f4" : "#12110f"; x.font = "700 92px 'IBM Plex Sans',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("ÖN", 128, 68); t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return yazi = new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }); }
    function yap(P) { /* yarı saydam parçada delik duvarı opak ayrı ağdır; kenar çizgileri yine yalnız görünende çizilir */
      var o = new T.Group(), ic = new T.Group(), e = [], k = new T.BufferGeometry(), y = new T.Mesh(new T.PlaneGeometry(1.5, 0.75), kart());
      if (a.ic) yuz(P.pol.filter(function (f) { return f.ic; }), delik); yuz(P.pol.filter(function (f) { return !a.ic || !f.ic; }), a.ic ? cam : mat);
      function yuz(l, m) { var p = [], n = [], c = [], b = new T.BufferGeometry(); l.forEach(function (f) { var q = renk(f.n); f.u.forEach(function (u) { var a = u[0], d = u[1], h = u[2], x = [(d[1] - a[1]) * (h[2] - a[2]) - (d[2] - a[2]) * (h[1] - a[1]), (d[2] - a[2]) * (h[0] - a[0]) - (d[0] - a[0]) * (h[2] - a[2]), (d[0] - a[0]) * (h[1] - a[1]) - (d[1] - a[1]) * (h[0] - a[0])]; (nok(x, f.n) > 0 ? [a, d, h] : [a, h, d]).forEach(function (v) { p.push(v[0], v[1], v[2]); n.push(f.n[0], f.n[1], f.n[2]); c.push(q.r, q.g, q.b); }); }); });
        b.setAttribute("position", new T.Float32BufferAttribute(p, 3)); b.setAttribute("normal", new T.Float32BufferAttribute(n, 3)); b.setAttribute("color", new T.Float32BufferAttribute(c, 3)); b = new T.Mesh(b, m); b.renderOrder = m === cam ? 1 : 0; ic.add(b); }
      P.kenar.forEach(function (q) { if (kose(q)) e.push(q.a[0], q.a[1], q.a[2], q.b[0], q.b[1], q.b[2]); });
      k.setAttribute("position", new T.Float32BufferAttribute(e, 3));
      var L = new T.LineSegments(k, ciz_); L.renderOrder = 2; ic.add(L); ic.position.set(-P.b[0] / 2, -P.b[1] / 2, -P.b[2] / 2); y.rotation.x = -PI / 2; y.position.set(0, -P.b[1] / 2, P.b[2] / 2 + 0.55); o.add(ic, y); s.add(o); return { o: o, y: y, b: P.b, d: null };
    }
    function izo(e) { return new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), EGIM).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), yaw + (e || 0))); }
    var DUZ = { on: new T.Quaternion(), sol: new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), PI / 2), ust: new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), PI / 2) };
    function koy(m, d) { m.o.position.set(d.x, -d.y, d.z || 0); m.o.scale.setScalar(d.k); m.o.quaternion.copy(d.q || izo()); m.y.visible = !d.q; }
    function ciz() { l.forEach(function (m) { if (m.d) koy(m, m.d); }); if (is) koy(l[is.i], is.d); r.render(s, kam); }
    requestAnimationFrame(function don(z) { requestAnimationFrame(don); var dt = Math.min(0.05, (z - son) / 1000 || 0); son = z; if (document.hidden || !cv.isConnected) return; if (salla > 0) { salla = Math.max(0, salla - dt); yaw = YAW + Math.sin((3 - salla) / 3 * PI * 2) * 0.5; kirli = true; } if (is && is.adim) { is.adim(dt); kirli = true; } if (kirli) { kirli = false; ciz(); } });
    return {
      cv: cv, ac: function (P) { l.forEach(function (m) { s.remove(m.o); m.o.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); }); is = null; l = P.map(yap); yaw = YAW; salla = az.matches ? 0 : 3; kirli = true; },
      yer: function (i, d) { l[i].d = d; kirli = true; }, cevir: function (x) { salla = 0; yaw += x; kirli = true; }, ciz: ciz,
      boyut: function (W, H) { w = W; h = H; r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(w, h, false); kam.right = w; kam.bottom = -h; kam.updateProjectionMatrix(); kirli = true; },
      /* parçayı duraklardan geçirir: [{ad, x, y, k, sonra}]; ad yoksa eğik bakış */
      yuru: function (i, dur, bitti) {
        var a = l[i].d, bas = { x: a.x, y: a.y, k: a.k, q: izo() }, n = 0, t = 0; salla = 0; is = { i: i, d: { x: a.x, y: a.y, k: a.k, q: bas.q, z: 900 } };
        is.adim = function (dt) { var h = dur[n], q = h.ad ? DUZ[h.ad] : izo(), u, e; t += dt / (h.sure || 0.75); u = Math.min(1, t); e = u * u * (3 - 2 * u); is.d = { x: bas.x + (h.x - bas.x) * e, y: bas.y + (h.y - bas.y) * e, k: bas.k + (h.k - bas.k) * e, q: bas.q.clone().slerp(q, e), z: 900 }; if (u === 1 && h.sonra) { h.sonra(); h.sonra = null; } if (t > 1 + (h.dur || 0)) { bas = is.d; t = 0; if (++n === dur.length) { l[i].d = { x: h.x, y: h.y, k: h.k }; is = null; bitti(); } } };
      }
    };
  })();

  /* ---------- sayfa ---------- */
  if (KAYIT.K.az) document.documentElement.dataset.az = "";
  var kok = document.getElementById("hangi"), biten, no, a, par, sira, elenen, yolda = false, tamam, olcu; try { biten = JSON.parse(localStorage.getItem("ep-hangi")); } catch (e) { biten = null; } if (!Array.isArray(biten)) biten = [];
  function n(ad, sinif, yazi) { var e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; }
  function sv(ad, o) { var e = document.createElementNS("http://www.w3.org/2000/svg", ad); for (var k in o) e.setAttribute(k, o[k]); return e; }
  function dugme(yazi, f, sinif) { var d = n("button", "dugme" + (sinif ? " " + sinif : ""), yazi); d.type = "button"; d.onclick = f; return d; }
  function bul(s) { return kok.querySelector(s); }
  /* düğmeler yer değiştirince ilk yarım saniyedeki tık ve basılı tutulan tuş sayılmaz */
  var degisti = 0; function taze() { degisti = performance.now(); }
  kok.addEventListener("click", function (e) { if (e.target.closest(".alt .dugme") && performance.now() - degisti < 500) { e.preventDefault(); e.stopPropagation(); } }, true);
  kok.addEventListener("keydown", function (e) { if (e.repeat && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); } }, true);
  function sec(o, g) { return Object.keys(o).map(function (k) { return o[k]; }).filter(function (q) { return q[4] === g; }); }
  function cizgiler(o) { var g = sv("g", {}); [["gizli", 0], ["gorunen", 1]].forEach(function (q) { g.append(sv("path", { d: yol(sec(o, q[1])), "class": q[0] })); }); return g; }

  function ac(i) {
    taze(); no = i; a = TUR[no]; elenen = []; yolda = tamam = false; sira = [0, 1, 2, 3]; for (var j = 3; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)), t = sira[j]; sira[j] = sira[k]; sira[k] = t; }
    par = sira.map(function (k) { var P = kur(k ? a.y[k - 1] : a.d); P.dogru = !k; return P; }); var D = par[sira.indexOf(0)]; D.g = GOR.map(function (G) { return gorunus(D, G); });
    var sor = n("section", "sor"), h = n("h1", "", a.s), ad = n("p", "ad"), sh = n("section", "sahne"), kt = n("div", "kartlar"), alt = n("div", "alt"), d = n("p", "neden", a.ic ? "ÖN yazan yüz önden görünüştür. " + (CIZ ? "Parçalar yarı saydam: içinde görünen yer boştur." : "İçindeki gri yer boştur.") + " Doğru parçaya dokun." : "ÖN yazan yüz önden görünüştür. Üç görünüşe de uyan parçaya dokun." + (CIZ ? matchMedia("(pointer:fine)").matches ? " Sürükle ya da ok tuşlarına bas, parçalar döner." : " Sürükleyince parçalar döner." : "")), s = sv("svg", { "class": "cizim", role: "img", "aria-label": "Teknik resim. " + GOR.map(function (G, i) { return G.ad + ": " + resimAnlat(D.g[i]); }).join(" ") }); h.tabIndex = -1; d.id = "ne"; h.setAttribute("aria-describedby", "ne"); d.setAttribute("role", "status");
    ad.append(n("b", "", "Üç görünüş"), n("span", "", no + 1 + " / " + TUR.length)); sor.append(ad, h);
    GOR.forEach(function (G, i) { var g = sv("g", { "class": "gor", "data-g": G.id }), y = sv("text", { "class": "bas" }), im = sv("text", { "class": "isaret" }), q = cizgiler(D.g[i]); q.setAttribute("class", "cizgi"); y.textContent = G.ad; g.append(sv("rect", { "class": "isik" }), sv("rect", { "class": "renk", fill: YUZ[G.id] }), y, im, q); s.append(g); });
    par.forEach(function (P, i) { var b = n("button", "kart"); b.type = "button"; P.soz = anlat(sira[i] ? a.y[sira[i] - 1] : a.d); b.setAttribute("aria-label", "Parça " + (i + 1) + ". " + P.soz); b.append(n("span", "", i + 1)); if (!CIZ) b.append(duz(P)); b.onclick = function () { dene(i); }; kt.append(b); });
    surukle(kt); sh.append(s, kt); if (CIZ) { sh.append(CIZ.cv); CIZ.ac(par); } alt.append(d); kok.className = "hangi"; kok.replaceChildren(KAYIT.ust("hangi-parca.html", "index.html"), sor, sh, alt); scrollTo(0, 0); boyut(); h.focus({ preventScroll: true });
  }
  /* 3B çizilemeyen cihazda aynı ağın eğik çizgi resmi; ic turlarında içteki delik gri boru olarak dolar */
  function duz(P) { var c = Math.cos, s = Math.sin, g = [-s(YAW) * c(EGIM), s(EGIM), c(YAW) * c(EGIM)], u = [c(YAW), 0, s(YAW)], v = [g[2] * u[1] - g[1] * u[2], g[0] * u[2] - g[2] * u[0], g[1] * u[0] - g[0] * u[1]], o = gorunus(P, { g: g, u: u, v: v }), l = sec(o, 1), x = [], y = []; l.forEach(function (q) { x.push(q[0], q[2]); y.push(q[1], q[3]); }); var on = [P.b[0] / 2, 0, P.b[2] + 0.55]; y.push(nok(on, v) + 0.38); var X = Math.min.apply(0, x), Y = Math.min.apply(0, y), e = sv("svg", { viewBox: [X - 0.3, Y - 0.3, Math.max.apply(0, x) - X + 0.6, Math.max.apply(0, y) - Y + 0.6].join(" "), "class": "egik" }); if (a.ic) e.append(sv("path", { d: P.pol.filter(function (q) { return q.ic; }).map(function (q) { var k = q.p.map(function (m) { return [nok(m, u), nok(m, v)]; }), t = k.reduce(function (t, m, i) { var z = k[(i + 1) % k.length]; return t + m[0] * z[1] - z[0] * m[1]; }, 0); if (t < 0) k.reverse(); /* hepsi aynı yönde dönsün, üst üste binenler birbirini silmesin */ return "M" + k.map(function (m) { return f(m[0]) + " " + f(m[1]); }).join("L") + "Z"; }).join(""), "class": "boru" })); e.append(sv("path", { d: yol(l), "class": "gorunen" })); l = sv("text", { x: f(nok(on, u)), y: f(nok(on, v) + 0.38), "class": "on" }); l.textContent = "ÖN"; e.append(l); return e; }
  function surukle(k) { var x = null, y0, kaydi = false; k.onpointerdown = function (e) { x = y0 = e.clientX; kaydi = false; }; k.onpointermove = function (e) { if (x == null || !CIZ) return; if (Math.abs(e.clientX - y0) > 6 && !kaydi) { kaydi = true; try { k.setPointerCapture(e.pointerId); } catch (h) { /* fare bırakıldı */ } } if (kaydi) CIZ.cevir((e.clientX - x) * 0.012); x = e.clientX; }; k.onpointerup = k.onpointercancel = function () { x = null; }; k.addEventListener("click", function (e) { if (kaydi) { kaydi = false; e.stopPropagation(); e.preventDefault(); } }, true); }
  addEventListener("keydown", function (e) { if (!a || e.ctrlKey || e.metaKey || e.altKey) return; if (/^[1-4]$/.test(e.key) && !e.repeat) { e.preventDefault(); dene(e.key - 1); } else if (CIZ && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); CIZ.cevir(e.key === "ArrowLeft" ? -0.2 : 0.2); } });

  function boyut() {
    var s = bul(".cizim"), sh = bul(".sahne"); if (!s) return; var r = s.getBoundingClientRect(), R0 = sh.getBoundingClientRect(), b = par[0].b, W = r.width, H = r.height, kucuk = Math.min(W, H) < 260, ust = kucuk ? 22 : 30, ara = kucuk ? 26 : 34, U = Math.min((W - ara - 28) / (b[0] + b[2]), (H - ust * 2 - ara - 8) / (b[1] + b[2])), X = (W - (b[0] + b[2]) * U - ara) / 2, Y = ust + (H - ust * 2 - ara + 14 - (b[1] + b[2]) * U) / 2;
    s.setAttribute("viewBox", "0 0 " + W + " " + H); olcu = { U: U, x: r.left - R0.left, y: r.top - R0.top }; var yer = { on: [X, Y, b[0], b[1]], sol: [X + b[0] * U + ara, Y, b[2], b[1]], ust: [X, Y + b[1] * U + ara + ust - 14, b[0], b[2]] };
    GOR.forEach(function (G) { var q = yer[G.id], g = s.querySelector('[data-g="' + G.id + '"]'), w = q[2] * U, h = q[3] * U, o = { ".isik": { x: q[0] - 10, y: q[1] - ust - (kucuk ? 1 : -1), width: w + 20, height: h + ust + (kucuk ? 11 : 9), rx: 16 }, ".renk": { x: q[0], y: q[1] - (kucuk ? 19 : 21), width: 12, height: 12, rx: 3 }, ".bas": { x: q[0] + 18, y: q[1] - (kucuk ? 8 : 10) }, ".isaret": { x: q[0] - 3, y: q[1] - (kucuk ? 7 : 9) } }, k, m; for (k in o) for (m in o[k]) g.querySelector(k).setAttribute(m, o[k][m]); g.querySelectorAll(".cizgi").forEach(function (c) { c.setAttribute("transform", "translate(" + (q[0]) + " " + (q[1] + (G.id === "ust" ? 0 : h)) + ") scale(" + U + ")"); }); olcu[G.id] = { ad: G.id, x: olcu.x + q[0] + w / 2, y: olcu.y + q[1] + h / 2, k: U }; });
    var bx = X + b[0] * U + ara, by = yer.ust[1]; olcu.son = { x: olcu.x + bx + b[2] * U / 2, y: olcu.y + by + b[2] * U / 2, k: Math.min(U * 0.62, b[2] * U / 4.6) };
    if (!CIZ) return; CIZ.boyut(R0.width, R0.height); kok.querySelectorAll(".kart").forEach(function (k, i) { var q = k.getBoundingClientRect(); CIZ.yer(i, tamam && par[i].dogru ? olcu.son : { x: q.left - R0.left + q.width / 2, y: q.top - R0.top + q.height / 2, k: Math.min(q.width / 5.1, q.height / 5.2) }); });
  }
  function temizle() { kok.querySelectorAll(".gor").forEach(function (g) { g.classList.remove("uydu", "uymadi"); g.querySelector(".isaret").textContent = ""; var f = g.querySelector(".fark"); if (f) f.remove(); }); }
  function isik(i, P) {
    var D = par[sira.indexOf(0)], f = fark(P.g[i], D.g[i]).concat(fark(D.g[i], P.g[i])), g = bul('[data-g="' + GOR[i].id + '"]'), y; g.classList.add(f.length ? "uymadi" : "uydu"); g.querySelector(".isaret").textContent = f.length ? "✗" : "✓"; if (!f.length) return;
    y = sv("g", { "class": "cizgi fark" }); y.append(sv("path", { d: yol(f) })); g.append(y); y.setAttribute("transform", g.querySelector(".cizgi").getAttribute("transform"));
  }
  function dene(i) {
    var P = par[i], k = kok.querySelectorAll(".kart"); if (yolda || tamam || elenen.indexOf(i) >= 0) return; yolda = true; temizle(); P.g = P.g || GOR.map(function (G) { return gorunus(P, G); }); k.forEach(function (b) { b.setAttribute("aria-disabled", "true"); }); k[i].classList.add("secili"); bul(".neden").textContent = "Parça yuvarlanıyor, görünüşlere bak.";
    function bitir() { yolda = false; k[i].classList.remove("secili"); TINI.cal(P.dogru ? "dogru" : "yanlis"); if (P.dogru) return son(i); elenen.push(i); k[i].classList.add("elendi"); k[i].setAttribute("aria-label", "Parça " + (i + 1) + ", uymadı. " + P.soz); k[i].firstChild.textContent = "✗"; k.forEach(function (b, j) { if (elenen.indexOf(j) < 0) b.removeAttribute("aria-disabled"); });
      var l = GOR.filter(function (G, j) { return !ayni(P.g[j], par[sira.indexOf(0)].g[j]); }).map(function (G) { return G.ad.toLocaleLowerCase("tr"); }), s = l.length > 1 ? l.slice(0, -1).join(", ") + " ve " + l[l.length - 1] : l[0]; bul(".neden").replaceChildren(n("b", "", s[0].toLocaleUpperCase("tr") + s.slice(1) + " görünüş uymadı. "), "Kırmızı çizgiler farkı gösteriyor. Başka parça dene."); }
    if (!CIZ || az.matches) { GOR.forEach(function (_, j) { isik(j, P); }); return bitir(); }
    var bas = { x: 0, y: 0, k: 0 }, R0 = bul(".sahne").getBoundingClientRect(), q = k[i].getBoundingClientRect(); bas = { x: q.left - R0.left + q.width / 2, y: q.top - R0.top + q.height / 2, k: Math.min(q.width / 5.1, q.height / 5.2), sure: 0.7 };
    function dur(id, sonra, sn, bek) { var o = olcu[id]; return { ad: id, x: o.x, y: o.y, k: o.k, sonra: sonra, sure: sn, dur: bek }; }
    var bu = a; CIZ.yuru(i, [dur("on", function () { isik(0, P); }, 0.8, 0.55), dur("sol", function () { isik(1, P); }, 0.8, 0.55), dur("on", null, 0.5, 0), dur("ust", function () { isik(2, P); }, 0.8, 0.55), P.dogru ? Object.assign({ sure: 0.7 }, olcu.son) : bas], function () { if (a === bu) { bitir(); boyut(); } });
  }
  /* derse gider; geri dönünce sıradaki turdan sürer */
  function dersi(d, sonra) { var l = n("a", "dersi", "Dersi: " + d[1]); l.href = "ders.html#" + d[0]; l.onclick = function () { history.replaceState({ sonra: sonra }, ""); }; return l; }
  function donus() { var s = history.state && history.state.sonra; if (s != null) history.replaceState(null, ""); return s; }
  function son(i) {
    taze(); tamam = true; var k = kok.querySelectorAll(".kart")[i], ileri = dugme(no + 1 < TUR.length ? "Sıradaki parça" : "Bitir", function () { if (no + 1 < TUR.length) ac(no + 1); else bitti(); }, "bak"); k.classList.add("dogru"); k.setAttribute("aria-label", "Parça " + (i + 1) + ", doğru. " + par[i].soz); k.firstChild.textContent = "✓";
    if (biten.indexOf(a.id) < 0) { biten.push(a.id); try { localStorage.setItem("ep-hangi", JSON.stringify(biten)); } catch (e) { /* saklanamazsa oyun yine sürer */ } }
    bul(".neden").replaceChildren(n("b", "", "Üçüne de uydu. "), a.n, " ", dersi(["c09l01", "Üç görünüş"], no + 1)); bul(".alt").append(ileri); boyut(); ileri.focus({ preventScroll: true });
  }
  function bitti() {
    TINI.cal("bitti"); taze(); a = null; var h = n("h1", "", "Resimden parçayı okudun"), l = n("ul", "isler"), alt = n("div", "alt"); h.tabIndex = -1;
    TUR.forEach(function (t, i) { var li = n("li"), b = n("button"), P = kur(t.d), s = sv("svg", { viewBox: "-.2 -.2 7.4 " + (P.b[1] + 0.4), "aria-hidden": "true" }), x = 0; [0, 1].forEach(function (j) { var g = cizgiler(gorunus(P, GOR[j])); g.setAttribute("transform", "translate(" + x + " " + P.b[1] + ")"); x += P.b[0] + 1; s.append(g); }); b.type = "button"; b.append(s, n("b", "", t.s)); b.onclick = function () { ac(i); }; li.append(b); l.append(li); });
    alt.append(dugme("Baştan oyna", function () { ac(0); }, "bak")); kok.className = "bitti"; kok.replaceChildren(KAYIT.ust("hangi-parca.html", "index.html"), h, n("p", "", "Atölyeye giden resimde de aynı düzen vardır: önden görünüşün sağında soldan, altında üstten. Kimi ülkelerde yerleri değişir, resmin köşesindeki işaret hangisi olduğunu söyler."), l, alt); scrollTo(0, 0); h.focus({ preventScroll: true });
  }
  function basla() { var s = donus(), i; if (s != null) return s < TUR.length ? ac(s) : bitti(); i = TUR.findIndex(function (x) { return "#" + x.id === location.hash; }); if (i < 0) i = TUR.findIndex(function (x) { return biten.indexOf(x.id) < 0; }); ac(i < 0 ? 0 : i); }
  addEventListener("resize", function () { if (!yolda) boyut(); }); window.HANGI_DENEME = { TUR: TUR, ac: ac, dogru: function () { return sira.indexOf(0); }, dene: dene, bitti: bitti, CIZ: CIZ };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(basla, basla);
})();
