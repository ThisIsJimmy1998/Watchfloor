"""Basa alert shelters. Run with bpy to rebuild or --bake to export edited source."""
from pathlib import Path
import sys
import bpy
import bmesh
from mathutils import Vector

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'BasaShelter.blend'
OUTPUT = ROOT.parents[1] / 'frontend/src/basa-shelter-mesh.js'
# Optical sRGB, radar and thermal. Order shared by the shelter shader.
PAINT = {
    'Cement': ('999d96', .71, .55),
    'Lime': ('a1a49d', .72, .55),
    'Damp': ('8d928b', .70, .54),
    'Coping': ('b4b3a8', .74, .56),
    'Cast': ('99998c', .71, .54),
    'Plinth': ('65685f', .63, .50),
    'Steel': ('74847f', .85, .53),
    'Faded': ('899690', .86, .54),
    'Skirt': ('546460', .88, .52),
    'Seal': ('202929', .32, .42),
    'Rail': ('404b4b', .92, .52),
    'Zinc': ('a6aaa2', .94, .57),
    'Warning': ('d8a239', .76, .55),
    'Louver': ('303838', .83, .47),
    'Fire': ('a14632', .79, .53),
}


def part(group, name, verts, faces, colors, smooth=0):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([(x,-z,y) for x,y,z in verts], [], faces)
    assert not mesh.validate()
    mesh.update()
    for face, color in zip(mesh.polygons, colors, strict=True):
        if color not in mesh.materials:
            mesh.materials.append(bpy.data.materials[color])
        face.material_index = mesh.materials.find(color)
        face.use_smooth = face.index < smooth
    bm = bmesh.new()
    bm.from_mesh(mesh)
    assert all(e.is_contiguous for e in bm.edges)
    if bm.calc_volume(signed=True) < 0:
        bmesh.ops.reverse_faces(bm, faces=list(bm.faces))
        bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    if group not in bpy.data.collections:
        bpy.context.scene.collection.children.link(bpy.data.collections.new(group))
    bpy.data.collections[group].objects.link(obj)


def extrude(group, name, section, stops, skin, ends, curved=0):
    n = len(section)
    verts = [(x,y,z) for z in stops for x,y in section]
    faces, colors = [], []
    for i in range(n):
        for j, color in enumerate(skin):
            a, b = j*n+i, j*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
            colors.append(color)
    faces += [tuple(reversed(range(n))), tuple(range(len(verts)-n,len(verts)))]
    part(group,name,verts,faces,colors+ends,curved*len(skin))


def box(group,name,x,y,z,w,h,d,paint):
    outline = [(x+a*w,y+b*h) for a,b in ((-.5,0),(.5,0),(.5,1),(-.5,1))]
    extrude(group,name,outline,[z-d/2,z+d/2],[paint],[paint]*2)


def profile(width, rise, steps=48):
    # Quarter ellipse above straight spring walls. Extra stations at the
    # shoulders keep the roof tangent to the walls even in silhouette.
    from math import sin, cos, pi
    angles = [i*pi/steps for i in range(steps+1)]
    return [(-width,-.34)] + [(-width*cos(a),3.7+rise*sin(a)) for a in angles] + [(width,-.34)]


