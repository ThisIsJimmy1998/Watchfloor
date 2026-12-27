"""Check the actual map controls, satellite projection, coverage and private saves."""
import argparse
import json
from pathlib import Path
import numpy as np
from PIL import Image

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('run',type=Path)
parser.add_argument('--uhd',action='store_true')
args=parser.parse_args()
if not __debug__:raise SystemExit('Assertions must be enabled')
run=args.run
assert not (run/'Failure.txt').exists()
slot=run/(run/'Current.txt').read_text().strip()
assert slot.parent==run and set(run.glob('*/Watch.txt'))=={slot/'Watch.txt'}
assert not list(slot.glob('Frame-*'))
before=json.loads((run/'Before.txt').read_text())
after=json.loads((slot/'Watch.txt').read_text())
assert before['time']==after['time']==after['high']==15210
assert before['record']==after['record'] and after['seed']==42
log=after['record']
assert not log['shots'] and not log['reports'] and len(log['orders'])==1
[challenge]=log['intercepts']
assert (challenge['t'],challenge['asset'],challenge['patrol'])==(15210,'MQ9-3','QRA-LS')
assert not challenge.get('choice')
# Keys go through the standard controller, never the OS. Two isolated
# snapshots reflect the Ctrl and Command shortcuts on desk and feed.
assert not list(run.rglob('Frame-*')) and not list(run.rglob('Screen-*.png'))
entries=list((run/'Saves').glob('*/Shelf.json'))
assert len(entries)==2
tabs=[]
for path in entries:
    meta=json.loads(path.read_text())
    kept=json.loads((path.parent/'Watch.txt').read_text())
    assert meta['quick'] and meta['name'] and kept['record']==after['record']
    assert kept['time']==15210 and kept['high']==15210
    view=meta['view']
    assert view['projection']==1 and not view['panel'] and not view['following']
    assert view['lat']==18 and view['lon']==115 and view['zoom']==1
    assert len(view['options'])==7 and all(view['options'].values())
    tabs.append(view['tab'])
assert len(set(tabs))==2
replay=run/'Playback'
[history]=list((replay/'Saves').glob('*/Watch.txt'))
held=json.loads(history.read_text())
view=json.loads((history.parent/'Shelf.json').read_text())['view']
assert view['projection']==0 and view['panel'] and not view['following']
assert view['rate']==5 and view['lat']==13 and view['lon']==125 and abs(view['zoom']-1.3)<.001
assert view['options']==dict(labels=False,orbits=False,trails=False,coverage=False,
                             weather=True,threats=True,counterspace=True)
name=(replay/'Current.txt').read_text().strip()
complete=json.loads((replay/name/'Watch.txt').read_text())
assert held['time']==15200 and held['high']==15479
assert held['record']==complete['record']
assert complete['time']==complete['high']==86400
assert complete['hold']==held['hold']=={'passes':'p1','events':False}
[call]=complete['record']['intercepts']
assert (call['t'],call['responded'],call['lossAt'],call['choice'])==(15210,15255,15480,'proceed')
assert len(complete['record']['orders'])==1
assert not list(replay.rglob('*.png')) and not (replay/'Failure.txt').exists()

