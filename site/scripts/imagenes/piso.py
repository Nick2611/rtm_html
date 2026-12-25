# Portada de Pisos LED: imagen y video en bucle a partir de la misma foto. piso.py ancha|alta <carpeta de salida>
# Cada placa pasa de rojo a blanco cálido y vuelve, como en un piso real. El primer cuadro del video es la imagen.
import sys, os, subprocess
import numpy as np, cv2
from PIL import Image
E='/Users/nicolasmendez/Documents/GitHub/rtm_html/output/escenas-originales'
FPS,N,FONDO=24,240,6.          # 10 s; FONDO es el negro de .portada (#060606)
COLS,FILAS=12,8                # placas a la derecha y a la izquierda de la esquina de adelante
# Homografía de placas a px de la foto original: (0,0) es la esquina de adelante. Las juntas calzan a 1 o 2 px.
GRILLA={'alta':[[692.4762,-289.2627,920.6561],[81.55439,70.71232,2014.396],[.2080459,.2068808,1]],
        'ancha':[[582.0501,71.08608,1791.642],[38.65123,54.13168,1319.903],[.1252931,.204437,1]]}
IMAGEN={'alta':(1440,1800),'ancha':(2560,1440)}; VIDEO={'alta':(1080,1350),'ancha':(1920,1080)}
CORRER=.075                    # la ancha se corre a la derecha para dejarle lugar al título
APAGADA,DONDE=(5,5),(4,4)      # la única placa apagada se enciende con la textura de otra
suave=lambda t:(lambda x:x*x*(3-2*x))(np.clip(t,0,1))

