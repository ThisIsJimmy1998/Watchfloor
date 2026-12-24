"""Fuse NOAA airborne return intensities and Copernicus multispectral colour offline."""

import argparse
import concurrent.futures
from pathlib import Path
from hashlib import sha256

import numpy as np
from PIL import Image
import rasterio
from rasterio.transform import from_origin
from rasterio.warp import reproject, Resampling
from scipy import ndimage as nd

from airborne import EXTENT, plan, validated

X0, Y0, X1, Y1 = EXTENT
DX = (X1 - X0) * 2
DY = (Y1 - Y0) * 2
PROJ = "EPSG:8693"
TRANSFORM = from_origin(X0 + 0.5, Y1 + 0.5, 0.5, 0.5)
N = 1000
MARGIN = 60
# The rotated game texture just crosses the southern edge at its western end.
EXTRA = 200
SOUTH = (2000, DY)


def lowpass(value, radius):
    return nd.uniform_filter(value, size=2 * radius + 1)


def rgb_source(geo):
    # Geographic 0.1-degree tiles. The source pixel centres lie half
    # a pixel inside the tile, including at the 144.9 E seam.
    images = []
    for y in (136, 135):
        row = []
        for x in (1448, 1449):
            path = geo / "2" / f"{x}_{y}.colour.webp"
            with Image.open(path) as image:
                row.append(np.asarray(image.convert("RGB")))
        images.append(np.concatenate(row, axis=1))
    return np.concatenate(images).transpose(2, 0, 1)


def colour(source, transform, shape):
    rgb = np.zeros((3, *shape), dtype="float32")
    reproject(
        source,
        rgb,
        src_crs="EPSG:4326",
        src_transform=from_origin(144.8, 13.7, 0.0001, 0.0001),
        dst_crs=PROJ,
        dst_transform=transform,
        resampling=Resampling.cubic,
    )
    return rgb


def reflectance(raw):
    # Return strength varies across flight strips. Use local contrast and
    # reject unsupported samples instead of interpolating out across water.
    weight = nd.gaussian_filter((raw > 0).astype("f4"), 0.80)
    smooth = nd.gaussian_filter(raw.astype("f4"), 0.80) / np.maximum(weight, 0.001)
    base = lowpass(smooth * weight, 16) / np.maximum(lowpass(weight, 16), 0.001)
    return smooth, base, np.clip(weight * 2, 0, 1)


