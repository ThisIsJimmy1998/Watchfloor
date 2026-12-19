"""Twin screw stern wash, 100 m reference hull, 14 m beam, +X ahead.

Use Python with bpy. Blender Z is elevation. The film density in FoamMask
takes the place of thermal intensity in WFR byte 19 for the wake material.
"""
from math import sin, cos, sqrt, exp, pi
from pathlib import Path
from random import Random
import struct
import sys

import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent))
import export

B = 14
RNG = Random(53308)
rand = RNG.uniform
masks = {}


def linear(hexcolor):
    return tuple(((v+14.025)/269.025)**2.4 for v in bytes.fromhex(hexcolor))


DEEP = linear("61a39f")
WHITE = linear("e2f3f2")
LIP = linear("f7ffff")


def clamp(x):
    return min(1,max(0,x))


def smooth(x):
    t = clamp(x)
    return t*t*(3-2*t)


def decay(d):
    return exp(-d/90)*(1-smooth((d-53)/48))


def axis(d,side):
    # Match target-water's widening pair of propeller jets, then add drift.
    trail = max(0,d-1)*.01
    meander = .46*sin(d*.25+side*1.13)+.28*cos(.52*d+side*.71)
    return side*B*(.18+.12*sqrt(trail))+meander*min(1,.13*d)


def rolls(d,z):
    return (.39*sin(d*1.07+z*2.91+.85*cos(z*1.82-d*.7))
            +.28*cos(d*.44-z*1.8+sin(d*.56+z*3.1))
            +.19*sin(2.84*d+z*3.32)+.14*cos(d*2.38-z*5.86))


def water(d,z):
    distance = min(abs(z-axis(d,s)) for s in (-1,1))
    half = B*(.18+.09*d*.01)
    prop = 1-smooth(distance/half)
    churn = rolls(d,z)
    bulge = exp(-d/23)*(.135+.16*prop+.12*churn)
    return .048+max(.006,bulge),prop,churn


class Patch:
    def __init__(self):
        self.points,self.faces,self.colors,self.density = [],[],[],[]

    def point(self,d,z,y,alpha,white):
        p = (-49-d,-z,min(.78,max(.035,y)))
        self.points.append(p)
        self.density.append(clamp(alpha))
        a,b,t = (DEEP,WHITE,clamp(white)) if white<=1 else (WHITE,LIP,clamp((white-1)*3))
        self.colors.append(tuple(u+(v-u)*t for u,v in zip(a,b))+(1,))
        return len(self.points)-1

    def quad(self,a,b,c,d):
        # Increasing distance aft and transverse position give an upward face.
        if RNG.random()<.5:
            self.faces.extend([(a,b,c),(a,c,d)])
        else:
            self.faces.extend([(a,b,d),(b,c,d)])

    def save(self,name,mat):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.points,[],self.faces)
        mesh.polygons.foreach_set("use_smooth",[True]*len(self.faces))
        mesh.materials.append(mat)
        attr = mesh.color_attributes.new(name="Color",type="FLOAT_COLOR",domain="POINT")
        attr.data.foreach_set("color",[v for rgba in self.colors for v in rgba])
        density = mesh.attributes.new("FoamMask","FLOAT","POINT")
        density.data.foreach_set("value",self.density)
        mesh.update()
        assert not mesh.validate(),name
        for p,value in zip(mesh.vertices,self.density):
            key = struct.pack("<3f",*export.axes(p.co))
            assert key not in masks
            masks[key] = export.byte(value)
        bpy.context.collection.objects.link(bpy.data.objects.new(name,mesh))


def wash(mat):
    patch = Patch()
    rows,cols = 156,36
    last = []
    for j in range(rows+1):
        # Extra samples in the first few metres behind the flat transom.
        t = j/rows
        d = 101*t*(.45+.55*t)
        half = B*(.46+.22*sqrt(t))
        phase = .27*sin(d*.51)+.35*cos(.32*d+.42)
        row = []
        for i in range(cols+1):
            u = (i-cols/2+rand(-.24,.24))/(cols/2)
            z = half*u + phase + abs(u)**3*(.68*sin(.61*d+u)+.47*cos(.93*d+3*u))
            h,jet,roll = water(d,z)
            # A pocket of exposed sea between the two fresh white boils.
            core = 1-smooth((abs(u)-.37)/.61)
            split = 1-.76*exp(-d/16)*exp(-z*z*.85)
            vigour = (.58*core*split+.53*jet+.37*roll+rand(-.12,.12))
            fade = decay(d)*smooth(d/1.22)
            density = clamp(vigour*fade*1.33)
            if i in (0,cols):
                density = 0
            q = patch.point(d,z,.035+(h-.035)*clamp(1.6*vigour),density,
                            (.08+.64*jet+.58*roll+.23*core)*(.58+.42*fade))
            row.append(q)
            if j and i:
                ids = [last[i-1],last[i],q,row[-2]]
                values = [patch.density[k] for k in ids]
                if max(values)>.032 or (d>89 and abs(u)<.12+.3*(101-d)/12):
                    patch.quad(*ids)
        last = row
    patch.save("Wake • parted aerated water",mat)


