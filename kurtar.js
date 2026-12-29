/* Tek hamlede kurtar, ilk senaryo (rampa). Oyuncu tek şeyi değiştirir, robot aynı rampayı yeniden dener.
   Sadeleştirilmiş model: 4 Falcon 500 (robotun kendi motoru), 40 A sınır (tork, motorun hız eğrisi bu sınırın altına inene kadar sabit), tork = 4,69/257 N·m/A; 4 inç teker, 15 derece rampa; sürtünme ve dişli kaybı yok. */
(function () {
  "use strict";
  var G = 9.81, ACI = 15 * Math.PI / 180, TEKER = 0.0508, TORK = 4 * 40 * 4.69 / 257, BOS = 6380 * 2 * Math.PI / 60 * TEKER, DINGIL = 0.275, RAMPA = 1.5, BAS = -0.75, $ = function (i) { return document.getElementById(i); };
  function kuvvet(h) { var oran = h === "disli" ? 6.75 : 1, kg = h === "hafif" ? 53 : 63; return { iten: TORK * oran / TEKER, gerek: kg * G * Math.sin(ACI), kg: kg, hiz: BOS / oran }; }
  function egim(x) { return x > 0 && x < RAMPA ? 1 : 0; }
  function yer(x) { return Math.max(0, Math.min(x, RAMPA)) * Math.tan(ACI); }
  /* Bir adım: x metre (0 = rampanın dibi), v m/s. Çıkamazsa sürücü gazı bırakır, robot geri iner. */
  function ilerle(d, k, dt) {
    var yuk = k.gerek * (egim(d.x + DINGIL) + egim(d.x - DINGIL)) / 2;
    if (d.hal === "gaz") { d.v += (k.iten * Math.min(1, 257 / 40 * (1 - d.v / k.hiz)) - yuk) / k.kg * dt; if (d.v < 0) d.hal = "geri"; if (d.x > RAMPA + 0.3) d.hal = "dur"; }
    else { if (d.hal === "geri") d.v -= yuk / k.kg * dt; if (d.hal === "dur" || !yuk) { d.v *= Math.exp(-7 * dt); if (Math.abs(d.v) < 0.02) { d.v = 0; d.hal = d.x > RAMPA ? "cikti" : "kaldi"; } } }
    d.x += d.v * dt * (egim(d.x) ? Math.cos(ACI) : 1); return d; /* v eğim boyunca, x yatay */
  }
  function dene(h) { var k = kuvvet(h), d = { x: BAS, v: 0, hal: "gaz" }, i; for (i = 0; i < 6000 && d.hal !== "cikti" && d.hal !== "kaldi"; i++) ilerle(d, k, 1 / 240); return d; }

  var T = THREE, Q = Parts, B = 4, k = kuvvet(), d = { x: BAS, v: 0, hal: "bekle" }, secim = null, don = 0, bekle = 0.9, cv = $("rampa"), r = null, K = KAYIT.K;
  var SOZ = {
    "": ["Çıkamadı", "Motorlar var gücüyle döndürüyor ama itiş, rampanın istediğinin yarısı bile değil."],
    aku: ["Hiçbir şey değişmedi", "Motor başına akım 40 A ile sınırlı. Akü dolu da olsa tork değişmez."],
    hafif: ["Yine çıkamadı", "Rampanın istediği 135 N’a indi ama iten kuvvet hâlâ 57 N."],
    disli: ["Kurtardın!", "Teker 6,75 kat yavaş döner ama 6,75 kat güçlü iter: 388 N."]
  };
  function goster() {
    var en = Math.max(k.iten, k.gerek, 200); $("iten").textContent = Math.round(k.iten) + " N"; $("gerek").textContent = Math.round(k.gerek) + " N";
    $("itenc").style.transform = "scaleX(" + k.iten / en + ")"; $("gerekc").style.transform = "scaleX(" + k.gerek / en + ")"; $("itenc").className = k.iten > k.gerek ? "yeter" : "";
  }
  function dugmeler(kapali) { document.querySelectorAll("[data-h]").forEach(function (b) { b.disabled = kapali; b.setAttribute("aria-pressed", b.dataset.h === secim); }); }
  function bitti() {
    var s = SOZ[secim || ""], b = document.createElement("strong"), p = document.createElement("p"), a; b.textContent = s[0]; p.textContent = s[1]; $("sonuc").replaceChildren(b, p); dugmeler(d.hal === "cikti");
    if (d.hal !== "cikti") return; var yeni = !K.ders.m02k1; if (yeni) K.xp += 10; K.ders.m02k1 = 1; KAYIT.gunSay(); KAYIT.yaz();
    a = document.createElement("a"); a.className = "dugme"; a.href = "index.html#bitti/m02k1" + (yeni ? "/yeni" : ""); a.textContent = "Devam et"; $("sonuc").append(a); a.focus({ preventScroll: true }); a.scrollIntoView({ block: "nearest", behavior: EP.calm ? "auto" : "smooth" });
  }
  document.querySelectorAll("[data-h]").forEach(function (b) { b.onclick = function () { secim = b.dataset.h; k = kuvvet(secim); d = { x: BAS, v: 0, hal: "bekle" }; bekle = 0.6; $("sonuc").textContent = ""; goster(); dugmeler(true); if (!r || EP.calm) { d = dene(secim); bitti(); } }; });
  goster(); try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { d = dene(); bitti(); return; } /* WebGL yoksa yalnız sayılar */
  dugmeler(true); if (EP.calm) { d = dene(); bitti(); }

  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.52; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  var sahne = new T.Scene(), kam = new T.PerspectiveCamera(20, 1, 1, 200), gun = new T.DirectionalLight(0xffffff, 1.7), robot = ROBOT.robot(), kok = new T.Group(); sahne.environment = ISIK(r); kam.layers.enable(1);
  gun.position.set(-5, 12, 9); gun.target.position.set(3, 1, 0); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); gun.shadow.radius = 4; gun.shadow.normalBias = 0.02; var c = gun.shadow.camera; c.left = -9; c.right = 9; c.top = 9; c.bottom = -9; c.far = 40; sahne.add(gun, gun.target); kok.add(robot); sahne.add(kok);
  /* rampa ve yer: zeminle aynı kırmızının koyuları */
  var s = new T.Shape(), h = yer(RAMPA) * B, x1 = RAMPA * B, u = 30, g; s.moveTo(-30, 0); s.lineTo(0, 0); s.lineTo(x1, h); s.lineTo(x1 + u, h); s.lineTo(x1 + u, -20); s.lineTo(-30, -20); s.closePath();
  g = new T.ExtrudeGeometry(s, { depth: 5.2, bevelEnabled: false }); g.translate(0, 0, -2.6); var yerM = new T.MeshStandardMaterial({ color: EP.col("#6b1d18"), roughness: 0.85, envMapIntensity: 0.5 }), ust = new T.Mesh(g, yerM); ust.receiveShadow = true; sahne.add(ust);
  s = new T.Shape(); s.moveTo(0, 0.005); s.lineTo(x1, h + 0.005); s.lineTo(x1, h - 0.16); s.lineTo(0.5, -0.03); s.closePath(); g = new T.ExtrudeGeometry(s, { depth: 5.24, bevelEnabled: false }); g.translate(0, 0, -2.62);
  var levha = new T.Mesh(g, new T.MeshStandardMaterial({ color: EP.col("#c9c2c0"), roughness: 0.6, metalness: 0.2 })); levha.receiveShadow = true; sahne.add(levha); /* rampa levhası */
  /* kamera robotu yandan izler; rampanın iki ucu da görünür kalsın diye biraz öne bakar */
  var bak = new T.Vector3(BAS * B + 1.5, 1.5, 0), uzak = 30, yon = new T.Vector3(-0.16, 0.24, 1).normalize();
  function boyut() { var w = cv.clientWidth, y = cv.clientHeight, tn = Math.tan(10 * Math.PI / 180); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(w, y, false); kam.aspect = w / y; uzak = Math.max(4.1 / tn / kam.aspect, 2.4 / tn); kam.updateProjectionMatrix(); }
  addEventListener("resize", boyut); boyut();
  var son = 0; (function kare(t) {
    requestAnimationFrame(kare); var dt = Math.min(0.05, (t - son) / 1000 || 0), p; son = t;
    if (d.hal === "bekle" && (bekle -= dt) < 0) d.hal = "gaz";
    if (d.hal === "gaz" || d.hal === "geri" || d.hal === "dur") { for (var i = 0; i < 4 && d.hal !== "cikti" && d.hal !== "kaldi"; i++) { p = d.x; ilerle(d, k, dt / 4); don += (d.x - p) / TEKER; } if (d.hal === "cikti" || d.hal === "kaldi") bitti(); }
    var on = yer(d.x + DINGIL), arka = yer(d.x - DINGIL); kok.position.set(d.x * B, (on + arka) / 2 * B, 0); kok.rotation.z = Math.atan2(on - arka, 2 * DINGIL);
    robot.userData.mods.forEach(function (m) { m = m.userData || m; m.steer.rotation.y = 0; m.wheel.rotation.z = -don; }); bak.x += (kok.position.x + 1.5 - bak.x) * (EP.calm ? 1 : 1 - Math.exp(-dt * 4)); bak.y += (kok.position.y + 1.4 - bak.y) * (EP.calm ? 1 : 1 - Math.exp(-dt * 4)); kam.position.copy(yon).multiplyScalar(uzak).add(bak); kam.lookAt(bak); r.render(sahne, kam);
  })(0);
})();
