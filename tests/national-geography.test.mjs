import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const catalogue = JSON.parse(readFileSync(new URL("../geography/catalog.json", import.meta.url), "utf8"));
const expected = [
  "topography", "desertification", "rivers", "water", "land-cover", "geology",
  "elevation-3d", "caspian-coast", "climate", "change-detection", "temperature", "darvaza"
];

test("national geography catalogue contains exactly the twelve required modules", () => {
  const ids = catalogue.modules.map(module => module.id);
  assert.equal(ids.length, 12);
  assert.deepEqual([...ids].sort(), [...expected].sort());
  assert.equal(new Set(ids).size, ids.length);
});

test("every module has a source description and a scientifically bounded summary", () => {
  for (const module of catalogue.modules) {
    assert.ok(module.name, module.id + " has a name");
    assert.ok(module.summary, module.id + " has a summary");
    assert.ok(Array.isArray(module.datasets) && module.datasets.length, module.id + " has source metadata");
    for (const dataset of module.datasets) {
      for (const key of ["name", "provider", "resolution", "url", "license", "limitations"]) {
        assert.ok(dataset[key], module.id + " dataset missing " + key);
      }
      assert.equal(new URL(dataset.url).protocol, "https:");
    }
  }
});

test("topography module exposes the published numeric Copernicus DEM raster", () => {
  const topography = catalogue.modules.find(module => module.id === "topography");
  assert.equal(topography.type, "dem");
  assert.equal(topography.status, "available");
  assert.equal(topography.datasets[0].name, "Copernicus DEM GLO-30 public COG");
  assert.match(topography.datasets[0].url, /copernicus-dem-30m/);
  assert.match(topography.display_note, /numeric raster elevations in metres/);
  assert.match(topography.display_note, /720 × 540/);
  assert.match(topography.display_note, /not a 30 m national display/);
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /function makeElevationRasterLayer/);
  assert.match(script, /record\.id==="topography"\|\|record\.type==="dem"/);
  assert.match(script, /L\.imageOverlay/);
  assert.match(script, /COPERNICUS DEM · RASTER READY/);
  assert.match(script, /DEM DATA UNAVAILABLE/);
  assert.match(script, /Copernicus DEM · sampled grid value/);
  assert.match(script, /dem-legend-ramp/);
});
test("climate catalogue documents the published 1991–2020 normals tool", () => {
  const climate = catalogue.modules.find(module => module.id === "climate");
  assert.match(climate.display_note, /1991–2020 reference climatology/);
  assert.match(climate.display_note, /not official station normals/);
  assert.match(climate.display_note, /ERA5-Land/);
  assert.match(climate.display_note, /ERA5/);
  assert.match(climate.display_note, /separate completeness counts/);
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /1991–2020 ERA5-Land \/ ERA5 reference climatology/);
});

test("GeoJSON country filter retains features whose geometry crosses the country between outside vertices", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /const longitudes=coords\.map\(point=>point\[0\]\)/);
  assert.match(script, /const latitudes=coords\.map\(point=>point\[1\]\)/);
  assert.match(script, /east>=52 && west<=67\.5 && north>=35 && south<=43/);
  assert.doesNotMatch(script, /coords\.some\(\(\[lon,lat\]\)=>lon>=52/);
});

test("all configured live layers use supported HTTPS service types", () => {
  for (const module of catalogue.modules.filter(item => item.type)) {
    assert.ok(["tile", "wms", "manifest", "geojson", "dem"].includes(module.type), module.id + " unsupported layer type");
    if (module.type !== "dem") assert.equal(new URL(module.url.replace("{z}", "1").replace("{x}", "1").replace("{y}", "1")).protocol, "https:");
    if (module.type === "dem") assert.equal(module.id, "topography");
    if (module.type === "wms") assert.ok(module.layers, module.id + " missing WMS layer name");
    if (module.type === "geojson") assert.ok(new URL(module.url).pathname.endsWith(".geojson"), module.id + " missing GeoJSON endpoint");
    if (module.type === "manifest") assert.match(module.url, /manifest\.json/);
  }
});

test("website loads the explorer stylesheet and versioned script", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const versionedAssets = [
    html.match(/country-explorer\.css\?v=(20\d{6}-[a-z0-9-]+)/)?.[1],
    html.match(/country-explorer\.js\?v=(20\d{6}-[a-z0-9-]+)/)?.[1],
    html.match(/app\.js\?v=(20\d{6}-[a-z0-9-]+)/)?.[1]
  ];
  assert.ok(versionedAssets.every(Boolean), "all explorer and app assets must have date-based cache versions");
  assert.equal(new Set(versionedAssets).size, versionedAssets.length, "each independently updated asset must have its own cache version");
  assert.ok(versionedAssets.every(version => /^20\d{6}-[a-z0-9-]+$/.test(version)), "asset versions must retain the documented date-and-label format");
});

