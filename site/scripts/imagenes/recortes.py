"""Recorta el fondo de cada foto de producto del catálogo. Los píxeles del equipo son los de la foto original."""
import json, sys, pathlib
from PIL import Image
from rembg import remove, new_session
repo, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
only = sys.argv[3:]
rutas = []
for c in json.load(open(repo/'data/products.json'))['categories']:
    for s in c.get('subcategories') or []:
        for m in s.get('models') or []:
            for r in [m['image'], *[(i if isinstance(i, str) else i.get('src')) for i in (m.get('images') or m.get('gallery') or [])]]:
                if r and r not in rutas: rutas.append(r)
if only: rutas = [r for r in rutas if any(o in r for o in only)]
sess = new_session('birefnet-general')
for i, r in enumerate(rutas):
    dst = out/pathlib.Path(r).with_suffix('.webp')
    if dst.exists(): continue
    im = Image.open(repo/r).convert('RGB')
    cut = remove(im, session=sess, post_process_mask=False)
    a = cut.getchannel('A'); box = a.point(lambda v: 255 if v > 12 else 0).getbbox()
    if box: cut = cut.crop(box)
    dst.parent.mkdir(parents=True, exist_ok=True)
    cut.save(dst, quality=90, method=6)
    print(i+1, len(rutas), r, im.size, '->', cut.size, flush=True)
