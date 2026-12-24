# How many stored views does a rigid piece need, if every pose reuses the nearest one with a 2-D transform (what ctx.setTransform does for free)?
# Input: bake-gear.cjs's strips (each piece alone, true render of every pose × facing) and Astra's sockets.json. No fitting to the pictures:
# the linear part of the transform comes from the socket matrices alone. FIT=1 (default) lets the packer correct the position once per pose and
# facing (two numbers, known offline: the silhouettes' centres are laid on each other); FIT=0 places by the socket only.
#   python3 -I reuse.py <gear dir> <sockets.json> <out dir> [piece…]
import json,sys,os,time
import numpy as np
from PIL import Image,ImageDraw
from concurrent.futures import ProcessPoolExecutor
G,SOCK,OUT=sys.argv[1:4];PIECES=sys.argv[4:] or ['gladius','pugio','helmet','shield'];os.makedirs(OUT,exist_ok=True)
SIZE,PPM,SCALE=480,149,.75;N=int(SIZE*SCALE);SOCKET={'gladius':'R','pugio':'R','helmet':'head','shield':'shield','belt':'waist','straps':'chest','face0':'head','face1':'head','face2':'head','greaveL':('legs',0),'greaveR':('legs',1)}
mat=lambda f,p:sock[f][SOCKET[p]] if isinstance(SOCKET[p],str) else sock[f][SOCKET[p][0]][SOCKET[p][1]]
FIT=os.environ.get('FIT','1')=='1';SAND=np.array([203,179,143],np.float32);sock=json.load(open(SOCK));ALIAS={'11':'0','19':'18','20':'18'}
FR=[f for f in sock if f not in ALIAS]
def local(p,yaw):
    c,s=np.cos(yaw),np.sin(yaw);return np.array([c*p[0]-s*p[2],p[1],s*p[0]+c*p[2]])
def view(m,col):
    yaw=col*np.pi/4;R=np.stack([local((1,0,0),yaw),local((0,-.8660254,.5),yaw)])*PPM*SCALE;M=np.array(m,float).reshape(4,3)
    return R@M[:3].T,R@M[3],M[:3]@local((0,.5,.8660254),yaw)      # 2×3 axes on screen, origin on screen, eye in the piece's own axes
def load(piece):
    cells,S,O,E,names=[],[],[],[],[]
    for f in FR:
        strip=Image.open(f'{G}/{f}@{piece}-{piece}.png').convert('RGBA')
        for c in range(8):
            im=strip.crop((c*SIZE,0,(c+1)*SIZE,SIZE)).resize((N,N),Image.LANCZOS);b=im.getchannel('A').getbbox()
            s,o,e=view(mat(f,piece),c);cells.append((im.crop(b),b));S.append(s);O.append(o);E.append(e);names.append(f'{f}/{c}')
    S,O,E=map(np.array,(S,O,E))
    # shape of the piece (second moments C, centre c) and the constant page offset, from the silhouettes: 3 numbers a view, 6 + 5 unknowns
    M,cen=[],[]
    for im,b in cells:
        a=np.asarray(im.getchannel('A'),np.float64)/255;y,x=np.mgrid[:a.shape[0],:a.shape[1]];w=a.sum();mx,my=(a*x).sum()/w,(a*y).sum()/w
        cen.append((mx+b[0]+.5,my+b[1]+.5));M.append(((a*(x-mx)**2).sum()/w,(a*(x-mx)*(y-my)).sum()/w,(a*(y-my)**2).sum()/w))
    A,B=[],[]
    for s,m in zip(S,M):
        for (p,q),v in zip(((0,0),(0,1),(1,1)),m):
            r=[s[p,i]*s[q,j]+(s[p,j]*s[q,i] if i!=j else 0) for i,j in ((0,0),(1,1),(2,2),(0,1),(0,2),(1,2))];A.append(r);B.append(v)
    k=np.linalg.lstsq(np.array(A),np.array(B),rcond=None)[0];C=np.array([[k[0],k[3],k[4]],[k[3],k[1],k[5]],[k[4],k[5],k[2]]])
    w,V=np.linalg.eigh(C);C=(V*np.maximum(w,w.max()*1e-3))@V.T
    off=np.array([SIZE/2,386-3.2*1.85/32.5*PPM*.8660254])*SCALE       # raster.cpp's camera: centre column, floor line
    b=(np.array(cen)-O-off).ravel();c=np.linalg.lstsq(S.reshape(-1,3),b,rcond=None)[0];res=np.abs(S.reshape(-1,3)@c-b)
    return dict(cells=cells,S=S,E=E,O=O+off,C=C,c=c,names=names,cen=np.array(cen),fit=(res.mean(),res.max()))
