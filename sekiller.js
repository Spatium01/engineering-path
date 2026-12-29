/* Sorunun anlattığı düzenekler: soru kimliği -> şekil. Karşılığı olmayan soruda ünitenin parçası durur.
   Dişliler cevaptan sonra döner: "cift:12-24:4" giriş 4 tur atar; sondaki x, tur sayısı cevabı söyleyeceği için yazılmaz demektir. */
(function () {
  "use strict";
  var T = THREE, Q = Parts, M = Models, PI = Math.PI, put = Q.put, P = window.PARCA;
  function disliler(k) {
    var a = k.split(":"), n = a[1].split("-").map(Number), tur = +a[2], mil = a[0] === "mil", g = new T.Group(), ic = new T.Group(), d = [], x = 0, r = n.map(function (v) { return M.gearRadius(v); }), aci = 0, don = 0;
    n.forEach(function (v, i) { var o = M.gear(v, i ? "#dedbd8" : "#fbbf24"); x = mil || !i ? 0 : x + r[i - 1] + r[i]; o.position.set(x, 0, mil ? (r[i] === Math.min.apply(0, r) ? 0.36 : -0.36) : 0); d.push(o); ic.add(o); });
    if (mil) { ic.add(Q.hex(0.085, 2)); ic.rotation.set(-0.55, 0.5, 0); } else ic.rotation.z = 0.35;
    function yerles() { var a = aci; d.forEach(function (o, i) { if (i && !mil) a = M.meshAngle(a, n[i - 1], n[i], 0); o.rotation.z = a; }); }
    yerles(); g.add(ic);
    g.userData = { cevap: function () { don = tur * 2 * PI; }, sifir: function () { don = aci = 0; yerles(); }, adim: function (dt) { if (!don || aci <= -don) return false; aci = EP.calm ? -don : Math.max(-don, aci - dt * Math.max(2.6, don / 5)); yerles(); return true; } }; return g;
  }
  function tek(f) { return function () { var g = new T.Group(); g.add(f()); return g; }; }
  P.kutuprofil = tek(function () { return put(Q.tube(2.1, 0.62, 0.32, { p: 0.21, r: 0.05 }), 0, 0, 0, 0.55, 0.45, 0.35); });
  P.kosebent = tek(function () { return Q.gusset(1, 0.36, "#fbbf24"); });
  P.altigenmil = tek(function () { return put(Q.hex(0.24, 2.3), 0, 0, 0, 0.4, 1, 0.5); });
  P.rulman = tek(function () { return Q.bearing(0.85, 0.5, "z"); });
  P.telsiz = tek(function () { return put(Q.radio(1.2, 0.3, 1.7), 0, 0, 0, PI / 2 - 0.3); });
  P.tampon = tek(function () { return put(robotParcasi("bumper"), 0, 0, 0, 0.95); });

  var soru = {
    m00l01q01: "m00", m00l01q02: "kutuprofil", m00l01q03: "kosebent", m00l01q04: "tampon", m00l01q05: "altigenmil", m00l02q01: "altigenmil", m00l02q02: "rulman", m00l02q05: "kosebent", m00l03q01: "cift:18-24:3:x", m00l03q05: "cift:12-36:3:x", m00l04q03: "m08", m00l04q04: "m12",
    m02l01q01: "cift:18-24:2:x", m02l01q02: "mil:18-30:2:x", m02l01q03: "cift:12-24:4", m02l01q04: "cift:12-24:2:x", m02l01q05: "cift:12-24:2", m02l02q01: "cift:12-36:3:x", m02l02q02: "cift:20-40:2", m02l02q03: "cift:24-12:2", m02l02q04: "cift:18-12-18:2:x", m02l02q05: "cift:12-36:3",
    m02l03q01: "cift:12-24:2:x", m02l03q02: "cift:12-36:3:x", m02l03q05: "cift:24-36:3:x", m02l04q01: "cift:24-18:2:x", m02l04q02: "mil:18-30:2:x", m02l04q03: "cift:15-30:10", m02l04q04: "cift:24-12:1", m02l04q05: "cift:12-36:3",
    e00l01q01: "e02", e00l01q02: "e06", e00l01q03: "e04", e00l02q01: "e00", e00l02q02: "telsiz", e00l03q01: "m11", r00l01q02: "m00"
  };
  Object.keys(soru).forEach(function (k) { var s = soru[k]; if (s.indexOf(":") > 0) P[s] = function () { return disliler(s); }; });
  window.SEKIL = { soru: soru,
    not: function (s, bitti) { var a = s.split(":"); if (!a[1] || a[3]) return ""; var n = a[1].split("-").map(Number); return n.map(function (v) { return v + " diş" + (bitti ? ", " + (+(a[2] * n[0] / v).toFixed(2)).toLocaleString("tr") + " tur" : ""); }).join(bitti ? "  /  " : " ve "); } };
})();
