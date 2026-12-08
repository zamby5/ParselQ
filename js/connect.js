/* Canlı veri bağlantıları
   - Worker üzerinden: TKGM parsel sorgusu, Tavily ile ihale/emsal web araması
   - Anahtarsız açık veriler: AWS Terrain Tiles (kot/eğim), OpenStreetMap Overpass (yol cephesi)
   - Gerçek harita karolarıyla uydu/sokak karşılaştırması ve drone önizleme zemini
   - Seçili parseli GeoJSON olarak dışa aktarma (Drone Parsel Sim için) */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var App = window.PlatformApp, W = window.PlatformWorker, U = window.PlatformUtil, H = window.PlatformHooks;
  var fold = U.fold;
  var today = function () { return new Date().toISOString().slice(0, 10); };
  var msg = function (el, t, bad) { el.textContent = t; el.classList.toggle("msg-err", !!bad); };
  function safeUrl(u) { try { var x = new URL(u); return x.protocol === "https:" || x.protocol === "http:" ? x.href : null; } catch (e) { return null; } }
  function ringOf(p) { var g = p.geo.geometry; return g.type === "MultiPolygon" ? g.coordinates[0][0] : g.coordinates[0]; }
  function hasGeo(p) { return !!(p && p.geo && p.geo.geometry); }

  /* ---------- Worker istemcisi ---------- */
  function base() { var u = W.url(); return u ? u.replace(/\/?$/, "/") : ""; }
  function api(path, body, ms) {
    var b = base(); if (!b) return Promise.reject(new Error("Worker URL girilmedi"));
    var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, ms || 20000), opt = { signal: ac.signal };
    if (body) { opt.method = "POST"; opt.headers = { "Content-Type": "application/json" }; opt.body = JSON.stringify(body); }
    return fetch(b + path, opt).then(function (r) {
      clearTimeout(t);
      return r.text().then(function (txt) {
        var j = null; try { j = JSON.parse(txt); } catch (e) {}
        if (!r.ok) throw new Error((j && j.error) || "HTTP " + r.status);
        if (j == null) throw new Error("Yanıt JSON değil");
        return j;
      });
    }).catch(function (e) { clearTimeout(t); throw e && e.name === "AbortError" ? new Error("Zaman aşımı") : e; });
  }
  $("#wkTest").addEventListener("click", function () {
    W.status("Worker test ediliyor…");
    api("health", null, 10000).then(function (j) {
      var tk = (j.routes || []).some(function (r) { return /tkgm/.test(r); });
      W.status("Worker ✓ · Groq anahtarı: " + (j.groq ? "var" : "YOK") + " · Tavily anahtarı: " + (j.tavily ? "var" : "YOK") + " · TKGM vekili: " + (tk ? "var" : "YOK"));
    }).catch(function (e) {
      W.status(/404|JSON değil|Bulunamadı/.test(e.message) ? "Bu Worker yeni sürüm değil (/health yok). worker/parsel-worker.js dosyasını ayrı bir Worker olarak dağıtın." : "Worker'a ulaşılamadı: " + e.message + " (CORS için ALLOWED_ORIGINS içinde sitenizin adresi olmalı)");
    });
  });

  /* ---------- Sonuç kartları (Tavily) ---------- */
  function renderResults(box, list) {
    box.innerHTML = "";
    list.forEach(function (r) {
      var href = safeUrl(r.url); if (!href) return;
      var c = document.createElement("div"); c.className = "rcard";
      var a = document.createElement("a"); a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = String(r.title || href).slice(0, 160);
      var s = document.createElement("small"); s.textContent = new URL(href).hostname + (r.published_date ? " · " + String(r.published_date).slice(0, 10) : "");
      var p = document.createElement("p"); p.textContent = String(r.content || "").slice(0, 280);
      c.appendChild(a); c.appendChild(s); c.appendChild(p); box.appendChild(c);
    });
    return box.children.length;
  }
  function search(body, out, m, okText) {
    msg(m, "Aranıyor…"); out.innerHTML = "";
    return api("tavily", body, 25000).then(function (j) {
      var n = renderResults(out, j.results || []);
      msg(m, n ? n + " sonuç. " + okText : "Sonuç bulunamadı. Sorguyu değiştirip tekrar deneyin.");
    }).catch(function (e) {
      msg(m, "Arama yapılamadı: " + e.message + (/TAVILY|Tavily/.test(e.message) ? "" : " (Worker ayarlarını ‘Worker bağlantısını test et’ ile kontrol edin)"), true);
    });
  }

  /* İhale */
  var ihYer = $("#ihYer");
  $("#ihForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var yer = ihYer.value.trim(); if (yer.length < 2) return msg($("#ihMsg"), "İl/ilçe yazın (örn. Antalya Kepez).", true);
    var body = { query: yer + " " + $("#ihTur").value + " ilanı", max_results: 8 };
    if ($("#ihSure").value) body.time_range = $("#ihSure").value;
    if ($("#ihResmi").checked) body.include_domains = ["ilan.gov.tr", "ekap.kik.gov.tr"];
    search(body, $("#ihOut"), $("#ihMsg"), "Tavily web araması; doğrulanmamıştır, ilanı kaynağında teyit edin.");
  });
  /* Emsal web araması (fiyatı elle girersiniz; otomatik çıkarım yapılmaz) */
  $("#emsalWeb").addEventListener("click", function () {
    var yer = $("#emsalSel").value || (App.cur().ilce !== "—" ? App.cur().ilce : "");
    if (!yer) return msg($("#emsalWebMsg"), "Önce bir ilçe seçin veya parsel yükleyin.", true);
    search({ query: yer + " " + $("#emsalTur").value + " m2 fiyat", max_results: 8 }, $("#emsalWebOut"), $("#emsalWebMsg"),
      "Fiyatları kaynakta kontrol edip ‘Emsal verisi ekle’ formuna kendiniz girin; sonuçlar otomatik işlenmez.");
  });

  /* ---------- TKGM: il / ilçe / mahalle / ada / parsel ---------- */
  var tkIl = $("#tkIl"), tkIlce = $("#tkIlce"), tkMah = $("#tkMah"), tkMsg = $("#tkMsg"), tkLoaded = false;
  function fill(sel, list, ph) {
    sel.innerHTML = ""; var o = document.createElement("option"); o.value = ""; o.textContent = ph; sel.appendChild(o);
    list.forEach(function (x) { var op = document.createElement("option"); op.value = x.id; op.textContent = x.ad; sel.appendChild(op); });
    sel.disabled = !list.length;
  }
  function items(j) { // TKGM liste yanıtı (FeatureCollection veya dizi) -> [{id, ad}]
    var arr = Array.isArray(j) ? j : (j && j.features) || [];
    return arr.map(function (x) {
      var p = (x && x.properties) || x || {}, id = p.id != null ? p.id : p.ilId != null ? p.ilId : p.ilceId != null ? p.ilceId : p.mahalleId;
      var ad = p.text || p.ad || p.adi || p.ilAd || p.ilceAd || p.mahalleAd;
      return id != null && ad ? { id: id, ad: String(ad) } : null;
    }).filter(Boolean).sort(function (a, b) { return a.ad.localeCompare(b.ad, "tr"); });
  }
  function load(path, sel, ph, label) {
    msg(tkMsg, label + " yükleniyor…");
    return api("tkgm/" + path).then(function (j) {
      var l = items(j); if (!l.length) throw new Error("liste okunamadı (yanıt biçimi beklenenden farklı)");
      fill(sel, l, ph); msg(tkMsg, ""); return true;
    }).catch(function (e) { fill(sel, [], ph); msg(tkMsg, label + " alınamadı: " + e.message, true); return false; });
  }
  $("#tkgmBox").addEventListener("toggle", function () {
    if (!this.open || tkLoaded) return; tkLoaded = true;
    fill(tkIlce, [], "İlçe seçin"); fill(tkMah, [], "Mahalle seçin");
    load("idariYapi/ilListe", tkIl, "İl seçin", "İl listesi").then(function (ok) { if (!ok) tkLoaded = false; });
  });
  tkIl.addEventListener("change", function () { fill(tkMah, [], "Mahalle seçin"); if (!tkIl.value) return fill(tkIlce, [], "İlçe seçin"); load("idariYapi/ilceListe/" + tkIl.value, tkIlce, "İlçe seçin", "İlçe listesi"); });
  tkIlce.addEventListener("change", function () { if (!tkIlce.value) return fill(tkMah, [], "Mahalle seçin"); load("idariYapi/mahalleListe/" + tkIlce.value, tkMah, "Mahalle seçin", "Mahalle listesi"); });
  $("#tkForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var ada = $("#tkAda").value.trim(), parsel = $("#tkParsel").value.trim();
    if (!tkMah.value) return msg(tkMsg, "İl, ilçe ve mahalle seçin.", true);
    if (!/^\d{1,7}$/.test(ada) || !/^\d{1,7}$/.test(parsel)) return msg(tkMsg, "Ada ve parsel numarası rakamlardan oluşmalıdır.", true);
    msg(tkMsg, "TKGM'den getiriliyor…");
    api("tkgm/parsel/" + tkMah.value + "/" + +ada + "/" + +parsel, null, 25000).then(function (j) {
      var ft = j && j.type === "FeatureCollection" ? (j.features || [])[0] : j && j.type === "Feature" ? j : null;
      if (!ft) throw new Error("parsel bulunamadı veya yanıt biçimi beklenenden farklı");
      var np = window.PlatformIngest(ft, "TKGM CBS API (Worker üzerinden), " + today());
      msg(tkMsg, np.ada + "/" + np.parsel + " getirildi (" + np.mahalle + ", " + np.ilce + "). İmar bilgisi TKGM'de yoktur; ‘elle gir’ formundan ekleyebilirsiniz.");
    }).catch(function (err) { msg(tkMsg, "Parsel getirilemedi: " + err.message, true); });
  });

  /* ---------- Çevre verisi: kot/eğim (Terrain Tiles) ve yol (OSM Overpass), anahtarsız ---------- */
  var R_EARTH = 6371008.8, TZ = 13, tileCache = {};
  function terrarium(r, g, b) { return r * 256 + g + b / 256 - 32768; }
  function lonLatToWorld(lon, lat, z) {
    var s = 256 * Math.pow(2, z), sin = Math.sin(lat * Math.PI / 180);
    return { x: (lon + 180) / 360 * s, y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * s };
  }
  function slopeFromGrid(z, d) { // z: 3x3 [[NB,K,NE],[B,M,D],[GB,G,GD]], d: örnek aralığı (m) -> {slope % , kot, min, max}
    var a = z[0][0], b = z[0][1], c = z[0][2], dd = z[1][0], f = z[1][2], g = z[2][0], h = z[2][1], i = z[2][2];
    var dx = ((c + 2 * f + i) - (a + 2 * dd + g)) / (8 * d), dy = ((g + 2 * h + i) - (a + 2 * b + c)) / (8 * d), all = [].concat(z[0], z[1], z[2]);
    return { slope: 100 * Math.sqrt(dx * dx + dy * dy), kot: z[1][1], min: Math.min.apply(null, all), max: Math.max.apply(null, all) };
  }
  function loadTile(x, y) {
    var k = x + "/" + y; if (tileCache[k]) return tileCache[k];
    return (tileCache[k] = new Promise(function (res, rej) {
      var im = new Image(); im.crossOrigin = "anonymous";
      im.onload = function () {
        try {
          var c = document.createElement("canvas"); c.width = c.height = 256; var x2 = c.getContext("2d", { willReadFrequently: true }); x2.drawImage(im, 0, 0);
          var d = x2.getImageData(0, 0, 256, 256).data, out = new Float32Array(65536);
          for (var i = 0; i < 65536; i++) out[i] = terrarium(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
          res(out);
        } catch (e) { rej(new Error("yükseklik karosu okunamadı")); }
      };
      im.onerror = function () { delete tileCache[k]; rej(new Error("yükseklik karosu indirilemedi")); };
      im.src = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/" + TZ + "/" + x + "/" + y + ".png";
    }));
  }
  function elevAt(lon, lat) {
    var w = lonLatToWorld(lon, lat, TZ), tx = Math.floor(w.x / 256), ty = Math.floor(w.y / 256);
    return loadTile(tx, ty).then(function (t) {
      var px = Math.min(254, Math.max(0, w.x - tx * 256 - 0.5)), py = Math.min(254, Math.max(0, w.y - ty * 256 - 0.5)), x0 = Math.floor(px), y0 = Math.floor(py), fx = px - x0, fy = py - y0;
      var v = function (xx, yy) { return t[yy * 256 + xx]; };
      return v(x0, y0) * (1 - fx) * (1 - fy) + v(x0 + 1, y0) * fx * (1 - fy) + v(x0, y0 + 1) * (1 - fx) * fy + v(x0 + 1, y0 + 1) * fx * fy;
    });
  }
  function terrain(p) {
    var ring = ringOf(p), lat = p.merkez[0], lon = p.merkez[1], d = 45, dLat = d / 111320, dLon = d / (111320 * Math.cos(lat * Math.PI / 180));
    var jobs = []; for (var r = -1; r <= 1; r++) for (var c = -1; c <= 1; c++) jobs.push(elevAt(lon + c * dLon, lat - r * dLat));
    return Promise.all(jobs).then(function (v) { return slopeFromGrid([v.slice(0, 3), v.slice(3, 6), v.slice(6, 9)], d); });
  }
  var HW = { motorway: "otoyol", trunk: "ana arter", primary: "ana yol", secondary: "ikincil yol", tertiary: "üçüncül yol", residential: "iç sokak", unclassified: "yerel yol", service: "servis yolu", living_street: "yaşam sokağı", track: "tarla/orman yolu", path: "patika", footway: "yaya yolu", pedestrian: "yaya yolu", cycleway: "bisiklet yolu", steps: "merdiven" };
  function distSeg(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, t = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }
  function roadDistances(ring, ways, lat0) { // ring: [[lon,lat]..], ways: Overpass 'way' öğeleri -> mesafeye göre sıralı liste (m)
    var kx = Math.cos(lat0 * Math.PI / 180) * Math.PI / 180 * R_EARTH, ky = Math.PI / 180 * R_EARTH;
    var P = ring.map(function (a) { return [a[0] * kx, a[1] * ky]; }), out = [];
    ways.forEach(function (w) {
      if (!w.geometry || w.geometry.length < 2 || !w.tags || !w.tags.highway) return;
      var L = w.geometry.map(function (g) { return [g.lon * kx, g.lat * ky]; }), best = Infinity, i, j;
      for (i = 0; i < L.length - 1; i++) for (j = 0; j < P.length; j++) best = Math.min(best, distSeg(P[j][0], P[j][1], L[i][0], L[i][1], L[i + 1][0], L[i + 1][1]));
      for (j = 0; j < P.length - 1; j++) for (i = 0; i < L.length; i++) best = Math.min(best, distSeg(L[i][0], L[i][1], P[j][0], P[j][1], P[j + 1][0], P[j + 1][1]));
      out.push({ ad: w.tags.name || "", tip: HW[w.tags.highway] || w.tags.highway, m: best });
    });
    return out.sort(function (a, b) { return a.m - b.m; });
  }
  function roads(p) {
    var ring = ringOf(p), xs = ring.map(function (a) { return a[0]; }), ys = ring.map(function (a) { return a[1]; }), pad = 0.0004;
    var q = '[out:json][timeout:20];way["highway"](' + [Math.min.apply(null, ys) - pad, Math.min.apply(null, xs) - pad, Math.max.apply(null, ys) + pad, Math.max.apply(null, xs) + pad].join(",") + ");out tags geom;";
    var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, 25000);
    return fetch("https://overpass-api.de/api/interpreter", { method: "POST", signal: ac.signal, headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "data=" + encodeURIComponent(q) })
      .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error("Overpass HTTP " + r.status); return r.json(); })
      .then(function (j) { return roadDistances(ring, (j.elements || []).filter(function (e) { return e.type === "way"; }), p.merkez[0]); })
      .catch(function (e) { clearTimeout(t); throw e && e.name === "AbortError" ? new Error("Overpass zaman aşımı") : e; });
  }
  function addSrc(p, s) { p.kaynaklar = p.kaynaklar || []; if (p.kaynaklar.indexOf(s) < 0) p.kaynaklar.push(s); }
  function roadText(list) {
    var near = list.filter(function (x) { return x.m <= 30; }).slice(0, 3);
    if (!near.length) return "OSM'de 30 m içinde yol bulunamadı";
    return near.map(function (x) { return (x.ad || "adsız yol") + " (" + x.tip + (x.m <= 3 ? ", bitişik" : ", ~" + Math.round(x.m) + " m") + ")"; }).join("; ");
  }
  $("#envBtn").addEventListener("click", function () {
    var p = App.cur(), m = $("#envMsg");
    if (!hasGeo(p)) return msg(m, "Önce geometrisi olan bir parsel seçin (GeoJSON veya TKGM).", true);
    msg(m, "Veriler getiriliyor…"); var btn = this; btn.disabled = true;
    Promise.all([terrain(p).then(function (v) { return { ok: v }; }, function (e) { return { err: e }; }), roads(p).then(function (v) { return { ok: v }; }, function (e) { return { err: e }; })]).then(function (r) {
      var out = [], bad = [];
      if (r[0].ok) { var t = r[0].ok; p.kot = Math.round(t.kot); p.egim = Math.round(t.slope * 10) / 10; addSrc(p, "AWS Terrain Tiles (SRTM ~30 m; çevre eğimi, parsel içi değil)"); out.push("kot ≈ " + p.kot + " m, çevre eğimi ≈ %" + p.egim); } else bad.push("eğim: " + r[0].err.message);
      if (r[1].ok) { p.cephe = roadText(r[1].ok) + " [OSM]"; addSrc(p, "OpenStreetMap Overpass (ODbL; yollar eksik olabilir)"); out.push("yol: " + p.cephe); } else bad.push("yol: " + r[1].err.message);
      if (out.length) { window.PlatformStore.save(); App.refresh(); }
      msg(m, (out.length ? out.join(" · ") + ". " : "") + (bad.length ? "Alınamayan: " + bad.join("; ") : ""), !out.length);
    }).then(function () { btn.disabled = false; });
  });

  /* ---------- İmar / Fay: resmî sorgu bağlantıları ---------- */
  var KEOS = { "kepez": ["Kepez Belediyesi kent rehberi", "https://keos.kepez-bld.gov.tr/keos/"], "konyaalti": ["Konyaaltı Belediyesi kent rehberi", "https://harita.konyaalti.bel.tr/keos/"], "muratpasa": ["Muratpaşa Belediyesi kent rehberi", "https://keos.muratpasa-bld.gov.tr/keos"] };
  function linkPanel(layer) {
    var box = $("#linkPanel"); if (layer !== "imar" && layer !== "fay") { box.hidden = true; return; }
    var p = App.cur(), L = [];
    if (layer === "imar") {
      L.push(["TKGM Parsel Sorgu", "https://parselsorgu.tkgm.gov.tr/"]);
      var k = KEOS[fold(p.ilce || "")]; if (k) L.push(k);
      L.push(["Türkiye geneli kent rehberi listesi", "https://bulutkbs.gov.tr/Rehber/#/app"]);
    } else L.push(["AFAD Türkiye Deprem Tehlike Haritası (e-Devlet girişi gerekir)", "https://tdth.afad.gov.tr/TDTH/main.xhtml"]);
    box.innerHTML = "";
    var h = document.createElement("b"); h.textContent = layer === "imar" ? "İmar durumu için resmî sorgu ekranları" : "Fay ve deprem tehlikesi için resmî sorgu ekranı"; box.appendChild(h);
    var ul = document.createElement("ul");
    L.forEach(function (x) { var li = document.createElement("li"), a = document.createElement("a"); a.href = x[1]; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = x[0]; li.appendChild(a); ul.appendChild(li); });
    box.appendChild(ul);
    var t = document.createElement("p"); t.className = "muted";
    t.textContent = "Bu sürümde parsele özel canlı imar/fay servisi bağlı değil; bağlantılar bilgi kaynağıdır ve eskimiş olabilir. Bulduğunuz bilgiyi ‘elle gir’ formundaki imar durumu ve plan notlarına işleyebilirsiniz.";
    box.appendChild(t);
    if (hasGeo(p) && p.merkez) {
      var c = document.createElement("button"); c.type = "button"; c.className = "btn ghost"; c.textContent = "Parsel merkez koordinatını kopyala (" + p.merkez[0].toFixed(5) + ", " + p.merkez[1].toFixed(5) + ")";
      c.addEventListener("click", function () { var s = p.merkez[0].toFixed(6) + ", " + p.merkez[1].toFixed(6); (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(function () { c.textContent = "Kopyalandı: " + s; }, function () { c.textContent = "Kopyalanamadı: " + s; }); });
      box.appendChild(c);
    }
    box.hidden = false;
  }

  /* ---------- Gerçek harita karolarıyla karşılaştırma ve drone önizleme ---------- */
  var SAT = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", OSM = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
  function mosaic(p, tpl) { // parselin merkezde olduğu 768x768 karo mozaiği + sınır çizgisi
    var ring = ringOf(p), z, bw, bh, ws, mn = { x: 1e12, y: 1e12 }, mx = { x: -1e12, y: -1e12 };
    for (z = 18; z >= 8; z--) {
      mn = { x: 1e12, y: 1e12 }; mx = { x: -1e12, y: -1e12 };
      ring.forEach(function (a) { var w = lonLatToWorld(a[0], a[1], z); mn.x = Math.min(mn.x, w.x); mn.y = Math.min(mn.y, w.y); mx.x = Math.max(mx.x, w.x); mx.y = Math.max(mx.y, w.y); });
      if (Math.max(mx.x - mn.x, mx.y - mn.y) <= 230) break;
    }
    var cx = (mn.x + mx.x) / 2, cy = (mn.y + mx.y) / 2, n = Math.pow(2, z), tx0 = Math.floor(cx / 256) - 1, ty0 = Math.floor(cy / 256) - 1, sh = 384 - (cx - tx0 * 256), sv = 384 - (cy - ty0 * 256);
    var d = document.createElement("div"); d.className = "mos";
    for (var j = 0; j < 3; j++) for (var i = 0; i < 3; i++) {
      var ty = ty0 + j; if (ty < 0 || ty >= n) continue;
      var im = document.createElement("img"); im.alt = ""; im.decoding = "async";
      im.style.left = sh + i * 256 + "px"; im.style.top = sv + j * 256 + "px";
      im.src = tpl.replace("{z}", z).replace("{x}", ((tx0 + i) % n + n) % n).replace("{y}", ty); d.appendChild(im);
    }
    var NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"), pg = document.createElementNS(NS, "polygon");
    s.setAttribute("viewBox", "0 0 768 768"); pg.setAttribute("class", "poly");
    pg.setAttribute("points", ring.map(function (a) { var w = lonLatToWorld(a[0], a[1], z); return (w.x - cx + 384).toFixed(1) + "," + (w.y - cy + 384).toFixed(1); }).join(" "));
    s.appendChild(pg); d.appendChild(s); return d;
  }
  function setScales() {
    var c = $("#cmp"); if (c && c.clientWidth) c.style.setProperty("--s", c.clientWidth / 400);
    document.querySelectorAll(".frame").forEach(function (f) { if (f.clientWidth) f.style.setProperty("--s", Math.max(f.clientWidth, f.clientHeight) / 300); });
  }
  function buildMosaics(p) {
    var a = $("#cmpA"), b = $("#cmpB"), note = $("#cmpNote");
    [a, b].forEach(function (x) { var o = x.querySelector(".mos"); if (o) x.removeChild(o); });
    document.querySelectorAll(".fly").forEach(function (f) { f.innerHTML = ""; });
    if (!hasGeo(p)) { note.textContent = "Geometrisi olan bir parsel (GeoJSON veya TKGM) seçildiğinde uydu ve sokak haritası aynı ölçekte gösterilir."; return; }
    a.insertBefore(mosaic(p, OSM), a.firstChild); b.insertBefore(mosaic(p, SAT), b.firstChild);
    document.querySelectorAll(".fly").forEach(function (f) { f.appendChild(mosaic(p, SAT)); });
    note.textContent = "Uydu: Esri World Imagery · Sokak: © OpenStreetMap katkıcıları. Karolar sabit görüntüdür.";
    setScales();
  }
  if (window.ResizeObserver) { var ro = new ResizeObserver(setScales); ro.observe($("#cmp")); document.querySelectorAll(".frame").forEach(function (f) { ro.observe(f); }); } else window.addEventListener("resize", setScales);

  /* ---------- GeoJSON dışa aktarma (TKGM biçiminde; Drone Parsel Sim'e yüklenebilir) ---------- */
  function exportGeo() {
    var p = App.cur(), m = $("#exportMsg");
    if (!hasGeo(p)) return msg(m, "Önce geometrisi olan bir parsel seçin.", true);
    var pr = { ilAd: p.il, ilceAd: p.ilce, mahalleAd: p.mahalle, adaNo: String(p.ada), parselNo: String(p.parsel), alan: String(p.alan), nitelik: p.nitelik || "", pafta: p.pafta || "", mevkii: p.mevkii || "" };
    if (p.imar && p.imar.indexOf("bulunamadı") < 0) pr.imarDurumu = p.imar;
    if (p.taks != null) pr.taks = p.taks; if (p.kaks != null) pr.kaks = p.kaks; if (p.kat != null) pr.katAdedi = p.kat; if (p.notlar) pr.planNotlari = p.notlar;
    var fc = { type: "FeatureCollection", features: [{ type: "Feature", properties: pr, geometry: p.geo.geometry }] };
    var url = URL.createObjectURL(new Blob([JSON.stringify(fc)], { type: "application/geo+json" })), a = document.createElement("a");
    a.href = url; a.download = "parsel-" + p.ada + "-" + p.parsel + ".geojson"; document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    msg(m, "İndirildi: " + a.download);
  }
  $("#exportGeo").addEventListener("click", exportGeo);

  /* ---------- Kancalar ---------- */
  function onSelect(p, noMap) {
    var y = p.kaynak === "bos" || p.il === "—" ? "" : (p.il + " " + (p.ilce !== "—" ? p.ilce : "")).trim();
    if (y && (!ihYer.value || ihYer.dataset.auto === "1")) { ihYer.value = y; ihYer.dataset.auto = "1"; }
    if (!noMap) buildMosaics(p);
    $("#envBtn").disabled = !hasGeo(p); $("#exportGeo").disabled = !hasGeo(p);
    if (!$("#linkPanel").hidden) linkPanel($(".tabs [aria-selected=true]").dataset.layer);
  }
  ihYer.addEventListener("input", function () { ihYer.dataset.auto = "0"; });
  H.onSelect = onSelect; H.onLayer = linkPanel;
  window.PlatformEnv = { terrarium: terrarium, slopeFromGrid: slopeFromGrid, roadDistances: roadDistances, roadText: roadText, items: items, lonLatToWorld: lonLatToWorld };
  onSelect(App.cur(), false);
})();
