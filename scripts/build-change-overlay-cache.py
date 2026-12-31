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

ROOT=Path("."); MANIFEST=ROOT/"manifest-live.json"; LOCAL_MANIFEST=ROOT/"manifest.json"; OUT=ROOT/"site-assets"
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
            if ds.crs is None or not ds.crs.is_projected:
                raise ValueError("delta COG must use a projected CRS for a metre-based crater window")
            units=str(ds.crs.linear_units or "").strip().lower()
            if units not in {"metre","meter","metres","meters"}:
                raise ValueError(f"delta COG CRS units must be metres, got {units!r}")
            if abs(ds.transform.b)>1e-10 or abs(ds.transform.d)>1e-10:
                raise ValueError("rotated delta COG grids are not supported by the north-up crop")
            if abs(ds.transform.a)<1e-12 or abs(ds.transform.e)<1e-12:
                raise ValueError("delta COG has invalid pixel dimensions")
            xx,yy=transform("EPSG:4326",ds.crs,[LON],[LAT]); col,row=(~ds.transform)*(float(xx[0]),float(yy[0]))
            if not (0<=col<ds.width and 0<=row<ds.height):
                raise ValueError("Darvaza reference point is outside the delta COG")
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

def has_sector_metrics(pair):
    sectors=((pair.get("spatial_change_summary") or {}).get("sectors") or {})
    for direction in ("north","east","south","west"):
        sector=sectors.get(direction)
        if not isinstance(sector,dict): return False
        try:
            pixels=float(sector.get("pixel_count"))
            mean=float(sector.get("mean_delta"))
            median=float(sector.get("median_delta"))
        except (TypeError,ValueError):
            return False
        if not np.isfinite(pixels) or pixels<=0 or not np.isfinite(mean) or not np.isfinite(median):
            return False
    return True

def merge_local_products(data):
    local=json.loads(LOCAL_MANIFEST.read_text(encoding="utf-8")) if LOCAL_MANIFEST.is_file() else {}
    live_pairs=data.get("change_products") or data.get("before_after_pairs") or []
    if not isinstance(live_pairs,list): live_pairs=[]
    local_pairs=local.get("change_products") or local.get("before_after_pairs") or []
    if not isinstance(local_pairs,list): local_pairs=[]
    local_by_id={
        str(pair.get("id")):pair for pair in local_pairs
        if pair.get("id") and str(pair.get("product","")).lower() in PRODUCTS and has_sector_metrics(pair)
    }
    restored=0
    for pair in live_pairs:
        fallback=local_by_id.get(str(pair.get("id","")))
        if not fallback: continue
        if not has_sector_metrics(pair):
            pair["spatial_change_summary"]=fallback.get("spatial_change_summary")
            if pair.get("common_valid_pixel_pct") is None:
                pair["common_valid_pixel_pct"]=fallback.get("common_valid_pixel_pct")
            restored+=1
        assets=pair.get("assets")
        if not isinstance(assets,dict):
            assets={}
            pair["assets"]=assets
        for key,value in (fallback.get("assets") or {}).items():
            if value and not assets.get(key):
                assets[key]=value
    live_ids={str(pair.get("id")) for pair in live_pairs if pair.get("id")}
    additions=[
        pair for pair in local_pairs
        if pair.get("id") and str(pair.get("id")) not in live_ids
        and str(pair.get("product","")).lower() in PRODUCTS
        and has_sector_metrics(pair)
        and (pair.get("assets") or {}).get("delta")
    ]
    merged=live_pairs+additions
    data["change_products"]=merged
    return merged,len(additions),restored

def main():
    data=json.loads(MANIFEST.read_text(encoding="utf-8"))
    pairs,local_added,restored=merge_local_products(data)
    eligible=[
        pair for pair in pairs
        if str(pair.get("product","")).lower() in PRODUCTS
        and has_sector_metrics(pair)
        and (pair.get("assets") or {}).get("delta")
    ]
    # Prefer products that the UI can actually expose with measured four-sector
    # metrics. This keeps the generated overlays aligned with selectable pairs.
    eligible.sort(key=lambda pair:(has_sector_metrics(pair),str(pair.get("after_date",""))),reverse=True)
    required_id="2026-09-24_2026-10-26_mndwi"
    required=next((pair for pair in eligible if pair.get("id")==required_id),None)
    if required is None:
        raise SystemExit("Required published MNDWI comparison is missing from canonical and local manifests: "+required_id)
    available_families={str(pair.get("product","")).lower() for pair in eligible}
    missing_inputs=sorted(PRODUCTS-available_families)
    if missing_inputs:
        raise SystemExit("No validated delta COG inputs for required product families: "+", ".join(missing_inputs))
    counts={str(required.get("product","")).lower():1}; selected=[required]; selected_ids={str(required.get("id"))}
    for pair in eligible:
        pair_id=str(pair.get("id",""))
        if pair_id==required_id: continue
        key=str(pair.get("product","")).lower()
        if counts.get(key,0)>=3: continue
        counts[key]=counts.get(key,0)+1
        if pair_id not in selected_ids:
            selected.append(pair); selected_ids.add(pair_id)
    failures=[]; required_failure=None; success_by_product={}
    for pair in selected:
        product=str(pair.get("product","")).lower()
        try:
            href,bounds,limit=render(pair)
            pair.setdefault("assets",{})["delta_overlay_preview"]=href
            pair["preview_bounds_wgs84"]=bounds
            pair["delta_scale_limit_98pct"]=round(limit,6)
            pair["delta_preview_type"]="transparent-georeferenced-raster"
            success_by_product[product]=success_by_product.get(product,0)+1
            print(f"OVERLAY PASS | {pair.get('id')} | ±{limit:.6g}")
        except Exception as error:
            failures.append(f"{pair.get('id')}: {type(error).__name__}: {error}")
            if pair.get("id")==required_id: required_failure=failures[-1]
            print("OVERLAY SKIP | "+failures[-1])
    MANIFEST.write_text(json.dumps(data,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
    families=sorted({str(pair.get("product","")).lower() for pair in selected})
    missing=[family for family in sorted(PRODUCTS) if success_by_product.get(family,0)==0]
    print(f"Local fallback comparisons added: {local_added} · exact-ID metric summaries restored: {restored}")
    print(f"Transparent change overlays: {len(selected)-len(failures)}/{len(selected)} · families: {', '.join(families)}")
    if required_failure:
        raise SystemExit("Required 2026-09-24 to 2026-10-26 MNDWI overlay failed: "+required_failure)
    if missing:
        raise SystemExit("No georeferenced overlay could be generated for product family/families: "+", ".join(missing)+" · "+" | ".join(failures[:8]))
    if not selected:
        raise SystemExit("No eligible georeferenced change products were found")

if __name__=="__main__":
    main()
