/* Atış poligonu: oyun döngüsü. Fizik hesap.js'te, görevler gorev.js'te, çizim sahne.js'te. */
(function () {
  "use strict";
  var H = HESAP, S = SAHNE, AK = "ep-sim-atis", $ = function (i) { return document.getElementById(i); }, cv = $("poligon"), tr = GOREV.tr, PI = Math.PI;
  if (!S) { document.body.classList.add("yok"); $("cumle").firstChild.textContent = "Bu tarayıcıda 3B çizim (WebGL) kapalı."; return; }

  /* ===== Kayıt ===== */
  var KY = {}; try { KY = JSON.parse(localStorage.getItem(AK)) || {}; } catch (e) { KY = {}; }
  if (typeof KY !== "object" || Array.isArray(KY)) KY = {}; if (!KY.bitti || typeof KY.bitti !== "object") KY.bitti = {};
  KY.tablo = (Array.isArray(KY.tablo) ? KY.tablo : []).filter(function (p) { return p && isFinite(p.d) && isFinite(p.rpm) && p.d > 1 && p.d < 7 && p.rpm > 500 && p.rpm < 5500; });
  function kaydet() { try { localStorage.setItem(AK, JSON.stringify(KY)); } catch (e) { /* kayıt kapalıysa oyun yine çalışır */ } }

  /* ===== Durum ===== */
  var D = { ay: null, a: null, yon: 0, bes: 4, d: 3, hz: 0, hd: 3, hhz: 0, T: [], ac: [], son: null }, g, gi = 0, evre = 0, sayi = 0, atis = 0, deneme = 0, bekleyen = [], canli = [], yerde = [], siraK = 0, sonBes = -9, sim = 0, art = 0, sureY = 1, paket = null, bitti = false, yazilacak = null, arac = null, sinav = -1, hak = 0, imlec = null, iz = 0, donusTop = [], KUY = 4;
  function binlik(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, "."); }
  function hubXZ() { var a = D.hz * H.DER; return { x: D.d * Math.cos(a), z: D.d * Math.sin(a) }; }
  function ornekTablo() { return [2, 3, 4].map(function (d) { return { d: d, rpm: Math.round(H.coz(GOREV.A({}), d) / 10) * 10 }; }); }

  /* ===== Söz ===== */
  var sozBit = 0, sonSoz = ""; function yaz(t) { if (t !== sonSoz) { sonSoz = t; $("cumle").firstChild.textContent = t; } }
  function soyle(t, sn) { sozBit = performance.now() + (sn || 4) * 1000; yaz(t); }
  function anaSoz() { var e = g.evre && g.evre[evre]; return sinav >= 0 ? "Sınav " + (sinav + 1) + "/3: " + tr(D.hd, 1) + " metre, tek top." : e && e.y || g.y; }

  /* ===== Oynanan parçalar ===== */
  var KOL = {
    kapak: { ad: "Kapak", al: function () { return D.ay.aci; }, koy: function (v) { D.ay.aci = v; }, en: [30, 75, 0.5], yaz: function (v) { return tr(v, v % 1 ? 1 : 0) + "°"; }, yer: function () { var q = (90 + D.ay.aci) * PI / 180; return S.yerel(Math.cos(q) * 21.7, Math.sin(q) * 21.7, 15); }, kay: [0, -52] },
    volan: { ad: "Volan", al: function () { return D.ay.rpm; }, koy: function (v) { D.ay.rpm = v; }, en: [600, 5300, 10], yaz: function (v) { return binlik(v) + " dev/dk"; }, yer: function () { return S.yerel(S.VOLAN[0], S.VOLAN[1] - S.KADR - 1, 13); }, kay: [30, 34] },
    ust: { ad: "Üst", al: function () { return D.ay.ust; }, koy: function (v) { D.ay.ust = v; if (g.toplam) D.ay.rpm = g.toplam - v; }, en: [0, 5000, 10], yaz: function (v) { return binlik(v) + " dev/dk"; }, yer: function () { var q = (90 + D.ay.aci) * PI / 180; return S.yerel(Math.cos(q) * 25, Math.sin(q) * 25 + 6, 12); }, kay: [0, -42] },
    sik: { ad: "Sıkıştırma", al: function () { return D.ay.sik * 1000; }, koy: function (v) { D.ay.sik = v / 1000; }, en: [2, 45, 0.5], yaz: function (v) { return tr(v, v % 1 ? 1 : 0) + " mm"; }, yer: function () { return S.yerel(12.4, -7.1, 9.3); }, kay: [100, -44] },
    disk: { ad: "Disk", al: function () { return D.ay.disk; }, koy: function (v) { D.ay.disk = v; hazirlikYaz(); }, en: [0, 4, 1], yaz: function (v) { return v + (g.paket && g.paket.hazir ? " · hazırlık " + tr(hazirS, 1) + " sn" : ""); }, yer: function () { return S.yerel(S.VOLAN[0] + 9, S.VOLAN[1], 6); }, kay: [92, 6] },
    taret: { ad: "Taret", al: function () { return D.yon; }, koy: function (v) { D.yon = v; }, en: [-45, 45, 0.5], yaz: function (v) { return tr(Math.abs(v), v % 1 ? 1 : 0) + "°" + (v > 0.2 ? " sağ" : v < -0.2 ? " sol" : ""); }, yer: function () { return S.yerel(0, 26 - 62, 36); }, kay: [0, 40] },
    bes: { ad: "Besleme", al: function () { return D.bes; }, koy: function (v) { D.bes = v; }, en: [1, 8, 0.1], yaz: function (v) { return tr(v, 1) + " top/sn"; }, yer: function () { return S.yerel(-1.6, -40.5, 11); }, kay: [-64, 28] },
    hub: { ad: "HUB", al: function () { return D.hd; }, koy: function (v) { D.hd = D.d = v; yazilacak = null; }, en: [1.6, 6, 0.05], yaz: function (v) { return tr(v, 2) + " m"; }, yer: function () { var h = hubXZ(); return S.dunya(h.x - 0.2, 0.95, h.z + 0.62); }, kay: [0, 0] }
  }, ETK = {}, secili = null, hazirS = 0;
  function hazirlik(ay) { var a = H.atici(ay, false), t = 0, k = 0.001; while (a.w * H.RPM < ay.rpm * 0.985 && t < 20) { H.volanAdim(a, k); t += k; } return t; }
  function hazirlikYaz() { if (g.paket && g.paket.hazir) hazirS = hazirlik(D.ay); }
  function acik(k) { return D.ac.indexOf(k) >= 0 && !bitti && !(g.oto && k === "volan"); }
  function degis(k, v) { var o = KOL[k], e = o.en; v = H.kis(Math.round(v / e[2]) * e[2], e[0], e[1]); if (g.toplam && k === "ust") v = Math.min(v, g.toplam - 600); v = Math.round(v * 1000) / 1000; if (v === o.al()) return; o.koy(v); if (k === "volan" || k === "disk") hazirlikYaz(); secili = k; uyan(); }
  function kollariKur() {
    $("kollar").innerHTML = ""; ETK = {}; ["kapak", "volan", "ust", "sik", "taret", "bes", "hub"].forEach(function (k) { S.tut(k, D.ac.indexOf(k) >= 0); });
    D.ac.forEach(function (k) { var b = document.createElement("button"), o = KOL[k]; b.type = "button"; b.setAttribute("role", "slider"); b.setAttribute("aria-label", o.ad); b.setAttribute("aria-valuemin", o.en[0]); b.setAttribute("aria-valuemax", o.en[1]); b.dataset.k = k; b.innerHTML = "<small>" + o.ad + "</small><span></span>"; $("kollar").appendChild(b); ETK[k] = { b: b, s: b.lastChild, t: "", x: null, w: 0 };
      b.addEventListener("keydown", function (e) { var a = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key]; if (!a || !acik(k)) return; e.preventDefault(); degis(k, o.al() + a * o.en[2] * (e.shiftKey ? 10 : k === "volan" || k === "ust" ? 2 : 1)); });
      b.addEventListener("pointerdown", function (e) { if (e.button || !acik(k)) return; b.setPointerCapture(e.pointerId); el = { k: k, et: b, x0: e.clientX, y0: e.clientY, v0: o.al() }; b.classList.add("tutuldu"); uyan(); });
      b.addEventListener("pointermove", function (e) { if (!el || el.et !== b) return; if (Math.hypot(e.clientX - el.x0, e.clientY - el.y0) > 4) el.oynadi = true; if (el.oynadi) degis(k, el.v0 + ((k === "kapak" || k === "sik" ? el.x0 - e.clientX : e.clientX - el.x0) + (k === "kapak" ? 0 : el.y0 - e.clientY)) /* kapak ve sıkıştırma: tutamakla aynı yön */ * (o.en[1] - o.en[0]) / 380); });
      ["pointerup", "pointercancel"].forEach(function (t) { b.addEventListener(t, function () { if (el && el.et === b) { if (!el.oynadi && k === "disk" && t === "pointerup") degis(k, (o.al() + 1) % 5); el = null; b.classList.remove("tutuldu"); } }); }); });
  }
  function kollariYaz() {
    var gz = el && el.k, k, o, e, p, t; $("kollar").hidden = bitti || yavasMi; if ($("kollar").hidden) return; var dolu = [];
    for (k in ETK) { o = KOL[k]; e = ETK[k]; t = g.gizli && k !== "hub" ? "" : o.yaz(o.al()); if (e.t !== t || !e.w) { e.t = t; e.s.textContent = t; e.b.firstChild.style.marginRight = t ? "" : "0"; e.b.setAttribute("aria-valuenow", o.al()); e.b.setAttribute("aria-valuetext", t || "gizli"); e.w = e.b.offsetWidth; e.h = e.b.offsetHeight; }
      p = o.yer(); var kk = dar ? 0.72 : 1, x = H.kis(p[0] + o.kay[0] * kk - e.w / 2, 8, W - e.w - 8), y = H.kis(p[1] + o.kay[1] * kk - e.h / 2, ustB + 6, HH - altB - e.h - 6); dolu.push([x, y, e]); }
    dolu.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (q, i) { dolu.slice(0, i).forEach(function (d) { if (q[0] < d[0] + d[2].w + 6 && q[0] + q[2].w > d[0] - 6 && q[1] < d[1] + d[2].h + 6) q[1] = d[1] + d[2].h + 6; }); });
    var alt = HH - 10; dolu.slice().reverse().forEach(function (q, i, L) { q[1] = Math.min(q[1], alt - q[2].h); L.slice(0, i).forEach(function (d) { if (q[0] < d[0] + d[2].w + 6 && q[0] + q[2].w > d[0] - 6 && q[1] + q[2].h > d[1] - 6) q[1] = d[1] - q[2].h - 6; }); q[2].b.style.transform = "translate(" + q[0].toFixed(1) + "px," + q[1].toFixed(1) + "px)"; });
  }

  /* ===== Görev açma ===== */
  function gorevAc(i) {
    gi = i; g = GOREV.G[i] || GOREV.SERBEST; KY.gorev = i; kaydet(); temizle(true); evre = 0; bitti = false; sinav = -1; hak = g.hak || 0; atis = 0; deneme = 0; D.gordu = {}; D.son = null; D.sinavda = false; D.ay = JSON.parse(JSON.stringify(g.ay)); D.a = H.atici(D.ay, true); D.yon = 0; D.bes = g.bes || 4; D.besAc = g.ac.indexOf("bes") >= 0; D.ac = g.ac.slice(); D.yakin = false; sayi = 0; imlec = null; sozBit = 0; secili = null; paket = null; istek = false;
    if (g.yeniTablo) D.T = []; else { D.T = KY.tablo; if (g.bas && !KY.bitti[i]) D.T = KY.tablo = []; if (g.tablo && !g.bas && !g.serbest && D.T.length < 2) { D.T = KY.tablo = ornekTablo(); soyle("Tablon boştu: örnek üç nokta kondu.", 4); }
      if (g.oto && g.evre.some(function (e) { return Math.abs(H.tablo(D.T, e.d).rpm - H.coz(g.ay, e.d)) > 250; })) { D.T = ornekTablo(); soyle("Tablon başka kapak açısıyla yazılmış: örnek üç nokta kondu.", 4); } } /* bu görevde hız elle değişmez */
    yavas = !!g.yavas || i === 0; $("yavas").setAttribute("aria-pressed", yavas); S.engel(g.engel); hazirlikYaz(); $("gorevler").textContent = GOREV.G[i] ? "Görev " + (i + 1) + "/" + GOREV.G.length : "Serbest"; S.p.kad.userData.ciz(!!g.gizli); kollariKur(); evreAc(0, true); document.body.classList.toggle("ikili", !!(g.tablo && g.harita)); $("kart").hidden = !g.tablo; $("kart").classList.toggle("oku", !!g.oku); $("harita").hidden = !g.harita; $("yaz").hidden = !g.serbest; $("yaz").disabled = true; yazil = null; haritaCiz(); pulYaz(); dugmeYaz(); olc(); uyan();
  }
  function evreAc(n, hemen) {
    evre = n; var e = g.evre ? g.evre[n] : g; D.d = e.d; D.hz = e.hz || 0; D.son = null; yazilacak = null; if (hemen) { D.hd = D.d; D.hhz = D.hz; } arac = e.v ? { v: e.v, t: 0, hal: "dur", x: 0, z: 0, vx: 0, vz: 0 } : null; if (arac) aracKur(); else robotGoster(false); imlec = g.oku ? 2 + (n % 2) : null; tabloCiz(); dugmeYaz();
  }
  function temizle(hepsi) { canli.forEach(function (t) { S.topVer(t.o); }); canli = []; yerde.forEach(function (t) { S.topVer(t.o); }); yerde = []; donusTop = []; S.izSil(); S.isaretSil(); D.vurus = []; if (hepsi) { bekleyen.forEach(function (o) { S.topVer(o); }); bekleyen = []; for (var i = 0; i < KUY; i++) bekleyen.push(S.topAl()); siraK = 0; } }
  function robotGoster(v) { S.araba.visible = !v; S.robotG.visible = v; S.p.sarjor.visible = !v; S.p.sarjorAyak.visible = !v && !(D.ac.indexOf("taret") >= 0); S.taretG.visible = v || D.ac.indexOf("taret") >= 0; S.at.position.set(0, 0, 0); S.vektor(null); }
  function robotYukle(f) { if (window.ROBOT) return f(); var x = document.createElement("script"); x.src = "../../lib/robot.js"; x.onload = f; document.head.appendChild(x); }
  function aracKur() { robotGoster(true); robotYukle(function () { if (!S.robotVar()) S.robotKur(); aracBas(); uyan(); }); aracBas(); }
  var IV = 4; /* örnek: robotun ivmesi, m/s² */
  function aracBas() { var v = arac.v, h = Math.hypot(v[0], v[1]), y = h * h / 2 / IV + h * 0.75; arac.hal = "dur"; arac.t = 0; arac.vx = arac.vz = 0; arac.x = -v[0] / h * y; arac.z = -v[1] / h * y; arac.T = h / IV + 0.75; arac.atti = false; }

  /* ===== Atış ===== */
  var istek = false, yavas = false, yavasMi = false, FT = 0.16;
  function hazirMi() { return !bitti && !istek && !yazilacak && !(g.hak && sinav < 0 && hak <= 0) && !(sinav >= 0 && canli.some(function (t) { return !t.sonuc; })) && (!arac || arac.hal === "dur"); }
  function besle() { /* bekleyen top tekerleğe itilir */ if (canli.some(function (t) { return t.hal === "besle" && t.u < 0.6 || t.hal === "temas"; }) || sim - sonBes < 0.1) return false; var o = bekleyen.shift(); bekleyen.push(S.topAl() || yerdenAl()); siraK = 1; sonBes = sim; atis++; canli.push({ o: o, hal: "besle", u: 0, no: atis + deneme * 31 + gi * 977, sac: g.sac || 0 }); return true; }
  function yerdenAl() { var t = yerde.shift(); if (!t) { t = canli.shift(); } S.topVer(t.o); return S.topAl(); }
  function atis_() {
    if (!hazirMi() || paket && paket.oto) return; uyan();
    if (g.paket) { var P = g.paket; if (!paket) { if (P.hazir && hazirS > P.hazir) return soyle("Hazırlık " + tr(hazirS, 1) + " sn: en çok " + P.hazir + " sn. Volan fazla ağır.", 4); temizle(); deneme++; paket = { n: 0, iyi: 0, son: 0, t0: null, oto: !!(P.ara || P.bes), sira: -9, ara: P.bes ? 1 / D.bes : P.ara }; D.a.w = D.ay.rpm / H.RPM; pulYaz(); } if (paket.n >= P.n) return; if (!paket.oto) paketAt(); dugmeYaz(); return; }
    istek = true; dugmeYaz();
  }
  /* tek atışlarda top, volan istenen hıza gelince sürülür; gerçek robotun kodu da böyle bekler */
  function hizda() { var y = D.ay; return Math.abs(D.a.w * H.RPM - y.rpm) < y.rpm * 0.008 && (y.ust == null || Math.abs(D.a.wu * H.RPM - y.ust) < 25); }
  function istekAt() { if (arac) { arac.hal = "git"; arac.t = 0; istek = false; } else if (besle()) { istek = false; if (g.hak && sinav < 0) { hak--; pulYaz(); } } dugmeYaz(); }
  function paketAt() { if (besle()) { paket.n++; if (paket.t0 == null) paket.t0 = sim; paket.sira = sim; canli[canli.length - 1].pk = paket; dugmeYaz(); } }
  function sonuc(t) { /* atış bitti: ne oldu */
    var b = t.b, a = D.hz * H.DER, c = b.gecis, s = { ay: JSON.parse(JSON.stringify(t.ay)), girdi: b.hal === "ic", v: b.v0, w: b.w0, S: b.S, dus: b.dus, kayan: b.kayan, engel: t.engel, kenar: t.kenar, gecis: c && Math.hypot(c.x, c.z) < 3.5 ? { x: c.x, z: c.z, bas: c.x * Math.cos(a) + c.z * Math.sin(a), yan: -c.x * Math.sin(a) + c.z * Math.cos(a), aci: c.aci } : null }; if (c && !s.gecis) s.uzak = { bas: c.x * Math.cos(a) + c.z * Math.sin(a), yan: -c.x * Math.sin(a) + c.z * Math.cos(a) }; t.sonuc = s; D.son = s; S.izBitti(t.iz, s.girdi); if (s.gecis) { S.isaretKoy(s.gecis.x, s.gecis.z); D.vurus.push([s.gecis.x, s.gecis.z, s.girdi]); if (D.vurus.length > 40) D.vurus.shift(); haritaCiz(); } if (s.girdi) { parla = 1; SES.girdi(); } degerlendir(s, t); uyan();
  }
  function iska(s) { var c = s.gecis || s.uzak; if (s.engel) return g.engel.tur === "duvar" ? "Panoya çarptı." : "Kirişe takıldı."; if (!c) return "Top HUB ağzına çıkamadı."; if (Math.abs(c.yan) > 0.42) return tr(Math.abs(c.yan), 1) + " m " + (c.yan > 0 ? "sağa" : "sola") + " kaçtı."; if (Math.abs(c.bas) < 0.7) return c.bas < 0 ? "Ön kenardan döndü." : "Arka kenardan döndü."; return tr(Math.abs(c.bas), 1) + " m " + (c.bas < 0 ? "kısa." : "uzun."); }
  function degerlendir(s, t) {
    if (bitti) return; var ok = s.girdi, m;
    if (t.pk) { var P = g.paket; if (t.pk !== paket) return; paket.son++; if (ok) paket.iyi++; else { var u = s.gecis || s.uzak; if (u && u.bas > 0) paket.uzun = (paket.uzun || 0) + 1; } paket.res = (paket.res || []).concat(ok); pulYaz(); if (paket.son < P.n) return; var sr = paket.t1 - paket.t0, gec = P.sure && sr > P.sure, k = paket.iyi, uz = paket.uzun > (P.n - k) / 2; paket = null; dugmeYaz(); if (k >= P.k && !gec) return basardi(); return soyle(k >= P.k ? "Hepsi girdi ama " + tr(sr, 1) + " sn sürdü. En çok " + tr(P.sure, P.sure % 1 ? 1 : 0) + " sn." : P.n + " topun " + k + " tanesi girdi. " + (g.harita ? "Haritaya bak." : uz ? "Çoğu uzun gitti: volanı yavaşlat." : "İbre düştükçe atış kısaldı."), 5); }
    if (sinav >= 0) return sinavSonuc(ok, s); if (!ok) { if (g.tekHak) { D.d = g.evre[evre].d + (D.d === g.evre[evre].d ? 0.2 : 0); return soyle(iska(s) + " Yeni mesafe: " + tr(D.d, 1) + " m.", 4.5); } if (g.hak && hak <= 0) return tukendi(); return soyle(iska(s), 4); }
    m = g.say ? g.say(s, D) : true; if (m !== true) return soyle(m, 5);
    if (g.hak) { D.T = H.tabloYaz(D.T, D.hd, s.ay.rpm); tabloCiz(); if (hak <= 0 && D.T.length < 3) return tukendi(); dugmeYaz(); return soyle(D.T.length < 3 ? "Yazıldı. " + (3 - D.T.length) + " nokta daha: HUB’ı çek." : hak > 0 ? "Tablon hazır. Nokta ekle ya da sınava gir." : "Tablon hazır. Sınava gir.", 5); }
    if (g.serbest) { yazil = { d: D.hd, rpm: s.ay.rpm }; $("yaz").disabled = false; return soyle("HUB’da: " + tr(s.v, 1) + " m/s, iniş " + tr(s.gecis.aci, 0) + "°.", 4); }
    if (g.yazdir) { yazilacak = { d: D.hd, rpm: s.ay.rpm }; dugmeYaz(); return soyle("Girdi. " + tr(D.hd, 1) + " metre: " + binlik(s.ay.rpm) + " dev/dk.", 60); }
    ilerle();
  }
  var yazil = null; function ilerle() { sayi++; pulYaz(); if (g.evre) { if (evre + 1 < g.evre.length) { soyle(arac ? "HUB’da." : "HUB’da. Sıradaki: " + tr(g.evre[evre + 1].d, 1) + " m.", 2.4); if (arac) { arac.sirada = true; return; } return evreAc(evre + 1); } return basardi(); } if (sayi < (g.n || 1)) return soyle("Bir tane daha: şimdi " + (D.gordu[0] ? "dik" : "yatık") + " yay.", 4); basardi(); }
  function tukendi() { hak = g.hak; D.T = []; tabloCiz(); pulYaz(); dugmeYaz(); soyle("Toplar bitti. Tablo silindi, baştan ölç.", 5); }
  function sinavaGir() { sinav = 0; D.sinavda = true; D.ac = ["volan"]; kollariKur(); sinavAc(); }
  function sinavAc() { D.d = g.sinav[sinav]; sozBit = 0; pulYaz(); dugmeYaz(); tabloCiz(); uyan(); }
  function sinavSonuc(ok, s) { if (ok) { sinav++; if (sinav >= 3) return basardi(); soyle("Girdi. Sıradaki: " + tr(g.sinav[sinav], 1) + " m.", 2.4); return sinavAc(); } var y = tr(D.hd, 1); sinav = -1; D.sinavda = false; D.ac = g.ac.slice(); hak = Math.max(hak, 4); kollariKur(); pulYaz(); dugmeYaz(); tabloCiz(); soyle(y + " metrede " + iska(s).toLowerCase() + " O çevreye bir nokta ekle.", 6); }
  function yazdir() { if (g.serbest) { if (!yazil) return; D.T = KY.tablo = H.tabloYaz(D.T, yazil.d, yazil.rpm); yazil = null; $("yaz").disabled = true; } else { D.T = KY.tablo = H.tabloYaz(D.T, yazilacak.d, yazilacak.rpm); yazilacak = null; } SES.tik(); kaydet(); tabloCiz(); dugmeYaz(); if (!g.serbest) ilerle(); uyan(); }
  function basardi() { bitti = true; KY.bitti[gi] = 1; kaydet(); SES.oldu(); soyle(g.son, 9e5); dugmeYaz(); pulYaz(); if (!$("liste").open) $("at").focus({ preventScroll: true }); }

  /* ===== Düğme ve toplar ===== */
  function dugmeYaz() {
    var b = $("at"), P = g.paket, t = bitti ? (gi + 1 < GOREV.G.length ? "Sıradaki görev" : "Serbest poligon") : yazilacak ? "Tabloya yaz" : P && !paket && P.n > 1 && (P.ara || P.bes) ? P.n + " top at" : P ? "At " + (paket ? paket.n : 0) + "/" + P.n : istek && !hizda() ? "Hızlanıyor" : arac ? "Sür ve at" : "At"; if (b.textContent !== t) b.textContent = t; b.className = "dugme" + (bitti ? " devam" : yazilacak ? " yazar" : ""); b.disabled = !bitti && !yazilacak && (istek || !!(paket && (paket.oto || paket.n >= P.n)) || !!(arac && arac.hal !== "dur") || !!(g.hak && sinav < 0 && hak <= 0)); $("hazirim").hidden = !(g.hak && sinav < 0 && !bitti && D.T.length >= 3);
  }
  function pulYaz() { var a = [], i, P = g.paket; if (P) for (i = 0; i < P.n; i++) a.push(paket && paket.res && i < paket.res.length ? (paket.res[i] ? "iyi" : "kotu") : bitti ? "iyi" : ""); else if (g.hak) { if (sinav >= 0) for (i = 0; i < 3; i++) a.push(i < sinav || bitti ? "iyi" : ""); else for (i = 0; i < Math.max(g.hak, hak); i++) a.push(i < hak ? "iyi" : ""); } else { var n = g.evre ? g.evre.length : g.n || 1; if (n > 1) for (i = 0; i < n; i++) a.push(i < sayi || bitti ? "iyi" : ""); } $("pullar").innerHTML = a.map(function (x) { return '<i class="' + x + '"></i>'; }).join(""); }

  /* ===== Tablo: oyuncunun kendi noktaları ===== */
  var TB = { x0: 52, x1: 326, y0: 176, y1: 40, d0: 1.5, d1: 6, r0: 1800, r1: 4200 };
  function tx(d) { return TB.x0 + (d - TB.d0) / (TB.d1 - TB.d0) * (TB.x1 - TB.x0); } function ty(q) { return TB.y0 - (H.kis(q, TB.r0, TB.r1) - TB.r0) / (TB.r1 - TB.r0) * (TB.y0 - TB.y1); }
  function tabloCiz() {
    if (!g.tablo) return; var T = D.T, h = "", i, q, gz = g.gizli, n = T.length, d = D.d, m = null; for (i = 2; i <= 6; i++) h += '<path d="M' + tx(i) + " " + TB.y1 + "V" + TB.y0 + '" stroke="#37342f" stroke-width="1.5"/><text x="' + tx(i) + '" y="198" text-anchor="middle">' + i + (i === 6 ? " m" : "") + "</text>"; for (q = 2000; q <= 4000; q += 500) h += '<path d="M' + TB.x0 + " " + ty(q) + "H" + TB.x1 + '" stroke="#37342f" stroke-width="1.5"/>' + (gz || q % 1000 ? "" : '<text x="44" y="' + (ty(q) + 5) + '" text-anchor="end">' + binlik(q) + "</text>");
    h += '<path d="M' + tx(d) + " " + TB.y1 + "V" + TB.y0 + '" stroke="#5190d6" stroke-width="3"/>';
    if (n > 1) { var a = H.tablo(T, TB.d0).rpm, b = H.tablo(T, TB.d1).rpm; h += '<path d="M' + tx(TB.d0) + " " + ty(a) + "L" + tx(T[0].d) + " " + ty(T[0].rpm) + "M" + tx(T[n - 1].d) + " " + ty(T[n - 1].rpm) + "L" + tx(TB.d1) + " " + ty(b) + '" stroke="#9fc5ad" stroke-width="3" stroke-dasharray="3 8" stroke-linecap="round" fill="none"/><path d="M' + T.map(function (p) { return tx(p.d) + " " + ty(p.rpm); }).join("L") + '" stroke="#9fc5ad" stroke-width="4" fill="none" stroke-linejoin="round"/>'; }
    T.forEach(function (p) { h += '<circle cx="' + tx(p.d) + '" cy="' + ty(p.rpm) + '" r="7" fill="#9fc5ad"/>'; });
    var ust = ""; if (imlec != null && n > 1) { m = H.tablo(T, imlec); h += '<circle cx="' + tx(imlec) + '" cy="' + ty(m.rpm) + '" r="11" fill="#fff"/>'; ust = tr(imlec, 1) + " m: " + binlik(Math.round(m.rpm / 10) * 10) + " dev/dk"; } else if (yazilacak || yazil) { q = yazilacak || yazil; h += '<circle cx="' + tx(q.d) + '" cy="' + ty(q.rpm) + '" r="9" fill="none" stroke="#fbbf24" stroke-width="4"/>'; ust = gz ? "" : tr(q.d, 1) + " m: " + binlik(q.rpm) + " dev/dk"; }
    else if (n > 1 && (g.tik || D.sinavda)) { m = H.tablo(T, d); h += '<circle cx="' + tx(d) + '" cy="' + ty(m.rpm) + '" r="6" fill="' + (m.dis ? "#fbbf24" : "#fff") + '"/>'; ust = gz ? "Yeşil çizgi: tablon" : tr(d, 1) + " m: " + binlik(Math.round(m.rpm / 10) * 10) + (m.dis ? " (tahmin)" : ""); } else ust = n ? "" : "Tablon boş";
    $("tablo").innerHTML = h + '<text class="buyuk" x="14" y="24">' + (ust || "Uzaklık ve volan hızı") + "</text>"; $("tablo").setAttribute("aria-label", "Uzaklık ve volan hızı. " + T.map(function (p) { return tr(p.d, 1) + " m" + (gz ? "" : " " + binlik(p.rpm) + " dev/dk"); }).join(", "));
    S.p.kad.userData.ciz(!!g.gizli, n > 1 && (g.tik || D.sinavda) ? H.tablo(T, d).rpm : null);
  }
  (function () { var v = $("tablo"), b = false; function git(e) { var q = v.getBoundingClientRect(), x = (e.clientX - q.left) / q.width * 340; imlec = H.kis(Math.round((TB.d0 + (x - TB.x0) / (TB.x1 - TB.x0) * (TB.d1 - TB.d0)) * 10) / 10, TB.d0, TB.d1); tabloCiz(); uyan(); } v.addEventListener("pointerdown", function (e) { if (!g.oku && !g.serbest) return; b = true; v.setPointerCapture(e.pointerId); git(e); }); v.addEventListener("pointermove", function (e) { if (b) git(e); }); ["pointerup", "pointercancel"].forEach(function (t) { v.addEventListener(t, function () { b = false; if (g.serbest) { imlec = null; tabloCiz(); } }); });
    $("kart").tabIndex = 0; $("kart").addEventListener("keydown", function (e) { var a = { ArrowRight: 0.1, ArrowLeft: -0.1 }[e.key]; if (!a || !g.oku) return; e.preventDefault(); imlec = H.kis(Math.round((imlec + a) * 10) / 10, TB.d0, TB.d1); tabloCiz(); }); })();
  function haritaCiz() { if (!g.harita) return; var k = 0.612, p = [0, 1, 2, 3, 4, 5].map(function (i) { var a = (i + 0.5) * PI / 3; return (Math.cos(a) * k).toFixed(3) + "," + (Math.sin(a) * k).toFixed(3); }).join(" "); $("harita").firstChild.innerHTML = '<polygon points="' + p + '" fill="#2b4672" stroke="#c23a31" stroke-width=".05" stroke-linejoin="round"/><path d="M-1.1 0h.24M-.96 -.08l.1 .08l-.1 .08" stroke="#f5f4f4" stroke-width=".04" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' + (D.vurus || []).map(function (v) { return '<circle cx="' + H.kis(v[0], -1.08, 1.08).toFixed(3) + '" cy="' + H.kis(v[1], -0.94, 0.94).toFixed(3) + '" r=".055" fill="' + (v[2] ? "#9fc5ad" : "#ea6565") + '"/>'; }).join(""); }

  /* ===== Fizik adımı ===== */
  function adim(k) {
    sim += k; var ay = D.ay, tm = null, i, t; if (istek && hizda()) istekAt();
    if (arac && arac.hal !== "dur") aracAdim(k);
    if (paket && paket.oto && paket.n < g.paket.n && sim - paket.sira >= paket.ara - 1e-6) paketAt();
    for (i = 0; i < canli.length; i++) { t = canli[i]; if (t.hal === "besle") { t.u += k / FT; if (t.u >= 1) { t.u = 1; if (!canli.some(function (q) { return q.hal === "temas"; })) { t.hal = "temas"; t.ay = JSON.parse(JSON.stringify(ay)); t.top = H.topYap(t.no, t.sac); t.tm = H.temas(D.a, t.top); t.don = 0; SES.at(); } } } if (t.hal === "temas") tm = t; }
    if (tm) { H.temasAdim(D.a, tm.tm, k); tm.don += tm.tm.w * k; if (tm.tm.kayma > 1.5 && tm.tm.s > 0.6 * tm.tm.L && Math.random() < k * 900) { var y = H.yer(ay, H.kis(tm.tm.s / tm.tm.L, 0, 1)), r = H.ORNEK.rt / Math.hypot(y[0], y[1]); S.tozAt(y[0] * r * 4, y[1] * r * 4, y[1] * 14, -y[0] * 14); if (!tm.ses) { tm.ses = 1; SES.kay(); } } if (tm.tm.bitti) cik(tm); } else H.volanAdim(D.a, k);
    for (i = 0; i < canli.length; i++) { t = canli[i]; if (t.b && (++t.b.n & 3) === 0) ucAdim(t, k * 4); }
  }
  function cik(t) { var o = t.tm; t.b = H.cikan(D.a, o, { x: S.at.position.x / 4, z: S.at.position.z / 4 }, D.yon, arac && arac.hal !== "dur" ? { x: arac.vx, z: arac.vz } : null); t.b.n = 0; t.b.w0 = o.w; t.b.S = o.w * t.b.r / o.v; t.hal = "uc"; t.ilkAn = sim; t.iz = S.izBasla(); S.izEkle(t.iz, t.b.x, t.b.y, t.b.z, true); if (t.pk) t.pk.t1 = sim; if (g.cikis) cikisYaz(t.b); }
  function ucAdim(t, k) {
    var b = t.b, h = D.hub, e; if (t.hal === "uc") {
      H.ucus(b, k); e = H.engelCarp(b, g.engel); if (e) { t.engel = 1; SES.sek(0.5); } else { e = H.hubCarp(b, h); if (e === "girdi") { t.hal = "ic"; t.icT = 0; S.izEkle(t.iz, b.x, b.y, b.z, true); return sonuc(t); } if (e) { SES.sek(0.6); if (e === "kenar") { t.kenar = 1; S.izEkle(t.iz, b.x, b.y, b.z, true); } } } S.izEkle(t.iz, b.x, b.y, b.z);
      if (b.x > S.SON - 0.12) { b.x = S.SON - 0.12; b.vx *= -0.08; b.vz *= 0.3; } if (b.z < S.ARKA + 0.15) { b.z = S.ARKA + 0.15; b.vz = Math.abs(b.vz) * 0.4; } if (b.y < b.r) { b.y = b.r; SES.sek(Math.abs(b.vy) * 0.09); b.vy = -b.vy * 0.5; b.vx *= 0.75; b.vz *= 0.75; b.w = Math.hypot(b.vx, b.vz) / b.r * -1; t.hal = "yer"; S.izEkle(t.iz, b.x, b.y, b.z, true); if (!t.sonuc) sonuc(t); } return; }
    if (t.hal === "ic") { t.icT += k; b.vy -= 9.81 * k; b.vx *= 0.985; b.vz *= 0.985; b.x += b.vx * k; b.y += b.vy * k; b.z += b.vz * k; var kx = b.x - h.x, kz = b.z - h.z, q = H.kenar(kx, kz), en = Math.max(0.2, 0.44 - (1.83 - b.y) * 0.3); if (q.d > en) { b.x -= q.n[0] * (q.d - en); b.z -= q.n[1] * (q.d - en); b.vx *= -0.35; b.vz *= -0.35; } if (b.y < 1.2 && t.icT < 9) { t.o.dis.visible = false; } if (t.icT > 0.95) { var z = H.zar(t.no + 5); b.x = h.x - 0.42; b.y = 0.36; b.z = h.z + z() * 0.12; b.vx = -1.1 - Math.abs(z()) * 0.35; b.vz = z() * 0.5; b.vy = 0; b.w = b.vx / b.r; t.hal = "yer"; t.o.dis.visible = true; } return; }
    if (t.hal === "yer") { var a = Math.exp(-0.75 * k); if (b.y > b.r + 0.002 || b.vy > 0.05) { b.vy -= 9.81 * k; b.y += b.vy * k; if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) > 0.5 ? -b.vy * 0.5 : 0; } } b.vx *= a; b.vz *= a; b.x += b.vx * k; b.z += b.vz * k; if (b.x < 0.62 && b.x > -0.7 && Math.abs(b.z) < 0.5) { b.x = 0.62; b.vx = Math.abs(b.vx) * 0.3; } if (b.x > S.SON - 0.1) { b.x = S.SON - 0.1; b.vx = -b.vx * 0.2; } if (b.z < S.ARKA + 1) { b.z = S.ARKA + 1; b.vz = Math.abs(b.vz) * 0.4; } if (b.z > 1.5) { b.z = 1.5; b.vz = -Math.abs(b.vz) * 0.4; } var dx = b.x - h.x, dz = b.z - h.z; if (b.vx > -0.4 && Math.max(Math.abs(dx), Math.abs(dz)) < 0.67) { if (Math.abs(dx) > Math.abs(dz)) { b.x = h.x + Math.sign(dx) * 0.67; b.vx *= -0.3; } else { b.z = h.z + Math.sign(dz) * 0.67; b.vz *= -0.3; } }
      yerde.forEach(function (o) { var X = o.b.x - b.x, Z = o.b.z - b.z, l = Math.hypot(X, Z); if (l < 0.15 && l > 1e-4 && b.y < 0.16) { b.x -= X / l * (0.15 - l); b.z -= Z / l * (0.15 - l); b.vx *= 0.9; b.vz *= 0.9; } }); v = Math.hypot(b.vx, b.vz); b.ex = v > 0.01 ? [b.vz / v, 0, -b.vx / v] : b.ex; b.w = v / b.r; if (v < 0.03 && b.y <= b.r + 0.003) { t.hal = "dur"; b.w = 0; } }
  }
  var v; function aracAdim(k) {
    var A = arac, h = Math.hypot(A.v[0], A.v[1]), hd = 0; A.t += k; if (A.hal === "git") { hd = Math.min(h, A.t * IV); if (!A.atti && A.t >= A.T - FT - 0.03) { A.atti = true; sonBes = -9; besle(); } if (A.t > A.T + 0.22) A.hal = "yavasla"; A.hz = hd; } else if (A.hal === "yavasla") { A.hz = hd = Math.max(0, A.hz - IV * k); if (hd === 0 && !canli.some(function (t) { return !t.sonuc; })) { A.bek = (A.bek || 0) + k; if (A.bek > 0.9) { if (A.sirada) { evreAc(evre + 1); arac.hal = "don"; arac.x = arac.x0 = A.x; arac.z = arac.z0 = A.z; dugmeYaz(); return; } A.bek = 0; A.hal = "don"; A.t = 0; A.x0 = A.x; A.z0 = A.z; } } } else if (A.hal === "don") { var y = h * h / 2 / IV + h * 0.75, X = -A.v[0] / h * y, Z = -A.v[1] / h * y, u = Math.min(1, A.t / 1.1), e = u * u * (3 - 2 * u); A.vx = A.vz = 0; var ox = A.x; A.x = A.x0 + (X - A.x0) * e; A.z = A.z0 + (Z - A.z0) * e; A.geri = 1; if (u === 1) { aracBas(); dugmeYaz(); } return; }
    A.vx = A.v[0] / h * hd; A.vz = A.v[1] / h * hd; A.x += A.vx * k; A.z += A.vz * k;
  }

  /* ===== Çizim ===== */
  var parla = 0, cikT = 0; function cikisYaz(b) { var e = $("hiz"), r = b.S; cikT = performance.now() + 2600; e.textContent = tr(b.v0, 1) + " m/s · " + (Math.abs(r) < 0.05 ? "dönmüyor" : binlik(Math.abs(b.w0) * H.RPM / 10) * 1 ? (r > 0 ? "geri " : "öne ") + binlik(Math.round(Math.abs(b.w0) * H.RPM / 10) * 10) + " dev/dk" : "dönmüyor") + (g.paket ? "" : " · volan −%" + tr(Math.max(0, b.dus * 100), 0)); e.hidden = false; }
  function goster(k, kal) {
    var ay = D.ay, i, t, p0 = H.yer(ay, 0), W0 = [-0.126, -0.24]; siraK = Math.max(0, siraK - k * 4); bekleyen.forEach(function (o, i) { var u = i + siraK, x, y; o.dis.visible = !arac || i === 0; if (u <= 1 && arac) { x = W0[0]; y = W0[1] - siraK * 0.16; } else { x = W0[0] - u * 0.153; y = W0[1] + u * 0.153 * 0.203; } S.icTop(o, x, y, (u * 0.153) / 0.075 + 0.7); });
    for (i = canli.length - 1; i >= 0; i--) { t = canli[i];
      if (t.hal === "besle") { var f = t.u * t.u * 0.65 + t.u * 0.35, c = Math.min(1, f * 1.15); S.icTop(t.o, W0[0] + (p0[0] - W0[0]) * f * f, W0[1] + (p0[1] - W0[1]) * f, 0.7 + f * 1.2); t.a0 = 1.9; } else if (t.hal === "temas") { var q = H.kis((t.tm.s + t.tm.v * kal) / t.tm.L, 0, 1), y = H.yer(t.ay, q), sk = Math.max(0, ay.sik) / 0.15 * H.kis(t.tm.s / 0.02, 0, 1); S.icTop(t.o, y[0], y[1], 1.9 + t.don, { a: Math.atan2(y[1], y[0]), k: sk }); }
      else if (t.b) { if (t.hal !== "dur" || !t.cizildi) S.disTop(t.o, { x: t.b.x + t.b.vx * kal, y: t.b.y + t.b.vy * kal, z: t.b.z + t.b.vz * kal, w: t.b.w, ex: t.b.ex }, k); t.cizildi = t.hal === "dur"; } }
    canli = canli.filter(function (t) { if (t.hal === "yer" || t.hal === "dur") { if (!t.liste) { t.liste = 1; yerde.push(t); if (yerde.length > 12) { var e = yerde.shift(); e.at = 1; S.topVer(e.o); } } } return !t.at; });
  }
  var W = 1, HH = 1, dar = false, ustB = 60, altB = 100;
  function olc() { W = innerWidth; HH = innerHeight; dar = W < 700 || HH < 480; S.olc(W, HH, 0, 0); var b = $("bas").getBoundingClientRect(), a = $("alt").getBoundingClientRect(); ustB = HH < 480 ? 54 : dar ? 104 : 74; altB = dar && HH > 480 ? HH - a.top + 4 : 14; S.olc(W, HH, dar && HH > 480 ? 70 : 0, dar && HH > 480 ? 40 : 0); uyan(); }
  var ucSon = 0, son = 0, rafta = false, uyku = 0, kirli = 0;
  function uyan() { uyku = performance.now() + 9000; kirli = 3; if (!rafta) { rafta = true; son = performance.now(); requestAnimationFrame(kare); } }
  function hareket() { return canli.some(function (t) { return t.hal !== "dur"; }) || arac && arac.hal !== "dur" || paket || istek || Math.abs(D.d - D.hd) > 0.001 || Math.abs(D.hz - D.hhz) > 0.01; }
  function kare(n) {
    var dt = Math.min(0.05, (n - son) / 1000), i, N, k; son = n; if (dt <= 0) { requestAnimationFrame(kare); return; }
    /* yavaş çekim: top tekerleğe girerken başlar, çıkınca biter */
    var y = yavas && !g.paket && !arac && canli.some(function (t) { return t.hal === "besle" && t.u > 0.72 || t.hal === "temas" || t.hal === "uc" && sim - t.ilkAn < 0.012; }); if (y !== yavasMi) yavasMi = y; D.yakin = y; sureY = y ? 1 / 34 : Math.min(1, sureY * (1 + dt * 14));
    var hx = hubXZ(); if (Math.abs(D.d - D.hd) > 0.001 || Math.abs(D.hz - D.hhz) > 0.01) { k = 1 - Math.exp(-dt * 7); D.hd += (D.d - D.hd) * k; D.hhz += (D.hz - D.hhz) * k; if (Math.abs(D.d - D.hd) < 0.004) D.hd = D.d; if (Math.abs(D.hz - D.hhz) < 0.05) D.hhz = D.hz; if (E_calm) { D.hd = D.d; D.hhz = D.hz; } }
    var ha = D.hhz * H.DER; D.hub = { x: D.hd * Math.cos(ha), z: D.hd * Math.sin(ha) }; S.hubKoy(D.hub.x, D.hub.z);
    if (g.oto && !bitti) { var m = H.tablo(D.T, D.d); if (m) D.ay.rpm = Math.round(m.rpm); }
    art += dt * sureY; N = Math.min(400, Math.floor(art / H.H)); art -= N * H.H; if (art > 0.02) art = 0; for (i = 0; i < N; i++) adim(H.H);
    if (arac) { S.at.position.set(arac.x * 4, 0, arac.z * 4); S.mods().forEach(function (o) { var u = o.userData, vx = arac.vx, vz = arac.vz, h = Math.hypot(vx, vz); if (h > 0.02) { var e = Math.atan2(-vz, vx) - (u.yaw || 0) - u.steer.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); var yn = 1; if (Math.abs(e) > PI / 2) { e -= Math.sign(e) * PI; yn = -1; } u.steer.rotation.y += H.kis(e, -14 * dt, 14 * dt); u.wheel.rotation.z -= yn * h * 4 / 0.2 * dt; } }); var vh = D.ay.rpm / H.RPM * H.ORNEK.rt * 0.475 * Math.cos(D.ay.aci * H.DER), q = D.yon * H.DER; S.vektor({ x: arac.v[0], z: arac.v[1] }, { x: vh * Math.cos(q), z: vh * Math.sin(q) }); }
    S.ayarla(D); S.dondur(D.a, dt * sureY, sureY < 0.2, canli.some(function (t) { return t.hal === "besle"; }) || paket ? 26 : 4); var tz = S.tozTik(dt * Math.max(sureY, 0.12)); goster(dt * sureY, art);
    if (parla > 0) { parla = Math.max(0, parla - dt * 1.6); S.hubIsik.emissiveIntensity = parla * 0.9; }
    D.uzak = g.uzak || 0; D.kd = D.d; D.khz = D.hz * H.DER; if (canli.some(function (t) { return t.hal === "uc"; })) ucSon = n + 700; D.ucus = n < ucSon; D.engel = g.engel; var ka = el && !el.et && el.oynadi ? true : S.kamera(D, dt); /* parça tutulurken kamera durur */ S.ciz(); kollariYaz();
    if (cikT) { var e = $("hiz"); if (n > cikT) { cikT = 0; e.hidden = true; } else { var c = H.yer(D.ay, 1), p = S.yerel(c[0] * 100 + 6, c[1] * 100 + 16, 0); e.style.transform = "translate(" + H.kis(p[0], 8, W - e.offsetWidth - 8).toFixed(0) + "px," + H.kis(p[1] - 40, ustB + 4, HH - 60).toFixed(0) + "px)"; } }
    SES.motor(D.a.w * H.RPM * (sureY < 0.2 ? 0.45 : 1), D.a.I); if (n > sozBit && !yazilacak) yaz(anaSoz());
    if (kirli > 0) kirli--; if (hareket() || ka || parla > 0 || cikT || tz || el || n < uyku) requestAnimationFrame(kare); else { rafta = false; SES.motor(0, 0); }
  }
  var E_calm = EP.calm;

  /* ===== Fare ve parmak: parçanın kendisinden tut ===== */
  var el = null; function yakin(p, x, y, r) { return Math.hypot(p[0] - x, p[1] - y) < r; }
  function tutulan(x, y, par) {
    var R = par ? 40 : 28, q, k, c, r, i, iyi = null, en = 1e9; function ek(k, d) { if (d < en) { en = d; iyi = k; } }
    [["volan", S.VOLAN[0], S.VOLAN[1], S.VOLAN[2], S.KADR], ["bes", -1.6, -34.6, 11.4, 4.8]].concat(D.ay.ust != null ? [["ust", Math.cos((90 + D.ay.aci) * PI / 180) * 25.16, Math.sin((90 + D.ay.aci) * PI / 180) * 25.16, 12, 5.6]] : []).forEach(function (o) { if (!acik(o[0])) return; c = S.yerel(o[1], o[2], o[3]); r = Math.hypot(S.yerel(o[1] + o[4] + 2.5, o[2], o[3])[0] - c[0], S.yerel(o[1], o[2] + o[4] + 2.5, o[3])[1] - c[1]) * 0.75 + (par ? 14 : 6); var d = Math.hypot(c[0] - x, c[1] - y); if (d < r) ek(o[0], d * 0.6); });
    if (acik("kapak")) { q = (90 + D.ay.aci) * PI / 180; for (i = 11; i <= 17; i += 2) { c = S.yerel(Math.cos(q) * 21.7 - Math.sin(q) * 0.6, Math.sin(q) * 21.7, i); if (yakin(c, x, y, R)) ek("kapak", Math.hypot(c[0] - x, c[1] - y)); } } if (acik("sik")) { c = S.yerel(11.6, -6.7, 9.3); if (yakin(c, x, y, R)) ek("sik", Math.hypot(c[0] - x, c[1] - y)); } if (acik("taret")) { c = S.yerel(0, 26 - 62, 35); if (yakin(c, x, y, R + 6)) ek("taret", Math.hypot(c[0] - x, c[1] - y)); } if (iyi) return iyi;
    c = S.yerel(-12.6, -24, 6); if (yakin(c, x, y, par ? 44 : 38)) return "top"; if (acik("disk")) { c = S.yerel(S.VOLAN[0], S.VOLAN[1], 3); if (yakin(c, x, y, 60)) return "disk"; } if (acik("hub") && S.hubVar(x, y)) return "hub"; return null;
  }
  function kadAci(k, x, y) { var o = k === "volan" ? [S.VOLAN[0], S.VOLAN[1], S.VOLAN[2]] : k === "bes" ? [-1.6, -34.6, 11.4] : [Math.cos((90 + D.ay.aci) * PI / 180) * 25.16, Math.sin((90 + D.ay.aci) * PI / 180) * 25.16, 12], p = S.yanDuzlem(x, y, o[2]); return p ? Math.atan2(p[1] - o[1], p[0] - o[0]) : 0; }
  cv.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse") SES.kur(); if (e.button) return; var x = e.clientX, y = e.clientY, k = tutulan(x, y, e.pointerType === "touch"), p; uyan(); if (!k) return; cv.setPointerCapture(e.pointerId); el = { k: k, x0: x, y0: y, par: e.pointerType === "touch" };
    if (k === "kapak") { p = S.yanDuzlem(x, y, 14); el.f = D.ay.aci + 90 - Math.atan2(p[1], p[0]) / H.DER; } else if (k === "taret") { p = S.yerDuzlem(x, y, 0.26); el.f = p ? D.yon - Math.atan2(p[1] - S.at.position.z / 4, p[0] - S.at.position.x / 4) / H.DER : 0; } else if (k === "volan" || k === "ust" || k === "bes") { el.a = kadAci(k, x, y); el.v = KOL[k].al(); } else if (k === "sik") { p = S.yerel(-10, 5.8, 9.3); var q = S.yerel(10, -5.8, 9.3), l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; el.u = [(p[0] - q[0]) / l, (p[1] - q[1]) / l]; el.v = KOL.sik.al(); } else if (k === "hub") { p = S.yerDuzlem(x, y, 1); el.f = p ? D.hd - p[0] : 0; }
  });
  cv.addEventListener("pointermove", function (e) {
    var x = e.clientX, y = e.clientY, p; if (!el || el.et) { if (e.pointerType !== "touch") { uyan(); var t = tutulan(x, y, false); cv.style.cursor = !t || t === "top" && !hazirMi() ? "default" : t === "top" || t === "disk" ? "pointer" : "grab"; } return; } cv.style.cursor = "grabbing"; if (!el.oynadi && Math.hypot(x - el.x0, y - el.y0) < 3) return; el.oynadi = true;
    if (el.k === "kapak") { p = S.yanDuzlem(x, y, 14); if (p) { var a = Math.atan2(p[1], p[0]) / H.DER; if (a < -90) a += 360; degis("kapak", a + el.f - 90); } } else if (el.k === "taret") { p = S.yerDuzlem(x, y, 0.26); if (p) { var b = Math.atan2(p[1] - S.at.position.z / 4, p[0] - S.at.position.x / 4) / H.DER + el.f; degis("taret", b); } } else if (el.k === "volan" || el.k === "ust" || el.k === "bes") { var c = kadAci(el.k, x, y), d = c - el.a; d = Math.atan2(Math.sin(d), Math.cos(d)); el.a = c; var ec = el.k === "bes" ? 8 : 5500; el.v = H.kis(el.v - d / (1.5 * PI) * ec, 0, ec); degis(el.k, el.v); } else if (el.k === "sik") degis("sik", el.v + ((x - el.x0) * el.u[0] + (y - el.y0) * el.u[1]) * 0.22); else if (el.k === "hub") { p = S.yerDuzlem(x, y, 1); if (p) degis("hub", p[0] + el.f); }
  });
  ["pointerup", "pointercancel"].forEach(function (t) { cv.addEventListener(t, function (e) { if (t === "pointerup") SES.kur(); if (el && !el.et) { if (t === "pointerup" && !el.oynadi) { if (el.k === "top") anaDugme(); if (el.k === "disk" || el.k === "volan" && acik("disk")) degis("disk", (D.ay.disk + 1) % 5); } else if (el.k === "hub") { tabloCiz(); } el = null; cv.style.cursor = "default"; } }); });
  cv.addEventListener("wheel", function (e) { if (secili && acik(secili)) { e.preventDefault(); degis(secili, KOL[secili].al() - Math.sign(e.deltaY) * KOL[secili].en[2]); } }, { passive: false });

  /* ===== Düğmeler ===== */
  function anaDugme() { SES.kur(); if (bitti) return gorevAc(gi + 1); if (yazilacak) return yazdir(); atis_(); }
  $("at").addEventListener("click", anaDugme); $("yaz").addEventListener("click", yazdir); $("hazirim").addEventListener("click", sinavaGir);
  document.addEventListener("keydown", function (e) { uyan(); if (e.target.closest("dialog") || e.metaKey || e.ctrlKey) return; if (e.key === " " && e.target.id !== "at" && !/^(gorevler|ipucu|ayrinti|ses|yavas|yaz|hazirim)$/.test(e.target.id)) { e.preventDefault(); if (!e.repeat) anaDugme(); } });
  $("ipucu").addEventListener("click", function () { var p = g.ip; soyle(typeof p === "function" ? p(D) : p, 6); uyan(); });
  $("yavas").addEventListener("click", function () { yavas = !yavas; this.setAttribute("aria-pressed", yavas); }); $("ses").addEventListener("click", function () { KY.ses = !(KY.ses !== false); this.setAttribute("aria-pressed", KY.ses); SES.ac(KY.ses); kaydet(); }); if (KY.ses === false) { $("ses").setAttribute("aria-pressed", false); SES.ac(false); }
  var OKI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5L19 7"/></svg>', KAPA = '<button class="hap yuv" type="button" data-kapat aria-label="Kapat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
  $("gorevler").addEventListener("click", function () { $("liste").innerHTML = '<div class="ustu"><h2>Görevler</h2>' + KAPA + "</div><ol>" + GOREV.G.map(function (q, i) { return '<li><button type="button" data-g="' + i + '"' + (i === gi ? ' aria-current="true"' : "") + "><b>" + (i + 1) + "</b>" + q.ad + (KY.bitti[i] ? OKI : "") + "</button></li>"; }).join("") + '</ol><div class="alti"><button class="dugme" type="button" data-g="' + GOREV.G.length + '">Serbest poligon</button><button class="dugme ikinci" type="button" data-bastan>Görevi baştan al</button></div>'; $("liste").showModal(); });
  $("liste").addEventListener("click", function (e) { var b = e.target.closest("button"); if (e.target === this) return this.close(); if (!b) return; if (b.dataset.g) gorevAc(+b.dataset.g); else if ("bastan" in b.dataset) gorevAc(gi); this.close(); });
  $("ayrinti").addEventListener("click", function () {
    var s = D.son, o = H.ORNEK, r = s && !g.gizli ? [["Çıkış hızı", tr(s.v, 1) + " m/s"], ["Dönüş", Math.abs(s.S) < 0.05 ? "yok" : binlik(Math.round(Math.abs(s.w) * H.RPM / 10) * 10) + " dev/dk " + (s.S > 0 ? "geriye" : "öne")], ["Volanın yavaşlaması", "%" + tr(s.dus * 100, 1)], ["Temasın kayan kısmı", "%" + tr(s.kayan * 100, 0)]].concat(s.gecis ? [["Ağza iniş açısı", tr(s.gecis.aci, 0) + "°"], ["Ağzın ortasından uzaklık", tr(Math.hypot(s.gecis.bas, s.gecis.yan), 2) + " m"]] : []) : [];
    $("bilgi").innerHTML = '<div class="ustu"><h2>Ayrıntı</h2>' + KAPA + "</div>" + (r.length ? "<table>" + r.map(function (q) { return "<tr><td>" + q[0] + "</td><td>" + q[1] + "</td></tr>"; }).join("") + "</table>" : "<p>Bir top at: çıkış hızı, dönüş ve iniş açısı burada yazar.</p>") +
      "<p>Tek yandan iten tekerlek topu kendi yüzey hızının yaklaşık yarısında fırlatır; öbür yandaki kapak durduğu için top geriye döner. Uçuşta yerçekimi, hava direnci ve dönme etkisi hesaplanır.</p>" +
      '<p class="kucuk">Resmî: FUEL çapı 15 cm, kütlesi 0,203–0,227 kg (burada 0,215 kg); HUB ağzı 1,06 m altıgen ve 1,83 m yukarıda. Kaynak: 2026 oyun kılavuzu. Motor: Kraken X60, 6.000 dev/dk, 7,09 N·m, 366 A (12 V, üretici verisi).</p><p class="kucuk">Örnek değer: tekerlek yarıçapı ' + tr(o.rt * 100, 1) + " cm, eksen yüksekliği " + tr(o.mil * 100, 0) + " cm, köpük sertliği " + binlik(o.k) + " N/m, tutuş " + tr(o.mu, 1) + ", direnç katsayısı " + tr(o.cd, 2) + ", tekerlek ataleti " + tr(o.J, 4) + " kg·m², disk başına " + tr(o.disk, 4) + " kg·m², saçılma, robotun hızı ve ivmesi. Deneme HUB’ının gövdesi ve atıcı bir teknik modeldir; gerçek HUB’ın arkasındaki ağ burada yoktur. Kendi robotunda bu sayıları ölç.</p>";
    $("bilgi").showModal();
  });
  $("bilgi").addEventListener("click", function (e) { if (e.target === this || e.target.closest("[data-kapat]")) this.close(); });
  ["liste", "bilgi"].forEach(function (i) { $(i).addEventListener("close", uyan); });
  addEventListener("resize", olc); document.addEventListener("visibilitychange", function () { if (document.hidden) SES.dur(); else { SES.sur(); uyan(); } });

  gorevAc(typeof KY.gorev === "number" && KY.gorev >= 0 && KY.gorev <= GOREV.G.length ? KY.gorev | 0 : 0);
  document.fonts.ready.then(function () { S.p.kad.userData.ciz(!!g.gizli); tabloCiz(); S.p.kadU.userData.ciz(); S.p.kadB.userData.ciz(); olc(); });
  window.ATIS = { D: D, tutulan: tutulan, KOL: KOL, git: gorevAc, durum: function () { return { gi: gi, evre: evre, sayi: sayi, bitti: bitti, sinav: sinav, hak: hak, yaz: !!yazilacak, mesgul: !!hareket(), soz: sonSoz, atis: atis, rafta: rafta, son: D.son }; } }; /* yalnız otomatik denemeler okur */
})();