def curls(mat):
    for side in (-1,1):
        patch = Patch()
        for j in range(72):
            # Long torn strands far aft, short curled lips near the screws.
            start = rand(.12,91) if j>27 else rand(.22,14)
            reach = min(100-start,rand(1.9,6.9)*(1+start*.013))
            width = rand(.14,.78)
            offset = rand(-2.75,3.77)*(1+.008*start)
            drift = rand(-.76,1.36)
            curl = rand(-.81,.84)
            peak = rand(.17,.44)*exp(-start/27)
            strength = rand(.73,1.25)
            last = []
            for step in range(9):
                t = step/8
                d = start+t*reach
                middle = axis(d,side)+side*(offset+drift*t+curl*sin(t*pi*1.28))
                fan = sin(pi*t)**.68
                span = width*(.085+fan)*rand(.71,1.13)
                bed,prop,roll = water(d,middle)
                row = []
                for i,u in enumerate([-.97,-.42,.05,.33,1]):
                    z = middle+u*span
                    profile = ([0,.39,.88,1,0] if side>0 else [0,1,.88,.39,0])[i]
                    lift = peak*fan*profile*rand(.68,1.09)
                    y = .045+(bed-.035)*(.47+.66*profile)+lift
                    alpha = fan*profile*strength*decay(d)*(.93+.29*prop+.21*roll)
                    idx = patch.point(d,z,y,alpha,.22+.79*profile+.25*prop+rand(-.11,.12))
                    row.append(idx)
                    if step and i:
                        patch.quad(last[i-1],last[i],idx,row[-2])
                last = row
        patch.save("Starboard • rollers" if side>0 else "Port • rollers",mat)


def shreds(mat):
    patch = Patch()
    for j in range(310):
        side = RNG.choice((-1,1))
        d = rand(1,88) if j>147 else rand(.48,16)
        z = axis(d,side)+side*rand(-2.3,4.9)*(1+.009*d)
        height,jet,roll = water(d,z)
        y = height+rand(.015,.195)*exp(-d/18)
        a = rand(.087,.44)*(1+d*.02)
        b = rand(.034,.16)
        shear = rand(-.32,.32)
        alpha = decay(d)*rand(.52,1.12)
        mid = patch.point(d,z,y+.033,alpha,1.26)
        rim = []
        for k in range(5):
            theta = k*2*pi/5
            dx = a*cos(theta)
            rim.append(patch.point(d+dx,z+b*sin(theta)+shear*dx,y-.014,0,.71))
        for k in range(5):
            patch.faces.append((mid,rim[k-1],rim[k]))
    patch.save("Spray • detached ribbons and flecks",mat)


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    mat = bpy.data.materials.new("Foam")
    mat.roughness,mat.metallic = .42,0
    mat.use_nodes = True
    tree = mat.node_tree
    color = tree.nodes.new("ShaderNodeVertexColor")
    color.layer_name = "Color"
    density = tree.nodes.new("ShaderNodeAttribute")
    density.attribute_name = "FoamMask"
    shader = tree.nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = mat.roughness
    tree.links.new(color.outputs[0],shader.inputs[0])
    tree.links.new(density.outputs["Fac"],shader.inputs["Alpha"])
    wash(mat)
    curls(mat)
    shreds(mat)
    name = "wash_stern"
    path = HERE/(name+".blend")
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    # Ignore unused vertices in eroded regions when measuring the rendered mesh.
    export.ASSETS[name] = (str(path.relative_to(export.ROOT)),{"Foam":(.45,1)},None)
    data = bytearray(export.encode(name))
    _,count,_ = export.HEADER.unpack_from(data)
    assert count<=14500
    offsets = range(12,12+24*count,24)
    coords = [struct.unpack_from("<3f",data,k) for k in offsets]
    bounds = [tuple(f(axis) for axis in zip(*coords)) for f in (min,max)]
    export.ASSETS[name] = (str(path.relative_to(export.ROOT)),{"Foam":(.45,1)},bounds)
    assert bounds[0][0]==-150 and bounds[1][0]==-49
    assert .03499<=bounds[0][1]<bounds[1][1]<=.78001
    # The ordinary WFR validator requires nonzero IR. Validate geometry
    # before substituting our mask, which deliberately contains zeroes.
    export.validate(name,data)
    for k in offsets:
        data[k+19] = masks[bytes(data[k:k+12])]
        assert data[k+15]==export.byte(.45)
    assert min(data[k+19] for k in offsets)==0 and max(data[k+19] for k in offsets)==255
    export.OUTPUT.mkdir(parents=True,exist_ok=True)
    output = export.OUTPUT/(name+".wfr")
    output.write_bytes(data)
    assert output.read_bytes()==data


if __name__ == "__main__":
    build()
