"""Rebuild the waterline dock caisson with bpy. All dimensions in metres."""

from math import cos, sin, tau
from pathlib import Path
from random import Random

import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
rng = Random(711)
materials = {}
for name, rough, metal in [
    ("plate", 0.68, 0.27),
    ("galv", 0.52, 0.61),
    ("rubber", 0.85, 0),
    ("safety", 0.57, 0.16),
]:
    m = bpy.data.materials.new(name)
    m.roughness, m.metallic = rough, metal
    m.use_nodes = True
    n = m.node_tree.nodes.new("ShaderNodeVertexColor")
    n.layer_name = "Color"
    bs = m.node_tree.nodes.get("Principled BSDF")
    bs.inputs["Roughness"].default_value = rough
    bs.inputs["Metallic"].default_value = metal
    m.node_tree.links.new(n.outputs[0], bs.inputs[0])
    materials[name] = m

faces = []
dark = "30383d"
iron = "515a60"
salt = "a7acad"
gold = "dfa846"
seal = "23282b"
rust = "754937"


def face(points, color, mat="plate", shades=None):
    rgb = [((v + 14.025) / 269.025) ** 2.4 for v in bytes.fromhex(color)]
    colors = [tuple(c * k for c in rgb) + (1,) for k in shades or [1] * len(points)]
    faces.append((points, colors, mat))


def finish_mesh(name):
    mesh = bpy.data.meshes.new(name)
    vertices, polys, colors, indices = {}, [], [], []
    for points, rgba, mat in faces:
        polys.append([vertices.setdefault(p, len(vertices)) for p in points])
        colors.extend(rgba)
        indices.append(list(materials).index(mat))
    mesh.from_pydata(list(vertices), [], polys)
    for m in materials.values():
        mesh.materials.append(m)
    mesh.polygons.foreach_set("material_index", indices)
    attr = mesh.color_attributes.new(name="Color", type="FLOAT_COLOR", domain="CORNER")
    attr.data.foreach_set("color", [c for pixel in colors for c in pixel])
    mesh.update()
    bpy.context.collection.objects.link(bpy.data.objects.new(name, mesh))
    faces.clear()


def prism(loop, z, height, color, mat="plate"):
    lo, hi = [[(x, y, h) for x, y in loop] for h in (z, z + height)]
    face(lo[::-1], color, mat)
    face(hi, color, mat)
    for i in range(len(lo)):
        face([lo[i - 1], lo[i], hi[i], hi[i - 1]], color, mat, [0.65, 0.65, 1, 1])


def box(x, y, z, w, d, h, color, mat="plate", cut=0):
    a, b, l, r = x - w / 2, x + w / 2, y - d / 2, y + d / 2
    loop = [(a, l), (b, l), (b, r), (a, r)]
    if cut:
        c = cut
        loop = [
            (a + c, l),
            (b - c, l),
            (b, l + c),
            (b, r - c),
            (b - c, r),
            (a + c, r),
            (a, r - c),
            (a, l + c),
        ]
    prism(loop, z, h, color, mat)


def drum(x, y, z, radius, height, color, mat="plate", n=12):
    prism(
        [(x + radius * cos(i * tau / n), y + radius * sin(i * tau / n)) for i in range(n)],
        z,
        height,
        color,
        mat,
    )


def deck(x, y, z, w, d, color, mat="plate"):
    face(
        [(x + i * w / 2, y + j * d / 2, z) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))], color, mat
    )


