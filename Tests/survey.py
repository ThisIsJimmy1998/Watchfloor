"""Offline checks for Unreal survey maps, extended Hainan land, vegetation and Guam cliffs.

Run python Tests/survey.py with NumPy and Pillow. If the source rasters in
Saved/Survey exist, also install the projection dependencies of Tools/Geography/survey.py.
The optional source checks cover registration, depth channels and import freshness.
"""
import argparse
import hashlib
from pathlib import Path
import re
import struct
import sys
import zlib

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / "Content/Art"
SOURCE = ROOT / "Source/Watchfloor"
RASTERS = ROOT / "Saved/Survey"
sys.path.insert(0, str(ROOT / "Tools/Geography"))
import canopy
import terrain
import infill


def scene_names(source):
    array = re.search(r'Names\[\]\s*=\s*\{([^}]+)\}', (SOURCE / source).read_text())
    return [s.removesuffix(".wft") for s in re.findall(r'TEXT\("([^"]+)"\)', array[1])]


def manifest():
    # Check the order actually indexed by FFieldAtlas and FCoastGrid.
    # A valid set of filenames in a different order still breaks rendering.
    fields = scene_names("World/FieldAtlas.h")
    coast = scene_names("Localities/CoastGrid.cpp")
    assert fields == list(terrain.FIELDS) and len(coast) == 6
    text = (SOURCE / "World/SurveyMaps.inl").read_text()
    rows = re.findall(r'\{TEXT\("([^"]+)"\),\s*TEXT\("([^"]+)"\),\s*([0-9, -]+)\}', text)
    assert [row[0] for row in rows] == fields + coast, "Map order differs from scene order"
    assert len({row[1] for row in rows}) == 9
    for name, asset, dimensions in rows:
        stem = "T_" + name.title().replace("-", "")
        assert asset == f"/Game/Art/Survey/{stem}.{stem}", asset
        frame = tuple(map(int, dimensions.split(",")))
        x, y, width, height, columns, lines = frame
        assert x < 0 < x + width and y < 0 < y + height, name
        assert all(n > 0 and not (n & (n-1)) for n in (columns, lines)), name
        if name in fields:
            assert x + width > terrain.FIELDS[name][3], name
        else:
            grid = (ART / "Localities" / (name + ".wft")).read_bytes()
            magic, nx, ny, left, top, step = struct.unpack_from("<4sHHiii", grid)
            assert magic == b"WFL1" and len(zlib.decompress(grid[20:])) == nx * ny * 5, name
            if name == "yulin":
                z = np.ndarray((ny, nx), dtype='<i2', buffer=zlib.decompress(grid[20:]),
                               strides=(5*nx, 5))
                for station in (8, 239, 460, 699):
                    i = round((station-50-left)/step)
                    j = round((.425*station-922-top)/step)
                    assert np.all(z[j-1:j+2,i-1:i+2] == 8), "Quay foundation mismatch"
            assert x <= left and y <= top, name
            assert left + (nx-1)*step <= x + width and top + (ny-1)*step <= y + height, name
        yield name, stem, frame
    text = (SOURCE / "World/SurveyMaps.h").read_text()
    land = re.findall(r'\{TEXT\("([^"]+-land)"\),\s*TEXT\("([^"]+)"\),\s*([0-9, -]+)\}', text)
    assert [row[0] for row in land] == ["yulin-land", "yulin-west-land"]
    for name, asset, dimensions in land:
        stem = "T_" + name.title().replace("-", "")
        assert asset == f"/Game/Art/Survey/{stem}.{stem}", asset
        frame = tuple(map(int, dimensions.split(",")))
        assert frame == (-13056, -15360, 24576, 24576, 4096, 4096)
        yield name, stem, frame


