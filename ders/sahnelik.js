/* Derslerin sahnesi: tek tuval, tek kamera. Nesne sayfadaki .bosluk kutusunun ortasında durur; eski sahne bir yandan çıkar, yenisi öbür yandan girer.
   FRC.scene(id, kur) sahnesinin verdiği api: states, enter, update, set, hud (yazı) ve isteğe bağlı olc (sayılar), parca (seçilebilen parçalar), tutamak (sürüklenen parçalar). */
window.SAHNELIK = (function () {
  "use strict";
  var FRC = window.FRC, T = window.THREE, K = FRC.K, kok = document.documentElement, az = EP.calm;
  var Sahne = { goster: function () {}, ayar: function () {}, olc: function () {}, deger: function () { return null; }, temizle: function () {}, olcum: function () {}, tutuldu: function () {}, secildi: null, vurgula: function () {}, oku: function () { return {}; }, an: function () { return 0; }, oynat: function () { return false; }, taban: function () { return null; } };
  (function () {
    var tuval = document.getElementById("stage"), r; if (!T || !K) return kok.classList.add("duz");
    try { r = new T.WebGLRenderer({ canvas: tuval, alpha: true, antialias: true, powerPreference: "high-performance" }); } catch (e) { return kok.classList.add("duz"); }
    var akis = window.AKICI(function () { boyut(); }), tek = false, cizgi = false;
    var sahne = new T.Scene(), kam = new T.PerspectiveCamera(38, 1, 0.3, 400), dunya = new T.Group(); CIZ.kur(r, sahne); sahne.add(dunya);
    /* etiketler() tüm dünya matrislerini çizimden hemen önce bir kez kuruyor.
       Çizgi ve yazı geçişleri de aynı matrisleri kullanabilir. */
    sahne.autoUpdate = false;
    var simdi = null, hepsiS = [], P = new T.Vector3(6.5, 4.6, 8.5), B = new T.Vector3(0, 1.1, 0), hP = P.clone(), hB = B.clone(), fov = 38, hFov = 38, W = 1, H = 1;
    var don = 0, egim = 0, hDon = 0, hEgim = 0, px = 0, py = 0, tut = null, onceki = 0, yon = 1, k0 = null, k1 = null, olc = 0, bak = 0, S = { d: 1, x: 0, y: 0 }, hS = { d: 1, x: 0, y: 0 };
    var kur = new T.Spherical(), fark = new T.Vector3(), sag = new T.Vector3(), v = new T.Vector3();
    function boyut() { bekleyen = true; W = innerWidth; H = innerHeight; r.setPixelRatio(akis.oran(W, H)); r.setSize(W, H, false); kam.aspect = W / H; olc = 0.6; bak = 3; k0 = null; }
    function kutu() { /* boş alan: listede etkin kapının üst bölümü, adımda .bosluk */
      var a = document.querySelector(".bosluk"); if (!a) return; a = a.getBoundingClientRect(); k1 = { x: a.left, y: a.top, w: Math.max(40, a.width), h: Math.max(40, a.height) }; if (!k0 || az) k0 = Object.assign({}, k1);
    }
    /* nesne boş alanı doldursun: parçaların ekrandaki sınırı ölçülür, uzaklık ve orta nokta ona göre ayarlanır; bilerek yakından çekilmiş sahneler yakın kalır */
    var PAY = { swerve: 1.1, tank: 1.12, gyro: 1.06 }; /* gezen robot için pay (üç kez uygulanır, sonuncusu kalır) */
    /* dar ekranda geniş zemin levhası yandan taşabilir, üstündekiler büyür; en çok YAKIN kat. Levhanın kendisi önemliyse sahne UZAK listesinde. */
    var YAKIN = 1.35, UZAK = ["rota", "yaris", "surus", "odometri", "tekerlek", "teshis", "kalkis", "atis", "s_kural", "itis", "mil", "toplayici", "kayit"], kutu3 = new T.Box3();
    function zemin(o) { kutu3.setFromObject(o); var m = kutu3.min, M = kutu3.max; return M.y - m.y < 0.45 && (M.x - m.x) * (M.z - m.z) > 6 && m.y < 0.3; }
    function sigdir() { if (!simdi || !k1) return; var eski = K.clamp(Math.max(1.06 / (k1.w / H), 0.86 / (k1.h / H)), 0.8, 7), d = eski, n, x0, x1, y0, y1, u0, u1, dar = W < 700 && W < H && UZAK.indexOf(simdi.id) < 0, z, tn = Math.tan(hFov * Math.PI / 360), c = new T.Vector3(), g = new T.Matrix4(), t = new T.Matrix4(), yr = simdi.root.position.clone(), i;
      simdi.root.position.set(0, 0, 0); simdi.root.updateMatrixWorld(true);
      for (n = 0; n < 3; n++) { x0 = y0 = u0 = 1e9; x1 = y1 = u1 = -1e9; c.copy(hP).sub(hB).multiplyScalar(d).add(hB); g.lookAt(c, hB, T.Object3D.DefaultUp); g.setPosition(c); g.invert();
        simdi.root.traverseVisible(function (o) { if (!o.isMesh || o.material.type === "ShadowMaterial") return; var q = o.geometry; if (!q.boundingBox) q.computeBoundingBox(); z = dar && zemin(o); t.multiplyMatrices(g, o.matrixWorld);
          for (i = 0; i < 8; i++) { v.set(i & 1 ? q.boundingBox.min.x : q.boundingBox.max.x, i & 2 ? q.boundingBox.min.y : q.boundingBox.max.y, i & 4 ? q.boundingBox.min.z : q.boundingBox.max.z).applyMatrix4(t); if (v.z > -0.2) { x0 = -1e4; continue; } var a = v.x / -v.z / tn * H / 2, b = v.y / -v.z / tn * H / 2; x0 = Math.min(x0, a); x1 = Math.max(x1, a); if (!z) { u0 = Math.min(u0, a); u1 = Math.max(u1, a); } y0 = Math.min(y0, b); y1 = Math.max(y1, b); } });
        if (!(x1 > x0) || x0 <= -1e4) { d = eski * 9; break; } if (dar && u1 > u0) { z = Math.max(0, (x1 - x0) / YAKIN - (u1 - u0)) / 2; x0 = Math.max(x0, u0 - z); x1 = Math.min(x1, u1 + z); } d = Math.max(0.3, d * (PAY[simdi.id] || 1) * Math.max((x1 - x0) / (k1.w * 0.94), (y1 - y0) / (k1.h * 0.9))); }
      simdi.root.position.copy(yr); if (d > eski * 2.4) hS = { d: eski, x: 0, y: 0 }; else hS = { d: d, x: (x0 + x1) / 2, y: (y0 + y1) / 2 }; }
    function nisan() { var st = simdi && simdi.api.states, s = st && (st[simdi.durum] || st.default || st[Object.keys(st)[0]]) || { cam: [6.5, 4.6, 8.5], look: [0, 1.1, 0] }; hP.fromArray(s.cam); hB.fromArray(s.look); hFov = s.fov || 38; }
    Sahne.kur = function (id) { var e = FRC.scenes[id]; if (!e || e.api) return e;
      e.root = new T.Group(); e.root.visible = false; e.yol = 1; e.t = 0; dunya.add(e.root); hepsiS.push(e);
      try { e.api = e.build({ THREE: T, K: K, C: FRC.C, root: e.root, hud: function (h) { if (simdi === e) Sahne.olcum(h); }, kadraj: function () { if (simdi === e) nisan(); }, reduce: az, camera: kam }) || {}; } catch (x) { console.error("Sahne kurulamadı: " + id, x); e.api = {}; e.failed = true; } return e; };
    Sahne.goster = function (id, durum, y, kal) { bekleyen = true; var e = Sahne.kur(id); yon = y || 1; olc = 0.6; kutu(); if (!e) return; hDon = hEgim = 0;
      if (simdi !== e) { if (simdi) { simdi.giden = true; simdi.yon = yon; } e.giden = false; e.root.visible = true; e.yol = simdi ? 1 : 0.4; e.yon = yon; e.id = id; simdi = e; e.durum = durum; nisan(); P.copy(hP); B.copy(hB); fov = hFov; S.yeni = 1; }
      kal = kal && simdi === e && !S.yeni && e.durum === durum; /* kal: çözülmüş model olduğu gibi durur */ e.durum = durum; try { if (e.api.enter && !kal) e.api.enter(durum, {}); if (e.api.hud) Sahne.olcum(e.api.hud(durum) || ""); } catch (x) { console.error("enter: " + id, x); } nisan(); bak = 3; sigdir(); if (S.yeni) S = Object.assign({}, hS); };
    Sahne.ayar = function (a, d) { bekleyen = true; if (simdi && simdi.api.set) try { simdi.api.set(a, d, simdi.durum); } catch (x) { console.error(x); } };
    /* nesneye dokunma: api.tutamak parçası sürüklenir, api.parca parçası seçilir; boş yerden sürüklemek kamerayı döndürür */
    var isin = new T.Raycaster(), fare = new T.Vector2();
    function vur(e, l) { fare.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); isin.setFromCamera(fare, kam); isin.layers.enableAll(); var h = isin.intersectObjects(l.map(function (x) { return x[1]; }), true), i, o, k;
      for (i = 0; i < h.length; i++) { if (!h[i].object.isMesh) continue; for (o = h[i].object; o && o.visible; o = o.parent); if (o) continue; /* ışın gizli grupları da vurur */ for (o = h[i].object; o; o = o.parent) for (k = 0; k < l.length; k++) if (l[k][1] === o) return l[k][0]; } return null; }
    function tutamaklar() { var a = simdi && simdi.api.tutamak; if (typeof a === "function") a = a(simdi.durum); return (a || []).filter(function (t) { return t.o && t.o.visible !== false; }); }
    function parcalar() { var p = simdi && simdi.api.parca || {}; return [].concat.apply([], Object.keys(p).map(function (k) { return [].concat(p[k]).map(function (o) { return [k, o]; }); })); } /* bir ad birden çok nesne olabilir */
    tuval.addEventListener("pointerdown", function (e) { var t = tutamaklar(), k = t.length ? vur(e, t.map(function (x) { return [x, x.o]; })) : null; tuval.setPointerCapture(e.pointerId); document.activeElement && document.activeElement.blur();
      tut = { x: e.clientX, y: e.clientY, d: hDon, e: hEgim, k: k, v: k ? k.oku() : 0, az: 0 }; if (k && k.tut) k.tut(true); });
    addEventListener("pointermove", function (e) { px = e.clientX / W - 0.5; py = e.clientY / H - 0.5; if (!tut) { if (e.target === tuval) { var t = tutamaklar(); tuval.style.cursor = t.length && vur(e, t.map(function (x) { return [x, x.o]; })) ? "grab" : Sahne.secildi && vur(e, parcalar()) ? "pointer" : ""; } return; }
      var dx = e.clientX - tut.x, dy = e.clientY - tut.y; if (Math.abs(dx) + Math.abs(dy) > 6) tut.az = 1;
      if (tut.k) { tuval.style.cursor = "grabbing"; var t2 = tut.k, v2 = tut.v + (t2.eksen === "y" ? -dy : dx) * t2.adim; v2 = K.clamp(t2.kat ? Math.round(v2 / t2.kat) * t2.kat : v2, t2.min, t2.max); Sahne.ayar(t2.id, v2); Sahne.tutuldu(t2.id, v2); return; }
      hDon = K.clamp(tut.d - dx * 0.005, -1.1, 1.1); hEgim = K.clamp(tut.e + dy * 0.004, -0.5, 0.7); });
    ["pointerup", "pointercancel"].forEach(function (a) { tuval.addEventListener(a, function (e) { if (tut && tut.k && tut.k.tut) tut.k.tut(false); if (tut && !tut.az && a === "pointerup" && Sahne.secildi) { var l = parcalar(), yan = []; (e.pointerType === "touch" ? [8, 15, 22] : [12]).forEach(function (R) { for (var i = 0; i < 8; i++) yan.push(vur({ clientX: e.clientX + R * Math.cos(i * Math.PI / 4), clientY: e.clientY + R * Math.sin(i * Math.PI / 4) }, l)); }); Sahne.secildi(vur(e, l), yan, vur(e, [[1, simdi.root]])); } /* yan: parmak payı, küçük parça kaçmasın */ tut = null; tuval.style.cursor = ""; }); });
    Sahne.oku = function () { var o = {}; tutamaklar().forEach(function (t) { o[t.id] = t.oku(); }); return o; };
    /* sahnenin saati; oynat: hamleleri aynı aralıklarla verip sahneyi çizmeden t saniyeye getirir (hamleler arası en çok 12, toplam en çok 60 sn) */
    Sahne.an = function () { return simdi ? simdi.t : 0; };
    Sahne.oynat = function (iz, t) { var e = simdi, top = 0, ara = iz.map(function (x, i) { return Math.min(12, Math.max(0, (x[2] || 0) - (i ? iz[i - 1][2] || 0 : 0))); }), son = Math.max(0, t - (iz.length ? iz[iz.length - 1][2] || 0 : 0)), tum = ara.reduce(function (a, b) { return a + b; }, son);
      ara = ara.map(function (x) { if (tum <= 58) return x; var y = Math.min(x, 0.5); tum -= x - y; return y; }); /* uzun uğraşta eski denemeler kısa geçer, son hamleler tam sürer */ function git(sn) { if ((top += sn) > 60) return false; for (var n = Math.round(sn * 60); n-- > 0;) { e.t += 1 / 60; if (e.api.update) e.api.update(e.t, 1 / 60, e.durum); } return true; }
      try { return iz.every(function (x, i) { var ok = git(ara[i]); Sahne.ayar(x[0], x[1]); return ok; }) && git(son); } catch (x) { console.error("oynat: sahne durdu", x); return false; } };
    /* bir durumun el değmemiş ölçüleri; ardından goster çağrılmalı */
    Sahne.taban = function (id, durum) { var e = Sahne.kur(id), l; try { e.api.enter(durum, {}); l = e.api.olc(durum); return l && l.length ? JSON.stringify(l) : null; } catch (x) { return null; } };
    Sahne.parcalar = function () { return Object.keys(simdi && simdi.api.parca || {}); };
    /* parçayı renge boyar; paylaşılan malzemeye dokunmaz */
    Sahne.vurgula = function (ad, renk) { bekleyen = true; var p = simdi && simdi.api.parca && simdi.api.parca[ad]; if (!p) return; [].concat(p).forEach(function (n) { n.traverse(function (o) { if (!o.isMesh || !o.material.color || o.userData.asil) return; o.userData.asil = o.material; o.material = o.material.clone(); o.material.vertexColors = false; o.material.color.copy(K.col(renk)); boyali.push(o); }); }); };
    Sahne.temizle = function () { bekleyen = true; boyali.forEach(function (o) { o.material.dispose(); o.material = o.userData.asil; o.userData.asil = null; }); boyali = []; }; var boyali = [];

    /* Bu iki düzenekte hareketi giriş mili belirliyor. Tam duruşta da
       süre, fizik ve hedef denetimi çalışır. Yalnız aynı resmi yeniden çizme. */
    var sonAci, sonKamera = new T.Matrix4(), sonMercek = new T.Matrix4(), bekleyen = true;
    function degisti(m, once) {
      for (var i = 0; i < 16; i++) if (Math.abs(m.elements[i] - once.elements[i]) > 1e-7) return true;
      return false;
    }
    function adim(dt) {
      if (olc > 0) { olc -= dt; kutu(); if (bak && olc < bak * 0.18) { bak--; sigdir(); } } if (!k0) return; for (var m in hS) S[m] = K.damp(S[m], hS[m], az ? 60 : 4, dt);
      var f = az ? 60 : 7, i, e, s; for (s in k0) k0[s] = K.damp(k0[s], k1[s], f, dt);
      P.lerp(hP, 1 - Math.exp(-3.4 * dt * (az ? 20 : 1))); B.lerp(hB, 1 - Math.exp(-3.4 * dt * (az ? 20 : 1))); fov = K.damp(fov, hFov, 3.4, dt);
      don = K.damp(don, hDon + (az ? 0 : px * -0.07), 6, dt); egim = K.damp(egim, hEgim + (az ? 0 : py * 0.04), 6, dt);
      fark.subVectors(P, B); kur.setFromVector3(fark); kur.theta += don; kur.phi = K.clamp(kur.phi - egim, 0.12, 1.5); fark.setFromSpherical(kur);
      kam.position.copy(B).addScaledVector(fark, S.d); kam.lookAt(B); kam.fov = fov;
      kam.setViewOffset(W, H, W / 2 - (k0.x + k0.w / 2) + S.x, H / 2 - (k0.y + k0.h / 2) - S.y, W, H); kam.updateMatrixWorld(); sag.setFromMatrixColumn(kam.matrixWorld, 0);
      var yari = kam.position.distanceTo(B) * Math.tan(fov * Math.PI / 360) * kam.aspect * 2.1;
      for (i = 0; i < hepsiS.length; i++) { e = hepsiS[i]; if (!e.root.visible) continue;
        e.yol = az ? +!!e.giden : K.damp(e.yol, e.giden ? 1 : 0, e.giden ? 6 : 5, dt); /* giden bir yandan çıkar, gelen öbür yandan girer */
        e.root.position.copy(sag).multiplyScalar((e.giden ? -1 : 1) * e.yon * e.yol * yari); 
        if (e.giden && e.yol > 0.93) { e.root.visible = false; if (e.api.exit) try { e.api.exit(); } catch (x) { /* sahne zaten kapandı */ } continue; }
        if (e === simdi && !e.broken) { e.t += dt; try { if (e.api.update) e.api.update(e.t, dt, e.durum); Sahne.olc(); } catch (x) { e.broken = true; console.error("update: sahne durdu", x); } } }
      tek = !tek;
      var golge = tek;
      if (simdi && !simdi.broken && !simdi.failed && (simdi.id === "disli" || simdi.id === "sanziman" && simdi.durum === "don") &&
          olc <= 0 && simdi.yol < 1e-6 && !hepsiS.some(function (x) { return x.giden && x.root.visible; })) {
        var aci = simdi.api.tutamak[0].oku();
        if (aci !== sonAci) bekleyen = true;
        sonAci = aci;
        if (!bekleyen && !degisti(kam.matrixWorld, sonKamera) && !degisti(kam.projectionMatrix, sonMercek)) return;
        sonKamera.copy(kam.matrixWorld); sonMercek.copy(kam.projectionMatrix);
        golge = tek && bekleyen;
        if (golge) bekleyen = false;
      } else bekleyen = true;
      etiketler();
      CIZ.ciz(r, sahne, kam, 0, 0, 0, 0, { golge: golge, cizgi: cizgi });
    }
    /* etiketler ekranda sabit boyda durur, üst üste binmez, boş alandan taşmaz */
    function etiketler() { var dar = W < 700 || H < 500, ph = !dar ? 28 : k0.h < 200 ? 18 : 22, pb = 2 * Math.tan(fov * Math.PI / 360) / H, y = []; cizgi = false;
      sahne.updateMatrixWorld(); sahne.traverseVisible(function (o) { if (o.isLine) cizgi = true;
        if (o.isSprite && o.userData.oran) { var ps = v.setFromMatrixColumn(o.parent.matrixWorld, 0).length() || 1; v.setFromMatrixPosition(o.matrixWorld).applyMatrix4(kam.matrixWorldInverse); var s = ph * pb * -v.z / ps; o.scale.set(s * o.userData.oran, s, 1); o.updateMatrixWorld(true); v.applyMatrix4(kam.projectionMatrix); y.push({ o: o, w: ph * o.userData.oran, x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2 }); }
        else if (o.layers.mask === 1 && o.material && (o.isLine || o.isSprite || o.material.transparent)) o.layers.set(o.isLine ? 3 : 1); });
      y.sort(function (a, b) { return b.y - a.y; }).forEach(function (n, i) { var x = K.clamp(n.x, k0.x + n.w / 2 + 6, Math.max(k0.x + n.w / 2 + 6, k0.x + k0.w - n.w / 2 - 6)), t = K.clamp(n.y, k0.y + ph / 2, Math.max(k0.y + ph / 2, k0.y + k0.h - ph / 2));
        if (simdi && simdi.yol > 0.05) x = n.x; var alt = y.slice(0, i), bos = function (a, b) { return b >= k0.y + ph / 2 - 0.1 && b <= k0.y + k0.h - ph / 2 + 0.1 && alt.every(function (p) { return Math.abs(p.nx - a) >= (p.w + n.w) / 2 + 3.9 || Math.abs(p.ny - b) >= ph + 2.9; }); };
        /* yeri doluysa en yakın boş yukarı, yukarısı bittiyse en yakın boş aşağı */
        if (!bos(x, t)) { var yer = alt.map(function (p) { return p.ny - ph - 3; }).filter(function (b) { return b <= t; }).sort(function (a, b) { return b - a; }).concat(alt.map(function (p) { return p.ny + ph + 3; }).filter(function (b) { return b > t; }).sort(function (a, b) { return a - b; })).find(function (b) { return bos(x, b); }); if (yer != null) t = yer; }
        n.nx = x; n.ny = t; n.o.center.set(0.5 - (x - n.x) / n.w, 0.5 + (t - n.y) / ph); }); }
    function kare(z) { requestAnimationFrame(kare); if (!akis.gec(z)) return; var dt = Math.min((z - onceki) / 1000, 0.05); onceki = z; adim(dt); }
    tuval.addEventListener("webglcontextrestored", function () { bekleyen = true; });
    addEventListener("resize", boyut); boyut(); requestAnimationFrame(kare);
    Sahne.yenidenOlc = function () { bekleyen = true; olc = 0.6; bak = 3; }; Sahne.deger = function () { try { return simdi && simdi.api.olc ? simdi.api.olc(simdi.durum) : null; } catch (x) { console.error(x); return null; } };
    FRC._dbg = { tick: function (sn) { for (var i = 0; i < sn * 30; i++) adim(1 / 30); }, cur: function () { return simdi; } }; /* deneme betikleri için */
  })();
  return Sahne;
})();
