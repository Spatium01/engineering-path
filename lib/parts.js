/* Küçük parçalar: cıvata, delikli profil, rulman, motor, batarya... Hepsi şematiktir, gerçek ürün CAD'i değildir. */
(function () {
  "use strict";
  var T = THREE, E = EP, C = E.C, mesh = E.mesh, group = E.group, rbox = E.rbox, PI = Math.PI, cache = {};
  function V(p) { return new T.Vector3(p[0], p[1], p[2]); }
  function put(o, x, y, z, rx, ry, rz) { o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); return o; }
  function rnd(i) { var x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); }

  /* Çizimde yüzey dokusu yoktur; malzemeyi yalnız renk ayırır. */
  function alu(c) { return E.metal(c || "#a5a2a6"); }
  function steel(c) { return E.metal(c || C.steel); }
  function plastic(c) { return E.mat(c); }
  function rubber(c) { return E.mat(c || "#2b282a"); }
  var fabric = plastic, wood = plastic;
  var HOLE = "#0c0909";
  function black(c) { return E.mat(c || HOLE, { roughness: 0.6 }); }

  /* Durağan parçaları yüzey türüne göre tek geometride toplar; renk köşelere yazılır. */
  function bake(root) {
    root.updateMatrixWorld(true); var inv = root.matrixWorld.clone().invert(), bins = {};
    root.traverse(function (o) {
      if (!o.isMesh) return; var m = o.material;
      var k = [m.type, m.roughness, m.metalness, m.map && m.map.uuid, m.emissive ? m.emissive.getHex() * m.emissiveIntensity : 0, m.opacity, m.side, o.castShadow].join();
      (bins[k] = bins[k] || []).push(o);
    });
    while (root.children.length) root.remove(root.children[0]);
    Object.keys(bins).forEach(function (k) {
      var n = 0, at = 0, donus = new T.Matrix4(), normal = new T.Matrix3();
      bins[k].forEach(function (o) { var g = o.geometry; n += g.index ? g.index.count : g.attributes.position.count; });
      var P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), K = new Float32Array(n * 3), v, first = bins[k][0], m = first.material.clone();
      /* Dönüşümü son tamponun ilgili aralığında yap. Kaynak geometri
         paylaşılabilir, değiştirme. İndeksli ağda köşe sırası korunur. */
      bins[k].forEach(function (o) {
        var g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
        var a = g.attributes, c = o.material.color, cnt = a.position.count;
        var p = P.subarray(at * 3, (at + cnt) * 3), t = N.subarray(at * 3, (at + cnt) * 3);
        p.set(a.position.array); t.set(a.normal.array);
        donus.multiplyMatrices(inv, o.matrixWorld);
        new T.BufferAttribute(p, 3).applyMatrix4(donus);
        new T.BufferAttribute(t, 3).applyNormalMatrix(normal.getNormalMatrix(donus));
        if (a.uv) U.set(a.uv.array, at * 2);
        if (a.color) K.set(a.color.array, at * 3); else for (v = at; v < at + cnt; v++) { K[v * 3] = c.r; K[v * 3 + 1] = c.g; K[v * 3 + 2] = c.b; }
        at += cnt;
        if (g !== o.geometry) g.dispose();
      });
      var g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3)); g.setAttribute("uv", new T.BufferAttribute(U, 2)); g.setAttribute("color", new T.BufferAttribute(K, 3));
      m.color.setRGB(1, 1, 1); m.vertexColors = true; var o = mesh(g, m); o.castShadow = first.castShadow; root.add(o);
    });
    return root;
  }

  /* ===== Temel biçimler ===== */
  var AX = { y: [0, 0, 0], "-y": [PI, 0, 0], z: [PI / 2, 0, 0], "-z": [-PI / 2, 0, 0], x: [0, 0, -PI / 2], "-x": [0, 0, PI / 2] };
  function aim(o, ax) { return o.rotation.set(AX[ax][0], AX[ax][1], AX[ax][2]), o; }
  /* Kesiti [yarıçap, yükseklik] noktaları olan dönel parça; ekseni ax. */
  function lathe(pts, m, seg, ax) { return aim(mesh(E.smooth(new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), seg || 24)), m), ax || "y"); }
  function rod(r, l, m, ax, seg) { return aim(mesh(E.smooth(new T.CylinderGeometry(r, r, l, seg || 16)), m), ax || "y"); }
  function rr(w, h, q) { var s = new T.Shape(), x = w / 2, y = h / 2; q = Math.min(q || 0.02, x, y); s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.quadraticCurveTo(x, -y, x, -y + q); s.lineTo(x, y - q); s.quadraticCurveTo(x, y, x - q, y); s.lineTo(-x + q, y); s.quadraticCurveTo(-x, y, -x, y - q); s.lineTo(-x, -y + q); s.quadraticCurveTo(-x, -y, -x + q, -y); return s; }
  function hole(s, x, y, r) { var h = new T.Path(); h.absarc(x, y, r, 0, PI * 2, true); s.holes.push(h); return s; }
  /* Kesilmiş sac: XY düzleminde, kalınlığı z'de ortalı, kenarı pahlı. */
  function plate(s, t, m, b, seg) {
    b = b == null ? Math.min(0.008, t / 4) : b; var g = new T.ExtrudeGeometry(s, { depth: t - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 1, curveSegments: seg || 10 });
    g.translate(0, 0, b - t / 2); return mesh(E.smooth(g), m);
  }
  /* Pahlı kutu; rbox gibi tabanı y=0'da, ama çok daha hafif. */
  function box(w, h, d, m, b) { var o = plate(rrect(w, d), h, m, Math.min(b == null ? 0.012 : b, h / 4, w / 4, d / 4)); o.geometry.rotateX(-PI / 2); o.geometry.translate(0, h / 2, 0); return o; }
  function rrect(w, h) { var s = new T.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath(); return s; }

  /* ===== Bağlantı elemanları: hex, cap (gömme başlı), btn (bombe), nut, rivet, slot, cross ===== */
  function once(k, f) { return cache[k] || (cache[k] = f()); }
  function lg(pts, seg) { return E.smooth(new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), seg)); }
  var HEAD = {
    hex: function () { return [["st", lg([[0, 0], [1.35, 0], [1.35, 0.14], [1, 0.14]], 14)], ["bolt", lg([[1, 0.12], [1, 0.72], [0.84, 0.86], [0, 0.86]], 6)]]; },
    nut: function () { return [["st", lg([[0, 0], [1.35, 0], [1.35, 0.14], [1, 0.14]], 14)], ["bolt", lg([[1, 0.12], [1, 0.78], [0.86, 0.9], [0.5, 0.9]], 6)], ["st", lg([[0.52, 0.5], [0.52, 1.25], [0.42, 1.35], [0, 1.35]], 10)]]; },
    cap: function () { return [["bolt", lg([[1, 0], [1, 0.8], [0.88, 0.95], [0, 0.95]], 14)], ["hole", lg([[0.56, 0.9], [0.56, 0.99], [0, 0.99]], 6)]]; },
    btn: function () { return [["bolt", lg([[1, 0], [0.95, 0.22], [0.75, 0.42], [0.45, 0.52], [0, 0.52]], 14)], ["hole", lg([[0.46, 0.45], [0.46, 0.55], [0, 0.55]], 6)]]; },
    rivet: function () { return [["st", lg([[1, 0], [0.9, 0.3], [0.55, 0.5], [0, 0.55]], 8)]]; },
    slot: function () { return [["st", lg([[1, 0], [1, 0.5], [0.9, 0.62], [0, 0.62]], 16)], ["hole", new T.BoxGeometry(1.5, 0.1, 0.24).translate(0, 0.6, 0)]]; },
    cross: function () { return [["st", lg([[1, 0], [0.95, 0.3], [0.7, 0.52], [0, 0.6]], 14)], ["hole", new T.BoxGeometry(1.1, 0.1, 0.24).translate(0, 0.58, 0)], ["hole", new T.BoxGeometry(0.24, 0.1, 1.1).translate(0, 0.58, 0)]]; }
  };
  function bolts(kind, r, pts, ax, color) {
    var g = new T.Group(), ms = { st: steel("#d8d2d0"), bolt: steel(color || (kind === "cap" || kind === "btn" ? "#4a4342" : "#b9b1af")), hole: black() }, hs = once("b" + kind, HEAD[kind]);
    pts.forEach(function (p, i) {
      var spin = new T.Group(), b = group(spin); hs.forEach(function (h) { var o = mesh(h[1], ms[h[0]]); o.castShadow = false; spin.add(o); });
      spin.rotation.y = rnd(i + r * 99) * 3; b.scale.setScalar(r); b.position.set(p[0], p[1], p[2] || 0); g.add(aim(b, ax || "y"));
    });
    return g;
  }
  function circle(n, r, z, a0) { var a = []; for (var i = 0; i < n; i++) { var t = i / n * PI * 2 + (a0 || 0); a.push([Math.cos(t) * r, Math.sin(t) * r, z || 0]); } return a; }
  function corners(w, d, y) { return [[w, y, d], [w, y, -d], [-w, y, d], [-w, y, -d]]; }

  /* ===== Delikli alüminyum kutu profil; rbox(w,h,d) ile aynı yerleşim, delikler gerçek ===== */
  function rows(L, face, p, r) { var out = [], n = Math.max(1, Math.floor((L - p * 0.7) / p) + 1), two = face > p * 1.7; for (var i = 0; i < n; i++) (two ? [-face / 4, face / 4] : [0]).forEach(function (y) { out.push([(i - (n - 1) / 2) * p, y, r]); }); return out; }
  /* Dış yüzler delikli sac, içi içe bakan koyu kutu; gölgeyi yalnız kutu düşürür. */
  function section(L, h, d, m, p, r) { /* boyu x'te, ortalı */
    var g = new T.Group(), c = Math.min(h, d) * 0.12, t = Math.min(h, d) * 0.1, dim = m.clone(); dim.color.multiplyScalar(0.35); dim.userData = m.userData;
    function side(f) {
      var s = rrect(L, f - 2 * c), w = [], q = rows(L, f, p, r); q.forEach(function (o) { hole(s, o[0], o[1], o[2]); }); var face = new T.ShapeGeometry(s, 4).translate(0, 0, t / 2);
      q.forEach(function (o) { for (var i = 0; i < 8; i++) { var a = i / 8 * PI * 2, b = (i + 1) / 8 * PI * 2, A = [o[0] + Math.cos(a) * r, o[1] + Math.sin(a) * r], B = [o[0] + Math.cos(b) * r, o[1] + Math.sin(b) * r]; w.push(A[0], A[1], t / 2, B[0], B[1], -t / 2, A[0], A[1], -t / 2, A[0], A[1], t / 2, B[0], B[1], t / 2, B[0], B[1], -t / 2); } });
      var wall = new T.BufferGeometry(); wall.setAttribute("position", new T.Float32BufferAttribute(w, 3)); return group(mesh(face, m), mesh(E.smooth(wall), m));
    }
    [1, -1].forEach(function (k) {
      g.add(put(side(h), 0, 0, k * (d - t) / 2, 0, k > 0 ? 0 : PI), put(side(d), 0, k * (h - t) / 2, 0, -k * PI / 2));
      [1, -1].forEach(function (q) { g.add(put(rod(c, L, m, "x", 8), 0, k * (h / 2 - c), q * (d / 2 - c), 0, 0, PI / 2)); });
    });
    g.traverse(function (o) { o.castShadow = false; }); g.add(mesh(E.smooth(new T.BoxGeometry(L, h - 2 * t, d - 2 * t).scale(-1, 1, 1)), dim)); return g;
  }
  function tube(w, h, d, o) {
    o = o || {}; var L = Math.max(w, h, d), ax = L === w ? "x" : L === h ? "y" : "z", p = o.p || 0.13, m = o.m || alu(o.c), plug = plastic("#231b1b"), t = 0.03;
    var s = section(L, ax === "y" ? w : h, ax === "z" ? w : d, m, p, o.r || p * 0.25), g = group(s); s.position.y = h / 2; if (ax === "y") s.rotation.z = PI / 2; if (ax === "z") s.rotation.y = PI / 2;
    [1, -1].forEach(function (k) { /* uç kapağı */
      g.add(ax === "x" ? put(box(t, h * 0.86, d * 0.86, plug), k * L / 2, h * 0.07) : ax === "y" ? put(box(w * 0.86, t, d * 0.86, plug), 0, h / 2 + k * L / 2 - t / 2) : put(box(w * 0.86, h * 0.86, t, plug), 0, h * 0.07, k * L / 2));
    });
    return g;
  }
  /* Boyu değişen kiriş: x'te 0'dan başlar, userData.set(L) kadar uzar; delikler esnemez, uçtaki kelepçe kesiği örter. */
  function beam(max, h, d, c) {
    var p = 0.15, n = Math.ceil(max / p), g = new T.Group(), m = alu(c || "#d8d2d0"), all = new T.Group();
    for (var i = 0; i < n; i++) all.add(put(section(p, h, d, m, p, 0.034), (i + 0.5) * p));
    bake(all);
    var end = bake(group(put(box(0.3, h + 0.05, d + 0.05, plastic("#231b1b")), -0.13, -h / 2 - 0.025), bolts("cap", 0.024, [[-0.2, 0, d / 2 + 0.025], [-0.06, 0, d / 2 + 0.025]], "z"), bolts("cap", 0.024, [[-0.2, h / 2 + 0.025, 0], [-0.06, h / 2 + 0.025, 0]], "y"), put(rod(0.045, d + 0.14, steel(), "z", 6), 0, 0, 0, PI / 2), bolts("nut", 0.045, [[0, 0, d / 2 + 0.05]], "z")));
    g.add(all, end); g.userData.set = function (L) { all.children.forEach(function (o) { o.geometry.setDrawRange(0, Math.min(n, Math.floor(L / p)) * o.geometry.attributes.position.count / n); }); end.position.x = L; }; return g;
  }
  /* L birleştirme sacı: XY düzleminde, köşesi merkezde, kolları +x ve +y; perçinleri +z yüzünde. */
  function gusset(s, w, c) {
    var h = new T.Shape(), a = w / 2; h.moveTo(-a, -a); h.lineTo(s, -a); h.lineTo(s, a); h.lineTo(a * 1.4, s * 0.75); h.lineTo(a, s); h.lineTo(-a, s); h.closePath(); hole(h, a * 1.5, a * 1.5, a * 0.55);
    return group(plate(h, 0.022, alu(c || "#c9c2c0")), bolts("rivet", 0.02, [[0, 0, 0.01], [s * 0.45, 0, 0.01], [s * 0.85, 0, 0.01], [0, s * 0.45, 0.01], [0, s * 0.85, 0.01]], "z"));
  }
  function bearing(r, t, ax) { /* flanşlı rulman, altıgen göbek */
    return aim(group(lathe([[r * 1.12, -t / 2], [r * 1.12, -t / 6], [r, -t / 6], [r, t / 2], [r * 0.8, t / 2], [r * 0.8, t * 0.36]], steel(), 28), lathe([[r * 0.8, t * 0.36], [r * 0.58, t * 0.36]], plastic("#3a2d2d"), 28), lathe([[r * 0.58, t * 0.3], [r * 0.58, t / 2], [r * 0.4, t / 2], [r * 0.4, 0]], steel(), 28)), ax || "y");
  }
  function block(w, h, r, t) { /* cıvatalı rulman yatağı, yüzü +z */
    var s = hole(rr(w, h, w * 0.2), 0, 0, r * 0.9), x = w * 0.37, y = h * 0.37; return group(plate(s, t, alu("#8d8482")), put(bearing(r, t * 0.8), 0, 0, t / 2, PI / 2), bolts("cap", w * 0.055, [[x, y, t / 2], [-x, y, t / 2], [x, -y, t / 2], [-x, -y, t / 2]], "z"));
  }
  /* Altıgen mil: ekseni z; ucu pahlı, segman ve punta delikli. */
  function hex(r, l) { return group(lathe([[0, -l / 2], [r * 0.85, -l / 2], [r, -l / 2 + r * 0.2], [r, l / 2 - r * 0.2], [r * 0.85, l / 2], [0, l / 2]], steel("#8d8482"), 6, "z"), put(rod(r * 0.22, 0.004, black(), "z", 10), 0, 0, l / 2, PI / 2), put(mesh(new T.TorusGeometry(r * 0.98, r * 0.09, 6, 20), steel("#4a4342")), 0, 0, l / 2 - r * 0.6)); }

  /* ===== Kablo, bağ, yüksük ===== */
  function cable(pts, r, c, seg) { return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V)), seg || pts.length * 8, r, 7), E.mat(c, { roughness: 0.45 })); }
  function harness(pts, r, cs) { /* yan yana kablolar ve aralarda kablo bağı */
    var g = new T.Group(), n = cs.length, cv = new T.CatmullRomCurve3(pts.map(V));
    cs.forEach(function (c, i) { var a = i / n * PI * 2, k = n > 1 ? r / Math.sin(PI / n) * 0.95 : 0; g.add(cable(pts.map(function (p, j) { var t = a + j * 0.5; return [p[0] + Math.cos(t) * k, p[1] + Math.sin(t) * k, p[2] + Math.sin(t + 1.6) * k * 0.6]; }), r, c)); });
    for (var i = 1; i < pts.length - 1; i++) { var u = i / (pts.length - 1), R = r * (n > 1 ? 1 / Math.sin(PI / n) + 1.15 : 1.2), t = mesh(new T.TorusGeometry(R, r * 0.32, 5, 14), black("#e6e2e2")); t.position.copy(cv.getPoint(u)); t.lookAt(t.position.clone().add(cv.getTangent(u))); g.add(t); }
    return g;
  }
  function ferrule(c, r) { /* +y ucuna doğru: yalıtkan yaka, metal uç */
    return group(lathe([[r, -r * 4], [r * 1.3, -r * 3.6], [r * 1.4, -r * 1.6], [r, -r * 1.5]], E.mat(c, { roughness: 0.5 }), 14), lathe([[r * 1.15, -r * 1.6], [r * 1.15, r * 1.4], [r * 0.8, r * 1.7], [0, r * 1.7]], steel(), 14), mesh(new T.TorusGeometry(r * 1.17, r * 0.09, 5, 14).rotateX(PI / 2), steel("#8d8482"), 0, -r * 0.6, 0));
  }

  /* ===== Motor: ekseni z, ortalı; userData.body ısınınca parlayan gövde ===== */
  function motor(r, l, o) {
    o = o || {}; var lo = r < 0.12, n = o.fins || 26, seg = lo ? 18 : 36, s = new T.Shape(), i, q = [], hs = r * 0.9; for (i = 0; i < n * 4; i++) { var a = i / (n * 4) * PI * 2, k = i % 4 < 2 ? r : hs; q.push([Math.cos(a) * k, Math.sin(a) * k]); } q.forEach(function (p, j) { if (j) s.lineTo(p[0], p[1]); else s.moveTo(p[0], p[1]); }); s.closePath();
    var m = E.glow(E.mat(o.c || "#2b2222", { roughness: 0.42, metalness: 0.25 }), C.bar, 0), z = l / 2, e = l * 0.17;
    var g = bake(group(put(plate(s, l - 2 * e + 0.004, m, 0), 0, 0, 0), put(lathe([[0, 0], [r * 0.9, 0], [r * 1.0, e * 0.25], [r, e * 0.85], [r * 0.95, e]], m, seg, "z"), 0, 0, z - e, PI / 2), put(lathe([[r * 0.95, 0], [r, e * 0.15], [r, e * 0.7], [r * 0.86, e], [0, e]], m, seg, "z"), 0, 0, -z, PI / 2)));
    g.children[0].geometry.computeBoundingSphere(); var body = g.children[0]; g.remove(body);
    /* ön yüz: pilot göbek, cıvatalar, mil */
    var front = lathe([[r, 0], [r * 0.97, r * 0.05], [0, r * 0.05]], alu("#8d8482"), seg, "z"); front.position.z = z;
    var d = group(front, put(lathe([[r * 0.42, 0], [r * 0.42, r * 0.12], [r * 0.36, r * 0.15], [0, r * 0.15]], steel(), lo ? 10 : 24, "z"), 0, 0, z, PI / 2), put(hex(r * 0.17, r * 0.7), 0, 0, z + r * 0.3), bolts("cap", r * 0.085, circle(6, r * 0.7, z + r * 0.05), "z"));
    /* arka yüz: kapak, havalandırma yarıkları, vidalar */
    d.add(put(lathe([[r * 0.8, 0], [r * 0.76, r * 0.07], [r * 0.3, r * 0.07], [r * 0.26, r * 0.03], [0, r * 0.03]], plastic(C.dark), lo ? 14 : 32, "-z"), 0, 0, -z, -PI / 2), bolts("btn", r * 0.07, circle(3, r * 0.68, -z - r * 0.06, 0.5), "-z"));
    for (i = 0; i < 9 && !lo; i++) if (i % 3) { a = i / 9 * PI * 2 + 0.5; d.add(put(mesh(new T.BoxGeometry(r * 0.3, r * 0.08, r * 0.02), black()), Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52, -z - r * 0.075, 0, 0, a)); }
    if (!lo) d.add(put(mesh(new T.TorusGeometry(r * 1.0, r * 0.02, 5, 36), steel()), 0, 0, -z + e), put(mesh(new T.TorusGeometry(r * 1.0, r * 0.02, 5, 36), steel()), 0, 0, z - e));
    /* kablo çıkışı: üç faz ve algılayıcı */
    if (o.wires !== 0) { var w = r * 0.075, y0 = -r * 0.98; d.add(put(box(r * 0.62, r * 0.2, r * 0.3, plastic("#171212")), 0, y0 - r * 0.12, -z + e * 1.3)); [C.bar, "#171212", C.ink].forEach(function (c, j) { var x = (j - 1) * r * 0.19; d.add(cable([[x, y0, -z + e * 1.3], [x * 1.1, y0 - r * 0.34, -z + e * 1.7], [x * 0.75, y0 - r * 0.3, 0], [x * 0.75, y0 + r * 0.12, z + r * 0.1]], w, c, 16)); }); d.add(put(box(r * 0.52, r * 0.24, r * 0.05, black()), 0, y0 - r * 0.42, 0)); }
    g.add(bake(d)); g.add(body); g.userData.body = body; return g;
  }

  /* ===== Elektrik kutuları ===== */
  function battery(w, h, d, strap) { /* akü: kapak, kutuplar, askı kayışı */
    var g = new T.Group(), x = w * 0.27, s = Math.min(w, d), u = s * 0.09;
    g.add(rbox(w, h * 0.86, d, s * 0.07, plastic("#e6e2e2")), put(box(w * 1.02, h * 0.16, d * 1.02, plastic("#3a2d2d")), 0, h * 0.84, 0), put(box(w * 0.5, h * 0.05, d * 0.3, plastic("#231b1b")), 0, h, 0));
    [-1, 1].forEach(function (k) {
      var c = k < 0 ? C.bar : "#171212"; g.add(put(box(u * 2.4, u * 0.9, u * 2, steel()), k * x, h, d * 0.28), bolts("hex", u * 0.7, [[k * x, h + u * 0.9, d * 0.28]], "y"), put(rbox(u * 2.8, u * 1.5, u * 1.8, u * 0.4, plastic(c)), k * x, h, d * 0.28 - u * 2.1), cable([[k * x, h + u * 0.8, d * 0.28 - u * 2.6], [k * x * 0.9, h + u * 1.3, -d * 0.1], [k * x * 0.5, h + u * 1.1, -d * 0.36], [k * x * 0.3, h * 0.8, -d * 0.56]], u * 0.55, c));
      g.add(put(box(w * 0.7, h * 0.012, d * 0.006 + 0.004, plastic("#8d8482")), 0, h * (0.2 + (k + 1) * 0.06), d / 2));
    });
    [-0.36, 0.36].forEach(function (k) { g.add(put(box(s * 0.13, h * 0.03 + 0.008, d * 1.05, fabric(strap || C.red)), k * w, h, 0), put(box(s * 0.13, h * 0.98, 0.016, fabric(strap || C.red)), k * w, 0, d * 0.52), put(box(s * 0.13, h * 0.98, 0.016, fabric(strap || C.red)), k * w, 0, -d * 0.52), put(box(s * 0.19, h * 0.14, 0.03, steel()), k * w, h * 0.45, d * 0.53)); });
    return g;
  }
  function panel(w, d, h) { /* güç dağıtımı: iki sıra sigorta, klemensler, ana kutuplar */
    var g = group(rbox(w, h, d, Math.min(w, d) * 0.06, plastic("#231b1b")), bolts("btn", d * 0.028, corners(w * 0.45, d * 0.44, h), "y")), n = 8, cs = [C.amber, C.red, C.blue, C.amber, C.ok, C.red, C.amber, C.blue];
    [-1, 1].forEach(function (k) { for (var i = 0; i < n; i++) {
      var x = (i / (n - 1) - 0.5) * w * 0.74, u = w * 0.062;
      g.add(put(box(u, h * 0.5, d * 0.13, E.mat(cs[(i + (k > 0 ? 3 : 0)) % 8], { roughness: 0.3 })), x, h, k * d * 0.14), put(mesh(new T.BoxGeometry(u * 0.7, h * 0.1, d * 0.03), black()), x, h * 1.5, k * d * 0.14));
      g.add(put(box(u * 1.15, h * 0.4, d * 0.17, plastic("#e6e2e2")), x, h, k * d * 0.34), put(mesh(new T.BoxGeometry(u * 0.5, h * 0.05, d * 0.05), black()), x, h * 1.4, k * d * 0.38), put(box(u * 0.8, h * 0.12, d * 0.06, plastic(k > 0 ? C.coral : "#4d4141")), x, h * 1.36, k * d * 0.3));
    } });
    g.add(put(mesh(new T.BoxGeometry(w * 0.76, h * 0.08, d * 0.05), E.glow(E.mat(C.ok), C.ok, 0.5)), 0, h, 0)); return g;
  }
  function radio(w, h, d) { var g = group(rbox(w, h, d, 0.05, plastic("#e6e2e2")), bolts("cross", w * 0.028, corners(w * 0.42, d * 0.38, h), "y")); for (var i = 0; i < 5; i++) g.add(put(mesh(new T.BoxGeometry(w * 0.34, 0.006, d * 0.035), black()), w * 0.12, h, (i - 2) * d * 0.1)); for (i = 0; i < 3; i++) g.add(put(rod(w * 0.018, 0.012, E.glow(E.mat(C.ok), C.ok, 0.6), "y", 10), -w * 0.3, h + 0.004, (i - 1) * d * 0.14)); return g; }

  /* Temas gölgesi: yere serilen yumuşak leke. */
  function shade() { /* yumuşak yer gölgesi çizim görünüşünde yok; gölgeyi güneş düşürür */
    return new T.Group();
  }
  window.Parts = { put: put, rnd: rnd, alu: alu, steel: steel, plastic: plastic, rubber: rubber, fabric: fabric, wood: wood, black: black, bake: bake, lathe: lathe, rod: rod, rr: rr, hole: hole, plate: plate, box: box, bolts: bolts, circle: circle, corners: corners, tube: tube, beam: beam, gusset: gusset, bearing: bearing, block: block, hex: hex, cable: cable, harness: harness, ferrule: ferrule, motor: motor, battery: battery, panel: panel, radio: radio, shade: shade };
})();
