"""Fighter ramp shade. Run with Blender's Python or the bpy wheel.

build.py regenerates the editable master and browser mesh. Pass --bake to
export edits from the blend without rebuilding. Units are metres. The
front is Blender -Y. The six anchors sit on an 18 by 24 metre rectangle.
"""
from pathlib import Path
import sys
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'ApronShade.blend'
OUTPUT = ROOT.parents[1] / 'frontend/src/apron-shade-mesh.js'
PAINT = {
    'Pearl': ('bdc1c0', .94, .72), 'Canvas': ('b5baba', .94, .72),
    'Hem': ('9da4a5', .94, .72), 'Lining': ('9b9e99', .94, .72),
    'Flashing': ('788185', .95, .60), 'Zinc': ('a3aaac', .95, .60),
    'Steel': ('737d81', .95, .58), 'Joint': ('515859', .95, .58),
    'Marker': ('dfaa35', .95, .53), 'Shoe': ('45494a', .95, .58),
    'Concrete': ('989790', .16, .56),
}


def material(name):
    if name not in bpy.data.materials:
        hex_colour, sar, ir = PAINT[name]
        mat = bpy.data.materials.new(name)
        mat.diffuse_color = [((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(hex_colour)] + [1]
        mat.roughness = .79
        mat['SAR'], mat['IR'] = sar, ir
    return bpy.data.materials[name]


class Part:
    def __init__(self):
        self.points, self.faces, self.paint = [], [], []

    def point(self, p):
        x, y, z = p
        self.points.append((x, -z, y))
        return len(self.points)-1

    def face(self, colour, *ids):
        self.faces.append(ids)
        self.paint.append(colour)

    def loft(self, rings, colours):
        # Each section winds towards the next. All paint transitions share
        # their edges, including the safety bands round the kick plates.
        rows = [[self.point(p) for p in r] for r in rings]
        self.face(colours[0], *reversed(rows[0]))
        for a, b, colour in zip(rows[:-1], rows[1:], colours, strict=True):
            for i in range(len(a)):
                self.face(colour, a[i-1], a[i], b[i], b[i-1])
        self.face(colours[-1], *rows[-1])

    def rail(self, a, b, width, depth, colour):
        a, b = Vector(a), Vector(b)
        axis = (b-a).normalized()
        u = axis.cross(Vector((0, 1, 0))).normalized()
        v = axis.cross(u)
        ring = [su*width/2*u + sv*depth/2*v for su, sv in CORNERS]
        self.loft([[end+r for r in ring] for end in (a, b)], [colour])

    def finish(self, name):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.points, [], self.faces)
        slots = list(dict.fromkeys(self.paint))
        for colour in slots:
            mesh.materials.append(material(colour))
        for face, colour in zip(mesh.polygons, self.paint, strict=True):
            face.material_index = slots.index(colour)
        assert not mesh.validate()
        mesh.update()
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)


CORNERS = ((-1,-1), (1,-1), (1,1), (-1,1))
STATIONS = (-12, 0, 12)
SPAN = [i*1.125 for i in range(-8, 9)]


def crown(x):
    return 7.80 - 1.50*(x/9.8)**2


