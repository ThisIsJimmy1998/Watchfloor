"""Validate the isolated planning and delivery workflow, including the actual pixels and copied evidence."""
import argparse
import json
import re
from pathlib import Path

import numpy as np
from PIL import Image
from feed_pixels import check_clean, check_ready, shutter_box

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('run',type=Path)
parser.add_argument('--uhd',action='store_true')
args=parser.parse_args()
if not __debug__:
    raise SystemExit('Do not disable Python assertions.')
run=args.run
size=(3840,2160) if args.uhd else (1600,900)
scale=size[0]/1600
read=lambda path:json.loads(path.read_text(encoding='utf-8-sig'))
assert not (run/'Failure.txt').exists()
assert set(run.glob('QA-*.png'))=={run/f'QA-{n:02}.png' for n in range(1,48)}
assert set(run.glob('QA-*.json'))=={run/f'QA-{n:02}.json' for n in range(1,48)}
rows={n:read(run/f'QA-{n:02}.json') for n in range(1,48)}
for n,r in rows.items():
    assert n==r['step'] and re.fullmatch(r'[A-F0-9]{32}',r['slot'])
    assert r['slot']==rows[1 if n<8 else 8 if n<11 else 11 if n<42 else 42]['slot'],n
    assert r['pir']==('PIR-2' if n<=17 else 'PIR-3'),n
    assert r['shots']==(0 if n<26 else 1 if n<36 else 2),n
    assert r['capture']==(n in (23,25,26,33,35,36,37,40)),n
    assert r['feed']==(n in (3,4,23,25,26,30,31,32,33,35,36,37,40,41)),n
    assert r['image']==(n in (43,45)),n
    assert r['high']==(32320 if n==46 else r['t']),n
    with Image.open(run/f'QA-{n:02}.png') as frame:
        assert frame.size==size,n

slots=[run/rows[n]['slot'] for n in (1,8,11,42)]
assert len(set(slots))==4
assert set(run.glob('*/Watch.txt'))=={d/'Watch.txt' for d in slots}
assert (run/'Current.txt').read_text().strip()==slots[3].name
assert (run/'Previous.txt').read_text().strip()==slots[2].name
watches=[read(d/'Watch.txt') for d in slots]
assert [w['time'] for w in watches]==[239.5,240,15135.132,32320]
for d,w in zip(slots,watches):
    assert w['id']==read(d/'Exercise.json')['id'] and w['seed']==42
    record=w['record']
    assert not record['reports'] and not record.get('intercepts') and not record.get('fixes')
    if d in slots[:2]:
        [order]=record['orders']
        assert (order['asset'],order['pir'],order['profile'],order['t'])==('MQ9-1','PIR-2','close',239.5)
        assert not record['shots'] and not list(d.glob('Frame-*'))
    else:
        assert not record['orders']
        vendor,national=record['shots']
        assert (vendor['asset'],vendor['pir'],vendor['t'],vendor['availableAt'])==('PNEO-4','PIR-3',10720,32320)
        assert vendor['commercial'] and not vendor['bumped']
        assert (national['asset'],national['pir'],national['t'],national['availableAt'])==('LEGION-6','PIR-3',14785,14785)
        assert not national['commercial']
assert watches[0]['record']==watches[1]['record']
assert watches[2]['record']==watches[3]['record']
saved=list((run/'Saves').glob('*/Shelf.json'))
assert len(saved)==2
photos=None
for path in saved:
    meta=read(path)
    assert meta['quick'] and meta['time']==meta['high']
    assert meta['time'] in (239.5,14785)
    ordinal=0 if meta['time']==239.5 else 2
    assert read(path.parent/'Watch.txt')['record']==watches[ordinal]['record']
    if ordinal==2:photos=path.parent
assert photos
for d in (slots[2],photos,slots[3]):
    assert len(list(d.glob('Frame-*')))==4
for n in (1,2):
    name=f'Frame-{n:04}.png'
    for file in (name,name+'.view'):
        data=(slots[2]/file).read_bytes()
        assert data and data==(photos/file).read_bytes()==(slots[3]/file).read_bytes(),file
    values=[float(v) for v in (photos/(name+'.view')).read_text().split()]
    assert len(values)==6 and all(np.isfinite(values)) and values[0]>0 and 0<values[2]<180
    with Image.open(photos/name) as frame:
        assert frame.size==size and np.asarray(frame.convert('L')).std()>1
