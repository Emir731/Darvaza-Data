package com.emir731.darvazawatch

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.compose.runtime.DisposableEffect
import org.osmdroid.config.Configuration
import org.osmdroid.tileprovider.tilesource.TileSourceFactory
import org.osmdroid.util.GeoPoint
import org.osmdroid.views.MapView
import org.osmdroid.views.overlay.Marker
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items as gridItems
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

private val Ink = Color(0xFF111916)
private val SurfaceA = Color(0xFF19221E)
private val SurfaceB = Color(0xFF202B25)
private val Line = Color(0xFF334039)
private val TextMain = Color(0xFFEDF1E9)
private val Muted = Color(0xFF9BA79D)
private val Dim = Color(0xFF718078)
private val Gold = Color(0xFFD9A441)
private val Sage = Color(0xFF9CBD9B)
private const val SITE = "https://emir731.github.io/Darvaza-Data/"
private const val RAW = "https://raw.githubusercontent.com/Emir731/Darvaza-Data/main/"

private data class WatchData(
    val observations: Int = 0, val processed: Int = 0, val assets: Int = 0,
    val sources: Int = 0, val generatedAt: String = "Not synced",
    val sourceNames: List<String> = emptyList(),
    val note: String = "Connect to the internet to load the published catalogue."
)

private data class WatchModule(
    val id: String, val title: String, val subtitle: String, val source: String,
    val explanation: String, val limitation: String, val status: String,
    val image: String? = null, val imageCaption: String = ""
)

private val modules = listOf(
    WatchModule("topography","Topography & Relief","Mountains, plateaus and plains","Esri World Hillshade · multi-source","Hillshade uses light and shadow to reveal the shape of terrain. It helps identify ridges, valleys and broad landforms.","Hillshade is not an elevation-value map. A dark pixel does not automatically mean low elevation.","PARTIAL"),
    WatchModule("desertification","Vegetation & Desertification","Satellite vegetation conditions","Landsat 8/9 · NDVI · 30 m","NDVI compares red and near-infrared reflectance to describe vegetation greenness. Higher values often indicate denser green vegetation.","NDVI is not a direct desertification measurement. Season, soil, water, cloud and sensor differences affect the signal.","PUBLISHED",RAW+"assets/landsat-processing/LC08_L2SP_160032_20261026_02_T1_ndvi_preview.png","LANDSAT 8 · NDVI · 26 OCT 2026"),
    WatchModule("rivers","Rivers & Water Network","Mapped rivers, canals and streams","OpenStreetMap contributors · ODbL","Mapped river and canal lines provide geographic context for the Amu Darya, Murgap, Tejen and connected water networks.","Mapped lines are not live water-flow measurements and may be incomplete or outdated.","PARTIAL"),
    WatchModule("water","Groundwater & Surface Water","Historical surface-water patterns","JRC Global Surface Water · 1984–2024; WHYMAP","Surface-water occurrence shows where water was detected over a long historical record. Groundwater basin maps add regional hydrogeological context.","Historical occurrence is not today's water level. Regional groundwater maps do not measure local well depth.","PUBLISHED",RAW+"assets/landsat-processing/LC08_L2SP_160032_20261026_02_T1_mndwi_preview.png","LANDSAT 8 · MNDWI · 26 OCT 2026"),
    WatchModule("land-cover","Land Cover","Satellite land-cover classes","ESA WorldCover · 10 m · 2021","Land-cover classes distinguish broad surface types such as trees, grassland, cropland, built-up areas, bare ground and water.","This is a 2021 reference product, not a live land-cover map. Classification errors are possible.","PARTIAL"),
    WatchModule("geology","Geology & Fault Context","Geological units and mapped faults","GEM Global Active Faults · Macrostrat","Geological layers provide regional context about mapped rock units and known fault traces.","The fault layer is not a complete geological map and cannot forecast earthquakes. Map scales vary by location.","PARTIAL"),
    WatchModule("elevation-3d","3D Elevation","A sampled three-dimensional terrain model","Copernicus DEM GLO-30; GLO-90 fallback","A digital elevation model can reveal regional relief and the contrast between the Karakum lowlands and mountain regions.","The national mesh is simplified. Copernicus DEM is a surface model, not a bare-earth engineering survey.","PARTIAL"),
    WatchModule("caspian-coast","Caspian Coast","Historical coastal-water patterns","JRC Global Surface Water · 1984–2024","Long-term surface-water records can help explore where the Caspian shoreline and coastal wetlands have changed.","This is not a survey-grade, dated shoreline-retreat measurement. Tides, seasonality and water-level changes matter.","PARTIAL"),
    WatchModule("climate","Climate & Precipitation","Regional climate patterns","NASA GPM IMERG · ERA5-Land","Satellite precipitation estimates and reanalysis provide a regional view of rainfall and climate variability.","Reanalysis and satellite estimates are not the same as direct weather-station measurements.","PARTIAL"),
    WatchModule("change-detection","Geographic Change","Compare satellite observations over time","Landsat 8/9 · NDVI, NDMI, MNDWI and LST","Before-and-after products can reveal spectral differences across dates when images are co-registered and comparable.","A visual difference alone does not prove environmental change or its cause. Cloud and valid-pixel coverage matter.","PUBLISHED",RAW+"assets/landsat-processing/change/2026-09-24_2026-10-26_ndvi_comparison.png","LANDSAT DATE-PAIR · NDVI COMPARISON"),
    WatchModule("temperature","Land Surface Temperature","Daytime thermal patterns","Landsat ST_B10 · 30 m","Thermal imagery estimates the temperature of the land surface and can show spatial patterns across a scene.","Land-surface temperature is not air temperature and is not the temperature of the Darvaza fire.","PUBLISHED",RAW+"assets/landsat-processing/LC08_L2SP_160032_20261026_02_T1_lst_preview.png","LANDSAT 8 · SURFACE TEMPERATURE"),
    WatchModule("darvaza","Darvaza Crater Observatory","Satellite evidence around the gas crater","Landsat · Sentinel-1 · Sentinel-2 · VIIRS / MODIS","The project combines satellite observations, published raster products and a scientific field guide focused on the Darvaza gas crater.","Hotspot detections are not direct crater-temperature measurements. Candidate segmentation is not a validated crater boundary.","PROJECT CORE",RAW+"assets/crater-segmentation/S2B_MSIL2A_20261101T070029_R063_T40TFK_20261101T235140/candidate-preview.png","SENTINEL-2 · CANDIDATE PREVIEW · NOT A VALIDATED BOUNDARY")
)

