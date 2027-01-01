/* Akış: blokları panoya koy → arabayı sür (ya da İlerlet) → atölyede olanı gör → düzelt. */
(function () {
  "use strict";
  var H = HESAP, L = GOREVLER, S = SAHNE, B = document.body, AD = "ep-sim-sezon", KY = {}, sade = EP.calm;
  function q(s) { return document.querySelector(s); }
  var cumle = q("#cumle"), bilgi = q("#bilgi"), dug = q("#ilerlet"), cv = q("#sahne"), liste = q("#liste"), ayr = q("#bilgilik");
  if (!S) { cumle.textContent = "Bu simülasyon için tarayıcında WebGL açık olmalı."; B.classList.add("yok"); return; }
  try { KY = JSON.parse(localStorage.getItem(AD)); } catch (e) { KY = {}; } if (!KY || typeof KY !== "object" || Array.isArray(KY)) KY = {}; if (!KY.bitti || typeof KY.bitti !== "object") KY.bitti = {}; if (!KY.plan || typeof KY.plan !== "object") KY.plan = {};
  function yazKayit() { KY.son = no; KY.plan[no] = plan; try { localStorage.setItem(AD, JSON.stringify(KY)); } catch (e) { /* kayıt kapalıysa oyun yine çalışır */ } }

  var no = 0, G, plan = {}, y = {}, k = 0, durum = 0, sim, sec = null, tut = null, oynuyor = 0, zaman = 0, ipuc = 0, bitti = false, soylendi = null;
  function is(id) { return G.is.filter(function (o) { return o.id === id; })[0]; }
  function ad(w) { return G.etiket ? G.etiket[w - 1] : w + ". hafta"; }

  function gorevAc(i) {
    dur(); no = i; G = L[i]; plan = {}; k = 0; durum = 0; sec = tut = null; ipuc = 0; bitti = false; soylendi = null; y = {}; var p = KY.plan[i];
    if (p && typeof p === "object") G.is.forEach(function (o) { if (H.olur(G, o, p[o.id])) plan[o.id] = p[o.id]; }); G.is.forEach(function (o) { if (o.paket && !plan[o.paket]) delete plan[o.id]; });
    cumle.textContent = G.gorev; document.title = "Sezon · Engineering Path"; yerles(); yazKayit();
  }
  /* Ekran düzeni: pano, tepsi ve atölye için piksel dikdörtgenleri */
  function yerles() {
    var w = B.clientWidth, h = innerHeight, u = q("#bas").getBoundingClientRect().bottom, yer, b, d, saat = !!G.kap; dug.style.width = "";
    if (h <= 480) { var o = Math.round(w * 0.58); yer = { pano: [12, u + 6, o - 20, h - u - 14], atolye: [o, u + 2, w - o - 12, (h - u) * 0.36], tepsi: [o, u + (h - u) * 0.38, w - o - 12, (h - u) * 0.62 - 62] }; d = [w - 12 - 132, h - 50, 132, 44]; b = [o, h - 52, w - o - 152, 48]; }
    else if (w <= 700) { var top = u + 4, al = h - 62, ar = al - top, a = ar * (saat ? 0.2 : 0.15), t = ar * (G.is.length > 14 ? 0.27 : 0.25); yer = { atolye: [12, top, w - 24, a], pano: [6, top + a + 10, w - 12, ar - a - t - 26], tepsi: [14, al - t - 8, w - 28, t] }; d = [w - 12 - 142, h - 56, 142, 48]; b = [16, h - 58, w - 186, 52]; }
    else { var sol = Math.round(w * 0.665), us = u + 30, alt = h - 86, tp = Math.min(230, (alt - us) * (G.is.length > 14 ? 0.33 : G.para && saat ? 0.24 : 0.26)); yer = { pano: [28, us, sol - 40, alt - us - tp - 26], tepsi: [36, alt - tp, sol - 56, tp], atolye: [sol + 24, us - 8, w - sol - 60, alt - us - 6], ortala: 1 }; d = [w - 28 - 240, h - 74, 240, 58]; b = [36, h - 72, w - 340, 54]; }
    [[dug, d], [bilgi, b]].forEach(function (a) { a[0].style.left = a[1][0] + "px"; a[0].style.top = a[1][1] + "px"; a[0].style.width = a[1][2] + "px"; a[0].style.height = a[1][3] + "px"; });
    S.kur(G, yer); tazele();
  }

  /* Geçerli planı hesapla ve sahneye ver */
  function tazele(gecici) {
    var p = gecici || plan; y = H.diz(G, p, y, durum) || {}; sim = H.yurut(G, p, durum); var bek = []; for (var w = 1; w <= G.n; w++) bek[w] = H.dizi(G.kap, w) || 0;
    S.guncelle({ plan: p, y: y, isler: H.isler(G, p, durum), tut: tut, sim: sim, k: Math.round(k), bek: bek }); if (!tut) { soyle(); satir(); }
  }
  function ilkSorun() { return sim.sorun.filter(function (s) { return s.h <= k; })[0]; }
  function soyle() {
    var s = ilkSorun(); S.sorun(s && s.id, s && soylendi !== s.m); soylendi = s ? s.m : null; bitti = k === G.n && sim.tamam && durum === H.durumlar(G) - 1;
    cumle.textContent = bitti ? G.tamam : s ? s.m : durum && k < G.n ? "Şimdi salon " + is("salon").belki[durum] + ". haftada veriliyor." : G.gorev;
    dug.textContent = oynuyor ? "Dur" : bitti ? (no + 1 < L.length ? "Sonraki görev" : "Görevler") : k === G.n ? "Başa sar" : k ? "Devam et" : "İlerlet"; dug.classList.toggle("bitti", bitti && !oynuyor);
    if (bitti && !KY.bitti[no]) { KY.bitti[no] = 1; yazKayit(); tin(L.every(function (g, i) { return KY.bitti[i]; }) ? "bitti" : "hedef"); }
  }
  function satir() {
    var o = sec && is(sec), t; if (o) {
      t = o.ad; if (o.tur === "zarf") t += " · " + (o.para > 0 ? "+" : "") + H.para(o.para); else if (!o.tur) t += " · " + (o.w > 1 ? o.w + (G.birim ? " sütun × " : " hafta × ") : "") + o.h * (G.birim || 10) + " saat"; if (o.gelir) t += " · " + o.gelir[1] + (G.birim ? " sütun" : " hafta") + " sonra +" + H.para(o.gelir[0]); if (o.yetiskin) t += " · iki yetişkin ister"; if (o.uye) t += " · sınırı " + o.uye + " pim yükseltir"; if (o.ek) t += " · " + o.ek;
      if (o.uygun && o.tur === "kart") t += " · uygun: " + o.uygun.join(", ") + ". hafta"; if (o.ilk) t += " · en erken " + ad(o.ilk); if (o.son && !o.sabit) t += " · en geç " + ad(o.son); if (o.zor || o.paket || o.sabit || o.belki || o.tur === "kart") { /* gerekli */ } else t += " · isteğe bağlı";
    } else if (k) { var h = sim.hafta[k]; t = ad(k); if (G.kap) t += " · " + h.saat * (G.birim || 10) + "/" + h.kap * (G.birim || 10) + " saat"; if (G.para) t += " · kasa " + H.para(h.kasa); if (h.yorgun) t += " · yorgun hafta"; }
    else t = no === 0 && !Object.keys(plan).length ? "Bloğu tut, panoda bir haftaya bırak." : G.para ? "Kasada " + H.para(G.kasa || 0) + " var." : ""; bilgi.textContent = t;
  }

  function tin(ad) { if (window.TINI) TINI.cal(ad); }
  /* Haftaları yürütme */
  function dur() { clearTimeout(zaman); oynuyor = 0; }
  function adim() {
    if (k >= G.n) { if (!ilkSorun() && durum < H.durumlar(G) - 1) { durum++; k = 0; tazele(); zaman = setTimeout(adim, sade ? 900 : 1500); return; } dur(); tazele(); if (!bitti) tin("yanlis"); return; }
    var once = ilkSorun(), eskiden = KY.bitti[no]; k++; tazele(); var s = ilkSorun(); if (bitti || (s && !once && k < G.n)) { dur(); soyle(); if (!bitti) tin("yanlis"); else if (eskiden) tin("hedef"); return; }
    zaman = setTimeout(adim, k >= G.n ? 350 : G.n > 9 ? 620 : 760);
  }
  dug.onclick = function () {
    if (oynuyor) { dur(); soyle(); return; } if (bitti) { if (no + 1 < L.length) gorevAc(no + 1); else listeAc(); return; }
    if (k >= G.n) { k = 0; durum = 0; tazele(); return; } secim(null); oynuyor = 1; dug.textContent = "Dur"; if (!k) durum = 0; adim();
  };

  /* Plan değişince pano değişen haftaya kadar geri sarar */
  function koy(id, w) {
    var o = is(id), e = plan[id] || 0; dur(); if (w && !H.olur(G, o, w)) { cumle.textContent = o.tur === "kart" ? o.ad + " " + ad(w) + " gelemiyor." : "Anlaşma yalnız " + ad(o.uygun[0]) + (o.uygun.length > 1 ? " ile " + ad(o.uygun[o.uygun.length - 1]) + " arasında" : " içinde") + " imzalanır."; w = e; var uy = cumle.textContent; }
    if (w) plan[id] = w; else { delete plan[id]; G.is.forEach(function (p) { if (p.paket === id) delete plan[p.id]; }); }
    if (w !== e) { k = Math.min(k, Math.max(0, Math.min(w || 99, e || 99) - 1)); durum = 0; } tut = null; tazele(); if (uy) cumle.textContent = uy; yazKayit();
  }
  function secim(id) { sec = id; S.sec(id ? is(id) : null); satir(); }

  /* Sürükleme */
  var bas = null; function siraSay(o, w) { var t = 0; G.is.forEach(function (p) { if (p.id !== o.id && p.tur === o.tur && H.bas(p, plan) === w && !(p.gizli && k < w)) t++; if (o.tur === "zarf" && p.gelir && plan[p.id] && H.son(p, plan) + p.gelir[1] === w) t++; }); return t; }
  cv.addEventListener("pointerdown", function (e) {
    if (bas || e.button) return; var id = S.vur(e.clientX, e.clientY, e.pointerType === "mouse" ? 6 : 20); if (id === "araba") { dur(); secim(null); bas = { araba: 1, pid: e.pointerId }; }
    else if (id) { dur(); var r = S.kutusu(id); bas = { id: id, pid: e.pointerId, x: e.clientX, y: e.clientY, dx: r[0] + r[2] / 2 - e.clientX, dy: r[1] + r[3] / 2 - e.clientY, kal: e.pointerType === "mouse" ? 0 : 34 }; secim(id); soyle(); } else { id = S.sabitVur(e.clientX, e.clientY); secim(id); return; }
    cv.setPointerCapture(e.pointerId); cv.classList.add("tuttu"); e.preventDefault(); cv.focus({ preventScroll: true });
  });
  cv.addEventListener("pointermove", function (e) {
    if (!bas) { if (e.pointerType === "mouse") cv.classList.toggle("tut", !!S.vur(e.clientX, e.clientY, 6)); return; } if (e.pointerId !== bas.pid) return;
    if (bas.araba) { var a = S.arabaHafta(e.clientX), n = Math.round(a); if (n !== k) { k = n; tazele(); } S.araba(a); return; }
    if (!bas.oldu) { if (Math.hypot(e.clientX - bas.x, e.clientY - bas.y) < 5) return; bas.oldu = 1; tut = bas.id; k = Math.min(k, Math.max(0, (plan[bas.id] || k + 1) - 1)); }
    var o = is(bas.id), px = e.clientX + bas.dx, py = e.clientY + bas.dy - bas.kal, w = S.hafta(px, py, o); S.tasi(bas.id, px, py);
    if (w !== bas.w) { bas.w = w; var p = Object.assign({}, plan); if (w && H.olur(G, o, w)) p[bas.id] = w; else delete p[bas.id]; tazele(p); S.hayalet(p[bas.id] ? o : null, w, y[bas.id], o.tur ? siraSay(o, w) : 0); }
  });
  function birak(e, iptal) { if (!bas || e.pointerId !== bas.pid) return; var b = bas; bas = null; cv.classList.remove("tuttu"); S.hayalet(null); if (b.araba) { tazele(); return; } if (b.oldu) { tut = null; if (iptal) tazele(); else koy(b.id, b.w || 0); } }
  cv.addEventListener("pointerup", function (e) { birak(e); }); cv.addEventListener("pointercancel", function (e) { birak(e, true); });

  /* Klavye */
  cv.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; var l = H.isler(G, plan, durum).filter(function (o) { return !o.sabit; }), i = l.map(function (o) { return o.id; }).indexOf(sec), o = l[i], w, n;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { i = i < 0 ? (e.key === "ArrowDown" ? 0 : l.length - 1) : (i + (e.key === "ArrowDown" ? 1 : l.length - 1)) % l.length; secim(l[i].id); }
    else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && o) { n = e.key === "ArrowRight" ? 1 : -1; for (w = (plan[o.id] || (n > 0 ? 0 : G.n + 1)) + n; w > 0 && w <= G.n && !H.olur(G, o, w); w += n); if (w > 0 && w <= G.n) koy(o.id, w); }
    else if ((e.key === "Delete" || e.key === "Backspace") && o) koy(o.id, 0); else if (e.key === "Enter" || e.key === " ") dug.click(); else if (e.key === "Escape") secim(null); else return; e.preventDefault();
  });

  /* İpucu: önce söz, sonra doğru yere bir gölge */
  q("#ipucu").onclick = function () {
    dur(); if (!ipuc++) { tazele(); cumle.textContent = G.ipucu; return; } var c = G.coz, l = H.isler(G, plan, durum).filter(function (o) { return !o.sabit && (c[o.id] || 0) !== (plan[o.id] || 0); }), o = l.filter(function (o) { return !plan[o.id]; })[0] || l[0]; if (!o) { cumle.textContent = "Plan hazır. İlerlet ve gör."; return; }
    secim(o.id); if (!c[o.id]) { cumle.textContent = "“" + o.ad + "” tepside kalabilir."; return; } var p = Object.assign({}, c), yy = H.diz(G, p, y, durum); S.hayalet(o, c[o.id], yy[o.id], 0); cumle.textContent = "“" + o.ad + "” " + ad(c[o.id]) + (G.etiket ? " sütununda" : "da") + (o.tur === "kart" ? " gelebilir." : o.tur === "zarf" ? " asılabilir." : " başlayabilir.");
  };
  var KAPA = '<button class="hap yuv kapa" type="button" aria-label="Kapat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
  function ac(d) { d.querySelector(".kapa").onclick = function () { d.close(); }; d.onclick = function (e) { if (e.target === d) d.close(); }; d.showModal(); d.scrollTop = 0; }
  function listeAc() {
    dur(); soyle(); liste.innerHTML = '<div class="ustu"><h2>Görevler</h2>' + KAPA + "</div><ol>" + L.map(function (g, i) { return '<li><button type="button"' + (i === no ? ' aria-current="true"' : "") + "><b>" + (i + 1) + "</b>" + g.ad + (KY.bitti[i] ? '<svg viewBox="0 0 24 24" role="img" aria-label="tamamlandı"><path d="M5 12.500l5 5L19 7"/></svg>' : "") + "</button></li>"; }).join("") + '</ol><div class="alti"><button id="bosalt" class="hap" type="button">Bu görevi boşalt</button></div>';
    liste.querySelectorAll("li button").forEach(function (b, i) { b.onclick = function () { liste.close(); gorevAc(i); }; }); q("#bosalt").onclick = function () { liste.close(); delete KY.plan[no]; gorevAc(no); }; ac(liste);
  }
  q("#gorevler").onclick = listeAc;
  q("#ayrinti").onclick = function () { dur(); soyle(); ayr.innerHTML = '<div class="ustu"><h2>' + G.ad + "</h2>" + KAPA + "</div>" + G.ayr.map(function (p) { return "<p>" + p + "</p>"; }).join(""); ac(ayr); };

  var bT = 0; addEventListener("resize", function () { clearTimeout(bT); bT = setTimeout(function () { bas = tut = null; yerles(); if (sec) secim(sec); }, 120); });
  var son = 0; function kare(t) { requestAnimationFrame(kare); if (document.hidden) { son = t; return; } var dt = Math.min(0.05, (t - son) / 1000 || 0); son = t; S.kare(dt); }
  function baslat() { gorevAc(KY.son >= 0 && KY.son < L.length ? KY.son | 0 : 0); requestAnimationFrame(kare); }
  Promise.all([document.fonts.load('600 20px "IBM Plex Sans"'), document.fonts.load('500 20px "IBM Plex Sans"')]).then(baslat, baslat);
  window.SEZON = { durum: function () { return { no: no, plan: plan, k: k, bitti: bitti, durum: durum, sorun: sim.sorun, y: y }; }, S: S, G: function () { return G; } }; /* deneme betikleri için */
})();