test("live data feeds bypass stale CDN caches", () => {
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const explorer = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(app, /liveUrl\.searchParams\.set\("_",String\(Date\.now\(\)\)\)/);
  assert.match(app, /fetch\(liveUrl\.href,\{cache:"no-store"/);
  assert.match(explorer, /freshUrl\.searchParams\.set\("_",String\(Date\.now\(\)\)\)/);
  assert.match(explorer, /fetch\(freshUrl\.href,\{cache:"no-store"/);
});

test("explorer contains interactive elevation mesh and climate series tools", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /async function loadTerrainMesh/);
  assert.match(script, /async function loadClimateSeries/);
  assert.match(script, /getContext\("webgl"/);
  assert.match(script, /verticalScale=8/);
  const terrainStart = script.indexOf("async function loadTerrainMesh");
  const terrainRenderer = script.slice(terrainStart, script.indexOf("const canvas=document.createElement(\"canvas\")", terrainStart));
  assert.equal(terrainRenderer.includes("Math.min(..."), false);
  assert.equal(terrainRenderer.includes("Math.max(..."), false);
  assert.ok(script.includes("new Uint32Array(indices)"));
  assert.ok(script.includes("gl.UNSIGNED_INT"));
  assert.match(script, /\(\(values\[index\]-min\)\/1000\)\/horizontalSpanKm/);
  assert.equal(catalogue.modules.find(module => module.id === "desertification")?.layers, "MODIS_Terra_NDVI_8Day");
});

test("waterway layer has an Overpass fallback and retries transient failures", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /async function loadGeoJsonRecord/);
  assert.match(script, /overpass-api\.de/);
  assert.match(script, /attempt<6/);
});

test("dynamic terrain and climate analysis captions have Turkmen translations", () => {
  const translations = readFileSync(new URL("../i18n.js", import.meta.url), "utf8");
  for (const phrase of [
    "in-country raster samples",
    "mean sampled slope",
    "vertical display scale 8×",
    "Country-clipped mesh sampled from Copernicus DEM GLO-30 public COG raster data.",
    "RASTER MESH VERTICES",
    "national mesh spacing",
    "vertical display scale 8×",
    "drag to rotate",
    "scroll to zoom",
    "1991–2020 annual mean",
    "Mean annual precipitation",
    "1991–2020 monthly mean 2 m air temperature",
    "Mean monthly precipitation normal (mm)",
    "Monthly precipitation values are climatological averages, not forecasts."
  ]) assert.ok(translations.includes(phrase), "missing translation for " + phrase);
});

test("climate normals use separate supported ERA5-Land temperature and ERA5 precipitation series", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  const translations = readFileSync(new URL("../i18n.js", import.meta.url), "utf8");
  assert.match(script, /async function loadClimateNormals/);
  assert.match(script, /start_date:"1991-01-01",end_date:"2020-12-31"/);
  assert.match(script, /requestDaily\("era5_land","temperature_2m_mean"\)/);
  assert.match(script, /requestDaily\("era5","precipitation_sum"\)/);
  assert.match(script, /value\.count>=330/);
  assert.match(script, /predicate\(value\.count,daysInMonth\)/);
  assert.match(script, /new Date\(Date\.UTC\(year,keyMonth,0\)\)\.getUTCDate\(\)/);
  assert.match(script, /timezone:"UTC"/);
  assert.match(script, /complete precipitation years/);
  assert.match(script, /Climate normals not loaded/);
  assert.match(translations, /LOAD 1991–2020 CLIMATE NORMALS/);
});
 
test("climate tool offers multiple Turkmenistan reference locations", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  for (const city of ["Ashgabat", "Turkmenbashi", "Dashoguz", "Mary", "Turkmenabat"]) {
    assert.ok(script.includes(city), city + " climate location is missing");
  }
  assert.match(script, /C3S Satellite Terrestrial Water Storage Anomalies|climate-location/);
});

test("change-detection module provides two-date visual NDVI comparison", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /async function loadClimateSeries/);
  assert.match(script, /function loadNdviComparison/);
  assert.match(script, /MODIS_Terra_NDVI_8Day/);
  assert.match(script, /ndvi-before-map/);
  assert.match(script, /ndvi-after-map/);
});

test("module guide explains preview status in plain language", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /HOW TO USE THIS EXPLORER/);
  assert.match(script, /LIVE MAP means tiles loaded; PARTIAL COVERAGE means some tiles failed; SERVICE ERROR means no map tiles loaded/);
  assert.match(script, /INTERACTIVE TOOL opens a separate analysis/);
  assert.match(script, /REFERENCE DATA is useful context, not a complete national measurement/);
  assert.match(script, /LIVE MAP · PARTIAL EVIDENCE/);
});


test("national message remains in Turkmen and stays directly above the footer", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const sectionStart = html.indexOf('<section class="national-message" id="national-message"');
  const footerStart = html.indexOf('<footer class="footer"', sectionStart);
  const sectionEnd = html.indexOf("</section>", sectionStart);
  assert.ok(sectionStart >= 0, "national message section exists");
  assert.ok(sectionEnd > sectionStart && footerStart > sectionEnd, "national message remains immediately before the footer");
  assert.equal(html.slice(sectionEnd + "</section>".length, footerStart).trim(), "", "no section may be inserted after the national message");
  const section = html.slice(sectionStart, sectionEnd);
  assert.match(section, /data-no-translate/);
  assert.match(section, /Türkmen halkynyň Milli Lideri Gahryman Arkadagymyzyň/);
  assert.doesNotMatch(section, /data-i18n=/);
  const translations = readFileSync(new URL("../i18n.js", import.meta.url), "utf8");
  assert.ok(translations.includes("node.parentElement.closest(\"[data-no-translate]\")"));
});