private data class LocaleCopy(val overview:String,val modules:String,val guide:String,val about:String,val eyebrow:String,val headline:String,val intro:String,val location:String,val observations:String,val processed:String,val rasters:String,val sources:String,val refresh:String,val explorer:String,val featured:String,val fieldGuide:String,val source:String,val meaning:String,val limitation:String,val openSite:String,val search:String,val all:String,val noImage:String)
private val copy = mapOf(
    "EN" to LocaleCopy("Overview","Explorer","Crater guide","About","ENVIRONMENTAL INTELLIGENCE / 01","Darvaza\nEnvironmental Watch","A satellite-based view of environmental change around the Darvaza gas crater in the Karakum Desert.","40.252° N  ·  58.439° E","OBSERVATIONS","PROCESSED SCENES","RASTER ASSETS","DATA SOURCES","Refresh data","12 GEOGRAPHY MODULES","FEATURED EVIDENCE","FIELD GUIDE · GEOLOGY & ATMOSPHERE","DATA SOURCE","WHAT THE DATA SHOWS","SCIENTIFIC LIMIT","Open full observatory","Search modules…","All topics","No published raster preview for this topic yet."),
    "TR" to LocaleCopy("Genel Bakış","Keşfet","Krater rehberi","Hakkında","ÇEVRESEL İSTİHBARAT / 01","Darvaza\nÇevre Gözlemevi","Karakum Çölü'ndeki Darvaza gaz krateri çevresindeki çevresel değişimin uydu verileriyle incelenmesi.","40.252° K  ·  58.439° D","GÖZLEM","İŞLENEN SAHNELER","RASTER DOSYALARI","VERİ KAYNAĞI","Verileri yenile","12 COĞRAFYA MODÜLÜ","ÖNE ÇIKAN KANIT","SAHA REHBERİ · JEOLOJİ VE ATMOSFER","VERİ KAYNAĞI","VERİ NE GÖSTERİYOR?","BİLİMSEL SINIRLAMA","Tam gözlemevini aç","Modüllerde ara…","Tüm konular","Bu konu için yayımlanmış raster önizlemesi yok."),
    "TM" to LocaleCopy("Syn","Gözleg","Krater gollanmasy","Taslama barada","DAŞKY GURŞAW BARLAGY / 01","Derweze\nDaşky Gurşaw Gözegçiligi","Garagum çölündäki Derweze gaz krateriniň töweregindäki üýtgeşmeleri hemra maglumatlary arkaly öwreniň.","40.252° G  ·  58.439° G","GÖZEGÇILIK","IŞLENEN SAHNALAR","RASTER FAÝLLARY","MAGLUMAT ÇEŞMELERI","Maglumaty täzele","12 GEOGRAFIK MODUL","ESASY SUBUTNAMA","MEÝDAN GOLLANMASY · GEOLOGIÝA WE ATMOSFERA","MAGLUMAT ÇEŞMESI","MAGLUMAT NÄME GÖRKEZÝÄR?","YLMA TAÝDAN ÇÄKLENME","Doly gözegçilik merkezini aç","Modullary gözle…","Ähli temalar","Bu tema üçin çap edilen raster deslapky şekili ýok."),
    "RU" to LocaleCopy("Обзор","Исследовать","Гид по кратеру","О проекте","ЭКОЛОГИЧЕСКИЙ МОНИТОРИНГ / 01","Дарваза\nЭкологическая обсерватория","Спутниковое наблюдение за изменениями окружающей среды вокруг газового кратера Дарваза в пустыне Каракумы.","40.252° с. ш. · 58.439° в. д.","НАБЛЮДЕНИЯ","ОБРАБОТАННЫЕ СЦЕНЫ","РАСТРОВЫЕ ФАЙЛЫ","ИСТОЧНИКИ ДАННЫХ","Обновить данные","12 ГЕОГРАФИЧЕСКИХ МОДУЛЕЙ","КЛЮЧЕВЫЕ ДАННЫЕ","ПОЛЕВОЙ СПРАВОЧНИК · ГЕОЛОГИЯ И АТМОСФЕРА","ИСТОЧНИК ДАННЫХ","ЧТО ПОКАЗЫВАЮТ ДАННЫЕ","НАУЧНЫЕ ОГРАНИЧЕНИЯ","Открыть обсерваторию","Поиск модулей…","Все темы","Для этой темы пока нет опубликованного растрового изображения.")
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = android.graphics.Color.rgb(17,25,22)
        window.navigationBarColor = android.graphics.Color.rgb(17,25,22)
        val prefs = getSharedPreferences("darvaza_native", MODE_PRIVATE)
        val cached = prefs.getString("manifest", null)
        setContent {
            var data by remember { mutableStateOf(cached?.let(::parseManifest) ?: WatchData()) }
            var loading by remember { mutableStateOf(false) }
            var tab by remember { mutableIntStateOf(0) }
            var selected by remember { mutableStateOf<WatchModule?>(null) }
            var language by remember { mutableStateOf(prefs.getString("language","EN") ?: "EN") }
            val scope = rememberCoroutineScope()
            val c = copy[language] ?: copy.getValue("EN")
            suspend fun sync() {
                loading = true
                val result = withContext(Dispatchers.IO) { fetchManifest() }
                if (result != null) { prefs.edit().putString("manifest",result).apply(); data = parseManifest(result) }
                else if (data.observations == 0) data = data.copy(note="Could not reach the published catalogue. The last saved snapshot is kept on this device.")
                loading = false
            }
            LaunchedEffect(Unit) { if (cached == null) sync() }
            MaterialTheme(colorScheme = darkColorScheme(primary=Gold, secondary=Sage, background=Ink, surface=SurfaceA, onBackground=TextMain, onSurface=TextMain)) {
                Surface(Modifier.fillMaxSize(), color=Ink) {
                    Column {
                        if (selected != null) ModuleDetail(selected!!, c, { selected=null })
                        else {
                            TopBar(language, { language=it; prefs.edit().putString("language",it).apply() }, loading) { scope.launch { sync() } }
                            when(tab) {
                                0 -> OverviewScreen(data,c,loading,Modifier.weight(1f),{ scope.launch { sync() } },{ tab=1 })
                                1 -> MapScreen(c,Modifier.weight(1f))
                                2 -> ExplorerScreen(c,language,Modifier.weight(1f),{ selected=it })
                                3 -> GuideScreen(c,Modifier.weight(1f))
                                else -> AboutScreen(c,Modifier.weight(1f))
                            }
                            NavigationBar(containerColor=SurfaceA, contentColor=Gold, tonalElevation=0.dp) {
                                listOf(c.overview,"Field map",c.modules,c.guide,c.about).forEachIndexed { i,label ->
                                    NavigationBarItem(selected=tab==i,onClick={tab=i},icon={ Icon(when(i){0->Icons.Default.Dashboard;1->Icons.Default.Map;2->Icons.Default.Public;3->Icons.Default.LocalFireDepartment;else->Icons.Default.Info},null) },label={Text(label,maxLines=1,fontSize=10.sp)},colors=NavigationBarItemDefaults.colors(selectedIconColor=Gold,selectedTextColor=Gold,indicatorColor=SurfaceB,unselectedIconColor=Dim,unselectedTextColor=Dim))
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable private fun TopBar(language:String,onLanguage:(String)->Unit,loading:Boolean,onRefresh:()->Unit) {
    Row(Modifier.fillMaxWidth().background(SurfaceA).padding(horizontal=16.dp, vertical=12.dp),verticalAlignment=Alignment.CenterVertically) {
        Box(Modifier.size(38.dp).clip(RoundedCornerShape(10.dp)).background(Color(0xFF21352A)),contentAlignment=Alignment.Center) {
            Icon(Icons.Default.CameraAlt,contentDescription=null,tint=Gold,modifier=Modifier.size(23.dp))
        }
        Spacer(Modifier.width(10.dp))
        Column(Modifier.weight(1f),verticalArrangement=Arrangement.spacedBy(1.dp)) {
            Text("DARVAZA WATCH",fontSize=12.sp,fontWeight=FontWeight.ExtraBold,letterSpacing=2.sp,color=TextMain)
            Text("ENVIRONMENTAL OBSERVATORY",fontSize=8.sp,letterSpacing=1.1.sp,color=Dim)
        }
        Row(horizontalArrangement=Arrangement.spacedBy(2.dp),modifier=Modifier.clip(RoundedCornerShape(8.dp)).background(Ink).padding(3.dp)) {
            listOf("EN","TM","TR","RU").forEach { code ->
                Text(code,Modifier.clip(RoundedCornerShape(5.dp)).background(if(language==code) SurfaceB else Color.Transparent).clickable{onLanguage(code)}.padding(horizontal=6.dp,vertical=7.dp),fontSize=9.sp,fontWeight=FontWeight.Bold,color=if(language==code) Gold else Muted)
            }
        }
        IconButton(onClick=onRefresh,enabled=!loading) {
            if(loading) CircularProgressIndicator(Modifier.size(19.dp),color=Gold,strokeWidth=2.dp) else Icon(Icons.Default.Sync,null,tint=Gold)
        }
    }
}

@Composable private fun OverviewScreen(data:WatchData,c:LocaleCopy,loading:Boolean,modifier:Modifier,onRefresh:()->Unit,onExplore:()->Unit) {
    val context= LocalContext.current
    LazyColumn(modifier,contentPadding=PaddingValues(bottom=22.dp),verticalArrangement=Arrangement.spacedBy(15.dp)) {
        item {
            Column(Modifier.padding(start=18.dp,end=18.dp,top=24.dp)) {
                Text(c.eyebrow,color=Gold,fontSize=9.sp,letterSpacing=1.4.sp,fontWeight=FontWeight.SemiBold)
                Spacer(Modifier.height(12.dp))
                Text(c.headline,color=TextMain,fontSize=34.sp,lineHeight=38.sp,fontWeight=FontWeight.Bold,letterSpacing=(-1.2).sp)
                Spacer(Modifier.height(10.dp))
                Text(c.intro,color=Muted,fontSize=13.sp,lineHeight=20.sp)
                Spacer(Modifier.height(14.dp))
                Row(verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(8.dp)) {
                    Icon(Icons.Default.LocationOn,null,tint=Gold,modifier=Modifier.size(17.dp))
                    Text(c.location+"  ·  TURKMENISTAN",color=Muted,fontSize=9.sp,letterSpacing=.7.sp)
                }
            }
        }
        item {
            Card(Modifier.fillMaxWidth().padding(horizontal=16.dp),shape=RoundedCornerShape(14.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
                Column {
                    AsyncImage(model=RAW+"assets/crater-segmentation/S2B_MSIL2A_20261101T070029_R063_T40TFK_20261101T235140/candidate-preview.png",contentDescription="Sentinel-2 candidate preview from the Darvaza project",modifier=Modifier.fillMaxWidth().height(190.dp),contentScale=ContentScale.Crop)
                    Row(Modifier.fillMaxWidth().padding(horizontal=13.dp,vertical=11.dp),verticalAlignment=Alignment.CenterVertically) {
                        Column(Modifier.weight(1f)) {
                            Text("DARVAZA · SENTINEL-2",color=Gold,fontSize=9.sp,fontWeight=FontWeight.Bold,letterSpacing=1.sp)
                            Text("Candidate scene preview · not a validated crater boundary",color=Muted,fontSize=10.sp)
                        }
                        Icon(Icons.Default.SatelliteAlt,null,tint=Gold)
                    }
                }
            }
        }
        item {
            Column(Modifier.padding(horizontal=16.dp),verticalArrangement=Arrangement.spacedBy(8.dp)) {
                Text("OBSERVATORY SNAPSHOT",color=Dim,fontSize=9.sp,letterSpacing=1.5.sp,fontWeight=FontWeight.Bold)
                Row(horizontalArrangement=Arrangement.spacedBy(8.dp)) {
                    MetricTile(c.observations,data.observations.toString(),Icons.Default.Satellite,Modifier.weight(1f))
                    MetricTile(c.processed,data.processed.toString(),Icons.Default.TaskAlt,Modifier.weight(1f))
                }
                Row(horizontalArrangement=Arrangement.spacedBy(8.dp)) {
                    MetricTile(c.rasters,data.assets.toString(),Icons.Default.Layers,Modifier.weight(1f))
                    MetricTile(c.sources,data.sources.toString(),Icons.Default.Storage,Modifier.weight(1f))
                }
            }
        }
        item {
            Card(Modifier.fillMaxWidth().padding(horizontal=16.dp),shape=RoundedCornerShape(13.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
                Column(Modifier.padding(14.dp),verticalArrangement=Arrangement.spacedBy(8.dp)) {
                    Row(verticalAlignment=Alignment.CenterVertically) {
                        Box(Modifier.size(8.dp).clip(CircleShape).background(if(data.observations>0) Sage else Gold))
                        Spacer(Modifier.width(8.dp))
                        Text(if(data.observations>0) "PUBLISHED CATALOGUE CONNECTED" else "CATALOGUE SNAPSHOT",color=if(data.observations>0) Sage else Gold,fontSize=9.sp,fontWeight=FontWeight.Bold,letterSpacing=.8.sp)
                    }
                    Text(data.note,color=Muted,fontSize=12.sp,lineHeight=18.sp)
                    Text("LAST SNAPSHOT  ·  "+data.generatedAt,color=Dim,fontSize=9.sp)
                    OutlinedButton(onClick=onRefresh,enabled=!loading,modifier=Modifier.fillMaxWidth(),colors=ButtonDefaults.outlinedButtonColors(contentColor=Gold),border=BorderStroke(1.dp,Line)) {
                        Icon(Icons.Default.Refresh,null,modifier=Modifier.size(16.dp)); Spacer(Modifier.width(8.dp)); Text(c.refresh,fontSize=11.sp)
                    }
                }
            }
        }
        item {
            Row(Modifier.fillMaxWidth().padding(horizontal=16.dp),verticalAlignment=Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(c.featured,color=Gold,fontSize=9.sp,letterSpacing=1.3.sp,fontWeight=FontWeight.Bold)
                    Text("12 geographic themes · one observatory",color=TextMain,fontSize=17.sp,fontWeight=FontWeight.SemiBold)
                }
                TextButton(onClick=onExplore){Text("EXPLORE  →",color=Gold,fontSize=10.sp)}
            }
        }
        item {
            Row(Modifier.fillMaxWidth().padding(horizontal=16.dp),horizontalArrangement=Arrangement.spacedBy(9.dp)) {
                QuickFeature("12","Geography topics",Icons.Default.Public,Modifier.weight(1f))
                QuickFeature("4","Languages",Icons.Default.Translate,Modifier.weight(1f))
                QuickFeature("LIVE","Data catalogue",Icons.Default.CloudSync,Modifier.weight(1f))
            }
        }
        item {
            Card(Modifier.fillMaxWidth().padding(horizontal=16.dp).clickable { context.startActivity(Intent(Intent.ACTION_VIEW,Uri.parse(SITE+"#country-explorer"))) },shape=RoundedCornerShape(13.dp),colors=CardDefaults.cardColors(containerColor=SurfaceB),border=BorderStroke(1.dp,Line)) {
                Row(Modifier.padding(15.dp),verticalAlignment=Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text("FULL INTERACTIVE OBSERVATORY",color=Gold,fontSize=9.sp,fontWeight=FontWeight.Bold,letterSpacing=1.sp)
                        Text("Open the live maps, 3D terrain and analysis workspace.",color=TextMain,fontSize=12.sp)
                    }
                    Icon(Icons.Default.OpenInNew,null,tint=Gold)
                }
            }
        }
    }
}

@Composable private fun MetricTile(label:String,value:String,icon: androidx.compose.ui.graphics.vector.ImageVector,modifier:Modifier) {
    Card(modifier,shape=RoundedCornerShape(11.dp),colors=CardDefaults.cardColors(containerColor=SurfaceB),border=BorderStroke(1.dp,Line)) {
        Column(Modifier.padding(12.dp),verticalArrangement=Arrangement.spacedBy(5.dp)) {
            Row(verticalAlignment=Alignment.CenterVertically) { Icon(icon,null,tint=Gold,modifier=Modifier.size(14.dp)); Spacer(Modifier.width(5.dp)); Text(label,color=Muted,fontSize=8.sp,fontWeight=FontWeight.Bold,maxLines=1,overflow=TextOverflow.Ellipsis) }
            Text(value,color=TextMain,fontSize=25.sp,fontWeight=FontWeight.Bold)
        }
    }
}
@Composable private fun QuickFeature(value:String,label:String,icon:androidx.compose.ui.graphics.vector.ImageVector,modifier:Modifier) {
    Card(modifier,shape=RoundedCornerShape(10.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
        Column(Modifier.padding(11.dp),verticalArrangement=Arrangement.spacedBy(5.dp)) {
            Icon(icon,null,tint=Gold,modifier=Modifier.size(16.dp)); Text(value,color=TextMain,fontSize=16.sp,fontWeight=FontWeight.Bold); Text(label,color=Muted,fontSize=9.sp)
        }
    }
}

private fun localizeModule(m:WatchModule,language:String):WatchModule {
    val labels=when(language) {
        "TR" -> mapOf(
            "topography" to ("Topografya ve Yer Şekilleri" to "Dağlar, platolar ve ovalar"),
            "desertification" to ("Bitki Örtüsü ve Çölleşme" to "Uyduyla bitki örtüsü koşulları"),
            "rivers" to ("Nehirler ve Su Ağı" to "Haritalanmış nehirler ve kanallar"),
            "water" to ("Yeraltı ve Yüzey Suları" to "Tarihsel yüzey suyu örüntüleri"),
            "land-cover" to ("Arazi Örtüsü" to "Uydu arazi örtüsü sınıfları"),
            "geology" to ("Jeoloji ve Faylar" to "Jeolojik birimler ve haritalanmış faylar"),
            "elevation-3d" to ("3B Yükseklik" to "Örneklenmiş üç boyutlu arazi modeli"),
            "caspian-coast" to ("Hazar Kıyısı" to "Tarihsel kıyı suyu örüntüleri"),
            "climate" to ("İklim ve Yağış" to "Bölgesel iklim örüntüleri"),
            "change-detection" to ("Coğrafi Değişim" to "Uydu gözlemlerini zaman içinde karşılaştır"),
            "temperature" to ("Yüzey Sıcaklığı" to "Gündüz termal örüntüleri"),
            "darvaza" to ("Darvaza Krater Gözlemevi" to "Krater çevresindeki uydu kanıtları")
        )
        "RU" -> mapOf(
            "topography" to ("Рельеф и топография" to "Горы, плато и равнины"),
            "desertification" to ("Растительность и опустынивание" to "Состояние растительности по спутникам"),
            "rivers" to ("Реки и водная сеть" to "Картографированные реки и каналы"),
            "water" to ("Подземные и поверхностные воды" to "Исторические закономерности поверхностных вод"),
            "land-cover" to ("Земной покров" to "Классы земного покрова по спутникам"),
            "geology" to ("Геология и разломы" to "Геологические единицы и разломы"),
            "elevation-3d" to ("Трёхмерный рельеф" to "Выборочная трёхмерная модель местности"),
            "caspian-coast" to ("Побережье Каспия" to "Исторические изменения прибрежных вод"),
            "climate" to ("Климат и осадки" to "Региональные климатические закономерности"),
            "change-detection" to ("Географические изменения" to "Сравнение спутниковых наблюдений во времени"),
            "temperature" to ("Температура поверхности" to "Дневные тепловые закономерности"),
            "darvaza" to ("Обсерватория кратера Дарваза" to "Спутниковые данные вокруг кратера")
        )
        "TM" -> mapOf(
            "topography" to ("Ýer üstü şekilleri" to "Daglar, belentlikler we düzlükler"),
            "desertification" to ("Ösümlik örtüsi we çölleşme" to "Hemra arkaly ösümlik ýagdaýy"),
            "rivers" to ("Derýalar we suw ulgamy" to "Kartalaşdyrylan derýalar we kanallar"),
            "water" to ("Ýerasty we ýerüsti suwlar" to "Ýerüsti suwlaryň taryhy ýagdaýy"),
            "land-cover" to ("Ýer örtügi" to "Hemra arkaly ýer örtüginiň görnüşleri"),
            "geology" to ("Geologiýa we jaýryklar" to "Geologik birlikler we kartalaşdyrylan jaýryklar"),
            "elevation-3d" to ("3D beýiklik" to "Ýeriň üç ölçegli modeli"),
            "caspian-coast" to ("Hazar deňziniň kenary" to "Kenarýaka suwlarynyň taryhy"),
            "climate" to ("Howa we ygallar" to "Sebitleýin howa ýagdaýy"),
            "change-detection" to ("Geografik üýtgeşmeler" to "Hemra gözegçiliklerini wagt boýunça deňeşdirmek"),
            "temperature" to ("Ýer üstüniň temperaturasy" to "Gündizki ýylylyk ýagdaýy"),
            "darvaza" to ("Derweze krater obserwatoriýasy" to "Krater töweregindäki hemra subutnamalary")
        )
        else -> emptyMap()
    }
    val pair=labels[m.id] ?: return m
    return m.copy(title=pair.first,subtitle=pair.second)
}

@Composable private fun ExplorerScreen(c:LocaleCopy,language:String,modifier:Modifier,onSelect:(WatchModule)->Unit) {
    var query by remember { mutableStateOf("") }
    var filter by remember { mutableStateOf("ALL") }
    val translated=modules.map { localizeModule(it,language) }
    val filtered=translated.filter { (it.title+" "+it.subtitle+" "+it.id).contains(query,true) && (filter=="ALL" || it.status==filter || (filter=="PUBLISHED" && it.image!=null)) }
    LazyColumn(modifier,contentPadding=PaddingValues(bottom=20.dp),verticalArrangement=Arrangement.spacedBy(11.dp)) {
        item {
            Column(Modifier.padding(start=17.dp,end=17.dp,top=20.dp),verticalArrangement=Arrangement.spacedBy(7.dp)) {
                Text("NATIONAL GEOGRAPHY WORKSPACE",color=Gold,fontSize=9.sp,letterSpacing=1.4.sp)
                Text(c.modules,color=TextMain,fontSize=28.sp,fontWeight=FontWeight.Bold)
                Text("A guided atlas of Turkmenistan. Open a topic to see its evidence, source, interpretation and scientific limits.",color=Muted,fontSize=12.sp,lineHeight=18.sp)
                OutlinedTextField(value=query,onValueChange={query=it},modifier=Modifier.fillMaxWidth(),placeholder={Text(c.search,fontSize=12.sp)},leadingIcon={Icon(Icons.Default.Search,null)},singleLine=true,colors=OutlinedTextFieldDefaults.colors(focusedBorderColor=Gold,unfocusedBorderColor=Line,focusedTextColor=TextMain,unfocusedTextColor=TextMain,focusedLeadingIconColor=Gold,unfocusedLeadingIconColor=Muted))
                Row(horizontalArrangement=Arrangement.spacedBy(6.dp)) {
                    listOf("ALL","PUBLISHED","PARTIAL").forEach { tag ->
                        FilterChip(selected=filter==tag,onClick={filter=tag},label={Text(if(tag=="ALL") c.all else tag,fontSize=9.sp)},colors=FilterChipDefaults.filterChipColors(selectedContainerColor=SurfaceB,selectedLabelColor=Gold, labelColor=Muted),border=FilterChipDefaults.filterChipBorder(enabled=true,selected=filter==tag,borderColor=Line,selectedBorderColor=Gold))
                    }
                }
            }
        }
        items(filtered,key={it.id}) { module ->
            Card(Modifier.fillMaxWidth().padding(horizontal=16.dp).clickable{onSelect(module)},shape=RoundedCornerShape(13.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
                Column {
                    if(module.image!=null) AsyncImage(model=module.image,contentDescription=module.imageCaption,modifier=Modifier.fillMaxWidth().height(132.dp),contentScale=ContentScale.Crop)
                    Row(Modifier.padding(13.dp),verticalAlignment=Alignment.CenterVertically) {
                        Column(Modifier.weight(1f),verticalArrangement=Arrangement.spacedBy(4.dp)) {
                            Text(module.title,color=TextMain,fontSize=15.sp,fontWeight=FontWeight.SemiBold)
                            Text(module.subtitle,color=Muted,fontSize=10.sp)
                            Text(module.source,color=Dim,fontSize=9.sp,maxLines=1,overflow=TextOverflow.Ellipsis)
                        }
                        Column(horizontalAlignment=Alignment.End,verticalArrangement=Arrangement.spacedBy(7.dp)) {
                            Text(module.status,color=if(module.status=="PUBLISHED") Sage else Gold,fontSize=8.sp,fontWeight=FontWeight.Bold)
                            Icon(Icons.Default.ArrowForward,null,tint=Gold)
                        }
                    }
                }
            }
        }
        if(filtered.isEmpty()) item { Text("No matching geography topic.",Modifier.padding(20.dp),color=Muted) }
    }
}

@Composable private fun ModuleDetail(module:WatchModule,c:LocaleCopy,onBack:()->Unit) {
    val context=LocalContext.current
    LazyColumn(Modifier.fillMaxSize(),contentPadding=PaddingValues(bottom=24.dp),verticalArrangement=Arrangement.spacedBy(13.dp)) {
        item { TextButton(onClick=onBack,modifier=Modifier.padding(start=7.dp,top=7.dp)){Icon(Icons.Default.ArrowBack,null);Spacer(Modifier.width(5.dp));Text(c.modules)} }
        item {
            Column(Modifier.padding(horizontal=17.dp),verticalArrangement=Arrangement.spacedBy(7.dp)) {
                Text("TURKMENISTAN EXPLORER  /  "+module.id.uppercase(),color=Gold,fontSize=9.sp,letterSpacing=1.1.sp)
                Text(module.title,color=TextMain,fontSize=29.sp,lineHeight=33.sp,fontWeight=FontWeight.Bold)
                Text(module.subtitle,color=Muted,fontSize=13.sp)
            }
        }
        if(module.image!=null) item {
            Card(Modifier.fillMaxWidth().padding(horizontal=16.dp),shape=RoundedCornerShape(12.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
                Column {
                    AsyncImage(model=module.image,contentDescription=module.imageCaption,modifier=Modifier.fillMaxWidth().height(205.dp),contentScale=ContentScale.Fit)
                    Text(module.imageCaption,Modifier.padding(11.dp),color=Gold,fontSize=9.sp,letterSpacing=.5.sp)
                }
            }
        } else item {
            Card(Modifier.fillMaxWidth().padding(horizontal=16.dp),shape=RoundedCornerShape(12.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
                Column(Modifier.padding(16.dp),verticalArrangement=Arrangement.spacedBy(7.dp)) {
                    Icon(Icons.Default.Map,null,tint=Gold,modifier=Modifier.size(25.dp))
                    Text("MAP LAYER / DATA VIEW",color=Gold,fontSize=9.sp,fontWeight=FontWeight.Bold,letterSpacing=1.sp)
                    Text("Open the live geographic workspace to inspect this layer on the interactive map.",color=Muted,fontSize=12.sp)
                }
            }
        }
        item { DetailPanel(c.source,module.source,Icons.Default.Storage) }
        item { DetailPanel(c.meaning,module.explanation,Icons.Default.Visibility) }
        item { DetailPanel(c.limitation,module.limitation,Icons.Default.Info) }
        item { LayerLegend(module.id) }
        item {
            Card(Modifier.fillMaxWidth().padding(horizontal=16.dp),shape=RoundedCornerShape(12.dp),colors=CardDefaults.cardColors(containerColor=SurfaceB),border=BorderStroke(1.dp,Gold.copy(alpha=.35f))) {
                Column(Modifier.padding(14.dp),verticalArrangement=Arrangement.spacedBy(7.dp)) {
                    Text("EVIDENCE STATUS  ·  "+module.status,color=Gold,fontSize=9.sp,fontWeight=FontWeight.Bold)
                    Text("A catalogue entry or image preview is not, by itself, an independently validated environmental measurement.",color=Muted,fontSize=11.sp,lineHeight=17.sp)
                }
            }
        }
        item {
            Button(onClick={context.startActivity(Intent(Intent.ACTION_VIEW,Uri.parse(SITE+"#country-explorer")))},modifier=Modifier.fillMaxWidth().padding(horizontal=16.dp),colors=ButtonDefaults.buttonColors(containerColor=Gold,contentColor=Ink),shape=RoundedCornerShape(9.dp)) {
                Text(c.openSite,fontWeight=FontWeight.Bold,fontSize=11.sp);Spacer(Modifier.width(7.dp));Icon(Icons.Default.OpenInNew,null,modifier=Modifier.size(16.dp))
            }
        }
    }
}

@Composable private fun DetailPanel(title:String,body:String,icon:androidx.compose.ui.graphics.vector.ImageVector) {
    Card(Modifier.fillMaxWidth().padding(horizontal=16.dp),shape=RoundedCornerShape(12.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
        Row(Modifier.padding(14.dp),horizontalArrangement=Arrangement.spacedBy(11.dp)) {
            Icon(icon,null,tint=Gold,modifier=Modifier.size(19.dp))
            Column(verticalArrangement=Arrangement.spacedBy(5.dp)) { Text(title,color=Gold,fontSize=9.sp,fontWeight=FontWeight.Bold,letterSpacing=.8.sp);Text(body,color=TextMain,fontSize=12.sp,lineHeight=18.sp) }
        }
    }
}

@Composable private fun LayerLegend(id:String) {
    val entries=when(id) {
        "desertification" -> listOf(Color(0xFF8B4513) to "< 0.0 · water / non-vegetated",Color(0xFFD97706) to "0.0–0.2 · very sparse",Color(0xFFFACC15) to "0.2–0.4 · sparse vegetation",Color(0xFF84CC16) to "0.4–0.6 · moderate vegetation",Color(0xFF166534) to "> 0.6 · dense green vegetation")
        "water" -> listOf(Color(0xFF8B5E3C) to "≤ 0 · often non-water",Color(0xFF38BDF8) to "> 0 · often open water")
        "temperature" -> listOf(Color(0xFF2563EB) to "Cooler surface",Color(0xFFFDE047) to "Intermediate surface",Color(0xFFDC2626) to "Warmer surface")
        else -> emptyList()
    }
    if(entries.isNotEmpty()) Card(Modifier.fillMaxWidth().padding(horizontal=16.dp),shape=RoundedCornerShape(12.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
        Column(Modifier.padding(14.dp),verticalArrangement=Arrangement.spacedBy(9.dp)) {
            Text("COLOUR READING GUIDE · COMMON CONVENTION",color=Gold,fontSize=9.sp,fontWeight=FontWeight.Bold,letterSpacing=.8.sp)
            entries.forEach { (colour,label) ->
                Row(verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(9.dp)) {
                    Box(Modifier.size(18.dp).clip(RoundedCornerShape(4.dp)).background(colour).border(1.dp,Line,RoundedCornerShape(4.dp)))
                    Text(label,color=TextMain,fontSize=11.sp)
                }
            }
            Text("Illustrative interpretation only. The published raster's own colour bar, units and processing notes take priority; palettes may differ.",color=Dim,fontSize=10.sp,lineHeight=15.sp)
        }
    }
}

@Composable private fun GuideScreen(c:LocaleCopy,modifier:Modifier) {
    val context=LocalContext.current
    LazyColumn(modifier,contentPadding=PaddingValues(bottom=24.dp),verticalArrangement=Arrangement.spacedBy(12.dp)) {
        item {
            Column(Modifier.padding(start=17.dp,end=17.dp,top=21.dp),verticalArrangement=Arrangement.spacedBy(8.dp)) {
                Text(c.fieldGuide,color=Gold,fontSize=9.sp,letterSpacing=1.3.sp)
                Text("The Darvaza Gas Crater",color=TextMain,fontSize=28.sp,fontWeight=FontWeight.Bold)
                Text("What is known, what satellites have measured, and what remains uncertain.",color=Muted,fontSize=12.sp,lineHeight=18.sp)
            }
        }
        item {
            AsyncImage(model=RAW+"assets/crater-segmentation/S2A_MSIL2A_20260929T070321_R063_T40TFK_20260929T103026/candidate-preview.png",contentDescription="Sentinel-2 candidate preview",modifier=Modifier.fillMaxWidth().padding(horizontal=16.dp).height(180.dp).clip(RoundedCornerShape(12.dp)),contentScale=ContentScale.Crop)
        }
        item { DetailPanel("01 · WHAT IS IT?","A large gas crater in Turkmenistan's Karakum Desert. Natural gas reaches the surface and burns. It is not a volcano. Published descriptions give approximate dimensions of 60–70 metres wide and about 30 metres deep; these are not a new survey.",Icons.Default.Public) }
        item { DetailPanel("02 · HOW DID IT FORM?","The best-known explanation links the crater to Soviet-era gas exploration and a ground collapse above an underground cavity. The full event is not documented consistently in public records.",Icons.Default.Landscape) }
        item { DetailPanel("03 · WHEN DID IT FORM?","Accounts cite both 1963 and 1971. A Landsat image confirms the crater existed by 25 October 1972, but does not establish its exact formation date.",Icons.Default.History) }
        item { DetailPanel("04 · WHEN DID THE FIRE START?","A 2026 satellite study found no clear sign of lasting fire in an image from 20 September 1987 and signs of burning in an image from 27 February 1988. This bounds the start of the long-lasting fire; it does not identify an exact day.",Icons.Default.LocalFireDepartment) }
        item { DetailPanel("05 · WHAT HAVE SATELLITES FOUND?","A 2026 study identified 44 methane plumes between 2020 and 2025. Estimated release rates for those observed plumes were about 1–3 tonnes per hour. A plume is gas carried by wind, not a direct image of the underground reservoir.",Icons.Default.SatelliteAlt) }
        item { DetailPanel("06 · METHANE ESTIMATE","The study estimated about 71,000 ± 21,000 tonnes of methane released during 2020–2025. This is an estimate with uncertainty, not an exact count.",Icons.Default.Science) }
        item { DetailPanel("07 · WHAT REMAINS UNKNOWN?","The exact collapse history, underground gas pathways, gas flow through each opening, and long-term outcome of gas-control efforts remain incompletely documented.",Icons.Default.HelpOutline) }
        item { DetailPanel("SCIENTIFIC LIMIT","Controlling a gas crater is a specialist industrial problem. This guide is educational, not instructions for approaching or intervening at the crater.",Icons.Default.Warning) }
        item {
            Button(onClick={context.startActivity(Intent(Intent.ACTION_VIEW,Uri.parse("https://doi.org/10.1029/2025GL120321")))},modifier=Modifier.fillMaxWidth().padding(horizontal=16.dp),colors=ButtonDefaults.buttonColors(containerColor=Gold,contentColor=Ink)) { Text("OPEN 2026 SATELLITE STUDY  ↗",fontWeight=FontWeight.Bold,fontSize=10.sp) }
        }
    }
}

@Composable private fun AboutScreen(c:LocaleCopy,modifier:Modifier) {
    val context=LocalContext.current
    LazyColumn(modifier,contentPadding=PaddingValues(18.dp),verticalArrangement=Arrangement.spacedBy(12.dp)) {
        item { Text("THE PROJECT",color=Gold,fontSize=9.sp,letterSpacing=1.5.sp);Text("Darvaza Watch",color=TextMain,fontSize=30.sp,fontWeight=FontWeight.Bold);Text("An environmental observatory focused on the Darvaza gas crater and a geographic explorer for Turkmenistan.",color=Muted,fontSize=13.sp,lineHeight=19.sp) }
        item { DetailPanel("PROJECT PRINCIPLE","Discovery is not analysis. Satellite catalogue records identify available scenes; processing, quality control, uncertainty estimation and independent validation are needed before publishing environmental measurements.",Icons.Default.Science) }
        item { DetailPanel("DATA CATALOGUE","The app reads the published manifest from Hugging Face with a GitHub raw fallback and caches the last successful response on the device.",Icons.Default.CloudSync) }
        item { DetailPanel("OFFLINE BEHAVIOUR","The last successfully downloaded catalogue remains available offline. Live maps and large raster datasets still require a network connection.",Icons.Default.CloudOff) }
        item { DetailPanel("SOURCE CODE","github.com/Emir731/Darvaza-Data",Icons.Default.Code) }
        item {
            OutlinedButton(onClick={context.startActivity(Intent(Intent.ACTION_VIEW,Uri.parse("https://github.com/Emir731/Darvaza-Data")))},modifier=Modifier.fillMaxWidth(),colors=ButtonDefaults.outlinedButtonColors(contentColor=Gold),border=BorderStroke(1.dp,Line)) { Text("OPEN SOURCE REPOSITORY ↗") }
        }
    }
}

@Composable private fun MapScreen(c:LocaleCopy,modifier:Modifier) {
    val context=LocalContext.current
    val mapView=remember {
        Configuration.getInstance().userAgentValue=context.packageName
        MapView(context).apply {
            setTileSource(TileSourceFactory.MAPNIK)
            setMultiTouchControls(true)
            controller.setZoom(10.5)
            controller.setCenter(GeoPoint(40.2524,58.4393))
            overlays.add(Marker(this).apply {
                position=GeoPoint(40.2524,58.4393)
                setAnchor(Marker.ANCHOR_CENTER,Marker.ANCHOR_BOTTOM)
                title="Darvaza Gas Crater"
                snippet="40.2524° N · 58.4393° E · Turkmenistan"
            })
        }
    }
    val lifecycleOwner=LocalLifecycleOwner.current
    DisposableEffect(lifecycleOwner,mapView) {
        val observer=LifecycleEventObserver { _,event ->
            when(event) {
                Lifecycle.Event.ON_RESUME -> mapView.onResume()
                Lifecycle.Event.ON_PAUSE -> mapView.onPause()
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer); mapView.onDetach() }
    }
    val ctx=LocalContext.current
    LazyColumn(modifier,contentPadding=PaddingValues(bottom=22.dp),verticalArrangement=Arrangement.spacedBy(13.dp)) {
        item {
            Column(Modifier.padding(start=18.dp,end=18.dp,top=22.dp),verticalArrangement=Arrangement.spacedBy(8.dp)) {
                Text("FIELD LOCATION / WGS84",color=Gold,fontSize=9.sp,letterSpacing=1.4.sp,fontWeight=FontWeight.Bold)
                Text("Darvaza field map",color=TextMain,fontSize=27.sp,fontWeight=FontWeight.Bold)
                Text("Explore the crater location on an interactive OpenStreetMap base map. The pin marks the project area; it is not a measurement layer.",color=Muted,fontSize=12.sp,lineHeight=18.sp)
            }
        }
        item {
            Card(Modifier.fillMaxWidth().padding(horizontal=14.dp),shape=RoundedCornerShape(14.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
                Column {
                    AndroidView(factory={mapView},modifier=Modifier.fillMaxWidth().height(390.dp),update={it.invalidate()})
                    Row(Modifier.fillMaxWidth().padding(13.dp),verticalAlignment=Alignment.CenterVertically) {
                        Icon(Icons.Default.LocationOn,null,tint=Gold)
                        Spacer(Modifier.width(8.dp))
                        Column(Modifier.weight(1f)) {
                            Text("DARVAZA GAS CRATER",color=TextMain,fontSize=10.sp,fontWeight=FontWeight.Bold,letterSpacing=.7.sp)
                            Text("40.2524° N · 58.4393° E",color=Muted,fontSize=10.sp)
                        }
                        Text("© OpenStreetMap contributors",color=Muted,fontSize=8.sp,fontWeight=FontWeight.Medium)
                    }
                }
            }
        }
        item { DetailPanel("MAP DATA & LIMITS","Base map © OpenStreetMap contributors. Internet access is required to load map tiles. The marker identifies the project location only; it is not a surveyed crater boundary and does not show live environmental measurements.",Icons.Default.Info) }
        item {
            Button(onClick={ctx.startActivity(Intent(Intent.ACTION_VIEW,Uri.parse(SITE+"#country-explorer")))},modifier=Modifier.fillMaxWidth().padding(horizontal=16.dp),colors=ButtonDefaults.buttonColors(containerColor=Gold,contentColor=Ink)) {
                Text("OPEN FULL INTERACTIVE EXPLORER",fontWeight=FontWeight.Bold,fontSize=11.sp);Spacer(Modifier.width(7.dp));Icon(Icons.Default.OpenInNew,null,modifier=Modifier.size(16.dp))
            }
        }
    }
}

private suspend fun fetchManifest():String? = withContext(Dispatchers.IO) {
    val urls=listOf("https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/manifest.json?download=true",RAW+"manifest.json")
    for(address in urls) {
        var connection:HttpURLConnection?=null
        try {
            connection=(URL(address).openConnection() as HttpURLConnection).apply {
                connectTimeout=9000;readTimeout=15000;requestMethod="GET"
                setRequestProperty("Accept","application/json");setRequestProperty("User-Agent","DarvazaWatch-Android/3.0")
            }
            if(connection.responseCode in 200..299) {
                val body=connection.inputStream.bufferedReader().use{it.readText()}
                if(body.isNotBlank() && JSONObject(body).has("observations")) return@withContext body
            }
        } catch(_:Exception) { } finally { connection?.disconnect() }
    }
    null
}

private fun parseManifest(raw:String):WatchData = try {
    val root=JSONObject(raw)
    val observations=root.optJSONArray("observations")
    val sources=root.optJSONArray("sources")
    val stats=root.optJSONObject("statistics")
    val processed=stats?.optInt("processed_scenes",-1) ?: -1
    val assets=stats?.optInt("raster_assets",-1) ?: -1
    val names=buildList { if(sources!=null) for(i in 0 until sources.length()) { val s=sources.optJSONObject(i) ?: continue; add(s.optString("name",s.optString("id","Unknown source"))) } }
    var processedCount=if(processed>=0) processed else 0
    var assetCount=if(assets>=0) assets else 0
    if(processed<0 && observations!=null) for(i in 0 until observations.length()) {
        val item=observations.optJSONObject(i) ?: continue
        if(item.optString("processed_at").isNotBlank() && item.optString("processed_at")!="null") processedCount++
        assetCount += item.optJSONArray("assets")?.length() ?: 0
    }
    WatchData(observations?.length() ?: 0,processedCount,assetCount,sources?.length() ?: 0,root.optString("generated_at","Unknown"),names,if(observations==null) "The published file did not contain an observation catalogue." else "Published project manifest loaded successfully.")
} catch(_:Exception) { WatchData(note="The downloaded catalogue could not be parsed. The previous cached snapshot is preserved.") }
