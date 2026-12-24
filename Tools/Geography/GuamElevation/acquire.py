"""Build a north-up 1 m Guam DEM from NOAA's archived 2020 lidar tiles."""

import argparse
import hashlib
from pathlib import Path
import subprocess
import tempfile

import rasterio
from rasterio.merge import merge


SOURCE = "https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/dem/NGS_Guam_topobathy_DEM_2020_9323/"
BOUNDS = (265000, 1495000, 279712, 1511469)
NODATA = -999999.0
CRS = 8693
MANIFEST = Path(__file__).with_name("tiles.sha256")
PIXEL_SHA256 = "495fbf2a7b0d3798eaa2e65043121a217bf03a0de47306c5f0b8fc4019f113cb"


def verify_file(path, digest):
    with path.open("rb") as source:
        actual = hashlib.file_digest(source, "sha256").hexdigest()
    if actual != digest:
        raise ValueError(f"{path} differs from the archived NOAA file. Check the source before rebuilding.")


def acquire(directory, offline):
    tiles = []
    for line in MANIFEST.read_text().splitlines():
        digest, name = line.split()
        target = directory / name
        if target.is_file():
            verify_file(target, digest)
        elif offline:
            raise FileNotFoundError(target)
        else:
            print("Downloading", name, flush=True)
            with tempfile.TemporaryDirectory(dir=directory) as temp:
                part = Path(temp) / name
                subprocess.run(
                    ["curl", "--fail", "--silent", "--show-error", "--retry", "3",
                     "--output", str(part), SOURCE + name],
                    check=True,
                )
                verify_file(part, digest)
                part.replace(target)
        with rasterio.open(target) as src:
            if (src.crs.to_epsg() != CRS or src.nodata != NODATA or src.res != (1, 1)
                    or src.dtypes != ("float32",) or src.tags().get("AREA_OR_POINT") != "Point"):
                raise ValueError(f"Unexpected tile layout in {name}")
        tiles.append(target)
    return tiles


def check(path):
    # Hash uncompressed samples, independent of TIFF block and compression options.
    digest = hashlib.sha256()
    with rasterio.open(path) as src:
        if (src.bounds != BOUNDS or src.crs.to_epsg() != CRS or src.nodata != NODATA
                or src.res != (1, 1) or src.dtypes != ("float32",)
                or src.tags().get("AREA_OR_POINT") != "Point"):
            raise ValueError("Unexpected Andersen mosaic grid")
        for row in range(0, src.height, 256):
            strip = src.read(1, window=((row, min(row + 256, src.height)), (0, src.width)))
            digest.update(strip.astype("<f4", copy=False).tobytes())
    if digest.hexdigest() != PIXEL_SHA256:
        raise ValueError(f"Mosaic sample check failed for {path}")
    print("Verified mosaic samples", digest.hexdigest(), flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="Destination for NOAA tiles and andersen.tif")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--offline", action="store_true", help="Only use previously downloaded tiles")
    mode.add_argument("--check", action="store_true", help="Verify the mosaic without downloading or writing")
    args = parser.parse_args()
    output = args.directory / "andersen.tif"
    if args.check:
        check(output)
        return
    args.directory.mkdir(parents=True, exist_ok=True)
    tiles = acquire(args.directory, args.offline)
    with tempfile.TemporaryDirectory(dir=args.directory) as temp:
        mosaic = Path(temp) / output.name
        merge(tiles, bounds=BOUNDS, res=1, nodata=NODATA, dst_path=mosaic,
              dst_kwds=dict(tiled=True, compress="DEFLATE", predictor=3,
                            zlevel=4, num_threads=2))
        with rasterio.open(mosaic, "r+") as dst:
            dst.update_tags(AREA_OR_POINT="Point", VERTICAL_DATUM="GUVD04 (GEOID12B)",
                            SOURCE="Mosaic derived from NOAA NGS 2020 Guam Topobathy Lidar DEM, ID 9323")
            dst.set_band_unit(1, "m")
        check(mosaic)
        mosaic.replace(output)
    print("Wrote", output)


if __name__ == "__main__":
    main()
