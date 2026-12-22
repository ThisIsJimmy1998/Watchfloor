"""Blender source for the quay cranes. Both axes pivot at deck elevation."""

from pathlib import Path
import bpy, math, random
from mathutils import Vector as V
from math import pi, sin, cos

ROOT = Path(__file__).resolve().parent
random.seed(256)
S = (-1, 1)
p = "paint"
d = "dark"
t = "steel"
g = "glass"
y = "plant"
c = "cable"
r = "roof"
tones = {
    p: (0.98, 0.58),
    t: (0.95, 0.58),
    d: (0.7, 0.5),
    y: (0.95, 0.62),
    g: (0.5, 0.42),
    c: (0.6, 0.5),
    r: (0.94, 0.72),
}
colors = dict(zip(tones, ["cd604a", "93999d", "393d41", "304956", "e3af34", "26282a", "aeb4b9"]))


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for k, h in colors.items():
        m = bpy.data.materials.new(k)
        m.diffuse_color = (*rgb(k), 1)
        m.roughness = 0.22 if k == g else 0.67
        m.metallic = 0.5 if k in (d, t, c) else 0.14


def rgb(k):
    return [((i + 14.025) / 269.025) ** 2.4 for i in bytes.fromhex(colors[k])]


verts = []
faces = []
cols = []
mats = []


def flush(label):
    me = bpy.data.meshes.new(label)
    me.from_pydata(verts, [], faces)
    for k in colors:
        me.materials.append(bpy.data.materials[k])
    for f, i in zip(me.polygons, mats):
        f.material_index = i
    a = me.color_attributes.new(name="Color", domain="POINT", type="FLOAT_COLOR")
    for v, col in zip(a.data, cols):
        v.color = col
    ob = bpy.data.objects.new(label, me)
    bpy.context.collection.objects.link(ob)
    verts.clear()
    faces.clear()
    cols.clear()
    mats.clear()


def rod(a, b, w, k=p, h=None, n=4, f=1):
    a, b = V(a), V(b)
    u = (b - a).normalized()
    v = u.cross(V((0, 1, 0)) if abs(u.y) < 0.98 else V((0, 0, 1))).normalized()
    z = u.cross(v)
    # vertical rods use x,z as radial axes
    j = len(verts)
    tone = random.uniform(0.85, 1.08) * f
    for l, o in enumerate((a, b)):
        for i in range(n):
            q = 2 * pi * (i + 0.5) / n
            x, H, Z = o + (w * cos(q) * v + (h or w) * sin(q) * z) * (0.70710678 if n == 4 else 0.5)
            verts.append((x, -Z, H))
            shade = tone * random.uniform(0.68, 1.13) * (0.77 if not l and b.y - a.y > 0.3 else 1)
            cols.append((*[min(1, x * shade) for x in rgb(k)], 1))
    faces.extend([tuple(reversed(range(j, j + n))), tuple(range(j + n, j + n * 2))])
    for i in range(n):
        m = j + (i + 1) % n
        faces.append((j + i, m, m + n, j + i + n))
    mats.extend([list(colors).index(k)] * (n + 2))


def box(x, H, z, w, h, b, k=p, f=1):
    rod((x, H - h / 2, z), (x, H + h / 2, z), w, k, b, f=f)


def disk(x, H, z, w, h, k):
    rod((x, H - h / 2, z), (x, H + h / 2, z), w, k, n=32)


def wheel(x, H, z, w, b, k):
    rod((x, H, z - b / 2), (x, H, z + b / 2), w, k, n=12)


def rail(a, b, H, z):
    for i in range(1 + math.ceil((b - a) / 1.55)):
        box(a + min(i * 1.55, b - a), H + 0.51, z, 0.07, 1.08, 0.07, t)
    for h in (0.5, 1.04):
        box((a + b) / 2, H + h, z, b - a, 0.067, 0.067, y)


def save(name):
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / (name + ".blend")), compress=True)


