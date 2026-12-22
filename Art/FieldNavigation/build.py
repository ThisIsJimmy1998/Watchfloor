"""Basa navigation aids. Run with bpy to rebuild or --bake to export an edited blend.

Each collection has an empty as its datum. Blender +Y faces the approach
(game -Z). The rotating assembly's datum sits on the top drive flange.
"""
from pathlib import Path
from math import cos, sin, tau
import sys
import bpy
import bmesh
from mathutils import Vector

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'Navigation.blend'
OUTPUT = ROOT.parents[1] / 'frontend/src/field-navigation-mesh.js'
PAINT = {
    'oxide':'823f2d', 'vermillion':'cb5530', 'sunbleached':'dc7148', 'edge':'ef9863',
    'enamel':'e3e1d4', 'porcelain':'f2eee0', 'stain':'c8c7ba', 'leeward':'acb0aa',
    'zinc':'929c9e', 'alloy':'b1baba', 'brushed':'c1c9c8', 'rail':'d7a63e',
    'steel':'616e72', 'gunmetal':'444f55', 'flange':'343e40', 'seal':'242a2b',
    'shadow':'181f23', 'cast':'89887e', 'cement':'aea99d', 'silt':'6d6b60',
    'panel':'b3bbaa', 'louvre':'828c85', 'lens':'b33121', 'amber':'efa635',
}
SIDES = (-1, 1)
verts, faces, finishes = [], [], []


def solid(a, b, paint):
    n, k = len(a), len(verts)
    verts.extend([*a,*b])
    faces.extend([range(k+n-1,k-1,-1),range(k+n,k+2*n)])
    for i in range(n):
        j = (i+1)%n
        faces.append((k+i,k+j,k+n+j,k+n+i))
    finishes.extend([paint]*(n+2))


def beam(a,b,w,paint,d=None):
    a,b = Vector(a), Vector(b)
    axis = (b-a).normalized()
    side = axis.cross(Vector((0,0,1) if abs(axis.z)<.999 else (0,1,0))).normalized()
    up = side.cross(axis)
    def ring(p):
        return [p + side*(i*w/2) + up*(j*(d or w)/2) for i,j in ((1,1),(-1,1),(-1,-1),(1,-1))]
    solid(ring(a),ring(b),paint)


def box(x,y,z,w,d,h,paint):
    beam((x,y,z-h/2),(x,y,z+h/2),w,paint,d)


def tube(a,b,r,paint,n=8):
    a,b = Vector(a), Vector(b)
    axis = (b-a).normalized()
    u = axis.cross(Vector((0,0,1) if abs(axis.z)<.999 else (0,1,0))).normalized()
    v = axis.cross(u)
    def ring(p):
        return [p + r*(u*cos(i*tau/n) + v*sin(i*tau/n)) for i in range(n)]
    solid(ring(a),ring(b),paint)


def drum(x,y,z,h,r,paint,n=12):
    tube((x,y,z),(x,y,z+h),r,paint,n)


def path(points,width,paint):
    for a,b in zip(points,points[1:]):
        beam(a,b,width,paint)


def part(name):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    palette = list(dict.fromkeys(finishes))
    for key in palette:
        mesh.materials.append(bpy.data.materials[key])
    for poly,key in zip(mesh.polygons,finishes):
        poly.material_index = palette.index(key)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name,mesh)
    datum.users_collection[0].objects.link(obj)
    obj.parent = datum
    verts.clear()
    faces.clear()
    finishes.clear()


