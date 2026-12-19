"""Build the reference 100 x 14 metre bow breaker with bpy and Art/export.py.

Local -Y in Blender is game +Z. No subsurface mesh or trail at the hull.
The Foam point attribute supplies WFR byte +19 instead of thermal response.
"""
from math import cos, sin, exp, pi, tau
from pathlib import Path
from random import Random
from struct import pack
import sys

import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent))
import export

WATER = (0x61,0xa3,0x9f)
CAP = (0xe2,0xf3,0xf2)
GLINT = (0xfb,0xff,0xfe)


def clamp(v):
    return max(0,min(1,v))


def fade(a,b,v):
    t = clamp((v-a)/(b-a))
    return t*t*(3-2*t)


def pigment(air):
    # Interpolate optical densities independently of the edge mask.
    a,b,t = (WATER,CAP,air) if air<=1 else (CAP,GLINT,min(1,air-1))
    return tuple(((u+(v-u)*t+14.025)/269.025)**2.4 for u,v in zip(a,b))+(1,)


class Surface:
    def __init__(self,side):
        self.side = side
        self.vertices,self.polys,self.colors,self.foam = [],[],[],[]

    def point(self,t,r,h,air,mask):
        self.vertices.append((50-t,-r*self.side,h))
        self.colors.append(pigment(air))
        self.foam.append(clamp(mask))
        return len(self.vertices)-1

    def quad(self,a,b,c,d):
        # Advancing away from the stem then outboard gives an upward normal
        # on the starboard side. Split explicitly across the shorter diagonal.
        def dist(i,j):
            return sum((u-v)**2 for u,v in zip(self.vertices[i],self.vertices[j]))
        if dist(a,c)>dist(b,d):
            a,b,c,d = b,c,d,a
        self.polys.extend([(a,b,c)[::self.side],(a,c,d)[::self.side]])

    def link(self,label,material):
        mesh = bpy.data.meshes.new(label)
        mesh.from_pydata(self.vertices,[],self.polys,shade_flat=False)
        mesh.materials.append(material)
        colors = mesh.color_attributes.new(name="Color",type="FLOAT_COLOR",domain="POINT")
        colors.data.foreach_set("color",[v for rgba in self.colors for v in rgba])
        density = mesh.attributes.new(name="Foam",type="FLOAT",domain="POINT")
        density.data.foreach_set("value",self.foam)
        mesh.update()
        assert not mesh.validate()
        bpy.context.collection.objects.link(bpy.data.objects.new(label,mesh))


