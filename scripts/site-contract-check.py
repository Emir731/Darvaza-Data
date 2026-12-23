#!/usr/bin/env python3
import json
import urllib.request
import urllib.error
import socket
import time
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path

class Audit(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids=[]
        self.assets=[]
        self.explorer=False
        self.map=False
    def handle_starttag(self, tag, attrs):
        attrs=dict(attrs)
        if attrs.get("id"):
            self.ids.append(attrs["id"])
        self.explorer |= attrs.get("id")=="country-explorer"
        self.map |= attrs.get("id")=="country-map"
        if tag=="script" and attrs.get("src","").startswith("./"):
            self.assets.append(attrs["src"].split("?",1)[0][2:])
        if tag=="link" and attrs.get("rel")=="stylesheet" and attrs.get("href","").startswith("./"):
            self.assets.append(attrs["href"].split("?",1)[0][2:])

parser=Audit()
parser.feed(Path("index.html").read_text(encoding="utf-8"))
duplicates=sorted({item for item in parser.ids if parser.ids.count(item)>1})
assert not duplicates, f"Duplicate HTML IDs: {duplicates}"
assert parser.explorer and parser.map, "National explorer section/map missing"
missing=[asset for asset in parser.assets if not Path(asset).is_file()]
assert not missing, f"Missing local assets: {missing}"

catalog=json.loads(Path("geography/catalog.json").read_text(encoding="utf-8"))
assert catalog.get("schema_version")=="1.0.0"
modules=catalog.get("modules",[])
assert len(modules)==12, f"Expected 12 modules, found {len(modules)}"
ids=[module["id"] for module in modules]
assert len(ids)==len(set(ids)), "Duplicate module IDs"
by_id={module["id"]:module for module in modules}
assert by_id["land-cover"].get("type")=="wms"
assert by_id["land-cover"].get("layers")=="esa-worldcover-map-10m-2021-v2_map"
assert by_id["desertification"].get("layers")=="MODIS_Terra_NDVI_8Day"
assert by_id["temperature"].get("layers")=="MODIS_Terra_L3_Land_Surface_Temp_Daily_Day"
assert by_id["water"].get("type")=="tile"
assert "water-world/tiles2024/occurrence/" in by_id["water"].get("url","")
fallback=next(layer for layer in by_id["water"].get("additional_layers",[]) if layer["id"]=="water-occurrence-jrc")
assert fallback.get("type")=="tile" and "water-world/tiles2024/occurrence/" in fallback.get("url","")
assert by_id["rivers"].get("type")=="geojson"
assert by_id["rivers"].get("asset_path")=="geography/assets/turkmenistan-waterways.geojson"
assert by_id["rivers"].get("url","").startswith("https://huggingface.co/datasets/")
print("PASS: HTML assets, unique IDs, 12 geography modules and data-source contracts.")

services=[
 ("https://titiler.terrascope.be/wms",{"esa-worldcover-map-10m-2021-v2_map"}),
 ("https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi",{"MODIS_Terra_NDVI_8Day","MODIS_Terra_L3_Land_Surface_Temp_Daily_Day"}),
]
for endpoint,expected in services:
    url=endpoint+"?service=WMS&request=GetCapabilities&version=1.3.0"
    request=urllib.request.Request(url,headers={"User-Agent":"DarvazaWatch/1.0"})
    xml=None
    last_error=None
    for attempt in range(1,4):
        try:
            with urllib.request.urlopen(request,timeout=15) as response:
                xml=response.read()
            break
        except (urllib.error.URLError, TimeoutError, socket.timeout, OSError) as error:
            last_error=error
            if attempt < 3:
                time.sleep(attempt * 2)
    if xml is None:
        # A temporary upstream outage must not invalidate local source contracts.
        # Report it explicitly; a successful response with missing layers remains fatal.
        print(f"WARN: {endpoint} capabilities unavailable after 3 attempts: {last_error}")
        continue
    root=ET.fromstring(xml)
    names={(node.text or "").strip() for node in root.iter() if node.tag.rsplit("}",1)[-1]=="Name"}
    missing=expected-names
    assert not missing, f"{endpoint}: missing WMS layers {sorted(missing)}"
    print(f"PASS: {endpoint} advertises {len(expected)} requested layer(s).")
