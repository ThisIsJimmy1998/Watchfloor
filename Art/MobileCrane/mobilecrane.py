"""Five-axle Yulin mobile crane. Generate the three static slews with bpy."""
from pathlib import Path
from random import Random
from math import cos, sin, tau, radians, tan
import sys

import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/"YardLift"))
import yardlift as kit
from yardlift import box, face, loft, rod, rect, part, export, SIDES

# CRANE, truck and wheel materials in target-vehicles.js.
PALETTE = {
    "paint": ("d9a927",.9,.6), "boom": ("d1a325",.95,.55),
    "dark": ("2b2d2e",.9,.6), "weight": ("3d4043",.95,.55),
    "pad": ("77756c",.8,.5), "cable": ("1a1b1c",.5,.5),
    "tyre": ("1d1e20",.55,.5), "hub": ("565b55",.9,.5),
    "glass": ("1c262d",.5,.45), "steel": ("2e3133",.9,.52),
    "lamp": ("d9d4c2",.8,.5), "under": ("2f3231",.12,.5),
    "marker": ("e69431",.71,.55), "tail": ("9d271d",.71,.55),
    "rim": ("9b9f9d",.86,.54),
}
PITCH = .61
LENGTH = 27.8/cos(PITCH)


def wheels():
    for x in [6.3,4.7,.4,-1.2,-2.8]:
        rod((x,-1.2,.66),(x,1.2,.66),.14,"steel",8)
        for s in SIDES:
            def ring(y,r):
                return [(x+r*sin(i*tau/16),s*y,.66+r*cos(i*tau/16)) for i in range(16)][::s]
            loft([ring(.95,.56),ring(.986,.66),ring(1.394,.66),ring(1.45,.55),
                  ring(1.451,.369)],"tyre")
            for i in range(16):
                a = i*tau/16
                for j in SIDES:
                    points = [(x+.663*sin(a+u),s*(1.19+j*v),max(0,.66+.663*cos(a+u)))
                              for u,v in [(.04,0),(.095,0),(-.07,.206),(-.12,.206)]]
                    face(points[::s*j],"tyre",.46)
            loft([ring(1.444,.363),ring(1.482,.331),ring(1.469,.274)],"hub",1.18)
            face(ring(1.474,.238),"steel",.74)
            rod((x,s*1.46,.66),(x,s*1.515,.66),.142,"hub",9)
            for i in range(8):
                a = i*tau/8
                face([(x+.189*cos(a)+.028*sin(j*tau/6),s*1.481,
                       .66+.189*sin(a)+.028*cos(j*tau/6)) for j in range(6)][::s],"rim")
            box(x,s*1.27,1.375,1.52,.54,.068,"dark",1,.071)
    part("Carrier • five axles and wheels")


def cab(front,back,y,w,bottom,sill,top,lean):
    def section(x,h):
        return [(x,y+d*w/2,z) for d,z in [(-1,bottom),(1,bottom),(1,h),(-1,h)]]
    loft([section(back,top),section(front-lean,top),section(front,sill)],"paint")
    def pane(t,v):
        return (front+.022-lean*t,y+v*(w-.16)/2,sill+t*(top-sill))
    face([pane(.06,-1),pane(.06,1),pane(.91,1),pane(.91,-1)],"glass",[.64,.79,1.75,1.38])
    for s in SIDES:
        side = y+s*(w/2+.014)
        face([(back+.14,side,sill+.061),(front-.17,side,sill+.061),
              (front-lean-.065,side,top-.121),(back+.14,side,top-.121)][::-s],
             "glass",[.68,.84,1.61,1.31])
        box(back+.37,side,sill-.11,.24,.048,.052,"dark")
        box(back+.066,side,bottom+.04,.024,.023,top-bottom-.126,"weight")
        box(front-lean-.23,side,sill+.053,.033,.03,top-sill-.15,"steel")
        box(front-.03,y+s*(w/2-.142),bottom+.16,.083,.149,.071,"marker")
        rod((front-.33,side,sill+.13),(front-.33,side+s*.236,sill+.29),.024,"steel",5)
        box(front-.335,side+s*.211,sill+.16,.097,.144,.252,"steel",1,.022)
        box(front-.391,side+s*.211,sill+.18,.021,.117,.2,"rim")
    box((back+front-lean)/2,y,top-.037,front-lean-back+.11,w+.042,.078,"paint",1.07,.041)
    rod(pane(.036,0),pane(.95,0),.023,"dark",5)
    rod(pane(.11,-.87),pane(.35,-.14),.016,"steel",5)