# Continuous dark gasket behind stepped steel courses and sacrificial rubbing strips.
box(0, 0, -1.3, 41.6, 6.52, 5.73, dark, cut=0.15)
box(0, 0, 4.43, 41.6, 6.91, 0.14, "646c71", cut=0.12)
for s in (-1, 1):

    def paint(coords, depth, color, light, mat="plate"):
        points = [(x, s * depth, z) for x, z in coords]
        face(points[::-s], color, mat, light[::-s])

    for i in range(10):
        x = -18.45 + i * 4.1
        for z, h, color in [
            (-1.3, 1.4, "663f35"),
            (0.10, 0.53, "354040"),
            (0.63, 1.83, "555e66"),
            (2.46, 1.93, "586169"),
        ]:
            gain = rng.uniform(0.89, 1.09)
            paint(
                [(x - 2.04, z), (x + 2.04, z), (x + 2.04, z + h - 0.018), (x - 2.04, z + h - 0.018)],
                3.265,
                color,
                [0.66 * gain, 0.72 * gain, gain, 0.9 * gain],
            )
        for j in range(12):
            a = x - 2.05 + j * 4.1 / 12
            b = a + 4.1 / 12
            paint(
                [(a, 0.34), (b, 0.34), (b, rng.uniform(0.58, 0.74)), (a, rng.uniform(0.56, 0.8))],
                3.268,
                "82755a",
                [0.18, 0.2, 0.5, 0.63],
            )
        for j in range(5):
            a = x + rng.uniform(-1.95, 1.95)
            z = rng.choice([4.37, 2.44, 0.64])
            w = rng.uniform(0.02, 0.14)
            paint(
                [(a, z - rng.uniform(0.26, 1.31)), (a + w, z - 0.16), (a + w, z), (a, z)],
                3.272 + j * 0.001,
                rust,
                [0.45, 0.76, 1, 0.95],
            )
    for z in (0.65, 2.455, 4.35):
        box(0, s * 3.31, z, 41.15, 0.105, 0.085, iron)
    for j in range(-5, 6):
        a = j * 4.1
        box(a, s * 3.35, 0.37, 0.105, 0.16, 3.99, "454e52")
        box(a, s * 3.44, 0.37, 0.23, 0.06, 3.99, "636c70")
        if j in (-5, -3, 3, 5):
            box(a, s * 3.455, 0.11, 0.32, 0.06, 4.26, seal, "rubber")
            for k in range(4):
                z = 2.78 + 0.39 * k
                paint(
                    [(a - 0.15, z), (a + 0.15, z + 0.13), (a + 0.15, z + 0.33), (a - 0.15, z + 0.2)],
                    3.5,
                    gold,
                    [0.7, 0.8, 1, 1],
                    "safety",
                )
    for x in (-17.6, 17.6):
        for dx in (-0.29, 0.29):
            box(x + dx, s * 3.424, 0.26, 0.065, 0.07, 5.02, gold, "safety")
        for j in range(15):
            box(x, s * 3.43, 0.4 + j * 0.288, 0.58, 0.05, 0.046, salt, "galv")
        for j in range(17):
            deck_x = x - 0.64
            z = 0.49 + 0.2 * j
            w = 0.24 if j % 5 == 0 else 0.12
            paint(
                [(deck_x, z), (deck_x + w, z), (deck_x + w, z + 0.065), (deck_x, z + 0.065)],
                3.282,
                "dedcc8",
                [1] * 4,
                "safety",
            )
finish_mesh("01  |  Ballast body • tide marks and access")

# Galvanized bridge panels with darker traffic paths and slotted side drains.
for i in range(20):
    x = -19.76 + 2.08 * i
    box(x, 0, 4.57, 2.065, 3.08, 0.03, rng.choice(["939b9e", "9ea6a8", "99a2a5"]), "galv")
    for s in (-1, 1):
        deck(x, s * 0.83, 4.605, 2.05, 0.39, "868f93", "galv")
        deck(x, s * 1.34, 4.607, 2.05, 0.25, dark)
        for j in range(14):
            deck(x - 0.954 + j * 0.147, s * 1.34, 4.612, 0.083, 0.25, "abb1af", "galv")
        deck(x, s * 1.12, 4.612, 2.05, 0.065, "e3c581", "safety")
        deck(x, s * 2.48, 4.58, 2.06, 1.78, rng.choice(["636c71", "5b666d", "5e696f"]))
        deck(x, s * 3.26, 4.59, 2.06, 0.089, "d4d0b8", "safety")
