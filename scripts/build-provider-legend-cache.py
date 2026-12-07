#!/usr/bin/env python3
"""Fetch source-native map legends into same-origin GitHub Pages assets.

Browser-side cross-origin metadata/image requests are unreliable on some clients.
This build step resolves each provider's own legend before deployment and publishes
the original legend image/symbols unchanged under site-assets/provider-legends/.
"""
from __future__ import annotations
import base64
import json
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(".")
CATALOG = ROOT / "geography/catalog.json"
OUT = ROOT / "site-assets/provider-legends"
INDEX = ROOT / "site-assets/provider-legends.json"
REQUIRED = {"temperature", "climate", "water-groundwater-resources"}
UA = "Darvaza-Watch-Provider-Legend-Cache/1.0"

def get(url: str, accept: str = "*/*") -> tuple[bytes, str]:
    last = None
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": accept})
            with urllib.request.urlopen(req, timeout=35) as response:
                return response.read(), response.headers.get("Content-Type", "")
        except Exception as exc:
            last = exc
            if attempt < 3:
                time.sleep(2 ** attempt)
    raise RuntimeError(f"GET failed: {url}: {last}")

def is_image(data: bytes, content_type: str) -> bool:
    kind = content_type.lower()
    return data.startswith((b"\x89PNG\r\n\x1a\n", b"\xff\xd8\xff", b"GIF8")) or (
        "svg" in kind and b"<svg" in data[:2048].lower()
    )

def save_image(layer_id: str, suffix: str, data: bytes, content_type: str) -> str:
    if not is_image(data, content_type):
        raise RuntimeError(f"{layer_id}: provider legend is not a valid image ({content_type}, {len(data)} bytes)")
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / f"{layer_id}{suffix}"
    path.write_bytes(data)
    return "./site-assets/provider-legends/" + path.name

def iter_records(catalog: dict):
    for module in catalog.get("modules", []):
        if module.get("type") in {"wms", "arcgis-export"}:
            yield module
        for record in module.get("additional_layers", []):
            if record.get("type") in {"wms", "arcgis-export"}:
                yield record

def wms_legend(record: dict) -> dict:
    base = record["url"]
    params = {"SERVICE": "WMS", "REQUEST": "GetCapabilities", "VERSION": record.get("version", "1.3.0")}
    caps_url = base + ("&" if "?" in base else "?") + urllib.parse.urlencode(params)
    payload, _ = get(caps_url, "application/xml,text/xml,*/*")
    root = ET.fromstring(payload)
    target = None
    for node in root.iter():
        if node.tag.rsplit("}", 1)[-1] != "Layer":
            continue
        name = next((child.text for child in list(node) if child.tag.rsplit("}", 1)[-1] == "Name"), None)
        if name == record.get("layers"):
            target = node
            break
    legend_url = None
    if target is not None:
        for style in list(target):
            if style.tag.rsplit("}", 1)[-1] != "Style":
                continue
            for legend in style.iter():
                if legend.tag.rsplit("}", 1)[-1] != "LegendURL":
                    continue
                for resource in legend.iter():
                    if resource.tag.rsplit("}", 1)[-1] == "OnlineResource":
                        legend_url = next((value for key, value in resource.attrib.items() if key.rsplit("}", 1)[-1] == "href"), None)
                        if legend_url:
                            break
                if legend_url:
                    break
            if legend_url:
                break
    if legend_url:
        legend_url = urllib.parse.urljoin(base, legend_url)
        data, kind = get(legend_url, "image/png,image/svg+xml,*/*")
        suffix = ".svg" if "svg" in kind.lower() or legend_url.lower().endswith(".svg") else ".png"
        return {"type": "wms", "image": save_image(record["id"], suffix, data, kind), "source_url": legend_url, "label": "NASA GIBS provider colour scale"}
    # GIBS also supports GetLegendGraphic; use this only when capabilities omitted LegendURL.
    query = urllib.parse.urlencode({
        "SERVICE": "WMS", "VERSION": "1.1.1", "REQUEST": "GetLegendGraphic",
        "LAYER": record["layers"], "FORMAT": "image/png", "STYLE": "default"
    })
    fallback = base + ("&" if "?" in base else "?") + query
    data, kind = get(fallback, "image/png,*/*")
    return {"type": "wms", "image": save_image(record["id"], ".png", data, kind), "source_url": fallback, "label": "NASA GIBS provider colour scale"}

def arcgis_legend(record: dict) -> dict:
    base = record["url"].rstrip("/")
    url = base + "/legend?f=pjson"
    raw, _ = get(url, "application/json")
    payload = json.loads(raw)
    if payload.get("error"):
        raise RuntimeError(f"{record['id']}: ArcGIS error: {payload['error']}")
    layer = next((item for item in payload.get("layers", []) if str(item.get("layerId")) == str(record.get("layers"))), None)
    if not layer or not layer.get("legend"):
        raise RuntimeError(f"{record['id']}: ArcGIS layer {record.get('layers')} has no published class legend")
    entries = []
    for index, item in enumerate(layer["legend"]):
        encoded = item.get("imageData")
        if not encoded:
            continue
        data = base64.b64decode(encoded)
        kind = item.get("contentType", "image/png")
        suffix = ".svg" if "svg" in kind else ".png"
        image = save_image(f"{record['id']}-{index+1}", suffix, data, kind)
        entries.append({"label": item.get("label") or ", ".join(item.get("values", [])) or "Map class", "image": image})
    if not entries:
        raise RuntimeError(f"{record['id']}: ArcGIS legend has no image symbols")
    return {"type": "arcgis", "entries": entries, "source_url": url}

def main():
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    records = {record["id"]: record for record in iter_records(catalog) if record.get("id")}
    missing = REQUIRED - records.keys()
    if missing:
        raise SystemExit("Required legend records missing from catalog: " + ", ".join(sorted(missing)))
    results = {}
    failures = {}
    for layer_id, record in records.items():
        try:
            results[layer_id] = wms_legend(record) if record["type"] == "wms" else arcgis_legend(record)
            print(f"OK {layer_id}: source-native legend cached")
        except Exception as exc:
            failures[layer_id] = str(exc)
            print(f"UNAVAILABLE {layer_id}: {exc}")
    required_failures = REQUIRED & failures.keys()
    if required_failures:
        raise SystemExit("Required provider legends could not be cached: " + json.dumps({key: failures[key] for key in sorted(required_failures)}))
    OUT.mkdir(parents=True, exist_ok=True)
    INDEX.parent.mkdir(parents=True, exist_ok=True)
    INDEX.write_text(json.dumps({"schema_version":"1.0.0","legends":results,"unavailable":failures}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Published {len(results)} provider legends; {len(failures)} optional legends unavailable")

if __name__ == "__main__":
    main()
