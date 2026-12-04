# Darvaza Watch

A static, GitHub Pages-hosted environmental observatory for the Darvaza gas crater and a national geography explorer for Turkmenistan.

## Live website

**https://emir731.github.io/Darvaza-Data/**

The frontend is plain HTML, CSS and JavaScript; no backend server or client-side provider credentials are required.

- `index.html` — dashboard structure and versioned static assets
- `app.js` — observatory map, live manifest loading, observation table and raster-product viewer
- `country-explorer.js` — national geography map, layer controls and published-data overlays
- `geography/catalog.json` — machine-readable geography module catalogue
- `manifest.json` — retained legacy/reference snapshot; the active observatory feed is the public Hugging Face dataset manifest

The live observatory reads its canonical manifest and raster assets from:

`https://huggingface.co/datasets/drake31/darvaza-watch-data`

The national geography explorer reads the published catalogue and its documented data assets. If a live source is unavailable, the interface reports that state rather than inventing measurements or silently presenting stale values as current.

## Automated data architecture

The companion private repository, `Emir731/Darvaza-Pipeline`, owns acquisition, processing, validation and publication. GitHub Actions runs the daily discovery workflow and supports full historical catalogue backfills. Processing stages scan the historical archive, skip scenes already processed, and publish new products incrementally so a failed or bounded run can continue on a later run.

Current pipeline capabilities:

| Source | What is actually published | Important limitation |
|---|---|---|
| Landsat Collection 2 Level-2 | AOI-clipped NDVI, NDMI and MNDWI previews/COGs; land-surface-temperature products when the source scene includes the required ST assets; screening/change products where available | Land-surface temperature is not flame or crater-core temperature. Older scenes may not include a usable surface-temperature product. |
| Sentinel-1 RTC | AOI-clipped VV/VH backscatter and VH–VV ratio previews/COGs from upstream radiometric terrain-corrected products | These are exploratory backscatter products, not raw-GRD calibration or an independently validated geological interpretation. |
| Sentinel-2 L2A | Candidate masks/previews and supporting validation records | Candidate masks are not confirmed crater boundaries. |
| Sentinel-1 GRD | Catalogue observations and metadata | Raw GRD calibration and terrain correction are not performed by this pipeline yet. |
| VIIRS / MODIS FIRMS | Active-fire/hotspot detection CSV records when the optional NASA FIRMS key is configured | Point detections are not calibrated thermal imagery or crater-temperature measurements. |

Products carry source identifiers, acquisition dates, processing versions, quality flags and provenance. Exploratory products are clearly distinguished from independently validated results. Missing data is not interpolated or described as measured.

## Hugging Face publication

The dataset repository is public and is the canonical source for the live manifest and generated raster assets:

- Dataset: `drake31/darvaza-watch-data`
- Pipeline secret: `HF_TOKEN` with write access to that dataset
- Optional pipeline secret: `FIRMS_MAP_KEY` for NASA FIRMS active-fire detections

Tokens must remain in GitHub Actions Secrets. They must never be placed in frontend code, manifests, commits or issue text.

## National geography explorer

The integrated geography workspace contains 12 modules spanning terrain, desertification, rivers, water, land cover, geology, elevation, the Caspian coast, climate, geographic change, temperature and Darvaza Watch. The interface exposes 16 map/layer entries across these modules.

The catalogue records providers, spatial resolution, temporal coverage, licensing and limitations. A module is only described as available or partial according to its actual published source; catalogue metadata alone is not proof that a raster has been independently validated.

## Verification and deployment

GitHub Actions validates JavaScript syntax, geography catalogue contracts and regression tests. The website verification workflow also runs browser smoke checks, repeated responsive-layout checks, repeated live GitHub Pages checks, and multi-persona geography-layer reviews. The Pages deployment workflow publishes the static site from `main`.

## Scientific safeguards

- Landsat and MODIS land-surface temperature are not flame temperature.
- Sentinel-2 MSI has no thermal infrared band.
- FIRMS active-fire detections are point detections, not thermal rasters.
- Sentinel-1 backscatter is not a temperature measurement.
- Candidate segmentation masks are not verified crater outlines.
- A single-scene index or raster does not establish long-term environmental change.
- Sensor resolution, acquisition time, clouds, shadows, mixed pixels, georegistration and source coverage affect interpretation.
- Every comparison must disclose its dates, source, processing method and validation status.
