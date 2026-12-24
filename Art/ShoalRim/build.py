"""Rebuild the three banks from the standalone root with a bpy Python."""
import math
from pathlib import Path
from random import Random
import sys

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
from site_kit import Site

# Each stone has a buried toe, a tide-darkened notch, a sunbleached
# shoulder and an asymmetric pitted top. Keep the strata continuous
# around angular breaks in the face.
def stone(site, rng, name, x, z, rx, rz, h, yaw, n, notch, tint):
    points, faces, layers = [], [], []
    c, s = math.cos(yaw), math.sin(yaw)
    angles = [(i + rng.uniform(-.25, .25))*math.tau/n for i in range(n)]
    outline = [rng.uniform(.72, 1.19) for _ in angles]
    tilt = rng.uniform(-.32, .32)
    for k, (width, y) in enumerate(((.87, -1.5), (notch, .13), (1, .42), (.78, .84), (.36, 1))):
        for i, a in enumerate(angles):
            r = outline[i]*width*rng.uniform(.89, 1.08)
            u, v = rx*r*math.cos(a), rz*r*math.sin(a)
            dy = h*(y + tilt*u/rx + rng.uniform(-.11, .11))
            points.append((x+c*u-s*v, dy, z+s*u+c*v))
            if k:
                j, l = (k-1)*n+i, (k-1)*n+(i+1)%n
                faces.extend(((j,j+n,l), (l,j+n,l+n)))
                layers.extend((k-1,k-1))
    points.append((x,.76*h,z))
    for i in range(n):
        faces.append((4*n+i,5*n,4*n+(i+1)%n))
        layers.append(3)
    faces.append(tuple(range(n)))
    layers.append(0)
    obj = site.mesh(name,'toe',points,faces,tint,smooth=True)
    for material in ('notch','face','cap'):
        obj.data.materials.append(site.material(material,tint))
    for polygon, layer in zip(obj.data.polygons,layers):
        polygon.material_index = layer
        polygon.use_smooth = layer in (0,3)


def bank(name, seed, colors, blocks, notch):
    rng = Random(seed)
    site = Site({label:(color, .49, .43, 'concrete')
                 for label,color in zip(('toe','notch','face','cap'),colors)})
    for x,z,rx,rz,h,yaw,n in blocks:
        stone(site,rng,name,x,z,rx,rz,h,yaw,n,notch,rng.uniform(.74,1.12))
    site.save(here/(name+'.blend'),here.parent.parent/'frontend/src'/('shoal-rim-'+name+'.js'))


bank('scarborough', 819, ('44453b','605f4d','908771','b8af96'), [
    (-.68,.06,.95,.66,.67,.17,14), (.76,-.16,.79,.47,.52,-.19,12),
    (.16,.53,.53,.28,.36,.28,8), (-1.52,-.32,.4,.28,.32,.45,7),
    (1.25,.37,.39,.2,.31,-.64,7)], .69)

bank('loaita', 101, ('84785f','af9d7a','cdb899','e2d6bb'), [
    (-.19,0,.49,.31,.29,.32,9), (.49,-.08,.27,.23,.18,-.3,8),
    (-.72,.16,.28,.15,.14,-.6,7), (.24,.24,.17,.12,.12,.25,6),
    (.84,-.19,.12,.11,.1,-.44,6)], .94)

bank('north-danger', 615, ('4c5048','746f61','998d80','c2b9a7'), [
    (-.53,.14,.72,.45,.68,-.39,7), (.58,-.15,.56,.48,.44,.22,6),
    (1.24,.14,.31,.36,.38,-.23,6), (-1.23,-.23,.38,.33,.33,.42,6),
    (.27,.47,.33,.17,.24,-.21,6)], 1.02)
