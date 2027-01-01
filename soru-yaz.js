/* Soruyu sen yaz: üyenin soru kartları. "ep-sorular" kaydında durur, [{alan, s, o: [3 şık], d: doğru şık ya da -1, n: neden}]. Siteye girmez; mentora kopyalanır ya da yazdırılır.
   Kontrol listesi yardım eder, hiçbir şeyi engellemez. */
(function () {
  "use strict";
  var TINI = globalThis.TINI || { cal: function () {} }; /* yayın geçişinde eski sayfa tini.js'i istemez: oyun sessiz sürer */
  var AD = "ep-sorular", HARF = "ABC", ALANLAR = ["mechanics", "cad", "electronics", "robotics", "strategy", "media", "public-relations", "outreach", "award-writing"];
  function bosKart(alan) { return { alan: alan || "mechanics", s: "", o: ["", "", ""], d: -1, n: "" }; }
  function dolu(k) { return !!(k.s + k.o.join("") + k.n).trim(); }
  /* bozuk kayıttan yalnız sağlam kartlar alınır */
  function temizle(l) { return (Array.isArray(l) ? l : []).filter(function (k) { return k && typeof k.s === "string" && typeof k.n === "string" && Array.isArray(k.o) && k.o.length === 3 && k.o.every(function (o) { return typeof o === "string"; }); }).map(function (k) { return { alan: ALANLAR.indexOf(k.alan) < 0 ? "mechanics" : k.alan, s: k.s, o: k.o.slice(), d: [0, 1, 2].indexOf(k.d), n: k.n }; }); }
  /* sezona bağlı sözler: yıl, oyun adı, o yılın saha parçası, "bu sezon". Kılavuz çıkınca yeni saha parçaları SAHA'ya eklenir */
  var OYUNLAR = /\b(b[iİ]ocore|rebuilt|reefscape|crescendo|charged up|rapid react|infinite recharge|deep space|power up|steamworks|stronghold)\b/i, SAHA = /\b(tower|trench|fuel|bump|reef|coral|algae|barge|outpost)\b/i, HUB = /\b(HUB|SPEAKER)\b|\bHub(?=['’])|[^\s.?!:] Hub\b/, /* küçük harfle "hub" göbek demektir; AMP akım birimiyle karışır, aranmaz */ YIL = /\b20[1-3]\d\b(?!\s*(dev|rpm|N|W|A|V|g|kg|mm|cm|m|TL)\b)/, ZAMAN = /(bu|geçen) (sezon|yıl|sene)/i;
  function sezon(k) { var y = [k.s].concat(k.o, k.n).join(" \n "), m; [OYUNLAR, SAHA, HUB, YIL, ZAMAN].some(function (r) { return (m = r.exec(y)); }); return m ? m[0].replace(/^\S Hub$/, "Hub") : ""; }
  /* [ad, durum, söz]; durum: 1 tamam, 0 bak, -1 henüz yazılmadı */
  function denetle(k) {
    var o = k.o.map(function (x) { return x.trim(); }), hep = o.every(Boolean), n = k.n.trim(), b = o.map(function (x) { return x.length; }), en = Math.max.apply(null, b), az = Math.min.apply(null, b), s = sezon(k), es = hep && new Set(o.map(function (x) { return x.toLocaleLowerCase("tr"); })).size < 3, uzun = en - az > 12 && en > az * 1.6;
    return [
      k.s.trim() && k.d >= 0 ? ["Soru yazılı, doğru şık işaretli", 1, ""] : ["Soru yazılı, doğru şık işaretli mi?", dolu(k) || k.d >= 0 ? 0 : -1, !dolu(k) && k.d < 0 ? "" : k.s.trim() ? "Doğru şıkkı işaretle." : k.d < 0 ? "Soruyu yaz, doğru şıkkı işaretle." : "Soruyu yaz."],
      n.length > 19 ? ["Neden yazılı", 1, ""] : ["Neden yazılı mı?", n ? 0 : -1, n ? "Biraz daha aç: doğru şık neden doğru?" : ""],
      !hep ? ["Şıklar benzer uzunlukta mı?", -1, ""] : es ? ["Şıklar birbirinden farklı mı?", 0, "İki şık aynı."] : uzun ? ["Şıklar benzer uzunlukta mı?", 0, k.d >= 0 && b[k.d] === en ? "Doğru şık en uzunu, belli oluyor." : HARF[b.indexOf(en)] + " şıkkı ötekilerden uzun."] : ["Şıklar benzer uzunlukta", 1, ""],
      !dolu(k) ? ["Sezondan bağımsız mı?", -1, ""] : s ? ["Sezondan bağımsız mı?", 0, "“" + s + "” gelecek yıl değişebilir."] : ["Sezondan bağımsız", 1, ""]
    ];
  }
  function metin(k, alanAdi) { function y(x) { return x.trim() || "(boş)"; } return ["Alan: " + alanAdi, "Soru: " + y(k.s)].concat(k.o.map(function (o, i) { return HARF[i] + ") " + y(o); }), "Cevap: " + (HARF[k.d] || "(işaretlenmedi)"), "Neden: " + y(k.n)).join("\n"); }
  if (typeof module !== "undefined") { module.exports = { bosKart: bosKart, dolu: dolu, temizle: temizle, denetle: denetle, metin: metin, ALANLAR: ALANLAR }; return; }

  var kok = document.getElementById("soru"), YOL = {}, kartlar, no = 0; OYUN.yollar.forEach(function (y) { YOL[y.id] = y; });
  function n(t, c, y) { var e = document.createElement(t); if (c) e.className = c; if (y != null) e.textContent = y; return e; }
  function dugme(y, f, c) { var b = n("button", c, y); b.type = "button"; b.onclick = f; return b; }
  function simge(d) { var s = n("span"); s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; return s.firstChild; }
  var TIK = "M5 12.5l4.5 4.5L19 7.5", CARPI = "M7 7l10 10M17 7L7 17";
  function oku() { var l; try { l = JSON.parse(localStorage.getItem(AD)); } catch (e) { l = null; } kartlar = temizle(l); if (!kartlar.length) kartlar.push(bosKart()); no = Math.min(no, kartlar.length - 1); }
  function yaz() { var l = kartlar.filter(dolu); try { if (l.length) localStorage.setItem(AD, JSON.stringify(l)); else localStorage.removeItem(AD); } catch (e) { son.textContent = "Bu tarayıcı saklamıyor. Sayfayı kapatmadan kopyala."; } }

  var form = n("section", "form"), sekme = n("div", "kartlar"), alan = n("select"), soru = n("textarea"), siklar = n("fieldset"), neden = n("textarea"), sil = dugme("Bu kartı sil", kartSil, "metin"), son = n("p", "son"), uyari = n("p", "uyari"), on = n("section", "on"), kart = n("div", "onkart"), liste = n("ul", "kontrol"), kagit = n("div", "kagit"), KUTU = [], RADYO = [];
  function etiket(ad, e) { var l = n("label", "alan"); l.append(n("span", "", ad), e); return l; }
  ALANLAR.forEach(function (i) { var o = n("option", "", YOL[i].ad); o.value = i; alan.append(o); });
  soru.rows = 3; soru.maxLength = 240; soru.placeholder = "Örnek: Kolun dişli oranını büyüttün. Kol nasıl değişir?"; neden.rows = 3; neden.maxLength = 400; neden.placeholder = "Örnek: Oran büyüyünce kol yavaşlar, tork artar. Motorun gücü değişmez.";
  siklar.append(n("legend", "", "Şıklar. Doğru olanı işaretle."));
  [0, 1, 2].forEach(function (i) { var d = n("div", "sikyaz"), r = n("input"), t = n("input"); r.type = "radio"; r.name = "dogru"; r.setAttribute("aria-label", HARF[i] + " şıkkı doğru"); t.type = "text"; t.maxLength = 90; t.autocomplete = "off"; t.placeholder = HARF[i] + ": " + ["Yavaşlar, güçlenir", "Hızlanır, zayıflar", "Hiç değişmez"][i]; t.setAttribute("aria-label", HARF[i] + " şıkkı"); r.onchange = degisti; t.oninput = degisti; RADYO.push(r); KUTU.push(t); d.append(r, t); siklar.append(d); });
  alan.onchange = soru.oninput = neden.oninput = degisti; sekme.setAttribute("role", "group"); sekme.setAttribute("aria-label", "Kartların"); son.setAttribute("role", "status"); on.setAttribute("aria-label", "Önizleme"); liste.setAttribute("aria-label", "Kontrol listesi");
  form.append(n("h1", "", "Soruyu sen yaz"), sekme, etiket("Alan", alan), etiket("Soru", soru), uyari, siklar, etiket("Neden", neden));
  var isler = n("div", "isler"); isler.append(dugme("Kopyala", kopyala, "dugme"), dugme("Yazdır", yazdir, "dugme ikinci"), sil);
  on.append(kart, liste, isler, son, n("p", "gizli", "Sorun siteye kendiliğinden girmez: kopyala ya da yazdır, mentoruna ver. Kartlar yalnız bu cihazda durur."));
  uyari.id = "soru-uyari"; soru.setAttribute("aria-describedby", uyari.id);
  /* uyarı eksik kutunun altında durur; kutu ekrana kayarak gelir */
  function uyar(y) { uyari.textContent = y; if (!y) return soru.removeAttribute("aria-invalid"); son.textContent = ""; soru.setAttribute("aria-invalid", "true"); soru.focus({ preventScroll: true }); soru.scrollIntoView({ block: "center", behavior: KAYIT.K.az || matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); }
  var govde = n("div", "govde"); govde.append(form, on); kok.append(KAYIT.ust("soru-yaz.html", "index.html"), govde, kagit);

  function degisti() { kartlar[no] = { alan: alan.value, s: soru.value, o: KUTU.map(function (t) { return t.value; }), d: RADYO.findIndex(function (r) { return r.checked; }), n: neden.value }; son.textContent = ""; uyar(""); yaz(); cizSekme(); onizle(); }
  function doldur() { var k = kartlar[no]; uyar(""); alan.value = k.alan; soru.value = k.s; k.o.forEach(function (o, i) { KUTU[i].value = o; RADYO[i].checked = k.d === i; }); neden.value = k.n; cizSekme(); onizle(); }
  function cizSekme() {
    var odak = sekme.contains(document.activeElement); sekme.textContent = ""; sekme.hidden = kartlar.length < 2 && !dolu(kartlar[0]);
    kartlar.forEach(function (k, i) { var b = dugme(k.s.trim() || "Yeni soru", function () { no = i; son.textContent = ""; doldur(); }); b.setAttribute("aria-pressed", String(i === no)); b.prepend(n("b", "", i + 1)); sekme.append(b); });
    sekme.append(dugme("+ Yeni", function () { var b = kartlar.findIndex(function (k) { return !dolu(k); }); if (b < 0) b = kartlar.push(bosKart(kartlar[no].alan)) - 1; no = b; son.textContent = ""; doldur(); soru.focus(); }, "yeni")); if (odak) sekme.children[no].focus();
  }
  /* önizleme dersteki soru gibi çalışır: şıkka basınca doğrusu ve neden açılır */
  function onizle() {
    var k = kartlar[no], r = RENK[k.alan], g = n("div", "is"), ne = n("p", "neden"), h = n("h2", k.s.length > 62 ? "uzun" : "", k.s.trim() || "Sorun burada görünür"); kart.className = "onkart " + (r[1] === "#fff" ? "salon" : "acik " + k.alan); kart.style.setProperty("--z", r[0]); ne.setAttribute("role", "status");
    k.o.forEach(function (o, i) { var b = dugme("", function () {
      if (k.d < 0) { ne.textContent = "Önce doğru şıkkı işaretle."; return; } Array.prototype.forEach.call(g.children, function (x, j) { x.disabled = true; if (j === k.d || j === i) { x.classList.add(j === k.d ? "iyi" : "kotu"); x.append(simge(j === k.d ? TIK : CARPI)); } });
      TINI.cal(i === k.d ? "dogru" : "yanlis"); ne.replaceChildren(n("b", "", i === k.d ? "Doğru. " : "Bu sefer olmadı. "), k.n.trim()); var y = dugme("Yeniden dene", function () { onizle(); kart.querySelector(".sik").focus(); }, "metin"); kart.append(y); y.focus({ preventScroll: true });
    }, "sik"); b.append(n("span", "", o.trim() || HARF[i] + " şıkkı")); g.append(b); });
    kart.replaceChildren(n("small", "", YOL[k.alan].ad), h, g, ne);
    liste.replaceChildren.apply(liste, denetle(k).map(function (x) { var li = n("li", ["bos", "bak", "tamam"][x[1] + 1]); if (x[1] > 0) li.append(simge(TIK)); li.append(n("b", "", x[0]), x[2] ? " " + x[2] : ""); return li; }));
    sil.hidden = kartlar.length < 2 && !dolu(k); cizKagit();
  }
  function cizKagit() { kagit.textContent = ""; kartlar.filter(dolu).forEach(function (k, i) { var a = n("article"), o = n("ol"); a.append(n("small", "", i + 1 + ". " + YOL[k.alan].ad), n("h2", "", k.s.trim() || "(soru boş)")); k.o.forEach(function (x) { o.append(n("li", "", x.trim() || "(boş)")); }); var p = n("p"), c = n("p"); c.append(n("b", "", "Cevap: "), HARF[k.d] || "işaretlenmedi"); p.append(n("b", "", "Neden: "), k.n.trim() || "(boş)"); a.append(o, c, p, n("p", "mentor", "Mentor notu:")); kagit.append(a); }); }
  function kopyala() { if (!dolu(kartlar[no])) return uyar("Önce soruyu yaz."); var m = metin(kartlar[no], YOL[kartlar[no].alan].ad); KAYIT.kopyala(m, function (ok) { son.textContent = ok ? "Kopyalandı. Mentoruna yapıştır." : "Kopyalanamadı. Buradan seçip kopyala:"; if (ok) return; var t = n("textarea"); t.readOnly = true; t.rows = 6; t.value = m; t.setAttribute("aria-label", "Sorunun metni"); son.append(t); t.focus(); t.select(); }); }
  function yazdir() { if (!kartlar.some(dolu)) return uyar("Önce soruyu yaz."); print(); }
  function kartSil() {
    var eski = kartlar.slice(), yer = no; kartlar.splice(no, 1); if (!kartlar.length) kartlar.push(bosKart(eski[0].alan)); no = Math.min(no, kartlar.length - 1); yaz(); doldur(); son.textContent = "Kart silindi. ";
    var g = dugme("Geri al", function () { kartlar = eski; no = yer; yaz(); doldur(); son.textContent = "Geri alındı."; sil.focus(); }, "metin"); son.append(g); g.focus();
  }
  addEventListener("storage", function (o) { if (o.key === AD || o.key === null) { oku(); doldur(); } }); /* başka sekmede yazılan */
  oku(); doldur();
})();
