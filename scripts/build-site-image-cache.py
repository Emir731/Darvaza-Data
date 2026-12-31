#!/usr/bin/env python3
"""Mirror visible Darvaza Watch analysis previews to same-origin Pages assets."""
from __future__ import annotations
import concurrent.futures
import hashlib
import json
import mimetypes
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(".")
MANIFEST = ROOT / "manifest-live.json"
LOCAL_MANIFEST = ROOT / "manifest.json"
ASSET_DIR = ROOT / "site-assets"
HF_BASE = "https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/"
CRATER_PHOTO_URL = "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Darvaza_Gas_Crater_%2842435082502%29.jpg/1280px-Darvaza_Gas_Crater_%2842435082502%29.jpg"

def absolute(href):
    value = str(href or "").strip()
    if value.startswith(("https://", "http://")):
        return value
    path = value.lstrip("/")
    # The pipeline's co-registered change previews are stored in the canonical
    # change folder, while older manifest entries contain only the PNG basename.
    if "/" not in path and path.endswith(".png") and (
        "_ndvi_" in path or any(f"_{index}_" in path for index in ("ndmi", "mndwi", "lst"))
    ):
        path = "assets/landsat-processing/change/" + path
    return urllib.parse.urljoin(HF_BASE, path)

def ext_for(url, content_type=""):
    ext = Path(urllib.parse.urlparse(url).path).suffix.lower()
    if ext in {".png", ".jpg", ".jpeg", ".webp", ".gif"}:
        return ".jpg" if ext == ".jpeg" else ext
    guessed = mimetypes.guess_extension(content_type.split(";")[0].strip())
    return guessed if guessed in {".png", ".jpg", ".webp", ".gif"} else ".png"

def local_path(url, ext=None):
    suffix = ext or ext_for(url)
    basename = Path(urllib.parse.urlparse(url).path).name
    if not basename.lower().endswith(suffix):
        basename = basename.rsplit(".", 1)[0] + suffix if "." in basename else basename + suffix
    return "./site-assets/" + hashlib.sha256(url.encode()).hexdigest()[:24] + "-" + basename

def download(job):
    url, fixed, optional = job
    candidates = [url]
    match = re.search(r"/assets/landsat-processing/change/([^/]+)$", urllib.parse.urlparse(url).path)
    if match:
        filename = match.group(1)
        date_match = re.match(r"(\d{4})-(\d{2})-\d{2}_", filename)
        if date_match:
            year, month = date_match.groups()
            candidates.append(urllib.parse.urljoin(
                HF_BASE,
                f"satellites/landsat/{year}/{month}/landsat-processing/change/{filename}"
            ))
    errors = []
    for candidate in candidates:
        for attempt in range(5):
            try:
                req = urllib.request.Request(candidate, headers={"User-Agent": "Darvaza-Watch-Pages/1.0"})
                with urllib.request.urlopen(req, timeout=75) as response:
                    kind = response.headers.get("Content-Type", "")
                    data = response.read()
                if not kind.lower().startswith("image/") or len(data) < 128:
                    raise RuntimeError(f"invalid image response: {kind}, {len(data)} bytes")
                name = fixed or local_path(url, ext_for(url, kind))
                dest = ROOT / name.removeprefix("./")
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(data)
                return url, name
            except urllib.error.HTTPError as exc:
                errors.append(f"{candidate}: HTTP {exc.code}")
                if exc.code == 404:
                    break
                if attempt < 4:
                    retry_after = exc.headers.get("Retry-After") if exc.headers else None
                    try:
                        delay = min(90, max(2 ** (attempt + 1), int(retry_after))) if retry_after else min(90, 2 ** (attempt + 1))
                    except (TypeError, ValueError):
                        delay = min(90, 2 ** (attempt + 1))
                    time.sleep(delay)
            except Exception as exc:
                errors.append(f"{candidate}: {exc}")
                if attempt < 4:
                    time.sleep(min(60, 2 ** (attempt + 1)))
    # Optional change-pair previews must not block publication when the CDN
    # rate-limits them; keep the canonical remote href as the fallback.
    if optional and all(("HTTP 404" in error or "HTTP 429" in error or "HTTP 5" in error) for error in errors):
        return url, None
    raise RuntimeError(f"image mirror failed for {url}: {'; '.join(errors[-4:])}")

