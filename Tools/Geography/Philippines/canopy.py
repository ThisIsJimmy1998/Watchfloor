"""Acquire WRI/Meta CHMv2 height estimates in their original pixel grid.

Run from the project root. Requires rasterio and NumPy. It downloads the
intersecting parts of public GeoTIFFs at build time only. See README.md.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from contextlib import ExitStack
import math
from pathlib import Path
import numpy as np
import rasterio
from rasterio.merge import merge
from rasterio.warp import transform_bounds


SITES = {
    'Basa': (120.42, 14.90, 120.54, 15.04),
    'Bautista': (118.69, 9.703, 118.842, 9.778),
    'Andersen': (144.865, 13.526, 145.02, 13.656),
    'Batanes': (121.889, 20.333, 122.053, 20.505),
    'Yalong': (109.655, 18.18, 109.728, 18.248),
    'Yulin': (109.486, 18.149, 109.607, 18.244),
    'Fiery-Cross': (112.864, 9.524, 112.921, 9.572),
    'Subi': (114.046, 10.873, 114.118, 10.958),
}
ROOT = ('https://dataforgood-fb-data.s3.amazonaws.com/forests/v2/global/'
        'dinov3_global_chm_v2_ml3/chm/')


def xy(lon, lat):
    """Web Mercator XYZ at zoom 10."""
    return (math.floor((lon + 180) * 1024 / 360),
            math.floor((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) * 512))


def tiles(bounds):
    x0, y0 = xy(bounds[0], bounds[3])
    x1, y1 = xy(bounds[2], bounds[1])
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            yield ''.join(str(((x >> i) & 1) + 2 * ((y >> i) & 1)) for i in range(9, -1, -1))


def bake(name, output):
    keys = list(tiles(SITES[name]))
    bounds = transform_bounds(4326, 3857, *SITES[name])
    path = output / (name + '-CHM.tif')
    print(name, ' '.join(keys), flush=True)
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_TIMEOUT='90',
                      GDAL_HTTP_MAX_RETRY='3', CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif'):
        with ExitStack() as stack:
            sources = [stack.enter_context(rasterio.open(ROOT + k + '.tif')) for k in keys]
            for ds in sources:
                if ds.crs.to_epsg() != 3857 or ds.dtypes != ('uint8',) or ds.shape != (32768, 32768):
                    raise ValueError(f'Unexpected CHM image format: {ds.name}')
            image, transform = merge(sources, bounds=bounds, target_aligned_pixels=True)
    temp = path.with_suffix('.part')
    with rasterio.open(temp, 'w', driver='GTiff', width=image.shape[2], height=image.shape[1],
                       crs=3857, transform=transform, count=1, dtype='uint8',
                       tiled=True, compress='deflate') as out:
        out.write(image)
        out.update_tags(source='Meta and WRI CHMv2 2026 (CC BY 4.0)', quadkeys=','.join(keys))
        out.set_band_description(1, 'Estimated canopy height in metres')
    temp.replace(path)
    counts = np.bincount(image.ravel(), minlength=256)
    print(path, image.shape, '>=3m pixels', counts[3:].sum(), 'peak', image.max(),
          '255 count', counts[255], flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('sites', nargs='*')
    parser.add_argument('--jobs', type=int, default=2)
    args = parser.parse_args()
    args.output.mkdir(exist_ok=True, parents=True)
    with ThreadPoolExecutor(args.jobs) as pool:
        list(pool.map(lambda s: bake(s, args.output), args.sites or SITES))
