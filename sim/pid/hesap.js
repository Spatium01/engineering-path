/* PID sensin: motorlu kol, elle sürme ve kontrolcü. Birimler SI (rad, s, V, N·m, kg). Çizim yok; tarayıcıda ve node'da çalışır.
   Bütün sayılar örnek değerdir: kütle, dişli, motor, gecikme. */
var HESAP = (function () {
  "use strict";
  var DT = 0.0025, RAD = Math.PI / 180, G = 9.81, L = 0.8, KOL = { kg: 3.4, m: 0.46, J: 1.0 }; /* m: ağırlık merkezinin mafsala uzaklığı */
  var KT = 5.2, KE = 0.55, KF = 0.7, VM = 12; /* N·m/V, V/(rad/s), sürtünme N·m, en çok gerilim */
  var DONGU = 0.02, ALGI = 0.02, EL = 0.06, ALT = -45 * RAD, UST = 115 * RAD, BANT = 3, IBOLGE = 20 * RAD; /* kontrol döngüsü, algılayıcı ve el gecikmesi (s); durulma bandı (derece); I yalnız hedefe 20 dereceden yakınken birikir, dışında sıfırlanır (WPILib IZone) */
  function kis(v, a, b) { return v < a ? a : v > b ? b : v; }
  function vir(v, n) { return v.toFixed(n || 0).replace(".", ","); }
  var A = { T: 10, olay: [{ t: 0, hedef: 40 }, { t: 5, itme: 2.6 }] };
  /* ayar: oyuncunun sürgüleri; sart: aşma, durulma (s), kalan hata (derece) */
  var GOREV = [
    { ad: "Önce sen", ayar: [], sen: A, ke: 1.1, el: 2, soz: "Fareyi sahnede yukarı aşağı oynat: motora verdiğin gerilim bu. Kolu yeşil bölgede toplam 2 sn tut.", n: "Kol ağır, geç tepki veriyor ve sürekli düşmek istiyor; bunu saniyede 50 kez düzelten bir şey lazım." },
    { ad: "Yalnız P", ayar: ["P"], sen: A, sart: { kalan: 17 }, soz: "P hedefe uzaklık kadar iter. Kalan hatayı 17 derecenin altına indir.", n: "P uzaklık varken iter; hedefe varınca itme biter, yerçekimi kolu biraz aşağıda tutar." },
    { ad: "D frenler", ayar: ["P", "D"], sen: A, sart: { kalan: 7, asma: 1, salinim: 1 }, soz: "D hıza karşı koyar. Kol hedefi geçmesin, sallanmadan dursun.", n: "P iter, D hızlanan kolu yavaşlatır; fazlası gecikme yüzünden kolu titretir." },
    { ad: "Yerçekimini taşı", ayar: ["P", "D", "G"], sen: A, sart: { kalan: 1, asma: 3, durul: 1 }, soz: "kG kolun ağırlığını taşır; hata sıfırken bile iter.", n: "Ağırlığı kG taşıyınca P'ye yalnız küçük hatalar kaldı, kol tam hedefte durdu." },
    { ad: "Beklenmeyen yük", ayar: ["P", "I", "D", "G"], sen: { T: 12, olay: [{ t: 0, hedef: 40 }, { t: 4, yuk: 2 }] }, sart: { kalan: 1, asma: 3, durul: 1 }, soz: "Kolun ucuna bilinmeyen bir ağırlık konacak. I biriken hatayı kapatır, fazlası aşırtır.", n: "I küçük hatayı biriktirip ağırlığı taşıyacak gerilimi kendi buldu." },
    { ad: "Yeni kol", kol: { kg: 5.4, m: 0.46, J: 1.7 }, ayar: ["P", "I", "D", "G"], sen: { T: 15, olay: [{ t: 0, hedef: 70 }, { t: 4, hedef: 0 }, { t: 7.5, yuk: 1 }, { t: 11, itme: 2.6 }] }, sart: { kalan: 1, asma: 4, durul: 0.9 }, soz: "Kola çelik levha takıldı, eski sayılar tutmaz. İki hedef, bir ağırlık, bir darbe: dört sayı hepsine yetsin.", n: "kG taşıdı, P itti, D frenledi, I artığı kapattı. Kol değişince sayılar da değişir." }
  ];
  var ARALIK = { P: [0, 60, 1], I: [0, 80, 1], D: [0, 8, 0.1], G: [0, 6, 0.1] };

  /* k: {P, I, D, G} ya da null (elle: this.el gerilimi) */
  function Kol(g, k) { this.g = g; this.kol = g.kol || KOL; this.ke = g.ke || KE; this.k = k; this.sen = g.sen; this.t = 0; this.q = ALT; this.w = 0; this.V = 0; this.el = 0; this.kg = 0; this.hedef = ALT; this.pay = { P: 0, I: 0, D: 0, G: 0 }; this.top = 0; this.son = 0; this.i = 0; this.gec = []; this.elGec = []; this.qo = ALT; this.wo = 0; this.iz = []; this.yon = 1; this.bant = 0; this.bitti = false; this.adimlar = []; }
  Kol.prototype.kontrol = function () { /* 20 ms'de bir, gecikmiş ölçümle */
    var o = this.gec[Math.max(0, this.gec.length - 1 - Math.round(ALGI / DT))], k = this.k, p = this.pay, e = this.hedef - o; this.wo += ((o - this.qo) / DONGU - this.wo) * 0.6; this.qo = o;
    this.top = Math.abs(e) < IBOLGE ? this.top + e * DONGU : 0; p.P = (k.P || 0) * e; p.I = (k.I || 0) * this.top; p.D = -(k.D || 0) * this.wo; p.G = (k.G || 0) * Math.cos(o); this.V = kis(p.P + p.I + p.D + p.G, -VM, VM);
  };
  Kol.prototype.adim = function () {
    if (this.bitti) return; var s = this, o = this.sen.olay[this.i], J, tork, a; if (this.sen.olay[this.i] && this.t >= o.t - 1e-9) { this.i++; if (o.hedef != null) { this.yon = o.hedef * RAD > this.q ? 1 : -1; this.hedef = o.hedef * RAD; } if (o.yuk) { this.kg = o.yuk; this.w = this.w * this.kol.J / (this.kol.J + o.yuk * L * L) - o.yuk * L * 1.2 / (this.kol.J + o.yuk * L * L); } if (o.itme) this.w -= o.itme / (this.kol.J + this.kg * L * L); this.adimlar.push({ t: this.t, o: o, asma: 0, durul: 0, kalan: 0 }); }
    this.gec.push(this.q); if (this.k) { if (this.t >= this.son - 1e-9) { this.kontrol(); this.son += DONGU; } } else { this.elGec.push(this.el); this.V = kis(this.elGec[Math.max(0, this.elGec.length - 1 - Math.round(EL / DT))], -VM, VM); }
    J = this.kol.J + this.kg * L * L; tork = KT * (this.V - this.ke * this.w) - (this.kol.kg * this.kol.m + this.kg * L) * G * Math.cos(this.q);
    if (Math.abs(this.w) < 0.004 && Math.abs(tork) < KF) this.w = 0; else { a = (tork - KF * Math.sign(this.w || tork)) / J; var w = this.w + a * DT; if (this.w * w < 0 && Math.abs(tork) < KF) w = 0; this.w = w; }
    this.q += this.w * DT; if (this.q < ALT) { this.q = ALT; if (this.w < 0) this.w = 0; } if (this.q > UST) { this.q = UST; if (this.w > 0) this.w = 0; } this.t += DT;
    /* ölçüler */
    var e = (this.q - this.hedef) / RAD, d = this.adimlar[this.adimlar.length - 1]; if (d.o.hedef != null) d.asma = Math.max(d.asma, e * this.yon); if (Math.abs(e) > BANT) d.durul = this.t - d.t; var sn = this.sen.olay[this.i]; if (this.t > (sn ? sn.t : this.sen.T) - 0.6) { if (Math.abs(e) > Math.abs(d.kalan)) d.kalan = e; } if (Math.abs(e) <= 8) this.bant += DT;
    if (Math.round(this.t / DT) % 8 === 0) this.iz.push(this.q / RAD); if (this.t >= this.sen.T - 1e-9) { this.t = this.sen.T; this.bitti = true; }
  };
  /* aşma: bütün hareketler ve darbelerden sonra; yük konunca kolun alçalması aşma sayılmaz. kalan: her olaydan hemen önceki en kötü hata; salınım: son saniyedeki tepe farkı */
  Kol.prototype.olc = function () {
    var s = this.iz.slice(-50), asma = 0, durul = 0, kalan = 0; this.adimlar.forEach(function (d) { if (Math.abs(d.kalan) > Math.abs(kalan)) kalan = d.kalan; if (d.o.hedef != null) { asma = Math.max(asma, d.asma); durul = Math.max(durul, d.durul); } }); 
    if (this.g.ayar && this.g.ayar.indexOf("I") >= 0) { /* I'nın birikmesi yükten sonra da aşırtır */ asma = Math.max(asma, this.yukAsma()); }
    return { asma: asma, durul: durul, kalan: Math.abs(kalan), yon: kalan, salinim: s.length ? Math.max.apply(null, s) - Math.min.apply(null, s) : 99, bant: this.bant };
  };
  Kol.prototype.yukAsma = function () { var y = this.sen.olay.filter(function (o) { return o.yuk; })[0], h, s; if (!y) return 0; h = this.sen.olay.filter(function (o) { return o.hedef != null && o.t <= y.t; }).pop().hedef; s = this.iz.slice(Math.round(y.t / 0.02), Math.round((y.t + 3.4) / 0.02)); return s.length ? Math.max(0, Math.max.apply(null, s) - h) : 0; };
  Kol.prototype.sonuclar = function () { /* [ad, yazı, tamam mı] */
    var o = this.olc(), s = this.g.sart, l = []; if (!s) return [["Bölgede", vir(o.bant, 1) + " / " + this.g.el + " sn", o.bant >= this.g.el]];
    l.push(["Kalan hata", vir(o.kalan, 1) + "°", o.kalan <= s.kalan, s.kalan]); if (s.asma != null) l.push(["Aşma", vir(o.asma, 1) + "°", o.asma <= s.asma, s.asma]); if (s.durul != null) l.push(["Durulma", o.durul > 3.2 ? "Durulmadı" : vir(o.durul, 2) + " sn", o.durul <= s.durul, s.durul]); if (s.salinim != null) l.push(["Sallanma", vir(o.salinim, 1) + "°", o.salinim <= s.salinim, s.salinim]); return l;
  };
  Kol.prototype.basari = function () { return this.bitti && this.sonuclar().every(function (r) { return r[2]; }); };
  /* Tutmayan ölçünün katsayısı: aynı deney o katsayı azaltılarak yeniden koşulur, belirti gerçekten azalıyorsa o suçlanır. Döner: [belirti, katsayı ya da ""] */
  Kol.prototype.suclu = function () {
    var g = this.g, k = this.k, o = this.olc(), s = g.sart; function az(a, c, b) { var y = Object.assign({}, k); if (!k[a]) return Infinity; y[a] *= c; return oyna(g, y).olc()[b]; }
    if (o.salinim > 1.5) { var p, d; if (az("I", 0, "salinim") <= 1.5) return ["salinim", "I"]; p = az("P", 0.5, "salinim"); d = az("D", 0.5, "salinim"); return ["salinim", Math.min(p, d) > o.salinim * 0.7 ? "" : d < p ? "D" : "P"]; }
    if (o.yon > s.kalan && az("G", 0.5, "yon") < o.yon * 0.7) return ["kalan", "G"];
    if (s.asma != null && o.asma > s.asma) return ["asma", az("I", 0, "asma") < o.asma * 0.5 ? "I" : ""];
    return [o.kalan > s.kalan ? "kalan" : s.durul != null && o.durul > s.durul ? "durul" : "salinim", ""];
  };
  Kol.prototype.neden = function () { /* tek cümle: ilk tutmayan ölçünün nedeni */
    if (this.basari()) return this.g.n; var o = this.olc(), s = this.g.sart, c, b; if (!s) return this.elNeden(o); c = this.suclu(); b = c[1];
    if (c[0] === "salinim") return b === "I" ? "Biriken I fazla hızlı büyüyor ve kolu hedefin iki yanında sallıyor." : b === "D" ? "Ölçüm biraz geç geliyor; bu kadar sert D geç frenliyor ve kolu titretiyor." : b === "P" ? "P çok sert itiyor, kol hedefin iki yanında sallanıyor." : "Kol tam durmadı, " + vir(o.salinim, 1) + "° sallandı.";
    if (c[0] === "asma") return b === "I" ? "Birikmiş I kolu hedefin " + vir(o.asma, 1) + "° üstüne taşıdı." : "Kol yavaşlayamadı, hedefi " + vir(o.asma, 1) + "° geçti.";
    if (c[0] === "kalan") return o.yon < 0 ? "Kol hedefin " + vir(o.kalan, 1) + "° altında kaldı: bu hatada itme, ağırlığa ancak denk geliyor." : "Kol hedefin " + vir(o.kalan, 1) + "° üstünde kaldı" + (b ? ": taşıma gereğinden çok itiyor." : ".");
    return "Kol hedefe geç oturdu, hareket " + (o.durul > 3 ? "hiç durulmadı." : vir(o.durul, 2) + " sn sürdü.");
  };
  Kol.prototype.elNeden = function (o) { /* elle: ilk saniyeden sonra gerilim hiç oynamadıysa sabit tutulmuştur; hedefin iki yanına da taştıysa sallanmıştır */
    var v = this.elGec.slice(Math.round(1 / DT)), h = this.hedef / RAD, iz = this.iz.slice(50), ust = Math.max.apply(null, iz) > h + 8, alt = Math.min.apply(null, iz) < h - 8, bas = "Kol yeşil bölgede " + vir(o.bant, 1) + " sn kaldı. ";
    if (Math.max.apply(null, v) - Math.min.apply(null, v) < 0.6) return bas + "Sabit gerilim yetmez: kol yükseldikçe ağırlığın etkisi azalır."; return bas + (ust && alt ? "Kol hızlanınca itmeyi erken azalt." : ust ? "Hep yukarıda kaldı, gerilimi biraz düşür." : "Hep aşağıda kaldı, biraz daha gerilim ver.");
  };
  /* Önce çiz, sonra bak. c: oyuncunun çizgisi, iz ile aynı aralıkta (20 ms) derece, çizilmeyen yer boş. Yalnız çizilen yer karşılaştırılır; en büyük ayrılık tek cümleyle söylenir. */
  function fark(c, m) {
    var iz = m.iz, ol = m.sen.olay, h = ol[0].hedef, uc = Math.round((ol[1] ? ol[1].t : m.sen.T) / 0.02), dolu = [], ilk, l = [], a, b, k, i, en = ol.map(function () { return 0; }), tam;
    for (i = 0; i < iz.length; i++) if (c[i] != null) dolu.push(i); if (dolu.length < 25) return ""; ilk = dolu.filter(function (i) { return i < uc; }); tam = ilk.length > 50 && ilk[ilk.length - 1] > uc - 15;
    function al(f, n) { return ilk.slice(n).map(function (i) { return f[i]; }); } function ust(d) { return Math.max.apply(null, d); } function sal(f) { var d = al(f, -50); return ust(d) + ust(d.map(function (v) { return -v; })); }
    function yer(e) { return Math.round(Math.abs(e)) + "° " + (e < 0 ? "altında" : "üstünde"); } function ekle(buyuk, soz) { l.push([Math.abs(buyuk), soz]); }
    if (ilk.length > 24) { a = Math.max(0, ust(al(c)) - h); b = Math.max(0, ust(al(iz)) - h); if (Math.abs(a - b) >= 4) ekle(a - b, a < 2 ? "Sen taşmaz sandın, " + Math.round(b) + "° taştı." : "Sen " + Math.round(a) + "° taşar sandın, " + (b < 1 ? "taşmadı." : Math.round(b) + "° taştı.")); }
    if (tam) { a = sal(c); b = sal(iz); if (a < 5 && b < 5) { a = al(c, -30).reduce(function (x, y) { return x + y; }) / 30 - h; b = al(iz, -30).reduce(function (x, y) { return x + y; }) / 30 - h; k = m.olc().yon; if (Math.abs(k - b) < 4) b = k; /* karttaki sayıyla aynı */ if (Math.abs(a - b) >= 4) ekle(a - b, "Sen " + (Math.abs(a) < 3 ? "hedefte durur" : yer(a)) + " sandın, " + (Math.abs(b) < 1.5 ? "hedefte durdu." : yer(b) + " kaldı.")); }
      else if (a < 4 && b >= 5) ekle(b, "Sen durur sandın, hâlâ " + Math.round(b) + "° sallanıyordu."); else if (b < 1.5 && a >= 5) ekle(a, "Sen sallanır sandın, kol durdu."); }
    dolu.forEach(function (i) { var d = iz.slice(Math.max(0, i - 12), i + 13), f = Math.max(c[i] - ust(d), -ust(d.map(function (v) { return -v; })) - c[i]); var k = ol.filter(function (o) { return o.t <= (i + 1) * 0.02; }).length - 1; en[k] = Math.max(en[k], f); }); /* çeyrek saniye erken ya da geç olmak ayrılık sayılmaz */
    if (!l.length) en.some(function (f, k) { if (!k || f < (ol[k].yuk ? 4 : 8)) return false; ekle(f, (ol[k].yuk ? "Ağırlık konunca" : ol[k].itme ? "Darbeden sonra" : "Hedef değişince") + " ayrıldınız: arada " + Math.round(f) + "° var."); return true; }); /* ilk harekette ayrılınmadıysa sonraki ilk olay */
    if (l.length) return l.sort(function (x, y) { return y[0] - x[0]; })[0][1];
    function varis(f) { return ilk.filter(function (i) { return f[i] >= h - BANT; })[0]; } a = varis(c); b = varis(iz); if (ilk[0] < 10 && a != null && b != null && Math.abs(a - b) >= 15) return "Sen " + vir((a + 1) * 0.02, 1) + " sn’de varır sandın, " + vir((b + 1) * 0.02, 1) + " sn’de vardı.";
    return en[0] >= 8 ? "Yolda ayrıldınız: arada " + Math.round(en[0]) + "° var." : "Tahminin tuttu.";
  }
  function oyna(g, k) { var m = new Kol(g, k); while (!m.bitti) m.adim(); return m; }
  return { ELV: 8, DT: DT, RAD: RAD, L: L, VM: VM, KT: KT, KOL: KOL, G: G, ALT: ALT, UST: UST, GOREV: GOREV, ARALIK: ARALIK, Kol: Kol, oyna: oyna, fark: fark, kis: kis, vir: vir, tasi: function (k) { return k.kg * k.m * G / KT; } };
})();
if (typeof module !== "undefined") module.exports = HESAP;