def radarHead():
    # Concave fan-beam reflector. Each formed sheet has its own return lip.
    def skin(z):
        return .23 + .39*(z-2.28)**2 - .14*(z-2.28)
    def width(z):
        return 4.73-max(0,abs(z-2.33)-.83)*1.55
    levels = [.75+i*.315 for i in range(11)]
    for i,(a,b) in enumerate(zip(levels,levels[1:])):
        def sheet(z):
            y,x = skin(z),width(z)
            return [(-x,y,z),(x,y,z),(x,y-.105,z),(-x,y-.105,z)]
        solid(sheet(a),sheet(b),['stain','enamel','enamel','porcelain','enamel'][i%5])
        for s in SIDES:
            beam((s*width(a),skin(a),a),(s*width(b),skin(b),b),.115,'vermillion')
        if i in (2,5,8):
            box(0,skin(a)+.006,a,width(a)*2,.02,.021,'leeward')
    for z in (levels[0],levels[-1]):
        box(0,skin(z)-.06,z,2*width(z)+.09,.21,.11,'sunbleached')
    for x in (-3.42,-1.72,0,1.72,3.42):
        path([(x,skin(z)+.011,z) for z in levels],.031,'brushed')
    part('Formed reflector')
    for i in range(-4,5):
        x = i*1.06
        low,high = (1,9) if abs(i)==4 else (0,10)
        path([(x,skin(z)-.12,z) for z in levels[low:high+1]],.097,'vermillion' if i%2 else 'sunbleached')
        beam((x,-.56,1.31),(x,-.56,3.27),.118,'oxide')
        for z,j in ((1.33,low),(3.22,high)):
            beam((x,-.56,z),(x,skin(levels[j])-.1,levels[j]),.096,'vermillion')
            beam((x,-.56,z),(x,.12,2.25),.075,'sunbleached')
        if i<4:
            beam((x,-.56,1.36),(x+1.06,-.56,3.22),.077,'vermillion')
    for z in (1.31,3.27):
        box(0,-.565,z,8.68,.17,.16,'vermillion')
        box(0,-.565,z+.086,8.7,.18,.032,'edge')
    part('Reflector space frame')
    drum(0,0,0,.16,.73,'gunmetal',20)
    drum(0,0,.16,.61,.59,'zinc',20)
    box(0,-.24,.77,3.8,.87,.34,'oxide')
    for s in SIDES:
        beam((s*.54,-.46,.47),(s*3.42,-.55,1.32),.21,'vermillion')
        box(s*1.72,-.46,1.11,.24,.54,.68,'gunmetal')
        box(s*1.06,-.436,3.72,.11,.205,.96,'steel')
        for x,z in ((2.87,.81),(3.62,2.96)):
            beam((s*x,skin(z)-.08,z),(s*.24,2.42,1.42),.078,'steel')
        path([(s*1.72,-.65,1.32),(s*1.15,-.88,.81),(s*.55,-.85,.73),(0,-.62,.56)],.066,'seal')
    box(0,2.42,1.43,.62,.72,.4,'vermillion')
    box(0,2.07,1.46,.74,.13,.55,'gunmetal')
    box(0,1.985,1.46,.66,.065,.47,'porcelain')
    path([(0,2.69,1.41),(0,2.69,1.05),(0,1.85,.63),(0,.41,.45)],.093,'alloy')
    box(0,-.35,4.26,7.92,.33,.36,'steel')
    box(0,-.16,4.27,7.86,.06,.275,'enamel')
    box(0,-.35,4.47,7.98,.39,.068,'alloy')
    for i in range(-8,9):
        box(i*.48,-.35,4.26,.047,.48,.36,'zinc')
    part('Bearing, feed horn and secondary array')

