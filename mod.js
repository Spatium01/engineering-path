/* Koyu ya da açık: sayfa boyanmadan önce karar verilir. Profil'den seçilmediyse cihazın ayarı geçerlidir. */
(function () {
  var k = null, m = document.querySelector('meta[name="theme-color"]');
  try { k = JSON.parse(localStorage.getItem("ep-muze")).koyu; } catch (e) { /* kayıt yok ya da bozuk */ }
  var TON = { "#1f5f63": "#17494c", "#5b3350": "#42243a", "#2b4672": "#1f3454", "#223a60": "#182a47", "#263c63": "#1a2b49", "#9fc5ad": "#35604c", "#f5f4f4": "#12110f", "#a92e26": "#7d211c", "#fbbf24": "#6e4c0a", "#4a1a1c": "#361314" };
  window.KOYU = typeof k === "boolean" ? k : matchMedia("(prefers-color-scheme:dark)").matches;
  window.KOYUTON = function (c) { return KOYU && TON[c] || c; }; /* simülasyon odasının koyu karşılığı */
  try { window.HAFIF = navigator.deviceMemory <= 3 || !!sessionStorage.getItem("ep-hafif"); } catch (e) { window.HAFIF = false; } /* zayıf cihaz: gölge ve yansıma çizilmez */
  /* simülasyonlar yalnız bilgisayarda: telefonda bağlantıları gizlenir (stil.css), adresle gelen listeye döner */
  if (matchMedia("(pointer:coarse)").matches && Math.min(screen.width, screen.height) < 600) { document.documentElement.classList.add("telefon"); if (/\/sim\/[a-z]+\//.test(location.pathname)) location.replace("../../simulasyon.html"); }
  if (KOYU) document.documentElement.classList.add("koyu");
  /* yayın geçişi: tarayıcı sayfanın 10 dakikalık eski kopyasını yeni dosyalarla açıp hata verirse sayfa bir kez yenilenir */
  addEventListener("error", function (o) { try { if (!o.error || document.readyState === "complete" || !/^http/.test(location.protocol) || Date.now() - (sessionStorage.getItem("ep-yenile") || 0) < 6e4) return; sessionStorage.setItem("ep-yenile", Date.now()); location.reload(); } catch (e) { /* kapalı */ } });
  /* internetsiz de açılsın: dosyalar bir kez saklanır (sw.js). Uygulamada ve dosyadan açınca gerekmez. */
  var kok = document.currentScript.src; if (/^http/.test(location.protocol) && navigator.serviceWorker && !(navigator.connection && navigator.connection.saveData)) addEventListener("load", function () { navigator.serviceWorker.register(new URL("sw.js", kok)).catch(function () { /* saklanamazsa site yine çalışır */ }); });
  if (KOYU && m) m.content = TON[m.content] || "#12110f";
})();
