"""Generate compact, instanced crowns and grass clumps for the departure corridor.

Run python Tools/Art/foliage.py from Watchfloor Native. The full close-up
coconut palms, thickets and terminal almond trees are existing Blender exports
in Art/Models. The close canopy, intermediate and horizon versions of each
broadleaf tree share an identical crown plan, bark colour and branch spacing.
The WFR1 layout matches Art/bake.py.
"""
from math import cos, pi, sin, sqrt, tau
from pathlib import Path
from random import Random
import struct

import numpy as np

OUT = Path(__file__).resolve().parents[2] / "Content/Art/Foliage"
COLORS = ["36512f", "283f29", "515c2d", "334b2e", "465b30", "27452c"]


class Mesh:
    def __init__(self, seed):
        self.rng = Random(seed)
        self.uniform = self.rng.uniform
        self.points = []
        self.faces = []
        self.bark = set()

    def point(self, p, normal, color, brightness):
        rgb = ((np.array(list(bytes.fromhex(color))) + 14.025) / 269.025) ** 2.4
        normal = normal / np.linalg.norm(normal)
        self.points.append((p, normal, np.minimum(1, rgb * brightness)))
        return len(self.points) - 1

    def lobe(self, center, width, height, tone, sides):
        """Dark concave undersides and scalloped rims under a sunlit apex."""
        center = np.array(center)
        top = self.point(center + [0.13*width, 0., height], np.array([0, 0, 1]), tone, 1.46)
        bottom = self.point(center - [0., 0., height], np.array([0, 0, -1]), tone, 0.27)
        rings = []
        phase = self.uniform(0, tau)
        for z in ([-0.39, 0.5] if sides > 4 else [0.03]):
            belt = []
            for k in range(sides):
                angle = phase + tau * (k + self.uniform(-0.14, 0.14)) / sides
                rad = width * self.uniform(0.73, 1.17)
                dz = z + self.uniform(-0.25, 0.25)
                point = center + [rad*cos(angle), rad*sin(angle), dz*height]
                normal = np.array([cos(angle), sin(angle), dz*1.3+0.16])
                belt.append(self.point(point, normal, tone, self.uniform(.57, 1.11) + dz*.41))
            rings.append(belt)
            phase += .19
        for k in range(sides):
            a, b = rings[0], rings[-1]
            self.faces.extend([(bottom, a[k], a[k-1]), (top, b[k-1], b[k])])
            if len(rings) == 2:
                self.faces.extend([(a[k-1], a[k], b[k]), (b[k], b[k-1], a[k-1])])

    def branch(self, points, widths, sides, tone):
        """Tapered wood, with a shared ring at each bend. Wood has no opacity mask."""
        last = None
        for i, (center, width) in enumerate(zip(points, widths)):
            axis = points[min(i+1,len(points)-1)] - points[max(0,i-1)]
            axis /= np.linalg.norm(axis)
            across = np.cross(axis, [1.,0.,0.])
            across /= np.linalg.norm(across)
            up = np.cross(across, axis)
            ring = []
            for j in range(sides):
                a = j*tau/sides
                radial = across*cos(a) + up*sin(a)
                ring.append(self.point(center + radial*width, radial, tone, self.uniform(.46,.86)))
            self.bark.update(ring)
            if last:
                for j in range(sides):
                    self.faces.extend([(last[j-1],last[j],ring[j]),(ring[j],ring[j-1],last[j-1])])
            last = ring

    def sprays(self, center, radii, tint, count):
        """Overlapping, folded leaf sprays around each branch tip.

        The stem and tips of each fan sit on different radii. The contour
        therefore breaks up at grazing angles as well as directly overhead.
        Brightness increases from the sheltered rachis to the sunlit tips.
        """
        phase = self.uniform(0, tau)
        for j in range(count):
            a = phase+j*2.399963
            h = .985-1.77*(j+self.uniform(0,.74))/count
            v = sqrt(1.-h*h)
            side = np.array([-sin(a),cos(a),0.])
            facing = np.array([cos(a)*v,sin(a)*v,h])
            incline = np.cross(facing,side)
            spread = self.uniform(.4,.68)
            # Midrib with five sprays around it. The muted inner fan fills
            # the negative spaces between fine brighter projections.
            col = tint if self.rng.random()<.73 else self.rng.choice(COLORS)
            top = .94+.38*h+self.uniform(-.12,.15)
            stem = center + radii*(facing*.54-incline*.28)
            root = self.point(stem,facing,col,.42*top)
            last = None
            for k in range(9):
                angle = k*.64 - 2.49 + self.uniform(-.11,.11)
                tangent = sin(angle)*side + cos(angle)*incline
                tip = k%2 == 0
                along = self.uniform(.86,1.20) if tip else self.uniform(.66,.9)
                point = facing*along + tangent*spread*(1. if tip else .57)
                normal = facing + tangent*(.78 if tip else .19) + [0.,0.,.36]
                value = self.uniform(1.22,1.96) if tip else self.uniform(.76,1.06)
                node = self.point(center + radii*point,normal,col,value*top)
                if last is not None:
                    self.faces.append((root,last,node))
                last = node

    def tree(self, index, level):
        # Broad spreading crown, upright pioneer and open, windswept crown.
        # A separate seed for the scaffold keeps the silhouette stable across LODs.
        rng = Random(1043+index)
        radius, base, depth, reach, spread, tip = (
            (3.43, 5.68, 3.69, 1.26, 1.04, .78),
            (2.36, 4.57, 5.98, 1.07, .97, 1.20),
            (3.19, 4.83, 4.82, 1.16, 1.12, .95),
        )[index]
        foot = np.array([0.,0.,-.68])
        fork = np.array([.15,-.12,base*.53])
        top = np.array([.62,-.36,base+depth])
        tone = ('425a35','334e32','566531')[index]
        wood = ('5f503f','6c6150','51483b')[index]
        if level==2:
            self.branch([foot,top],[.25,.11],3,wood)
        else:
            self.branch([foot,fork,top],[.36,.24,.08],6 if level==0 else 3,wood)
        for k in range(14):
            # Separate, interleaved branch tiers rather than a central sphere.
            u = k/13
            a = k*2.39996+rng.uniform(-.27,.27)
            r = radius*sqrt(1.-u)*rng.uniform(.72,1.18)
            end = np.array([cos(a)*r+.62*u, sin(a)*r-.36*u, base+depth*u+rng.uniform(-.69,.57)])
            size = reach*rng.uniform(1.51,2.04)
            radii = size*np.array([spread,spread*rng.uniform(.78,1.08),tip*rng.uniform(.78,1.17)])
            col = tone if rng.random()<.72 else rng.choice(COLORS)
            if level==0:
                start = fork+(top-fork)*(.59*u)
                joint = start*.39 + end*.61 - [0.,0.,.69]
                self.branch([start,joint,end],[.129,.076,.041],3,wood)
                self.lobe(end,radii[0]*.76,radii[2]*.71,col,4)
                self.sprays(end,radii,col,17)
            elif level==1:
                self.lobe(end,radii[0]*1.08,radii[2]*1.04,col,4)
                # Irregular tips above a coarser interior at canopy scale.
                for j in range(5):
                    angle = a+j*2.39996
                    radial = np.array([cos(angle),sin(angle),self.uniform(-.63,.83)])
                    side = np.array([-sin(angle),cos(angle),0.])
                    normal = radial + [0.,0.,.57]
                    root = self.point(end+radial*radii*.28, normal,col,.53)
                    for sign in (-1,1):
                        self.point(end+radii*(radial*.76+sign*side*.51),normal+sign*side*.43,col,self.uniform(.78,1.53))
                    self.point(end+radii*(radial*1.18+[0.,0.,self.uniform(.1,.59)]),normal,col,self.uniform(1.11,1.87))
                    self.faces.extend([(root,root+1,root+3),(root,root+3,root+2)])
            elif k in (0,1,2,4,6,13):
                # Keep the three widest branch tips four-sided. This preserves
                # projected canopy coverage on a flyover at just 48 tris/tree.
                self.lobe(end,radii[0]*1.46,radii[2]*1.31,col,4 if k<=2 else 3)

    def palm(self):
        # Bent trunk, drooping leaflets on a spiral of paired fronds.
        for k in range(4):
            n = np.array([cos(k*pi/2), sin(k*pi/2), 0.])
            self.point(.22*n - [0, 0, .53], n, '664c36', .55)
            self.point(.15*n + [1.14, .22, 9.8], n, '785739', 1.1)
        for k in range(0, 8, 2):
            j = (k+2) % 8
            self.faces.extend([(k, j, j+1), (j+1, k+1, k)])
        for k in range(15):
            a = k * 2.4
            reach = self.uniform(2.35, 4.25)
            side = np.array([-sin(a), cos(a), 0.])
            out = np.array([cos(a), sin(a), 0.])
            n = np.array([cos(a), sin(a), 1.5])
            hub = np.array([1.14,.22,9.73])
            height = .23*k-.42
            apex = hub + out*reach*.52 + [0.,0.,height*.72]
            tone = self.rng.choice(COLORS)
            i = self.point(hub, n, tone, .51)
            self.point(apex+side*.56, n, tone, 1.3)
            self.point(apex-side*.56, n, tone, .96)
            self.point(hub+out*reach+[0,0,height-1.88], n, tone, .75)
            self.faces.extend([(i,i+1,i+2), (i+1,i+2,i+3)])

    def tussock(self, straw):
        palette = ['947a49','a5925b','baac6e'] if straw else ['567039','455927','788442']
        for k in range(32):
            a = k * 2.4
            spread = sqrt(self.rng.random())
            d = np.array([cos(a), sin(a), 0.])
            across = np.array([-sin(a), cos(a), 0.])
            p = d * spread * .61 - [0., 0., .054]
            normal = np.array([*d[:2], .55])
            top = p + [0., 0., self.uniform(.22, .51)] + d * spread * .29
            shade = self.rng.choice(palette)
            width = self.uniform(.019, .048)
            i = self.point(p-across*width, normal, shade, .39)
            self.point(p+across*width, normal, shade, .63)
            self.point(top, normal, shade, 1.51)
            self.faces.append((i, i+1, i+2))

    def write(self, path):
        blob = bytearray(struct.pack("<4sII", b"WFR1", len(self.points), 3*len(self.faces)))
        for index, (p, n, rgb) in enumerate(self.points):
            blob += struct.pack("<3f3b9B", *p[[0,2,1]], *np.rint(n[[0,2,1]]*127).astype(int),
                                87, *np.rint(rgb*255).astype(int), 97, 229, 0, int(index in self.bark), 0)
        for a,b,c in self.faces:
            # WFR1 is right handed, Y up. Match normals after the axis swap.
            tri = [self.points[i] for i in (a,b,c)]
            face = np.cross(tri[1][0]-tri[0][0], tri[2][0]-tri[0][0])
            if np.dot(face, sum(t[1] for t in tri)) > 0:
                b,c = c,b
            blob += struct.pack('<3I',a,b,c)
        path.write_bytes(blob)


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for i in range(3):
        for level, name in enumerate((f"branch_{i}",f"crown_{i}",f"crown_{4+i}")):
            mesh = Mesh(17039+i)
            mesh.tree(i,level)
            mesh.write(OUT/f"{name}.wfr")
    # Terminal almond, with its characteristic flattened tiers.
    mesh = Mesh(17042)
    for k in range(10):
        radius = 2.64 - .17*k
        mesh.lobe([radius*cos(2.4*k),radius*sin(2.4*k),4.18+k*.44],2.33,1.46,COLORS[k%6],5)
    mesh.branch([np.array([0.,0.,-.33]),np.array([.28,-.1,6.9])],[.31,.15],4,'625748')
    mesh.write(OUT/"crown_3.wfr")
    for i in range(2):
        mesh = Mesh(97243+i)
        mesh.tussock(i)
        mesh.write(OUT/f"tussock_{i}.wfr")
    mesh = Mesh(27024)
    mesh.palm()
    mesh.write(OUT/"frond.wfr")
    mesh = Mesh(45456)
    for k in range(5):
        mesh.lobe([1.44*cos(k*2.4), 1.47*sin(k*2.4), 1.47+.27*k],
                  1.93, 2.61, COLORS[k], 5)
    mesh.write(OUT/"shrub.wfr")
