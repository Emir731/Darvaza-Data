import { chromium } from "playwright";
import assert from "node:assert/strict";

const baseUrl = process.env.BASE_URL || "https://emir731.github.io/Darvaza-Data/";
const personas = [
  { name: "desktop", viewport: { width: 1440, height: 1000 } },
  { name: "tablet", viewport: { width: 900, height: 900 } },
  { name: "mobile", viewport: { width: 390, height: 844 } }
];
const browser = await chromium.launch({ headless: true });
const failures = [];
try {
  for (let round = 1; round <= 3; round++) {
    const page = await browser.newPage({ viewport: personas[0].viewport });
    const pageErrors = [];
    page.on("pageerror", error => pageErrors.push(error.message));
    try {
      const response = await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
      assert(response && response.status() === 200, "live Pages did not return HTTP 200");
      await page.waitForFunction(() =>
        document.documentElement.dataset.geographyCatalogStatus === "ready" ||
        document.documentElement.dataset.geographyCatalogStatus === "fallback", null, { timeout: 30000 });
      await page.locator("#load-climate-series").waitFor({ state: "attached", timeout: 15000 });
      // Exercise the published climate-series control directly. The module-card
      // action also scrolls the page and can race mobile layout/scroll handling.
      await page.locator("#load-climate-series").click();
      await page.waitForFunction(() => {
        const root = document.querySelector("#climate-series-result");
        return document.querySelectorAll("#climate-series-result .climate-city-stat-grid article").length === 5 ||
          (root?.textContent || "").includes("Climate series unavailable:");
      }, null, { timeout: 45000 });

      const cards = await page.locator("#climate-series-result .climate-city-stat-grid article").allTextContents();
      const fallback = (await page.locator("#climate-series-result").textContent()) || "";
      if (cards.length === 5) {
        const headings = await page.locator("#climate-series-result .climate-city-stat-grid article strong").allTextContents();
        assert.equal(headings.length, 5, "all five city cards must have visible location headings");
        const normalizedHeadings = headings.map(value => value.trim().toLocaleLowerCase()).filter(Boolean);
        assert.equal(new Set(normalizedHeadings).size, 5, "five city results must have five distinct location headings");
        for (const card of cards) assert(/-?\d+(?:\.\d+)?\s*°C/.test(card), "missing numeric temperature statistic: " + card);
        console.log("CLIMATE DATA PASS | round " + round + " | five city series returned");
      } else {
        assert.match(fallback, /^Climate series unavailable:\s*\S/, "API failure must be shown as an explicit, useful fallback");
        console.warn("CLIMATE FALLBACK PASS | round " + round + " | " + fallback.slice(0, 180));
      }

      // Reuse the same verified live result at each viewport. This checks
      // responsive rendering without firing nine identical archive API calls.
      for (const persona of personas) {
        await page.setViewportSize(persona.viewport);
        await page.locator("#climate-series-result").waitFor({ state: "visible", timeout: 10000 });
        if (cards.length === 5) {
          assert.equal(await page.locator("#climate-series-result .climate-city-stat-grid article").count(), 5);
          const visibleCards = await page.locator("#climate-series-result .climate-city-stat-grid article").evaluateAll(nodes =>
            nodes.every(node => {
              const rect = node.getBoundingClientRect();
              return rect.width > 0 && rect.height > 0;
            })
          );
          assert(visibleCards, "all five city cards must remain visible at " + persona.name);
        } else {
          assert.match((await page.locator("#climate-series-result").textContent()) || "", /^Climate series unavailable:/);
        }
        console.log("CLIMATE RESPONSIVE PASS | " + persona.name + " | round " + round);
      }
      assert.deepEqual(pageErrors, [], "browser runtime errors: " + pageErrors.join("; "));
    } catch (error) {
      failures.push("round " + round + ": " + error.message);
    } finally {
      await page.close();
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
console.log("PASS: live climate series or an explicit API fallback verified in three rounds and at desktop, tablet and mobile viewports.");
