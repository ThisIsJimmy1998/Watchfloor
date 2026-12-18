"""Game-scale naval silhouettes. Run with bpy 5.3, --preview and optionally --frigate."""
import sys
from pathlib import Path
from math import sin, cos, pi, ceil
import bpy
import bmesh
from mathutils import Vector

root = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
bpy.context.preferences.filepaths.save_version = 0


def paint(name, color):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    m.node_tree.nodes.get("Principled BSDF").inputs["Base Color"].default_value = (*color,1)
    m.roughness = .6
    return m


hull = paint('Cold grey', (.38,.46,.52))
wall = paint('Haze grey', (.52,.59,.63))
edge = paint('Light grey', (.64,.70,.73))
deck = paint('Non-skid', (.17,.205,.23))
dark = paint('Gunmetal', (.055,.07,.08))
glass = paint('Smoked glass', (.012,.046,.065))
black = paint('Ink', (.008,.012,.015))
red = paint('Antifoul', (.21,.04,.023))
flag = paint('Signal red', (.8,.025,.006))
white = paint('Porcelain', (.91,.93,.93))
seam = paint('Joint', (.32,.38,.4))
yellow = paint('Yellow', (.94,.55,.04))
wood = paint('Foredeck', (.53,.37,.2))
parts = {}


def mesh(m, verts, faces, smooth=False):
    v,f,materials = parts.setdefault(group, ([],[],[]))
    base = len(v)
    v.extend(verts)
    for poly in faces:
        f.append(tuple(i+base for i in poly))
        materials.append((m,smooth))


def loft(m, rows, smooth=False):
    n = len(rows[0])
    end = n*(len(rows)-1)
    faces = [tuple(range(n)), tuple(range(end,end+n))]
    for j in range(0,end,n):
        for i in range(n):
            a,b = j+i,j+(i+1)%n
            faces.append((a,b,b+n,a+n))
    mesh(m,[v for row in rows for v in row],faces,smooth)


def box(m,x,y,z,l,w,h):
    loft(m, [[(x+i*l/2,y+j*w/2,k) for i,j in ((1,1),(-1,1),(-1,-1),(1,-1))]
             for k in (z-h/2,z+h/2)])


def rod(m,a,b,r=.045,n=6,top=None):
    d = Vector(b)-Vector(a)
    u = d.orthogonal().normalized()
    v = d.normalized().cross(u)
    ring = [u*cos(i*2*pi/n)+v*sin(i*2*pi/n) for i in range(n)]
    loft(m, [[Vector(p)+q*t for q in ring] for p,t in ((a,r),(b,top or r))])


def post(m,x,y,z,h,r=.05,n=8,top=None):
    rod(m,(x,y,z),(x,y,z+h),r,n,top)


def rail(a,b):
    length = (Vector(b)-Vector(a)).length
    count = ceil(length/2.6)
    for i in range(count+1):
        post(edge,*Vector(a).lerp(Vector(b),i/count),1,.039,5)
    for h in (.52,1):
        d = Vector((0,0,h))
        rod(edge,Vector(a)+d,Vector(b)+d,.033,5)


large = '--frigate' not in sys.argv
vessel = 'Destroyer' if large else 'Frigate'
length, beam, z, idcode = (180,20.8,7.45,'102') if large else (147,17.6,6.35,'545')
L,W = length/2,beam/2
group = '01 • Chine, boot stripe and deck'
stations = [(-1,.8),(-.96,.86),(-.75,.95),(-.55,1),(.32,1),(.48,.96),
            (.58,.89),(.68,.77),(.8,.56),(.89,.35),(.96,.16),(1,.008)]


def section(t,w,h,ratio):
    forward=max(0,(t-.46)/.54)
    x=L*t-forward**2*max(0,z-h)*1.18
    return [(x,s*w*W*ratio,h+forward**2*2.18*max(0,h/z)) for s in (-1,1)]


