/* Çekiş pisti: üç kısa oyun. Fizik hesap.js, çizim sahne.js. */
(function () {
  "use strict";
  var D = document, B = D.body, H = HESAP, S, K = 4, $ = function (i) { return D.getElementById(i); };
  function say(v, n) { return v.toFixed(n || 0).replace(".", ","); }
  function hizYaz(v) { return say(v, v % 1 ? 1 : 0) + " m/s"; }
  function kucuk(s) { return s.toLocaleLowerCase("tr"); }
  function dugme(ata, ad, f, cls) { var b = D.createElement("button"); b.type = "button"; b.textContent = ad; if (cls) b.className = cls; b.onclick = f; ata.append(b); return b; }
  function bas(l, i) { l.forEach(function (b, j) { b.setAttribute("aria-pressed", j === i); }); }

  /* ===== İlerleme: biten turlar yalnız bu tarayıcıda durur ===== */
  var AD = "ep-sim-cekis", bitti = {};
  function oku() { try { var y = JSON.parse(localStorage.getItem(AD)); if (y && y.bitti && typeof y.bitti === "object") for (var k in y.bitti) if (/^(dur[0-4]|halat[0-4]|kaygan[0-2])$/.test(k) && y.bitti[k]) bitti[k] = 1; } catch (e) { /* kayıt yok, kapalı ya da bozuk */ } }
  function bitir(k, ses) { oku(); var i, yeni = !bitti[k], hep = true; bitti[k] = 1; for (i = 0; i < 13; i++) if (!bitti[i < 5 ? "dur" + i : i < 10 ? "halat" + (i - 5) : "kaygan" + (i - 10)]) hep = false; tin(yeni && hep ? "bitti" : ses || "hedef"); try { localStorage.setItem(AD, JSON.stringify({ bitti: bitti })); } catch (e) { /* kayıt kapalıysa oyun yine sürer */ } tikler(); }
  function ilk(ad, n) { for (var i = 0; i < n; i++) if (!bitti[ad + i]) return i; return -1; } /* ilk bitmemiş; hepsi bittiyse -1 */
  function tik(b, k) { if (!bitti[k] || b.querySelector(".tik")) return; b.insertAdjacentHTML("beforeend", '<svg class="tik" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg><span class="sr">, bitti</span>'); }
  function tikler() { dgmT.forEach(function (b, i) { tik(b, "dur" + i); }); dgm.rakip.forEach(function (b, i) { tik(b, "halat" + i); }); dgmN.forEach(function (b, i) { if (i) tik(b, "kaygan" + (i - 1)); }); }

  var oyun = "", hal = "", canli = false, sonT = 0, bos = 0, a = null;
  function ol(h) { hal = h; B.dataset.hal = h; yerles(); uyan(); }
  function yazilar(h, c) { $("baslik").textContent = h; $("cumle").textContent = c; }
  function dugmeler(ana, yan) { [["ana", ana], ["yan", yan]].forEach(function (q) { var b = $(q[0]); b.hidden = !q[1]; if (q[1]) { b.textContent = q[1][0]; b.onclick = q[1][1]; } }); $("ana").classList.remove("fren"); $("ana").disabled = false; $("ana").onpointerdown = null; }
  var darYerlesim = false;
  function yerles() { /* yazıların bıraktığı boş alan */
    var k = $("kuvvet"), panel = $("panel"), p = panel.getBoundingClientRect();
    var y = k.hidden ? 80 : k.getBoundingClientRect().bottom + 10;
    darYerlesim = getComputedStyle(panel).getPropertyValue("--pist-dar") === "1";
    var altta = darYerlesim && p.right >= innerWidth;
    var x = altta ? 24 : p.right + 8;
    a = { x: x, y: y, w: innerWidth - x - (altta ? 24 : 16), h: Math.max(1, (altta ? p.top : innerHeight) - 14 - y) };
  }

  function tin(ad) { if (window.TINI) TINI.cal(ad); }
  /* ===== 1. Tam çizgide dur ===== */
  var tur = 0, d, gorulen = 0, OLCEK = 0.5, PAY = 10, dgmT; /* PAY: turu bitiren en büyük uzaklık, cm */
  function dKur() { dgmT = H.TUR.map(function (t, i) { return dugme($("turlar"), String(i + 1), function () { tur = i; dHazir(); $("ana").focus({ preventScroll: true }); }); }); }
  function dHazir() {
    var t = H.TUR[tur]; d = new H.Dur(t); S.pistKur(t); S.durKoy(d, 0); $("yollar").hidden = true; $("turlar").hidden = false; bas(dgmT, tur);
    yazilar("Çizgide dur", t.ad + ", " + hizYaz(t.v) + ". Frene bas, sarı çizgiye en çok " + PAY + " cm uzakta dur."); dugmeler(["Başla", dKos]); ol("hazir");
  }
  function dKos() {
    d = new H.Dur(H.TUR[tur]); S.durKoy(d, 0); $("yollar").hidden = $("turlar").hidden = true; dugmeler(["Fren", dFren]); $("ana").classList.add("fren"); $("ana").onpointerdown = dFren; ol("kosu");
  }
  function dFren() { if (hal !== "kosu" || d.xf !== null) return; d.fren(); if (d.xf !== null) $("ana").disabled = true; }
  function dSon() {
    var c = d.cm(), t = H.TUR[tur], m = Math.abs(c); gorulen = Math.max(gorulen, tur + 1); if (!d.oto && m <= PAY) bitir("dur" + tur); else tin("yanlis"); $("turlar").hidden = false;
    yazilar(m <= 2 ? "Tam çizgide" : (m > 99 ? say(m / 100, 1) + " m" : m + " cm") + (c > 0 ? " önce" : " geçti"), d.oto ? "Frene basmadın; robot çizgiyi geçince kendi durdu." : t.n);
    var y = $("yollar"); y.textContent = ""; H.TUR.slice(0, gorulen).forEach(function (q, i) { var e = D.createElement("div"), s = D.createElement("span"), n = D.createElement("b"), u = D.createElement("i"), f = H.frenYolu(q.v, q.mu); s.textContent = hizYaz(q.v) + ", " + kucuk(q.ad); n.textContent = say(f * 100) + " cm"; u.style.width = f / 2.15 * 100 + "%"; if (i === tur) e.className = "simdi"; e.append(s, n, u); y.append(e); }); y.hidden = false; y.setAttribute("aria-label", "Fren yolları");
    var son = tur === H.TUR.length - 1; dugmeler(["Bir daha", dKos], [son ? "Baştan başla" : "Sonraki tur", function () { tur = son ? 0 : tur + 1; dHazir(); $("ana").focus({ preventScroll: true }); }]); ol("son"); $("ana").focus({ preventScroll: true });
  }
  function dAdim(dt) {
    var u = dt * OLCEK; if (hal === "kosu") { d.adim(u); S.durKoy(d, u); if (d.bitti) dSon(); } else S.durKoy(d, 0); S.yat(S.ben, hal === "kosu" ? d.a : 0, dt);
    var L = d.p.L, son = hal === "son", x = d.x + 1.2, g = 4.7, r = Math.min(84, a.h * 0.15); if (son) { var x0 = Math.min(d.xf, L) - 0.25, x1 = Math.max(d.x, L) + 0.35; if (x1 - x0 < 1.9) x0 = x1 - 1.9; x = (x0 + x1) / 2; g = x1 - x0; }
    var pist = a;
    if (darYerlesim) {
      var sol = Math.min(son ? d.xf : d.x, L) - 1.25;
      var sag = Math.max(d.x + 1.5, L + 0.75);
      x = (sol + sag) / 2;
      g = Math.max(son ? 2.5 : 4.7, sag - sol);
      r = Math.min(72, a.h * 0.14);
      if (!son) {
        var pay = r * 2 + 14;
        pist = { x: a.x, y: a.y + pay, w: a.w, h: Math.max(1, a.h - pay) };
      }
    }
    S.golge(x, 0, 14); S.buyutec(son ? [] : [{ o: S.ben, m: 1, x: a.x + a.w - r - 6, y: a.y + r + 6, r: r }]);
    return S.kamera({ b: [x * K, 0.7, 0.2 * K], d: son ? [0.02, 0.6, 1] : [-0.18, 0.5, 1], w: g * K, h: (darYerlesim ? 2.4 : son ? 1.5 : 1.9) * K, a: pist, hiz: son ? 3.2 : 9 }, dt);
  }

  /* ===== 2. Halat çekme ===== */
  var ri = 0, c = { kg: 50, teker: "orta", oran: 6 }, h2 = null, tahmin = 0, dgm = {}, SEC = [["kg", "Ağırlık", H.KG, function (v) { return v + " kg"; }], ["teker", "Tekerlek", Object.keys(H.TEKER), function (v) { return H.TEKER[v].ad; }], ["oran", "Dişli", H.ORAN, function (v) { return v + " : 1"; }]];
  function hKur() {
    var g = D.createElement("div"); g.className = "bolum"; g.setAttribute("role", "group"); g.setAttribute("aria-label", "Rakip"); dgm.rakip = H.RAKIP.map(function (r, i) { return dugme(g, r.ad, function () { ri = i; hHazir(); }); }); $("secim").append(g);
    SEC.forEach(function (q) { var s = D.createElement("div"), e = D.createElement("span"), u = D.createElement("div"); s.className = "sira"; u.className = "bolum"; e.textContent = q[1]; u.setAttribute("role", "group"); u.setAttribute("aria-label", q[1]); dgm[q[0]] = q[2].map(function (v) { return dugme(u, q[3](v), function () { tin("sec"); c[q[0]] = v; hHazir(); }); }); s.append(e, u); $("secim").append(s); });
    [["Ben", 1], ["", -1], ["Kimse", 0]].forEach(function (q) { dugme($("tahmin"), q[0], function () { tin("sec"); tahmin = q[1]; hCek(); }, "dugme"); });
  }
  function hHazir() {
    var r = H.RAKIP[ri], kl = r.kilit || {}, x; for (x in kl) c[x] = kl[x]; bas(dgm.rakip, ri); SEC.forEach(function (q) { bas(dgm[q[0]], q[2].indexOf(c[q[0]])); dgm[q[0]].forEach(function (b) { b.disabled = q[0] in kl; }); });
    h2 = null; S.rakipKur(ri); S.lastikTak(S.ben, c.teker); S.agirlikTak(S.ben, c.kg); S.halatKoy(null, 0); $("tahmin").children[1].textContent = r.ad; $("secim").hidden = $("tahmin").hidden = false; $("kuvvet").hidden = true; dugmeler();
    yazilar("Kim çeker?", r.ad + ": " + r.c.kg + " kg, " + kucuk(H.TEKER[r.c.teker].ad) + " tekerlek, " + r.c.oran + "\u00a0:\u00a01 dişli."); ol("hazir");
  }
  function hDon() { hHazir(); dgm.rakip[ri].focus({ preventScroll: true }); } /* basılan düğme gizlendi; klavye seçili rakipten sürsün */
  var cub = [];
  function cubukKur() {
    var k = $("kuvvet"); k.textContent = ""; cub = [["Sen", h2.A], [H.RAKIP[ri].ad, h2.B]].map(function (q) { var e = D.createElement("div"); e.innerHTML = '<h2><span></span><b></b></h2><div class="cubuk"><i></i><i></i><u></u></div><p><span>Motor ' + say(q[1].motor) + " N</span><span>Tutuş " + say(q[1].sinir) + " N</span></p>"; e.querySelector("span").textContent = q[0]; e.querySelector("u").style.left = q[1].sinir / 7.4 + "%"; k.append(e); return { s: q[1], b: e.querySelector("b"), i: e.querySelectorAll("i") }; }); k.hidden = false;
  }
  function cubuk() { cub.forEach(function (o) { var g = h2.ger, F = Math.min(o.s.motor * g, g < 1 ? o.s.sinir : o.s.F); o.b.textContent = say(F) + " N"; o.i[0].style.width = o.s.motor * g / 7.4 + "%"; o.i[1].style.width = F / 7.4 + "%"; }); }
  function hCek() { h2 = new H.Halat(Object.assign({}, c), H.RAKIP[ri].c); $("secim").hidden = $("tahmin").hidden = true; cubukKur(); cubuk(); yazilar("Çekiyorlar", "Beyaz çentik tutuş sınırı: motor onu geçerse tekerlek patinaj yapar."); dugmeler(); ol("kosu"); }
  function hSon() {
    bitir("halat" + ri, tahmin === h2.kim ? "hedef" : "yanlis");
    var r = H.RAKIP[ri].ad, k = h2.kim, kay = k > 0 ? h2.B : h2.A, n = k === 0 ? "kuvvetler neredeyse eşit, halat yerinden oynamadı." : h2.A.patinaj && h2.B.patinaj ? "ikisi de patinaj yaptı, tutuşu çok olan çekti." : kay.patinaj ? (k > 0 ? r + " patinaja geçti" : "tekerleklerin patinaja geçti") + ", kayan tekerlek daha az çeker." : k > 0 ? r + " yere tutundu ama dişlisi zayıf kaldı." : "tekerleklerin tutundu ama dişlin zayıf kaldı.";
    yazilar(k > 0 ? "Sen çektin" : k < 0 ? r + " çekti" : "Kimse çekemedi", (tahmin === k ? "Bildin: " : "Tahminin tutmadı: ") + n); dugmeler(["Ayarı değiştir", hDon], [ri === H.RAKIP.length - 1 ? "Baştan başla" : "Sonraki rakip", function () { ri = (ri + 1) % H.RAKIP.length; hDon(); }]); ol("son"); $("ana").focus({ preventScroll: true });
  }
  function hAdim(dt) {
    var don = false; if (hal === "kosu") { h2.adim(dt); cubuk(); S.halatKoy(h2, dt); if (h2.bitti) hSon(); }
    else if (hal === "son" && Math.abs(h2.wa) + Math.abs(h2.wb) > 0.01) { don = true; h2.wa *= Math.exp(-dt * 6); h2.wb *= Math.exp(-dt * 6); S.halatKoy(h2, dt); } /* motorlar kapandı, tekerler yavaşça durur */
    var g = hal === "kosu" ? h2.ger * 2.5 : 0, r = Math.min(120, a.h * 0.22); S.yat(S.ben, g, dt); S.yat(S.rak, g, dt);
    if (darYerlesim) r = Math.min(r, 96, a.w * 0.18);
    S.buyutec([{ o: S.ben, m: S.sag, x: a.x + a.w * 0.22, y: a.y + a.h - r - 4, r: r }, { o: S.rak, m: 0, x: a.x + a.w * 0.78, y: a.y + a.h - r - 4, r: r }]);
    S.golge(0, 0, 15); return S.kamera({ b: [0, 1.1, 0], d: [0, 0.36, 1], w: (darYerlesim ? 5.4 : 4.75) * K, h: (darYerlesim ? 2.2 : 1.25) * K, a: { x: a.x, y: a.y, w: a.w, h: Math.max(1, a.h - r * 2 - 8) }, hiz: 5 }, dt) || don;
  }

  /* ===== 3. Ya olmasaydı ===== */
  var NEY = ["Hepsi yerinde", "Tutuşu azalt", "Tamponu çıkar", "Freni kapat"], ne = 0, k3, kn, t3 = 0, dgmN;
  function kKur() { kn = H.kosu({ mu: 1, tampon: true, fren: true }); dgmN = NEY.map(function (q, i) { return dugme($("neyok"), q, function () { tin("sec"); ne = i; kHazir(); }); }); $("mu").oninput = kHazir; }
  function kHazir() {
    bas(dgmN, ne); $("neyok").hidden = false; $("kaydir").hidden = ne !== 1; $("kad").textContent = "Tutuş: %" + $("mu").value; $("olcum").hidden = true; k3 = kn; t3 = 0;
    S.ben.parca.bumper.visible = ne !== 2; S.zemin3(ne === 1 ? $("mu").value / 100 : 1); S.parkurKoy(kn, 0, 0, null); S.izBoy(S.izB, 0); yazilar("Ya olmasaydı?", ["Robot döner, kutuda durur, kızağı iter; önce bunu izle.", "Zemin kayganlaşır, motor ve fren aynı kalır.", "Tampon sökülür, robot 7 kg hafifler.", "Robot hızlanır ve döner ama fren yapamaz."][ne]); dugmeler(["Koştur", kKos]); ol("hazir");
  }
  function kKos() { k3 = ne ? H.kosu({ mu: ne === 1 ? $("mu").value / 100 : 1, tampon: ne !== 2, fren: ne !== 3 }) : kn; t3 = 0; S.izYaz(S.izB, k3.kare); S.izYaz(S.izN, kn.kare); S.renk3(ne ? "#ea6565" : "#9fc5ad"); $("neyok").hidden = $("kaydir").hidden = $("olcum").hidden = true; yazilar(NEY[ne], ne ? "Yarı saydam robot, her şey yerindeyken gittiği yolu gösterir." : "Yeşil iz robotun yolu."); dugmeler(["Sonucu göster", function () { t3 = Math.max(k3.t, kn.t); }]); ol("kosu"); }
  function cmm(v) { return v >= 1 ? say(v, 1) + " m" : say(v * 100) + " cm"; }
  function kSon() {
    if (ne > 1 || ne === 1 && !k3.itti) bitir("kaygan" + (ne - 1));
    var k = k3, h, n, sap = k.sapma > 0.05, tas = k.tasma === null || k.tasma > 0.12; if (!ne) { h = "Döndü, durdu, itti"; n = "Şimdi bir şeyi kapat, neyin kaybolduğunu gör."; }
    else if (ne === 1) { if (k.son === "kalkamadi") { h = "Kalkamadı"; n = "Tutuş yoksa motor tekerleği boşa döndürür, robot yerinde kalır."; } else if (sap || tas) { h = sap ? "Dönemedi, duramadı" : "Geç durdu"; n = "Robotu döndüren de durduran da tekerleğin yere tutunmasıydı."; } else if (!k.itti) { h = "Kızağı itemedi"; n = "Döndü ve durdu, ama kızağı itmek için 500 N gerekiyordu."; } else { h = "Yine başardı"; n = "Bu kadar tutuş parkura yetiyor; biraz daha azalt."; } }
    else if (ne === 2) { h = "Kızağı itemedi"; n = "Aynı yerde durdu; ama hafifleyince yere daha az bastı, itme gücü düştü."; } else { h = "Duramadı"; n = "Virajı döndü ama yavaşlayamadı; robotu kızak durdurdu."; }
    var o = $("olcum"); o.textContent = ""; [["Viraj", k.viraj ? sap ? cmm(k.sapma) + " saptı" : "Tamam" : "Varamadı", sap || !k.viraj], ["Duruş", k.tasma === null ? k.son === "kalkamadi" ? "Varamadı" : "Duramadı" : tas ? cmm(k.tasma) + " taştı" : "Tamam", tas], ["İtme sınırı", say(k.it) + " N", k.it < H.P.kizak.F]].forEach(function (q) { var e = D.createElement("div"), b = D.createElement("b"); if (q[2]) e.className = "kotu"; b.textContent = q[1]; e.append(q[0], b); o.append(e); }); o.hidden = false;
    $("neyok").hidden = false; $("kaydir").hidden = ne !== 1; yazilar(h, n); dugmeler(["Bir daha", kKos]); ol("son"); $("ana").focus({ preventScroll: true });
  }
  function kAdim(dt) {
    var u = Math.max(k3.t, kn.t), kos = hal === "kosu"; if (kos) t3 = Math.min(u, t3 + dt); if (hal !== "hazir") S.parkurKoy(k3, t3, kos ? dt : 0, ne ? kn : null); if (kos && t3 >= u) kSon();
    var A = H.P.alan, x = (A[0] + A[2]) / 2, y = (A[1] + A[3]) / 2, r = Math.min(84, a.h * 0.13);
    var parkur = a;
    if (darYerlesim) {
      r = Math.min(72, r);
      var pay = r * 2 + 14;
      parkur = { x: a.x, y: a.y + pay, w: a.w, h: Math.max(1, a.h - pay) };
    }
    S.golge(x, y, 18); S.buyutec([{ o: S.ben, m: 1, x: a.x + r + 6, y: a.y + r + 6, r: r }]);
    return S.kamera({ b: [x * K, 0, -y * K], d: [0, 1, 0.6], w: (A[2] - A[0] + 1.3) * K, h: (A[3] - A[1]) * 1.02 * K, a: parkur, hiz: 5 }, dt);
  }

  /* ===== Sekmeler ve döngü ===== */
  var OYUN = { dur: [dHazir, dAdim, "Sayılar örnek değerdir. Görüntü yarı hızda."], halat: [hHazir, hAdim, "Kuvvetler ve ağırlıklar örnek değerdir."], kaygan: [kHazir, kAdim, "Sayılar örnek değerdir."] };
  function ac() {
    var y = location.hash.slice(1); if (!OYUN[y]) y = "dur"; oyun = y; B.dataset.oyun = y; Array.prototype.forEach.call($("oyunlar").children, function (e) { if (e.hash === "#" + y) e.setAttribute("aria-current", "page"); else e.removeAttribute("aria-current"); });
    $("kuvvet").hidden = $("tahmin").hidden = true; $("ornek").textContent = OYUN[y][2]; S.oyun(y); OYUN[y][0]();
  }
  /* Açık görev ve süre korunur. Modal pencere, tahmin sorusu dahil arka planı kilitler. */
  var dar = $("dar");
  dar.oncancel = function (o) { o.preventDefault(); };
  function pencere() {
    if (innerWidth < 768) { if (!dar.open) dar.showModal(); }
    else if (dar.open) dar.close();
  }
  pencere();
  function uyan() { bos = 0; if (!canli) { canli = true; sonT = 0; requestAnimationFrame(kare); } }
  function kare(t) { /* her şey durunca çizim de durur */
    if (dar.open) { canli = false; return; } if (!canli) return; requestAnimationFrame(kare); if (D.hidden || !S.gec(t)) return; var dt = sonT ? Math.min(0.05, (t - sonT) / 1000) : 0.016; sonT = t; adim(dt); if (bos > 20) canli = false;
  }
  function adim(dt) { var kay = OYUN[oyun][1](dt); S.ciz(); bos = hal === "kosu" || kay || Math.abs(S.ben.rb.rotation.z) > 0.0004 ? 0 : bos + 1; }
  addEventListener("keydown", function (o) { if (dar.open) return; /* boşluk ana düğmedir; frende basılır basılmaz tutar */
    var dgmde = o.target.closest && o.target.closest("button,input,a"); if (o.key !== " " && o.key !== "Enter") return;
    if (oyun === "dur" && hal === "kosu") { if (dgmde && dgmde.tagName === "A") return; o.preventDefault(); if (!o.repeat) dFren(); return; } if (o.repeat || dgmde || $("ana").hidden) return; o.preventDefault(); $("ana").click();
  });
  $("alan").addEventListener("pointerdown", function () { if (oyun === "dur") dFren(); });
  addEventListener("hashchange", ac); addEventListener("resize", function () { pencere(); if (dar.open || !S) return; S.boy(); yerles(); uyan(); }); D.addEventListener("visibilitychange", function () { sonT = 0; });
  Promise.all([D.fonts.load('600 40px "IBM Plex Sans"', "5m"), D.fonts.load('500 17px "IBM Plex Sans"')]).catch(function () { /* yazı tipi gelmezse yedeği kullanılır */ }).then(function () {
    S = window.SAHNE(); if (!S) { $("yok").hidden = false; return; }
    S.ben.mods.forEach(function (m, i) { if (m.userData.x > 0 && m.userData.y > 0) S.sag = i; }); dKur(); hKur(); kKur(); oku(); tikler(); tur = Math.max(0, ilk("dur", 5)); ri = Math.max(0, ilk("halat", 5)); ne = ilk("kaygan", 3) + 1; if (ne === 1) ne = 0; /* hiç kapatılmadıysa önce olağan koşu */
    if (!location.hash) { var s = ilk("dur", 5) >= 0 ? "" : ilk("halat", 5) >= 0 ? "#halat" : ilk("kaygan", 3) >= 0 ? "#kaygan" : ""; if (s) history.replaceState(null, "", s); } ac(); window.SIM = { adim: adim, S: S, durum: function () { return { oyun: oyun, hal: hal, d: d, h: h2, k: k3, t: t3, a: a, canli: canli }; } }; /* deneme betikleri için */
  });
})();
