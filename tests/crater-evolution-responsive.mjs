import { chromium } from "playwright";
import assert from "node:assert/strict";
const base=process.env.BASE_URL||"http://127.0.0.1:8000/";
const presets=[
 {name:"phone",viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true},
 {name:"tablet",viewport:{width:820,height:1180},deviceScaleFactor:1,isMobile:true,hasTouch:true},
 {name:"desktop",viewport:{width:1440,height:900},deviceScaleFactor:1,isMobile:false,hasTouch:false}
];
const browser=await chromium.launch({headless:true});
// The selected change layer must explain both its signed colour scale and the
// numeric summaries used to interpret the map. Fire products are detection-count
// grids, not thermal rasters or crater perimeters.
const craterScript = await (await import("node:fs/promises")).readFile(new URL("../crater-evolution.js", import.meta.url), "utf8");
assert.match(craterScript, /function hasComparableProductMetrics/);
assert.match(craterScript, /before_detection_count/);
assert.match(craterScript, /after_detection_count/);
assert.match(craterScript, /net_detection_change/);
assert.match(craterScript, /fireScaleNote/);
assert.match(craterScript, /ce-map-quantitative-key/);
assert.match(craterScript, /ce-sector-map-icon/);
assert.match(craterScript, /function hasRenderableDeltaPreview\(product\)/, "map previews must pass the shared georeference gate");
assert.match(craterScript, /const hasGeoreferencedDelta=hasRenderableDeltaPreview\(x\)/, "all modules must use the shared map preview gate");

