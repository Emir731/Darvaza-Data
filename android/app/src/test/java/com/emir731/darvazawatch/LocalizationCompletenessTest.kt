package com.emir731.darvazawatch

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class LocalizationCompletenessTest {
    @Test
    fun allModulesHaveTranslationsForEverySupportedLanguage() {
        val languages = listOf("EN", "TR", "TM", "RU")
        modules.forEach { module ->
            val values = listOf(module.title, module.subtitle, module.source, module.explanation, module.limitation, module.status, module.imageCaption)
            languages.forEach { language ->
                values.filter { it.isNotBlank() }.forEach { original ->
                    assertFalse("Missing $language translation for '${module.id}': $original", tx(language, original) == original && language != "EN")
                }
            }
        }
    }

    @Test
    fun englishFallbackIsExplicitAndTargetLanguagesUseTheirOwnCopies() {
        val sample = "The Darvaza Gas Crater"
        assertEquals(sample, tx("EN", sample))
        assertEquals("Darvaza Gaz Krateri", tx("TR", sample))
        assertEquals("Derweze gaz krateri", tx("TM", sample))
        assertEquals("Газовый кратер Дарваза", tx("RU", sample))
    }

    @Test
    fun discoveryVersusAnalysisStatementIsTranslatedInAllTargetLanguages() {
        val source = "Discovery is not analysis. Satellite catalogue records identify available scenes; processing, quality control, uncertainty estimation and independent validation are needed before publishing environmental measurements."

        assertEquals("Katalogda veri bulmak, analiz yapmak anlamına gelmez. Uydu kataloğu kayıtları mevcut görüntüleri belirler; çevresel ölçümleri yayımlamadan önce işleme, kalite kontrolü, belirsizlik tahmini ve bağımsız doğrulama gerekir.", tx("TR", source))
        assertEquals("Katalogdan maglumat tapmak seljerme geçirmek bilen deň däldir. Hemra katalog ýazgylary elýeterli şekilleri görkezýär; daşky gurşaw ölçeglerini çap etmezden öň işlemek, hil gözegçiligi, näbelliligi bahalandyrmak we garaşsyz tassyklamak zerurdyr.", tx("TM", source))
        assertEquals("Обнаружение данных в каталоге — ещё не анализ. Записи спутникового каталога указывают доступные снимки; перед публикацией экологических измерений необходимы обработка, контроль качества, оценка неопределённости и независимая проверка.", tx("RU", source))
    }

    @Test
    fun correctedRussianAndTurkmenTranslationsStayInTheirOwnLanguages() {
        val observatorySnapshot = "OBSERVATORY SNAPSHOT"
        val mapLayerInstruction = "Choose a native map layer. The crater marker shows the project location; it is not a surveyed boundary or a live measurement."

        val russian = tx("RU", observatorySnapshot)
        val turkmen = tx("TM", mapLayerInstruction)

        assertEquals("СВОДКА ДАННЫХ ОБСЕРВАТОРИИ", russian)
        assertFalse("Russian translation must not contain accidental Latin characters", russian.any { it in 'A'..'Z' || it in 'a'..'z' })
        assertEquals("Karta gatlaklarynyň birini saýlaň. Krater nyşany taslamanyň ýerleşýän ýerini görkezýär; ol ölçeg arkaly kesgitlenen araçäk ýa-da häzirki ölçeg däldir.", turkmen)
        assertFalse("Turkmen translation must not retain Turkish-only words", turkmen.contains("Yerel") || turkmen.contains("seçin"))
    }

    @Test
    fun everyTranslationHasAllThreeTargetLanguages() {
        translations.forEach { (source, localized) ->
            assertTrue("Empty Turkish translation for $source", localized.first.isNotBlank())
            assertTrue("Empty Turkmen translation for $source", localized.second.isNotBlank())
            assertTrue("Empty Russian translation for $source", localized.third.isNotBlank())
        }
    }

    @Test
    fun TurkmenCopiesDoNotContainTurkishOnlyLetters() {
        val turkishOnlyLetters = "ıİğĞ"
        translations.forEach { (source, localized) ->
            assertFalse("Turkish-only character in Turkmen translation for: $source", localized.second.any { it in turkishOnlyLetters })
        }
        val tm = copy.getValue("TM")
        listOf(
            tm.overview, tm.modules, tm.guide, tm.about, tm.eyebrow, tm.headline,
            tm.intro, tm.location, tm.observations, tm.processed, tm.rasters, tm.sources,
            tm.refresh, tm.explorer, tm.featured, tm.fieldGuide, tm.source, tm.meaning,
            tm.limitation, tm.openSite, tm.search, tm.all, tm.noImage
        ).forEach { value ->
            assertFalse("Turkish-only character in Turkmen navigation copy: $value", value.any { it in turkishOnlyLetters })
        }
    }

    @Test
    fun everyDictionaryEntryIsTranslatedUnlessItIsAnOfficialAttribution() {
        val unchangedAttributions = setOf("© Esri", "Macrostrat · CC BY 4.0")
        translations.forEach { (source, localized) ->
            if(source !in unchangedAttributions) {
                assertTrue("Untranslated Turkish dictionary entry: $source", localized.first != source)
                assertTrue("Untranslated Turkmen dictionary entry: $source", localized.second != source)
                assertTrue("Untranslated Russian dictionary entry: $source", localized.third != source)
            }
        }
    }

    @Test
    fun allFourNavigationCopiesArePresent() {
        assertEquals(setOf("EN", "TR", "TM", "RU"), copy.keys)
        copy.values.forEach { item ->
            listOf(
                item.overview,item.modules,item.guide,item.about,item.eyebrow,item.headline,
                item.intro,item.location,item.observations,item.processed,item.rasters,item.sources,
                item.refresh,item.explorer,item.featured,item.fieldGuide,item.source,item.meaning,
                item.limitation,item.openSite,item.search,item.all,item.noImage
            ).forEach { value -> assertTrue("A locale copy field is blank", value.isNotBlank()) }
        }
    }

    @Test
    fun scientificEvidencePanelCopyIsTranslatedInEveryTargetLanguage() {
        listOf(
            "SCIENTIFIC EVIDENCE CHECK",
            "INDEPENDENT VALIDATION PENDING",
            "VALIDATION STATUS REPORTED",
            "VALIDATION STATUS NOT REPORTED",
            "HOTSPOT DETECTIONS",
            "CHANGE PRODUCTS",
            "CRATER-TEMPERATURE ESTIMATE",
            "NOT PUBLISHED",
            "Automated QA is not independent validation."
        ).forEach { source ->
            assertTrue("Missing Turkish translation: $source", tx("TR",source) != source)
            assertTrue("Missing Turkmen translation: $source", tx("TM",source) != source)
            assertTrue("Missing Russian translation: $source", tx("RU",source) != source)
        }
    }

    @Test
    fun allStaticScreenCopyHasTurkishTurkmenAndRussianTranslations() {
        val screenCopy = listOf(
        "01 · WHAT IS IT?",
        "02 · HOW DID IT FORM?",
        "03 · WHEN DID IT FORM?",
        "04 · WHEN DID THE FIRE START?",
        "05 · WHAT HAVE SATELLITES FOUND?",
        "06 · METHANE ESTIMATE",
        "07 · WHAT REMAINS UNKNOWN?",
        "12 geographic themes · one observatory",
        "40.2524° N · 58.4393° E",
        "A 2026 satellite study found no clear sign of lasting fire in an image from 20 September 1987 and signs of burning in an image from 27 February 1988. This bounds the start of the long-lasting fire; it does not identify an exact day.",
        "A 2026 study identified 44 methane plumes between 2020 and 2025. Estimated release rates for those observed plumes were about 1–3 tonnes per hour. A plume is gas carried by wind, not a direct image of the underground reservoir.",
        "A catalogue entry or image preview is not, by itself, an independently validated environmental measurement.",
        "A guided atlas of Turkmenistan. Open a topic to see its evidence, source, interpretation and scientific limits.",
        "A large gas crater in Turkmenistan's Karakum Desert. Natural gas reaches the surface and burns. It is not a volcano. Published descriptions give approximate dimensions of 60–70 metres wide and about 30 metres deep; these are not a new survey.",
        "ASSETS",
        "Access",
        "Accounts cite both 1963 and 1971. A Landsat image confirms the crater existed by 25 October 1972, but does not establish its exact formation date.",
        "An environmental observatory focused on the Darvaza gas crater and a geographic explorer for Turkmenistan.",
        "CATALOGUE SNAPSHOT",
        "COLOUR READING GUIDE · COMMON CONVENTION",
        "Candidate scene preview · not a validated crater boundary",
        "Choose a native map layer. The crater marker shows the project location; it is not a surveyed boundary or a live measurement.",
        "Controlling a gas crater is a specialist industrial problem. This guide is educational, not instructions for approaching or intervening at the crater.",
        "DATA CATALOGUE",
        "Darvaza field map",
        "Data catalogue",
        "Discovery is not analysis. Satellite catalogue records identify available scenes; processing, quality control, uncertainty estimation and independent validation are needed before publishing environmental measurements.",
        "ENVIRONMENTAL OBSERVATORY",
        "EVIDENCE STATUS  ·  ",
        "EXPLORE  →",
        "FIELD LOCATION / WGS84",
        "FULL INTERACTIVE OBSERVATORY",
        "Field map",
        "Geography topics",
        "Illustrative interpretation only. The published raster's own colour bar, units and processing notes take priority; palettes may differ.",
        "LAST SNAPSHOT  ·  ",
        "Languages",
        "Last acquisition",
        "Latest dated entries from the published catalogue. Discovery-only records are not processed measurements.",
        "MAP DATA & LIMITS",
        "MAP LAYER / DATA VIEW",
        "NATIONAL GEOGRAPHY WORKSPACE",
        "No matching geography topic.",
        "No source metadata is available in this catalogue snapshot.",
        "OBSERVATORY SNAPSHOT",
        "OFFLINE BEHAVIOUR",
        "OFFLINE · SAVED SNAPSHOT",
        "OPEN 2026 SATELLITE STUDY  ↗",
        "OPEN FULL INTERACTIVE EXPLORER",
        "OPEN SOURCE REPOSITORY ↗",
        "Open the live geographic workspace to inspect this layer on the interactive map.",
        "Open the live maps, 3D terrain and analysis workspace.",
        "PROJECT PRINCIPLE",
        "PUBLISHED",
        "PUBLISHED DATA SOURCES",
        "PUBLISHED RASTER PREVIEWS",
        "Provider not specified",
        "RECENT OBSERVATIONS",
        "RECENT PUBLISHED SNAPSHOT",
        "RESOLUTION",
        "SAMPLE DATASET",
        "SCIENTIFIC LIMIT",
        "SOURCE CODE",
        "STALE CATALOGUE SNAPSHOT",
        "Sentinel-2 candidate preview",
        "Sentinel-2 candidate preview from the Darvaza project",
        "THE DARVAZA GAS CRATER",
        "THE PROJECT",
        "TURKMENISTAN",
        "TURKMENISTAN EXPLORER  /  ",
        "The Darvaza Gas Crater",
        "The app reads the published manifest from Hugging Face with a GitHub raw fallback and caches the last successful response on the device.",
        "The best-known explanation links the crater to Soviet-era gas exploration and a ground collapse above an underground cavity. The full event is not documented consistently in public records.",
        "The exact collapse history, underground gas pathways, gas flow through each opening, and long-term outcome of gas-control efforts remain incompletely documented.",
        "The last successfully downloaded catalogue remains available offline. Live maps and large raster datasets still require a network connection.",
        "The map offers an OpenStreetMap base plus Esri World Hillshade, JRC historical surface-water occurrence (1984–2024), and Macrostrat compiled geology tiles. Internet access is required; source scale and coverage vary. The marker identifies the project location only; it is not a surveyed crater boundary or a live environmental measurement.",
        "The study estimated about 71,000 ± 21,000 tonnes of methane released during 2020–2025. This is an estimate with uncertainty, not an exact count.",
        "These are published analysis images, not live map overlays. Open a preview for its method and scientific limitations.",
        "Turkmenistan",
        "What is known, what satellites have measured, and what remains uncertain.",
        "degraded",
        "healthy",
        "partial",
        "scenes",
        "status not reported",
        "unavailable",
        "unknown"
        )
        screenCopy.forEach { source ->
            assertTrue("Missing Turkish screen translation: $source", tx("TR", source) != source)
            assertTrue("Missing Turkmen screen translation: $source", tx("TM", source) != source)
            assertTrue("Missing Russian screen translation: $source", tx("RU", source) != source)
        }
    }

}
