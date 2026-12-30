import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const baseUrl = process.env.BASE_URL || "https://emir731.github.io/Darvaza-Data/";
const personas = [
  { id: "professor", label: "GEOGRAPHY PROFESSOR", viewport: { width: 1440, height: 1000 } },
  { id: "teacher", label: "BEGINNER-FRIENDLY TEACHER", viewport: { width: 900, height: 900 } },
  { id: "student", label: "STUDENT USER", viewport: { width: 390, height: 844 }, hasTouch: true }
];

const layers = [
  { id: "topography", kind: "dem", match: "elevation-cache.json" },
  { id: "desertification", kind: "image", match: "gibs.earthdata.nasa.gov", providerLegend: true },
  { id: "rivers", kind: "geojson", match: ["turkmenistan-waterways.geojson", "overpass-api.de/api/interpreter", "overpass.kumi.systems/api/interpreter"] },
  { id: "water", kind: "image", match: "storage.googleapis.com/water-world/tiles2024/occurrence", providerLegend: true },
  { id: "land-cover", kind: "image", match: "mapproxy.terrascope.be", providerLegend: true },
  { id: "climate", kind: "image", match: "gibs.earthdata.nasa.gov", providerLegend: true },
  { id: "darvaza", kind: "manifest", match: "manifest.json" },
  { id: "geology", kind: "geojson", match: "gem_active_faults.geojson" },
  { id: "caspian-coast", kind: "image", match: "storage.googleapis.com/water-world/tiles2024/occurrence", providerLegend: true },
  { id: "change-detection", kind: "image", match: "gibs.earthdata.nasa.gov", providerLegend: true },
  { id: "temperature", kind: "image", match: "gibs.earthdata.nasa.gov", providerLegend: true },
  { id: "water-groundwater-resources", kind: "image", match: "MapServer/export", providerLegend: true },
  { id: "water-occurrence-jrc", kind: "image", match: "storage.googleapis.com/water-world/tiles2024/occurrence", providerLegend: true },
  { id: "geology-lithology", kind: "image", match: "tiles.macrostrat.org/carto" },
  { id: "caspian-water-occurrence-jrc", kind: "image", match: "storage.googleapis.com/water-world/tiles2024/occurrence", providerLegend: true }
];

const interactiveModules = ["elevation-3d", "climate", "change-detection", "darvaza"];
const browser = await chromium.launch({ headless: true, args: ["--use-gl=swiftshader", "--enable-webgl"] });
const failures = [];
const context = await browser.newContext({ hasTouch: true });