reset()
for s in S:
    z = s * 5.25
    for a in S:
        x = 5 * a
        for i in (-1.17, -0.45, 0.45, 1.17):
            wheel(x + i, 0.37, z, 0.766, 0.49, d)
            for u in S:
                wheel(x + i, 0.37, z + 0.36 * u, 0.29, 0.31, t)
        box(x, 0.858, z, 3.4, 0.48, 1.15, d)
        for u in S:
            box(x, 0.593, z + u * 0.51, 3.18, 0.47, 0.102, d)
            for i in (-1.17, -0.45, 0.45, 1.17):
                wheel(x + i, 0.49, z + 0.575 * u, 0.29, 0.09, t)
        box(x, 1.16, z, 3.47, 0.16, 1.5, t)
        box(x, 1.52, z, 3.12, 0.64, 1.51, y)
        for i in range(-2, 3):
            rod(
                (x + i * 0.58 - 0.16, 1.22, z + s * 0.76),
                (x + i * 0.58 + 0.16, 1.81, z + s * 0.76),
                0.221,
                d,
                0.05,
            )
        box(x, 1.88, z, 1.57, 0.22, 1.37, d)
        flush("Equalizer bogie")
        box(x, 7.45, z, 1, 11, 1)
        for h in (2.1, 5.92, 6.23, 11.79, 13):
            box(x, h, z, 1.19, 0.142, 1.18, t if h == 5.92 else p, 0.74)
        for u in S:
            box(x + u * 0.44, 7, z, 0.104, 10, 1.12, p, 1.19)
        rod((x, 6, z), (0, 12.61, z), 0.47)
        rod((x, 6, z), (x, 12.61, 0), 0.47)
        for i in range(13):
            h = random.choice([5.87, 11.7])
            l = random.uniform(0.14, 1.62)
            box(x + random.uniform(-0.38, 0.38), h - l / 2, z + s * 0.501, 0.042, l, 0.012, p, 0.47)
        box(x, 12.55, 0, 0.93, 1.06, 11.4)
        rod((x, 12.48, z), (-x, 12.48, -z), 0.88)
        flush("Portal frame")
    box(0, 12.53, z, 11, 1.08, 0.94)
    for h in (12, 13.04):
        box(0, h, z, 11, 0.124, 1.09, p, 1.26)
    box(0, 12.51, 2 * s, 10, 1.02, 0.69)
disk(0, 13.25, 0, 6.64, 0.31, t)
disk(0, 13.77, 0, 6.21, 0.77, d)
disk(0, 14.17, 0, 6.42, 0.26, t)
for i in range(48):
    q = i * pi / 24
    box(3.12 * cos(q), 13.75, 3.12 * sin(q), 0.132, 0.42, 0.129, t, 0.64)
flush("Turntable")
for u in S:
    box(5 + u * 0.35, 8.14, 6.04, 0.09, 12.22, 0.093, t)
for i in range(38):
    box(5, 2.13 + i * 0.295, 6.04, 0.71, 0.057, 0.079, t)
for i in range(9):
    H = 3.9 + i * 1.12
    for u in S:
        rod((5 + u * 0.42, H, 5.7), (5 + u * 0.42, H, 6.62), 0.057, y)
        rod((5 + u * 0.42, H, 6.62), (5, H, 6.85), 0.057, y)
for x, z in [(5, 6.85), (5.42, 6.62), (4.58, 6.62)]:
    box(x, 8.45, z, 0.044, 9.16, 0.045, t)
box(4.14, 13.21, 4.98, 3.46, 0.18, 2, t)
rail(2.48, 5.81, 13.3, 4.04)
flush("Caged service ladder")
save("Base")
reset()
box(-2, 14.37, 0, 11, 0.28, 6.4, d)
box(-2.5, 16.58, 0, 9, 4.14, 5.37)
box(-2.5, 18.69, 0, 9.21, 0.164, 5.59, r)
for j in range(19):
    box(-6.73 + j * 0.47, 18.80, 0, 0.057, 0.074, 5.52, t)
for j in range(5):
    box(-8.22, 14.69 + j * 0.441, 0, 2.54, 0.42, 4.56, d, 1 + j * 0.13)
for z in (-1.78, 1.78):
    box(-8.16, 15.57, z, 2.61, 2.33, 0.18, t)
for s in S:
    rail(-7.42, 1.17, 14.5, 3.16 * s)
    box(-3.01, 14.51, s * 3.09, 8.84, 0.15, 0.25, p)
    for j in range(24):
        x = -6.88 + j * 0.38
        box(x, 16.58, 2.713 * s, 0.083, 4.09, 0.086, p, 1.23)
        l = random.uniform(0.24, 1.6)
        box(x + 0.071, 18.55 - l / 2, 2.685 * s, 0.051, l, 0.017, p, 0.57)
    for x in (-5.16, 0.23):
        box(x, 16.64, 2.767 * s, 1.98, 1.61, 0.14, d)
        for j in range(8):
            box(x, 15.98 + j * 0.19, 2.854 * s, 1.9, 0.087, 0.112, t)
    box(-2.43, 15.83, 2.777 * s, 1.22, 2.63, 0.162, t)
    box(-2.43, 16.32, 2.862 * s, 0.91, 0.89, 0.042, g)
    box(-2.05, 15.69, 2.9 * s, 0.219, 0.065, 0.08, y)
    box(-5, 14.15, 3 * s, 0.69, 0.193, 0.36, r)
