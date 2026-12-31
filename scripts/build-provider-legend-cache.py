#!/usr/bin/env python3
"""Build a complete, source-verified legend bundle for the 12-module explorer.

Provider-native WMS/ArcGIS legends are downloaded once during publication.
Layers styled by this application receive an explicitly labelled application
style key. Sources without a defensible fixed key receive a notice, never guessed
colour classes.
"""
from __future__ import annotations

import argparse
import base64
import io
import json
import hashlib
import re
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

UA = "Darvaza-Watch-Legend-Archive/3.1"
LEGEND_BUILDER_VERSION = "3.1"
JRC_IMAGE_SERVER = "https://di-jrcglobaldata.img.arcgis.com/arcgis/rest/services/Water_Occurrence/ImageServer"
HF_DATASET = "https://huggingface.co/datasets/drake31/darvaza-watch-data"
ESA_WORLDCOVER_SOURCE = "https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/docs/WorldCover_PUM_V2.0.pdf"

ESA_CLASSES = [
    {"value": 10, "label": "Tree cover", "color": "#006400"},
    {"value": 20, "label": "Shrubland", "color": "#ffbb22"},
    {"value": 30, "label": "Grassland", "color": "#ffff4c"},
    {"value": 40, "label": "Cropland", "color": "#f096ff"},
    {"value": 50, "label": "Built-up", "color": "#fa0000"},
    {"value": 60, "label": "Bare / sparse vegetation", "color": "#b4b4b4"},
    {"value": 70, "label": "Snow and ice", "color": "#f0f0f0"},
    {"value": 80, "label": "Permanent water bodies", "color": "#0064c8"},
    {"value": 90, "label": "Herbaceous wetland", "color": "#0096a0"},
    {"value": 95, "label": "Mangroves", "color": "#00cf75"},
    {"value": 100, "label": "Moss and lichen", "color": "#fae6a0"},
]

APP_STYLES = {
    "rivers": {
        "description": "Symbols used by the application for the downloaded OSM/HydroRIVERS features.",
        "entries": [
            {"label": "River, canal or stream", "color": "#176f9d", "shape": "line"},
            {"label": "Water body or reservoir fill", "color": "#54b5d7", "shape": "area"},
            {"label": "Water body or reservoir outline", "color": "#247fa8", "shape": "line"},
        ],
        "source_url": "https://www.openstreetmap.org/copyright",
    },
    "geology": {
        "description": "Symbol used by the application for GEM Global Active Faults features.",
        "entries": [
            {"label": "Mapped fault trace", "color": "#d96858", "shape": "dashed-line"},
        ],
        "source_url": "https://github.com/GEMScienceTools/gem-global-active-faults",
    },
    "darvaza": {
        "description": "Symbol used by the application for georeferenced observations in the published manifest.",
        "entries": [
            {"label": "Published observation point or footprint", "color": "#d9a441", "shape": "point"},
        ],
        "source_url": "https://huggingface.co/datasets/drake31/darvaza-watch-data",
    },
}

NO_FIXED_LEGEND = {
    "geology-lithology": {
        "message": "Macrostrat Carto is a multiscale compiled geological tile mosaic. Its unit colours and classes vary by source map, location and zoom; the tile endpoint publishes no single nationwide class key. No colour-to-rock interpretation is provided.",
        "source_url": "https://macrostrat.org/docs/data-services",
    },
}

def request_bytes(url: str, accept: str = "*/*") -> tuple[bytes, str]:
    last_error = None
    for attempt in range(4):
        try:
            request = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": accept})
            with urllib.request.urlopen(request, timeout=35) as response:
                return response.read(), response.headers.get("Content-Type", "")
        except Exception as exc:
            last_error = exc
            if attempt < 3:
                time.sleep(2 ** attempt)
    raise RuntimeError(f"Provider request failed after retries: {url}: {last_error}")

def is_image(data: bytes, content_type: str) -> bool:
    return (
        data.startswith(b"\x89PNG\r\n\x1a\n")
        or data.startswith(b"\xff\xd8\xff")
        or data.startswith(b"GIF8")
        or ("svg" in content_type.lower() and b"<svg" in data[:4096].lower())
    )

def local_asset_path(path: Path, root: Path) -> str:
    return path.resolve().relative_to(root.resolve()).as_posix()

def save_provider_image(layer_id: str, data: bytes, content_type: str, output: Path, root: Path) -> str:
    if not is_image(data, content_type):
        raise RuntimeError(f"{layer_id}: provider response is not an image ({content_type}, {len(data)} bytes)")
    suffix = ".svg" if "svg" in content_type.lower() else ".png"
    path = output / f"{layer_id}{suffix}"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    return local_asset_path(path, root)

