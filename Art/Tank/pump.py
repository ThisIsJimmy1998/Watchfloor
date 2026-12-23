"""Island pump house. Run in bpy, then run Art/export.py reef_pump.

The datum matches the fixed works in target-works.js. Layout is in metres,
with positive v facing the outdoor cooling skid (Blender -Y).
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
    ('render', 'cfc8b4', .88, 0), ('foot', '85867e', .92, 0),
    ('cement', 'afada6', .91, 0), ('steel', '5b666a', .57, .48),
    ('roof', 'aeb7b7', .62, .28), ('galv', 'bdc7c5', .52, .47),
    ('blue', '506e80', .64, .2), ('glass', '253a48', .25, .09),
    ('dark', '252d2d', .62, .29), ('pipe', '969f9e', .55, .44),
    ('amber', 'e6a137', .68, .18), ('brick', 'a5523d', .7, .08),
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
            if palette[poly.material_index] == 'render':
                factor *= 1-.36*max(0, 1-abs(3.26-h)/.63)
            colors.data[loop].color = (*(c*factor for c in rgb), 1)
    bpy.context.scene.collection.objects.link(bpy.data.objects.new(name, mesh))
    verts.clear()
    faces.clear()
    finishes.clear()


box(0,0,.095,9.9,8.4,.19,'foot')
box(0,0,.43,9.08,7.08,.5,'cement',.81)
box(0,0,1.98,9,7,2.64,'render')
solid([(-4.5,-3.5,3.285),(-4.5,3.5,3.285),(-4.5,0,3.84)],
      [(4.5,-3.5,3.285),(4.5,3.5,3.285),(4.5,0,3.84)], 'render', .86)
for side in (-1,1):
    box(0,side*3.55,.68,9.06,.065,.095,'blue')
    for x in (-4.4,-.44,3.9):
        box(x,side*3.516,1.98,.15,.064,2.6,'render',.84)
    box(side*4.54,0,2.81,.105,3.19,.58,'dark')
    for i in range(4):
        box(side*4.61,0,2.6+.135*i,.14,3.14,.045,'steel')
    box(side*4.62,0,3.18,.24,3.33,.065,'galv')
for x, r, length in [(-4.55,.41,.21),(-4.78,.275,.29),(-4.94,.34,.085)]:
    rod((x-length/2,0,1.82),(x+length/2,0,1.82),r,'steel',16)
part('Rendered walls, sill and intake')

for s in (-1,1):
    # Two roof slopes formed individually, with raised lock seams.
    for i in range(16):
        x = (i-7.5)*.61
        box(x,s*1.99,3.58,.61,3.98,.16,'roof',.93+.06*cos(2*i+s),-.156*s)
        box(x-.283,s*1.99,3.684,.047,3.98,.054,'galv',1,-.156*s)
    box(0,s*3.99,3.23,9.78,.154,.18,'steel')
    box(0,s*4.07,3.289,9.78,.04,.065,'galv')
    for x in (-4.86,4.86):
        box(x,s*1.99,3.58,.09,4.03,.203,'steel',1,-.156*s)
    for x in (-4.16,4.16):
        rod((x,s*4,3.21),(x,s*3.62,2.86),.068,'galv')
        rod((x,s*3.62,2.89),(x,s*3.62,.19),.068,'pipe')
        for h in (.42,2.73):
            box(x,s*3.605,h,.19,.21,.073,'steel')
box(0,0,3.94,9.82,.31,.13,'galv')
part('Standing seam, gutters and downpipes')

for s in (-1,1):
    def panel(x, v, h, w, d, t, key, shade=1):
        box(x, s*v, h, w, d, t, key, shade)
    panel(-2.35,3.565,1.57,2.58,.13,2.78,'dark')
    for i in (-1,1):
        x = -2.35+i*.61
        panel(x,3.65,1.51,1.16,.083,2.59,'blue')
        panel(x,3.699,2.23,.94,.055,.51,'steel')
        panel(x,3.732,2.23,.84,.04,.41,'glass')
        panel(x,3.765,2.23,.04,.035,.43,'galv')
        for h in (.39,1.87,2.68):
            panel(x,3.7,h,1.16,.046,.06,'galv',.85)
        for j in range(4):
            panel(x+(j-1.5)*.24,3.697,1.14,.046,.04,1.36,'blue',.7)
        panel(-2.35+i*.153,3.754,1.35,.054,.109,.43,'galv')
        panel(-2.35+1.32*i,3.748,.52,.084,.108,.66,'amber')
    panel(-2.35,3.875,3.043,2.96,.78,.118,'steel')
    panel(-2.35,4.263,3.078,3,.036,.061,'galv')
    panel(-2.35,4.19,.147,2.83,.89,.234,'cement')
    panel(1.62,3.568,2.43,3.58,.192,1.04,'dark')
    for i in range(7):
        box(1.62,s*3.74,2.019+i*.14,3.48,.185,.054,'galv',.82,-.31*s)
    for x in (-.13,1.62,3.37):
        panel(x,3.767,2.43,.076,.17,1.12,'steel')
    panel(.46,3.697,1.29,.69,.27,.86,'brick')
    panel(.46,3.84,1.49,.38,.03,.126,'galv')
    panel(.48,3.601,2.05,.056,.06,1.01,'steel')
    panel(-.504,3.695,2.86,.35,.33,.17,'dark')
    panel(-.504,3.71,2.742,.27,.22,.086,'galv')
part('Service entrances and vent banks')

box(1.04,5.53,.11,4.4,2.65,.22,'cement')
box(1.04,5.53,.844,3.94,1.94,1.25,'steel')
box(1.04,5.53,1.5,4.01,2.02,.095,'roof')
for x in (.14,1.94):
    box(x,6.521,.872,1.64,.065,.9,'dark')
    for k in range(6):
        box(x,6.574,.49+k*.15,1.58,.084,.046,'pipe')
    rod((x,5.53,1.52),(x,5.53,1.62),.756,'steel',24)
    rod((x,5.53,1.61),(x,5.53,1.635),.67,'dark',24)
    for k in range(7):
        a=k*tau/7
        def blade(h):
            return [(x+r*cos(a+b),5.53+r*sin(a+b),h)
                    for r,b in ((.1,0),(.596,.13),(.635,.53),(.1,.61))]
        solid(blade(1.632),blade(1.658),'pipe',.72)
    rod((x,5.53,1.628),(x,5.53,1.71),.163,'galv',16)
    for i in range(-3,4):
        half=(.72**2-(i*.188)**2)**.5
        box(x+i*.188,5.53,1.688,.022,half*2,.03,'steel')
for x in (1.2,2.63):
    rod((x,3.44,.77),(x,4.64,.77),.126,'pipe')
    rod((x,3.88,.77),(x,4.043,.77),.182,'amber')
part('Cooling skid with recessed impellers')

for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        view=area.spaces.active
        view.shading.color_type='MATERIAL'
        view.region_3d.view_distance=15
        view.region_3d.view_location=(0,-1,1.8)
bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).with_name('PumpHouse.blend')),compress=True)
