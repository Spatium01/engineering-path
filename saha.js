/* Mühendislik holünde çalışan robot: topu (FUEL) toplama koluyla alır, HUB'a döner, atar; HUB topu yere geri verir.
   Ölçü robotun kendi birimidir (1 = 25 cm). 2026 HUB: gövde 1,19 m kare, ağız 1,83 m yukarıda; top 15 cm. h: yön, x-z düzleminde (z ters). */
window.SAHA = function (robot, A, HX, HZ) { /* A: {x0, x1, z0, z1} robot merkezinin gezebildiği yer; HX, HZ: HUB'ın yeri */
  "use strict";
  A.z0 += 4.6; A.z1 += 3; /* robot kapıların önünde değil, izleyiciye yakın şeritte gezer */
  var T = THREE, Q = Parts, M = Math, PI = M.PI, g = new T.Group(), P = robot.userData.parts, mods = robot.userData.mods, HY = 7.32, G = 39.2, UC = 0.85, KAPALI = PI / 4, R = 1.98;
  (function () { var b = new T.Group(), al = Q.alu("#c9c2c0"), koyu = Q.plastic("#3a3131"), i, e, r = 2.44; b.add(Q.put(Q.box(4.5, 4.7, 4.5, koyu), 0, 0.1, 0));
    [-2.3, 2.3].forEach(function (x) { [-2.3, 2.3].forEach(function (z) { b.add(Q.put(Q.box(0.18, 4.9, 0.18, al), x, 0, z)); }); });
    [0, 2.4, 4.75].forEach(function (y) { [-2.3, 2.3].forEach(function (k) { b.add(Q.put(Q.box(4.76, 0.16, 0.16, al), 0, y, k), Q.put(Q.box(0.16, 0.16, 4.76, al), k, y, 0)); }); });
    for (i = 0; i < 6; i++) { e = EP.group(Q.put(Q.box(r, 0.16, 0.14, Q.plastic("#c23a31")), 0, 7.2, r * 0.866), Q.put(Q.box(0.12, 2.5, 0.12, al), r / 2, 4.8, r * 0.866)); e.rotation.y = i * PI / 3; b.add(e); }
    for (i = -3; i < 4; i++) b.add(Q.put(Q.box(0.05, 2.6, 0.05, al), i * 0.7, 7.3, -2.2)); for (i = 0; i < 4; i++) b.add(Q.put(Q.box(4.25, 0.05, 0.05, al), 0, 7.9 + i * 0.64, -2.2));
    var h = Q.plastic("#a92e26"), k; h.side = T.DoubleSide; k = EP.group(Q.bake(b), EP.mesh(new T.CylinderGeometry(r, 1.5, 2.3, 6, 1, true).rotateY(PI / 6), h, 0, 6.05, 0)); k.position.set(HX, 0, HZ); g.add(k); })();
  var top = [], tm = Q.plastic("#fbbf24"), tg = new T.SphereGeometry(0.3, 24, 16), i, saat = 0, poz, is, avu, yuk, son = 0, sira = 0, v = new T.Vector3();
  function bos() { return { x: A.x0 + M.random() * (A.x1 - A.x0), z: A.z0 + 0.4 + M.random() * (A.z1 - A.z0 - 0.4) }; }
  for (i = 0; i < 16; i++) { top.push({ o: new T.Mesh(tg, tm) }); g.add(top[i].o); }
  /* hep aynı başlangıç: robot HUB'ın önünde, içinde dört top */
  function basla() {
    poz = { x: HX + 7.5, z: (A.z0 + A.z1) / 2, h: 2.6, vx: 0, vz: 0, w: 0 }; is = null; avu = 0; yuk = 4;
    top.forEach(function (b, i) { var q, n = 0; do q = bos(); while (n++ < 40 && (M.hypot(q.x - poz.x, q.z - poz.z) < 3 || top.slice(0, i).some(function (t) { return M.hypot(t.x - q.x, t.z - q.z) < 1; }))); b.s = i < 4 ? "robot" : "yer"; b.x = q.x; b.z = q.z; b.vx = b.vz = b.a = b.bosa = 0; });
    tik(1e-4);
  }
  function ac(a) { return M.atan2(M.sin(a), M.cos(a)); }
  function yakin(a, b, d) { return a + M.max(-d, M.min(d, b - a)); }
  function dolu() { return top.filter(function (t) { return t.s === "robot"; }); }
  function hubaYon(x, z) { return M.atan2(-(HZ - z), HX - x); }
  /* en az yolla ve en az dönüşle alınacak top: kol öne baktığı için yanaşma yönü de seçilir, duvara dayanan yönler elenir */
  function topSec() { var en = 1e9, s = null; top.forEach(function (t) { if (t.s !== "yer" || t.bosa > saat) return; for (var k = 0; k < 16; k++) { var h = k * PI / 8, x = t.x - 2.2 * M.cos(h), z = t.z + 2.2 * M.sin(h); if (x < A.x0 || x > A.x1 || z < A.z0 || z > A.z1) continue; var u = M.hypot(x - poz.x, z - poz.z) + 1.6 * M.abs(ac(h - poz.h)); if (u < en) { en = u; s = { t: t, x: x, z: z, h: h, son: saat + 7 }; } } }); return s; }
  function atisYeri() { var en = 1e9, s = null, k, b, u; for (k = 0; k < 24; k++) { b = bos(); u = M.hypot(b.x - HX, b.z - HZ); if (u < 7 || u > 15) continue; u = M.hypot(b.x - poz.x, b.z - poz.z) + M.random() * 3; if (u < en) { en = u; s = b; } } s = s || { x: poz.x, z: poz.z }; return { at: 1, x: s.x, z: s.z, h: hubaYon(s.x, s.z), son: saat + 9 }; }
  function yurut(dt) {
    if (is && (saat > is.son || !is.at && is.t.s !== "yer")) { if (!is.at && is.t.s === "yer") is.t.bosa = saat + 6; if (!is.at || !avu) is = null; }
    if (is && !is.at && dolu().length >= yuk) is = null;
    if (!is) is = dolu().length >= yuk ? atisYeri() : topSec() || (dolu().length ? atisYeri() : null); if (!is) return { x: poz.x, z: poz.z, h: poz.h };
    if (is.at) { is.h = hubaYon(poz.x, poz.z); if (M.hypot(is.x - poz.x, is.z - poz.z) < 0.4 && M.abs(ac(is.h - poz.h)) < 0.05 && saat > son + 0.42) { var f = dolu()[0]; if (f) { v.copy(P.shooter.userData.agiz[sira++ % 2]); P.shooter.localToWorld(v); g.worldToLocal(v); f.s = "at"; f.a = saat; f.m = v.clone(); son = saat; avu = 1; } else { avu = 0; is = null; yuk = 3 + M.floor(M.random() * 4); } } }
    else { var t = is.t; is.x = M.max(A.x0, M.min(A.x1, t.x - 2.2 * M.cos(is.h))); is.z = M.max(A.z0, M.min(A.z1, t.z + 2.2 * M.sin(is.h))); }
    return is || { x: poz.x, z: poz.z, h: poz.h };
  }
  function toplar(dt) {
    var c = M.cos(poz.h), s = M.sin(poz.h), asagi = P.intake.userData.arm.rotation.z < 0.15;
    top.forEach(function (b, i) { var u = saat - b.a, k, f = b.o, dx, dz, lx, ly; f.visible = b.s !== "robot" && b.s !== "hub"; if (b.s === "robot") return;
      if (b.s === "at") { f.position.set(b.m.x + (HX - b.m.x) * u / UC, b.m.y + ((HY - b.m.y) / UC + G * UC / 2) * u - G * u * u / 2, b.m.z + (HZ - b.m.z) * u / UC); if (u > UC + 0.06) { b.s = "hub"; b.a = saat + 0.5 + M.random() * 0.7; } return; }
      if (b.s === "hub") { if (u > 0) { var h = bos(); b.s = "yer"; b.x = HX + 2.7; b.z = M.max(A.z0, HZ + (M.random() - 0.3) * 3); b.vx = M.min(13, (h.x - b.x) * 0.9); b.vz = (h.z - b.z) * 0.9; } return; }
      if (b.s === "al") { k = M.min(1, u / 0.35); v.set(2.45 - k * 1.5, 0.3 + M.sin(k * 1.9) * 0.95, -b.ly); f.position.set(poz.x + v.x * c + v.z * s, v.y, poz.z - v.x * s + v.z * c); if (k === 1) b.s = "robot"; return; }
      dx = b.x - poz.x; dz = -(b.z - poz.z); lx = dx * c + dz * s; ly = -dx * s + dz * c;
      if (asagi && dolu().length < 8 && lx > 1.9 && lx < 2.7 && M.abs(ly) < 1.15) { b.s = "al"; b.a = saat; b.ly = ly; return; }
      if (M.abs(lx) < R + 0.3 && M.abs(ly) < R + 0.3) { /* tampon topu iter */ if (R - M.abs(lx) < R - M.abs(ly)) lx = lx < 0 ? -R - 0.3 : R + 0.3; else ly = ly < 0 ? -R - 0.3 : R + 0.3; k = poz.x + lx * c - ly * s; b.vx = poz.vx * 1.1 + M.max(-6, M.min(6, (k - b.x) * 6)); b.x = k; k = poz.z - lx * s - ly * c; b.vz = poz.vz * 1.1 + M.max(-6, M.min(6, (k - b.z) * 6)); b.z = k; }
      top.forEach(function (e, m) { if (m <= i || e.s !== "yer") return; var X = e.x - b.x, Z = e.z - b.z, l = M.hypot(X, Z) || 0.01; if (l < 0.6) { k = (0.6 - l) / 2 / l; b.x -= X * k; b.z -= Z * k; e.x += X * k; e.z += Z * k; b.vx -= X * k * 6; b.vz -= Z * k * 6; e.vx += X * k * 6; e.vz += Z * k * 6; } });
      k = M.exp(-0.9 * dt); b.vx *= k; b.vz *= k; b.x += b.vx * dt; b.z += b.vz * dt; var x0 = A.x0, x1 = A.x1 + 1, z0 = A.z0 - 1.6, z1 = A.z1 + 0.6; if (b.x < x0) { b.x = x0; b.vx = M.abs(b.vx) * 0.4; } if (b.x > x1) { b.x = x1; b.vx = -M.abs(b.vx) * 0.4; } if (b.z < z0) { b.z = z0; b.vz = M.abs(b.vz) * 0.4; } if (b.z > z1) { b.z = z1; b.vz = -M.abs(b.vz) * 0.4; }
      k = M.hypot(b.vx, b.vz) * dt; if (k > 1e-4) { v.set(b.vz, 0, -b.vx).normalize(); f.rotateOnWorldAxis(v, k / 0.3); } f.position.set(b.x, 0.3, b.z);
    });
  }
  function tik(dt) {
    saat += dt; var y = yurut(dt), dx = y.x - poz.x, dz = y.z - poz.z, l = M.hypot(dx, dz), uz = ac(y.h - poz.h), hiz = l < 0.03 ? 0 : M.min(5.2, M.sqrt(2 * 5 * l)); if (is && !is.at) hiz *= M.max(0.25, 1 - M.abs(uz) * 0.55); /* topa yönelmeden gazlamaz */
    var ax = (l ? dx / l * hiz : 0) - poz.vx, az = (l ? dz / l * hiz : 0) - poz.vz, a = M.hypot(ax, az), k = a > 7 * dt ? 7 * dt / a : 1, w = M.sign(uz) * M.min(2, M.sqrt(2 * 3.2 * M.abs(uz)), M.abs(uz) * 6);
    poz.vx += ax * k; poz.vz += az * k; poz.w = yakin(poz.w, w, 5 * dt); poz.x += poz.vx * dt; poz.z += poz.vz * dt; poz.h += poz.w * dt; robot.position.x = poz.x; robot.position.z = poz.z; robot.rotation.y = poz.h;
    var c = M.cos(poz.h), s = M.sin(poz.h), rx = poz.vx * c - poz.vz * s, ry = -poz.vx * s - poz.vz * c;
    mods.forEach(function (m) { var u = m.userData, vx = rx - poz.w * u.y, vy = ry + poz.w * u.x, sp = M.hypot(vx, vy), yon = 1, e; if (sp > 0.08) { e = ac(M.atan2(vy, vx) - (u.yaw || 0) - u.steer.rotation.y); if (M.abs(e) > PI / 2) { e -= M.sign(e) * PI; yon = -1; } u.steer.rotation.y += M.max(-12 * dt, M.min(12 * dt, e)); u.wheel.rotation.z -= yon * sp / 0.2 * dt; } });
    var kol = P.intake.userData, at = P.shooter.userData; kol.arm.rotation.z = yakin(kol.arm.rotation.z, is && is.at ? KAPALI : 0, dt * 1.8); kol.rolls.forEach(function (r) { r.rotation.z += dt * (is && is.at ? 0 : 7) * r.userData.yon; }); at.fly.rotation.z -= dt * (is && is.at ? 14 : 5); at.rsl.material.emissiveIntensity = M.sin(saat * 6) > 0 ? 0.9 : 0.1;
    robot.updateMatrixWorld(); toplar(dt);
  }
  basla();
  return { g: g, tik: tik, basla: basla, durum: function () { return { poz: poz, is: is && (is.at ? "at" : "topla"), robotta: dolu().length, top: top.map(function (t) { return t.s; }) }; } };
};
