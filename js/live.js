/* Canlı entegrasyonlar: Leaflet harita + TKGM GeoJSON yükleme + Groq (Worker proxy) asistanı + Tavily web araması */
(function () {
  "use strict";
  var D = window.DATA, $ = function (s) { return document.querySelector(s); };
  var statusEl = $("#liveStatus"), map, parcelLayer, leafHost, bases = {};
  var status = function (t) { statusEl.textContent = t; };
  var store = function (k, v) { try { if (v === undefined) return localStorage.getItem(k) || ""; localStorage.setItem(k, v); } catch (e) { return ""; } };

  /* ---------- Leaflet ---------- */
  function initMap() {
    if (!window.L) { status("Leaflet yüklenemedi, SVG önizleme kullanılıyor."); return; }
    var box = $("#map"); leafHost = document.createElement("div");
    box.setAttribute("role", "tabpanel"); box.setAttribute("aria-label", "Parsel haritası");
    $("#mapSvg").style.display = "none"; leafHost.className = "leaflet-host"; box.appendChild(leafHost);
    bases.sat = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Esri World Imagery" });
    bases.osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" });
    bases.topo = L.tileLayer("https://tile.opentopomap.org/{z}/{x}/{y}.png", { maxZoom: 17, attribution: "© OpenTopoMap, OSM" });
    map = L.map(leafHost, { layers: [bases.sat] }).setView([39, 35], 6);
    L.control.layers({ "Uydu": bases.sat, "Sokak": bases.osm, "Topoğrafya": bases.topo }).addTo(map);
    var tabMap = { parsel: "sat", yol: "osm", arazi: "topo" };
    document.querySelectorAll("#layerTabs button").forEach(function (b) {
      b.addEventListener("click", function () {
        var k = tabMap[b.dataset.layer]; if (!k) return;
        Object.keys(bases).forEach(function (x) { map.removeLayer(bases[x]); });
        bases[k].addTo(map);
      });
    });
    if (window.PlatformSelectedGeo) window.PlatformMap.onParcel(window.PlatformSelectedGeo);
    setTimeout(function () { map.invalidateSize(); }, 300);
  }
  window.PlatformMap = {
    onParcel: function (geo) {
      window.PlatformSelectedGeo = geo;
      if (!map) return;
      if (parcelLayer) { map.removeLayer(parcelLayer); parcelLayer = null; }
      if (!geo) return;
      parcelLayer = L.geoJSON(geo, { style: { color: "#F08A3C", weight: 3, fillOpacity: 0.25 } }).addTo(map);
      map.fitBounds(parcelLayer.getBounds(), { maxZoom: 18, padding: [20, 20] });
    },
    /* İmar/Fay için canlı kaynak yok: Leaflet gizlenir, şematik SVG gösterilir (başka katmanlarda harita geri gelir) */
    setMode: function (layer) {
      if (!map) return;
      var svgMode = layer === "imar" || layer === "fay";
      leafHost.style.display = svgMode ? "none" : "";
      $("#mapSvg").style.display = svgMode ? "block" : "none";
      if (!svgMode) map.invalidateSize();
    }
  };

  /* ---------- TKGM GeoJSON yükleme ---------- */
  function ringArea(r) { // yaklaşık m² (düzlemsel izdüşüm)
    var R = 6371008.8, k = Math.PI / 180, c = Math.cos(r[0][1] * k), s = 0;
    for (var i = 0; i < r.length - 1; i++) s += (r[i][0] * c * R * k) * (r[i + 1][1] * R * k) - (r[i + 1][0] * c * R * k) * (r[i][1] * R * k);
    return Math.abs(s / 2);
  }
  function num(v) {
    var s = String(v == null ? "" : v).trim();
    if (s.indexOf(",") > -1) s = s.replace(/\./g, "").replace(",", ".");
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ""); // "1.234" = binlik ayracı
    var n = parseFloat(s); return isNaN(n) ? 0 : n;
  }
  /* Bir GeoJSON Feature'ını (dosyadan veya TKGM API'den) parsel kaydına çevirir, saklar ve seçer */
  function ingest(ft, note) {
    var g = ft && ft.geometry;
    if (!g || (g.type !== "Polygon" && g.type !== "MultiPolygon")) throw new Error("Polygon geometrisi bulunamadı");
    var polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates, p = ft.properties || {};
    var ring = polys[0][0];
    if (!ring || ring.length < 4) throw new Error("Geçersiz halka (en az 4 nokta gerekir)");
    var xs = ring.map(function (a) { return a[0]; }), ys = ring.map(function (a) { return a[1]; });
    if (Math.abs(ys[0]) > 90 || Math.abs(xs[0]) > 180) throw new Error("Koordinatlar WGS84 (boylam, enlem) değil");
    var ada = +p.adaNo || +p.ada || 0, parsel = +p.parselNo || +p.parsel || 0;
    var calcArea = polys.reduce(function (s, pl) { return s + ringArea(pl[0]); }, 0);
    var str = function (v) { return v == null ? "" : String(v).slice(0, 120); };
    var np = { kaynak: "tkgm", id: ada + "/" + parsel, il: p.ilAd || "—", ilce: p.ilceAd || "—", mahalle: p.mahalleAd || "—", ada: ada, parsel: parsel,
      pafta: str(p.pafta), nitelik: str(p.nitelik), mevkii: str(p.mevkii),
      alan: Math.round((num(p.alan) || calcArea) * 100) / 100, taks: null, kaks: null, kat: null, egim: "Veri yok", cephe: "Veri yok", fay: "Veri yok",
      imar: "İmar bilgisi bulunamadı – belediyeden teyit edilmeli", kaynaklar: [note || "TKGM GeoJSON dosyası"],
      merkez: [(Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2, (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2],
      geo: { type: "Feature", properties: p, geometry: g } };
    var label = ada + " ada " + parsel + " parsel";
    D.parcels = D.parcels.filter(function (x) { return !(x.ada === ada && x.parsel === parsel && x.ilce === np.ilce && x.mahalle === np.mahalle); });
    D.oneriler = D.oneriler.filter(function (s) { return s !== label; });
    D.parcels.unshift(np); D.oneriler.unshift(label);
    if (window.PlatformStore) { window.PlatformStore.save(); window.PlatformStore.stats(); }
    $("#q").value = label; $("#searchForm").requestSubmit(); var mf = $("#manual"); if (mf) mf.open = true;
    return np;
  }
  window.PlatformIngest = ingest;
  $("#geoFile").addEventListener("change", function (e) {
    var f = e.target.files[0]; if (!f) return;
    var rd = new FileReader(), input = e.target;
    rd.onload = function () {
      try {
        var j = JSON.parse(rd.result);
        var feats = j.type === "FeatureCollection" ? (j.features || []) : j.type === "Feature" ? [j] : [{ type: "Feature", properties: {}, geometry: j }];
        var np = ingest(feats[0]);
        status(np.ada + "/" + np.parsel + " yüklendi. İmar ve plan bilgisi dosyada yoksa aşağıdaki ‘elle gir’ formundan ekleyebilirsiniz." +
          (feats.length > 1 ? " Dosyada " + feats.length + " kayıt var, yalnızca ilki yüklendi." : ""));
      } catch (err) { status("GeoJSON okunamadı: " + err.message); }
      input.value = "";
    };
    rd.onerror = function () { status("Dosya okunamadı."); input.value = ""; };
    rd.readAsText(f);
  });

  /* ---------- Groq asistan (Worker proxy; API anahtarı tarayıcıda tutulmaz) ----------
     Worker sözleşmesi (bu dosya bunu varsayar, Worker tarafı ayrıca doğrulanmalıdır):
       POST <worker>/        gövde {messages:[...]}  -> OpenAI uyumlu {choices:[{message:{content}}]} (model Worker'da seçilir)
       POST <worker>/tavily  gövde {query,max_results} -> {answer?, results:[{title,url,content}]} */
  var DEFAULT_WORKER = "https://groq-proxy.miyicioglu.workers.dev/";
  var workerUrl = function () { return store("workerUrl") || DEFAULT_WORKER; };
  window.PlatformWorker = { url: workerUrl, status: status };
  var wi = $("#workerUrl"); wi.value = workerUrl();
  wi.addEventListener("change", function () {
    var v = wi.value.trim();
    if (v && !/^https:\/\//i.test(v)) { status("Worker URL https:// ile başlamalıdır."); return; }
    store("workerUrl", v); status(v ? "Worker URL kaydedildi." : "Worker URL boş bırakıldı, varsayılan Worker kullanılacak.");
    if (!v) wi.value = DEFAULT_WORKER;
  });
  var form = $("#chatForm"), input = $("#chatIn"), msgs = $("#msgs"), hist = [], bypass = false;
  function add(t, u) { var d = document.createElement("div"); d.className = "m" + (u ? " u" : ""); d.textContent = t; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d; }
  function src(p) { return p.elle ? "KULLANICI GİRİŞİ" : "TKGM yüklemesi"; }
  function context() {
    var sel = Array.prototype.map.call(document.querySelectorAll("#facts div"), function (d) { return d.children[0].textContent + ": " + d.children[1].textContent; }).join("; ");
    var all = D.parcels.map(function (p) {
      var im = p.taks != null && p.kaks != null && p.kat != null ? "TAKS " + p.taks + ", KAKS " + p.kaks + ", " + p.kat + " kat" : "imar katsayıları: veri yok";
      return p.ada + "/" + p.parsel + " " + p.mahalle + "/" + p.ilce + ", " + p.alan + " m², " + p.imar + ", " + im + (p.nitelik ? ", nitelik: " + p.nitelik : "") + (p.cekme ? ", çekme: " + p.cekme : "") + (p.notlar ? ", plan notları: " + p.notlar : "") + " [" + src(p) + "]";
    }).join("\n") || "(kayıtlı parsel yok)";
    var pn = $("#planNotes"); if (pn && !pn.hidden) sel += "; Plan notları: " + pn.querySelector("p").textContent;
    return "Seçili parsel: " + sel + "\nBilinen parseller:\n" + all + "\nKullanıcının girdiği emsal kayıtları (TL/m², doğrulanmamış): " + (Object.keys(D.emsal).length ? JSON.stringify(D.emsal) : "yok");
  }
  var SYS = "Sen Ask·Q gayrimenkul asistanısın. Yalnızca BAĞLAM ve (varsa) WEB SONUÇLARI'ndaki verilere dayan; veri yoksa 'Yetersiz veri' de, tahmin üretme. [KULLANICI GİRİŞİ] etiketli bilgileri doğrulanmamış kullanıcı beyanı olarak an; BAĞLAMDA olmayan parsel, fiyat, imar veya ihale bilgisi uydurma. 'Değerleme' ve 'Ekspertiz' kelimelerini asla kullanma; 'Piyasa Emsal Analizi' veya 'Fiyat Analizi' de. Yanıtın bilgilendirme amaçlıdır, resmî belge yerine geçmez. Kısa ve net Türkçe yaz.";
  /* Tavily yalnızca bağlamda olmayan güncel/dış konularda çağrılır (yerel veriyle cevaplanabilen "piyasa/fiyat/bölge" soruları hariç) */
  var TAVILY_PATH = "tavily", WEB_RE = /güncel|haber|ilan|ihale|kredi|faiz|mevzuat|yasa|imar (planı|değişikliği)|son dakika|ara:/i;
  function web(q) {
    var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, 12000);
    return fetch(workerUrl().replace(/\/?$/, "/") + TAVILY_PATH, { method: "POST", signal: ac.signal, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: q.replace(/^ara:\s*/i, ""), max_results: 3 }) })
      .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) {
        var l = (j.results || []).slice(0, 3).map(function (x) { return "- " + x.title + " (" + x.url + "): " + String(x.content || "").slice(0, 300); });
        return (j.answer ? "Özet: " + j.answer + "\n" : "") + l.join("\n");
      }).catch(function () { clearTimeout(t); return ""; });
  }
  function ask(url, webCtx) {
    var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, 20000);
    return fetch(url, { method: "POST", signal: ac.signal, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "system", content: SYS + "\n\nBAĞLAM:\n" + context() + (webCtx ? "\n\nWEB SONUÇLARI (Tavily; kaynak adı/URL belirt, sonuçta yoksa uydurma):\n" + webCtx : "") }].concat(hist.slice(-6)) }) })
      .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) {
        var c = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content; if (!c) throw new Error("Boş yanıt");
        return c.replace(/de[ğg]erleme[\p{L}]*/giu, "fiyat analizi").replace(/ekspertiz[\p{L}]*/giu, "analiz");
      });
  }
  form.addEventListener("submit", function (e) {
    if (bypass) { bypass = false; return; }
    var url = workerUrl(), v = input.value.trim(); if (!url || !v) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var u = add(v, true), w = add("…"); input.value = ""; hist.push({ role: "user", content: v });
    /* Parsel/bölge sorgusu ise haritayı ve kartları da senkronla (yerel eşleşme varsa) */
    var hit = window.PlatformFind && window.PlatformFind(v); if (hit && window.PlatformSelect) window.PlatformSelect(hit);
    (WEB_RE.test(v) ? web(v) : Promise.resolve("")).then(function (wc) { return ask(url, wc).then(function (a) { return wc ? a + "\n\n🔎 Web araması (Tavily) kullanıldı." : a; }); })
      .then(function (a) { w.textContent = a; hist.push({ role: "assistant", content: a }); })
      .catch(function () { w.textContent = "Canlı asistana ulaşılamadı, yerel veriyle yanıtlıyorum."; hist.pop(); msgs.removeChild(u); input.value = v; bypass = true; form.requestSubmit(); });
  }, true);

  initMap();
})();