test("Turkmenistan geographic workspace heading uses translatable English source strings", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const translations = readFileSync(new URL("../i18n.js", import.meta.url), "utf8");
  assert.match(html, /NATIONAL GEOGRAPHIC WORKSPACE \/ 02/);
  assert.match(html, /Turkmenistan Geographic Explorer/);
  assert.match(translations, /"NATIONAL GEOGRAPHIC WORKSPACE \/ 02": "MILLI GEOGRAFIK IŞ MEÝDANY \/ 02"/);
  assert.match(translations, /"Turkmenistan Geographic Explorer": "Türkmenistanyň geografik gözlegçisi"/);
  assert.match(translations, /"NATIONAL GEOGRAPHIC WORKSPACE \/ 02": "ULUSAL COĞRAFYA ÇALIŞMA ALANI \/ 02"/);
  assert.match(translations, /"Turkmenistan Geographic Explorer": "Türkmenistan Coğrafya Kaşifi"/);
  assert.match(translations, /"NATIONAL GEOGRAPHIC WORKSPACE \/ 02": "НАЦИОНАЛЬНАЯ ГЕОГРАФИЧЕСКАЯ СРЕДА \/ 02"/);
  assert.match(translations, /"Turkmenistan Geographic Explorer": "Географический обозреватель Туркменистана"/);
  assert.match(html, /country-explorer\.js\?v=20\d{6}-[a-z0-9-]+/);
});

test("all twelve module cards render even if basemap initialisation fails", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /renderModules\(\[\]\);\s*try \{ initMap\(\); \}/);
  assert.match(script, /loadCatalog\(\);\s*\}\)\(\);/);
  assert.equal((script.match(/id:"(?:topography|desertification|rivers|water|land-cover|geology|elevation-3d|caspian-coast|climate|change-detection|temperature|darvaza)"/g)||[]).length, 12);
});

test("topography and 3D terrain prefer the published geoBoundaries ADM0 asset with a Natural Earth fallback", () => {
  const catalog = JSON.parse(readFileSync(new URL("../geography/catalog.json", import.meta.url), "utf8"));
  for (const id of ["topography", "elevation-3d"]) {
    const module = catalog.modules.find(item => item.id === id);
    assert.equal(module.boundary_asset_path, "geography/assets/turkmenistan-adm0.geojson");
    assert.match(module.display_note, /geoBoundaries ADM0 administrative reference/);
  }
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /turkmenistan-adm0\.geojson/);
  assert.match(script, /Natural Earth 1:50m fallback/);
});

test("west-east elevation profile uses a validated national boundary and excludes outside samples", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  const helper = script.slice(script.indexOf("const ELEVATION_CACHE_PREFIX"), script.indexOf("function initMap"));
  const profile = script.slice(script.indexOf("async function loadElevationProfile"), script.indexOf("async function loadTerrainMesh"));
  const terrain = script.slice(script.indexOf("async function loadTerrainMesh"), script.indexOf("async function loadClimateNormals"));
  assert.match(helper, /api\.open-meteo\.com\/v1\/elevation/);
  assert.match(helper, /latitude: points\.map/);
  assert.match(profile, /fetchElevationSamples\(samples,100,"west-east-profile"/);
  assert.match(profile, /length:32/);
  assert.match(terrain, /published Copernicus DEM raster cache is unavailable/);
  assert.match(terrain, /const width=cache\.mesh\.width,height=cache\.mesh\.height/);
  assert.match(terrain, /verticalScale=8/);
  assert.match(terrain, /\(\(values\[index\]-min\)\/1000\)\/horizontalSpanKm/);
  assert.doesNotMatch(terrain, /fetchElevationSamples\(coords/);
  assert.match(helper, /HTTP 429/i);
  assert.match(helper, /const concurrency = 1/);
});
 
 
test("published raster legends use provider WMS classes instead of local guessed swatches", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /NASA provider-published colour scale archived below/);
  assert.match(script, /official ESA WorldCover 2021 class palette from the product manual/);
  assert.match(script, /function renderProviderLegend/);
  assert.match(script, /data-provider-legend=/);
  assert.doesNotMatch(script, /Green shades represent a stronger MODIS Terra NDVI vegetation signal/);
  assert.doesNotMatch(script, /\["#006400","Tree cover"\]/);
});

test("Darvaza map layer prefers the compact same-origin Pages manifest", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /\["\.\/manifest-live\.json", record\.url\]/);
});

test("Pages-hosted manifests resolve dataset raster assets against Hugging Face storage", () => {
  const script = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  assert.match(script, /label:"GitHub Pages live snapshot",assetBase:HF_ASSET_BASE/);
  assert.match(script, /while\(path\.startsWith\("\/"\)\)path=path\.slice\(1\)/);
});

