(function () {
  "use strict";
  var D = window.MOCK, $ = function (s) { return document.querySelector(s); };
  var cur = D.parcels[0];
  var fmt = function (n) { return Math.round(n).toLocaleString("tr-TR"); };
  var NA = "Veri yok";
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  /* Türkçe duyarsız karşılaştırma: İ/I/ı, ş, ğ, ü, ö, ç → ASCII */
  var fold = function (s) {
    return String(s).toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c").replace(/\s+/g, " ").trim();
  };
  var emsalKey = function (v) { var f = fold(v); return Object.keys(D.emsal).filter(function (k) { return fold(k) === f; })[0] || null; };
  var srcLabel = function (p) { return p.elle ? "KULLANICI GİRİŞİ" : p.kaynak === "ornek" ? "KURGUSAL ÖRNEK" : "TKGM yüklemesi"; };
  window.PlatformUtil = { fold: fold, esc: esc, src: srcLabel };

  /* Tema */
  var root = document.documentElement, themeSel = $("#themeSel");
  try { root.dataset.theme = localStorage.getItem("theme") || "system"; } catch (e) {}
  themeSel.value = root.dataset.theme;
  themeSel.addEventListener("change", function () {
    root.dataset.theme = themeSel.value;
    try { localStorage.setItem("theme", themeSel.value); } catch (e) {}
  });

  /* Dil (statik arayüz metinleri js/i18n.js ile çevrilir; veri/hesap çıktıları Türkçe kalır) */
  var langSel = $("#langSel");
  function setLang(l) {
    root.lang = l;
    if (window.I18N) window.I18N.apply(l);
    try { localStorage.setItem("lang", l); } catch (e) {}
  }
  try { var sl = localStorage.getItem("lang"); if (sl && /^(tr|en|ru|de)$/.test(sl)) langSel.value = sl; } catch (e) {}
  langSel.addEventListener("change", function () { setLang(langSel.value); });

  /* Çekmece */
  var dr = $("#drawer");
  $("#menuBtn").addEventListener("click", function () { dr.showModal(); });
  $("#drawerClose").addEventListener("click", function () { dr.close(); });
  dr.addEventListener("click", function (e) { if (e.target === dr || e.target.tagName === "A") dr.close(); });

  /* Sayaçlar (reduced-motion / IntersectionObserver yoksa doğrudan son değer) */
  var counters = document.querySelectorAll("[data-count]");
  var still = !("IntersectionObserver" in window) || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (still) counters.forEach(function (el) { el.textContent = el.dataset.count; });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return; io.unobserve(en.target);
        var t = +en.target.dataset.count, s = performance.now();
        (function step(n) { var p = Math.min((n - s) / 1200, 1); en.target.textContent = Math.round(t * p); if (p < 1) requestAnimationFrame(step); })(s);
      });
    });
    counters.forEach(function (el) { io.observe(el); });
  }

  /* Parsel -> SVG noktaları (boylam enlem ile düzeltilir; MultiPolygon'da ilk dış halka) */
  function ringOf(p) { var g = p.geo.geometry; return g.type === "MultiPolygon" ? g.coordinates[0][0] : g.coordinates[0]; }
  function pts(p, w, h, pad) {
    var c = ringOf(p);
    var xs = c.map(function (a) { return a[0]; }), ys = c.map(function (a) { return a[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var cx = Math.cos(((y0 + y1) / 2) * Math.PI / 180), dx = (x1 - x0) * cx || 1e-9, dy = (y1 - y0) || 1e-9;
    var k = Math.min((w - 2 * pad) / dx, (h - 2 * pad) / dy), ox = pad + (w - 2 * pad - dx * k) / 2, oy = pad + (h - 2 * pad - dy * k) / 2;
    return c.map(function (a) { return ((a[0] - x0) * cx * k + ox).toFixed(1) + "," + (h - ((a[1] - y0) * k + oy)).toFixed(1); }).join(" ");
  }

  /* Harita katmanları (SVG önizleme: Leaflet yoksa veya İmar/Fay sekmesinde) */
  var layer = "parsel";
  function drawMap() {
    var s = $("#mapSvg"), P = pts(cur, 400, 260, 70), h = "";
    var bg = { parsel: "#cfe0c8", imar: "#f1e2b8", arazi: "#b9c9a2", yol: "#d9dde4", fay: "#e8d0d0" }[layer];
    var lbl = { imar: "İmar bölgeleri (şematik örnek)", arazi: "Eğim konturları (şematik)", yol: "Yol (şematik)" }[layer];
    h += '<rect width="400" height="260" fill="' + bg + '"/>';
    if (layer === "imar") h += '<rect width="400" height="130" fill="#f08a3c33"/><rect y="130" width="400" height="130" fill="#4d6a9633"/>';
    if (layer === "arazi") for (var i = 1; i < 7; i++) h += '<ellipse cx="200" cy="140" rx="' + i * 32 + '" ry="' + i * 18 + '" fill="none" stroke="#5b6e47" stroke-width="1.2"/>';
    if (layer === "yol") h += '<rect x="0" y="215" width="400" height="26" fill="#6b7280"/><line x1="0" y1="228" x2="400" y2="228" stroke="#fff" stroke-dasharray="10 8"/>';
    if (layer === "fay") h += '<path d="M0 40 L400 210" stroke="#b91c1c" stroke-width="4" stroke-dasharray="12 6"/><text x="10" y="30" fill="#7f1d1d" font-size="12">Fay hattı (şematik örnek)</text>';
    if (lbl) h += '<text x="10" y="20" fill="#333" font-size="12">' + lbl + "</text>";
    h += '<polygon class="poly" points="' + P + '"/>';
    s.innerHTML = h;
  }
  var tabs = [].slice.call(document.querySelectorAll("#layerTabs button")), note = $("#mapNote");
  var NOTES = {
    parsel: note.textContent,
    imar: "İmar Planı katmanı için canlı kaynak bağlı değil; şematik örnek önizleme gösteriliyor. Resmî imar durumu için belediyeden teyit edin.",
    arazi: "Topoğrafya karoları gösteriliyor; eğim değeri parsel kartındaki veridir, 3B model değildir.",
    yol: "Sokak haritası gösteriliyor; yol cephesi bilgisi parsel kartındaki veridir.",
    fay: "Deprem/fay için canlı kaynak bağlı değil; şematik örnek önizleme gösteriliyor. Resmî bilgi için AFAD/MTA kaynaklarına başvurun."
  };
  function activate(b, focus) {
    tabs.forEach(function (x) { x.setAttribute("aria-selected", x === b); x.tabIndex = x === b ? 0 : -1; });
    layer = b.dataset.layer; drawMap(); note.textContent = NOTES[layer];
    if (window.PlatformMap && window.PlatformMap.setMode) window.PlatformMap.setMode(layer);
    if (focus) b.focus();
  }
  tabs.forEach(function (b, i) {
    b.tabIndex = b.getAttribute("aria-selected") === "true" ? 0 : -1;
    b.addEventListener("click", function () { activate(b); });
    b.addEventListener("keydown", function (e) {
      var j = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
      if (j > -1) { e.preventDefault(); activate(tabs[j], true); }
    });
  });

  function renderFacts() {
    var tk = cur.taks == null || cur.kaks == null ? NA : cur.taks + " / " + cur.kaks;
    var f = [["Ada/Parsel", cur.ada + "/" + cur.parsel], ["Konum", cur.mahalle + ", " + cur.ilce], ["Alan", fmt(cur.alan) + " m²"], ["İmar", cur.imar],
      ["TAKS / KAKS", tk], ["Kat adedi", cur.kat == null ? NA : cur.kat], ["Eğim", typeof cur.egim === "number" ? "%" + cur.egim : cur.egim], ["Yol cephesi", cur.cephe], ["Fay riski", cur.fay]];
    if (cur.pafta) f.splice(3, 0, ["Pafta", cur.pafta]);
    if (cur.nitelik) f.splice(3, 0, ["Nitelik", cur.nitelik]);
    if (cur.hmax != null) f.push(["Hmax", cur.hmax + " m"]);
    if (cur.cekme) f.push(["Çekme mesafeleri", cur.cekme]);
    if (cur.elle) f.push(["Veri kaynağı", "Kullanıcı girişi" + (cur.kaynak === "tkgm" ? " + TKGM geometrisi" : cur.kaynak === "ornek" ? " (örnek parsel üzerinde)" : "")]);
    else if (cur.kaynak === "ornek") f.push(["Veri kaynağı", "Kurgusal örnek veri"]);
    var pn = $("#planNotes"); pn.hidden = !cur.notlar; pn.querySelector("p").textContent = cur.notlar || "";
    $("#facts").innerHTML = f.map(function (x) { return "<div><dt>" + esc(x[0]) + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("");
  }

  /* Karşılaştırma slider */
  var range = $("#cmpRange");
  function cmpMove() { var v = range.value; $("#cmpB").style.clipPath = "inset(0 " + (100 - v) + "% 0 0)"; $("#cmpLine").style.left = v + "%"; }
  range.addEventListener("input", cmpMove);

  /* İnşaat alanı */
  function calc() {
    var a = +$("#cAlan").value, t = +$("#cTaks").value, k = +$("#cKaks").value, n = +$("#cKat").value, o = $("#calcOut");
    if (!(a > 0 && t > 0 && k > 0 && n >= 1)) { o.textContent = "Hesaplamak için parsel alanı, TAKS, KAKS ve kat adedini girin."; return; }
    if (t > 1) { o.textContent = "TAKS 0 ile 1 arasında olmalıdır."; return; }
    var taban = a * t, emsal = a * k, kat = taban * n, toplam = Math.min(emsal, kat);
    o.innerHTML = "Taban alanı: <b>" + fmt(taban) + " m²</b><br>Emsal alanı (KAKS): " + fmt(emsal) + " m²<br>Kat sınırı (taban × kat): " + fmt(kat) +
      " m²<br>Yaklaşık azami inşaat alanı: <b>" + fmt(toplam) + " m²</b><br><small>Bodrum, çekme ve yönetmelik muafiyetleri hariç, yaklaşık değerdir.</small>";
  }
  document.querySelectorAll(".form input[type=number]").forEach(function (i) { i.addEventListener("input", calc); });

  /* Drone marka önizleme */
  function brand() {
    root.style.setProperty("--brand", $("#bColor").value);
    document.querySelectorAll(".logo").forEach(function (l) { l.textContent = $("#bName").value.slice(0, 14) || "LOGO"; });
    $("#bCard").innerHTML = "<b></b><br><span></span>";
    $("#bCard b").textContent = $("#bName").value; $("#bCard span").textContent = "📞 " + $("#bPhone").value;
  }
  ["#bName", "#bPhone", "#bColor"].forEach(function (s) { $(s).addEventListener("input", brand); });

  /* Drone önizleme: şematik kamera hareketi (gerçek video kaydı değildir) */
  document.querySelectorAll(".frame .play").forEach(function (b) {
    b.addEventListener("click", function () {
      var fr = b.closest(".frame"), on = !fr.classList.contains("playing");
      fr.classList.toggle("playing", on); b.setAttribute("aria-pressed", on); b.textContent = on ? "❚❚" : "▶";
      b.setAttribute("aria-label", on ? "Önizlemeyi durdur" : "Önizlemeyi oynat");
    });
  });

  /* Piyasa emsal */
  var es = $("#emsalSel");
  es.innerHTML = Object.keys(D.emsal).concat(["Aksu"]).map(function (k) { return "<option>" + esc(k) + "</option>"; }).join("");
  function emsal() {
    var e = D.emsal[es.value], o = $("#emsalOut");
    if (!e || e.adet < 5) { o.innerHTML = '<p class="warn">Yetersiz veri: bu bölge için güvenilir emsal kaydı bulunmuyor.</p>'; return; }
    var pos = e.max > e.min ? ((e.ort - e.min) / (e.max - e.min) * 100).toFixed(0) : 50;
    var tot = es.value === cur.ilce && cur.alan > 0
      ? "Seçili parsel (" + fmt(cur.alan) + " m², " + esc(cur.ilce) + ") için ilçe ortalaması üzerinden yaklaşık " + fmt(cur.alan * e.ort) + " TL (arsa m² fiyatı varsayımıyla). Parsele özgü bir fiyat analizi değildir."
      : "Bantlar ilçe geneli verisidir; seçili parsel bu ilçede olmadığı için parsel toplamı gösterilmedi.";
    o.innerHTML = '<div class="bar"><i style="left:' + pos + '%"></i></div><p>Alt: <b>' + fmt(e.min) + '</b> · Ortalama: <b>' + fmt(e.ort) + '</b> · Üst: <b>' + fmt(e.max) + '</b> TL/m² (' + e.adet + ' emsal)</p><p class="muted">' + tot + " Bilgilendirme amaçlıdır.</p>";
  }
  es.addEventListener("change", emsal);

  $("#ihaleGrid").innerHTML = Object.keys(D.ihale).map(function (k) { return '<div class="card tile"><b>' + D.ihale[k] + "</b>" + esc(k) + " aktif ihale</div>"; }).join("");

  /* Elle parsel / çap bilgisi ve plan notu girişi */
  var MF = ["il", "ilce", "mahalle", "ada", "parsel", "pafta", "alan", "nitelik", "imar", "taks", "kaks", "kat", "hmax", "egim", "cephe", "cekme", "notlar"];
  var IMAR_YOK = "İmar bilgisi bulunamadı – belediyeden teyit edilmeli";
  var mEl = function (k) { return document.querySelector('#manualForm [data-f="' + k + '"]'); };
  function dec(v) { var n = parseFloat(String(v).trim().replace(",", ".")); return isNaN(n) ? null : n; }
  function area(v) { var s = String(v).trim(); if (s.indexOf(",") > -1) s = s.replace(/\./g, "").replace(",", "."); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ""); var n = parseFloat(s); return isNaN(n) ? null : n; }
  function fillManual() {
    MF.forEach(function (k) {
      var v = cur[k], e = mEl(k); if (!e) return;
      e.value = v == null || v === 0 || v === "—" || v === "Veri yok" || v === IMAR_YOK ? "" : v;
    });
  }
  function applyManual() {
    var msg = $("#manualMsg"), g = function (k) { return mEl(k).value.trim(); };
    var err = function (t) { msg.textContent = t; msg.classList.add("msg-err"); return false; };
    msg.classList.remove("msg-err");
    var ada = g("ada") === "" ? 0 : area(g("ada")), parsel = g("parsel") === "" ? 0 : area(g("parsel"));
    if (ada == null || parsel == null || ada < 0 || parsel < 0 || ada % 1 || parsel % 1) return err("Ada ve parsel 0 veya pozitif tam sayı olmalıdır.");
    var alan = g("alan") === "" ? cur.alan : area(g("alan"));
    if (alan == null || !(alan > 0)) return err("Alan (m²) 0'dan büyük bir sayı olmalıdır.");
    var taks = g("taks") === "" ? null : dec(g("taks")), kaks = g("kaks") === "" ? null : dec(g("kaks")), kat = g("kat") === "" ? null : dec(g("kat")),
        hmax = g("hmax") === "" ? null : dec(g("hmax")), egim = g("egim") === "" ? null : dec(g("egim"));
    if (g("taks") !== "" && (taks == null || taks <= 0 || taks > 1)) return err("TAKS 0 ile 1 arasında olmalıdır (örn. 0,30).");
    if (g("kaks") !== "" && (kaks == null || kaks <= 0 || kaks > 10)) return err("KAKS 0 ile 10 arasında pozitif bir sayı olmalıdır (örn. 1,20).");
    if (g("kat") !== "" && (kat == null || kat < 1 || kat > 100 || kat % 1)) return err("Kat adedi 1 ile 100 arasında tam sayı olmalıdır.");
    if (g("hmax") !== "" && (hmax == null || hmax <= 0 || hmax > 500)) return err("Hmax (m) pozitif bir sayı olmalıdır.");
    if (g("egim") !== "" && (egim == null || egim < 0 || egim > 100)) return err("Eğim 0 ile 100 arasında olmalıdır.");
    var ilce = g("ilce") || "—";
    cur.il = g("il") || "—"; cur.ilce = emsalKey(ilce) || ilce; cur.mahalle = g("mahalle") || "—"; cur.ada = ada; cur.parsel = parsel; cur.id = ada + "/" + parsel;
    cur.pafta = g("pafta"); cur.nitelik = g("nitelik"); cur.alan = Math.round(alan * 100) / 100; cur.imar = g("imar") || IMAR_YOK;
    cur.taks = taks; cur.kaks = kaks; cur.kat = kat; cur.hmax = hmax; cur.egim = egim == null ? "Veri yok" : egim; cur.cephe = g("cephe") || "Veri yok"; cur.cekme = g("cekme");
    cur.notlar = mEl("notlar").value.trim(); cur.elle = true;
    if (ada && parsel) { var lb = ada + " ada " + parsel + " parsel"; if (D.oneriler.indexOf(lb) < 0) D.oneriler.unshift(lb); }
    select(cur, true);
    msg.textContent = "Bilgiler uygulandı. Kartlar, hesaplayıcı, emsal ve asistan bu bilgileri kullanıyor.";
    return true;
  }
  $("#manualForm").addEventListener("submit", function (e) { e.preventDefault(); applyManual(); });
  $("#manualReset").addEventListener("click", function () { fillManual(); var m = $("#manualMsg"); m.classList.remove("msg-err"); m.textContent = "Form mevcut değerlere döndürüldü."; });

  /* Parsel seçimi */
  function val(v) { return v == null ? "" : v; }
  function select(p, noMap) {
    cur = p; if (!noMap) drawMap(); renderFacts(); fillManual();
    $("#cAlan").value = val(p.alan); $("#cTaks").value = val(p.taks); $("#cKaks").value = val(p.kaks); $("#cKat").value = val(p.kat);
    if (!noMap) {
      var P = pts(p, 400, 260, 70);
      $("#cmpPolyA").setAttribute("points", P); $("#cmpPolyB").setAttribute("points", P);
      document.querySelectorAll(".fly polygon").forEach(function (g) { g.setAttribute("points", P); });
    }
    es.value = p.ilce; calc(); emsal();
    if (!noMap && window.PlatformMap && window.PlatformMap.onParcel) window.PlatformMap.onParcel(p.geo);
  }
  function find(q) {
    q = fold(q); if (!q) return null;
    var m = q.match(/(\d+)\s*(?:ada|\/)\s*(\d+)/), c = q.match(/(\d+\.\d+)\s*,\s*(\d+\.\d+)/);
    return D.parcels.filter(function (p) {
      if (m) return p.ada === +m[1] && p.parsel === +m[2];
      if (c) return Math.abs(p.merkez[0] - +c[1]) < 0.01 && Math.abs(p.merkez[1] - +c[2]) < 0.01;
      var hay = fold(p.mahalle + " " + p.ilce + " " + p.il);
      return q.split(" ").every(function (w) { return hay.indexOf(w) > -1; });
    })[0] || null;
  }
  window.PlatformFind = find; window.PlatformSelect = select;

  /* Combobox */
  var q = $("#q"), sg = $("#sugg"), idx = -1;
  function showSug() {
    var v = fold(q.value), l = D.oneriler.filter(function (s) { return fold(s).indexOf(v) > -1; });
    sg.innerHTML = ""; idx = -1;
    l.forEach(function (s, i) { var li = document.createElement("li"); li.setAttribute("role", "option"); li.id = "o" + i; li.textContent = s; sg.appendChild(li); });
    sg.hidden = !l.length || !v; q.setAttribute("aria-expanded", !sg.hidden);
  }
  function hl(i) { var o = sg.children; for (var j = 0; j < o.length; j++) o[j].setAttribute("aria-selected", j === i); q.setAttribute("aria-activedescendant", o[i] ? o[i].id : ""); }
  q.addEventListener("input", showSug);
  q.addEventListener("keydown", function (e) {
    var n = sg.children.length;
    if (e.key === "ArrowDown" && n) { e.preventDefault(); idx = (idx + 1) % n; hl(idx); }
    else if (e.key === "ArrowUp" && n) { e.preventDefault(); idx = (idx - 1 + n) % n; hl(idx); }
    else if (e.key === "Enter" && idx > -1) { e.preventDefault(); q.value = sg.children[idx].textContent; sg.hidden = true; $("#searchForm").requestSubmit(); }
    else if (e.key === "Escape") { sg.hidden = true; q.setAttribute("aria-expanded", "false"); }
  });
  sg.addEventListener("mousedown", function (e) { if (e.target.tagName === "LI") { q.value = e.target.textContent; sg.hidden = true; $("#searchForm").requestSubmit(); } });
  document.addEventListener("click", function (e) { if (!e.target.closest(".search")) sg.hidden = true; });
  $("#searchForm").addEventListener("submit", function (e) {
    e.preventDefault(); sg.hidden = true; var p = find(q.value);
    if (p) { select(p); location.hash = "#harita"; } else alert("Sonuç bulunamadı. Örnek: 1234 ada 5 parsel");
  });

  /* Ask·Q asistan (yerel yanıt; canlı Groq yanıtı js/live.js içinde, bu kod yedek yoldur) */
  var chat = $("#chat"), msgs = $("#msgs");
  function say(t, u) { var d = document.createElement("div"); d.className = "m" + (u ? " u" : ""); d.textContent = t; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; }
  function toggle(o) { chat.hidden = !o; $("#chatBtn").setAttribute("aria-expanded", o); if (o) $("#chatIn").focus(); }
  $("#chatBtn").addEventListener("click", function () { toggle(chat.hidden); });
  $("#chatClose").addEventListener("click", function () { toggle(false); });
  say("Merhaba! Ada/parsel (örn. 1234 ada 5 parsel) veya bölge yazın, özet karne hazırlayayım.");
  $("#chatForm").addEventListener("submit", function (e) {
    e.preventDefault(); var v = $("#chatIn").value.trim(); if (!v) return; $("#chatIn").value = ""; say(v, true);
    var p = find(v), k = emsalKey(v);
    if (p) {
      var em = D.emsal[p.ilce]; select(p);
      var ins = p.taks > 0 && p.kaks > 0 && p.kat > 0 ? fmt(Math.min(p.alan * p.kaks, p.alan * p.taks * p.kat)) + " m²" : "İmar katsayısı verisi yok";
      say("📍 " + p.mahalle + ", " + p.ilce + " · " + p.ada + "/" + p.parsel + "\nAlan: " + fmt(p.alan) + " m²\nİmar: " + p.imar +
        "\nTAKS " + (p.taks == null ? NA : p.taks) + " · KAKS " + (p.kaks == null ? NA : p.kaks) + " · " + (p.kat == null ? NA : p.kat + " kat") +
        "\nYaklaşık azami inşaat: " + ins + "\nPiyasa emsal: " + (em ? fmt(em.min) + "–" + fmt(em.max) + " TL/m² (ort. " + fmt(em.ort) + ")" : "Yetersiz veri") +
        (p.notlar ? "\nPlan notları: " + p.notlar : "") + (p.elle ? "\nℹ️ Bilgiler kullanıcı girişidir." : p.kaynak === "ornek" ? "\n⚠️ Bu parsel kurgusal örnek veridir." : "") + "\nBilgilendirme amaçlıdır, resmî belge yerine geçmez.");
    } else if (k) {
      var z = D.emsal[k];
      say(k + " emsal bandı: " + fmt(z.min) + "–" + fmt(z.max) + " TL/m², ortalama " + fmt(z.ort) + " (" + z.adet + " kayıt, örnek veri).");
    } else say("Bu sorgu için mock veri setinde kayıt yok: Yetersiz veri. Şunu deneyin: 1234 ada 5 parsel, Kızılarık veya Konyaaltı.");
  });

  select(cur); cmpMove(); brand(); setLang(langSel.value);
})();
