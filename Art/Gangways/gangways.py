"""Run python Art/Gangways/gangways.py with bpy to build and bake all four brows.

The attachment point at x=0 is the pier surface at the offshore edge of
the landing. Horizontal reaches and changes in elevation match scenes-yulin.
"""
from math import cos, sin, tau, hypot
from pathlib import Path
from random import Random
import sys

import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import export

SIZES = {"high": (10.3, 2.3), "low": (6.5, -.6), "level": (8.3, -.1), "steep": (4, 3.6)}
ALLOY = "afbabd"
EDGE = "d2d8d5"
WEB = "829195"
DARK = "47545a"
WHITE = "e4e6dc"
GOLD = "e9b442"
GRIP = "333b3d"
RUST = "975337"
materials = {}
faces = []


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    materials.clear()
    for name, rough, metal in [
        ("galv", .52, .59), ("plate", .65, .19),
        ("safety", .54, .16), ("rubber", .91, 0)
    ]:
        mat = bpy.data.materials.new(name)
        mat.roughness, mat.metallic = rough, metal
        mat.use_nodes = True
        color = mat.node_tree.nodes.new("ShaderNodeVertexColor")
        color.layer_name = "Color"
        shader = mat.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Roughness"].default_value = rough
        shader.inputs["Metallic"].default_value = metal
        mat.node_tree.links.new(color.outputs[0], shader.inputs[0])
        materials[name] = mat


def face(points, finish, tint=1):
    kind = {WHITE: "plate", GOLD: "safety", GRIP: "rubber", RUST: "plate"}.get(finish, "galv")
    rgb = [((c + 14.025) / 269.025)**2.4 * tint for c in bytes.fromhex(finish)]
    bottom = min(p[2] for p in points)
    colors = []
    for p in points:
        # Darker lower edges on upright surfaces, where salt and dirt collect.
        factor = .78 if p[2] == bottom and any(q[2] > bottom + .04 for q in points) else 1
        colors.extend([c * factor for c in rgb] + [1])
    faces.append((points, colors, list(materials).index(kind)))


def part(name):
    mesh = bpy.data.meshes.new(name)
    vertices, polys, colors, ids = {}, [], [], []
    for points, rgba, material in faces:
        polys.append([vertices.setdefault(p, len(vertices)) for p in points])
        colors.extend(rgba)
        ids.append(material)
    mesh.from_pydata(list(vertices), [], polys)
    for m in materials.values():
        mesh.materials.append(m)
    mesh.polygons.foreach_set("material_index", ids)
    attr = mesh.color_attributes.new(name="Color", type="FLOAT_COLOR", domain="CORNER")
    attr.data.foreach_set("color", colors)
    mesh.update()
    bpy.context.collection.objects.link(bpy.data.objects.new(name, mesh))
    faces.clear()


def solid(a, b, finish, tint=1):
    face(a[::-1], finish, tint)
    face(b, finish, tint)
    for i in range(len(a)):
        face([a[i-1], a[i], b[i], b[i-1]], finish, tint)


def span(a, b, y, width, depth, finish, tube=False, tint=1):
    dx, dz = b[0]-a[0], b[1]-a[1]
    length = hypot(dx, dz)
    section = [(cos(tau*i/8), sin(tau*i/8)) for i in range(8)] if tube else [
        (-1, -1), (1, -1), (1, 1), (-1, 1)]
    def loop(x, z):
        return [(x-v*depth*dz/(2*length), y+u*width/2, z+v*depth*dx/(2*length))
                for u, v in section]
    solid(loop(*a), loop(*b), finish, tint)


def box(x, y, z, length, width, height, finish, tint=1):
    span((x-length/2, z), (x+length/2, z), y, width, height, finish, tint=tint)


def pin(x, y, z, width, radius, finish):
    def loop(side):
        return [(x+radius*sin(i*tau/8), y+side*width/2, z+radius*cos(i*tau/8))
                for i in range(8)]
    solid(loop(-1), loop(1), finish)


def landing():
    # Full-width approach steps integrated into the steel landing.
    box(-1.6, 0, .055, 3.2, 2.4, .11, DARK)
    for i, x in enumerate([-3.04, -2.72, -1.28]):
        h = [.165, .33, .5][i]
        length = [.32, .32, 2.56][i]
        box(x, 0, (h+.07)/2, length-.01, 2.37, h-.15, WEB)
        box(x, 0, h-.02, length, 2.4, .04, ALLOY)
        box(x-length/2+.045, 0, h+.004, .087, 2.35, .008, GOLD)
    for i in range(8):
        box(-2.32+i*.3, 0, .504, .288, 1.73, .008, WEB, .87+i%3*.07)
    for side in [-1, 1]:
        y = side*1.085
        for x in [-2.44, -1.34, -.24]:
            box(x, y, .535, .18, .175, .07, DARK)
            box(x, y, 1.01, .068, .068, 1.01, WHITE)
            box(x, y, .68, .078, .078, .22, GOLD)
        for z in [1, 1.51]:
            span((-2.46, z), (-.21, z), y, .07, .07, WHITE, True)
            span((-3.13, z-.32), (-2.44, z), y, .07, .07, WHITE, True)
        box(-3.11, y, .675, .06, .06, 1.04, WHITE)
        box(-1.28, y, .57, 2.52, .05, .135, ALLOY)
        box(-1.28, y, .642, 2.52, .06, .018, GOLD)
        # Skewed hazard bars on the exposed edges.
        for i in range(12):
            x = -2.48+i*.21
            face([(x+u+v*.46, side*(.885+v), .502) for u, v in
                  [(0, 0), (.099, 0), (.099, .15), (0, .15)]][::side], GOLD)
    part("Quay • landing and access steps")


