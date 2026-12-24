"""Build Unreal's linear, seamless data table for the exercise weather model.

The lattice and each accumulation step mirror Rules/Engine/src/evidence.js.
This is deterministic numerical data. The commandlet imports it once, and no
image, JS or Python processing is required per frame to generate the tile.
"""
from array import array
from pathlib import Path
from struct import pack
import zlib

SIZE = 512


def lattice():
    state = 20261215
    surface = array('f', [0.]) * (SIZE * SIZE)
    for level in range(6):
        samples = 4 << level
        grid = array('f')
        for _ in range(samples * samples):
            state = (state * 1664525 + 1013904223) & 0xffffffff
            grid.append(state / 4294967296)
        weights = []
        for j in range(SIZE):
            value = j * samples / SIZE
            near = int(value)
            v = value - near
            weights.append((near, (near + 1) % samples, v * v * (3 - 2 * v)))
        weight = .55 ** level
        for y, (row, below, b) in enumerate(weights):
            row *= samples
            below *= samples
            start = y * SIZE
            for x, (i, j, a) in enumerate(weights):
                edge = (1 - a) * grid[row+i] + a * grid[row+j]
                far = (1 - a) * grid[below+i] + a * grid[below+j]
                surface[start+x] += weight * ((1 - b) * edge + b * far)
    lo, hi = min(surface), max(surface)
    return array('f', ((v - lo) / (hi - lo) for v in surface))


def encode(surface):
    def chunk(name, body):
        return pack('>I', len(body)) + name + body + pack('>I', zlib.crc32(name + body))
    data = bytearray()
    for y in range(SIZE):
        data.append(0)
        row = surface[y*SIZE:(y+1)*SIZE]
        data.extend(pack('>' + 'H'*SIZE, *(round(x * 65535) for x in row)))
    return (b'\x89PNG\r\n\x1a\n'
            + chunk(b'IHDR', pack('>IIBBBBB', SIZE, SIZE, 16, 0, 0, 0, 0))
            + chunk(b'IDAT', zlib.compress(data))
            + chunk(b'IEND', b''))


def texture(u):
    db = u.EditorAssetLibrary
    folder = '/Game/Art/Surfaces'
    target = folder + '/T_WeatherField'
    if db.does_asset_exist(target):
        return db.load_asset(target)
    source = Path(__file__).resolve().parents[2]/'Saved'/'SurfaceSources'/'T_WeatherField.png'
    source.parent.mkdir(exist_ok=True, parents=True)
    source.write_bytes(encode(lattice()))
    task = u.AssetImportTask()
    for key, value in dict(filename=str(source), destination_path=folder, automated=True,
                           save=False, replace_existing=False).items():
        task.set_editor_property(key, value)
    u.AssetToolsHelpers.get_asset_tools().import_asset_tasks([task])
    imported = task.get_editor_property('imported_object_paths')
    assert imported, str(source)
    t = db.load_asset(target)
    t.set_editor_property('compression_settings', u.TextureCompressionSettings.TC_GRAYSCALE)
    t.set_editor_property('srgb', False)
    t.set_editor_property('never_stream', True)
    assert db.save_loaded_asset(t, only_if_is_dirty=False)
    return t
