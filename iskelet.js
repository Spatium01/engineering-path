/* Ana sayfanın beklemeden açılması için yalnız alan adları ve kendi sayfası olan dersin adresi (veri.js'ten). Üniteleri ve dersleri ders/mufredat.js kurar;
   soruları ve sözlüğü oyun.js ilk ekrandan sonra getirir (icerikGetir). veri.js ile aynı kaldığını iskelet.test.js denetler. */
window.OYUN = { yollar: [{ id: "mechanics", g: "technical", ad: "Mekanik", kisa: "Mekanik", u: [{ d: [{ id: "m02k1", adres: "kurtar.html", q: [] }] }] },
  { id: "cad", g: "technical", ad: "CAD ve Üretim", kisa: "CAD", u: [] },
  { id: "electronics", g: "technical", ad: "Elektrik ve Pnömatik", kisa: "Elektrik", u: [] },
  { id: "robotics", g: "technical", ad: "Yazılım", kisa: "Yazılım", u: [] },
  { id: "strategy", g: "technical", ad: "Strateji ve Gözlem", kisa: "Strateji", u: [] },
  { id: "media", g: "pr", ad: "Medya", kisa: "Medya", u: [] },
  { id: "public-relations", g: "pr", ad: "Sponsorluk ve Bütçe", kisa: "Sponsorluk", u: [] },
  { id: "outreach", g: "pr", ad: "Outreach", kisa: "Outreach", u: [] },
  { id: "award-writing", g: "pr", ad: "Ödüller", kisa: "Ödüller", u: [] }], sozluk: [] };