for s in (-1, 1):
    box(0, s * 1.56, 4.57, 41.6, 0.09, 0.155, iron)
    for z in (5.04, 5.53):
        box(
            0, s * 1.56, z, 41.6, 0.069, 0.07, salt if z < 5.5 else gold, "galv" if z < 5.5 else "safety"
        )
    for i in range(-10, 11):
        x = i * 2.07
        box(x, s * 1.56, 4.66, 0.078, 0.08, 0.91, salt, "galv")
        box(x, s * 1.56, 4.6, 0.16, 0.17, 0.17, dark)
finish_mesh("02  |  Transfer bridge • scuppers and rails")

for s in (-1, 1):
    y = s * 2.47
    for x in (-18.9, -6.24, 6.24, 18.9):
        box(x, y, 4.58, 1.53, 0.81, 0.12, dark, cut=0.105)
        for dx in (-0.4, 0.4):
            drum(x + dx, y, 4.7, 0.236, 0.1, iron)
            drum(x + dx, y, 4.8, 0.18, 0.43, seal)
            drum(x + dx, y, 5.23, 0.24, 0.085, gold, "safety")
    for x in (-14.56, -2.08, 2.08, 14.56):
        box(x, y, 4.58, 1.83, 1.23, 0.12, dark, cut=0.16)
        box(x, y, 4.7, 1.76, 1.16, 0.09, "868e92", "galv", 0.15)
        for dx in (-0.68, 0.68):
            box(x + dx, y, 4.79, 0.081, 0.39, 0.065, iron)
        for dy in (-0.568, 0.568):
            for dx in (-0.42, 0.42):
                box(x + dx, y + dy, 4.7, 0.21, 0.147, 0.145, iron)
    # Flanged ballast vents and hydrant wheels outside the bridge.
    for x in (-16.43, -8.25, 8.25, 16.43):
        drum(x, y, 4.58, 0.337, 0.115, dark)
        drum(x, y, 4.695, 0.203, 0.49, "858e91", "galv")
        drum(x, y, 5.185, 0.248, 0.108, seal)
        drum(x, y, 5.293, 0.318, 0.115, "b4b8b3", "galv")
        for j in range(8):
            a = tau * j / 8
            drum(x + 0.283 * cos(a), y + 0.283 * sin(a), 4.695, 0.034, 0.044, salt, "galv", 6)
    drum(0, y, 4.58, 0.31, 0.19, dark)
    drum(0, y, 4.77, 0.19, 0.32, "ad4834", "safety")
    drum(0, y, 5.09, 0.056, 0.18, iron)
    for j in range(12):
        a, b = tau * j / 12, tau * (j + 1) / 12
        prism(
            [(r * cos(t), y + r * sin(t)) for r, t in ((0.29, a), (0.36, a), (0.36, b), (0.29, b))],
            5.23,
            0.064,
            "cd5230",
            "safety",
        )
    box(0, y, 5.24, 0.61, 0.046, 0.046, "c44d30", "safety")
    box(0, y, 5.24, 0.045, 0.61, 0.045, "c44d30", "safety")
    for x in (-10.4, 10.4):
        box(x, y, 4.58, 1.96, 1.26, 0.17, dark, cut=0.12)
        box(x, y, 4.75, 1.77, 1.11, 0.61, "92999a", "galv")
        box(x, y, 5.36, 1.88, 1.2, 0.095, "b4b9b6", "galv", 0.08)
        box(x, y + s * 0.56, 4.84, 1.5, 0.035, 0.405, dark)
        for j in range(4):
            box(x, y + s * 0.608, 4.89 + j * 0.092, 1.5, 0.089, 0.035, iron)
        for dx in (-0.43, 0.43):
            drum(x + dx, y, 5.455, 0.346, 0.043, dark)
            for j in range(-3, 4):
                deck(
                    x + dx,
                    y + j * 0.084,
                    5.504,
                    2 * (0.34**2 - (j * 0.084) ** 2) ** 0.5,
                    0.037,
                    salt,
                    "galv",
                )
finish_mesh("03  |  Towing bitts • tank hatches and blower cabinets")

bpy.ops.wm.save_as_mainfile(
    filepath=str(Path(__file__).with_name("Caisson.blend").resolve()), compress=True
)