rows={}
scores={}
size=(3840,2160) if args.uhd else (1600,900)
assert {p.name for p in run.rglob('*.png')}=={f'QA-{n:02}.png' for n in range(1,43)}
assert len(list(run.rglob('*.png')))==42
assert len(list(run.glob('QA-*.json')))==42
# The first 28 steps cover presets, follow, the sensor selector and save
# shortcuts. The 14 extra steps cover clean export and layer interactions.
masks=[127,123,123,127,127,126,124,116,84,68,4,0,127]
for n in range(1,43):
    row=rows[n]=json.loads((run/f'QA-{n:02}.json').read_text())
    assert row['step']==n and row['slot']==slot.name
    assert row['t']==(14760 if n<=2 else 14785 if n<=9 else 15210 if n<30 else 14600 if n<32 else 14630)
    assert row['high']==(row['t'] if n<30 else 15210)
    assert row['score']==scores.setdefault(row['t'],row['score'])
    assert row['asset']==('LEGION-6' if n<=9 or n>=30 else 'MQ9-3' if n<15 else 'MQ9-1')
    assert row['follow']==(n in (2,3,7,8,9,11,12,13,14))
    assert row['sensor']==(n in (8,12,13,26,27))
    if row['sensor'] and n<26:
        assert row['free']==(n==12) and row['capture']==(n!=12)
    if row['follow']:
        assert row['distance']<1 and abs(row['aim']-row['alt'])<.001,(n,row['distance'])
    assert row['hidden']==(n==21) and row['expanded']==(n in (16,18,41))
    assert row['export']==(n==29)
    assert row['snapshots']==(0 if n<23 else 1 if n<27 else 2)
    assert row['layers']==(127 if n<30 else masks[n-30])
    view=2 if n==19 or n>=30 else 1 if n>=20 else 3 if 2<=n<=9 or 11<=n<=14 else 0
    assert row['view']==view and row['whole']==(view==1)
    assert abs(row['range']*row['zoom']-[65,382,95,9][view])<.001
    assert abs(row['pitch']-[.64,0,.32,.78][view])<1.e-6
    assert abs(row['heading']-[0,0,-.12,.3][view])<1.e-6
    if view!=3:
        assert (row['lat'],row['lon'])==[(13,125),(18,115),(15,114)][view]
assert abs(rows[2]['lon']-rows[3]['lon'])+abs(rows[2]['lat']-rows[3]['lat'])>.2
assert abs(rows[3]['lon']-rows[7]['lon'])<1e-5 and rows[4]['distance']>2
assert rows[4]['zoom']<rows[5]['zoom'] and abs(rows[4]['zoom']-rows[6]['zoom'])<1e-5

# Independent perspective projection in 1600 by 900 logical pixels. The
# selected orbit follows the moving satellite at altitude. Its coverage
# ring, by contrast, lies on the ground under that spacecraft.
exercise=json.loads((slot/'Exercise.json').read_text())
legion=next(s for s in exercise['satellites'] if s['id']=='LEGION-6')
earth_km=6371.0088
focal=450/np.tan(np.deg2rad(21.5))

def position(sat,t):
    route=sat['route']
    k=np.searchsorted([p['t'] for p in route],t,side='right')
    a,b=route[k-1:k+1]
    f=(t-a['t'])/(b['t']-a['t'])
    def unit(p):
        phi,lam=np.deg2rad([p['lat'],p['lon']])
        return np.array([np.cos(phi)*np.cos(lam),np.cos(phi)*np.sin(lam),np.sin(phi)])
    u,v=unit(a),unit(b)
    arc=np.arccos(np.clip(u@v,-1,1))
    x,y,z=(u*np.sin((1-f)*arc)+v*np.sin(f*arc))/np.sin(arc)
    return np.rad2deg(np.arctan2(z,np.hypot(x,y))),np.rad2deg(np.arctan2(y,x)),a['alt']+(b['alt']-a['alt'])*f

def project(n,lat,lon,alt=0.):
    row=rows[n]
    heading,pitch=row['heading'],row['pitch']
    a,b,p=np.deg2rad(lat),np.deg2rad(lon-row['lon']),np.deg2rad(row['lat'])
    east=np.cos(a)*np.sin(b)
    north=np.cos(p)*np.sin(a)-np.sin(p)*np.cos(a)*np.cos(b)
    up=np.sin(p)*np.sin(a)+np.cos(p)*np.cos(a)*np.cos(b)
    cx,cy=np.cos(heading),np.sin(heading)
    height=100*(1+alt/earth_km)
    local=(east*cy+north*cx)*height
    aim=0 if row['whole'] else 100*(1+row['aim']/earth_km)
    dz=aim-up*height
    depth=row['range']+np.cos(pitch)*dz+np.sin(pitch)*local
    return np.array([800+focal*(cx*east-cy*north)*height/depth,
                     450+focal*(np.sin(pitch)*dz-np.cos(pitch)*local)/depth])