class Piso:
    def __init__(s,n,W,H):
        im=np.asarray(Image.open(f'{E}/piso-infinito-{n}.png').convert('RGB')).astype(np.float32); h,w=im.shape[:2]; M=np.array(GRILLA[n]); I=np.linalg.inv(M)
        y,x=np.mgrid[0:h,0:w].astype(np.float32); d=I[2,0]*x+I[2,1]*y+I[2,2]; u=(I[0,0]*x+I[0,1]*y+I[0,2])/d; v=(I[1,0]*x+I[1,1]*y+I[1,2])/d
        # la última hilera de luces queda sobre la línea: afuera de la grilla cuentan sólo los píxeles encendidos, no el marco
        piso=(d>0)&(u>-.13)&(v>-.13)&(u<COLS+.1)&(v<FILAS+.1)&(((u>0)&(v>0)&(u<COLS)&(v<FILAS))|(cv2.GaussianBlur(im[...,0],(0,0),2)>48)); id_=np.where(piso,np.clip(np.floor(u),0,COLS-1)*FILAS+np.clip(np.floor(v),0,FILAS-1),-1).astype(np.int16)
        q=id_==APAGADA[0]*FILAS+APAGADA[1]; p=M@np.stack([u[q]+DONDE[0]-APAGADA[0],v[q]+DONDE[1]-APAGADA[1],np.ones(q.sum())])
        im[q]=cv2.remap(im,(p[0]/p[2]).astype(np.float32)[None],(p[1]/p[2]).astype(np.float32)[None],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)[0]
        # color de cada placa: una blanca tiene el verde cerca del rojo
        s.blanca=np.zeros(COLS*FILAS,bool); lum=im@np.array([.3,.45,.25],np.float32)
        for k in range(COLS*FILAS):
            m=(id_==k)&(im[...,0]>90)
            if m.sum()>60: s.blanca[k]=im[m][:,1].mean()/im[m][:,0].mean()>.6
        # tabla de luz a color para cada tipo: mismo percentil de luz, color del otro tipo
        B=s.blanca[np.maximum(id_,0)]&(id_>=0); R=~B&(id_>=0); T={}
        for k,m in (('b',B),('r',R)):
            o=np.argsort(lum[m]); c=im[m][o]; T[k]=(lum[m][o],np.stack([cv2.blur(c[:,i:i+1],(1,2*(len(c)//400)+1))[:,0] for i in range(3)],1))
        otro=im.copy()
        for m,de,a in ((R,'r','b'),(B,'b','r')):
            t=np.searchsorted(T[de][0],np.arange(0,256,.25))/len(T[de][0]); lut=T[a][1][np.clip((t*len(T[a][0])).astype(int),0,len(T[a][0])-1)]; lut=cv2.GaussianBlur(lut,(1,31),5,borderType=cv2.BORDER_REPLICATE)
            otro[m]=lut[np.clip((lum[m]*4).astype(int),0,1023)]
        # el salón, un poco más oscuro y neutro, para que acompañe a las otras portadas
        g=im.mean(2,keepdims=True); im=np.where((id_>=0)[...,None],im,.82*(.62*im+.38*g))
        s.im,s.otro=[s.encuadre(n,a,W,H) for a in (im,otro)]
        # un peso por placa, con canto suave: la suma de las placas blancas da la mezcla
        s.id=s.encuadre(n,id_.astype(np.float32)+1,W,H,cv2.INTER_NEAREST,False).astype(int); s.W,s.H=W,H
    def encuadre(s,n,a,W,H,modo=cv2.INTER_AREA,fundir=True):
        h,w=a.shape[:2]; k=max(W/w,H/h); dx=CORRER*W if n=='ancha' else (W-w*k)/2; o=cv2.warpAffine(cv2.resize(a,(round(w*k),round(h*k)),interpolation=modo),np.float32([[1,0,dx],[0,1,(H-h*k)/2]]),(W,H),flags=cv2.INTER_NEAREST if not fundir else cv2.INTER_LINEAR)
        if not fundir: return o
        f=suave((np.linspace(0,1,W)-.375)/.15)[None,:,None] if n=='ancha' else suave((1-np.linspace(0,1,H))/.09)[:,None,None]
        return (FONDO+o*(1-FONDO/255)*f).astype(np.float32)
    def cuadro(s,w): # w: cuánto cambió de color cada placa, de 0 a 1
        m=cv2.GaussianBlur(np.r_[0,w].astype(np.float32)[s.id],(0,0),.8)[...,None]; return s.im*(1-m)+s.otro*m

def programa(blanca):
    """Cuatro dibujos de placas blancas y vuelta al de la foto. Devuelve el cambio de cada placa en cada cuadro."""
    rng=np.random.default_rng(8); D=[blanca]; n=len(blanca); vec=[[k for k in (i-FILAS,i+FILAS,i-1 if i%FILAS else -1,i+1 if i%FILAS<FILAS-1 else -1) if 0<=k<n] for i in range(n)]
    for _ in range(3):
        d=np.zeros(n,bool)
        for i in rng.permutation(n):
            if d.sum()<n*.19 and not D[-1][i] and d[vec[i]].sum()<=1: d[i]=True
        D.append(d)
    D.append(blanca); t=np.arange(N)/FPS; C=np.zeros((N,n))
    for k in range(4):
        ini=1.5+2.2*k+rng.random(n)*.7; a=suave((t[:,None]-ini)/.8); C+=a*(D[k+1].astype(float)-D[k])
    return np.abs(C)

if __name__=='__main__':
    n,out=sys.argv[1:3]; p=Piso(n,*IMAGEN[n]); a=p.cuadro(np.zeros(COLS*FILAS)); Image.fromarray(a.round().clip(0,255).astype(np.uint8)).save(f'{out}/pisos-led-{n}.webp',quality=84,method=6)
    W,H=VIDEO[n]; p=Piso(n,W,H); C=programa(p.blanca); f=f'{out}/pisos-led-{n}.mp4'
    q=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','slow','-crf','25','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-movflags','+faststart',f],stdin=subprocess.PIPE)
    for c in C: q.stdin.write(p.cuadro(c).round().clip(0,255).astype(np.uint8).tobytes())
    q.stdin.close(); q.wait(); print(n,'blancas',[(int(k)//FILAS,int(k)%FILAS) for k in np.flatnonzero(p.blanca)],*(f'{os.path.getsize(f"{out}/pisos-led-{n}.{x}")//1024} KB' for x in('webp','mp4')))
