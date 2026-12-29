/* Günün parçası: yerel güne göre sözlükten bir parça. Tanım ve örnek cümle sözlüğündür (veri.js); burada yalnız sıra ve şıklar durur.
   [parça, yanlış şık, yanlış şık]: yanlışlar aynı alandan ve benzer işten, ama tanıma uymayan parçalardan elle seçildi. */
(function () {
  "use strict";
  var L = [["bearing", "bushing", "spacer"], ["shooter", "intake", "indexer"], ["bolt", "washer", "bracket"], ["battery", "capacitor", "pdh"], ["pulley", "sprocket", "flywheel"], ["tensioner", "pulley", "roller"], ["bumper", "guard", "guide"], ["encoder", "distance-sensor", "line-sensor"], ["tube", "shaft", "spacer"],
    ["elevator", "shooter", "indexer"], ["washer", "shaft-collar", "spacer"], ["led", "diode", "resistor"], ["intake", "shooter", "indexer"], ["gusset", "bracket", "tube"], ["voltmeter", "ammeter", "circuit-breaker"], ["belt", "chain", "tensioner"], ["guard", "bumper", "guide"], ["wheel", "roller", "flywheel"], ["capacitor", "battery", "diode"],
    ["pneumatic-cylinder", "pressure-regulator", "pneumatic-circuit"], ["shaft", "tube", "roller"], ["cable", "can-bus", "pdh"], ["flywheel", "pulley", "wheel"], ["bushing", "bearing", "spacer"], ["indexer", "intake", "carriage"], ["diode", "capacitor", "resistor"], ["guide", "carriage", "indexer"], ["hub", "bushing", "shaft-collar"], ["ammeter", "voltmeter", "circuit-breaker"], ["controller", "encoder", "line-sensor"], ["roller", "shaft", "wheel"], ["bracket", "bolt", "spacer"], ["spur-gear", "sprocket", "gearbox"]];
  /* parçanın dersi; dersi olmayan parça burada yoktur. Doğru bilinen parça o ünitede ders dışı kanıttır: kimliği ders + g + sıra (kayit.js, kanitla) */
  var DERS = { bearing: "m04l02", shooter: "m12l01", bolt: "m07l04", battery: "e00l01", pulley: "m05l01", tensioner: "m05l03", bumper: "m00l01", encoder: "r00l01", tube: "m00l01", elevator: "m09l02", washer: "m07l04", intake: "m08l01", gusset: "m00l01", voltmeter: "e03l01", belt: "m05l01", wheel: "m00l02", "pneumatic-cylinder": "m13l02", shaft: "m04l03", cable: "e00l05", flywheel: "m12l03", bushing: "m04l02", indexer: "m00l04", ammeter: "e03l01", roller: "m08l01", "spur-gear": "m02l01" };
  function kanit(gun) { var id = sec(gun).id; return DERS[id] ? DERS[id] + "g" + L.findIndex(function (a) { return a[0] === id; }) : ""; }
  function kanitMi(id) { var m = /g(\d+)$/.exec(id); return !!m && kanit(+m[1]) === id; } /* yedek kodundan gelen kimlik gerçek mi */
  /* gun: KAYIT.bugun(), yerel takvim günü. Şıkların yeri de günden gelir; doğru cevap hep aynı yerde durmaz */
  function sec(gun) { var n = L.length, t = Math.floor(gun / n), a = L[(gun % n + n) % n], d = ((gun + t) % 3 + 3) % 3, o = a.slice(1); o.splice(d, 0, a[0]); return { id: a[0], o: o, d: d }; }
  function cumle(t) { return t.match(/^.*?[.?!](?=\s|$)/)[0]; } /* tanımın ilk cümlesi */
  /* son yedi gün: bugün ve önceki altı. Kayıt K.gunun = [bugün, şık, {gün: şık}]; ilk iki yer eski sürümle aynı, bugüne bakılmadıysa şık -1 */
  function yedi(bugun) { return [0, 1, 2, 3, 4, 5, 6].map(function (i) { return bugun - i; }); }
  function cevap(k, gun) { var c = !Array.isArray(k) ? -1 : k[0] === gun ? k[1] : k[2] ? k[2][gun] : -1; return c === 0 || c === 1 || c === 2 ? c : -1; }
  function isle(k, bugun, gun, i) { var o = {}; yedi(bugun).slice(1).forEach(function (g) { var c = g === gun ? i : cevap(k, g); if (c >= 0) o[g] = c; }); return [bugun, gun === bugun ? i : cevap(k, bugun), o]; }
  function oku(yazi, bugun) { return yedi(bugun).indexOf(+yazi) > 0 ? +yazi : bugun; } /* adresteki gün; yedi günün dışıysa bugün */
  var G = { DERS: DERS, kanit: kanit, kanitMi: kanitMi, L: L, sec: sec, cumle: cumle, yedi: yedi, cevap: cevap, isle: isle, oku: oku }; if (typeof module === "object") module.exports = G; else window.GUNUN = G;
})();
