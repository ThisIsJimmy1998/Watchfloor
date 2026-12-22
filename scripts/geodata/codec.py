"""The baked formats of watchfloor/web/assets/geo, written and read back. docs/GEODATA.md describes them."""
import struct
import numpy as np

MARGIN = .1                      # share of a tile's width that a vector may reach outside it, on each side
SPAN = 65535 / (1 + 2 * MARGIN)
BUILDING = {"unspecified": 0, "residential": 1, "commercial": 2, "industrial": 3, "hangar": 4, "military": 5, "public": 6, "tank": 7, "terminal": 8, "roof": 9}
ROAD = {"motorway": 1, "trunk": 2, "primary": 3, "secondary": 4, "tertiary": 5, "residential": 6, "service": 7, "track": 8, "path": 9, "railway": 10}


def encode_height(metres):
    """Metres as Terrarium RGB: metres = R*256 + G + B/256 - 32768."""
    v = np.rint((np.asarray(metres, np.float64) + 32768) * 256).astype(np.int64).clip(0, 2 ** 24 - 1)
    return np.stack([v >> 16, v >> 8 & 255, v & 255], -1).astype(np.uint8)


def decode_height(rgb):
    a = np.asarray(rgb).astype(np.float64)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768


def tile_of(lon, lat, per):
    return int(np.floor(lon * per + 1e-9)), int(np.floor(lat * per + 1e-9))


def encode_vectors(records, x, y, per):
    """records: (class, value, [[lon, lat], ...]) in tile x, y. Little-endian u16 throughout, the count as u32."""
    out = [struct.pack("<I", len(records))]
    for kind, value, points in records:
        p = np.asarray(points, np.float64)
        q = np.rint((np.stack([p[:, 0] * per - x, p[:, 1] * per - y], -1) + MARGIN) * SPAN).clip(0, 65535).astype("<u2")
        out.append(struct.pack("<HH", int(kind) | min(255, max(0, int(round(value)))) << 8, len(q)) + q.tobytes())
    return b"".join(out)


def decode_vectors(data, x, y, per):
    a = np.frombuffer(data, "<u2"); n = int(a[0]) | int(a[1]) << 16; at = 2; out = []
    for _ in range(n):
        tag, count = int(a[at]), int(a[at + 1]); at += 2
        p = a[at:at + 2 * count].reshape(-1, 2) / SPAN - MARGIN; at += 2 * count
        out.append((tag & 255, tag >> 8, np.stack([(x + p[:, 0]) / per, (y + p[:, 1]) / per], -1)))
    assert at == len(a), "trailing bytes"
    return out
