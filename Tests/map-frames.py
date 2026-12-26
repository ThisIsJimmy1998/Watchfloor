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
print('Historical save retained every decision through the restored debrief.')
print('Passed 28 frames with three chart presets, full map, Ctrl+S at the desk, Cmd+S on a feed and rejected Alt/Shift chords.')