def projection(name, frame):
    import survey
    x, y, w, h, nx, ny = frame
    if name.endswith("-land"):
        name = name.removesuffix("-land")
        x0, y0, width, height = survey.AREAS[name][:4]
        assert x < x0 and y < y0 and x+w > x0+width and y+h > y0+height
        u = x+(np.arange(nx)+.5)*(w/nx)
        v = y+(np.arange(ny)+.5)*(h/ny)
    else:
        assert survey.AREAS[name] == frame, f"Stale C++ frame for {name}"
        u, v = survey.axes(name)
    np.testing.assert_allclose(u[[0, -1]], [x+w/(2*nx), x+w-w/(2*nx)])
    np.testing.assert_allclose(v[[0, -1]], [y+h/(2*ny), y+h-h/(2*ny)])
    if name in terrain.FIELDS:
        a, b, _, length = terrain.FIELDS[name]
        survey_length = terrain.basis(a, b)[3]
        # The measured and modelled runway spans are centred on the same point.
        along = (length - survey_length)/2 + np.array([0., survey_length])
        lon, lat = survey.lonlat(name, along, np.zeros(2))
        np.testing.assert_allclose(np.column_stack([lon, lat]), [a, b], atol=1e-8, rtol=0.)
    else:
        points = (u[[0, -1]], v[[0, -1]])
        result = survey.local(name, *survey.lonlat(name, *points))
        np.testing.assert_allclose(result, points, atol=1e-6, rtol=0.)


def maps():
    missing = []
    sources = 0
    for name, stem, frame in manifest():
        path = ART / "Survey" / (stem + ".uasset")
        if not path.exists():
            missing.append(path.name)
            continue
        package = path.read_bytes()
        assert package[:4] == bytes.fromhex("c1832a9e"), path
        assert f"/Game/Art/Survey/{stem}\0".encode() in package, path
        assert f"{frame[4]}x{frame[5]}".encode() in package, path
        reef = name in ("fiery-cross", "scarborough")
        filename = stem + (".png" if reef else ".jpg")
        assert filename.encode() in package, path
        original = RASTERS / filename
        if not original.exists():
            continue
        sources += 1
        projection(name, frame)
        # Unreal records the input file's MD5 in import metadata.
        file_id = hashlib.md5(original.read_bytes(), usedforsecurity=False).hexdigest()
        assert file_id.encode() in package, f"Reimport {filename}"
        with Image.open(original) as image:
            assert image.size == frame[-2:], name
            if reef:
                alpha = np.asarray(image.getchannel("A"))
                assert alpha.min() == 1, name
                rows, cols = np.where(alpha > 1)
                depth = (255. - alpha[rows, cols]) / 8.
                assert depth.max() <= 30 and np.ptp(depth) > 10, name
                # Detect flipped or shifted charts independent of import metadata.
                center = (303, 726) if name == "fiery-cross" else (1105, 828)
                np.testing.assert_allclose([rows.mean(), cols.mean()], center, atol=3)
            else:
                assert image.mode == "RGB", name
            image.load()
    assert not missing, f"Missing Unreal survey assets: {missing}"
    print(f"Verified nine base textures, two extended land textures and {sources} local raster sources.")


def compare_dem(path, z, x, y, i, j, dz):
    """Compare every patch interior with an independent direct GeoTIFF sample."""
    import pyproj
    import rasterio
    from scipy.ndimage import map_coordinates
    import survey

    # Shared edges blend to the regional surface by design. Restrict this
    # source comparison to the 6 x 6 interior of each 8 x 8 patch.
    u, v = np.meshgrid(np.arange(1, 7), np.arange(1, 7))
    lon, lat = survey.lonlat("Andersen", x[i, None, None] + 2*u, y[j, None, None] + 2*v)
    with rasterio.open(path) as dem:
        project = pyproj.Transformer.from_crs(4326, dem.crs, always_xy=True)
        cols, rows = ~dem.transform * project.transform(lon.ravel(), lat.ravel())
        window = rasterio.windows.Window.from_slices(
            (int(rows.min())-1, int(rows.max())+2), (int(cols.min())-1, int(cols.max())+2))
        pixels = dem.read(1, window=window)
        sample = map_coordinates(pixels, (rows-window.row_off-.5, cols-window.col_off-.5), order=1)
    # Cross the same NW to SE diagonal as the regional Unreal mesh.
    a, b, c, d = [z[j+dy, i+dx][:, None, None] for dy, dx in ((0, 0), (0, 1), (1, 0), (1, 1))]
    low = a*(7-v) + c*(v-u) + d*u
    high = a*(7-u) + b*(u-v) + d*v
    rebuilt = np.where(u > v, high, low)/7. + dz[:, 1:-1, 1:-1]/64.
    error = abs(rebuilt.ravel()-sample).max()
    assert error < .008, error
    print(f"Checked {sample.size:,} interior vertices against the projected DEM, max encoding error {error:.4f} m.")


