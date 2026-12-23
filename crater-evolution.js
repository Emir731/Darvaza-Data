(() => {
"use strict";
const ROOT=document.getElementById("crater-evolution");
if(!ROOT)return;
const $=id=>document.getElementById(id);
const SOURCES={
 "landsat-c2-l2":{name:"Landsat 8/9",group:"optical-thermal",note:"Optical indices and thermal infrared; LST is surface temperature, not flame temperature."},
 "sentinel-2-l2a":{name:"Sentinel-2",group:"optical",note:"Multispectral surface reflectance; no thermal band."},
 "sentinel-1-grd":{name:"Sentinel-1 GRD",group:"radar",note:"C-band SAR backscatter; not a temperature measurement."},
 "sentinel-1-rtc":{name:"Sentinel-1 RTC",group:"radar",note:"Terrain-corrected VV/VH backscatter."},
 "viirs-375m":{name:"VIIRS",group:"thermal-detection",note:"375 m active-fire detections; not a thermal image or crater temperature."},
 "modis-thermal":{name:"MODIS",group:"thermal-detection",note:"Active-fire detections; coarse pixels cannot define the crater rim."},
 "aster":{name:"ASTER",group:"optical-thermal",note:"Multispectral and thermal archive; no local product is assumed until published."}
};
const COPY={
 en:{map:"CRATER SPATIAL VIEW · SATELLITE BASEMAP",mapPending:"Loading dated candidate outlines…",mapAvailable:"Exploratory candidate outlines from {n} dated Sentinel-2 scenes. They are unstable and not a validated crater rim or area.",mapMissing:"No spatial boundary product is available. The marker shows only the crater reference location.",eyebrow:"MULTI-SATELLITE CRATER OBSERVATORY",title:"Crater evolution & environmental monitoring",intro:"Track the crater and its surroundings through independent satellite archives. Every result is tied to a published observation; missing measurements stay missing.",layers:"MONITORING PARAMETERS",crater:"Crater footprint",temperature:"Land-surface temperature",fire:"Active-fire detections",vegetation:"Vegetation · NDVI",moisture:"Surface moisture",reflectance:"Surface reflectance & albedo",radar:"Radar backscatter",cover:"Land cover",elevation:"Terrain & elevation",timeline:"OBSERVATION TIMELINE",sources:"SATELLITE SOURCES",coverage:"Published catalogue coverage",none:"No validated measurement is currently published for this parameter.",catalogue:"Catalogue records only",processed:"Processed raster published",validated:"Independent validation complete",limited:"Limited / complementary source",status:"DATA STATUS",warning:"Scientific limits",warningText:"A hotspot is not crater temperature. Sentinel-2 has no thermal band. MODIS and VIIRS pixels are too coarse for precise rim mapping. Candidate segmentation is not a validated crater boundary. Cross-sensor values are never silently substituted or averaged.",range:"Observed date range",records:"catalogue records",noData:"No observations available in the loaded manifest.",loading:"Loading published satellite records…",error:"Satellite catalogue could not be loaded. Measurements are withheld.",sourceNote:"Source and resolution are shown separately; catalogue availability does not mean a processed product exists.",year:"Year",all:"All years",earlier:"Earlier",later:"Later",compare:"Compare selected years",noCompare:"No validated year-to-year crater area comparison is available yet.",notTemp:"No direct crater or flame temperature is inferred from these data.",layersHint:"Select a parameter to inspect its evidence and limitations.",legend:"MAP LEGEND · WHAT YOU ARE SEEING",legendReference:"Crater reference centre",legendCandidate:"Dated exploratory candidate outline",legendBasemap:"Satellite imagery basemap",legendReferenceDesc:"The small filled circle marks the reference location only.",legendCandidateDesc:"Dashed outlines are dated Sentinel-2 candidates; they are not confirmed crater edges.",legendBasemapDesc:"The satellite photo is the background for geographic context.",legendNotMapped:"This parameter is shown in the evidence panel and catalogue only; no corresponding raster overlay is currently drawn on this map.",legendCandidateNote:"Dashed coloured outlines are exploratory Sentinel-2 candidates, not validated crater boundaries or measured areas.",legendEmpty:"Select a monitoring parameter to see the map symbols and data limitations."},
 tm:{map:"KRATERIŇ GIŇIŞLIK GÖRNÜŞI · HEMRA KARTASY",mapPending:"Sene boýunça dalaşgär araçäkler ýüklenýär…",mapAvailable:"{n} seneli Sentinel-2 sahnasyndan synag araçäkleri. Olar durnuksyz we tassyklanan krater araçägi ýa-da meýdany däldir.",mapMissing:"Giňişlik araçäk önümi ýok. Bellik diňe krateriň salgylanma merkezini görkezýär.",eyebrow:"KÖP UÝDULY KRATER GÖZEGÇILIGI",title:"Krateriň ösüşi we daşky gurşawa gözegçilik",intro:"Krateri we onuň töweregini dürli hemra arhiwleri arkaly öwreniň. Her netije çap edilen gözegçilik bilen baglanyşykly; ýok maglumatlar oýlanyp tapylmaýar.",layers:"GÖZEGÇILIK PARAMETRLERI",crater:"Krateriň meýdany",temperature:"Ýer üstüniň temperaturasy",fire:"Ot çeşmesiniň anyklamalary",vegetation:"Ösümlikler · NDVI",moisture:"Ýerüsti çyglylyk",reflectance:"Ýer üstüniň şöhle serpikdirmesi",radar:"Radar yzyna serpikmesi",cover:"Ýer örtügi",elevation:"Relýef we beýiklik",timeline:"GÖZEGÇILIK WAGT ÇIZGISI",sources:"HEMRA ÇEŞMELERI",coverage:"Çap edilen katalog maglumatlary",none:"Bu parametr üçin tassyklanan ölçeg çap edilmedi.",catalogue:"Diňe katalog ýazgylary",processed:"Işlenen raster çap edildi",validated:"Garaşsyz tassyklama tamamlandy",limited:"Çäklendirilen / goşmaça çeşme",status:"MAGLUMAT ÝAGDAÝY",warning:"Ylmy çäklendirmeler",warningText:"Ot nokady krateriň temperaturasy däldir. Sentinel-2-de termiki zolak ýok. MODIS we VIIRS pikseli krateriň gyrasyny takyk kartalaşdyrmak üçin örän uludyr. Synag segmentasiýasy tassyklanan araçäk däldir. Dürli sensorlaryň bahalary gizlin çalşyrylmaýar ýa-da ortaça alynmaýar.",range:"Gözegçilik seneleri",records:"katalog ýazgysy",noData:"Ýüklenen sanawda gözegçilik ýok.",loading:"Çap edilen hemra ýazgylary ýüklenýär…",error:"Hemra katalogy ýüklenmedi. Ölçegler görkezilmeýär.",sourceNote:"Çeşme we çözgüt aýratyn görkezilýär; katalogda bolmagy işlenen önümiň bardygyny aňlatmaýar.",year:"Ýyl",all:"Ähli ýyllar",earlier:"Öňki",later:"Soňky",compare:"Saýlanan ýyllary deňeşdir",noCompare:"Krater meýdanynyň ýyllar boýunça tassyklanan deňeşdirmesi entek ýok.",notTemp:"Bu maglumatlardan krateriň ýa-da alawyň göni temperaturasy çykarylmaýar.",layersHint:"Subutnamalary we çäklendirmeleri görmek üçin parametri saýlaň.",legend:"KARTANYŇ ŞERTLI BELGILERI · GÖRÜNÝÄN MAGLUMATLAR",legendReference:"Krateriň salgylanma merkezi",legendCandidate:"Seneli synag araçägi",legendBasemap:"Hemra şekilli kartasy",legendReferenceDesc:"Kiçi reňkli tegelek diňe salgylanma nokadyny görkezýär.",legendCandidateDesc:"Nokat çyzykly araçäkler seneli Sentinel-2 synaglarydyr; tassyklanan krater gyrasy däldir.",legendBasemapDesc:"Hemra suraty geografik ýagdaýy görkezýän fon kartasydyr.",legendNotMapped:"Bu parametr subutnama panelinde we katalogda görkezilýär; şu kartada degişli raster gatlagy görkezilmeýär.",legendCandidateNote:"Nokat çyzykly reňkli araçäkler Sentinel-2 synag araçäkleridir; olar tassyklanan krater araçägi ýa-da ölçenen meýdan däldir.",legendEmpty:"Kartanyň belgilerini we maglumat çäklendirmelerini görmek üçin parametr saýlaň."},
 tr:{map:"KRATER KONUM GÖRÜNÜMÜ · UYDU HARİTASI",mapPending:"Tarihli aday sınırlar yükleniyor…",mapAvailable:"{n} tarihli Sentinel-2 sahnesinden deneysel aday sınırlar. Bunlar kararlı veya doğrulanmış krater sınırı/alanı değildir.",mapMissing:"Mekânsal sınır ürünü yok. İşaretçi yalnızca krater referans konumunu gösterir.",eyebrow:"ÇOK UYDULU KRATER GÖZLEMEVİ",title:"Krater evrimi ve çevresel izleme",intro:"Krateri ve çevresini farklı uydu arşivleriyle takip edin. Her sonuç yayımlanmış bir gözleme dayanır; eksik ölçümler uydurulmaz.",layers:"İZLEME PARAMETRELERİ",crater:"Krater alanı",temperature:"Yüzey sıcaklığı",fire:"Aktif yangın tespitleri",vegetation:"Bitki örtüsü · NDVI",moisture:"Yüzey nemi",reflectance:"Yüzey yansıtımı ve albedo",radar:"Radar geri saçılımı",cover:"Arazi örtüsü",elevation:"Arazi ve yükseklik",timeline:"GÖZLEM ZAMAN ÇİZELGESİ",sources:"UYDU KAYNAKLARI",coverage:"Yayımlanmış katalog kapsamı",none:"Bu parametre için doğrulanmış ölçüm yayımlanmadı.",catalogue:"Yalnızca katalog kayıtları",processed:"İşlenmiş raster yayımlandı",validated:"Bağımsız doğrulama tamamlandı",limited:"Sınırlı / tamamlayıcı kaynak",status:"VERİ DURUMU",warning:"Bilimsel sınırlamalar",warningText:"Bir sıcak nokta krater sıcaklığı değildir. Sentinel-2 termal bant içermez. MODIS ve VIIRS pikselleri krater sınırını hassas haritalamak için kabadır. Aday segmentasyon doğrulanmış krater sınırı değildir. Sensörler arası değerler sessizce değiştirilmez veya ortalanmaz.",range:"Gözlem tarih aralığı",records:"katalog kaydı",noData:"Yüklenen manifestte gözlem bulunmuyor.",loading:"Yayımlanmış uydu kayıtları yükleniyor…",error:"Uydu kataloğu yüklenemedi. Ölçümler gösterilmiyor.",sourceNote:"Kaynak ve çözünürlük ayrı gösterilir; katalog kaydı, işlenmiş ürün bulunduğu anlamına gelmez.",year:"Yıl",all:"Tüm yıllar",earlier:"Önceki",later:"Sonraki",compare:"Seçilen yılları karşılaştır",noCompare:"Henüz doğrulanmış yıllar arası krater alanı karşılaştırması yok.",notTemp:"Bu verilerden kraterin veya alevin doğrudan sıcaklığı çıkarılmaz.",layersHint:"Kanıtları ve sınırlamaları incelemek için bir parametre seçin.",legend:"HARİTA LEJANTI · GÖRDÜKLERİNİZ",legendReference:"Krater referans merkezi",legendCandidate:"Tarihli deneysel aday sınır",legendBasemap:"Uydu görüntüsü altlığı",legendReferenceDesc:"Küçük dolu daire yalnızca referans konumunu gösterir.",legendCandidateDesc:"Kesikli sınırlar tarihli Sentinel-2 adaylarıdır; doğrulanmış krater kenarı değildir.",legendBasemapDesc:"Uydu görüntüsü coğrafi bağlam sağlayan arka plan haritasıdır.",legendNotMapped:"Bu parametre yalnızca kanıt panelinde ve katalogda gösterilir; bu haritada karşılık gelen raster katmanı çizilmez.",legendCandidateNote:"Kesikli renkli sınırlar deneysel Sentinel-2 adaylarıdır; doğrulanmış krater sınırı veya ölçülmüş alan değildir.",legendEmpty:"Harita sembollerini ve veri sınırlamalarını görmek için bir parametre seçin."},
 ru:{map:"ПРОСТРАНСТВЕННЫЙ ВИД КРАТЕРА · СПУТНИКОВАЯ КАРТА",mapPending:"Загрузка датированных кандидатных границ…",mapAvailable:"Экспериментальные контуры по {n} датированным сценам Sentinel-2. Они нестабильны и не являются подтверждённой границей или площадью кратера.",mapMissing:"Пространственный продукт границ отсутствует. Маркер показывает только опорное местоположение кратера.",eyebrow:"МНОГОСПУТНИКОВАЯ ОБСЕРВАТОРИЯ КРАТЕРА",title:"Эволюция кратера и экологический мониторинг",intro:"Наблюдайте за кратером и его окрестностями по архивам разных спутников. Каждый результат связан с опубликованным наблюдением; отсутствующие измерения не выдумываются.",layers:"ПАРАМЕТРЫ МОНИТОРИНГА",crater:"Площадь кратера",temperature:"Температура поверхности",fire:"Обнаружения активного горения",vegetation:"Растительность · NDVI",moisture:"Влажность поверхности",reflectance:"Отражательная способность и альбедо",radar:"Радиолокационное обратное рассеяние",cover:"Земной покров",elevation:"Рельеф и высота",timeline:"ВРЕМЕННАЯ ШКАЛА НАБЛЮДЕНИЙ",sources:"СПУТНИКОВЫЕ ИСТОЧНИКИ",coverage:"Опубликованный охват каталога",none:"Для этого параметра нет опубликованного подтверждённого измерения.",catalogue:"Только записи каталога",processed:"Опубликован обработанный растр",validated:"Независимая проверка завершена",limited:"Ограниченный / дополнительный источник",status:"СТАТУС ДАННЫХ",warning:"Научные ограничения",warningText:"Тепловая точка не является температурой кратера. У Sentinel-2 нет теплового канала. Пиксели MODIS и VIIRS слишком крупные для точного картирования края кратера. Кандидатная сегментация не является подтверждённой границей. Значения разных сенсоров не подменяются и не усредняются скрытно.",range:"Диапазон дат наблюдений",records:"записей каталога",noData:"В загруженном манифесте нет наблюдений.",loading:"Загрузка опубликованных спутниковых записей…",error:"Не удалось загрузить спутниковый каталог. Измерения скрыты.",sourceNote:"Источник и разрешение показаны отдельно; наличие записи каталога не означает наличие обработанного продукта.",year:"Год",all:"Все годы",earlier:"Ранее",later:"Позже",compare:"Сравнить выбранные годы",noCompare:"Подтверждённое сравнение площади кратера по годам пока отсутствует.",notTemp:"По этим данным нельзя определить прямую температуру кратера или пламени.",layersHint:"Выберите параметр, чтобы изучить его доказательства и ограничения.",legend:"ЛЕГЕНДА КАРТЫ · ЧТО ВЫ ВИДИТЕ",legendReference:"Опорный центр кратера",legendCandidate:"Датированный экспериментальный контур-кандидат",legendBasemap:"Спутниковая подложка",legendReferenceDesc:"Небольшой заполненный круг показывает только опорное местоположение.",legendCandidateDesc:"Пунктирные контуры — датированные кандидаты Sentinel-2, а не подтверждённый край кратера.",legendBasemapDesc:"Спутниковое изображение служит фоновой картой для географического контекста.",legendNotMapped:"Этот параметр показан только в панели доказательств и каталоге; соответствующий растровый слой на карте сейчас не отображается.",legendCandidateNote:"Цветные пунктирные контуры — экспериментальные кандидаты Sentinel-2, а не подтверждённые границы или измеренная площадь кратера.",legendEmpty:"Выберите параметр, чтобы увидеть условные обозначения и ограничения данных."}
};
const PARAMS=[
 {id:"crater",key:"crater",sources:["sentinel-2-l2a"],match:o=>false,detail:"Sentinel-2 candidate masks exist in the manifest, but the current candidates are unstable and independently unvalidated. No crater area or growth class is published."},
 {id:"temperature",key:"temperature",sources:["landsat-c2-l2"],match:o=>!!(o.surface_temperature_c||(o.assets||[]).some(a=>a.role==="preview"&&/lst|temperature/i.test((a.id||"")+" "+(a.title||"")))),detail:"Only processed Landsat ST products can support numeric land-surface-temperature summaries. They do not measure flame temperature."},
 {id:"fire",key:"fire",sources:["viirs-375m","modis-thermal"],match:o=>!!(o.processing_version||"").startsWith("firms-discovery/"),detail:"VIIRS/MODIS FIRMS detections are point detections with overpass, confidence and pixel-size limits; they are not temperature rasters."},
 {id:"vegetation",key:"vegetation",sources:["sentinel-2-l2a","landsat-c2-l2"],match:o=>(o.assets||[]).some(a=>/ndvi/i.test((a.id||"")+" "+(a.title||""))),detail:"NDVI requires a published, quality-screened raster or numeric series. A catalogue scene alone is not a vegetation-change measurement."},
 {id:"moisture",key:"moisture",sources:["sentinel-2-l2a","landsat-c2-l2"],match:o=>(o.assets||[]).some(a=>/ndmi|moisture/i.test((a.id||"")+" "+(a.title||""))),detail:"Surface-moisture indices are proxies and are affected by soil, vegetation and acquisition conditions. They are not groundwater measurements."},
 {id:"reflectance",key:"reflectance",sources:["sentinel-2-l2a","landsat-c2-l2"],match:o=>(o.assets||[]).some(a=>/albedo|reflectance/i.test((a.id||"")+" "+(a.title||""))),detail:"Reflectance products require atmospheric correction, consistent processing and comparable acquisition conditions."},
 {id:"radar",key:"radar",sources:["sentinel-1-grd","sentinel-1-rtc"],match:o=>(o.assets||[]).some(a=>/backscatter|rtc|vv|vh/i.test((a.id||"")+" "+(a.title||""))),detail:"Radar backscatter can support surface-change screening but is affected by geometry, moisture, incidence angle and processing."},
 {id:"cover",key:"cover",sources:["sentinel-2-l2a"],match:o=>(o.assets||[]).some(a=>/land.?cover|worldcover/i.test((a.id||"")+" "+(a.title||""))),detail:"Land-cover classes must be tied to the product year and class legend; a static map is not a change series."},
 {id:"elevation",key:"elevation",sources:[],match:o=>false,detail:"Terrain products describe elevation and morphology. No repeated high-resolution crater survey is currently published in this manifest."}
];
let manifest=null,active="temperature",language="en";
const t=k=>(COPY[language]||COPY.en)[k]||COPY.en[k]||k;
function yearOf(v){const d=new Date(v);return Number.isNaN(d.getTime())?null:d.getUTCFullYear()}
function sourceMap(){return new Map((manifest?.sources||[]).map(s=>[s.id,s]))}
function productReady(id){return (manifest?.observations||[]).some(o=>PARAMS.find(p=>p.id===id)?.match(o))}
let ceMap=null;
async function initMap(){
 const root=$("ce-map");
 if(!root)return;
 if(!window.L){root.innerHTML='<p class="ce-map-fallback">Interactive map library unavailable. Spatial measurements are withheld.</p>';return}
 ceMap=L.map(root,{scrollWheelZoom:false}).setView([40.25258,58.43933],16);
 L.tileLayer("https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,attribution:"Imagery © Esri, Maxar, Earthstar Geographics"}).addTo(ceMap);
 L.circleMarker([40.25258,58.43933],{radius:4,color:"#e1bd73",weight:2,fillColor:"#e1bd73",fillOpacity:1}).addTo(ceMap).bindTooltip("Darvaza gas crater · reference centre");
 const scenes=manifest?.time_series?.crater_segmentation?.candidate_scenes||[];
 const palette=["#e1bd73","#68b8a2","#a6b6d6","#d58b6a"];
 let shown=0;
 for(let i=0;i<scenes.length;i++){
  const scene=scenes[i],asset=(scene.assets||[]).find(a=>String(a.href||"").endsWith("candidate-boundaries.geojson"));
  if(!asset)continue;
  try{
   const url=asset.href.startsWith("http")?asset.href:new URL(asset.href,"https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/").href;
   const response=await fetch(url);if(!response.ok)continue;
   const geo=await response.json();
   const layer=L.geoJSON(geo,{style:{color:palette[i%palette.length],weight:2,fillOpacity:.08,dashArray:"5 4"}});
   if(layer.getLayers().length){layer.addTo(ceMap);layer.bindTooltip("Exploratory candidate · "+String(scene.acquired_at||"").slice(0,10));shown++}
  }catch(error){console.warn("Candidate boundary unavailable:",error)}
 }
 $("ce-map-note").textContent=shown?t("mapAvailable").replace("{n}",String(shown)):t("mapMissing");
 setTimeout(()=>ceMap.invalidateSize(),120);
}
function render(){
 if(!manifest)return;
 const observations=manifest.observations||[],sources=sourceMap();
 const years=[...new Set(observations.map(o=>yearOf(o.acquired_at)).filter(Boolean))].sort((a,b)=>a-b);
 const dates=observations.map(o=>o.acquired_at).filter(v=>v&&!Number.isNaN(Date.parse(v))).sort();
 $("ce-range").textContent=dates.length?new Date(dates[0]).toISOString().slice(0,10)+" — "+new Date(dates[dates.length-1]).toISOString().slice(0,10):t("noData");
 $("ce-total").textContent=observations.length.toLocaleString()+" "+t("records");
 $("ce-year-select").innerHTML='<option value="all">'+t("all")+'</option>'+years.map(y=>'<option value="'+y+'">'+y+'</option>').join("");
 $("ce-timeline").innerHTML=years.length?years.map(y=>{const n=observations.filter(o=>yearOf(o.acquired_at)===y).length;return '<button type="button" class="ce-year" data-year="'+y+'" aria-label="'+t("year")+' '+y+'"><span>'+y+'</span><i style="--ce-count:'+Math.max(8,Math.round(n/Math.max(1,...years.map(z=>observations.filter(o=>yearOf(o.acquired_at)===z).length))*100))+'%"></i><small>'+n+'</small></button>'}).join(""):'<p>'+t("noData")+'</p>';
 $("ce-sources").innerHTML=(manifest.sources||[]).map(s=>'<article class="ce-source"><strong>'+String(s.name||s.id)+'</strong><span>'+String(s.provider||"Provider not specified")+'</span><small>'+Number(s.scene_count||0).toLocaleString()+' scenes · '+(s.native_resolution_m? s.native_resolution_m+" m":"resolution varies")+'</small><em class="ce-source-status">'+(s.status==="healthy"?"CATALOGUE HEALTHY":"STATUS: "+String(s.status||"UNKNOWN").toUpperCase())+'</em></article>').join("");
 drawParameter();
}

function renderActiveLegend(){
 const root=$("ce-active-legend");if(!root)return;
 const p=PARAMS.find(x=>x.id===active)||PARAMS[0];
 const scenes=manifest?.time_series?.crater_segmentation?.candidate_scenes||[];
 const candidates=scenes.filter(scene=>(scene.assets||[]).some(a=>String(a.href||"").endsWith("candidate-boundaries.geojson")));
 const item=(symbol,title,description)=>'<article class="ce-legend-card"><div class="ce-legend-card-top"><span class="ce-legend-symbol '+symbol+'"></span><strong>'+title+'</strong></div><p>'+description+'</p></article>';
 const cards=item("ce-legend-point",t("legendReference"),t("legendReferenceDesc"))+
  (candidates.length?item("ce-legend-outline",t("legendCandidate")+' · '+candidates.length,t("legendCandidateDesc")):"")+
  item("ce-legend-basemap",t("legendBasemap"),t("legendBasemapDesc"));
 root.innerHTML='<div class="ce-legend-heading"><strong>'+t("legend")+'</strong><span>'+t(p.key)+'</span></div><div class="ce-legend-cards">'+cards+'</div>'+
  (candidates.length?'<p class="ce-legend-caution">'+t("legendCandidateNote")+'</p>':'')+
  '<p class="ce-legend-footnote">'+t("legendNotMapped")+'</p>';
}
function drawParameter(){
 const p=PARAMS.find(x=>x.id===active)||PARAMS[0],obs=manifest?.observations||[];
 const relevant=obs.filter(o=>p.sources.includes(o.source_id));
 const products=relevant.filter(o=>p.match(o));
 const hasProduct=products.length>0;
 $("ce-detail-title").textContent=t(p.key);
 $("ce-detail-count").textContent=hasProduct?products.length+" processed observation(s)":relevant.length+" catalogue scene(s)";
 $("ce-detail-status").textContent=hasProduct?t("processed"):t("catalogue");
 $("ce-detail-copy").textContent=p.detail;
 $("ce-detail-note").textContent=p.id==="temperature"?t("notTemp"):t("sourceNote");
 $("ce-selected-sources").textContent=p.sources.map(id=>sourcesName(id)).join(" · ")||"Terrain data / separate products";
 $("ce-param-status").textContent=hasProduct?t("processed"):t("none");
 $("ce-parameter-list").querySelectorAll("[data-param]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.param===active)));
 const year=$("ce-year-select").value;
 const filtered=relevant.filter(o=>year==="all"||String(yearOf(o.acquired_at))===year);
 $("ce-observation-list").innerHTML=filtered.length?filtered.slice().sort((a,b)=>String(b.acquired_at).localeCompare(String(a.acquired_at))).slice(0,12).map(o=>'<li><span>'+String(o.acquired_at||"Date unavailable").slice(0,10)+'</span><strong>'+String(o.source_id||"Unknown source")+'</strong><small>'+String(o.scene_id||o.id||"Observation")+'</small></li>').join(""):'<li class="ce-no-records">'+t("noData")+'</li>';
 $("ce-compare-note").textContent=p.id==="crater"?t("noCompare"):t("layersHint");
 renderActiveLegend();
}
function sourcesName(id){return sourceMap().get(id)?.name||id}
function setLanguage(next){language=COPY[next]?next:"en";const mapTitle=ROOT.querySelector("[data-ce-copy=\"map\"]");if(mapTitle)mapTitle.textContent=t("map");const mapNote=$("ce-map-note");if(mapNote&&!manifest)mapNote.textContent=t("mapPending");ROOT.querySelectorAll("[data-ce-copy]").forEach(el=>{el.textContent=t(el.dataset.ceCopy)});render()}
async function load(){
 const urls=["./manifest-live.json","https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/manifest.json?download=true","./manifest.json"];
 let lastError;
 for(const url of urls){try{const r=await fetch(url,{cache:"no-store"});if(!r.ok)throw Error("HTTP "+r.status);const data=await r.json();if(!Array.isArray(data.observations)||!Array.isArray(data.sources))throw Error("Manifest schema mismatch");manifest=data;render();ROOT.dataset.status="loaded";initMap();return}catch(e){lastError=e}}
 ROOT.dataset.status="error";$("ce-loading").textContent=t("error");console.warn("Crater evolution catalogue unavailable",lastError);
}
ROOT.querySelectorAll("[data-param]").forEach(b=>b.addEventListener("click",()=>{active=b.dataset.param;drawParameter()}));
$("ce-year-select")?.addEventListener("change",drawParameter);
$("ce-timeline")?.addEventListener("click",e=>{const b=e.target.closest("[data-year]");if(!b)return;$("ce-year-select").value=b.dataset.year;drawParameter()});
document.addEventListener("darvaza-language-change",e=>setLanguage(e.detail?.language||document.documentElement.dataset.language||"en"));
setLanguage(document.documentElement.dataset.language||"en");
$("ce-loading").textContent=t("loading");
load();
})();