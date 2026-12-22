"""Hull-bound shoulder wash on a 100 x 14 m reference hull, +X ahead.

The source holds colour in linear RGB and spray density in vertex alpha.
The faster, detached bow wave and the central propeller track are separate.
"""
from math import sin,cos,pi,exp
from random import Random
import bpy
from bake import HERE,bake


def smooth(a,b,x):
    t = min(1,max(0,(x-a)/(b-a)))
    return t*t*(3-2*t)


def srgb(code):
    return tuple(((v+14.025)/269.025)**2.4 for v in bytes.fromhex(code))


aqua,cap,glint = map(srgb,['61a39f','e2f3f2','f8ffff'])
points,faces,colors = [],[],[]


def blend(a,b,t):
    return tuple(p+(q-p)*t for p,q in zip(a,b))


def sample(x,offset,y,density,white):
    # Same shoulder curve as target-water.js, with a short return astern.
    u = 50-x
    d = 14*(.045+.46*smooth(0,23,u)) - 1.22*smooth(96,111,u)
    d += .27*sin(.33*u+phase)+.13*sin(.77*u-phase)
    d += offset*smooth(-3,10,u)
    points.append((x,-side*max(.15,d),min(.58,max(.04,y))))
    alpha = density*smooth(.95,5.4,u)*(1-smooth(103,110,u))
    color = blend(aqua,cap,max(0,min(1,white)))
    if white>1:
        color = blend(cap,glint,min(1,(white-1)*3))
    colors.append((*color,min(1,max(0,alpha))))


def connect(start,n,rows,sign=1):
    for j in range(rows-1):
        for k in range(n-1):
            a = start+j*n+k
            faces.append((a,a+n,a+n+1,a+1)[::side*sign])


def group(label):
    mesh = bpy.data.meshes.new(label)
    mesh.from_pydata(points,[],faces)
    attr = mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
    for p,c in zip(attr.data,colors):
        p.color = c
    for f in mesh.polygons:
        f.use_smooth = True
    mesh.materials.append(mat)
    bpy.context.collection.objects.link(bpy.data.objects.new(label,mesh))
    points.clear()
    colors.clear()
    faces.clear()


def patch(head,tail,drift,width,energy,rows,under=False):
    # Independent lobes carried aft, broad at the head and stretched into
    # tails. The outer margins narrow and split irregularly along the run.
    start = len(points)
    freq = r(3.9,8.9)
    angle = r(0,6.28)
    spread = r(-.45,1.15)
    profile = (-1,-.42,0,.55,1) if under else (-1,0,1)
    for j in range(rows):
        t = j/(rows-1)
        x = head+(tail-head)*t
        body = sin(pi*t**.75)**.61
        sway = sin(freq*t+angle)
        offset = drift+spread*(t-.3)+width*(.28*sway+r(-.12,.12))
        half = width*(.12+.88*body)*r(.61,1.22)
        strength = energy*body*r(.58,1.4)
        lift = (.1 if under else .36)*body*energy*r(.35,1.42)
        base = r(.04,.09) if under else r(.076,.176)
        for p in profile:
            z = offset+p*half*r(.74,1.18)
            a = (1-abs(p))*strength
            white = (.16 if under else .53)+a*.54+r(-.19,.14)
            if j==0 or j==rows-1:
                a=0
            sample(x,z,base+lift*(1-abs(p))**2,a,white)
    connect(start,len(profile),rows)


def eddy(x,z,rx,rz,turn):
    # Open spiral shed into the outboard fringe. Each strip narrows as
    # it rolls into the centre, with distinct holes in the white water.
    start = len(points)
    opening,arc = r(-2.7,.94),r(2.61,5.18)
    for j in range(13):
        t = j/12
        a = t*arc+opening
        rad = (1-.58*t)*r(.93,1.07)
        foam = sin(pi*t)**.6*r(.36,.83) if 0<j<12 else 0
        width = (.045+.172*foam)*r(.8,1.13)
        for p in (-1,0,1):
            u = rad-p*turn*width
            sample(x+rx*u*cos(a),z+turn*rz*u*sin(a),.078+.134*foam*(1-abs(p)),
                   foam*(1-abs(p)),.47+.65*foam)
    connect(start,3,13,-1)


def fleck(x,z,run,span):
    # Tapered wet flecks breaking free of longer strands.
    start = len(points)
    h = r(.08,.32)
    for j,(u,v) in enumerate(((0,0),(1,0),(0,1),(-1,0),(0,-1))):
        sample(x+run*u,z+span*v-u*.041,h if j==0 else h*.59,
               r(.5,1.07) if j==0 else 0,r(.94,1.32))
    for j in range(4):
        faces.append((start,start+1+(j+1)%4,start+1+j)[::side])


def shoulder(label):
    # Wide low patches show the submerged air rather than a continuous line.
    for i in range(17):
        head = 49 if i==0 else 49-i*6.18+r(-1.5,1.6)
        tail = -60 if i==16 else max(-59.75,head-r(5.3,12.8))
        patch(head,tail,r(-.53,.67),r(.84,1.72),r(.34,.66),11,True)
    group(label+' • aerated water')
    for i in range(47):
        x = r(-53,48)
        power = .65+.42*exp(-((x-26)/16)**2)
        patch(x,max(-59.8,x-r(3.2,10.2)),r(-.66,1.41),r(.34,.93),power*r(.72,1.35),10)
    group(label+' • trailing crests')
    for i in range(11):
        eddy(37-8.86*i+r(-3.6,3.6),r(.61,1.88),r(1.37,3.34),r(.44,1.04),1 if i%3 else -1)
    group(label+' • shear eddies')
    for i in range(61):
        x = r(-56,47)
        patch(x,max(-59.93,x-r(.83,4.26)),r(-.18,2.32),r(.083,.35),r(.39,.96),5)
    group(label+' • torn filaments')
    for i in range(26):
        x,z = r(-55,46),r(.17,2.49)
        for j in range(4):
            fleck(x+r(-1,1),z+r(-.42,.39),r(.064,.36),r(.049,.17))
    group(label+' • spindrift')


bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
mat = bpy.data.materials.new('Foam')
mat.roughness = .38
mat.use_nodes = True
tree = mat.node_tree
vcol = tree.nodes.new('ShaderNodeVertexColor')
vcol.layer_name = 'Color'
shader = tree.nodes.get('Principled BSDF')
tree.links.new(vcol.outputs[0],shader.inputs['Base Color'])
tree.links.new(vcol.outputs[1],shader.inputs['Alpha'])
for side,label in ((1,'Starboard'),(-1,'Port')):
    r = Random(823+side*131).uniform
    phase = r(0,6.28)
    shoulder(label)
bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'wash_side.blend'),compress=True)
bake()
