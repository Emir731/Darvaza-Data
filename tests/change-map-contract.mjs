// Final branch regression gate: do not publish map layers without measured values and explanations.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const crater = readFileSync(new URL("../crater-evolution.js", import.meta.url), "utf8");
const pages = readFileSync(new URL("../.github/workflows/pages.yml", import.meta.url), "utf8");
const styles = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
const mobile = readFileSync(new URL("../mobile.css", import.meta.url), "utf8");
const manifest = JSON.parse(readFileSync(new URL("../manifest.json", import.meta.url), "utf8"));
const overlayBuilder = readFileSync(new URL("../scripts/build-change-overlay-cache.py", import.meta.url), "utf8");
const imageBuilder = readFileSync(new URL("../scripts/build-site-image-cache.py", import.meta.url), "utf8");
const verify = readFileSync(new URL("../.github/workflows/verify-site.yml", import.meta.url), "utf8");

test("main comparison viewer only offers products with quantitative metadata", () => {
  assert.match(app, /function hasFourDirectionalMetrics/);
  assert.match(app, /hasFourDirectionalMetrics\(p\)/);
  assert.doesNotMatch(app, /NO VALID PIXELS/);
  assert.match(app, /change-delta-key/);
  assert.match(app, /before_detection_count/);
  assert.match(app, /after_detection_count/);
  assert.match(app, /net_detection_change/);
  assert.match(app, /function hasFireCountMetrics/);
  assert.match(app, /hasFourDirectionalMetrics\(p\)\|\|hasFireCountMetrics\(p\)/);
  assert.match(app, /\["north","east","south","west"\]\.every/);
});

test("repository comparison products publish all four measured directions", () => {
  const products = (manifest.change_products || []).filter(p => p.spatial_change_summary?.sectors);
  assert.ok(products.length > 0, "at least one directional comparison product should be published");
  for (const product of products) {
    for (const direction of ["north", "east", "south", "west"]) {
      const sector = product.spatial_change_summary.sectors[direction];
      assert.ok(sector, product.id + " missing " + direction);
      assert.ok(Number(sector.pixel_count) > 0, product.id + " has no valid " + direction + " pixels");
      assert.ok(Number.isFinite(Number(sector.mean_delta)), product.id + " missing mean delta for " + direction);
      assert.ok(Number.isFinite(Number(sector.median_delta)), product.id + " missing median delta for " + direction);
    }
  }
});

test("Pages includes local valid comparisons omitted from the upstream manifest", () => {
  assert.match(pages, /def has_four_direction_metrics/);
  assert.match(pages, /eligible_local = \[item for item in local_products if item.get\("id"\) and has_four_direction_metrics\(item\)\]/);
  assert.match(pages, /additions = \[item for item in eligible_local if item.get\("id"\) not in live_ids\]/);
});

test("overlay builder merges exact-ID local products and requires real georeferenced output per family", () => {
  assert.match(overlayBuilder, /LOCAL_MANIFEST=ROOT\/"manifest\.json"/);
  assert.match(overlayBuilder, /def has_sector_metrics/);
  assert.match(overlayBuilder, /and has_sector_metrics\(pair\)/);
  assert.match(overlayBuilder, /local_by_id/);
  assert.match(overlayBuilder, /success_by_product/);
  assert.match(overlayBuilder, /delta_overlay_preview/);
  assert.match(overlayBuilder, /ds\.crs\.is_projected/);
  assert.match(overlayBuilder, /missing_inputs/);
  assert.match(overlayBuilder, /if __name__=="__main__":\s*main\(\)/);
  assert.match(imageBuilder, /required_urls\.add\(url\)/);
  assert.match(imageBuilder, /optional_urls\.discard\(url\)/);
});

test("verification checkpoints fingerprint all inputs and test changes trigger CI", () => {
  assert.match(verify, /localization-audit --files[^\n]*locales\/\*\.json/);
  assert.match(verify, /local-smoke --files[^\n]*manifest-live\.json/);
  assert.match(verify, /crater-three-device-rounds --files[^\n]*locales\/\*\.json/);
  assert.match(verify, /seven-language-coverage --files/);
  assert.match(verify, /change-map-contract --files/);
  for (const path of ["tests/locale-coverage.test.mjs","tests/responsive-layout.mjs","tests/map-layer-review.mjs","scripts/checkpoint-run.mjs","scripts/build-change-overlay-cache.py","scripts/build-site-image-cache.py"]) {
    assert.ok(verify.includes(`- "${path}"`), "verify-site push path filter missing "+path);
  }
});