def over(im):
    a=np.asarray(im,np.float32);al=a[...,3:]/255;return np.concatenate([a[...,:3]*al+SAND*(1-al),a[...,3:]],-1)
def warp(D,i,j,box):
    Si,Sj,C=D['S'][i],D['S'][j],D['C'];A=Si@C@Sj.T@np.linalg.inv(Sj@C@Sj.T);t=D['cen'][i]-A@D['cen'][j] if FIT else Si@D['c']+D['O'][i]-A@(Sj@D['c']+D['O'][j])
    I=np.linalg.inv(A);im,b=D['cells'][j]                       # output pixel → source pixel, both at pixel centres
    org=np.array([box[0],box[1]],float);k=I@(org-t)-np.array([b[0],b[1]],float)
    return im.transform((box[2]-box[0],box[3]-box[1]),Image.AFFINE,(I[0,0],I[0,1],k[0],I[1,0],I[1,1],k[1]),Image.BICUBIC),A
def err(D,i,j):
    im,b=D['cells'][i];box=(max(0,b[0]-6),max(0,b[1]-6),min(N,b[2]+6),min(N,b[3]+6));w,A=warp(D,i,j,box)
    sv=np.linalg.svd(A,compute_uv=False)
    if sv[0]>1.8:return 99.,1.
    t=Image.new('RGBA',w.size);t.paste(im,(b[0]-box[0],b[1]-box[1]));x,y=over(t),over(w);m=(x[...,3]>0)|(y[...,3]>2);d=np.abs(x-y)[m]
    return float(d.mean()),float((d.max(1)>32).mean())
D=None
def init(p):
    global D;D=load(p)
def row(i):return [err(D,i,j) for j in range(len(D['cells']))]
def pick(E,cand,rows,K):
    best=np.full(len(rows),1e9);S=[];out=[]
    for _ in range(K):
        gain=np.minimum(best[:,None],E[np.ix_(rows,cand)]).sum(0);j=int(np.argmin(gain));S.append(cand[j]);best=np.minimum(best,E[rows,cand[j]]);out.append(best.copy())
    return S,out
def webp(D,ids):                                               # simple shelf packing, the study's WebP quality
    c=sorted((D['cells'][i][0] for i in ids),key=lambda im:-im.height);W=max(256,int(np.sqrt(sum(im.width*im.height for im in c))*1.1));x=y=h=0;pos=[]
    for im in c:
        if x+im.width>W:x,y,h=0,y+h+1,0
        pos.append((x,y));x+=im.width+1;h=max(h,im.height)
    s=Image.new('RGBA',(W,y+h));[s.paste(im,p) for im,p in zip(c,pos)];f=OUT+'/_t.webp';s.save(f,quality=92,method=4);return os.path.getsize(f),W*(y+h)*4
