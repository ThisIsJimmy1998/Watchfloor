"""Rebuild with python Art/CargoTruck/cargotruck.py using bpy.

Blender X forward, -Y right. The scene supplies stains and optional reefers.
WFR vertex +22 selects runtime paint. RGB on marked vertices is linear gain.
"""
from math import sin, cos, tau, pi
from pathlib import Path
from random import Random
import sys

import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/'Workshop'))
from workshop import PALETTE, box, face, solid, panel, part, reset, export, materials

PALETTE.update(cab=("ffffff",.98,.58), van=("ffffff",.95,.60), canvas=("ffffff",.62,.52),
               zinc=("898b87",.85,.53), rubber=("1d1e20",.25,.55), fresh=("bcbbb2",.16,.54),
               kerb=("b4b3ab",.3,.55), cream=("cfc8b4",.7,.54), orange=("d9661f",.9,.55))
PAINT = {"cab":(1,"b64a30"),"van":(2,"b9bec2"),"canvas":(2,"71817a")}
SIDES = (-1,1)


def finishes():
    reset()
    for name,(rough,metal) in dict(canvas=(.88,0),rubber=(.85,0),glass=(.18,.08)).items():
        m = materials[name]
        m.roughness,m.metallic = rough,metal
        shader = m.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Roughness"].default_value = rough
        shader.inputs["Metallic"].default_value = metal
    # Preview seed-zero paint in Blender while keeping the underlying factors neutral.
    for key,(_,tint) in PAINT.items():
        tree = materials[key].node_tree
        mix = tree.nodes.new("ShaderNodeMixRGB")
        mix.blend_type = "MULTIPLY"
        mix.inputs[0].default_value = 1
        mix.inputs[2].default_value = tuple(((c+14.025)/269.025)**2.4 for c in bytes.fromhex(tint))+(1,)
        shader = tree.nodes.get("Principled BSDF")
        tree.links.new(shader.inputs[0].links[0].from_socket,mix.inputs[1])
        tree.links.new(mix.outputs[0],shader.inputs[0])


def end(x,y,z,w,h,mat,k=1):
    pts = [(x,y+dy*w,z+dz*h) for dy,dz in [(-.5,0),(.5,0),(.5,1),(-.5,1)]]
    face(pts if x>0 else pts[::-1],mat,k)


def loop(x,z,l,w,c):
    a,b = x-l/2,x+l/2
    y = w/2
    return [(u,v,z) for u,v in [(a+c,-y),(b-c,-y),(b,-y+c),(b,y-c),
                                (b-c,y),(a+c,y),(a,y-c),(a,-y+c)]]


def wheel(x,s):
    def ring(r,y,n=16):
        return [(x+r*cos(i*tau/n),s*y,.53+r*sin(i*tau/n)) for i in range(n)]
    prev = None
    for r,y,mat,k in [(.412,.81,"rubber",.46),(.53,.854,"rubber",.66),
                       (.53,1.193,"rubber",1.36),(.482,1.242,"rubber",1.11),
                       (.344,1.255,"rubber",.9),(.301,1.257,"rubber",.66),
                       (.291,1.271,"zinc",1.08),(.262,1.254,"zinc",.51),
                       (.131,1.273,"zinc",.86),(.115,1.286,"dark",1.1)]:
        row = ring(r,y)
        if prev:
            for i in range(len(row)):
                face([prev[i-1],row[i-1],row[i],prev[i]][::s],mat,k)
        else:
            face(row[::s],mat,k)
        prev = row
    face(prev[::-s],"dark")
    # Paired chevrons on the shoulders. The lower tangent remains at grade.
    for j in range(16):
        if j==12:
            continue
        a = tau*j/16
        for side in SIDES:
            def groove(t,u):
                return x+.531*cos(t),s*(1.023+side*u),.53+.531*sin(t)
            face([groove(a,.158),groove(a+.057,.158),groove(a+.144,.032),
                  groove(a+.087,.032)][::-s*side],"rubber",.57)
    for i in range(8):
        a = tau*i/8
        for r,t,d,y,mat in [(.213,a,.029,1.264,"dark"),(.09,a+.21,.016,1.288,"zinc")]:
            face([(x+r*cos(t)+d*cos(j*tau/5),s*y,.53+r*sin(t)+d*sin(j*tau/5))
                  for j in range(5)][::-s],mat)


