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
 en:{map:"MAP · CRATER AND SURROUNDING AREA",mapLocation:"DARVAZA GAS CRATER · AHAL, TURKMENISTAN",mapCoordinates:"Reference point · 40.25258° N, 58.43933° E",mapMarker:"DARVAZA CRATER · REFERENCE LOCATION",mapNorth:"NORTH",mapPending:"Loading dated candidate outlines…",mapAvailable:"The map shows possible crater-edge shapes found in {n} Sentinel-2 images from different dates. These are experimental outlines, not a confirmed crater edge or measured area.",mapMissing:"No dated outline data is available. The dot shows only where the crater is located.",eyebrow:"MULTI-SATELLITE CRATER OBSERVATORY",title:"Crater evolution & environmental monitoring",intro:"Track the crater and its surroundings through independent satellite archives. Every result is tied to a published observation; missing measurements stay missing.",layers:"MONITORING PARAMETERS",crater:"Possible crater edge (experimental)",temperature:"Land-surface temperature",fire:"Active-fire detections",vegetation:"Vegetation · NDVI",moisture:"Surface moisture",reflectance:"Surface reflectance & albedo",radar:"Radar backscatter",cover:"Land cover",elevation:"Terrain & elevation",timeline:"OBSERVATION TIMELINE",sources:"SATELLITE SOURCES",coverage:"Published catalogue coverage",none:"No validated measurement is currently published for this parameter.",catalogue:"Catalogue records only",processed:"Processed raster published",validated:"Independent validation complete",limited:"Limited / complementary source",status:"DATA STATUS",warning:"Scientific limits",warningText:"A hotspot is not crater temperature. Sentinel-2 has no thermal band. MODIS and VIIRS pixels are too coarse for precise rim mapping. Candidate segmentation is not a validated crater boundary. Cross-sensor values are never silently substituted or averaged.",range:"Observed date range",records:"catalogue records",noData:"No observations available in the loaded manifest.",loading:"Loading published satellite records…",error:"Satellite catalogue could not be loaded. Measurements are withheld.",sourceNote:"Source and resolution are shown separately; catalogue availability does not mean a processed product exists.",year:"Year",all:"All years",earlier:"Earlier",later:"Later",compare:"Compare selected years",noCompare:"No validated year-to-year crater area comparison is available yet.",notTemp:"No direct crater or flame temperature is inferred from these data.",layersHint:"Select a parameter to inspect its evidence and limitations.",legend:"MAP LEGEND · WHAT YOU ARE SEEING",layerSelected:"SELECTED MONITORING LAYER",layerMeaning:"What does this layer show?",layerSources:"Data source(s)",layerAvailability:"Data availability",layerCatalogue:"Satellite images are listed, but a processed analysis map is not available for this topic yet.",layerProcessed:"Processed data is published for this topic, but it is not automatically drawn as a coloured layer on this map.",layerNoSource:"No matching satellite data source is available for this topic in the current catalogue.",layerNoOverlay:"Important: choosing this topic does not recolour the map. The map still shows the satellite photo, the location marker and any available experimental crater-edge lines.",meaningCrater:"Looks for shapes that might be the crater edge in satellite photos. These lines are guesses for study, not a measured crater area.",meaningTemperature:"Shows how warm the ground surface looks to the satellite. It does not show air temperature or the temperature of the flames.",meaningFire:"Marks places where a satellite detected a possible active fire. A mark is not the exact fire boundary or flame temperature.",meaningVegetation:"Shows how green the surface looks in the satellite image. It does not by itself prove that plants are healthy or that desertification is happening.",meaningMoisture:"Estimates whether the surface looks relatively wet or dry from reflected light. It does not measure groundwater or water deep in the soil.",meaningReflectance:"Shows how much sunlight the ground reflects. Different surfaces reflect different amounts of light.",meaningRadar:"Shows how much of a radar signal bounces back to the satellite. Moisture, roughness and viewing angle can change it, so a difference is not automatically real land change.",meaningCover:"Labels what covers the ground, such as bare soil, plants or buildings. One dated map cannot show how the land changed.",meaningElevation:"Shows how high the land is and the shape of the terrain. It does not show how the crater floor changes over time unless repeated surveys are available.",legendReference:"Crater location marker",legendCandidate:"Possible edge from a dated satellite image",legendBasemap:"Satellite photo (background)",legendReferenceDesc:"The small dot marks the crater's reference location. It is not the crater edge.",legendCandidateDesc:"Each dashed line is a possible edge detected in a satellite image from a particular date. It has not been confirmed as the real crater edge.",legendBasemapDesc:"This is the satellite photo used as the map background; it is not an analysis result.",legendNotMapped:"The selected topic explains the data below. It does not add a coloured layer to this map unless a map overlay is explicitly available.",legendCandidateNote:"Dashed colours identify possible outlines from different image dates. Colour does not show danger, heat or how much the crater changed.",compareHint:"Select one or more of the nine monitoring modules above, then compare two years. Only published comparable products are mapped.",selectedModules:"Selected modules:",compareTitle:"YEAR-TO-YEAR CHANGE ANALYSIS",fromYear:"First year",toYear:"Second year",compareNoYears:"No comparison years are available.",compareSameYear:"Choose two different years to compare.",compareSummary:"{a}: {ca}. {b}: {cb}.",compareProducts:"Processed products — {pa}; {pb}.",compareCandidate:"Experimental candidate outlines available for these years: {n}.",compareUnvalidated:"These outlines are not independently validated; they cannot establish crater growth or area change.",compareNoRaster:"No processed, comparable raster products are published for these selected years. A measured change cannot be calculated.",compareNoMetric:"Some processed records exist, but no comparable metric or georeferenced change layer is published for these years.",legendEmpty:"Select a monitoring parameter to see the map symbols and data limitations."},
 tm:{map:"HARİTA · KRATER VE ÇEVRESİ",mapLocation:"DERWEZE GAZ KRATERI · AHAL, TÜRKMENISTAN",mapCoordinates:"Ýerleşýän nokady · 40.25258° D, 58.43933° G",mapMarker:"DERWEZE KRATERI · ÝERLEŞÝÄN ÝERI",mapNorth:"DEMIRGAZYK",mapPending:"Sene boýunça dalaşgär araçäkler ýüklenýär…",mapAvailable:"Kartada dürli senelerde alnan {n} sany Sentinel-2 suratyndan tapylan mümkin bolan krater gyralary görkezilýär. Bular synag araçäkleridir; tassyklanan krater gyrasy ýa-da ölçenen meýdan däldir.",mapMissing:"Seneli araçäk maglumatlary ýok. Nokat diňe krateriň ýerleşýän ýerini görkezýär.",eyebrow:"KÖP UÝDULY KRATER GÖZEGÇILIGI",title:"Krateriň ösüşi we daşky gurşawa gözegçilik",intro:"Krateri we onuň töweregini dürli hemra arhiwleri arkaly öwreniň. Her netije çap edilen gözegçilik bilen baglanyşykly; ýok maglumatlar oýlanyp tapylmaýar.",layers:"GÖZEGÇILIK PARAMETRLERI",crater:"Krateriň mümkin bolan gyrasy (synag)",temperature:"Ýer üstüniň temperaturasy",fire:"Ot çeşmesiniň anyklamalary",vegetation:"Ösümlikler · NDVI",moisture:"Ýerüsti çyglylyk",reflectance:"Ýer üstüniň şöhle serpikdirmesi",radar:"Radar yzyna serpikmesi",cover:"Ýer örtügi",elevation:"Relýef we beýiklik",timeline:"GÖZEGÇILIK WAGT ÇIZGISI",sources:"HEMRA ÇEŞMELERI",coverage:"Çap edilen katalog maglumatlary",none:"Bu parametr üçin tassyklanan ölçeg çap edilmedi.",catalogue:"Diňe katalog ýazgylary",processed:"Işlenen raster çap edildi",validated:"Garaşsyz tassyklama tamamlandy",limited:"Çäklendirilen / goşmaça çeşme",status:"MAGLUMAT ÝAGDAÝY",warning:"Ylmy çäklendirmeler",warningText:"Ot nokady krateriň temperaturasy däldir. Sentinel-2-de termiki zolak ýok. MODIS we VIIRS pikseli krateriň gyrasyny takyk kartalaşdyrmak üçin örän uludyr. Synag segmentasiýasy tassyklanan araçäk däldir. Dürli sensorlaryň bahalary gizlin çalşyrylmaýar ýa-da ortaça alynmaýar.",range:"Gözegçilik seneleri",records:"katalog ýazgysy",noData:"Ýüklenen sanawda gözegçilik ýok.",loading:"Çap edilen hemra ýazgylary ýüklenýär…",error:"Hemra katalogy ýüklenmedi. Ölçegler görkezilmeýär.",sourceNote:"Çeşme we çözgüt aýratyn görkezilýär; katalogda bolmagy işlenen önümiň bardygyny aňlatmaýar.",year:"Ýyl",all:"Ähli ýyllar",earlier:"Öňki",later:"Soňky",compare:"Saýlanan ýyllary deňeşdir",noCompare:"Krater meýdanynyň ýyllar boýunça tassyklanan deňeşdirmesi entek ýok.",notTemp:"Bu maglumatlardan krateriň ýa-da alawyň göni temperaturasy çykarylmaýar.",layersHint:"Subutnamalary we çäklendirmeleri görmek üçin parametri saýlaň.",legend:"KARTANYŇ ŞERTLI BELGILERI · GÖRÜNÝÄN MAGLUMATLAR",layerSelected:"SAÝLANAN GÖZEGÇILIK GATLAŇY",layerMeaning:"Bu gatlak nämäni görkezýär?",layerSources:"Maglumat çeşmesi(leri)",layerAvailability:"Maglumatyň elýeterliligi",layerCatalogue:"Hemra suratlary katalogda bar, ýöne bu mowzuk üçin işlenen seljeriş kartasy entek ýok.",layerProcessed:"Bu mowzuk üçin işlenen maglumat çap edildi, ýöne ol awtomatik ýagdaýda kartada reňkli gatlak hökmünde görkezilmeýär.",layerNoSource:"Häzirki katalogda bu mowzuga degişli hemra maglumat çeşmesi ýok.",layerNoOverlay:"Üns beriň: bu mowzugy saýlamak kartanyň reňklerini üýtgetmeýär. Kartada hemra suraty, ýerleşýän ýer nokady we bar bolan synag krater çyzyklary görkezilýär.",meaningCrater:"Sputnik suratlarynda krateriň gyrasy bolup biljek şekilleri gözleýär. Bu çyzyklar öwrenmek üçin çaklamalardyr, ölçenen krater meýdany däldir.",meaningTemperature:"Hemra üçin ýer üstüniň nähili ýyly görünýändigini görkezýär. Howanyň ýa-da alawyň temperaturasyny görkezmeýär.",meaningFire:"Hemranyň mümkin bolan işjeň ot hökmünde anyklan ýerlerini belleýär. Bellik otuň takyk araçägi ýa-da alawyň temperaturasy däldir.",meaningVegetation:"Hemra suratynda ýeriň nähili ýaşyl görünýändigini görkezýär. Bu ösümlikleriň sagdynlygyny ýa-da çölleşmegiň bolup geçýändigini özbaşdak subut etmeýär.",meaningMoisture:"Yza serpilen şöhle arkaly ýeriň otnositel çygly ýa-da gurak görünýändigini çaklaýar. Ýerasty suwy ýa-da topragyň çuň gatlagyndaky suwy ölçemeýär.",meaningReflectance:"Ýer üstüniň gün şöhlesiniň näçe bölegini yzyna serpikdirýändigini görkezýär. Dürli ýüzler ýagtylygy dürli möçberde serpikdirýär.",meaningRadar:"Radar signalynyň näçe böleginiň hemra gaýdyp gelýändigini görkezýär. Çyglylyk, üstüň büdür-südürligi we serediş burçy oňa täsir edýär; şonuň üçin tapawut hemişe ýerdäki hakyky üýtgeşme däldir.",meaningCover:"Ýeriň üstüni açyk toprak, ösümlik ýa-da jaýlar ýaly görnüşlere bölýär. Diňe bir seneli karta ýeriň nähili üýtgändigini görkezip bilmeýär.",meaningElevation:"Ýeriň beýikligini we relýefiň görnüşini görkezýär. Gaýtalanýan ölçegler bolmasa, krateriň düýbüniň wagtyň geçmegi bilen nähili üýtgeýändigini görkezmeýär.",legendReference:"Krateriň ýerleşýän ýerini görkezýän nokat",legendCandidate:"Seneli hemra suratyndan tapylan mümkin bolan gyrasy",legendBasemap:"Fon hökmünde ulanylýan hemra suraty",legendReferenceDesc:"Kiçi nokat krateriň ýerleşýän ýerini görkezýär. Ol krateriň gyrasy däldir.",legendCandidateDesc:"Her bir nokat çyzyk belli bir senedäki hemra suratyndan tapylan mümkin bolan gyrany görkezýär. Onuň krateriň hakyky gyrasydygy tassyklanmady.",legendBasemapDesc:"Bu, kartanyň fonundaky hemra suratydyr; seljermäniň netijesi däldir.",legendNotMapped:"Saýlanan mowzuk aşakdaky maglumatlary düşündirýär. Aýratyn karta gatlagy ýok bolsa, ol bu karta täze reňkli gatlak goşmaýar.",legendCandidateNote:"Dürli reňkli nokat çyzyklar dürli senelerdäki suratlaryň mümkin bolan araçäklerini görkezýär. Reňk howpy, ýylylygy ýa-da krateriň näçe üýtgändigini aňlatmaýar.",compareHint:"Ýokardaky dokuz gözegçilik modulynyň birini ýa-da birnäçeüsini saýlaň, soňra iki ýyly deňeşdiriň. Diňe çap edilen deňeşdirip bolýan önümler kartada görkezilýär.",selectedModules:"Saýlanan modullar:",compareTitle:"ÝYLLAR ARALYGYNDAKY ÜÝTGEŞMÄNIŇ SELJERMESI",fromYear:"Birinji ýyl",toYear:"Ikinji ýyl",compareNoYears:"Deňeşdirmek üçin ýyllar ýok.",compareSameYear:"Deňeşdirmek üçin iki dürli ýyly saýlaň.",compareSummary:"{a}: {ca}. {b}: {cb}.",compareProducts:"Işlenen önümler — {pa}; {pb}.",compareCandidate:"Bu ýyllar üçin bar bolan synag araçäkleriniň sany: {n}.",compareUnvalidated:"Bu araçäkler garaşsyz tassyklanmady; krateriň ulalandygyny ýa-da meýdanyň üýtgändigini subut etmeýär.",compareNoRaster:"Saýlanan ýyllar üçin deňeşdirip bolýan işlenen raster çap edilmedi. Ölçenen üýtgeşmäni hasaplap bolmaýar.",compareNoMetric:"Käbir işlenen ýazgylar bar, ýöne bu ýyllar üçin deňeşdirip bolýan ölçeg ýa-da geografik üýtgeşme gatlagy çap edilmedi.",legendEmpty:"Kartanyň belgilerini we maglumat çäklendirmelerini görmek üçin parametr saýlaň."},
 tr:{map:"KRATER KONUM GÖRÜNÜMÜ · UYDU HARİTASI",mapLocation:"DARVAZA GAZ KRATERİ · AHAL, TÜRKMENİSTAN",mapCoordinates:"Referans noktası · 40.25258° K, 58.43933° D",mapMarker:"DARVAZA KRATERİ · KONUM NOKTASI",mapNorth:"KUZEY",mapPending:"Tarihli aday sınırlar yükleniyor…",mapAvailable:"Harita, farklı tarihlerde çekilmiş {n} Sentinel-2 görüntüsünde bulunan olası krater kenarlarını gösterir. Bunlar deneysel çizgilerdir; doğrulanmış krater sınırı veya ölçülmüş alan değildir.",mapMissing:"Tarihli sınır verisi yok. Nokta yalnızca kraterin bulunduğu yeri gösterir.",eyebrow:"ÇOK UYDULU KRATER GÖZLEMEVİ",title:"Krater evrimi ve çevresel izleme",intro:"Krateri ve çevresini farklı uydu arşivleriyle takip edin. Her sonuç yayımlanmış bir gözleme dayanır; eksik ölçümler uydurulmaz.",layers:"İZLEME PARAMETRELERİ",crater:"Olası krater kenarı (deneysel)",temperature:"Yüzey sıcaklığı",fire:"Aktif yangın tespitleri",vegetation:"Bitki örtüsü · NDVI",moisture:"Yüzey nemi",reflectance:"Yüzey yansıtımı ve albedo",radar:"Radar geri saçılımı",cover:"Arazi örtüsü",elevation:"Arazi ve yükseklik",timeline:"GÖZLEM ZAMAN ÇİZELGESİ",sources:"UYDU KAYNAKLARI",coverage:"Yayımlanmış katalog kapsamı",none:"Bu parametre için doğrulanmış ölçüm yayımlanmadı.",catalogue:"Yalnızca katalog kayıtları",processed:"İşlenmiş raster yayımlandı",validated:"Bağımsız doğrulama tamamlandı",limited:"Sınırlı / tamamlayıcı kaynak",status:"VERİ DURUMU",warning:"Bilimsel sınırlamalar",warningText:"Bir sıcak nokta krater sıcaklığı değildir. Sentinel-2 termal bant içermez. MODIS ve VIIRS pikselleri krater sınırını hassas haritalamak için kabadır. Aday segmentasyon doğrulanmış krater sınırı değildir. Sensörler arası değerler sessizce değiştirilmez veya ortalanmaz.",range:"Gözlem tarih aralığı",records:"katalog kaydı",noData:"Yüklenen manifestte gözlem bulunmuyor.",loading:"Yayımlanmış uydu kayıtları yükleniyor…",error:"Uydu kataloğu yüklenemedi. Ölçümler gösterilmiyor.",sourceNote:"Kaynak ve çözünürlük ayrı gösterilir; katalog kaydı, işlenmiş ürün bulunduğu anlamına gelmez.",year:"Yıl",all:"Tüm yıllar",earlier:"Önceki",later:"Sonraki",compare:"Seçilen yılları karşılaştır",noCompare:"Henüz doğrulanmış yıllar arası krater alanı karşılaştırması yok.",notTemp:"Bu verilerden kraterin veya alevin doğrudan sıcaklığı çıkarılmaz.",layersHint:"Kanıtları ve sınırlamaları incelemek için bir parametre seçin.",legend:"HARİTA LEJANTI · GÖRDÜKLERİNİZ",layerSelected:"SEÇİLİ İZLEME KATMANI",layerMeaning:"Bu katman neyi gösteriyor?",layerSources:"Veri kaynağı/kaynakları",layerAvailability:"Veri durumu",layerCatalogue:"Uydu görüntüleri katalogda listeleniyor, ancak bu konu için işlenmiş analiz haritası henüz yok.",layerProcessed:"Bu konu için işlenmiş veri yayımlandı, ancak haritada otomatik olarak renkli bir katman şeklinde gösterilmiyor.",layerNoSource:"Mevcut katalogda bu konuyla eşleşen bir uydu veri kaynağı yok.",layerNoOverlay:"Önemli: bu konuyu seçmek haritanın renklerini değiştirmez. Haritada uydu fotoğrafı, konum işaretçisi ve varsa deneysel krater çizgileri görünür.",meaningCrater:"Uydu görüntülerinde kraterin kenarı olabilecek şekilleri arar. Bu çizgiler inceleme amaçlı tahminlerdir; ölçülmüş krater alanı değildir.",meaningTemperature:"Yeryüzünün uyduya ne kadar sıcak göründüğünü gösterir. Hava sıcaklığını veya alevlerin sıcaklığını göstermez.",meaningFire:"Uydunun olası aktif yangın algıladığı yerleri işaretler. İşaret, yangının kesin sınırı veya alev sıcaklığı değildir.",meaningVegetation:"Uydu görüntüsünde yüzeyin ne kadar yeşil göründüğünü gösterir. Tek başına bitkilerin sağlıklı olduğunu veya çölleşme yaşandığını kanıtlamaz.",meaningMoisture:"Yansıyan ışıktan yüzeyin göreli olarak ıslak mı kuru mu göründüğünü tahmin eder. Yeraltı suyunu veya toprağın derinlerindeki suyu ölçmez.",meaningReflectance:"Yerin güneş ışığının ne kadarını geri yansıttığını gösterir. Farklı yüzeyler ışığı farklı miktarda yansıtır.",meaningRadar:"Radar sinyalinin ne kadarının uyduya geri döndüğünü gösterir. Nem, yüzey pürüzlülüğü ve bakış açısı bunu değiştirebilir; bu yüzden fark her zaman gerçek arazi değişimi değildir.",meaningCover:"Yüzeyin çıplak toprak, bitki veya binalar gibi neyle kaplı olduğunu sınıflandırır. Tek tarihli harita arazinin nasıl değiştiğini gösteremez.",meaningElevation:"Arazinin yüksekliğini ve şeklini gösterir. Tekrarlanan ölçümler yoksa krater tabanının zamanla nasıl değiştiğini göstermez.",legendReference:"Kraterin konumunu gösteren nokta",legendCandidate:"Tarihli uydu görüntüsünde bulunan olası kenar",legendBasemap:"Arka plandaki uydu fotoğrafı",legendReferenceDesc:"Küçük nokta kraterin konumunu gösterir. Kraterin kenarı değildir.",legendCandidateDesc:"Her kesikli çizgi, belirli bir tarihteki uydu görüntüsünde bulunan olası kenarı gösterir. Gerçek krater kenarı olduğu doğrulanmamıştır.",legendBasemapDesc:"Bu, haritanın arka planındaki uydu fotoğrafıdır; analiz sonucu değildir.",legendNotMapped:"Seçilen konu aşağıdaki verileri açıklar. Harita katmanı ayrıca mevcut değilse haritaya yeni bir renk katmanı eklemez.",legendCandidateNote:"Farklı kesikli renkler, farklı tarihlerdeki görüntülerden bulunan olası sınırları gösterir. Renk; tehlike, sıcaklık veya kraterdeki değişim miktarı anlamına gelmez.",compareHint:"Yukarıdaki dokuz izleme modülünden birini veya birkaçını seçin, ardından iki yılı karşılaştırın. Haritada yalnızca yayımlanmış ve karşılaştırılabilir ürünler gösterilir.",selectedModules:"Seçili modüller:",compareTitle:"YILLAR ARASI DEĞİŞİM ANALİZİ",fromYear:"İlk yıl",toYear:"İkinci yıl",compareNoYears:"Karşılaştırılabilir yıl bulunamadı.",compareSameYear:"Karşılaştırmak için iki farklı yıl seçin.",compareSummary:"{a}: {ca}. {b}: {cb}.",compareProducts:"İşlenmiş ürünler — {pa}; {pb}.",compareCandidate:"Bu yıllar için bulunan deneysel aday sınır sayısı: {n}.",compareUnvalidated:"Bu sınırlar bağımsız doğrulanmamıştır; krater büyümesini veya alan değişimini kanıtlayamaz.",compareNoRaster:"Seçilen yıllar için karşılaştırılabilir işlenmiş raster yayımlanmamıştır. Ölçülmüş değişim hesaplanamaz.",compareNoMetric:"İşlenmiş bazı kayıtlar var; ancak bu yıllar için karşılaştırılabilir ölçüm veya coğrafi değişim katmanı yayımlanmamış.",legendEmpty:"Harita sembollerini ve veri sınırlamalarını görmek için bir parametre seçin."},
 ru:{map:"ПРОСТРАНСТВЕННЫЙ ВИД КРАТЕРА · СПУТНИКОВАЯ КАРТА",mapLocation:"ГАЗОВЫЙ КРАТЕР ДАРВАЗА · АХАЛ, ТУРКМЕНИСТАН",mapCoordinates:"Опорная точка · 40.25258° с. ш., 58.43933° в. д.",mapMarker:"КРАТЕР ДАРВАЗА · МЕСТОПОЛОЖЕНИЕ",mapNorth:"СЕВЕР",mapPending:"Загрузка датированных кандидатных границ…",mapAvailable:"На карте показаны возможные края кратера, найденные на {n} снимках Sentinel-2 за разные даты. Это экспериментальные контуры, а не подтверждённая граница или измеренная площадь кратера.",mapMissing:"Данные о контурах с датами отсутствуют. Точка показывает только местоположение кратера.",eyebrow:"МНОГОСПУТНИКОВАЯ ОБСЕРВАТОРИЯ КРАТЕРА",title:"Эволюция кратера и экологический мониторинг",intro:"Наблюдайте за кратером и его окрестностями по архивам разных спутников. Каждый результат связан с опубликованным наблюдением; отсутствующие измерения не выдумываются.",layers:"ПАРАМЕТРЫ МОНИТОРИНГА",crater:"Возможный край кратера (экспериментально)",temperature:"Температура поверхности",fire:"Обнаружения активного горения",vegetation:"Растительность · NDVI",moisture:"Влажность поверхности",reflectance:"Отражательная способность и альбедо",radar:"Радиолокационное обратное рассеяние",cover:"Земной покров",elevation:"Рельеф и высота",timeline:"ВРЕМЕННАЯ ШКАЛА НАБЛЮДЕНИЙ",sources:"СПУТНИКОВЫЕ ИСТОЧНИКИ",coverage:"Опубликованный охват каталога",none:"Для этого параметра нет опубликованного подтверждённого измерения.",catalogue:"Только записи каталога",processed:"Опубликован обработанный растр",validated:"Независимая проверка завершена",limited:"Ограниченный / дополнительный источник",status:"СТАТУС ДАННЫХ",warning:"Научные ограничения",warningText:"Тепловая точка не является температурой кратера. У Sentinel-2 нет теплового канала. Пиксели MODIS и VIIRS слишком крупные для точного картирования края кратера. Кандидатная сегментация не является подтверждённой границей. Значения разных сенсоров не подменяются и не усредняются скрытно.",range:"Диапазон дат наблюдений",records:"записей каталога",noData:"В загруженном манифесте нет наблюдений.",loading:"Загрузка опубликованных спутниковых записей…",error:"Не удалось загрузить спутниковый каталог. Измерения скрыты.",sourceNote:"Источник и разрешение показаны отдельно; наличие записи каталога не означает наличие обработанного продукта.",year:"Год",all:"Все годы",earlier:"Ранее",later:"Позже",compare:"Сравнить выбранные годы",noCompare:"Подтверждённое сравнение площади кратера по годам пока отсутствует.",notTemp:"По этим данным нельзя определить прямую температуру кратера или пламени.",layersHint:"Выберите параметр, чтобы изучить его доказательства и ограничения.",legend:"ЛЕГЕНДА КАРТЫ · ЧТО ВЫ ВИДИТЕ",layerSelected:"ВЫБРАННЫЙ ПАРАМЕТР МОНИТОРИНГА",layerMeaning:"Что показывает этот слой?",layerSources:"Источник(и) данных",layerAvailability:"Доступность данных",layerCatalogue:"Спутниковые снимки есть в каталоге, но обработанная карта анализа для этой темы пока отсутствует.",layerProcessed:"Для этой темы опубликованы обработанные данные, но они автоматически не отображаются на карте цветным слоем.",layerNoSource:"В текущем каталоге нет подходящего спутникового источника данных для этой темы.",layerNoOverlay:"Важно: выбор этой темы не меняет цвета карты. На карте остаются спутниковый снимок, маркер местоположения и доступные экспериментальные линии кратера.",meaningCrater:"Ищет на спутниковых снимках формы, которые могут быть краем кратера. Эти линии — предположения для изучения, а не измеренная площадь кратера.",meaningTemperature:"Показывает, насколько тёплой поверхность земли выглядит со спутника. Это не температура воздуха или пламени.",meaningFire:"Отмечает места, где спутник обнаружил возможное активное горение. Метка не показывает точную границу огня или температуру пламени.",meaningVegetation:"Показывает, насколько зелёной выглядит поверхность на спутниковом снимке. Само по себе это не доказывает здоровье растений или опустынивание.",meaningMoisture:"По отражённому свету оценивает, выглядит ли поверхность относительно влажной или сухой. Не измеряет грунтовые воды или влагу в глубине почвы.",meaningReflectance:"Показывает, какую часть солнечного света отражает поверхность. Разные поверхности отражают разное количество света.",meaningRadar:"Показывает, какая часть радиолокационного сигнала возвращается к спутнику. На неё влияют влажность, шероховатость и угол обзора, поэтому различие не обязательно означает реальное изменение поверхности.",meaningCover:"Показывает, чем покрыта земля: открытой почвой, растительностью или зданиями. Одна карта за одну дату не показывает изменения.",meaningElevation:"Показывает высоту и форму рельефа. Без повторных измерений нельзя увидеть, как со временем меняется дно кратера.",legendReference:"Маркер местоположения кратера",legendCandidate:"Возможный край по спутниковому снимку с датой",legendBasemap:"Спутниковый снимок на фоне",legendReferenceDesc:"Маленькая точка показывает местоположение кратера, а не его край.",legendCandidateDesc:"Каждая пунктирная линия — возможный край, найденный на спутниковом снимке определённой даты. Это не подтверждённая граница кратера.",legendBasemapDesc:"Это спутниковый снимок на фоне карты, а не результат анализа.",legendNotMapped:"Выбранная тема объясняет данные ниже. Она не добавляет на карту новый цветной слой, если отдельный слой карты не опубликован.",legendCandidateNote:"Разные цвета пунктирных линий обозначают возможные контуры на снимках разных дат. Цвет не показывает опасность, температуру или величину изменения кратера.",compareHint:"Выберите один или несколько из девяти модулей наблюдения выше, затем сравните два года. На карте отображаются только опубликованные сопоставимые продукты.",selectedModules:"Выбранные модули:",compareTitle:"АНАЛИЗ ИЗМЕНЕНИЙ МЕЖДУ ГОДАМИ",fromYear:"Первый год",toYear:"Второй год",compareNoYears:"Нет доступных лет для сравнения.",compareSameYear:"Выберите два разных года.",compareSummary:"{a}: {ca}. {b}: {cb}.",compareProducts:"Обработанные продукты — {pa}; {pb}.",compareCandidate:"Число экспериментальных контуров за эти годы: {n}.",compareUnvalidated:"Эти контуры не прошли независимую проверку и не доказывают рост кратера или изменение его площади.",compareNoRaster:"Для выбранных лет не опубликованы сопоставимые обработанные растры. Измеренное изменение рассчитать нельзя.",compareNoMetric:"Некоторые обработанные записи существуют, но сопоставимый показатель или геопривязанный слой изменений за эти годы не опубликован.",legendEmpty:"Выберите параметр, чтобы увидеть условные обозначения и ограничения данных."}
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
let manifest=null,active="crater",language="en";
const selectedModules=new Set(["crater"]);
let ceChangeGroup=null;
let ceCandidateLayers=[];
const t=k=>(COPY[language]||COPY.en)[k]||COPY.en[k]||k;
function yearOf(v){const d=new Date(v);return Number.isNaN(d.getTime())?null:d.getUTCFullYear()}
function sourceMap(){return new Map((manifest?.sources||[]).map(s=>[s.id,s]))}
function productReady(id){return (manifest?.observations||[]).some(o=>PARAMS.find(p=>p.id===id)?.match(o))}
let ceMap=null,ceCandidateGroup=null;
async function initMap(){
 const root=$("ce-map");
 if(!root)return;
 if(!window.L){root.innerHTML='<p class="ce-map-fallback">Interactive map library unavailable. Spatial measurements are withheld.</p>';return}
 const craterPoint=[40.25258,58.43933];
 ceMap=L.map(root,{scrollWheelZoom:false,zoomControl:true,preferCanvas:true}).setView(craterPoint,17);
 const imagery=L.tileLayer("https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,attribution:"Imagery © Esri, Maxar, Earthstar Geographics"});
 const topo=L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",{maxZoom:17,attribution:"Map data © OpenStreetMap contributors · SRTM | Map style © OpenTopoMap"});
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
 const scenes=manifest?.time_series?.crater_segmentation?.candidate_scenes||[];
 const palette=["#e1bd73","#68b8a2","#a6b6d6","#d58b6a","#c4a1d8","#8eb8d8"];
 const bounds=[];
 ceCandidateGroup=L.featureGroup();
 ceChangeGroup=L.featureGroup();
 // Add the map controls before loading dated GeoJSON candidates. Candidate
 // downloads are optional and may be slow; they must never block map access.
 const overlayName=language==="tm"?"Synag krater araçäkleri":language==="tr"?"Deneysel krater sınırları":language==="ru"?"Экспериментальные границы кратера":"Experimental crater-edge candidates";
 L.control.layers({"Satellite imagery":imagery,"Topographic":topo},{[overlayName]:ceCandidateGroup,"Year comparison layers":ceChangeGroup},{collapsed:true,position:"topright"}).addTo(ceMap);
 let shown=0;
 for(let i=0;i<scenes.length;i++){
  const scene=scenes[i],asset=(scene.assets||[]).find(a=>String(a.href||"").endsWith("candidate-boundaries.geojson"));
  if(!asset)continue;
  try{
   const url=asset.href.startsWith("http")?asset.href:new URL(asset.href,"https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/").href;
   const response=await fetch(url);if(!response.ok)continue;
   const geo=await response.json(),date=String(scene.acquired_at||"").slice(0,10)||"Date unavailable";
   const color=palette[i%palette.length];
   const layer=L.geoJSON(geo,{style:{color,weight:3,opacity:.95,fillColor:color,fillOpacity:.10,dashArray:"7 5"},
    onEachFeature:(feature,featureLayer)=>featureLayer.bindTooltip("Possible crater edge · "+date)});
   if(layer.getLayers().length){
    const label="Possible edge · "+date;
    ceCandidateLayers.push({year:yearOf(date),date,layer});
    ceCandidateGroup.addLayer(layer);
    const b=layer.getBounds();if(b.isValid())bounds.push(b);
    shown++;
   }
  }catch(error){console.warn("Candidate boundary unavailable:",error)}
 }
 if(ceCandidateLayers.length){
  const all=L.latLngBounds(bounds);
  if(all.isValid())ceMap.fitBounds(all.pad(.65),{maxZoom:18});
 }
 ceCandidateGroup.clearLayers();
 $("ce-map-note").textContent=shown?t("mapAvailable").replace("{n}",String(shown)):t("mapMissing");
 drawParameter();
 setTimeout(()=>ceMap.invalidateSize(),120);
}
function render(){
 if(!manifest)return;
 const observations=manifest.observations||[],sources=sourceMap();
 const years=[...new Set(observations.map(o=>yearOf(o.acquired_at)).filter(Boolean))].sort((a,b)=>a-b);
 if(years.length===1&&years[0]>1900)years.unshift(years[0]-1);
 const dates=observations.map(o=>o.acquired_at).filter(v=>v&&!Number.isNaN(Date.parse(v))).sort();
 $("ce-range").textContent=dates.length?new Date(dates[0]).toISOString().slice(0,10)+" — "+new Date(dates[dates.length-1]).toISOString().slice(0,10):t("noData");
 $("ce-total").textContent=observations.length.toLocaleString()+" "+t("records");
 $("ce-year-select").innerHTML='<option value="all">'+t("all")+'</option>'+years.map(y=>'<option value="'+y+'">'+y+'</option>').join("");
 const from=$("ce-from-year"),to=$("ce-to-year");
 if(from&&to){
  const options=years.map(y=>'<option value="'+y+'">'+y+'</option>').join("");
  from.innerHTML=options;to.innerHTML=options;
  if(years.length){from.value=String(years[0]);to.value=String(years[years.length-1]);}
 }
 $("ce-timeline").innerHTML=years.length?years.map(y=>{const n=observations.filter(o=>yearOf(o.acquired_at)===y).length;return '<button type="button" class="ce-year" data-year="'+y+'" aria-label="'+t("year")+' '+y+'"><span>'+y+'</span><i style="--ce-count:'+Math.max(8,Math.round(n/Math.max(1,...years.map(z=>observations.filter(o=>yearOf(o.acquired_at)===z).length))*100))+'%"></i><small>'+n+'</small></button>'}).join(""):'<p>'+t("noData")+'</p>';
 $("ce-sources").innerHTML=(manifest.sources||[]).map(s=>'<article class="ce-source"><strong>'+String(s.name||s.id)+'</strong><span>'+String(s.provider||"Provider not specified")+'</span><small>'+Number(s.scene_count||0).toLocaleString()+' scenes · '+(s.native_resolution_m? s.native_resolution_m+" m":"resolution varies")+'</small><em class="ce-source-status">'+(s.status==="healthy"?"CATALOGUE HEALTHY":"STATUS: "+String(s.status||"UNKNOWN").toUpperCase())+'</em></article>').join("");
 drawParameter();
}

function renderActiveLegend(){
 const root=$("ce-active-legend");if(!root)return;
 const p=PARAMS.find(x=>x.id===active)||PARAMS[0];
 const scenes=manifest?.time_series?.crater_segmentation?.candidate_scenes||[];
 const palette=["#e1bd73","#68b8a2","#a6b6d6","#d58b6a"];
 const candidates=scenes.map((scene,index)=>({scene,index})).filter(x=>(x.scene.assets||[]).some(a=>String(a.href||"").endsWith("candidate-boundaries.geojson")));
 const item=(symbol,title,description)=>'<article class="ce-legend-card"><div class="ce-legend-card-top"><span class="ce-legend-symbol '+symbol+'"></span><strong>'+title+'</strong></div><p>'+description+'</p></article>';
 const cards=item("ce-legend-point",t("legendReference"),t("legendReferenceDesc"))+
  item("ce-legend-basemap",t("legendBasemap"),t("legendBasemapDesc"));
 const dateItems=candidates.map(({scene,index})=>{
  const date=String(scene.acquired_at||"").slice(0,10).replace(/[^0-9-]/g,"")||"—";
  return '<article class="ce-legend-card ce-date-legend-card"><div class="ce-legend-card-top"><span class="ce-legend-symbol ce-legend-outline" style="--ce-legend-color:'+palette[index%palette.length]+'"></span><strong>'+t("legendCandidate")+'</strong></div><p>'+date+'</p></article>';
 }).join("");
 const obs=(manifest?.observations||[]).filter(o=>p.sources.includes(o.source_id));
 const processed=obs.filter(o=>p.match(o)).length>0;
 const sources=p.sources.map(id=>{const src=sourceMap().get(id);return src?'<li><strong>'+sourcesName(id)+'</strong><span>'+String(src.provider||"Provider not specified")+' · '+(src.native_resolution_m?src.native_resolution_m+' m':"resolution varies")+'</span></li>':'<li>'+sourcesName(id)+'</li>'}).join("");
 const meaning=t("meaning"+p.id.charAt(0).toUpperCase()+p.id.slice(1));
 const availability=processed?t("layerProcessed"):(obs.length?t("layerCatalogue"):t("layerNoSource"));
 const selected='<section class="ce-selected-layer"><div class="ce-selected-layer-kicker">'+t("layerSelected")+'</div><h4>'+t(p.key)+'</h4><strong>'+t("layerMeaning")+'</strong><p>'+meaning+'</p><strong>'+t("layerSources")+'</strong><ul>'+(sources||'<li>'+t("layerNoSource")+'</li>')+'</ul><strong>'+t("layerAvailability")+'</strong><p>'+availability+'</p><p class="ce-layer-map-note">'+t("layerNoOverlay")+'</p></section>';
 root.innerHTML='<div class="ce-legend-heading"><strong>'+t("legend")+'</strong><span>'+t(p.key)+'</span></div>'+
  '<p class="ce-legend-intro">'+t("legendCandidateNote")+'</p>'+
  '<div class="ce-legend-cards">'+cards+dateItems+'</div>'+selected+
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
 $("ce-parameter-list").querySelectorAll("[data-param]").forEach(b=>b.setAttribute("aria-pressed",String(selectedModules.has(b.dataset.param))));
 if($("ce-compare-selected-count"))$("ce-compare-selected-count").textContent=String(selectedModules.size);
 const year=$("ce-year-select").value;
 const filtered=relevant.filter(o=>year==="all"||String(yearOf(o.acquired_at))===year);
 $("ce-observation-list").innerHTML=filtered.length?filtered.slice().sort((a,b)=>String(b.acquired_at).localeCompare(String(a.acquired_at))).slice(0,12).map(o=>'<li><span>'+String(o.acquired_at||"Date unavailable").slice(0,10)+'</span><strong>'+String(o.source_id||"Unknown source")+'</strong><small>'+String(o.scene_id||o.id||"Observation")+'</small></li>').join(""):'<li class="ce-no-records">'+t("noData")+'</li>';
 updateYearComparison();
 renderActiveLegend();
}
function syncCandidateMap(){
 if(!ceMap||!ceCandidateGroup)return;
 const from=Number($("ce-from-year")?.value),to=Number($("ce-to-year")?.value);
 const timelineYear=$("ce-year-select")?.value||"all";
 let years=timelineYear==="all"?[from,to].filter(Boolean):[Number(timelineYear)];
 years=[...new Set(years)];
 const selected=selectedModules.has("crater")?ceCandidateLayers.filter(x=>years.includes(x.year)):[];
 ceCandidateGroup.clearLayers();
 selected.forEach(item=>{
  const color=years.length>1?(item.year===years[0]?"#e1bd73":"#68b8a2"):"#e1bd73";
  item.layer.setStyle({color,fillColor:color,weight:3,opacity:.98,fillOpacity:.12,dashArray:"7 5"});
  ceCandidateGroup.addLayer(item.layer);
 });
 if(selected.length&&!ceMap.hasLayer(ceCandidateGroup))ceCandidateGroup.addTo(ceMap);
 if(!selected.length&&ceMap.hasLayer(ceCandidateGroup))ceMap.removeLayer(ceCandidateGroup);
}
function productTypesFor(moduleId){
 return ({temperature:["lst"],vegetation:["ndvi"],moisture:["ndmi","mndwi"],reflectance:["albedo","reflectance"],radar:["vv","vh","backscatter"],fire:["fire","firms"],cover:["landcover"],elevation:["elevation","dem"],crater:[]})[moduleId]||[];
}
function escapeHtml(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function comparisonPreviewBounds(product){
 const center=product.preview_crater_center_wgs84||[58.43933,40.25258];
 const lon=Number(center[0]),lat=Number(center[1]),dLat=1500/111320,dLon=1500/(111320*Math.cos(lat*Math.PI/180));
 return [[lat-dLat,lon-dLon],[lat+dLat,lon+dLon]];
}
function updateYearComparison(){
 const from=$("ce-from-year"),to=$("ce-to-year"),report=$("ce-compare-note"),layerInfo=$("ce-compare-layers");
 if(!from||!to||!report)return;
 const y1=Number(from.value),y2=Number(to.value),products=manifest?.change_products||[];
 if(!y1||!y2){report.textContent=t("compareNoYears");return}
 if(y1===y2){report.textContent=t("compareSameYear");return}
 const selected=[...selectedModules],lines=[],mapItems=[];
 selected.forEach(id=>{
  const p=PARAMS.find(x=>x.id===id);
  if(id==="crater"){
   const candidates=(manifest?.time_series?.crater_segmentation?.candidate_scenes||[]).filter(s=>[y1,y2].includes(yearOf(s.acquired_at)));
   lines.push(t(p?.key||"crater")+": "+candidates.length+" experimental dated outline(s) across the selected years. These are unvalidated and do not establish crater growth.");
   candidates.forEach(s=>mapItems.push({module:id,label:"Experimental crater-edge candidate",date:String(s.acquired_at||"").slice(0,10),source:"Sentinel-2 L2A",resolution:"10 m source imagery; segmentation candidate",crs:"GeoJSON coordinates (WGS84)",status:"Exploratory · not independently validated",href:(s.assets||[]).find(a=>String(a.href||"").endsWith("candidate-boundaries.geojson"))?.href,type:"geojson"}));
   return;
  }
  const types=productTypesFor(id),matches=products.filter(x=>types.includes(String(x.product||"").toLowerCase())&&yearOf(x.before_date)===y1&&yearOf(x.after_date)===y2);
  if(!matches.length){
   const records=(manifest?.observations||[]).filter(o=>p?.sources?.includes(o.source_id)&&[y1,y2].includes(yearOf(o.acquired_at))).length;
   lines.push(t(p?.key||id)+": no published, directly comparable change product for "+y1+" → "+y2+". "+records+" catalogue observation(s) do not substitute for a change raster.");
   return;
  }
  matches.forEach(x=>{
   lines.push(t(p?.key||id)+": "+x.before_date+" → "+x.after_date+"; "+x.spatial_change_summary?.spatial_extent+"; "+x.spatial_change_summary?.units+". Status: "+x.scientific_status+".");
   const href=x.assets?.delta_preview||x.assets?.preview;
   if(href)mapItems.push({module:id,label:x.label||x.product,date:x.before_date+" → "+x.after_date,source:x.pipeline_repository||"Published change product",resolution:(x.resolution_m||"—")+" m",crs:x.crs||"Not specified",status:x.scientific_status||"Status not specified",href,type:"image",product:x});
  });
 });
 if(!selected.length)lines.push("No monitoring modules selected.");
 report.textContent=lines.join("\n");
 if(ceChangeGroup&&ceMap){
  ceChangeGroup.clearLayers();
  mapItems.filter(x=>x.type==="image").forEach(item=>{
   const url=item.href.startsWith("http")?item.href:new URL(item.href,"https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/").href;
   const overlay=L.imageOverlay(url,comparisonPreviewBounds(item.product),{opacity:.78,interactive:true});
   overlay.bindTooltip(escapeHtml(item.label)+" · "+escapeHtml(item.date));
   ceChangeGroup.addLayer(overlay);
  });
  if(mapItems.some(x=>x.type==="image")&&!ceMap.hasLayer(ceChangeGroup))ceChangeGroup.addTo(ceMap);
  if(!mapItems.some(x=>x.type==="image")&&ceMap.hasLayer(ceChangeGroup))ceMap.removeLayer(ceChangeGroup);
 }
 if(layerInfo){
  layerInfo.innerHTML=mapItems.length?mapItems.map(x=>'<article class="ce-layer-evidence"><strong>'+escapeHtml(x.label)+'</strong><span>'+escapeHtml(x.date)+'</span><dl><dt>Source</dt><dd>'+escapeHtml(x.source)+'</dd><dt>Resolution</dt><dd>'+escapeHtml(x.resolution)+'</dd><dt>CRS</dt><dd>'+escapeHtml(x.crs)+'</dd><dt>Status</dt><dd>'+escapeHtml(x.status)+'</dd></dl></article>').join(""):'<p class="ce-no-map-layer">No georeferenced comparison layer is available for the selected modules and years. The basemap remains visible; no synthetic layer is drawn.</p>';
 }
 syncCandidateMap();
}
function sourcesName(id){return sourceMap().get(id)?.name||id}
function setLanguage(next){language=COPY[next]?next:"en";const mapTitle=ROOT.querySelector("[data-ce-copy=\"map\"]");if(mapTitle)mapTitle.textContent=t("map");const mapNote=$("ce-map-note");if(mapNote&&!manifest)mapNote.textContent=t("mapPending");ROOT.querySelectorAll("[data-ce-copy]").forEach(el=>{el.textContent=t(el.dataset.ceCopy)});render()}
async function load(){
 const urls=["./manifest-live.json","https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/manifest.json?download=true","./manifest.json"];
 let lastError;
 for(const url of urls){try{const r=await fetch(url,{cache:"no-store"});if(!r.ok)throw Error("HTTP "+r.status);const data=await r.json();if(!Array.isArray(data.observations)||!Array.isArray(data.sources))throw Error("Manifest schema mismatch");manifest=data;render();ROOT.dataset.status="loaded";initMap();return}catch(e){lastError=e}}
 ROOT.dataset.status="error";$("ce-loading").textContent=t("error");console.warn("Crater evolution catalogue unavailable",lastError);
}
ROOT.querySelectorAll("[data-param]").forEach(b=>b.addEventListener("click",()=>{const id=b.dataset.param;if(selectedModules.has(id))selectedModules.delete(id);else selectedModules.add(id);active=id;drawParameter()}));
$("ce-year-select")?.addEventListener("change",drawParameter);
$("ce-from-year")?.addEventListener("change",updateYearComparison);
$("ce-to-year")?.addEventListener("change",updateYearComparison);
$("ce-timeline")?.addEventListener("click",e=>{const b=e.target.closest("[data-year]");if(!b)return;$("ce-year-select").value=b.dataset.year;drawParameter()});
document.addEventListener("darvaza-language-change",e=>setLanguage(e.detail?.language||document.documentElement.dataset.language||"en"));
setLanguage(document.documentElement.dataset.language||"en");
$("ce-loading").textContent=t("loading");
load();
})();