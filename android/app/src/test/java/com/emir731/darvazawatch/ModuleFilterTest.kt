package com.emir731.darvazawatch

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
}
