"""The geodata pipeline's codecs, and its bake run whole on a small invented cache."""
import gzip, hashlib, json, pathlib, sys
import pytest

np = pytest.importorskip("numpy")
Image = pytest.importorskip("PIL.Image")
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "scripts" / "geodata"))
import codec


def test_heights_survive_the_encoding():
    h = np.array([[-10984, -1.5, 0, .25, 188.5, 8848]])
    assert np.array_equal(codec.decode_height(codec.encode_height(h)), h)


def test_vectors_survive_the_encoding_and_may_overhang_their_tile():
    records = [(4, 12, [[120.4931, 14.9871], [120.4942, 14.9871], [120.4942, 14.98]]), (10, 3.2, [[120.40, 14.95], [120.505, 14.905]])]
    back = codec.decode_vectors(codec.encode_vectors(records, 1204, 149, 10), 1204, 149, 10)
    assert [(k, v) for k, v, _ in back] == [(4, 12), (10, 3)]
    for (_, _, a), (_, _, b) in zip(records, back): assert np.abs(np.array(a) - b).max() < 2e-6      # a fifth of a metre


def test_tile_index_does_not_slip_on_a_boundary():
    assert codec.tile_of(120.3, 14.9, 10) == (1203, 149)
    assert codec.tile_of(120, 14, 1) == (120, 14) and codec.tile_of(120, 14.99, .2) == (24, 2)


@pytest.fixture(scope="module")
def baked(tmp_path_factory):
    pytest.importorskip("scipy"); pytest.importorskip("shapely")
    import bake
    root = tmp_path_factory.mktemp("cache"); rng = np.random.default_rng(1)
    for d in ("0", "2", "osm", "ovt"): (root / d).mkdir()
    np.savez_compressed(root / "0" / "24_2.etopo.npz", a=np.full((1202, 1202), -900, np.int16))
    for x in (1203, 1204):
        for y in (148, 149):
            h = (rng.normal(8, 2, (361, 361)) * 10).astype(np.int16); c = np.full((1200, 1200), 40, np.uint8)
            if x == 1203: h[:, :180] = 0; c[:, :600] = 80
            np.savez_compressed(root / "2" / f"{x}_{y}.dem.npz", a=h); Image.fromarray(c).save(root / "2" / f"{x}_{y}.wc.png")
    line = lambda t, g, p: json.dumps({"type": "Feature", "properties": t, "geometry": {"type": g, "coordinates": p}})
    (root / "osm" / "basa.geojsonl.gz").write_bytes(gzip.compress("\n".join([
        line({"aeroway": "runway", "ref": "03/21", "width": "45"}, "LineString", [[120.42, 14.93], [120.43, 14.95]]),
        line({"highway": "primary"}, "LineString", [[120.38, 14.91], [120.42, 14.915]])]).encode()))
    (root / "ovt" / "basa.jsonl.gz").write_bytes(gzip.compress(json.dumps([[120.41, 14.94, 120.411, 14.94, 120.411, 14.941, 120.41, 14.941, 120.41, 14.94], 9, None, "hangar", None, "OpenStreetMap"]).encode()))
    outs = [tmp_path_factory.mktemp("a"), tmp_path_factory.mktemp("b")]
    for o in outs: bake.bake(root, o, only=["basa"], log=lambda *a, **k: None)
    return outs


def test_the_bake_is_deterministic(baked):
    sums = [{p.relative_to(o).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest() for p in o.rglob("*") if p.is_file()} for o in baked]
    assert sums[0] == sums[1] and "index.json" in sums[0]


def test_neighbours_share_their_edges_and_the_sea_is_below_zero(baked):
    h = {k: codec.decode_height(np.asarray(Image.open(baked[0] / "2" / f"{k}.height.webp"))) for k in ("1203_148", "1203_149", "1204_148", "1204_149")}
    assert np.array_equal(h["1203_149"][:, -1], h["1204_149"][:, 0]) and np.array_equal(h["1203_149"][-1], h["1203_148"][0])
    assert np.array_equal(h["1204_149"][-1], h["1204_148"][0])
    assert (h["1203_149"][:, :170] < 0).all() and (h["1204_149"] > 0).all()
    assert h["1203_149"][:, 0].mean() < -500 < h["1203_149"][:, 175].mean()       # deep offshore, shoal at the beach


def test_features_reach_the_manifest_and_the_tiles(baked):
    m = json.loads((baked[0] / "index.json").read_text()); tiles = m["levels"][2]["tiles"]
    assert tiles["1204_149"] == "hkbr" and tiles["1203_149"] == "hkr"
    kind, tall, ring = codec.decode_vectors((baked[0] / "2" / "1204_149.buildings.bin").read_bytes(), 1204, 149, 10)[0]
    assert (kind, tall, len(ring)) == (codec.BUILDING["hangar"], 9, 4)
    f = json.loads((baked[0] / "areas" / "basa.json").read_text())["features"]
    assert [(x["k"], x["name"], x["w"]) for x in f] == [("runway", "03/21", 45)]


# ---- the tiles in the repository
GEO = pathlib.Path(__file__).resolve().parents[1] / "watchfloor" / "web" / "assets" / "geo"
committed = pytest.mark.skipif(not (GEO / "index.json").exists(), reason="no baked tiles")


def heights(level, x, y): return codec.decode_height(np.asarray(Image.open(GEO / str(level) / f"{x}_{y}.height.webp").convert("RGB")))


def ground(lat, lon):
    for l in reversed(json.loads((GEO / "index.json").read_text())["levels"]):
        x, y = codec.tile_of(lon, lat, l["per"])
        if f"{x}_{y}" in l["tiles"]:
            a = heights(l["level"], x, y); m = len(a) - 1
            return a[round((y + 1 - lat * l["per"]) * m), round((lon * l["per"] - x) * m)]


@committed
@pytest.mark.parametrize("name,lat,lon,low,high", [
    ("Basa runway", 14.9865, 120.4925, 38, 56), ("Mount Arayat", 15.2, 120.742, 850, 1040), ("Subic Bay", 14.78, 120.21, -80, -5), ("Grande Island in it", 14.77, 120.23, 2, 60),
    ("Andersen runway", 13.583, 144.93, 150, 200), ("Fiery Cross runway", 9.546, 112.887, 1, 8), ("Philippine Sea", 17.4, 126, -7000, -1500)])
def test_known_heights_are_where_they_are(name, lat, lon, low, high):
    assert low <= ground(lat, lon) <= high


@committed
def test_committed_tiles_share_their_edges_at_every_level():
    for l in json.loads((GEO / "index.json").read_text())["levels"]:
        pairs = [(k, tuple(map(int, k.split("_")))) for k in l["tiles"]]
        for k, (x, y) in pairs[::9]:
            if f"{x + 1}_{y}" in l["tiles"]: assert np.array_equal(heights(l["level"], x, y)[:, -1], heights(l["level"], x + 1, y)[:, 0]), k
            if f"{x}_{y - 1}" in l["tiles"]: assert np.array_equal(heights(l["level"], x, y)[-1], heights(l["level"], x, y - 1)[0]), k


@committed
def test_cover_holds_only_worldcover_classes():
    for p in sorted((GEO / "2").glob("*.cover.webp"))[::11]:
        assert set(np.unique(np.asarray(Image.open(p).convert("RGB"))[..., 0])) <= {0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 100}, p.name
