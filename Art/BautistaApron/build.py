"""Three adjacent vaulted hangars facing the Puerto Princesa military apron.

Run with bpy Python. Origin at the centre of each front wall at lawn level,
+Z into the bay. The roof follows the ten chords of target-works.js VAULT.
The satellite reference establishes the row, individual fittings are inferred.
"""
import math
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from site_kit import Site

SRC = HERE.parents[1] / 'frontend/src'
MATERIALS = {
    'zinc': ('aeb4ac', .95, .60, 'alloy'),
    'edge': ('e2dfcd', .94, .65, 'roof'),
    'blue': ('3f6476', .92, .67, 'paint'),
    'salt': ('829496', .90, .60, 'paint'),
    'oxide': ('865c44', .90, .60, 'steel'),
    'steel': ('465557', .95, .58, 'steel'),
    'shadow': ('1c282b', .20, .42, 'rubber'),
    'light': ('f5efd8', .50, .42, 'light'),
    'glass': ('344f58', .50, .42, 'glass'),
    'foot': ('837f6e', .70, .55, 'concrete'),
    'yellow': ('dfac43', .90, .60, 'paint'),
    'red': ('ae4231', .90, .60, 'paint'),
}


def fascia():
    site = Site(MATERIALS)
    box, beam = site.box, site.beam
    # Folded arched barge board and drip edge projecting ahead of roof.
    def arch(i, h, z):
        theta = i * math.pi / 10
        return (13.97 * math.cos(theta), 10 + h + 2 * math.sin(theta), z)

    for name, paint, profile in [
        ('Rolled fascia', 'blue', [(-.26, -.66), (.06, -.66), (.06, -.32)]),
        ('Drip lip', 'zinc', [(.01, -.71), (.12, -.71), (.12, -.55)]),
    ]:
        verts = [arch(i,h,z) for i in range(11) for h,z in profile]
        faces = [(j,j+3,j+4,j+1) for i in range(10) for j in (3*i,3*i+1)]
        site.mesh(name, paint, verts, faces)

    # Clerestory with alternating glass tones and deep mullions.
    box('Clerestory rebate','shadow',(0,10.79,-.49),(19.7,.71,.22))
    for i in range(15):
        x = (i-7)*1.3
        box('Wired pane','glass',(x,10.79,-.61),(1.23,.60,.07),tint=1+.13*math.sin(i*7))
        box('Glazing bar','zinc',(x-.65,10.79,-.66),(.063,.73,.09))
    box('Transom','steel',(0,10.79,-.68),(19.6,.06,.1))
    box('Sill','edge',(0,10.405,-.59),(19.9,.1,.55))

    # Existing 1.8 m overhang carries the sliding gear and the hood.
    box('Rain hood','zinc',(0,10.32,-1.02),(25.3,.12,2.16))
    box('Rail pocket','shadow',(0,9.42,-.21),(24,.87,.46))
    box('Fascia','blue',(0,10.02,-1.89),(25.35,.57,.28))
    box('Folded lip','edge',(0,9.74,-2.04),(25.4,.095,.105))
    box('Track','steel',(0,9.17,-.49),(24.8,.135,.21))
    for i in range(-5,6):
        x = i*2.44
        box('Rafter','steel',(x,9.72,-1.04),(.1,.21,1.68))
        if i%2:
            box('Batten light','light',(x,9.57,-1.24),(1.33,.12,.27))
        for j in range(3):
            h = .12+.09*math.sin(i*12+j*5)
            box('Rain bleed','oxide',(x+j*.086,10.3-h/2,-2.042),(.066,h,.04),tint=.84+j*.08)

    for s in (-1,1):
        x = s*12.73
        box('Pier','edge',(x,5.03,-.24),(1.87,9.64,.55))
        box('Splash band','blue',(x,1.2,-.55),(1.9,1.89,.16))
        box('Plinth','foot',(x,.55,-.61),(1.95,.57,.26))
        box('Jamb','steel',(s*11.78,4.68,-.45),(.2,8.83,.34))
        beam('Downpipe','zinc',(x+s*.55,.38,-.87),(x+s*.55,9.74,-.87),.14)
        beam('Leader','zinc',(x+s*.55,9.67,-.87),(x-s*.28,10,-1.73),.13)
        for y in (1.46,4.22,7.6):
            box('Pipe saddle','steel',(x+s*.55,y,-.75),(.35,.095,.54))
        box('Fire point','red',(x-s*.25,1.85,-.79),(.69,.96,.36))
        box('Latch','edge',(x-s*.25,2.07,-.99),(.48,.13,.06))
        beam('Canopy knee','steel',(x-s*.6,8,-.46),(x-s*.6,9.72,-1.8),.09, sides=6)
        for i in range(5):
            y = .28+i*.265
            beam('Guard post','yellow' if i%2==0 else 'shadow',
                 (x,y,-1.63),(x,y+.265,-1.63),.15,sides=8)

    # Ridge monitor between roof ribs. Leave the original stack at z=25.2.
    for z in (8.28,14.76,28.26):
        box('Roof curb','steel',(0,12,z),(2.34,.31,3.9))
        box('Vent throat','shadow',(0,12.4,z),(1.91,.66,3.67))
        for i in range(3):
            box('Vent blade','salt',(0,12.24+i*.17,z),(2.15,.06,3.73))
        box('Weather cap','edge',(0,12.76,z),(2.63,.16,4.22))
    site.save(HERE/'Fascia.blend', SRC/'bautista-apron-fascia.js')


def doors():
    site = Site(MATERIALS)
    box = site.box
    # Bypass leaves step onto two tracks. Each leaf carries a strip
    # of high windows, ribbed steel cladding and a scuffed kick panel.
    for i in range(4):
        x = (i-1.5)*5.85
        z = -.39 - (i%2)*.145
        box('Leaf','salt',(x,4.66,z),(5.84,8.74,.2),tint=(.94,1,.85,.97)[i])
        box('Kick plate','blue',(x,1.12,z-.13),(5.82,1.66,.09))
        box('Bottom seal','steel',(x,.43,z-.2),(5.81,.26,.09))
        box('Upper rebate','shadow',(x,6.78,z-.15),(5.78,1.27,.15))
        for j in range(5):
            u = x + (j-2)*1.145
            box('Window','glass',(u,6.78,z-.24),(1.06,1.07,.08),tint=.87+.12*((i+j)%3))
            box('Mullion','zinc',(u-.57,6.78,z-.3),(.064,1.23,.11))
            for k in (-1,1):
                box('Fold','zinc',(u+k*.28,3.36,z-.115),(.057,5.54,.18),tint=.78)
        for y in (1.93,6.17,7.43,8.91):
            box('Stiffener','zinc',(x,y,z-.234),(5.79,.095,.19))
        for s in (-1,1):
            box('Stile','steel',(x+s*2.84,4.66,z-.238),(.11,8.69,.23))
    box('Wicket frame','steel',(-9.62,1.57,-.69),(1.33,2.53,.5))
    box('Wicket','blue',(-9.62,1.53,-.96),(1.13,2.38,.1))
    box('Light','glass',(-9.62,2.04,-1.03),(.82,.83,.08))
    box('Push bar','zinc',(-9.62,1.42,-1.08),(.93,.08,.1))
    site.save(HERE/'Doors.blend', SRC/'bautista-apron-doors.js')


if __name__ == '__main__':
    fascia()
    doors()