box(-5.22, 19.06, 0, 1.83, 0.6, 1.96, t)
box(-5.22, 19.37, 0, 1.65, 0.072, 1.8, d)
for j in range(8):
    box(-5.91 + 0.198 * j, 19.44, 0, 0.071, 0.091, 1.75, r)
flush("Winch house and counterweight")
box(2.54, 15.66, 2, 2.32, 0.6, 1.88)
box(2.54, 16.75, 2, 2.24, 1.63, 1.74, g)
box(2.54, 17.66, 2, 2.74, 0.22, 2.11)
for z in (1.12, 2.88):
    for x in (2, 2.66, 3.64):
        box(x, 16.79, z, 0.106, 1.76, 0.118)
    box(2.58, 16.28, z, 2.27, 0.077, 0.123, t)
    rod((3.39, 14.46, z), (3.39, 15.51, z), 0.19, d)
box(3.66, 16.76, 2, 0.094, 1.63, 0.079, t)
flush("Glazed cab")
run = 38 * cos(0.62)
rise = 38 * sin(0.62)
tip = 1 + run
H = 18 + rise
for s in S:
    z = s * 1.1
    for x in (-5, 1):
        rod((x, 18, z), (-2, 28, z), 0.451)
    for h in (21, 24, 26):
        box(-2, h, z, 6 - 0.6 * (h - 18), 0.19, 0.23)
    for x, h in ((tip, H), (1 + run * 0.62, 18 + rise * 0.62 + 1.28)):
        rod((-2, 28, z), (x, h, z), 0.117, c)
    for x, h in ((-2, 28), (tip, H), (1, 18.25)):
        wheel(x, h, z, 1.05, 0.48, d)
        wheel(x, h, z, 0.806, 0.56, p)
        wheel(x, h, z, 0.28, 0.64, t)
    rod((tip, H, z * 0.48), (tip, 11.83, z * 0.48), 0.113, c)
    rod((tip + 0.32, H, z * 0.32), (tip + 0.32, 11.83, z * 0.32), 0.092, c)

    def point(i, high=0):
        a = i / 20
        return (1 + run * a, 18 + rise * a + high * min(2.28, 0.31 + 3.35 * (1 - a)), z)

    for a, b in ((0, 8), (8, 16), (16, 20)):
        for h in (0, 1):
            rod(point(a, h), point(b, h), 0.322 if not h else 0.243)
    for i in range(20):
        rod(point(i, i % 2), point(i + 1, 1 - i % 2), 0.153)
        if i % 4 == 0:
            for h in (0, 1):
                box(*point(i, h), 0.54, 0.52, 0.436, p, 0.79)
            rod(point(i), point(i, 1), 0.18)
        if s == 1:
            x, v, _ = point(i)
            rod((x, v, -z), point(i), 0.167)
            a, b, _ = point(i + 1)
            rod((x, v, z * (-1) ** i), (a, b, -z * (-1) ** i), 0.126)
            if i % 2 == 0:
                x, v, _ = point(i, 1)
                rod((x, v, -z), point(i, 1), 0.133)
    flush("Lattice jib and stays")
box(-2, 28, 0, 0.49, 0.48, 2.72, d)
box(tip, H, 0, 1.58, 1.21, 1.84)
box(tip, H + 0.73, 0, 0.284, 0.32, 0.29, y)
box(tip, 11.62, 0, 1.12, 0.89, 1.44, d)
for s in S:
    wheel(tip, 11.64, 0.72 * s, 0.763, 0.123, y)
    wheel(tip, 11.64, 0.81 * s, 0.323, 0.116, t)
disk(tip, 11.09, 0, 0.59, 0.39, y)
for i in range(10):

    def hook(j):
        return (tip + 0.342 * sin(0.475 * j), 10.61 + 0.37 * cos(0.475 * j), 0)

    rod(hook(i), hook(i + 1), 0.18, y, n=7)
flush("Reeving and lifting block")
save("Upper")
