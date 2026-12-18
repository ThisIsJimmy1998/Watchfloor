"""Coastal dune grass with trailing beach morning glory. Blender + Python."""
from pathlib import Path
from math import cos,sin,tau
from random import Random
import bpy
from mathutils import Vector
from bake import BEDS,bake

Z = Vector((0,0,1))
STRAW = Vector((.55,.412,.172))
GRASS = Vector((.119,.183,.048))
VINE = Vector((.064,.155,.047))
# Tussock centres and vigour. Low offsets leave bare sand between rhizomes.
PATCHES = {
    'a':[(-1.3,.27,.67),(-.98,-.33,.52),(-.53,.11,.87),(.21,.26,1),
         (.53,-.47,.46),(1.16,-.14,.72),(1.46,.34,.4)],
    'b':[(-.93,-.43,.56),(-.79,.44,.96),(-.13,.72,.54),(.08,-.13,.82),
         (.58,-.68,.67),(1.01,-.19,.49),(.66,.64,.56)],
    'c':[(-1.7,.06,.43),(-1.25,-.23,.62),(-.64,.19,.79),(-.22,-.18,.51),
         (.69,-.15,.86),(1.14,.24,1),(1.64,-.21,.49)]
}


def ray(a):
    return Vector((cos(a),sin(a),0))


def build(key):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    rng = Random(6721+ord(key))
    r = rng.uniform
    pts,cols,faces = [],[],[]
    wind = ray(dict(a=.36,b=2.58,c=-.29)[key])
    dry = dict(a=.19,b=.04,c=.32)[key]

    def add(p,col):
        pts.append(p)
        cols.append((*col,1))

    def strip(p,side,tint,start=False):
        i = len(pts)
        add(p-side,tint*.91)
        add(p+side,tint)
        if not start:
            faces.append((i-2,i-1,i+1,i))

    def seed(origin,scale):
        direction = ray(r(0,tau))
        side = Z.cross(direction)
        for j in range(4):
            t = j/3
            p = origin+scale*(Z*(.94*t-.08)+wind*.29*t*t+direction*.22*t)
            strip(p,side*.006,STRAW*(.28+.58*t),j==0)
        # Spiny globular infructescence, with bleached outer bristles.
        for j in range(13):
            axis = (ray(2.4*j)+Z*r(-1.7,1.7)).normalized()
            w = Z.cross(axis)*.013
            i = len(pts)
            add(p-w,STRAW*.56)
            add(p+w,STRAW*.68)
            add(p+axis*r(.068,.121)*scale,STRAW*1.38)
            faces.append((i,i+1,i+2))

    for x,y,v in PATCHES[key]:
        center = Vector((x,y,0))
        shade = r(.72,1.07)
        for j in range(round(41+39*v)):
            a = j*2.4+r(-.25,.25)
            d = ray(a)
            reach = r(.09,1)
            base = center+d*reach*.27*v+ray(r(0,tau))*.067
            tall = v*r(.66,1.12)
            width = r(.014,.031)
            curl = r(.39,.94)
            twist = r(-1.12,1.12)
            tint = GRASS.lerp(STRAW,min(1,dry+.63*r(0,1)**3))*r(.68,1.08)*shade
            for n,t in enumerate((0,.27,.57,.82,1)):
                # Outside blades bend down and away, the heart stays upright.
                lift = tall*(1.17*t-curl*(.24+.77*reach)*t**3)
                bend = tall*(d*(.18+.57*reach)*t**1.55+wind*.34*t**2)
                p = base+bend+Z*(lift-.16*(1-t)**4)
                col = tint.lerp(STRAW,t**4*.54)*(.23+.82*t)
                if n<4:
                    w = ray(a+tau/4+twist*t)*width*(.81+.33*sin(4.4*t))
                    strip(p,w,col,n==0)
                else:
                    i = len(pts)
                    add(p,col)
                    faces.append((i-2,i-1,i))
        seed(center,v)
        if v>.73:
            seed(center+ray(r(0,tau))*.14,v*.89)

    def flower(root):
        i = len(pts)
        add(root,Vector((.32,.039,.112)))
        for j in range(10):
            a = j*tau/10
            p = root+ray(a)*(.066 if j%2 else .052)+Z*(.082+.009*(j%2))
            add(p,Vector((.75,.31,.49))*r(.74,1.1))
            faces.append((i,i+j+1,i+(j+1)%10+1))

    # Creeping stems alternate folded, notched blades along a serpentine runner.
    for j in range(7):
        x,y,_ = PATCHES[key][j]
        p = Vector((x,y,.034))
        a = j*2.4
        for k in range(14):
            a += r(-.48,.48)
            p = p+ray(a)*r(.088,.15)
            p.z = r(.018,.047)
            for dimension,bound in ((0,2.06),(1,1.13)):
                if abs(p[dimension])>bound:
                    p[dimension] *= .977
                    a += 1.4
            strip(p,ray(a+tau/4)*.011,VINE*.47,k==0)
    offset = len(pts)-196
    for j in range(98):
        p,q = pts[offset+2*j:offset+2*j+2]
        root = (p+q)*.5
        u = (q-p).normalized() * (-1 if j%2 else 1)
        axis = (u+Z*r(.18,.79)+Z.cross(u)*r(-.48,.48)).normalized()*r(.145,.265)
        w = Z.cross(axis)*r(.39,.62)
        tint = VINE.lerp(GRASS,r(.1,.93))*r(.67,1.27)
        i = len(pts)
        for length,width,lift,light in [(0,0,0,.38),(.48,0,.008,.73),
                (.85,0,.009,1),(.94,.57,.025,1.18),(.54,1,.043,1),
                (.13,.65,.026,.68),(.12,-.64,.028,.67),(.55,-1,.046,.85),
                (.97,-.55,.031,1.07)]:
            add(root+axis*length+w*width+Z*lift,tint*light)
        boundary = (0,6,7,8,2,3,4,5)
        faces.extend((i+1,i+b,i+c) for b,c in zip(boundary,boundary[1:]+(0,)))
        if j%8==3:
            flower(root+axis*.52)

    rx,ry,height = BEDS[key]
    for dim,extent in enumerate((rx,ry)):
        lo,hi = min(p[dim] for p in pts),max(p[dim] for p in pts)
        for p in pts:
            p[dim] = extent*(2*(p[dim]-lo)/(hi-lo)-1)
    factor = height/max(p.z for p in pts)
    for p in pts:
        if p.z>0:
            p.z *= factor
    mesh = bpy.data.meshes.new('Dune vegetation')
    mesh.from_pydata(pts,[],faces)
    attr = mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
    for dst,col in zip(attr.data,cols):
        dst.color = col
    for f in mesh.polygons:
        f.use_smooth = True
    m = bpy.data.materials.new('Dune')
    m.roughness = .79
    m.use_nodes = True
    tex = m.node_tree.nodes.new('ShaderNodeVertexColor')
    tex.layer_name = 'Color'
    shader = m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value = .79
    m.node_tree.links.new(tex.outputs[0],shader.inputs['Base Color'])
    mesh.materials.append(m)
    obj = bpy.data.objects.new('Spinifex '+key,mesh)
    bpy.context.collection.objects.link(obj)
    path = Path(__file__).with_name('spinifex_'+key+'.blend')
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    bake(key)


for key in BEDS:
    build(key)