def cliffs(dem):
    folder = ART / "Relief"
    x = terrain.axis(terrain.NEAR_X) + terrain.CENTRE
    y = terrain.axis(terrain.NEAR_Y)
    width = len(x)
    data = (folder / "Andersen.wfd").read_bytes()
    magic, count = struct.unpack_from("<4sI", data)
    assert magic == b"WFD1" and 1000 < count <= 7010
    patches = np.frombuffer(zlib.decompress(data[8:]), dtype=[("index", "<i4"), ("dz", "<i2", (8, 8))])
    keys, dz = patches["index"], patches["dz"]
    assert len(keys) == count and np.all(np.diff(keys) > 0)
    j, i = np.divmod(keys, width)
    assert np.all((j >= 0) & (j < len(y)-1) & (i < width-1))
    assert np.all(x[i+1] - x[i] == 14) and np.all(y[j+1] - y[j] == 14)
    assert not dz[:, ::7, ::7].any() and np.abs(dz.astype(float)).max() <= 135 * 64
    # The sentinel patch represents every unsplit neighbour and its zero residual.
    lookup = np.full((len(y), width), count, dtype=int)
    lookup[j, i] = np.arange(count)
    delta = np.concatenate((dz, np.zeros_like(dz[:1])))
    assert np.array_equal(dz[:, 0, :], delta[lookup[j-1, i], -1, :]), "North cracks"
    assert np.array_equal(dz[:, -1, :], delta[lookup[j+1, i], 0, :]), "South cracks"
    assert np.array_equal(dz[:, :, 0], delta[lookup[j, i-1], :, -1]), "West cracks"
    assert np.array_equal(dz[:, :, -1], delta[lookup[j, i+1], :, 0]), "East cracks"

    # Three off-grid samples independently projected from the 2020 NOAA DEM.
    # Relative offsets must reconstruct the surveyed height in metres above GUVD04.
    grid = (folder / "Andersen.wft").read_bytes()
    z = np.ndarray((len(y), width), dtype="<i2", buffer=zlib.decompress(grid[24:]),
                   strides=(width*7, 7)) * .25
    row = len(y)//2
    points = np.array([4142, 4422, 4506])
    left = np.searchsorted(x, points) - 1
    assert np.all(points - x[left] == 8)
    samples = np.interp(points, x, z[row]) + delta[lookup[row, left], 0, 4] / 64.
    np.testing.assert_allclose(samples, [163.488, 61.686, 18.839], atol=.01)
    assert np.interp(4700, x, z[row]) < 0
    if dem:
        compare_dem(dem, z, x, y, i, j, dz)
    print(f"Verified {count:,} cliff cells, four edges per cell and the Guam coastal transect.")


