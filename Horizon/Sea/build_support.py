"""Type 815 Beijixing, visual approximation in metres. Run with bpy 5.3 and optional --preview."""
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


group = '01   Hull • frames and boot stripe'
# Stations are x, half beam and raised sheer at the stem.
frames = [(-65,7,0),(-61,7.8,0),(-54,8.3,0),(-40,8.6,0),
          (25,8.6,0),(36,8.28,.12),(44,7.6,.45),(51,6.45,1),
          (56,5.05,1.46),(60,3.55,1.94),(63,2,2.32),(64.5,1,2.49),(65,.1,2.55)]


def frame(x,w,s,z,r,offset):
    return [(x-offset*(max(0,x-36)/29)**2, j*w*r, z+s*max(0,z/6)**2) for j in (-1,1)]


for m,levels in [(red,[(-4.2,.62,12),(-2.5,.88,11),(-.2,.926,9.8)]),
                 (black,[(-.2,.926,9.8),(.38,.932,9)]),
                 (hull,[(.38,.932,9),(3,.96,5),(6,1,0)]),
                 (deck,[(6,1,0),(6.11,.995,0)])]:
    sections=[]
    for station in frames:
        pts = [frame(*station,*level) for level in levels]
        sections.append([a for a,b in pts]+[b for a,b in reversed(pts)])
    loft(m,sections)

group = '02   Galleries and portlights'
box(seam,-10,0,7.36,91,12.8,2.55)
box(deck,-10,0,8.75,90,16.7,.32)
for s in (-1,1):
    box(hull,-10,8.25*s,8.69,90,.24,.59)
    for x in (-54,-41,-24,-7,10,26):
        box(hull,x,s*8.24,7.4,1.45,.42,2.91)
        rod(hull,(x-.68,s*8.24,6),(x+1.2,s*8.24,8.68),.5,4)
    rail((-54,s*8.16,6.1),(34,s*8.16,6.1))
    for x in range(-53,35,4):
        box(dark,x,s*6.45,7.42,1.28,.13,1.95)
        box(hull,x,s*6.54,7.38,1.1,.1,1.88)
        box(glass,x,s*6.61,7.8,.46,.1,.47)
    for x in range(-53,30,2):
        if x%10!=5:
            y = (8.386 if x>=-40 else 8.386+(x+40)*.021)*s
            rod(black,(x,y-.21*s,4.54),(x,y+.09*s,4.54),.17,9)
    for a,b in zip(frames[5:],frames[6:]):
        rail((a[0],s*a[1]*.985,6.12+a[2]),(b[0],s*b[1]*.985,6.12+b[2]))

group = '03   Flight deck • landing marks'
box(deck,-56,0,6.21,17.94,15,.19)
for s in (-1,1):
    box(white,-56,s*6.77,6.32,16.7,.13,.03)
    box(white,-56+s*8.35,0,6.32,.14,13.6,.03)
    box(white,-57.45,s*.83,6.34,2.8,.33,.04)
    box(white,-57.45,s*4.99,6.34,.16,3.45,.04)
box(white,-57.45,0,6.34,.38,1.67,.04)
for i in range(40):
    a,b = [j*pi/20 for j in (i,i+1)]
    rod(white,(-57.45+3.2*cos(a),3.2*sin(a),6.32),
        (-57.45+3.2*cos(b),3.2*sin(b),6.32),.092,5)
box(wall,-41,0,9.9,12.3,13.4,6)
box(deck,-41,0,12.98,12.6,13.7,.17)
box(dark,-47.19,0,9.53,.13,9.1,5.98)
for i in range(18):
    box(seam,-47.28,0,6.82+.31*i,.08,8.75,.278)
for s in (-1,1):
    rail((-47,s*6.61,13.1),(-35,s*6.61,13.1))
    for x in (-45,-44,-42,-41,-36):
        box(glass,x,s*6.71,11.42,.4,.09,.56)