def footprint(n):
    lat,lon,_=position(legion,rows[n]['t'])
    # coverage.js uses the route's reference altitude for access range.
    alt=legion['route'][0]['alt'] or 550
    elev=np.deg2rad(exercise['meta']['rules']['satellite_min_elevation'][legion['sensor']])
    radius=np.arccos(earth_km*np.cos(elev)/(earth_km+alt))-elev
    azi=np.linspace(0,2*np.pi,360,endpoint=False)
    a=np.deg2rad(lat)
    b=np.arcsin(np.sin(a)*np.cos(radius)+np.cos(a)*np.sin(radius)*np.cos(azi))
    c=np.arctan2(np.sin(azi)*np.sin(radius)*np.cos(a),np.cos(radius)-np.sin(a)*np.sin(b))
    return project(n,np.rad2deg(b),lon+np.rad2deg(c),2.)

def sample(mask,xy,radius):
    x,y=np.rint(xy).astype(int)
    assert np.all((x>=radius)&(x<1600-radius)&(y>=radius)&(y<900-radius))
    return np.maximum.reduce([mask[y+dy,x+dx] for dy in range(-radius,radius+1) for dx in range(-radius,radius+1)])

def chart(n):
    with Image.open(run/f'QA-{n:02}.png') as im:
        assert im.size==size,(n,im.size)
        return np.asarray(im.convert('RGB').resize((1600,900),Image.Resampling.BOX),dtype=np.int16)

def cyan(rgb):
    red,green,blue=rgb.transpose(2,0,1)
    return (green>110)&(blue>128)&(blue-red>32)

for n in rows:
    rgb=chart(n)
    if rows[n]['sensor']:
        assert rgb.std()>8,(n,'empty sensor')
        continue
    if n in (21,29):
        assert (rgb[:60].max(axis=2)>140).sum()<20,(n,'header in clean chart')
        continue
    assert (rgb[:60].max(axis=2)>140).sum()>220,(n,'missing map header')
    for top in range(318,493,58):
        stripe=rgb[top+3:top+51,36:94]
        assert (stripe.max(axis=2)>100).sum()>50,(n,top,'preset missing')
    for left,width in ((1023,104),(1378,92),(1478,40),(1526,40)):
        assert (rgb[88:118,left+5:left+width-5].max(axis=2)>100).sum()>22,(n,left,'toolbar')
    if n in (16,18,41):
        for y in range(205,446,40):
            stripe=rgb[y-12:y+12,1255:1490]
            assert (stripe.max(axis=2)>115).sum()>32,(n,y,'layer label')
            right=rgb[y-3:y+4,1531:1537,1].mean()
            left=rgb[y-3:y+4,1515:1521,1].mean()
            assert right-left>35 if n!=41 else left-right>35,(n,y,'switch',left,right)

for n in (2,3,4,5,6,7,9,30,31,32,33):
    row=rows[n]
    expected=position(legion,row['t'])
    assert np.allclose((row['assetLat'],row['assetLon'],row['alt']),expected,atol=1e-5,rtol=0),(n,'ephemeris')
    x,y=np.rint(project(n,*expected)).astype(int)
    rgb=chart(n)
    icon=cyan(rgb[y-13:y+14,x-13:x+14])
    assert icon.sum()>27 and icon.any(axis=0).sum()>=13,(n,'satellite symbol',x,y)
    if n>=30:continue
    # Probe the selected track against independent 30-second samples.
    # The orbit and trail now have different vertex spacing and phase.
    def path(t):return project(n,*position(legion,t))
    points=[path(t) for t in range(14670,14881,30)]
    segments=np.concatenate([np.linspace(a,b,120) for a,b in zip(points,points[1:])])
    trail=cyan(rgb)
    for sign in (1,-1):
        u,v=segments.T
        keep=(u>100)&(u<1190)&(v>165)&(v<677)&(sign*(v-y)>32)
        if keep.sum()<8:continue
        seen=sample(trail,segments[keep].T,3)
        assert seen.mean()>.52,(n,'trajectory',sign,seen.mean())
    nearby=rgb[y-39:y+40,x-94:x+95]
    text=cyan(nearby)
    text[25:54,79:110]=False
    assert text.sum()>68 and (nearby.max(axis=2)<112).sum()>170,(n,'call sign')

