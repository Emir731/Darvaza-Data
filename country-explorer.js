(() => {
  "use strict";
  const CATALOG_URLS = [
    "https://raw.githubusercontent.com/Emir731/Darvaza-Data/main/geography/catalog.json",
    "https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/geography/catalog.json?download=true"
  ];
  const COUNTRY_BOUNDS = [[35.0,52.0],[43.0,67.5]];
  const MODULES = [
    {id:"topography",name:"Topographic Explorer",summary:"Terrain relief context and elevation profile.",source:"Esri World Hillshade · Copernicus DEM"},
    {id:"desertification",name:"Desertification Mapping",summary:"Season-aware vegetation condition screening.",source:"NASA MODIS Terra NDVI"},
    {id:"rivers",name:"River & Water Network",summary:"Mapped rivers, canals, streams and water bodies.",source:"OpenStreetMap · ODbL"},
    {id:"water",name:"Groundwater & Surface Water",summary:"Satellite surface-water observations and regional storage context.",source:"DLR SWIM · JRC · GRACE"},
    {id:"land-cover",name:"Land Cover Map",summary:"10 m land-cover classes for the 2021 reference year.",source:"ESA WorldCover"},
    {id:"geology",name:"Geological Explorer",summary:"Global active-fault compilation, not a complete lithology map.",source:"GEM Global Active Faults"},
    {id:"elevation-3d",name:"Elevation 3D Map",summary:"Interactive elevation cross-section; full 3D DEM mesh pending.",source:"Open-Meteo elevation · Copernicus DEM"},
    {id:"caspian-coast",name:"Caspian Coastal Geography",summary:"Satellite surface-water extent for coastal inspection.",source:"DLR SWIM · Landsat"},
    {id:"climate",name:"Climate Geography",summary:"Historical temperature and precipitation from reanalysis.",source:"ERA5-Land via Open-Meteo"},
    {id:"change-detection",name:"Geographic Change Detection",summary:"Time-enabled imagery for screening; validated deltas pending.",source:"NASA MODIS NDVI · Landsat"},
    {id:"temperature",name:"Temperature Explorer",summary:"Daily daytime land-surface temperature visualisation.",source:"NASA MODIS Terra LST"},
    {id:"darvaza",name:"Darvaza Watch",summary:"Crater-centred observations and exploratory raster products.",source:"Darvaza Watch pipeline"}
  ];
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let map=null, layerRecords=[], activeLayers=new Map();
  const statusLabel = item => item.type && item.url ? "MAP SERVICE" : item.status==="available" ? "DATA PUBLISHED" : item.status==="partial" ? "PARTIAL" : "SOURCE CATALOGUED";
  const isHttps = value => { try { return new URL(value).protocol==="https:"; } catch (_) { return false; } };
  const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
  function initMap(){
    const root=$("country-map");
    if(!root || !window.L){if($("country-map-status")) $("country-map-status").textContent="MAP LIBRARY UNAVAILABLE";return;}
    map=L.map(root,{preferCanvas:true,scrollWheelZoom:true,worldCopyJump:false,zoomControl:true,maxBounds:COUNTRY_BOUNDS,maxBoundsViscosity:.85});
    const topo=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",{maxZoom:18,attribution:"Basemap © Esri and contributors"});
    const imagery=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:18,attribution:"Imagery © Esri, Maxar and contributors"});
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
    const walk=value=>{if(!Array.isArray(value))return;if(value.length>=2 && typeof value[0]==="number" && typeof value[1]==="number"){coords.push(value);return;}value.forEach(walk);};
    walk(feature.geometry?.coordinates);
    return coords.some(([lon,lat])=>lon>=52 && lon<=67.5 && lat>=35 && lat<=43);
  }
  function makeLayer(record){
    if(!isHttps(record.url)||!map)return null;
    const attribution=esc(record.attribution||record.source||"Data provider");
    if(record.type==="tile")return L.tileLayer(record.url,{maxZoom:record.max_zoom||18,attribution});
    if(record.type==="wms")return L.tileLayer.wms(record.url,{layers:record.layers,format:"image/png",transparent:true,version:record.version||"1.3.0",time:record.time||undefined,opacity:Number.isFinite(record.opacity)?record.opacity:.82,crossOrigin:true,attribution});
    if(record.type==="geojson"){
      const layer=L.geoJSON(null,{filter:geometryIntersectsCountry,style:feature=>feature.properties?.style||{color:"#d9a441",weight:1.6,fillOpacity:.08},onEachFeature:(feature,item)=>{const p=feature.properties||{};const name=p.name||p.fault_name||p.id||"Mapped feature";item.bindPopup("<strong>"+esc(name)+"</strong><br>"+esc(p.waterway||p.natural||p.fault_type||p.activity||"Reference feature"));}});
      fetch(record.url,{cache:"force-cache"}).then(response=>{if(!response.ok)throw new Error("GeoJSON HTTP "+response.status);return response.json();}).then(data=>{if(data.type!=="FeatureCollection"||!Array.isArray(data.features))throw new Error("Invalid GeoJSON FeatureCollection");layer.addData(data);const row=document.querySelector('[data-layer-id="'+CSS.escape(record.id)+'"]');if(row){const note=row.querySelector(".layer-status");if(note)note.textContent=data.features.length+" FEATURES";}}).catch(error=>{console.warn("Geographic asset unavailable:",record.id,error);setLayerError(record.id,"DATA LOAD ERROR");});
      return layer;
    }
    return null;
  }
  function setLayerError(id,label){
    const row=document.querySelector('[data-layer-id="'+CSS.escape(id)+'"]');
    if(row){row.dataset.status="error";const status=row.querySelector(".layer-status");if(status)status.textContent=label;}
  }
  function renderModules(records){
    const list=$("country-layer-list"),cards=$("country-module-grid");
    if(!list||!cards)return;
    const merged=MODULES.map(base=>{const remote=records.find(item=>item.id===base.id)||{};return {...base,...remote,status:remote.status||"planned"};});
    layerRecords=merged;
    list.innerHTML=merged.map(item=>{
      const hasLayer=["available","partial"].includes(item.status)&&isHttps(item.url)&&["tile","wms","geojson"].includes(item.type);
      const timeControl=item.time_enabled?'<input class="layer-date" type="date" data-layer-date="'+esc(item.id)+'" aria-label="Select imagery date">':"";
      return '<div class="country-layer-row" data-layer-id="'+esc(item.id)+'" data-status="'+esc(item.status)+'"><label class="layer-check-wrap"><input type="checkbox" data-layer-toggle="'+esc(item.id)+'"'+(hasLayer?"":" disabled")+'><span class="layer-checkmark"></span></label><span class="layer-copy"><strong>'+esc(item.name)+'</strong><small>'+esc(item.source)+'</small>'+timeControl+'</span><span class="layer-status">'+statusLabel(item)+'</span></div>';
    }).join("");
    cards.innerHTML=merged.map(item=>{
      const source=item.datasets?.[0]?.url;
      return '<article class="country-module-card" data-status="'+esc(item.status)+'"><div class="country-module-card-top"><span>'+esc(statusLabel(item))+'</span><i class="ph ph-globe"></i></div><h3>'+esc(item.name)+'</h3><p>'+esc(item.summary)+'</p><small>'+esc(item.source)+'</small>'+(item.display_note?'<p class="country-module-note">'+esc(item.display_note)+'</p>':"")+(source&&isHttps(source)?'<a class="country-module-source" href="'+esc(source)+'" target="_blank" rel="noopener noreferrer">DATASET DETAILS ↗</a>':"")+'</article>';
    }).join("");
    list.querySelectorAll("[data-layer-toggle]").forEach(input=>input.addEventListener("change",()=>toggleLayer(input.dataset.layerToggle,input.checked)));
    list.querySelectorAll("[data-layer-date]").forEach(input=>input.addEventListener("change",()=>{
      const record=layerRecords.find(item=>item.id===input.dataset.layerDate);
      if(!record||!input.value)return;
      record.time=input.value;
      const layer=activeLayers.get(record.id);
      if(layer&&layer.setParams)layer.setParams({time:input.value});
    }));
    renderInteractiveTools();
  }
  function toggleLayer(id,enabled){
    const record=layerRecords.find(item=>item.id===id);if(!record||!map)return;
    if(enabled){
      let layer=activeLayers.get(id);if(!layer){layer=makeLayer(record);if(layer)activeLayers.set(id,layer);}
      if(layer){
        const row=document.querySelector('[data-layer-id="'+CSS.escape(id)+'"]');
        if(layer.off){layer.off("tileerror");layer.on("tileerror",()=>setLayerError(id,"SERVICE ERROR"));layer.on("tileload",()=>{if(row&&row.dataset.status==="error"){row.dataset.status=record.status;const status=row.querySelector(".layer-status");if(status)status.textContent=statusLabel(record);}});}
        layer.addTo(map);
      }
    }else{const layer=activeLayers.get(id);if(layer&&map.hasLayer(layer))map.removeLayer(layer);}
  }
  function svgLine(values,width=720,height=180,pad=28){
    const nums=values.filter(Number.isFinite);if(nums.length<2)return "";
    const min=Math.min(...nums),max=Math.max(...nums),span=max-min||1;
    return nums.map((v,i)=>((i/(nums.length-1))*(width-2*pad)+pad).toFixed(1)+","+((height-pad)-((v-min)/span)*(height-2*pad)).toFixed(1)).join(" ");
  }
  function renderInteractiveTools(){
    const grid=$("country-module-grid");if(!grid||$("national-data-tools"))return;
    const section=document.createElement("section");section.id="national-data-tools";section.className="national-data-tools";
    section.innerHTML='<article class="national-tool-card"><div class="eyebrow">ELEVATION PROFILE · OPEN-METEO</div><h3>West–east terrain transect</h3><p>Sampled elevations along 39.5° N. This is a profile, not a 3D DEM surface.</p><button type="button" id="load-elevation-profile">GENERATE ELEVATION PROFILE</button><div id="elevation-profile-result" class="national-tool-result">Profile not loaded.</div></article><article class="national-tool-card"><div class="eyebrow">CLIMATE SERIES · ERA5-LAND</div><h3>Ashgabat historical climate</h3><p>Daily mean 2 m air temperature and precipitation from reanalysis; not station observations.</p><button type="button" id="load-climate-series">LOAD LAST 12 MONTHS</button><div id="climate-series-result" class="national-tool-result">Climate series not loaded.</div></article>';
    grid.insertAdjacentElement("afterend",section);
    $("load-elevation-profile").addEventListener("click",loadElevationProfile);
    $("load-climate-series").addEventListener("click",loadClimateSeries);
  }
  async function loadElevationProfile(){
    const output=$("elevation-profile-result"),button=$("load-elevation-profile");if(!output||!button)return;
    button.disabled=true;output.textContent="Requesting elevation samples…";
    try{
      const latitudes=Array(32).fill("39.5").join(",");
      const longitudes=Array.from({length:32},(_,i)=>(52+(15.5*i/31)).toFixed(4)).join(",");
      const url="https://api.open-meteo.com/v1/elevation?latitude="+latitudes+"&longitude="+longitudes;
      const response=await fetch(url);if(!response.ok)throw new Error("Elevation API HTTP "+response.status);
      const data=await response.json();const values=Array.isArray(data.elevation)?data.elevation:[data.elevation];
      if(values.length<2||values.some(v=>!Number.isFinite(v)))throw new Error("Incomplete elevation samples");
      const points=svgLine(values);
      output.innerHTML='<div class="tool-stat-row"><strong>'+Math.min(...values).toFixed(0)+' m</strong><span>MINIMUM</span><strong>'+Math.max(...values).toFixed(0)+' m</strong><span>MAXIMUM</span></div><svg viewBox="0 0 720 180" role="img" aria-label="Elevation profile west to east"><polyline points="'+points+'" fill="none" stroke="currentColor" stroke-width="3" vector-effect="non-scaling-stroke"/><text x="28" y="168">52° E</text><text x="650" y="168">67.5° E</text></svg><small>32 sampled points · 39.5° N · Open-Meteo elevation service · source DEM varies by location</small>';
    }catch(error){output.textContent="Profile unavailable: "+error.message;}
    finally{button.disabled=false;}
  }
  async function loadClimateSeries(){
    const output=$("climate-series-result"),button=$("load-climate-series");if(!output||!button)return;
    button.disabled=true;output.textContent="Loading ERA5-Land daily series…";
    try{
      const end=new Date(Date.now()-5*86400000),start=new Date(end);start.setUTCDate(start.getUTCDate()-364);
      const iso=d=>d.toISOString().slice(0,10);
      const params=new URLSearchParams({latitude:"37.9601",longitude:"58.3261",start_date:iso(start),end_date:iso(end),daily:"temperature_2m_mean,precipitation_sum",timezone:"Asia/Ashgabat",models:"era5_land"});
      const response=await fetch("https://archive-api.open-meteo.com/v1/archive?"+params.toString());if(!response.ok)throw new Error("Climate API HTTP "+response.status);
      const data=await response.json(),days=data.daily?.time||[],temps=data.daily?.temperature_2m_mean||[],rain=data.daily?.precipitation_sum||[];
      const valid=temps.map((v,i)=>({date:days[i],temp:v,rain:rain[i]})).filter(x=>Number.isFinite(x.temp));
      if(valid.length<30)throw new Error("Insufficient daily climate records");
      const monthly=new Map();valid.forEach(x=>{const key=x.date.slice(0,7);const item=monthly.get(key)||{sum:0,count:0,rain:0};item.sum+=x.temp;item.count++;item.rain+=Number.isFinite(x.rain)?x.rain:0;monthly.set(key,item);});
      const means=[...monthly.entries()].map(([month,v])=>({month,temp:v.sum/v.count,rain:v.rain}));
      const average=valid.reduce((s,x)=>s+x.temp,0)/valid.length,totalRain=valid.reduce((s,x)=>s+(Number.isFinite(x.rain)?x.rain:0),0);
      output.innerHTML='<div class="tool-stat-row"><strong>'+average.toFixed(1)+' °C</strong><span>DAILY MEAN AVG.</span><strong>'+totalRain.toFixed(0)+' mm</strong><span>PRECIP. TOTAL</span></div><svg viewBox="0 0 720 180" role="img" aria-label="Monthly mean air temperature in Ashgabat"><polyline points="'+svgLine(means.map(x=>x.temp))+'" fill="none" stroke="currentColor" stroke-width="3" vector-effect="non-scaling-stroke"/><text x="28" y="168">'+esc(means[0].month)+'</text><text x="650" y="168">'+esc(means[means.length-1].month)+'</text></svg><small>'+valid.length+' daily records · '+esc(valid[0].date)+' to '+esc(valid[valid.length-1].date)+' · ERA5-Land ~0.1° reanalysis · Open-Meteo</small>';
    }catch(error){output.textContent="Climate series unavailable: "+error.message;}
    finally{button.disabled=false;}
  }
  async function loadCatalog(){
    let payload=null,lastError=null;
    for(let attempt=0;attempt<6;attempt++){
      for(const url of CATALOG_URLS){
        try{const response=await fetch(url,{cache:"no-store"});if(!response.ok)throw new Error("Catalogue HTTP "+response.status);const candidate=await response.json();if(candidate.schema_version!=="1.0.0"||!Array.isArray(candidate.modules))throw new Error("Unsupported catalogue schema");payload=candidate;break;}catch(error){lastError=error;}
      }
      if(payload)break;
      if(attempt<5)await wait(Math.min(1000*Math.pow(2,attempt),12000));
    }
    if(!payload){console.warn("Geography catalogue unavailable after six attempts:",lastError);if($("country-map-status"))$("country-map-status").textContent="BASEMAP READY · CATALOGUE UNAVAILABLE";renderModules([]);return;}
    if($("country-map-status"))$("country-map-status").textContent="DATA CATALOGUE CONNECTED";
    renderModules(payload.modules);
  }
  initMap();loadCatalog();
})();