/* Systemcore: 2027 kontrol kartı. Kart çizimi şematiktir; port yerleri ürün çizimi değildir. */
(function () {
  "use strict";
  var T = THREE, E = EP, C = E.C, M = Models, Q = Parts, put = Q.put, X = Model.systemcore, V = function (x, y, z) { return new T.Vector3(x, y, z); };
  var TOP = 0.75, PORT = { BRIDGE: [-2.05, -1.2], RSL: [-0.85, -1.2], ETH: [0.35, -1.2], USB: [1.6, -1.2] }, i;
  for (i = 0; i < 5; i++) PORT["CAN" + i] = [-2.2 + i * 0.85, 1.2];
  function n1(x) { return x.toFixed(1).replace(".", ","); }

  function board() {
    var g = new T.Group(), fix = E.group(E.rbox(5.6, 0.5, 2.9, 0.18, Q.alu("#a39a98")), put(E.rbox(5.4, 0.3, 2.7, 0.16, Q.plastic("#2b2222")), 0, 0.45), put(E.rbox(5.5, 0.03, 2.8, 0.17, Q.rubber("#0d0a0a")), 0, 0.44), Q.shade(5.7, 3)), k;
    fix.add(Q.bolts("cap", 0.055, Q.corners(2.56, 1.21, TOP), "y"));
    /* bağlantı kulakları, yan soğutma yarıkları, yan cıvatalar */
    Q.corners(2.2, 1.55, 0).forEach(function (p) { fix.add(put(E.rbox(0.44, 0.07, 0.34, 0.08, Q.alu("#8d8482")), p[0], 0, p[2]), Q.bolts("hex", 0.06, [[p[0], 0.07, p[2] * 1.02]], "y")); });
    for (k = 0; k < 22; k++) fix.add(put(Q.box(0.06, 0.24, 0.02, Q.black(), 0.004), -1.7 + k * 0.162, 0.13, 1.447)); fix.add(Q.bolts("btn", 0.035, [[-2.5, 0.25, 1.45], [2.5, 0.25, 1.45], [-1.95, 0.25, 1.45], [1.95, 0.25, 1.45]], "z"));
    /* üst kapak: ekran çerçevesi, ışık penceresi, havalandırma */
    [[2.06, 0.08, 0, 0.51], [2.06, 0.08, 0, -0.51], [0.08, 0.95, 0.99, 0], [0.08, 0.95, -0.99, 0]].forEach(function (b) { fix.add(put(Q.box(b[0], 0.035, b[1], Q.black("#171212"), 0.01), -0.55 + b[2], TOP - 0.004, b[3])); }); fix.add(Q.bolts("cross", 0.022, Q.corners(0.99, 0.51, TOP + 0.03).map(function (p) { return [p[0] - 0.55, p[1], p[2]]; }), "y"));
    fix.add(put(E.rbox(0.26, 0.02, 0.86, 0.08, Q.black("#171212")), 0.8, TOP - 0.004)); [-0.28, 0.28].forEach(function (z) { fix.add(put(Q.rod(0.045, 0.02, E.mat("#4d4141", { roughness: 0.25 }), "y", 16), 0.8, TOP + 0.014, z)); });
    for (k = 0; k < 9; k++) fix.add(put(Q.box(0.05, 0.012, 0.92, Q.black(), 0.003), 1.16 + k * 0.105, TOP - 0.006, 0), put(Q.box(0.028, 0.03, 0.96, Q.plastic("#3a2d2d"), 0.006), 1.212 + k * 0.105, TOP - 0.004, 0));
    fix.add(silk());
    var cv = document.createElement("canvas"); cv.width = 256; cv.height = 128; var tx = new T.CanvasTexture(cv), c2 = cv.getContext("2d");
    var scr = E.mesh(new T.PlaneGeometry(1.9, 0.95), new T.MeshBasicMaterial({ map: tx }), -0.55, TOP + 0.012, 0); scr.rotation.x = -Math.PI / 2; scr.castShadow = false; g.add(scr);
    var led = E.mesh(new T.SphereGeometry(0.09, 20, 14), E.glow(E.mat("#3a2d2d"), C.ok, 0), 0.8, TOP + 0.03, 0); g.add(led);
    var sock = {};
    for (k in PORT) fix.add(put(jack(k === "USB" ? 0.8 : 0.52, 0.36, k), PORT[k][0], TOP - 0.05, PORT[k][1] * 0.94));
    for (k = 0; k < 6; k++) { var s = jack(0.34, 0.26, "IO"); s.position.set(2.45, TOP - 0.05, -0.95 + k * 0.38); if (k === 3) { sock.IO = s.children[0]; g.add(s); } else fix.add(s); }
    g.add(Q.bake(fix));
    g.userData = { sock: sock, text: function (a, b, col) { c2.fillStyle = "#0a0808"; c2.fillRect(0, 0, 256, 128); c2.fillStyle = col || "#f5f4f4"; c2.textAlign = "center"; c2.font = "600 54px 'IBM Plex Sans',sans-serif"; c2.fillText(a, 128, b ? 62 : 82); if (b) { c2.font = "500 30px 'IBM Plex Sans',sans-serif"; c2.fillText(b, 128, 106); } tx.needsUpdate = true; }, led: function (col, v) { led.material.emissive = E.col(col); led.material.emissiveIntensity = v; } };
    g.userData.text("");
    return g;
  }
  /* Üstten takılan konnektör: içi boş gövde (ilk çocuk), pinler. */
  function jack(w, d, k) {
    var usb = k === "USB", eth = k === "ETH", t = 0.045, h = 0.19, s = Q.rr(w, d, 0.05), g, i, n = k === "IO" ? 3 : k.slice(0, 3) === "CAN" ? 2 : k === "BRIDGE" ? 2 : k === "RSL" ? 2 : 8, u = usb ? [[-w / 4, w / 2 - 0.1], [w / 4, w / 2 - 0.1]] : [[0, w - 2 * t]];
    u.forEach(function (c) { var o = new T.Path(), a = c[1] / 2, b = d / 2 - t; o.moveTo(c[0] - a, -b); o.lineTo(c[0] - a, b); o.lineTo(c[0] + a, b); o.lineTo(c[0] + a, -b); o.closePath(); s.holes.push(o); });
    var shell = Q.plate(s, h, usb || eth ? Q.steel("#c9c2c0") : E.glow(E.mat(k === "BRIDGE" ? C.amber : k === "IO" ? C.ok : "#e6e2e2", { roughness: 0.5 }), C.amber, 0), 0.01); shell.geometry.rotateX(-Math.PI / 2); shell.geometry.translate(0, h / 2, 0); g = E.group(shell, put(E.mesh(new T.BoxGeometry(w - t, 0.02, d - t), Q.black()), 0, 0.06));
    if (usb) u.forEach(function (c) { g.add(put(Q.box(c[1] * 0.8, 0.1, 0.07, Q.plastic(C.blue), 0.004), c[0], 0.06, -0.03)); for (i = 0; i < 4; i++) g.add(put(E.mesh(new T.BoxGeometry(0.03, 0.09, 0.008), Q.steel("#fbbf24")), c[0] + (i - 1.5) * 0.055, 0.115, 0.01)); });
    else for (i = 0; i < n; i++) { var x = (i - (n - 1) / 2) * (w - 2 * t) / n; if (eth) g.add(put(E.mesh(new T.BoxGeometry(0.018, 0.06, 0.12), Q.steel("#fbbf24")), x, 0.1, -0.06)); else g.add(put(Q.box(k === "BRIDGE" ? 0.09 : 0.035, 0.11, k === "BRIDGE" ? 0.03 : 0.035, Q.steel(k === "BRIDGE" ? C.steel : "#fbbf24"), 0.006), x, 0.06, 0)); }
    if (eth) [[-1, C.ok], [1, C.amber]].forEach(function (c) { g.add(put(E.mesh(new T.BoxGeometry(0.06, 0.012, 0.03), E.glow(E.mat(c[1]), c[1], 0.5)), c[0] * w * 0.36, h + 0.002, d * 0.43)); });
    else if (!usb) g.add(put(Q.box(w * 0.3, 0.05, 0.03, Q.plastic(k === "BRIDGE" ? "#a8740b" : k === "IO" ? "#5b8069" : "#b0a0a0"), 0.004), 0, h - 0.06, d / 2 + 0.01)); return g;
  }
  /* Kapaktaki küçük baskı. */
  function silk() {
    var c = document.createElement("canvas"), x = c.getContext("2d"), k; c.width = 1080; c.height = 540; x.fillStyle = x.strokeStyle = "#b0a0a0"; x.textAlign = "center"; x.lineWidth = 2;
    function at(t, px, pz, s) { x.font = "600 " + (s || 17) + "px 'IBM Plex Sans',sans-serif"; x.fillText(t, (px + 2.7) * 200, (pz + 1.35) * 200); }
    at("+  −", PORT.BRIDGE[0], -0.9); at("+  −", PORT.RSL[0], -0.9); at("1", PORT.USB[0] - 0.2, -0.9); at("2", PORT.USB[0] + 0.2, -0.9); for (k = 0; k < 5; k++) at("H  L", PORT["CAN" + k][0], 0.94); for (k = 0; k < 6; k++) at(String(k), 2.2, -0.89 + k * 0.38);
    at("SMART I/O", 1.62, 0.72, 20); at("DURUM", 0.8, 0.58, 14); at("ŞEMATİK KART", -2.12, 0.05, 15); [[-2.62, -0.86, 4.6], [-2.62, 0.82, 4.35]].forEach(function (l) { x.beginPath(); x.moveTo((l[0] + 2.7) * 200, (l[1] + 1.35) * 200); x.lineTo((l[0] + l[2] + 2.7) * 200, (l[1] + 1.35) * 200); x.stroke(); });
    var t = new T.CanvasTexture(c), m = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), o = put(E.mesh(new T.PlaneGeometry(5.4, 2.7), m), 0, TOP + 0.004, 0, -Math.PI / 2); t.anisotropy = 8; o.castShadow = o.receiveShadow = false; return o;
  }
  function motor(s) {
    var g = new T.Group(), b = Q.motor(0.34 * s, 0.62 * s, { c: "#3a2d2d", wires: 0 }), w = M.gear(12, C.amber, { k: 0.05 * s, th: 0.14 }), f = new T.Group(); b.position.set(0, 0.42 * s, -0.03 * s); w.position.set(0, 0.42 * s, 0.45 * s);
    /* beşik: taban, iki kelepçe, cıvatalar */
    f.add(E.rbox(0.8 * s, 0.07, 0.8 * s, 0.05, Q.alu("#8d8482")), Q.bolts("cap", 0.035 * s, Q.corners(0.33 * s, 0.33 * s, 0.07), "y"));
    [-0.2, 0.14].forEach(function (z) { f.add(put(E.mesh(new T.TorusGeometry(0.35 * s, 0.018 * s, 6, 36), Q.steel()), 0, 0.42 * s, z * s), put(Q.box(0.5 * s, 0.13 * s, 0.09 * s, Q.alu("#6b6060")), 0, 0.05, z * s), put(Q.box(0.1 * s, 0.07 * s, 0.08 * s, Q.steel("#8d8482")), 0, 0.76 * s, z * s), Q.bolts("hex", 0.028 * s, [[0, 0.83 * s, z * s]], "y")); });
    f.add(Q.shade(0.85 * s, 0.85 * s)); g.add(Q.bake(f), b, w); g.userData.w = w; g.userData.b = b.userData.body; return g;
  }

  Models.systemcore = board; /* oyunun sorusu kartı tek başına gösterir */
  if (!window.Sims) return;
  window.Sims.systemcore = {
    about: "Systemcore, 2027 FRC sezonunda bütün takımların kullandığı ana kontrol kartıdır. Kaynak: FIRST duyuruları ve WPILib belgesi. Çizim şematiktir, port yerleri gerçek kartla aynı değildir. CAN bölümünde kopma hattın başındadır. Akü direnci, akım ve süreler örnek değerdir; 6,75 V ve 7,5 V eşikleri WPILib varsayılanıdır. Sezonun kablolama kuralları kural kitabından kontrol edilir.",
    start: function (ctx) {
      var lv = ctx.lv, root = new T.Group(), b = board(), u = b.userData, st, onTick = null, side = lv.type === "smart" || lv.type === "limit";
      root.add(M.island(side ? 10.6 : 8, 6.2), b); if (side) root.children[0].position.x = 1.2;
      st = ctx.open({ box: side ? { w: 7.4, h: 5 } : { w: 7.8, h: 6 }, look: side ? [2.3, 0.4, 0] : [0, 0.3, 0.1], dir: [0, 1.15, 1], shadow: 6, sway: 0.03, tick: function (dt, t) { if (onTick) onTick(dt, t); } }); st.scene.add(root);
      function wire(a, z, col, bow, r) { var o = M.tube(a, z, col, bow || V(0, 0.6, 0), r || 0.07), n = o.geometry.index.count; root.add(o); st.tween(0.4, function (t) { o.geometry.setDrawRange(0, Math.floor(n * t / 3) * 3); o.children[1].visible = t === 1; }); return o; }
      function pv(k) { return V(PORT[k][0], TOP + 0.05, PORT[k][1]); }
      function hit(k, fn) { var h = E.mesh(new T.BoxGeometry(0.82, 0.9, 1), new T.MeshBasicMaterial({ visible: false }), PORT[k][0], TOP, PORT[k][1]); root.add(h); st.picks.push({ obj: h, fn: fn }); }
      function tag(k, name) { st.label(name, V(PORT[k][0], TOP + 0.1, PORT[k][1] * 0.55), ""); }
      function btn(html, cls, fn) { var e = ctx.el("button", cls, html); e.onclick = function () { if (!ctx.over()) fn(e); }; ctx.dock.appendChild(e); return e; }

      if (lv.type === "plug") {
        var bat = Q.bake(E.group(Q.battery(1.3, 0.74, 0.8, C.red), Q.shade(1.35, 0.85))); bat.position.set(-2.9, 0, -2.45);
        var lamp = M.lamp(); lamp.position.set(-0.85, 0, -2.45); var rad = E.group(Q.radio(1, 0.28, 0.75), Q.shade(1, 0.75)); [-0.35, 0.35].forEach(function (x) { rad.add(put(Q.lathe([[0.06, 0], [0.06, 0.1], [0.045, 0.12], [0.035, 0.6], [0.035, 0.74], [0, 0.76]], Q.rubber("#3a2d2d"), 14), x, 0.27, -0.25), put(Q.lathe([[0.075, 0], [0.075, 0.05], [0.05, 0.06]], Q.steel(), 6), x, 0.27, -0.25)); });
        rad.add(put(Q.box(0.2, 0.12, 0.03, Q.steel()), -0.1, 0.08, 0.375), put(Q.box(0.14, 0.07, 0.02, Q.black()), -0.1, 0.105, 0.388)); Q.bake(rad); root.add(Q.shade(0.9, 0.9, -0.85, -2.45)); rad.position.set(0.95, 0, -2.45); root.add(bat, lamp, rad);
        var dev = { power: ["Akü", bat, V(-2.6, 0.75, -2.2), C.bar], radio: ["Radyo", rad, V(0.8, 0.25, -2.15), C.blue], rsl: ["RSL", lamp, V(-0.85, 0.12, -2.15), C.amber] }, sel = "power", done = {}, bs = {}, left = 3;
        Object.keys(dev).forEach(function (k) { bs[k] = btn(dev[k][0], "key", function () { if (!done[k]) pick(k); }); st.picks.push({ obj: dev[k][1], fn: function () { if (!done[k]) pick(k); } }); });
        var pick = function (k) { sel = k; for (var q in bs) { bs[q].classList.toggle("on", q === k); bs[q].disabled = !!done[q]; } }; pick("power");
        [["BRIDGE", "Bridge"], ["RSL", "RSL"], ["ETH", "Ethernet"], ["USB", "USB"], ["CAN2", "CAN"]].forEach(function (p) {
          tag(p[0], p[1]); hit(p[0], function () {
            if (ctx.over() || !sel) return; if (!X.fits(sel, p[0])) return ctx.miss(sel === "power" ? "Güç buradan girmez!" : dev[sel][0] + " buraya takılmaz!");
            done[sel] = true; left--; wire(dev[sel][2], pv(p[0]), dev[sel][3], V(0, 0.7, 0)); var nx = Object.keys(dev).filter(function (q) { return !done[q]; })[0]; pick(nx || null); if (!left) ctx.win(V(0, 1.6, 0));
          });
        });
        onTick = function (dt, t) { u.led(C.ok, done.power ? 1.4 : 0); u.text(done.power ? (done.radio ? "10.TE.AM.2" : "Merhaba!") : "", done.power && done.radio ? "radyo tamam" : ""); lamp.userData.set(done.power && done.rsl ? 1 : 0); };
      } else if (lv.type === "can") {
        var ms = [], order = [], cutPort = null, busy = false, next = 0;
        u.led(C.ok, 1.4); u.text("5 × CAN");
        for (var q = 0; q < lv.motors; q++) (function (q) { var m = motor(0.95), cage = E.mesh(new T.BoxGeometry(1.2, 1.2, 1.2), new T.MeshBasicMaterial({ visible: false }), 0, 0.5, 0); m.add(cage); m.position.set(-2.55 + q * 1.7, 0, 2.55); root.add(m); ms.push({ g: m, port: null, w: null, x: -2.55 + q * 1.7 }); st.picks.push({ obj: m, fn: function () { if (!busy && !ctx.over()) { next = q; mark(); } } }); })(q);
        for (q = 0; q < 5; q++) (function (k) { tag(k, k.slice(3)); hit(k, function () {
          if (busy || ctx.over() || next < 0) return; var m = ms[next]; m.port = k; order = order.filter(function (o) { return o !== m; }).concat(m); wires();
          next = ms.findIndex(function (o) { return !o.port; }); mark(); go.disabled = next >= 0;
        }); })("CAN" + q);
        var wires = function () { var last = {}; order.forEach(function (m) { if (m.w) root.remove(m.w); var a = last[m.port] || pv(m.port); m.w = wire(a, V(m.x, 0.55, 2.2), C.amber, last[m.port] ? V(0, 0.35, -0.25) : V(0, 0.45, 0.1), 0.06); last[m.port] = V(m.x, 0.55, 2.2); }); };
        var mark = function () { ms.forEach(function (m, j) { m.on = j === next; }); };
        var go = btn("Kabloyu kopar", "go", function () {
          busy = true; go.disabled = true; var r = X.cut(ms.map(function (m) { return m.port; })); cutPort = r.port; ms.forEach(function (m) { if (m.port === cutPort) m.w.material = E.glow(E.mat("#4d3d3d"), C.bar, 0.2); }); st.shake(); u.text(r.alive + " / " + lv.motors, "motor dönüyor", r.alive >= lv.alive ? "#9fc5ad" : "#ea6565");
          if (r.alive >= lv.alive) return setTimeout(function () { if (!st.dead) ctx.win(V(0, 1.6, 0.5)); }, 900);
          ctx.miss("Aynı hattakilerin hepsi durdu! Dağıt."); setTimeout(function () { if (st.dead) return; order.forEach(function (m) { root.remove(m.w); m.w = m.port = null; }); order = []; cutPort = null; next = 0; mark(); busy = false; u.text("5 × CAN"); }, 2600);
        }); go.disabled = true; mark();
        onTick = function (dt, t) { ms.forEach(function (m) { var on = m.port && m.port !== cutPort; m.sp = (m.sp || 0) + ((on ? 6 : 0) - (m.sp || 0)) * Math.min(1, dt * 4); m.g.userData.w.rotation.z -= m.sp * dt; m.g.userData.b.material.emissiveIntensity = m.port && m.port === cutPort ? 0.9 : 0; m.g.userData.w.scale.setScalar(m.on && !m.port ? 1.12 + Math.sin(t * 7) * 0.1 : 1); }); };
      } else {
        var ioP = V(2.65, TOP + 0.05, 0.19);
        if (lv.type === "smart") {
          var sw = limit(), pot = dial();
          var mt = motor(1.5), parts = [["Digital", sw, "Anahtar", "limit switch"], ["Analog", pot, "Potansiyometre", "döndürdükçe gerilim değişir"], ["PWM", mt, "Motor sürücü", ""]], at = 0, good = 0, w;
          parts.forEach(function (p) { p[1].position.set(4.35, 0, 0.6); });
          var name = st.label("", V(4.35, 0, 1.85), "big"); u.led(C.ok, 1.4);
          var show = function () { root.add(parts[at][1]); name.el.textContent = parts[at][2]; w = wire(ioP, V(3.75, 0.35, 0.6), C.ok, V(0, 0.45, 0)); u.text("?", "Smart I/O 3"); good = 0; }; show(); u.sock.IO.material.emissiveIntensity = 0.7;
          ["Analog", "PWM", "Digital"].forEach(function (k) { btn(k, "key", function () {
            if (good) return; if (k !== parts[at][0]) return ctx.miss(["Bu parça yalnız açık ya da kapalı!", "Bu parça ara değerler de verir!", "Bu parça okumaz, komut alır!"][at]);
            good = 0.001; setTimeout(function () { if (st.dead) return; if (at === 2) return ctx.win(V(4.3, 1.5, 0.5)); root.remove(parts[at][1], w); at++; show(); }, 1900);
          }); });
          onTick = function (dt, t) {
            var a = Math.sin(t * 3); pot.children[1].rotation.y = a * 1.3; sw.userData.press(a > 0.2 ? 1 : 0); mt.userData.w.rotation.z -= (at === 2 && good ? 8 : 0) * dt;
            if (good) u.text(at === 0 ? String(X.signal(a > 0.2)) : at === 1 ? n1(1.65 + a * 1.5) + " V" : "PWM", parts[at][0], "#9fc5ad");
          };
        } else {
          var s2 = limit(), tower = E.group(Q.tube(0.3, 1.75, 0.4, { c: "#8d8482", p: 0.15 }), Q.box(0.9, 0.06, 0.9, Q.alu("#4d4141")), Q.bolts("hex", 0.04, Q.corners(0.36, 0.36, 0.06), "y"), put(Q.gusset(0.3, 0.13), 0, 0.13, 0.214), put(Q.gusset(0.3, 0.13), 0, 0.13, 0.216, 0, 0, Math.PI / 2), Q.shade(0.95, 0.95)), arm = new T.Group(), beam = Q.tube(1.9, 0.18, 0.26, { c: "#d8d2d0", p: 0.15 }), hub = E.group(Q.lathe([[0, -0.35], [0.3, -0.35], [0.34, -0.31], [0.34, 0.31], [0.3, 0.35], [0, 0.35]], Q.alu(C.bar), 40), Q.bolts("cap", 0.035, Q.circle(6, 0.24).map(function (p) { return [p[0], 0.35, p[1]]; }), "y"), Q.lathe([[0.13, 0.34], [0.13, 0.38], [0.07, 0.38]], Q.steel(), 24), Q.rod(0.06, 0.82, Q.steel("#8d8482"), "y", 6)), ang = 0.75, pressed = 0, run = false, REST = -0.44;
          beam.position.set(-0.95, -0.09, 0); hub.rotation.x = Math.PI / 2; arm.add(beam, hub); Q.bake(arm); Q.bake(tower); arm.position.set(5.6, 1.72, 0.3); tower.position.set(5.6, 0, 0); s2.position.set(4.05, 0, 0.3); root.add(tower, arm, s2); arm.rotation.z = -ang;
          wire(ioP, V(3.5, 0.3, 0.3), C.ok, V(0, 0.45, 0)); wire(ioP.clone().add(V(0, 0, 0.12)), V(3.5, 0.3, 0.55), "#0d0a0a", V(0, 0.35, 0.2)); u.led(C.ok, 1.4); u.sock.IO.material.emissiveIntensity = 0.7;
          st.label("Dokun", V(4.05, 0, 1.25), "amber"); st.picks.push({ obj: s2, fn: function () { if (!run) { pressed = 1; setTimeout(function () { if (!run) pressed = 0; }, 700); } } });
          ctx.dock.appendChild(ctx.el("span", "", "Şunu okuyunca dur:"));
          [1, 0].forEach(function (v) { btn(String(v), "key", function () {
            if (run) return; run = true; pressed = 0; if (v === X.signal(false)) { ctx.miss("Boşta zaten 1! Kol hiç kıpırdamadı."); setTimeout(function () { run = false; }, 900); return; }
            st.tween(1.5, function (t) { ang = 0.75 + (REST - 0.75) * t; if (t > 0.97) pressed = 1; }, function () { pressed = 1; ctx.win(V(4.1, 1.4, 0.4)); }, function (x) { return x; });
          }); });
          onTick = function () { arm.rotation.z = -ang; s2.userData.press(pressed); var s = X.signal(pressed); u.text(String(s), "Smart I/O 3", s ? "#f5f4f4" : "#fbbf24"); };
        }
      }
      function dial() { /* potansiyometre: ölçek halkası, tırtıklı düğme */
        var b = E.group(Q.lathe([[0.7, 0], [0.7, 0.06], [0.64, 0.1], [0.62, 0.42], [0.58, 0.48], [0, 0.48]], Q.plastic("#3a2d2d"), 48), Q.lathe([[0.46, 0.48], [0.46, 0.51], [0.4, 0.51]], Q.steel(), 40), Q.bolts("cross", 0.04, Q.circle(4, 0.66, 0, 0.78).map(function (p) { return [p[0], 0.08, p[1]]; }), "y"), Q.shade(1.5, 1.5)), k = Q.lathe([[0.4, 0.5], [0.4, 0.56], [0.36, 0.58], [0.34, 0.88], [0.31, 0.92], [0, 0.92]], Q.alu("#d8d2d0"), 40), top = E.group(k, put(Q.box(0.07, 0.03, 0.3, Q.plastic(C.bar)), 0, 0.91, -0.15)), i;
        for (i = 0; i < 13; i++) { var a = (i / 12 - 0.5) * 4.6 - Math.PI / 2; b.add(put(E.mesh(new T.BoxGeometry(i % 3 ? 0.05 : 0.09, 0.006, 0.014), E.mat(C.ink)), Math.cos(a) * 0.52, 0.483, Math.sin(a) * 0.52, 0, -a)); }
        for (i = 0; i < 30; i++) { a = i / 30 * Math.PI * 2; top.add(put(E.mesh(new T.BoxGeometry(0.02, 0.26, 0.03), Q.alu("#b0a0a0")), Math.cos(a) * 0.352, 0.73, Math.sin(a) * 0.352, 0, -a)); }
        for (i = 0; i < 3; i++) b.add(put(Q.box(0.07, 0.03, 0.16, Q.steel("#a8740b"), 0.006), (i - 1) * 0.16, 0.2, 0.68)); return E.group(Q.bake(b), Q.bake(top));
      }
      function limit() {
        /* gövde, conta çizgisi, vidalar, buton, bağlantı uçları */
        var b = E.group(E.rbox(1.2, 0.62, 0.7, 0.07, Q.plastic("#3a2d2d")), put(E.rbox(1.21, 0.015, 0.71, 0.07, Q.black()), 0, 0.42), put(Q.bolts("cross", 0.055, [[-0.42, 0.24, 0], [0.42, 0.24, 0]], "z"), 0, 0, 0.35), put(Q.rod(0.05, 0.12, Q.plastic(C.bar), "y", 14), 0.1, 0.64), put(Q.box(0.2, 0.03, 0.2, Q.steel()), 0.1, 0.61), put(E.rbox(1.5, 0.04, 0.95, 0.08, Q.alu("#6b6060")), 0, 0), Q.bolts("hex", 0.045, Q.corners(0.66, 0.38, 0.04), "y"), Q.shade(1.4, 0.9));
        [0, 1, 2].forEach(function (i) { b.add(put(Q.box(0.12, 0.03, 0.09, Q.steel("#a8740b"), 0.006), -0.65, 0.2 + i * 0.13, 0)); });
        var g = E.group(Q.bake(b), new T.Group()), l = g.children[1], a = Q.box(1.1, 0.045, 0.3, Q.steel("#d8d2d0")), r = E.group(Q.lathe([[0, -0.15], [0.11, -0.15], [0.14, -0.12], [0.14, 0.12], [0.11, 0.15], [0, 0.15]], Q.plastic(C.amber), 28, "z"), Q.bolts("btn", 0.045, [[0, 0, 0.17]], "z"), put(Q.box(0.12, 0.18, 0.02, Q.steel()), -0.02, -0.13, 0.16), put(Q.box(0.12, 0.18, 0.02, Q.steel()), -0.02, -0.13, -0.16)); r.position.set(1.05, 0.12, 0); a.position.x = 0.55; l.add(a, r, put(Q.rod(0.04, 0.4, Q.steel("#8d8482"), "z", 14), 0, 0, 0, Math.PI / 2)); Q.bake(l); l.position.set(-0.5, 0.66, 0); l.rotation.z = 0.32;
        g.userData.press = function (v) { l.rotation.z += ((v ? 0.02 : 0.32) - l.rotation.z) * 0.35; }; return g;
      }
    }
  };

  /* Akü bölümü ayrı: zaman akar. */
  var base = window.Sims.systemcore.start;
  window.Sims.systemcore.start = function (ctx) {
    if (ctx.lv.type !== "brownout") return base(ctx);
    var lv = ctx.lv, root = new T.Group(), b = board(), u = b.userData, volt = X.rest, dead = 0, time = 0, began = false, jobs, st, timer;
    root.add(M.island(8, 6.2), b);
    jobs = lv.jobs.map(function (j, q) { var m = motor(q === 0 ? 1.35 : q === 1 ? 1.1 : 0.9); m.position.set(-2.4 + q * 2.4, 0, 2.5); root.add(m); return { name: j[0], amp: j[1], p: 0, on: false, m: m }; });
    jobs.forEach(function (j) { j.b = ctx.el("button", "key job", j.name + "<i></i>"); j.b.onclick = function () { if (ctx.over() || dead || j.p >= 1) return; began = true; j.on = !j.on; j.b.classList.toggle("on", j.on); }; ctx.dock.appendChild(j.b); });
    var mt = ctx.el("div", "meter", "<div>Akü<b><i></i><u></u></b></div>"), bar = mt.querySelector("b"); bar.querySelector("u").style.left = X.low / X.rest * 100 + "%"; ctx.host.appendChild(mt);
    st = ctx.open({ box: { w: 7.8, h: 6 }, look: [0, 0.3, 0.1], dir: [0, 1.15, 1], shadow: 6, sway: 0.03, bottom: 104, tick: tick }); st.scene.add(root);
    jobs.forEach(function (j) { root.add(M.tube(V(j.m.position.x * 0.85, TOP, 1.3), j.m.position.clone().add(V(0, 0.4, -0.35)), C.amber, V(0, 0.4, 0), 0.06)); st.label(j.amp + " A", j.m.position.clone().add(V(0, 0, 0.85)), ""); });
    timer = st.label(lv.limit + " sn", V(0, TOP + 0.4, -1.9), "big amber");
    function reset() { dead = 0; time = 0; began = false; jobs.forEach(function (j) { j.p = 0; j.on = false; j.b.disabled = false; j.b.classList.remove("on"); }); }
    function fail(msg) { dead = 0.001; jobs.forEach(function (j) { j.on = false; j.b.classList.remove("on"); j.b.disabled = true; }); ctx.miss(msg); }
    function tick(dt, t) {
      var amps = 0, all = true; if (began && !dead && !ctx.over()) time += dt;
      jobs.forEach(function (j) { if (j.on) { amps += j.amp; j.p = Math.min(1, j.p + dt / lv.work); if (j.p >= 1) { j.on = false; j.b.classList.remove("on"); j.b.disabled = true; } } if (j.p < 1) all = false; j.b.lastChild.style.width = j.p * 100 + "%"; j.m.userData.w.rotation.z -= (j.on ? 8 : 0) * dt; });
      volt += (X.volts(amps) - volt) * Math.min(1, dt * 5); bar.firstChild.style.width = volt / X.rest * 100 + "%"; bar.className = volt > X.low ? "good" : "";
      u.led(dead ? C.bar : C.ok, dead ? (Math.sin(t * 22) > 0 ? 2 : 0) : 1.4); u.text(n1(volt) + " V", dead ? "BROWNOUT" : "", dead ? "#ea6565" : "#f5f4f4"); if (timer) timer.el.textContent = Math.max(0, Math.ceil(lv.limit - time)) + " sn";
      if (ctx.over()) return; if (dead) { dead += dt; if (dead > 2.2 && volt > X.back) reset(); return; }
      if (volt < X.low) return fail("Brownout! Bu ikisi birlikte çok akım çekti."); if (all) return ctx.win(V(0, 1.6, 0)); if (time > lv.limit) fail("Süre doldu! Bazı işleri birlikte yap.");
    }
  };
})();
