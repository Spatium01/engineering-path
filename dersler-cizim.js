/* 10 dersin çizimi: gerçek yüzeyler, stüdyo ışığı, zeminde yumuşak gölge; arka plan sayfanın oda rengidir.
   Katman 0 parçalar, 1 saydamlar, 2 etiketler (en üste basılır), 3 ince çizgiler. */
window.CIZ = (function () {
  "use strict";
  var T = THREE, boy = new T.Vector2();
  function kur(r, s) {
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.5; r.shadowMap.enabled = !window.HAFIF; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; s.environment = ISIK(r);
    var g = new T.DirectionalLight(0xffffff, 1.75), c = g.shadow.camera, z = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: 0.3 })); g.castShadow = true; g.shadow.mapSize.set(2048, 2048); g.shadow.radius = 5; g.shadow.normalBias = 0.03; c.left = c.bottom = -8; c.right = c.top = 8; c.near = 1; c.far = 40; g.position.set(-5, 13, 8);
    z.rotation.x = -Math.PI / 2; z.position.y = -0.01; z.receiveShadow = true; z.renderOrder = -1; s.add(g, g.target, z);
  }
  function ciz(r, s, k, x, y, w, h, o) { /* sahnenin sol, alt sınırı ve boyu (css px); gerisi boş kalır; o.golge / o.cizgi false: o geçiş atlanır */
    r.setScissorTest(false); r.setClearColor(0, 0); r.clear(); r.setScissor(x, y, w || 1e4, h || 1e4); r.setScissorTest(true); r.autoClear = false; r.shadowMap.needsUpdate = !o || o.golge; k.layers.set(0); k.layers.enable(1); r.render(s, k);
    r.getDrawingBufferSize(boy); k.layers.set(3); /* WebGL çizgisi 1 pikseldir: 2 x 2 kaydırıp basınca kalınlaşır */
    if (!o || o.cizgi) for (var i = 0, m = k.projectionMatrix.elements, a = m[8], b = m[9]; i < 4; i++) { m[8] = a + (i & 1) * 2 / boy.x; m[9] = b + (i >> 1) * 2 / boy.y; r.render(s, k); if (i === 3) { m[8] = a; m[9] = b; } }
    k.layers.set(2); r.render(s, k); r.autoClear = true;
  }
  return { kur: kur, ciz: ciz };
})();
