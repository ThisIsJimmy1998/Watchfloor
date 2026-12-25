"""Ground colour atlas for the Philippine departure scenes.

Run from the project root after survey.py and Philippines/README.md setup:
    python Tools/Geography/luzon.py --data /path/to/philippine/rasters

Site geometry, colours, and vegetation follow georeferenced sources. Crop grain
is a local material sample. It does not claim survey accuracy for field edges.
The projected OSM and Overture layers are ODbL. See ATTRIBUTION.md and
Philippines/README.md for the Sentinel, canopy and drone imagery credits.
"""
import argparse
from pathlib import Path
import math

import numpy as np
from PIL import Image, ImageDraw
import rasterio
from scipy import ndimage as ndi

from survey import AREAS, FIELDS, GEO, axes, legacy, lonlat, project, write
from terrain import basis, EARTH
from parcels import add_plots


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0., 1.)
    return t * t * (3. - 2. * t)


def tile_vectors(name, layer):
    """Project uncapped vectors for distant houses omitted from the 3D mesh."""
    x0, y0, width, height, nx, ny = AREAS[name]
    a, b, _, size = FIELDS[name]
    origin, fwd, right, span = basis(a, b)
    lon, lat = lonlat(name, np.array([x0, x0 + width]), np.array([y0, y0 + height])[:, None])
    for east in range(math.floor(lon.min() * 10), math.floor(lon.max() * 10) + 1):
        for north in range(math.floor(lat.min() * 10), math.floor(lat.max() * 10) + 1):
            source = GEO / '2' / f'{east}_{north}.{layer}.bin'
            if not source.is_file():
                continue
            raw = np.fromfile(source, '<u2')
            count = int(raw[0]) + (int(raw[1]) << 16)
            if not count:
                continue
            offsets = np.empty(count, np.int64)
            k = 2
            for i in range(count):
                offsets[i] = k
                k += int(raw[k+1]) * 2 + 2
            assert k == len(raw)
            valid = np.ones((k - 2) // 2, bool)
            valid[offsets // 2 - 1] = False
            ll = raw[2:].reshape(-1, 2)[valid] * (1.2 / 65535) - .1 + (east, north)
            u, v = np.radians(ll * .1).T
            points = np.stack((np.cos(u)*np.cos(v), np.sin(u)*np.cos(v), np.sin(v)), axis=-1)
            delta = (points - origin) * EARTH
            x = (delta @ fwd - (span - size) * .5 - x0) * (nx / width)
            y = (delta @ right - y0) * (ny / height)
            lengths = raw[offsets + 1]
            starts = np.cumsum(lengths, dtype=np.int64) - lengths
            visible = ((np.minimum.reduceat(x, starts) < nx) & (np.maximum.reduceat(x, starts) > 0)
                       & (np.minimum.reduceat(y, starts) < ny) & (np.maximum.reduceat(y, starts) > 0))
            projected = np.stack((x, y), axis=-1)
            for i in np.flatnonzero(visible):
                yield int(raw[offsets[i]]), projected[starts[i]:starts[i] + lengths[i]]


def streets(name, rgb, mask, rng):
    """Supersample roads, unlit eaves and roof facets by a factor of two."""
    _, _, width, _, nx, ny = AREAS[name]
    scale = 2 * nx / width
    pavement = Image.new('L', (2*nx, 2*ny))
    pen = ImageDraw.Draw(pavement)
    widths = (3, 14, 11, 9, 8, 7, 5, 4, 3, 2, 4)
    road_count = 0
    for tag, pts in tile_vectors(name, 'roads'):
        kind = tag & 255
        if kind > 10 or len(pts) < 2:
            continue
        w = max(1, round(min(25, (tag >> 8) or widths[kind]) * scale))
        pen.line((2*pts).ravel().tolist(), 100 if kind > 8 else 220, width=w, joint='curve')
        road_count += 1
    road = np.asarray(pavement.resize((nx, ny), Image.Resampling.LANCZOS), 'f4') / 255.
    verge = ndi.gaussian_filter(road, 1.8)
    road *= mask
    rgb *= 1. - (.27 * verge * mask)[..., None]
    for i, tone in enumerate([155, 151, 140]):
        rgb[..., i] += (tone - rgb[..., i]) * road * .82
    del pavement, pen, road, verge

    # Small household roofs are the dominant source of fine urban contrast.
    roofs = Image.new('RGB', (2*nx, 2*ny))
    pen = ImageDraw.Draw(roofs)
    palette = np.array([[185,181,167], [155,157,151], [124,137,142], [144,81,69],
                        [138,116,105], [157,99,87], [98,123,146], [201,193,177],
                        [111,115,111], [183,171,160], [147,147,142]])
    roof_count = 0
    for _, pts in tile_vectors(name, 'buildings'):
        if len(pts) < 3 or np.ptp(pts, axis=0).max() > 155 * scale / 2:
            continue
        tone = palette[rng.integers(len(palette))] * rng.uniform(.73, 1.24)
        pen.polygon((2*pts).ravel().tolist(), tuple(tone.astype(int)))
        if len(pts) == 4:
            q = pts if np.linalg.norm(pts[1]-pts[0]) > np.linalg.norm(pts[2]-pts[1]) else np.roll(pts, 1, 0)
            flank = np.array((2*q[0], 2*q[1], q[1]+q[2], q[0]+q[3]))
            pen.polygon(flank.ravel().tolist(), tuple((.76*tone).astype(int)))
        roof_count += 1
    shade = roofs.convert('L').point(lambda v: 255 if v else 0)
    fill = np.asarray(shade.resize((nx, ny), Image.Resampling.BOX), 'f4') / 255.
    material = np.asarray(roofs.resize((nx, ny), Image.Resampling.BOX))
    ambient = np.clip(ndi.gaussian_filter(fill, 1.15) * 1.37, 0., 1.)
    for i in range(3):
        under = rgb[..., i]
        under *= 1. - .52 * ambient * mask
        under += .83 * mask * (material[..., i] - under * fill)
    print(name, road_count, 'streets and', roof_count, 'roof polygons', flush=True)


def cultivation(source, shape, pitch, rng):
    """Blend material details from the Pampanga survey on a jittered lattice.

    Only luminance variations inside the farm plots are useful here. Keep the
    original site's colours, road network, drainage and high-contrast hedgerows.
    The five-centimetre input is area-filtered to one metre before patch sampling.
    """
    with rasterio.open(source) as farm:
        assert farm.shape == (21012, 23465)
        data = farm.read(out_shape=(3, 1050, 1173), resampling=rasterio.enums.Resampling.average)
    aligned = Image.fromarray(data.transpose(1, 2, 0)).rotate(24, resample=Image.Resampling.BICUBIC)
    light = np.asarray(aligned.convert('L'), 'f4')
    # Coordinates in the aligned 1 m image. Exclude the river, roads and houses.
    cells = ((117,300,288,664), (415,411,652,548), (362,100,548,178),
             (465,200,665,299), (361,838,598,973), (410,273,505,515),
             (148,695,287,839), (673,439,817,606), (110,375,290,645),
             (386,421,790,541), (354,433,464,638))
    content = light - ndi.gaussian_filter(light, 8.)
    content += .34 * (light - ndi.uniform_filter(light, 64))
    content = ndi.gaussian_filter(content, .68)
    out = np.zeros(shape, 'f4')
    gain = np.zeros_like(out)
    # Variable sampling axes, falloff and spacing prevent repeated plot borders.
    for row in range(-24, shape[0]+32, 29):
        for col in range(-24, shape[1]+32, 29):
            cy, cx = np.array((row, col)) + rng.integers(-5, 6, 2)
            y0, y1 = max(0, cy-28), min(shape[0], cy+29)
            x0, x1 = max(0, cx-28), min(shape[1], cx+29)
            if x0 >= x1 or y0 >= y1:
                continue
            v, u = np.mgrid[y0:y1, x0:x1] - np.array([cy, cx])[:, None, None]
            a = rng.choice((.50, -.24, -.07, 1.28)) + rng.uniform(-.12, .12)
            s, c = math.sin(a), math.cos(a)
            west, top, east, bottom = cells[rng.integers(len(cells))]
            factor = min(pitch*rng.uniform(.66, 1.28), min(bottom-top, east-west)/74)
            margin = factor * 37
            source_x = rng.uniform(west+margin, east-margin) + factor * (c*u-s*v)
            source_y = rng.uniform(top+margin, bottom-margin) + factor * (s*u+c*v)
            grain = ndi.map_coordinates(content, (source_y, source_x), order=1)
            strength = smooth(abs(u), 28, 2) * smooth(abs(v), 28, 2)
            gain[y0:y1, x0:x1] += strength
            out[y0:y1, x0:x1] += grain * strength
    return out / np.maximum(gain, .01)


def bake(name, folder):
    x, y = axes(name)
    rng = np.random.default_rng(995 if name == 'Basa' else 753)
    pitch = x[1]-x[0]
    rgb = np.empty((len(y), len(x), 3), dtype='f4')
    z = np.empty(rgb.shape[:2], dtype='f4')
    cover = np.empty(z.shape, dtype='u1')
    for k in range(0,len(y),96):
        sl=slice(k,k+96)
        z[sl],rgb[sl],cover[sl] = legacy(name,x,y[sl])
    land = np.clip(z, 0., 1.).astype('f4')
    if name == 'Bautista':
        # A new tile begins in deep water a few hundred metres from the
        # eastern edge. Match each row's mean in adjacent strips across the
        # change of survey vintage, while retaining the offshore variations.
        span_px=round(640./pitch)
        lon, _ = lonlat(name, x[None, -span_px:], y[:, None])
        ij = np.argmax(lon >= 118.8, axis=1) + len(x) - span_px
        assert min(ij) > len(x)-span_px and max(ij) < len(x)-32
        offset = np.arange(4, 29)[None, :]
        rows = np.arange(len(y))[:, None]
        delta = rgb[rows, ij[:, None]-offset] - rgb[rows, ij[:, None]+offset]
        delta = ndi.gaussian_filter1d(delta.mean(axis=1), 12, axis=0)
        rgb[:, -span_px:] += delta[:, None, :] * (lon >= 118.8)[..., None]
    # Separate edge gain from low-frequency illumination to recover the texture
    # of the 10 m scene, with limited overshoot at dark forest/roof boundaries.
    for i, band in enumerate(rgb.transpose(2, 0, 1)):
        band += np.clip(.77*(band-ndi.gaussian_filter(band, 8/pitch)), -22., 22.)
        band += land * ((.13, .09, .015)[i] * band + (5, 3, 0)[i])
    # The runways and active ramps have dedicated geometry and material layers.
    span = FIELDS[name][-1]
    protected = smooth(np.maximum(np.maximum(-x, x-span)[None,:], abs(y[:, None])-85.), 0., 105.)
    active = land * protected.astype('f4')
    if name == 'Basa':
        crop = ndi.gaussian_filter(((cover == 40) | (cover == 30)).astype('f4'), 2.)
        grain = cultivation(folder/'Sugarcane.tif', crop.shape, pitch, rng)
        grain = np.clip(grain * 2., -40., 42.) * crop * active
        for i, rate in enumerate((1., .8, .67)):
            rgb[..., i] += rate * grain
        del crop, grain
        add_plots(rgb,cover,active,x,y)
    del z, cover
    streets(name, rgb, active, rng)
    heights = project(name, folder/(name+'-CHM.tif'), x, y)
    # Local sky occlusion follows the actual canopy estimate. Keep it isotropic
    # here because the sun direction and 3D shadows change with the watch time.
    strength = smooth(heights, 1., 8.) * land
    foliage = np.minimum(heights, 24.)
    edge = np.clip(ndi.gaussian_filter(foliage, 4/pitch) - foliage, -7., 7.)
    mass = np.clip(ndi.maximum_filter(foliage, 3) - foliage, 0., 10.)
    grain = rng.standard_normal(land.shape, dtype=np.float32)
    shadow = np.clip((.04 * edge + .024 * mass) * land, -.26, .46)
    for i, hue in enumerate((47., 75., 53.)):
        band = rgb[..., i]
        band += (hue-band) * .65 * strength
        band *= 1. - shadow
        band += grain * land * (5. + 6. * strength)
    print(name, 'sRGB ground percentiles', np.round(np.percentile(rgb[land>0], [5,50,95], axis=0)))
    write(name, rgb)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--data', type=Path, required=True)
    args = parser.parse_args()
    for field in ('Basa', 'Bautista'):
        bake(field, args.data)
