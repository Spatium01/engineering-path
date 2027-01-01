/* Maç kaydı dedektifi: 2:40'lık örnek kayıtta sorunun başladığı an bulunur, sonra nedeni seçilir.
   Çizgiler gerçek maçtan değil, aşağıdaki basit modelden çıkar: gerilim = akünün boş gerilimi − akım × direnç.
   Kaynaklı: 6,75 V kesme, 7,5 V geri gelme; 0,020 Ω üstü aküyü maçta kullanmamak önerilir; gevşek kutup 30 sn ve daha uzun kopma; 40 A kesici 80 A'de 5–60 sn, tipik 18 sn; maç 20 + 140 sn.
   Kalan her sayı (sürüş akımları, 0,012 Ω akü + 0,008 Ω kablo, telsiz ve kodun dönüş süresi, kesicinin soğuma süresi) örnek değerdir. Çözülen vakalar "ep-dedektif" kaydında durur. */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var KES = 6.75, GERI = 7.5, SURE = 160, DT = 0.1, N = SURE / DT + 1;
  /* adresler 2026-12-29'da okundu */
  var KAYNAK = {
    cokme: ["WPILib, Systemcore Brownout", "https://docs.wpilib.org/en/stable/docs/software/systemcore-info/systemcore-brownouts.html"],
    aku: ["WPILib, Robot Battery Basics", "https://frcdocs.readthedocs.io/en/latest/docs/hardware/hardware-basics/robot-battery.html"],
    kesici: ["REV, ATO kesici veri sayfası", "https://www.revrobotics.com/content/docs/REV-11-1860-1863-DS.pdf"],
    telsiz: ["Vivid-Hosting, telsizin bağlanması", "https://frc-radio.vivid-hosting.net/overview/wiring-your-radio"],
    mac: ["FIRST, 2026 oyun kılavuzu (maç süresi)", "https://firstfrc.blob.core.windows.net/frc2026/Manual/2026GameManual.pdf"]
  };
  var NEDEN = { telsiz: "Telsizin bağlantısı koptu", cokme: "Çok akım çekildi, gerilim çöktü", sikisma: "Bir motor sıkıştı", kod: "Kod yeniden başladı", sorunsuz: "Sorun yok, sürücü durdu", zayif: "Akü zayıf", gevsek: "Akü kablosu gevşek", kesici: "Kesici attı" };
  /* s: belirti; x: cevap (sn), yoksa gerilimin sınırı ilk geçtiği an; son: bandın bittiği an; yer: robotta parlayan parça; o: yanlış seçenek -> onu çürüten iz
     tek: önce yalnız bağlantı çizgisi görünür, neden sorulunca ötekiler de açılır
     sakin: [baş, son, akım] o arada sürüş akımı; ek: [baş, son, amper] üstüne binen yük; bag: [baş, son, seviye] 0 kopuk, 1 kod yok; yok: [baş, son] kayıt kapalı */
  var VAKA = [
    { id: "telsiz", s: "Robot dondu, sürücünün komutları gitmedi. Hangi anda?", tohum: 3, tek: 1, x: 52, son: 78, bag: [[52, 78, 0]], yer: "telsiz", ad: "Telsiz", n: "Gerilim düşmedi, kayıt da sürdü: robotta elektrik var, telsizle bağlantı yok. Önce güç, sonra ağ kablosuna bak.", o: { cokme: "Gerilim o anda 12 V dolayında. Çökseydi 6,75 V’un altını görürdün.", gevsek: "Akü kablosu ayrılsaydı kayıt da kesilirdi. Burada sürüyor." }, k: ["telsiz", "cokme"] },
    { id: "cokme", s: "İtişmede robot kesik kesik gitti. İlk ne zaman?", tohum: 8, zorla: [106, 122, 330], son: 122, yer: "pano", ad: "PDH", n: "Akım 300 A’ya yaklaşınca gerilim 6,75 V’un altına indi, Systemcore motorları kesti. Akımı PDH, yani güç dağıtım kutusu dağıtır.", o: { telsiz: "Bağlantı çizgisine bak, hiç inmedi.", zayif: "Akü sağlam: maç boyunca 150 A’de bile 9 V’un üstünde kaldı." }, k: ["cokme"] },
    { id: "sikisma", s: "Toplayıcı kolu kalkmadı, motor uğuldadı. Ne zaman?", tohum: 5, x: 60, son: 74, sakin: [56, 80, 4], ek: [[60, 74, 55]], yer: "motor", ad: "Kol motoru", n: "Robot dururken akım 60 A dolayında dümdüz kaldı. Dönmeyen motor akım çekmeyi sürdürür ve ısınır.", o: { kesici: "Kesici atsaydı akım birden sıfıra inerdi. Burada düz sürüyor.", sorunsuz: "Sürücü durdu ama akım durmadı. Bir şey hâlâ akım çekiyor." }, k: ["kesici"] },
    { id: "kod", s: "Robot birkaç saniye dondu, sonra kendine geldi. Ne zaman?", tohum: 11, x: 97, son: 106, bag: [[97, 106, 1]], yer: "sys", ad: "Systemcore", n: "Telsiz bağlı, akü sağlam. Yalnız robot kodu yok. Program hata verip kapandı ve baştan açıldı.", o: { telsiz: "Bağlantı “Kopuk” değil, “Kod yok” yazıyor. Telsiz çalışıyor.", cokme: "Gerilim sınıra hiç yaklaşmadı." }, k: ["cokme"] },
    { id: "sorunsuz", s: "Robot uzun süre kıpırdamadı. Ne zaman durdu?", tohum: 14, x: 88, son: 114, sakin: [88, 114, 4], yer: null, ad: "Robotta arıza yok", n: "Üç çizgi de sağlam: gerilim yüksek, akım az, bağlantı tam. Robot komut bekliyordu. Arıza aramadan önce sürücüye sor.", o: { telsiz: "Bağlantı çizgisi hiç inmedi.", sikisma: "Sıkışan motor akım çeker. Burada akım neredeyse sıfır." }, k: ["mac"] },
    { id: "zayif", s: "Maçın sonuna doğru robot teklemeye başladı. İlk ne zaman?", tohum: 47, R: 0.038, bos: [12.4, 10.9], son: 160, yer: "aku", ad: "Akü", n: "Yük olağan, ama gerilim maçın başından beri derin düşüyor ve sonunda sınırı geçti. İç direnci 0,020 Ω’u aşan aküyü maçta kullanmamayı düşün.", o: { cokme: "Gerilim çöktü ama akım çok değildi, 200 A’yı bile bulmadı.", sikisma: "Akım inip çıkıyor, bir yerde düz kalmıyor." }, k: ["aku", "cokme"] },
    { id: "gevsek", s: "Çarpışmadan sonra robot tamamen kapandı. Ne zaman?", tohum: 27, x: 83, son: 118, yok: [83, 118], bag: [[83, 122, 0]], yer: "kutup", ad: "Akü kutbu", n: "Akım azken gerilim bir anda sıfırlandı ve kayıt kesildi. Elektrik gitti, Systemcore baştan açıldı. Kutup cıvatası sıkı olmalı.", o: { telsiz: "Telsiz kopunca kayıt sürer. Burada üç çizgi birden bitti.", cokme: "Çökme yüksek akımda olur ve hemen toparlar. Burada akım azdı." }, k: ["aku", "cokme"] },
    { id: "kesici", s: "Kol durdu, kendi kendine çalıştı, yine durdu. İlk duruş ne zaman?", tohum: 33, x: 78, son: 104, sakin: [56, 110, 14], ek: [[60, 78, 80], [83, 91, 80], [96, 104, 80]], yer: "kesici", ad: "40 A kesici", n: "40 A’lik kesiciden 18 saniye 80 A geçti, kesici ısınıp attı. Soğuyunca kendi kapandı. Akım basamak gibi inip çıkar.", o: { sikisma: "Yalnız sıkışsaydı akım düz kalırdı. Burada kesilip geri geliyor.", kod: "Kod kapansaydı bağlantı satırında “Kod yok” yazardı." }, k: ["kesici"] }
  ];
  /* sonucun altındaki tek ders bağlantısı; konusunu gerçekten işleyen ders yoksa yazılmaz */
  var DERSI = { telsiz: ["e00l02", "Beyin ve ağ"], cokme: ["e06l03", "Gerilim çökmesi"], sikisma: ["m11l01", "Motorun karakteri"], sorunsuz: ["r10l02", "Kayıtlara bak"], zayif: ["e06l01", "Akünün içindeki direnç"], gevsek: ["e10l06", "Sağlam bağlantı"], kesici: ["e00l05", "Doğru kesici, doğru kablo"] };
  function rasgele(t) { return function () { t = t + 0x6D2B79F5 | 0; var r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
  function icinde(a, t) { return a && t >= a[0] - 1e-6 && t < a[1] - 1e-6; }
  /* v: gerilim (null = kayıt kapalı), a: akım, b: bağlantı (2 bağlı, 1 kod yok, 0 kopuk), yol: tekerin aldığı yol (örnek) */
  function uret(o) {
    var r = rasgele(o.tohum), K = { v: [], a: [], b: [], yol: [] }, bas = 0, son = 0, hedef = 0, vurus = 0, I = 3, kes = false, f = 1, yol = 0, i, t, y, q, V, R = o.R || 0.02, bos = o.bos || [12.7, 12.2];
    for (i = 0; i < N; i++) {
      t = i * DT; if (t >= son) { bas = t; son = t + 1.6 + r() * 3.6; hedef = r() < 0.3 ? 8 + r() * 14 : 45 + r() * 65; vurus = hedef > 40 ? 25 + r() * 30 : 0; }
      y = hedef + vurus * Math.exp(-(t - bas) / 0.7); if (icinde(o.zorla, t)) y = o.zorla[2]; if (icinde(o.sakin, t)) y = o.sakin[2]; I += (y - I) * 0.3; y = I + (r() - 0.5) * Math.min(9, I * 0.3);
      yol += Math.max(0, y - 18) * 0.004; (o.ek || []).forEach(function (e) { if (icinde(e, t)) y += e[2]; });
      q = 2; (o.bag || []).forEach(function (e) { if (icinde(e, t)) q = e[2]; }); if (q < 2) { y = 3 + r() * 0.8; I = 3; yol = K.yol[i - 1] || 0; }
      if (kes) { y = 4; f = 0.1; } else { f = Math.min(1, f + DT / 2.2); y = 3 + (y - 3) * f; } V = bos[0] + (bos[1] - bos[0]) * t / SURE - y * R; if (kes) kes = V < GERI; else kes = V < KES;
      if (icinde(o.yok, t)) { V = t < o.yok[0] + DT / 2 ? 0 : null; y = V === null ? null : 0; } K.v.push(V); K.a.push(y); K.b.push(q); K.yol.push(yol);
    }
    K.x = o.x != null ? o.x : K.v.findIndex(function (v) { return v !== null && v < KES; }) * DT; return K;
  }
  var PAY = 4;
  function bak(K, t) { return Math.abs(t - K.x) <= PAY + 1e-6 ? 0 : t < K.x ? 1 : -1; } /* 0 buldu, 1 daha sonra, -1 daha önce */
  function sn(t) { t = Math.round(t); return Math.floor(t / 60) + ":" + ("0" + t % 60).slice(-2); }
  if (typeof module !== "undefined") { module.exports = { DERSI: DERSI, VAKA: VAKA, NEDEN: NEDEN, KAYNAK: KAYNAK, KES: KES, GERI: GERI, SURE: SURE, DT: DT, PAY: PAY, uret: uret, bak: bak, sn: sn }; return; }

  /* ---------- robot ---------- */
  var az = { get matches() { return MQ.matches || !!KAYIT.K.az; } }, MQ = matchMedia("(prefers-reduced-motion:reduce)"), PI = Math.PI;
  var ROB = (function () {
    var T = window.THREE, r, cv = document.createElement("canvas"); if (!T) return null; try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return null; } cv.setAttribute("aria-hidden", "true");
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.55; r.setClearColor(0, 0);
    var s = new T.Scene(), kam = new T.PerspectiveCamera(20, 1, 0.1, 100), g = new T.DirectionalLight(0xffffff, 1.7), rob = ROBOT.robot(), P = rob.userData.parts, w = 1, h = 1; s.environment = ISIK(r); g.position.set(4, 8, 6); s.add(g, rob); kam.layers.enable(1);
    /* parlayan parça: [orta, kutu, bakış yönü, yükseklik açısı, uzaklık yarıçapı] */
    var YER = { aku: [[-1, 0.55, 0], [0.74, 0.38, 0.82], 0.9, 0.8, 0.95], kutup: [[-0.65, 0.61, 0.2], [0.2, 0.16, 0.22], 1.1, 0.75, 0.7], pano: [[0.22, 0.28, 0.32], [0.78, 0.2, 0.6], 0.2, 1.2, 0.95], kesici: [[0.56, 0.38, 0.33], [0.12, 0.14, 0.16], 0.7, 0.9, 0.6], sys: [[0.66, 0.27, -0.36], [0.74, 0.22, 0.5], 0.7, 1, 0.9], telsiz: [[-0.5, 1.32, -1.25], [0.56, 0.44, 0.2], PI - 0.35, 0.3, 0.95], motor: [[0.43, 0.5, 0.83], [0.34, 0.3, 0.42], PI + 0.3, 0.75, 0.9] };
    var isik = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: EP.col("#fbbf24"), transparent: true, opacity: 0, depthTest: false })), kafes = new T.Group(), sari = new T.MeshBasicMaterial({ color: EP.col("#fbbf24"), transparent: true, depthTest: false }); isik.renderOrder = 9; s.add(isik, kafes);
    for (var kb = 0; kb < 12; kb++) { var cb = new T.Mesh(isik.geometry, sari); cb.renderOrder = 10; kafes.add(cb); } /* kutunun on iki kenarı */
    var UST = ["hopper", "shooter", "climb", "intake"], hedef = null, u = 0, GENEL = [[0, 0.95, 0], null, 0.75, 0.32, 2.35], et, kirli = true;
    function karis(a, b, k) { return a + (b - a) * k; }
    function ciz(z) {
      var e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(2 - 2 * u, 3) / 2, y = hedef ? YER[hedef] : GENEL, a = karis(GENEL[2], y[2], e), b = karis(GENEL[3], y[3], e), R = karis(GENEL[4], y[4], e) / Math.tan(10 * PI / 180) / Math.min(1, w / h), m = [0, 1, 2].map(function (i) { return karis(GENEL[0][i], y[0][i], e); });
      UST.forEach(function (k) { if (k === "intake" && hedef === "motor") return; P[k].position.y = P[k].userData.home.y + e * 3.4; P[k].visible = e < 0.86; }); kam.position.set(m[0] + Math.sin(a) * Math.cos(b) * R, m[1] + Math.sin(b) * R, m[2] + Math.cos(a) * Math.cos(b) * R); kam.lookAt(m[0], m[1], m[2]); kam.updateMatrixWorld();
      isik.visible = kafes.visible = !!hedef && e > 0.7; if (isik.visible) { var ka = R * 0.0022; kafes.position.fromArray(y[0]); kafes.children.forEach(function (c, i) { var x = Math.floor(i / 4), p = [0, 0, 0], q = [ka, ka, ka], j = (x + 1) % 3, l = (x + 2) % 3; q[x] = y[1][x] + ka; p[j] = (i & 1 ? 1 : -1) * y[1][j] / 2; p[l] = (i & 2 ? 1 : -1) * y[1][l] / 2; c.position.fromArray(p); c.scale.fromArray(q); }); sari.opacity = (e - 0.7) / 0.3; isik.position.fromArray(y[0]); isik.scale.fromArray(y[1]); isik.material.opacity = (e - 0.7) / 0.3 * (az.matches ? 0.24 : 0.24 + 0.14 * Math.sin(z / 260)); }
      if (et) { var on = hedef && e > 0.9; et.classList.toggle("var", !!on || et.dataset.hep === "1"); if (on) { var q = { x: 0, y: -9 }, v = new T.Vector3(), ew = et.offsetWidth; for (var i = 0; i < 8; i++) { v.set(y[0][0] + (i & 1 ? 0.5 : -0.5) * y[1][0], y[0][1] + (i & 2 ? 0.5 : -0.5) * y[1][1], y[0][2] + (i & 4 ? 0.5 : -0.5) * y[1][2]).project(kam); q.x += v.x / 8; q.y = Math.max(q.y, v.y); } et.style.transform = "translate(" + Math.max(0, Math.min(w - ew, (q.x + 1) / 2 * w - ew / 2)) + "px," + Math.max(0, (1 - q.y) / 2 * h - et.offsetHeight - 10) + "px)"; } }
      r.render(s, kam);
    }
    var son = 0; requestAnimationFrame(function don(z) { requestAnimationFrame(don); var dt = Math.min(0.05, (z - son) / 1000 || 0); son = z; if (document.hidden || !cv.isConnected) return; if (hedef && u < 1) { u = az.matches ? 1 : Math.min(1, u + dt / 1.5); kirli = true; } if (kirli || hedef && !az.matches) { kirli = false; ciz(z); } });
    return {
      cv: cv, boyut: function () { var k = cv.parentNode; if (!k) return; w = Math.max(1, k.clientWidth); h = Math.max(1, k.clientHeight); r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); kirli = true; },
      sifirla: function (e) { UST.forEach(function (k) { P[k].visible = true; P[k].position.y = P[k].userData.home.y; }); hedef = null; u = 0; et = e; kirli = true; }, goster: function (k) { hedef = k; if (!k && et) { et.dataset.hep = "1"; } kirli = true; },
      sur: function (yol) { rob.userData.mods.forEach(function (m) { m = m.userData || m; m.wheel.rotation.z = -yol; }); kirli = true; }
    };
  })();

  /* ---------- sayfa ---------- */
  if (KAYIT.K.az) document.documentElement.dataset.az = ""; /* css geçişleri de dursun */
  var kok = document.getElementById("ded"), NS = "http://www.w3.org/2000/svg", cozulen, no, a, K, t, asama, olcu, BAG = ["Kopuk", "Kod yok", "Bağlı"];
  try { cozulen = JSON.parse(localStorage.getItem("ep-dedektif")); } catch (e) { cozulen = null; } if (!Array.isArray(cozulen)) cozulen = [];
  function n(ad, sinif, yazi) { var e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; }
  function g(ad, o, yazi) { var e = document.createElementNS(NS, ad), i; for (i in o) e.setAttribute(i, o[i]); if (yazi != null) e.textContent = yazi; return e; }
  function dugme(yazi, f, sinif) { var d = n("button", "dugme" + (sinif ? " " + sinif : ""), yazi); d.type = "button"; d.onclick = f; return d; }
  function bul(s) { return kok.querySelector(s); }

  /* düğmeler yer değiştirince ilk yarım saniyedeki tık ve basılı tutulan tuş sayılmaz: çift tık sonucu atlamasın */
  var degisti = 0; function taze() { degisti = performance.now(); }
  kok.addEventListener("click", function (e) { if (e.target.closest(".alt .dugme") && performance.now() - degisti < 500) { e.preventDefault(); e.stopPropagation(); } }, true);
  kok.addEventListener("keydown", function (e) { if (e.repeat && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); } }, true);

  function ac(i) {
    taze(); no = i; a = VAKA[no]; K = uret(a); t = K.x > 80 ? 24 : 132; asama = 0;
    var sol = n("section", "sor"), h = n("h1", "", a.s), ad = n("p", "ad"), rb = n("div", "robot"), et = n("p", "etiket", a.ad), sag = n("section", "tablo"), alt = n("div", "alt"), d = n("p", "neden", a.tek ? "Çizgi robotun bağlantısı. Dikey çizgiyi koptuğu ana sürükle." : "Dikey çizgiyi sorunun başladığı ana sürükle."), s = g("svg", { "class": "kayit", role: "slider", tabindex: 0, "aria-label": "Maç zamanı", "aria-valuemin": 0, "aria-valuemax": SURE });
    h.tabIndex = -1; d.setAttribute("role", "status"); ad.append(n("b", "", "Örnek kayıt"), n("span", "", no + 1 + " / " + VAKA.length)); if (ROB) rb.append(ROB.cv); rb.append(et); sol.append(ad, h, rb); sag.append(s, n("dl", "okuma")); alt.append(d, dugme("Burası", birak, "bak"));
    kok.className = "ded"; kok.replaceChildren(KAYIT.ust("kayit-dedektifi.html", "index.html"), sol, sag, alt); scrollTo(0, 0); if (ROB) ROB.sifirla(et); boyut(); surukle(s); h.focus({ preventScroll: true });
  }
  function tek() { return a.tek && !asama; }
  /* üç şerit aynı zaman ekseninde: gerilim, akım, bağlantı */
  function boyut(tekrar) {
    var s = bul(".kayit"); if (!s) return; if (ROB) ROB.boyut(); var w = s.clientWidth, h = s.clientHeight, L = w < 560 ? 58 : 72, bos = h - 26 * 3 - 52, bag = Math.max(36, bos * 0.22), v = (bos - bag) * 0.54, ak = (bos - bag) * 0.46; /* bağlantı şeridi en az 36: üç yazısı üst üste binmesin */
    olcu = { w: w, h: h, l: L, r: w - 12, v: [26, 26 + v], a: [52 + v, 52 + v + ak], b: [88 + v + ak, h - 50], alt: h - 44 }; if (tek()) { olcu.b = [h * 0.28, h * 0.66]; olcu.v = [h * 0.28 - 14, h * 0.28]; } s.setAttribute("viewBox", "0 0 " + w + " " + h); ciz(); if (s.clientHeight !== h && !tekrar) boyut(true); /* okuma kutuları dolunca yükseklik değişir */
  }
  function X(z) { return olcu.l + (olcu.r - olcu.l) * z / SURE; } function Yv(v) { return olcu.v[1] - (olcu.v[1] - olcu.v[0]) * v / 14; } function Ya(v) { return olcu.a[1] - (olcu.a[1] - olcu.a[0]) * v / 360; } function Yb(v) { return olcu.b[1] - (olcu.b[1] - olcu.b[0]) * v / 2; }
  function yol(l, Y, koseli) { var p = "", bos = true, i, y, e; for (i = 0; i < N; i++) { if (l[i] === null) { bos = true; continue; } y = Y(l[i]).toFixed(1); if (koseli && i && i < N - 1 && l[i] === l[i - 1] && l[i] === l[i + 1]) continue; if (koseli && i && l[i] !== l[i - 1]) p += "L" + X(i * DT).toFixed(1) + " " + e; p += (bos ? "M" : "L") + X(i * DT).toFixed(1) + " " + y; e = y; bos = false; } return p; }
  function ciz() {
    var s = bul(".kayit"), i, x; s.replaceChildren(); function yaz(x, y, yazi, sinif, yer) { s.append(g("text", { x: x, y: y, "class": sinif || "", "text-anchor": yer || "end" }, yazi)); } function cizgi(y, sinif) { s.append(g("line", { x1: olcu.l, x2: olcu.r, y1: y, y2: y, "class": sinif || "izgara" })); }
    if (asama === 2) s.append(g("rect", { x: X(K.x) - 4, y: olcu.v[0], width: X(a.son) - X(K.x) + 8, height: olcu.alt - olcu.v[0], rx: 8, "class": "bant" }));
    if (a.yok) { s.append(g("rect", { x: X(a.yok[0]), y: olcu.v[0], width: X(a.yok[1]) - X(a.yok[0]), height: olcu.a[1] - olcu.v[0], "class": "bos" })); yaz((X(a.yok[0]) + X(a.yok[1])) / 2, (olcu.v[1] + olcu.a[0]) / 2 + 5, "Kayıt yok", "bas", "middle"); }
    var dar = tek(); if (!dar) [0, 6, 12].forEach(function (v) { cizgi(Yv(v)); if (v !== 6 || Yv(0) - Yv(6) > 16) yaz(olcu.l - 8, Yv(v) + 5, v + " V", "s-volt"); }); if (!dar) [0, 150, 300].forEach(function (v) { cizgi(Ya(v)); if (v !== 150 || Ya(0) - Ya(150) > 17) yaz(olcu.l - 8, Ya(v) + 5, v + " A", "s-akim"); }); [0, 1, 2].forEach(function (v) { cizgi(Yb(v)); yaz(olcu.l - 8, Yb(v) + 5, BAG[v], "s-bag"); });
    if (!dar) { cizgi(Yv(KES), "sinir"); yaz(olcu.r, olcu.v[0] - 9, "- - 6,75 V kesme sınırı", "s-sinir"); } for (i = 0; i <= SURE; i += 40) { x = X(i); yaz(x, olcu.alt + 40, sn(i), "", i === SURE ? "end" : "middle"); }
    if (!dar) s.append(g("path", { d: yol(K.v, Yv), "class": "c-volt" }), g("path", { d: yol(K.a, Ya), "class": "c-akim" })); s.append(g("path", { d: yol(K.b, Yb, true), "class": "c-bag" }), g("line", { "class": "imlec", y1: olcu.v[0] - 4, y2: olcu.alt + 8 })); (dar ? ["bag"] : ["volt", "akim", "bag"]).forEach(function (k) { s.append(g("circle", { r: 7, "class": "n-" + k })); });
    if (!dar) { yaz(olcu.l, olcu.v[0] - 9, "Akü gerilimi", "bas s-volt", "start"); yaz(olcu.l, olcu.a[0] - 8, "Toplam akım", "bas s-akim", "start"); } yaz(olcu.l, olcu.b[0] - 13, "Robot bağlantısı", "bas s-bag", "start"); /* çizginin üstünde okunsun */
    s.append(g("circle", { "class": "tutamak", r: 15, cy: olcu.alt + 8 }), g("path", { "class": "ok" })); imlec();
  }
  function imlec() {
    var s = bul(".kayit"), i = Math.max(0, Math.min(N - 1, Math.round(t / DT))), cx = X(t), v = K.v[i], ak = K.a[i], b = K.b[i], m = s.querySelector(".imlec"), y = olcu.alt + 8, l; m.setAttribute("x1", cx); m.setAttribute("x2", cx); s.querySelector(".tutamak").setAttribute("cx", cx); s.querySelector(".ok").setAttribute("d", "M" + (cx - 4) + " " + (y - 5) + "l-5 5 5 5M" + (cx + 4) + " " + (y - 5) + "l5 5-5 5");
    [["volt", v, Yv], ["akim", ak, Ya], ["bag", b, Yb]].forEach(function (q) { var c = s.querySelector(".n-" + q[0]); if (!c) return; c.style.display = q[1] === null ? "none" : ""; c.setAttribute("cx", cx); c.setAttribute("cy", q[2](q[1] || 0)); });
    l = [["Zaman", sn(t)], ["Gerilim", v === null ? "yok" : v.toFixed(1).replace(".", ",") + " V"], ["Akım", ak === null ? "yok" : Math.round(ak) + " A"], ["Bağlantı", BAG[b]]]; if (tek()) l.splice(1, 2); bul(".okuma").style.gridTemplateColumns = tek() ? "1fr 1fr" : ""; bul(".okuma").replaceChildren.apply(bul(".okuma"), l.map(function (q) { var d = n("div"); d.append(n("dt", "", q[0]), n("dd", "", q[1])); return d; }));
    s.setAttribute("aria-valuenow", Math.round(t)); s.setAttribute("aria-valuetext", l.map(function (q) { return q[0] + " " + q[1]; }).join(", ")); if (ROB) ROB.sur(K.yol[i]);
  }
  function koy(z) { if (asama) return; t = Math.max(0, Math.min(SURE, z)); imlec(); }
  function surukle(s) {
    var tut = false; function git(e) { var b = s.getBoundingClientRect(); koy((e.clientX - b.left - olcu.l) / (olcu.r - olcu.l) * SURE); }
    function birakti() { tut = false; removeEventListener("pointermove", oyna); ["pointerup", "pointercancel", "blur"].forEach(function (k) { removeEventListener(k, birakti); }); } function oyna(e) { if (!e.buttons || !s.isConnected) birakti(); else if (e.pointerId === tut) git(e); }
    s.addEventListener("pointerdown", function (e) { if (asama || e.button || tut !== false) return; tut = e.pointerId; git(e); addEventListener("pointermove", oyna); ["pointerup", "pointercancel", "blur"].forEach(function (k) { addEventListener(k, birakti); }); }); /* pencerede dinlenir: imleç grafikten çıksa da bırakılır */
    s.addEventListener("keydown", function (e) { var h = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[e.key]; if (h) { e.preventDefault(); koy(t + h * (e.shiftKey ? 5 : 1)); } else if (e.key === "Home" || e.key === "End") { e.preventDefault(); koy(e.key === "Home" ? 0 : SURE); } else if (e.key === "Enter" && !asama) { e.preventDefault(); birak(); } });
  }
  function birak() {
    var y = bak(K, t), alt = bul(".alt"); if (!y) { TINI.cal("dogru"); return neden("Doğru an. "); } TINI.cal("yanlis"); bul(".neden").textContent = (Math.abs(t - K.x) < 14 ? "Çok yaklaştın, biraz daha " : "Sorun bundan daha ") + (y > 0 ? "sonra." : "önce.");
    if (!alt.querySelector(".goster")) alt.insertBefore(dugme("Göster", function () { neden("Burada başladı. "); }, "ikinci goster"), alt.lastChild);
  }
  /* derse gider; geri dönünce kaldığı yerden sürer */
  function dersi(id, sonra) { var d = DERSI[id], l; if (!d) return ""; l = n("a", "dersi", "Dersi: " + d[1]); l.href = "ders.html#" + d[0]; l.onclick = function () { history.replaceState({ sonra: sonra }, ""); }; return l; }
  function donus() { var s = history.state && history.state.sonra; if (s != null) history.replaceState(null, ""); return s; }
  function neden(soz) {
    taze();
    var bu = a, ilk = t, t0 = performance.now(), alt = bul(".alt"), d = bul(".neden"), l = n("div", "secim"), sik = [a.id].concat(Object.keys(a.o)).sort(function (p, q) { return (p.charCodeAt(1) * a.tohum) % 17 - (q.charCodeAt(1) * a.tohum) % 17; });
    asama = 1; d.replaceChildren(n("b", "", soz), a.tek ? "Gerilim ve akım da açıldı. Neden oldu?" : "Neden?"); bul(".kayit").setAttribute("aria-disabled", "true"); sik.forEach(function (k) { var b = dugme(NEDEN[k], function () { if (k === a.id) return coz(); TINI.cal("yanlis"); b.disabled = true; d.textContent = a.o[k]; var s = l.querySelector("button:not(:disabled)"); if (s) s.focus({ preventScroll: true }); }, "ikinci"); b.dataset.k = k; l.append(b); }); alt.replaceChildren(d, l); boyut();
    if (az.matches) { t = K.x; imlec(); } else requestAnimationFrame(function kay(z) { var u = Math.min(1, Math.max(0, (z - t0) / 450)); u = 1 - Math.pow(1 - u, 3); if (a !== bu) return; t = ilk + (K.x - ilk) * u; imlec(); if (u < 1) requestAnimationFrame(kay); }); l.firstChild.focus({ preventScroll: true });
  }
  function coz() {
    taze();
    var d = bul(".neden"), q = n("details", "kaynak"), ic = n("div"), ileri = dugme(no + 1 < VAKA.length ? "Sıradaki kayıt" : "Bitir", function () { if (no + 1 < VAKA.length) ac(no + 1); else KAPI.son(bitti); }, "bak"); asama = 2; TINI.cal("dogru"); if (cozulen.indexOf(a.id) < 0) { cozulen.push(a.id); try { localStorage.setItem("ep-dedektif", JSON.stringify(cozulen)); } catch (e) { /* saklanamazsa oyun yine sürer */ } }
    d.replaceChildren(n("b", "", NEDEN[a.id] + ". "), a.n + " ", dersi(a.id, no + 1)); TERIMLE(d); q.append(n("summary", "", "Kaynak")); a.k.concat(a.k.indexOf("mac") < 0 ? ["mac"] : []).forEach(function (k) { var l = n("a", "", KAYNAK[k][0]); l.href = KAYNAK[k][1]; l.target = "_blank"; l.rel = "noopener"; ic.append(l); });
    ic.append(n("p", "", "Bu bir örnek kayıttır, gerçek bir maçtan alınmadı. Sınırlar ve kesici süresi kaynaktan; akımlar, dirençler ve öteki süreler örnek değer. 6,75 V Systemcore’un varsayılanıdır, yazılımdan değişir.")); q.append(ic); bul(".alt").replaceChildren(d, q, ileri); boyut(); if (ROB) ROB.goster(a.yer); else bul(".etiket").classList.add("var"); ileri.focus({ preventScroll: true });
  }
  function bitti() {
    TINI.cal("bitti"); var h = n("h1", "", "Kayıtlar çözüldü"), l = n("ul", "vakalar"), alt = n("div", "alt"); h.tabIndex = -1; a = null; VAKA.forEach(function (v, i) { var li = n("li"), b = n("button", "", v.s); b.type = "button"; b.prepend(n("b", "", NEDEN[v.id])); b.onclick = function () { ac(i); }; li.append(b); l.append(li); });
    alt.append(dugme("Baştan oyna", function () { ac(0); }, "bak")); kok.className = "bitti"; kok.replaceChildren(KAYIT.ust("kayit-dedektifi.html", "index.html"), h, n("p", "", "Kendi maç kaydında da önce bağlantıya, sonra gerilime, sonra akıma bak."), l, alt); scrollTo(0, 0); h.focus({ preventScroll: true });
  }
  addEventListener("resize", function () { if (a) boyut(); });
  window.DED_DENEME = { ac: ac, koy: koy, birak: birak, coz: coz, bitti: bitti, x: function () { return K.x; }, VAKA: VAKA };
  /* adresin sonuna #telsiz gibi bir vaka adı yazılırsa o kayıt açılır */
  function basla() { var s = donus(); if (s != null) return s < VAKA.length ? ac(s) : KAPI.son(bitti); var c = VAKA.findIndex(function (v) { return "#" + v.id === location.hash; }), i = c >= 0 ? c : VAKA.findIndex(function (v) { return cozulen.indexOf(v.id) < 0; }); ac(i < 0 ? 0 : i); }
  (document.fonts && document.fonts.load ? document.fonts.load("600 20px 'IBM Plex Sans'") : Promise.resolve()).then(basla, basla);
})();
