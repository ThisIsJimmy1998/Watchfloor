"""Download and extract open geographic data for the places in areas.json (runs on a GitHub runner).

    python scripts/geodata/run.py --out _geodata [--previous DIR] [--wave N]

Every raster is cut to the tile grid of docs/GEODATA.md, unaltered in value, so that bake.py can combine and compress
it offline. A file already in --previous is copied instead of fetched, unless its stage's number in VERSION changed.
"""
import argparse, concurrent.futures as cf, gzip, io, json, math, os, pathlib, re, shutil, subprocess, threading, time, traceback
import numpy as np
import requests
from PIL import Image

os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_MAX_RETRY="5", GDAL_HTTP_RETRY_DELAY="1", GDAL_HTTP_TIMEOUT="60", CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif")
HERE = pathlib.Path(__file__).resolve().parent
CONFIG = json.loads((HERE / "areas.json").read_text())
# Raise a stage's number to fetch it afresh on the next run.
VERSION = {"dem": 1, "s2": 1, "wc": 1, "etopo": 1, "osm": 2, "ovt": 1, "ovb": 1, "rec": 1}
AGENT = {"User-Agent": "watchfloor-geodata/1"}
PER = {0: .2, 1: 1, 2: 10}
COLOUR_PX = {0: 1200, 1: 1200, 2: 1000}
COVER_PX = {0: 1200, 1: 1200, 2: 1200}          # (level 2 is WorldCover's own grid: 12,000 cells to the degree)
ZOOM = {0: 9, 1: 11, 2: 14}
S2 = "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg"
DEM = "https://copernicus-dem-30m.s3.amazonaws.com/{n}/{n}.tif"
WC = "https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_{n}_Map.tif"
ETOPO = ["https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO2022/data/15s/15s_surface_elev_gtif/ETOPO_2022_v1_15s_{n}_surface.tif",
         "https://www.ngdc.noaa.gov/thredds/fileServer/global/ETOPO2022/15s/15s_surface_elev_gtif/ETOPO_2022_v1_15s_{n}_surface.tif"]
OVERPASS = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter",
            "https://maps.mail.ru/osm/tools/overpass/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]
BEGAN = time.time()
def late(): return time.time() - BEGAN > 48 * 60          # (the job has an hour: stop asking in time to store what there is)
report = {"version": VERSION, "stages": {}, "errors": []}
local = threading.local()


def session():
    if not hasattr(local, "s"):
        local.s = requests.Session(); local.s.headers.update(AGENT)
    return local.s


def get(url, tries=5, missing=(404,), **kw):
    """The body of a URL, or None where the server says there is no such file."""
    for i in range(tries):
        try:
            r = session().get(url, timeout=120, **kw)
            if r.status_code in missing: return None
            if r.ok: return r.content
            err = f"HTTP {r.status_code}"
        except requests.RequestException as e:
            err = repr(e)[:200]
        time.sleep(2 ** i)
    raise RuntimeError(f"{url}: {err}")


_open, _open_lock = {}, threading.Lock()
def raster(url):
    """A remote GeoTIFF opened once per thread, or None if it does not exist."""
    import rasterio
    with _open_lock:
        if url not in _open:
            for i in range(5):
                try:
                    r = session().head(url, timeout=60)
                    if r.status_code in (200, 403, 404): break
                    r.raise_for_status()
                except requests.RequestException:
                    if i == 4: raise
                    time.sleep(2 ** i)
            _open[url] = r.status_code == 200
    if not _open[url]: return None
    key = "r" + url
    if not hasattr(local, "rasters"): local.rasters = {}
    if key not in local.rasters:
        local.rasters[key] = rasterio.open("/vsicurl/" + url)
    return local.rasters[key]


# ---- Copernicus GLO-30: its samples lie on whole arc seconds, so a node of the grid is a sample of the source.
def dem_name(lon, lat):
    return f"Copernicus_DSM_COG_10_{'N' if lat >= 0 else 'S'}{abs(lat):02d}_00_{'E' if lon >= 0 else 'W'}{abs(lon):03d}_00_DEM"


