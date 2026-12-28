"""The voice box. A buzz for the vocal cords, a throat and mouth to shape it, breath, and as much strain as the part calls for.
Nobody was recorded: every grunt, yelp and dying scream here is worked out from scratch."""
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
SR=44100; tau=2*np.pi
#          F1    F2    F3    F4    F5   for a man's throat. A woman's is about a sixth shorter, a gnome's a great deal
VOWELS=dict(a=(780,1250,2550,3500,4500),A=(660,1100,2500,3450,4400),o=(480,860,2450,3300,4300),u=(330,820,2300,3300,4300),i=(300,2250,2950,3600,4600),
            e=(500,1850,2550,3500,4500),r=(480,1350,1750,3300,4400),m=(260,1050,2150,3200,4200),w=(300,650,2300,3200,4200))
def pts(n,p,geo=False):
    if np.isscalar(p): return np.full(n,float(p))
    t=np.linspace(0,1,n); x=[q[0] for q in p]; y=[q[1] for q in p]; return np.exp(np.interp(t,x,np.log(y))) if geo else np.interp(t,x,y)
def smooth(x,ms): k=max(3,int(ms*SR/1000)); w=np.hanning(k); return fftconvolve(np.pad(x,(k,k),'edge'),w/w.sum(),'same')[k:-k]
def drift(n,hz,r): m=max(4,int(n/SR*hz)+3); return np.interp(np.linspace(0,m-1,n),np.arange(m),r.normal(size=m))
def voice(s,pitch,mouth,loud,throat=1.,breath=.12,strain=0.,sub=0.,press=.55,shake=(0,0),wobble=.012,seed=0):
    """s: seconds. pitch, loud, breath, strain, sub: a number or (when 0..1, how much) points. mouth: (when, vowel) points.
    throat: 1 is a man, 1.17 a woman. strain: roughness. sub: the cords beating at half speed, which is what makes a scream crack. press: how hard they shut."""
    r=np.random.default_rng(seed); n=int(s*SR); strain=pts(n,strain); sub=pts(n,sub); breath=pts(n,breath)
    f=smooth(pts(n,pitch,True),18); t=np.arange(n)/SR; f=f*(1+shake[1]*np.sin(tau*shake[0]*t))*(1+wobble*drift(n,9,r)+strain*(.05*drift(n,70,r)+.03*drift(n,31,r)))
    up=4; ph=np.interp(np.arange(n*up)/up,np.arange(n),np.cumsum(f)/SR); p=ph%1; k=np.floor(ph).astype(int); oq=.86-.42*press; tp=oq*.68
    g=np.where(p<tp,.5-.5*np.cos(np.pi*p/tp),np.where(p<oq,np.cos(np.pi/2*(p-tp)/(oq-tp)),0))
    beat=1-np.interp(np.arange(n*up)/up,np.arange(n),sub)*(k%2)*.75; shimmer=1+.06*r.normal(size=k.max()+2)[k]*(1+4*np.interp(np.arange(n*up)/up,np.arange(n),strain)); g=g*beat*shimmer
    flow=resample_poly(g,1,up)[:n]; x=np.diff(flow,prepend=0)*SR/2500; x*=1+strain*.55*np.sin(tau*np.cumsum(62+22*drift(n,14,r))/SR)
    h=r.normal(size=n); air=sosfilt(butter(1,900,'high',fs=SR,output='sos'),h)*(.35+.9*flow)*.16; y=x*(1-np.clip(breath,0,1))+air*breath*2.+strain*.22*air*np.abs(x)
    # the mouth, as a filter that changes shape while you shout through it
    N=1024; H=128; w=np.sqrt(np.hanning(N+1)[:N]); y=np.pad(y,(N,N)); out=np.zeros(len(y)); fr=np.fft.rfftfreq(N,1/SR); el=pts(n,loud); mt=[m[0] for m in mouth]; F=np.array([VOWELS[m[1]] for m in mouth],float)
    for i in range(0,len(y)-N,H):
        c=min(1,max(0,(i-N/2)/n)); ff=np.array([np.interp(c,mt,F[:,j]) for j in range(5)])*throat; ff[0]*=1+.16*np.interp(c*n,np.arange(n),el); fund=np.interp(c*n,np.arange(n),f); ff[0]=max(ff[0],fund*.95)
        E=np.ones(len(fr),complex)
        for q,b in zip(ff,(85,105,150,230,300)): b=b*(.8+.2*throat)*1.15; E*=(q*q+(b/2)**2)/((1j*fr+b/2)**2+q*q)
        E=np.abs(E)*np.minimum(1,(fr/110)**2)/(1+(fr/7600)**6)*(1+fr/1100); out[i:i+N]+=np.fft.irfft(np.fft.rfft(y[i:i+N]*w)*E)*w
    y=out[N:N+n]*smooth(el,9)
    return y/(np.abs(y).max()+1e-9)*el.max()
