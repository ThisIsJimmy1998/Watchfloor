"""Rebuild six Yulin dock loads using Python + bpy.

Blender Z-up. The scene supplies the painted loading bay and ground stain.
WFR byte +22 is one for tintable stock, zero on bearers, straps and fittings.
"""
from math import sin, cos
from pathlib import Path
from random import Random
import sys

import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/"Workshop"))
from workshop import PALETTE, box, face, part, reset, export, materials

PALETTE.update(timber=("ffffff",.35,.52),tarp=("ffffff",.62,.52),
               bearer=("8a6c48",.35,.52),zinc=("898b87",.85,.53))
TINT = {"timber":"ad9168","tarp":"71817a"}
SIDES = (-1,1)


def finishes():
    reset()
    for key in ("timber","tarp","bearer","dark"):
        mat = materials[key]
        mat.roughness,mat.metallic = (.65,.04) if key=="tarp" else (.86,0)
        tree = mat.node_tree
        shader = tree.nodes.get("Principled BSDF")
        shader.inputs["Metallic"].default_value = mat.metallic
        shader.inputs["Roughness"].default_value = mat.roughness
        if key in TINT:
            # Show a normal yard colour in the source, leaving gain in Color.
            mix = tree.nodes.new("ShaderNodeMixRGB")
            mix.blend_type = "MULTIPLY"
            mix.inputs[0].default_value = 1
            mix.inputs[2].default_value = tuple(((v+14.025)/269.025)**2.4
                                                for v in bytes.fromhex(TINT[key]))+(1,)
            tree.links.new(shader.inputs[0].links[0].from_socket,mix.inputs[1])
            tree.links.new(mix.outputs[0],shader.inputs[0])


def skid(l):
    for u in [-.43,-.29,0,.29,.43]:
        box(l*u,0,.11,min(.26,l*.05),2.457,.16,"bearer",.73)
    for i in range(6):
        box(0,(i-2.5)*.4095,.27,l*.91,.385,.08,"bearer",.81+.07*(i%3))
    part("Skid • bearers and deck boards")


def lashings(l,h,canvas):
    top = h+.4
    half = 1.35*(.76 if canvas else .96)
    for s in SIDES:
        x = s*l*.29
        box(x,0,top-.067,.18,2*half,.067,"dark")
        for sign in SIDES:
            # Roll over the top edge, then tension down to the bearer.
            path = [(half-.025,top),(half+.024,top-.029),(1.369,.39),(1.22,.245)]
            if not canvas:
                path.insert(1,(1.357,top-.024))
                path[2]=(1.367,top-.068)
            for (y,z),(u,v) in zip(path,path[1:]):
                face([(x-.09,sign*y,z),(x+.09,sign*y,z),(x+.09,sign*u,v),
                      (x-.09,sign*u,v)][::sign],"dark",[1,.84,.68,.83])
            box(x,sign*1.22,.19,.18,.046,.099,"dark")
            box(x,sign*(half-.19),top,.214,.146,.025,"zinc")
            box(x,sign*(half-.19),top+.024,.126,.093,.012,"dark")
    part("Tie downs • woven straps and buckles")


def timber(level,h,rand):
    top = h+.35
    rows = 2*level+1
    step = h/rows
    # The dark inner volume closes the narrow joints between cut faces.
    box(0,0,.35,9.31,2.64,h-.028,"timber",.19)
    for j in range(rows):
        z = .35+j*step
        for i in range(10):
            y = (i-4.5)*.27
            k = rand(.57,.97)
            left = -4.7+rand(0,.032)
            right = 4.7-rand(0,.032)
            if i==0 or i==9:
                left,right = -4.70,4.70
            # Solid pieces preserve staggered ends and visible bevel shadows.
            if j in (0,rows-1) or i in (0,9):
                box((left+right)/2,y,z,right-left,.263,step-.009,"timber",k)
            else:
                # Inner pieces only expose their sawn ends.
                for side,x in [(-1,left),(1,right)]:
                    face([(x,y+dy,z+dz) for dy,dz in [(-.1315,0),(.1315,0),
                          (.1315,step-.009),(-.1315,step-.009)]][::side],
                         "timber",[k*.74,k*.74,k,k])
            for side,x in [(-1,left-.001),(1,right+.001)]:
                v = y+rand(-.073,.073)
                face([(x,v-.014,z+.009),(x,v+.007,z+.009),(x,v+rand(-.04,.04),z+.114)][::side],
                     "timber",k*.36)
            if j==rows-1:
                for _ in range(4):
                    x = rand(-4.53,3.01)
                    v = y+rand(-.095,.095)
                    face([(x,v,top-.007),(x+rand(.42,1.46),v+.014,top-.007),
                          (x+.12,v+.018,top-.007)],"timber",k*rand(.51,.94))
        for side in SIDES:
            for _ in range(6):
                x = rand(-4.61,2.63)
                t = z+rand(.03,step-.05)
                face([(x,side*1.349,t),(x+.32,side*1.349,t+.022),
                      (x+rand(.78,1.95),side*1.349,t+.017)][::side],"timber",rand(.25,.56))
    part("Timber • rough-sawn baulks, grain and end checks")


