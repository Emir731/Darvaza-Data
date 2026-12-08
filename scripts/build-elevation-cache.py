#!/usr/bin/env python3
"""Build a country-clipped 3D mesh from public Copernicus DEM COG tiles.

GLO-30 is used where public tiles exist; GLO-90 fills missing GLO-30 coverage.
The output is a 480 x 360 national overview mesh sampled from actual rasters.
"""
from __future__ import annotations
import json, math, re, urllib.request
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
import numpy as np
import rasterio

WIDTH, HEIGHT = 480, 360
BOUNDS = {"west":52.44,"east":67.50,"south":35.14,"north":42.79}
PROFILE_POINTS = [{"lat":39.5,"lon":52.0+15.5*i/31} for i in range(32)]
OUTPUT = Path("geography/assets/elevation-cache.json")
BOUNDARY_URL = "https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/geography/assets/turkmenistan-adm0.geojson?download=true"
LOCAL_BOUNDARY = Path("geography/turkmenistan-boundary.geojson")
TILE_PATTERN = re.compile(r"Copernicus_DSM_COG_(10|30)_([NS])(\d+)_00_([EW])(\d+)_00_DEM")
BUCKETS = {30:("copernicus-dem-30m","10"),90:("copernicus-dem-90m","30")}

def fetch_text(url):
    request=urllib.request.Request(url,headers={"User-Agent":"Darvaza-Watch-DEM-Builder/2.0"})
    with urllib.request.urlopen(request,timeout=45) as response:return response.read().decode("utf-8")

def load_boundary():
    try: payload=json.loads(fetch_text(BOUNDARY_URL))
    except Exception: payload=json.loads(LOCAL_BOUNDARY.read_text(encoding="utf-8"))
    if payload.get("type")=="FeatureCollection":
        features=payload.get("features") or []
        if not features: raise RuntimeError("Country boundary FeatureCollection is empty")
        payload=features[0]
    geometry=payload.get("geometry") if payload.get("type")=="Feature" else payload
    if not isinstance(geometry,dict) or geometry.get("type") not in ("Polygon","MultiPolygon"):
        raise RuntimeError("Country boundary is not a Polygon or MultiPolygon")
    return geometry

def point_in_ring(lon,lat,ring):
    inside=False;j=len(ring)-1
    for i,a in enumerate(ring):
        b=ring[j]
        if ((a[1]>lat)!=(b[1]>lat)) and lon<(b[0]-a[0])*(lat-a[1])/((b[1]-a[1]) or 1e-12)+a[0]:inside=not inside
        j=i
    return inside

def point_in_country(lon,lat,geometry):
    polygons=[geometry["coordinates"]] if geometry["type"]=="Polygon" else geometry["coordinates"]
    return any(point_in_ring(lon,lat,rings[0]) and not any(point_in_ring(lon,lat,hole) for hole in rings[1:]) for rings in polygons)

def tile_id(resolution,lat,lon):
    code=BUCKETS[resolution][1];a,b=math.floor(lat),math.floor(lon)
    return f"Copernicus_DSM_COG_{code}_{'N' if a>=0 else 'S'}{abs(a):02d}_00_{'E' if b>=0 else 'W'}{abs(b):03d}_00_DEM"

def load_tile_index(resolution):
    bucket,_=BUCKETS[resolution]
    text=fetch_text(f"https://{bucket}.s3.eu-central-1.amazonaws.com/tileList.txt")
    names={m.group(0) for m in TILE_PATTERN.finditer(text)}
    if not names:raise RuntimeError(f"Could not parse the public GLO-{resolution} tile index")
    return names

def valid_elevation(sample, nodata):
    value=sample[0]
    if np.ma.is_masked(value):return None
    elevation=float(value)
    if not math.isfinite(elevation) or (nodata is not None and elevation==nodata):return None
    return elevation

