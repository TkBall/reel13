"""The effects workshop. Struck metal, chains, glass and sirens, slowed down, ring-modulated and fed through tape echo,
layered with home-made circuits that wobble, whoop and overload. All recordings are CC0; all circuits are synthesised here."""
from band import SR, LIB, load, onset, hall
import numpy as np, glob, json, os, subprocess, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
R=np.random.default_rng(13); tau=2*np.pi
T=lambda s: np.arange(int(s*SR))/SR
def raw(pat,k=None,speed=1.,a=0.,s=None):
    """A recording, at any tape speed. speed can be a pair: start and end."""
    ps=sorted(glob.glob(LIB+pat)); assert ps,pat; x=load(ps[(k if k is not None else R.integers(99))%len(ps)]); x=x[onset(x,.06):]; x=x/np.abs(x).max()
    v=speed if isinstance(speed,tuple) else (speed,speed); n=int(len(x)/min(v)); i=np.cumsum(np.geomspace(v[0],v[1],n))+a*SR; i=i[i<len(x)-1]; y=np.interp(i,np.arange(len(x)),x)
    if s: y=y[:int(s*SR)]; f=min(len(y)//3,int(.25*SR)); y[-f:]*=np.linspace(1,0,f)**2
    return y
def osc(f,shape='sin',fm=0,ratio=1.4,seed=0):
    """An oscillator whose pitch follows a curve. fm: how hard it is pushed towards overload."""
    p=tau*np.cumsum(f)/SR; fmod=fm*np.sin(p*ratio+.7*np.sin(p*ratio*.5)); x=np.sin(p+fmod)
    return np.tanh(3*x) if shape=='square' else x
def curve(s,*pts):
    """Straight lines in pitch between (time 0..1, value)."""
    t=np.linspace(0,1,int(s*SR)); return np.exp(np.interp(t,[p[0] for p in pts],np.log([p[1] for p in pts])))
def env(s,a=.002,d=None,hold=0.): t=T(s); d=d or s/4; return np.minimum(1,t/a)*np.exp(-np.maximum(0,t-a-hold)/d)
def hiss(s): return R.normal(size=int(s*SR))
def band(x,lo,hi,n=2): return sosfilt(butter(n,[max(20,lo),min(SR*.47,hi)],'band',fs=SR,output='sos'),x)
def low(x,f,n=2): return sosfilt(butter(n,f,'low',fs=SR,output='sos'),x)
def high(x,f,n=2): return sosfilt(butter(n,f,'high',fs=SR,output='sos'),x)
def sweep(x,f,q=2.5):
    """A band-pass whose centre follows a curve: the whoosh in every whoosh."""
    y=np.zeros(len(x)); lo=bp=0.; f=np.broadcast_to(f,len(x)); g=2*np.sin(np.pi*np.minimum(f,SR/6.5)/SR); d=1/q
    for i in range(len(x)): lo+=g[i]*bp; h=x[i]-lo-d*bp; bp+=g[i]*h; y[i]=bp
    return y
def ring(x,f): return x*np.sin(tau*np.cumsum(np.broadcast_to(f,len(x)))/SR)
def dirt(x,k): return np.tanh(x*k)/np.tanh(k)
def mixd(*parts):
    """(sound, volume, start time) layers."""
    n=max(int(p[2]*SR)+len(p[0]) for p in parts); y=np.zeros(n)
    for x,v,t in parts: i=int(t*SR); y[i:i+len(x)]+=x*(v/(np.abs(x).max()+1e-9))
    return y
def tape(x,gap=.115,back=.42,tail=.8,wob=.004):
    """Tape echo: each repeat duller and drifting in pitch."""
    y=np.concatenate([x,np.zeros(int(tail*SR))]); e=x.copy(); k=1
    while back**k>.03 and k*gap<tail+len(x)/SR:
        e=low(e,4200/(1+.35*k),1)*back; i=int(gap*k*(1+wob*np.sin(k*2.1))*SR); m=min(len(e),len(y)-i)
        if m<=0: break
        y[i:i+m]+=e[:m]; k+=1
    return y
SPRING=hall(1.1,5); STAGE=hall(1.9,8)
def plate(x,wet=.25,ir=None): ir=SPRING if ir is None else ir; w=fftconvolve(x,ir); y=np.concatenate([x,np.zeros(len(w)-len(x))]); return y+w*wet*np.abs(x).max()/(np.abs(w).max()+1e-9)
def twang(s,f0,f1,quick=.03,seed=0):
    """A struck steel cable. High notes race down the wire ahead of the low ones, which is what makes a ray gun."""
    t=T(s); f=f1+(f0-f1)*np.exp(-t/quick); x=osc(f,fm=.9,ratio=.5)+.5*osc(f*1.51,fm=.4)+.3*osc(f*2.03); return x*np.exp(-t/(s*.3))
def boing(s,f,wob=11,deep=.35): t=T(s); return osc(f*(1+deep*np.exp(-t*2.2)*np.sin(tau*wob*t*(1+.6*t)))*np.exp(-t*.35),fm=1.2,ratio=2.01)*np.exp(-t*3/s)
def circuit(s,f,deep=.5,rate=7.,bite=2.2,seed=0):
    """A tube circuit driven until it starts talking."""
    r=np.random.default_rng(seed); t=T(s); m=np.zeros(len(t))
    for k in range(4): m+=np.sin(tau*rate*(k+1)*.73*t+r.uniform(0,6)+1.7*np.sin(tau*rate*.31*(k+1)*t))/(k+1)
    p=np.broadcast_to(f,len(t))*np.exp(deep*m); return osc(p,fm=bite*(1+.5*np.sin(tau*rate*.5*t)),ratio=.5)
def babble(s,base,seed,rate=13):
    """Robot speech: clipped syllables through a ring modulator."""
    r=np.random.default_rng(seed); n=int(s*SR); x=np.zeros(n); i=0
    while i<n:
        l=int(SR/rate*r.uniform(.6,1.5)); l=min(l,n-i); f=base*2**(r.integers(-5,8)/12); q=osc(np.geomspace(f,f*r.uniform(.7,1.4),l),'square',fm=1.6,ratio=r.choice([.5,1.5,2]))*np.minimum(1,np.minimum(np.arange(l),l-np.arange(l))/90); x[i:i+l]=q*(r.random()>.12); i+=l
    x=ring(x,base*.37); return band(x,260,3400)+.5*band(x,900,1500)
def thud(s,f,drop=2.2): t=T(s); return osc(f*(1+drop*np.exp(-t*38)))*np.exp(-t*5/s)
def loop(x,f=.25):
    k=int(f*SR); w=np.sin(np.linspace(0,np.pi/2,k)); y=x[:-k].copy(); y[:k]=x[:k]*w+x[-k:]*w[::-1]; return y
M='Miscellania Raw/Misc 1/'
def rubble(n,s,lo=.6,hi=1.7,seed=0): r=np.random.default_rng(seed); return mixd(*[(raw(M+'metal_hit*',r.integers(99),r.uniform(lo,hi),s=.9),r.uniform(.3,1),s*r.random()**1.4) for _ in range(n)])

S={}
def make(name,db,variants,duck=0.,is_loop=False): S[name]=dict(db=db,v=variants,duck=duck,loop=is_loop)
# ---------- Jet ----------
def gun(k,power):
    f0=[7600,6900,8300,7200][k]*(1-.09*power); f1=[330,290,370,310][k]*(1-.16*power); s=.3+.07*power
    x=mixd((twang(s,f0,f1,.034+.01*power),1,0),(twang(s*.8,f0*.6,f1*1.5,.05),.5,.016),(raw(M+'zap*',k*3+1,1.5-.2*power,s=.22),.4,0),(high(hiss(.03),2500)*env(.03,d=.006),.6,0),(thud(.14,95-14*power),.55+.25*power,0))
    if power: x=mixd((x,1,0),(ring(twang(s,f0*.5,f1*.75,.06),140+30*k),.45,.01),(twang(s*.7,f0*1.3,f1*2,.02),.35,.045))
    if power>1: x=mixd((x,1,0),(circuit(.3,curve(.3,(0,1900),(1,240)),.35,23,seed=k)*env(.3,d=.09),.22,.02))
    return tape(dirt(x,2.2+.4*power),.082,.3,.22)
for p in range(3): make(f'shoot{p+1}',-15+p*.8,[gun(k,p) for k in range(4)])
make('jump',-19,[mixd((raw(M+'zap*',5+k,(.9,2.),s=.3)*1,.35,0),(sweep(hiss(.32),curve(.32,(0,500),(.5,2600),(1,1500)))*env(.32,.01,.08),1,0),(osc(curve(.24,(0,210+20*k),(1,760+60*k)),fm=1.)*env(.24,.004,.09),.55,0)) for k in range(3)])
make('land',-21,[mixd((thud(.16,82+8*k),1,0),(raw(M+'metal_hit*',k+3,.7,s=.18),.22,0),(band(hiss(.12),300,1800)*env(.12,d=.03),.35,.005)) for k in range(3)])
def jet():
    s=1.5; t=T(s); n=hiss(s); x=band(n,90,700)*(1+.5*band(hiss(s),18,40)*3)+.55*band(n,900,3200); return loop(dirt(mixd((x,1,0),(osc(118+6*np.sin(tau*7*t),'square',fm=1.4)*(.8+.2*np.sin(tau*29*t)),.28,0),(circuit(s,np.full(len(t),640.),.12,9,1.2,3),.1,0)),1.8))
make('hover',-20,[jet()],is_loop=True)
make('hurt',-12,[plate(mixd((thud(.22,120),1,0),(raw(M+'metal_hit*',7+k,1.1,s=.3),.5,0),(circuit(.42,curve(.42,(0,1500-150*k),(.2,2100),(1,210)),.45,17,seed=20+k)*env(.42,d=.16),.75,.02)),.2) for k in range(3)],duck=.75)
make('fall',-13,[tape(mixd((osc(curve(1.25,(0,1750),(1,170))*(1+.035*np.sin(tau*6.5*T(1.25))),fm=.25)*np.minimum(1,T(1.25)/.03),1,0),(osc(curve(1.25,(0,2630),(1,255))*(1+.05*np.sin(tau*7.3*T(1.25))),fm=.5)*.4,.35,0),(raw(M+'bubbles*',0,.7,s=.6),.25,1.15)),.17,.45,.8)],duck=.8)
make('down',-11,[tape(mixd((circuit(1.3,curve(1.3,(0,900),(.3,520),(1,38)),.3,11,seed=4)*env(1.3,d=.7),1,0),(raw(M+'siren*',1,(1.,.3),s=1.3),.35,0),(raw(M+'metal_hit*',2,.4,s=1.2),.6,.95),(thud(.5,60),.9,.95)),.15,.4,.9)])
make('bomb',-6,[plate(mixd((sweep(hiss(1.7),curve(1.7,(0,140),(.16,3400),(1,160)),1.4)*env(1.7,.05,.5),1,0),(thud(1.3,46,5),1,.05),(circuit(1.2,curve(1.2,(0,120),(.18,1500),(1,55)),.4,19,seed=9)*env(1.2,.03,.35),.5,0),(raw('Percussion/gongHit_f.wav',0,.62,s=1.9),.5,.07),(raw(M+'cymb_gong*',0,1.4,s=1.4),.35,.06)),.35,STAGE)],duck=.35)
make('gem',-13,[tape(mixd(*[(osc(np.full(int(.3*SR),f*w),fm=1.6,ratio=3.01)*env(.3,d=.09),1,i*.055) for w in (1,) for i,f in enumerate((392,494,587,784,988,1175,1568,2349))],(circuit(.75,curve(.75,(0,240),(1,3100)),.18,27,seed=6)*env(.75,.2,.3),.6,0),(raw('Miscellania Raw/Misc 2/glock_glisses/glock_fx_up_chromatic_fast*',0,1.3,s=1.),.7,.05)),.12,.45,.7)],duck=.75)
make('snack',-14,[mixd(*[(high(hiss(.03),1200)*env(.03,d=.007),R.uniform(.4,1),.02+.05*i+R.uniform(0,.03)) for i in range(9)],*[(raw(M+'bubbles*',i,1.6,a=.1*i,s=.2),.6,.42+.1*i) for i in range(2)],(osc(curve(.16,(0,190),(1,620)),fm=.6)*env(.16,.01,.07),.9,.62)) ])
make('bombUp',-14,[tape(mixd((raw(M+'metal_hit*',11,1.7,s=.3),.7,0),*[(raw('Percussion/Claves1_Hit_v2*',i,2.,s=.06),.7,.09*i) for i in range(5)],(boing(.6,150,8),.8,.3)),.1,.35,.4)],duck=.85)
# ---------- Robots ----------
make('robotWarn',-15,[mixd((babble(.3,190+40*k,30+k),.9,0),(circuit(.55,curve(.55,(0,210+20*k),(1,1700+150*k)),.16,31,seed=k)*np.linspace(.25,1,int(.55*SR))**1.5,.8,0),(ring(osc(curve(.55,(0,95),(1,760)),'square'),53)*np.linspace(.1,1,int(.55*SR)),.35,0)) for k in range(4)])
make('robotShoot',-13,[tape(dirt(mixd((twang(.45,2600-200*k,95+8*k,.085),1,0),(ring(osc(curve(.42,(0,900),(1,70)),'square',fm=1.),170+25*k)*env(.42,d=.13),.35,0),(twang(.4,1750-120*k,140+9*k,.11),.6,.03),(raw(M+'zap*',8+k,.6,s=.4),.16,0),(thud(.25,62),.8,0)),1.7),.1,.33,.35) for k in range(4)])
make('hit',-14,[tape(mixd((raw(M+'metal_hit*',k*2,1.25+.12*k,s=.35),1,0),(twang(.3,[5200,4300,6100,3800,5600][k],[1500,1150,1900,980,1300][k],.05)*1,.45,.004),(ring(raw(M+'metal_hit*',k+5,2.1,s=.25),820+90*k),.4,0)),.07,.26,.2) for k in range(5)])
make('wall',-20,[tape(mixd((osc(curve(.3,(0,3100+300*k),(.15,4300),(1,900+90*k))*(1+.02*np.sin(tau*31*T(.3))),fm=.8)*env(.3,d=.08),1,0),(high(hiss(.05),2500)*env(.05,d=.01),.8,0),(raw(M+'metal_hit*',k+8,2.4,s=.12),.4,0)),.09,.3,.2) for k in range(4)])
make('clang',-13,[plate(mixd((raw('Percussion/Anvil_Hit1_v3*',0,.72+.08*k,s=1.),1,0),(raw(M+'metal_hit*',k*3+1,.55,s=.8),.6,0),(ring(raw(M+'metal_hit*',k,1.,s=.5),310+40*k),.35,0)),.2) for k in range(3)])
make('boom',-9,[plate(mixd((raw(M+'timpsnare_tenor_fff*',k,.6,s=.9),.8,0),(dirt(sweep(hiss(.8),curve(.8,(0,2600),(1,90)),1.2)*env(.8,.002,.11),2),.7,0),(thud(.7,52,4),1,0),(rubble(7,.7,seed=40+k),.75,.05),(boing(1.15,[310,245,370][k],[10,8,12][k],.5),1.15,.12),(babble(.5,[260,200,310][k],50+k,9)*np.linspace(1,.2,int(.5*SR)),.6,.1)),.2) for k in range(3)],duck=.6)
def warble():
    s=3.4; t=T(s); a=circuit(s,310*2**(.35*np.sin(tau*.6*t)),.1,5.5,1.1,2); b=ring(osc(190+26*np.sin(tau*1.1*t),fm=.8),7.5+3*np.sin(tau*.4*t)); c=osc(1240*2**(.12*np.sin(tau*2.2*t+2*np.sin(tau*.7*t))),fm=.3); return loop(low(mixd((a,.7,0),(b,1,0),(c,.28,0)),4200),.4)
make('drone',-22,[warble()],is_loop=True)
make('droneWarn',-13,[mixd((osc(curve(.78,(0,430),(.5,780),(1,1560))*(1+.05*np.sin(tau*np.cumsum(np.linspace(7,24,int(.78*SR)))/SR)),fm=.6)*np.linspace(.4,1,int(.78*SR)),1,0),(osc(curve(.78,(0,608),(.5,1103),(1,2206))*(1+.05*np.sin(tau*9*T(.78))),fm=.3),.55,0),(raw(M+'siren*',2,1.3,s=.78),.3,0))])
def arc(k): s=.75; t=T(s); g=(np.sin(tau*(97+9*k)*t+2*np.sin(tau*13*t))>-.1)*1.; return band(hiss(s),900,7500)*g*(R.random(len(t))>.0)*env(s,.001,.22)
make('zap',-8,[tape(plate(mixd((arc(k),1,0),(twang(.6,8800,120,.07),.9,0),(raw(M+'zap*',k*2,.75,s=.7),.7,0),(raw(M+'zap*',k*2+7,.45,s=.8),.5,.05),(thud(.4,58,4),1,0)),.2),.13,.35,.4) for k in range(2)],duck=.6)
# ---------- The trolley ----------
def china(s,n,seed): r=np.random.default_rng(seed); return mixd(*[(raw(r.choice(['VSCO 1 Percussion/varMetal/triangle/1/*','Percussion/Triangle3-HitM_v2*','Percussion/Glock/glock_medium_C*']),r.integers(9),r.uniform(1.3,2.6),s=.09),r.uniform(.4,1),s*i/n+r.uniform(0,.012)) for i in range(n)])
def kettle(s,a,b): t=T(s); f=curve(s,(0,a),(1,b))*(1+.018*np.sin(tau*17*t)); return osc(f,fm=.25)+.6*osc(f*1.19)+.35*sweep(hiss(s),f,12)
make('rattle',-14,[mixd((china(.55,17,60+k),1,0),(kettle(.6,900,2500)*np.linspace(.05,1,int(.6*SR))**2,.55,0),(circuit(.5,np.full(int(.5*SR),130.),.3,21,seed=61),.35,0)) for k in range(2)])
make('trolley',-14,[loop(mixd((china(1.5,40,70),.8,0),(kettle(1.5,2500,2560),.42,0),(raw(M+'chain_loop.wav',0,1.5,s=1.5),.8,0),(band(hiss(1.5),80,420)*(1+np.sin(tau*13*T(1.5))),.8,0))[:int(1.5*SR)],.2)],is_loop=True)
make('crash',-9,[plate(mixd((raw(M+'glass_break*',k*2,1.,s=1.1),1,0),(raw(M+'glass_break*',k*2+1,1.35,s=.8),.6,.07),(rubble(4,.35,.9,1.8,80+k),.8,0),(thud(.25,90),.8,0),(raw('Miscellania Raw/Misc 2/spoons_fun.wav',0,1.2,a=.2*k,s=.5),.4,.18)),.18) for k in range(3)],duck=.65)
make('plunge',-12,[tape(mixd((kettle(1.2,2600,380),.9,0),(china(.7,14,90),.4,0),(low(raw(M+'glass_break*',3,.8,s=1.),2600),.6,1.25),(low(rubble(5,.5,seed=91),1800),.6,1.25)),.16,.4,.7)],duck=.8)
# ---------- The set ----------
make('lever',-9,[plate(mixd((raw('Percussion/Anvil_Hit1_v3*',0,.5,s=.6),.9,.0),(raw('Percussion/BrakeDrum1_Hammer_v3*',0,.6,s=.6),1,.0),(raw('Percussion/Ratchet1-Fast*',0,.7,s=.55),.7,.1),(thud(.35,55),1,0),(circuit(1.25,curve(1.25,(0,34),(.7,190),(1,230)),.12,15,2.6,7)*env(1.25,.3,.6),.7,.2),(raw(M+'chain_grind.wav',0,.8,s=1.1),.5,.25)),.25)],duck=.6)
make('doorOpen',-12,[mixd((sweep(hiss(.62),curve(.62,(0,5200),(.25,1500),(1,700)),1.6)*env(.62,.004,.16),1,0),(osc(curve(.55,(0,130),(.75,520),(1,470)),'square',fm=1.1)*env(.55,.05,.35),.42,.05),(circuit(.6,curve(.6,(0,420),(1,1250)),.08,13,seed=12)*env(.6,.08,.3),.4,.03),(raw(M+'metal_hit*',9,.8,s=.25),.6,0))],duck=.85)
make('doorShut',-7,[plate(mixd((osc(curve(.26,(0,520),(1,140)),'square',fm=1.1)*env(.26,.01,.3),.35,0),(sweep(hiss(.3),curve(.3,(0,900),(1,3800)),1.6)*np.linspace(.2,1,int(.3*SR)),.6,0),(raw('Percussion/BDrumNewhit_v7*',0,.8,s=1.2),1,.24),(raw(M+'metal_hit*',4,.45,s=1.3),.8,.24),(raw('Percussion/Anvil_Hit1_v3*',0,.45,s=1.),.6,.245)),.4,STAGE)],duck=.55)
make('take',-9,[plate(mixd((raw('Percussion/Claves1_Hit_v3*',0,.75,s=.2),1,0),(raw('Percussion/Claves1_Hit_v3*',1,.55,s=.25),.9,.004),(band(hiss(.04),700,5000)*env(.04,d=.008),1,0)),.3)])
make('free',-12,[tape(mixd((raw(M+'zap*',4,2.2,s=.12),.5,0),(boing(.32,330+40*k,16,.5),.7,0),(raw('Miscellania Raw/Misc 2/glock_glisses/glock_fx_up_pentatonic_med*',k,1.5,s=.9),1,.07),(osc(curve(.3,(0,420),(.5,1300),(1,1050)),fm=.7)*env(.3,.01,.12),.45,.12)),.11,.35,.4) for k in range(2)],duck=.8)
make('revive',-12,[tape(mixd((circuit(.9,curve(.9,(0,60),(1,1800)),.2,17,seed=15)*env(.9,.3,.3),.8,0),(raw('Miscellania Raw/Misc 2/glock_glisses/glock_fx_up_chromatic_fast*',1,1.,s=1.1),1,.15)),.12,.4,.6)],duck=.8)
make('win',-17,[tape(raw('Miscellania Raw/Misc 2/glock_glisses/glock_fx_up_chromatic_fast*',0,.9,s=1.2),.15,.4,.6)])
make('mic',-12,[mixd((osc(curve(.5,(0,2300),(.3,3300),(1,3150)),fm=.4)*np.minimum(1,T(.5)/.02)*env(.5,.02,.3),.6,.06),(raw(M+'metal_hit*',12,2.4,s=.1),1,0),(raw(M+'metal_hit*',12,2.,s=.1),.9,.05),(osc(curve(.6,(0,1400),(1,240)),fm=.2)*env(.6,d=.4),.45,.4),(thud(.2,90),.7,.98))],duck=.85)
make('flat',-10,[plate(mixd((raw(M+'brick_scrape.wav',0,1.6,s=.4),.45,0),(osc(curve(.5,(0,820),(1,230)),fm=.4)*env(.5,.02,.4),.3,.05),(sweep(hiss(.5),curve(.5,(0,300),(1,1500)),1.5)*np.linspace(0,1,int(.5*SR))**2,.5,.05),(raw('Percussion/BDrumNewhit_v6*',0,1.5,s=.4),1,.55),(band(hiss(.15),250,2400)*env(.15,d=.03),.8,.55),(boing(.45,120,14,.2),.3,.57)),.2)],duck=.8)
# ---------- The Foreman ----------
make('slam',-6,[plate(mixd((raw('Percussion/BDrumNewhit_v7*',k,.6,s=1.4),1,0),(thud(.9,38,4),1,0),(raw('Percussion/Anvil_Hit1_v3*',0,.33+.05*k,s=1.4),.8,0),(raw(M+'metal_hit*',k*5,.32,s=1.4),.8,0),(raw(M+'chain_grind.wav',0,1.1,a=.3*k,s=.7),.45,.1),(rubble(5,.5,.8,1.8,100+k),.3,.15)),.35,STAGE) for k in range(2)],duck=.45)
make('drop',-10,[plate(mixd((thud(.3,95),1,0),(raw('Percussion/LogDrumLo_MedM_v3*',0,.55,s=.5),1,0),(raw(M+'metal_hit*',6,.6,s=.5),.6,0),(raw(M+'metal_hit*',6,.75,s=.4),.35,.16),(raw(M+'bubbles*',1,.8,s=.4),.25,.1)),.15)],duck=.85)
make('blast',-4,[plate(mixd((dirt(sweep(hiss(1.6),curve(1.6,(0,4200),(.3,700),(1,70)),1.1)*env(1.6,.001,.4),3),1,0),(thud(1.4,40,6),1,0),(raw(M+'timpsnare_tenor_fff*',k,.45,s=1.5),.8,0),(raw('Percussion/gongHit_fff.wav',0,.5,s=2.),.55,0),(raw(M+'glass_break*',k+3,.7,s=1.),.35,.08),(twang(.9,5200,48,.16),.6,0),(rubble(9,1.3,.5,1.5,110+k),.4,.2)),.4,STAGE) for k in range(2)],duck=.3)
make('stun',-10,[tape(mixd((boing(1.5,300,6,.55),1,0),(boing(1.3,452,7.3,.5),.6,.12),(raw(M+'cymbgong_weird.wav',0,1.2,s=1.6),.6,0),*[(osc(curve(.12,(0,2100+300*(i%3)),(.5,2900+200*(i%2)),(1,2300)),fm=.2)*env(.12,.01,.06),.35,.35+i*.17) for i in range(6)]),.14,.35,.6)],duck=.7)
make('recover',-9,[mixd((osc(curve(1.1,(0,28),(.3,42),(.5,34),(1,118))*(1+.05*np.sin(tau*18*T(1.1))),'square',fm=2.4)*env(1.1,.05,.8),1,0),(raw('Percussion/Ratchet1-Crank*',0,.6,s=.8),.6,0),(babble(.9,95,120,8),.6,.1),(raw(M+'siren*',3,(.5,1.1),s=1.1),.3,0))],duck=.7)
make('bossDown',-4,[plate(mixd((raw(M+'siren*',0,(1.,.18),s=3.),.55,0),(osc(curve(3.,(0,1300),(1,32))*(1+.09*np.sin(tau*8*T(3.))),fm=1.5)*env(3.,.02,2.4),.7,0),(babble(1.6,120,130,7)*np.linspace(1,.1,int(1.6*SR)),.55,.1),*[(raw(M+'timpsnare_tenor_fff*',i,.5,s=.9),.8,.33*i) for i in range(6)],*[(thud(.7,50,4),.8,.33*i) for i in range(6)],(rubble(26,3.,.35,1.4,131),.8,.3),(raw('Percussion/gongHit_fff.wav',0,.4,s=3.),.9,2.),(thud(1.4,34,5),1.2,2.),(dirt(sweep(hiss(1.6),curve(1.6,(0,3000),(1,60)),1.1)*env(1.6,.001,.4),2),.9,2.)),.35,STAGE)],duck=.3)

# ---------- Maple Street ----------
def giggle(s,base,seed,fall=.75):
    """Something small and wet, very pleased with itself."""
    r=np.random.default_rng(seed); n=int(s/.085); out=[]
    for i in range(n): f=base*fall**(i/n)*r.uniform(.94,1.08); d=.07; out.append((osc(curve(d,(0,f*1.35),(.4,f*1.6),(1,f)),fm=.9,ratio=1.5)*np.sin(np.pi*np.linspace(0,1,int(d*SR)))**.6*(1+.3*np.sin(tau*70*T(d))),r.uniform(.7,1),i*.085))
    x=mixd(*out); return x+.6*band(x,1500,3800)
def squelch(s,k): return mixd(*[(sweep(hiss(.16),curve(.16,(0,380+90*i),(.5,1500+200*i),(1,240)),6)*env(.16,.01,.05),1-.12*i,i*.055) for i in range(int(s/.055))],(raw(M+'bubbles*',k,.8,s=.4),.8,.03),(osc(curve(.3,(0,240),(.4,90),(1,300)),fm=2.)*env(.3,.01,.1),.6,.02))
def motor(s,f,rough=1.,seed=0):
    """A two-stroke with opinions: a train of small explosions through a tin can."""
    n=int(s*SR); r=np.random.default_rng(seed); f=np.broadcast_to(f,n); ph=np.cumsum(f)/SR; k=np.floor(ph); fr=ph-k; amp=r.uniform(.65,1,int(k[-1])+2)[k.astype(int)]; x=np.exp(-fr*7)*np.sin(tau*fr*3.2)*amp+.35*np.exp(-fr*16)*r.normal(size=n)*amp*rough; x=x+.5*band(x,500,1600)+.4*band(x,1800,3600); return dirt(x,2.2)
make('gnome',-11,[tape(mixd((raw(M+'metal_hit*',14,1.5,s=.2),.4,0),(boing(.5,260,13,.6),1,0),(osc(curve(.3,(0,300),(.6,1900),(1,1500)),fm=.8)*env(.3,.01,.14),.6,.03),(giggle(.55,900,200),1,.18)),.1,.3,.35)],duck=.85)
make('giggle',-14,[giggle(.42,[980,1120,860,1240][k],210+k) for k in range(4)])
make('leap',-15,[mixd((osc(curve(.42,(0,620+80*k),(.35,1750+150*k),(1,900))*(1+.06*np.sin(tau*23*T(.42))),fm=1.2,ratio=1.5)*env(.42,.01,.2),1,0),(sweep(hiss(.3),curve(.3,(0,600),(1,2600)),2)*env(.3,.02,.1),.4,0)) for k in range(3)])
make('splat',-10,[plate(mixd((squelch(.33,k),1,.02),(thud(.18,120,4),.9,0),(osc(curve(.35,(0,1900-200*k),(1,240)),fm=1.3,ratio=1.5)*env(.35,d=.12),.7,0),(raw(M+'metal_hit*',3+k,2.1,s=.15),.25,0)),.15) for k in range(4)],duck=.8)
make('mown',-9,[mixd((motor(.45,curve(.45,(0,60),(1,110)),1.6,230),.8,0),(squelch(.4,2),1,.03),(raw(M+'chain_grind.wav',0,2.,s=.4),.6,0),(giggle(.3,1500,231,.4),.5,0))],duck=.8)
make('rev',-11,[mixd((motor(.72,curve(.72,(0,34),(.4,95),(.55,70),(1,170)),1.,240),1,0),(circuit(.7,curve(.7,(0,140),(1,820)),.2,19,seed=24)*np.linspace(.1,1,int(.7*SR)),.5,0),(raw('Percussion/Ratchet1-Fast*',0,1.1,s=.25),.6,0))])
make('mower',-19,[loop(mixd((motor(2.2,62+5*np.sin(tau*.9*T(2.2)),.8,241),1,0),(band(hiss(2.2),1800,4200)*(.5+.5*np.sin(tau*31*T(2.2))),.25,0)),.3)],is_loop=True)
make('stall',-11,[tape(mixd((motor(1.05,curve(1.05,(0,120),(.3,38),(1,7)),1.4,242)*env(1.05,.005,.8),1,0),(raw(M+'metal_hit*',10,.6,s=.5),.8,0),(rubble(3,.2,seed=243),.5,0),(sweep(hiss(.6),curve(.6,(0,2600),(1,900)),3)*env(.6,.05,.2),.4,.5),(boing(.5,170,9,.3),.45,.85)),.12,.25,.3)],duck=.85)
def tinker(): s=2.6; t=T(s); return loop(mixd((osc(560*2**(.22*np.sin(tau*3.1*t)),fm=.5),1,0),(osc(843*2**(.22*np.sin(tau*3.1*t+.4)),fm=.3),.5,0),(ring(osc(np.full(len(t),210.)),11+4*np.sin(tau*.7*t)),.5,0)),.3)
make('scout',-24,[tinker()],is_loop=True)
make('scoutWarn',-14,[mixd((osc(curve(.55,(0,520+60*k),(1,2300+200*k))*(1+.09*np.sign(np.sin(tau*16*T(.55)))),fm=.7)*np.linspace(.3,1,int(.55*SR)),1,0),(giggle(.35,1300,250+k),.45,.05)) for k in range(3)])
make('scoutShoot',-12,[tape(mixd(*[(twang(.3,(3900-250*k)*(1-.1*i),240+40*i,.05),1-.12*i,.055*i) for i in range(3)],(ring(osc(curve(.35,(0,1500),(1,180)),fm=1.),240)*env(.35,d=.1),.4,0),(thud(.2,70),.6,0)),.09,.35,.35) for k in range(3)])
make('splash',-9,[plate(mixd((sweep(hiss(.9),curve(.9,(0,3200),(.15,900),(1,1900)),1.2)*env(.9,.004,.25),1,.05),(thud(.35,85,3),1,0),(raw(M+'bubbles*',3,.6,s=1.),.9,.25),(raw(M+'bubbles*',5,.9,s=.8),.7,.5),(osc(curve(.5,(0,900),(1,180)),fm=.6)*env(.5,.02,.2),.3,0)),.25)],duck=.7)
def tractor():
    """The abduction beam: a rising tone that never arrives."""
    s=3.; t=T(s); x=np.zeros(len(t))
    for i in range(6): p=(i/6+t/s*1.)%1; f=140*2**(p*5); x+=osc(f*(1+.01*np.sin(tau*6*t)),fm=.35)*np.sin(np.pi*p)**2
    return loop(mixd((x,1,0),(ring(osc(280+20*np.sin(tau*1.*t),fm=.6),9),.45,0)),.02)
make('beam',-17,[tractor()],is_loop=True)
make('beamUp',-12,[tape(mixd((osc(curve(.9,(0,170),(1,1500))*(1+.05*np.sin(tau*np.cumsum(np.linspace(6,20,int(.9*SR)))/SR)),fm=.5)*env(.9,.08,.5),1,0),(circuit(.8,curve(.8,(0,300),(1,2600)),.12,15,seed=26)*env(.8,.2,.3),.5,.05)),.14,.4,.5)],duck=.85)
make('beamOn',-11,[tape(mixd((circuit(1.3,curve(1.3,(0,55),(.6,420),(1,440)),.1,8,2.4,27)*env(1.3,.25,.7),1,0),(osc(curve(1.1,(0,1900),(.4,640),(1,880))*(1+.04*np.sin(tau*7*T(1.1))),fm=.4)*env(1.1,.1,.5),.7,.05),(raw('Percussion/gongHit_f.wav',0,1.6,s=1.4),.35,.1)),.16,.4,.6)],duck=.75)
make('rayWarn',-12,[mixd(*[(osc(np.full(int(.1*SR),1500.+500*(i%2)),'square',fm=.5)*env(.1,.004,.06),.8,i*.13) for i in range(6)],(circuit(.9,curve(.9,(0,90),(1,1400)),.1,21,seed=28)*np.linspace(.1,1,int(.9*SR))**2,.9,0))])
make('ray',-7,[plate(mixd((dirt(twang(.8,5200,90,.12),2),1,0),(arc(4),.9,0),(thud(.7,48,5),1,0),(raw('Percussion/gongHit_f.wav',0,.7,s=1.2),.4,0)),.25)],duck=.6)
def searing(): s=2.2; t=T(s); return loop(dirt(mixd((osc(92+6*np.sin(tau*8*t),'square',fm=2.4),1,0),(band(hiss(s),1200,6000)*(.6+.4*np.sign(np.sin(tau*47*t))),.5,0),(circuit(s,np.full(len(t),520.),.25,13,2.4,29),.6,0)),1.6),.25)
make('rayHum',-15,[searing()],is_loop=True)
make('sparks',-14,[mixd((arc(6),.8,0),(twang(.5,3000,520,.1),1,0),(osc(curve(.6,(0,400),(1,1200)),fm=1.2)*env(.6,.02,.3),.4,.05))])
make('dome',-13,[tape(mixd((raw('VSCO 1 Percussion/varMetal/triangle/1/*',k,.8,s=.4),.8,0),(raw(M+'glass_break*',k,2.,s=.18),.6,0),(osc(curve(.22,(0,[700,900,620,1050][k]),(1,300)),fm=1.5)*env(.22,d=.07),.7,.01)),.08,.3,.25) for k in range(4)])
make('toss',-8,[tape(mixd((osc(curve(1.1,(0,500),(.35,2100),(1,260))*(1+.04*np.sin(tau*8*T(1.1))),fm=.5)*env(1.1,.03,.8),1,0),(sweep(hiss(1.),curve(1.,(0,400),(.4,3000),(1,500)),1.5)*env(1.,.1,.4),.8,0),(raw(M+'siren*',1,(.7,1.3),s=1.),.35,0),(boing(.9,190,7,.5),.8,.1)),.15,.4,.6)],duck=.6)
make('pods',-9,[mixd(*[(osc(curve(.5,(0,2200-150*i),(1,420)),fm=.4)*env(.5,.02,.35),1,i*.16) for i in range(4)],*[(thud(.2,85),.9,.5+i*.16) for i in range(4)],(giggle(.8,1100,270),.8,.6))],duck=.7)

# ---------- The other three leads ----------
make('punch',-12,[mixd((dirt(twang(.3,[2400,2900,2100,2600][k],[95,110,85,100][k],.028),2.2),1,0),(raw('Percussion/BDrumNewhit_v7*',k,1.5,s=.3),.8,0),(arc(20+k)[:int(.22*SR)]*env(.22,d=.06),.55,.01),(raw(M+'metal_hit*',k+2,.8,s=.25),.35,0),(sweep(hiss(.2),curve(.2,(0,900),(.4,3200),(1,700)),2)*env(.2,.02,.07),.5,0)) for k in range(4)])
def bolt_(k):
    """A door-sized spark: buzz, crackle, and a singing tail."""
    s=.24; t=T(s); buzz=osc(np.full(len(t),[120.,133.,111.,126.][k])*(1+.25*np.sin(tau*(61+7*k)*t)),'square',fm=2.4)*env(s,.002,.12); return mixd((band(buzz,300,5200),1,0),(arc(30+k)[:len(t)]*env(s,d=.08),.8,0),(osc(curve(s,(0,3400+200*k),(1,1500))*(1+.1*np.sign(np.sin(tau*70*t))),fm=.6)*env(s,d=.09),.4,0))
make('arc',-14,[bolt_(k) for k in range(4)])
make('pistol',-9,[tape(plate(mixd((dirt(twang(.55,[6800,7600,6200][k],[62,70,58][k],.06),2.4),1,0),(raw(M+'timpsnare_tenor_fff*',k,.9,s=.4),.8,0),(thud(.4,55,5),1,0),(boing(.5,[420,380,470][k],15,.4),.45,.1),(raw(M+'metal_hit*',12+k,1.8,s=.2),.3,.02)),.2),.13,.36,.4) for k in range(3)],duck=.85)
make('charge',-11,[mixd((sweep(hiss(.5),curve(.5,(0,300),(.5,2800),(1,600)),1.4)*env(.5,.05,.22),1,0),(osc(curve(.45,(0,85),(.6,260),(1,140)),'square',fm=1.6)*env(.45,.03,.25),.7,0),(raw(M+'siren*',1,(1.2,2.),s=.4),.3,0))])
make('bonk',-8,[plate(mixd((raw('Percussion/LogDrumLo_MedM_v3*',k,.7,s=.4),1,0),(thud(.25,80,4),1,0),(raw(M+'metal_hit*',k*4,.5,s=.6),.7,0),(boing(.5,200+40*k,12,.5),.6,.04)),.2) for k in range(3)],duck=.8)
make('blink',-12,[tape(mixd((osc(curve(.16,(0,300),(1,4200)),fm=.9)*env(.16,.004,.1),1,0),(osc(curve(.2,(0,4200),(1,260)),fm=.9)*env(.2,.004,.1),.9,.12),(circuit(.32,curve(.32,(0,1800),(1,900)),.3,25,seed=61)*env(.32,.02,.12),.4,0)),.075,.4,.35)])
make('roll',-14,[mixd((osc(curve(.44,(0,330),(.25,620),(.5,360),(.75,660),(1,420)),fm=.5)*env(.44,.02,.35),1,0),(raw('Percussion/Ratchet1-Fast*',0,1.4,s=.35),.4,.02),(thud(.15,95),.6,.38)) for k in range(1)])
make('meteor',-5,[plate(mixd((osc(curve(.28,(0,2600),(1,180)),fm=.4)*env(.28,.02,.3),.5,0),(thud(1.5,42,6),1,.2),(dirt(sweep(hiss(1.3),curve(1.3,(0,3600),(.3,500),(1,60)),1.1)*env(1.3,.001,.3),2.6),.9,.2),(raw('Percussion/BDrumNewhit_v7*',0,.55,s=1.6),1,.2),(raw('Percussion/gongHit_fff.wav',0,.7,s=1.8),.5,.2),(rubble(8,.9,seed=170),.4,.3)),.4,STAGE)],duck=.35)
make('gravity',-9,[tape(mixd((osc(curve(1.5,(0,70),(.2,480),(.3,300),(1,1250))*(1+.06*np.sin(tau*5.5*T(1.5))),fm=.6)*env(1.5,.05,.9),1,0),(osc(curve(1.5,(0,105),(.2,720),(.3,450),(1,1870))*(1+.06*np.sin(tau*6.1*T(1.5))),fm=.3)*env(1.5,.05,.9),.5,0),(raw(M+'bubbles*',2,.7,s=.9),.5,.2),(boing(.4,300,9,.6),.7,.02)),.17,.42,.6)],duck=.7)
make('plop',-12,[mixd((osc(curve(.16,(0,1300),(1,200)),fm=.3)*env(.16,.01,.12),.5,0),(thud(.25,75,3),1,.13),(raw(M+'metal_hit*',k+6,.7,s=.4),.8,.13)) for k in range(3)])
make('stuntDouble',-10,[tape(mixd((raw('Percussion/Claves1_Hit_v3*',0,.8,s=.2),.9,0),(boing(.8,240,10,.55),1,.03),(osc(curve(.5,(0,520),(.3,1040),(.6,780),(1,1560)),fm=.7)*env(.5,.02,.3),.6,.12),(raw('Miscellania Raw/Misc 2/glock_glisses/glock_fx_up_chromatic_fast*',0,1.6,s=.6),.5,.15)),.11,.35,.4)],duck=.8)

# ---------- The desert ----------
def grit(s,a=.004,d=.25,lo=700,hi=5200): n=hiss(s); t=T(s); return band(n*(.35+.65*(R.random(len(n))>.93)),lo,hi)*env(s,a,d)
def ticks(s,rate,f,seed):
    """Mandibles: a run of dry wooden clicks, each at its own pitch."""
    r=np.random.default_rng(seed); x=np.zeros(int((s+.1)*SR)); t=0
    while t<s: i=int(t*SR); c=osc(np.full(int(.03*SR),f*r.uniform(.75,1.35)),fm=1.4)*env(.03,.0005,.006); x[i:i+len(c)]+=c*r.uniform(.5,1); t+=r.uniform(.6,1.4)/rate
    return x
make('crack',-13,[mixd((ticks(.35,38,1500+300*k,300+k),1,0),(grit(.45,.002,.15),.8,0),(osc(curve(.3,(0,900+90*k),(1,260)),fm=1.8)*env(.3,.002,.1),.6,.02),(thud(.2,95),.5,0)) for k in range(3)])
make('cavein',-7,[plate(mixd((thud(1.1,46,4),1,.02),(sweep(hiss(1.3),curve(1.3,(0,2600),(.3,900),(1,220)),1.1)*env(1.3,.03,.5),1,0),(grit(1.2,.02,.5),.8,.05),(raw('Percussion/BDrumNewhit_v7*',k,.7,s=1.),.8,.03),(osc(curve(.9,(0,700),(1,70))*(1+.05*np.sin(tau*9*T(.9))),fm=.5)*env(.9,.03,.5),.45,0)),.25) for k in range(2)],duck=.6)
make('refill',-17,[mixd((sweep(hiss(.8),curve(.8,(0,400),(1,3000)),1.5)*env(.8,.3,.3),1,0),(grit(.8,.2,.3),.6,0),(osc(curve(.6,(0,120),(1,420)),fm=.4)*env(.6,.2,.3),.4,0))])
make('dynamite',-3.5,[plate(tape(mixd((raw('Percussion/Ratchet1-Fast*',0,1.,s=.2),.35,0),(thud(1.7,38,7),1,.16),(dirt(sweep(hiss(1.7),curve(1.7,(0,4600),(.25,700),(1,60)),1.1)*env(1.7,.001,.45),3),1,.16),(raw('Percussion/BDrumNewhit_v7*',1,.45,s=1.8),1,.16),(raw('Percussion/gongHit_fff.wav',0,.55,s=1.8),.5,.16),(rubble(12,1.4,.4,1.1,310),.5,.35),(osc(curve(.9,(0,2400),(1,200)),fm=.5)*env(.9,.05,.4),.3,.5)),.19,.35,.7),.4,STAGE)],duck=.25)
make('gust',-11,[mixd((sweep(hiss(2.2),curve(2.2,(0,300),(.35,1500),(.6,900),(.8,1700),(1,260)),6)*env(2.2,.5,1.2),1,0),(osc(curve(2.2,(0,240),(.35,760),(.6,520),(.8,820),(1,200))*(1+.03*np.sin(tau*5.5*T(2.2))),fm=.2)*env(2.2,.5,1.2),.8,0))],duck=.85)
make('chitter',-14,[mixd((ticks(.34,[46,54,40][k],[2300,2700,2000][k],320+k),1,0),(circuit(.36,curve(.36,(0,900),(1,1700+200*k)),.35,31,seed=70+k)*env(.36,.03,.2),.4,0)) for k in range(3)])
make('lunge',-12,[mixd((sweep(hiss(.25),curve(.25,(0,700),(1,3800)),2)*env(.25,.03,.12),.8,0),(raw('Percussion/Claves1_Hit_v3*',k,.7,s=.15),1,.17),(raw(M+'metal_hit*',k+3,1.7,s=.15),.5,.17),(osc(curve(.2,(0,330),(1,900+90*k)),fm=1.6)*env(.2,.02,.1),.7,0)) for k in range(3)])
make('burst',-10,[mixd((grit(.7,.002,.25),1,0),(thud(.4,80,4),1,0),(osc(curve(.6,(0,180),(.4,1100),(1,700))*(1+.12*np.sin(tau*24*T(.6))),fm=1.1)*env(.6,.03,.3),.8,.04),(ticks(.5,44,2200,330+k),.6,.15)) for k in range(2)],duck=.85)
make('squish',-8.5,[mixd((squelch(.5,10+k),1,.02),(raw(M+'glass_break*',k,.5,s=.3),.45,0),(ticks(.18,70,900,340+k),.7,0),(thud(.25,90),.8,0),(osc(curve(.4,(0,1300-150*k),(1,160)),fm=1.3)*env(.4,.004,.18),.5,.02)) for k in range(4)],duck=.85)
make('stingWarn',-14,[mixd((sweep(hiss(.6),curve(.6,(0,2200),(1,5200)),3)*np.linspace(.1,1,int(.6*SR)),.8,0),(ticks(.58,30,3100,350),.9,0),(osc(curve(.6,(0,300),(1,1250+100*k)),fm=.9)*np.linspace(.1,1,int(.6*SR)),.5,0)) for k in range(2)])
make('lob',-13,[tape(mixd((boing(.45,260+40*k,10,.5),1,0),(osc(curve(.8,(0,420),(.3,1500),(1,520)),fm=.3)*env(.8,.02,.5),.7,.02)),.12,.3,.3) for k in range(2)])
make('acid',-10,[mixd((raw(M+'bubbles*',k,1.1,s=.7),1,0),(sweep(hiss(1.),curve(1.,(0,5200),(1,2600)),1.2)*env(1.,.005,.35),.8,.02),(squelch(.4,20+k),.8,0),(osc(curve(.4,(0,700),(1,130)),fm=1.)*env(.4,.004,.15),.4,0)) for k in range(3)])
make('poof',-13,[mixd((sweep(hiss(.4),curve(.4,(0,3400),(1,500)),1.2)*env(.4,.003,.13),1,0),(ticks(.2,60,800,360+k),.7,0),(osc(curve(.3,(0,600),(1,1900)),fm=.6)*env(.3,.005,.12),.6,.01)) for k in range(3)])
def shriek(s,seed,top=1500): t=T(s); k=1+.09*np.sin(tau*27*t)+.04*np.sin(tau*61*t); return dirt(mixd((osc(curve(s,(0,320),(.18,top),(.7,top*.86),(1,360))*k,fm=1.7,ratio=.5),1,0),(osc(curve(s,(0,480),(.18,top*1.5),(.7,top*1.26),(1,500))*k,fm=.9),.5,0),(circuit(s,curve(s,(0,200),(.2,900),(1,240)),.3,17,seed=seed),.5,0)),1.8)*env(s,.05,s*.7)
make('queenRoar',-7,[plate(tape(shriek(1.05,80+k,1450+150*k),.15,.35,.5),.3,STAGE) for k in range(2)],duck=.55)
make('queenRun',-9,[mixd(*[(thud(.3,58,3),1,i*.15) for i in range(6)],*[(raw('Percussion/LogDrumLo_MedM_v3*',i,.6,s=.25),.6,i*.15) for i in range(6)],(circuit(.9,curve(.9,(0,130),(1,520)),.2,14,seed=83)*np.linspace(.2,1,int(.9*SR)),.6,0))],duck=.8)
make('queenStuck',-5,[plate(mixd((thud(1.3,40,6),1,0),(sweep(hiss(1.4),curve(1.4,(0,3200),(.3,800),(1,200)),1.1)*env(1.4,.004,.5),1,0),(grit(1.3,.01,.5),.7,.05),(rubble(6,.7,.5,1.2,370),.4,.05),(shriek(.8,84,1900),.6,.12)),.3,STAGE)],duck=.4)
make('queenHit',-11,[mixd((squelch(.28,30+k),1,0),(raw(M+'metal_hit*',k,.6,s=.3),.5,0),(osc(curve(.25,(0,1500+150*k),(1,500))*(1+.1*np.sin(tau*40*T(.25))),fm=1.4)*env(.25,.004,.12),.8,0)) for k in range(4)])
make('queenWall',-7,[plate(mixd((thud(.8,50,5),1,0),(raw('Percussion/BDrumNewhit_v7*',0,.6,s=.9),1,0),(rubble(7,.7,.6,1.4,380),.6,.06),(boing(.7,150,8,.4),.6,.05)),.25)],duck=.6)
make('queenSpit',-10,[tape(mixd((squelch(.35,40),1,0),(osc(curve(.4,(0,170),(1,1300)),fm=1.3)*env(.4,.02,.22),1,0),(sweep(hiss(.4),curve(.4,(0,700),(1,3000)),1.6)*env(.4,.02,.15),.6,0)),.1,.3,.3)],duck=.8)
def skitter(): s=2.4; x=ticks(s-.12,34,2100,390); return loop(np.pad(x,(0,max(0,int(s*SR)-len(x)))),.2)
make('skitter',-24,[skitter()],is_loop=True)

# ---------- The lagoon ----------
def drops(s,n,seed,lo=500,hi=2400):
    """Water talking to itself: short rising blips, each a bubble letting go."""
    r=np.random.default_rng(seed)
    def one(): d=.06+.1*r.random(); f=r.uniform(lo,hi); return osc(curve(d,(0,f),(1,f*r.uniform(1.5,2.6))),fm=.25)*env(d,.004,d*.4)
    return mixd(*[(one(),r.uniform(.4,1),s*r.random()) for _ in range(n)])
def slosh(s,a,b,c_,d=.4): return sweep(hiss(s),curve(s,(0,a),(.4,b),(1,c_)),1.4)*env(s,.08,d)
make('valve',-8,[plate(mixd((raw('Percussion/Ratchet1-Fast*',0,.55,s=.7),.7,0),(circuit(.8,curve(.8,(0,420),(.5,980),(1,640)),.12,9,1.6,90)*env(.8,.05,.5),.55,.05),(raw(M+'metal_hit*',2,.45,s=.5),.6,.55),(slosh(1.7,300,1500,500,.8),1,.6),(drops(1.5,16,91),.6,.8),(osc(curve(1.5,(0,90),(.3,60),(1,170))*(1+.18*np.sin(tau*9*T(1.5))),fm=.8)*env(1.5,.1,.8),.7,.65)),.25)],duck=.6)
make('gurgle',-13,[mixd((drops(.5,9,92+k,260,900),1,0),(osc(curve(.55,(0,110+20*k),(1,240+30*k))*(1+.3*np.sin(tau*14*T(.55))),fm=1.1)*env(.55,.08,.3),.8,0),(raw(M+'bubbles*',k,.6,s=.5),.6,0)) for k in range(3)])
def bellow(s,f0,f1,seed): t=T(s); return dirt(mixd((osc(curve(s,(0,f0),(.3,f1),(1,f0*.6))*(1+.08*np.sin(tau*19*t)),'square',fm=1.8),1,0),(circuit(s,curve(s,(0,f0*2),(.3,f1*2),(1,f0)),.3,13,seed=seed),.6,0)),1.5)*env(s,.03,s*.5)
make('gillLeap',-10,[mixd((bellow(.6,150+20*k,330+30*k,95+k),1,.03),(slosh(.5,700,2600,900,.18),.9,0),(drops(.4,6,98+k),.4,.1)) for k in range(3)],duck=.9)
make('flop',-12,[mixd((thud(.22,90,3),1,0),(squelch(.25,50+k),.9,0),(slosh(.25,1800,900,400,.07),.6,0)) for k in range(3)])
make('splut',-13,[mixd((slosh(.6,2600,1100,1600,.18),1,0),(thud(.25,100),.6,0),(drops(.5,7,102+k),.6,.1)) for k in range(3)])
make('lilyOpen',-13,[mixd((osc(curve(.55,(0,170),(1,620+60*k))*(1+.14*np.sign(np.sin(tau*23*T(.55)))),fm=1.5)*np.linspace(.2,1,int(.55*SR)),1,0),(raw('Percussion/Ratchet1-Fast*',0,.7+.1*k,s=.4),.5,.05),(squelch(.4,56),.4,.1)) for k in range(2)])
make('snap',-8,[plate(mixd((raw('Percussion/Claves1_Hit_v3*',k,.55,s=.2),1,0),(raw('Percussion/LogDrumLo_MedM_v3*',k,.8,s=.3),1,0),(thud(.25,75,4),1,0),(raw(M+'glass_break*',k,.7,s=.15),.35,0),(squelch(.3,58+k),.7,.05)),.15) for k in range(3)],duck=.85)
make('wriggle',-15,[mixd((osc(curve(.3,(0,260+40*k),(.5,820),(1,420))*(1+.2*np.sin(tau*27*T(.3))),fm=.9)*env(.3,.02,.15),1,0),(squelch(.2,60+k),.7,0)) for k in range(4)])
make('pop',-12,[mixd((osc(curve(.12,(0,420+90*k),(1,1900+200*k)),fm=.4)*env(.12,.003,.05),1,0),(thud(.12,150),.6,.03),(squelch(.18,64+k),.7,.04)) for k in range(4)])
make('gilCall',-6.5,[plate(tape(mixd((bellow(1.2,62,118,110),1,0),(raw('Brass/Tuba/sus/*v2*',3,.55,s=1.1),.7,0),(osc(curve(1.1,(0,95),(.3,175),(1,60))*(1+.05*np.sin(tau*7*T(1.1))),fm=1.9)*env(1.1,.06,.6),.8,.02),(drops(1.,8,111,200,700),.4,.1)),.2,.3,.4),.3,STAGE)],duck=.5)
make('gilLunge',-5,[plate(mixd((slosh(1.1,500,3400,500,.35),1,0),(thud(1.2,42,5),1,.12),(raw('Percussion/BDrumNewhit_v7*',k,.55,s=1.1),1,.12),(bellow(.8,85,190,112+k),.7,.02),(drops(1.,14,114+k),.45,.3)),.3,STAGE) for k in range(2)],duck=.45)
make('gilBeached',-7,[plate(tape(mixd((osc(curve(1.3,(0,900),(.5,240),(1,70))*(1+.12*np.sin(tau*11*T(1.3))),fm=1.3)*env(1.3,.02,.7),1,0),(thud(.8,50,4),1,.5),(squelch(.7,70),.9,.5),(slosh(1.2,2000,700,300,.5),.7,0),(boing(.8,130,7,.5),.5,.6)),.16,.3,.4),.2)],duck=.6)
make('gilHit',-11,[mixd((squelch(.26,72+k),1,0),(thud(.2,95),.8,0),(osc(curve(.28,(0,520+60*k),(1,210))*(1+.1*np.sin(tau*30*T(.28))),fm=1.6)*env(.28,.004,.14),.8,0)) for k in range(4)])
make('gilSpit',-9,[tape(mixd((osc(curve(.35,(0,90),(1,60))*(1+.35*np.sign(np.sin(tau*31*T(.35)))),fm=2.2)*env(.35,.02,.3),.9,0),(squelch(.4,78),1,.35),(sweep(hiss(.3),curve(.3,(0,500),(1,3600)),1.5)*env(.3,.01,.12),.9,.35),(osc(curve(.3,(0,240),(1,1100)),fm=.9)*env(.3,.01,.15),.7,.36)),.11,.3,.3)],duck=.8)
make('gilWave',-7,[mixd((slosh(1.9,300,1900,900,.9),1,0),(thud(1.,40,4),.9,0),(drops(1.6,18,120),.5,.2),(osc(curve(1.4,(0,60),(1,150)),fm=.9)*env(1.4,.2,.8),.5,0))],duck=.7)
make('gilBack',-10,[mixd((drops(1.4,24,121,220,1200),1,0),(slosh(1.5,400,1300,700,.7),.9,0),(osc(curve(1.2,(0,70),(1,130))*(1+.25*np.sin(tau*8*T(1.2))),fm=1.)*env(1.2,.1,.7),.6,0))])
def lapping(): s=3.4; t=T(s); return loop(mixd((band(hiss(s),180,1100)*(.35+.65*np.maximum(0,np.sin(tau*t/1.7))**2),1,0),(np.pad(drops(s-.6,9,122,400,1500),(0,int(.6*SR)))[:len(t)],.5,0)),.4)
make('lapping',-27,[lapping()],is_loop=True)
def torrent(): s=2.4; t=T(s); return loop(mixd((band(hiss(s),250,2600)*(.75+.25*np.sin(tau*5*t+2*np.sin(tau*1.3*t))),1,0),(np.pad(drops(s-.4,26,123,250,1300),(0,int(.4*SR)))[:len(t)],.7,0),(osc(75+10*np.sin(tau*2.5*t),fm=1.),.4,0)),.35)
make('torrent',-15,[torrent()],is_loop=True)

# ---------- The rocket bike ----------
make('bikeJump',-12,[mixd((boing(.45,190+30*k,9,.4),.8,0),(slosh(.45,600,2800,1200,.2),.9,0),(osc(curve(.4,(0,180),(1,760)),fm=.7)*env(.4,.01,.25),.8,0)) for k in range(2)])
make('bikeLand',-12,[mixd((thud(.35,70,3),1,0),(raw(M+'metal_hit*',k,.6,s=.4),.7,0),(grit(.35,.002,.12,1500,6500),.5,0)) for k in range(3)])
make('bikeHit',-6,[plate(mixd((thud(.6,55,5),1,0),(rubble(7,.45,.6,1.5,400+k),.8,.02),(raw(M+'glass_break*',k,.8,s=.5),.5,.02),(dirt(slosh(.5,3800,900,200,.15),2),.8,0),(boing(.6,150,11,.5),.5,.05)),.2) for k in range(3)],duck=.6)
make('bikeFall',-8,[tape(mixd((osc(curve(1.2,(0,1500),(1,130))*(1+.05*np.sin(tau*11*T(1.2))),fm=.5)*env(1.2,.02,.8),1,0),(thud(.6,50,5),1,.75),(rubble(5,.4,.5,1.2,410),.6,.75)),.14,.3,.4)],duck=.6)
make('boost',-6.5,[plate(mixd((dirt(sweep(hiss(1.4),curve(1.4,(0,250),(.25,3800),(1,700)),1.2)*env(1.4,.03,.6),2.2),1,0),(osc(curve(1.3,(0,70),(.2,360),(1,150)),'square',fm=1.8)*env(1.3,.03,.7),.7,0),(thud(.8,45,5),1,.02),(twang(.6,4200,160,.12),.4,.02)),.2)],duck=.65)
make('ticket',-17,[mixd((osc(np.full(int(.07*SR),1180.*2**(k/12)),fm=.3)*env(.07,.002,.04),.8,0),(osc(np.full(int(.16*SR),1768.*2**(k/12)),fm=.3)*env(.16,.002,.07),1,.06)) for k in (0,2,4,5,7)])
make('near',-13,[mixd((sweep(hiss(.4),curve(.4,(0,900),(.45,4200),(1,700)),3)*env(.4,.12,.12),1,0),(osc(curve(.4,(0,620),(.45,540),(1,300)),fm=.8)*env(.4,.1,.15),.6,0)) for k in range(2)])
make('smash',-8.5,[plate(mixd((rubble(9,.4,.7,1.8,420+k),1,0),(thud(.4,85,4),1,0),(raw(M+'glass_break*',k+2,1.1,s=.35),.5,0),(slosh(.4,4200,1400,500,.12),.6,0)),.15) for k in range(4)],duck=.85)
make('clap',-14,[mixd((raw('Percussion/Claves1_Hit_v3*',k,.45,s=.25),1,0),(raw('Percussion/LogDrumLo_MedM_v3*',k,1.1,s=.25),.8,0),(thud(.15,120),.5,0)) for k in range(2)])
make('mine',-13,[mixd((raw(M+'metal_hit*',k+5,.8,s=.4),1,0),(thud(.2,110),.8,0),(osc(curve(.25,(0,900),(1,300)),fm=1.)*env(.25,.004,.1),.4,0)) for k in range(2)])
make('bikeRam',-8,[plate(mixd((thud(.4,65,4),1,0),(raw(M+'metal_hit*',3,.45,s=.7),1,0),(rubble(4,.3,.6,1.2,430),.6,.02)),.2)],duck=.75)
make('shipIn',-5.5,[plate(tape(mixd((osc(curve(2.,(0,1900),(.6,140),(1,90))*(1+.08*np.sin(tau*7*T(2.))),fm=1.4)*env(2.,.15,1.3),1,0),(circuit(2.,curve(2.,(0,900),(.6,90),(1,60)),.2,9,2.4,440)*env(2.,.2,1.2),.8,0),(raw('Percussion/gongHit_fff.wav',0,.6,s=1.9),.6,.9),(thud(1.2,38,5),1,.95)),.18,.35,.6),.35,STAGE)],duck=.4)
make('shipReels',-10,[mixd((raw('Percussion/Ratchet1-Fast*',0,.6,s=.7),1,0),(rubble(6,.6,.5,.9,441),.7,.1),(osc(curve(.7,(0,240),(1,110)),fm=1.5)*env(.7,.03,.4),.6,0))],duck=.85)
make('shipHit',-15,[mixd((raw(M+'metal_hit*',k+8,1.2,s=.25),1,0),(osc(curve(.18,(0,1500+200*k),(1,500)),fm=1.3)*env(.18,.002,.07),.7,0)) for k in range(4)])
make('shipFlee',-3.5,[plate(tape(mixd((thud(1.6,36,7),1,0),(dirt(sweep(hiss(1.7),curve(1.7,(0,4800),(.25,700),(1,60)),1.1)*env(1.7,.001,.45),3),1,0),(rubble(16,1.6,.4,1.3,450),.7,.1),(osc(curve(2.2,(0,300),(.3,1300),(1,2600))*(1+.12*np.sin(tau*np.cumsum(np.linspace(5,16,int(2.2*SR)))/SR)),fm=.8)*env(2.2,.05,1.5),.7,.3),(boing(1.2,170,7,.6),.6,.35)),.17,.38,.7),.35,STAGE)],duck=.3)
def engine(): s=1.8; t=T(s); return loop(mixd((osc(64+3*np.sin(tau*2.2*t),'square',fm=2.),1,0),(band(hiss(s),500,3600)*(.75+.25*np.sign(np.sin(tau*32*t))),.55,0),(ring(osc(np.full(len(t),340.),fm=.6),16),.18,0)),.3)
make('rocket',-21,[engine()],is_loop=True)
def burning(): s=1.6; t=T(s); return loop(dirt(mixd((band(hiss(s),300,5200),1,0),(osc(98+8*np.sin(tau*13*t),'square',fm=2.4),.7,0)),1.6),.3)
make('burn',-13,[burning()],is_loop=True)

# ---------- Castle Brayne ----------
def spark(s,seed,f=1400): t=T(s); r=np.random.default_rng(seed); g=np.repeat(r.random(int(s*90)+1)>.45,SR//90)[:len(t)].astype(float); return dirt(mixd((high(hiss(s),2600)*g,1,0),(osc(curve(s,(0,f*1.6),(1,f*.5))*np.exp(.5*np.sin(tau*37*t)),'square',fm=2.2)*g,.8,0),(circuit(s,curve(s,(0,f),(1,f*.4)),.4,29,2.6,seed),.6,0)),1.8)
make('coilTurn',-11,[mixd((raw('Percussion/Ratchet1-Fast*',0,.6+.1*k,s=.35),1,0),(raw(M+'metal_hit*',k+4,.55,s=.5),1,.28),(thud(.3,75),.8,.28),(spark(.22,500+k),.4,.34)) for k in range(3)])
make('power',-6.5,[plate(tape(mixd((spark(.7,510,1900)*env(.7,.004,.4),1,0),(osc(curve(1.4,(0,70),(1,520)),'square',fm=1.6)*env(1.4,.1,.8),.8,.05),(thud(.7,48,5),1,.02),(raw(M+'cymb_gong*',0,1.2,s=1.),.4,.05),(osc(curve(1.2,(0,210),(1,1560)),fm=.8)*np.linspace(.1,1,int(1.2*SR)),.5,.1)),.13,.35,.5),.25)],duck=.55)
make('gateOpen',-8,[plate(mixd(*[(raw(M+'metal_hit*',i*3+k,.5+.05*i,s=.3),.6,i*.09) for i in range(8)],(raw('Percussion/Ratchet1-Fast*',0,.5,s=.8),.8,0),(thud(.8,45,4),1,.75),(raw(M+'metal_hit*',2,.35,s=1.),1,.75)),.3,STAGE) for k in range(2)],duck=.7)
make('shock',-8,[mixd((spark(.45,520+k,2300)*env(.45,.002,.25),1,0),(osc(curve(.4,(0,320),(1,1500+200*k))*(1+.2*np.sin(tau*33*T(.4))),fm=1.6)*env(.4,.004,.2),.7,0),(thud(.2,90),.6,0)) for k in range(3)],duck=.75)
make('stormWarn',-14,[mixd((spark(.55,530+k,900)*np.linspace(.1,1,int(.55*SR))**2,1,0),(osc(curve(.55,(0,140),(1,1250)),fm=.9)*np.linspace(.05,1,int(.55*SR)),.6,0)) for k in range(2)])
make('alive',-7,[plate(mixd((spark(.5,540+k,1700)*env(.5,.003,.3),.9,0),(bellow(1.1,75+8*k,210+20*k,541+k),1,.12),(thud(.6,55,4),.9,0),(boing(.6,120,8,.4),.4,.1)),.25,STAGE) for k in range(3)],duck=.6)
make('stitchWarn',-13,[mixd((bellow(.55,95+12*k,150+14*k,550+k),1,0),(raw('Percussion/Ratchet1-Fast*',0,.45,s=.4),.35,.05)) for k in range(3)])
make('stitchSlam',-8.5,[plate(mixd((thud(.5,58,5),1,0),(raw('Percussion/BDrumNewhit_v7*',k,.7,s=.7),1,0),(squelch(.3,560+k),.5,.02),(raw(M+'metal_hit*',k,.5,s=.3),.4,0)),.15) for k in range(3)],duck=.8)
make('unstitch',-9,[mixd((sweep(hiss(.5),curve(.5,(0,900),(1,4600)),3)*env(.5,.01,.3)*(1+.8*np.sign(np.sin(tau*46*T(.5)))),1,0),*[(boing(.3,220+60*i+20*k,12,.4),.5,.14+.09*i) for i in range(4)],(squelch(.4,570+k),.8,.1),(thud(.25,85),.8,.35)) for k in range(3)],duck=.85)
make('batWake',-15,[mixd((osc(curve(.3,(0,2100+200*k),(.4,3300),(1,1700))*(1+.12*np.sin(tau*58*T(.3))),fm=1.2)*env(.3,.01,.16),1,0),(ticks(.3,26,2600,580+k),.6,0),(slosh(.3,900,1700,700,.1),.4,0)) for k in range(4)])
make('batDive',-13,[mixd((sweep(hiss(.5),curve(.5,(0,3800),(.6,900),(1,2400)),3)*env(.5,.05,.25),1,0),(osc(curve(.5,(0,2600+150*k),(1,900))*(1+.06*np.sin(tau*40*T(.5))),fm=.9)*env(.5,.02,.3),.7,0)) for k in range(3)])
make('brainWarn',-13,[mixd((osc(curve(.65,(0,330),(1,990+80*k))*(1+.03*np.sin(tau*9*T(.65))),fm=.35)*np.linspace(.15,1,int(.65*SR)),1,0),(osc(curve(.65,(0,495),(1,1490+90*k))*(1+.04*np.sin(tau*7.4*T(.65))),fm=.3)*np.linspace(.15,1,int(.65*SR)),.7,0),(drops(.6,6,590+k,300,800),.35,0)) for k in range(2)])
make('thought',-12,[tape(mixd((osc(curve(.6,(0,1500+120*k),(.4,620),(1,1050))*(1+.05*np.sin(tau*12*T(.6))),fm=.7)*env(.6,.01,.35),1,0),(twang(.4,2100,420,.1),.5,0),(boing(.4,310,9,.3),.4,.02)),.14,.45,.5) for k in range(3)])
make('shatter',-8.5,[plate(mixd((raw(M+'glass_break*',k,1.,s=.9),1,0),(raw(M+'glass_break*',k+2,1.5,s=.6),.7,.05),(squelch(.45,600+k),.8,.12),(drops(.7,10,601+k,300,1100),.5,.2),(thud(.2,95),.6,0)),.2) for k in range(3)],duck=.8)
make('brayneMark',-8,[plate(mixd((osc(curve(.8,(0,420),(.25,1150),(.7,980),(1,520))*(1+.07*np.sin(tau*8.5*T(.8))),fm=1.5,ratio=.5)*env(.8,.03,.6),1,0),(raw('Percussion/Ratchet1-Fast*',0,.5,s=.6),.5,.1),(thud(.3,70),.7,.5)),.25,STAGE)],duck=.7)
make('brayneCharge',-7.5,[mixd(*[(raw('Percussion/LogDrumLo_MedM_v3*',i,.7,s=.25),1,i*.11) for i in range(8)],*[(thud(.18,70),.8,i*.11) for i in range(8)],(osc(curve(.9,(0,240),(1,820)),fm=1.4)*np.linspace(.2,1,int(.9*SR)),.5,0))],duck=.8)
make('brayneVolley',-8,[tape(mixd((osc(curve(.7,(0,260),(.2,1700),(1,420))*(1+.09*np.sin(tau*14*T(.7))),fm=1.1)*env(.7,.01,.4),1,0),(circuit(.6,curve(.6,(0,1500),(1,300)),.3,21,2.2,610)*env(.6,.01,.3),.6,0),(thud(.4,60),.7,0)),.15,.42,.6)],duck=.7)
make('brayneCall',-9,[plate(mixd(*[(osc(np.full(int(.22*SR),f)*(1+.02*np.sin(tau*7*T(.22))),fm=.5)*env(.22,.01,.14),1,i*.16) for i,f in enumerate((784,988,1319,1175))],(raw('Miscellania Raw/Misc 2/glock_glisses/glock_fx_up_chromatic_fast*',0,1.,s=.8),.5,.1)),.4,STAGE)],duck=.75)
make('brayneStorm',-7.5,[plate(mixd((osc(curve(1.2,(0,180),(.8,1400),(1,1300))*(1+.05*np.sin(tau*9*T(1.2))),fm=1.4)*env(1.2,.2,.9),.9,0),(slosh(1.3,200,900,3000,1.),.8,0),(spark(.8,620,900)*np.linspace(.05,1,int(.8*SR)),.6,.4),(thud(1.,38,4),.8,.2)),.35,STAGE)],duck=.6)
make('strike',-6,[plate(mixd((spark(.25,630+k,3200)*env(.25,.001,.12),1,0),(dirt(sweep(hiss(1.),curve(1.,(0,5200),(.15,900),(1,120)),1.1)*env(1.,.001,.3),2.4),1,0),(thud(.9,42,7),1,0)),.3,STAGE) for k in range(3)],duck=.65)
make('brayneShort',-4.5,[plate(tape(mixd((spark(1.1,640,2600)*env(1.1,.002,.5),1,0),(osc(curve(1.5,(0,1900),(.4,600),(1,45))*(1+.12*np.sin(tau*13*T(1.5))),'square',fm=1.8)*env(1.5,.005,.9),.9,0),(raw(M+'glass_break*',1,.7,s=.5),.5,.05),(thud(1.,44,6),1,0),(boing(.9,180,6,.6),.5,.5)),.16,.35,.6),.25)],duck=.4)
make('brayneHit',-11,[mixd((raw(M+'glass_break*',k,1.7+.1*k,s=.2),.8,0),(squelch(.22,650+k),.9,.01),(osc(curve(.22,(0,1250+130*k),(1,640))*(1+.1*np.sin(tau*32*T(.22))),fm=1.2)*env(.22,.003,.1),.8,0)) for k in range(4)])
make('brayneRise',-8.5,[plate(mixd((osc(curve(1.1,(0,50),(1,760)),'square',fm=1.5)*env(1.1,.1,.8),.8,0),(raw('Percussion/Ratchet1-Fast*',0,.7,s=.7),.7,0),(raw(M+'metal_hit*',4,.5,s=.6),.9,.8),(spark(.4,660,1300),.5,.75)),.2)],duck=.75)
def coilhum(): s=2.; t=T(s); return loop(mixd((osc(120+0*t,'square',fm=1.9),.7,0),(band(hiss(s),1800,6000)*(np.sin(tau*60*t)>.2)*(.7+.3*np.sin(tau*3.1*t)),1,0),(ring(osc(np.full(len(t),480.),fm=1.2),60),.35,0)),.3)
make('coil',-24,[coilhum()],is_loop=True)

# ---------- Reel 6: the diner ----------
def chill(k): return mixd((china(1.2,16,600+k),1,.03),(high(hiss(.9),4200)*env(.9,.004,.35),.8,0),(raw(M+'glass_break*',k,1.5,s=.6),.8,.02),(osc(curve(.8,(0,2600+200*k),(.3,900),(1,3400)),fm=.6)*env(.8,.01,.4),.5,0),(thud(.4,70,4),1.,0),(ticks(.6,55,3200,610+k),.6,.1))
make('freeze',-6.5,[plate(tape(chill(k),.09,.3,.5),.3) for k in range(3)],duck=.6)
make('canFull',-15,[mixd((osc(np.full(int(.7*SR),1760.),fm=.8,ratio=3.01)*env(.7,.001,.22),1,0),(band(hiss(.35),3000,9000)*env(.35,.05,.1),.4,0)) for k in range(1)])
make('thaw',-21,[mixd((drops(.35,4,620+k,500,1500),1,0),(ticks(.2,60,2600,630+k),.6,0)) for k in range(3)])
make('eaten',-20,[mixd((squelch(.28,20+k),1,0),(thud(.2,90),.5,0)) for k in range(3)])
def gulp(s,k): return mixd((osc(curve(s,(0,420-40*k),(.45,130),(1,640)),fm=1.1)*env(s,.02,s*.6),1,0),(squelch(s*.8,24+k),.9,.03),(drops(s,8,640+k,300,1600),.6,s*.4))
make('gloop',-8,[plate(mixd((gulp(.7,k),1,0),(thud(.4,60,3),1,0)),.22) for k in range(3)],duck=.75)
make('iceSmash',-7.5,[plate(mixd((china(.9,18,650+k),1,.01),(raw(M+'glass_break*',k+2,.9,s=.7),1,0),(thud(.3,80),.8,0),(squelch(.4,30+k),.5,.05)),.2) for k in range(3)],duck=.75)
make('blobHop',-15,[mixd((boing(.45,150+30*k,9,.5),1,0),(squelch(.2,34+k),.6,0)) for k in range(3)])
make('blobSplit',-9.5,[mixd((squelch(.45,37+k),1,0),(osc(curve(.4,(0,260),(.3,1100+100*k),(1,300)),fm=1.2)*env(.4,.004,.16),.8,0),(boing(.4,240+40*k,14,.4),.6,.08),(thud(.2,95),.7,0)) for k in range(3)])
def snap(k): return mixd((band(hiss(.05),1400,6000)*env(.05,.0008,.009),1,0),(raw('Percussion/Claves1_Hit_v2*',k,1.7,s=.12),.9,.002))
make('greaserSnap',-13,[mixd((snap(k),1,0),(snap(k+1),.9,.2)) for k in range(3)])
make('shake',-13,[mixd((osc(curve(.4,(0,300),(1,1250+100*k)),fm=.5)*env(.4,.02,.2),.8,0),(slosh(.35,500,1900,700),1,0),(giggle(.35,260,660+k),.5,.05)) for k in range(3)])
make('comb',-10.5,[mixd((sweep(hiss(.22),curve(.22,(0,1400),(.4,6200),(1,2200)),3)*env(.22,.01,.08),1,0),(ticks(.16,90,2700,670+k),.8,0)) for k in range(3)])
def scratch(k): s=.42; t=T(s); return band(hiss(s),500,4200)*np.abs(np.sin(tau*(5+k)*t))**.6*env(s,.01,.3)+.6*osc(300+520*np.sin(tau*(5+k)*t),fm=1.4)*env(s,.01,.25)
make('jukeWarn',-11,[mixd((scratch(k),1,0),(raw(M+'metal_hit*',k+3,.8,s=.3),.4,0)) for k in range(3)])
make('jukeBeat',-6.5,[plate(tape(mixd((thud(.8,46,5),1.3,0),(osc(curve(.6,(0,110),(1,52)),'square',fm=1.2)*env(.6,.003,.25),.8,0),(twang(.7,82,80,seed=680+k),.8,0),(raw(M+'metal_hit*',k,.45,s=.7),.5,0)),.11,.4,.6),.25) for k in range(2)],duck=.55)
make('jukeDisc',-10.5,[mixd((twang(.7,220*2**(k/6),210*2**(k/6),seed=690+k),1,0),(sweep(hiss(.5),curve(.5,(0,700),(1,3000)),4)*np.abs(np.sin(tau*13*T(.5)))*env(.5,.02,.25),.8,0)) for k in range(3)])
make('jukeDie',-6.5,[plate(mixd(*[(twang(1.3,f,f*.5,.4,seed=700+i),.7,.05*i) for i,f in enumerate((82,123,165,247,330))],(raw(M+'glass_break*',k,.7,s=.9),1,0),(rubble(8,.8,seed=71+k),.8,.05),(thud(.6,55,4),1,0)),.3) for k in range(2)],duck=.5)
make('glorp',-17,[mixd((osc(curve(.2,(0,240+50*k),(1,480+60*k)),fm=.9)*env(.2,.005,.07),1,0),(drops(.18,2,710+k,300,800),.6,.03)) for k in range(4)])
make('dessertCrouch',-11,[mixd((gulp(.8,k),1,0),(osc(curve(.9,(0,60),(1,130)),'square',fm=1.6)*env(.9,.1,.5),.7,0)) for k in range(2)])
make('dessertJump',-8.5,[mixd((boing(1.,95,6,.6),1,0),(osc(curve(.9,(0,180),(1,1100+120*k)),fm=.8)*env(.9,.02,.5),.7,0),(squelch(.4,50+k),.7,0)) for k in range(2)])
make('dessertLand',-5,[plate(tape(mixd((thud(1.,38,5),1.4,0),(squelch(.8,53+k),1.1,0),(low(hiss(.7),500)*env(.7,.004,.2),.9,0),(raw(M+'cymb_gong*',0,.6,s=1.),.4,0),(drops(.9,18,720+k,300,1700),.6,.15)),.12,.35,.5),.2) for k in range(3)],duck=.45)
make('dessertGurgle',-9,[mixd((bellow(1.,75+10*k,120,730+k),.8,0),(drops(1.1,24,735+k,180,700),1,0)) for k in range(2)])
make('dessertSpit',-7.5,[mixd(*[(osc(curve(.25,(0,240+60*i),(.3,900),(1,300)),fm=1.3)*env(.25,.003,.1),.9,.09*i) for i in range(5)],(thud(.3,80),.8,0),(squelch(.6,56+k),.8,0)) for k in range(2)],duck=.7)
make('dessertFrozen',-5.5,[plate(mixd((chill(5),1,0),(thud(.8,48,5),1.1,.04),(osc(curve(1.1,(0,900),(1,110)),fm=1.5)*env(1.1,.004,.6),.7,.02),(raw(M+'cymb_gong*',0,1.8,s=1.2),.5,.02)),.35)],duck=.4)
make('dessertHit',-11,[mixd((china(.35,6,740+k),1,0),(raw(M+'metal_hit*',k+2,1.6,s=.2),.5,0),(thud(.15,120),.7,0)) for k in range(4)])
make('dessertThaw',-6.5,[plate(mixd((boing(1.1,120,8,.6),1,0),(china(.9,14,750+k),.8,0),(squelch(.8,60+k),1,.03),(thud(.5,60,4),1,0)),.25) for k in range(2)],duck=.55)
def bubbling(): s=3.2; return loop(mixd((np.pad(drops(s-.5,16,760,130,520),(0,int(.5*SR)))[:int(s*SR)],1,0),(low(hiss(s),240),.35,0)),.35)
make('bubble',-27,[bubbling()],is_loop=True)
def bopper():                                          # the same three chords, through a wall, for ever
    b=60/132; s=b*8; x=np.zeros(int(s*SR)+SR); 
    for i in range(16):
        f=[110,110,87.3,98][i//4]; y=twang(.4,f*(2 if i%2 else 1),f*(2 if i%2 else 1),seed=770+i%4)*.7; a=int(i*b/2*SR); x[a:a+len(y)]+=y[:len(x)-a]
        if i%4==2: n=band(hiss(.12),900,5000)*env(.12,.001,.03); x[a:a+len(n)]+=n*.8
    return loop(band(ring(x[:int(s*SR)],1.)*0+x[:int(s*SR)],220,2600),.05)
make('bopper',-22,[bopper()],is_loop=True)

# ---------- Reel 7: the valley ----------
make('milkshake',-12,[mixd((squelch(.4,80+k),1,0),(thud(.2,110),.7,0),(drops(.35,6,800+k,400,1500),.6,.05)) for k in range(3)])
make('rock',-9,[mixd((thud(.35,70,4),1.2,0),(rubble(5,.3,.4,1.,seed=810+k),.8,0),(band(hiss(.25),300,2400)*env(.25,.002,.07),.7,0)) for k in range(3)])
make('lava',-8,[mixd((high(hiss(1.),1800)*env(1.,.02,.45),1,0),(squelch(.6,84+k),.8,.02),(thud(.4,60),.8,0),(osc(curve(.5,(0,900),(1,200)),fm=1.2)*env(.5,.01,.2),.5,0)) for k in range(2)],duck=.75)
make('barrierSmash',-5,[plate(tape(mixd((thud(1.,42,5),1.4,0),(rubble(22,.8,.35,1.1,seed=820+k),1.1,0),(raw('Percussion/Claves1_Hit_v2*',k,.35,s=.4),1,.01),(raw('Percussion/Claves1_Hit_v2*',k+1,.5,s=.4),1,.09),(band(hiss(.8),250,3600)*env(.8,.003,.22),1,0)),.1,.3,.5),.2) for k in range(2)],duck=.45)
make('barrierCrack',-8,[mixd((thud(.6,55,4),1.2,0),(rubble(9,.5,.4,1.,seed=830+k),1,0),(ticks(.3,60,1100,835+k),.8,.02)) for k in range(2)],duck=.7)
def beast(s,f0,f1,k,rough=17,growl=.8): t=T(s); return dirt(mixd((osc(curve(s,(0,f0),(.25,f1),(.7,f1*.8),(1,f0*.6))*(1+.1*np.sin(tau*rough*t)),'square',fm=2.1),1,0),(band(hiss(s),200,2600)*(.6+.4*np.sin(tau*rough*1.5*t)),growl,0),(osc(curve(s,(0,f0*3.1),(.3,f1*3.2),(1,f0*2)),fm=1.7,ratio=.5),.5,0)),1.7)*env(s,.05,s*.55,s*.2)
make('snort',-9.5,[mixd((band(hiss(.35),250,1700)*env(.35,.03,.1),1.2,0),(band(hiss(.4),250,1500)*env(.4,.03,.12),1,.32),(beast(.6,70,110+12*k,k),.7,.05)) for k in range(3)])
make('stampede',-9,[mixd((beast(1.,85,170+15*k,k,13),1,0),(thud(.4,55),.8,0),(thud(.4,55),.8,.16),(thud(.4,55),.8,.3)) for k in range(2)],duck=.7)
make('tankBonk',-9,[mixd((raw(M+'cymb_gong*',0,1.5+.2*k,s=1.1),1,0),(thud(.3,85),1,0),(boing(.7,300+40*k,13,.3),.5,.05)) for k in range(2)])
make('raptorCall',-10.5,[mixd((shriek(.55,850+k,1300+150*k),1,0),(giggle(.35,420+40*k,855+k),.5,.18)) for k in range(3)])
make('raptorPounce',-12,[mixd((shriek(.3,860+k,1700),.8,0),(sweep(hiss(.3),curve(.3,(0,600),(1,3200)),3)*env(.3,.02,.12),1,0)) for k in range(3)])
make('pteroWarn',-11.5,[mixd((shriek(.4,870+k,900+90*k),1,0),(shriek(.25,875+k,1050),.8,.3)) for k in range(3)])
make('pteroDive',-13,[mixd((osc(curve(.8,(0,1700+120*k),(1,420)),fm=.3)*env(.8,.02,.5),1,0),(band(hiss(.3),500,2500)*env(.3,.04,.1),.5,0)) for k in range(2)])
make('reginaRoar',-4.5,[plate(tape(mixd((beast(1.7,62,150,1,15,1.),1.3,0),(bellow(1.6,58,105,880),1,0),(shriek(1.2,881,620),.4,.1),(thud(.8,40),.7,0)),.13,.35,.6),.35)],duck=.35)
make('reginaMark',-9,[mixd((beast(.8,75,125+10*k,k,20),1,0),(giggle(.5,210,885+k),.4,.2)) for k in range(2)])
make('reginaLunge',-7.5,[mixd((beast(.6,95,210,k,23),1,0),(raw('Percussion/Claves1_Hit_v2*',k,.6,s=.25),1.2,.42),(thud(.3,60),1,.42)) for k in range(2)],duck=.7)
make('reginaWind',-10,[mixd((sweep(hiss(.8),curve(.8,(0,250),(1,900)),3)*env(.8,.3,.3),1,0),(beast(.6,60,90,k),.7,0)) for k in range(1)])
make('reginaSweep',-7.5,[mixd((sweep(hiss(.6),curve(.6,(0,500),(.4,2600),(1,300)),2)*env(.6,.08,.2),1.3,0),(thud(.5,50),1,.1),(rubble(5,.3,seed=890+k),.5,.1)) for k in range(2)],duck=.75)
make('reginaDown',-4.5,[plate(tape(mixd((thud(1.2,34,6),1.6,.25),(beast(.9,160,80,2,19),1,0),(rubble(12,.7,.3,.9,seed=895),.8,.27),(china(.7,10,896),.5,.3),(low(hiss(.9),420)*env(.9,.004,.3),1,.25)),.12,.4,.6),.28)],duck=.35)
make('reginaRise',-10,[mixd((beast(.9,55,100,k),1,0),(giggle(.4,230,898+k),.4,.4)) for k in range(1)])
make('reginaHit',-11.5,[mixd((thud(.2,130),1,0),(squelch(.18,90+k),.6,0),(raw(M+'metal_hit*',k+3,1.3,s=.15),.35,0)) for k in range(4)])
def thunder():
    s=2.2; x=np.zeros(int(s*SR)+SR); r=np.random.default_rng(900)
    for i in range(30): y=thud(.3,r.uniform(48,85))*r.uniform(.5,1); a=int((i+r.random()*.5)*s/31*SR); x[a:a+len(y)]+=y
    return loop(mixd((x[:int(s*SR)],1,0),(band(hiss(s),120,900),.2,0)),.2)
make('thunder',-15,[thunder()],is_loop=True)


# ---------- Reel 8: the fair ----------
def glass(s,n,seed,lo=1900,hi=5200): r=np.random.default_rng(seed); return mixd(*[(osc(np.full(int(.35*SR),r.uniform(lo,hi)),fm=.4,ratio=2.76)*env(.35,.001,.06),r.uniform(.3,1),s*r.random()**1.3) for _ in range(n)])
def pipes(s,notes,wob=6.6): t=T(s); return sum(osc(f*(1+.008*np.sin(tau*wob*t+i)))+.4*osc(f*2.004) for i,f in enumerate(notes))*np.minimum(1,t/.015)+band(hiss(s),1200,5000)*.35*np.exp(-t*30)
def balloonrub(s,f0,f1,seed): t=T(s); g=(np.sin(tau*(38+14*np.sin(tau*3*t+seed))*t)>-.2)*1.; return dirt(osc(curve(s,(0,f0),(1,f1))*(1+.05*np.sin(tau*31*t)),'square',fm=1.1)*low(g,900),1.6)
def whinny(s,f,seed): t=T(s); return dirt(mixd((osc(curve(s,(0,f*.8),(.15,f*1.5),(1,f*.55))*(1+.13*np.sin(tau*15*t)),'square',fm=1.6),1,0),(circuit(s,curve(s,(0,f*2),(.2,f*3),(1,f)),.3,15,seed=seed),.5,0),(pipes(s,[f*.75,f*1.06]),.35,0)),1.5)*env(s,.02,s*.55)
def haha(n,base,seed): r=np.random.default_rng(seed); return mixd(*[(dirt(osc(curve(.15,(0,base*1.3*k),(1,base*.8*k)),'square',fm=2.1)*env(.15,.006,.05)+band(hiss(.15),900,3000)*.25*env(.15,.004,.03),1.7),1,i*.155+r.uniform(0,.01)) for i in range(n) for k in [1.25-.45*i/n]])
def klok(k,sp=1.): return raw('Percussion/Claves1_Hit_v2*',k,sp,s=.2)
make('ping',-15,[mixd((osc(curve(.3,(0,3200+240*k),(.3,2100),(1,1500)),fm=.5)*env(.3,.001,.07),1,0),(glass(.05,3,900+k),.6,0)) for k in range(4)])
make('mirrorTurn',-12,[mixd((dirt(osc(curve(.42,(0,520),(.5,980+70*k),(1,700))*(1+.05*np.sin(tau*43*T(.42))),'square',fm=1.4)*env(.42,.05,.2),1.4),.7,0),(klok(k,.8),1,.36),(glass(.08,4,910+k),.5,.36)) for k in range(2)])
make('lampOn',-6.5,[plate(tape(mixd(*[(pipes(.5,[f,f*1.26,f*1.5])*env(.5,.01,.25),.8,i*.11) for i,f in enumerate((523,659,784,1047))],*[(raw('Percussion/Glock/glock_medium_C*',i,1.4,s=.4),.8,.44+i*.06) for i in range(8)]),.12,.3,.5),.25)],duck=.7)
make('shutter',-6.5,[plate(mixd(*[(raw(M+'metal_hit*',i,1.3-.03*i,s=.14),.5+.03*i,i*.045) for i in range(16)],(thud(.6,55),1.3,.74),(rubble(6,.3,seed=915),.8,.74)),.25)],duck=.7)
make('balloonPuff',-11,[mixd((balloonrub(.75,180+20*k,640+40*k,k),1,0),(sweep(hiss(.75),curve(.75,(0,600),(1,3000)),3)*env(.75,.5,.3),.5,0)) for k in range(3)])
make('balloonBurst',-5.5,[plate(mixd((high(hiss(.5),300)*env(.5,.0005,.03),1.6,0),(thud(.5,75,4),1.4,0),(band(hiss(.5),400,2600)*env(.5,.002,.12),.8,.01),(giggle(.5,420,920+k),.35,.18)),.3) for k in range(2)],duck=.55)
make('pop2',-10,[mixd((high(hiss(.12),900)*env(.12,.0005,.014),1.4,0),(thud(.12,190+30*k,3),1,0),(balloonrub(.4,900+90*k,210,k)*env(.4,.01,.2),.5,.05)) for k in range(4)])
make('waxAim',-12,[mixd((klok(k,1.1),1,0),(klok(k+1,.9),1,.09),(squelch(.2,k),.4,.1)) for k in range(3)])
make('waxGun',-10,[mixd((dirt(band(hiss(.16),250,3800)*env(.16,.0008,.028),2.2),1.2,0),(thud(.14,120+9*k),1.1,0),(raw(M+'metal_hit*',k,1.8,s=.08),.3,.02)) for k in range(4)])
make('waxMelt',-9,[tape(mixd((squelch(.75,k),1,0),(giggle(.7,190,930+k,.35),.6,.05),(osc(curve(.8,(0,300),(1,60)),fm=2.2)*env(.8,.02,.4),.8,0)),.1,.25,.4) for k in range(3)])
make('waxBack',-10,[mixd((squelch(.5,k+4)[::-1],1,0),(osc(curve(.55,(0,60),(1,260+20*k)),fm=2.)*env(.55,.3,.2),.8,0),(klok(k,.7),.9,.52)) for k in range(2)])
make('whinny',-10.5,[plate(whinny(.95,520+60*k,940+k),.22) for k in range(3)])
make('grinMark',-8.5,[mixd((haha(3,330+20*k,950+k),.8,0),(sweep(hiss(.8),curve(.8,(0,2600),(1,300)),4)*env(.8,.3,.4),.7,0),(osc(curve(.8,(0,900),(1,240)),fm=.4)*env(.8,.05,.5),.5,0)) for k in range(2)])
make('grinSlam',-6.5,[plate(mixd((thud(.6,62+6*k),1.5,0),(band(hiss(.25),500,4200)*env(.25,.0008,.03),1.2,0),(band(hiss(.2),900,5000)*env(.2,.0008,.02),.6,.03)),.25) for k in range(3)],duck=.6)
make('grinJuggle',-9.5,[mixd(*[(boing(.4,240+80*i+20*k,14,.3),.8,i*.13) for i in range(3)],(haha(2,380,960+k),.5,.1)) for k in range(2)])
make('grinLaugh',-5.5,[plate(tape(mixd((haha(8,340+30*k,970+k),1.2,0),(haha(7,120,975+k),.7,.08),(pipes(1.2,[262,370,466])*env(1.2,.02,.7),.35,0)),.14,.35,.6),.32) for k in range(2)],duck=.45)
make('grinTurn',-10,[mixd(*[(klok(i,.8+.05*i),1,i*.05) for i in range(7)],(dirt(osc(curve(.5,(0,300),(.5,620),(1,380)),'square',fm=1.6)*env(.5,.05,.25),1.4),.5,0)) for k in range(1)])
make('grinHop',-6,[plate(mixd((thud(.9,42,5),1.6,0),(rubble(7,.35,.4,1.1,seed=980+k),.8,.01),(boing(.6,150,9,.4),.6,.02)),.25) for k in range(2)],duck=.6)
make('grinCrack',-10,[mixd((klok(k,.62+.06*k),1.2,0),(klok(k+1,.5),.8,.015),(ticks(.18,70,1400,985+k),.5,.02),(dirt(osc(curve(.22,(0,520),(1,300)),'square',fm=1.9)*env(.22,.01,.09),1.5),.4,.05)) for k in range(4)])
make('grinOpen',-4.5,[plate(tape(mixd(*[(klok(i,1.1-.05*i),1,.02+i*.06) for i in range(10)],(shriek(.7,990,900),.5,0),(thud(1.,40,6),1.4,.62),(boing(1.1,190,7,.5),.7,.6)),.13,.4,.6),.3)],duck=.4)
make('grinHit',-11,[mixd((klok(k,.75+.07*k),1.2,0),(thud(.14,170),.7,0),(raw(M+'metal_hit*',k,1.6,s=.08),.25,0)) for k in range(4)])
make('grinRise',-9,[mixd(*[(klok(i,.6+.06*i),.9,i*.055) for i in range(9)],(haha(2,300,995),.8,.55)) for k in range(1)])

# ---------- The runaway wheel ----------
make('ramp',-7,[plate(tape(mixd((thud(.25,90,3),1,0),(sweep(hiss(.9),curve(.9,(0,500),(.5,4200),(1,900)),2.5)*env(.9,.12,.4),1,0),(pipes(.7,[392,494,587])*env(.7,.02,.3),.6,.05),(osc(curve(.9,(0,300),(.55,1300),(1,700))*(1+.05*np.sin(tau*9*T(.9))),fm=.5)*env(.9,.05,.45),.5,0)),.12,.3,.5),.2)],duck=.75)
make('wires',-7,[mixd((twang(.9,190,90),1,0),(twang(.8,280,140,seed=3),.8,.03),(glass(.4,12,1000+k),.8,.02),(dirt(band(hiss(.5),900,7000)*(R.random(int(.5*SR))>.8)*env(.5,.002,.15),1.5),.6,.02)) for k in range(2)],duck=.7)
make('wheelIn',-4.5,[plate(tape(mixd((dirt(osc(curve(1.1,(0,95),(.6,170),(1,60))*(1+.09*np.sin(tau*23*T(1.1))),'square',fm=2.2)*env(1.1,.2,.7),1.6),.8,0),(raw(M+'metal_hit*',2,.4,s=.9),1.2,1.05),(thud(1.3,36,6),1.6,1.05),(rubble(14,.9,.35,.9,seed=1010),.8,1.1),(pipes(.9,[196,277,370])*env(.9,.02,.5),.5,1.1)),.16,.35,.7),.3)],duck=.4)
make('wheelHit',-14.5,[mixd((raw(M+'metal_hit*',k+5,.95+.08*k,s=.25),1,0),(thud(.14,150),.6,0),(glass(.03,2,1020+k),.3,.01)) for k in range(4)])
make('wheelCar',-6.5,[plate(mixd((raw(M+'metal_hit*',k,.55,s=.6),1.2,0),(boing(.7,170+30*k,8,.45),.8,.05),(rubble(8,.5,.5,1.3,seed=1030+k),.8,.06),(haha(2,520,1034+k),.3,.25)),.22) for k in range(3)],duck=.7)
make('wheelWarn',-7.5,[mixd((dirt(osc(curve(1.,(0,60),(1,150))*(1+.12*np.sin(tau*31*T(1.))),'square',fm=2.6)*env(1.,.08,.8),1.8),1,0),(band(hiss(1.),1500,6000)*(.5+.5*np.sign(np.sin(tau*19*T(1.))))*env(1.,.1,.7),.6,0),(raw(M+'metal_hit*',4,.7,s=.3),.8,0)) for k in range(1)],duck=.7)
make('wheelBack',-6,[plate(mixd((thud(1.4,34,5),1.4,0),*[(thud(.3,60-2*i),1.,.1+i*.13) for i in range(8)],(low(hiss(1.5),500)*env(1.5,.3,.7),1,0)),.2)],duck=.6)
make('wheelSpill',-9,[mixd(*[(balloonrub(.35,300+90*i,700+80*i,i),.7,i*.09) for i in range(4)],(haha(4,300+20*k,1040+k),.8,.1)) for k in range(2)])
make('wheelDown',-3.5,[plate(tape(mixd((thud(1.6,34,7),1.2,0),(rubble(18,1.2,.35,1.,seed=1050),.9,0),(slosh(2.2,300,2600,200,.9),1.4,.75),(thud(1.,45,4),1.2,.8),(drops(1.2,14,1051),.5,1.2),(shriek(.9,1052,1100),.35,.2)),.15,.35,.7),.35)],duck=.35)

# ---------- Stagehand 88 ----------
make('rivet',-11,[mixd((dirt(band(hiss(.14),600,6500)*env(.14,.0006,.018),2),1,0),(raw(M+'metal_hit*',k+2,1.9+.1*k,s=.12),.9,.004),(thud(.12,150),.9,0),(sweep(hiss(.16),curve(.16,(0,5200),(1,1600)),3)*env(.16,.01,.05),.4,.03)) for k in range(4)])
make('ricochet',-13,[mixd((osc(curve(.4,(0,1500+260*k),(.2,2900+300*k),(1,900)),fm=.6)*env(.4,.001,.1),1,0),(raw(M+'metal_hit*',k,2.1,s=.1),.7,0)) for k in range(4)])
make('teaBreak',-5.5,[plate(tape(mixd((pipes(1.5,[587,740])*curve(1.5,(0,.2),(.1,1),(.75,1),(1,0)),1,0),(sweep(hiss(1.4),curve(1.4,(0,1800),(.3,4200),(1,2600)),3)*env(1.4,.1,.8),.6,0),*[(raw('Percussion/Glock/glock_medium_C*',i,.9+.12*i,s=.4),.6,1.15+i*.11) for i in range(3)],(china(.4,4,1101),.5,1.3)),.12,.3,.5),.2)],duck=.55)
make('crate',-9,[mixd(*[(klok(i+k,.55+.05*i),1,i*.035) for i in range(4)],(thud(.25,95),1,.12),(band(hiss(.45),300,1600)*env(.45,.05,.2),.5,.12)) for k in range(2)])
make('returned',-8.5,[mixd((boing(.45,310+40*k,13,.4),1,0),(klok(k,.8),1,0),(raw('Percussion/Glock/glock_medium_C*',k,1.5,s=.4),.8,.06)) for k in range(2)])

# ---------- Reel 9: the shop ----------
def heels(n,gap,k=0,f=1.): return mixd(*[(mixd((klok(i+k,1.5*f),1,0),(raw('Percussion/Glock/glock_medium_C*',i,2.6,s=.05),.25,0)),.7+.3*(i%2),i*gap) for i in range(n)])
def rip(s,k): t=T(s); return band(hiss(s),700+120*k,7500)*(np.sin(tau*(46+34*t/s)*t)>-.1)*env(s,.02,s*.7)
def chime(fs,gap=.16): return mixd(*[(osc(np.full(int(1.1*SR),f),fm=.7,ratio=3.01)*env(1.1,.002,.35),1,i*gap) for i,f in enumerate(fs)])
make('dummyGo',-10,[mixd((heels(6,.075,k,1+.08*k),1,0),(sweep(hiss(.4),curve(.4,(0,900),(1,2600)),3)*env(.4,.1,.2),.35,0)) for k in range(3)])
make('dummyStop',-14,[mixd((heels(2,.05,k,.8),1,0)) for k in range(3)])
make('display',-7,[plate(tape(mixd((heels(2,.09,2,.7),1,0),(chime([1047,1319,1568,2093],.09),1,.14),(pipes(.5,[523,659,784])*env(.5,.01,.2),.4,.14)),.1,.25,.4),.2)],duck=.7)
make('grille',-7,[plate(mixd(*[(raw(M+'metal_hit*',i,1.5+.02*i,s=.12),.4,i*.04) for i in range(18)],(raw(M+'metal_hit*',3,.6,s=.6),1.1,.74),(thud(.5,60),1,.74)),.22)],duck=.7)
make('hatOn',-9,[mixd((boing(.5,330+40*k,12,.4),1,0),(squelch(.18,k),.5,.05),(giggle(.4,460,1200+k),.4,.12)) for k in range(2)])
make('hatFlap',-13,[mixd(*[(mixd((klok(i,1.9),1,0),(band(hiss(.08),500,2500)*env(.08,.005,.02),.8,0)),1,i*.1) for i in range(4)]) for k in range(1)])
make('hatPop',-9,[mixd((thud(.15,170,3),1,0),(boing(.45,520+60*k,16,.4),.8,.03),(giggle(.4,560,1210+k,.4),.5,.06)) for k in range(3)])
make('mummyWind',-9.5,[tape(mixd((bellow(.75,95+12*k,170,1220+k),.8,0),(sweep(hiss(.8),curve(.8,(0,400),(1,2400)),3)*env(.8,.3,.4),.7,0)),.11,.25,.4) for k in range(3)])
make('mummyLash',-8.5,[mixd((sweep(hiss(.35),curve(.35,(0,900),(.4,6200),(1,1500)),2.5)*env(.35,.03,.09),1.2,0),(high(hiss(.1),1200)*env(.1,.0006,.014),1.2,.16),(thud(.15,140),.6,.16)) for k in range(3)])
make('unwrap',-8.5,[tape(mixd((rip(.6,k),1,0),(bellow(.7,150,60,1230+k),.6,.05),(low(hiss(.6),700)*env(.6,.05,.25),.8,.2)),.1,.25,.4) for k in range(3)])
make('managerWrap',-15,[mixd((low(hiss(.2),900)*env(.2,.002,.05),1,0),(thud(.14,120+15*k),.7,0)) for k in range(4)])
make('managerSnag',-6,[plate(mixd((rip(.7,k),1.2,0),(shriek(.45,1240+k,700),.5,.12),(heels(3,.06,k),.7,0)),.2) for k in range(2)],duck=.6)
make('managerSpun',-4.5,[plate(tape(mixd((rip(1.3,2),1,0),(osc(curve(1.4,(0,300),(.6,1100),(1,700))*(1+.2*np.sin(tau*np.cumsum(np.linspace(4,13,int(1.4*SR)))/SR)),fm=1.)*env(1.4,.1,.9),.8,0),(bellow(1.1,190,320,1250),.7,.1)),.13,.35,.6),.3)],duck=.4)
make('managerRewrap',-9,[mixd((rip(.8,1)[::-1],.8,0),(bellow(.3,110,150,1260),.9,.75),(bellow(.35,100,120,1261),.9,1.1))])
make('managerWarn',-8.5,[mixd(*[(klok(i%3,2.),.7,i*.045) for i in range(14)],(sweep(hiss(.8),curve(.8,(0,700),(1,3000)),3)*env(.8,.5,.3),.6,0))])
make('managerLash',-5.5,[plate(mixd((chime([1568,2093],.05),1.2,.03),(raw(M+'metal_hit*',4,1.2,s=.3),.9,0),(sweep(hiss(.5),curve(.5,(0,1200),(.3,7000),(1,1500)),2.5)*env(.5,.02,.14),1.2,0),(thud(.4,70),1,.05)),.2)],duck=.6)
make('managerSale',-8,[plate(tape(mixd((bellow(.9,130,230,1270),1,0),(pipes(.8,[330,415,494])*env(.8,.03,.4),.5,.05)),.14,.35,.6),.25)],duck=.7)
make('managerTag',-8.5,[mixd((thud(.35,75+8*k),1.3,0),(band(hiss(.18),500,5000)*env(.18,.0008,.025),1,0),(raw('Percussion/Glock/glock_medium_C*',k,1.7,s=.3),.4,.02)) for k in range(3)])
make('managerBell',-7.5,[plate(mixd((chime([2349,2349],.17),1.3,0),(klok(1,1.3),.5,0),(klok(2,1.3),.5,.17)),.25)],duck=.8)
make('managerHit',-11,[mixd((low(hiss(.16),1500)*env(.16,.001,.04),1,0),(thud(.16,150+15*k),1,0),(squelch(.12,k),.4,.02)) for k in range(4)])

# ---------- Reel 10: the Moon ----------
def bloop(s,a,b,wob=9): t=T(s); return osc(curve(s,(0,a),(1,b))*(1+.05*np.sin(tau*wob*t)),fm=.7,ratio=1.5)*env(s,.01,s*.5)
def spring_up(s,f,k): return mixd((boing(s,f*(1+.1*k),14,.45),1,0),(bloop(s*.8,f*.8,f*2.6),.5,.02))
def lips(s,seed): t=T(s); return dirt(mixd((osc(curve(s,(0,95),(.5,70),(1,120)),'square',fm=1.6)*(np.sin(tau*31*t)>-.3),1,0),(band(hiss(s),200,900)*(np.sin(tau*31*t)>0),.7,0)),1.7)*env(s,.03,s*.8)
make('button',-7.5,[plate(mixd((thud(.3,85),1.2,0),(raw(M+'metal_hit*',7,.8,s=.4),.8,.01),(chime([784,1175],.09),.9,.1)),.2)],duck=.7)
make('airlock',-7,[plate(mixd((sweep(hiss(1.1),curve(1.1,(0,6500),(.3,3200),(1,700)),1.5)*env(1.1,.01,.5),1.1,0),(raw(M+'metal_hit*',2,.5,s=.8),1,.75),(thud(.5,55),1,.75),(bloop(.5,220,440),.4,.1)),.25)],duck=.7)
make('web',-10.5,[mixd((squelch(.24,k+3),1,0),(twang(.4,340+60*k,210,.03,1300+k),.6,.03)) for k in range(3)])
make('spiderHiss',-10,[mixd((sweep(hiss(.55),curve(.55,(0,3000),(.5,6500),(1,3500)),2)*(.55+.45*np.sign(np.sin(tau*24*T(.55))))*env(.55,.05,.3),1,0),(ticks(.5,26,2600+300*k,1310+k),.8,0)) for k in range(3)])
make('spiderLeap',-9.5,[tape(mixd((spring_up(.7,260,k),1,0),(giggle(.45,620,1320+k,1.2),.4,.1)),.12,.3,.5) for k in range(3)])
make('spiderLand',-13,[mixd(*[(klok(i+k,.7+.1*i),.8,i*.025) for i in range(8)],(thud(.16,120),.9,.02)) for k in range(3)])
make('trooperAim',-11.5,[mixd((klok(1,1.2),.7,0),(klok(2,1.5),.7,.07),(bloop(.45,300+30*k,900+60*k,17),1,.12)) for k in range(3)])
make('trooperShoot',-8.5,[tape(mixd((sweep(hiss(.25),curve(.25,(0,7000),(1,600)),3)*env(.25,.002,.08),1,0),(osc(curve(.35,(0,1900),(1,160)),fm=1.3)*env(.35,.002,.14),1.1,0),(bellow(.4,260+30*k,150,1330+k),.7,.12)),.1,.28,.5) for k in range(3)])
make('helmetPop',-7.5,[mixd((glass(.5,16,1340+k),1,0),(thud(.12,260,3),1,0),(balloonrub(.75,1100,240,1343+k)*np.linspace(1,.2,int(.75*SR)),.7,.06)) for k in range(3)])
make('craterPucker',-9,[mixd((lips(.5,k),1,0),(balloonrub(.45,140,330,1350+k),.5,.05)) for k in range(2)])
make('craterSpit',-6,[plate(mixd((thud(.4,70,4),1.4,0),(sweep(hiss(.6),curve(.6,(0,400),(.25,5200),(1,1200)),1.8)*env(.6,.01,.18),1.1,0),(spring_up(.9,180,k),.9,.04),(squelch(.2,9+k),.7,0)),.2) for k in range(2)],duck=.6)
make('craterGrumble',-10,[tape(mixd((bellow(.6,85,60,1360),1,0),(lips(.4,3),.6,.1)),.13,.3,.5)])
make('craterRock',-9.5,[mixd((bellow(.4,120+15*k,190,1365+k),1,0),(rubble(5,.4,.7,1.3,1368+k),.4,.05)) for k in range(3)])
make('moonRock',-8.5,[mixd((thud(.35,90+10*k),1.3,0),(klok(k,.55),1,0),(rubble(7,.45,.8,1.6,1372+k),.55,.02)) for k in range(3)])
make('seleniaRaise',-8.5,[tape(mixd((haha(4,430,1380),1,0),*[(klok(i,.8+.12*i),.7,i*.07) for i in range(8)]),.13,.3,.5)])
make('seleniaJab',-8,[mixd((thud(.35,68+7*k),1.4,0),(klok(k,.6),1,0),(band(hiss(.12),500,3800)*env(.12,.0008,.025),.8,0)) for k in range(4)])
make('seleniaSpin',-8.5,[tape(mixd((osc(curve(1.,(0,260),(1,980))*(1+.09*np.sin(tau*np.cumsum(np.linspace(5,15,SR))/SR)),fm=.8)*env(1.,.1,.7),1,0),(sweep(hiss(1.),curve(1.,(0,500),(1,4200)),2)*env(1.,.4,.4),.7,0)),.12,.3,.5)])
make('seleniaRing',-6.5,[plate(mixd((thud(.6,52,3),1.5,0),(sweep(hiss(.9),curve(.9,(0,3800),(1,300)),1.8)*env(.9,.01,.35),1,0),(pipes(.6,[196,233,277])*env(.6,.01,.2),.5,0)),.25)],duck=.7)
make('seleniaWeave',-10,[mixd(*[(klok(i%4,1.9+.2*(i%2)),.8,i*.055) for i in range(14)],(twang(.6,520,260,.03,1390),.6,.1))])
make('seleniaCall',-8,[plate(mixd((shriek(.7,1395,1250),.8,0),(ticks(.7,30,2300,1396),.6,.1)),.25)],duck=.8)
make('seleniaSkirt',-15,[mixd((band(hiss(.16),900,5200)*env(.16,.01,.05),1,0),(thud(.1,200),.4,0)) for k in range(3)])
make('seleniaHit',-10.5,[mixd((low(hiss(.15),1800)*env(.15,.001,.04),1,0),(thud(.15,170+15*k),1,0),(shriek(.18,1400+k,900+90*k),.35,.01)) for k in range(4)])
make('seleniaRise',-9.5,[mixd((bloop(.8,180,520,7),.8,0),*[(klok(i,1.+.1*i),.7,.1+i*.06) for i in range(6)])])

# ---------- Reel 11: the ice ----------
def crunch(s,k,n=9): r=np.random.default_rng(1500+k); return mixd(*[(band(hiss(.05),900+300*r.random(),6500)*env(.05,.0008,.012),r.uniform(.5,1),s*r.random()) for _ in range(n)],(low(hiss(s),700)*env(s,.004,s*.3),.8,0))
def creak(s,a,b,seed): return balloonrub(s,a,b,seed)*env(s,.02,s*.8)
def voice(s,f0,f1,seed,gn=1.): return tape(mixd((bellow(s,f0,f1,seed),1,0),(low(hiss(s),1200)*env(s,.03,s*.3),.25*gn,0)),.09,.2,.35)
make('podOut',-7.5,[mixd((rip(.3,k),.9,0),(squelch(.4,40+k),1,.04),(creak(.4,180,520,1510+k),.7,.02),(shriek(.45,1513+k,980),.5,.14)) for k in range(2)],duck=.7)
make('podWarn',-11,[mixd((creak(.45,120+20*k,300,1520+k),1,0),(bellow(.35,110,170,1523+k),.6,.05)) for k in range(3)])
make('podThrow',-11,[mixd((bloop(.3,300+40*k,820),.8,0),(squelch(.14,44+k),.8,0)) for k in range(3)])
make('seed',-9.5,[mixd((squelch(.24,50+k),1,0),(thud(.2,110+12*k),.9,0),(rubble(3,.2,1.2,2.,1530+k),.25,.02)) for k in range(3)])
make('podBurst',-7.5,[mixd((squelch(.5,60+k),1.1,0),(crunch(.35,k+20,14),1,0),(thud(.25,130,3),1,0),(creak(.35,420,120,1540+k),.5,.05)) for k in range(3)])
make('faint',-8,[mixd((voice(.5,240+40*k,420,1550+k),1,0),(thud(.25,95),1,.42),(boing(.4,330,9),.4,.45)) for k in range(3)])
make('hatch',-7,[plate(mixd((raw(M+'metal_hit*',5,.55,s=.8),1,0),(thud(.4,60),1.1,0),(sweep(hiss(1.),curve(1.,(0,5200),(.4,2600),(1,600)),1.6)*env(1.,.02,.45),.9,.12),(raw(M+'metal_hit*',1,.45,s=.8),.9,.8)),.25)],duck=.7)
make('howl',-9,[plate(mixd((osc(curve(.85,(0,300+30*k),(.35,560+40*k),(.7,520+40*k),(1,260))*(1+.02*np.sin(tau*6*T(.85))),fm=.9,ratio=1.01)*env(.85,.08,.6),1,0),(band(hiss(.85),400,1600)*env(.85,.1,.4),.2,0)),.3) for k in range(3)])
make('houndDash',-11,[mixd((beast(.32,140+15*k,230,1560+k),1,0),(crunch(.35,k,12),.8,.02)) for k in range(3)])
make('slide',-19,[(band(hiss(.3),1800+300*k,6500)*env(.3,.03,.16)*(1+.35*np.sin(tau*(34+5*k)*T(.3)))) for k in range(4)])
make('houndSkid',-9.5,[mixd((klok(k,.6),1,0),(thud(.2,150),.9,0),(whinny(.3,520+60*k,1570+k),.45,.05)) for k in range(3)])
make('houndDies',-8.5,[mixd((glass(.5,18,1580+k,1500,4200),1,0),(whinny(.28,640,1583+k),.55,0),(crunch(.3,k+30),.7,.02)) for k in range(3)])
make('driftUp',-7,[plate(mixd((low(hiss(1.),900)*env(1.,.12,.5),1.2,0),(beast(.9,48,80,1590),1,.1),(crunch(.8,41,24),.8,0)),.15)],duck=.7)
make('driftWarn',-9.5,[mixd((bellow(.6,60,130,1592+k),1,0),(low(hiss(.6),600)*env(.6,.3,.2),.8,0)) for k in range(2)])
make('driftFlop',-5.5,[plate(mixd((thud(.6,46,3),1.6,0),(low(hiss(.7),1600)*env(.7,.002,.2),1.2,0),(crunch(.6,50+k,26),.8,.02)),.15) for k in range(2)],duck=.6)
make('driftDies',-7,[mixd((low(hiss(.9),2200)*env(.9,.003,.3),1.2,0),(bellow(.7,95,40,1596),.9,0),(crunch(.7,60,28),.8,0),(drops(.6,10,1597,700,2600),.35,.3))])
make('studyAim',-9.5,[tape(mixd((voice(.45,200+40*k,330,1600+k),1,0),(creak(.4,260,420,1603+k),.35,.02)),.13,.3,.5) for k in range(3)])
make('studyShoot',-9.5,[mixd((sweep(hiss(.16),curve(.16,(0,5200),(1,900)),3)*env(.16,.001,.05),1,0),(bloop(.2,900+80*k,240),1,0),(squelch(.1,70+k),.6,0)) for k in range(3)])
make('studyLeap',-9.5,[mixd((spring_up(.6,240,k),1,0),(creak(.4,200,600,1610+k),.4,0)) for k in range(2)])
make('studyLand',-7,[mixd((thud(.4,66,3),1.4,0),(squelch(.22,75+k),.8,0),(crunch(.3,70+k),.8,0)) for k in range(2)])
make('studySow',-9,[mixd(*[(bloop(.22,320+90*i,700+120*i),.8,i*.1) for i in range(5)],(squelch(.5,80),.5,.05))])
make('studySplit',-6.5,[plate(tape(mixd(*[(voice(.45,210*2**(i/12),330*2**(i/12),1620+i),.6,i*.07) for i in range(4)],(squelch(.6,82),.7,0),(osc(curve(.9,(0,220),(1,1320)),fm=.9)*env(.9,.05,.5),.5,0)),.12,.3,.5),.25)],duck=.6)
make('studyWrong',-7.5,[mixd((pipes(.35,[233,247])*env(.35,.004,.15),.9,0),(squelch(.45,86+k),1,.02),(crunch(.3,80+k,14),.8,0),(haha(3,520,1630+k),.45,.12)) for k in range(2)])
make('studyWilt',-7,[plate(tape(mixd((osc(curve(1.1,(0,980),(.2,1040),(1,180))*(1+.04*np.sin(tau*7*T(1.1))),fm=.8)*env(1.1,.01,.7),1,0),(creak(.9,700,130,1640),.5,.05)),.13,.3,.5),.2)],duck=.6)
make('studyRise',-9,[mixd((creak(.7,130,520,1642),.8,0),(bloop(.7,200,620,7),.8,0))])
make('studyBlock',-15,[mixd((crunch(.12,90+k,5),1,0),(thud(.1,210+20*k),.5,0)) for k in range(3)])
make('studyHit',-10.5,[mixd((squelch(.14,90+k),1,0),(thud(.15,160+15*k),1,0),(crunch(.14,95+k,6),.6,0)) for k in range(4)])

# ---------- Reel 12: balsa, tin, and eleven thousand volts ----------
def balsa(s,n,seed): r=np.random.default_rng(seed); return mixd(*[(raw('Percussion/Claves1_Hit_v2*',int(r.integers(9)),r.uniform(.55,1.5),s=.16),r.uniform(.3,1),s*r.random()**1.5) for _ in range(n)],(crunch(s,seed,max(6,n)),.8,0))
def toot(s,f): return dirt(mixd((osc(curve(s,(0,f*.92),(.15,f),(1,f*.95)),'square',fm=1.3,ratio=1.01),1,0),(osc(curve(s,(0,f*1.24),(.15,f*1.335),(1,f*1.27)),'square',fm=1.1),.8,0)),1.5)*env(s,.012,s*.5,s*.35)
def tiny(n,base,seed): r=np.random.default_rng(seed); return mixd(*[(voice(.2,base*r.uniform(.85,1.3),base*r.uniform(1.,1.6),seed+i),r.uniform(.5,1),r.random()*.4) for i in range(n)])
def prop_(s,f0,f1,seed=0): t=T(s); f=curve(s,(0,f0),(1,f1)); return dirt(mixd((osc(f,'square',fm=1.5),1,0),(osc(f*2.02,fm=.8),.4,0),(band(hiss(s),500,3600)*(np.sin(tau*np.cumsum(f)/SR*.5)>0),.5,0)),1.6)*env(s,.04,s,s*.6)
make('chip',-14,[mixd((balsa(.1,3,1700+k),1,0),(thud(.1,190+20*k),.5,0)) for k in range(4)])
make('honk',-13,[mixd((toot(.2,[392,466,330][k]),1,0),(balsa(.15,3,1710+k),.6,.1),(raw('Miscellania Raw/Misc 2/spoons_fun.wav',0,1.6,a=.2*k,s=.25),.5,.08)) for k in range(3)])
make('crunch',-7,[mixd((balsa(.5,16,1720+k),1.2,0),(thud(.32,88+8*k,3),1.2,0),(creak(.3,300,140,1724+k),.4,.02),(tiny(3,560,1728+k),.35,.12)) for k in range(4)])
make('topple',-5.5,[plate(mixd((creak(.9,90,240,1740+k),.8,0),(balsa(1.2,40,1744+k),1.2,.35),(thud(.8,46,4),1.5,.62),(rubble(14,.7,.6,1.6,1748+k),.6,.55),(tiny(5,520,1752+k),.4,.1)),.18) for k in range(2)],duck=.6)
make('blackout',-5,[plate(tape(mixd((spark(.8,1760,1900)*env(.8,.003,.4),1.2,0),(osc(curve(1.6,(0,620),(.2,540),(1,28)),'square',fm=1.9)*env(1.6,.01,1.),1,.08),(thud(.9,40,5),1.4,.02),(rubble(12,.6,.6,1.6,1761),.7,.1)),.13,.3,.6),.2)],duck=.5)
make('mended',-10,[mixd((osc(curve(.6,(0,60),(1,480)),'square',fm=1.5)*env(.6,.2,.3),1,0),(spark(.3,1765,2200),.7,.35),(klok(1,1.4),.5,.55))])
make('buzz',-6.5,[mixd((spark(.4,1770+k,2500)*env(.4,.002,.22),1.2,0),(osc(120+30*np.sign(np.sin(tau*29*T(.4))),'square',fm=2.2)*env(.4,.003,.2),1,0),(thud(.2,100),.7,0)) for k in range(3)],duck=.75)
make('ropeWarn',-10,[mixd((tiny(6,620,1780+k),1,0),(toot(.14,880),.35,0),(toot(.14,1175),.35,.16)) for k in range(2)])
make('rope',-12,[mixd(*[(sweep(hiss(.2),curve(.2,(0,900),(1,3200)),4)*env(.2,.02,.07),1,i*.04) for i in range(4)],(twang(.25,900,260),.4,.12))])
make('tied',-8.5,[mixd((creak(.35,420,240,1790+k),1,0),*[(klok(i,1.8),.6,.06*i) for i in range(5)],(tiny(5,680,1794+k),.6,.15)) for k in range(2)])
make('snapRope',-8.5,[mixd(*[(twang(.3,1500+300*i,200+60*i),.8,i*.045) for i in range(4)],(snap(k),1,0),(snap(k+1),.8,.07)) for k in range(2)])
make('scatter',-8,[mixd((tiny(10,700,1800+k),1.1,0),(raw('Miscellania Raw/Misc 2/spoons_fun.wav',0,1.5,a=.2*k,s=.5),.6,.02),(thud(.18,120),.8,0)) for k in range(3)])
make('treadAim',-13,[mixd(*[(klok(i+k,1.9),.8,i*.055) for i in range(6)],(creak(.35,500,760,1810+k),.4,0)) for k in range(3)])
make('treadShoot',-9,[mixd((bloop(.12,900,180),1,0),(thud(.2,140+15*k,3),1,0),(band(hiss(.15),500,3600)*env(.15,.001,.04),.8,0)) for k in range(3)])
make('planeWarn',-11,[prop_(.8,120+10*k,230) for k in range(2)])
make('planeDive',-9,[prop_(1.2,300+15*k,118) for k in range(2)])
make('planeDown',-7,[mixd((prop_(.6,240,60),.9,0),(balsa(.5,18,1820+k),1.1,.25),(boing(.5,260,12),.6,.3),(thud(.3,90),1,.28)) for k in range(2)])
make('shell',-8,[mixd((thud(.3,95+10*k,4),1.2,0),(band(hiss(.35),300,3200)*env(.35,.002,.1),1,0),(balsa(.3,7,1830+k),.6,.02)) for k in range(3)])
make('doloresAim',-13,[mixd((sweep(hiss(1.1),curve(1.1,(0,240),(.7,700),(1,1500)),2.2)*env(1.1,.5,.5),1,0),(creak(.8,70,150,1840+k),.35,.1)) for k in range(2)])
make('doloresStamp',-4.5,[plate(mixd((thud(.9,38,5),1.8,0),(klok(k,.42),1.3,0),(raw('Percussion/Claves1_Hit_v2*',k+2,.3,s=.4),1.2,.005),(balsa(.7,20,1844+k),.8,.03),(low(hiss(.6),700)*env(.6,.002,.2),.9,0)),.2) for k in range(3)],duck=.5)
make('doloresShock',-5,[plate(tape(mixd((spark(1.,1850,2300)*env(1.,.002,.6),1.1,0),(voice(1.1,420,980,1851),1.2,.05),(osc(110+40*np.sign(np.sin(tau*23*T(.9))),'square',fm=2.2)*env(.9,.003,.5),.7,0),(thud(.5,50),1,0)),.14,.3,.6),.2)],duck=.5)
make('doloresKneel',-4,[plate(mixd((thud(1.3,32,6),2,0),(thud(.8,44,4),1.3,.16),(balsa(1.3,50,1856),1.1,.04),(rubble(18,.9,.5,1.4,1857),.6,.1),(tiny(8,560,1858),.4,.5)),.2)],duck=.45)
make('doloresReach',-9.5,[mixd((voice(.6,240+30*k,190,1860+k),1,0),(rip(.4,k),.3,.1)) for k in range(2)])
make('doloresSweep',-7,[mixd((sweep(hiss(1.4),curve(1.4,(0,260),(.5,1700),(1,320)),1.3)*env(1.4,.35,.6),1.2,0),(balsa(1.2,26,1864+k),.8,.15),(tiny(6,640,1866+k),.4,.3)) for k in range(2)])
make('doloresLift',-10,[mixd((creak(.8,80,210,1870),1,0),(rubble(6,.6,.8,1.8,1871),.5,.1),(voice(.4,260,380,1872),.6,.3))])
make('doloresThrow',-9,[mixd((sweep(hiss(.6),curve(.6,(0,300),(.4,2400),(1,600)),1.6)*env(.6,.08,.25),1,0),(voice(.35,300,460,1874),.7,0))])
make('doloresShoe',-13,[mixd((klok(k,2.1),1,0),(osc(np.full(int(.2*SR),2100.+300*k),fm=.5,ratio=2.76)*env(.2,.001,.05),.6,0)) for k in range(3)])
make('doloresHit',-10,[mixd((thud(.16,150+14*k),1,0),(crunch(.14,1880+k,6),.7,0),(voice(.16,380+40*k,300,1884+k),.5,.01)) for k in range(4)])
make('doloresRise',-8,[mixd((creak(.9,60,200,1890),.8,0),(voice(.7,250,430,1891),1,.1),(rubble(8,.7,.6,1.5,1892),.5,.2))])
make('doloresPay',-7,[plate(mixd((raw('Percussion/Glock/glock_medium_C*',2,1.6,s=.5),.9,0),(raw('Miscellania Raw/Misc 2/spoons_fun.wav',0,1.3,s=.5),.8,.04),(voice(.9,260,560,1894),1,.9),(rip(.5,2),.5,.55)),.2)],duck=.6)
make('doloresSwat',-4.5,[plate(tape(mixd((raw('Percussion/Claves1_Hit_v2*',3,.4,s=.4),1.3,0),(thud(.7,44,5),1.6,0),(rubble(16,.6,.6,1.7,1896),.9,.02),(osc(curve(1.6,(0,900),(1,140))*(1+.1*np.sin(tau*14*T(1.6))),fm=1.3)*env(1.6,.02,.9),.8,.12)),.14,.3,.6),.2)],duck=.5)

def loudness(x):                                      # loudest 60 ms, heard the way an ear hears it: mids count, rumble does not
    y=high(x,320,1)+band(x,1200,5000,1)*.6; k=int(.06*SR); return 10*np.log10(np.convolve(y**2,np.ones(k)/k,'valid').max()+1e-12) if len(y)>k else -60
# ---------- The final cut ----------
def steel(s,f0,f1,k=0): return mixd((osc(curve(s,(0,f0),(1,f1)),fm=1.3,ratio=2.76)*env(s,s*.6,s*.3),.8,0),(sweep(hiss(s),curve(s,(0,f0*1.4),(1,f1*1.5)),6)*env(s,s*.7,s*.25),1,0),(raw(M+'metal_hit*',k,1.6,s=.35),.5,s*.72))
make('cornDrop',-13,[mixd((osc(curve(.95,(0,2500-260*k),(1,430)),fm=.3)*env(.95,.05,.7),1,0),(sweep(hiss(.95),curve(.95,(0,3000),(1,500)),4)*env(.95,.2,.5),.5,0)) for k in range(3)])
make('cornLand',-8,[plate(mixd((thud(.45,70+8*k,4),1.2,0),(band(hiss(.08),700,3600)*env(.08,.001,.02),1,0),(boing(.3,330+50*k,14,.3),.4,.02),*[(klok(i+k,1.4+.2*i),.35,.1+.05*i) for i in range(4)]),.15) for k in range(3)],duck=.8)
make('guardWarn',-9,[mixd((pipes(.5,[2050+130*k,2170+130*k],27),1,0),(klok(k,.8),.5,0)) for k in range(3)],duck=.8)
make('guardDive',-9,[mixd((band(hiss(.8),1800,7500)*env(.8,.12,.35),.8,0),(sweep(hiss(1.),curve(1.,(0,350),(.6,1500+200*k),(1,300)),3)*env(1.,.45,.3),1,.05),(osc(curve(.9,(0,130),(.6,330),(1,110)),'square',fm=1.8)*env(.9,.4,.3),.5,.05)) for k in range(2)])
make('shearsIn',-4.5,[plate(tape(mixd((steel(1.3,500,3400,2),1,0),(raw(M+'metal_hit*',4,.35,s=.9),1.2,1.15),(thud(1.2,38,6),1.4,1.15),(steel(.35,3600,900,5),1,1.55),(haha(4,230,1101),.6,1.3)),.16,.35,.7),.3)],duck=.4)
make('shearsHit',-14.5,[mixd((raw(M+'metal_hit*',k+2,1.5+.12*k,s=.25),1,0),(glass(.03,2,1120+k),.35,0),(thud(.12,170),.5,0)) for k in range(4)])
make('snipWarn',-8,[mixd((dirt(osc(curve(.75,(0,140+20*k),(1,420))*(1+.1*np.sin(tau*29*T(.75))),'square',fm=2.3)*env(.75,.1,.6),1.6),.8,0),(steel(.75,700,2400,k),.7,0)) for k in range(2)],duck=.7)
make('crossWarn',-8,[mixd((dirt(osc(curve(.75,(0,300),(1,120))*(1+.1*np.sin(tau*24*T(.75))),'square',fm=2.4)*env(.75,.1,.6),1.6),.8,0),(steel(.75,2200,800,3),.7,0))],duck=.7)
make('snip',-5,[plate(mixd((steel(.24,4200,1300,k),1,0),(raw(M+'metal_hit*',k,1.1,s=.5),1.1,.18),(thud(.4,80,5),1,.18),(band(hiss(.3),2500,9000)*env(.3,.002,.09),.5,.2)),.2) for k in range(3)],duck=.6)
make('gape',-7,[plate(mixd((steel(1.5,380,2900,1),1,0),(dirt(osc(curve(1.5,(0,70),(1,170))*(1+.09*np.sin(tau*17*T(1.5))),'square',fm=2.4)*env(1.5,.4,.9),1.7),.7,0)),.2)],duck=.6)
make('snapWarn',-7,[mixd((chime([1568,2093],.07),1,0),(klok(1,1.3),.6,0),(klok(2,1.6),.6,.07))],duck=.8)
make('shearsSnap',-3.5,[plate(tape(mixd((steel(.2,5200,900,3),1,0),(raw(M+'metal_hit*',1,.55,s=.8),1.3,.14),(thud(.8,46,6),1.4,.14),(raw(M+'metal_hit*',6,1.3,s=.5),.8,.16)),.12,.3,.5),.25)],duck=.4)
make('shearsDown',-3.5,[plate(tape(mixd((boing(1.8,130,9,.5),1.1,0),(raw(M+'metal_hit*',3,.4,s=1.),1.2,0),(thud(1.4,38,7),1.2,0),(rubble(16,1.4,.6,1.8,seed=1130),.9,.1),(steel(.6,3800,300,4),.7,.5),(shriek(.9,1131,1000),.35,.3)),.15,.35,.7),.35)],duck=.35)
# ---------- The palace ----------
def whirr(s,rate,seed=0): t=T(s); return (band(hiss(s),900,5200)*(.5+.5*np.sign(np.sin(tau*rate*t))))*env(s,.03,s*.7)+osc(np.full(len(t),rate*4.),'square',fm=1.2)*.15*env(s,.03,s*.7)
make('projector',-9,[mixd((klok(1,.6),1,0),(raw(M+'metal_hit*',3,1.4,s=.2),.7,.03),(whirr(1.1,24),.8,.08),(osc(curve(.9,(0,90),(1,260)),'square',fm=1.6)*env(.9,.1,.5),.35,.1))],duck=.8)
make('leader',-10,[mixd((osc(np.full(int(.16*SR),f),fm=.2)*env(.16,.002,.09),1,0),(klok(i,1.2),.5,0)) for i,f in enumerate((880,880,1175))])
make('filmChange',-5.5,[plate(tape(mixd((sweep(hiss(.7),curve(.7,(0,400),(.5,5000),(1,500)),3)*env(.7,.12,.3),1,0),(pipes(.8,q,9)*env(.8,.02,.4),.7,.12),(thud(.6,60,5),1.,.1)),.13,.3,.5),.25) for q in ([294,370,440],[330,494,659],[220,330,415],[262,311,392])],duck=.6)
make('ejected',-10,[mixd((boing(.45,190+40*k,12,.4),1,0),(thud(.2,120),.8,0)) for k in range(2)])
make('usherWarn',-9.5,[mixd((pipes(.45,[1980+120*k,2110+120*k],27),1,0),(klok(k,.8),.5,0)) for k in range(3)],duck=.85)
make('usherDive',-9,[mixd((band(hiss(.7),1800,7500)*env(.7,.1,.3),.8,0),(sweep(hiss(.8),curve(.8,(0,400),(.4,1700+200*k),(1,300)),3)*env(.8,.25,.3),1,0)) for k in range(2)])
make('usherLand',-14,[mixd((thud(.2,110),1,0),*[(sweep(hiss(.22),curve(.22,(0,700),(1,1500+200*k)),3)*env(.22,.05,.08),.5,.12+i*.28) for i in range(3)]) for k in range(2)])
def bark(k,n=2,base=150): return mixd(*[(dirt(osc(curve(.2,(0,base*(1.25+.2*i)),(.4,base*1.5),(1,base*.8)),'square',fm=2.3)*env(.2,.01,.07)+band(hiss(.2),700,2600)*.3*env(.2,.004,.05),1.8),1,i*.17) for i in range(n)])
make('zorOrder',-8.5,[mixd((bark(k,2,150+18*k),1,0),(twang(.4,2400,320,.05),.5,.18)) for k in range(4)],duck=.85)
make('zorRayWarn',-8,[mixd((bark(1,1,170),.8,0),(circuit(.95,curve(.95,(0,110),(1,900)),.25,11,seed=1201)*np.linspace(.2,1,int(.95*SR)),1,.05),(klok(2,.5),.8,0))],duck=.8)
make('zorRay',-5,[plate(mixd((twang(.9,5200,130,.09),1,0),(dirt(osc(curve(.8,(0,900),(1,120)),'square',fm=2.6)*env(.8,.004,.4),2),.8,0),(thud(.6,48,6),1,0)),.25)],duck=.5)
make('zorCall',-9,[mixd((bark(2,2,190),1,0),(pipes(.4,[1760,1865],24),.6,.36))],duck=.85)
make('zorCut',-7,[mixd((bark(0,1,210),1,0),(klok(0,.45),1.2,.22),(raw(M+'metal_hit*',2,.9,s=.4),.5,.24),(whirr(.7,30),.5,.3))],duck=.7)
make('zorShield',-14,[mixd((raw(M+'metal_hit*',k,1.9+.15*k,s=.22),1,0),(osc(curve(.22,(0,1500+200*k),(1,2300)),fm=.8)*env(.22,.002,.07),.6,0)) for k in range(4)])
make('zorHit',-12,[mixd((thud(.16,170-12*k),1,0),(raw(M+'metal_hit*',k+3,1.3,s=.16),.5,0),(dirt(osc(curve(.14,(0,330+40*k),(1,210)),'square',fm=2)*env(.14,.004,.05),1.6),.5,.01)) for k in range(4)])
make('zorNext',-7,[plate(mixd((haha(5,165,1211),1,.2),(raw(M+'metal_hit*',5,.5,s=.7),.8,0)),.25)],duck=.7)
make('zorGrow',-5,[plate(tape(mixd((dirt(osc(curve(1.5,(0,260),(1,42))*(1+.05*np.sin(tau*9*T(1.5))),'square',fm=2.2)*env(1.5,.2,.9),1.8),1,0),(thud(1.3,36,5),1.2,.5),(haha(4,95,1212),.8,.6)),.16,.35,.7),.3)],duck=.45)
make('zorStep',-11,[mixd((thud(.5,44+3*k,5),1.2,0),(raw(M+'metal_hit*',k,.5,s=.3),.25,0)) for k in range(3)])
make('zorStomp',-4.5,[plate(mixd((thud(1.2,34+3*k,7),1.4,0),(rubble(10,.7,.5,1.3,seed=1213+k),.7,.02),(low(hiss(.9),420)*env(.9,.01,.4),1,0)),.25) for k in range(2)],duck=.5)
make('zorShrink',-8,[mixd((osc(curve(.7,(0,180),(1,1900)),fm=1.1,ratio=2.01)*env(.7,.02,.4),1,0),(dirt(osc(curve(.25,(0,900),(.4,1300),(1,1000)),'square',fm=1.4)*env(.25,.01,.1),1.4),.6,.6))],duck=.8)
make('zorBonk',-6.5,[mixd((boing(.6,260+50*k,11,.45),1,0),(thud(.3,85),1.1,0),(klok(k,.7),.8,0),(dirt(osc(curve(.22,(0,1200),(1,700)),'square',fm=1.6)*env(.22,.01,.08),1.4),.45,.1)) for k in range(2)],duck=.75)
make('zorLunge',-9,[mixd((bark(1,3,160),1,0),(sweep(hiss(.4),curve(.4,(0,600),(1,2400)),4)*env(.4,.2,.12),.5,.2))],duck=.85)
make('zorSwish',-9,[mixd((sweep(hiss(.6),curve(.6,(0,500),(.3,2600),(1,400)),3)*env(.6,.1,.25),1,0),(raw(M+'metal_hit*',1,1.8,s=.3),.35,.05))])
make('zorSlip',-8,[mixd((osc(curve(.9,(0,700),(.3,1500),(.5,900),(.75,1900),(1,600)),fm=.7)*env(.9,.03,.6),1,0),*[(dirt(osc(curve(.18,(0,300+60*i),(1,220)),'square',fm=2)*env(.18,.01,.06),1.6),.6,.08+i*.26) for i in range(3)])],duck=.8)
make('zorTrip',-4.5,[plate(mixd((thud(.9,46,6),1.3,0),(rubble(9,.8,.8,2.,seed=1220),.7,.02),(boing(1.,150,9,.5),.7,.1),(glass(.3,6,1221),.4,.1)),.2)],duck=.55)
make('zorUp',-9,[mixd((bark(3,2,175),1,0),(sweep(hiss(.3),curve(.3,(0,700),(1,1900)),3)*env(.3,.08,.1),.4,.3))],duck=.9)
make('zorLast',-3.5,[plate(tape(mixd((osc(curve(1.,(0,1500),(1,240)),fm=.6)*env(1.,.03,.7),.7,0),(thud(1.4,40,7),1.4,.95),(rubble(14,1.3,.7,2.,seed=1222),.8,.97),(boing(1.4,120,8,.5),.8,1.),(haha(9,520,1223),.5,1.7),(haha(9,390,1224),.4,1.8)),.15,.3,.6),.3)],duck=.35)
def rain(): s=5.; t=T(s); return loop(mixd((band(hiss(s),900,6500)*(.8+.2*np.sin(tau*t/2.5)),1,0),(band(hiss(s),180,700),.5,0),(np.pad(drops(s-.6,46,1301,600,2600),(0,int(.6*SR)))[:len(t)],.55,0)),.5)
make('rain',-27,[rain()],is_loop=True)
make('bust',-11,[mixd((thud(.18,150-15*k,3),.8,0),(raw('Percussion/LogDrumLo_MedM_v3*',k,1.2+.2*k,s=.3),.9,0),(high(hiss(.12),1800)*env(.12,.001,.04),.7,0),(boing(.5,260+50*k,12,.45),.6,.05),(glass(.35,5,1310+k),.35,.02)) for k in range(4)])
make('sizzle',-13,[mixd((band(hiss(.75),2200,7800)*np.linspace(.25,1,int(.75*SR))**1.6,1,0),(osc(curve(.75,(0,500),(1,1900)),fm=.7)*np.linspace(.05,.6,int(.75*SR)),.5,0))])
def gusher(): s=6.2; t=T(s); e=np.minimum(1,t/.08)*np.minimum(1,(s-t)/1.6); return mixd((band(hiss(s),350,5200)*(.85+.15*np.sin(tau*7*t+2*np.sin(tau*1.7*t)))*e,1,0),(thud(.4,70,4),1.1,0),(raw(M+'metal_hit*',3,1.,s=.5),.6,0),(np.pad(drops(s-.6,40,1320,500,2200),(0,int(.6*SR)))[:len(t)]*e,.5,0))
make('gush',-16,[gusher()])
def prize(k):
    a=[(523,659,784,1047,1319),(392,494,587,784,988),(587,740,880,1175,1480)][k]; return tape(mixd(*[(osc(np.full(int(.26*SR),f),fm=1.2,ratio=2.01)*env(.26,.003,.1),1,i*.06) for i,f in enumerate(a)],*([(high(hiss(.5),3000)*env(.5,.05,.25),.5,.05)] if k==0 else [(thud(.25,120,3),.9,.02)] if k==1 else [(raw('Percussion/Claves1_Hit_v2*',3,1.4,s=.08),.8,.3),(raw('Percussion/Claves1_Hit_v2*',4,1.4,s=.08),.8,.42)])),.1,.3,.35)
make('perk',-12,[prize(k) for k in range(3)],duck=.8)
make('padded',-11,[mixd((thud(.3,95,2),1,0),(band(hiss(.3),200,1400)*env(.3,.005,.1),.9,0),(boing(.7,190,8,.5),.8,.04))])
if __name__=='__main__':
    # One reel of tape for everything, with a clapper at the head so the game can find the exact start on any browser
    GAP=int(.12*SR); reel=[np.zeros(SR//4)]; reel[0][SR//8]=.95; at=SR//4; index={}
    for n,d in S.items():
        clips=[]
        for x in d['v']:
            x=np.asarray(x,float); x=high(x,38); lim=np.where(np.abs(x)>np.abs(x).max()*.004)[0]
            if not d['loop']: x=x[max(0,lim[0]-20):lim[-1]+400]; f=min(len(x)//4,int(.06*SR)); x[-f:]*=np.linspace(1,0,f)
            x=x*10**((d['db']-loudness(x))/20); pk=np.abs(x).max()
            if pk>.9: x=np.tanh(x/.9*1.05)*.9                             # squash the peak, keep the weight
            if d['loop']: p=int(.05*SR); clips.append([round((at+p)/SR,5),round(len(x)/SR,5)]); x=np.concatenate([x[-p:],x,x[:p]])
            else: clips.append([round(at/SR,5),round(len(x)/SR,5)])
            reel+=[x,np.zeros(GAP)]; at+=len(x)+GAP
        index[n]=dict(clips=clips,duck=d['duck'],**({'loop':True} if d['loop'] else {}))
    y=np.concatenate(reel); assert np.abs(y).max()<=.96; sf.write('fx.wav',y,SR); subprocess.run(['ffmpeg','-y','-loglevel','error','-i','fx.wav','-c:a','libmp3lame','-b:a','128k','fx.mp3'],check=True); json.dump(index,open('fx.json','w'))
    for n,d in S.items(): print(f"{n:11}",len(d['v']),'takes',' '.join(f"{loudness(np.concatenate([y[int(a*SR):int((a+l)*SR)],np.zeros(3000)])):.0f}dB/{l:.2f}s" for a,l in index[n]['clips']))
    print('reel %.0fs'%(len(y)/SR),os.path.getsize('fx.mp3')//1024,'KB')