for m,levels in [(red,[(-4,.59),(-2,.79),(-.3,.876)]),
                 (black,[(-.3,.876),(.36,.89)]),
                 (hull,[(.36,.89),(z-.94,1)]),
                 (wall,[(z-.94,1),(z,.982)]),
                 (deck,[(z,.982),(z+.11,.97)])]:
    rows=[]
    for t,w in stations:
        row=[section(t,w,*level) for level in levels]
        rows.append([a for a,b in row]+[b for a,b in reversed(row)])
    loft(m,rows)


def module(m,x,y,h,l,b,d,slope=.14,cut=.15,shift=0):
    def ring(cx,cz,a,w):
        f=min(a,w)*cut
        return [(cx+i,y+j,cz) for i,j in [(a,w-f),(a-f,w),(-a+f,w),(-a,w-f),
                                            (-a,-w+f),(-a+f,-w),(a-f,-w),(a,-w+f)]]
    loft(m,[ring(x,h,l/2,b/2),ring(x+shift,h+d,l/2-d*slope,b/2-d*slope)])


def dome(x,y,h,r):
    post(wall,x,y,h,r*.6,r*.87,12)
    loft(white,[[(x+r*cos(a)*cos(i*pi/8),y+r*cos(a)*sin(i*pi/8),h+r*(.57+sin(a)))
                for i in range(16)] for a in [0,.34,.72,1.08,1.5]],True)


def stripe(x,y,h,a,b,r=.08,m=white):
    rod(m,(x,y,h),(a,b,h),r,6)


group='02 • Landing deck and hangar'
pad=-L+(.156*L)
radius=W*.58
for i in range(48):
    a,b=[j*pi/24 for j in (i,i+1)]
    stripe(pad+radius*cos(a),radius*sin(a),z+.127,pad+radius*cos(b),radius*sin(b))
for s in (-1,1):
    stripe(-L+1,s*.72*W,z+.124,-.71*L,s*.72*W)
    stripe(pad-2,s*1.19,z+.124,pad+2,s*1.19,.21)
    stripe(pad+s*radius,0,z+.124,pad+s*L*.14,0,.096)
    stripe(-L+1,s*W*.72,z+.13,-L+1,0)
    for i in range(9):
        box(yellow,-L+2+i*L*.029,s*W*.751,z+.17,.49,.17,.05)
stripe(pad,1.2,z+.124,pad,-1.2,.21)
bay=-.693*L
roof=z+(7.72 if large else 6.85)
module(wall,bay+13,0,z,26,1.88*W,roof-z,.15,.045,1)
box(deck,bay+14,0,roof+.066,23.6,1.88*W-.31*(roof-z),.16)
for y in ([-4,4] if large else [0]):
    for i in range(17):
        box(seam if i else dark,bay+.103*i-.09,y,z+.36+i*.347,1.06,6.72,.319)
    box(black,bay+1.06,y,z+6.11,1.55,7.28,.25)
for s in (-1,1):
    rail((bay+2,s*(W*.94-1.25),roof+.1),(bay+25,s*(W*.94-1.25),roof+.1))
    post(hull,bay+6,s*(W-2),roof,6.7,.07)
    for i in range(6):
        box(seam,bay+4.5+i*3.2,s*(W*.94-.51),z+3.7,2.96,.24,2.35)
    for i in range(5):
        rod(black,(-L+3+i*3,s*(.791*W+i*.084),z-1.5),
            (-L+3+i*3,s*(.83*W+i*.106),z-1.5),.23,10)
post(wall,bay+8,0,roof,1.2,1.3)
box(wall,bay+8,0,roof+2.1,2.25,3.4,2.12)
for i in range(5):
    for j in range(3):
        rod(dark,(bay+6.8,i*.58-1.16,roof+1.55+j*.56),
            (bay+7,i*.58-1.16,roof+1.55+j*.56),.22,8)

# Aft deck electronics and landing guide lines.
for s in (-1,1):
    stripe(pad-3,s*(W*.5),z+.14,pad+3,s*(W*.5),.061)
    module(wall,bay+18,s*3.1,roof+.12,4.18,2.57,1.14,.18,.09)
    for i in range(3):
        box(dark,bay+17.07+i*.91,s*3.1,roof+1.31,.72,1.96,.13)
    post(seam,bay+11,s*4.8,roof,3.25,.095)
    stripe(bay+11,s*4.31,roof+3.22,bay+11,s*5.29,.1,wall)
    for i in range(4):
        box(edge,bay+9+i*1.55,s*(W*.94-.81),z+5.34,1.27,.2,.52)
