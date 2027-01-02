(() => {
"use strict";
const AOI={lat:40.252,lon:58.439},DATA_URL="https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/manifest.json?download=true",PAGES_DATA_URL="./manifest-live.json",FALLBACK_DATA_URL="./manifest.json",HF_ASSET_BASE="https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/",PAGE_SIZE=15;
let all=[],page=1,lastManifest=null,activeManifestUrl=HF_ASSET_BASE,filters={search:"",source:"all",cloud:"all"};
const $=id=>document.getElementById(id),locale=()=>({tk:"tk-TM",tr:"tr-TR",ru:"ru-RU",en:"en-GB"}[document.documentElement.lang]||"en-GB"),fmt=v=>new Intl.NumberFormat(locale()).format(Number(v)||0);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const date=v=>{if(!v)return"—";const d=new Date(v);return isNaN(d)? "—":new Intl.DateTimeFormat(locale(),{day:"2-digit",month:"short",year:"numeric",timeZone:"UTC"}).format(d)};
const safeUrl=v=>{try{const u=new URL(v);return["https:","http:"].includes(u.protocol)?u.href:null}catch{return null}};const assetUrl=v=>{try{const raw=String(v??"").trim();if(!raw)return null;if(raw.startsWith("./site-assets/"))return new URL(raw,document.baseURI).href;const absolute=raw.startsWith("https://")||raw.startsWith("http://");let path=raw;if(!absolute){while(path.startsWith("/"))path=path.slice(1);}const u=new URL(path,activeManifestUrl);return["https:","http:"].includes(u.protocol)?u.href:null}catch{return null}};
function nav(){
  const b=$("mobile-menu-toggle"),close=$("sidebar-close");
  const setOpen=open=>{
    document.body.classList.toggle("nav-open",open);
    b?.setAttribute("aria-expanded",String(open));
    if(b){
      b.innerHTML=open?'<i class="ph ph-x"></i>':'<i class="ph ph-list"></i>';
      b.setAttribute("aria-label",open?"Close navigation":"Open navigation");
    }
  };
  b?.addEventListener("click",()=>setOpen(!document.body.classList.contains("nav-open")));
  close?.addEventListener("click",()=>setOpen(false));
  document.addEventListener("keydown",event=>{if(event.key==="Escape")setOpen(false)});
  document.addEventListener("click",event=>{
    if(document.body.classList.contains("nav-open") && event.target===document.body) setOpen(false);
  });
  document.querySelectorAll(".nav-link").forEach(a=>a.addEventListener("click",()=>{
    setOpen(false);
    document.querySelectorAll(".nav-link").forEach(n=>n.classList.toggle("active",n===a));
  }));
}
function showGlobeFallback(earth){
  earth.dataset.globeStatus="fallback";
  earth.dataset.controlsLocked="not-applicable";
  const label=earth.parentElement?.querySelector(".globe-tag");
  if(label)label.textContent="3D GLOBE UNAVAILABLE · SATELLITE VIEW ACTIVE";
  earth.innerHTML='<div class="globe-loading" role="status" aria-live="polite">3D GLOBE UNAVAILABLE · SATELLITE VIEW ACTIVE</div>';
}
function loadGlobeFallbackLibrary(){
  return new Promise(resolve=>{
    const script=document.createElement("script");
    script.src="https://cdn.jsdelivr.net/npm/globe.gl@2.45.0/dist/globe.gl.min.js";
    script.async=true;
    script.onload=()=>resolve(typeof window.Globe==="function");
    script.onerror=()=>resolve(false);
    document.head.appendChild(script);
  });
}
async function globe(){
  const root=$("map");
  if(!root)return;
  // Verified crater location (not the nearby village or camera viewpoint).
  const crater={lat:40.25258,lon:58.43933};
  root.innerHTML=
    '<div class="map-visual map-detail"><div id="crater-satellite" aria-label="Satellite imagery centred on the Darvaza gas crater"></div><div class="satellite-tag"><span class="satellite-live-dot"></span> DARVAZA · SATELLITE VIEW <span>40.25258 N / 58.43933 E</span></div></div>'+
    '<div class="map-visual map-globe"><div id="earth-globe" aria-label="3D Earth context view focused on Darvaza"></div><div class="globe-tag">3D EARTH · LOCKED TO DARVAZA</div></div>'+
    '<figure class="map-visual crater-photo"><img src="./site-assets/darvaza-crater-reference.jpg" alt="Close-up field photograph of the Darvaza gas crater" loading="eager" decoding="async"><figcaption>CRATER REFERENCE · FIELD PHOTOGRAPH <a href="https://commons.wikimedia.org/wiki/File:Darvaza_Gas_Crater_(42435082502).jpg" target="_blank" rel="noopener noreferrer">John Pavelka · CC BY 2.0</a></figcaption></figure>';
  root.dataset.view="darvaza-locked";
  const detail=$("crater-satellite");
  if(window.L){
    // Zoom 18 frequently returns provider "not available" placeholder tiles in this
    // remote desert AOI. Start at a native imagery zoom instead of magnifying blanks.
    const map=L.map(detail,{zoomControl:false,scrollWheelZoom:false,dragging:false,doubleClickZoom:false,touchZoom:false,boxZoom:false,keyboard:false,attributionControl:true,preferCanvas:true}).setView([crater.lat,crater.lon],15);
    detail.dataset.mapLocked=String(
      !map.dragging.enabled()&&!map.scrollWheelZoom.enabled()&&
      !map.doubleClickZoom.enabled()&&!map.touchZoom.enabled()&&
      !map.boxZoom.enabled()&&!map.keyboard.enabled()
    );
    let esriErrors=0,sentinelErrors=0,esriLoaded=false,sentinelLoaded=false;
    let baseLayer,fallbackTimer,osmTimer,fallbackUsed=false,osmUsed=false;
    const esri=L.tileLayer("https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{minZoom:3,maxZoom:17,maxNativeZoom:17,attribution:"Imagery © Esri, Maxar, Earthstar Geographics",crossOrigin:true,updateWhenIdle:true,keepBuffer:2});
    const sentinel=L.tileLayer("https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/g/{z}/{y}/{x}.jpg",{minZoom:3,maxZoom:17,maxNativeZoom:14,attribution:"Sentinel-2 cloudless mosaic © EOX / ESA",crossOrigin:true,updateWhenIdle:true,keepBuffer:2});
    const osm=L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap contributors",crossOrigin:true});
    const sourceNote=message=>{
      let note=detail.querySelector(".map-source-note");
      if(!note){note=document.createElement("div");note.className="map-source-note";detail.appendChild(note)}
      note.textContent=message;
    };
    const showOsm=()=>{
      if(osmUsed||sentinelLoaded)return;
      osmUsed=true;clearTimeout(osmTimer);clearTimeout(fallbackTimer);
      if(map.hasLayer(esri))map.removeLayer(esri);
      if(map.hasLayer(sentinel))map.removeLayer(sentinel);
      baseLayer=osm.addTo(map);
      detail.dataset.osmFallback="true";
      sourceNote("SATELLITE LAYERS UNAVAILABLE · OPEN MAP FALLBACK");
    };
    const showFallback=()=>{
      if(fallbackUsed||osmUsed||esriLoaded)return;
      fallbackUsed=true;clearTimeout(fallbackTimer);
      if(map.hasLayer(esri))map.removeLayer(esri);
      baseLayer=sentinel.addTo(map);
      detail.dataset.imageryFallback="true";
      sourceNote("SENTINEL-2 CLOUDLESS MOSAIC · FALLBACK");
      osmTimer=setTimeout(()=>{if(!sentinelLoaded)showOsm()},10000);
    };
    baseLayer=esri.addTo(map);
    esri.on("tileload",()=>{esriLoaded=true;clearTimeout(fallbackTimer)});
    esri.on("tileerror",()=>{esriErrors++;if(esriErrors>=3&&!esriLoaded)showFallback()});
    sentinel.on("tileload",()=>{sentinelLoaded=true;clearTimeout(osmTimer)});
    sentinel.on("tileerror",()=>{sentinelErrors++;if(sentinelErrors>=3&&!sentinelLoaded)showOsm()});
    fallbackTimer=setTimeout(()=>{if(!esriLoaded)showFallback()},12000);
    L.circle([crater.lat,crater.lon],{radius:45,color:"#f2bd56",weight:2,fillColor:"#f2bd56",fillOpacity:.10}).addTo(map);
    L.circleMarker([crater.lat,crater.lon],{radius:5,color:"#101713",weight:2,fillColor:"#f2bd56",fillOpacity:1}).addTo(map).bindTooltip("DARVAZA GAS CRATER",{permanent:true,direction:"top",offset:[0,-8],className:"crater-tooltip"});
    const refresh=()=>{map.invalidateSize({pan:false});if(map.getZoom()>17)map.setZoom(17,{animate:false})};
    requestAnimationFrame(refresh);
    setTimeout(refresh,250);
    setTimeout(refresh,900);
    setTimeout(refresh,1800);
    if(typeof ResizeObserver!=="undefined"){const ro=new ResizeObserver(refresh);ro.observe(root);ro.observe(detail)}
    addEventListener("resize",refresh,{passive:true});
    addEventListener("orientationchange",()=>setTimeout(refresh,250),{passive:true});
  }else{
    detail.innerHTML='<div class="globe-loading">SATELLITE MAP LIBRARY UNAVAILABLE · SEE CRATER PHOTO BELOW</div>';
  }
  const earth=$("earth-globe");
  if(typeof window.Globe!=="function")await loadGlobeFallbackLibrary();
  if(typeof window.Globe==="function"){
    try{
      const g=window.Globe()(earth)
        .globeImageUrl("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg")
        .backgroundColor("rgba(0,0,0,0)")
        .showAtmosphere(true).atmosphereColor("#9cbd9b").atmosphereAltitude(.13)
        .pointsData([{lat:crater.lat,lng:crater.lon,size:.42,color:"#f2bd56"}])
        .pointAltitude(.012).pointRadius("size").pointColor("color")
        .pointLabel(()=>"Darvaza gas crater · Turkmenistan")
        .ringsData([{lat:crater.lat,lng:crater.lon,maxR:1.5}])
        .ringColor(() =>"#f2bd56").ringMaxRadius("maxR").ringPropagationSpeed(0).ringRepeatPeriod(0);
      const resize=()=>g.width(earth.clientWidth).height(earth.clientHeight);
      resize();addEventListener("resize",resize,{passive:true});
      g.pointOfView({lat:crater.lat,lng:crater.lon,altitude:1.8},0);
      g.pointOfView({lat:crater.lat,lng:crater.lon,altitude:.38},2200);
      const controls=g.controls();
      controls.enabled=false;controls.enableZoom=false;controls.enableRotate=false;controls.enablePan=false;
      earth.dataset.controlsLocked=String(
        !controls.enabled&&!controls.enableZoom&&!controls.enableRotate&&!controls.enablePan
      );
      earth.dataset.globeStatus="ready";
      earth.dataset.centerLat=String(crater.lat);
      earth.dataset.centerLon=String(crater.lon);
    }catch(e){
      console.warn("3D globe unavailable; satellite view remains active:",e);
      showGlobeFallback(earth);
    }
  }else{
    showGlobeFallback(earth);
  }
}
function metrics(m){
 const obs=m.observations||[],sources=m.sources||[],runs=m.pipeline_runs||[];
 const processed=obs.filter(x=>x.processed_at&&!["catalogue-discovery/","firms-discovery/"].some(prefix=>String(x.processing_version||"").startsWith(prefix)));
 const candidateScenes=(m.time_series||{}).crater_segmentation?.candidate_scenes||[];
 const pairs=(m.change_products&&m.change_products.length?m.change_products:m.before_after_pairs)||[];
 const assets=processed.flatMap(x=>x.assets||[]);
 const candidateAssets=candidateScenes.flatMap(x=>x.assets||[]);
 const pairAssets=pairs.flatMap(p=>Object.values(p.assets||{})).filter(v=>typeof v==="string"&&v.length);
 const candidatePreviews=candidateAssets.filter(a=>String(a.href||"").toLowerCase().endsWith(".png")).length;
 const candidateFiles=candidateAssets.length-candidatePreviews;
 const previews=assets.filter(a=>a.role==="preview").length+pairAssets.filter(v=>v.toLowerCase().endsWith(".png")).length+candidatePreviews;
 const cogs=assets.filter(a=>a.role==="cog").length+pairAssets.filter(v=>/\.tiff?$/i.test(v)).length;
 const productCount=previews+cogs+candidateFiles;
 $("metric-observations").textContent=fmt(obs.length);
 $("metric-processed").textContent=fmt(processed.length+candidateScenes.length);
 $("metric-products").textContent=fmt(productCount);
 $("metric-sources").textContent=fmt(sources.filter(x=>Number(x.scene_count)>0).length);
 $("metric-runs").textContent=fmt(runs.filter(x=>x.status==="success").length);
 $("metric-observations-note").textContent=m._feedSource==="Repository backup snapshot"?"Repository backup snapshot · "+date(m.generated_at)+" · canonical feed unavailable":m._feedSource==="GitHub Pages live snapshot"?"Live dataset snapshot · "+date(m.generated_at):"Catalogue records · "+(m.is_sample?"sample data":"published manifest");
 const foot=document.querySelector("#metric-products")?.parentElement?.querySelector(".metric-foot");
 if(foot)foot.textContent=fmt(previews)+" previews · "+fmt(cogs)+" COGs · "+fmt(candidateFiles)+" candidate files";
 $("last-updated").textContent=m.generated_at?"UPDATED "+date(m.generated_at).toUpperCase()+(m._feedSource==="Repository backup snapshot"?" · BACKUP":""):"UPDATE TIME UNKNOWN";
}
function renderRasterProducts(m){
 const root=$("raster-products"),status=$("analysis-status");
 if(!root)return;
 const observations=(m.observations||[])
  .filter(x=>x.processed_at&&!["catalogue-discovery/","firms-discovery/"].some(prefix=>String(x.processing_version||"").startsWith(prefix)))
  .map(observation=>({
   observation,
   previews:(observation.assets||[]).filter(a=>a.role==="preview"&&assetUrl(a.href)),
   cogs:(observation.assets||[]).filter(a=>a.role==="cog"&&assetUrl(a.href))
  }))
  .filter(x=>x.previews.length);
 const candidateScenes=((m.time_series||{}).crater_segmentation?.candidate_scenes||[])
  .map(scene=>({
   observation:{source_id:"sentinel-2-l2a",scene_id:scene.scene_id,acquired_at:scene.acquired_at,valid_pixel_pct:scene.valid_pixel_pct},
   previews:(scene.assets||[]).filter(a=>String(a.href||"").toLowerCase().endsWith(".png")&&assetUrl(a.href)).map((a,i)=>({id:scene.scene_id+"-candidate-"+i,role:"preview",href:a.href,title:a.title||"Sentinel-2 candidate preview"})),
   cogs:[]
  }))
  .filter(x=>x.previews.length);
 const scenes=[...observations,...candidateScenes].sort((a,b)=>new Date(b.observation.acquired_at)-new Date(a.observation.acquired_at));
 const displayedScenes=scenes.slice(0,20);
 if(!scenes.length){
  root.innerHTML='<div class="raster-empty"><i class="ph ph-image"></i><div><strong>No processed raster products published</strong><p>Catalogue records are available, but no processed raster previews are currently linked to the public manifest.</p></div></div>';
  if(status)status.innerHTML='<span class="analysis-status-dot"></span><div><strong>CATALOGUE AVAILABLE · RASTER PRODUCTS PENDING</strong><p>Only observations with published preview assets are shown here.</p></div>';
  return;
 }
 if(status)status.innerHTML='<span class="analysis-status-dot"></span><div><strong>EXPLORATORY RASTERS PUBLISHED · VALIDATION PENDING</strong><p>'+fmt(scenes.length)+' processed scenes have raster previews. Products are exploratory and are not independently validated crater measurements.</p></div>';
 root.innerHTML='<div class="raster-products-heading"><span>SHOWING '+fmt(displayedScenes.length)+' OF '+fmt(scenes.length)+' PROCESSED SCENES</span><span>MULTI-SENSOR · EXPLORATORY PRODUCTS</span></div><div class="raster-scene-grid">'+displayedScenes.map(({observation,previews,cogs})=>{
  const valid=observation.optical_valid_pixel_pct??observation.valid_pixel_pct;
  const thermal=observation.thermal_valid_pixel_pct;
  const metric=[valid==null?null:'VALID PIXELS: '+Number(valid).toFixed(1)+'%',thermal==null?null:'THERMAL VALID: '+Number(thermal).toFixed(1)+'%'].filter(Boolean).join(' · ')||'PROCESSING METADATA PUBLISHED';
  const previewCards=previews.map(preview=>{
   const cogId=preview.id.replace(/-preview$/,'-cog');
   const cog=cogs.find(a=>a.id===cogId);
   const href=assetUrl(preview.href),cogHref=cog?assetUrl(cog.href):null;
   const label=String(preview.title||preview.id).replace(/ preview.*$/i,'');
   return '<article class="raster-product-card"><a class="raster-preview-link" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(href)+'" loading="lazy" alt="'+esc(label)+' preview for '+esc(observation.scene_id)+'"></a><div class="raster-product-info"><strong>'+esc(label)+'</strong>'+(cogHref?'<a class="raster-cog-link" href="'+esc(cogHref)+'" target="_blank" rel="noopener noreferrer">OPEN COG <i class="ph ph-arrow-up-right"></i></a>':'')+'</div></article>';
  }).join("");
  const sensor=String(observation.source_id||"satellite").replaceAll("-"," ").toUpperCase();
  return '<article class="raster-scene-card"><div class="raster-scene-heading"><div><div class="raster-product-date">'+esc(sensor)+' · '+esc(date(observation.acquired_at))+' · '+esc(metric)+'</div><strong>'+esc(observation.scene_id)+'</strong></div><span>EXPLORATORY</span></div><div class="raster-product-grid">'+previewCards+'</div></article>';
 }).join("")+'</div><p class="raster-disclaimer">Products are sensor-specific. Landsat ST_B10 (Landsat 8/9) or ST_B6 (Landsat 4-7) is land-surface temperature, not flame or crater-core temperature; Sentinel-1 backscatter is not a temperature measurement; Sentinel-2 candidate masks are not independently verified crater boundaries. Products alone do not establish crater-boundary change.</p>';
}
function hasFourDirectionalMetrics(pair){
 const sectors=pair?.spatial_change_summary?.sectors||{};
 return ["north","east","south","west"].every(direction=>{
  const sector=sectors[direction];
  return sector&&sector.pixel_count!==null&&sector.pixel_count!==undefined&&sector.pixel_count!==""&&Number.isFinite(Number(sector.pixel_count))&&Number(sector.pixel_count)>0&&
   sector.mean_delta!==null&&sector.mean_delta!==undefined&&sector.mean_delta!==""&&Number.isFinite(Number(sector.mean_delta))&&
   sector.median_delta!==null&&sector.median_delta!==undefined&&sector.median_delta!==""&&Number.isFinite(Number(sector.median_delta));
 });
}
function hasScalarChangeMetric(pair){
 return pair?.mean_delta!==null&&pair?.mean_delta!==undefined&&pair?.mean_delta!==""&&Number.isFinite(Number(pair.mean_delta));
}
function hasFireCountMetrics(pair){
 return String(pair?.product||"").toLowerCase()==="fire"&&
  [pair.before_detection_count,pair.after_detection_count,pair.net_detection_change].every(value=>value!==null&&value!==undefined&&value!==""&&Number.isFinite(Number(value)));
}
async function restoreLocalChangeProducts(manifest){
 const live=Array.isArray(manifest.change_products)?manifest.change_products:Array.isArray(manifest.before_after_pairs)?manifest.before_after_pairs:[];
 manifest.change_products=live;
 try{
  const response=await fetch("./manifest.json",{cache:"no-store"});
  if(!response.ok)throw new Error("Repository comparison manifest HTTP "+response.status);
  const local=await response.json();
  const localProducts=Array.isArray(local.change_products)?local.change_products:Array.isArray(local.before_after_pairs)?local.before_after_pairs:[];
  const eligible=localProducts.filter(item=>item?.id&&(hasFourDirectionalMetrics(item)||hasFireCountMetrics(item)));
  const localById=new Map(eligible.map(item=>[item.id,item]));
  let restored=0;
  for(const product of live){
   const fallback=localById.get(product?.id);
   if(!fallback)continue;
   if(!hasFourDirectionalMetrics(product)&&hasFourDirectionalMetrics(fallback)){
    product.spatial_change_summary=fallback.spatial_change_summary;
    if(product.common_valid_pixel_pct==null)product.common_valid_pixel_pct=fallback.common_valid_pixel_pct;
    restored++;
   }
   if(!hasFireCountMetrics(product)&&hasFireCountMetrics(fallback)){
    for(const key of ["before_detection_count","after_detection_count","net_detection_change"])if(product[key]==null)product[key]=fallback[key];
    restored++;
   }
   // The live manifest may carry metrics but omit the locally published preview paths.
   // Merge only missing fields from the exact same product ID; never substitute another date pair.
   const fallbackAssets=fallback.assets||{},liveAssets=product.assets||{};
   const mergedAssets={...fallbackAssets,...liveAssets};
   for(const key of ["before_preview","after_preview","delta_preview","before","after","delta","preview"]){
    if(!liveAssets[key]&&fallbackAssets[key])mergedAssets[key]=fallbackAssets[key];
   }
   if(Object.keys(mergedAssets).length)product.assets=mergedAssets;
   const fallbackLayers=fallback.layer_previews||{},liveLayers=product.layer_previews||{};
   const mergedLayers={...fallbackLayers,...liveLayers};
   for(const key of ["before","after","delta"])if(!liveLayers[key]&&fallbackLayers[key])mergedLayers[key]=fallbackLayers[key];
   if(Object.keys(mergedLayers).length)product.layer_previews=mergedLayers;
   if(!product.preview&&fallback.preview)product.preview=fallback.preview;
   if(!product.label&&fallback.label)product.label=fallback.label;
   if(!product.resolution_m&&fallback.resolution_m)product.resolution_m=fallback.resolution_m;
   if(!product.crs&&fallback.crs)product.crs=fallback.crs;
   if(!product.common_valid_pixel_pct&&fallback.common_valid_pixel_pct!=null)product.common_valid_pixel_pct=fallback.common_valid_pixel_pct;
  }
  const ids=new Set(live.map(item=>item?.id).filter(Boolean));
  const additions=eligible.filter(item=>!ids.has(item.id));
  manifest.change_products=[...live,...additions];
  if(restored||additions.length)console.info("Comparison metadata fallback: restored "+restored+" exact-ID record(s); added "+additions.length+" locally published valid product(s).");
 }catch(error){
  console.warn("Local comparison metadata fallback unavailable; missing measurements remain missing.",error);
  manifest.change_products=live;
 }
 return manifest;
}
function renderChangePairs(m){
 const root=$("change-viewer"),empty=$("change-empty"),select=$("change-pair-select");
 if(!root||!empty||!select)return;
 const source=((m.change_products&&m.change_products.length)?m.change_products:m.before_after_pairs)||[];
 const previewAssets=p=>{
  const a=p.assets||{},layers=p.layer_previews||a.layer_previews||{};
  return {
   before:a.before_preview||layers.before||null,
   after:a.after_preview||layers.after||null,
   delta:a.delta_preview||layers.delta||null
  };
 };
 const pairs=source.map(p=>({...p,_previews:previewAssets(p)}))
  .filter(p=>p._previews.before&&p._previews.after&&p._previews.delta&&
   assetUrl(p._previews.before)&&assetUrl(p._previews.after)&&assetUrl(p._previews.delta)&&
   (hasFourDirectionalMetrics(p)||hasFireCountMetrics(p)))
  .sort((a,b)=>Number(hasFourDirectionalMetrics(b))-Number(hasFourDirectionalMetrics(a))||String(b.after_date||"").localeCompare(String(a.after_date||"")));
 if(!pairs.length){root.hidden=true;empty.hidden=false;return}
 empty.hidden=true;root.hidden=false;
 select.innerHTML=pairs.map((p,i)=>'<option value="'+i+'">'+esc(p.before_date)+' → '+esc(p.after_date)+' · '+esc(String(p.product||"").toUpperCase())+'</option>').join("");
 const before=$("change-before-image"),after=$("change-after-image"),delta=$("change-delta-image"),divider=$("change-divider"),deltaToggle=$("change-delta-toggle"),deltaPanel=$("change-delta-panel");
 const draw=()=>{
  const pair=pairs[Number(select.value)||0];
  if(!pair)return;
  before.src=assetUrl(pair._previews.before);
  after.src=assetUrl(pair._previews.after);
  delta.src=assetUrl(pair._previews.delta);
  after.style.clipPath="inset(0 0 0 "+Number(divider.value)+"%)";
  $("change-before-date").textContent="BEFORE · "+pair.before_date;
  $("change-after-date").textContent="AFTER · "+pair.after_date;
  const sectors=pair.spatial_change_summary&&pair.spatial_change_summary.sectors||{};
  const sectorNames={north:"NORTH",east:"EAST",south:"SOUTH",west:"WEST"};
  const sectorRows=hasFourDirectionalMetrics(pair)?Object.entries(sectorNames).map(([key,label])=>{
   const v=sectors[key],unit=pair.spatial_change_summary.units||pair.units||(pair.product==="lst"?"°C":"index");
   return '<span>'+label+' · MEDIAN Δ '+Number(v.median_delta).toFixed(3)+' '+esc(unit)+' · + '+Number(v.positive_change_area_km2||0).toFixed(3)+' / − '+Number(v.negative_change_area_km2||0).toFixed(3)+' km² · '+fmt(v.pixel_count)+' PIXELS</span>';
  }).join(""):"";
  const fire=hasFireCountMetrics(pair);
  const beforeCount=fire?'<div class="fire-detection-counts"><span>BEFORE DETECTIONS<strong>'+fmt(pair.before_detection_count)+'</strong></span><span>AFTER DETECTIONS<strong>'+fmt(pair.after_detection_count)+'</strong></span><span>NET CHANGE<strong>'+((Number(pair.net_detection_change)>0?"+":"")+fmt(pair.net_detection_change))+'</strong></span></div>':"";
  const period=Number.isFinite(Number(pair.temporal_gap_days))?fmt(pair.temporal_gap_days)+" DAYS":String(pair.comparison_window||"COMPARISON WINDOW").replaceAll("_"," ").toUpperCase();
  const scale=fire?"Blue = fewer detections · white = no net change · red = more detections. The intensity is normalized to the 98th percentile of absolute per-cell count change.":pair.product==="lst"?"RdBu_r · −15 to +15 °C · after − before.":["ndvi","ndmi","mndwi"].includes(String(pair.product||""))?"RdBu_r · −0.5 to +0.5 index · after − before.":"Blue = negative · white = zero · red = positive (after − before).";
  const fireNote="FIRMS hotspot detections are counts per source-sized grid cell, not a fire perimeter or heat map. Zero detections do not prove that no fire occurred.";
  const note=fire?fireNote+" This does not establish crater growth; a reliable expansion direction requires independently validated boundaries for both dates.":"Positive and negative values describe the selected satellite metric. They do not automatically mean improvement, damage, or crater growth. A reliable expansion direction requires validated boundaries for both dates.";
  const unit=pair.spatial_change_summary?.units||pair.units||(pair.product==="lst"?"°C":"index");
  const average=hasScalarChangeMetric(pair)?'<div class="change-overall-delta"><span>MEAN CHANGE</span><strong>'+(Number(pair.mean_delta)>0?"+":"")+Number(pair.mean_delta).toFixed(unit==="index"?3:2)+' '+esc(unit)+'</strong></div>':"";
  const extent=pair.spatial_extent||"3 km × 3 km crater-centred window";
  $("change-metadata").innerHTML='<div>'+esc(pair.label)+' · '+esc(period)+' · '+esc(pair.common_valid_pixel_pct??"—")+'% COMMON VALID COVERAGE · '+esc(pair.crs||"—")+' · '+esc(pair.resolution_m||"—")+' M · '+esc(extent)+'</div>'+(sectorRows?'<div class="directional-window-label">CRATER-CENTRED ANALYSIS WINDOW · 3 KM × 3 KM</div>':"")+beforeCount+average+(sectorRows?'<div class="directional-change"><strong>SURFACE CHANGE BY DIRECTION · 3 KM × 3 KM CRATER-CENTRED WINDOW</strong>'+sectorRows+'</div>':'')+'<div class="change-delta-key"><strong>MAP COLOUR SCALE</strong><div class="change-delta-ramp"></div><div class="change-delta-labels"><span>LESS / NEGATIVE</span><span>NO CHANGE</span><span>MORE / POSITIVE</span></div><p>'+esc(scale)+'</p></div><p class="analysis-note">'+esc(note)+'</p>';
  deltaPanel.hidden=true;deltaToggle.setAttribute("aria-pressed","false");deltaToggle.textContent="SHOW DIFFERENCE";
 };
 select.onchange=draw;
 divider.oninput=()=>{after.style.clipPath="inset(0 0 0 "+Number(divider.value)+"%)"};
 deltaToggle.onclick=()=>{
  const open=deltaPanel.hidden;
  deltaPanel.hidden=!open;deltaToggle.setAttribute("aria-pressed",String(open));
  deltaToggle.textContent=open?"HIDE DIFFERENCE":"SHOW DIFFERENCE";
 };
 draw();
}
function renderAnalysisPanels(m){
 const observations=(m.observations||[]);
 const validationMatrix=(m.time_series||{}).scientific_validation;
 const validationStatus=$("analysis-status");
 if(validationStatus&&validationMatrix){
  const pending=(validationMatrix.products||[]).filter(p=>!p.independent_validation_complete).length;
  validationStatus.innerHTML='<span class="analysis-status-dot"></span><div><strong>SCIENTIFIC VALIDATION REGISTER · '+fmt((validationMatrix.products||[]).length)+' PRODUCT FAMILIES</strong><p>'+fmt(pending)+' product families still require independent reference evidence. Automated tests and raster QA are not independent scientific validation.</p></div>';
 }
 const processed=observations.filter(o=>o.processed_at&&String(o.processing_version||"").startsWith("landsat-environmental/"));
 const thermal=processed.map(o=>{
  const preview=(o.assets||[]).find(a=>a.role==="preview"&&(/(?:-|_)lst(?:-|_)preview/i.test(a.id||"")||/land.?surface temperature/i.test(a.title||"")));
  const cog=(o.assets||[]).find(a=>a.role==="cog"&&(/(?:-|_)lst(?:-|_)cog/i.test(a.id||"")||/land.?surface temperature/i.test(a.title||"")));
  return {o,preview,cog};
 }).filter(x=>x.preview&&assetUrl(x.preview.href)).sort((a,b)=>new Date(b.o.acquired_at)-new Date(a.o.acquired_at));
 const thermalRoot=$("thermal-panel");
 if(thermalRoot){
  if(!thermal.length){
   thermalRoot.innerHTML='<div class="analysis-empty"><i class="ph ph-thermometer"></i><strong>No Landsat surface-temperature raster linked</strong><p>The live manifest has no processed Landsat land-surface-temperature preview. This is a data-publication status, not a zero-temperature reading.</p></div>';
  }else{
   thermalRoot.innerHTML='<div class="analysis-data-summary"><strong>'+fmt(thermal.length)+' SCENES WITH SURFACE TEMPERATURE</strong><span>30 m · ST_B10 (Landsat 8/9) / ST_B6 (Landsat 4-7) · °C</span></div><div class="analysis-thumb-grid">'+thermal.slice(0,3).map(({o,preview,cog})=>{
    const url=assetUrl(preview.href),cogUrl=cog?assetUrl(cog.href):null,stats=o.surface_temperature_c||null;
    const values=stats?'<div class="temperature-summary"><span><small>MIN</small><b>'+Number(stats.min).toFixed(1)+' °C</b></span><span><small>MEDIAN</small><b>'+Number(stats.median).toFixed(1)+' °C</b></span><span><small>MEAN</small><b>'+Number(stats.mean).toFixed(1)+' °C</b></span><span><small>MAX</small><b>'+Number(stats.max).toFixed(1)+' °C</b></span></div><p class="temperature-range">P10–P90: '+Number(stats.p10).toFixed(1)+'–'+Number(stats.p90).toFixed(1)+' °C · '+fmt(stats.valid_pixel_count)+' valid pixels':'<p class="temperature-range">Numeric temperature summary pending next raster processing run';
    return '<article class="analysis-thumb"><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(url)+'" loading="eager" alt="Landsat surface-temperature preview for '+esc(o.scene_id)+'"></a><div><strong>'+esc(date(o.acquired_at))+'</strong><span>'+esc(o.scene_id)+'</span>'+values+(cogUrl?'<a href="'+esc(cogUrl)+'" target="_blank" rel="noopener noreferrer">OPEN TEMPERATURE COG ↗</a>':'')+'</div></article>';
   }).join("")+'</div><p class="analysis-note">Values summarize valid 30 m land-surface-temperature pixels across the Darvaza area of interest. They are not flame or crater-core temperatures; overpass time, clouds, atmosphere and mixed pixels affect interpretation.</p>';
  }
 }
 const footprintRoot=$("footprint-panel");
 if(footprintRoot){
  const segmentation=(m.time_series||{}).crater_segmentation;
  if(segmentation&&Array.isArray(segmentation.candidate_scenes)&&segmentation.candidate_scenes.length){
   const scenes=segmentation.candidate_scenes.slice().sort((a,b)=>new Date(b.acquired_at)-new Date(a.acquired_at));
   const latest=scenes[0],assets=latest.assets||[];
   const preview=assets.find(a=>String(a.href||"").endsWith("candidate-preview.png"));
   const geo=assets.find(a=>String(a.href||"").endsWith(".geojson"));
   const sensitivity=latest.candidate_area_sensitivity_m2||{};
   const validation=segmentation.independent_validation||{};
   const validated=validation.reference_validation_performed===true;
   const previewUrl=preview?assetUrl(preview.href):null;
   const geoUrl=geo?assetUrl(geo.href):null;
   const areaRange=[sensitivity.min,sensitivity.median,sensitivity.max].every(Number.isFinite)
    ?'<div class="analysis-data-summary"><strong>AREA SENSITIVITY · '+fmt(sensitivity.min)+'–'+fmt(sensitivity.max)+' m²</strong><span>Median candidate '+fmt(sensitivity.median)+' m² · '+fmt(latest.candidate_count)+' variants</span></div>':'<p class="analysis-note"><strong>AREA WITHHELD</strong> · '+(latest.candidate_quality_status==="unstable_segmentation_sensitivity_do_not_use_area"?"Candidate areas vary too widely across threshold variants; no area summary is published.":"Clear-pixel coverage is too low for an exploratory area summary.")+'</p>';
   const validationText=validated
    ?(validation.summary&&validation.summary.criteria_met?'Independent reference comparison completed; pre-registered metric thresholds met. Expert review and reference provenance remain essential.':'Independent reference comparison completed; one or more operational thresholds were not met.')
    :'Independent reference polygon and two-person annotation review are still missing. No validated boundary or true crater area is published.';
   footprintRoot.innerHTML='<div class="analysis-data-summary"><strong>'+fmt(scenes.length)+' SCENES SEGMENTED</strong><span>Sentinel-2 L2A · exploratory candidate polygons</span></div><div class="analysis-note"><strong>NOT AN INDEPENDENTLY VERIFIED CRATER RIM</strong><p>These are algorithmic candidates, not a confirmed crater boundary.</p></div>'+(previewUrl?'<a class="change-card-preview" href="'+esc(previewUrl)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(previewUrl)+'" loading="eager" alt="Exploratory Darvaza crater segmentation candidate consensus"></a>':'')+areaRange+'<div class="candidate-scenes"><div><span>'+esc(date(latest.acquired_at))+'</span><strong>'+esc(latest.scene_id)+'</strong><em>'+fmt(latest.candidate_count)+' candidate masks</em></div></div><p class="analysis-note">'+esc(validationText)+'</p>'+(geoUrl?'<a class="analysis-action" href="'+esc(geoUrl)+'" target="_blank" rel="noopener noreferrer">OPEN CANDIDATE BOUNDARIES GEOJSON <i class="ph ph-arrow-up-right"></i></a>':'')+'<p class="analysis-note">Area min/median/max describe sensitivity to algorithms and thresholds only. They are not a statistical confidence interval. Sentinel-2 B11/SCL inputs are natively 20 m and resampled to the 10 m output grid.</p>';
  }else{
   const candidates=observations.filter(o=>o.source_id==="sentinel-2-l2a"&&o.cloud_cover_pct!=null&&Number(o.cloud_cover_pct)<=30).sort((a,b)=>new Date(b.acquired_at)-new Date(a.acquired_at));
   const s2=observations.filter(o=>o.source_id==="sentinel-2-l2a");
   footprintRoot.innerHTML='<div class="analysis-data-summary"><strong>'+fmt(s2.length)+' SENTINEL-2 CATALOGUE SCENES</strong><span>10 m native multispectral input</span></div><div class="footprint-readiness"><div class="readiness-track"><span style="width:'+Math.min(100,s2.length?candidates.length/s2.length*100:0)+'%"></span></div><div><strong>'+fmt(candidates.length)+' scenes at ≤30% catalogue cloud</strong><span>Potential segmentation inputs · processing pending</span></div></div><p class="analysis-note">No candidate segmentation is published yet. Catalogue discovery alone does not establish a crater boundary or area.</p>'+(candidates.length?'<div class="candidate-scenes">'+candidates.slice(0,3).map(o=>'<div><span>'+esc(date(o.acquired_at))+'</span><strong>'+esc(o.scene_id)+'</strong><em>'+Number(o.cloud_cover_pct).toFixed(1)+'% catalogue cloud</em></div>').join("")+'</div>':'<div class="analysis-empty"><strong>No low-cloud Sentinel-2 candidates in this manifest</strong><p>Segmentation remains unpublished until suitable scenes are available and processed.</p></div>');
  }
 }
 const changeRoot=$("surface-change-panel");
 if(changeRoot){
  const pairs=(m.change_products&&m.change_products.length?m.change_products:m.before_after_pairs)||[];
  const cardPreview=p=>{
   const assets=p.assets||{},layers=p.layer_previews||assets.layer_previews||{};
   const before=assets.before_preview||layers.before||null;
   const after=assets.after_preview||layers.after||null;
   const delta=assets.delta_preview||layers.delta||null;
   if(before&&after&&delta)return before;
   return assets.preview||null;
  };
  const valid=pairs.map(p=>({...p,_cardPreview:cardPreview(p)}))
   .filter(p=>p._cardPreview&&assetUrl(p._cardPreview));
  const latestPair=[...valid].sort((a,b)=>String(b.after_date||"").localeCompare(String(a.after_date||"")))[0];
  if(!latestPair){
   changeRoot.innerHTML='<div class="analysis-empty"><i class="ph ph-chart-scatter"></i><strong>No published date-pair previews</strong><p>The public manifest currently has no usable co-registered comparison preview. No change claim is made.</p></div>';
  }else{
   const preview=assetUrl(latestPair._cardPreview);
   changeRoot.innerHTML='<div class="analysis-data-summary"><strong>'+fmt(valid.length)+' CO-REGISTERED PRODUCTS</strong><span>'+fmt(new Set(valid.map(p=>p.id)).size)+' date-pair/index records · exploratory</span></div><a class="change-card-preview" href="'+esc(preview)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(preview)+'" loading="eager" alt="Darvaza before and after comparison '+esc(latestPair.before_date)+' to '+esc(latestPair.after_date)+'"></a><div class="change-card-meta"><strong>'+esc(latestPair.before_date)+' → '+esc(latestPair.after_date)+'</strong><span>'+esc(String(latestPair.product||"").toUpperCase())+' · '+esc(latestPair.common_valid_pixel_pct)+'% common valid pixels · '+esc(latestPair.resolution_m)+' m</span></div><a class="analysis-action" href="#change-viewer">OPEN BEFORE / AFTER EXPLORER <i class="ph ph-arrow-up-right"></i></a><p class="analysis-note">Continuous index / LST differences are exploratory screening signals, not validated crater growth, fire intensity or causal environmental change.</p>';
  }
 }
}
function latest(){const rows=[...all].sort((a,b)=>new Date(b.acquired_at)-new Date(a.acquired_at)).slice(0,6);$("latest-list").innerHTML=rows.length?rows.map(x=>'<div class="activity-item"><div class="activity-title">'+esc((x.source_id||"unknown").replaceAll("-"," ").toUpperCase())+'</div><div class="activity-meta">'+esc(date(x.acquired_at))+' · '+esc(x.scene_id)+'</div></div>').join(""):'<div class="empty-state"><i class="ph ph-radar"></i><strong>No observations published</strong><p>The catalogue currently contains no scene records.</p></div>'}
function filtered(){let q=filters.search.trim().toLowerCase();return all.filter(x=>(filters.source==="all"||x.source_id===filters.source)&&(!q||[x.scene_id,x.source_id,x.id].some(v=>String(v||"").toLowerCase().includes(q)))&&(filters.cloud==="all"||(x.cloud_cover_pct!=null&&Number(x.cloud_cover_pct)<=Number(filters.cloud)))).sort((a,b)=>new Date(b.acquired_at)-new Date(a.acquired_at))}
function table(){const rows=filtered(),pages=Math.max(1,Math.ceil(rows.length/PAGE_SIZE));page=Math.min(page,pages);const slice=rows.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);$("table-count").textContent=fmt(rows.length)+" / "+fmt(all.length)+" RECORDS";$("page-label").textContent="PAGE "+page+" / "+pages;$("page-prev").disabled=page<=1;$("page-next").disabled=page>=pages;if(!slice.length){$("observations-body").innerHTML='<tr><td colspan="6"><div class="table-empty">No scenes match these filters. Try a broader search.</div></td></tr>';return}$("observations-body").innerHTML=slice.map(x=>{let asset=Array.isArray(x.assets)?x.assets.find(a=>a.role==="thumbnail"&&safeUrl(a.href)):null,scene=esc(x.scene_id||"Unknown scene"),cloud=x.cloud_cover_pct==null?"—":Number(x.cloud_cover_pct).toFixed(1)+"%",resolution=x.resolution_m?esc(x.resolution_m)+" m":"—",link=asset?'<a class="scene-link" href="'+esc(safeUrl(asset.href))+'" target="_blank" rel="noopener noreferrer">'+scene+' ↗</a>':'<span class="scene-link">'+scene+'</span>';return '<tr><td>'+esc(date(x.acquired_at))+'</td><td>'+esc(String(x.source_id||"—").replaceAll("-"," ").toUpperCase())+'</td><td>'+link+'</td><td>'+cloud+'</td><td>'+resolution+'</td><td><span class="pill pending">'+(x.processed_at?"PROCESSED":"DISCOVERY ONLY")+'</span></td></tr>'}).join("")}
function sources(items){
 const statusFor=x=>Number(x.scene_count)>0
  ? (x.status==="healthy"?"CATALOGUE ONLINE":String(x.status||"unknown").toUpperCase())
  : "NO OBSERVATIONS";
 $("source-grid").innerHTML=items.map(x=>{
  const hasScenes=Number(x.scene_count)>0;
  const status=statusFor(x);
  return '<article class="source-card"><div class="source-card-top"><strong>'+esc(x.name)+'</strong><i class="ph ph-database"></i></div><p>'+esc(x.provider||"Provider not specified")+' · '+esc(x.instrument||"Sensor details unavailable")+'</p><div class="source-status"><span class="source-health-state '+(hasScenes?"online":"no-observations")+'">'+esc(status)+'</span> · '+fmt(x.scene_count)+' catalogue scenes · '+esc(x.native_resolution_m??"—")+' m</div></article>';
 }).join("");
 const select=$("source-filter"),old=select.value;
 select.innerHTML='<option value="all">All sources</option>'+items.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join("");
 select.value=items.some(x=>x.id===old)?old:"all";
}
function bind(){ $("scene-search").addEventListener("input",e=>{filters.search=e.target.value;page=1;table()});$("source-filter").addEventListener("change",e=>{filters.source=e.target.value;page=1;table()});$("cloud-filter").addEventListener("change",e=>{filters.cloud=e.target.value;page=1;table()});$("page-prev").addEventListener("click",()=>{page=Math.max(1,page-1);table()});$("page-next").addEventListener("click",()=>{page++;table()})}
async function fetchManifestWithRetry(){
 const sources=[
  {url:PAGES_DATA_URL,label:"GitHub Pages live snapshot",assetBase:HF_ASSET_BASE,timeout:15000},
  // Always render the checked-in snapshot before attempting the much larger
  // Hugging Face manifest. This keeps the observatory useful when the live
  // feed is slow or temporarily unavailable.
  {url:FALLBACK_DATA_URL,label:"Repository backup snapshot",assetBase:new URL("./",window.location.href).href,timeout:10000}
 ];
 let lastError;
 for(const source of sources){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),source.timeout);
  try{
   const liveUrl=new URL(source.url,window.location.href);liveUrl.searchParams.set("_",String(Date.now()));
   const response=await fetch(liveUrl.href,{cache:"no-store",signal:controller.signal,headers:{"Cache-Control":"no-cache"}});
   if(!response.ok)throw new Error("Manifest HTTP "+response.status+" from "+source.label);
   const body=await response.text();
   if(!body.trim().startsWith("{"))throw new Error("Manifest endpoint returned non-JSON content from "+source.label);
   const manifest=JSON.parse(body);
   if(!Array.isArray(manifest.observations)||!Array.isArray(manifest.sources))throw new Error("Manifest schema mismatch from "+source.label);
   activeManifestUrl=source.assetBase;
   manifest._feedSource=source.label;
   return manifest;
  }catch(error){
   lastError=error;
   console.warn("Manifest source unavailable:",source.label,error);
  }finally{
   clearTimeout(timeout);
  }
 }
 throw lastError||new Error("No published manifest source is reachable");
}
async function refreshCanonicalManifest(){
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),60000);
 try{
  const liveUrl=new URL(DATA_URL,window.location.href);
  liveUrl.searchParams.set("_",String(Date.now()));
  const response=await fetch(liveUrl.href,{cache:"no-store",signal:controller.signal,headers:{"Cache-Control":"no-cache"}});
  if(!response.ok)throw new Error("Manifest HTTP "+response.status+" from Hugging Face");
  const body=await response.text();
  if(!body.trim().startsWith("{"))throw new Error("Hugging Face manifest returned non-JSON content");
  let manifest=JSON.parse(body);
  if(!Array.isArray(manifest.observations)||!Array.isArray(manifest.sources))throw new Error("Manifest schema mismatch");
  manifest=await restoreLocalChangeProducts(manifest);
  activeManifestUrl=HF_ASSET_BASE;
  manifest._feedSource="Hugging Face live dataset";
  all=manifest.observations;
  metrics(manifest);latest();sources(manifest.sources);table();
  renderRasterProducts(manifest);renderChangePairs(manifest);renderAnalysisPanels(manifest);
  document.documentElement.dataset.dataStatus="live";
 }catch(error){
  console.warn("Canonical manifest refresh unavailable; keeping repository snapshot:",error);
 }finally{
  clearTimeout(timeout);
 }
}
async function loadSummaryFallback(){
 try{
  const response=await fetch("./dashboard-metrics.json?_"+Date.now(),{cache:"no-store"});
  if(!response.ok)throw new Error("Summary HTTP "+response.status);
  const summary=await response.json();
  const values={
   "metric-observations":summary.observations,
   "metric-processed":summary.processed,
   "metric-products":summary.products,
   "metric-sources":summary.sources,
   "metric-runs":summary.runs
  };
  for(const [id,value] of Object.entries(values)){
   if(!Number.isFinite(Number(value)))throw new Error("Invalid summary field: "+id);
   $(id).textContent=fmt(Number(value));
  }
  $("metric-observations-note").textContent="Published summary snapshot · "+(summary.generated_at?date(summary.generated_at):"date unavailable");
  $("last-updated").textContent=summary.generated_at?"SUMMARY · "+date(summary.generated_at).toUpperCase():"SUMMARY AVAILABLE";
  return true;
 }catch(error){
  console.warn("Compact published summary unavailable:",error);
  return false;
 }
}
async function load(){$("metric-observations").textContent="—";$("metric-processed").textContent="—";$("metric-products").textContent="—";$("metric-sources").textContent="—";$("metric-runs").textContent="—";$("metric-observations-note").textContent="Loading the latest published manifest…";$("last-updated").textContent="LOADING LIVE DATA";try{let m=await fetchManifestWithRetry();if(!Array.isArray(m.observations)||!Array.isArray(m.sources))throw Error("Manifest schema mismatch");m=await restoreLocalChangeProducts(m);lastManifest=m;all=m.observations;metrics(m);latest();sources(m.sources);table();renderRasterProducts(m);renderChangePairs(m);renderAnalysisPanels(m);document.documentElement.dataset.dataStatus="live";if(m._feedSource==="Repository backup snapshot")refreshCanonicalManifest()}catch(e){console.error("Live manifest unavailable:",e);const summaryLoaded=await loadSummaryFallback();$("metric-observations-note").textContent=summaryLoaded?"Published summary available · detailed manifest unavailable":"Live manifest unavailable · counts withheld";$("last-updated").textContent="LIVE DATA UNAVAILABLE";const status=$("analysis-status");if(status)status.innerHTML='<span class="analysis-status-dot"></span><div><strong>LIVE DATA COULD NOT BE LOADED</strong><p>The website could not retrieve its published manifest. Counts and raster products are withheld rather than replaced with stale zero values.</p></div>';const root=$("raster-products");if(root)root.innerHTML='<div class="raster-empty"><i class="ph ph-cloud-warning"></i><div><strong>Published data feed unavailable</strong><p>Refresh the page later. No claim is made that raster products are absent.</p></div></div>';const count=$("table-count");if(count)count.textContent="CATALOGUE UNAVAILABLE";const pageLabel=$("page-label");if(pageLabel)pageLabel.textContent="—";const body=$("observations-body");if(body)body.innerHTML='<tr><td colspan="6"><div class="table-empty">Published catalogue unavailable. Refresh after the live feed is restored.</div></td></tr>';const sourceGrid=$("source-grid");if(sourceGrid)sourceGrid.innerHTML='<div class="source-empty">Source status unavailable because the published manifest could not be loaded.</div>';const activity=$("latest-list");if(activity)activity.innerHTML='<div class="empty-state"><strong>Published observation feed unavailable</strong><p>The catalogue is not confirmed empty; the live data source could not be reached.</p></div>';$("page-prev").disabled=true;$("page-next").disabled=true;document.documentElement.dataset.dataStatus="error"}}

document.addEventListener("darvaza-language-change",()=>{
 if(!lastManifest)return;
 metrics(lastManifest);latest();sources(lastManifest.sources||[]);table();renderRasterProducts(lastManifest);renderChangePairs(lastManifest);renderAnalysisPanels(lastManifest);
});
const year=$("year");if(year)year.textContent=new Date().getUTCFullYear();nav();bind();globe().catch(e=>{console.error("Map initialisation failed; loading data feed anyway:",e);const earth=$("earth-globe");if(earth)showGlobeFallback(earth)});load();
})();