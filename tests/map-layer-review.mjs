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
  { id: "topography", kind: "image", match: "World_Hillshade", providerLegend: true },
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
    const discovered = await page.evaluate(async id => {
      const response = await fetch("./site-assets/provider-legends.json");
      if (!response.ok) return false;
      const index = await response.json();
      return Array.isArray(index.discovered_layers) && index.discovered_layers.includes(id) &&
        (Boolean(index.legends?.[id]) || Boolean(index.unavailable?.[id]));
    }, spec.id).catch(() => false);
    if (!discovered) failures.push(persona + " pass " + pass + ": " + spec.id + " is missing from the automated provider-legend discovery index");
  }
  if (spec.kind === "image") {
    await page.waitForFunction(id => {
      const row = document.querySelector('[data-layer-id="' + CSS.escape(id) + '"]');
      const status = row?.querySelector(".layer-status");
      return row?.dataset.status === "error" || (status?.title || "").includes("map tiles loaded");
    }, spec.id, { timeout: 22000 }).catch(() => {});
    const state = await page.locator('[data-layer-id="' + spec.id + '"]').evaluate(row => ({
      status: row.dataset.status,
      label: row.querySelector(".layer-status")?.textContent || "",
      detail: row.querySelector(".layer-status")?.title || ""
    }));
    if (state.status === "error") {
      failures.push(persona + " pass " + pass + ": " + spec.id + " failed to load any map tiles (" + state.label + ")");
    } else if (!state.detail.includes("map tiles loaded") || state.detail.includes("some tile requests failed")) {
      failures.push(persona + " pass " + pass + ": " + spec.id + " has missing or failed map tiles (" + JSON.stringify(state) + ")");
    }
  } else if (spec.kind === "manifest") {
    await page.waitForFunction(id => {
      const row = document.querySelector('[data-layer-id="' + CSS.escape(id) + '"]');
      const status = row?.querySelector(".layer-status");
      return row?.dataset.status === "error" || row?.dataset.status === "available";
    }, spec.id, { timeout: 20000 }).catch(() => {});
    const state = await page.locator('[data-layer-id="' + spec.id + '"]').evaluate(row => ({
      status: row.dataset.status,
      label: row.querySelector(".layer-status")?.textContent || "",
      detail: row.querySelector(".layer-status")?.title || ""
    }));
    if (state.status === "error") {
      failures.push(persona + " pass " + pass + ": " + spec.id + " manifest failed (" + state.label + ")");
    } else {
      // The manifest fetch can resolve before the layer's explanatory title is populated.
      // Wait for the complete, truthful coverage note rather than sampling an empty title.
      await page.waitForFunction(id => {
        const row = document.querySelector('[data-layer-id="' + CSS.escape(id) + '"]');
        const detail = row?.querySelector(".layer-status")?.title?.toLowerCase() || "";
        return detail.includes("per-observation geometry") &&
          detail.includes("published crater aoi shown") &&
          detail.includes("not assigned");
      }, spec.id, { timeout: 20000 }).catch(() => {});
      const refreshed = await page.locator('[data-layer-id="' + spec.id + '"]').evaluate(row => ({
        status: row.dataset.status,
        label: row.querySelector(".layer-status")?.textContent || "",
        detail: row.querySelector(".layer-status")?.title || ""
      }));
      state.detail = refreshed.detail;
      state.label = refreshed.label;
      const observationCount = Number((state.detail.match(/[0-9,]+/) || ["0"])[0].replace(/,/g, ""));
      const geometryMatch = state.detail.match(/([0-9,]+) with per-observation geometry or bounding extent/i);
      const mappedCount = Number((geometryMatch?.[1] || "0").replace(/,/g, ""));
      const detail = state.detail.toLowerCase();
      const label = state.label.toLowerCase();
      const hasHonestCoverageState = mappedCount > 0
        ? (label.includes("published dataset") || label.includes("maglumat toplumy"))
        : (label.includes("no scene footprints") || label.includes("sahne araçäkleri ýok"));
      if (state.status !== "available" || !observationCount || !Number.isFinite(mappedCount) ||
          !detail.includes("per-observation geometry or bounding extent") ||
          !detail.includes("published crater aoi shown") ||
          !detail.includes("remain unmapped") || !hasHonestCoverageState) {
        failures.push(persona + " pass " + pass + ": " + spec.id + " did not report a truthful scene-coverage state and manifest AOI (" + JSON.stringify(state) + ")");
      }
    }
  } else {
    await page.waitForFunction(id => {
      const row = document.querySelector('[data-layer-id="' + CSS.escape(id) + '"]');
      const label = row?.querySelector(".layer-status")?.textContent || "";
      return row?.dataset.status === "error" || /[0-9][0-9.,]*\s*(FEATURES|OBÝEKTLER)/i.test(label);
    }, spec.id, { timeout: 45000 }).catch(() => {});
    const state = await page.locator('[data-layer-id="' + spec.id + '"]').evaluate(row => ({
      status: row.dataset.status,
      label: row.querySelector(".layer-status")?.textContent || ""
    }));
    if (state.status === "error") {
      console.warn("UPSTREAM VECTOR UNAVAILABLE | " + spec.id + " | " + state.label);
    } else if (!/[0-9][0-9.,]*\s*(FEATURES|OBÝEKTLER)/i.test(state.label)) {
      failures.push(persona + " pass " + pass + ": " + spec.id + " did not report a feature count (" + JSON.stringify(state) + ")");
    }
  }

  await toggle.uncheck();
  if (await toggle.isChecked()) failures.push(persona + " pass " + pass + ": " + spec.id + " did not turn off");
}

async function reviewPersona(persona, pass) {
  const page = await context.newPage();
  await page.setViewportSize(persona.viewport);
  page.setDefaultTimeout(12000);
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => {
    if (message.type() === "warning" && message.text().includes("MAP TILE REQUEST FAILED")) {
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
      if (!(guide.includes("Choose a topic") || guide.includes("Mowzugy saýlaň")) ||
          !(guide.includes("Read the active map legend") || guide.includes("Her çyzygyň, şekiliň we reňkiň manysyny bilmek üçin işjeň karta belgisini okaň."))) {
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
  assert.match(source, /Array\.isArray\(item\.entries\)/, "WHYMAP must render cached provider legend entries");
  assert.match(source, /image\.src=entry\.image/, "WHYMAP legend symbols must use the cached provider image files");
  const providerCacheBuilder = readFileSync(new URL("../scripts/build-provider-legend-cache.py", import.meta.url), "utf8");
  assert.match(providerCacheBuilder, /item\.get\("imageData"\)/, "ArcGIS provider legend images must be decoded from the source imageData");
  assert.match(source, /record\.id==="geology"\?"fault-line"/);
  assert.match(source, /record\.id==="darvaza"\?"point-swatch"/);
  const macrostrat = source.slice(source.indexOf('if(id==="geology-lithology")'), source.indexOf('\n    if(id==="desertification")'));
  assert.match(macrostrat, /keys:\[\]/, "Macrostrat tiles must not get invented colour keys");
  assert.match(macrostrat, /does not publish a matching class legend/);
  assert.match(source, /data-provider-legend/);
  assert.match(source, /provider-legends/);
  assert.match(source, /renderProviderLegend/);
}
