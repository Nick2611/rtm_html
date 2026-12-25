# Pone la señal de la home, en bucle, en la pantalla de cada escena (Pisos LED: piso.py). escenas.py esquinas | poster <slug> | video <slug>
import sys, json, os, glob, subprocess
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates, zoom
A='/Users/nicolasmendez/Documents/GitHub/rtm_html/.claude/worktrees/astro-continuo/site'
E='/Users/nicolasmendez/Documents/GitHub/rtm_html/output/escenas-originales'
# esquinas aproximadas en px de la imagen original: arriba izq, arriba der, abajo der, abajo izq
Q={
 'totems-ancha':[(1092.5,164),(1368,135.7),(1371,770),(1099,752)], 'pantallas-led-ancha':[(904,329.7),(1580.2,290.4),(1579.6,656.5),(904,635)],
 'tour-series-ancha':[(827.3,338.2),(1545.5,178.8),(1553.5,719.4),(825.2,681)], 'led-trucks-ancha':[(992.3,340),(1415,352),(1414,543.3),(992,546.3)],
 'soluciones-ancha':[(912.5,131.5),(1423,131.5),(1418.5,373.5),(916.5,373.5)],
 'totems-alta':[(413.6,340),(732,311),(734.5,1060),(418,1043.5)], 'pantallas-led-alta':[(97.5,487),(1015,478),(1015,920),(97.5,917.5)],
 'tour-series-alta':[(159,501.5),(953,394.6),(958,943.7),(159,901)], 'led-trucks-alta':[(192.5,508.7),(798.7,520.6),(798.7,777),(192.5,779.7)],
 'soluciones-alta':[(268.6,335),(855.7,335),(848.6,613),(273,613)],
}
def base(n):
    p=f'{S}/x2/{n[:-6]}.jpg'
    if n.endswith('-ancha') and os.path.exists(p): return Image.open(p).convert('RGB')
    im=Image.open(f'{E}/{n}.png').convert('RGB'); return im.resize((im.width*2,im.height*2),Image.LANCZOS)
S=os.path.dirname(os.path.abspath(__file__))
def refine(n):
    """Ajusta cada lado al salto de luz entre pantalla y marco. Devuelve 4 curvas y=c0+c1 u+c2 u2 (o x para lados verticales) en px x2."""
    a=np.asarray(base(n)).astype(float); r=gaussian_filter(a[...,0]-.6*a[...,1],1); q=np.array(Q[n])*2; c=q.mean(0); sides=[]
    for i in range(4):
        p0,p1=q[i],q[(i+1)%4]; d=p1-p0; L=np.hypot(*d); nrm=np.array([-d[1],d[0]])/L
        if np.dot(nrm,c-p0)<0: nrm=-nrm     # hacia adentro
        us=np.linspace(.06,.94,160); off=np.arange(-12,12.01,.5); P=p0+us[:,None]*d
        v=np.stack([map_coordinates(r,[P[:,1]+o*nrm[1],P[:,0]+o*nrm[0]],order=1,mode='nearest') for o in off],1)
        g=np.gradient(v,axis=1); k=g.argmax(1); s=g.max(1); ok=s>6; o=off[k]
        if ok.sum()<12: sides.append((p0,d,nrm,np.array([0,0,0.]),0)); continue
        deg=2 if 'tour' in n and i in(0,2) else 1; best=None; rng=np.random.default_rng(1); U,O=us[ok],o[ok]
        for _ in range(500):
            m=rng.choice(len(U),deg+1,replace=False); co=np.polyfit(U[m],O[m],deg); e=np.abs(np.polyval(co,U)-O)<.9
            if best is None or e.sum()>best.sum(): best=e
        co=np.polyfit(U[best],O[best],deg); sides.append((p0,d,nrm,np.r_[np.zeros(3-len(co)),co],best.sum()/len(U)))
    f=lambda s,u:(s[0]+u*s[1]+np.polyval(s[3],u)*s[2])
    # esquinas: cruce de lados vecinos
    C=[]
    for i in range(4):
        s,t=sides[i-1],sides[i]; u,w=1.,0.
        for _ in range(8):
            h=1e-3; J=np.stack([(f(s,u+h)-f(s,u))/h,-(f(t,w+h)-f(t,w))/h],1); du=np.linalg.solve(J,f(t,w)-f(s,u)); u+=du[0]; w+=du[1]
        C.append(f(t,w))
    bow=[float(np.polyval(sides[i][3],.5)-(np.polyval(sides[i][3],0)+np.polyval(sides[i][3],1))/2) for i in(0,2)]
    return dict(q=[list(map(float,p)) for p in C],bow=bow,fit=[round(float(s[4]),2) for s in sides],mov=[round(float(np.hypot(*(np.array(C[i])-q[i]))),1) for i in range(4)])
