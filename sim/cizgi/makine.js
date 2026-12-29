/* Makineler: kütüphanedeki parçalardan kurulur, birim metre. Düzlem z=0 ekrandaki kâğıtla birebir çakışır:
   göz kaymalıdır (izdüşüm düzlemi kâğıda paralel), bu yüzden 1 m her yerde aynı pikseldir ama parçaların yanı ve üstü görünür. */
window.MAKINE = (function () {
  "use strict";
  var T = THREE, E = EP, Q = Parts, M = Models, put = Q.put, PI = Math.PI, H = HESAP, C = E.C, r, s, k, gun, duvar, kap, L = {}, acik = null;
  function alu(c) { return Q.alu(c || "#cfcacb"); }
  function kur(cv) {
    r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.5; r.shadowMap.enabled = !window.HAFIF; r.shadowMap.type = T.PCFSoftShadowMap; r.setClearColor(0, 0);
    s = new T.Scene(); s.environment = ISIK(r); k = new T.PerspectiveCamera(); k.matrixAutoUpdate = true; k.layers.enable(1);
    gun = new T.DirectionalLight(0xffffff, 1.75); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); gun.shadow.radius = 4;
    duvar = new T.Mesh(new T.PlaneGeometry(400, 400), new T.ShadowMaterial({ opacity: 0.32 })); duvar.receiveShadow = true; kap = new T.Group(); s.add(gun, gun.target, duvar, kap);
  }
  /* y: { W, H, s: px/m, ox, oy: makinenin sıfırı (px), derin: duvarın uzaklığı, bak: [x,y] göz kayması (derinliğe oranı), uzak } */
  function yerles(y) {
    r.setPixelRatio(AKICI.oran(innerWidth, innerHeight)); r.setSize(y.W, y.H, false); y.uzak = y.uzak || 3 * y.H / y.s;
    var sol = -y.ox / y.s, alt = -(y.H - y.oy) / y.s, D = y.uzak, ex = y.bak[0] * D, ey = y.bak[1] * D, n = D * 0.2, f = D * 3, o = n / D;
    if (y.orta) { ex = sol + y.W / y.s / 2; ey = alt + y.H / y.s / 2; }
    k.position.set(ex, ey, D); k.rotation.set(0, 0, 0); k.projectionMatrix.makePerspective((sol - ex) * o, (sol + y.W / y.s - ex) * o, (alt + y.H / y.s - ey) * o, (alt - ey) * o, n, f); k.projectionMatrixInverse.copy(k.projectionMatrix).invert();
    var g = y.golge, c = gun.shadow.camera; duvar.position.z = -y.derin; gun.target.position.set(g[0], g[1], 0); gun.position.set(g[0] + g[2] * 0.55, g[1] + g[2] * 0.9, g[2] * 1.5); c.left = c.bottom = -g[2]; c.right = c.top = g[2]; c.near = 0.01; c.far = g[2] * 5; c.updateProjectionMatrix(); gun.shadow.normalBias = g[2] * 0.004;
  }
  function ciz() { r.render(s, k); }
  function top() { return E.mesh(new T.IcosahedronGeometry(0.075, 4), Q.plastic("#f0ac12")); }
  function disli(n, yari, kal, renk) { var g = M.gear(n, renk || "#b9b4b5", { th: kal / yari * M.gearRadius(n) }); var o = E.group(g); g.scale.setScalar(yari / M.gearRadius(n)); return o; }
  function profil(w, h, d) { return Q.tube(w, h, d, { p: 0.05, r: 0.0095, c: "#a9a4a6" }); }
  function kose(b, w) { var o = Q.gusset(b * 8, w * 8, "#8d8789"); o.scale.setScalar(1 / 8); return E.group(o); } /* kütüphanedeki köşebent büyük ölçekte çizilmiştir */
  function teker(q, w) { /* düz lastikli atıcı tekerleği */
    var h = w / 2, p = new T.Shape(), i; p.absarc(0, 0, q * 0.74, 0, 7); for (i = 0; i < 6; i++) Q.hole(p, Math.cos(i * PI / 3) * q * 0.47, Math.sin(i * PI / 3) * q * 0.47, q * 0.15);
    return Q.bake(E.group(put(Q.lathe([[q * 0.72, -h], [q * 0.95, -h], [q, -h * 0.8], [q, h * 0.8], [q * 0.95, h], [q * 0.72, h]], Q.rubber("#231f20"), 48), 0, 0, 0, PI / 2), Q.plate(p, w * 0.7, Q.plastic("#c23a31"), 0.001, 24), put(Q.lathe([[0, 0], [q * 0.24, 0], [q * 0.24, h * 0.9], [q * 0.2, h], [0, h]], alu("#8d8789"), 24), 0, 0, 0, PI / 2), Q.bolts("cap", 0.0028, Q.circle(6, q * 0.185, h), "z")));
  }
  function bariyer(w, h) { /* profil çerçeve, içi sac */
    var g = E.group(put(Q.box(w - 0.04, 0.2, h - 0.04, Q.plastic("#3a3536"), 0.004))); [-1, 1].forEach(function (k) { g.add(put(Q.tube(0.08, 0.08, h, { p: 0.12, r: 0.02, c: "#a9a4a6" }), k * (w / 2 - 0.04), 0.2), put(Q.tube(Math.max(0.09, w - 0.16), 0.08, 0.08, { p: 0.12, r: 0.02, c: "#a9a4a6" }), 0, 0.2, k * (h / 2 - 0.04))); }); return Q.bake(g);
  }
  function raf(en) { return Q.bake(E.group(put(Q.box(en, 0.018, 0.16, Q.plastic("#d8d4d3"), 0.003), 0, -0.018, 0), put(kose(0.1, 0.022), -en * 0.3, -0.03, 0, 0, -PI / 2, -PI / 2), put(kose(0.1, 0.022), en * 0.3, -0.03, 0, 0, -PI / 2, -PI / 2))); }

  /* Asansör: iki dikme, zincir, araba. y=0 tablanın en alt hâli. */
  L.asansor = function (ust) {
    var g = new T.Group(), b = new T.Group(), ar = new T.Group(), yuk = new T.Group(), hd = {}, al = -0.13; ust = ust || 1.6;
    b.add(put(profil(0.56, 0.05, 0.05), 0, al - 0.05), put(profil(0.05, 0.05, 0.3), -0.17, al - 0.05, 0.05), put(profil(0.05, 0.05, 0.3), 0.17, al - 0.05, 0.05));
    [-1, 1].forEach(function (q) { b.add(put(profil(0.05, ust - al, 0.05), q * 0.17, al), put(kose(0.1, 0.04), q * 0.17, al + 0.02, 0.028, 0, q > 0 ? 0 : PI), put(kose(0.1, 0.04), q * 0.17, ust - 0.02, 0.028, PI, q > 0 ? PI : 0)); });
    b.add(put(profil(0.39, 0.05, 0.05), 0, ust), put(Q.motor(0.03, 0.1, { fins: 22 }), 0.075, al + 0.055, -0.03), put(Q.box(0.17, 0.09, 0.012, alu("#8d8482"), 0.002), 0.03, al + 0.01, 0.034), put(Q.hex(0.0065, 0.1), 0, al + 0.06, 0.03), put(Q.hex(0.0065, 0.08), 0, ust - 0.035, 0.01));
    b.add(Q.cable([[-0.0225, al + 0.06, 0], [-0.0225, ust / 2, 0], [-0.0225, ust - 0.035, 0]], 0.0045, "#2a2020"), Q.cable([[0.0225, al + 0.06, 0], [0.0225, ust / 2, 0], [0.0225, ust - 0.035, 0]], 0.0045, "#2a2020")); g.add(Q.bake(b));
    var d1 = disli(22, 0.024, 0.008), d2 = disli(22, 0.024, 0.008); d1.position.set(0, al + 0.06, 0.004); d2.position.set(0, ust - 0.035, 0.004); g.add(d1, d2);
    var p = Q.rr(0.42, 0.13, 0.02); Q.hole(p, 0, 0, 0.03); Q.hole(p, -0.09, 0, 0.026); Q.hole(p, 0.09, 0, 0.026); ar.add(put(Q.plate(p, 0.006, alu("#bdb7b8")), 0, 0.02, 0.05));
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (q) { ar.add(put(Q.bearing(0.014, 0.012, "z"), q[0] * 0.17, 0.02 + q[1] * 0.045, 0.06, PI / 2)); });
    ar.add(Q.bolts("cap", 0.005, [[-0.13, 0.07, 0.053], [0.13, 0.07, 0.053], [-0.13, -0.03, 0.053], [0.13, -0.03, 0.053], [-0.03, -0.03, 0.053], [0.03, -0.03, 0.053]], "z"));
    ar.add(put(Q.box(0.26, 0.012, 0.19, Q.plastic("#2a2020"), 0.003), 0, -0.012, 0.15), put(Q.box(0.26, 0.012, 0.005, Q.plastic("#f5f4f4"), 0.001), 0, 0, 0.243), put(kose(0.07, 0.02), -0.1, -0.02, 0.06, 0, -PI / 2, -PI / 2), put(kose(0.07, 0.02), 0.1, -0.02, 0.06, 0, -PI / 2, -PI / 2)); Q.bake(ar); ar.add(yuk); g.add(ar);
    var rf = raf(0.22), tp = top(); g.add(rf, tp); tp.position.z = 0.15;
    return { g: g, araba: ar, raf: rf, top: tp, hazirla: function (v) { hd = v.hedef[0]; while (yuk.children.length) yuk.remove(yuk.children[0]); if (v.yuk > 1) yuk.add(put(Q.battery(0.18, 0.16, 0.076), 0, 0, 0.15)); tp.visible = !!v.top; rf.position.set(0.355, v.hedef[0].y, 0.02); },
      kare: function (c, i) { var y = ara(c.konum || c.y, i); ar.position.y = y; if (hd.y1 != null) rf.position.y = H.hy(hd, i * H.DT); d1.rotation.z = d2.rotation.z = -y / 0.024; if (c.top) { var d = c.dokuldu >= 0 ? Math.max(0, i - c.dokuldu) * H.DT : 0; tp.position.set(-Math.min(0.5, d * 0.6), ara(c.top, i) + 0.075, 0.15 + Math.min(0.2, d * 0.9)); tp.rotation.z = d * 6; } },
      uc: function (c, i) { return [-0.21, ara(c.y, i)]; } };
  };

  /* Kol: sağdaki kuleden kâğıda uzanır. Mafsal (0,0). */
  L.kol = function () {
    var g = new T.Group(), b = new T.Group(), a = new T.Group(), Lk = H.KOL.L, al = -0.8;
    [-1, 1].forEach(function (q) { b.add(put(profil(0.05, 0.86, 0.05), 0.02, al, q * 0.075), put(profil(0.42, 0.05, 0.05), 0.05, al - 0.05, q * 0.075), put(Q.block(0.085, 0.085, 0.022, 0.012), 0, 0, q * 0.105, 0, q > 0 ? 0 : PI)); });
    b.add(put(profil(0.05, 0.05, 0.2), 0.02, al + 0.3, 0), put(Q.motor(0.03, 0.1, { fins: 22 }), 0.02, -0.21, 0.19), put(Q.box(0.09, 0.09, 0.05, alu("#8d8482"), 0.003), 0.02, -0.255, 0.11)); g.add(Q.bake(b));
    var buyuk = disli(60, 0.13, 0.014, "#b9b4b5"), kucuk = disli(18, 0.039, 0.02, "#fbbf24"); buyuk.position.set(0, 0, 0.15); kucuk.position.set(0.02, -0.1678, 0.15); g.add(kucuk); var yon = Math.atan2(-0.1678, 0.02); /* merkez uzaklığı 0,169 = yarıçaplar toplamı */
    a.add(put(profil(Lk - 0.02, 0.05, 0.05), -Lk / 2 + 0.03, -0.025), put(Q.hex(0.011, 0.36), 0, 0, 0.02));
    [-1, 1].forEach(function (q) { var p = new T.Shape(); p.moveTo(-0.07, -0.035); p.lineTo(0.05, -0.035); p.lineTo(0.05, 0.035); p.lineTo(-0.07, 0.035); p.closePath(); Q.hole(p, -0.05, 0, 0.008); a.add(put(Q.plate(p, 0.006, alu("#bdb7b8")), -Lk + 0.05, 0, q * 0.029), Q.bolts("cap", 0.0045, [[-Lk + 0.03, 0.022, q * 0.032], [-Lk + 0.08, 0.022, q * 0.032], [-Lk + 0.03, -0.022, q * 0.032], [-Lk + 0.08, -0.022, q * 0.032]], q > 0 ? "z" : "-z")); });
    a.add(put(Q.rod(0.018, 0.11, Q.rubber(), "z", 24), -Lk, 0, 0, PI / 2)); Q.bake(a); a.add(buyuk); g.add(a);
    var yuk = asili(), pim = new T.Group(), kil = new T.Group(), q0 = Math.asin(-0.5 / Lk), px = -0.42 * Math.cos(q0) + 0.037 * Math.sin(q0), py = 0.42 * Math.sin(q0) + 0.037 * Math.cos(q0); g.add(yuk);
    /* kilit: kolun üstünden geçen pim, açılınca silindire çekilir */
    kil.add(Q.bake(E.group(put(profil(0.05 - px, 0.05, 0.05), px / 2, py - 0.025, -0.13), put(Q.rod(0.021, 0.09, alu("#8d8789"), "z", 28), px, py, -0.075, PI / 2), Q.bolts("cap", 0.004, [[px - 0.013, py + 0.013, -0.03], [px + 0.013, py + 0.013, -0.03], [px - 0.013, py - 0.013, -0.03], [px + 0.013, py - 0.013, -0.03]], "z")))); pim.add(put(Q.rod(0.012, 0.14, Q.plastic("#fbbf24"), "z", 20), 0, 0, -0.015, PI / 2)); pim.position.set(px, py, 0); kil.add(pim); g.add(kil);
    var raflar = [0, 1, 2].map(function () { var o = raf(0.2); g.add(o); return o; });
    return { g: g, hazirla: function (v) { var son = {}; raflar.forEach(function (o, i) { var h = v.hedef[i]; o.visible = !!h && !son[h.y]; if (!h) return; son[h.y] = 1; o.position.set(-Math.sqrt(Lk * Lk - h.y * h.y), h.y - 0.036, -0.09); }); yuk.userData.ek = v.ek; kil.visible = !!v.kilit; kil.userData.t = v.kilit; },
      kare: function (c, i) { var q = ara(c.q, i), e = yuk.userData.ek, t = i * H.DT; a.rotation.z = -q; kucuk.rotation.z = M.meshAngle(-q, 60, 18, yon); pim.position.z = -0.085 * H.kis((t - (kil.userData.t || 0)) / 0.12, 0, 1); yuk.visible = !!e; if (e && e.kg < 0) { var w = Math.max(0, t - e.t), qb = w ? ara(c.q, e.t / H.DT) : q; yuk.position.set(-Lk * Math.cos(qb), Lk * Math.sin(qb) - 4.9 * w * w, 0.046); yuk.visible = w < 0.45; } else if (e) { var u = Math.max(0, e.t - t); yuk.position.set(-Lk * Math.cos(q), Lk * Math.sin(q) + u * u * 3 + (u > 0 ? 0.02 : 0), 0.046); yuk.visible = u < 0.7; } },
      uc: function (c, i) { var q = ara(c.q, i); return [-Lk * Math.cos(q) - 0.02, Lk * Math.sin(q)]; } };
  };

  function asili() { return Q.bake(E.group(Q.cable([[0, 0, 0], [0, -0.05, 0], [0, -0.09, 0]], 0.004, "#12110f"), put(Q.lathe([[0, 0], [0.036, 0], [0.04, 0.004], [0.04, 0.05], [0.036, 0.054], [0.012, 0.054], [0.01, 0.07], [0, 0.07]], Q.steel("#3d3738"), 32), 0, -0.155, 0))); }

  /* İkili: kısa asansörün arabasında kısa kol. y=0 arabanın en alt hâli, mafsal ondan IKILI.mil kadar yukarıda. */
  L.ikili = function () {
    var A = L.asansor(1.02), g = A.g, o = H.IKILI, a = new T.Group(), b = new T.Group(), rf = new T.Group(), yuk = asili(), z = 0.15, hedef, w = o.raf[2] - o.raf[0], hy = 0; g.remove(A.raf, A.top);
    [-1, 1].forEach(function (q) { var p = new T.Shape(); p.moveTo(-0.06, 0); p.lineTo(0.06, 0); p.lineTo(0.03, o.mil + 0.03); p.lineTo(-0.03, o.mil + 0.03); p.closePath(); Q.hole(p, 0, o.mil, 0.014); b.add(put(Q.plate(p, 0.006, alu("#bdb7b8")), 0, 0, z + q * 0.045), put(Q.bearing(0.014, 0.01, "z"), 0, o.mil, z + q * 0.052, PI / 2), Q.bolts("cap", 0.004, [[-0.04, 0.014, z + q * 0.049], [0.04, 0.014, z + q * 0.049]], q > 0 ? "z" : "-z")); });
    b.add(put(Q.motor(0.022, 0.07, { fins: 18 }), 0.085, 0.026, z - 0.01)); A.araba.add(Q.bake(b)); var kucuk = disli(16, 0.018, 0.01, "#fbbf24"), buyuk = disli(48, 0.054, 0.008, "#b9b4b5"); kucuk.position.set(0.06235, o.mil - 0.036, z + 0.066); buyuk.position.set(0, 0, 0.066); A.araba.add(kucuk); var yon = Math.atan2(-0.036, 0.06235);
    a.add(put(profil(o.L - 0.01, 0.036, 0.036), -o.L / 2 + 0.025, -0.018), put(Q.hex(0.0065, 0.15), 0, 0, 0));
    [-1, 1].forEach(function (q) { a.add(put(Q.plate(Q.rr(0.09, 0.05, 0.008), 0.005, alu("#bdb7b8")), -o.L + 0.03, 0, q * 0.021), Q.bolts("cap", 0.0035, [[-o.L + 0.045, 0.014, q * 0.024], [-o.L + 0.045, -0.014, q * 0.024], [-o.L + 0.065, 0.014, q * 0.024], [-o.L + 0.065, -0.014, q * 0.024]], q > 0 ? "z" : "-z")); });
    a.add(put(Q.rod(0.014, 0.085, Q.rubber(), "z", 24), -o.L, 0, 0, PI / 2)); Q.bake(a); a.add(buyuk); a.position.set(0, o.mil, z); A.araba.add(a); g.add(yuk);
    rf.add(Q.bake(E.group(put(Q.box(w, o.raf[3] - o.raf[1], 0.2, Q.plastic("#d8d4d3"), 0.004), (o.raf[0] + o.raf[2]) / 2, o.raf[1], z), put(profil(0.05, o.raf[1] + 0.13, 0.05), o.raf[0] + 0.05, -0.13, z), put(profil(0.05, 0.05, 0.3), o.raf[0] + 0.05, -0.18, z), put(kose(0.1, 0.04), o.raf[0] + 0.05, o.raf[1] - 0.02, z + 0.028, PI, PI), put(kose(0.1, 0.04), o.raf[0] + 0.05, -0.11, z + 0.028, 0, 0)))); g.add(rf);
    var hr = raf(0.17); g.add(hr);
    return { g: g, hazirla: function (v) { A.hazirla({ hedef: [{ y: 0 }] }); hedef = v.hedef[0][0]; rf.visible = hr.visible = !v.rafsiz; yuk.userData.ek = v.ek; },
      kare: function (c, i) { var y = ara(c.y, i), q = ara(c.q, i), e = yuk.userData.ek, t = i * H.DT; A.kare(c, i); a.rotation.z = -q; kucuk.rotation.z = M.meshAngle(-q, 48, 16, yon); hr.position.set(-o.L, H.hy(hedef, t) + o.mil - 0.032, z - 0.115); yuk.visible = !!e; if (e) { var u = Math.max(0, e.t - t); yuk.position.set(-o.L * Math.cos(q), y + o.mil + o.L * Math.sin(q) + u * u * 3 + (u > 0 ? 0.02 : 0), z + 0.036); yuk.visible = u < 0.5; } } };
  };

  /* Atıcı: volan (0,0); top soldan yukarı sarılıp 65 derecede çıkar. */
  L.volan = function () {
    var g = new T.Group(), b = new T.Group(), o = H.VOLAN, R = o.r + 2 * o.topR - 0.012, f = new T.Group(), i, a, toplar = [];
    var yan = new T.Shape(), pts = []; for (a = 262; a >= 152; a -= 5) pts.push([Math.cos(a * PI / 180) * (R + 0.018), Math.sin(a * PI / 180) * (R + 0.018)]); pts.push([0.03, 0.085], [0.085, 0.03], [0.085, -0.225]); pts.forEach(function (p, j) { if (j) yan.lineTo(p[0], p[1]); else yan.moveTo(p[0], p[1]); }); yan.closePath(); Q.hole(yan, 0, 0, 0.022); Q.hole(yan, 0.05, -0.12, 0.022); Q.hole(yan, 0.02, -0.19, 0.016);
    b.add(put(Q.plate(yan, 0.006, alu("#8f8a8c")), 0, 0, -0.1), put(profil(0.42, 0.05, 0.05), -0.03, -0.27, -0.12));
    var bas = new T.CylinderGeometry(R, R, 0.17, 40, 1, true, 242 * PI / 180, 110 * PI / 180), bm = alu("#a5a2a6"); bm.side = T.DoubleSide; bas.rotateX(PI / 2); var bh = E.mesh(E.smooth(bas), bm); /* silindirin açısı burada -y yönünden başlar */
    b.add(bh);
    b.add(put(Q.bearing(0.02, 0.012, "z"), 0, 0, -0.094, PI / 2), put(Q.motor(0.03, 0.1, { fins: 22 }), 0, 0, -0.17, 0, PI, 0), Q.bolts("cap", 0.005, [[0.07, -0.21, -0.097], [0.07, 0.02, -0.097], [-0.03, -0.21, -0.097], [-0.12, -0.17, -0.097], [-0.185, -0.06, -0.097], [-0.18, 0.05, -0.097]], "z")); g.add(b);
    [-0.035, 0.035].forEach(function (z) { f.add(put(teker(o.r, 0.04), 0, 0, z)); }); f.add(Q.hex(0.0065, 0.2)); var isaret = put(Q.box(0.012, 0.006, 0.002, Q.plastic("#f5f4f4"), 0), 0.03, 0, 0.0545); f.add(isaret); g.add(f);
    for (i = 0; i < 3; i++) { toplar.push(top()); g.add(toplar[i]); }
    return { g: g, hazirla: function (v) { g.userData.atis = v.atis; toplar.forEach(function (t, j) { t.visible = j < v.atis.length; }); },
      kare: function (c, i, d) { var t = d, yer = 0; f.rotation.z = -c.y.slice(0, Math.floor(i) + 1).reduce(function (x, y) { return x + y; }, 0) * PI / 30 * H.DT * 0.06;
        g.userData.atis.forEach(function (q, j) { var u = t - q.t, m = toplar[j], ro = o.r + o.topR - 0.006, a; if (u > 0.5) { m.visible = false; return; } m.visible = true;
          if (u >= 0) { a = 155 * PI / 180; var y = u * 4; m.position.set(Math.cos(a) * ro + Math.cos(o.aci) * y, Math.sin(a) * ro + Math.sin(o.aci) * y, 0); }
          else { yer = Math.min(1, -u / 0.16); a = (155 + 95 * yer) * PI / 180; m.position.set(Math.cos(a) * ro, Math.sin(a) * ro, 0); if (u < -0.16) { var sira = g.userData.atis.filter(function (w, n) { return n < j && w.t - t > 0; }).length; m.position.set(Math.cos(a) * ro + sira * 0.152, Math.sin(a) * ro - (sira ? 0.03 : 0), 0); m.visible = sira < 2; } } }); } };
  };

  /* Robot (lib/robot.js), yukarıdan. z yukarı, 1 birim 25 cm. */
  L.robot = function () {
    var g = new T.Group(), R = ROBOT.robot(), e = new T.Group(), tut = new T.Group(), yon = 0; R.scale.setScalar(0.25); R.rotation.x = PI / 2; R.userData.parts.intake.userData.arm.rotation.z = 0; tut.add(R); g.add(tut, e); var toplar = [];
    return { g: g, hazirla: function (v, don) { while (e.children.length) e.remove(e.children[0]); toplar = [];
        (v.engel || []).forEach(function (q) { var w = q[2] - q[0], h = q[3] - q[1], o = bariyer(w, h); o.rotation.x = PI / 2; o.position.set((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, 0); e.add(o); });
        (v.ugra || []).forEach(function (q) { var o = new T.Group(); [[0, 0], [0.16, 0.05], [0.04, 0.17]].forEach(function (p) { var t = top(); t.position.set(p[0] - 0.06, p[1] - 0.07, 0.075); o.add(t); }); o.position.set(q[0], q[1], 0); e.add(o); toplar.push(o); }); g.rotation.z = don ? PI / 2 : 0; },
      kare: function (c, i) { var n = Math.floor(i), a = c.y[n], b = c.y[Math.min(c.y.length - 1, n + 1)], f = i - n, v = c.v[n], h = Math.hypot(v[0], v[1]); tut.position.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 0);
        if (h > 0.15) yon = Math.atan2(v[1], v[0]); R.userData.mods.forEach(function (m) { m.userData.steer.rotation.y = yon; m.userData.wheel.rotation.z = -i * h * H.DT / H.ROBOT.r; });
        toplar.forEach(function (o, j) { o.visible = c.ugra[j] < 0 || i < c.ugra[j]; }); } };
  };
  function ara(a, i) { var n = Math.min(a.length - 1, Math.floor(i)), b = a[Math.min(a.length - 1, n + 1)]; return a[n] + (b - a[n]) * (i - n); }
  var hazir = {};
  return { kur: kur, yerles: yerles, ciz: ciz, ara: ara, gl: function () { return r; }, sec: function (kod) { if (acik) kap.remove(acik.g); acik = hazir[kod] || (hazir[kod] = L[kod]()); kap.add(acik.g); return acik; } };
})();
