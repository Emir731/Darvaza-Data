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
  const statusLabel = item => item.type && item.url ? (item.status==="partial" ? "PARTIAL MAP SERVICE" : "LIVE MAP LAYER") : item.status==="available" ? "DATA PUBLISHED" : item.status==="partial" ? "PARTIAL" : "SOURCE CATALOGUED";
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
      loadGeoJsonRecord(record).then(data=>{if(data.type!=="FeatureCollection"||!Array.isArray(data.features))throw new Error("Invalid GeoJSON FeatureCollection");layer.addData(data);const row=document.querySelector('[data-layer-id="'+CSS.escape(record.id)+'"]');if(row){const note=row.querySelector(".layer-status");if(note)note.textContent=data.metadata?.fallback_source==="OpenStreetMap Overpass"?"LIVE OSM · "+data.features.length:""+data.features.length+" FEATURES";}}).catch(error=>{console.warn("Geographic asset unavailable:",record.id,error);setLayerError(record.id,"DATA LOAD ERROR");});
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
    cards.innerHTML='<div class="country-module-status-note"><strong>STATUS GUIDE</strong><span>PARTIAL: a live source or visual tool exists, but the complete national analytical product is not yet published.</span><span>AVAILABLE: a dataset is linked; independent scientific validation may still be pending.</span><span>PLANNED: source metadata only; no live layer is connected.</span></div>'+merged.map(item=>{
      return '<article class="country-module-card" data-status="'+esc(item.status)+'"><div class="country-module-card-top"><span>'+esc(statusLabel(item))+'</span><i class="ph ph-globe"></i></div><h3>'+esc(item.name)+'</h3><p>'+esc(item.summary)+'</p><small>'+esc(item.source)+'</small>'+(item.display_note?'<p class="country-module-note">'+esc(item.display_note)+'</p>':"")+(item.datasets||[]).filter(dataset=>isHttps(dataset.url)).map(dataset=>'<a class="country-module-source" href="'+esc(dataset.url)+'" target="_blank" rel="noopener noreferrer">'+esc(dataset.name)+' ↗</a>').join("")+'</article>';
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
    section.innerHTML='<article class="national-tool-card"><div class="eyebrow">ELEVATION PROFILE · OPEN-METEO</div><h3>West–east terrain transect</h3><p>Sampled elevations along 39.5° N. This is a profile, not a 3D DEM surface.</p><button type="button" id="load-elevation-profile">GENERATE ELEVATION PROFILE</button><div id="elevation-profile-result" class="national-tool-result">Profile not loaded.</div></article><article class="national-tool-card national-terrain-card"><div class="eyebrow">3D TERRAIN · SAMPLED ELEVATION GRID</div><h3>Turkmenistan 3D terrain preview</h3><p>Interactive low-resolution elevation mesh. Drag to rotate; this is not a substitute for the 30 m Copernicus DEM.</p><button type="button" id="load-terrain-mesh">BUILD 3D TERRAIN</button><div id="terrain-mesh-result" class="national-tool-result">3D terrain not loaded.</div></article><article class="national-tool-card"><div class="eyebrow">CLIMATE SERIES · ERA5-LAND</div><h3>Turkmenistan city climate series</h3><p>Daily mean 2 m air temperature and precipitation from reanalysis; not station observations.</p><label class="national-tool-select-label" for="climate-location">REFERENCE LOCATION</label><select id="climate-location"><option value="37.9601,58.3261">Ashgabat</option><option value="40.0222,52.9552">Turkmenbashi</option><option value="41.8363,59.9666">Dashoguz</option><option value="37.6000,61.8333">Mary</option><option value="39.0733,63.5786">Turkmenabat</option></select><button type="button" id="load-climate-series">LOAD LAST 12 MONTHS</button><div id="climate-series-result" class="national-tool-result">Climate series not loaded.</div></article><article class="national-tool-card national-compare-card"><div class="eyebrow">VISUAL NDVI DATE COMPARISON · NASA MODIS</div><h3>Compare two vegetation observations</h3><p>Choose season-matched dates to inspect the 250 m NDVI map side by side. This is a visual comparison, not a pixel-wise validated change product.</p><div class="compare-date-fields"><label>EARLIER DATE<input type="date" id="ndvi-before-date" min="2016-07-30" value="2019-06-01"></label><label>LATER DATE<input type="date" id="ndvi-after-date" min="2016-07-30" value="2025-06-01"></label></div><button type="button" id="load-ndvi-comparison">COMPARE DATES</button><div id="ndvi-compare-error" class="national-tool-result"></div><div class="ndvi-compare-grid"><div><strong>EARLIER</strong><div id="ndvi-before-map" class="ndvi-compare-map"></div></div><div><strong>LATER</strong><div id="ndvi-after-map" class="ndvi-compare-map"></div></div></div><small>NASA EOSDIS GIBS · MODIS Terra 8-day NDVI · 250 m · quality/season effects apply</small></article>';
    grid.insertAdjacentElement("afterend",section);
    $("load-elevation-profile").addEventListener("click",loadElevationProfile);
    $("load-terrain-mesh").addEventListener("click",loadTerrainMesh);
    $("load-climate-series").addEventListener("click",loadClimateSeries);
    $("load-ndvi-comparison").addEventListener("click",loadNdviComparison);
  }
  let ndviBeforeMap=null,ndviAfterMap=null;
  function loadNdviComparison(){
    const before=$("ndvi-before-date")?.value,after=$("ndvi-after-date")?.value,error=$("ndvi-compare-error");
    if(!before||!after||before>=after){if(error)error.textContent="Choose two valid dates, with the earlier date first.";return;}
    if(error)error.textContent="Loading NASA MODIS NDVI tiles…";
    if(ndviBeforeMap){ndviBeforeMap.remove();ndviBeforeMap=null;}
    if(ndviAfterMap){ndviAfterMap.remove();ndviAfterMap=null;}
    const endpoint="https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi";
    const create=(id,date)=>{
      const instance=L.map(id,{zoomControl:true,scrollWheelZoom:false,worldCopyJump:false,maxBounds:COUNTRY_BOUNDS,maxBoundsViscosity:.85});
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",{maxZoom:16,attribution:"Basemap © Esri"}).addTo(instance);
      const ndvi=L.tileLayer.wms(endpoint,{layers:"MODIS_Terra_NDVI_8Day",format:"image/png",transparent:true,version:"1.3.0",time:date,opacity:.88,attribution:"NASA EOSDIS GIBS · MODIS Terra NDVI"});
      ndvi.addTo(instance);
      ndvi.on("tileerror",()=>{if(error)error.textContent="A selected date is unavailable from NASA GIBS. Try another date.";});
      instance.fitBounds(COUNTRY_BOUNDS,{padding:[8,8]});
      return instance;
    };
    try{
      ndviBeforeMap=create("ndvi-before-map",before);
      ndviAfterMap=create("ndvi-after-map",after);
      if(error)error.textContent="Side-by-side visual comparison loaded. Match seasons when interpreting vegetation.";
    }catch(err){if(error)error.textContent="Comparison unavailable: "+err.message;}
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
  async function loadTerrainMesh(){
    const output=$("terrain-mesh-result"),button=$("load-terrain-mesh");if(!output||!button)return;
    button.disabled=true;output.textContent="Sampling 100 elevation points…";
    try{
      const coords=[];
      for(let row=0;row<10;row++)for(let col=0;col<10;col++){
        coords.push({lat:36+(6*row/9),lon:52+(15.5*col/9)});
      }
      const params=new URLSearchParams({
        latitude:coords.map(p=>p.lat.toFixed(4)).join(","),
        longitude:coords.map(p=>p.lon.toFixed(4)).join(",")
      });
      const response=await fetch("https://api.open-meteo.com/v1/elevation?"+params.toString());
      if(!response.ok)throw new Error("Elevation API HTTP "+response.status);
      const data=await response.json(),values=Array.isArray(data.elevation)?data.elevation:[data.elevation];
      if(values.length!==100||values.some(v=>!Number.isFinite(v)))throw new Error("Expected 100 valid elevation samples");
      const canvas=document.createElement("canvas");canvas.className="terrain-webgl-canvas";canvas.width=960;canvas.height=520;canvas.setAttribute("aria-label","Rotatable sampled three-dimensional terrain of Turkmenistan");
      output.innerHTML="";output.appendChild(canvas);
      const gl=canvas.getContext("webgl",{antialias:true,alpha:false});if(!gl)throw new Error("WebGL is unavailable on this device");
      const vertexSource="attribute vec3 aPosition; attribute vec3 aColor; uniform float uYaw; uniform float uPitch; varying vec3 vColor; void main(){float cy=cos(uYaw);float sy=sin(uYaw);float cp=cos(uPitch);float sp=sin(uPitch);float x=aPosition.x*cy-aPosition.z*sy;float z=aPosition.x*sy+aPosition.z*cy;float y=aPosition.y*cp-z*sp;float rz=aPosition.y*sp+z*cp;gl_Position=vec4(x*0.86,y*0.78,rz*0.22,1.0);vColor=aColor;}";
      const fragmentSource="precision mediump float; varying vec3 vColor; void main(){gl_FragColor=vec4(vColor,1.0);}";
      const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s)||"Shader compile failed");return s;};
      const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertexSource));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragmentSource));gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||"WebGL program link failed");
      const min=Math.min(...values),max=Math.max(...values),span=max-min||1,vertices=[],colors=[];
      const vertex=(row,col)=>{const index=row*10+col,h=(values[index]-min)/span;return [col/9*2-1,h*0.72-0.18,(row/9*2-1)];};
      const color=(row,col)=>{const h=(values[row*10+col]-min)/span;return [0.55+0.20*h,0.43+0.32*h,0.28+0.12*h];};
      const push=(r,c)=>{vertices.push(...vertex(r,c));colors.push(...color(r,c));};
      for(let r=0;r<9;r++)for(let col=0;col<9;col++){push(r,col);push(r+1,col);push(r,col+1);push(r,col+1);push(r+1,col);push(r+1,col+1);}
      const buffer=(values)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(values),gl.STATIC_DRAW);return b;};
      const positionBuffer=buffer(vertices),colorBuffer=buffer(colors);
      const positionLocation=gl.getAttribLocation(program,"aPosition"),colorLocation=gl.getAttribLocation(program,"aColor");
      gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,positionBuffer);gl.enableVertexAttribArray(positionLocation);gl.vertexAttribPointer(positionLocation,3,gl.FLOAT,false,0,0);
      gl.bindBuffer(gl.ARRAY_BUFFER,colorBuffer);gl.enableVertexAttribArray(colorLocation);gl.vertexAttribPointer(colorLocation,3,gl.FLOAT,false,0,0);
      gl.enable(gl.DEPTH_TEST);gl.clearColor(0.10,0.13,0.11,1);
      const yawLocation=gl.getUniformLocation(program,"uYaw"),pitchLocation=gl.getUniformLocation(program,"uPitch");
      let yaw=-0.55,pitch=0.55,dragging=false,lastX=0,lastY=0;
      const draw=()=>{gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(yawLocation,yaw);gl.uniform1f(pitchLocation,pitch);gl.drawArrays(gl.TRIANGLES,0,vertices.length/3);};
      canvas.addEventListener("pointerdown",event=>{dragging=true;lastX=event.clientX;lastY=event.clientY;canvas.setPointerCapture(event.pointerId);});
      canvas.addEventListener("pointermove",event=>{if(!dragging)return;yaw+=(event.clientX-lastX)*0.008;pitch=Math.max(-1.1,Math.min(1.1,pitch+(event.clientY-lastY)*0.008));lastX=event.clientX;lastY=event.clientY;draw();});
      canvas.addEventListener("pointerup",()=>dragging=false);canvas.addEventListener("pointercancel",()=>dragging=false);
      draw();
      const stats=document.createElement("small");stats.textContent="100 sampled points · "+min.toFixed(0)+"–"+max.toFixed(0)+" m · drag to rotate · Open-Meteo elevation service";
      output.appendChild(stats);
    }catch(error){output.textContent="3D terrain unavailable: "+error.message;}
    finally{button.disabled=false;}
  }
  async function loadClimateSeries(){
    const output=$("climate-series-result"),button=$("load-climate-series");if(!output||!button)return;
    button.disabled=true;output.textContent="Loading ERA5-Land daily series…";
    try{
      const end=new Date(Date.now()-5*86400000),start=new Date(end);start.setUTCDate(start.getUTCDate()-364);
      const iso=d=>d.toISOString().slice(0,10);
      const location=$("climate-location")?.value||"37.9601,58.3261";const [latitude,longitude]=location.split(",");const place=$("climate-location")?.selectedOptions?.[0]?.textContent||"Ashgabat";const params=new URLSearchParams({latitude,longitude,start_date:iso(start),end_date:iso(end),daily:"temperature_2m_mean,precipitation_sum",timezone:"Asia/Ashgabat",models:"era5_land"});
      const response=await fetch("https://archive-api.open-meteo.com/v1/archive?"+params.toString());if(!response.ok)throw new Error("Climate API HTTP "+response.status);
      const data=await response.json(),days=data.daily?.time||[],temps=data.daily?.temperature_2m_mean||[],rain=data.daily?.precipitation_sum||[];
      const valid=temps.map((v,i)=>({date:days[i],temp:v,rain:rain[i]})).filter(x=>Number.isFinite(x.temp));
      if(valid.length<30)throw new Error("Insufficient daily climate records");
      const monthly=new Map();valid.forEach(x=>{const key=x.date.slice(0,7);const item=monthly.get(key)||{sum:0,count:0,rain:0};item.sum+=x.temp;item.count++;item.rain+=Number.isFinite(x.rain)?x.rain:0;monthly.set(key,item);});
      const means=[...monthly.entries()].map(([month,v])=>({month,temp:v.sum/v.count,rain:v.rain}));
      const average=valid.reduce((s,x)=>s+x.temp,0)/valid.length,totalRain=valid.reduce((s,x)=>s+(Number.isFinite(x.rain)?x.rain:0),0);
      output.innerHTML='<div class="tool-stat-row"><strong>'+esc(place)+'</strong><span>LOCATION</span><strong>'+average.toFixed(1)+' °C</strong><span>DAILY MEAN AVG.</span><strong>'+totalRain.toFixed(0)+' mm</strong><span>PRECIP. TOTAL</span></div><svg viewBox="0 0 720 180" role="img" aria-label="Monthly mean air temperature in '+esc(place)+'"><polyline points="'+svgLine(means.map(x=>x.temp))+'" fill="none" stroke="currentColor" stroke-width="3" vector-effect="non-scaling-stroke"/><text x="28" y="168">'+esc(means[0].month)+'</text><text x="650" y="168">'+esc(means[means.length-1].month)+'</text></svg><small>'+valid.length+' daily records · '+esc(valid[0].date)+' to '+esc(valid[valid.length-1].date)+' · ERA5-Land ~0.1° reanalysis · Open-Meteo</small>';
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