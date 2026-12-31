(() => {
  "use strict";
  const CATALOG_URLS = [
    "https://raw.githubusercontent.com/Emir731/Darvaza-Data/main/geography/catalog.json",
    "https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/geography/catalog.json?download=true"
  ];
  const COUNTRY_BOUNDS = [[35.0,52.0],[43.0,67.5]];
  const MODULES = [
    {id:"topography",name:"Topographic Explorer",summary:"Explore a numeric Copernicus DEM elevation raster for Turkmenistan.",source:"Copernicus DEM GLO-30 public COG · GLO-90 fallback",type:"dem",status:"available",attribution:"Copernicus DEM · ESA / Copernicus",plain:"Explore sampled elevation in metres across Turkmenistan. The national overview raster is generalised and is not a 30 m display.",action:"layer",actionLabel:"SHOW TERRAIN"},
    {id:"desertification",name:"Desertification Mapping",summary:"Compare vegetation conditions using satellite observations.",source:"NASA MODIS Terra · 250 m",plain:"This map shows how green or sparse vegetation appears from space. A single image does not prove that land is becoming desert.",action:"layer",actionLabel:"VIEW VEGETATION"},
    {id:"rivers",name:"River & Water Network",summary:"Explore mapped rivers, canals, streams and water bodies.",source:"OpenStreetMap contributors · ODbL",plain:"Follow the country's mapped rivers and irrigation canals. These are map records, not live water-flow measurements.",action:"layer",actionLabel:"SHOW WATER NETWORK"},
    {id:"water",name:"Groundwater & Surface Water",summary:"View historical satellite-observed surface-water occurrence and regional water-storage context.",source:"EC JRC Global Surface Water v1.5 · Landsat · 30 m · 1984–2024",plain:"Explore where Landsat observations detected surface water during 1984–2024. This historical map does not show current water levels or local groundwater depth.",action:"layer",actionLabel:"VIEW WATER"},
    {id:"land-cover",name:"Land Cover Map",summary:"Explore the main types of land seen from satellites.",source:"ESA WorldCover · 10 m · 2021",plain:"The map classifies land such as cropland, built-up areas, water and bare ground. It is a 2021 reference map, not a live land survey.",action:"layer",actionLabel:"SHOW LAND COVER"},
    {id:"geology",name:"Geological Explorer",summary:"Inspect the locations of faults included in a global reference database.",source:"GEM Global Active Faults",plain:"This layer highlights faults recorded in a global database. It is not a complete geological map and does not show every rock type.",action:"layer",actionLabel:"SHOW FAULTS"},
    {id:"elevation-3d",name:"Elevation 3D Map",summary:"Rotate a raster-derived three-dimensional model of the country's terrain.",source:"Copernicus DEM GLO-30 COG · GLO-90 coverage fallback",plain:"Explore a country-clipped 3D terrain mesh sampled from public Copernicus DEM raster tiles. The national mesh is a simplified overview, not a 30 m display or engineering model.",action:"terrain",actionLabel:"BUILD 3D MODEL"},
    {id:"caspian-coast",name:"Caspian Coastal Geography",summary:"Inspect historical satellite-observed surface-water occurrence along the Caspian coast.",source:"EC JRC Global Surface Water v1.5 · Landsat · 30 m · 1984–2024",plain:"Explore the historical distribution of surface water along Turkmenistan's Caspian coast. This is not a dated shoreline survey or a measured retreat result.",action:"layer",actionLabel:"VIEW CASPIAN COAST"},
    {id:"climate",name:"Climate Geography",summary:"View a national satellite precipitation map, then compare climate estimates for five cities.",source:"NASA GPM IMERG Final · precipitation rate · ~0.1° · mm/h",plain:"The national map shows dated satellite precipitation rate. Separate tools compare ERA5-Land daily conditions and 1991–2020 normals for five cities; these are reanalysis estimates, not station readings.",action:"climate",actionLabel:"LOAD CITY CLIMATE"},
    {id:"change-detection",name:"Geographic Change Detection",summary:"Compare satellite vegetation maps from two different dates.",source:"NASA MODIS Terra 8-day NDVI · 250 m",plain:"Look at two satellite dates side by side. This helps you spot visual differences but does not calculate a verified amount of environmental change.",action:"compare",actionLabel:"COMPARE TWO DATES"},
    {id:"temperature",name:"Temperature Explorer",summary:"View daily daytime land-surface temperature from space.",source:"NASA MODIS Terra daily daytime LST · about 1 km",plain:"This shows how warm the land surface appears to satellites. It is not air temperature and not the temperature of the Darvaza fire.",action:"layer",actionLabel:"SHOW SURFACE TEMPERATURE"},
    {id:"darvaza",name:"Darvaza Watch",summary:"Explore satellite observations focused on the Darvaza Gas Crater.",source:"Landsat · Sentinel · published project data",plain:"The original project tracks satellite observations around the crater. Some mapped boundaries are experimental and have not yet been independently verified.",action:"analysis",actionLabel:"OPEN DARVAZA ANALYSIS"}
  ];
  const FALLBACK_ADDITIONAL_LAYERS = [
    {parentModuleId:"water",id:"water-groundwater-resources",name:"WHYMAP groundwater basins",source:"BGR / UNESCO · global groundwater basins",status:"partial",url:"https://services.bgr.de/arcgis/rest/services/grundwasser/whymap_rgwb/MapServer",layers:"5",type:"arcgis-export",attribution:"WHYMAP · © BGR Hannover & UNESCO Paris",display_note:"WHYMAP Groundwater layer 5 shows major groundwater basins, complex hydrogeological structures, and local or shallow aquifers. These are compiled regional classes, not local groundwater measurements."},
    {parentModuleId:"water",id:"water-occurrence-jrc",name:"JRC long-term surface-water occurrence",source:"EC JRC / Google · Global Surface Water v1.5",status:"available",url:"https://storage.googleapis.com/water-world/tiles2024/occurrence/{z}/{x}/{y}.png",type:"tile",max_zoom:13,attribution:"EC JRC / Google · Global Surface Water v1.5 (1984–2024)",display_note:"Historical surface-water occurrence through 2024; not a current water level or groundwater map."},
    {parentModuleId:"geology",id:"geology-lithology",name:"Macrostrat integrated geology",source:"Macrostrat · global geologic map · CC BY 4.0",status:"partial",url:"https://tiles.macrostrat.org/carto/{z}/{x}/{y}.png",type:"tile",max_zoom:13,max_native_zoom:5,attribution:"Macrostrat CC BY 4.0 · original map sources vary",display_note:"Macrostrat Carto tiles show compiled geological map units. Colours distinguish source-map units; there is no single nationwide colour-to-rock key. This is not a hazard map."},
    {parentModuleId:"caspian-coast",id:"caspian-water-occurrence-jrc",name:"JRC Caspian surface-water occurrence",source:"EC JRC / Google · Global Surface Water v1.5",status:"available",url:"https://storage.googleapis.com/water-world/tiles2024/occurrence/{z}/{x}/{y}.png",type:"tile",max_zoom:13,attribution:"EC JRC / Google · Global Surface Water v1.5 (1984–2024)",display_note:"Historical surface-water occurrence along the Caspian coast; not a dated shoreline-retreat measurement."}
  ];
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const locale = () => ({tk:"tk-TM",tr:"tr-TR",ru:"ru-RU",en:"en-GB"}[document.documentElement.lang] || "en-GB");
  const fmt = value => new Intl.NumberFormat(locale(),{maximumFractionDigits:0}).format(Number.isFinite(Number(value))?Number(value):0);
  let map=null, layerRecords=[], activeLayers=new Map();
  const monitoredTileLayers=new WeakSet();
  let providerLegendIndexPromise=null;
  let providerLegendRevision="3";
  const statusLabel = item => {
    const hasLiveLayer = item.type && item.url && ["tile","wms","arcgis-export","geojson","manifest"].includes(item.type) && isHttps(item.url);
    if(item.type==="dem")return "COPERNICUS DEM · NUMERIC RASTER";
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
  let publishedElevationCacheError = null;
  let elevationMapMeta = null;
  async function loadPublishedElevationCache() {
    if (!publishedElevationCachePromise) {
      publishedElevationCachePromise = (async () => {
        const assetUrl = new URL("geography/assets/elevation-cache.json", document.baseURI);
        assetUrl.searchParams.set("v", "20261230-dem-720x540-v6");
        let lastError = null;
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            const response = await fetch(assetUrl.toString(), {
              cache:"no-store",
              signal:AbortSignal.timeout(30000),
              headers:{Accept:"application/json"}
            });
            if (!response.ok) throw new Error("DEM asset request returned HTTP " + response.status);
            const cache = await response.json();
            const validProfile = section =>
              Array.isArray(section?.points) && section.points.length >= 2 &&
              Array.isArray(section?.elevations) && section.elevations.length === section.points.length &&
              section.points.every(point => Number.isFinite(Number(point.lat)) && Number.isFinite(Number(point.lon))) &&
              section.elevations.every(value => Number.isFinite(Number(value)));
            const mesh = cache.mesh;
            const validMesh = Number.isInteger(mesh?.width) && Number.isInteger(mesh?.height) &&
              mesh.width > 1 && mesh.height > 1 &&
              mesh.width * mesh.height === mesh.elevations?.length &&
              mesh.elevations.every(value => Number.isFinite(Number(value))) &&
              [mesh.bounds?.west, mesh.bounds?.east, mesh.bounds?.south, mesh.bounds?.north].every(Number.isFinite) &&
              mesh.bounds.east > mesh.bounds.west && mesh.bounds.north > mesh.bounds.south;
            if (cache.schema_version !== "3.0.0" || !cache.source ||
                !validMesh || !validProfile(cache.profile)) {
              throw new Error("Published compact DEM asset failed schema or mesh validation");
            }
            publishedElevationCacheError = null;
            return cache;
          } catch (error) {
            lastError = error;
            if (attempt < 2) await wait(1000 * (attempt + 1));
          }
        }
        publishedElevationCacheError = lastError || new Error("Unknown DEM asset loading error");
        console.warn("Published Copernicus raster cache could not be loaded:", publishedElevationCacheError);
        return null;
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
    if(!map)return null;
    if(record.id==="topography"||record.type==="dem")return makeElevationRasterLayer(record);
    if(!isHttps(record.url))return null;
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
  function makeElevationRasterLayer(record){
    const group=L.layerGroup();
    const initialRow=document.querySelector('[data-layer-id="'+CSS.escape(record.id)+'"]');
    if(initialRow){
      initialRow.dataset.status="loading";
      initialRow.dataset.elevationSamples="";
      const initialStatus=initialRow.querySelector(".layer-status");
      if(initialStatus)initialStatus.textContent="LOADING COPERNICUS DEM RASTER…";
    }
    let clickHandler=null;
    group.on("add",()=>{if(clickHandler)map.on("click",clickHandler);});
    group.on("remove",()=>{if(clickHandler)map.off("click",clickHandler);map.closePopup();});
    (async()=>{
      try{
        const cache=await loadPublishedElevationCache();
        if(!cache?.mesh)throw new Error("Published Copernicus DEM raster cache is unavailable: "+(publishedElevationCacheError?.message||"asset could not be loaded"));
        const boundaryResult=await loadNationalBoundary();
        const geometry=boundaryResult.feature.type==="Feature"?boundaryResult.feature.geometry:boundaryResult.feature;
        if(!geometry||!["Polygon","MultiPolygon"].includes(geometry.type))throw new Error("Country outline geometry is unavailable");
        const mesh=cache.mesh,width=mesh.width,height=mesh.height,bounds=mesh.bounds,values=mesh.elevations.map(Number);
        if(values.length!==width*height||values.some(value=>!Number.isFinite(value)))throw new Error("Published DEM raster has invalid dimensions or elevation values");
        const canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
        const context=canvas.getContext("2d",{willReadFrequently:true});
        const mask=document.createElement("canvas");mask.width=width;mask.height=height;
        const maskContext=mask.getContext("2d",{willReadFrequently:true});
        if(!context||!maskContext)throw new Error("Browser canvas is unavailable for DEM rendering");
        const polygons=geometry.type==="Polygon"?[geometry.coordinates]:geometry.coordinates;
        maskContext.beginPath();
        for(const rings of polygons)for(const ring of rings){
          if(!ring.length)continue;
          ring.forEach((point,index)=>{
            const x=(Number(point[0])-bounds.west)/(bounds.east-bounds.west)*(width-1);
            const y=(bounds.north-Number(point[1]))/(bounds.north-bounds.south)*(height-1);
            if(index===0)maskContext.moveTo(x,y);else maskContext.lineTo(x,y);
          });
          maskContext.closePath();
        }
        maskContext.fillStyle="#fff";maskContext.fill("evenodd");
        const maskPixels=maskContext.getImageData(0,0,width,height).data;
        const pixels=context.createImageData(width,height),rgba=pixels.data;
        let minimum=Infinity,maximum=-Infinity,validCount=0;
        const rowValues=new Float64Array(height*width);
        for(let y=0;y<height;y++)for(let x=0;x<width;x++){
          const pixel=y*width+x,sourceIndex=(height-1-y)*width+x;
          if(maskPixels[pixel*4+3]===0)continue;
          const value=values[sourceIndex];if(!Number.isFinite(value))continue;
          rowValues[pixel]=value;minimum=Math.min(minimum,value);maximum=Math.max(maximum,value);validCount++;
        }
        if(validCount<5000||!Number.isFinite(minimum)||!Number.isFinite(maximum))throw new Error("Too few valid in-country DEM pixels for a national relief map");
        const stops=[[0,[218,198,157]],[.28,[178,177,128]],[.52,[132,157,125]],[.76,[104,133,139]],[1,[224,226,218]]];
        const span=maximum-minimum||1;
        for(let pixel=0;pixel<width*height;pixel++){
          const offset=pixel*4;if(maskPixels[offset+3]===0)continue;
          const t=Math.max(0,Math.min(1,(rowValues[pixel]-minimum)/span));
          let left=stops[0],right=stops[stops.length-1];
          for(let i=1;i<stops.length;i++)if(t<=stops[i][0]){left=stops[i-1];right=stops[i];break;}
          const f=(t-left[0])/(right[0]-left[0]||1);
          rgba[offset]=Math.round(left[1][0]+(right[1][0]-left[1][0])*f);
          rgba[offset+1]=Math.round(left[1][1]+(right[1][1]-left[1][1])*f);
          rgba[offset+2]=Math.round(left[1][2]+(right[1][2]-left[1][2])*f);
          rgba[offset+3]=235;
        }
        context.putImageData(pixels,0,0);
        group.addLayer(L.imageOverlay(canvas.toDataURL("image/png"),[[bounds.south,bounds.west],[bounds.north,bounds.east]],{opacity:.92,interactive:false,alt:"Copernicus DEM elevation raster of Turkmenistan"}));
        elevationMapMeta={minimum,maximum,validCount,source:cache.source,resolutions:(cache.source_resolutions_m||[]).join(" / "),spacing:mesh.approx_spacing_km,width,height,bounds,maskPixels};
        clickHandler=event=>{
          const lat=event.latlng.lat,lon=event.latlng.lng;
          if(lon<bounds.west||lon>bounds.east||lat<bounds.south||lat>bounds.north)return;
          const x=Math.max(0,Math.min(width-1,Math.round((lon-bounds.west)/(bounds.east-bounds.west)*(width-1))));
          const y=Math.max(0,Math.min(height-1,Math.round((bounds.north-lat)/(bounds.north-bounds.south)*(height-1))));
          if(maskPixels[(y*width+x)*4+3]===0)return;
          const value=values[(height-1-y)*width+x];if(!Number.isFinite(value))return;
          L.popup().setLatLng(event.latlng).setContent("<strong>"+value.toFixed(0)+" m</strong><br>Copernicus DEM · sampled grid value").openOn(map);
        };
        if(group._map)map.on("click",clickHandler);
        const row=document.querySelector('[data-layer-id="'+CSS.escape(record.id)+'"]');
        if(row){row.dataset.status="available";row.dataset.elevationSamples=String(validCount);row.dataset.elevationMin=String(minimum);row.dataset.elevationMax=String(maximum);row.dataset.elevationWidth=String(width);row.dataset.elevationHeight=String(height);const status=row.querySelector(".layer-status");if(status)status.textContent="COPERNICUS DEM · RASTER READY";}
        const card=document.querySelector('[data-module-id="'+CSS.escape(record.id)+'"]');
        if(card){card.dataset.status="available";const badge=card.querySelector(".country-module-card-top span");if(badge)badge.textContent="COPERNICUS DEM · RASTER READY";}
        renderActiveLegend();
      }catch(error){
        console.error("COPERNICUS DEM 2D RELIEF FAILED",error);
        setLayerError(record.id,"DEM DATA UNAVAILABLE",error.message);
        activeLayers.delete(record.id);
        const checkbox=document.querySelector('[data-layer-toggle="'+CSS.escape(record.id)+'"]');
        if(checkbox)checkbox.checked=false;
        if(group._map)group.remove();
      }
    })();
    return group;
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
    if(id==="topography")return {kind:"relief",description:"This map is rendered directly from the published Copernicus DEM raster samples. Colours encode sampled elevation in metres; click the map to inspect the nearest grid value.",keys:[],note:elevationMapMeta?"Source: "+elevationMapMeta.source+" · source resolution(s): "+elevationMapMeta.resolutions+" m · national overview grid: "+elevationMapMeta.width+" × "+elevationMapMeta.height+" · approximately "+Number(elevationMapMeta.spacing).toFixed(2)+" km spacing · in-country samples: "+elevationMapMeta.validCount.toLocaleString()+" · elevation range: "+elevationMapMeta.minimum.toFixed(0)+"–"+elevationMapMeta.maximum.toFixed(0)+" m. This is a generalised national overview, not a 30 m map.":"Loading the published Copernicus DEM raster and country boundary…"};
    if(id==="rivers")return {kind:"vector",description:"Mapped rivers, canals, streams and water bodies are shown with application-defined line and fill symbols. This is a reference hydrography layer, not a live flow measurement.",keys:[],note:"Blue lines and filled shapes use the application feature style for mapped rivers, canals, streams and water bodies. These are reference features, not live flow measurements or hydrological measurements."};
    if(id==="geology")return {kind:"vector",description:"Red dashed lines are fault traces recorded in the GEM global reference database. They are not every fault in Turkmenistan and do not forecast earthquakes.",keys:[],note:"Select a line to inspect its available attributes."};
    if(id==="geology-lithology")return {kind:"generic",description:"Macrostrat Carto is a pre-rendered global geological map. Its tile colours show compiled map units, but this tile endpoint does not publish a matching class legend or a single nationwide colour-to-rock key.",keys:[],note:"No colour swatches are shown here because the rendered tile service does not expose a verified class legend. Do not identify a rock type from tile colour alone; source-map units, scale and age vary by location. This is not a hazard map."};
    if(id==="desertification")return {kind:"raster",description:"NASA MODIS Terra NDVI 8-day vegetation-index layer. This is not a direct desertification measurement.",keys:[],note:"Use the NASA provider-published colour scale archived below. NDVI ranges from −1 to +1; water, clouds, snow, soil brightness and season affect the signal."};
    if(id==="change-detection")return {kind:"raster",description:"MODIS Terra NDVI is shown as a vegetation-index context layer, not as a measured change map. The NASA provider scale describes vegetation-index values, not the amount or cause of change.",keys:[],note:"Use the provider-published scale below. Compare matching seasons; a colour difference alone is not a validated environmental-change measurement."};
    if(id==="climate")return {kind:"raster",description:"NASA GPM IMERG Final daily precipitation-rate WMS. NASA GIBS renders the colour ramp; use the provider legend below. The dated layer represents precipitation rate in mm/h at approximately 0.1° (~11 km), not long-term climate normals or station totals.",keys:[],note:"The colour scale is supplied by NASA GIBS and archived on Hugging Face. Do not infer numeric rainfall values from a locally invented swatch or from screen colour alone."};
    if(id==="darvaza")return {kind:"vector",description:"Published Darvaza manifest observation footprints and points plotted only where geographic metadata is supplied by the source dataset.",keys:[],note:"Missing coordinates remain unmapped; this layer does not imply nationwide coverage."};
    if(id==="temperature")return {kind:"raster",description:"NASA MODIS Terra daily daytime land-surface temperature WMS. NASA GIBS renders the colour ramp; use the provider legend below for values. It is approximately 1 km and is not air temperature, crater-fire temperature or a 30 m measurement.",keys:[],note:"The colour scale is supplied by NASA GIBS and archived on Hugging Face. Do not infer numeric temperatures from a locally invented swatch or from screen colour alone."};
    if(id==="land-cover")return {kind:"raster",description:"ESA WorldCover 2021 v200 assigns each 10 m pixel to a land-cover class.",keys:[],note:"The class colours and labels below are taken from the official ESA WorldCover 2021 class palette from the product manual. This is the 2021 reference map, not live land cover."};
    if(id==="water-occurrence-jrc"||id==="caspian-water-occurrence-jrc")return {kind:"raster",description:"JRC Global Surface Water v1.5 maps historical Landsat-derived surface-water occurrence during 1984–2024. It is not a current water level or groundwater map.",keys:[],note:"The official JRC ImageServer colour ramp for the same occurrence product is archived on Hugging Face. The tile colours represent historical occurrence classes, not a dated shoreline-retreat measurement."};
    if(id==="water"||id==="caspian-coast")return {kind:"raster",description:"JRC Global Surface Water v1.5 shows Landsat-derived historical surface-water occurrence from 1984–2024 at 30 m.",keys:[],note:"The official JRC ImageServer colour ramp is archived on Hugging Face alongside the tile-layer metadata. This is historical frequency context, not groundwater depth, river discharge, current water level or a measured annual shoreline-retreat series."};
    if(id==="water-groundwater-resources")return {kind:"generic",description:"WHYMAP Groundwater layer 5 is rendered as polygons by the BGR / UNESCO ArcGIS service. Its actual class symbols and colours must come from that service's layer-5 legend, not locally guessed swatches.",keys:[],note:"The original legend from the same ArcGIS MapServer layer is archived in Hugging Face. These are regional hydrogeological classes, not measurements of local groundwater depth, well level, salinity or current recharge."};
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
  const HF_LEGEND_BASE="https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/geography/legends/";
  function archivedLegendUrl(path){
    if(typeof path!=="string"||!path.startsWith("geography/legends/")||path.includes("..")||path.includes("\\"))return null;
    return HF_LEGEND_BASE+path.slice("geography/legends/".length)+"?download=true&v="+encodeURIComponent(providerLegendRevision);
  }
  async function loadProviderLegendIndex(){
    if(!providerLegendIndexPromise){
      providerLegendIndexPromise=(async()=>{
        let lastError;
        for(let attempt=0;attempt<3;attempt++){
          try{
            const response=await fetch(HF_LEGEND_BASE+"manifest.json?download=true&v=3&_="+Date.now(),{cache:"no-store",signal:AbortSignal.timeout(45000),headers:{Accept:"application/json"}});
            if(!response.ok)throw new Error("Hugging Face legend archive HTTP "+response.status);
            const payload=await response.json();
            providerLegendRevision=String(payload.generated_at||"3");
            if(payload?.schema_version!=="3.0.0"||!payload.layers||Object.keys(payload.layers).length<15||!payload.modules||Object.keys(payload.modules).length!==12){
              throw new Error("Hugging Face legend archive failed completeness validation");
            }
            return payload;
          }catch(error){
            lastError=error;
            if(attempt<2)await wait(1000*(attempt+1));
          }
        }
        throw lastError||new Error("Hugging Face legend archive unavailable");
      })().catch(error=>{providerLegendIndexPromise=null;throw error;});
    }
    return providerLegendIndexPromise;
  }
  async function renderProviderLegend(record,slot){
    const index=await loadProviderLegendIndex();
    const archived=index.layers?.[record.id]?.legend;
    if(!archived)throw new Error("No archived legend record exists for "+record.id);
    const fragment=document.createDocumentFragment();
    const legendTitles={
      topography:"RELIEF SHADE KEY",
      desertification:"VEGETATION INDEX KEY",
      "change-detection":"VEGETATION CHANGE CONTEXT KEY",
      climate:"PRECIPITATION RATE KEY",
      temperature:"LAND SURFACE TEMPERATURE KEY",
      "water":"SURFACE WATER OCCURRENCE KEY",
      "water-occurrence-jrc":"SURFACE WATER OCCURRENCE KEY",
      "caspian-coast":"CASPIAN SURFACE WATER OCCURRENCE KEY",
      "caspian-water-occurrence-jrc":"CASPIAN SURFACE WATER OCCURRENCE KEY",
      "water-groundwater-resources":"GROUNDWATER REGION KEY",
      "land-cover":"LAND COVER CLASS KEY",
      rivers:"RIVER AND WATER FEATURE KEY",
      geology:"MAPPED FAULT SYMBOL KEY",
      "geology-lithology":"GEOLOGY MAP NOTE",
      darvaza:"PUBLISHED OBSERVATION KEY"
    };
    const legendMeanings={
      topography:"Hillshade uses light and shadow to show slopes and landforms. It is not a height scale: a dark area does not automatically mean low elevation.",
      desertification:"Read the vegetation scale from left to right: lower NDVI (pale or brown tones) means little green vegetation; higher NDVI (green tones) means more abundant green vegetation. NDVI alone does not prove desertification.",
      "change-detection":"This is a vegetation-index context layer, not a measured change map. Lower NDVI means less green vegetation; higher NDVI means more green vegetation. Compare the same season across dates.",
      climate:"Read the provider scale from lower to higher precipitation rate. The unit is millimetres per hour (mm/h): lower values mean less rain falling per hour; higher values mean more. This is not a long-term climate average.",
      temperature:"Read the provider scale from lower to higher land-surface temperature: lower values mean a cooler surface; higher values mean a warmer surface. This is ground-surface temperature, not air temperature.",
      water:"The scale is the percentage of valid Landsat observations in which surface water was detected. Lower percentages mean water was seen less often; higher percentages mean it was seen more often. This is historical occurrence, not today's water level.",
      "water-occurrence-jrc":"The scale is the percentage of valid Landsat observations in which surface water was detected. Lower percentages mean water was seen less often; higher percentages mean it was seen more often. This is historical occurrence, not today's water level.",
      "caspian-coast":"The scale is the percentage of valid Landsat observations in which surface water was detected. Lower percentages mean water was seen less often; higher percentages mean it was seen more often. It does not by itself measure yearly shoreline retreat.",
      "caspian-water-occurrence-jrc":"The scale is the percentage of valid Landsat observations in which surface water was detected. Lower percentages mean water was seen less often; higher percentages mean it was seen more often. It does not by itself measure yearly shoreline retreat.",
      "water-groundwater-resources":"Each provider symbol and colour identifies a mapped hydrogeological region or class. These classes do not give the depth, level, salinity or current recharge of a particular well.",
      "land-cover":"Each coloured square is a land-cover category. The category name beside the square tells what that colour represents; the number is ESA's official class code.",
      rivers:"Blue lines show mapped rivers, canals or streams. Blue filled shapes show mapped water bodies or reservoirs. They do not show live water flow.",
      geology:"The dashed red line marks a fault trace included in the GEM reference dataset. It is not a complete map of every fault and does not predict earthquakes.",
      "geology-lithology":"There is no single verified colour key for this compiled geology map. Colours can represent different source-map units at different locations and zoom levels, so they are not translated into rock types.",
      darvaza:"The marker identifies a published observation with geographic coordinates. It does not imply that every part of the country has been observed."
    };
    const heading=document.createElement("strong");
    heading.className="provider-legend-local-title";
    heading.textContent=legendTitles[record.id]||"MAP KEY";
    fragment.appendChild(heading);
    const rampLabels={
      desertification:["LOW NDVI · little vegetation","MID NDVI · mixed vegetation","HIGH NDVI · dense vegetation"],
      climate:["LOW RATE · less rain per hour","MID RATE","HIGH RATE · more rain per hour"],
      temperature:["COOLER SURFACE","MID SURFACE TEMPERATURE","WARMER SURFACE"],
      water:["LOW OCCURRENCE · rarely detected","MID OCCURRENCE","HIGH OCCURRENCE · often detected"],
      "water-occurrence-jrc":["LOW OCCURRENCE · rarely detected","MID OCCURRENCE","HIGH OCCURRENCE · often detected"],
      "caspian-coast":["LOW OCCURRENCE · rarely detected","MID OCCURRENCE","HIGH OCCURRENCE · often detected"],
      "caspian-water-occurrence-jrc":["LOW OCCURRENCE · rarely detected","MID OCCURRENCE","HIGH OCCURRENCE · often detected"]
    };
    const appendSampledRamp=(url)=>{
      const labels=rampLabels[record.id];
      if(!labels)return;
      const palette=document.createElement("div");
      palette.className="provider-legend-sampled-palette";
      palette.textContent="Reading exact colours from the archived provider scale…";
      fragment.appendChild(palette);
      fetch(url,{mode:"cors",cache:"force-cache"}).then(response=>{
        if(!response.ok)throw new Error("Provider legend image unavailable for palette sampling");
        return response.blob();
      }).then(blob=>createImageBitmap(blob)).then(bitmap=>{
        const canvas=document.createElement("canvas");
        canvas.width=bitmap.width;canvas.height=bitmap.height;
        const context=canvas.getContext("2d",{willReadFrequently:true});
        context.drawImage(bitmap,0,0);
        const pixels=context.getImageData(0,0,canvas.width,canvas.height).data;
        let bestY=Math.floor(canvas.height/2),bestScore=-1;
        for(let y=Math.floor(canvas.height*.12);y<Math.ceil(canvas.height*.88);y++){
          const bins=new Set();let chromatic=0;
          for(let x=Math.floor(canvas.width*.05);x<Math.ceil(canvas.width*.95);x+=2){
            const at=(y*canvas.width+x)*4,red=pixels[at],green=pixels[at+1],blue=pixels[at+2];
            bins.add((red>>3)+":"+(green>>3)+":"+(blue>>3));
            if(Math.max(red,green,blue)-Math.min(red,green,blue)>28)chromatic++;
          }
          const score=bins.size+chromatic*.03;
          if(score>bestScore){bestScore=score;bestY=y;}
        }
        const samples=[.08,.5,.92].map(position=>{
          const x=Math.max(0,Math.min(canvas.width-1,Math.round((canvas.width-1)*position)));
          let rr=0,gg=0,bb=0,count=0;
          for(let yy=Math.max(0,bestY-2);yy<=Math.min(canvas.height-1,bestY+2);yy++)
            for(let xx=Math.max(0,x-2);xx<=Math.min(canvas.width-1,x+2);xx++){
              const at=(yy*canvas.width+xx)*4;
              if(pixels[at+3]<32)continue;
              rr+=pixels[at];gg+=pixels[at+1];bb+=pixels[at+2];count++;
            }
          return count?"rgb("+Math.round(rr/count)+", "+Math.round(gg/count)+", "+Math.round(bb/count)+")":"transparent";
        });
        const rows=labels.map((label,index)=>{
          const item=document.createElement("div");item.className="provider-legend-palette-stop";
          const swatch=document.createElement("span");swatch.className="provider-legend-palette-swatch";swatch.style.backgroundColor=samples[index];
          const textNode=document.createElement("span");textNode.textContent=label;
          item.append(swatch,textNode);return item;
        });
        palette.replaceChildren(...rows);
        bitmap.close();
      }).catch(()=>{palette.remove();});
    };
    const appendSourceImage=(path,alt)=>{
      const url=archivedLegendUrl(path);
      if(!url)throw new Error("Legend archive contains an unsafe image path");
      const image=document.createElement("img");
      image.src=url;
      image.alt=alt||"Archived map legend";
      image.loading="eager";
      image.decoding="async";
      image.style.maxWidth="100%";
      image.style.height="auto";
      image.style.display="block";
      fragment.appendChild(image);
      appendSampledRamp(url);
      image.addEventListener("error",()=>{
        const note=document.createElement("small");
        note.textContent="The archived legend image could not be loaded from Hugging Face. The map layer remains available; no replacement colours are guessed.";
        slot.replaceChildren(note);
      },{once:true});
    };
    if(archived.type==="image"){
      appendSourceImage(archived.image_path,archived.label||"Provider-published map legend");
    }else if(archived.type==="arcgis"){
      for(const entry of archived.entries||[]){
        const row=document.createElement("div");
        row.className="active-legend-key provider-legend-key";
        const url=archivedLegendUrl(entry.image_path);
        if(!url)throw new Error("ArcGIS legend archive contains an unsafe image path");
        const image=document.createElement("img");
        image.src=url;image.alt=entry.label||"Provider map symbol";
        image.loading="eager";image.decoding="async";
        image.style.width="28px";image.style.height="22px";image.style.objectFit="contain";image.style.flex="0 0 28px";
        const label=document.createElement("span");label.textContent=entry.label||"Map class";
        const meaning=document.createElement("small");meaning.className="provider-legend-entry-meaning";meaning.textContent="This symbol identifies: "+(entry.label||"a mapped class")+".";
        row.append(image,label);fragment.appendChild(row);fragment.appendChild(meaning);
      }
    }else if(archived.type==="classes"){
      for(const entry of archived.entries||[]){
        const row=document.createElement("div");
        row.className="active-legend-key";
        const shape=["line","area","dashed-line","point"].includes(entry.shape)?entry.shape:"raster-swatch";
        const color=/^#[0-9a-f]{6}$/i.test(entry.color||"")?entry.color:"#777777";
        const swatch=document.createElement("span");
        swatch.className="legend-symbol "+(shape==="line"?"water-line":shape==="area"?"water-area":shape==="dashed-line"?"fault-line":shape==="point"?"point-swatch":"raster-swatch");
        swatch.style.setProperty("--legend-color",color);
        const label=document.createElement("span");
        label.textContent=(entry.value!==undefined?String(entry.value)+" · ":"")+(entry.label||"Map class");
        const meaning=document.createElement("small");meaning.className="provider-legend-entry-meaning";meaning.textContent="This colour means: "+(entry.label||"the mapped class")+".";
        row.append(swatch,label);fragment.appendChild(row);fragment.appendChild(meaning);
      }
    }else if(archived.type==="ramp"){
      appendSourceImage(archived.image_path,archived.label||"Provider-published continuous colour ramp");
      const range=document.createElement("small");
      range.textContent=String(archived.minimum??"")+"–"+String(archived.maximum??"")+" "+String(archived.unit||"");
      fragment.appendChild(range);
    }else if(archived.type==="notice"){
      const note=document.createElement("small");
      note.textContent=archived.message||"The source does not publish a fixed legend; no class colours are inferred.";
      fragment.appendChild(note);
    }else{
      throw new Error("Unsupported archived legend type for "+record.id);
    }
    const meaningText=legendMeanings[record.id];
    if(meaningText){
      const meaning=document.createElement("p");
      meaning.className="provider-legend-meaning";
      meaning.textContent=meaningText;
      fragment.appendChild(meaning);
    }
    if(archived.source_type==="provider_native"&&["image","arcgis"].includes(archived.type)){
      const original=document.createElement("small");
      original.textContent="Provider legend artwork is preserved in its original form.";
      fragment.appendChild(original);
    }
    if(archived.note||archived.description){
      const note=document.createElement("small");
      note.textContent=archived.note||archived.description;
      fragment.appendChild(note);
    }
    if(archived.source_url){
      const link=document.createElement("a");
      link.className="source-legend-link";
      link.href=archived.source_url;
      link.target="_blank";
      link.rel="noopener noreferrer";
      link.textContent=archived.source_type==="application_style"?"OPEN STYLE SOURCE ↗":"OPEN ORIGINAL SOURCE ↗";
      fragment.appendChild(link);
    }
    const stored=document.createElement("small");
    stored.className="legend-archive-status";
    stored.dataset.legendArchiveStatus="true";
    stored.textContent="ARCHIVED ON HUGGING FACE · HUGGING FACE ARCHIVE · LOADED FROM DATASET";
    fragment.appendChild(stored);
    slot.replaceChildren(fragment);
  }
  function renderActiveLegend(){
    const root=$("country-active-legend");if(!root)return;
    const active=layerRecords.filter(record=>{const layer=activeLayers.get(record.id);return layer&&map?.hasLayer(layer);});
    if(!active.length){root.innerHTML='<div class="active-legend-empty">Select a layer above to see what its lines, shapes and colours mean.</div>';return;}
    root.innerHTML='<div class="active-legend-heading"><strong>MAP LEGEND · WHAT YOU ARE SEEING</strong><span>'+active.length+' ACTIVE '+(active.length===1?"LAYER":"LAYERS")+'</span></div>'+active.map(record=>{
      const definition=legendDefinition(record);
      const symbols=(["rivers","geology","darvaza"].includes(record.id)?[]:definition.keys).map(([color,label],index)=>{
        const shape=record.id==="rivers"?(index===0?"water-line":"water-area"):record.id==="geology"?"fault-line":record.id==="darvaza"?"point-swatch":definition.kind==="relief"?"relief-swatch":"raster-swatch";
        return '<div class="active-legend-key"><span class="legend-symbol '+shape+'" style="--legend-color:'+color+'"></span><span>'+esc(label)+'</span></div>';
      }).join("");
      const providerLegend=record.id==="topography"?"":'<div class="provider-legend" data-provider-legend="'+esc(record.id)+'"><small>Loading archived map key from Hugging Face…</small></div>';
      const demRamp=record.id==="topography"&&elevationMapMeta?'<div class="dem-legend"><div class="dem-legend-ramp"></div><div class="dem-legend-values"><span>'+elevationMapMeta.minimum.toFixed(0)+' m · lower</span><span>'+elevationMapMeta.maximum.toFixed(0)+' m · higher</span></div><small>Click inside the country to inspect the nearest DEM grid sample.</small></div>':"";
      return '<article class="active-legend-item"><div class="active-legend-title">'+esc(record.name)+'</div><p>'+esc(definition.description)+'</p>'+symbols+demRamp+(definition.note?'<small>'+esc(definition.note)+'</small>':"")+providerLegend+'</article>';
    }).join("");
    root.querySelectorAll("[data-provider-legend]").forEach(slot=>{
      const record=layerRecords.find(item=>item.id===slot.dataset.providerLegend);
      if(!record)return;
      renderProviderLegend(record,slot).catch(()=>{
        if(slot.isConnected){
          const note=document.createElement("small");
          note.textContent="The archived legend is temporarily unavailable from Hugging Face. The map remains usable; the browser does not request a replacement from the provider.";
          const link=document.createElement("a");
          link.className="source-legend-link";
          link.href=sourceLegendUrl(record)||record.url;
          link.target="_blank";
          link.rel="noopener noreferrer";
          link.textContent=sourceLegendUrl(record)?"OPEN WMS CAPABILITIES ↗":"OPEN SOURCE ↗";
          slot.replaceChildren(note,link);
        }
      });
    });
  }
  function monitorTileLayer(id,layer,record){
    if(monitoredTileLayers.has(layer)||!layer.on)return;
    monitoredTileLayers.add(layer);
    let loaded=0,errors=0,settled=false,fallbackApplied=false,retryAttempts=0,retryScheduled=false,noResponseTimer;
    const initialRow=document.querySelector('[data-layer-id="'+CSS.escape(id)+'"]');
    if(initialRow){initialRow.dataset.tileLoaded="0";initialRow.dataset.tileErrors="0";initialRow.dataset.tileBatchComplete="false";}
    const update=(state,label,detail)=>{
      const row=document.querySelector('[data-layer-id="'+CSS.escape(id)+'"]');
      const card=document.querySelector('[data-module-id="'+CSS.escape(id)+'"]');
      if(row){
        row.dataset.status=state;
        row.dataset.tileLoaded=String(loaded);
        row.dataset.tileErrors=String(errors);
        const status=row.querySelector(".layer-status");
        if(status){status.textContent=label;if(detail)status.title=detail;}
      }
      if(card){card.dataset.status=state;const badge=card.querySelector(".country-module-card-top span");if(badge){badge.textContent=label;if(detail)badge.title=detail;}}
    };
    const armNoResponseTimer=()=>{
      window.clearTimeout(noResponseTimer);
      noResponseTimer=window.setTimeout(()=>{
        if(loaded===0&&errors===0)update("error","SERVICE ERROR · NO TILES","No tile response within 15 seconds, including provider retries.");
      },15000);
    };
    armNoResponseTimer();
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
    layer.on("load",()=>{
      settled=true;
      window.clearTimeout(noResponseTimer);
      const evidencePartial=record.status==="partial";
      update(errors>0?"partial":evidencePartial?"partial":"available",
        errors>0?"PARTIAL TILE COVERAGE":evidencePartial?"LIVE MAP · PARTIAL EVIDENCE":"LIVE MAP LAYER",
        errors>0?loaded+" map tiles loaded; "+errors+" tile requests failed.":loaded+" map tiles loaded");
      const row=document.querySelector('[data-layer-id="'+CSS.escape(id)+'"]');
      if(row)row.dataset.tileBatchComplete="true";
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
          if(retryAttempts<2&&!retryScheduled){
            retryScheduled=true;
            window.setTimeout(()=>{
              retryScheduled=false;
              if(loaded>0||!map?.hasLayer(layer))return;
              retryAttempts++;
              errors=0;
              update("loading","RETRYING MAP TILES…","The provider returned no usable tiles. Retrying the same source (attempt "+retryAttempts+" of 2).");
              armNoResponseTimer();
              layer.redraw?.();
            },2500);
          }else if(retryAttempts>=2){
            update("error","SERVICE ERROR · NO TILES","No tiles loaded after two automatic retries. Latest failed request: "+failedUrl);
          }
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
      const mergedRecord={...base,...remote,additional_layers:[...remoteLayers,...fallbackLayers.filter(layer=>!remoteIds.has(layer.id))],plain:base.plain,action:base.action,actionLabel:base.actionLabel,status:remote.status||"planned"};
      if(base.id==="topography")Object.assign(mergedRecord,{type:"dem",url:null,status:"available",source:"Copernicus DEM GLO-30 public COG · GLO-90 fallback",attribution:"Copernicus DEM · ESA / Copernicus"});
      return mergedRecord;
    });
    const additionalLayers=merged.flatMap(module=>(Array.isArray(module.additional_layers)?module.additional_layers:[]).map(layer=>({...layer,parentModuleId:module.id,status:layer.status||module.status})));
    layerRecords=[...merged,...additionalLayers];
    list.innerHTML=layerRecords.map(item=>{
      const hasLayer=["available","partial"].includes(item.status)&&(item.type==="dem"||(isHttps(item.url)&&["tile","wms","arcgis-export","geojson","manifest"].includes(item.type)));
      const timeControl=item.time_enabled?'<input class="layer-date" type="date" data-layer-date="'+esc(item.id)+'" aria-label="Select imagery date">':"";
      return '<div class="country-layer-row" data-layer-id="'+esc(item.id)+'" data-status="'+esc(item.status)+'"><label class="layer-check-wrap"><input type="checkbox" data-layer-toggle="'+esc(item.id)+'" aria-label="Toggle '+esc(item.name)+' map layer"'+(hasLayer?"":" disabled")+'><span class="layer-checkmark"></span></label><span class="layer-copy"><strong>'+esc(item.name)+'</strong><small><span>'+esc(item.source||item.attribution||"Source metadata unavailable")+'</span>'+(item.display_note?'<span>'+esc(item.display_note)+'</span>':"")+'</small>'+timeControl+'</span><span class="layer-status">'+esc(statusLabel(item))+'</span></div>';
    }).join("");
    cards.innerHTML='<div class="country-module-status-note"><strong>HOW TO USE THIS EXPLORER</strong><span>1. Choose a topic or tick its map-layer checkbox.</span><span>2. LIVE MAP means tiles loaded; PARTIAL COVERAGE means some tiles failed; SERVICE ERROR means no map tiles loaded.</span><span>3. INTERACTIVE TOOL opens a separate analysis. REFERENCE DATA is useful context, not a complete national measurement.</span><span>4. Read the active map legend to identify every line, shape and colour.</span></div>'+merged.map(item=>{
      const note=item.display_note||"";
      const sources=(item.datasets||[]).map(dataset=>{
        const fields=[["Provider",dataset.provider],["Spatial resolution",dataset.resolution],["Temporal coverage",dataset.temporal_coverage],["Licence",dataset.license],["Limitations",dataset.limitations]].filter(([,value])=>value);
        return '<article class="module-source-record"><h4>'+(isHttps(dataset.url)?'<a href="'+esc(dataset.url)+'" target="_blank" rel="noopener noreferrer">'+esc(dataset.name)+' ↗</a>':esc(dataset.name))+'</h4><dl>'+fields.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+esc(value)+'</dd></div>').join("")+'</dl></article>';
      }).join("");
      const strategy=item.source_strategy||null;
      const sourceLink=source=>(isHttps(source?.url)?'<a href="'+esc(source.url)+'" target="_blank" rel="noopener noreferrer">'+esc(source.name||source.id)+' ↗</a>':esc(source?.name||source?.id||"Not specified"));
      const strategyRecords=strategy?[
        '<article class="module-source-record"><h4>Current primary source</h4><p>'+sourceLink(strategy.primary)+'</p><dl><div><dt>Provider</dt><dd>'+esc(strategy.primary?.provider||"Not specified")+'</dd></div><div><dt>Native resolution</dt><dd>'+esc(strategy.primary?.resolution||"Not specified")+'</dd></div><div><dt>Integration status</dt><dd>'+esc(strategy.primary?.integration_status||"status not reported")+'</dd></div><div><dt>Measurement group</dt><dd>'+esc(strategy.measurement_group||"Not specified")+'</dd></div></dl></article>',
        (strategy.backups||[]).length?'<article class="module-source-record"><h4>Independent backup candidates</h4>'+(strategy.backups||[]).map(source=>'<p>'+sourceLink(source)+' · '+esc(source.provider||"Provider not specified")+' · '+esc(source.resolution||"Resolution not specified")+' · '+esc(source.integration_status||"status not reported")+'</p>').join("")+'</article>':'<article class="module-source-record"><h4>Independent backup candidates</h4><p>'+esc(strategy.backup_policy||"No directly comparable backup is configured.")+'</p></article>',
        (strategy.context_sources||[]).length?'<article class="module-source-record"><h4>Context-only datasets · not substitutes</h4>'+(strategy.context_sources||[]).map(source=>'<p>'+sourceLink(source)+' · '+esc(source.provider||"Provider not specified")+' · '+esc(source.integration_status||"context only")+'</p>').join("")+'</article>':"",
        '<article class="module-source-record"><h4>Quality and fallback rules</h4><p>'+esc(strategy.quality_gate||"Quality gate not specified")+'</p><p>'+esc(strategy.scientific_limitations||"Scientific limitations not specified")+'</p><p><strong>Automatic substitution:</strong> disabled. Backup candidates are not claimed as downloaded or processed module products until their integration status changes.</p>'+(isHttps(strategy.provider_health_report_url)?'<p><a href="'+esc(strategy.provider_health_report_url)+'" target="_blank" rel="noopener noreferrer">Latest provider endpoint health report ↗</a></p>':"")+'</article>'
      ].join(""):"";
      const serviceMeta=[item.type?'<span><strong>Layer type</strong> '+esc(item.type.toUpperCase())+'</span>':"",item.attribution?'<span><strong>Source attribution</strong> '+esc(item.attribution)+'</span>':""].filter(Boolean).join("");
      return '<article class="country-module-card" data-module-id="'+esc(item.id)+'" data-status="'+esc(item.status)+'"><div class="country-module-card-top"><span>'+esc(statusLabel(item))+'</span><i class="ph ph-globe"></i></div><h3>'+esc(item.name)+'</h3><p class="module-plain-summary">'+esc(item.plain)+'</p><button class="module-action" type="button" data-module-action="'+esc(item.id)+'">'+esc(item.actionLabel)+'</button><details class="module-evidence"><summary>Evidence, method & limitations</summary><p class="module-evidence-note">'+esc(note||item.summary)+'</p><div class="module-service-meta">'+serviceMeta+'</div><div class="module-source-list">'+sources+strategyRecords+'</div></details></article>';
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
        root.dataset.observationCount=String(observations.length);
        root.dataset.mappedObservationCount=String(mappedObservations);
        root.dataset.aoiPublished="true";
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
      // Keep the map readable: only one thematic overlay may be active at a time.
      // Base-map imagery/topography is managed separately and is not affected.
      for(const other of layerRecords){
        if(other.id===id)continue;
        const otherLayer=activeLayers.get(other.id);
        if(otherLayer&&map.hasLayer(otherLayer))map.removeLayer(otherLayer);
        const otherCheckbox=document.querySelector('[data-layer-toggle="'+CSS.escape(other.id)+'"]');
        if(otherCheckbox)otherCheckbox.checked=false;
        const otherAction=document.querySelector('[data-module-action="'+CSS.escape(other.id)+'"]');
        if(otherAction)otherAction.textContent=other.actionLabel||"SHOW LAYER";
      }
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
    // Keep the native checkbox state authoritative after layer and legend updates.
    // This prevents an asynchronous layer/legend refresh from leaving the control
    // visually out of sync with the requested enabled state.
    if(checkbox)checkbox.checked=Boolean(enabled);
  }
  function svgLine(values,width=720,height=180,pad=28){
    const nums=values.filter(Number.isFinite);if(nums.length<2)return "";
    const min=Math.min(...nums),max=Math.max(...nums),span=max-min||1;
    return nums.map((v,i)=>((i/(nums.length-1))*(width-2*pad)+pad).toFixed(1)+","+((height-pad)-((v-min)/span)*(height-2*pad)).toFixed(1)).join(" ");
  }
  function renderInteractiveTools(){
    const grid=$("country-module-grid");if(!grid)return;
    const existing=$("national-data-tools");
    if(existing?.querySelector("#load-elevation-profile"))return;
    // Recover an incomplete stale tool container instead of treating its presence as success.
    existing?.remove();
    const section=document.createElement("section");section.id="national-data-tools";section.className="national-data-tools";
    section.innerHTML='<article class="national-tool-card"><div class="eyebrow">ELEVATION PROFILE · PUBLISHED DEM SAMPLES</div><h3>West–east terrain transect</h3><p>Sampled elevations along 39.5° N. This is a profile, not a 3D DEM surface.</p><button type="button" id="load-elevation-profile">GENERATE ELEVATION PROFILE</button><div id="elevation-profile-result" class="national-tool-result">Profile not loaded.</div></article><article class="national-tool-card national-terrain-card"><div class="eyebrow">3D TERRAIN · SAMPLED ELEVATION GRID</div><h3>Turkmenistan 3D terrain preview</h3><p>A 3D model of Turkmenistan itself: the country outline forms one continuous terrain surface, and each grid point is raised according to its Copernicus DEM elevation. The low, broad Karakum interior contrasts with higher relief along the Kopet Dag border and around Köýtendag. This is a 720 × 540 national overview (~1.65 km grid), not a building model or a 30 m detailed view. Drag to rotate; scroll to zoom.</p><button type="button" id="load-terrain-mesh">BUILD 3D TERRAIN</button><div id="terrain-mesh-result" class="national-tool-result">3D terrain not loaded.</div></article><article class="national-tool-card"><div class="eyebrow">CLIMATE SERIES · ERA5-LAND</div><h3>Turkmenistan city climate series</h3><p>Daily mean 2 m air temperature and precipitation from reanalysis; not station observations.</p><label class="national-tool-select-label" for="climate-location">REFERENCE LOCATION</label><select id="climate-location"><option value="all">Compare all five cities</option><option value="37.9601,58.3261">Ashgabat</option><option value="40.0222,52.9552">Turkmenbashi</option><option value="41.8363,59.9666">Dashoguz</option><option value="37.6000,61.8333">Mary</option><option value="39.0733,63.5786">Turkmenabat</option></select><button type="button" id="load-climate-series">LOAD LAST 12 MONTHS</button><div id="climate-series-result" class="national-tool-result">Climate series not loaded.</div><div class="eyebrow">30-YEAR REFERENCE CLIMATOLOGY · ERA5-LAND + ERA5</div><p>Compare 1991–2020 temperature normals from ERA5-Land and precipitation normals from ERA5. These are reanalysis estimates, not official station normals.</p><button type="button" id="load-climate-normals">LOAD 1991–2020 CLIMATE NORMALS</button><div id="climate-normals-result" class="national-tool-result">Climate normals not loaded.</div></article><article class="national-tool-card national-compare-card"><div class="eyebrow">VISUAL NDVI DATE COMPARISON · NASA MODIS</div><h3>Compare two vegetation observations</h3><p>Choose season-matched dates to inspect the 250 m NDVI map side by side. This is a visual comparison, not a pixel-wise validated change product.</p><div class="compare-date-fields"><label for="ndvi-before-date">EARLIER DATE<select id="ndvi-before-date" disabled><option value="">Loading available dates…</option></select></label><label for="ndvi-after-date">LATER DATE<select id="ndvi-after-date" disabled><option value="">Loading available dates…</option></select></label></div><button type="button" id="load-ndvi-comparison">COMPARE DATES</button><div id="ndvi-compare-error" class="national-tool-result"></div><div class="ndvi-compare-grid"><div><strong>EARLIER</strong><div id="ndvi-before-map" class="ndvi-compare-map"></div></div><div><strong>LATER</strong><div id="ndvi-after-map" class="ndvi-compare-map"></div></div></div><small>NASA EOSDIS GIBS · MODIS Terra 8-day NDVI · 250 m · quality/season effects apply</small></article>';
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
      output.innerHTML='<div class="tool-stat-row"><strong>'+min.toFixed(0)+' m</strong><span>MINIMUM</span><strong>'+max.toFixed(0)+' m</strong><span>MAXIMUM</span></div><svg viewBox="0 0 720 180" role="img" aria-label="Elevation profile west to east"><path d="'+path+'" fill="none" stroke="currentColor" stroke-width="3" vector-effect="non-scaling-stroke"/><text x="28" y="168">'+minLon.toFixed(2)+'° E</text><text x="650" y="168">'+maxLon.toFixed(2)+'° E</text></svg><small>'+samples.length+' of 32 candidate positions; only in-country points shown · 39.5° N · '+esc(source)+' · '+esc(sourceResolution==null||!Number.isFinite(Number(sourceResolution))?"not reported":String(Number(sourceResolution)))+' m nominal DEM resolution</small>';
    }catch(error){output.textContent="Profile unavailable: "+error.message;}
    finally{button.disabled=false;}
  }
  async function loadTerrainMesh(){
    const output=$("terrain-mesh-result"),button=$("load-terrain-mesh");if(!output||!button)return;
    button.disabled=true;output.textContent="Loading the published Copernicus raster-derived terrain mesh…";
    try{
      const boundaryResult=await loadNationalBoundary();
      const geometry=boundaryResult.feature.type==="Feature"?boundaryResult.feature.geometry:boundaryResult.feature;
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
      const cache=await loadPublishedElevationCache();
      if(!cache?.mesh)throw new Error("published Copernicus DEM raster cache is unavailable: "+(publishedElevationCacheError?.message||"asset could not be loaded")+". Coarse API point samples are not used as a substitute.");
      const width=cache.mesh.width,height=cache.mesh.height,total=width*height,bounds=cache.mesh.bounds;
      const values=cache.mesh.elevations.map(Number);
      if(values.length!==total||values.some(value=>!Number.isFinite(value)))throw new Error("The published DEM mesh failed its dimensions or value checks");
      // The national mesh is a regular grid: derive coordinates from its bounds
      // instead of downloading 172,800 repeated {lat, lon} objects.
      const coords=Array.from({length:total},(_,index)=>{
        const row=Math.floor(index/width),col=index%width;
        return {
          lat:bounds.south+(bounds.north-bounds.south)*row/(height-1),
          lon:bounds.west+(bounds.east-bounds.west)*col/(width-1)
        };
      });
      const inside=coords.map(point=>isInsideCountry(point.lon,point.lat));
      let insideCount=0,min=Infinity,max=-Infinity;
      for(let index=0;index<total;index++){
        if(!inside[index])continue;
        insideCount++;
        const value=values[index];
        if(value<min)min=value;
        if(value>max)max=value;
      }
      if(insideCount<5000)throw new Error("The country boundary overlaps too few DEM mesh points");
      const insideValuesCount=insideCount,span=max-min||1;
      // Bounds are already carried by the compact regular-grid asset. Avoid
      // spreading 172,800 values into Math.min/Math.max argument lists.
      const minLon=bounds.west,maxLon=bounds.east,minLat=bounds.south,maxLat=bounds.north;
      const meanLat=(minLat+maxLat)/2,lonKm=111.32*Math.cos(meanLat*Math.PI/180)*(maxLon-minLon),latKm=111.32*(maxLat-minLat);
      const horizontalSpanKm=Math.max(lonKm,latKm),verticalScale=8;
      const point=(row,col)=>{
        const index=row*width+col,p=coords[index];
        return [
          ((p.lon-minLon)*111.32*Math.cos(meanLat*Math.PI/180)/horizontalSpanKm)*2-lonKm/horizontalSpanKm,
          (((values[index]-min)/1000)/horizontalSpanKm)*2*verticalScale,
          ((p.lat-minLat)*111.32/horizontalSpanKm)*2-latKm/horizontalSpanKm
        ];
      };
      const positions=[],colors=[],normals=[],indices=[],slopeSamples=[];
      for(let row=1;row<height-1;row++)for(let col=1;col<width-1;col++){
        const index=row*width+col;
        if(!inside[index]||!inside[index-1]||!inside[index+1]||!inside[index-width]||!inside[index+width])continue;
        const dx=111320*Math.cos(coords[index].lat*Math.PI/180)*(coords[index+1].lon-coords[index-1].lon);
        const dy=111320*(coords[index+width].lat-coords[index-width].lat);
        if(dx>0&&dy>0)slopeSamples.push(Math.atan(Math.hypot((values[index+1]-values[index-1])/dx,(values[index+width]-values[index-width])/dy))*180/Math.PI);
      }
      if(!slopeSamples.length)throw new Error("No valid in-country slope samples could be calculated");
      const meanSlope=slopeSamples.reduce((sum,value)=>sum+value,0)/slopeSamples.length,maxSlope=slopeSamples.reduce((maximum,value)=>Math.max(maximum,value),-Infinity);
      const colorAt=h=>h<.24?[.30+.20*h,.34+.20*h,.22+.08*h]:h<.62?[.36+.22*((h-.24)/.38),.39+.17*((h-.24)/.38),.25+.08*((h-.24)/.38)]:[.58+.22*((h-.62)/.38),.56+.20*((h-.62)/.38),.47+.24*((h-.62)/.38)];
      for(let row=0;row<height;row++)for(let col=0;col<width;col++){
        const index=row*width+col,p=point(row,col),left=point(row,Math.max(0,col-1)),right=point(row,Math.min(width-1,col+1)),up=point(Math.max(0,row-1),col),down=point(Math.min(height-1,row+1),col);
        const dx=[right[0]-left[0],right[1]-left[1],right[2]-left[2]],dz=[down[0]-up[0],down[1]-up[1],down[2]-up[2]];
        let nx=dx[1]*dz[2]-dx[2]*dz[1],ny=dx[2]*dz[0]-dx[0]*dz[2],nz=dx[0]*dz[1]-dx[1]*dz[0],nl=Math.hypot(nx,ny,nz)||1;if(ny<0){nx=-nx;ny=-ny;nz=-nz;}
        positions.push(...p);colors.push(...colorAt((values[index]-min)/span));normals.push(nx/nl,ny/nl,nz/nl);
        if(row<height-1&&col<width-1){
          const a=index,b=index+width,cellInside=inside[a]&&inside[b]&&inside[a+1]&&inside[b+1]&&isInsideCountry((coords[a].lon+coords[b+1].lon)/2,(coords[a].lat+coords[b+1].lat)/2);
          if(cellInside)indices.push(a,a+1,b,a+1,b+1,b);
        }
      }
      if(indices.length<3000)throw new Error("Too few in-country DEM triangles were generated");
      const canvas=document.createElement("canvas");canvas.className="terrain-webgl-canvas";canvas.width=1100;canvas.height=650;canvas.setAttribute("aria-label","Interactive Copernicus DEM terrain model of Turkmenistan");
      output.innerHTML='<div class="terrain-viewer-toolbar"><span>3D ELEVATION SURFACE · '+fmt(total)+' GRID POINTS · '+esc(cache.source.toUpperCase())+'</span><button type="button" id="terrain-reset-view">RESET VIEW</button></div>';output.appendChild(canvas);
      const gl=canvas.getContext("webgl",{antialias:true,alpha:false});if(!gl)throw new Error("WebGL is unavailable on this device");
      const vs="attribute vec3 aPosition;attribute vec3 aColor;attribute vec3 aNormal;uniform float uYaw;uniform float uPitch;uniform float uZoom;varying vec3 vColor;varying vec3 vNormal;varying float vHeight;void main(){float cy=cos(uYaw),sy=sin(uYaw),cp=cos(uPitch),sp=sin(uPitch);vec3 p=aPosition;float rx=p.x*cy-p.z*sy;float rz=p.x*sy+p.z*cy;float ry=p.y*cp-rz*sp;float depth=p.y*sp+rz*cp;float perspective=1.0/(1.85+depth*0.34);gl_Position=vec4(rx*1.55*perspective*uZoom,ry*1.38*perspective*uZoom,depth*0.10,1.0);vec3 n=vec3(aNormal.x*cy-aNormal.z*sy,aNormal.y*cp-(aNormal.x*sy+aNormal.z*cy)*sp,aNormal.y*sp+(aNormal.x*sy+aNormal.z*cy)*cp);vNormal=normalize(n);vColor=aColor;vHeight=aPosition.y;}";
      const fs="precision mediump float;varying vec3 vColor;varying vec3 vNormal;varying float vHeight;void main(){vec3 light=normalize(vec3(-0.45,0.82,0.58));float diffuse=max(dot(normalize(vNormal),light),0.0);float shade=0.42+0.68*diffuse;float rim=0.92+0.08*clamp(vHeight,0.0,1.0);gl_FragColor=vec4(vColor*shade*rim,1.0);}";
      const shader=(type,source)=>{const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh)||"Terrain shader compilation failed");return sh;};
      const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||"Terrain shader link failed");
      gl.useProgram(program);
      const bind=(name,data)=>{const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);const location=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(location);gl.vertexAttribPointer(location,3,gl.FLOAT,false,0,0);};
      bind("aPosition",positions);bind("aColor",colors);bind("aNormal",normals);
      // The 720 × 540 mesh has more than 65,535 vertices. Uint16 indices
      // silently wrap and connect the wrong terrain points; require the WebGL
      // extension that enables full 32-bit element indices.
      const uintIndexExtension=gl.getExtension("OES_element_index_uint");
      if(!uintIndexExtension)throw new Error("This browser's WebGL implementation does not support 32-bit terrain mesh indices");
      const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(indices),gl.STATIC_DRAW);
      gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.clearColor(.055,.085,.068,1);
      const yawLoc=gl.getUniformLocation(program,"uYaw"),pitchLoc=gl.getUniformLocation(program,"uPitch"),zoomLoc=gl.getUniformLocation(program,"uZoom");
      // Geographic north is +Z. A negative camera pitch keeps +Z toward the top of the initial view.
      let yaw=0,pitch=-.72,zoom=1,dragging=false,lastX=0,lastY=0;
      const draw=()=>{const dpr=Math.min(window.devicePixelRatio||1,2),w=Math.max(1,Math.floor(canvas.clientWidth*dpr)),h=Math.max(1,Math.floor(canvas.clientHeight*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(yawLoc,yaw);gl.uniform1f(pitchLoc,pitch);gl.uniform1f(zoomLoc,zoom);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_INT,0);};
      canvas.addEventListener("pointerdown",event=>{dragging=true;lastX=event.clientX;lastY=event.clientY;canvas.setPointerCapture(event.pointerId);});
      canvas.addEventListener("pointermove",event=>{if(!dragging)return;yaw+=(event.clientX-lastX)*.006;pitch=Math.max(-1.35,Math.min(1.35,pitch+(event.clientY-lastY)*.005));lastX=event.clientX;lastY=event.clientY;draw();});
      canvas.addEventListener("pointerup",()=>dragging=false);canvas.addEventListener("pointercancel",()=>dragging=false);
      canvas.addEventListener("wheel",event=>{event.preventDefault();zoom=Math.max(.72,Math.min(1.55,zoom+(event.deltaY<0?.06:-.06)));draw();},{passive:false});
      $("terrain-reset-view").addEventListener("click",()=>{yaw=0;pitch=-.72;zoom=1;draw();});
      if("ResizeObserver" in window)new ResizeObserver(draw).observe(canvas);draw();
      const spacing=Number(cache.mesh.approx_spacing_km)||Math.max(lonKm/(width-1),latKm/(height-1));
      const legend=document.createElement("div");legend.className="terrain-legend";legend.innerHTML='<div class="terrain-compass"><strong>N</strong><span>↑</span></div><div class="terrain-height-key"><div><span>LOWER GROUND</span><span>HIGHER GROUND</span></div><i></i></div><p>One surface of Turkmenistan: the outline is the country; height comes from Copernicus elevation pixels. Central Karakum is mostly low and gently sloping; the Kopet Dag border and Köýtendag area rise higher.</p>';output.appendChild(legend);const stats=document.createElement("small");stats.className="terrain-model-caption";stats.textContent=fmt(insideValuesCount)+" in-country raster samples · "+min.toFixed(0)+"–"+max.toFixed(0)+" m · mean sampled slope "+meanSlope.toFixed(1)+"°, max "+maxSlope.toFixed(1)+"° · national mesh spacing ~"+spacing.toFixed(1)+" km · source raster: "+cache.source+" · vertical display scale " + verticalScale + "× (metres converted to kilometres) · drag to rotate · scroll to zoom · boundary: "+boundaryResult.label+"; generalised administrative reference, not legal survey";output.appendChild(stats);
    }catch(error){
      const note=document.createElement("p");note.className="terrain-model-caption";note.textContent="3D terrain unavailable: "+error.message;output.replaceChildren(note);
    }finally{button.disabled=false;}
  }
  async function loadClimateNormals(){
    const output=$("climate-normals-result"),button=$("load-climate-normals");if(!output||!button)return;
    button.disabled=true;output.textContent="Loading 1991–2020 ERA5-Land / ERA5 reference climatology…";
    const cities=[
      {name:"Ashgabat",coordinates:"37.9601,58.3261"},
      {name:"Turkmenbashi",coordinates:"40.0222,52.9552"},
      {name:"Dashoguz",coordinates:"41.8363,59.9666"},
      {name:"Mary",coordinates:"37.6000,61.8333"},
      {name:"Turkmenabat",coordinates:"39.0733,63.5786"}
    ];
    try{
      const selected=$("climate-location")?.value||cities[0].coordinates,targets=selected==="all"?cities:cities.filter(city=>city.coordinates===selected);
      if(!targets.length)throw new Error("Select a supported city or all five cities");
      const coordinates=targets.map(city=>city.coordinates.split(","));
      const requestDaily=async(model,variable)=>{
        const params=new URLSearchParams({latitude:coordinates.map(point=>point[0]).join(","),longitude:coordinates.map(point=>point[1]).join(","),
          start_date:"1991-01-01",end_date:"2020-12-31",daily:variable,timezone:"UTC",models:model});
        const url="https://archive-api.open-meteo.com/v1/archive?"+params.toString();let lastError=null;
        for(let attempt=0;attempt<4;attempt++){
          try{
            const response=await fetch(url,{signal:AbortSignal.timeout(60000),cache:"no-store"});
            if(!response.ok){
              if((response.status===429||response.status>=500)&&attempt<3){
                const retryAfter=Number(response.headers.get("Retry-After"));
                await wait(Number.isFinite(retryAfter)&&retryAfter>0?Math.min(retryAfter*1000,30000):2000*Math.pow(2,attempt));continue;
              }
              throw new Error("Open-Meteo "+model+" HTTP "+response.status);
            }
            const payload=await response.json(),records=Array.isArray(payload)?payload:[payload];
            if(records.length!==targets.length||records.some(record=>!Array.isArray(record?.daily?.time)||!Array.isArray(record?.daily?.[variable])))throw new Error("Open-Meteo "+model+" returned incomplete "+variable+" data");
            return records;
          }catch(error){lastError=error;if(attempt>=3)throw error;await wait(1500*Math.pow(2,attempt));}
        }
        throw lastError||new Error("Open-Meteo "+model+" returned no data");
      };
      output.textContent="Loading ERA5-Land temperature and ERA5 precipitation for "+targets.length+" location(s)…";
      const [temperatureRecords,precipitationRecords]=await Promise.all([
        requestDaily("era5_land","temperature_2m_mean"),requestDaily("era5","precipitation_sum")
      ]);
      const series=targets.map((city,index)=>{
        const tempDaily=temperatureRecords[index].daily,rainDaily=precipitationRecords[index].daily;
        const tempByMonth=new Map(),rainByMonth=new Map(),tempByYear=new Map(),rainByYear=new Map();
        const collect=(daily,variable,monthly,annual)=>{
          const dates=daily.time||[],values=daily[variable]||[];
          for(let i=0;i<Math.min(dates.length,values.length);i++){
            const date=dates[i],value=values[i];if(!date||!Number.isFinite(value))continue;
            const year=date.slice(0,4),month=Number(date.slice(5,7)),ym=year+"-"+String(month).padStart(2,"0");
            const mb=monthly.get(ym)||{sum:0,count:0};mb.sum+=value;mb.count++;monthly.set(ym,mb);
            const yb=annual.get(year)||{sum:0,count:0};yb.sum+=value;yb.count++;annual.set(year,yb);
          }
        };
        collect(tempDaily,"temperature_2m_mean",tempByMonth,tempByYear);
        collect(rainDaily,"precipitation_sum",rainByMonth,rainByYear);
        const months=Array.from({length:12},(_,i)=>{
          const month=i+1;
          const validYears=(monthly,predicate)=>[...monthly.entries()].filter(([key,value])=>{
            const year=Number(key.slice(0,4)),keyMonth=Number(key.slice(5,7));
            if(keyMonth!==month)return false;
            const daysInMonth=new Date(Date.UTC(year,keyMonth,0)).getUTCDate();
            return predicate(value.count,daysInMonth);
          }).map(([,value])=>value);
          const tempYears=validYears(tempByMonth,(count,days)=>count>=Math.ceil(days*.8));
          const rainYears=validYears(rainByMonth,(count,days)=>count===days);
          if(tempYears.length<20)throw new Error(city.name+": fewer than 20 valid ERA5-Land temperature years for month "+month+" ("+tempYears.length+"/30)");
          if(rainYears.length<20)throw new Error(city.name+": fewer than 20 complete ERA5 precipitation years for month "+month+" ("+rainYears.length+"/30)");
          return {month,temp:tempYears.reduce((sum,value)=>sum+value.sum/value.count,0)/tempYears.length,
            rain:rainYears.reduce((sum,value)=>sum+value.sum,0)/rainYears.length,tempYears:tempYears.length,rainYears:rainYears.length};
        });
        const completeTempYears=[...tempByYear.entries()].filter(([year,value])=>value.count>=330).map(([,value])=>value);
        const completeRainYears=[...rainByYear.entries()].filter(([year,value])=>value.count===(Date.UTC(Number(year)+1,0,1)-Date.UTC(Number(year),0,1))/86400000).map(([,value])=>value);
        if(completeTempYears.length<20)throw new Error(city.name+": fewer than 20 sufficiently complete ERA5-Land annual temperature records");
        if(completeRainYears.length<20)throw new Error(city.name+": fewer than 20 complete ERA5 annual precipitation records");
        return {name:city.name,months,annualMean:completeTempYears.reduce((sum,value)=>sum+value.sum/value.count,0)/completeTempYears.length,
          annualRain:completeRainYears.reduce((sum,value)=>sum+value.sum,0)/completeRainYears.length,
          tempYears:completeTempYears.length,rainYears:completeRainYears.length};
      });
      const allTemps=series.flatMap(item=>item.months.map(month=>month.temp)),min=Math.floor(Math.min(...allTemps)),max=Math.ceil(Math.max(...allTemps)),span=max-min||1,pad=30,width=720,height=220;
      const dash=["","9 5","2 4","12 4 2 4","1 5"];
      const paths=series.map((item,index)=>{
        const points=item.months.map((month,i)=>((i/11)*(width-2*pad)+pad).toFixed(1)+","+((height-pad)-((month.temp-min)/span)*(height-2*pad)).toFixed(1)).join(" ");
        return '<polyline points="'+points+'" fill="none" stroke="'+SERIES_COLORS[index%SERIES_COLORS.length]+'" stroke-width="'+(index===0?3:2.4)+'" stroke-dasharray="'+dash[index]+'" vector-effect="non-scaling-stroke"/>';
      }).join("");
      const stats=series.map(item=>'<article><strong>'+esc(item.name)+'</strong><span>'+item.annualMean.toFixed(1)+' °C</span><small>1991–2020 annual mean · '+item.tempYears+'/30 years</small><span>'+item.annualRain.toFixed(0)+' mm</span><small>Mean annual precipitation · '+item.rainYears+'/30 years</small></article>').join("");
      const legend=series.map((item,index)=>'<span><i style="border-top-style:'+(index===0?"solid":index===1?"dashed":index===2?"dotted":index===3?"double":"dashed")+';border-top-color:'+SERIES_COLORS[index%SERIES_COLORS.length]+'"></i>'+esc(item.name)+'</span>').join("");
      const rainfall=series.map(item=>'<tr><th>'+esc(item.name)+'</th>'+item.months.map(month=>'<td>'+month.rain.toFixed(0)+'</td>').join("")+'</tr>').join("");
      const monthNames=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      output.innerHTML='<div class="climate-city-stat-grid">'+stats+'</div><div class="climate-chart-title"><strong>1991–2020 monthly mean 2 m air temperature · ERA5-Land</strong><small>Shared vertical scale: '+min+' to '+max+' °C</small></div><svg viewBox="0 0 720 220" role="img" aria-label="1991 to 2020 monthly mean air temperature normals for Turkmenistan cities">'+paths+'<text x="30" y="212">JAN</text><text x="650" y="212">DEC</text></svg><div class="climate-comparison-legend">'+legend+'</div><div class="climate-chart-title"><strong>Mean monthly precipitation normal · ERA5 (mm)</strong><small>Average monthly total across complete reference years. Monthly precipitation values are climatological averages, not forecasts.</small></div><div class="climate-rainfall-table-wrap"><table class="climate-rainfall-table"><thead><tr><th>City</th>'+monthNames.map(month=>'<th>'+month+'</th>').join("")+'</tr></thead><tbody>'+rainfall+'</tbody></table></div><small>1991–2020 reanalysis climatology · temperature: ERA5-Land (~0.1°); precipitation: ERA5 (~0.25°), because the Open-Meteo Historical Weather API does not provide precipitation variables for ERA5-Land. Monthly temperature averages use years with at least 80% valid daily values; precipitation normals use complete months. Annual summaries use at least 330 temperature days and complete precipitation years. Monthly precipitation values are climatological averages, not forecasts. These are model-based reference values, not official station normals.</small>';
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
    // climate-timeout-body-v3
    let climateTimeout;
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
      const climateController=new AbortController();
      const payload=await Promise.race([
        (async()=>{
          const response=await fetch("https://archive-api.open-meteo.com/v1/archive?"+params.toString(),{signal:climateController.signal});
          if(!response.ok)throw new Error("Climate API HTTP "+response.status);
          return response.json();
        })(),
        new Promise((_,reject)=>{climateTimeout=setTimeout(()=>{climateController.abort();reject(new Error("Climate API request timed out after 15 seconds"));},15000);})
      ]);
      const records=Array.isArray(payload)?payload:[payload];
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
    finally{if(climateTimeout)clearTimeout(climateTimeout);button.disabled=false;}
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