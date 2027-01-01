import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const i18n = readFileSync(new URL("../i18n.js", import.meta.url), "utf8");
const index = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const locale = name => JSON.parse(readFileSync(new URL("../locales/" + name + ".json", import.meta.url), "utf8"));

const isUnchangedSentence = (key, value) => key === value
  && /[.!?]$/.test(key)
  && key.trim().split(/\s+/).length >= 4
  && !/^\{a\}:/.test(key);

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
  const requiredLiveMapCopy = [
    "Mapped rivers, canals, streams and water bodies are shown with application-defined line and fill symbols. This is a reference hydrography layer, not a live flow measurement.",
    "MODIS Terra NDVI is shown as a vegetation-index context layer, not as a measured change map. The NASA provider scale describes vegetation-index values, not the amount or cause of change.",
    "PUBLISHED AOI · NO SCENE FOOTPRINTS"
  ];
  for (const name of ["tm","tr","ru","de","fr","ja"]) {
    for (const key of requiredLiveMapCopy) {
      assert.ok(dictionaries[name][key], name + " missing live map explanation: " + key.slice(0, 70));
      assert.notEqual(dictionaries[name][key], key, name + " leaves live map explanation untranslated: " + key.slice(0, 70));
    }
  }
  const candidateScoreLabel = "candidate consensus score";
  const expectedCandidateScore = {
    tm: "Mümkin bolan araçäkleriň ylalaşyk görkezijisi",
    tr: "Olası sınırların uzlaşma puanı",
    ru: "Оценка согласованности предполагаемых границ",
    de: "Übereinstimmungswert möglicher Kratergrenzen",
    fr: "Score de concordance des limites candidates",
    ja: "候補境界の一致スコア"
  };
  for (const name of ["tm","tr","ru","de","fr","ja"]) {
    assert.equal(dictionaries[name][candidateScoreLabel], expectedCandidateScore[name],
      name + " must translate the candidate consensus score label");
  }
  const dynamicMapLabels = [
    "BEFORE DETECTIONS","AFTER DETECTIONS","NET CHANGE","MAP COLOUR SCALE",
    "LESS / NEGATIVE","NO CHANGE","MORE / POSITIVE","COMMON VALID COVERAGE",
    "PIXELS","NO VALID PIXELS","NORTH","EAST","SOUTH","WEST",
    "SURFACE CHANGE BY DIRECTION · 3 KM × 3 KM CRATER-CENTRED WINDOW",
    "FIRMS hotspot detections are counts per source-sized grid cell, not a fire perimeter or heat map. Zero detections do not prove that no fire occurred."
  ];
  const acceptedSharedTerms = { fr: new Set(["PIXELS"]) }; // "pixel" is the standard French technical term too.
  for (const name of ["tm","tr","ru","de","fr","ja"]) {
    for (const key of dynamicMapLabels) {
      assert.ok(dictionaries[name][key], name + " missing dynamic map label: " + key);
      if (!acceptedSharedTerms[name]?.has(key)) {
        assert.notEqual(dictionaries[name][key], key, name + " leaves dynamic map label in English: " + key);
      }
    }
  }
});

test("no language leaves a full explanatory sentence untranslated", () => {
  const dictionaries = Object.fromEntries(["tm","tr","ru","de","fr","ja"].map(name => [name,locale(name)]));
  for (const name of Object.keys(dictionaries)) {
    const unchangedSentences = Object.entries(dictionaries[name])
      .filter(([key,value]) => isUnchangedSentence(key,value))
      .map(([key]) => key);
    assert.deepEqual(unchangedSentences, [], name + " has untranslated explanatory sentences: " + unchangedSentences.slice(0,5).join(" | "));
  }
});

test("untranslated sentence detector counts words and excludes parameterized templates", () => {
  assert.equal(isUnchangedSentence("This is an unchanged sentence.", "This is an unchanged sentence."), true);
  assert.equal(isUnchangedSentence("{a}: {ca}. {b}: {cb}.", "{a}: {ca}. {b}: {cb}."), false);
  assert.equal(isUnchangedSentence("Short.", "Short."), false);
});
