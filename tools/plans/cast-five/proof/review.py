"""Verify the animation indices of a recorded Practice exchange."""
import json,sys
from pathlib import Path
root=Path(sys.argv[1])
proofs=list(root.glob("*/trace.json"))
assert proofs, 'No recorded duel'
for p in proofs:
    frames=json.loads(p.read_text())
    assert len(frames)==144
    posekeys={}
    for i in [0,1]:
        active=[frame for frame in frames if frame['phase']==i]
        assert len(active)==72
        assert len({f['misses'] for f in active})==1
        for k in [0,1]:
            seats=[f['poses'][k] for f in active]
            for state in ['attack','block','hit','stance']:
                steps=sorted({s['i'] for s in seats if s['name']==state})
                if not steps:continue
                assert steps==list(range(max(steps)+1))
                posekeys[(i,k,state)]=len(steps)
            assert seats[-1]['name']=='idle'
        hits=[frame for frame in active if frame['poses'][i]['name']=='attack' and frame['poses'][i]['i']==6]
        assert len(hits)>0
        assert all(frame['poses'][1-i]['name']==('hit' if i==0 else 'block') for frame in hits)
        if i:assert all(frame['poses'][0]['i']==6 for frame in hits)
    assert posekeys[0,0,'attack']==posekeys[1,1,'attack']==posekeys[1,0,'block']==15
    assert posekeys[0,1,'hit']==8
    print(p.parent.name,posekeys)
