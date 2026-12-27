"""Pack the overhead game views. No resampling or re-encoding of game sheets.
Each attachment keeps its own depth-tested alpha against the underlying rig.
"""
from pathlib import Path
import json, sys, shutil
from PIL import Image

HERE = Path(__file__).resolve().parent
WORK = Path(sys.argv[1])
SRC = Path(sys.argv[2]) if len(sys.argv)>2 else HERE.parent/'soldier'
OUT = HERE/'public'
ART = OUT/'art'
ART.mkdir(parents=True,exist_ok=True)
def read(p):return json.loads(p.read_text())
def write(p,d):p.write_text(json.dumps(d,separators=(',',':')))
def key(clip,i):return 'idle' if ref['clips'][clip][i]=='0' else f'{clip}{i}'
def sheet(name):
    with Image.open(name) as im:
        return im.convert('RGBA')
def dec_detail():
    # Fixed gladius + scutum proof. Composite the original Soldier strips
    # before compression, with the same per-direction order as print-proof.py.
    j=read(SRC/'detail/index.json')
    n=j['size']
    assert j['scale']==1
    kit={'base','skin','tunic','face0','straps','tassets','wraps','belt','helmet','gladius','shield'}
    strips={tag:sheet(WORK/'soldier/inspect'/f'0-{tag}.png') for tag in kit}
    cols=[]
    for f,layers in enumerate(j['cells']['0']):
        target=Image.new('RGBA',(n,n))
        for tag in layers:
            if tag in kit:
                target.alpha_composite(strips[tag],(0,0),(n*f,0,n*(f+1),n))
        cols.append(target)
    return cols,n,j['ppm'],j['ay']

def pack(name,items):
    # Shortest-edge shelf placement. Retain one transparent gutter on every edge.
    x=y=h=w=0
    points=[]
    for im,info in sorted(items,key=lambda t:-t[0].height):
        if x+im.width+2>1610:
            x=0;y+=h;h=0
        h=max(h,im.height+2)
        points.append((im,(x+1,y+1)))
        info[:3]=[name+'.webp',x+1,y+1]
        x+=im.width+2
        w=max(w,x)
    if not items or max(w,y+h)>2048:raise ValueError((name,w,y+h))
    page=Image.new('RGBA',(w,y+h))
    for im,xy in points:page.paste(im,xy)
    path=ART/(name+'.webp')
    page.save(path,lossless=True,method=1,exact=True)
    with Image.open(path) as verify:
        assert verify.convert('RGBA').tobytes()==page.tobytes(),path

def add(target,images,n,ay,ppm):
    for im,values in images:
        bounds=im.getchannel('A').getbbox()
        if not bounds:continue
        x,y,r,b=bounds
        assert 0<x<r<n and 0<y<b<n,(x,y,r,b,n)
        row=[None,0,0,r-x,b-y,x-n//2,y-ay,ppm]
        values.append(row)
        target.append((im.crop(bounds),row))

def export(id,detail=False):
    state='detail' if detail else 'all'
    meta=read(WORK/id/state/'index.json') if id in ('don','tullia') else {}
    tables=book[id]
    clips={'idle':['0']} if detail else meta['clips']
    for clip,keys in clips.items():
        items=[[] for _ in range(8)]
        for i,pose in enumerate(keys):
            if not detail and clip!='idle' and str(pose)=='0':continue
            pose=str(pose)
            tag='detail' if detail else key(clip,i)
            assert tag not in tables
            faces=tables[tag]=[{} for _ in range(8)]
            suffixes=['base']
            if id in ('don','tullia'):suffixes+=['print']
            if id=='don':suffixes+=['game']
            for part in suffixes:
                if id=='decimus':
                    cols,n,ppm,ay=dec_detail()
                else:
                    n,ppm,ay=meta.get('camera',[1024,238,762])
                    file=WORK/id/state/(pose+('' if part=='base' else '-'+part)+'.png')
                    strip=sheet(file)
                    assert strip.size==(n*8,n)
                    cols=[strip.crop((n*f,0,n*(f+1),n)) for f in range(8)]
                for f,img in enumerate(cols):
                    add(items[f],[(img,faces[f].setdefault(part,[]))],n,ay,ppm)
                    if part=='base':assert faces[f][part]
        for f,bucket in enumerate(items):
            pack(f'{id}-{"detail" if detail else clip}-{f}',bucket)

def originals():
    dec=read(SRC/'proof/ultra.json')
    for id in ['aulus','cassius','decimus']:
        for clip,keys in ref['clips'].items():
            for i,pose in enumerate(keys):
                views=[]
                for f in range(8):
                    if id=='decimus':
                        page,x,y,w,h,ax,ay,unit=dec['cells'][id][pose][f]
                        path=SRC/'proof'/dec['pages'][page]['file']
                        assert abs(unit-187.96)<.001
                        dx,dy=-ax,-ay
                    else:
                        url,x,y,w,h,dx,dy=ref['cells'][id][pose][f]
                        path=SRC/url
                    dest=ART/path.name
                    if path not in copied:
                        shutil.copyfile(path,dest)
                        copied.add(path)
                    views.append({'base':[[path.name,x,y,w,h,dx,dy,104]]})
                book[id][key(clip,i)]=views
ref=read(SRC/'references/index.json')
ids=['aulus','tullia','decimus','don','cassius']
book={id:{} for id in ids}
copied=set()
originals()
for id in ids:
    if id in ('tullia','don'):export(id)
    export(id,True)
    assert len(book[id])==70
    print(id,len(book[id]),flush=True)
write(OUT/'views.json',book)