def chassis():
    box(-.3,0,.57,9.5,1.9,.45,"dark",.67)
    for x in (-3.6,-2.39,3.32):
        box(x,0,.399,.27,1.77,.263,"rubber")
        for s in SIDES:
            wheel(x,s)
    part("Axles • eight-stud hubs and rolled tyre shoulders")
    box(-1.47,0,1.04,6.86,2.47,.34,"zinc")
    for s in SIDES:
        box(-4.27,s*1.06,.29,.11,.44,.81,"rubber")
        box(.295,s*.986,.532,2.73,.14,.134,"galv")
        box(.1,s*.953,.71,1.43,.384,.32,"steel",.78)
        for x in (-.41,.61):
            box(x,s*1.147,.71,.079,.038,.316,"dark")
        for x in (-4.055,.562):
            panel(x,s*1.247,1.135,.378,.091,"orange")
        for i in range(12):
            panel(-4.71+i*.59,s*1.239,1.28,.052,.05,"steel")
    box(-4.99,0,.69,.21,2.22,.32,"dark")
    end(-5.106,0,.745,.607,.184,"fresh")
    for s in SIDES:
        end(-5.12,s*.827,.755,.41,.21,"red")
        end(-5.121,s*.96,.758,.115,.201,"orange")
        box(-4.769,s*.73,.772,.383,.135,.279,"steel",.62)
    part("Frame rails • rear underride bar, mud flaps and side lamps")


def cab():
    solid(loop(3.38,1,2.33,2.41,.094),loop(3.38,2.21,2.33,2.41,.094),"cab",.96)
    solid(loop(3.42,2.21,2.1,2.29,.085),loop(3.37,3.16,1.827,2.153,.092),"glass",.93)
    solid(loop(3.25,3.15,2.11,2.39,.13),loop(3.25,3.39,2.024,2.31,.19),"cab")
    box(4.321,0,3.113,.307,2.404,.082,"cab",.93)
    for i in range(-3,4):
        box(3.23,i*.279,3.372,1.51,.062,.018,"cab",.71)
    for s in SIDES:
        box(2.52,s*1.13,2.1,.29,.14,1.09,"cab",.87)
        # Sloping A-pillar, window reveal and quarter-light mullion.
        for u,w in [(4.417,.126),(3.49,.078)]:
            dx = -.19 if u>4 else -.052
            face([(u-w/2,1.158*s,2.21),(u+w/2,1.158*s,2.21),
                  (u+w/2+dx,1.101*s,3.154),(u-w/2+dx,1.101*s,3.154)][::-s],"cab",.91)
        panel(3.49,1.209*s,2.19,1.938,.074,"roofDark")
        panel(3.207,1.223*s,1.13,1.068,.058,"kerb")
        panel(2.96,1.221*s,1.877,.26,.084,"dark")
        for x in (2.74,4.266):
            panel(x,1.216*s,1.179,.024,1.01,"roofDark")
        box(4.142,s*1.195,2.49,.08,.381,.063,"steel")
        box(4.19,s*1.29,2.43,.16,.27,.4,"dark")
        face([(4.105,s*1.29+y,h) for y,h in [(-.099,2.466),(-.099,2.785),(.099,2.785),(.099,2.466)]],"glass")
        box(2.68,s*1.05,.77,.87,.46,.17,"steel")
        panel(2.63,s*1.285,.794,.68,.06,"dark")
        # Two wipers following the rake of the windshield.
        def screen(y,h):
            return (4.484-.197*(h-2.21),y*s,h)
        face([screen(1.004,2.217),screen(1.084,2.217),screen(.996,3.118),
              screen(.921,3.118)][::s],"cab",.91)
        face([screen(.12,2.34),screen(.96,2.46),screen(.96,2.497),screen(.12,2.377)][::s],"dark")
        face([screen(.31,2.225),screen(.36,2.225),screen(.579,2.41),screen(.523,2.41)][::s],"steel")
    box(4.54,0,.73,.284,2.48,.24,"steel")
    box(4.54,0,1.17,.09,1.38,.54,"dark")
    for j in range(4):
        box(4.595,0,1.219+j*.127,.04,1.27,.048,"steel")
    end(4.698,0,.808,.601,.187,"fresh")
    end(4.55,0,1.925,1.939,.048,"cab",.55)
    for h in (1.793,1.845):
        end(4.552,0,h,1.336,.032,"roofDark",.81)
    for j in range(21):
        end(4.593,(j-10)*.058,1.186,.014,.503,"steel",.48)
    # Protective arch trim following the upper shoulders of the steers.
    for s in SIDES:
        for j in range(8):
            a = pi*(.115+.77*j/8)
            b = a+pi*.77/8
            def arch(t,r):
                return 3.32+r*cos(t),s*1.238,.53+r*sin(t)
            face([arch(a,.536),arch(a,.594),arch(b,.594),arch(b,.536)][::-s],
                 "roofDark",.82)
        box(3.32,s*1.178,1.086,.342,.108,.032,"roofDark",.81)
        box(3.27,s*1.055,2.159,1.761,.337,.057,"cab",.82)
        panel(3.044,s*1.226,1.891,.138,.027,"galv",.84)
    for s in SIDES:
        end(4.694,s*.863,.818,.433,.078,"dark")
        box(4.54,.91*s,1.2,.12,.48,.24,"white")
        end(4.63,.91*s,1.14,.065,.3,"cab")
        end(4.602,.93*s,1.52,.42,.123,"orange")
    part("Cab • visor, seals, mirrors, lenses and footplates")


