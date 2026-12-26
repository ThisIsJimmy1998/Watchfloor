"""Exercise Follow and Surface with real map and feed controls."""
import argparse
import json
from pathlib import Path
import numpy as np
from PIL import Image

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('run',type=Path)
parser.add_argument('--uhd',action='store_true')
args=parser.parse_args()
run=args.run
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
rows={}
scores={}
size=(3840,2160) if args.uhd else (1600,900)
scale=size[0]/1600
for n in range(1,16):
    row=rows[n]=json.loads((run/f'QA-{n:02}.json').read_text())
    assert row['step']==n and row['slot']==slot.name
    assert row['score']==scores.setdefault(row['t'],row['score'])
    assert row['asset']==('LEGION-6' if n<=9 else 'MQ9-3' if n<15 else 'MQ9-1')
    assert row['follow']==(n in (2,3,7,8,9,11,12,13,14))
    assert row['sensor']==(n in (8,12,13)) and row['free']==(n==12)
    if row['sensor']:assert row['capture']==(n!=12)
    if row['follow']:assert row['distance']<1
    with Image.open(run/f'QA-{n:02}.png') as img:
        assert img.size==size
        if row['sensor']:
            assert np.asarray(img.convert('L')).std()>8
        else:
            for x,w in ((365,94),(465,163)):
                box=img.crop(tuple(round(p*scale) for p in (x+3,98,x+w-3,134)))
                assert (np.asarray(box.convert('L'))>125).sum()>45*scale**2,(n,x)
assert abs(rows[2]['lon']-rows[3]['lon'])+abs(rows[2]['lat']-rows[3]['lat'])>.2
assert abs(rows[3]['lon']-rows[7]['lon'])<1e-5 and rows[4]['distance']>2
assert rows[4]['zoom']<rows[5]['zoom'] and abs(rows[4]['zoom']-rows[6]['zoom'])<1e-5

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
    tabs.append(meta['view']['tab'])
assert len(set(tabs))==2
for n in range(16,29):
    row=rows[n]=json.loads((run/f'QA-{n:02}.json').read_text())
    assert row['slot']==slot.name and row['step']==n and row['t']==15210
    assert row['score']==rows[15]['score']
    assert row['hidden']==(n==21) and row['expanded']==(n in (16,18))
    assert row['sensor']==(n in (26,27))
    assert row['snapshots']==(0 if n<23 else 1 if n<27 else 2)
    if n>16:
        assert (row['lat'],row['lon'])==((13,125) if n<=18 else (15,114) if n==19 else (18,115))
    with Image.open(run/f'QA-{n:02}.png') as im:
        assert im.size==size
        if n in (16,18):
            for x,y in ((32,476),(142,476),(32,522),(142,522)):
                region=im.crop(tuple(round(p*scale) for p in (x,y,x+100,y+34)))
                assert (np.asarray(region.convert('L'))>140).sum()>36*scale**2,(n,x,y)
        if n in (20,21,22):
            edge=im.crop((0,0,size[0],round(65*scale)))
            ink=(np.asarray(edge.convert('L'))>140).sum()/scale**2
            assert ink<20 if n==21 else ink>200,(n,ink)
assert rows[17]['zoom']>rows[19]['zoom']>rows[20]['zoom']
assert len(list(run.glob('QA-*.png')))==28
replay=run/'Playback'
[history]=list((replay/'Saves').glob('*/Watch.txt'))
held=json.loads(history.read_text())
view=json.loads((history.parent/'Shelf.json').read_text())['view']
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

# A correct camera position does not guarantee a visible track or label.
# Work in the HUD's 1600 x 900 coordinates on both supported resolutions.
def chart(n):
    with Image.open(run/f'QA-{n:02}.png') as im:
        return np.asarray(im.convert('RGB').resize((1600,900),Image.Resampling.BOX),dtype=np.int16)

def projected(n,lat,lon):
    row=rows[n]
    width=998 if n<15 else 1086  # tasking and requirements desks
    radius=min(width*1.29,738*2)*row['zoom']
    a,b,p=np.radians((lat,lon-row['lon'],row['lat']))
    x=np.cos(a)*np.sin(b)
    y=np.sin(p)*np.cos(a)*np.cos(b)-np.cos(p)*np.sin(a)
    return round(.5*width+radius*x),round(445+radius*y)

def collector_ink(rgb):
    red,green,blue=rgb.transpose(2,0,1)
    return (green>104)&(blue>127)&(blue-red>38)

