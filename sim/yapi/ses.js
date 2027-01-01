/* Küçük sentez: yerine oturan profil, metal gıcırtısı, kırılma, perçin tıkı. */
window.SES = (function () {
  "use strict";
  var c = null, ana, gur, gc, gf, acik = true;
  function kur() { if (c || !acik || window.TINI && !TINI.acik()) return; var A = window.AudioContext || window.webkitAudioContext; if (!A) return; c = new A(); ana = c.createGain(); ana.gain.value = 0.5; ana.connect(c.destination); gur = c.createBuffer(1, c.sampleRate, c.sampleRate); var d = gur.getChannelData(0), i; for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; var n = c.createBufferSource(); n.buffer = gur; n.loop = true; gf = c.createBiquadFilter(); gf.type = "bandpass"; gf.Q.value = 14; gf.frequency.value = 180; gc = c.createGain(); gc.gain.value = 0; n.connect(gf); gf.connect(gc); gc.connect(ana); n.start(); }
  function vur(f, q, g, s, tip) { if (!c || !acik) return; var n = c.createBufferSource(), b = c.createBiquadFilter(), k = c.createGain(), t = c.currentTime; n.buffer = gur; b.type = tip || "bandpass"; b.frequency.value = f; b.Q.value = q; k.gain.setValueAtTime(g, t); k.gain.exponentialRampToValueAtTime(0.001, t + s); n.connect(b); b.connect(k); k.connect(ana); n.start(t, Math.random() * 0.4, s + 0.05); }
  function cin(f, g, s) { if (!c || !acik) return; var o = c.createOscillator(), k = c.createGain(), t = c.currentTime; o.type = "triangle"; o.frequency.value = f; k.gain.setValueAtTime(g, t); k.gain.exponentialRampToValueAtTime(0.0008, t + s); o.connect(k); k.connect(ana); o.start(t); o.stop(t + s); }
  return { kur: kur, ac: function (a) { acik = a; if (c) ana.gain.value = a ? 0.5 : 0; },
    tak: function () { vur(900, 3, 0.5, 0.07); cin(620, 0.05, 0.16); }, tik: function () { vur(2600, 4, 0.35, 0.04); }, matkap: function () { vur(1500, 9, 0.6, 0.16); },
    gicir: function (k) { if (!c) return; gf.frequency.setTargetAtTime(150 + k * 520, c.currentTime, 0.05); gc.gain.setTargetAtTime(k > 0.55 ? (k - 0.55) * 1.6 : 0, c.currentTime, 0.05); },
    kir: function (bag) { vur(bag ? 2100 : 700, 1.1, 1.6, bag ? 0.14 : 0.42); vur(130, 1, 1.8, 0.3, "lowpass"); cin(bag ? 1450 : 410, 0.16, 0.6); cin(bag ? 2210 : 655, 0.09, 0.4); }, carp: function () { vur(95, 1, 2, 0.28, "lowpass"); vur(420, 1.5, 0.6, 0.12); },
    dur: function () { if (c) c.suspend(); }, sur: function () { if (c && acik) c.resume(); } };
})();