test("elevation tools prefer a published same-origin DEM cache with explicit source metadata", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /new URL\("geography\/assets\/elevation-cache\.json", document\.baseURI\)/);
  assert.match(script, /cache:"no-store"/);
  assert.match(script, /20261230-dem-720x540-v6/);
  assert.match(script, /cache\?\.mesh/);
  assert.match(script, /publishedCache\?\.profile/);
  const builder = readFileSync(new URL("../scripts/build-elevation-cache.py", import.meta.url), "utf8");
  assert.match(builder, /copernicus-dem-30m/);
  assert.match(builder, /copernicus-dem-90m/);
  assert.match(builder, /rasterio.open/);
  assert.match(builder, /WIDTH, HEIGHT = 720, 540/);
  assert.match(builder, /source_resolutions_m/);
  assert.doesNotMatch(builder, /api.opentopodata.org/);
  const deploy = readFileSync(new URL("../.github/workflows/pages.yml", import.meta.url), "utf8");
  assert.match(deploy, /Build country-clipped Copernicus DEM raster mesh/);
  assert.match(deploy, /Install raster readers and colour mapping for public COG assets/);
  assert.doesNotMatch(deploy, /continue-on-error: true/);
});

test("geology explorer exposes a separately switchable Macrostrat lithology context layer", () => {
  const catalog = JSON.parse(readFileSync(new URL("../geography/catalog.json", import.meta.url), "utf8"));
  const geology = catalog.modules.find(module => module.id === "geology");
  assert.ok(geology);
  assert.ok(Array.isArray(geology.additional_layers));
  const layer = geology.additional_layers.find(item => item.id === "geology-lithology");
  assert.ok(layer);
  assert.equal(layer.type, "tile");
  assert.ok(layer.url.includes("tiles.macrostrat.org/carto/{z}/{x}/{y}.png"));
  assert.ok(layer.license.includes("CC BY 4.0"));
  assert.ok(layer.display_note.includes("scale, age, lithology and source coverage vary"));
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.ok(script.includes("additionalLayers=merged.flatMap"));
  assert.ok(script.includes("layerRecords=[...merged,...additionalLayers]"));
});

test("groundwater explorer exposes a separately switchable WHYMAP regional groundwater layer", () => {
  const catalog = JSON.parse(readFileSync(new URL("../geography/catalog.json", import.meta.url), "utf8"));
  const water = catalog.modules.find(module => module.id === "water");
  assert.ok(water);
  const layer = water.additional_layers.find(item => item.id === "water-groundwater-resources");
  assert.ok(layer);
  assert.equal(layer.type, "arcgis-export");
  assert.equal(layer.layers, "5");
  const explorer = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(explorer, /const hasLayer=.*arcgis-export.*includes\(item\.type\)/);
  assert.ok(layer.url.includes("services.bgr.de/arcgis/rest/services/grundwasser/whymap_rgwb/MapServer"));
  assert.ok(layer.display_note.includes("local groundwater depth"));
  assert.ok(layer.license.includes("cite WHYMAP"));
});

test("terrain viewer uses a compact raster-derived country-masked 720 by 540 grid with north-up default orientation, orbit and zoom controls", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /cache\.schema_version !== "3\.0\.0"/);
  assert.match(script, /const width=cache\.mesh\.width,height=cache\.mesh\.height,total=width\*height,bounds=cache\.mesh\.bounds/);
  assert.match(script, /derive coordinates from its bounds/);
  assert.match(script, /cache\.mesh\.elevations/);
  assert.match(script, /published Copernicus DEM raster cache is unavailable/);
  assert.match(script, /verticalScale=8/);
  assert.match(script, /turkmenistan-adm0\.geojson/);
  assert.match(script, /Natural Earth 1:50m fallback/);
  assert.match(script, /loadNationalBoundary\(\)/);
  assert.match(script, /pointInRing/);
  assert.match(script, /cellInside=inside\[a\]&&inside\[b\]&&inside\[a\+1\]&&inside\[b\+1\]/);
  assert.match(script, /source\.toUpperCase\(\)/);
  assert.match(script, /aNormal/);
  assert.match(script, /terrain-reset-view/);
  assert.match(script, /let yaw=0,pitch=-\.72,zoom=1/);
  assert.match(script, /pitch=Math\.max\(-1\.35,Math\.min\(1\.35/);
  assert.match(script, /yaw=0;pitch=-\.72;zoom=1;draw\(\)/);
  assert.match(script, /canvas\.addEventListener\("wheel"/);
  assert.match(script, /slopeSamples=\[\]/);
  assert.match(script, /mean sampled slope/);
  assert.doesNotMatch(script, /const side=36/);
  assert.doesNotMatch(script, /ASTER GDEM 30 m fallback/);
});
 
test("WMS layers omit undefined TIME and only send documented dates or NASA default", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.ok(script.includes("const wmsOptions={"));
  assert.ok(script.includes("wmsOptions.time=record.time"));
  assert.ok(script.includes('wmsOptions.time="default"'));
  assert.doesNotMatch(script, /time,opacity:/);
});

