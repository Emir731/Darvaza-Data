package com.emir731.darvazawatch

import java.time.Instant
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ManifestParserTest {
    @Test
    fun sourceMetadataLabelsAreLocalizedWithoutChangingProviderNames() {
        val raw = "NASA · NASA · healthy · 3 scenes · Last acquisition: 2026-12-18 · Access: public"
        val turkish = localizeSourceDetail("TR", raw)
        val turkmen = localizeSourceDetail("TM", raw)
        val russian = localizeSourceDetail("RU", raw)
        assertTrue(turkish.contains("NASA"))
        assertTrue(turkish.contains("Son alım"))
        assertTrue(turkish.contains("3 sahne"))
        assertTrue(turkmen.contains("Soňky alnan senesi"))
        assertTrue(turkmen.contains("3 sahna"))
        assertTrue(russian.contains("Последнее получение"))
        assertTrue(russian.contains("3 сцен"))
    }

    @Test
    fun offlineStateNeverClaimsLiveCatalogueConnectivity() {
        val fresh = WatchData(observations=12, isStale=false, isSample=false, note="Published project manifest loaded successfully.")
        val offline = markOfflineSnapshot(fresh)
        assertTrue(offline.isOffline)
        assertTrue(hasFreshPublishedCatalogue(offline))
        assertTrue(offline.note.contains("live connectivity is not confirmed"))
        assertFalse(offline.note.contains("loaded successfully"))
    }

    @Test
    fun offlineWithoutSavedObservationsIsExplicit() {
        val offline = markOfflineSnapshot(WatchData())
        assertTrue(offline.isOffline)
        assertEquals(0, offline.observations)
        assertTrue(offline.note.contains("no saved observations"))
    }

    @Test
    fun onlyFreshNonSampleCatalogueIsPresentedAsConnected() {
        assertTrue(hasFreshPublishedCatalogue(WatchData(observations=1,isStale=false,isSample=false)))
        assertFalse(hasFreshPublishedCatalogue(WatchData(observations=1,isStale=true,isSample=false)))
        assertFalse(hasFreshPublishedCatalogue(WatchData(observations=1,isStale=false,isSample=true)))
        assertFalse(hasFreshPublishedCatalogue(WatchData(observations=0,isStale=false,isSample=false)))
    }

    @Test
    fun offlineCachedSnapshotNeverUsesLiveConnectionIndicator() {
        val fresh = WatchData(observations=12,isStale=false,isSample=false)
        assertTrue(isLiveCatalogueConnected(fresh))
        val offline = markOfflineSnapshot(fresh)
        assertTrue(hasFreshPublishedCatalogue(offline))
        assertFalse(isLiveCatalogueConnected(offline))
        assertFalse(isLiveCatalogueConnected(WatchData(observations=1,isStale=true,isSample=false)))
        assertFalse(isLiveCatalogueConnected(WatchData(observations=1,isStale=false,isSample=true)))
    }


    @Test
    fun countsProcessedScenesAndRasterRolesWithoutCountingThumbnails() {
        val generated = Instant.now().toString()
        val raw = """
            {
              "schema_version": "1.0.0",
              "generated_at": "$generated",
              "is_sample": false,
              "sources": [
                {"id":"sentinel-2","name":"Sentinel-2","provider":"ESA","status":"healthy","scene_count":2,"native_resolution_m":10}
              ],
              "observations": [
                {"id":"scene-a","processed_at":null,"assets":[
                  {"role":"thumbnail"},{"role":"cog"},{"role":"preview"}
                ]},
                {"id":"scene-b","processed_at":"2026-12-18T05:00:00Z","assets":[
                  {"role":"thumbnail"},{"role":"cog"}
                ]}
              ]
            }
        """.trimIndent()

        val result = parseManifest(raw)

        assertEquals(2, result.observations)
        assertEquals(1, result.processed)
        assertEquals(3, result.assets)
        assertEquals(1, result.sources)
        assertFalse(result.isStale)
        assertFalse(result.isSample)
        assertTrue(result.sourceDetails.single().contains("ESA"))
    }

    @Test
    fun marksOldCatalogueAsStale() {
        val oldDate = Instant.now().minusSeconds(30L * 24L * 60L * 60L).toString()
        val raw = """
            {"generated_at":"$oldDate","is_sample":false,
             "sources":[],"observations":[]}
        """.trimIndent()

        val result = parseManifest(raw)

        assertTrue(result.isStale)
        assertFalse(result.isSample)
        assertTrue(result.note.contains("older than 7 days"))
    }

    @Test
    fun marksSampleManifestSeparatelyFromStaleness() {
        val generated = Instant.now().toString()
        val raw = """
            {"generated_at":"$generated","is_sample":true,
             "sources":[],"observations":[]}
        """.trimIndent()

        val result = parseManifest(raw)

        assertTrue(result.isSample)
        assertTrue(result.note.contains("sample data"))
    }

    @Test
    fun malformedManifestReturnsSafeFallback() {
        val result = parseManifest("{not-json")

        assertEquals(0, result.observations)
        assertEquals(0, result.assets)
        assertTrue(result.isStale)
        assertTrue(result.note.contains("could not be parsed"))
    }
}
