# How much of a piece does the rest of the figure hide? A reused view is whole, so whatever stands in front of it (fingers on a grip, a torso, the
# other arm, the shield) has to be drawn over it again. This compares the whole piece (bake-gear.cjs) with Astra's own layer (bake.js), which is
# already cut, and packs the figure's pixels inside the hidden part: the "front" patch a pose and facing would need for that piece.
#   python3 -I hidden.py <gear dir> <render dir of bake.js> [piece…]        SCALE=.75 | .524
import os,sys,io
import numpy as np
from PIL import Image,ImageFilter
from concurrent.futures import ProcessPoolExecutor
G,R=sys.argv[1:3];PIECES=sys.argv[3:] or ['gladius','pugio','helmet','shield','belt'];SIZE,SCALE=480,float(os.environ.get('SCALE','.524'));N=round(SIZE*SCALE)
ALIAS={'11','19','20'};FR=sorted({f.split('-')[0] for f in os.listdir(R) if f.endswith('-skin.png')}-ALIAS)
def pack(cs):
    cs=sorted(cs,key=lambda i:-i.height);W=max(256,int(np.sqrt(sum((i.width+1)*(i.height+1) for i in cs))*1.05));x=y=h=0;pos=[]
    for i in cs:
        if x+i.width>W:x,y,h=0,y+h+1,0
        pos.append((x,y));x+=i.width+1;h=max(h,i.height)
    s=Image.new('RGBA',(W,y+h));[s.paste(i,p) for i,p in zip(cs,pos)];return s
def one(p):
    share,cells,views=[],[],0;front=[l for l in ('base','skin','tunic','face0','straps','tassets','wraps','belt','greaves','helmet','shield','gladius') if l!=p]
    for f in FR:
        whole=np.asarray(Image.open(f'{G}/{f}@{p}-{p}.png').convert('RGBA'))[...,3].astype(np.float32);cut=np.asarray(Image.open(f'{R}/{f}-{p}.png').convert('RGBA'))[...,3].astype(np.float32)
        hid=np.clip(whole-cut,0,255);L=[np.asarray(Image.open(f'{R}/{f}-{l}.png').convert('RGBA')).astype(np.float32) for l in front]
        for c in range(8):
            s=slice(c*SIZE,(c+1)*SIZE);h=hid[:,s];w=whole[:,s].sum();share.append(h.sum()/w if w else 0)
            if (h>64).sum()<12:continue
            # the figure's own visible pixels there: every layer is already cut, so where they meet the covers simply add up
            m=np.asarray(Image.fromarray((h>64).astype(np.uint8)*255).filter(ImageFilter.MaxFilter(3)),np.float32)/255;a=np.zeros((SIZE,SIZE));rgb=np.zeros((SIZE,SIZE,3))
            for q in L:
                q=q[:,s];rgb+=q[...,:3]*q[...,3:]/255;a+=q[...,3]/255
            a1=np.clip(a,0,1)*m;out=np.dstack([np.clip(rgb/np.maximum(a,1e-3)[...,None],0,255),a1*255]).astype(np.uint8)
            im=Image.fromarray(out,'RGBA').resize((N,N),Image.LANCZOS);b=im.getchannel('A').getbbox()
            if b:cells.append(im.crop(b));views+=1
    if not cells:return p,share,0,0,0
    s=pack(cells);buf=io.BytesIO();s.save(buf,format='WEBP',quality=92,method=4);return p,share,views,len(buf.getvalue())/1000,s.width*s.height*4/2**20
if __name__=='__main__':
    with ProcessPoolExecutor(3) as ex:rows=list(ex.map(one,PIECES))
    print(f'{len(FR)} poses × 8 facings = {len(FR)*8} views, patches at scale {SCALE}, WebP 92')
    for p,share,v,kb,mib in rows:
        s=np.array(share)*100;print(f'  {p:8s} hidden: median {np.median(s):4.1f} %, 95th {np.quantile(s,.95):4.1f} %, worst {s.max():4.1f} % of the piece · {(s>1).mean()*100:3.0f} % of views hide more than 1 % · front patches in {v} views: {kb:.0f} kB, {mib:.2f} MiB')
