/* Tek arıza, dört göz: tek maçta duran tekerin nedeni üç kayıtla (model, gerilim, komut) bulunur, sonra takımın açıklaması düzeltilir. Sekiz adım; bütün sayılar ve davranışlar örnektir.
   Her ipucu tek bir olasılığı eler (eler); üçü birlikte yalnız NEDEN'i bırakır, tek-ariza.test.js yoklar. Model, m00l02 dersinin dişli kutusudur (ders/sahne-mechanics.js, "sanziman"). */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var MAC = ["teker"], DURUS = 4, SURE = 8, NEDEN = 3, ROL = ["Mekanik", "Elektrik", "Yazılım", "Teşhis", "İletişim"];
  var SEBEP = ["Tekerin mille bağlantısı koptu.", "Robotun ana beslemesi kesildi.", "Yazılım durdurma komutu verdi.", "Teker motorunun güç hattı kesildi."];
  var IPUCU = [
    { s: "Motor miline ne oldu?", t: "Maçta bir teker durdu. Motor miline bağlı sarı dişliyi izle. Duruştan önceki ve sonraki hareketi karşılaştır.", o: ["Dönmeye devam ediyor.", "O da duruyor.", "Ters yönde dönüyor."], d: 1, y: ["Duruştan sonra sarı dişli aynı konumda kalıyor.", "", "Tersine dönseydi sarı dişlinin de hareket ettiğini görürdün."], n: "Tekerle birlikte motor mili de durdu.",
      eler: 0, en: "Yalnız tekerin mille bağlantısı kopsaydı motor mili dönmeye devam ederdi.", ey: "Bu durumda da motor mili durabilir. Motorun dönmeye devam edeceği olasılığı bul.", ad: "Maç kaydı", not: "Sarı dişli motor milinde.", olcu: "Mil hareketi", once: "Dönüyor", sonra: "Durdu" },
    { s: "Ana hatta ne oldu?", t: "Ölçüm, motorun kendi kablosundan önceki ana hatta yapıldı. Duruş anında gerilim ne gösteriyor?", o: ["Sıfıra düştü.", "Ölçüm kaydı kesildi.", "Gerilim kesilmedi."], d: 2, y: ["Çizginin sıfırla kesiştiği bir an var mı? Dikey ölçeğin en altına bak.", "Duruştan sonra da ölçüm noktaları var.", ""], n: "Ana hatta duruştan sonra da 12,3 V ölçüldü.",
      eler: 1, en: "Ana besleme kesilseydi bu ölçüm sıfıra inerdi. Ana hat sağlamken bir motorun yerel hattı yine de kesilebilir.", ey: "Bu durumda da ana hatta gerilim olabilir. Hangi durumda ana gerilim sıfıra inerdi?", ad: "Gerilim grafiği", not: "Gerilim kaydı · Ölçüm noktası robotun ana hattı.", olcu: "Ana hat", once: "12,2 V", sonra: "12,3 V" },
    { s: "Yazılım ne istedi?", t: "Sürücü bilgisayarı, robotun elektriği kesilse bile komutları kaydeder. Duruştan sonra hangi komut kayıtlı?", o: ["İleri yönde çalıştır.", "Durdur.", "Ters yönde çalıştır."], d: 0, y: ["", "Dur komutunda istek sıfır olurdu. Son satırdaki değeri kontrol et.", "Ters komut eksi işareti taşırdı. Son satırdaki artıya bak."], n: "Yazılımın teker için ileri yöndeki %60 isteği değişmedi.",
      eler: 2, en: "Komut sıfıra inmedi. Yazılımın motoru durdurmak istediği olasılığını eleyebilirsin.", ey: "Bu durumda da sürücü bilgisayarı ileri komutu verebilir. Hangi durumda komut sıfıra inerdi?", ad: "Komut kaydı", not: "Komut kaydı · Artı ileri, eksi geri, sıfır dur demek.", olcu: "İstek", once: "+%60", sonra: "+%60" }
  ];
  var ILERI = ["Olasılıkları incele", "Elektriği incele", "Olasılıkları incele", "Komutu incele", "Olasılıkları incele", "Kanıtları birleştir", "Açıklamayı denetle", "Düzeltilmiş metni gör"];
  /* i. adımın sorusu: s başlık, t yönerge, o şıklar, d doğru, y yanlışın açıklaması, n doğrunun açıklaması */
  function soru(i) {
    var k = IPUCU[i >> 1];
    if (i < 6) return i % 2 ? { s: "Bu gözlem tek başına hangi olasılığı eler?", t: k.n, o: SEBEP, d: k.eler, y: SEBEP.map(function () { return k.ey; }), n: k.en } : k;
    if (i === 6) return { s: "Hangi arıza üç bulguyla da uyumlu?", t: "Bu maçta tek bir arıza var. Her seçeneği üç kayıtla da karşılaştır.", o: SEBEP, d: NEDEN, y: ["Teker milde boşa dönseydi motor mili dönmeyi sürdürürdü. Sarı dişliyi hatırla.", "Tüm besleme kesilseydi ana hat ölçümü sıfıra inerdi. Ölçülen değer 12,3 V.", "Dur komutu sıfır olurdu. Kayıtta ileri komutu sürüyor."], n: "Dört olasılıktan yalnız motorun güç hattındaki kesinti üç bulguyu da açıklıyor. Kesintinin nasıl oluştuğu henüz bilinmiyor." };
    return { s: "Hangi cümleyi açıklamadan çıkarmalısın?", t: "Takım adına konuşuyorsun. Aşağıdaki üç cümleden birinde kaydın desteklemediği bir iddia var.", o: ["Maç sırasında bir teker durdu.", "Rakip robot çarparak motor kablosunu kopardı.", "Duruş sırasında ana hatta gerilim vardı ve yazılım çalıştırma komutu verdi."], d: 1, y: ["Tekerin durduğu kayıtta görülüyor. Kimin neye yol açtığını ileri süren cümleyi ara.", "", "Gerilim ve komut ayrı ayrı kayıtlarda var. Birine sorumluluk yükleyen cümleyi ara."], n: "Kayıtlar bir çarpışmayı, kablonun koptuğunu ya da rakibin sorumlu olduğunu göstermiyor." };
  }
  function rol(i) { return i < 6 ? i >> 1 : Math.min(4, i - 3); }
  if (typeof module !== "undefined") { module.exports = { MAC: MAC, NEDEN: NEDEN, SEBEP: SEBEP, IPUCU: IPUCU, ILERI: ILERI, soru: soru, rol: rol }; return; }

  var ZEMIN = ["#7d211c", "#6e4c0a", "#35604c", "#42243a", "#17494c"]; /* renk.js'in koyu tonları; iki modda da aynı */
  var SIMGE = { kapat: '<path d="M6 6l12 12M18 6 6 18"/>', ev: '<path d="M3 12a9 9 0 1 0 3-6l-3 3m0-6v6h6"/>', tik: '<path d="m4 12 5 5 11-11"/>', ok: '<path d="M3 12h17m-7-7 7 7-7 7"/>', oynat: '<path fill="currentColor" d="m7 4 12 8-12 8z"/>', dur: '<path stroke-width="5" d="M8 4v16m8-16v16"/>',
    rol: ['<path d="M14 6a5 5 0 0 0-6 6L2.8 17.2a2.8 2.8 0 0 0 4 4L12 16a5 5 0 0 0 6-6l-4 4-4-4z" transform="translate(1 -2)"/>', '<path d="M14 2 4 14h7l-1 8 10-12h-7z"/>', '<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>', '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10l2 2 4-4"/>'] };
  function simge(y) { return '<svg aria-hidden="true" viewBox="0 0 24 24">' + y + "</svg>"; }
  function bul(s) { return document.querySelector(s); }
  function tekrarla(n, f) { return Array.from({ length: n }, function (_, i) { return f(i); }).join(""); }
  var kanit = bul("#kanit"), yer = bul("#soru"), ayrinti = bul("details"), tema = bul('meta[name="theme-color"]'), MQ = matchMedia("(prefers-reduced-motion:reduce)");
  function az() { return MQ.matches || !!KAYIT.K.az; }
  var adim = 0, acik = 0, sn = 2, kare = 0;

  /* ---------- model: yalnız an değişince çizilir; 3B açılmazsa yerine kapak resmi gelir, durumu yazı söyler ---------- */
  var MODEL = (function () {
    var T = window.THREE, e = window.FRC && FRC.scenes && FRC.scenes.sanziman, cv = document.createElement("canvas"), r, s, kam, kok, api, bos = function () { }; if (!T || !e) return null;
    try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (x) { return null; } cv.setAttribute("aria-hidden", "true");
    s = new T.Scene(); kam = new T.PerspectiveCamera(38, 1, 0.3, 400); kok = new T.Group(); CIZ.kur(r, s); s.add(kok); api = e.build({ THREE: T, K: FRC.K, C: FRC.C, root: kok, hud: bos, kadraj: bos, reduce: true, camera: kam }); api.enter("don", {}); kam.position.set(-6.14, 3.1, 7.9); kam.lookAt(-0.14, 1.3, -0.1); /* dersteki bakış, kutuya oturur */
    function ciz() { CIZ.ciz(r, s, kam, 0, 0, 0, 0, { golge: true, cizgi: false }); }
    return { cv: cv, git: function (tur) { api.set("tur", tur); ciz(); }, boyut: function () {
      var w = cv.clientWidth, h = cv.clientHeight; if (!w) return; r.setPixelRatio(AKICI.oran(w, h)); r.setSize(w, h, false);
      kam.aspect = w / h; kam.zoom = 1.28 * Math.min(1, w / h / 1.395); kam.updateProjectionMatrix(); ciz(); } };
  })();

  /* ---------- kayıtlar: üçü de aynı sn'yi gösterir ---------- */
  function resim(ic, ad) { return '<svg viewBox="0 0 640 354" role="img" aria-label="' + ad + '">' + ic + "</svg>"; }
  var GORUNUM = [
    function () { return '<div class="model" role="img" aria-label="Sarı küçük dişli, beyaz büyük dişli ve teker. Dönüş durumu üstte yazıyor.">' + (MODEL ? "" : '<img src="kapak/tek-ariza.webp" alt="" width="600" height="400">') + "</div>"; },
    function () { return resim('<text x="33" y="43">Ana besleme (V)</text>' + [15, 10, 5, 0].map(function (v, i) { return '<text text-anchor="end" x="62" y="' + (84 + i * 66) + '">' + v + '</text><path d="M80 ' + (77 + i * 66) + 'H596" stroke="#b89861" stroke-width="1" stroke-dasharray="4 4"/>'; }).join("") + '<path d="M80 114H337L339 112H596" stroke-width="6"/><path d="M338 56V282" stroke="#fbbf24" stroke-width="3" stroke-dasharray="7 6"/><text x="352" y="81">Duruş</text><text x="120" y="154">12,2 V</text><text x="442" y="154">12,3 V</text>' + tekrarla(5, function (i) { return '<text x="' + (80 + i * 129) + '" y="317" text-anchor="middle">' + 2 * i + " sn</text>"; }) + '<path id="imlec" d="M0 86V128M0 168V276" stroke-width="3"/><circle id="nokta" r="9" fill="#fff" stroke="#12110f" stroke-width="3"/>', "Ana gerilim kaydı. Duruştan önce 12,2 volt, sonra 12,3 volt."); },
    function () { return resim('<text x="46" y="55">Zaman</text><text x="196" y="55">Hedef</text><text x="459" y="55">Komut</text>' + tekrarla(4, function (i) { var y = 108 + i * 62; return '<rect x="28" y="' + (y - 36) + '" width="580" height="55" rx="8" stroke="none"/><text x="46" y="' + y + '">' + (i * 2 + 1) + ' sn</text><text x="196" y="' + y + '">Teker motoru</text><text x="459" y="' + y + '">+%60</text>'; }) + '<path d="M26 192H612" stroke="#ff926e" stroke-width="3" stroke-dasharray="6 5"/>', "İstek 1, 3, 5 ve 7. saniyelerde pozitif yüzde 60."); }
  ];
  function yaz() {
    var r = rol(adim), k = IPUCU[r], once = sn < DURUS, deger = once ? k.once : k.sonra, z = sn.toFixed(1).replace(".", ",") + " sn", x = 80 + sn * 64.5;
    bul("#olcu").textContent = k.olcu + " · " + deger; bul("#an").textContent = z; var s = bul("#zaman"); s.value = sn; s.setAttribute("aria-valuetext", z + ", " + k.olcu + " " + deger);
    bul("#once").setAttribute("aria-pressed", once); bul("#sonra").setAttribute("aria-pressed", !once);
    if (!r) { if (MODEL) MODEL.git(Math.min(DURUS, sn)); } /* saniyede bir motor turu, duruşta kalır */
    else if (r === 1) { bul("#imlec").setAttribute("transform", "translate(" + x + " 0)"); bul("#nokta").setAttribute("cx", x); bul("#nokta").setAttribute("cy", once ? 114 : 112); }
    else kanit.querySelectorAll("rect").forEach(function (q, i) { q.classList.toggle("simdi", i === Math.max(0, Math.floor((sn - 1) / 2))); });
  }
  function oynatYaz() { var b = bul("#oynat"), ad = az() ? sn >= SURE ? "Başa dön" : "1 sn ilerle" : kare ? "Duraklat" : "Baştan oynat"; if (!b) return; b.title = ad; b.setAttribute("aria-label", ad); b.innerHTML = az() ? sn >= SURE ? simge(SIMGE.ev) : "+1" : simge(kare ? SIMGE.dur : SIMGE.oynat); }
  function dur() { cancelAnimationFrame(kare); kare = 0; oynatYaz(); }
  function git(v) { dur(); sn = v; yaz(); oynatYaz(); }
  function oynat() {
    if (az()) return git(sn >= SURE ? 0 : Math.floor(sn) + 1); if (kare) return dur(); var bas = performance.now();
    kare = requestAnimationFrame(function don(z) { sn = Math.min(SURE, Math.max(0, (z - bas) / 1000)); yaz(); if (sn >= SURE) dur(); else kare = requestAnimationFrame(don); }); oynatYaz();
  }
  function kayitKur(r) {
    var k = IPUCU[r]; kanit.innerHTML = '<figure><div class="olay"><span>' + k.ad + '</span><span id="olcu"></span></div>' + GORUNUM[r]() + '<div class="surgu"><button id="oynat" type="button"></button><input type="range" min="0" max="' + SURE + '" step="0.1" id="zaman" aria-label="Maç kaydında zaman"><time id="an"></time></div><div class="anlar"><button id="once" type="button">Önce · 2 sn</button><button id="sonra" type="button">Sonra · 6 sn</button></div></figure><p class="kunye">' + k.not + " Duruş 4. saniyede. Sayılar ve davranışlar örnektir.</p>";
    bul("#once").onclick = function () { git(2); }; bul("#sonra").onclick = function () { git(6); }; bul("#zaman").oninput = function () { git(+this.value); }; bul("#oynat").onclick = oynat;
    if (!r && MODEL) { bul(".model").append(MODEL.cv); MODEL.boyut(); } yaz(); oynatYaz();
  }
  function notlar() {
    function satir(s, ad, y) { return '<div class="bulgu">' + simge(s) + "<div><b>" + ad + "</b>" + y + "</div></div>"; }
    kanit.innerHTML = '<div class="notlar"><h2>Maç notları</h2><p>Tek maç, aynı duruş anı.</p>' + IPUCU.map(function (k, i) { return satir(SIMGE.rol[i], ROL[i], k.n); }).join("") + (adim > 6 ? satir(SIMGE.rol[3], "Dört olasılık içinde", SEBEP[NEDEN]) : "") + "</div>";
  }

  /* ---------- adımlar: 0-7 soru, 8 düzeltilmiş açıklama ---------- */
  function ac(i, ilk) {
    dur(); adim = i; acik = Math.max(acik, i); ayrinti.open = false; var r = rol(i), hedef; document.documentElement.style.setProperty("--z", ZEMIN[r]); tema.content = ZEMIN[r];
    bul("#adimlar").innerHTML = tekrarla(8, function (j) { var ad = j + 1 + ". adım · " + ROL[rol(j)]; return '<button type="button" title="' + ad + '" aria-label="' + ad + '"' + (i === j ? ' aria-current="step"' : "") + (j > acik ? " disabled" : "") + "></button>"; });
    bul("#adimlar").childNodes.forEach(function (b, j) { b.onclick = function () { ac(j); }; });
    if (r < 3) kayitKur(r); else notlar(); if (i < 8) sor(i, r); else son(); if (ilk) return;
    hedef = i < 6 && i % 2 === 0 ? kanit : yer; hedef.focus({ preventScroll: true }); if (innerWidth > 900 || !i) scrollTo(0, 0); else (i === 6 || i === 7 ? kanit : hedef).scrollIntoView();
  }
  function sor(i, r) {
    var q = soru(i); yer.innerHTML = '<div class="rol">' + ROL[r] + "<span>" + (i + 1) + " / 8</span></div><h2" + (q.s.length > 30 ? ' class="uzun"' : "") + ">" + q.s + "</h2><p>" + q.t + "</p>" + q.o.map(function (o) { return '<button class="cevap" type="button">' + o + "</button>"; }).join("") + '<div class="donut" role="status" aria-atomic="true"></div>';
    var l = yer.querySelectorAll(".cevap"), d = bul(".donut");
    l.forEach(function (b, j) { b.onclick = function () {
      var iyi = j === q.d, g; dur(); TINI.cal(iyi ? "dogru" : "yanlis"); l.forEach(function (x) { x.className = "cevap"; if (x.children[0]) x.children[0].remove(); });
      b.classList.add(iyi ? "iyi" : "kotu"); b.insertAdjacentHTML("beforeend", iyi ? simge(SIMGE.tik) : '<b aria-hidden="true">×</b>'); d.textContent = iyi ? "Doğru. " + q.n : "Tekrar dene. " + q.y[j]; if (!iyi) return d.scrollIntoView({ block: "nearest" });
      l.forEach(function (x) { x.disabled = true; }); yer.insertAdjacentHTML("beforeend", '<button class="ileri" type="button">' + ILERI[i] + simge(SIMGE.ok) + "</button>"); g = yer.lastChild; g.onclick = function () { ac(i + 1); }; g.focus({ preventScroll: true }); g.scrollIntoView({ block: "nearest" });
    }; });
  }
  function son() {
    TINI.cal("bitti"); try { localStorage.setItem("ep-tekariza", JSON.stringify(MAC)); } catch (e) { /* saklanamazsa oyun yine biter */ }
    yer.innerHTML = '<div class="rol">' + simge(SIMGE.tik) + 'İnceleme tamamlandı</div><h2>Takımın açıklaması</h2><p class="aciklama">Maç sırasında bir teker durdu. Ana hatta gerilim vardı ve yazılım çalıştırma komutu verdi. İncelediğimiz dört olasılık içinde bulgular, teker motorunun güç hattındaki kesintiyle uyumlu. Kesintinin nasıl oluştuğunu bilmiyoruz.</p><p class="bitis">Kanıtı korudun, suçlamayı çıkardın. Kesintinin nedenini öğrenmek için maçtan sonra motor hattı incelenebilir.</p><div class="sonra"><button type="button">' + simge(SIMGE.ev) + 'Yeniden incele</button><a href="index.html#siradaki">Sıradaki</a></div>';
    bul(".sonra button").onclick = bastan;
  }
  function bastan() { sn = 2; acik = 0; ac(0); }
  bul("#cik").innerHTML = simge(SIMGE.kapat); bul("#bastan").onclick = bastan; MQ.addEventListener("change", dur); document.addEventListener("visibilitychange", function () { if (document.hidden) dur(); });
  addEventListener("resize", function () { if (MODEL && MODEL.cv.isConnected) MODEL.boyut(); });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && ayrinti.open) { ayrinti.open = false; bul("summary").focus(); } });
  ac(0, true);
})();