def envelope():
    outer = profile(10.78,4.65)
    # The underside of the gutter and the splash zone should stay local.
    # Give both their own samples for the vertex shading in both cameras.
    outer = (outer[:1] + [(-10.78,1.24),(-10.78,3.21)] + outer[1:-1]
             + [(10.78,3.21),(10.78,1.24)] + outer[-1:])
    opening = [(8.55,-.34),(8.55,5.5),(8.18,5.87),(-8.18,5.87),(-8.55,5.5),(-8.55,-.34)]
    extrude('Vault','Cast lifts',outer+opening,list(range(-14,15,4)),
            ['Cement','Damp','Cement','Lime','Cement','Cement','Damp'],['Cast']*2,len(outer)-1)
    lip = profile(11,4.8)
    inner = profile(10.51,4.3,24)
    extrude('Vault','Drip edge',lip+inner[::-1],[13.44,14.0],['Coping'],['Cast','Coping'],len(lip)-1)
    # Recess the spandrel between the drip edge and the door track.
    # Trim the front of the inner pour without moving the outer bay joints.
    wall = bpy.data.objects['Cast lifts'].data
    for vert in wall.vertices:
        if vert.co.y < -13:
            vert.co.y = -13.54
    box('Vault','Rear shear wall',0,-.33,-13.48,17.3,6.3,1,'Cast')
    for s in (-1,1):
        box('Vault','Splash guard',10.5*s,-.34,-.3,.77,1.2,27.34,'Plinth')
        box('Vault','Gutter',10.8*s,3.57,-.28,.39,.25,27.37,'Rail')
        for z in [-12.8,11.97]:
            box('Vault','Rain head',10.86*s,3.27,z,.28,.35,.5,'Steel')
            box('Vault','Leader',10.865*s,.37,z,.205,2.98,.23,'Zinc')
            box('Vault','Pipe strap',10.88*s,1.36,z,.24,.11,.35,'Rail')
            box('Vault','Drain shoe',10.88*s,-.07,z,.24,.7,.33,'Rail')
        # Galvanised disconnect and conduit, tucked below the gutter.
        box('Power','Conduit run',10.825*s,2.89,.4,.1,.11,26.4,'Rail')
        box('Power','Riser',10.83*s,.72,8.6,.12,2.21,.12,'Rail')
        box('Power','Backing',10.81*s,.99,8.6,.12,1.36,1.11,'Louver')
        box('Power','Disconnect',10.88*s,1.09,8.6,.19,1.17,.95,'Zinc')
        box('Power','Rain cap',10.87*s,2.25,8.6,.26,.1,1.16,'Rail')
        box('Power','Handle',10.978*s,1.59,8.92,.042,.33,.1,'Rail')
        box('Power','Caution plate',10.98*s,1.79,8.47,.04,.23,.34,'Warning')
        box('Power','Meter',10.98*s,1.32,8.47,.04,.28,.34,'Louver')
        # Tuck the top corner behind the curve of the projecting lip.
        jamb = [(8.5*s,-.31),(10.2*s,-.31),(10.2*s,5.22),(9.78*s,5.64),(8.5*s,5.64)]
        extrude('Vault','Jamb',jamb,[13.335,13.805],['Cast'],['Cast']*2)
        box('Vault','Jamb footing',9.35*s,-.31,13.72,1.79,1.21,.43,'Plinth')
    box('Vault','Lintel',0,5.57,13.47,17.16,.42,.62,'Coping')
    box('Vault','Header shade',0,5.43,13.1,17.1,.18,.84,'Rail')
    box('Vault','Relief opening',0,6.34,13.55,3.46,.95,.13,'Louver')
    for i in range(4):
        box('Vault','Louvre blade',0,6.45+.21*i,13.67,3.34,.075,.17,'Steel')
    box('Vault','Hood',0,7.29,13.68,3.73,.12,.49,'Zinc')


def doors():
    def fit(*args):
        box('Sliding leaves',*args)
    fit('Gaskets',0,-.31,12.02,17.26,6.28,.45,'Seal')
    fit('Sill',0,.055,13,17.12,.047,1.64,'Plinth')
    for z in [12.68,13.25]:
        fit('Runner',0,.1,z,17.08,.035,.13,'Rail')
    for i in range(8):
        x = (i-3.5)*2.13
        z = 12.42+.18*(i%2)
        # Split the leaves at girt height so the lintel and threshold
        # shadows do not interpolate over the full height of the door.
        finish = 'Steel' if i in (0,3,5,6) else 'Faded'
        verts = [(x+dx,y,z+dz) for y in (.13,.85,3.66,5.51)
                 for dx,dz in ((-1.035,-.17),(1.035,-.17),(1.035,.17),(-1.035,.17))]
        faces = [(a+i,a+(i+1)%4,a+4+(i+1)%4,a+4+i) for a in (0,4,8) for i in range(4)]
        faces.extend([(3,2,1,0),(12,13,14,15)])
        part('Sliding leaves','Steel leaf',verts,faces,[finish]*len(faces))
        fit('Kick plate',x,.15,z+.18,2.03,.62,.045,'Skirt')
        for y in [.77,3.66,5.26]:
            fit('Girt',x,y,z+.206,2.08,.085,.096,'Skirt')
        fit('Stile',x+.95,.14,z+.214,.132,5.23,.12,'Skirt')
    for s in [-1,1]:
        fit('Closing edge',.19*s,.17,12.79,.24,5.08,.44,'Warning')
        fit('Locking rod',.52*s,.33,12.955,.095,4.52,.1,'Zinc')
        fit('Lever',.63*s,1.16,13,.33,.15,.18,'Zinc')
        fit('Centre stop',.068*s,.16,12.8,.134,5.26,.46,'Rail')
        for y in [.6,2.56,4.77]:
            fit('Latch',s*.38,y,12.82,.58,.19,.52,'Rail')
        fit('Stop',8.36*s,.14,13.21,.35,5.3,.47,'Rail')
        fit('Guard',8.34*s,.17,13.47,.26,1.76,.08,'Warning')
        for y in [.42,1.02,1.62]:
            fit('Black band',8.34*s,y,13.52,.27,.22,.033,'Seal')
    fit('Wicket surround',-5.42,.14,12.805,1.37,2.54,.14,'Zinc')
    fit('Escape frame',-5.42,.14,12.84,1.21,2.45,.11,'Seal')
    fit('Personnel door',-5.42,.17,12.91,1.04,2.34,.08,'Skirt')
    fit('Step',-5.42,.14,12.98,1.33,.13,.32,'Warning')
    fit('Warning board',5.32,1.44,12.61,.81,.63,.08,'Coping')
    fit('Warning strip',5.32,1.85,12.66,.78,.18,.035,'Fire')
    fit('Handle',-5.76,1.17,13,.24,.06,.11,'Zinc')
    fit('Inspection light',-5.42,1.67,12.96,.6,.46,.04,'Seal')
    fit('Extinguisher',9.23,1.04,13.9,.57,.91,.36,'Fire')
    fit('Cabinet label',9.23,1.62,14.09,.32,.16,.028,'Zinc')


