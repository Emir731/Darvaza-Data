import { chromium } from "playwright";
import assert from "node:assert/strict";

const baseUrl = process.env.BASE_URL || "https://emir731.github.io/Darvaza-Data/";
const personas = [
  { name: "desktop", viewport: { width: 1440, height: 1000 } },
  { name: "tablet", viewport: { width: 900, height: 900 } },
  { name: "mobile", viewport: { width: 390, height: 844 }, hasTouch: true }
];
const expectedCities = ["Ashgabat", "Turkmenbashi", "Dashoguz", "Mary", "Turkmenabat"];
const browser = await chromium.launch({ headless: true });
const failures = [];
try {
  for (let round = 1; round <= 3; round++) {
    for (const persona of personas) {
      const page = await browser.newPage({ viewport: persona.viewport, hasTouch: Boolean(persona.hasTouch) });
      const pageErrors = [];
      page.on("pageerror", error => pageErrors.push(error.message));
      try {
        const response = await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
        assert(response && response.status() === 200, "live Pages did not return HTTP 200");
        await page.waitForFunction(() =>
          document.documentElement.dataset.geographyCatalogStatus === "ready" ||
          document.documentElement.dataset.geographyCatalogStatus === "fallback", null, { timeout: 30000 });
        await page.locator("#load-climate-series").waitFor({ state: "attached", timeout: 15000 });
        await page.locator('#country-module-grid [data-module-action="climate"]').click();
        await page.waitForFunction(() => {
          const root = document.querySelector("#climate-series-result");
          return document.querySelectorAll("#climate-series-result .climate-city-stat-grid article").length === 5 ||
            (root?.textContent || "").includes("Climate series unavailable:");
        }, null, { timeout: 30000 });
        const cards = await page.locator("#climate-series-result .climate-city-stat-grid article").allTextContents();
        console.log("CLIMATE RESULT | " + persona.name + " | round " + round + " | " + JSON.stringify(cards));
        if (cards.length === 5) {
          const combined = cards.join(" ");
          for (const city of expectedCities) assert(combined.includes(city), "missing climate result for " + city);
          for (const card of cards) assert(/-?\d+(?:\.\d+)?\s*°C/.test(card), "missing numeric temperature statistic: " + card);
          console.log("CLIMATE DATA PASS | " + persona.name + " | round " + round + " | five cities");
        } else {
          const fallback = (await page.locator("#climate-series-result").textContent()) || "";
          assert.match(fallback, /^Climate series unavailable:\s*\S/, "API failure must be shown as an explicit, useful fallback");
          console.warn("CLIMATE FALLBACK PASS | " + persona.name + " | round " + round + " | " + fallback.slice(0, 180));
        }
        assert.deepEqual(pageErrors, [], "browser runtime errors: " + pageErrors.join("; "));
      } catch (error) {
        failures.push(persona.name + " round " + round + ": " + error.message);
      } finally {
        await page.close();
      }
    }
  }
} finally {
  await browser.close();
}
if (failures.length) {
  console.error("CLIMATE LIVE VERIFICATION FAILURES:");
  failures.forEach(failure => console.error(" - " + failure));
  process.exit(1);
}
console.log("PASS: climate city data or an explicit API fallback was verified for all three personas in three rounds.");
