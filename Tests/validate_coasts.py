"""Offline coastal data checks. Run in the Tools/Geography NumPy/Pillow/SciPy environment.

The malformed-stream fixtures exercise this independent decoder. They do
not execute Unreal, write modified assets or replace the in-engine checks.
"""
from pathlib import Path
from xml.etree import ElementTree as ET
import json
import math
import re
import struct
import sys
import zlib

import numpy as np
from scipy.spatial import cKDTree

ROOT = next(p for p in Path(__file__).resolve().parents if (p / 'Watchfloor.uproject').is_file())
ART = ROOT / 'Content/Art/Localities'
SOURCE = ROOT / 'Source/Watchfloor'
sys.path.insert(0, str(ROOT / 'Tools/Geography'))
from locations import PLACES, inside
from compare import coast_views

STEM = np.dtype([('x', '<i2'), ('y', '<i2'), ('h', 'u1'), ('species', 'u1')])
HARBORS = {
    'yulin': ((-576, -1472, 2304, 1728), (1331, 159, 152, 130)),
    'yulin-west': ((-480, -896, 1600, 2048), (840, 132, 128, 136)),
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def inflate(data, expected):
    """Do not accept truncated blocks, trailing bytes or a different unpacked length."""
    state = zlib.decompressobj()
    try:
        raw = state.decompress(data, expected + 1)
    except zlib.error as e:
        raise ValueError('corrupt zlib payload') from e
    require(state.eof and not state.unused_data and len(raw) == expected, 'invalid stream size')
    return raw


def grid(name):
    data = (ART / (name + '.wft')).read_bytes()
    header = struct.unpack_from('<4sHHiii', data)
    expected = {
        'batanes': (582, 667, -6500, -5800, 27), 'subi': (509, 351, -1200, -1200, 12),
        'yulin': (451, 441, -4600, -3400, 20), 'yulin-west': (601, 553, -3500, -3000, 12)
    }
    require(header == (b'WFL1', *expected[name]), 'unexpected WFT frame ' + name)
    _, nx, ny, left, top, step = header
    raw = inflate(data[20:], 5*nx*ny)
    level = np.ndarray((ny, nx), '<i2', raw, strides=(nx*5, 5))*.25 - 2.
    xs, ys = left+step*np.arange(nx), top+step*np.arange(ny)

    def sample(xy, dry=False):
        # CoastGrid indexes both halves of a cell on the NW-SE diagonal.
        u, v = np.moveaxis((xy - [left, top]) / step, -1, 0)
        i, j = np.floor(u).astype(int), np.floor(v).astype(int)
        require(np.all((i>=1)&(i<nx-2)&(j>=1)&(j<ny-2)), 'object outside WFT')
        if dry:
            for b in (-1, 0, 1, 2):
                for a in (-1, 0, 1, 2):
                    require((level[j+b, i+a] > -2.).all(), 'touches the shoreline filter')
        a, b = u-i, v-j
        nw, ne, sw, se = level[j,i], level[j,i+1], level[j+1,i], level[j+1,i+1]
        heights = (nw*(1.-np.maximum(a,b)) + ne*np.maximum(a-b,0.) +
                   sw*np.maximum(b-a,0.) + se*np.minimum(a,b))
        slope = np.hypot(np.where(a>b, ne-nw, se-sw), np.where(a>b, se-ne, sw-nw))/step
        return heights, slope

    return sample, level, xs, ys


def parse_basco(data):
    require(len(data) > 20, 'short WFB1 header')
    tag, nr, nv, ni, nt = struct.unpack_from('<4sIIII', data)
    require(tag == b'WFB1' and 0 < nr <= 4096 and 0 < nv <= 120000 and
            0 < ni <= 360000 and not ni%3 and 0 < nt <= 120000, 'WFB1 header')
    raw = inflate(data[20:], 24*nr + 12*nv + 4*ni + 6*nt + 582*667)
    lots = np.frombuffer(raw, '<f4', nr*6).reshape(-1,6).astype(float)
    vertices = np.frombuffer(raw, '<f4', nv*3, nr*24).reshape(-1,3).astype(float)
    faces = np.frombuffer(raw, '<u4', ni, nr*24 + nv*12).reshape(-1,3)
    stems = np.frombuffer(raw, STEM, nt, nr*24 + nv*12 + ni*4)
    mask = np.frombuffer(raw, 'u1', offset=len(raw)-582*667).reshape(667,582)
    require(np.isfinite(lots).all() and np.isfinite(vertices).all(), 'nonfinite geometry')
    require((np.abs(lots[:,0]) < 5000.).all() and
            ((lots[:,1]>-3800.) & (lots[:,1]<11500.)).all() and
            (lots[:,2:4] > 2.).all() and (lots[:,2:4] < [80.,50.]).all() and
            (np.abs(lots[:,4]) <= 180).all() and np.all((lots[:,5]>=0)&(lots[:,5]<12)), 'lot bounds')
    require((np.abs(vertices[:,0]) < 5700.).all() and
            ((vertices[:,1]>-3900.) & (vertices[:,1]<11600.)).all() and
            np.isin(vertices[:,2], np.arange(7)).all(), 'bad pavement code or position')
    require(faces.max() < nv, 'bad vertex index')
    require((stems['species']<4).all() and (stems['h']>=12).all() and
            (stems['h']<=180).all() and mask.max() <= 3, 'vegetation or cover code')
    return lots, vertices, faces, stems, mask


def positions(stems):
    return np.column_stack((stems['x'], stems['y'])) * .25


def neighbors(a, b, radius):
    pairs = cKDTree(a).sparse_distance_matrix(cKDTree(b), radius, output_type='ndarray')
    return pairs['i'], pairs['j']


def check_basco(data):
    lots, vertices, faces, stems, mask = parse_basco(data)
    require((len(lots),len(vertices),len(faces),len(stems)) == (3018,51897,43192,50019), 'Basco counts')
    np.testing.assert_array_equal(np.bincount(mask.ravel()), [338113,16524,33080,477])
    np.testing.assert_array_equal(np.bincount(stems['species']), [12454,1585,18962,17018])
    # Detect a missing southern vector tile, a flipped island axis, or
    # vegetation baked across the full apron during a geography refresh.
    np.testing.assert_array_equal(np.histogram(lots[:,1],[-4000,-1620,2400,5400,9800,11500])[0],
                                  [35,2084,251,417,231])
    require((lots[:,0]<-2800.).sum()==231, 'western coastal lot coverage')
    sample, level, _, _ = grid('batanes')
    require((level[mask != 0] > 0.).all(), 'cover outside dry DEM')
    height = sample(vertices[:,:2], dry=True)[0]
    tri = vertices[faces,:2]
    a,b,c = tri.transpose(1,0,2)
    area = .5*((b[:,1]-a[:,1])*(c[:,0]-a[:,0])-(b[:,0]-a[:,0])*(c[:,1]-a[:,1]))
    require((area > 0.).all(), 'reversed or degenerate pavement triangle')
    styles = vertices[faces,2]
    require((styles == styles[:,:1]).all(), 'mixed pavement codes')
    np.testing.assert_array_equal(np.bincount(styles[:,0].astype(int)), [5294,29102,7458,356,776,42,164])
    for weights in ([1/3]*3, [0,.5,.5], [.5,0,.5], [.5,.5,0]):
        centre = np.einsum('ijk,j->ik',tri,weights)
        np.testing.assert_allclose(height[faces]@weights, sample(centre)[0], rtol=0., atol=.001)

    outlying = tri.mean(axis=1)[:,1] > 5400.
    require(area[outlying & (styles[:,0]<2)].sum()>130000., 'missing southern roads')
    require(area[outlying & (styles[:,0]==2)].sum()>18000., 'missing southern streams')
    require(not (outlying & (styles[:,0]>=3)).any(), 'pavement outside Basco')

    # Runway registration is independent of the airport centre and map zoom.
    threshold = np.array([1704., -30.])
    axis = np.array([2715., -733.]) - threshold
    length = np.linalg.norm(axis)
    axis /= length
    across = np.array([-axis[1], axis[0]])
    runway = styles[:,0] == 3
    strip = tri[runway].reshape(-1,2) - threshold
    np.testing.assert_allclose([min(strip@axis),max(strip@axis),min(strip@across),max(strip@across)],
                               [0.,length,-14.5,14.5], rtol=0., atol=.001)
    require(abs(area[runway].sum()-length*29.) < .1, 'runway coverage')
    centres = lots[:,:2]
    yaw = np.radians(lots[:,4])
    u = np.column_stack([np.cos(yaw),np.sin(yaw)])
    v = np.column_stack([-u[:,1],u[:,0]])
    along, side = .5*lots[:,2:3]*u, .5*lots[:,3:4]*v
    corners = np.stack([centres + i*along + j*side for i in (-1,0,1) for j in (-1,0,1)], axis=1)
    foot = sample(corners, dry=True)[0]
    require(foot.min()>=2.6 and np.ptp(foot,axis=1).max()<=3.9, 'unsupported roof lot')
    radius = np.linalg.norm(lots[:,2:4],axis=1).max()*.5
    i,j = cKDTree(centres).query_pairs(2*radius,output_type='ndarray').T
    separate = np.zeros(len(i),bool)
    for w in (u[i],u[j],v[i],v[j]):
        gap = np.abs(((centres[i]-centres[j])*w).sum(axis=1))
        ext = sum(np.abs((p*w).sum(axis=1)) for p in (along[i],side[i],along[j],side[j]))
        separate |= gap > ext
    require(separate.all(), 'overlapping roof lots')

    trees = positions(stems)
    require(sample(trees, dry=True)[0].min()>4., 'tree below graded land')
    require(not cKDTree(trees).query_pairs(3.4), 'duplicate stems')
    for p in (corners.reshape(-1,2), trees):
        q = p-threshold
        visible = (q@axis>0.) & (q@axis<length)
        require(np.abs(q[visible]@across).min()>63., 'runway exclusion')
    i,j = neighbors(trees,centres,radius+.01)
    offset = trees[i] - centres[j]
    require(np.all((np.abs((offset*u[j]).sum(axis=1)) > lots[j,2]*.5) |
                   (np.abs((offset*v[j]).sum(axis=1)) > lots[j,3]*.5)), 'tree intersects a roof')
    paved = tri[styles[:,0] != 2]  # Drainage can have riparian brush.
    centre = paved.mean(axis=1)
    radius = np.linalg.norm(paved-centre[:,None,:],axis=2).max()
    i,j = neighbors(trees,centre,radius+.01)
    edges = np.roll(paved[j],-1,axis=1)-paved[j]
    offsets = trees[i,None,:]-paved[j]
    cross = offsets[:,:,0]*edges[:,:,1]-offsets[:,:,1]*edges[:,:,0]
    require(not (cross>=0.).all(axis=1).any(), 'stem on road or apron')
    print(f'Basco: {len(lots):,} lots, {len(trees):,} plants, {len(faces):,} terrain triangles.')

def parse_woods(name, data):
    require(len(data)>20, 'short WFH1 header')
    tag, left, top, nx, ny, count = struct.unpack_from('<4siiHHI', data)
    require(tag == b'WFH1' and (left,top,nx,ny) == HARBORS[name][0] and
            0 < count <= 15000, 'wrong basin frame')
    body = inflate(data[20:], 6*count+nx*ny)
    stems = np.frombuffer(body, STEM, count)
    xy = positions(stems)-[left,top]
    require((xy>=0.).all() and (xy<[nx,ny]).all(), 'stem outside light map')
    require((stems['species']<4).all() and (stems['h']>=12).all() and (stems['h']<=155).all(),
            'invalid WFH1 species or height')
    shade = np.frombuffer(body,'u1',offset=6*count).reshape(ny,nx)
    return stems, shade


def check_woods(name, data):
    stems, shade = parse_woods(name,data)
    frame, species = HARBORS[name]
    np.testing.assert_array_equal(np.bincount(stems['species']),species)
    xy = positions(stems)
    a,b = np.floor(xy-frame[:2]).astype(int).T
    require(shade.min()>=156 and shade.max()==255 and shade[b,a].max()<=218, 'shade registration')
    height, slope = grid(name)[0](xy,dry=True)
    require(height.min()>=-.01 and slope.max()<1.35, 'unstable bank placement')
    require(slope[stems['species']>0].max()<=.58, 'tree on steep bank')
    require(not cKDTree(xy).query_pairs(2.69), 'crowded stem pair')
    # Independently compare with the actual ODbL vectors, including endpoints.
    encoded = (ART / (name+'.wfv')).read_bytes()
    tag, houses, roads = struct.unpack_from('<4sii',encoded)
    require(tag==b'WFV1' and houses<=2150 and roads<=5600, 'road header')
    body = inflate(encoded[12:],houses*24+roads*20)
    buildings = np.frombuffer(body,'<f4',houses*6).reshape(-1,6).astype(float)
    segments = np.frombuffer(body,'<f4',offset=houses*24).reshape(-1,5).astype(float)
    for x,y,length,width,yaw,_ in buildings:
        angle = math.radians(yaw)
        s,c = math.sin(angle),math.cos(angle)
        gaps = abs((xy-[x,y])@np.array([[c,-s],[s,c]]))-[.5*length,.5*width]
        require((gaps.max(axis=1)>5.).all(), 'stem in building buffer')
    for x,y,u,v,width in segments:
        p, axis = xy-[x,y], np.array([u-x,v-y])
        t = np.clip((p@axis)/max(axis@axis,1.e-12),0.,1.)
        require(np.linalg.norm(p-t[:,None]*axis,axis=1).min()>.5*width+3., 'stem in road buffer')
    # Verify the camera translation cancels in the terrain and shade coordinates.
    for delta in ([(0.,0.)] if name=='yulin-west' else [(0.,0.),(50.,289.),(90.,-971.)]):
        uv = (xy+delta-(np.array(frame[:2])+delta))/frame[2:]
        np.testing.assert_allclose(uv,(xy-frame[:2])/frame[2:],rtol=0,atol=1.e-12)
    print(f'{name}: {len(xy):,} stems clear of {roads} roads and {houses} footprints.')


def check_cameras():
    header = SOURCE / 'World/ReviewCoasts.h'
    text = header.read_text()
    rows = re.findall(r'\{\s*TEXT\("([^"]+)"\)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\}',text)
    labels = ['Fiery Cross','Yulin','Scarborough','Subi Reef','Batanes','Yalong Bay']
    require([p[0] for p in rows]==labels, 'coastal station ordering')
    plans = np.asarray([p[1:] for p in rows],dtype=float)
    tree = ET.parse(ROOT / 'Review/CoastalViews.kml')
    marks = tree.findall('.//{*}Placemark')
    bookmarks = list(coast_views())
    require(len(marks)==len(bookmarks)==len(plans)==6, 'bookmark count')
    origins = [(lon,lat,deg) for _,lon,lat,deg,*_ in PLACES]
    # The centre of the Yalong grid is offset from its named map point.
    origins.append((109.694-440./(111195*math.cos(math.radians(18.203))),
                    18.203+1318./111195,90.))
    order = re.search(r'Names\[\]\s*=\s*\{([^}]+)\}', (SOURCE/'Localities/CoastGrid.cpp').read_text())
    require(re.findall(r'TEXT\("([^"]+)"\)', order[1])==[p[0] for p in PLACES]+['yulin-west'],
            'coast tile order differs from bookmarks')
    sites = (SOURCE/'Sites.cpp').read_text()
    axes = re.search(r'\bAxes\[\]\s*=\s*\{([^}]+)\}', sites)
    np.testing.assert_allclose([float(x) for x in axes[1].split(',')], [r[2] for r in origins], atol=1.e-6, rtol=0.)
    for (x,y,span),mark,bookmark,(lon,lat,deg) in zip(plans,marks,bookmarks,origins):
        look = mark.find('{*}LookAt')
        name,ref_lon,ref_lat,datum,width = bookmark
        require(mark.findtext('{*}name')==name and width==span, 'changed span or station')
        require(look.findtext('{*}altitudeMode')=='absolute', 'KML altitude mode')
        a,b,h,yaw,tilt,r = [float(look.findtext('{*}'+k)) for k in
                             ('longitude','latitude','altitude','heading','tilt','range')]
        require((h,yaw,tilt)==(datum,0.,0.) and r==round(span/(2*math.tan(math.pi/6))),
                'north-up view or range mismatch')
        pin = list(map(float,mark.findtext('{*}Point/{*}coordinates').split(',')))
        np.testing.assert_allclose(pin,[a,b,0.],rtol=0.,atol=1.e-7)
        np.testing.assert_allclose([a,b],[ref_lon,ref_lat],rtol=0.,atol=5.1e-7)
        s,c = math.sin(math.radians(deg)),math.cos(math.radians(deg))
        east = (a-lon)*111195*math.cos(math.radians(lat))
        north = (b-lat)*111195
        # Six decimal places in KML plus a small cosine correction at Yalong.
        np.testing.assert_allclose([east*s+north*c,east*c-north*s],[x,y],rtol=0.,atol=.11)
    print('All six coastal camera centres, headings, labels and map spans agree with the KML.')
    return plans[3]


def check_subi(plan):
    _,z,x,y = grid('subi')
    mask = z>-2.
    require(mask.sum()==30045 and not (mask[[0,-1]].any() or mask[:,[0,-1]].any()), 'Subi registration')
    cx,cy,width = plan
    heading = math.radians(PLACES[3][3])
    s,c = math.sin(heading),math.cos(heading)
    u,v = np.meshgrid(x-cx,y-cy)
    require(np.max(np.maximum(abs(s*u+c*v),abs(c*u-s*v))[mask])<width*.5, 'Subi clipped at review centre')
    geo = ROOT/'Saved/GeoInputs/watchfloor/web/assets/geo/areas/subi.json'
    if not geo.is_file():
        print('Subi dry count and extent passed. Optional local coastline source absent.')
        return
    layer = json.loads(geo.read_text())
    coasts = [f for f in layer['features'] if f['k']=='coast']
    _, lon,lat,*_ = PLACES[3]
    def project(f):
        ll = np.asarray(f['p']).reshape(-1,2)*1.e-6 + layer['origin']
        en = (ll-[lon,lat])*[111195*math.cos(math.radians(lat)),111195.]
        return en @ np.array([[s,c],[c,-s]])
    rings = sorted(coasts,key=lambda f:-len(f['p']))
    require(np.array_equal(inside(x,y,project(rings[0])),mask), 'Subi shoreline mismatch')
    # The game deliberately samples only the main island ring.
    others = [int(inside(x,y,project(f)).sum()) for f in rings[1:]]
    print(f'Subi: all {mask.sum():,} dry nodes agree with the main ring. Other rings span {others} nodes.')

def malformed(basco, west, east):
    """Check decoder boundaries with in-memory copies of valid assets."""
    count = 0

    def reject(read, d, label):
        nonlocal count
        try:
            read(d)
        except ValueError:
            count += 1
            return
        raise AssertionError('accepted '+label)

    def change(d, offset, fmt, value):
        patched = bytearray(d)
        struct.pack_into(fmt,patched,offset,value)
        return bytes(patched)

    def payload(d, offset, fmt, value):
        raw = change(zlib.decompress(d[20:]),offset,fmt,value)
        return d[:20]+zlib.compress(raw,1)

    def woods(d):
        return parse_woods('yulin-west',d)

    for decode, valid in ((parse_basco,basco),(woods,west)):
        reject(decode,valid[:19],'truncated header')
        reject(decode,b'BAD!'+valid[4:],'bad magic')
        reject(decode,valid[:-1],'incomplete stream')
        reject(decode,valid+b'!','trailing bytes')
        reject(decode,change(valid,16,'<I',2**32-1),'excessive plants')
        reject(decode,valid[:20]+zlib.compress(b'1234'),'short decompressed payload')
    for pos, value in ((4,4097),(8,120001),(12,2),(12,360003)):
        reject(parse_basco,change(basco,pos,'<I',value),'invalid count')
    _,lots,points,indices,_ = struct.unpack_from('<4sIIII',basco)
    first = 24*lots
    faces = first+12*points
    stems = faces+indices*4
    for offset,fmt,value in ((0,'<f',float('nan')),(12,'<f',-1.),(first,'<f',float('inf')),
                             (4,'<f',11500.),(4,'<f',-3800.),(first+4,'<f',11600.),
                             (first+4,'<f',-3900.),(first+8,'<f',.25),(faces,'<I',points),(stems+5,'B',4),(-1,'B',5)):
        reject(parse_basco,payload(basco,offset,fmt,value),'bad Basco record')
    reject(woods,east,'wrong basin')
    reject(woods,change(west,4,'<i',0),'wrong origin')
    for offset,fmt,value in ((0,'<h',32767),(4,'B',0),(5,'B',4)):
        reject(woods,payload(west,offset,fmt,value),'bad Hainan record')
    print(f'Independent decoders rejected {count} malformed fixtures.')


def main():
    basco = (ART/'basco.wfb').read_bytes()
    east = (ART/'yulin.wfh').read_bytes()
    west = (ART/'yulin-west.wfh').read_bytes()
    check_subi(check_cameras())
    check_basco(basco)
    check_woods('yulin',east)
    check_woods('yulin-west',west)
    malformed(basco,west,east)


if __name__=='__main__':
    main()