for n in range(3,11):
    r=rows[n]
    assert r['seq']==1 and r['assignment']['stage']==('pending' if n<10 else 'queued')
assert rows[14]['window']['deliveryLate']
assert rows[14]['window']['best']==7862
for n in (15,16):
    x=rows[n]
    assert x['t']==2400 and x['window']['status']['code']=='downlink'
    assert x['window']['first'] is None and x['window']['best'] is None
assert rows[19]['windows']==0 and not rows[19]['window']
a,b,c=[rows[n]['window'] for n in (20,21,22)]
assert a==c and a['id']!=b['id'] and not a['deliveryLate'] and b['deliveryLate']
assert a['delay']==21600 and a['first']==rows[23]['t'] and a['best']==rows[25]['t']
assert rows[29]['window']['first']==rows[33]['t']==14684.509
assert rows[34]['window']['best']==rows[35]['t']==14785
assert rows[38]['window']['gsd']<.41 and rows[39]['window']['gsd']>.7
assert rows[39]['window']['best']==rows[40]['t']==14884
assert rows[36]['score']==rows[42]['score']==rows[46]['score']
assert rows[44]['t']<32320 and rows[45]['t']==32320
assert rows[46]['t']==14785 and rows[47]['t']==rows[46]['high']
for n in (30,31,41):
    assert rows[n]['phase']=='idle' and rows[n]['scene']=='GROUND_TRACK'
assert rows[32]['phase']=='approach'

def crop(n,box):
    with Image.open(run/f'QA-{n:02}.png') as frame:
        region=frame.crop(tuple(round(k*scale) for k in box)).convert('RGB')
    return np.asarray(region,dtype=np.int16)

def gold(n,box):
    r,g,b=np.moveaxis(crop(n,box),-1,0)
    return np.count_nonzero((r>140)&(r>g+22)&(g>b+20))/scale**2

def changed(left,right,box,limit=1):
    assert abs(crop(left,box)-crop(right,box)).mean()>limit,(left,right,box)

# Compare the full scene at a common spatial scale. Ignore a narrow rim to
# tolerate sample alignment and the thumbnail's fractional pixel bounds.
def signature(frame):
    w,h=frame.size
    box=(.05*w,.05*h,.95*w,.95*h)
    small=frame.convert('L').resize((20,12),Image.Resampling.BOX,box=box)
    values=np.asarray(small,dtype=float).ravel()
    assert values.std()>3,'Blank exposure or preview'
    return values

originals={}
for i,live in ((1,25),(2,35)):
    with Image.open(photos/f'Frame-{i:04}.png') as saved_frame:
        # Unreal's development defaults also bind F5 to Shader Complexity.
        # Reject that diagnostic output even if it matches the shown image.
        rgb=np.asarray(saved_frame.resize((64,36)).convert('RGB'))
        assert ((rgb[:,:,0]>230)&(rgb[:,:,1]<80)).mean()<.1,(i,'F5 enabled Shader Complexity')
        originals[i]=signature(saved_frame)
        check_ready(crop(live,shutter_box()))
        check_clean(np.asarray(saved_frame.crop(tuple(round(k*scale) for k in shutter_box())).convert('RGB')))
        # Both shots are daylight passes. The shutter must clear the
        # instruments and the actual sight, including on the vendor order.
        for top,bottom in ((6,62),(824,892)):
            strip=saved_frame.crop((0,round(top*scale),size[0],round(bottom*scale))).convert('L')
            assert np.asarray(strip).mean()>50 and np.asarray(strip).std()>3,(i,'HUD in PNG')
        box=(774,424,826,476)
        raw=saved_frame.crop(tuple(round(k*scale) for k in box)).convert('RGB')
        diff=abs(crop(live,box)-np.asarray(raw,dtype=np.int16)).mean(axis=2)
        offset=abs(np.arange(len(diff))+.5-len(diff)/2)/scale
        across=np.minimum.outer(offset,offset)
        along=np.maximum.outer(offset,offset)
        arms=(along>=9)&(along<22)
        # The commercial preview and delivered scene differ in sharpness.
        # Measure nearby pixels as a control for that change.
        assert diff[arms&(across<1.6)].mean()>diff[arms&(across>5)].mean()+8,(i,'reticle in PNG')

