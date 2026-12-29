/* Yolculuğun durakları. Her durak: kamera, kesit, nesnenin üstünde bir el hareketi ve isterse bir küçük görev.
   yol: e enerji, b bilgi, a atıcı. X: sahnenin varacağı hâl; oyun.js oraya yumuşakça götürür. */
window.DURAKLAR = function (C) {
  "use strict";
  var H = HESAP, G = C.G, D = C.D, PI = Math.PI, RD = PI / 180, f = C.f, say = C.say, MW = C.MW, k01 = function (x) { return Math.max(0, Math.min(1, x)); }, sin = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  var MZ = G.yer.z + 10.4 * 0.004, MX = G.yer.x - 93.4 * 0.004, ON = [0, 0, -1], UST = [0, -1, 0];
  function duz(n, c) { return [n[0], n[1], n[2], c]; }
  /* motorun ön yarısını açan ortak kesit */
  function motorAc(X, on) { X.robot = duz(ON, MZ + (on == null ? 0 : on)); X.kasa = duz(ON, MZ + (on == null ? 0 : on)); X.motor = duz(ON, MZ); X.SOL = 0.75; X.SOLM = 0.35; X.SOLK = 0.6; }
  function tekerAc(X) { X.robot = duz(ON, G.yer.z - 0.08); X.kasa = duz(ON, G.yer.z + 0.02); X.SOL = 0.6; X.SOLM = 0.45; X.SOLK = 0.7; }
  var oran = function () { return H.oran(D.modul); }, sonrakiModul = { L1: "L2", L2: "L3", L3: "L1" };

  return [
    { id: "robot", nokta: [1.6, 0.35, 0.1], ad: "Robot", yol: "e", renk: "#1f5f63", kam: { h: [0, 1.0, 0], d: 10, a: 38, e: 13, ac: 0.3 }, jest: "yatay",
      soz: "Bir FRC robotunun içine gir.", bilgi: "Sürükle, çevresinde dön.",
      ayr: "Robotun tamamı şematik çizildi. Ölçüler ve diş sayıları gerçeğe uygun, ama hiçbir takımın robotu değil.",
      tut: function () { return [1.5, 0.35, 1.3]; }, sur: function (dx, dy) { this.az = (this.az || 0) - dx * 130; this.oldu(); }, tus: function (y) { this.az = (this.az || 0) + y * 12; this.oldu(); }, aci: function () { return this.az || 0; }, X: function () {} },

    { id: "aku", nokta: [-0.9, 0.62, 0.1], ad: "Akü", yol: "e", renk: "#4a1a1c", kam: { h: [-0.86, 0.5, 0.02], d: 1.85, a: 62, e: 46 }, jest: "bas", A: 0,
      soz: "Bütün enerji buradan çıkar.", bilgi: "Bas ve tut: motorlar akım çeksin.",
      ayr: "12 V, 18 Ah kurşun asit akü. İçinde seri bağlı altı hücre var. Akım arttıkça gerilim iç direnç yüzünden çöker: V = 12,7 − I × 0,018 Ω. Direnç örnek değerdir; eski aküde büyür. Akünün içi şematiktir.",
      X: function (X) { X.robot = duz(UST, 0.45); X.aku = duz(UST, 0.58); X.SOL = 0.35; X.akuAk = 0.12 + this.A / 260; X.anaAk = this.A / 260; X.artiAk = 0.15 + this.A / 260; },
      tut: function () { return [-0.95, 0.58, 0.1]; }, bas: function () { this.b = 1; }, birak: function () { this.b = 0; }, tus: function (y) { this.b = 0; this.el = sin((this.el || 0) + y * 25, 0, 320); },
      adim: function (dt) { var h = this.b ? 320 : this.el || 0; this.A += (h - this.A) * Math.min(1, dt * (this.b ? 0.9 : 3)); if (this.A > 200) this.oldu(); },
      deger: function () { return f(H.akuV(this.A), 1) + " V, " + f(this.A) + " A"; } },

    { id: "kesici", ad: "Ana kesici", yol: "e", renk: "#a92e26", kam: { h: [-0.27, 0.27, 0.36], d: 0.72, a: 76, e: 34 }, jest: "bas",
      soz: "Tek kolla bütün robot susar.", bilgi: "Kola dokun, devreyi aç; sonra yeniden kapat.",
      ayr: "120 A ana kesici akünün artı ucunda durur. Uzun süre aşırı akımda içindeki iki metalli şerit ısınıp bükülür ve kontağı açar. Pitte ve sahada kolay ulaşılır yerde olması kuraldır. Yeri ve içi şematiktir.",
      X: function (X) { X.robot = duz(UST, 0.3); X.kes = duz(ON, 0.36); X.SOL = 0.45; X.anaAk = X.artiAk = D.kesici ? 0.5 : 0; X.artiAk = 0.5 * D.kesici; X.kesAk = D.kesici ? 0.35 : 0; X.sigAk = D.kesici && D.sigorta ? 0.3 : 0; },
      tut: function () { return [-0.35, 0.4, 0.36]; }, bas: function () { this.cevir(); }, tus: function () { this.cevir(); },
      cevir: function () { D.kesici = D.kesici ? 0 : 1; C.ark = 0.22; if (D.kesici) this.oldu(); }, git: function () { D.kesici = 1; },
      deger: function () { return D.kesici ? "Kapalı devre, akım geçiyor" : "Açık devre, akım yok"; } },

    { id: "pdh", ad: "Dağıtım kartı", yol: "e", renk: "#2b4672", kam: { h: [0.27, 0.27, 0.31], d: 1.12, a: 78, e: 50 }, jest: "dikey", y: 0,
      soz: "Akım burada kollara ayrılır.", bilgi: "Yeşil devre kesiciyi yukarı çek.",
      ayr: "Güç dağıtım kartı şematik. Her motorun kendi 40 A devre kesicisi vardır; biri atınca yalnız o motor durur. Aynı anda dört sürüş motoru 40 A çekse bile ana kesiciden toplam geçer.",
      X: function (X) { X.robot = duz(UST, 0.3); X.SOL = 0.45; X.anaAk = 0.5; X.motAk = X.sigAk = D.sigorta ? 0.6 : 0; },
      tut: function () { return [0.42, 0.34 + this.y * 0.004, 0.31]; }, sur: function (dx, dy) { this.y = sin(this.y + dy * 90, 0, 34); }, tus: function (y) { this.y = this.y > 17 ? 0 : 34; }, birak: function () { this.y = this.y > 14 ? 34 : 0; }, git: function () { this.y = 0; D.sigorta = 1; },
      adim: function () { D.sigorta = this.y < 9 ? 1 : 0; if (this.y > 25) this.oldu(); G.sigorta.s.position.y = this.y; },
      deger: function () { return D.sigorta ? "Motora 40 A'ya kadar yol var" : "Yalnız bu motor durdu"; } },

    { id: "surucu", ad: "Motor sürücü", yol: "e", renk: "#1f5f63", kam: { h: [MX, 0.163 + 7 * 0.004, MZ], d: 0.36, a: 84, e: 27 }, jest: "yatay", z: 0,
      soz: "Sürücü akımı parça parça verir.", bilgi: "Sürükle, zamanı yavaşlat.",
      ayr: "Altı transistör, üç fazı saniyede binlerce kez açıp kapar. Açık kalma oranı ortalama gerilimi belirler; burada oran yarım, motor yaklaşık 6 V görür. 20.000 darbe örnek değerdir. Sürücü kartının içi şematiktir.",
      X: function (X) { motorAc(X); X.anaAk = 0.4; X.motAk = 0.6; X.baraAk = 0.55; },
      tut: function () { return [MX + 0.03, 0.2, MZ + 0.02]; }, sur: function (dx) { this.z = sin(this.z + dx * 1.3, 0, 1); }, tus: function (y) { this.z = sin(this.z + y * 0.1, 0, 1); },
      adim: function (dt) { var hz = 20000 * Math.pow(10, -4.1 * this.z); this.hz = hz; this.fz = (this.fz || 0) + dt * Math.min(hz, 30); this.kom = (this.kom || 0) + dt * Math.min(hz, 30) / 7; var ac = hz > 28 ? 0.5 : (this.fz % 1) < 0.5 ? 1 : 0, s = Math.floor(this.kom) % 6; for (var i = 0; i < 6; i++) G.motor.mos[i].value = 0.03 + ((i === s ? ac : 0) + (i === (s + 3) % 6 ? 1 : 0)) * 0.9; for (i = 0; i < 3; i++) G.motor.bara[i].uAk.value = 0.06 + ((s + 3) % 6 % 3 === i || s % 3 === i ? ac * 0.9 : 0); C.bz = 1; if (this.z > 0.85) this.oldu(); },
      deger: function () { var b = 20000 / this.hz; return b < 1.5 ? "Saniyede 20.000 darbe" : "Zaman " + f(Math.round(b / (b > 100 ? 100 : 1)) * (b > 100 ? 100 : 1)) + " kat yavaş"; } },

    { id: "kesit", nokta: [MX - 0.1, 0.163 + 66 * 0.004, MZ], ad: "Motor", yol: "e", renk: "#5b3350", kam: { h: [MX, 0.163 + 44 * 0.004, MZ - 0.02], d: 0.98, a: 64, e: 17 }, jest: "yatay", c: 31,
      soz: "Motoru kendi elinle kes.", bilgi: "Kesiti sürükle, içine doğru ilerlet.",
      ayr: "Dış ölçü: çap 60 mm, boy 85 mm. İçi şematik: 12 dişli stator, 10 mıknatıslı rotor, iki bilyalı rulman ve altta sürücü kartı. Tarama açısı her malzemede başkadır; teknik resimde de böyledir.",
      X: function (X) { motorAc(X); X.motor = duz(ON, MZ + this.c * 0.004); X.rotor = duz(ON, MZ + Math.max(this.c, -40) * 0.004); },
      tut: function () { return [MX + 0.06, 0.163 + 42 * 0.004, MZ + Math.max(-14, this.c) * 0.004]; }, sur: function (dx, dy) { this.c = sin(this.c - (dx - dy * 0.4) * 75, -26, 31); if (this.c < 2) this.oldu(); }, tus: function (y) { this.c = sin(this.c - y * 4, -26, 31); if (this.c < 2) this.oldu(); },
      deger: function () { return this.c > 29 ? "Dıştan: yalnız gövde" : this.c > 16 ? "Gövde ve stator sacları" : this.c > 3 ? "Sargı ve mıknatıslar" : this.c > -3 ? "Tam ortası: mil ve rulmanlar" : "Merkezin " + f(-this.c) + " mm ötesi"; } },

    { id: "alan", nokta: [MX, 0.163 + 34 * 0.004, MZ + 0.05], ad: "Manyetik alan", yol: "e", renk: "#4a1a1c", kam: { h: [MX, 0.163 + 41 * 0.004, MZ], d: 0.5, a: 90, e: 72 }, jest: "tur", merkez: function () { return [MX, 0.163 + 41 * 0.004, MZ]; }, fi: 0, q: { th: 0, w: 0 }, top: 0,
      soz: "Rotor alanın peşinden döner.", bilgi: "Rotorun çevresinde sürükle, mıknatısı döndür.",
      gorev: "Rotoru kaçırmadan üç tur attır.",
      ayr: "Sürücü sargıları sırayla besler; ortaya dönen bir alan çıkar, mıknatıslar onu izler. Alan mıknatıstan yarım kutup öne geçerse tork ters döner ve rotor kaçar. Bu yüzden sürücü rotorun yerini sürekli ölçer: komütasyon budur. Alanın çekme gücü örnek değerdir.",
      X: function (X) { var y = 0.163 + 41 * 0.004; X.robot = duz(UST, y); X.kasa = duz(UST, y); X.motor = duz(UST, y); X.rotor = duz(UST, y + 0.002); X.disli = duz(UST, y); X.mod = duz(UST, y); X.SOL = 0.8; X.SOLM = 0.6; X.SOLK = 0.8; X.merceksiz = 1; },
      tut: function () { var r = 0.085, a = this.fi / 5; return [MX + Math.cos(a) * r, 0.163 + 42 * 0.004, MZ - Math.sin(a) * r]; },
      sur: function (dx, dy, da) { this.don(da); }, tus: function (y) { this.don(-y * 0.16); }, don: function (da) { this.kuy = (this.kuy || 0) + da * 5; },
      adim: function (dt) { var q = this.q, kg = (this.kuy || 0) * (1 - Math.exp(-dt / 0.15)); /* kare takılırsa parmağın yolu zamana yayılır */ this.kuy = (this.kuy || 0) - kg; this.fi += kg; H.alanAdim(q, this.fi, dt); q.fark = this.fi - q.th; if (Math.abs(q.fark) > PI) { var n = Math.round(q.fark / 2 / PI); this.fi -= n * 2 * PI; if (n) { this.top = 0; this.kuy = 0; this.bas0 = q.th; C.uyar("Rotor kaçtı: alan onu geçip gitti. Daha yavaş."); } }
        if (this.bas0 == null) this.bas0 = q.th; var t = Math.abs(q.th - this.bas0) / 5 / 2 / PI; this.top = t; C.dolu(t / 3); if (t >= 3) C.basardi(this, "Üç tur. Alan ile mıknatıs hiç kopmadı.");
        C.motAci = q.th / 5; G.motor.sar.forEach(function (w) { var v = Math.cos(this.fi - w.f * 2 * PI / 3) * w.i; w.u.value = 0.02 + Math.max(0, v) * Math.max(0, v) * 0.75; }, this); if (Math.abs(q.w) > 0.01) C.bz = 1; },
      deger: function () { return f(Math.min(3, this.top), 1) + " tur, açı farkı " + f(Math.abs(this.q.fark || 0) / RD) + "°"; } },

    { id: "sargi", nokta: [MX + 0.09, 0.163 + 56 * 0.004, MZ], ad: "Sargı", yol: "e", renk: "#a92e26", kam: { h: [MX, 0.163 + 42 * 0.004, MZ], d: 0.86, a: 82, e: 10 }, jest: "dikey", A: 0, q: { s: 85, g: 75 }, x: 0, v: 0,
      soz: "Akım bakırı ısıtır.", bilgi: "Yukarı sürükle, akımı artır.", dugme: "Rampaya çık",
      gorev: "Rampada robotu kaydırmadan tut. Sargı 120 °C’yi geçmesin.",
      ayr: "Isı akımın karesiyle artar: P = I² × R. 110 A'lık kısa darbeler, aynı itişi veren sürekli 30 A'dan kat kat çok ısıtır. Sargı 58 J/K, sınır 120 °C ve 60 kg örnek değerlerdir. Isınma 4 kat hızlı gösteriliyor.",
      X: function (X) { motorAc(X); X.gor = 1; X.SOL = 0.9; X.SOLM = 0.85; },
      tut: function () { return [MX + 0.09, 0.163 + 44 * 0.004, MZ + 0.01]; }, sur: function (dx, dy) { this.A = sin(this.A + dy * 110, 0, 110); }, tus: function (y) { this.A = sin(this.A + y * 2, 0, 110); },
      git: function () { this.t = null; C.egim = 0; this.A = 0; }, oyna: function () { this.t = 0; this.x = this.v = 0; this.q = { s: 85, g: 75 }; C.uyar(""); C.yaz(); },
      adim: function (dt) {
        var P = [[0, 10], [5, 26], [11, 17], [16, 30], [21, 14], [24, 14]], i, e = 0; H.isiAdim(this.q, this.A, dt * 4);
        if (this.t != null) { this.t += dt; for (i = 1; i < P.length; i++) if (this.t < P[i][0]) { e = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (this.t - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); break; }
          this.v += (H.itme(this.A, H.oran("L3")) - 60 * 9.81 * Math.sin(e * RD) - 300 * this.v) / 60 * dt; this.x += this.v * dt; C.motAci += this.v * dt * 60; C.dolu(this.t / 24);
          if (this.x < -0.8) this.dur("Robot geri kaydı: akım bu eğime yetmedi."); else if (this.x > 0.8) this.dur("Robot rampadan yukarı kaçtı: akım fazla."); else if (this.q.s > 120) this.dur("Sargı yandı. Fazla akımın karesi ısı oldu."); else if (this.t >= 24) { this.t = null; C.basardi(this, "Tuttun. En az akım, en az ısı."); C.yaz(); } }
        else if (this.q.s > 170) { this.q.s = 170; } if (this.t == null && this.A > 60) this.oldu();
        C.egim = e; C.bz = 1; var I = G.motor.isi, n = function (t) { return k01((t - 25) / 125); }; I.sargi.value = n(this.q.s) * 1.05; I.stator.value = n(this.q.g + (this.q.s - this.q.g) * 0.35); I.govde.value = n(this.q.g) * 0.8; },
      dur: function (m) { this.t = null; this.A = 0; this.q = { s: 85, g: 75 }; C.dolu(0); C.uyar(m); C.yaz(); },
      deger: function () { return f(this.A) + " A, " + f(this.q.s) + " °C" + (this.t != null ? ", eğim " + f(C.egim) + "°" : ""); } },

    { id: "tel", ad: "Telin içi", yol: "e", renk: "#2b4672", kam: { h: [MX + 21.2 * 0.004, 0.163 + 40.8 * 0.004, MZ], d: 0.0096, a: 79, e: 9, ac: 0.55 }, jest: "dikey", A: 6, y: 0,
      soz: "Elektronlar salyangozdan yavaş.", bilgi: "Tel boyunca it, akımı artır.",
      ayr: "1 mm kalınlığında bakır telde 30 A akarken elektronların sürüklenme hızı saniyede yaklaşık 2,8 mm'dir. Motor yine de anında tepki verir, çünkü iten alan tel boyunca ışığa yakın hızda yayılır; tel baştan sona zaten elektron doludur. Atomların boyu ve sayısı ölçeksizdir.",
      X: function (X) { motorAc(X); X.SOL = 0.95; },
      tut: function () { return [MX + 21.35 * 0.004, 0.163 + 40.8 * 0.004, MZ]; }, sur: function (dx, dy) { this.A = sin(this.A + dy * 45, 0, 60); if (this.A > 25) this.oldu(); }, tus: function (y) { this.A = sin(this.A + y * 3, 0, 60); if (this.A > 25) this.oldu(); },
      adim: function (dt) { this.y += H.surukleme(this.A, 0.001) * 1000 * dt * 0.12; C.bz = 1; }, deger: function () { return f(this.A) + " A, saniyede " + f(H.surukleme(this.A, 0.001) * 1000, 1) + " mm"; }, yavas: "8 kat yavaş" },

    { id: "rotor", ad: "Rotor", yol: "e", renk: "#5b3350", kam: { h: [MX + 0.02, 0.163 + 64 * 0.004, MZ], d: 0.98, a: 74, e: 14 }, jest: "yatay", yuk: 0, isi: 25,
      soz: "Tuttukça daha çok akım çeker.", bilgi: "Fren pabucunu mile doğru sürükle.",
      ayr: "Kraken X60: boşta 6000 dev/dk, durma torku 7,09 N·m, durma akımı 366 A (12 V, trapez sürüş; üretici verisi). Mil yavaşladıkça ters gerilim azalır, akım büyür. Burada akım 120 A ile sınırlı. Fren şematiktir.",
      X: function (X) { motorAc(X); X.fren = 1 - k01(this.yuk / 0.12); X.frenVar = 1; X.gor = 0; X.motAk = 0.5; var A = this.m ? this.m.amp : 0; X.sarAk = 0.03 + A / 120 * 0.8; },
      tut: function () { return [MX + 0.1 + 0.03 * (1 - k01(this.yuk / 2.3)), 0.163 + 87 * 0.004, MZ + 0.02]; }, sur: function (dx) { this.yuk = sin(this.yuk - dx * 3.4, 0, 2.6); }, tus: function (y) { this.yuk = sin(this.yuk + y * 0.15, 0, 2.6); }, git: function () { this.yuk = 0; },
      adim: function (dt) { this.m = H.motorYuk(12, this.yuk, 120); this.r = (this.r == null ? 6000 : this.r) + (this.m.rpm - (this.r == null ? 6000 : this.r)) * Math.min(1, dt * 5); C.motAci += this.r / 6000 * dt * 9; if (this.r > 20) C.bz = 1; if (this.m.durdu) this.oldu(); },
      deger: function () { return f(Math.round((this.r || 0) / 10) * 10) + " dev/dk, " + f(this.m ? this.m.amp : 0) + " A"; } },

    { id: "disli", nokta: MW(-50, 106, 6), ad: "Dişliler", yol: "e", renk: "#1f5f63", kam: { h: MW(-42, 92, 0), d: 1.02, a: 66, e: 54 }, jest: "tur", merkez: function () { return MW(-62.7, 105, -16.4); }, w: 0,
      soz: "Hız burada kuvvete çevrilir.", bilgi: "Dişliyi sürükleyip çevir.", secenek: function () { return D.modul + " takılı, değiştir"; },
      ayr: "SDS MK4i modülünün gerçek diş sayıları: 14-50, 16-28, 15-45 (L3, 6,12:1). L2 6,75:1, L1 8,14:1. Oran büyüdükçe tekerlek yavaşlar, itme aynı oranda artar. Dişler 20 DP evolvent profildir; dış plaka görünmesin diye kesildi.",
      X: function (X) { X.robot = duz(UST, 0.163 + 60 * 0.004); X.kasa = duz(UST, 0.163 + 92 * 0.004); X.SOL = 0.7; X.SOLM = 0.2; X.SOLK = 0.75; X.iz = 1; },
      tut: function () { return MW(-62.7 + 24, 111, -16.4 + 16); }, sur: function (dx, dy, da, dt) { this.w = this.w * 0.6 + da / Math.max(0.008, dt) * 0.4; this.w = sin(this.w, -14, 14); this.elde = C.t; C.motAci -= da * 50 / 14; this.say(da); }, birak: function () {}, tus: function (y) { this.w = sin(this.w - y * 1.5, -14, 14); },
      say: function (da) { this.tur = (this.tur || 0) + Math.abs(da) * 50 / 14 / 2 / PI; if (this.tur > oran()) this.oldu(); },
      adim: function (dt) { if (C.t - (this.elde || -9) < 0.05 || Math.abs(this.w) < 0.02) return; C.motAci -= this.w * dt * 50 / 14; this.say(this.w * dt); this.w *= Math.exp(-dt * 0.7); C.bz = 1; },
      sec: function () { D.modul = sonrakiModul[D.modul]; C.yaz(); }, deger: function () { return "Motor " + f(this.tur || 0, 1) + " tur, tekerlek " + f((this.tur || 0) / oran(), 1) + " tur"; } },

    { id: "dis", ad: "Diş teması", yol: "e", renk: "#2a2020", kam: { h: MW(-86.5, 105.4, 4.4), d: 0.105, a: 68, e: 62 }, jest: "yatay", A: 0,
      soz: "Bütün yük bir iki dişin üstünde.", bilgi: "Sürükle, yükü artır; diş eğilsin.",
      ayr: "60 A'da motor 1,16 N·m verir; 14 dişli pinyonun bölüm yarıçapı 8,89 mm, dişe binen kuvvet yaklaşık 131 N. Renkler gerilmenin yerini gösterir: temas noktası ve diş dibi. Eğilme çok büyütüldü, renkler şematiktir.",
      X: function (X) { X.robot = duz(UST, 0.163 + 60 * 0.004); X.kasa = duz(UST, 0.163 + 92 * 0.004); X.SOL = 0.9; X.SOLM = 0.6; X.tk = this.A / 110 * 1.25; X.tb = this.A / 110 * 0.3; },
      tut: function () { return MW(-86.5, 113, 4.4); }, sur: function (dx) { this.A = sin(this.A + dx * 110, 0, 110); if (this.A > 70) this.oldu(); }, tus: function (y) { this.A = sin(this.A + y * 8, 0, 110); if (this.A > 70) this.oldu(); }, deger: function () { return f(this.A) + " A, dişte " + f(H.disKuvvet(this.A, 14)) + " N"; } },

    { id: "mil", nokta: MW(19, 50, 20), ad: "Tahrik mili", yol: "e", renk: "#4a1a1c", kam: { h: MW(16, 50, 20), d: 0.52, a: 58, e: 12 }, jest: "yatay", A: 0,
      soz: "Çelik mil de yay gibi burulur.", bilgi: "Sürükle, tork ver; çizgilere bak.",
      ayr: "Tahrik milinin çapı 11,2 mm. Burulma açısı θ = T × L / (G × J); 60 A'da bir derecenin onda birinden küçüktür, burada 300 kat büyütüldü. Kırmızı çizgiler yük yokken dümdüzdür. Hesapta yalnız iki dişli arasındaki 60 mm alındı.",
      X: function (X) { tekerAc(X); X.robot = duz(ON, G.yer.z - 0.12); X.mod = duz([-0.53, 0, -0.848], (G.yer.x + 0.066) * 0.53 + (G.yer.z + 0.076) * 0.848); X.kasa = duz(ON, G.yer.z - 0.12); X.bur = H.burulma(H.tork(this.A) * oran() / 3, 0.06, 0.0112) * RD * 300; X.milIz = this.A / 110 * 0.16; X.cz = 1; X.SOLM = 0.6; },
      tut: function () { return MW(19, 62, 24); }, sur: function (dx) { this.A = sin(this.A + dx * 110, 0, 110); if (this.A > 70) this.oldu(); }, tus: function (y) { this.A = sin(this.A + y * 8, 0, 110); if (this.A > 70) this.oldu(); }, deger: function () { var T = H.tork(this.A) * oran() / 3; return f(T, 1) + " N·m, " + f(H.burulma(T, 0.06, 0.0112), 2) + "° burulma"; } },

    { id: "hali", nokta: MW(10, -40, 12), ad: "Halı", yol: "e", renk: "#1f5f63", kam: { h: MW(4, -4, 0), d: 1.12, a: 74, e: 9 }, jest: "yatay", A: 0, s: { kay: false }, sr: 0, kayma: 0,
      soz: "Robotu halı iter.", bilgi: "Tekerleği öne doğru it.",
      gorev: "Tekerleği kaydırmadan sınıra dayan, 3 sn tut.",
      ayr: "Tekerlek en fazla sürtünme katsayısı × ağırlık kadar itebilir. 60 kg ve 1,1 katsayı (örnek) ile robot 647 N'da kayar. Kayan tekerlek yüzde 15 daha az iter (örnek), üstelik akım boşa gider. Akım sınırı tekerleği bu eşiğin altında tutar.",
      X: function (X) { tekerAc(X); X.ez = 0.02; X.its = this.s.kay ? 0.012 : this.A / 110 * 0.03; X.yon = 0; X.hali = 1; X.tk = 0; X.mod = duz(ON, 3); },
      tut: function () { return MW(26, -4, 24); }, sur: function (dx) { this.A = sin(this.A + dx * 90, 0, 110); }, tus: function (y) { this.A = sin(this.A + y * 1.5, 0, 110); }, git: function () { this.A = 0; },
      adim: function (dt) { var N = 60 * 9.81 / 4, itm = H.itme(this.A, oran()) / 4, s = this.s, ek = s.kay; H.tutunmaAdim(s, itm, N); this.kayma += ((s.kay ? 1 : 0) - this.kayma) * Math.min(1, dt * 8); if (this.kayma > 0.01) { C.motAci += this.kayma * dt * 40; C.bz = 1; }
        if (s.kay && !ek) { this.sr = 0; C.uyar("Kaydı: " + f(this.A) + " A halının tuttuğundan fazla. Akımı azalt."); } if (!s.kay && ek) C.uyar("");
        var o = itm / (H.MU * N); this.sr = !s.kay && o > 0.95 ? this.sr + dt : Math.max(0, this.sr - dt * 2); if (this.sr > 0) C.bz = 1; C.dolu(this.sr / 3); if (this.sr >= 3) { D.sinir = Math.floor(this.A); C.basardi(this, "Sınır burası: " + f(this.A) + " A. Bir tık fazlası patinaj."); } },
      deger: function () { return f(this.A) + " A, robot " + f(this.s.F * 4 || 0) + " N itiyor"; } },

    { id: "enkoder", nokta: MW(0, 117, 0), ad: "Mutlak enkoder", yol: "b", renk: "#2b4672", kam: { h: MW(4, 28, 0), d: 2.0, a: 62, e: 34 }, jest: "tur", merkez: function () { return MW(0, 20, 0); }, y: 137,
      soz: "Tekerlek nereye baktığını bilir.", bilgi: "Tekerleği tut, beyaz çizgiye çevir.", dugme: "Sıfırla",
      gorev: "Tekerleği düz ileri çevir, sonra sıfırla.",
      ayr: "CANcoder milin tepesindeki mıknatısı okur: bir tur 4.096 sayım, sayım başına 0,088°. Güç kesilse de açıyı unutmaz. Sıfırlarken bütün konik dişliler aynı yana bakmalı; biri ters kalırsa o tekerlek geriye iter. Kabul sınırı 1,5° örnek değerdir.",
      X: function (X) { X.robot = duz([-0.707, 0, -0.707], (G.yer.x + G.yer.z) * 0.707 - 0.03); X.kasa = duz([-0.707, 0, -0.707], (G.yer.x + G.yer.z) * 0.707 + 0.012); X.SOL = 0.55; X.SOLM = 0.2; X.SOLK = 0.6; X.yon = this.y; X.ciz = 1; X.geri = this.g ? 1 : 0; },
      tut: function () { var a = X0(this.y); return [G.yer.x + a[0] * 0.24, 0.12, G.yer.z + a[1] * 0.24]; },
      sur: function (dx, dy, da) { this.y -= da / RD; this.g = 0; }, tus: function (y) { this.y += y * 1; this.g = 0; },
      oyna: function () { var y = ((this.y % 360) + 540) % 360 - 180, t = Math.abs(y); if (t <= 1.5) { D.enk = 1; C.basardi(this, "Sıfır doğru. Robot artık düz gider."); } else if (t >= 178.5) { this.g = 1; C.uyar("Çizgi tuttu ama konik dişli ters yanda: bu tekerlek geriye iter."); } else C.uyar(f(t, 1) + "° kaçık. 10 metrede " + f(Math.abs(H.sapma(y, 10)), 1) + " m yana sapar."); },
      adim: function (dt) { if (this.g) { C.motAci -= dt * 14; C.bz = 1; } }, deger: function () { return "Ham sayım " + f(H.sayim(this.y + 58.4)); } },

    { id: "can", nokta: [0.95, 0.47, 0.28], ad: "CAN veri yolu", yol: "b", renk: "#1f5f63", kam: { h: [0.95, 0.5, 0.28], d: 0.62, a: -14, e: 26, ac: 1.1 }, jest: "yatay", n: 0.35, tm: 0,
      soz: "Bilgi iki bükülü telden geçer.", bilgi: "Sürükle, telleri birbirine bük.",
      gorev: "Kırmızı motor kablosunun parazitini sustur.",
      ayr: "CAN'de bit iki telin gerilim farkıdır: 3,5 V ve 1,5 V, fark 2 V. Büküm sıklaştıkça parazit iki tele eşit biner ve farkta silinir. Parazitin büyüklüğü ve büküm etkisi örnek değerdir; kablo yolu şematiktir.",
      X: function (X) { X.robot = duz(UST, 0.44); X.SOL = 0.97; X.SOLK = 0.8; X.tur = this.n; X.canGu = 0.9; X.bz = H.parazit(this.n) / 1.6; X.anaAk = 0.3; X.motAk = 0.9; },
      tut: function () { return [0.99, 0.5, 0.39]; }, sur: function (dx) { this.n = sin(this.n + dx * 9, 0, 11); }, tus: function (y) { this.n = sin(this.n + y * 0.6, 0, 11); },
      adim: function (dt) { C.bz = 1; var p = H.parazit(this.n); if (p < 0.1) this.tm += dt; else this.tm = 0; C.dolu(p < 0.1 ? this.tm / 1.2 : k01(1 - (p - 0.1) / 1.5) * 0.9); if (this.tm > 1.2) C.basardi(this, "Mesajlar temiz geçiyor. Tek yaptığın bükmekti."); },
      deger: function () { return "Parazit " + f(H.parazit(this.n), 2) + " V"; }, yavas: "yavaşlatıldı" },

    { id: "kp", nokta: [0.62, 0.22, -0.4], ad: "Kontrolcü", yol: "b", renk: "#5b3350", kam: { h: MW(4, 6, 0), d: 1.75, a: 90, e: 48 }, jest: null, kP: 0.03, q: { a: 0 }, kol: { ad: "kP, volt bölü derece", min: 0.02, max: 0.3, adim: 0.005 },
      soz: "Hata büyükse çok, küçükse az iter.", bilgi: "kP'yi ayarla, tekerleği 90° çevir.", dugme: "90° çevir",
      gorev: "0,20 sn'den kısa sürede dön, 3°'den fazla taşma.",
      ayr: "Systemcore her 20 ms'de açıyı okur, hatayı kP ile çarpar, voltu gönderir. Ölçüm bir döngü geç gelir; kP büyüdükçe bu gecikme salınıma dönüşür. Eylemsizlik, sürtünme ve 40 A sınırı örnek değerlerdir. Hareket 4 kat yavaş oynar. Yön oranı 150/7.",
      X: function (X) { X.robot = duz([-0.05, -0.2, -0.97], (G.yer.z - 0.02) * 0.97 + 0.05); X.robot = duz(ON, G.yer.z - 0.1); X.kasa = duz(UST, 0.163 + 30 * 0.004); X.disli = duz(UST, 0.163 + 60 * 0.004); X.mod = duz(UST, 0.163 + 40 * 0.004); X.SOL = 0.6; X.SOLM = 0.4; X.SOLK = 0.7; X.ciz = 1; X.hedefYon = 90; X.motor = duz(UST, 0.163 + 20 * 0.004); X.rotor = duz(UST, 0.163 + 20 * 0.004); },
      kolu: function (v) { if (v == null || this.o) return this.kP; this.kP = v; this.q = { a: 0 }; this.o = null; this.s = null; }, tus: function (y) { this.kolu(sin(Math.round((this.kP + y * 0.005) * 1000) / 1000, 0.02, 0.3)); C.yaz(); }, git: function () { this.o = null; },
      oyna: function () { this.o = H.yonDene(this.kP, 90); this.t = 0; this.q = { a: 0 }; this.s = null; C.uyar(""); },
      adim: function (dt) { var o = this.o; if (!o) return; C.bz = 1; this.t += dt / 4; var i = Math.min(o.iz.length - 1, Math.floor(this.t / o.dt)); this.q.a = o.iz[i]; C.dolu(Math.min(1, this.t / 0.6)); if (this.t < Math.min(1.1, Math.max(0.55, o.sure + 0.2))) return; this.s = o; this.o = null; C.dolu(0);
        if (o.sure <= 0.2 && o.asma <= 3) { D.kP = this.kP; C.basardi(this, "Hızlı ve sakin. Kontrolcü artık bu kP ile döner."); } else C.uyar(o.asma > 3 ? f(o.asma) + "° taştı, geri dönmek zorunda kaldı. kP fazla." : o.sure > 1.2 ? "Hedefe varamadan durdu: küçük hatada volt sürtünmeyi yenemedi." : f(o.sure, 2) + " sn sürdü. Biraz daha sert olabilir."); },
      deger: function () { return "kP " + f(this.kP, 3) + (this.o ? ", " + f(this.q.a) + "°" : this.s ? ", " + (this.s.sure > 1.2 ? f(this.q.a) + "°'de kaldı" : f(this.s.sure, 2) + " sn") : ""); }, yavas: "4 kat yavaş" },

    { id: "volan", nokta: [-0.883, 1.812, 0.3], ad: "Volan", yol: "a", renk: "#a92e26", eksen: "z", kam: { h: [-0.94, 1.81, 0.1], d: 2.3, a: 76, e: 9 }, jest: "tur", merkez: function () { return [-0.883, 1.812, 0.33]; }, r: 0, tp: -1,
      soz: "Volan enerjiyi dönerek saklar.", bilgi: "Tekerleği fırlatır gibi çevir, sonra topu ver.", dugme: "Topu ver",
      ayr: "Atıcı tekerlekleri, mil ve kapak şematiktir; çap 102 mm alındı. Enerji devrin karesiyle artar. Top enerjiyi alınca devir düşer; motor geri toplayana kadar ikinci atış kısa kalır. Eylemsizlik 0,0016 kg·m² ve top 215 g örnek değerlerdir. Top şematiktir.",
      X: function (X) { X.robot = duz(ON, 0.3); X.SOL = 0.25; X.kapak = D.kapak; X.topVar = 1; },
      tut: function () { return [-0.54 + 0.17, 1.863 + 0.05, 0.31]; }, sur: function (dx, dy, da) { this.r = sin(this.r + Math.abs(da) * 420, 0, 6000); }, tus: function (y) { this.r = sin(this.r + y * 400, 0, 6000); },
      oyna: function () { if (this.tp >= 0) return; if (this.r < 1500) { C.uyar("Volan çok yavaş, top içeride kalır. Önce hızlandır."); return; } C.uyar(""); this.tp = 0; this.v = H.cikisHizi(this.r); },
      adim: function (dt) { C.volan(this.r, dt); this.r *= Math.exp(-dt * 0.025); if (this.r < 15) this.r = 0; if (this.r) C.bz = 1; if (this.tp >= 0) { var e = this.tp; this.tp += dt / 1.1; if (e < 0.45 && this.tp >= 0.45) { var y = H.atisSonrasi(this.r); this.dus = this.r - y; this.r = y; C.uyar("Top " + f(this.v, 1) + " m/s ile çıktı. Volan " + f(this.dus) + " dev/dk kaybetti."); this.oldu(); } if (this.tp > 1.25) this.tp = -1; } C.topYol(this.tp, D.kapak); },
      deger: function () { return f(Math.round(this.r / 10) * 10) + " dev/dk, " + f(H.volanE(this.r)) + " J"; } },

    { id: "kapak", nokta: [-1.29, 2.1, 0], ad: "Atış kapağı", yol: "a", renk: "#4a1a1c", kam: { h: [8.1, 5.6, 0], d: 29, a: 80, e: 8, ac: 0.12 }, jest: "dikey", ac: 52, tur: 0, uz: 4.2, tp: -1, dar: 1.35,
      soz: "Kapak açısı topun yolunu seçer.", bilgi: "Yukarı aşağı sürükle, açıyı ayarla.", dugme: "At",
      gorev: "Volan 3.100 dev/dk'da. İki farklı uzaklıktan hedefe sok.",
      ayr: "Top, dönen tekerlekle duran kapak arasında yuvarlanır; bu yüzden tekerlek yüzey hızının yarısıyla çıkar. Yörüngede hava direnci hesaba katıldı. Hedefin ağzı 1,83 m (72 inç) yüksekte; hedefin biçimi şematik, top kütlesi örnektir.",
      X: function (X) { X.robot = duz(ON, 3); X.kapak = this.ac; X.hub = 1; X.uz = this.uz; X.topVar = 1; X.zem = 3.2; }, tut: function () { return [-0.1, 3.1, 0]; },
      sur: function (dx, dy) { if (this.tp < 0) this.ac = sin(this.ac + dy * 42, 40, 80); }, tus: function (y) { if (this.tp < 0) this.ac = sin(this.ac + y, 40, 80); }, git: function () { this.tp = -1; C.iz(0, null); C.iz(1, null); },
      oyna: function () { if (this.tp >= 0) return; C.uyar(""); this.y = H.yorunge(3100, this.ac, this.uz); this.tp = 0; if (C.iz0) C.iz(1, C.iz0); },
      adim: function (dt) { C.volan(3100, dt * 0.25); if (this.tp < 0) { C.topYol(-1); return; } C.bz = 1; this.tp += dt * 1.1; var y = this.y, i = Math.min(y.iz.length - 1, Math.floor(this.tp / y.dt)); C.topKoy(y.iz[i], 0); C.iz(0, y.iz.slice(0, i + 1)); if (this.tp < y.sure + 0.25) return; this.tp = -1; C.iz0 = y.iz;
        if (y.girdi) { D.kapak = this.ac; D.uz = this.uz; if (this.tur || this.bitti) { C.dolu(1); C.basardi(this, "Yaklaştın, daha dik attın. İkisi de içeride."); } else { this.tur = 1; this.uz = 3.2; C.dolu(0.5); C.iz(1, null); C.iz0 = null; C.uyar("İçeride. Robot şimdi 1 metre yakında."); } } else C.uyar(y.carpti ? "Hedefin yanına çarptı: tepeye varmadan ulaştı." : y.x && y.x > this.uz ? f(y.x - this.uz, 1) + " m uzun kaldı." : f(this.uz - (y.x || y.xs), 1) + " m kısa kaldı."); },
      deger: function () { return "Çıkış açısı " + f(this.ac) + "°, uzaklık " + f(this.uz, 1) + " m"; } },

    { id: "kosu", nokta: [1.0, 0.05, 1.3], ad: "On metre", yol: "e", renk: "#1f5f63", kam: { h: [0.6, 0.9, 0], d: 12, a: 66, e: 10, ac: 0.25 }, jest: null, A: 40, kol: { ad: "Motor başına akım sınırı, amper", min: 30, max: 110, adim: 1 },
      soz: "Aküden halıya, hepsi birden.", bilgi: "Akım sınırını ve dişliyi seç, sonra sür.", dugme: "Sür", secenek: function () { return D.modul + " dişli"; },
      gorev: "10 metreyi 2,26 sn'nin altında bitir. Patinaj yok, akü 8,5 V'un altına inmesin.",
      ayr: "Hesapta motorun hız ve akım eğrisi, dişli oranı, halının tutunma sınırı ve akünün iç direnci birlikte var. 60 kg, 1,1 sürtünme, 0,018 Ω örnek değerlerdir. Sürtünme kayıpları ve hava direnci alınmadı.",
      X: function (X) { X.cizgi = 1; X.zem = 2.2; X.eks = 1; }, kolu: function (v) { if (v == null) return this.A; if (!this.o) this.A = v; }, tus: function (y) { if (!this.o) { this.A = sin(this.A + y, 30, 110); C.yaz(); } }, sec: function () { if (this.o) return; D.modul = sonrakiModul[D.modul]; C.yaz(); }, git: function () { this.o = null; C.kay = 0; },
      oyna: function () { if (this.o) return; D.kosu = this.A; this.o = H.kosu({ modul: D.modul, amp: this.A, kg: 60 }, 10); this.t = 0; this.s = null; C.uyar(""); C.kay = 0; },
      adim: function (dt) { var o = this.o; if (!o) return; C.bz = 1; this.t += dt; var i = Math.min(o.iz.length - 1, Math.floor(this.t / o.dt)); C.kay = o.iz[i][0]; C.titre = this.t < o.kayma ? 1 : 0; C.dolu(C.kay / 10); if (this.t < o.sure + 0.5) return; this.o = null; this.s = o; var L = [];
        if (o.kayma > 0.02) L.push("Kalkışta tekerlek kaydı: akım halıdan fazla."); else if (o.enAz < 8.5) L.push("Akü " + f(o.enAz, 1) + " V'a düştü. Biraz az akım iste."); else if (o.sure > 2.26 - 1e-6) L.push(f(o.sure, 2) + " sn. " + (D.modul === "L3" ? "Akıma biraz daha yer var." : "Bu dişli yolun sonunda hızını tüketiyor.")); if (L.length) C.uyar(L[0]); else { C.basardi(this, f(o.sure, 2) + " sn. Akım, dişli ve halı aynı anda sınırda."); } },
      deger: function () { return this.o ? f(Math.min(this.t, this.o.sure), 2) + " sn, " + f(this.o.iz[Math.min(this.o.iz.length - 1, Math.floor(this.t / this.o.dt))][1], 1) + " m/s" : f(this.A) + " A" + (this.s ? ", " + f(this.s.sure, 2) + " sn, " + f(this.s.enAz, 1) + " V" : ""); } },

    { id: "sonuc", nokta: [0.2, 2.0, -0.7], ad: "Sahada", yol: "a", renk: "#5b3350", kam: { h: [8.1, 5.4, 0], d: 29, a: 72, e: 9, ac: 0.12 }, jest: null, dar: 1.35, t: null,
      soz: "Dışarıdasın. Ayarların sahada.", bilgi: "Robot senin bıraktığın gibi sürer ve atar.", dugme: "Maçı başlat",
      ayr: "Sürüş, akım sınırı ve dişli son bıraktığın değerlerle; atış, kapak durağındaki son isabetli açıyla hesaplanır. Enkoder sıfırlanmadıysa robot 6° kaçık gider. Ayarlamadığın her şey fabrika ayarında kalır.",
      X: function (X) { X.cizgi = 1; X.zem = 3; X.hub = 1; X.kapak = D.kapak; X.topVar = 1; X.uz = 4.2; }, git: function () { this.t = null; C.kay = 0; C.sap = 0; C.iz(0, null); C.iz(1, null); }, gel: function () { this.o = null; C.kay = 0; },
      oyna: function () { if (this.t != null) return; C.iz(0, null); this.o = H.kosu({ modul: D.modul, amp: D.kosu || 40, kg: 60 }, 10); var u = D.uz || 4.2; this.u = u; this.y = H.yorunge(3100, D.kapak, u); this.t = 0; C.uyar(""); },
      adim: function (dt) { if (this.t == null) { C.topYol(-1); if (!this.o) { C.kalan = 0; } return; } C.bz = 1; this.t += dt; var o = this.o, i = Math.min(o.iz.length - 1, Math.floor(this.t / o.dt)); C.kay = o.iz[i][0]; C.kalan = 10 - C.kay + (this.u - 4.2); C.sap = D.enk ? 0 : H.sapma(6, C.kay); C.titre = this.t < o.kayma ? 1 : 0; C.volan(3100, dt * 0.25); var t = this.t - o.sure - 0.5; if (t < 0) { C.topYol(-1); return; } C.kalan = this.u - 4.2; var y = this.y, j = Math.min(y.iz.length - 1, Math.floor(t * 1.1 / y.dt)); C.topKoy(y.iz[j], 0); C.iz(0, y.iz.slice(0, j + 1)); if (t * 1.1 < y.sure + 0.4) return; this.t = null;
        C.uyar(!D.enk ? "Robot " + f(H.sapma(6, 10), 1) + " m yana kaydı, top hedefi görmedi. Enkoderi sıfırla." : !y.girdi ? "Düz gitti ama top girmedi. Atış kapağına uğra." : f(o.sure, 2) + " sn'de vardı, topu soktu. Hepsi senin ayarın."); if (D.enk && y.girdi) this.oldu(); },
      deger: function () { return this.t != null ? f(C.kay, 1) + " m" : D.modul + ", " + f(D.kosu || 40) + " A, " + f(D.kapak) + "°"; } }
  ];
  function X0(y) { return [Math.cos(y * RD), Math.sin(y * RD)]; }
};
