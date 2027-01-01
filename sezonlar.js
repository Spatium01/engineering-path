/* Sezonlar: 1992'den bu yana her FRC oyunu. Yıl seçilir, o yılın parçası gerçek boyuyla ölçek çubuğunun yanında durur. Veri: sezon-veri.js */
(function () {
  "use strict";
  var TUR = [["", "Hepsi"], ["at", "Atma"], ["koy", "Yerleştirme"], ["ist", "İstifleme"], ["tir", "Tırmanma"], ["den", "Denge"]];
  /* iş türü → o işi öğreten ders */
  var DERSI = { at: ["m12l01", "Hız ve açı"], koy: ["m09l02", "Kademeli asansör"], ist: ["m03l02", "Devrilme"] };
  /* çubuk, parçanın boyuna en yakın yuvarlak ölçüdür */
  function cubuk(cm) { return [5, 10, 20, 50, 100].reduce(function (a, b) { return Math.abs(Math.log(b / cm)) < Math.abs(Math.log(a / cm)) ? b : a; }); }
  function yilOku(h, l) { var y = +String(h).replace("#", ""); return l.some(function (s) { return s.y === y; }) ? y : l[l.length - 1].y; }
  if (typeof module !== "undefined") { module.exports = { TUR: TUR, DERSI: DERSI, cubuk: cubuk, yilOku: yilOku }; return; }

  var L = window.SEZONLAR, kok = document.getElementById("sezon"), az = KAYIT.K.az || matchMedia("(prefers-reduced-motion:reduce)").matches, tur = "", s, no = 0, C;
  function e(ad, sinif, yazi) { var x = document.createElement(ad); if (sinif) x.className = sinif; if (yazi != null) x.textContent = yazi; return x; }
  function buyuk(t) { return t.charAt(0).toLocaleUpperCase("tr") + t.slice(1); }
  function dugme(yazi, f, sinif) { var d = e("button", sinif, yazi); d.type = "button"; d.onclick = f; return d; }
  kok.style.setProperty("--z", RENK.strategy[0]); kok.style.setProperty("--y", RENK.strategy[1]);
  var turler = e("div", "turler"), yillar = e("nav", "yillar"), sahne = e("div", "sahne"), cv = e("canvas"), olcek = e("p", "olcek"), secim = e("div", "secim"), yazi = e("section", "yazi");
  turler.setAttribute("role", "group"); turler.setAttribute("aria-label", "Oyunda ne yapılıyordu?"); yillar.setAttribute("aria-label", "Yıllar"); cv.setAttribute("aria-hidden", "true"); yazi.setAttribute("aria-live", "polite");
  TUR.forEach(function (t) { var d = dugme(t[1], function () { tur = t[0]; var l = L.filter(uyar); if (l.indexOf(s) < 0) git(l[l.length - 1].y); else isaretle(); }); d.dataset.t = t[0]; turler.append(d); });
  L.forEach(function (x) { var a = e("a", "", x.y); a.href = "#" + x.y; yillar.append(a); });
  sahne.append(cv, olcek, secim); kok.append(KAYIT.ust("sezonlar.html", "index.html"), turler, yillar, sahne, yazi);
  function uyar(x) { return !tur || x.t.indexOf(tur) >= 0; }
  function git(y) { history.replaceState(null, "", "#" + y); ac(); }
  function isaretle() {
    turler.querySelectorAll("button").forEach(function (d) { d.setAttribute("aria-pressed", d.dataset.t === tur); });
    yillar.querySelectorAll("a").forEach(function (a, i) { a.classList.toggle("sonuk", !uyar(L[i])); a.title = uyar(L[i]) ? "" : "Seçtiğin işe uymuyor; açarsan bütün yıllar görünür"; if (L[i] === s) { a.setAttribute("aria-current", "true"); yillar.scrollTo({ left: a.offsetLeft - yillar.offsetLeft - yillar.clientWidth / 2 + a.offsetWidth / 2, behavior: az ? "auto" : "smooth" }); } else a.removeAttribute("aria-current"); });
  }
  function satir(ad, metin) { var d = e("div"); d.append(e("dt", "", ad), e("dd", "", metin)); return d; }
  function ac() {
    var y = yilOku(location.hash, L); s = L.find(function (x) { return x.y === y; }); if (!uyar(s)) tur = ""; no = Math.max(0, s.p.findIndex(function (p) { return p.m; })); document.title = s.y + " " + s.ad + " · Engineering Path";
    var h = e("h1"), dl = e("dl"), d = DERSI[s.t.find(function (t) { return DERSI[t]; })]; h.append(e("small", "", s.y), s.ad);
    dl.append(satir("Maçta", s.is)); if (s.son) dl.append(satir("Maç sonunda", s.son)); dl.append(satir("Takımlar", s.kim)); if (s.oto) dl.append(satir("Otonom", s.oto));
    var k = e("p", "ogut"); k.append(e("b", "", "Tasarım notu"), s.ders); yazi.replaceChildren(h, k, dl); if (d) { var a = e("a", "dersi", "Dersi: " + d[1]); a.href = "ders.html#" + d[0]; yazi.append(a); }
    secim.replaceChildren.apply(secim, s.p.map(function (p, i) { var b = dugme("", function () { no = i; parca(); }); b.append(e("b", "", buyuk(p.ad)), e("span", "", p.cm ? String(p.cm).replace(".", ",") + " cm" : p.yaz || "ölçüsü kaynaklarda yok")); return b; }));
    isaretle(); parca();
  }
  function parca() { secim.querySelectorAll("button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === no); b.disabled = s.p.length < 2; }); var p = s.p[no]; sahne.classList.toggle("bos", !(C && p.m)); if (C) C.koy(p); }
  function cizici() {
    var T = window.THREE, r; if (!T) return null; try { r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); } catch (x) { return null; }
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 0.55; r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    var sc = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 0.1, 400), g = new T.Group(), gun = new T.DirectionalLight(0xffffff, 1.1), R = 1, aci = 0.5, tut = null, bekle = 0, cub;
    sc.environment = ISIK(r); gun.position.set(-3, 8, 6); sc.add(g, gun);
    function ciz() { bekle = 0; var w = sahne.clientWidth, h = cv.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; var D = R * 1.18 / Math.sin(Math.atan(Math.tan(0.2443) * Math.min(1, cam.aspect))); cam.position.set(0, D * 0.34, D * 0.94); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); g.rotation.y = aci; r.render(sc, cam);
      if (cub) olcek.style.setProperty("--b", cub / 10 * h / (2 * Math.tan(0.2443) * D) + "px"); }
    function iste() { if (!bekle) bekle = requestAnimationFrame(ciz); }
    cv.onpointerdown = function (o) { tut = [o.clientX, aci]; cv.setPointerCapture(o.pointerId); }; cv.onpointermove = function (o) { if (tut) { aci = tut[1] + (o.clientX - tut[0]) / 110; iste(); } }; cv.onpointerup = cv.onpointercancel = function () { tut = null; };
    addEventListener("resize", iste);
    return { koy: function (p) {
      g.children.slice().forEach(function (o) { g.remove(o); o.traverse(function (m) { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); }); olcek.textContent = ""; if (!p.m) return iste();
      var o = p.m === "*" ? new T.Mesh(new T.SphereGeometry(p.cm / 20, 48, 32), new T.MeshStandardMaterial({ color: new T.Color(p.r || 0xd9d5cf).convertSRGBToLinear(), roughness: 0.6 })) : SEZONPARCA.yap({ THREE: T }, p.m), k = new T.Box3().setFromObject(o), b = k.getSize(new T.Vector3()); if (p.r && p.m !== "*") o.traverse(function (x) { if (x.isMesh) { x.material = x.material.clone(); x.material.color.set(p.r).convertSRGBToLinear(); } });
      o.position.sub(k.getCenter(new T.Vector3())); g.add(o); R = b.length() / 2 * (p.m === "*" || /^top|algae/.test(p.m) ? 0.62 : 0.9); cub = cubuk(Math.max(b.x, b.y, b.z) * 10); olcek.textContent = cub + " cm"; aci = 0.5; iste(); } };
  }
  C = cizici(); addEventListener("hashchange", ac);
  addEventListener("keydown", function (o) { var y = o.key === "ArrowRight" ? 1 : o.key === "ArrowLeft" ? -1 : 0, l = L.filter(uyar), i = l.indexOf(s) + y; if (!y || o.altKey || o.ctrlKey || o.metaKey || !l[i]) return; o.preventDefault(); git(l[i].y); if (yillar.contains(document.activeElement)) yillar.querySelector("[aria-current]").focus({ preventScroll: true }); });
  ac();
})();
