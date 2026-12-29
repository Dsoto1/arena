"""Bake two articulated serpents. A row is a single pose from eight cameras."""
import runpy,sys,os
sys.argv.append('props468')
globals().update({k:v for k,v in runpy.run_path('tools/plans/arena-life/props/bake.py').items() if not k.startswith('_')})
sc.cycles.samples=int(os.environ.get('SAMPLES','6'))
sc.cycles.max_bounces=2
sc.render.use_persistent_data=True
jade=material('olive scales','0b2621','68903f',.14,.35,38)
amber=material('ochre scales','9b5310','ffcf5b',.1,.42,28)
rust=material('copper scales','631408','e67027',.13,.35,48)
ivory=material('warm ivory','dfa954','fff2c7',0,.45,32)
pitch=material('obsidian','050609','201b16',.1,.35)
wine=material('maw','45020c','b30931')
iris=material('iris','ff7014','fff760',.2,.2)
def oval(pos,dim,mat,tilt=0):
    ob=bead(*pos,1,mat)
    ob.scale=dim
    ob.rotation_euler.x=tilt
    for p in ob.data.polygons:p.use_smooth=True
def tip(a,z,r,mat):
    a,z=Vector(a),Vector(z)
    b.ops.mesh.primitive_cone_add(vertices=10,radius1=r,radius2=.001,depth=(z-a).length,location=(a+z)/2)
    ob=b.context.object
    ob.rotation_euler=(z-a).to_track_quat('Z','Y').to_euler()
    finish(ob,mat)
def snake(cobra,frame):
    clear()
    phase=(frame-1)*tau/6 if 1<=frame<=6 else 0
    walk=1<=frame<=6
    strike=[-.23,.24,1,.62,.14][frame-7] if 7<=frame<=11 else 0
    recoil=[1,.67,.21][frame-12] if 12<=frame<=14 else 0
    fall=[.08,.29,.68,.92,1][frame-15] if frame>=15 else 0
    skin=jade if cobra else rust
    blot=amber if cobra else ivory
    path=[]
    # A lifted second loop lets the neck break clear of the coils.
    for i in range(125):
        t=i/124
        a=(t-1)*tau*1.55+pi
        r=.285-.153*t+.05*fall*t
        x=cos(a)*r+.025
        y=sin(a)*r*.94+.018
        if walk:
            x+=.045*sin(phase+t*8)
            y+=.036*cos(phase+t*8)
        rad=.058*(.12+.88*min(1,t*3.5))*(1-.17*t)
        path.append((Vector((x,y,rad+.078*max(0,(t-.52)/.48)+.003)),rad,rad))
    base=path[-1][0]
    head=Vector((.046-.115*recoil+(.052*sin(phase) if walk else 0),-.106-.328*strike+.09*recoil,(.499 if cobra else .425)-.155*max(0,strike)-.046*recoil))
    head=head.lerp(Vector((.248,-.103,.047)),fall)
    a=base+Vector((.035,-.236,.094))
    d=head+Vector((-.053,.276,.098*strike+.01))
    for i in range(1,51):
        t=i/50
        center=base*(1-t)**3+3*a*t*(1-t)**2+3*d*t*t*(1-t)+head*t**3
        width=.047-.01*sin(pi*t)
        hood=(max(0,1-((t-.67)/.24)**2)**.64)*(1-.67*max(0,strike)-.85*fall)
        path.append((center,width+(.095 if cobra else .008)*hood,width-.01*hood))
    pts=[];faces=[];mats=[];n=24
    for i,(p,w,h) in enumerate(path):
        t=(path[min(i+1,len(path)-1)][0]-path[max(0,i-1)][0]).normalized()
        # Keep the lateral axis continuous through the upright hood.
        side=t.cross(Vector((0,0,1))).normalized() if i<=124 else (side-side.dot(t)*t).normalized()
        if i>124:
            v=Vector((-1,0,0))
            side=side.lerp((v-v.dot(t)*t).normalized(),.16).normalized()
        up=side.cross(t)
        for j in range(n):
            a=j*tau/n
            u=cos(a); v=sin(a)
            pts.append(p+(w*u*side+h*v*up)*(1+.019*((i+j)%2)))
            if not i:continue
            k=n*(i-1)+j;l=n*(i-1)+(j+1)%n
            faces.append((k,k+n,l+n,l))
            stripe=(i+int(3*abs(u)))%13
            c=0
            if v<-.52:c=1 if i%4 else 3
            elif cobra:
                if i>153 and i<171:c=2 if abs(u)>.63 else 3
                elif stripe<6:c=2 if 0<stripe<5 else 3
            elif abs((i%12)-6)+abs(u)*4.6<5.6:c=2 if abs((i%12)-6)+abs(u)*4.6<4.3 else 1
            elif i%6==0 and v<.35:c=2
            mats.append(c)
    ob=mesh(pts,faces,skin)
    for m in (ivory,pitch,blot):ob.data.materials.append(m)
    for p,c in zip(ob.data.polygons,mats):
        p.use_smooth=True;p.material_index=c
    gape=max(0,strike)
    def pos(x,y,z):return head+Vector((x,y,z))
    broad=.082 if cobra else .097
    oval(pos(0,-.016,.006),(broad,.086,.049),skin)
    oval(pos(0,-.071,.001),(.058,.065,.037),skin)
    oval(pos(0,-.066,-.034-.029*gape),(.057,.074,.016+.023*gape),pitch if not gape else wine)
    oval(pos(0,-.06,-.046-.034*gape),(.055,.074,.013),ivory,.57*gape)
    for j in (-1,1):
        oval(pos(j*.056,-.076,.016),(.017,.023,.019),pitch)
        if fall<.7:
            oval(pos(j*.063,-.087,.02),(.012,.015,.012),iris)
            oval(pos(j*.07,-.095,.023),(.004,.006,.01),black)
        oval(pos(j*.049,-.063,.034),(.028,.046,.012),skin,-.1)
        oval(pos(j*.024,-.122,.017),(.008,.007,.004),black)
        if not cobra:tip(pos(j*.051,-.061,.04),pos(j*.069,-.04,.088),.018,ivory)
        else:oval(pos(j*.037,-.009,.048),(.01,.033,.005),amber)
        if gape>.2:tip(pos(j*.035,-.114,-.012),pos(j*.031,-.121,-.011-.056*gape),.012,ivory)
    if fall<.45 and gape<.4:
        tip(pos(0,-.127,-.028),pos(.008,-.209,-.021),.007,wine)
        for j in (-1,1):tip(pos(.006,-.191,-.022),pos(.008+j*.022,-.235,-.018),.004,wine)
    b.ops.object.select_all(action='DESELECT')
    for ob in sc.objects:
        if ob.type=='MESH':ob.select_set(True)
    b.context.view_layer.objects.active=b.context.selected_objects[0]
    b.ops.object.join()
    b.ops.object.origin_set(type='ORIGIN_CURSOR')
    root=b.context.object
    for i in range(8):
        ob=root if i==0 else root.copy()
        if i:sc.collection.objects.link(ob)
        ob.rotation_euler.z=i*tau/8
        ob.location.x=(i-3.5)*1.25
    shot(('glykon' if cobra else 'arenosus')+str(frame),8*280,224,224,154)
for i in (range(20) if 'all' in args else [0,9,19]):
    for cobra in (True,False):snake(cobra,i)