def room(x,wet=.16,s=.32,seed=3): r=np.random.default_rng(seed); n=int(s*SR); ir=r.normal(size=n)*np.exp(-np.arange(n)/SR*17); w=fftconvolve(x,ir); w*=wet*np.abs(x).max()/np.abs(w).max(); w[:len(x)]+=x; return w

# ---------- The cast ----------
# who: throat, usual pitch, how hard the cords shut, strain when hurt, seed
WHO=dict(jet=(1.16,225,.6,.16,11),rosa=(1.1,190,.78,.34,23),arjun=(1.02,132,.42,.08,37),chip=(.96,112,.66,.2,41))
def jump(w,k):
    """Four ways off the ground."""
    T,f,p,q,s=WHO[w]; s+=k
    if w=='jet': return voice(.2,[(0,f*1.15),(.4,f*1.62),(1,f*1.4)],[(0,'A'),(.7,'a'),(1,'m')],[(0,0),(.12,1),(.55,.8),(1,0)],T,[(0,.8),(.2,.12),(1,.3)],.05,0,p,seed=s)            # hup!
    if w=='rosa': return voice(.24,[(0,f*.95),(.35,f*1.4),(1,f*1.1)],[(0,'a'),(1,'a')],[(0,0),(.1,1),(.6,.85),(1,0)],T,[(0,.9),(.22,.1),(1,.4)],.22,0,p,seed=s)                        # hah!
    if w=='arjun': return voice(.23,[(0,f*1.1),(.5,f*1.5),(1,f*1.75)],[(0,'u'),(.4,'o'),(1,'m')],[(0,0),(.16,.8),(.6,.7),(1,0)],T,[(0,.6),(.3,.2),(1,.3)],.02,0,p,seed=s)              # hoop?
    return voice(.3,[(0,f*1.2),(.45,f*1.95),(1,f*1.5)],[(0,'u'),(.25,'a'),(1,'o')],[(0,0),(.1,.9),(.6,1),(1,0)],T,[(0,.5),(.2,.08),(1,.2)],.06,0,p,(6,.02),seed=s)                       # HWAH!
