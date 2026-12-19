"""Re-export the two editable freight containers with paint mask in WFR1 +22."""
from pathlib import Path
import sys
HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/'Workshop'))
import workshop as mesh
from workshop import export

SPECS = {40:(12.2,'345a7a'),20:(6.1,'9a3b32')}
mesh.PALETTE.update(enamel=('ffffff',.95,.6),patina=('875238',.95,.6),
                    film=('cfc8b4',.7,.54),seal=('191e21',.7,.5),
                    amber=('dfac37',.95,.6),iron=('747877',.95,.6))


def bake(size):
    name = 'freight_'+str(size)
    a = SPECS[size][0]/2
    tones = {key:row[1:] for key,row in mesh.PALETTE.items()}
    # Reserve a unique code through vertex welding, then restore metal SAR.
    tones['enamel'] = (1/255,.6)
    export.ASSETS[name] = ('Freight/'+name+'.blend',tones,((-a,0,-1.22),(a,2.59,1.22)))
    blob = bytearray(export.encode(name))
    count = export.HEADER.unpack_from(blob)[1]
    paint = 0
    for i in range(count):
        j = export.HEADER.size+export.VERTEX.size*i
        if blob[j+15]==1:
            assert len(set(blob[j+16:j+19]))==1
            blob[j+15] = export.byte(.95)
            blob[j+22] = 1
            paint += 1
        else:
            assert blob[j+22]==0
    export.validate(name,blob)
    print(name,'paint',paint,'fixed',count-paint)
    assert 0<paint<count<=4100
    export.OUTPUT.mkdir(parents=True,exist_ok=True)
    path = export.OUTPUT/(name+'.wfr')
    path.write_bytes(blob)
    assert path.read_bytes()==blob


if __name__=='__main__':
    for size in SPECS:
        bake(size)