def xml_local_name(tag: str) -> str:
    return tag.rsplit("}", 1)[-1]

def wms_provider_legend(record: dict, output: Path, root: Path) -> dict:
    base = record["url"]
    params = {
        "SERVICE": "WMS",
        "REQUEST": "GetCapabilities",
        "VERSION": record.get("version", "1.3.0"),
    }
    capabilities_url = base + ("&" if "?" in base else "?") + urllib.parse.urlencode(params)
    payload, _ = request_bytes(capabilities_url, "application/xml,text/xml,*/*")
    document = ET.fromstring(payload)
    target = None
    for node in document.iter():
        if xml_local_name(node.tag) != "Layer":
            continue
        name = next((child.text for child in list(node) if xml_local_name(child.tag) == "Name"), None)
        if name == record.get("layers"):
            target = node
            break
    legend_url = None
    if target is not None:
        for style in list(target):
            if xml_local_name(style.tag) != "Style":
                continue
            for legend in style.iter():
                if xml_local_name(legend.tag) != "LegendURL":
                    continue
                for resource in legend.iter():
                    if xml_local_name(resource.tag) == "OnlineResource":
                        legend_url = next(
                            (value for key, value in resource.attrib.items() if xml_local_name(key) == "href"),
                            None,
                        )
                        if legend_url:
                            break
                if legend_url:
                    break
            if legend_url:
                break
    if legend_url:
        legend_url = urllib.parse.urljoin(base, legend_url)
    else:
        query = urllib.parse.urlencode({
            "SERVICE": "WMS",
            "VERSION": "1.1.1",
            "REQUEST": "GetLegendGraphic",
            "LAYER": record["layers"],
            "FORMAT": "image/png",
            "STYLE": "default",
        })
        legend_url = base + ("&" if "?" in base else "?") + query
    data, content_type = request_bytes(legend_url, "image/png,image/svg+xml,*/*")
    return {
        "type": "image",
        "image_path": save_provider_image(record["id"], data, content_type, output, root),
        "source_type": "provider_native",
        "source_url": legend_url,
        "label": "Provider-published WMS legend",
    }

def image_swatch_color(encoded: str) -> str:
    raw = base64.b64decode(encoded)
    image = Image.open(io.BytesIO(raw)).convert("RGBA")
    counts = {}
    for red, green, blue, alpha in image.getdata():
        if alpha > 0:
            color = (red, green, blue)
            counts[color] = counts.get(color, 0) + 1
    if not counts:
        raise RuntimeError("ArcGIS legend swatch contains no visible pixels")
    red, green, blue = max(counts.items(), key=lambda item: item[1])[0]
    return f"#{red:02x}{green:02x}{blue:02x}"

def numeric_class(item: dict, fallback: int) -> tuple[float, str]:
    candidates = item.get("values") or []
    if not isinstance(candidates, list):
        candidates = [candidates]
    candidates = candidates + [item.get("label", "")]
    for candidate in candidates:
        match = re.search(r"-?\d+(?:\.\d+)?", str(candidate))
        if match:
            return float(match.group(0)), str(candidate)
    return float(fallback), str(item.get("label") or fallback)

def build_jrc_occurrence_ramp(items: list[dict], output: Path, root: Path) -> dict:
    classes = []
    for index, item in enumerate(items):
        encoded = item.get("imageData")
        if not encoded:
            continue
        value, label = numeric_class(item, index)
        classes.append((value, image_swatch_color(encoded), label))
    classes.sort(key=lambda row: row[0])
    if len(classes) < 90:
        raise RuntimeError(f"JRC occurrence legend expected at least 90 provider classes; received {len(classes)}")
    width, height = 720, 92
    image = Image.new("RGB", (width, height), "white")
    draw = ImageDraw.Draw(image)
    left, top, bar_width, bar_height = 18, 12, width - 36, 34
    for index, (_, color, _) in enumerate(classes):
        x0 = left + round(index * bar_width / len(classes))
        x1 = left + round((index + 1) * bar_width / len(classes))
        draw.rectangle((x0, top, max(x0, x1 - 1), top + bar_height), fill=color)
    draw.rectangle((left, top, left + bar_width, top + bar_height), outline="#343a40", width=1)
    try:
        font = ImageFont.truetype("DejaVuSans.ttf", 13)
    except OSError:
        font = ImageFont.load_default()
    min_value, max_value = classes[0][0], classes[-1][0]
    for value, anchor in ((min_value, "lm"), ((min_value + max_value) / 2, "mm"), (max_value, "rm")):
        x = left + (value - min_value) / (max_value - min_value or 1) * bar_width
        label = f"{value:g}%"
        draw.text((x, top + bar_height + 8), label, fill="#20252a", font=font, anchor=anchor)
    path = output / "jrc-surface-water-occurrence.png"
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, format="PNG", optimize=True)
    return {
        "type": "ramp",
        "image_path": local_asset_path(path, root),
        "source_type": "provider_native",
        "source_url": JRC_IMAGE_SERVER + "/legend?f=pjson",
        "label": "JRC Global Surface Water occurrence",
        "minimum": min_value,
        "maximum": max_value,
        "unit": "% of valid Landsat observations",
        "class_count": len(classes),
        "description": "Colour ramp sampled from the official JRC ImageServer legend classes; the map layer itself is the JRC 1984–2024 occurrence tile product.",
    }