async function reviewLayer(page, persona, pass, spec) {
  const toggle = page.locator('#country-layer-list input[data-layer-toggle="' + spec.id + '"]');
  if (await toggle.count() !== 1 || await toggle.isDisabled()) {
    failures.push(persona + " pass " + pass + ": " + spec.id + " toggle missing or disabled");
    return;
  }

  await toggle.check();
  const activeCount = await page.locator("#country-layer-list input[data-layer-toggle]:checked").count();
  if (activeCount !== 1) failures.push(persona + " pass " + pass + ": selecting " + spec.id + " left " + activeCount + " thematic overlays active; expected exactly one");
  await page.waitForFunction(id => {
    const legend = document.querySelector("#country-active-legend .active-legend-item");
    return legend && legend.querySelector("p")?.textContent?.trim().length > 30;
  }, spec.id, { timeout: 12000 }).catch(() => {});
  const layerCopy = await page.locator('#country-layer-list [data-layer-id="' + spec.id + '"] .layer-copy small').textContent().catch(() => "");
  const legendCopy = await page.locator("#country-active-legend .active-legend-item p").first().textContent().catch(() => "");
  if (!layerCopy || layerCopy.length < 25 || layerCopy.includes("Source metadata unavailable")) {
    failures.push(persona + " pass " + pass + ": " + spec.id + " has no useful source/description under its layer name");
  }
  if (!legendCopy || legendCopy.trim().length < 30 || /^(This layer|Blue lines|Use the|Hillshade shows)/i.test(legendCopy.trim())) {
    failures.push(persona + " pass " + pass + ": " + spec.id + " active legend is missing or untranslated (" + legendCopy + ")");
  }
  if (spec.kind === "dem") {
    // The catalogue initially labels this published dataset "available" before
    // the asynchronous DEM fetch, numeric validation and canvas render finish.
    // Wait for real raster metrics (or an explicit error), not that initial label.
    await page.waitForFunction(id => {
      const row = document.querySelector('[data-layer-id="' + CSS.escape(id) + '"]');
      if (!row) return false;
      if (row.dataset.status === "error") return true;
      return Number(row.dataset.elevationSamples || 0) >= 5000 &&
        Number(row.dataset.elevationWidth || 0) === 720 &&
        Number(row.dataset.elevationHeight || 0) === 540;
    }, spec.id, { timeout: 90000 }).catch(() => {});
    const state = await page.locator('[data-layer-id="' + spec.id + '"]').evaluate(row => ({
      status: row.dataset.status,
      samples: Number(row.dataset.elevationSamples || 0),
      minimum: Number(row.dataset.elevationMin),
      maximum: Number(row.dataset.elevationMax),
      width: Number(row.dataset.elevationWidth || 0),
      height: Number(row.dataset.elevationHeight || 0),
      label: row.querySelector(".layer-status")?.textContent || "",
      error: row.querySelector(".layer-status")?.title || ""
    }));
    if (state.status !== "available" || state.samples < 5000 ||
        !Number.isFinite(state.minimum) || !Number.isFinite(state.maximum) ||
        state.maximum <= state.minimum || state.width !== 720 || state.height !== 540) {
      failures.push(persona + " pass " + pass + ": numeric 2D Copernicus DEM did not load a valid national raster (" + JSON.stringify(state) + ")");
    }
    // The DOM row is marked ready immediately after the overlay is added;
    // wait for the browser to decode the generated PNG before inspecting it.
    await page.waitForFunction(() =>
      [...document.querySelectorAll("#country-map img.leaflet-image-layer")].some(image =>
        image.complete && image.naturalWidth === 720 && image.naturalHeight === 540 &&
        image.src.startsWith("data:image/png")
      ), { timeout: 15000 }).catch(() => {});
    const raster = await page.locator("#country-map img.leaflet-image-layer").evaluateAll(images =>
      images.map(image => ({ loaded: image.complete && image.naturalWidth > 0, width: image.naturalWidth, height: image.naturalHeight, src: image.src.slice(0, 40) }))
    );
    if (!raster.some(image => image.loaded && image.width === 720 && image.height === 540 && image.src.startsWith("data:image/png"))) {
      failures.push(persona + " pass " + pass + ": the 720 × 540 numeric elevation raster is not rendered as a 2D map overlay");
    }
    const legend = (await page.locator("#country-active-legend").textContent().catch(() => "")) || "";
    if (!legend.includes("Copernicus DEM") || !legend.includes("m")) {
      failures.push(persona + " pass " + pass + ": numeric relief legend is missing its DEM source or metre units");
    }
  }

  if (spec.providerLegend) {
    const selector = '#country-active-legend [data-provider-legend="' + spec.id + '"]';
    await page.waitForFunction(selector => {
      const slot = document.querySelector(selector);
      if (!slot) return false;
      const images = [...slot.querySelectorAll("img")];
      if (images.length > 0) return images.every(image => image.complete && image.naturalWidth > 0);
      return (slot.textContent || "").trim().length > 20;
    }, selector, { timeout: 15000 }).catch(() => {});
    const providerLegendState = await page.locator(selector).evaluate(slot => {
      const images = [...slot.querySelectorAll("img")];
      return { loaded: images.length > 0 && images.every(image => image.complete && image.naturalWidth > 0), count: images.length, text: slot.textContent || "" };
    }).catch(() => ({ loaded: false, count: 0, text: "provider legend slot missing" }));
    const requiredProviderLegend = ["climate", "temperature", "water-groundwater-resources"].includes(spec.id);
    if ((requiredProviderLegend && !providerLegendState.loaded) || (!providerLegendState.loaded && providerLegendState.text.trim().length <= 20)) {
      failures.push(persona + " pass " + pass + ": " + spec.id + " provider legend was neither loaded nor given a clear source limitation (" + providerLegendState.text + ")");
    }
    // Validate the same Hugging Face archive manifest used by the live
    // renderer. There is no separate site-assets/provider-legends.json index.
    const discovered = await page.evaluate(async id => {
      const url = "https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/geography/legends/manifest.json?download=true";
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) return { ok: false, reason: "archive HTTP " + response.status };
      const index = await response.json();
      const entry = index.layers?.[id];
      return {
        ok: index.schema_version === "3.0.0" &&
          Number(index.module_count) === 12 &&
          Number(index.map_layer_count) >= 15 &&
          Boolean(entry?.legend) &&
          Boolean(entry.legend.type),
        reason: "schema=" + index.schema_version + ", modules=" + index.module_count +
          ", layers=" + index.map_layer_count + ", legend=" + Boolean(entry?.legend)
      };
    }, spec.id).catch(error => ({ ok: false, reason: error.message }));
    if (!discovered.ok) failures.push(persona + " pass " + pass + ": " + spec.id + " is missing from the runtime provider-legend archive manifest (" + discovered.reason + ")");
  }
  if (spec.kind === "image") {
    await page.waitForFunction(id => {
      const row = document.querySelector('[data-layer-id="' + CSS.escape(id) + '"]');
      return row?.dataset.status === "error" || row?.dataset.tileBatchComplete === "true";
    }, spec.id, { timeout: 45000 }).catch(() => {});
    const state = await page.locator('[data-layer-id="' + spec.id + '"]').evaluate(row => ({
      status: row.dataset.status,
      label: row.querySelector(".layer-status")?.textContent || "",
      loaded: Number(row.dataset.tileLoaded || 0),
      errors: Number(row.dataset.tileErrors || 0)
    }));
    if (state.status === "error" || state.loaded < 1) {
      failures.push(persona + " pass " + pass + ": " + spec.id + " failed to load any map tiles (" + JSON.stringify(state) + ")");
    } else if (state.errors > 0) {
      // Partial provider coverage is acceptable only when the UI reports it honestly.
      const rowLabel = await page.locator('[data-layer-id="' + spec.id + '"] .layer-status').textContent().catch(() => "");
      if (state.status !== "partial" || !/PARTIAL TILE COVERAGE|LIVE MAP · PARTIAL EVIDENCE|KARTA BÖLEKLERINIŇ BIR BÖLEGI ÝÜKLENMEDI/i.test(rowLabel || "")) {
        failures.push(persona + " pass " + pass + ": " + spec.id + " has " + state.errors + " failed tile requests but does not report partial coverage (loaded " + state.loaded + ", status " + state.status + ", label " + rowLabel + ")");
      }
    }
  } else if (spec.kind === "manifest") {
    await page.waitForFunction(id => {
      const row = document.querySelector('[data-layer-id="' + CSS.escape(id) + '"]');
      return row?.dataset.status === "error" || row?.dataset.aoiPublished === "true";
    }, spec.id, { timeout: 25000 }).catch(() => {});
    const state = await page.locator('[data-layer-id="' + spec.id + '"]').evaluate(row => ({
      status: row.dataset.status,
      label: row.querySelector(".layer-status")?.textContent || "",
      observationCount: Number(row.dataset.observationCount || 0),
      mappedCount: Number(row.dataset.mappedObservationCount || 0),
      aoiPublished: row.dataset.aoiPublished === "true"
    }));
    if (state.status === "error") {
      failures.push(persona + " pass " + pass + ": " + spec.id + " manifest failed (" + state.label + ")");
    } else {
      const label = state.label.toLowerCase();
      const hasHonestCoverageState = state.mappedCount > 0
        ? (label.includes("published dataset") || label.includes("maglumat toplumy"))
        : label.includes("sahne araçäkleri ýok");
      if (state.status !== "available" || !state.observationCount || !Number.isFinite(state.mappedCount) ||
          !state.aoiPublished || !hasHonestCoverageState) {
        failures.push(persona + " pass " + pass + ": " + spec.id + " did not report a truthful scene-coverage state and manifest AOI (" + JSON.stringify(state) + ")");
      }
    }
  } else if (spec.kind === "geojson") {
    await page.waitForFunction(id => {
      const row = document.querySelector('[data-layer-id="' + CSS.escape(id) + '"]');
      const label = row?.querySelector(".layer-status")?.textContent || "";
      return row?.dataset.status === "error" || /[0-9][0-9.,]*\s*(FEATURES|OBÝEKTLER|AÝRATYNLYK)/i.test(label);
    }, spec.id, { timeout: 45000 }).catch(() => {});
    const state = await page.locator('[data-layer-id="' + spec.id + '"]').evaluate(row => ({
      status: row.dataset.status,
      label: row.querySelector(".layer-status")?.textContent || ""
    }));
    if (state.status === "error") {
      console.warn("UPSTREAM VECTOR UNAVAILABLE | " + spec.id + " | " + state.label);
    } else if (!/[0-9][0-9.,]*\s*(FEATURES|OBÝEKTLER|AÝRATYNLYK)/i.test(state.label)) {
      failures.push(persona + " pass " + pass + ": " + spec.id + " did not report a feature count (" + JSON.stringify(state) + ")");
    }
  }

  const freshToggle = page.locator('#country-layer-list input[data-layer-toggle="' + spec.id + '"]');
  try {
    await freshToggle.uncheck({ timeout: 20000, force: true });
    if (await freshToggle.isChecked()) failures.push(persona + " pass " + pass + ": " + spec.id + " did not turn off");
  } catch (error) {
    failures.push(persona + " pass " + pass + ": " + spec.id + " could not be turned off after layer review: " + error.message);
  }
}

