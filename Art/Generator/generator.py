"""Editable generator shelter for the RADARS cleared site.

Run in bpy, then bake with Art/export.py reef_generator. Metres, with the
day tank to the south (+v, Blender -Y). Origin at grade beneath the hut.
"""
from math import cos, sin, tau
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
bpy.context.preferences.filepaths.file_preview_type = 'NONE'

for name, rgb, rough, metal in [
    ('wall', '8f958a', .84, .08), ('roof', 'aeb4b9', .64, .33),
    ('galv', 'b9bec2', .56, .47), ('steel', '606c6d', .63, .36),
    ('concrete', 'a7a699', .91, 0), ('intake', '323935', .79, .18),
    ('door', '587173', .7, .24), ('hot', '3a3d40', .61, .45),
    ('tank', 'e2e3de', .43, .24), ('pipe', '9aa3a8', .58, .42),
    ('oxide', 'a45e3f', .75, .15), ('label', 'd9ac44', .65, .09),
]:
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*[((c/255+.055)/1.055)**2.4 for c in bytes.fromhex(rgb)], 1)
    m.roughness, m.metallic = rough, metal
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    attr = m.node_tree.nodes.new('ShaderNodeVertexColor')
    attr.layer_name = 'Color'
    attr.location = (-480, 260)
    m.node_tree.links.new(attr.outputs['Color'], bsdf.inputs['Base Color'])

verts, faces, finishes = [], [], []


def solid(a, b, paint, shade):
    first, n = len(verts), len(a)
    verts.extend((x, -v, h) for x, v, h in [*a, *b])
    faces.extend([range(first+n-1, first-1, -1), range(first+n, first+2*n)])
    for i in range(n):
        j = (i+1) % n
        faces.append((first+i, first+j, first+n+j, first+n+i))
    finishes.extend([(paint, shade)]*(n+2))


def box(x, v, h, w, d, t, paint, shade=1, slope=0):
    def face(side):
        return [(x+i*w/2, v+j*d/2, h+side*t/2+slope*j*d/2)
                for i, j in ((-1,-1),(1,-1),(1,1),(-1,1))]
    solid(face(-1), face(1), paint, shade)


def rod(a, b, radius, paint, n=8):
    a, b = Vector(a), Vector(b)
    axis = (b-a).normalized()
    u = axis.orthogonal().normalized()
    v = axis.cross(u)
    rim = [(u*cos(k*tau/n)+v*sin(k*tau/n))*radius for k in range(n)]
    solid([a+p for p in rim], [b+p for p in rim], paint, 1)


def part(name):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    palette = list(dict.fromkeys(m for m, shade in finishes))
    for key in palette:
        mesh.materials.append(bpy.data.materials[key])
    for poly, (key, shade) in zip(mesh.polygons, finishes):
        poly.material_index = palette.index(key)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    colors = mesh.color_attributes.new(name='Color', type='FLOAT_COLOR', domain='CORNER')
    for poly in mesh.polygons:
        rgb = mesh.materials[poly.material_index].diffuse_color[:3]
        for loop in poly.loop_indices:
            x, y, h = mesh.vertices[mesh.loops[loop].vertex_index].co
            # Salt streaks, a damp plinth and contact shade beneath the eaves.
            factor = finishes[poly.index][1] * (.956+.036*sin(x*2.52+y*2.4+h))
            factor *= 1-.28*max(0, 1-h/.63)
            if palette[poly.material_index] == 'wall':
                factor *= 1-.36*max(0, 1-abs(3.07-h)/.63)
            colors.data[loop].color = (*(c*factor for c in rgb), 1)
    bpy.context.scene.collection.objects.link(bpy.data.objects.new(name, mesh))
    verts.clear()
    faces.clear()
    finishes.clear()


# Keep the nine by five metre shell and its recessed concrete toe.
box(0,0,.105,9.5,5.6,.21,'concrete')
box(0,0,.35,9.04,5.04,.30,'steel',.72)
box(0,0,1.77,9,5,2.58,'wall')
for s in (-1,1):
    solid([(s*4.49,-2.5,3),(s*4.49,2.5,3),(s*4.49,0,3.33)],
          [(s*4.5,-2.5,3),(s*4.5,2.5,3),(s*4.5,0,3.33)], 'wall', .87)
    for x in (-4.46,-1.54,1.04,4.46):
        box(x,s*2.51,1.77,.105,.075,2.58,'wall',.79)
    # Exterior feeder cabinet and a flared cover above its risers.
    box(s*4.65,0,1.01,.32,1.06,1.12,'steel')
    box(s*4.83,0,1.01,.06,.95,1.01,'door')
    box(s*4.73,0,1.62,.57,1.24,.095,'galv')
    box(s*4.875,0,1.23,.04,.34,.15,'label')
    for v in (-.22,0,.22):
        rod((s*4.67,v,.18),(s*4.67,v,.51),.058,'pipe')
