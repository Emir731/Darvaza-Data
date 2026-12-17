# Darvaza Watch for Android

A lightweight Android WebView wrapper for https://emir731.github.io/Darvaza-Data/.

## Build

Requires JDK 17, Android SDK Platform 35, and Gradle 8.11.1.

```bash
gradle :app:assembleDebug :app:bundleRelease
```

Outputs:
- Debug APK: `app/build/outputs/apk/debug/app-debug.apk`
- Release Android App Bundle: `app/build/outputs/bundle/release/app-release.aab`

GitHub Actions builds both and uploads them as a workflow artifact.

## App behavior and privacy

- Only the INTERNET permission is requested.
- JavaScript and DOM storage are enabled for the website's interactive maps and client-side UI.
- Local file access, content access, cleartext traffic, mixed content, pop-up windows, and automatic media playback are disabled.
- Links outside `emir731.github.io` are opened in the device browser.
- No analytics SDK, advertising SDK, account system, or app-specific tracking is included.

## Google Play release

The CI release bundle is unsigned. Before uploading to Google Play, create and securely store an upload key, configure Gradle signing with GitHub Actions secrets, and build a signed AAB. Complete Play Console app content, privacy/data safety, content rating, target audience, screenshots, feature graphic, app icon, and testing requirements. Google Play review and account eligibility are controlled by Google; a successful build does not mean the app is published.
