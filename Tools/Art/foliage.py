"""Generate compact, instanced crowns and grass clumps for the departure corridor.

Run python Tools/Art/foliage.py from Watchfloor Native. The full close-up
coconut palms, thickets and terminal almond trees are existing Blender exports
in Art/Models. The close canopy, intermediate and horizon versions of each
broadleaf tree share an identical crown plan, bark colour and branch spacing.
The WFR1 layout matches Art/bake.py. Add --check to verify the existing
exports, dimensions and projected coverage with NumPy and Pillow.
"""
from math import cos, pi, sin, sqrt, tau
from pathlib import Path
from random import Random
import struct

import numpy as np

OUT = Path(__file__).resolve().parents[2] / "Content/Art/Foliage"
COLORS = ["3a593b", "365241", "525f35", "334d35", "4c6238", "2e5040"]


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

    def fit(self, width, depth, apex):
        """Preserve the metre scale of the canopy map at each screen-size cut."""
        xyz = np.array([p for p, _, _ in self.points])
        scale = np.array([width, depth, apex]) / np.r_[np.ptp(xyz[:, :2], axis=0), xyz[:, 2].max()]
        for i, (p, normal, color) in enumerate(self.points):
            n = normal / scale
            self.points[i] = p*scale, n/np.linalg.norm(n), color

    def cluster(self, center, radii, tone, sides, light, phase, belts=2):
        """A dark skirt under a broad upper leaf mass, with a tilted crown.

        Normals bend towards the sky on the cap but turn down under the rim.
        The root and cap offsets prevent the angular diamond profile that is
        especially visible against a horizon at intermediate distances.
        """
        offset = np.array([.23*cos(phase), .23*sin(phase), 0.])
        top = self.point(center + radii*(offset+[0.,0.,1.]),
                         np.array([*offset[:2], 1.]), tone, light*1.29)
        bottom = self.point(center - radii*(offset+[0.,0.,.86]),
                            np.array([0.,0.,-1.]), tone, light*.38)
        rings = []
        for z in ((-.32,.55) if belts==2 else (.21,)):
            ring = []
            for k in range(sides):
                angle = phase + tau*(k+self.uniform(-.13,.13))/sides
                radial = np.array([cos(angle),sin(angle),0.])
                dz = z+self.uniform(-.22,.22)
                local = radial*self.uniform(.84,1.16)+offset*dz+[0.,0.,dz]
                normal = radial+[0.,0.,dz*1.54+.23]
                value = light*self.uniform(.88,1.14)*(.88+.54*dz)
                ring.append(self.point(center+radii*local,normal,tone,value))
            rings.append(ring)
            phase += pi*.61/sides
        a,b = rings[0],rings[-1]
        for k in range(sides):
            self.faces.extend([(bottom,a[k],a[k-1]),(top,b[k-1],b[k])])
            if belts==2:
                self.faces.extend([(a[k-1],a[k],b[k]),(b[k],b[k-1],a[k-1])])

    def sprays(self, center, radii, tint, light, count):
        """Tapered, folded clusters along the growing tips of each branch."""
        phase = self.uniform(0,tau)
        for j in range(count):
            angle = phase+j*2.399963
            h = .96-1.69*(j+self.uniform(0,.75))/count
            tangent = np.array([-sin(angle),cos(angle),0.])
            radial = np.array([cos(angle),sin(angle),0.])
            direction = radial*sqrt(1.-h*h)+[0.,0.,h]
            spread = self.uniform(.22,.42)
            lift = self.uniform(.04,.26)
            tip = direction*self.uniform(1.01,1.21)+[0.,0.,lift]
            mid = tip*.84+[0.,0.,.11]
            normal = direction+[0.,0.,.64]
            col = tint if self.rng.random()<.78 else self.rng.choice(COLORS)
            value = light*(.98+.38*h)*self.uniform(.84,1.15)
            root = self.point(center+radii*(direction*.54),normal,col,.51*value)
            ridge = self.point(center+radii*mid,normal,col,1.14*value)
            for sign in (-1,1):
                side = tangent*sign*spread
                shoulder = mid+side-[0.,0.,self.uniform(.10,.24)]
                point = tip+.45*side-[0.,0.,self.uniform(.04,.22)]
                side_normal = normal+side*1.45
                wing = self.point(center+radii*shoulder,side_normal,col,.88*value)
                leaflet = self.point(center+radii*point,side_normal,col,1.26*value)
                self.faces.extend([(root,wing,ridge),(ridge,wing,leaflet)])
                # A secondary fork creates a broken silhouette at the rim.
                outer = self.point(center+radii*(shoulder*1.12+side*.19),side_normal,col,value)
                self.faces.append((outer,wing,leaflet))

    def tree(self, index, level):
        # Locate branches in horizontal and vertical tiers. Use a separate
        # random stream so their endpoints persist through all three LODs.
        rng = Random(1043+index)
        dims, tone, wood, base, depth, lean, size = (
            ((11.03,11.89,11.90),'425d43','665849',5.32,4.35,(.62,-.37),(2.39,2.18,1.77)),
            ((8.16,7.68,13.),'345343','706454',3.46,7.73,(-.32,.43),(1.91,1.81,2.23)),
            ((11.28,10.01,11.84),'5b683b','524839',4.51,5.25,(1.83,.59),(2.11,2.27,1.81)),
        )[index]
        foot = np.array([0.,0.,-.68])
        fork = np.array([.15,-.12,base*.49])
        top = np.array([*lean,base+depth])
        if level==2:
            self.branch([foot,top],[.24,.11],3,wood)
        elif level==1:
            self.branch([foot,fork,top],[.29,.21,.08],3,wood)
        else:
            # A buttressed base and two forks instead of a straight pole.
            self.branch([foot,foot+[0.,0.,1.13],fork,top],[.48,.27,.23,.08],6,wood)
        # The same three large masses also form the silhouette in the distance.
        groups = (
            ((-1.83,-.23,.42),(1.89,1.03,.60),(.82,-1.91,.76)),
            ((-1.14,.09,.27),(.71,-.29,.47),(-.22,.39,.82)),
            ((-1.96,-.52,.30),(.93,-1.42,.47),(2.06,.85,.77)),
        )[index]
        # These radius multipliers and belt angles match the average
        # projected area of the near crown across eight headings and three
        # camera elevations. Keep the reference footprint after fitting.
        mid_radii,mid_angle = (
            ((.95,1.06,1.07),-1.07),
            ((1.01,1.02,1.07),.13),
            ((1.14,1.06,1.10),-1.32),
        )[index]
        far_radii,far_cap,far_angles = (
            ((2.20,1.23,1.94),.96,(-.77,1.31,-.01)),
            ((1.76,1.19,1.95),.41,(.58,-.80,.38)),
            ((1.71,1.38,2.13),1.01,(.63,.25,.13)),
        )[index]
        for k, (x,y,z) in enumerate(groups):
            center = np.array([x,y,base+z*depth])
            angle = 1.61*k+index*1.27
            if level==2:
                radii = np.array(size)*far_radii
                if k==2:
                    radii *= [.98,.98,far_cap]
                self.cluster(center,radii,tone,4 if k<2 else 5,.92+.14*z,angle+far_angles[k],
                             2 if k<2 else 1)
                continue
            start = fork+(top-fork)*(.29*z)
            elbow = start*.4+center*.6-[0.,0.,.92]
            if level==0:
                self.branch([start,elbow,center],[.19,.11,.063],4,wood)
            else:
                self.branch([start,center],[.143,.07],3,wood)
            for j in range(4):
                a = angle + j*2.39996 + rng.uniform(-.28,.28)
                radial = np.array([cos(a),sin(a),0.])
                reach = (1.85,1.32,1.61)[index]*rng.uniform(.82,1.19)
                elevation = (-1.37,-.48,.44,1.24)[j]*rng.uniform(.74,1.18)
                end = center + radial*reach + [0.,0.,elevation]
                radii = np.array(size)*[rng.uniform(.85,1.12),rng.uniform(.82,1.17),rng.uniform(.79,1.11)]
                col = tone if rng.random()<.68 else rng.choice(COLORS)
                light = (.76+.31*z+.089*elevation)*rng.uniform(.91,1.11)
                if level==0:
                    self.branch([elbow,end],[.074,.028],3,wood)
                    self.cluster(end,radii*.85,col,6,light*.79,a)
                    self.sprays(end,radii,col,light,24)
                else:
                    self.cluster(end,radii*mid_radii,col,5,light,a+mid_angle)
        self.fit(*dims)

    def palm(self):
        # An arched silhouette with a ring of older drooping leaves and
        # shorter, upright spears. Keep the proxy attached to the stem.
        foot = np.array([0.,0.,-.19])
        hub = np.array([.86,.15,9.67])
        self.branch([foot,np.array([.62,-.18,4.79]),hub],[.21,.16,.13],3,'765e45')
        for k in range(16):
            a = k*2.4+self.uniform(-.17,.17)
            t = k/15
            reach = 1.36+2.69*sin(.34+2.72*t)
            side = np.array([-sin(a),cos(a),0.])
            out = np.array([cos(a),sin(a),0.])
            n = out*.41+[0.,0.,1.]
            apex = hub+out*reach*.56+[0.,0.,.03+2.11*t]
            down = 2.58-4.98*t
            tip = hub+out*reach-[0.,0.,down]
            tone = '75603c' if k==0 else self.rng.choice(COLORS)
            i = self.point(hub, n, tone, .68)
            self.point(apex, n, tone, 1.41)
            self.point(tip, n+out, tone, .89)
            for sign in (-1,1):
                self.point(apex+side*(sign*.51)-[0.,0.,.32],n+side*sign,tone,1.11)
                edge = i+3 if sign<0 else i+4
                self.faces.extend([(i,edge,i+1),(i+1,edge,i+2)])
        self.fit(7.96,7.96,12.12)

    def tussock(self, straw):
        # Four shoots per root fan. Keep one bent leaf for the silhouette
        # and three narrow, tapering leaves at different stages of growth.
        # Fourteen fans still use just 84 triangles per visible instance.
        green = ['747d48','6a783e','828952','777d53']
        dry = ['957c55','ad956a','b19b75','908151']
        for k in range(14):
            a = k*2.39996 + self.uniform(-.24,.24)
            spread = sqrt(self.rng.random())
            fan = np.array([cos(a), sin(a), 0.])
            root = fan*spread*.70 - [0.,0.,.025]
            height = self.uniform(.135,.26)*(1.2-.32*spread)
            for blade in range(4):
                direction = a + self.uniform(-.41,.41) + (blade-1.35)*1.48
                d = np.array([cos(direction),sin(direction),0.])
                across = np.array([-d[1],d[0],0.])
                p = root + d*self.uniform(.017,.119)
                # Outer leaves lean away from the centre. Vary the fold
                # independently of the root so successive tufts overlap.
                lean = d*self.uniform(.026,.114) + fan*(spread*self.uniform(.02,.09))
                h = height*(1. if not blade else self.uniform(.55,1.12))
                top = p+[0.,0.,h]+lean
                normal = -.22*d+[0.,0.,1.]
                shade = self.rng.choice(dry if (self.rng.random()<(.88 if straw else .09)) else green)
                width = self.uniform(.004,.0085)
                i = self.point(p-across*width,normal,shade,.43)
                self.point(p+across*width,normal+d*.20,shade,.62)
                if blade:
                    self.point(top,normal+d*.57,shade,1.14)
                    self.faces.append((i,i+1,i+2))
                else:
                    bend = p+[0.,0.,h*.55]+lean*.24
                    self.point(bend-across*.59*width,normal+d*.26,shade,.84)
                    self.point(bend+across*.59*width,normal+d*.39,shade,.93)
                    self.point(top,normal+d*.74,shade,1.18)
                    self.faces.extend([(i,i+1,i+2),(i+2,i+1,i+3),(i+2,i+3,i+4)])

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


