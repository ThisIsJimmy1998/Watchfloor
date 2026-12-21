"""Editable elevated runway edge fixture. Run with Blender Python or bpy.

Run build.py to create the master and the game mesh. Use --bake alone to
export the saved Blender edits. Blender +Z is up, units are metres, and
the fixture axis goes through the origin. No light or bloom is baked in.
"""
from math import cos, sin, tau
from pathlib import Path
import sys

import bpy

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'RunwayLight.blend'
OUTPUT = ROOT.parents[1] / 'frontend/src/runway-light-mesh.js'

# sRGB paint, radar return, infrared brightness
PAINT = {
    'Footing': ('89887f', .16, .56),
    'Concrete': ('b5b3a9', .16, .56),
    'Zinc edge': ('727b80', .95, .60),
    'Zinc': ('adb5b6', .95, .60),
    'Gasket': ('30383b', .25, .55),
    'Casting': ('bf7116', .95, .54),
    'Enamel': ('f4ae21', .95, .54),
    'Lip': ('ffcd51', .95, .54),
    'Steel': ('65717a', .95, .58),
    'Nickel': ('c1cacc', .95, .58),
    'Glass foot': ('9bb3be', .50, .42),
    'Prism': ('d3e6ef', .50, .42),
    'Return': ('8ba9b8', .50, .42),
    'Crown': ('f1f7f8', .50, .42),
}


def material(name):
    if name not in bpy.data.materials:
        colour, sar, ir = PAINT[name]
        mat = bpy.data.materials.new(name)
        mat.diffuse_color = [((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(colour)] + [1]
        mat.roughness = .21 if sar == .50 else .51 if sar > .9 else .88
        mat['SAR'], mat['IR'] = sar, ir
    return bpy.data.materials[name]


def turn(name, sides, profile, x=0, y=0):
    """Revolve a millimetre profile of height, radius, finish up to this ring."""
    angles = [tau*(i+.5)/sides for i in range(sides)]
    points = [(r*cos(a)/1000, r*sin(a)/1000, z/1000) for z,r,_ in profile for a in angles]
    faces = [tuple(reversed(range(sides)))]
    finishes = [profile[0][2]]
    for row, (_, _, finish) in enumerate(profile[1:]):
        for j in range(sides):
            a, b = row*sides+j, row*sides+(j+1)%sides
            faces.append((a,b,b+sides,a+sides))
            finishes.append(finish)
    faces.append(tuple(range(len(points)-sides,len(points))))
    finishes.append(profile[-1][2])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], faces)
    slots = list(dict.fromkeys(finishes))
    for finish in slots:
        mesh.materials.append(material(finish))
    for face, finish in zip(mesh.polygons, finishes, strict=True):
        face.material_index = slots.index(finish)
    assert not mesh.validate()
    mesh.update()
    obj = bpy.data.objects.new(name,mesh)
    obj.location = (x/1000,y/1000,0)
    bpy.context.collection.objects.link(obj)
    return obj


def fixture():
    # Embed the pad in the shoulder. The plate and studs penetrate their
    # seats by a few millimetres so the caps never coincide.
    turn('01  Chamfered concrete footing',8,[
        (170,279,'Footing'), (259,279,'Footing'), (274,265,'Concrete')])
    # Keep the turned surfaces continuous, including the three undercut
    # glass returns. Vertex groups make each section selectable in Edit Mode.
    sections = [
        ('Galvanized flange', [
            (269,174,'Zinc edge'), (285,174,'Zinc edge'), (290,169,'Zinc'), (290,76,'Zinc')]),
        ('Breakaway coupling and upright', [
            (302,76,'Gasket'), (312,56,'Casting'), (330,56,'Enamel'), (333,48,'Lip'),
            (352,48,'Casting'), (356,40,'Lip'), (498,40,'Enamel'), (500,47,'Casting'),
            (515,47,'Gasket')]),
        ('Cast bell and lens clamp', [
            (522,65,'Casting'), (550,116,'Casting'), (562,120,'Enamel'), (570,120,'Lip'),
            (571,109,'Steel'), (582,109,'Gasket'), (584,96,'Nickel')]),
        ('Fresnel glass', [
            (604,96,'Glass foot'), (637,83,'Prism'), (640,94,'Return'),
            (668,81,'Prism'), (671,92,'Return'), (699,78,'Prism'), (702,87,'Return'),
            (735,72,'Prism'), (755,54,'Prism'), (765,30,'Crown')]),
    ]
    profile = [ring for _, rings in sections for ring in rings]
    lamp = turn('02  Elevated edge light',12,profile)
    start = 0
    for name, rings in sections:
        end = start + 12*len(rings)
        lamp.vertex_groups.new(name=name).add(list(range(start,end)),1.,'REPLACE')
        start = end
    for x in (-93,93):
        for y in (-93,93):
            turn('03  Hex anchor',6,[
                (286,19,'Steel'), (305,19,'Steel'), (309,15,'Nickel')],x,y)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                view = area.spaces.active
                view.region_3d.view_location = (0,0,.46)
                view.region_3d.view_distance = 1.25
                view.shading.color_type = 'MATERIAL'


def bake():
    # Read the evaluated Blender meshes in millimetres. One small indexed
    # source serves the immediate camera, shadows and Unreal WFR1 uploads.
    deps = bpy.context.evaluated_depsgraph_get()
    points, triangles, palette = {}, [], {}
    for obj in sorted(bpy.context.scene.objects, key=lambda o:o.name):
        if obj.type != 'MESH' or obj.hide_render:
            continue
        part = obj.evaluated_get(deps)
        mesh = part.data
        mesh.calc_loop_triangles()
        indices = []
        for v in mesh.vertices:
            x, y, z = part.matrix_world @ v.co
            key = tuple(round(k*1000) for k in (x, z, -y))
            indices.append(points.setdefault(key, len(points)))
        for tri in mesh.loop_triangles:
            mat = mesh.materials[tri.material_index]
            rgb = tuple(round(v*255) for v in mat.diffuse_color[:3])
            colour = (*rgb, round(mat['SAR']*255), round(mat['IR']*255))
            triangles.extend([*(indices[i] for i in tri.vertices),palette.setdefault(colour,len(palette))])
    assert 500 <= len(triangles)//4 <= 900
    with OUTPUT.open('w') as out:
        print('// Generated by Art/RunwayLight/build.py --bake. Coordinates in millimetres.', file=out)
        def table(name, values, width):
            print(f'export const {name} = [', file=out)
            for i in range(0, len(values), width):
                print('  ' + ','.join(map(str, values[i:i+width])) + ',', file=out)
            print('];', file=out)
        table('finishes', [n for c in palette for n in c], 5)
        table('points', [n for p in points for n in p], 18)
        table('faces', triangles, 24)
    print(len(points), 'positions,', len(triangles)//4, 'triangles')


if __name__ == '__main__':
    if '--bake' in sys.argv:
        bpy.ops.wm.open_mainfile(filepath=str(SOURCE))
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.context.preferences.filepaths.save_version = 0
        fixture()
        bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE), compress=True)
    bake()
