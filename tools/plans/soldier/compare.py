import sys,json
from pathlib import Path
from PIL import Image
from pack import pack
root=Path(sys.argv[1]);src=root/'render'
meta=json.loads((src/'index.json').read_text())
for n in [1,3]:
    dest=root/('body'+str(n))
    dest.mkdir(exist_ok=True)
    layers=meta['layers'][:n]
    (dest/'index.json').write_text(json.dumps(dict(meta,layers=layers)))
    for f in set(sum(meta['clips'].values(),[])):
        (dest/(f+'-depth.txt')).write_text(('0 '*n**2+'\n')*8)
        if n==3:
            for l in layers:
                img=f+'-'+l+'.png'
                if not (dest/img).exists():(dest/img).symlink_to(src/img)
        else:
            body=Image.open(src/(f+'-base.png'))
            for name in ['skin','tunic']:body.alpha_composite(Image.open(src/(f+'-'+name+'.png')))
            body.save(dest/(f+'-base.png'),compress_level=1)
    pack(dest,root/('comp'+str(n)),.75)