def build(output):
    output.mkdir(parents=True, exist_ok=True)
    for i in range(3):
        for level, name in enumerate((f"branch_{i}",f"crown_{i}",f"crown_{4+i}")):
            mesh = Mesh(17039+i)
            mesh.tree(i,level)
            mesh.write(output/f"{name}.wfr")
    # Terminal almond, with its characteristic flattened tiers.
    mesh = Mesh(17042)
    for k in range(10):
        radius = 2.64 - .17*k
        center = np.array([radius*cos(2.4*k),radius*sin(2.4*k),4.18+k*.44])
        mesh.cluster(center,np.array([2.33,2.21,1.24]),COLORS[k%6],5,1.09+.027*k,2.4*k)
    mesh.branch([np.array([0.,0.,-.33]),np.array([.28,-.1,6.9])],[.31,.15],4,'625748')
    mesh.fit(8.38,8.87,9.65)
    mesh.write(output/"crown_3.wfr")
    for i in range(2):
        mesh = Mesh(97243+i)
        mesh.tussock(i)
        mesh.write(output/f"tussock_{i}.wfr")
    mesh = Mesh(27024)
    mesh.palm()
    mesh.write(output/"frond.wfr")
    mesh = Mesh(45456)
    for k in range(5):
        center = np.array([1.44*cos(k*2.4), 1.47*sin(k*2.4), 1.49+.31*k])
        scale = np.array([1.91,1.87,2.58])
        mesh.cluster(center,scale*.88,COLORS[k],4,.84+.037*k,2.4*k)
        # Break the skyline of the low thicket with tapered leaf shoots.
        for offset in (-.78,.25,1.04):
            a = k*2.4+offset
            radial = np.array([cos(a),sin(a),mesh.uniform(.05,.73)])
            tangent = np.array([-sin(a),cos(a),0.])
            mid = center + scale*radial*.89
            tip = mid+scale*(radial*.32+[0.,0.,.19])
            norm = radial+[0.,0.,.57]
            n = mesh.point(center+scale*radial*.51,norm,COLORS[k],.79)
            mesh.point(mid-tangent*.61,norm-tangent*.35,COLORS[k],1.15)
            mesh.point(mid+tangent*.54,norm+tangent*.38,COLORS[k],1.01)
            mesh.point(tip,norm,COLORS[k],1.24)
            mesh.faces.extend([(n,n+1,n+3),(n,n+3,n+2)])
    mesh.fit(6.,6.,5.70)
    mesh.write(output/"shrub.wfr")


