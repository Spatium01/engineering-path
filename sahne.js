/* Sahne: renkli alanlar, köpükten kesilmiş yuvalar ve parçalar. Yerleşimi sayfadaki kutular verir:
   z=0 düzleminde 1 birim = 1 CSS pikseli, kamera tam tepeden bakar. Yalnız bir şey değişince çizer. */
window.SAHNE = (function () {
  "use strict";
  var T = THREE, cv = document.getElementById("sahne"), r, W = 1, H = 1, FOV = 16, ust = 0, pay = 0;
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" }); } catch (e) { document.documentElement.classList.add("duz"); return null; }
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.5; r.autoClear = false; r.sortObjects = true;
  r.shadowMap.enabled = !window.HAFIF; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  var sahne = new T.Scene(), kam = new T.PerspectiveCamera(FOV, 1, 10, 20000); kam.layers.enable(1); /* saydam yazı kaplamaları 1. katmanda */

  /* ===== Işık: stüdyo softbox'ları (yansıma) ve tek anahtar ışık ===== */
  sahne.environment = window.ISIK(r);
  var gunes = new T.DirectionalLight(0xffffff, 1.7); gunes.castShadow = true; gunes.shadow.mapSize.set(2048, 2048); gunes.shadow.radius = 5; gunes.shadow.normalBias = 0.6; sahne.add(gunes, gunes.target);

  /* ===== Yuva maskesi: parçanın tepeden silueti; R dar bulanık (kesim çizgisi), G geniş bulanık (gölge) ===== */
  var ORT = 0.72, orto = new T.OrthographicCamera(-ORT, ORT, ORT, -ORT, 0.1, 20), beyaz = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }), tamKare = new T.PlaneGeometry(2, 2);
  orto.position.z = 10;
  var ham = new T.WebGLRenderTarget(256, 256), ara = new T.WebGLRenderTarget(256, 256, { depthBuffer: false }), bulanik = new T.ShaderMaterial({
    uniforms: { t: { value: null }, y: { value: new T.Vector2() }, ilk: { value: 1 } }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: "uniform sampler2D t;uniform vec2 y;uniform float ilk;varying vec2 u;void main(){vec2 s=vec2(0.),w=vec2(0.);for(int i=-22;i<=22;i++){float f=float(i);vec2 k=vec2(exp(-f*f/14.),exp(-f*f/150.));vec4 c=texture2D(t,u+y*f/256.);s+=k*mix(c.rg,c.rr,ilk);w+=k;}gl_FragColor=vec4(s/w,0.,1.);}", depthTest: false
  }), bs = new T.Scene(), sc = new T.Scene(); bs.add(new T.Mesh(tamKare, bulanik)); sc.overrideMaterial = beyaz;
  function maske(o) {
    var rt = new T.WebGLRenderTarget(256, 256, { depthBuffer: false }), c = new T.Color(); r.getClearColor(c); r.setClearColor(0, 1);
    var kap = []; o.traverse(function (n) { if (n.userData.kaplama) { n.visible = false; kap.push(n); } }); /* düz yazı kaplamaları silüete girmez */
    sc.add(o); r.setRenderTarget(ham); r.clear(); r.render(sc, orto); sc.remove(o); kap.forEach(function (n) { n.visible = true; });
    [[ham, ara, 1, 0, 1], [ara, rt, 0, 1, 0]].forEach(function (p) { bulanik.uniforms.t.value = p[0].texture; bulanik.uniforms.y.value.set(p[2], p[3]); bulanik.uniforms.ilk.value = p[4]; r.setRenderTarget(p[1]); r.render(bs, orto); });
    r.setRenderTarget(null); r.setClearColor(c, 1); return rt.texture;
  }

  /* ===== Yuva: alt yüz (oyuğun dibi) parçadan önce, üst yüz (tepsi) parçadan sonra çizilir ===== */
  var VS = "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
  var ORTAK = "uniform sampler2D m;uniform vec3 c;uniform float yuk,oyuk,gor;varying vec2 u;float k(vec2 p){return smoothstep(.16,.24,texture2D(m,p).r);}float g(vec2 p){vec2 e=step(vec2(0.),p)*step(p,vec2(1.));return texture2D(m,p).g*e.x*e.y;}";
  var ALT = ORTAK + "void main(){vec2 L=vec2(-.028,.034);float ic=k(u),duv=1.-k(u+L*1.25),yum=1.-texture2D(m,u+L*.8).g*1.5;float a=mix(.52,.30,clamp(duv,0.,1.));a*=mix(1.,.8,clamp(yum,0.,1.));vec3 q=c*a;float s=g(u+vec2(-.02,.03)*(1.+yuk*3.))*.5;q*=1.-s*step(.001,yuk);gl_FragColor=vec4(q,ic*oyuk*gor);}";
  /* tepsi rengi yalnız oyuğun dar çevresinde; uzaktaki gölge siyah saydamdır, komşu oyukların üstünü boyamaz */
  var UST = ORTAK + "void main(){vec2 L=vec2(-.028,.034);float ic=k(u)*oyuk;float kenar=k(u-L*.32)*(1.-k(u));float s=g(u+vec2(-.035,.05)*(.35+yuk*2.2))*.46*clamp(yuk*2.5,0.,1.);vec2 e=step(vec2(0.),u)*step(u,vec2(1.));float ca=smoothstep(.015,.07,texture2D(m,u).r)*e.x*e.y;vec3 q=(c+kenar*oyuk*.10*(1.-c*.5))*(1.-s);float a=ca+(1.-ca)*s;gl_FragColor=vec4(q*ca/max(a,.001),a*(1.-ic)*gor);}";
  var kare = new T.PlaneGeometry(ORT * 2, ORT * 2), genis = new T.PlaneGeometry(ORT * 3, ORT * 3); (function (u) { for (var i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) - 0.5) * 1.5 + 0.5, (u.getY(i) - 0.5) * 1.5 + 0.5); })(genis.attributes.uv);

  var yuvalar = {}, alanlar = {}, kirli = true, golge = true;
  function lin(h) { var c = new T.Color(h); return new T.Vector3(c.r, c.g, c.b); }

  /* Parçayı kurar: tek geometri, ortalanmış, uzun kenarı 1 */
  function parca(ad) {
    var ic = new T.Group(); ic.add(window.PARCA[ad]()); ic.updateMatrixWorld(true);
    ic.traverse(function (o) { if (o.isMesh) o.layers.set(0); });
    var kutu = new T.Box3().setFromObject(ic), b = kutu.getSize(new T.Vector3()), m = kutu.getCenter(new T.Vector3()), k = 1 / Math.max(b.x, b.y);
    ic.scale.setScalar(k); ic.position.copy(m).multiplyScalar(-k); var g = new T.Group(); g.add(ic); var v = ic.children[0].userData; g.userData = { derin: b.z * k, ic: ic, adim: v.adim, cevap: v.cevap, sifir: v.sifir }; return g;
  }
  /* takımın robot modeli sıkıştırılmış veridir ve zaten tek parçadır; ötekiler az çizim çağrısı için birleştirilir */
  function topla(o) { var e = true; o.traverse(function (n) { if (n.isMesh) ['position', 'normal', 'uv', 'color'].forEach(function (k) { var a = n.geometry.attributes[k]; if (a && !(a.array instanceof Float32Array)) e = false; }); }); return e; }
  function yuva(ad, renk) {
    var y = yuvalar[ad]; if (y) return y;
    var kok = new T.Group(), p = parca(ad), t = maske(p); if (!p.userData.adim && topla(p)) Parts.bake(p.userData.ic); var u = { m: { value: t }, c: { value: lin(renk) }, yuk: { value: 0 }, oyuk: { value: 1 }, gor: { value: 1 } };
    function yz(f, s) { var o = new T.Mesh(s > 0 ? genis : kare, new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: f, transparent: s > 0, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, depthWrite: false, depthTest: s > 0, toneMapped: false })); o.renderOrder = s; return o; }
    var alt = yz(ALT, -5), ust = yz(UST, 5); kok.add(alt, ust, p); kok.visible = false; sahne.add(kok);
    return yuvalar[ad] = { ad: ad, kok: kok, p: p, u: u, k: null, h: null, yuk: 0, hyuk: 0, var_: 1, hvar: 1, gor: 1, hgor: 1, don: Math.random() * 6, derin: p.userData.derin, adim: p.userData.adim };
  }
  function alan(ad, renk) {
    var a = alanlar[ad]; if (a) return a;
    var o = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: { c: { value: lin(renk) } }, vertexShader: VS, fragmentShader: "uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}", depthTest: false, depthWrite: false, toneMapped: false })); o.renderOrder = -20; o.frustumCulled = false; sahne.add(o);
    return alanlar[ad] = { o: o, k: null, h: null };
  }

  var akis = window.AKICI(function () { boyut(); });
  function boyut() {
    W = document.documentElement.clientWidth; pay = document.documentElement.scrollHeight > innerHeight + 2 ? 140 : 0; H = innerHeight + pay * 2; r.setPixelRatio(akis.oran(W, H)); r.setSize(W, H, false); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    kam.aspect = W / H; var d = H / 2 / Math.tan(FOV * Math.PI / 360); kam.position.z = d; kam.near = d * 0.3; kam.far = d * 2; kam.updateProjectionMatrix();
    var s = Math.max(W, H) * 0.75, c = gunes.shadow.camera; gunes.userData.s = s; c.left = -s; c.right = s; c.top = s; c.bottom = -s; c.near = 1; c.far = s * 4; c.updateProjectionMatrix(); kay();
  }
  function kay() { var s = gunes.userData.s; ust = scrollY - pay; cv.style.transform = 'translateY(' + ust + 'px)'; var x = W / 2, y = -(ust + H / 2); kam.position.x = x; kam.position.y = y; gunes.position.set(x - s * 0.55, y + s * 0.75, s * 1.5); gunes.target.position.set(x, y, 0); golge = kirli = true; }
  r.setClearColor(window.KOYU ? 0x12110f : 0xf5f4f4, 1);

  function yak(a, b, k) { return a + (b - a) * k; }
  var son = 0, sakin = function () { return EP.calm; };
  function kare_(t) {
    requestAnimationFrame(kare_); if (!akis.gec(t)) return; var dt = Math.min(0.05, (t - son) / 1000 || 0); son = t; var k = sakin() ? 1 : 1 - Math.exp(-dt * 7.5), oyn = kirli, y, a, i, q, n;
    for (n in alanlar) { a = alanlar[n]; if (!a.h) continue; if (!a.k) a.k = a.h.slice(); for (i = 0; i < 4; i++) { q = yak(a.k[i], a.h[i], k); if (Math.abs(q - a.h[i]) < 0.3) q = a.h[i]; if (q !== a.k[i]) oyn = true; a.k[i] = q; } a.o.position.set(a.k[0] + a.k[2] / 2, -a.k[1] - a.k[3] / 2, 0); a.o.scale.set(a.k[2], a.k[3], 1); a.o.renderOrder = -20 + (a.ust || 0); }
    for (n in yuvalar) {
      y = yuvalar[n]; if (!y.h) continue; if (!y.k) y.k = y.h.slice();
      for (i = 0; i < 3; i++) { q = yak(y.k[i], y.h[i], k); if (Math.abs(q - y.h[i]) < 0.2) q = y.h[i]; if (q !== y.k[i]) oyn = golge = true; y.k[i] = q; }
      q = yak(y.yuk, y.hyuk, k * 0.8); if (Math.abs(q - y.hyuk) < 0.002) q = y.hyuk; if (q !== y.yuk) oyn = golge = true; y.yuk = q;
      q = yak(y.var_, y.hvar, k); if (Math.abs(q - y.hvar) < 0.004) q = y.hvar; if (q !== y.var_) oyn = golge = true; y.var_ = q;
      q = yak(y.gor, y.hgor, sakin() ? 1 : 1 - Math.exp(-dt * (y.hgor ? 9 : 16))); if (Math.abs(q - y.hgor) < 0.01) q = y.hgor; if (q !== y.gor) oyn = golge = true; y.gor = y.u.gor.value = q;
      var gor = q > 0 && y.k[0] > -y.k[2] && y.k[0] < W + y.k[2] && y.k[1] > ust - y.k[2] && y.k[1] < ust + H + y.k[2]; if (y.kok.visible !== (gor && y.k[2] > 1)) { y.kok.visible = gor && y.k[2] > 1; oyn = golge = true; } if (!y.kok.visible) continue;
      y.kok.position.set(y.k[0], -y.k[1], 0); y.kok.scale.setScalar(y.k[2]); y.u.yuk.value = y.yuk * y.var_; y.p.visible = y.var_ * q > 0.01; y.p.scale.setScalar(Math.max(0.001, y.var_ * q));
      /* yuk 0: yarısı yuvada; 1: tamamı havada, salınır */
      if (y.yuk > 0.02 && !sakin() && y.p.visible) { y.don += dt; oyn = golge = true; }
      var s = Math.min(1, y.yuk * 1.6); y.p.position.z = -y.derin * 0.12 + y.yuk * (y.derin * 0.5 + 0.2) + Math.sin(y.don * 1.3) * 0.012 * s; y.p.rotation.set(Math.sin(y.don * 0.62) * 0.26 * s, Math.sin(y.don * 0.8 + 1) * 0.38 * s, Math.sin(y.don * 0.45) * 0.05 * s);
      if (y.adim && y.adim(dt)) oyn = golge = true;
    }
    if (!oyn) return; kirli = false; if (golge) { r.shadowMap.needsUpdate = true; golge = false; } r.clear(); r.render(sahne, kam);
  }
  cv.addEventListener("webglcontextrestored", function () { location.reload(); }); /* pişmiş dokular da gider, baştan kurulsun */
  addEventListener("scroll", kay, { passive: true }); boyut(); requestAnimationFrame(kare_);
  return { yuva: yuva, alan: alan, yuvalar: yuvalar, alanlar: alanlar, boyut: boyut, kay: kay, boya: function () { kirli = golge = true; }, r: r };
})();
