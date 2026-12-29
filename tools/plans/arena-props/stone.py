"""Bake the two traps, split marble drums and chips. Run with Blender from the repo root."""
import runpy,sys,os,random
# Share the upright column's camera, material palette and lights.
args=sys.argv[sys.argv.index('--')+1:]
sys.argv.append('props468')
globals().update({k:v for k,v in runpy.run_path('tools/plans/arena-life/props/bake.py').items() if not k.startswith('_')})
sc.cycles.samples=int(os.environ.get('SAMPLES','14'))
sc.cycles.max_bounces=2
sc.render.use_persistent_data=True
edge=material('honed steel','aea28e','fffaee',.22,.24)
blade=material('blade','4c515b','adaa9f',.39,.35)
rust=material('blackened steel','090e12','3d3026',.42,.38)
chalk=material('fractured limestone','6e4328','e3c594',0,.8,30)
marble=material('weathered flutes','795338','eedabe',0,.63,15)
def trap(warm,h):
    clear()
    steel,shine=(bronze,gold) if warm else (iron,silver)
    disk(.004,.35,.036,dark,.008,n=12)
    disk(.023,.337,.034,steel,.005,n=12)
    disk(.041,.3,.02,rust,.004,n=12)
    ring(.033,.326,.011,bronze);ring(.051,.287,.007,shine)
    for j in range(12):
        a=(j+.5)*tau/12
        bead(.311*cos(a),.311*sin(a),.041,.011,gold)
    for j in range(7):
        a=j*tau/6
        r=.201 if j<6 else 0
        x,y=r*cos(a),r*sin(a)
        disk(.056,.084,.026,bronze,.006,x,y,8)
        disk(.070,.073,.012,shine,.003,x,y,8)
        disk(.077,.061,.006,black,.001,x,y,8)
        if not h:continue
        # Only expose the part of the four-sided spearhead above its own socket.
        hi=.543 if j==6 else (.442 if y<0 else .393)
        # Faces are ground on alternating bevels along the two cutting edges.
        profile=[(0,.039),(.28,.041),(.32,.058),(.41,.061),(.81,.03),(1,0.001)]
        pts=[];faces=[]
        for l,((a0,r0),(a1,r1)) in enumerate(zip(profile,profile[1:])):
            if a1<=1-h:continue
            for t in (max(a0,1-h),a1):
                f=(t-a0)/(a1-a0)
                w=r0*(1-f)+r1*f
                q=(t-1+h)
                for u,v in [(1,0),(.79,.14),(0,.71),(-.79,.14),(-1,0),(-.79,-.14),(0,-.71),(.79,-.14)]:
                    pts.append((x*(1+.56*q)+u*w,y*(1+.4*q)+v*w,.081+hi*q))
            n=len(pts)-16
            for i in range(8):
                k=n+(i+1)%8
                faces.append((n+i,k,k+8,n+i+8))
        obj=mesh(pts,faces,edge)
        for m in [gold if warm else blade,bronze if warm else iron,rust]:obj.data.materials.append(m)
        for p in obj.data.polygons:
            p.material_index=[0,1,2,3,3,1,2,0][p.index%8]
    shot(('gold' if warm else 'iron')+str(round(h*8)),200,208,248,158)