def carrier():
    face(rect(1.8,0,.02,12,3),"under")
    box(1.8,0,.90,12,2.9,.70,"paint",1,.103)
    for s in SIDES:
        box(1.65,s*.56,.576,11.28,.244,.48,"steel")
        box(1.5,s*1.456,1.47,11.17,.066,.079,"dark")
        box(2.11,s*1.21,.723,1.55,.67,.65,"weight",1,.04)
        for i in range(3):
            box(1.6+i*.51,s*1.557,.78,.472,.033,.53,"hub")
            box(1.6+i*.51,s*1.581,1.14,.17,.032,.068,"rim")
        for j in range(3):
            box(7.27,s*1.26,.47+.217*j,.58,.48,.063,"steel")
        box(7.04,s*1.26,.456,.1,.13,.57,"steel")
        box(-4.167,s*1.11,1.22,.094,.45,.18,"dark")
        box(-4.217,s*1.1,1.254,.024,.26,.108,"tail")
    box(5.52,0,1.60,1.42,2.6,.60,"dark",1,.07)
    for j in range(11):
        box(4.94+.106*j,0,2.2,.048,2.18,.055,"hub")
    cab(7.8,6.2,0,2.9,1,1.6,2.25,.5)
    box(7.88,0,.75,.22,2.9,.34,"steel",1,.063)
    box(7.817,0,1.12,.063,1.46,.36,"dark")
    for i in range(4):
        box(7.864,0,1.159+.083*i,.052,1.38,.028,"hub")
    for s in SIDES:
        box(7.83,s*1.13,1.12,.066,.34,.2,"lamp")
        rod((6.51,s*1.12,2.28),(6.51,s*1.12,2.45),.09,"marker",8)
    for s in SIDES:
        for i in range(5):
            box(1.65,s*1.64,.48+.21*i,.52,.202,.045,"steel")
        for x in [1.41,1.89]:
            box(x,s*1.612,.464,.057,.142,1.104,"steel")
    part("Carrier • engine, forward cab and tool lockers")


def outriggers():
    for x in [3.3,-3.9]:
        box(x,0,.895,.5,7.4,.307,"paint")
        for s in SIDES:
            y = 3.6*s
            box(x,y,0,.90,.90,.1,"pad",1,.068)
            rod((x,y,.1),(x,y,.19),.31,"steel",10)
            rod((x,y,.18),(x,y,1.16),.13,"rim",10)
            rod((x,y,.617),(x,y,1.41),.196,"dark",10)
            rod((x,y,1.41),(x,y,1.47),.211,"paint",10)
            box(x,s*1.88,.835,.612,1.11,.43,"weight")
            for sign in SIDES:
                for i in range(5):
                    t = 2.46+.183*i
                    face([(x+sign*.253,s*(t+u),z) for u,z in
                          [(0,.917),(.08,.917),(.174,1.182),(.094,1.182)]][::s*sign],"dark")
            rod((x-.14,s*2.2,1.25),(x-.14,s*3.43,1.32),.028,"cable",5)
    for z,r,h,mat in [(1.60,1.25,.35,"dark"),(1.687,1.29,.065,"rim"),(1.81,1.28,.059,"hub")]:
        rod((0,0,z),(0,0,z+h),r,mat,24)
    part("Hydraulic outriggers • jacks and slew bearing")


def upper():
    box(-.6,0,1.95,5.4,2.7,.7,"paint",1,.105)
    for i in range(3):
        box(-3.6,0,1.85+i*.5,1.5,3,.493,"weight",.85+.07*i,.155)
    for s in SIDES:
        box(-4.352,s*1.03,2.06,.025,.45,.305,"lamp")
        for j in range(3):
            y = s*(.819+j*.143)
            face([(-4.369,y+s*t,z) for t,z in [(0,2.06),(.073,2.06),(.143,2.365),(.07,2.365)]][::-s],"tail")
        box(-1.8,s*.75,2.65,1.25,.22,.84,"paint",1,.076)
        rod((-1.8,s*.731,3.20),(-1.8,s*.914,3.2),.218,"hub",10)
        for i in range(8):
            box(-2.45+i*.41,s*1.36,2.08,.26,.025,.079,"lamp",.85)
    cab(2.95,1.2,.95,1,2.65,3.4,4.2,.45)
    box(1.89,.95,4.24,.96,.84,.024,"glass",1.22)
    for i in range(4):
        box(1.51+i*.25,.95,4.264,.043,.86,.048,"steel")
    box(.26,-1.03,2.65,2.29,.56,.739,"paint",1,.087)
    for j in range(11):
        box(-.47+.14*j,-1.326,2.79,.072,.051,.454,"dark")
    for x in [-2.61,-1.21,.33]:
        rod((x,1.29,2.65),(x,1.29,3.73),.036,"paint",6)
    for z in [3.22,3.73]:
        rod((-2.61,1.29,z),(.33,1.29,z),.036,"paint",6)
    part("Revolving frame • ballast, operator station and rails")


