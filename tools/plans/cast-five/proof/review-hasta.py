"""Verify the six Practice takes, including the contact coordinates, offline."""
import argparse
import json
import math
from pathlib import Path

p = argparse.ArgumentParser(description=__doc__)
p.add_argument('recording', type=Path)
args = p.parse_args()
root = args.recording
proof = {'fpsCaptured': 30, 'fpsPlayback': 24, 'takes': [], 'lit': {}, 'frames': 0}
k = 26 / (1.85 * 25.4)
offset_y = (1.17 + 3.2 * 1.85 / 32.5) * math.sqrt(.75)
tips = json.loads((Path(__file__).resolve().parents[1] / 'cato-tips.json').read_text())
keys = [0, 42, 45, 47, 49, 51, 52, 53]
errors = []
for side in [2, 1, 3]:
    footage = root / str(side)
    rows = json.loads((footage / 'trace.json').read_text())
    assert len(rows) == 144
    for phase in [0, 1]:
        take = rows[72*phase:72*(phase+1)]
        who = int(phase and side != 1)
        dist = 2 - phase
        fx = 'slash' if who else 'thrust'
        gain = set()
        for j, frame in enumerate(take):
            index = j + phase*72
            assert frame['index'] == index and (footage / f'{index:03}.jpg').stat().st_size > 0
            assert frame['attacker'] == who and frame['distance'] == dist
            assert abs(frame['t'] - j*1000/30) < 1e-6 and frame['misses'] == take[0]['misses']
            P, Q = frame['poses'][who], frame['poses'][1-who]
            assert P['face'] == (side+who*4) % 8 and Q['face'] == (P['face']+4) % 8
            assert P['role'] == ('cato' if who else 'trajan') and not (P['changed'] or Q['changed'])
            assert abs(P['t']-Q['t']) < .001
            if P['name'] == 'attack':
                gain.add(P['i'])
            if j == 13:
                assert P['name'] == 'attack' and P['i'] == 6 and Q['name'] == 'hit'
            lit = P['name'] == 'attack' and 4 <= P['i'] <= (7 if who else 6)
            assert len(frame['effects']) == int(lit)
            proof['frames'] += 1
            if not lit:
                continue
            e, = frame['effects']
            assert (e['id'], e['face'], e['i'], e['vfx']) == (who, P['face'], P['i'], fx)
            proof['lit'][fx] = proof['lit'].get(fx, 0) + 1
            x, y = e['tip']
            if not who:
                bx, by = e['butt']
                gx, gy = e['grip']
                line = math.hypot(x-bx, y-by)
                errors.append(abs((x-bx)*(gy-by) - (gx-bx)*(y-by))/line)
                assert 0 < (x-bx)*(gx-bx) + (y-by)*(gy-by) < line**2
                if P['i'] != 6:
                    continue
                # Independent ground displacements across this isometric board.
                dx, dy = {2: (1, 0), 1: (.5, .25), 3: (.5, -.25)}[side]
                reach = dist - .14*k/math.hypot(dx, 2*dy)
                tx, ty = dx*reach, dy*reach - k*offset_y
            else:
                f = e['face']
                key = str(keys[e['i']])
                table = tips['points']
                vx, vy, vz = table.get('d'+key, table[key]) if f%2 == 0 else table[key]
                a, b = math.cos(f*math.pi/4), math.sin(f*math.pi/4)
                tx = k*(a*vx+b*vz)/1000
                ty = k*((a*vz-b*vx)/2-(vy+3200*1.85/32.5)*math.sqrt(.75))/1000
            err = math.hypot(x-e['base'][0]-tx*e['unit'], y-e['base'][1]-ty*e['unit'])
            errors.append(err)
        assert gain == set(range(15))
        proof['takes'].append({'startSeconds': (proof['frames']-72)/24, 'face': side,
                               'attacker': P['role'], 'distance': dist, 'contact': take[13]['effects'][0]})
proof['maxProjectionErrorPx'] = max(errors)
assert max(errors) < .001
print(json.dumps(proof, indent=2))