def stone(kind):
    clear()
    rnd=random.Random(490+kind)
    if kind==0:
        # low, jagged stump with a dark central break and porphyry trim
        disk(.013,.242,.039,dark,.006)
        disk(.044,.221,.031,pale,.004)
        ring(.055,.204,.012,bronze)
        disk(.071,.195,.024,rose,.005)
        ring(.084,.188,.006,gold)
        disk(.08,.16,.012,dark)
        for block in range(7):
            pts=[];faces=[]
            for j in range(15):
                a=(block+j/14*.973)*tau/7
                r=.182-.012*abs(sin(a*9))
                z=.126+.041*sin(a*3)+rnd.uniform(-.018,.018)
                if block==5:z=.09
                for rl,h in [(r,.065),(r,max(z,.088)),(.092+rnd.uniform(-.012,.013),max(.093,z-.023)),(.088,.078)]:
                    pts.append((rl*cos(a),rl*sin(a),h))
                if j:
                    for l in range(3):
                        u=(j-1)*4+l;faces.append((u,u+4,u+5,u+1))
            faces.extend([(0,1,2,3),(59,58,57,56)])
            ob=mesh(pts,faces,pale)
            ob.data.materials.append(chalk);ob.data.materials.append(dark)
            for p in ob.data.polygons:p.material_index=p.index%3
        shot('stump',160,128,264,86)
    elif kind<5 or kind>=8:
        collar=kind>=8
        if collar:kind-=7
        # Split a fluted drum down its length. Rotate the actual mesh around the world vertical.
        a=[.70,-.70,0,pi/2][kind-1]
        pts=[];faces=[];segments=60
        for j in range(segments+1):
            ang=pi*j/segments
            rad=.124-.022*abs(sin(ang*6))**.65
            for i,u in enumerate([-.166+rnd.uniform(-.021,.04),-.10,.097,.152+rnd.uniform(-.022,.035)]):
                v=rad*cos(ang)
                pts.append((u*cos(a)-v*sin(a),u*sin(a)+v*cos(a),rad*sin(ang)+.005))
            if j:
                for l in range(3):
                    u=(j-1)*4+l;faces.append((u,u+1,u+5,u+4))
        for end in [0,3]:
            u=.139*(1 if end else -1)
            p=len(pts);pts.append((u*cos(a),u*sin(a),.039))
            for i in range(segments):
                tri=(p,i*4+end,i*4+end+4)
                faces.append(tri if end else tri[::-1])
        if collar:
            # A fractured porphyry band with two gilded lips, left on
            # some drums from the decorated neck of the upright pillar.
            for j in range(40):
                ang=pi*(.03+.91*j/39)
                offset=len(pts)
                for u,r in [(-.11,.111),(-.103,.129),(-.093,.13),(-.089,.125),(-.061,.125),(-.056,.13),(-.049,.129),(-.046,.11)]:
                    v=r*cos(ang)
                    pts.append((u*cos(a)-v*sin(a),u*sin(a)+v*cos(a),r*sin(ang)+.005))
                if j:
                    for l in range(7):
                        u=offset-8+l
                        faces.append((u,u+1,u+9,u+8))
        obj=mesh(pts,faces,marble)
        obj.data.materials.append(chalk);obj.data.materials.append(dark)
        for m in (bronze,gold,rose):obj.data.materials.append(m)
        for p in obj.data.polygons:
            if p.index>=segments*5:p.material_index=[3,4,3,5,3,4,3][(p.index-segments*5)%7]
            elif p.index>=segments*3:p.material_index=1 if rnd.random()<.82 else 2
        shot(('rim' if collar else 'drum')+str(kind-1),128,96,258,55)
    else:
        pts=[];faces=[]
        for j in range(6):
            a=j*tau/6+kind*2
            r=rnd.uniform(.04,.067)
            pts.extend([(r*cos(a),r*sin(a),.002),(.9*r*cos(a),.9*r*sin(a),rnd.uniform(.014,.046))])
            i=2*j;faces.append((i,(i+2)%12,(i+3)%12,i+1))
        faces.extend([(1,3,5,7),(1,7,9,11)])
        obj=mesh(pts,faces,dark,.002);obj.data.materials.append(chalk if kind!=7 else pale)
        for p in obj.data.polygons:
            if p.index>=6:p.material_index=1
        shot('chip'+str(kind-5),48,48,296,29)
if 'traps' in args:
    for metal in (False,True):
        for i in (8,0,1,2,3,4,5,6,7):trap(metal,i/8)
if 'stone' in args:
    for k in range(12):stone(k)