def van(rng):
    box(-1.47,0,1.38,6.78,2.5,2.46,"van",.94)
    for s in SIDES:
        for j in range(33):
            x = -4.757+j*.205
            k = rng.uniform(.85,.99)
            panel(x,1.252*s,1.418,.196,2.379,"van",[k*.8,k*.77,k,k] if s<0 else [k,k,k*.77,k*.8])
            panel(x+.091,1.256*s,1.45,.017,2.32,"van",.64)
        for x in (-4.66,-3.3,-1.47,.35,1.73):
            box(x,s*1.26,1.389,.084,.03,2.43,"steel")
        panel(-1.45,s*1.29,1.592,6.59,.116,"cab",.94)
        box(-1.47,s*1.244,3.763,6.781,.074,.089,"galv")
        box(-1.47,s*1.239,1.382,6.785,.069,.085,"steel")
    box(-1.47,0,3.839,6.42,2.18,.031,"cream")
    for j in range(-12,13):
        x = -1.47+j*.2435
        k = rng.uniform(.82,1.0)
        face([(x+u,v,3.873) for u,v in [(-.11,-1.064),(.11,-1.064),(.11,1.064),(-.11,1.064)]],
             "cream",[k*.75,k*.91,k,k*.81])
    for j in range(-2,3):
        box(-1.47+j*1.14,0,3.864,.095,2.2,.046,"fresh")
    box(-4.88,0,1.53,.09,2.22,2.24,"door")
    for i in range(1,10):
        end(-4.95,0,1.52+.22*i,2.2,.04,"dark")
    for s in SIDES:
        box(-4.944,s*1.163,1.439,.106,.095,2.371,"steel")
        box(-4.947,s*.762,1.8,.073,.273,.078,"galv")
        for z in (1.72,2.59,3.49):
            box(-4.967,s*1.047,z,.084,.165,.086,"galv")
    part("Insulated body • rolled skins, rear shutter and roof battens")