def dem_seconds(x0, y1, nx, ny):
    """Heights at whole arc seconds: columns from x0 eastward, rows from y1 southward. Sea without a source tile is 0."""
    out = np.zeros((ny, nx), np.float32)
    for lat in range(math.floor((y1 - ny + 1 - 1) / 3600), math.floor((y1 - 1) / 3600) + 1):
        for lon in range(math.floor(x0 / 3600), math.floor((x0 + nx - 1) / 3600) + 1):
            top, left = (lat + 1) * 3600, lon * 3600          # the source tile's first row and column
            r0, r1 = max(0, top - y1), min(3600, top - (y1 - ny))
            c0, c1 = max(0, x0 - left), min(3600, x0 + nx - left)
            if r1 <= r0 or c1 <= c0: continue
            src = raster(DEM.format(n=dem_name(lon, lat)))
            if src is None: continue
            assert src.width == 3600, src.width                 # (true below 50 degrees north)
            part = src.read(1, window=((r0, r1), (c0, c1)))
            oy, ox = y1 - top + r0, left + c0 - x0
            out[oy:oy + r1 - r0, ox:ox + c1 - c0] = part
    return out


def dem(level, x, y):
    from scipy.ndimage import uniform_filter
    per = PER[level]
    if level == 2:
        return dem_seconds(x * 360, (y + 1) * 360, 361, 361)
    a = dem_seconds(x * 3600 - 1, (y + 1) * 3600 + 1, 3603, 3603)
    return uniform_filter(a, 3)[1:-1:3, 1:-1:3]


# ---- ESA WorldCover: 3-degree tiles of 36,000 cells.
def cover(level, x, y):
    from rasterio.enums import Resampling
    per, n = PER[level], COVER_PX[level]
    w, s = x / per, y / per; e, nn = (x + 1) / per, (y + 1) / per
    out = np.zeros((n, n), np.uint8); found = False
    for lat in range(int(math.floor(s / 3 + 1e-9)) * 3, int(math.ceil(nn / 3 - 1e-9)) * 3, 3):
        for lon in range(int(math.floor(w / 3 + 1e-9)) * 3, int(math.ceil(e / 3 - 1e-9)) * 3, 3):
            src = raster(WC.format(n=f"N{lat:02d}E{lon:03d}"))
            if src is None: continue
            found = True
            a, b, c, d = max(w, lon), min(e, lon + 3), max(s, lat), min(nn, lat + 3)
            c0, c1, r0, r1 = (round((v) * n * per) for v in (a - w, b - w, nn - d, nn - c))
            win = ((round((lat + 3 - d) * 12000), round((lat + 3 - c) * 12000)), (round((a - lon) * 12000), round((b - lon) * 12000)))
            out[r0:r1, c0:c1] = src.read(1, window=win, out_shape=(r1 - r0, c1 - c0),
                                         resampling=Resampling.nearest if level != 1 else Resampling.mode)
    return out if found else None


# ---- Sentinel-2 cloudless 2016, Web Mercator picture tiles of 256 pixels, resampled to the plain lon/lat grid.
def colour(level, x, y):
    from scipy.ndimage import map_coordinates
    per, n, z = PER[level], COLOUR_PX[level], ZOOM[level]
    size = 256 * 2 ** z
    lon = (x + (np.arange(n) + .5) / n) / per
    lat = np.radians((y + 1 - (np.arange(n) + .5) / n) / per)
    px = (lon + 180) / 360 * size - .5
    py = (1 - np.arcsinh(np.tan(lat)) / math.pi) / 2 * size - .5
    tx0, tx1, ty0, ty1 = int(px[0] // 256), int((px[-1] + 1) // 256), int(py[0] // 256), int((py[-1] + 1) // 256)
    mosaic = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256, 3), np.uint8)

    def one(t):
        body = get(S2.format(z=z, x=t[0], y=t[1]))
        if body: mosaic[(t[1] - ty0) * 256:(t[1] - ty0 + 1) * 256, (t[0] - tx0) * 256:(t[0] - tx0 + 1) * 256] = np.asarray(Image.open(io.BytesIO(body)).convert("RGB"))
    list(tiles_pool.map(one, [(a, b) for a in range(tx0, tx1 + 1) for b in range(ty0, ty1 + 1)]))
    gy, gx = np.meshgrid(py - ty0 * 256, px - tx0 * 256, indexing="ij")
    return np.stack([np.clip(np.rint(map_coordinates(mosaic[..., c].astype(np.float32), [gy, gx], order=1, mode="nearest")), 0, 255) for c in range(3)], -1).astype(np.uint8)


