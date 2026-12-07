#!/usr/bin/env python3
"""Discover and cache provider-native map legends for supported map sources.

WMS/ArcGIS legends are copied from provider endpoints. Unsupported raster/vector
services are explicitly recorded as unavailable rather than assigned guessed keys.
"""
from __future__ import annotations
import base64, json, time, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path
ROOT=Path("."); CATALOG=ROOT/"geography/catalog.json"
OUT=ROOT/"site-assets/provider-legends"; INDEX=ROOT/"site-assets/provider-legends.json"
REQUIRED={"temperature","climate","water-groundwater-resources"}
UA="Darvaza-Watch-Provider-Legend-Cache/2.0"
JRC_IMAGE_SERVER="https://di-jrcglobaldata.img.arcgis.com/arcgis/rest/services/Water_Occurrence/ImageServer"

def get(url, accept="*/*"):
    last=None
    for attempt in range(4):
        try:
            req=urllib.request.Request(url,headers={"User-Agent":UA,"Accept":accept})
            with urllib.request.urlopen(req,timeout=35) as response:
                return response.read(),response.headers.get("Content-Type","")
        except Exception as exc:
            last=exc
            if attempt<3: time.sleep(2**attempt)
    raise RuntimeError(f"GET failed: {url}: {last}")

def is_image(data,kind):
    return data.startswith((b"\x89PNG\r\n\x1a\n",b"\xff\xd8\xff",b"GIF8")) or ("svg" in kind.lower() and b"<svg" in data[:2048].lower())

def save_image(layer_id,suffix,data,kind):
    if not is_image(data,kind): raise RuntimeError(f"{layer_id}: provider legend is not a valid image ({kind}, {len(data)} bytes)")
    OUT.mkdir(parents=True,exist_ok=True); path=OUT/f"{layer_id}{suffix}"; path.write_bytes(data)
    return "./site-assets/provider-legends/"+path.name

def iter_records(catalog):
    for module in catalog.get("modules",[]):
        if module.get("id") and module.get("url"): yield module
        for record in module.get("additional_layers",[]):
            if record.get("id") and record.get("url"): yield record

def wms_legend(record):
    base=record["url"]; params={"SERVICE":"WMS","REQUEST":"GetCapabilities","VERSION":record.get("version","1.3.0")}
    caps=base+("&" if "?" in base else "?")+urllib.parse.urlencode(params)
    payload,_=get(caps,"application/xml,text/xml,*/*"); root=ET.fromstring(payload); target=None
    for node in root.iter():
        if node.tag.rsplit("}",1)[-1]!="Layer": continue
        name=next((child.text for child in list(node) if child.tag.rsplit("}",1)[-1]=="Name"),None)
        if name==record.get("layers"): target=node; break
    legend_url=None
    if target is not None:
        for style in list(target):
            if style.tag.rsplit("}",1)[-1]!="Style": continue
            for legend in style.iter():
                if legend.tag.rsplit("}",1)[-1]!="LegendURL": continue
                for resource in legend.iter():
                    if resource.tag.rsplit("}",1)[-1]=="OnlineResource":
                        legend_url=next((v for k,v in resource.attrib.items() if k.rsplit("}",1)[-1]=="href"),None)
                        if legend_url: break
                if legend_url: break
            if legend_url: break
    if legend_url:
        legend_url=urllib.parse.urljoin(base,legend_url); data,kind=get(legend_url,"image/png,image/svg+xml,*/*")
        suffix=".svg" if "svg" in kind.lower() or legend_url.lower().endswith(".svg") else ".png"
        return {"type":"wms","image":save_image(record["id"],suffix,data,kind),"source_url":legend_url,"label":"Provider-published WMS legend"}
    query=urllib.parse.urlencode({"SERVICE":"WMS","VERSION":"1.1.1","REQUEST":"GetLegendGraphic","LAYER":record["layers"],"FORMAT":"image/png","STYLE":"default"})
    fallback=base+("&" if "?" in base else "?")+query
    data,kind=get(fallback,"image/png,*/*")
    return {"type":"wms","image":save_image(record["id"],".png",data,kind),"source_url":fallback,"label":"Provider-published WMS legend"}