if __name__=='__main__' and sys.argv[1]=='esquinas':
    R={n:refine(n) for n in Q}; json.dump(R,open(S+'/esquinas.json','w'),indent=1)
    for n,v in R.items(): print(n,v['mov'],v['fit'],[round(b,1) for b in v['bow']])

FPS,N=24,240
SENAL={'totems':'vertical'}
JUNTAS={'pantallas-led':(4,2)}
def homog(q):
    s=[(0,0),(1,0),(1,1),(0,1)]; M=[];b=[]
    for (u,v),(x,y) in zip(s,q): M+= [[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]; b+=[u,v]
    return np.append(np.linalg.solve(M,b),1).reshape(3,3)
class Escena:
    def __init__(s,n,W):
        g=json.load(open(S+'/esquinas2.json'))[n]; im=base(n); k=W/im.width; H=round(im.height*k/2)*2; s.im=np.asarray(im.resize((W,H),Image.LANCZOS)).astype(np.float32); s.n=n; s.slug=n.rsplit('-',1)[0]
        if n.endswith('ancha'): t=np.clip((np.linspace(0,1,W)-.40)/.17,0,1); s.im=6+(s.im-6)*(t*t*(3-2*t))[None,:,None].astype(np.float32)*1.
        q=np.array(g['q'])*k; bow=[b*k for b in g['bow']]; r=g['r']*k; pad=6+int(max(map(abs,bow)))
        x0,y0=np.floor(q.min(0)-pad).astype(int); x1,y1=np.ceil(q.max(0)+pad).astype(int); x0,y0=max(x0,0),max(y0,0); x1,y1=min(x1,W),min(y1,H); s.box=(x0,y0,x1,y1)
        SS=2; yy,xx=np.mgrid[y0:y1:1/SS,x0:x1:1/SS]; xx=xx+.5/SS-.0; yy=yy+.5/SS; M=homog(q)
        def uv(x,y): w=M[2,0]*x+M[2,1]*y+1; return (M[0,0]*x+M[0,1]*y+M[0,2])/w,(M[1,0]*x+M[1,1]*y+M[1,2])/w
        u,v=uv(xx,yy)
        if any(bow):
            for _ in range(4): b=4*np.clip(u,0,1)*(1-np.clip(u,0,1)); vv=np.clip(v,0,1); u,v=uv(xx,yy-b*(bow[0]*(1-vv)+bow[1]*vv))
        s.u,s.v,s.SS=u,v,SS; h,w=u.shape
        # distancia al borde en px para un canto suave
        gu=np.hypot(*np.gradient(u)); gv=np.hypot(*np.gradient(v)); du=np.minimum(u,1-u)/gu; dv=np.minimum(v,1-v)/gv
        if r: rr=r*SS; dd=rr-np.hypot(np.maximum(rr-du,0),np.maximum(rr-dv,0)); inside=np.where((du<rr)&(dv<rr),dd,np.minimum(du,dv))
        else: inside=np.minimum(du,dv)
        a=np.clip(inside/SS+.5,0,1); sh=1.
        if s.slug in JUNTAS:
            for d,(c,gr) in zip((u,v),zip(JUNTAS[s.slug],(gu,gv))):
                f=np.abs(d*c-np.round(d*c))/(gr*c)/SS; edge=(np.round(d*c)<.5)|(np.round(d*c)>c-.5); sh=sh*np.where(edge,1,1-.62*np.exp(-(f/(.55*W/1920))**2))
        s.a=s.down(a[...,None]); s.sh=(sh*np.ones_like(u))[...,None]
        # reflejo: lo que hay debajo de la pantalla y es rojo respira con la mitad baja de la señal
        L=s.im.mean(2); red=np.clip((s.im[...,0]-1.5*s.im[...,1]-6)/40,0,1); Y=np.mgrid[0:H,0:W][0]; m=red*np.clip((Y-y1+pad)/(18*k*2),0,1); m[:, :max(0,x0-int(90*k))]=0
        s.ref=gaussian_filter(m,2)[...,None] if s.slug not in('soluciones',) else None
        s.x=(q[0][0]+q[3][0])/2,(q[1][0]+q[2][0])/2; s.W,s.H=W,H
    def down(s,a): h,w=a.shape[0]//s.SS,a.shape[1]//s.SS; return a[:h*s.SS,:w*s.SS].reshape(h,s.SS,w,s.SS,-1).mean((1,3))
    def frame(s,sig,mean):
        h,w=sig.shape[:2]; c=[np.clip(s.v,0,1)*(h-1),np.clip(s.u,0,1)*(w-1)]
        p=np.stack([map_coordinates(sig[...,i],c,order=1,mode='nearest') for i in range(3)],-1)*s.sh; p=s.down(p); o=s.im.copy(); x0,y0,_,_=s.box
        if s.ref is not None:
            col=gaussian_filter1d(sig[h//3:].mean((0,2)),w*.07,mode='nearest')/mean; X=np.clip((np.arange(s.W)-s.x[0])/(s.x[1]-s.x[0]),0,1); r=np.interp(X,np.linspace(0,1,w),col)
            o*=1+s.ref*(np.clip(.45+.55*r,.6,1.35)[None,:,None]-1)
        hh,ww=p.shape[:2]; R=o[y0:y0+hh,x0:x0+ww]; o[y0:y0+hh,x0:x0+ww]=R*(1-s.a)+p*s.a
        return np.clip(o,0,255)
def senal(slug): return sorted(glob.glob(f"{S}/senal/{SENAL.get(slug,'apaisada')}/*.png"))
def load(f): return np.asarray(Image.open(f)).astype(np.float32)[...,:3]
def media(fs): 
    m=np.mean([load(f)[::4,::4] for f in fs[::12]],0); h=m.shape[0]; return float(m[h//3:].mean())
if __name__=='__main__' and sys.argv[1] in('poster','video'):
    n=sys.argv[2]; fs=senal(n.rsplit('-',1)[0]); m=media(fs); ancha=n.endswith('ancha')
    if sys.argv[1]=='poster':
        e=Escena(n,2560 if ancha else 1122); Image.fromarray(e.frame(load(fs[0]),m).round().astype(np.uint8)).save(f'{S}/salida/{n}.png')
    else:
        W=1920 if ancha else 1080; e=Escena(n,W); out=f'{S}/salida/{n}.mp4'
        p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{e.H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','slow','-crf','25','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-movflags','+faststart',out],stdin=subprocess.PIPE)
        rng=np.random.default_rng(3)
        for f in fs: p.stdin.write((e.frame(load(f),m)+rng.random((e.H,W,1))-.5).round().clip(0,255).astype(np.uint8).tobytes())
        p.stdin.close(); p.wait(); print(n,os.path.getsize(out)//1024,'KB')
