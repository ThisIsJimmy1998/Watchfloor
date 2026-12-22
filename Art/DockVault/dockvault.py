"""Rebuild Yulin's dockside barrel sheds with python Art/DockVault/dockvault.py.

The long axis is X. Blender -Y faces the loading apron. The ten original
roof facets register with the inline lights and extraction plant supplied
by harbour-detail.js. The site also supplies the awnings, service entries,
downpipes, external stanchions, apron slabs, guard posts and gable glazing.
"""
from math import cos, sin, pi, tau, floor
from pathlib import Path
from random import Random
import sys

import bpy

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parent),str(HERE.parent/'Workshop')]
import export
from workshop import PALETTE, box, face, panel, part, reset, shutters, solid

# scenes-yulin.js: length, wall height, number of loading bays, shed seed.
MODELS = {"grey":(180,14,6,13), "blue":(130,16,4,51)}
SIDES = (-1,1)


def is_open(seed, i):
    """Unsigned 32-bit hash(seed + 11,i) from target-works.js."""
    mask = 0xffffffff
    h = (((seed+11)^0x9e3779b9)*0x85ebca6b ^ (i+0x7f4a7c15)*0xc2b2ae35)&mask
    h = ((h^(h>>15))*0x2c1b3c6d)&mask
    h = ((h^(h>>12))*0x297a2d39)&mask
    return (h^(h>>15))/4294967296 > .7


