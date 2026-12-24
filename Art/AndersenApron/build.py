"""Guam flight line. Two instanced detail layers in MaintenanceHall local metres.
Run with bpy. The moving hardware is relative to a sliding leaf's runner.
"""
from pathlib import Path
from random import Random
import sys

HERE = Path(__file__).resolve().parent
SRC = HERE.parents[1] / 'frontend/src'
sys.path.insert(0, str(HERE.parent))
from site_kit import Site

PAINT = {
    'galvanized': ('9ba5a2', .94, .57, 'alloy'),
    'chalk': ('cecfc0', .84, .53, 'paint'),
    'truss': ('657375', .91, .55, 'steel'),
    'deep': ('374446', .80, .51, 'steel'),
    'damper': ('252e30', .61, .48, 'rubber'),
    'runoff': ('887960', .86, .54, 'paint'),
    'oxide': ('9a5f40', .85, .54, 'steel'),
    'amber': ('dd9b39', .76, .54, 'paint'),
    'lamp': ('f8e4be', .38, .83, 'light'),
    'seal': ('263739', .24, .42, 'rubber'),
    'blue': ('739092', .84, .53, 'paint'),
}


def vault(x):
    # Match the chord of each of the sixteen planar roof sections.
    a = (x // 6.25) * 6.25
    return 27 - .0028 * (a*a + (x-a)*(2*a+6.25))


def front(kit):
    box = kit.box
    # Cantilevered storm hood. Give its folded nose and underside different
    # finishes so the dark band under it reads even in flat overcast light.
    box('Lower flange', 'deep', (0,15.82,33.91), (118.8,.26,.35))
    box('Upper flange', 'truss', (0,16.98,33.92), (119.3,.21,.4))
    box('Storm hood', 'galvanized', (0,17.13,33.26), (119.52,.16,2.63))
    box('Folded lip', 'chalk', (0,17,34.51), (119.6,.38,.19))
    for i in range(-12,12):
        x = (i+.5)*4.94
        dy = .56 if i%2 else -.56
        kit.beam('Warren diagonal', 'truss', (x-2.47,16.4-dy,33.91),
                 (x+2.47,16.4+dy,33.91), .113, sides=4)
        if i%2 == 0:
            box('Cross bearer', 'deep', (x-2.47,16.65,33), (.29,.52,2.06))
        if i%4 == 1:
            box('Apron light housing', 'deep', (x,16.97,34.73), (1.87,.61,.64))
            box('Lamp diffuser', 'lamp', (x,16.88,35.05), (1.55,.29,.14))
    for sign in (-1,1):
        x = sign*59.02
        box('End stop', 'truss', (x,15.84,32.01), (.49,2.39,.54))
        box('Post web', 'deep', (x,8.52,31.67), (.21,13.96,.39))
        kit.beam('Outrigger', 'galvanized', (x,12.42,31.78),
                 (sign*54.32,15.81,31.78), .18, sides=4)
        for h in (.57,1.16):
            box('Post reflector', 'damper', (x,h,32.14), (.58,.19,.08))

    # Standing seams taper up to the curved verge, interrupted by vents.
    rng = Random(74)
    for i in range(-20,21):
        x = 2.4*i
        lo = 21.4 if 17 < abs(x) < 36 else 17.18
        hi = vault(x)-.41
        box('Gable rib', 'galvanized', (x,(hi+lo)/2,32.091), (.17,hi-lo,.24),
            tint=rng.uniform(.62,1.13))
        if rng.random() < .56:
            length = min(hi-lo, rng.uniform(.6,3.2))
            # Tapered mineral streaks under the eave fasteners.
            kit.mesh('Salt leach', 'runoff',
                     [(x+.07,hi,32.057), (x+.14,hi-length,32.058),
                      (x+rng.uniform(.23,.49),hi,32.056)], [(0,1,2)],
                     tint=rng.uniform(.82,1.26))
    for sign in (-1,1):
        x = sign*27
        box('Louver sill', 'deep', (x,18.38,32.34), (17.97,.32,.82))
        box('Weather cowl', 'chalk', (x,21.22,32.65), (18.37,.25,1.45))
        for j in range(-2,3):
            box('Louver divider', 'truss', (x+4.36*j,19.79,32.39), (.29,2.93,.88))
        for j in (-1,1):
            box('Drain', 'oxide', (x+8.67*j,17.75,32.13), (.26,1.04,.32))
    # Centre relief air outlet with inclined louvres recessed behind cheeks.
    box('Dark plenum','damper',(0,22,32.38),(13.6,4.3,.94))
    for x in (-6.82,0,6.82):
        box('Plenum cheek','chalk',(x,22,32.88),(.31,4.62,1.91))
    for j in range(6):
        y = 20.22+.68*j
        kit.mesh('Rain blade','galvanized',
                 [(x,y+dy,z) for x in (-6.76,6.76)
                  for dy,z in ((0,32.82),(-.33,33.68),(-.15,33.68),(.18,32.82))],
                 [(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0),(0,1,2,3),(7,6,5,4)])
    box('Plenum cap','chalk',(0,24.34,33),(14.45,.22,2.29))
    box('Drip tray','truss',(0,19.62,32.96),(14.14,.29,2.11))


def roof(kit):
    box = kit.box
    # Seamed roof sheets over the vault. Folded profiles straddle the
    # existing roof surface, with a gap around each rooflight curb.
    for i in range(-7,8):
        if not i:
            continue
        x = 6.25*i
        box('Longitudinal cap','galvanized',(x,vault(x)+.065,0),(.34,.24,65.54),
            tint=.84 if i%3 else 1.19)
    for sign in (-1,1):
        for z in (-18,0,18):
            x = 7.78*sign
            box('Exhaust curb','deep',(x,26.85,z),(4.7,.78,6.11))
            box('Fan deck','chalk',(x,27.54,z),(4.28,1.12,5.72))
            for dz in (-1.32,1.32):
                kit.beam('Fan throat','deep',(x,28.03,z+dz),(x,28.52,z+dz),1.15)
                kit.beam('Fan cap','galvanized',(x,28.46,z+dz),(x,28.81,z+dz),1.28)
            box('Intake','damper',(x+sign*2.12,27.62,z),(.16,.65,5.16))
            box('Connection','truss',(sign*3.87,27.32,z),(4.47,.73,1.72))
        for z in (-21,0,21):
            for j in range(-3,4):
                box('Clerestory mullion','truss',(50.26*sign,14.69,z+j*2.8),
                    (.29,2.38,.13))
            box('Clerestory sill','deep',(50.32*sign,13.44,z),(.74,.29,17.91))
    # Refrigeration headers and a raised service walk on the existing annex.
    box('Pipe rack','deep',(-52.87,7.56,0),(.55,.56,41))
    for z in (-18,-11,16):
        box('Supply duct','truss',(-53.65,8.09,z),(2.31,.91,1.35))
        for j in range(-2,3):
            box('Intake fins','galvanized',(-57.69,8.19+.201*j,z),(.19,.08,3.89))
    box('Walkway','galvanized',(-59.1,7.54,0),(1.18,.24,45.7))
    box('Top rail','amber',(-59.6,8.73,0),(.09,.1,45.7))
    for i in range(-6,7):
        box('Guard','truss',(-59.6,8.17,3.8*i),(.11,1.23,.11))


def leaf(kit):
    box = kit.box
    # Clearance on adjacent tracks is .35 - .135 = .215 m. All additional
    # forward projections stop inside this envelope, even at the overlaps.
    for i in range(-2,3):
        x = 4.8*i
        box('Window bar','seal',(x,12.24,.109),(.14,1.97,.089))
        box('Window sill','deep',(x,11.21,.125),(4.43,.11,.139))
        box('Rolled rib','blue',(x,8.75,.094),(.23,4.5,.153), tint=.75)
        if i != -2:
            box('Rolled rib','blue',(x,4.016,.094),(.23,4.641,.153))
        box('Scuff plate','truss',(x,.74,.114),(4.19,.71,.084),tint=.86+.09*i)
    for j in (-1,1):
        box('Edge gasket','seal',(11.945*j,7.97,.083),(.101,15.08,.116))
        box('Bogie','deep',(10.84*j,.62,.122),(1.1,.56,.138))
        box('Latch guard','amber',(10.84*j,.78,.185),(.74,.17,.052))
    box('Crash bar','galvanized',(-9.48,1.61,.161),(1.46,.15,.093))
    box('Escape marker','amber',(-9.48,3.91,.093),(1.84,.54,.126))
    box('Guide rail','deep',(0,14.98,.109),(23.68,.19,.166))


if __name__ == '__main__':
    shell = Site(PAINT)
    front(shell)
    roof(shell)
    shell.save(HERE/'AndersenApron.blend', SRC/'andersen-apron-mesh.js')
    door = Site(PAINT)
    leaf(door)
    door.save(HERE/'AndersenDoor.blend', SRC/'andersen-apron-door.js')
