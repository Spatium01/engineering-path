/* Şeridin yerleşimi: gerçek zaman ekseni. Kısa komutlar okunabilsin diye eksen yalnız o arada esner; saniye çizgileri de birlikte esner.
   DOM'suz: blok ve grup dikdörtgenlerini, bırakma yerini verir. */
var SERIT = (function () {
  "use strict";
  var H = typeof HESAP !== "undefined" ? HESAP : require("./hesap.js");
  function ad(n) { return n.k === "kol" ? n.asagi ? "Kolu indir" : "Kolu kaldır" : H.KOMUT[n.k].ad; }
  function yerles(p, iz, o) { /* o: {s: px/sn, rh: satır, bas: sol pay, dar} */
    var im = [], bag = [], B = [], GR = [], PAD = 5, ARA = 4, BAS = 36, SON = 10, HC = o.harf || 8.3;
    function mk(t) { im.push({ t: t, i: im.length, x: o.bas }); return im.length - 1; }
    function con(a, b, w) { bag.push([a, b, w]); }
    function enAz(n) { return Math.max(48, ad(n).length * HC + 24 + (n.sens ? 26 : 0) + (n.sure ? 50 : 0) + (n.k === "bekle" && !n.sens ? 34 : 0)); }
    function boy(n) { return n.kol ? n.kol.reduce(function (a, l) { return a + sboy(l) + ARA; }, 2 * PAD - ARA) : o.rh; }
    function sboy(l) { return l.reduce(function (a, n) { return Math.max(a, boy(n)); }, o.rh); }
    function sira(l, z, tb, y, from, gap, kopya, sol) { var son = from; l.forEach(function (n, i) { if (kopya && !z[i]) return; son = dugum(n, z[i], tb, y, son, i ? ARA : gap, kopya, sol, l, i); }); return son; }
    function dugum(n, z, tb, y, from, gap, kopya, sol, l, i) {
      var t0 = z ? z.t0 : tb, t1 = z ? z.t1 : tb, a = mk(t0), b, h = boy(n), g; if (from != null) con(from, a, gap);
      if (!n.kol) { b = mk(t1); con(a, b, enAz(n)); B.push({ n: n, id: n.id, a: a, b: b, y: y, h: h, kopya: kopya, yok: !z || sol, z: z, l: l, i: i }); return b; }
      g = { n: n, id: n.id, a: a, y: y, h: h, kopya: kopya, yok: !z || sol, z: z, l: l, i: i, satir: [] }; GR.push(g); var yy = y + PAD, sn = [];
      n.kol.forEach(function (q, j) {
        var qh = sboy(q), kapali = sol || z && n.k === "kosul" && z.dal !== j, qz = z ? z.tur ? z.tur[0] : z.kol[j] : [], sb = BAS + (n.k === "kosul" ? 52 : 0), s;
        s = sira(q, qz || [], kapali ? t0 : t1, yy, a, sb, kopya, kapali); if (!q.length) sn.push([a, sb + 84]); else sn.push([s, 0]);
        if (z && z.tur) z.tur.slice(1, 14).forEach(function (u) { s = sira(q, u, t1, yy, s, 14, true); sn.push([s, 0]); });
        g.satir.push({ l: q, y: yy, h: qh, no: j }); yy += qh + ARA;
      });
      b = mk(t1); sn.forEach(function (s) { con(s[0], b, s[1] + SON + (n.sure ? 52 : 0)); }); g.b = b; return b;
    }
    var son = sira(p, iz, H.SURE, 0, null, 0), sr = im.slice().sort(function (a, b) { return a.t - b.t || a.i - b.i; }), gir = {}; bag.forEach(function (c) { (gir[c[1]] = gir[c[1]] || []).push(c); });
    var on = { t: 0, x: o.bas }, enx = o.bas, ent = 0; sr.forEach(function (m) { if (m.t - ent > 1e-6) { on = { t: ent, x: enx }; ent = m.t; } var x = on.x + (m.t - on.t) * o.s; (gir[m.i] || []).forEach(function (c) { x = Math.max(x, im[c[0]].x + c[2]); }); m.x = x; enx = Math.max(enx, x); });
    [B, GR].forEach(function (A) { A.forEach(function (q) { q.x = im[q.a].x; q.w = im[q.b].x - q.x; }); });
    /* zaman → x: aynı anda birkaç işaret varsa sonuncusu */
    var nok = [[0, o.bas]]; sr.forEach(function (m) { var e = nok[nok.length - 1]; if (Math.abs(m.t - e[0]) < 1e-6) e[1] = Math.max(e[1], m.x); else nok.push([m.t, m.x]); }); var e = nok[nok.length - 1]; if (e[0] < H.SURE) nok.push([H.SURE, e[1] + (H.SURE - e[0]) * o.s]);
    var ilk = nok.map(function (q) { return sr.filter(function (m) { return Math.abs(m.t - q[0]) < 1e-6; }).sort(function (a, b) { return a.x - b.x; })[0]; });
    function xt(t) { var i = 0; while (i < nok.length - 2 && nok[i + 1][0] < t) i++; var a = nok[i], b = nok[i + 1], bx = ilk[i + 1] ? Math.max(a[1], ilk[i + 1].x) : b[1]; return a[1] + (bx - a[1]) * H.kis((t - a[0]) / (b[0] - a[0] || 1), 0, 1); }
    function tx(x) { var a = 0, b = H.SURE, i; for (i = 0; i < 26; i++) { var m = (a + b) / 2; if (xt(m) < x) a = m; else b = m; } return (a + b) / 2; }
    return { blok: B, grup: GR, en: Math.max(xt(H.SURE), son == null ? 0 : im[son].x), boy: sboy(p), xt: xt, tx: tx, bos: !p.length };
  }

  /* Bırakma yeri. tur: "komut" (sıraya ya da altına), "ek" (süre, sensör: bloğun üstüne), "kap" (tekrar: bloğu ya da bütün programı sarar), "kosul" (bloğu sarar ya da araya boş girer) */
  function bul(Y, p, x, y, tur) {
    var ic = null, i, q, s; Y.grup.forEach(function (g) { if (!g.kopya && x >= g.x && x <= g.x + g.w && y >= g.y - 2 && y <= g.y + g.h + (tur === "komut" ? 12 : 0)) ic = g; }); /* en içteki en son gelir */
    var bl = Y.blok.filter(function (b) { return !b.kopya && x >= b.x - 3 && x <= b.x + b.w + 3 && y >= b.y - 4 && y <= b.y + b.h + 2; })[0];
    if (tur === "ek") return bl ? { ustu: bl } : ic ? { ustu: ic } : null;
    if (bl) { var u = (y - bl.y) / bl.h, v = (x - bl.x) / bl.w; if (tur === "kap" || tur === "kosul" && v > 0.25 && v < 0.75) return { ustu: bl }; if (tur === "komut" && u > 0.74) return ic && (ic.n.k === "ayni" || ic.n.k === "yaris") && bl.l.length === 1 ? { grup: ic.id, x: bl.x, y: bl.y + bl.h - 1, w: bl.w } : alti(bl); return yani(bl, x); }
    if (ic) {
      if (tur !== "komut" && x < ic.x + 34 && x >= ic.x + 8) return { ustu: ic }; if (x < ic.x + 16) return { l: ic.l, i: ic.i, x: ic.x - 2, y: ic.y, h: ic.h };
      for (i = 0; i < ic.satir.length; i++) { s = ic.satir[i]; if (y <= s.y + s.h + 1 || i === ic.satir.length - 1 && (ic.n.k === "kosul" || ic.n.k === "tekrar")) return sirada(Y, s, x, ic); }
      if (tur !== "komut") return { ustu: ic }; return { grup: ic.id, x: ic.x + 36, y: ic.y + ic.h - 3, w: ic.w - 44 };
    }
    var ust = Y.blok.concat(Y.grup).filter(function (b) { return b.l === p; }).sort(function (a, b) { return a.i - b.i; });
    q = ust.filter(function (b) { return x >= b.x && x <= b.x + b.w; })[0]; if (q && y > q.y + q.h && tur === "komut") return alti(q);
    if (tur === "kap" && p.length && (!q || y > q.y + q.h)) return { hepsi: 1 };
    if (!ust.length) return { l: p, i: 0, x: 0, y: 0, h: Y.boy }; for (i = 0; i < ust.length; i++) if (x < ust[i].x + ust[i].w / 2) return { l: p, i: i, x: ust[i].x - 3, y: ust[i].y, h: ust[i].h }; q = ust[ust.length - 1]; return { l: p, i: ust.length, x: q.x + q.w + 2, y: q.y, h: q.h };
    function alti(b) { var g = b.n.k === "ayni" || b.n.k === "yaris"; return g ? { grup: b.id, x: b.x + 36, y: b.y + b.h - 3, w: b.w - 44 } : { alt: b.id, x: b.x, y: b.y + b.h - 1, w: b.w }; }
    function yani(b, x) { var sag = x > b.x + b.w / 2; return { l: b.l, i: b.i + (sag ? 1 : 0), x: sag ? b.x + b.w + 2 : b.x - 2, y: b.y, h: b.h }; }
    function sirada(Y, s, x, g) { var a = Y.blok.concat(Y.grup).filter(function (b) { return b.l === s.l && !b.kopya; }).sort(function (a, b) { return a.i - b.i; }), i, e; if (!a.length) return { l: s.l, i: 0, x: g.x + (g.n.k === "kosul" ? 92 : 40), y: s.y, h: s.h }; for (i = 0; i < a.length; i++) if (x < a[i].x + a[i].w / 2) return { l: s.l, i: i, x: a[i].x - 2, y: a[i].y, h: a[i].h }; e = a[a.length - 1]; return { l: s.l, i: a.length, x: e.x + e.w + 2, y: e.y, h: e.h }; }
  }
  return { yerles: yerles, bul: bul, ad: ad };
})();
if (typeof module !== "undefined") module.exports = SERIT;