def hurt(w,k):
    T,f,p,q,s=WHO[w]; s+=50+k; v=1+.09*(k-1)
    if w=='jet': return voice(.36,[(0,f*1.5*v),(.18,f*2.3*v),(1,f*1.2)],[(0,'a'),(.45,'a'),(1,'u')],[(0,0),(.05,1),(.45,.85),(1,0)],T,[(0,.3),(.15,.1),(1,.35)],q,[(0,0),(.4,.35),(1,.1)],p,seed=s)      # ow!
    if w=='rosa': return voice(.34,[(0,f*1.05*v),(.2,f*1.45*v),(1,f*.8)],[(0,'A'),(.5,'r'),(1,'r')],[(0,0),(.05,1),(.5,.9),(1,0)],T,[(0,.2),(1,.25)],q,[(0,.3),(1,.6)],p,seed=s)                           # grrh! She has had worse
    if w=='arjun': return voice(.42,[(0,f*1.6*v),(.25,f*2.5*v),(.6,f*2.1),(1,f*1.3)],[(0,'a'),(.4,'a'),(1,'i')],[(0,0),(.06,1),(.5,.75),(1,0)],T,[(0,.35),(.3,.2),(1,.45)],q,[(0,0),(.5,.2),(1,0)],p,seed=s) # ai!
    return voice(.62,[(0,f*1.5*v),(.2,f*2.7*v),(.55,f*2.3),(1,f*.95)],[(0,'a'),(.6,'a'),(1,'r')],[(0,0),(.05,1),(.6,.95),(1,0)],T,[(0,.15),(1,.25)],q,[(0,0),(.5,.3),(1,.5)],p,(6.5,.035),seed=s)        # AAARGH! For the back row
def fall(w,k=0):
    T,f,p,q,s=WHO[w]; s+=90+k; far=[(0,0),(.05,.9),(.35,1),(1,.0)]
    if w=='jet': return voice(1.05,[(0,f*1.7),(.15,f*2.7),(1,f*1.15)],[(0,'w'),(.12,'o'),(.5,'a'),(1,'a')],far,T,[(0,.2),(1,.5)],q*.6,0,p,(5.5,.02),seed=s)                                                       # whoooa
    if w=='rosa': return voice(1.05,[(0,f*1.4),(.2,f*2.3),(1,f*1.0)],[(0,'a'),(.6,'a'),(1,'o')],far,T,[(0,.15),(1,.45)],q,[(0,.2),(1,.3)],p,(6,.015),seed=s)
    if w=='arjun': return voice(1.15,[(0,f*2.2),(.2,f*3.6),(1,f*1.8)],[(0,'a'),(.5,'a'),(1,'a')],far,T,[(0,.3),(1,.6)],q,[(0,0),(.3,.25),(1,0)],p,(7,.045),seed=s)
    return voice(1.35,[(0,f*2),(.12,f*3.5),(.7,f*3.1),(1,f*1.6)],[(0,'a'),(.7,'a'),(1,'o')],far,T,[(0,.1),(1,.4)],q*.7,[(0,0),(.4,.15)],p,(6.2,.05),seed=s)                                                        # with vibrato
def down(w,k=0):
    T,f,p,q,s=WHO[w]; s+=120+k
    if w=='jet': return voice(.85,[(0,f*1.6),(.12,f*1.9),(.5,f*1.1),(1,f*.72)],[(0,'a'),(.4,'A'),(1,'m')],[(0,0),(.04,1),(.4,.7),(1,0)],T,[(0,.2),(.5,.4),(1,.85)],q,[(0,.1),(1,.5)],p*.8,seed=s)
    if w=='rosa': return voice(.9,[(0,f*1.4),(.15,f*1.6),(1,f*.6)],[(0,'a'),(.5,'r'),(1,'r')],[(0,0),(.04,1),(.5,.75),(1,0)],T,[(0,.2),(1,.7)],[(0,q),(1,.6)],[(0,.2),(1,.8)],p,seed=s)
    if w=='arjun': return voice(.95,[(0,f*1.9),(.15,f*2),(.45,f*1.35),(1,f*.85)],[(0,'o'),(.45,'o'),(1,'i')],[(0,0),(.05,.9),(.5,.6),(1,0)],T,[(0,.3),(1,.9)],q,0,p,seed=s)                                          # oh dear
    a=[voice(.5,[(0,f*1.6),(.2,f*2.3),(1,f*1.2)],[(0,'a'),(1,'a')],[(0,0),(.05,1),(.7,.8),(1,0)],T,.15,q,.2,p,(6,.04),seed=s),np.zeros(int(.12*SR)),voice(.35,[(0,f*1.5),(1,f*.9)],[(0,'a'),(1,'o')],[(0,0),(.08,.75),(1,0)],T,.35,q,.2,p,(6,.04),seed=s+1),np.zeros(int(.16*SR)),voice(.75,[(0,f*1.1),(1,f*.55)],[(0,'A'),(.5,'r'),(1,'r')],[(0,0),(.1,.6),(1,0)],T,[(0,.5),(1,.95)],.2,.5,p,(5,.03),seed=s+2)]
    return np.concatenate(a)                                                                                                                                                                                         # he does not do anything quietly