group = '04   Forward bridge'
box(wall,17,0,10.33,22,13.42,2.86)
box(wall,20,0,13.34,16,13.42,3.22)
box(deck,20,0,15,16.45,13.7,.2)
box(wood,31.32,0,8.99,6.26,15.74,.14)
box(wall,22.25,0,16.17,11.7,11.9,2.18)
box(edge,22.45,0,17.38,12.4,12.45,.26)
for s in (-1,1):
    for x in (8,8.8,10.4,11.2,14,15,19.5,23,26):
        for z in ([10.5,13.5] if x>12 else [10.5]):
            box(glass,x,s*6.74,z,.44,.12,.57)
    for x in (18,19,20.5,23.4,24.4,25.4,26.4,27.4):
        box(glass,x,s*5.98,16.45,.76,.1,.82)
    box(wall,25.8,s*7.02,15.4,4.5,2.4,.87)
    box(glass,26,s*7.02,16.29,4,2.28,.92)
    box(edge,25.8,s*7.02,16.85,4.7,2.51,.23)
    box(flag if s>0 else glass,27.66,s*8.28,16.49,.36,.14,.21)
    rail((16.39,s*6,17.51),(28.58,s*6,17.51))
    rail((6,s*6.3,11.77),(12,s*6.3,11.77))
    for i in range(11):
        box(edge,6.2+i*.49,s*5.7,12+i*.29,.52,1.06,.17)
for i in range(-6,7):
    box(glass,28.14,i*.88,16.46,.12,.75,.95)
rail((28.58,-6,17.51),(28.58,6,17.51))

group = '05   Uptakes and boat deck'
box(wall,-13,0,10.55,9,10,3.32)
box(deck,-13,0,12.24,9.35,10.4,.24)
box(wall,-13.6,0,14.31,5.7,6.05,4.1)
box(dark,-13.6,0,16.54,5.85,6.1,1.4)
for s in (-1,1):
    for i in range(8):
        box(black,-13.6,s*3.075,15.8+i*.17,5.32,.11,.09)
    for x in (-15,-13.5,-12):
        post(black,x,s*1.43,17.13,.6,.64,12)
    for x in (-24,-19):
        post(edge,x,s*5.1,8.86,4.2,.17)
        rod(edge,(x,s*5.1,13),(x,s*7.22,13.29),.16)
        post(dark,x,s*7.21,10.42,2.87,.038)
    loft(edge,[[(x,s*7+y,z) for y,z in ((-r,10.75),(-.55*r,9.85),(.55*r,9.85),(r,10.75))]
               for x,r in ((-25,.72),(-20,.93),(-18,.1))])
    box(dark,-22,s*7,10.78,4.88,1.37,.09)
    for x in (-33,-28,-8,1,4):
        for j in range(2):
            y = s*(6+j*1.09)
            rod(white,(x-.88,y,9.47),(x+.88,y,9.47),.46,10)
            for dx in (-.53,.53):
                rod(seam,(x+dx-.04,y,9.47),(x+dx+.04,y,9.47),.47,10)
    rail((-35,8.2*s,8.87),(6,8.2*s,8.87))

group = '06   Lattice sensor mast'
for sx in (-1,1):
    for sy in (-1,1):
        def leg(i):
            return (13.04+sx*(3.35-.46*i),sy*(3.36-.46*i),15+i*3.24)
        rod(hull,leg(0),leg(6),.18,6,.086)
        for i in range(6):
            x,y,z = leg(i)
            a,b,c = leg(i+1)
            rod(edge,(x,y,z),(a,-b,c),.062)
            rod(edge,(x,y,z),(26.08-a,b,c),.062)
            if sy>0:
                rod(wall,(x,y,z),(x,-y,z),.096)
            if sx>0:
                rod(wall,(x,y,z),(26.08-x,y,z),.096)
for z,w in ((20,8.4),(25,7.7),(30,5.1),(34.4,2)):
    box(deck,13,0,z,3,w,.2)
    rod(edge,(13,-w*.79,z+.12),(13,w*.79,z+.12),.09)
    for s in (-1,1):
        post(edge,13,s*w*.79,z+.12,2,.046)
        post(wall,13,s*w*.39,z+.12,.9,.14)
        box(edge,13,s*w*.39,z+1.13,1.75,.31,.23)
post(wall,13,0,34.4,3.9,.08)
box(flag,8.91,-3.2,26,1.84,.084,1.24)
rod(dark,(9.79,-3.2,26.5),(13,-3.2,25.1),.029)

