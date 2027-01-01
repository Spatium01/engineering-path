/* Sahtekâr mühendis: tek telefon elden ele. Herkes aynı terimi görür, sahtekâr yalnız terimin alanını. Hiçbir şey kaydedilmez.
   Terimin adı ve açıklaması OYUN.sozluk'tan okunur. ALAN, sozluk-parca.js'teki alanların düz listesidir (o dosya 3B istediği için burada yüklenmez); ikisinin aynı kaldığını sahtekar.test.js denetler.
   2027'de kaldırılan "yönetici özeti" bilerek yok (kaynak: community.firstinspires.org/2026-first-impact-award-refresh, 28.08.2026). */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var ALAN = {
    "mechanics": "drivetrain tube bearing swerve-drive power tool-access weight hex-shaft gear belt wheel intake elevator shooter bolt gusset bracket mass shaft axle bushing spacer washer retaining-ring shaft-collar spur-gear idler-gear gearbox gear-ratio stage backlash pulley timing-belt tensioner tension chain sprocket hub traction traction-limit friction differential-drive roller carriage flywheel indexer game-piece handoff launch-angle exit-velocity compression guard pivot strength stiffness load-path force torque moment-arm center-of-mass support-area speed acceleration rotation guide rpm energy stored-energy loss efficiency free-speed stall-torque drum-radius pitch axial-retention clearance stroke actuator bumper",
    "cad": "profile worst-case plate caliper dimension revolute-mate technical-drawing hole sketch extrude cut revolve fillet chamfer edge section-view pattern constraint coincident concentric tangent parallel-constraint equal symmetric fix radius origin plane axis midplane midplane-plane parameter nominal tolerance interference assembly fastened-mate slider-mate degrees-of-freedom blind file-format vector-file revision",
    "electronics": "battery voltmeter pdh cable circuit-breaker pneumatic-cylinder ammeter current voltage resistance resistor capacitor led diode node series parallel open-circuit open-circuit-voltage internal-resistance ohms-law cable-resistance voltage-drop brownout stall-current current-limit digital-input pull-up reference-ground can-bus logic-gate and-gate or-gate pwm noise debounce threshold hysteresis pneumatic-circuit pressure-regulator systemcore motor-controller",
    "robotics": "offset controller encoder distance-sensor telemetry state-machine open-loop closed-loop feedback setpoint control-error proportional-gain oscillation delay timeout timestamp time-constant sampling odometry sensor line-sensor fault gyro imu",
    "strategy": "game-manual kickoff build-season-timeline alliance-selection coopertition gracious-professionalism hypothesis single-variable-test measurement-uncertainty decision-making swot sop backward-planning alliance pit autonomous teleop scout",
    "media": "logo social-media-account brand brand-standards jersey team-tshirt team-identity official-channels visibility award-video rehearsal",
    "public-relations": "team-account budget sponsor-tier sponsor-email sponsor donation partnership sponsor-packet sponsor-value business-plan pro-forma planned-vs-actual misc-line",
    "outreach": "reach outreach stem outreach-plan target-audience inclusivity youth-protection mentor mentor-oversight team-mentoring knowledge-transfer alumni-network sustainability three-year-view retention-rate subteam team-meeting documentation-form follow-up-sheet feedback-form pre-post-survey response-rate approval-rate thank-you",
    "award-writing": "impact-award award-components engineering-inspiration rookie-all-star team-sustainability-award essay character-limit evidence defined-terms impact sustained-impact activity-vs-impact measurable-goal mission judging-interview judging-presentation project-report archive transparency transparent-record self-reported"
  };
  var KOLAY = "drivetrain bearing gear belt wheel intake elevator shooter bolt shaft gearbox chain pulley friction flywheel weight force torque speed center-of-mass game-piece caliper hole sketch extrude technical-drawing assembly tolerance battery cable circuit-breaker pneumatic-cylinder current voltage resistance led encoder sensor controller distance-sensor delay game-manual kickoff alliance-selection gracious-professionalism build-season-timeline logo jersey brand social-media-account rehearsal budget sponsor donation sponsor-email mentor outreach team-meeting thank-you impact-award judging-interview evidence mission".split(" ");
  /* Oyunda görünen alan adı: sahtekâr yalnız bunu görür. Sitedeki adlar bazı terimleri ele veriyordu (sponsor, "Sponsorluk ve Bütçe"); buradakilerin hiçbiri kendi alanındaki bir terimle aynı kökü taşımaz, sahtekar.test.js tarar. */
  var AD = { mechanics: "Mekanik", cad: "CAD ve Üretim", electronics: "Enerji ve sinyaller", robotics: "Yazılım", strategy: "Strateji ve Gözlem", media: "Tanıtım", "public-relations": "Para ve destek", outreach: "İnsanlar ve etkinlikler", "award-writing": "Başvuru ve değerlendirme" };
  /* açıklamanın ilk cümlesi; ondalık ve kısaltma noktası cümle bitirmez */
  function cumle(t) { return t.match(/^.*?[.!?](?=\s+[A-ZÇĞİÖŞÜ(“]|$)/)[0]; }
  var ALANI = {}; Object.keys(ALAN).forEach(function (a) { ALAN[a].split(" ").forEach(function (t) { ALANI[t] = a; }); });

  function sec(n, r) { return Math.floor(r() * n); }
  /* bir el: terim (bu oturumda çıkmamış olanlardan), sahtekâr ve ilk konuşan birbirinden bağımsız seçilir */
  function dagit(liste, oyuncu, cikan, r) {
    var kalan = liste.filter(function (t) { return cikan.indexOf(t) < 0; }); if (!kalan.length) { cikan.length = 0; kalan = liste; }
    var t = kalan[sec(kalan.length, r)]; cikan.push(t); return { terim: t, sahte: sec(oyuncu, r), ilk: sec(oyuncu, r) };
  }
  if (typeof module !== "undefined") { module.exports = { ALANI: ALANI, AD: AD, cumle: cumle, KOLAY: KOLAY, dagit: dagit }; return; }

  var kok = document.getElementById("sahtekar"), H = document.documentElement, tema = document.querySelector('meta[name="theme-color"]');
  var SOZ = {}; OYUN.sozluk.forEach(function (t) { SOZ[t.id] = t; });
  var LISTE = { kolay: KOLAY, hepsi: Object.keys(ALANI) }, RENKLER = ["mechanics", "cad", "electronics", "robotics", "strategy", "media", "public-relations", "outreach"].map(function (a) { return RENK[a]; });
  var ayar = { n: 5, zor: "kolay" }, cikan = [], tur = 0, el, kapat = null, bosZemin = getComputedStyle(H).getPropertyValue("--z").trim();

  function n(t, c, y) { var e = document.createElement(t); if (c) e.className = c; if (y != null) e.textContent = y; return e; }
  function dugme(y, is, c) { var b = n("button", "dugme" + (c ? " " + c : ""), y); b.type = "button"; b.onclick = is; return b; }
  function kim(i) { return (i + 1) + ". oyuncu"; }
  /* zemin: [renk, yazı] ya da boş */
  function ekran(ad, r, ic, alt) {
    if (kapat) { kapat(); kapat = null; }
    document.body.className = r ? (r[1] === "#fff" ? "salon" : "acik") : ""; H.style.setProperty("--z", r ? r[0] : bosZemin); tema.content = r ? r[0] : bosZemin;
    var bas = n("div", "oyunust"), h = n("h1", "", ad), orta = n("div", "orta"), son = n("div", "alt"), bitir = n("button", "bitir", "Bitir"); h.tabIndex = -1; bitir.type = "button";
    bitir.onclick = function () { if (bitir.textContent === "Bitir") bitir.textContent = "Oyundan çık"; else kur(); }; bitir.onblur = function () { bitir.textContent = "Bitir"; };
    bas.append(n("span", "", tur + ". tur"), bitir); orta.append.apply(orta, [h].concat(ic)); son.append.apply(son, alt); kok.className = "oyunda"; kok.replaceChildren(bas, orta, son); scrollTo(0, 0); h.focus({ preventScroll: true }); return h;
  }

  function secim(ad, liste, simdi, al) {
    var f = n("fieldset"), l = n("legend", "", ad), k = n("div", "sec"); f.append(l, k);
    liste.forEach(function (x) { var e = n("label"), i = n("input"); i.type = "radio"; i.name = ad; i.value = x[0]; i.checked = x[0] === simdi; i.onchange = function () { al(x[0]); }; e.append(i, n("span", "", x[1])); k.append(e); }); return f;
  }
  function kur() {
    if (kapat) { kapat(); kapat = null; } el = null; tur = 0; document.body.className = ""; H.style.setProperty("--z", bosZemin); tema.content = bosZemin; kok.className = "kurulum";
    var kural = n("ol", "kural"); ["Telefon elden ele dolaşır. Herkes gizlice terime bakar.", "Biri sahtekârdır: terimi ve açıklamasını değil, yalnız alanını görür.", "Sırayla birer cümleyle anlatın, terimi söylemeyin. Sonra sahtekârı bulun."].forEach(function (x) { kural.append(n("li", "", x)); });
    var sol = n("div", "anlat"), sag = n("div", "sagi"), h = n("h1", "", "Sahtekâr mühendis"); sol.append(h, kural);
    sag.append(secim("Kaç kişisiniz?", [4, 5, 6, 7, 8].map(function (x) { return [x, x]; }), ayar.n, function (x) { ayar.n = x; }),
      secim("Terimler", [["kolay", "Yeni başlayan"], ["hepsi", "Hepsi"]], ayar.zor, function (x) { ayar.zor = x; }), dugme("Başla", yeniTur, "basla"));
    var ilk = !kok.firstChild, h; kok.replaceChildren(KAYIT.ust("sahtekar.html", "index.html"), sol, sag); scrollTo(0, 0); if (!ilk) { h = kok.querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }

  function yeniTur() { tur++; el = dagit(LISTE[ayar.zor], ayar.n, cikan, Math.random); ver(0); }
  function ver(i) { ekran("Telefonu " + kim(i) + "ya ver", RENKLER[i], [n("p", "", "Ötekiler ekrana bakmasın.")], [dugme("Ben " + kim(i) + "yum", function () { bak(i); })]); }

  /* gizli kart: basılı tutunca açılır, bırakınca kapanır; kısa dokunuş ya da klavye açar, ikincisi kapatır. Kapalıyken terim sayfada hiç durmaz. */
  function bak(i) {
    var kart = n("div", "gizli"), ac = dugme("Basılı tut ya da dokun", null, "bakac"), gec = dugme(i + 1 < ayar.n ? "Baktım, sıradakine geç" : "Baktım, oyuna geç", function () { if (i + 1 < ayar.n) ver(i + 1); else anlat(); }), acik = false, basildi = 0, yeniAcildi = false, isaretci = 0;
    kart.setAttribute("aria-live", "polite"); gec.disabled = true; ac.setAttribute("aria-pressed", "false");
    function goster(a) {
      if (a === acik) return; acik = a; kart.classList.toggle("acildi", a); ac.setAttribute("aria-pressed", String(a)); ac.textContent = a ? "Kapat" : "Yeniden bak"; gec.disabled = a;
      if (!a) { kart.replaceChildren(n("p", "", "Kapalı")); return; }
      var s = i === el.sahte; kart.replaceChildren(n("strong", "", s ? "Sahtekâr sensin" : SOZ[el.terim].tr), n("p", "", s ? "Terimi görmüyorsun. Dinle, alana uyan bir cümle kur." : cumle(SOZ[el.terim].t)), n("p", "", "Alan: " + AD[ALANI[el.terim]]));
    }
    kart.append(n("p", "", "Kapalı"));
    ac.onpointerdown = function (o) { if (o.button) return; isaretci = Date.now(); yeniAcildi = !acik; basildi = isaretci; goster(true); try { ac.setPointerCapture(o.pointerId); } catch (e) { /* yakalanamazsa pointerleave kapatır */ } };
    ac.onpointerup = function () { if (!basildi) return; isaretci = Date.now(); if (!yeniAcildi || isaretci - basildi > 350) goster(false); basildi = 0; };
    ac.onpointercancel = ac.onpointerleave = function () { if (basildi) { basildi = 0; goster(false); } };
    ac.onclick = function () { if (Date.now() - isaretci > 700) goster(!acik); }; ac.oncontextmenu = function (o) { o.preventDefault(); };
    function gizle() { basildi = 0; goster(false); } function gorunum() { if (document.hidden) gizle(); }
   
    ekran(kim(i), RENKLER[i], [kart, ac], [gec]); addEventListener("blur", gizle); document.addEventListener("visibilitychange", gorunum); kapat = function () { removeEventListener("blur", gizle); document.removeEventListener("visibilitychange", gorunum); };
  }

  function anlat() {
    ekran(kim(el.ilk) + " başlasın", null, [n("p", "", "Telefonu ortaya koyun. Sırayla herkes terimi bir cümleyle anlatsın, adını söylemesin."), n("p", "", "Çok açık anlatırsan sahtekâr terimi bulur. Çok kapalı anlatırsan senden şüphelenirler.")], [dugme("Herkes anlattı", oyla)]);
  }
  function oyla() {
    var k = n("div", "oylar"); for (var i = 0; i < ayar.n; i++) (function (i) { var b = n("button", "", kim(i)); b.type = "button"; b.style.background = RENKLER[i][0]; b.style.color = RENKLER[i][1]; b.onclick = function () { secildi(i); }; k.append(b); })(i);
    ekran("Sahtekâr kim?", null, [n("p", "", "Konuşun, sonra aynı anda parmakla gösterin. En çok oyu alana dokunun."), k], [dugme("Oylar eşit", function () { secildi(-1); }, "ikinci")]);
  }
  function secildi(i) {
    if (i !== el.sahte) { acilis(i < 0 ? "Oylar eşit, sahtekâr kaçtı" : kim(i) + " sahtekâr değildi", true); return; }
    ekran("Yakalandı! Sahtekâr " + kim(i), RENKLER[i], [n("p", "", "Son bir hakkın var: terim neydi? Alanı: " + AD[ALANI[el.terim]] + ". Tahminini yüksek sesle söyle.")], [dugme("Terimi aç", function () { acilis("Sahtekâr " + kim(i), null); })]);
  }
  var NEDEN = "Neden? Terimi bilen ne işe yaradığını söyler. Bilmeyen, alandaki her şeye uyan bir cümleyle yetinir.";
  /* kacti: true kaçtı; null yakalandı, tahmini doğru muydu diye sorulur */
  function acilis(ad, kacti) {
    var t = SOZ[el.terim], a = ALANI[el.terim], k = n("div", "acilan"), alt;
    k.append(n("strong", "", t.tr), n("p", "en", t.en), n("p", "", t.t));
    if (kacti) { TINI.cal("bitti"); alt = son(); }
    else alt = [n("p", "sor", "Tahmini doğru muydu?"), dugme("Bildi", function () { bitti(true); }), dugme("Bilemedi", function () { bitti(false); }, "ikinci")];
    var ic = [k]; if (kacti) ic.unshift(n("p", "", "Sahtekâr " + kim(el.sahte) + "ydu."), n("p", "", NEDEN)); ekran(ad, RENK[a], ic, alt);
  }
  function bitti(bildi) {
    TINI.cal("bitti"); ekran(bildi ? "Sahtekâr terimi bildi, turu aldı" : "Sahtekâr bilemedi, turu ekip aldı", RENK[ALANI[el.terim]], [n("p", "", "Terim: " + SOZ[el.terim].tr), n("p", "", NEDEN)], son());
  }
  function son() { return [dugme("Yeni tur", yeniTur), dugme("Ayarlara dön", kur, "ikinci")]; }
  kur();
})();
