/* Canlı entegrasyonlar: Leaflet harita + TKGM GeoJSON yükleme + Groq (Worker proxy) asistanı */
(function () {
  "use strict";
  var D = window.MOCK, $ = function (s) { return document.querySelector(s); };
  var statusEl = $("#liveStatus"), map, parcelLayer, bases = {};
  var status = function (t) { statusEl.textContent = t; };
  var store = function (k, v) { try { if (v === undefined) return localStorage.getItem(k) || ""; localStorage.setItem(k, v); } catch (e) { return ""; } };

  /* ---------- Leaflet ---------- */
  function initMap() {
    if (!window.L) { status("Leaflet yüklenemedi, SVG önizleme kullanılıyor."); return; }
    var box = $("#map"), host = document.createElement("div");
    box.removeAttribute("role"); box.setAttribute("aria-label", "Parsel haritası");
    $("#mapSvg").style.display = "none"; host.className = "leaflet-host"; box.appendChild(host);
    bases.sat = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Esri World Imagery" });
    bases.osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" });
    bases.topo = L.tileLayer("https://tile.opentopomap.org/{z}/{x}/{y}.png", { maxZoom: 17, attribution: "© OpenTopoMap, OSM" });
    map = L.map(host, { layers: [bases.sat] }).setView([36.88, 30.7], 15);
    L.control.layers({ "Uydu": bases.sat, "Sokak": bases.osm, "Topoğrafya": bases.topo }).addTo(map);
    var tabMap = { parsel: "sat", yol: "osm", arazi: "topo" };
    document.querySelectorAll("#layerTabs button").forEach(function (b) {
      b.addEventListener("click", function () {
        var k = tabMap[b.dataset.layer]; if (!k) return;
        Object.keys(bases).forEach(function (x) { map.removeLayer(bases[x]); });
        bases[k].addTo(map);
      });
    });
    window.PlatformMap.onParcel(D.parcels[0].geo);
    setTimeout(function () { map.invalidateSize(); }, 300);
    if (window.ResizeObserver) new ResizeObserver(function () { map.invalidateSize(); }).observe(host);
  }
  window.PlatformMap = {
    onParcel: function (geo) {
      if (!map) return;
      if (parcelLayer) map.removeLayer(parcelLayer);
      parcelLayer = L.geoJSON(geo, { style: { color: "#F08A3C", weight: 3, fillOpacity: 0.25 } }).addTo(map);
      var bb = parcelLayer.getBounds(); if (bb.isValid()) map.fitBounds(bb, { maxZoom: 18, padding: [20, 20] }); else status("Parsel sınırı haritaya yerleştirilemedi.");
    }
  };

  /* ---------- TKGM GeoJSON yükleme ---------- */
  function ringArea(r) { // yaklaşık m² (düzlemsel izdüşüm)
    var R = 6371008.8, k = Math.PI / 180, c = Math.cos(r[0][1] * k), s = 0;
    for (var i = 0; i < r.length - 1; i++) s += (r[i][0] * c * R * k) * (r[i + 1][1] * R * k) - (r[i + 1][0] * c * R * k) * (r[i][1] * R * k);
    return Math.abs(s / 2);
  }
  function num(v) { var s = String(v == null ? "" : v); if (s.indexOf(",") > -1) s = s.replace(/\./g, "").replace(",", "."); var n = parseFloat(s); return isNaN(n) ? 0 : n; }
  /* helpers:start */
  var KEYS = { ada: ["adano", "ada"], parsel: ["parselno", "parsel"], il: ["ilad", "il", "iladi"], ilce: ["ilcead", "ilce", "ilceadi"],
    mahalle: ["mahallead", "mahalle", "mahalleadi"], alan: ["alan", "tapualani", "tapualan", "alanm2", "resmialan"] };
  function norm(k) { return String(k).toLowerCase().replace(/[^a-z0-9]/g, ""); }
  function pick(p, list) {
    var m = {}; Object.keys(p).forEach(function (k) { m[norm(k)] = p[k]; });
    for (var i = 0; i < list.length; i++) if (m[list[i]] != null && m[list[i]] !== "") return m[list[i]];
    return null;
  }
  function inTR(lon, lat) { return lon >= 25 && lon <= 45.5 && lat >= 35 && lat <= 43; }
  function detect(c) { // ilk noktadan koordinat sistemini bul; yalnızca Türkiye sınırına uyan sonucu kabul et
    var x = c[0], y = c[1];
    if (inTR(x, y)) return { name: "WGS84", fn: function (a) { return [a[0], a[1]]; } };
    if (inTR(y, x)) return { name: "enlem/boylam yer değiştirmişti, düzeltildi", fn: function (a) { return [a[1], a[0]]; } };
    if (Math.abs(x) > 180) {
      var R = 6378137, d = 180 / Math.PI, m = function (a) { return [a[0] / R * d, (2 * Math.atan(Math.exp(a[1] / R)) - Math.PI / 2) * d]; }, t = m(c);
      if (inTR(t[0], t[1])) return { name: "EPSG:3857 → WGS84 dönüştürüldü", fn: m };
    }
    return null;
  }
  function convGeom(g, fn) {
    var cv = function (r) { return r.map(fn); };
    return g.type === "Polygon" ? { type: "Polygon", coordinates: g.coordinates.map(cv) } : { type: "MultiPolygon", coordinates: g.coordinates.map(function (pg) { return pg.map(cv); }) };
  }
  /* helpers:end */
  $("#geoFile").addEventListener("change", function (e) {
    var f = e.target.files[0]; if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        if (!window.PlatformApp) throw new Error("app.js güncel değil; sayfayı yenileyip tekrar deneyin");
        var j = JSON.parse(rd.result), ft = j.type === "FeatureCollection" ? j.features[0] : j.type === "Feature" ? j : { type: "Feature", properties: {}, geometry: j };
        var g = ft && ft.geometry; if (!g || (g.type !== "Polygon" && g.type !== "MultiPolygon")) throw new Error("Polygon geometrisi bulunamadı");
        var first = g.type === "Polygon" ? g.coordinates[0][0] : g.coordinates[0][0][0];
        var d = detect(first); if (!d) throw new Error("koordinat sistemi anlaşılamadı (ilk nokta: " + first[0] + ", " + first[1] + "); WGS84 (EPSG:4326) GeoJSON gerekli");
        var geom = convGeom(g, d.fn), ring = geom.type === "Polygon" ? geom.coordinates[0] : geom.coordinates[0][0], p = ft.properties || {};
        var xs = ring.map(function (a) { return a[0]; }), ys = ring.map(function (a) { return a[1]; });
        var aGeo = Math.round(ringArea(ring)), aProp = num(pick(p, KEYS.alan));
        var v = function (k) { var x = pick(p, KEYS[k]); return x == null ? null : String(x); };
        var np = { yuklenen: true, il: v("il") || "—", ilce: v("ilce") || "—", mahalle: v("mahalle") || "—", ada: v("ada") || "—", parsel: v("parsel") || "—",
          alan: Math.round(aProp || aGeo), taks: null, kaks: null, kat: null, egim: "Veri yok", cephe: "Veri yok", fay: "Veri yok",
          imar: "İmar bilgisi bulunamadı – belediyeden teyit edilmeli",
          merkez: [(Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2, (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2],
          geo: { type: "Feature", properties: p, geometry: geom } };
        D.parcels = D.parcels.filter(function (x) { return !x.yuklenen; }); D.parcels.unshift(np);
        if (v("ada") && v("parsel")) D.oneriler.unshift(np.ada + " ada " + np.parsel + " parsel");
        window.PlatformApp.select(np);
        var miss = ["ada", "parsel", "il", "ilce", "mahalle"].filter(function (k) { return !v(k); });
        status("Yüklendi · koordinat: " + d.name + " · alan: " + (aProp ? "dosyadan" : "geometriden hesaplandı") +
          (aProp && Math.abs(aProp - aGeo) / aGeo > 0.15 ? " (geometri ≈ " + aGeo + " m², fark var)" : "") + " · TAKS/KAKS dosyada yok, elle girin" +
          (miss.length ? " · Dosyada bulunamayan: " + miss.join(", ") + " · Dosyadaki alanlar: " + Object.keys(p).slice(0, 12).join(", ") : ""));
      } catch (err) { status("GeoJSON okunamadı: " + err.message); }
      e.target.value = "";
    };
    rd.readAsText(f);
  });

  /* ---------- Groq asistan (Worker proxy; API anahtarı tarayıcıda tutulmaz) ---------- */
  var DEFAULT_WORKER = "https://groq-proxy.miyicioglu.workers.dev/";
  var workerUrl = function () { return store("workerUrl") || DEFAULT_WORKER; };
  var wi = $("#workerUrl"); wi.value = workerUrl();
  wi.addEventListener("change", function () { store("workerUrl", wi.value.trim()); status(wi.value.trim() ? "Worker URL kaydedildi." : "Worker URL boş bırakıldı, varsayılan Worker kullanılacak."); });
  var form = $("#chatForm"), input = $("#chatIn"), msgs = $("#msgs"), hist = [], bypass = false;
  function add(t, u) { var d = document.createElement("div"); d.className = "m" + (u ? " u" : ""); d.textContent = t; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d; }
  function context() {
    var sel = Array.prototype.map.call(document.querySelectorAll("#facts div"), function (d) { return d.children[0].textContent + ": " + d.children[1].textContent; }).join("; ");
    var all = D.parcels.map(function (p) { return p.ada + "/" + p.parsel + " " + p.mahalle + "/" + p.ilce + ", " + p.alan + " m², " + p.imar + ", TAKS " + p.taks + ", KAKS " + p.kaks + ", " + p.kat + " kat"; }).join("\n");
    return "Seçili parsel: " + sel + "\nBilinen parseller:\n" + all + "\nPiyasa emsal (TL/m²): " + JSON.stringify(D.emsal) + "\nAktif ihale sayıları: " + JSON.stringify(D.ihale);
  }
  var SYS = "Sen Ask·Q gayrimenkul asistanısın. Yalnızca BAĞLAM'daki verilere dayan; veri yoksa 'Yetersiz veri' de, tahmin üretme. 'Değerleme' ve 'Ekspertiz' kelimelerini asla kullanma; 'Piyasa Emsal Analizi' veya 'Fiyat Analizi' de. Yanıtın bilgilendirme amaçlıdır, resmî belge yerine geçmez. Kısa ve net Türkçe yaz.";
  /* Tavily web araması (Worker üzerinden; anahtar Worker'da durur). Yol/format farklıysa TAVILY_PATH'i değiştirin. */
  var TAVILY_PATH = "tavily", WEB_RE = /güncel|haber|piyasa|fiyat|ilan|ihale|kredi|faiz|mevzuat|yasa|imar (planı|değişikliği)|bölge|çevre|yatırım|son dakika|ara:/i;
  function web(q) {
    var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, 12000);
    return fetch(workerUrl().replace(/\/?$/, "/") + TAVILY_PATH, { method: "POST", signal: ac.signal, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: q.replace(/^ara:\s*/i, ""), max_results: 3 }) })
      .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) {
        var l = (j.results || []).slice(0, 3).map(function (x) { return "- " + x.title + " (" + x.url + "): " + String(x.content || "").slice(0, 300); });
        return (j.answer ? "Özet: " + j.answer + "\n" : "") + l.join("\n");
      }).catch(function () { return ""; });
  }
  function ask(url, webCtx) {
    var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, 20000);
    return fetch(url, { method: "POST", signal: ac.signal, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "system", content: SYS + "\n\nBAĞLAM:\n" + context() + (webCtx ? "\n\nWEB SONUÇLARI (Tavily; kaynak adı/URL belirt, sonuçta yoksa uydurma):\n" + webCtx : "") }].concat(hist.slice(-6)) }) })
      .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) {
        var c = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content; if (!c) throw new Error("Boş yanıt");
        return c.replace(/de[ğg]erleme/gi, "fiyat analizi").replace(/ekspertiz/gi, "analiz");
      });
  }
  form.addEventListener("submit", function (e) {
    if (bypass) { bypass = false; return; }
    var url = workerUrl(), v = input.value.trim(); if (!url || !v) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var u = add(v, true), w = add("…"); input.value = ""; hist.push({ role: "user", content: v });
    (WEB_RE.test(v) ? web(v) : Promise.resolve("")).then(function (wc) { return ask(url, wc).then(function (a) { return wc ? a + "\n\n🔎 Web araması (Tavily) kullanıldı." : a; }); })
      .then(function (a) { w.textContent = a; hist.push({ role: "assistant", content: a }); })
      .catch(function () { w.textContent = "Canlı asistana ulaşılamadı, yerel veriyle yanıtlıyorum."; hist.pop(); msgs.removeChild(u); input.value = v; bypass = true; form.requestSubmit(); });
  }, true);

  initMap();
})();