test("judge-friendly explorer explains the three steps and exposes twelve direct module actions", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(html, /country-judge-guide/);
  assert.match(html, /No mapping experience is needed/);
  assert.equal((script.match(/actionLabel:"(?:SHOW TERRAIN|VIEW VEGETATION|SHOW WATER NETWORK|VIEW WATER|SHOW LAND COVER|SHOW FAULTS|BUILD 3D MODEL|VIEW CASPIAN COAST|LOAD CITY CLIMATE|COMPARE TWO DATES|SHOW SURFACE TEMPERATURE|OPEN DARVAZA ANALYSIS)"/g)||[]).length, 12);
  assert.match(script, /function runModuleAction/);
  assert.match(script, /Evidence, method & limitations/);
});

test("judge-facing geography guide and module actions have Turkmen translations", () => {
  const translations = readFileSync(new URL("../i18n.js", import.meta.url), "utf8");
  for (const phrase of [
    "HOW TO USE THIS EXPLORER",
    "BUILD 3D MODEL",
    "COMPARE TWO DATES",
    "SHOW SURFACE TEMPERATURE",
    "Data source & limitations",
    "LIVE MAP LAYER"
  ]) assert.ok(translations.includes(phrase), `Missing Turkmen translation source: ${phrase}`);
  assert.ok(translations.includes("BU GÖZLEŞDIRIJIDEN NÄDIP PEÝDALANMALY"));
  assert.ok(translations.includes("3D MODELI DÖRET"));
});


test("catalogue reports the verified river publication and honest 3D terrain sampling scale", () => {
  const rivers = catalogue.modules.find(module => module.id === "rivers");
  const terrain = catalogue.modules.find(module => module.id === "elevation-3d");
  assert.match(terrain.datasets[0].name, /Copernicus DEM GLO-30 public COG/);
  assert.match(terrain.datasets[1].name, /GLO-90 public COG coverage fallback/);
  assert.equal(terrain.datasets.length, 2);
  assert.doesNotMatch(JSON.stringify(terrain.datasets), /ASTER|OpenTopoData/);
  assert.match(rivers.display_note, /published in the Hugging Face dataset/);
  assert.match(rivers.display_note, /10.98 MB/);
  assert.match(terrain.display_note, /720 × 540 vertices/);
  assert.match(terrain.display_note, /roughly 1.65 km spacing/);
  assert.match(terrain.display_note, /not a 30 m display/);
});


test("the judge tour offers four direct, plain-language demonstrations", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  for (const id of ["rivers", "climate", "elevation-3d", "darvaza"]) {
    assert.match(html, new RegExp('data-demo-action="' + id + '"'));
    assert.ok(script.includes('button.dataset.demoAction'));
  }
  assert.match(html, /4-STOP JUDGE TOUR/);
  assert.match(html, /what the evidence means/);
});


test("the bundled Natural Earth boundary is a valid Turkmenistan multipolygon", () => {
  const boundary = JSON.parse(readFileSync(new URL("../geography/turkmenistan-boundary.geojson", import.meta.url), "utf8"));
  assert.equal(boundary.type, "Feature");
  assert.equal(boundary.id, "TKM");
  assert.equal(boundary.geometry.type, "MultiPolygon");
  assert.equal(boundary.properties.source_scale, "1:50m");
  assert.equal(boundary.properties.license, "Natural Earth data: public domain");
  assert.equal(boundary.properties.source_commit, "53dae26f52046f4e196ffe2e56b2d7136fb704b0");
});


test("climate tool supports a five-city shared-scale comparison without implying station observations", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  const catalogue = JSON.parse(readFileSync(new URL("../geography/catalog.json", import.meta.url), "utf8"));
  assert.ok(script.includes('<option value="all">Compare all five cities</option>'));
  for (const city of ["Ashgabat", "Turkmenbashi", "Dashoguz", "Mary", "Turkmenabat"]) assert.ok(script.includes('name:"' + city + '"'));
  assert.match(script, /Shared vertical scale/);
  assert.match(script, /Array\.isArray\(payload\)/);
  assert.match(script, /latitude:coordinates\.map/);
  assert.match(script, /records\.length!==targets\.length/);
  assert.match(script, /Line patterns distinguish cities/);
  assert.match(catalogue.modules.find(item => item.id === "climate").display_note, /five cities/);
  assert.match(catalogue.modules.find(item => item.id === "elevation-3d").display_note, /720 × 540 vertices/);
  assert.match(catalogue.modules.find(item => item.id === "elevation-3d").datasets[0].limitations, /sampled at roughly 1.65 km spacing/);
});


