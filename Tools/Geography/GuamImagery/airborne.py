"""Download public 2020 NOAA airborne lidar over Andersen, Guam, for offline rendering."""

import argparse
import concurrent.futures
import csv
from hashlib import sha256
import re
import time
from pathlib import Path

import laspy
import numpy as np
import requests
from laspy.copc import load_octree_for_query

SOURCE = "https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid12b/9322/"
EXTENT = 273000, 1500500, 279000, 1505000


class Ranges:
    """Small HTTP range cache for the header, hierarchy and selected COPC levels."""

    def __init__(self, name):
        self.cache = []
        self.url = SOURCE + name
        self.session = requests.Session()
        self.offset = 0
        self.download(0, 8192)

    def download(self, start, end):
        for i in range(4):
            try:
                r = self.session.get(
                    self.url,
                    headers={"Range": f"bytes={start}-{end-1}"},
                    timeout=(10, 80),
                )
                r.raise_for_status()
                if r.status_code != 206 or not r.headers.get(
                    "Content-Range", ""
                ).startswith(f"bytes {start}-"):
                    raise ValueError(f"No byte ranges from {self.url}")
                self.cache.append((start, r.content))
                return
            except requests.RequestException:
                if i == 3:
                    raise
                time.sleep(2**i)

    def read(self, length):
        start, end = self.offset, self.offset + length
        for offset, content in self.cache:
            if offset <= start and end <= offset + len(content):
                self.offset = end
                return content[start - offset : end - offset]
        self.download(start, end)
        content = self.cache[-1][1]
        if len(content) != length:
            raise EOFError(self.url)
        self.offset = end
        return content

    def seek(self, offset, whence=0):
        if whence == 0:
            self.offset = offset
        elif whence == 1:
            self.offset += offset
        else:
            raise ValueError(whence)
        return self.offset

    def tell(self):
        return self.offset

    def close(self):
        self.session.close()


def plan():
    """The 109 COPC names from NOAA's 9322 index, with exact level selections."""
    with Path(__file__).with_name("tiles.csv").open() as f:
        for row in csv.DictReader(f):
            name = row["name"]
            if not re.fullmatch(r"\d{8}_\d{6}e_\d{7}n\.copc\.laz", name):
                raise ValueError(f"Invalid COPC filename {name}")
            yield name, int(row["depth"]), row["sha256"]


def grid_hash(data):
    digest = sha256()
    for key in ("channel0", "channel3", "dsm"):
        digest.update(
            data[key].astype("<i2" if key == "dsm" else "<u2", copy=False).tobytes()
        )
    return digest.hexdigest()


def validated(path, expected):
    with np.load(path) as data:
        arrays = {k: data[k] for k in ("channel0", "channel3", "dsm")}
    if grid_hash(arrays) != expected:
        raise ValueError(f"Unexpected point samples in {path}")
    return arrays


def collect(name, depth, expected, output, offline):
    tile = output / f"{name.split('.')[0]}-L{depth}.npz"
    if tile.exists():
        validated(tile, expected)
        return
    if offline:
        raise FileNotFoundError(tile)
    t = time.monotonic()
    remote = Ranges(name)
    with laspy.CopcReader(remote) as reader:
        levels = range(depth + 1)
        nodes = load_octree_for_query(
            reader.source, reader.copc_info, reader.root_page, level_range=levels
        )
        requests_needed = []
        for node in sorted(nodes, key=lambda node: node.offset):
            if requests_needed and node.offset <= requests_needed[-1][1] + 32768:
                requests_needed[-1][1] = node.offset + node.byte_size
            else:
                requests_needed.append([node.offset, node.offset + node.byte_size])
        for start, end in requests_needed:
            remote.download(start, end)
        p = reader.query(level=levels)
        ok = np.isin(p.classification, [1, 2]) & (p.return_number == 1)
        x, y, z = (np.asarray(v)[ok] for v in (p.x, p.y, p.z))
        data = dict(
            x=np.rint((x - EXTENT[0]) * 100).astype("i4"),
            y=np.rint((y - EXTENT[1]) * 100).astype("i4"),
            z=np.rint(z * 100).astype("i2"),
            intensity=p.intensity[ok],
            channel=np.asarray(p.scanner_channel)[ok],
        )
        data = grid(data, name)
        if grid_hash(data) != expected:
            raise ValueError(f"Source data changed for {name}")
        temp = tile.with_suffix(".tmp.npz")
        np.savez(temp, **data)
        temp.replace(tile)
        print(
            f"{name} L{depth} {ok.sum()} first returns {sum(len(b) for _,b in remote.cache)/1e6:.1f} MB {time.monotonic()-t:.1f}s",
            flush=True,
        )


def grid(p, name):
    """Register first returns to 50 cm pixels in the NOAA projection."""
    x0, y0 = (int(v[:-1]) for v in name.split(".")[0].split("_")[1:])
    col = (p["x"] - 100 * (x0 - EXTENT[0])) // 50
    row = (100 * (y0 - EXTENT[1]) - p["y"] - 1) // 50
    # NOAA tiles include a small systematic sub-metre offset at their border.
    col -= 1
    row += 1
    idx = np.clip(row, 0, 999) * 1000 + np.clip(col, 0, 999)
    result = {}
    for i in (0, 3):
        keep = (p["channel"] == i) & (p["intensity"] > 0)
        cell, intensity = idx[keep], p["intensity"][keep]
        count = np.bincount(cell, minlength=1000000)
        total = np.bincount(cell, weights=intensity, minlength=1000000)
        values = (total / np.maximum(count, 1)).astype("uint16")
        result[f"channel{i}"] = values.reshape(1000, 1000)
    zmax = np.full(1000000, -32768, dtype="int16")
    np.maximum.at(zmax, idx, p["z"])
    result["dsm"] = zmax.reshape(1000, 1000)
    return result


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("directory", type=Path)
    args.add_argument("--workers", type=int, default=4)
    args.add_argument(
        "--offline",
        action="store_true",
        help="Verify cached returns without network access.",
    )
    a = args.parse_args()
    a.directory.mkdir(parents=True, exist_ok=True)
    work = list(plan())
    print(f"Checking {len(work)} NOAA airborne lidar tiles.", flush=True)
    failures = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=a.workers) as pool:
        futures = {
            pool.submit(collect, name, depth, digest, a.directory, a.offline): name
            for name, depth, digest in work
        }
        for f in concurrent.futures.as_completed(futures):
            if f.exception():
                failures.append(futures[f])
                print(futures[f], f.exception(), flush=True)
    if failures:
        raise SystemExit(f"Repeat to retry {len(failures)} failed tiles.")


if __name__ == "__main__":
    main()