def sample_resolution(resolution,pending,tile_index,output,output_resolution,recovered):
    bucket,_=BUCKETS[resolution];groups=defaultdict(list);remaining=[]
    for item in pending:
        idx,lon,lat=item;name=tile_id(resolution,lat,lon)
        if name in tile_index:groups[name].append(item)
        else:remaining.append(item)
    with rasterio.Env(AWS_NO_SIGN_REQUEST="YES",GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",
                      CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif",GDAL_HTTP_MAX_RETRY="3",GDAL_HTTP_RETRY_DELAY="2"):
        for name,items in groups.items():
            url=f"/vsicurl/https://{bucket}.s3.eu-central-1.amazonaws.com/{name}/{name}.tif"
            try:
                with rasterio.open(url) as ds:
                    samples=ds.sample([(lon,lat) for _,lon,lat in items],masked=True)
                    missing=[]
                    for item,sample in zip(items,samples):
                        elevation=valid_elevation(sample,ds.nodata)
                        if elevation is None:missing.append(item);continue
                        output[item[0]]=elevation
                        output_resolution[item[0]]=resolution
                    # A small number of boundary pixels can be nodata even when the
                    # country grid point is inside the administrative polygon. Try
                    # the eight adjacent source pixels (one native pixel away) before
                    # declaring a hole. This never fabricates a regional elevation.
                    dx,dy=abs(ds.res[0]),abs(ds.res[1])
                    bounds=ds.bounds
                    for item in missing:
                        idx,lon,lat=item;candidates=[]
                        for ox,oy in ((-1,0),(1,0),(0,-1),(0,1),(-1,-1),(-1,1),(1,-1),(1,1)):
                            x,y=lon+ox*dx,lat+oy*dy
                            if bounds.left<=x<=bounds.right and bounds.bottom<=y<=bounds.top:
                                candidates.append((x,y))
                        if candidates:
                            adjacent_values=[value for value in
                                (valid_elevation(sample,ds.nodata) for sample in ds.sample(candidates,masked=True))
                                if value is not None]
                            candidates_value=float(np.median(adjacent_values)) if adjacent_values else None
                        else:candidates_value=None
                        if candidates_value is None:
                            remaining.append(item);continue
                        output[idx]=candidates_value
                        output_resolution[idx]=resolution
                        recovered[resolution]+=1
            except Exception as error:
                print(f"GLO-{resolution} tile unavailable {name}: {error}")
                remaining.extend(items)
    return remaining

def main():
    OUTPUT.parent.mkdir(parents=True,exist_ok=True);geometry=load_boundary()
    mesh_points=[{"lat":BOUNDS["south"]+(BOUNDS["north"]-BOUNDS["south"])*r/(HEIGHT-1),
                  "lon":BOUNDS["west"]+(BOUNDS["east"]-BOUNDS["west"])*c/(WIDTH-1)}
                 for r in range(HEIGHT) for c in range(WIDTH)]
    inside_mesh=[(i,p["lon"],p["lat"]) for i,p in enumerate(mesh_points) if point_in_country(p["lon"],p["lat"],geometry)]
    profile_inside=[(WIDTH*HEIGHT+i,p["lon"],p["lat"]) for i,p in enumerate(PROFILE_POINTS) if point_in_country(p["lon"],p["lat"],geometry)]
    if len(inside_mesh)<5000:raise RuntimeError(f"Country boundary intersects too few mesh points: {len(inside_mesh)}")
    pending=inside_mesh+profile_inside;sampled={};sampled_resolution={};recovered=defaultdict(int)
    try: tile30=load_tile_index(30)
    except Exception as error:
        print(f"GLO-30 tile index unavailable; all points will use GLO-90: {error}")
        tile30=set()
    pending=sample_resolution(30,pending,tile30,sampled,sampled_resolution,recovered)
    if pending:
        tile90=load_tile_index(90);pending=sample_resolution(90,pending,tile90,sampled,sampled_resolution,recovered)
    if pending:raise RuntimeError(f"Copernicus DEM has no valid raster sample for {len(pending)} in-country points")
    in_values=[sampled[i] for i,_,_ in inside_mesh]
    if not in_values:raise RuntimeError("No valid in-country Copernicus DEM samples were produced")
    minimum,maximum=min(in_values),max(in_values)
    if minimum < -500 or maximum > 6000:raise RuntimeError(f"Implausible national elevation range {minimum:.1f}–{maximum:.1f} m; refusing publication")
    fill=float(np.median(in_values))
    mesh_values=[sampled.get(i,fill) for i in range(WIDTH*HEIGHT)]
    profile_values=[sampled.get(WIDTH*HEIGHT+i,fill) for i in range(len(PROFILE_POINTS))]
    fallback_count=sum(1 for i,_,_ in inside_mesh if sampled_resolution.get(i)==90)
    used_resolutions=sorted({sampled_resolution[i] for i,_,_ in inside_mesh if i in sampled_resolution})
    mean_lat=(BOUNDS["south"]+BOUNDS["north"])/2
    lon_spacing=111.32*math.cos(math.radians(mean_lat))*(BOUNDS["east"]-BOUNDS["west"])/(WIDTH-1)
    lat_spacing=111.32*(BOUNDS["north"]-BOUNDS["south"])/(HEIGHT-1)
    source="Copernicus DEM GLO-30 public COG" if not fallback_count else "Copernicus DEM GLO-30 public COG with GLO-90 coverage fallback"
    if used_resolutions==[90]:source="Copernicus DEM GLO-90 public COG"
    payload={"schema_version":"2.0.0","generated_at":datetime.now(timezone.utc).isoformat(),
      "source":source,"source_resolutions_m":used_resolutions,"fallback_sample_count":fallback_count,"adjacent_pixel_recovery_count":sum(recovered.values()),
      "mesh":{"width":WIDTH,"height":HEIGHT,"points":mesh_points,"elevations":mesh_values,
              "in_country_sample_count":len(inside_mesh),"approx_spacing_km":round((lon_spacing+lat_spacing)/2,2)},
      "profile":{"points":PROFILE_POINTS,"elevations":profile_values,"latitude":39.5}}
    OUTPUT.write_text(json.dumps(payload,separators=(",",":")),encoding="utf-8")
    print(f"Published Copernicus raster-derived DEM mesh: {WIDTH}x{HEIGHT} · {len(inside_mesh):,} in-country samples · {minimum:.0f}–{maximum:.0f} m · source resolutions {used_resolutions} m · {sum(recovered.values()):,} adjacent-pixel recoveries · {OUTPUT.stat().st_size:,} bytes")

if __name__=="__main__":main()
