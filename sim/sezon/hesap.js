/* Sezon hesabı: DOM'suz. Plan = { işId: başladığı hafta (1..n) }. Aynı plan her zaman aynı sonucu verir.
   1 pim = bir haftada harcanan sabit bir insan saati dilimi (görevin birimi). Para bin dolar. */
(function (dis) {
  "use strict";
  function bas(o, plan) { return o.sabit || plan[o.id] || 0; }
  function son(o, plan) { return bas(o, plan) + (o.w || 1) - 1; }
  function dizi(x, w) { return Array.isArray(x) ? x[w - 1] : x; }
  /* Paketi seçilmemiş söz tepside durmaz; belirsiz iş (belki) seçilen duruma göre yer değiştirir. */
  function isler(G, plan, durum) {
    return G.is.filter(function (o) { return !o.paket || plan[o.paket]; }).map(function (o) { return o.belki ? Object.assign({}, o, { sabit: o.belki[durum || 0] }) : o; });
  }
  function para(n) { return (n < 0 ? "−" : "") + Math.abs(n).toLocaleString("tr-TR").replace(/\s/g, ".") + (n ? ".000" : "") + " $"; }

  /* Blokların panodaki satırı. Önce eski yerini dener; olmazsa bütün dizilişleri sınırlı arar. */
  function diz(G, plan, eski, durum) {
    var l = isler(G, plan, durum).filter(function (o) { return !o.tur && bas(o, plan); }), n = G.n, y = {}, enIyi = null, sayac = 0;
    l.sort(function (a, b) { return (b.sabit ? 1 : 0) - (a.sabit ? 1 : 0) || b.w - a.w || b.h - a.h || (a.id < b.id ? -1 : 1); });
    function bos(dolu, o, r) { for (var w = bas(o, plan); w <= Math.min(n, son(o, plan)); w++) for (var k = r; k < r + o.h; k++) if (dolu[w + "," + k]) return false; return true; }
    function koy(dolu, o, r, v) { for (var w = bas(o, plan); w <= Math.min(n, son(o, plan)); w++) for (var k = r; k < r + o.h; k++) { if (v) dolu[w + "," + k] = 1; else delete dolu[w + "," + k]; } }
    function tavan(o, r) { var a = 0; for (var w = bas(o, plan); w <= Math.min(n, son(o, plan)); w++) a = Math.max(a, r + o.h - dizi(G.kap, w)); return a; }
    function dene(i, dolu, ust, su) {
      if (enIyi && ust >= enIyi.ust) return; if (i === l.length) { enIyi = { ust: ust, y: Object.assign({}, su) }; return; } if (++sayac > 6000) return;
      var o = l[i], r, sira = []; for (r = 0; r < 14; r++) if (bos(dolu, o, r)) sira.push(r);
      if (eski && eski[o.id] != null && sira.indexOf(eski[o.id]) > 0) { sira.splice(sira.indexOf(eski[o.id]), 1); sira.unshift(eski[o.id]); }
      sira.slice(0, 6).forEach(function (r) { if (enIyi && enIyi.ust <= 0) return; koy(dolu, o, r, 1); su[o.id] = r; dene(i + 1, dolu, Math.max(ust, tavan(o, r)), su); koy(dolu, o, r, 0); delete su[o.id]; });
    }
    dene(0, {}, -99, {}); return enIyi ? enIyi.y : y;
  }

  /* Sezonu baştan sona yürütür. hafta[k]: k. haftanın sonundaki atölye (0 = başlangıç). */
  function yurut(G, plan, durum) {
    var l = isler(G, plan, durum), at = {}, n = G.n, sorun = [], hafta, w, yorgun = {}, asim = 0, uyeEk = {}, bos = {}, gecersiz = {}, sp = G.sponsor || [];
    l.forEach(function (o) { at[o.id] = o; });
    function ekle(h, id, tip, m) { sorun.push({ h: Math.max(1, Math.min(n, h)), id: id, tip: tip, m: m }); }
    function var_(id) { return at[id] && bas(at[id], plan) > 0; }

    /* Tek tek işlerin kuralları */
    l.forEach(function (o) {
      var b = bas(o, plan), s = son(o, plan), hata = null;
      if (!b) { if (o.zor || o.paket) ekle(o.son || n, o.id, o.sponsor ? "guven" : "eksik", o.mYok || (o.sponsor ? sp[o.sponsor - 1].ad + " söz verilen işi göremedi: " + kucuk(o.ad) + "." : "“" + o.ad + (o.tur === "zarf" ? "” zarfı panoya asılmadı." : "” hiç yapılmadı."))); return; }
      if (o.yasak) { ekle(b, o.id, "yasak", o.yasak); return; }
      if (s > n) hata = [n, "sure", "“" + o.ad + "” takvimin dışına taştı."];
      if (!hata && o.ilk && b < o.ilk) hata = [b, "erken", o.mIlk || "“" + o.ad + "” " + o.ilk + ". haftadan önce başlayamaz."];
      (o.once || []).forEach(function (d) { if (hata) return; if (!var_(d)) hata = [b, "once", o.mOnce || "“" + at[d].ad + "” yapılmadan “" + o.ad + "” boşa gitti."]; else if (son(at[d], plan) >= b) hata = [b, "once", o.mOnce || "“" + o.ad + "”, “" + at[d].ad + "” bitmeden başladı."]; });
      if (!hata && o.ayni && !(var_(o.ayni) && b >= bas(at[o.ayni], plan) && s <= son(at[o.ayni], plan))) hata = [b, "ayni", o.mAyni || "“" + o.ad + "” yalnız “" + at[o.ayni].ad + "” ile aynı hafta işe yarar."];
      if (!hata && o.kapsa && !(var_(o.kapsa) && b <= bas(at[o.kapsa], plan) && s >= son(at[o.kapsa], plan))) hata = [bas(at[o.kapsa], plan), "kapsa", o.mKapsa];
      if (!hata && o.ara) { var d = at[o.ara[0]], f = !var_(o.ara[0]) ? null : o.ara[1] < 0 ? s - bas(d, plan) : b - son(d, plan); if (f == null || f < o.ara[1] || f > o.ara[2]) hata = [b, "ara", f != null && f > o.ara[2] && o.mGec || o.mAra]; }
      if (!hata && o.yetiskin) { var k = {}; l.forEach(function (c) { if (c.tur === "kart" && bas(c, plan) === b) k[c.kisi] = 1; }); k = Object.keys(k).length; if (k < o.yetiskin) hata = [b, "yetiskin", (k ? "Tek yetişkin var" : "Yetişkin yok") + ": “" + o.ad + "” yapılamadı."]; }
      if (!hata && o.son && s > o.son) hata = [o.son, o.sponsor ? "guven" : "son", o.mSon || (o.sponsor ? sp[o.sponsor - 1].ad + " sözün tutulmadığını gördü: " + kucuk(o.ad) + " gecikti." : "“" + o.ad + "” son tarihi kaçırdı.")];
      if (hata) { gecersiz[o.id] = 1; ekle(hata[0], o.id, hata[1], hata[2]); }
    });
    /* Belli aralıkla yapılması gereken işler: temas ve mentorluk */
    (G.duzen || []).forEach(function (t) {
      var g = l.filter(function (o) { return o.grup === t.grup && bas(o, plan); }).sort(function (a, b) { return bas(a, plan) - bas(b, plan); }), s = t.bas || 0, i;
      for (i = 0; i <= g.length; i++) { var b = i < g.length ? bas(g[i], plan) : (t.bit || n) + 1; if (b - s > t.aralik) { ekle(s + t.aralik, i < g.length ? g[i].id : g.length ? g[g.length - 1].id : null, t.sponsor ? "guven" : "duzen", t.m); break; } if (i < g.length) s = son(g[i], plan); }
    });
    l.forEach(function (o) { if (o.uye && bas(o, plan) && !gecersiz[o.id]) for (var w = son(o, plan) + 1; w <= n; w++) uyeEk[w] = (uyeEk[w] || 0) + o.uye; });

    /* Hafta hafta: önce sınır, sonra saat, sonra kasa */
    var kasa = G.kasa || 0, robot = 0, kanit = [], guven = sp.map(function () { return 3; });
    function hal(w, kap, saat, ek) { return Object.assign({ kap: kap, saat: saat, kasa: kasa, robot: robot, kanit: kanit.slice(), guven: guven.slice(), uye: Math.max(0, kap) * 2 }, ek || {}); }
    hafta = [hal(0, dizi(G.kap, 1), 0)];
    for (w = 1; w <= n; w++) {
      var kap = Math.max(0, dizi(G.kap, w) + (uyeEk[w] || 0) - (yorgun[w] || 0)), saat = 0, gelen = 0, giden = 0, ustte = null;
      l.forEach(function (o) {
        var b = bas(o, plan), s = son(o, plan); if (!b) return;
        if (!o.tur && w >= b && w <= s) { saat += o.h; if (!o.sabit) ustte = o; if (o.robot && !gecersiz[o.id]) robot += o.h; }
        if (o.para && w === b) { if (o.para > 0) gelen += o.para; else giden += o.para; }
        if (o.gelir && !gecersiz[o.id] && w === s + o.gelir[1]) gelen += o.gelir[0];
        if (o.kanit && w === s && !gecersiz[o.id]) kanit.push(o.id);
      });
      kasa += gelen + giden;
      if (saat > kap) {
        asim++; var f = saat - kap; yorgun[w + 1] = (yorgun[w + 1] || 0) + 2 * f;
        if (asim > (G.asimHak || 0)) ekle(w, ustte && ustte.id, "asim", G.asimHak ? w + ". haftada yorgun takım yine sınırı aştı. İkinci fazla mesai işi yetiştirmedi." : w + ". haftada iş, takımın saatinden " + f * (G.birim || 10) + " saat fazla. Sonraki hafta yorgun başlar.");
      }
      if (kasa < 0) ekle(w, null, "kasa", w + ". haftada kasa " + para(kasa) + ". Bu ödeme yapılamadı.");
      else if (G.yedek && kasa < G.yedek && !(G.yedekSon && w >= G.yedekSon)) ekle(w, null, "yedek", w + ". haftada yedek " + para(G.yedek) + " altına indi.");
      sorun.forEach(function (x) { if (x.h !== w || x.tip !== "guven") return; var t = at[x.id] && at[x.id].sponsor || 1; if (guven[t - 1] != null) guven[t - 1]--; });
      hafta.push(hal(w, kap, saat, { gelen: gelen, giden: giden, yorgun: yorgun[w] || 0 }));
    }
    /* Görevin sonunda aranan durum */
    var yazi = l.filter(function (o) { return o.sorular; })[0];
    (G.hedef || []).forEach(function (h) {
      var e = hafta[n], v = h.tip === "kasa" ? e.kasa : h.tip === "robot" ? robot : h.tip === "secmeli" ? l.filter(function (o) { return o.secmeli && bas(o, plan); }).length : h.tip === "soru" ? l.filter(function (o) { return o.soru === h.soru && kanit.indexOf(o.id) >= 0 && (!yazi || son(o, plan) < bas(yazi, plan)); }).length : h.tip === "gelir" ? l.reduce(function (a, o) { return a + (o.para > 0 && bas(o, plan) ? o.para : 0); }, 0) : h.tip === "uye" ? uyeEk[n] || 0 : 0;
      if (v < h.en) ekle(n, null, "hedef", h.m);
    });
    sorun.sort(function (a, b) { return a.h - b.h || (a.tip === "guven" ? -1 : 0) - (b.tip === "guven" ? -1 : 0); });
    return { hafta: hafta, sorun: sorun, tamam: !sorun.length };
  }
  function kucuk(s) { return s.charAt(0).toLocaleLowerCase("tr-TR") + s.slice(1); }
  function durumlar(G) { var b = G.is.filter(function (o) { return o.belki; })[0]; return b ? b.belki.length : 1; }
  /* Bir iş bu haftaya konabilir mi (yalnız takvim ve kişi uygunluğu; mantık hatası serbesttir) */
  function olur(G, o, w) { return !o.sabit && !o.belki && w >= 1 && w + (o.w || 1) - 1 <= G.n && (!o.uygun || o.uygun.indexOf(w) >= 0); }
  var H = { bas: bas, son: son, isler: isler, diz: diz, yurut: yurut, durumlar: durumlar, olur: olur, para: para, dizi: dizi, kucuk: kucuk };
  if (typeof module !== "undefined") module.exports = H; else dis.HESAP = H;
})(this);
