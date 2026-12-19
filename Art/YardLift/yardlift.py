"""Rebuild both dockside fork trucks with Python + bpy. Blender +X is forward."""
from math import cos, sin, tau
from pathlib import Path
from random import Random
import sys

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent))
import export

# harbour-detail.js liftTruck and target-works.js P.
PAINT = {
    "plant": ("e0a21c",.95,.62), "amber": ("df8120",.81,.61),
    "steel": ("8a9096",.95,.58), "galv": ("b9bec2",.95,.6),
    "dark": ("33373b",.7,.5), "rubber": ("1d1e20",.25,.55),
    "timber": ("8a6c48",.35,.52), "kerb": ("b4b3ab",.3,.55),
    "red": ("b5382c",.9,.55), "white": ("e7e8e3",.9,.5),
}
materials, faces = {}, []
SIDES = (-1,1)


def setup():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    materials.clear()
    for key in PAINT:
        mat = bpy.data.materials.new(key)
        mat.roughness, mat.metallic = {
            "rubber": (.88,0), "timber": (.8,0), "steel": (.51,.65),
            "galv": (.34,.76), "dark": (.62,.38),
        }.get(key,(.55,.22))
        mat.use_nodes = True
        color = mat.node_tree.nodes.new("ShaderNodeVertexColor")
        color.layer_name = "Color"
        shader = mat.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Roughness"].default_value = mat.roughness
        shader.inputs["Metallic"].default_value = mat.metallic
        mat.node_tree.links.new(color.outputs[0],shader.inputs[0])
        materials[key] = mat


def face(points,mat,k=1):
    rgb = [((v+14.025)/269.025)**2.4 for v in bytes.fromhex(PAINT[mat][0])]
    factors = k if isinstance(k,list) else [k]*len(points)
    colors = [v for f in factors for v in [*(min(1,c*f) for c in rgb),1]]
    faces.append((points,colors,list(materials).index(mat)))


def part(name):
    vertices, polys, colors, ids = {}, [], [], []
    for points,rgba,material in faces:
        polys.append([vertices.setdefault(tuple(p),len(vertices)) for p in points])
        colors.extend(rgba)
        ids.append(material)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(list(vertices),[],polys)
    for mat in materials.values():
        mesh.materials.append(mat)
    mesh.polygons.foreach_set("material_index",ids)
    attr = mesh.color_attributes.new(name="Color",type="FLOAT_COLOR",domain="CORNER")
    attr.data.foreach_set("color",colors)
    mesh.update()
    bpy.context.collection.objects.link(bpy.data.objects.new(name,mesh))
    faces.clear()


def loft(rings,mat,k=1):
    face(rings[0][::-1],mat,.74*k)
    for lo,hi in zip(rings,rings[1:]):
        for j in range(len(lo)):
            face([lo[j-1],lo[j],hi[j],hi[j-1]],mat,[.78*k,.78*k,k,k])
    face(rings[-1],mat,k)


def rect(x,y,z,l,w,c=0):
    a,b = l/2,w/2
    corners = [(-a,-b),(a,-b),(a,b),(-a,b)] if not c else [
        (-a+c,-b),(a-c,-b),(a,-b+c),(a,b-c),(a-c,b),(-a+c,b),(-a,b-c),(-a,-b+c)]
    return [(x+u,y+v,z) for u,v in corners]


def box(x,y,z,l,w,h,mat,k=1,c=0):
    loft([rect(x,y,t,l,w,c) for t in [z,z+h]],mat,k)


def rod(a,b,r,mat,n=7,k=1):
    a,b = Vector(a),Vector(b)
    axis = (b-a).normalized()
    u = axis.orthogonal().normalized()
    v = axis.cross(u)
    loft([[p+r*(cos(i*tau/n)*u+sin(i*tau/n)*v) for i in range(n)] for p in [a,b]],mat,k)


