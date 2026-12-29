/* Son 10 saniye: akü, motorlar ve maç sonu işleri. Birimler SI (V, A, ohm, m, kg, s, °C). Çizim yok; tarayıcıda ve node'da çalışır.
   Bütün sayılar örnek değerdir: iç direnç, motorlar, kütleler ve 6,75 V kesinti sınırı. */
var HESAP = (function () {
  "use strict";
  var DT = 0.01, SON = 10, VK = 6.75, VK_SURE = 0.6, SABIT = 6; /* SABIT: Systemcore, radyo ve sürücülerin hep çektiği akım */
  var AD = { sur: "Sürüş", at: "Atıcı", kol: "Toplayıcı", hava: "Kompresör", tir: "Tırmanış" }, KIS = 0.5; /* kısık güç: motora gerilimin yarısı */
  /* rm: motorun ve kablosunun direnci, lim: sürücünün motor akımı sınırı */
  var M = {
    sur: { ke: 2.7, rm: 0.012, lim: 135, kg: 60, eta: 0.85, surt: 45, fren: 5 },
    at: { ke: 0.0191, rm: 0.028, lim: 85, J: 0.0056, hedef: 400, kayip: 0.12, top: 0.1, ara: 0.3 },
    kol: { akim: 30, kalkis: 25, sure: 2.4 },
    hava: { akim: 26, hiz: 9 },                 /* psi/s; düşük gerilimde yavaşlar */
    tir: { ke: 22, rm: 0.03, lim: 90, kg: 60, eta: 0.5, C: 6.5, sinir: 100 }
  };
  function kis(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* voc: boştaki gerilim, r: iç direnç, D: çubuğa yol, top: robotta kaç top, yer: yoldaki toplar (m), basinc: başlangıç ve gereken psi, isi: tırmanış motorunun ilk sıcaklığı, h: tırmanış boyu */
  var GOREV = [
    { ad: "İki iş", is: ["at", "sur"], voc: 12.2, r: 0.037, D: 3.2, top: 8, bas: { at: 0, sur: 0 }, soz: "8 topu at, sarı kutuya git. İşleri çizelgede sürükleyip sıraya koy.", n: "Atıcı hızlanırken de sürüş kalkarken de çok akım ister; en yüksek akımlar aynı ana denk gelmedi." },
    { ad: "Tırman", is: ["at", "sur", "tir"], voc: 12.1, r: 0.036, D: 3.2, top: 4, h: 0.8, bas: { at: 0, sur: 0, tir: 0 }, soz: "Topları at, çubuğa git, süre bitmeden tırman.", n: "En yüksek akımlar aynı ana denk gelmedi, gerilim sınıra hiç inmedi." },
    { ad: "Yoldaki toplar", is: ["kol", "sur", "at", "tir"], voc: 12.1, r: 0.03, D: 3, top: 0, yer: [0.9, 1.4, 1.9, 2.4], h: 0.8, bas: { kol: 0, sur: 0, at: 0, tir: 0 }, soz: "Toplar yolda. Toplayıcı, robot üstlerinden geçerken dönmeli.", n: "Toplayıcı sürüşle birlikte çalışmak zorundaydı; akım bütçesi yalnız o ikisine yetti." },
    { ad: "Yorgun akü", is: ["sur", "at", "hava", "tir"], voc: 11.9, r: 0.043, D: 3, top: 4, h: 0.8, basinc: [38, 60], kisik: true, bas: { sur: 0, at: 0, hava: 0, tir: 0 }, soz: "Akü yorgun: sürüş tek başına bile fazla. Kısık, motora yarım gerilim verir. Kanca 60 psi ister.", n: "Kısık güç sürüşü yavaşlattı ama akımı bütçenin içinde tuttu." },
    { ad: "Sıcak motor", is: ["kol", "sur", "at", "tir"], voc: 12, r: 0.036, D: 2.6, top: 1, yer: [1.0, 1.5, 2.0], h: 0.9, isi: 64, kisik: true, bas: { kol: 0, sur: 0, at: 0, tir: 0 }, soz: "Tırmanış motoru 64 °C. Uzun süren tırmanış onu 100 °C sınırına götürür.", n: "Tırmanış yüksek gerilimde ve tam güçte kısa sürdü, motor sınırın altında kaldı." },
    { ad: "Son maç", is: ["kol", "sur", "hava", "at", "tir"], voc: 11.9, r: 0.041, D: 2.8, top: 2, yer: [0.9, 1.5, 2.1], h: 0.85, basinc: [36, 60], isi: 64, kisik: true, bas: { kol: 0, sur: 0, hava: 0, at: 0, tir: 0 }, soz: "Beş iş, on saniye, yorgun akü, sıcak motor.", n: "Her iş kendi yerini buldu: birlikte olması gerekenler birlikte, ağır olanlar ayrı." }
  ];
  function butce(g) { return (g.voc - VK) / g.r; } /* kesintiye kadar çekilebilecek akım */

  /* Motor: sürücü, akım sınırını aşmamak için gerilimi kısar. Döner: [motor akımı, aküden çekilen akım, uygulanan oran] */
  function motor(m, E, d, V) { var o = Math.min(d, (E + m.lim * m.rm) / V), i = Math.max(0, (o * V - E) / m.rm); return [i, o * i, o]; }

  /* plan: { sur: { t: başlangıç, kis: kısık mı }, ... } ; olmayan iş hiç çalışmaz */
  function Mac(g, plan) {
    this.g = g; this.plan = plan; this.t = 0; this.V = g.voc - SABIT * g.r; this.I = SABIT; this.enAz = this.V; this.x = this.v = this.w = this.y = this.vy = 0; this.top = g.top; this.atilan = 0; this.sonAtis = -9; this.yer = (g.yer || []).map(function () { return 0; });
    this.psi = g.basinc ? g.basinc[0] : 120; this.isi = g.isi || 40; this.kolW = 0; this.kes = 0; this.kesinti = []; this.ilkI = 0; this.hal = {}; this.bas = {}; this.son = {}; this.ak = {}; this.ma = {}; this.not = {}; this.bitti = false; this.iz = [];
    g.is.forEach(function (k) { this.hal[k] = "bekle"; this.ak[k] = 0; }, this);
  }
  Mac.prototype.duty = function (k) { return this.plan[k].kis ? KIS : 1; };
  Mac.prototype.varis = function () { return this.x >= this.g.D - 1e-6 && this.v === 0; };
  Mac.prototype.cek = function (V, yaz) { /* bu gerilimde bütün işlerin aküden çektiği akım */
    var I = SABIT, k, m, a, d; for (k in this.hal) { a = [0, 0, 0]; if (this.hal[k] === "calis" && !this.kes) { m = M[k]; d = this.duty(k);
      if (k === "sur") { if (!this.frende) a = motor(m, m.ke * this.v, this.hizTut ? 0 : d, V); }
      else if (k === "at") a = motor(m, m.ke * this.w, this.w >= m.hedef ? 0 : d, V); /* hedef hızda yalnız kaybı karşılar */
      else if (k === "tir") a = motor(m, m.ke * this.vy, d, V);
      else if (k === "kol") a = [0, d * d * V / 12 * (m.akim + m.kalkis * (1 - this.kolW)), d];
      else a = [0, d * d * V / 12 * m.akim, d]; }
      if (yaz) { this.ak[k] = a[1]; this.ma[k] = a; } I += a[1]; } return I;
  };
  Mac.prototype.gerilim = function () { /* V = Voc - R·I(V): yukarıdan inerken ilk kesişim */
    var g = this.g, V = g.voc, a, b, i, o; for (; V > 3; V -= 0.25) if (g.voc - g.r * this.cek(V - 0.25) >= V - 0.25) break; if (V <= 3) return 3; a = V - 0.25; b = V; for (i = 0; i < 9; i++) { o = (a + b) / 2; if (g.voc - g.r * this.cek(o) >= o) a = o; else b = o; } return a;
  };
  Mac.prototype.bitir = function (k, h) { this.hal[k] = h || "tamam"; this.son[k] = this.t; };
  Mac.prototype.adim = function () {
    if (this.bitti) return; var g = this.g, s = this, m, k, i, a, F, h; this.t += DT;
    g.is.forEach(function (k) { if (s.hal[k] !== "bekle" || !s.plan[k] || s.t < s.plan[k].t) return; s.hal[k] = "calis"; s.bas[k] = s.t;
      if (k === "tir") { if (g.basinc && s.psi < g.basinc[1]) { s.not.kanca = Math.floor(s.psi); s.bitir(k, "olmadi"); } else if (!s.varis()) { s.not.bos = s.t; s.bitir(k, "olmadi"); } } });
    if (this.kes > 0) this.kes = Math.max(0, this.kes - DT); /* kesinti: Systemcore çıkışları kapatır, biraz sonra yeniden dener */
    m = M.sur; this.frende = this.v > 0 && g.D - this.x <= this.v * this.v / (2 * m.fren) + this.v * DT;
    this.V = this.gerilim(); this.I = this.cek(this.V, true); this.enAz = Math.min(this.enAz, this.V);
    if (this.V < VK && !this.kes) { this.kesinti.push({ t: this.t, I: this.I, V: this.V, is: g.is.filter(function (k) { return s.ak[k] > 12; }) }); this.kes = VK_SURE; }
    /* sürüş */
    if (this.hal.sur) { a = 0; if (this.hal.sur === "calis" && this.frende) a = -m.fren; else { F = this.hal.sur === "calis" && !this.kes ? this.ma.sur[0] * m.ke * m.eta : 0; a = this.v > 0 || F > m.surt ? (F - m.surt) / m.kg : 0; if (this.kes) a = this.v > 0 ? -1.2 : 0; }
      this.a = a; this.v = Math.max(0, this.v + a * DT); this.x += this.v * DT; if (this.hal.sur === "calis" && g.D - this.x < 0.004) { this.x = g.D; this.v = 0; this.a = 0; this.bitir("sur"); } }
    /* yoldaki toplar: tampon üstlerine geldiğinde toplayıcı dönüyorsa içeri girer */
    m = M.kol; if (this.hal.kol) { this.kolW += ((this.hal.kol === "calis" && !this.kes ? this.duty("kol") * this.V / 11 : 0) - this.kolW) * DT / 0.15; if (this.hal.kol === "calis" && this.t - this.bas.kol >= m.sure) this.bitir("kol"); }
    this.yer.forEach(function (q, i) { if (!q && s.x + 0.5 >= g.yer[i]) { if (s.kolW > 0.4) { s.yer[i] = s.t; s.top++; } else s.yer[i] = -s.t; } });
    /* atıcı: hızına ulaşınca ve robot durunca besler */
    m = M.at; if (this.hal.at) { F = this.hal.at === "calis" ? this.ma.at[0] * m.ke : 0; this.w = Math.max(0, this.w + (F - this.w * 0.0002) / m.J * DT);
      if (this.hal.at === "calis" && !this.kes && this.top > 0 && this.v === 0 && this.w >= m.hedef * 0.97 && this.t - this.sonAtis >= m.ara) { this.top--; this.atilan++; this.sonAtis = this.t; this.w *= 1 - m.kayip; }
      if (this.hal.at === "calis" && this.atilan >= g.top + (g.yer || []).length) this.bitir("at"); }
    m = M.hava; if (this.hal.hava === "calis") { if (!this.kes) this.psi += m.hiz * this.duty("hava") * this.V / 11 * DT; if (this.psi >= g.basinc[1] + 0.5) this.bitir("hava"); }
    /* tırmanış */
    m = M.tir; if (this.hal.tir === "calis") { i = this.kes ? 0 : this.ma.tir[0]; F = i * m.ke * m.eta - m.kg * 9.81; this.vy = Math.max(0, this.vy + F / m.kg * DT); if (this.kes) this.vy = 0; this.y += this.vy * DT; this.isi += i * i * m.rm / m.C * DT;
      if (this.isi >= m.sinir) { this.not.isi = this.t; this.vy = 0; this.bitir("tir", "olmadi"); } else if (this.y >= g.h) { this.y = g.h; this.vy = 0; this.bitir("tir"); } }
    if (this.t >= SON - 1e-9) { this.bitti = true; this.t = SON; }
  };
  Mac.prototype.toplam = function () { return this.g.top + (this.g.yer || []).length; };
  Mac.prototype.hedefler = function () { /* [yazı, tamam mı] */
    var g = this.g, l = [], n = this.toplam(); l.push([this.atilan + " / " + n + " top", this.atilan >= n]); l.push([g.h ? "Çubuğun altında" : "Sarı kutuda", this.x >= g.D - 1e-6]); if (g.h) l.push(["Tırmandı", this.y >= g.h]); l.push(["Kesinti yok", !this.kesinti.length]); return l;
  };
  Mac.prototype.basari = function () { return this.bitti && this.hedefler().every(function (h) { return h[1]; }); };
  function vir(v, n) { return v.toFixed(n || 0).replace(".", ","); }
  function liste(l) { l = l.map(function (k, i) { var a = AD[k]; return i ? a.toLocaleLowerCase("tr") : a; }); return l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " ve " + l[l.length - 1]; }
  Mac.prototype.neden = function () { /* tek cümle: ilk bozulan şey */
    var g = this.g, k = this.kesinti[0], o; if (this.basari()) return g.n;
    if (k) return k.is.length > 1 ? liste(k.is) + " birlikte " + vir(k.I) + " A istedi, gerilim 6,75 V'un altına düştü." : liste(k.is) + " tek başına " + vir(k.I) + " A istedi; bu akü ona yetmiyor, gücünü kıs.";
    if (this.not.kanca != null) return "Tırmanış başladığında basınç " + this.not.kanca + " psi idi, kanca açılmadı.";
    if (this.not.bos != null) return "Tırmanış, robot çubuğa varmadan başladı; kanca boşa çekti.";
    if (this.not.isi != null) return "Tırmanış uzun sürdü, motor 100 °C'de kendini kapattı.";
    o = this.yer.filter(function (q) { return q < 0; }).length; if (o) return "Robot geçerken toplayıcı dönmüyordu, " + o + " top yerde kaldı.";
    if (this.x < g.D - 1e-6) return "Robot yerine yetişemedi, " + vir((g.D - this.x) * 100) + " cm kaldı."; if (this.atilan < this.toplam()) return this.plan.at.kis ? "Kısık güçte atıcı hedef hızına hiç ulaşamadı, toplar içeride kaldı." : "Süre bitti, " + (this.toplam() - this.atilan) + " top içeride kaldı.";
    if (this.hal.tir === "calis" && this.plan.tir.kis) return "Kısık güçte tırmanış yetişmedi, " + vir((g.h - this.y) * 100) + " cm eksik kaldı."; return this.hal.tir === "bekle" ? "Tırmanış hiç başlamadı." : "Süre bitti, tırmanışın " + vir((g.h - this.y) * 100) + " cm'i eksik kaldı.";
  };
  function oyna(g, plan) { var m = new Mac(g, plan); while (!m.bitti) m.adim(); return m; }
  /* Bir işin tek başına, hazır koşullarda süresi: çizelgedeki kutunun boyu */
  function sure(g, k, kisik) {
    var q = Object.assign({}, g, { is: [k], basinc: k === "tir" ? null : g.basinc, isi: 20 }), p = {}, m; if (k === "at") { q.top = g.top + (g.yer || []).length; q.yer = null; } p[k] = { t: 0, kis: kisik }; m = new Mac(q, p); if (k === "tir") m.x = g.D; while (!m.bitti && m.hal[k] !== "tamam") m.adim(); return m.hal[k] === "tamam" ? m.t : SON;
  }
  return { DT: DT, SON: SON, VK: VK, KIS: KIS, AD: AD, M: M, GOREV: GOREV, Mac: Mac, oyna: oyna, sure: sure, butce: butce, kis: kis, vir: vir };
})();
if (typeof module !== "undefined") module.exports = HESAP;
