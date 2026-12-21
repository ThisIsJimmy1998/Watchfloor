"""Access steelwork for the 20 m tank. Run under bpy, or --bake after editing.

Blender +Y faces the access bay. Game -Z faces that bay. Keep base details
below 3.5 m and upper details above 19.1 m. The shaft stretches between
those levels for taller installations.
"""
from math import cos, sin, tau
from pathlib import Path
import sys

import bpy
import bmesh
from mathutils import Vector

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'WaterTower.blend'
OUTPUT = ROOT.parents[1] / 'frontend/src/tower-hardware-mesh.js'

# sRGB paint, radar return, infrared brightness
PAINT = {
    'Channel': ('47545b', .95, .58),
    'Steel': ('63737a', .95, .58),
    'Zinc': ('99a5a7', .95, .60),
    'Tread': ('818d90', .95, .60),
    'Ochre': ('ce8826', .95, .54),
    'Enamel': ('efb644', .95, .54),
    'Main': ('799697', .95, .54),
    'Seal': ('303b40', .3, .55),
    'Valve': ('ac5031', .95, .54),
}
def material(name):
    if name not in bpy.data.materials:
        colour, sar, ir = PAINT[name]
        mat = bpy.data.materials.new(name)
        mat.diffuse_color = [((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(colour)] + [1]
        mat.roughness = .21 if sar == .50 else .51 if sar > .9 else .88
        mat['SAR'], mat['IR'] = sar, ir
    return bpy.data.materials[name]


def section(name, rings, finish, loop=False):
    """Join successive cross sections of a rolled or straight component."""
    n = len(rings[0])
    vertices = [Vector(v) for ring in rings for v in ring]
    origin = sum(vertices, Vector()) / len(vertices)
    faces = []
    for i in range(len(rings) if loop else len(rings)-1):
        j = (i+1) % len(rings)
        for k in range(n):
            m = (k+1) % n
            faces.append((i*n+k, i*n+m, j*n+m, j*n+k))
    if not loop:
        faces.extend([tuple(reversed(range(n))), tuple(range(len(vertices)-n, len(vertices)))])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([v-origin for v in vertices], [], faces)
    mesh.materials.append(material(finish))
    assert not mesh.validate()
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = origin
    bpy.context.collection.objects.link(obj)


def beam(name, a, b, width, depth=None, finish='Steel'):
    a, b = Vector(a), Vector(b)
    axis = (b-a).normalized()
    u = axis.cross(Vector((0,0,1) if abs(axis.z)<.99 else (0,1,0))).normalized()
    v = axis.cross(u)
    offsets = [i*u*width/2 + j*v*(depth or width)/2 for i,j in
               ((-1,-1),(1,-1),(1,1),(-1,1))]
    section(name, [[p+d for d in offsets] for p in (a,b)], finish)


def pipe(name, x, y, bottom, top, radius, finish, n=8):
    section(name, [[(x+radius*cos(tau*i/n), y+radius*sin(tau*i/n), z)
                    for i in range(n)] for z in (bottom,top)], finish)


def ladder():
    # The bottom platform projects past the plinth so both ladder shoes
    # land on a stringer. Leave the centre open for the approach.
    beam('Sill', (-.83,8.8,3.13), (.83,8.8,3.13), .28,.29,'Channel')
    beam('Outer channel', (-.84,11.42,3.17), (.84,11.42,3.17), .15,.21)
    for s in (-1,1):
        x = s*.36
        beam('Stringer', (x,8.77,3.15), (x,11.42,3.15), .16,.25,'Channel')
        beam('Side channel', (s*.75,8.8,3.17), (s*.75,11.43,3.17), .14,.196)
        beam('Shoe', (x,10.39,3.38), (x,10.66,3.38), .23,.09,'Ochre')
        beam('Stile', (x,10.52,3.4), (x,10.52,29.38), .082,.108,'Zinc')
        for h in (8.0,13.25,18.43):
            beam('Tie', (x,10.515,h),(s*4,6.93,h), .126,.143)
        for h in (20.49,21.68,23.58,25.76,27.83):
            beam('Cleat', (x,9.96,h), (x,10.51,h), .098,.12)
            beam('Back plate', (x-.13,10.008,h), (x+.13,10.008,h), .084,.29,'Channel')
        beam('Exit grip', (x,10.52,29.35), (x,9.69,29.35), .094,finish='Enamel')
        beam('Return', (x,9.71,29.36), (x,9.71,28.23), .076,finish='Ochre')
    for i in range(14):
        y = 8.86+i*.197
        beam('Lower slat', (-.82,y,3.31), (.82,y,3.31), .145,.082,'Tread')
    for i in range(82):
        z = 3.65+i*.30
        beam('Rung', (-.35,10.52,z), (.35,10.52,z), .062,.048,'Tread')

    # Fold each safety hoop from one strip, with continuous vertical straps.
    path = [(.36,10.52),(.49,10.93),(.34,11.30),(0,11.44),
            (-.34,11.30),(-.49,10.93),(-.36,10.52)]
    for i in range(11):
        h = 5.91+i*2.208
        rings = []
        for x,y in path:
            n = Vector((x,y-10.91,0)).normalized()
            rings.append([Vector((x,y,h+dz))+n*d for d,dz in
                          ((-.024,-.049),(-.024,.049),(.024,.049),(.024,-.049))])
        section('Safety hoop', rings, 'Ochre' if i in (0,10) else 'Steel')
    for x,y in path[1:-1]:
        beam('Cage strap', (x,y,5.89),(x,y,28.01), .048,finish='Zinc')


def landing():
    # Walk through the stiles onto the roof, then right onto the gallery.
    for x in (-.51,.57,1.63,2.66):
        beam('Outrigger', (x,9.37,28.185),(x,11.08 if x>.5 else 10.33,28.185), .116,.15,'Channel')
        beam('Knee', (x,9.55,26.94),(x,10.29,28.18), .107)
    for i in range(9):
        y = 9.48+i*.193
        beam('Grating', (-.56 if i<5 else .51,y,28.29), (2.74,y,28.29), .142,.085,'Tread')
    for x,y in ((-.51,9.51),(-.51,10.29),(.57,11.04),(1.63,11.04),(2.66,11.04),(2.66,9.51)):
        beam('Stanchion', (x,y,28.16),(x,y,29.46), .079,finish='Ochre')
    for h in (28.4,28.91,29.45):
        d = .169 if h==28.4 else .066
        paint = 'Steel' if h==28.4 else 'Enamel'
        for x,y in ((-.51,10.31),(.57,10.52),(2.66,11.05)):
            beam('Side guard', (x,11.05 if x==.57 else 9.48,h),(x,y,h), .064,d,paint)
        beam('Gallery guard', (.55,11.04,h),(2.68,11.04,h), .071,d*.88,paint)
    # Inspection cover set into the sloped roof.
    pipe('Curb', 1.62,8.65,28.12,28.57,.59,'Steel',12)
    pipe('Gasket', 1.62,8.65,28.56,28.62,.605,'Seal',12)
    pipe('Lid', 1.62,8.65,28.61,28.70,.65,'Zinc',12)
    for x in (1.45,1.79):
        beam('Pull foot', (x,8.92,28.68),(x,8.92,28.81), .053)
    beam('Pull', (1.42,8.92,28.81),(1.82,8.92,28.81), .056,finish='Ochre')


def riser():
    def casting(name, a,b,r,finish):
        pipe(name,2.5,7.4,a,b,r,finish)
    casting('Feed', 3.22,19.79,.232,'Main')
    casting('Socket', 2.98,3.26,.402,'Steel')
    casting('Flange', 3.19,3.31,.43,'Zinc')
    casting('Bell',19.68,20.02,.42,'Channel')
    casting('Union',19.57,19.74,.36,'Zinc')
    for h in (4.53,9.15,13.62,18.15):
        casting('Coupling',h-.108,h+.108,.30,'Steel')
        casting('Lip',h+.067,h+.143,.32,'Zinc')
        beam('Stay', (2.5,7.4,h),(4,6.93,h), .105,.139)
    casting('Gate',4.69,5.24,.31,'Valve')
    beam('Spindle',(2.5,7.6,4.96),(2.5,8,4.96),.102)
    for i in range(3):
        dx,dz = .29*cos(i*tau/6),.29*sin(i*tau/6)
        beam('Spoke',(2.5-dx,7.97,4.96-dz),(2.5+dx,7.97,4.96+dz), .04+i*.006,finish='Valve')
    section('Hand wheel', [[(2.5+r*cos(a),y,4.96+r*sin(a)) for r,y in
                            ((.27,7.94),(.32,7.94),(.32,8),(.27,8))]
                           for a in [i*tau/10 for i in range(10)]], 'Valve', True)


def fixture():
    ladder()
    landing()
    riser()
    for obj in bpy.context.scene.objects:
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        assert all(e.is_manifold for e in bm.edges)
        if bm.calc_volume(signed=True)<0:
            bmesh.ops.reverse_faces(bm, faces=list(bm.faces))
            bm.to_mesh(obj.data)
        bm.free()
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                view = area.spaces.active
                view.region_3d.view_location = (1,10,16)
                view.region_3d.view_distance = 24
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
    assert 500 <= len(triangles)//4 < 3600
    with OUTPUT.open('w') as out:
        print('// Generated by Art/WaterTower/build.py --bake. Coordinates in millimetres.', file=out)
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
