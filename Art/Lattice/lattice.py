"""Rebuild a single 4.7 m-pitch row of Yulin stock trusses with bpy.

X is length, Blender -Y maps to the game's +Z. The caller supplies the yard
surface, stains, spacing, heading and row colour choice from trussStack.
"""
from math import cos, sin, tau, hypot
from pathlib import Path
from random import Random
import sys

import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/'Workshop'))
from workshop import PALETTE, face, box, solid, part, reset, export

PALETTE.clear()
PALETTE.update(gold=("d9aa53",.82,.61),sand=("d7b975",.8,.55),
               timber=("8a6c48",.35,.52),steel=("8a9096",.95,.58))
SIDES = (-1,1)


def sleepers(rng):
    for x in (-7.8,0,7.8):
        box(x,0,0,.48,3.9,.4,"timber")
        for i in range(9):
            u = x-.239+i*.053
            tone = rng.uniform(.77,1.08)
            for a,b,k in [(-1.95,-1.26,.57),(-1.26,1.26,1),(1.26,1.95,.57)]:
                face([(u,a,.402),(u+.053,a,.402),(u+.053,b,.402),(u,b,.402)],
                     "timber",[tone*k*.93,tone*k*.82,tone*k,tone*k*.77])
            v = rng.uniform(-1.75,.68)
            face([(u+.014,v,.404),(u+.039,v+.18,.404),(u+.022,v+1.14,.404)],
                 "timber",rng.uniform(.46,.73))
        for s in SIDES:
            # Dried checking on exposed end grain.
            for j in range(4):
                u = x+rng.uniform(-.201,.185)
                y = s*1.951
                face([(u,y,.4),(u+.024,y,.4),(u+.013,y,rng.uniform(.12,.35))][::s],
                     "timber",.39)
            box(x,s*1.55,.4,.451,.339,.02,"steel",.39)
    part("01 • Timber cribbing and bearing shims")


def girder(x0,y0,x1,y1,z,w,h,paint,k):
    # A light I section. Keep the web in shadow between the flanges.
    length = hypot(x1-x0,y1-y0)
    dx,dy = (x1-x0)/length,(y1-y0)/length
    def ring(width,height):
        return [(x-dy*width*s/2,y+dx*width*s/2,height)
                for x,y,s in [(x0,y0,-1),(x1,y1,-1),(x1,y1,1),(x0,y0,1)]]
    t = h*.16
    solid(ring(w,z),ring(w,z+t),paint,k*.77)
    solid(ring(w*.29,z+t*.9),ring(w*.29,z+h-t*.9),paint,k*.58)
    solid(ring(w,z+h-t),ring(w,z+h),paint,k)


def bolt(x,y,z,s=None):
    for radius,depth,shade in [(.039,0,.39),(.024,.004,1.12)]:
        ring = []
        for i in range(6):
            a = i*tau/6
            u,v = radius*cos(a),radius*sin(a)
            ring.append((x+u,y+v,z+depth) if s is None else (x+u,y+s*depth,z+v))
        face(ring if s is None else ring[::-s],"steel",shade)


