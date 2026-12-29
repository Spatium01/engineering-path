/* Yolculuğun makinesi. Robot lib/robot.js'ten gelir; modül, atış kapağı, akü, ana kesici, motor, sürücü ve kontrolcü şematik kesitlerdir.
   Modül ölçüleri mm, dişli diş sayıları gerçektir. */
window.MAKINE = (function () {
  "use strict";
  var T = THREE, Q = Parts, M = Models, E = EP, Gr = GORUNTU, mal = Gr.mal, PI = Math.PI, MM = 0.004, DP = 1.27;
  var AMB = Gr.lin("#fbbf24"), KIR = Gr.lin("#d8433f"), MAV = Gr.lin("#5190d6");
  function V(x, y, z) { return new T.Vector3(x, y, z); }
  function ag(g, m, x, y, z) { var o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.position.set(x || 0, y || 0, z || 0); return o; }
  function koy(o, x, y, z) { o.position.set(x, y, z); return o; }
  function grup() { var g = new T.Group(); for (var i = 0; i < arguments.length; i++) g.add(arguments[i]); return g; }
  function lathe(p, seg) { return E.smooth(new T.LatheGeometry(p.map(function (q) { return new T.Vector2(q[0], q[1]); }), seg || 64)); }
  function torna(p, m, seg) { return ag(lathe(p, seg), m); }
  function silindir(r, h, m, seg) { var b = Math.min(0.5, r * 0.12, h * 0.2); return torna([[0, 0], [r - b, 0], [r, b], [r, h - b], [r - b, h], [0, h]], m, seg || 40); }
  function kutu(w, h, d, m, b) { b = b == null ? Math.min(1, w / 6, h / 6, d / 6) : b; var s = Q.rr(w, d, Math.max(0.05, b * 1.6)), g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 5 }); g.rotateX(-PI / 2); g.translate(0, b, 0); return ag(E.smooth(g), m); }
  function birlestir(gs) {
    var n = 0, a = 0; gs = gs.map(function (g) { return g.index ? g.toNonIndexed() : g; }); gs.forEach(function (g) { n += g.attributes.position.count; }); var P = new Float32Array(n * 3), N = new Float32Array(n * 3), g = new T.BufferGeometry();
    gs.forEach(function (q) { P.set(q.attributes.position.array, a * 3); N.set(q.attributes.normal.array, a * 3); a += q.attributes.position.count; }); g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3)); return g;
  }
  /* içi boş kapalı kutu: iç duvarın yüzleri içe bakar, kesilince et kalınlığı görünür */
  function kabuk(w, h, d, t, b) {
    var dis = kutu(w, h, d, null, b).geometry, ic = new T.BoxGeometry(w - 2 * t, h - 2 * t, d - 2 * t).toNonIndexed(), p = ic.attributes.position.array, n = ic.attributes.normal.array, i, j, q; ic.translate(0, h / 2, 0);
    for (i = 0; i < p.length; i += 9) for (j = 0; j < 3; j++) { q = p[i + j]; p[i + j] = p[i + 6 + j]; p[i + 6 + j] = q; } for (i = 0; i < n.length; i++) n[i] = -n[i]; return birlestir([dis, ic]);
  }

  /* ---- telde akan yük: tüpün boyunca ilerleyen ışıklı dalga ---- */
  function telMal(hex, o) {
    var u = { uFaz: { value: 0 }, uAk: { value: 0 }, uBoy: { value: o.boy || 1 }, uRk: { value: (o.renk || AMB).clone() }, uIs: { value: 0 } };
    return mal(hex, o.p == null ? 0.42 : o.p, o.met || 0, { duz: o.duz, kes: "duz", kesR: o.kesR || "#c98a5a", doku: 3, dokuOlcek: o.olcek || 60, u: u, sol: o.sol, vp: "varying float vBoy;uniform float uBoy;", vb: "vBoy=uv.x*uBoy;", fp: "varying float vBoy;uniform float uFaz,uAk,uIs;uniform vec3 uRk;", fe: "{float q=fract(vBoy-uFaz);float d=smoothstep(.0,.42,q)*smoothstep(1.,.62,q);totalEmissiveRadiance+=uRk*(d*d*d*.42+.02)*uAk+vec3(1.,.16,.03)*uIs;}" });
  }
  function tel(pts, r, hex, o) {
    o = o || {}; if (tel.sol && !o.sol) o.sol = tel.sol; var c = new T.CatmullRomCurve3(pts.map(function (p) { return V(p[0], p[1], p[2]); }), false, "centripetal"), L = c.getLength(); o.boy = L / (o.dalga || 0.22); var m = telMal(hex, o), g = ag(new T.TubeGeometry(c, Math.min(240, Math.max(24, Math.round(L * 60))), r, 12), m); g.userData.m = m.userData.u; g.userData.egri = c; return g;
  }

  /* ---- modülün sade parçaları, modül merkezine göre mm ---- */
  function halka(r0, r1, h, m) { return torna([[r0, 0], [r1, 0], [r1, h], [r0, h], [r0, 0]], m, 72); }
  function levha(p, h, r, m) { var s = new T.Shape(), g; p.forEach(function (q, i) { if (i) s.lineTo(q[0], -q[1]); else s.moveTo(q[0], -q[1]); }); s.closePath(); Q.hole(s, 0, 0, r); g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 40 }); g.rotateX(-PI / 2); return ag(E.smooth(g, 0.6), m); }

  /* ---- diş teması: yükün geçtiği yerde gerilme halkaları ve eğilme (şematik, büyütülmüş) ---- */
  var TEMAS = { uTm: { value: V(0, 0, 0) }, uTk: { value: 0 }, uTy: { value: V(1, 0, 0) }, uTb: { value: 0 } };
  var TEMAS_O = { vp: "uniform vec3 uTm,uTy;uniform float uTb,uYon;varying vec3 vDn;", vb: "{vec4 w=modelMatrix*vec4(transformed,1.);vec3 d=(w.xyz-uTm)/.004;float r2=d.x*d.x+d.z*d.z;w.xyz+=uTy*uYon*uTb*.004*exp(-r2/5.);vDn=w.xyz;mat3 m3=mat3(modelMatrix);transformed+=(uTy*uYon*uTb*.004*exp(-r2/5.))*m3/dot(m3[0],m3[0]);}",
    fp: "uniform vec3 uTm;uniform float uTk;varying vec3 vDn;", fe: "if(uTk>.002&&!kesik){vec3 d=(vDn-uTm)/.004;float r=length(d.xz)+.15;float s=uTk*(1.9*exp(-r*r/.7)+.95*exp(-r*r/3.2)+.22*exp(-r*r/12.));vec3 k=mix(vec3(.05,.12,.3),vec3(.1,.42,.4),smoothstep(.1,.32,s));k=mix(k,vec3(1.,.55,.04),smoothstep(.34,.72,s));k=mix(k,vec3(1.,.14,.05),smoothstep(.8,1.35,s));k=mix(k,vec3(1.,.8,.6),smoothstep(1.5,2.4,s));float ha=fract(s*7.);float fw=fwidth(s*7.);k*=mix(1.,.45+.55*smoothstep(.0,.35,ha)*smoothstep(1.,.65,ha),clamp(1.4-fw*2.,0.,1.));float et=smoothstep(.12,.42,s)*uSicak;diffuseColor.rgb*=1.-et*.85;totalEmissiveRadiance+=k*et*.95;}" };
  function disliMal(hex, yon, A) { return mal(hex, 0.3, 0.92, { duz: A, kes: "celik", kesR: "#b9b4b1", adim: 1.6, doku: 1, dokuOlcek: 0.7, u: { uTm: TEMAS.uTm, uTk: TEMAS.uTk, uTy: TEMAS.uTy, uTb: TEMAS.uTb, uYon: { value: yon || 0 }, uSicak: { value: yon ? 1 : 0 }, uIz: { value: 0 } }, vp: TEMAS_O.vp, vb: TEMAS_O.vb, fp: TEMAS_O.fp + "uniform float uSicak,uIz;", fe: TEMAS_O.fe + "totalEmissiveRadiance+=vec3(1.,.5,.05)*uIz*.42*pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),1.4);" }); }
  function disli(n, h, o) { /* evolvent dişli, 20 DP; geometri mm ve y eksenli */
    o = o || {}; var k = DP / 0.055, g = M.gear(n, "#d6d1cf", { th: h / k }), w = new T.Group(), X = new T.Matrix4().makeRotationX(-PI / 2).multiply(new T.Matrix4().makeScale(k, k, k)), m = o.m || disliMal(o.hex || "#cdc8c5", o.yon, o.duz);
    g.children.forEach(function (q) { var gg = q.geometry.clone(); gg.applyMatrix4(X); gg.deleteAttribute("color"); gg.computeBoundingSphere(); w.add(ag(gg, m)); }); w.userData.m = m; w.userData.iz = m.userData.u.uIz; return w;
  }

  /* ---- motor: gövde ölçüsü (60 × 85 mm); içi şematik: sürücü kartı, 12 oluklu stator, 10 kutuplu rotor ---- */
  var N = 12, KUTUP = 10;
  function motor(Z, RT) {
    var g = new T.Group(), i, j, U = { sar: [], isi: {} }, ab = mal("#1b1a1b", 0.4, 0.55, { duz: Z, kes: "sac", kesR: "#aaa5a3", adim: 1.7, doku: 2, dokuOlcek: 1 });
    /* ısı: her parçanın sıcaklığı 0..1, ısı kamerası renginde */
    var ISIF = { fp: "uniform float uT,uTm;vec3 isi(float t){vec3 c=mix(vec3(.012,.009,.009),vec3(.1,.012,.01),smoothstep(0.,.22,t));c=mix(c,vec3(.48,.022,.012),smoothstep(.2,.45,t));c=mix(c,vec3(1.,.3,.01),smoothstep(.42,.7,t));c=mix(c,vec3(1.,.78,.2),smoothstep(.66,.88,t));return mix(c,vec3(1.6,1.5,1.2),smoothstep(.88,1.05,t));}", fe: "{vec3 q=isi(uT);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02),uTm);totalEmissiveRadiance=mix(totalEmissiveRadiance,q*(.55+.45*abs(dot(normalize(normal),normalize(vViewPosition)))),uTm);}" };
    U.gor = { value: 0 }; ["sargi", "stator", "govde"].forEach(function (k) { U.isi[k] = { value: 0 }; });
    function im(hex, p, met, o, isi) { o.u = Object.assign({ uT: U.isi[isi], uTm: U.gor }, o.u || {}); o.fp = ISIF.fp + (o.fp || ""); o.fe = (o.fe || "") + ISIF.fe; return mal(hex, p, met, o); }
    var govM = im("#1b1a1b", 0.4, 0.6, { duz: Z, kes: "sac", kesR: "#aaa5a3", adim: 1.7, doku: 2, dokuOlcek: 1 }, "govde");
    var prof = [[8.2, 0], [28.6, 0], [30, 1.4]]; for (i = 0; i < 9; i++) { var y0 = 25 + i * 5; prof.push([30, y0 - 1], [29, y0 - 0.5], [29, y0 + 0.5], [30, y0 + 1]); }
    prof.push([30, 83.4], [28.6, 84.8], [11, 84.8], [11, 80.6], [27.6, 80.6], [27.6, 17.6], [11.4, 17.6], [11.4, 14.6], [27.6, 14.6], [27.6, 3], [8.2, 3], [8.2, 0]); g.add(torna(prof, govM, 96));
    var civ = mal("#8d8785", 0.3, 0.9, { duz: Z, kes: "celik" }); Q.circle(6, 24, 0, 0.3).forEach(function (p) { g.add(koy(torna([[0, 0], [2.6, 0], [2.6, 2.2], [2.2, 2.6], [1.3, 2.6], [1.3, 1.2], [0, 1.2]], civ, 24), p[0], 84.8, p[1])); });
    /* rulmanlar */
    var hal = mal("#d9d5d3", 0.22, 0.95, { duz: Z, kes: "celik", adim: 0.9 }), top = mal("#f3f1f0", 0.08, 1, { duz: RT, kes: "celik" });
    [15.4, 74].forEach(function (y) { [[11.4, 8.9], [6.1, 4.1]].forEach(function (r) { g.add(koy(torna([[r[1], 0], [r[0], 0], [r[0], 6.4], [r[1], 6.4], [r[1], 0]], hal, 56), 0, y, 0)); }); var b = new T.InstancedMesh(new T.SphereGeometry(1.75, 18, 14), top, 9), m = new T.Matrix4(); for (i = 0; i < 9; i++) b.setMatrixAt(i, m.makeTranslation(Math.cos(i / 9 * 2 * PI) * 7.5, y + 3.2, Math.sin(i / 9 * 2 * PI) * 7.5)); b.castShadow = true; g.add(b); });
    /* stator sacları */
    var sh = new T.Shape(), ic = new T.Path(), P = [], k; sh.absarc(0, 0, 27.5, 0, 2 * PI, false);
    for (i = 0; i < N; i++) { var c = (i + 0.5) * 2 * PI / N, h = 11 * PI / 180; for (k = -3; k <= 3; k++) P.push([15.3, c + h * k / 3]); P.push([16.6, c + h], [17.6, c + Math.asin(2.6 / 17.6)], [24.4, c + Math.asin(2.6 / 24.4)], [25, c + PI / N], [24.4, c + 2 * PI / N - Math.asin(2.6 / 24.4)], [17.6, c + 2 * PI / N - Math.asin(2.6 / 17.6)], [16.6, c + 2 * PI / N - h]); }
    P.forEach(function (p, i) { ic[i ? "lineTo" : "moveTo"](Math.cos(p[1]) * p[0], Math.sin(p[1]) * p[0]); }); ic.closePath(); sh.holes.push(ic);
    var sg = E.smooth(new T.ExtrudeGeometry(sh, { depth: 0.86, bevelEnabled: false, curveSegments: 48 }), 0.9); sg.rotateX(-PI / 2);
    var LN = 38, lam = new T.InstancedMesh(sg, im("#8f8a88", 0.36, 0.85, { duz: Z, kes: "sac", kesR: "#a7a2a0", adim: 0.9 }, "stator"), LN), m4 = new T.Matrix4(); for (i = 0; i < LN; i++) lam.setMatrixAt(i, m4.makeTranslation(0, 24.2 + i, 0)); lam.castShadow = lam.receiveShadow = true; g.add(lam);
    /* sargı: her dişin çevresinde iki kat emaye tel */
    function halka(w, h) { var q = [], r = 1.6, x = w - r, y = h - r; [[x, y, 0], [-x, y, 1], [-x, -y, 2], [x, -y, 3]].forEach(function (k) { for (var j = 0; j <= 5; j++) { var a = (k[2] + j / 5) * PI / 2; q.push(V(0, k[1] + Math.sin(a) * r, k[0] + Math.cos(a) * r)); } }); return new T.TubeGeometry(new T.CatmullRomCurve3(q, true, "centripetal"), 84, 0.5, 8, true); }
    var SIRA = [[0, 1], [0, -1], [1, -1], [1, 1], [2, 1], [2, -1], [0, -1], [0, 1], [1, 1], [1, -1], [2, -1], [2, 1]], kat = [[halka(3.35, 20.9), 7, 17.7], [halka(4.4, 22), 5, 19.8]];
    SIRA.forEach(function (s, d) {
      var u = { uAk: { value: 0 } }, mt = im("#b4632f", 0.26, 0.85, { duz: Z, kes: "bakir", kesR: "#e08a4c", adim: 0.5, u: u, fp: "uniform float uAk;", fe: "totalEmissiveRadiance+=vec3(1.,.46,.05)*uAk;" }, "sargi"); var w = { f: s[0], i: s[1], u: u.uAk, m: mt, a: (d + 0.5) * 2 * PI / N }; U.sar.push(w); var gg = new T.Group();
      kat.forEach(function (q) { var o = new T.InstancedMesh(q[0], mt, q[1]); for (j = 0; j < q[1]; j++) o.setMatrixAt(j, m4.makeTranslation(q[2] + j * 1.06, 43.2, 0)); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; gg.add(o); }); gg.rotation.y = -w.a; g.add(gg);
    });
    /* rotor: nikel kaplı mıknatıs yayları, bağlayıcı bilezik */
    var rot = new T.Group(), milM = mal("#c9c5c2", 0.2, 0.95, { doku: 2, duz: RT, kes: "celik", kesR: "#b9b4b1", adim: 1.2 }); rot.add(torna([[0, 9.6], [3.6, 9.6], [4, 10], [4, 22], [11.7, 22], [11.7, 64], [4, 64], [4, 107], [3.4, 108], [0, 108]], milM, 56));
    var s2 = new T.Shape(), y = 16.9 * PI / 180; s2.absarc(0, 0, 14.4, -y, y, false); s2.absarc(0, 0, 11.75, y, -y, true); var mg = E.smooth(new T.ExtrudeGeometry(s2, { depth: 41, bevelEnabled: true, bevelSize: 0.25, bevelThickness: 0.25, bevelSegments: 1, bevelOffset: -0.25, curveSegments: 12 }), 0.9); mg.rotateX(-PI / 2);
    var mk = [mal("#b7a7a2", 0.24, 0.92, { doku: 1, duz: RT, kes: "duz", kesR: "#a8584f" }), mal("#98a3ad", 0.24, 0.92, { doku: 1, duz: RT, kes: "duz", kesR: "#54708f" })], im2 = [mal("#a92e26", 0.5, 0, { duz: RT }), mal("#2b4672", 0.5, 0, { duz: RT })];
    for (i = 0; i < KUTUP; i++) { var b2 = ag(mg, mk[i % 2]); b2.rotation.y = i / KUTUP * 2 * PI; b2.position.y = 22.6; var pul = ag(new T.CylinderGeometry(0.85, 0.85, 0.12, 20), im2[i % 2]); pul.position.set(13.1, 41.35, 0); b2.add(pul); rot.add(b2); }
    [21.6, 64].forEach(function (yy) { rot.add(koy(torna([[11.8, 0], [14.5, 0], [14.7, 0.2], [14.7, 1], [14.5, 1.2], [11.8, 1.2], [11.8, 0]], milM, 56), 0, yy - 0.3, 0)); });
    /* enkoder mıknatısı ve sürücü kartı */
    rot.add(koy(silindir(2.9, 1.6, mal("#d9d5d3", 0.2, 0.9)), 0, 7.8, 0)); g.add(rot);
    var kart = new T.Group(), pcb = mal("#1c4a36", 0.36, 0.1, { doku: 3, dokuOlcek: 1 }); kart.add(koy(silindir(26, 1.5, pcb, 72), 0, 4.2, 0)); U.mos = []; var bakirM = mal("#d9a441", 0.25, 0.9), izM = mal("#2c7a55", 0.3, 0.2);
    for (i = 0; i < 6; i++) { var a2 = (i + 0.5) / 6 * 2 * PI, mu = { uAk: { value: 0 } }, mo = kutu(6.4, 2.2, 7.6, mal("#201e1f", 0.42, 0.05, { u: mu, fp: "uniform float uAk;", fe: "totalEmissiveRadiance+=vec3(1.,.42,.03)*uAk;" }), 0.25), ka = new T.Group(); mo.position.set(17.5, 5.7, 0); ka.add(mo, koy(kutu(1.6, 0.5, 6.6, hal, 0.1), 21.8, 5.7, 0)); ka.rotation.y = -a2; kart.add(ka); U.mos.push(mu.uAk); }
    for (i = 0; i < 6; i++) { a2 = i / 6 * 2 * PI; kart.add(koy(silindir(2.5, 7.2, mal("#33393f", 0.34, 0.5), 28), Math.cos(a2) * 21.6, 5.7, Math.sin(a2) * 21.6)); }
    for (i = 0; i < 26; i++) kart.add(koy(kutu(1.7, 0.7, 0.9, i % 3 ? mal("#b58f63", 0.5, 0.1) : hal, 0.08), Math.cos(i * 2.4) * (6 + i % 5 * 1.5), 5.7, Math.sin(i * 2.4) * (6 + i % 5 * 1.5)));
    for (i = 0; i < 48; i++) kart.add(koy(silindir(0.55, 0.12, bakirM, 14), Math.cos(i / 48 * 2 * PI) * 24.9, 5.68, Math.sin(i / 48 * 2 * PI) * 24.9)); for (i = 0; i < 18; i++) { var iz = kutu(6 + i % 4 * 1.6, 0.1, 0.42, izM, 0.02), kg2 = new T.Group(); iz.position.set(12.5, 5.69, 0); kg2.add(iz); kg2.rotation.y = i / 18 * 2 * PI + 0.1; kart.add(kg2); }
    kart.add(koy(kutu(4.4, 1, 4.4, mal("#151314", 0.4, 0), 0.15), 0, 5.7, 0)); g.add(kart); U.kart = kart;
    /* faz çıkışları: karttan sargıya üç bakır bara */
    U.bara = []; for (i = 0; i < 3; i++) { a2 = (i + 0.25) / 3 * 2 * PI; var bt = tel([[Math.cos(a2) * 18, 6, Math.sin(a2) * 18], [Math.cos(a2) * 21, 10, Math.sin(a2) * 21], [Math.cos(a2) * 22, 16, Math.sin(a2) * 22], [Math.cos(a2) * 20.5, 21.5, Math.sin(a2) * 20.5]], 0.95, "#c07442", { p: 0.25, met: 0.85, duz: Z, boy: 1, dalga: 9, olcek: 1 }); g.add(bt); U.bara.push(bt.userData.m); }
    U.g = g; U.rot = rot; return U;
  }

  /* ---- telin içi: bakır kafesi ve sürüklenen elektronlar (şematik, ölçeksiz) ---- */
  function telIci(RT) {
    var g = new T.Group(), i, j, k, n = 0, m4 = new T.Matrix4(), W = 1.0; /* birim: mm, tel yarıçapı ~ 0,5 */
    var yari = []; for (i = 0; i <= 40; i++) { var a = PI + i / 40 * PI; yari.push([Math.cos(a), Math.sin(a)]); }
    function oluk(r1, r0, L, m) { var s = new T.Shape(); yari.forEach(function (p, i) { s[i ? "lineTo" : "moveTo"](p[0] * r1, p[1] * r1); }); if (r0) yari.slice().reverse().forEach(function (p) { s.lineTo(p[0] * r0, p[1] * r0); }); s.closePath(); var q = new T.ExtrudeGeometry(s, { depth: L, bevelEnabled: false, curveSegments: 4 }); q.translate(0, 0, -L / 2); q.rotateX(PI / 2); return ag(E.smooth(q, 0.9), m); }
    /* yerel y: telin boyu; z>0 kesilip atılmış yarı */
    var em = mal("#7a2d16", 0.2, 0.05, { duz: RT, kes: "duz", kesR: "#7a2d16" }), bk = mal("#8a4522", 0.5, 0.75, { duz: RT, kes: "bakir", kesR: "#e08a4c", adim: 0.5, doku: 3, dokuOlcek: 9 }); var ek = oluk(W * 0.56, W * 0.505, 40, em), ba = oluk(W * 0.505, W * 0.4, 40, bk); g.add(ek, ba);
    var NY = 66, NX = 9, at = new T.InstancedMesh(new T.SphereGeometry(0.05, 18, 14), mal("#d98a55", 0.24, 0.9), NY * NX * 3), yer = [], nerede = V(0, 0, 0); for (k = 0; k < 3; k++) for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) { var x = (i - (NX - 1) / 2) * 0.1 + (j + k) % 2 * 0.05 - 0.025, z = -0.03 - k * 0.085; if (x * x + z * z > 0.17) { yer.push([0, 0, -9]); continue; } yer.push([x, (j - NY / 2) * 0.087, z]); }
    yer.forEach(function (p, i) { at.setMatrixAt(i, m4.makeTranslation(p[0], p[1], p[2])); }); at.castShadow = at.receiveShadow = true; at.frustumCulled = false; g.add(at);
    at.onBeforeRender = function (r, s, k) { at.count = k.position.distanceTo(nerede.setFromMatrixPosition(at.matrixWorld)) < 0.3 ? yer.length : 0; }; /* uzaktan görünmeyen atomlar çizilmez */
    var NE = 170, el = new T.InstancedMesh(new T.SphereGeometry(0.0135, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(0.7, 1.7, 3.4) }), NE), et = []; for (i = 0; i < NE; i++) et.push({ x: (Q.rnd(i) - 0.5) * 0.78, y: Q.rnd(i + 200) * 5.4, z: 0.02 + Q.rnd(i + 90) * 0.035, f: Q.rnd(i + 400) * 6.3 }); el.frustumCulled = false; g.add(el);
    return { g: g, at: at, yer: yer, el: el, et: et };
  }

  /* ---- halı: tek tek ilmekler; tekerlek ezer, arkasında iz kalır ---- */
  function hali() {
    var n = Math.min(innerWidth, innerHeight) < 600 ? 14000 : 26000, gX = n < 2e4 ? 210 : 280, gZ = n < 2e4 ? 130 : 180, U = { uKay: { value: 0 }, uTek: { value: V(0, 0, 0) }, uYon: { value: 0 }, uBas: { value: 1 }, uIt: { value: 0 }, uAl: { value: new T.Vector2(gX, gZ) } }, g = new T.InstancedBufferGeometry(), b = new T.CylinderGeometry(0.3, 0.5, 1, 5, 2, true).translate(0, 0.5, 0), i, A = new Float32Array(n * 4);
    g.index = b.index; g.attributes.position = b.attributes.position; g.attributes.normal = b.attributes.normal; for (i = 0; i < n; i++) { A[i * 4] = Math.random() * gX; A[i * 4 + 1] = (Math.random() - 0.5) * gZ; A[i * 4 + 2] = Math.random(); A[i * 4 + 3] = Math.random() * 6.283; } g.setAttribute("aK", new T.InstancedBufferAttribute(A, 4)); g.instanceCount = n;
    var m = mal("#4a4749", 0.95, 0, { u: U, vp: "attribute vec4 aK;uniform float uKay,uBas,uIt;uniform vec2 uAl;varying float vEz,vYk;", vb: "{float x=mod(aK.x-uKay,uAl.x)-uAl.x*.5,z=aK.y;float h=(1.9+aK.z*1.1)*(.25+.75*smoothstep(uAl.x*.5,uAl.x*.32,abs(x))*smoothstep(uAl.y*.5,uAl.y*.3,abs(z)));float q=position.y;float on=smoothstep(16.,9.,abs(x))*smoothstep(20.5,18.,abs(z));float iz=smoothstep(-105.,-6.,x)*step(x,2.)*smoothstep(20.5,18.,abs(z))*.78;float ez=max(on,iz)*uBas;vec3 b=vec3(transformed.x,q*h*(1.-ez*.74),transformed.z);float ac=aK.w;b.x+=q*q*(cos(ac)*1.1-ez*2.6-on*uIt*4.5);b.z+=q*q*sin(ac)*1.1*(1.+ez);transformed=vec3(x,0.,z)+b;vEz=ez;vYk=q;}", fp: "varying float vEz,vYk;", fc: "diffuseColor.rgb*=(.32+.9*vYk)*(1.-.28*vEz);" });
    var o = new T.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; o.userData.u = U; return o;
  }

  /* ---- salonun zemini: saha halısı, ışık havuzu, ölçü çizgileri ---- */
  function zemin() {
    var U = { uR: { value: Gr.lin("#1f5f63") }, uMer: { value: V(0, 0, 0) }, uCap: { value: 6 }, uKay: { value: 0 }, uYon: { value: 0 }, uCiz: { value: 0 }, uBit: { value: 1e4 }, uHay: { value: 1e4 } };
    var m = mal("#4b484a", 0.96, 0, { u: U, vp: "varying vec3 vDn;", vb: "vDn=(modelMatrix*vec4(transformed,1.)).xyz;", fp: "varying vec3 vDn;uniform vec3 uR,uMer;uniform float uCap,uKay,uYon,uCiz,uBit,uHay;", fc: "vec2 hx=vDn.xz;hx=mat2(cos(uYon),-sin(uYon),sin(uYon),cos(uYon))*hx;hx.x+=uKay*4.;{float a=kg(vec3(hx*42.,1.)),b=kg(vec3(hx*160.,5.)),fy=length(fwidth(hx))*160.;diffuseColor.rgb*=.72+.32*a*clamp(1.6-fy*.25,0.,1.)+.45*b*clamp(1.4-fy,0.,1.);float bx=hx.x/4.,fx=fwidth(bx);float l=smoothstep(.022+fx,.022,abs(fract(bx+.5)-.5))*step(abs(hx.y),3.4)*uCiz;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62),l*.8);float bt=smoothstep(.09+fx,.09,abs(bx-uBit))*step(abs(hx.y),3.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.03,.02),bt);float hy=smoothstep(.05+fx,.05,abs(bx-uHay))*step(abs(hx.y),3.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.55,.03),hy);}", fe: "", fn: "" });
    var eski = m.onBeforeCompile; m.onBeforeCompile = function (s) { eski(s); s.fragmentShader = s.fragmentShader.replace("#include <fog_fragment>", "{float r=length(vDn.xz-uMer.xz)/uCap;gl_FragColor.rgb*=mix(1.,.16,smoothstep(.25,1.7,r));float u=smoothstep(1.2,3.6,r);gl_FragColor.rgb=mix(gl_FragColor.rgb,uR*.36,u);}\n#include <fog_fragment>"); };
    var o = new T.Mesh(new T.CircleGeometry(48, 64), m); o.geometry.rotateX(-PI / 2); o.receiveShadow = true; o.userData.u = U; return o;
  }

  function kur() {
    var K = { robot: new T.Plane(V(0, 0, -1), 99), mod: new T.Plane(V(0, 0, -1), 99), motor: new T.Plane(V(0, 0, -1), 99), kasa: new T.Plane(V(0, -1, 0), 99), disli: new T.Plane(V(0, -1, 0), 99), rotor: new T.Plane(V(0, -1, 0), 99), aku: new T.Plane(V(0, -1, 0), 99), kes: new T.Plane(V(0, 0, -1), 99) };
    var SOL = { value: 0 }, SOLM = { value: 0 }, SOLK = { value: 0 }, g = new T.Group(), robot = ROBOT.robot(), u = robot.userData, p = u.parts, no = [], Z = K.motor;
    var cadM = Gr.isle(new T.MeshStandardMaterial({ vertexColors: true }), { duz: [K.robot], cad: 1, kes: "sac", kesR: "#b7b1ae", adim: 3, sol: SOL }), tamM = Gr.isle(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 }), { duz: [K.robot], kes: "kopuk", kesR: "#4a4442", adim: 9, doku: 5, dokuOlcek: 90, sol: SOL });
    p.elec.remove(p.elec.children[1], p.elec.children[2]); /* sade kutular ve kablolar: yerine aşağıdaki kesitli olanlar */
    while (p.elec.children.length > 2) p.elec.remove(p.elec.children[1]);
    robot.traverse(function (o) { if (!o.isMesh) return; if (o.material.map) { no.push(o); o.layers.set(0); o.material.color.setScalar(0.42); Gr.saydam(o.material); o.material.depthWrite = false; return; } if (o.material.vertexColors ) o.material = cadM; });
    robot.traverse(function (o) { if (o.isMesh && !o.material.clippingPlanes) { o.material.clippingPlanes = [K.robot]; } }); p.bumper.traverse(function (o) { if (o.isMesh && o.material === cadM) o.material = tamM; });
    var pdhM = Gr.isle(new T.MeshStandardMaterial({ vertexColors: true }), { cad: 1, sol: SOLK }); p.elec.children[0].traverse(function (o) { if (o.isMesh) o.material = pdhM; }); p.shooter.userData.kapak.visible = false; /* yerine aşağıdaki, topa göre açılan kapak */
    var eski = u.mods[0], yer = eski.position.clone(); eski.parent.remove(eski); g.add(robot);
    var G = { K: K, SOL: SOL, SOLM: SOLM, SOLK: SOLK, g: g, robot: robot, u: u, no: no, yer: yer, TEMAS: TEMAS };

    /* ==== modül ==== */
    var mod = new T.Group(), A = [K.kasa], Y = [K.mod], DZ = [K.disli]; mod.position.set(yer.x, 0.163, yer.z); mod.scale.setScalar(MM); g.add(mod); G.mod = mod;
    var ALU = { duz: A, kes: "sac", kesR: "#c4bfbc", adim: 2.2, doku: 1, dokuOlcek: 0.35, sol: SOLM }, CEL = { duz: A, kes: "celik", kesR: "#aaa5a2", adim: 1.4, doku: 2, sol: SOLM };
    var sac = mal("#cfcbc8", 0.34, 0.92, ALU), celik = mal("#c6c1be", 0.26, 0.95, CEL), koyu = mal("#232122", 0.46, 0.2, { duz: A, kes: "dolu", kesR: "#3c383a", sol: SOLM }), civ = mal("#4c4749", 0.34, 0.9, CEL);
    var kasa = new T.Group(), ustSac = new T.Group(), kapak = new T.Group(), don = new T.Group();
    kapak.add(koy(kutu(37, 3, 37, sac), -5, 127.3, -3), koy(kutu(28, 6.5, 23, koyu), -5, 120.5, 0), koy(kutu(24, 1.2, 18, mal("#1c4a36", 0.4, 0.1, { duz: A })), -5, 117.5, 0)); /* enkoder kartı ve kapağı */
    ustSac.add(koy(levha([[46, 46], [-124, 46], [-124, -20], [-21, -123], [46, -123]], 4, 11, sac), 0, 109.8, 0), kapak);
    [[-62, -61, 52, 59.8], [-62, -61, -3.7, 4.2]].forEach(function (q) { kasa.add(koy(levha([[66, 66], [q[0], 66], [q[0], q[1]], [66, q[1]]], q[3] - q[2], 53, sac), 0, q[2], 0)); });
    [[41, 41], [-56, 41], [41, -56]].forEach(function (q) { kasa.add(koy(silindir(4, 47.8, celik, 24), q[0], 4.2, q[1]), koy(silindir(4, 50, celik, 24), q[0], 59.8, q[1])); ustSac.add(koy(silindir(6, 4, civ, 6), q[0], 113.8, q[1])); });
    kasa.add(ustSac); mod.add(kasa);
    var mA = [-93.4, 10.4], av = [-62.7, -16.4], me = [-1.3, 0.2], mB = [8.9, -91.9], ybir = [-12.3, -57];
    G.mA = mA; G.pin = koy(disli(14, 12.7, { yon: 1, hex: "#c9b79a", duz: DZ }), mA[0], 99.3, mA[1]); G.avara = koy(disli(50, 7.9, { yon: -1, duz: DZ }), av[0], 99.6, av[1]); G.merkez = koy(disli(50, 9.5, { duz: DZ }), me[0], 99.6, me[1]); /* kalın çizilince üst üste binen 50'likler birbirine giriyordu */
    kasa.add(koy(disli(14, 12.7, { duz: A }), mB[0], 89.8, mB[1]), G.ybir = koy(disli(50, 7.9, { duz: A }), ybir[0], 88.2, ybir[1]), koy(silindir(4, 56, celik), ybir[0], 55.6, ybir[1]), koy(disli(13, 14, { duz: A }), ybir[0], 62, ybir[1])); G.ybir.rotation.y = M.meshAngle(0, 14, 50, Math.atan2(mB[1] - ybir[1], ybir[0] - mB[0]));
    var milS = mal("#c9c5c2", 0.22, 0.95, { doku: 2, duz: DZ, kes: "celik" }); G.avMil = koy(silindir(6.4, 55, milS), av[0], 55.2, av[1]); G.merMil = koy(silindir(6, 40, milS), me[0], 73, me[1]); var surus = new T.Group(); surus.add(G.pin, G.avara, G.merkez, G.avMil, G.merMil); mod.add(surus); G.surus = surus;
    /* yönle dönen kısım */
    var ys = mal("#cfcbc8", 0.32, 0.92, { duz: Y, kes: "sac", kesR: "#c4bfbc", adim: 2.2, doku: 2, dokuOlcek: 0.5 }), yc = mal("#8d8785", 0.3, 0.92, { duz: Y, kes: "celik", adim: 1.2 }), cat = mal("#2a2829", 0.42, 0.6, { duz: Y, kes: "sac", kesR: "#a7a19e", adim: 2.2, doku: 3 });
    var ct = new T.Group(); ct.rotation.y = -PI / 4; ct.position.set(-1.3, 2.6, 0.2); ct.add(koy(kutu(8, 49.4, 62, cat), -31, 0, 0), koy(kutu(6, 49.4, 14, cat), 40, 0, 23), koy(kutu(6, 49.4, 14, cat), 40, 0, -23), koy(kutu(6, 16, 34, cat), 40, 0, 0)); /* çatal: konik dişlinin yanı açık */
    don.add(koy(halka(40, 52, 6, yc), 0, 52, 0), koy(disli(78, 14, { m: ys }), 0, 62, 0), ct); mod.add(don);
    /* tahrik mili: burulmayı göstermek için boyuna çizgili, çok kesitli */
    var BUR = { uBur: { value: 0 }, uIz: { value: 0 }, uCz: { value: 0 } }, burV = { vp: "uniform float uBur;", vb: "{float a=uBur*clamp((position.y-48.)/26.,0.,1.);float c=cos(a),s=sin(a);transformed.xz=mat2(c,-s,s,c)*transformed.xz;}" };
    var mil = new T.Group(), milP = [18.5, 0, 20], milM = mal("#c9c5c2", 0.24, 0.95, { doku: 2, duz: DZ, kes: "celik", u: BUR, vp: burV.vp, vb: burV.vb, fp: "uniform float uCz,uIz;", fc: "{float a=atan(vObj.z,vObj.x);float d=abs(fract(a/1.5707963+.5)-.5)*1.5707963*length(vObj.xz);float q=smoothstep(.5,.34,d)*uCz;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.04,.03),q);cMet=mix(cMet,0.,q);}", fe: "totalEmissiveRadiance+=vec3(1.,.36,.03)*uIz*(.5+.5*sin(vObj.y*.0));" });
    var mp = [[0, 29], [5.2, 29], [5.6, 29.5]]; for (var q0 = 0; q0 <= 40; q0++) mp.push([5.6, 30 + q0 * 1.32]); mp.push([5.2, 83.4], [0, 83.4]); mil.add(torna(mp, milM, 48)); G.milM = milM; G.bur = BUR;
    var konM = disliMal("#cdc8c5", 0); var kon = koy(FRC.cog(15, 8.17, 11.67, 10.5, konM), 0, 35, 0); kon.rotation.y = 0.75 * PI; mil.add(kon); /* 15 ve 45 dişli konik çift, tepeleri aks üstünde buluşur */ koy(mil, milP[0], 0, milP[2]); don.add(mil); G.mil = mil; G.konM = konM;
    G.cift = {}; ["L1", "L2", "L3"].forEach(function (k) { var d = HESAP.MODUL[k], a = koy(disli(d[3], 12, { duz: DZ }), me[0], 75.2, me[1]), b = koy(disli(d[2], 12.4, { duz: DZ }), 0, 75.1, 0); surus.add(a); mil.add(b); G.cift[k] = { ust: a, alt: b, n: [d[3], d[2]] }; });
    /* tekerlek: yerel x aks. Kauçuk halıya değince ezilir. */
    var tg = new T.Group(), tk = new T.Group(); koy(tg, -1.3, 10.5, 0.2); tg.rotation.y = -PI / 4; tg.add(tk); don.add(tg);
    var EZ = { uZem: { value: -9 }, uEz: { value: 0 }, uAks: { value: V(1, 0, 0) }, uIts: { value: 0 }, uItY: { value: V(1, 0, 0) } }, ezO = function (o) { o.u = EZ; o.vp = "uniform float uZem,uEz,uIts;uniform vec3 uAks,uItY;varying float vEz;"; o.vb = "#ifdef USE_INSTANCING\nmat4 mE=modelMatrix*instanceMatrix;\n#else\nmat4 mE=modelMatrix;\n#endif\n{vec4 w=mE*vec4(transformed,1.);vec4 mr=modelMatrix*vec4(0.,0.,0.,1.);float ys=w.y-uZem;vec3 e=vec3(0.);float bir=exp(-max(ys,0.)/.026)*uEz;if(ys<0.)e.y=-ys;float yan=sign(dot(w.xyz-mr.xyz,uAks));e+=uAks*yan*bir*.9;e-=uItY*uIts*exp(-max(ys,0.)/.05);vEz=clamp(bir/.012,0.,1.);mat3 m3=mat3(mE);vec3 c0=m3[0],c1=m3[1],c2=m3[2];transformed+=vec3(dot(e,c0)/dot(c0,c0),dot(e,c1)/dot(c1,c1),dot(e,c2)/dot(c2,c2));}"; o.fp = "varying float vEz;"; return o; };
    var jant = mal("#d5d1ce", 0.3, 0.9, { duz: Y, kes: "sac", doku: 1, dokuOlcek: 0.4 }), las = mal("#1b1a1b", 0.86, 0, ezO({ duz: Y, kes: "dolu", kesR: "#38343a", adim: 1.8, doku: 4, dokuOlcek: 0.8 })), cemM = disliMal("#cdc8c5", 0, Y); G.cemM = cemM;
    var jt = torna([[7, -4], [38, -4], [38, -17], [45.9, -17], [45.9, 17], [38, 17], [38, 4], [7, 4], [7, -4]], jant, 96), jk = koy(FRC.cog(45, 35, 24.5, 3.5, cemM), 16.33, 0, 0), jc = mal("#8d8785", 0.3, 0.92, { duz: Y, kes: "celik", adim: 1.2 }), jm = koy(silindir(5, 78, jc), 43, 0, 0), jg = koy(silindir(14, 13, jc), 17, 0, 0); jt.geometry.rotateZ(-PI / 2); jk.rotation.z = -PI / 2; jm.rotation.z = jg.rotation.z = PI / 2; tk.add(jt, jk, jm, jg);
    var lp = [[45.9, -19], [48, -19], [49, -17.5]]; for (q0 = 1; q0 < 16; q0++) lp.push([49, -17.5 + q0 * 2.19]); lp.push([49, 17.5], [48, 19], [45.9, 19], [45.9, -19]); var L = torna(lp, las, 144); L.geometry.rotateZ(-PI / 2); tk.add(L);
    var sirt = new T.InstancedMesh(new T.BoxGeometry(11.5, 1.9, 5.2, 4, 1, 3), las, 108), nes = new T.Object3D(), i;
    for (i = 0; i < 108; i++) { var s = i % 3, a = (Math.floor(i / 3) + (s === 1 ? 0.5 : 0)) / 36 * 2 * PI; nes.position.set((s - 1) * 12.6, Math.cos(a) * 49.6, Math.sin(a) * 49.6); nes.rotation.set(a, 0, 0); nes.updateMatrix(); sirt.setMatrixAt(i, nes.matrix); } sirt.castShadow = sirt.receiveShadow = true; tk.add(sirt); G.don = don; G.tg = tg; G.teker = tk; G.ez = EZ; G.kasa = kasa; G.ustSac = ustSac; G.kapakE = kapak;
    /* enkoder mıknatısı: mille döner, yarısı işaretli */
    var mk1 = new T.Shape(); mk1.absarc(0, 0, 4.6, 0, PI, false); mk1.closePath(); var mkg = new T.ExtrudeGeometry(mk1, { depth: 2.6, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.2, bevelOffset: -0.2, curveSegments: 24 }); mkg.rotateX(-PI / 2); var em1 = ag(E.smooth(mkg), mal("#a92e26", 0.35, 0.4)), em2 = ag(E.smooth(mkg), mal("#c9c5c2", 0.25, 0.9)); em2.rotation.y = PI; G.mknt = koy(grup(em1, em2), me[0], 113.2, me[1]); don.add(G.mknt);
    /* yön motoru ve sürüş motoru */
    var mot = motor([Z], [K.rotor]); koy(mot.g, mA[0], -2.4, mA[1]); mod.add(mot.g); G.motor = mot;
    var kovan = torna([[0, 0], [28.6, 0], [30, 1.4], [30, 83.4], [28.6, 84.8], [0, 84.8]], mal("#1b1a1b", 0.4, 0.6, { duz: A, kes: "sac", kesR: "#8f8a88", doku: 2, sol: SOLM }), 72); kasa.add(koy(kovan, mB[0], -2.4, mB[1]), koy(silindir(4, 28, celik), mB[0], 78, mB[1]));
    G.tel = telIci([K.rotor]); mot.g.add(koy(G.tel.g, 21.2, 43.2, 0));
    /* mili sıkan fren: iki pabuç (şematik) */
    G.fren = [-1, 1].map(function (k) { var pb = new T.Group(), bal = mal("#7a2b22", 0.8, 0, { doku: 4 }), cl = mal("#4c4749", 0.34, 0.9, { doku: 1 }), yy = ag(new T.ExtrudeGeometry((function () { var s = new T.Shape(); s.moveTo(7, -4.6); s.lineTo(4.1 * Math.cos(1.05), -4.1 * Math.sin(1.05)); s.absarc(0, 0, 4.1, -1.05, 1.05, false); s.lineTo(7, 4.6); s.closePath(); return s; })(), { depth: 7, bevelEnabled: false, curveSegments: 12 }), bal); yy.geometry.rotateX(-PI / 2); yy.geometry = E.smooth(yy.geometry); pb.add(yy, koy(kutu(26, 5, 7, cl, 0.6), 20, 1, 0), koy(kutu(3, 9, 11, cl, 0.5), 8.4, -1, 0)); if (k < 0) pb.rotation.y = PI; pb.userData.k = k; pb.position.y = 86.4; mot.g.add(pb); return pb; });
    /* halıda yön çizgileri: tekerleğin baktığı yön ve hedef */
    G.ciz = [["#fbbf24", 2], ["#f5f4f4", 1]].map(function (c) { var gm = new T.PlaneGeometry(1, 0.03).rotateX(-PI / 2).translate(0.5, 0, 0), o = new T.Mesh(gm, new T.MeshBasicMaterial({ color: Gr.lin(c[0]).multiplyScalar(1.5) })); o.position.set(yer.x, 0.02 + c[1] * 0.003, yer.z); o.scale.set(3, 1, 1); g.add(o); return o; });
    G.hali = hali(); koy(G.hali, me[0], -40.75, me[1]); mod.add(G.hali);

    tel.sol = SOLK; elektrik(G); tel.sol = null; atici(G); return G;
  }

  /* ==== akü, ana kesici, dağıtım, kontrolcü, kablolar ==== */
  function elektrik(G) {
    var b = new T.Group(), S = MM, K = G.K, i, j; G.g.add(b); G.elek = b;
    function mm(x, y, z) { var g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(S); b.add(g); return g; }
    /* akü: 12 V, 18 Ah kurşun asit; yatık durur, kutuplar +x yüzünde (iç yapı şematik) */
    var ak = mm(-0.9, 0.4, 0), D1 = [K.aku], kab = mal("#2b2a2c", 0.5, 0, { duz: D1, kes: "dolu", kesR: "#4c484b", adim: 2.4, doku: 3 }), n = 0, m4 = new T.Matrix4(), W = 167, H = 77, L = 181;
    ak.add(ag(kabuk(W, H, L, 3.2, 1.6), kab)); for (i = 1; i < 6; i++) ak.add(koy(kutu(W - 24, H - 6, 2.4, kab, 0.2), -9, 3, -L / 2 + i * L / 6));
    var uA = { uAk: { value: 0 }, uFz: { value: 0 } }, plO = { duz: D1, u: uA, fp: "uniform float uAk,uFz;varying vec3 vDz;", vp: "varying vec3 vDz;", vb: "vDz=(modelMatrix*vec4(transformed,1.)).xyz;\n#ifdef USE_INSTANCING\nvDz=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#endif", fe: "{float q=fract(vDz.x*5.-uFz);totalEmissiveRadiance+=vec3(1.,.42,.05)*uAk*(.12+.88*smoothstep(0.,.5,q)*smoothstep(1.,.6,q));}" };
    var poz = mal("#5a2f1e", 0.7, 0.05, Object.assign({ kes: "duz", kesR: "#7d4027" }, plO)), neg = mal("#8d8a8c", 0.55, 0.5, Object.assign({ kes: "duz", kesR: "#a5a1a3" }, plO)), ayr = mal("#d6d1cc", 0.8, 0, { duz: D1, kes: "duz", kesR: "#e6e2dd" }), pg = kutu(118, H - 12, 1.7, null, 0.15).geometry, PN = 9;
    [poz, neg].forEach(function (m, t) { var im = new T.InstancedMesh(pg, m, 6 * PN); n = 0; for (i = 0; i < 6; i++) for (j = 0; j < PN; j++) im.setMatrixAt(n++, m4.makeTranslation(-14, 6, -L / 2 + (i + 0.5) * L / 6 + (j - (PN - 1) / 2) * 2.9 + (t ? 0.72 : -0.72) * 1)); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; ak.add(im); });
    var kur1 = mal("#a8a4a6", 0.36, 0.75, Object.assign({ kes: "celik", kesR: "#b9b5b7", adim: 1.6 }, plO)); for (i = 0; i < 7; i++) ak.add(koy(kutu(11, 13, i === 0 || i === 6 ? 14 : 25, kur1, 1), 57, 44, -L / 2 + Math.min(L - 10, Math.max(10, i * L / 6)))); for (i = 0; i < 6; i++) for (j = 0; j < 2; j++) ak.add(koy(kutu(8, 9, 11, kur1, 0.6), 49, 46, -L / 2 + (i + 0.5) * L / 6 + (j ? 6 : -6)));
    [[1, "#a92e26"], [-1, "#171516"]].forEach(function (k) { ak.add(koy(kutu(14, 15, 18, kur1, 1), 76, 43, k[0] * 72)); var v = silindir(4, 6, mal("#c9c5c2", 0.25, 0.95)); v.rotation.z = -PI / 2; ak.add(koy(v, 84, 50, k[0] * 72)); });
    var kay = mal("#7d1f1a", 0.75, 0, { duz: D1, kes: "dolu", kesR: "#a92e26", doku: 5, dokuOlcek: 1.6 }); [-46, 46].forEach(function (z) { ak.add(koy(kutu(W + 6, 2.2, 24, kay, 0.4), 0, H, z), koy(kutu(2.4, H + 2, 24, kay, 0.4), -W / 2 - 1.6, 0, z)); }); G.aku = { g: ak, u: uA };

    /* ana kesici 120 A: iki saplama, kontak kolu, bimetal (iç yapı şematik) */
    var ke = mm(-0.27, 0.185, 0.36), D2 = [K.kes], gov = mal("#1e1c1d", 0.44, 0, { duz: D2, kes: "dolu", kesR: "#454043", adim: 2, doku: 3 }), bk = { uAk: { value: 0 } }, bak = mal("#c07442", 0.24, 0.9, { duz: D2, kes: "bakir", kesR: "#dd8a50", adim: 1.2, u: bk, fp: "uniform float uAk;", fe: "totalEmissiveRadiance+=vec3(1.,.4,.04)*uAk;" });
    ke.add(ag(kabuk(78, 38, 50, 3, 2), gov)); [-1, 1].forEach(function (k) { ke.add(koy(kutu(24, 5, 16, bak, 0.6), k * 35, 12, 0), koy(silindir(4, 18, mal("#c9c5c2", 0.25, 0.95)), k * 43, 10, 0), koy(silindir(6.4, 4.4, mal("#8d8785", 0.3, 0.9), 6), k * 43, 18, 0)); });
    var kol = new T.Group(), kontak = kutu(42, 3.2, 12, bak, 0.5); kontak.position.set(19, -1.6, 0); kol.add(kontak, koy(silindir(3.2, 3.6, mal("#d9d5d3", 0.2, 0.95)), 36, -4.4, 0)); koy(kol, -20, 19, 0); ke.add(kol, koy(silindir(3.2, 3.4, mal("#d9d5d3", 0.2, 0.95)), 16, 12, 0));
    var bim = kutu(30, 1.6, 10, mal("#c8b48c", 0.3, 0.85), 0.2); koy(bim, -6, 25.5, 0); ke.add(bim); var yay = []; for (i = 0; i <= 70; i++) yay.push(V(Math.cos(i * 0.7) * 3.2, i * 0.16, Math.sin(i * 0.7) * 3.2)); ke.add(koy(ag(new T.TubeGeometry(new T.CatmullRomCurve3(yay), 200, 0.45, 6), mal("#c9c5c2", 0.25, 0.95)), 4, 4, 0));
    var kl = new T.Group(), sap = kutu(9, 30, 12, mal("#a92e26", 0.4, 0, { doku: 3 }), 2); sap.position.y = 2; kl.add(sap); koy(kl, -20, 33.5, 0); ke.add(kl); var ark = ag(new T.SphereGeometry(2.2, 16, 12), new T.MeshBasicMaterial({ color: new T.Color(2.4, 4, 9) })); koy(ark, 16, 17, 0); ark.castShadow = false; ke.add(ark); G.kesici = { g: ke, kol: kol, kl: kl, u: bk, ark: ark };

    /* dağıtım kartında çekilen devre kesici: 40 A */
    var sg = mm(0.42, 0.262, 0.31), sk = new T.Group(); sg.add(sk); G.sigorta = { g: sg, s: sk };
    var sgm = { uAk: { value: 0 } }; sk.add(koy(kutu(8, 22, 20, mal("#2f7a4c", 0.36, 0, { doku: 3, u: sgm, fp: "uniform float uAk;", fe: "totalEmissiveRadiance+=vec3(.9,.5,.05)*uAk;" }), 1.1), 0, 7, 0), koy(kutu(0.9, 12, 5.5, mal("#c9c5c2", 0.22, 0.95), 0.1), 0, -4, 5.4), koy(kutu(0.9, 12, 5.5, mal("#c9c5c2", 0.22, 0.95), 0.1), 0, -4, -5.4)); G.sigorta.u = sgm.uAk;
    /* PDH ledleri değil, kolların altındaki bara: akım nereye gidiyorsa orası parlar */

    /* Systemcore: ölçüsü örnek, port yerleri şematik */
    var sc = mm(0.62, 0.185, -0.4), ka = mal("#8f8a88", 0.34, 0.9, { doku: 1, dokuOlcek: 0.3 }), si = mal("#1a1819", 0.42, 0.1, { doku: 3 }), be = mal("#d9d5d3", 0.45, 0); sc.add(kutu(158, 15, 98, ka, 2.4), koy(kutu(152, 9, 92, si, 2), 0, 14, 0));
    var led = []; for (i = 0; i < 5; i++) { sc.add(koy(kutu(15, 8, 11, mal("#c98f12", 0.4, 0), 0.8), -62 + i * 23, 17, 43)); } for (i = 0; i < 4; i++) sc.add(koy(kutu(18, 8, 11, [mal("#a92e26", 0.4, 0), mal("#c98f12", 0.4, 0), be, mal("#2b4672", 0.4, 0)][i], 0.8), -58 + i * 30, 17, -43)); for (i = 0; i < 22; i++) sc.add(koy(kutu(1.6, 6, 0.8, si, 0.1), -50 + i * 4.6, 5, 49.2));
    [[-66, -36], [66, -36], [-66, 36], [66, 36]].forEach(function (c) { sc.add(koy(silindir(2.6, 1.6, mal("#8d8785", 0.3, 0.9), 24), c[0], 22.6, c[1])); });
    var cv = document.createElement("canvas"); cv.width = 512; cv.height = 256; var tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; tx.anisotropy = 4; var ek = new T.Mesh(new T.PlaneGeometry(74, 37).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: tx })); ek.position.set(-12, 23.3, 0); sc.add(koy(kutu(80, 0.8, 43, mal("#070606", 0.12, 0), 0.3), -12, 22.6, 0), ek); for (i = 0; i < 9; i++) sc.add(koy(kutu(2, 0.9, 40, mal("#0c0b0b", 0.6, 0), 0.2), 38 + i * 4, 22.6, 0));
    G.sc = { g: sc, yaz: function (f) { var c = cv.getContext("2d"); c.fillStyle = "#0a0808"; c.fillRect(0, 0, 512, 256); f(c); tx.needsUpdate = true; } };

    /* kablolar (yolları şematik) */
    var y = 0.4; G.kab = {
      arti: tel([[-0.56, 0.6, 0.29], [-0.5, 0.58, 0.34], [-0.47, 0.42, 0.37], [-0.46, 0.28, 0.365], [-0.44, 0.265, 0.36]], 0.03, "#a5231c", { dalga: 0.16, kesR: "#d98a55" }),
      ana: tel([[-0.1, 0.265, 0.36], [-0.04, 0.25, 0.4], [0.02, 0.215, 0.6], [0.25, 0.21, 0.66], [0.62, 0.215, 0.64], [0.72, 0.26, 0.5], [0.62, 0.3, 0.41]], 0.03, "#a5231c", { dalga: 0.16 }),
      eksi: tel([[-0.56, 0.6, -0.29], [-0.45, 0.58, -0.3], [-0.38, 0.45, -0.12], [-0.2, 0.4, 0.02], [0.3, 0.42, 0.02], [0.6, 0.4, 0.06], [0.62, 0.32, 0.15]], 0.03, "#171516", { dalga: 0.16 }),
      motor: tel([[0.42, 0.29, 0.5], [0.44, 0.36, 0.62], [0.52, 0.42, 0.85], [0.62, 0.3, 1.0], [0.68, 0.2, 1.08], [0.72, 0.19, 1.13]], 0.016, "#a5231c", { dalga: 0.1 }),
      motorE: tel([[0.38, 0.29, 0.5], [0.4, 0.37, 0.64], [0.48, 0.43, 0.88], [0.58, 0.31, 1.03], [0.66, 0.2, 1.11], [0.7, 0.19, 1.16]], 0.016, "#171516", { dalga: 0.1 }),
      sys: tel([[0.3, 0.29, 0.13], [0.3, 0.36, 0.04], [0.36, 0.38, -0.1], [0.38, 0.32, -0.16]], 0.013, "#a5231c", { dalga: 0.1 })
    }; for (i in G.kab) b.add(G.kab[i]);
    [[0.5, -1.14], [-0.72, -1.14], [-0.72, 1.14]].forEach(function (m, k) { [["#a5231c", 0], ["#171516", 0.045]].forEach(function (r) { b.add(tel([[0.06 + k * 0.1 + r[1], 0.29, m[1] > 0 ? 0.5 : 0.13], [0.04 + k * 0.1 + r[1], 0.4, m[1] * 0.6], [m[0] * 0.5 + r[1], 0.36, m[1] * 0.7], [m[0] + r[1], 0.24, m[1] * 0.94]], 0.016, r[0])); }); });

    /* CAN: sarı ve yeşil iki damar; büküm sayısı gölgelendiricide. Yanında motor kablosu, parazit kaynağı. */
    var can = new T.Group(); koy(can, 0.95, 0.47, 0.28); can.rotation.y = -PI / 2.6; can.scale.setScalar(S); b.add(can); var BK = { uTur: { value: 0.4 }, uFz: { value: 0 }, uGu: { value: 0 }, uBz: { value: 0 } }, CL = 150;
    function damar(hex, is) { var c = new T.LineCurve3(V(-CL / 2, 0, 0), V(CL / 2, 0, 0)), gg = new T.TubeGeometry(c, 260, 1.15, 14); return ag(gg, mal(hex, 0.36, 0, { u: Object.assign({ uIs: { value: is } }, BK), doku: 3, dokuOlcek: 2, vp: "uniform float uTur,uIs;varying float vX;", vb: "{float a=uTur*6.2831853*(position.x/150.)+(uIs>0.?0.:3.14159);float s=1.2+2.6*(1.-smoothstep(0.,3.5,uTur));transformed.y+=cos(a)*s;transformed.z+=sin(a)*s;vX=position.x;}", fp: "uniform float uFz,uGu,uBz,uIs;varying float vX;", fe: "{float q=fract(vX/19.-uFz);float bit=step(.45,fract(floor(vX/19.-uFz)*.37+.21));float d=smoothstep(.06,.16,q)*smoothstep(.94,.84,q)*bit;float bz=kg(vec3(vX*.9,uFz*40.,uIs));vec3 c=mix(vec3(.12,.5,1.4),vec3(1.4,.16,.08),smoothstep(.35,.9,bz*uBz*1.7));totalEmissiveRadiance+=c*uGu*(d*.8+bz*uBz*.7);}" })); }
    can.add(damar("#c98f12", 1), damar("#2f7a4c", -1)); var gur = tel([[-CL / 2, 0, 15], [0, 0, 15], [CL / 2, 0, 15]], 3.2, "#a5231c", { dalga: 24, olcek: 1 }); can.add(gur);
    var CN = 220, cg = new T.BufferGeometry(); cg.setAttribute("position", new T.BufferAttribute(new Float32Array(CN * 6), 3)); var ci = []; for (i = 0; i < CN - 1; i++) ci.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); cg.setIndex(ci); var ser = new T.Mesh(cg, new T.MeshBasicMaterial({ color: new T.Color(0.7, 1.5, 3), side: T.DoubleSide })); ser.frustumCulled = false; can.add(ser); G.can = { g: can, u: BK, gur: gur, ser: ser, n: CN, L: CL };
    b.add(tel([[0.62, 0.3, -0.24], [0.66, 0.4, -0.12], [0.78, 0.46, 0.02], [0.88, 0.47, 0.12]], 0.008, "#c98f12"), tel([[0.6, 0.3, -0.24], [0.64, 0.41, -0.12], [0.76, 0.47, 0.03], [0.87, 0.475, 0.13]], 0.008, "#2f7a4c")); G.canUc = grup(tel([[1.02, 0.47, 0.44], [1.06, 0.46, 0.6], [1.08, 0.6, 0.9], [1.1, 0.64, 1.06]], 0.008, "#c98f12"), tel([[1.03, 0.475, 0.44], [1.075, 0.46, 0.6], [1.095, 0.6, 0.9], [1.115, 0.64, 1.06]], 0.008, "#2f7a4c")); b.add(G.canUc);
  }

  /* ==== atıcı: volan robotun kendisinden; kapak, top ve hedef şematik ==== */
  function atici(G) {
    G.g.updateMatrixWorld(true); var EK = G.u.parts.shooter.userData.fly.getWorldPosition(V()), kp = new T.Group(), m = mal("#8f2a24", 0.4, 0.25, { duz: [G.K.robot], kes: "dolu", kesR: "#c23a31", adim: 2.5, doku: 3, dokuOlcek: 160 }), al = mal("#c6c1be", 0.3, 0.9, { duz: [G.K.robot], kes: "sac", adim: 2.2, doku: 1, dokuOlcek: 90 });
    function yay(r0, r1, w, z, mm) { var s = new T.Shape(), a = 0.75 * PI, b = 1.17 * PI, g; s.absarc(0, 0, r1, a, b, false); s.absarc(0, 0, r0, b, a, true); s.closePath(); g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 40 }); g.translate(0, 0, z); kp.add(ag(E.smooth(g, 0.6), mm)); }
    yay(0.74, 0.77, 0.62, -0.31, m); [-0.34, 0.31].forEach(function (z) { yay(0.62, 0.84, 0.03, z, al); }); kp.position.copy(EK); G.g.add(kp); G.kapak = kp; G.EK = EK; G.fly = G.u.parts.shooter.userData.fly; /* kapak: top volanla arasında yuvarlanır */
    var EZ = { uMr: { value: V(0, 0, 0) }, uSk: { value: 0 } }, tm = mal("#e0a312", 0.82, 0, { doku: 4, dokuOlcek: 26, u: EZ, vp: "uniform vec3 uMr;uniform float uSk;", vb: "{vec4 w=modelMatrix*vec4(transformed,1.);vec2 d=w.xy-uMr.xy;float r=length(d);float ic=.212,ds=.735;float r2=clamp(r,ic,ds);vec3 e=vec3(d/max(r,.001)*(r2-r)*uSk,0.);mat3 m3=mat3(modelMatrix);transformed+=vec3(dot(e,m3[0]),dot(e,m3[1]),dot(e,m3[2]));}" });
    EZ.uMr.value.copy(EK); var top = ag(new T.SphereGeometry(0.3, 48, 36), tm); G.g.add(top); G.top = top; G.topU = EZ;
    /* hedef: ağzı 1,83 m yükseklikte altıgen huni (şematik) */
    var h = new T.Group(), c = mal("#2b2a2c", 0.5, 0.5, { doku: 3, dokuOlcek: 20 }), r = 2.1, yy = 7.32, hu = new T.Mesh(new T.CylinderGeometry(r, r * 0.55, 2.2, 6, 1, true), mal("#a92e26", 0.55, 0.1)); hu.material.side = T.DoubleSide; hu.position.y = yy - 1.1; hu.castShadow = hu.receiveShadow = true; var ce = new T.Mesh(new T.TorusGeometry(r, 0.07, 10, 6), mal("#f5f4f4", 0.4, 0)); ce.rotation.x = PI / 2; ce.rotation.z = PI / 6; ce.position.y = yy; h.add(hu, ce, ag(new T.BoxGeometry(2.6, yy - 2.2, 2.6), c, 0, (yy - 2.2) / 2, 0)); G.hub = h; G.g.add(h);
    var IZN = 90, iz = new T.InstancedMesh(new T.SphereGeometry(0.05, 10, 8), new T.MeshBasicMaterial({ color: new T.Color(1.6, 1, 0.16) }), IZN), iz2 = new T.InstancedMesh(new T.SphereGeometry(0.035, 8, 6), new T.MeshBasicMaterial({ color: new T.Color(0.5, 0.5, 0.55) }), IZN); iz.frustumCulled = iz2.frustumCulled = false; G.g.add(iz, iz2); G.yorunge = [iz, iz2]; G.IZN = IZN;
  }
  return { kur: kur, zemin: zemin, MM: MM, AMB: AMB, KIR: KIR, MAV: MAV, N: N, KUTUP: KUTUP };
})();
