#!/usr/bin/env python3
import json, math
from pathlib import Path
path=Path("geography/assets/elevation-cache.json")
data=json.loads(path.read_text(encoding="utf-8"))
mesh=data.get("mesh",{})
values=mesh.get("elevations",[])
assert data.get("schema_version")=="3.0.0", "Unexpected DEM cache schema"
assert (mesh.get("width"),mesh.get("height"))==(720,540), "Unexpected mesh dimensions"
assert len(values)==720*540, "Unexpected elevation sample count"
assert all(isinstance(v,(int,float)) and math.isfinite(v) for v in values), "Mesh contains invalid elevations"
assert mesh.get("in_country_sample_count",0)>=5000, "Too few in-country raster samples"
assert data.get("source_resolutions_m") in ([30],[90],[30,90]), "Invalid source resolution metadata"
assert min(values)>-500 and max(values)<6000, "Implausible elevation range"
assert len(data.get("profile",{}).get("points",[]))==32, "Profile samples missing"
print("PASS: DEM cache",data.get("source"),"·",mesh["in_country_sample_count"],"in-country samples ·",mesh.get("approx_spacing_km"),"km mesh spacing")