test("crater map explains signed changes and validates all four directional sectors", () => {
  assert.match(crater, /\["north","east","south","west"\]\.every/);
  assert.match(crater, /ce-map-quantitative-key/);
  assert.match(crater, /before_detection_count/);
  assert.match(crater, /net_detection_change/);
  assert.match(crater, /sector\.median_delta/);
  assert.match(crater, /function hasPublishedRasterMetrics\(product\)/);
  assert.match(crater, /hasPublishedSectorMetrics\(product\)\|\|hasPublishedRasterMetrics\(product\)/);
  assert.match(crater, /return false;/);
  assert.match(crater, /overlay\.bindTooltip/);
  assert.doesNotMatch(crater, /overlay\.bindPopup/);
  assert.match(crater, /function hasRenderableDeltaPreview\(product\)/);
  assert.match(crater, /if\(kind==="soil_moisture"\)return hasBounds/);
  assert.match(crater, /const hasGeoreferencedDelta=hasRenderableDeltaPreview\(x\)/);
  assert.match(crater, /const bounds=product\?\.preview_bounds_wgs84/);
  assert.match(crater, /Array\.isArray\(bounds\)&&bounds\.length===4/);
  assert.match(crater, /delta_overlay_preview/);
  assert.match(crater, /deltaScaleRange/);
  assert.match(crater, /ce-change-result/);
  assert.match(crater, /ce-result-sectors/);
  assert.match(crater, /ce-result-average/);
  assert.doesNotMatch(crater, /overlay\.bindPopup/);
  const copyStart = crater.indexOf("const COPY = {");
  const copyEnd = crater.indexOf("const PARAMS", copyStart);
  const copy = crater.slice(copyStart, copyEnd);
  for (const locale of ["en","tm","tr","ru","de","fr","ja"]) {
    assert.match(copy, new RegExp("\\n  " + locale + ": \\{"));
  }
  assert.match(crater, /overlay\.bindTooltip/);
  assert.doesNotMatch(crater, /overlay\.bindPopup/);
  assert.match(crater, /mapScaleTitle/);
  assert.match(crater, /delta_scale_limit_98pct/);
  assert.match(crater, /const noProductHtml=active==="fire"/);
  assert.match(crater, /t\("fireMapMeaning"\)/);
  assert.match(crater, /t\("fireMapCaution"\)/);
  assert.match(crater, /fireScaleNote/);
  assert.match(crater, /fireMapMeaning: "Karta saýlanan döwürlerde/);
  assert.match(crater, /fireMapMeaning: "The map shows FIRMS hotspot detection-count/);
  assert.doesNotMatch(crater.slice(copyStart, copyEnd).match(/en: \{[\s\S]*?\n  \},\n  tm:/)?.[0] || "", /Карта показывает/);
});

test("main comparison viewer restores exact-ID published four-sector metrics from repository manifest", () => {
  assert.match(app, /async function restoreLocalChangeProducts\(manifest\)/);
  assert.match(app, /fetch\("\.\/manifest\.json"/);
  assert.match(app, /localById\.get\(product\?\.id\)/);
  assert.match(app, /manifest\.change_products=\[\.\.\.live,\.\.\.additions\]/);
  assert.match(app, /m=await restoreLocalChangeProducts\(m\)/);
  assert.match(app, /manifest=await restoreLocalChangeProducts\(manifest\)/);
  assert.match(app, /const fallbackAssets=fallback\.assets\|\|\{\}/);
  assert.match(app, /delta_preview/);
  assert.match(app, /mergedAssets=\{\.\.\.fallbackAssets,\.\.\.liveAssets\}/);
});

test("published September to October MNDWI pair includes georeferenced delta preview and measured directions", () => {
  const pair = (manifest.change_products || []).find(p => p.id === "2026-09-24_2026-10-26_mndwi");
  assert.ok(pair, "published MNDWI date pair should exist");
  assert.equal(pair.before_date, "2026-09-24");
  assert.equal(pair.after_date, "2026-10-26");
  assert.ok(pair.assets?.before_preview);
  assert.ok(pair.assets?.after_preview);
  assert.ok(pair.assets?.delta_preview);
  assert.ok(pair.spatial_change_summary?.sectors);
});
test("live comparison fallback restores exact-ID preview paths and locale unit strings are translated", () => {
  assert.match(app, /const fallbackAssets=fallback\.assets\|\|\{\}/);
  assert.match(app, /mergedAssets=\{\.\.\.fallbackAssets,\.\.\.liveAssets\}/);
  assert.match(crater, /function localizeResultUnits\(value\)/);
  assert.ok(crater.includes("per\\s+source-sized"), "source-sized unit matcher missing");
  for (const locale of ["tm","tr","ru","de","fr","ja"]) {
    const data = JSON.parse(readFileSync(new URL("../locales/" + locale + ".json", import.meta.url), "utf8"));
    assert.ok(data["per source-sized cell"], locale + " missing source-resolution unit translation");
  }
});

test("Pages creates transparent delta rasters with real bounds and a measured 98th-percentile scale", () => {
  assert.match(pages, /build-change-overlay-cache\.py/);
  const builder = readFileSync(new URL("../scripts/build-change-overlay-cache.py", import.meta.url), "utf8");
  assert.match(builder, /delta_overlay_preview/);
  assert.match(builder, /preview_bounds_wgs84/);
  assert.match(builder, /delta_scale_limit_98pct/);
  assert.match(builder, /np\.nanpercentile\(np\.abs\(values\[valid\]\),98\)/);
  assert.match(builder, /transparent-georeferenced-raster/);
});
test("seven-language selector stays static and translated overview wraps on mobile", () => {
  assert.match(styles, /\.language-switch--neon::before,\.language-switch--neon::after\{animation:none!important/);
  assert.match(mobile, /\.breadcrumb strong\{[^}]*white-space:normal/);
  assert.match(mobile, /overflow-wrap:anywhere/);
  for (const locale of ["tm","tr","ru","de","fr","ja"]) {
    const data = JSON.parse(readFileSync(new URL("../locales/" + locale + ".json", import.meta.url), "utf8"));
    assert.ok(data.OVERVIEW, locale + " missing translated overview breadcrumb");
  }
});
