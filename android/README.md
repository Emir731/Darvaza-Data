# Darvaza Watch Android

Darvaza Watch Android is a native Kotlin + Jetpack Compose application. It does not wrap or load the website in a WebView.

## Implemented

- Native dashboard and bottom navigation.
- Native catalogue for the 12 Turkmenistan geography modules.
- Native Darvaza field guide covering formation history, fire history, methane observations, scientific uncertainty and safety context.
- Native overview links to the research paper and opens the full interactive observatory in the external browser; the app itself does not use a WebView.
- Module detail screens with data-source descriptions and scientific limitations.
- Downloads the published manifest from the Hugging Face dataset, with the GitHub repository manifest as fallback.
- Keeps the last successfully downloaded manifest on-device for offline access to catalogue metrics.
- Preserves the existing website and scientific processing pipeline; the Android migration does not alter their data.

## Not yet implemented natively

The following web capabilities have not yet been ported to native Android screens:

- Interactive map layers.
- Globe.gl 3D globe and terrain.
- Raster / Cloud Optimized GeoTIFF (COG) rendering.
- Time-series charts and comparison tools.
- Downloadable offline geospatial data packages.

The app labels the geography modules as partial and explains these limitations. Do not interpret the current Android build as full feature parity with the website.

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
gradle -p android :app:assembleDebug
```

The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`.
