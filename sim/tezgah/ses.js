/* Küçük sentez: motorun uğultusu (hızla tizleşir, yükle kabalaşır), kesici çıtı, süreklilik biplemesi, eriyen kılıf. */
window.SES = (function () {
  "use strict";
  var c = null, ana, m, hz, mg, sz, bip, gur, acik = true;
  function kur() {
    if (c || !acik || window.TINI && !TINI.acik()) return; var A = window.AudioContext || window.webkitAudioContext; if (!A) return; c = new A(); ana = c.createGain(); ana.gain.value = 0.5; ana.connect(c.destination);
    var b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0), i; for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; gur = b;
    m = c.createOscillator(); m.type = "sawtooth"; hz = c.createBiquadFilter(); hz.type = "lowpass"; hz.frequency.value = 300; mg = c.createGain(); mg.gain.value = 0; m.connect(hz); hz.connect(mg); mg.connect(ana); m.start();
    var n = c.createBufferSource(), f = c.createBiquadFilter(); n.buffer = b; n.loop = true; f.type = "highpass"; f.frequency.value = 3500; sz = c.createGain(); sz.gain.value = 0; n.connect(f); f.connect(sz); sz.connect(ana); n.start();
    var o = c.createOscillator(); o.frequency.value = 2100; bip = c.createGain(); bip.gain.value = 0; o.connect(bip); bip.connect(ana); o.start();
  }
  function git(p, v, t) { p.setTargetAtTime(v, c.currentTime, t || 0.04); }
  return {
    kur: kur, ac: function (a) { acik = a; if (a) kur(); if (c) ana.gain.value = a ? 0.5 : 0; },
    motor: function (rpm, amp) { if (!c) return; git(m.frequency, 40 + rpm * 0.075); git(hz.frequency, 220 + rpm * 0.16 + amp * 3); git(mg.gain, rpm > 20 || amp > 15 ? 0.03 + Math.min(0.09, amp / 1600) : 0); },
    cizirti: function (k) { if (c) git(sz.gain, k * 0.06); }, bip: function (k) { if (c) git(bip.gain, k ? 0.05 : 0, 0.008); },
    cit: function (tok) { if (!c || !acik) return; var n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; n.buffer = gur; f.type = "bandpass"; f.frequency.value = tok ? 420 : 1900; f.Q.value = 2.5; g.gain.setValueAtTime(tok ? 0.9 : 0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + (tok ? 0.12 : 0.05)); n.connect(f); f.connect(g); g.connect(ana); n.start(t, Math.random() * 0.5, 0.2); },
    dur: function () { if (c) c.suspend(); }, sur: function () { if (c && acik) c.resume(); }
  };
})();
