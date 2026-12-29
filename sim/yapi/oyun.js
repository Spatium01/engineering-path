/* Kır ve güçlendir: kur, sına, kır. Hesap hesap.js'te, görevler gorev.js'te, görüntü sahne.js'te. */
(function () {
  "use strict";
  var H = HESAP, S = SAHNE, AK = "ep-sim-yapi", $ = function (i) { return document.getElementById(i); }, cv = $("alan");
  try { S.kur(cv); } catch (e) { document.body.classList.add("yok"); $("cumle").textContent = "Bu tarayıcıda 3B çizim (WebGL) kapalı."; return; }
  var K; try { K = JSON.parse(localStorage.getItem(AK)); } catch (e) { K = null; } if (!K || typeof K !== "object" || Array.isArray(K)) K = {}; if (!K.bitti || typeof K.bitti !== "object") K.bitti = {};
  function yaz() { try { localStorage.setItem(AK, JSON.stringify(K)); } catch (e) { /* kayıt kapalı */ } }
  var N = GOREV.L.length, gi = 0, q = null, M = null, yer = null, serKg = 60, gecmis = [], arac = null, kip = "kur", R = null, D = null, son = null, kirli = true, W = 1, HH = 1, cek = null, imlec = null, bas = null, secili = null, anim = null, ipucuBit = 0, sozBit = 0, sakin = EP.calm, W0 = 0, bilerekKir = false;

  /* ===== Sayı ve söz ===== */
  function tr(v, b) { return v.toFixed(b).replace(".", ","); }
  function binlik(v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, "."); }
  function soz(t, gecici) { $("cumle").textContent = t; sozBit = gecici ? performance.now() + 2600 : 0; iste(); }
  function asil() { return son || q.soz; }
  function kgYaz(v) { return tr(v, 2); }
  function olcu(sag) { var m = H.kutle(M), k = q.sinir.kg, s = q.sinir.sag; $("kg").innerHTML = M.uye.length || k ? "<b>" + kgYaz(m) + "</b>" + (k ? " / " + kgYaz(k) : "") + " kg" : ""; $("kg").className = k && m > k + 0.0005 ? "asti" : ""; $("sag").innerHTML = s || sag != null ? "sarkma <b>" + (sag == null ? "–" : tr(sag, sag < 10 ? 1 : 0)) + "</b>" + (s ? " / " + s : "") + " mm" : ""; $("sag").className = s && sag > s && !bilerekKir ? "asti" : ""; }

  /* ===== Durum ===== */
  function durumlar() { var d = GOREV.durumlar(q, yer); if (q.serbest) d = [{ yuk: [Object.assign({}, d[0].yuk[0], { kg: serKg, F: [0, -serKg * H.G, 0] })] }]; return d; }
  function kopyaM() { return { uye: M.uye.map(function (m) { return { a: m.a, b: m.b, k: m.k, yat: m.yat, del: Object.assign({}, m.del) }; }), bag: Object.assign({}, M.bag), yer: yer, serKg: serKg }; }
  function degis(f) { onar(); gecmis.push(kopyaM()); if (gecmis.length > 60) gecmis.shift(); f(); tazele(); SES.kur(); }
  function tazele() { S.yapi(M); D = durumlar(); S.isaret(null); hedefler(); olcu(); dugmeler(); etiket(); iste(); }
  function hedefler() { var bos = D[0].yuk.filter(function (y) { return !M.uye.some(function (m) { return H.ustunde(m, y.p); }); })[0]; S.isaret(bos ? bos.p : null); }
  function sec(i) {
    dur(); bilerekKir = false; $("buyut").hidden = true; gi = i; q = i < 0 ? GOREV.SERBEST : GOREV.L[i]; K.gorev = i; yaz(); M = GOREV.kur(q, null); yer = null; serKg = 60; gecmis = []; son = null; R = null; kip = "kur"; secili = null; imlec = null; cek = null; seritKapat(); S.taneSil(); S.ipucu(null); S.cek(null); S.vurgula(-1);
    q.durum.forEach(function (d) { d.yuk.forEach(function (y) { if (y.gez) yer = y.p; }); }); if (q.serbest) yer = q.durum[0].yuk[0].p;
    arac = q.stok[0] || (q.delik && q.delik[0]) || null; document.body.classList.toggle("dik", q.alan[3] - q.alan[1] > q.alan[2] - q.alan[0]); S.gorev(q); D = durumlar(); raf(); yerles(); tazele(); soz(q.soz); $("gorevler").innerHTML = i < 0 ? "Serbest" : "<span>Görev </span>" + (i + 1) + "/" + N;
  }
  function onar() { /* sınamadan kurma hâline */ dur(); bilerekKir = false; if (kip === "kur") return; kip = "kur"; son = null; S.taneSil(); S.yukle(0); if (yer) S.yukYeri(GOREV.durumlar(q, null)[0].yuk.filter(function (y) { return y.gez || q.serbest; })[0].p, yer); S.yapi(M); S.dinlen(); S.renk(null); $("buyut").hidden = true; soz(q.soz); }
  function dugmeler() {
    var a = $("sina"), b = $("kir"); $("geri").disabled = !gecmis.length || kip === "sinaniyor"; $("ipucu").disabled = kip === "sinaniyor" || !!q.serbest; a.disabled = kip === "sinaniyor"; b.hidden = !(kip === "gecti" || kip === "gecmedi") || !R || R.some(function (r) { return !isFinite(r.kat); });
    a.textContent = kip === "gecti" && !q.serbest ? (gi + 1 < N ? "Sonraki" : "Serbest kur") : kip === "kirik" ? "Onar" : "Sına";
  }

  /* ===== Raf ===== */
  var resim = null;
  function raf() {
    if (!resim) resim = S.resimler(Object.keys(H.STOK).map(function (k) { return { ad: k, k: k }; }).concat([{ ad: "yan", k: "k2", del: { 1: "yan" } }, { ad: "ust", k: "k2", del: { 1: "ust" } }]));
    var g = $("raf"); g.textContent = ""; q.stok.concat(q.delik || []).forEach(function (k) {
      var b = document.createElement("button"), s = H.STOK[k]; b.type = "button"; b.dataset.k = k; b.setAttribute("aria-pressed", k === arac); b.innerHTML = '<img alt="" src="' + resim[k] + '">' + (s ? s.ad + "<small>" + binlik(H.kesit(k).A * 1000 * H.AL.ro * 1000) + " g/m</small>" : (k === "yan" ? "Yandan del" : "Üstten del") + "<small>matkap</small>");
      b.addEventListener("click", function () { aracSec(k); }); if (s) b.addEventListener("pointerdown", function (o) { rafTut(o, k); }); g.appendChild(b);
    });
  }
  function aracSec(k) { arac = k; [].forEach.call($("raf").children, function (b) { b.setAttribute("aria-pressed", b.dataset.k === k); }); seritKapat(); }
  function rafTut(o, k) { /* raftan profilin üstüne bırak: değiştir */
    var x0 = o.clientX, y0 = o.clientY, im = $("suruk"), acik = false, id = o.pointerId, el = o.currentTarget;
    function git(e) { if (e.pointerId !== id) return; if (!acik && y0 - e.clientY > 16 && Math.abs(e.clientY - y0) > Math.abs(e.clientX - x0) * 0.6) { acik = true; im.src = resim[k]; im.hidden = false; try { el.setPointerCapture(id); } catch (z) { /* işaretçi gitmiş */ } aracSec(k); onar(); } if (acik) { im.style.transform = "translate(" + (e.clientX - 75) + "px," + (e.clientY - 60) + "px)"; S.vurgula(uyeBul(e.clientX, e.clientY)); iste(); } }
    function birak(e) { if (e.pointerId !== id) return; removeEventListener("pointermove", git); removeEventListener("pointerup", birak); removeEventListener("pointercancel", birak); im.hidden = true; if (!acik) return; var i = uyeBul(e.clientX, e.clientY); S.vurgula(-1); if (e.type === "pointerup" && i >= 0 && !q.kilit) degistir(i, k); else if (e.type === "pointerup") soz("Şimdi iki nokta arasına sürükle.", 1); iste(); }
    addEventListener("pointermove", git); addEventListener("pointerup", birak); addEventListener("pointercancel", birak);
  }
  function yatVar(k) { return q.yon === "zemin" && (k === "k2" || k === "k2k" || k === "u2"); }
  function degistir(i, k) { if (M.uye[i].k === k) return; degis(function () { M.uye[i] = { a: M.uye[i].a, b: M.uye[i].b, k: k, yat: yatVar(k), del: {} }; }); SES.tak(); }

  /* ===== Kurma ===== */
  function kurulur(a, b) { if (a[0] === b[0] && a[1] === b[1]) return "ayni"; var m = { a: a, b: b, k: arac }; if (GOREV.yasakMi(q, m)) return "yasak"; var es = -1, i; for (i = 0; i < M.uye.length; i++) { var u = M.uye[i]; if ((H.ad(u.a) === H.ad(a) && H.ad(u.b) === H.ad(b)) || (H.ad(u.a) === H.ad(b) && H.ad(u.b) === H.ad(a))) es = i; else if (H.cakisir(u, m)) return "cakisma"; } return es >= 0 ? es : M.uye.length >= 14 ? "cok" : null; }
  function ekle(a, b) {
    var d = kurulur(a, b); if (d === "ayni") return false; if (d === "yasak") soz("Orası dolu, çevresinden dolaş.", 1); else if (d === "cakisma") soz("Orada başka profil var, noktada birleştir.", 1); else if (d === "cok") soz("On dört profil yeter.", 1); else if (typeof d === "number") { degistir(d, arac); return true; } else { degis(function () { M.uye.push({ a: a, b: b, k: arac, yat: yatVar(arac), del: {} }); }); SES.tak(); return true; } return false;
  }
  function cizebilir() { return !q.kilit && !!H.STOK[arac]; }
  function gecerli(p) { var a = q.alan; return p[0] >= a[0] && p[0] <= a[2] && p[1] >= a[1] && p[1] <= a[3] && !S.yasakta(p); }
  function noktaBul(x, y, tol, liste) { var p = S.duzlem(x, y), en = null, d = tol, i, j; if (liste) liste.forEach(bak); else for (i = -1; i <= 1; i++) for (j = -1; j <= 1; j++) bak([Math.round(p[0]) + i, Math.round(p[1]) + j]); function bak(n) { if (!liste && !gecerli(n)) return; var e = S.ekran(n), u = Math.hypot(e[0] - x, e[1] - y); if (u < d) { d = u; en = n; } } return en; }
  function uyeBul(x, y) { var en = -1, d = 1e9; M.uye.forEach(function (m, i) { var a = S.ekran(m.a), b = S.ekran(m.b), dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))), u = Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y), c = S.ekran([m.a[0], m.a[1] + H.boyut(m.k, m.yat).h / 200]), g = Math.max(20, Math.hypot(c[0] - a[0], c[1] - a[1]) + 9); if (u < g && u < d) { d = u; en = i; } }); return en; }
  function delik(x, y, ilk) { var i = uyeBul(x, y); if (i < 0) return ilk; var m = M.uye[i], p = S.duzlem(x, y), n = H.elSay(m, M.p), dx = m.b[0] - m.a[0], dy = m.b[1] - m.a[1], j = Math.floor(((p[0] - m.a[0]) * dx + (p[1] - m.a[1]) * dy) / (dx * dx + dy * dy) * n); if (j < 0 || j >= n) return ilk; if (H.STOK[m.k].tur === "dolu") return ilk; if (ilk == null) { ilk = m.del[j] !== arac; degis(function () { }); m = M.uye[i]; } if (ilk ? m.del[j] !== arac : m.del[j]) { if (ilk) m.del[j] = arac; else delete m.del[j]; S.yapi(M); olcu(); SES.matkap(); iste(); } return ilk; }

  /* ===== Seçili parça şeridi ===== */
  function seritKapat() { $("serit").hidden = true; secili = null; S.vurgula(-1); iste(); }
  function dug(ad, f, basili, et) { var b = document.createElement("button"); b.type = "button"; b.textContent = ad; if (basili != null) b.setAttribute("aria-pressed", basili); if (et) b.setAttribute("aria-label", et); b.addEventListener("click", f); return b; }
  function seritAc(t, x) {
    onar(); secili = { t: t, x: x }; var g = $("serit"), sp = document.createElement("span"); g.textContent = ""; g.hidden = false; g.appendChild(sp);
    if (t === "uye") { var m = M.uye[x]; sp.textContent = H.STOK[m.k].ad; S.vurgula(x); if (q.don && H.boyut(m.k).h !== H.boyut(m.k).b) g.appendChild(dug("Çevir", function () { degis(function () { M.uye[x] = Object.assign({}, m, { yat: !m.yat }); }); SES.tak(); seritAc(t, x); })); if (!q.kilit && q.stok.length && x >= (q.sabitUye || 0)) g.appendChild(dug("Sök", function () { sok(x); })); }
    else if (t === "bag") { var ad = H.ad(x), b = H.bagi(M, x), h = Math.max.apply(null, H.uclar(M, x).map(function (e) { return e.h; })); sp.remove(); q.bag.forEach(function (k) { g.appendChild(dug(H.BAG[k].ad, function () { bagla({ b: k, n: b.n }); }, k === b.b)); }); g.appendChild(document.createElement("i")); H.adetler(h).forEach(function (n, i) { g.appendChild(dug(n, function () { bagla({ b: b.b, n: i }); }, i === b.n, "Uç başına " + n)); }); var bagla = function (y) { degis(function () { M.bag[ad] = y; }); SES.tik(); seritAc(t, x); }; }
    else { sp.textContent = serKg + " kg"; [["−20", -20], ["+20", 20], ["+100", 100]].forEach(function (a) { g.appendChild(dug(a[0], function () { onar(); serKg = Math.max(20, Math.min(900, serKg + a[1])); tazele(); seritAc(t, x); })); }); }
    seritYer(); iste();
  }
  function seritYer() { if (!secili) return; var g = $("serit"), x = secili.x, p = secili.t === "uye" ? S.ekran([(M.uye[x].a[0] + M.uye[x].b[0]) / 2, (M.uye[x].a[1] + M.uye[x].b[1]) / 2]) : S.ekran(x), w = g.offsetWidth, h = g.offsetHeight, y = p[1] - h - 34; if (y < Y.y - 10) y = p[1] + 40; g.style.transform = "translate(" + Math.max(8, Math.min(W - w - 8, p[0] - w / 2)) + "px," + Math.max(6, Math.min(HH - h - 8, y)) + "px)"; }
  function sok(i) { seritKapat(); degis(function () { M.uye.splice(i, 1); }); SES.tik(); }
  function dokun(x, y) { /* kısa dokunuş: köşe, yük ya da profil */
    var tol = 30, n = noktaBul(x, y, tol); if (q.serbest && n && H.ad(n) === H.ad(yer)) return seritAc("yuk", n); if (q.bag && n && H.uclu(M, n)) return seritAc("bag", n); var i = uyeBul(x, y);
    if (i >= 0) { if (q.bag && !q.stok.length && !q.don && !q.delik) { var uc = noktaBul(x, y, 90); if (uc && H.uclu(M, uc)) return seritAc("bag", uc); } if (!q.kilit || q.don) return seritAc("uye", i); } seritKapat();
  }

  /* ===== İşaretçi ===== */
  function yukTut(x, y) { var g = gezen(); if (!g) return false; var e = S.ekran(yer); if (Math.hypot(e[0] - x, e[1] - y) < 40) return true; return false; }
  function diskTut(x, y) { if (!q.serbest) return false; var e = S.ekran(yer), l = S.etiketler()[0]; return Math.abs(e[0] - x) < 34 && y > e[1] + 20 && y < l[1] + 18; }
  function gezen() { return q.serbest || q.durum[0].yuk.some(function (y) { return y.gez; }); }
  cv.addEventListener("pointerdown", function (o) {
    if (bas || o.button > 0) return; SES.kur(); if (kip === "sinaniyor") return; cv.focus({ preventScroll: true }); try { cv.setPointerCapture(o.pointerId); } catch (e) { /* işaretçi gitmiş */ } var x = o.clientX, y = o.clientY, n; bas = { id: o.pointerId, x: x, y: y, x0: x, y0: y, t: "don", oynadi: false }; imlec = null;
    if (!H.STOK[arac] && arac && uyeBul(x, y) >= 0) { bas.t = "delik"; bas.ilk = delik(x, y, null); return; }
    if (diskTut(x, y) || (!q.serbest && yukTut(x, y))) { bas.t = "yuk"; onar(); seritKapat(); return; }
    n = noktaBul(x, y, 32); if (n && cizebilir()) { bas.t = "cek"; bas.a = n; }
  });
  cv.addEventListener("pointermove", function (o) {
    if (!bas) { if (o.pointerType === "mouse" && kip !== "sinaniyor") { var h = cizebilir() && noktaBul(o.clientX, o.clientY, 32); cv.style.cursor = diskTut(o.clientX, o.clientY) ? "grab" : h ? "crosshair" : yukTut(o.clientX, o.clientY) ? "grab" : uyeBul(o.clientX, o.clientY) >= 0 ? "pointer" : ""; if (cizebilir()) { S.cek(h || null); iste(); } } return; }
    if (o.pointerId !== bas.id) return; var x = o.clientX, y = o.clientY; if (Math.hypot(x - bas.x0, y - bas.y0) > 8) { if (!bas.oynadi && bas.t !== "delik") seritKapat(); bas.oynadi = true; }
    if (bas.t === "delik") bas.ilk = delik(x, y, bas.ilk);
    else if (bas.t === "yuk") { var l = null; if (!q.serbest) q.durum[0].yuk.forEach(function (w) { if (w.gez) l = w.gez; }); var n = noktaBul(x, y, 160, l); if (n && H.ad(n) !== H.ad(yer)) { onar(); S.yukYeri(yer, n); yer = n; D = durumlar(); if (S.yapi) S.yapi(M); hedefler(); SES.tik(); etiket(); iste(); } }
    else if (bas.t === "cek" && bas.oynadi) { if (kip !== "kur") { onar(); dugmeler(); } var b = noktaBul(x, y, 46), s = b && !(b[0] === bas.a[0] && b[1] === bas.a[1]) ? kurulur(bas.a, b) : null; bas.b = b; S.cek(bas.a, b || S.duzlem(x, y), arac, yatVar(arac), typeof s === "string" || (!b && S.yasakta(S.duzlem(x, y)))); iste(); }
    else if (bas.t === "don" && bas.oynadi) { S.dondur(x - bas.x, y - bas.y); etiket(); iste(); }
    bas.x = x; bas.y = y;
  });
  function birak(o) { if (!bas || o.pointerId !== bas.id) return; var b = bas; bas = null; S.cek(null); iste(); if (o.type !== "pointerup") return; if (!b.oynadi) { if (b.t === "yuk" && q.serbest) return seritAc("yuk", yer); if (b.t !== "delik") dokun(o.clientX, o.clientY); return; } if (b.t === "cek") { if (b.b) ekle(b.a, b.b); else if (S.yasakta(S.duzlem(o.clientX, o.clientY))) soz("Orası dolu, çevresinden dolaş.", 1); } if (b.t === "yuk") tazele(); }
  cv.addEventListener("pointerup", birak); cv.addEventListener("pointercancel", birak); cv.addEventListener("contextmenu", function (o) { o.preventDefault(); });

  /* ===== Klavye ===== */
  cv.addEventListener("keydown", function (o) {
    var y = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[o.key]; if (o.metaKey || o.ctrlKey) { if (o.key.toLowerCase() === "z") { o.preventDefault(); geriAl(); } return; } if (kip === "sinaniyor") return;
    if (y) { o.preventDefault(); if (!imlec) imlec = q.mesnet[0].p.slice(); else { var n = [imlec[0] + y[0], imlec[1] + y[1]]; for (var i = 0; i < 6 && !gecerli(n); i++) n = [n[0] + y[0], n[1] + y[1]]; if (gecerli(n)) imlec = n; } if (cek) { var d = kurulur(cek, imlec); S.cek(cek, imlec, arac, yatVar(arac), typeof d === "string" && d !== "ayni"); } else S.cek(imlec); iste(); }
    else if (o.key === "Enter" && imlec) { o.preventDefault(); var g = gezen() && !cizebilir(); if (g) { var l = q.durum[0].yuk.filter(function (w) { return w.gez; })[0].gez; if (l.some(function (p) { return H.ad(p) === H.ad(imlec); })) degis(function () { S.yukYeri(yer, imlec); yer = imlec.slice(); }); } else if (!H.STOK[arac] && arac) { var e = S.ekran(imlec); delik(e[0] + 3, e[1], null); } else if (cizebilir()) { if (cek) { var a = cek; cek = null; ekle(a, imlec); S.cek(imlec); } else { onar(); cek = imlec.slice(); S.cek(cek, cek, arac); S.cek(cek); } } }
    else if (o.key === "Escape") { cek = null; seritKapat(); S.cek(imlec); }
    else if ((o.key === "e" || o.key === "E") && imlec) { if (q.bag && H.uclu(M, imlec)) seritAc("bag", imlec.slice()); else M.uye.some(function (m, i) { if (H.ustunde(m, imlec)) { seritAc("uye", i); return true; } return false; }); var b = $("serit").querySelector("button"); if (b && !$("serit").hidden) b.focus(); }
    else if ((o.key === "Delete" || o.key === "Backspace") && !q.kilit) { var s = secili && secili.t === "uye" ? secili.x : -1; if (s < 0 && imlec) for (var j = M.uye.length - 1; j >= 0 && s < 0; j--) if (H.ustunde(M.uye[j], imlec)) s = j; if (s >= (q.sabitUye || 0) && q.stok.length) sok(s); }
    else if (o.key === "s" || o.key === "S") { o.preventDefault(); ana(); }
  });
  function geriAl() { if (!gecmis.length || kip === "sinaniyor") return; onar(); var g = gecmis.pop(); M.uye = g.uye; M.bag = g.bag; if (g.yer && yer) { S.yukYeri(yer, g.yer); yer = g.yer; } serKg = g.serKg; seritKapat(); tazele(); SES.tik(); }

  /* ===== Yük etiketi ===== */
  function etiket(kat) {
    var g = $("etiketler"), p = S.etiketler(), d = son0 >= 0 ? D[son0] : D[0], n = 0; while (g.children.length > p.length) g.removeChild(g.lastChild); while (g.children.length < p.length) g.appendChild(document.createElement("b"));
    d.yuk.forEach(function (y, i) { var k = kat == null ? 1 : kat, t = y.tip === "carp" ? tr(d.carp.v * k, 1) + " m/s" : y.tip === "it" ? binlik(Math.hypot(y.F[0], y.F[1], y.F[2]) * k) + " N" : y.tip === "teker" ? Math.round(30.6 * k) + " kg" : y.tip === "kanca" ? binlik(Math.hypot(y.F[0], y.F[1], y.F[2]) * k) + " N" : (y.kg * k < 10 ? tr(y.kg * k, 0) : Math.round(y.kg * k)) + " kg", e = g.children[n]; if (d.ad) t = d.ad + ", " + t; if (e.textContent !== t) e.textContent = t; var w = e.offsetWidth; e.style.transform = "translate(" + Math.max(6, Math.min(W - w - 6, p[n][0] - (y.tip === "kanca" ? 0 : w / 2))).toFixed(1) + "px," + (p[n][1] - 16).toFixed(1) + "px)"; n++; });
  }
  var son0 = -1;

  /* ===== Sınama ===== */
  function dur() { anim = null; son0 = -1; SES.gicir(0); }
  function buyutme(r) { var u = r.u, e = 0, i; for (i = 0; i < u.length; i += 6) e = Math.max(e, Math.hypot(u[i], u[i + 1], u[i + 2]), 150 * Math.hypot(u[i + 3], u[i + 4], u[i + 5])); var b = 34 / Math.max(e, 0.01), l = [1, 2, 3, 5, 8, 10, 15, 20]; return l.reduce(function (a, v) { return v <= b ? v : a; }, 1); }
  function goster(r, kat, o) { /* kat: tam yükün katı; burkulma yaklaşınca biçimi büyür */
    var e = r.b = r.b || buyutme(r), u = r.u, w = u; if (r.burk && kat > 0.5 * r.burk.kat) { var t = Math.min(0.97, kat / r.burk.kat), a = Math.min(26, 1.1 * t / (1 - t)) / e; w = new Float64Array(u.length); for (var i = 0; i < u.length; i++) w[i] = u[i] * kat + r.burk.bicim[i] * a * (r.burk.yon || (r.burk.yon = burkYon(r))); r.F_ = S.esnet(r.A, w, e, o); }
    else r.F_ = S.esnet(r.A, u, e * kat, o); r.w_ = w; S.renk(r, kat); SES.gicir(Math.min(1, kat / r.kat));
  }
  function burkYon(r) { var b = r.burk.bicim, t = 0, i; for (i = 0; i < b.length; i += 6) t += b[i] * r.u[i] + b[i + 1] * r.u[i + 1]; for (i = 2; i < b.length && !t; i += 6) t += b[i]; return t < 0 ? -1 : 1; }
  function buyutYaz(r) { var g = $("buyut"); g.hidden = r.b < 2; g.textContent = "Esneme " + r.b + " kat büyütüldü"; }
  function ana() { if (kip === "sinaniyor") return; if (kip === "gecti" && !q.serbest) return sec(gi + 1 < N ? gi + 1 : -1); if (kip === "kirik") { onar(); dugmeler(); olcu(); tazele(); return; } sina(); }
  function sina() {
    onar(); seritKapat(); S.cek(null); imlec = null; D = durumlar(); SES.kur(); R = H.sina(M, D); var k = GOREV.karar(H, q, M, R);
    if (R.some(function (r) { return !r || r.eksik; })) { R = null; hedefler(); var bosYuk = !M.uye.length || D[0].yuk.some(function (y) { return !M.uye.some(function (m) { return H.ustunde(m, y.p); }); }); return soz(!M.uye.length ? "Önce bir profil çek." : bosYuk ? "Yük boşta: bir profil yükün noktasına değmeli." : "Bir parça kıskaca bağlı değil.", 1); }
    if (R.some(function (r) { return r.oynar; })) { R = null; return soz("Yapı mafsalda dönüyor, bir destek daha ver.", 1); }
    kip = "sinaniyor"; dugmeler(); sira(0, k);
  }
  function sira(i, k) { /* yük durumları birer birer */
    if (i >= R.length) return bitir(k); son0 = i; if (R.length > 1 || i) { S.yukle(i); S.yapi(M); } var r = R[i], d = D[i], sinirK = Math.min(1, r.kat); r.b = null; r.b = buyutme(r); buyutYaz(r);
    if (d.carp) return carpma(r, d, 1, function () { sira(i + 1, k); });
    oynat(sakin ? 0.5 : i ? 1.3 : 1.7, function (t) { var e = t * t * (3 - 2 * t), kat = Math.min(e, sinirK); goster(r, kat, { kat: Math.max(0.001, kat), vinc: 0.2 * e + Math.pow(Math.max(0, t - 0.75) * 4, 2) * 15 }); etiket(kat); olcu(r.sag * kat); if (r.kat < 1 && e >= r.kat) { kirma(r, d, r.kat, false); return true; } return false; }, function () { goster(r, 1, { kat: 1, vinc: 20 }); etiket(); olcu(r.sag); oynat(R.length > 1 ? 0.5 : 0.15, function () { return false; }, function () { sira(i + 1, k); }); });
  }
  function carpma(r, d, hedefKat, bitti) { /* tampon gelir, yarım sinüs vuruş, geri çekilir */
    var vurdu = false; oynat(sakin ? 0.3 : 0.55, function (t) { S.dinlen({ uzak: 1.7 * (1 - t * t) }); S.renk(null); etiket(hedefKat); return false; }, function () {
      SES.carp(); oynat(sakin ? 0.5 : 1.1, function (t) { var kat = Math.sin(Math.PI * t) * hedefKat, en = t < 0.5 ? kat : 0; goster(r, Math.max(0, Math.min(kat, r.kat)), { kat: 1, uzak: 0 }); olcu(r.sag * hedefKat); if (en >= r.kat || (r.kat <= hedefKat && t >= 0.5)) { kirma(r, d, r.kat, hedefKat > 1.001 || r.kat >= 1); return true; } if (t > 0.5) vurdu = true; return false; }, function () { goster(r, 0, { kat: 1, uzak: 0 }); S.renk(r, hedefKat * 0.999); olcu(r.sag); oynat(0.35, function (t) { S.dinlen({ uzak: 1.7 * t }); return false; }, bitti); });
    });
  }
  function bitir(k) {
    var i = 0; R.forEach(function (r, j) { if (r.kat < R[i].kat) i = j; }); var r = R[i], sag = Math.max.apply(null, R.map(function (x) { return x.sag; })); SES.gicir(0); if (R.length > 1) { son0 = i; S.yukle(i); S.yapi(M); goster(r, 1, { kat: 1, vinc: 20, uzak: 0 }); buyutYaz(r); etiket(); } else if (D[0].carp) { goster(r, 1, { kat: 1, uzak: 0 }); SES.gicir(0); } olcu(sag); SES.gicir(0);
    if (k === null) { kip = "gecti"; if (!q.serbest) { K.bitti[gi] = 1; yaz(); son = q.ogren; } else son = "Taşıdı. En zorlu yer sınırın yüzde " + Math.round(100 / r.kat) + "'" + ek(Math.round(100 / r.kat)) + "."; }
    else { kip = "gecmedi"; son = k === "sag" ? "Kırılmadı ama " + tr(sag, 0) + " mm sarktı. Sınır " + q.sinir.sag + " mm." : "Taşıdı ama " + Math.ceil((H.kutle(M) - q.sinir.kg) * 1000) + " g fazla. Hafiflet."; } soz(son); dugmeler();
  }
  function ek(n) { var b = n % 10; if (n && n % 10 === 0) return { 1: "u", 2: "si", 3: "u", 4: "ı", 5: "si", 6: "ı", 7: "i", 8: "i", 9: "ı", 0: "ü" }[n / 10 % 10]; return ["ı", "i", "si", "ü", "ü", "i", "sı", "si", "i", "u"][b]; }
  function kirKadar() { /* en zayıf duruma yük bindir */
    if (!R || kip === "sinaniyor") return; var i = 0; R.forEach(function (r, j) { if (r.kat < R[i].kat) i = j; }); var r = R[i], d = D[i]; son0 = i; seritKapat(); if (R.length > 1) { S.yukle(i); S.yapi(M); } kip = "sinaniyor"; bilerekKir = true; dugmeler(); r.b = null; r.b = Math.max(1, Math.min(buyutme(r), Math.floor(70 / Math.max(0.5, r.sag * r.kat)) || 1)); buyutYaz(r); if (d.carp) return carpma(r, d, r.kat * 1.02, function () { bitir(null); });
    var sure = sakin ? 0.6 : Math.min(4.2, 1.6 + Math.log(r.kat) * 1.1); oynat(sure, function (t) { var kat = 1 + (r.kat - 1) * (t * 0.35 + 0.65 * t * t); goster(r, kat, { kat: kat, vinc: 20 }); etiket(kat); olcu(r.sag * kat); return false; }, function () { kirma(r, d, r.kat, true); });
  }

  /* ===== Kırılma ===== */
  function neden(r, z, d, kat, bilerek) {
    var y = r.yer, m = M.uye[z.uye], t = "";
    if (z.tur === "burkulma") t = "Burkuldu: malzeme sağlam, serbest boyu uzun.";
    else if (z.tur === "bag") t = y.tur === "yirtik" ? "Cıvata sağlam, delik yırtıldı: delik başına " + binlik(y.kuvvet * kat) + "\u00a0N." : H.BAG[H.bagi(M, y.p).b].ad + (H.bagi(M, y.p).b === "percin" ? " makaslandı: tanesine " : " cıvata makaslandı: tanesine ") + binlik(y.kuvvet * kat) + "\u00a0N düştü.";
    else if (m.del && m.del[z.j]) t = m.del[z.j] === "ust" ? "Delikten yırtıldı: üst yüz en çok gerilen yer." : "Delikten yırtıldı: dipte her gram gerekli.";
    else if (y.kayma * 1.73 > y.egme) t = "Burularak açıldı: kesit burulmaya zayıf.";
    else { var n = r.A.ist[z.uye].length - 1, uc = y.st === 0 ? m.a : y.st === n ? m.b : null, dip = uc && q.mesnet.some(function (s) { return H.ad(s.p) === H.ad(uc) && s.t === "sabit"; }); t = dip ? "Dipten katlandı: moment orada en büyük." : "Eğilerek katlandı: moment burada en büyük."; }
    if (!bilerek) return t; var yk = d.yuk[0]; var w = d.carp ? tr(d.carp.v * kat, 1) + "\u00a0m/s vuruşta kırıldı. " : yk.kg && yk.tip === "asili" ? binlik(yk.kg * kat) + " kg'da kırıldı. " : tr(kat, 1) + " kat yükte kırıldı. "; return w + t;
  }
  function kirma(r, d, kat, bilerek) {
    var c = H.cokus(M, d, r, kat), z = c.zincir, F = r.F_, A = r.A, u, i; if (!z.length) { z = [{ tur: r.neden, el: r.yer.el, uye: r.yer.uye, j: A.E[r.yer.el].j, uc: r.yer.uc, yon: r.yer.g ? [r.yer.g[1], r.yer.g[2]] : null }]; } SES.gicir(0); SES.kir(z[0].tur === "bag"); S.kir(z); S.savur(z[0], F, A); var metin = neden(r, z[0], d, kat, bilerek), enb = 0;
    if (c.ayakta) for (i = 0; i < c.son.u.length; i++) if (i % 6 < 3) enb = Math.max(enb, Math.abs(c.son.u[i]));
    function bitti() { kip = "kirik"; son = metin; soz(metin); if (bilerek && !q.serbest && GOREV.karar(H, q, M, R) === null) { kip = "kirikGecti"; } dugmeler(); if (kip === "kirikGecti") { $("sina").textContent = gi + 1 < N ? "Sonraki" : "Serbest kur"; } }
    soz(metin); S.renk(r, kat);
    var bk = z[0].tur === "burkulma" && !!r.burk; if (bk || (c.ayakta && enb * kat * r.b < 60)) { /* hasarlı ama ayakta: yeni denge yerine oturur */ var w0 = r.w_, k0 = w0 === r.u ? kat : 1, w1 = bk ? r.u : c.son.u, e = r.b; if (bk) { var am = 110 / e / kat * (r.burk.yon || 1); w1 = Float64Array.from(w1, function (v, n) { return v + r.burk.bicim[n] * am; }); } oynat(sakin ? 0.1 : 1.6, function (t) { var g = 1 - Math.exp(-5 * t) * Math.cos(16 * t), w = new Float64Array(w1.length); for (i = 0; i < w.length; i++) w[i] = w0[i] * k0 * (1 - g) + w1[i] * kat * g; S.esnet(A, w, e, { kat: kat, vinc: 20, uzak: 0 }); S.tane(1 / 60 * 0.5); etiket(kat); return false; }, function () { S.taneSil(); bitti(); }); return; }
    var zem = q.yon === "zemin", yk = d.yuk.map(function (y) { var asi = y.tip === "asili" || y.tip === "motor" || y.tip === "mekanizma" || y.tip === "teker", b = Math.hypot(y.F[0], y.F[1], y.F[2]) || 1; return { q: A.yer[H.ad(y.p)], kutle: asi ? 25 : 2, iv: asi ? (y.F[0] ? [y.F[0] / b * 90, 0, 0] : null) : y.F.map(function (v) { return v / b * (y.tip === "carp" ? 420 : 260); }), son: 1.3, cek: y.tip === "kanca" ? 1.1 : 0 }; });
    var P0 = F.map(function (f) { return f.p; }), ms = q.mesnet.map(function (s) { return { q: A.yer[H.ad(s.p)], t: s.t }; }).filter(function (s) { return s.q != null; }), Z = YIKIM.kur(A, P0, z, ms, yk, zem ? [0, 0, -98] : [0, -98, 0]); Z.bas0 = F.map(function (f) { return S.donme(f.r[0], f.r[1], f.r[2], 0); }); Z.bosta = Z.p.map(function (p, i) { if (i < A.N.length) return [A.N[i][0] / 100, A.N[i][1] / 100, 0]; if (p.orta) { var a = A.N[p.orta[0]], b = A.N[p.orta[1]]; return a && b ? [(a[0] + b[0]) / 200, (a[1] + b[1]) / 200, 0] : null; } return null; }); Z.p.forEach(function (p) { if (p.orta) Z.bas0.push(Z.bas0[p.orta[0]] || Z.bas0[0]); else if (p.kok != null) Z.bas0.push(Z.bas0[p.kok]); }); Z.ek = zem ? 2 : 1; Z.yer = S.taban(); d.yuk.forEach(function (y, i) { Z.p[A.yer[H.ad(y.p)]].alt = zem ? 0.16 : S.istifBoyu(i); }); d.yuk.forEach(function (y) { if (y.tip === "kanca") Z.p[A.yer[H.ad(y.p)]].w = 0; }); var askida = d.yuk[0].tip !== "kanca" && d.yuk.some(function (y) { return !Z.p[A.yer[H.ad(y.p)]].w; }); if (askida) Z.bosta = null;
    var art = 0, sonra = 1, gec = 0; if (sakin) { for (i = 0; i < 480; i++) YIKIM.adim(Z, 1 / 240); S.yikimKoy(Z, A, { kat: kat, vinc: 20, uzak: 0 }); S.taneSil(); etiket(kat); return bitti(); }
    oynat(5.2, function (t, dt) { gec += dt; while (sonra < z.length && gec > sonra * 0.22) { S.savur(z[sonra], F, A); SES.kir(z[sonra].tur === "bag"); sonra++; } var h = gec < 1 ? 0.1 : gec < 2.2 ? 0.1 + (gec - 1) * 0.55 : 0.8; art += dt * h; var n = 0; while (art >= 1 / 240 && n < 14) { YIKIM.adim(Z, 1 / 240); art -= 1 / 240; n++; } S.tane(dt * Math.max(0.16, h)); S.yikimKoy(Z, A, { kat: kat, vinc: 20, uzak: 0 }); if (!askida) S.renk(r, kat * Math.max(0, 1 - Math.max(0, gec - 1.1) / 1.6)); etiket(kat); if (gec > 1.9 && kip === "sinaniyor") bitti(); return false; }, function () { S.taneSil(); if (kip === "sinaniyor") bitti(); });
  }

  /* ===== Canlandırma ===== */
  function oynat(sure, f, bitince) { anim = { t: 0, s: sure, f: f, b: bitince }; iste(); }
  var bekliyor = false; function iste() { kirli = true; if (!bekliyor) { bekliyor = true; requestAnimationFrame(kare); } }
  function kare(t) {
    bekliyor = false; var dt = Math.min(0.04, (t - W0) / 1000 || 0.016); W0 = t; if (anim) { var a = anim; a.t += dt; var u = Math.min(1, a.t / a.s), kes = a.f(u, dt); if (!kes && anim === a && u >= 1) { anim = null; a.b(); } } if (sozBit && t > sozBit) { sozBit = 0; $("cumle").textContent = asil(); } if (ipucuBit && t > ipucuBit) { ipucuBit = 0; S.ipucu(null); hedefler(); kirli = true; }
    if (kirli || anim) { kirli = false; S.ciz(); } if (anim || sozBit || ipucuBit) { if (!bekliyor) { bekliyor = true; requestAnimationFrame(kare); } }
  }

  /* ===== Görünüm ===== */
  var Y = { x: 0, y: 0, w: 1, h: 1 };
  function yerles() { W = innerWidth; HH = innerHeight; var b = $("bas").getBoundingClientRect().bottom, a = $("alt").getBoundingClientRect().top, dar = W < 701, yat = HH < 481, k = dar ? 14 : yat ? 30 : 46; Y = { x: k, y: b + (dar ? 16 : yat ? 4 : 0), w: W - 2 * k, h: Math.max(80, a - b - (dar ? 46 : yat ? 4 : 14)) }; if (!dar && !yat && document.body.classList.contains("dik")) { var c = $("cumle").getBoundingClientRect(); Y = { x: c.right + 16, y: 84, w: W - c.right - 260, h: a - 96 }; } S.boyut(W, HH, Y); if (D) etiket(); seritYer(); iste(); }
  addEventListener("resize", yerles); document.addEventListener("visibilitychange", function () { if (document.hidden) SES.dur(); else { SES.sur(); iste(); } }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(yerles); S.degisti = iste;

  /* ===== Düğmeler, pencereler ===== */
  $("sina").addEventListener("click", function () { if (kip === "kirikGecti") return sec(gi + 1 < N ? gi + 1 : -1); ana(); }); $("kir").addEventListener("click", kirKadar); $("geri").addEventListener("click", geriAl);
  $("ses").addEventListener("click", function () { K.ses = K.ses === false; yaz(); sesYaz(); SES.kur(); }); function sesYaz() { SES.ac(K.ses !== false); $("ses").setAttribute("aria-pressed", K.ses !== false); }
  $("ipucu").addEventListener("click", function () {
    onar(); dugmeler(); var c = q.coz, m = null; (c.uye || []).some(function (u) { if (M.uye.some(function (v) { return v.k === u.k && !!v.yat === !!u.yat && ((H.ad(v.a) === H.ad(u.a) && H.ad(v.b) === H.ad(u.b)) || (H.ad(v.a) === H.ad(u.b) && H.ad(v.b) === H.ad(u.a))); })) return false; m = u; return true; }); S.ipucu(m); if (!m) { var p = c.yer || (c.bag && Object.keys(c.bag)[0].split(",").map(Number)); if (p) S.isaret(p); } ipucuBit = performance.now() + 3200; soz(q.ipucu); sozBit = performance.now() + 5200; iste();
  });
  function pencere(d, ic) { d.innerHTML = '<div class="ustu"><h2>' + (d.id === "liste" ? "Görevler" : "Ayrıntı") + '</h2><button type="button" class="hap yuv kapat" aria-label="Kapat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' + ic; d.querySelector(".kapat").addEventListener("click", function () { d.close(); }); d.showModal(); }
  ["liste", "bilgi"].forEach(function (i) { $(i).addEventListener("click", function (o) { if (o.target === $(i)) $(i).close(); }); });
  $("gorevler").addEventListener("click", function () { var d = $("liste"); pencere(d, "<ol>" + GOREV.L.map(function (g, i) { return '<li><button type="button" data-i="' + i + '"' + (i === gi ? ' aria-current="true"' : "") + "><b>" + (i + 1) + "</b>" + g.ad + (K.bitti[i] ? '<svg viewBox="0 0 24 24" role="img" aria-label="bitti"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : "") + "</button></li>"; }).join("") + '</ol><button type="button" class="dugme" data-i="-1">Serbest kurma</button>'); [].forEach.call(d.querySelectorAll("[data-i]"), function (b) { b.addEventListener("click", function () { d.close(); sec(+b.dataset.i); }); }); });
  $("ayrinti").addEventListener("click", function () {
    var t = Object.keys(H.STOK).map(function (k) { var a = H.kesit(k), s = H.STOK[k]; return "<tr><td>" + s.ad + "</td><td>" + tr(s.h, 1) + " × " + tr(s.b, 1) + " × " + tr(s.t, 1) + "</td><td>" + tr(a.Iz / 1e4, 2) + "</td><td>" + tr(a.Iy / 1e4, 2) + "</td><td>" + tr(a.J / 1e4, 2) + "</td></tr>"; }).join("");
    var r = R && R[0] && R[0].A ? R.map(function (x, i) { return "<p>" + (D[i].ad ? D[i].ad.charAt(0).toUpperCase() + D[i].ad.slice(1) + ": " : "Son sınama: ") + "en büyük gerilme " + tr(x.akma.oran * H.AL.akma, 0) + " MPa" + (x.bag.oran ? ", en yüklü bağlantı elemanı " + binlik(x.bag.kuvvet) + " N / " + binlik(x.bag.dayan) + " N" : "") + (x.burk ? ", burkulma " + tr(x.burk.kat, 1) + " kat yükte" : "") + (x.kuvvet ? ", çarpma kuvveti " + binlik(x.kuvvet) + " N" : "") + ".</p>"; }).join("") : "";
    pencere($("bilgi"), r + "<h3>Hesap</h3><p>Profiller küçük kiriş elemanlarına bölünür, her düğümde üç öteleme ve üç dönme birlikte çözülür. Renk, kesitin o noktasındaki eşdeğer gerilmenin akma sınırına oranıdır: yeşil az, amber orta, kırmızı sınır. Kendi ağırlığı hesaptadır.</p><table><tr><td>Kesit</td><td>ölçü, mm</td><td>I dik, cm⁴</td><td>I yatık, cm⁴</td><td>J, cm⁴</td></tr>" + t + "</table><h3>Malzeme ve bağlantı</h3><p>6061-T6 ekstrüzyon: E 68,9 GPa, en az akma 241 MPa (35 ksi), en az çekme 262 MPa (38 ksi), Aluminum Association tablosu. Tipik profil biraz daha dayanıklıdır. Delik ezilmesi sınırı 2 × çekme.</p><p>Perçin 3/16 inç alüminyum, kesme 1.157 N (260 lbf, McMaster-Carr ürün tablosu). Cıvatalar sınıf 8, diş dibi alanı × 0,6 × 1.034 MPa ile hesaplandı: #10-32 7.005 N, 1/4-20 10.767 N. Eleman ağırlıkları ve 3,2 mm köşebent boyu örnek değerdir.</p><h3>Robot ağırlığı</h3><p>2026 kılavuzu (REBUILT) R103: robot en çok 115 lb (52,16 kg), tampon ve akü hariç. R408: tamponlarla en çok 135 lb (61,23 kg). Kancada buna örnek 5,9 kg akü eklendi, asılma için 2,5 kat sarsıntı payı alındı.</p><h3>Çarpma</h3><p>Hareket enerjisi, yapıyla tamponun yayına aktarılır: F = v √(m k). Tampon rijitliği 60 N/mm örnek değerdir. Öteki yükler de örnektir.</p><h3>Sadeleştirmeler</h3><p>Köşeler rijit sayılır; cıvata sıkma ve sürtünmesi, kaynak, yorulma ve ince duvarın yerel ezilmesi yoktur. Kutu profildeki küçük montaj delikleri görünür ama kesitten düşülmez; senin açtıkların düşülür, kenarlarındaki gerilme yığılması düşülmez. U profilin kesme merkezi kayması yoktur. Kıskaç hiç kırılmaz. Sınıra ulaşan ilk yerden sonrası öğretici bir canlandırmadır, kırılma mekaniği hesabı değildir. Gerçek robotta en az iki kat pay bırak.</p>");
  });

  function test() { return { q: q, M: M, kip: kip, R: R, gi: gi, yer: yer, ekran: S.ekran, D: D }; } window.YAPI = { durum: test };
  sesYaz(); var ilk = typeof K.gorev === "number" && K.gorev >= -1 && K.gorev < N && K.gorev % 1 === 0 ? K.gorev : 0; sec(ilk);
})();
