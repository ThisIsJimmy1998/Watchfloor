"""Rebuild ShipHall.blend in bpy. Metres in game axes, centre at grade, doors face +Z."""

from pathlib import Path
from math import sin, cos, pi
from random import Random

import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
uniform = Random(599).uniform
palette = dict(
    render="a9a59a",
    roofGrey="aeb4b9",
    door="7b8288",
    glass="2d3f4b",
    steel="8a9096",
    galv="b9bec2",
    dark="33373b",
    void="16181a",
    plant="e0a21c",
    roofFlat="8d8a80",
    white="e7e8e3",
    roofDark="4d555c",
)
materials = {}
for key, tint in palette.items():
    mat = materials[key] = bpy.data.materials.new(key)
    mat.diffuse_color = (*[((v / 255 + 0.055) / 1.055) ** 2.4 for v in bytes.fromhex(tint)], 1)
    mat.roughness = dict(glass=0.26, galv=0.44, roofGrey=0.59, steel=0.5).get(key, 0.78)
    mat.metallic = dict(galv=0.48, steel=0.38, roofGrey=0.18, door=0.16).get(key, 0.02)
    mat.use_nodes = True
    tree = mat.node_tree
    attr = tree.nodes.new("ShaderNodeVertexColor")
    attr.layer_name = "Color"
    attr.location = (-350, 240)
    shader = tree.nodes["Principled BSDF"]
    tree.links.new(attr.outputs["Color"], shader.inputs["Base Color"])
    shader.inputs["Roughness"].default_value = mat.roughness
    shader.inputs["Metallic"].default_value = mat.metallic

points, faces, colors, finishes = [], [], [], []


def face(m, corners, value=1):
    i = len(points)
    faces.append(range(i, i + len(corners)))
    finishes.append(m)
    for j, (x, y, z) in enumerate(corners):
        points.append((x, -z, y))
        v = value[j] if isinstance(value, tuple) else value
        colors.append((*[v * c for c in materials[m].diffuse_color[:3]], 1))


def group(name):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], faces)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    keys = sorted(set(finishes))
    for key in keys:
        mesh.materials.append(materials[key])
    for f, m in zip(mesh.polygons, finishes):
        f.material_index = keys.index(m)
    layer = mesh.color_attributes.new(name="Color", type="FLOAT_COLOR", domain="POINT")
    layer.data.foreach_set("color", [v for color in colors for v in color])
    mesh.update()
    for data in (points, faces, colors, finishes):
        data.clear()


def box(m, x, y, z, w, h, d, v=1):
    p = [(x + a * w / 2, y + b * h, z + c * d / 2) for c in (-1, 1) for b in (0, 1) for a in (-1, 1)]
    for ids in ((4, 5, 7, 6), (1, 0, 2, 3), (0, 4, 6, 2), (5, 1, 3, 7), (2, 6, 7, 3), (0, 1, 5, 4)):
        face(m, [p[i] for i in ids], v)


def panel(m, x, y, z, w, h, s=1, v=1, end=False):
    p = [(x - w / 2, y, z), (x + w / 2, y, z), (x + w / 2, y + h, z), (x - w / 2, y + h, z)]
    if end:
        p = [(c, b, a) for a, b, c in p]
        s = -s
    face(m, p[::s], v)


# Elliptical vault. Salt collects along sheet laps and in the eave channels.
N = 28


def arch(x, i, r=0):
    a = i * pi / N
    return x, 22 + (7 + 0.08 * r) * sin(a), (35.4 + 0.1 * r) * cos(a)


def strip(x, u, r, t, scale):
    for i in range(N):
        v = scale * uniform(0.96, 1.04)
        k = 0.71 if i in (0, N - 1) else 0.89 if i % 5 == 0 else 1
        face(
            "roofGrey",
            [arch(x, i, r), arch(u, i, t), arch(u, i + 1, t), arch(x, i + 1, r)],
            (v * k * 0.85, v * k, v, v * 0.85),
        )


for j in range(120):
    x = j - 60
    k = uniform(0.94, 1.16)
    strip(x, x + 1, 0, 0, k)
# Folded sheet edges, interrupted repair runs and oxide bleeding from joints.
for j in range(119):
    x = j - 59
    for i in range(1, N - 1):
        if j % 8 == 3:
            continue
        face(
            "roofGrey",
            [
                arch(x - 0.065, i, 0.28),
                arch(x + 0.065, i, 0.28),
                arch(x + 0.065, i + 1, 0.28),
                arch(x - 0.065, i + 1, 0.28),
            ],
            0.67,
        )
