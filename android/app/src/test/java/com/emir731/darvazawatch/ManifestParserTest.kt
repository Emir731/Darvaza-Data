package com.emir731.darvazawatch

import java.time.Instant
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ManifestParserTest {
    @Test
    fun countsAndSnapshotDatesUseTheSelectedLocale() {
        assertEquals("12.345",formatCount("TR",12345))
        assertEquals("12,345",formatCount("EN",12345))
        val raw = "2026-12-18T12:30:00Z"
        assertTrue(formatSnapshotDate("TR",raw).contains("2026"))
        assertTrue(formatSnapshotDate("TM",raw).contains("2026"))
        assertTrue(formatSnapshotDate("RU",raw).contains("2026"))
        assertEquals("Unknown",formatSnapshotDate("RU","Unknown"))
    }


    @Test
    fun nativeMapTileTemplatesUseTheCorrectCoordinateOrder() {
        assertEquals(
            "https://services.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade/MapServer/tile/7/45/64",
            nativeTileUrl("hillshade",7,64,45)
        )
        assertEquals(
            "https://storage.googleapis.com/water-world/tiles2024/occurrence/7/64/45.png",
            nativeTileUrl("water",7,64,45)
        )
        assertEquals(
            "https://tiles.macrostrat.org/carto/7/64/45.png",
            nativeTileUrl("geology",7,64,45)
        )
        assertEquals(null,nativeTileUrl("unknown",7,64,45))
    }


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
    fun parsesScientificEvidenceWithoutInventingTemperatureOrValidation() {
        val generated = Instant.now().toString()
        val raw = """
            {
              "generated_at":"$generated",
              "is_sample":false,
              "sources":[],
              "observations":[],
              "change_products":[{"id":"ndvi"},{"id":"mndwi"}],
              "time_series":{
                "thermal_activity":{"total_detections":3,"temperature_estimate_c":null},
                "scientific_validation":{
                  "overall_status":"independent_validation_pending",
                  "automated_qa_is_independent_validation":false
                }
              }
            }
        """.trimIndent()

        val result = parseManifest(raw)

        assertEquals(3,result.thermalDetections)
        assertEquals(2,result.changeProducts)
        assertTrue(result.thermalDataAvailable)
        assertTrue(result.validationStatusReported)
        assertTrue(result.independentValidationPending)
        assertFalse(result.temperatureEstimateAvailable)
        assertTrue(result.hasScienceStatus)

        val withTemperature = raw.replace("\"temperature_estimate_c\":null", "\"temperature_estimate_c\":812.5")
        assertTrue(parseManifest(withTemperature).temperatureEstimateAvailable)
    }

    @Test
    fun missingScientificEvidenceRemainsUnreported() {
        val generated = Instant.now().toString()
        val raw = """{"generated_at":"$generated","is_sample":false,"sources":[],"observations":[]}"""
        val result = parseManifest(raw)

        assertFalse(result.hasScienceStatus)
        assertFalse(result.validationStatusReported)
        assertFalse(result.independentValidationPending)
        assertFalse(result.temperatureEstimateAvailable)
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
    fun rejectsMalformedObservationAndSourceEntriesInsteadOfSilentlyDroppingThem() {
        val generated = Instant.now().toString()
        val malformedObservation = """{"generated_at":"$generated","observations":[null],"sources":[]}"""
        val malformedSource = """{"generated_at":"$generated","observations":[],"sources":[null]}"""

        assertFalse(isValidManifestPayload(malformedObservation))
        assertFalse(isValidManifestPayload(malformedSource))
        assertTrue(isValidManifestPayload("""{"generated_at":"$generated","observations":[],"sources":[]}"""))
    }

    @Test
    fun rejectsBlankAndOversizedManifestPayloads() {
        assertFalse(isValidManifestPayload(""))
        assertFalse(isValidManifestPayload(" ".repeat(MAX_MANIFEST_CHARS + 1)))
    }

    @Test
    fun malformedManifestReturnsSafeFallback() {
        val result = parseManifest("{not-json")

        assertEquals(0, result.observations)
        assertEquals(0, result.assets)
        assertTrue(result.isStale)
        assertTrue(result.note.contains("could not be parsed"))
    }
    @Test
    fun manifestPayloadRequiresObservationArrayAndValidOptionalSources() {
        assertTrue(isValidManifestPayload("""{"observations":[]}"""))
        assertTrue(isValidManifestPayload("""{"observations":[],"sources":[]}"""))
        assertFalse(isValidManifestPayload("""{"observations":{}}"""))
        assertFalse(isValidManifestPayload("""{"observations":[],"sources":{}}"""))
        assertFalse(isValidManifestPayload("""{"sources":[]}"""))
        assertFalse(isValidManifestPayload("""not-json"""))
    }

    @Test
    fun structurallyInvalidManifestCannotReplaceTheCachedSnapshot() {
        val result = parseManifest("""{"observations":{ "unexpected": true }}""")
        assertEquals(0,result.observations)
        assertTrue(result.isStale)
        assertTrue(result.note.contains("could not be parsed"))
    }

}
