/* Robotu kodla: komut kartlarını sıraya diz, robot örnek sahada tam onu yapsın. Yanlış sıra robotu gerçekten yanlış yere götürür.
   Kaynaklı (WPILib Commands v2, 2026-12-29'da okundu): Commands.sequence, deadline, either, waitSeconds ve withTimeout adları; deadline'ın ilk komut bitince ötekini kesmesi; aynı alt sistemi isteyen iki komutun birlikte çalışmaması.
   Örnek değerler: saha 7 × 4 m, robot 88 cm, hareket süreleri, toplama 1 sn, atış 1,2-3,5 m, algılayıcı 2,2 m. Hiçbir sezonun sahası değildir.
   Kayıt: "ep-kodla" bitirilen görevlerin kimlikleri. */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var PI = Math.PI, DT = 0.02, EN = 7, BOY = 4, YARI = 0.44, UZAK = 3.5, YAKIN = 1.2, HR = 0.3;
  var KAYNAK = [["WPILib, Command Compositions", "https://docs.wpilib.org/en/stable/docs/software/commandbased/commands-v2/command-compositions.html"], ["WPILib, Commands.java", "https://github.com/wpilibsuite/allwpilib/blob/main/commandsv2/src/main/java/org/wpilib/command2/Commands.java"]];
  /* ad, simge, istediği alt sistem, Java karşılığı (birlikteyken süre sınırı yazılmaz) */
  var KOMUT = { /* genis: destede tam satır */
    ile1: { ad: "İlerle 1 m", s: "ileri", alt: "surus", d: 1, j: "surus.ilerle(1)" }, ile2: { ad: "İlerle 2 m", s: "ileri", alt: "surus", d: 2, j: "surus.ilerle(2)" }, ile3: { ad: "İlerle 3 m", s: "ileri", alt: "surus", d: 3, j: "surus.ilerle(3)" },
    ile4: { ad: "İlerle 4 m", s: "ileri", alt: "surus", d: 4, j: "surus.ilerle(4)" },
    sol: { ad: "Sola dön 90°", s: "sol", alt: "surus", a: PI / 2, j: "surus.don(90)" }, sag: { ad: "Sağa dön 90°", s: "sag", alt: "surus", a: -PI / 2, j: "surus.don(-90)" },
    topla: { ad: "Topla", s: "topla", alt: "toplayici", sn: 1, j: "toplayici.topla()", son: ".withTimeout(1)" }, at: { ad: "At", s: "at", alt: "atici", sn: 1.6, j: "atici.at()" }, bekle: { ad: "Bekle 3 sn", s: "bekle", alt: "", sn: 3, j: "Commands.waitSeconds(3)" },
    dolas: { ad: "Yandan dolaş", s: "dolas", alt: "surus", d: 4, yan: 1.1, j: "surus.dolas(4)" }, kosul: { ad: "Doluysa dolaş, boşsa düz", s: "kosul", alt: "surus", genis: 1, j: "Commands.either(surus.dolas(4), surus.ilerle(4), algilayici::yolDolu)" },
    tekrar: { ad: "Dolana kadar: ilerle 1 m, topla", s: "tekrar", alt: "surus", genis: 1, j: "Commands.sequence(\n    surus.ilerle(1),\n    toplayici.topla().withTimeout(1))\n    .repeatedly().until(toplayici::dolu)" },
    acilsin: { ad: "Yol açılana kadar bekle", s: "bekle", alt: "", genis: 1, j: "Commands.waitUntil(algilayici::yolBos)" },
    gor3: { ad: "İlerle 3 m, engel görürsen dur", s: "gor", alt: "surus", genis: 1, d: 3, gor: 1, j: "surus.ilerle(3)\n      .until(algilayici::engelYakin)" }
  };
  /* r: başlangıç [x, y, yön°], h: varılacak halka, hedef: pota, top: yerdeki toplar, yuk: robottaki top, gol: girmesi gereken, getir: robotta kalması gereken, eng: denemelere göre öteki robot, e: onun sözle anlatımı */
  var GOREV = [
    { id: "halka", s: "Halkaya git", k: ["ile1", "sag", "ile2", "sol"], r: [1, 1, 0], h: [3, 2], n: "Sıra değişince robot başka yere gider: önce ilerlemek ile önce dönmek aynı şey değil." },
    { id: "getir", s: "Topu al, halkaya getir", k: ["sol", "ile1", "topla", "sag", "ile2"], r: [5, 3, 180], h: [3, 2], top: [[2.3, 3]], getir: 1, n: "Sol ve sağ, robotun kendi soluna ve sağına göredir." },
    { id: "at", s: "Topu al, potaya at", k: ["at", "sag", "ile2", "topla", "ile1"], r: [1, 1, 90], hedef: [4, 2], top: [[1, 2.7]], gol: 1, n: "Atıcı baktığı yöne atar. Önce dön, sonra at." },
    { id: "bekle", s: "Öteki robota çarpmadan halkaya git, at", k: ["ile3", "sol", "at", "bekle"], r: [1, 2, 0], h: [4, 2], hedef: [5.7, 2], yuk: 1, gol: 1, eng: [function (t) { return [2.5, 3.5 - 3 * yumusak((t - 0.3) / 2.7)]; }], e: "Öteki robot yolunu kesip geçiyor.", n: "Beklemek de bir komuttur: süre dolar, sıradaki başlar." },
    { id: "birlikte", s: "Giderken topla: üç top da potaya", k: ["topla", "sol", "ile3", "at"], bag: 1, r: [1, 1, 0], hedef: [4, 3.5], top: [[2.3, 1], [3.1, 1], [3.9, 1]], gol: 3, n: "Sürüş ve toplayıcı ayrı parçalar, birlikte çalışabilir. Sürüş bitince satır biter." },
    { id: "kosul", s: "Topu potaya at. Yol bazen dolu.", k: ["at", "ile4", "dolas", "topla", "kosul"], r: [0.7, 2, 0], hedef: [6.6, 2], top: [[5.42, 2]], gol: 1, eng: [function () { return [2.7, 3.1]; }, function () { return [2.7, 2]; }], den: ["yol boş", "yol dolu"], e: "Öteki robot bazen yolun üstünde duruyor.", n: "Koşul, robotun gördüğüne göre iki yoldan birini seçer." },
    { id: "tekrar", s: "Üç topu da topla, potaya at", k: ["sol", "topla", "tekrar", "at", "ile1"], r: [0.7, 1, 0], hedef: [3.7, 3.4], top: [[2.5, 1], [3.5, 1], [4.5, 1]], gol: 3, n: "Tekrar, aynı iki işi robot dolana kadar yineler. Kaç kez olacağını sen saymazsın." },
    { id: "yetis", s: "Yol kapanmadan geç, topu potaya at", k: ["ile2", "topla", "at", "ile1", "sol"], bag: 1, r: [1, 1, 0], hedef: [4, 3.5], top: [[2.75, 1]], gol: 1, eng: [function (t) { return [2.8, 3.5 - 2.5 * yumusak((t - 1.7) / 2.4)]; }], e: "Öteki robot birazdan yolunu kapatacak.", n: "İki işi birlikte yapmak zaman kazandırır. Teker teker yapınca yol kapanıyordu." },
    { id: "acilsin", s: "Yol açılınca geç. Ne zaman, belli değil.", k: ["ile3", "bekle", "acilsin", "at", "topla"], r: [1, 2, 0], h: [4, 2], hedef: [5.7, 2], top: [[1.75, 2]], gol: 1, eng: [function (t) { return [3, 2 + 1.5 * yumusak((t - 0.4) / 1.8)]; }, function (t) { return [3, 2 + 1.5 * yumusak((t - 5.6) / 1.8)]; }], den: ["yol erken açılıyor", "yol geç açılıyor"], e: "Öteki robot yolun üstünde duruyor, bir süre sonra çekilecek.", n: "Süre saymak yerine yola bakan robot, yol ne zaman açılırsa açılsın geçer." },
    { id: "guvenli", s: "Topu al, at. Öteki robota çarpma.", k: ["ile3", "at", "gor3", "topla", "ile1"], bag: 1, r: [0.7, 2, 0], hedef: [6.4, 2], top: [[2.4, 2]], gol: 1, eng: [function () { return [4.3, 3.3]; }, function () { return [4.3, 2]; }], den: ["yol boş", "yol dolu"], e: "Öteki robot bazen yolun üstünde duruyor.", n: "Güvenli duruş: robot önü kapanınca komutu yarıda keser, sıradaki karta geçer." }
  ];
  function yumusak(u) { u = Math.max(0, Math.min(1, u)); return u * u * u * (10 - 15 * u + 6 * u * u); } /* durarak başlar, durarak biter */
  function ilk(g, d) { return { x: g.r[0], y: g.r[1], h: g.r[2] * PI / 180, t: 0, d: d || 0, yuk: g.yuk || 0, gol: 0, top: (g.top || []).map(function (q) { return { x: q[0], y: q[1], z: 0.075, vx: 0, vy: 0, s: "yer" }; }).concat(g.yuk ? [{ x: 0, y: 0, z: 0, vx: 0, vy: 0, s: "robot" }] : []), olay: null }; }
  function kopya(q) { var c = Object.assign({}, q); c.top = q.top.map(function (b) { return Object.assign({}, b); }); return c; }
  function yerel(q, x, y) { var c = Math.cos(q.h), s = Math.sin(q.h), a = x - q.x, b = y - q.y; return [a * c + b * s, b * c - a * s]; }
  /* iki dönük kare üst üste mi: robotun ve öteki robotun köşeleri birbirinin içinde mi */
  function deger(q, e) { if (!e) return false; for (var i = 0; i < 16; i++) { var a = i / 8 * PI, m = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), p = yerel(q, e[0] + Math.cos(a) * m * YARI, e[1] + Math.sin(a) * m * YARI); if (Math.abs(p[0]) < YARI && Math.abs(p[1]) < YARI) return true; } return Math.hypot(q.x - e[0], q.y - e[1]) < YARI; }
  function sahada(q) { var m = YARI * (Math.abs(Math.cos(q.h)) + Math.abs(Math.sin(q.h))); return q.x > m - 0.001 && q.x < EN - m + 0.001 && q.y > m - 0.001 && q.y < BOY - m + 0.001; }
  function engel(g, q) { return g.eng ? g.eng[q.d](q.t) : null; }
  /* yol algılayıcısı: öteki robot önde ve yakın mı */
  function yolDolu(g, q) { var e = engel(g, q), p = e && yerel(q, e[0], e[1]); return !!p && p[0] > 0 && p[0] < 2.2 && Math.abs(p[1]) < 0.95; }
  /* tek adım: bir komut ya da birlikte çalışan iki komut. kare varsa her 20 ms'yi ona yazar. Dönen: olay ya da null */
  function kos(g, q, grup, kare, no, dolu) {
    if (grup[0] === "tekrar") { for (var kez = 0, ol; kez < 8 && q.yuk < 3; kez++) { ol = kos(g, q, ["ile1"], kare, no) || kos(g, q, ["topla"], kare, no, true); if (ol && ol !== "bostopla") return ol; } return null; }
    var ana = grup.length > 1 && KOMUT[grup[1]].alt === "surus" ? grup[1] : grup[0], K = KOMUT[ana], var_ = function (k) { return grup.indexOf(k) >= 0; }, bas = { x: q.x, y: q.y, h: q.h }, sure, t = 0, u, e, i, olay = null, yan = 0, top0 = q.yuk, atti = 0, v = 0, git = 0, kalan;
    if (ana === "kosul") { e = engel(g, q); K = KOMUT[e && Math.abs(yerel(q, e[0], e[1])[1]) < 0.6 && yerel(q, e[0], e[1])[0] > 0 && yerel(q, e[0], e[1])[0] < 2.2 ? "dolas" : "ile4"]; }
    sure = K.gor || ana === "acilsin" ? 15 : K.d ? 0.9 + 0.62 * K.d + (K.yan ? 1.5 : 0) : K.a ? 1.1 : K.sn;
    for (; t < sure - 1e-9; ) {
      if (ana === "acilsin" && !yolDolu(g, q) || dolu && q.yuk > 2) break; /* until: koşul olunca komut o an biter */
      if (K.gor) { e = engel(g, q); e = e && yerel(q, e[0], e[1]); kalan = K.d - git; if (e && e[0] > 0 && Math.abs(e[1]) < 0.95) kalan = Math.min(kalan, e[0] - 2 * YARI - 0.4); if (kalan < 0.001) break; v = Math.min(v + 3 * DT, 2.4, Math.sqrt(6 * kalan), kalan / DT); git += v * DT; }
      t += DT; q.t += DT; u = yumusak((t - 0.2) / (sure - 0.2)); var ox = q.x, oy = q.y;
      if (K.gor) { q.x = bas.x + Math.cos(bas.h) * git; q.y = bas.y + Math.sin(bas.h) * git; } else if (K.d) { yan = K.yan ? K.yan * (yumusak(u / 0.32) - yumusak((u - 0.68) / 0.32)) : 0; q.x = bas.x + Math.cos(bas.h) * K.d * u - Math.sin(bas.h) * yan; q.y = bas.y + Math.sin(bas.h) * K.d * u + Math.cos(bas.h) * yan; } else if (K.a) q.h = bas.h + K.a * u;
      if (var_("at") && t >= 0.3 + atti * 0.22 && q.yuk) { atis(g, q); atti++; }
      q.top.forEach(function (b, n) {
        if (b.s === "yer") { var p = yerel(q, b.x, b.y), al = var_("topla") && t > 0.2; if (al && p[0] > 0.2 && p[0] < 0.92 && Math.abs(p[1]) < 0.36 && q.yuk < 3) { b.s = "robot"; q.yuk++; } else if (Math.abs(p[0]) < YARI + 0.07 && Math.abs(p[1]) < YARI + 0.07) { var hiz = Math.hypot(q.x - ox, q.y - oy) / DT, y = n % 2 ? -1 : 1, f = Math.max(0.6, hiz); b.vx = Math.cos(q.h) * f * 0.9 - Math.sin(q.h) * y * 1.7; b.vy = Math.sin(q.h) * f * 0.9 + Math.cos(q.h) * y * 1.7; }
          b.x += b.vx * DT; b.y += b.vy * DT; b.vx *= 0.975; b.vy *= 0.975; if (b.x < 0.08 || b.x > EN - 0.08) { b.vx *= -0.4; b.x = Math.max(0.08, Math.min(EN - 0.08, b.x)); } if (b.y < 0.08 || b.y > BOY - 0.08) { b.vy *= -0.4; b.y = Math.max(0.08, Math.min(BOY - 0.08, b.y)); } }
        else if (b.s === "hava") { b.u += DT / 0.75; var w = Math.min(1, b.u); b.x = b.a[0] + (b.b[0] - b.a[0]) * w; b.y = b.a[1] + (b.b[1] - b.a[1]) * w; b.z = 0.55 + (b.b[2] - 0.55) * w + 4 * 0.75 * w * (1 - w); if (w === 1) { if (b.gir) { b.s = "girdi"; q.gol++; } else { b.s = "yer"; b.z = 0.075; b.vx = Math.cos(b.yon) * 0.8; b.vy = Math.sin(b.yon) * 0.8; } } }
      });
      if (!sahada(q)) olay = "duvar"; else if (deger(q, engel(g, q))) olay = "robot"; else if (g.hedef && deger2(q, g.hedef)) olay = "pota";
      if (olay) { q.x = ox; q.y = oy; if (K.a) q.h = bas.h + K.a * yumusak((t - DT - 0.2) / (sure - 0.2)); }
      if (kare) kare.push(resim(q, g, no, grup, var_("topla"), atti)); if (olay) return olay;
    }
    if (grup.length === 1 && ana === "topla" && q.yuk === top0) return "bostopla"; if (var_("at") && !atti) return "bosat"; if (var_("at") && q.top.some(function (b) { return b.s === "hava" && !b.gir || b.iska; })) return "iska"; return null;
  }
  function deger2(q, h) { var p = yerel(q, h[0], h[1]); return Math.abs(p[0]) < YARI + 0.1 && Math.abs(p[1]) < YARI + 0.1; }
  function atis(g, q) { var b = q.top.filter(function (b) { return b.s === "robot"; })[0], p = g.hedef ? yerel(q, g.hedef[0], g.hedef[1]) : [9, 9], u = Math.hypot(p[0], p[1]), gir = p[0] > 0 && Math.abs(Math.atan2(p[1], p[0])) < 0.14 && u > YAKIN && u < UZAK, L = gir ? 0 : 2.6; b.s = "hava"; b.u = 0; b.a = [q.x, q.y]; b.gir = gir; b.iska = !gir; b.yon = q.h; b.b = gir ? [g.hedef[0], g.hedef[1], 1.15] : [Math.max(0.1, Math.min(EN - 0.1, q.x + Math.cos(q.h) * L)), Math.max(0.1, Math.min(BOY - 0.1, q.y + Math.sin(q.h) * L)), 0.075]; q.yuk--; }
  function resim(q, g, no, grup, al, at) { return { x: q.x, y: q.y, h: q.h, no: no, yuk: q.yuk, al: al, at: at, grup: grup, e: engel(g, q), top: q.top.map(function (b) { return [b.x, b.y, b.z, b.s]; }) }; }
  function oldu(g, q) { return (!g.h || Math.hypot(q.x - g.h[0], q.y - g.h[1]) < HR) && q.gol >= (g.gol || 0) && q.yuk >= (g.getir || 0); }
  /* program: [{k, bir}] ; bir: bir önceki kartla birlikte */
  function grupla(p) { var l = []; p.forEach(function (c, i) { if (c.bir && i) l[l.length - 1].push(c.k); else l.push([c.k]); }); return l; }
  function cakisma(gr) { return gr.length > 1 && KOMUT[gr[0]].alt === KOMUT[gr[1]].alt; }
  /* bütün programı bir denemede koşar */
  function calistir(g, p, d) { var q = ilk(g, d), kare = [resim(q, g, -1, [], false, 0)], l = grupla(p), i, o = null, ilkOlay = null, son; for (i = 0; i < l.length; i++) { o = kos(g, q, l[i], kare, i); if (o && !ilkOlay) ilkOlay = [o, i]; if (o === "duvar" || o === "robot" || o === "pota") break; } for (i = 0; i < 45; i++) { if (!carpti(ilkOlay)) q.t += DT; q.top.forEach(function (b) { if (b.s === "yer") { b.x = Math.max(0.08, Math.min(EN - 0.08, b.x + b.vx * DT)); b.y = Math.max(0.08, Math.min(BOY - 0.08, b.y + b.vy * DT)); b.vx *= 0.94; b.vy *= 0.94; } }); son = resim(q, g, l.length, [], false, 0); kare.push(son); } return { kare: kare, q: q, olay: ilkOlay, sonraCarpti: !!ilkOlay && !carpti(ilkOlay) && carpti([o]), tamam: !carpti(ilkOlay) && oldu(g, q) }; }
  function carpti(o) { return !!o && /duvar|robot|pota/.test(o[0]); }
  /* bütün çözümler: kartların her sırası (bağ varsa birlikte hâlleriyle) denenir */
  function coz(g) {
    var c = [], ds = g.eng ? g.eng.length : 1; (function ilerle(l, qs, kalan) {
      if (l.length && qs.every(function (q) { return oldu(g, q); })) c.push(l);
      kalan.forEach(function (k, i) { var r = kalan.slice(); r.splice(i, 1); dene([k], r); if (g.bag) r.forEach(function (m, j) { if (cakisma([k, m])) return; var s = r.slice(); s.splice(j, 1); dene([k, m], s); }); });
      function dene(gr, r) { var yeni = qs.map(kopya), iyi = yeni.every(function (q) { return !kos(g, q, gr); }); if (iyi) ilerle(l.concat([gr]), yeni, r); }
    })([], Array.apply(null, Array(ds)).map(function (_, d) { return ilk(g, d); }), g.k); return c;
  }
  /* programın bir çözümden ayrıldığı ilk grup; hepsi doğru ama eksikse grup sayısı */
  function sapma(g, p, c) { var l = grupla(p), en = 0; c.forEach(function (s) { var i = 0; while (i < l.length && s[i] && s[i].slice().sort().join() === l[i].slice().sort().join()) i++; en = Math.max(en, i); }); return en; }
  function java(p) { var l = grupla(p).map(function (gr) { if (gr.length < 2) return KOMUT[gr[0]].j.replace(/either\((.*), (.*), (.*)\)$/, "either(\n    $1,\n    $2,\n    $3)") + (KOMUT[gr[0]].son || ""); var a = KOMUT[gr[1]].alt === "surus" ? [gr[1], gr[0]] : gr; return "Commands.deadline(\n    " + a.map(function (k) { return KOMUT[k].j; }).join(",\n    ") + ")"; }); return l.length ? "Commands.sequence(\n  " + l.join(",\n  ") + ")" : "Commands.sequence()"; }
  var DERS = ["r07l05", "Komutlar"];
  if (typeof module !== "undefined") { module.exports = { GOREV: GOREV, KOMUT: KOMUT, KAYNAK: KAYNAK, DERS: DERS, DT: DT, coz: coz, calistir: calistir, sapma: sapma, java: java, cakisma: cakisma, yumusak: yumusak }; return; }
  /* ---------- 3B saha: 1 m = 4 birim, sahanın y'si uzağa gider ---------- */
  var az = KAYIT.K.az ? { matches: true } : matchMedia("(prefers-reduced-motion:reduce)");
  function n(ad, sinif, yazi) { var e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; }
  var CIZ = (function () {
    var T = window.THREE, r, cv = document.createElement("canvas"); if (!T) return null; try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return null; } cv.setAttribute("aria-hidden", "true");
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.LinearToneMapping; r.toneMappingExposure = 0.6; r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    var E = EP, Q = Parts, put = Q.put, s = new T.Scene(), kam = new T.PerspectiveCamera(16, 1, 1, 400), g = new T.DirectionalLight(0xffffff, 1.6), w = 1, h = 1, M = 4, K = !!window.KOYU, gk = g.shadow.camera, i; s.environment = ISIK(r); kam.layers.enable(1);
    g.position.set(6, 30, 12); g.target.position.set(EN * M / 2, 0, -BOY * M / 2); g.castShadow = true; g.shadow.mapSize.set(2048, 2048); g.shadow.radius = 4; g.shadow.normalBias = 0.05; gk.left = -18; gk.right = 18; gk.top = 14; gk.bottom = -14; gk.near = 1; gk.far = 70; s.add(g, g.target);
    function pl(c, q) { return E.mat(c, { roughness: q == null ? 0.7 : q }); }
    function robot(c) { var o = FRC.robot(), P = o.userData.parts, b = P.hopper.children[P.hopper.children.length - 1]; P.bumper.traverse(function (m) { if (!m.isMesh) return; if (m.material.map && m.geometry.type === "PlaneGeometry") m.visible = false; else if (c) { m.material = m.material.clone(); m.material.color = E.col(c); } }); o.traverse(function (m) { if (m.isMesh) m.castShadow = !m.material.transparent; }); b.children.forEach(function (q) { q.visible = false; }); o.userData.top = b.children; s.add(o); return o; } /* örnek robotun numarası yok */
    function kutu(a, b, c, m, x, y, z) { var o = new T.Mesh(new T.BoxGeometry(a, b, c), m); o.position.set(x, y, z); o.receiveShadow = true; s.add(o); return o; }
    var ck = pl(K ? "#5f5a57" : "#c3bdb8", 0.95), dv = pl(K ? "#8b8582" : "#8d8783", 0.6), ox = EN * M / 2, oz = -BOY * M / 2; kutu(EN * M, 0.3, BOY * M, pl(K ? "#4a4644" : "#d9d4d0", 0.95), ox, -0.15, oz); for (i = 1; i < EN; i++) kutu(0.07, 0.02, BOY * M, ck, i * M, 0.005, oz); for (i = 1; i < BOY; i++) kutu(EN * M, 0.02, 0.07, ck, ox, 0.005, -i * M);
    [0, -BOY * M].forEach(function (z, j) { kutu(EN * M + 0.6, 0.8, 0.3, dv, ox, 0.1, z + (j ? -0.15 : 0.15)); }); [-0.15, EN * M + 0.15].forEach(function (x) { kutu(0.3, 0.8, BOY * M, dv, x, 0.1, oz); });
    var halka = new T.Group(), pota = new T.Group(), rob = robot(), eng, toplar = [], iz = [], im = pl("#fbbf24", 0.6), ism = new T.MeshBasicMaterial({ color: E.col(K ? "#fbbf24" : "#a3690a"), toneMapped: false }), son = null, don = null, izn = 0;
    halka.add(put(E.mesh(new T.TorusGeometry(1.35, 0.13, 12, 60), pl("#2f8f63", 0.5)), 0, 0.06, 0, PI / 2)); var ici = new T.Mesh(new T.CircleGeometry(1.35, 48), new T.MeshBasicMaterial({ color: E.col("#2f8f63"), transparent: true, opacity: 0.28, depthWrite: false })); ici.rotation.x = -PI / 2; ici.position.y = 0.02; halka.add(ici);
    pota.add(Q.lathe([[0.5, 0], [0.5, 0.12], [0.16, 0.2], [0.14, 3], [0, 3]], pl("#5d5a5f", 0.5), 32), Q.lathe([[0.2, 3], [0.95, 4.5], [1.02, 4.5], [1.02, 4.62], [0.86, 4.62], [0.14, 3.1]], pl("#3f6fa8", 0.5), 40), put(E.mesh(new T.TorusGeometry(0.95, 0.1, 12, 48), pl("#fbbf24", 0.4)), 0, 4.62, 0, PI / 2)); [halka, pota].forEach(function (o) { o.traverse(function (m) { if (m.isMesh && m !== ici) m.castShadow = true; }); s.add(o); });
    for (i = 0; i < 3; i++) { var tp = E.mesh(new T.IcosahedronGeometry(0.3, 3), im); tp.castShadow = true; toplar.push(tp); s.add(tp); } for (i = 0; i < 90; i++) { var d = new T.Mesh(new T.CircleGeometry(0.11, 14), ism); d.rotation.x = -PI / 2; d.visible = false; iz.push(d); s.add(d); }
    function kadraj() { /* sahanın köşeleri ve pota tuvale tam sığar */
      var e = w / h > 2.1 ? 0.78 : w / h > 1.5 ? 0.95 : 1.25, c = new T.Vector3(ox, 0.5, oz), a, b, t, k, m, y0, y1, x1, o, N = [], v = new T.Vector3(); [-0.4, EN * M + 0.4].forEach(function (x) { [0.4, -BOY * M - 0.4].forEach(function (z) { N.push([x, -0.3, z], [x, 0.6, z]); }); }); N.push([27.4, 4.8, -8.9], [16, 4.8, -14.9]); kam.aspect = w / h; kam.updateProjectionMatrix();
      function bak(m) { kam.position.set(c.x, c.y + Math.sin(e) * m, c.z + Math.cos(e) * m); kam.lookAt(c); kam.updateMatrixWorld(); y0 = 9; y1 = -9; x1 = 0; N.forEach(function (p) { v.set(p[0], p[1], p[2]).project(kam); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); x1 = Math.max(x1, Math.abs(v.x)); }); }
      for (k = 0; k < 6; k++) { a = 20; b = 390; for (t = 0; t < 24; t++) { m = (a + b) / 2; bak(m); if (x1 < 0.985 && y1 - y0 < 1.96) b = m; else a = m; } bak(b); o = (y0 + y1) / 2 * Math.tan(8 * PI / 180) * b; c.y += o * Math.cos(e); c.z -= o * Math.sin(e); } bak(b);
    }
    return {
      cv: cv, boyut: function (W, H) { w = W; h = H; r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(w, h, false); kadraj(); },
      ac: function (G) { halka.visible = !!G.h; if (G.h) halka.position.set(G.h[0] * M, 0, -G.h[1] * M); pota.visible = !!G.hedef; if (G.hedef) pota.position.set(G.hedef[0] * M, 0, -G.hedef[1] * M); if (G.eng && !eng) { eng = robot("#3f6fa8"); eng.rotation.y = PI / 2; eng.userData.parts.intake.rotation.z = 1.25; } if (eng) eng.visible = !!G.eng; },
      sil: function () { iz.forEach(function (d) { d.visible = false; }); izn = 0; son = don = null; },
      /* f: kare, ileri: 0,2 sn sonrası (tekerler yola çıkmadan o yöne döner) */
      ciz: function (f, ileri, dt) {
        var u = rob.userData, P = u.parts, q = ileri || f, dx = q.x - f.x, dy = q.y - f.y, dh = q.h - f.h, c = Math.cos(f.h), z = Math.sin(f.h), vx = dx * c + dy * z, vy = dy * c - dx * z, yol = son ? Math.hypot(f.x - son.x, f.y - son.y) + Math.abs(f.h - son.h) * 0.38 : 0;
        rob.position.set(f.x * M, 0, -f.y * M); rob.rotation.y = f.h; u.mods.forEach(function (m) { m = m.userData; var a = vx * M - dh * m.y, b = vy * M + dh * m.x, e; if (Math.hypot(a, b) > 1e-4) { e = Math.atan2(b, a) - m.yaw - m.steer.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); m.ters = Math.abs(e) > PI / 2; if (m.ters) e -= Math.sign(e) * PI; m.steer.rotation.y += e * (dt ? Math.min(1, dt * 16) : 1); } m.wheel.rotation.z -= yol * M / 0.2 * (m.ters ? -1 : 1); m.don(); });
        P.intake.rotation.z += ((f.al ? 0 : 1.25) - P.intake.rotation.z) * (dt ? Math.min(1, dt * 12) : 1); if (f.al) P.intake.userData.rolls.forEach(function (o) { o.rotation.z += dt * 14; }); if (f.grup.indexOf("at") >= 0) P.shooter.userData.fly.rotation.z -= dt * 30; u.top.forEach(function (o, i) { o.visible = i < f.yuk; });
        toplar.forEach(function (o, i) { var b = f.top[i]; o.visible = !!b && (b[3] === "yer" || b[3] === "hava"); if (o.visible) { o.position.set(b[0] * M, b[2] * M, -b[1] * M); o.rotation.x += dt * (b[3] === "hava" ? 6 : 0); } }); if (eng && f.e) eng.position.set(f.e[0] * M, 0, -f.e[1] * M);
        if (f.no >= 0 && izn < iz.length && (!don || Math.hypot(don.x - f.x, don.y - f.y) > 0.13)) { iz[izn].position.set(f.x * M, 0.03, -f.y * M); iz[izn++].visible = true; don = f; } son = f; r.render(s, kam);
      }
    };
  })() || (function () { /* 3B çizilemeyen cihazda üstten düz çizim */
    var cv = document.createElement("canvas"), x = cv.getContext("2d"), G, k = 1, oy = 0, ox = 0, iz = []; cv.setAttribute("aria-hidden", "true");
    function kare(p, h, c) { x.save(); x.translate(ox + p[0] * k, oy - p[1] * k); x.rotate(-h); x.fillStyle = c; x.fillRect(-YARI * k, -YARI * k, 2 * YARI * k, 2 * YARI * k); x.fillStyle = "#fbbf24"; x.fillRect(YARI * k * 0.6, -YARI * k * 0.6, YARI * k * 0.4, YARI * k * 1.2); x.restore(); }
    function daire(p, r, c, l) { x.beginPath(); x.arc(ox + p[0] * k, oy - p[1] * k, r * k, 0, 7); x.lineWidth = 4; x[l ? "strokeStyle" : "fillStyle"] = c; x[l ? "stroke" : "fill"](); }
    return { cv: cv, duz: true, boyut: function (W, H) { var p = Math.min(2, devicePixelRatio || 1); cv.width = W * p; cv.height = H * p; x.setTransform(p, 0, 0, p, 0, 0); k = Math.min((W - 8) / EN, (H - 8) / BOY); ox = (W - EN * k) / 2; oy = (H + BOY * k) / 2; }, ac: function (g) { G = g; }, sil: function () { iz = []; },
      ciz: function (f) { var i; x.clearRect(0, 0, 9999, 9999); x.fillStyle = window.KOYU ? "#3a3634" : "#d9d4d0"; x.fillRect(ox, oy - BOY * k, EN * k, BOY * k); x.fillStyle = window.KOYU ? "#5f5a57" : "#b9b3ae"; for (i = 1; i < EN; i++) x.fillRect(ox + i * k, oy - BOY * k, 1, BOY * k); for (i = 1; i < BOY; i++) x.fillRect(ox, oy - i * k, EN * k, 1); if (G.h) daire(G.h, 0.34, "#2f8f63", 1); if (f.no >= 0) iz.push([f.x, f.y]); iz.forEach(function (p) { daire(p, 0.02, "#a3690a"); }); if (f.e) kare(f.e, PI / 2, "#3f6fa8"); kare([f.x, f.y], f.h, "#b8332a"); if (G.hedef) daire(G.hedef, 0.24, "#3f6fa8", 1); f.top.forEach(function (b) { if (b[3] === "yer" || b[3] === "hava") daire(b, 0.08, "#e0a010"); }); } };
  })();

  /* ---------- sayfa ---------- */
  if (KAYIT.K.az) document.documentElement.dataset.az = "";
  var SIMGE = { tekrar: "M5 12a7 7 0 0 1 12-5l2 2M19 4v5h-5M19 12a7 7 0 0 1-12 5l-2-2M5 20v-5h5", gor: "M3 12h10M9 8l4 4-4 4M18 5v14", ileri: "M4 12h15M13 6l6 6-6 6", sol: "M19 20v-7a4 4 0 0 0-4-4H5M10 4L5 9l5 5", sag: "M5 20v-7a4 4 0 0 1 4-4h10M14 4l5 5-5 5", topla: "M12 3v10M7 9l5 5 5-5M4 20h16", at: "M4 20C6 9 11 5 19 7M14 3l5 4-4 5", bekle: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2", dolas: "M3 17h3c4 0 3-10 7-10s3 10 6 10h2M18 14l3 3-3 3", kosul: "M12 21v-7M12 14L5 7M12 14l7-7M5 12V7h5M14 7h5v5" };
  var kok = document.getElementById("kodla"), biten, no, a, prog, yer, bagla, isli, kosu, hata, cozum = {}, zaman = 0, duyur = n("p", "sr"); duyur.setAttribute("role", "status"); try { biten = JSON.parse(localStorage.getItem("ep-kodla")); } catch (e) { biten = null; } if (!Array.isArray(biten)) biten = [];
  function dugme(yazi, f, sinif) { var d = n("button", "dugme" + (sinif ? " " + sinif : ""), yazi); d.type = "button"; d.onclick = f; return d; }
  function bul(s) { return kok.querySelector(s); }
  /* düğmeler yer değiştirince ilk yarım saniyedeki tık ve basılı tutulan tuş sayılmaz */
  var degisti = 0; function taze() { degisti = performance.now(); }
  kok.addEventListener("click", function (e) { if (e.target.closest(".alt .dugme") && performance.now() - degisti < 500) { e.preventDefault(); e.stopPropagation(); } }, true);
  kok.addEventListener("keydown", function (e) { if (e.repeat && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); } }, true);
  function kart(k, sinif) { var b = n("button", "kart " + (sinif || "")), s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS("http://www.w3.org/2000/svg", "path"), y = n("span", "yazi"); b.type = "button"; s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", SIMGE[KOMUT[k].s]); s.append(p); y.append(n("b", "", KOMUT[k].ad)); b.append(s, y); return b; }
  function de() { var d = bul(".neden"); d.replaceChildren.apply(d, arguments); }
  function ac(i) {
    taze(); no = i; a = GOREV[no]; prog = []; yer = 0; bagla = false; cozum[no] = cozum[no] || coz(a);
    var sor = n("section", "sor"), h = n("h1", "", a.s), ad = n("p", "ad"), sh = n("section", "saha"), pr = n("section", "program"), alt = n("div", "alt"), d = n("p", "neden"); h.tabIndex = -1; d.setAttribute("role", "status"); d.id = "ne"; h.setAttribute("aria-describedby", "ne"); duyur.textContent = ""; ad.append(n("b", "", "Robotu kodla"), n("span", "", no + 1 + " / " + GOREV.length)); sor.append(ad, h);
    sh.setAttribute("role", "img"); sh.setAttribute("aria-label", "Örnek saha, 7 metreye 4 metre. " + [["Robot", a.r], ["Halka", a.h], ["Pota", a.hedef]].concat((a.top || []).map(function (q) { return ["Top", q]; })).filter(function (q) { return q[1]; }).map(function (q) { return q[0] + ": soldan " + String(q[1][0]).replace(".", ",") + ", alttan " + String(q[1][1]).replace(".", ",") + " metre"; }).join("; ") + ". Robot " + { 0: "sağa", 90: "yukarı", 180: "sola" }[a.r[2]] + " bakıyor." + (a.e ? " " + a.e : "")); sh.append(CIZ.cv, n("small", "olcek", "Örnek saha · kareler 1 m")); alt.append(d, duyur);
    kok.className = "kodla"; kok.replaceChildren(KAYIT.ust("robotu-kodla.html", "index.html"), sor, sh, pr, alt); scrollTo(0, 0); CIZ.ac(a); kosu = null; ciz(); de(a.den ? "Kartlara sırayla dokun. " + (a.bag ? "Artı, iki kartı birlikte çalıştırır. " : "") + "İki denemede de başarmalı." : a.bag ? "Kartlara sırayla dokun. Artı düğmesi iki kartı aynı satırda birlikte çalıştırır." : no ? "Kartlara sırayla dokun, sonra çalıştır." : "Kartlara sırayla dokun. Robot satırları yukarıdan aşağı yapar."); boyut(); basa(); ciz(); h.focus({ preventScroll: true });
  }
  function basa() { CIZ.sil(); kosu = null; hata = null; isli = -1; zaman = 0; CIZ.ciz(resim(ilk(a, 0), a, -1, [], false, 0), null, 0); }
  function duzenle() { if (kosu && !kosu.bitti) return false; if (kosu) { basa(); de("Sırayı düzelt, yeniden çalıştır."); } return true; }
  function ekle(k) {
    if (!duzenle()) return; var on = prog[yer - 1]; if (bagla && on) { if (cakisma([on.k, k])) { de(n("b", "", "Birlikte olmaz. "), KOMUT[k].alt === "surus" ? "İkisi de tekerlekleri kullanıyor." : "İkisi de aynı parçayı kullanıyor."); return; } prog.splice(yer, 0, { k: k, bir: true }); de("Bu satırda ikisi birlikte çalışır."); bagla = false; } else prog.splice(yer, 0, { k: k }); yer = prog.length;
    /* klavyeyle seçilen kart programa geçince odak destede, sıradaki kartta kalır; deste bittiyse Çalıştır'da */
    var ds = Array.prototype.slice.call(kok.querySelectorAll(".deste .kart")), j = ds.indexOf(document.activeElement), o; ciz(); duyur.textContent = KOMUT[k].ad + ", " + satiri(k) + ". satırda."; if (j < 0) return; ds = kok.querySelectorAll(".deste .kart"); o = ds[Math.min(j, ds.length - 1)] || bul(".kos"); o.focus({ preventScroll: true }); if (o.matches(":focus-visible")) o.scrollIntoView({ block: "nearest" });
  }
  function satiri(k) { return grupla(prog).findIndex(function (g) { return g.indexOf(k) >= 0; }) + 1; }
  function cikar(i) { if (!duzenle()) return; var c = prog[i]; if (!c.bir && prog[i + 1] && prog[i + 1].bir) prog[i + 1].bir = false; prog.splice(i, 1); yer = c.bir ? prog.length : i; bagla = false; ciz(); duyur.textContent = KOMUT[c.k].ad + " çıkarıldı."; }
  function ciz() {
    var pr = bul(".program"), odak = document.activeElement && document.activeElement.dataset.k, l = n("ol", "satirlar"), ds = n("div", "deste"), kosuyor = kosu && !kosu.bitti, kalan = a.k.filter(function (k) { return !prog.some(function (c) { return c.k === k; }); }), g = 0, li;
    function bos() { if (kosuyor || !kalan.length) return; var b = n("li", "bos"); b.append(n("i", "", String(++g)), n("span", "", prog.length ? "sıradaki kart" : "ilk kart")); l.append(b); }
    prog.forEach(function (c, i) {
      if (i === yer && !c.bir && !bagla) bos(); if (!c.bir) { li = n("li", "satir"); li.append(n("i", "", String(++g))); if (isli === g - 1) li.classList.add("simdi"); if (hata && hata.no === g - 1) { li.classList.add("hatali"); li.firstChild.textContent = "✗"; } l.append(li); } else li.classList.add("cift");
      var b = kart(c.k); b.dataset.k = c.k; b.setAttribute("aria-label", KOMUT[c.k].ad + ", " + g + ". satır" + (hata && hata.no === g - 1 ? ", sapan satır" : "") + ". Çıkarmak için bas."); b.onclick = function () { cikar(i); }; if (kosuyor) b.setAttribute("aria-disabled", "true"); li.append(b);
      if (a.bag && !kosuyor && !c.bir && !(prog[i + 1] && prog[i + 1].bir) && kalan.length) { var p = n("button", "arti", "+"), acik = bagla && yer === i + 1; p.type = "button"; p.dataset.k = "+" + c.k; p.setAttribute("aria-label", g + ". satıra birlikte çalışacak kart ekle"); p.setAttribute("aria-pressed", String(acik)); p.onclick = function () { if (!duzenle()) return; bagla = !acik; yer = bagla ? i + 1 : prog.length; de(bagla ? "Şimdi bu kartla birlikte çalışacak kartı seç." : "Kartlara sırayla dokun."); ciz(); }; li.append(p); }
    }); if (yer >= prog.length && !bagla) bos();
    kalan.forEach(function (k) { var b = kart(k, "yeni"); b.dataset.k = k; b.setAttribute("aria-label", KOMUT[k].ad); if (KOMUT[k].genis) b.classList.add("genis"); b.onclick = function () { ekle(k); }; if (kosuyor) b.setAttribute("aria-disabled", "true"); ds.append(b); }); pr.replaceChildren(l, ds); if (odak) { var o = pr.querySelector('[data-k="' + odak + '"]'); if (o) o.focus({ preventScroll: true }); }
    var alt = bul(".alt"), e = alt.querySelector(".kos"); if (!e) { e = dugme("Çalıştır", bas, "kos"); alt.append(e); } e.textContent = kosuyor ? "Durdur" : "Çalıştır"; e.disabled = !prog.length;
  }
  function bas() { if (kosu && !kosu.bitti) { basa(); ciz(); de("Durdu. Sırayı değiştirip yeniden çalıştır."); return; } basa(); yer = prog.length; bagla = false; dene(0); }
  function dene(d) {
    var s = calistir(a, prog, d), i; taze(); CIZ.sil(); kosu = { s: s, d: d, t: 0 }; isli = 0; ciz(); de(a.den ? n("b", "", d + 1 + ". deneme: " + a.den[d] + ". ") : "Çalışıyor."); if (az.matches) { for (i = 0; i < s.kare.length; i += 6) CIZ.ciz(s.kare[i], s.kare[i + 1], 0); CIZ.ciz(s.kare[s.kare.length - 1], null, 0); bitir(); }
  }
  function bitir() {
    var s = kosu.s, o = s.olay, m, l; isli = -1; if (s.tamam && a.eng && a.eng.length > kosu.d + 1) return dene(kosu.d + 1); kosu.bitti = true; kosu.t = s.kare.length * DT; taze(); TINI.cal(s.tamam ? "dogru" : "yanlis"); if (s.tamam) return son(); l = grupla(prog); hata = { no: sapma(a, prog, cozum[no]) };
    m = !o ? a.h && Math.hypot(s.q.x - a.h[0], s.q.y - a.h[1]) >= HR ? "Robot halkaya varmadı." : a.getir && s.q.yuk < a.getir ? "Halkada ama top yanında değil." : "Potaya " + s.q.gol + " top girdi, " + a.gol + " gerekiyordu." : { duvar: "Robot duvara dayandı ve durdu.", robot: "Öteki robota çarptı ve durdu.", pota: "Potaya çarptı ve durdu.", bostopla: "Toplarken önünde top yoktu.", bosat: "Atarken robotta top yoktu.", iska: "Top potaya girmedi." }[o[0]] + (s.sonraCarpti ? " Sonra çarpıp durdu." : ""); if (a.den) m = a.den[kosu.d][0].toLocaleUpperCase("tr") + a.den[kosu.d].slice(1) + ": " + m[0].toLocaleLowerCase("tr") + m.slice(1);
    ciz(); de(n("b", "", m + " "), hata.no >= l.length ? "Buraya kadar doğru, program erken bitti." : "Önce " + (hata.no + 1) + ". satıra bak. Kartı çıkarmak için dokun.");
  }
  function dersi(d, sonra) { var l = n("a", "dersi", "Dersi: " + d[1]); l.href = "ders.html#" + d[0]; l.onclick = function () { history.replaceState({ sonra: sonra }, ""); }; return l; }
  function donus() { var s = history.state && history.state.sonra; if (s != null) history.replaceState(null, ""); return s; }
  function son() {
    if (biten.indexOf(a.id) < 0) { biten.push(a.id); try { localStorage.setItem("ep-kodla", JSON.stringify(biten)); } catch (e) { /* saklanamazsa oyun yine sürer */ } }
    var k = n("pre", "java"), ileri = dugme(no + 1 < GOREV.length ? "Sonraki görev" : "Bitir", function () { no + 1 < GOREV.length ? ac(no + 1) : bitti(); }), y = n("section", "program oldu"), jv = n("details", "javam"); k.append(n("code", "", java(prog))); jv.append(n("summary", "", "Java hâlini gör"), k); y.append(jv); bul(".program").replaceWith(y); bul(".kos").remove(); de(n("b", "", "Oldu. "), a.n, " ", dersi(DERS, no + 1)); bul(".alt").append(ileri); boyut(); ileri.focus({ preventScroll: true });
  }
  function bitti() {
    TINI.cal("bitti"); taze(); a = null; kosu = null; var h = n("h1", "", "Robot dediğini yaptı"), l = n("ul", "isler"), alt = n("div", "alt"), p = n("p", "", "Gerçek robotta da komutlar böyle dizilir: sırayla, birlikte ya da koşula göre. Commands ile başlayan adlar WPILib'in, surus ve atici gibi adlar bu örnek robotun. "), w = n("a", "dersi", "Adların kaynağı: WPILib"); h.tabIndex = -1; w.href = KAYNAK[0][1]; w.target = "_blank"; w.rel = "noopener"; p.append(w);
    GOREV.forEach(function (g, i) { var li = n("li"), b = n("button"); b.type = "button"; b.append(n("b", "", g.s), n("span", "", g.n)); b.onclick = function () { ac(i); }; li.append(b); l.append(li); }); alt.append(dugme("Baştan oyna", function () { ac(0); })); kok.className = "bitti"; kok.replaceChildren(KAYIT.ust("robotu-kodla.html", "index.html"), h, p, l, alt); scrollTo(0, 0); h.focus({ preventScroll: true });
  }
  function boyut() { var s = bul(".saha"); if (!s) return; var q = s.getBoundingClientRect(), k = kosu && kosu.s.kare; CIZ.boyut(q.width, q.height); CIZ.ciz(k ? k[Math.min(k.length - 1, Math.floor(kosu.t / DT))] : resim(ilk(a, 0), a, -1, [], false, 0), null, 0); }
  /* iki kare arası: hareket ekranın kendi hızında akar */
  function ara(k, t) { var i = Math.min(k.length - 1, Math.floor(t / DT)), p = k[i], q = k[Math.min(k.length - 1, i + 1)], u = t / DT - i, c; if (q === p) return p; c = Object.assign({}, p); ["x", "y", "h"].forEach(function (m) { c[m] += (q[m] - p[m]) * u; }); if (p.e) c.e = [p.e[0] + (q.e[0] - p.e[0]) * u, p.e[1] + (q.e[1] - p.e[1]) * u]; c.top = p.top.map(function (b, j) { var d = q.top[j]; return b[3] === d[3] ? [b[0] + (d[0] - b[0]) * u, b[1] + (d[1] - b[1]) * u, b[2] + (d[2] - b[2]) * u, b[3]] : b; }); return c; }
  var sonz = 0; requestAnimationFrame(function don(z) {
    requestAnimationFrame(don); var dt = Math.min(0.05, (z - sonz) / 1000 || 0); sonz = z; if (document.hidden || !a) return;
    if (kosu && !kosu.bitti) { kosu.t += dt; var k = kosu.s.kare, i = Math.floor(kosu.t / DT), f = ara(k, kosu.t); CIZ.ciz(f, k[Math.min(k.length - 1, i + 9)], dt); if (f.no !== isli && f.no >= 0 && i < k.length) { isli = f.no; kok.querySelectorAll(".satir").forEach(function (s, j) { s.classList.toggle("simdi", j === isli); }); } if (i >= k.length - 1) bitir(); }
    else if (!kosu && a.eng && !a.den && !az.matches) { zaman = (zaman + dt) % 4.2; var q = ilk(a, 0); q.t = zaman; CIZ.ciz(resim(q, a, -1, [], false, 0), null, 0); } /* geçen robot önceden izlenir */
  });
  addEventListener("keydown", function (e) { if (!a || e.ctrlKey || e.metaKey || e.altKey || e.repeat || !bul(".deste")) return; var b = kok.querySelectorAll(".deste .kart"); if (/^[1-5]$/.test(e.key) && b[e.key - 1]) { e.preventDefault(); b[e.key - 1].click(); } else if (e.key === "Backspace" && prog.length) { e.preventDefault(); cikar(prog.length - 1); } });
  function basla() { var s = donus(), i; if (s != null) return s < GOREV.length ? ac(s) : bitti(); i = GOREV.findIndex(function (x) { return "#" + x.id === location.hash; }); if (i < 0) i = GOREV.findIndex(function (x) { return biten.indexOf(x.id) < 0; }); ac(i < 0 ? 0 : i); }
  addEventListener("resize", boyut); window.KODLA_DENEME = { GOREV: GOREV, ac: ac, ekle: ekle, bas: bas, bitti: bitti, coz: coz, durum: function () { return { prog: prog, hata: hata, kosu: kosu && { bitti: kosu.bitti, d: kosu.d, tamam: kosu.s.tamam, olay: kosu.s.olay } }; } };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(basla, basla);
})();
