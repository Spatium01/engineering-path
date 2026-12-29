/* Blok, zarf, kart ve kâğıtların basılı yüzleri: hepsi ekrandaki gerçek boyda çizilir ki yazı net kalsın. */
window.CIZIM = (function () {
  "use strict";
  var F = '"IBM Plex Sans",sans-serif';
  var IK = {
    liste: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01", dosya: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6", stant: "M3 9l2-5h14l2 5zM5 9v11M19 9v11M5 14h14", ara: "M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5",
    el: "M3 12l4-5 5 2 5-2 4 5-3 3-6 4-6-4zM12 9l-3 4 2 1 3-2 4 3", mektup: "M3 6h18v12H3zM3 7l9 6 9-6", ders: "M3 5h18v11H3zM12 16v4M8 20h8M7 12l3-3 3 2 4-3", kalem: "M4 20l1-5L16 4l4 4L9 19zM14 6l4 4", gonder: "M21 3L3 11l7 3 3 7zM10 14l5-5",
    logo: "M4 14h16v6H4zM12 3l2 4 4 .5-3 3 .8 3.500h-7.600l.8-3.500-3-3 4-.5z", kapi: "M6 21V4l9-1v18M15 5h4v16M3 21h18M12 12h.01", video: "M3 6h12v12H3zM15 10l6-3v10l-6-3", takvim: "M4 5h16v15H4zM4 10h16M8 3v4M16 3v4", kamera: "M3 7h4l2-3h6l2 3h4v12H3zM12 9.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7z",
    izin: "M6 3h12v18H6zM9 8h6M9 12h3M9 17l2 2 5-6", anket: "M5 3h14v18H5zM8 8l1.500 1.500L12 7M14 8h3M8 15l1.500 1.500L12 14M14 15h3", sayim: "M5 5v14M9 5v14M13 5v14M17 5v14M3 16L20 8", grafik: "M4 4v16h16M8 16v-4M12 16V8M16 16v-7", mikrofon: "M3 10v4h4l9 5V5l-9 5zM19 9a4 4 0 010 6",
    kisi: "M9 4a4 4 0 100 8 4 4 0 000-8zM2 21c0-4 3-6 7-6s7 2 7 6M19 8v6M16 11h6", kutu: "M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9", robot: "M4 8h16v8H4zM7 16a2.500 2.500 0 100 .1M17 16a2.500 2.500 0 100 .1M8 8V4h8v4"
  };
  var RENK = { sponsor: ["#2b4672", "#fff"], odul: ["#fbbf24", "#12110f"], etkinlik: ["#9fc5ad", "#12110f"], medya: ["#ea6565", "#12110f"], uye: ["#1f5f63", "#fff"], izin: ["#fbfaf9", "#12110f"], robot: ["#2a2020", "#fff"] };
  function tuval(w, h, px) { var c = document.createElement("canvas"); c.width = Math.max(8, Math.round(w * px)); c.height = Math.max(8, Math.round(h * px)); var x = c.getContext("2d"); x.scale(px, px); x.textBaseline = "alphabetic"; return [c, x]; }
  function ikon(x, ad, l, t, b, renk, kalin) { x.save(); x.translate(l, t); x.scale(b / 24, b / 24); x.strokeStyle = renk; x.lineWidth = kalin || 2; x.lineCap = x.lineJoin = "round"; x.stroke(new Path2D(IK[ad] || IK.liste)); x.restore(); }
  function bol(x, s, en) { var k = s.split(" "), l = [], a = k[0]; for (var i = 1; i < k.length; i++) if (x.measureText(a + " " + k[i]).width <= en) a += " " + k[i]; else { l.push(a); a = k[i]; } l.push(a); return l; }
  /* Kutuya sığan en büyük yazı; sığmazsa null */
  function sigdir(x, s, en, boy, ust, alt) { for (var p = ust; p >= alt; p -= 0.5) { x.font = "600 " + p + "px " + F; var l = bol(x, s, en); if (l.length * p * 1.12 <= boy && l.every(function (a) { return x.measureText(a).width <= en; })) return { p: p, l: l }; } return null; }
  function yaz(x, r, l, t, renk, hiza) { x.fillStyle = renk; x.textAlign = hiza || "left"; x.font = "600 " + r.p + "px " + F; r.l.forEach(function (s, i) { x.fillText(s, l, t + r.p * (0.86 + i * 1.12)); }); }
  function blok(o, w, h, px, sonYazi) {
    var c = tuval(w, h, px), x = c[1], r = RENK[o.renk], pay = Math.max(4, Math.min(14, Math.min(w, h) * 0.13)), i, ib = Math.min(34, h * 0.34, w * 0.3), dik = w < 54 && h > w * 1.6, m;
    x.fillStyle = r[0]; x.fillRect(0, 0, w, h); x.globalAlpha = r[1] === "#fff" ? 0.2 : 0.16; x.fillStyle = r[1]; for (i = 1; i < o.w; i++) x.fillRect(w * i / o.w - 0.5, 0, 1, h); for (i = 1; i < o.h; i++) x.fillRect(0, h * i / o.h - 0.5, w, 1); x.globalAlpha = 1;
    if (dik) { /* dar ve uzun blokta yazı yukarı doğru okunur */
      x.save(); x.translate(0, h); x.rotate(-Math.PI / 2); m = sigdir(x, o.ad, h - pay * 2, w - 4, 15, 8.5); if (m) yaz(x, m, pay, (w - m.l.length * m.p * 1.12) / 2, r[1]); x.restore(); if (!m) ikon(x, o.ikon, (w - 18) / 2, (h - 18) / 2, 18, r[1]); return c[0];
    }
    m = h > 62 && w > 62 ? sigdir(x, o.ad, w - pay * 2, h - ib - pay * 2.6 - (sonYazi ? 16 : 0), 25, 10) : null;
    if (m) { ikon(x, o.ikon, pay, pay, ib, r[1], 1.8); yaz(x, m, pay, h - pay - m.l.length * m.p * 1.12, r[1]); if (sonYazi) { x.font = "500 " + Math.min(14, Math.max(11, m.p * 0.62)) + "px " + F; x.textAlign = "right"; if (x.measureText(sonYazi).width < w - pay * 2 - ib - 6) x.fillText(sonYazi, w - pay, pay + 13); } return c[0]; }
    m = sigdir(x, o.ad, w - pay * 1.6 - (w > 110 ? h * 0.5 + 6 : 0), h - 6, 20, 9);
    if (m) { var b = w > 110 ? Math.min(26, h * 0.5) : 0; if (b) ikon(x, o.ikon, pay, (h - b) / 2, b, r[1]); yaz(x, m, b ? pay + b + 8 : pay * 0.8, (h - m.l.length * m.p * 1.12) / 2, r[1]); }
    else { b = Math.min(w, h) * 0.62; ikon(x, o.ikon, (w - b) / 2, (h - b) / 2, b, r[1], 2.3); } return c[0];
  }
  function zarf(o, w, h, px, sonYazi, para) { /* tutar üst şeritte: üst üste asılan zarfların hepsi okunur */
    var c = tuval(w, h, px), x = c[1], a = o.para > 0, u = h * 0.36, m; x.fillStyle = "#f2eadb"; x.fillRect(0, 0, w, h); x.strokeStyle = "#cbbfa8"; x.lineWidth = Math.max(1, w * 0.012); x.beginPath(); x.moveTo(0, h); x.lineTo(w * 0.36, h * 0.66); x.moveTo(w, h); x.lineTo(w * 0.64, h * 0.66); x.stroke();
    x.fillStyle = a ? "#2f7a55" : "#a92e26"; x.fillRect(0, 0, w, u); m = sigdir(x, (a ? "+" : "") + (w < 58 ? (a ? "" : "−") + Math.abs(o.para) : para(o.para)), w - 6, u * 0.95, 24, 7); if (m) yaz(x, m, w / 2, (u - m.p * 1.02) / 2, "#fff", "center");
    if (w >= 58) { var s2 = sonYazi && w > 84; x.fillStyle = "#f2eadb"; x.fillRect(w * 0.04, h * 0.44, w * 0.92, h * (s2 ? 0.5 : 0.44)); m = sigdir(x, o.ad, w - 8, h * (s2 ? 0.3 : 0.46), 16, 8); if (m) yaz(x, m, w / 2, h * (s2 ? 0.43 : 0.45), "#12110f", "center"); if (s2) { x.font = "500 " + Math.min(12.5, h * 0.14) + "px " + F; x.textAlign = "center"; x.fillText(sonYazi, w / 2, h * 0.9); } }
    else ikon(x, a ? "el" : o.id === "kayit" ? "izin" : o.id === "yol" ? "gonder" : "kutu", w / 2 - h * 0.2, h * 0.46, h * 0.4, "#12110f", 2.2); return c[0];
  }
  function kart(o, w, h, px) { var c = tuval(w, h, px), x = c[1], a = o.ad.split(" "), m; x.fillStyle = "#fbfaf9"; x.fillRect(0, 0, w, h); x.fillStyle = "#5190d6"; x.fillRect(0, 0, w, h * 0.3); x.fillStyle = "#12110f"; m = sigdir(x, a[0], w - 6, h * 0.36, 22, 7); if (m) yaz(x, m, w / 2, h * 0.36, "#12110f", "center"); if (w > 46) { m = sigdir(x, a[1], w - 6, h * 0.22, 14, 7); if (m) yaz(x, m, w / 2, h * 0.7, "#12110f", "center"); } return c[0]; }
  /* Teldeki kanıt kâğıtları: çizimler temsilidir, üstlerinde yüz ya da ad bulunmaz. */
  function kagit(o, w, h, px) {
    var c = tuval(w, h, px), x = c[1], i, j; x.fillStyle = "#fbfaf9"; x.fillRect(0, 0, w, h); x.lineWidth = Math.max(1, w * 0.022); x.strokeStyle = "#3a3536"; x.lineCap = "round"; var a = w * 0.13, b = h * 0.62;
    function cz(x1, y1, x2, y2) { x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); }
    if (o.ikon === "sayim") for (i = 0; i < 6; i++) { var bx = a + (i % 3) * w * 0.26, by = h * 0.12 + (i / 3 | 0) * h * 0.27; for (j = 0; j < 4; j++) cz(bx + j * w * 0.045, by, bx + j * w * 0.045, by + h * 0.17); cz(bx - w * 0.02, by + h * 0.14, bx + w * 0.16, by + h * 0.03); }
    else if (o.ikon === "grafik" || o.ikon === "anket") { [0.35, 0.5, o.ikon === "grafik" ? 0.95 : 0.6].forEach(function (v, i) { x.fillStyle = ["#5190d6", "#5190d6", "#a92e26"][i]; x.fillRect(a + i * w * 0.27, h * 0.62 - v * h * 0.48, w * 0.18, v * h * 0.48); }); cz(a * 0.7, h * 0.63, w - a * 0.7, h * 0.63); }
    else if (o.ikon === "kamera") { x.fillStyle = "#1f5f63"; x.fillRect(a * 0.6, h * 0.07, w - a * 1.2, h * 0.58); ikon(x, "robot", w * 0.27, h * 0.14, w * 0.46, "#fbbf24", 1.8); }
    else { x.strokeStyle = "#8d8482"; for (i = 0; i < 6; i++) cz(a, h * (0.13 + i * 0.09), w - a * (i === 5 ? 3 : 1), h * (0.13 + i * 0.09)); }
    var m = sigdir(x, o.ad, w - 6, h * 0.29, 15, 7); if (m) yaz(x, m, w / 2, h * 0.68, "#12110f", "center"); return c[0];
  }
  function levha(ad, w, h, px) { var c = tuval(w, h, px), x = c[1], m; x.fillStyle = "#d9d5d2"; x.fillRect(0, 0, w, h); m = sigdir(x, ad, w * 0.84, h * 0.84, 24, 6.5); if (m) yaz(x, m, w / 2, (h - m.l.length * m.p * 1.12) / 2, "#2a2020", "center"); return c[0]; }
  return { tuval: tuval, blok: blok, zarf: zarf, kart: kart, kagit: kagit, levha: levha, F: F, RENK: RENK, sigdir: sigdir, yaz: yaz };
})();