def etopo_file(name, lock=threading.Lock()):
    """One 15-degree tile of ETOPO 2022, fetched whole (NOAA's server is slow to serve ranges) and kept for the run."""
    path = pathlib.Path("_work") / f"etopo_{name}.tif"; path.parent.mkdir(exist_ok=True)
    with lock:
        for url in ETOPO * 2:
            if path.exists(): break
            t = time.time()
            r = subprocess.run(["curl", "-fsSL", "--connect-timeout", "30", "--max-time", "400", "-A", AGENT["User-Agent"], "-o", str(path) + ".part", url.format(n=name)], capture_output=True, text=True)
            print("etopo", name, r.returncode, r.stderr.strip()[:200], round(time.time() - t), flush=True)
            if r.returncode == 0: pathlib.Path(str(path) + ".part").rename(path)
    if not path.exists(): raise RuntimeError(f"no ETOPO tile {name}")
    return path


# ---- ETOPO 2022, 15 arc seconds: a five-degree tile with one cell of margin, whole metres.
def etopo(x, y):
    n = 1202                                             # cells 1/240 degree: from half a cell outside each edge
    out = np.zeros((n, n), np.int16)
    w, top = x * 5 * 240 - 1, (y + 1) * 5 * 240 + 1       # first column's west side and first row's north side, in cells
    for tn in range(-15, 91, 15):
        for tw in range(90, 180, 15):
            c0, c1 = max(w, tw * 240), min(w + n, (tw + 15) * 240)
            r0, r1 = max(-top, -tn * 240), min(-top + n, -(tn - 15) * 240)
            if c1 <= c0 or r1 <= r0: continue
            import rasterio
            with rasterio.open(etopo_file(f"{'N' if tn >= 0 else 'S'}{abs(tn):02d}E{tw:03d}")) as src:
                out[r0 + top:r1 + top, c0 - w:c1 - w] = np.rint(src.read(1, window=((r0 + tn * 240, r1 + tn * 240), (c0 - tw * 240, c1 - tw * 240))))
    return out


# ---- OpenStreetMap: a Geofabrik extract cut to the area, or an Overpass answer; both exported by osmium.
KEEP = ["aeroway", "building=bunker,storage_tank,hangar", "highway", "railway", "man_made", "natural", "water", "waterway", "landuse", "military",
        "harbour", "leisure", "place", "power=tower,plant,substation", "barrier=wall,fence,breakwater", "seamark:type", "amenity=parking,ferry_terminal,fuel", "bridge", "reef"]


def pbf(name, work):
    path = work / (name.replace("/", "_") + ".osm.pbf")
    for wait, host in ((0, "https://download.geofabrik.de"), (20, "https://download.openstreetmap.fr/extracts"), (60, "https://download.geofabrik.de")):
        if path.exists(): break
        time.sleep(wait)
        r = subprocess.run(["curl", "-fsSL", "--retry", "3", "--connect-timeout", "30", "-A", AGENT["User-Agent"], "-o", str(path) + ".part", f"{host}/{name}-latest.osm.pbf"], capture_output=True, text=True)
        print("pbf", host, name, r.returncode, r.stderr.strip()[:150], flush=True)
        if r.returncode == 0: pathlib.Path(str(path) + ".part").rename(path); report["stages"][f"pbf:{name}"] = host
    if not path.exists(): raise RuntimeError("no extract " + name)
    return path


def overpass(bbox, path):
    w, s, e, n = bbox
    q = f"[out:xml][timeout:170][maxsize:900000000];(nwr({s},{w},{n},{e}););(._;>;);out body;"
    err = None
    for i in range(4):
        if late(): err = "no time left"; break
        url = OVERPASS[i % len(OVERPASS)]
        try:
            r = requests.post(url, data={"data": q}, headers=AGENT, timeout=200)
            if r.ok and b"<osm" in r.content[:400] and b"runtime error" not in r.content[-600:]:
                path.write_bytes(r.content); return url
            err = f"{url}: HTTP {r.status_code} {r.content[-200:]!r}"
        except requests.RequestException as e:
            err = f"{url}: {e!r}"[:300]
        print("overpass", err, flush=True); time.sleep(8 + 6 * i)
    raise RuntimeError(err)