def build(length, rise):
    reset()
    landing()
    rng = Random(348)
    steep = rise > 3
    def point(x, offset=0):
        return x, .50 + rise*x/length + offset
    def beam(y, offset, width, depth, finish, tube=False):
        span(point(0, offset), point(length, offset), y, width, depth, finish, tube)

    bays = max(4, round(length/1.25))
    for side in [-1, 1]:
        y = side*.796
        beam(y, -.139, .109, .204, WEB)
        beam(y, -.239, .145, .026, EDGE)
        beam(y, -.036, .145, .029, ALLOY)
        beam(y, .058, .046, .16, WHITE)
        beam(y, .145, .054, .022, GOLD)
        beam(y, .568, .051, .056, WHITE)
        beam(y, 1.045, .073, .073, WHITE, True)
        for i in range(bays+1):
            x = length*i/bays
            z = point(x)[1]
            box(x, y, z+.47, .069, .074, 1.16, WHITE)
            box(x, y, z+.038, .108, .104, .31, ALLOY)
            box(x, y, z+.922, .078, .08, .123, GOLD)
            pin(x, y, z+.045, .13, .032, DARK)
            if i == bays:
                continue
            mid, end = length*(i+.5)/bays, length*(i+1)/bays
            for foot in [x, end]:
                span(point(foot, .09), point(mid, .57), y, .041, .054, EDGE)
            # Runoff stains below the outboard gussets.
            for j in range(2):
                start = x+.018+j*.034
                face([(p, side*.851, point(p, h)[1]) for p, h in
                      [(start, -.052), (start+.026, -.052),
                       (start+.01, -rng.uniform(.115,.21))]][::side], RUST)
    part("Warren braces • stanchions and guardrails")

    for i in range(bays+1):
        x, z = point(length*i/bays, -.157)
        box(x, 0, z, .11, 1.54, .127, DARK)
    for y in [-.44, .44]:
        beam(y, -.116, .058, .112, ALLOY)
    if not steep:
        beam(0, -.048, 1.52, .072, DARK)
    # The short, steep brow has horizontal stair treads instead of cleats.
    count = 18 if steep else round(length/.345)
    pitch = length/count
    for i in range(count):
        x, z = point((i+.5)*pitch)
        color = GOLD if i in (0, count-1) else EDGE
        if steep:
            box(x, 0, z-.026, pitch+.03, 1.52, .056, ALLOY)
            for side in [-1, 1]:
                box(x+.043, side*.44, z-.107, .075, .068, .135, DARK)
            box(x, 0, z+.007, pitch-.042, 1.34, .01, WEB)
            box(x-pitch*.5, 0, z+.012, .032, 1.49, .021, color)
        else:
            span(point(i*pitch+.006), point((i+1)*pitch-.006), 0, 1.49, .036,
                 WEB, tint=rng.uniform(.82, 1.13))
            box(x, 0, z+.024, .046, 1.42, .035, color)
            for side in [-1,1]:
                y = side*.675
                span(point(i*pitch+.009,.022), point((i+1)*pitch-.009,.022),
                     y, .078, .007, ALLOY)
    part("Deck • crossmembers and traction strips")

    for x in [0, length]:
        z = point(x)[1]
        pin(x, 0, z-.14, 1.82, .071, DARK)
        for side in [-1, 1]:
            pin(x, side*.903, z-.14, .065, .11, GOLD)
            pin(x, side*.945, z-.14, .041, .05, WEB)
    pin(length, 0, rise+.14, 1.55, .049, WEB)
    for side in [-1, 1]:
        pin(length, side*.604, rise+.14, .234, .14, GRIP)
        pin(length, side*.604, rise+.14, .247, .073, EDGE)
        box(length, side*.76, rise+.242, .141, .053, .304, ALLOY)
    part("Shore pivot • rubber landing rollers")


if __name__ == "__main__":
    for variant, (reach, rise) in SIZES.items():
        name = "gangway_" + variant
        build(reach, rise)
        path = HERE/(name+".blend")
        bpy.ops.wm.save_as_mainfile(filepath=str(path), compress=True)
        bounds = ((-3.2, min(0, rise), -1.2), (reach+.14, max(0, rise)+1.545+.0365*reach/hypot(reach, rise), 1.2))
        export.ASSETS[name] = (str(path.relative_to(export.ROOT)), export.CAISSON, bounds)
        blob = export.encode(name)
        export.validate(name, blob)
        assert export.HEADER.unpack_from(blob)[1] < 13000
        output = export.OUTPUT/(name+".wfr")
        output.write_bytes(blob)
        assert output.read_bytes() == blob