dome(bay+15,0,roof+.14,1.24)
post(wall,bay+21,0,roof,5,.2,8,.095)
stripe(bay+21,-2,roof+4.56,bay+21,2,.09,seam)
group='03 • Angled bridge and windows'
front=L*.328
bridge=z+(11.5 if large else 9.25)
module(wall,front-11.5,0,z,23,beam*.991,bridge-z,.17,.27,-.8)
module(edge,front-10.5,0,bridge,18,beam*.82,.92,-.19,.34)
module(glass,front-10.5,0,bridge+.91,18.35,beam*.84,1.33,-.21,.34)
module(edge,front-10.5,0,bridge+2.23,19.3,beam*.89,.3,.1,.34)
module(deck,front-10.5,0,bridge+2.53,19,beam*.87,.12,.1,.34)
for s in (-1,1):
    for i in range(5):
        rod(wall,(front-1.32,s*i*1.19,bridge+.9),(front-1.02,s*i*1.19,bridge+2.28),.088)
        rod(wall,(front-5-i*2.16,s*W*.84,bridge+.9),
            (front-5-i*2.16,s*(W*.84+.29),bridge+2.3),.102)
    dome(front-6,s*4.83,bridge+2.6,.87)
    post(edge,front-7,s*5.3,bridge+2.61,4,.055)
    for i in range(4):
        post(edge,front-3.1,s*i*1.25,bridge+2.61,.9,.07)
    if large:
        for m,r,offset in [(seam,3.41,.08),(edge,3.29,.21)]:
            loft(m,[[(front-5.5+i*r,s*(W-.17*(h-z)+d),h)
                     for i,h in ((-1,z+3.2),(1,z+3.2),(1,z+9.9),(-1,z+9.9))]
                     for d in (offset-.16,offset)])
module(wall,front+2.6,0,z,9,8.96,2.63,.25)
post(dark,front+3,0,z+2.6,.55,1.31)
box(wall,front+3,0,z+4.12,2.4,2.39,2.25)
dome(front+3,0,z+5.19,.86)
rod(dark,(front+4.06,0,z+4.41),(front+6.37,0,z+4.79),.21)

group='04 • Integrated mast and aerials'
mast=front-13.21
mh=bridge+2.63
if large:
    module(wall,mast,0,mh,11,11,11.8,.206,.38)
    module(deck,mast,0,mh+11.8,6.56,6.56,.23,.1,.35)
    for s in (-1,1):
        for i in range(2):
            module(edge,mast,s*(4.65-.89*i),mh+2.64+i*4.25,3.48,.46,2.7,.016)
    post(wall,mast,0,mh+12,4.14,1.81,16,1.46)
    post(seam,mast,0,mh+16,6.34,.53,12,.41)
    post(white,mast,0,mh+21,.44,1.33,16,.93)
    cap=mh+22
else:
    module(wall,mast,0,mh,7.11,6.53,7.8,.176,.27)
    module(deck,mast,0,mh+7.8,4.62,4.08,.27)
    post(wall,mast,0,mh+8,1.44,.78)
    module(wall,mast,0,mh+9,4.5,6.18,4,.19,.041)
    for s in (-1,1):
        loft(seam,[[(mast+s*(2.25-.19*h+o),y,mh+9+h)
            for h,y in ((.2,-2.83),(.2,2.83),(3.79,2.19),(3.79,-2.19))] for o in (0,.09)])
    cap=mh+13
post(seam,mast,0,cap,4 if large else 1,.09)
rod(dark,(mast,0,cap),(mast-2.5,0,cap-1.4),.052)
box(flag,mast-3.3,0,cap-1.55,1.91,.08,1.22)

