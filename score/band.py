"""The orchestra: finds every recorded note, tunes it, and plays written parts with it."""
import numpy as np, re, glob, os, soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt, resample_poly
from functools import lru_cache
SR=44100; LIB='/home/claude/sgossner/vsco-2-ce/'
PC={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(n):
    m=re.match(r'([A-G])([#b]?)(-?\d)$',n); assert m,n
    return PC[m[1]]+{'#':1,'b':-1,'':0}[m[2]]+12*(int(m[3])+1)     # written pitch: C4 = 60
@lru_cache(maxsize=700)
def load(p):
    x,r=sf.read(p,dtype='float32',always_2d=True); x=x.mean(1)
    if r!=SR: x=resample_poly(x,SR,r).astype('float32')
    return x
def onset(x,frac=.18):
    e=np.abs(x[:SR*2]); k=220; e=np.convolve(e,np.ones(k)/k,'same'); i=np.argmax(e>e.max()*frac); return max(0,int(i)-120)
def tune(x,pc):
    """True pitch: the octave of the named note that fits the waveform best, plus cents."""
    a=onset(x,.5)+int(.12*SR); s=x[a:a+16384]
    if len(s)<4096: s=x[a//2:a//2+8192]
    s=s-s.mean(); s=s*np.hanning(len(s)); n=1<<17; S=np.abs(np.fft.rfft(s,n)); f=lambda h:h*n/SR; best=None
    for o in range(1,9):
        base=440*2**((pc+12*(o+1)-69)/12)
        for c in np.arange(-45,46,5):
            b=base*2**(c/1200); v=0
            for h in range(1,9):
                i=int(round(f(b*h)))
                if i<len(S)-2: v+=np.log1p(S[i-1:i+2].max()/S.max()*60)*(1/(h**.35))
                j=int(round(f(b*(h-.5))))
                if j<len(S)-2: v-=.55*np.log1p(S[j-1:j+2].max()/S.max()*60)*(1/(h**.35))
            if best is None or v>best[0]: best=(v,pc+12*(o+1)+c/100)
    return best[1]
class Inst:
    def __init__(s,folder,pick,gain=1.,octaves=None,release=.18,shift=0):
        s.gain,s.release=gain,release; s.notes=[]
        for p in sorted(glob.glob(glob.escape(LIB+folder)+'/*.wav')):
            b=os.path.basename(p)
            if not re.search(pick,b): continue
            m=re.search(r'_([A-G])(#?)(\d)(?=[_.])',b)
            if not m: continue
            x=load(p); pc=(PC[m[1]]+(1 if m[2] else 0))%12; true=tune(x,pc) if shift is None else pc+12*(int(m[3])+1+shift)+fine(x,pc+12*(int(m[3])+1+shift))
            s.notes.append((true,p))
        assert s.notes,(folder,pick); s.notes.sort(); s.rr={}
    def play(s,m,sec,vel=1.):
        near=min(abs(t-m) for t,_ in s.notes); c=[q for q in s.notes if abs(q[0]-m)<=near+.6]; k=s.rr.get(m,0); s.rr[m]=k+1; t,p=c[k%len(c)]
        x=load(p); a=onset(x); x=x[a:]; rate=2**((m-t)/12); need=int((sec+s.release+.05)*SR); avail=int(len(x)/rate)
        if avail<need:                                         # hold a long note by looping its steady middle
            lo,hi=int(len(x)*.35),int(len(x)*.72); mid=x[lo:hi]; f=min(6000,len(mid)//3); w=np.linspace(0,1,f,dtype='float32'); y=x[:hi].copy()
            while len(y)/rate<need: y[-f:]=y[-f:]*np.sqrt(1-w)+mid[:f]*np.sqrt(w); y=np.concatenate([y,mid[f:]])
            x=y
        i=np.arange(need,dtype='float64')*rate; i=i[i<len(x)-1]; y=np.interp(i,np.arange(int(i[-1])+2),x[:int(i[-1])+2]).astype('float32')
        r=int(s.release*SR); h=min(len(y),int(sec*SR)); y[h:h+r]*=np.linspace(1,0,r,dtype='float32')[:len(y[h:h+r])]**1.5; y[h+r:]=0
        pk=np.sqrt(np.mean(x[:int(.6*SR)]**2))+1e-6; return y*(s.gain*vel*.09/pk)
def fine(x,m):
    """Cents out of tune, from the strongest partial near where it should be."""
    a=onset(x,.5)+int(.1*SR); s=x[a:a+32768]
    if len(s)<6000: return 0.
    s=s*np.hanning(len(s)); n=1<<18; S=np.abs(np.fft.rfft(s,n)); f0=440*2**((m-69)/12); out=[]
    for h in (1,2,3,4):
        lo,hi=[int(f0*h*2**(c/1200)*n/SR) for c in (-45,45)]
        if hi>=len(S): break
        i=lo+int(np.argmax(S[lo:hi+1])); out.append((S[i],1200*np.log2(i*SR/n/(f0*h))))
    v=max(out); return v[1]/100 if v[0]>S.max()*.05 else 0.
class Hit:
    def __init__(s,path,gain=1.,tail=None): s.p=[load(q) for q in sorted(glob.glob(LIB+path))]; assert s.p,path; s.gain,s.k,s.tail=gain,0,tail
    def play(s,m,sec,vel=1.):
        x=s.p[s.k%len(s.p)]; s.k+=1; x=x[onset(x,.08):].copy(); 
        if s.tail: n=int(s.tail*SR); x=x[:n]; x[-n//3:]*=np.linspace(1,0,len(x[-n//3:]))
        return x*(s.gain*vel*.5/(np.abs(x).max()+1e-6))
class Theremin:
    """Sine with a human wobble that slides between notes. Synthesised, because the library has none."""
    def line(s,notes,total,gain=.12):
        n=int(total*SR); f=np.zeros(n); a=np.zeros(n); last=None
        for st,sec,m,v in notes:
            i,j=int(st*SR),min(n,int((st+sec)*SR)); f[i:j]=m; a[i:j]=v
        idx=np.where(f>0)[0]; 
        if len(idx)==0: return np.zeros(n,'float32')
        f=np.interp(np.arange(n),idx,f[idx]); k=int(.13*SR); w=np.hanning(k); w/=w.sum(); f=np.convolve(np.pad(f,(k//2,k),'edge'),w,'same')[k//2:k//2+n]; q=int(.09*SR); w=np.hanning(q); w/=w.sum(); a=np.convolve(a,w,'same')
        t=np.arange(n)/SR; f=f+.34*np.sin(2*np.pi*(5.9*t+.25*np.sin(t*1.3))); ph=2*np.pi*np.cumsum(440*2**((f-69)/12))/SR
        return ((np.sin(ph)+.28*np.sin(2*ph)+.12*np.sin(3*ph+.4)+.04*np.sin(5*ph))*a*gain*(1+.1*np.sin(2*np.pi*5.9*t))).astype('float32')
rng=np.random.default_rng(1957)
def hall(sec,seed):
    n=int(sec*SR); r=np.random.default_rng(seed); x=r.normal(size=n)*np.exp(-np.arange(n)/SR*6.9/sec); x=sosfilt(butter(1,[180,4200],'band',fs=SR,output='sos'),x); p=int(.022*SR); x=np.concatenate([np.zeros(p),x]); 
    for d,g in ((.013,.5),(.019,.4),(.031,.35),(.043,.25)): x[int(d*SR)]+=g*3
    return x/np.sqrt(np.sum(x**2))
L,Rr=hall(2.3,1),hall(2.3,2)
class Cue:
    def __init__(s,bpm,bars,beats=4,tail=3.): s.b=60/bpm; s.len=bars*beats*s.b; s.beats=beats; s.n=int((s.len+tail)*SR); s.dry=np.zeros((2,s.n),'float32'); s.wet=np.zeros((2,s.n),'float32'); s.ther=[]
    def put(s,x,t,pan=0.,wet=.35):
        i=int(t*SR); 
        if i<0: x=x[-i:]; i=0
        x=x[:s.n-i]; l,r=np.sqrt(.5*(1-pan*.6)),np.sqrt(.5*(1+pan*.6)); s.dry[0,i:i+len(x)]+=x*l; s.dry[1,i:i+len(x)]+=x*r; s.wet[0,i:i+len(x)]+=x*l*wet; s.wet[1,i:i+len(x)]+=x*r*wet
    def part(s,inst,bar,text,vel=1.,pan=0.,wet=.4,up=0,hold=.96,human=.008,early=0.):
        """text: 'D4:2 [F4 A4]:1.5 r:.5'  > accents, a number after : is beats"""
        t=bar*s.beats*s.b; t0=t
        for tok in text.replace('|',' ').split():
            pass
        for m in re.finditer(r'(\[[^\]]+\]|[A-G][#b]?\d|r|x)(>?)(?::([\d.]+))?',text):
            d=float(m[3] or 1)*s.b; v=vel*(1.35 if m[2] else 1.)
            if m[1]!='r':
                for q in (m[1].strip('[]').split() if m[1]!='x' else ['C4']):
                    p=midi(q)+up
                    if isinstance(inst,Theremin): s.ther.append((t,d,p,v))
                    else: s.put(inst.play(p,d*hold,v*(1+rng.uniform(-.07,.07))),t+rng.uniform(0,human)-early,pan,wet)
            t+=d
        return (t-t0)/s.b/s.beats
    def gliss(s,inst,bar,beat,a,b,beats,scale,vel=.8,pan=.3):
        lo,hi=sorted((midi(a),midi(b))); ns=[n for n in range(lo,hi+1) if n%12 in scale]; ns=ns if midi(b)>midi(a) else ns[::-1]
        for i,n in enumerate(ns): s.put(inst.play(n,1.4,vel*(.6+.5*i/len(ns))),(bar*s.beats+beat+beats*i/len(ns))*s.b,pan,.5)
    def mix(s,drive=1.5):
        if s.ther: x=Theremin().line(s.ther,s.n/SR); s.put(x,0,.15,.7)
        out=np.stack([s.dry[0]*.8+fftconvolve(s.wet[0],L)[:s.n]*1.15,s.dry[1]*.8+fftconvolve(s.wet[1],Rr)[:s.n]*1.15])
        mid=out.mean(0); side=(out[0]-out[1])*.5*.7; out=np.stack([mid+side,mid-side])
        # The sound of an optical film track: no deep bass, soft top, a little pushed
        sos=np.concatenate([butter(2,62,'high',fs=SR,output='sos'),butter(1,9500,'low',fs=SR,output='sos')]); out=sosfilt(sos,out,axis=1); pres=sosfilt(butter(1,[1300,3600],'band',fs=SR,output='sos'),out,axis=1); out=out+pres*.35
        rms=np.sqrt(np.mean(out[:,:int(s.len*SR)]**2)); out=out*(.17/rms); return np.tanh(out*drive)/np.tanh(drive)*.86