def matches(n,box,index):
    with Image.open(run/f'QA-{n:02}.png') as frame:
        shown=signature(frame.crop(tuple(round(k*scale) for k in box)))
    similarity=np.corrcoef([shown,originals[index],originals[3-index]])[0]
    assert similarity[1]>.82 and similarity[1]>similarity[2]+.1,(n,'wrong exposure',similarity)

# Delayed orders get a clock and ETA with no picture. The released frame
# has its own thumbnail and Review control in the same receipt.
receipt=(574,687,1026,746)
thumbnail=(620-42*8/9,695,620+42*8/9,737)
changed(25,26,receipt,10)
changed(35,36,receipt,10)
assert gold(26,(602,698,638,734))>55 and gold(26,(916,701,1017,732))>30,'Missing order clock or ETA'
assert (crop(26,(586,699,654,733)).max(axis=2)<75).mean()>.8,'Order leaked a thumbnail'
matches(36,thumbnail,2)
r,g,b=np.moveaxis(crop(36,(928,701,1013,734)),-1,0)
assert ((g>160)&(b>128)&(g>r+50)).sum()/scale**2>30,'Missing Review control'
for n in (27,44):
    assert crop(n,(70,182,344,333)).max()<90,(n,'delayed image visible early')
matches(43,(37,154,1017,705),2)
matches(45,(37,154,1017,705),1)

# Check what the player actually sees. Every selected forecast is backed by
# the passOffer result already compared above. Read the rendered table as a
# second assertion, including all eight rows and all six column headings.
def bright(n,box,minimum):
    data=crop(n,box)
    count=(data.max(axis=2)>125).sum()/scale**2
    assert count>minimum,(n,box,count,'missing content')

def line(n,span,y,h):
    return crop(n,(span[0],round(y),span[1],round(y)+h))

def change_rows(a,b,x1,x2,y,h,threshold):
    aa=line(a,(x1,x2),rows[a]['selectedRow']+y,h)
    bb=line(b,(x1,x2),rows[b]['selectedRow']+y,h)
    height=min(len(aa),len(bb))
    delta=np.abs(aa[:height]-bb[:height]).mean()
    assert delta>threshold,(a,b,delta,'rendered forecast unchanged')

for n in (1,11):
    bright(n,(435,136,1070,214),100)  # grouped two-part brief
    bright(n,(951,703,1165,795),150)
for n in (2,6,9,10,12,18):
    bright(n,(351,84,1155,157),160)
    bright(n,(351,335,975,412),110)
for n in (2,12,18):
    for x in [370,557,733,908]:
        bright(n,(x,415,x+159,477),65)
changed(2,6,(1095,390,1234,490),8)
for n in (13,14,15,16,19,20,21,22,24,29,34,38,39):
    rec=rows[n]
    assert rec['table']==8
    top=round(rec['topRow'])
    assert 186<=top<380
    for x,w in [(362,125),(530,155),(724,105),(843,92),(996,62),(1065,150)]:
        bright(n,(x,top-28,x+w,top-2),14)
    for k in range(8):
        y=top+59*k
        if rec['selectedRow'] and y>round(rec['selectedRow']):y+=49
        # A selected offer inserts its action row. The last line may then
        # be partially visible until the player scrolls to it.
        if y+24<=830:
            bright(n,(360,y+4,513,y+25),15)
            bright(n,(528,y+4,720,y+25),45)
            bright(n,(722,y+4,984,y+25),35)
    if rec['selectedRow']:
        y=round(rec['selectedRow'])
        assert 186<=y<=733,(n,y)
        bright(n,(364,y+62,613,y+99),55)
        bright(n,(1122,y+62,1239,y+99),22)
# Unavailable replaces delivery; an inactive first-access button loses
# its mint fill. The old image cannot pass merely by carrying new JSON.
change_rows(14,15,722,835,4,37,1.5)
change_rows(14,15,364,491,65,29,25)
change_rows(20,21,528,835,4,40,2)
change_rows(38,39,840,938,4,22,1)
bright(46,(345,452,945,548),140)
changed(46,47,(345,429,980,557),1.5)
changed(44,45,(170,176,920,682),5)
changed(30,41,(250,225,1330,667))
assert not list(run.rglob('Screen-*.png'))
print('Verified 47 planning frames, one launch, known outages, pass timing, closed idle shutter, two clean exposures, receipts, thumbnails, delivery and copied evidence.')