group='05 • Exhaust trunks and boat deck'
module(hull,-8,0,z,59,beam*.992,3.42,.18,.097)
box(deck,-8,0,z+3.51,57,beam*.91,.19)
for x in ([-18,-4] if large else [-21]):
    module(wall,x,0,z+3.51,12,beam*.81,9.42,.187,.18,-1.46)
    module(dark,x-1.46,0,z+12.92,8.67,beam*.81-3.78,.34)
    for s in (-1,1):
        post(black,x-1.51,s*2.32,z+13.11,.31,1.89,12)
        for j in range(4):
            for i in range(2):
                h=4.5+i*4.3
                loft(dark,[[(x-4.43+j*1.85+a-(b-h)*.154,s*(W*.81-(b-3.51)*.187+o),z+b)
                    for a,b in ((0,h),(1.45,h),(1.45,h+3.11),(0,h+3.11))]
                    for o in (.04,.12)])
        for j in range(7):
            box(dark,x-7+j*1.12,s*(W-.26),z+2,.94,.14,1.74)
if not large:
    module(wall,-15.8,0,z+3.6,6.51,7,18,.141,.17,-1.4)
    post(seam,-17.2,0,z+21.5,8,.22,8,.099)
    for i in range(4):
        stripe(-17.2,-4+i,z+21.68+i*2,-17.2,4-i,.09,seam)
    for j in range(2):
        for i in range(4):
            p=(-6+i*1.22,(-1)**j*4.7,z+4)
            q=(-6+i*1.22,(-1)**(1+j)*1.18,z+7.34)
            rod(wall,p,q,.71,4)
            rod(dark,q,(q[0],q[1]*1.09,q[2]+.05),.57,4)
for s in (-1,1):
    for x in (-32,-28,-13,3):
        for i in range(3):
            y=s*(W-2)
            a=x+i*1.16
            rod(white,(a,y-.7,z+4.1),(a,y+.7,z+4.1),.42,9)
            stripe(a,y-.11,z+4.1,a,y+.11,.45,seam)
    rail((-34,s*(W-.72),z+3.6),(7,s*(W-.72),z+3.6))

group='06 • Foredeck, hatches and fittings'
for x,h,n in ([(.495*L,z+.11,8),(-30,z+3.61,6)] if large else [(.494*L,z+.11,4)]):
    box(dark,x,0,h+.23,n*1.51,10.77,.49)
    for i in range(n):
        for j in range(8):
            a=x+(i-(n-1)/2)*1.5
            b=(j-3.5)*1.31
            box(seam,a,b,h+.512,1.33,1.18,.13)
            box(hull,a-.52,b,h+.609,.142,1.01,.09)
gun=.683*L
post(dark,gun,0,z+.26,1.07,2.32,16)
module(edge,gun,0,z+1,6,5.15,2.62,.082,.32)
module(edge,gun,0,z+3.61,5.57,4.73,1.6,.53,.32,-.66)
box(seam,gun+2,0,z+3.46,1.66,1.22,1.96)
rod(wall,(gun+2.5,0,z+3.51),(gun+6,0,z+3.97),.32,10,.25)
rod(edge,(gun+5.9,0,z+3.96),(gun+11 if large else gun+9,0,z+4.61),.18,10,.136)
for s in (-1,1):
    for a,b in zip(stations[4:-2],stations[5:-1]):
        rail(*(section(t,w,z+.13,.93)[1 if s>0 else 0] for t,w in (a,b)))
    for i in range(3):
        post(dark,L*.79+i*1.11,s*2,z+.84,.92,.31)
post(edge,L*.95,0,z+1.86,3.76,.058)

group='07 • Hull identification'
def plating(x,z1):
    # Locate the chine at this elevation in the flaring bow.
    t=x/L
    for _ in range(5):
        h=z1/(1+2.18*((t-.46)/.54)**2/z)
        t=(x+1.18*(z-h)*((t-.46)/.54)**2)/L
    for (a,w),(b,v) in zip(stations,stations[1:]):
        if a<=t<=b:
            return (w+(v-w)*(t-a)/(b-a))*W*(.89+.11*(h-.36)/(z-1.3))
    raise ValueError(t)