def arcgis_legend_url(url,layer_id,record_id):
    endpoint=url.rstrip("/")+"/legend?f=pjson"; raw,_=get(endpoint,"application/json"); payload=json.loads(raw)
    if payload.get("error"): raise RuntimeError(f"{record_id}: ArcGIS error: {payload['error']}")
    layer=next((x for x in payload.get("layers",[]) if layer_id is None or str(x.get("layerId"))==str(layer_id)),None)
    if not layer: raise RuntimeError(f"{record_id}: ArcGIS legend has no matching layer {layer_id}")
    entries=[]
    for index,item in enumerate(layer.get("legend",[])):
        encoded=item.get("imageData")
        if not encoded: continue
        data=base64.b64decode(encoded); kind=item.get("contentType","image/png")
        image=save_image(f"{record_id}-{index+1}",".svg" if "svg" in kind else ".png",data,kind)
        entries.append({"label":item.get("label") or ", ".join(item.get("values",[])) or "Map class","image":image})
    if not entries: raise RuntimeError(f"{record_id}: ArcGIS service did not publish image symbols for this layer")
    return {"type":"arcgis","entries":entries,"source_url":endpoint,"label":"Provider-published ArcGIS legend"}

def arcgis_record_legend(record):
    if record.get("type")=="arcgis-export": return arcgis_legend_url(record["url"],str(record.get("layers","")),record["id"])
    marker="/tile/{z}/{y}/{x}"
    if marker not in record["url"]: raise RuntimeError("ArcGIS tile source has no discoverable MapServer legend endpoint")
    return arcgis_legend_url(record["url"].split(marker,1)[0],None,record["id"])

def main():
    catalog=json.loads(CATALOG.read_text(encoding="utf-8")); records={x["id"]:x for x in iter_records(catalog)}
    missing=REQUIRED-records.keys()
    if missing: raise SystemExit("Required legend records missing: "+", ".join(sorted(missing)))
    results={}; failures={}
    for layer_id,record in records.items():
        try:
            if record.get("type")=="wms": results[layer_id]=wms_legend(record)
            elif record.get("type")=="arcgis-export" or layer_id=="topography": results[layer_id]=arcgis_record_legend(record)
            elif layer_id in {"water","water-occurrence-jrc","caspian-coast","caspian-water-occurrence-jrc"}:
                results[layer_id]=arcgis_legend_url(JRC_IMAGE_SERVER,None,layer_id)
            elif layer_id=="geology-lithology":
                failures[layer_id]="Macrostrat Carto is a multiscale raster/vector mosaic; unit colours and classes vary by viewport and zoom. A fixed national legend would be misleading. Feature-level identify is required."
            elif record.get("type") in {"geojson","manifest"}:
                failures[layer_id]="This layer is styled from its actual source features in the application; the provider does not publish a separate map-service legend endpoint."
            elif record.get("type")=="tile":
                failures[layer_id]="The tile endpoint does not expose a discoverable provider legend endpoint."
            else: failures[layer_id]="No supported provider legend adapter exists for this source type."
        except Exception as exc:
            failures[layer_id]=str(exc); print(f"UNAVAILABLE {layer_id}: {exc}")
        if layer_id in results: print(f"OK {layer_id}: provider legend cached ({results[layer_id]['type']})")
        else: print(f"UNAVAILABLE {layer_id}: {failures[layer_id]}")
    required_failures=REQUIRED & failures.keys()
    if required_failures: raise SystemExit("Required provider legends failed: "+json.dumps({k:failures[k] for k in sorted(required_failures)}))
    OUT.mkdir(parents=True,exist_ok=True); INDEX.parent.mkdir(parents=True,exist_ok=True)
    INDEX.write_text(json.dumps({"schema_version":"2.0.0","generated_at":time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime()),"discovered_layers":sorted(records),"legends":results,"unavailable":failures},ensure_ascii=False,indent=2),encoding="utf-8")
    print(f"Legend discovery complete: {len(results)} provider legends cached; {len(failures)} layers explicitly without a provider legend; {len(records)} layers scanned.")

if __name__=="__main__": main()