def special(w,k=0):
    """Rocket pack, thunder charge, blink, stunt roll."""
    T,f,p,q,s=WHO[w]; s+=150+k
    if w=='jet': return voice(.55,[(0,f*1.3),(.35,f*2.4),(1,f*2.0)],[(0,'w'),(.2,'u'),(1,'u')],[(0,0),(.1,.9),(.7,1),(1,0)],T,[(0,.3),(.2,.1),(1,.25)],.03,0,p*.8,(6,.02),seed=s)                                # woo!
    if w=='rosa': return voice(.6,[(0,f*1.2),(.3,f*2.2),(.7,f*2.3),(1,f*1.5)],[(0,'i'),(.2,'a'),(1,'a')],[(0,0),(.08,.9),(.6,1),(1,0)],T,.1,[(0,.15),(1,.55)],[(0,0),(.4,.4),(1,.6)],p,seed=s)                     # YAAAH!
    if w=='arjun': return voice(.3,[(0,f*2.2),(.5,f*3.2),(1,f*3.6)],[(0,'o'),(1,'u')],[(0,0),(.1,.8),(.6,.9),(1,0)],T,[(0,.4),(1,.4)],.02,0,p,seed=s)                                                             # ooh!
    return np.concatenate([voice(.17,[(0,f*1.6),(1,f*1.9)],[(0,'a'),(1,'a')],[(0,0),(.2,.85),(1,0)],T,[(0,.8),(.3,.1)],.04,0,p,seed=s),np.zeros(int(.05*SR)),voice(.4,[(0,f*2),(.3,f*2.9),(1,f*2.3)],[(0,'a'),(1,'a')],[(0,0),(.15,1),(.6,.9),(1,0)],T,[(0,.8),(.18,.08),(1,.2)],.06,0,p,(6,.03),seed=s+1)])  # ha-HAAA!
def cheer(w,k=0):
    """Somebody has just been rescued, or a reel is in the can."""
    T,f,p,q,s=WHO[w]; s+=180+k
    if w=='jet': return voice(.7,[(0,f*1.5),(.25,f*2.6),(.7,f*2.8),(1,f*2.1)],[(0,'i'),(.25,'e'),(.5,'a'),(1,'a')],[(0,0),(.1,.8),(.6,1),(1,0)],T,.1,.06,0,p,(5.5,.02),seed=s)                                    # yeahh!
    if w=='rosa': return np.concatenate([voice(.16,[(0,f*1.2),(1,f*1.4)],[(0,'a'),(1,'a')],[(0,0),(.2,.9),(1,0)],T,[(0,.9),(.3,.1)],.15,0,p,seed=s+i) for i in range(2)]+[voice(.5,[(0,f*1.5),(.3,f*1.9),(1,f*1.1)],[(0,'a'),(1,'a')],[(0,0),(.15,1),(1,0)],T,[(0,.9),(.2,.1)],.2,.2,p,seed=s+3)])     # ha, ha, HAA
    if w=='arjun': return voice(.55,[(0,f*1.5),(.3,f*1.25),(.65,f*2.1),(1,f*1.7)],[(0,'a'),(.35,'m'),(.6,'a'),(1,'a')],[(0,0),(.12,.8),(.35,.45),(.6,.9),(1,0)],T,.22,0,0,p,seed=s)                                    # a-ha!
    return np.concatenate([voice(.2,[(0,f*(1.9-.15*i)),(1,f*(1.6-.15*i))],[(0,'a'),(1,'A')],[(0,0),(.2,1),(1,0)],T,[(0,.9),(.28,.08)],.05,0,p,seed=s+i) for i in range(4)])                                            # HA HA HA ha
