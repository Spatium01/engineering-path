/* Ortak parça kütüphanesi (lib/) çizgi film gölgesiyle değil gerçek yüzeylerle çizilsin: INK yerine geçer, core.js'den önce yüklenir. */
window.INK = {
  mat: function (o) {
    var p = { roughness: 0.55, metalness: 0 };
    ["color", "map", "vertexColors", "side", "emissive", "emissiveMap", "emissiveIntensity", "transparent", "opacity", "depthWrite", "roughness", "metalness"].forEach(function (k) { if (o[k] != null) p[k] = o[k]; });
    if (o.vertexColors) { p.roughness = 0.55; p.metalness = 0.25; } /* robotun CAD verisi: tek malzeme, rengi köşede */
    return new THREE.MeshStandardMaterial(p);
  },
  toon: function (g) { return g; }, light: function () {}, labels: function () {}
};

/* Akıcılık: piksel bütçesi, saniyede en çok 60 kare ve yavaş cihazda kendiliğinden düşen çözünürlük. kur: yeni çözünürlükle tuvali boylar */
window.AKICI = function (kur) {
  var olc = 1, son = 0, top = 0, agir = 0, ust = 0, bekle = 0, once = 0, bitti = false;
  return {
    oran: function (w, h) { return window.AKICI.oran(w, h) * olc; },
    gec: function (t) { /* bu karede çizilsin mi */
      var ms = t - son; if (ms < 12) return false; son = t; if (bitti || ms > 120) return true; /* 120 ms üstü: sekme döndü ya da sahne kuruldu */
      if (++bekle <= 60) return true; top += ms; if (ms > 23) agir++; if (bekle < 120) return true; /* 60 karelik pencere; 23: 90 Hz ekranda kareler 22 ms arayla gelir */
      var ort = top / 60; ust = agir > 20 ? ust + 1 : 0; top = agir = 0; bekle = 60; /* sahne kurulurken takılan kareler tek pencerede kalır; üst üste iki ağır pencere cihazın yavaş olduğunu gösterir */
      if (once && ort > once * 0.93) { olc /= 0.8; bitti = true; kur(); return true; } /* düşürmek işe yaramadı: sınır ekran kartı değil */
      if (ust > 1 && olc > 0.55) { try { sessionStorage.setItem("ep-hafif", 1); } catch (e) { /* kapalı */ } /* sonraki sayfa baştan hafif açılır */ once = ort; olc *= 0.8; bekle = ust = 0; kur(); } else once = 0; return true;
    }
  };
};
window.AKICI.oran = function (w, h) { return Math.min(devicePixelRatio || 1, window.HAFIF ? 1.5 : 2, Math.sqrt((window.HAFIF ? 1.6e6 : 3.2e6) / (w * h))); };