def silhouette(path, apex):
    """Project unmasked 3D triangles at 24 angles for the LOD comparison."""
    from PIL import Image, ImageDraw
    from math import radians
    from itertools import product
    blob = path.read_bytes()
    _,n,_ = struct.unpack_from('<4sII',blob)
    positions = np.ndarray((n,3),'<f4',blob,12,(24,4))[:,[0,2,1]]
    np.testing.assert_allclose(positions[:,2].max(),apex,atol=.001)
    assert positions[:,2].min()<0, path
    triangles = np.frombuffer(blob,'<u4',offset=12+n*24).reshape(-1,3)
    masks = []
    for azimuth, elevation in product(range(0,180,30),(5,22,45,86)):
        a,b = radians(azimuth),radians(elevation)
        axes = np.array([[-sin(a),cos(a),0.],
                         [cos(a)*sin(b),sin(a)*sin(b),-cos(b)]])
        screen = (positions-[0.,0.,6.])@axes.T*5.8+48
        mask = Image.new('1',(96,96))
        draw = ImageDraw.Draw(mask)
        for tri in screen[triangles]:
            draw.polygon(tri.flatten().tolist(),1)
        masks.append(np.asarray(mask))
    return np.array(masks)


def verify():
    from check import inspect
    from tempfile import TemporaryDirectory
    files = {p.stem:p for p in OUT.glob('*.wfr')}
    with TemporaryDirectory() as tmp:
        build(Path(tmp))
        assert {p.stem for p in Path(tmp).glob('*.wfr')}==files.keys()
        for path in files.values():
            assert path.read_bytes()==(Path(tmp)/path.name).read_bytes(),path
    cost = {k:inspect(v) for k,v in files.items()}
    for i,apex in enumerate((11.90,13.,11.84)):
        names = (f'branch_{i}',f'crown_{i}',f'crown_{i+4}')
        masks = [silhouette(files[name],apex) for name in names]
        for name,budget in zip(names,(2208,280,48)):
            assert cost[name]<=budget,(name,cost[name])
        for name,a,b in zip(names[1:],masks,masks[1:]):
            ratio = (b.sum(axis=(1,2))/a.sum(axis=(1,2))).mean()
            overlap = ((a&b).sum(axis=(1,2))/(a|b).sum(axis=(1,2))).mean()
            assert .92<ratio<1.08 and overlap>.74,(name,ratio,overlap)
            print(f'{name} mean area ratio {ratio:.3f}, overlap {overlap:.3f}')
    print(f'Verified {len(files)} instanced meshes, {sum(cost.values()):,} triangles.')


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Compare existing meshes with a temporary bake')
    if parser.parse_args().check:
        verify()
    else:
        build(OUT)
