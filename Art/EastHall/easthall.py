"""Rebuild the Yulin east hall via python Art/EastHall/easthall.py with bpy.

The game places this at (470,-640) and supplies the driveway aprons, yellow
guards, perimeter drains, service plant and stored equipment. Front is -Y in
Blender. Seed 15 gives hash(26,i) = .902, .477, .526, .865 for the shutters.
"""
from pathlib import Path
from random import Random
import sys

import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/"BasinShop"))
from basinshop import PALETTE, box, decking, export, face, panel, part, reset, shutters, walls

LENGTH, SPAN, EAVE, RISE = 110,70,13,4.5
OPEN = (1,4)


def broad_roof(rand):
    # Break the long sloping runs into courses. Leave the glazed bays and
    # rolled longitudinal joints from the standard Yulin deck unobstructed.
    width = LENGTH/round(LENGTH/3.6)
    for s in (-1,1):
        def at(x,u,offset):
            return x,s*u*(SPAN/2+.7),EAVE+RISE*(1-u)+offset

        def strip(x,w,a,b,height,tone):
            pts = [at(x,a,height),at(x+w,a,height),at(x+w,b,height),at(x,b,height)]
            face(pts[::s],"green",tone)

        for i in range(31):
            start = -55+i*width
            for u in (.235,.594,.807):
                strip(start+.073,width-.146,u,u+.0027,.064,.58)
                strip(start+.073,width-.146,u-.0014,u,.065,1.18)
            for k in range(3):
                x = start+k*width/3
                if rand(0,1)<.36:
                    strip(x+.076,width/3-.152,.035,.232,.041,rand(.83,1.16))
                for j in (1,2):
                    # Small corrugations catch a narrower highlight than the
                    # full standing seam between sheets.
                    u = x+j*width/9
                    strip(u,.029,.023,.996,.044,.71)
                    strip(u+.029,.023,.023,.996,.045,1.12)
            if i%3==1:
                cx = start+.49*width
                for dx in (-.31,.31):
                    strip(cx+dx*width-.058,.116,.249,.589,.154,.68)
                for j in range(6):
                    x = cx+rand(-.29,.29)*width
                    pts = [at(x,.601,.079),at(x+.071,.601,.079),
                           at(x+.036,rand(.632,.827),.079)]
                    face(pts[::s],"green",.62)
        # Flashing along the original 82 percent ridge cover.
        box(0,s*.514,17.395,90.2,.103,.188,"green",.76)
        for i in range(-14,15):
            box(i*3.09,s*.325,17.593,.086,.56,.055,"green",.63)
    part("East roof • folded end laps, ridge joints and glazing runoff")


def elevations(rand):
    # Smooth coated half-height concrete plinth under the ribbed apron wall.
    for s in (-1,1):
        for j in range(16):
            x = (j-7.5)*LENGTH/16
            panel(x,s*35.009,5.535,6.84,7.43,"wall",rand(.84,1.03))
            for i in range(-6,7):
                u = x+i*.51
                panel(u,s*35.019,5.57,.057,7.29,"render",.8)
                panel(u+.057,s*35.019,5.57,.036,7.29,"wall",1.16)
            for k in range(7):
                u = x+rand(-2.36,2.36)
                face([(u,s*35.027,10.24),(u+.091,s*35.027,10.24),
                      (u+.052,s*35.027,rand(7.81,9.94))][::s],"render",rand(.71,.93))
        # Narrow gable splices on the rendered end walls.
        for i in range(-28,29):
            x,y = s*55.019,i*1.184
            top = 17.5-abs(y)*4.5/35.7-.124
            face([(x,y,9.2),(x,y+.06,9.2),(x,y+.06,top),(x,y,top)][::s],"render",.81)
    part("Upper cladding • panel breaks, rain trails and gable splices")


def loading(rand):
    for i in range(4):
        x = (i-1.5)*27.5
        for sign in (-1,1):
            box(x+sign*3.36,-35.158,0,.103,.128,5.45,"steel",.84)
            box(x+sign*3.36,-35.158,.06,.124,.159,.83,"roofDark",.77)
            for j in range(8):
                u = x+sign*(3.95+rand(0,1.95))
                face([(u,-35.028,.49),(u+.11,-35.028,.49),
                      (u+.04,-35.028,rand(.61,1.48))],"render",rand(.52,.88))
        if i+1 in OPEN:
            for k in range(3):
                box(x,-34.88+k,4.96,6.91,.143,.154,"steel",.28)
            for sign in (-1,1):
                box(x+sign*3.21,-33.49,1.08,.169,2.87,.19,"steel",.23)
        else:
            for k in range(35):
                u = x+rand(-3.19,3.19)
                face([(u,-35.077,.15),(u+.065,-35.077,.15),
                      (u+.018,-35.077,rand(.23,.86))],"door",rand(.48,.88))
        for k in range(11):
            box(x+(k-5)*.681,-35.521,5.759,.066,1.043,.061,"steel",.82)
    part("Loading docks • recessed headers and exposed roller tracks")


def build():
    reset()
    rand = Random(15).uniform
    decking(LENGTH,SPAN,EAVE,RISE,"green",15,rand)
    walls(LENGTH,SPAN,EAVE,RISE,15,rand)
    shutters(LENGTH,SPAN,EAVE,4,OPEN,rand)
    broad_roof(rand)
    elevations(rand)
    loading(rand)
    for obj in bpy.context.scene.objects:
        if obj.name.startswith("Loading bays"):
            obj.data.validate()  # Discard shared internal end caps between adjoining wings.
        assert not obj.data.validate(),obj.name
    name = "east_green"
    path = HERE/(name+".blend")
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    bounds = ((-55.5,0,-36.002),(55.5,18.21,36.0775))
    export.ASSETS[name] = (str(path.relative_to(export.ROOT)),{k:v[1:] for k,v in PALETTE.items()},bounds)
    blob = export.encode(name)
    export.validate(name,blob)
    assert export.HEADER.unpack_from(blob)[1]<=28000
    export.OUTPUT.mkdir(parents=True,exist_ok=True)
    out = export.OUTPUT/(name+".wfr")
    out.write_bytes(blob)
    assert out.read_bytes()==blob


if __name__ == "__main__":
    build()