def extraction():
    box('Vent house','Plant room',0,-.36,-17,6,3.36,6,'Cast')
    box('Vent house','Cap',0,2.9,-17,6.27,.23,6.14,'Plinth')
    box('Vent house','Fan bank',0,.52,-20,4.6,1.95,.24,'Louver')
    for i in range(6):
        box('Vent house','Blade',0,.67+.3*i,-20.15,4.48,.1,.26,'Steel')
    for s in [-1,1]:
        box('Vent house','Stack base',1.5*s,3.11,-17,1.63,.42,2,'Louver')
        box('Vent house','Cowl',1.5*s,3.5,-17,1.93,.19,2.25,'Zinc')


def bake():
    deps = bpy.context.evaluated_depsgraph_get()
    points, normals, triangles = {}, {}, []
    for obj in sorted(bpy.context.scene.objects,key=lambda o:o.name):
        if obj.type != 'MESH' or obj.hide_render:
            continue
        ob = obj.evaluated_get(deps)
        mesh = ob.data
        mesh.calc_loop_triangles()
        rot = ob.matrix_world.to_3x3().inverted().transposed()
        for tri in mesh.loop_triangles:
            for idx in tri.loops:
                p = ob.matrix_world @ mesh.vertices[mesh.loops[idx].vertex_index].co
                n = (rot @ mesh.corner_normals[idx].vector).normalized()
                pos = tuple(round(k*1000) for k in (p.x,p.z,-p.y))
                norm = tuple(round(k*10000) for k in (n.x,n.z,-n.y))
                triangles.append(points.setdefault(pos,len(points)) + normals.setdefault(norm,len(normals))*4096)
            triangles.append(list(PAINT).index(mesh.materials[tri.material_index].name))
    assert len(points)<4096 and len(triangles)<=4*3200
    print(len(points),'positions,',len(normals),'normals,',len(triangles)//4,'triangles')
    with OUTPUT.open('w') as out:
        print('// Art/BasaShelter/build.py --bake. Each corner = position index + 4096 * normal index.',file=out)
        def table(name,rows,width):
            values = list(rows)
            print(f'export const {name} = [',file=out)
            for i in range(0,len(values),width):
                print('  '+','.join(map(str,values[i:i+width]))+',',file=out)
            print('];',file=out)
        table('finishes',(round(v*255) for key in PAINT for m in [bpy.data.materials[key]]
                          for v in (*m.diffuse_color[:3],m['SAR'],m['IR'])),5)
        table('positions',(v for p in points for v in p),18)
        table('normals',(v for n in normals for v in n),18)
        table('faces',triangles,24)


if __name__ == '__main__':
    if '--bake' in sys.argv:
        bpy.ops.wm.open_mainfile(filepath=str(SOURCE))
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.context.preferences.filepaths.save_version = 0
        for key,(color,sar,ir) in PAINT.items():
            mat = bpy.data.materials.new(key)
            mat.diffuse_color = [((c/255+.055)/1.055)**2.4 for c in bytes.fromhex(color)] + [1]
            mat['SAR'],mat['IR'] = sar,ir
        envelope()
        doors()
        extraction()
        for screen in bpy.data.screens:
            for area in screen.areas:
                if area.type == 'VIEW_3D':
                    view = area.spaces.active
                    view.region_3d.view_location = (0,2,4)
                    view.region_3d.view_distance = 45
                    view.shading.color_type = 'MATERIAL'
        bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE),compress=True)
    bake()