test("desertification module exposes a season-matched MODIS sample asset and honest scope", () => {
  const catalog = JSON.parse(readFileSync(new URL("../geography/catalog.json", import.meta.url), "utf8"));
  const desertification = catalog.modules.find(item => item.id === "desertification");
  assert.equal(desertification.analysis_asset_path, "geography/assets/modis-vegetation-samples.json");
  assert.match(desertification.display_note, /five fixed city-centred 4 km × 4 km windows/);
  assert.match(desertification.display_note, /not a national area-weighted trend/);
  assert.match(desertification.display_note, /MODLAND QA-good \(00\) and VI usefulness 0–1/);
  assert.match(desertification.display_note, /five fixed city-centred 4 km × 4 km windows/);
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /load-vegetation-series/);
  assert.match(script, /MOD13Q1 250 m/);
  assert.match(script, /MODLAND QA-good \(00\) pixels with VI usefulness 0–1/);
  assert.match(script, /not a national area-weighted sample/);
});

test("each geography evidence panel exposes provider, resolution, date coverage, licence and limitations", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  for (const field of ["dataset.provider", "dataset.resolution", "dataset.temporal_coverage", "dataset.license", "dataset.limitations"]) {
    assert.ok(script.includes(field), "Missing traceable dataset field: " + field);
  }
  assert.match(script, /Evidence, method & limitations/);
  assert.match(script, /Source attribution/);
  assert.match(script, /module-source-record/);
});


test("MODIS vegetation sample UI states the exact MODLAND QA and VI usefulness filters", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  const translations = readFileSync(new URL("../i18n.js", import.meta.url), "utf8");
  assert.match(script, /MODLAND QA-good \(00\) pixels with VI usefulness 0–1 are retained/);
  assert.match(script, /Each point is a 4 km × 4 km city-centred subset summary/);
  assert.match(translations, /şäher merkezindäki 4 km × 4 km meýdanyň/);
  assert.match(translations, /MODLAND QA gowy \(00\) we VI peýdalylyk derejesi 0–1/);
  assert.doesNotMatch(script, /Only VI quality class 0 pixels are retained/);
});


test("active map legend explains terrain, water, faults and satellite raster semantics", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /id="country-active-legend"/);
  assert.match(script, /function legendDefinition/);
  assert.match(script, /function renderActiveLegend/);
  assert.match(script, /This map is rendered directly from the published Copernicus DEM raster samples/);
  assert.match(script, /Blue lines and filled shapes use the application feature style/);
  assert.match(script, /Red dashed lines are fault traces recorded in the GEM global reference database/);
  assert.match(script, /NDVI ranges from −1 to \+1/);
  assert.match(script, /NASA MODIS Terra daily daytime land-surface temperature WMS/);
  assert.match(script, /NASA GPM IMERG Final daily precipitation-rate WMS/);
  assert.match(script, /archived below/);
});

test("tile errors are distinguished from partial tile coverage instead of failing on one tile", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /function monitorTileLayer/);
  assert.match(script, /loaded===0&&errors>=3/);
  assert.match(script, /loaded>0&&errors>0/);
  assert.match(script, /tileloadstart/);
  assert.match(script, /LIVE MAP LAYER/);
  assert.match(script, /noResponseTimer/);
  assert.match(script, /PARTIAL TILE COVERAGE/);
  assert.match(script, /SERVICE ERROR · NO TILES/);
});

test("waterways and faults use distinct, readable vector symbology", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /color:"#176f9d"/);
  assert.match(script, /dashArray:"6 5"/);
  assert.match(script, /renderer:L\.canvas\(\{padding:0\.5,pane:"vector-overlay"\}\)/);
  assert.match(script, /fault_type\|\|p\.activity/);
});

test("season-matched vegetation renderer defines its number formatter", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /const fmt = value => new Intl\.NumberFormat/);
  assert.match(script, /fmt\(validPixels\)/);
});

test("five-city climate and vegetation lines have consistent colour-coded legends", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /const SERIES_COLORS=\["#e2b24d","#62b5d8","#91c77b","#e18a72","#b39be4"\]/);
  assert.match(script, /stroke="'\+SERIES_COLORS\[index%SERIES_COLORS\.length\]\+'/);
  assert.match(script, /border-top-color:'\+SERIES_COLORS\[index%SERIES_COLORS\.length\]\+'/);
});

test("ESA WorldCover uses the official documented Terrascope WMS endpoint and layer", () => {
  const land = catalogue.modules.find(module => module.id === "land-cover");
  assert.equal(land.url, "https://mapproxy.terrascope.be/mapproxy/service");
  assert.equal(land.layers, "esa-worldcover-map-10m-2021-v2_map");
  assert.equal(land.version, "1.1.1");
});


test("NASA MODIS daytime LST uses the published GIBS layer identifier", () => {
  const temperature = catalogue.modules.find(module => module.id === "temperature");
  assert.equal(temperature.layers, "MODIS_Terra_L3_Land_Surface_Temp_Daily_Day");
  assert.match(temperature.url, /gibs\.earthdata\.nasa\.gov\/wms\/epsg3857\/best\/wms\.cgi/);
});

test("ESA WorldCover uses the current documented Terrascope WMS endpoint", () => {
  const land = catalogue.modules.find(module => module.id === "land-cover");
  assert.equal(land.url, "https://mapproxy.terrascope.be/mapproxy/service");
  assert.equal(land.layers, "esa-worldcover-map-10m-2021-v2_map");
  assert.equal(land.version, "1.1.1");
});


