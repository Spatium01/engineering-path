/* Hesaplar ve kurallar. Çizim yok; node ile test edilir. */
(function (root, make) {
  if (typeof module === "object" && module.exports) module.exports = make();
  else root.Model = make();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var G = 9.81, RAD = Math.PI / 180;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- Gear ratio ----------
     Örnek motor: 15 rpm, 2 N·m. Kayıp, ivme ve motor eğrisi yok. */
  var gear = {
    input: 12, rpm: 15, torque: 2, teeth: [12, 18, 24, 30, 36, 42, 48],
    levels: [
      { need: 4.5, limit: 0, say: "Kutuyu kaldır!", learn: "Büyük dişli: daha çok torque." },
      { need: 4.5, limit: 3, say: "Şimdi 3 saniyede kaldır!", learn: "Dişli büyüdükçe kol yavaşlar." },
      { need: 3, limit: 2, say: "Kutu hafif, süre 2 saniye!", learn: "Hafif yükte küçük dişli yeter." },
      { need: 5.5, limit: 3, say: "En ağır kutu! Süre 3 saniye.", learn: "Yeterince güçlü, olabildiğince hızlı." }
    ],
    calc: function (out) {
      var ratio = out / gear.input, rpm = gear.rpm / ratio;
      return { ratio: ratio, rpm: rpm, torque: gear.torque * ratio, time: 0.25 / rpm * 60 };
    },
    judge: function (out, level) {
      var c = gear.calc(out);
      if (c.torque < level.need) return "weak";
      if (level.limit && c.time > level.limit + 1e-9) return "slow";
      return "ok";
    }
  };

  /* ---------- Swerve ve tank ----------
     Metre, radyan. heading 90° = ileri. Aynı üst hız, aynı ivme. */
  var drive = {
    vmax: 2.4, wmax: 3, acc: 7, wacc: 16, radius: 0.42, half: 1.55, depth: 4,
    levels: [
      { target: [0, 3.0], say: "İkisini de sarı alana sür!", learn: "Düz giderken ikisi aynı." },
      { target: [1.0, 0.7], say: "Alan şimdi yanda!", learn: "Swerve yana kayar, tank önce döner." },
      { target: [-1.0, 1.9], face: true, say: "Alana gir, yüzün ileri baksın!", learn: "Swerve dönmeden hizalanır." },
      { target: [0, 3.3], wall: [0, 2.0, 0.62, 0.14], say: "Engelin arkasına geç!", learn: "Swerve çevik; tank daha basit ve ucuz." }
    ],
    create: function () { return { x: 0, y: 0.7, h: 90 * RAD, vx: 0, vy: 0, v: 0, w: 0, done: 0 }; },
    step: function (kind, s, sx, sy, dt, level) {
      if (s.done) return s;
      var a = drive.acc * dt;
      if (kind === "swerve") {
        var ex = sx * drive.vmax - s.vx, ey = sy * drive.vmax - s.vy, e = Math.hypot(ex, ey);
        var k = e > a ? a / e : 1;
        s.vx += ex * k; s.vy += ey * k;
      } else {
        s.v += clamp(sy * drive.vmax - s.v, -a, a);
        s.w += clamp(-sx * drive.wmax - s.w, -drive.wacc * dt, drive.wacc * dt);
        s.h += s.w * dt;
        s.vx = Math.cos(s.h) * s.v; s.vy = Math.sin(s.h) * s.v;
      }
      s.x += s.vx * dt; s.y += s.vy * dt;
      var r = drive.radius, m = drive.half - r;
      s.x = clamp(s.x, -m, m); s.y = clamp(s.y, r, drive.depth - r);
      if (level && level.wall) {
        var o = level.wall, dx = s.x - clamp(s.x, o[0] - o[2], o[0] + o[2]), dy = s.y - clamp(s.y, o[1] - o[3], o[1] + o[3]);
        var d = Math.hypot(dx, dy);
        if (d < r) {
          if (d < 1e-6) s.y = o[1] - o[3] - r;
          else { s.x += dx / d * (r - d); s.y += dy / d * (r - d); }
          s.x = clamp(s.x, -m, m);
        }
      }
      return s;
    },
    /* Robot ekseninde istenen hız ve dönüşten, (x, y) noktasındaki swerve tekerinin hızı. */
    wheel: function (vx, vy, w, x, y) { return [vx - w * y, vy + w * x]; },
    inside: function (s, level) {
      if (Math.hypot(s.x - level.target[0], s.y - level.target[1]) > 0.38) return false;
      return !level.face || Math.sin(s.h) > Math.cos(25 * RAD);
    }
  };

  /* ---------- RSL ----------
     Kaynak: WPILib "How to Wire an FRC Robot" ve "Status Light Quick Reference".
     Kırmızı tel Lb, siyah tel N, La-Lb arası jumper. Sabit: disabled. Yanıp sönen: enabled. */
  var rsl = {
    wires: ["S-Lb", "GND-N", "La-Lb"],
    levels: [
      { wires: ["S-Lb", "GND-N", "La-Lb"], on: false, goal: "blink", say: "Robotu etkinleştir, ışığa bak!", learn: "Yanıp sönüyor: robot hareket edebilir." },
      { wires: ["S-Lb", "La-Lb"], on: false, goal: "lit", say: "Bir tel eksik. Işığı yak!", learn: "Siyah tel ortadaki N ucuna gider." },
      { wires: ["S-Lb", "GND-N"], on: false, goal: "lit", say: "Köprü teli kopmuş. Tamir et!", learn: "Köprü La ile Lb'yi birleştirir." },
      { wires: [], on: false, goal: "lit", say: "Hepsini sen bağla!", learn: "Kırmızı Lb'ye, siyah N'ye, köprü La–Lb." },
      { wires: ["S-Lb", "GND-N", "La-Lb"], on: true, goal: "safe", say: "Yaklaşmak istiyorum. Güvenli yap!", learn: "Sabit ışık: disabled. Yanıp sönerken yaklaşma!" }
    ],
    key: function (a, b) {
      return rsl.wires.filter(function (w) { var p = w.split("-"); return (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a); })[0] || null;
    },
    state: function (wires, enabled) {
      var all = rsl.wires.every(function (w) { return wires.indexOf(w) >= 0; });
      return !all ? "off" : enabled ? "blink" : "solid";
    },
    won: function (level, wires, enabled) {
      var s = rsl.state(wires, enabled);
      return level.goal === "blink" ? s === "blink" : level.goal === "safe" ? s === "solid" : s !== "off";
    }
  };

  /* ---------- Otonom ----------
     Izgara 5 x 4. Yön: 0 yukarı, 1 sağ, 2 aşağı, 3 sol. */
  var DX = [0, 1, 0, -1], DY = [1, 0, -1, 0];
  var auto = {
    w: 5, h: 4,
    levels: [
      { start: [2, 0, 0], goal: [2, 3], cap: 4, say: "Robotu sarı kareye götür!", learn: "Robot komutları sırayla yapar." },
      { start: [1, 0, 0], goal: [4, 2], cap: 7, say: "Bu kez dönmen gerek!", learn: "Dönüş yer değiştirmez, yalnız yönü çevirir." },
      { start: [2, 0, 0], goal: [2, 3], rocks: [[2, 1]], cap: 9, say: "Yol kapalı. Etrafından dolaş!", learn: "Kısa yol her zaman açık değildir." },
      { start: [2, 0, 0], piece: [2, 2], drop: [3, 3], cap: 8, say: "Topu al, sarı kareye bırak!", learn: "Önce yaklaş, sonra intake." },
      { start: [0, 0, 0], piece: [0, 3], drop: [3, 3], rocks: [[1, 1], [2, 2]], cap: 11, say: "Hepsi bir arada. Hadi!", learn: "Otonom rutin böyle yazılır." }
    ],
    rock: function (lv, x, y) { return (lv.rocks || []).some(function (r) { return r[0] === x && r[1] === y; }); },
    run: function (lv, prog) {
      var s = { x: lv.start[0], y: lv.start[1], d: lv.start[2], has: false, piece: lv.piece ? lv.piece.slice() : null };
      var log = [], fail = null;
      for (var i = 0; i < prog.length && !fail; i++) {
        var c = prog[i], fx = s.x + DX[s.d], fy = s.y + DY[s.d], ev = { cmd: c, i: i };
        if (c === "F") {
          if (fx < 0 || fy < 0 || fx >= auto.w || fy >= auto.h || auto.rock(lv, fx, fy) ||
              (s.piece && !s.has && s.piece[0] === fx && s.piece[1] === fy)) fail = "crash";
          else { s.x = fx; s.y = fy; }
        } else if (c === "L") s.d = (s.d + 3) % 4;
        else if (c === "R") s.d = (s.d + 1) % 4;
        else if (c === "I") {
          if (s.piece && !s.has && s.piece[0] === fx && s.piece[1] === fy) s.has = true; else fail = "empty";
        } else if (c === "O") {
          var free = fx >= 0 && fy >= 0 && fx < auto.w && fy < auto.h && !auto.rock(lv, fx, fy);
          if (s.has && free) { s.has = false; s.piece = [fx, fy]; } else fail = "empty";
        }
        ev.x = s.x; ev.y = s.y; ev.d = s.d; ev.has = s.has; ev.piece = s.piece && s.piece.slice(); ev.fail = fail; ev.fx = fx; ev.fy = fy;
        log.push(ev);
      }
      var ok = !fail && (lv.goal ? s.x === lv.goal[0] && s.y === lv.goal[1]
        : !!s.piece && !s.has && s.piece[0] === lv.drop[0] && s.piece[1] === lv.drop[1]);
      return { ok: ok, fail: fail, log: log };
    }
  };

  /* ---------- Kol ----------
     Kolun kendi ağırlığı yok, yük uçta nokta kütle. torque = m·g·L·cos(açı) */
  var arm = {
    levels: [
      { id: "angle", kg: 4, len: 0.9, say: "Kol en çok nerede zorlanır?", learn: "Yatayda! Yük o zaman en uzakta." },
      { id: "length", kg: 3, max: 20, min: 0.55, say: "Kolu ayarla: motor tutabilsin, rafa yetişsin!", learn: "Kısa kol, daha az torque." },
      { id: "ratio", kg: 5, len: 0.8, motor: 1, ratios: [15, 25, 40, 60], say: "Kolu tutan en hızlı dişliyi bul!", learn: "Yeten en küçük oran en hızlısıdır." },
      { id: "tip", kg: 10, len: 1.2, base: 25, bat: 6, half: 0.27, say: "Kolu uzat ama devrilme!", learn: "Ağırlık merkezi tekerleklerin arasında kalmalı." }
    ],
    torque: function (kg, len, deg) { return kg * G * len * Math.cos(deg * RAD); },
    holds: function (lv, ratio) { return lv.motor * ratio >= arm.torque(lv.kg, lv.len, 0); },
    best: function (lv) { return lv.ratios.filter(function (r) { return arm.holds(lv, r); }).sort(function (a, b) { return a - b; })[0]; },
    cog: function (lv, batX, reach) { return (lv.kg * lv.len * reach + lv.bat * batX) / (lv.kg + lv.base + lv.bat); }
  };

  var ders = {
    rpm: function (lv) { return lv.rpm * lv.teeth[0] / lv.teeth[1]; },
    answer: function (lv) {
      if (lv.type === "tap") return lv.teeth.indexOf(Math.min.apply(null, lv.teeth));
      if (lv.type === "torque") return lv.outs.indexOf(Math.max.apply(null, lv.outs));
      if (lv.type === "turn") return lv.teeth.length % 2 ? 1 : -1;
      if (lv.type === "ratio") return lv.pinion * lv.ratio;
      if (lv.type === "rpm") return ders.rpm(lv);
      return false;
    },
    levels: [
      { type: "tap", teeth: [12, 36], say: "Hızlı dönen dişliye dokun!", learn: "Küçük dişli daha hızlı döner." },
      { type: "torque", pinion: 12, outs: [18, 36, 24], say: "En çok torque veren kırmızıya dokun!", learn: "Büyük çıkış dişlisi: çok torque, az hız." },
      { type: "turn", teeth: [18, 30, 24], say: "Kırmızı hangi yöne döner?", learn: "Her temas yönü ters çevirir. İki temas: aynı yön." },
      { type: "ratio", pinion: 12, ratio: 3, outs: [24, 36, 48], say: "3:1 olsun. Hangisini takarsın?", learn: "36 ÷ 12 = 3. Gear ratio 3:1." },
      { type: "idler", teeth: [12, 36], idlers: [18, 24, 30], rpm: 90, say: "Ortadakine dokun. Kırmızının hızı değişti mi?", learn: "Ortadaki dişli oranı değiştirmez." },
      { type: "rpm", teeth: [12, 36], rpm: 90, say: "Kırmızı kaç rpm döner?", learn: "90 ÷ 3 = 30 rpm." }
    ]
  };
  /* Eşikler WPILib Systemcore belgesinden; akım, direnç ve süreler örnek. */
  var systemcore = {
    low: 6.75, back: 7.5, rest: 12.6, ohm: 0.025,
    volts: function (amps) { return systemcore.rest - amps * systemcore.ohm; },
    fits: function (dev, port) { return { power: "BRIDGE", radio: "ETH", rsl: "RSL" }[dev] === port; },
    /* En kalabalık hat kopar; o hattaki her motor durur. */
    cut: function (lines) { var n = {}, worst = null; lines.forEach(function (p) { n[p] = (n[p] || 0) + 1; if (worst === null || n[p] > n[worst]) worst = p; }); return { port: worst, alive: lines.length - n[worst] }; },
    signal: function (pressed) { return pressed ? 0 : 1; },
    levels: [
      { type: "plug", say: "Kabloları doğru yere tak!", learn: "Güç Bridge Port'tan, radyo Ethernet'ten girer." },
      { type: "can", motors: 4, alive: 3, say: "Bir kablo kopacak. 3 motor dönmeye devam etsin!", learn: "5 ayrı CAN hattı: arıza tek hatta kalır." },
      { type: "smart", say: "Bu parça hangi modda okunur?", learn: "Smart I/O: aynı port, seçtiğin iş." },
      { type: "limit", say: "Kol anahtara değince dursun!", learn: "Anahtar boşta 1, basılınca 0 okunur." },
      { type: "brownout", limit: 10, jobs: [["Sürüş", 160], ["Kol", 90], ["Intake", 50]], work: 4, say: "10 saniyede üç işi bitir. Aküyü çökertme!", learn: "6,75 V altı brownout: motorlar durur." }
    ]
  };
  return { systemcore: systemcore, ders: ders, gear: gear, drive: drive, rsl: rsl, auto: auto, arm: arm, clamp: clamp, RAD: RAD, DX: DX, DY: DY };
});