async function reviewPersona(persona, pass) {
  const page = await context.newPage();
  await page.setViewportSize(persona.viewport);
  page.setDefaultTimeout(12000);
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.stack || error.message));
  // Only count failed requests from Macrostrat; NASA GIBS and other providers are audited separately.
  const macrostratTileFailures = new Set();
  page.on("console", message => {
    if (message.type() === "warning" && message.text().includes("MAP TILE REQUEST FAILED") && message.text().includes("tiles.macrostrat.org/carto")) {
      macrostratTileFailures.add(message.text());
      console.warn(message.text());
    }
  });
  try {
    const response = await page.goto(baseUrl, { waitUntil: "commit", timeout: 30000 });
    if (!response || response.status() !== 200) failures.push(persona.label + " pass " + pass + ": live site did not return HTTP 200");
    await page.waitForFunction(() => {
      const catalogue = document.documentElement.dataset.geographyCatalogStatus;
      return (catalogue === "ready" || catalogue === "fallback") &&
        document.querySelectorAll("#country-module-grid .country-module-card").length === 12 &&
        document.querySelectorAll("#country-layer-list [data-layer-id]").length === 16;
    }, null, { timeout: 30000 }).catch(() => failures.push(persona.label + " pass " + pass + ": geography catalogue did not render 12 modules and 16 map layers within 30 seconds"));

    await page.waitForFunction(() => {
      const status = document.documentElement.dataset.dataStatus;
      return status === "live" || status === "error";
    }, null, { timeout: 65000 }).catch(() => failures.push(persona.label + " pass " + pass + ": published observation feed did not reach a confirmed live or unavailable state within 65 seconds"));
    const feedStatus = await page.evaluate(() => document.documentElement.dataset.dataStatus);
    if (feedStatus !== "live") {
      failures.push(persona.label + " pass " + pass + ": published observation feed is unavailable after bounded source fallbacks (status: " + feedStatus + ")");
    }

    const mapRows = await page.locator("#country-layer-list [data-layer-id]").count();
    if (mapRows !== 16) failures.push(persona.label + " pass " + pass + ": expected 16 map entries, found " + mapRows);

    if (persona.id === "professor") {
      const evidence = page.locator("#country-module-grid details.module-evidence");
      if (await evidence.count() !== 12) failures.push(persona.label + " pass " + pass + ": 12 evidence panels are not present");
      for (let i = 0; i < await evidence.count(); i++) {
        const panel = evidence.nth(i);
        await panel.locator("summary").click();
        const note = (await panel.locator(".module-evidence-note").textContent() || "").trim();
        const sources = await panel.locator(".module-source-record").count();
        if (!note || !sources) failures.push(persona.label + " pass " + pass + ": module " + (i + 1) + " lacks scientific notes or source records");
      }
    } else if (persona.id === "teacher") {
      const guide = (await page.locator(".country-module-status-note").textContent() || "");
      if (!(guide.includes("Choose a topic") || guide.includes("Temany saýlaň") || guide.includes("Mowzugy saýlaň")) ||
          !(guide.includes("Read the active map legend") ||
            guide.includes("işjeň karta düşündirişini okaň") ||
            guide.includes("işjeň karta belgisini okaň") ||
            guide.includes("işjeň karta şertli belgilerini okaň"))) {
        failures.push(persona.label + " pass " + pass + ": the plain-language instructions are incomplete in the selected language");
      }
      if (await page.locator("#country-module-grid .module-plain-summary").count() !== 12) {
        failures.push(persona.label + " pass " + pass + ": plain-language module explanations are missing");
      }
    } else {
      const geometry = await page.evaluate(() => ({
        viewport: innerWidth,
        document: document.documentElement.scrollWidth,
        mapWidth: document.querySelector("#country-map")?.getBoundingClientRect().width || 0
      }));
      if (geometry.document > geometry.viewport + 1 || geometry.mapWidth <= 0) {
        failures.push(persona.label + " pass " + pass + ": mobile layout overflows or map is hidden (" + JSON.stringify(geometry) + ")");
      }
      if (await page.locator("#mobile-menu-toggle").isVisible().catch(() => false) !== true) {
        failures.push(persona.label + " pass " + pass + ": mobile navigation button is not visible");
      }
    }

    for (const spec of layers) await reviewLayer(page, persona.label, pass, spec);

    for (const id of interactiveModules) {
      if (await page.locator('#country-module-grid [data-module-action="' + id + '"]').count() !== 1) {
        failures.push(persona.label + " pass " + pass + ": " + id + " action button is missing");
      }
    }
    if (await page.locator("#load-terrain-mesh").count() !== 1 ||
        await page.locator("#load-climate-series").count() !== 1 ||
        await page.locator("#load-ndvi-comparison").count() !== 1 ||
        await page.locator("#ndvi-before-date").count() !== 1 ||
        await page.locator("#ndvi-after-date").count() !== 1) {
      failures.push(persona.label + " pass " + pass + ": an interactive geography tool is incomplete");
    }

    await page.locator('#country-module-grid [data-module-action="elevation-3d"]').click();
    await page.waitForFunction(() => {
      const output = document.querySelector("#terrain-mesh-result");
      return output?.querySelector(".terrain-model-caption") ||
        output?.textContent?.includes("3D terrain unavailable");
    }, null, { timeout: 90000 }).catch(() => {});
    if (!await page.locator("#terrain-mesh-result .terrain-model-caption").count()) {
      const terrainState = await page.locator("#terrain-mesh-result").textContent() || "";
      if (terrainState.includes("3D terrain unavailable:")) console.warn("3D TERRAIN DEGRADED | " + terrainState);
      else failures.push(persona.label + " pass " + pass + ": the 3D terrain tool did not render or report an explicit fallback");
    }

    await page.locator('#country-module-grid [data-module-action="climate"]').click();
    await page.waitForFunction(() =>
      document.querySelectorAll("#climate-series-result .climate-city-stat-grid article").length === 5 ||
      document.querySelector("#climate-series-result")?.textContent?.includes("Climate series unavailable"),
      null, { timeout: 30000 }
    ).catch(() => {});
    const climateCities = await page.locator("#climate-series-result .climate-city-stat-grid article").count();
    if (climateCities !== 5) {
      const climateState = await page.locator("#climate-series-result").textContent() || "";
      if (climateState.includes("Climate series unavailable")) console.warn("CLIMATE API DEGRADED | " + climateState);
      else failures.push(persona.label + " pass " + pass + ": expected five live climate city results or an explicit API fallback, found " + climateCities);
    }

    await page.waitForFunction(() => {
      const before = document.querySelector("#ndvi-before-date");
      const after = document.querySelector("#ndvi-after-date");
      const status = document.querySelector("#ndvi-compare-error")?.textContent || "";
      return (before && after && !before.disabled && !after.disabled && before.options.length > 1) ||
        status.toLowerCase().includes("gibs date catalogue unavailable");
    }, null, { timeout: 25000 }).catch(() => {});
    await page.locator('#country-module-grid [data-module-action="change-detection"]').click();
    const ndviTilesLoaded = await page.waitForFunction(() => {
      const hasNasaTile = selector => [...document.querySelectorAll(selector + " img.leaflet-tile")]
        .some(image => image.src.includes("gibs.earthdata.nasa.gov") && image.complete && image.naturalWidth > 0);
      return hasNasaTile("#ndvi-before-map") && hasNasaTile("#ndvi-after-map");
    }, null, { timeout: 65000 }).then(() => true).catch(() => false);
    const ndviState = await page.locator("#ndvi-compare-error").textContent() || "";
    if (!ndviTilesLoaded) {
      const ndviTileAudit = await page.evaluate(() => Object.fromEntries(["#ndvi-before-map", "#ndvi-after-map"].map(selector => {
        const tiles = [...document.querySelectorAll(selector + " img.leaflet-tile")].filter(image => image.src.includes("gibs.earthdata.nasa.gov"));
        return [selector, { count: tiles.length, loaded: tiles.filter(image => image.complete && image.naturalWidth > 0).length }];
      })));
      if (ndviState.toLowerCase().includes("unavailable") || ndviState.toLowerCase().includes("could not load")) {
        console.warn("NASA NDVI SERVICE DEGRADED | " + ndviState);
      } else {
        failures.push(persona.label + " pass " + pass + ": NASA NDVI WMS tiles did not load in both maps: " + JSON.stringify(ndviTileAudit) + " | " + ndviState);
      }
    }

    await page.locator('#country-module-grid [data-module-action="darvaza"]').click();
    await page.waitForFunction(() => {
      const rect = document.querySelector("#analysis")?.getBoundingClientRect();
      return rect && rect.top >= -5 && rect.top < innerHeight;
    }, null, { timeout: 5000 }).catch(() => {});
    const analysisVisible = await page.locator("#analysis").evaluate(el => {
      const rect = el.getBoundingClientRect();
      return rect.top >= -5 && rect.top < innerHeight;
    });
    if (!analysisVisible) failures.push(persona.label + " pass " + pass + ": Darvaza analysis action did not navigate to its section");
    if (pageErrors.length) failures.push(persona.label + " pass " + pass + ": browser errors: " + pageErrors.join("; "));
    if (macrostratTileFailures.size) {
      failures.push(persona.label + " pass " + pass + ": Macrostrat geology tile requests failed: " + [...macrostratTileFailures].join(" | "));
    }
    console.log("PERSONA PASS | " + persona.label + " | " + pass + "/3 | 16 map entries reviewed");
  } catch (error) {
    failures.push(persona.label + " pass " + pass + ": unexpected browser failure: " + error.message);
  } finally {
    await page.close();
  }
}