HERO=dict(jump=jump,special=special,hurt=hurt,fall=fall,down=down,cheer=cheer)
def eighty(x,seed=0):
    """Stagehand 88 says the same things, through a grille, in a tin head, on a union wage."""
    t=np.arange(len(x))/SR; y=x*(.55+.45*np.sign(np.sin(tau*58*t)))+.6*x*np.sin(tau*173*t); hold=4; y=np.repeat(y[::hold],hold)[:len(x)]
    y=sosfilt(butter(2,[320,3600],'band',fs=SR,output='sos'),y); d=int(.0061*SR); 
    for g in (.55,.4): z=y.copy(); z[d:]+=g*y[:-d]; y=z; d=int(d*.62)
    return np.tanh(2.6*y/np.abs(y).max())
WHO['eight']=(.9,98,.9,.1,53)
def eight(what,k=0):
    T,f,p,q,s=WHO['eight']; flat=dict(wobble=0.,seed=s+k)
    step=lambda notes,d,m: np.concatenate([voice(d,f*2**(n/12),[(0,m),(1,m)],[(0,0),(.1,1),(.85,1),(1,0)],T,.04,0,0,p,**flat) for n in notes])
    x=dict(jump=lambda:step([0,7],.09,'o'),special=lambda:step([12,7,12,19],.075,'e'),hurt=lambda:np.concatenate([step([14-2*k],.1,'a'),step([3],.2,'r')]),
        fall=lambda:voice(1.1,[(0,f*3),(1,f*.8)],[(0,'a'),(1,'o')],[(0,0),(.05,1),(.6,.8),(1,0)],T,.05,0,0,p,**flat),
        down=lambda:voice(1.3,[(0,f*2),(.4,f*1.2),(1,f*.28)],[(0,'a'),(.5,'o'),(1,'u')],[(0,0),(.03,1),(.7,.8),(1,0)],T,.05,0,0,p,**flat),cheer=lambda:step([0,4,7,12],.11,'a'))[what]()
    return eighty(x,k)

