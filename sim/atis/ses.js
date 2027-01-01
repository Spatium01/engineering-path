/* Küçük sentez: volanın uğultusu, topun kavranışı, kayan kauçuk, sekme, HUB'a düşüş. */
window.SES = (function () {
  "use strict";
  var c = null, ana, m, hz, mg, gur, acik = true;
  function kur() {
    if (c || !acik || window.TINI && !TINI.acik() || navigator.userActivation && !navigator.userActivation.isActive) return; var A = window.AudioContext || window.webkitAudioContext; if (!A) return; c = new A(); ana = c.createGain(); ana.gain.value = 0.5; ana.connect(c.destination);
    var b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0), i; for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; gur = b;
    m = c.createOscillator(); m.type = "sawtooth"; hz = c.createBiquadFilter(); hz.type = "lowpass"; hz.frequency.value = 200; mg = c.createGain(); mg.gain.value = 0; m.connect(hz); hz.connect(mg); mg.connect(ana); m.start();
  }
  function git(p, v) { p.setTargetAtTime(v, c.currentTime, 0.05); }
  function vur(f, q, g, s) { if (!c || !acik) return; var n = c.createBufferSource(), b = c.createBiquadFilter(), k = c.createGain(), t = c.currentTime; n.buffer = gur; b.type = "bandpass"; b.frequency.value = f; b.Q.value = q; k.gain.setValueAtTime(g, t); k.gain.exponentialRampToValueAtTime(0.001, t + s); n.connect(b); b.connect(k); k.connect(ana); n.start(t, Math.random() * 0.5, s + 0.05); }
  function ton(f, g, s, gec) { if (!c || !acik) return; var o = c.createOscillator(), k = c.createGain(), t = c.currentTime + (gec || 0); o.frequency.value = f; k.gain.setValueAtTime(0.0001, t); k.gain.linearRampToValueAtTime(g, t + 0.012); k.gain.exponentialRampToValueAtTime(0.001, t + s); o.connect(k); k.connect(ana); o.start(t); o.stop(t + s + 0.05); }
  return {
    kur: kur, ac: function (a) { acik = a; if (a) kur(); if (c) ana.gain.value = a ? 0.5 : 0; },
    motor: function (rpm, amp) { if (!c) return; git(m.frequency, 34 + rpm * 0.034); git(hz.frequency, 130 + rpm * 0.09 + amp * 5); git(mg.gain, rpm > 40 ? 0.018 + Math.min(0.05, amp / 700) : 0); },
    at: function () { vur(320, 1.4, 0.8, 0.13); vur(1500, 2, 0.16, 0.05); }, kay: function () { vur(2300, 7, 0.4, 0.2); }, sek: function (g) { vur(190, 1.6, Math.min(0.7, g), 0.1); },
    girdi: function () { vur(240, 2, 0.6, 0.2); ton(523, 0.09, 0.3); ton(784, 0.09, 0.42, 0.09); }, oldu: function () { [523, 659, 784, 1046].forEach(function (f, i) { ton(f, 0.08, 0.5, i * 0.09); }); }, tik: function () { vur(2600, 3, 0.12, 0.03); },
    dur: function () { if (c) c.suspend(); }, sur: function () { if (c && acik) c.resume(); }
  };
})();
