/* Yükleme ekranı: marka.js başka logo gösteriyorsa, görsel hazır olunca Spatium'un yerine geçer */
(function () {
  "use strict";
  var i = document.querySelector(".yukle img"), y = new Image(), l = window.MARKA && MARKA.logo; if (!i || !l || l === "amblem.png") return;
  y.onload = function () { i.src = y.src; }; y.src = l;
})();
