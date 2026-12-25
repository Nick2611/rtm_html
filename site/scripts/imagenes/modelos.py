# Catálogo: saca el fondo y pone la señal de RTM en las pantallas. modelos.py [filtro]
import sys, os, glob, numpy as np
from PIL import Image
from scipy.ndimage import label, gaussian_filter, binary_erosion, map_coordinates, minimum_filter
from escenas import homog, load
S=os.path.dirname(os.path.abspath(__file__)); W='/Users/nicolasmendez/Documents/GitHub/rtm_html/.claude/worktrees/astro-continuo'; OUT=W+'/site/src/assets/modelos/'
P='imagenes_productos/'; R='imagenes_productos_restantes/'
A=[(365.6,226.6),(738,273),(736.5,645.5),(365.5,746.7)]; B=[(37.8,48),(345,37.7),(346.7,470),(37.8,451)]; C=[(105.6,20.6),(547,45),(543.4,519.5),(105.6,549)]
# ruta: (cuadrilátero de la pantalla, señal, cuadro, fondo blanco o alfa propia)
Q={
 P+'pantallas_led/indoor/IFI960.webp':([(0,252),(1290,252),(1290,946),(0,946)],'apaisada',0,'blanco'),
 P+'pantallas_led/indoor/RI640.webp':(A,'cuadro',0,'blanco'), P+'pantallas_led/outdoor/RE640.webp':(A,'cuadro',95,'blanco'),
 P+'pantallas_led/indoor/RI960.webp':(B,'cuadro',30,'blanco'), P+'pantallas_led/outdoor/RE960.webp':(B,'cuadro',120,'blanco'),
 P+'pantallas_led/outdoor/VP960.webp':(C,'cuadro',10,'blanco'),
 P+'totems/indoor/TI520.webp':([(382.5,147),(685,95),(682.5,978),(382.5,941)],'vertical',0,'blanco'), P+'totems/indoor/TI520-2.webp':([(439.5,81),(721.5,146),(721.5,914),(439.5,959)],'vertical',0,'blanco'),
 P+'totems/indoor/TI640.webp':([(217,61),(772,61),(772,1381),(217,1381)],'vertical',40,'blanco'),
 R+'RI-RO-500/mmexport1779842190832.webp':([(24,411),(675,339),(675,1128),(24,1041)],'cuadro',0,'blanco'),
 R+'RIC-ROC-1000/mmexport1779915683497.webp':([(156,171),(717,93),(717,1392),(156,1314)],'vertical',0,'blanco'),
 R+'RIC-ROC-500/mmexport1779915694134.webp':([(792,351),(1404,429),(1404,1020),(792,1092)],'cuadro',60,'blanco'),
 P+'totems/outdoor/TE960-S.webp':([(55.5,42.5),(332.5,42.5),(331.5,522.5),(50.5,522.5)],'vertical',0,'alfa'),
 P+'totems/outdoor/TE960-S-2.webp':([(99,53),(148,84),(149,533),(100,535)],'vertical',0,'alfa'),
 P+'totems/outdoor/TE960-D.webp':([(25,107),(190,61),(187,615),(28,611)],'vertical',0,'alfa'),
}
LIMPIAR={P+'pantallas_led/indoor/IFI960.webp':'lb',P+'pantallas_led/outdoor/VP960.webp':'trb',P+'pantallas_led/indoor/RI640.webp':'trb',P+'pantallas_led/outdoor/RE640.webp':'trb',P+'pantallas_led/indoor/RI960.webp':'tlb',P+'pantallas_led/outdoor/RE960.webp':'tlb'}
BORRAR={P+'pantallas_led/indoor/RI960.webp':(346,440,428,511),P+'pantallas_led/outdoor/RE960.webp':(346,440,428,511)}
def fondo(a,todo=False):
    mn,mx=a.min(2),a.max(2); near=(mn>236)|((mn>150)&(mx-mn<10)); L,n=label(near); ids=np.unique(np.r_[L[0],L[-1],L[:,0],L[:,-1]]); bg=np.isin(L,ids[ids>0])&near
    # la sombra clara sólo es fondo si toca blanco puro; un gris claro encerrado es parte del equipo
    return ~(bg|(mn>222) if todo else bg)
def solid(a,al):  # quita el halo blanco: 1 px adentro y borde suave
    m=binary_erosion(al,iterations=1); return np.clip(gaussian_filter(m.astype(float),.7)*1.15-.05,0,1)
