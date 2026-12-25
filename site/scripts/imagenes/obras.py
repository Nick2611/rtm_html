# Fotos reales de obras: luz, ruido de color, nitidez y encuadre. No agrega ni saca nada de la escena.
import glob, os, numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter
from skimage.restoration import denoise_nl_means
W='/Users/nicolasmendez/Documents/GitHub/rtm_html/.claude/worktrees/astro-continuo'; OUT=W+'/site/src/assets/obras/'; os.makedirs(OUT,exist_ok=True)
C={'conjunto_3_1':(0,.12,1,.95),'conjunto_3_2':(0,.2,1,.92),'conjunto_7_1':(.02,.02,1,.84),'conjunto_7_2':(.16,.05,1,1),'conjunto_7_3':(0,.12,1,.72),'conjunto_7_4':(0,.03,1,.95),
 'proyecto_1':(.04,.03,1,1),'proyecto_2':(.24,.08,.98,.9),'proyecto_3':(0,.26,1,.98),'proyecto_9':(0,0,1,.86),'proyecto_10':(.12,.06,.98,.98),'proyecto_11':(.18,0,1,1),'proyecto_12':(.02,.08,.98,.92),
 'proyecto_14':(.1,.06,.96,.98),'proyecto_16':(.06,.06,1,.92),'proyecto_17':(.12,.08,.96,.94),'conjunto_6_1':(.12,.12,.96,1),'conjunto_6_2':(.12,.08,.96,1),'conjunto_5_3':(.06,0,.96,.8),'conjunto_4_2':(.05,.05,1,1)}
G={'conjunto_5_3':1.45,'conjunto_5_1':1.15,'conjunto_5_2':1.18,'conjunto_5_4':1.2,'proyecto_5':1.4,'proyecto_12':1.35,'proyecto_11':1.15,'conjunto_2_1':1.1,'proyecto_17':1.08,'conjunto_7_1':1.12,'proyecto_18':1.15,'conjunto_7_3':1.18}
for f in sorted(glob.glob(W+'/proyectos_imagenes/*.webp')):
    n=os.path.basename(f)[:-5]; im=Image.open(f).convert('RGB'); w,h=im.size
    if n in C: b=C[n]; im=im.crop((int(b[0]*w),int(b[1]*h),int(b[2]*w),int(b[3]*h)))
    y=np.asarray(im.convert('YCbCr')).astype(float); Y=y[...,0]/255; s=float(np.median(np.abs(Y-gaussian_filter(Y,.8)))*2); 
    if s>.006: Y=denoise_nl_means(Y,h=min(.9*s,.03),sigma=s,patch_size=5,patch_distance=5,fast_mode=True)
    c=np.stack([gaussian_filter(y[...,i],1.4) for i in(1,2)],-1)
    lo,hi=np.percentile(Y,[.4,99.6]); lo=min(lo,.09); hi=max(hi,.82); Y=np.clip((Y-lo*.8)/(hi-lo*.8),0,1.02); g=G.get(n,1); Y=np.clip(Y,0,1)**(1/g)
    Y=Y+.10*(Y-gaussian_filter(Y,18))*(1-np.abs(2*Y-1)**2)      # contraste local suave
    c=128+(c-128)*(1.06 if g==1 else 1.12)
    o=Image.fromarray(np.dstack([Y*255,c]).round().clip(0,255).astype(np.uint8),'YCbCr').convert('RGB').filter(ImageFilter.UnsharpMask(1.1,55,2)); o.save(OUT+n+'.webp',quality=88,method=6); print(n,im.size,round(s,4),end=' | ')
