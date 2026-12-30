#!/usr/bin/env python3
"""Create transparent 3 km crater-centred delta overlays from published COGs."""
from __future__ import annotations
import hashlib, json, urllib.parse, urllib.request
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import numpy as np
import rasterio
from PIL import Image
from rasterio.transform import array_bounds
from rasterio.warp import transform, transform_bounds
from rasterio.windows import Window

ROOT=Path("."); MANIFEST=ROOT/"manifest-live.json"; OUT=ROOT/"site-assets"
BASE="https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/"
LON,LAT=58.43933,40.25258
PRODUCTS={"ndvi","ndmi","mndwi","lst"}

def render(pair):
    assets=pair.get("assets") or {}; href=assets.get("delta")
    if not href: raise ValueError("delta COG missing")
    url=href if href.startswith(("http://","https://")) else urllib.parse.urljoin(BASE,href.lstrip("/"))
    digest=hashlib.sha256(str(pair.get("id","")).encode()).hexdigest()[:16]
    tmp=ROOT/f".change-{digest}.tif"; output=OUT/f"change-overlay-{digest}.png"
    try:
        req=urllib.request.Request(url,headers={"User-Agent":"Darvaza-Watch-Pages/1.0"})
        with urllib.request.urlopen(req,timeout=120) as response: tmp.write_bytes(response.read())
        with rasterio.open(tmp) as ds:
            if ds.crs is None: raise ValueError("delta COG CRS missing")
            xx,yy=transform("EPSG:4326",ds.crs,[LON],[LAT]); col,row=(~ds.transform)*(float(xx[0]),float(yy[0]))
            rx=1500/abs(ds.transform.a); ry=1500/abs(ds.transform.e)
            c0=max(0,int(np.floor(col-rx))); c1=min(ds.width,int(np.ceil(col+rx)))
            r0=max(0,int(np.floor(row-ry))); r1=min(ds.height,int(np.ceil(row+ry)))
            if c1<=c0 or r1<=r0: raise ValueError("3 km crater window outside raster")
            window=Window(c0,r0,c1-c0,r1-r0)
            band=ds.read(1,window=window,masked=True).astype("float32")
            values=np.asarray(band.filled(np.nan),dtype=np.float32)
            valid=np.isfinite(values)&~np.ma.getmaskarray(band)
            if not valid.any(): raise ValueError("no common valid pixels in crater window")
            limit=float(np.nanpercentile(np.abs(values[valid]),98))
            if not np.isfinite(limit) or limit<=0: limit=1.0
            norm=matplotlib.colors.Normalize(vmin=-limit,vmax=limit,clip=True)
            rgba=matplotlib.colormaps["RdBu_r"](norm(np.nan_to_num(values,nan=0.0)))
            rgba[...,3]=np.where(valid,.92,0.0)
            OUT.mkdir(parents=True,exist_ok=True)
            Image.fromarray(np.clip(rgba*255,0,255).astype(np.uint8),mode="RGBA").save(output,optimize=True)
            cropped=ds.window_transform(window)
            west,south,east,north=array_bounds(values.shape[0],values.shape[1],cropped)
            bounds=transform_bounds(ds.crs,"EPSG:4326",west,south,east,north,densify_pts=21)
            return "./site-assets/"+output.name,[float(v) for v in bounds],limit
    finally: tmp.unlink(missing_ok=True)

def main():
    data=json.loads(MANIFEST.read_text(encoding="utf-8"))
    pairs=data.get("change_products") or data.get("before_after_pairs") or []
    eligible=[p for p in pairs if str(p.get("product","")).lower() in PRODUCTS and (p.get("assets") or {}).get("delta")]
    eligible.sort(key=lambda p:str(p.get("after_date","")),reverse=True)
    required_id="2026-09-24_2026-10-26_mndwi"
    required=next((p for p in eligible if p.get("id")==required_id),None)
    counts={}; selected=[]
    if required is not None: selected.append(required)
    for p in eligible:
        key=str(p.get("product","")).lower()
        if counts.get(key,0)>=3: continue
        counts[key]=counts.get(key,0)+1
        if p not in selected: selected.append(p)
    failures=[]; required_failure=None
    for p in selected:
        try:
            href,bounds,limit=render(p); p.setdefault("assets",{})["delta_overlay_preview"]=href
            p["preview_bounds_wgs84"]=bounds; p["delta_scale_limit_98pct"]=round(limit,6)
            p["delta_preview_type"]="transparent-georeferenced-raster"
            print(f"OVERLAY PASS | {p.get('id')} | ±{limit:.6g}")
        except Exception as e:
            failures.append(f"{p.get('id')}: {type(e).__name__}: {e}")
            if p.get("id")==required_id: required_failure=failures[-1]
            print("OVERLAY SKIP | "+failures[-1])
    MANIFEST.write_text(json.dumps(data,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
    print(f"Transparent change overlays: {len(selected)-len(failures)}/{len(selected)}")
    if required is not None and required_failure:
        raise SystemExit("Required 2026-09-24 to 2026-10-26 MNDWI overlay failed: "+required_failure)
    if selected and len(failures)==len(selected):
        raise SystemExit("No transparent change overlays could be generated: "+" | ".join(failures[:8]))

if __name__=="__main__": main()