for s in (-1,1):
    for i,digit in enumerate(idcode):
        for k,c in enumerate('abcdefg'):
            if c not in {'1':'bc','0':'abcdef','2':'abdeg','5':'acdfg','4':'bcfg'}[digit]:
                continue
            a,b=((0,1),(1,.5),(1,-.5),(0,-1),(-1,-.5),(-1,.5),(0,0))[k]
            x=L*.759-s*((i-1)*2.45+a*.81-(.9 if digit=="1" else 0))
            h=z*.64+b*1.48
            u,v=(.93,0) if k in (0,3,6) else (0,.74)
            for m,r,d in [(dark,.227,.07),(white,.15,.218)]:
                rod(m,(x-u,s*(plating(x-u,h-v)+d),h-v),
                    (x+u,s*(plating(x+u,h+v)+d),h+v),r,6)
    for t in (.59,.63,.68,.83,.87):
        y=plating(t*L,z*.71)
        rod(black,(t*L,s*(y-.27),z*.71),(t*L,s*(y+.12),z*.71),.37,4)
for name,(v,f,faces) in parts.items():
    data = bpy.data.meshes.new(name)
    data.from_pydata(v,[],f)
    mats = list(dict.fromkeys(m for m,_ in faces))
    for m in mats:
        data.materials.append(m)
    for p,(m,smooth) in zip(data.polygons,faces):
        p.material_index = mats.index(m)
        p.use_smooth = smooth
    bm = bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    assert all(e.is_manifold for e in bm.edges)
    # Signed tetrahedral volumes must be positive for every detached detail.
    remaining=set(bm.faces)
    while remaining:
        pending=[remaining.pop()]
        volume=0.
        while pending:
            face=pending.pop()
            a,*others=[tuple(v.co) for v in face.verts]
            def det(a,b,c):
                return sum(a[i]*(b[i-2]*c[i-1]-b[i-1]*c[i-2]) for i in range(3))
            volume+=sum(det(a,b,c) for b,c in zip(others,others[1:]))
            for e in face.edges:
                for adjacent in e.link_faces:
                    if adjacent in remaining:
                        pending.append(adjacent)
                        remaining.remove(adjacent)
        assert volume>0, (name,volume)
    bm.to_mesh(data)
    bm.free()
    data.update()
    obj = bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)

xs=[v.co.x for o in scene.objects for v in o.data.vertices]
assert abs(min(xs)+L)<.01 and abs(max(xs)-L)<.01
print('Triangles', sum(len(o.data.loop_triangles) for o in scene.objects))
bpy.ops.wm.save_as_mainfile(filepath=str(root/(vessel+'.blend')),compress=True)
if '--preview' in sys.argv:
    scene.world = bpy.data.worlds.new('Preview sky')
    scene.world.use_nodes=True
    scene.world.node_tree.nodes.get("Background").inputs["Color"].default_value=(.56,.65,.8,1)
    scene.world.node_tree.nodes.get("Background").inputs["Strength"].default_value=.67
    bpy.ops.object.light_add(type='SUN',location=(30,-40,100))
    bpy.context.object.rotation_euler = (.45,.49,.32)
    bpy.context.object.data.energy = 3
    bpy.context.object.data.angle = .14
    bpy.ops.mesh.primitive_plane_add(size=1024)
    bpy.context.object.data.materials.append(paint('Sea',(.021,.086,.139)))
    bpy.ops.object.camera_add(location=(110,-231,157))
    scene.camera = bpy.context.object
    scene.camera.rotation_euler = (Vector((0,0,12))-scene.camera.location).to_track_quat('-Z','Y').to_euler()
    scene.camera.data.type='ORTHO'
    scene.camera.data.ortho_scale=length*1.09
    scene.render.engine='CYCLES'
    scene.cycles.samples=4
    scene.cycles.use_denoising=True
    scene.render.resolution_x=1480
    scene.render.resolution_y=670
    scene.render.resolution_percentage=100
    scene.render.filepath=str(root/(vessel+'.png'))
    bpy.ops.render.render(write_still=True)
