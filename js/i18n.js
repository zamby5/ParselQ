/* Statik arayüz metinleri için TR → EN/RU/DE çeviri (veri, hesap çıktıları ve asistan yanıtları Türkçe kalır). */
(function () {
  "use strict";
  var T = {
    "Harita": [
    "Map",
    "Карта",
    "Karte"
    ],
    "İmar": [
    "Zoning",
    "Зонирование",
    "Bebauung"
    ],
    "Sanal Drone": [
    "Virtual Drone",
    "Виртуальный дрон",
    "Virtuelle Drohne"
    ],
    "Piyasa": [
    "Market",
    "Рынок",
    "Markt"
    ],
    "Ana": [
    "Home",
    "Главная",
    "Start"
    ],
    "Drone": [
    "Drone",
    "Дрон",
    "Drohne"
    ],
    "Dil": [
    "Language",
    "Язык",
    "Sprache"
    ],
    "Tema": [
    "Theme",
    "Тема",
    "Design"
    ],
    "Sistem": [
    "System",
    "Системная",
    "System"
    ],
    "Açık": [
    "Light",
    "Светлая",
    "Hell"
    ],
    "Koyu": [
    "Dark",
    "Тёмная",
    "Dunkel"
    ],
    "İçeriğe geç": [
    "Skip to content",
    "Перейти к содержимому",
    "Zum Inhalt"
    ],
    "Kapat": [
    "Close",
    "Закрыть",
    "Schließen"
    ],
    "İnteraktif Harita": [
    "Interactive Map",
    "Интерактивная карта",
    "Interaktive Karte"
    ],
    "İmar & İnşaat Alanı": [
    "Zoning & Floor Area",
    "Зонирование и площадь застройки",
    "Bebauung & Geschossfläche"
    ],
    "Sanal Drone Stüdyosu": [
    "Virtual Drone Studio",
    "Студия виртуального дрона",
    "Virtuelles Drohnenstudio"
    ],
    "Piyasa Emsal Analizi": [
    "Market Comparable Analysis",
    "Анализ рыночных аналогов",
    "Marktvergleichsanalyse"
    ],
    "İhale Takip": [
    "Tender Tracking",
    "Отслеживание тендеров",
    "Ausschreibungen"
    ],
    "Parsel, imar ve piyasa verisi": [
    "Parcel, zoning and market data",
    "Участок, зонирование и рыночные данные",
    "Flurstück-, Bebauungs- und Marktdaten"
    ],
    "tek ekranda": [
    "on one screen",
    "на одном экране",
    "auf einem Bildschirm"
    ],
    "Ada/parsel, mahalle veya koordinat yazın; imar durumu, inşaat alanı ve piyasa emsal bilgisini anında görün.": [
    "Enter block/parcel, neighbourhood or coordinates to see zoning, floor area and market comparables instantly.",
    "Введите квартал/участок, район или координаты, чтобы сразу увидеть зонирование, площадь застройки и рыночные аналоги.",
    "Geben Sie Block/Flurstück, Stadtteil oder Koordinaten ein und sehen Sie Bebauung, Geschossfläche und Marktvergleiche sofort."
    ],
    "Sorgula": [
    "Search",
    "Поиск",
    "Suchen"
    ],
    "Emsal kaydı": [
    "Comparable records",
    "Записи аналогов",
    "Vergleichsdaten"
    ],
    "İnteraktif Harita & 3B Arazi": [
    "Interactive Map & 3D Terrain",
    "Интерактивная карта и 3D-рельеф",
    "Interaktive Karte & 3D-Gelände"
    ],
    "Parsel": [
    "Parcel",
    "Участок",
    "Flurstück"
    ],
    "İmar Planı": [
    "Zoning Plan",
    "План зонирования",
    "Bebauungsplan"
    ],
    "3B Arazi/Eğim": [
    "3D Terrain/Slope",
    "3D-рельеф/уклон",
    "3D-Gelände/Neigung"
    ],
    "Yol Cephesi": [
    "Road Frontage",
    "Выход на дорогу",
    "Straßenfront"
    ],
    "Deprem/Fay": [
    "Earthquake/Fault",
    "Землетрясения/разлом",
    "Erdbeben/Verwerfung"
    ],
    "TKGM GeoJSON yükle": [
    "Upload TKGM GeoJSON",
    "Загрузить GeoJSON ТКГМ",
    "TKGM-GeoJSON laden"
    ],
    "Worker URL (Groq proxy)": [
    "Worker URL (Groq proxy)",
    "URL Worker (прокси Groq)",
    "Worker-URL (Groq-Proxy)"
    ],
    "İmar Durumu & İnşaat Alanı": [
    "Zoning Status & Floor Area",
    "Статус зонирования и площадь застройки",
    "Bebauungsstatus & Geschossfläche"
    ],
    "Yaklaşık İnşaat Alanı": [
    "Approximate Floor Area",
    "Ориентировочная площадь застройки",
    "Ungefähre Geschossfläche"
    ],
    "Parsel m²": [
    "Parcel m²",
    "Участок, м²",
    "Flurstück m²"
    ],
    "TAKS": [
    "Site coverage (TAKS)",
    "Коэфф. застройки (TAKS)",
    "Grundflächenzahl (TAKS)"
    ],
    "KAKS (Emsal)": [
    "Floor area ratio (KAKS)",
    "Коэфф. плотности (KAKS)",
    "Geschossflächenzahl (KAKS)"
    ],
    "Kat adedi": [
    "Floors",
    "Этажей",
    "Geschosse"
    ],
    "Sanal Drone & 360° Tanıtım Stüdyosu": [
    "Virtual Drone & 360° Promo Studio",
    "Студия виртуального дрона и 360°",
    "Virtuelle Drohne & 360°-Präsentationsstudio"
    ],
    "Dikey 9:16 · Reels/Story": [
    "Vertical 9:16 · Reels/Story",
    "Вертикальный 9:16 · Reels/Story",
    "Hochformat 9:16 · Reels/Story"
    ],
    "Kare 1:1 · Gönderi": [
    "Square 1:1 · Post",
    "Квадрат 1:1 · Публикация",
    "Quadrat 1:1 · Beitrag"
    ],
    "Yatay 16:9 · YouTube/Web": [
    "Landscape 16:9 · YouTube/Web",
    "Горизонтальный 16:9 · YouTube/Web",
    "Querformat 16:9 · YouTube/Web"
    ],
    "Danışman / Ofis": [
    "Consultant / Office",
    "Консультант / офис",
    "Berater / Büro"
    ],
    "Telefon": [
    "Phone",
    "Телефон",
    "Telefon"
    ],
    "Marka rengi": [
    "Brand colour",
    "Цвет бренда",
    "Markenfarbe"
    ],
    "İlçe": [
    "District",
    "Район",
    "Bezirk"
    ],
    "İhale Takip Panosu": [
    "Tender Tracking Board",
    "Панель отслеживания тендеров",
    "Ausschreibungs-Übersicht"
    ],
    "Yasal Uyarı:": [
    "Disclaimer:",
    "Правовое уведомление:",
    "Hinweis:"
    ],
    "Plan notları": [
    "Plan notes",
    "Примечания к плану",
    "Planhinweise"
    ],
    "Parsel / çap bilgilerini ve plan notlarını elle gir": [
    "Enter parcel / survey details and plan notes manually",
    "Ввести данные участка / чертежа и примечания к плану вручную",
    "Flurstücks-/Vermessungsdaten und Planhinweise manuell eingeben"
    ],
    "İl": [
    "Province",
    "Провинция",
    "Provinz"
    ],
    "Mahalle": [
    "Neighbourhood",
    "Квартал",
    "Stadtteil"
    ],
    "Ada": [
    "Block",
    "Квартал (ada)",
    "Block"
    ],
    "Pafta": [
    "Map sheet",
    "Лист карты",
    "Kartenblatt"
    ],
    "Alan (m²)": [
    "Area (m²)",
    "Площадь (м²)",
    "Fläche (m²)"
    ],
    "Nitelik": [
    "Land type",
    "Назначение",
    "Nutzungsart"
    ],
    "İmar durumu": [
    "Zoning status",
    "Статус зонирования",
    "Bebauungsstatus"
    ],
    "KAKS": [
    "FAR (KAKS)",
    "Коэфф. плотности (KAKS)",
    "GFZ (KAKS)"
    ],
    "Hmax (m)": [
    "Hmax (m)",
    "Hmax (м)",
    "Hmax (m)"
    ],
    "Eğim (%)": [
    "Slope (%)",
    "Уклон (%)",
    "Neigung (%)"
    ],
    "Yol cephesi": [
    "Road frontage",
    "Выход на дорогу",
    "Straßenfront"
    ],
    "Çekme mesafeleri": [
    "Setbacks",
    "Отступы",
    "Grenzabstände"
    ],
    "Plan notları (isteğe bağlı)": [
    "Plan notes (optional)",
    "Примечания к плану (необязательно)",
    "Planhinweise (optional)"
    ],
    "Uygula": [
    "Apply",
    "Применить",
    "Anwenden"
    ],
    "Sıfırla": [
    "Reset",
    "Сбросить",
    "Zurücksetzen"
    ],
    "Boş bıraktığın alan \"Veri yok\" olur. Girdiğin bilgiler kullanıcı girişi olarak işaretlenir, resmî belge yerine geçmez.": [
    "Fields left empty become \"No data\". Your entries are marked as user input and are not an official document.",
    "Пустые поля станут «Нет данных». Введённые сведения помечаются как пользовательский ввод и не заменяют официальный документ.",
    "Leere Felder werden zu „Keine Daten“. Ihre Eingaben gelten als Nutzereingabe und ersetzen kein amtliches Dokument."
    ],
    "Ask·Q Asistan": [
    "Ask·Q Assistant",
    "Ассистент Ask·Q",
    "Ask·Q Assistent"
    ],
    "Mesaj": [
    "Message",
    "Сообщение",
    "Nachricht"
    ],
    "Gönder": [
    "Send",
    "Отправить",
    "Senden"
    ],
    "Kayıtlı parsel": [
    "Saved parcels",
    "Сохранённые участки",
    "Gespeicherte Flurstücke"
    ],
    "Emsal ilçesi": [
    "Districts with comparables",
    "Районы с аналогами",
    "Bezirke mit Vergleichsdaten"
    ],
    "Emsal verileri sizin girdiğiniz kayıtlardır; kaynak ve tarihini belirtmeniz önerilir.": [
    "Comparables are records you entered yourself; stating the source and date is recommended.",
    "Аналоги — это записи, введённые вами; рекомендуется указать источник и дату.",
    "Die Vergleichsdaten sind Ihre eigenen Eingaben; Quelle und Datum sollten angegeben werden."
    ],
    "Emsal verisi ekle": [
    "Add comparable data",
    "Добавить данные аналогов",
    "Vergleichsdaten hinzufügen"
    ],
    "Min. (TL/m²)": [
    "Min. (TRY/m²)",
    "Мин. (TRY/м²)",
    "Min. (TRY/m²)"
    ],
    "Ort. (TL/m²)": [
    "Avg. (TRY/m²)",
    "Сред. (TRY/м²)",
    "Durchschn. (TRY/m²)"
    ],
    "Maks. (TL/m²)": [
    "Max. (TRY/m²)",
    "Макс. (TRY/м²)",
    "Max. (TRY/m²)"
    ],
    "Emsal adedi": [
    "Number of comparables",
    "Количество аналогов",
    "Anzahl Vergleichsobjekte"
    ],
    "Kaynak ve tarih (isteğe bağlı)": [
    "Source and date (optional)",
    "Источник и дата (необязательно)",
    "Quelle und Datum (optional)"
    ],
    "Kaydet": [
    "Save",
    "Сохранить",
    "Speichern"
    ],
    "Seçili ilçeyi sil": [
    "Delete selected district",
    "Удалить выбранный район",
    "Gewählten Bezirk löschen"
    ],
    "Kayıtlı tüm verileri sil": [
    "Delete all saved data",
    "Удалить все сохранённые данные",
    "Alle gespeicherten Daten löschen"
    ],
    "Bu uygulama kendi parsel, emsal veya ihale verisini içermez; gösterilen bilgiler yüklediğiniz TKGM GeoJSON dosyasından ve sizin girdiğiniz kayıtlardan gelir ve doğrulanmamıştır. Harita, imar ve fiyat bilgileri bilgilendirme amaçlıdır; resmî belge yerine geçmez. Sanal drone ve 360° görünümler bilgisayar üretimi canlandırmadır. Karar öncesi ilgili kurumlardan güncel bilgi alınmalıdır.": [
    "This application contains no parcel, comparable or tender data of its own; the information shown comes from the TKGM GeoJSON you upload and the records you enter, and is unverified. Map, zoning and price information is for information only and is not an official document. Virtual drone and 360° views are computer-generated animations. Obtain current information from the relevant authorities before deciding.",
    "Приложение не содержит собственных данных об участках, аналогах или тендерах; показанные сведения берутся из загруженного вами GeoJSON ТКГМ и введённых вами записей и не проверены. Сведения о карте, зонировании и ценах носят информационный характер и не заменяют официальные документы. Виртуальный дрон и 360° — компьютерная анимация. Перед принятием решения запросите актуальную информацию в соответствующих органах.",
    "Diese Anwendung enthält keine eigenen Flurstücks-, Vergleichs- oder Ausschreibungsdaten; die angezeigten Angaben stammen aus der von Ihnen hochgeladenen TKGM-GeoJSON und Ihren Eingaben und sind ungeprüft. Karten-, Bebauungs- und Preisangaben dienen nur der Information und ersetzen kein amtliches Dokument. Virtuelle Drohnen- und 360°-Ansichten sind computergenerierte Animationen. Holen Sie vor Entscheidungen aktuelle Auskünfte bei den zuständigen Stellen ein."
    ],
    "Worker bağlantısını test et": [
    "Test worker connection",
    "Проверить подключение Worker",
    "Worker-Verbindung testen"
    ],
    "TKGM'den ada/parsel ile getir": [
    "Fetch from TKGM by block/parcel",
    "Получить из ТКГМ по кварталу/участку",
    "Aus TKGM per Block/Flurstück abrufen"
    ],
    "TKGM'den getir": [
    "Fetch from TKGM",
    "Получить из ТКГМ",
    "Aus TKGM abrufen"
    ],
    "Worker üzerinden TKGM Parsel Sorgu servisine bağlanır.": [
    "Connects to the TKGM parcel query service through the Worker.",
    "Подключается к сервису запросов участков ТКГМ через Worker.",
    "Verbindet über den Worker mit dem TKGM-Flurstücksdienst."
    ],
    "Çevre verisini getir (kot, eğim, yol)": [
    "Fetch surroundings (elevation, slope, road)",
    "Получить окружение (высота, уклон, дорога)",
    "Umgebungsdaten abrufen (Höhe, Neigung, Straße)"
    ],
    "Kot ve eğim: AWS Terrain Tiles (SRTM, ~30 m); yol: © OpenStreetMap katkıcıları. Çevre eğimi parsel içi eğim değildir.": [
    "Elevation and slope: AWS Terrain Tiles (SRTM, ~30 m); roads: © OpenStreetMap contributors. Surrounding slope is not the slope inside the parcel.",
    "Высота и уклон: AWS Terrain Tiles (SRTM, ~30 м); дороги: © участники OpenStreetMap. Уклон окружения — не уклон внутри участка.",
    "Höhe und Neigung: AWS Terrain Tiles (SRTM, ~30 m); Straßen: © OpenStreetMap-Mitwirkende. Die Umgebungsneigung ist nicht die Neigung innerhalb des Flurstücks."
    ],
    "Uydu / Sokak Haritası Karşılaştırma": [
    "Satellite / Street Map Comparison",
    "Спутник / уличная карта",
    "Satellit / Straßenkarte im Vergleich"
    ],
    "Sokak haritası": [
    "Street map",
    "Уличная карта",
    "Straßenkarte"
    ],
    "Uydu": [
    "Satellite",
    "Спутник",
    "Satellit"
    ],
    "Uydu ve sokak haritası karşılaştırma sürgüsü": [
    "Satellite and street map comparison slider",
    "Ползунок сравнения спутника и карты",
    "Schieberegler Satellit/Straßenkarte"
    ],
    "Önizleme, parselin sabit uydu karoları üzerinde basit bir kamera hareketidir; gerçek uçuş videosu değildir. Video kaydı için parseli indirip ayrı Drone Parsel Sim uygulamasına yükleyin.": [
    "The preview is a simple camera move over static satellite tiles of the parcel; it is not a real flight video. For video recording, download the parcel and load it in the separate Drone Parsel Sim app.",
    "Просмотр — простое движение камеры над статичными спутниковыми плитками участка, а не настоящее видео полёта. Для записи видео скачайте участок и загрузите его в отдельное приложение Drone Parsel Sim.",
    "Die Vorschau ist eine einfache Kamerabewegung über statischen Satellitenkacheln des Flurstücks, kein echtes Flugvideo. Für Videoaufnahmen laden Sie das Flurstück herunter und öffnen es in der separaten App Drone Parsel Sim."
    ],
    "Seçili parseli GeoJSON indir (Drone Parsel Sim için)": [
    "Download selected parcel as GeoJSON (for Drone Parsel Sim)",
    "Скачать выбранный участок в GeoJSON (для Drone Parsel Sim)",
    "Gewähltes Flurstück als GeoJSON laden (für Drone Parsel Sim)"
    ],
    "Web'de emsal ara (Tavily)": [
    "Search comparables on the web (Tavily)",
    "Искать аналоги в интернете (Tavily)",
    "Vergleichsdaten im Web suchen (Tavily)"
    ],
    "Arsa": [
    "Land",
    "Земля",
    "Grundstück"
    ],
    "Tarla": [
    "Field",
    "Поле",
    "Acker"
    ],
    "Konut": [
    "Housing",
    "Жильё",
    "Wohnen"
    ],
    "İl / İlçe": [
    "Province / District",
    "Провинция / район",
    "Provinz / Bezirk"
    ],
    "Tür": [
    "Type",
    "Тип",
    "Art"
    ],
    "Dönem": [
    "Period",
    "Период",
    "Zeitraum"
    ],
    "Satış": [
    "Sale",
    "Продажа",
    "Verkauf"
    ],
    "Kiralama": [
    "Rental",
    "Аренда",
    "Vermietung"
    ],
    "İcra": [
    "Enforcement",
    "Исполнительное",
    "Zwangsvollstreckung"
    ],
    "Son 30 gün": [
    "Last 30 days",
    "Последние 30 дней",
    "Letzte 30 Tage"
    ],
    "Son 1 yıl": [
    "Last year",
    "Последний год",
    "Letztes Jahr"
    ],
    "Tümü": [
    "All",
    "Все",
    "Alle"
    ],
    "Yalnızca ilan.gov.tr ve ekap.kik.gov.tr": [
    "Only ilan.gov.tr and ekap.kik.gov.tr",
    "Только ilan.gov.tr и ekap.kik.gov.tr",
    "Nur ilan.gov.tr und ekap.kik.gov.tr"
    ],
    "İhale ara": [
    "Search tenders",
    "Искать тендеры",
    "Ausschreibungen suchen"
    ],
    "Sonuçlar Tavily web aramasından gelir; doğrulanmamıştır, ilanı kaynağında teyit edin.": [
    "Results come from a Tavily web search; they are unverified, confirm the notice at its source.",
    "Результаты получены из веб-поиска Tavily; они не проверены, подтвердите объявление в источнике.",
    "Die Ergebnisse stammen aus einer Tavily-Websuche; sie sind ungeprüft, bitte an der Quelle bestätigen."
    ]
    };
  var A = { "Emsal türü": ["Comparable type", "Тип аналога", "Vergleichsart"], "Örn: Antalya Kepez": ["e.g. Antalya Kepez", "напр.: Анталья Кепез", "z. B. Antalya Kepez"], "Menüyü aç": ["Open menu", "Открыть меню", "Menü öffnen"], "Menü": ["Menu", "Меню", "Menü"], "Ana menü": ["Main menu", "Главное меню", "Hauptmenü"], "Çekmece menü": ["Drawer menu", "Боковое меню", "Seitenmenü"],
    "Katmanlar": ["Layers", "Слои", "Ebenen"], "Alt menü": ["Bottom menu", "Нижнее меню", "Untere Navigation"], "Asistanı aç": ["Open assistant", "Открыть ассистента", "Assistent öffnen"],
    "Kapat": ["Close", "Закрыть", "Schließen"], "Parsel haritası": ["Parcel map", "Карта участка", "Flurstückskarte"], "Platform sayaçları": ["Platform counters", "Счётчики платформы", "Plattform-Zähler"],
    "Örn: 123 ada 4 parsel veya mahalle adı": ["e.g. block 123 parcel 4 or neighbourhood name", "напр.: квартал 123 участок 4 или название района", "z. B. Block 123 Flurstück 4 oder Stadtteilname"],
    "Örn: 123 ada 4 parsel": ["e.g. block 123 parcel 4", "напр.: квартал 123 участок 4", "z. B. Block 123 Flurstück 4"],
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