# An orbiting platform can rise beyond the surface limb. Use the highest
# compiled orbit plus a margin when checking the clipped paths in open sky.
for n in (20,21,22,29):
    rgb=chart(n)
    y,x=np.ogrid[:900,:1600]
    radius=focal*100/np.sqrt(rows[n]['range']**2-100**2)
    # Use pixel centres, as in FWatchGlobe. The gradient on the unlit
    # limb can be under one pixel wide after the UHD box downsample.
    distance=np.hypot((x+.5)-800,(y+.5)-450)/radius
    # ChartLight::Rim lays the bright scattering shell at R + 0.30.
    # The previous +/-1% band mixed its one-pixel rim with dark sky
    # and satellite tracks that disappear when the chart is hidden.
    shell=focal*100.3/np.sqrt(rows[n]['range']**2-100.3**2)
    ring=np.abs(distance-1)<(shell-radius)/radius
    limb=rgb[ring]
    sky=rgb[(distance>1.15)&(distance<1.22)]
    blue=np.median(sky[:,2])
    assert np.median(limb[:,2])-blue>26,(n,'atmosphere')
    # A single bright patch or a flight path must not stand in for the
    # sunlit limb. Check the same threshold around 30-degree sectors.
    yy,xx=np.nonzero(ring)
    sectors=np.floor(np.degrees(np.arctan2(yy+.5-450,xx+.5-800))/30).astype(int)%12
    lit=sum(np.median(limb[sectors==i,2])-blue>26 for i in range(12))
    assert lit>=7,(n,'atmospheric coverage',lit)
    outer=rgb[(distance>1.)&(distance<1.003)]
    assert np.median(outer[:,2])-np.median(sky[:,2])>14,(n,'outer atmospheric shell')
    assert rgb[distance<.93,1].std()>12,(n,'surface detail')
    if n in (21,29):
        assert rgb[distance>1.19].max()<138,(n,'chart overlay beyond Earth')
assert np.abs(chart(21)-chart(29)).mean()<.5,'chart export differs from hidden Earth'
earth=chart(20)
for name in ('LEGION-4','ICEYE-X49'):
    satellite=next(s for s in exercise['satellites'] if s['id']==name)
    x,y=np.rint(project(20,*position(satellite,15210))).astype(int)
    assert cyan(earth[y-9:y+10,x-10:x+11]).sum()>14,('satellite',name)
    label=cyan(earth[y-35:y+36,x-48:x+49])
    label[24:47,37:60]=False
    assert label.sum()>55 and label.any(axis=0).sum()>18,('satellite label',name)
for n in (17,19):
    rgb=chart(n)
    for lat,lon in ((14.997,120.498),(9.743,118.748)):
        x,y=np.rint(project(n,lat,lon,.25)).astype(int)
        # Original parkingLayout spacing follows the projected range.
        # Only Basa has a group of parked aircraft after departure.
        spacing=max(27,round(np.clip(32*(42/rows[n]['range'])**.32,22,38))+6)
        if lat>14:
            for offset in (-spacing,0,spacing):
                local=rgb[y+offset-11:y+offset+12,x-12:x+13]
                assert cyan(local).sum()>16,(n,lat,offset,'airfield aircraft')
        top=y-(round(1.5*spacing+13) if lat>14 else 16)
        # The label avoids occupied rectangles by changing sides and
        # advancing up or down one lane, preserving its geographic anchor.
        hits=[]
        for lane in range(-4,5):
            mid=top+lane*24
            for left in (x+1,x-245):
                r,g,b=rgb[mid-9:mid+10,left:left+212].transpose(2,0,1)
                ink=(g>145)&(b>135)&(g-r>20)&(np.abs(b-g)<22)
                hits.append(ink.any(axis=0).sum())
        assert max(hits)>28,(n,lat,'airfield tags',max(hits))