def osm(areas, out, work):
    groups = {}
    for a in areas: groups.setdefault(a["osm"], []).append(a)
    for source, group in groups.items():
        if late(): report["errors"].append(f"osm {source}: no time left"); continue
        try:
            raw = {}
            if source == "overpass":
                for a in group:
                    try:
                        raw[a["id"]] = work / f"{a['id']}.osm"; report["stages"][f"osm:{a['id']}"] = overpass(a["bbox"], raw[a["id"]]); time.sleep(4)
                    except Exception as e:
                        raw.pop(a["id"]); report["errors"].append(f"osm {a['id']}: {e}")
            else:
                src = pbf(source, work)
                for i in range(0, len(group), 2):                  # (two at a time: each holds a map of every node of the country)
                    conf = work / "extract.json"
                    conf.write_text(json.dumps({"directory": str(work), "extracts": [{"output": a["id"] + ".osm.pbf", "bbox": a["bbox"]} for a in group[i:i + 2]]}))
                    subprocess.run(["osmium", "extract", "--overwrite", "-s", "smart", "-c", str(conf), str(src)], check=True)
                src.unlink()
                raw = {a["id"]: work / (a["id"] + ".osm.pbf") for a in group}
            for id_, path in raw.items():
                small, seq = work / f"{id_}-f.osm.pbf", work / f"{id_}.geojsonl"
                subprocess.run(["osmium", "sort", "--overwrite", "-o", str(work / f"{id_}-s.osm.pbf"), str(path)], check=True)
                subprocess.run(["osmium", "tags-filter", "--overwrite", "-o", str(small), str(work / f"{id_}-s.osm.pbf")] + ["nwr/" + k for k in KEEP], check=True)
                subprocess.run(["osmium", "export", "--overwrite", "-f", "geojsonseq", "-x", "print_record_separator=false", "-u", "type_id", "-o", str(seq), str(small)], check=True)
                (out / "osm").mkdir(exist_ok=True)
                (out / "osm" / f"{id_}.geojsonl.gz").write_bytes(gzip.compress(seq.read_bytes(), 9, mtime=0))
                report["stages"].setdefault(f"osm:{id_}", source)
        except Exception as e:
            traceback.print_exc(); report["errors"].append(f"osm {source}: {e!r}"[:400])


# ---- Overture Maps buildings: OpenStreetMap's footprints and, where it has none, open machine-made ones, with heights.
def overture(areas, out):
    import duckdb
    listing = get("https://overturemaps-us-west-2.s3.amazonaws.com/?list-type=2&prefix=release/&delimiter=/").decode()
    releases = sorted(re.findall(r"<Prefix>release/([0-9][^/<]+)/</Prefix>", listing))
    release = releases[-1]; report["stages"]["overture release"] = release
    db = duckdb.connect()
    db.execute("INSTALL httpfs; LOAD httpfs; SET s3_region='us-west-2'; SET enable_object_cache=true; SET preserve_insertion_order=false;")
    (out / "ovt").mkdir(exist_ok=True)
    for a in areas:
        t = time.time()
        if late(): report["errors"].append(f"overture {a['id']}: no time left"); continue
        try:
            w, s, e, n = a["bbox"]
            rows = db.execute(f"""SELECT id, geometry, height, num_floors, class, subtype, sources[1].dataset
                FROM read_parquet('s3://overturemaps-us-west-2/release/{release}/theme=buildings/type=building/*', hive_partitioning=1)
                WHERE bbox.xmin < {e} AND bbox.xmax > {w} AND bbox.ymin < {n} AND bbox.ymax > {s}""").fetchall()
            from shapely import from_wkb, get_coordinates
            lines = []
            for id_, g, h, f, c, st, ds in sorted(rows, key=lambda r: r[0]):
                g = from_wkb(bytes(g)); g = max(g.geoms, key=lambda p: p.area) if g.geom_type == "MultiPolygon" else g
                lines.append(json.dumps([[round(v, 7) for v in get_coordinates(g.exterior).ravel().tolist()], h, f, c, st, ds], separators=(",", ":")))
            (out / "ovt" / f"{a['id']}.jsonl.gz").write_bytes(gzip.compress("\n".join(lines).encode(), 9, mtime=0))
            report["stages"][f"ovt:{a['id']}"] = {"buildings": len(rows), "seconds": round(time.time() - t)}
            print("overture", a["id"], len(rows), round(time.time() - t), flush=True)
        except Exception as e:
            traceback.print_exc(); report["errors"].append(f"overture {a['id']}: {e!r}"[:400])