class Breaker:
    def __init__(self,side,seed):
        self.s = side
        self.rng = Random(seed)
        self.phase = self.rng.uniform(-pi,pi)
        self.gaps = [(c+self.rng.uniform(-1.4,1.4),self.rng.uniform(.52,1.69))
                     for c in (12.6,18.2,21.9,28,32.4,36.2)]

    def state(self,t):
        p = self.phase
        # Same crestAt and 6%-beam offset as the game's Kelvin wake.
        crest = .3536*max(t-5,0)+7*(1-exp(-t/16))
        foot = fade(0,4,t)
        life = fade(0,2.8,t)*(1-fade(28,40,t))
        energy = life*exp(-max(t-9,0)/24)
        gap = min(fade(.13,w,abs(t-x)) for x,w in self.gaps)
        drift = (.146*sin(.96*t+p)+.074*cos(2.45*t-p)+.22*sin(.51*t))*foot
        centre = crest+.84*fade(0,2.7,t)+drift
        width = (.22+.78*foot)*(1.42+.37*sin(.62*t+p)+.22*cos(2.05*t))*(.64+.36*gap)
        relief = energy*(.86+.114*sin(1.55*t+p)+.09*cos(3.01*t))*(.27+.73*gap)
        return centre,width,relief,energy*gap

    def sheet(self,mat):
        # An aerated inside ramp leads into a sharp curling shoulder. The
        # outside fans into separate feathered fans, broken at troughs.
        mesh = Surface(self.s)
        rng = self.rng
        profile = [
            (-1.18,.0,.02,0),(-.88,.11,.13,.24),(-.64,.26,.36,.48),
            (-.43,.54,.65,.74),(-.225,.84,.92,.94),(-.082,.969,1.14,1),
            (.037,1,1.3,1),(.16,.86,1.15,.97),(.212,.54,.91,.83),
            (.301,.26,.78,.67),(.48,.124,.62,.56),(.706,.07,.39,.36),
            (1.066,0,.18,0)]
        prev = []
        for i in range(161):
            t = i*.25+(rng.uniform(-.058,.058) if 0<i<160 else 0)
            r,w,h,life = self.state(t)
            row = []
            for j,(u,v,tint,density) in enumerate(profile):
                off = u*(1+rng.uniform(-.15,.15))
                distance = max(.028,r+off*w*fade(0,2.2,t))
                dt = .04*sin(j*1.3+t*2)*fade(0,3,t)*(1-fade(38,40,t))
                z = .041+h*v*rng.uniform(.92,1.088)
                color = max(0,tint*rng.uniform(.81,1.19)*(.63+.37*life))
                row.append(mesh.point(t+dt,distance,z,color,life**.52*density*rng.uniform(.82,1.19)))
                if i and j:
                    if (life<.019 and t<37) or (j in (1,12) and rng.random()<.177):
                        continue
                    if j in (2,11) and life<.32 and rng.random()<.23:
                        continue
                    mesh.quad(prev[j-1],row[j-1],row[j],prev[j])
            prev = row
        mesh.link("Breaking front",mat)

    def curls(self,mat):
        mesh = Surface(self.s)
        rng = self.rng
        # Overturning water noses out then hooks back into the face. Let
        # individual tongues thin out before the next one starts.
        for a,b in [(1.7,4.88),(4.34,7.84),(7.3,11.95),(13,17),(18.1,21.4),
                    (22,27.1),(27.9,31.6),(32.5,36.6)]:
            start = a+rng.uniform(-.38,.52)
            span = b-a+rng.uniform(-.41,.73)
            prev = []
            for k in range(15):
                u = k/14
                t = start+span*u
                r,w,h,life = self.state(t)
                fullness = sin(pi*u)**.67
                lift = h*fullness*rng.uniform(.83,1.11)
                row = []
                for j,(dr,dz) in enumerate([(-.17,.84),(-.05,1.04),(.113,1.19),
                                             (.273,1.15),(.377,1.01),(.41,.81),(.388,.64),(.33,.54)]):
                    v = j/7
                    ripple = .035*sin(k*1.74+j*.45)
                    reach = w*dr*(.43+.57*fullness)
                    y = .046+.8*h*(1-fullness)+lift*(dz+ripple)
                    mask = life**.43*fullness*fade(0,.23,v)*(1-fade(.68,1,v))
                    row.append(mesh.point(t+.16*v*fullness,r+reach,max(.041,y),
                                          rng.uniform(.94,1.63)-.47*v**4,mask*1.22))
                    if j and k:
                        if v>.65 and rng.random()<.154:
                            continue
                        mesh.quad(prev[j-1],row[j-1],row[j],prev[j])
                prev = row
        mesh.link("Overturning lips",mat)

    def lace(self,mat):
        rng = self.rng
        mesh = Surface(self.s)
        for i in range(64):
            start = rng.uniform(3,34)
            span = rng.uniform(.67,min(4.63,39-start))
            outward = rng.choice((1,1,1,-1))
            offset = rng.uniform(.61,1.59)
            spread = rng.uniform(-.36,.43)
            width = rng.uniform(.059,.332)
            prev = []
            for k in range(7):
                u = k/6
                t = start+span*u
                r,w,h,life = self.state(t)
                radius = r+outward*(offset+spread*u+.07*sin(t*3.73))
                band = width*(.11+sin(pi*u)**.68)*rng.uniform(.71,1.31)
                row = []
                for j in (-1,0,1):
                    z = .043+h*(.14-.085*abs(j))*rng.uniform(.68,1.43)
                    mask = 0 if j else (.62+.21*life)*sin(pi*u)
                    row.append(mesh.point(t,max(.061,radius+j*band),z,
                                          rng.uniform(.36,1.08),mask))
                if k:
                    for j in (0,1):
                        mesh.quad(prev[j],row[j],row[j+1],prev[j+1])
                prev = row
        mesh.link("Trailing filaments",mat)

    def spray(self,mat):
        mesh = Surface(self.s)
        rng = self.rng
        for i in range(47):
            start = rng.uniform(2.16,24)
            r,w,h,life = self.state(start)
            if life<.16:
                continue
            a = r+w*rng.uniform(.04,.33)
            burst = rng.uniform(.27,.52)
            for j in range(7):
                u = rng.random()
                t = start+rng.uniform(-.33,.38)+.56*u
                dr = u*burst+rng.uniform(0,.14)
                z = .048+h*(.92+.46*sin(pi*u)-.35*u*u)*rng.uniform(.85,1.04)
                # Wind-stripped tapered spray. Each shard is a short nonplanar
                # kite, with density confined to the bright central ridge.
                size = rng.uniform(.029,.102)*(.71+.29*life)
                center = mesh.point(t,a+dr,z,1.8,.88*life**.44)
                row = []
                for du,dv,dh in [(-1.32,-.52,-.64),(.22,-.68,-.17),(1.56,.71,.09),(-.27,.73,-.27)]:
                    row.append(mesh.point(t+du*size,a+dr+dv*size,max(.041,z+dh*size),1.18,0))
                for k in range(4):
                    mesh.polys.append((row[k-1],row[k],center)[::self.s])
        mesh.link("Spindrift",mat)


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    mat = bpy.data.materials.new("whitewater")
    mat.metallic,mat.roughness = 0,.29
    mat.use_nodes = True
    vc = mat.node_tree.nodes.new("ShaderNodeVertexColor")
    vc.layer_name = "Color"
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = mat.roughness
    mat.node_tree.links.new(vc.outputs[0],shader.inputs[0])
    for side,seed in [(1,171),(-1,863)]:
        breaker = Breaker(side,seed)
        breaker.sheet(mat)
        breaker.curls(mat)
        breaker.lace(mat)
        breaker.spray(mat)
    name = "wash_bow"
    path = HERE/(name+".blend")
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    masks = {}
    for obj in bpy.context.scene.objects:
        densities = obj.data.attributes["Foam"].data
        for v in obj.data.vertices:
            key = pack("<3f",*export.axes(v.co))
            value = export.byte(densities[v.index].value)
            assert masks.setdefault(key,value)==value
    tones = {"whitewater":(.45,1)}
    export.ASSETS[name] = (str(path.relative_to(export.ROOT)),tones,None)
    blob = bytearray(export.encode(name))
    count = export.HEADER.unpack_from(blob)[1]
    rows = list(export.VERTEX.iter_unpack(blob[12:12+count*24]))
    bounds = tuple(tuple(fn(v[i] for v in rows) for i in range(3)) for fn in (min,max))
    export.ASSETS[name] = (str(path.relative_to(export.ROOT)),tones,bounds)
    # Ordinary WFR validation requires nonzero IR. Validate the base mesh
    # before substituting coverage, then check the full wake-specific range.
    export.validate(name,blob)
    assert count<=12500 and bounds[0][1]>=.04 and bounds[1][1]<=1.45
    for k in range(count):
        start = 12+k*24
        blob[start+19] = masks[bytes(blob[start:start+12])]
        assert blob[start+15]==export.byte(.45)
    values = blob[31:12+count*24:24]
    assert min(values)==0 and max(values)==255 and len(set(values))>200
    export.OUTPUT.mkdir(parents=True,exist_ok=True)
    out = export.OUTPUT/(name+".wfr")
    out.write_bytes(blob)
    assert out.read_bytes()==blob


if __name__ == "__main__":
    build()
