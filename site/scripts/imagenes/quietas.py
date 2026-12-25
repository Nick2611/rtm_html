# Iluminación (con humo que sube por los haces) y pórticos (quieta). quietas.py
from escenas import *
def prep(n,W):
    im=base(n); H=round(im.height*W/im.width/2)*2; a=np.asarray(im.resize((W,H),Image.LANCZOS)).astype(np.float32)
    if n.endswith('ancha'): t=np.clip((np.linspace(0,1,W)-.40)/.12,0,1); a=6+(a-6)*(t*t*(3-2*t))[None,:,None]
    return a.astype(np.float32)
def ruido(h,w,sy,sx,seed):   # ruido suave que empalma en los bordes
    f=np.fft.rfft2(np.random.default_rng(seed).normal(size=(h,w))); ky,kx=np.fft.fftfreq(h)[:,None]*h,np.fft.rfftfreq(w)[None]*w
    r=np.fft.irfft2(f*np.exp(-(ky/sy)**2-(kx/sx)**2),s=(h,w)); return ((r-r.mean())/r.std()).astype(np.float32)
for n,W in(('iluminacion-profesional-ancha',2560),('iluminacion-profesional-alta',1122),('porticos-ancha',2560),('porticos-alta',1122)):
    a=prep(n,W); Image.fromarray(a.round().clip(0,255).astype(np.uint8)).save(f'salida/{n}.png')
for n,W,head in(('iluminacion-profesional-ancha',1920,.49),('iluminacion-profesional-alta',1080,.515)):
    a=prep(n,W); H=a.shape[0]; Y=np.linspace(0,1,H)[:,None]; L=gaussian_filter(a.max(2),W*.004); m=np.clip((L-10)/60,0,1)*np.clip((head-Y)/.06,0,1); m=m[...,None]
    n1,n2=ruido(H,W,7,16,1),ruido(H,W,12,26,2); out=f'salida/{n}.mp4'; F=288
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-an','-c:v','libx264','-preset','slow','-crf','24','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-movflags','+faststart',out],stdin=subprocess.PIPE)
    for i in range(F):
        k=i/F; h=.5*np.roll(n1,(-int(H*k),int(W*.0)),(0,1))+.5*np.roll(n2,(-int(H*k),0),(0,1))*np.cos(2*np.pi*k)+.5*np.roll(n2[:, ::-1],(-int(H*k),0),(0,1))*np.sin(2*np.pi*k)
        g=(1+m*np.clip(h[...,None]*.26,-.45,.6)); o=a*g+np.random.default_rng(3).random((H,W,1))-.5; p.stdin.write(o.round().clip(0,255).astype(np.uint8).tobytes())
    p.stdin.close(); p.wait(); print(n,os.path.getsize(out)//1024,'KB')
