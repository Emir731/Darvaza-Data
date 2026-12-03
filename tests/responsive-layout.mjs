import { chromium } from "playwright";

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:8000/";
const desktopViewports = [
  { name: "wide desktop", width: 1920, height: 1080 },
  { name: "desktop", width: 1440, height: 1000 },
  { name: "laptop", width: 1280, height: 800 },
  { name: "tablet landscape", width: 1024, height: 768 },
  { name: "tablet", width: 900, height: 900 },
  { name: "tablet portrait", width: 768, height: 1024 }
];
const mobileViewports = [
  { name: "mobile large", width: 430, height: 932 },
  { name: "mobile", width: 390, height: 844 },
  { name: "mobile compact", width: 320, height: 740 }
];

const browser = await chromium.launch({ headless: true });
const failures = [];
const pages = [];

async function openPage(name, viewport, hasTouch) {
  const page = await browser.newPage({ viewport, hasTouch });
  page.setDefaultTimeout(10000);
  page.on("pageerror", error => failures.push(name + ": runtime error: " + error.message));
  const response = await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 45000 });
  if (!response || response.status() !== 200) failures.push(name + ": page did not return HTTP 200");
  await page.waitForFunction(() =>
    document.querySelectorAll("#country-module-grid .country-module-card").length === 12 &&
    document.querySelectorAll("#country-layer-list [data-layer-id]").length === 16,
    null,
    { timeout: 30000 }
  ).catch(() => failures.push(name + ": the 12 modules and 16 map entries did not render"));
  return page;
}

async function inspect(page, viewport, pass, mobile) {
  await page.setViewportSize({ width: viewport.width, height: viewport.height });
  const geometry = await page.evaluate(() => {
    const rect = selector => {
      const element = document.querySelector(selector);
      if (!element) return null;
      const box = element.getBoundingClientRect();
      return { left: box.left, right: box.right, width: box.width, height: box.height };
    };
    const sections = [...document.querySelectorAll(".main-content > section, .main-content > footer")];
    const overflow = sections.filter(element => {
      const box = element.getBoundingClientRect();
      return box.width > 0 && (box.left < -1 || box.right > innerWidth + 1);
    }).map(element => element.id || element.className);
    const cards = [...document.querySelectorAll("#country-module-grid .country-module-card")];
    return {
      viewport: innerWidth,
      document: document.documentElement.scrollWidth,
      map: rect("#map"),
      explorer: rect("#country-explorer"),
      cardCount: cards.length,
      cardOverflow: cards.filter(card => {
        const box = card.getBoundingClientRect();
        return box.left < -1 || box.right > innerWidth + 1;
      }).length,
      layerCount: document.querySelectorAll("#country-layer-list [data-layer-id]").length,
      sectionOverflow: overflow,
      mobileMenuVisible: (() => {
        const button = document.querySelector("#mobile-menu-toggle");
        return Boolean(button && getComputedStyle(button).display !== "none" && button.getBoundingClientRect().width > 0);
      })()
    };
  });

  if (geometry.document > viewport.width + 2) failures.push("pass " + pass + " " + viewport.name + ": horizontal overflow " + geometry.document + "px > " + viewport.width + "px");
  if (!geometry.map || geometry.map.width < 250 || geometry.map.height < 100) failures.push("pass " + pass + " " + viewport.name + ": map container has invalid dimensions " + JSON.stringify(geometry.map));
  if (!geometry.explorer || geometry.explorer.width <= 0) failures.push("pass " + pass + " " + viewport.name + ": geography explorer is hidden");
  if (geometry.cardCount !== 12 || geometry.cardOverflow) failures.push("pass " + pass + " " + viewport.name + ": module card layout is invalid " + JSON.stringify(geometry));
  if (geometry.layerCount !== 16) failures.push("pass " + pass + " " + viewport.name + ": expected 16 map entries, found " + geometry.layerCount);
  if (geometry.sectionOverflow.length) failures.push("pass " + pass + " " + viewport.name + ": sections exceed viewport bounds " + geometry.sectionOverflow.join(", "));

  if (mobile) {
    if (!geometry.mobileMenuVisible) {
      failures.push("pass " + pass + " " + viewport.name + ": mobile navigation button is hidden");
    } else {
      await page.locator("#mobile-menu-toggle").click();
      const opened = await page.locator("body").evaluate(element => element.classList.contains("nav-open"));
      if (!opened) failures.push("pass " + pass + " " + viewport.name + ": mobile navigation did not open");
      const close = page.locator("#sidebar-close");
      if (await close.count() !== 1) {
        failures.push("pass " + pass + " " + viewport.name + ": dedicated close control is missing");
      } else {
        await close.click();
        const closed = await page.locator("body").evaluate(element => !element.classList.contains("nav-open"));
        if (!closed) failures.push("pass " + pass + " " + viewport.name + ": mobile navigation did not close");
      }
    }
    const target = page.locator('#country-layer-list [data-layer-id="topography"] .layer-check-wrap');
    const checkbox = page.locator('#country-layer-list input[data-layer-toggle="topography"]');
    const bounds = await target.boundingBox();
    if (!bounds || bounds.width < 40 || bounds.height < 40) {
      failures.push("pass " + pass + " " + viewport.name + ": topography touch target is too small");
    } else {
      const wasChecked = await checkbox.isChecked();
      await target.tap();
      if (await checkbox.isChecked() === wasChecked) failures.push("pass " + pass + " " + viewport.name + ": map layer touch target did not respond");
      await target.tap();
      if (await checkbox.isChecked() !== wasChecked) failures.push("pass " + pass + " " + viewport.name + ": map layer touch target did not restore its state");
    }
  }
  console.log("RESPONSIVE PASS | " + pass + "/10 | " + viewport.name + " | " + viewport.width + "x" + viewport.height);
}

let desktopPage;
let mobilePage;
try {
  desktopPage = await openPage("desktop/tablet", { width: 1920, height: 1080 }, false);
  mobilePage = await openPage("mobile", { width: 430, height: 932 }, true);

  for (let pass = 1; pass <= 10; pass++) {
    for (const viewport of desktopViewports) await inspect(desktopPage, viewport, pass, false);
    for (const viewport of mobileViewports) await inspect(mobilePage, viewport, pass, true);
  }
} finally {
  if (desktopPage) await desktopPage.close();
  if (mobilePage) await mobilePage.close();
  await browser.close();
}

if (failures.length) {
  console.error("RESPONSIVE LAYOUT FAILURES:");
  for (const failure of failures) console.error(" - " + failure);
  process.exit(1);
}
console.log("PASS: 10 responsive rounds across 9 desktop, tablet and mobile viewports.");