def arcgis_provider_legend(url: str, layer_id: str | None, record_id: str, output: Path, root: Path) -> dict:
    endpoint = url.rstrip("/") + "/legend?f=pjson"
    payload_bytes, _ = request_bytes(endpoint, "application/json")
    payload = json.loads(payload_bytes)
    if payload.get("error"):
        raise RuntimeError(f"{record_id}: ArcGIS error: {payload['error']}")
    layer = next(
        (item for item in payload.get("layers", []) if layer_id is None or str(item.get("layerId")) == str(layer_id)),
        None,
    )
    if not layer:
        raise RuntimeError(f"{record_id}: ArcGIS legend has no matching layer {layer_id}")
    legend_items = layer.get("legend", [])
    if record_id in {"water", "water-occurrence-jrc", "caspian-coast", "caspian-water-occurrence-jrc"}:
        return build_jrc_occurrence_ramp(legend_items, output, root)
    entries = []
    for index, item in enumerate(legend_items):
        encoded = item.get("imageData")
        if not encoded:
            continue
        data = base64.b64decode(encoded)
        content_type = item.get("contentType", "image/png")
        image_path = save_provider_image(f"{record_id}-{index + 1}", data, content_type, output, root)
        entries.append({
            "label": item.get("label") or ", ".join(map(str, item.get("values", []))) or "Map class",
            "image_path": image_path,
        })
    if not entries:
        raise RuntimeError(f"{record_id}: ArcGIS did not publish image symbols for this layer")
    return {
        "type": "arcgis",
        "entries": entries,
        "source_type": "provider_native",
        "source_url": endpoint,
        "label": "Provider-published ArcGIS legend",
    }

def collect_records(catalog: dict) -> tuple[dict, dict]:
    records = {}
    module_layers = {}
    for module in catalog.get("modules", []):
        module_id = module.get("id")
        if not module_id:
            continue
        ids = []
        if module.get("type") == "dem":
            datasets = module.get("datasets", [])
            source_url = datasets[0].get("url") if datasets else None
            records[module_id] = {**module, "url": source_url, "parent_module_id": module_id}
            ids.append(module_id)
        elif module.get("url") and module.get("type") in {"wms", "tile", "arcgis-export", "geojson", "manifest"}:
            records[module_id] = {**module, "parent_module_id": module_id}
            ids.append(module_id)
        for extra in module.get("additional_layers", []):
            if extra.get("id") and extra.get("url"):
                records[extra["id"]] = {**extra, "parent_module_id": module_id}
                ids.append(extra["id"])
        module_layers[module_id] = ids
    return records, module_layers


def compute_source_fingerprint(records: dict) -> str:
    legend_config = [
        {"id": layer_id, "type": record.get("type"), "url": record.get("url"),
         "layers": record.get("layers"), "version": record.get("version")}
        for layer_id, record in sorted(records.items())
    ]
    payload = {
        "builder_version": LEGEND_BUILDER_VERSION,
        "records": legend_config,
        "esa_classes": ESA_CLASSES,
        "app_styles": APP_STYLES,
        "no_fixed_legend": NO_FIXED_LEGEND,
        "jrc_image_server": JRC_IMAGE_SERVER,
    }
    return hashlib.sha256(
        json.dumps(payload, sort_keys=True, ensure_ascii=False).encode("utf-8")
    ).hexdigest()

