"""Run with bpy to rebuild the cast-iron quay fitting and its WFR mesh."""
from math import cos, sin, tau
from pathlib import Path
import sys

import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import export

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
vertices, faces, colors, smooth = [], [], [], []
iron = "202327"
edge = "656567"
oxide = "663f2c"
wear = "464748"


def ring(points, z, color):
    indices = []
    for i, (x, y) in enumerate(points):
        paint = color if isinstance(color, str) else color[i]
        indices.append(len(vertices))
        vertices.append((x, y, z))
        colors.extend([((c+14.025)/269.025)**2.4 for c in bytes.fromhex(paint)] + [1])
    return indices


def loft(rings, rounded=False):
    faces.append(rings[0][::-1])
    smooth.append(False)
    for a, b in zip(rings, rings[1:]):
        for i in range(len(a)):
            faces.append([a[i-1], a[i], b[i], b[i-1]])
            smooth.append(rounded)
    faces.append(rings[-1])
    smooth.append(False)


def circle(x, y, radius, n):
    return [(x+radius*cos(tau*i/n), y+radius*sin(tau*i/n)) for i in range(n)]


def plate(inset):
    a, b, c = .775-inset, .69-inset, .14-inset*.5
    return [(-a+c, -b), (a-c, -b), (a, -b+c), (a, b-c),
            (a-c, b), (-a+c, b), (-a, b-c), (-a, -b+c)]


loft([ring(plate(inset), z, color) for inset, z, color in [
    (0, .075, "191c1e"), (0, .167, iron), (.019, .186, wear), (.035, .19, "292b2e")]])

# Rounded shoulder and lip. The seaward face (-Y in Blender) carries most
# of the polished rope track. Keep patches of old enamel around the rim.
profile = [
    (.531, .185, iron), (.526, .208, "33363a"), (.471, .242, iron),
    (.437, .287, iron), (.420, .356, "2b2d2e"), (.415, .472, wear),
    (.418, .566, "303234"), (.444, .639, iron), (.492, .683, "181b1e"),
    (.583, .712, iron), (.618, .745, wear), (.620, .817, "26282a"),
    (.606, .859, edge), (.568, .891, "393b3c"), (.481, .908, "27292b"),
    (.33, .92, "222527")]
rings = []
for j, (radius, height, color) in enumerate(profile):
    paint = [color]*24
    if j in (4, 5, 6, 7):
        for i in range(24):
            if i < 12:
                paint[i] = iron
            elif j == 5 and i in (14, 15, 18, 19, 20):
                paint[i] = "797974"
    if j in (10, 12):
        for i in (1, 3, 4, 9, 16, 21):
            paint[i] = iron
        paint[7] = oxide
    rings.append(ring(circle(0, 0, radius, 24), height, paint))
loft(rings, rounded=True)

for x in (-.642, .642):
    for y in (-.532, 0, .532):
        loft([ring(circle(x, y, .101, 10), .188, iron),
              ring(circle(x, y, .096, 10), .206, oxide if x*y < 0 else wear)])
        loft([ring(circle(x, y, r, 6), z, paint) for r, z, paint in [
            (.075, .205, iron), (.075, .262, "35383a"), (.061, .274, edge)]])
        loft([ring(circle(x, y, .039, 8), .273, iron),
              ring(circle(x, y, .037, 8), .29, wear)], rounded=True)

mesh = bpy.data.meshes.new("Mooring post and sole plate")
mesh.from_pydata(vertices, [], faces)
mesh.polygons.foreach_set("use_smooth", smooth)
attr = mesh.color_attributes.new(name="Color", type="FLOAT_COLOR", domain="POINT")
attr.data.foreach_set("color", colors)
mesh.update()
mat = bpy.data.materials.new("Cast iron")
mat.roughness, mat.metallic = .58, .49
mat.use_nodes = True
color = mat.node_tree.nodes.new("ShaderNodeVertexColor")
color.layer_name = "Color"
shader = mat.node_tree.nodes.get("Principled BSDF")
shader.inputs["Roughness"].default_value = mat.roughness
shader.inputs["Metallic"].default_value = mat.metallic
mat.node_tree.links.new(color.outputs[0], shader.inputs[0])
mesh.materials.append(mat)
bpy.context.collection.objects.link(bpy.data.objects.new("Quay • bollard", mesh))
bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"Bollard.blend"), compress=True)
export.ASSETS["bollard"] = ("Bollard/Bollard.blend", {"Cast iron": (.5, .5)},
                           ((-.775, .075, -.69), (.775, .92, .69)))
data = export.encode("bollard")
export.validate("bollard", data)
assert export.HEADER.unpack_from(data)[1] < 1800
path = export.OUTPUT/"bollard.wfr"
path.write_bytes(data)
assert path.read_bytes() == data
