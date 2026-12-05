/* Örnek veri: GeoJSON uyumlu parseller, emsal ve ihale seti (kurgusaldır) */
window.MOCK = {
  parcels: [
    { id: "1234/5", il: "Antalya", ilce: "Muratpaşa", mahalle: "Kızılarık", ada: 1234, parsel: 5,
      alan: 850, taks: 0.30, kaks: 1.20, kat: 4, egim: 8, cephe: "Güney, 12 m yol", fay: "Düşük",
      imar: "Konut Alanı (Ayrık Nizam)", merkez: [36.8841, 30.7056],
      geo: { type: "Feature", properties: {}, geometry: { type: "Polygon",
        coordinates: [[[30.7050,36.8838],[30.7060,36.8838],[30.7061,36.8845],[30.7051,36.8846],[30.7050,36.8838]]] } } },
    { id: "210/12", il: "Antalya", ilce: "Konyaaltı", mahalle: "Hurma", ada: 210, parsel: 12,
      alan: 1320, taks: 0.25, kaks: 0.75, kat: 3, egim: 14, cephe: "Doğu, 10 m yol", fay: "Orta",
      imar: "Turizm + Konut Karma", merkez: [36.8643, 30.6307],
      geo: { type: "Feature", properties: {}, geometry: { type: "Polygon",
        coordinates: [[[30.6300,36.8640],[30.6312,36.8639],[30.6314,36.8648],[30.6302,36.8649],[30.6300,36.8640]]] } } },
    { id: "88/3", il: "Antalya", ilce: "Kepez", mahalle: "Varsak", ada: 88, parsel: 3,
      alan: 640, taks: 0.40, kaks: 1.60, kat: 5, egim: 3, cephe: "Kuzey, 15 m yol", fay: "Düşük",
      imar: "Ticaret + Konut", merkez: [36.9402, 30.7005],
      geo: { type: "Feature", properties: {}, geometry: { type: "Polygon",
        coordinates: [[[30.7000,36.9399],[30.7008,36.9399],[30.7009,36.9406],[30.7001,36.9406],[30.7000,36.9399]]] } } }
  ],
  emsal: { // TL/m²
    "Muratpaşa": { min: 38000, ort: 52000, max: 71000, adet: 46 },
    "Konyaaltı": { min: 34000, ort: 47000, max: 66000, adet: 31 },
    "Kepez": { min: 18000, ort: 26000, max: 35000, adet: 22 }
  },
  ihale: { "Antalya": 128, "Muratpaşa": 34, "Konyaaltı": 19, "Kepez": 41, "Aksu": 17, "Döşemealtı": 17 },
  oneriler: ["1234 ada 5 parsel", "Kızılarık Muratpaşa", "Konyaaltı Hurma", "Kepez Varsak", "36.8841, 30.7056"]
};