def canvas(level,h,rand):
    # Gather the hem at both ends and indent the canvas under its lashings.
    top = h+.35
    xs = [-1,-.96,-.91,-.83,-.71,-.62,-.58,-.54,-.45,-.29,-.11,
          .04,.22,.40,.54,.58,.62,.73,.82,.91,.96,1]
    ys = [-1,-.93,-.77,-.52,-.21,.14,.48,.75,.93,1]
    def tension(x):
        return max(0,1-abs(abs(x)-.58)*10)
    def quad(points,values,reverse=False):
        order = [0,3,2,1] if reverse else [0,1,2,3]
        for a,b,c in [(0,1,2),(2,3,0)]:
            ids = [order[a],order[b],order[c]]
            face([points[i] for i in ids],"tarp",[values[i] for i in ids])
    ridge = {}
    for i,x in enumerate(xs):
        for j,y in enumerate(ys):
            edge = max(abs(x),abs(y))
            tight = tension(x)
            height = top+.028*(1-edge)-.043*max(0,(edge-.91)/.09)
            height += (1-tight)*(rand(-.021,.026)+.018*cos(14*x+3*y))
            height -= tight*.013
            ridge[i,j] = ((1.98*x,1.026*y,height),rand(.78,.99)-.16*tight)
            if i and j:
                corners = [ridge[i-1,j-1],ridge[i,j-1],ridge[i,j],ridge[i-1,j]]
                quad(*zip(*corners))
    part("Canvas • crown and strap creases")
    for side in SIDES:
        for end,span in [(False,xs),(True,ys)]:
            seam = {}
            for i,u in enumerate(span):
                anchor = 0 if side<0 else len(xs if end else ys)-1
                rim = ridge[anchor,i] if end else ridge[i,anchor]
                for j,t in enumerate([0,.08,.27,.62,.89,1]):
                    if t==1:
                        seam[i,j] = rim
                    else:
                        pinch = 0 if end else tension(u)
                        ripple = sin(24*u+3*t+level)*.029+rand(-.021,.021)
                        sag = (1-pinch)*ripple
                        x = 2.25-.27*t
                        y = 1.35-.324*t
                        along = u+(.014*sin(5*u+3*t) if abs(u)<.9 else 0)
                        if abs(u)==1:
                            sag = 0
                        if end:
                            point = (side*(x+sag),along*y,.35+h*t)
                        else:
                            point = (along*x,side*(y+sag-.009*pinch),.35+h*t)
                        shade = [.46,.71,.66,.84,.96][j]+sag*2.7-.19*pinch
                        seam[i,j]=(point,shade)
                    if i and j:
                        corners = [seam[i-1,j-1],seam[i,j-1],seam[i,j],seam[i-1,j]]
                        quad(*zip(*corners),reverse=(side<0 if end else side>0))
            # Overlapping folded gussets at the two short ends.
            if end:
                for s in SIDES:
                    face([(side*2.261,s*1.342,.35),(side*2.204,s*.46,.35+.24*h),
                          (side*1.998,s*1.028,top-.078)][::-s*side],"tarp",[.49,.78,.93])
                    face([(side*2.204,s*.46,.35+.24*h),(side*2.167,s*.39,.35+.32*h),
                          (side*1.998,s*1.028,top-.078)][::-s*side],"tarp",[.36,.41,.73])
    part("Canvas • folded ends and stained skirt")


def build(kind,level):
    finishes()
    l = 9.4 if kind=="timber" else 4.5
    h = .65+.58*(level-1)
    skid(l)
    (timber if kind=="timber" else canvas)(level,h,Random(817+level).uniform)
    lashings(l,h,kind=="tarp")
    name = f"stock_{kind}_{level}"
    path = HERE/(name+".blend")
    for obj in bpy.context.scene.objects:
        assert not obj.data.validate(),obj.name
        if obj.name.startswith("Canvas • crown"):
            obj.data.polygons.foreach_set("use_smooth",[True]*len(obj.data.polygons))
            obj.data.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    tones = {k:v[1:] for k,v in PALETTE.items()}
    sar,ir = tones[kind]
    tones[kind] = (1/255,ir)
    points = [export.axes(v.co) for obj in bpy.context.scene.objects for v in obj.data.vertices]
    bounds = [tuple(f(axis) for axis in zip(*points)) for f in (min,max)]
    export.ASSETS[name] = (str(path.relative_to(export.ROOT)),tones,bounds)
    blob = bytearray(export.encode(name))
    count = export.HEADER.unpack_from(blob)[1]
    marked = 0
    for i in range(count):
        offset = 12+24*i
        if blob[offset+15]==1:
            blob[offset+15] = export.byte(sar)
            blob[offset+22] = 1
            assert len(set(blob[offset+16:offset+19]))==1
            marked += 1
        else:
            assert blob[offset+22]==0
    export.validate(name,blob)
    assert 0<marked<count<=2700
    output = export.OUTPUT/(name+".wfr")
    output.write_bytes(blob)
    assert output.read_bytes()==blob


if __name__ == "__main__":
    for kind in ["tarp","timber"]:
        for level in [1,2,3]:
            build(kind,level)
