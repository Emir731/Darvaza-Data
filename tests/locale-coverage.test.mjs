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
  assert.match(i18n, /localeFiles = \{tm:"tm\.json",tr:"tr\.json",ru:"ru\.json",de:"de\.json",fr:"fr\.json",ja:"ja\.json"\}/);
  assert.match(i18n, /const translationMaps = \{\}/);
});

test("German, French, Japanese, Turkish and Russian dictionaries are substantive", () => {
  const dictionaries = Object.fromEntries(["tm","tr","ru","de","fr","ja"].map(name => [name,locale(name)]));
  const referenceKeys = Object.keys(dictionaries.en || dictionaries.de).sort();
  for (const name of ["tm","tr","ru","de","fr","ja"]) {
    const dictionary = dictionaries[name];
    assert.equal(Object.keys(dictionary).length, referenceKeys.length, name + " translation catalogue is incomplete");
    assert.deepEqual(Object.keys(dictionary).sort(), referenceKeys, name + " source-key coverage differs from the complete catalogue");
    assert.ok(Object.values(dictionary).every(value => typeof value === "string" && value.trim()), name + " contains empty translations");
  }
  assert.ok(Object.values(dictionaries.tm).every(value => !/[А-Яа-яЁё]/.test(value)), "Turkmen catalogue contains Russian/Cyrillic text");
});
