(() => {
  "use strict";
  const CATALOG_URLS = [
    "https://raw.githubusercontent.com/Emir731/Darvaza-Data/main/geography/catalog.json",
    "https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/geography/catalog.json?download=true"
  ];
  const COUNTRY_BOUNDS = [[35.0,52.0],[43.0,67.5]];
  const MODULES = [
    {id:"topography",name:"Topographic Explorer",summary:"See where the land is high, low, flat or mountainous.",source:"Esri World Hillshade · multi-source",plain:"A shaded relief map helps you recognise mountains, plateaus and plains across Turkmenistan.",action:"layer",actionLabel:"SHOW TERRAIN"},
    {id:"desertification",name:"Desertification Mapping",summary:"Compare vegetation conditions using satellite observations.",source:"NASA MODIS Terra · 250 m",plain:"This map shows how green or sparse vegetation appears from space. A single image does not prove that land is becoming desert.",action:"layer",actionLabel:"VIEW VEGETATION"},
    {id:"rivers",name:"River & Water Network",summary:"Explore mapped rivers, canals, streams and water bodies.",source:"OpenStreetMap contributors · ODbL",plain:"Follow the country's mapped rivers and irrigation canals. These are map records, not live water-flow measurements.",action:"layer",actionLabel:"SHOW WATER NETWORK"},
    {id:"water",name:"Groundwater & Surface Water",summary:"View historical satellite-observed surface-water occurrence and regional water-storage context.",source:"EC JRC Global Surface Water v1.5 · Landsat · 30 m · 1984–2024",plain:"Explore where Landsat observations detected surface water during 1984–2024. This historical map does not show current water levels or local groundwater depth.",action:"layer",actionLabel:"VIEW WATER"},
    {id:"land-cover",name:"Land Cover Map",summary:"Explore the main types of land seen from satellites.",source:"ESA WorldCover · 10 m · 2021",plain:"The map classifies land such as cropland, built-up areas, water and bare ground. It is a 2021 reference map, not a live land survey.",action:"layer",actionLabel:"SHOW LAND COVER"},
    {id:"geology",name:"Geological Explorer",summary:"Inspect the locations of faults included in a global reference database.",source:"GEM Global Active Faults",plain:"This layer highlights faults recorded in a global database. It is not a complete geological map and does not show every rock type.",action:"layer",actionLabel:"SHOW FAULTS"},
    {id:"elevation-3d",name:"Elevation 3D Map",summary:"Rotate a three-dimensional model of the country's terrain.",source:"Copernicus DEM GLO-90 · ASTER GDEM 30 m fallback",plain:"Explore a sampled 3D view of the country's high and low areas. The published cache records which DEM source was used; the national mesh is a broad overview, not a 90 m terrain surface or engineering model.",action:"terrain",actionLabel:"BUILD 3D MODEL"},
    {id:"caspian-coast",name:"Caspian Coastal Geography",summary:"Inspect historical satellite-observed surface-water occurrence along the Caspian coast.",source:"EC JRC Global Surface Water v1.5 · Landsat · 30 m · 1984–2024",plain:"Explore the historical distribution of surface water along Turkmenistan's Caspian coast. This is not a dated shoreline survey or a measured retreat result.",action:"layer",actionLabel:"VIEW CASPIAN COAST"},
    {id:"climate",name:"Climate Geography",summary:"View a national satellite precipitation map, then compare climate estimates for five cities.",source:"NASA GPM IMERG Final · precipitation rate · ~0.1° · mm/h",plain:"The national map shows dated satellite precipitation rate. Separate tools compare ERA5-Land daily conditions and 1991–2020 normals for five cities; these are reanalysis estimates, not station readings.",action:"climate",actionLabel:"LOAD CITY CLIMATE"},
    {id:"change-detection",name:"Geographic Change Detection",summary:"Compare satellite vegetation maps from two different dates.",source:"NASA MODIS Terra 8-day NDVI · 250 m",plain:"Look at two satellite dates side by side. This helps you spot visual differences but does not calculate a verified amount of environmental change.",action:"compare",actionLabel:"COMPARE TWO DATES"},
    {id:"temperature",name:"Temperature Explorer",summary:"View daily daytime land-surface temperature from space.",source:"NASA MODIS Terra daily daytime LST · about 1 km",plain:"This shows how warm the land surface appears to satellites. It is not air temperature and not the temperature of the Darvaza fire.",action:"layer",actionLabel:"SHOW SURFACE TEMPERATURE"},
    {id:"darvaza",name:"Darvaza Watch",summary:"Explore satellite observations focused on the Darvaza Gas Crater.",source:"Landsat · Sentinel · published project data",plain:"The original project tracks satellite observations around the crater. Some mapped boundaries are experimental and have not yet been independently verified.",action:"analysis",actionLabel:"OPEN DARVAZA ANALYSIS"}
  ];
  const FALLBACK_ADDITIONAL_LAYERS = [
    {parentModuleId:"water",id:"water-groundwater-resources",name:"WHYMAP groundwater basins",source:"BGR / UNESCO · global groundwater basins",status:"partial",url:"https://services.bgr.de/arcgis/rest/services/grundwasser/whymap_rgwb/MapServer",layers:"5",type:"arcgis-export",attribution:"WHYMAP · © BGR Hannover & UNESCO Paris",display_note:"WHYMAP Groundwater layer 5 shows major groundwater basins, complex hydrogeological structures, and local or shallow aquifers. These are compiled regional classes, not local groundwater measurements."},
    {parentModuleId:"water",id:"water-occurrence-jrc",name:"JRC long-term surface-water occurrence",source:"EC JRC / Google · Global Surface Water v1.5",status:"available",url:"https://storage.googleapis.com/water-world/tiles2024/occurrence/{z}/{x}/{y}.png",type:"tile",max_zoom:13,attribution:"EC JRC / Google · Global Surface Water v1.5 (1984–2024)",display_note:"Historical surface-water occurrence through 2024; not a current water level or groundwater map."},
    {parentModuleId:"geology",id:"geology-lithology",name:"Macrostrat integrated geology",source:"Macrostrat · global geologic map · CC BY 4.0",status:"partial",url:"https://tiles.macrostrat.org/carto/{z}/{x}/{y}.png",type:"tile",max_zoom:13,attribution:"Macrostrat CC BY 4.0 · original map sources vary",display_note:"Macrostrat Carto tiles show compiled geological map units. Colours distinguish source-map units; there is no single nationwide colour-to-rock key. This is not a hazard map."},
    {parentModuleId:"caspian-coast",id:"caspian-water-occurrence-jrc",name:"JRC Caspian surface-water occurrence",source:"EC JRC / Google · Global Surface Water v1.5",status:"available",url:"https://storage.googleapis.com/water-world/tiles2024/occurrence/{z}/{x}/{y}.png",type:"tile",max_zoom:13,attribution:"EC JRC / Google · Global Surface Water v1.5 (1984–2024)",display_note:"Historical surface-water occurrence along the Caspian coast; not a dated shoreline-retreat measurement."}
  ];
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const fmt = value => new Intl.NumberFormat("en-US",{maximumFractionDigits:0}).format(Number.isFinite(Number(value))?Number(value):0);
  let map=null, layerRecords=[], activeLayers=new Map();
  const monitoredTileLayers=new WeakSet();
  const providerLegendCache=new Map();
  const statusLabel = item => {
    const hasLiveLayer = item.type && item.url && ["tile","wms","arcgis-export","geojson","manifest"].includes(item.type) && isHttps(item.url);
    if (hasLiveLayer) return item.status === "partial" ? "LIVE MAP · PARTIAL EVIDENCE" : "LIVE MAP LAYER";
    if (["terrain","climate","compare"].includes(item.action)) return "INTERACTIVE TOOL";
    if (item.status === "available") return "PUBLISHED DATASET";
    if (item.status === "partial") return "REFERENCE DATA · INCOMPLETE";
    return "NOT PUBLISHED";
  };
  const isHttps = value => { try { return new URL(value).protocol==="https:"; } catch (_) { return false; } };
  const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
  const SERIES_COLORS=["#e2b24d","#62b5d8","#91c77b","#e18a72","#b39be4"];
  const ELEVATION_CACHE_PREFIX = "darvaza-elevation-v4:";
  const ELEVATION_CACHE_TTL = 30 * 24 * 60 * 60 * 1000;
  function readElevationCache(key) {
    try {
      const cached = JSON.parse(localStorage.getItem(ELEVATION_CACHE_PREFIX + key) || "null");
      if (cached && Number.isFinite(cached.savedAt) && Date.now() - cached.savedAt < ELEVATION_CACHE_TTL &&
          Array.isArray(cached.values) && cached.values.every(Number.isFinite)) return cached.values;
    } catch (_) {}
    return null;
  }
  function writeElevationCache(key, values) {
    try { localStorage.setItem(ELEVATION_CACHE_PREFIX + key, JSON.stringify({ savedAt: Date.now(), values })); }
    catch (_) { /* Private browsing or a full storage quota must not break the map. */ }
  }
  let publishedElevationCachePromise = null;
  async function loadPublishedElevationCache() {
    if (!publishedElevationCachePromise) {
      publishedElevationCachePromise = (async () => {
        try {
          const response = await fetch("./geography/assets/elevation-cache.json", {
            cache:"force-cache",
            signal:AbortSignal.timeout(12000),
            headers:{Accept:"application/json"}
          });
          if (!response.ok) return null;
          const cache = await response.json();
          const valid = (section, count) =>
            Array.isArray(section?.points) && section.points.length === count &&
            Array.isArray(section?.elevations) && section.elevations.length === count &&
            section.points.every(point => Number.isFinite(Number(point.lat)) && Number.isFinite(Number(point.lon))) &&
            section.elevations.every(value => Number.isFinite(Number(value)));
          if (cache.schema_version !== "1.0.0" || !cache.source ||
              !valid(cache.mesh, 1296) || !valid(cache.profile, 32)) return null;
          return cache;
        } catch (error) {
          console.info("Published elevation cache unavailable; using bounded live sampling:", error);
          return null;
        }
      })();
    }
    return publishedElevationCachePromise;
  }
  async function fetchElevationBatch(points, cacheKey, options = {}) {
    const maxAttempts = Number.isInteger(options.maxAttempts) ? options.maxAttempts : 4;
    const requestTimeout = Number.isFinite(options.requestTimeout) ? options.requestTimeout : 20000;
    const cached = readElevationCache(cacheKey);
    if (cached && cached.length === points.length) return cached;
    if (!points.length || points.length > 100) throw new Error("Open-Meteo accepts between 1 and 100 elevation points per request");
    const params = new URLSearchParams({
      latitude: points.map(point => point.lat.toFixed(5)).join(","),
      longitude: points.map(point => point.lon.toFixed(5)).join(",")
    });
    const url = "https://api.open-meteo.com/v1/elevation?" + params.toString();
    let lastError = null;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const response = await fetch(url, { headers: { Accept: "application/json" }, cache:"no-store", signal: AbortSignal.timeout(requestTimeout) });
        if (!response.ok) throw new Error("Open-Meteo elevation API HTTP " + response.status);
        const payload = await response.json();
        const values = Array.isArray(payload.elevation) ? payload.elevation.map(Number) : [];
        if (values.length !== points.length || values.some(value => !Number.isFinite(value))) {
          throw new Error("Open-Meteo returned incomplete Copernicus GLO-90 samples");
        }
        writeElevationCache(cacheKey, values);
        return values;
      } catch (error) {
        lastError = error;
        if (attempt < maxAttempts - 1 && /timeout|network|fetch|HTTP 429|HTTP 5/i.test(error.message)) {
          await wait(/HTTP 429/i.test(error.message) ? Math.min(8000 * Math.pow(2, attempt), 30000) : Math.min(2000 * Math.pow(2, attempt), 12000));
          continue;
        }
        break;
      }
    }
    const stale = readElevationCache(cacheKey);
    if (stale && stale.length === points.length) return stale;
    throw new Error((lastError?.message || "Open-Meteo elevation service unavailable") + ". No cached Copernicus GLO-90 sample is available yet; try again later.");
  }
  async function fetchElevationSamples(points, batchSize = 100, cacheScope = "grid", options = {}) {
    const batches = [];
    for (let offset = 0; offset < points.length; offset += batchSize) {
      const batch = points.slice(offset, offset + batchSize);
      const key = cacheScope + ":" + batch.map(point => point.lat.toFixed(4) + "," + point.lon.toFixed(4)).join("|");
      batches.push({ batch, key });
    }
    const results = new Array(points.length);
    const concurrency = 1; // Open-Meteo rate-limits bursts; serialize all elevation batches.
    for (let offset = 0; offset < batches.length; offset += concurrency) {
      const group = batches.slice(offset, offset + concurrency);
      if (offset > 0) await wait(1200);
      const values = await Promise.all(group.map(item => fetchElevationBatch(item.batch, item.key, options)));
      values.forEach((batchValues, index) => {
        const resultOffset = (offset + index) * batchSize;
        batchValues.forEach((value, valueIndex) => { results[resultOffset + valueIndex] = value; });
      });
    }
    return results;
  }
  function initMap(){
    const root=$("country-map");
    if(!root || !window.L){if($("country-map-status")) $("country-map-status").textContent="MAP LIBRARY UNAVAILABLE";return;}
    map=L.map(root,{preferCanvas:true,scrollWheelZoom:true,worldCopyJump:false,zoomControl:true,maxBounds:COUNTRY_BOUNDS,maxBoundsViscosity:.85});
    const topo=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",{maxZoom:18,attribution:"Basemap © Esri and contributors"});
    const imagery=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:18,attribution:"Imagery © Esri, Maxar and contributors"});
    map.createPane("raster-overlay"); map.getPane("raster-overlay").style.zIndex = 410;
    map.createPane("vector-overlay"); map.getPane("vector-overlay").style.zIndex = 430;
    topo.addTo(map); map.fitBounds(COUNTRY_BOUNDS,{padding:[12,12]});
    L.circleMarker([40.25258,58.43933],{radius:6,color:"#172019",weight:2,fillColor:"#d9a441",fillOpacity:1}).bindTooltip("Darvaza Gas Crater · observatory AOI").addTo(map);
    if($("country-map-status")) $("country-map-status").textContent="TURKMENISTAN · INTERACTIVE";
    if($("country-map-attribution")) $("country-map-attribution").textContent="BASEMAP © ESRI · CRATER AOI";
    document.querySelectorAll("[data-basemap]").forEach(button=>button.addEventListener("click",()=>{
      const sat=button.dataset.basemap==="imagery";
      if(sat){if(map.hasLayer(topo))map.removeLayer(topo);imagery.addTo(map);}
      else{if(map.hasLayer(imagery))map.removeLayer(imagery);topo.addTo(map);}
      document.querySelectorAll("[data-basemap]").forEach(item=>{const selected=item===button;item.classList.toggle("is-active",selected);item.setAttribute("aria-pressed",String(selected));});
    }));
  }
  function geometryIntersectsCountry(feature){
    const coords=[];
    const walk=value=>{
      if(!Array.isArray(value))return;
      if(value.length>=2 && Number.isFinite(value[0]) && Number.isFinite(value[1])){coords.push(value);return;}
      value.forEach(walk);
    };
    walk(feature.geometry?.coordinates);
    if(!coords.length)return false;
    const longitudes=coords.map(point=>point[0]);
    const latitudes=coords.map(point=>point[1]);
    const west=Math.min(...longitudes),east=Math.max(...longitudes);
    const south=Math.min(...latitudes),north=Math.max(...latitudes);
    // Test the feature envelope, not only its vertices: a long river/fault
    // can cross the country even when every stored vertex is outside it.
    return east>=52 && west<=67.5 && north>=35 && south<=43;
  }
  function makeLayer(record){
    if(!isHttps(record.url)||!map)return null;
    const attribution=esc(record.attribution||record.source||"Data provider");
    if(record.type==="tile")return L.tileLayer(record.url,{maxZoom:record.max_zoom||18,maxNativeZoom:record.max_native_zoom||record.max_zoom||18,opacity:Number.isFinite(record.opacity)?record.opacity:0.82,pane:"raster-overlay",updateWhenIdle:true,keepBuffer:2,attribution});
    if(record.type==="arcgis-export"){
      const base=record.url.replace(/\/+$/,"");
      const ArcGISExportLayer=L.TileLayer.extend({
        getTileUrl(coords){
          const bounds=this._tileCoordsToBounds(coords);
          const crs=this._map.options.crs;
          const southWest=crs.project(bounds.getSouthWest());
          const northEast=crs.project(bounds.getNorthEast());
          const params=new URLSearchParams({
            bbox:[southWest.x,southWest.y,northEast.x,northEast.y].map(value=>value.toFixed(2)).join(","),
            bboxSR:"3857",imageSR:"3857",size:"256,256",format:"png32",
            transparent:"true",layers:"show:"+record.layers,f:"image"
          });
          return base+"/export?"+params.toString();
        }
      });
      return new ArcGISExportLayer(base,{tileSize:256,maxZoom:18,opacity:Number.isFinite(record.opacity)?record.opacity:.76,pane:"raster-overlay",updateWhenIdle:true,keepBuffer:2,attribution});
    }
    if(record.type==="wms"){
      const wmsOptions={
        layers:record.layers,
        format:"image/png",
        transparent:true,
        version:record.version||"1.1.1",
        opacity:Number.isFinite(record.opacity)?record.opacity:.78,
        pane:"raster-overlay",
        maxNativeZoom:record.max_native_zoom||undefined,
        attribution
      };
      // Never serialize an undefined TIME dimension (which becomes the literal
      // time=undefined and causes otherwise valid WMS requests to fail).
      // NASA GIBS explicitly supports TIME=default; other WMS services should
      // omit TIME unless the catalogue supplies a real ISO date.
      if(/^\d{4}-\d{2}-\d{2}$/.test(record.time||""))wmsOptions.time=record.time;
      else if(record.time==="default"&&/gibs\.earthdata\.nasa\.gov/i.test(record.url))wmsOptions.time="default";
      return L.tileLayer.wms(record.url,wmsOptions);
    }
    if(record.type==="manifest")return L.layerGroup();
    if(record.type==="geojson"){
      const layer=L.geoJSON(null,{
        pane:"vector-overlay",
        renderer:L.canvas({padding:0.5,pane:"vector-overlay"}),
        smoothFactor:1.5,
        filter:geometryIntersectsCountry,
        style:feature=>{
          if(feature.properties?.style)return feature.properties.style;
          if(record.id==="rivers")return feature.geometry?.type==="Polygon"
            ?{color:"#247fa8",weight:1.25,opacity:.9,fillColor:"#54b5d7",fillOpacity:.20,lineJoin:"round"}
            :{color:"#176f9d",weight:1.75,opacity:.92,lineCap:"round",lineJoin:"round"};
          if(record.id==="geology")return {color:"#d96858",weight:2.0,opacity:.9,dashArray:"6 5",lineCap:"round"};
          return {color:"#d9a441",weight:1.6,fillOpacity:.08};
        },
        onEachFeature:(feature,item)=>{
          const p=feature.properties||{};
          const name=p.name||p.fault_name||p.fault_id||p.id||"Mapped feature";
          const details=record.id==="rivers"
            ?[p.waterway||p.natural||p.landuse,p.source||"OpenStreetMap contributors"].filter(Boolean).join(" · ")
            :[p.fault_type||p.activity||p.slip_type,p.slip_rate?("Slip rate: "+p.slip_rate):"",p.source||"GEM Global Active Faults"].filter(Boolean).join(" · ");
          item.bindPopup("<strong>"+esc(name)+"</strong><br>"+esc(details||"Reference feature"));
        }
      });
      loadGeoJsonRecord(record).then(data=>{
        if(data.type!=="FeatureCollection"||!Array.isArray(data.features))throw new Error("Invalid GeoJSON FeatureCollection");
        layer.addData(data);
        const row=document.querySelector('[data-layer-id="'+CSS.escape(record.id)+'"]');
        const featureLabel=(data.metadata?.fallback_source==="OpenStreetMap Overpass"?"LIVE OSM · ":"")+data.features.length+" FEATURES";
        if(row){
          const note=row.querySelector(".layer-status");
          if(note)note.textContent=featureLabel;
          row.dataset.status=record.status||"partial";
        }
        const card=document.querySelector('[data-module-id="'+CSS.escape(record.id)+'"]');
        if(card){card.dataset.status=record.status||"partial";const badge=card.querySelector(".country-module-card-top span");if(badge)badge.textContent=record.status==="partial"?"LIVE MAP · PARTIAL EVIDENCE":featureLabel;}
        renderActiveLegend();
      }).catch(error=>{console.warn("Geographic asset unavailable:",record.id,error);setLayerError(record.id,"DATA LOAD ERROR");});
      return layer;
    }
    return null;
  }
  async function loadGeoJsonRecord(record){
    try{
      const response=await fetch(record.url,{cache:"force-cache"});
      if(!response.ok)throw new Error("GeoJSON HTTP "+response.status);
      return await response.json();
    }catch(primaryError){
      if(record.id!=="rivers")throw primaryError;
      const south=35,west=52,north=43,east=67.5;
      const query='[out:json][timeout:120];(way["waterway"~"^(river|canal|stream|ditch|drain|riverbank)$"]('+south+','+west+','+north+','+east+');way["natural"="water"]('+south+','+west+','+north+','+east+');way["landuse"="reservoir"]('+south+','+west+','+north+','+east+'););out geom;';
      const endpoints=["https://overpass-api.de/api/interpreter","https://overpass.kumi.systems/api/interpreter"];
      let lastError=primaryError;
      for(let attempt=0;attempt<6;attempt++){
        try{
          const endpoint=endpoints[attempt%endpoints.length];
          const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:"data="+encodeURIComponent(query)});
          if(!response.ok)throw new Error("Overpass HTTP "+response.status);
          const payload=await response.json();
          const features=(payload.elements||[]).flatMap(element=>{
            const points=(element.geometry||[]).filter(p=>Number.isFinite(p.lon)&&Number.isFinite(p.lat)).map(p=>[p.lon,p.lat]);
            if(points.length<2)return [];
            const tags=element.tags||{},closed=points.length>=4&&points[0][0]===points[points.length-1][0]&&points[0][1]===points[points.length-1][1];
            const area=closed&&(tags.natural==="water"||tags.landuse==="reservoir"||tags.waterway==="riverbank");
            return [{type:"Feature",id:"way/"+element.id,properties:{name:tags.name||null,waterway:tags.waterway||null,natural:tags.natural||null,source:"OpenStreetMap contributors",license:"ODbL"},geometry:area?{type:"Polygon",coordinates:[points]}:{type:"LineString",coordinates:points}}];
          });
          if(!features.length)throw new Error("Overpass returned no usable waterway features");
          return {type:"FeatureCollection",metadata:{fallback_source:"OpenStreetMap Overpass",retrieved_at:new Date().toISOString(),feature_count:features.length,license:"ODbL"},features};
        }catch(error){lastError=error;console.info("OSM fallback attempt "+(attempt+1)+"/6 failed:",error);if(attempt<5)await wait(Math.min(1000*Math.pow(2,attempt),12000));}
      }
      throw lastError;
    }
  }
  function setLayerError(id,label,detail){
    const row=document.querySelector('[data-layer-id="'+CSS.escape(id)+'"]');
    if(row){row.dataset.status="error";const status=row.querySelector(".layer-status");if(status){status.textContent=label;if(detail)status.title=detail;}}
    const card=document.querySelector('[data-module-id="'+CSS.escape(id)+'"]');
    if(card){card.dataset.status="error";const badge=card.querySelector(".country-module-card-top span");if(badge){badge.textContent=label;if(detail)badge.title=detail;}}
  }
  function legendDefinition(record){
    const id=record.id;
    if(id==="topography")return {kind:"relief",description:"Hillshade shows terrain shape using light and shadow. It is not an elevation-value map: dark does not automatically mean low.",keys:[["#d7d7d0","Illuminated slope"],["#555b58","Shadowed slope"]],note:"Use the elevation profile or 3D preview for sampled elevation values in metres."};
    if(id==="rivers")return {kind:"vector",description:"Blue lines are mapped rivers, canals and streams. Blue filled shapes are mapped water bodies or reservoirs. These are not live flow measurements.",keys:[["#46a9d5","River / canal / stream line"],["#46a9d5","Water body / reservoir polygon"]]};
    if(id==="geology")return {kind:"vector",description:"Red dashed lines are fault traces recorded in the GEM global reference database. They are not every fault in Turkmenistan and do not forecast earthquakes.",keys:[["#e07868","Mapped fault trace"]],note:"Select a line to inspect its available attributes."};
    if(id==="geology-lithology")return {kind:"generic",description:"Macrostrat Carto is a pre-rendered global geological map. Its tile colours show compiled map units, but this tile endpoint does not publish a matching class legend or a single nationwide colour-to-rock key.",keys:[],note:"No colour swatches are shown here because the rendered tile service does not expose a verified class legend. Do not identify a rock type from tile colour alone; source-map units, scale and age vary by location. This is not a hazard map."};
    if(id==="desertification")return {kind:"raster",description:"Green shades represent a stronger MODIS Terra NDVI vegetation signal (generally greener vegetation); low or near-zero values often indicate sparse vegetation or bare ground. This is not a direct desertification measurement.",keys:[["#6f9f62","Higher positive NDVI · greener vegetation"],["#b69a62","Low / near-zero NDVI · sparse cover or bare ground"]],note:"NDVI ranges from −1 to +1. Water, clouds, snow, soil brightness and season affect the signal. Compare matching seasons; a green or brown patch alone does not prove land degradation."};
    if(id==="change-detection")return {kind:"raster",description:"This layer displays MODIS Terra NDVI (vegetation greenness), not a measured change map. Green shades indicate a stronger vegetation signal; they do not show the amount or cause of change.",keys:[["#6f9f62","Higher positive NDVI · greener vegetation"],["#b69a62","Low / near-zero NDVI · sparse cover or bare ground"]],note:"NDVI ranges from −1 to +1. Use the date controls to compare matching seasons. A colour difference alone is not a validated environmental-change measurement."};
    if(id==="climate")return {kind:"raster",description:"NASA GPM IMERG Final daily precipitation-rate WMS. NASA GIBS renders the colour ramp; use the provider legend below. The dated layer represents precipitation rate in mm/h at approximately 0.1° (~11 km), not long-term climate normals or station totals.",keys:[],note:"The colour scale is supplied by NASA GIBS. Do not infer numeric rainfall values from a locally invented swatch or from screen colour alone."};
    if(id==="darvaza")return {kind:"vector",description:"Published Darvaza manifest observation footprints and points plotted only where geographic metadata is supplied by the source dataset.",keys:[["#d9a441","Published observation footprint / point"]],note:"Missing coordinates remain unmapped; this layer does not imply nationwide coverage."};
    if(id==="temperature")return {kind:"raster",description:"NASA MODIS Terra daily daytime land-surface temperature WMS. NASA GIBS renders the colour ramp; use the provider legend below for values. It is approximately 1 km and is not air temperature, crater-fire temperature or a 30 m measurement.",keys:[],note:"The colour scale is supplied by NASA GIBS. Do not infer numeric temperatures from a locally invented swatch or from screen colour alone."};
    if(id==="land-cover")return {kind:"raster",description:"ESA WorldCover 2021 v200 assigns each 10 m pixel to a land-cover class. Green shades are vegetation classes, not a single measure of vegetation health; other colours identify cropland, built-up land, bare ground and water.",keys:[["#006400","Tree cover"],["#ffbb22","Shrubland"],["#ffff4c","Grassland"],["#f096ff","Cropland"],["#fa0000","Built-up"],["#b4b4b4","Bare / sparse vegetation"],["#0064c8","Permanent water"]],note:"These are ESA WorldCover class colours. This is the 2021 reference map, not live land cover; consult the complete ESA legend for all classes."};
    if(id==="water-occurrence-jrc"||id==="caspian-water-occurrence-jrc")return {kind:"raster",description:"JRC Global Surface Water v1.5 maps historical Landsat-derived surface-water occurrence during 1984–2024. It is not a current water level or groundwater map.",keys:[],note:"The rendered tile endpoint does not expose a verified matching colour legend, so no colour swatch is invented here. The tile colours represent historical occurrence classes; do not infer exact percentages from screen colour alone. Along the Caspian coast this is historical water context, not a dated shoreline-retreat measurement."};
    if(id==="water"||id==="caspian-coast")return {kind:"raster",description:"JRC Global Surface Water v1.5 shows Landsat-derived historical surface-water occurrence from 1984–2024 at 30 m. It is not a current water level or a dated shoreline survey.",keys:[],note:"No local colour swatch is shown because the tile endpoint does not expose a verified matching class legend. This is historical frequency context, not groundwater depth, river discharge, current water level or a measured annual shoreline-retreat series."};
    if(id==="water-groundwater-resources")return {kind:"generic",description:"WHYMAP Groundwater layer 5 is rendered as polygons by the BGR / UNESCO ArcGIS service. Its actual class symbols and colours must come from that service's layer-5 legend, not locally guessed swatches.",keys:[],note:"The provider legend below is fetched from the same ArcGIS MapServer layer that draws the map. These are regional hydrogeological classes, not measurements of local groundwater depth, well level, salinity or current recharge."};
    return {kind:"generic",description:record.display_note||record.summary||"Reference map layer.",keys:[],note:"Read the source metadata before interpreting this layer."};
  }
  function sourceLegendUrl(record){
    if(record.type!=="wms"||!record.layers)return null;
    const url=new URL(record.url);
    url.searchParams.set("SERVICE","WMS");
    url.searchParams.set("REQUEST","GetCapabilities");
    url.searchParams.set("VERSION",record.version||"1.3.0");
    return url.href;
  }
  async function resolveProviderLegendUrl(record){
    try{
      const response=await fetch(sourceLegendUrl(record),{cache:"force-cache",signal:AbortSignal.timeout(15000)});
      if(!response.ok)throw new Error("WMS capabilities HTTP "+response.status);
      const xml=new DOMParser().parseFromString(await response.text(),"application/xml");
      if(xml.querySelector("parsererror"))throw new Error("WMS capabilities XML could not be parsed");
      const layers=Array.from(xml.getElementsByTagNameNS("*","Layer"));
      const target=layers.find(layer=>Array.from(layer.children).some(child=>child.localName==="Name"&&child.textContent.trim()===record.layers));
      const styles=target?Array.from(target.children).filter(child=>child.localName==="Style"):[];
      for(const style of styles){
        const legend=Array.from(style.getElementsByTagNameNS("*","LegendURL"))[0];
        const resource=legend&&Array.from(legend.getElementsByTagNameNS("*","OnlineResource"))[0];
        const href=resource&&(resource.getAttributeNS("http://www.w3.org/1999/xlink","href")||resource.getAttribute("xlink:href")||resource.getAttribute("href"));
        if(href)return new URL(href,record.url).href;
      }
    }catch(error){console.info("Provider WMS legend metadata unavailable for "+record.id,error);}
    const fallback=new URL(record.url);
    fallback.searchParams.set("SERVICE","WMS");
    fallback.searchParams.set("REQUEST","GetLegendGraphic");
    fallback.searchParams.set("VERSION","1.1.1");
    fallback.searchParams.set("FORMAT","image/png");
    fallback.searchParams.set("STYLE","default");
    fallback.searchParams.set("LAYER",record.layers);
    return fallback.href;
  }
  function providerLegendUrl(record){
    if(!providerLegendCache.has(record.id))providerLegendCache.set(record.id,resolveProviderLegendUrl(record));
    return providerLegendCache.get(record.id);
  }
  async function renderArcgisProviderLegend(record,slot){
    const base=record.url.replace(/\/+$/,"");
    const response=await fetch(base+"/legend?f=pjson",{cache:"force-cache",signal:AbortSignal.timeout(15000)});
    if(!response.ok)throw new Error("ArcGIS legend HTTP "+response.status);
    const payload=await response.json();
    if(payload.error)throw new Error(payload.error.message||"ArcGIS legend service error");
    const layer=(payload.layers||[]).find(item=>String(item.layerId)===String(record.layers));
    if(!layer||!Array.isArray(layer.legend)||!layer.legend.length)throw new Error("No class legend published for ArcGIS layer "+record.layers);
    const fragment=document.createDocumentFragment();
    for(const entry of layer.legend){
      const row=document.createElement("div");
      row.className="active-legend-key provider-legend-key";
      if(entry.imageData){
        const image=document.createElement("img");
        image.alt=entry.label||"Provider map symbol";
        image.src="data:"+(entry.contentType||"image/png")+";base64,"+entry.imageData;
        image.style.width="28px";image.style.height="22px";image.style.objectFit="contain";image.style.flex="0 0 28px";
        row.appendChild(image);
      }
      const label=document.createElement("span");
      label.textContent=entry.label||((entry.values||[]).join(", "))||"Unlabelled provider class";
      row.appendChild(label);
      fragment.appendChild(row);
    }
    slot.replaceChildren(fragment);
  }
  function renderActiveLegend(){
    const root=$("country-active-legend");if(!root)return;
    const active=layerRecords.filter(record=>{const layer=activeLayers.get(record.id);return layer&&map?.hasLayer(layer);});
    if(!active.length){root.innerHTML='<div class="active-legend-empty">Select a layer above to see what its lines, shapes and colours mean.</div>';return;}
    root.innerHTML='<div class="active-legend-heading"><strong>MAP LEGEND · WHAT YOU ARE SEEING</strong><span>'+active.length+' ACTIVE '+(active.length===1?"LAYER":"LAYERS")+'</span></div>'+active.map(record=>{
      const definition=legendDefinition(record);
      const symbols=definition.keys.map(([color,label],index)=>{
        const shape=record.id==="rivers"?(index===0?"water-line":"water-area"):record.id==="geology"?"fault-line":record.id==="darvaza"?"point-swatch":definition.kind==="relief"?"relief-swatch":"raster-swatch";
        return '<div class="active-legend-key"><span class="legend-symbol '+shape+'" style="--legend-color:'+color+'"></span><span>'+esc(label)+'</span></div>';
      }).join("");
      const providerLegend=record.type==="wms"?'<div class="provider-legend" data-provider-legend="'+esc(record.id)+'"><small>Loading provider colour legend…</small></div>':"";
      const arcgisLegend=record.type==="arcgis-export"?'<div class="provider-legend" data-arcgis-legend="'+esc(record.id)+'"><small>Loading actual provider class symbols…</small></div><a class="source-legend-link" href="'+esc(record.url.replace(/\/$/,"")+'/legend?f=pjson')+'" target="_blank" rel="noopener noreferrer">OPEN PROVIDER LEGEND ↗</a>':"";
      const sourceUrl=sourceLegendUrl(record);
      const capabilitiesLink=sourceUrl?'<a class="source-legend-link" href="'+esc(sourceUrl)+'" target="_blank" rel="noopener noreferrer">OPEN WMS CAPABILITIES ↗</a>':"";
      return '<article class="active-legend-item"><div class="active-legend-title">'+esc(record.name)+'</div><p>'+esc(definition.description)+'</p>'+symbols+(definition.note?'<small>'+esc(definition.note)+'</small>':"")+providerLegend+arcgisLegend+capabilitiesLink+'</article>';
    }).join("");
    root.querySelectorAll("[data-arcgis-legend]").forEach(slot=>{
      const record=layerRecords.find(item=>item.id===slot.dataset.arcgisLegend);
      if(!record)return;
      renderArcgisProviderLegend(record,slot).catch(error=>{
        if(slot.isConnected)slot.textContent="The provider did not return a readable class legend. No local colours or polygon symbols are substituted. "+error.message;
      });
    });
    root.querySelectorAll("[data-provider-legend]").forEach(slot=>{
      const record=layerRecords.find(item=>item.id===slot.dataset.providerLegend);
      if(!record)return;
      providerLegendUrl(record).then(url=>{
        if(!slot.isConnected)return;
        const image=document.createElement("img");
        image.src=url;
        image.alt="NASA GIBS provider colour legend";
        image.style.maxWidth="100%";
        image.style.height="auto";
        image.style.display="block";
        image.addEventListener("error",()=>{
          slot.textContent="Provider legend unavailable. The map uses the provider's own colour rendering; numeric values are not inferred from colours.";
        },{once:true});
        const link=document.createElement("a");
        link.className="source-legend-link";
        link.href=url;
        link.target="_blank";
        link.rel="noopener noreferrer";
        link.textContent="OPEN PROVIDER LEGEND ↗";
        slot.replaceChildren(image,link);
      }).catch(()=>{
        if(slot.isConnected)slot.textContent="Provider legend unavailable. The map uses the provider's own colour rendering; numeric values are not inferred from colours.";
      });
    });
  }
  function monitorTileLayer(id,layer,record){
    if(monitoredTileLayers.has(layer)||!layer.on)return;
    monitoredTileLayers.add(layer);
    let loaded=0,errors=0,settled=false,fallbackApplied=false;
    const update=(state,label,detail)=>{
      const row=document.querySelector('[data-layer-id="'+CSS.escape(id)+'"]');
      const card=document.querySelector('[data-module-id="'+CSS.escape(id)+'"]');
      if(row){row.dataset.status=state;const status=row.querySelector(".layer-status");if(status){status.textContent=label;if(detail)status.title=detail;}}
      if(card){card.dataset.status=state;const badge=card.querySelector(".country-module-card-top span");if(badge){badge.textContent=label;if(detail)badge.title=detail;}}
    };
    const noResponseTimer=window.setTimeout(()=>{
      if(loaded===0&&errors===0)update("error","SERVICE ERROR · NO TILES","No tile response within 15 seconds.");
    },15000);
    layer.on("tileloadstart",()=>{if(!settled&&loaded===0)update("loading","LOADING MAP TILES…");});
    layer.on("tileload",()=>{
      loaded++;
      settled=true;
      window.clearTimeout(noResponseTimer);
      const evidencePartial=record.status==="partial";
      update(errors||evidencePartial?"partial":"available",errors
        ?"PARTIAL TILE COVERAGE"
        :evidencePartial?"LIVE MAP · PARTIAL EVIDENCE":"LIVE MAP LAYER",loaded+" map tiles loaded");
    });
    layer.on("tileerror",event=>{
      errors++;
      const failedUrl=event?.tile?.src||"tile URL unavailable";
      console.warn("MAP TILE REQUEST FAILED | "+id+" | "+failedUrl);
      window.setTimeout(()=>{
        if(loaded===0&&errors>=3){
          window.clearTimeout(noResponseTimer);
          const fallbackId=id==="water"?"water-occurrence-jrc":id==="caspian-coast"?"caspian-water-occurrence-jrc":null;
          const fallbackRecord=fallbackId&&layerRecords.find(item=>item.id===fallbackId);
          const fallbackLayer=!fallbackApplied&&fallbackRecord&&makeLayer(fallbackRecord);
          if(fallbackLayer){
            fallbackApplied=true;
            if(map.hasLayer(layer))map.removeLayer(layer);
            activeLayers.set(id,fallbackLayer);
            update("loading","JRC HISTORICAL WATER FALLBACK","DLR SWIM did not return map tiles; showing JRC Global Surface Water occurrence (1984–2024). This is historical water frequency, not a current water level or shoreline survey.");
            monitorTileLayer(id,fallbackLayer,fallbackRecord);
            fallbackLayer.addTo(map);
            renderActiveLegend();
            return;
          }
          update("error","SERVICE ERROR · NO TILES","No tiles loaded. Failed request: "+failedUrl);
        } else if(loaded>0&&errors>0) {
          update("partial","PARTIAL TILE COVERAGE",loaded+" map tiles loaded; some tile requests failed. Latest failed request: "+failedUrl);
        }
      },2500);
    });
  }
  function renderModules(records){
    const list=$("country-layer-list"),cards=$("country-module-grid");
    if(!list||!cards)return;
    const merged=MODULES.map(base=>{
      const remote=records.find(item=>item.id===base.id)||{};
      const remoteLayers=Array.isArray(remote.additional_layers)?remote.additional_layers:[];
      const fallbackLayers=FALLBACK_ADDITIONAL_LAYERS.filter(layer=>layer.parentModuleId===base.id);
      const remoteIds=new Set(remoteLayers.map(layer=>layer.id));
      return {...base,...remote,additional_layers:[...remoteLayers,...fallbackLayers.filter(layer=>!remoteIds.has(layer.id))],plain:base.plain,action:base.action,actionLabel:base.actionLabel,status:remote.status||"planned"};
    });
    const additionalLayers=merged.flatMap(module=>(Array.isArray(module.additional_layers)?module.additional_layers:[]).map(layer=>({...layer,parentModuleId:module.id,status:layer.status||module.status})));
    layerRecords=[...merged,...additionalLayers];
    list.innerHTML=layerRecords.map(item=>{
      const hasLayer=["available","partial"].includes(item.status)&&isHttps(item.url)&&["tile","wms","arcgis-export","geojson","manifest"].includes(item.type);
      const timeControl=item.time_enabled?'<input class="layer-date" type="date" data-layer-date="'+esc(item.id)+'" aria-label="Select imagery date">':"";
      return '<div class="country-layer-row" data-layer-id="'+esc(item.id)+'" data-status="'+esc(item.status)+'"><label class="layer-check-wrap"><input type="checkbox" data-layer-toggle="'+esc(item.id)+'" aria-label="Toggle '+esc(item.name)+' map layer"'+(hasLayer?"":" disabled")+'><span class="layer-checkmark"></span></label><span class="layer-copy"><strong>'+esc(item.name)+'</strong><small>'+esc(item.source||item.attribution||"Source metadata unavailable")+(item.display_note? " · "+esc(item.display_note):"") +'</small>'+timeControl+'</span><span class="layer-status">'+esc(statusLabel(item))+'</span></div>';
    }).join("");
    cards.innerHTML='<div class="country-module-status-note"><strong>HOW TO USE THIS EXPLORER</strong><span>1. Choose a topic or tick its map-layer checkbox.</span><span>2. LIVE MAP means tiles loaded; PARTIAL COVERAGE means some tiles failed; SERVICE ERROR means no map tiles loaded.</span><span>3. INTERACTIVE TOOL opens a separate analysis. REFERENCE DATA is useful context, not a complete national measurement.</span><span>4. Read the active map legend to identify every line, shape and colour.</span></div>'+merged.map(item=>{
      const note=item.display_note||"";
      const sources=(item.datasets||[]).map(dataset=>{
        const fields=[["Provider",dataset.provider],["Spatial resolution",dataset.resolution],["Temporal coverage",dataset.temporal_coverage],["Licence",dataset.license],["Limitations",dataset.limitations]].filter(([,value])=>value);
        return '<article class="module-source-record"><h4>'+(isHttps(dataset.url)?'<a href="'+esc(dataset.url)+'" target="_blank" rel="noopener noreferrer">'+esc(dataset.name)+' ↗</a>':esc(dataset.name))+'</h4><dl>'+fields.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+esc(value)+'</dd></div>').join("")+'</dl></article>';
      }).join("");
      const serviceMeta=[item.type?'<span><strong>Layer type</strong> '+esc(item.type.toUpperCase())+'</span>':"",item.attribution?'<span><strong>Source attribution</strong> '+esc(item.attribution)+'</span>':""].filter(Boolean).join("");
      return '<article class="country-module-card" data-module-id="'+esc(item.id)+'" data-status="'+esc(item.status)+'"><div class="country-module-card-top"><span>'+esc(statusLabel(item))+'</span><i class="ph ph-globe"></i></div><h3>'+esc(item.name)+'</h3><p class="module-plain-summary">'+esc(item.plain)+'</p><button class="module-action" type="button" data-module-action="'+esc(item.id)+'">'+esc(item.actionLabel)+'</button><details class="module-evidence"><summary>Evidence, method & limitations</summary><p class="module-evidence-note">'+esc(note||item.summary)+'</p><div class="module-service-meta">'+serviceMeta+'</div><div class="module-source-list">'+sources+'</div></details></article>';
    }).join("");
    list.querySelectorAll("[data-layer-toggle]").forEach(input=>input.addEventListener("change",()=>toggleLayer(input.dataset.layerToggle,input.checked)));
    list.querySelectorAll("[data-layer-date]").forEach(input=>input.addEventListener("change",()=>{
      const record=layerRecords.find(item=>item.id===input.dataset.layerDate);
      if(!record||!input.value)return;
      record.time=input.value;
      const layer=activeLayers.get(record.id);
      if(layer&&layer.setParams)layer.setParams({time:input.value});
    }));
    cards.querySelectorAll("[data-module-action]").forEach(button=>button.addEventListener("click",()=>runModuleAction(button.dataset.moduleAction,button)));
    document.querySelectorAll("[data-demo-action]").forEach(button=>button.addEventListener("click",()=>{if(button.dataset.demoAction==="climate"&&$("climate-location"))$("climate-location").value="all";cards.querySelector('[data-module-action="'+CSS.escape(button.dataset.demoAction)+'"]')?.click();}));
    renderInteractiveTools();
  }
  function runModuleAction(id,button){
    const record=layerRecords.find(item=>item.id===id);if(!record)return;
    if(record.action==="terrain"){ $("load-terrain-mesh")?.click(); $("national-data-tools")?.scrollIntoView({behavior:"smooth",block:"start"});return; }
    if(record.action==="climate"){ const checkbox=document.querySelector('[data-layer-toggle="' + CSS.escape(id) + '"]'); if(checkbox && !checkbox.checked){ checkbox.checked=true; checkbox.dispatchEvent(new Event("change",{bubbles:true})); } $("load-climate-series")?.click(); $("national-data-tools")?.scrollIntoView({behavior:"smooth",block:"start"});return; }
    if(record.action==="compare"){ $("load-ndvi-comparison")?.click(); $("national-data-tools")?.scrollIntoView({behavior:"smooth",block:"start"});return; }
    if(record.action==="analysis"){ $("analysis")?.scrollIntoView({behavior:"smooth",block:"start"});return; }
    const checkbox=document.querySelector('[data-layer-toggle="'+CSS.escape(id)+'"]');
    if(!checkbox||checkbox.disabled){button.textContent="LAYER NOT AVAILABLE";button.disabled=true;return;}
    checkbox.checked=!checkbox.checked;checkbox.dispatchEvent(new Event("change",{bubbles:true}));
    button.textContent=checkbox.checked?"HIDE LAYER":record.actionLabel;
  }
  function observationPoint(observation) {
    const location = observation.location || observation.center || observation.coordinates;
    if (location && Number.isFinite(Number(location.lat)) && Number.isFinite(Number(location.lon ?? location.lng))) {
      return [Number(location.lat), Number(location.lon ?? location.lng)];
    }
    if (Number.isFinite(Number(observation.latitude)) && Number.isFinite(Number(observation.longitude ?? observation.lon))) {
      return [Number(observation.latitude), Number(observation.longitude ?? observation.lon)];
    }
    const geometry = observation.geometry;
    if (geometry?.type === "Point" && Array.isArray(geometry.coordinates)) {
      return [Number(geometry.coordinates[1]), Number(geometry.coordinates[0])];
    }
    return null;
  }
  function observationGeometry(observation) {
    const candidate = observation.geometry?.type === "Feature" ? observation.geometry.geometry : observation.geometry;
    if (!candidate || !["Point","MultiPoint","LineString","MultiLineString","Polygon","MultiPolygon"].includes(candidate.type) ||
        !Array.isArray(candidate.coordinates) || !candidate.coordinates.length) return null;
    return candidate;
  }
  function observationBounds(observation) {
    const bbox = observation.bbox || observation.bounds || observation.extent;
    if (Array.isArray(bbox) && bbox.length >= 4 && bbox.slice(0,4).every(value => Number.isFinite(Number(value)))) {
      const [west,south,east,north] = bbox.slice(0,4).map(Number);
      if (west < east && south < north) return [[south,west],[north,east]];
    }
    const geometry = observationGeometry(observation);
    if (!geometry || geometry.type === "Point") return null;
    const coordinates = [];
    const walk = value => {
      if (!Array.isArray(value)) return;
      if (value.length >= 2 && Number.isFinite(Number(value[0])) && Number.isFinite(Number(value[1]))) {
        coordinates.push([Number(value[0]),Number(value[1])]);
        return;
      }
      value.forEach(walk);
    };
    walk(geometry.coordinates);
    if (!coordinates.length) return null;
    const west = Math.min(...coordinates.map(point=>point[0]));
    const east = Math.max(...coordinates.map(point=>point[0]));
    const south = Math.min(...coordinates.map(point=>point[1]));
    const north = Math.max(...coordinates.map(point=>point[1]));
    return west < east && south < north ? [[south,west],[north,east]] : null;
  }
  async function hydrateManifestLayer(id, layer, record) {
    try {
      let manifest = null, lastManifestError = null;
      const manifestUrls = ["./manifest-live.json", record.url].filter((url,index,array)=>url&&array.indexOf(url)===index);
      for (const url of manifestUrls) {
        try {
          const response = await fetch(url, {cache:"no-store", signal:AbortSignal.timeout(15000)});
          if (!response.ok) throw new Error("Published manifest HTTP " + response.status);
          const candidate = await response.json();
          if (candidate.schema_version !== "1.0.0" || !Array.isArray(candidate.observations)) throw new Error("Unsupported published manifest schema");
          manifest = candidate;
          break;
        } catch (error) { lastManifestError = error; }
      }
      if (!manifest) throw lastManifestError || new Error("Published manifest is unavailable");
      const observations = Array.isArray(manifest.observations) ? manifest.observations : [];
      const aoi = manifest.aoi || {};
      const aoiBbox = Array.isArray(aoi.bbox) && aoi.bbox.length === 4 && aoi.bbox.every(value => Number.isFinite(Number(value)))
        ? aoi.bbox.map(Number) : null;
      if (!aoiBbox || aoiBbox[0] >= aoiBbox[2] || aoiBbox[1] >= aoiBbox[3]) {
        throw new Error("Published manifest has no valid EPSG:4326 AOI bounding box");
      }
      const [west,south,east,north] = aoiBbox;
      const aoiName = String(aoi.name || "Published dataset AOI");
      L.rectangle([[south,west],[north,east]], {color:"#d9a441", weight:2, fill:false})
        .bindPopup("<strong>"+esc(aoiName)+"</strong><br>"+esc(String(manifest.schema_version))+" manifest AOI · EPSG:4326<br>"+observations.length+" indexed observations; scene footprints are only shown when supplied by the manifest")
        .addTo(layer);
      const aoiCenter = aoi.center && Number.isFinite(Number(aoi.center.lat)) && Number.isFinite(Number(aoi.center.lon))
        ? [Number(aoi.center.lat),Number(aoi.center.lon)] : [(south+north)/2,(west+east)/2];
      L.circleMarker(aoiCenter, {radius:5, color:"#172019", weight:1.5, fillColor:"#f0c66b", fillOpacity:.95})
        .bindPopup("<strong>"+esc(aoiName)+"</strong><br>Published manifest centre · "+esc(String(aoi.crs || "EPSG:4326")))
        .addTo(layer);
      let mappedObservations = 0;
      observations.forEach(observation => {
        const point = observationPoint(observation);
        const geometry = observationGeometry(observation);
        const bounds = observationBounds(observation);
        const label = String(observation.scene_id || observation.id || "Published observation");
        const date = String(observation.acquired_at || observation.date || "Date not supplied");
        if (geometry && geometry.type !== "Point") {
          L.geoJSON({type:"Feature",properties:{},geometry}, {
            style:{color:"#d9a441",weight:1.15,opacity:.82,fillColor:"#d9a441",fillOpacity:.035}
          }).bindPopup("<strong>"+esc(label)+"</strong><br>"+esc(date)+"<br>Published STAC scene geometry")
            .addTo(layer);
          mappedObservations++;
        } else if (bounds) {
          L.rectangle(bounds, {color:"#d9a441", weight:1.2, fill:false})
            .bindPopup("<strong>"+esc(label)+"</strong><br>"+esc(date)+"<br>STAC bounding box · approximate scene extent")
            .addTo(layer);
          mappedObservations++;
        } else if (point && point.every(Number.isFinite)) {
          L.circleMarker(point, {radius:4, color:"#d9a441", weight:1.5, fillColor:"#f0c66b", fillOpacity:.85})
            .bindPopup("<strong>"+esc(label)+"</strong><br>"+esc(date)+"<br>Published observation location")
            .addTo(layer);
          mappedObservations++;
        }
      });
      const row=document.querySelector('[data-layer-id="'+CSS.escape(id)+'"]');
      const card=document.querySelector('[data-module-id="'+CSS.escape(id)+'"]');
      const detail=observations.length+" indexed observations · "+mappedObservations+" with per-observation geometry or bounding extent · published crater AOI shown; records without scene geometry remain unmapped";
      const label=mappedObservations?"PUBLISHED DATASET":"PUBLISHED AOI · NO SCENE FOOTPRINTS";
      [row,card].forEach(root=>{
        if(!root)return;
        root.dataset.status="available";
        const status=root.querySelector(".layer-status")||root.querySelector(".country-module-card-top span");
        if(status){status.textContent=label;status.title=detail;}
      });
      renderActiveLegend();
    } catch (error) {
      console.warn("PUBLISHED MANIFEST MAP FAILED | "+id+" | "+error.message);
      setLayerError(id,"DATA FEED ERROR",error.message);
    }
  }
  function toggleLayer(id,enabled){
    const record=layerRecords.find(item=>item.id===id);
    const row=document.querySelector('[data-layer-id="'+CSS.escape(id)+'"]');
    const checkbox=document.querySelector('[data-layer-toggle="'+CSS.escape(id)+'"]');
    const action=document.querySelector('[data-module-action="'+CSS.escape(id)+'"]');
    if(!record||!map){if(checkbox)checkbox.checked=false;return;}
    if(enabled){
      let layer=activeLayers.get(id);
      if(!layer){layer=makeLayer(record);if(layer)activeLayers.set(id,layer);}
      if(!layer){
        if(checkbox)checkbox.checked=false;
        setLayerError(id,"LAYER CONFIGURATION ERROR");
        if(action)action.textContent=record.actionLabel;
        renderActiveLegend();
        return;
      }
      if(record.type==="tile"||record.type==="wms"||record.type==="arcgis-export")monitorTileLayer(id,layer,record);
      if(record.type==="manifest")hydrateManifestLayer(id,layer,record);
      layer.addTo(map);
      if(action)action.textContent="HIDE LAYER";
    }else{
      const layer=activeLayers.get(id);
      if(layer&&map.hasLayer(layer))map.removeLayer(layer);
      if(action)action.textContent=record.actionLabel;
    }
    if(row&&row.dataset.status!=="error"&&row.dataset.status!=="loading"){
      const status=row.querySelector(".layer-status");
      if(status)status.textContent=statusLabel(record);
    }
    renderActiveLegend();
  }
  function svgLine(values,width=720,height=180,pad=28){
    const nums=values.filter(Number.isFinite);if(nums.length<2)return "";
    const min=Math.min(...nums),max=Math.max(...nums),span=max-min||1;
    return nums.map((v,i)=>((i/(nums.length-1))*(width-2*pad)+pad).toFixed(1)+","+((height-pad)-((v-min)/span)*(height-2*pad)).toFixed(1)).join(" ");
  }
  function renderInteractiveTools(){
    const grid=$("country-module-grid");if(!grid||$("national-data-tools"))return;
    const section=document.createElement("section");section.id="national-data-tools";section.className="national-data-tools";
    section.innerHTML='<article class="national-tool-card"><div class="eyebrow">ELEVATION PROFILE · PUBLISHED DEM SAMPLES</div><h3>West–east terrain transect</h3><p>Sampled elevations along 39.5° N. This is a profile, not a 3D DEM surface.</p><button type="button" id="load-elevation-profile">GENERATE ELEVATION PROFILE</button><div id="elevation-profile-result" class="national-tool-result">Profile not loaded.</div></article><article class="national-tool-card national-terrain-card"><div class="eyebrow">3D TERRAIN · SAMPLED ELEVATION GRID</div><h3>Turkmenistan 3D terrain preview</h3><p>Country-clipped sampled mesh from Copernicus DEM GLO-90 · 90 m. Drag to rotate; this is a national overview, not a full-resolution terrain model.</p><button type="button" id="load-terrain-mesh">BUILD 3D TERRAIN</button><div id="terrain-mesh-result" class="national-tool-result">3D terrain not loaded.</div></article><article class="national-tool-card"><div class="eyebrow">CLIMATE SERIES · ERA5-LAND</div><h3>Turkmenistan city climate series</h3><p>Daily mean 2 m air temperature and precipitation from reanalysis; not station observations.</p><label class="national-tool-select-label" for="climate-location">REFERENCE LOCATION</label><select id="climate-location"><option value="all">Compare all five cities</option><option value="37.9601,58.3261">Ashgabat</option><option value="40.0222,52.9552">Turkmenbashi</option><option value="41.8363,59.9666">Dashoguz</option><option value="37.6000,61.8333">Mary</option><option value="39.0733,63.5786">Turkmenabat</option></select><button type="button" id="load-climate-series">LOAD LAST 12 MONTHS</button><div id="climate-series-result" class="national-tool-result">Climate series not loaded.</div><div class="eyebrow">30-YEAR REFERENCE CLIMATOLOGY · ERA5-LAND</div><p>Compare 1991–2020 monthly temperature and precipitation normals derived from reanalysis. These are not official station normals.</p><button type="button" id="load-climate-normals">LOAD 1991–2020 CLIMATE NORMALS</button><div id="climate-normals-result" class="national-tool-result">Climate normals not loaded.</div></article><article class="national-tool-card national-compare-card"><div class="eyebrow">VISUAL NDVI DATE COMPARISON · NASA MODIS</div><h3>Compare two vegetation observations</h3><p>Choose season-matched dates to inspect the 250 m NDVI map side by side. This is a visual comparison, not a pixel-wise validated change product.</p><div class="compare-date-fields"><label for="ndvi-before-date">EARLIER DATE<select id="ndvi-before-date" disabled><option value="">Loading available dates…</option></select></label><label for="ndvi-after-date">LATER DATE<select id="ndvi-after-date" disabled><option value="">Loading available dates…</option></select></label></div><button type="button" id="load-ndvi-comparison">COMPARE DATES</button><div id="ndvi-compare-error" class="national-tool-result"></div><div class="ndvi-compare-grid"><div><strong>EARLIER</strong><div id="ndvi-before-map" class="ndvi-compare-map"></div></div><div><strong>LATER</strong><div id="ndvi-after-map" class="ndvi-compare-map"></div></div></div><small>NASA EOSDIS GIBS · MODIS Terra 8-day NDVI · 250 m · quality/season effects apply</small></article>';
    section.insertAdjacentHTML("beforeend","<article class=\"national-tool-card\"><div class=\"eyebrow\">SEASON-MATCHED VEGETATION SAMPLES · NASA MODIS</div><h3>Summer vegetation sample series</h3><p>Compare mid-July MOD13Q1 250 m samples for five city-centred windows from 2016–2025. Only MODLAND QA-good (00) pixels with VI usefulness 0–1 are retained; this is not a national desertification trend.</p><label class=\"national-tool-select-label\" for=\"vegetation-site\">REFERENCE LOCATION</label><select id=\"vegetation-site\"><option value=\"all\">Compare all five cities</option><option value=\"Ashgabat\">Ashgabat</option><option value=\"Turkmenbashi\">Turkmenbashi</option><option value=\"Dashoguz\">Dashoguz</option><option value=\"Mary\">Mary</option><option value=\"Turkmenabat\">Turkmenabat</option></select><button type=\"button\" id=\"load-vegetation-series\">LOAD 2016–2025 SAMPLES</button><div id=\"vegetation-series-result\" class=\"national-tool-result\">Vegetation sample series not loaded.</div><small>NASA MODIS MOD13Q1 · ORNL DAAC TESViS · 250 m · 16-day composite · strict good-quality pixels only</small></article>");
    grid.insertAdjacentElement("afterend",section);
    $("load-elevation-profile").addEventListener("click",loadElevationProfile);
    $("load-terrain-mesh").addEventListener("click",loadTerrainMesh);
    $("load-climate-series").addEventListener("click",loadClimateSeries);$("load-climate-normals").addEventListener("click",loadClimateNormals);
    $("load-ndvi-comparison").addEventListener("click",loadNdviComparison);
    loadNdviAvailableDates();
    $("load-vegetation-series")?.addEventListener("click",loadVegetationSeries);
    $("vegetation-site")?.addEventListener("change",()=>{if(vegetationData)renderVegetationSeries();});
  }
  let vegetationData=null;
  async function loadVegetationSeries(){
    const root=$("vegetation-series-result"),button=$("load-vegetation-series");
    if(!root||!button)return;
    button.disabled=true;root.textContent="Loading published MODIS sample series…";
    const urls=[
      "https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/geography/assets/modis-vegetation-samples.json?download=true",
    ];
    try{
      let data=null,lastError=null;
      for(const url of urls){
        try{const response=await fetch(url,{cache:"no-store",signal:AbortSignal.timeout(5000)});if(!response.ok)throw new Error("HTTP "+response.status);data=await response.json();break;}
        catch(error){lastError=error;}
      }
      if(!data||!Array.isArray(data.sites)||data.sites.length!==5)throw lastError||new Error("Published sample asset is incomplete");
      vegetationData=data;renderVegetationSeries();
    }catch(error){root.textContent="Vegetation sample series unavailable: "+error.message;}
    finally{button.disabled=false;}
  }
  function renderVegetationSeries(){
    const root=$("vegetation-series-result");if(!root||!vegetationData)return;
    const selected=$("vegetation-site")?.value||"all";
    const sites=selected==="all"?vegetationData.sites:vegetationData.sites.filter(site=>site.name===selected);
    const series=sites.map(site=>({...site,valid:site.samples.filter(sample=>Number.isFinite(sample.mean_ndvi)&&sample.valid_pixel_count>0)})).filter(site=>site.valid.length>=2);
    if(!series.length){root.textContent="Not enough quality-screened samples are available for this location.";return;}
    const values=series.flatMap(site=>site.valid.map(sample=>sample.mean_ndvi));
    const min=Math.min(0,...values),max=Math.max(1,...values),span=max-min||1;
    const x=year=>44+((year-2016)/9)*640;
    const y=value=>210-((value-min)/span)*170;
    const grid=[0,0.25,0.5,0.75,1].map(v=>'<line x1="44" x2="684" y1="'+y(v).toFixed(1)+'" y2="'+y(v).toFixed(1)+'" stroke="currentColor" opacity=".13"/><text x="34" y="'+(y(v)+4).toFixed(1)+'" text-anchor="end">'+v.toFixed(2)+'</text>').join("");
    const dashes=["","7 4","2 4","10 3 2 3","1 4"];
    const lines=series.map((site,index)=>{
      const points=site.valid.map(sample=>x(sample.year).toFixed(1)+","+y(sample.mean_ndvi).toFixed(1)).join(" ");
      return '<polyline points="'+points+'" fill="none" stroke="'+SERIES_COLORS[index%SERIES_COLORS.length]+'" stroke-width="2.2" stroke-dasharray="'+dashes[index%5]+'" vector-effect="non-scaling-stroke"/>';
    }).join("");
    const legend=series.map((site,index)=>'<span><i style="display:inline-block;width:20px;border-top:2px '+(dashes[index%5]?"dashed":"solid")+' '+SERIES_COLORS[index%SERIES_COLORS.length]+';vertical-align:middle;margin-right:6px"></i>'+esc(site.name)+' · '+site.valid.length+' years</span>').join("");
    const validPixels=series.reduce((sum,site)=>sum+site.valid.reduce((n,sample)=>n+sample.valid_pixel_count,0),0);
    root.innerHTML='<div class="tool-stat-row"><strong>'+series.length+' location'+(series.length===1?"":"s")+'</strong><span>'+fmt(validPixels)+' valid pixel-observations</span></div><svg viewBox="0 0 720 250" role="img" aria-label="Season-matched MODIS NDVI samples from 2016 to 2025"><g fill="currentColor" font-size="11">'+grid+'<text x="44" y="236">2016</text><text x="684" y="236" text-anchor="end">2025</text></g>'+lines+'</svg><div class="vegetation-series-legend">'+legend+'</div><p class="analysis-note">Each point is a 4 km × 4 km city-centred subset summary from the available 16-day composite nearest mid-July. NDVI is a vegetation greenness index, not a direct desertification measurement. Five city windows are not a national area-weighted sample.</p><a href="https://modis.ornl.gov/documentation.html" target="_blank" rel="noopener noreferrer">ORNL DAAC TESViS method and API documentation ↗</a>';
  }
  let ndviBeforeMap=null,ndviAfterMap=null,ndviAvailableDates=[];
  const NDVI_GIBS_WMTS="https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/wmts.cgi";
  function expandGibsTimeDomain(domain){
    const dates=[];
    for(const part of String(domain||"").split(",")){
      const bits=part.trim().split("/");
      if(bits.length!==3)continue;
      const start=new Date(bits[0]+"T00:00:00Z"),end=new Date(bits[1]+"T00:00:00Z"),period=bits[2];
      if(!Number.isFinite(start.getTime())||!Number.isFinite(end.getTime())||end<start)continue;
      const match=period.match(/^P(?:(\d+)Y)?(?:(\d+)M)?(?:(\d+)D)?$/);
      if(!match)continue;
      const years=Number(match[1]||0),months=Number(match[2]||0),days=Number(match[3]||0);
      if(!years&&!months&&!days)continue;
      const cursor=new Date(start);
      for(let guard=0;cursor<=end&&guard<2000;guard++){
        dates.push(cursor.toISOString().slice(0,10));
        cursor.setUTCFullYear(cursor.getUTCFullYear()+years);
        cursor.setUTCMonth(cursor.getUTCMonth()+months);
        cursor.setUTCDate(cursor.getUTCDate()+days);
      }
    }
    return [...new Set(dates)].sort();
  }
  async function loadNdviAvailableDates(){
    const before=$("ndvi-before-date"),after=$("ndvi-after-date"),status=$("ndvi-compare-error");
    if(!before||!after)return;
    before.disabled=true;after.disabled=true;
    if(status)status.textContent="Checking NASA GIBS for dates with published MODIS NDVI imagery…";
    const params=new URLSearchParams({SERVICE:"WMTS",REQUEST:"DescribeDomains",VERSION:"1.0.0",LAYER:"MODIS_Terra_NDVI_8Day",TILEMATRIXSET:"250m"});
    try{
      const response=await fetch(NDVI_GIBS_WMTS+"?"+params.toString(),{cache:"no-store",signal:AbortSignal.timeout(20000)});
      if(!response.ok)throw new Error("NASA GIBS returned HTTP "+response.status);
      const xmlText=await response.text();
      const xml=new DOMParser().parseFromString(xmlText,"application/xml");
      if(xml.querySelector("parsererror"))throw new Error("NASA GIBS returned an unreadable date catalogue");
      const domainNodes=[...xml.getElementsByTagName("*")].filter(node=>node.localName==="Domain");
      const domains=domainNodes.map(node=>node.textContent.trim()).filter(Boolean);
      const dates=domains.flatMap(expandGibsTimeDomain);
      if(!dates.length)throw new Error("NASA GIBS did not publish any usable NDVI dates");
      ndviAvailableDates=dates;
      const options=dates.map(date=>'<option value="'+date+'">'+new Date(date+"T00:00:00Z").toLocaleDateString("en-US",{month:"2-digit",day:"2-digit",year:"numeric",timeZone:"UTC"})+'</option>').join("");
      before.innerHTML=options;after.innerHTML=options;
      const latest=dates[dates.length-1],latestDay=new Date(latest+"T00:00:00Z").getUTCDate(),latestMonth=new Date(latest+"T00:00:00Z").getUTCMonth();
      const target=dates.filter(date=>{const d=new Date(date+"T00:00:00Z");return d<new Date(latest+"T00:00:00Z")&&d.getUTCMonth()===latestMonth&&Math.abs(d.getUTCDate()-latestDay)<=16&&new Date(latest+"T00:00:00Z")-d>=300*86400000;}).pop();
      before.value=target||dates[Math.max(0,dates.length-46)];
      after.value=latest;
      before.disabled=dates.length<2;after.disabled=dates.length<2;
      if(status)status.textContent=dates.length+" dates confirmed by NASA GIBS. Only published observation dates are selectable.";
    }catch(error){
      before.innerHTML='<option value="">Available dates could not be loaded</option>';
      after.innerHTML='<option value="">Available dates could not be loaded</option>';
      if(status)status.textContent="NASA GIBS date catalogue unavailable: "+error.message+". The comparison is disabled rather than offering unverified dates.";
    }
  }
  function waitForFirstTile(layer,label){
    return new Promise((resolve,reject)=>{
      let settled=false;
      const finish=(ok,value)=>{if(settled)return;settled=true;clearTimeout(timer);layer.off("tileload",onLoad);layer.off("tileerror",onError);ok?resolve(value):reject(value);};
      const onLoad=()=>finish(true,label+" map tile loaded");
      const onError=()=>{if(layer._tiles&&Object.values(layer._tiles).length&&Object.values(layer._tiles).every(tile=>tile.el&&tile.el.complete&&!tile.el.naturalWidth))finish(false,new Error(label+" NASA NDVI tiles failed to load"));};
      const timer=setTimeout(()=>finish(false,new Error(label+" NASA NDVI tiles timed out")),25000);
      layer.on("tileload",onLoad);layer.on("tileerror",onError);
    });
  }
  async function loadNdviComparison(){
    const before=$("ndvi-before-date")?.value,after=$("ndvi-after-date")?.value,error=$("ndvi-compare-error"),button=$("load-ndvi-comparison");
    if(ndviAvailableDates.length<2){if(error&&!error.textContent.toLowerCase().includes("gibs date catalogue unavailable"))error.textContent="NASA GIBS date catalogue unavailable. The comparison is disabled rather than using unconfirmed dates.";return;}
    if(!before||!after||!ndviAvailableDates.includes(before)||!ndviAvailableDates.includes(after)){if(error)error.textContent="Choose dates from the NASA-confirmed availability lists.";return;}
    if(before>=after){if(error)error.textContent="Choose an earlier observation first, then a later observation.";return;}
    if(button)button.disabled=true;
    if(error)error.textContent="Loading both NASA MODIS NDVI maps…";
    if(ndviBeforeMap){ndviBeforeMap.remove();ndviBeforeMap=null;}
    if(ndviAfterMap){ndviAfterMap.remove();ndviAfterMap=null;}
    const endpoint="https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi";
    const create=(id,date)=>{
      const instance=L.map(id,{zoomControl:true,scrollWheelZoom:false,worldCopyJump:false,maxBounds:COUNTRY_BOUNDS,maxBoundsViscosity:.85});
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",{maxZoom:16,attribution:"Basemap © Esri"}).addTo(instance);
      const ndvi=L.tileLayer.wms(endpoint,{layers:"MODIS_Terra_NDVI_8Day",format:"image/png",transparent:true,version:"1.3.0",time:date,opacity:.88,attribution:"NASA EOSDIS GIBS · MODIS Terra NDVI"});
      const ready=waitForFirstTile(ndvi,id==="ndvi-before-map"?"Earlier":"Later");
      ndvi.addTo(instance);instance.fitBounds(COUNTRY_BOUNDS,{padding:[8,8]});
      return {instance,ndvi,ready};
    };
    try{
      const beforeMap=create("ndvi-before-map",before),afterMap=create("ndvi-after-map",after);
      ndviBeforeMap=beforeMap.instance;ndviAfterMap=afterMap.instance;
      await Promise.all([beforeMap.ready,afterMap.ready]);
      ndviBeforeMap.invalidateSize();ndviAfterMap.invalidateSize();
      if(error)error.textContent="Both NASA NDVI maps loaded successfully. Dates are confirmed observations; match seasons when interpreting vegetation.";
    }catch(err){
      if(ndviBeforeMap){ndviBeforeMap.remove();ndviBeforeMap=null;}
      if(ndviAfterMap){ndviAfterMap.remove();ndviAfterMap=null;}
      if(error)error.textContent="The comparison could not load both maps: "+err.message+". Try another pair of available dates.";
    }finally{if(button)button.disabled=false;}
  }
  async function loadNationalBoundary(){
    const sources=[
      {url:"https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/geography/assets/turkmenistan-adm0.geojson?download=true",label:"geoBoundaries ADM0 administrative reference"},
      {url:"./geography/turkmenistan-boundary.geojson",label:"Natural Earth 1:50m fallback"}
    ];
    let lastError=null;
    for(const source of sources){
      try{
        const response=await fetch(source.url,{cache:"force-cache",signal:AbortSignal.timeout(5000)});
        if(!response.ok)throw new Error("Boundary HTTP "+response.status);
        const feature=await response.json();
        const geometry=feature.type==="Feature"?feature.geometry:feature;
        if(!geometry||!["Polygon","MultiPolygon"].includes(geometry.type))throw new Error("Boundary geometry is not polygonal");
        return {feature,label:source.label};
      }catch(error){lastError=error;}
    }
    throw lastError||new Error("No national boundary source is available");
  }
  async function loadElevationProfile(){
    const output=$("elevation-profile-result"),button=$("load-elevation-profile");if(!output||!button)return;
    button.disabled=true;output.textContent="Requesting elevation samples…";
    try{
      const boundaryResult=await loadNationalBoundary();
      const boundaryFeature=boundaryResult.feature;
      const geometry=boundaryFeature.type==="Feature"?boundaryFeature.geometry:boundaryFeature;
      if(!geometry||!["Polygon","MultiPolygon"].includes(geometry.type))throw new Error("Country boundary geometry is unavailable");
      const pointInRing=(point,ring)=>{
        let inside=false;
        for(let i=0,j=ring.length-1;i<ring.length;j=i++){
          const a=ring[i],b=ring[j];
          if(((a[1]>point[1])!==(b[1]>point[1]))&&(point[0]<(b[0]-a[0])*(point[1]-a[1])/((b[1]-a[1])||1e-12)+a[0]))inside=!inside;
        }
        return inside;
      };
      const polygons=geometry.type==="Polygon"?[geometry.coordinates]:geometry.coordinates;
      const isInsideCountry=(lon,lat)=>polygons.some(rings=>pointInRing([lon,lat],rings[0])&&!rings.slice(1).some(hole=>pointInRing([lon,lat],hole)));
      let samples,values,source,sourceResolution;
      const publishedCache=await loadPublishedElevationCache();
      if(publishedCache?.profile){
        samples=publishedCache.profile.points.map((point,index)=>({
          lon:Number(point.lon),lat:Number(point.lat),elevation:Number(publishedCache.profile.elevations[index])
        })).filter(point=>isInsideCountry(point.lon,point.lat));
        values=samples.map(point=>point.elevation);
        source=publishedCache.source;
        sourceResolution=publishedCache.source_resolution_m;
      }else{
        const candidates=Array.from({length:32},(_,i)=>({lon:52+(15.5*i/31),lat:39.5}));
        samples=candidates.filter(point=>isInsideCountry(point.lon,point.lat));
        values=await fetchElevationSamples(samples,100,"west-east-profile",{maxAttempts:3,requestTimeout:20000,concurrency:1});
        source="Copernicus DEM GLO-90 via Open-Meteo Elevation API";
        sourceResolution=90;
      }
      if(samples.length<2)throw new Error("Fewer than two in-country profile samples were found");
      if(values.length!==samples.length||values.some(value=>!Number.isFinite(value)))throw new Error("Incomplete in-country elevation samples");
      const min=Math.min(...values),max=Math.max(...values),span=max-min||1;
      const minLon=samples[0].lon,maxLon=samples[samples.length-1].lon,lonSpan=maxLon-minLon||1;
      const path=samples.map((point,index)=>{
        const x=28+((point.lon-minLon)/lonSpan)*664,y=136-((values[index]-min)/span)*104;
        return (index===0?"M":"L")+x.toFixed(1)+" "+y.toFixed(1);
      }).join(" ");
      output.innerHTML='<div class="tool-stat-row"><strong>'+min.toFixed(0)+' m</strong><span>MINIMUM</span><strong>'+max.toFixed(0)+' m</strong><span>MAXIMUM</span></div><svg viewBox="0 0 720 180" role="img" aria-label="Elevation profile west to east"><path d="'+path+'" fill="none" stroke="currentColor" stroke-width="3" vector-effect="non-scaling-stroke"/><text x="28" y="168">'+minLon.toFixed(2)+'° E</text><text x="650" y="168">'+maxLon.toFixed(2)+'° E</text></svg><small>'+samples.length+' of 32 candidate positions; only in-country points shown · 39.5° N · '+esc(source)+' · '+esc(String(sourceResolution))+' m nominal DEM resolution</small>';
    }catch(error){output.textContent="Profile unavailable: "+error.message;}
    finally{button.disabled=false;}
  }
  async function loadTerrainMesh(){
    const output=$("terrain-mesh-result"),button=$("load-terrain-mesh");if(!output||!button)return;
    button.disabled=true;output.textContent="Loading the country outline and sampling a 36 × 36 elevation grid…";
    try{
      const boundaryResult=await loadNationalBoundary();
      const boundaryFeature=boundaryResult.feature;
      const geometry=boundaryFeature.type==="Feature"?boundaryFeature.geometry:boundaryFeature;
      if(!geometry||!["Polygon","MultiPolygon"].includes(geometry.type))throw new Error("Country outline geometry is unavailable");
      const pointInRing=(point,ring)=>{
        let inside=false;
        for(let i=0,j=ring.length-1;i<ring.length;j=i++){
          const a=ring[i],b=ring[j];
          if(((a[1]>point[1])!==(b[1]>point[1]))&&(point[0]<(b[0]-a[0])*(point[1]-a[1])/((b[1]-a[1])||1e-12)+a[0]))inside=!inside;
        }
        return inside;
      };
      const polygons=geometry.type==="Polygon"?[geometry.coordinates]:geometry.coordinates;
      const isInsideCountry=(lon,lat)=>polygons.some(rings=>pointInRing([lon,lat],rings[0])&&!rings.slice(1).some(hole=>pointInRing([lon,lat],hole)));
      const side=36;
      let coords=[],values,source,sourceResolution;
      const publishedCache=await loadPublishedElevationCache();
      if(publishedCache?.mesh){
        coords=publishedCache.mesh.points.map(point=>({lat:Number(point.lat),lon:Number(point.lon)}));
        values=publishedCache.mesh.elevations.map(Number);
        source=publishedCache.source;
        sourceResolution=publishedCache.source_resolution_m;
      }else{
        for(let row=0;row<side;row++)for(let col=0;col<side;col++)coords.push({lat:35.14+(7.65*row/(side-1)),lon:52.44+(14.21*col/(side-1))});
        values=await Promise.race([fetchElevationSamples(coords,100,"national-3d-mesh",{maxAttempts:4,requestTimeout:30000,concurrency:1}),wait(150000).then(()=>{throw new Error("Copernicus GLO-90 sampling exceeded the 150-second render budget");})]);
        source="Copernicus DEM GLO-90 via Open-Meteo Elevation API";
        sourceResolution=90;
      }
      if(values.length!==side*side||values.some(value=>!Number.isFinite(value)))throw new Error("Expected 1,296 valid elevation samples");
      const inside=coords.map(p=>isInsideCountry(p.lon,p.lat));
      if(inside.filter(Boolean).length<side*side*.35)throw new Error("Country outline did not overlap the elevation grid as expected");
      const canvas=document.createElement("canvas");canvas.className="terrain-webgl-canvas";canvas.width=1100;canvas.height=650;canvas.setAttribute("aria-label","Interactive shaded three-dimensional terrain model of Turkmenistan");
      output.innerHTML='<div class="terrain-viewer-toolbar"><span>1,296-POINT COUNTRY-MASKED MESH · '+esc(boundaryResult.label.toUpperCase())+' · '+esc(source.toUpperCase())+'</span><button type="button" id="terrain-reset-view">RESET VIEW</button></div>';output.appendChild(canvas);
      const gl=canvas.getContext("webgl",{antialias:true,alpha:false});if(!gl)throw new Error("WebGL is unavailable on this device");
      const vs="attribute vec3 aPosition;attribute vec3 aColor;attribute vec3 aNormal;uniform float uYaw;uniform float uPitch;uniform float uZoom;varying vec3 vColor;varying vec3 vNormal;varying float vHeight;void main(){float cy=cos(uYaw),sy=sin(uYaw),cp=cos(uPitch),sp=sin(uPitch);vec3 p=aPosition;float rx=p.x*cy-p.z*sy;float rz=p.x*sy+p.z*cy;float ry=p.y*cp-rz*sp;float depth=p.y*sp+rz*cp;float perspective=1.0/(1.85+depth*0.34);gl_Position=vec4(rx*1.55*perspective*uZoom,ry*1.38*perspective*uZoom,depth*0.10,1.0);vec3 n=vec3(aNormal.x*cy-aNormal.z*sy,aNormal.y*cp-(aNormal.x*sy+aNormal.z*cy)*sp,aNormal.y*sp+(aNormal.x*sy+aNormal.z*cy)*cp);vNormal=normalize(n);vColor=aColor;vHeight=aPosition.y;}";
      const fs="precision mediump float;varying vec3 vColor;varying vec3 vNormal;varying float vHeight;void main(){vec3 light=normalize(vec3(-0.45,0.82,0.58));float diffuse=max(dot(normalize(vNormal),light),0.0);float shade=0.42+0.68*diffuse;float rim=0.92+0.08*clamp(vHeight+0.2,0.0,1.0);gl_FragColor=vec4(vColor*shade*rim,1.0);}";
      const shader=(type,source)=>{const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh)||"Terrain shader compilation failed");return sh;};
      const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||"Terrain shader link failed");
      const min=Math.min(...values),max=Math.max(...values),span=max-min||1,positions=[],colors=[],normals=[],indices=[];
       const latSpacingKm=111.32*(7.65/(side-1)),slopeSamples=[];
       for(let r=1;r<side-1;r++)for(let c=1;c<side-1;c++){
         const index=r*side+c;
         if(!inside[index]||!inside[index+1]||!inside[index-1]||!inside[index+side]||!inside[index-side])continue;
         const lonSpacingKm=111.32*Math.cos(coords[index].lat*Math.PI/180)*(14.21/(side-1));
         const dzdx=(values[index+1]-values[index-1])/(2*lonSpacingKm*1000);
         const dzdy=(values[index+side]-values[index-side])/(2*latSpacingKm*1000);
         slopeSamples.push(Math.atan(Math.hypot(dzdx,dzdy))*180/Math.PI);
       }
       if(!slopeSamples.length)throw new Error("No in-country slope samples could be calculated");
       const meanSlope=slopeSamples.reduce((sum,value)=>sum+value,0)/slopeSamples.length,maxSlope=Math.max(...slopeSamples);
      const point=(r,c)=>[c/(side-1)*2-1,((values[r*side+c]-min)/span)*1.12-0.18,r/(side-1)*2-1];
      const colorAt=h=>h<.24?[.30+.20*h,.34+.20*h,.22+.08*h]:h<.62?[.36+.22*((h-.24)/.38),.39+.17*((h-.24)/.38),.25+.08*((h-.24)/.38)]:[.58+.22*((h-.62)/.38),.56+.20*((h-.62)/.38),.47+.24*((h-.62)/.38)];
      for(let r=0;r<side;r++)for(let c=0;c<side;c++){
        const p=point(r,c),left=point(r,Math.max(0,c-1)),right=point(r,Math.min(side-1,c+1)),up=point(Math.max(0,r-1),c),down=point(Math.min(side-1,r+1),c);
        const dx=[right[0]-left[0],right[1]-left[1],right[2]-left[2]],dz=[down[0]-up[0],down[1]-up[1],down[2]-up[2]];
        let nx=dx[1]*dz[2]-dx[2]*dz[1],ny=dx[2]*dz[0]-dx[0]*dz[2],nz=dx[0]*dz[1]-dx[1]*dz[0],nl=Math.hypot(nx,ny,nz)||1;if(ny<0){nx=-nx;ny=-ny;nz=-nz;}
        positions.push(...p);colors.push(...colorAt((values[r*side+c]-min)/span));normals.push(nx/nl,ny/nl,nz/nl);
        if(r<side-1&&c<side-1){const a=r*side+c,b=a+side,cellInside=inside[a]&&inside[b]&&inside[a+1]&&inside[b+1]&&isInsideCountry((coords[a].lon+coords[b+1].lon)/2,(coords[a].lat+coords[b+1].lat)/2);if(cellInside)indices.push(a,b,a+1,a+1,b,b+1);}
      }
      gl.useProgram(program);
      const bind=(name,values)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(values),gl.STATIC_DRAW);const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);};
      bind("aPosition",positions);bind("aColor",colors);bind("aNormal",normals);
      const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
      gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.clearColor(.055,.085,.068,1);
      const yawLoc=gl.getUniformLocation(program,"uYaw"),pitchLoc=gl.getUniformLocation(program,"uPitch"),zoomLoc=gl.getUniformLocation(program,"uZoom");
      let yaw=-.62,pitch=.72,zoom=1,dragging=false,lastX=0,lastY=0;
      const draw=()=>{const dpr=Math.min(window.devicePixelRatio||1,2),w=Math.max(1,Math.floor(canvas.clientWidth*dpr)),h=Math.max(1,Math.floor(canvas.clientHeight*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(yawLoc,yaw);gl.uniform1f(pitchLoc,pitch);gl.uniform1f(zoomLoc,zoom);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);};
      canvas.addEventListener("pointerdown",e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
      canvas.addEventListener("pointermove",e=>{if(!dragging)return;yaw+=(e.clientX-lastX)*.006;pitch=Math.max(.12,Math.min(1.35,pitch+(e.clientY-lastY)*.005));lastX=e.clientX;lastY=e.clientY;draw();});
      canvas.addEventListener("pointerup",()=>dragging=false);canvas.addEventListener("pointercancel",()=>dragging=false);
      canvas.addEventListener("wheel",e=>{e.preventDefault();zoom=Math.max(.72,Math.min(1.55,zoom+(e.deltaY<0?.06:-.06)));draw();},{passive:false});
      $("terrain-reset-view").addEventListener("click",()=>{yaw=-.62;pitch=.72;zoom=1;draw();});
      if("ResizeObserver" in window)new ResizeObserver(draw).observe(canvas);draw();
      const stats=document.createElement("small");stats.className="terrain-model-caption";stats.textContent="1,296 elevation samples · "+min.toFixed(0)+"–"+max.toFixed(0)+" m · coarse sampled slope: mean "+meanSlope.toFixed(1)+"°, max "+maxSlope.toFixed(1)+"° · nominal DEM resolution "+sourceResolution+" m; mesh spacing ~24–37 km, not a 90 m slope map · relief exaggerated for visibility · drag to rotate · scroll to zoom · source: "+source+" · outline: "+boundaryResult.label+"; generalised administrative boundary, not legal survey";output.appendChild(stats);
    }catch(error){
      const note=document.createElement("p");note.className="terrain-model-caption";
      note.textContent=error.message.includes("HTTP 429") ? "3D terrain temporarily unavailable: the published DEM cache is not available and Open-Meteo is rate-limiting requests. No terrain is fabricated; retry after the data cache is refreshed." : "3D terrain unavailable: "+error.message;
      output.replaceChildren(note);
    }finally{button.disabled=false;}
  }
  async function loadClimateNormals(){
    const output=$("climate-normals-result"),button=$("load-climate-normals");if(!output||!button)return;
    button.disabled=true;output.textContent="Loading 1991–2020 ERA5-Land reference climatology…";
    const cities=[
      {name:"Ashgabat",coordinates:"37.9601,58.3261"},
      {name:"Turkmenbashi",coordinates:"40.0222,52.9552"},
      {name:"Dashoguz",coordinates:"41.8363,59.9666"},
      {name:"Mary",coordinates:"37.6000,61.8333"},
      {name:"Turkmenabat",coordinates:"39.0733,63.5786"}
    ];
    try{
      const selected=$("climate-location")?.value||cities[0].coordinates;
      const targets=selected==="all"?cities:cities.filter(city=>city.coordinates===selected);
      if(!targets.length)throw new Error("Select a supported city or all five cities");
      output.textContent="Loading 1991–2020 ERA5-Land reference climatology for "+targets.length+" location(s)…";
      const params=new URLSearchParams({
        latitude:targets.map(city=>city.coordinates.split(",")[0]).join(","),
        longitude:targets.map(city=>city.coordinates.split(",")[1]).join(","),
        start_date:"1991-01-01",end_date:"2020-12-31",
        daily:"temperature_2m_mean,precipitation_sum",
        timezone:"Asia/Ashgabat",models:"era5_land"
      });
      const requestUrl="https://archive-api.open-meteo.com/v1/archive?"+params.toString();
      let payload=null,lastRequestError=null;
      for(let attempt=0;attempt<4;attempt++){
        try{
          const response=await fetch(requestUrl,{signal:AbortSignal.timeout(60000),cache:"no-store"});
          if(!response.ok){
            const retryable=response.status===429||response.status>=500;
            if(retryable&&attempt<3){
              const retryAfter=Number(response.headers.get("Retry-After"));
              const delay=Number.isFinite(retryAfter)&&retryAfter>0?Math.min(retryAfter*1000,30000):2000*Math.pow(2,attempt);
              await new Promise(resolve=>window.setTimeout(resolve,delay));
              continue;
            }
            throw new Error("Climate normals API HTTP "+response.status+" for the selected location set");
          }
          payload=await response.json();
          break;
        }catch(error){
          lastRequestError=error;
          if(attempt>=3)throw error;
          await new Promise(resolve=>window.setTimeout(resolve,2000*Math.pow(2,attempt)));
        }
      }
      if(payload===null)throw lastRequestError||new Error("Climate normals API returned no data");
      const records=Array.isArray(payload)?payload:[payload];
      if(records.length!==targets.length||records.some(record=>!record?.daily?.time||!record?.daily?.temperature_2m_mean||!record?.daily?.precipitation_sum)){
        throw new Error("ERA5-Land returned an incomplete multi-location response");
      }
      const series=records.map((data,index)=>{
        const days=data.daily?.time||[],temps=data.daily?.temperature_2m_mean||[],rain=data.daily?.precipitation_sum||[];
        const byYearMonth=new Map(),byYear=new Map();
        temps.forEach((temp,i)=>{
          if(!Number.isFinite(temp)||!days[i])return;
          const year=days[i].slice(0,4),month=Number(days[i].slice(5,7)),ym=year+"-"+String(month).padStart(2,"0");
          const bucket=byYearMonth.get(ym)||{tempSum:0,count:0,rain:0,rainCount:0};
          bucket.tempSum+=temp;bucket.count++;if(Number.isFinite(rain[i])){bucket.rain+=rain[i];bucket.rainCount++;}byYearMonth.set(ym,bucket);
          const annual=byYear.get(year)||{tempSum:0,count:0,rain:0,rainCount:0};
          annual.tempSum+=temp;annual.count++;if(Number.isFinite(rain[i])){annual.rain+=rain[i];annual.rainCount++;}byYear.set(year,annual);
        });
        const months=Array.from({length:12},(_,i)=>{
          const month=i+1,values=[...byYearMonth.entries()].filter(([key,value])=>Number(key.slice(5,7))===month&&value.count>=25&&value.rainCount===new Date(Date.UTC(Number(key.slice(0,4)),month,0)).getUTCDate()).map(([,value])=>value);
          if(values.length<20)throw new Error(targets[index].name+": fewer than 20 valid years for month "+month);
          return {month,temp:values.reduce((sum,value)=>sum+value.tempSum/value.count,0)/values.length,rain:values.reduce((sum,value)=>sum+value.rain,0)/values.length,years:values.length};
        });
        const completeYears=[...byYear.entries()].filter(([year,value])=>value.count>=330&&value.rainCount===(Date.UTC(Number(year)+1,0,1)-Date.UTC(Number(year),0,1))/86400000).map(([,value])=>value);
        if(completeYears.length<20)throw new Error(targets[index].name+": fewer than 20 sufficiently complete annual records");
        return {name:targets[index].name,months,annualMean:completeYears.reduce((sum,value)=>sum+value.tempSum/value.count,0)/completeYears.length,annualRain:completeYears.reduce((sum,value)=>sum+value.rain,0)/completeYears.length,years:completeYears.length};
      });
      const allTemps=series.flatMap(item=>item.months.map(month=>month.temp));
      const min=Math.floor(Math.min(...allTemps)),max=Math.ceil(Math.max(...allTemps)),span=max-min||1,pad=30,width=720,height=220;
      const dash=["","9 5","2 4","12 4 2 4","1 5"];
      const paths=series.map((item,index)=>{
        const points=item.months.map((month,i)=>((i/11)*(width-2*pad)+pad).toFixed(1)+","+((height-pad)-((month.temp-min)/span)*(height-2*pad)).toFixed(1)).join(" ");
        return '<polyline points="'+points+'" fill="none" stroke="'+SERIES_COLORS[index%SERIES_COLORS.length]+'" stroke-width="'+(index===0?3:2.4)+'" stroke-dasharray="'+dash[index]+'" vector-effect="non-scaling-stroke"/>';
      }).join("");
      const stats=series.map(item=>'<article><strong>'+esc(item.name)+'</strong><span>'+item.annualMean.toFixed(1)+' °C</span><small>1991–2020 annual mean</small><span>'+item.annualRain.toFixed(0)+' mm</span><small>Mean annual precipitation</small><small>'+item.years+'/30 sufficiently complete years</small></article>').join("");
      const legend=series.map((item,index)=>'<span><i style="border-top-style:'+(index===0?"solid":index===1?"dashed":index===2?"dotted":index===3?"double":"dashed")+';border-top-color:'+SERIES_COLORS[index%SERIES_COLORS.length]+'"></i>'+esc(item.name)+'</span>').join("");
      const rainfall=series.map(item=>'<tr><th>'+esc(item.name)+'</th>'+item.months.map(month=>'<td>'+month.rain.toFixed(0)+'</td>').join("")+'</tr>').join("");
      const monthNames=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      output.innerHTML='<div class="climate-city-stat-grid">'+stats+'</div><div class="climate-chart-title"><strong>1991–2020 monthly mean 2 m air temperature</strong><small>Shared vertical scale: '+min+' to '+max+' °C</small></div><svg viewBox="0 0 720 220" role="img" aria-label="1991 to 2020 monthly mean air temperature normals for Turkmenistan cities">'+paths+'<text x="30" y="212">JAN</text><text x="650" y="212">DEC</text></svg><div class="climate-comparison-legend">'+legend+'</div><div class="climate-chart-title"><strong>Mean monthly precipitation normal (mm)</strong><small>Average monthly total across valid reference years</small></div><div class="climate-rainfall-table-wrap"><table class="climate-rainfall-table"><thead><tr><th>City</th>'+monthNames.map(month=>'<th>'+month+'</th>').join("")+'</tr></thead><tbody>'+rainfall+'</tbody></table></div><small>ERA5-Land reanalysis · 1991–2020 · monthly temperature means use years with at least 25 valid daily temperature records and precipitation normals use complete monthly precipitation totals; annual summaries use at least 330 valid temperature days and complete daily precipitation totals. Model-based reference climatology, not official station normals. Monthly precipitation values are climatological averages, not forecasts.</small>';
    }catch(error){output.textContent="Climate normals unavailable: "+error.message;}
    finally{button.disabled=false;}
  }
  async function loadClimateSeries(){
    const output=$("climate-series-result"),button=$("load-climate-series");if(!output||!button)return;
    button.disabled=true;output.textContent="Loading ERA5-Land daily series…";
    const cities=[
      {name:"Ashgabat",coordinates:"37.9601,58.3261"},
      {name:"Turkmenbashi",coordinates:"40.0222,52.9552"},
      {name:"Dashoguz",coordinates:"41.8363,59.9666"},
      {name:"Mary",coordinates:"37.6000,61.8333"},
      {name:"Turkmenabat",coordinates:"39.0733,63.5786"}
    ];
    try{
      const end=new Date(Date.now()-5*86400000),start=new Date(end);start.setUTCDate(start.getUTCDate()-364);
      const iso=d=>d.toISOString().slice(0,10),selected=$("climate-location")?.value||cities[0].coordinates;
      const targets=selected==="all"?cities:cities.filter(city=>city.coordinates===selected);
      if(!targets.length)throw new Error("Select a supported city or all five cities");
      const coordinates=targets.map(city=>city.coordinates.split(","));
      const params=new URLSearchParams({
        latitude:coordinates.map(point=>point[0]).join(","),
        longitude:coordinates.map(point=>point[1]).join(","),
        start_date:iso(start),end_date:iso(end),
        daily:"temperature_2m_mean,precipitation_sum",
        timezone:"Asia/Ashgabat",models:"era5_land"
      });
      const response=await fetch("https://archive-api.open-meteo.com/v1/archive?"+params.toString());
      if(!response.ok)throw new Error("Climate API HTTP "+response.status);
      const payload=await response.json(),records=Array.isArray(payload)?payload:[payload];
      if(records.length!==targets.length)throw new Error("Climate API returned "+records.length+" locations; expected "+targets.length);
      const series=records.map((data,index)=>{
        const days=data.daily?.time||[],temps=data.daily?.temperature_2m_mean||[],rain=data.daily?.precipitation_sum||[];
        const valid=temps.map((v,i)=>({date:days[i],temp:v,rain:rain[i]})).filter(x=>Number.isFinite(x.temp));
        if(valid.length<30)throw new Error(targets[index].name+": insufficient daily climate records");
        const monthly=new Map();valid.forEach(x=>{const key=x.date.slice(0,7),item=monthly.get(key)||{sum:0,count:0,rain:0};item.sum+=x.temp;item.count++;item.rain+=Number.isFinite(x.rain)?x.rain:0;monthly.set(key,item);});
        return {name:targets[index].name,valid,months:[...monthly.entries()].map(([month,v])=>({month,temp:v.sum/v.count,rain:v.rain})),average:valid.reduce((sum,x)=>sum+x.temp,0)/valid.length,totalRain:valid.reduce((sum,x)=>sum+(Number.isFinite(x.rain)?x.rain:0),0)};
      });
      if(series.length===1){
        const item=series[0],means=item.months;
        output.innerHTML='<div class="tool-stat-row"><strong>'+esc(item.name)+'</strong><span>LOCATION</span><strong>'+item.average.toFixed(1)+' °C</strong><span>DAILY MEAN AVG.</span><strong>'+item.totalRain.toFixed(0)+' mm</strong><span>PRECIP. TOTAL</span></div><svg viewBox="0 0 720 180" role="img" aria-label="Monthly mean air temperature in '+esc(item.name)+'"><polyline points="'+svgLine(means.map(x=>x.temp))+'" fill="none" stroke="currentColor" stroke-width="3" vector-effect="non-scaling-stroke"/><text x="28" y="168">'+esc(means[0].month)+'</text><text x="650" y="168">'+esc(means[means.length-1].month)+'</text></svg><small>'+item.valid.length+' daily records · '+esc(item.valid[0].date)+' to '+esc(item.valid[item.valid.length-1].date)+' · ERA5-Land ~0.1° reanalysis · Open-Meteo</small>';
      }else{
        const all=series.flatMap(item=>item.months.map(x=>x.temp)),min=Math.floor(Math.min(...all)),max=Math.ceil(Math.max(...all)),span=max-min||1,pad=30,width=720,height=220;
        const dash=["","9 5","2 4","12 4 2 4","1 5"];
        const paths=series.map((item,index)=>{
          const points=item.months.map((month,i)=>((i/(Math.max(1,item.months.length-1)))*(width-2*pad)+pad).toFixed(1)+","+((height-pad)-((month.temp-min)/span)*(height-2*pad)).toFixed(1)).join(" ");
          return '<polyline points="'+points+'" fill="none" stroke="'+SERIES_COLORS[index%SERIES_COLORS.length]+'" stroke-width="'+(index===0?3:2.4)+'" stroke-dasharray="'+dash[index]+'" vector-effect="non-scaling-stroke"/>';
        }).join("");
        const stats=series.map(item=>'<article><strong>'+esc(item.name)+'</strong><span>'+item.average.toFixed(1)+' °C</span><small>Annual daily mean</small><span>'+item.totalRain.toFixed(0)+' mm</span><small>Total precipitation</small></article>').join("");
        const legend=series.map((item,index)=>'<span><i style="border-top-style:'+(index===0?"solid":index===1?"dashed":index===2?"dotted":index===3?"double":"dashed")+';border-top-color:'+SERIES_COLORS[index%SERIES_COLORS.length]+'"></i>'+esc(item.name)+'</span>').join("");
        output.innerHTML='<div class="climate-city-stat-grid">'+stats+'</div><div class="climate-chart-title"><strong>Monthly mean 2 m air temperature</strong><small>Shared vertical scale: '+min+' to '+max+' °C</small></div><svg viewBox="0 0 720 220" role="img" aria-label="Monthly mean air temperature comparison for five Turkmenistan cities">'+paths+'<text x="30" y="212">'+esc(series[0].months[0].month)+'</text><text x="650" y="212">'+esc(series[0].months[series[0].months.length-1].month)+'</text></svg><div class="climate-comparison-legend">'+legend+'</div><small>Five city series · '+series[0].valid.length+' daily records per city · '+esc(series[0].valid[0].date)+' to '+esc(series[0].valid[series[0].valid.length-1].date)+' · ERA5-Land ~0.1° reanalysis · Open-Meteo. Line patterns distinguish cities; all use one shared temperature scale.</small>';
      }
    }catch(error){output.textContent="Climate series unavailable: "+error.message;}
    finally{button.disabled=false;}
  }
  async function loadCatalog(){
    document.documentElement.dataset.geographyCatalogStatus="loading";
    let localConfig=null;
    try{
      const localResponse=await fetch("./geography/catalog.json",{cache:"no-store",signal:AbortSignal.timeout(5000)});
      if(localResponse.ok){
        const candidate=await localResponse.json();
        if(candidate.schema_version==="1.0.0"&&Array.isArray(candidate.modules))localConfig=candidate;
      }
    }catch(error){console.info("Local geography UI metadata unavailable; using published catalogue only.",error);}
    let payload=null,lastError=null;
    for(let attempt=0;attempt<2;attempt++){
      for(const url of CATALOG_URLS){
        try{const freshUrl=new URL(url);freshUrl.searchParams.set("_",String(Date.now()));const response=await fetch(freshUrl.href,{cache:"no-store",signal:AbortSignal.timeout(7000)});if(!response.ok)throw new Error("Catalogue HTTP "+response.status);const candidate=await response.json();if(candidate.schema_version!=="1.0.0"||!Array.isArray(candidate.modules))throw new Error("Unsupported catalogue schema");payload=candidate;break;}catch(error){lastError=error;}
      }
      if(payload)break;
      if(attempt<1)await wait(1000);
    }
    if(!payload){console.warn("Geography catalogue unavailable after two bounded attempts:",lastError);if($("country-map-status"))$("country-map-status").textContent="BASEMAP READY · CATALOGUE UNAVAILABLE";renderModules(localConfig?.modules||[]);document.documentElement.dataset.geographyCatalogStatus=localConfig?"fallback":"unavailable";return;}
    if($( "country-map-status"))$("country-map-status").textContent="DATA CATALOGUE CONNECTED";
    const localModules=localConfig?.modules||[];
    const enrichedModules=payload.modules.map(remote=>{
      const local=localModules.find(item=>item.id===remote.id);
      if(!local)return remote;
      const remoteDatasets=remote.datasets||[];
      const localDatasets=(local.datasets||[]).filter(dataset=>!remoteDatasets.some(item=>item.name===dataset.name));
      const remoteLayers=Array.isArray(remote.additional_layers)?remote.additional_layers:[];
      const localLayers=Array.isArray(local.additional_layers)?local.additional_layers:[];
      const remoteLayerIds=new Set(remoteLayers.map(layer=>layer.id));
      return {
        ...remote,
        display_note:local.display_note||remote.display_note,
        additional_layers:[...remoteLayers,...localLayers.filter(layer=>!remoteLayerIds.has(layer.id))],
        datasets:[...remoteDatasets,...localDatasets]
      };
    });
    renderModules(enrichedModules);
    document.documentElement.dataset.geographyCatalogStatus="ready";
  }
  document.documentElement.dataset.geographyCatalogStatus="loading";
  renderModules([]);
  try { initMap(); } catch(error) { console.warn("Country basemap initialisation failed:",error); if($("country-map-status"))$("country-map-status").textContent="MAP SERVICE UNAVAILABLE · MODULES STILL AVAILABLE"; }
  loadCatalog();
})();