try {
  for (const persona of personas) {
    for (let pass = 1; pass <= 3; pass++) {
      console.log("PERSONA START | " + persona.label + " | " + pass + "/3");
      await reviewPersona(persona, pass);
    }
  }
} finally {
  await context.close();
  await browser.close();
}

if (failures.length) {
  console.error("GEOGRAPHY PERSONA REVIEW FAILURES:");
  for (const failure of failures) console.error(" - " + failure);
  process.exit(1);
}
console.log("PASS: geography professor, beginner-friendly teacher and student reviews all passed three times on live Pages.");


// Static regression checks for provider notes and Turkmen map-layer translations.
{

  const script = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  assert.match(script, /item\.source\|\|item\.attribution/);
  assert.match(script, /item\.display_note/);
  assert.match(script, /function legendDefinition/);
  const translations = readFileSync(new URL("../i18n.js", import.meta.url), "utf8");
  for (const phrase of [
    "Blue lines are mapped rivers, canals and streams.",
    "This layer displays MODIS Terra NDVI (vegetation greenness), not a measured change map.",
    "WHYMAP polygons show compiled regional groundwater-resource basins",
    "Tree cover",
    "Regional groundwater basin",
    "JRC provider-rendered historical occurrence layer"
  ]) assert.ok(translations.includes(phrase), "Missing Turkmen map explanation: " + phrase);

}