part('01  Plinth, wall cladding and feeder boxes')

# Sloping pans and folded ridge flashing. Both slopes drain outside the shell.
for s in (-1,1):
    box(0,s*1.365,3.204,9.48,2.73,.126,'roof',1,-.124*s)
    for i in range(19):
        box((i-9)*.51,s*1.365,3.287,.051,2.73,.066,'galv',.96,-.124*s)
    box(0,s*2.74,3.016,9.5,.13,.156,'steel')
    for x in (-4.73,4.73):
        box(x,s*1.365,3.21,.11,2.78,.19,'galv',.87,-.124*s)
    for x in (-4.27,4.27):
        rod((x,s*2.74,3),(x,s*2.59,2.73),.065,'steel')
        rod((x,s*2.59,2.74),(x,s*2.59,.23),.061,'pipe')
        for h in (.65,2.41):
            box(x,s*2.56,h,.17,.23,.074,'steel')
box(0,0,3.444,9.58,.32,.083,'galv')
part('02  Standing seams, fascia and drains')

for side in (-1,1):
    # Hinged double doors with rain hood and galvanized locking bars.
    box(-2.86,side*2.536,1.46,2.29,.102,2.5,'intake')
    for s in (-1,1):
        x = -2.86+s*.54
        box(x,side*2.612,1.43,1.042,.073,2.34,'door')
        for h in (.53,1.48,2.36):
            box(x,side*2.66,h,1.02,.05,.085,'steel')
        box(-2.86+s*.132,side*2.704,1.46,.044,.063,2.17,'galv')
        box(-2.86+s*.239,side*2.746,1.31,.27,.064,.059,'galv')
        for h in (.58,2.28):
            box(-2.86+s*1.06,side*2.672,h,.117,.105,.19,'galv')
    box(-2.86,side*2.8,2.79,2.64,.71,.088,'galv',.85,-.08*side)
    box(-2.86,side*2.95,.124,2.59,.93,.246,'concrete')
    # Paired air intakes with shadow between the angled slats.
    for x in (-.28,2.54):
        box(x,side*2.532,1.82,2.08,.111,1.63,'intake')
        for j in range(9):
            box(x,side*2.648,1.156+.163*j,1.94,.178,.056,'wall',.86,-.35*side)
        for dx in (-.99,0,.99):
            box(x+dx,side*2.65,1.82,.061,.196,1.648,'steel')
        box(x,side*2.64,2.672,2.21,.29,.084,'galv')
    box(-1.38,side*2.595,1.57,.28,.17,.47,'oxide')
    box(-1.38,side*2.692,1.65,.18,.034,.11,'label')
part('03  Weather hoods, service doors and intake banks')

# Original hot exhaust at (3,-1.5). Keep its crown at exactly 4.6 metres.
box(3,-1.5,3.27,.87,.82,.143,'steel',.87,.124)
rod((3,-1.5,3.17),(3,-1.5,3.56),.324,'steel',16)
rod((3,-1.5,3.48),(3,-1.5,4.52),.25,'hot',20)
for h in (3.57,4.22):
    rod((3,-1.5,h),(3,-1.5,h+.065),.271,'oxide',16)
rod((3,-1.5,4.514),(3,-1.5,4.6),.325,'hot',20)
part('04  Exhaust with collar, clamps and cap')

# A banded day tank seated in saddles, linked back to the wall.
box(0,4.4,.066,3.73,2.08,.132,'concrete')
for x in (-.98,.98):
    box(x,4.4,.283,.32,1.44,.321,'steel')
    rod((x-.063,4.4,1),(x+.063,4.4,1),.818,'steel',24)
rod((-1.5,4.4,1),(1.5,4.4,1),.8,'tank',24)
for s in (-1,1):
    rod((s*1.49,4.4,1),(s*1.532,4.4,1),.72,'tank',24)
rod((0,4.4,1.751),(0,4.4,1.934),.20,'steel',12)
rod((0,4.4,1.919),(0,4.4,1.989),.255,'galv',16)
rod((1.5,4.4,.79),(1.966,4.4,.79),.077,'pipe')
rod((1.966,4.4,.79),(1.966,2.48,.79),.077,'pipe')
rod((1.966,3.21,.79),(1.966,3.46,.79),.123,'oxide')
rod((1.966,3.33,.87),(1.966,3.33,1.1),.046,'steel')
rod((1.966,3.33,1.091),(1.966,3.33,1.151),.16,'oxide',12)
part('05  Bund, day tank and service line')

for area in bpy.context.screen.areas:
    if area.type == 'VIEW_3D':
        view = area.spaces.active
        view.shading.color_type = 'MATERIAL'
        view.region_3d.view_distance = 13
        view.region_3d.view_location = (0,-1,1.7)
bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).with_name('Generator.blend')),compress=True)