def fuse(rgb, ch0, ch3, dsm, dtm):
    r, g, b = rgb
    luma = 0.30 * r + 0.59 * g + 0.11 * b
    ir, _, wi = reflectance(ch3)
    vis, vislocal, wv = reflectance(ch0)
    # One bright flight swath crosses the east end of the field. Detect
    # sustained returns above the usual channel-3 range, while retaining
    # isolated white paint. Match its gain before the high-pass filter.
    saturated = lowpass((ir > 38500).astype("f4"), 11)
    swath = np.clip((saturated - 0.16) * 1.75, 0, 1)
    boundary = np.clip((lowpass(saturated, 14) - 0.003) * 12, 0, 1)
    ir = ir / (1 + swath * 1.12)
    irlocal = lowpass(ir * wi, 16) / np.maximum(lowpass(wi, 16), 0.001)
    valid = (dsm != -32768) & (dtm > 0) & (dtm < 300)
    height = np.where(valid, (dsm * 0.01 - dtm).clip(0, 35), 0).astype("f4")
    # Bridge small no-return gaps between crowns. Preserve the larger
    # canopy breaks and avoid creating dark rings around survey dropouts.
    valid = valid.astype("f4")
    confidence = nd.gaussian_filter(valid, 0.85)
    background = lowpass(height, 8) / np.maximum(lowpass(valid, 8), 0.002)
    height = (nd.gaussian_filter(height, 0.85) + background * 0.015) / (
        confidence + 0.015
    )
    raised = np.clip((height - 1.0) / 2.0, 0, 1)
    shadow = np.clip((lowpass(height, 7) - height) * 0.09, -0.18, 0.26)
    rough = np.sqrt(np.maximum(0, lowpass(height**2, 3) - lowpass(height, 3) ** 2))
    leafy = np.clip((rough - 0.30) / 1.75, 0, 1)
    # Broad flight-dependent intensity changes do not imply changes in
    # terrain. Separate local contrast from pavement and canopy transitions.
    support3 = lowpass(wi, 7)
    strength = np.clip((ir - irlocal) / 15000, -0.65, 0.75) * wi
    green = (
        np.clip((vis - vislocal) / np.maximum(15000, vislocal * 0.81), -0.60, 0.62) * wv
    )
    near = lowpass(strength, 2)
    fine = strength - near
    detail = (
        0.34 * near + 0.48 * fine + (0.045 * support3 + 0.28 * (1 - support3)) * green
    )
    detail *= 1 - boundary * 0.67
    correction = np.clip(detail - shadow, -0.45, 0.57)
    # Multi-band support for thin concrete, asphalt and painted features.
    # Use a local spectral prior to reject flightline-dependent gain errors.
    prior = np.clip((luma - 72) / 126, 0, 1)
    normal = lowpass(vis, 1) * 0.92
    normal = support3 * vis + (1 - support3) * normal
    concrete = np.clip(
        (lowpass(24400 - normal, 2) / 10500) * wv
        + (lowpass((21800 - ir) * wi, 2) / 7600),
        -1,
        1,
    )
    concrete *= 1 - boundary * 0.83
    edge = np.clip((luma - lowpass(luma, 26)) / 65, -0.7, 0.7)
    adjusted = np.clip(
        (prior - 0.51) * 1.68 + 0.44 + 0.34 * concrete + edge * 0.14, 0, 1
    )
    open_ground = np.clip((g - 35) / 43, 0, 1) * (1 - raised * 0.9)
    # Restore regional hue with a bounded redistribution of mixed colours at
    # grass-pavement edges. Away from transitions retain the spectral base.
    support = np.clip(0.25 + np.abs(concrete), 0, 1) * open_ground
    blend = (adjusted - prior) * support
    base = rgb + np.array([151, 122, 133], dtype="f4")[:, None, None] * blend
    # Keep headroom for bright roofs and reflective paint.
    base = base - np.maximum(base - 132, 0) * 0.36
    base[0] += np.clip((g - r) / 2.5, 0, 13)
    base[2] -= np.clip((g - r) / 4, 0, 9)
    result = base + correction * np.clip(0.65 * luma + 24, 65, 170)
    forest = np.clip((g - r) / 21, 0, 1)
    # Intercept high returns at the top of the vegetation canopy or roofline.
    result += raised * ((1 - leafy) * np.clip((luma - 62) * 0.29, 0, 24) - leafy * 12)
    result += np.clip((height - lowpass(height, 10)) * 5, -25, 16) * forest
    result += np.maximum(ir - 34000, 0) * 0.00095 * wi * (1 - boundary)
    result += (1 - support3) * np.maximum(0, green - 0.24) * 85 * prior
    # Only land carries measured return contrast. Across water and voids
    # preserve the original Sentinel hue and its smooth coastal transition.
    coverage = np.clip(lowpass(valid, 12) * 3.0, 0, 1)
    result = rgb + (result - rgb) * coverage
    return np.clip(result, 2, 250).round().astype("uint8")


def check(path):
    with rasterio.open(path) as raster:
        if (raster.width, raster.height, raster.count) != (DX, DY + EXTRA, 3) or (
            raster.crs != rasterio.crs.CRS.from_string(PROJ)
            or raster.transform != TRANSFORM
        ):
            raise ValueError(f"Unexpected extent or projection in {path}")
        samples = raster.read()
        if samples.dtype != np.uint8 or samples.min() < 2 or samples.max() > 250:
            raise ValueError(f"Empty or invalid colour samples in {path}")
        if (
            sha256(samples.tobytes()).hexdigest()
            != "a19db27eb3f39fe410a233b7807c7ccd7f8e0215d30744d94c4b446c17a53840"
        ):
            raise ValueError(f"Output pixels in {path} differ from the reference bake")