def build_legend(record: dict, output: Path, root: Path) -> dict:
    layer_id = record["id"]
    if layer_id in APP_STYLES:
        return {
            "type": "classes",
            "source_type": "application_style",
            "entries": APP_STYLES[layer_id]["entries"],
            "description": APP_STYLES[layer_id]["description"],
            "source_url": APP_STYLES[layer_id]["source_url"],
            "label": "Actual application feature symbols",
        }
    if layer_id in NO_FIXED_LEGEND:
        return {
            "type": "notice",
            "source_type": "no_fixed_provider_legend",
            **NO_FIXED_LEGEND[layer_id],
        }
    if layer_id == "land-cover":
        return {
            "type": "classes",
            "source_type": "official_product_class_key",
            "entries": ESA_CLASSES,
            "source_url": ESA_WORLDCOVER_SOURCE,
            "label": "ESA WorldCover 2021 v200 official class codes and palette",
            "note": "The colours and class codes are the official ESA WorldCover product palette. Class 0 is no data.",
        }
    if layer_id == "topography" and record.get("type") == "dem":
        return {
            "type": "notice",
            "source_type": "numeric_dem_rendered_scale",
            "message": "Numeric Copernicus DEM elevations are rendered by the application. The map colour ramp is an application display scale, not a separate provider-published class legend.",
            "source_url": record.get("url"),
        }
    if layer_id == "topography":
        tile_marker = "/tile/{z}/{y}/{x}"
        base = record["url"].split(tile_marker, 1)[0] if tile_marker in record["url"] else record["url"]
        return arcgis_provider_legend(base, None, layer_id, output, root)
    if record.get("type") == "wms":
        return wms_provider_legend(record, output, root)
    if record.get("type") == "arcgis-export":
        return arcgis_provider_legend(record["url"], str(record.get("layers", "")), layer_id, output, root)
    if record.get("type") == "tile" and layer_id in {
        "water", "water-occurrence-jrc", "caspian-coast", "caspian-water-occurrence-jrc"
    }:
        return arcgis_provider_legend(JRC_IMAGE_SERVER, None, layer_id, output, root)
    return {
        "type": "notice",
        "source_type": "no_published_fixed_legend",
        "message": "This source does not publish a separate, fixed class legend. No colour classes are inferred from the map image.",
        "source_url": record.get("url"),
    }

def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--catalog", type=Path, default=Path("geography/catalog.json"))
    parser.add_argument("--output-dir", type=Path, default=Path("geography/legends"))
    parser.add_argument("--fingerprint-only", action="store_true", help="Print the legend source fingerprint without contacting providers")
    args = parser.parse_args()
    catalog_path = args.catalog.resolve()
    root = catalog_path.parent.parent.resolve()
    output = args.output_dir.resolve()
    catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
    records, module_layers = collect_records(catalog)
    if args.fingerprint_only:
        print(compute_source_fingerprint(records))
        return 0
    expected_ids = {
        "topography", "desertification", "rivers", "water", "water-groundwater-resources",
        "water-occurrence-jrc", "land-cover", "geology", "geology-lithology",
        "caspian-coast", "caspian-water-occurrence-jrc", "climate",
        "change-detection", "temperature", "darvaza",
    }
    missing = expected_ids - records.keys()
    if missing:
        raise SystemExit("Expected map-layer records missing from catalogue: " + ", ".join(sorted(missing)))
    output.mkdir(parents=True, exist_ok=True)
    layers = {}
    failures = {}
    for layer_id, record in records.items():
        try:
            layers[layer_id] = {
                "module_id": record.get("parent_module_id", layer_id),
                "name": record.get("name", layer_id),
                "legend": build_legend(record, output, root),
            }
            print(f"OK {layer_id}: {layers[layer_id]['legend']['source_type']} / {layers[layer_id]['legend']['type']}")
        except Exception as exc:
            failures[layer_id] = str(exc)
            print(f"FAILED {layer_id}: {exc}")
    if failures:
        raise SystemExit("Legend bundle is incomplete; refusing to publish: " + json.dumps(failures, ensure_ascii=False))
    modules = {}
    for module in catalog.get("modules", []):
        module_id = module.get("id")
        if not module_id:
            continue
        modules[module_id] = {
            "name": module.get("name", module_id),
            "map_layer_ids": module_layers.get(module_id, []),
            "kind": "map_layers" if module_layers.get(module_id) else "interactive_tool",
        }
        if module_id == "elevation-3d":
            modules[module_id]["note"] = "Interactive terrain tool; not a separate checkbox map layer and has no categorical map legend."
    source_fingerprint = compute_source_fingerprint(records)
    manifest = {
        "schema_version": "3.0.0",
        "builder_version": LEGEND_BUILDER_VERSION,
        "source_fingerprint": source_fingerprint,
        "generated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "dataset": "drake31/darvaza-watch-data",
        "module_count": len(modules),
        "map_layer_count": len(layers),
        "modules": modules,
        "layers": layers,
    }
    manifest_path = output / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Complete legend archive: {len(modules)} modules · {len(layers)} map layers · {manifest_path}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