for j in range(75):
    x = uniform(-59, 59)
    i = int(uniform(2, 10))
    if j % 2:
        i = N - i
    step = -1 if i < N / 2 else 1
    w = uniform(0.035, 0.19)
    face(
        "roofFlat",
        [
            arch(x - w, i, 0.58),
            arch(x + w, i, 0.58),
            arch(x + w * 0.15, i + step, 0.58),
            arch(x - w * 0.15, i + step, 0.58),
        ][::-step],
        (0.58, 0.74, 1.35, 1.35) if step < 0 else (1.35, 1.35, 0.74, 0.58),
    )
for x, i, n in [(-51, 7, 3), (-27, 19, 4), (5, 6, 2), (31, 20, 3), (47, 11, 2)]:
    for j in range(n):
        for a in range(i, i + 3):
            face(
                "galv",
                [
                    arch(x + j, a, 0.68),
                    arch(x + j + 1, a, 0.68),
                    arch(x + j + 1, a + 1, 0.68),
                    arch(x + j, a + 1, 0.68),
                ],
                uniform(1.02, 1.19),
            )
for x in range(-60, 61, 8):
    w = 0.4 if abs(x) == 60 else 0.175
    strip(x - w, x - w, 0, 1, 0.56)
    strip(x - w, x + w, 1, 1, 0.87)
    strip(x + w, x + w, 1, 0, 0.62)
for s in (-1, 1):
    for i in range(N):
        p = [(60.4 * s, 22, 0), arch(60.4 * s, i), arch(60.4 * s, i + 1)]
        face("roofGrey", p[::-s], uniform(0.8, 0.94))
    box("dark", 60.2 * s, 21.9, 0, 0.4, 0.1, 70.72)
    box("roofDark", 0, 21.52, s * 35.18, 120.8, 0.48, 0.62)
    box("galv", 0, 21.85, s * 35.37, 120.8, 0.15, 0.24)
group("Rolled zinc | vault and transverse caps")

# Three exterior walls, header and recessed opening.
box("render", 0, 0, -3, 120, 22, 64)
for s in (-1, 1):
    box("render", s * 34.5675, 0, 32, 50.865, 22, 6)
box("render", 0, 17.16, 32, 18.27, 4.84, 6)
box("void", 0, 0.01, 29.1, 18.27, 17.15, 0.1)
box("dark", 0, 0, 32.1, 18.27, 0.08, 6)
for s in (-1, 1):
    box("dark", s * 9.04, 0, 32, 0.19, 17.16, 6)
    for z in (30, 32, 34):
        box("steel", s * 8.87, 0, z, 0.18, 17, 0.21, 0.23)
        box("steel", s * 6, 0.08, z, 0.2, 0.045, 1.98, 0.6)
    box("plant", s * 8.91, 0, 34.94, 0.38, 2.3, 0.38)
    for i in range(3):
        box("dark", s * 8.91, 0.32 + i * 0.65, 34.94, 0.4, 0.28, 0.4)
box("dark", 0, 16.78, 32, 18.27, 0.38, 6)
group("Shell | loading throat and wheel guards")

for end, span in ((True, 70), (False, 120)):
    for s in (-1, 1):
        start = 17.2 if not end and s == 1 else 0
        plane = s * (60 if end else 35)
        for j in range(span):
            x = j - span / 2 + 0.5
            k = uniform(0.91, 1.08)
            panel(
                "render",
                x,
                start,
                plane + s * 0.015,
                1,
                22 - start,
                s,
                (0.64 * k, 0.7 * k, k, 0.87 * k),
                end,
            )
            panel("render", x - 0.44, start, plane + s * 0.036, 0.115, 22 - start, s, 0.61, end)
        if end:
            for z in range(-35, 36, 7):
                box("galv", plane + s * 0.09, 0, z, 0.22, 22, 0.3, 0.8)
            box("steel", plane + s * 0.15, 21.41, 0, 0.34, 0.59, 70.7)
            for j in range(10):
                z = -31.5 + j * 7
                panel("dark", z, 17.6, plane + s * 0.07, 5.9, 2.8, s, end=True)
                for b in range(-2, 3):
                    panel(
                        "glass",
                        z + 1.11 * b,
                        17.76,
                        plane + s * 0.09,
                        1,
                        2.45,
                        s,
                        (1.5, 1.42, 0.6, 0.62),
                        True,
                    )
                box("galv", plane + s * 0.16, 17.48, z, 0.37, 0.14, 6)
        else:
            for j in range(17):
                x = (j - 8) * 120 / 17
                box("galv", x - 3.17, start, plane + s * 0.09, 0.23, 21.5 - start, 0.2, 0.81)
                panel("dark", x, 17.6, plane + s * 0.12, 5.32, 2.75, s)
                for b in range(4):
                    panel(
                        "glass",
                        x + (b - 1.5) * 1.29,
                        17.7,
                        plane + s * 0.14,
                        1.19,
                        2.54,
                        s,
                        (1.58, 1.48, 0.72, 0.64),
                    )
                panel("galv", x, 17.6, plane + s * 0.17, 0.17, 2.75, s)
                panel("steel", x, 19.38, plane + s * 0.18, 5.32, 0.1, s)
                box("galv", x, 17.51, plane + s * 0.16, 5.5, 0.12, 0.38)