# ---- Overture's base and transportation themes: OpenStreetMap's features again, from a server that always answers.
# The original tags come along, so that bake.py reads these records as it reads osmium's.
def overture_base(areas, out):
    import duckdb
    from shapely import from_wkb
    from shapely.geometry import box, mapping
    listing = get("https://overturemaps-us-west-2.s3.amazonaws.com/?list-type=2&prefix=release/&delimiter=/").decode()
    release = sorted(re.findall(r"<Prefix>release/([0-9][^/<]+)/</Prefix>", listing))[-1]
    groups = []                                         # areas near one another are asked for together
    for a in areas:
        for g in groups:
            if any(abs(a["bbox"][0] - b["bbox"][0]) < 1.2 and abs(a["bbox"][1] - b["bbox"][1]) < 1.2 for b in g): g.append(a); break
        else: groups.append([a])
    (out / "ovb").mkdir(exist_ok=True)
    def ask(job):
        group, theme, kind = job
        if late(): raise RuntimeError("no time left")
        if not hasattr(local, "db"):
            local.db = duckdb.connect(); local.db.execute("INSTALL httpfs; LOAD httpfs; SET s3_region='us-west-2'; SET enable_object_cache=true; SET threads=3; SET memory_limit='3GB';")
        w, s, e, n = (f(a["bbox"][i] for a in group) for i, f in enumerate((min, min, max, max)))
        near = " OR ".join("(bbox.xmin < {2} AND bbox.xmax > {0} AND bbox.ymin < {3} AND bbox.ymax > {1})".format(*a["bbox"]) for a in group)
        cols = "subtype, class, names.primary, " + ("map(), subclass, road_flags" if kind == "segment" else "source_tags, NULL, NULL")
        rows = local.db.execute(f"""SELECT id, geometry, {cols} FROM read_parquet('s3://overturemaps-us-west-2/release/{release}/theme={theme}/type={kind}/*', hive_partitioning=1)
            WHERE bbox.xmin < {e} AND bbox.xmax > {w} AND bbox.ymin < {n} AND bbox.ymax > {s} AND ({near})""").fetchall()
        print("base", group[0]["id"], len(group), kind, len(rows), round(time.time() - BEGAN), flush=True)
        return group, kind, rows
    jobs = [(g, t, k) for g in groups for t, k in (("base", "infrastructure"), ("base", "water"), ("base", "land"), ("base", "land_use"), ("transportation", "segment"))]
    lines, failed = {a["id"]: [] for a in areas}, set()
    with cf.ThreadPoolExecutor(2) as pool:
        for job, f in [(j, pool.submit(ask, j)) for j in jobs]:
            try: group, kind, rows = f.result()
            except Exception as e:
                report["errors"].append(f"base {job[0][0]['id']} {job[2]}: {e!r}"[:300]); failed |= {a["id"] for a in job[0]}; continue
            frames = [(a["id"], box(*a["bbox"]).buffer(.02)) for a in group]
            for id_, g, sub, cls, name, tags, subclass, flags in rows:
                g = from_wkb(bytes(g)); t = dict(tags or {})
                if name: t.setdefault("name", name)
                if kind == "segment":
                    link = subclass == "link" and cls in ("motorway", "trunk", "primary", "secondary", "tertiary")
                    t["railway" if sub == "rail" else "highway" if sub == "road" else "route"] = "rail" if sub == "rail" and cls in (None, "unknown", "standard_gauge") else (cls or "road") + ("_link" if link else "")
                    if any("is_tunnel" in (x.get("values") or ()) for x in flags or ()): t["tunnel"] = "yes"
                t |= {"ov:type": kind, "ov:subtype": sub, "ov:class": cls}
                for a, frame in frames:
                    if g.intersects(frame): lines[a].append((id_, json.dumps({"type": "Feature", "id": id_, "properties": t, "geometry": mapping(g)}, separators=(",", ":"), default=str)))
    for a, v in lines.items():
        if a in failed: continue
        (out / "ovb" / f"{a}.geojsonl.gz").write_bytes(gzip.compress("\n".join(x for _, x in sorted(v)).encode(), 9, mtime=0)); report["stages"][f"ovb:{a}"] = len(v)


