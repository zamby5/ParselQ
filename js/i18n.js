/* Statik arayüz metinleri için TR → EN/RU/DE çeviri (veri, hesap çıktıları ve asistan yanıtları Türkçe kalır). */
(function () {
  "use strict";
  var T = {
    "Harita": ["Map", "Карта", "Karte"], "İmar": ["Zoning", "Зонирование", "Bebauung"], "Sanal Drone": ["Virtual Drone", "Виртуальный дрон", "Virtuelle Drohne"],
    "Piyasa": ["Market", "Рынок", "Markt"], "Ana": ["Home", "Главная", "Start"], "Drone": ["Drone", "Дрон", "Drohne"],
    "Dil": ["Language", "Язык", "Sprache"], "Tema": ["Theme", "Тема", "Design"], "Sistem": ["System", "Системная", "System"], "Açık": ["Light", "Светлая", "Hell"], "Koyu": ["Dark", "Тёмная", "Dunkel"],
    "İçeriğe geç": ["Skip to content", "Перейти к содержимому", "Zum Inhalt"], "Kapat": ["Close", "Закрыть", "Schließen"],
    "İnteraktif Harita": ["Interactive Map", "Интерактивная карта", "Interaktive Karte"], "İmar & İnşaat Alanı": ["Zoning & Floor Area", "Зонирование и площадь застройки", "Bebauung & Geschossfläche"],
    "Sanal Drone Stüdyosu": ["Virtual Drone Studio", "Студия виртуального дрона", "Virtuelles Drohnenstudio"], "Piyasa Emsal Analizi": ["Market Comparable Analysis", "Анализ рыночных аналогов", "Marktvergleichsanalyse"], "İhale Takip": ["Tender Tracking", "Отслеживание тендеров", "Ausschreibungen"],
    "Parsel, imar ve piyasa verisi": ["Parcel, zoning and market data", "Участок, зонирование и рыночные данные", "Flurstück-, Bebauungs- und Marktdaten"], "tek ekranda": ["on one screen", "на одном экране", "auf einem Bildschirm"],
    "Ada/parsel, mahalle veya koordinat yazın; imar durumu, inşaat alanı ve piyasa emsal bilgisini anında görün.": ["Enter block/parcel, neighbourhood or coordinates to see zoning, floor area and market comparables instantly.", "Введите квартал/участок, район или координаты, чтобы сразу увидеть зонирование, площадь застройки и рыночные аналоги.", "Geben Sie Block/Flurstück, Stadtteil oder Koordinaten ein und sehen Sie Bebauung, Geschossfläche und Marktvergleiche sofort."],
    "Sorgula": ["Search", "Поиск", "Suchen"], "Aktif ihale": ["Active tenders", "Активные тендеры", "Aktive Ausschreibungen"], "Örnek parsel": ["Sample parcels", "Примеры участков", "Beispielflurstücke"], "Emsal kaydı": ["Comparable records", "Записи аналогов", "Vergleichsdaten"],
    "İnteraktif Harita & 3B Arazi": ["Interactive Map & 3D Terrain", "Интерактивная карта и 3D-рельеф", "Interaktive Karte & 3D-Gelände"],
    "Parsel": ["Parcel", "Участок", "Flurstück"], "İmar Planı": ["Zoning Plan", "План зонирования", "Bebauungsplan"], "3B Arazi/Eğim": ["3D Terrain/Slope", "3D-рельеф/уклон", "3D-Gelände/Neigung"], "Yol Cephesi": ["Road Frontage", "Выход на дорогу", "Straßenfront"], "Deprem/Fay": ["Earthquake/Fault", "Землетрясения/разлом", "Erdbeben/Verwerfung"],
    "TKGM GeoJSON yükle": ["Upload TKGM GeoJSON", "Загрузить GeoJSON ТКГМ", "TKGM-GeoJSON laden"], "Worker URL (Groq proxy)": ["Worker URL (Groq proxy)", "URL Worker (прокси Groq)", "Worker-URL (Groq-Proxy)"],
    "İmar Durumu & İnşaat Alanı": ["Zoning Status & Floor Area", "Статус зонирования и площадь застройки", "Bebauungsstatus & Geschossfläche"], "Uydu / İmar Planı Karşılaştırma": ["Satellite / Zoning Plan Comparison", "Спутник / план зонирования", "Satellit / Bebauungsplan im Vergleich"],
    "İmar Planı (şematik)": ["Zoning Plan (schematic)", "План зонирования (схема)", "Bebauungsplan (schematisch)"], "Uydu (şematik)": ["Satellite (schematic)", "Спутник (схема)", "Satellit (schematisch)"],
    "Şematik önizleme: gerçek uydu görüntüsü ve parsel sınırı Harita bölümündedir.": ["Schematic preview: real satellite imagery and the parcel boundary are in the Map section.", "Схематичный просмотр: реальный спутниковый снимок и границы участка — в разделе «Карта».", "Schematische Vorschau: echtes Satellitenbild und Flurstücksgrenze finden Sie im Kartenbereich."],
    "Yaklaşık İnşaat Alanı": ["Approximate Floor Area", "Ориентировочная площадь застройки", "Ungefähre Geschossfläche"], "Parsel m²": ["Parcel m²", "Участок, м²", "Flurstück m²"], "TAKS": ["Site coverage (TAKS)", "Коэфф. застройки (TAKS)", "Grundflächenzahl (TAKS)"], "KAKS (Emsal)": ["Floor area ratio (KAKS)", "Коэфф. плотности (KAKS)", "Geschossflächenzahl (KAKS)"], "Kat adedi": ["Floors", "Этажей", "Geschosse"],
    "Sanal Drone & 360° Tanıtım Stüdyosu": ["Virtual Drone & 360° Promo Studio", "Студия виртуального дрона и 360°", "Virtuelle Drohne & 360°-Präsentationsstudio"],
    "Dikey 9:16 · Reels/Story": ["Vertical 9:16 · Reels/Story", "Вертикальный 9:16 · Reels/Story", "Hochformat 9:16 · Reels/Story"], "Kare 1:1 · Gönderi": ["Square 1:1 · Post", "Квадрат 1:1 · Публикация", "Quadrat 1:1 · Beitrag"], "Yatay 16:9 · YouTube/Web": ["Landscape 16:9 · YouTube/Web", "Горизонтальный 16:9 · YouTube/Web", "Querformat 16:9 · YouTube/Web"],
    "Önizleme şematik bir kamera hareketidir; gerçek video üretimi/kaydı ayrı Drone Parsel Sim uygulamasındadır.": ["The preview is a schematic camera move; real video production/recording is in the separate Drone Parsel Sim app.", "Просмотр — схематичное движение камеры; запись настоящего видео выполняется в отдельном приложении Drone Parsel Sim.", "Die Vorschau ist eine schematische Kamerabewegung; echte Videoerstellung erfolgt in der separaten App Drone Parsel Sim."],
    "Danışman / Ofis": ["Consultant / Office", "Консультант / офис", "Berater / Büro"], "Telefon": ["Phone", "Телефон", "Telefon"], "Marka rengi": ["Brand colour", "Цвет бренда", "Markenfarbe"],
    "Piyasa Emsal Analizi_h": ["", "", ""],
    "İlçe": ["District", "Район", "Bezirk"], "Emsal bantları kurgusal örnek veri setidir.": ["Comparable ranges are a fictional sample dataset.", "Диапазоны аналогов — вымышленный пример набора данных.", "Die Vergleichsspannen sind ein fiktiver Beispieldatensatz."],
    "İhale Takip Panosu": ["Tender Tracking Board", "Панель отслеживания тендеров", "Ausschreibungs-Übersicht"], "Sayılar kurgusal örnek veridir.": ["Figures are fictional sample data.", "Числа — вымышленные примерные данные.", "Die Zahlen sind fiktive Beispieldaten."],
    "Yasal Uyarı:": ["Disclaimer:", "Правовое уведомление:", "Hinweis:"],
    "Bu sürümdeki parsel, emsal ve ihale verileri yalnızca arayüzü göstermek için hazırlanmış kurgusal örnek veridir. Yüklenen TKGM GeoJSON dosyası geometri ve alan sağlar; imar katsayıları dosyada yoktur. Harita, imar ve fiyat bilgileri bilgilendirme amaçlıdır; resmî belge yerine geçmez. Sanal drone ve 360° görünümler bilgisayar üretimi canlandırmadır. Karar öncesi ilgili kurumlardan güncel bilgi alınmalıdır.": [
      "Parcel, comparable and tender data in this version are fictional sample data made only to demonstrate the interface. An uploaded TKGM GeoJSON provides geometry and area; zoning ratios are not in the file. Map, zoning and price information is for information only and is not an official document. Virtual drone and 360° views are computer-generated animations. Obtain current information from the relevant authorities before deciding.",
      "Данные об участках, аналогах и тендерах в этой версии — вымышленные примеры, созданные только для демонстрации интерфейса. Загруженный GeoJSON ТКГМ содержит геометрию и площадь; коэффициентов зонирования в файле нет. Сведения о карте, зонировании и ценах носят информационный характер и не заменяют официальные документы. Виртуальный дрон и 360° — компьютерная анимация. Перед принятием решения запросите актуальную информацию в соответствующих органах.",
      "Die Flurstücks-, Vergleichs- und Ausschreibungsdaten dieser Version sind fiktive Beispieldaten, nur zur Demonstration der Oberfläche. Eine hochgeladene TKGM-GeoJSON liefert Geometrie und Fläche; Bebauungskennzahlen sind nicht enthalten. Karten-, Bebauungs- und Preisangaben dienen nur der Information und ersetzen kein amtliches Dokument. Virtuelle Drohnen- und 360°-Ansichten sind computergenerierte Animationen. Holen Sie vor Entscheidungen aktuelle Auskünfte bei den zuständigen Stellen ein."],
    "Plan notları": ["Plan notes", "Примечания к плану", "Planhinweise"], "Parsel / çap bilgilerini ve plan notlarını elle gir": ["Enter parcel / survey details and plan notes manually", "Ввести данные участка / чертежа и примечания к плану вручную", "Flurstücks-/Vermessungsdaten und Planhinweise manuell eingeben"],
    "İl": ["Province", "Провинция", "Provinz"], "Mahalle": ["Neighbourhood", "Квартал", "Stadtteil"], "Ada": ["Block", "Квартал (ada)", "Block"], "Pafta": ["Map sheet", "Лист карты", "Kartenblatt"],
    "Alan (m²)": ["Area (m²)", "Площадь (м²)", "Fläche (m²)"], "Nitelik": ["Land type", "Назначение", "Nutzungsart"], "İmar durumu": ["Zoning status", "Статус зонирования", "Bebauungsstatus"],
    "KAKS": ["FAR (KAKS)", "Коэфф. плотности (KAKS)", "GFZ (KAKS)"], "Hmax (m)": ["Hmax (m)", "Hmax (м)", "Hmax (m)"], "Eğim (%)": ["Slope (%)", "Уклон (%)", "Neigung (%)"],
    "Yol cephesi": ["Road frontage", "Выход на дорогу", "Straßenfront"], "Çekme mesafeleri": ["Setbacks", "Отступы", "Grenzabstände"],
    "Plan notları (isteğe bağlı)": ["Plan notes (optional)", "Примечания к плану (необязательно)", "Planhinweise (optional)"], "Uygula": ["Apply", "Применить", "Anwenden"], "Sıfırla": ["Reset", "Сбросить", "Zurücksetzen"],
    "Boş bıraktığın alan \"Veri yok\" olur. Girdiğin bilgiler kullanıcı girişi olarak işaretlenir, resmî belge yerine geçmez.": ["Fields left empty become \"No data\". Your entries are marked as user input and are not an official document.", "Пустые поля станут «Нет данных». Введённые сведения помечаются как пользовательский ввод и не заменяют официальный документ.", "Leere Felder werden zu „Keine Daten“. Ihre Eingaben gelten als Nutzereingabe und ersetzen kein amtliches Dokument."],
    "Ask·Q Asistan": ["Ask·Q Assistant", "Ассистент Ask·Q", "Ask·Q Assistent"], "Mesaj": ["Message", "Сообщение", "Nachricht"], "Gönder": ["Send", "Отправить", "Senden"]
  };
  delete T["Piyasa Emsal Analizi_h"];
  /* "Piyasa Emsal Analizi" hem bölüm başlığı hem menü öğesi: aynı çeviri */
  var A = { "Menüyü aç": ["Open menu", "Открыть меню", "Menü öffnen"], "Menü": ["Menu", "Меню", "Menü"], "Ana menü": ["Main menu", "Главное меню", "Hauptmenü"], "Çekmece menü": ["Drawer menu", "Боковое меню", "Seitenmenü"],
    "Katmanlar": ["Layers", "Слои", "Ebenen"], "Alt menü": ["Bottom menu", "Нижнее меню", "Untere Navigation"], "Asistanı aç": ["Open assistant", "Открыть ассистента", "Assistent öffnen"],
    "Kapat": ["Close", "Закрыть", "Schließen"], "Parsel haritası": ["Parcel map", "Карта участка", "Flurstückskarte"], "Platform sayaçları": ["Platform counters", "Счётчики платформы", "Plattform-Zähler"],
    "Örn: 1234 ada 5 parsel veya Kızılarık": ["e.g. block 1234 parcel 5 or Kızılarık", "напр.: квартал 1234 участок 5 или Kızılarık", "z. B. Block 1234 Flurstück 5 oder Kızılarık"],
    "Örn: 1234 ada 5 parsel": ["e.g. block 1234 parcel 5", "напр.: квартал 1234 участок 5", "z. B. Block 1234 Flurstück 5"],
    "Önizlemeyi oynat": ["Play preview", "Воспроизвести просмотр", "Vorschau abspielen"],
    "Ada/parsel, il/ilçe/mahalle veya koordinat": ["Block/parcel, province/district/neighbourhood or coordinates", "Квартал/участок, провинция/район или координаты", "Block/Flurstück, Provinz/Bezirk/Stadtteil oder Koordinaten"] };
  var idx = { en: 0, ru: 1, de: 2 }, orig = new Map(), origAttr = new Map();
  var SKIP = "script,style,#msgs,#facts,#calcOut,#emsalOut,#bCard,#ihaleGrid,#sugg,#emsalSel,#mapNote,#liveStatus";
  var ATTRS = ["aria-label", "placeholder"];

  function walk(l) {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (n) {
      if (n.parentElement && n.parentElement.closest(SKIP)) return;
      var o = orig.has(n) ? orig.get(n) : n.nodeValue, m = o.match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m[2] || !T[m[2]]) return;
      orig.set(n, o); n.nodeValue = l === "tr" ? o : m[1] + T[m[2]][idx[l]] + m[3];
    });
    document.querySelectorAll("[aria-label],[placeholder]").forEach(function (el) {
      if (el.closest("#msgs")) return;
      ATTRS.forEach(function (a) {
        if (!el.hasAttribute(a)) return;
        var key = el, k2 = origAttr.get(el) || {}, o = k2[a] != null ? k2[a] : el.getAttribute(a);
        if (!A[o]) return;
        k2[a] = o; origAttr.set(el, k2); el.setAttribute(a, l === "tr" ? o : A[o][idx[l]]);
      });
    });
  }
  window.I18N = { apply: function (l) { if (l !== "tr" && !(l in idx)) l = "tr"; walk(l); }, strings: T };
})();
