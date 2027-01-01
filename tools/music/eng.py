import numpy as np, subprocess, struct, os, random, wave
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve, sosfiltfilt
SR=44100; SFD='/usr/share/sounds/sf2/'; MS=SFD+'MuseScore_General_Full.sf2'; FL=SFD+'FluidR3_GM.sf2'; ZEP=SFD+'Red_Zeppelin_4_LV2.sf2'; BLO=SFD+'Blonde_Bop_HR_LV2.sf2'; BUS=SFD+'Buskmans_Holiday_LV2.sf2'
TMP=f'/tmp/mus/{os.getpid()}'; os.makedirs(TMP,exist_ok=True)
def vlq(n):
    o=[n&127]; n>>=7
    while n: o.append(128|n&127); n>>=7
    return bytes(o[::-1])
class Trk:
    """events in seconds. n(t,dur,note,vel), bend(t,semitones), cc(t,c,v)"""
    def __init__(s,sf,prog=0,bank=0,ch=0,jit=.004,vj=6,seed=1,rng=12): s.sf=sf;s.prog=prog;s.bank=bank;s.ev=[];s.jit=jit;s.vj=vj;s.r=random.Random(seed);s.rng=rng;s.ch=9 if bank==128 else ch
    def n(s,t,d,k,v=90,same=None):
        t=max(0,t+(s.r.gauss(0,s.jit) if same is None else same)); v=int(max(1,min(127,v+s.r.gauss(0,s.vj))))
        s.ev+= [(t,1,bytes([0x90|s.ch,int(k),v])),(t+d,0,bytes([0x80|s.ch,int(k),0]))]
    def bend(s,t,x): v=int(max(0,min(16383,8192+x/s.rng*8191))); s.ev.append((max(0,t),.5,bytes([0xE0|s.ch,v&127,v>>7])))
    def cc(s,t,c,v): s.ev.append((max(0,t),.4,bytes([0xB0|s.ch,c,int(max(0,min(127,v)))])))
    def render(s,secs,gain=.5):
        nm=f'{TMP}/{id(s)}'; c=s.ch
        ev=[(0,0,b) for b in ([] if c==9 else [bytes([0xB0|c,0,s.bank])])+[bytes([0xC0|c,s.prog]),bytes([0xB0|c,101,0]),bytes([0xB0|c,100,0]),bytes([0xB0|c,6,s.rng]),bytes([0xB0|c,38,0])]]+sorted((e for e in s.ev),key=lambda e:(e[0],e[1]))
        o=b'\0\xff\x51\x03'+(1000000).to_bytes(3,'big'); last=0
        for t,_,b in ev: k=int(round(t*9600)); k=max(k,last); o+=vlq(k-last)+b; last=k
        o+=vlq(9600)+b'\xff\x2f\0'
        open(nm+'.mid','wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,9600)+b'MTrk'+struct.pack('>I',len(o))+o)
        subprocess.run(['fluidsynth','-ni','-q','-o','synth.midi-bank-select=mma' if 0 else 'synth.midi-bank-select=gs','-R','0','-C','0','-g',str(gain),'-r',str(SR),'-O','float','-T','wav','-F',nm+'.wav',s.sf,nm+'.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        x=rd(nm+'.wav'); N=int(secs*SR); y=np.zeros((2,N)); m=min(N,x.shape[1]); y[:,:m]=x[:,:m]; os.remove(nm+'.wav'); return y
def rd(f):
    p=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(p,np.float32).reshape(-1,2).T.astype(float)
def wr(f,x):
    p=subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ac','2','-ar',str(SR),'-i','-',f]+(['-b:a','192k'] if f.endswith('mp3') else []),input=x.T.astype(np.float32).tobytes(),check=True)
def F(x,kind,f,o=2): return sosfilt(butter(o,f,kind,fs=SR,output='sos'),x,axis=-1)
hp=lambda x,f,o=2:F(x,'high',f,o)
lp=lambda x,f,o=2:F(x,'low',f,o)
def peak(x,f,g,q=1.):
    A=10**(g/40); w=2*np.pi*f/SR; a=np.sin(w)/2/q; c=np.cos(w); b=np.array([1+a*A,-2*c,1-a*A]); d=np.array([1+a/A,-2*c,1-a/A]); return sosfilt(np.r_[b,d][None]/d[0],x,axis=-1)
def norm(x,r=.1):
    a=np.abs(x); m=a>1e-3*a.max() if a.max()>0 else a>0; return x*(r/np.sqrt((x[m]**2).mean()+1e-12)) if m.any() else x
def amp(x,drive=8.,bright=3.,mid=3.,cab=5000,asym=.12):
    """mono guitar into two tube stages, tone stack and a closed 4x12"""
    x=x.mean(0) if x.ndim>1 else x; x=norm(x,.12); x=hp(x,110,1); x=peak(x,750,mid,.7)
    u=resample_poly(x,4,1); u=np.tanh(u*drive+asym)-np.tanh(asym)
    u=sosfilt(butter(1,[90,7500],'band',fs=SR*4,output='sos'),u); u=np.tanh(u*(1+drive*.18)-asym*.5)+np.tanh(asym*.5)
    y=resample_poly(u,1,4)[:len(x)]
    y=hp(y,85,2); y=peak(y,120,2.5,1.1); y=peak(y,420,-3,1.); y=peak(y,2600,bright,1.1); y=peak(y,1500,1.,1.5); y=lp(y,cab,4); y=lp(y,cab*1.5,2)
    return norm(y)
def pan(m,p): a=(p+1)*np.pi/4; return np.stack([m*np.cos(a),m*np.sin(a)])*1.2
def room(secs=1.6,dark=4500,pre=.012,seed=3):
    r=np.random.default_rng(seed); n=int(SR*secs); t=np.arange(n)/SR; x=r.standard_normal((2,n))*np.exp(-6.9*t/secs); y=.6*lp(x,dark,1)*np.exp(-2*t/secs)+.5*lp(x,dark/3,1)
    for k in range(9): y[:,int(SR*(.007+.011*k*r.uniform(.8,1.2)))]+=r.uniform(-1,1,2)*6*(.8**k)
    y=np.pad(y,((0,0),(int(pre*SR),0))); y=hp(y,140); return y/np.sqrt((y**2).sum(1)).mean()
def verb(x,ir): return np.stack([fftconvolve(x[c],ir[c])[:x.shape[1]] for c in(0,1)])
def comp(x,th=-16,ratio=3,att=.012,rel=.16):
    e=np.abs(x).max(0); k=64; n=len(e)//k; e=e[:n*k].reshape(n,k).max(1); g=np.zeros(n); s=0; A=np.exp(-k/SR/att);R=np.exp(-k/SR/rel)
    for i in range(n):
        o=max(0,20*np.log10(e[i]+1e-9)-th)*(1-1/ratio); s=(A if o>s else R)*s+(1-(A if o>s else R))*o; g[i]=s
    return x*10**(-np.interp(np.arange(x.shape[1]),np.arange(n)*k+k/2,g)/20)
def auto(pts,N):
    t=np.arange(N)/SR; return 10**(np.interp(t,[p[0] for p in pts],[p[1] for p in pts])/20)
def lufs(x):
    wr(TMP+'/l.wav',x); o=subprocess.run(['ffmpeg','-nostats','-hide_banner','-i',TMP+'/l.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary')[-1]
    import re; return [float(re.search(p,o)[1]) for p in(r'I:\s+(-?[\d.]+)',r'LRA:\s+([\d.]+)',r'Peak:\s+(-?[\d.]+)')]
def master(x,target=-16,th=-14):
    x=hp(x,28); x=x/np.abs(x).max()*.9; x=comp(x,th,2.2,.02,.2); L=lufs(x)[0]; x*=10**((target-L)/20)
    # soft limiter
    c=.82; a=np.abs(x); x=np.where(a>c,np.sign(x)*(c+(1-c)*.9*np.tanh((a-c)/((1-c)*.9))),x); return x