def radarTower():
    # Keep the 4..15 m extension zone clear of the equipment cabin and gallery.
    for s in SIDES:
        for t in SIDES:
            x,y = 2*s,2*t
            box(x,y,.27,.92,.92,.54,'cement')
            box(x,y,.585,.73,.73,.09,'flange')
            drum(x,y,.63,16.98,.204,'alloy',10)
            for i in SIDES:
                for j in SIDES:
                    drum(x+i*.27,y+j*.27,.63,.13,.054,'steel',6)
            for z in (3.94,7.6,11.26,14.92,17.43):
                drum(x,y,z-.17,.34,.251,'steel',10)
                drum(x,y,z+.14,.06,.268,'zinc',10)
    for s in SIDES:
        for flip in (True,False):
            def p(x,z,o=0):
                return (2*s+s*o,x,z) if flip else (x,2*s+s*o,z)
            for a,b in zip((.7,4,7.65,11.3,14.95),(4,7.65,11.3,14.95,17.51)):
                beam(p(-2,b),p(2,b),.17,'zinc',.2)
                for t in SIDES:
                    beam(p(t*2,a,.079*t),p(-t*2,b,.079*t),.107,'alloy' if t==1 else 'zinc')
                beam(p(-.13,(a+b)/2),p(.13,(a+b)/2),.23,'steel')
    part('Pinned lattice and footings')
    box(0,0,.118,3.7,3.7,.236,'cast')
    box(0,0,1.525,3.45,3.45,2.59,'leeward')
    for side in SIDES:
        box(side*1.74,0,1.65,.057,1.87,1.16,'flange')
        for i in range(9):
            box(side*1.81,0,1.16+i*.12,.12,1.73,.07,'zinc')
        for j in range(4):
            box(side*1.75,.94+j*.21,1.52,.05,.046,2.55,'zinc')
    box(0,0,2.777,3.51,3.51,.09,'steel')
    box(0,0,2.9,3.7,3.7,.18,'steel')
    box(0,1.74,1.24,1.2,.095,2.39,'gunmetal')
    box(0,1.79,1.24,1.08,.04,2.27,'panel')
    for z in (4,7.65,11.3,14.95):
        box(0,-.6,z,3.94,2.65,.14,'steel')
        box(0,.75,z,3.92,.14,.21,'rail')
    for x in (-.32,.32):
        box(x,1.36,10.8,.085,.11,15.8,'rail')
    for i in range(48):
        box(0,1.38,3.17+i*.31,.63,.062,.067,'alloy')
    for x in (-1.55,-1.32,-1.14):
        drum(x,.1,2.94,14.8,.078,'seal' if x!=-1.14 else 'steel')
    for i in range(10):
        box(-1.37,.1,3.4+i*1.5,.67,.21,.083,'zinc')
    part('Cabin, risers and ladder')
    box(0,-.82,17.78,5.82,4.14,.21,'gunmetal')
    box(0,2.34,17.78,5.82,1.14,.21,'gunmetal')
    for s in SIDES:
        box(1.69*s,1.51,17.78,2.44,.52,.21,'gunmetal')
        for flip in (True,False):
            def rail(p,z):
                return (s*2.86,p,z) if flip else (p,s*2.86,z)
            for z,r,m in ((17.66,.22,'steel'),(17.91,.12,'rail'),(18.39,.055,'alloy'),(18.87,.074,'rail')):
                beam(rail(-2.91,z),rail(2.91,z),r,m)
            for i in range(-2,3) if flip else range(-1,2):
                beam(rail(i*1.43,17.82),rail(i*1.43,18.9),.069,'zinc')
            for t in SIDES:
                beam((s*2,t*2,16.14),rail(t*2.56,17.63),.133,'zinc')
    for z,h,r,m in ((17.885,.15,1.23,'flange'),(18.035,.71,.99,'alloy'),
                    (18.745,.13,1.07,'steel'),(18.875,.24,.8,'gunmetal'),(19.115,.085,.89,'zinc')):
        drum(0,0,z,h,r,m,20)
    for i in range(16):
        a = i*tau/16
        drum(1.11*cos(a),1.11*sin(a),18.03,.086,.055,'zinc',6)
    for s in SIDES:
        drum(s*2.86,2.86,18.86,.14,.12,'flange')
        drum(s*2.86,2.86,19,.165,.093,'lens')
    part('Service gallery and azimuth drive')