def running_gear():
    for x in [-1.04,.90]:
        for side in SIDES:
            def ring(y,r):
                return [(x+r*sin(i*tau/16),side*y,.45+r*cos(i*tau/16)) for i in range(16)][::side]
            loft([ring(y,r) for y,r in [(.62,.36),(.66,.431),(.90,.431),(.94,.36),(.947,.255)]],"rubber")
            for i in range(16):
                a = i*tau/16
                def block(r):
                    return [(x+r*sin(a+j+offset),side*y,max(0,.449+r*cos(a+j+offset)))
                            for j,offset,y in [(-.105,-.04,.655),(.105,-.04,.655),
                                               (.105,.04,.905),(-.105,.04,.905)]][::side]
                loft([block(.414),block(.45)],"rubber",1.22)
            loft([ring(.923,.239),ring(.971,.239),ring(.979,.202)],"steel")
            face(ring(.981,.167),"dark")
            face(ring(.983,.142),"steel",.72)
            rod((x,side*.977,.45),(x,side*.995,.45),.081,"galv",10)
            for i in range(6):
                a = i*tau/6
                u,v = x+.115*cos(a),.45+.115*sin(a)
                rod((u,side*.98,v),(u,side*.994,v),.019,"dark",5)
    part("Axles • solid tyres, tread and lug nuts")


def body():
    box(-.13,0,.45,2.84,1.50,.61,"plant",1,.115)
    box(-.14,0,.38,2.71,1.29,.15,"dark",.69,.13)
    loft([rect(-1.18,0,z,l,w,c) for z,l,w,c in [
        (1.06,.96,1.46,.18),(1.28,.96,1.46,.19),
        (1.82,.79,1.28,.16),(1.90,.749,1.256,.17)]],"amber")
    box(-1.649,0,1.14,.022,.99,.22,"dark")
    for i in range(4):
        box(-1.6525,0,1.16+.049*i,.015,.95,.022,"steel",.55)
    for s in SIDES:
        box(-1.565,s*.435,.77,.067,.31,.142,"dark")
        box(-1.607,s*.45,.799,.022,.21,.081,"red")
        box(-.09,s*.787,.406,.99,.184,.082,"dark")
        box(-.09,s*.787,.488,.93,.179,.028,"steel",.79)
        box(-.09,s*.755,.60,.79,.019,.31,"amber")
        for j in range(5):
            box(-.35+j*.082,s*.77,.655,.029,.021,.19,"dark")
        for x in [-1.04,.90]:
            box(x,s*.79,.945,.88,.31,.082,"plant",.92,.055)
        # Scuffs down to primer at the step and mudguard edges.
        rand = Random(108+s).uniform
        for i in range(20):
            x = rand(-.49,.38)
            z = rand(.517,.59)
            face([(x,s*.754,z),(x+.018,s*.754,z+.019),(x+rand(.032,.10),s*.754,z+.012)][::s],
                 "steel" if i%3 else "dark",.74)
    part("Counterweight • side steps and engine deck")


def cab():
    box(-.35,0,1.06,.47,.55,.22,"dark")
    box(-.35,0,1.24,.56,.68,.19,"rubber",1.34,.076)
    loft([rect(-.55,0,1.39,.16,.66,.051),rect(-.66,0,1.92,.145,.62,.046)],"rubber",1.38)
    for s in SIDES:
        box(-.32,s*.29,1.39,.45,.098,.095,"dark",1,.033)
        box(-.46,s*.37,1.29,.08,.057,.28,"dark")
        box(-.34,s*.37,1.54,.36,.083,.066,"rubber",1,.022)
    rod((.51,.02,1.03),(.28,.02,1.79),.072,"dark")
    def wheel(a):
        return (.28+.208*cos(a),.02+.218*sin(a),1.79+.063*cos(a))
    for i in range(12):
        rod(wheel(tau*i/12),wheel(tau*(i+1)/12),.022,"rubber",5)
        if i%4==0:
            rod((.28,.02,1.79),wheel(tau*i/12),.017,"steel",5)
    for j in range(3):
        y = -.27-.10*j
        rod((.39,y,1.07),(.27,y,1.52+.053*j),.02,"steel",5)
        rod((.27,y,1.52+.053*j),(.25,y,1.59+.053*j),.034,"rubber",6)
    for s in SIDES:
        for x in [-.82,.69]:
            box(x,s*.67,1,.12,.12,1.89,"dark")
            box(x,s*.67,1.035,.154,.154,.19,"steel",.71)
        box(.81,s*.61,2.65,.26,.24,.19,"dark",1,.035)
        box(.952,s*.61,2.68,.026,.19,.127,"white")
        rod((.67,s*.67,2.48),(.62,s*.87,2.48),.029,"dark")
        box(.59,s*.87,2.32,.074,.158,.26,"rubber",1,.025)
        box(.545,s*.87,2.34,.019,.124,.21,"galv")
    box(-.04,0,2.86,1.83,1.67,.18,"plant",1,.084)
    box(-.13,0,3.035,1.36,1.30,.075,"dark",1,.038)
    for i in range(-2,3):
        box(-.13+i*.27,0,3.11,.093,1.30,.02,"steel")
    rod((-.79,.51,3.04),(-.79,.51,3.10),.115,"dark",10)
    rod((-.79,.51,3.10),(-.79,.51,3.25),.106,"amber",10,1.27)
    part("Cab • bucket seat, controls, overhead guard and beacon")