def along(d,y=0,z=0):
    return (-1.8+d*cos(PITCH)-z*sin(PITCH),-.25+y,3.2+d*sin(PITCH)+z*cos(PITCH))


def beam(a,b,width,depth,mat,k=1):
    w,h = width/2,depth/2
    c = min(w,h)*.16
    outline = [(-w+c,-h),(w-c,-h),(w,-h+c),(w,h-c),(w-c,h),(-w+c,h),(-w,h-c),(-w,-h+c)]
    loft([[along(d,y,z) for y,z in outline] for d in [a,b]],mat,k)


def boom():
    rand = Random(918).uniform
    for a,b,w in [(0,.42,1.15),(.4,.7,.95),(.68,1,.75)]:
        start,end = a*LENGTH-.15,b*LENGTH+.15
        beam(start,end,w,w,"boom")
        beam(end-.36,end+.018,w+.106,w+.106,"dark")
        beam(end-.31,end-.12,w+.118,w+.118,"paint")
        for s in SIDES:
            for i in range(18):
                d = rand(start,end-.49)
                z = rand(-.36,.36)*w
                face([along(d+u,s*(w/2+.006),z+t) for u,t in
                      [(0,0),(rand(.18,.84),.019),(.06,.035)]][::-s],"boom",rand(.37,.77))
            for i in range(3):
                z = -.20+i*.166
                face([along(d,s*(w/2+.009),z+v) for d,v in
                      [(end-1.1,0),(end-.55,0),(end-.55,.07),(end-1.1,.07)]][::-s],"dark",.93)
        rod(along(start+.18,0,w/2+.022),along(end-.39,0,w/2+.022),.027,"cable",6)
    point = along(LENGTH*.3,0,-.56)
    base = (1.6,-.25,2.7)
    mid = tuple(a*.43+b*.57 for a,b in zip(base,point))
    rod(base,point,.16,"rim",10)
    rod(base,mid,.217,"dark",10)
    rod(along(LENGTH*.3,-.66,-.49),along(LENGTH*.3,.66,-.49),.241,"weight",10)
    rod(along(.08,0,.68),along(LENGTH-.16,0,.57),.037,"cable",6)
    beam(LENGTH-.55,LENGTH+.55,1,.9,"dark")
    for s in SIDES:
        rod(along(LENGTH,s*.44),along(LENGTH,s*.535),.367,"hub",12)
        rod(along(LENGTH,s*.53),along(LENGTH,s*.554),.126,"paint",8)
    part("Telescopic boom • collars, hydraulic ram and sheaves")


def hook():
    top = 3.2+27.8*tan(PITCH)
    x,y = 26.2,-.25
    rod((x,y,7.2),(x,y,top),.035,"cable",6)
    box(x,y,6.2,.5,.7,1,"paint",1,.073)
    for s in SIDES:
        rod((x,y+s*.342,6.928),(x,y+s*.37,6.928),.176,"steel",10)
        for i in range(3):
            z = 6.224+i*.144
            face([(x+u,y+s*.355,z+v) for u,v in
                  [(-.17,0),(.17,.056),(.17,.12),(-.17,.064)]][::-s],"dark")
    rod((x,y,5.93),(x,y,6.2),.10,"dark")
    nodes = [(x+.152*sin(i*tau/11),y,5.805+.152*cos(i*tau/11)) for i in range(9)]
    for a,b in zip(nodes,nodes[1:]):
        rod(a,b,.056,"dark",7)
    rod(nodes[-1],(x,y,5.97),.018,"rim",5)
    part("Hook block • swivel and latch")


def build(angle):
    kit.PAINT = PALETTE
    kit.setup()
    wheels()
    carrier()
    outriggers()
    fixed = set(bpy.context.scene.objects)
    upper()
    boom()
    hook()
    # Blender +Y maps to game -Z, so a clockwise turn carries +X toward +Z.
    for obj in set(bpy.context.scene.objects)-fixed:
        obj.rotation_euler.z = -radians(angle)
    bpy.context.view_layer.update()
    name = f"mobile_{angle}"
    path = HERE/(name+".blend")
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    points = [export.axes(o.matrix_world@v.co) for o in bpy.context.scene.objects for v in o.data.vertices]
    bounds = [tuple(f(axis) for axis in zip(*points)) for f in (min,max)]
    export.ASSETS[name] = (str(path.relative_to(export.ROOT)),{k:v[1:] for k,v in PALETTE.items()},bounds)
    data = export.encode(name)
    export.validate(name,data)
    assert export.HEADER.unpack_from(data)[1]<=27000
    output = export.OUTPUT/(name+".wfr")
    output.write_bytes(data)
    assert output.read_bytes()==data


if __name__ == "__main__":
    for angle in (90,80,100):
        build(angle)