test("NASA NDVI date picker uses the documented live DescribeDomains catalogue", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /REQUEST:"DescribeDomains"/);
  assert.ok(script.includes('https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/wmts.cgi'));
  assert.doesNotMatch(script, /TILEMATRIXSET:"250m",TIME:/);
  assert.match(script, /loadNdviAvailableDates\(\);/);
  assert.match(script, /LIVE MAP · PARTIAL EVIDENCE/);
});

test("geography catalogue exposes a readiness state after all 16 map entries render", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /geographyCatalogStatus="loading"/);
  assert.match(script, /geographyCatalogStatus="ready"/);
  assert.match(script, /geographyCatalogStatus=localConfig\?"fallback":"unavailable"/);
});

test("NASA MODIS LST and JRC surface-water fallbacks use published layer records", () => {
  const temperature = catalogue.modules.find(module => module.id === "temperature");
  assert.equal(temperature.layers, "MODIS_Terra_L3_Land_Surface_Temp_Daily_Day");
  const water = catalogue.modules.find(module => module.id === "water");
  assert.ok(water.additional_layers.some(layer => layer.id === "water-occurrence-jrc" && layer.type === "tile"));
  const coast = catalogue.modules.find(module => module.id === "caspian-coast");
  assert.ok(coast.additional_layers.some(layer => layer.id === "caspian-water-occurrence-jrc" && layer.type === "tile"));
  assert.match(coast.display_note, /JRC Global Surface Water v1\.5 historical Landsat-derived water occurrence \(1984–2024\)/);
  assert.doesNotMatch(coast.display_note, /^Current satellite surface-water extent/);
});


test("WMS image layers do not force anonymous CORS when rendered as ordinary map images", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  const makeLayer = script.slice(script.indexOf("function makeLayer"), script.indexOf("async function loadGeoJsonRecord"));
  assert.match(makeLayer, /L\.tileLayer\.wms/);
  assert.doesNotMatch(makeLayer, /crossOrigin\s*:\s*true/);
});


test("WHYMAP uses BGR ArcGIS image exports with the documented groundwater layer id", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /record\.type===\"arcgis-export\"/);
  assert.match(script, /layers:\"show:\"\+record\.layers/);
  assert.match(script, /bboxSR:\"3857\"/);
});


test("climate geography is a real national raster layer with units and provenance", () => {
  const climate = catalogue.modules.find(module => module.id === "climate");
  assert.equal(climate.type, "wms");
  assert.equal(climate.layers, "IMERG_Precipitation_Rate");
  assert.match(climate.attribution, /NASA EOSDIS GIBS/);
  assert.match(climate.display_note, /mm\/h/);
  assert.match(climate.display_note, /national geographic coverage/);
  assert.match(climate.display_note, /1991–2020 reference climatology/);
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /record\.action==="climate"/);
  assert.match(script, /data-layer-toggle/);
});

test("Darvaza published dataset map uses the published manifest without claiming national coverage", () => {
  const darvaza = catalogue.modules.find(module => module.id === "darvaza");
  assert.equal(darvaza.type, "manifest");
  assert.match(darvaza.url, /manifest\.json/);
  assert.match(darvaza.display_note, /does not imply national coverage/);
});


test("720x540 national terrain grid accepts the real generalized Turkmenistan boundary overlap", () => {
  const boundary = JSON.parse(readFileSync(new URL("../geography/assets/turkmenistan-adm0.geojson", import.meta.url), "utf8"));
  const geometry = boundary.type === "Feature" ? boundary.geometry : boundary;
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  const insideRing = (point, ring) => {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const a = ring[i], b = ring[j];
      if (((a[1] > point[1]) !== (b[1] > point[1])) &&
          point[0] < (b[0] - a[0]) * (point[1] - a[1]) / ((b[1] - a[1]) || 1e-12) + a[0]) inside = !inside;
    }
    return inside;
  };
  let insideCount = 0;
  for (let row = 0; row < 540; row++) for (let col = 0; col < 720; col++) {
    const lat = 35.14 + 7.65 * row / 539;
    const lon = 52.44 + 15.06 * col / 719;
    if (polygons.some(rings => insideRing([lon, lat], rings[0]) && !rings.slice(1).some(hole => insideRing([lon, lat], hole)))) insideCount++;
  }
  assert.ok(insideCount > 720 * 540 * 0.35, "the 720x540 grid should contain enough in-country samples");
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /insideCount<5000/);
  assert.match(script, /cache\.mesh\.width/);
});

test("provider-rendered WMS legends use the service capabilities instead of invented raster swatches", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /data-provider-legend/);
  assert.match(script, /HF_LEGEND_BASE\+"manifest\.json/);
  assert.match(script, /renderProviderLegend/);
  const cacheBuilder = readFileSync(new URL("../scripts/build-provider-legend-cache.py", import.meta.url), "utf8");
  assert.match(cacheBuilder, /GetCapabilities/);
  assert.match(cacheBuilder, /LegendURL/);
  for (const id of ["temperature", "climate"]) {
    const start = script.indexOf('if(id==="' + id + '")');
    const end = script.indexOf("\n    if(id===", start + 1);
    const block = script.slice(start, end < 0 ? start + 1800 : end);
    assert.match(block, /keys:\[\]/, id + " must not invent a local colour ramp");
  }
});

