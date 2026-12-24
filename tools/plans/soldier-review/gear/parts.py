# What each layer of the Soldier costs to download (every layer packed alone, the study's scale and WebP quality), and what other encodings would do.
#   python3 -I parts.py <render dir of bake.js> <scratch dir>      SCALE=.75 (the study) · .524 = the density of today's Enhanced level
import sys,os,io,time
import numpy as np
from PIL import Image,features
from concurrent.futures import ProcessPoolExecutor
R,OUT=sys.argv[1:3];SIZE,SCALE=480,float(os.environ.get('SCALE','.75'));N=round(SIZE*SCALE);ALIAS={'11','19','20'}
LAYERS=['base','skin','tunic','face0','face1','face2','straps','tassets','wraps','belt','greaves','helmet','shield','gladius','pugio']
FR=sorted({f.split('-')[0] for f in os.listdir(R) if f.endswith('-skin.png')}-ALIAS)
clip=lambda f:'walk' if f[0]=='w' else 'idle' if f=='0' else 'strike' if int(f)>=42 else 'block'
def cells(l,frames):
    o=[]
    for f in frames:
        s=Image.open(f'{R}/{f}-{l}.png').convert('RGBA')
        for c in range(8):
            im=s.crop((c*SIZE,0,(c+1)*SIZE,SIZE)).resize((N,N),Image.LANCZOS);b=im.getchannel('A').getbbox()
            if b:o.append(im.crop(b))
    return o
def pack(cs):
    cs=sorted(cs,key=lambda i:-i.height);W=max(256,int(np.sqrt(sum((i.width+1)*(i.height+1) for i in cs))*1.05));x=y=h=0;pos=[]
    for i in cs:
        if x+i.width>W:x,y,h=0,y+h+1,0
        pos.append((x,y));x+=i.width+1;h=max(h,i.height)
    s=Image.new('RGBA',(W,y+h));[s.paste(i,p) for i,p in zip(cs,pos)];return s
def enc(s,**k):b=io.BytesIO();s.save(b,**k);return b.getvalue()
def one(l):
    r={}
    for c in ('idle','walk','strike','block'):
        s=pack(cells(l,[f for f in FR if clip(f)==c]));r[c]=(len(enc(s,format='WEBP',quality=92,method=4)),s.width*s.height*4,len(enc(s,format='AVIF',quality=75,subsampling='4:4:4',speed=6)))
    return l,r
def err(a,b):
    a,b=(np.asarray(i.convert('RGBA'),np.float32) for i in (a,b));sand=np.array([203,179,143],np.float32);o=lambda q:np.concatenate([q[...,:3]*q[...,3:]/255+sand*(1-q[...,3:]/255),q[...,3:]],-1);x,y=o(a),o(b);m=(a[...,3]>0)|(b[...,3]>0);d=np.abs(x-y)[m];return d.mean(),(d.max(1)>32).mean()*100,d.max()
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex:R1=dict(ex.map(one,LAYERS))
    print(f'{len(FR)} distinct poses × 8 facings, scale {SCALE}, WebP 92 · kB per clip');T={};A={}
    for l,r in R1.items():
        t=sum(v[0] for v in r.values())/1000;A[l]=sum(v[2] for v in r.values())/1000;print(f'  {l:8s} total {t:6.0f} kB (AVIF 75: {A[l]:5.0f})   idle {r["idle"][0]/1000:5.0f}  walk {r["walk"][0]/1000:5.0f}  strike {r["strike"][0]/1000:5.0f}  block {r["block"][0]/1000:5.0f}   decoded {sum(v[1] for v in r.values())/2**20:5.1f} MiB   {t/len(FR)/8*1000:.0f} B a view');T[l]=t
    body=sum(T[l] for l in ('base','skin','tunic'));gear=[l for l in LAYERS[6:]];print(f'  body (base with plinth, skin, tunic) {body:.0f} kB · a head {np.mean([T[l] for l in LAYERS[3:6]]):.0f} kB · nine gear pieces {sum(T[l] for l in gear):.0f} kB, {np.mean([T[l] for l in gear]):.0f} each · all {sum(T.values()):.0f} kB')
    print(f'  the same in AVIF 75: body {sum(A[l] for l in ("base","skin","tunic")):.0f} · a head {np.mean([A[l] for l in LAYERS[3:6]]):.0f} · gear {np.mean([A[l] for l in gear]):.0f} each · all {sum(A.values()):.0f} kB')
    if os.environ.get('SHORT'):sys.exit()
    s=pack([c for l in ('skin','tunic','helmet','shield','gladius') for c in cells(l,['47','51','54','59'])]);print(f'\none mixed sheet, {s.width}×{s.height}: size, mean error /255, pixels off by >32, worst channel, decode here')
    opts=[('WebP 92 (the study)',dict(format='WEBP',quality=92,method=4)),('WebP 92, method 6',dict(format='WEBP',quality=92,method=6)),('WebP 85',dict(format='WEBP',quality=85,method=6)),('WebP 80',dict(format='WEBP',quality=80,method=6)),('WebP lossless',dict(format='WEBP',lossless=True,quality=100,method=6))]
    if features.check('avif'):opts+=[(f'AVIF {q} 4:4:4',dict(format='AVIF',quality=q,subsampling='4:4:4',speed=4)) for q in (90,85,80,75,65)]
    for n,k in opts:
        b=enc(s,**k);t=time.time()
        for _ in range(3):Image.open(io.BytesIO(b)).convert('RGBA').load()
        d=(time.time()-t)/3*1000;e=err(s,Image.open(io.BytesIO(b)));print(f'  {n:22s} {len(b)/1000:7.1f} kB   {e[0]:.2f}  {e[1]:.2f}%  {e[2]:.0f}   {d:.0f} ms');open(OUT+'/enc-'+n.split(' (')[0].replace(' ','-').replace(':','')+('.avif' if k['format']=='AVIF' else '.webp'),'wb').write(b)
