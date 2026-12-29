/* Program ağacını düzenler ve WPILib Java karşılığını yazar. DOM'suz. */
var PROGRAM = (function () {
  "use strict";
  var H = typeof HESAP !== "undefined" ? HESAP : require("./hesap.js"), no = 1;
  function yeni(k, o) { var n = Object.assign({ id: no++, k: k }, o); if (!H.KOMUT[k] && !n.kol) n.kol = k === "kosul" ? [[], []] : [[]]; return n; }
  function gez(l, f, ata) { l.forEach(function (n, i) { f(n, l, i, ata); if (n.kol) n.kol.forEach(function (q) { gez(q, f, n); }); }); }
  function bul(p, id) { var r = null; gez(p, function (n, l, i, a) { if (n.id === id) r = { n: n, l: l, i: i, ata: a }; }); return r; }
  function kopya(p) { return JSON.parse(JSON.stringify(p)); }
  function numarala(p) { gez(p, function (n) { n.id = no++; }); return p; }
  /* tek satırı kalan aynı anda/yarış grubu dağılır; boş koşul ve tekrar yuvası kalır */
  function topla(l) { for (var i = 0; i < l.length; i++) { var n = l[i]; if (!n.kol) continue; n.kol.forEach(topla); if (n.k === "ayni" || n.k === "yaris") { n.kol = n.kol.filter(function (q) { return q.length; }); if (n.kol.length < 2) { var ic = n.kol[0] || []; if (n.sure && ic.length === 1 && !ic[0].sure) ic[0].sure = n.sure; l.splice.apply(l, [i, 1].concat(ic)); i += ic.length - 1; } } } return l; }
  function icinde(n, id) { var r = n.id === id; if (n.kol) n.kol.forEach(function (q) { gez(q, function (m) { if (m.id === id) r = true; }); }); return r; }
  /* yer: {l, i} sıraya ekle · {alt: id} onunla aynı anda · {grup: id} gruba yeni satır */
  function ekle(p, n, yer) {
    if (yer.l) { yer.l.splice(yer.i, 0, n); return n; } var b = bul(p, yer.alt || yer.grup); if (yer.grup) { b.n.kol.push([n]); return n; }
    b.l[b.i] = yeni("ayni", { kol: [[b.n], [n]] }); return n;
  }
  function sar(p, id, k) { var b = bul(p, id), g = yeni(k); g.kol[0].push(b.n); b.l[b.i] = g; return g; }

  /* ===== Java ===== */
  function s(v, b) { return v.toFixed(b == null ? 1 : b); }
  function derece(a) { return Math.round(H.aci(a) * 180 / Math.PI); }
  var YAZ = {
    sur: function (n) { var a = "new Translation2d(" + s(n.x, 2) + ", " + s(n.y, 2) + ")" + (n.yon != null ? ", Rotation2d.fromDegrees(" + derece(n.yon) + ")" : ""); return "surus.git(" + a + (n.eg ? ", " + s(n.eg, 2) : "") + ")" + (n.hiz && n.hiz < 1 ? ".hiz(" + s(n.hiz, 2) + ")" : ""); },
    don: function (n) { return "surus.don(Rotation2d.fromDegrees(" + derece(n.yon || 0) + "))"; }, nisan: function () { return "surus.nisanAl(Saha.HUB)"; },
    kol: function (n) { return n.asagi ? "toplayici.koluIndir()" : "toplayici.koluKaldir()"; }, topla: function () { return "toplayici.topla()"; },
    hizlan: function () { return "atici.hizlan()"; }, at: function () { return "atici.at()"; }, etiket: function () { return "kamera.konumuDuzelt()"; },
    bekle: function (n) { return n.sens ? "Commands.waitUntil(mesafe::yolBos)" : "Commands.waitSeconds(" + s(n.sn || 1) + ")"; }
  };
  var SENS = { dolu: "hazne::dolu", bos: "hazne::bos" };
  function istek(n, a) { a = a || {}; if (n.k in H.KOMUT) { if (H.KOMUT[n.k].sub) a[H.KOMUT[n.k].sub] = 1; } else n.kol.forEach(function (l) { l.forEach(function (m) { istek(m, a); }); }); return a; }
  function cakisan(n) { if (n.k !== "ayni" && n.k !== "yaris") return null; var g = {}, r = null; n.kol.forEach(function (l) { var a = {}; l.forEach(function (m) { istek(m, a); }); Object.keys(a).forEach(function (k) { if (g[k]) r = k; g[k] = 1; }); }); return r; }
  function kod(p) {
    function g(i) { return "    ".repeat(i); }
    function liste(l, i) { return l.map(function (n) { return dugum(n, i); }).join(",\n"); }
    function dal(l, i) { return !l.length ? g(i) + "Commands.none()" : l.length === 1 ? dugum(l[0], i) : g(i) + "Commands.sequence(\n" + liste(l, i + 1) + "\n" + g(i) + ")"; }
    function dugum(n, i) {
      var t, c; if (n.k in H.KOMUT) { t = g(i) + YAZ[n.k](n); if (n.sens && n.k !== "bekle") t += ".until(" + SENS[H.KOMUT[n.k].sens] + ")"; }
      else if (n.k === "tekrar") t = g(i) + "Commands.sequence(\n" + liste(n.kol[0], i + 1) + "\n" + g(i) + ").repeatedly()";
      else if (n.k === "kosul") t = g(i) + "Commands.either(\n" + dal(n.kol[0], i + 1) + ",\n" + dal(n.kol[1], i + 1) + ",\n" + g(i + 1) + "hazne::topVar\n" + g(i) + ")";
      else { c = cakisan(n); t = (c ? g(i) + "// Hata: iki satır da " + { surus: "surus", toplayici: "toplayici", atici: "atici", kamera: "kamera" }[c] + " istiyor\n" : "") + g(i) + "Commands." + (n.k === "ayni" ? "parallel" : "race") + "(\n" + n.kol.map(function (l) { return dal(l, i + 1); }).join(",\n") + "\n" + g(i) + ")"; }
      return t + (n.sure ? ".withTimeout(" + s(n.sure) + ")" : "");
    }
    return "public Command otonom() {\n    return " + (p.length ? "Commands.sequence(\n" + liste(p, 2) + "\n    )" : "Commands.none()") + ";\n}";
  }
  return { yeni: yeni, gez: gez, bul: bul, kopya: kopya, numarala: numarala, topla: topla, icinde: icinde, ekle: ekle, sar: sar, cakisan: cakisan, kod: kod };
})();
if (typeof module !== "undefined") module.exports = PROGRAM;