def lattice(paint,rng):
    for s in SIDES:
        y = s*1.55
        girder(-10.8,y,10.8,y,.42,.29,.28,paint,.92)
        girder(-10.8,y,10.8,y,2.2,.26,.24,paint,1)
        for i in range(7):
            x = -10.8+3.6*i
            box(x,y,.65,.21,.2,1.73,paint,rng.uniform(.79,.94))
            # Edge plates lap the chord and each upright, staggered toward
            # the inside at the two ends to stay inside the original envelope.
            shift = .115 if i==0 else -.115 if i==6 else 0
            u = x+shift
            for z in (.548,2.284):
                sign = 1 if z<1 else -1
                near,far = z-sign*.094,z+sign*.302
                strip = [(u-.217,near),(u+.217,near),(u+.217,z+sign*.113),
                         (x+.094,far),(x-.094,far),(u-.217,z+sign*.113)]
                face([(a,s*1.699,b) for a,b in strip][::-s*sign],paint,.78)
                for j in range(len(strip)):
                    a,b = strip[j-1],strip[j]
                    pts = [(u0,s*v0,w0) for (u0,w0),v0 in
                           [(a,1.64),(b,1.64),(b,1.699),(a,1.699)]]
                    face(pts[::-s*sign],paint,.61)
                for d in SIDES:
                    bolt(u+d*.135,s*1.702,z,s)
                bolt(x,s*1.702,z+sign*.211,s)
            # Cover the top bearing, with flush fasteners.
            box(u,y,2.422,.43,.275,.025,paint,1.03)
            for d in SIDES:
                bolt(u+d*.136,y,2.449)
            for j in range(4):
                v = x+rng.uniform(-.087,.062)
                face([(v,s*1.651,1.99),(v+.022,s*1.651,1.99),
                      (v+.012,s*1.651,rng.uniform(1.32,1.95))][::s],paint,.48)
        for i in range(6):
            a = -10.8+i*3.6
            # Slightly sun-faded crown with irregular exposed chips.
            k = rng.uniform(.87,.99)
            face([(a+.19,y-.116,2.441),(a+3.41,y-.116,2.441),
                  (a+3.41,y+.116,2.441),(a+.19,y+.116,2.441)],
                 paint,[.71,k,.74,k])
            for j in range(6):
                x = a+rng.uniform(.31,3.17)
                v = y+rng.uniform(-.103,.072)
                face([(x,v,2.443),(x+rng.uniform(.06,.19),v,2.443),
                      (x+.053,v+.027,2.443)],paint,rng.uniform(.51,.81))
    part("02 • Longitudinal chords, seven stations and bolted joints")

    for i in range(6):
        x = -10.8+3.6*i
        first = -1.55 if i%2==0 else 1.55
        girder(x,first,x+3.6,-first,2.23,.24,.19,paint,rng.uniform(.85,.98))
        girder(x,-1.625,x,1.625,.42,.23,.15,paint,.82)
        for s in SIDES:
            box(x,1.337*s,.556,.214,.235,.025,paint,.75)
            bolt(x,1.34*s,.583)
            # Thin gussets below the upper diagonals seat into the web.
            dx = .52 if s==1 else -.52
            u = x if s==1 else x+3.6
            y = first*s
            pts = [(u,y,2.224),(u+dx,y,2.224),(u,y*.71,2.224)]
            face(pts if first<0 else pts[::-1],paint,.69)
        for j in range(12):
            t = rng.uniform(.12,.86)
            u = x+3.6*t
            v = first*(1-2*t)
            face([(u-.044,v-.01,2.422),(u+.061,v-.01,2.422),
                  (u+.013,v+.023,2.422)],paint,rng.uniform(.53,.81))
    part("03 • Alternating top diagonals and lower cross ties")


def build(paint):
    reset()
    rng = Random(539 if paint=="gold" else 791)
    sleepers(rng)
    lattice(paint,rng)
    # Countersink the outer cover plates into the 2.44 m shipping envelope.
    for obj in bpy.context.scene.objects:
        for vertex in obj.data.vertices:
            if vertex.co.z>2.42:
                vertex.co.z = 2.42+(vertex.co.z-2.42)*(.02/.033)
        obj.data.update()
        assert not obj.data.validate(),obj.name
    name = "lattice_"+paint
    path = HERE/(name+".blend")
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    bounds = ((-10.915,0,-1.951),(10.905,2.44,1.951))
    export.ASSETS[name] = (str(path.relative_to(export.ROOT)),{k:v[1:] for k,v in PALETTE.items()},bounds)
    blob = export.encode(name)
    export.validate(name,blob)
    assert export.HEADER.unpack_from(blob)[1]<=6500
    export.OUTPUT.mkdir(parents=True,exist_ok=True)
    out = export.OUTPUT/(name+".wfr")
    out.write_bytes(blob)
    assert out.read_bytes()==blob


if __name__ == "__main__":
    for key in ("gold","sand"):
        build(key)
