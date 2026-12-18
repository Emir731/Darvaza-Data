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
            assertTrue(item.overview.isNotBlank())
            assertTrue(item.modules.isNotBlank())
            assertTrue(item.guide.isNotBlank())
            assertTrue(item.about.isNotBlank())
        }
    }
}
