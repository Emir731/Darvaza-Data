import fs from "node:fs";

const i18n = fs.readFileSync("i18n.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");
const catalog = JSON.parse(fs.readFileSync("geography/catalog.json", "utf8"));

function readObject(name) {
  const match = new RegExp("\\bconst\\s+" + name + "\\s*=\\s*\\{").exec(i18n);
  if (!match) throw new Error("Missing translation object: " + name);
  const start = i18n.indexOf("{", match.index);
  let depth = 0, inString = false, escaped = false, end = -1;
  for (let i = start; i < i18n.length; i++) {
    const ch = i18n[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) { end = i + 1; break; }
  }
  if (end < 0) throw new Error("Unclosed translation object: " + name);
  const raw = i18n.slice(start, end);
  let clean = "", quoted = false, slash = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (quoted) {
      clean += ch;
      if (slash) slash = false;
      else if (ch === "\\") slash = true;
      else if (ch === '"') quoted = false;
      continue;
    }
    if (ch === '"') { quoted = true; clean += ch; continue; }
    if (ch === ",") {
      let j = i + 1;
      while (/\s/.test(raw[j] || "")) j++;
      if (raw[j] === "}" || raw[j] === "]") continue;
    }
    clean += ch;
  }
  return JSON.parse(clean);
}

const names = [...i18n.matchAll(/\bconst\s+(translations[A-Za-z0-9]*)\s*=/g)].map(m => m[1]);
const locales = {
  tm: { ...readObject("translations") },
  tr: { ...readObject("translationsTR") },
  ru: { ...readObject("translationsRU") }
};
for (const name of names) {
  if (name === "translations") continue;
  const values = readObject(name);
  if (name.startsWith("translationsTM")) Object.assign(locales.tm, values);
  if (name.startsWith("translationsTR")) Object.assign(locales.tr, values);
  if (name.startsWith("translationsRU")) Object.assign(locales.ru, values);
}
for (const locale of ["tr","de","fr","ja"]) {
  locales[locale] = JSON.parse(fs.readFileSync("locales/"+locale+".json", "utf8"));
}
const sourceKeys = [...new Set([...Object.keys(locales.tm),...Object.keys(locales.tr),...Object.keys(locales.ru),...Object.keys(locales.de),...Object.keys(locales.fr),...Object.keys(locales.ja)])];
const supportedLocales = ["tm","tr","ru","de","fr","ja"];
for (const locale of supportedLocales) {
  const missing = sourceKeys.filter(key => !(key in locales[locale]) || !String(locales[locale][key]).trim());
  if (missing.length) throw new Error(locale.toUpperCase() + " missing " + missing.length + " translations: " + missing.slice(0, 20).join(" | "));
}
for (const locale of supportedLocales) {
  const empty = Object.entries(locales[locale]).filter(([, value]) => !String(value).trim());
  if (empty.length) throw new Error(locale.toUpperCase() + " contains empty translations");
  const missing = sourceKeys.filter(key => !(key in locales[locale]) || !String(locales[locale][key]).trim());
  if (missing.length) throw new Error(locale.toUpperCase() + " missing " + missing.length + " source strings: " + missing.slice(0, 20).join(" | "));
}
const mixedTurkmen = Object.entries(locales.tm).filter(([, value]) => /[А-Яа-яЁё]/.test(String(value)));
if (mixedTurkmen.length) throw new Error("Turkmen catalogue contains Cyrillic/Russian-script text: " + mixedTurkmen.slice(0, 12).map(([key]) => key).join(" | "));

const turkishMay = locales.tr["May"];
if (!turkishMay || turkishMay === "May") {
  throw new Error("TR month translation is missing or untranslated: May");
}

const visibleFields = new Set(["summary","display_note","limitations","resolution","temporal_coverage","license","measurement_group","backup_policy","quality_gate","scientific_limitations","integration_status"]);
const catalogStrings = [];
function walk(value, path = "") {
  if (Array.isArray(value)) value.forEach((item, index) => walk(item, path + "[" + index + "]"));
  else if (value && typeof value === "object") for (const [key, item] of Object.entries(value)) walk(item, path ? path + "." + key : key);
  else if (typeof value === "string" && visibleFields.has(path.split(".").at(-1))) catalogStrings.push({ path, value });
}
walk(catalog);
for (const locale of supportedLocales) {
  const missing = catalogStrings.filter(({value}) => !(value in locales[locale]));
  if (missing.length) throw new Error(locale.toUpperCase() + " catalog UI fields missing " + missing.length + " translations: " + missing.slice(0, 10).map(x => x.path).join(", "));
  const proseFields = new Set(["summary","display_note","limitations","backup_policy","quality_gate","scientific_limitations"]);
  const unchangedProse = catalogStrings.filter(({path,value}) => proseFields.has(path.split(".").at(-1)) && locales[locale][value] === value);
  if (unchangedProse.length) throw new Error(locale.toUpperCase() + " catalog prose remains in English: " + unchangedProse.slice(0, 10).map(x => x.path).join(", "));
}

const keys = sourceKeys.sort((a,b) => b.length - a.length);
const whitelist = /^(DARVAZA|Darvaza|NASA|ESA|Landsat|Sentinel|Copernicus|MODIS|NDVI|DEM|WGS84|OpenStreetMap|ODbL|GIBS|GPM|GRACE|WHYMAP|Macrostrat|GEM|JRC|COG|DSM|SAR|ERA5|VIIRS|FIRMS|Turkmengas|Valverde|Geophysical|Research|Letters|CC|BY|API|WMS|OSM|UTC|HTTP|3D)$/i;
function untranslatedWords(text) {
  let remainder = text;
  for (const key of keys) remainder = remainder.split(key).join(" ");
  return (remainder.match(/[A-Za-z][A-Za-z0-9-]{2,}/g) || []).filter(word => !whitelist.test(word));
}
const htmlTexts = [...html.matchAll(/>([^<>]+)</g)].map(m => m[1].trim()).filter(Boolean);
const untranslated = htmlTexts.flatMap(text => {
  if (text.startsWith("Türkmen halkynyň Milli Lideri")) return [];
  const words = untranslatedWords(text);
  return words.length ? [{ text, words }] : [];
});
if (untranslated.length) throw new Error("Untranslated static HTML text: " + untranslated.slice(0, 12).map(x => x.text).join(" || "));

const attributes = [...html.matchAll(/\b(?:placeholder|title|alt|aria-label)\s*=\s*"([^"]+)"/g)].map(m => m[1]);
const protectedTurkmenAttributes = new Set(["Milli ýüzlenme","Türkmenistanyň Döwlet baýdagy","Türkmenistanyň resmi portreti","Türkmenistanyň Döwlet tugrasy"]);
const nativeLanguageNames = new Set(["English","Türkmençe","Türkçe","Русский","Deutsch","Français","日本語"]);
const untranslatedAttributes = attributes.flatMap(value => {
  if (protectedTurkmenAttributes.has(value) || nativeLanguageNames.has(value)) return [];
  const words = untranslatedWords(value);
  return words.length ? [{ value, words }] : [];
});
if (untranslatedAttributes.length) throw new Error("Untranslated HTML attributes: " + untranslatedAttributes.slice(0, 12).map(x => x.value).join(" || "));

console.log("PASS: " + sourceKeys.length + " source keys have complete TM/TR/RU/DE/FR/JA coverage.");
console.log("PASS: " + catalogStrings.length + " visible catalogue metadata fields are localized in all six non-English languages.");
console.log("PASS: " + htmlTexts.length + " static HTML text nodes and " + attributes.length + " text attributes contain no untranslated English (protected national message excluded).");
