/* Peta Kesehatan Kabupaten Grobogan
   Data: layers/peawat_8.js (hasil ekspor qgis2web, variabel global json_peawat_8) */
(function () {
  "use strict";

  /* ---------- konfigurasi ---------- */
  var BLUE = ["#f7fbff", "#73b3d8", "#08306b"];
  var TOSCA = ["#a6611a", "#f5f5f5", "#018571"];
  var INDICATORS = [
    { id: "perawat", group: "tenaga", label: "Perawat", short: "Peraw.", suffix: "Tenaga Kesehatan - Perawat", colors: BLUE, unit: "orang", desc: "Jumlah perawat di setiap kecamatan." },
    { id: "bidan", group: "tenaga", label: "Bidan", short: "Bidan", suffix: "Tenaga Kesehatan - Bidan", colors: BLUE, unit: "orang", desc: "Jumlah bidan di setiap kecamatan." },
    { id: "kefarmasian", group: "tenaga", label: "Tenaga kefarmasian", short: "Kefarm.", suffix: "Tenaga Kesehatan - Tenaga Kefarmasian", colors: BLUE, unit: "orang", desc: "Jumlah tenaga kefarmasian di setiap kecamatan." },
    { id: "gizi", group: "tenaga", label: "Tenaga gizi", short: "Gizi", suffix: "Tenaga Kesehatan - Tenaga Gizi", colors: BLUE, unit: "orang", desc: "Jumlah tenaga gizi di setiap kecamatan." },
    { id: "rsu", group: "fasilitas", label: "Rumah sakit umum", short: "RSU", suffix: "Jumlah Rumah Sakit Umum", colors: TOSCA, unit: "unit", desc: "Jumlah rumah sakit umum di setiap kecamatan." },
    { id: "rsk", group: "fasilitas", label: "Rumah sakit khusus", short: "RSK", suffix: "Jumlah Rumah Sakit Khusus", colors: TOSCA, unit: "unit", desc: "Jumlah rumah sakit khusus di setiap kecamatan." },
    { id: "pri", group: "fasilitas", label: "Puskesmas rawat inap", short: "PRI", suffix: "Jumlah Puskesmas Rawat Inap", colors: TOSCA, unit: "unit", desc: "Jumlah puskesmas rawat inap di setiap kecamatan." },
    { id: "pnri", group: "fasilitas", label: "Puskesmas non rawat inap", short: "PNRI", suffix: "Jumlah Puskesmas Non Rawat Inap", colors: TOSCA, unit: "unit", desc: "Jumlah puskesmas non rawat inap di setiap kecamatan." },
    { id: "klinik", group: "fasilitas", label: "Klinik pratama", short: "Klinik", suffix: "Jumlah Klinik Pratama", colors: TOSCA, unit: "unit", desc: "Jumlah klinik pratama di setiap kecamatan." }
  ];
  var CLASS_NAMES = ["Rendah", "Sedang", "Tinggi"];
  var CLASS_CODE = ["R", "S", "T"];
  var PAGES = ["beranda", "tentang", "peta", "data"];
  var TITLES = { beranda: "Beranda", tentang: "Tentang", peta: "Peta", data: "Data" };

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  function num(v) {
    if (typeof v === "number") return v;
    if (v === null || v === undefined || v === "") return NaN;
    return parseFloat(String(v).replace(",", "."));
  }
  function fmt(n, d) {
    if (!isFinite(n)) return "–";
    return n.toLocaleString("id-ID", { maximumFractionDigits: d === undefined ? 1 : d });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function showNotice(html) { var n = $("#notice"); n.innerHTML = html; n.hidden = false; }
  function swatchHtml(colors) {
    return '<span class="swatch" aria-hidden="true">' + colors.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("") + "</span>";
  }

  /* ---------- muat data ---------- */
  var raw = (typeof json_peawat_8 !== "undefined") ? json_peawat_8 : null;
  var dataOK = false, nameKey = null, current = INDICATORS[0];

  if (!raw || !raw.features || !raw.features.length) {
    showNotice("Data peta belum ditemukan. Pastikan folder <code>layers</code> (berisi <code>peawat_8.js</code>) ada di folder yang sama dengan <code>index.html</code>.");
  } else {
    var keys = Object.keys(raw.features[0].properties || {});
    nameKey = keys.filter(function (k) { return k.toUpperCase() === "WADMKC"; })[0] ||
              keys.filter(function (k) { return /kecamatan/i.test(k); })[0];
    var missing = [];
    INDICATORS.forEach(function (ind) {
      ind.key = keys.filter(function (k) { return k.toLowerCase().slice(-ind.suffix.length) === ind.suffix.toLowerCase(); })[0];
      if (!ind.key) missing.push(ind.label);
    });
    if (!nameKey) {
      showNotice("Kolom nama kecamatan (WADMKC) tidak ditemukan pada data.");
    } else {
      if (missing.length) showNotice("Kolom berikut tidak ditemukan pada hasil ekspor: <strong>" + missing.join(", ") + "</strong>. Pastikan kolom hasil join ikut diekspor.");
      INDICATORS = INDICATORS.filter(function (i) { return i.key; });
      dataOK = INDICATORS.length > 0;
      current = INDICATORS[0];
    }
  }

  var rows = [];          // [{name, perawat:.., ...}]
  var classes = {};       // name -> [0..2 per indikator]
  var highCount = {};     // name -> jumlah kelas tinggi

  if (dataOK) {
    INDICATORS.forEach(function (ind) {
      var vals = raw.features.map(function (f) { return num(f.properties[ind.key]); }).filter(isFinite);
      ind.min = Math.min.apply(null, vals);
      ind.max = Math.max.apply(null, vals);
      ind.total = vals.reduce(function (a, b) { return a + b; }, 0);
      ind.step = (ind.max - ind.min) / 3;
      ind.breaks = [ind.min, ind.min + ind.step, ind.min + 2 * ind.step, ind.max];
    });
    raw.features.forEach(function (f) {
      var r = { name: f.properties[nameKey] };
      INDICATORS.forEach(function (ind) { r[ind.id] = num(f.properties[ind.key]); });
      rows.push(r);
    });
    rows.forEach(function (r) {
      classes[r.name] = INDICATORS.map(function (ind) { return classOf(ind, r[ind.id]); });
      highCount[r.name] = classes[r.name].filter(function (c) { return c === 2; }).length;
    });
  }
  function classOf(ind, v) {
    if (!isFinite(v)) return -1;
    if (ind.step === 0) return 0;
    /* seperti QGIS: nilai tepat di batas atas kelas masuk ke kelas bawahnya */
    var c = Math.ceil((v - ind.min) / ind.step - 1e-9) - 1;
    return Math.max(0, Math.min(2, c));
  }

  /* ---------- navigasi halaman ---------- */
  var mapInited = false, dataRendered = false;
  function currentPage() {
    var h = location.hash.replace("#", "");
    return PAGES.indexOf(h) > -1 ? h : "beranda";
  }
  function showPage() {
    var p = currentPage();
    $$(".page").forEach(function (s) { s.hidden = (s.id !== "page-" + p); });
    $$("[data-nav]").forEach(function (a) {
      if (a.dataset.nav === p) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    document.title = TITLES[p] + " · Peta Kesehatan Kabupaten Grobogan";
    window.scrollTo(0, 0);
    if (!dataOK) return;
    if (p === "peta") { if (!mapInited) initMap(); else { map.invalidateSize(); select(current); } }
    if (p === "data") renderDataPage();
  }
  window.addEventListener("hashchange", showPage);

  /* ---------- beranda ---------- */
  function renderHome() {
    var tenaga = INDICATORS.filter(function (i) { return i.group === "tenaga"; })
      .reduce(function (a, i) { return a + i.total; }, 0);
    var fas = INDICATORS.filter(function (i) { return i.group === "fasilitas"; })
      .reduce(function (a, i) { return a + i.total; }, 0);
    $("#kpis").innerHTML =
      '<div class="kpi"><b>' + rows.length + '</b><span>kecamatan</span></div>' +
      '<div class="kpi"><b>' + INDICATORS.length + '</b><span>indikator kesehatan</span></div>' +
      '<div class="kpi"><b>' + fmt(tenaga, 0) + '</b><span>tenaga kesehatan (perawat, bidan, kefarmasian, gizi)</span></div>' +
      '<div class="kpi"><b>' + fmt(fas, 0) + '</b><span>fasilitas pelayanan (RS, puskesmas, klinik)</span></div>';

    var byHigh = rows.slice().sort(function (a, b) { return highCount[b.name] - highCount[a.name] || a.name.localeCompare(b.name); });
    var top = byHigh.filter(function (r) { return highCount[r.name] === highCount[byHigh[0].name]; });
    var second = byHigh.filter(function (r) { return highCount[r.name] === (byHigh[top.length] ? highCount[byHigh[top.length].name] : -1); });
    var none = rows.filter(function (r) { return highCount[r.name] === 0; }).map(function (r) { return r.name; }).sort();
    var f = [];
    f.push("Kecamatan <strong>" + esc(top.map(function (r) { return r.name; }).join(", ")) + "</strong> memiliki indikator kelas tinggi terbanyak, yaitu " + highCount[top[0].name] + " dari " + INDICATORS.length + " indikator.");
    if (second.length && highCount[second[0].name] > 0)
      f.push("Disusul <strong>" + esc(second.map(function (r) { return r.name; }).join(", ")) + "</strong> dengan " + highCount[second[0].name] + " indikator kelas tinggi.");
    if (none.length)
      f.push(none.length + " kecamatan tidak memiliki satu pun indikator kelas tinggi: <strong>" + esc(none.join(", ")) + "</strong>. Wilayah ini layak diperhatikan dalam perencanaan.");
    var rsu = INDICATORS.filter(function (i) { return i.id === "rsu"; })[0];
    if (rsu) {
      var norsu = rows.filter(function (r) { return r.rsu === 0; }).length;
      f.push(norsu + " dari " + rows.length + " kecamatan belum memiliki rumah sakit umum (total " + fmt(rsu.total, 0) + " unit di seluruh kabupaten).");
    }
    $("#findings").innerHTML = f.map(function (t) { return "<li>" + t + "</li>"; }).join("");

    $("#ind-cards").innerHTML = "";
    INDICATORS.forEach(function (ind) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "card";
      b.innerHTML = swatchHtml(ind.colors) + "<b>" + ind.label + "</b><small>Total " + fmt(ind.total, 0) + " " + ind.unit + "</small>";
      b.addEventListener("click", function () { current = ind; location.hash = "#peta"; });
      $("#ind-cards").appendChild(b);
    });
    renderThumb();
  }

  function renderThumb() {
    var W = 600, H = 340, pad = 8;
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    function eachRing(g, fn) {
      var polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
      polys.forEach(function (poly) { poly.forEach(fn); });
    }
    raw.features.forEach(function (f) {
      eachRing(f.geometry, function (ring) {
        ring.forEach(function (c) { minX = Math.min(minX, c[0]); maxX = Math.max(maxX, c[0]); minY = Math.min(minY, c[1]); maxY = Math.max(maxY, c[1]); });
      });
    });
    var k = Math.cos(((minY + maxY) / 2) * Math.PI / 180);
    var sx = (W - 2 * pad) / ((maxX - minX) * k), sy = (H - 2 * pad) / (maxY - minY);
    var s = Math.min(sx, sy);
    var offX = (W - (maxX - minX) * k * s) / 2, offY = (H - (maxY - minY) * s) / 2;
    function px(c) { return [(offX + (c[0] - minX) * k * s).toFixed(1), (offY + (maxY - c[1]) * s).toFixed(1)]; }
    var palette = ["#e3ecf3", "#b7d3e8", "#7fb3d8", "#2f78b5", "#08306b", "#08306b"];
    var svg = "";
    raw.features.forEach(function (f) {
      var d = "";
      eachRing(f.geometry, function (ring) {
        var step = Math.max(1, Math.floor(ring.length / 220));
        var pts = [];
        for (var i = 0; i < ring.length; i += step) pts.push(px(ring[i]));
        d += "M" + pts.map(function (p) { return p.join(","); }).join("L") + "Z";
      });
      var n = f.properties[nameKey], h = highCount[n] || 0;
      svg += '<path d="' + d + '" fill="' + palette[Math.min(h, 5)] + '" fill-rule="evenodd"><title>' + esc(n) + ": " + h + " indikator kelas tinggi</title></path>";
    });
    $("#thumb").innerHTML = svg;
    $("#thumb-cap").innerHTML = "Jumlah indikator kelas tinggi per kecamatan: " +
      [["0", 0], ["1", 1], ["2", 2], ["3", 3], ["4+", 4]].map(function (x) {
        return '<span><i style="background:' + palette[x[1]] + '"></i>' + x[0] + "</span>";
      }).join("");
  }

  /* ---------- peta ---------- */
  var map, geo, base = {}, activeBase = null, layerByName = {}, fillOp = 0.8, chart = null;

  function styleFor(f) {
    var c = classOf(current, num(f.properties[current.key]));
    return { color: "#333", weight: 1, opacity: 1, fillColor: c < 0 ? "#ccc" : current.colors[c], fillOpacity: fillOp };
  }
  function popupHtml(p) {
    var r = INDICATORS.map(function (ind) {
      return '<tr class="' + (ind === current ? "sel" : "") + '"><td>' + ind.label + "</td><td>" + fmt(num(p[ind.key]), 0) + "</td></tr>";
    }).join("");
    return '<div class="pop"><h3>Kecamatan ' + esc(p[nameKey]) + "</h3><table>" + r + "</table></div>";
  }
  function resetAll() { geo.eachLayer(function (l) { geo.resetStyle(l); }); }

  function initMap() {
    mapInited = true;
    map = L.map("map", { zoomSnap: 0.25, minZoom: 7 });
    base.street = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 19, attribution: "Tiles &copy; Esri, DeLorme, NAVTEQ, USGS, Intermap, OpenStreetMap contributors"
    });
    base.sat = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 18, attribution: "Tiles &copy; Esri, Maxar, Earthstar Geographics"
    });
    /* Server OpenStreetMap memblokir halaman yang dibuka dari file:// (tanpa Referer), jadi hanya ditawarkan saat online */
    if (location.protocol === "file:") {
      $("#radio-osm").hidden = true;
    } else {
      base.osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      });
    }
    activeBase = base.street; activeBase.addTo(map);

    geo = L.geoJSON(raw, {
      style: styleFor,
      onEachFeature: function (f, layer) {
        layerByName[f.properties[nameKey]] = layer;
        layer.bindPopup(function () { return popupHtml(f.properties); });
        layer.bindTooltip(String(f.properties[nameKey]), { permanent: true, direction: "center", className: "kec-label" });
        layer.on("mouseover", function () { layer.setStyle({ weight: 3, color: "#000" }); layer.bringToFront(); });
        layer.on("mouseout", function () { geo.resetStyle(layer); });
      }
    }).addTo(map);
    L.control.scale({ imperial: false, position: "bottomright" }).addTo(map);
    map.fitBounds(geo.getBounds(), { padding: [20, 20] });

    INDICATORS.forEach(function (ind) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.dataset.id = ind.id;
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = swatchHtml(ind.colors) + "<span>" + ind.label + "</span>";
      b.addEventListener("click", function () { select(ind); });
      $("#group-" + ind.group).appendChild(b);
    });

    $$("input[name=basemap]").forEach(function (r) {
      r.addEventListener("change", function () {
        if (activeBase) map.removeLayer(activeBase);
        activeBase = base[r.value] || null;
        if (activeBase) { activeBase.addTo(map); activeBase.bringToBack(); }
      });
    });
    $("#toggle-labels").addEventListener("change", function (e) {
      geo.eachLayer(function (l) { if (e.target.checked) l.openTooltip(); else l.closeTooltip(); });
    });
    $("#opacity").addEventListener("input", function (e) { fillOp = e.target.value / 100; geo.setStyle(styleFor); });
    $("#chart").addEventListener("mouseleave", resetAll);

    select(current);
    function refit() { map.invalidateSize(); map.fitBounds(geo.getBounds(), { padding: [20, 20] }); }
    requestAnimationFrame(refit);
    setTimeout(refit, 250);
  }

  function renderLegend() {
    var h = "<h4>" + current.label + " (" + current.unit + ")</h4>";
    for (var i = 2; i >= 0; i--) {
      h += '<div class="row"><span class="box" style="background:' + current.colors[i] + '"></span><span>' +
        CLASS_NAMES[i] + ": " + fmt(current.breaks[i], 1) + " – " + fmt(current.breaks[i + 1], 1) + "</span></div>";
    }
    $("#legend").innerHTML = h;
  }
  function renderStats() {
    var feats = rows.map(function (r) { return { name: r.name, v: r[current.id] }; }).filter(function (x) { return isFinite(x.v); });
    var hi = feats.reduce(function (a, b) { return b.v > a.v ? b : a; });
    var lo = feats.reduce(function (a, b) { return b.v < a.v ? b : a; });
    $("#ind-title").textContent = current.label;
    $("#ind-desc").textContent = current.desc;
    $("#stats").innerHTML =
      "<div><dt>Total kabupaten</dt><dd>" + fmt(current.total, 0) + "<small>" + current.unit + "</small></dd></div>" +
      "<div><dt>Rata-rata per kecamatan</dt><dd>" + fmt(current.total / feats.length, 1) + "<small>" + current.unit + "</small></dd></div>" +
      "<div><dt>Tertinggi</dt><dd>" + fmt(hi.v, 0) + "<small>" + esc(hi.name) + "</small></dd></div>" +
      "<div><dt>Terendah</dt><dd>" + fmt(lo.v, 0) + "<small>" + esc(lo.name) + "</small></dd></div>";
    return feats;
  }
  function barColor(c) { return c === 1 && current.colors === TOSCA ? "#c9c9c9" : current.colors[c]; }
  function renderChart(feats) {
    var sorted = feats.slice().sort(function (a, b) { return b.v - a.v || a.name.localeCompare(b.name); });
    if (chart) chart.destroy();
    chart = new Chart($("#chart"), {
      type: "bar",
      data: {
        labels: sorted.map(function (x) { return x.name; }),
        datasets: [{ data: sorted.map(function (x) { return x.v; }),
          backgroundColor: sorted.map(function (x) { return barColor(classOf(current, x.v)); }),
          borderColor: "#333", borderWidth: 1, barPercentage: 0.8 }]
      },
      options: {
        indexAxis: "y", maintainAspectRatio: false, animation: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { return fmt(c.parsed.x, 0) + " " + current.unit; } } } },
        scales: { x: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: "#e4eaee" } }, y: { grid: { display: false }, ticks: { font: { size: 11 } } } },
        onHover: function (e, els) {
          resetAll();
          if (els.length) {
            var l = layerByName[sorted[els[0].index].name];
            if (l) { l.setStyle({ weight: 3, color: "#000" }); l.bringToFront(); }
          }
          e.native.target.style.cursor = els.length ? "pointer" : "default";
        },
        onClick: function (e, els) {
          if (!els.length) return;
          var l = layerByName[sorted[els[0].index].name];
          if (l) { map.fitBounds(l.getBounds(), { maxZoom: 11 }); l.openPopup(); }
        }
      }
    });
  }
  function select(ind) {
    current = ind;
    $$(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c.dataset.id === ind.id ? "true" : "false"); });
    if (!mapInited) return;
    geo.setStyle(styleFor);
    renderLegend();
    renderChart(renderStats());
  }

  /* ---------- halaman data ---------- */
  var sortState = { col: "name", dir: 1 };
  var colsAll = function () { return [{ id: "name", label: "Kecamatan" }].concat(INDICATORS.map(function (i) { return { id: i.id, label: i.label }; })); };
  function renderTable() {
    var q = ($("#search").value || "").trim().toLowerCase();
    var list = rows.filter(function (r) { return !q || r.name.toLowerCase().indexOf(q) > -1; }).sort(function (a, b) {
      var x = a[sortState.col], y = b[sortState.col];
      if (typeof x === "string") return x.localeCompare(y) * sortState.dir;
      return (x - y) * sortState.dir || a.name.localeCompare(b.name);
    });
    var cols = colsAll();
    var head = "<thead><tr>" + cols.map(function (c) {
      var s = sortState.col === c.id ? (sortState.dir === 1 ? "ascending" : "descending") : "none";
      return '<th scope="col" tabindex="0" data-col="' + c.id + '" aria-sort="' + s + '">' + c.label + "</th>";
    }).join("") + "</tr></thead>";
    var body = "<tbody>" + (list.length ? list.map(function (r) {
      return "<tr>" + cols.map(function (c) { return "<td>" + (c.id === "name" ? esc(r.name) : fmt(r[c.id], 0)) + "</td>"; }).join("") + "</tr>";
    }).join("") : '<tr><td colspan="' + cols.length + '">Tidak ada kecamatan yang cocok.</td></tr>') + "</tbody>";
    var foot = "<tfoot><tr><th scope=\"row\">Total</th>" + INDICATORS.map(function (i) { return "<th>" + fmt(i.total, 0) + "</th>"; }).join("") + "</tr></tfoot>";
    var t = $("#data-table");
    t.innerHTML = head + body + foot;
    $$("#data-table thead th").forEach(function (th) {
      function go() {
        var c = th.dataset.col;
        sortState = { col: c, dir: sortState.col === c ? -sortState.dir : (c === "name" ? 1 : -1) };
        renderTable();
      }
      th.addEventListener("click", go);
      th.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
  }
  function renderDataPage() {
    renderTable();
    if (dataRendered) return;
    dataRendered = true;
    $("#class-table").innerHTML = "<thead><tr><th>Indikator</th><th>Rendah</th><th>Sedang</th><th>Tinggi</th></tr></thead><tbody>" +
      INDICATORS.map(function (i) {
        return "<tr><td>" + i.label + "</td>" + [0, 1, 2].map(function (c) { return "<td>" + fmt(i.breaks[c], 1) + " – " + fmt(i.breaks[c + 1], 1) + "</td>"; }).join("") + "</tr>";
      }).join("") + "</tbody>";
    var order = rows.slice().sort(function (a, b) { return highCount[b.name] - highCount[a.name] || a.name.localeCompare(b.name); });
    $("#matrix").innerHTML = "<thead><tr><th>Kecamatan</th>" + INDICATORS.map(function (i) { return "<th>" + i.short + "</th>"; }).join("") + "<th>Jml T</th></tr></thead><tbody>" +
      order.map(function (r) {
        return "<tr><td>" + esc(r.name) + "</td>" + classes[r.name].map(function (c, i) {
          return '<td class="c-' + CLASS_CODE[c] + '" title="' + INDICATORS[i].label + ": " + CLASS_NAMES[c] + '">' + CLASS_CODE[c] + "</td>";
        }).join("") + "<td><strong>" + highCount[r.name] + "</strong></td></tr>";
      }).join("") + "</tbody>";
    new Chart($("#chart-high"), {
      type: "bar",
      data: { labels: order.map(function (r) { return r.name; }),
        datasets: [{ data: order.map(function (r) { return highCount[r.name]; }), backgroundColor: "#2171b5", borderColor: "#08306b", borderWidth: 1 }] },
      options: { maintainAspectRatio: false, animation: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { precision: 0, stepSize: 1 }, title: { display: true, text: "Jumlah indikator kelas tinggi (dari " + INDICATORS.length + ")" } },
                  x: { grid: { display: false }, ticks: { maxRotation: 60, minRotation: 40, font: { size: 11 } } } } }
    });
  }
  $("#search").addEventListener("input", function () { if (dataOK) renderTable(); });
  $("#btn-csv").addEventListener("click", function () {
    if (!dataOK) return;
    var cols = colsAll();
    var lines = [cols.map(function (c) { return '"' + c.label + '"'; }).join(",")];
    rows.forEach(function (r) { lines.push(cols.map(function (c) { return c.id === "name" ? '"' + r.name + '"' : r[c.id]; }).join(",")); });
    var blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "kesehatan-grobogan.csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });

  window.addEventListener("resize", function () { if (mapInited) map.invalidateSize(); });

  if (dataOK) renderHome();
  showPage();
})();