for x in range(-56, 57, 14):
    box("galv", x, 0, -35.24, 0.24, 21.62, 0.24, 0.82)
    for y in (1, 7, 14, 20):
        box("steel", x, y, -35.24, 0.34, 0.14, 0.35)
    if x in (-42, 0, 42):
        box("dark", x + 4, 0, -35.1, 5.5, 5.3, 0.15)
        for j in range(18):
            panel("door", x + 4, j * 0.28, -35.2, 5.16, 0.25, -1)
        box("galv", x + 4, 5.21, -35.26, 5.72, 0.26, 0.46)
group("Fluted cladding | clerestories")

box("steel", 0, 17.16, 35.3, 134, 0.5, 0.5)
box("dark", 0, 17.06, 35.55, 134, 0.12, 0.5)
for i, x in enumerate((-52.635, -23.635, 23.635, 52.635)):
    z = 35.45 + 0.35 * (i % 2)
    box("door", x, 0, z - 0.15, 29, 17.16, 0.3)
    for j in range(40):
        panel(
            "door",
            x + (j - 19.5) * 0.725,
            0,
            z + 0.016,
            0.71,
            17,
            1,
            (0.51, 0.64, uniform(0.94, 1.2), 0.92),
        )
    for j in range(-2, 3):
        u = x + j * 5.8
        panel("dark", u, 12.44, z + 0.04, 4.49, 2.2)
        for k in range(-1, 2):
            panel("glass", u + k * 1.426, 12.54, z + 0.06, 1.33, 2, 1, (1.6, 1.52, 0.78, 0.67))
        box("galv", u - 2.668, 0, z + 0.09, 0.21, 16.5, 0.16)
        box("galv", u, 12.35, z + 0.11, 4.55, 0.13, 0.2)
    for y in (0.36, 6.2, 16.45):
        box("steel", x, y, z + 0.1, 29, 0.2, 0.22, 0.77)
    for s in (-1, 1):
        box("galv", x + s * 14.37, 0, z + 0.12, 0.26, 17.13, 0.26)
        box("dark", x + s * 13, 0.18, z + 0.12, 1.8, 0.61, 0.24)
        panel("plant", x + s * 13, 0.32, z + 0.247, 1.58, 0.32)
    group("Track %d | sliding leaf %d" % (1 + i % 2, i + 1))

box("render", -64.95, 0, 0, 9.9, 7.92, 56)
box("roofFlat", -65, 7.92, 0, 9, 0.04, 55)
for s in (-1, 1):
    box("render", -65 + s * 4.77, 7.92, 0, 0.46, 0.31, 56)
    box("render", -65, 7.92, 27.76 * s, 9.1, 0.31, 0.46)
    box("door", -65, 0, s * 28.04, 5, 4.6, 0.12)
    for j in range(12):
        panel("steel", -65, 0.3 + j * 0.36, s * 28.12, 5, 0.09, s, 0.52)
    box("roofDark", -65, 4.72, s * 28.55, 5.7, 0.2, 1.2)
for j in range(-5, 6):
    z = j * 5
    box("roofFlat", -65, 7.96, z, 8.97, 0.02, 0.1, 0.5)
    panel("glass", z, 4.3, -69.94, 4, 1.8, -1, (0.66, 0.71, 1.42, 1.4), True)
    for k in (-1, 0, 1):
        panel("galv", z + k, 4.3, -69.98, 0.1, 1.8, -1, end=True)
for z in (-19, -13, 12, 18):
    box("dark", -65, 7.98, z, 3.95, 0.24, 3.4)
    box("galv", -65, 8.22, z, 3.69, 1.38, 3.22)
    for i in (-1, 1):
        x = -65 + i * 0.88
        box("dark", x, 9.6, z, 1.55, 0.04, 2.8)
        for k in range(-4, 5):
            box("steel", x, 9.64, z + 0.3 * k, 1.55, 0.08, 0.14)
    box("steel", -62, 8, z, 2.4, 0.62, 1.1)
box("steel", -60.82, 8, 0, 0.72, 0.7, 39)
group("Service annex | ducts and cooling units")

bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).with_name("ShipHall.blend")), compress=True)
