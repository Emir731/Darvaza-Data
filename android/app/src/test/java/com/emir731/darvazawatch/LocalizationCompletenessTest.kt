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
    fun everyTranslationHasAllThreeTargetLanguages() {
        translations.forEach { (source, localized) ->
            assertTrue("Empty Turkish translation for $source", localized.first.isNotBlank())
            assertTrue("Empty Turkmen translation for $source", localized.second.isNotBlank())
            assertTrue("Empty Russian translation for $source", localized.third.isNotBlank())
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
}
