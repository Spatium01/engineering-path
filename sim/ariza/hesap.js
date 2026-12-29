/* Pit robotunun küçük modeli. Arızalar birer bayraktır; ölçümler ve robotun davranışı bu bayraklardan hesaplanır, elle yazılmaz.
   Kaynaklı değerler: 6,75 V / 7,5 V gerilim çöküşü eşiği, 120 psi depo ve 60 psi çalışma basıncı, 1,1 cfm kompresör, Kraken X60 6000 RPM, MK4i L2 6,75:1 (dersler-icerik.js).
   Örnek değerler: akü iç direnci, bağlantı dirençleri, kalkış akımı, depo hacmi, ipliğin çektirdiği akım, konnektörün açıldığı kol açısı. */
(function (kok) {
  "use strict";
  var VBOS = 12.7, KES = 6.75, GERI = 7.5, DEPO = 120, CALISMA = 60, RPM = 6000, ORAN = 6.75, CFM = 1.1;
  var R = { ic: 0.015, gevsek: 0.045, eski: 0.0155, kablo: 0.001, kesici: 0.001, pano: 0.002 }, IBOS = 3, KALKIS = 40, HACIM = 0.574, ATM = 14.7, IPLIK = 75, PIM = 50, PAY = 25;
  var ZINCIR = [1, 0, 3, 2]; /* CAN sırası: Systemcore → ön sol → ön sağ → arka sağ → arka sol */
  var M = Math;

  function ic(a) { return R.ic + (a.eski ? R.eski : 0); } /* yaşlanan akünün iç direnci büyür */
  function direnc(a) { return ic(a) + (a.kutup ? R.gevsek : 0) + R.kablo + R.kesici + R.pano; }
  /* I akımı çekilirken devrenin bir noktasındaki gerilim */
  function gerilim(a, nokta, I, s) { /* s: o anki durum; yalnız anlık değişen uçlar için */
    var r = ic(a); if (nokta === "aku") return VBOS - I * r;
    r += (a.kutup ? R.gevsek : 0) + R.kablo; if (nokta === "kesG") return VBOS - I * r;
    r += R.kesici; if (nokta === "kesC") return VBOS - I * r;
    var v = VBOS - I * (r + R.pano); if (nokta === "telCikis" || nokta === "telGiris") return a.sigorta || (nokta === "telGiris" && s && s.temas > 0) ? 0 : v;
    if (nokta === "kolMotor") return a.kolKes ? 0 : v; if (nokta === "valfC") return s && s.valf ? v : 0; if (nokta === "valfT") return s && s.valf && !a.bobin ? v : 0;
    return v; /* pano, Systemcore, motor girişleri: boştaki uçlar */
  }
  function kopuk(a, s) { return a.can != null ? a.can : a.pay && s && s.kol.kol > PAY ? 2 : null; } /* açık CAN bağının sırası; kısa kalan kablo kol kalkınca açar */
  function omCan(a, s) { return kopuk(a, s) != null ? 120 : 60; } /* iki uçta 120 Ω: paralelde 60, hat kopuksa tek uç görünür */
  function omTelsiz(a) { return a.ezik ? 0.2 : Infinity; } /* artı tel ile şasi arası */
  function omSinir(a) { return a.sinir ? 0.3 : Infinity; } /* basılıyken kapanan anahtar */
  function bagli(a) { return !a.sigorta && !a.ezik; }
  function canda(a, m, s) { var k = kopuk(a, s); return k == null || ZINCIR.indexOf(m) < k; }
  function tekerRPM(motor) { return motor / ORAN; }

  function yeni() { return { t: 0, etkin: false, I: IBOS, V: VBOS, Vmin: VBOS, Imax: IBOS, kesik: false, bekle: 0, kesinti: 0, iz: [], mod: [0, 1, 2, 3].map(function () { return { motor: 0, tek: 0, aci: 0, oku: 0, sapma: 0 }; }), kol: { motor: 0, kol: 0, atla: 0 }, depo: CALISMA, is: CALISMA, komp: false, vana: true, sil: 0, valf: false, elle: 0, kop: false, temas: 0 }; }
  /* sürücünün komutu: üç sert ileri/geri, sonra çapraz gidiş */
  function komut(t) { return t < 0.3 ? [0, 0] : t < 1.3 ? [1, 0] : t < 2.3 ? [-1, 0] : t < 3.3 ? [1, 0] : t < 3.7 ? [0, 40] : t < 5 ? [0.6, 40] : [0, 0]; }

  function hava(s, a, dt) { /* litre atm / s; depo tek tank */
    var gir = 0, kac = 0, Q = CFM * 28.317 / 60; if (s.etkin && s.depo < DEPO && !s.dolu) gir = Q; if (s.depo >= DEPO) s.dolu = true; if (s.depo < 95) s.dolu = false; s.komp = gir > 0;
    if (a.hortum) kac = Q * 1.25 * M.max(0, s.is) / CALISMA; /* çalışma tarafındaki kaçak basınçla artar */
    if (s.vana) { s.depo += (gir - kac) * ATM / HACIM * dt; s.is = M.min(CALISMA, s.depo); } else { s.depo += gir * ATM / HACIM * dt; s.is = M.max(0, s.is - kac * ATM / 0.05 * dt); }
    s.depo = M.max(0, M.min(DEPO, s.depo));
  }

  function adim(s, a, dt) {
    var n = M.max(1, M.round(dt / 0.002)), h = dt / n, i, k, m, I, r = direnc(a); while (n--) {
      s.t += h; k = s.etkin && !s.kop ? komut(s.t) : [0, 0]; if (s.temas > 0) s.temas -= h; I = IBOS; if (s.bekle > 0) s.bekle -= h;
      for (i = 0; i < 4; i++) {
        m = s.mod[i]; var can = canda(a, i, s) && s.etkin, hedef = can && !s.kesik ? k[0] * (a.iplik === i ? 0.75 : 1) : 0, fark = hedef - m.motor, bos = a.pinyon === i;
        if (can && !s.kesik) I += M.min(KALKIS, M.abs(fark) * KALKIS * (bos ? 0.05 : 1)) + (a.iplik === i ? IPLIK * M.max(M.abs(m.motor), M.abs(hedef)) : 0); if (a.fis && !s.kop && M.abs(fark) > 1.5) { s.kop = true; s.temas = 0.2; } m.motor += fark * h / (bos ? 0.05 : 0.22); m.tek = bos ? m.tek * (1 - h * 2) : a.ters === i ? -m.motor : m.motor;
        if (can && s.t > 0.3) m.oku += (k[1] - m.oku) * h * 9; m.sapma = a.miknatis === i ? 38 : m.sapma * (1 - 12 * h); m.aci = m.oku + m.sapma;
      }
      s.I += (I - s.I) * h / 0.06; s.V = VBOS - s.I * r;
      if (!s.kesik && s.V < KES) { s.kesik = true; s.bekle = 0.22; s.kesinti++; } else if (s.kesik && s.V > GERI && s.bekle <= 0) s.kesik = false;
      if (s.etkin) { s.Vmin = M.min(s.Vmin, s.V); s.Imax = M.max(s.Imax, s.I); }
      k = s.etkin && !s.kop && !a.sinir && !a.kolKes && s.t > 0.4 && s.t < 3.4 ? 45 : 0; if (a.pim && k) { k = 2; s.I += PIM * h / 0.06; } m = s.kol; m.motor += (k - m.motor) * h * 3.2;
      if (a.zincir) { m.atla += h * (k ? 1 : 0); m.kol = k ? 15 * (m.atla * 2.2 % 1) * M.min(1, s.t) : m.kol * (1 - 6 * h); } else { m.atla = 0; m.kol = a.pim ? 0 : m.motor; }
      hava(s, a, h);
      s.valf = s.etkin && s.t > 1; if (s.elle > 0) s.elle -= h; /* elle: valfin üstündeki elle kumanda düğmesi */
      s.sil += ((((s.valf && !a.bobin) || s.elle > 0) && s.vana ? M.max(0, (s.is - 20) / 40) : 0) - s.sil) * h * 5;
    }
    return s;
  }
  function saglam(a) { return !Object.keys(a).some(function (k) { return a[k] != null && a[k] !== false; }); }

  /* Belirtiyi değil nedeni gideren onarım kalıcıdır. Sonuç: "oldu" | "geri" (belirti düzeldi, neden duruyor) | "ayni" */
  function onar(a, is) {
    if (is === "sigorta") { if (!a.sigorta) return "ayni"; if (a.ezik) return "geri"; a.sigorta = false; return "oldu"; }
    if (is === "gecici") return "geri";
    if (is === "sifirla") return a.miknatis != null ? "geri" : "ayni";
    if (is && a[is] != null && a[is] !== false) { a[is] = null; return "oldu"; } return "ayni";
  }
  var H = { SABIT: { VBOS: VBOS, KES: KES, GERI: GERI, DEPO: DEPO, CALISMA: CALISMA, RPM: RPM, ORAN: ORAN }, R: R, ZINCIR: ZINCIR, direnc: direnc, gerilim: gerilim, kopuk: kopuk, omCan: omCan, omSinir: omSinir, omTelsiz: omTelsiz, bagli: bagli, canda: canda, tekerRPM: tekerRPM, yeni: yeni, komut: komut, adim: adim, saglam: saglam, onar: onar };
  if (typeof module !== "undefined") module.exports = H; else kok.HESAP = H;
})(this);