def glideSlope():
    box(0,0,.15,1.58,1.33,.3,'cement')
    box(0,0,.36,1.08,.95,.12,'flange')
    for s in SIDES:
        for t in SIDES:
            drum(.44*s,.37*t,.42,.14,.055,'steel',6)
            box(.218*s,.18*t,6.72,.074,.074,12.6,'vermillion')
        for i in range(17):
            a = .48+i*.73
            f = 1 if i%2 else -1
            beam((.22*f,.18*s,a),(-.22*f,.18*s,a+.73),.049,'sunbleached')
            beam((.22*s,.18*f,a),(.22*s,-.18*f,a+.73),.048,'oxide')
        for i in range(9):
            z = .56+i*1.46
            box(0,.196*s,z,.52,.058,.072,'vermillion')
            box(.22*s,0,z,.053,.41,.072,'vermillion')
        drum(.105*s,-.236,.38,12.11,.036,'seal')
    for i in range(39):
        box(0,-.26,.62+i*.31,.52,.085,.046,'oxide')
    box(0,0,13.05,.56,.48,.11,'steel')
    drum(0,0,13.1,.08,.143,'flange')
    drum(0,0,13.18,.19,.097,'lens')
    part('Glide path mast')
    for i,z in enumerate((5.45,8.95,12.45)):
        for s in SIDES:
            box(0,.22,z+s*.27,2.09,.114,.084,'steel')
            beam((0,-.19,z+s*.31),(s*.99,.26,z+s*.31),.071,'alloy')
            box(0,0,z+s*.27,.59,.51,.1,'gunmetal')
            box(s*.86,.313,z,.084,.24,.76,'zinc')
        path([(.09,-.25,z-.59),(.32,-.185,z-.64),(.63,.14,z-.51),(.69,.34,z-.23)],.042,'seal')
        box(0,.39,z,2.39,.185,.83,'leeward')
        box(0,.49,z,2.38,.048,.81,'gunmetal')
        # Segmented weather covers with a rounded leading face.
        for j in range(-2,3):
            x = .472*j
            def end(u):
                return [(u,y,z+h) for y,h in ((.51,-.38),(.62,-.38),(.681,-.305),
                                               (.681,.305),(.62,.38),(.51,.38))]
            solid(end(x-.231),end(x+.231),('enamel','porcelain','enamel','enamel','porcelain')[j+2])
        for s in SIDES:
            box(s*1.189,.47,z,.05,.34,.86,'alloy')
            for t in SIDES:
                tube((s*1.19,.634,z+t*.32),(s*1.19,.665,z+t*.32),.023,'steel',6)
        part('Antenna bank '+str(i+1))

def equipmentShelter():
    box(0,0,.09,4.18,3.18,.18,'cast')
    box(0,0,.217,4.05,3.05,.075,'flange')
    box(0,0,1.38,3.95,2.95,2.28,'stain')
    for s in SIDES:
        for i in range(-3,4):
            box(i*.556,s*1.48,1.38,.545,.048,2.25,'enamel' if i!=2 else 'stain')
        for i in range(-2,3):
            box(s*1.976,i*.57,1.38,.045,.56,2.25,'enamel')
        for t in SIDES:
            box(s*1.965,t*1.465,1.38,.114,.114,2.37,'zinc')
        box(0,1.5*s,2.46,4.04,.08,.115,'leeward')
    box(0,0,2.543,4.29,3.28,.095,'gunmetal')
    box(0,0,2.633,4.39,3.39,.13,'alloy')
    for i in range(-6,7):
        box(.339*i,0,2.719,.041,3.35,.051,'brushed')
    part('Insulated equipment room')
    # Bleached corner flashings and a darker splash strip at the slab.
    for side in SIDES:
        box(0,1.514*side,.301,3.94,.036,.097,'leeward')
        box(1.999*side,0,.301,.038,2.92,.097,'leeward')
        for t in SIDES:
            for z in (.49,1.43,2.31):
                tube((side*1.966,1.522*t,z),(side*1.966,1.549*t,z),.019,'steel',6)
    box(-.96,1.56,1.319,1.19,.16,2.16,'flange')
    box(-.96,1.653,1.31,1.044,.038,2.035,'panel')
    for x in (-1.568,-.352):
        box(x,1.59,1.31,.062,.15,2.19,'zinc')
    for z in (.47,1.41,2.21):
        box(-1.48,1.683,z,.061,.042,.16,'steel')
    box(-.51,1.69,1.21,.085,.04,.264,'steel')
    box(-.587,1.742,1.256,.204,.073,.035,'flange')
    box(-.96,1.678,.41,1,.022,.225,'zinc')
    box(-.96,1.683,1.81,.38,.026,.228,'gunmetal')
    box(-.96,1.703,1.855,.349,.016,.086,'amber')
    for z in (1.752,1.781):
        box(-.96,1.704,z,.28,.016,.015,'stain')
    box(-.96,1.76,.101,1.44,.52,.202,'cement')
    box(-.96,1.91,2.442,1.61,.83,.072,'zinc')
    for x in (-1.68,-.24):
        beam((x,1.51,1.99),(x,2.15,2.422),.057,'steel')
    part('Storm door and hood')
    for s in SIDES:
        box(2.04*s,0,1.4,.125,1.38,1.14,'steel')
        box(2.11*s,0,1.4,.024,1.29,1.04,'shadow')
        for i in range(10):
            beam((2.16*s,-.61,.93+i*.103),(2.16*s,.61,.93+i*.103),.135,'louvre',.058)
        box(2.16*s,0,2.005,.42,1.52,.08,'alloy')
    box(1,1.566,1.74,1.29,.16,.95,'steel')
    box(1,1.651,1.74,1.18,.04,.85,'shadow')
    for i in range(8):
        box(1,1.715,1.39+i*.098,1.14,.141,.051,'zinc')
    box(1,1.741,2.245,1.4,.48,.078,'alloy')
    box(1,1.69,.82,.94,.37,.61,'louvre')
    box(1,1.887,.82,.89,.05,.56,'stain')
    box(1,1.9,1.1,.99,.11,.04,'alloy')
    for x in (.73,.84,1.25):
        drum(x,1.71,0,.54,.039,'seal')
        drum(x,1.71,.39,.085,.056,'steel')
    box(.058,1.61,1.37,.275,.21,.452,'gunmetal')
    drum(.058,1.56,.06,1.12,.031,'zinc')
    drum(.058,1.56,1.57,.92,.031,'zinc')
    part('Ventilation and electrical service')


