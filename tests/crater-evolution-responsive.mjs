import { chromium } from "playwright";
import assert from "node:assert/strict";
const base=process.env.BASE_URL||"http://127.0.0.1:8000/";
const presets=[
 {name:"phone",viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true},
 {name:"tablet",viewport:{width:820,height:1180},deviceScaleFactor:1,isMobile:true,hasTouch:true},
 {name:"desktop",viewport:{width:1440,height:900},deviceScaleFactor:1,isMobile:false,hasTouch:false}
];
const browser=await chromium.launch({headless:true});
try{
 for(let round=1;round<=3;round++){
  for(const preset of presets){
   const {name,...contextOptions}=preset;
   const context=await browser.newContext(contextOptions);
   const page=await context.newPage();
   const errors=[];
   page.on("pageerror",e=>errors.push(e.message));
   const response=await page.goto(base,{waitUntil:"domcontentloaded",timeout:60000});
   assert(response&&response.ok(),"site response failed: "+preset.name);
   await page.locator("#crater-evolution").waitFor({state:"visible",timeout:30000});
   await page.waitForFunction(()=>document.querySelector("#crater-evolution")?.dataset.status==="loaded",{timeout:30000});
   const dimensions=await page.evaluate(()=>{
    const r=document.querySelector("#crater-evolution").getBoundingClientRect();
    return {width:r.width,scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,buttons:document.querySelectorAll("#ce-parameter-list button").length,sources:document.querySelectorAll("#ce-sources .ce-source").length};
   });
   assert.equal(dimensions.buttons,9,"parameter controls missing");
   assert(dimensions.sources>=4,"satellite sources missing");
   assert(dimensions.scrollWidth<=dimensions.clientWidth+1,"horizontal overflow on "+preset.name+": "+JSON.stringify(dimensions));
   const layerControl=page.locator("#ce-map .leaflet-control-layers");
   await layerControl.waitFor({state:"visible",timeout:30000});
   const layerToggle=layerControl.locator(".leaflet-control-layers-toggle");
   if(await layerToggle.isVisible()){
    // Leaflet expands this control on pointer hover; a pointer click can make
    // the toggle disappear between Playwright's visibility check and click.
    // Trigger the native click without moving the pointer, then verify the
    // actual layer list becomes visible.
    await layerToggle.evaluate(el=>el.click());
   }
   await layerControl.locator(".leaflet-control-layers-list").waitFor({state:"visible",timeout:10000});
   const layerOptions=await layerControl.locator(".leaflet-control-layers-list").innerText();
   assert.match(layerOptions,/Satellite imagery|Hemra suraty|Спутниковый снимок|Uydu görüntüsü/i,"satellite basemap option missing");
   assert.match(layerOptions,/Topographic|ÝER RELÝEFI|Topografik|Топографическая/i,"topographic basemap option missing");
   assert.equal(await page.locator('[data-param="crater"]').getAttribute("aria-pressed"),"true","crater module should be selected by default");
   await page.locator('[data-param="temperature"]').click();
   assert.equal(await page.locator('[data-param="crater"]').getAttribute("aria-pressed"),"true","module selection should be multi-select, not exclusive");
   assert.equal(await page.locator('[data-param="temperature"]').getAttribute("aria-pressed"),"true","temperature module should be selected alongside crater");
   assert.equal(await page.locator("#ce-compare-selected-count").textContent(),"2","selected module count should update");
   assert.equal(await page.locator('[data-param="temperature"]').getAttribute("aria-pressed"),"true","parameter selection should remain exclusive");
   await page.locator('[data-param="vegetation"]').click();
   assert.match(await page.locator("#ce-detail-title").textContent(),/Vegetation|Ösümlikler|Bitki|Растительность/);
   await page.locator("#ce-year-select").selectOption("all");
   await page.locator('[data-language="tr"]').click();
   assert.match(await page.locator("#ce-detail-title").textContent(),/Yüzey sıcaklığı|Bitki örtüsü|Krater alanı/);
   assert.deepEqual(errors,[],"browser errors: "+errors.join("; "));
   console.log("PASS round "+round+" · "+preset.name+" · "+JSON.stringify(dimensions));
   await context.close();
  }
 }
}finally{await browser.close()}