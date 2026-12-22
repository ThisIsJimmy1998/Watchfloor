"""Build the five Yulin basin workshops using Art/Workshop's shed components.

Run with Python + bpy from the repository root. The caller places and rotates
the sheds and supplies apron markings, protective posts and service strips.
"""
from math import cos, sin, tau
from pathlib import Path
from random import Random
import sys

import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/"Workshop"))
from workshop import box, face, panel, solid, part, reset, shutters, PALETTE, export

# Length, depth, eave height, number of bays, open bays (1-based), roof finish.
# States evaluated with hash(seed+11, i) > .7 in target-works.js.
SHOPS = {
    52: (110,44,11,4,(3,), "grey"),
    53: (100,44,11,4,(), "blue"),
    54: (64,34,9,2,(1,), "green"),
    56: (40,26,7,2,(2,), "grey"),
    81: (64,34,8.6,3,(3,), "grey"),
}
PALETTE.update(green=("5e7d6a",.92,.68), oxidized=("967459",.94,.71),
               cable=("353736",.60,.50), enamel=("d8a133",.95,.62))


def decking(l,w,h,rise,paint,seed,rand):
    run, top = w/2+.7, h+rise
    sections = round(l/3.6)
    dx = l/sections
    for side in [-1,1]:
        def pt(x,u,z):
            return (x,side*u*run,top-u*rise+z)

        def sheet(x,width,a,b,z,material,shade):
            loop = [pt(x+offset*width,u,z) for offset,u in
                    [(-.5,a),(.5,a),(.5,b),(-.5,b)]]
            face(loop[::side],material,shade[::-1] if isinstance(shade,list) and side<0 else shade)

        sheet(0,l+1,0,1,0,paint,.67)
        replacement = rand(-l*.35,l*.35)
        for i in range(sections*3):
            x = -l*.5+(i+.5)*dx/3
            k = rand(.86,1.08)
            if abs(x-replacement)<3:
                k *= 1.14 if seed%2 else .82
            sheet(x,dx/3,0,1,.028,paint,[k*.84,k*.97,k*1.04,k*.93])
            # Roll-formed raised ribs. A wider fold marks every third splice.
            a = x-dx/6
            width = .073 if i%3==0 else .033
            for s in [-1,1]:
                loop = [pt(a+width*s,0,.028),pt(a,0,.102),pt(a,1,.102),pt(a+width*s,1,.028)]
                face(loop[::-s*side],paint,.61 if s<0 else 1.22)
            if rand(0,1)<.26:
                # Salvaged sheets and short repairs above the gutter.
                sheet(x,dx/3-.094,rand(.64,.93),.995,.04,paint,rand(.69,1.19))
            for _ in range(2):
                x0 = x+rand(-.4,.4)
                loop = [pt(x0,rand(.51,.97),.055),pt(x0+rand(.03,.14),1,.055),pt(x0-.025,1,.055)]
                face(loop[::side],paint,[.95,.64,.52])
            if rand(0,1)<(.24 if seed==56 else .10):
                sheet(a+.12,.045,rand(.72,.97),1,.06,"oxidized",[.78,.84,.52,.57])
        for i in range(1,sections,3):
            x = -l/2+(i+.49)*dx
            sheet(x,dx*.62,.255,.585,.118,"steel",.66)
            sheet(x,dx*.52,.28,.56,.137,"galv",rand(.86,1.35))
            for u in [.35,.42,.49]:
                sheet(x,dx*.53,u-.002,u+.002,.155,"steel",.77)
            sheet(x,.073,.28,.56,.162,"steel",.81)
            for s in [-1,1]:
                x0 = x+s*dx*.255
                sheet(x0,.12,.585,rand(.63,.76),.07,paint,.71)
        # Continuous gutter with a rolled outer lip and shadowed trough.
        box(0,side*run,h-.27,l+1,.14,.30,paint,.83)
        box(0,side*(run+.095),h-.32,l+.5,.36,.15,"steel",.72)
        box(0,side*(run+.255),h-.23,l+.56,.084,.2,"galv")
        for i in range(round(l/3.6)):
            x = ((i+.5)/round(l/3.6)-.5)*l
            panel(x,side*(run+.302),h-.325,.12,.29,"roofDark")
        for s in [-1,1]:
            x = s*(l/2+.5)
            face([pt(x,0,-.2),pt(x,1,-.2),pt(x,1,.05),pt(x,0,.05)][::s*side],paint,.8)
            sheet(x-s*.2,.4,0,1,.09,paint,1.1)
    box(0,0,top-.085,l*.82,1,.17,paint,.83)
    for i in range(round(l/22)):
        x = ((i+.5)/round(l/22)-.5)*l
        def loop(z,r):
            return [(x+r*cos(tau*j/10),r*sin(tau*j/10),top+z) for j in range(10)]
        solid(loop(-.15,.65),loop(.26,.51),"galv")
        solid(loop(.26,.45),loop(.63,.45),"dark")
        for z in [.33,.49]:
            solid(loop(z,.54),loop(z+.055,.49),"steel")
        solid(loop(.62,.59),loop(.71,.35),"galv",1.1)
    part("Salt-faded deck • seams, glazing, cowl vents")


