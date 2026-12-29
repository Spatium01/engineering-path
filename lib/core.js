/* Sahne: ışık, kamera, dokunma, etiket, canlandırma. three.js r128 (yerel). */
(function () {
  "use strict";
  var T = THREE, C = {
    bg: "#12110f", panel: "#1b1515", wine: "#4a1a1c", wine2: "#6b2426", red: "#a92e26", bar: "#da4644", coral: "#ea6565",
    amber: "#fbbf24", ok: "#9fc5ad", blue: "#5190d6", ink: "#f5f4f4", mute: "#b0a0a0", steel: "#c9c2c0", dark: "#2a2020"
  };
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  try { calm = calm || !!(JSON.parse(localStorage.getItem("ep-oyun")) || {}).az; } catch (o) { /* Ayarlar'daki "Hareketi azalt" her sayfada geçerli; kayıt okunamazsa sistem ayarı kalır */ }
  function col(h) { return new T.Color(h).convertSRGBToLinear(); }
  function mat(h, o) { return INK.mat(Object.assign({}, o, { color: col(h) })); }
  function glow(m, h, k) { m.emissive = col(h); m.emissiveIntensity = k; return m; }
  function mesh(g, m, x, y, z) {
    var o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = !m.transparent; if (m.transparent) o.layers.set(1); /* saydama çizgi çekilmez */ return o;
  }
  function group() { var g = new T.Group(); for (var i = 0; i < arguments.length; i++) if (arguments[i]) g.add(arguments[i]); return g; }

  /* Yüzey normalleri: komşu yüzler cos eşiğinden yakınsa yumuşak, değilse keskin kenar. */
  function smooth(g, cos) {
    if (g.index) g = g.toNonIndexed(); if (cos == null) cos = 0.72;
    var p = g.attributes.position.array, N = p.length / 3, n = N / 3, f = new Float32Array(n * 6), out = new Float32Array(p.length), m = 64, i, j, k, a, b, x, y, z, l;
    while (m < N * 2) m *= 2; var tab = new Int32Array(m).fill(-1), X = new Int32Array(N), Y = new Int32Array(N), Z = new Int32Array(N), bas = new Int32Array(N), son = new Int32Array(N), sonra = new Int32Array(N).fill(-1), kume = new Int32Array(N);
    for (i = 0; i < n; i++) {
      k = i * 9; var ux = p[k + 3] - p[k], uy = p[k + 4] - p[k + 1], uz = p[k + 5] - p[k + 2], vx = p[k + 6] - p[k], vy = p[k + 7] - p[k + 1], vz = p[k + 8] - p[k + 2];
      x = uy * vz - uz * vy; y = uz * vx - ux * vz; z = ux * vy - uy * vx; l = Math.sqrt(x * x + y * y + z * z) || 1; a = i * 6; f[a] = x; f[a + 1] = y; f[a + 2] = z; f[a + 3] = x / l; f[a + 4] = y / l; f[a + 5] = z / l;
    }
    for (i = 0; i < N; i++) {
      k = i * 3; X[i] = Math.round(p[k] * 2e4); Y[i] = Math.round(p[k + 1] * 2e4); Z[i] = Math.round(p[k + 2] * 2e4); var h = (Math.imul(X[i], 73856093) ^ Math.imul(Y[i], 19349663) ^ Math.imul(Z[i], 83492791)); h = (h ^ h >>> 15) & m - 1;
      while ((j = tab[h]) >= 0 && (X[j] !== X[i] || Y[j] !== Y[i] || Z[j] !== Z[i])) h = h + 1 & m - 1; if (j < 0) { tab[h] = j = i; bas[i] = i; } else sonra[son[j]] = i; son[j] = i; kume[i] = j;
    }
    for (i = 0; i < N; i++) {
      a = (i / 3 | 0) * 6; x = y = z = 0; var A = f[a + 3], B = f[a + 4], C = f[a + 5];
      for (j = kume[i]; j >= 0; j = sonra[j]) { b = (j / 3 | 0) * 6; if (A * f[b + 3] + B * f[b + 4] + C * f[b + 5] > cos || a === b) { x += f[b]; y += f[b + 1]; z += f[b + 2]; } }
      l = Math.sqrt(x * x + y * y + z * z) || 1; out[i * 3] = x / l; out[i * 3 + 1] = y / l; out[i * 3 + 2] = z / l;
    }
    g.setAttribute("normal", new T.BufferAttribute(out, 3)); return g;
  }

  /* Yumuşak köşeli kutu: genişlik x, yükseklik y, derinlik z; tabanı y=0'da. */
  function rbox(w, h, d, r, m) {
    var b = Math.min(0.06, h / 3, r), W = w / 2 - b, D = d / 2 - b, q = Math.max(0.001, r - b), s = new T.Shape();
    s.moveTo(-W + q, -D); s.lineTo(W - q, -D); s.quadraticCurveTo(W, -D, W, -D + q); s.lineTo(W, D - q); s.quadraticCurveTo(W, D, W - q, D);
    s.lineTo(-W + q, D); s.quadraticCurveTo(-W, D, -W, D - q); s.lineTo(-W, -D + q); s.quadraticCurveTo(-W, -D, -W + q, -D);
    var g = new T.ExtrudeGeometry(s, { depth: Math.max(0.001, h - 2 * b), bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 6 });
    g.rotateX(-Math.PI / 2); g.translate(0, b, 0);
    return mesh(smooth(g), m);
  }

  var renderer = null;
  function getRenderer() {
    if (renderer) return renderer;
    renderer = new T.WebGLRenderer(); renderer.shadowMap.enabled = true; renderer.setPixelRatio(2); /* kenar yumuşatma: iki kat çözünürlük */
    return renderer;
  }

  /* box: kameranın sığdıracağı {w,h} alan; look: bakılan nokta; dir: bakış yönü. */
  function Stage(host, opt) {
    var self = this, r = getRenderer();
    this.host = host; this.opt = opt; this.labels = []; this.tweens = []; this.picks = []; this.dead = false; this.time = 0;
    host.insertBefore(r.domElement, host.firstChild);
    this.layer = document.createElement("div"); this.layer.className = "labels"; host.appendChild(this.layer);
    var s = this.scene = new T.Scene(); INK.light(s, opt.shadow || 6);
    this.cam = new T.PerspectiveCamera(opt.fov || 32, 1, 0.1, 200);
    this.pointer = { x: 0, y: 0 };
    var down = null, el = r.domElement;
    this.on = {
      down: function (ev) { down = { x: ev.clientX, y: ev.clientY }; if (opt.drag) { el.setPointerCapture(ev.pointerId); opt.drag("start", self.ray(ev), ev); } },
      move: function (ev) {
        var b = el.getBoundingClientRect(); self.pointer = { x: (ev.clientX - b.left) / b.width * 2 - 1, y: (ev.clientY - b.top) / b.height * 2 - 1 };
        if (down && opt.drag) opt.drag("move", self.ray(ev), ev);
        if (!down && self.picks.length) el.style.cursor = self.pick(ev) ? "pointer" : "";
      },
      up: function (ev) {
        if (!down) return; var tap = Math.hypot(ev.clientX - down.x, ev.clientY - down.y) < 12; down = null;
        if (opt.drag) opt.drag("end", null, ev);
        if (tap) { var h = self.pick(ev); if (h) h(); }
      },
      cancel: function (ev) { down = null; if (opt.drag) opt.drag("end", null, ev); }
    };
    el.addEventListener("pointerdown", this.on.down); el.addEventListener("pointermove", this.on.move);
    el.addEventListener("pointerup", this.on.up); el.addEventListener("pointercancel", this.on.cancel);
    this.ro = new ResizeObserver(function () { self.resize(); self.frame(0); }); this.ro.observe(host);
    this.resize();
    var last = 0;
    (function loop(t) {
      if (self.dead) return; self.raf = requestAnimationFrame(loop);
      var dt = Math.min(0.05, (t - last) / 1000 || 0); last = t; self.frame(dt);
    })(0);
  }
  Stage.prototype = {
    resize: function () {
      var w = this.host.clientWidth || 1, h = this.host.clientHeight || 1, c = this.cam;
      getRenderer().setSize(w, h);
      c.aspect = w / h; this.w = w; this.h = h; this.fit();
    },
    /* opt.box ve opt.look değişince yalnız kamerayı yeniler. */
    fit: function () {
      var w = this.w, h = this.h, o = this.opt, c = this.cam; c.updateProjectionMatrix();
      var top = Math.min(0.3, (o.top || 0) / h), bot = Math.min(0.26, (o.bottom || 0) / h), free = 1 - top - bot;
      var tan = Math.tan(c.fov * Math.PI / 360), d = Math.max(o.box.h / (2 * tan * free), o.box.w / (2 * tan * c.aspect));
      this.dist = d; c.clearViewOffset(); c.setViewOffset(w, h, 0, -(top - bot) / 2 * h, w, h);
    },
    frame: function (dt) {
      if (this.dead) return; var self = this; this.time += dt;
      var ended = [];
      this.tweens = this.tweens.filter(function (t) { t.t = Math.min(1, t.t + dt / t.d); t.f(t.e(t.t)); if (t.t >= 1) ended.push(t); return t.t < 1; });
      ended.forEach(function (t) { if (t.done) t.done(); });
      if (this.opt.tick) this.opt.tick(dt, this.time);
      var o = this.opt, dir = new T.Vector3().fromArray(o.dir).normalize(), look = new T.Vector3().fromArray(o.look);
      if (!calm && o.sway !== 0) dir.applyAxisAngle(new T.Vector3(0, 1, 0), this.pointer.x * (o.sway || 0.06));
      this.cam.position.copy(look).addScaledVector(dir, this.dist); this.cam.lookAt(look);
      if (this.shakeT > 0) { this.shakeT -= dt; this.cam.position.x += Math.sin(this.time * 70) * this.shakeT * 0.12; }
      INK.draw(getRenderer(), this.scene, this.cam, this.dist * 2);
      this.labels.forEach(function (l) {
        var v = (typeof l.at === "function" ? l.at() : l.at).clone().project(self.cam);
        l.x = (v.x + 1) / 2 * self.w; l.y = (1 - v.y) / 2 * self.h; if (!l.p) l.el.style.transform = "translate(-50%,-50%) translate(" + l.x.toFixed(1) + "px," + l.y.toFixed(1) + "px)";
      });
      var lead = this.labels.filter(function (l) { return l.p; }); if (lead.length) INK.labels(lead, this.w);
    },
    tween: function (d, f, done, ease) {
      this.tweens.push({ t: 0, d: calm ? Math.min(d, 0.01) : d, f: f, done: done, e: ease || function (x) { return 1 - Math.pow(1 - x, 3); } });
    },
    /* lead: etiket yana çekilir, parçaya çizgiyle bağlanır. */
    label: function (html, at, cls, tap, lead) {
      var el = document.createElement(tap ? "button" : "div"); el.className = "tag " + (cls || ""); el.innerHTML = html;
      if (tap) el.addEventListener("click", tap);
      this.layer.appendChild(el); var l = { el: el, d: el, at: at }; this.labels.push(l);
      if (lead) { if (!this.svg) this.layer.insertBefore(this.svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), this.layer.firstChild); this.svg.appendChild(l.p = document.createElementNS("http://www.w3.org/2000/svg", "path")); } return l;
    },
    clearLabels: function () { this.labels.forEach(function (l) { l.el.remove(); }); this.labels = []; },
    ray: function (ev) {
      var b = getRenderer().domElement.getBoundingClientRect(), rc = new T.Raycaster(); rc.layers.enable(1);
      rc.setFromCamera({ x: (ev.clientX - b.left) / b.width * 2 - 1, y: 1 - (ev.clientY - b.top) / b.height * 2 }, this.cam); return rc;
    },
    pick: function (ev) {
      var hit = this.ray(ev).intersectObjects(this.picks.map(function (p) { return p.obj; }), true)[0]; if (!hit) return null;
      for (var o = hit.object; o; o = o.parent) for (var i = 0; i < this.picks.length; i++) if (this.picks[i].obj === o) return this.picks[i].fn;
      return null;
    },
    /* Ölçüm: bir karede (gölge dahil) çizim çağrısı ve üçgen. */
    info: function () { var r = getRenderer().info; r.autoReset = false; r.reset(); this.frame(0); r.autoReset = true; return { calls: r.render.calls, triangles: r.render.triangles }; },
    shake: function () { if (!calm) this.shakeT = 0.4; },
    confetti: function (at) {
      if (calm) return; var self = this, g = new T.PlaneGeometry(0.09, 0.14), cs = [C.bar, C.amber, C.coral, C.ink, C.ok], a = [];
      for (var i = 0; i < 90; i++) {
        var m = new T.Mesh(g, new T.MeshBasicMaterial({ color: col(cs[i % 5]), side: T.DoubleSide })), an = Math.random() * 6.28, k = 1 + Math.random() * 2.6;
        m.position.copy(at); m.userData = { v: new T.Vector3(Math.cos(an) * k, 3 + Math.random() * 4, Math.sin(an) * k), r: Math.random() * 9 }; this.scene.add(m); a.push(m);
      }
      var p = 0;
      this.tween(2.4, function (t) {
        var dt = (t - p) * 2.4; p = t;
        a.forEach(function (m) { m.userData.v.y -= 8 * dt; m.position.addScaledVector(m.userData.v, dt); m.rotation.x += m.userData.r * dt; m.rotation.y += dt * 4; m.scale.setScalar(t > 0.8 ? (1 - t) * 5 : 1); });
      }, function () { a.forEach(function (m) { self.scene.remove(m); m.material.dispose(); }); g.dispose(); }, function (x) { return x; });
    },
    destroy: function () {
      this.dead = true; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.layer.remove();
      var el = getRenderer().domElement; el.style.cursor = "";
      el.removeEventListener("pointerdown", this.on.down); el.removeEventListener("pointermove", this.on.move);
      el.removeEventListener("pointerup", this.on.up); el.removeEventListener("pointercancel", this.on.cancel);
      this.scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(function (m) { m.dispose(); }); });
      el.remove();
    }
  };
  window.EP = { C: C, col: col, mat: mat, metal: mat, glow: glow, mesh: mesh, group: group, rbox: rbox, smooth: smooth, Stage: Stage, calm: calm };
})();
