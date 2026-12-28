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

# Verify actual canvas coordinates in the recorded frames independently
# of playback speed, the video crop and the order that the pieces draw.
import math
studio = Path(__file__).resolve().parents[1]
tracks = {name: json.loads((studio / (name+'-tips.json')).read_text())
          for name in ('thraex', 'varinius', 'cato')}
keys = {4: '49', 5: '51', 6: '52', 7: '53'}
for path in proofs:
    seen = set()
    cato = False
    active = 0
    worst = 0
    for sample in json.loads(path.read_text()):
        i = sample['phase']
        action = sample['poses'][i]
        frame = action['i']
        expected = action['name'] == 'attack' and 4 <= frame <= (6 if action['role'] == 'varinius' else 7)
        assert len(sample['effects']) == int(expected)
        if not expected:
            continue
        active += 1
        seen.add((i, frame))
        effect, = sample['effects']
        angle = action['face']
        assert effect['face'] == angle and effect['i'] == frame
        assert not action['changed'] and not effect['changed']
        cato |= action["role"] == "cato"
        source = tracks[action['role']]['points']
        key = keys[frame]
        if action['role'] == 'cato' and frame in (6, 7):
            assert action['outcome'] == 'block'
            key = '54'
        if 'd'+key in source and angle % 2 == 0:
            key = 'd'+key
        x, y, z = (v/1000 for v in source[key])
        # Rotate the measured model point into the 30-degree camera.
        u = complex(x,z)*complex(math.cos(angle*math.pi/4),-math.sin(angle*math.pi/4))
        scale = effect['unit']*.8*32.5/1.85/25.4
        px = effect['base'][0]+u.real*scale
        py = effect['base'][1]+(u.imag/2-(y+3.2*1.85/32.5)*math.sqrt(.75))*scale
        worst = max(worst,math.dist(effect['tip'],(px,py)))
    assert worst < .001 and len(seen) == (8 if cato else 7)
    print(path.parent.name, active, 'tracked frames, max canvas placement error',worst)
