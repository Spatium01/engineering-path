/* Ses efektleri: WebAudio ile üretilen kısa atölye sesleri, dosya yok. TINI.cal(ad) yalnız kullanıcı dokunduktan sonra, sesli okuma yokken çalar. Ayar cihazda ayrı anahtarda: "ep-ses" = "0" kapalı. */
window.TINI = (function () {
  "use strict";
  var AD = "ep-ses", c = null, ana, son = -1e9, dokundu = false, bellek = true, ARA = 130;
  /* [düzey, parçalar]; ton: [gecikme, süre, güç, Hz, bitiş Hz, dalga], vuruş (gürültü): [gecikme, süre, güç, Hz, Q] */
  var SES = {
    sec: [1.6, [[0, 0.07, 0.5, 420, 300, "triangle"]], [[0, 0.03, 1, 2200, 3]]],
    dogru: [1, [[0, 0.16, 0.8, 523, 0, "triangle"], [0.09, 0.28, 0.9, 784, 0, "triangle"]], [[0, 0.03, 0.5, 2400, 3]]],
    yanlis: [1.1, [[0, 0.14, 0.9, 196, 175, "triangle"], [0.1, 0.22, 0.8, 147, 131, "triangle"]], []],
    duzelt: [1, [[0.12, 0.3, 0.9, 440, 660, "triangle"]], [[0, 0.04, 0.9, 1700, 4], [0.07, 0.04, 0.9, 2100, 4]]],
    hedef: [0.82, [[0.04, 0.4, 0.8, 880, 0, "sine"], [0.04, 0.22, 0.35, 1320, 0, "sine"]], [[0, 0.06, 1, 700, 2]]],
    bitti: [1, [[0, 0.18, 0.8, 523, 0, "triangle"], [0.11, 0.18, 0.8, 659, 0, "triangle"], [0.22, 0.18, 0.8, 784, 0, "triangle"], [0.33, 0.45, 0.9, 1047, 0, "triangle"]], []],
    parca: [1, [[0, 0.18, 1, 150, 80, "sine"], [0.14, 0.6, 0.6, 659, 0, "triangle"], [0.14, 0.5, 0.35, 988, 0, "sine"], [0.26, 0.55, 0.45, 1319, 0, "sine"]], [[0, 0.07, 0.9, 450, 1.5]]]
  };
  /* c: ses bağlamı (ekran dışı da olur), t: başlangıç anı */
  function uret(c, hedef, ad, t) {
    var s = SES[ad], d = s[0];
    s[1].forEach(function (p) { var o = c.createOscillator(), k = c.createGain(), b = t + p[0]; o.type = p[5]; o.frequency.setValueAtTime(p[3], b); if (p[4]) o.frequency.exponentialRampToValueAtTime(p[4], b + p[1]); zarf(k, p[2] * d, b, p[1]); o.connect(k); k.connect(hedef); o.start(b); o.stop(b + p[1] + 0.02); });
    s[2].forEach(function (p) { var n = c.createBufferSource(), f = c.createBiquadFilter(), k = c.createGain(), b = t + p[0]; n.buffer = c.gurultu || (c.gurultu = gurultu(c)); f.type = "bandpass"; f.frequency.value = p[3]; f.Q.value = p[4]; zarf(k, p[2] * d, b, p[1]); n.connect(f); f.connect(k); k.connect(hedef); n.start(b); n.stop(b + p[1] + 0.02); });
  }
  function zarf(k, g, t, sure) { k.gain.setValueAtTime(0.0001, t); k.gain.linearRampToValueAtTime(g * 0.25, t + 0.006); k.gain.exponentialRampToValueAtTime(0.0001, t + sure); }
  function gurultu(c) { var b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0), i, x = 1; for (i = 0; i < d.length; i++) { x = x * 16807 % 2147483647; d[i] = x / 1073741823.5 - 1; } return b; } /* tohumlu: her açılışta aynı ses */
  function acik() { try { return localStorage.getItem(AD) !== "0"; } catch (e) { return bellek; } }
  function ac(a) { bellek = !!a; try { localStorage.setItem(AD, a ? "1" : "0"); } catch (e) { /* saklanamazsa bu sayfada geçerli */ } if (!a) kapat(); }
  function kapat() { if (c) { c.close(); c = null; } }
  /* bağlam ilk dokunuşta kurulur; sonradan gelen (sürgüyle tutan hedef gibi) sesler de duyulur */
  function uyan() {
    dokundu = true; var A = window.AudioContext || window.webkitAudioContext; if (!A || !acik()) return;
    try { if (!c) { c = new A(); ana = c.createGain(); ana.connect(c.destination); } if (c.state !== "running") return c.resume(); /* "interrupted": iPhone'da arama, Siri */ } catch (e) { c = null; }
  }
  function cal(ad) {
    var z = Date.now(), k = window.speechSynthesis; if (!dokundu || document.hidden || !acik() || k && (k.speaking || k.pending) || z - son < ARA) return;
    var bek = uyan(), b = c; if (!c) return; son = z;
    function ver() { if (b === c && Date.now() - z < 400) uret(c, ana, ad, c.currentTime + 0.01); } if (bek) bek.then(ver, function () { /* açılamazsa sessiz */ }); else ver(); /* duran bağlamda sesler birikmesin */
  }
  function dokun() { var b = uyan(); if (b) b.catch(function () { /* açılamazsa sessiz */ }); }
  addEventListener("pointerup", dokun, true); addEventListener("keydown", dokun, true);
  document.addEventListener("visibilitychange", function () { if (document.hidden) kapat(); }); /* gizlenen sekme susar, yarım ses dönüşe kalmaz */
  var dugme = document.getElementById("ses"); if (dugme && !acik()) dugme.style.display = "none"; /* ayar kapalıyken simülasyonun kendi ses düğmesi boşa durmasın */
  return { cal: cal, ac: ac, acik: acik, uret: uret, SES: SES };
})();