if __name__=='__main__':
    rep={}
    for piece in PIECES:
        t=time.time();init(piece);n=len(D['cells'])
        with ProcessPoolExecutor(4,initializer=init,initargs=(piece,)) as ex:R=np.array(list(ex.map(row,range(n),chunksize=8)),np.float32)
        E,P=R[...,0],R[...,1];rows=np.arange(n);S,_=pick(E,list(range(n)),rows,96)
        full,_=webp(D,range(n));print(f'\n== {piece}: {n} true views (32 poses × 8 facings), all of them {full/1000:.0f} kB · socket → picture fit {D["fit"][0]:.2f} px mean, {D["fit"][1]:.2f} worst · {time.time()-t:.0f} s')
        print('   stored views   mean error /255        pixels off by >32        within Astra\'s own limit (mean ≤3, ≤2 %)   sheet')
        rep[piece]={'all_kB':full/1000}
        for K in (8,12,16,24,32,48,64,96):
            ch=S[:K];j=np.array(ch)[np.argmin(E[:,ch],1)];e,p=E[rows,j],P[rows,j];kb,mem=webp(D,ch);ok=((e<=3)&(p<=.02)).mean()
            print(f'   {K:3d}            med {np.median(e):5.2f} p95 {np.quantile(e,.95):5.2f} worst {e.max():5.2f}   med {100*np.median(p):4.1f}% p95 {100*np.quantile(p,.95):4.1f}% worst {100*p.max():4.1f}%   {100*ok:3.0f}% of views      {kb/1000:5.1f} kB, {mem/2**20:.2f} MiB')
            rep[piece][K]=dict(mean=[float(np.median(e)),float(np.quantile(e,.95)),float(e.max())],off=[float(np.median(p)),float(np.quantile(p,.95)),float(p.max())],ok=float(ok),kB=kb/1000,MiB=mem/2**20)
        # poses it has not seen: choose from walk + strike, use on the block
        blk=[i for i,x in enumerate(D['names']) if x.split('/')[0] in ('15','17','18','21','22','24','27','29','31','33')];oth=[i for i in rows if i not in blk]
        for K in (16,32,64):
            ch,_=pick(E,oth,np.array(oth),K);j=np.array(ch)[np.argmin(E[np.ix_(blk,ch)],1)];e,p=E[blk,j],P[blk,j];print(f'   views chosen without the block clip, used on it: {K} → mean med {np.median(e):.2f} worst {e.max():.2f} · off med {100*np.median(p):.1f}% worst {100*p.max():.1f}%')
        # the hybrid: true views for what stands still or walks, reused ones only inside the quick strike and block frames (46-96 ms each)
        slow=[i for i,x in enumerate(D['names']) if x[0]=='w' or x.split('/')[0]=='0'];quick=[i for i in rows if i not in slow];j=np.array(slow)[np.argmin(E[np.ix_(quick,slow)],1)];e,p=E[quick,j],P[quick,j];kb,mem=webp(D,slow)
        print(f'   idle + walk true ({len(slow)} views, {kb/1000:.0f} kB), strike + block reuse them: mean med {np.median(e):.2f} p95 {np.quantile(e,.95):.2f} worst {e.max():.2f} · off med {100*np.median(p):.1f}% p95 {100*np.quantile(p,.95):.1f}%')
        ex=[i for i in quick];add,_=pick(np.minimum(E[:,ex],E[:,slow].min(1)[:,None]),list(range(len(ex))),np.array(quick),48)
        for K in (16,32,48):
            ch=slow+[ex[a] for a in add[:K]];j=np.array(ch)[np.argmin(E[np.ix_(quick,ch)],1)];e,p=E[quick,j],P[quick,j];kb,mem=webp(D,ch);print(f'     … plus {K} strike/block views ({len(ch)} views, {kb/1000:.0f} kB): mean med {np.median(e):.2f} p95 {np.quantile(e,.95):.2f} worst {e.max():.2f} · off med {100*np.median(p):.1f}% p95 {100*np.quantile(p,.95):.1f}%')
        for K in (16,48):                                       # pictures: median, p95, worst
            ch=S[:K];j=np.array(ch)[np.argmin(E[:,ch],1)];e=E[rows,j];o=np.argsort(e);show=[o[n//2],o[int(n*.8)],o[int(n*.95)],o[-1]];W=Image.new('RGB',(4*3*150,170),(203,179,143));d=ImageDraw.Draw(W)
            for a,i in enumerate(show):
                im,b=D['cells'][i];cx,cy=(b[0]+b[2])//2,(b[1]+b[3])//2;h=max(b[2]-b[0],b[3]-b[1])//2+5;box=(cx-h,cy-h,cx+h,cy+h);t=Image.new('RGBA',(2*h,2*h));t.paste(im,(b[0]-box[0],b[1]-box[1]));w,_=warp(D,i,j[i],box)
                x,y=over(t)[...,:3],over(w)[...,:3];df=np.clip(np.abs(x-y)*4,0,255)
                for q,z in enumerate((x,y,df)):W.paste(Image.fromarray(z.astype(np.uint8)).resize((148,148),Image.LANCZOS),(a*450+q*150,20))
                d.text((a*450+4,4),f'{piece} K={K} {D["names"][i]} err {e[i]:.1f}: true | reused | diff x4',fill=(40,20,10))
            W.save(f'{OUT}/{piece}-{K}.png')
    json.dump(rep,open(OUT+'/reuse.json','w'),indent=1)
