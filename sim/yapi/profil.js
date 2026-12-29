/* Profil, köşebent ve kıskaç modelleri. 1 birim = 100 mm. Profil gerçek delikli kutudur; kemiklerle esner, gerilmesi yüzeyinde boyanır. */
window.PROFIL = (function () {
  "use strict";
  var T = THREE, H = HESAP, E = EP, Q = Parts, PI = Math.PI, put = Q.put, onb = {}, IST = 32;
  function yuz(L, w, dl) { /* delikli dikdörtgen: üçgen listesi, aynı boy bir kez hesaplanır */
    var k = L.toFixed(3) + "|" + w.toFixed(3) + "|" + dl.map(function (d) { return d.map(function (v) { return v.toFixed(3); }).join(); }).join(";"); if (onb[k]) return onb[k];
    var s = new T.Shape(); s.moveTo(0, -w / 2); s.lineTo(L, -w / 2); s.lineTo(L, w / 2); s.lineTo(0, w / 2); s.closePath(); dl.forEach(function (d) { Q.hole(s, d[0], d[1], d[2]); });
    var g = new T.ShapeGeometry(s, 5), i = g.index.array, p = g.attributes.position.array, o = []; for (var j = 0; j < i.length; j++) o.push(p[i[j] * 3], p[i[j] * 3 + 1]); return onb[k] = o;
  }
  /* m: üye, L: boy, n: eleman sayısı, s0 ve s1: kesit başı ve sonu (birim). x boyuna, y yükseklik, z derinlik. */
  function geometri(m, L, n, s0, s1) {
    var S = H.STOK[m.k], b = H.boyut(m.k, m.yat), h = b.h / 100, d = b.b / 100, t = b.t / 100, Le = L / n, P = [], N = [], R = [], c = Math.min(0.018, t * 0.6), lama = S.tur === "dolu", u = S.tur === "u";
    function uc(A, B, C, nx, ny, nz, r) { var ax = B[0] - A[0], ay = B[1] - A[1], az = B[2] - A[2], bx = C[0] - A[0], by = C[1] - A[1], bz = C[2] - A[2]; if ((ay * bz - az * by) * nx + (az * bx - ax * bz) * ny + (ax * by - ay * bx) * nz < 0) { var q = B; B = C; C = q; } P.push(A[0], A[1], A[2], B[0], B[1], B[2], C[0], C[1], C[2]); for (var i = 0; i < 3; i++) { N.push(nx, ny, nz); R.push(r, r, r); } }
    function dort(A, B, C, D, n, r) { uc(A, B, C, n[0], n[1], n[2], r); uc(A, C, D, n[0], n[1], n[2], r); }
    /* yüz: eksen "z" ya da "y", yön ±1, uzaklık o, genişlik w */
    function yer(eks, o, x, v) { return eks === "z" ? [x, v, o] : [x, o, v]; }
    function duvar(eks, yon, o, w, x0, x1, dl, ic) {
      var no = eks === "z" ? [0, 0, yon] : [0, yon, 0], q = yuz(x1 - x0, w - 2 * c, dl.map(function (e) { return [e[0] - x0, e[1], e[2]]; })), i, a, k;
      for (i = 0; i < q.length; i += 6) uc(yer(eks, o, x0 + q[i], q[i + 1]), yer(eks, o, x0 + q[i + 2], q[i + 3]), yer(eks, o, x0 + q[i + 4], q[i + 5]), no[0], no[1], no[2], 1);
      dl.forEach(function (e) { var m = e[2] > 0.06 ? 28 : 10; for (i = 0; i < m; i++) { a = i / m * PI * 2; k = (i + 1) / m * PI * 2; var ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(k), sb = Math.sin(k), nn = eks === "z" ? [-ca, -sa, 0] : [-ca, 0, -sa]; dort(yer(eks, o, e[0] + ca * e[2], e[1] + sa * e[2]), yer(eks, o, e[0] + cb * e[2], e[1] + sb * e[2]), yer(eks, o - yon * t, e[0] + cb * e[2], e[1] + sb * e[2]), yer(eks, o - yon * t, e[0] + ca * e[2], e[1] + sa * e[2]), nn, e[2] > 0.06 ? 0.8 : 0.3); } });
      if (ic) { var g = yuz(x1 - x0, w - 2 * t, dl.filter(function (e) { return e[2] > 0.06; }).map(function (e) { return [e[0] - x0, e[1], e[2]]; })); for (i = 0; i < g.length; i += 6) uc(yer(eks, o - yon * t, x0 + g[i], g[i + 1]), yer(eks, o - yon * t, x0 + g[i + 2], g[i + 3]), yer(eks, o - yon * t, x0 + g[i + 4], g[i + 5]), -no[0], -no[1], -no[2], u ? 0.85 : 0.22); }
    }
    function pah(x0, x1) { [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (q) { if (u && q[1] > 0) { /* U ağzı: flanş ucu düz */ var y = q[0] * h / 2; dort([x0, y, d / 2 - c], [x1, y, d / 2 - c], [x1, y - q[0] * t, d / 2 - c], [x0, y - q[0] * t, d / 2 - c], [0, 0, 1], 1); return; } var y1 = q[0] * h / 2, z1 = q[1] * d / 2; dort([x0, y1, z1 - q[1] * c], [x1, y1, z1 - q[1] * c], [x1, y1 - q[0] * c, z1], [x0, y1 - q[0] * c, z1], [0, q[0] * 0.707, q[1] * 0.707], 1); }); }
    function sira(w) { return w > 0.4 ? [-w / 4, w / 4] : w > 0.2 ? [0] : []; }
    function bant(x0, x1, xc, buyuk) { /* bir yarım eleman (ya da delikli tam eleman) */
      var kr = 0.026, sig = xc != null && xc - x0 > kr + 0.01 && x1 - xc > kr + 0.01;
      function dl(w, tur) { if (buyuk === tur && sig) return [[xc, 0, H.delikCap(m.k, tur, m.yat) / 200]]; return sig ? sira(w).map(function (v) { return [xc, v, kr]; }) : []; }
      if (lama) { var az = h > d; duvar("z", 1, d / 2, h, x0, x1, az ? dl(h) : [], 0); duvar("z", -1, -d / 2, h, x0, x1, az ? dl(h) : [], 0); duvar("y", 1, h / 2, d, x0, x1, az ? [] : dl(d), 0); duvar("y", -1, -h / 2, d, x0, x1, az ? [] : dl(d), 0); }
      else { if (!u) duvar("z", 1, d / 2, h, x0, x1, dl(h, "yan"), 1); duvar("z", -1, -d / 2, h, x0, x1, dl(h, "yan"), 1); duvar("y", 1, h / 2, d, x0, x1, dl(d, "ust"), 1); duvar("y", -1, -h / 2, d, x0, x1, dl(d, "ust"), 1); }
      pah(x0, x1);
    }
    for (var i = 0; i < n; i++) { var bd = m.del && m.del[i], x = i * Le, k; if (bd) { var a0 = Math.max(x, s0), a1 = Math.min(x + Le, s1); if (a1 - a0 > 0.01) bant(a0, a1, x + Le / 2, bd); continue; } for (k = 0; k < 2; k++) { var p0 = Math.max(x + k * Le / 2, s0), p1 = Math.min(x + (k + 1) * Le / 2, s1); if (p1 - p0 > 0.004) bant(p0, p1, x + (k + 0.5) * Le / 2); } }
    if (s0 < 0) bant(s0, 0); if (s1 > L) bant(L, s1);
    [[s0, -1], [s1, 1]].forEach(function (e) { var x = e[0], no = [e[1], 0, 0]; if (lama) { dort([x, -h / 2, -d / 2], [x, h / 2, -d / 2], [x, h / 2, d / 2], [x, -h / 2, d / 2], no, 0.9); return; } [1, -1].forEach(function (q) { dort([x, q * h / 2, -d / 2], [x, q * h / 2, d / 2], [x, q * (h / 2 - t), d / 2], [x, q * (h / 2 - t), -d / 2], no, 0.95); if (!u || q < 0) dort([x, -h / 2, q * d / 2], [x, h / 2, q * d / 2], [x, h / 2, q * (d / 2 - t)], [x, -h / 2, q * (d / 2 - t)], no, 0.95); }); });
    var g = new T.BufferGeometry(), nv = P.length / 3, si = new Uint16Array(nv * 4), sw = new Float32Array(nv * 4); for (i = 0; i < nv; i++) { var f = Math.max(0, Math.min(n - 1e-6, P[i * 3] / Le)), j = Math.floor(f); si[i * 4] = j; si[i * 4 + 1] = j + 1; sw[i * 4] = 1 - (f - j); sw[i * 4 + 1] = f - j; }
    g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); g.setAttribute("color", new T.Float32BufferAttribute(R, 3)); g.setAttribute("skinIndex", new T.BufferAttribute(si, 4)); g.setAttribute("skinWeight", new T.BufferAttribute(sw, 4)); return g;
  }
  /* Yüzey: alüminyum; gerilme oranı büyüdükçe yeşil, amber, kırmızı. Gerilme kesit boyunca doğrusal, işareti parçacıkta düşer. */
  function malzeme() {
    var m = new T.MeshStandardMaterial({ color: E.col("#e2dfdd"), metalness: 0.6, roughness: 0.36, vertexColors: true, side: T.DoubleSide, skinning: true }), G = []; for (var i = 0; i < IST; i++) G.push(new T.Vector4());
    m.userData = { G: { value: G }, Le: { value: 1 }, vur: { value: 0 } };
    m.onBeforeCompile = function (s) {
      s.uniforms.uG = m.userData.G; s.uniforms.uLe = m.userData.Le; s.uniforms.uVur = m.userData.vur;
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform vec4 uG[" + IST + "];uniform float uLe;varying vec2 vSig;").replace("#include <begin_vertex>", "#include <begin_vertex>\nfloat sf=clamp(position.x/uLe," + "0.0," + (IST - 1.01).toFixed(2) + ");int si=int(floor(sf));vec4 sg=mix(uG[si],uG[si+1],sf-floor(sf));vSig=vec2(sg.x-sg.y*position.y+sg.z*position.z,sg.w);");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vSig;uniform float uVur;").replace("#include <color_fragment>", "#include <color_fragment>\nfloat gr=sqrt(vSig.x*vSig.x+3.0*vSig.y*vSig.y);float gk=smoothstep(0.05,0.32,gr);vec3 gc=gr<0.55?mix(vec3(0.10,0.42,0.26),vec3(0.96,0.50,0.02),smoothstep(0.15,0.55,gr)):mix(vec3(0.96,0.50,0.02),vec3(0.62,0.02,0.015),smoothstep(0.55,0.95,gr));diffuseColor.rgb=mix(diffuseColor.rgb,gc*min(1.0,vColor.r*1.1),gk);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.0),uVur*0.55);").replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor*=1.0-0.85*gk;");
    };
    m.customProgramCacheKey = function () { return "yapi"; }; return m;
  }
  function uye(m, L, n, s0, s1) {
    var g = geometri(m, L, n, s0, s1), mt = malzeme(), o = new T.SkinnedMesh(g, mt), b = [], inv = [], i; for (i = 0; i <= n; i++) { var k = new T.Bone(); k.matrixAutoUpdate = false; b.push(k); inv.push(new T.Matrix4().makeTranslation(-i * L / n, 0, 0)); }
    mt.userData.Le.value = L / n; o.bind(new T.Skeleton(b, inv), new T.Matrix4()); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; o.userData = { kemik: b, n: n, L: L, mt: mt }; return o;
  }
  /* Elemanı yırt: üçgenler iki yana dağılır; basınç yanındaki şerit bütün kalıp katlanır. ym: [Mz/Iz, My/Iy] ya da null */
  function yirt(o, el, ym) {
    var g = o.geometry, p = g.attributes.position.array, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, Le = o.userData.L / o.userData.n, orta = (el + 0.5) * Le, i, v; g.computeBoundingBox(); var enb = 0; if (ym) { var bb = g.boundingBox; enb = Math.abs(ym[0]) * bb.max.y + Math.abs(ym[1]) * bb.max.z; }
    for (i = 0; i < p.length; i += 9) { var x = (p[i] + p[i + 3] + p[i + 6]) / 3; if (x < el * Le || x > (el + 1) * Le) continue; var y = (p[i + 1] + p[i + 4] + p[i + 7]) / 3, z = (p[i + 2] + p[i + 5] + p[i + 8]) / 3; if (enb && (ym[0] * y - ym[1] * z) > 0.8 * enb) continue; var sag = x > orta + (Math.sin(y * 37 + z * 53) * 0.35) * Le * 0.5; for (v = 0; v < 3; v++) { var q = (i / 3 + v); si.setXY(q, sag ? el + 1 : el, el); sw.setXY(q, 1, 0); } }
    si.needsUpdate = sw.needsUpdate = true;
  }

  /* ===== Köşebent: uçları ve geçen profilleri saran sac, iki yüzde; elemanlar hesabın kullandığı yerlerde ===== */
  function kabuk(p) { p.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); function yar(l) { var o = []; l.forEach(function (q) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (q[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (q[0] - o[o.length - 2][0]) <= 1e-9) o.pop(); o.push(q); }); o.pop(); return o; } return yar(p).concat(yar(p.slice().reverse())); }
  function yuvarla(p, r) { var s = new T.Shape(), n = p.length; p.forEach(function (q, i) { var a = p[(i + n - 1) % n], b = p[(i + 1) % n], la = Math.hypot(a[0] - q[0], a[1] - q[1]), lb = Math.hypot(b[0] - q[0], b[1] - q[1]), k = Math.min(r, la * 0.45, lb * 0.45), x1 = q[0] + (a[0] - q[0]) * k / la, y1 = q[1] + (a[1] - q[1]) * k / la; if (i) s.lineTo(x1, y1); else s.moveTo(x1, y1); s.quadraticCurveTo(q[0], q[1], q[0] + (b[0] - q[0]) * k / lb, q[1] + (b[1] - q[1]) * k / lb); }); s.closePath(); return s; }
  var CIVATA = { percin: ["rivet", "rivet", null], c10: ["cap", "nut", "#3a3334"], c14: ["hex", "nut", "#c9b26a"] };
  function kosebent(M, q) {
    var g = new T.Group(), l = H.uclar(M, q), gc = H.gecenler(M, q), bg = H.bagi(M, q), B = H.BAG[bg.b], kes = H.kesme(M, q), nok = [], cv = [], derin = 0, tut = {}, uclar = [];
    l.forEach(function (e) {
      var n = H.adetler(e.h)[bg.n], ds = H.desen(e.h, n), s0 = Math.max(0, kes[e.i + ":" + e.u]) + 12, son = s0 + ds[ds.length - 1][0] + 13, w = Math.max(e.h, 22) / 2 - 1; derin = Math.max(derin, e.b); var ic = Math.max(-e.h / 2, kes[e.i + ":" + e.u]);
      [[ic, w], [ic, -w], [son, w], [son, -w]].forEach(function (p) { nok.push([(e.d[0] * p[0] - e.d[1] * p[1]) / 100, (e.d[1] * p[0] + e.d[0] * p[1]) / 100]); });
      ds.forEach(function (p) { var o = { p: [(e.d[0] * (s0 + p[0]) - e.d[1] * p[1]) / 100, (e.d[1] * (s0 + p[0]) + e.d[0] * p[1]) / 100], uye: e.i, uc: e.u }; cv.push(o); });
    });
    gc.forEach(function (m) { var L = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]), dx = (m.b[0] - m.a[0]) / L, dy = (m.b[1] - m.a[1]) / L, b = H.boyut(m.k, m.yat), w = Math.max(b.h, 22) / 2 - 1; derin = Math.max(derin, b.b); [[-46, w], [-46, -w], [46, w], [46, -w]].forEach(function (p) { nok.push([(dx * p[0] - dy * p[1]) / 100, (dy * p[0] + dx * p[1]) / 100]); }); [-34, 34].forEach(function (s) { (b.h > 40 ? [-13, 13] : [0]).forEach(function (y) { cv.push({ p: [(dx * s - dy * y) / 100, (dy * s + dx * y) / 100] }); }); }); });
    var sekil = yuvarla(kabuk(nok), 0.08), t = H.PLAKA / 100, r = B.bas / 100, K = CIVATA[bg.b], sac = Q.alu("#a8a3a4"); sac.metalness = 0.55; sac.roughness = 0.45;
    [1, -1].forEach(function (y) { var p = Q.plate(sekil, t, sac, 0.005, 6); p.position.z = y * (derin / 200 + t / 2); g.add(p); });
    /* aynı anda düşen perçinler üst üste binmesin */
    cv = cv.filter(function (a, i) { return !cv.some(function (b, j) { return j < i && Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]) < 0.09; }); });
    var on = Q.bolts(K[0], r, cv.map(function (c) { return [c.p[0], c.p[1], derin / 200 + t]; }), "z", K[2] || undefined), ar = Q.bolts(K[1], r, cv.map(function (c) { return [c.p[0], c.p[1], -derin / 200 - t]; }), "-z", K[2] || undefined);
    on.children.forEach(function (o, i) { o.userData = cv[i]; }); g.add(on, ar); g.userData = { civata: on.children.slice(), derin: derin }; return g;
  }

  /* ===== Mesnetler ===== */
  function cel(c) { return Q.steel(c || "#2f2c2f"); }
  function kiskac(zemin, duvar) { /* duvara cıvatalı çelik kıskaç: arka blok, önde çene */
    var g = new T.Group(), arka = duvar - 0.27, s = Q.rr(0.86, 0.86, 0.1);
    g.add(put(Q.plate(Q.rr(1.16, 1.16, 0.12), 0.1, cel("#3f3b3f"), 0.012), 0, 0, -duvar + 0.05), Q.bolts("cap", 0.055, [[-0.46, 0.46, -duvar + 0.1], [0.46, 0.46, -duvar + 0.1], [-0.46, -0.46, -duvar + 0.1], [0.46, -0.46, -duvar + 0.1]], "z"));
    g.add(put(Q.plate(s, Math.max(0.05, arka), cel(), 0.015), 0, 0, -0.27 - arka / 2)); g.add(put(Q.plate(Q.rr(0.86, 0.86, 0.1), 0.12, cel(), 0.015), 0, 0, 0.33));
    g.add(Q.bolts("cap", 0.065, [[-0.33, 0.33, 0.39], [0.33, 0.33, 0.39], [-0.33, -0.33, 0.39], [0.33, -0.33, 0.39]], "z")); [[-0.33, 0.33], [0.33, 0.33], [-0.33, -0.33], [0.33, -0.33]].forEach(function (p) { g.add(put(Q.rod(0.035, 0.56, cel("#a5a2a6"), "z", 10), p[0], p[1], 0, PI / 2)); }); return Q.bake(g);
  }
  function mafsal(duvar, kayar) {
    var g = new T.Group(), y = new T.Shape(); y.moveTo(-0.42, -0.62); y.lineTo(0.42, -0.62); y.lineTo(0.2, 0.1); y.absarc(0, 0.02, 0.2, 0.4, PI - 0.4, false); y.closePath();
    [1, -1].forEach(function (k) { g.add(put(Q.plate(y, 0.07, cel("#3f3b3f"), 0.01), 0, 0, k * 0.4)); }); g.add(put(Q.rod(0.07, 1.02, Q.steel("#c9c2c0"), "z", 24), 0, 0, 0, PI / 2), Q.bolts("hex", 0.075, [[0, 0, 0.44]], "z"));
    var ta = put(Q.box(1.2, 0.1, duvar + 0.55, cel(), 0.012), 0, kayar ? -0.86 : -0.72, (0.55 - duvar) / 2); g.add(ta); if (kayar) [-0.25, 0.25].forEach(function (x) { g.add(put(Q.rod(0.07, 0.9, Q.steel("#c9c2c0"), "z", 24), x, -0.69, 0, PI / 2)); }); g.add(Q.bolts("cap", 0.05, [[-0.5, kayar ? -0.76 : -0.62, 0.3], [0.5, kayar ? -0.76 : -0.62, 0.3]], "y")); return Q.bake(g);
  }
  function ayak(derin) { /* şasinin bastığı lastik takoz; düzlem yatay, z yukarı */
    var g = new T.Group(); g.add(put(Q.rod(0.34, derin - 0.3, Q.rubber("#2b2829"), "z", 36), 0, 0, -0.27 - (derin - 0.3) / 2, PI / 2), put(Q.rod(0.44, 0.06, cel("#a5a2a6"), "z", 36), 0, 0, -derin + 0.03, PI / 2)); return Q.bake(g);
  }
  return { uye: uye, yirt: yirt, kosebent: kosebent, kiskac: kiskac, mafsal: mafsal, ayak: ayak, IST: IST };
})();