# Use the compiled orbit, not the announced distance. Sampling both sides
# of the satellite catches an omitted trail, a disconnected marker or a
# trace drawn against a different pan/zoom transform.
exercise=json.loads((slot/'Exercise.json').read_text())
legion=next(s for s in exercise['satellites'] if s['id']=='LEGION-6')
for n in (2,3,4,5,6,7,9):
    rgb=chart(n)
    ref=rows[2 if n==2 else 3]
    x,y=projected(n,ref['lat'],ref['lon'])
    symbol=collector_ink(rgb[y-11:y+12,x-11:x+12])
    assert symbol.sum()>30 and symbol.any(axis=0).sum()>=13,(n,'satellite symbol',x,y)
    tag=rgb[y-9:y+9,x-94:x-24]
    assert collector_ink(tag).sum()>640 and (tag.max(axis=2)<110).sum()>40,(n,'selected call sign')
    hits={True:[],False:[]}
    for sample in legion['route']:
        delta=sample['t']-rows[n]['t']
        if delta < -900 or delta > 1200 or abs(delta)<150:continue
        u,v=projected(n,sample['lat'],sample['lon'])
        if 9<u<989 and 205<v<730:
            hits[delta<0].append(collector_ink(rgb[v-5:v+6,u-5:u+6]).sum()>=4)
    for past,seen in hits.items():
        assert len(seen)>=3 and sum(seen)>=.6*len(seen),(n,'past' if past else 'future',seen)

# Secondary orbit labels sit above visible satellite symbols on the
# Earth preset. Check the most isolated points, away from the PIR cluster.
earth=chart(20)
for identity in ('LEGION-4','PNEO-4','ICEYE-X49'):
    route=next(s['route'] for s in exercise['satellites'] if s['id']==identity)
    times=[s['t'] for s in route]
    loc=[np.interp(rows[20]['t'],times,[s[axis] for s in route]) for axis in ('lat','lon')]
    x,y=projected(20,*loc)
    icon=collector_ink(earth[y-7:y+8,x-9:x+10])
    letters=collector_ink(earth[y-32:y-16,x-38:x+38])
    assert icon.sum()>15 and letters.any(axis=0).sum()>18,(20,'orbital label',identity)

for n in (17,19):
    rgb=chart(n)
    # The site symbol and its text have distinct screen footprints. A
    # missing label must fail even with a correctly placed field square.
    for lat,lon in ((14.997,120.498),(9.743,118.748)):
        x,y=projected(n,lat,lon)
        red,green,blue=rgb[y-15:y+16,x-8:x+110].transpose(2,0,1)
        ink=(green>130)&(green-red>34)&(blue>105)&(blue<green+7)
        assert ink[:,:17].sum()>20 and ink[:,20:].sum()>38,(n,'airfield label',lat)
    # Geographic text is deliberately subtle. Test the spread of letter
    # strokes across both names so a crossing orbit line cannot stand in.
    for name,lat,lon in (('Borneo',2.1,114.8),('Taiwan',23.7,121.1)):
        x,y=projected(n,lat,lon)
        red,green,blue=rgb[y-7:y+8,x-29:x+30].transpose(2,0,1)
        ink=(green>99)&(blue>100)&(blue-red>3)
        assert ink.sum()>25 and ink.any(axis=0).sum()>18,(n,'regional label',name,ink.sum())
    # Expect the theatre's blue-green water and an uninterrupted margin
    # between the chart viewport and the adjacent desk.
    red,green,blue=np.median(rgb[535:670,665:830],axis=(0,1))
    assert green-red>16 and blue>green+3,(n,'water',red,green,blue)
    assert (rgb[203:731,1088:1098].max(axis=2)>135).sum()<10,(n,'desk spill')

# The atmospheric edge must follow the projected globe in both the
# standard and hidden layouts. No orbit can continue across open sky.
for n in (20,21,22):
    w,h,top=(1600,900,0) if n==21 else (1086,738,76)
    radius=min(w*1.29,h*2)*rows[n]['zoom']
    y,x=np.ogrid[:h,:w]
    distance=np.hypot(x-w*.5,y-h*.5)/radius
    rgb=chart(n)[top:top+h,:w]
    limb=rgb[(distance>.99)&(distance<1.01)]
    sky=rgb[(distance>1.11)&(distance<1.19)]
    assert np.median(limb[:,2])-np.median(sky[:,2])>35,(n,'atmosphere')
    assert rgb[distance<.93,1].std()>18,(n,'surface detail')
    if n==21:
        assert rgb[distance>1.15].max()<138,'map decoration outside hidden globe'

print('Checked projected orbit paths, labels, field symbols, globe edge and chart clipping.')
print('Historical save retained every decision through the restored debrief.')
print('Passed 28 frames with three chart presets, full map, Ctrl+S at the desk, Cmd+S on a feed and rejected Alt/Shift chords.')
