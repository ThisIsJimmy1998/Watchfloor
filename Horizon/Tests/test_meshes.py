"""Check the shipped WFM1 assets independently. Run python3 Tests/test_meshes.py."""
import math
from pathlib import Path
import struct
import unittest
import zlib

MESHES = Path(__file__).resolve().parents[1] / "Unreal/Content/Watchfloor/Meshes"
VERTEX = struct.Struct("<3f3b4B")
# Opaque vertex/triangle budgets, bounds in Unreal centimetres, minimum palette size.
# Allow incidental tessellation changes while detecting missing groups and unit errors.
EXPECTED = {
    "Triton": (44796, 44116, (-778, -1998, -154), (730, 1998, 300), 15),
    "Reaper": (29111, 30008, (-561, -1008, -139), (570, 1008, 196), 14),
    "Dragon": (32841, 30684, (-1009, -678, 0), (1017, 678, 518), 15),
    "Dome": (7752, 3528, (-1400, -1400, 0), (1400, 1400, 4850), 8),
    "Support": (45680, 26336, (-6500, -863, -420), (6503, 863, 3830), 10),
    "Reef": (183164, 86296, (-166961, -41261, -300), (167251, 28892, 6150), 50),
}
WATER = (67645, 134136, (-550000, -550000, 0), (550000, 550000, 0), 3000)


def ground_samples():
    # Match FReefScene::Create placements. Dragon is rotated 90 degrees.
    for x in range(-640, -449, 38):
        for dx, dy in [(0, 5.83), (-1.92, -2.17), (1.92, -2.17)]:
            yield ((x+dx)*100, (-48+dy)*100), 400
    for x in (1370, 1450, 1530):
        for dx in (-12, 0, 12):
            yield ((x+dx)*100, -12200), 400
    for x in (530, 830, 1130):
        for dx in (-60, 0, 60):
            yield ((x+dx)*100, -12500), 0


def sample_surface(heights, a, b, c):
    """Accumulate the uppermost surface at each contact point."""
    low, high = min(a[0], b[0], c[0]), max(a[0], b[0], c[0])
    left, right = min(a[1], b[1], c[1]), max(a[1], b[1], c[1])
    for x, y in heights:
        if not (low <= x <= high and left <= y <= right):
            continue
        u, v = b[0]-a[0], b[1]-a[1]
        r, s = c[0]-a[0], c[1]-a[1]
        det = u*s-v*r
        if abs(det) < 1e-8:
            continue
        j = ((x-a[0])*s-(y-a[1])*r)/det
        k = ((y-a[1])*u-(x-a[0])*v)/det
        if min(j, k, 1-j-k) >= -1e-7:
            z = a[2]*(1-j-k)+b[2]*j+c[2]*k
            heights[x, y] = max(heights[x, y], z)


class MeshTests(unittest.TestCase):
    def test_assets(self):
        for name in EXPECTED:
            with self.subTest(asset=name):
                self.check_file(name)

    def check_file(self, name):
        packed = (MESHES / (name+".wfm")).read_bytes()
        magic, size = struct.unpack_from("<4sI", packed)
        self.assertEqual(magic, b"WFM1")
        self.assertLess(size, 64*1024*1024)
        decoder = zlib.decompressobj()
        data = decoder.decompress(packed[8:], size+1)
        self.assertTrue(decoder.eof and not decoder.unused_data)
        self.assertEqual(len(data), size)
        heights = {p: -math.inf for p, _ in ground_samples()} if name == "Reef" else {}
        offset = 0
        for part in (0, 1):
            nv, ni = struct.unpack_from("<II", data, offset)
            offset += 8
            if part and name != "Reef":
                self.assertEqual((nv, ni), (0, 0), "unexpected water geometry")
                continue
            count, tris, low, high, colors = WATER if part else EXPECTED[name]
            self.assertAlmostEqual(nv, count, delta=count*.05)
            self.assertEqual(ni % 3, 0)
            self.assertAlmostEqual(ni//3, tris, delta=tris*.05)
            end = offset + VERTEX.size*nv
            self.assertLessEqual(end+ni*4, size)
            vertices = list(VERTEX.iter_unpack(memoryview(data)[offset:end]))
            indices = struct.unpack_from(f"<{ni}I", data, end)
            offset = end+ni*4
            self.assertLess(max(indices), nv)
            self.assertEqual(len(set(indices)), nv, "unreferenced vertices")
            self.assertGreaterEqual(len({v[6:9] for v in vertices}), colors)
            for i, v in enumerate(vertices):
                if not all(map(math.isfinite, v[:3])):
                    self.fail(f"nonfinite position at vertex {i}")
                if abs(math.hypot(*v[3:6])-127) > .87:
                    self.fail(f"invalid normal at vertex {i}")
                if not any(v[6:9]) or v[9] == 0:
                    self.fail(f"missing color or roughness at vertex {i}")
                if part and (v[2] != 0 or v[3:6] != (0, 0, 127)):
                    self.fail(f"misaligned water at vertex {i}")
            for axis in range(3):
                values = [v[axis] for v in vertices]
                self.assertAlmostEqual(min(values), low[axis], delta=2)
                self.assertAlmostEqual(max(values), high[axis], delta=2)
            if name in ("Dragon", "Dome"):
                self.assertEqual(min(v[2] for v in vertices), 0)
            if name == "Dragon":
                contact = [v for v in vertices if v[2] == 0]
                for x, y in ((583, 15), (583, -15), (-217, 192), (-217, -192)):
                    self.assertTrue(any(math.hypot(v[0]-x, v[1]-y)<5 for v in contact))
            for i in range(0, ni, 3):
                a, b, c = (vertices[j] for j in indices[i:i+3])
                x, y, z = b[0]-a[0], b[1]-a[1], b[2]-a[2]
                r, s, t = c[0]-a[0], c[1]-a[1], c[2]-a[2]
                face = (y*t-z*s, z*r-x*t, x*s-y*r)
                if math.hypot(*face)<1e-7:
                    self.fail(f"degenerate triangle {i//3}")
                # Y reflection produces clockwise faces in Unreal's coordinates.
                if sum(face[k]*(a[k+3]+b[k+3]+c[k+3]) for k in range(3)) > 0:
                    self.fail(f"reversed triangle {i//3}")
                if heights:
                    sample_surface(heights, a, b, c)
        self.assertEqual(offset, size)
        if heights:
            for point, expected in ground_samples():
                self.assertAlmostEqual(heights[point], expected, delta=6.1, msg=str(point))


if __name__ == "__main__":
    unittest.main()
