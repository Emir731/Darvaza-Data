(() => {
  "use strict";
  const CATALOG_URLS = ["https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/geography/catalog.json?download=true", "https://raw.githubusercontent.com/Emir731/Darvaza-Data/main/geography/catalog.json"];
  const COUNTRY_BOUNDS = [[35.0, 52.0], [43.0, 67.5]];
  const MODULES = [
    {id:"topography",name:"Topographic Explorer",summary:"Elevation, mountain ranges, plains and slope.",status:"planned",source:"Copernicus DEM GLO-30"},
    {id:"desertification",name:"Desertification Mapping",summary:"Long-term vegetation and land-degradation indicators.",status:"planned",source:"Landsat · Sentinel-2 · MODIS"},
    {id:"rivers",name:"River & Water Network",summary:"Amu Darya, Murgap, Tejen and connected waterways.",status:"planned",source:"HydroSHEDS · OpenStreetMap"},
    {id:"water",name:"Groundwater & Surface Water",summary:"Surface-water history and regional groundwater indicators.",status:"planned",source:"JRC Global Surface Water · GRACE / GRACE-FO"},
    {id:"land-cover",name:"Land Cover Map",summary:"Desert, cropland, woodland, urban and wetland classes.",status:"planned",source:"ESA WorldCover · MODIS"},
    {id:"geology",name:"Geological Explorer",summary:"Geological units, lithology and documented fault datasets.",status:"planned",source:"Open geological map services"},
    {id:"elevation-3d",name:"Elevation 3D Map",summary:"Three-dimensional terrain using the shared elevation source.",status:"planned",source:"Copernicus DEM GLO-30"},
    {id:"caspian-coast",name:"Caspian Coastal Geography",summary:"Shoreline position and coastal change through time.",status:"planned",source:"Landsat · JRC Global Surface Water"},
    {id:"climate",name:"Climate Geography",summary:"Temperature, precipitation and climate normals.",status:"planned",source:"ERA5-Land"},
    {id:"change-detection",name:"Geographic Change Detection",summary:"Documented satellite-derived change products.",status:"planned",source:"Landsat · Sentinel-1 · Sentinel-2"},
    {id:"temperature",name:"Temperature Explorer",summary:"Land-surface temperature with sensor and pixel-scale caveats.",status:"partial",source:"Landsat ST_B10 · MODIS · ERA5-Land"},
    {id:"darvaza",name:"Darvaza Watch",summary:"Crater-centred observations, thermal products and comparisons.",status:"available",source:"Existing Darvaza Watch manifest"}
  ];
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let map, activeLayers = new Map(), layerRecords = [];
  const statusLabel = item => item.type && item.url ? "LIVE MAP LAYER" : item.status === "available" ? "DATA PUBLISHED" : item.status === "partial" ? "PARTIAL" : "SOURCE CATALOGUED";
  function safeHttps(value) {
    try { const url = new URL(value); return url.protocol === "https:" ? value : null; }
    catch (_) { return null; }
  }
  function initMap() {
    const root = $("country-map");
    if (!root || !window.L) {
      if ($("country-map-status")) $("country-map-status").textContent = "MAP LIBRARY UNAVAILABLE";
      return;
    }
    map = L.map(root, {preferCanvas:true, scrollWheelZoom:true, worldCopyJump:false, zoomControl:true, maxBounds:COUNTRY_BOUNDS, maxBoundsViscosity:.85});
    const topo = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}", {
      maxZoom:18, attribution:"Basemap © Esri, HERE, Garmin, USGS, Intermap and contributors"
    });
    const imagery = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom:18, attribution:"Imagery © Esri, Maxar, Earthstar Geographics"
    });
    topo.addTo(map);
    map.fitBounds(COUNTRY_BOUNDS, {padding:[12,12]});
    const crater = L.circleMarker([40.25258,58.43933], {radius:6,color:"#172019",weight:2,fillColor:"#d9a441",fillOpacity:1})
      .bindTooltip("Darvaza Gas Crater · existing observatory");
    crater.addTo(map);
    $("country-map-status").textContent = "TURKMENISTAN · INTERACTIVE";
    $("country-map-attribution").textContent = "BASEMAP © ESRI · CRATER MARKER FROM EXISTING AOI";
    document.querySelectorAll("[data-basemap]").forEach(button => button.addEventListener("click", () => {
      const satellite = button.dataset.basemap === "imagery";
      if (satellite) { if (map.hasLayer(topo)) map.removeLayer(topo); imagery.addTo(map); }
      else { if (map.hasLayer(imagery)) map.removeLayer(imagery); topo.addTo(map); }
      document.querySelectorAll("[data-basemap]").forEach(item => {
        const selected = item === button;
        item.classList.toggle("is-active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
    }));
  }
  function makeLayer(record) {
    const url = safeHttps(record.url);
    if (!url || !map) return null;
    if (record.type === "tile") return L.tileLayer(url, {maxZoom:record.max_zoom || 18, attribution:esc(record.attribution || record.source || "Data provider")});
    if (record.type === "wms") return L.tileLayer.wms(url, {layers:record.layers, format:"image/png", transparent:true, version:record.version || "1.3.0", time:record.time || undefined, opacity:Number.isFinite(record.opacity) ? record.opacity : .82, crossOrigin:true, attribution:esc(record.attribution || record.source || "Data provider")});
    if (record.type === "geojson") {
      const layer = L.geoJSON(null, {style:feature => feature.properties?.style || {color:"#d9a441",weight:1.5,fillOpacity:.08}});
      fetch(url, {cache:"force-cache"}).then(response => {
        if (!response.ok) throw new Error("GeoJSON HTTP " + response.status);
        return response.json();
      }).then(data => layer.addData(data)).catch(error => {
        console.warn("Geographic layer could not be loaded:", record.id, error);
        const row = document.querySelector('[data-layer-id="' + CSS.escape(record.id) + '"]');
        if (row) { row.dataset.status = "error"; const note = row.querySelector(".layer-status"); if (note) note.textContent = "LOAD ERROR"; }
      });
      return layer;
    }
    return null;
  }
  function renderModules(records) {
    const list = $("country-layer-list"), cards = $("country-module-grid");
    if (!list || !cards) return;
    const merged = MODULES.map(base => {
      const remote = records.find(item => item.id === base.id) || {};
      return {...base, ...remote, status:remote.status || base.status};
    });
    layerRecords = merged;
    list.innerHTML = merged.map(item => {
      const hasLayer = ["available","partial"].includes(item.status) && !!safeHttps(item.url) && ["tile","wms","geojson"].includes(item.type);
      return '<label class="country-layer-row" data-layer-id="' + esc(item.id) + '" data-status="' + esc(item.status) + '" title="' + esc(item.display_note || item.summary) + '">' +
        '<span class="layer-check-wrap"><input type="checkbox" data-layer-toggle="' + esc(item.id) + '"' + (hasLayer ? "" : " disabled") + '><span class="layer-checkmark"></span></span>' +
        '<span class="layer-copy"><strong>' + esc(item.name) + '</strong><small>' + esc(item.source || "Source being evaluated") + '</small></span>' +
        '<span class="layer-status">' + statusLabel(item) + '</span></label>';
    }).join("");
    cards.innerHTML = merged.map(item => '<article class="country-module-card" data-status="' + esc(item.status) + '">' +
      '<div class="country-module-card-top"><span>' + esc(statusLabel(item)) + '</span><i class="ph ph-globe"></i></div>' +
      '<h3>' + esc(item.name) + '</h3><p>' + esc(item.summary) + '</p><small>' + esc(item.source || "Source evaluation in progress") + '</small>' +
      (item.display_note ? '<p class="country-module-note">' + esc(item.display_note) + '</p>' : '') + '</article>').join("");
    list.querySelectorAll("[data-layer-toggle]").forEach(input => input.addEventListener("change", () => toggleLayer(input.dataset.layerToggle, input.checked)));
  }
  function toggleLayer(id, enabled) {
    const record = layerRecords.find(item => item.id === id);
    if (!record || !map) return;
    if (enabled) {
      let layer = activeLayers.get(id);
      if (!layer) { layer = makeLayer(record); if (layer) activeLayers.set(id, layer); }
      if (layer) {\n        const row = document.querySelector('[data-layer-id="' + CSS.escape(id) + '"]');\n        layer.off("tileerror");\n        layer.on("tileerror", () => { if (row) { row.dataset.status = "error"; const label = row.querySelector(".layer-status"); if (label) label.textContent = "SERVICE ERROR"; } });\n        layer.on("tileload", () => { if (row && row.dataset.status === "error") { row.dataset.status = record.status; const label = row.querySelector(".layer-status"); if (label) label.textContent = statusLabel(record); } });\n        layer.addTo(map);\n      }
    } else {
      const layer = activeLayers.get(id);
      if (layer && map.hasLayer(layer)) map.removeLayer(layer);
    }
  }
  async function loadCatalog() {
    let remote = [];
    try {
      let payload = null, lastError = null;
      for (const url of CATALOG_URLS) {
        try {
          const response = await fetch(url, {cache:"no-store"});
          if (!response.ok) throw new Error("Catalogue HTTP " + response.status);
          const candidate = await response.json();
          if (candidate.schema_version !== "1.0.0" || !Array.isArray(candidate.modules)) throw new Error("Unsupported geography catalogue schema");
          payload = candidate;
          break;
        } catch (error) { lastError = error; }
      }
      if (!payload) throw lastError || new Error("No geography catalogue source available");
      remote = payload.modules;
      $("country-map-status").textContent = "DATA CATALOGUE CONNECTED";
    } catch (error) {
      console.info("National geography catalogue is not published yet; showing honest module readiness.", error);
      $("country-map-status").textContent = "BASEMAP READY · DATA CATALOGUE PENDING";
    }
    renderModules(remote);
  }
  initMap();
  loadCatalog();
})();