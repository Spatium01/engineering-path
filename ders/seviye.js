/* Seviye testi: her alandan beş soru, kolaydan zora. DOGRULA: testte tek sorusu olan ünitenin ikinci sorusu; ilki doğru bilinirse sorulur. Aynı üniteden, ders sonunda sorulmayan kısa sorular. sc01 ve pa00'da uygun soru yok, testle geçilmezler. */
window.DOGRULA = {
  m01: "m01l03q01", m02: "m02l01q05", m03: "m03l03q06", m11: "m11l01q06", m12: "m12l01q07",
  c00: "c00l01q01", c02: "c02l01q05", c07: "c07l01q06", c09: "c09l01q06", c11: "c11l03q05",
  e01: "e01l03q05", e02: "e08l01q03", e04: "e00l05q04", e06: "e06l03q06", e10: "e10l01q06",
  r00: "r00l01q04", r02: "r05l02q06", r03: "r06l02q06", r08: "r08l03q01", r10: "r10l02q06",
  pm01: "pm01l02q05", ph02: "ph02l02q01", pt01: "pt01l03q06", pt02: "pt02l03q05", po00: "po00l03q03"
};
window.SEVIYE = {
  "mechanics": ["m03l02q04", "m01l03q05", "m11l01h1", "m02l03q05", "m12l03q01"],
  "cad": ["c00l04q06", "c02l03q01", "c09l01q03", "c07l01q03", "c11l01q01"],
  "electronics": ["e02l02q05", "e01l03q03", "e00l05q01", "e06l01q03", "e10l05q01"],
  "robotics": ["r00l01q01", "r02l02q03", "r06l06q01", "r08l02q03", "r10l03q03"],
  "strategy": ["sc01l02q01", "pt00l06q01", "sc00l05q01", "pt00l06q02", "sc00l03q03"],
  "media": ["pm01l02q01", "pm02l01q11", "pm00l05q02", "pm00l06q01", "pm02l04q11"],
  "public-relations": ["ph02l01q01", "pt01l01q02", "ph01l02q01", "pt02l03q04", "ph01l03q04"],
  "outreach": ["po00l03q06", "po02l02q01", "po01l01q02", "po01l04q03", "po02l03q04"],
  "award-writing": ["pa01l01q02", "pa00l01q03", "pa03l03q01", "pa00l05q02", "pa03l02q02"]
};