def draw(path,k):
    q,kind,fr,mode=Q[path]; im=Image.open(f'{W}/{path}'); rgba=im.convert('RGBA'); size=(round(im.width*k),round(im.height*k)); q=np.array(q,float)*k
    if mode=='alfa': b=rgba.resize(size,Image.LANCZOS); a=np.asarray(b).astype(float); al=a[...,3]/255; a=a[...,:3]
    else:
        a0=np.asarray(rgba)[...,:3].astype(float); al=np.asarray(Image.fromarray((solid(a0,fondo(a0,'960.webp' in path and 'E960' in path or 'RI960' in path))*255).astype(np.uint8)).resize(size,Image.LANCZOS))/255.; a=np.asarray(rgba.convert('RGB').resize(size,Image.LANCZOS)).astype(float)
    H,Wd=al.shape; SS=2; yy,xx=np.mgrid[0:H:1/SS,0:Wd:1/SS]+.25; M=homog(q); w=M[2,0]*xx+M[2,1]*yy+1; u=(M[0,0]*xx+M[0,1]*yy+M[0,2])/w; v=(M[1,0]*xx+M[1,1]*yy+M[1,2])/w
    gu,gv=np.hypot(*np.gradient(u)),np.hypot(*np.gradient(v)); ins=np.minimum(np.minimum(u,1-u)/gu,np.minimum(v,1-v)/gv)/SS; m=np.clip(ins+.5,0,1)
    s=load(sorted(glob.glob(f'{S}/senal/{kind}/*.png'))[fr]); h,wd=s.shape[:2]; c=[np.clip(v,0,1)*(h-1),np.clip(u,0,1)*(wd-1)]; p=np.stack([map_coordinates(s[...,i],c,order=1) for i in range(3)],-1)
    f=lambda t:t.reshape(H,SS,Wd,SS,-1).mean((1,3)); p,m=f(p),f(m)[...,0]
    a=a*(1-m[...,None])+p*m[...,None]; 
    e=9*SS; z={'t':(v<0)&(-v/gv<e)&(u>-.02)&(u<1.02),'b':(v>1)&((v-1)/gv<e)&(u>-.02)&(u<1.02),'l':(u<0)&(-u/gu<e)&(v>-.02)&(v<1.02),'r':(u>1)&((u-1)/gu<e)&(v>-.02)&(v<1.02)}
    for c in LIMPIAR.get(path,''): al=al*(1-f(z[c].astype(float))[...,0])
    if path in BORRAR: x0,y0,x1,y1=[int(t*k) for t in BORRAR[path]]; al[y0:y1,x0:x1]=0
    al=np.maximum(al,m); return a,al
def guardar(path,a,al,tope=1400):
    ys,xs=np.where(al>.03); a=np.dstack([a,al*255])[ys.min():ys.max()+1,xs.min():xs.max()+1]; im=Image.fromarray(a.round().clip(0,255).astype(np.uint8),'RGBA'); im.thumbnail((tope,tope),Image.LANCZOS)
    f=OUT+path; os.makedirs(os.path.dirname(f),exist_ok=True); im.save(f,quality=88,method=6,alpha_quality=95); return im.size
TENIR=['RIC-ROC-500/ec55','RIC-ROC-1000/3f64','rif500-2','rif500-3','mmexport1779915663474','ri1000-1','re1000-2','mmexport1779915677419']
OMITIR=['ri640-2.webp','re640-2.webp','RI640-2','ri640-3','RI960-2','ri960/','VP960-2','VP960-3','VP960-4','RE640-2','RE640-3','re640-3','RE960-2','RE960-3','re960/','RIF500/','TI640-2']
def rojo(a):
    # lleva los colores de la pantalla a la escala de la señal; lo que es gris (el gabinete) no cambia
    mx,mn=a.max(2),a.min(2); sat=(mx-mn)/np.maximum(mx,1); esrojo=(a[...,0]>a[...,1]*1.6)&(a[...,0]>a[...,2]*1.6); w=np.clip((sat-.22)/.2,0,1)*np.clip((mx-14)/24,0,1); w=gaussian_filter(np.where(esrojo&(sat>.6),0,w),.8)
    l=np.clip(mx/255,0,1); X=[0,.12,.4,.72,.9,1]; r=np.stack([np.interp(l,X,c) for c in([16,34,150,232,255,255],[6,6,12,28,96,214],[10,9,18,30,70,180])],-1); return a*(1-w[...,None])+r*w[...,None]
def resto():
    for f in sorted(glob.glob(S+'/recortes/**/*.webp',recursive=True)):
        p=f.split('/recortes/')[1]
        if p in Q or any(o in p for o in OMITIR): continue
        if '1779915677419' in p: a=np.asarray(Image.open(f'{W}/{p}').convert('RGB')).astype(float); al=solid(a,fondo(a))
        else: b=np.asarray(Image.open(f).convert('RGBA')).astype(float); a,al=b[...,:3],b[...,3]/255
        if any(t in p for t in TENIR): a=rojo(a)
        guardar(p,a,al)
if __name__=='__main__' and sys.argv[1:]==['resto']: resto()
elif __name__=='__main__':
    for p in Q:
        if len(sys.argv)>1 and sys.argv[1] not in p: continue
        k=max(1,1500/max(Image.open(f'{W}/{p}').size)); print(p[-34:],guardar(p,*draw(p,k)))
