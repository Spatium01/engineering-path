/* Oyun akışı: vaka seç → belirtiyi gör → ölç, dokun, bak → ele → onar → etkinleştir → neden böyle oldu. */
(function () {
  "use strict";
  var H = HESAP, V = VAKALAR, S = SAHNE, B = document.body, AD = "ep-sim-ariza", SURE = 900, K = {}, sade = EP.calm;
  try { K = JSON.parse(localStorage.getItem(AD)) || {}; } catch (e) { K = {}; } if (typeof K !== "object") K = {};
  function q(s) { return document.querySelector(s); } function yap(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function vir(x, n) { return x.toFixed(n).replace(".", ","); } function binlik(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, "."); } function sureYaz(s) { s = Math.round(Math.abs(s)); return (s / 60 | 0) + ":" + ("0" + s % 60).slice(-2); }
  var baslik = q("#baslik"), menu = q("#menu"), dosya = q("#dosya"), nk = q("#noktalar"), alet = q("#aletler"), onarR = q("#onar"), diz = q("#dizustu"), nedenB = q("#neden"), dug = q("#calistir"), uzak = q("#uzak"), saat = q("#saat b");
  if (!S) { baslik.textContent = "Bu simülasyon için tarayıcında WebGL açık olmalı."; B.className = "yok"; return; }

  var IK = { el: '<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5a1.5 1.5 0 0 1 3 0V11m0-5a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6c-3 0-4-1.5-7-6.5a1.5 1.5 0 0 1 2.600-1.5L8 14"/>', fener: '<path d="M9 13h6v7H9zM7 7h10l-2 6H9zM12 1v2M5 2l1 2M19 2l-1 2"/>', olc: '<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M8.5 6h7v3h-7zM12 18a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM12 15.5v-2"/>', diz: '<path d="M5 5h14v10H5zM2 19h20"/>', anahtar: '<path d="M14.5 6.5a4 4 0 0 1 5-3.800L17 5.200 18.800 7l2.5-2.5a4 4 0 0 1-5 5L8 18a2.100 2.100 0 0 1-3-3l8.300-8.300"/>' };
  var ALET = [["olc", "Multimetre"], ["el", "Elle yokla"], ["fener", "El feneri"], ["diz", "Dizüstü"], ["anahtar", "Anahtar"]];
  ALET.forEach(function (a, i) { var b = yap("button", "", '<svg viewBox="0 0 24 24" aria-hidden="true">' + IK[a[0]] + "</svg><span>" + a[1] + "</span>"); b.type = "button"; b.dataset.a = a[0]; b.setAttribute("aria-pressed", "false"); b.title = a[1] + " (" + (i + 1) + ")"; b.onclick = function () { aletSec(a[0]); }; alet.appendChild(b); });

  /* o: oyundaki vaka */
  var o = null, sahneS = H.yeni(), kosu = null, noktalar = [], ekran = "menu", grup = V.liste.slice(0, 7).every(function (v) { return K[v.id]; }) ? 1 : 0, mesajT = 0, izle = [], saatG = SURE;
  function f(x) { return typeof x === "function" ? x(o.m) : x; }
  function de(t, sn) { baslik.textContent = t; clearTimeout(mesajT); if (sn) mesajT = setTimeout(function () { if (o && ekran === "vaka") baslik.textContent = o.ad; }, sn * 1000); }
  function harca(sn) { o.sure -= sn; }
  function pit(renk) { document.documentElement.style.setProperty("--oda", KOYUTON(renk)); }

  /* ===== Menü ===== */
  function menuAc() {
    ekran = "menu"; o = null; kosu = null; B.className = "menu"; pit("#1f5f63"); S.dokun(null); S.isik(false); S.ariza({}, true); S.kur({}); S.ac(false); temizle(); nedenB.hidden = diz.hidden = true; baslik.textContent = "Pitte arıza avı"; menuCiz(); yerles(); S.genel(0.75, 0.3, 2.75, [0.25, -0.35, 0]);
  }
  function menuCiz() {
    menu.innerHTML = ""; menu.appendChild(yap("p", "", "Maça 15 dakika var. Robotta bir şey yanlış.")); var sk = yap("div", "sekme"); ["İlk vakalar", "Zor vakalar"].forEach(function (ad, g) { var b = yap("button", "", ad); b.type = "button"; b.setAttribute("aria-pressed", String(g === grup)); b.onclick = function () { grup = g; menuCiz(); menu.querySelectorAll(".sekme button")[g].focus({ preventScroll: true }); }; sk.appendChild(b); }); menu.appendChild(sk);
    var l = yap("ul"); V.liste.forEach(function (v, i) { if ((i > 6 ? 1 : 0) !== grup) return; var li = yap("li"), b = yap("button", "", "<strong>" + v.ad + "</strong>" + (K[v.id] ? "<span>çözüldü</span>" : "")); b.type = "button"; b.onclick = function () { basla(i); }; li.appendChild(b); l.appendChild(li); }); menu.appendChild(l);
  }

  function tin(ad) { if (window.TINI) TINI.cal(ad); }
  /* ===== Vaka ===== */
  function basla(i) {
    clearTimeout(nT); kosu = null; grup = i > 6 ? 1 : 0; var v = V.liste[i], m = v.m ? K[v.id] && K[v.id].kez ? v.m[K[v.id].kez % v.m.length] : v.m[0] : 0, k = v.kur(m); o = { i: i, v: v, m: m, a: k.ariza, ilk: Object.assign({}, k.ariza), ad: k.ad || v.ad, sure: SURE, kanit: {}, elenen: {}, adet: 0, yanlis: 0, alet: null, yer: null, ipucu: 0, sifir: false, uc: null, vana: true, rapor: {}, gor: {}, kolH: 0 };
    o.sup = f(v.supheli); ekran = "vaka"; saatG = SURE; B.className = "vaka" + (v.acik && !KOYU ? " acikoda" : ""); pit(v.renk); menu.innerHTML = ""; nedenB.hidden = true; diz.hidden = true; S.kur(v); S.ariza(o.a, true); S.ac(true); sahneS = H.yeni(); izle = []; S.vana(true); de(o.ad); supheliCiz(); aletSec(null); yerles(); genel(); baslik.focus({ preventScroll: true });
    setTimeout(function () { if (o && ekran === "vaka" && !kosu && !o.adet) calis(true); }, sade ? 100 : 1500);
  }
  function genel() { o.yer = null; uzak.hidden = true; onarR.innerHTML = ""; if (o.v.govde === "kol") S.genel(3.3, 0.72, 1.2, [0.8, 0.7, 0.6]); else if (o.v.govde === "pno") S.genel(0.35, 0.85, 1.45, [0.05, 0.3, -0.45]); else S.genel(0.72, 0.68, 1.78, [0, 0.25, 0]); }
  function supheliCiz() {
    dosya.innerHTML = ""; o.sup.forEach(function (s) {
      var d = yap("div", o.elenen[s.id] ? "elendi" : ""), a = yap("button", "ad"), c = yap("button", "ele", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (o.elenen[s.id] ? "M5 12.5l5 5L19 7" : "M6 6l12 12M18 6L6 18") + '"/></svg>'), k = s.o.map(function (n) { return o.kanit[n] && o.kanit[n].t; }).filter(Boolean).join(" · "); a.type = c.type = "button";
      a.innerHTML = "<span>" + s.ad + "</span>" + (k ? "<b>" + k + "</b>" : ""); if (o.yer === s.yer) a.setAttribute("aria-current", "true"); c.setAttribute("aria-label", s.ad + (o.elenen[s.id] ? ": geri al" : ": ele")); a.onclick = function () { if (o.alet === "anahtar" && !o.elenen[s.id]) onarAc(s); else { odak(s.yer); supheliCiz(); } };
      c.onclick = function () { o.elenen[s.id] = !o.elenen[s.id]; if (o.elenen[s.id]) onarR.innerHTML = ""; supheliCiz(); noktaKur(); dosya.querySelectorAll(".ele")[o.sup.indexOf(s)].focus({ preventScroll: true }); }; d.append(a, c); dosya.appendChild(d);
    });
  }
  function odak(yer) { o.yer = yer; uzak.hidden = false; S.git(yer, B.clientWidth < 700 ? 1.15 : 1); setTimeout(function () { var c = dosya.querySelector("[aria-current]"); if (c) dosya.scrollTo({ left: c.parentNode.offsetLeft - 14, behavior: sade ? "auto" : "smooth" }); }, 30); S.isikYon.apply(null, merkez()); }
  function merkez() { return [(kutu[0] + kutu[2] / 2) / B.clientWidth * 2 - 1, 1 - (kutu[1] + kutu[3] / 2) / innerHeight * 2]; }
  function aletSec(a) {
    if (ekran !== "vaka") return; if (a === "diz") { diz.hidden = !diz.hidden; alet.querySelector("[data-a=diz]").setAttribute("aria-pressed", String(!diz.hidden)); if (!diz.hidden) dizCiz(true); yerles(); return; }
    if (a && a === o.alet) a = null; o.alet = a; o.uc = null; nk.dataset.alet = a || ""; S.dokun(null); S.isik(a === "fener"); onarR.innerHTML = ""; alet.querySelectorAll("button").forEach(function (b) { if (b.dataset.a !== "diz") b.setAttribute("aria-pressed", String(b.dataset.a === a)); }); if (o.yer) genel(); noktaKur(); supheliCiz();
  }
  function temizle() { nk.innerHTML = ""; noktalar = []; onarR.innerHTML = ""; dosya.innerHTML = ""; }

  /* ===== Noktalar ve kanıt etiketleri ===== */
  function noktaKur() {
    nk.innerHTML = ""; noktalar = []; if (!o || !o.alet || ekran !== "vaka") return; var a = o.alet, l = a === "anahtar" ? o.sup.filter(function (s) { return !o.elenen[s.id]; }).map(function (s) { return [s.id, s.yer, s.ad, s]; }) : f(a === "olc" ? o.v.olc : o.v[a]).map(function (x) { x = a === "olc" ? x.split(":") : [a, x]; return [x[0] + ":" + x[1], x[1], yerAd(x[1])]; });
    l.forEach(function (n) { var b = yap("button", "nokta"), t = o.kanit[n[0]]; b.type = "button"; b.setAttribute("aria-label", n[2] + (t ? ", " + t.t : "")); b.innerHTML = "<i></i>" + (t ? "<span>" + t.t + "</span>" : a === "anahtar" ? "<span>" + n[2] + "</span>" : ""); b.onclick = function () { if (kosu) return; if (n[3]) onarAc(n[3]); else dene(a, n[0], n[1]); }; nk.appendChild(b); if (n[3] && o.yer === n[1]) b.classList.add("secili"); noktalar.push({ e: b, id: n[1], n: n[0], ad: n[3] }); }); S.boya();
  }
  function yerAd(id) { var s = o.sup.filter(function (s) { return s.yer === id; })[0], m = id.slice(-1); return s ? s.ad : isNaN(+m) ? { aku: "Akü kutbu", kesG: "Ana kesici girişi", kesC: "Ana kesici çıkışı", telG: "Sigorta girişi", telC: "Sigorta çıkışı", telT: "Telsiz fişi", ezik: "Kelepçe altındaki kablo", vana: "Vana", kolKesG: "Kesici girişi", kolKesC: "Kesici çıkışı", kolu: "Kol", hub: "Pnömatik hub çıkışı", bobin: "Valf soketi" }[id] || id : V.MOD[m]; }
  function yaz(n, t) { o.kanit[n] = { t: t }; noktalar.forEach(function (x) { if (x.n === n) { var s = x.e.querySelector("span") || x.e.appendChild(yap("span")); s.textContent = t; } }); supheliCiz(); }
  function dene(a, n, id) {
    odak(id); harca(20); o.adet++; o.gor[n] = o.gor[n] || 1; if (a === "olc") { o.uc = n; S.dokun(id); olcum(); }
    else if (a === "el") { S.el(id, etkin()); if (id === "kolu") { o.kolH = o.kolH ? 0 : 1; sahneS.elKol = true; } if (id === "valf" && o.v.id === "valf") sahneS.elle = 1.1; yaz(n, elTepki(id)); if (id === "vana") { o.vana = !o.vana; sahneS.vana = o.vana; S.vana(o.vana); yaz(n, o.vana ? "vana açık" : "vana kapalı"); } } else noktalar.forEach(function (x) { x.e.classList.toggle("bakan", x.n === n); }); supheliCiz();
  }
  function gucNok(id) { return { aku: "aku", kesG: "kesG", kesC: "kesC", telC: "telCikis", telT: "telGiris", kolKesC: "kolMotor", kolMot: "kolMotor", hub: "valfC", bobin: "valfT" }[id] || "pano"; }
  function olcum() { /* anlık değer; robot çalışırken en düşüğü de saklanır */
    var p = o.uc.split(":"), t; if (p[0] === "R") { var r = p[1].indexOf("can") === 0 ? H.omCan(etkin(), sahneS) : p[1] === "sinir" ? H.omSinir(etkin()) : H.omTelsiz(etkin()); t = isFinite(r) ? vir(r, r < 10 ? 1 : 0) + " Ω" : "devre açık"; S.olcerYaz(isFinite(r) ? vir(r, r < 10 ? 1 : 0) : "OL"); yaz(o.uc, t); return; }
    var v = H.gerilim(etkin(), gucNok(p[1]), sahneS.I, sahneS), kom = p[1] === "hub" || p[1] === "bobin"; if (kosu) o.gor[o.uc] = 2; S.olcerYaz(vir(v, 1)); if (kosu && kom) { kosu.max = Math.max(kosu.max || 0, v); t = "0,0 → " + vir(kosu.max, 1) + " V"; } /* komut ucu: yalnız valf çağrılınca gerilim gelir */
    else if (kosu) { kosu.min = Math.min(kosu.min == null ? 99 : kosu.min, v); t = vir(H.gerilim(etkin(), gucNok(p[1]), 3), 1) + " → " + vir(kosu.min, 1) + " V"; } else t = vir(v, 1) + " V"; if (!o.kanit[o.uc] || o.kanit[o.uc].t !== t) yaz(o.uc, t);
  }
  function elTepki(id) {
    var a = o.a, m = +id.slice(-1); if (id.indexOf("tek") === 0) return o.v.id === "ters" ? "ileri ittin, sayı " + (a.ters === m ? "−" : "+") : a.iplik === m ? "çok ağır" : a.pinyon === m ? "boşta dönüyor" : "dirençli"; if (id.indexOf("yon") === 0) return "sayı değişiyor"; if (id.indexOf("can") === 0 && o.v.id === "pay") return m === H.kopuk(a, { kol: { kol: o.kolH * 45 } }) ? "açılmış" : "kilitli"; if (id === "kolu") return o.kolH ? "kol yukarıda" : "kol aşağıda"; if (id === "kolKab") return !a.pay ? "bol" : o.kolH ? "çok gergin" : "CAN hattına bağlı";
    if (id === "sinir") return a.sinir ? "basılı kalmış" : "tık ediyor"; if (id === "telT") return a.fis ? "oynuyor" : "sıkı"; if (id === "bobin") return a.bobin ? "uç boşta" : "sıkı"; if (id === "kolKes") return a.kolKes ? "oynuyor" : "sıkı"; if (id === "valf" && o.v.id === "valf") return sahneS.is > 20 ? "düğme silindiri itti" : "hava yok"; if (id.indexOf("can") === 0) return a.can === m ? "oynuyor" : "kilitli";
    if (id === "aku") return a.kutup ? "oynuyor" : "sıkı"; if (id === "zincir") return a.zincir ? "bol" : "gergin"; if (id === "kolMot") return a.sinir || a.kolKes ? "soğuk" : "ılık"; if (id === "mentese") return a.pim ? "kilitli" : "boşluk yok"; if (id === "hortum") return a.hortum ? sahneS.is > 5 ? "oynuyor, üflüyor" : "oynuyor" : "sıkı"; return "sıkı";
  }

  /* ===== Onarım ===== */
  function kanitli(s) { return !o.v.yeni || s.o.some(function (n) { return o.gor[n] >= (s.yuk && n[0] === "V" ? 2 : 1); }); }
  function onarAc(s) {
    odak(s.yer); if (!kanitli(s)) { onarR.innerHTML = ""; de(s.yuk ? "Önce kanıt: yokla ya da robot çalışırken ölç." : "Önce kanıt: ölç, yokla ya da ışık tut.", 5); supheliCiz(); yerles(); return; } noktalar.forEach(function (x) { x.e.classList.toggle("secili", x.id === s.yer); }); onarR.innerHTML = ""; s.onar.forEach(function (n) { var b = yap("button", "", "<span>" + n[0] + "</span><b>" + n[1] + " dk</b>"); b.type = "button"; b.onclick = function () { onar(n); }; onarR.appendChild(b); }); supheliCiz(); yerles(); onarR.querySelector("button").focus({ preventScroll: true });
  }
  function onar(n) {
    if (kosu) return; harca(n[1] * 60); var is = n[2], once = o.a.sigorta, c = is === "yeniZincir" ? (o.a.zincir ? "geri" : "ayni") : H.onar(o.a, is); if (c === "oldu" && is === "miknatis") o.sifir = false; if (is === "sifirla" && o.a.miknatis != null) o.sifir = true;
    if (c !== "oldu") o.yanlis++; onarR.innerHTML = ""; o.kanit = {}; o.kolH = 0; sahneS = Object.assign(H.yeni(), { vana: o.vana, depo: sahneS.depo, is: sahneS.is });
    if (is === "sigorta" && c === "geri" && once) { S.ariza(Object.assign({}, o.a, { sigorta: false })); setTimeout(function () { if (o) S.ariza(o.a); }, 700); de("Yeni sigorta da attı.", 5); tin("yanlis"); } else { S.ariza(etkin()); if (is === "yeniZincir") de("Yeni zincir de sarktı.", 5); else de(n[3] || "Yapıldı. Etkinleştir ve gör.", 5); tin(is === "yeniZincir" ? "yanlis" : "sec"); o.sinanacak = is !== "yeniZincir"; } /* onarımın tutup tutmadığı koşu bitince duyulur */
   
    supheliCiz(); noktaKur(); dug.classList.add("cagir");
  }
  function etkin() { return o.sifir && !(kosu && sahneS.t > 2.2) ? Object.assign({}, o.a, { miknatis: null }) : o.a; }

  /* ===== Çalıştırma ===== */
  function calis(ilk) {
    if (kosu || ekran !== "vaka") return; dug.classList.remove("cagir"); if (!ilk) harca(45); onarR.innerHTML = "";
    if (!H.bagli(o.a)) { de("Telsiz sönük. Robot komut almıyor.", 5); if (o.sinanacak) { o.sinanacak = false; tin("yanlis"); } if (!o.yer) odak("telsiz"); S.boya(); dizCiz(true); return; }
    kosu = { son: o.v.govde === "pno" ? 7.5 : 5.7 }; var d = sahneS.depo, i = sahneS.is; sahneS = H.yeni(); if (!ilk || o.v.govde !== "pno") { sahneS.depo = d; sahneS.is = i; } sahneS.vana = o.vana; sahneS.etkin = true; o.kolH = 0; izle = []; dug.textContent = "Çalışıyor"; dug.disabled = true; B.classList.add("kosuyor");
  }
  function kosuBitti() {
    var saglam = H.saglam(o.a), s = sahneS; o.rapor.V = o.rapor.V || s.Vmin; o.rapor.P = o.rapor.P || s.depo; if (o.sifir && o.a.miknatis != null) { S.ariza(o.a); o.sifir = false; de("Bir süre düzgündü, sonra yine kaydı.", 6); }
    if (o.v.govde === "pno") { o.kanit["P:depo"] = { t: Math.round(s.depo) + " psi" + (s.vana ? "" : ", vana kapalı") }; o.kanit["P:is"] = { t: Math.round(s.is) + " psi" }; o.gor["P:is"] = 1; supheliCiz(); }
    var ilerledi = false; if (o.v.kalan) { var kl = Object.keys(o.a).filter(function (k) { return o.a[k] != null && o.a[k] !== false; }); if (kl.length === 1) { de(o.v.kalan[kl[0]], 6); ilerledi = !o.biri; o.biri = true; } }
    kosu = null; sahneS = Object.assign(H.yeni(), { depo: s.depo, is: s.is, vana: s.vana, mod: s.mod.map(function (m) { return { motor: 0, tek: 0, aci: m.aci, oku: m.oku, sapma: m.sapma }; }) }); dug.textContent = "Etkinleştir"; dug.disabled = false; B.classList.remove("kosuyor"); var dene = o.sinanacak; o.sinanacak = false; if (dene && !(saglam && o.vana)) tin(ilerledi ? "dogru" : "yanlis"); if (saglam) { if (!o.vana) { de("Vana kapalı kaldı. Aç ve yeniden dene.", 6); return; } cozuldu(); }
  }

  /* ===== Neden böyle oldu: arıza geri konur, zincir sırayla oynar ===== */
  function cozuldu() {
    ekran = "neden"; clearTimeout(mesajT); var ad = o.v.id, e = K[ad] || {}; tin(!K[ad] && V.liste.every(function (v) { return v.id === ad || K[v.id]; }) ? "bitti" : "hedef"); K[ad] = { kez: (e.kez || 0) + 1 }; try { localStorage.setItem(AD, JSON.stringify(K)); } catch (x) { /* kayıt kapalıysa oyun yine çalışır */ }
    B.className = "neden" + (o.v.acik && !KOYU ? " acikoda" : ""); aletKapat(); baslik.textContent = "Neden böyle oldu?"; nedenB.hidden = false; nedenB.innerHTML = ""; var ol = yap("ol"); o.v.neden.forEach(function (n) { ol.appendChild(yap("li", "", "<button type=button>" + n[0].replace("{V}", vir(o.rapor.V, 1)).replace("{P}", Math.round(o.rapor.P)) + "</button>")); }); nedenB.appendChild(ol); yerles(); nedenAdim(0);
  }
  function aletKapat() { o.alet = null; o.uc = null; S.dokun(null); S.isik(false); nk.innerHTML = ""; noktalar = []; diz.hidden = true; uzak.hidden = true; onarR.innerHTML = ""; alet.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", "false"); }); }
  var nT = 0; function nedenAdim(i, tek) {
    clearTimeout(nT); var l = nedenB.querySelectorAll("li"), n = o.v.neden[i], bitti = !n; l.forEach(function (e, j) { e.className = bitti ? "var" : j === i ? "var simdi" : j < i || tek ? "var" : ""; e.firstChild.onclick = function () { nedenAdim(j, true); }; });
    if (bitti) { kosu = null; S.ariza({}); sahneS = H.yeni(); genelSon(); if (!nedenB.querySelector(".alt")) sonuc(); return; }
    S.ariza(o.ilk); S.vana(true); var y = n[1].replace("{m}", o.m); if (y) S.git(y, B.clientWidth < 700 ? 1.25 : 1.15); else S.genel(0.72, 0.68, 1.78, [0, 0.25, 0]); if (n[2]) { if (!kosu) { sahneS = H.yeni(); if (o.v.govde === "pno") { sahneS.depo = sahneS.is = 60; } sahneS.etkin = true; kosu = { son: 99, tekrar: true }; } } else { kosu = null; sahneS = H.yeni(); }
    nT = setTimeout(function () { nedenAdim(tek ? 99 : i + 1); }, n[2] ? 3000 : 2300);
  }
  function genelSon() { S.genel(0.72, 0.55, 2.1, [0, 0.35, 0]); }
  function sonuc() {
    var d = yap("div", "alt"), g = o.sure < 0, s = V.liste[o.i + 1]; d.appendChild(yap("p", "", (g ? "Maça " + sureYaz(o.sure) + " geç kaldın" : "Maça " + sureYaz(o.sure) + " kaldı") + " · " + o.adet + " bakış · " + (o.yanlis || "0") + " boşa onarım"));
    var a = yap("button", "", s ? "Sonraki vaka" : "Vakalara dön"), b = yap("button", "iki", "Yeniden"); a.type = b.type = "button"; a.onclick = function () { function dev() { if (s) basla(o.i + 1); else menuAc(); } if (o.v.id === "pinyon") KAPI.son(dev); else dev(); }; /* kapanış, açılış tahminindeki vakadan sonra */ b.onclick = function () { basla(o.i); }; d.append(b, a); nedenB.appendChild(d); yerles(); a.focus({ preventScroll: true });
  }

  /* ===== Dizüstü: robotun kuş bakışı şeması ve canlı grafik ===== */
  var DZ = [[122, 34], [38, 34], [38, 134], [122, 134]], dizHaz = false;
  function dizKur() {
    var g = '<svg viewBox="0 0 340 176" role="img" aria-label="Robotun canlı verisi"><g class="hat">', nok = [[80, 84], [38, 34], [122, 34], [122, 134], [38, 134]], i; for (i = 0; i < 4; i++) g += '<path d="M' + nok[i] + " L" + nok[i + 1] + '"/>'; g += '</g><rect x="66" y="72" width="28" height="24" rx="5" fill="#f5f4f4"/>';
    DZ.forEach(function (p, i) { g += '<g class="tk" transform="translate(' + p + ')"><circle r="21"/><g class="ok"><rect x="-6" y="-14" width="12" height="28" rx="4"/><path d="M-4 -8L0 -13 4 -8"/></g></g><text class="dv" x="' + p[0] + '" y="' + (p[1] + 35) + '"></text>'; });
    g += '<path class="esik"/><text class="esy" x="334"></text><polyline class="c1"/><polyline class="c2"/><text class="u1" x="176" y="22"></text><text class="u2" x="334" y="22"></text><text class="nt" x="176" y="170"></text></svg>'; diz.innerHTML = g; dizHaz = true;
  }
  function dizCiz(zorla) {
    if (diz.hidden || !o) return; if (!dizHaz) dizKur(); var a = etkin(), s = sahneS, bag = H.bagli(a) && !s.kop, kp = H.kopuk(a, s), i, t; function d(c) { return diz.querySelector(c); }
    diz.querySelectorAll(".hat path").forEach(function (p, i) { p.setAttribute("class", !bag ? "yok" : kp != null && i >= kp ? "kot" : ""); });
    diz.querySelectorAll(".tk").forEach(function (g, i) { var c = bag && H.canda(a, i, s); g.setAttribute("class", "tk " + (!bag ? "yok" : c ? "" : "kot")); g.querySelector(".ok").setAttribute("transform", "rotate(" + -(s.mod[i].oku + S.elAci(i)).toFixed(1) + ")"); });
    diz.querySelectorAll(".dv").forEach(function (e, i) { t = Math.abs(s.mod[i].motor) * H.SABIT.RPM; e.textContent = !bag || !H.canda(a, i, s) ? "yok" : o.v.id === "ters" && S.itme(i) > 0.4 ? (a.ters === i ? "−" : "+") + binlik(Math.round(S.itme(i) * 9.55 * H.SABIT.ORAN / 10) * 10) + " dev/dk" : t > 60 ? binlik(Math.round(t / 50) * 50) + " dev/dk" : Math.round(s.mod[i].oku + S.elAci(i)) + "°"; });
    var kol = o.v.govde === "kol", pno = o.v.govde === "pno", ust = kol ? 50 : pno ? 130 : 13, alt = kol || pno ? 0 : 5, son = pno ? 7.5 : 5.7; function xy(v, j) { return (176 + izle[j][0] / son * 158).toFixed(1) + "," + (150 - (Math.max(alt, v) - alt) / (ust - alt) * 112).toFixed(1); } function yy(v) { return 150 - (v - alt) / (ust - alt) * 112; }
    d(".c1").setAttribute("points", izle.map(function (p, j) { return xy(p[1], j); }).join(" ")); d(".c2").setAttribute("points", kol || pno ? izle.map(function (p, j) { return xy(p[2], j); }).join(" ") : "");
    var e = kol ? null : pno ? 120 : H.SABIT.KES; d(".esik").setAttribute("d", e ? "M176 " + yy(e) + "H334" : ""); d(".esy").setAttribute("y", e ? yy(e) + (pno ? 14 : 14) : 0); d(".esy").textContent = e ? (pno ? "120 psi" : "6,75 V") : "";
    d(".u1").textContent = !bag ? "bağlantı yok" : kol ? "motor " + Math.round(s.kol.motor) + "°" : pno ? "depo " + Math.round(s.depo) : vir(s.V, 1) + " V"; d(".u2").textContent = kol ? "kol " + Math.round(s.kol.kol) + "°" : pno ? "çalışma " + Math.round(s.is) + " psi" : izle.length ? "en az " + vir(Math.min.apply(null, izle.map(function (p) { return p[1]; })), 1) + " V" : ""; d(".nt").textContent = pno ? "0,57 L depo: örnek değer" : kol ? "" : "akım ve dirençler: örnek değer"; diz.classList.toggle("cift", kol || pno);
  }

  /* ===== Yerleşim: robotun duracağı boş alan ===== */
  var kutu = [0, 0, 1, 1]; function kut(e) { return e.getBoundingClientRect(); }
  function yerles() {
    var w = B.clientWidth, h = innerHeight, dar = w < 700, yat = !dar && h < 500, u, a, sg; if (ekran === "menu") kutu = dar ? [0, u = kut(baslik).bottom + 26, w, Math.max(80, kut(menu).top - u - 14)] : [w * 0.42, yat ? 10 : 60, w * 0.58, h - (yat ? 10 : 80)];
    else { u = kut(baslik).bottom + 8; if (dar && !diz.hidden) u = kut(diz).bottom + 6; a = ekran === "neden" ? kut(nedenB).top : dar ? kut(dosya).top : kut(alet).top; if (onarR.firstChild) a = Math.min(a, kut(onarR).top); sg = ekran === "vaka" && !dar ? kut(dosya).left : w; var sl = !dar && !diz.hidden ? yat ? kut(diz).right : 0 : 0; if (yat) u = 56; else if (!dar) u = 120; kutu = [sl, u, sg - sl, Math.max(80, a - u - 8)]; } S.bolge.apply(null, kutu);
  }

  /* ===== Girdi ===== */
  var cv = q("#sahne"), bas = {}, ikili = 0; cv.addEventListener("pointerdown", function (e) { cv.setPointerCapture(e.pointerId); bas[e.pointerId] = [e.clientX, e.clientY]; ikili = 0; });
  cv.addEventListener("pointermove", function (e) { var b = bas[e.pointerId], n = Object.keys(bas), f0 = o && o.alet === "fener" && o.yer; if (f0) S.isikYon(e.clientX / B.clientWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); if (!b) return; var dx = e.clientX - b[0], dy = e.clientY - b[1]; bas[e.pointerId] = [e.clientX, e.clientY]; if (n.length > 1) { var p = bas[n[0]], r = bas[n[1]], d = Math.hypot(p[0] - r[0], p[1] - r[1]); if (ikili) S.yaklas(ikili / d); ikili = d; } else if (!(f0 && e.pointerType !== "mouse")) S.cevir(dx, dy); });
  ["pointerup", "pointercancel"].forEach(function (n) { cv.addEventListener(n, function (e) { delete bas[e.pointerId]; ikili = 0; }); }); cv.addEventListener("wheel", function (e) { e.preventDefault(); if (ekran !== "menu") S.yaklas(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
  addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; var n = +e.key, y = { ArrowLeft: [-28, 0], ArrowRight: [28, 0], ArrowUp: [0, 28], ArrowDown: [0, -28] }[e.key]; if (ekran === "menu") return; if (y) { S.cevir(y[0], y[1]); e.preventDefault(); } if (e.key === "+" || e.key === "-") S.yaklas(e.key === "+" ? 0.85 : 1.18); if (ekran !== "vaka") return; if (n > 0 && n < 6) aletSec(ALET[n - 1][0]); if (e.key === "e" || e.key === "E") calis(); if (e.key === "Escape") { if (o.yer) { genel(); supheliCiz(); yerles(); } else if (o.alet) aletSec(o.alet); }
  });
  uzak.onclick = function () { genel(); supheliCiz(); yerles(); }; dug.onclick = function () { calis(); }; q("#vakalar").onclick = function () { clearTimeout(nT); clearTimeout(mesajT); menuAc(); };
  q("#takil").onclick = function () { if (ekran !== "vaka") return; harca(60); de(o.v.ipucu[Math.min(o.ipucu++, 1)], 9); };
  addEventListener("resize", function () { S.boyut(); yerles(); });

  /* ===== Kare ===== */
  var son = 0, dizT = 0; function kare(t) {
    requestAnimationFrame(kare); if (document.hidden) { son = t; return; } var dt = Math.min(0.05, (t - son) / 1000 || 0), i, p, x; son = t;
    if (o) {
      if (kosu) { H.adim(sahneS, kosu.tekrar ? o.ilk : etkin(), dt); if (!izle.length || sahneS.t - izle[izle.length - 1][0] > 0.03) izle.push(o.v.govde === "kol" ? [sahneS.t, sahneS.kol.motor, sahneS.kol.kol] : o.v.govde === "pno" ? [sahneS.t, sahneS.depo, sahneS.is] : [sahneS.t, sahneS.V]); if (!kosu.tekrar && o.sifir && sahneS.t > 2.2) S.ariza(o.a); if (kosu.tekrar && sahneS.t > 5.4 && o.v.govde !== "pno") sahneS.t = 0.3; if (o.uc && !kosu.tekrar) olcum(); if (sahneS.kop && !kosu.tekrar && !kosu.kop) { kosu.kop = true; de("Bağlantı koptu. Komut gitmiyor.", 5); } if (sahneS.t > kosu.son) kosuBitti(); }
      else if (o.v.govde === "pno" && ekran === "vaka" && sahneS.depo > 0.5) H.adim(sahneS, o.a, dt);
      if (!kosu && sahneS.elKol) { x = o.kolH * 45 - sahneS.kol.kol; sahneS.kol.kol = sahneS.kol.motor = Math.abs(x) < 0.3 ? o.kolH * 45 : sahneS.kol.kol + x * (sade ? 1 : Math.min(1, dt * 4)); if (Math.abs(x) >= 0.3) S.boya(); if (o.uc) olcum(); }
      if (o && saatG !== o.sure) { x = o.sure - saatG; saatG = Math.abs(x) < 1 || sade ? o.sure : saatG + x * Math.min(1, dt * 5); }
      if (o) { saat.textContent = (saatG < 0 ? "−" : "") + sureYaz(saatG); if (t - dizT > 60) { dizT = t; dizCiz(); } }
    } else if (!sade) S.cevir(-dt * 22, 0);
    if (S.kare(dt, sahneS, !!kosu || !!(o && o.v.govde === "pno" && ekran === "vaka" && sahneS.depo > 0.5))) noktaYerles();
  }
  function noktaYerles() { /* yakın noktalar birbirini iter, etiketler üst üste binmez */
    var n = noktalar.map(function (k) { var p = S.ekran(S.yer(k.id).p); return { k: k, x: p[0], y: p[1], ok: p[0] > kutu[0] + 8 && p[0] < kutu[0] + kutu[2] - 4 && p[1] > kutu[1] && p[1] < kutu[1] + kutu[3] }; }).filter(function (a) { a.k.e.classList.toggle("disi", !a.ok); return a.ok; }), t, i, j, a, b, d, e, x, y;
    for (t = 0; t < 8; t++) for (i = 0; i < n.length; i++) for (j = i + 1; j < n.length; j++) { a = n[i]; b = n[j]; x = b.x - a.x || 0.1; y = b.y - a.y; d = Math.hypot(x, y); if (d < 36) { e = (36 - d) / 2 / d; a.x -= x * e; a.y -= y * e; b.x += x * e; b.y += y * e; } }
    n.sort(function (a, b) { return b.y - a.y; }); var dolu = []; n.forEach(function (a) { a.k.e.style.transform = "translate(" + a.x.toFixed(1) + "px," + a.y.toFixed(1) + "px)"; var sp = a.k.e.querySelector("span"); if (!sp || a.k.ad) return; var w = sp.offsetWidth / 2 + 4, y0 = a.y - 34; dolu.forEach(function (q) { if (Math.abs(q[0] - a.x) < q[2] + w && Math.abs(q[1] - y0) < 37) y0 = q[1] - 37; }); dolu.push([a.x, y0, w]); sp.style.visibility = y0 - 18 < kutu[1] ? "hidden" : ""; sp.style.bottom = (38 + a.y - 34 - y0).toFixed(1) + "px"; });
  }
  menuAc(); requestAnimationFrame(kare); window.OYUN = { o: function () { return o; }, s: function () { return sahneS; }, basla: basla, kosuyor: function () { return !!kosu; }, ekran: function () { return ekran; } };
})();