def inland_water():
    # Retain the original WorldCover mask as a registration control. Its
    # binary, unfiltered extent does not describe the rendered shoreline.
    # Tests/validate_inland.py exercises the current mesh and road clearance.
    x = terrain.axis(terrain.NEAR_X) + terrain.CENTRE
    y = terrain.axis(terrain.NEAR_Y)
    data = (ART / 'Relief/Basa.wft').read_bytes()
    magic, nx, ny = struct.unpack_from('<4sHH', data)
    assert magic == b'WFT2' and (nx, ny) == (len(x), len(y))
    raw = np.frombuffer(zlib.decompress(data[24:]), dtype=np.uint8, count=nx*ny*7)
    cells = raw.reshape(ny, nx, 7)
    wet = (cells[:,:,2].view(np.int8) > 0) & (cells[:,:,6] == 80)
    inside = slice(terrain.SKIRT, -terrain.SKIRT)
    x, y, wet = x[inside], y[inside], wet[inside, inside].astype(np.int8)
    mask = ~((x[:-1] > -400) & (x[:-1] < 2910) & (abs(y[:-1,None]) < 606))
    diagonal = wet[:-1,:-1] + wet[1:,1:]
    counts = np.array([0,1,2,1])
    triangles = counts[diagonal + wet[:-1,1:]] + counts[diagonal + wet[1:,:-1]]
    total = int(triangles[mask].sum())
    print(f'Basa raw WorldCover water mask spans {total:,} clipped triangles before filtering.')
    assert total == 5487
    assert wet[:, (x>=4500) & (x<5000)].sum() == 460


def review_views():
    from compare import VIEWS, cameras
    from xml.etree import ElementTree as ET
    saved = (ROOT / 'Review/AirfieldViews.kml').read_bytes()
    assert cameras() == saved, 'Run Tools/Geography/compare.py to refresh the bookmarks'
    # Read the constants shared by the live inspection and offscreen camera.
    header = (SOURCE/'World/ReviewCameras.h').read_text()
    table = re.search(r'Plans\[\]=\{([^;]+)\};',header)[1]
    plans = [tuple(map(float, line.split(','))) for line in re.findall(r'\{([.0-9,-]+)\}', table)]
    assert plans == [v[1:] for v in VIEWS], 'KML differs from the native review cameras'
    entries = ET.fromstring(saved).findall('.//{*}Placemark')
    assert [e.findtext('{*}name') for e in entries] == list(terrain.FIELDS)
    for entry, (name, x, y, span) in zip(entries, VIEWS):
        camera = entry.find('{*}LookAt')
        assert all(float(camera.findtext('{*}'+k)) == 0 for k in ('heading', 'tilt'))
        a, b, datum, length = terrain.FIELDS[name]
        lon, lat, _ = terrain.coordinates(a,b,length,x,y)
        expected = [lon, lat, datum]
        measured = [float(camera.findtext('{*}'+k)) for k in ('longitude','latitude','altitude')]
        np.testing.assert_allclose(measured, expected, atol=5.1e-7, rtol=0.)
        assert abs(float(camera.findtext('{*}range'))*2/np.sqrt(3) - span) < 1
    coasts = (ROOT / 'Review/CoastalViews.kml').read_bytes()
    assert cameras(coastal=True) == coasts
    assert len(ET.fromstring(coasts).findall('.//{*}Placemark')) == 6
    print('Verified three airfield and six coastal Google Earth bookmarks.')


def roof_clearance():
    # A wide shed crossing several bins can contain another centre even
    # when the closest primary centre belongs to a different building.
    roofs = np.array([
        [-40, 0, 100, 20, 0, 7], [18, 0, 6, 6, 0, 4],
        [8, 0, 4, 4, 0, 3],       # Inside the distant shed
        [12, 0, 4, 4, 0, 3],      # Touching the edge is allowed
        [12, 3, 4, 4, 0, 3],      # Intersects the accepted addition
        [40, 40, 30, 4, 45, 5],
        [40, 40, 30, 4, -45, 5],  # Crossing strips
        [36, 44, 30, 4, 45, 5],   # Bounding boxes overlap but roofs do not
        [55, 55, 14, 5, 45, 5],   # Intersects one end, neither centre inside
    ], dtype=float)
    assert list(infill.separated(roofs, 2)) == [3, 5, 7]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dem", type=Path, help="optional 1 m NOAA Guam elevation mosaic")
    args = parser.parse_args()
    for field, anchors in terrain.FIELDS.items():
        terrain.check(ART / "Relief", field, anchors)
        canopy.check(field)
    inland_water()
    review_views()
    roof_clearance()
    for name in infill.NAMES:
        infill.check(name)
    cliffs(args.dem)
    maps()