# ---------- Chip, again. No wobble: ham is in the timing ----------
def chip(what,k=0,take='a'):
    """a: a chesty leading man who has read the reviews. b: the same man, giving his death scene to the balcony."""
    T,f,p=(.9,104,.6) if take=='a' else (.95,118,.52); s=300+k+(50 if take=='b' else 0); q=dict(wobble=.02)
    sh=lambda d,a,m,l,br,st=.1,sub=0,i=0: voice(d,[(t,f*x) for t,x in a],m,l,T,br,st,sub,p,seed=s+i,**q); gap=lambda t: np.zeros(int(t*SR)); hh=[(0,.75),(.18,.12),(1,.3)]; punch=[(0,0),(.07,1),(.45,.75),(1,0)]
    if take=='a': return dict(
        jump=lambda: sh(.21,[(0,1.15),(.35,1.6+.1*k),(1,1.2)],[(0,'A'),(1,'A')],punch,hh,.12),                                                                                    # huh!
        hurt=lambda: sh(.36+.03*k,[(0,1.7),(.14,2.05+.12*k),(.5,1.55),(1,.9)],[(0,'a'),(.35,'a'),(1,'r')],punch,[(0,.35),(.2,.12),(1,.4)],[(0,.32),(1,.2)],[(0,0),(.5,.3),(1,.6)]),   # argh
        fall=lambda: sh(1.05,[(0,1.6),(.1,2.5),(.35,2.3),(1,1.05)],[(0,'w'),(.1,'o'),(.35,'a'),(1,'a')],[(0,0),(.05,1),(.4,.9),(1,0)],[(0,.2),(1,.55)],.2,[(0,0),(.4,.2),(1,.1)]),
        down=lambda: np.concatenate([sh(.4,[(0,1.7),(.15,2.),(1,1.)],[(0,'a'),(1,'r')],punch,.2,.3,.3),gap(.2),sh(.6,[(0,1.05),(.3,.95),(1,.6)],[(0,'o'),(1,'m')],[(0,0),(.12,.5),(.6,.35),(1,0)],[(0,.5),(1,.85)],.1,.3,1)]),
        special=lambda: sh(.36,[(0,1.4),(.3,2.1),(1,1.7)],[(0,'a'),(1,'a')],[(0,0),(.1,1),(.6,.9),(1,0)],hh,.16),                                                                   # HAH!
        cheer=lambda: np.concatenate([sh(.15,[(0,1.5),(1,1.2)],[(0,'a'),(1,'A')],punch,hh,.08),gap(.05),sh(.17,[(0,1.42),(1,1.08)],[(0,'a'),(1,'A')],punch,hh,.08,0,1),gap(.07),sh(.36,[(0,1.35),(.3,1.5),(1,.9)],[(0,'a'),(1,'o')],punch,hh,.1,0,2)]))[what]()   # ha. ha. haaa
    return dict(
        jump=lambda: sh(.26,[(0,1.1),(.5,1.75+.12*k),(1,1.5)],[(0,'u'),(.3,'o'),(1,'A')],punch,[(0,.5),(.3,.15),(1,.3)],.06),
        hurt=lambda: np.concatenate([sh(.09,[(0,1.6),(1,1.9)],[(0,'A'),(1,'a')],[(0,0),(.3,.7),(1,0)],.6,.1),gap(.03),sh(.44+.04*k,[(0,2.),(.2,2.45+.1*k),(.45,1.9),(1,1.05)],[(0,'a'),(.6,'a'),(1,'o')],punch,[(0,.2),(1,.45)],.16,[(0,0),(.55,.25),(1,.3)],1)]),   # *gasp* aaow
        fall=lambda: sh(1.2,[(0,2.),(.12,3.),(.5,2.5),(1,1.3)],[(0,'a'),(.7,'a'),(1,'o')],[(0,0),(.04,1),(.45,.9),(1,0)],[(0,.15),(1,.5)],.12,[(0,0),(.35,.15),(1,0)]),
        down=lambda: np.concatenate([sh(.34,[(0,1.9),(.2,2.3),(1,1.4)],[(0,'a'),(1,'a')],punch,.2,.2,.1),gap(.24),sh(.28,[(0,1.35),(1,1.05)],[(0,'a'),(1,'o')],[(0,0),(.15,.6),(1,0)],.4,.15,.2,1),gap(.34),sh(.2,[(0,1.2),(1,1.5)],[(0,'o'),(1,'u')],[(0,0),(.2,.45),(1,0)],.45,.05,0,2)]),   # argh. uh. ...oh?
        special=lambda: np.concatenate([sh(.1,[(0,1.5),(1,1.7)],[(0,'a'),(1,'a')],punch,hh,.05),gap(.04),sh(.32,[(0,2.1),(.3,2.5),(1,2.)],[(0,'a'),(1,'a')],punch,hh,.1,0,1)]),
        cheer=lambda: sh(.6,[(0,1.6),(.2,1.45),(.45,2.4),(1,1.9)],[(0,'a'),(.25,'m'),(.45,'a'),(1,'a')],[(0,0),(.1,.8),(.27,.4),(.5,1),(1,0)],.15,.08))[what]()                                                                                      # a-haa!
def say(who,what,k=0,take='a'): return room(eight(what,k) if who=='eight' else chip(what,k,take) if who=='chip' else HERO[what](who,k),.1 if who=='eight' else .14)
