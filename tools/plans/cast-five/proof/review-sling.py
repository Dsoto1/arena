"""Check continuity of the recorded cast, flight, arrival and counter."""
from pathlib import Path
import argparse
import json
import math

cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument('folder',type=Path)
root = cli.parse_args().folder
result = dict(frames=0, playbackFPS=24, sampledFPS=30, views=[], maxErrorPx=0)
for face, distance in [(2,5), (1,3), (3,2)]:
    rows=json.loads((root/str(face)/'trace.json').read_text())
    assert len(rows)==144
    arrival=660+70*distance
    lit=0
    last=None
    release=None
    contacts={}
    seen=set()
    for n,f in enumerate(rows):
        assert f['index']==n and f['phase']==int(n>=72)
        assert (root/str(face)/f'{n:03}.jpg').stat().st_size>0
        result['frames']+=1
        t=f['t']
        assert abs(t-(n%72)*1000/30)<.0001
        a,b=f['poses']
        assert a['role']=='damnatio' and b['role']=='trajan'
        assert (a['face'],b['face'])==(face,(face+4)%8)
        assert not a['changed'] and not b['changed']
        assert abs(a['t']-b['t'])<.001
        assert rows[72*f['phase']]['misses']==f['misses']
        if n>=72:
            if n==85:
                e,=f['effects']
                assert e['vfx']=='thrust' and a['name']=='hit'
                contacts['counter']={'frame':n,'tip':e['tip']}
            assert all(e['vfx']=='thrust' for e in f['effects'])
            continue
        if t>=arrival+280:
            assert not f['effects']
            continue
        e,=f['effects']
        assert e['vfx']=='sling' and e['face']==face
        phase=e['phase']
        assert phase==('windup' if t<400 else 'release' if n==12 else
                       'flight' if t<arrival else 'impact' if t<arrival+90 else 'spent')
        seen.add(phase)
        if e['fx'] is not None:
            assert phase in ('release','flight','impact')
            lit+=1
            assert e['stone']==e['fx']
        x,y=e['stone']
        if phase in ('windup','release'):
            assert e['stone']==e['pouch']
            if phase=='release':
                release=e['pouch']
                contacts['release']={'frame':n,'position':release,'grip':e['grip']}
                assert math.dist(release,e['origin'])<.001
        else:
            unit=e['unit']
            dx,dy={2:(1,0),1:(.5,.25),3:(.5,-.25)}[face]
            dest=[e['base'][0]+unit*dx*distance,e['base'][1]+unit*(dy*distance-.64)]
            assert math.dist(dest,e['target'])<.001
            assert math.dist(release,e['origin'])<.001
            u=min(1,(t-400)/(arrival-400))
            arc=min(.44,.12+.065*distance)
            expected=[release[0]*(1-u)+dest[0]*u,release[1]*(1-u)+dest[1]*u-4*arc*unit*u*(1-u)]
            err=math.dist([x,y],expected)
            result['maxErrorPx']=max(result['maxErrorPx'],err)
            assert err<.001
            if phase=='flight':
                assert e['stone']!=e['pouch']
                if last is not None:
                    assert x>last
                last=x
            if phase=='impact' and 'impact' not in contacts:
                assert b['name']=='hit'
                contacts['impact']={'frame':n,'position':e['stone']}
        if t<arrival:
            assert b['name']!='hit'
    assert seen=={'windup','release','flight','impact','spent'}
    result['views'].append(dict(face=face,tiles=distance,arrivalMs=arrival,litSamples=lit,**contacts))
print(json.dumps(result,indent=2))
