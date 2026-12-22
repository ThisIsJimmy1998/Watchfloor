"""Geodata pipeline entry point. First revision: check that each source answers from the runner."""
import argparse, json, pathlib, time
import requests

SOURCES = {
    "overpass": ("POST", "https://overpass-api.de/api/interpreter",
                 '[out:json][timeout:60];way["aeroway"="runway"](14.95,120.45,15.03,120.53);out geom;'),
    "terrarium": ("GET", "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/10/854/468.png", None),
    "copernicus_dem": ("HEAD", "https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N14_00_E120_00_DEM/Copernicus_DSM_COG_10_N14_00_E120_00_DEM.tif", None),
    "worldcover": ("HEAD", "https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N12E120_Map.tif", None),
    "s2cloudless_2016": ("GET", "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/10/468/854.jpg", None),
    "ourairports": ("HEAD", "https://raw.githubusercontent.com/davidmegginson/ourairports-data/main/runways.csv", None),
}

def main():
    p = argparse.ArgumentParser(); p.add_argument("--out", required=True); a = p.parse_args()
    out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
    report = {}
    for name, (method, url, body) in SOURCES.items():
        t = time.time()
        try:
            r = requests.request(method, url, data={"data": body} if body else None, timeout=90,
                                 headers={"User-Agent": "watchfloor-geodata/1 (github.com/ThisIsJimmy1998/Watchfloor)"})
            report[name] = {"status": r.status_code, "bytes": len(r.content), "type": r.headers.get("content-type"),
                            "length": r.headers.get("content-length"), "seconds": round(time.time() - t, 2)}
            if name == "overpass" and r.ok:
                (out / "probe-basa-runway.json").write_bytes(r.content)
        except Exception as e:  # report and carry on: the point is to see every source
            report[name] = {"error": repr(e)[:300]}
    (out / "probe.json").write_text(json.dumps(report, indent=1))
    print(json.dumps(report, indent=1))

if __name__ == "__main__":
    main()
