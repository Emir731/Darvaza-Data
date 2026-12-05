#!/usr/bin/env python3
"""Build a same-origin elevation cache for the static Darvaza Watch site.

Prefer Copernicus DEM GLO-90 through Open-Meteo. If that service is rate-limited,
fall back to NASA ASTER GDEM 30 m through the public OpenTopoData API. The
actual source and nominal DEM resolution are recorded in the JSON output.
"""
from __future__ import annotations

import json
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

SIDE = 36
GRID_POINTS = [
    {"lat": 35.14 + 7.65 * row / (SIDE - 1),
     "lon": 52.44 + 14.21 * col / (SIDE - 1)}
    for row in range(SIDE)
    for col in range(SIDE)
]
PROFILE_POINTS = [
    {"lat": 39.5, "lon": 52.0 + 15.5 * index / 31}
    for index in range(32)
]
ALL_POINTS = GRID_POINTS + PROFILE_POINTS
BATCH_SIZE = 100
OUTPUT = Path("geography/assets/elevation-cache.json")


def request_json(url: str, data: bytes | None = None, headers: dict | None = None) -> dict:
    request_headers = {"User-Agent": "Darvaza-Watch-Elevation-Cache/1.0", "Accept": "application/json"}
    if headers:
        request_headers.update(headers)
    request = urllib.request.Request(url, data=data, headers=request_headers)
    with urllib.request.urlopen(request, timeout=45) as response:
        payload = json.loads(response.read().decode("utf-8"))
    if not isinstance(payload, dict):
        raise RuntimeError("Elevation provider returned a non-object response")
    return payload


def query_copernicus(points: list[dict]) -> list[float]:
    values: list[float] = []
    for offset in range(0, len(points), BATCH_SIZE):
        batch = points[offset:offset + BATCH_SIZE]
        params = urllib.parse.urlencode({
            "latitude": ",".join(f'{point["lat"]:.5f}' for point in batch),
            "longitude": ",".join(f'{point["lon"]:.5f}' for point in batch),
        })
        url = "https://api.open-meteo.com/v1/elevation?" + params
        last_error = None
        for attempt in range(2):
            try:
                payload = request_json(url)
                batch_values = payload.get("elevation")
                if not isinstance(batch_values, list) or len(batch_values) != len(batch):
                    raise RuntimeError("Open-Meteo returned an incomplete Copernicus GLO-90 batch")
                batch_values = [float(value) for value in batch_values]
                if any(value != value or abs(value) == float("inf") for value in batch_values):
                    raise RuntimeError("Open-Meteo returned non-finite elevation values")
                values.extend(batch_values)
                break
            except Exception as error:  # provider errors trigger the complete ASTER fallback
                last_error = error
                if attempt == 0:
                    time.sleep(5)
        else:
            raise RuntimeError(f"Copernicus/Open-Meteo unavailable: {last_error}")
        if offset + BATCH_SIZE < len(points):
            time.sleep(1.2)
    return values


def query_aster(points: list[dict]) -> list[float]:
    values: list[float] = []
    for offset in range(0, len(points), BATCH_SIZE):
        batch = points[offset:offset + BATCH_SIZE]
        locations = "|".join(f'{point["lat"]:.5f},{point["lon"]:.5f}' for point in batch)
        body = urllib.parse.urlencode({"locations": locations, "interpolation": "bilinear"}).encode("utf-8")
        last_error = None
        for attempt in range(4):
            try:
                payload = request_json(
                    "https://api.opentopodata.org/v1/aster30m",
                    data=body,
                    headers={"Content-Type": "application/x-www-form-urlencoded"},
                )
                if payload.get("status") != "OK":
                    raise RuntimeError(str(payload.get("error") or "OpenTopoData returned an error"))
                results = payload.get("results")
                if not isinstance(results, list) or len(results) != len(batch):
                    raise RuntimeError("OpenTopoData returned an incomplete ASTER batch")
                batch_values = [item.get("elevation") for item in results]
                if any(value is None for value in batch_values):
                    raise RuntimeError("ASTER GDEM has missing elevation samples in the national grid")
                batch_values = [float(value) for value in batch_values]
                if any(value != value or abs(value) == float("inf") for value in batch_values):
                    raise RuntimeError("OpenTopoData returned non-finite elevation values")
                values.extend(batch_values)
                break
            except Exception as error:
                last_error = error
                if attempt < 3:
                    time.sleep(min(8 * (2 ** attempt), 30))
        else:
            raise RuntimeError(f"ASTER/OpenTopoData unavailable: {last_error}")
        if offset + BATCH_SIZE < len(points):
            time.sleep(1.2)  # Public service limit: one request per second.
    return values


def main() -> None:
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    try:
        elevations = query_copernicus(ALL_POINTS)
        source = "Copernicus DEM GLO-90 via Open-Meteo Elevation API"
        resolution_m = 90
    except Exception as primary_error:
        print(f"Primary DEM unavailable; using explicit ASTER fallback: {primary_error}")
        elevations = query_aster(ALL_POINTS)
        source = "NASA ASTER GDEM 30 m via OpenTopoData aster30m"
        resolution_m = 30

    if len(elevations) != len(ALL_POINTS):
        raise RuntimeError("Elevation cache length does not match the requested point grid")

    payload = {
        "schema_version": "1.0.0",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "source": source,
        "source_resolution_m": resolution_m,
        "mesh": {
            "side": SIDE,
            "points": GRID_POINTS,
            "elevations": elevations[:len(GRID_POINTS)],
        },
        "profile": {
            "points": PROFILE_POINTS,
            "elevations": elevations[len(GRID_POINTS):],
            "latitude": 39.5,
        },
    }
    OUTPUT.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    print(
        f"Published elevation cache: {source} · {len(GRID_POINTS):,} mesh points · "
        f"{len(PROFILE_POINTS)} profile points · {OUTPUT.stat().st_size:,} bytes"
    )


if __name__ == "__main__":
    main()