def bake(directory, geo, dem):
    path = directory / "andersen.tif"
    if path.resolve() == dem.resolve():
        raise ValueError("The DEM and the RGB raster need separate directories")
    source = rgb_source(geo)
    tilelist = list(plan())
    tilepaths = []
    for name, depth, digest in tilelist:
        x, y = (int(v[:-1]) for v in name.split(".")[0].split("_")[1:])
        tile = directory / "returns" / f"{name.split('.')[0]}-L{depth}.npz"
        tilepaths.append(((x - X0) * 2, (Y1 - y) * 2, tile, digest))
    expected = {(x, y) for x in range(0, DX, N) for y in range(0, DY, N)}
    expected.add(SOUTH)
    if (
        len(tilepaths) != len(expected)
        or {(x, y) for x, y, _, _ in tilepaths} != expected
    ):
        raise ValueError("Incomplete grid in tiles.csv")
    with rasterio.open(dem) as src:
        if src.crs != rasterio.crs.CRS.from_string(PROJ) or not (
            src.bounds.left <= X0
            and src.bounds.right >= X1 + 1
            and src.bounds.top >= Y1 + 1
            and src.bounds.bottom <= Y0 - 500
        ):
            raise ValueError("Expected the northern Guam lidar DEM in EPSG:8693")
    a = np.zeros((DY + N, DX), dtype="uint16")
    b = np.zeros((DY + N, DX), dtype="uint16")
    dsm = np.full((DY + N, DX), -32768, dtype="int16")

    def assemble(info):
        i, j, tile, digest = info
        channels = validated(tile, digest)
        for dest, key in ((a, "channel0"), (b, "channel3"), (dsm, "dsm")):
            dest[j : j + N, i : i + N] = channels[key]

    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        list(pool.map(assemble, tilepaths))
    print("Point grids assembled.", flush=True)

    def render(info):
        i, j, _, _ = info
        x, y = max(0, i - MARGIN), max(0, j - MARGIN)
        cut = np.s_[y : j + N + MARGIN, x : i + N + MARGIN]
        transform = TRANSFORM * rasterio.Affine.translation(x, y)
        with rasterio.open(dem) as src:
            terrain = src.read(
                1,
                window=src.window(
                    *rasterio.transform.array_bounds(*a[cut].shape, transform)
                ),
                out_shape=a[cut].shape,
                resampling=Resampling.bilinear,
            )
        rgb = colour(source, transform, a[cut].shape)
        block = fuse(rgb, a[cut], b[cut], dsm[cut], terrain)
        return i, j, block[:, j - y : j - y + N, i - x : i - x + N]

    output = path.with_suffix(".tmp.tif")
    with rasterio.open(
        output,
        "w",
        driver="GTiff",
        crs=PROJ,
        width=DX,
        height=DY + EXTRA,
        count=3,
        dtype="uint8",
        transform=TRANSFORM,
        photometric="RGB",
        compress="deflate",
        predictor=2,
        tiled=True,
        blockxsize=256,
        blockysize=256,
    ) as writer:
        # Only one southern tile intersects the Unreal frame. Retain
        # Sentinel colour elsewhere in the 100 m padding strip.
        southern = TRANSFORM * rasterio.Affine.translation(0, DY)
        padding = colour(source, southern, (EXTRA, DX))
        writer.write(
            padding.clip(2, 250).round().astype("uint8"),
            window=rasterio.windows.Window(0, DY, DX, EXTRA),
        )
        with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
            for i, j, block in pool.map(render, tilepaths):
                h = EXTRA if j == DY else N
                writer.write(block[:, :h], window=rasterio.windows.Window(i, j, N, h))
        writer.update_tags(
            source="NOAA NGS 2020 Guam lidar. Contains modified Copernicus Sentinel data (2023–2026).",
            description="Derived intensity-colour fusion. Not a photographic or survey product.",
        )
    check(output)
    output.replace(path)
    return path


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--geo", type=Path)
    parser.add_argument("--dem", type=Path)
    parser.add_argument(
        "--check",
        action="store_true",
        help="Check decoded RGB samples without rebuilding.",
    )
    args = parser.parse_args()
    if args.check:
        check(args.directory / "andersen.tif")
        print("Guam imagery verified.")
    elif args.dem and args.geo:
        print(bake(args.directory, args.geo, args.dem))
    else:
        parser.error("Choose --check or provide --geo and --dem")
