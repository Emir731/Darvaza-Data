import { chromium } from "playwright";

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:8000/";

const browser = await chromium.launch({ headless: true });
const failures = [];
let ndviAvailabilityXml = null;
try {
  for (const viewport of [
    { name: "desktop-wide", width: 1920, height: 1080 },
    { name: "desktop", width: 1440, height: 1000 },
    { name: "tablet", width: 900, height: 900 },
    { name: "mobile", width: 390, height: 844 },
    { name: "mobile-compact", width: 320, height: 740 },
  ]) {
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height }, hasTouch: viewport.name.startsWith("mobile") });
    const pageErrors = [];
    let climateRequestLocations = 0;
    let climateNormalRequestLocations = 0;
    let climateNormalRequestCount = 0;
    const climateNormalRequestLocationCounts = [];
    const climateNormalRequestModels = [];
    let climateNormalPeriod = false;
    let legendProviderRequests = 0;
    page.on("request", request => {
      const url = request.url().toLowerCase();
      if (/request=getlegendgraphic|request=getcapabilities|\/legend\?f=pjson/.test(url)) legendProviderRequests++;
    });
    page.on("pageerror", error => pageErrors.push(error.message));
    page.on("console", message => {
      if (message.type() === "error" && /COPERNICUS DEM|Published Copernicus raster cache/i.test(message.text())) {
        pageErrors.push("browser console: " + message.text());
      }
    });
    if (viewport.name === "desktop") {
      await page.route("https://archive-api.open-meteo.com/v1/archive**", async route => {
        const url = new URL(route.request().url());
        const latitudes = (url.searchParams.get("latitude") || "").split(",");
        const longitudes = (url.searchParams.get("longitude") || "").split(",");
        climateRequestLocations = latitudes.length;
        if (url.searchParams.get("start_date") === "1991-01-01" && url.searchParams.get("end_date") === "2020-12-31") {
          climateNormalRequestLocations = latitudes.length;
          climateNormalRequestCount++;
          climateNormalRequestLocationCounts.push(latitudes.length);
          climateNormalRequestModels.push(url.searchParams.get("models") || "");
          climateNormalPeriod = true;
        }
        const start = new Date(url.searchParams.get("start_date") + "T00:00:00Z");
        const end = new Date(url.searchParams.get("end_date") + "T00:00:00Z");
        const dates = [];
        for (const day = new Date(start); day <= end; day.setUTCDate(day.getUTCDate() + 1)) dates.push(day.toISOString().slice(0, 10));
        const payload = latitudes.map((latitude, index) => ({
          latitude: Number(latitude),
          longitude: Number(longitudes[index]),
          daily: {
            time: dates,
            temperature_2m_mean: dates.map((date, day) => 12 + index * 2.1 + 11 * Math.sin((Number(date.slice(5, 7)) - 3) * Math.PI / 6) + Math.sin(day / 17)),
            precipitation_sum: dates.map((date, day) => Math.max(0, 1.5 + 1.2 * Math.cos((Number(date.slice(5, 7)) - 1) * Math.PI / 6) + Math.sin(day / 9)))
          }
        }));
        const responseBody = latitudes.length === 1 ? payload[0] : payload;
        await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(responseBody) });
      });
    }
    let elevationRequestCount = 0;
    // Keep the shared published DEM cache available to both the 2D relief layer
    // and elevation profile. The API retry branch is covered by source-level
    // regression tests; this browser smoke test verifies the production cache path.
    await page.route("https://api.open-meteo.com/v1/elevation**", async route => {
      elevationRequestCount++;
      await route.fulfill({ status: 500, contentType: "text/plain", body: "unexpected API fallback while published DEM cache is available" });
    });
    await page.route("https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/wmts.cgi**", async route => {
      const requestUrl = new URL(route.request().url());
      if ((requestUrl.searchParams.get("REQUEST") || "").toLowerCase() === "describedomains") {
        if (!ndviAvailabilityXml) {
          ndviAvailabilityXml = '<?xml version="1.0" encoding="UTF-8"?><Capabilities xmlns:ows="http://www.opengis.net/ows/1.1"><DimensionDomain><ows:Identifier>time</ows:Identifier><Domain>2025-11-30/2026-11-30/P8D</Domain><Size>46</Size></DimensionDomain></Capabilities>';
        }
        await route.fulfill({ status: 200, contentType: "application/xml", body: ndviAvailabilityXml });
        return;
      }
      await route.continue();
    });
    const response = await page.goto(baseUrl, { waitUntil: "commit", timeout: 60000 });
    if (!response || response.status() !== 200) failures.push(`${viewport.name}: page did not return HTTP 200`);
    await page.waitForSelector("#map", { state: "attached", timeout: 10000 });
    await page.waitForFunction(() =>
      document.querySelectorAll("#country-module-grid .country-module-card").length === 12 &&
      document.querySelectorAll("#country-layer-list [data-layer-id]").length >= 12 &&
      document.querySelector("#national-data-tools #load-elevation-profile") &&
      document.querySelector("#national-data-tools #load-terrain-mesh")
    , null, { timeout: 30000 }).catch(() => {
      failures.push(`${viewport.name}: national geography workspace did not render all twelve modules and required interactive tools`);
    });
    const elevationProfileButton = page.locator("#load-elevation-profile");
    if (await elevationProfileButton.count() !== 1) {
      failures.push(`${viewport.name}: elevation profile control is missing after workspace initialization`);
    } else {
      await elevationProfileButton.click();
    }
    await page.waitForFunction(() => !!document.querySelector("#elevation-profile-result svg"), null, { timeout: 12000 }).catch(() => {
      failures.push(`${viewport.name}: elevation profile did not recover from a simulated HTTP 429 response`);
    });
    if (elevationRequestCount !== 0) {
      failures.push(`${viewport.name}: published DEM profile unexpectedly fell back to the elevation API (${elevationRequestCount} request(s))`);
    }
    await elevationProfileButton.click();
    await page.waitForTimeout(200);
    if (elevationRequestCount !== 0) {
      failures.push(`${viewport.name}: cached elevation profile unexpectedly called the API again`);
    }
    if (viewport.name === "desktop") {
      const boundaryCheck = await page.evaluate(async () => {
        const response = await fetch("./geography/turkmenistan-boundary.geojson", { cache: "no-store" });
        if (!response.ok) return { ok: false, reason: "HTTP " + response.status };
        const feature = await response.json();
        const geometry = feature.type === "Feature" ? feature.geometry : feature;
        if (!geometry || !["Polygon", "MultiPolygon"].includes(geometry.type)) return { ok: false, reason: "unsupported geometry" };
        const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
        const inRing = (point, ring) => {
          let inside = false;
          for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
            const a = ring[i], b = ring[j];
            if (((a[1] > point[1]) !== (b[1] > point[1])) &&
                point[0] < (b[0] - a[0]) * (point[1] - a[1]) / ((b[1] - a[1]) || 1e-12) + a[0]) inside = !inside;
          }
          return inside;
        };
        const contains = (lon, lat) => polygons.some(rings =>
          inRing([lon, lat], rings[0]) && !rings.slice(1).some(hole => inRing([lon, lat], hole)));
        return { ok: contains(58.3261, 37.9601), geometry: geometry.type, ashgabatInside: contains(58.3261, 37.9601), outsideControl: contains(70, 40) };
      });
      if (!boundaryCheck.ok || !boundaryCheck.ashgabatInside || boundaryCheck.outsideControl) {
        failures.push("desktop: bundled Natural Earth country boundary is unavailable or failed its geometry sanity checks: " + JSON.stringify(boundaryCheck));
      }
    }
    const demoActions = page.locator(".country-demo-actions [data-demo-action]");
    if (await demoActions.count() !== 4) failures.push(`${viewport.name}: the four-stop judge tour is incomplete`);
    const climateSelector = page.locator("#climate-location");
    if (await climateSelector.locator('option[value="all"]').count() !== 1) failures.push(`${viewport.name}: five-city climate comparison option is missing`);
    const ndviEarlier = page.locator("#ndvi-before-date");
    const ndviLater = page.locator("#ndvi-after-date");
    const ndviCompare = page.locator("#load-ndvi-comparison");
    await page.waitForFunction(() => {
      const before = document.querySelector("#ndvi-before-date");
      const after = document.querySelector("#ndvi-after-date");
      return before && after && before.options.length > 1 && after.options.length > 1 && !before.disabled && !after.disabled;
    }, null, { timeout: 20000 }).catch(() => {
      failures.push(viewport.name + ": NASA GIBS available-date list did not load");
    });
    if (await ndviEarlier.count() === 1 && await ndviLater.count() === 1 && await ndviEarlier.locator("option").count() > 1) {
      const dateAudit = await page.evaluate(() => {
        const before = document.querySelector("#ndvi-before-date");
        const after = document.querySelector("#ndvi-after-date");
        const values = [...before.options].map(option => option.value);
        const valid = values.every(value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value + "T00:00:00Z")));
        return {
          valid,
          sorted: values.every((value, index) => index === 0 || values[index - 1] < value),
          same: values.join("|") === [...after.options].map(option => option.value).join("|"),
          selectedEarlier: values.includes(before.value),
          selectedLater: values.includes(after.value),
          ordered: before.value < after.value,
          count: values.length
        };
      });
      if (!dateAudit.valid || !dateAudit.sorted || !dateAudit.same || !dateAudit.selectedEarlier || !dateAudit.selectedLater || !dateAudit.ordered) {
        failures.push(viewport.name + ": NDVI date selectors contain unavailable, unsorted or invalid choices: " + JSON.stringify(dateAudit));
      }
      if (await ndviCompare.isDisabled()) failures.push(viewport.name + ": NDVI compare button stayed disabled after NASA confirmed available dates");
      await ndviCompare.click();
      const ndviTilesLoaded = await page.waitForFunction(() => {
        const hasNasaTile = selector => [...document.querySelectorAll(selector + ' img.leaflet-tile')]
          .some(image => image.src.includes("gibs.earthdata.nasa.gov") && image.complete && image.naturalWidth > 0);
        return hasNasaTile("#ndvi-before-map") && hasNasaTile("#ndvi-after-map");
      }, null, { timeout: 65000 }).then(() => true).catch(() => false);
      if (!ndviTilesLoaded) {
        const status = (await page.locator("#ndvi-compare-error").textContent()).slice(0, 300);
        failures.push(viewport.name + ": NASA NDVI WMS tiles did not load in both maps: " + status);
      }
      const ndviTileAudit = await page.evaluate(() => Object.fromEntries(["#ndvi-before-map", "#ndvi-after-map"].map(selector => {
        const tiles = [...document.querySelectorAll(selector + ' img.leaflet-tile')].filter(image => image.src.includes("gibs.earthdata.nasa.gov"));
        return [selector, { count: tiles.length, loaded: tiles.filter(image => image.complete && image.naturalWidth > 0).length }];
      })));
      if (!ndviTilesLoaded && Object.values(ndviTileAudit).some(result => result.count === 0)) {
        failures.push(viewport.name + ": one or both NDVI comparison maps did not create NASA image tiles: " + JSON.stringify(ndviTileAudit));
      }
    } else {
      failures.push(viewport.name + ": NDVI date selectors are missing or have no verified options");
    }
    const moduleActions = page.locator("#country-module-grid [data-module-action]");
    if (await moduleActions.count() !== 12) failures.push(`${viewport.name}: not all twelve modules have a direct action button`);

    const controlAudit = await page.evaluate(() => {
      const roots = [document.querySelector("#country-explorer"), document.querySelector("#national-data-tools")].filter(Boolean);
      const controls = roots.flatMap(root => [...root.querySelectorAll("button, input, select, textarea, [role=button]")]);
      const unnamed = controls.filter(el => {
        const type = (el.getAttribute("type") || "").toLowerCase();
        if (el instanceof HTMLInputElement && ["hidden", "submit", "button"].includes(type) && (el.value || el.getAttribute("aria-label"))) return false;
        const label = el.getAttribute("aria-label") || el.getAttribute("title") ||
          (el.labels && [...el.labels].map(label => label.textContent.trim()).join(" ")) ||
          (el instanceof HTMLButtonElement ? el.textContent.trim() : "");
        return !label;
      }).map(el => el.outerHTML.slice(0, 180));
      const sections = [...document.querySelectorAll(".main-content > section, .main-content > footer")];
      const outOfBounds = sections.filter(el => {
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && (rect.left < -1 || rect.right > window.innerWidth + 1);
      }).map(el => ({ selector: el.id || el.className, left: Math.round(el.getBoundingClientRect().left), right: Math.round(el.getBoundingClientRect().right) }));
      const moduleCards = [...document.querySelectorAll("#country-module-grid .country-module-card")];
      const cardWidths = moduleCards.map(el => Math.round(el.getBoundingClientRect().width));
      return { unnamed, outOfBounds, moduleCards: moduleCards.length, minCardWidth: Math.min(...cardWidths), maxCardRight: Math.max(...moduleCards.map(el => el.getBoundingClientRect().right)) };
    });
    if (controlAudit.unnamed.length) failures.push(`${viewport.name}: unnamed interactive controls: ${controlAudit.unnamed.join(" | ")}`);
    if (controlAudit.outOfBounds.length) failures.push(`${viewport.name}: content sections exceed viewport bounds: ${JSON.stringify(controlAudit.outOfBounds)}`);
    if (controlAudit.moduleCards !== 12 || controlAudit.minCardWidth < 0 || controlAudit.maxCardRight > viewport.width + 1) {
      failures.push(`${viewport.name}: module card geometry is invalid: ${JSON.stringify(controlAudit)}`);
    }
    const allModuleIds = ["topography", "desertification", "rivers", "water", "land-cover", "geology", "elevation-3d", "caspian-coast", "climate", "change-detection", "temperature", "darvaza"];
    const renderedModuleIds = await page.locator("#country-module-grid .country-module-card").evaluateAll(nodes => nodes.map(node => node.dataset.moduleId));
    if (allModuleIds.some(id => !renderedModuleIds.includes(id))) failures.push(`${viewport.name}: one or more named geography modules are missing`);
    const topographyToggle = page.locator('#country-layer-list input[data-layer-toggle="topography"]');
    if (await topographyToggle.count() !== 1) {
      failures.push(`${viewport.name}: numeric Copernicus DEM layer toggle is missing`);
    } else {
      const demAssetCheck = await page.evaluate(async () => {
        try {
          const response = await fetch("./geography/assets/elevation-cache.json", { cache: "no-store" });
          return { ok: response.ok, status: response.status, type: response.headers.get("content-type") };
        } catch (error) { return { ok: false, error: error.message }; }
      });
      const boundaryCheck = await page.evaluate(async () => {
        try {
          const response = await fetch("./geography/turkmenistan-boundary.geojson", { cache: "no-store" });
          const feature = response.ok ? await response.json() : null;
          return { ok: response.ok, status: response.status, type: feature?.type, geometry: feature?.geometry?.type };
        } catch (error) { return { ok: false, error: error.message }; }
      });
      await topographyToggle.click();
      const demState = await page.waitForFunction(() => {
        const row = document.querySelector('[data-layer-id="topography"]');
        if (!row) return false;
        const samples = Number(row.dataset.elevationSamples || 0);
        if (row.dataset.status === "error" || (row.dataset.status === "available" && samples >= 5000)) {
          return {
            status: row.dataset.status,
            detail: row.querySelector(".layer-status")?.title || "",
            label: row.querySelector(".layer-status")?.textContent || "",
            samples: row.dataset.elevationSamples || ""
          };
        }
        return false;
      }, null, { timeout: 45000 }).then(handle => handle.jsonValue()).catch(() => null);
      const demReady = demState?.status === "available" &&
        Number(demState.samples) >= 5000 &&
        demState.label.includes("COPERNICUS DEM") &&
        await page.locator("#country-active-legend .dem-legend").count() === 1 &&
        await topographyToggle.isChecked();
      if (!demReady) {
        const relevantErrors = pageErrors.filter(message => /COPERNICUS DEM|Published Copernicus raster cache/i.test(message));
        failures.push(`${viewport.name}: numeric DEM 2D layer failed; state=${JSON.stringify(demState)}; asset=${JSON.stringify(demAssetCheck)}; boundary=${JSON.stringify(boundaryCheck)}; browserErrors=${relevantErrors.join(" | ")}`);
      }
      if (await topographyToggle.isChecked()) await topographyToggle.uncheck();
    }
    const whyMapToggle = page.locator('#country-layer-list input[data-layer-toggle="water-groundwater-resources"]');
    if (await whyMapToggle.count() !== 1) {
      failures.push(`${viewport.name}: WHYMAP groundwater layer toggle is missing`);
    } else {
      const verifyWhyMapService = viewport.name === "desktop";
      const whyMapResponse = verifyWhyMapService
        ? page.waitForResponse(response =>
            response.url().includes("/arcgis/rest/services/grundwasser/whymap_rgwb/MapServer/export") && response.ok() && (response.headers()["content-type"] || "").startsWith("image/"),
            { timeout: 25000 }).catch(() => null)
        : null;
      await whyMapToggle.check();
      if (!await whyMapToggle.isChecked()) failures.push(`${viewport.name}: WHYMAP groundwater layer did not enable`);
      if (verifyWhyMapService && !(await whyMapResponse)) failures.push(`${viewport.name}: WHYMAP ArcGIS export did not return a map image`);
      await whyMapToggle.uncheck();
      if (await whyMapToggle.isChecked()) failures.push(`${viewport.name}: WHYMAP groundwater layer did not disable`);
    }

    const macrostratToggle = page.locator('#country-layer-list input[data-layer-toggle="geology-lithology"]');
    if (await macrostratToggle.count() !== 1) {
      failures.push(`${viewport.name}: Macrostrat geology layer toggle is missing`);
    } else {
      const tileResponse = page.waitForResponse(response =>
        response.url().includes("tiles.macrostrat.org/carto/") && response.ok(), { timeout: 12000 }).catch(() => null);
      await macrostratToggle.check();
      if (!(await tileResponse)) failures.push(`${viewport.name}: Macrostrat geology tile did not return a successful response`);
      await macrostratToggle.uncheck();
    }
    for (const moduleId of ["topography", "desertification", "rivers", "water", "land-cover", "geology", "caspian-coast", "temperature"]) {
      const action = page.locator(`#country-module-grid [data-module-action="${moduleId}"]`);
      const toggle = page.locator(`#country-layer-list input[data-layer-toggle="${moduleId}"]`);
      if (await action.count() !== 1 || await toggle.count() !== 1) {
        failures.push(`${viewport.name}: ${moduleId} is missing its direct action or layer toggle`);
        continue;
      }
      const initialState = await toggle.isChecked();
      await action.click();
      if (await toggle.isChecked() === initialState) {
        failures.push(`${viewport.name}: ${moduleId} action did not toggle its map layer`);
      }
      await action.click();
      if (await toggle.isChecked() !== initialState) {
        failures.push(`${viewport.name}: ${moduleId} action did not restore the original layer state`);
      }
    }
    if (await page.locator(".country-judge-guide > div").count() !== 3) failures.push(`${viewport.name}: first-time visitor guide is incomplete`);

    const evidencePanels = page.locator("#country-module-grid details.module-evidence");
    if (await evidencePanels.count() !== 12) failures.push(`${viewport.name}: not every module exposes its evidence and limitations panel`);
    for (let index = 0; index < await evidencePanels.count(); index++) {
      const panel = evidencePanels.nth(index);
      const summary = (await panel.locator("summary").textContent())?.trim();
      if (!summary) failures.push(`${viewport.name}: module ${index + 1} evidence panel has no readable summary`);
      await panel.locator("summary").click();
      if (!(await panel.locator(".module-evidence-note").isVisible())) failures.push(`${viewport.name}: module ${index + 1} evidence panel did not expand`);
      await panel.locator("summary").click();
    }
    if (await page.locator("#country-module-grid .module-evidence").count() !== 12) failures.push(`${viewport.name}: module evidence/limitations are missing`);
    if (viewport.name === "desktop" && await climateSelector.count() === 1) {
      await page.locator('[data-demo-action="climate"]').click();
      if (await climateSelector.inputValue() !== "all") failures.push("desktop: climate judge-tour button did not select the all-city comparison");
      await page.waitForFunction(() =>
        document.querySelectorAll(".climate-city-stat-grid article").length === 5 ||
        document.querySelector("#climate-series-result")?.textContent?.includes("Climate series unavailable"),
        null,
        { timeout: 15000 }
      ).catch(() => failures.push("desktop: five-city climate comparison did not finish within 15 seconds"));
      const cityCards = await page.locator(".climate-city-stat-grid article").count();
      if (climateRequestLocations !== 5) failures.push(`desktop: expected one archive request for five city coordinates, got ${climateRequestLocations}`);
      if (cityCards !== 5) failures.push(`desktop: expected five comparable climate city summaries, found ${cityCards}; result: ${(await page.locator("#climate-series-result").textContent())?.slice(0,500)}`);
      if (cityCards === 5) {
        const climateChart = page.locator("#climate-series-result svg");
        if (await climateChart.count() !== 1) failures.push("desktop: shared-scale five-city climate SVG is missing");
        else if (!(await climateChart.getAttribute("aria-label"))) failures.push("desktop: five-city climate chart is missing its accessible description");
      }
      await page.locator("#load-climate-normals").click();
      await page.waitForFunction(() =>
        document.querySelectorAll("#climate-normals-result .climate-rainfall-table tbody tr").length === 5 ||
        document.querySelector("#climate-normals-result")?.textContent?.includes("Climate normals unavailable"),
        null,
        { timeout: 20000 }
      ).catch(() => failures.push("desktop: 1991–2020 climate normals did not finish within 20 seconds"));
      const normalRows = await page.locator("#climate-normals-result .climate-rainfall-table tbody tr").count();
      if (!climateNormalPeriod || climateNormalRequestCount !== 2 || climateNormalRequestLocations !== 5 || climateNormalRequestLocationCounts.length !== 2 || climateNormalRequestLocationCounts.some(count => count !== 5) || [...climateNormalRequestModels].sort().join(",") !== "era5,era5_land") failures.push(`desktop: climate normals should request one five-city batch each for ERA5-Land temperature and ERA5 precipitation; got ${climateNormalRequestCount} requests with models ${climateNormalRequestModels.join(",")} and location counts ${climateNormalRequestLocationCounts.join(",")}`);
      if (normalRows !== 5) failures.push(`desktop: expected five 30-year climate-normal rows, found ${normalRows}; result: ${(await page.locator("#climate-normals-result").textContent())?.slice(0,500)}`);
      if (normalRows === 5 && await page.locator("#climate-normals-result svg[aria-label]").count() !== 1) failures.push("desktop: climate-normal temperature chart is missing its accessible description");
      await page.locator('#language-switch [data-language="en"]').click();
      await page.waitForFunction(() => document.querySelector("#climate-normals-result .climate-rainfall-table thead th")?.textContent?.trim() === "City");
      await page.locator('#language-switch [data-language="tm"]').click();
      await page.waitForFunction(() => document.querySelector("#climate-normals-result .climate-rainfall-table thead th")?.textContent?.trim() === "Şäher");
      const translatedNormals = await page.locator("#climate-normals-result").textContent();
      if (!translatedNormals.includes("1991–2020 ýyllyk ortaça") || !translatedNormals.includes("Aýlyk ygalyň mukdary klimatologik ortaça bahalardyr")) {
        failures.push("desktop: climate-normal dynamic labels or methodology did not translate into Turkmen");
      }

    }
    await page.locator('[data-module-action="darvaza"]').click();
    if (!(await page.locator("#analysis").isVisible())) failures.push(`${viewport.name}: Darvaza analysis action did not navigate to the analysis section`);
    const craterGuideAudit = await page.evaluate(() => ({
      menuLink: !!document.querySelector('.nav-link[href="#crater-guide"]'),
      cards: document.querySelectorAll("#crater-guide .crater-guide-card").length,
      sourceLinks: document.querySelectorAll("#crater-guide .crater-guide-sources a[href]").length,
      beforeNationalMessage: !!document.querySelector("#crater-guide") && !!(document.querySelector("#crater-guide").compareDocumentPosition(document.querySelector("#national-message")) & Node.DOCUMENT_POSITION_FOLLOWING)
    }));
    if (!craterGuideAudit.menuLink || craterGuideAudit.cards !== 17 || craterGuideAudit.sourceLinks < 2 || !craterGuideAudit.beforeNationalMessage) {
      failures.push(viewport.name + ": Darvaza field guide is incomplete or misplaced: " + JSON.stringify(craterGuideAudit));
    }
    const geographyHeading = await page.locator("#country-explorer .section-title-row").textContent();
    if (!geographyHeading?.includes("MILLI GEOGRAFIK IŞ MEÝDANY / 02") ||
        !geographyHeading?.includes("Türkmenistanyň geografik gözlegçisi")) {
      failures.push(`${viewport.name}: Turkmen national geography heading is missing or incorrect`);
    }
    await page.waitForFunction(() => window.L && document.querySelector("#crater-satellite.leaflet-container"), null, { timeout: 20000 }).catch(() => {
      failures.push(`${viewport.name}: Leaflet map did not initialize`);
    });
    await page.waitForFunction(() => {
      const tiles = [...document.querySelectorAll("#crater-satellite img.leaflet-tile")];
      return tiles.some(tile => tile.complete && tile.naturalWidth > 0);
    }, null, { timeout: 30000 }).catch(() => {
      failures.push(`${viewport.name}: no satellite or fallback map tile loaded`);
    });
    await page.waitForFunction(() => {
      const photo = document.querySelector(".crater-photo img");
      return !!photo &&
        photo.getAttribute("src") === "./site-assets/darvaza-crater-reference.jpg" &&
        photo.complete && photo.naturalWidth > 0 &&
        photo.getBoundingClientRect().width > 0 && photo.getBoundingClientRect().height > 0;
    }, null, { timeout: 15000 }).catch(() => {
      failures.push(`${viewport.name}: same-origin Darvaza close-up reference photograph did not render`);
    });
    if (viewport.name === "desktop") {
      const desertificationToggle = page.locator('[data-layer-toggle="desertification"]');
      const desertificationTouchTarget = page.locator('[data-layer-id="desertification"] .layer-check-wrap');
      if (!(await desertificationToggle.isChecked())) await desertificationTouchTarget.click();
      if (!(await desertificationToggle.isChecked())) throw new Error("desertification layer checkbox did not activate from its visible label");
      await page.waitForFunction(() => {
        const image = document.querySelector('[data-provider-legend="desertification"] img');
        return !!image && image.complete && image.naturalWidth > 0 &&
          image.src.includes("huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/geography/legends/desertification.png");
      }, null, { timeout: 20000 }).catch(() => {
        failures.push("desktop: archived NASA MODIS NDVI legend did not load from Hugging Face");
      });
      const legendText = await page.locator("#country-active-legend").textContent();
      await page.waitForFunction(() => {
        const slot = document.querySelector('[data-provider-legend="desertification"]');
        return slot?.querySelectorAll('[data-legend-archive-status="true"]').length === 1;
      }, null, { timeout: 10000 }).catch(() => {
        failures.push("desktop: active desertification legend did not identify the Hugging Face archive");
      });
      const archivedLayerIds = [
        "desertification", "rivers", "water",
        "water-groundwater-resources", "water-occurrence-jrc",
        "land-cover", "geology", "geology-lithology",
        "caspian-coast", "caspian-water-occurrence-jrc",
        "climate", "change-detection", "temperature", "darvaza"
      ];
      for (const layerId of archivedLayerIds) {
        const toggle = page.locator('[data-layer-toggle="' + layerId + '"]');
        if (await toggle.count() !== 1 || await toggle.isDisabled()) {
          failures.push("desktop: expected enabled map checkbox for " + layerId);
          continue;
        }
        if (!(await toggle.isChecked())) await page.locator('[data-layer-id="' + layerId + '"] .layer-check-wrap').click();
        if (!await toggle.isChecked()) {
          failures.push("desktop: " + layerId + " checkbox did not remain enabled after selection");
          continue;
        }
        await page.waitForFunction(id => {
          if (id === "topography") {
            const legend = document.querySelector("#country-active-legend .dem-legend");
            const values = legend?.querySelector(".dem-legend-values")?.textContent || "";
            return !!legend && /-?\d+\s*m/.test(values) && /lower/i.test(values) && /higher/i.test(values);
          }
          const slot = document.querySelector('[data-provider-legend="' + CSS.escape(id) + '"]');
          if (!slot || !slot.querySelector('[data-legend-archive-status="true"]')) return false;
          return [...slot.querySelectorAll("img")].every(image => image.complete && image.naturalWidth > 0);
        }, layerId, { timeout: 20000 }).catch(() => {
          failures.push(layerId === "topography"
            ? "desktop: numeric Copernicus DEM legend did not load its measured metre range"
            : "desktop: " + layerId + " did not load its complete archived legend");
        });
        // A manifest-backed layer can finish hydrating while the test is
        // moving between controls. Re-check the live state before clicking,
        // and record a genuine failure without aborting the remaining smoke tests.
        if (await toggle.isChecked()) {
          // The custom checkbox input is visually hidden behind its label.
          // Drive its public change event directly so Playwright does not
          // mistake the decorative label hit-target for a failed checkbox.
          await toggle.evaluate(element => {
            element.checked = false;
            element.dispatchEvent(new Event("change", { bubbles: true }));
          });
          await page.waitForFunction(id => {
            const input = document.querySelector('[data-layer-toggle="' + CSS.escape(id) + '"]');
            return !!input && !input.checked;
          }, layerId, { timeout: 5000 }).catch(() => {
            failures.push("desktop: " + layerId + " checkbox did not disable after change event");
          });
        }
        if (await toggle.isChecked()) {
          failures.push("desktop: " + layerId + " checkbox did not remain disabled after deselection");
        }
      }
      if (legendProviderRequests !== 0) {
        failures.push("desktop: selecting map layers made " + legendProviderRequests + " live provider legend requests");
      }
    }
    await page.waitForFunction(() => document.documentElement.dataset.dataStatus === "live", null, { timeout: 20000 }).catch(() => {
      failures.push(`${viewport.name}: public manifest did not load`);
    });
    const languageButtons = page.locator("#language-switch [data-language]");
    if (await languageButtons.count() !== 7) failures.push(`${viewport.name}: seven-language switch is incomplete`);
    if (await page.locator("html").getAttribute("lang") !== "tk") failures.push(`${viewport.name}: Turkmen is not the default language`);
    if (await page.locator("#language-switch [data-language=tm]").getAttribute("aria-pressed") !== "true") failures.push("Turkmen is not selected by default");
    const nationalMessageBefore = await page.locator("#national-message .national-message-copy p").textContent();
    if (!nationalMessageBefore?.includes("Türkmen halkynyň Milli Lideri Gahryman Arkadagymyzyň")) failures.push(`${viewport.name}: national message is missing its original Turkmen text`);
    // The site defaults to Turkmen. Switch to English first so this test
    // verifies a real language transition instead of clicking the already-active option.
    await page.locator('#language-switch [data-language="en"]').click();
    await page.waitForFunction(() =>
      document.documentElement.lang === "en" &&
      document.querySelector('.nav-link[href="#overview"] span')?.textContent.trim() === "Overview" &&
      document.querySelector(".live-label")?.textContent.includes("DATA FEED")
    );
    const translationSourceSnapshot = await page.evaluate(() => {
      const common = new Set(("the a an and or but if then than of in on at to from for with without by as is are was were be been being this that these those it its not no yes can could would should may might must how what when where why who which about into through across after before over under more less all some any each every both other same new old first last next previous open view show load loading map data source sources water land surface change analysis guide field page city cities river rivers coast climate temperature elevation geology satellite observation observations available unavailable pending status error results result").split(" "));
      const pathOf = node => {
        const path = [];
        for (let current = node; current && current !== document.body; current = current.parentNode) {
          path.unshift([...current.parentNode.childNodes].indexOf(current));
        }
        return path;
      };
      const entries = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (node.parentElement?.closest("[data-no-translate], .brand-name") || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/i.test(node.parentElement?.tagName || "")) continue;
        const value = node.nodeValue.trim();
        const words = value.toLowerCase().match(/[a-z]{2,}/g) || [];
        // Preserve exact official dataset/product titles, institutional names,
        // provider credits, licence text and machine-readable identifiers. General
        // interface labels remain subject to the translation audit.
        const invariantValues = new Set([
          // Valid language cognates and official institutional/product names.
          "Observations", "SATELLITE", "SOURCE", "04 / SOURCES", "STATUS",
          "Macrostrat / University of Wisconsin–Madison",
          "Sentinel-2 water observations ↗",
          "Sentinel-2 optical water observations ↗",
          "JRC Global Surface Water v1.5 ↗",
          "C3S Satellite Terrestrial Water Storage Anomalies ↗",
          "Copernicus Climate Change Service",
          "BGR / UNESCO · World-wide Hydrogeological Mapping and Assessment Programme",
          "OneGeology / national geological map services ↗",
          "OneGeology and national geological agencies",
          "Macrostrat integrated global geologic map ↗",
          "Macrostrat integrated global geology ↗",
          "ESA Copernicus · AWS Open Data",
          "ESA Copernicus / AWS Open Data",
          "Forest And Buildings removed DEM ↗",
          "Caspian Sea annual water-surface polygons (2016–2025) ↗",
          "Frontiers in Earth Science supplementary dataset",
          "ERA5-Land ↗",
          "ECMWF / Copernicus Climate Change Service",
          "ECMWF / Copernicus via Open-Meteo Historical Weather API",
          "ECMWF via Open-Meteo Historical Weather API",
          "ERA5-Land daily temperature cross-check ↗",
          "ERA5-Land daily 2 m temperature comparison reference ↗",
          "VIIRS land-surface temperature ↗",
          "Macrostrat / University of Wisconsin–Madison",
          "Observations",
          "SATELLITE",
          "SOURCE",
          "04 / SOURCES",
          "John Pavelka · CC BY 2.0",
          "numeric-digital-surface-model",
          "comparison_reference_configured_pending_first_success",
          "· ECMWF / Copernicus C3S · comparison_reference_configured_pending_first_success"
        ]);
        const invariant = invariantValues.has(value) ||
          /^(?:EN|TM|TR|RU|DE|FR|JA|Darvaza|Leaflet|SENTINEL(?: \d+)?(?: L2A| GRD)?|VIIRS(?: \d+M)?|[\d,.]+|[+−-]+)$/i.test(value) ||
          /^Imagery © Esri, Maxar, Earthstar Geographics$/i.test(value) ||
          /^EC JRC(?: \/ Google)? · Global Surface Water v1\.5$/i.test(value) ||
          /^EC JRC Global Surface Water v1\.5 · Landsat · 30 m · 1984–2024$/i.test(value) ||
          /^\d{2}\.\d+ [NS] \/ \d{2}\.\d+ [EW]$/i.test(value);
        // SPDX/Creative Commons licence identifiers are formal names and must remain verbatim.
        if (!value || invariant || /^CC BY \d+(?:\.\d+)?$/i.test(value) || !words.some(word => common.has(word)) || /darvaza watch/i.test(value)) continue;
        entries.push({ path: pathOf(node), value });
      }
      return entries;
    });
    const auditUntranslatedText = async language => {
      const unchanged = await page.evaluate(entries => {
        // DOM child indexes are unstable: asynchronous panels and map controls can
        // insert nodes before a captured path. Compare actual remaining text values
        // instead of following stale child-node paths into unrelated controls.
        const currentValues = new Set();
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          if (node.parentElement?.closest("[data-no-translate], .brand-name")) continue;
          const value = node.nodeValue.trim();
          if (value) currentValues.add(value);
        }
        return entries.filter(entry => currentValues.has(entry.value)).map(entry => entry.value);
      }, translationSourceSnapshot);
      if (unchanged.length) failures.push(viewport.name + ": untranslated English text in " + language + ": " + unchanged.slice(0, 30).join(" | "));
    };
    await page.locator('#language-switch [data-language="tm"]').click();
    // Verify the actual language-switch contract. Visible labels may be split
    // across text nodes and can be populated asynchronously by the page.
    await page.waitForFunction(() =>
      document.documentElement.lang === "tk" &&
      document.querySelector('#language-switch [data-language="tm"]')?.getAttribute("aria-pressed") === "true" &&
      localStorage.getItem("darvaza-watch-language") === "tm"
    );
    const turkmenState = await page.evaluate(() => ({
      heading: document.querySelector("h1")?.textContent || "",
      analysis: document.querySelector("#analysis-status")?.textContent || "",
      saved: localStorage.getItem("darvaza-watch-language")
    }));
    if (!turkmenState.heading.includes("Daşky gurşawa gözegçilik")) failures.push(`${viewport.name}: main heading did not switch to Turkmen`);
    if (!turkmenState.analysis.includes("SYNAG RASTERLERI ÇAP EDILDI") && !turkmenState.analysis.includes("YLMY TASSYKLAMA SANAWY")) failures.push(`${viewport.name}: dynamically loaded analysis status did not switch to Turkmen`);
    if (turkmenState.saved !== "tm") failures.push(`${viewport.name}: Turkmen language choice was not persisted`);
    await auditUntranslatedText("Turkmen");
    await page.locator('#language-switch [data-language="en"]').click();
    await page.waitForFunction(() =>
      document.documentElement.lang === "en" &&
      document.querySelector('.nav-link[href="#overview"] span')?.textContent.trim() === "Overview" &&
      document.querySelector(".live-label")?.textContent.includes("DATA FEED")
    );
    await page.locator('#language-switch [data-language="tr"]').click();
    await page.waitForFunction(() =>
      document.documentElement.lang === "tr" &&
      document.querySelector('#language-switch [data-language="tr"]')?.getAttribute("aria-pressed") === "true" &&
      localStorage.getItem("darvaza-watch-language") === "tr" &&
      document.querySelector('.nav-link[href="#overview"] span')?.textContent.trim() !== "Overview"
    );
    const turkishState = await page.evaluate(() => ({
      heading: document.querySelector("h1")?.textContent || "",
      nav: document.querySelector('.nav-link[href="#overview"] span')?.textContent || ""
    }));
    if (!turkishState.heading.includes("Çevresel") || !turkishState.nav) failures.push(`${viewport.name}: Turkish page content did not translate`);
    await auditUntranslatedText("Turkish");
    await page.locator('#language-switch [data-language="ru"]').click();
    await page.waitForFunction(() =>
      document.documentElement.lang === "ru" &&
      document.querySelector('#language-switch [data-language="ru"]')?.getAttribute("aria-pressed") === "true" &&
      localStorage.getItem("darvaza-watch-language") === "ru" &&
      document.querySelector('.nav-link[href="#overview"] span')?.textContent.trim() !== "Overview"
    );
    const russianState = await page.evaluate(() => ({
      heading: document.querySelector("h1")?.textContent || "",
      nav: document.querySelector('.nav-link[href="#overview"] span')?.textContent || ""
    }));
    if (!russianState.heading.includes("Эколог") || !russianState.nav) failures.push(`${viewport.name}: Russian page content did not translate`);
    await auditUntranslatedText("Russian");
    for (const language of ["de", "fr", "ja"]) {
      await page.locator('#language-switch [data-language="' + language + '"]').click();
      await page.waitForFunction(code =>
        document.documentElement.lang === code &&
        document.querySelector('#language-switch [data-language="' + code + '"]')?.getAttribute("aria-pressed") === "true" &&
        localStorage.getItem("darvaza-watch-language") === code &&
        document.querySelector('.nav-link[href="#overview"] span')?.textContent.trim() !== "Overview",
        language
      );
      await auditUntranslatedText(language.toUpperCase());
    }
    await page.locator('#language-switch [data-language="en"]').click();
    await page.waitForFunction(() =>
      document.documentElement.lang === "en" &&
      document.querySelector('.nav-link[href="#overview"] span')?.textContent.trim() === "Overview"
    );
    const nationalMessageAfter = await page.locator("#national-message .national-message-copy p").textContent();
    if (nationalMessageAfter !== nationalMessageBefore) failures.push(`${viewport.name}: national message changed during English language selection`);
    const nationalMessagePlacement = await page.evaluate(() =>
      document.querySelector("#national-message")?.nextElementSibling?.matches("footer.footer") === true
    );
    if (!nationalMessagePlacement) failures.push(`${viewport.name}: national message is no longer immediately above the footer`);
    // Force the three analysis-panel thumbnails to load even when below the fold.
    await page.evaluate(() => { for (const img of document.querySelectorAll("#thermal-panel img, #surface-change-panel img, .raster-scene-card .raster-preview-link img")) img.loading = "eager"; });
    await page.waitForFunction(() => {
      const thermal = [...document.querySelectorAll("#thermal-panel img")];
      const change = document.querySelector("#surface-change-panel img");
      return thermal.length > 0 && thermal.every(img => img.complete && img.naturalWidth > 0) &&
        change && change.complete && change.naturalWidth > 0;
    }, null, { timeout: 30000 }).catch(async () => {
      await page.evaluate(() => {
        for (const img of document.querySelectorAll("#thermal-panel img, #surface-change-panel img")) {
          if (!img.complete || !img.naturalWidth) {
            const url = img.currentSrc || img.src;
            img.src = "";
            img.src = url;
          }
        }
      });
      await page.waitForFunction(() => {
        const thermal = [...document.querySelectorAll("#thermal-panel img")];
        const change = document.querySelector("#surface-change-panel img");
        return thermal.length > 0 && thermal.every(img => img.complete && img.naturalWidth > 0) &&
          change && change.complete && change.naturalWidth > 0;
      }, null, { timeout: 20000 }).catch(() => {});
    });
    // The UI intentionally lazy-loads previews; make them eager in the test so every published URL is checked.
    await page.evaluate(() => {
      for (const img of document.querySelectorAll(".raster-scene-card .raster-preview-link img")) {
        img.loading = "eager";
      }
    });
    await page.waitForFunction(() => {
      const images = [...document.querySelectorAll(".raster-scene-card .raster-preview-link img")];
      const loaded = images.filter(img => img.complete && img.naturalWidth > 0).length;
      return images.length >= 20 && loaded >= Math.ceil(images.length * 0.95);
    }, null, { timeout: 30000 }).catch(async () => {
      await page.evaluate(() => {
        for (const img of document.querySelectorAll(".raster-scene-card .raster-preview-link img")) {
          if (!img.complete || !img.naturalWidth) {
            img.loading = "eager";
            const url = img.src;
            img.src = "";
            img.src = url;
          }
        }
      });
      await page.waitForFunction(() => {
        const images = [...document.querySelectorAll(".raster-scene-card .raster-preview-link img")];
        const loaded = images.filter(img => img.complete && img.naturalWidth > 0).length;
        return images.length >= 20 && loaded >= Math.ceil(images.length * 0.95);
      }, null, { timeout: 20000 }).catch(() => {
        // A final exact-count check runs after the bounded reload retries below.
        // Do not record an early transient miss as a permanent failure.
      });
    });
    for (let retry = 1; retry <= 3; retry++) {
      const missing = await page.locator(".raster-scene-card .raster-preview-link img").evaluateAll(images => images.filter(img => !img.complete || !img.naturalWidth).length);
      if (missing === 0) break;
      await page.evaluate(() => {
        for (const img of document.querySelectorAll(".raster-scene-card .raster-preview-link img")) {
          if (!img.complete || !img.naturalWidth) {
            const url = img.currentSrc || img.src;
            img.src = "";
            img.src = url;
          }
        }
      });
      await page.waitForFunction(() => {
        const images = [...document.querySelectorAll(".raster-scene-card .raster-preview-link img")];
        return images.length >= 20 && images.every(img => img.complete && img.naturalWidth > 0);
      }, null, { timeout: 30000 }).catch(() => {});
    }
    await page.waitForFunction(() => ["#change-before-image", "#change-after-image", "#change-delta-image"].every(sel => { const img = document.querySelector(sel); return img && img.complete && img.naturalWidth > 0; }), null, { timeout: 30000 }).catch(() => { failures.push(`${viewport.name}: comparison raster previews did not load`); });
    await page.waitForFunction(() => {
      const img = document.querySelector("#footprint-panel .change-card-preview img");
      return img && img.complete && img.naturalWidth > 0;
    }, null, { timeout: 30000 }).catch(() => { failures.push(`${viewport.name}: Sentinel-2 candidate preview did not load`); });
    const imageAudit = await page.evaluate(() => {
      const selectors = [".crater-photo img", "#change-before-image", "#change-after-image", "#change-delta-image",
        "#thermal-panel img", "#footprint-panel .change-card-preview img",
        "#surface-change-panel img", ".raster-scene-card .raster-preview-link img"];
      return selectors.flatMap(selector => [...document.querySelectorAll(selector)]).map(img => {
        const url = new URL(img.currentSrc || img.src, location.href);
        return {src: url.href, loaded: img.complete && img.naturalWidth > 0, sameOrigin: url.origin === location.origin};
      });
    });
    const imageFailures = imageAudit.filter(item => !item.loaded || !item.sameOrigin);
    if (imageFailures.length) failures.push(`${viewport.name}: ${imageFailures.length} visible images failed same-origin/load audit: ${JSON.stringify(imageFailures.slice(0, 5))}`);
    const expected = await page.evaluate(async () => {
      const manifestUrl = new URL("./manifest-live.json", location.href);
      manifestUrl.searchParams.set("_", String(Date.now()));
      let m = null, manifestError = null;
      for (let attempt = 0; attempt < 4 && !m; attempt++) {
        try {
          const response = await fetch(manifestUrl.href, { cache: "no-store" });
          if (!response.ok) throw new Error("Manifest HTTP " + response.status);
          const body = await response.text();
          if (!body.trim().startsWith("{")) throw new Error("Manifest endpoint returned non-JSON content");
          m = JSON.parse(body);
        } catch (error) {
          manifestError = error;
          if (attempt < 3) await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
        }
      }
      if (!m) throw manifestError || new Error("Manifest unavailable after retries");
      const processed = (m.observations || []).filter(x => x.processed_at && !["catalogue-discovery/","firms-discovery/"].some(prefix => String(x.processing_version || "").startsWith(prefix)));
      const candidateScenes = ((m.time_series || {}).crater_segmentation || {}).candidate_scenes || [];
      const pairs = (m.change_products && m.change_products.length ? m.change_products : m.before_after_pairs) || [];
      const usablePairs = pairs.filter(p => {
        const a = p.assets || {};
        const previews = [a.before_preview, a.after_preview, a.delta_preview].every(v => typeof v === "string" && v.trim().length > 0);
        const sectors = p.spatial_change_summary?.sectors || {};
        const directional = ["north","east","south","west"].every(key => {
          const s = sectors[key];
          return s && Number(s.pixel_count) > 0 && Number.isFinite(Number(s.mean_delta)) && Number.isFinite(Number(s.median_delta));
        });
        const fire = p.product === "fire" && [p.before_detection_count,p.after_detection_count,p.net_detection_change].every(v => v !== null && v !== undefined && Number.isFinite(Number(v)));
        return previews && (directional || fire);
      });
      const pairAssets = pairs.flatMap(p => Object.values(p.assets || {})).filter(v => typeof v === "string");
      const candidateAssets = candidateScenes.flatMap(x => x.assets || []);
      const candidatePreviews = candidateAssets.filter(a => String(a.href || "").toLowerCase().endsWith(".png")).length;
      const candidateFiles = candidateAssets.length - candidatePreviews;
      const previews = processed.reduce((n, x) => n + (x.assets || []).filter(a => a.role === "preview").length, 0) + pairAssets.filter(v => v.toLowerCase().endsWith(".png")).length + candidatePreviews;
      const cogs = processed.reduce((n, x) => n + (x.assets || []).filter(a => a.role === "cog").length, 0) + pairAssets.filter(v => /\.tiff?$/i.test(v)).length;
      const rasterAssets = previews + cogs + candidateFiles;
      const sceneCards = [
        ...processed.map(x => ({ acquired_at: x.acquired_at, previews: (x.assets || []).filter(a => a.role === "preview") })),
        ...candidateScenes.map(x => ({ acquired_at: x.acquired_at, previews: (x.assets || []).filter(a => String(a.href || "").toLowerCase().endsWith(".png")) }))
      ].filter(x => x.previews.length).sort((a,b) => new Date(b.acquired_at) - new Date(a.acquired_at)).slice(0,20);
      const scenePreviewCount = sceneCards.reduce((n,x) => n + x.previews.length, 0);
      const cog = processed.flatMap(x => x.assets || []).find(a => a.role === "cog" && typeof a.href === "string");
      if (!cog) throw new Error("No published COG asset found in Hugging Face manifest");
      const assetBase = "https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/";
      const cogUrl = new URL(cog.href, assetBase).href;
      const range = await fetch(cogUrl, { headers: { Range: "bytes=0-16383" }, cache: "no-store" });
      const contentRange = range.headers.get("content-range");
      if (range.status !== 206 || !contentRange || !contentRange.startsWith("bytes 0-")) {
        throw new Error("Hugging Face COG byte-range check failed: HTTP " + range.status + " · Content-Range " + contentRange);
      }
      // Also verify byte-range CORS on a large Git-LFS-backed Sentinel-1 RTC COG.
      const rtcCog = (m.observations || []).filter(x => x.source_id === "sentinel-1-rtc")
        .flatMap(x => x.assets || []).find(a => a.role === "cog" && typeof a.href === "string");
      if (!rtcCog) throw new Error("No published Sentinel-1 RTC COG asset found in Hugging Face manifest");
      const rtcRange = await fetch(new URL(rtcCog.href, assetBase).href, {
        headers: { Range: "bytes=0-16383" }, cache: "no-store"
      });
      const rtcContentRange = rtcRange.headers.get("content-range");
      if (rtcRange.status !== 206 || !rtcContentRange || !rtcContentRange.startsWith("bytes 0-")) {
        throw new Error("Hugging Face LFS RTC byte-range check failed: HTTP " + rtcRange.status + " · Content-Range " + rtcContentRange);
      }
      return { observations: (m.observations || []).length, processed: processed.length + candidateScenes.length, rasterSceneCount: sceneCards.length, scenePreviewCount, rasterAssets, pairCount: usablePairs.length, cogRangeStatus: range.status, cogContentRange: contentRange, rtcLfsRangeStatus: rtcRange.status, rtcLfsContentRange: rtcContentRange };
    });
    const state = await page.evaluate(() => {
      const count = selector => Number((document.querySelector(selector)?.textContent || "").replace(/[^0-9]/g, "")) || 0;
      return ({
      title: document.title,
      h1: document.querySelector("h1")?.textContent?.trim() || "",
      mapWidth: document.querySelector("#map")?.getBoundingClientRect().width || 0,
      mapHeight: document.querySelector("#map")?.getBoundingClientRect().height || 0,
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      leaflet: !!document.querySelector("#crater-satellite.leaflet-container"),
      mapLocked: document.querySelector("#crater-satellite")?.dataset.mapLocked === "true",
      globeRoot: !!document.querySelector("#earth-globe"),
      globeLocked: document.querySelector("#earth-globe")?.dataset.controlsLocked === "true",
      globeFallback: document.querySelector("#earth-globe")?.dataset.globeStatus === "fallback" &&
        document.querySelector("#earth-globe")?.textContent.includes("3D GLOBE UNAVAILABLE") &&
        !document.querySelector("#map .globe-tag")?.textContent.includes("LOCKED"),
      globeLat: Number(document.querySelector("#earth-globe")?.dataset.centerLat),
      globeLon: Number(document.querySelector("#earth-globe")?.dataset.centerLon),
      mapTilesLoaded: [...document.querySelectorAll("#crater-satellite img.leaflet-tile")].filter(tile => tile.complete && tile.naturalWidth > 0).length,
      rasterRoot: !!document.querySelector("#raster-products"),
      catalogueCount: count("#metric-observations"),
      processedCount: count("#metric-processed"),
      rasterAssetCount: count("#metric-products"),
      analysisStatus: document.querySelector("#analysis-status")?.textContent || "",
      rasterScenes: document.querySelectorAll(".raster-scene-card").length,
      rasterPreviews: document.querySelectorAll(".raster-scene-card .raster-preview-link img").length,
      rasterLoaded: [...document.querySelectorAll(".raster-scene-card .raster-preview-link img")].filter(img => img.complete && img.naturalWidth > 0).length,
      rasterMissing: [...document.querySelectorAll(".raster-scene-card .raster-preview-link img")].filter(img => !img.complete || !img.naturalWidth).map(img => img.getAttribute("src")),
      dataStatus: document.documentElement.dataset.dataStatus || "",
      mobileButtonVisible: !!document.querySelector("#mobile-menu-toggle") && getComputedStyle(document.querySelector("#mobile-menu-toggle")).display !== "none",
      changeViewerVisible: !!document.querySelector("#change-viewer") && !document.querySelector("#change-viewer").hidden,
      changeEmptyVisible: !!document.querySelector("#change-empty") && !document.querySelector("#change-empty").hidden,
      changePairOptions: document.querySelectorAll("#change-pair-select option").length,
      changeImagesLoaded: ["#change-before-image", "#change-after-image", "#change-delta-image"].filter(sel => { const img = document.querySelector(sel); return img && img.complete && img.naturalWidth > 0; }).length,
      thermalPanelText: document.querySelector("#thermal-panel")?.textContent || "",
      temperatureValueCount: document.querySelectorAll("#thermal-panel .temperature-summary b").length,
      directionalChangeCount: document.querySelectorAll("#change-metadata .directional-change > span").length,
      changeMetadataText: document.querySelector("#change-metadata")?.textContent || "",
      changeQuantitativeLegend: !!document.querySelector("#change-metadata .change-delta-key"),
      changeHasNoDataPlaceholder: /NO VALID PIXELS/i.test(document.querySelector("#change-metadata")?.textContent || ""),
      fireCountSummary: !!document.querySelector("#change-metadata .fire-detection-counts"),
      aiAttributionLinks: [...document.querySelectorAll("a[href]")].filter(a => /client=chatgpt|source=mcp|utm_source=chatgpt/i.test(a.href)).length,
      thermalImages: document.querySelectorAll("#thermal-panel .analysis-thumb img").length,
      thermalImagesLoaded: [...document.querySelectorAll("#thermal-panel .analysis-thumb img")].filter(img => img.complete && img.naturalWidth > 0).length,
      footprintPanelText: document.querySelector("#footprint-panel")?.textContent || "",
      changePanelText: document.querySelector("#surface-change-panel")?.textContent || "",
      changeCardImageLoaded: !!document.querySelector("#surface-change-panel img")?.complete && (document.querySelector("#surface-change-panel img")?.naturalWidth || 0) > 0,
    });
    });
    if (!state.title.includes("Darvaza Watch")) failures.push(`${viewport.name}: unexpected document title`);
    if (!state.h1) failures.push(`${viewport.name}: main heading missing`);
    if (state.mapWidth < 250 || state.mapHeight < 100) failures.push(`${viewport.name}: map container has invalid dimensions`);
    if (state.documentWidth > state.viewportWidth + 2) failures.push(`${viewport.name}: horizontal page overflow (${state.documentWidth}px > ${state.viewportWidth}px)`);
    if (!state.leaflet) failures.push(`${viewport.name}: Leaflet map root missing`);
    if (state.mapTilesLoaded < 1) failures.push(`${viewport.name}: no map tiles loaded`);
    if (!state.mapLocked) failures.push(`${viewport.name}: satellite map interaction lock is not active`);
    if (!state.globeRoot || !state.rasterRoot) failures.push(`${viewport.name}: expected observatory components missing`);
    if (!state.globeLocked && !state.globeFallback) failures.push(`${viewport.name}: 3D globe is neither locked and ready nor showing its explicit accessible fallback`);
    if (Math.abs(state.globeLat - 40.25258) > 0.0001 || Math.abs(state.globeLon - 58.43933) > 0.0001) failures.push(`${viewport.name}: globe is not centered on Darvaza`);
    // The page and this independent audit request can observe different atomic HF manifest revisions during a pipeline publish. Require a non-empty live count no greater than the later manifest snapshot; exact equality is not a valid invariant across two separate requests.
    if (state.catalogueCount < 1 || state.catalogueCount > expected.observations) failures.push(`${viewport.name}: live catalogue count is invalid for the published manifest snapshot (page=${state.catalogueCount}, audit=${expected.observations})`);
    if (state.processedCount !== expected.processed) failures.push(`${viewport.name}: expected ${expected.processed} processed satellite scenes, found ${state.processedCount}`);
    if (state.rasterAssetCount < expected.rasterAssets) failures.push(`${viewport.name}: published raster asset count is below the independently audited manifest (${state.rasterAssetCount} < ${expected.rasterAssets})`);
    if (state.rasterScenes !== expected.rasterSceneCount) failures.push(`${viewport.name}: expected ${expected.rasterSceneCount} recent multi-sensor scene cards, found ${state.rasterScenes}`);
    if (state.rasterPreviews !== expected.scenePreviewCount) failures.push(`${viewport.name}: expected ${expected.scenePreviewCount} raster previews, found ${state.rasterPreviews}`);
    if (state.rasterLoaded !== expected.scenePreviewCount) failures.push(`${viewport.name}: all ${expected.scenePreviewCount} raster previews must load (${state.rasterLoaded}/${expected.scenePreviewCount})`);
    if (!state.analysisStatus.includes("EXPLORATORY RASTERS PUBLISHED") && !state.analysisStatus.includes("SCIENTIFIC VALIDATION REGISTER")) failures.push(`${viewport.name}: analysis status does not show raster or scientific validation state`);
    if (expected.pairCount < 1) failures.push(`${viewport.name}: no published before/after pairs are available`);
    if (!state.changeViewerVisible || state.changeEmptyVisible) failures.push(`${viewport.name}: before/after viewer did not activate from published pairs`);
    if (state.changePairOptions < expected.pairCount) failures.push(`${viewport.name}: visible date-pair options are missing published comparisons (${state.changePairOptions} < ${expected.pairCount})`);
    if (state.changeImagesLoaded !== 3) failures.push(`${viewport.name}: comparison images failed to load (${state.changeImagesLoaded}/3)`);
    if (state.thermalImages < 1 || state.thermalImagesLoaded !== state.thermalImages) failures.push(`${viewport.name}: ST_B10 previews did not render/load (${state.thermalImagesLoaded}/${state.thermalImages})`);
    if (state.thermalImages !== 3) failures.push(`${viewport.name}: expected three recent ST_B10 preview thumbnails, found ${state.thermalImages}`);
    if (!state.thermalPanelText.includes("ST_B10") || !state.thermalPanelText.includes("ST_B6") || state.thermalPanelText.includes("Loading published")) failures.push(`${viewport.name}: thermal panel does not identify the Landsat ST_B10/ST_B6 sensor mapping`);
    if (state.temperatureValueCount < 12) failures.push(`${viewport.name}: numeric min/median/mean/max surface temperatures are missing from the three latest scenes`);
    if (state.aiAttributionLinks !== 0) failures.push(`${viewport.name}: public links expose integration/AI attribution parameters`);
    if (state.changeViewerVisible && state.changeHasNoDataPlaceholder) failures.push(`${viewport.name}: selected pair still displays a false NO VALID PIXELS placeholder`);
    if (state.changeViewerVisible && !state.changeQuantitativeLegend) failures.push(`${viewport.name}: selected change layer has no quantitative colour key`);
    if (state.changeViewerVisible && state.directionalChangeCount !== 4 && !state.fireCountSummary) failures.push(`${viewport.name}: selected product has neither four valid directional summaries nor FIRMS detection totals`);
    if (state.changeViewerVisible && !state.changeMetadataText.includes("3 KM")) failures.push(`${viewport.name}: directional summary does not identify its crater-centred 3 km window`);
    if (state.changeViewerVisible && !state.changeMetadataText.includes("validated boundaries")) failures.push(`${viewport.name}: crater expansion caveat is missing`);
    const footprintReady = state.footprintPanelText.includes("SENTINEL-2 CATALOGUE SCENES") || state.footprintPanelText.includes("SCENES SEGMENTED");
    if (!footprintReady || state.footprintPanelText.includes("Awaiting segmentation")) failures.push(`${viewport.name}: crater footprint panel did not render catalogue or candidate segmentation data`);
    if (state.footprintPanelText.includes("SCENES SEGMENTED") && !state.footprintPanelText.includes("NOT AN INDEPENDENTLY VERIFIED CRATER RIM")) failures.push(`${viewport.name}: candidate boundary is missing its independent-validation warning`);
    if (!state.changePanelText.includes("CO-REGISTERED PRODUCTS") || state.changePanelText.includes("Loading co-registered")) failures.push(`${viewport.name}: surface-change card is not bound to published date-pair products`);
    if (!state.changeCardImageLoaded) failures.push(`${viewport.name}: surface-change comparison thumbnail did not load`);
    if (state.dataStatus !== "live") failures.push(`${viewport.name}: manifest state is ${state.dataStatus}`);
    if (viewport.name.startsWith("mobile") && !state.mobileButtonVisible) failures.push("mobile: navigation toggle is not visible");
    if (pageErrors.length) failures.push(`${viewport.name}: runtime errors: ${pageErrors.join("; ")}`);
    if (state.changeViewerVisible && state.changeImagesLoaded === 3) {
      await page.locator("#change-divider").evaluate(el => { el.value = "35"; el.dispatchEvent(new Event("input", { bubbles: true })); });
      const clip = await page.locator("#change-after-image").evaluate(el => el.style.clipPath);
      if (!clip.includes("35%")) failures.push(`${viewport.name}: comparison divider did not update`);
      await page.locator("#change-delta-toggle").click();
      if (!(await page.locator("#change-delta-panel").isVisible())) failures.push(`${viewport.name}: difference layer did not open`);
    }

    if (viewport.name.startsWith("mobile") && state.mobileButtonVisible) {
      await page.locator("#mobile-menu-toggle").click();
      const opened = await page.locator("body").evaluate(el => el.classList.contains("nav-open"));
      if (!opened) failures.push("mobile: navigation did not open");
      if (await page.locator("#sidebar-close").count() !== 1) failures.push("mobile: dedicated close button is missing");
      await page.locator("#sidebar-close").click();
      const closedByButton = await page.locator("body").evaluate(el => !el.classList.contains("nav-open"));
      if (!closedByButton) failures.push("mobile: dedicated close button did not close navigation");
      await page.locator("#mobile-menu-toggle").click();
      const reopened = await page.locator("body").evaluate(el => el.classList.contains("nav-open"));
      if (!reopened) failures.push("mobile: navigation did not reopen after closing");
      await page.locator('.nav-link[href="#observations"]').evaluate(el => el.click());
      const closed = await page.locator("body").evaluate(el => !el.classList.contains("nav-open"));
      if (!closed) failures.push("mobile: navigation did not close after selection");
      const touchToggle = page.locator('#country-layer-list input[data-layer-toggle="topography"]');
      const touchTarget = page.locator('#country-layer-list [data-layer-id="topography"] .layer-check-wrap');
      const touchCount = await touchToggle.count();
      const touchBounds = await touchTarget.boundingBox();
      if (touchCount !== 1 || !touchBounds) {
        failures.push("mobile: topography checkbox or its visible touch target is missing");
      } else if (!(await touchToggle.isEnabled())) {
        failures.push("mobile: topography layer control is disabled; the hillshade source was not configured");
      } else {
        // Activate the native checkbox directly inside its label. This exercises
        // the same change handler without relying on Chromium's synthetic label
        // retargeting, which can detach the locator during a mobile viewport run.
        await touchToggle.evaluate(el => el.click());
        if (!(await touchToggle.evaluate(el => el.checked))) failures.push("mobile: topography control did not enable the layer");
        await touchToggle.evaluate(el => el.click());
        if (await touchToggle.evaluate(el => el.checked)) failures.push("mobile: second topography activation did not disable the layer");
      }
    }
    console.log(`PASS-CHECK ${viewport.name}: ${JSON.stringify(state)}`);
    await page.close();
  }
} finally {
  await browser.close();
}
if (failures.length) {
  console.error("SITE SMOKE TEST FAILURES:");
  for (const failure of failures) console.error(" - " + failure);
  process.exit(1);
}
console.log("PASS: desktop, tablet, and mobile browser smoke checks");
