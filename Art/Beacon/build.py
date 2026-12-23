"""Field beacon. Origin at grade, +X through the service door.
Run in bpy, or use --bake to export the edited blend alone.
"""
from math import cos, sin, tau
from pathlib import Path
import sys
import bpy

ROOT = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT.parents[1] / 'Art/FieldNavigation'))
import build as nav
from build import beam, box, solid, part


def polar(r,angle,z,side=0):
    return (r*cos(angle)-side*sin(angle),r*sin(angle)+side*cos(angle),z)


def turned(n,profile,apex=None):
    # The wall, underside and folded rim share rings. No coincident
    # faces or hidden end plates between adjoining courses.
    def face(indices,finish):
        nav.faces.append(indices)
        nav.finishes.append(finish)
    for j,(r,z,finish) in enumerate(profile):
        start = len(nav.verts)
        nav.verts.extend(polar(r,tau*(i+.5)/n,z) for i in range(n))
        if not j:
            face(list(range(start,start+n))[::-1],finish)
        else:
            for i in range(n):
                a,b = start+i,start+(i+1)%n
                face((a-n,b-n,b,a),finish)
    if apex is None:
        face(list(range(start,start+n)),finish)
    else:
        tip = len(nav.verts)
        nav.verts.append((0,0,apex))
        for i in range(n):
            face((start+i,start+(i+1)%n,tip),'white')


def navigationBeacon():
    turned(24,[(7,0,'cast'),(7,.22,'cement'),(7,3.39,'cream'),
               (8.5,3.39,'leeward'),(8.5,3.5,'alloy')],5.7)
    part('01  Ground skirt, equipment room and counterpoise')
    # Folded joints down the drum, alternating with the roof seams.
    for i in range(12):
        a = (i+.5)*tau/12
        def wall(z):
            return [polar(6.91,a,z,-.083),polar(7,a,z),polar(6.91,a,z,.083)]
        solid(wall(.205),wall(3.398),'stain')
        a += tau/24
        def roof(r):
            z = 5.7-r*2.2/(8.5*cos(tau/48))
            return [polar(r,a,z-.021,-.076),polar(r,a,z+.05),polar(r,a,z-.021,.076)]
        solid(roof(.765),roof(8.413),'brushed')
    part('02  Drum ribs and radial standing seams')
    # Counterpoise apex enters this collar. The white aerial is 1.4 m
    # across, with an inspection band below a chamfered weather cap.
    turned(12,[(.86,5.459,'steel'),(.86,5.624,'zinc'),(.7,5.7,'alloy'),
               (.7,5.976,'white'),(.7,6.059,'zinc'),(.7,7.921,'white'),
               (.63,8.1,'enamel')])
    part('03  Feed collar, insulating jacket and crown')

    # Service door set into the +X bay, with a concrete threshold and
    # projecting rain hood. The intake is two bays clockwise from it.
    box(7.33,0,.092,.94,1.81,.184,'cement')
    box(6.963,0,1.321,.18,1.54,2.318,'gunmetal')
    box(7.055,0,1.297,.047,1.38,2.196,'panel')
    box(7.133,-.542,1.231,.139,.069,.403,'steel')
    box(7.194,0,2.546,.79,1.86,.139,'brushed')
    box(7.01,1.164,1.461,.369,.35,.57,'louvre')
    box(7.094,1.164,1.61,.222,.225,.096,'rail')
    box(6.9,1.164,.637,.103,.085,1.274,'steel')
    a = -tau/12
    def slat(r,z,length,h,depth,paint):
        beam(polar(r,a,z,-length/2),polar(r,a,z,length/2),depth,paint,h)
    slat(6.964,1.641,1.52,1.395,.116,'shadow')
    for j in range(4):
        slat(7.051,1.156+j*.316,1.428,.156,.153,'louvre')
    part('04  Threshold, access, switch box and intake')


nav.SOURCE = ROOT / 'Beacon.blend'
nav.OUTPUT = ROOT.parents[1] / 'frontend/src/field-beacon-mesh.js'
nav.ASSETS = (navigationBeacon,)
nav.PAINT.update(cream='cfc8b4',white='e7e8e3')

if __name__ == '__main__':
    if '--bake' in sys.argv:
        bpy.ops.wm.open_mainfile(filepath=str(nav.SOURCE))
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.context.preferences.filepaths.save_version = 0
        bpy.context.preferences.filepaths.file_preview_type = 'NONE'
        nav.build()
        bpy.data.objects['navigationBeacon'].location.x = 0
        for key,sar,ir in [('cream',.7,.54),('white',.9,.5),('cement',.16,.56),
                           ('cast',.16,.58),('steel',.95,.58),('zinc',.95,.58)]:
            mat = bpy.data.materials[key]
            mat['SAR'],mat['IR'] = sar,ir
        for area in bpy.context.screen.areas:
            if area.type == 'VIEW_3D':
                region = area.spaces.active.region_3d
                region.view_location = (0,0,3.5)
                region.view_distance = 16
        bpy.ops.wm.save_as_mainfile(filepath=str(nav.SOURCE),compress=True)
    nav.bake()
    nav.OUTPUT.write_text(nav.OUTPUT.read_text().replace('Art/FieldNavigation/build.py',
                            str(Path(__file__).resolve().relative_to(ROOT.parents[1]))))