def mast():
    for s in SIDES:
        y = s*.58
        for x in [1.24,1.42]:
            box(x,y,.22,.05,.16,3.46,"dark")
        box(1.33,y,.22,.14,.067,3.46,"dark",.75)
        box(1.55,s*.44,.18,.14,.17,2.27,"galv",.77)
        for z in [.41,2.27]:
            rod((1.455,s*.46,z),(1.455,s*.56,z),.092,"steel",9)
        rod((1.32,s*.273,.56),(1.32,s*.273,1.96),.08,"dark")
        rod((1.32,s*.273,1.95),(1.32,s*.273,3.46),.046,"galv")
        rod((1.40,s*.29,3.395),(1.40,s*.425,3.395),.112,"steel",10)
        box(1.494,s*.36,.56,.04,.057,2.86,"dark",.7)
        box(1.293,s*.36,1.43,.04,.057,1.99,"dark",.74)
        for i in range(33):
            z = .61+.085*i
            face([(1.518,s*.36+dy,z+dz) for dy,dz in
                  [(-.029,0),(.029,0),(.029,.032),(-.029,.032)]],"steel",.75)
        rod((.56,s*.49,1.01),(1.23,s*.49,1.62),.049,"steel")
        rod((.56,s*.49,1.01),(.99,s*.49,1.40),.077,"dark")
        # Fork heel and polished tapered toe.
        loft([[(x,s*.44+dy,z) for dy,z in [(-.095,low),(.095,low),(.095,.32),(-.095,.32)]]
              for x,low in [(1.455,.22),(2.86,.22),(3.125,.291)]],"dark")
        box(3.007,s*.44,.32,.235,.188,.004,"steel",.81)
    for z in [.51,1.44,3.47]:
        box(1.4,0,z,.21,1.28,.21,"dark")
    part("Mast • lift cylinders, chain wheels, rollers and tines")


def load():
    box(2.29,0,.32,1.18,1.44,.927,"timber",.65)
    rand = Random(112).uniform
    for i in range(7):
        box(2.29,(i-3)*.207,1.247,1.19,.203,.013,"timber",rand(.86,1.28))
        for s in SIDES:
            box(2.29+s*.586,(i-3)*.207,.32,.018,.203,.924,"timber",rand(.84,1.27))
            box(2.29+(i-3)*.169,s*.725,.32,.165,.01,.924,"timber",rand(.81,1.21))
    for s in SIDES:
        for z in [.356,1.124]:
            box(2.29,s*.733,z,1.19,.027,.093,"timber",1.27)
            box(2.29+s*.595,0,z,.016,1.46,.093,"timber",1.24)
        box(2.29,s*.48,1.26,1.21,.094,.06,"kerb")
        for x in [1.69,2.89]:
            box(x,s*.48,.32,.01,.094,.94,"kerb")
        box(2.896,s*.48,.91,.021,.12,.13,"steel")
    box(2.888,0,.65,.007,.29,.19,"white",.83)
    for j in range(4):
        box(2.895,0,.67+j*.038,.01,.21,.012,"dark")
    part("Freight • strapped timber box")


def build(loaded):
    setup()
    running_gear()
    body()
    cab()
    mast()
    if loaded:
        load()
    name = "lift_crate" if loaded else "lift_empty"
    path = HERE/(name+".blend")
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    bounds = ((-1.66,0,-.995),(3.125,3.68,.995))
    export.ASSETS[name] = (str(path.relative_to(export.ROOT)),{k:v[1:] for k,v in PAINT.items()},bounds)
    data = export.encode(name)
    export.validate(name,data)
    assert export.HEADER.unpack_from(data)[1]<=14000
    output = export.OUTPUT/(name+".wfr")
    output.write_bytes(data)
    assert output.read_bytes()==data


if __name__ == "__main__":
    for loaded in [False,True]:
        build(loaded)