try{
 for(let round=1;round<=3;round++){
  for(const preset of presets){
   const {name,...contextOptions}=preset;
   const context=await browser.newContext(contextOptions);
   const page=await context.newPage();
   const errors=[];
   const assetFailures=[];
   const siteOrigin=new URL(base).origin;
   const isSiteAsset=url=>{
    try{
     const parsed=new URL(url);
     return parsed.origin===siteOrigin&&(parsed.pathname.includes("/site-assets/")||/manifest(?:-live)?\.json$/.test(parsed.pathname));
    }catch{return false;}
   };
   page.on("pageerror",e=>errors.push(e.message));
   page.on("response",response=>{
    if(isSiteAsset(response.url())&&response.status()>=400)assetFailures.push(response.status()+" "+response.url());
   });
   page.on("requestfailed",request=>{
    if(isSiteAsset(request.url()))assetFailures.push((request.failure()?.errorText||"request failed")+" "+request.url());
   });
   const response=await page.goto(base,{waitUntil:"domcontentloaded",timeout:60000});
   assert(response&&response.ok(),"site response failed: "+preset.name);
   await page.locator("#crater-evolution").waitFor({state:"visible",timeout:30000});
   await page.waitForFunction(()=>["loaded","error"].includes(document.querySelector("#crater-evolution")?.dataset.status),{timeout:60000});
   const loadState=await page.locator("#crater-evolution").getAttribute("data-status");
   assert.equal(loadState,"loaded","crater catalogue failed to initialize; loading text: "+(await page.locator("#ce-loading").textContent().catch(()=>"(missing)"))+"; browser errors: "+errors.join("; "));
   const dimensions=await page.evaluate(()=>{
    const r=document.querySelector("#crater-evolution").getBoundingClientRect();
    return {width:r.width,scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,buttons:document.querySelectorAll("#ce-parameter-list button").length};
   });
   assert.equal(dimensions.buttons,9,"nine monitoring parameters should remain");
   assert.equal(await page.locator('[data-param="crater"]').count(),1,"ninth crater morphology parameter should remain without candidate outlines");
   assert.equal(await page.locator("#ce-sources").count(),0,"catalogue source inventory clutter should be removed from this section");
   assert.equal(await page.locator("#ce-timeline").count(),0,"raw observation timeline should be removed from this section");
   assert(dimensions.scrollWidth<=dimensions.clientWidth+1,"horizontal overflow on "+preset.name+": "+JSON.stringify(dimensions));
   assert.equal(await page.locator("#ce-map .leaflet-popup").count(),0,"map taps must not open a large detail popup over the raster");
   const mapGuide = await page.evaluate(() => {
    const map = document.querySelector("#ce-map").getBoundingClientRect();
    const guide = document.querySelector("#ce-active-legend").getBoundingClientRect();
    const averageLabel = document.querySelector(".ce-result-average span");
    const average = averageLabel?.getBoundingClientRect();
    return {map:{left:map.left,right:map.right,bottom:map.bottom},guide:{left:guide.left,right:guide.right,top:guide.top},average:average?{width:average.width,height:average.height}:null};
   });
   if(preset.viewport.width>900){
    assert(mapGuide.guide.left>=mapGuide.map.right-2,"desktop interpretation guide must sit beside the map: "+JSON.stringify(mapGuide));
   }else{
    assert(mapGuide.guide.top>=mapGuide.map.bottom-2,"mobile interpretation guide must stack below the map: "+JSON.stringify(mapGuide));
   }
   if(mapGuide.average){
    assert(mapGuide.average.width>=90,"average-change label must retain readable width: "+JSON.stringify(mapGuide.average));
    assert(mapGuide.average.height<=48,"average-change label must not wrap one character per line: "+JSON.stringify(mapGuide.average));
   }

   const layerControl=page.locator("#ce-map .leaflet-control-layers");
   await layerControl.waitFor({state:"visible",timeout:30000});
   const layerToggle=layerControl.locator(".leaflet-control-layers-toggle");
   if(await layerToggle.isVisible())await layerToggle.evaluate(el=>el.click());
   await layerControl.locator(".leaflet-control-layers-list").waitFor({state:"visible",timeout:10000});
   const layerOptions=await layerControl.locator(".leaflet-control-layers-list").innerText();
   assert.match(layerOptions,/Satellite imagery|Hemra suraty|Спутниковый снимок|Uydu görüntüsü/i,"satellite basemap option missing");
   assert.match(layerOptions,/Topographic|Ýer relýefi|Topoğrafya|Топографическая/i,"topographic basemap option missing");
   assert.equal(await page.locator('[data-param="temperature"]').getAttribute("aria-pressed"),"true","one monitoring parameter should be active initially");
   assert.equal(await page.locator('[aria-pressed="true"][data-param]').count(),1,"exactly one module should drive the comparison");
   await page.locator('[data-param="vegetation"]').click();
   assert.match(await page.locator("#ce-detail-title").textContent(),/Vegetation|Ösümlikler|Bitki|Растительность/);
   assert.equal(await page.locator('[data-param="vegetation"]').getAttribute("aria-pressed"),"true","only the active module should be selected");
   assert.equal(await page.locator('[data-param="temperature"]').getAttribute("aria-pressed"),"false","previous module should be deselected");
   const hasComparableYears=await page.locator("#ce-from-year option").count()>0;
   assert.equal(await page.locator("#ce-to-year option").count()>0,hasComparableYears,"both year selectors must contain only comparable years");
   assert.equal(await page.locator("#ce-from-year").isDisabled(),!hasComparableYears,"year selectors should be disabled when no cross-year product exists");
   if(!hasComparableYears){
    assert.equal(await page.locator("#ce-date-compare").isVisible(),true,"published same-year image-date pairs should be offered separately");
    assert((await page.locator("#ce-date-pair option").count())>0,"available image-date pairs should be selectable");
    const dateOptions = await page.locator("#ce-date-pair option").evaluateAll(options => options.map(option => option.value));
    assert(dateOptions.length > 0, "published date-pair options should be available");
    // Select a pair that the generated manifest explicitly marks as a
    // georeferenced raster. The UI's local fallback products are merged by the
    // overlay builder, so selectable data and map data must share exact IDs.
    const overlayPairKeys = await page.evaluate(async () => {
     const response = await fetch("./manifest-live.json", {cache:"no-store"});
     if (!response.ok) throw new Error("Generated live manifest HTTP "+response.status);
     const data = await response.json();
     return (data.change_products || data.before_after_pairs || [])
      .filter(product => {
       const href = product.assets?.delta_overlay_preview || product.assets?.delta_preview || product.layer_previews?.delta || product.preview;
       const bounds = product.preview_bounds_wgs84;
       return String(product.product || "").toLowerCase() === "ndvi"
        && typeof href === "string" && href.length > 0
        && Array.isArray(bounds) && bounds.length === 4
        && bounds.every(value => value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value)))
        && Number(bounds[0]) < Number(bounds[2]) && Number(bounds[1]) < Number(bounds[3]);
      })
      .map(product => (product.before_acquired_at || product.before_date) + "__" + (product.after_acquired_at || product.after_date));
    });
    const selectedPair = dateOptions.find(value => overlayPairKeys.includes(value));
    assert(selectedPair, "vegetation date selector must expose a generated georeferenced NDVI overlay; selectable pairs: "+dateOptions.join(", ")+"; generated overlay pairs: "+overlayPairKeys.join(", "));
    await page.locator("#ce-date-pair").selectOption(selectedPair);
    await page.waitForFunction(() => Array.from(document.querySelectorAll("#ce-map img.leaflet-image-layer")).some(image => image.complete && image.naturalWidth > 0), {timeout:30000});
    const [beforeValue, afterValue] = selectedPair.split("__");
    const beforeDate = new Date(beforeValue);
    const afterDate = new Date(afterValue);
    assert(!Number.isNaN(beforeDate.getTime()) && !Number.isNaN(afterDate.getTime()),"selected published pair must contain valid acquisition dates");
    let expectedGranularity = null;
    if (beforeDate.getUTCFullYear() !== afterDate.getUTCFullYear()) expectedGranularity = "Year";
    else if (beforeDate.getUTCMonth() !== afterDate.getUTCMonth()) expectedGranularity = "Month";
    else if (beforeDate.getUTCDate() !== afterDate.getUTCDate()) expectedGranularity = "Day";
    else if (/T\d{2}:\d{2}/i.test(beforeValue) && /T\d{2}:\d{2}/i.test(afterValue) && beforeDate.getUTCHours() !== afterDate.getUTCHours()) expectedGranularity = "Hour";
    assert(expectedGranularity,"distinct published acquisition dates must have a supported temporal granularity");
    assert.equal(await page.locator("#ce-time-granularity").inputValue(),expectedGranularity,"published date pairs must use their actual temporal granularity");
    const granularityLabels = {
     Year: /Year to year|Ýyldan ýyla|Yıldan yıla|Год к году|Jahr für Jahr|Années|年ごと/i,
     Month: /Month to month|Aydan aya|Aýdan aýa|Месяц к месяцу|Monat zu Monat|Mois à mois|月ごと/i,
     Day: /Day to day|Günden güne|День ко дню|Tag für Tag|Jour après jour|日ごと/i,
     Hour: /Hour to hour|Sagatdan saga|Saatten saate|Час к часу|Stunde zu Stunde|Heure à heure|時間ごと/i
    };
    assert.match(await page.locator("#ce-time-granularity").locator("option:checked").textContent(),granularityLabels[expectedGranularity],"temporal granularity label should match the selected acquisition dates and be localized");

    assert((await page.locator("#ce-compare-layers .ce-change-result").count())>0,"date-pair comparison should show measured results");
    await page.waitForFunction(()=>document.querySelectorAll("#ce-map .leaflet-image-layer").length>0,{timeout:15000});
    assert.equal(await page.locator("#ce-map .ce-sector-map-icon").count(),4,"all four measured directional values should appear on the map");
    assert.equal(await page.locator("#ce-compare-layers .ce-map-quantitative-key").count(),1,"the selected raster layer should have a quantitative legend");
    assert.equal(await page.locator("#ce-compare-layers .ce-delta-ramp").count(),1,"the signed difference colour ramp should be visible");
    const craterScript=await page.locator("#crater-evolution").evaluate(()=>true);
    assert.equal(craterScript,true,"crater comparison module should remain mounted");
   }
   await page.locator('[data-language="tr"]').click();
   await page.waitForFunction(()=>/Bitki örtüsü/i.test(document.querySelector("#ce-detail-title")?.textContent||""),{timeout:10000});
   assert.match(await page.locator("#ce-detail-title").textContent(),/Bitki örtüsü/i,"Turkish module title should be translated after the locale switch completes");
   let mapToggle=layerControl.locator(".leaflet-control-layers-toggle");if(await mapToggle.isVisible())await mapToggle.evaluate(el=>el.click());
   await layerControl.locator(".leaflet-control-layers-list").waitFor({state:"visible"});
   assert.match(await layerControl.locator(".leaflet-control-layers-list").innerText(),/Uydu görüntüsü|Topoğrafya/,"Turkish map controls should be translated");
   await page.locator('[data-language="ru"]').click();
   await page.waitForFunction(()=>/Растительность/i.test(document.querySelector("#ce-detail-title")?.textContent||""),{timeout:10000});
   assert.match(await page.locator("#ce-detail-title").textContent(),/Растительность/i,"Russian module title should be translated after the locale switch completes");
   mapToggle=layerControl.locator(".leaflet-control-layers-toggle");if(await mapToggle.isVisible())await mapToggle.evaluate(el=>el.click());
   await layerControl.locator(".leaflet-control-layers-list").waitFor({state:"visible"});
   assert.match(await layerControl.locator(".leaflet-control-layers-list").innerText(),/Спутниковый снимок|Топографическая карта/,"Russian map controls should be translated");
   await page.locator('[data-language="tm"]').click();
   await page.waitForFunction(()=>/Ösümlikler/i.test(document.querySelector("#ce-detail-title")?.textContent||""),{timeout:10000});
   assert.match(await page.locator("#ce-detail-title").textContent(),/Ösümlikler/i,"Turkmen module title should be translated after the locale switch completes");
   mapToggle=layerControl.locator(".leaflet-control-layers-toggle");if(await mapToggle.isVisible())await mapToggle.evaluate(el=>el.click());
   await layerControl.locator(".leaflet-control-layers-list").waitFor({state:"visible"});
   assert.match(await layerControl.locator(".leaflet-control-layers-list").innerText(),/Hemra suraty|Ýer relýefi/,"Turkmen map controls should be translated");
   assert.deepEqual(errors,[],"browser errors: "+errors.join("; "));
   assert.deepEqual(assetFailures,[],"same-origin manifest/raster asset failures: "+assetFailures.join("; "));
   console.log("PASS round "+round+" · "+preset.name+" · "+JSON.stringify(dimensions));
   await context.close();
  }
 }
}finally{await browser.close()}
