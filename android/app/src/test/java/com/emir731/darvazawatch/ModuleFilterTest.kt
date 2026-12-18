package com.emir731.darvazawatch

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ModuleFilterTest {
    @Test
    fun publishedFilterUsesDeclaredStatusRatherThanImagePresence() {
        val publishedWithImage = modules.first { it.id == "desertification" }
        val partialWithoutImage = modules.first { it.id == "topography" }
        val projectCoreWithImage = modules.first { it.id == "darvaza" }

        assertTrue(matchesModuleFilter(publishedWithImage, "PUBLISHED"))
        assertFalse(matchesModuleFilter(partialWithoutImage, "PUBLISHED"))
        assertFalse(matchesModuleFilter(projectCoreWithImage, "PUBLISHED"))
    }

    @Test
    fun allFilterIncludesEveryModuleRegardlessOfStatus() {
        modules.forEach { module ->
            assertTrue("ALL should include ${module.id}", matchesModuleFilter(module, "ALL"))
        }
    }

    @Test
    fun partialFilterDoesNotTreatPreviewImagesAsPublishedEvidence() {
        val partialModules = modules.filter { it.status == "PARTIAL" }
        assertTrue(partialModules.isNotEmpty())
        partialModules.forEach { module ->
            assertTrue(matchesModuleFilter(module, "PARTIAL"))
            assertFalse(matchesModuleFilter(module, "PUBLISHED"))
        }
    }

    @Test
    fun allTwelveGeographicThemesHaveUniqueIdsAndExplicitEvidenceStates() {
        assertEquals(12, modules.size)
        assertEquals(12, modules.map { it.id }.toSet().size)
        val allowedStatuses = setOf("PUBLISHED", "PARTIAL", "PROJECT CORE")
        modules.forEach { module ->
            assertTrue("Blank title for ${module.id}", module.title.isNotBlank())
            assertTrue("Blank subtitle for ${module.id}", module.subtitle.isNotBlank())
            assertTrue("Blank source for ${module.id}", module.source.isNotBlank())
            assertTrue("Blank explanation for ${module.id}", module.explanation.isNotBlank())
            assertTrue("Blank limitation for ${module.id}", module.limitation.isNotBlank())
            assertTrue("Unrecognized evidence status for ${module.id}", module.status in allowedStatuses)
        }
    }

    @Test
    fun allModuleFieldsResolveToDistinctTargetLanguageCopy() {
        modules.forEach { module ->
            listOf(module.title, module.subtitle, module.source, module.explanation, module.limitation, module.status, module.imageCaption)
                .filter { it.isNotBlank() }
                .forEach { original ->
                    assertTrue("Missing TR copy: ${module.id} / $original", tx("TR", original) != original)
                    assertTrue("Missing TM copy: ${module.id} / $original", tx("TM", original) != original)
                    assertTrue("Missing RU copy: ${module.id} / $original", tx("RU", original) != original)
                }
        }
    }

}
