"""Original Arena props. blender -b -t 2 -P bake.py -- /tmp/sand
Orthographic 2:1 board. Keep source masters out of the game payload."""
import bpy as b, sys, os
from math import sin, cos, pi, tau, radians, sqrt
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
out=args[0]
os.makedirs(out,exist_ok=True)
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=24
sc.cycles.max_bounces=4
sc.cycles.use_denoising=False
sc.render.film_transparent=True
sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.world=b.data.worlds.new('Sky')
sc.world.color=(.15,.17,.21)
def light(x,y,z,energy,color,sz):
    b.ops.object.light_add(type='AREA',location=(x,y,z))
    ob=b.context.object
    ob.rotation_euler=(Vector((0,0,.3))-ob.location).to_track_quat('-Z','Y').to_euler()
    ob.data.energy=energy
    ob.data.color=color
    ob.data.size=sz
light(-3,-3,5,355,(1,.86,.64),1.5)
light(1,2,3,275,(1,.83,.57),1.4)
light(2,-3,1.5,50,(.6,.76,1),3)
b.ops.object.camera_add()
cam=sc.camera=b.context.object
cam.data.type='ORTHO'
cam.rotation_euler=(pi/3,0,0)
def shot(name,w,h,px,anchor):
    cam.data.ortho_scale=max(w,h)/px
    cam.location=(0,-8.66025,5+(anchor-h/2)/px/.8660254)
    sc.render.resolution_x=w
    sc.render.resolution_y=h
    sc.render.filepath=os.path.join(out,name+'.png')
    b.ops.render.render(write_still=True)
def clear():
    for ob in list(sc.objects):
        if ob.type=='MESH':b.data.objects.remove(ob,do_unlink=True)
def material(name,a,z,metal=0,rough=.55,freq=12):
    m=b.data.materials.new(name)
    m.use_nodes=True
    nodes=m.node_tree.nodes
    link=m.node_tree.links.new
    shader=nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value=rough
    shader.inputs['Metallic'].default_value=metal
    noise=nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=freq
    noise.inputs['Detail'].default_value=6
    noise.inputs['Roughness'].default_value=.72
    link(nodes.new('ShaderNodeTexCoord').outputs['Object'],noise.inputs['Vector'])
    ramp=nodes.new('ShaderNodeValToRGB')
    for e,pos,v in zip(ramp.color_ramp.elements,[.31,.64],[a,z]):
        e.position=pos
        e.color=tuple((i/255)**2.2 for i in bytes.fromhex(v))+(1,)
    link(noise.outputs['Fac'],ramp.inputs[0])
    link(ramp.outputs[0],shader.inputs['Base Color'])
    bump=nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=.29
    bump.inputs['Distance'].default_value=.0025
    link(noise.outputs['Fac'],bump.inputs['Height'])
    link(bump.outputs['Normal'],shader.inputs['Normal'])
    return m
pale=material('travertine','ab8157','fff1c7')
dark=material('weathered edges','66432c','d8b280')
rose=material('red porphyry','390f0a','9e3121',.1)
gold=material('gilt','9f4d15','ffda79',.66,.32)
bronze=material('aged bronze','382018','ac7029',.62,.38)
iron=material('forged iron','191c21','6c6b67',.64,.38)
silver=material('polished edges','4b4340','b8bfc6',.68,.31)
black=material('shadow','030206','100807',0,1)
black.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=0
wood=material('timber','1b0807','7f4320',0,.78,9)
clay=material('fired clay','942609','f1712d',.12,.38)
glaze=material('black slip','08121d','213339',.28,.34)
def finish(ob,m,bev=0):
    ob.data.materials.append(m)
    if bev:
        mod=ob.modifiers.new('Soft edges','BEVEL')
        mod.width=bev
        mod.segments=3
        mod.harden_normals=True
    return ob
def mesh(pts,faces,m,bev=0):
    data=b.data.meshes.new(m.name)
    data.from_pydata(pts,[],faces)
    data.update()
    ob=b.data.objects.new(m.name,data)
    sc.collection.objects.link(ob)
    return finish(ob,m,bev)
def box(x,y,z,w,d,h,m,bev=0,rot=0):
    b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
    ob=b.context.object
    for v in ob.data.vertices:
        v.co.x*=w;v.co.y*=d;v.co.z*=h
    ob.rotation_euler.z=rot
    return finish(ob,m,bev)
def disk(z,r,h,m,bev=0,x=0,y=0,n=72):
    b.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=h,location=(x,y,z))
    return finish(b.context.object,m,bev)
def ring(z,r,t,m):
    b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=80,minor_segments=12,location=(0,0,z))
    return finish(b.context.object,m)
def bead(x,y,z,r,m):
    b.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=r,location=(x,y,z))
    return finish(b.context.object,m)
def belt(r,z,t,m,n=24):
    for j in range(n):
        a=tau*j/n
        bead(r*sin(a),-r*cos(a),z,t,m)
def turn(profile,m,flutes=0):
    pts=[]; faces=[];n=240 if flutes else 80
    for k,(z,r) in enumerate(profile):
        for j in range(n):
            a=tau*j/n
            u=r if not flutes else r-.016*(abs(sin(a*flutes/2))**.56)
            pts.append((u*cos(a),u*sin(a),z))
            if k:
                i=(k-1)*n+j;v=(k-1)*n+(j+1)%n
                faces.append((i,v,v+n,i+n))
    mesh(pts,faces,m)