# ---- Recent Sentinel-2: the median of the clearest passes since 2023, surface reflectance, from the open COG archive.
STAC = "https://earth-search.aws.element84.com/v1/search"
def recent(areas, out, previous, old):
    import rasterio
    from rasterio.vrt import WarpedVRT
    from rasterio.enums import Resampling
    from rasterio.transform import from_bounds

    def read(item, asset, bbox, w, h, nearest=False):
        with rasterio.open("/vsicurl/" + item["assets"][asset]["href"]) as src, WarpedVRT(src, crs="EPSG:4326", transform=from_bounds(*bbox, w, h), width=w, height=h, src_nodata=0, nodata=0,
                resampling=Resampling.nearest if nearest else Resampling.bilinear) as vrt:
            a = vrt.read(1)
        if nearest: return a
        off = 0 if item["properties"].get("earthsearch:boa_offset_applied", True) else 1000
        return np.where(a == 0, np.nan, (a.astype(np.float32) - off) / 10000)

    few = cf.ThreadPoolExecutor(3)
    def middle(stack, hidden):
        """The median pass of each cell where the sky was clear, or of all passes where it never was."""
        import warnings
        with warnings.catch_warnings():
            warnings.simplefilter("ignore"); m = np.nanmedian(np.where(hidden, np.nan, stack), 0); return np.where(np.isnan(m), np.nanmedian(stack, 0), m)

    def one(area):
        w, s, e, n = area["bbox"]; tiles = [(x, y) for x in range(round(w * 10), round(e * 10)) for y in range(round(s * 10), round(n * 10)) if (out / "2" / f"{x}_{y}.dem.npz").exists()]
        names = [f"{x}_{y}.{k}.jpg" for x, y in tiles for k in ("rec", "nir")]
        if previous and old.get("rec") == VERSION["rec"] and all((previous / "2" / v).exists() for v in names):
            for v in names: shutil.copy(previous / "2" / v, out / "2" / v)
            return
        if late(): raise RuntimeError("no time left")
        t = time.time(); found = {}
        for span in ("2025-01-01T00:00:00Z/2026-12-15T00:00:00Z", "2023-01-01T00:00:00Z/2024-12-31T23:59:59Z"):
            r = requests.post(STAC, json={"collections": ["sentinel-2-l2a"], "bbox": area["bbox"], "datetime": span, "limit": 150,
                              "query": {"eo:cloud_cover": {"lt": 45}}, "sortby": [{"field": "properties.eo:cloud_cover", "direction": "asc"}]}, headers=AGENT, timeout=90)
            r.raise_for_status()
            for i in r.json()["features"]: found.setdefault(i["properties"].get("grid:code") or i["id"].split("_")[1], []).append(i)
        W, H = round((e - w) * 10000), round((n - s) * 10000); total, weight, used = np.zeros((H, W, 4), np.float32), np.zeros((H, W), np.float32), {}
        with cf.ThreadPoolExecutor(8) as pool:
            for code, items in sorted(found.items()):
                items = sorted(items, key=lambda i: i["properties"]["eo:cloud_cover"])[:28]
                def score(i):
                    """Cloud over the area itself, and the sun's glitter on the sea; None where the pass missed the area."""
                    try: c = read(i, "scl", area["bbox"], W // 10, H // 10, True); d = read(i, "nir", area["bbox"], W // 10, H // 10)
                    except Exception as x: print("score", i["id"], repr(x)[:100], flush=True); return None
                    seen = c > 0
                    if seen.mean() < .02: return None
                    return np.isin(c, (3, 8, 9, 10))[seen].mean() + 3 * float(np.nanpercentile(d, 15)) + .5 * (1 - seen.mean()), i
                best = sorted((x for x in pool.map(score, items) if x), key=lambda x: x[0])[:9]
                if not best: continue
                used[code] = [[i["id"], round(float(v), 3)] for v, i in best]
                part = []; ids = [i for _, i in best]
                hidden = np.stack(list(pool.map(lambda i: np.isin(read(i, "scl", area["bbox"], W, H, True), (3, 8, 9, 10)), ids)))
                hidden[:, hidden.mean(0) > .6] = False               # (bright sand and concrete are called cloud on every pass: they are not)
                for band in ("red", "green", "blue", "nir"):         # (a band, then a strip of rows, at a time: the runner has little memory)
                    stack = np.stack(list(pool.map(lambda i: read(i, band, area["bbox"], W, H).astype(np.float16), ids)))
                    part.append(np.concatenate(list(few.map(lambda q: middle(stack[:, q:q + 200].astype(np.float32), hidden[:, q:q + 200]), range(0, H, 200))))); del stack
                part = np.stack(part, -1); ok = ~np.isnan(part).any(-1)
                from scipy.ndimage import distance_transform_edt
                near = np.minimum(distance_transform_edt(np.pad(ok, 1))[1:-1, 1:-1], 300) / 300 if not ok.all() else ok.astype(np.float32)
                total += np.where(ok[..., None], part, 0) * near[..., None]; weight += near
        if (weight > 0).mean() < .2: raise RuntimeError(f"recent {area['id']}: covers {(weight > 0).mean():.2f}")
        rgbn = np.rint(255 * np.sqrt(np.clip(total / np.maximum(weight, 1e-6)[..., None], 0, 1))).astype(np.uint8)
        for x, y in tiles:
            r0, c0 = round((n * 10 - y - 1) * 1000), round((x - w * 10) * 1000); a = rgbn[r0:r0 + 1000, c0:c0 + 1000]
            Image.fromarray(a[..., :3]).save(out / "2" / f"{x}_{y}.rec.jpg", quality=95, subsampling=0); Image.fromarray(a[..., 3]).save(out / "2" / f"{x}_{y}.nir.jpg", quality=90)
        report["stages"][f"rec:{area['id']}"] = {"covers": round(float((weight > 0).mean()), 3), "passes": used}
        print("recent", area["id"], {k: len(v) for k, v in used.items()}, round(float((weight > 0).mean()), 2), round(time.time() - t), flush=True)
    for a in sorted(areas, key=lambda a: not a.get("keep")):          # (the reefs first: nothing else shows them)
        try: one(a)
        except Exception as e: traceback.print_exc(); report["errors"].append(f"recent {a['id']}: {e!r}"[:300])


# ---- the work list
def wanted(wave):
    areas = [a for a in CONFIG["areas"] if a["wave"] <= wave]
    keep2, two = set(), set()
    for a in areas:
        w, s, e, n = (round(v * 10) for v in a["bbox"])
        cells = {(x, y) for x in range(w, e) for y in range(s, n)}; two |= cells
        if a.get("keep"): keep2 |= cells
    one = {(x, y) for k in range(1, wave + 1) for a, b, c, d in CONFIG["region"][f"wave{k}"] for x in range(a, c + 1) for y in range(b, d + 1)}
    keep1 = {tuple(t) for t in CONFIG["region"]["keep"]} if wave > 1 else set()
    zero = {(x, y) for k in range(1, wave + 1) for a, b, c, d in CONFIG["theatre"][f"wave{k}"] for x in range(a, c + 1) for y in range(b, d + 1)}
    return areas, {0: (sorted(zero), zero), 1: (sorted(one | keep1), keep1), 2: (sorted(two), keep2)}


def tile(level, x, y, forced, out, previous, old):
    """All rasters of one tile. A tile without any land is recorded and left out, unless it is kept."""
    d = out / str(level); stem = f"{x}_{y}"
    if late(): raise RuntimeError("no time left")
    def step(stage, ext, make, write):
        path = d / f"{stem}.{ext}"; was = previous and previous / str(level) / path.name
        if was and was.exists() and old.get(stage) == VERSION[stage]:
            shutil.copy(was, path); return None
        value = make()
        if value is not None: write(path, value)
        return value
    save = lambda path, a: np.savez_compressed(path, a=a)
    if level:
        h = step("dem", "dem.npz", lambda: np.rint(dem(level, x, y) * 10).astype(np.int16), save)
        if h is None: h = np.load(d / f"{stem}.dem.npz")["a"]
        if not forced and (h > 0).mean() < 2e-4:
            (d / f"{stem}.dem.npz").unlink(); return f"{level}/{stem} sea"
    else:
        step("etopo", "etopo.npz", lambda: etopo(x, y), save)
    step("wc", "wc.png", lambda: cover(level, x, y), lambda p, a: Image.fromarray(a).save(p, optimize=True))
    step("s2", "s2.jpg", lambda: colour(level, x, y), lambda p, a: Image.fromarray(a).save(p, quality=94, subsampling=0))
    return f"{level}/{stem}"


def main():
    global tiles_pool
    p = argparse.ArgumentParser(); p.add_argument("--out", required=True); p.add_argument("--previous"); p.add_argument("--wave", type=int, default=9)
    a = p.parse_args()
    out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
    previous = pathlib.Path(a.previous) if a.previous and (pathlib.Path(a.previous) / "report.json").exists() else None
    old = json.loads((previous / "report.json").read_text())["version"] if previous else {}
    wave = min(a.wave, max(x["wave"] for x in CONFIG["areas"]))
    areas, levels = wanted(wave)
    tiles_pool = cf.ThreadPoolExecutor(12)
    start = time.time(); done = []
    def todo(stage, ext):
        rest = []
        for x in areas:
            was = previous and previous / stage / f"{x['id']}.{ext}"
            if was and was.exists() and old.get(stage) == VERSION[stage]:
                (out / stage).mkdir(exist_ok=True); shutil.copy(was, out / stage / was.name)
            else: rest.append(x)
        return rest
    work = pathlib.Path("_work"); work.mkdir(exist_ok=True)
    def side(name, f, *args):
        """Buildings and map features, beside the rasters: the three wait on different servers."""
        def go():
            try: f(*args)
            except Exception as e: traceback.print_exc(); report["errors"].append(f"{name}: {e!r}"[:400])
            print(name, "done", round(time.time() - start), flush=True)
        t = threading.Thread(target=go); t.start(); return t
    sides = [side(n, f, rest, *more) for n, f, rest, more in (("overture", overture, todo("ovt", "jsonl.gz"), (out,)), ("osm", osm, todo("osm", "geojsonl.gz"), (out, work))) if rest]
    for level in (0, 1, 2):
        (out / str(level)).mkdir(exist_ok=True)
        cells, keep = levels[level]
        with cf.ThreadPoolExecutor(6) as pool:
            jobs = {pool.submit(tile, level, x, y, (x, y) in keep, out, previous, old): (level, x, y) for x, y in cells}
            for j in cf.as_completed(jobs):
                try: done.append(j.result())
                except Exception as e:
                    traceback.print_exc(); report["errors"].append(f"tile {jobs[j]}: {e!r}"[:300])
        report["stages"][f"level {level}"] = {"tiles": len(cells), "seconds": round(time.time() - start)}
        print("level", level, len(cells), round(time.time() - start), flush=True)
    report["tiles"] = sorted(done)
    for t in sides: t.join()
    todo("ovb", "geojsonl.gz")
    lacking = [a for a in areas if not any((out / d / f"{a['id']}.geojsonl.gz").exists() for d in ("osm", "ovb"))]
    if lacking: side("base", overture_base, lacking, out).join()          # (after osmium, not beside it: each fills the memory)
    recent(areas, out, previous, old)
    if previous:                                          # what a run did not reach is told as the last run left it
        for k, v in json.loads((previous / "report.json").read_text())["stages"].items(): report["stages"].setdefault(k, v)
    report["seconds"] = round(time.time() - start)
    (out / "report.json").write_text(json.dumps(report, indent=1))
    print(json.dumps({k: report[k] for k in ("stages", "errors", "seconds")}, indent=1))


if __name__ == "__main__":
    main()
