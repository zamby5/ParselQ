(function () {
  "use strict";
  var D = window.MOCK, $ = function (s) { return document.querySelector(s); };
  var cur = D.parcels[0];
  var fmt = function (n) { return Math.round(n).toLocaleString("tr-TR"); };

  /* Tema */
  var root = document.documentElement, themeSel = $("#themeSel");
  try { root.dataset.theme = localStorage.getItem("theme") || "system"; } catch (e) {}
  themeSel.value = root.dataset.theme;
  themeSel.addEventListener("change", function () {
    root.dataset.theme = themeSel.value;
    try { localStorage.setItem("theme", themeSel.value); } catch (e) {}
  });

  /* Dil iskeleti */
  var LANG = { tr: "Sorgula", en: "Search", ru: "Поиск", de: "Suchen" };
  $("#langSel").addEventListener("change", function (e) {
    document.documentElement.lang = e.target.value;
    $("#searchForm .btn").textContent = LANG[e.target.value];
  });

  /* Çekmece */
  var dr = $("#drawer");
  $("#menuBtn").addEventListener("click", function () { dr.showModal(); });
  $("#drawerClose").addEventListener("click", function () { dr.close(); });
  dr.addEventListener("click", function (e) { if (e.target === dr || e.target.tagName === "A") dr.close(); });

  /* Sayaçlar */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (!en.isIntersecting) return; io.unobserve(en.target);
      var t = +en.target.dataset.count, s = performance.now();
      (function step(n) { var p = Math.min((n - s) / 1200, 1); en.target.textContent = Math.round(t * p); if (p < 1) requestAnimationFrame(step); })(s);
    });
  });
  document.querySelectorAll("[data-count]").forEach(function (el) { io.observe(el); });

  /* Parsel -> SVG noktaları */
  function pts(p, w, h, pad) {
    var c = p.geo.geometry.coordinates[0];
    var xs = c.map(function (a) { return a[0]; }), ys = c.map(function (a) { return a[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var k = Math.min((w - 2 * pad) / (x1 - x0), (h - 2 * pad) / (y1 - y0));
    return c.map(function (a) { return ((a[0] - x0) * k + pad + (w - 2 * pad - (x1 - x0) * k) / 2).toFixed(1) + "," + (h - ((a[1] - y0) * k + pad + (h - 2 * pad - (y1 - y0) * k) / 2)).toFixed(1); }).join(" ");
  }

  /* Harita katmanları */
  var layer = "parsel";
  function drawMap() {
    var s = $("#mapSvg"), P = pts(cur, 400, 260, 70), h = "";
    var bg = { parsel: "#cfe0c8", imar: "#f1e2b8", arazi: "#b9c9a2", yol: "#d9dde4", fay: "#e8d0d0" }[layer];
    h += '<rect width="400" height="260" fill="' + bg + '"/>';
    if (layer === "imar") h += '<rect width="400" height="130" fill="#f08a3c33"/><rect y="130" width="400" height="130" fill="#4d6a9633"/>';
    if (layer === "arazi") for (var i = 1; i < 7; i++) h += '<ellipse cx="200" cy="140" rx="' + i * 32 + '" ry="' + i * 18 + '" fill="none" stroke="#5b6e47" stroke-width="1.2"/>';
    if (layer === "yol") h += '<rect x="0" y="215" width="400" height="26" fill="#6b7280"/><line x1="0" y1="228" x2="400" y2="228" stroke="#fff" stroke-dasharray="10 8"/>';
    if (layer === "fay") h += '<path d="M0 40 L400 210" stroke="#b91c1c" stroke-width="4" stroke-dasharray="12 6"/><text x="10" y="30" fill="#7f1d1d" font-size="12">Fay hattı (örnek)</text>';
    h += '<polygon class="poly" points="' + P + '"/>';
    s.innerHTML = h;
  }
  document.querySelectorAll("#layerTabs button").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#layerTabs button").forEach(function (x) { x.setAttribute("aria-selected", x === b); });
      layer = b.dataset.layer; drawMap();
    });
  });

  function renderFacts() {
    var f = [["Ada/Parsel", cur.ada + "/" + cur.parsel], ["Konum", cur.mahalle + ", " + cur.ilce], ["Alan", fmt(cur.alan) + " m²"], ["İmar", cur.imar],
      ["TAKS / KAKS", cur.taks && cur.kaks ? cur.taks + " / " + cur.kaks : "Veri yok"], ["Kat adedi", cur.kat || "Veri yok"], ["Eğim", typeof cur.egim === "number" ? "%" + cur.egim : cur.egim], ["Yol cephesi", cur.cephe], ["Fay riski", cur.fay]];
    $("#facts").innerHTML = f.map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + x[1] + "</dd></div>"; }).join("");
  }

  /* Karşılaştırma slider */
  var range = $("#cmpRange");
  function cmpMove() { var v = range.value; $("#cmpB").style.clipPath = "inset(0 " + (100 - v) + "% 0 0)"; $("#cmpLine").style.left = v + "%"; }
  range.addEventListener("input", cmpMove);

  /* İnşaat alanı */
  function calc() {
    var a = +$("#cAlan").value, t = +$("#cTaks").value, k = +$("#cKaks").value, n = Math.max(1, +$("#cKat").value);
    if (!t || !k) { $("#calcOut").textContent = "TAKS/KAKS girilmediği için inşaat alanı hesaplanamadı."; return; }
    var taban = a * t, emsal = a * k, kat = taban * n, toplam = Math.min(emsal, kat);
    $("#calcOut").innerHTML = "Taban alanı: <b>" + fmt(taban) + " m²</b><br>Emsal alanı (KAKS): " + fmt(emsal) + " m²<br>Kat sınırı (taban × kat): " + fmt(kat) +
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

  /* Piyasa emsal */
  var es = $("#emsalSel");
  es.innerHTML = Object.keys(D.emsal).concat(["Aksu"]).map(function (k) { return "<option>" + k + "</option>"; }).join("");
  function emsal() {
    var e = D.emsal[es.value], o = $("#emsalOut");
    if (!e || e.adet < 5) { o.innerHTML = '<p class="warn">Yetersiz veri: bu bölge için güvenilir emsal kaydı bulunmuyor.</p>'; return; }
    var pos = ((e.ort - e.min) / (e.max - e.min) * 100).toFixed(0);
    o.innerHTML = '<div class="bar"><i style="left:' + pos + '%"></i></div><p>Alt: <b>' + fmt(e.min) + '</b> · Ortalama: <b>' + fmt(e.ort) + '</b> · Üst: <b>' + fmt(e.max) + '</b> TL/m² (' + e.adet + ' emsal)</p><p class="muted">Seçili parsel (' + cur.alan + ' m²) için ortalama bantta yaklaşık ' + fmt(cur.alan * e.ort) + ' TL, bilgilendirme amaçlı fiyat analizidir.</p>';
  }
  es.addEventListener("change", emsal);

  $("#ihaleGrid").innerHTML = Object.keys(D.ihale).map(function (k) { return '<div class="card tile"><b>' + D.ihale[k] + "</b>" + k + " aktif ihale</div>"; }).join("");

  /* Parsel seçimi */
  function select(p) {
    cur = p; drawMap(); renderFacts();
    $("#cAlan").value = p.alan; $("#cTaks").value = p.taks; $("#cKaks").value = p.kaks; $("#cKat").value = p.kat;
    $("#cmpPolyA").setAttribute("points", pts(p, 400, 260, 70)); $("#cmpPolyB").setAttribute("points", pts(p, 400, 260, 70));
    es.value = p.ilce; calc(); emsal();
    if (window.PlatformMap && window.PlatformMap.onParcel) window.PlatformMap.onParcel(p.geo);
  }
  function find(q) {
    q = q.toLowerCase().replace(/\s+/g, " ").trim(); if (!q) return null;
    var m = q.match(/(\d+)\s*(?:ada|\/)\s*(\d+)/), c = q.match(/(\d+\.\d+)\s*,\s*(\d+\.\d+)/);
    return D.parcels.filter(function (p) {
      if (m) return p.ada === +m[1] && p.parsel === +m[2];
      if (c) return Math.abs(p.merkez[0] - +c[1]) < 0.01 && Math.abs(p.merkez[1] - +c[2]) < 0.01;
      return q.split(" ").every(function (w) { return (p.mahalle + " " + p.ilce + " " + p.il).toLowerCase().indexOf(w) > -1; });
    })[0] || null;
  }

  /* Combobox */
  var q = $("#q"), sg = $("#sugg"), idx = -1;
  function showSug() {
    var v = q.value.toLowerCase(), l = D.oneriler.filter(function (s) { return s.toLowerCase().indexOf(v) > -1; });
    sg.innerHTML = l.map(function (s, i) { return '<li role="option" id="o' + i + '">' + s + "</li>"; }).join(""); idx = -1;
    sg.hidden = !l.length || !v; q.setAttribute("aria-expanded", !sg.hidden);
  }
  function hl(i) { var o = sg.children; for (var j = 0; j < o.length; j++) o[j].setAttribute("aria-selected", j === i); q.setAttribute("aria-activedescendant", o[i] ? o[i].id : ""); }
  q.addEventListener("input", showSug);
  q.addEventListener("keydown", function (e) {
    var n = sg.children.length;
    if (e.key === "ArrowDown" && n) { e.preventDefault(); idx = (idx + 1) % n; hl(idx); }
    else if (e.key === "ArrowUp" && n) { e.preventDefault(); idx = (idx - 1 + n) % n; hl(idx); }
    else if (e.key === "Enter" && idx > -1) { e.preventDefault(); q.value = sg.children[idx].textContent; sg.hidden = true; $("#searchForm").requestSubmit(); }
    else if (e.key === "Escape") sg.hidden = true;
  });
  sg.addEventListener("mousedown", function (e) { if (e.target.tagName === "LI") { q.value = e.target.textContent; sg.hidden = true; $("#searchForm").requestSubmit(); } });
  document.addEventListener("click", function (e) { if (!e.target.closest(".search")) sg.hidden = true; });
  $("#searchForm").addEventListener("submit", function (e) {
    e.preventDefault(); sg.hidden = true; var p = find(q.value);
    if (p) { select(p); location.hash = "#harita"; } else alert("Sonuç bulunamadı. Örnek: 1234 ada 5 parsel");
  });

  /* Ask·Q asistan */
  var chat = $("#chat"), msgs = $("#msgs");
  function say(t, u) { var d = document.createElement("div"); d.className = "m" + (u ? " u" : ""); d.textContent = t; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; }
  function toggle(o) { chat.hidden = !o; $("#chatBtn").setAttribute("aria-expanded", o); if (o) $("#chatIn").focus(); }
  $("#chatBtn").addEventListener("click", function () { toggle(chat.hidden); });
  $("#chatClose").addEventListener("click", function () { toggle(false); });
  say("Merhaba! Ada/parsel (örn. 1234 ada 5 parsel) veya bölge yazın, özet karne hazırlayayım.");
  $("#chatForm").addEventListener("submit", function (e) {
    e.preventDefault(); var v = $("#chatIn").value.trim(); if (!v) return; $("#chatIn").value = ""; say(v, true);
    var p = find(v), k = v.replace(/^./, function (c) { return c.toLocaleUpperCase("tr"); });
    if (p) {
      var em = D.emsal[p.ilce]; select(p);
      say("📍 " + p.mahalle + ", " + p.ilce + " · " + p.ada + "/" + p.parsel + "\nAlan: " + fmt(p.alan) + " m²\nİmar: " + p.imar + "\nTAKS " + p.taks + " · KAKS " + p.kaks + " · " + p.kat + " kat\nYaklaşık azami inşaat: " + fmt(Math.min(p.alan * p.kaks, p.alan * p.taks * p.kat)) + " m²\nPiyasa emsal: " + (em ? fmt(em.min) + "–" + fmt(em.max) + " TL/m² (ort. " + fmt(em.ort) + ")" : "Yetersiz veri") + "\nBilgilendirme amaçlıdır, resmî belge yerine geçmez.");
    } else if (D.emsal[k]) {
      var z = D.emsal[k];
      say(k + " emsal bandı: " + fmt(z.min) + "–" + fmt(z.max) + " TL/m², ortalama " + fmt(z.ort) + " (" + z.adet + " kayıt).");
    } else say("Bu sorgu için mock veri setinde kayıt yok: Yetersiz veri. Şunu deneyin: 1234 ada 5 parsel, Kızılarık veya Konyaaltı.");
  });

  window.PlatformApp = { select: select };
  select(cur); cmpMove(); brand();
})();