def pillar():
    for z,r,h,m in [(0.025,.245,.05,dark),(.067,.225,.04,pale),(.103,.211,.034,bronze),(.148,.186,.057,pale),
                    (.192,.168,.04,gold),(1.14,.158,.04,bronze),(1.23,.183,.081,rose),(1.293,.218,.043,pale),
                    (1.326,.242,.03,bronze),(1.371,.248,.062,pale),(1.405,.195,.008,dark),(1.412,.154,.01,pale)]:
        disk(z,r,h,m,.006)
    turn([(.19,.173),(.38,.169),(.84,.16),(1.14,.152)],pale,18)
    turn([(1.14,.146),(1.16,.153),(1.19,.184),(1.21,.183)],pale)
    for z,r,t,m in [(.04,.232,.009,pale),(.11,.205,.008,gold),(.133,.193,.021,pale),(.205,.17,.006,dark),
                     (1.115,.152,.01,gold),(1.15,.156,.007,gold),(1.2,.185,.008,bronze),(1.272,.19,.009,gold),
                     (1.317,.233,.008,gold),(1.403,.201,.006,gold),(1.411,.14,.004,bronze)]:
        ring(z,r,t,m)
    belt(.179,1.237,.022,gold,16)
    belt(.222,1.299,.008,dark,40)
    shot('column',192,512,320,440)
def amphora():
    disk(.035,.164,.07,glaze,.015)
    ring(.06,.152,.012,gold)
    turn([(.06,.12),(.09,.139),(.155,.202),(.274,.281),(.39,.30),(.496,.286),(.585,.234),(.665,.126),(.801,.113),(.844,.158),(.866,.141),(.84,.11),(.79,.094)],clay)
    disk(.797,.11,.008,black)
    ring(.85,.14,.025,glaze)
    ring(.861,.155,.01,gold)
    turn([(.274,.284),(.39,.304),(.496,.29)],glaze)
    for z,r in [(.233,.262),(.274,.284),(.496,.29),(.532,.27),(.666,.133),(.772,.119)]:
        ring(z,r,.009,gold)
    for side in (1,-1):
        path=[(.13,.789),(.188,.81),(.249,.808),(.29,.782),(.312,.731),(.305,.681),(.255,.589),(.255,.54)]
        pts=[];faces=[]
        for i,(x,z) in enumerate(path):
            a,q=path[max(0,i-1)];d,v=path[min(len(path)-1,i+1)]
            normal=Vector((v-q,a-d)).normalized()
            for j in range(12):
                t=tau*j/12
                pts.append((side*x+.033*cos(t)*normal.x,.037*sin(t),z+side*.033*cos(t)*normal.y))
                if i:
                    k=(i-1)*12+j;u=(i-1)*12+(j+1)%12
                    faces.append((k,u,u+12,k+12))
        mesh(pts,faces,bronze,.005)
        bead(side*.24,0,.565,.039,gold)
    for j in range(12):
        a=tau*j/12; r=.303
        ob=box(r*sin(a),-r*cos(a),.385,.087,.012,.087,gold,.006,a)
        ob.rotation_euler.y=pi/4
        bead(.311*sin(a),-.311*cos(a),.385,.022,clay)
    shot('cup',192,192,192,166)
def wedge(a,u,r,s,h,m):
    pts=[(d*cos(t),d*sin(t),z) for z in (-.025,h) for t,d in [(a,r),(a,s),(u,s),(u,r)]]
    mesh(pts,[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,4+(i+1)%4,4+i) for i in range(4)],m,.005)
def tunnels():
    disk(-.02,.298,.022,black)
    ring(0,.319,.019,bronze)
    for i in range(16):
        a=tau*i/16-pi/16
        wedge(a+.006,a+pi/8-.006,.247,.333,.042 if i%4 else .056,dark if i%4 else pale)
        if not i%4: disk(.058,.023,.009,bronze,.003,.285*cos(a+pi/16),.285*sin(a+pi/16),8)
    ring(.042,.245,.011,gold)
    disk(.001,.245,.023,black)
    for i in range(5):
        y=.19-.051*i
        box(0,y,.016,.39-.039*i,.041,.009,bronze if i==0 else black,.003)
        box(0,y-.018,.021,.383-.033*i,.007,.004,dark if i<3 else iron)
    for x in (-.208,.208):
        bead(x,.035,.029,.022,gold)
    shot('open',256,160,352,88)
    for i in range(-3,4):
        x=i*.065
        box(x,0,.035,.061,2*sqrt(.052-x*x),.024,wood,.004)
    for y in (-.128,.128):
        box(0,y,.055,.393,.046,.023,iron,.004)
        for i in [-2,-1,1,2]:bead(.076*i,y,.067,.009,gold)
    box(0,0,.065,.038,.37,.019,bronze,.004)
    disk(.078,.065,.025,bronze,.005,n=8)
    ring(.099,.041,.012,gold)
    shot('door',256,160,352,88)
    for a in (pi/4,-pi/4):
        box(0,0,.116,.537,.056,.03,rose,.004,a)
        for s in (-.23,.23):bead(s*cos(a),s*sin(a),.133,.012,gold)
    disk(.14,.048,.033,gold,.003,n=8)
    shot('sealed',256,160,352,88)
def plate(body,edge,name):
    disk(0,.363,.05,body,.009)
    disk(.03,.327,.027,body,.005)
    ring(.026,.352,.014,edge);ring(.044,.302,.008,edge)
    belt(.336,.03,.012,edge,20)
    for i in range(7):
        a=tau*i/6;r=.201 if i!=6 else 0
        x,y=r*cos(a),r*sin(a)
        disk(.048,.068,.012,edge,.005,x,y,8)
        disk(.055,.051,.009,black,.003,x,y,8)
    shot(name,256,160,320,84)
for name,fn in [('pillar',pillar),('amphora',amphora),('tunnels',tunnels),('iron',lambda:plate(iron,silver,'iron')),('bronze',lambda:plate(bronze,gold,'bronze'))]:
    if len(args)==1 or name in args[1:]:
        clear();fn()
