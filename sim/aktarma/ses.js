/* Küçük sentez: dişli uğultusu (motor devriyle tizleşir, yükle kabalaşır), kavrama tıkı, atlama, kırılma. */
window.SES = (function () {
  "use strict";
  var c = null, ana, m, m2, hz, mg, gur, acik = true;
  function kur() {
    if (c || !acik || window.TINI && !TINI.acik()) return; var A = window.AudioContext || window.webkitAudioContext; if (!A) return; c = new A(); ana = c.createGain(); ana.gain.value = 0.45; ana.connect(c.destination);
    var b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0), i; for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; gur = b;
    hz = c.createBiquadFilter(); hz.type = "lowpass"; hz.frequency.value = 300; mg = c.createGain(); mg.gain.value = 0; hz.connect(mg); mg.connect(ana);
    m = c.createOscillator(); m.type = "sawtooth"; m.connect(hz); m.start(); m2 = c.createOscillator(); m2.type = "triangle"; m2.connect(hz); m2.start();
  }
  function git(p, v, t) { p.setTargetAtTime(v, c.currentTime, t || 0.05); }
  function vur(f, sure, siddet) { if (!c || !acik) return; var n = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; n.buffer = gur; q.type = "bandpass"; q.frequency.value = f; q.Q.value = 2.2; g.gain.setValueAtTime(siddet, t); g.gain.exponentialRampToValueAtTime(0.001, t + sure); n.connect(q); q.connect(g); g.connect(ana); n.start(t, Math.random() * 0.5, sure + 0.05); }
  return {
    kur: kur, ac: function (a) { acik = a; if (c) ana.gain.value = a ? 0.45 : 0; },
    motor: function (rpm, amp) { if (!c) return; rpm = Math.abs(rpm); git(m.frequency, 38 + rpm * 0.06); git(m2.frequency, 90 + rpm * 0.19); git(hz.frequency, 200 + rpm * 0.14 + amp * 3); git(mg.gain, rpm > 8 || amp > 12 ? 0.025 + Math.min(0.07, amp / 1500) : 0); },
    tik: function () { vur(2300, 0.05, 0.5); }, tak: function () { vur(520, 0.12, 0.9); }, atla: function () { vur(1100, 0.07, 0.9); }, kir: function () { vur(260, 0.35, 1.6); vur(3200, 0.12, 0.8); },
    dur: function () { if (c) c.suspend(); }, sur: function () { if (c && acik) c.resume(); }
  };
})();
