(() => {
  "use strict";
  const translations = {
    "Darvaza Watch — Environmental Observatory":"Darwaza Watch — Daşky gurşaw obserwatoriýasy",
    "OBSERVATORY":"OBSERWATORIÝA",
    "HOW TO USE THIS EXPLORER":"BU GÖZLEŞDIRIJIDEN NÄDIP PEÝDALANMALY",
    "Layer type":"Gatlagyň görnüşi",
    "Source attribution":"Çeşmä salgylanma",
    "Limitations":"Çäklendirmeler",
    "Licence":"Ygtyýarnama",
    "Temporal coverage":"Wagt aralygy",
    "Spatial resolution":"Giňişlik çözgüdi",
    "Provider":"Maglumat üpjün ediji",
    "Evidence, method & limitations":"Subutnamalar, usul we çäklendirmeler",
    "Data source & limitations":"Maglumat çeşmesi we çäklendirmeler",
    "4-STOP JUDGE TOUR":"KAZYÝLER ÜÇIN 4 ÄDIMLI GÖRKEZILIŞ",
    "See what the project can actually show":"Taslamanyň hakykatda nämäni görkezip bilýändigini görüň",
    "Four short demonstrations using published maps and interactive tools. Each one explains what the evidence means—and what it does not prove.":"Çap edilen kartalar we interaktiw gurallar bilen dört gysga görkeziliş. Her ädim maglumatlaryň nämäni aňladýandygyny we nämäni subut etmeýändigini düşündirýär.",
    "Where is mapped water?":"Kartada suw ulgamlary nirede görkezilýär?",
    "Explore mapped rivers and canals":"Kartalaşdyrylan derýalary we kanallary öwreniň",
    "How does climate differ?":"Şäherleriň klimaty nähili tapawutlanýar?",
    "Compare five city climate series":"Bäş şäheriň klimat maglumatlaryny deňeşdiriň",
    "Line patterns distinguish cities; all use one shared temperature scale.":"Çyzyklaryň görnüşleri şäherleri tapawutlandyrýar; hemmesi birmeňzeş temperatura ölçegini ulanýar.",
    "Five city series":"Bäş şäheriň maglumat hatary",
    "Total precipitation":"Jemi ygalyň mukdary",
    "Annual daily mean":"Gündelik ortaça ýyllyk baha",
    "Shared vertical scale: ":"Umumy dik ölçeg: ",
    "Monthly mean 2 m air temperature":"2 metr beýiklikdäki howanyň aýlyk ortaça temperaturasy",
    "Compare all five cities":"Bäş şäheriň hemmesini deňeşdir",
    "What does the land look like?":"Ýeriň relýefi nähili görünýär?",
    "Rotate the sampled 3D terrain":"Nusgalanan 3D relýefi aýlaň",
    "What do satellites see at Darvaza?":"Hemralar Derwezede nämäni görýär?",
    "Open the crater observation analysis":"Krater boýunça hemra gözegçilik seljermesini açyň",
    "1. Choose one of the 12 topics below.":"1. Aşakdaky 12 mowzugyň birini saýlaň.",
    "2. Press its action button to open the map layer or interactive tool.":"2. Kartanyň gatlagyny ýa-da interaktiw guraly açmak üçin degişli düwmä basyň.",
    "3. Read the short explanation and source note. “Preview” means the data is useful for exploration but is not a completed scientific measurement.":"3. Gysga düşündirişi we maglumat çeşmesini okaň. “Deslapky görnüş” maglumatlaryň öwrenmek üçin peýdalydygyny, ýöne doly ylmy ölçeg däldigini aňladýar.",
    "Choose a topic":"Mowzugy saýlaň",
    "12 simple geography topics about Turkmenistan.":"Türkmenistan barada 12 sany düşnükli geografik mowzuk.",
    "Press the action button":"Hereket düwmesine basyň",
    "Open a map layer, compare dates or build the 3D terrain.":"Karta gatlagyny açyň, seneleri deňeşdiriň ýa-da 3D ýer modelini dörediň.",
    "Understand the result":"Netijä düşüniň",
    "Every topic explains what the data can and cannot tell us.":"Her mowzuk maglumatlaryň nämäni görkezýändigini we nämäni görkezip bilmeýändigini düşündirýär.",
    "No mapping experience is needed: choose a topic, press its button and follow the simple explanation.":"Karta bilen işlemek tejribesi gerek däl: mowzugy saýlaň, düwmä basyň we ýönekeý düşündirişi okaň.",
    "Data source & limitations":"Maglumat çeşmesi we çäklendirmeler",
    "SHOW TERRAIN":"ÝER RELÝEFINI GÖRKEZ",
    "VIEW VEGETATION":"ÖSÜMLIKLERI GÖR",
    "SHOW WATER NETWORK":"SUW TORUNY GÖRKEZ",
    "VIEW WATER":"SUW MAGLUMATLARYNY GÖR",
    "SHOW LAND COVER":"ÝER ÖRTÜGNI GÖRKEZ",
    "SHOW FAULTS":"JAÝRYKLARY GÖRKEZ",
    "Macrostrat integrated geology":"Makrostratyň birleşdirilen geologiýasy",
    "Macrostrat · global geologic map · CC BY 4.0":"Macrostrat · dünýä geologiýa kartasy · CC BY 4.0",
    "WHYMAP groundwater resources":"WHYMAP ýerasty suw baýlyklary",
    "BGR / UNESCO · global hydrogeology":"BGR / ÝUNESKO · dünýä gidrogeologiýasy",
    "BUILD 3D MODEL":"3D MODELI DÖRET",
    "VIEW CASPIAN COAST":"HAZAR DEŇZINIŇ KENARYNY GÖR",
    "LOAD CITY CLIMATE":"ŞÄHERIŇ HOWA MAGLUMATLARYNY ÝÜKLE",
    "COMPARE TWO DATES":"IKI SENÄNI DEŇEŞDIR",
    "SHOW SURFACE TEMPERATURE":"ÝERÜSTI TEMPERATURANY GÖRKEZ",
    "OPEN DARVAZA ANALYSIS":"DERWEZE SELJERMESINI AÇ",
    "LIVE MAP LAYER":"IŞJEŇ KARTA GATLAGY",
    "PREVIEW · MORE DATA NEEDED":"DESLAPKY GÖRNÜŞ · GOŞMAÇA MAGLUMAT GEREK",
    "DATASET LINKED":"MAGLUMAT TOPLUMY BAGLANYLDY",
    "INCOMPLETE · REFERENCE ONLY":"DOLY DÄL · DIŇE SALGY ÜÇIN",
    "NOT YET AVAILABLE":"ENTEK ELÝETERLI DÄL",
    "A shaded relief map helps you recognise mountains, plateaus and plains across Turkmenistan.":"Kölegeli relýef kartasy Türkmenistanyň daglaryny, tekizliklerini we belentliklerini tanamaga kömek edýär.",
    "This map shows how green or sparse vegetation appears from space. A single image does not prove that land is becoming desert.":"Bu karta ösümlikleriň hemradan nähili görünýändigini görkezýär. Ýekeje surat ýerleriň çölleşýändigini subut etmeýär.",
    "Follow the country's mapped rivers and irrigation canals. These are map records, not live water-flow measurements.":"Ýurtda kartalaşdyrylan derýalary we suwaryş kanallaryny yzarlaň. Bular karta ýazgylarydyr, häzirki suw akymynyň ölçegleri däldir.",
    "See where surface water has been observed. The satellite data shown here cannot directly measure the depth of local groundwater wells.":"Ýerüsti suwlaryň nirede hasaba alnandygyny görüň. Bu hemra maglumatlary ýerli guýulardaky ýerasty suwuň çuňlugyny gönüden-göni ölçäp bilmeýär.",
    "The map classifies land such as cropland, built-up areas, water and bare ground. It is a 2021 reference map, not a live land survey.":"Karta ekin meýdanlary, şäherleşen ýerler, suw we açyk toprak ýaly ýer örtügini toparlara bölýär. Bu 2021-nji ýylyň salgylanma kartasydyr, häzirki ýer ölçegi däldir.",
    "This layer highlights faults recorded in a global database. It is not a complete geological map and does not show every rock type.":"Bu gatlak dünýä maglumatlar toplumynda hasaba alnan jaýryklary görkezýär. Ol doly geologik karta däldir we ähli dag jynslaryny görkezmeýär.",
    "Explore a sampled 3D view of the country's high and low areas. It is a national overview, not a detailed engineering model.":"Ýurdun belent we pes ýerleriniň nusgalyk 3D görnüşini öwreniň. Bu umumy milli görnüşdir, jikme-jik inženerçilik modeli däldir.",
    "Explore water along Turkmenistan's Caspian coast. A measured shoreline-retreat result has not yet been published.":"Türkmenistanyň Hazar kenaryndaky suw meýdanlaryny öwreniň. Kenaryň yza çekilişi barada ölçenen netije entek çap edilmedi.",
    "Compare recent daily conditions and 1991–2020 reference climate normals for five cities. These are reanalysis estimates, not readings from local weather stations.":"Bäş şäheriň soňky gündelik şertlerini we 1991–2020 salgylanma klimat kadalaryny deňeşdiriň. Bular gaýtadan seljeriş bahalarydyr, ýerli meteorologiýa stansiýalarynyň ölçegleri däldir.",
    "Look at two satellite dates side by side. This helps you spot visual differences but does not calculate a verified amount of environmental change.":"Iki senedäki hemra suratlaryny gapdalyndan deňeşdiriň. Bu wizual tapawutlary görmäge kömek edýär, ýöne daşky gurşawyň üýtgemeginiň tassyklanan mukdaryny hasaplamaýar.",
    "This shows how warm the land surface appears to satellites. It is not air temperature and not the temperature of the Darvaza fire.":"Bu ýer üstüniň hemra üçin nähili ýyly görünýändigini görkezýär. Bu howanyň temperaturasy hem-de Derweze oduň temperaturasy däldir.",
    "The original project tracks satellite observations around the crater. Some mapped boundaries are experimental and have not yet been independently verified.":"Asyl taslama krateriň töweregindäki hemra gözegçiliklerini yzarlaýar. Käbir kartalaşdyrylan araçäkler synag häsiýetlidir we garaşsyz tassyklanmady.",
    "Overview":"Baş sahypa",
    "Observations":"Gözegçilikler",
    "Map & area":"Karta we sebit",
    "Data sources":"Maglumat çeşmeleri",
    "Analysis":"Seljeriş",
    "Methodology":"Usulyýet",
    "Design lab":"Taslama studiýasy",
    "PUBLIC DATA VIEW":"AÇYK MAGLUMATLAR",
    "Independent environmental monitoring":"Daşky gurşawa garaşsyz gözegçilik",
    "Darvaza, Turkmenistan":"Derweze, Türkmenistan",
    "Pipeline repository":"Maglumat akymy ammary",
    "03 / DATA":"03 / MAGLUMAT",
    "05 / ANALYSIS":"05 / SELJERİŞ",
    "04 / SOURCES":"04 / ÇEŞMELER",
    "10 / RESOURCES":"10 / ÇEŞMELER",
    "01 / MAP":"01 / KARTA",
    "02 / FEED":"02 / AKYM",
    "DATA FEED":"MAGLUMAT AKYMY",
    "IN PREPARATION":"TAÝÝARLANYLÝAR",
    "DATA CATALOGUE CONNECTED":"MAGLUMAT KATALOGY BIRIKDIRILDI",
    "TURKMENISTAN · INTERACTIVE":"TÜRKMENISTAN · INTERAKTIW",
    "BASEMAP READY · DATA CATALOGUE PENDING":"BAZALAÝYN KARTA TAÝÝAR · MAGLUMAT KATALOGY GARAŞYLÝAR",
    "MAP LIBRARY UNAVAILABLE":"KARTA KITAPHANASY ELÝETERLI DÄL",
    "BASEMAP ATTRIBUTION LOADING":"KARTA ÇEŞMESI ÝÜKLENÝÄR",
    "BASEMAP © ESRI · CRATER MARKER FROM EXISTING AOI":"BAZALAÝYN KARTA © ESRI · KRATER BELGISI BAR BOLAN GÖZEGÇILIK SEBITINDEN",

    "SNAPSHOT":"MAGLUMAT ÝAZGYSY",
    "ENVIRONMENTAL INTELLIGENCE":"DAŞKY GURŞAW BARADAKY MAGLUMAT",
    "Environmental Watch":"Daşky gurşawa gözegçilik",
    "A satellite-based view of environmental change around the Darvaza gas crater in the Karakum Desert.":"Garagum çölündäki Derweze gaz krateriniň töwereginde daşky gurşawyň üýtgemegine hemra arkaly gözegçilik.",
    "TURKMENISTAN":"TÜRKMENISTAN",
    "CATALOGUE OBSERVATIONS":"KATALOG GÖZEGÇILIKLERI",
    "Loading the latest published manifest…":"Iň soňky çap edilen maglumat sanawy ýüklenýär…",
    "PROCESSED SCENES":"IŞLENEN SURATLAR",
    "Landsat scenes with published raster processing":"Raster görnüşinde işlenen we çap edilen Landsat suratlary",
    "PUBLISHED RASTER ASSETS":"ÇAP EDILEN RASTER FAÝLLARY",
    "PNG previews and Cloud Optimized GeoTIFFs":"PNG deslapky görnüşleri we Cloud Optimized GeoTIFF faýllary",
    "ACTIVE DATA SOURCES":"IŞJEŇ MAGLUMAT ÇEŞMELERI",
    "Sources with catalogue observations":"Katalogda gözegçilik ýazgylary bolan çeşmeler",
    "PIPELINE RUNS":"MAGLUMAT AKYMYNYŇ IŞLEÝŞI",
    "Successful published pipeline runs":"Üstünlikli tamamlanan we çap edilen işler",
    "GEOGRAPHIC CONTEXT":"GEOGRAFIK KONTEKST",
    "Area of interest":"Gözegçilik edilýän sebit",
    "INITIALISING EARTH VIEW…":"ÝER ŞARYNYŇ GÖRNÜŞI TAÝÝARLANÝAR…",
    "DARVAZA GAS CRATER":"DERWEZE GAZ KRATERI",
    "WGS84 · 40.252 / 58.439 · VIEW LOCKED":"WGS84 · 40.252 / 58.439 · GÖRNÜŞ BERKIDILDI",
    "OBSERVATION RECORD":"GÖZEGÇILIK ÝAZGYSY",
    "Latest activity":"Soňky hereketler",
    "Data feed not connected":"Maglumat akymy birikdirilmedi",
    "The dashboard will populate when the pipeline publishes manifest.json to this repository.":"Maglumat akymy manifest.json faýlyny şu ammara çap edenden soň dolandyryş paneli maglumatlar bilen doldurylar.",
    "View observation catalogue":"Gözegçilik katalogyny gör",
    "SATELLITE CATALOGUE":"HEMRA KATALOGY",
    "Observation catalogue":"Gözegçilik katalogy",
    "Search and filter the published scene metadata. Catalogue records are not processed imagery.":"Çap edilen surat maglumatlaryny gözläň we süzüň. Katalog ýazgylary işlenen suratlaryň özi däldir.",
    "Search scene ID or satellite…":"Surat ID-sini ýa-da hemrany gözläň…",
    "All sources":"Ähli çeşmeler",
    "Any cloud cover":"Islendik bulutlylyk",
    "ACQUISITION":"ALNAN SENESI",
    "SOURCE":"ÇEŞME",
    "SCENE ID":"SURAT ID-SI",
    "CLOUD":"BULUTLYLYK",
    "RESOLUTION":"GIŇELIK",
    "STATUS":"ÝAGDAÝ",
    "No published observation records yet.":"Entek çap edilen gözegçilik ýazgylary ýok.",
    "RECORDS":"ÝAZGY",
    "PAGE":"SAHYPA",
    "Times shown in UTC":"Wagt UTC boýunça görkezilýär",
    "CHANGE DETECTION WORKSPACE":"ÜÝTGEŞMELERI ANYKLAÝYŞ IŞ MEÝDANY",
    "Environmental analysis":"Daşky gurşaw seljermesi",
    "Catalogue discovery is complete. Exploratory optical-index and land-surface-temperature rasters are published below; crater segmentation, temporal change and independent validation remain in progress.":"Katalog gözlegi tamamlandy. Spektral indeksleriň we ýeriň üst temperaturasynyň synag rasterleri aşakda çap edildi; krateri segmentlere bölmek, wagt boýunça üýtgeşmeleri we garaşsyz tassyklamany ýerine ýetirmek dowam edýär.",
    "CATALOGUE AVAILABLE · VALIDATION IN PROGRESS":"KATALOG ELÝETERLI · TASSYKLAMA DOWAM EDÝÄR",
    "Exploratory Landsat raster products are linked below. They are not independently validated environmental measurements.":"Synag maksatly Landsat raster önümleri aşakda görkezilýär. Olar garaşsyz tassyklanan daşky gurşaw ölçegleri däldir.",
    "HISTORICAL IMAGE COMPARISON":"TARYHY SURATLARY DEŇEŞDIRME",
    "Before / after explorer":"Öň / soň deňeşdirijisi",
    "Co-registered Landsat observations on a shared 30 m grid. Drag the divider to compare dates; use the difference layer for continuous index change.":"Birmeňzeş 30 m toruna gabat getirilen Landsat gözegçilikleri. Seneleri deňeşdirmek üçin bölüjini süýşüriň; indeks üýtgemesini görmek üçin tapawut gatlagyny ulanyň.",
    "DATE-PAIR VIEW":"SENELERIŇ JÜBÜT GÖRNÜŞI",
    "Waiting for published date-pair products":"Seneleri deňeşdirýän önümleriň çap edilmegine garaşylýar",
    "Individual scene rasters are available. This comparison viewer will populate when the pipeline publishes co-registered before/after products with shared valid-pixel coverage.":"Aýratyn suratlaryň rasterleri elýeterlidir. Maglumat akymy deňeşdirilen öňki/soňky önümleri we umumy ygtybarly piksel örtügini çap edeninde bu deňeşdiriji görkeziji maglumatlar bilen doldurylar.",
    "DATE PAIR":"SENELERIŇ JÜBÜTI",
    "SHOW DIFFERENCE":"TAPAWUDY GÖRKEZ",
    "HIDE DIFFERENCE":"TAPAWUDY GIZLE",
    "MOVE COMPARISON DIVIDER":"DEŇEŞDIRME BÖLÜJISINI SÜÝŞÜR",
    "BEFORE":"ÖŇ",
    "AFTER":"SOŇ",
    "Difference = later observation − earlier observation. This is an exploratory spectral screening layer, not proof of crater growth or a validated physical measurement.":"Tapawut = soňky gözegçilik − öňki gözegçilik. Bu spektral seljeriş üçin synag gatlagydyr; krateriň ulalandygyny subut etmeýär we tassyklanan fiziki ölçeg däldir.",
    "THERMAL ACTIVITY":"ÝYLYLYK IŞJEŇLIGI",
    "Loading published ST_B10 products":"Çap edilen ST_B10 önümleri ýüklenýär",
    "Reading the latest Landsat surface-temperature previews and COGs from the live manifest.":"Işjeň maglumat sanawyndan iň soňky Landsat ýerüsti temperatura deslapky görnüşleri we COG faýllary okalýar.",
    "LANDSAT ST_B10 · LAND-SURFACE TEMPERATURE · 30 M":"LANDSAT ST_B10 · ÝERÜSTI TEMPERATURA · 30 M",
    "CRATER FOOTPRINT":"KRATERIŇ MEÝDANY",
    "Footprint assessment not published":"Krater meýdanynyň bahalandyrmasy çap edilmedi",
    "A defensible boundary requires a dedicated high-resolution segmentation and uncertainty assessment. No area is inferred from coarse Landsat pixels.":"Ygtybarly araçäk üçin ýokary çözgütli aýratyn segmentasiýa we näbellilik bahalandyrmasy zerurdyr. Pes çözgütli Landsat piksellerinden meýdan kesgitlenmeýär.",
    "SENTINEL-2 · 10 M CANDIDATE INPUT · SEGMENTATION NOT VALIDATED":"SENTINEL-2 · 10 M BAŞLANGYÇ MAGLUMAT · SEGMENTASIÝA TASSYKLANYLMADY",
    "SURFACE CHANGE":"ÝERÜSTI ÜÝTGEŞME",
    "Loading co-registered comparisons":"Deňeşdirilen suratlar ýüklenýär",
    "Reading published before/after products and shared-valid-pixel coverage.":"Çap edilen öňki/soňky önümler we umumy ygtybarly piksel örtügi okalýar.",
    "LANDSAT · CO-REGISTERED 30 M DATE-PAIR SCREENING":"LANDSAT · DEŇEŞDIRILEN 30 M SENELER JÜBÜTI",
    "Loading published raster products":"Çap edilen raster önümleri ýüklenýär",
    "Exploratory raster previews will appear here when available in the public manifest.":"Jemgyýetçilik maglumat sanawynda elýeterli bolan synag rasterleriniň deslapky görnüşleri şu ýerde görkeziler.",
    "DATA INFRASTRUCTURE":"MAGLUMAT INFRASTRUKTURASY",
    "Source network":"Çeşmeler ulgamy",
    "Catalogue connectivity and raster-processing readiness are reported separately; catalogue access does not mean imagery has been analysed.":"Katalogyň elýeterliligi we raster işlenişiniň taýýarlygy aýratyn görkezilýär; kataloga girmegiň özi suratlaryň seljerilendigini aňlatmaýar.",
    "Source status will appear after the first manifest is published.":"Ilkinji maglumat sanawy çap edilenden soň çeşmeleriň ýagdaýy görkeziler.",
    "SCIENTIFIC INTEGRITY":"YLMy DOGRUÇYLLYK",
    "Discovery is not analysis.":"Tapmak seljermek däldir.",
    "Satellite catalogue records identify available scenes. They do not establish environmental change. Processing, cloud and shadow screening, co-registration, uncertainty estimation and independent validation are required before publishing change metrics.":"Hemra katalogynyň ýazgylary elýeterli suratlary görkezýär. Olar daşky gurşawyň üýtgändigini subut etmeýär. Üýtgeşme görkezijilerini çap etmezden öň işlemek, bulut we kölege barlagy, suratlary deňeşdirmek, näbelliligi bahalandyrmak we garaşsyz tassyklama zerurdyr.",
    "Read pipeline methodology":"Maglumat akymynyň usulyýetini oka",
    "THERMAL DATA LIMITATION":"ÝYLYLYK MAGLUMATLARYNYŇ ÇÄKLENDIRMESI",
    "Hotspot detections are not crater temperature.":"Ýyly nokatlaryň anyklanmagy krateriň temperaturasyny görkezmeýär.",
    "FIRMS VIIRS and MODIS records are point detections at coarse spatial resolution. They must not be interpreted as calibrated crater-temperature measurements.":"FIRMS VIIRS we MODIS ýazgylary pes giňişlik çözgüdindäki nokatlaýyn anyklamalardyr. Olary krater temperaturasynyň kalibrlenen ölçegleri hökmünde düşündirmek bolmaz.",
    "PROJECT WORKSPACE":"TASLAMA IŞ MEÝDANY",
    "Design lab & project resources":"Taslama studiýasy we taslama çeşmeleri",
    "Explore the visual system, collaborative planning board and presentation behind Darvaza Watch.":"Darwaza Watch taslamasynyň wizual ulgamyny, bilelikdäki meýilnama tagtasyny we tanyşdyrylyşyny öwreniň.",
    "VISUAL DESIGN":"WIZUAL DIZAÝN",
    "Canva design":"Canva dizaýny",
    "Visual concept and presentation-ready design materials for the observatory.":"Obserwatoriýanyň wizual konsepsiýasy we tanyşdyrylyşa taýýar dizaýn materiallary.",
    "Open Canva":"Canva-ny aç",
    "COLLABORATIVE WORKSPACE":"BILELIKDÄKI IŞ MEÝDANY",
    "Miro design board":"Miro dizaýn tagtasy",
    "The design lab with interface structure, visual rules and scientific-integrity notes.":"Interfeýs gurluşy, wizual düzgünler we ylmy dogruçyllyk bellikleri bolan dizaýn studiýasy.",
    "Open Miro":"Miro-ny aç",
    "DESIGN SYSTEM DECK":"DIZAÝN ULGAMYNYŇ TANYŞDYRYLYŞY",
    "Gamma presentation":"Gamma tanyşdyrylyşy",
    "The Darvaza Watch visual design system, including its palette and interface direction.":"Darwaza Watch taslamasynyň reňk palitrasyny we interfeýs ugruny öz içine alýan wizual dizaýn ulgamy.",
    "Open Gamma":"Gamma-ny aç",
    "These are companion design resources. The live observatory and its satellite data remain in this website.":"Bular goşmaça dizaýn çeşmeleridir. Işjeň obserwatoriýa we onuň hemra maglumatlary şu web sahypasynda ýerleşýär.",
    "OPEN DATA · REPRODUCIBLE METHODS · TURKMENISTAN":"AÇYK MAGLUMATLAR · GAÝTALAP BOLÝAN USULLAR · TÜRKMENISTAN",
    "SOURCE CODE":"ÇEŞME KODY",
    "Satellite imagery centred on the Darvaza gas crater":"Derweze gaz krateriniň merkezindäki hemra suraty",
    "3D Earth context view focused on Darvaza":"Darwaza gönükdirilen 3D Ýer şary görnüşi",
    "Darvaza gas crater burning at night, photographed in 2018":"2018-nji ýylda düşürilen, gijesine ýanýan Darwaza gaz krateri",
    "Satellite map library unavailable · see crater photo below":"Hemra kartasynyň kitaphanasy elýeterli däl · aşakdaky krater suratyna serediň",
    "3D Earth unavailable · satellite view active":"3D Ýer şary elýeterli däl · hemra görnüşi işjeň",
    "Satellite layers unavailable · open map fallback":"Hemra gatlaklary elýeterli däl · adaty karta ulanylýar",
    "Sentinel-2 cloudless mosaic · fallback":"Sentinel-2 bulutsyz mozaikasy · ätiýaçlyk görnüş",
    "DARVAZA · SATELLITE VIEW":"DERWEZE · HEMRA GÖRNÜŞI",
    "3D EARTH · LOCKED TO DARVAZA":"3D ÝER ŞARY · DARWAZA BERKIDILDI",
    "CRATER REFERENCE · FIELD PHOTOGRAPH · 2018":"KRATER SALGY SURATY · MEÝDAN SURATY · 2018",
    "OPEN COG":"COG FAÝLYNY AÇ",
    "EXPLORATORY":"SYNAG",
    "No processed raster products published":"Işlenen raster önümleri çap edilmedi",
    "Catalogue records are available, but no matching optical-index or land-surface-temperature rasters are linked to the public manifest yet.":"Katalog ýazgylary elýeterli, ýöne degişli spektral indeks ýa-da ýerüsti temperatura rasterleri entek jemgyýetçilik maglumat sanawyna birikdirilmedi.",
    "CATALOGUE AVAILABLE · NO RASTER PRODUCTS PUBLISHED":"KATALOG ELÝETERLI · RASTER ÖNÜMLERI ÇAP EDILMEDI",
    "Scene metadata is available. No published raster products are currently linked to this website.":"Suratlaryň metamaglumatlary elýeterli. Häzirki wagtda bu web sahypasyna çap edilen raster önümleri birikdirilmedi.",
    "EXPLORATORY RASTERS PUBLISHED · VALIDATION PENDING":"SYNAG RASTERLERI ÇAP EDILDI · TASSYKLAMA GARAŞÝAR",
    "Landsat scenes have optical-index and/or land-surface-temperature products. They are exploratory and not validated crater measurements.":"Landsat suratlarynda spektral indeks we/ýa-da ýerüsti temperatura önümleri bar. Bular synag maglumatlarydyr, krateriň tassyklanan ölçegleri däldir.",
    "PROCESSED SCENES":"IŞLENEN SURATLAR",
    "LANDSAT C2 L2 · OPTICAL + THERMAL":"LANDSAT C2 L2 · OPTIKI + ÝYLYLYK",
    "OPTICAL VALID:":"OPTIKI MAGLUMAT BARLAGY:",
    "THERMAL VALID:":"ÝYLYLYK MAGLUMAT BARLAGY:",
    "NDVI and NDMI describe spectral vegetation/moisture context; MNDWI is a water index. Landsat ST_B10 is land-surface temperature, not flame or crater-core temperature. None of these products alone establishes crater-boundary change.":"NDVI we NDMI ösümlik örtüginiň/çyglylygyň spektral ýagdaýyny görkezýär; MNDWI suw indeksidir. Landsat ST_B10 ýeriň üst temperaturasydyr, alawyň ýa-da krater merkeziniň temperaturasy däldir. Bu önümleriň hiç biri ýeke özi krater araçäginiň üýtgändigini subut etmeýär.",
    "NO VALID PIXELS":"ÝARAMLY PIKSELLER ÝOK",
    "NORTH":"DEMIRGAZYK",
    "EAST":"GÜNDOGAR",
    "SOUTH":"GÜNORTA",
    "WEST":"GÜNBATAR",
    "MEDIAN":"ORTAÇA MEDIANA",
    "SURFACE CHANGE BY DIRECTION · 3 KM × 3 KM CRATER-CENTRED WINDOW":"UGURLAR BOÝUNÇA ÝERÜSTI ÜÝTGEŞME · KRATER MERKEZLI 3 KM × 3 KM MEÝDAN",
    "Positive/negative areas count pixels with signed index or temperature differences. They do not measure crater-rim movement. A reliable expansion direction requires validated boundaries for both dates.":"Oňyn/otrisatel meýdanlar indeks ýa-da temperatura tapawudy bolan pikselleri sanaýar. Olar krateriň gyrasynyň hereketini ölçemeýär. Giňelme ugruny ygtybarly kesgitlemek üçin iki senäniň hem araçäkleri tassyklanmaly.",
    "SCIENTIFIC VALIDATION REGISTER":"YLMY TASSYKLAMA SANAWY",
    "PRODUCT FAMILIES":"ÖNÜM TOPARLARY",
    "product families still require independent reference evidence. Automated tests and raster QA are not independent scientific validation.":"önüm topary henizem garaşsyz salgylanma subutnamasyny talap edýär. Awtomatiki synaglar we raster hil barlagy garaşsyz ylmy tassyklama däldir.",
    "No ST_B10 raster linked":"ST_B10 rasteri birikdirilmedi",
    "The live manifest has no processed Landsat land-surface-temperature preview. This is a data-publication status, not a zero-temperature reading.":"Işjeň maglumat sanawynda işlenen Landsat ýerüsti temperatura deslapky görnüşi ýok. Bu maglumat çap edilişiniň ýagdaýydyr, temperatura nola deň diýmek däldir.",
    "SCENES WITH ST_B10":"ST_B10 MAGLUMATLY SURATLAR",
    "land-surface temperature":"ýerüsti temperatura",
    "Numeric temperature summary pending next raster processing run":"Sanly temperatura jemlemesi indiki raster işlenişine garaşýar",
    "valid pixels":"ýaramly piksel",
    "Values summarize valid 30 m land-surface-temperature pixels across the Darvaza area of interest. They are not flame or crater-core temperatures; overpass time, clouds, atmosphere and mixed pixels affect interpretation.":"Bu bahalar Darwaza gözegçilik zolagyndaky ýaramly 30 m ýerüsti temperatura piksellerini jemleýär. Olar alawyň ýa-da krater merkeziniň temperaturasy däldir; hemranyň geçiş wagty, bulutlar, atmosfera we garyşyk pikseller düşündirişe täsir edýär.",
    "SCENES SEGMENTED":"SEGMENTLERE BÖLEN SURATLAR",
    "exploratory candidate polygons":"synag maksatly dalaşgär poligonlar",
    "NOT AN INDEPENDENTLY VERIFIED CRATER RIM":"GARAŞSYZ TASSYKLANYLAN KRATER GYRASY DÄL",
    "These are algorithmic candidates, not a confirmed crater boundary.":"Bular algoritm arkaly alnan dalaşgär araçäklerdir, tassyklanan krater araçägi däldir.",
    "AREA SENSITIVITY":"MEÝDANYŇ DUÝGURLYLYGY",
    "Median candidate":"Dalaşgärleriň medianasy",
    "variants":"görnüş",
    "AREA WITHHELD":"MEÝDAN GÖRKEZILMEDI",
    "Candidate areas vary too widely across threshold variants; no area summary is published.":"Çäk görnüşleriniň arasynda dalaşgär meýdanlary örän tapawutlanýar; meýdan jemlemesi çap edilmeýär.",
    "Clear-pixel coverage is too low for an exploratory area summary.":"Arassa piksel örtügi synag meýdan jemlemesi üçin örän pes.",
    "Independent reference comparison completed; pre-registered metric thresholds met. Expert review and reference provenance remain essential.":"Garaşsyz salgylanma deňeşdirmesi tamamlandy; öňünden bellenen ölçeg çäkleri ýerine ýetirildi. Hünärmen seljermesi we salgylanmanyň gelip çykyşy henizem zerurdyr.",
    "Independent reference comparison completed; one or more operational thresholds were not met.":"Garaşsyz salgylanma deňeşdirmesi tamamlandy; bir ýa-da birnäçe iş ölçeg çägi ýerine ýetirilmedi.",
    "Independent reference polygon and two-person annotation review are still missing. No validated boundary or true crater area is published.":"Garaşsyz salgylanma poligony we iki hünärmeniň belliklerine syn henizem ýok. Tassyklanan araçäk ýa-da hakyky krater meýdany çap edilmeýär.",
    "OPEN CANDIDATE BOUNDARIES GEOJSON":"GEOJSON DALAGÄR ARAÇÄKLERINI AÇ",
    "Area min/median/max describe sensitivity to algorithms and thresholds only. They are not a statistical confidence interval. Sentinel-2 B11/SCL inputs are natively 20 m and resampled to the 10 m output grid.":"Meýdanyň min/mediana/max bahalary diňe algoritmlere we çäklere duýgurlygy görkezýär. Olar statistik ynam aralygy däldir. Sentinel-2 B11/SCL giriş maglumatlarynyň asyl ölçegi 20 m bolup, 10 m çykyş toruna gaýtadan ölçeglendirildi.",
    "SENTINEL-2 CATALOGUE SCENES":"SENTINEL-2 KATALOG SURATLARY",
    "native multispectral input":"asyl köp spektrli giriş maglumaty",
    "scenes at ≤30% catalogue cloud":"katalogda bulutlylygy ≤30% bolan suratlar",
    "Potential segmentation inputs · processing pending":"Segmentasiýa üçin mümkin girişler · işlenmegine garaşylýar",
    "No candidate segmentation is published yet. Catalogue discovery alone does not establish a crater boundary or area.":"Entäk dalaşgär segmentasiýasy çap edilmedi. Diňe katalog gözlegi krateriň araçägini ýa-da meýdanyny kesgitlemeýär.",
    "No low-cloud Sentinel-2 candidates in this manifest":"Bu maglumat sanawynda buludy az bolan Sentinel-2 dalaşgärleri ýok",
    "Segmentation remains unpublished until suitable scenes are available and processed.":"Amatly suratlar elýeterli bolup işlenýänçä segmentasiýa çap edilmez.",
    "No published date-pair previews":"Seneleriň jübüt deslapky görnüşleri çap edilmedi",
    "The public manifest currently has no usable co-registered comparison preview. No change claim is made.":"Jemgyýetçilik maglumat sanawynda häzirki wagtda deňeşdirmek üçin ulanyp boljak gabat getirilen deslapky görnüş ýok. Üýtgeşme barada netije çykarylmaýar.",
    "CO-REGISTERED PRODUCTS":"GABAT GETIRILEN ÖNÜMLER",
    "date-pair/index records · exploratory":"seneler jübüti/indeks ýazgylary · synag",
    "common valid pixels":"umumy ýaramly pikseller",
    "OPEN BEFORE / AFTER EXPLORER":"ÖŇ / SOŇ DEŇEŞDIRIJISINI AÇ",
    "Continuous index / LST differences are exploratory screening signals, not validated crater growth, fire intensity or causal environmental change.":"Üznüksiz indeks / LST tapawutlary synag barlag alamatlarydyr; olar krateriň ulalmagyny, ýangynyň güýjüni ýa-da sebäpli daşky gurşaw üýtgemesini tassyklamaýar.",
    "No observations published":"Gözegçilikler çap edilmedi",
    "The catalogue currently contains no scene records.":"Katalogda häzirki wagtda surat ýazgylary ýok.",
    "No scenes match these filters. Try a broader search.":"Bu süzgüçlere laýyk surat ýok. Has giň gözleg synap görüň.",
    "PROCESSED":"IŞLENEN",
    "DISCOVERY ONLY":"DIŇE TAPYLAN",
    "CATALOGUE ONLINE":"KATALOG ONLAÝN",
    "Provider not specified":"Üpjün ediji görkezilmedi",
    "Sensor details unavailable":"Sensor maglumatlary elýeterli däl",
    "catalogue scenes":"katalog suratlary",
    "Loading the latest published manifest…":"Iň soňky çap edilen maglumat sanawy ýüklenýär…",
    "LOADING LIVE DATA":"IŞJEŇ MAGLUMATLAR ÝÜKLENÝÄR",
    "Live manifest unavailable · counts withheld":"Işjeň maglumat sanawy elýeterli däl · sanlar görkezilmeýär",
    "LIVE DATA UNAVAILABLE":"IŞJEŇ MAGLUMATLAR ELÝETERLI DÄL",
    "LIVE DATA COULD NOT BE LOADED":"IŞJEŇ MAGLUMATLARY ÝÜKLEMEK MÜMKIN BOLMADI",
    "The website could not retrieve its published manifest. Counts and raster products are withheld rather than replaced with stale zero values.":"Web sahypasy çap edilen maglumat sanawyny alyp bilmedi. Sanlar we raster önümleri köne nol bahalar bilen çalşyrylman, görkezilmeýär.",
    "Published data feed unavailable":"Çap edilen maglumat akymy elýeterli däl",
    "Refresh the page later. No claim is made that raster products are absent.":"Sahypany soňrak täzeläň. Raster önümleriniň ýokdugy barada netije çykarylmaýar.",
    "Catalogue records":"Katalog ýazgylary",
    "sample data":"nusga maglumatlary",
    "published manifest":"çap edilen maglumat sanawy",
    "previews":"deslapky görnüşler",
    "Cloud Optimized GeoTIFFs":"Cloud Optimized GeoTIFF faýllary",
    "UPDATED":"TÄZELENDI",
    "UPDATE TIME UNKNOWN":"TÄZELENEN WAGTY NÄBELLI",
    "Satellite imagery":"Hemra suraty",
    "3D EARTH":"3D ÝER ŞARY",
    "Pipeline":"Maglumat akymy",
    "Search":"Gözleg",
    "Filter by satellite source":"Hemra çeşmesi boýunça süz",
    "Filter by cloud cover":"Bulutlylyk boýunça süz",
    "Previous page":"Öňki sahypa",
    "Next page":"Indiki sahypa",
    "Open navigation":"Menýuny aç",
    "Close navigation":"Menýuny ýap",
    "Close menu":"Menýuny ýap",
    "Select language":"Dili saýla",
    "English":"Iňlisçe",
    "Turkmen":"Türkmençe",
    "≤ 10% cloud":"≤ 10% bulut",
    "≤ 30% cloud":"≤ 30% bulut",
    "≤ 50% cloud":"≤ 50% bulut",
    "MIN":"IŇ AZ",
    "MEAN":"ORTAÇA",
    "MAX":"IŇ KÖP",
    "OPEN ST_B10 COG":"ST_B10 COG FAÝLYNY AÇ",
    "OPTICAL VALID":"OPTIKI MAGLUMAT BARLAGY",
    "THERMAL VALID":"ÝYLYLYK MAGLUMAT BARLAGY",
    "SCENE ID":"SURAT ID-SI",
    "Unknown scene":"Näbelli surat",
    "unknown":"näbelli",
    "ALL SOURCES":"ÄHLI ÇEŞMELER",
    "Any cloud cover":"Islendik bulutlylyk",
    "OPEN MAP FALLBACK":"ADATY KARTA GEÇ",
    "DATA FEED":"MAGLUMAT AKYMY",
    "Turkmenistan Explorer":"Türkmenistanyň geografik gözlegçisi",
    "Turkmenistan Geographic Explorer":"Türkmenistanyň geografik gözlegçisi",
    "NATIONAL GEOGRAPHIC WORKSPACE / 02":"MILLI GEOGRAFIK IŞ MEÝDANY / 02",
    "One interactive map for the country's terrain, water, climate, land cover and environmental change. A layer is enabled only when a published, traceable dataset is available.":"Ýurdumyzda relýef, suw, klimat, ýer örtügi we daşky gurşawyň üýtgemegi üçin bitewi interaktiw karta. Gatlak diňe çeşmesi belli bolan çap edilen maglumat bar bolsa açylýar.",
    "TOPOGRAPHIC":"TOPOGRAFIK",
    "SATELLITE":"HEMRA",
    "INITIALISING MAP":"KARTA TAÝÝARLANÝAR",
    "MAP LAYERS":"KARTA GATLAKLARY",
    "Explore the country":"Ýurdy öwreniň",
    "Choose a layer to display it on the shared map.":"Umumy kartada görkezmek üçin gatlagy saýlaň.",
    "Loading the geographic data catalogue…":"Geografik maglumat katalogy ýüklenýär…",
    "DATA PUBLISHED":"MAGLUMAT ÇAP EDILDI",
    "PARTIAL":"BÖLEKLEÝIN",
    "IN PREPARATION":"TAÝÝARLANYLÝAR",
    "Scientific data status is reported separately from interface readiness. Missing regional measurements are never replaced with invented values.":"Ylmy maglumatlaryň ýagdaýy interfeýsiň taýýar bolmagyndan aýratyn görkezilýär. Ýetmeýän sebit ölçegleriniň ýerine toslama maglumat goýulmaýar.",
    "Topographic Explorer":"Topografik gözlegçi",
    "Desertification Mapping":"Çölleşme kartasy",
    "River & Water Network":"Derýalar we suw ulgamy",
    "Groundwater & Surface Water":"Ýerasty we ýerüsti suwlar",
    "Land Cover Map":"Ýer örtüginiň kartasy",
    "Geological Explorer":"Geologik gözlegçi",
    "Elevation 3D Map":"3D beýiklik kartasy",
    "Caspian Coastal Geography":"Hazar kenarynyň geografiýasy",
    "Climate Geography":"Klimat geografiýasy",
    "Geographic Change Detection":"Geografik üýtgeşmeleri anyklamak",
    "Temperature Explorer":"Temperatura gözlegçisi",
    "Darvaza Watch":"Derweze gözegçiligi",

    "PARTIAL MAP SERVICE":"KARTA HYZMATY BÖLEKLEÝIN",
    "LIVE MAP LAYER":"IŞJEŇ KARTA GATLAKY",
    "DATA PUBLISHED":"MAGLUMAT ÇAP EDILDI",
    "PARTIAL":"BÖLEKLEÝIN",
    "SOURCE CATALOGUED":"ÇEŞME KATALOGDA",
    "MAP SERVICE":"KARTA HYZMATY",
    "DATA LOAD ERROR":"MAGLUMAT ÝÜKLENMEDI",
    "SERVICE ERROR":"HYZMAT ÝALŇYŞY",
    "BASEMAP READY · CATALOGUE UNAVAILABLE":"BAZALAÝYN KARTA TAÝÝAR · KATALOG ELÝETERLI DÄL",
    "DATASET DETAILS":"MAGLUMAT TOPLUMY BARADA",
    "OpenStreetMap waterways GeoJSON is published in the Hugging Face dataset (10.98 MB at the last verification). It includes mapped rivers, canals, streams, drains and water bodies; completeness and flow attributes are not guaranteed, and it is not an authoritative hydrological survey.":"OpenStreetMap derýalar, kanallar, akabalar we suw desgalary GeoJSON faýly Hugging Face maglumat toplumynda çap edildi (soňky barlagda 10,98 MB). Ol kartalaşdyrylan derýalary, kanallary, akabalary, zeýkeşleri we suw desgalaryny öz içine alýar; maglumatlaryň dolulygy we akym häsiýetleri kepillendirilmeýär, bu resmi gidrologik barlag däldir.",
    "3D preview uses 1,296 elevation samples arranged on a 36 × 36 grid. Samples are roughly 24–37 km apart; the source DEM is Copernicus GLO-90 (90 m). The mesh is clipped to a generalised Natural Earth 1:50m country outline. It is a national overview, not a 90 m-resolution surface or a legal boundary.":"3D deslapky görnüş 36 × 36 tor boýunça 1 296 beýiklik nusgasyny ulanýar. Nusgalaryň aralygy takmynan 24–37 km; çeşme DEM — Copernicus GLO-90 (90 m). Tor Natural Earth 1:50m umumylaşdyrylan ýurt araçägine görä kesilýär. Bu milli syn görnüşidir, 90 m çözgütli ýerüsti model ýa-da kanuny araçäk däldir.",
    "REFERENCE LOCATION":"SALGY ÝER",
    "Turkmenistan city climate series":"TÜRKMENISTAN ŞÄHERLERINIŇ KLIMAT HATARY",
    "Daily mean 2 m air temperature and precipitation from reanalysis; not station observations.":"Gaýtadan seljeriş maglumatlary boýunça 2 metr beýiklikdäki howanyň gündelik ortaça temperaturasy we ygalyň mukdary; meteorologiýa stansiýasynyň ölçegi däl.",
    "West–east terrain transect":"Günbatardan gündogara beýiklik kesimi",
    "Sampled elevations along 39.5° N. This is a profile, not a 3D DEM surface.":"39.5° demirgazyk giňligi boýunça nusga alnan beýiklikler. Bu profil bolup, 3D sanly beýiklik modeli däldir.",
    "GENERATE ELEVATION PROFILE":"BEÝIKLIK PROFILINI DÖRET",
    "Profile not loaded.":"Profil ýüklenmedi.",
    "3D TERRAIN · SAMPLED ELEVATION GRID":"3D ÝER RELÝEFI · NUSGALANAN BEÝIKLIK TORU",
    "Turkmenistan 3D terrain preview":"Türkmenistanyň 3D ýer relýefi",
    "Country-clipped sampled mesh from Copernicus GLO-90 (90 m). Drag to rotate; this is a national overview, not a full-resolution terrain model.":"Copernicus GLO-90 (90 m) maglumatlaryndan alnan, ýurduň araçägine görä kesilen beýiklik modeli. Aýlamak üçin süýşüriň; bu milli syn görnüşidir, doly çözgütli relýef modeli däldir.",
    "Loading the country outline and sampling a 36 × 36 elevation grid…":"Ýurt araçägi ýüklenýär we 36 × 36 beýiklik nokatlary nusgalanýar…",
    "Natural Earth country outline HTTP":"Natural Earth ýurt araçägi HTTP ýalňyşlygy:",
    "Country outline geometry is unavailable":"Ýurt araçäginiň geometriýasy elýeterli däl",
    "Expected 1,296 valid elevation samples":"1 296 dogry beýiklik nusgasy garaşylýardy",
    "Country outline did not overlap the elevation grid as expected":"Ýurt araçägi beýiklik toruna garaşylşy ýaly gabat gelmedi",
    "1,296-POINT COUNTRY-MASKED MESH · NATURAL EARTH + COPERNICUS GLO-90":"1 296 NOKATLY ÝURT ARAÇÄGI BOÝUNÇA KESILEN MODEL · NATURAL EARTH + COPERNICUS GLO-90",
    "BUILD 3D TERRAIN":"3D RELÝEFI GUR",
    "3D terrain not loaded.":"3D relýef ýüklenmedi.",
    "CLIMATE SERIES · ERA5-LAND":"KLIMAT HATARY · ERA5-LAND",
    "Climate series not loaded.":"Klimat hatary ýüklenmedi.",
    "LOAD LAST 12 MONTHS":"SOŇKY 12 AÝY ÝÜKLE",
    "30-YEAR REFERENCE CLIMATOLOGY · ERA5-LAND":"30 ÝYLLYK SALGY KLIMATOLOGIÝASY · ERA5-LAND",
    "Compare 1991–2020 monthly temperature and precipitation normals derived from reanalysis. These are not official station normals.":"Gaýtadan seljerişden alnan 1991–2020 aýlyk temperatura we ygalyň klimat kadalaryny deňeşdiriň. Bular resmi meteorologiýa stansiýalarynyň klimat kadalary däldir.",
    "LOAD 1991–2020 CLIMATE NORMALS":"1991–2020 KLIMAT KADALARYNY ÝÜKLE",
    "Climate normals not loaded.":"Klimat kadalary ýüklenmedi.",
    "Loading 1991–2020 ERA5-Land reference climatology…":"1991–2020 ERA5-Land salgy klimatologiýasy ýüklenýär…",
    "Climate normals unavailable:":"Klimat kadalary elýeterli däl:",
    "SEASON-MATCHED VEGETATION SAMPLES · NASA MODIS":"MEWSÜMLEÝIN DEŇEŞDIRILEN ÖSÜMLIK NUSGALARY · NASA MODIS",
    "Summer vegetation sample series":"Tomusky ösümlik görkezijileriniň hatary",
    "Compare mid-July MOD13Q1 250 m samples for five city-centred windows from 2016–2025. Only VI quality class 0 pixels are retained; this is not a national desertification trend.":"2016–2025 ýyllar üçin bäş şäheriň töweregindäki iýul ortasy MOD13Q1 250 m nusgalaryny deňeşdiriň. Diňe MODLAND QA gowy (00) we VI peýdalylyk derejesi 0–1 bolan piksel ulanylýar; bu milli çölleşme görkezijisi däldir.",
    "REFERENCE LOCATION":"SALGY ÝERI",
    "Compare all five cities":"Bäş şäheriň hemmesini deňeşdir",
    "LOAD 2016–2025 SAMPLES":"2016–2025 NUSGALARY ÝÜKLE",
    "Vegetation sample series not loaded.":"Ösümlik nusgalarynyň hatary ýüklenmedi.",
    "NASA MODIS MOD13Q1 · ORNL DAAC TESViS · 250 m · 16-day composite · strict good-quality pixels only":"NASA MODIS MOD13Q1 · ORNL DAAC TESViS · 250 m · 16 günlük birleşdirme · diňe ýokary hilli piksel",
    "Loading published MODIS sample series…":"Çap edilen MODIS nusga hatary ýüklenýär…",
    "Vegetation sample series unavailable:":"Ösümlik nusgalarynyň hatary elýeterli däl:",
    "Not enough quality-screened samples are available for this location.":"Bu ýer üçin hil barlagyndan geçen nusgalar ýeterlik däl.",
    "valid pixel-observations":"hakyky piksel-gözegçilikleri",
    "Each point is a 2 km × 2 km city-centred subset summary from the available 16-day composite nearest mid-July. NDVI is a vegetation greenness index, not a direct desertification measurement. Five city windows are not a national area-weighted sample.":"Her nokat iýul ortasyna iň ýakyn 16 günlük birleşdirmeden alnan, şäher merkezindäki 4 km × 4 km meýdanyň jemleýji bahasydyr. NDVI ösümlikleriň ýaşyllyk indeksidir, çölleşmäniň gönüden-göni ölçegi däldir. Bäş şäher nusgasy tutuş ýurt boýunça meýdan bilen agramlandyrylan nusga däldir.",
    "ORNL DAAC TESViS method and API documentation":"ORNL DAAC TESViS usuly we API resminamalary",
    "geoBoundaries ADM0 administrative reference":"geoBoundaries ADM0 dolandyryş salgylanma araçägi",
    "Natural Earth 1:50m fallback":"Natural Earth 1:50m ätiýaçlyk araçägi",
    "generalised administrative boundary, not legal survey":"umumylaşdyrylan dolandyryş araçägi, hukuk taýdan resmi ölçeg däl",
    "location":"ýer",
    "locations":"ýer",
    "years":"ýyl",
    "year":"ýyl",
    "Season-matched MODIS NDVI samples from 2016 to 2025":"2016–2025 ýyllar üçin möwsümleýin deňeşdirilen MODIS NDVI nusgalary",
    "candidate positions; only in-country points shown":"aday nokat; diňe ýurduň içindäki nokatlar görkezilýär",
    "1,296 elevation samples":"1 296 beýiklik nusgasy",
    "coarse sampled slope: mean":"nusgalanan eňňidiň ortaça bahasy",
    ", max ":", iň ýokary ",
    "slope spacing ~24–37 km, not a 90 m slope map":"eňňit nusgalarynyň aralygy ~24–37 km; bu 90 m çözgütli eňňit kartasy däl",
    "relief exaggerated for visibility":"relýef aýdyň görkezmek üçin ulaldyldy",
    "drag to rotate":"aýlamak üçin süýşüriň",
    "scroll to zoom":"ulaltmak üçin aýlaň",
    "outline: Natural Earth 1:50m, public domain; generalised boundary, not legal survey":"araçäk: Natural Earth 1:50m, açyk maglumat; umumylaşdyrylan araçäk, resmi ýer ölçegi däl",
    "1991–2020 annual mean":"1991–2020 ýyllyk ortaça",
    "Mean annual precipitation":"Ortaça ýyllyk ygalyň mukdary",
    "sufficiently complete years":"ýeterlik doly ýyllar",
    "1991–2020 monthly mean 2 m air temperature":"1991–2020 2 m beýiklikdäki howanyň aýlyk ortaça temperaturasy",
    "Mean monthly precipitation normal (mm)":"Aýlyk ortaça ygalyň klimat kadasy (mm)",
    "Average monthly total across valid reference years":"Dogry salgylanma ýyllary boýunça ortaça aýlyk jemi",
    "City":"Şäher",
    "Jan":"Ýan",
    "Feb":"Few",
    "Mar":"Mar",
    "Apr":"Apr",
    "May":"Maý",
    "Jun":"Iýun",
    "Jul":"Iýul",
    "Aug":"Awg",
    "Sep":"Sen",
    "Oct":"Okt",
    "Nov":"Noý",
    "Dec":"Dek",
    "monthly temperature means use years with at least 25 valid daily temperature records":"aýlyk temperatura ortaçalary azyndan 25 dogry gündelik temperatura ýazgysy bolan ýyllary ulanýar",
    "precipitation normals use complete monthly precipitation totals":"ygalyň klimat kadalary doly aýlyk ygalyň jemlerini ulanýar",
    "annual summaries use at least 330 valid temperature days and complete daily precipitation totals":"ýyllyk jemler azyndan 330 dogry temperatura gününi we doly gündelik ygalyň jemini ulanýar",
    "Model-based reference climatology, not official station normals.":"Model esasynda döredilen salgylanma klimatologiýasy; resmi stansiýa klimat kadalary däl.",
    "Monthly precipitation values are climatological averages, not forecasts.":"Aýlyk ygalyň mukdary klimatologik ortaça bahalardyr, çaklama däldir.",

    "Requesting elevation samples…":"Beýiklik nusgalary soralýar…",
    "Sampling 100 elevation points…":"100 beýiklik nokady nusgalanýar…",
    "Profile unavailable:":"Profil elýeterli däl:",
    "3D terrain unavailable:":"3D relýef elýeterli däl:",
    "MINIMUM":"IŇ PES",
    "MAXIMUM":"IŇ ÝOKARY",
    "LOCATION":"ÝERLEŞÝÄN ÝERI",
    "DAILY MEAN AVG.":"GÜNDELIK ORTAÇA",
    "PRECIP. TOTAL":"JEMI ÝAGYN",
    "Climate series unavailable:":"Klimat hatary elýeterli däl:",
    "LIVE OSM":"IŞJEŇ OSM",
    "FEATURES":"OBÝEKTLER",
    "Select imagery date":"Suratyň senesini saýla",

    "STATUS GUIDE":"ÝAGDAÝ DÜŞÜNDIRIŞI",
    "PARTIAL: a live source or visual tool exists, but the complete national analytical product is not yet published.":"BÖLEKLEÝIN: işjeň çeşme ýa-da wizual gural bar, ýöne milli seljeriş önümi doly çap edilmedi.",
    "AVAILABLE: a dataset is linked; independent scientific validation may still be pending.":"ELÝETERLI: maglumat toplumy birikdirildi; garaşsyz ylmy tassyklama henizem garaşylýar.",
    "PLANNED: source metadata only; no live layer is connected.":"MEÝILLEŞDIRILEN: diňe çeşme metamaglumatlary bar; işjeň karta gatlagy birikdirilmedi."
,

    "VISUAL NDVI DATE COMPARISON · NASA MODIS":"NDVI SURATYNYŇ WAGT BOÝUNÇA DEŇEŞDIRMESI · NASA MODIS",
    "Compare two vegetation observations":"Ösümlik örtüginiň iki gözegçiligini deňeşdir",
    "Choose season-matched dates to inspect the 250 m NDVI map side by side. This is a visual comparison, not a pixel-wise validated change product.":"250 m NDVI kartasyny gapdalma-gapdal görmek üçin pasyllary gabat gelýän seneleri saýlaň. Bu wizual deňeşdirmedir, piksel boýunça tassyklanan üýtgeşme önümi däldir.",
    "EARLIER DATE":"ÖŇKI SENE",
    "LATER DATE":"SOŇKY SENE",
    "COMPARE DATES":"SENELERI DEŇEŞDIR",
    "EARLIER":"ÖŇKI",
    "LATER":"SOŇKY",
    "Choose two valid dates, with the earlier date first.":"Iki dogry senäni saýlaň; öňki sene birinji bolmaly.",
    "Loading NASA MODIS NDVI tiles…":"NASA MODIS NDVI kartalary ýüklenýär…",
    "A selected date is unavailable from NASA GIBS. Try another date.":"Saýlanan sene NASA GIBS-de elýeterli däl. Başga senäni synap görüň.",
    "Side-by-side visual comparison loaded. Match seasons when interpreting vegetation.":"Gapdalma-gapdal wizual deňeşdirme ýüklenildi. Ösümlik örtügini düşündirende pasyllary deňeşdiriň.",
    "Comparison unavailable:":"Deňeşdirme elýeterli däl:",

    "Interactive 100-point 3D preview and 32-point transect use the Open-Meteo Elevation API backed by Copernicus DEM GLO-90 (90 m). This is not a full-resolution 3D terrain surface; Copernicus GLO-30 processing remains outstanding.":"100 nokatly 3D deslapky görnüş we 32 nokatly kesim Copernicus DEM GLO-90 (90 m) maglumatlaryna esaslanýan Open-Meteo beýiklik API-sini ulanýar. Bu doly çözgütli 3D ýer relýefi däl; Copernicus GLO-30 maglumatlaryny işlemek entek tamamlanmady.",
    "Season-aware side-by-side visual comparison of two NASA MODIS Terra 8-day NDVI dates, with quantitative pixel-wise change products still outstanding.":"NASA MODIS Terra 8 günlük NDVI-niň iki senesini pasyllary göz öňünde tutup gapdalma-gapdal wizual deňeşdirmek. San taýdan piksel boýunça üýtgeşme önümleri entek taýýarlanmady.",
    "Two-date visual comparison is available at 250 m. It is not a pixel-wise difference raster, uncertainty product or independently validated change measurement. Compare matching seasons and check product quality flags.":"250 m çözgütde iki senäniň wizual deňeşdirmesi elýeterli. Bu piksel boýunça tapawut rasteri, näbellilik önümi ýa-da garaşsyz tassyklanan üýtgeşme ölçegi däldir. Pasyllary gabat getiriň we önümiň hil belliklerini barlaň.",
    "Explore Turkmenistan through 12 geography topics.":"Türkmenistanyň geografik aýratynlyklaryny 12 mowzuk boýunça öwreniň.",
    "Tick a box to add that data to the map. Some topics open a separate interactive tool.":"Maglumat gatlagyny karta goşmak üçin degişli gutujygy belläň. Käbir mowzuklar aýratyn interaktiw guraly açýar.",
    "12 MODULES":"12 MOWZUK",
    "WGS84 · TURKMENISTAN":"WGS84 · TÜRKMENISTAN",
    "See where the land is high, low, flat or mountainous.":"Ýeriň nirede beýik, pes, tekiz ýa-da daglykdygyny görüň.",
    "Compare vegetation conditions using satellite observations.":"Hemra gözegçilikleri arkaly ösümlik örtüginiň ýagdaýyny deňeşdiriň.",
    "Explore mapped rivers, canals, streams and water bodies.":"Kartalaşdyrylan derýalary, suwaryş kanallaryny, akabalary we suw howdanlaryny öwreniň.",
    "View satellite-observed surface water and regional water-storage context.":"Hemralar arkaly gözegçilik edilen ýerüsti suwlary we sebitleýin suw gorlarynyň ýagdaýyny görüň.",
    "Explore the main types of land seen from satellites.":"Hemralardan görünýän esasy ýer örtügi görnüşlerini öwreniň.",
    "Inspect the locations of faults included in a global reference database.":"Dünýä maglumatlar binýadyna girizilen jaýryklaryň ýerleşýän ýerlerini öwreniň.",
    "Rotate a three-dimensional model of the country's terrain.":"Türkmenistanyň ýer relýefiniň üç ölçegli modelini aýlaň.",
    "Inspect satellite-observed surface water along the Caspian coast.":"Hazar deňziniň kenarynda hemralar arkaly gözegçilik edilen ýerüsti suwlary öwreniň.",
    "Explore recent temperature and rainfall patterns for five cities.":"Bäş şäheriň soňky temperatura we ygalyň mukdary boýunça ýagdaýyny öwreniň.",
    "Compare satellite vegetation maps from two different dates.":"Iki dürli senedäki hemra ösümlik örtügi kartalaryny deňeşdiriň.",
    "View daily daytime land-surface temperature from space.":"Kosmosdan synlanan ýer üstüniň gündizki gündelik temperaturasyny görüň.",
    "Explore satellite observations focused on the Darvaza Gas Crater.":"Derweze gaz kraterine gönükdirilen hemra gözegçiliklerini öwreniň.",
    "Esri World Hillshade · multi-source":"Esri World Hillshade · birnäçe çeşme",
    "Open-Meteo Elevation · Copernicus GLO-90":"Open-Meteo beýiklik maglumatlary · Copernicus GLO-90",
    "DLR SWIM · Landsat references":"DLR SWIM · Landsat salgylanmalary",
    "ERA5-Land · 1991–2020 normals · Open-Meteo":"ERA5-Land · 1991–2020 klimat kadalary · Open-Meteo",
    "NASA MODIS Terra LST · about 1 km":"NASA MODIS Terra LST · takmynan 1 km",
    "Landsat · Sentinel · published project data":"Landsat · Sentinel · taslamada çap edilen maglumatlar",
    "Explore multi-source shaded relief and a coarse national elevation overview; detailed DEM and contour processing are not yet integrated.":"Birnäçe çeşmeden alnan kölegeli relýef kartasyny we ýurduň umumy beýiklik görnüşini öwreniň; jikme-jik DEM we gorizontallary işlemek entek goşulmady.",
    "Esri World Hillshade provides multi-source shaded-relief context only. It is not a numeric DEM, contour dataset or slope calculation. Copernicus DEM GLO-30 raster processing is not integrated in this module. The separate 3D preview uses Copernicus GLO-90 samples on a 36 × 36 grid roughly 24–37 km apart; its coarse sampled slope summary is not a 90 m slope map. The 3D outline uses a geoBoundaries ADM0 administrative reference boundary; it is generalised and not a legal or survey boundary.":"Esri World Hillshade diňe birnäçe çeşmä esaslanýan kölegeli relýef görnüşini berýär. Ol sanly beýiklik modeli (DEM), gorizontallar toplumy ýa-da eňňit hasaplamasy däldir. Bu modula Copernicus DEM GLO-30 rasterlaryny işlemek goşulmady. Aýratyn 3D deslapky görnüşi Copernicus GLO-90 maglumatlarynyň 36 × 36 torundaky nusgalaryny ulanýar; nokatlaryň aralygy takmynan 24–37 km. Şonuň üçin eňňitleriň umumylaşdyrylan hasaby 90 m çözgütli eňňit kartasy däldir. 3D görnüşiň çägi geoBoundaries ADM0 administratiw salgylanma araçägini ulanýar; ol umumylaşdyrylan çäk bolup, kanuny ýa-da geodeziki araçäk däldir.",
    "Multi-year vegetation and land-degradation indicators, with seasonally matched observations.":"Pasyllary gabat getirilýän hemra gözegçilikleri arkaly ösümlik örtüginiň we ýer zaýalanmasynyň köpýyllyk görkezijileri.",
    "Time-enabled 250 m NDVI visualisation from 2016 onward. Vegetation seasonality, quality masks and multi-year trend analysis are required before diagnosing desertification. A separate season-matched MOD13Q1 reference series samples five fixed city-centred 4 km × 4 km windows (2016–2025, mid-July, MODLAND QA-good (00) and VI usefulness 0–1); it is not a national area-weighted trend or a desertification diagnosis.":"2016-njy ýyldan başlap 250 m çözgütli NDVI kartasyny seneler boýunça görmek bolýar. Çölleşme barada netije çykarmak üçin ösümlikleriň pasyllaýyn üýtgemelerini, hil maskalaryny we köpýyllyk meýilleri seljermek zerurdyr. Aýratyn MOD13Q1 salgylanma hatary bäş şäher merkezinde kesgitlenen 4 km × 4 km meýdançadan nusga alýar (2016–2025, iýulyň ortasy, MODLAND QA-good (00) we VI usefulness 0–1). Bu milli meýdan boýunça agramlanan meýil hem däl, çölleşmäniň anyklamasy hem däldir.",
    "Amu Darya, Murgap, Tejen and connected river, canal and basin networks.":"Amyderýanyň, Murgabyň, Tejeniň hem-de olara bagly derýalaryň, kanallaryň we basseýnleriň torlary.",
    "Surface-water extent and persistence plus coarse regional terrestrial-water-storage indicators.":"Ýerüsti suwlaryň ýaýraýşy we dowamlylygy, şeýle hem sebitleýin suw gorlarynyň umumy görkezijileri.",
    "DLR SWIM provides satellite-observed surface-water context; WHYMAP adds global groundwater-basin boundaries. GRACE total-water-storage anomalies are not a direct measurement of local groundwater. No local well-level or water-table dataset is currently integrated.":"DLR SWIM hemra arkaly synlanan ýerüsti suwlar barada maglumat berýär; WHYMAP bolsa dünýä derejesindäki ýerasty suw basseýnleriniň araçäklerini goşýar. GRACE-iň umumy suw gorlaryndaky anomaliýalary ýerli ýerasty suwlaryň göni ölçegi däldir. Häzirki wagtda guýularyň derejesi ýa-da ýerasty suwlaryň çuňlugy boýunça ýerli maglumat toplumy birikdirilmedi.",
    "Desert, cropland, shrubland, built-up areas, wetlands and permanent water classes.":"Çöl, ekin meýdanlary, gyrymsy ösümlikli ýerler, gurlan ýerler, batgalyklar we hemişelik suw örtügi ýaly görnüşler.",
    "ESA WorldCover 2021 v200 10 m map is available as a rendered visual layer. It is not an editable classification raster, and 2020/2021 product versions are not directly comparable for change.":"ESA WorldCover 2021 v200 10 m kartasy görkezilýän wizual gatlak hökmünde elýeterlidir. Ol redaktirläp bolýan klassifikasiýa rasteri däldir; 2020 we 2021 önümleriniň wersiýalary üýtgeşmäni göni deňeşdirmek üçin birmeňzeş däldir.",
    "Published geological units and traceable fault datasets with scale and confidence notes.":"Masştaby we ygtybarlylyk bellikleri görkezilen çap edilen geologik birlikler hem-de çeşmesi yzarlanyp bilinýän jaýryk maglumatlary.",
    "GEM active-fault records remain available as a separate layer. The additional Macrostrat map provides global multi-scale geological-unit context; source-map scale, age, lithology and coverage vary by location. Neither layer is a complete national geological survey or a geotechnical hazard assessment.":"GEM işjeň jaýryk ýazgylary aýratyn gatlak hökmünde elýeterlidir. Goşmaça Macrostrat kartasy dünýä geologiýasy barada dürli masştably maglumat berýär; çeşme kartalarynyň masştaby, ýaşy, litologiýasy we örtügi ýere görä üýtgeýär. Bu gatlaklaryň hiç biri-de ýurduň doly geologik barlagy ýa-da geotehniki howp bahalandyrmasy däldir.",
    "Three-dimensional terrain rendered from the same elevation source as Topographic Explorer.":"Topografik gözlegçide ulanylýan şol bir beýiklik çeşmesine esaslanýan üç ölçegli ýer relýefi.",
    "The live 3D preview samples 1,296 elevation points on a 36 × 36 grid. Grid spacing is roughly 24–37 km apart; Open-Meteo serves elevations backed by Copernicus DEM GLO-90 (90 m). The mesh is clipped to a generalised geoBoundaries ADM0 administrative reference boundary. This is a national-scale visual overview, not a 90 m-resolution surface or a survey-grade model.":"Işjeň 3D deslapky görnüş 36 × 36 torda 1 296 beýiklik nokadyny ulanýar. Tor nokatlarynyň aralygy takmynan 24–37 km; Open-Meteo Copernicus DEM GLO-90 (90 m) çeşmesine esaslanýan beýiklikleri berýär. Model geoBoundaries ADM0 administratiw salgylanma araçägi boýunça çäklendirilýär. Bu milli derejedäki wizual syn bolup, 90 m çözgütli ýerüsti model ýa-da geodeziki takyk model däldir.",
    "Shoreline and surface-water boundary changes with acquisition dates and water-index method.":"Surat alnan senelere we suw indeksiniň usulyna görä kenar çyzygynyň hem-de ýerüsti suw araçäkleriniň üýtgemeleri.",
    "Current satellite surface-water extent can help inspect the coast. A dated, season-matched Landsat shoreline series and quantified retreat/advance are not yet published. A 2016–2025 Caspian-wide research dataset is now catalogued as an external reference, but has not yet been ingested or independently checked against the Turkmen coast.":"Häzirki hemra maglumatlary kenarýaka ýerüsti suwlarynyň ýaýraýşyny öwrenmäge kömek edýär. Seneleri we pasyllary gabat getirilýän Landsat kenar çyzygy hatary hem-de kenaryň yza çekilişiniň ýa-da öňe süýşüşiniň mukdar bahasy entek çap edilmedi. 2016–2025 ýyllary öz içine alýan Hazar deňziniň umumy ylmy maglumat toplumy daşarky çeşme hökmünde katalogda görkezildi, emma ol heniz ulgama girizilmedi we Türkmenistanyň kenary boýunça garaşsyz barlagdan geçirilmedi.",
    "Temperature, precipitation and climate normals with native resolution clearly stated.":"Asyl giňişlik çözgüdi anyk görkezilen temperatura, ygalyň mukdary we klimat kadalary.",
    "The interactive ERA5-Land daily series can be loaded for five cities (Ashgabat, Turkmenbashi, Dashoguz, Mary and Turkmenabat), individually or in a shared-scale comparison. A separate 1991–2020 reference climatology tool calculates monthly mean 2 m air temperature and precipitation from daily archive data, requiring at least 20 qualifying years with at least 25 valid temperature days per month and complete daily precipitation totals for precipitation normals and annual totals. These are reanalysis-derived reference normals, not official station normals. The 12-month daily values are reanalysis estimates (~0.1°), not weather-station observations; national gridded exports remain separate work.":"Interaktiw ERA5-Land gündelik maglumat hataryny bäş şäher üçin (Aşgabat, Türkmenbaşy, Daşoguz, Mary we Türkmenabat) aýratyn ýa-da umumy ölçegde deňeşdirip ýüklemek bolýar. Aýratyn 1991–2020 klimat salgylanma guraly gündelik arhiw maglumatlaryndan 2 m beýiklikdäki howanyň aýlyk ortaça temperaturasyny we ygaly hasaplaýar. Munuň üçin azyndan 20 laýyk ýyl, her aýda azyndan 25 ygtybarly temperatura güni we ygalyň kadalary hem-de ýyllyk jemi üçin doly gündelik ýagyş maglumatlary talap edilýär. Bular gaýtadan seljerişden alnan salgylanma kadalarydyr, resmi meteorologiýa stansiýalarynyň kadalary däldir. 12 aý boýunça gündelik bahalar (~0,1°) stansiýa ölçegleri däl-de, gaýtadan seljeriş çaklamalarydyr; milli torlaýyn maglumat eksporty aýratyn iş hökmünde galýar.",
    "Existing Darvaza-area Landsat ST_B10 products are available; national-scale temperature layers are not yet published.":"Derweze sebitiniň Landsat ST_B10 önümleri elýeterlidir; milli derejedäki temperatura gatlaklary entek çap edilmedi.",
    "MODIS Terra daily daytime land-surface temperature WMS is available at approximately 1 km. It is not air temperature, crater flame temperature or a 30 m thermal measurement. Date selection uses NASA GIBS time dimension where the requested daily tile is available.":"MODIS Terra-nyň gündizki ýerüsti temperatura WMS gatlagy takmynan 1 km çözgütde elýeterlidir. Bu howanyň temperaturasy, krater alawynyň temperaturasy ýa-da 30 m termiki ölçeg däldir. Sene saýlamak üçin, degişli gündelik karta bölegi bar bolan ýagdaýynda, NASA GIBS wagt ölçegi ulanylýar.",
    "Existing crater-centred catalogue, Landsat optical/thermal products, Sentinel-1 RTC and exploratory change products.":"Krater merkezli bar bolan katalog, Landsat optiki we termiki önümleri, Sentinel-1 RTC hem-de synag häsiýetli üýtgeşme önümleri.",
    "Existing crater-centred catalogue and exploratory raster products. Segmentation boundaries remain unvalidated candidates.":"Krater merkezli katalog we synag häsiýetli raster önümleri bar. Segmentasiýa arkaly alnan araçäkler entek tassyklanmadyk dalaşgär görnüşindäki netijelerdir.",
    "Rendered shaded relief only. It is not a numeric DEM, contour dataset or slope calculation. Copernicus DEM GLO-30 raster processing is not integrated into this module.":"Diňe görkezilýän kölegeli relýef maglumatydyr. Ol sanly beýiklik modeli (DEM), gorizontallar toplumy ýa-da eňňit hasaplamasy däldir. Copernicus DEM GLO-30 rasterlaryny işlemek bu modula goşulmady.",
    "Cloud, shadow, phenology, soil brightness and sensor differences require explicit controls.":"Bulut, kölege, ösümlikleriň pasyllaýyn ösüşi, topragyň ýagtylygy we sensorlaryň tapawutlary aýratyn gözegçiligi talap edýär.",
    "Coarse pixels are unsuitable for small field-scale conclusions.":"Gödek giňişlik çözgütli pikseller kiçi meýdanlar barada netije çykarmak üçin ýaramly däldir.",
    "Names and mapped canal details are incomplete in some areas; validate local names and flow connectivity.":"Käbir sebitlerde atlar we kanallaryň kartadaky jikme-jiklikleri doly däl; ýerli atlary we akym baglanyşygyny barlaň.",
    "Community mapping completeness varies; attribute and date of extraction must be recorded.":"Jemgyýetçilik kartalaşdyrmasynyň dolulygy sebite görä üýtgeýär; maglumatlaryň awtorlygyny we alnan senesini görkezmek zerurdyr.",
    "Surface-water history does not measure groundwater.":"Ýerüsti suwlaryň taryhy maglumatlary ýerasty suwlary ölçemeýär.",
    "Measures total water storage; not a direct local groundwater observation. Leakage and spatial resolution matter.":"Umumy suw gorlaryny ölçýär; ýerli ýerasty suwlaryň göni gözegçiligi däldir. Maglumatyň ýaýramagy we giňişlik çözgüdi göz öňünde tutulmalydyr.",
    "Measures total terrestrial water storage (soil moisture, groundwater, surface water, snow and ice); it is not a direct groundwater-only measurement and is coarse for local aquifers.":"Topragyň çyglylygyny, ýerasty we ýerüsti suwlary, gary we buzy öz içine alýan umumy guryýer suw gorlaryny ölçýär. Diňe ýerasty suwlaryň göni ölçegi däldir we ýerli suw gatlaklary üçin giňişlik çözgüdi gödekdir.",
    "Global-scale compiled groundwater-basin polygons. They provide regional hydrogeological context, not local groundwater depth, well levels, salinity or current recharge measurements. Source coverage and map scale vary by region.":"Dünýä derejesinde jemlenen ýerasty suw basseýnleriniň poligonlarydyr. Olar sebitleýin gidrogeologik düşünje berýär, ýöne ýerli ýerasty suw çuňlugyny, guýularyň derejesini, duzlulygy ýa-da häzirki doldurylma tizligini ölçemeýär. Çeşmeleriň örtügi we kartanyň masştaby sebite görä üýtgeýär.",
    "The two years use different algorithm versions; differences are not a clean change series.":"Iki ýyl üçin dürli algoritm wersiýalary ulanyldy; olaryň arasyndaky tapawut arassa üýtgeşme hatary hökmünde kabul edilmeli däldir.",
    "Coarse regional classification; not equivalent to 10 m mapping.":"Sebitleýin umumy klassifikasiýadyr; 10 m kartalaşdyrma bilen deň däldir.",
    "Country-scale coverage and redistribution terms must be verified before republishing.":"Täzeden çap etmezden öň ýurduň çägindäki örtügi we paýlaşmak şertlerini barlamak zerurdyr.",
    "Not a complete inventory of all faults; absence of a mapped fault is not evidence of absence.":"Ähli jaýryklaryň doly sanawy däldir; kartada jaýrygyň görkezilmezligi onuň ýokdugyny aňlatmaýar.",
    "Global multi-scale compilation, not a uniform-resolution national geological survey. Source-map scale, age, lithology and coverage vary; consult original map references before detailed interpretation.":"Dürli masştably dünýä maglumatlarynyň jemidir; birmeňzeş çözgütli milli geologik barlag däldir. Çeşme kartalarynyň masştaby, ýaşy, litologiýasy we örtügi üýtgeýär; jikme-jik düşündirişden öň asyl kartalara ýüz tutuň.",
    "The live mesh contains 1,296 samples on a 36 × 36 grid, roughly 24–37 km apart. The 90 m figure describes the source DEM, not the rendered mesh resolution. The boundary is a generalised Natural Earth 1:50m reference outline, not a legal survey.":"Işjeň tor 36 × 36 ölçegde, biri-birinden takmynan 24–37 km uzaklykda ýerleşýän 1 296 nusgany öz içine alýar. 90 m görkezijisi görkezilýän toruň däl-de, çeşme DEM-iň çözgüdidir. Araçäk Natural Earth 1:50m umumylaşdyrylan salgylanma çyzygydyr, kanuny geodeziki araçäk däldir.",
    "Higher-resolution national terrain processing is not yet integrated into this live 3D mesh; DSM includes vegetation and infrastructure.":"Has ýokary çözgütli milli ýer relýefini işlemek bu 3D tora entek goşulmady; DSM ösümlikleri we infrastruktura desgalaryny hem öz içine alýar.",
    "Season, tide/water level, turbidity, cloud and registration affect shoreline comparisons.":"Pasyllar, tolkun ýa-da suw derejesi, bulançaklyk, bulutlar we suratlary deňleşdirmek kenar çyzyklaryny deňeşdirmäge täsir edýär.",
    "Historical water occurrence is not a survey-grade shoreline.":"Suwuň taryhy ýüze çykma maglumatlary geodeziki takyklykdaky kenar çyzygy däldir.",
    "Research-derived annual polygons; inspect the supplementary GeoPackage, study area, processing notes and validation scope before adopting as a Turkmenistan shoreline reference.":"Ylmy barlagdan alnan ýyllyk poligonlardyr; olary Türkmenistanyň kenar çyzygy üçin salgylanma hökmünde ulanmazdan öň goşmaça GeoPackage faýlyny, barlag meýdanyny, işlemek belliklerini we tassyklama çägini öwreniň.",
    "Reanalysis is a model-data synthesis, not a local weather-station observation.":"Gaýtadan seljeriş model bilen maglumatlaryň birleşmesidir, ýerli meteorologiýa stansiýasynyň göni ölçegi däldir.",
    "Optical cloud masking, SAR calibration, terrain effects, co-registration and independent checks are required.":"Optiki suratlarda bulut maskasy, SAR kalibrlemesi, ýer relýefiniň täsiri, suratlary deňleşdirmek we garaşsyz barlaglar zerurdyr.",
    "Land-surface temperature, not flame/core temperature; mixed pixels and atmospheric conditions matter.":"Ýer üstüniň temperaturasydyr, alawyň ýa-da krater merkeziniň temperaturasy däldir; garyşyk pikseller we atmosfera şertleri täsir edýär.",
    "Too coarse for direct crater-core temperature.":"Krater merkeziniň temperaturasyny göni kesgitlemek üçin giňişlik çözgüdi ýeterlik däl.",
    "Segmentation outputs remain candidates until independent reference validation is complete.":"Segmentasiýa netijeleri garaşsyz salgylanma maglumatlary bilen tassyklanýança dalaşgär netijeler hökmünde galýar."
  };

  const entries = Object.entries(translations).sort((a,b)=>b[0].length-a[0].length);
  const originals = new WeakMap();
  const lastApplied = new WeakMap();
  const attrOriginals = new WeakMap();
  const attrLast = new WeakMap();
  let language = "tm";
  let translating = false;

  function convert(value) {
    if (language === "en" || !value) return value;
    let result = value;
    for (const [source,target] of entries) {
      const escaped = source.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
      result = result.replace(new RegExp(escaped,"gi"), match => {
        if (match === match.toUpperCase()) return target.toUpperCase();
        if (match === match.toLowerCase()) return target.toLowerCase();
        return target;
      });
    }
    return result;
  }

  function translateText(node) {
    // Keep explicitly protected national-message content unchanged in every language.
    if (node.parentElement && node.parentElement.closest("[data-no-translate]")) return;
    const current = node.nodeValue;
    const previous = lastApplied.get(node);
    if (previous && previous.value === current && previous.language === language) return;
    if (!previous || previous.value !== current) originals.set(node,current);
    const source = originals.get(node);
    const next = convert(source);
    if (next !== current) node.nodeValue = next;
    lastApplied.set(node,{value:next,language});
  }

  function translateAttribute(element,name) {
    if (element.closest && element.closest("[data-no-translate]")) return;
    const current = element.getAttribute(name);
    if (current == null) return;
    let saved = attrOriginals.get(element);
    if (!saved) { saved = {}; attrOriginals.set(element,saved); }
    let applied = attrLast.get(element);
    if (!applied) { applied = {}; attrLast.set(element,applied); }
    if (applied[name] && applied[name].value === current && applied[name].language === language) return;
    if (!applied[name] || applied[name].value !== current) saved[name] = current;
    const next = convert(saved[name] ?? current);
    if (next !== current) element.setAttribute(name,next);
    applied[name] = {value:next,language};
  }

  function walk(root) {
    if (!root) return;
    const walker = document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    let node;
    while ((node=walker.nextNode())) {
      const parent=node.parentElement;
      if (parent && parent.closest("[data-no-translate]")) continue;
      if (!parent || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/i.test(parent.tagName)) continue;
      translateText(node);
    }
    const elements = root.nodeType===1 ? [root,...root.querySelectorAll("*")] : [...root.querySelectorAll("*")];
    for (const el of elements) {
      for (const attr of ["placeholder","aria-label","title","alt"]) translateAttribute(el,attr);
    }
  }

  function setLanguage(next) {
    language = next === "tm" ? "tm" : "en";
    document.documentElement.lang = language === "tm" ? "tk" : "en";
    document.documentElement.dataset.language = language;
    document.title = language === "tm" ? translations["Darvaza Watch — Environmental Observatory"] : "Darvaza Watch — Environmental Observatory";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = language === "tm"
      ? "Darwaza gaz krateriniň we Türkmenistanyň daşky gurşawynyň hemra arkaly gözegçiligi."
      : "Darvaza Watch — satellite observation and environmental monitoring for the Darvaza gas crater, Turkmenistan.";
    walk(document.body);
    document.querySelectorAll("[data-language]").forEach(button => {
      const active = button.dataset.language === language;
      button.classList.toggle("is-active",active);
      button.setAttribute("aria-pressed",String(active));
    });
    try { localStorage.setItem("darvaza-watch-language",language); } catch (_) {}
  }

  function init() {
    const switcher = document.getElementById("language-switch");
    if (switcher) {
      switcher.addEventListener("click",event => {
        const button = event.target.closest("[data-language]");
        if (button) setLanguage(button.dataset.language);
      });
    }
    let saved = "tm";
    try {
      const defaultApplied = localStorage.getItem("darvaza-watch-language-default-tm-v1");
      if (!defaultApplied) {
        saved = "tm";
        localStorage.setItem("darvaza-watch-language","tm");
        localStorage.setItem("darvaza-watch-language-default-tm-v1","1");
      } else {
        saved = localStorage.getItem("darvaza-watch-language") || "tm";
      }
    } catch (_) {}
    if (saved === "tk") saved = "tm";
    setLanguage(saved);
    const observer = new MutationObserver(records => {
      if (translating) return;
      translating = true;
      for (const record of records) {
        if (record.type === "characterData") translateText(record.target);
        else {
          record.addedNodes.forEach(node => {
            if (node.nodeType === 3) translateText(node);
            else if (node.nodeType === 1) walk(node);
          });
        }
        if (record.type === "attributes") translateAttribute(record.target,record.attributeName);
      }
      translating = false;
    });
    observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["placeholder","aria-label","title","alt"]});
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();