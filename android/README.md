# Darvaza Watch Android

The launcher is a native Kotlin + Jetpack Compose application. It does not load the website in a WebView.

## Implemented in this migration stage

- Native dashboard and bottom navigation.
- Native catalogue screen containing the 12 Turkmenistan geography modules.
- Module detail screens with source descriptions and scientific limitations.
- Fetches the published project manifest from Hugging Face, with GitHub raw as a fallback.
- Caches the last successfully downloaded manifest locally so catalogue metrics remain available offline.
- The original web application and scientific processing pipeline remain unchanged.

## Still to migrate

Interactive Leaflet maps, the Globe.gl globe, raster/COG rendering, time-series charts and full offline geospatial packages need dedicated native implementations. The module screens disclose this rather than pretending those map tools are already native.

## Build

Open this directory in Android Studio or run `./gradlew assembleDebug`.