group = '07   Radomes • fabric panels'
for x,z,r in ((22.9,20.83,2.86),(-2,15,3.55),(-30.5,18.13,2.94)):
    base = 17.52 if x>0 else 8.9
    if x<-20:
        for s in (-1,1):
            for t in (-1,1):
                rod(wall,(x+s*2.8,t*2.8,base),(x+s*1.3,t*1.3,15.46),.171)
                rod(edge,(x+s*2.8,t*2.8,base),(x+s*1.3,-t*1.3,15.46),.086)
        box(deck,x,0,14.96,5.77,5.77,.25)
        base = 15
    post(wall,x,0,base,z-r*.77-base,r*.42,18,r*.68)
    post(seam,x,0,z-r*.85,.24,r*.62,20)
    def globe(theta,phi,offset=0):
        radius = r+offset
        return (x+radius*cos(theta)*cos(phi),radius*cos(theta)*sin(phi),z+radius*sin(theta))
    loft(white,[[globe(i*pi/16,j*pi/12) for j in range(24)] for i in range(-7,8)],True)
    for i in (-3,0,3):
        for j in range(24):
            rod(edge,globe(i*pi/16,j*pi/12),globe(i*pi/16,(j+1)*pi/12),.022,4)
    for j in range(0,24,3):
        for i in range(-5,7):
            rod(edge,globe(i*pi/16,j*pi/12),globe((i+1)*pi/16,j*pi/12),.021,4)

group = '08   Forecastle fittings'
post(wall,39.5,0,6.35,1.62,1.63,16,1.22)
box(wall,39.5,0,8.41,2.6,2.34,1.45)
for s in (-1,1):
    rod(dark,(40,s*.25,8.47),(44,s*.25,9.05),.085)
    for x in (47,49):
        rod(dark,(x,s*1.15,7.51),(x,s*3.6,7.51),.49,10)
        post(black,x,s*2.4,6.63,1.5,.3)
    rod(black,(47,s*2.1,7.05),(56,s*3.4,7.63),.14)
    for x in (42,45,53,57):
        for j in (-1,1):
            post(dark,x+j*.32,s*(5 if x<50 else 3.82),6.25,.87+(x-39)*.078,.21)
    rod(black,(52,s*4.06,4.5),(52,s*6,4.5),.66,10)
    rod(dark,(52,s*6.12,4.47),(51.1,s*6.41,3.62),.21)
    rod(dark,(50.44,s*6.56,4.25),(51.65,s*6.34,3.28),.18)
post(edge,63,0,8.45,2.65,.066)

group = '09   Pennant number'
for s in (-1,1):
    for digit,segments in enumerate(('abcdefg','acdfg','bc')):
        for k,seg in enumerate('abcdefg'):
            if seg not in segments:
                continue
            u,v = ((0,1),(1,.5),(1,-.5),(0,-1),(-1,-.5),(-1,.5),(0,0))[k]
            x = 43.5-s*((digit-1)*2.25+u*.79)
            z = 3.62+v*1.23
            def side(x,z):
                # Interpolate the flared plating at the paint stripe
                frac=(z-3.12)/3.34
                station=x+5*(1-frac)*((x-36)/29)**2
                width=7.6-(station-44)*(.085 if station<=44 else .164)
                return s*(width*(.96+.04*frac)+.04)
            dx,dz = (.93,0) if k in (0,3,6) else (.08,.61)
            rod(black,(x-dx,side(x-dx,z-dz),z-dz),
                (x+dx,side(x+dx,z+dz),z+dz),.144,6)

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
    assert bm.calc_volume(signed=True)>0
    bm.to_mesh(data)
    bm.free()
    data.update()
    obj = bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)

print('Triangles', sum(len(o.data.loop_triangles) for o in scene.objects))
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Support.blend'),compress=True)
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
    bpy.ops.object.camera_add(location=(86,-231,110))
    scene.camera = bpy.context.object
    scene.camera.rotation_euler = (Vector((0,0,12))-scene.camera.location).to_track_quat('-Z','Y').to_euler()
    scene.camera.data.type='ORTHO'
    scene.camera.data.ortho_scale=139
    scene.render.engine='CYCLES'
    scene.cycles.samples=4
    scene.cycles.use_denoising=True
    scene.render.resolution_x=1480
    scene.render.resolution_y=670
    scene.render.resolution_percentage=100
    scene.render.filepath=str(root/'Support.png')
    bpy.ops.render.render(write_still=True)