# Two independent on/off pairs reveal only sensor coverage. Subtracting
# matched frames excludes weather, tracks, geographic labels and alerts.
# A shifted, frozen or ground-disconnected footprint must fail even if
# other sensors draw at the right time elsewhere on the map.
def matched(on,off):
    assert {k:v for k,v in rows[on].items() if k not in ('step','layers')}=={
        k:v for k,v in rows[off].items() if k not in ('step','layers')}
    delta=chart(on)-chart(off)
    ink=(delta[:,:,2]>6)&(delta[:,:,1]>4)
    expected=footprint(on)
    future=footprint(32 if on==30 else 30)
    ratios=[]
    for xy in (expected,future):
        u,v=xy
        keep=(u>120)&(u<1100)&(v>155)&(v<684)
        assert keep.sum()>120
        ratios.append(sample(ink,xy[:,keep],2).mean())
    assert ratios[0]>.62 and ratios[0]-ratios[1]>.3,(on,'coverage hit ratios',ratios)
    print('LEGION-6 at',rows[on]['t'],'s, projected rim %.1f%%, wrong time %.1f%%'%tuple(v*100 for v in ratios))
matched(30,31)
matched(33,32)
assert np.abs(chart(33)-chart(34)).mean()<.1,'paused footprint changed'
for n,name in enumerate(('OPFOR','counterspace','weather','trails','orbits','labels'),35):
    diff=np.abs(chart(n)[155:684,116:1450]-chart(n-1)[155:684,116:1450]).max(axis=2)
    assert (diff>8).sum()>(1500 if name=='weather' else 75),(n,name,'unchanged layer')
assert np.abs(chart(33)-chart(42)).mean()<.5,'layer restoration changed the chart'
# Matched map states at LEGION-6. The 30-minute history ends at the
# satellite. The faint 5,600-second orbit remains on both sides of it.
def track_fraction(a,b):
    assert {k:v for k,v in rows[a].items() if k not in ('step','layers')}=={
        k:v for k,v in rows[b].items() if k not in ('step','layers')}
    changed=np.abs(chart(a)-chart(b)).max(axis=2)>9
    def arc(first,last):
        times=rows[a]['t']+np.linspace(first,last,180)
        xy=np.array([project(a,*position(legion,t)) for t in times]).T
        return sample(changed,xy,2).mean()
    return arc(-68,-28),arc(190,510)
past,future=track_fraction(37,38)
assert past>.82 and future<.15,('trail should end at the pin',past,future)
# Captured MQ-9 03 transit leg from the fixed seed-42 order at 14630 s.
# The prior hour lies southeast of the pin, away from the PIR and the
# satellite. Sample only the clear part, after leaving the icon.
origin=project(37,17.6762330968,110.1571280186,7.6)
prior=project(37,15.7525202967,112.3285272544,7.6)
segment=origin[:,None]+(prior-origin)[:,None]*np.linspace(.32,.98,30)
delta=chart(37)-chart(38)
flown=sample((delta[:,:,2]>9)&(delta[:,:,1]>6),segment,2).mean()
assert flown>.78,('missing MQ-9 flight history',flown)
past,future=track_fraction(38,39)
assert min(past,future)>.82,('orbit should include both halves without history',past,future)
print('Passed 28 control frames and 14 export and layer frames. Saves and decisions match the original private watch.')
