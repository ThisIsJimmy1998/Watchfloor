"""Compare chart selections with the private replay and the rendered controls."""
import argparse
import json
from pathlib import Path
import numpy as np
from PIL import Image

if not __debug__:
    raise RuntimeError('Assertions must be enabled')
parser=argparse.ArgumentParser()
parser.add_argument('run',type=Path)
sizes=parser.add_mutually_exclusive_group()
for switch in ('uhd','narrow','handheld'):
    sizes.add_argument('--'+switch,action='store_true')
args=parser.parse_args()
run=args.run
compact=args.narrow or args.handheld
logical=1440 if compact else 1600
size=(3840,2160) if args.uhd else (1280,800) if args.handheld else (logical,900)
steps=19 if compact else 15
read=lambda p: json.loads(p.read_text(encoding='utf-8-sig'))
slot=run/(run/'Current.txt').read_text().strip()
assert not (run/'Failure.txt').exists() and slot.parent==run
assert not list(run.rglob('Frame-*.png')) and not list(run.rglob('Screen-*.png'))
assert len(list(run.glob('QA-*.png')))==len(list(run.glob('QA-*.json')))==steps
watch=read(slot/'Watch.txt')
assert watch['time']==watch['high']==14500 and watch['seed']==42
# The chart card is independent of the sensor and is private to the shelf.
quick,=list((run/'Saves').glob('*/Shelf.json'))
entry=read(quick)
assert entry['quick'] and entry['view']['track']=='MQ9-2'
assert entry['view']['panel'] and entry['view']['asset']!=1
at_save=read(quick.parent/'Watch.txt')
assert at_save['time']==at_save['high']==0 and not at_save['record']['orders']
assert 'track' not in at_save and 'track' not in at_save['record']
assert quick.parent!=slot and (run/'Previous.txt').is_file()
record=watch['record']
assert not record.get('shots') and not record.get('reports')
first,last=record['orders']
assert first['asset']==last['asset']=='MQ9-2' and first['pir']=='PIR-1' and first['t']==0
assert last['t']==14500 and last['crew']=='reject'
for i in range(1,steps+1):
    row=read(run/f'QA-{i:02}.json')
    assert row['step']==i and row['rate']==0 and row['resume']==(4 if i<8 else 1)
    if i==12:
        assert row['asset']==entry['view']['asset'] and row['asset']!=row['picked']
        assert row['track']['id']==entry['view']['track']
    transit=compact and 13<=i<=15
    high=0 if i<13 else 600 if transit else 7800 if compact and i==16 else 14500
    assert row['t']==(7800 if i==steps-1 else high)
    if compact:
        assert row['high']==high
        if i==10: assert abs(row['range']-(382-100)*1.25)<.01
        if i==11: assert abs(row['range']-65)<.01
    with Image.open(run/f'QA-{i:02}.png') as image:
        assert image.size==size
        rgb=np.asarray(image.convert('RGB').resize((logical,900),Image.Resampling.BOX),dtype=np.int16)
    assert rgb.std()>8
    if i in (1,3,4,6,8,11): continue
    track=row['track']
    assert track['id']==('MQ9-1' if i==5 else 'MQ9-3' if i in (7,9) else 'CAPELLA-14' if i==10 else 'MQ9-2')
    if transit:
        assert track['feed']=='Standby' and track['word']=='Retask'
        assert not track['commands'] and 'Sensor offline' in track['status']
        if i==14:
            # The unavailable view has a dark field and central status.
            # No satellite plate, landscape or last rendered frame persists.
            assert rgb[252:490,260:430].std(axis=(0,1)).max()<4
            assert (rgb[538:591,570:870,1]>155).sum()>190
            continue
    if compact and i==16:
        assert [c['word'] for c in track['commands']]==['hold','datum']
    if i==steps-2: assert track['commands']==[{'word':'reject','label':'Not the subject'}]
    if i==steps-1: assert track['commands']==[]
    x,y,w,h=map(lambda k:round(row[k]),('x','y','w','h'))
    assert 0<x<x+w<logical-x-560 and 0<y<y+h<=769
    if compact: assert w==(510 if i==10 else 560)+100*len(track['commands'])
    panel=rgb[y:y+h,x:x+w]
    for start,end in ((9,24),(26,46),(48,78)):
        assert (panel[start:end,62:308,1]>128).sum()>16,(i,'text',start)
    button=w-46-(101 if i==10 else 185)
    def cyan(left,width):
        red,green,blue=panel[26:55,left:left+width].transpose(2,0,1)
        return ((green>195)&(blue>190)&(green-red>30)).mean()
    if transit:
        assert cyan(button,100)<.12,(i,'standby shown as live')
        assert (panel[26:55,button:button+100,1]>149).sum()>25
    else:
        assert cyan(button,100)>.53,(i,'sensor')
    if i!=10: assert cyan(button+110,74)>.53,(i,'task')
    for j in range(1,len(track['commands'])+1):
        assert cyan(button-100*j+1,92)>.53,(i,'crew',j)
print('Verified',steps,'chart frames at',size,'with input, actions, crew control and replay.')
