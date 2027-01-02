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
const COPY = {
  en: {
    mapScaleTitle: "How to read the map",
    deltaNegative: "Fewer after",
    deltaZero: "No net change",
    deltaPositive: "More after",
    beforeCount: "Before detections",
    afterCount: "After detections",
    netCount: "Net change",
    fireScaleNote: "Colour intensity is scaled to the 98th percentile of absolute per-cell change; exact endpoints are not included in the published product.",
    detections: "detections",
    validPixels: "valid pixels",
    moduleNoProduct: "No comparable published product for this parameter in the selected period.",
    satelliteBasemap: "Satellite imagery",
    topographicBasemap: "Topographic",
    yearComparison: "Year comparison",
    publishedComparisons: "published comparison product(s)",
    mapProductAvailable: "A published change layer is displayed on the map.",
    mapNoProduct: "No published change layer is available for this parameter yet.",
    crater: "Possible crater edge (experimental)",
    map: "MAP · CRATER AND SURROUNDING AREA",
    mapLocation: "DARVAZA GAS CRATER · AHAL, TURKMENISTAN",
    mapCoordinates: "Reference point · 40.25258° N, 58.43933° E",
    mapMarker: "DARVAZA CRATER · REFERENCE LOCATION",
    mapNorth: "NORTH",
    mapPending: "Loading crater map…",
    mapAvailable: "The map shows the crater location and published comparison layers.",
    mapMissing: "The map marks the crater location. Published change layers appear when available.",
    eyebrow: "MULTI-SATELLITE CRATER OBSERVATORY",
    title: "Crater evolution & environmental monitoring",
    intro: "Track the crater and its surroundings through independent satellite archives. Every result is tied to a published observation; missing measurements stay missing.",
    layers: "MONITORING PARAMETERS",
    temperature: "Land-surface temperature",
    fire: "Active-fire detections",
    vegetation: "Vegetation · NDVI",
    moisture: "Surface moisture",
    reflectance: "Surface reflectance & albedo",
    radar: "Radar backscatter",
    cover: "Land cover",
    elevation: "Terrain & elevation",
    timeline: "OBSERVATION TIMELINE",
    sources: "SATELLITE SOURCES",
    coverage: "Published catalogue coverage",
    sourceNotSpecified: "Source not specified",
    none: "No validated measurement is currently published for this parameter.",
    catalogue: "Catalogue records only",
    processed: "Processed raster published",
    validated: "Independent validation complete",
    limited: "Limited / complementary source",
    status: "DATA STATUS",
    warning: "Scientific limits",
    warningText: "Hotspot detections are not crater temperature. Satellite index changes are exploratory signals and do not prove a specific environmental cause. Different sensors are never silently substituted or averaged.",
    range: "Observed date range",
    records: "catalogue records",
    noData: "No observations available in the loaded manifest.",
    loading: "Loading published satellite records…",
    error: "Satellite catalogue could not be loaded. Measurements are withheld.",
    sourceNote: "Source and resolution are shown separately; catalogue availability does not mean a processed product exists.",
    year: "Year",
    all: "All years",
    earlier: "Earlier",
    later: "Later",
    compare: "Compare selected years",
    noCompare: "No validated year-to-year crater area comparison is available yet.",
    notTemp: "No direct crater or flame temperature is inferred from these data.",
    layersHint: "Select a parameter to inspect its evidence and limitations.",
    legend: "MAP LEGEND · WHAT YOU ARE SEEING",
    layerSelected: "SELECTED MONITORING LAYER",
    layerMeaning: "What does this layer show?",
    layerSources: "Data source(s)",
    layerAvailability: "Data availability",
    layerCatalogue: "Satellite images are listed, but a processed analysis map is not available for this topic yet.",
    layerProcessed: "Processed data is published for this topic, but it is not automatically drawn as a coloured layer on this map.",
    layerNoSource: "No matching satellite data source is available for this topic in the current catalogue.",
    layerNoOverlay: "Important: choosing this topic does not recolour the map. The map still shows the satellite photo, the location marker and any available experimental crater-edge lines.",
    meaningCrater: "Tracks crater morphology and area only when dated, comparable, validated boundary measurements are published. No experimental candidate outlines are shown.",
    meaningTemperature: "Shows how warm the ground surface looks to the satellite. It does not show air temperature or the temperature of the flames.",
    meaningFire: "Marks places where a satellite detected a possible active fire. A mark is not the exact fire boundary or flame temperature.",
    meaningVegetation: "Shows how green the surface looks in the satellite image. It does not by itself prove that plants are healthy or that desertification is happening.",
    meaningMoisture: "Estimates whether the surface looks relatively wet or dry from reflected light. It does not measure groundwater or water deep in the soil.",
    meaningReflectance: "Shows how much sunlight the ground reflects. Different surfaces reflect different amounts of light.",
    meaningRadar: "Shows how much of a radar signal bounces back to the satellite. Moisture, roughness and viewing angle can change it, so a difference is not automatically real land change.",
    meaningCover: "Labels what covers the ground, such as bare soil, plants or buildings. One dated map cannot show how the land changed.",
    meaningElevation: "Shows terrain height and shape. The current Copernicus DEM is a static surface model, not a repeated survey. No validated multi-year elevation pair is published for crater-floor change.",
    legendReference: "Crater location marker",
    legendCandidate: "Possible edge from a dated satellite image",
    legendBasemap: "Satellite photo (background)",
    legendReferenceDesc: "The small dot marks the crater's reference location. It is not the crater edge.",
    legendCandidateDesc: "Each dashed line is a possible edge detected in a satellite image from a particular date. It has not been confirmed as the real crater edge.",
    legendBasemapDesc: "This is the satellite photo used as the map background; it is not an analysis result.",
    legendNotMapped: "The selected topic explains the data below. It does not add a coloured layer to this map unless a map overlay is explicitly available.",
    legendCandidateNote: "Dashed colours identify possible outlines from different image dates. Colour does not show danger, heat or how much the crater changed.",
    compareHint: "Select one monitoring parameter. The year lists show only years with a published, directly comparable pair for that parameter.",
    selectedModules: "Selected modules:",
    compareTitle: "YEAR-TO-YEAR CHANGE ANALYSIS",
    fromYear: "First year",
    toYear: "Second year",
    compareNoYears: "No comparison years are available.",
    compareSameYear: "Choose two different years to compare.",
    compareSummary: "{a}: {ca}. {b}: {cb}.",
    compareProducts: "Processed products — {pa}; {pb}.",
    compareCandidate: "Experimental candidate outlines available for these years: {n}.",
    compareUnvalidated: "These outlines are not independently validated; they cannot establish crater growth or area change.",
    compareNoRaster: "No processed, comparable raster products are published for these selected years. A measured change cannot be calculated.",
    compareNoMetric: "Some processed records exist, but no comparable metric or georeferenced change layer is published for these years.",
    noYearsForModule: "This parameter has no published comparison pair across different calendar years. Same-year image-date comparisons are not presented as year-to-year change.",
    noPairForYears: "No published comparison for {a} → {b} in this parameter.",
    matchingProducts: "matching published product(s)",
    positiveSignal: "Positive signal area",
    negativeSignal: "Negative signal area",
    validCoverage: "Common valid pixels",
    extent: "Analysis area",
    extentUnknown: "Not specified",
    fireMapMeaning: "The map shows FIRMS hotspot detection-count differences per source-sized grid cell for the selected windows; it is not a fire perimeter or heat map.",
    fireMapCaution: "Detection counts depend on satellite overpasses, cloud cover, sensor resolution and detection thresholds. Zero detections do not prove there was no fire.",
    moistureMapMeaning: "This preview represents one approximate ERA5-Land grid cell (~9 km) around the returned coordinate. It is regional reanalysis context, not a crater-scale moisture map.",
    deltaLayerMeaning: "The map overlay is the pixel-by-pixel difference between the two published dates. It covers the documented analysis window, not the entire region.",
    deltaLayerCaution: "Positive and negative values describe the selected satellite metric; they do not automatically mean improvement, damage, or crater growth.",
    deltaScaleRange: "Measured colour range: ±{limit} {unit} · after − before.",
    datePairLabel: "Available image-date comparison",
    dateComparison: "Published image-date comparison",
    legendEmpty: "Select a monitoring parameter to see the map symbols and data limitations."
  },
  tm: {
    mapScaleTitle: "Kartany nähili okamaly",
    deltaNegative: "Soňra azaldy",
    deltaZero: "Arassa üýtgeşme ýok",
    deltaPositive: "Soňra artdy",
    beforeCount: "Öňki anyklamalar",
    afterCount: "Soňky anyklamalar",
    netCount: "Arassa üýtgeşme",
    fireScaleNote: "Reňkiň güýji öýjüklerdäki mutlak üýtgeşmäniň 98-nji percentiline görä ölçelýär; takyk şkala çäkleri çap edilen önümde berilmeýär.",
    detections: "anyklama",
    validPixels: "dogry piksel",
    moduleNoProduct: "Saýlanan döwür üçin bu parametr boýunça deňeşdirip bolýan çap edilen önüm ýok.",
    satelliteBasemap: "Emeli hemra suraty",
    topographicBasemap: "Ýer relýefi",
    yearComparison: "Ýyl boýunça deňeşdirme",
    publishedComparisons: "çap edilen deňeşdirme önümi",
    mapProductAvailable: "Çap edilen üýtgeşme gatlagy kartada görkezilýär.",
    mapNoProduct: "Bu parametr üçin entek çap edilen üýtgeşme gatlagy ýok.",
    crater: "Krateriň mümkin bolan gyrasy (synag)",
    map: "KARTA · KRATER WE ONUŇ TÖWEREGI",
    mapLocation: "DERWEZE GAZ KRATERI · AHAL, TÜRKMENISTAN",
    mapCoordinates: "Ýerleşýän nokady · 40.25258° D, 58.43933° G",
    mapMarker: "DERWEZE KRATERI · ÝERLEŞÝÄN ÝERI",
    mapNorth: "DEMIRGAZYK",
    mapPending: "Krater kartasy ýüklenýär…",
    mapAvailable: "Kartada krateriň ýerleşýän ýeri we çap edilen deňeşdirme gatlaklary görkezilýär.",
    mapMissing: "Karta krateriň ýerleşýän ýerini belleýär. Çap edilen üýtgeşme gatlaklary elýeterli bolanda görkezilýär.",
    eyebrow: "KÖP UÝDULY KRATER GÖZEGÇILIGI",
    title: "Krateriň ösüşi we daşky gurşawa gözegçilik",
    intro: "Krateri we onuň töweregini dürli emeli hemra arhiwleri arkaly öwreniň. Her netije çap edilen gözegçilik bilen baglanyşykly; ýok maglumatlar oýlanyp tapylmaýar.",
    layers: "GÖZEGÇILIK PARAMETRLERI",
    temperature: "Ýer üstüniň temperaturasy",
    fire: "Ot çeşmesiniň anyklamalary",
    vegetation: "Ösümlikler · NDVI",
    moisture: "Ýerüsti çyglylyk",
    reflectance: "Ýer üstüniň şöhle serpikdirmesi",
    radar: "Radar yzyna serpikmesi",
    cover: "Ýer örtügi",
    elevation: "Relýef we beýiklik",
    timeline: "GÖZEGÇILIK WAGT ÇIZGISI",
    sources: "EMELI HEMRA ÇEŞMELERI",
    coverage: "Çap edilen katalog maglumatlary",
    sourceNotSpecified: "Çeşme görkezilmedik",
    none: "Bu parametr üçin tassyklanan ölçeg çap edilmedi.",
    catalogue: "Diňe katalog ýazgylary",
    processed: "Işlenen raster çap edildi",
    validated: "Garaşsyz tassyklama tamamlandy",
    limited: "Çäklendirilen / goşmaça çeşme",
    status: "MAGLUMAT ÝAGDAÝY",
    warning: "Ylmy çäklendirmeler",
    warningText: "Ot çeşmesiniň anyklanmagy krateriň temperaturasy däldir. Emeli hemra indeksleriniň üýtgemegi synag signalydyr we belli bir daşky gurşaw sebäbini özbaşdak subut etmeýär. Dürli sensorlaryň maglumatlary gizlin çalşyrylmaýar ýa-da ortaça alynmaýar.",
    range: "Gözegçilik seneleri",
    records: "katalog ýazgysy",
    noData: "Ýüklenen sanawda gözegçilik ýok.",
    loading: "Çap edilen emeli hemra ýazgylary ýüklenýär…",
    error: "Emeli hemra katalogy ýüklenmedi. Ölçegler görkezilmeýär.",
    sourceNote: "Çeşme we çözgüt aýratyn görkezilýär; katalogda bolmagy işlenen önümiň bardygyny aňlatmaýar.",
    year: "Ýyl",
    all: "Ähli ýyllar",
    earlier: "Öňki",
    later: "Soňky",
    compare: "Saýlanan ýyllary deňeşdir",
    noCompare: "Krater meýdanynyň ýyllar boýunça tassyklanan deňeşdirmesi entek ýok.",
    notTemp: "Bu maglumatlardan krateriň ýa-da alawyň göni temperaturasy çykarylmaýar.",
    layersHint: "Subutnamalary we çäklendirmeleri görmek üçin parametri saýlaň.",
    legend: "KARTANYŇ ŞERTLI BELGILERI · GÖRÜNÝÄN MAGLUMATLAR",
    layerSelected: "SAÝLANAN GÖZEGÇILIK GATLAŇY",
    layerMeaning: "Bu gatlak nämäni görkezýär?",
    layerSources: "Maglumat çeşmesi(leri)",
    layerAvailability: "Maglumatyň elýeterliligi",
    layerCatalogue: "Emeli hemra suratlary katalogda bar, ýöne bu mowzuk üçin işlenen seljeriş kartasy entek ýok.",
    layerProcessed: "Bu mowzuk üçin işlenen maglumat çap edildi, ýöne ol awtomatik ýagdaýda kartada reňkli gatlak hökmünde görkezilmeýär.",
    layerNoSource: "Häzirki katalogda bu mowzuga degişli emeli hemra maglumat çeşmesi ýok.",
    layerNoOverlay: "Üns beriň: bu mowzugy saýlamak kartanyň reňklerini üýtgetmeýär. Kartada emeli hemra suraty, ýerleşýän ýer nokady we bar bolan synag krater çyzyklary görkezilýär.",
    meaningCrater: "Sputnik suratlarynda krateriň gyrasy bolup biljek şekilleri gözleýär. Bu çyzyklar öwrenmek üçin çaklamalardyr, ölçenen krater meýdany däldir.",
    meaningTemperature: "Emeli hemra üçin ýer üstüniň nähili ýyly görünýändigini görkezýär. Howanyň ýa-da alawyň temperaturasyny görkezmeýär.",
    meaningFire: "Emeli hemranyň mümkin bolan işjeň ot hökmünde anyklan ýerlerini belleýär. Bellik otuň takyk araçägi ýa-da alawyň temperaturasy däldir.",
    meaningVegetation: "Emeli hemra suratynda ýeriň nähili ýaşyl görünýändigini görkezýär. Bu ösümlikleriň sagdynlygyny ýa-da çölleşmegiň bolup geçýändigini özbaşdak subut etmeýär.",
    meaningMoisture: "Yza serpilen şöhle arkaly ýeriň otnositel çygly ýa-da gurak görünýändigini çaklaýar. Ýerasty suwy ýa-da topragyň çuň gatlagyndaky suwy ölçemeýär.",
    meaningReflectance: "Ýer üstüniň gün şöhlesiniň näçe bölegini yzyna serpikdirýändigini görkezýär. Dürli ýüzler ýagtylygy dürli möçberde serpikdirýär.",
    meaningRadar: "Radar signalynyň näçe böleginiň emeli hemra gaýdyp gelýändigini görkezýär. Çyglylyk, üstüň büdür-südürligi we serediş burçy oňa täsir edýär; şonuň üçin tapawut hemişe ýerdäki hakyky üýtgeşme däldir.",
    meaningCover: "Ýeriň üstüni açyk toprak, ösümlik ýa-da jaýlar ýaly görnüşlere bölýär. Diňe bir seneli karta ýeriň nähili üýtgändigini görkezip bilmeýär.",
    meaningElevation: "Ýeriň beýikligini we relýefiň görnüşini görkezýär. Häzirki Copernicus DEM statik ýerüsti modelidir, gaýtalanýan ölçeg däl. Krateriň düýbüniň ýyllar boýunça üýtgeşmesini görkezýän tassyklanan deňeşdirme maglumatlary çap edilmedi.",
    legendReference: "Krateriň ýerleşýän ýerini görkezýän nokat",
    legendCandidate: "Seneli emeli hemra suratyndan tapylan mümkin bolan gyrasy",
    legendBasemap: "Fon hökmünde ulanylýan emeli hemra suraty",
    legendReferenceDesc: "Kiçi nokat krateriň ýerleşýän ýerini görkezýär. Ol krateriň gyrasy däldir.",
    legendCandidateDesc: "Her bir nokat çyzyk belli bir senedäki emeli hemra suratyndan tapylan mümkin bolan gyrany görkezýär. Onuň krateriň hakyky gyrasydygy tassyklanmady.",
    legendBasemapDesc: "Bu, kartanyň fonundaky emeli hemra suratydyr; seljermäniň netijesi däldir.",
    legendNotMapped: "Saýlanan mowzuk aşakdaky maglumatlary düşündirýär. Aýratyn karta gatlagy ýok bolsa, ol bu karta täze reňkli gatlak goşmaýar.",
    legendCandidateNote: "Dürli reňkli nokat çyzyklar dürli senelerdäki suratlaryň mümkin bolan araçäklerini görkezýär. Reňk howpy, ýylylygy ýa-da krateriň näçe üýtgändigini aňlatmaýar.",
    compareHint: "Bir gözegçilik parametrini saýlaň. Ýyl sanawlarynda diňe şol parametr üçin göni deňeşdirip bolýan çap edilen maglumatlary bolan ýyllar görkeziler.",
    selectedModules: "Saýlanan modullar:",
    compareTitle: "ÝYLLAR ARALYGYNDAKY ÜÝTGEŞMÄNIŇ SELJERMESI",
    fromYear: "Birinji ýyl",
    toYear: "Ikinji ýyl",
    compareNoYears: "Deňeşdirmek üçin ýyllar ýok.",
    compareSameYear: "Deňeşdirmek üçin iki dürli ýyly saýlaň.",
    compareSummary: "{a}: {ca}. {b}: {cb}.",
    compareProducts: "Işlenen önümler — {pa}; {pb}.",
    compareCandidate: "Bu ýyllar üçin bar bolan synag araçäkleriniň sany: {n}.",
    compareUnvalidated: "Bu araçäkler garaşsyz tassyklanmady; krateriň ulalandygyny ýa-da meýdanyň üýtgändigini subut etmeýär.",
    compareNoRaster: "Saýlanan ýyllar üçin deňeşdirip bolýan işlenen raster çap edilmedi. Ölçenen üýtgeşmäni hasaplap bolmaýar.",
    compareNoMetric: "Käbir işlenen ýazgylar bar, ýöne bu ýyllar üçin deňeşdirip bolýan ölçeg ýa-da geografik üýtgeşme gatlagy çap edilmedi.",
    noYearsForModule: "Bu parametr üçin dürli senenama ýyllarynyň arasynda çap edilen deňeşdirme ýok. Bir ýylyň içindäki surat seneleri ýylara üýtgeşme hökmünde görkezilmeýär.",
    noPairForYears: "Bu parametrde {a} → {b} üçin çap edilen deňeşdirme ýok.",
    matchingProducts: "deňeşdirme önümi",
    positiveSignal: "Oňyn signal meýdany",
    negativeSignal: "Ters signal meýdany",
    validCoverage: "Umumy dogry piksel",
    extent: "Seljeriş meýdany",
    extentUnknown: "Görkezilmedik",
    deltaLayerMeaning: "Kartadaky gatlak iki çap edilen senäniň piksel boýunça tapawudyny görkezýär. Ol diňe görkezilen seljeriş meýdanyny öz içine alýar, tutuş sebiti däl.",
    deltaLayerCaution: "Oňyn we ters bahalar saýlanan emeli hemra ölçeginiň signalyny görkezýär; olar awtomatik ýagdaýda gowulaşma, zyýan ýa-da krateriň ulalmagy diýmek däldir.",
    deltaScaleRange: "Ölçenen reňk aralygy: ±{limit} {unit} · soňky − öňki.",
    datePairLabel: "Elýeterli emeli hemra suratlarynyň seneleri boýunça deňeşdirme",
    dateComparison: "Çap edilen surat seneleriniň deňeşdirmesi",
    legendEmpty: "Kartanyň belgilerini we maglumat çäklendirmelerini görmek üçin parametr saýlaň.",
    fireMapMeaning: "Karta saýlanan döwürlerde FIRMS tarapyndan anyklanan ot nokatlarynyň çeşmäniň piksel ölçegine laýyk öýjükler boýunça sanynyň tapawudyny görkezýär; bu ýangynyň araçägi ýa-da ýylylyk kartasy däldir.",
    fireMapCaution: "Anyklanan nokatlaryň sany emeli hemranyň geçişine, bulutlara, sensor çözgüdine we anyklaýyş çäklerine baglydyr. Nol anyklama ýangynyň bolmandygyny subut etmeýär.",
    moistureMapMeaning: "Bu deslapky görnüş gaýtarylan koordinatyň töweregindäki takmynan 9 km ölçegli bir ERA5-Land gözenek öýjügini görkezýär. Bu sebitleýin gaýtadan seljeriş maglumatydyr, krater ölçegindäki çyglylyk kartasy däldir."
  },
  tr: {
    mapScaleTitle: "Harita nasıl okunur",
    deltaNegative: "Sonra daha az",
    deltaZero: "Net değişim yok",
    deltaPositive: "Sonra daha fazla",
    beforeCount: "Önceki tespitler",
    afterCount: "Sonraki tespitler",
    netCount: "Net değişim",
    fireScaleNote: "Renk yoğunluğu, hücre başına mutlak değişimin 98. yüzdeliğine göre ölçeklenir; kesin uç değerler yayımlanan üründe bulunmaz.",
    detections: "tespit",
    validPixels: "geçerli piksel",
    moduleNoProduct: "Seçilen dönem için bu parametrede karşılaştırılabilir yayımlanmış ürün yok.",
    satelliteBasemap: "Uydu görüntüsü",
    topographicBasemap: "Topoğrafya",
    yearComparison: "Yıl karşılaştırması",
    publishedComparisons: "yayımlanmış karşılaştırma ürünü",
    mapProductAvailable: "Yayımlanmış değişim katmanı haritada gösteriliyor.",
    mapNoProduct: "Bu parametre için henüz yayımlanmış değişim katmanı yok.",
    crater: "Olası krater kenarı (deneysel)",
    map: "KRATER KONUM GÖRÜNÜMÜ · UYDU HARİTASI",
    mapLocation: "DARVAZA GAZ KRATERİ · AHAL, TÜRKMENİSTAN",
    mapCoordinates: "Referans noktası · 40.25258° K, 58.43933° D",
    mapMarker: "DARVAZA KRATERİ · KONUM NOKTASI",
    mapNorth: "KUZEY",
    mapPending: "Krater haritası yükleniyor…",
    mapAvailable: "Harita kraterin konumunu ve yayımlanmış karşılaştırma katmanlarını gösterir.",
    mapMissing: "Harita kraterin konumunu işaretler. Yayımlanmış değişim katmanları mevcut olduğunda gösterilir.",
    eyebrow: "ÇOK UYDULU KRATER GÖZLEMEVİ",
    title: "Krater evrimi ve çevresel izleme",
    intro: "Krateri ve çevresini farklı uydu arşivleriyle takip edin. Her sonuç yayımlanmış bir gözleme dayanır; eksik ölçümler uydurulmaz.",
    layers: "İZLEME PARAMETRELERİ",
    temperature: "Yüzey sıcaklığı",
    fire: "Aktif yangın tespitleri",
    vegetation: "Bitki örtüsü · NDVI",
    moisture: "Yüzey nemi",
    reflectance: "Yüzey yansıtımı ve albedo",
    radar: "Radar geri saçılımı",
    cover: "Arazi örtüsü",
    elevation: "Arazi ve yükseklik",
    timeline: "GÖZLEM ZAMAN ÇİZELGESİ",
    sources: "UYDU KAYNAKLARI",
    coverage: "Yayımlanmış katalog kapsamı",
    none: "Bu parametre için doğrulanmış ölçüm yayımlanmadı.",
    catalogue: "Yalnızca katalog kayıtları",
    processed: "İşlenmiş raster yayımlandı",
    validated: "Bağımsız doğrulama tamamlandı",
    limited: "Sınırlı / tamamlayıcı kaynak",
    status: "VERİ DURUMU",
    warning: "Bilimsel sınırlamalar",
    warningText: "Bir sıcak nokta krater sıcaklığı değildir. Uydu indekslerindeki değişimler deneysel sinyallerdir ve belirli bir çevresel nedeni tek başına kanıtlamaz. Farklı sensörlerin verileri sessizce birbirinin yerine kullanılmaz veya ortalanmaz.",
    range: "Gözlem tarih aralığı",
    records: "katalog kaydı",
    noData: "Yüklenen manifestte gözlem bulunmuyor.",
    loading: "Yayımlanmış uydu kayıtları yükleniyor…",
    error: "Uydu kataloğu yüklenemedi. Ölçümler gösterilmiyor.",
    sourceNote: "Kaynak ve çözünürlük ayrı gösterilir; katalog kaydı, işlenmiş ürün bulunduğu anlamına gelmez.",
    year: "Yıl",
    all: "Tüm yıllar",
    earlier: "Önceki",
    later: "Sonraki",
    compare: "Seçilen yılları karşılaştır",
    noCompare: "Henüz doğrulanmış yıllar arası krater alanı karşılaştırması yok.",
    notTemp: "Bu verilerden kraterin veya alevin doğrudan sıcaklığı çıkarılmaz.",
    layersHint: "Kanıtları ve sınırlamaları incelemek için bir parametre seçin.",
    legend: "HARİTA LEJANTI · GÖRDÜKLERİNİZ",
    layerSelected: "SEÇİLİ İZLEME KATMANI",
    layerMeaning: "Bu katman neyi gösteriyor?",
    layerSources: "Veri kaynağı/kaynakları",
    layerAvailability: "Veri durumu",
    layerCatalogue: "Uydu görüntüleri katalogda listeleniyor, ancak bu konu için işlenmiş analiz haritası henüz yok.",
    layerProcessed: "Bu konu için işlenmiş veri yayımlandı, ancak haritada otomatik olarak renkli bir katman şeklinde gösterilmiyor.",
    layerNoSource: "Mevcut katalogda bu konuyla eşleşen bir uydu veri kaynağı yok.",
    layerNoOverlay: "Önemli: bu konuyu seçmek haritanın renklerini değiştirmez. Haritada uydu fotoğrafı, konum işaretçisi ve varsa deneysel krater çizgileri görünür.",
    meaningCrater: "Uydu görüntülerinde kraterin kenarı olabilecek şekilleri arar. Bu çizgiler inceleme amaçlı tahminlerdir; ölçülmüş krater alanı değildir.",
    meaningTemperature: "Yeryüzünün uyduya ne kadar sıcak göründüğünü gösterir. Hava sıcaklığını veya alevlerin sıcaklığını göstermez.",
    meaningFire: "Uydunun olası aktif yangın algıladığı yerleri işaretler. İşaret, yangının kesin sınırı veya alev sıcaklığı değildir.",
    meaningVegetation: "Uydu görüntüsünde yüzeyin ne kadar yeşil göründüğünü gösterir. Tek başına bitkilerin sağlıklı olduğunu veya çölleşme yaşandığını kanıtlamaz.",
    meaningMoisture: "Yansıyan ışıktan yüzeyin göreli olarak ıslak mı kuru mu göründüğünü tahmin eder. Yeraltı suyunu veya toprağın derinlerindeki suyu ölçmez.",
    meaningReflectance: "Yerin güneş ışığının ne kadarını geri yansıttığını gösterir. Farklı yüzeyler ışığı farklı miktarda yansıtır.",
    meaningRadar: "Radar sinyalinin ne kadarının uyduya geri döndüğünü gösterir. Nem, yüzey pürüzlülüğü ve bakış açısı bunu değiştirebilir; bu yüzden fark her zaman gerçek arazi değişimi değildir.",
    meaningCover: "Yüzeyin çıplak toprak, bitki veya binalar gibi neyle kaplı olduğunu sınıflandırır. Tek tarihli harita arazinin nasıl değiştiğini gösteremez.",
    meaningElevation: "Arazinin yüksekliğini ve şeklini gösterir. Mevcut Copernicus DEM statik bir yüzey modelidir, tekrarlı ölçüm değildir. Krater tabanındaki yıllar arası değişimi gösteren doğrulanmış karşılaştırmalı veri yayımlanmamıştır.",
    legendReference: "Kraterin konumunu gösteren nokta",
    legendCandidate: "Tarihli uydu görüntüsünde bulunan olası kenar",
    legendBasemap: "Arka plandaki uydu fotoğrafı",
    legendReferenceDesc: "Küçük nokta kraterin konumunu gösterir. Kraterin kenarı değildir.",
    legendCandidateDesc: "Her kesikli çizgi, belirli bir tarihteki uydu görüntüsünde bulunan olası kenarı gösterir. Gerçek krater kenarı olduğu doğrulanmamıştır.",
    legendBasemapDesc: "Bu, haritanın arka planındaki uydu fotoğrafıdır; analiz sonucu değildir.",
    legendNotMapped: "Seçilen konu aşağıdaki verileri açıklar. Harita katmanı ayrıca mevcut değilse haritaya yeni bir renk katmanı eklemez.",
    legendCandidateNote: "Farklı kesikli renkler, farklı tarihlerdeki görüntülerden bulunan olası sınırları gösterir. Renk; tehlike, sıcaklık veya kraterdeki değişim miktarı anlamına gelmez.",
    compareHint: "Tek bir izleme parametresi seçin. Yıl listelerinde yalnızca bu parametre için doğrudan karşılaştırılabilir yayımlanmış verisi bulunan yıllar gösterilir.",
    selectedModules: "Seçili modüller:",
    compareTitle: "YILLAR ARASI DEĞİŞİM ANALİZİ",
    fromYear: "İlk yıl",
    toYear: "İkinci yıl",
    compareNoYears: "Karşılaştırılabilir yıl bulunamadı.",
    compareSameYear: "Karşılaştırmak için iki farklı yıl seçin.",
    compareSummary: "{a}: {ca}. {b}: {cb}.",
    compareProducts: "İşlenmiş ürünler — {pa}; {pb}.",
    compareCandidate: "Bu yıllar için bulunan deneysel aday sınır sayısı: {n}.",
    compareUnvalidated: "Bu sınırlar bağımsız doğrulanmamıştır; krater büyümesini veya alan değişimini kanıtlayamaz.",
    compareNoRaster: "Seçilen yıllar için karşılaştırılabilir işlenmiş raster yayımlanmamıştır. Ölçülmüş değişim hesaplanamaz.",
    compareNoMetric: "İşlenmiş bazı kayıtlar var; ancak bu yıllar için karşılaştırılabilir ölçüm veya coğrafi değişim katmanı yayımlanmamış.",
    noYearsForModule: "Bu parametre ait farklı takvim yılları arasında yayımlanmış bir karşılaştırma çifti yok. Aynı yıl içindeki görüntü tarihleri yıllar arası değişim olarak sunulmaz.",
    noPairForYears: "Bu parametrede {a} → {b} için yayımlanmış karşılaştırma yok.",
    matchingProducts: "eşleşen yayımlanmış ürün",
    positiveSignal: "Pozitif sinyal alanı",
    negativeSignal: "Negatif sinyal alanı",
    validCoverage: "Ortak geçerli piksel",
    extent: "Analiz alanı",
    extentUnknown: "Belirtilmemiş",
    deltaLayerMeaning: "Harita katmanı, yayımlanmış iki tarih arasındaki piksel bazlı farkı gösterir. Tüm bölgeyi değil, belgelenmiş analiz penceresini kapsar.",
    deltaLayerCaution: "Pozitif ve negatif değerler seçilen uydu ölçütünün sinyalini gösterir; otomatik olarak iyileşme, hasar veya krater büyümesi anlamına gelmez.",
    deltaScaleRange: "Ölçülen renk aralığı: ±{limit} {unit} · sonraki − önceki.",
    datePairLabel: "Mevcut görüntü tarihleri karşılaştırması",
    dateComparison: "Yayımlanmış görüntü tarihleri karşılaştırması",
    legendEmpty: "Harita sembollerini ve veri sınırlamalarını görmek için bir parametre seçin.",
    fireMapMeaning: "Harita, seçilen dönemlerde FIRMS sıcak nokta tespit sayılarının kaynak piksel boyutundaki hücrelere göre farkını gösterir; yangın sınırı veya ısı haritası değildir.",
    fireMapCaution: "Tespit sayıları uydu geçişlerine, bulutlara, sensör çözünürlüğüne ve algılama eşiklerine bağlıdır. Sıfır tespit yangın olmadığını kanıtlamaz.",
    moistureMapMeaning: "Bu önizleme, dönen koordinat çevresindeki yaklaşık 9 km'lik tek bir ERA5-Land grid hücresini temsil eder. Bölgesel yeniden analiz bağlamıdır; krater ölçeğinde nem haritası değildir."
  },
  ru: {
    mapScaleTitle: "Как читать карту",
    deltaNegative: "После меньше",
    deltaZero: "Нет чистого изменения",
    deltaPositive: "После больше",
    beforeCount: "Обнаружения до",
    afterCount: "Обнаружения после",
    netCount: "Чистое изменение",
    fireScaleNote: "Интенсивность цвета масштабируется по 98-му процентилю абсолютного изменения на ячейку; точные пределы шкалы в опубликованном продукте не указаны.",
    detections: "обнаружения",
    validPixels: "действительных пикселей",
    moduleNoProduct: "Для этого параметра за выбранный период нет сопоставимого опубликованного продукта.",
    satelliteBasemap: "Спутниковый снимок",
    topographicBasemap: "Топографическая карта",
    yearComparison: "Сравнение по годам",
    publishedComparisons: "опубликованных продуктов сравнения",
    mapProductAvailable: "Опубликованный слой изменений показан на карте.",
    mapNoProduct: "Для этого параметра пока нет опубликованного слоя изменений.",
    crater: "Возможный край кратера (экспериментально)",
    map: "ПРОСТРАНСТВЕННЫЙ ВИД КРАТЕРА · СПУТНИКОВАЯ КАРТА",
    mapLocation: "ГАЗОВЫЙ КРАТЕР ДАРВАЗА · АХАЛ, ТУРКМЕНИСТАН",
    mapCoordinates: "Опорная точка · 40.25258° с. ш., 58.43933° в. д.",
    mapMarker: "КРАТЕР ДАРВАЗА · МЕСТОПОЛОЖЕНИЕ",
    mapNorth: "СЕВЕР",
    mapPending: "Загрузка карты кратера…",
    mapAvailable: "На карте показано местоположение кратера и опубликованные слои сравнения.",
    mapMissing: "На карте отмечено местоположение кратера. Опубликованные слои изменений появятся при наличии.",
    eyebrow: "МНОГОСПУТНИКОВАЯ ОБСЕРВАТОРИЯ КРАТЕРА",
    title: "Эволюция кратера и экологический мониторинг",
    intro: "Наблюдайте за кратером и его окрестностями по архивам разных спутников. Каждый результат связан с опубликованным наблюдением; отсутствующие измерения не выдумываются.",
    layers: "ПАРАМЕТРЫ МОНИТОРИНГА",
    temperature: "Температура поверхности",
    fire: "Обнаружения активного горения",
    vegetation: "Растительность · NDVI",
    moisture: "Влажность поверхности",
    reflectance: "Отражательная способность и альбедо",
    radar: "Радиолокационное обратное рассеяние",
    cover: "Земной покров",
    elevation: "Рельеф и высота",
    timeline: "ВРЕМЕННАЯ ШКАЛА НАБЛЮДЕНИЙ",
    sources: "СПУТНИКОВЫЕ ИСТОЧНИКИ",
    coverage: "Опубликованный охват каталога",
    none: "Для этого параметра нет опубликованного подтверждённого измерения.",
    catalogue: "Только записи каталога",
    processed: "Опубликован обработанный растр",
    validated: "Независимая проверка завершена",
    limited: "Ограниченный / дополнительный источник",
    status: "СТАТУС ДАННЫХ",
    warning: "Научные ограничения",
    warningText: "Тепловая отметка не является температурой кратера. Изменения спутниковых индексов — экспериментальные сигналы, которые сами по себе не доказывают конкретную экологическую причину. Данные разных сенсоров не подменяются и не усредняются скрытно.",
    range: "Диапазон дат наблюдений",
    records: "записей каталога",
    noData: "В загруженном манифесте нет наблюдений.",
    loading: "Загрузка опубликованных спутниковых записей…",
    error: "Не удалось загрузить спутниковый каталог. Измерения скрыты.",
    sourceNote: "Источник и разрешение показаны отдельно; наличие записи каталога не означает наличие обработанного продукта.",
    year: "Год",
    all: "Все годы",
    earlier: "Ранее",
    later: "Позже",
    compare: "Сравнить выбранные годы",
    noCompare: "Подтверждённое сравнение площади кратера по годам пока отсутствует.",
    notTemp: "По этим данным нельзя определить прямую температуру кратера или пламени.",
    layersHint: "Выберите параметр, чтобы изучить его доказательства и ограничения.",
    legend: "ЛЕГЕНДА КАРТЫ · ЧТО ВЫ ВИДИТЕ",
    layerSelected: "ВЫБРАННЫЙ ПАРАМЕТР МОНИТОРИНГА",
    layerMeaning: "Что показывает этот слой?",
    layerSources: "Источник(и) данных",
    layerAvailability: "Доступность данных",
    layerCatalogue: "Спутниковые снимки есть в каталоге, но обработанная карта анализа для этой темы пока отсутствует.",
    layerProcessed: "Для этой темы опубликованы обработанные данные, но они автоматически не отображаются на карте цветным слоем.",
    layerNoSource: "В текущем каталоге нет подходящего спутникового источника данных для этой темы.",
    layerNoOverlay: "Важно: выбор этой темы не меняет цвета карты. На карте остаются спутниковый снимок, маркер местоположения и доступные экспериментальные линии кратера.",
    meaningCrater: "Ищет на спутниковых снимках формы, которые могут быть краем кратера. Эти линии — предположения для изучения, а не измеренная площадь кратера.",
    meaningTemperature: "Показывает, насколько тёплой поверхность земли выглядит со спутника. Это не температура воздуха или пламени.",
    meaningFire: "Отмечает места, где спутник обнаружил возможное активное горение. Метка не показывает точную границу огня или температуру пламени.",
    meaningVegetation: "Показывает, насколько зелёной выглядит поверхность на спутниковом снимке. Само по себе это не доказывает здоровье растений или опустынивание.",
    meaningMoisture: "По отражённому свету оценивает, выглядит ли поверхность относительно влажной или сухой. Не измеряет грунтовые воды или влагу в глубине почвы.",
    meaningReflectance: "Показывает, какую часть солнечного света отражает поверхность. Разные поверхности отражают разное количество света.",
    meaningRadar: "Показывает, какая часть радиолокационного сигнала возвращается к спутнику. На неё влияют влажность, шероховатость и угол обзора, поэтому различие не обязательно означает реальное изменение поверхности.",
    meaningCover: "Показывает, чем покрыта земля: открытой почвой, растительностью или зданиями. Одна карта за одну дату не показывает изменения.",
    meaningElevation: "Показывает высоту и форму рельефа. Текущая модель Copernicus DEM — статическая модель поверхности, а не повторная съёмка. Проверенные сопоставимые данные за разные годы для оценки изменений дна кратера не опубликованы.",
    legendReference: "Маркер местоположения кратера",
    legendCandidate: "Возможный край по спутниковому снимку с датой",
    legendBasemap: "Спутниковый снимок на фоне",
    legendReferenceDesc: "Маленькая точка показывает местоположение кратера, а не его край.",
    legendCandidateDesc: "Каждая пунктирная линия — возможный край, найденный на спутниковом снимке определённой даты. Это не подтверждённая граница кратера.",
    legendBasemapDesc: "Это спутниковый снимок на фоне карты, а не результат анализа.",
    legendNotMapped: "Выбранная тема объясняет данные ниже. Она не добавляет на карту новый цветной слой, если отдельный слой карты не опубликован.",
    legendCandidateNote: "Разные цвета пунктирных линий обозначают возможные контуры на снимках разных дат. Цвет не показывает опасность, температуру или величину изменения кратера.",
    compareHint: "Выберите один параметр мониторинга. В списках годов будут показаны только годы с опубликованными напрямую сопоставимыми данными этого параметра.",
    selectedModules: "Выбранные модули:",
    compareTitle: "АНАЛИЗ ИЗМЕНЕНИЙ МЕЖДУ ГОДАМИ",
    fromYear: "Первый год",
    toYear: "Второй год",
    compareNoYears: "Нет доступных лет для сравнения.",
    compareSameYear: "Выберите два разных года.",
    compareSummary: "{a}: {ca}. {b}: {cb}.",
    compareProducts: "Обработанные продукты — {pa}; {pb}.",
    compareCandidate: "Число экспериментальных контуров за эти годы: {n}.",
    compareUnvalidated: "Эти контуры не прошли независимую проверку и не доказывают рост кратера или изменение его площади.",
    compareNoRaster: "Для выбранных лет не опубликованы сопоставимые обработанные растры. Измеренное изменение рассчитать нельзя.",
    compareNoMetric: "Некоторые обработанные записи существуют, но сопоставимый показатель или геопривязанный слой изменений за эти годы не опубликован.",
    noYearsForModule: "Для этого параметра нет опубликованной пары сравнения между разными календарными годами. Даты снимков внутри одного года не выдаются за межгодовые изменения.",
    noPairForYears: "Для этого параметра нет опубликованного сравнения {a} → {b}.",
    matchingProducts: "подходящих опубликованных продуктов",
    positiveSignal: "Площадь положительного сигнала",
    negativeSignal: "Площадь отрицательного сигнала",
    validCoverage: "Общие корректные пиксели",
    extent: "Область анализа",
    extentUnknown: "Не указано",
    deltaLayerMeaning: "Слой на карте показывает попиксельную разницу между двумя опубликованными датами. Он охватывает указанную область анализа, а не весь регион.",
    deltaLayerCaution: "Положительные и отрицательные значения описывают сигнал выбранного спутникового показателя; они не означают автоматически улучшение, ущерб или рост кратера.",
    deltaScaleRange: "Измеренный диапазон цветов: ±{limit} {unit} · после − до.",
    datePairLabel: "Сравнение доступных дат снимков",
    dateComparison: "Сравнение опубликованных дат снимков",
    legendEmpty: "Выберите параметр, чтобы увидеть условные обозначения и ограничения данных.",
    fireMapMeaning: "Карта показывает разницу количества обнаружений FIRMS по ячейкам, соответствующим размеру пикселя источника; это не граница пожара и не тепловая карта.",
    fireMapCaution: "Количество обнаружений зависит от пролётов спутника, облачности, разрешения сенсора и порогов обнаружения. Ноль обнаружений не доказывает отсутствие огня.",
    moistureMapMeaning: "Предварительный просмотр показывает одну приблизительную ячейку ERA5-Land (~9 км) вокруг возвращённой координаты. Это региональный реанализ, а не карта влажности в масштабе кратера."
  },
  de: {
    mapScaleTitle: "Wie man die Karte liest",
    deltaNegative: "Weniger nach",
    deltaZero: "Keine Nettoveränderung",
    deltaPositive: "Mehr nach",
    beforeCount: "Vor Feststellungen",
    afterCount: "Nach Feststellungen",
    netCount: "Nettoveränderung",
    fireScaleNote: "Die Farbintensität wird auf das 98. Perzentil der absoluten Veränderung pro Zelle skaliert; genaue Endpunkte sind im veröffentlichten Produkt nicht enthalten.",
    detections: "Feststellungen",
    validPixels: "gültige Pixel",
    moduleNoProduct: "Kein vergleichbares veröffentlichtes Produkt für diesen Parameter im ausgewählten Zeitraum.",
    satelliteBasemap: "Satellitenbilder",
    topographicBasemap: "Topografie",
    yearComparison: "Jahresvergleich",
    publishedComparisons: "veröffentlichte(s) Vergleichsprodukt(e)",
    mapProductAvailable: "Eine veröffentlichte Änderungsschicht wird auf der Karte angezeigt.",
    mapNoProduct: "Für diesen Parameter steht noch keine veröffentlichte Änderungsschicht zur Verfügung.",
    crater: "Mögliche Kraterkante (experimentell)",
    map: "KARTE · KRATER UND UMGEBUNG",
    mapLocation: "DARVAZA GASKRATER · AHAL, TÜRKMENISTAN",
    mapCoordinates: "Bezugspunkt · 40,25258° N, 58,43933° E",
    mapMarker: "DARVAZA-KRAFT · REFERENZSTELLE",
    mapNorth: "NORD",
    mapPending: "Kraterkarte laden...",
    mapAvailable: "Die Karte zeigt die Lage des Kraters und veröffentlichte Vergleichsschichten.",
    mapMissing: "Die Karte markiert den Kraterort. Veröffentlichte Änderungsschichten erscheinen, wenn verfügbar.",
    eyebrow: "MULTI-SATELLIT-KRAFTBEOBACHUNG",
    title: "Kraterentwicklung und Umweltüberwachung",
    intro: "Verfolgen Sie den Krater und seine Umgebung durch unabhängige Satellitenarchive. Jedes Ergebnis ist an eine veröffentlichte Beobachtung gebunden; fehlende Messungen fehlen.",
    layers: "ÜBERWACHUNGSPARAMETER",
    temperature: "Temperatur der Landoberfläche",
    fire: "Aktivbranderkennung",
    vegetation: "Vegetation",
    moisture: "Oberflächenfeuchtigkeit",
    reflectance: "Oberflächenreflexion & Albedo",
    radar: "Radarrückstreuung",
    cover: "Bodenbedeckung",
    elevation: "Gelände und Höhe",
    timeline: "BEOBACHUNGSTIMELINE",
    sources: "SATELLITQUELLEN",
    coverage: "Veröffentlichte Katalogabdeckung",
    sourceNotSpecified: "Quelle nicht angegeben",
    sourceNotSpecified: "Quelle nicht angegeben",
    none: "Für diesen Parameter wird derzeit keine validierte Messung veröffentlicht.",
    catalogue: "Nur Katalogaufzeichnungen",
    processed: "Verarbeitetes Raster veröffentlicht",
    validated: "Unabhängige Validierung vollständig",
    limited: "Begrenzte / komplementäre Quelle",
    status: "DATENSTATUS",
    warning: "Wissenschaftliche Grenzwerte",
    warningText: "Hotspot-Erkennungen sind keine Kratertemperatur. Satellitenindexänderungen sind Sondierungssignale und beweisen keine spezifische Umweltursache. Verschiedene Sensoren werden niemals still ausgetauscht oder gemittelt.",
    range: "Beobachteter Datumsbereich",
    records: "Katalogdaten",
    noData: "Keine Beobachtungen im geladenen Manifest verfügbar.",
    loading: "Veröffentlichte Satellitenaufzeichnungen...",
    error: "Satellitenkatalog konnte nicht geladen werden. Messungen werden zurückgehalten.",
    sourceNote: "Quelle und Auflösung werden separat angezeigt; Katalogverfügbarkeit bedeutet nicht, dass ein verarbeitetes Produkt existiert.",
    year: "Jahr",
    all: "Alle Jahre",
    earlier: "Früher",
    later: "Später",
    compare: "Vergleichen Sie ausgewählte Jahre",
    noCompare: "Noch ist kein validierter Jahr-zu-Jahr-Kratergebietsvergleich verfügbar.",
    notTemp: "Aus diesen Daten wird keine direkte Krater- oder Flammentemperatur abgeleitet.",
    layersHint: "Wählen Sie einen Parameter aus, um seine Beweise und Grenzen zu untersuchen.",
    legend: "MAP LEGEND · WAS SIE SEHEN",
    layerSelected: "AUSGEWÄHLTE ÜBERWACHUNGSLAYER",
    layerMeaning: "Was zeigt diese Schicht?",
    layerSources: "Datenquelle(n)",
    layerAvailability: "Verfügbarkeit von Daten",
    layerCatalogue: "Satellitenbilder sind aufgeführt, aber eine verarbeitete Analysekarte ist für dieses Thema noch nicht verfügbar.",
    layerProcessed: "Verarbeitete Daten werden zu diesem Thema veröffentlicht, aber nicht automatisch als farbige Schicht auf dieser Karte gezeichnet.",
    layerNoSource: "Für dieses Thema steht im aktuellen Katalog keine passende Satellitendatenquelle zur Verfügung.",
    layerNoOverlay: "Wichtig: Die Auswahl dieses Themas färbt die Karte nicht neu. Die Karte zeigt immer noch das Satellitenfoto, den Ortsmarker und alle verfügbaren experimentellen Kraterkantenlinien.",
    meaningCrater: "Tracks Kratermorphologie und Fläche nur datiert, vergleichbare, validierte Randmessungen veröffentlicht. Es werden keine experimentellen Kandidatenumrisse gezeigt.",
    meaningTemperature: "Zeigt, wie warm die Bodenoberfläche für den Satelliten aussieht. Es zeigt keine Lufttemperatur oder die Temperatur der Flammen an.",
    meaningFire: "Markiert Orte, an denen ein Satellit ein mögliches aktives Feuer erkannte. Eine Markierung ist nicht die genaue Feuergrenze oder Flammentemperatur.",
    meaningVegetation: "Zeigt, wie grün die Oberfläche im Satellitenbild aussieht. Es beweist nicht allein, dass Pflanzen gesund sind oder dass Wüstenbildung stattfindet.",
    meaningMoisture: "Abschätzt, ob die Oberfläche vom reflektierten Licht relativ nass oder trocken aussieht. Es misst weder Grundwasser noch Wasser tief im Boden.",
    meaningReflectance: "Zeigt, wie viel Sonnenlicht der Boden reflektiert. Verschiedene Oberflächen reflektieren unterschiedliche Lichtmengen.",
    meaningRadar: "Zeigt, wie viel von einem Radarsignal zum Satelliten zurückprallt. Feuchtigkeit, Rauheit und Blickwinkel können es ändern, so dass ein Unterschied nicht automatisch eine echte Landveränderung ist.",
    meaningCover: "Beschriftet, was den Boden bedeckt, wie nackter Boden, Pflanzen oder Gebäude. Eine datierte Karte kann nicht zeigen, wie sich das Land verändert hat.",
    meaningElevation: "Zeigt Höhe und Form des Geländes. Das aktuelle Copernicus DEM ist ein statisches Oberflächenmodell und keine wiederholte Vermessung. Es wurden keine validierten, vergleichbaren Mehrjahresdaten zur Veränderung des Kraterbodens veröffentlicht.",
    legendReference: "Ortsmarkierung des Kraters",
    legendCandidate: "Mögliche Kante von einem datierten Satellitenbild",
    legendBasemap: "Satellitenfoto (Hintergrund)",
    legendReferenceDesc: "Der kleine Punkt markiert die Referenzposition des Kraters. Es ist nicht der Kraterrand.",
    legendCandidateDesc: "Jede gestrichelte Linie ist eine mögliche Kante, die in einem Satellitenbild von einem bestimmten Datum erfasst wird. Es wurde nicht als der eigentliche Kraterrand bestätigt.",
    legendBasemapDesc: "Dies ist das Satellitenfoto, das als Kartenhintergrund verwendet wird; es ist kein Analyseergebnis.",
    legendNotMapped: "Das ausgewählte Thema erklärt die Daten unten. Es fügt dieser Karte keine farbige Schicht hinzu, es sei denn, ein Karten-Overlay ist explizit verfügbar.",
    legendCandidateNote: "Gestrichelte Farben identifizieren mögliche Umrisse aus verschiedenen Bilddaten. Farbe zeigt keine Gefahr, Hitze oder wie sehr sich der Krater verändert hat.",
    compareHint: "Wählen Sie einen Überwachungsparameter aus. Die Jahreslisten zeigen nur Jahre mit einem veröffentlichten, direkt vergleichbaren Paar für diesen Parameter.",
    selectedModules: "Ausgewählte Module:",
    compareTitle: "ANALYSE DER JAHRE ZU JÄHRERN",
    fromYear: "Erstes Jahr",
    toYear: "Zweites Jahr",
    compareNoYears: "Vergleichsjahre stehen nicht zur Verfügung.",
    compareSameYear: "Wählen Sie zwei verschiedene Jahre zum Vergleichen.",
    compareSummary: "{a}: {ca}. {b}: {cb}.",
    compareProducts: "Verarbeitete Erzeugnisse — {pa}; {pb}.",
    compareCandidate: "Experimentelle Kandidatenumrisse für diese Jahre verfügbar: {n}.",
    compareUnvalidated: "Diese Umrisse sind nicht unabhängig validiert; sie können kein Kraterwachstum oder Gebietsveränderung feststellen.",
    compareNoRaster: "Für diese ausgewählten Jahre werden keine verarbeiteten, vergleichbaren Rasterprodukte veröffentlicht. Eine gemessene Änderung kann nicht berechnet werden.",
    compareNoMetric: "Einige verarbeitete Datensätze existieren, aber für diese Jahre wird keine vergleichbare metrische oder georeferenzierte Änderungsschicht veröffentlicht.",
    noYearsForModule: "Dieser Parameter hat kein veröffentlichtes Vergleichspaar über verschiedene Kalenderjahre hinweg. Vergleiche von Bild-Datum im gleichen Jahr werden nicht als Jahreswechsel dargestellt.",
    noPairForYears: "Kein veröffentlichter Vergleich für {a} → {b} in diesem Parameter.",
    matchingProducts: "Abgleich der veröffentlichten Produkte",
    positiveSignal: "positive Signalfläche",
    negativeSignal: "Negative Signalfläche",
    validCoverage: "Gemeinsame gültige Pixel",
    extent: "Analysegebiet",
    extentUnknown: "Nicht spezifiziert",
    fireMapMeaning: "Die Karte zeigt für die ausgewählten Zeiträume die Unterschiede der FIRMS-Hotspot-Erkennungszahlen pro Rasterzelle in Quellpixelgröße; sie zeigt weder eine Feuergrenze noch eine Wärmekarte.",
    fireMapCaution: "Die Erkennungszahlen hängen von Satellitenüberflügen, Wolkenbedeckung, Sensorauflösung und Erkennungsschwellen ab. Null Erkennungen beweisen nicht, dass es kein Feuer gab.",
    moistureMapMeaning: "Diese Vorschau zeigt eine ungefähre ERA5-Land-Rasterzelle (~9 km) um die zurückgegebene Koordinate. Sie bietet regionalen Reanalyse-Kontext und ist keine Feuchtigkeitskarte im Kratermaßstab.",
    deltaLayerMeaning: "Die Kartenüberlagerung ist die pixelweise Differenz zwischen den beiden veröffentlichten Daten. Es deckt das dokumentierte Analysefenster ab, nicht die gesamte Region.",
    deltaLayerCaution: "Positive und negative Werte beschreiben die ausgewählte Satellitenmetrik; sie bedeuten nicht automatisch Verbesserung, Schaden oder Kraterwachstum.",
    deltaScaleRange: "Gemessener Farbbereich: ±{limit} {unit} · danach − davor.",
    datePairLabel: "Verfügbare Bilddatumsvergleiche",
    dateComparison: "Veröffentlichter Bilddatenvergleich",
    legendEmpty: "Wählen Sie einen Überwachungsparameter aus, um die Kartensymbole und Datenbeschränkungen anzuzeigen."
  },
  fr: {
    mapScaleTitle: "Comment lire la carte",
    deltaNegative: "Moins après",
    deltaZero: "Pas de changement net",
    deltaPositive: "Plus après",
    beforeCount: "Avant détection",
    afterCount: "Après détection",
    netCount: "Variation nette",
    fireScaleNote: "L'intensité de la couleur est portée au 98e percentile du changement absolu par cellule; les paramètres exacts ne sont pas inclus dans le produit publié.",
    detections: "détections",
    validPixels: "pixels valides",
    moduleNoProduct: "Aucun produit publié comparable pour ce paramètre au cours de la période sélectionnée.",
    satelliteBasemap: "Imagerie satellitaire",
    topographicBasemap: "Topographique",
    yearComparison: "Comparaison par année",
    publishedComparisons: "produit(s) de comparaison publié(s)",
    mapProductAvailable: "Un calque de changement publié est affiché sur la carte.",
    mapNoProduct: "Aucune couche de changement publiée n'est encore disponible pour ce paramètre.",
    crater: "Rebord possible du cratère (expérimental)",
    map: "CARTE · CRATÈRE ET ENVIRONS",
    mapLocation: "DARVAZA GAZ CRATER · AHAL, TURKMENISTAN",
    mapCoordinates: "Point de référence · 40.25258° N, 58.43933° E",
    mapMarker: "DARVAZA CRATER · LIEU DE RÉFÉRENCE",
    mapNorth: "NORD",
    mapPending: "Chargement de la carte du cratère...",
    mapAvailable: "La carte montre l'emplacement du cratère et les couches de comparaison publiées.",
    mapMissing: "La carte indique l'emplacement du cratère. Les calques de changement publiés apparaissent lorsque disponibles.",
    eyebrow: "OBSERVATOIRE DE L'ARCTER MULTI-SATELLITE",
    title: "Évolution du cratère et surveillance de l'environnement",
    intro: "Suivre le cratère et ses environs à travers des archives satellites indépendantes. Chaque résultat est lié à une observation publiée; les mesures manquantes restent manquantes.",
    layers: "SURVEILLANCE DES PARAMÈTRES",
    temperature: "Température du sol",
    fire: "Détection active d'incendie",
    vegetation: "Végétation · NDVI",
    moisture: "Humidité superficielle",
    reflectance: "Réflexion de surface et albédo",
    radar: "Rétrodiffusion radar",
    cover: "Couverture terrestre",
    elevation: "Terrain et élévation",
    timeline: "CALENDRIER DE L'OBSERVATION",
    sources: "SOURCES DE SATELLITE",
    coverage: "Couverture du catalogue publié",
    sourceNotSpecified: "Source non indiquée",
    sourceNotSpecified: "Source non indiquée",
    none: "Aucune mesure validée n'est actuellement publiée pour ce paramètre.",
    catalogue: "Catalogue seulement",
    processed: "Traitement de raster publié",
    validated: "Validation indépendante terminée",
    limited: "Source limitée / complémentaire",
    status: "ÉTAT DES DONNÉES",
    warning: "Limites scientifiques",
    warningText: "Les détections de points chauds ne sont pas de la température du cratère. Les changements de l'indice satellite sont des signaux exploratoires et ne constituent pas une cause environnementale spécifique. Différents capteurs ne sont jamais substitués ou moyens silencieusement.",
    range: "Plage de date observée",
    records: "catalogue",
    noData: "Aucune observation disponible dans le manifeste chargé.",
    loading: "Chargement des enregistrements satellites publiés...",
    error: "Le catalogue satellite n'a pas pu être chargé. Les mesures ne sont pas prises.",
    sourceNote: "La source et la résolution sont indiquées séparément; la disponibilité du catalogue ne signifie pas qu'un produit transformé existe.",
    year: "Année",
    all: "Toutes les années",
    earlier: "Plus tôt",
    later: "Plus tard",
    compare: "Comparer les années sélectionnées",
    noCompare: "Aucune comparaison validée d'une année à l'autre n'est encore disponible.",
    notTemp: "Aucun cratère direct ou température de flamme n'est déduit de ces données.",
    layersHint: "Sélectionnez un paramètre pour inspecter ses preuves et ses limites.",
    legend: "CARTE LÉGENDE · CE QUE VOUS VEZ",
    layerSelected: "SELECTED SURITORING LAYER",
    layerMeaning: "Que montre cette couche ?",
    layerSources: "Source(s) de données",
    layerAvailability: "Disponibilité des données",
    layerCatalogue: "Les images satellitaires sont énumérées, mais une carte d'analyse traitée n'est pas encore disponible pour ce sujet.",
    layerProcessed: "Les données traitées sont publiées pour ce sujet, mais elles ne sont pas automatiquement dessinées comme une couche de couleur sur cette carte.",
    layerNoSource: "Aucune source de données satellite correspondante n'est disponible pour ce sujet dans le catalogue actuel.",
    layerNoOverlay: "Important : le choix de ce sujet ne recolore pas la carte. La carte montre toujours la photo satellite, le marqueur de localisation et toutes les lignes expérimentales de cratère disponibles.",
    meaningCrater: "La morphologie et la zone des cratères de voie ne sont publiées que lorsqu'elles sont datées, comparables et validées. Aucun aperçu expérimental n'est présenté.",
    meaningTemperature: "Montre à quel point la surface du sol est chaude pour le satellite. Il ne montre ni la température de l'air ni la température des flammes.",
    meaningFire: "Marque les endroits où un satellite a détecté un éventuel incendie actif. Une marque n'est pas la limite exacte du feu ou la température de la flamme.",
    meaningVegetation: "Montre comment la surface est verte dans l'image satellite. Il ne prouve pas en soi que les plantes sont saines ou que la désertification se produit.",
    meaningMoisture: "Estime si la surface semble relativement humide ou sèche à partir de la lumière réfléchie. Il ne mesure ni l'eau souterraine ni l'eau profonde dans le sol.",
    meaningReflectance: "Montre à quel point la lumière du soleil se reflète. Différentes surfaces reflètent différentes quantités de lumière.",
    meaningRadar: "Ça montre combien un signal radar rebondit vers le satellite. L'humidité, la rugosité et l'angle de vision peuvent le changer, de sorte qu'une différence n'est pas automatiquement réelle changement de terre.",
    meaningCover: "Les étiquettes qui couvrent le sol, comme le sol nu, les plantes ou les bâtiments. Une carte datée ne peut pas montrer comment la terre a changé.",
    meaningElevation: "Montre l’altitude et la forme du terrain. Le Copernicus DEM actuel est un modèle de surface statique, et non une série de relevés répétés. Aucune paire de données pluriannuelles comparables et validées n’est publiée pour mesurer l’évolution du fond du cratère.",
    legendReference: "Marqueur de localisation du cratère",
    legendCandidate: "Bord possible d'une image satellite datée",
    legendBasemap: "Photo satellite (arrière-plan)",
    legendReferenceDesc: "Le petit point marque l'emplacement de référence du cratère. Ce n'est pas le bord du cratère.",
    legendCandidateDesc: "Chaque ligne pointillée est un bord possible détecté dans une image satellite à partir d'une date donnée. Il n'a pas été confirmé comme le vrai bord du cratère.",
    legendBasemapDesc: "Il s'agit de la photo satellite utilisée comme fond de la carte; ce n'est pas un résultat d'analyse.",
    legendNotMapped: "Le sujet sélectionné explique les données ci-dessous. Il n'ajoute pas de calque de couleur à cette carte à moins qu'une superposition de carte ne soit explicitement disponible.",
    legendCandidateNote: "Les couleurs brisées identifient les contours possibles à partir de différentes dates d'image. La couleur ne présente pas de danger, de chaleur ou de changement du cratère.",
    compareHint: "Sélectionnez un paramètre de surveillance. Les listes d'année montrent seulement des années avec une paire publiée, directement comparable pour ce paramètre.",
    selectedModules: "Modules sélectionnés :",
    compareTitle: "ANALYSE DES CHANGEMENTS DE L'ANNÉE À LA JEUNE",
    fromYear: "Première année",
    toYear: "Deuxième année",
    compareNoYears: "Aucune année de comparaison n'est disponible.",
    compareSameYear: "Choisissez deux années différentes à comparer.",
    compareSummary: "- Oui. {b}: {cb}.",
    compareProducts: "Produits transformés — {pa}; {pb}.",
    compareCandidate: "Aperçus expérimentaux disponibles pour ces années : {n}.",
    compareUnvalidated: "Ces contours ne sont pas validés de manière indépendante; ils ne peuvent établir la croissance du cratère ou le changement de zone.",
    compareNoRaster: "Aucun produit master transformé et comparable n'est publié pour ces années sélectionnées. Un changement mesuré ne peut pas être calculé.",
    compareNoMetric: "Certains dossiers traités existent, mais aucune couche de changement métrique ou géoréférencée comparable n'est publiée pour ces années.",
    noYearsForModule: "Ce paramètre n'a pas de paire de comparaison publiée pour différentes années civiles. Les comparaisons de date d'image de même année ne sont pas présentées comme des changements d'une année à l'autre.",
    noPairForYears: "Aucune comparaison publiée pour {a} → {b} dans ce paramètre.",
    matchingProducts: "correspondant au produit(s) publié(s)",
    positiveSignal: "Zone de signal positif",
    negativeSignal: "Zone de signal négative",
    validCoverage: "pixels valides communs",
    extent: "Domaine d'analyse",
    extentUnknown: "Non spécifié",
    fireMapMeaning: "La carte montre, pour les périodes sélectionnées, les différences du nombre de détections de points chauds FIRMS par cellule de la taille d’un pixel source ; ce n’est ni un périmètre d’incendie ni une carte thermique.",
    fireMapCaution: "Le nombre de détections dépend des passages des satellites, de la couverture nuageuse, de la résolution du capteur et des seuils de détection. Zéro détection ne prouve pas qu’il n’y a pas eu d’incendie.",
    moistureMapMeaning: "Cet aperçu représente une cellule de grille ERA5-Land approximative (~9 km) autour des coordonnées renvoyées. Il fournit un contexte de réanalyse régionale, pas une carte d’humidité à l’échelle du cratère.",
    deltaLayerMeaning: "La superposition de la carte est la différence pixel par pixel entre les deux dates publiées. Il couvre la fenêtre d'analyse documentée, pas toute la région.",
    deltaLayerCaution: "Les valeurs positives et négatives décrivent la métrique du satellite sélectionnée; elles ne signifient pas automatiquement amélioration, dommages ou croissance du cratère.",
    deltaScaleRange: "Plage de couleurs mesurée : ±{limit} {unit} · après − avant.",
    datePairLabel: "Comparaison des dates d’images disponibles",
    dateComparison: "Comparaison image-date publiée",
    legendEmpty: "Sélectionnez un paramètre de surveillance pour voir les symboles de la carte et les limitations de données."
  },
  ja: {
    mapScaleTitle: "地図の見方",
    deltaNegative: "後の画像で減少",
    deltaZero: "正味の変化なし",
    deltaPositive: "後の画像で増加",
    beforeCount: "比較前の検出数",
    afterCount: "比較後の検出数",
    netCount: "検出数の差",
    fireScaleNote: "色の強さは、各グリッドセルの絶対変化量の98パーセンタイルを基準に正規化しています。公開データには正確な表示範囲の端点は含まれていません。",
    detections: "検出数",
    validPixels: "有効画素",
    moduleNoProduct: "選択した期間には、この項目の比較可能な公開データがありません。",
    satelliteBasemap: "衛星画像",
    topographicBasemap: "地形図",
    yearComparison: "年別比較",
    publishedComparisons: "件の公開比較データ",
    mapProductAvailable: "公開済みの変化レイヤーを地図に表示しています。",
    mapNoProduct: "この項目の公開済み変化レイヤーはまだありません。",
    crater: "推定クレーター縁（試験的）",
    map: "地図 · クレーターと周辺地域",
    mapLocation: "ダルヴァザ・ガスクレーター · アハル州、トルクメニスタン",
    mapCoordinates: "基準地点 · 40.25258° N, 58.43933° E",
    mapMarker: "ダルヴァザ・クレーター · 基準地点",
    mapNorth: "北",
    mapPending: "クレーター地図を読み込んでいます…",
    mapAvailable: "クレーターの位置と、公開済みの比較レイヤーを表示しています。",
    mapMissing: "地図にはクレーターの位置を示しています。公開済みの変化レイヤーは、利用可能な場合に表示されます。",
    eyebrow: "複数衛星によるクレーター観測",
    title: "クレーターの変化と環境モニタリング",
    intro: "複数の独立した衛星アーカイブを使って、クレーターとその周辺を追跡します。各結果は公開済みの観測データに基づき、欠測値を作り出すことはありません。",
    layers: "監視項目",
    temperature: "地表面温度",
    fire: "火災ホットスポット検出",
    vegetation: "植生 · NDVI",
    moisture: "地表面水分",
    reflectance: "地表面反射率・アルベド",
    radar: "レーダー後方散乱",
    cover: "土地被覆",
    elevation: "地形・標高",
    timeline: "観測タイムライン",
    sources: "衛星データソース",
    coverage: "公開カタログの収録状況",
    sourceNotSpecified: "情報源未指定",
    none: "この項目について検証済みの測定値は現在公開されていません。",
    catalogue: "カタログ記録のみ",
    processed: "処理済みラスタを公開",
    validated: "独立検証済み",
    limited: "限定的／補助的な情報源",
    status: "データ状態",
    warning: "科学的な制約",
    warningText: "ホットスポット検出はクレーターの温度を示しません。衛星指数の変化は観測値の差を示すもので、特定の環境要因を証明するものではありません。異なるセンサーの値を、明示せずに置き換えたり平均したりしません。",
    range: "公開データの日付範囲",
    records: "カタログ記録数",
    noData: "読み込まれたマニフェストに観測データがありません。",
    loading: "公開済み衛星記録を読み込んでいます…",
    error: "衛星カタログを読み込めません。測定値は表示していません。",
    sourceNote: "データソースと空間解像度は別々に示しています。カタログに記録があることは、処理済み製品が存在することを意味しません。",
    year: "年",
    all: "すべての年",
    earlier: "前の画像",
    later: "後の画像",
    compare: "選択した年を比較",
    noCompare: "年ごとのクレーター面積を比較できる検証済みデータはありません。",
    notTemp: "これらのデータからクレーターや炎の温度を直接求めることはできません。",
    layersHint: "項目を選択すると、そのデータの根拠と制約を確認できます。",
    legend: "地図の凡例・表示内容",
    layerSelected: "選択中の監視レイヤー",
    layerMeaning: "このレイヤーが示す内容",
    layerSources: "データソース",
    layerAvailability: "データの利用状況",
    layerCatalogue: "衛星画像はカタログに登録されていますが、この項目の処理済み解析レイヤーはまだありません。",
    layerProcessed: "この項目の処理済みデータは公開されていますが、地図上の色付きレイヤーとして自動表示されるわけではありません。",
    layerNoSource: "現在のカタログには、この項目に対応する衛星データソースがありません。",
    layerNoOverlay: "注意：この項目を選択しても地図の表示内容は変わりません。地図には衛星画像、位置マーカー、利用可能な場合は実験的なクレーター縁候補のみが表示されます。",
    meaningCrater: "クレーターの形状や面積を追跡するには、日付が明確で比較可能かつ検証済みの境界測定が必要です。実験的な候補輪郭だけでは確認できません。",
    meaningTemperature: "衛星から見た地表面の温度を示します。炎の温度や空気の温度ではありません。",
    meaningFire: "衛星が検出した火災ホットスポットの位置を示します。点は火災の境界線でも炎の温度でもありません。",
    meaningVegetation: "衛星画像で地表がどの程度緑に見えるかを示します。植物の健康状態や砂漠化を単独で証明するものではありません。",
    meaningMoisture: "反射された光などから地表面の相対的な湿り具合を推定します。地下水や地下水位を測定するものではありません。",
    meaningReflectance: "地表面が太陽光をどの程度反射するかを示します。地表の種類によって反射の特性は異なります。",
    meaningRadar: "衛星に戻るレーダー信号の強さを示します。水分、表面の粗さ、観測角度が値に影響するため、差があっても実際の地表変化とは限りません。",
    meaningCover: "土壌、植生、建物など、地表を覆う種類を分類します。単一時点の地図だけでは土地被覆の変化は分かりません。",
    meaningElevation: "地表の標高と地形を示します。現在のCopernicus DEMは静的な地表モデルであり、繰り返し測量データではありません。クレーター底面の年ごとの変化を測るための、検証済みで比較可能な複数年データは公開されていません。",
    legendReference: "クレーターの基準地点",
    legendCandidate: "衛星画像から推定した縁",
    legendBasemap: "衛星画像（背景）",
    legendReferenceDesc: "小さな点はクレーターの基準地点を示します。クレーターの縁を示すものではありません。",
    legendCandidateDesc: "線は特定の日付の衛星画像から抽出された候補境界です。実際のクレーターの縁として検証されたものではありません。",
    legendBasemapDesc: "これは地図の背景に使用する衛星画像であり、解析結果ではありません。",
    legendNotMapped: "選択した項目について、以下にデータの説明を示します。明示的に利用可能な場合を除き、この地図に色付きレイヤーは追加されません。",
    legendCandidateNote: "破線は異なる画像日付から抽出した候補輪郭を示します。色は危険度、熱、クレーターの変化量を表すものではありません。",
    compareHint: "監視項目を1つ選択してください。年別比較には、その項目について公開済みで直接比較可能な年次データだけが表示されます。",
    selectedModules: "選択したモジュール：",
    compareTitle: "年次変化の比較分析",
    fromYear: "開始年",
    toYear: "終了年",
    compareNoYears: "比較可能な年がありません。",
    compareSameYear: "比較するには異なる2つの年を選択してください。",
    compareSummary: "{a}：{ca}。{b}：{cb}。",
    compareProducts: "処理済み製品 — {pa}；{pb}。",
    compareCandidate: "実験的な候補輪郭が{n}件あります。",
    compareUnvalidated: "これらの輪郭は独立検証されていないため、クレーターの拡大や面積変化を確定できません。",
    compareNoRaster: "選択した年について、処理済みの比較可能なラスタ製品は公開されていません。測定された変化は計算できません。",
    compareNoMetric: "処理済み記録はありますが、選択した年について計算可能な指標または位置情報付き変化レイヤーは公開されていません。",
    noYearsForModule: "この項目には異なる暦年を比較できるデータがありません。同一年内の画像比較は年次変化を示すものではありません。",
    noPairForYears: "この項目について、{a} → {b}の公開比較データはありません。",
    matchingProducts: "該当する製品数",
    positiveSignal: "正の変化面積",
    negativeSignal: "負の変化面積",
    validCoverage: "共通の有効画素",
    extent: "解析範囲",
    extentUnknown: "指定なし",
    fireMapMeaning: "この地図は、選択した期間におけるFIRMSホットスポット検出数の差を、センサーの画素サイズに応じたグリッドセル単位で示します。火災の境界線や熱画像ではありません。",
    fireMapCaution: "検出数は衛星の通過時刻、雲量、センサーの解像度、検出しきい値によって変わります。検出数がゼロでも、火災がなかったことの証明にはなりません。",
    moistureMapMeaning: "このプレビューは、取得座標周辺の約9 kmのERA5-Landグリッドセルを表します。地域規模の再解析データであり、クレーター規模の水分マップではありません。",
    deltaLayerMeaning: "地図上の値は、公開された2つの日付間の画素ごとの差を示します。解析範囲は明示された地域に限られ、周辺地域全体を表すものではありません。",
    deltaLayerCaution: "正負の値は選択した衛星指標の変化を示します。それだけで改善、損傷、またはクレーターの拡大を意味するものではありません。",
    deltaScaleRange: "測定された色の範囲：±{limit} {unit} · 後 − 前。",
    datePairLabel: "利用可能な画像日付の比較",
    dateComparison: "公開済み画像の日付比較",
    legendEmpty: "監視項目を選択すると、地図記号とデータの制約が表示されます。"
  }
};
const PARAMS=[
 {id:"temperature",key:"temperature",sources:["landsat-c2-l2"],match:o=>!!(o.surface_temperature_c||(o.assets||[]).some(a=>a.role==="preview"&&/lst|temperature/i.test((a.id||"")+" "+(a.title||"")))),detail:"Only processed Landsat ST products can support numeric land-surface-temperature summaries. They do not measure flame temperature."},
 {id:"fire",key:"fire",sources:["viirs-375m","modis-thermal"],match:o=>!!(o.processing_version||"").startsWith("firms-discovery/"),detail:"VIIRS/MODIS FIRMS detections are point detections with overpass, confidence and pixel-size limits; they are not temperature rasters."},
 {id:"vegetation",key:"vegetation",sources:["sentinel-2-l2a","landsat-c2-l2"],match:o=>(o.assets||[]).some(a=>/ndvi/i.test((a.id||"")+" "+(a.title||""))),detail:"NDVI requires a published, quality-screened raster or numeric series. A catalogue scene alone is not a vegetation-change measurement."},
 {id:"moisture",key:"moisture",sources:["sentinel-2-l2a","landsat-c2-l2"],match:o=>(o.assets||[]).some(a=>/ndmi|moisture/i.test((a.id||"")+" "+(a.title||""))),detail:"Surface-moisture indices are proxies and are affected by soil, vegetation and acquisition conditions. They are not groundwater measurements."},
 {id:"reflectance",key:"reflectance",sources:["sentinel-2-l2a","landsat-c2-l2"],match:o=>(o.assets||[]).some(a=>/albedo|reflectance/i.test((a.id||"")+" "+(a.title||""))),detail:"Reflectance products require atmospheric correction, consistent processing and comparable acquisition conditions."},
 {id:"radar",key:"radar",sources:["sentinel-1-grd","sentinel-1-rtc"],match:o=>(o.assets||[]).some(a=>/backscatter|rtc|vv|vh/i.test((a.id||"")+" "+(a.title||""))),detail:"Radar backscatter can support surface-change screening but is affected by geometry, moisture, incidence angle and processing."},
 {id:"cover",key:"cover",sources:["sentinel-2-l2a"],match:o=>(o.assets||[]).some(a=>/land.?cover|worldcover/i.test((a.id||"")+" "+(a.title||""))),detail:"Land-cover classes must be tied to the product year and class legend; a static map is not a change series."},
 {id:"elevation",key:"elevation",sources:[],match:o=>false,detail:"Terrain products describe elevation and morphology. No repeated high-resolution crater survey is currently published in this manifest."},
 {id:"crater",key:"crater",sources:[],match:o=>false,detail:"Crater morphology and area require validated, dated boundary measurements. Experimental candidate outlines are deliberately excluded."},
];
let manifest=null,active="temperature",language="en";
let activeComparisonProducts=[];
const selectedModules=new Set(["temperature"]);
let ceChangeGroup=null;
const t=k=>(COPY[language]||COPY.en)[k]||COPY.en[k]||k;
function refreshMapControl(){
 if(!ceMap||!ceImagery||!ceTopo||!ceChangeGroup)return;
 if(ceLayerControl)ceMap.removeControl(ceLayerControl);
 ceLayerControl=L.control.layers({[t("satelliteBasemap")]:ceImagery,[t("topographicBasemap")]:ceTopo},{[t("yearComparison")+" · "+t(active)]:ceChangeGroup},{collapsed:true,position:"topright"}).addTo(ceMap);
}
function yearOf(v){const d=new Date(v);return Number.isNaN(d.getTime())?null:d.getUTCFullYear()}
function sourceMap(){return new Map((manifest?.sources||[]).map(s=>[s.id,s]))}
function productReady(id){return (manifest?.observations||[]).some(o=>PARAMS.find(p=>p.id===id)?.match(o))}
let ceMap=null,ceLayerControl=null,ceImagery=null,ceTopo=null;
async function initMap(){
 const root=$("ce-map");
 if(!root)return;
 if(!window.L){root.innerHTML='<p class="ce-map-fallback">Interactive map library unavailable. Spatial measurements are withheld.</p>';return}
 const craterPoint=[40.25258,58.43933];
 ceMap=L.map(root,{scrollWheelZoom:false,zoomControl:true,preferCanvas:true}).setView(craterPoint,17);
 // Reuse the highest reliable native tiles at closer zooms rather than requesting blank tiles.
 const imagery=L.tileLayer("https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxNativeZoom:17,maxZoom:20,attribution:"Imagery © Esri, Maxar, Earthstar Geographics"});
 const topo=L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",{maxNativeZoom:17,maxZoom:20,attribution:"Map data © OpenStreetMap contributors · SRTM | Map style © OpenTopoMap"});
 imagery.addTo(ceMap);
 L.control.scale({imperial:false,metric:true,position:"bottomleft",maxWidth:110}).addTo(ceMap);
 const locationIcon=L.divIcon({className:"ce-crater-location-icon",html:'<span class="ce-crater-location-pulse"></span><span class="ce-crater-location-core"></span>',iconSize:[28,28],iconAnchor:[14,14]});
 L.marker(craterPoint,{icon:locationIcon,zIndexOffset:1000,keyboard:true,title:t("mapMarker"),alt:t("mapMarker")})
  .addTo(ceMap).bindTooltip(t("mapMarker"),{permanent:true,direction:"top",offset:[0,-13],className:"ce-crater-label"});
 const NorthControl=L.Control.extend({options:{position:"topright"},onAdd:function(){
  const div=L.DomUtil.create("div","ce-map-north");div.setAttribute("aria-label",t("mapNorth"));
  div.innerHTML='<span class="ce-map-north-letter">'+t("mapNorth")+'</span><span class="ce-map-north-arrow">▲</span>';
  return div;
 }});
 ceMap.addControl(new NorthControl());
 ceChangeGroup=L.featureGroup();
 ceImagery=imagery;ceTopo=topo;refreshMapControl();
 drawParameter();
 setTimeout(()=>ceMap.invalidateSize(),120);
}
function publishedChangeProducts(){
 const current=manifest?.change_products;
 return Array.isArray(current)&&current.length?current:(manifest?.before_after_pairs||[]);
}
// Year-to-year controls use UTC calendar years and exclude same-year pairs; those remain in the date-pair selector.
function moduleYearPairs(moduleId){
 const types=productTypesFor(moduleId),seen=new Set();
 return publishedChangeProducts().filter(p=>types.includes(String(p.product||"").toLowerCase())&&hasComparableProductMetrics(p))
  .map(p=>({from:yearOf(p.before_date),to:yearOf(p.after_date)}))
  .filter(p=>p.from&&p.to&&p.from!==p.to)
  .filter(p=>{const key=p.from+"__"+p.to;if(seen.has(key))return false;seen.add(key);return true;})
  .sort((a,b)=>a.from-b.from||a.to-b.to);
}
function dateParts(value){
 const d=new Date(value);if(Number.isNaN(d.getTime()))return null;
 return {year:d.getUTCFullYear(),month:d.getUTCMonth(),day:d.getUTCDate(),hour:d.getUTCHours(),hasTime:/T\d{2}:\d{2}/i.test(String(value))};
}
function pairGranularity(before,after){
 const a=dateParts(before),b=dateParts(after);if(!a||!b)return null;
 if(a.year!==b.year)return "Year";
 if(a.month!==b.month)return "Month";
 if(a.day!==b.day)return "Day";
 if(a.hasTime&&b.hasTime&&a.hour!==b.hour)return "Hour";
 return null;
}
function productAcquisitionTime(product,side){
 return product?.[side+"_acquired_at"]||product?.[side+"_date"]||"";
}
function moduleDatePairs(moduleId){
 const types=productTypesFor(moduleId),seen=new Set(),pairs=[];
 publishedChangeProducts().filter(p=>types.includes(String(p.product||"").toLowerCase())&&hasComparableProductMetrics(p)).forEach(p=>{
  const before=productAcquisitionTime(p,"before"),after=productAcquisitionTime(p,"after");
  if(!before||!after||before===after)return;
  const level=pairGranularity(before,after);if(!level)return;
  const key=before+"__"+after;
  if(seen.has(key))return;seen.add(key);pairs.push({before,after,key,level});
 });
 return pairs.sort((a,b)=>a.before.localeCompare(b.before)||a.after.localeCompare(b.after));
}
function displayPairDate(value){
 const raw=String(value||"");
 return raw.includes("T")?raw.replace("T"," ").slice(0,16):raw.slice(0,10);
}
function renderDatePairOptions(pairs){
 const granularity=$("ce-time-granularity"),dateSelect=$("ce-date-pair");if(!granularity||!dateSelect)return;
 const levels=[...new Set(pairs.map(p=>p.level))];
 granularity.innerHTML=levels.map(level=>'<option value="'+level+'">'+rt("granularity"+level)+'</option>').join("");
 const selected=levels.includes(granularity.value)?granularity.value:(levels[0]||"");
 granularity.value=selected;
 const filtered=pairs.filter(p=>p.level===selected);
 dateSelect.innerHTML=filtered.map(p=>'<option value="'+p.key+'">'+displayPairDate(p.before)+' → '+displayPairDate(p.after)+'</option>').join("");
 if(filtered.length)dateSelect.value=filtered[0].key;
}
function clearComparisonMap(){
 if(ceChangeGroup)ceChangeGroup.clearLayers();
 if(ceMap&&ceChangeGroup&&ceMap.hasLayer(ceChangeGroup))ceMap.removeLayer(ceChangeGroup);
}
function renderModuleYearOptions(){
 const from=$("ce-from-year"),to=$("ce-to-year"),yearBox=from?.closest(".ce-compare-selects"),dateBox=$("ce-date-compare"),dateLabel=$("ce-date-compare-label"),granularityLabel=$("ce-time-granularity-label");
 if(!from||!to)return;
 const pairs=moduleYearPairs(active),years=[...new Set(pairs.flatMap(p=>[p.from,p.to]))].sort((a,b)=>a-b);
 from.innerHTML=years.map(y=>'<option value="'+y+'">'+y+'</option>').join("");to.innerHTML=from.innerHTML;
 const yearAvailable=pairs.length>0;
 if(yearBox)yearBox.hidden=!yearAvailable;
 from.disabled=!yearAvailable;to.disabled=!yearAvailable;
 if(yearAvailable){from.value=String(pairs[0].from);to.value=String(pairs[0].to);}
 else{from.value="";to.value="";}
 const dates=moduleDatePairs(active).filter(p=>p.level!=="Year");
 if(dateBox&&$("ce-date-pair")){
  dateBox.hidden=!dates.length;
  if(dates.length)renderDatePairOptions(dates);
  if(dateLabel)dateLabel.textContent=rt("datePairLabel");
  if(granularityLabel)granularityLabel.textContent=rt("granularityLabel");
 }
}
function render(){
 if(!manifest)return;
 const observations=manifest.observations||[],products=publishedChangeProducts();
 const dates=observations.map(o=>o.acquired_at).filter(v=>v&&!Number.isNaN(Date.parse(v))).sort();
 $("ce-range").textContent=dates.length?new Date(dates[0]).toISOString().slice(0,10)+" — "+new Date(dates[dates.length-1]).toISOString().slice(0,10):t("noData");
 $("ce-total").textContent=products.length+" "+t("publishedComparisons");
 drawParameter();
}

function hasRenderableDeltaPreview(product){
  const kind=String(product?.product||"").toLowerCase();
  const href=product?.assets?.delta_overlay_preview||product?.assets?.delta_preview||product?.layer_previews?.delta||product?.preview;
  const bounds=product?.preview_bounds_wgs84;
  const hasBounds=Array.isArray(bounds)&&bounds.length===4&&bounds.every(value=>value!==null&&value!==undefined&&value!==""&&Number.isFinite(Number(value)))&&Number(bounds[0])<Number(bounds[2])&&Number(bounds[1])<Number(bounds[3]);
  const center=product?.preview_crater_center_wgs84;
  const hasCenter=Array.isArray(center)&&center.length===2&&center.every(value=>value!==null&&value!==undefined&&value!==""&&Number.isFinite(Number(value)))&&Math.abs(Number(center[0]))<=180&&Math.abs(Number(center[1]))<=90;
  if(!href)return false;
  // Regional reanalysis products must keep their actual grid-cell footprint.
  if(kind==="soil_moisture")return hasBounds;
  // Fire products document a crater-centred 3 km grid. Landsat previews may
  // use the same fallback only when the processor confirms a crater crop.
  if(kind==="fire")return hasBounds||hasCenter;
  if(hasBounds)return true;
  return hasCenter&&product?.preview_crater_crop_applied===true;
 }

function renderActiveLegend(){
 const root=$("ce-active-legend");if(!root)return;
 const p=PARAMS.find(x=>x.id===active)||PARAMS[0];
 const comparison=activeComparisonProducts.find(hasRenderableDeltaPreview)||null;
 const isFire=String(comparison?.product||"").toLowerCase()==="fire";
 const meaning=t("meaning"+p.id.charAt(0).toUpperCase()+p.id.slice(1));
 const item=(symbol,title,description)=>'<article class="ce-legend-card"><div class="ce-legend-card-top"><span class="ce-legend-symbol '+symbol+'"></span><strong>'+title+'</strong></div><p>'+description+'</p></article>';
 let quantitative="";
 if(comparison){
  const limit=Number(comparison.delta_scale_limit_98pct);
  const unit=String(comparison.product||"")==="lst"?"°C":(comparison.units||"index");
  const scaleDescription=Number.isFinite(limit)&&limit>0?t("deltaScaleRange").replace("{limit}",limit.toFixed(unit==="°C"?2:3)).replace("{unit}",unit):t("deltaLayerMeaning");
  const counts=isFire?'<p>'+t("beforeCount")+': <b>'+Number(comparison.before_detection_count||0).toLocaleString()+'</b> · '+t("afterCount")+': <b>'+Number(comparison.after_detection_count||0).toLocaleString()+'</b> · '+t("netCount")+': <b>'+((Number(comparison.net_detection_change)>0?"+":"")+Number(comparison.net_detection_change||0).toLocaleString())+'</b> '+t("detections")+'</p>':'<p>'+scaleDescription+'</p>';
  quantitative='<section class="ce-map-quantitative-key"><strong>'+t("mapScaleTitle")+'</strong><div class="ce-delta-ramp"></div><div class="ce-delta-ramp-labels"><span>'+t("deltaNegative")+'</span><span>'+t("deltaZero")+'</span><span>'+t("deltaPositive")+'</span></div>'+
   (isFire?'<p>'+t("fireScaleNote")+'</p>':'')+counts+
   '<p>'+(isFire?t("fireMapMeaning"):active==="moisture"?t("moistureMapMeaning"):t("deltaLayerMeaning"))+'</p>'+
   (isFire?'<p>'+t("fireMapCaution")+'</p>':'<p>'+t("deltaLayerCaution")+'</p>')+'</section>';
 }
 root.innerHTML='<div class="ce-legend-heading"><strong>'+t("mapScaleTitle")+'</strong><span>'+t("map")+'</span></div>'+
  '<div class="ce-legend-cards">'+
  item("ce-legend-point",t("legendReference"),t("legendReferenceDesc"))+
  item("ce-legend-basemap",t("legendBasemap"),t("legendBasemapDesc"))+
  (comparison?item("ce-legend-delta",rt("deltaLayerTitle"),isFire?t("fireMapMeaning"):active==="moisture"?t("moistureMapMeaning"):t("deltaLayerMeaning")):"")+
  '</div><section class="ce-selected-layer"><div class="ce-selected-layer-kicker">'+t("layerSelected")+'</div><h4>'+t(p.key)+'</h4><p>'+meaning+'</p>'+
  '<p class="ce-layer-map-note">'+(comparison?t("mapProductAvailable"):t("mapNoProduct"))+'</p></section>'+
  quantitative;
}

function drawParameter(){
 const p=PARAMS.find(x=>x.id===active)||PARAMS[0];
 $("ce-detail-title").textContent=t(p.key);
 refreshMapControl();
 const available=publishedChangeProducts().some(x=>productTypesFor(p.id).includes(String(x.product||"").toLowerCase())&&hasComparableProductMetrics(x));
 $("ce-detail-status").textContent=available?rt("available"):rt("notAvailable");
 $("ce-detail-copy").textContent=t("meaning"+p.id.charAt(0).toUpperCase()+p.id.slice(1));
 $("ce-parameter-list").querySelectorAll("[data-param]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.param===active)));
 if($("ce-compare-selected-count"))$("ce-compare-selected-count").textContent="1";
 renderModuleYearOptions();
 updateYearComparison();
 renderActiveLegend();
}

function productTypesFor(moduleId){
 return ({temperature:["lst"],vegetation:["ndvi"],moisture:["ndmi","mndwi","soil_moisture"],reflectance:["albedo","reflectance","reflectance_red","reflectance_nir"],radar:["vv","vh","backscatter"],fire:["fire","firms"],cover:["landcover"],elevation:["elevation","dem"],crater:["crater_morphology"]})[moduleId]||[];
}
function escapeHtml(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function comparisonPreviewBounds(product){
 const bounds=product.preview_bounds_wgs84;
 if(Array.isArray(bounds)&&bounds.length===4&&bounds.every(Number.isFinite))
  return [[Number(bounds[1]),Number(bounds[0])],[Number(bounds[3]),Number(bounds[2])]];
 const center=product.preview_crater_center_wgs84||[58.43933,40.25258];
 const lon=Number(center[0]),lat=Number(center[1]),dLat=1500/111320,dLon=1500/(111320*Math.cos(lat*Math.PI/180));
 return [[lat-dLat,lon-dLon],[lat+dLat,lon+dLon]];
}
const RESULT_COPY = {
  en: {
    granularityLabel: "Comparison level",
    granularityYear: "Year to year",
    granularityMonth: "Month to month",
    granularityDay: "Day to day",
    granularityHour: "Hour to hour",
    datePairLabel: "Available matching dates",
    deltaLayerTitle: "Pixel-difference overlay",
    noYears: "No comparison years are available.",
    same: "Choose two different years.",
    empty: "No directly comparable published product exists for {a} → {b}. Choose a period with published paired analysis; no change is inferred from catalogue scenes.",
    noModule: "Select at least one monitoring parameter.",
    title: "Measured change in the selected area",
    period: "Comparison period",
    average: "Mean change",
    sector: "Sector results",
    north: "North",
    east: "East",
    south: "South",
    west: "West",
    rise: "increased",
    fall: "decreased",
    mixed: "mixed / near zero",
    map: "The coloured map shows the published pixel-difference preview for this product.",
    status: "Exploratory result · not independently validated",
    coverage: "Common valid pixels",
    resolution: "Pixel size",
    source: "Source",
    noMap: "A numeric comparison is available, but no georeferenced preview is published for the map.",
    indexCaution: "Index change is a satellite signal, not proof of a specific environmental cause.",
    tempCaution: "This is land-surface temperature change, not flame temperature.",
    available: "Published comparison available",
    notAvailable: "No comparable published product"
  },
  tm: {
    granularityLabel: "Deňeşdirme derejesi",
    granularityYear: "Ýyldan ýyla",
    granularityMonth: "Aýdan aýa",
    granularityDay: "Günden güne",
    granularityHour: "Sagatdan saga",
    datePairLabel: "Elýeterli deňeşdirme seneleri",
    deltaLayerTitle: "Piksel tapawudynyň karta gatlagy",
    noYears: "Deňeşdirmek üçin ýyllar ýok.",
    same: "Deňeşdirmek üçin iki dürli ýyly saýlaň.",
    empty: "{a} → {b} döwri üçin göni deňeşdirip bolýan çap edilen önüm ýok. Katalog suratlary özbaşdak üýtgeşmäniň subutnamasy däldir.",
    noModule: "Iň bolmanda bir gözegçilik parametrini saýlaň.",
    title: "Saýlanan sebitdäki ölçenen üýtgeşme",
    period: "Deňeşdirilýän döwür",
    average: "Ortaça üýtgeşme",
    sector: "Ugurlar boýunça netije",
    north: "Demirgazyk",
    east: "Gündogar",
    south: "Günorta",
    west: "Günbatar",
    rise: "artdy",
    fall: "azaldy",
    mixed: "garyşyk / üýtgeşme örän az",
    map: "Reňkli karta çap edilen piksel tapawudynyň deslapky görnüşini görkezýär.",
    status: "Synag netijesi · garaşsyz tassyklanmady",
    coverage: "Umumy dogry piksel",
    resolution: "Piksel ölçegi",
    source: "Çeşme",
    noMap: "Sanly deňeşdirme bar, ýöne kartada görkezmek üçin geografik deslapky şekil çap edilmedi.",
    indexCaution: "Indeksiň üýtgemegi emeli hemra signalydyr; ol daşky gurşaw sebäbini özbaşdak subut etmeýär.",
    tempCaution: "Bu ýer üstüniň temperaturasynyň üýtgemegidir, alawyň temperaturasy däldir.",
    available: "Deňeşdirme önümi çap edildi",
    notAvailable: "Deňeşdirip bolýan çap edilen önüm ýok"
  },
  tr: {
    granularityLabel: "Karşılaştırma düzeyi",
    granularityYear: "Yıldan yıla",
    granularityMonth: "Aydan aya",
    granularityDay: "Günden güne",
    granularityHour: "Saatten saate",
    datePairLabel: "Mevcut karşılaştırma tarihleri",
    deltaLayerTitle: "Piksel farkı harita katmanı",
    noYears: "Karşılaştırma yılı bulunamadı.",
    same: "Karşılaştırmak için iki farklı yıl seçin.",
    empty: "{a} → {b} dönemi için doğrudan karşılaştırılabilir yayımlanmış ürün yok. Katalog görüntüleri tek başına değişimi kanıtlamaz.",
    noModule: "En az bir izleme parametresi seçin.",
    title: "Seçilen alandaki ölçülen değişim",
    period: "Karşılaştırma dönemi",
    average: "Ortalama değişim",
    sector: "Yönlere göre sonuç",
    north: "Kuzey",
    east: "Doğu",
    south: "Güney",
    west: "Batı",
    rise: "arttı",
    fall: "azaldı",
    mixed: "karma / çok az değişim",
    map: "Renkli harita, yayımlanmış piksel farkı önizlemesini gösterir.",
    status: "Deneysel sonuç · bağımsız doğrulanmadı",
    coverage: "Ortak geçerli piksel",
    resolution: "Piksel boyutu",
    source: "Kaynak",
    noMap: "Sayısal karşılaştırma var; ancak harita için coğrafi önizleme yayımlanmamış.",
    indexCaution: "İndeks değişimi uydu sinyalidir; tek başına belirli bir çevresel nedeni kanıtlamaz.",
    tempCaution: "Bu, yüzey sıcaklığı değişimidir; alev sıcaklığı değildir.",
    available: "Yayımlanmış karşılaştırma mevcut",
    notAvailable: "Karşılaştırılabilir yayımlanmış ürün yok"
  },
  ru: {
    granularityLabel: "Уровень сравнения",
    granularityYear: "Год к году",
    granularityMonth: "Месяц к месяцу",
    granularityDay: "День ко дню",
    granularityHour: "Час к часу",
    datePairLabel: "Доступные даты сравнения",
    deltaLayerTitle: "Слой попиксельной разницы",
    noYears: "Нет доступных лет для сравнения.",
    same: "Выберите два разных года.",
    empty: "Для периода {a} → {b} нет опубликованного напрямую сопоставимого продукта. Записи каталога сами по себе не доказывают изменения.",
    noModule: "Выберите хотя бы один параметр мониторинга.",
    title: "Измеренное изменение в выбранной области",
    period: "Период сравнения",
    average: "Среднее изменение",
    sector: "Результаты по направлениям",
    north: "Север",
    east: "Восток",
    south: "Юг",
    west: "Запад",
    rise: "увеличилось",
    fall: "уменьшилось",
    mixed: "смешанное / почти без изменений",
    map: "Цветная карта показывает опубликованную предварительную карту разницы пикселей.",
    status: "Экспериментальный результат · нет независимой проверки",
    coverage: "Общие корректные пиксели",
    resolution: "Размер пикселя",
    source: "Источник",
    noMap: "Числовое сравнение доступно, но геопривязанное изображение для карты не опубликовано.",
    indexCaution: "Изменение индекса — спутниковый сигнал, а не доказательство конкретной экологической причины.",
    tempCaution: "Это изменение температуры поверхности, а не температура пламени.",
    available: "Опубликовано сравнение",
    notAvailable: "Нет сопоставимого опубликованного продукта"
  },
  de: {
    granularityLabel: "Vergleichshöhe",
    granularityYear: "Jahr für Jahr",
    granularityMonth: "Monat zu Monat",
    granularityDay: "Tag für Tag",
    granularityHour: "Stunde zu Stunde",
    datePairLabel: "Verfügbare Übereinstimmungstermine",
    deltaLayerTitle: "Pixeldifferenz-Overlay",
    noYears: "Vergleichsjahre stehen nicht zur Verfügung.",
    same: "Wählen Sie zwei verschiedene Jahre.",
    empty: "Es gibt kein direkt vergleichbares veröffentlichtes Produkt für {a} → {b}. Wählen Sie einen Zeitraum mit veröffentlichter gepaarter Analyse; aus Katalogszenen wird keine Änderung abgeleitet.",
    noModule: "Wählen Sie mindestens einen Überwachungsparameter aus.",
    title: "Gemessene Veränderung im ausgewählten Bereich",
    period: "Vergleichszeitraum",
    average: "Mittlere Veränderung",
    sector: "Sektorergebnisse",
    north: "Nord",
    east: "Osten",
    south: "Süd",
    west: "Westen",
    rise: "erhöht",
    fall: "vermindert",
    mixed: "gemischt / nahe Null",
    map: "Die farbige Karte zeigt die veröffentlichte Pixeldifferenzvorschau für dieses Produkt.",
    status: "Sondierungsergebnis · nicht unabhängig validiert",
    coverage: "Gemeinsame gültige Pixel",
    resolution: "Pixelgröße",
    source: "Quelle",
    noMap: "Ein numerischer Vergleich ist verfügbar, aber es wird keine georeferenzierte Vorschau für die Karte veröffentlicht.",
    indexCaution: "Indexänderung ist ein Satellitensignal, kein Beweis für eine bestimmte Umweltursache.",
    tempCaution: "Dies ist Land-Oberflächen-Temperaturänderung, nicht Flammentemperatur.",
    available: "Veröffentlichter Vergleich verfügbar",
    notAvailable: "Kein vergleichbares veröffentlichtes Produkt"
  },
  fr: {
    granularityLabel: "Niveau de comparaison",
    granularityYear: "Années",
    granularityMonth: "Mois à mois",
    granularityDay: "Jour après jour",
    granularityHour: "Heure à heure",
    datePairLabel: "Dates correspondantes disponibles",
    deltaLayerTitle: "Superposition de la différence de pixel",
    noYears: "Aucune année de comparaison n'est disponible.",
    same: "Choisissez deux années différentes.",
    empty: "Aucun produit publié directement comparable n'existe pour {a} → {b}. Choisissez une période avec l'analyse paire publiée; aucun changement n'est déduit des scènes de catalogue.",
    noModule: "Sélectionnez au moins un paramètre de surveillance.",
    title: "Variation mesurée dans la zone sélectionnée",
    period: "Période de comparaison",
    average: "Variation moyenne",
    sector: "Résultats sectoriels",
    north: "Nord",
    east: "Est",
    south: "Sud",
    west: "Ouest",
    rise: "augmenté",
    fall: "diminution",
    mixed: "mixte / proche de zéro",
    map: "La carte colorée montre l'aperçu des pixel-différence publié pour ce produit.",
    status: "Résultat exploratoire · non validé indépendamment",
    coverage: "pixels valides communs",
    resolution: "Taille du pixel",
    source: "Source",
    noMap: "Une comparaison numérique est disponible, mais aucun aperçu géoréférencé n'est publié pour la carte.",
    indexCaution: "Le changement d'indice est un signal satellite, et non une preuve d'une cause environnementale particulière.",
    tempCaution: "Il s'agit d'un changement de température de la surface terrestre, et non de la température de la flamme.",
    available: "Comparaison publiée disponible",
    notAvailable: "Aucun produit publié comparable"
  },
  ja: {
    granularityLabel: "比較単位",
    granularityYear: "年ごと",
    granularityMonth: "月ごと",
    granularityDay: "日ごと",
    granularityHour: "時間ごと",
    datePairLabel: "比較可能な画像日付",
    deltaLayerTitle: "画素差分レイヤー",
    noYears: "比較可能な年がありません。",
    same: "異なる2つの年を選択してください。",
    empty: "期間{a} → {b}に直接比較できる公開製品はありません。公開済みのペア解析がある期間を選択してください。カタログ画像だけから変化を推定することはありません。",
    noModule: "監視項目を少なくとも1つ選択してください。",
    title: "選択範囲で測定された変化",
    period: "比較期間",
    average: "平均変化量",
    sector: "方角別の結果",
    north: "北",
    east: "東",
    south: "南",
    west: "西",
    rise: "増加",
    fall: "減少",
    mixed: "混在／ほぼ変化なし",
    map: "色付きの地図は、この製品で公開されている画素差分プレビューを示します。",
    status: "探索的な結果 · 独立検証は未実施",
    coverage: "共通して有効な画素",
    resolution: "画素サイズ",
    source: "データソース",
    noMap: "数値比較は利用できますが、地図に表示できる位置情報付きプレビューは公開されていません。",
    indexCaution: "指数の変化は衛星信号であり、特定の環境要因を証明するものではありません。",
    tempCaution: "これは地表面温度の変化であり、炎の温度ではありません。",
    available: "公開済みの比較データがあります",
    notAvailable: "比較可能な公開製品はありません"
  }
};
const rt=k=>(RESULT_COPY[language]||RESULT_COPY.en)[k]||RESULT_COPY.en[k]||k;
function updateYearComparison(preferDate=false){
 const from=$("ce-from-year"),to=$("ce-to-year"),report=$("ce-compare-note"),layerInfo=$("ce-compare-layers");
 if(!from||!to||!report)return;
 const y1=Number(from.value),y2=Number(to.value),products=publishedChangeProducts();
 const p=PARAMS.find(x=>x.id===active)||PARAMS[0],types=productTypesFor(active),dateSelect=$("ce-date-pair");
 const yearPairAvailable=moduleYearPairs(active).some(pair=>pair.from===y1&&pair.to===y2);
 let matches=[];
 const noProductHtml=active==="fire"?
  '<div class="ce-map-result-note"><p>'+t("fireMapMeaning")+'</p><p>'+t("fireMapCaution")+'</p><p>'+t("mapNoProduct")+'</p></div>':"";
 if(!preferDate&&yearPairAvailable){
  matches=products.filter(x=>types.includes(String(x.product||"").toLowerCase())&&hasComparableProductMetrics(x)&&yearOf(x.before_date)===y1&&yearOf(x.after_date)===y2);
 }else if(dateSelect&&!$("ce-date-compare")?.hidden&&dateSelect.value){
  const pair=dateSelect.value.split("__"),level=$("ce-time-granularity")?.value||"Month";matches=products.filter(x=>types.includes(String(x.product||"").toLowerCase())&&hasComparableProductMetrics(x)&&productAcquisitionTime(x,"before")===pair[0]&&productAcquisitionTime(x,"after")===pair[1]);
  report.textContent=rt("granularity"+level)+" · "+pair[0]+" → "+pair[1];
 }else if(yearPairAvailable){
  matches=products.filter(x=>types.includes(String(x.product||"").toLowerCase())&&hasComparableProductMetrics(x)&&yearOf(x.before_date)===y1&&yearOf(x.after_date)===y2);
 }else{
  activeComparisonProducts=[];
  report.textContent=rt("noYears");
  if(layerInfo)layerInfo.innerHTML='<p class="ce-no-map-layer">'+t("noYearsForModule")+'</p>'+noProductHtml;
  clearComparisonMap();renderActiveLegend();return;
 }
 if(!matches.length){
  activeComparisonProducts=[];
  report.textContent=t("noPairForYears").replace("{a}",y1).replace("{b}",y2);
  if(layerInfo)layerInfo.innerHTML='<p class="ce-no-map-layer">'+t("noYearsForModule")+'</p>'+noProductHtml;
  clearComparisonMap();renderActiveLegend();return;
 }
 activeComparisonProducts=matches;
 const cards=[],mapItems=[];
matches.forEach(x=>{
  const summary=x.spatial_change_summary||{},sectors=summary.sectors||{};
  const sectorValues=Object.values(sectors).filter(v=>Number.isFinite(Number(v.mean_delta)));
  const totalPixels=sectorValues.reduce((sum,v)=>sum+Number(v.pixel_count||0),0);
  const avg=sectorValues.length?(totalPixels?sectorValues.reduce((sum,v)=>sum+Number(v.mean_delta)*Number(v.pixel_count||0),0)/totalPixels:sectorValues.reduce((sum,v)=>sum+Number(v.mean_delta),0)/sectorValues.length):(Number.isFinite(Number(x.mean_delta))?Number(x.mean_delta):null);
  function localizeResultUnits(value){
 const raw=String(value||"").trim();
 if(!raw)return "";
 const key=language||"en";
 const labels={
  en:"detections per source-sized cell",
  tm:"her çeşmäniň ölçegindäki öýjük üçin anyklama",
  tr:"kaynak çözünürlüğündeki hücre başına tespit",
  ru:"обнаружений на ячейку исходного разрешения",
  de:"Erkennungen pro Rasterzelle in Quellauflösung",
  fr:"détections par cellule à la résolution de la source",
  ja:"元データ解像度の各セルあたりの検出数"
 };
 if(/(?:detections?|detection)?\s*per\s+source-sized(?:\s+grid)?\s+cells?/i.test(raw)){
  return labels[key]||labels.en;
 }
 if(/source-sized/i.test(raw))return labels[key]||labels.en;
 if(/reflectance[_\s-]*fraction/i.test(raw)){
  return ({en:"reflectance fraction",tm:"paý",tr:"yansıtma oranı",ru:"доля отражения",de:"Reflexionsanteil",fr:"fraction réfléchie",ja:"反射率"})[key]||"reflectance fraction";
 }
 if(/^index$/i.test(raw)){
  return ({en:"index",tm:"indeks",tr:"indeks",ru:"индекс",de:"Index",fr:"indice",ja:"指数"})[key]||"index";
 }
 return raw;
}
const rawUnits=summary.units||x.units||(String(x.product||"").includes("reflectance")?"reflectance fraction":String(x.product||"").includes("backscatter")||["vv","vh"].includes(x.product)?"dB":["ndvi","ndmi","mndwi"].includes(x.product)?"index":""),units=localizeResultUnits(rawUnits),precision=units==="index"?3:2;
  const fmt=v=>(v>0?"+":"")+Number(v).toFixed(precision)+(units==="index"?"":(units?" "+units:""));
  const sectorRows=["north","east","south","west"].map(k=>{
   const v=sectors[k];if(!v||!Number.isFinite(Number(v.mean_delta)))return "";
   const pos=Number(v.positive_change_area_km2||0),neg=Number(v.negative_change_area_km2||0);
   return '<div class="ce-result-sector ce-result-sector-detail"><span>'+rt(k)+'</span><strong>'+fmt(v.mean_delta)+'</strong><small>'+t("positiveSignal")+': '+pos.toFixed(3)+' km² · '+t("negativeSignal")+': '+neg.toFixed(3)+' km²</small></div>';
  }).join("");
  const caution=active==="crater"?(summary.interpretation||rt("indexCaution")):active==="temperature"?rt("tempCaution"):active==="fire"?t("fireMapCaution"):active==="moisture"?t("moistureMapMeaning"):rt("indexCaution"),source=sourceForProduct(x);
  const isFire=String(x.product||"").toLowerCase()==="fire";
  const fireCounts=isFire?'<div class="ce-fire-counts"><span>'+t("beforeCount")+'<strong>'+Number(x.before_detection_count||0).toLocaleString()+'</strong></span><span>'+t("afterCount")+'<strong>'+Number(x.after_detection_count||0).toLocaleString()+'</strong></span><span>'+t("netCount")+'<strong>'+((Number(x.net_detection_change)>0?"+":"")+Number(x.net_detection_change||0).toLocaleString())+'</strong></span></div>':"";
  const extent=summary.spatial_extent||t("extentUnknown");
  const valid=Number.isFinite(Number(x.common_valid_pixel_pct))?Number(x.common_valid_pixel_pct).toFixed(1)+"%":"—";
  cards.push('<article class="ce-change-result"><div class="ce-change-result-top"><strong>'+escapeHtml(t(p.key))+'</strong><span>'+rt("available")+'</span></div>'+
   '<h5>'+rt("title")+'</h5><p>'+rt("period")+': '+x.before_date+' → '+x.after_date+'</p>'+
   (avg===null?"":'<div class="ce-result-average"><span>'+rt("average")+'</span><strong>'+fmt(avg)+'</strong></div>')+
   '<div class="ce-result-meta"><span>'+rt("source")+': <b>'+escapeHtml(source)+'</b></span><span>'+rt("resolution")+': <b>'+escapeHtml(String(x.resolution_m||"—"))+' m</b></span><span>'+t("validCoverage")+': <b>'+valid+'</b></span><span>'+t("extent")+': <b>'+escapeHtml(extent)+'</b></span></div>'+
   fireCounts+
   (sectorRows?'<div class="ce-result-sectors"><strong>'+rt("sector")+'</strong>'+sectorRows+'</div>':"")+
   '<p class="ce-result-caution">'+escapeHtml(caution)+'</p><p class="ce-result-status">'+rt("status")+'</p></article>');
  const hasGeoreferencedDelta=hasRenderableDeltaPreview(x);
  if(hasGeoreferencedDelta)mapItems.push({module:active,label:x.label||x.product,date:(x.before_acquired_at||x.before_date)+" → "+(x.after_acquired_at||x.after_date),source,resolution:(x.resolution_m||"—")+" m",crs:x.crs||"—",status:x.scientific_status||"exploratory_not_independently_validated",href:x.assets?.delta_overlay_preview||x.assets?.delta_preview||x.layer_previews?.delta||x.preview,product:x,meanDelta:avg,units});
 });
 report.textContent=matches.length+" "+t("matchingProducts");
 if(layerInfo)layerInfo.innerHTML=cards.join("");
 if(ceChangeGroup&&ceMap){
  ceChangeGroup.clearLayers();
  mapItems.forEach(item=>{
   const url=/^https?:\/\//i.test(item.href)?item.href:
    (/^(\.\/)?site-assets\//.test(item.href)?new URL(item.href,document.baseURI).href:
     new URL(item.href,"https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/").href);
   const overlay=L.imageOverlay(url,comparisonPreviewBounds(item.product),{opacity:.9,interactive:false});
   overlay.on("load",()=>{ceMap.getContainer().dataset.changeLayerStatus="loaded";});
   overlay.on("error",()=>{ceMap.getContainer().dataset.changeLayerStatus="error";console.warn("Published change preview failed to load:",url);});
   const isFire=String(item.product.product||"").toLowerCase()==="fire";
   const scaleLimit=Number(item.product.delta_scale_limit_98pct);
   const scaleUnit=String(item.product.product||"")==="lst"?"°C":"index";
   const scaleText=isFire?t("fireScaleNote"):(Number.isFinite(scaleLimit)&&scaleLimit>0?t("deltaScaleRange").replace("{limit}",scaleLimit.toFixed(scaleUnit==="°C"?2:3)).replace("{unit}",scaleUnit):t("deltaLayerMeaning"));
   const product=item.product,summary=product.spatial_change_summary||{},sectors=summary.sectors||{};
   const unit=item.units||"";
   const meanHtml=Number.isFinite(item.meanDelta)?'<div class="ce-map-popup-measure"><span>'+rt("average")+'</span><strong>'+((item.meanDelta>0?"+":"")+Number(item.meanDelta).toFixed(unit==="index"?3:2))+(unit==="index"?"":" "+escapeHtml(unit))+'</strong></div>':"";
   const fireHtml=isFire?'<div class="ce-map-popup-counts"><span>'+t("beforeCount")+' <b>'+Number(product.before_detection_count).toLocaleString()+'</b></span><span>'+t("afterCount")+' <b>'+Number(product.after_detection_count).toLocaleString()+'</b></span><span>'+t("netCount")+' <b>'+((Number(product.net_detection_change)>0?"+":"")+Number(product.net_detection_change).toLocaleString())+'</b></span></div>':"";
   const sectorHtml=["north","east","south","west"].map(direction=>{
    const sector=sectors[direction];
    if(!sector||!Number.isFinite(Number(sector.mean_delta))||!(Number(sector.pixel_count)>0))return "";
    const value=Number(sector.mean_delta),precision=unit==="index"?3:2;
    return '<div class="ce-map-popup-sector"><span>'+rt(direction)+'</span><b>'+((value>0?"+":"")+value.toFixed(precision))+(unit==="index"?"":" "+escapeHtml(unit))+'</b><small>'+Number(sector.pixel_count).toLocaleString()+" "+t("validPixels")+'</small></div>';
   }).join("");
   const coverage=Number.isFinite(Number(product.common_valid_pixel_pct))?Number(product.common_valid_pixel_pct).toFixed(1)+"%":"—";
   const explanation=isFire?t("fireMapMeaning"):t("deltaLayerMeaning"),caution=active==="crater"?(summary.interpretation||t("deltaLayerCaution")):isFire?t("fireMapCaution"):t("deltaLayerCaution");
   // Keep the map itself purely geographic. Detailed counts, dates, sectors and
   // the signed colour scale are rendered in the comparison cards below the map.
   // A tap on mobile must not open a large white popup over the raster.
   overlay.bindTooltip(escapeHtml(item.label)+" · "+escapeHtml(item.date)+" · "+escapeHtml(item.source)+" · "+escapeHtml(item.resolution)+" · "+escapeHtml(scaleText),{sticky:false});
   ceChangeGroup.addLayer(overlay);
  });
  // Draw north/east/south/west values only from products that passed the published-pixel gate.
 const directionalProduct=mapItems.find(item=>hasPublishedSectorMetrics(item.product));
  if(directionalProduct){
   const product=directionalProduct.product,center=product.preview_crater_center_wgs84||[58.43933,40.25258],lat=Number(center[1]),lon=Number(center[0]);
   const offsets={north:[900/111320,0],east:[0,900/(111320*Math.cos(lat*Math.PI/180))],south:[-900/111320,0],west:[0,-900/(111320*Math.cos(lat*Math.PI/180))]};
   const units=product.spatial_change_summary?.units||product.units||"";
   const precision=units==="index"?3:2;
   for(const direction of ["north","east","south","west"]){
    const sector=product.spatial_change_summary.sectors[direction];
    const value=Number(sector.mean_delta),label=(value>0?"+":"")+value.toFixed(precision)+(units==="index"?"":units?" "+units:"");
    const point=[lat+offsets[direction][0],lon+offsets[direction][1]];
    const marker=L.marker(point,{keyboard:false,icon:L.divIcon({className:"ce-sector-map-icon",html:'<span><b>'+rt(direction)+'</b><strong>'+escapeHtml(label)+'</strong></span>',iconSize:[126,42],iconAnchor:[63,21]})});
    marker.bindTooltip(rt(direction)+" · "+label+" · "+Number(sector.pixel_count).toLocaleString()+" "+t("validPixels"));
    ceChangeGroup.addLayer(marker);
   }
  }
  if(mapItems.length&&!ceMap.hasLayer(ceChangeGroup))ceChangeGroup.addTo(ceMap);
  if(!mapItems.length&&ceMap.hasLayer(ceChangeGroup))ceMap.removeLayer(ceChangeGroup);
  if(mapItems.length){const bounds=ceChangeGroup.getBounds();if(bounds.isValid())ceMap.fitBounds(bounds.pad(.18),{maxZoom:18});}
 }
 renderActiveLegend();
}
function sourceForProduct(product){
 if(product.source_id)return sourcesName(product.source_id);
 if(product.source_id==="viirs-375m")return "VIIRS · 375 m";
 if(product.source_id==="modis-thermal")return "MODIS · approx. 1 km";
 const id=String(product.before_scene_id||"");
 if(/^LC0?8|^LC0?9/.test(id))return "Landsat 8/9";
 if(/^S2[A-Z_]/.test(id))return "Sentinel-2";
 if(/^S1[A-Z_]/.test(id))return "Sentinel-1";
 if(/VIIRS|VNP|NOAA/i.test(id))return "VIIRS";
 return t("sourceNotSpecified");
}

function sourcesName(id){return sourceMap().get(id)?.name||id}
function setLanguage(next){language=COPY[next]?next:"en";refreshMapControl();const mapTitle=ROOT.querySelector("[data-ce-copy=\"map\"]");if(mapTitle)mapTitle.textContent=t("map");const mapNote=$("ce-map-note");if(mapNote&&!manifest)mapNote.textContent=t("mapPending");ROOT.querySelectorAll("[data-ce-copy]").forEach(el=>{el.textContent=t(el.dataset.ceCopy)});render()}
// Keep directional map overlays tied to measured, published pixels; never infer empty sectors.
function hasPublishedSectorMetrics(product){
 const sectors=product?.spatial_change_summary?.sectors||{};
 return ["north","east","south","west"].every(direction=>{
  const sector=sectors[direction];
  return sector&&sector.pixel_count!==null&&sector.pixel_count!==undefined&&sector.pixel_count!==""&&Number.isFinite(Number(sector.pixel_count))&&Number(sector.pixel_count)>0&&
   sector.mean_delta!==null&&sector.mean_delta!==undefined&&sector.mean_delta!==""&&Number.isFinite(Number(sector.mean_delta))&&
   sector.median_delta!==null&&sector.median_delta!==undefined&&sector.median_delta!==""&&Number.isFinite(Number(sector.median_delta));
 });
}
function hasPublishedRasterMetrics(product){
 const before=product?.before_date||product?.before_acquired_at||"";
 const after=product?.after_date||product?.after_acquired_at||"";
 const preview=product?.assets?.delta_preview||product?.layer_previews?.delta||product?.preview;
 const delta=product?.assets?.delta||product?.files?.delta||preview;
 const bounds=product?.preview_bounds_wgs84;
 const metric=[product?.mean_delta,product?.changed_area_km2,product?.changed_pixels]
  .some(value=>value!==null&&value!==undefined&&value!==""&&Number.isFinite(Number(value)));
 return Boolean(before&&after&&before!==after&&metric&&preview&&delta&&
  Array.isArray(bounds)&&bounds.length===4&&bounds.every(value=>Number.isFinite(Number(value))));
}
function hasComparableProductMetrics(product){
 if(String(product?.product||"").toLowerCase()==="fire"){
  return [product.before_detection_count,product.after_detection_count,product.net_detection_change].every(value=>value!==null&&value!==undefined&&value!==""&&Number.isFinite(Number(value)))&&Boolean(product.assets?.delta_preview||product.layer_previews?.delta||product.preview);
 }
 if(String(product?.product||"").toLowerCase()==="crater_morphology"){
  return product.change_method==="experimental_candidate_consensus_difference"&&
   product.scientific_status==="exploratory_candidates_not_verified"&&
   Boolean(product.assets?.delta_preview||product.preview)&&
   Array.isArray(product.preview_bounds_wgs84)&&product.preview_bounds_wgs84.length===4;
 }
 if(hasPublishedSectorMetrics(product)||hasPublishedRasterMetrics(product))
  return Boolean(product.assets?.delta_preview||product.layer_previews?.delta||product.preview);
 return false;
}
async function restoreLocalSectorMetrics(data){
 const liveProducts=Array.isArray(data.change_products)?data.change_products:[];
 const needsFallback=!liveProducts.length||liveProducts.some(product=>!hasPublishedSectorMetrics(product));
 if(!needsFallback)return data;
 try{
  const response=await fetch("./manifest.json",{cache:"no-store"});
  if(!response.ok)throw new Error("Local comparison manifest HTTP "+response.status);
  const local=await response.json();
  const localProducts=local.change_products||local.before_after_pairs||[];
  if(!Array.isArray(localProducts)||!localProducts.length)return data;
  const liveIds=new Set(liveProducts.map(item=>item?.id).filter(Boolean));
  const eligibleLocal=localProducts.filter(item=>item?.id&&hasPublishedSectorMetrics(item));
  const additions=eligibleLocal.filter(item=>!liveIds.has(item.id));
  if(!liveProducts.length)data.change_products=eligibleLocal;
  else data.change_products=[...liveProducts,...additions];
  let restored=0;
  const localById=new Map(eligibleLocal.map(item=>[item.id,item]));
  for(const product of data.change_products){
   if(hasPublishedSectorMetrics(product))continue;
   const fallback=localById.get(product?.id);
   if(fallback){
    product.spatial_change_summary=fallback.spatial_change_summary;
    if(product.common_valid_pixel_pct==null)product.common_valid_pixel_pct=fallback.common_valid_pixel_pct;
    restored++;
   }
  }
  if(additions.length||restored)console.info("Added "+additions.length+" locally published spatial comparison(s) and restored "+restored+" exact-ID sector summary record(s).");
 }catch(error){
  console.warn("Local sector-summary fallback unavailable; missing values remain missing.",error);
 }
 return data;
}
async function load(){
 const urls=["./manifest-live.json","https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/manifest.json?download=true","./manifest.json"];
 let lastError;
 for(const url of urls){try{const r=await fetch(url,{cache:"no-store"});if(!r.ok)throw Error("HTTP "+r.status);let data=await r.json();if(!Array.isArray(data.observations)||!Array.isArray(data.sources))throw Error("Manifest schema mismatch");data=await restoreLocalSectorMetrics(data);manifest=data;render();ROOT.dataset.status="loaded";initMap();return}catch(e){lastError=e}}
 ROOT.dataset.status="error";const loading=$("ce-loading");if(loading)loading.textContent=t("error");console.warn("Crater evolution catalogue unavailable",lastError);
}
ROOT.querySelectorAll("[data-param]").forEach(b=>b.addEventListener("click",()=>{active=b.dataset.param;selectedModules.clear();selectedModules.add(active);drawParameter()}));
$("ce-from-year")?.addEventListener("change",()=>{const y=Number($("ce-from-year").value),pairs=moduleYearPairs(active).filter(p=>p.from===y),to=$("ce-to-year");if(pairs.length&&!pairs.some(p=>p.to===Number(to.value)))to.value=String(pairs[0].to);updateYearComparison()});
$("ce-to-year")?.addEventListener("change",()=>{const y=Number($("ce-to-year").value),pairs=moduleYearPairs(active).filter(p=>p.to===y),from=$("ce-from-year");if(pairs.length&&!pairs.some(p=>p.from===Number(from.value)))from.value=String(pairs[0].from);updateYearComparison()});
$("ce-time-granularity")?.addEventListener("change",()=>{renderDatePairOptions(moduleDatePairs(active).filter(p=>p.level!=="Year"));updateYearComparison(true)});
$("ce-date-pair")?.addEventListener("change",()=>updateYearComparison(true));
document.addEventListener("darvaza-language-change",e=>setLanguage(e.detail?.language||document.documentElement.dataset.language||"en"));
setLanguage(document.documentElement.dataset.language||"en");
const loading=$("ce-loading");if(loading)loading.textContent=t("loading");
load();
})();