def main():
    if not MANIFEST.exists():
        raise SystemExit("manifest-live.json is missing")
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    local_manifest = json.loads(LOCAL_MANIFEST.read_text(encoding="utf-8")) if LOCAL_MANIFEST.is_file() else None
    observations = manifest.get("observations")
    if not isinstance(observations, list):
        raise SystemExit("manifest has no observations array")

    requested = {}
    optional_urls = set()
    required_urls = set()
    def collect(href, fixed=None, optional=False):
        if not isinstance(href, str) or not href.strip():
            return
        url = absolute(href)
        if urllib.parse.urlparse(url).scheme not in {"http", "https"}:
            raise RuntimeError(f"unsupported image URL: {href}")
        if url not in requested or (requested[url] is None and fixed is not None):
            requested[url] = fixed
        # A URL used by any required gallery/thermal asset must never become
        # optional merely because a comparison card references the same image.
        if optional:
            if url not in required_urls:
                optional_urls.add(url)
        else:
            required_urls.add(url)
            optional_urls.discard(url)

    processed = [
        o for o in observations
        if o.get("processed_at")
        and not str(o.get("processing_version", "")).startswith(("catalogue-discovery/", "firms-discovery/"))
        and any(isinstance(a, dict) and a.get("role") == "preview" for a in o.get("assets") or [])
    ]
    processed.sort(key=lambda o: str(o.get("acquired_at", "")), reverse=True)
    displayed = {id(o) for o in processed[:20]}
    for o in observations:
        if id(o) in displayed:
            for a in o.get("assets") or []:
                if isinstance(a, dict) and a.get("role") == "preview":
                    collect(a.get("href"))

    thermal = [o for o in observations if o.get("processed_at") and str(o.get("processing_version", "")).startswith("landsat-environmental/")]
    thermal.sort(key=lambda o: str(o.get("acquired_at", "")), reverse=True)
    for o in thermal[:3]:
        for a in o.get("assets") or []:
            if isinstance(a, dict) and a.get("role") == "preview" and ("lst" in str(a.get("id", "")).lower() or "temperature" in str(a.get("title", "")).lower()):
                collect(a.get("href"))

    pairs = manifest.get("change_products") or manifest.get("before_after_pairs") or []
    # Mirror the newest three pairs per product plus the requested MNDWI pair.
    # Older published products remain in the manifest and continue to use their
    # canonical Hugging Face URLs; they are not removed or replaced.
    required_id = "2026-09-24_2026-10-26_mndwi"
    selected_pairs = []
    counts = {}
    required_pair = next((pair for pair in pairs if pair.get("id") == required_id), None)
    if required_pair:
        selected_pairs.append(required_pair)
    for pair in sorted(pairs, key=lambda item: str(item.get("after_date", "")), reverse=True):
        product = str(pair.get("product", "")).lower()
        if counts.get(product, 0) >= 3:
            continue
        counts[product] = counts.get(product, 0) + 1
        if pair not in selected_pairs:
            selected_pairs.append(pair)
    for pair in selected_pairs:
        assets = pair.get("assets") or {}
        for key in ("preview", "before_preview", "after_preview", "delta_preview"):
            collect(assets.get(key), optional=True)
        layers = pair.get("layer_previews") or assets.get("layer_previews") or {}
        for key in ("before", "after", "delta"):
            collect(layers.get(key), optional=True)

    # The repository snapshot is also used to restore validated directional
    # summaries absent from the live HF manifest. Mirror those exact-ID previews
    # too, otherwise the default comparison can silently point back to HF CDN.
    local_pairs = []
    if isinstance(local_manifest, dict):
        local_pairs = local_manifest.get("change_products") or local_manifest.get("before_after_pairs") or []
        for pair in local_pairs:
            sectors = ((pair.get("spatial_change_summary") or {}).get("sectors") or {})
            if not all(name in sectors for name in ("north", "east", "south", "west")):
                continue
            assets = pair.get("assets") or {}
            for key in ("preview", "before_preview", "after_preview", "delta_preview"):
                collect(assets.get(key), optional=True)
            layers = pair.get("layer_previews") or assets.get("layer_previews") or {}
            for key in ("before", "after", "delta"):
                collect(layers.get(key), optional=True)

    segmentation = (manifest.get("time_series") or {}).get("crater_segmentation") or {}
    candidates = segmentation.get("candidate_scenes") or []
    if candidates:
        candidates.sort(key=lambda o: str(o.get("acquired_at", "")), reverse=True)
        # Candidate scenes also appear in the 20-card raster gallery, not only
        # in the latest-scene validation panel. Mirror every candidate PNG so
        # gallery cards never fall back to external CDN requests.
        for scene in candidates:
            for a in scene.get("assets") or []:
                if isinstance(a, dict) and str(a.get("href", "")).lower().endswith(".png"):
                    collect(a.get("href"))

    requested[CRATER_PHOTO_URL] = "./site-assets/darvaza-crater-reference.jpg"
    ASSET_DIR.mkdir(parents=True, exist_ok=True)
    results = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        futures = [pool.submit(download, (url, fixed, url in optional_urls)) for url, fixed in requested.items()]
        for future in concurrent.futures.as_completed(futures):
            url, name = future.result()
            results[url] = name

    def localize(href):
        if not isinstance(href, str) or not href:
            return href
        return results.get(absolute(href), href)

    for o in observations:
        if id(o) in displayed:
            for a in o.get("assets") or []:
                if isinstance(a, dict) and a.get("role") == "preview":
                    a["href"] = localize(a.get("href"))
    for o in thermal[:3]:
        for a in o.get("assets") or []:
            if isinstance(a, dict) and a.get("role") == "preview" and ("lst" in str(a.get("id", "")).lower() or "temperature" in str(a.get("title", "")).lower()):
                a["href"] = localize(a.get("href"))
    for pair in pairs:
        assets = pair.get("assets") or {}
        for key in ("preview", "before_preview", "after_preview", "delta_preview"):
            if key in assets:
                assets[key] = localize(assets[key])
        layers = pair.get("layer_previews") or assets.get("layer_previews") or {}
        for key in ("before", "after", "delta"):
            if key in layers:
                layers[key] = localize(layers[key])
    if candidates:
        for scene in candidates:
            for a in scene.get("assets") or []:
                if isinstance(a, dict) and str(a.get("href", "")).lower().endswith(".png"):
                    a["href"] = localize(a.get("href"))

    if isinstance(local_manifest, dict):
        for pair in local_pairs:
            assets = pair.get("assets") or {}
            for key in ("preview", "before_preview", "after_preview", "delta_preview"):
                if key in assets:
                    assets[key] = localize(assets[key])
            layers = pair.get("layer_previews") or assets.get("layer_previews") or {}
            for key in ("before", "after", "delta"):
                if key in layers:
                    layers[key] = localize(layers[key])
        LOCAL_MANIFEST.write_text(json.dumps(local_manifest, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    size = sum(p.stat().st_size for p in ASSET_DIR.iterdir() if p.is_file())
    print(f"Same-origin image cache ready: {len(results)} images · {size:,} bytes · {len(pairs)} live pairs · {len(local_pairs)} local fallback pairs")

if __name__ == "__main__":
    main()
