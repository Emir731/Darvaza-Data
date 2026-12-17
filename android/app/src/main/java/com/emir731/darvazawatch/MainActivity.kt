package com.emir731.darvazawatch

import android.os.Bundle
import android.content.Intent
import android.net.Uri
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.CloudSync
import androidx.compose.material.icons.filled.Explore
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

private val Ink = Color(0xFF101915)
private val Panel = Color(0xFF19251F)
private val Amber = Color(0xFFE4B35B)
private val Muted = Color(0xFFA8B4AA)
private val Green = Color(0xFF82B58A)

private data class WatchData(
    val observations: Int = 0,
    val processed: Int = 0,
    val assets: Int = 0,
    val sources: Int = 0,
    val generatedAt: String = "Not synced",
    val sourceNames: List<String> = emptyList(),
    val note: String = "Connect to the internet to load the published catalogue."
)

private data class WatchModule(
    val id: String,
    val title: String,
    val summary: String,
    val source: String,
    val detail: String,
    val status: String
)

private val modules = listOf(
    WatchModule("topography","Topographic Explorer","Explore mountains, plateaus and plains.","Esri World Hillshade · multi-source","Hillshade shows terrain shape through light and shadow. It is not an elevation-value map; dark does not automatically mean low.","PARTIAL"),
    WatchModule("desertification","Desertification Mapping","Compare satellite vegetation conditions.","NASA MODIS Terra NDVI · about 250 m","NDVI is a vegetation-greenness index, not a direct desertification measurement. Season, water, cloud and soil can affect the signal.","PARTIAL"),
    WatchModule("rivers","River & Water Network","Explore mapped rivers, canals and streams.","OpenStreetMap contributors · ODbL","Mapped river lines are geographic records, not live measurements of water flow.","PARTIAL"),
    WatchModule("water","Groundwater & Surface Water","Explore surface-water history and regional groundwater context.","JRC Global Surface Water · 1984–2024; WHYMAP","Historical surface-water occurrence is not a current water level. Regional groundwater basins do not measure local well depth.","PARTIAL"),
    WatchModule("land-cover","Land Cover Map","Explore satellite land-cover classes.","ESA WorldCover · 10 m · 2021","This is a 2021 reference classification, not live land cover. Differences between product versions may reflect classification updates.","PARTIAL"),
    WatchModule("geology","Geological Explorer","Inspect mapped faults and geological units.","GEM Global Active Faults · Macrostrat","The fault layer is not a complete geological map and does not forecast earthquakes. Geological map scales vary by location.","PARTIAL"),
    WatchModule("elevation-3d","Elevation 3D Map","Explore a sampled three-dimensional terrain model.","Copernicus DEM GLO-30; GLO-90 fallback","The national mesh is simplified. Copernicus DEM is a surface model, not a bare-earth engineering terrain model.","PARTIAL"),
    WatchModule("caspian-coast","Caspian Coastal Geography","Inspect historical surface-water patterns on the Caspian coast.","JRC Global Surface Water · 1984–2024","Historical water occurrence is not a survey-grade, dated shoreline-retreat measurement.","PARTIAL"),
    WatchModule("climate","Climate Geography","Explore precipitation and compare city climate series.","NASA GPM IMERG; ERA5-Land","Reanalysis and satellite estimates are not the same as direct weather-station measurements.","PARTIAL"),
    WatchModule("change-detection","Geographic Change Detection","Compare satellite vegetation observations across dates.","NASA MODIS Terra NDVI · 250 m","Visual differences can help identify areas for investigation, but NDVI alone does not prove environmental change or its cause.","PARTIAL"),
    WatchModule("temperature","Temperature Explorer","Explore daytime land-surface temperature.","NASA MODIS Terra daily daytime LST · about 1 km","Land-surface temperature is not air temperature and is not the temperature of the Darvaza fire.","PARTIAL"),
    WatchModule("darvaza","Darvaza Watch","Explore satellite observations focused on the gas crater.","Landsat · Sentinel · VIIRS / MODIS","Satellite observations provide evidence about the area, but hotspot detections are not a direct crater-temperature measurement. Some boundaries remain experimental.","PROJECT CORE")
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = android.graphics.Color.rgb(16,25,21)
        window.navigationBarColor = android.graphics.Color.rgb(16,25,21)
        val prefs = getSharedPreferences("darvaza_native", MODE_PRIVATE)
        val cached = prefs.getString("manifest", null)
        setContent {
            var data by remember { mutableStateOf(cached?.let(::parseManifest) ?: WatchData()) }
            var loading by remember { mutableStateOf(false) }
            var selectedTab by remember { mutableStateOf(0) }
            var selectedModule by remember { mutableStateOf<WatchModule?>(null) }
            val scope = rememberCoroutineScope()
            suspend fun sync() {
                loading = true
                val result = withContext(Dispatchers.IO) { fetchManifest() }
                if (result != null) {
                    prefs.edit().putString("manifest", result).apply()
                    data = parseManifest(result)
                } else if (data.observations == 0) {
                    data = data.copy(note = "Could not reach the published catalogue. Check your connection and retry.")
                }
                loading = false
            }
            LaunchedEffect(Unit) { if (cached == null) sync() }
            MaterialTheme(colorScheme = darkColorScheme(
                primary = Amber, secondary = Green, background = Ink, surface = Panel,
                onBackground = Color(0xFFF2F3ED), onSurface = Color(0xFFF2F3ED)
            )) {
                Surface(Modifier.fillMaxSize(), color = Ink) {
                    Column {
                        if (selectedModule != null) {
                            ModuleDetail(selectedModule!!, onBack = { selectedModule = null })
                        } else {
                            Header(loading, onSync = { scope.launch { sync() } })
                            when (selectedTab) {
                                0 -> Overview(data, loading, modifier = Modifier.weight(1f), onSync = { scope.launch { sync() } }, onModules = { selectedTab = 1 })
                                1 -> ModuleList(modifier = Modifier.weight(1f), onSelect = { selectedModule = it })
                                2 -> GuideScreen()
                                else -> AboutScreen()
                            }
                            NavigationBar(containerColor = Panel, contentColor = Amber) {
                                NavigationBarItem(selected = selectedTab == 0, onClick = { selectedTab = 0 }, icon = { Icon(Icons.Default.Home, null) }, label = { Text("Overview") })
                                NavigationBarItem(selected = selectedTab == 1, onClick = { selectedTab = 1 }, icon = { Icon(Icons.Default.Explore, null) }, label = { Text("Modules") })
                                NavigationBarItem(selected = selectedTab == 2, onClick = { selectedTab = 2 }, icon = { Icon(Icons.Default.Info, null) }, label = { Text("Crater guide") })
                                NavigationBarItem(selected = selectedTab == 3, onClick = { selectedTab = 3 }, icon = { Icon(Icons.Default.Home, null) }, label = { Text("About") })
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable private fun Header(loading: Boolean, onSync: () -> Unit) {
    Row(Modifier.fillMaxWidth().background(Panel).padding(horizontal = 20.dp, vertical = 16.dp), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) {
            Text("DARVAZA WATCH", color = Amber, fontSize = 12.sp, fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
            Text("Environmental Observatory", color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
        }
        IconButton(onClick = onSync, enabled = !loading) { if (loading) CircularProgressIndicator(Modifier.size(22.dp), color = Amber, strokeWidth = 2.dp) else Icon(Icons.Default.CloudSync, "Sync catalogue", tint = Amber) }
    }
}

@Composable private fun Overview(data: WatchData, loading: Boolean, modifier: Modifier = Modifier, onSync: () -> Unit, onModules: () -> Unit) {
    val context = LocalContext.current
    LazyColumn(modifier, contentPadding = PaddingValues(18.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        item {
            Text("DARVAZA, TURKMENISTAN", color = Amber, fontSize = 11.sp, letterSpacing = 1.8.sp)
            Text("Environmental\nWatch", color = Color.White, fontSize = 32.sp, lineHeight = 36.sp, fontWeight = FontWeight.Bold)
            Text("Satellite-based environmental monitoring and geographic exploration.", color = Muted, fontSize = 14.sp)
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                MetricCard("OBSERVATIONS", data.observations.toString(), Modifier.weight(1f))
                MetricCard("PROCESSED", data.processed.toString(), Modifier.weight(1f))
            }
            Spacer(Modifier.height(10.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                MetricCard("RASTER ASSETS", data.assets.toString(), Modifier.weight(1f))
                MetricCard("DATA SOURCES", data.sources.toString(), Modifier.weight(1f))
            }
        }
        item {
            Card(colors = CardDefaults.cardColors(containerColor = Panel), shape = RoundedCornerShape(16.dp)) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("PUBLISHED DATA CATALOGUE", color = Amber, fontSize = 11.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.sp)
                    Text(data.note, color = Muted, fontSize = 13.sp)
                    Text("Catalogue snapshot: ${data.generatedAt}", color = Muted, fontSize = 11.sp)
                    Button(onClick = onSync, enabled = !loading, colors = ButtonDefaults.buttonColors(containerColor = Amber, contentColor = Ink)) {
                        Icon(Icons.Default.Refresh, null); Spacer(Modifier.width(8.dp)); Text(if (loading) "Updating…" else "Refresh published data")
                    }
                }
            }
        }
        item {
            Text("OBSERVATION SOURCES", color = Amber, fontSize = 11.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.2.sp)
            Text(if (data.sourceNames.isEmpty()) "Source metadata appears after the first successful sync." else data.sourceNames.joinToString("  ·  "), color = Muted, fontSize = 12.sp)
        }
        item {
            Card(Modifier.fillMaxWidth().clickable(onClick = onModules), colors = CardDefaults.cardColors(containerColor = Panel), shape = RoundedCornerShape(16.dp)) {
                Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) { Text("12 GEOGRAPHY MODULES", color = Amber, fontWeight = FontWeight.Bold); Text("Open native module catalogue", color = Muted, fontSize = 12.sp) }
                    Text("→", color = Amber, fontSize = 24.sp)
                }
            }
        }
        item {
            Card(Modifier.fillMaxWidth().clickable { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://emir731.github.io/Darvaza-Data/"))) }, colors = CardDefaults.cardColors(containerColor = Panel), shape = RoundedCornerShape(16.dp)) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("FULL INTERACTIVE OBSERVATORY", color = Amber, fontWeight = FontWeight.Bold)
                    Text("Open the website for interactive maps, satellite imagery, raster comparisons and the full analysis workspace.", color = Muted, fontSize = 12.sp)
                    Text("OPEN WEBSITE ↗", color = Amber, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
        item { Text("Data is presented with source limitations. A published catalogue record is not proof that its raster was processed or independently validated.", color = Muted, fontSize = 11.sp) }
    }
}

@Composable private fun MetricCard(label: String, value: String, modifier: Modifier = Modifier) {
    Card(modifier, colors = CardDefaults.cardColors(containerColor = Panel), shape = RoundedCornerShape(14.dp)) {
        Column(Modifier.padding(14.dp)) {
            Text(label, color = Muted, fontSize = 10.sp, fontWeight = FontWeight.Bold, letterSpacing = .7.sp)
            Text(value, color = Color.White, fontSize = 26.sp, fontWeight = FontWeight.Bold)
        }
    }
}

@Composable private fun ModuleList(modifier: Modifier = Modifier, onSelect: (WatchModule) -> Unit) {
    LazyColumn(modifier, contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        item { Text("TURKMENISTAN EXPLORER", color = Amber, fontSize = 11.sp, letterSpacing = 1.5.sp); Text("Geography modules", color = Color.White, fontSize = 28.sp, fontWeight = FontWeight.Bold); Text("Choose a module to inspect its source and scientific limits.", color = Muted, fontSize = 13.sp) }
        items(modules) { module ->
            Card(Modifier.fillMaxWidth().clickable { onSelect(module) }, colors = CardDefaults.cardColors(containerColor = Panel), shape = RoundedCornerShape(14.dp)) {
                Column(Modifier.padding(15.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(module.title, Modifier.weight(1f), color = Color.White, fontWeight = FontWeight.SemiBold)
                        Text(module.status, color = Amber, fontSize = 9.sp, fontWeight = FontWeight.Bold)
                    }
                    Text(module.summary, color = Muted, fontSize = 12.sp)
                }
            }
        }
    }
}

@Composable private fun ModuleDetail(module: WatchModule, onBack: () -> Unit) {
    val context = LocalContext.current
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(18.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        item { TextButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, null); Spacer(Modifier.width(6.dp)); Text("All modules") } }
        item { Text(module.id.uppercase(), color = Amber, fontSize = 11.sp, letterSpacing = 1.5.sp) }
        item { Text(module.title, color = Color.White, fontSize = 30.sp, fontWeight = FontWeight.Bold, lineHeight = 34.sp) }
        item { Text(module.summary, color = Muted) }
        item { InfoPanel("DATA SOURCE", module.source) }
        item { InfoPanel("WHAT THE DATA MEANS", module.detail) }
        item { InfoPanel("CURRENT APP STATUS", "Native module information screen is implemented. Interactive native map layers and raster rendering are not yet ported; use the full website for those tools.") }
        item { Text("Scientific status: ${module.status}. Do not interpret a partial module as a completed measurement.", color = Muted, fontSize = 11.sp) }
        item {
            OutlinedButton(onClick = { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://emir731.github.io/Darvaza-Data/#country-explorer"))) }) {
                Text("Open interactive map workspace ↗")
            }
        }
    }
}

@Composable private fun InfoPanel(title: String, body: String) {
    Card(colors = CardDefaults.cardColors(containerColor = Panel), shape = RoundedCornerShape(14.dp)) {
        Column(Modifier.padding(15.dp), verticalArrangement = Arrangement.spacedBy(7.dp)) {
            Text(title, color = Amber, fontSize = 10.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.sp)
            Text(body, color = Color(0xFFE0E5DF), fontSize = 13.sp, lineHeight = 19.sp)
        }
    }
}

@Composable private fun GuideScreen() {
    val context = LocalContext.current
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item {
            Text("FIELD GUIDE · GEOLOGY & ATMOSPHERE", color = Amber, fontSize = 10.sp, letterSpacing = 1.2.sp)
            Text("The Darvaza Gas Crater", color = Color.White, fontSize = 28.sp, fontWeight = FontWeight.Bold)
            Text("What is known, what satellites have measured and what remains uncertain.", color = Muted, fontSize = 13.sp)
        }
        item { InfoPanel("WHAT IS IT?", "A large gas crater in Turkmenistan's Karakum Desert. Natural gas reaches the surface and burns. It is not a volcano. Published descriptions give approximate dimensions of 60–70 metres wide and about 30 metres deep; these are not a new survey.") }
        item { InfoPanel("HOW DID IT FORM?", "The best-known explanation links the crater to Soviet-era gas exploration and a ground collapse above an underground cavity. The full event is not documented consistently in public records.") }
        item { InfoPanel("WHEN DID IT FORM?", "Accounts cite both 1963 and 1971. A Landsat image confirms the crater existed by 25 October 1972, but does not establish its exact formation date.") }
        item { InfoPanel("WHEN DID THE FIRE START?", "A 2026 satellite study found no clear sign of lasting fire in an image from 20 September 1987 and signs of burning in an image from 27 February 1988. This bounds the start of the long-lasting fire; it does not identify an exact day or person.") }
        item { InfoPanel("WHAT HAVE SATELLITES FOUND?", "A 2026 study identified 44 methane plumes between 2020 and 2025. Estimated release rates for those observed plumes were about 1–3 tonnes per hour. A plume is gas carried by wind, not a direct image of the underground reservoir.") }
        item { InfoPanel("METHANE ESTIMATE", "The study estimated about 71,000 ± 21,000 tonnes of methane released during 2020–2025. This is an estimate with uncertainty, not an exact count. Lifetime totals are model-based extrapolations.") }
        item { InfoPanel("DOES BURNING REMOVE THE IMPACT?", "Complete methane combustion mainly produces carbon dioxide and water vapour. Some methane may escape without burning. Smaller visible flames do not automatically prove that methane emissions have fallen.") }
        item { InfoPanel("WHAT IS STILL UNKNOWN?", "The exact collapse history, the full underground gas pathways, the gas flow through each opening, and the long-term outcome of gas-control efforts remain incompletely documented.") }
        item { InfoPanel("SAFETY & SCIENTIFIC LIMIT", "Controlling a gas crater is a specialist industrial problem. Extinguishing visible flames is not the same as stopping gas flow. This guide is educational, not instructions for approaching or intervening at the crater.") }
        item { InfoPanel("PRIMARY RESEARCH", "Valverde et al. (2026), Geophysical Research Letters. DOI: 10.1029/2025GL120321") }
        item {
            Button(onClick = { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://doi.org/10.1029/2025GL120321"))) }, colors = ButtonDefaults.buttonColors(containerColor = Amber, contentColor = Ink)) {
                Text("Open 2026 satellite study ↗")
            }
        }
        item {
            OutlinedButton(onClick = { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://emir731.github.io/Darvaza-Data/#crater-guide"))) }) {
                Text("Open full crater guide on website")
            }
        }
    }
}

@Composable private fun AboutScreen() {
    Column(Modifier.fillMaxSize().padding(20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Text("ABOUT THE PROJECT", color = Amber, fontSize = 11.sp, letterSpacing = 1.5.sp)
        Text("Darvaza Watch", color = Color.White, fontSize = 30.sp, fontWeight = FontWeight.Bold)
        Text("An environmental observatory focused on the Darvaza gas crater and a geographic explorer for Turkmenistan.", color = Muted)
        InfoPanel("SOURCE CODE", "github.com/Emir731/Darvaza-Data")
        InfoPanel("DATA CATALOGUE", "The app reads the published manifest from the project repository and caches the last successful response on the device.")
        InfoPanel("OFFLINE BEHAVIOUR", "The latest successfully downloaded catalogue remains available after the network connection is lost. Live maps and large raster datasets still require their own offline packages.")
        InfoPanel("SCIENTIFIC INTEGRITY", "The app keeps source descriptions and limitations visible. It does not turn catalogue discovery records into processed observations.")
    }
}

private suspend fun fetchManifest(): String? = withContext(Dispatchers.IO) {
    val urls = listOf(
        "https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/manifest.json?download=true",
        "https://raw.githubusercontent.com/Emir731/Darvaza-Data/main/manifest.json"
    )
    for (address in urls) {
        var connection: HttpURLConnection? = null
        try {
            connection = (URL(address).openConnection() as HttpURLConnection).apply {
                connectTimeout = 9000
                readTimeout = 15000
                requestMethod = "GET"
                setRequestProperty("Accept", "application/json")
                setRequestProperty("User-Agent", "DarvazaWatch-Android/2.0")
            }
            if (connection.responseCode in 200..299) {
                val body = connection.inputStream.bufferedReader().use { it.readText() }
                if (body.isNotBlank() && JSONObject(body).has("observations")) return@withContext body
            }
        } catch (_: Exception) {
        } finally { connection?.disconnect() }
    }
    null
}

private fun parseManifest(raw: String): WatchData = try {
    val root = JSONObject(raw)
    val observations = root.optJSONArray("observations")
    val sources = root.optJSONArray("sources")
    val products = root.optJSONObject("products")
    val processed = root.optJSONObject("statistics")?.optInt("processed_scenes", -1) ?: -1
    val assets = root.optJSONObject("statistics")?.optInt("raster_assets", -1) ?: -1
    val sourceNames = buildList {
        if (sources != null) for (i in 0 until sources.length()) {
            val source = sources.optJSONObject(i) ?: continue
            add(source.optString("name", source.optString("id", "Unknown source")))
        }
    }
    var processedCount = if (processed >= 0) processed else 0
    var assetCount = if (assets >= 0) assets else 0
    if (processed < 0 && observations != null) for (i in 0 until observations.length()) {
        val item = observations.optJSONObject(i) ?: continue
        if (item.optString("processed_at").isNotBlank() && item.optString("processed_at") != "null") processedCount++
        val assetsArray = item.optJSONArray("assets")
        if (assetsArray != null) assetCount += assetsArray.length()
    }
    WatchData(
        observations = observations?.length() ?: 0,
        processed = processedCount,
        assets = assetCount,
        sources = sources?.length() ?: 0,
        generatedAt = root.optString("generated_at", "Unknown"),
        sourceNames = sourceNames,
        note = if (observations == null) "The published file did not contain an observation catalogue." else "Loaded the published project manifest successfully."
    )
} catch (_: Exception) {
    WatchData(note = "The downloaded catalogue could not be parsed. The previous cached snapshot is preserved.")
}
