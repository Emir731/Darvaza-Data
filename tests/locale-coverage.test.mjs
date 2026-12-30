import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const i18n = readFileSync(new URL("../i18n.js", import.meta.url), "utf8");
const index = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const locale = name => JSON.parse(readFileSync(new URL("../locales/" + name + ".json", import.meta.url), "utf8"));

test("all seven language choices are wired to a locale", () => {
  for (const code of ["en","tm","tr","ru","de","fr","ja"]) {
    assert.match(index, new RegExp('data-language="' + code + '"'));
    assert.match(i18n, new RegExp('"' + code + '"'));
  }
  assert.match(i18n, /localeFiles = \{tr:"tr\.json",ru:"ru\.json",de:"de\.json",fr:"fr\.json",ja:"ja\.json"\}/);
  assert.doesNotMatch(i18n, /ru: new Map\(Object\.entries\(translationsRU\)/);
});

test("German, French, Japanese, Turkish and Russian dictionaries are substantive", () => {
  for (const name of ["de","fr","ja","tr","ru"]) {
    const dictionary = locale(name);
    assert.ok(Object.keys(dictionary).length >= 1100, name + " translation catalogue is incomplete");
    assert.ok(Object.values(dictionary).every(value => typeof value === "string" && value.trim()), name + " contains empty translations");
  }
});