def barrel(length, height, paint, rand):
    limit = length/2+.4

    def at(x,k,lift=0):
        angle = pi*k/10
        return x,(30.4+lift)*cos(angle),height+(7+lift*.8)*sin(angle)

    def surface(x,k,t,lift=0):
        return tuple(a+t*(b-a) for a,b in zip(at(x,k,lift),at(x,k+1,lift)))

    # A shallow raised seam occupies the left edge of each sheet. Keep the
    # rolled profile below the existing rooflight frames and crossing flashings.
    count = round(length/1.18)
    pitch = 2*limit/count
    for j in range(count):
        a,b = j*pitch-limit,(j+1)*pitch-limit
        finish = rand(.894,1.08)
        wide = j%4 == 0
        for k in range(10):
            shade = finish*rand(.956,1.045)
            if rand(0,1)<.033:
                shade *= rand(.72,1.26)
            if k in (0,9):
                shade *= .86
            left = a+(.115 if wide else .071)
            face([at(left,k+1),at(b,k+1),at(b,k),at(left,k)],paint,
                 [shade*.91,shade*1.024,shade,shade*.81])
            crest = (a+left)/2
            rise = .069 if wide else .045
            face([at(a,k+1),at(crest,k+1,rise),at(crest,k,rise),at(a,k)],
                 paint,shade*.61)
            face([at(crest,k+1,rise),at(left,k+1),at(left,k),at(crest,k,rise)],
                 paint,shade*1.24)
            if k in (0,1,8,9) and rand(0,1)<.68:
                x = rand(left+.025,b-.155)
                top = rand(.55,.97)
                bottom = rand(.04,.39)
                if k>=8:
                    top,bottom = 1-top,1-bottom
                streak = [surface(x,k,top,.011),surface(x+.083,k,top,.011),
                          surface(x+.057,k,bottom,.011)]
                face(streak if k<8 else streak[::-1],paint,
                     [shade*.62,shade*.82,shade*.94])
    part("01 • Rolled sheets, weathered pans and seam folds")

    # Wide arched ribs at the original eight metre spacing.
    for i in range(1,1+length//8):
        x = i*8-length/2
        a,b = x-.175,x+.175
        for k in range(10):
            face([at(a,k+1,.1),at(b,k+1,.1),at(b,k,.1),at(a,k,.1)],paint,.86)
            for s,u in [(-1,a),(1,b)]:
                face([at(u,k),at(u,k+1),at(u,k+1,.1),at(u,k,.1)][::-s],paint,.58)
    # Closed gable caps, drip edge and narrow folded vertical seams.
    for s in SIDES:
        x = s*limit
        for k in range(10):
            face([(x,0,height),at(x,k),at(x,k+1)][::s],paint,.89)
            face([at(x,k),at(x,k+1),at(x,k+1,.085),at(x,k,.085)][::-s],paint,.74)
            inner = x-.224*s
            face([at(x,k,.085),at(x,k+1,.085),at(inner,k+1,.085),at(inner,k,.085)][::-s],
                 paint,1.13)
        for j in range(-23,24):
            y = j*1.24
            k = next(i for i in range(10) if at(0,i)[1]>=y>=at(0,i+1)[1])
            t = (y-at(0,k)[1])/(at(0,k+1)[1]-at(0,k)[1])
            top = surface(x,k,t)[2]-.12
            face([(x+s*.012,y,height),(x+s*.012,y+.066,height),
                  (x+s*.012,y+.066,top),(x+s*.012,y,top)][::s],paint,.61)
        box(s*(limit-.22),0,height-.16,.46,60.78,.16,"steel",.84)
    part("02 • Reinforcing arches and folded gables")


def vents(length,height):
    # These replace only the original d.shed cylinders, leaving the large
    # paired fan banks and the dark ridge curb to the site dressing.
    count = floor(length/22+.5)
    for i in range(count):
        x = (i+.5)*length/count-length/2
        def circle(r,z):
            return [(x+r*cos(j*tau/10),r*sin(j*tau/10),height+7+z) for j in range(10)]
        solid(circle(.54,0),circle(.46,.335),"galv",.78)
        solid(circle(.46,.33),circle(.46,.62),"galv",.42)
        for z in (.35,.47):
            solid(circle(.55,z),circle(.492,z+.073),"galv")
        solid(circle(.55,.62),circle(.42,.7),"galv",1.08)
    part("03 • Ridge ventilators")


def elevations(length,height,count,rand):
    box(0,1.5,0,length,57,5.5,"wall")
    box(0,0,5.5,length,60,height-5.5,"wall")
    bays = min(20,round(length/7))
    pitch = length/bays
    sill = .8*height
    glass_h = .125*height
    for s in SIDES:
        if s>0:
            box(0,30.06,0,length-.3,.22,.48,"render",.85)
        for j in range(bays):
            x = (j+.5)*pitch-length/2
            # Render changes slightly between adjacent concrete pours.
            tone = rand(.93,1.04)
            panel(x,30.009*s,5.51,pitch-.024,height-5.53,"wall",tone)
            for n in range(8):
                u = x+(n-3.5)*pitch/8
                panel(u,s*30.017,5.6,.043,height-5.69,"render",.86)
            rib = x-.45*pitch
            base = 5.53 if s<0 and any(abs(rib-(i+.5)*length/count+length/2)<3.75
                                      for i in range(count)) else .4
            box(rib,s*30.035,base,.23,.099,height-base-.02,"galv",.73)
            width = .74*pitch
            panel(x,30.059*s,sill,width,glass_h,"dark",.76)
            for n in range(6):
                u = x+(n-2.5)*width/6
                panel(u,s*30.078,sill+.06,width/6-.064,glass_h-.13,
                      "glass",rand(.78,1.38))
                panel(u,s*30.088,sill+glass_h*.72,width/6-.08,glass_h*.21,
                      "glass",rand(1.23,1.78))
            box(x,30.09*s,sill,.19,.08,glass_h,"galv")
            box(x,s*30.089,sill+glass_h*.697,width,.062,.059,"steel")
            box(x,s*30.098,sill-.104,width+.16,.239,.104,"galv",.92)
            for n in range(11):
                u = x+rand(-.49,.49)*width
                points = [(u,s*30.025,sill-.09),(u+.073,s*30.025,sill-.09),
                          (u+.017,s*30.025,sill-rand(.49,2.77))]
                face(points[::s],"render",rand(.64,.91))
    # Panel joints between the retained end stanchions.
    for s in SIDES:
        x = s*(length/2+.013)
        for j in range(-20,21):
            y = j*1.43
            face([(x,y,1.48),(x,y+.067,1.48),(x,y+.067,height-.03),(x,y,height-.03)][::s],
                 "render",.86)
    part("04 • Render, weathered reveals and high strip windows")


def build(paint,length,height,count,seed):
    reset()
    rand = Random(seed).uniform
    barrel(length,height,paint,rand)
    vents(length,height)
    elevations(length,height,count,rand)
    opened = tuple(i+1 for i in range(count) if is_open(seed,i))
    assert opened == ((1,) if paint=="blue" else ())
    shutters(length,60,height,count,opened,rand)
    name = "dock_vault_"+paint
    path = HERE/(name+".blend")
    for obj in bpy.context.scene.objects:
        # Adjacent loading wings share coincident internal end caps.
        if obj.name.startswith("Loading bays"):
            obj.data.validate()
        assert not obj.data.validate(), obj.name
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    bounds = ((-length/2-.412,0,-30.5),(length/2+.412,height+7.7,31.0775))
    export.ASSETS[name] = (str(path.relative_to(export.ROOT)),{k:v[1:] for k,v in PALETTE.items()},bounds)
    blob = export.encode(name)
    export.validate(name,blob)
    assert export.HEADER.unpack_from(blob)[1]<=46000
    export.OUTPUT.mkdir(parents=True,exist_ok=True)
    out = export.OUTPUT/(name+".wfr")
    out.write_bytes(blob)
    assert out.read_bytes()==blob


if __name__ == "__main__":
    for key,spec in MODELS.items():
        build(key,*spec)