test("all explorer map layers use the single Hugging Face legend archive", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  const builder = readFileSync(new URL("../scripts/build-provider-legend-cache.py", import.meta.url), "utf8");
  assert.match(script, /HF_LEGEND_BASE="https:\/\/huggingface\.co\/datasets\/drake31\/darvaza-watch-data\/resolve\/main\/geography\/legends\//);
  assert.match(script, /payload\?\.schema_version!=="3\.0\.0"/);
  assert.match(script, /ARCHIVED ON HUGGING FACE/);
  assert.match(builder, /expected_ids =/);
  assert.match(builder, /"land-cover"/);
  assert.match(builder, /"geology-lithology"/);
  assert.match(builder, /"water-groundwater-resources"/);
  assert.match(builder, /ESA_CLASSES/);
  assert.match(builder, /build_jrc_occurrence_ramp/);
  assert.match(builder, /APP_STYLES/);
  assert.match(builder, /NO_FIXED_LEGEND/);
  assert.doesNotMatch(script, /GetLegendGraphic/);
  assert.doesNotMatch(script, /GetLegendGraphic/);
});

test("WHYMAP uses the ArcGIS layer's own class legend instead of guessed colours", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  const groundwater = script.slice(script.indexOf('if(id==="water-groundwater-resources")'), script.indexOf('\n    return {kind:"generic"', script.indexOf('if(id==="water-groundwater-resources")')));
  assert.match(groundwater, /keys:\[\]/);
  assert.match(groundwater, /actual class symbols and colours must come from that service/);
  assert.match(script, /data-provider-legend/);
  assert.match(script, /renderProviderLegend/);
  const cacheBuilder = readFileSync(new URL("../scripts/build-provider-legend-cache.py", import.meta.url), "utf8");
  assert.match(cacheBuilder, /legend\?f=pjson/);
  assert.match(cacheBuilder, /imageData/);
  assert.match(script, /major groundwater basins, complex hydrogeological structures, and local or shallow aquifers/);
  const macrostrat = script.slice(script.indexOf('if(id==="geology-lithology")'), script.indexOf('\n    if(id==="desertification")'));
  assert.match(macrostrat, /keys:\[\]/);
  assert.match(macrostrat, /does not publish a matching class legend/);
});

test("climate normals batch all selected cities and retry rate-limited archive requests", () => {
  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  const normals = script.slice(script.indexOf("async function loadClimateNormals"), script.indexOf("async function loadClimateSeries"));
  assert.match(normals, /latitude:coordinates\.map/);
  assert.match(normals, /longitude:coordinates\.map/);
  assert.match(normals, /requestDaily\("era5_land","temperature_2m_mean"\)/);
  assert.match(normals, /requestDaily\("era5","precipitation_sum"\)/);
  assert.match(normals, /response\.status===429/);
  assert.match(normals, /attempt<4/);
  assert.match(normals, /Array\.isArray\(payload\)/);
});


test("Darvaza legend symbol shows both published scene extents and point locations", () => {
  const css = readFileSync(new URL("../country-explorer.css", import.meta.url), "utf8");
  assert.match(css, /\.legend-symbol\.point-swatch/);
  assert.match(css, /\.legend-symbol\.point-swatch::after/);
});

test("Turkmen locale covers generated map, feed, validation and terrain status messages", () => {
  const translations = readFileSync(new URL("../i18n.js", import.meta.url), "utf8");
  for (const phrase of [
    "Locked three-dimensional Earth globe focused on the Darvaza gas crater in Turkmenistan",
    "SATELLITE MAP LIBRARY UNAVAILABLE · SEE CRATER PHOTO BELOW",
    "Published manifest has no valid EPSG:4326 AOI bounding box",
    "No tile response within 15 seconds, including provider retries.",
    "Open-Meteo accepts between 1 and 100 elevation points per request",
    "The 3D terrain preview is built from public Copernicus DEM GLO-30 COG raster tiles",
    "WHYMAP Groundwater layer 5 shows major groundwater basins",
    "Products are sensor-specific. Landsat ST_B10"
  ]) assert.ok(translations.includes(phrase), "missing Turkmen translation for " + phrase);
});

test("Turkmen locale covers the remaining groundwater, geology and catalogue metadata", () => {
  const translations = readFileSync(new URL("../i18n.js", import.meta.url), "utf8");
  for (const phrase of [
    "Macrostrat Carto is a pre-rendered global geological map",
    "The provider legend below is fetched from the same ArcGIS MapServer layer",
    "The primary map uses JRC Global Surface Water v1.5",
    "BGR / UNESCO WHYMAP ArcGIS Groundwater layer 5",
    "Copernicus DEM free licence; attribution required",
    "30 m source raster; national overview mesh ~1.65 km"
  ]) assert.ok(translations.includes(phrase), "missing Turkmen translation for " + phrase);
});
