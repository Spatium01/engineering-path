/* Koleksiyon ve Profil'in sırası: en son çalışılan alan önde. Tarih tutulmaz; K.ders biten dersleri bitiş sırasıyla taşır.
   Dönen: { yollar: sıralı alanlar, son: en son tamamlanan ünite {y, u} ya da null }. Hiç ders yoksa verilen sıra aynen döner. */
(function () {
  "use strict";
  function sirala(yollar, K) {
    var no = {}, son = null, en = -1; Object.keys(K.ders).forEach(function (d, i) { if (K.ders[d]) no[d] = i; }); if (K.son in no) no[K.son] = 1e9; /* yeniden çözülen ders de son çalışmadır */
    function sira(l) { return Math.max.apply(null, l.map(function (d) { return d.id in no ? no[d.id] : -1; })); }
    var puan = yollar.map(function (y, i) { var p = -1; y.u.forEach(function (u) { var s = sira(u.d); p = Math.max(p, s); if (s > en && u.d.every(function (d) { return d.ek || d.id in no; })) { en = s; son = { y: y, u: u }; } }); return [p, i, y]; });
    return { yollar: puan.sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).map(function (a) { return a[2]; }), son: son };
  }
  if (typeof module !== "undefined") module.exports = sirala; else window.SIRALA = sirala;
})();
