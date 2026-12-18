# Darvaza Watch Android

Darvaza Watch Android is a native Kotlin + Jetpack Compose application. It does not wrap or load the website in a WebView.

## Implemented natively

- Native dashboard and five-section navigation: Overview, Field map, Explorer, Crater guide and About.
- Native catalogue and detail pages for all 12 Turkmenistan geography themes, with explicit evidence states and scientific limitations.
- Native Darvaza field guide covering formation history, fire history, methane observations, scientific uncertainty and safety context.
- Native field map with an OpenStreetMap base map and selectable Esri World Hillshade, JRC Global Surface Water historical occurrence (1984–2024), and Macrostrat geology tile overlays.
- Published raster image previews for selected themes. These are static previews, not interactive COG raster layers.
- Downloads the published JSON manifest from the Hugging Face dataset, with the GitHub raw manifest as fallback.
- Caches the last successfully downloaded manifest on-device. Cached catalogue metrics remain viewable offline; live map tiles and remote images require a network connection.
- Displays source metadata, acquisition dates, scene counts, evidence status and scientific caveats where available.
- Shows manifest-backed scientific evidence status, including hotspot detections, published change-product count, crater-temperature estimate availability and whether independent validation is still pending.
- English, Turkish, Turkmen and Russian interface copies.

## Current scope and limitations

The app is a native companion, not yet full feature parity with the website. In particular:

- The native map currently has a base map plus three contextual overlays. It does not render every project raster as a georeferenced layer.
- Globe.gl 3D globe and interactive 3D terrain are not yet ported.
- Cloud Optimized GeoTIFF (COG) rendering and pixel-value inspection are not yet implemented natively.
- Full time-series charts, before/after comparison controls and downloadable offline geospatial packages are not yet implemented natively.
- Some catalogue themes are explanatory/contextual only and remain marked PARTIAL. A preview image or catalogue record is not proof of a processed or independently validated measurement.
- The project manifest is freshness-checked. If the published snapshot is older than seven days, the app must show it as stale rather than imply live data.

The four themes with published preview evidence are Vegetation & Desertification, Groundwater & Surface Water, Geographic Change, and Land Surface Temperature. Darvaza Crater Observatory is marked PROJECT CORE. The remaining themes are marked PARTIAL. These labels describe the current Android evidence scope and must not be upgraded without product-specific evidence.

The Android work does not modify the live website or its scientific processing pipeline. Android implementation and quality-gate changes belong on the `android` branch.

## Build with GitHub Actions

The workflow is `.github/workflows/android-build.yml`.

1. Open the repository's **Actions** tab.
2. Select **Build Darvaza Watch Android app**.
3. Choose **Run workflow** and select the `android` branch, or push a change under `android/`.
4. When the run succeeds, open the run and download the `darvaza-watch-android-build` artifact.
5. Extract the ZIP. Install `app-debug.apk` on an Android device for testing.

The workflow also produces `app-release.aab`, but it is **unsigned**. It is not ready for Play Store upload until it is signed with a release key. Never commit a keystore or its passwords to this public repository.

## Local build

Open the `android` directory in Android Studio, or use a compatible Gradle 8.11.1 installation with Java 17:

```bash
gradle -p android :app:testDebugUnitTest :app:assembleDebug :app:bundleRelease
```

The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`.