ASSETS = (radarHead,radarTower,glideSlope,equipmentShelter)


def build():
    global datum
    for key,hexcode in PAINT.items():
        mat = bpy.data.materials.new(key)
        mat.diffuse_color = [((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(hexcode)] + [1]
        mat['SAR'] = .55 if key in ('shadow','seal') else .91
        mat['IR'] = .72 if key in ('louvre','shadow') else .57
    for fn,x in zip(ASSETS,(-11,0,7,14)):
        coll = bpy.data.collections.new(fn.__name__)
        bpy.context.scene.collection.children.link(coll)
        datum = bpy.data.objects.new(fn.__name__,None)
        coll.objects.link(datum)
        datum.location.x = x
        fn()
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                view = area.spaces.active
                view.shading.color_type='MATERIAL'
                view.region_3d.view_distance=33
                view.region_3d.view_location=(0,0,8)


def bake():
    deps = bpy.context.evaluated_depsgraph_get()
    rows = ['// Generated by Art/FieldNavigation/build.py --bake. Positions in millimetres.']
    for fn in ASSETS:
        name = fn.__name__
        points, triangles, palette = {}, [], {}
        inv = bpy.data.objects[name].matrix_world.inverted()
        seen = set()
        for obj in sorted(bpy.data.collections[name].all_objects,key=lambda o:o.name):
            if obj.type!='MESH' or obj.hide_render:
                continue
            part = obj.evaluated_get(deps)
            mesh = part.data
            mesh.calc_loop_triangles()
            indices = []
            matrix = inv @ part.matrix_world
            for v in mesh.vertices:
                x,y,z = matrix @ v.co
                key = tuple(round(k*1000) for k in (x,z,-y))
                indices.append(points.setdefault(key,len(points)))
            for tri in mesh.loop_triangles:
                mat = mesh.materials[tri.material_index]
                colour = tuple(round(v*255) for v in (*mat.diffuse_color[:3],mat['SAR'],mat['IR']))
                abc = [indices[i] for i in tri.vertices]
                face = tuple(sorted(abc))
                assert len(set(abc))==3 and face not in seen, (name,obj.name,face)
                seen.add(face)
                triangles.extend([*abc,palette.setdefault(colour,len(palette))])
        print(name,len(points),'vertices',len(triangles)//4,'triangles',min(p[1] for p in points),max(p[1] for p in points))
        rows.append('export const '+name+' = {')
        for key,values,n in [('points',[v for p in points for v in p],24),('faces',triangles,32),
                             ('finishes',[v for p in palette for v in p],15)]:
            rows.append('  '+key+': [')
            for i in range(0,len(values),n):
                rows.append('    '+','.join(map(str,values[i:i+n]))+',')
            rows.append('  ],')
        rows.append('};')
    OUTPUT.write_text('\n'.join(rows)+'\n')


if __name__=='__main__':
    if '--bake' in sys.argv:
        bpy.ops.wm.open_mainfile(filepath=str(SOURCE))
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.context.preferences.filepaths.save_version=0
        bpy.context.preferences.filepaths.file_preview_type="NONE"
        build()
        bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE),compress=True)
    bake()