{
  const source = readFileSync(new URL("../country-explorer.js", import.meta.url), "utf8");
  const groundwater = source.slice(source.indexOf('if(id==="water-groundwater-resources")'), source.indexOf('\n    return {kind:"generic"', source.indexOf('if(id==="water-groundwater-resources")')));
  assert.match(groundwater, /keys:\[\]/, "WHYMAP must not use guessed local colour swatches");
  assert.match(source, /else if\(archived\.type==="arcgis"\)\{[\s\S]*?for\(const entry of archived\.entries\|\|\[\]\)/, "WHYMAP must render the archived ArcGIS legend entries");
  assert.match(source, /archivedLegendUrl\(entry\.image_path\)/, "WHYMAP symbols must resolve archived provider image paths");
  assert.match(source, /image\.src=url/, "WHYMAP legend symbols must load the archived provider image URLs");
  const providerCacheBuilder = readFileSync(new URL("../scripts/build-provider-legend-cache.py", import.meta.url), "utf8");
  assert.match(providerCacheBuilder, /item\.get\("imageData"\)/, "ArcGIS provider legend images must be decoded from the source imageData");
  assert.match(source, /record\.id==="geology"\?"fault-line"/);
  assert.match(source, /record\.id==="darvaza"\?"point-swatch"/);
  const macrostrat = source.slice(source.indexOf('if(id==="geology-lithology")'), source.indexOf('\n    if(id==="desertification")'));
  assert.match(macrostrat, /keys:\[\]/, "Macrostrat tiles must not get invented colour keys");
  assert.match(macrostrat, /does not publish a matching class legend/);
  assert.match(source, /data-provider-legend/);
  assert.match(source, /HF_LEGEND_BASE="https:\/\/huggingface\.co\/datasets\/drake31\/darvaza-watch-data\/resolve\/main\/geography\/legends\//, "Provider legend archive must use the published geography/legends directory");
  assert.match(source, /path\.startsWith\("geography\/legends\/"\)/, "Archived legend paths must be constrained to the published legend directory");
  assert.match(source, /HF_LEGEND_BASE\+"manifest\.json/, "Provider legend manifest must be loaded from the archive");
  assert.match(source, /renderProviderLegend/);
}