def walls(l,w,h,rise,seed,rand):
    b, dh = w/2,min(5.5,h*.72)
    # Three metre setback only inside the open loading bays.
    box(0,1.5,0,l,w-3,h,"wall")
    box(0,-b+1.5,dh,l,3,h-dh,"wall")
    box(0,b,0,l,.26,.48,"render",.79)
    for s in [-1,1]:
        x = s*l/2
        face([(x,-b-.7,h),(x,b+.7,h),(x,0,h+rise)][::s],"wall",.91)
        box(x,0,0,.34,w,.55,"render",.71)
        for i in range(-4,5):
            y = i*w/9
            box(x,y,0,.21,.23,h,"render")
            if i%2==0:
                box(x+s*.09,y,h*.51,.19,2.76,1.72,"dark")
                for j in range(8):
                    z = h*.51+.1+j*.19
                    face([(x+s*.28,y-1.31,z),(x+s*.28,y+1.31,z),
                          (x+s*.17,y+1.31,z+.12),(x+s*.17,y-1.31,z+.12)][::s],"steel",.93)
        box(x,0,h+.24,.28,3.62,1.28,"dark")
        for j in range(6):
            box(x+s*.14,0,h+.3+j*.19,.21,3.54,.085,"galv")
    bays = round(l/7)
    for s in [-1,1]:
        y = s*b
        for i in range(bays):
            x = ((i+.5)/bays-.5)*l
            span = l*.74/bays
            z = h*.8
            box(x,y+s*.066,z-.09,span+.22,.19,h*.125+.18,"steel",.79)
            for j in range(5):
                px = x+(j-2)*span/5
                panel(px,y+s*.17,z,span/5-.081,h*.125,"glass",rand(.68,1.41))
            box(x,y+s*.18,z-.11,span+.31,.32,.09,"galv")
            panel(x,y+s*.18,z+.079*h,span,.072,"steel")
            for j in range(3):
                px = x+rand(-.44,.44)*span
                length = rand(.17,.83)
                panel(px,y+s*.018,z-.11-length,rand(.05,.18),length,"render",rand(.65,.97))
            low = .4 if s>0 else dh
            box(x-.45*l/bays,y,low,.19,.17,h-low,"render")
        # Seeds 53, 56 and 81 already have serviceStrip poles and drain grates.
        if seed in (52,54):
            n = round(l/24)
            for i in range(n+1):
                x = (i/n-.5)*(l-1.2)
                box(x,y+s*.38,0,.21,.21,h-.27,"galv",.86)
                box(x,y+s*.55,h-.49,.23,.57,.19,"steel")
                for z in [.45,2.48,h-.82]:
                    box(x,y+s*.25,z,.28,.55,.095,"roofDark")
                for j in range(4):
                    panel(x+.18+j*.083,y+s*.025,.3,.081,rand(.32,1.78),"render",rand(.54,.87))
    part("Bay shell • clerestories, gable louvers and runoff")


def fittings(l,w,h,count,paint,seed,rand):
    y = -w/2
    # Workshop.shutters supplies the three-bay side entries itself.
    for i in range(0 if count == 3 else count):
        bay = ((i+.5)/count-.5)*l
        sign = 1 if (i+seed)%2 else -1
        x = bay+sign*6.28
        box(x,y-.09,0,1.52,.23,2.67,"roofDark")
        box(x,y-.238,.055,1.28,.12,2.49,"door",rand(.79,1.06))
        panel(x,y-.31,1.41,.83,.66,"glass")
        box(x+.41,y-.35,1.08,.26,.13,.064,"galv")
        box(x,y-.38,2.72,2.05,.94,.13,paint)
        # Wall-mounted isolator and alarm conduit, clear of apron bollards.
        cx = x+sign*1.46
        box(cx,y-.2,.88,.68,.42,.96,"steel")
        box(cx,y-.42,.95,.58,.08,.81,"galv")
        panel(cx,y-.471,1.41,.29,.17,"enamel")
        box(cx,y-.14,1.84,.09,.12,h*.73-1.84,"cable")
        if i%2==0:
            box(x-sign*1.31,y-.18,1.06,.54,.38,.73,"red",.84)
            panel(x-sign*1.31,y-.39,1.48,.33,.11,"white")
    # High-level conduit on the back face, with a short branch to each box.
    box(0,-y+.24,3.76,l-2,.14,.12,"steel")
    for i in range(count+1):
        x = (i/count-.5)*(l-4)
        box(x,-y+.2,1.24,.81,.44,.96,"roofDark")
        panel(x,-y+.44,1.29,.71,.85,"steel")
        box(x,-y+.22,2.2,.094,.11,1.62,"cable")
    part("Service entries • awnings, cabinets and conduit")


def build(seed,l,w,h,count,opened,paint):
    reset()
    rand = Random(seed).uniform
    rise = min(4.5,w*.11)
    decking(l,w,h,rise,paint,seed,rand)
    walls(l,w,h,rise,seed,rand)
    shutters(l,w,h,count,opened,rand)
    fittings(l,w,h,count,paint,seed,rand)
    name = f"basin_{seed}"
    path = HERE/(name+".blend")
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    bounds = ((-l/2-.5,0,-w/2-1.002),(l/2+.5,h+rise+.71,w/2+1.0775))
    export.ASSETS[name] = (str(path.relative_to(export.ROOT)),{k:v[1:] for k,v in PALETTE.items()},bounds)
    data = export.encode(name)
    export.validate(name,data)
    assert export.HEADER.unpack_from(data)[1] <= 20000
    export.OUTPUT.mkdir(parents=True,exist_ok=True)
    output = export.OUTPUT/(name+".wfr")
    output.write_bytes(data)
    assert output.read_bytes()==data


if __name__ == "__main__":
    for seed,shop in SHOPS.items():
        build(seed,*shop)