def cover():
    # Sewn panel breaks are folds in the skin, never coplanar decals.
    # Slight scalloping between bows, with a dark return at both ends.
    cloth = Part()
    # Skip alternate web nodes on the skin. The maximum difference in
    # sag is 20 mm, well within the depth of the upper chord.
    xs = [-9.80, -9.66] + SPAN[::2] + [9.66, 9.80]
    strips = [(-12.60, -.055), (-12.45, 0)]
    for z in range(-12, 13, 3):
        strips.extend([(z-.085, 0), (z, .044), (z+.085, 0)])
        if z < 12:
            strips.append((z+1.5, -.065))
    strips.extend([(12.45, 0), (12.60, -.055)])
    top = [[cloth.point((x, crown(x)+rise, z)) for x in xs] for z, rise in strips]
    bottom = [[cloth.point((x, crown(x)-.145, z)) for x in xs] for z in (-12.6,12.6)]
    for i in range(1, len(xs)):
        a, b = bottom
        cloth.face('Lining', a[i-1], a[i], b[i], b[i-1])
    for j in range(1, len(strips)):
        z, rise = strips[j]
        for i in range(1, len(xs)):
            edge = i in (1, len(xs)-1) or j in (1, len(strips)-1)
            colour = 'Pearl' if int((z+12)//3) in (0, 1, 4, 6) else 'Canvas'
            if edge or rise > 0 or strips[j-1][1] > 0:
                colour = 'Hem'
            a, b = top[j-1], top[j]
            cloth.face(colour, a[i-1], b[i-1], b[i], a[i])
    for k, rev in ((0, 1), (-1, -1)):
        ids = [bottom[0][k], bottom[1][k]] + [row[k] for row in reversed(top)]
        cloth.face('Flashing', *ids[::rev])
    for k, rev in ((0, -1), (-1, 1)):
        a, b = top[k], bottom[k]
        for i in range(1, len(xs)):
            cloth.face('Flashing', *[a[i-1], b[i-1], b[i], a[i]][::rev])
    cloth.finish('01  Tension panels and rolled edges')


def posts():
    for s in (-1, 1):
        frame = Part()
        x = s*9
        for z in STATIONS:
            # Chamfered concrete plinth, anchored base, alternating bands,
            # column and flared steel saddle. Horizontal shoulders share
            # one annulus so no coincident caps shimmer at grazing angles.
            profile = [(0,.37), (.28,.37), (.34,.31), (.34,.25), (.41,.25),
                       (.41,.182), (.62,.182), (.83,.182), (1.04,.182),
                       (1.25,.182), (1.25,.158), (5.51,.158),
                       (5.68,.158), (6.01,.158), (6.11,.27), (6.24,.27)]
            ring = [(-1,.82), (-.82,1), (.82,1), (1,.82), (1,-.82), (.82,-1), (-.82,-1), (-1,-.82)]
            frame.loft([[(x+u*r,y,z+v*r) for u,v in ring] for y,r in profile],
                       ['Concrete']*3 + ['Shoe','Joint','Marker','Shoe','Marker','Shoe','Joint',
                                         'Zinc','Flashing','Steel','Joint','Steel'])
            for direction in (-1, 1):
                if abs(z+direction) <= 12:
                    frame.rail((x,4.88,z),(x,6.22,z+direction*1.86),.123,.148,'Steel')
        frame.rail((x,6.255,-12.44),(x,6.255,12.44),.28,.332,'Flashing')
        frame.rail((x,6.09,-12.45),(x,6.09,12.45),.335,.055,'Zinc')
        frame.finish('02  Column line and knees')


def trusses():
    for z in STATIONS:
        truss = Part()
        for drop, h, width, finish in ((.203,.152,.233,'Steel'), (.863,.151,.198,'Zinc')):
            truss.loft([[(x,crown(x)-drop+u*h/2,z+v*width/2) for u,v in CORNERS]
                        for x in SPAN], [finish]*(len(SPAN)-1))
        for i, (x, end) in enumerate(zip(SPAN, SPAN[1:])):
            a, b = (.86, .21) if i%2 == 0 else (.21, .86)
            truss.rail((x,crown(x)-a,z), (end,crown(end)-b,z), .099,.099,'Steel')
        for x in (-9,9):
            truss.rail((x-.072,6.27,z), (x+.072,6.27,z), .193,.39,'Steel')
            truss.rail((x,5.56,z), (x*.87,crown(x*.87)-.86,z), .13,.13,'Steel')
        truss.finish('03  Arched lattice girder')
    purlins = Part()
    for x in SPAN[1::2]:
        h = crown(x)-.19
        purlins.rail((x,h,-12.51),(x,h,12.51),.106,.14,'Flashing')
    purlins.finish('04  Purlins')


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
    assert len(triangles) < 4*4500
    with OUTPUT.open('w') as out:
        print('// Generated by Art/ApronShade/build.py --bake. Coordinates in millimetres.', file=out)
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
        cover()
        posts()
        trusses()
        bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE), compress=True)
    bake()