def tarp(rng):
    box(-1.47,0,1.349,6.86,2.35,.031,"cab",.53)
    for s in SIDES:
        box(-1.47,1.19*s,1.38,6.86,.12,.51,"cab",.84)
        for i in range(6):
            x = -4.885+(i+.5)*1.137
            panel(x,1.256*s,1.441,1.021,.372,"cab",.64)
            for z in (1.488,1.657):
                panel(x,1.26*s,z,.978,.103,"cab",.95)
            box(x-.539,s*1.258,1.379,.068,.052,.516,"steel",.88)
            box(x-.536,s*1.283,1.43,.152,.041,.11,"galv",.92)
            for k in range(4):
                u = x+rng.uniform(-.43,.43)
                panel(u,s*1.269,1.405,.029,rng.uniform(.048,.161),"cab",.41)
        box(-1.47+s*3.375,0,1.38,.105,2.29,.507,"cab",.82)
        for z in (1.49,1.68):
            end(-4.911,s*.53,z,1.011,.096,"cab",.62)
        box(-4.922,s*.934,1.671,.052,.117,.169,"galv")
    part("Hinged dropsides • pressed ribs, latches and tailboard")

    # Rows wrap from the near hem over the bows to the far hem.
    def section(t,offset=0):
        x = -1.62+2.675*t
        crease = sin(11*pi*t)*.032+sin(6*pi*t)*.021
        row = []
        for s in SIDES:
            side = []
            for i,(w,z) in enumerate([(1.075,1.38),(1.033,1.87),(1.028,2.01),
                                      (.988,2.31),(.957,2.584),(.903,2.755),(.82,2.801)]):
                pull = (z-1.38)/1.43
                wave = (crease*cos(1.1*i)+.017*sin(23*t+2*i))*(1-.5*pull)
                side.append((x-.214*t*pull,s*(w+wave+offset),z+offset*pull))
            if s<0:
                row.extend(side)
                row.append((-1.62+2.461*t,0,2.802+.008*cos(12*t)+offset))
            else:
                row.extend(side[::-1])
        return row

    prev = []
    for j in range(31):
        row = section(j/15-1)
        if j in (0,30):
            centre = (-1.62+(-1 if j==0 else 1)*2.567,0,2.10)
            for k in range(len(row)):
                face([centre,row[k],row[k-1]][::1 if j==30 else -1],"canvas",
                     [.61,rng.uniform(.67,.94),.72])
        if prev:
            for k in range(1,len(row)):
                tint = min(1,.46+min(k,15-k)*.084)*rng.uniform(.78,1.06)
                face([prev[k-1],row[k-1],row[k],prev[k]],"canvas",
                     [tint*.94,tint*.83,tint,tint*.93])
        prev = row
    for x in (-3.24,0):
        a,b = [section((x+1.62+dx)/2.461,.039) for dx in (-.084,.084)]
        for k in range(1,len(a)):
            face([a[k-1],b[k-1],b[k],a[k]],"dark",1.07)
        for s in SIDES:
            box(x,s*1.103,1.824,.172,.062,.123,"galv")
    part("Waxed canvas • tension folds and two transverse straps")


def build(boxed):
    finishes()
    rng = Random(691)
    chassis()
    cab()
    (van if boxed else tarp)(rng)
    name = "delivery_box" if boxed else "delivery_tarp"
    path = HERE/(name+".blend")
    for obj in bpy.context.scene.objects:
        assert not obj.data.validate(),obj.name
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    tones = {k:v[1:] for k,v in PALETTE.items()}
    # Temporary SAR sentinels isolate the paint masks before deduplication.
    codes = {}
    for mark,(key,(slot,_)) in enumerate(PAINT.items(),1):
        codes[mark] = (slot,export.byte(tones[key][0]))
        tones[key] = (mark/255,tones[key][1])
    bounds = ((-5.121,0,-1.425),(4.698,3.91 if boxed else 3.39,1.425))
    export.ASSETS[name] = (str(path.relative_to(export.ROOT)),tones,bounds)
    blob = bytearray(export.encode(name))
    count = export.HEADER.unpack_from(blob)[1]
    slots = [0,0,0]
    for i in range(count):
        offset = 12+24*i
        marker = blob[offset+15]
        if marker in codes:
            slot,sar = codes[marker]
            blob[offset+15] = sar
            blob[offset+22] = slot
            assert len(set(blob[offset+16:offset+19]))==1
        slots[blob[offset+22]] += 1
    print("fixed/cab/body vertices",slots,flush=True)
    export.validate(name,blob)
    assert count<=12000 and min(slots)>0
    export.OUTPUT.mkdir(parents=True,exist_ok=True)
    out = export.OUTPUT/(name+".wfr")
    out.write_bytes(blob)
    assert out.read_bytes()==blob


if __name__ == "__main__":
    build(True)
    build(False)
