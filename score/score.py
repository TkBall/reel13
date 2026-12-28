from band import *
import sys, subprocess
V=lambda f,p='.',**k: Inst(f,'(?i)'+p,shift=k.pop('shift',1),**k)
vln=V('Strings/Violin Section/susVib',gain=1.,release=.28); vtr=V('Strings/Violin Section/Trem',gain=.95,release=.2); vsp=V('Strings/Violin Section/Spic',gain=1.,release=.3); vpz=V('Strings/Violin Section/Pizz',gain=.8,release=.4)
vla=V('Strings/Viola Section/susvib',gain=.9,release=.28); vlt=V('Strings/Viola Section/trem',gain=.85); vls=V('Strings/Viola Section/spic',gain=.95,release=.3)
vc=V('Strings/Cello Section/susvib',gain=1.05,release=.28); vct=V('Strings/Cello Section/trem',gain=.95); vcs=V('Strings/Cello Section/spic',gain=1.1,release=.3); vcp=V('Strings/Cello Section/pizzT',gain=1.,release=.4)
cb=V('Strings/Solo Contrabass/SusVib',gain=1.1,release=.25); cbp=V('Strings/Solo Contrabass/Pizz',gain=1.3,release=.4); cbs=V('Strings/Solo Contrabass/Spic',gain=1.2,release=.3)
hn=V('Brass/F Horn/sus','v[34]',gain=1.05,release=.22); tb=V('Brass/Tenor Trombone/sus','v[23]',gain=1.05); tbs=V('Brass/Tenor Trombone/stac','v3',gain=1.35,release=.25); tp=V('Brass/Trumpet/susvib',gain=.85); tps=V('Brass/Trumpet/stac','v3',gain=1.05,release=.2); tu=V('Brass/Tuba/sus','v[23]',gain=1.15); mute=V('Brass/Trumpet/harmonM-sus',gain=.7)
fl=V('Woodwinds/Flute/susvib',gain=.75); pic=V('Woodwinds/Piccolo/Sus',gain=.45); cl=V('Woodwinds/Clarinet/susLong','v2',gain=.75); clst=V('Woodwinds/Clarinet/stac',gain=.8); ob=V('Woodwinds/Oboe/Vib',gain=.7); bn=V('Woodwinds/Bassoon/sus',gain=.85); bns=V('Woodwinds/Bassoon/stac',gain=1.15,release=.25)
harp=V('Strings/Harp',gain=1.,shift=0,release=.9); xy=V('Percussion/Xylo',gain=.62,release=.6); gl=V('Percussion/Glock',gain=.4,release=1.2)
class Raw(Inst):
    """Instruments whose files carry no note name: listen for the pitch."""
    def __init__(s,pat,gain,release=.6,lo=30,hi=100):
        s.gain,s.release,s.rr=gain,release,{}; s.notes=[]
        for p in sorted(glob.glob(LIB+pat)):
            x=load(p); a=onset(x,.4)+int(.1*SR); y=x[a:a+32768]*np.hanning(len(x[a:a+32768])); S=np.abs(np.fft.rfft(y,1<<18)); f=np.arange(len(S))*SR/(1<<18); b=(f>440*2**((lo-69)/12))&(f<440*2**((hi-69)/12)); k=np.where(b)[0][np.argmax(S[b])]; s.notes.append((69+12*np.log2(f[k]/440),p))
        s.notes.sort()
class Drums(Inst):                                    # the note a kettledrum is heard as, measured from its 1 : 1.5 : 2 overtones
    def __init__(s,pat,gain,release): s.gain,s.release,s.rr=gain,release,{}; s.notes=sorted(({1:41.5,2:46.8,3:49.5,4:52.4,5:54.6}[int(re.search(r'Timpani(\d)_',p)[1])],p) for p in glob.glob(LIB+pat))
timp=Drums('Percussion/Timpani/Timpani?_Hit_v[34]*',1.5,1.2); roll=Drums('Percussion/Timpani/Rolls/*v3*',1.,.5)
class Organ(Inst):
    def __init__(s,gain): s.gain,s.release,s.rr=gain,.3,{}; s.notes=sorted((36+int(re.search(r'_(\d+)\.',p)[1])-1,p) for p in glob.glob(LIB+'Keys/Organ/Loud/Rode_Man3Open_*.wav'))
org=Organ(.75)
cresc=Hit('Percussion/susCymb1-cresc-Short*',.8); crash=Hit('Percussion/cymbal-crash1_ff*',.95,3.5); crashm=Hit('Percussion/cymbal-crash1_mf*',.5,2.2); tam=Hit('Percussion/gongHit_f.wav',1.,5.); bd=Hit('Percussion/BDrumNewhit_v[67]*',1.25,1.4); sn=Hit('Percussion/Snare2-HitSN_v5*',.5,.5); snl=Hit('Percussion/Snare2-HitSN_v3*',.26,.4); snr=Hit('Percussion/Snare2-rollSN_v5*',.45); anv=Hit('Percussion/Anvil_Hit1_v3*',.5,1.4); brake=Hit('Percussion/BrakeDrum1_Hammer_v2*',.4,1.); wood=Hit('Percussion/Claves1_Hit_v2*',.22,.4); ratch=Hit('Percussion/Ratchet1-Fast*',.3,.8); tri=Hit('Percussion/Triangle6-Hit_v2*',.2,2.); fall=V('Brass/OldTrombone/Fall',gain=1.2,release=.1)
th=Theremin()
class Surf(Inst):
    """An electric guitar with a lot of spring reverb and somewhere to be. Plucked string, synthesised, because the library has none."""
    def __init__(s,gain,release=.12,wah=True): s.gain,s.release,s.wah=gain,release,wah
    def play(s,m,sec,vel=1.):
        from scipy.signal import lfilter
        f=440*2**((m-69)/12); n=int((sec+s.release+.05)*SR); N=int(SR/f-.5); frac=SR/f-.5-N; x=np.zeros(n); k=rng.uniform(-1,1,N); k=np.convolve(np.r_[k,k[:6]],np.ones(5)/5,'same')[:N]; pick=max(2,int(N*.14)); x[:min(N,n)]=(k-np.roll(k,pick))[:min(N,n)]; a=np.zeros(N+3); g=.5**(1/(f*(.55+60/f))); a[0]=1; a[N]=-g*.5*(1-frac); a[N+1]=-g*.5; a[N+2]=-g*.5*frac
        y=lfilter([1.],a,x); t=np.arange(n)/SR; 
        if s.wah and sec>.6: bend=t+.0011*np.sin(2*np.pi*5.2*t)*np.minimum(1,t/.5)/5.2; y=np.interp(bend*SR,np.arange(n),y)*(1+.22*np.sin(2*np.pi*6.4*t))
        y=np.tanh(y*2.2)/2.2; h=min(n,int(sec*SR)); r=int(s.release*SR); y[h:h+r]*=np.linspace(1,0,r)[:len(y[h:h+r])]; y[h+r:]=0; return (y*(s.gain*vel*.1/(np.sqrt(np.mean(y[:int(.25*SR)]**2))+1e-6))).astype('float32')
gtr=Surf(.95); gtb=Surf(1.05,.2,False)
class Steam:
    """A fairground organ that runs on hot water and has not been serviced. Synthesised: whistle, breath, chiff, and no two pipes agreeing."""
    def __init__(s,gain): s.gain=gain
    def play(s,m,sec,vel=1.):
        f=440*2**((m-69)/12)*2**((((m*7)%13)-6)*2.6/1200); n=int((sec+.09)*SR); t=np.arange(n)/SR; w=1+.006*np.sin(2*np.pi*6.6*t)*np.minimum(1,t/.25)-.03*np.exp(-t*60); ph=2*np.pi*f*np.cumsum(w)/SR; y=np.sin(ph)+.42*np.sin(2*ph+.3)+.24*np.sin(3*ph)+.13*np.sin(4*ph)+.09*np.sin(5*ph)+.4*np.sin(ph*1.006)
        air=sosfilt(butter(2,[max(300,f*.9),min(9000,f*3.2)],'band',fs=SR,output='sos'),rng.normal(size=n)); y=y+air*(.16+1.3*np.exp(-t*45)); e=np.minimum(1,t/.012)*np.minimum(1,np.maximum(0,(sec+.07-t)/.07)); return (y*e*(1+.09*np.sin(2*np.pi*6.6*t))*s.gain*vel*.075).astype('float32')
steam=Steam(1.)
def shiver(notes,div=.125):                            # every note picked as fast as a cold hand can go
    return ' | '.join(' '.join(f'{n}{">" if i==0 else ""}:{div}' for q in bar.split() for n,l in [q.split(':')] for i in range(int(round(float(l)/div)))) if bar.strip()!='r:4' else 'r:4' for bar in notes.split('|'))
def hit(c,i,bar,beats,vel=1.,pan=0,wet=.4):
    for b in beats: c.put(i.play(0,0,vel*rng.uniform(.9,1.05)),(bar*c.beats+b)*c.b,pan,wet)
def swell(c,bar,beat,vel=1.):                          # a cymbal roll that peaks exactly on the beat
    x=load(cresc.p and sorted(glob.glob(LIB+'Percussion/susCymb1-cresc-Short*'))[0]); e=np.convolve(np.abs(x),np.ones(2000)/2000,'same'); pk=int(np.argmax(e)); y=x[max(0,pk-int(2.2*SR)):pk+int(1.2*SR)].copy(); y[:SR]*=np.linspace(0,1,SR); y[-SR:]*=np.linspace(1,0,SR); c.put(y*(vel*.4/np.abs(y).max()),(bar*c.beats+beat)*c.b-min(pk,int(2.2*SR))/SR,.1,.5)
def pad(c,bar,chords,vel=1.,lows=True):                # brass and low strings under a tune
    for ch in chords:
        root,rest,beats=ch; c.part(hn,bar,f'[{rest}]:{beats}',.62*vel,-.35); c.part(tb,bar,f'[{rest}]:{beats}',.45*vel,.35)
        if lows: c.part(vc,bar,f'{root}3:{beats}',.8*vel,.4); c.part(cb,bar,f'{root}2:{beats}',.9*vel,.45); c.part(tu,bar,f'{root}2:{beats}',.6*vel,.4)
        bar+=beats/c.beats
MOTIF='D4>:.5 D4:.5 A4>:1 G#4:.5 D5>:{}'
def zorvane(c,bar,vel=1.,last=2.5):                    # THE EM-PEROR ZOR-VANE
    for i,u,v,p in ((tp,0,.9,-.2),(tps,0,.8,-.2),(tb,-12,1.,.3),(tbs,-12,.9,.3),(hn,-12,.8,-.4),(tu,-24,.9,.35)): c.part(i,bar,MOTIF.format(last),v*vel,p,up=u)

def main_title():
    c=Cue(88,20)
    zorvane(c,0,1.1,1.5); hit(c,crash,0,[0]); hit(c,bd,0,[0,1,2.5]); c.part(timp,0,'D3>:1 A2:1 r:.5 D3>:1.5',1.1); c.part(vtr,0,'[D6 A5]:4',.7,-.4); c.part(vlt,0,'[F5 D5]:4',.6,-.1)
    c.part(vln,1,'D6:.25 C#6:.25 D6:.25 Eb6:.25 D6:.25 C#6:.25 C6:.25 B5:.25 Bb5:.25 A5:.25 G#5:.25 G5:.25 F#5:.25 F5:.25 E5:.25 Eb5:.25',.95,-.4); c.part(vla,1,'[D4 G#4 B4]:4',.8); pad(c,1,[('D','F3 G#3 B3',4)],1.); c.part(roll,1,'D3:4',.8)
    zorvane(c,2,1.1,1.5); hit(c,bd,2,[0,1,2.5]); hit(c,tam,2,[2.5],.7); c.part(vtr,2,'[Eb6 Bb5]:4',.8,-.4); c.part(vlt,2,'[Gb5 Eb5]:4',.65); c.part(org,2,'[D3 A3 D4 F4]:4',.7)
    pad(c,3,[('A','C#4 G3 Bb3',4)],1.1); c.part(vtr,3,'[C#6 G5 Bb5]:4',.8,-.4); c.part(timp,3,'A2:.5 A2:.5 A2:.5 A2:.5 A2:.5 A2:.5 A2:.5 A2:.5',.9); swell(c,4,0); c.gliss(harp,3,2,'A3','A6',2,{9,11,1,2,4,5,8})
    T='A4:1 D5:1.5 E5:.5 F5:1 | G5:2 F5:.5 E5:.5 D5:1 | Bb5:2 G5:1 Eb5:1 | C#5:1 E5:1 G5:1 Bb5:1 | A5:2.5 F5:.5 D5:1 | F5:1 Db6:2 Bb5:1 | G5:1 E5:1 Bb5:1 G5:1 | A5:3 r:1'
    H=[('D','D3 F3 A3',4),('G','D3 G3 Bb3',4),('Eb','Eb3 G3 Bb3',4),('A','C#3 E3 G3',4),('D','D3 F3 A3',4),('Bb','Db3 F3 Bb3',4),('E','D3 G3 Bb3',4),('A','C#3 G3 A3',4)]
    c.part(vln,4,T,1.15,-.45,early=.03); c.part(vln,4,T,.8,-.3,up=12,early=.03); c.part(vla,4,T,.8,.05,up=-12,early=.02); pad(c,4,H,.95); hit(c,crash,4,[0]); c.part(th,4,T,.55,up=12)
    for b,(r,ch,_) in enumerate(H):
        q=ch.split(); c.part(harp,4+b,' '.join(f'{r if i==0 else n}:.5' if i else f'{r}3:.5' for i,n in enumerate([r]+q+q[::-1]+[q[0]])),.6,.4); c.part(timp,4+b,f'{"D3" if r in ("D","G","Bb") else "A2"}:3 {"D3" if r in ("D","G","Bb") else "A2"}:1',.6)
    c.part(hn,5,'r:3 D4>:.5 E4:.5',.9,-.4); c.part(hn,7,'E4:1 G4:1 Bb4:1 C#5:1',.9,-.4); hit(c,crashm,8,[0]); swell(c,9,1,.8); hit(c,crash,9,[1],.8); zorvane(c,11,.6,1.5)
    # The threat climbs by half steps, then hangs on the edge
    for k in range(4):
        n=['D','Eb','E','F'][k]; dim=[f'{x}' for x in (['D4 F4 G#4 B4'],['Eb4 F#4 A4 C5'],['E4 G4 Bb4 Db5'],['F4 G#4 B4 D5'])[k]][0]; v=.7+k*.14
        c.part(vtr,12+k,f'[{dim}]:4',v,-.4,up=12); c.part(vlt,12+k,f'[{dim}]:4',v*.8); c.part(tbs,12+k,f'r:1 [{dim}]>:.5 [{dim}]:.5 r:1 [{dim}]>:1',v,.3,up=-12); c.part(cb,12+k,f'{n}2:4',v*1.2,.4); c.part(vc,12+k,f'{n}3:1 {n}3:1 {n}3:1 {n}3:1',v,.4); c.part(roll,12+k,f'{n}3:4',.35+k*.14); hit(c,bd,12+k,[0,1,3],v); c.part(th,12+k,f'{["A5","Bb5","B5","C6"][k]}:4',.6+k*.1); c.part(xy,12+k,' '.join(f'{x}:.25' for x in dim.split()*4),.5*v,.5,up=12)
    for b in (16,17): c.part(tp,b,'[E4 G4 C#5]>:3 [F4 A4 D5]:1' if b==16 else '[G4 Bb4 E5]>:4',1.,-.2); pad(c,b,[('A','C#4 G3 Bb3',4)],1.1); c.part(vtr,b,'[Bb5 E6]:4',.9,-.4); c.part(roll,b,'A2:4',.8)
    hit(c,tam,16,[0]); c.part(vln,18,'A4:.25 Bb4:.25 B4:.25 C5:.25 C#5:.25 D5:.25 Eb5:.25 E5:.25 F5:.25 F#5:.25 G5:.25 G#5:.25 A5:.25 Bb5:.25 B5:.25 C#6:.25 [A5 C#6 E6]>:4',1.1,-.4); c.part(vla,18,'[C#4 G4]:4 [C#4 G4 Bb4]:4',.9); pad(c,18,[('A','C#4 G3 Bb3',4),('A','C#4 G3 A3',3)],1.15); c.part(timp,19,'A2>:1 A2>:1 A2>:.5 A2:.5 A2>:.5 A2:.5',1.1); swell(c,20,0); c.gliss(harp,19,1,'A2','E6',2.6,{9,11,1,2,4,5,8},1.)
    return c

def loading_bay():
    c=Cue(116,32); O='D3:.5 r:.5 F3:.5 r:.5 G#3:.5 r:.5 G3:.5 F3:.5'; O2='D3:.5 r:.5 C#3:.5 D3:.5 r:1 A2:.5 C#3:.5'; keys=[0,0,5,7,0,0,6,7]*4
    for b in range(32):
        k=keys[b] if b<24 else [0,1,2,3,4,5,6,7][b-24]; k=k-12 if k>6 else k; t=O if b%2==0 else O2; c.part(vcp,b,t,1.,.4,up=k); c.part(cbp,b,t,1.,.45,up=k-12)
        if b>=4: c.part(bns,b,t,.8,.2,up=k)
        if b%2==1: hit(c,wood,b,[2,2.5],1,.5)
        if 4<=b: hit(c,snl,b,[1,3,3.5] if b%4!=3 else [1,2,2.5,3,3.25,3.5,3.75],.8+.4*(b>23),-.1)
    for b in (0,8,16,20): c.part(clst,b+1,'r:1.5 A4:.25 Bb4:.25 B4:.25 Bb4:.25 A4:.5 G#4:.5 r:.5',.9,-.3); c.part(vlt,b,'[F4 G#4]:8',.4,-.1); c.part(mute,b+3,'r:1 [E4 Bb4]>:.5 r:.5 [F4 B4]>:1 r:1',.7,-.2); c.part(xy,b+2,'r:2 D6:.25 F6:.25 G#6:.25 B6:.25 r:1',.7,.5)
    M='D5:3 Eb5:1 | D5:2 G#5:2 | G5:3 F5:1 | E5:4 | F5:3 Gb5:1 | F5:2 B5:2 | Bb5:2 A5:1 G#5:1 | A5:4'; HB=[('D','D4 F4 A4',4),('D','D4 F4 G#4',4),('G','D4 G4 Bb4',4),('A','C#4 G4 A4',4),('D','D4 F4 A4',4),('G#','D4 F4 B4',4),('G','D4 G4 Bb4',4),('A','C#4 E4 G4',4)]
    c.part(th,8,M,1.); c.part(fl,8,M,.35,.2,up=12)
    for i,(r,ch,_) in enumerate(HB): c.part(vlt,8+i,f'[{ch}]:4',.55,0); c.part(vtr,8+i,f'[{ch}]:4',.45,-.4); c.part(harp,8+i,' '.join(f'{x}:.5' for x in (ch.split()+ch.split()[1:2])*2),.5,.45,up=12)
    c.part(cl,16,'D4:1 F4:.5 G#4:.5 G4:1 F4:1 | E4:1 C#4:1 D4:2',.8,-.3); c.part(ob,18,'G4:1 Bb4:.5 C#5:.5 C5:1 Bb4:1 | A4:1 G#4:1 A4:2',.8,.2); c.part(cl,20,'D5:.5 C#5:.5 C5:.5 B4:.5 Bb4:.5 A4:.5 G#4:.5 G4:.5 | F4:2 D4:2',.8,-.3); c.part(hn,22,'G#3>:2 D4:2 | C#4:1 E4:1 G4:1 Bb4:1',.95,-.4)
    for i in range(8):                                 # Something large is coming
        ch=['D4 F4 G#4','Eb4 F#4 A4','E4 G4 Bb4','F4 G#4 B4','F#4 A4 C5','G4 Bb4 C#5','G#4 B4 D5','A4 C#5 G5'][i]; v=.55+i*.08; c.part(vtr,24+i,f'[{ch}]:4',v,-.4,up=12); c.part(vlt,24+i,f'[{ch}]:4',v*.8); c.part(hn,24+i,f'[{ch}]:3 r:1',v*.8,-.35,up=-12); c.part(tbs,24+i,f'r:2.5 [{ch}]>:.5 [{ch}]>:1',v*1.1,.3,up=-12); c.part(timp,24+i,'D3:1 D3:1 r:1 D3>:.5 D3:.5',.5+i*.08); 
        if i%2: hit(c,brake,24+i,[0,2],.8,.5)
    c.part(th,24,'A5:4 Bb5:4 B5:4 C6:4 C#6:4 D6:4 Eb6:4 E6:3 r:1',.55); swell(c,32,0,.8); hit(c,tam,24,[0],.5)
    return c

def assembly_line():
    c=Cue(138,32); E='D4>:.5 D4:.5 F4:.5 D4:.5 G#4>:.5 D4:.5 G4:.5 F4:.5'; E2='D4>:.5 D4:.5 Eb4:.5 D4:.5 C#4>:.5 D4:.5 Bb3:.5 A3:.5'; K=[0,0,0,0,3,3,2,-1]*4
    for b in range(32):
        k=K[b]; t=E if b%2==0 else E2; c.part(vls,b,t,1.,0,up=k); c.part(vcs,b,t,1.05,.4,up=k-12); c.part(vsp,b,t,.75 if b<8 else .95,-.4,up=k+(12 if b>=16 else 0)); c.part(cbs,b,'D3:1 r:.5 D3:.5 A2:1 D3:1',1.1,.45,up=k-12)
        hit(c,sn,b,[1,2.5,3] if b%4!=3 else [1,1.5,2,2.25,2.5,2.75,3,3.5],.75,-.15); hit(c,snl,b,[0,.5,1.5,2,3.5],.8,-.15); hit(c,bd,b,[0,2],.75); 
        if b%2: hit(c,anv,b,[3],.65,.55)
        if b%4==0: c.part(timp,b,'D3>:1 r:2 A2:1',.9)
    M='D4>:1.5 D4:.5 A4:1 G#4:1 | D5>:3 C#5:1 | C5:1 B4:.5 Bb4:.5 A4:1 G#4:1 | A4>:3 r:1 | F5>:1.5 F5:.5 C5:1 B4:1 | F5:3 E5:1 | E5:1 D5:.5 C5:.5 B4:1 Bb4:1 | A4:4'
    c.part(tb,4,M,1.05,.35,up=-12); c.part(hn,4,M,.95,-.4,up=-12); c.part(tu,4,'D2:4 D2:4 D2:4 D2:4 F2:4 F2:4 E2:4 Db2:4',.7,.4); c.part(tps,4,'r:12 r:1 [D4 F4 A4]>:.5 [D4 F4 A4]:.5 [Eb4 G4 Bb4]>:1 r:1',.9,-.2)
    for b in (3,11,19,27): c.part(xy,b,'A5:.25 Bb5:.25 B5:.25 C6:.25 C#6:.25 D6:.25 Eb6:.25 E6:.25 F6:.25 E6:.25 Eb6:.25 D6:.25 C#6:.25 C6:.25 B5:.25 Bb5:.25',.8,.5); c.part(pic,b,'r:2 A5:.25 B5:.25 C#6:.25 D6:.25 E6:1',.7,.3)
    T='D5:2 E5:1 F5:1 | A5:3 G#5:1 | G5:2 Bb5:1 G5:1 | F5:2 E5:2 | F5:2 G5:1 G#5:1 | C6:3 B5:1 | Bb5:1 A5:1 G5:1 E5:1 | C#5:2 Bb5:2'
    c.part(vln,12,T,1.1,-.45,early=.03); c.part(vln,12,T,.7,-.3,up=12,early=.03); c.part(fl,12,T,.4,.2,up=12); c.part(th,12,T,.45,up=12)
    for i,ch in enumerate(['D3 F3 A3','D3 F3 G#3','D3 G3 Bb3','D3 F3 A3','F3 G#3 C4','F3 G#3 C4','E3 G3 Bb3','C#3 G3 Bb3']): c.part(hn,12+i,f'[{ch}]:4',.6,-.4); c.part(tb,12+i,f'[{ch}]:4',.45,.35)
    for i in range(4):                                 # Machinery out of control
        ch=['D4 G#4 C#5','Eb4 A4 D5','E4 Bb4 Eb5','F4 B4 E5'][i]; c.part(tps,20+i,f'[{ch}]>:.5 r:.5 r:.5 [{ch}]>:.5 r:1 [{ch}]>:.5 [{ch}]:.5',1.,-.2); c.part(tbs,20+i,f'[{ch}]>:.5 r:.5 r:.5 [{ch}]>:.5 r:1 [{ch}]>:.5 [{ch}]:.5',1.,.3,up=-12); hit(c,crashm,20+i,[0],.8); hit(c,ratch,20+i,[2],.8,.5); c.part(timp,20+i,'D3>:1 r:.5 D3:1.5 A2:1',1.)
    c.part(vtr,24,'[D6 F6]:8 [F6 G#6]:8 [G#5 C6]:8 [E6 Bb5]:4 [C#6 G5]:4',.7,-.4); c.part(tp,24,M.replace('|',' ').split(' F5>')[0],.85,-.2); c.part(hn,28,'F4:2 C4:1 B3:1 F4:3 E4:1 E4:2 Bb3:2 C#4:2 G4:2',.9,-.4); c.part(tb,24,'D3:4 D3:4 D3:4 A2:4 F3:4 F3:4 E3:4 A2:4',.8,.35); zorvane(c,30,.7,1.5); swell(c,32,0); hit(c,crash,4,[0],.8); hit(c,crash,12,[0],.8)
    return c

def the_foreman():
    c=Cue(152,32); G='D3>:.5 r:.5 D3:.5 Eb3>:.5 D3:.5 r:.5 G#2>:.5 A2:.5'; G2='D3>:.5 r:.5 D3:.5 F3>:.5 E3:.5 Eb3:.5 D3:.5 C#3:.5'; K=[0,0,0,0,1,1,0,0, 0,0,3,3,6,6,1,-1, 0,0,0,0,1,1,0,0, 0,1,2,3,4,5,6,7]
    for b in range(32):
        k=K[b]; k=k-12 if k>6 else k; t=G if b%2==0 else G2
        for i,u,v,p in ((vcs,0,1.1,.4),(cbs,-12,1.2,.45),(bns,-12,1.,.2),(vls,12,.8,0)): c.part(i,b,t,v,p,up=k+u)
        if b%4 in (0,1) or b>=24: c.part(tbs,b,t,.85,.3,up=k)
        hit(c,bd,b,[0,1.5,3],.95); hit(c,sn,b,[1,3] if b%4!=3 else [1,1.5,2,2.5,2.75,3,3.25,3.5,3.75],.7,-.15); hit(c,anv,b,[1.5] if b%2 else [0,3],.6,.55); c.part(timp,b,'D3>:1 r:.5 D3:1 A2>:.5 A2:1',.9)
    c.part(tu,0,'D2:6 G#2:2 D2:6 A2:2',.95,.4); c.part(org,0,'[D3 A3 D4 F4]:3 r:1 [Eb3 Bb3 Eb4 Gb4]:3 r:1 [D3 G#3 D4 F4]:3 r:1 [C#3 G3 C#4 E4 Bb4]:4',.85); hit(c,crash,0,[0]); hit(c,tam,0,[0],.8)
    for b,ch in ((4,'Eb4 G4 Bb4'),(5,'Eb4 A4 C5'),(6,'D4 F4 A4'),(7,'C#4 E4 Bb4')): c.part(tps,b,f'r:.5 [{ch}]>:.5 r:.5 [{ch}]>:.5 r:1 [{ch}]>:.5 [{ch}]:.5',1.,-.2)
    c.part(vtr,4,'[Eb6 Bb5]:8 [D6 A5]:4 [C#6 G5]:4',.8,-.4)
    M='D5>:1 A4:.5 G#4:.5 D5>:2 | Eb5:1 D5:1 C#5:1 C5:1 | F5>:1 C5:.5 B4:.5 F5>:2 | G#5:1 F5:1 D5:1 B4:1 | G#5>:1 Eb5:.5 D5:.5 G#5>:2 | B5:1 A5:1 G#5:1 F5:1 | E5:2 G5:2 | Bb5:2 C#6:2'
    c.part(vln,8,M,1.15,-.45,early=.03); c.part(vln,8,M,.8,-.3,up=12,early=.03); c.part(hn,8,M,1.,-.4,up=-12); c.part(tp,8,M,.75,-.2)
    for i,ch in enumerate(['D3 F3 A3','C#3 G3 Bb3','F3 G#3 C4','F3 B3 D4','G#3 B3 Eb4','F3 B3 D4','E3 Bb3 C#4','C#3 G3 A3']): c.part(tb,8+i,f'[{ch}]:4',.7,.35); c.part(org,8+i,f'[{ch}]:4',.5)
    # He has a theme. It limps.
    c.part(tu,16,'D2>:1.5 F2:.5 A2:1 G#2:1 D2>:3 r:1 Eb2>:1.5 Gb2:.5 Bb2:1 A2:1 Eb2:3 r:1',1.2,.35); c.part(tb,16,'D3>:1.5 F3:.5 A3:1 G#3:1 D3>:3 r:1 Eb3>:1.5 Gb3:.5 Bb3:1 A3:1 Eb3:3 r:1',1.05,.35); c.part(bn,16,'D3:1.5 F3:.5 A3:1 G#3:1 D3:3 r:1',.8); c.part(vtr,16,'[D5 G#5]:8 [Eb5 A5]:8',.7,-.4); c.part(th,17,'r:3 A5:1 D6:3 C#6:1 r:4 Eb6:4',.8); zorvane(c,20,.95,1.5); c.part(xy,21,' '.join(f'{n}:.25' for n in ['D6','C#6','C6','B5','Bb5','A5','G#5','G5']*2),.8,.5); c.part(vtr,20,'[Eb6 Bb5]:8 [D6 F6]:8',.8,-.4); c.part(fall,22,'r:2 A3:1 r:1 r:2 D3:1',1.,.3)
    for i in range(8): ch=['D4 F4 G#4 B4','Eb4 F#4 A4 C5','E4 G4 Bb4 Db5','F4 G#4 B4 D5','F#4 A4 C5 Eb5','G4 Bb4 Db5 E5','G#4 B4 D5 F5','A4 C#5 G5 Bb5'][i]; v=.7+i*.07; c.part(vtr,24+i,f'[{ch}]:4',v,-.4,up=12); c.part(tps,24+i,f'[{ch}]>:.5 r:1.5 [{ch}]>:.5 r:.5 [{ch}]>:1',v,-.2); c.part(org,24+i,f'[{ch}]:4',.4+i*.05,up=-12); c.part(roll,24+i,'D3:4',.3+i*.07)
    c.part(th,24,'D5:4 Eb5:4 E5:4 F5:4 F#5:4 G5:4 G#5:4 A5:3 r:1',.7,up=12); swell(c,32,0); swell(c,28,0,.7); hit(c,crash,28,[0],.7)
    return c

def maple_street():                                    # A picture-postcard tune with something crawling about underneath it
    c=Cue(112,36); T='C5:1.5 D5:.5 C5:1 A4:1 | F5:3 E5:1 | D5:1.5 E5:.5 D5:1 Bb4:1 | C5:4 | A4:1.5 Bb4:.5 C5:1 F5:1 | A5:2 G5:1 F5:1 | E5:1 D5:1 G4:1 B4:1 | C5:4'
    B=['F','D','G','C','F','D','G','C']; CH=['A3 C4 F4','A3 D4 F4','Bb3 D4 G4','Bb3 E4 G4','A3 C4 F4','A3 D4 F4','B3 D4 F4','Bb3 C4 E4']
    def bed(b,v=1.,sour=False):
        for i in range(8):
            r=B[i]; ch=CH[i]; o=2 if r in 'FG' else 3; c.part(cbp,b+i,f'{r}{o}:2 {"C" if r!="C" else "G"}{3 if r!="C" else 2}:2',.95*v,.45); c.part(vpz,b+i,f'r:1 [{ch}]:1 r:1 [{ch}]:1',.6*v,-.3); hit(c,snl,b+i,[1,3],.45*v)
            if sour: c.part(vlt,b+i,f'[{["Gb4 B4","Ab4 Db5","Gb4 C5","F#4 B4","Gb4 B4","Ab4 Db5","Ab4 Db5","F#4 C#5"][i]}]:4',.4,-.1)
    bed(0); c.part(fl,0,T,1.,.2); c.part(cl,0,T,.55,-.3,up=-12); c.part(gl,0,T,.5,.5); hit(c,tri,0,[0]); c.part(harp,3,'C4:.5 E4:.5 G4:.5 Bb4:.5 C5:.5 E5:.5 G5:.5 Bb5:.5',.6,.4); c.part(harp,7,'C4:.5 E4:.5 G4:.5 C5:.5 E5:.5 G5:.5 C6:1',.6,.4)
    bed(8,1.,True); c.part(vln,8,T,.95,-.45,early=.03); c.part(ob,8,T,.5,.2); c.part(th,10,'r:2 Eb5:2 r:2 Db5:2 r:4 r:2 E5:1 Eb5:1 r:2 Ab5:2 F#5:4',.7); c.part(bns,11,'r:2 F#3>:.5 r:.5 F#3:.5 F3:.5 r:4 r:2 Ab3>:.5 r:.5 G3:.5 F#3:.5',.95,.3); c.part(mute,15,'r:1 [E4 Bb4]>:.5 r:.5 [F#4 C5]>:1 r:1',.8,-.2)
    # The hedge moves. Tiptoe, giggle, tiptoe.
    for b in range(16,24):
        k=[0,0,1,1,3,3,4,4][b-16]; c.part(vcp,b,'D3:.5 r:.5 F3:.5 r:.5 Ab3:.5 r:.5 G3:.5 F3:.5' if b%2==0 else 'D3:.5 r:.5 C#3:.5 D3:.5 r:1 A2:.5 C#3:.5',1.,.4,up=k); c.part(cbp,b,'D3:1 r:1 Ab2:1 r:1',1.,.45,up=k-12); c.part(bns,b,'D3:.5 r:.5 F3:.5 r:.5 Ab3:.5 r:.5 G3:.5 F3:.5' if b%2==0 else 'r:4',.8,.2,up=k); hit(c,wood,b,[.5,2.5] if b%2 else [1.5],1.,.5)
        if b%2: c.part(xy,b,'r:1.5 D6:.25 Eb6:.25 D6:.25 Eb6:.25 r:.5 F6:.25 F#6:.25 F6:.25 F#6:.25',.85,.5,up=k); c.part(pic,b,'r:3 [D6 Eb6]:.5 r:.5',.5,.3,up=k)
    c.part(th,16,'A4:3 Bb4:1 A4:2 Eb5:2 D5:3 Eb5:1 D5:4 F5:3 Gb5:1 F5:2 B5:2 C6:4 B5:4',.95); c.part(vtr,16,'[F5 Ab5]:8 [Gb5 A5]:8 [Ab5 B5]:8 [A5 C6]:8',.5,-.4); c.part(clst,19,'r:1.5 A4:.25 Bb4:.25 B4:.25 Bb4:.25 A4:.5 Ab4:.5 r:.5',.9,-.3); c.part(clst,23,'r:1.5 C5:.25 Db5:.25 D5:.25 Db5:.25 C5:.5 B4:.5 r:.5',.9,-.3)
    for i in range(8):                                 # The same nice tune, marched over by the wrong people
        b=24+i; r=['F','Db','G','Gb','F','Db','G','C'][i]; ch=['Ab3 C4 F4','Ab3 Db4 F4','Bb3 Db4 G4','Bb3 Db4 Gb4','Ab3 C4 F4','Ab3 Db4 F4','B3 D4 F4','Bb3 C4 E4'][i]; v=.75+i*.05; o=2 if r[0] in 'FG' else 3; c.part(tbs,b,f'[{ch}]>:.5 r:.5 [{ch}]:.5 [{ch}]:.5 [{ch}]>:.5 r:.5 [{ch}]:1',v,.3); c.part(tu,b,f'{r}{o}:1.5 {r}{o}:.5 {r}{o}:2',v,.4); c.part(cb,b,f'{r}{o}:4',v,.45); hit(c,sn,b,[0,1,1.5,2,3] if i%4!=3 else [0,.5,1,1.5,2,2.5,3,3.25,3.5,3.75],.55,-.15); hit(c,bd,b,[0,2],.7); c.part(timp,b,'F2>:1 r:1 C3:1 r:1',.7)
    M=T.replace('A4','Ab4').replace('A5','Ab5').replace('D5','Db5').replace('E5','Eb5'); c.part(hn,24,M,1.05,-.4,up=-12); c.part(tp,24,M,.75,-.2); c.part(vtr,24,M,.7,-.4,up=12); c.part(th,28,'F5:4 Ab5:4 B5:4 Bb5:2 C6:2',.6); hit(c,crashm,24,[0]); hit(c,crashm,28,[0],.8)
    zorvane(c,32,.75,1.5); c.part(vlt,32,'[D4 F4 Ab4]:4 [Db4 F4 G4 B4]:4 [C4 E4 Gb4 Bb4]:8',.8); c.part(vtr,33,'[F5 B5]:4 [E5 Gb5 Bb5]:8',.7,-.4); c.part(roll,33,'D3:4 C3:8',.6); c.part(fl,34,'r:2 C5:.5 D5:.5 C5:.5 A4:.5 r:2 C5:1 C5:1',.8,.2); c.part(gl,34,'r:2 C6:.5 D6:.5 C6:.5 A5:.5 r:2 C6:1 C6:1',.7,.5); swell(c,36,0,.5)
    return c

def over_the_rooftops():                               # A chase in three, because nobody up here can walk straight
    c=Cue(184,64,3); K=[0,0,0,0,3,3,5,5, 0,0,0,0,-2,-2,-1,-1]*4
    for b in range(64):
        k=K[b]; big=b>=32; c.part(vcs,b,'D3>:.5 A3:.5 D3:.5 F3:.5 A3:.5 F3:.5',1.,.4,up=k); c.part(vls,b,'D4>:.5 F4:.5 A4:.5 D5:.5 A4:.5 F4:.5' if b%2==0 else 'D4>:.5 Ab4:.5 F4:.5 D5:.5 Ab4:.5 F4:.5',.85,0,up=k); c.part(cbs,b,'D3:1 r:1 r:1',1.1,.45,up=k-12); hit(c,snl,b,[1,2] if b%4!=3 else [1,1.5,2,2.5],.8,-.1); hit(c,bd,b,[0],.65)
        if b%2==0: c.part(timp,b,'D3>:1 r:2',.7)
        if big or 16<=b<24: c.part(vsp,b,'D5:.5 F5:.5 D5:.5 A4:.5 D5:.5 F5:.5',.8,-.4,up=k)
    M='D5:2 A4:1 | D5:2 E5:1 | F5:3 | E5:1 D5:1 C#5:1 | Ab5:2 F5:1 | Ab5:2 Bb5:1 | C6:3 | Bb5:1 Ab5:1 G5:1 | F5:2 D5:1 | A5:3 | G#5:2 F5:1 | D5:3 | E5:2 G5:1 | Bb5:2 A5:1 | G5:1 E5:1 C#5:1 | A4:3'
    CH=['D3 F3 A3','D3 F3 A3','D3 F3 Bb3','C#3 G3 A3','F3 Ab3 C4','F3 Ab3 Db4','F3 Ab3 C4','Eb3 G3 Bb3','D3 F3 A3','D3 F3 A3','D3 F3 G#3','D3 F3 B3','E3 G3 C4','E3 G3 Bb3','C#3 E3 Bb3','C#3 G3 A3']
    c.part(hn,8,'A3>:3 D4:3 F4:2 E4:1 D4:3 C#4>:3 E4:3 G4:2 F4:1 E4:3',.9,-.4)
    for at,inst in ((16,((vln,0,1.1,-.45),(fl,12,.45,.2))),(32,((vln,0,1.15,-.45),(vln,12,.75,-.3),(hn,-12,.95,-.4),(tp,0,.6,-.2)))):
        for i,u,v,p in inst: c.part(i,at,M,v,p,up=u,early=.03 if i is vln else 0)
        for i,ch in enumerate(CH): c.part(tb,at+i,f'[{ch}]:3',.55 if at==16 else .7,.35); c.part(tu,at+i,f'{ch.split()[0][:-1]}2:3',.6,.4) if at==32 else c.part(harp,at+i,' '.join(f'{n}:.5' for n in ch.split()+ch.split()[::-1]),.6,.4,up=12)
        hit(c,crashm if at==16 else crash,at,[0],.9)
    c.part(th,24,'r:3 D6:3 C#6:3 D6:3 E6:3 G6:3 F6:3 E6:3',.55)
    for i in range(8):                                 # Do not look down
        ch=['D4 F4 Ab4 B4','Db4 E4 G4 Bb4','C4 Eb4 Gb4 A4','B3 D4 F4 Ab4','C4 Eb4 Gb4 A4','Db4 E4 G4 Bb4','D4 F4 Ab4 B4','Eb4 Gb4 A4 C5'][i]; b=48+i; v=.7+i*.05; c.part(vtr,b,f'[{ch}]:3',v,-.4,up=12); c.part(tps,b,f'[{ch}]>:.5 r:1 [{ch}]>:.5 r:1',v,-.2); c.part(tbs,b,f'[{ch}]>:.5 r:1 [{ch}]>:.5 r:1',v,.3,up=-12); hit(c,brake,b,[0,1.5],.7,.5)
        n=['D6','Db6','C6','B5','C6','Db6','D6','Eb6'][i]; c.part(pic,b,f'{n}:.5 r:1 {n}:.5 r:1',.6,.3)
    c.part(th,48,'D6:3 Db6:3 C6:3 B5:3 C6:3 Db6:3 D6:3 Eb6:3',.8); c.part(fall,51,'r:1 D4:1.5 r:.5',.8,.3)
    for i in range(8): ch=['A3 C#4 E4 G4','Bb3 D4 E4 G4','B3 D4 F4 Ab4','C#4 E4 G4 Bb4','D4 F4 Ab4 B4','E4 G4 Bb4 C#5','F4 Ab4 B4 D5','G4 Bb4 C#5 E5'][i]; b=56+i; v=.7+i*.06; c.part(vtr,b,f'[{ch}]:3',v,-.4,up=12); c.part(hn,b,f'[{ch}]:3',v*.9,-.35); c.part(tb,b,f'[{ch}]:3',v*.8,.3,up=-12); c.part(roll,b,'A2:3',.4+i*.06)
    c.part(vln,60,'A4:.5 Bb4:.5 B4:.5 C5:.5 C#5:.5 D5:.5 Eb5:.5 E5:.5 F5:.5 F#5:.5 G5:.5 Ab5:.5 A5:.5 Bb5:.5 B5:.5 C6:.5 C#6:1 A5:1 C#6:1 E6:1 G6:1',1.05,-.4); swell(c,64,0,.9); hit(c,crash,56,[0],.8)
    return c

def the_mothership():                                  # A military band from a planet with five beats to the leg
    c=Cue(158,32); G='C3>:.5 C3:.5 r:.5 C3>:.5 Eb3:.5 r:.5 F#3>:.5 G3:.5'; G2='C3>:.5 C3:.5 r:.5 C3>:.5 Bb2:.5 r:.5 Ab2>:.5 G2:.5'; K=[0,0,0,0,1,1,0,0, 0,0,3,3,-2,-2,-1,-1, 0,0,0,0,1,1,0,0, 0,1,2,3,4,5,6,7]
    for b in range(32):
        k=K[b]; t=G if b%2==0 else G2
        for i,u,v,p in ((vcs,0,1.1,.4),(cbs,-12,1.15,.45),(bns,0,.9,.2),(vls,12,.8,0)): c.part(i,b,t,v,p,up=k+u)
        if b%4<2 or b>=24: c.part(tbs,b,t,.85,.3,up=k)
        hit(c,bd,b,[0,1.5,3],.9); hit(c,sn,b,[.5,1,2,2.5,3] if b%4!=3 else [0,.5,1,1.5,2,2.25,2.5,2.75,3,3.25,3.5,3.75],.6,-.15); c.part(timp,b,'C3>:1 r:.5 C3:1 G2>:.5 G2:1',.85)
        if b%2: hit(c,anv,b,[2.5],.5,.55)
    hit(c,crash,0,[0]); hit(c,tam,0,[0],.9); c.part(org,0,'[C3 G3 C4 Eb4]:4 [C3 F#3 C4 Eb4]:4 [Ab2 Eb3 Ab3 C4]:4 [G2 F3 B3 D4]:4 [Db3 Ab3 Db4 E4]:8 [C3 G3 Eb4]:4 [G2 F3 B3 D4]:4',.8)
    c.part(th,0,'G5:4 F#5:4 Ab5:4 G5:2 D6:2 Db6:3 C6:1 B5:4 C6:4 B5:4',1.05); c.part(vtr,4,'[Ab5 Db6]:8 [G5 C6]:4 [F5 B5]:4',.7,-.4)
    M='C5>:1.5 C5:.5 G5:1 F#5:1 | C5>:3 r:1 | Eb5>:1.5 Eb5:.5 Bb5:1 A5:1 | Eb5>:3 r:1 | F#5>:1.5 G5:.5 Bb5:1 Db6:1 | C6>:2 Bb5:1 Ab5:1 | G5:1 F5:1 D5:1 B4:1 | C5:4'
    for i,u,v,p in ((tp,0,.95,-.2),(hn,-12,1.,-.4),(vln,12,.7,-.3)): c.part(i,8,M,v,p,up=u)
    for i,ch in enumerate(['C3 Eb3 G3','C3 Eb3 F#3','Eb3 Gb3 Bb3','Eb3 Gb3 A3','Eb3 G3 Bb3','F3 Ab3 C4','F3 G3 B3','C3 Eb3 G3']): c.part(tb,8+i,f'[{ch}]:4',.65,.35); c.part(org,8+i,f'[{ch}]:4',.45)
    # The Admiral addresses his troops, and the hat slips
    c.part(bn,16,'C3>:1.5 Eb3:.5 G3:1 F#3:1 C3:3 r:1 Db3>:1.5 E3:.5 Ab3:1 G3:1 Db3:3 r:1',1.,.2); c.part(tu,16,'C2>:1.5 Eb2:.5 G2:1 F#2:1 C2:3 r:1 Db2>:1.5 E2:.5 Ab2:1 G2:1 Db2:3 r:1',1.15,.35); c.part(pic,17,'r:2.5 C6:.25 Db6:.25 C6:.25 Db6:.25 C6:.5 r:4 r:2.5 Db6:.25 D6:.25 Db6:.25 D6:.25 Db6:.5',.7,.3); c.part(xy,17,'r:2.5 C6:.25 Db6:.25 C6:.25 Db6:.25 C6:.5 r:4 r:2.5 Db6:.25 D6:.25 Db6:.25 D6:.25 Db6:.5',.8,.5); c.part(vlt,16,'[F#4 C5]:8 [G4 Db5]:8',.6); c.part(fall,19,'r:3 G3:1',1.,.3)
    c.part(tp,20,'[C4 F#4 C5]>:.5 r:.5 [C4 F#4 C5]>:.5 [Db4 G4 Db5]>:2.5 [C4 F#4 C5]>:.5 r:.5 [C4 F#4 C5]>:.5 [Eb4 A4 Eb5]>:2.5 [E4 Bb4 E5]>:4 [F4 B4 F5]>:4',1.,-.2); c.part(th,20,'Db6:4 Eb6:4 E6:4 F6:4',.8); hit(c,crashm,20,[0],.8)
    for i in range(8): ch=['C4 Eb4 F#4 A4','Db4 E4 G4 Bb4','D4 F4 Ab4 B4','Eb4 Gb4 A4 C5','E4 G4 Bb4 Db5','F4 Ab4 B4 D5','F#4 A4 C5 Eb5','G4 B4 D5 F5'][i]; v=.7+i*.07; c.part(vtr,24+i,f'[{ch}]:4',v,-.4,up=12); c.part(tps,24+i,f'[{ch}]>:.5 r:1 [{ch}]>:.5 r:1 [{ch}]>:1',v,-.2); c.part(org,24+i,f'[{ch}]:4',.4+i*.05,up=-12); c.part(roll,24+i,'G2:4',.3+i*.07)
    c.part(th,24,'C5:4 Db5:4 D5:4 Eb5:4 E5:4 F5:4 F#5:4 G5:3 r:1',.75,up=12); swell(c,32,0); swell(c,28,0,.7); hit(c,crash,28,[0],.7)
    return c

def doom_town():                                       # A wide-open Western, except that the horizon is humming
    c=Cue(126,34); D=['D','D','C','D','F','C','A','D']; CH=['A3 D4 F#4','A3 D4 F#4','G3 C4 E4','A3 D4 F#4','A3 C4 F4','G3 C4 E4','A3 C#4 E4','A3 D4 F#4']; MN=['A3 D4 F4','Bb3 D4 F4','G3 C4 Eb4','A3 D4 F4','Ab3 C4 F4','G3 C4 Eb4','A3 C#4 G4','A3 D4 F4']
    T='D5:1.5 E5:.5 F#5:1 A5:1 | A5:2 F#5:1 D5:1 | E5:1.5 D5:.5 C5:1 G4:1 | A4:4 | C5:1.5 D5:.5 F5:1 A5:1 | G5:2 E5:1 C5:1 | E5:1 C#5:1 A4:1 C#5:1 | D5:4'
    def trot(b,v=1.,ch=CH):                            # hooves
        for i in range(8):
            r=D[i]; o=3 if r in 'CD' else 2; c.part(cbp,b+i,f'{r}{o}:1.5 {r}{o}:.5 {"A2" if r!="A" else "E2"}:2',v,.45); c.part(vcp,b+i,f'{r}{o}:1.5 {r}{o}:.5 {"A2" if r!="A" else "E3"}:2',.8*v,.4); c.part(vls,b+i,f'r:.5 [{ch[i]}]:.25 [{ch[i]}]:.25 r:.5 [{ch[i]}]:.25 [{ch[i]}]:.25 r:.5 [{ch[i]}]:.25 [{ch[i]}]:.25 r:.5 [{ch[i]}]:.25 [{ch[i]}]:.25',.7*v,-.1); hit(c,wood,b+i,[0,.75,1,1.75,2,2.75,3,3.75],1.*v,.4)
    c.part(th,0,'A5:4 Bb5:2 A5:2',.8); c.part(vtr,0,'[D6 A6]:8',.35,-.4); hit(c,tam,0,[0],.6); c.part(harp,1,'D3:.5 A3:.5 D4:.5 F4:.5 A4:.5 D5:.5 F5:.5 A5:.5',.7,.4); hit(c,wood,1,[2,2.75,3,3.75],1.,.4)
    trot(2); c.part(hn,2,T,1.1,-.4,up=-12); c.part(cl,2,T,.4,.2); hit(c,crashm,2,[0]); c.part(timp,5,'D3>:.5 A2:.5 D3>:1 r:2',.8); c.part(tps,5,'r:1 D4>:.25 D4:.25 D4:.5 F#4>:.5 A4:1.5',.8,-.2); c.part(tps,9,'r:1 D4>:.25 D4:.25 D4:.5 F#4>:.5 A4:1.5',.8,-.2)
    trot(10,1.1); c.part(vln,10,T,1.1,-.45,early=.03); c.part(vln,10,T,.75,-.3,up=12,early=.03); c.part(vla,10,T,.7,0,up=-12); hit(c,crash,10,[0],.8); hit(c,bd,10,[0]); pad(c,10,[(D[i],CH[i],4) for i in range(8)],.8,False); c.part(hn,13,'D4>:.5 E4:.5 F#4:1 A4:2',1.,-.4); c.part(hn,17,'r:1 D4>:.5 F4:.5 Ab4>:2',1.1,-.4); swell(c,18,0,.7)
    # Something underneath is walking in step. Six steps to the bar.
    for b in range(18,26):
        k=[0,0,1,1,0,0,3,1][b-18]; c.part(vcs,b,'D3>:.667 F3:.667 D3:.667 Ab3>:.667 D3:.667 F3:.667',1.05,.4,up=k); c.part(bns,b,'D3>:.667 F3:.667 D3:.667 Ab3>:.667 D3:.667 F3:.667',.8,.2,up=k); c.part(cbs,b,'D3>:2 Ab2>:2',1.1,.45,up=k-12); hit(c,ratch,b,[1.33,3.33],.8,.5); hit(c,bd,b,[0,2],.7)
        if b%2: c.part(xy,b,'r:1 D6:.167 Eb6:.167 D6:.167 Eb6:.167 D6:.167 Eb6:.167 r:1 F6:.167 E6:.167 F6:.167 E6:.167 F6:.167 E6:.167',.8,.5,up=k)
    c.part(th,18,'D5:3 Eb5:1 Ab5:4 G5:3 Ab5:1 B5:4 A5:3 Bb5:1 D6:4 C#6:4 Eb6:4',.95); c.part(tb,20,'[D3 Ab3]>:4 [Eb3 A3]>:4 [D3 Ab3]>:4 r:4 [F3 B3]>:4 [Eb3 A3]>:4',.8,.3); c.part(vlt,18,'[F4 Ab4 D5]:8 [F#4 A4 Eb5]:8 [F4 Ab4 D5]:8 [Ab4 B4 F5]:4 [G4 Bb4 C#5]:4',.5)
    trot(26,1.1,MN); M=T.replace('F#','F').replace('E5','Eb5'); c.part(tp,26,M,.8,-.2); c.part(vtr,26,M,.8,-.4,up=12); c.part(hn,26,M,1.,-.4,up=-12); c.part(tu,26,' '.join(f'{r}{3 if r in "CD" else 2}:4' for r in D),.8,.4); hit(c,crash,26,[0]); zorvane(c,30,.6,1.5); c.part(roll,32,'A2:8',.7); c.part(tbs,33,'[C#3 G3 Bb3]>:.5 r:.5 [C#3 G3 Bb3]>:.5 r:.5 [C#3 G3 Bb3]>:1 r:1',1.,.3); swell(c,34,0,.8)
    return c

def up_the_anthill():                                  # Four thousand small feet, and a staircase that keeps going up
    c=Cue(148,40); K=[0,0,1,1,2,2,3,3]*5; R='D4>:.25 D4:.25 Eb4:.25 D4:.25 F4>:.25 D4:.25 Eb4:.25 D4:.25 Ab4>:.25 G4:.25 F4:.25 Eb4:.25 D4>:.25 Eb4:.25 F4:.25 Eb4:.25'
    for b in range(40):
        k=K[b]; c.part(vls if b%2 else vsp,b,R,.75,-.3 if b%2 else .1,up=k); c.part(cbs,b,'D3>:1 D3:.5 D3:.5 Ab2>:1 A2:1',1.1,.45,up=k-12); c.part(vcs,b,'D3>:1 D3:.5 D3:.5 Ab3>:1 A3:1',1.,.4,up=k); hit(c,snl,b,[.5,1.5,2.5,3.5] if b%4!=3 else [.5,1,1.5,2,2.5,2.75,3,3.25,3.5,3.75],.8,-.1); hit(c,bd,b,[0,2],.7)
        if b>=8 and b%2==0: c.part(timp,b,'D3>:1 r:1 A2:1 r:1',.8)
    hit(c,crash,0,[0],.8); c.part(xy,4,'D6:.5 r:.5 Eb6:.5 r:.5 F6:.25 Eb6:.25 D6:.5 r:1 E6:.5 r:.5 F6:.5 r:.5 G6:.25 F6:.25 E6:.5 r:1 r:4 r:2 Ab6:.25 G6:.25 F#6:.25 F6:.25 r:1',.9,.5)
    M='D4>:3 F4:1 | A4>:3 Ab4:1 | Eb4>:3 Gb4:1 | Bb4>:3 A4:1 | E4>:2 G4:1 B4:1 | C5>:3 Bb4:1 | F4>:2 Ab4:1 C5:1 | C#5>:4'; CH=['D3 F3 A3','D3 F3 Ab3','Eb3 Gb3 Bb3','Eb3 Gb3 A3','E3 G3 B3','E3 G3 Bb3','F3 Ab3 C4','F3 A3 C#4']
    c.part(hn,8,M,1.15,-.4); c.part(tb,8,M,.8,.3,up=-12); hit(c,crashm,8,[0])
    for i,u,v,p in ((vln,12,1.1,-.45),(vln,24,.65,-.3),(tp,0,.8,-.2),(hn,0,.9,-.4)): c.part(i,16,M,v,p,up=u)
    for i,ch in enumerate(CH): c.part(tb,16+i,f'[{ch}]:4',.75,.35); c.part(tu,16+i,f'{ch.split()[0][:-1]}2:4',.8,.4); c.part(harp,16+i,' '.join(f'{n}:.5' for n in (ch.split()+[ch.split()[1]])*2),.6,.4,up=12)
    hit(c,crash,16,[0]); c.part(th,16,'A5:8 Bb5:8 B5:8 C6:4 C#6:4',.6)
    for i in range(8):                                 # Freeze. Antennae. Run.
        b=24+i; ch=['D4 Ab4 C5','Eb4 A4 Db5','E4 Bb4 D5','F4 B4 Eb5'][i//2]
        if i%2==0: c.part(tps,b,f'[{ch}]>:.5 r:3.5',1.1,-.2); c.part(tbs,b,f'[{ch}]>:.5 r:3.5',1.,.3,up=-12); hit(c,brake,b,[0],.9,.5)
        else: c.part(pic,b,'r:1 D6:.25 Eb6:.25 D6:.25 Eb6:.25 r:.5 F6:.25 E6:.25 F6:.25 E6:.25 r:.5',.6,.3,up=i//2); c.part(clst,b,'r:1 D5:.25 Eb5:.25 D5:.25 Eb5:.25 r:.5 F5:.25 E5:.25 F5:.25 E5:.25 r:.5',.9,-.3,up=i//2)
    c.part(th,24,'D5:8 Eb5:8 E5:8 F5:8',.85)
    for i in range(8): ch=['D4 F4 Ab4 B4','Eb4 Gb4 A4 C5','E4 G4 Bb4 Db5','F4 Ab4 B4 D5','F#4 A4 C5 Eb5','G4 Bb4 Db5 E5','Ab4 B4 D5 F5','A4 C#5 E5 G5'][i]; v=.7+i*.07; b=32+i; c.part(vtr,b,f'[{ch}]:4',v,-.4,up=12); c.part(hn,b,f'[{ch}]>:2 [{ch}]:2',v,-.35,up=-12 if i>4 else 0); c.part(tbs,b,f'[{ch}]>:.5 r:1 [{ch}]>:.5 r:1 [{ch}]>:1',v,.3,up=-12); c.part(roll,b,'A2:4',.35+i*.07)
    hit(c,crashm,32,[0]); c.part(th,32,'D5:4 Eb5:4 E5:4 F5:4 F#5:4 G5:4 Ab5:4 A5:4',.7,up=12); swell(c,40,0,.9); swell(c,16,0,.7)
    return c

def queen_megatherma():                                # She enters to a habanera, because who is going to stop her
    c=Cue(122,32); K=['C']*4+['F','F','G','C']; RT=dict(C=('C3','G3',['Eb4 G4','Eb4 G4']),F=('F2','C3',['F4 Ab4','F4 Ab4']),G=('G2','D3',['F4 B4','F4 B4'])); SEQ=(K+['C','C','F','F','G','G','C','C'])*2
    def slink(b,r,v,heavy):
        lo,hi,ch=RT[r]; f=f'{lo}>:1.5 {hi}:.5 [{ch[0]}]>:1 {hi}:1'; low=f'{lo}>:1.5 {hi}:.5 r:1 {hi}:1'; c.part(vcp,b,low,1.1*v,.4); c.part(cbp,b,low,1.1*v,.45); c.part(vls,b,f'r:1.5 [{ch[0]}]:.5 [{ch[0]}]>:1 [{ch[0]}]:1',.8*v,-.1); hit(c,wood,b,[0,1.5,2,3],1.,.5); hit(c,bd,b,[0,2] if heavy else [0],.7*v)
        if heavy: c.part(tu,b,low,1.*v,.4); c.part(tbs,b,f'r:1.5 [{ch[0]}]>:.5 [{ch[0]}]>:1 [{ch[0]}]:1',.75*v,.3,up=-12); c.part(timp,b,f'{lo}>:1.5 {hi}:.5 {lo}:1 {hi}:1',.8*v); hit(c,sn,b,[0,1.5,2,3,3.5],.5,-.15)
    T='G5:.667 Ab5:.667 G5:.667 F#5>:1 G5:1 | Eb5:3 D5:1 | C5:.667 D5:.667 Eb5:.667 F#5>:1 G5:1 | C6:3 r:1 | Bb5:.667 Ab5:.667 G5:.667 Ab5>:1 F5:1 | Db5:3 C5:1 | B4:.667 D5:.667 F5:.667 Ab5>:1 G5:1 | C5:3 r:1'
    hit(c,crash,0,[0]); hit(c,tam,0,[0]); c.part(org,0,'[C3 G3 C4 Eb4]:4 [C3 F#3 C4 Eb4]:4',.8); c.part(tp,0,'[C4 Eb4 G4]>:1.5 [C4 F#4 A4]>:.5 [C4 Eb4 G4]>:2 r:4',1.,-.2)
    for b in range(32): slink(b,SEQ[b],1.,b<2 or 16<=b)
    c.part(cl,0,'r:4 r:2 G4:.25 Ab4:.25 A4:.25 Bb4:.25 B4:.25 C5:.25 D5:.25 Eb5:.25',.8,.2); T8=T
    c.part(vln,0+8,T8,1.05,-.45,early=.03); c.part(ob,8,T8,.6,.2,up=-12); c.part(th,8,T8,.55); c.part(hn,2,'r:2 G3:1 Ab3:1 A3>:3 G3:1 F3>:2 Ab3:2 C4:4 B3:4 C4>:4',1.05,-.4); c.part(bns,3,'r:3 C3:.5 G3:.5 r:7 F3:.5 C3:.5',1.,.2)
    c.part(harp,15,'C4:.5 Eb4:.5 G4:.5 C5:.5 Eb5:.5 G5:.5 C6:.5 Eb6:.5',.8,.4); swell(c,16,0)
    for i,u,v,p in ((tp,-12,1.05,-.2),(hn,-12,1.,-.4),(vln,0,1.,-.45),(vln,12,.6,-.3),(pic,12,.3,.3)): c.part(i,16,T8,v,p,up=u)
    hit(c,crash,16,[0]); hit(c,anv,16,[2.5],.8,.5); hit(c,crashm,20,[0]); c.part(org,16,'[C3 G3 Eb4]:8 [C3 F#3 Eb4]:8 [F3 C4 Ab4]:8 [G3 D4 F4 B4]:4 [C3 G3 Eb4]:4',.5)
    # Her temper, by half steps
    for i in range(8): ch=['C4 Eb4 F#4 A4','C#4 E4 G4 Bb4','D4 F4 Ab4 B4','Eb4 F#4 A4 C5','E4 G4 Bb4 C#5','F4 Ab4 B4 D5','F#4 A4 C5 Eb5','G4 B4 D5 F5'][i]; v=.7+i*.07; b=24+i; c.part(vtr,b,f'[{ch}]:4',v,-.4,up=12); c.part(tps,b,f'r:1.5 [{ch}]>:.5 [{ch}]>:1 [{ch}]>:1',v,-.2); c.part(roll,b,'G2:4',.3+i*.07); c.part(th,b,f'{ch.split()[-1]}:4',.75,up=12)
    swell(c,32,0); hit(c,crashm,24,[0]); hit(c,tam,28,[0],.6)
    return c

def lagoon_nine():                                     # Cocktails at sunset. The ice is moving
    c=Cue(116,34); B=['A','D','G','C','F','B','E','A']; CH=['G3 C4 E4','F3 A3 C4','F3 B3 D4','E3 B3 D4','E3 A3 C4','F3 A3 D4','E3 G#3 D4','E3 G3 C4']; SOUR=['G3 C4 Eb4','F3 Ab3 C4','F3 B3 Db4','E3 Bb3 D4','Eb3 A3 C4','F3 Ab3 D4','E3 G#3 C4','E3 Ab3 C4']
    T='E5:1.5 D5:.5 C5:1 E5:1 | A5:3 G5:1 | F5:1.5 E5:.5 D5:1 F5:1 | E5:4 | C5:1.5 D5:.5 E5:1 A5:1 | G#5:.5 A5:.5 B5:1 A5:1 F5:1 | E5:1 D5:1 B4:1 G#4:1 | A4:4'
    def sway(b,v=1.,ch=CH,drums=True):                 # a beguine, more or less
        for i in range(8):
            r=B[i]; o=2 if r in 'FGAB' else 3; f={'A':'E3','D':'A2','G':'D3','C':'G2','F':'C3','B':'F3','E':'B2'}[r]; c.part(cbp,b+i,f'{r}{o}:1.5 {f}:.5 {r}{o}:1 {f}:1',.95*v,.45); c.part(vpz,b+i,f'r:.5 [{ch[i]}]:.5 r:.5 [{ch[i]}]:.5 [{ch[i]}]:.5 r:.5 [{ch[i]}]:1',.6*v,-.3); c.part(vlt,b+i,f'[{ch[i]}]:4',.3*v,0,up=12)
            if drums: hit(c,wood,b+i,[0,1.5,2,3,3.5] if i%2 else [0,.5,1.5,2.5,3],.9*v,.5); hit(c,bd,b+i,[0],.35*v)
    c.part(harp,0,'A3:.5 E4:.5 A4:.5 C5:.5 E5:.5 A5:.5 C6:.5 E6:.5 G#3:.5 D4:.5 F4:.5 B4:.5 D5:.5 G#5:.5 B5:.5 D6:.5',.7,.4); c.part(fl,0,'r:2 E6:.25 D#6:.25 E6:.25 D#6:.25 E6:1 r:3 B5:1',.6,.2); hit(c,tri,0,[0,2]); c.part(th,1,'E5:4',.5)
    sway(2); c.part(fl,2,T,1.,.2); c.part(gl,2,T,.55,.5); c.part(vln,2,T,.45,-.4,up=-12); hit(c,crashm,2,[0],.6)
    for b in (5,9): c.part(pic,b,'r:2.5 E6:.125 G6:.125 E6:.125 G6:.125 E6:.25 r:.75',.5,.4); c.part(clst,b,'r:3.25 B4:.25 C5:.25 B4:.25',.8,-.3)
    sway(10,1.); c.part(vln,10,T,1.1,-.45,early=.03); c.part(vln,10,T,.6,-.3,up=12,early=.03); c.part(th,10,T,.55); c.part(hn,10,'E4:4 F4:4 D4:4 E4:4 C4:4 D4:2 F4:2 E4:2 D4:2 C4:4',.7,-.4,up=-12)
    # Something under the pedalos has stopped pretending to be weed
    for b in range(18,26):
        k=[0,0,1,1,3,3,4,4][b-18]; c.part(cb,b,'A2:3 Bb2:1' if b%2==0 else 'A2:2 Eb3:2',1.15,.45,up=k-(12 if k>2 else 0)); c.part(bn,b,'A3:1.5 Bb3:.5 A3:1 r:1' if b%2==0 else 'A3:1.5 Eb4:.5 D4:1 A3:1',.95,.2,up=k-12); c.part(vcp,b,'A3:.5 r:.5 E4:.5 r:.5 Eb4:.5 r:.5 Bb3:.5 r:.5',.8,.4,up=k-12); hit(c,wood,b,[0,1.5,3],.7,.5)
        if b%2: c.part(harp,b,'A5:.25 Bb5:.25 E6:.25 Bb5:.25 r:1 A5:.25 Bb5:.25 Eb6:.25 Bb5:.25 r:1',.6,.4,up=k); c.part(mute,b,'r:3 [Eb4 A4]>:.5 r:.5',.7,-.2,up=k)
    c.part(th,18,'A4:3 Bb4:1 E5:4 F5:3 E5:1 Bb4:4 C5:3 Db5:1 G5:4 Ab5:4 B5:4',1.); c.part(vtr,18,'[E5 Bb5]:8 [F5 B5]:8 [G5 Db6]:8 [Ab5 D6]:8',.5,-.4); c.part(roll,24,'E3:8',.5); swell(c,26,0,.7)
    sway(26,1.05,SOUR); M=T.replace('E5','Eb5').replace('A5','Ab5'); c.part(hn,26,M,1.05,-.4,up=-12); c.part(tp,26,M,.65,-.2); c.part(vtr,26,M,.7,-.4,up=12); c.part(tu,26,' '.join(f'{r}{2 if r in "FGAB" else 3}:4' for r in B),.75,.4); hit(c,crash,26,[0],.8); hit(c,tam,26,[0],.5); c.part(tbs,33,'[G#2 E3 D4]>:.5 r:1 [G#2 E3 D4]>:.5 [G#2 E3 D4]>:1 r:1',.9,.3)
    return c

def the_showboat():                                    # A cakewalk on a deck that is not level
    c=Cue(152,40); B=['C','A','D','G','C','F','G','C']; CH=['E4 G4 C5','E4 G4 C#5','F4 A4 D5','F4 G4 B4','E4 G4 Bb4','F4 A4 C5','F4 G4 B4','E4 G4 C5']
    T='G5:.5 E5:1 G5:.5 A5:.5 G5:.5 E5:1 | G5:.5 E5:1 G5:.5 C#5:2 | A5:.5 F5:1 A5:.5 B5:.5 A5:.5 F5:1 | D5:.5 E5:.5 F5:.5 F#5:.5 G5:2 | C6:.5 G5:1 C6:.5 Bb5:.5 G5:.5 E5:1 | A5:.5 C6:1 A5:.5 F5:2 | D5:.5 G5:1 F5:.5 E5:.5 D5:.5 B4:1 | C5:3 r:1'
    def stomp(b,v=1.,k=0,big=False):
        for i in range(8):
            r=B[i]; o=2 if r in 'FGA' else 3; f={'C':'G2','A':'E3','D':'A2','G':'D3','F':'C3'}[r]; c.part(tu,b+i,f'{r}{o}:1 r:1 {f}:1 r:1',.9*v,.4,up=k); c.part(cbp,b+i,f'{r}{o}:1 r:1 {f}:1 r:1',1.*v,.45,up=k); c.part(org,b+i,f'r:1 [{CH[i]}]:.5 r:1.5 [{CH[i]}]:.5 r:.5',.5*v,up=k); c.part(tbs,b+i,f'r:1 [{CH[i]}]:.5 r:1.5 [{CH[i]}]:.5 r:.5',.5*v,.3,up=k-12); hit(c,snl,b+i,[1,3] if i%4!=3 else [1,2.5,3,3.5],.8*v,-.1); hit(c,bd,b+i,[0,2],.6*v)
            if big: hit(c,crashm,b+i,[1] if i%2 else [],.3)
    stomp(0); c.part(xy,0,T,.95,.4,up=12); c.part(clst,0,T,.8,-.3); c.part(pic,4,'C6:.5 G5:1 C6:.5 Bb5:.5 G5:.5 E5:1 A5:.5 C6:1 A5:.5 F5:2 D5:.5 G5:1 F5:.5 E5:.5 D5:.5 B4:1 C5:1 G5:.5 A5:.5 C6:1 r:1',.45,.3,up=12)
    stomp(8,1.05,0,True); c.part(tps,8,T,.9,-.2); c.part(vsp,8,T,.9,-.4); c.part(tb,8,'E3:2 F#3:2 G3:2 E3:2 F3:2 G#3:2 G3:2 F3:2 E3:2 Bb3:2 A3:2 Ab3:2 G3:2 F3:2 E3:3 r:1',.7,.3); hit(c,crash,8,[0],.7)
    # The boat leans over to have a look
    for b in range(16,24):
        k=b-16; d=['C','B','Bb','A','Ab','G','F#','F'][k]; c.part(cb,b,f'{d}{3 if d=="C" else 2}:4',1.2,.45); c.part(tu,b,f'{d}{3 if d=="C" else 2}:2 r:2',.8,.4); ch=['C4 Eb4 F#4','B3 D4 F4','C4 E4 F#4','C#4 E4 G4','C4 D4 F#4','B3 D4 F4','C4 E4 Bb4','B3 Eb4 A4'][k]; c.part(vlt,b,f'[{ch}]:4',.7); c.part(org,b,f'[{ch}]:4',.4); c.part(xy,b,'r:.5 C6:.25 B5:.25 Bb5:.25 A5:.25 Ab5:.25 G5:.25 r:2' if k%2 else 'r:2.5 G5:.25 Ab5:.25 A5:.25 Bb5:.25 B5:.25 C6:.25',.8,.5); hit(c,brake,b,[0,2],.6,.5); hit(c,bd,b,[0],.8)
    c.part(th,16,'C5:4 D5:4 E5:4 G5:4 F#5:4 F5:4 Bb5:4 A5:3 r:1',.95); c.part(fall,22,'r:2 D4:1.5 r:.5',.8,.3); c.part(hn,16,'Eb4>:4 D4:4 E4>:4 C#4:4 D4>:4 F4:4 Bb3>:4 Eb4:4',.8,-.4); swell(c,24,0,.7)
    stomp(24,1.1,1,True); c.part(tp,24,T,.85,-.2,up=1); c.part(vln,24,T,1.,-.45,up=1); c.part(vln,24,T,.55,-.3,up=13); c.part(xy,24,T,.7,.5,up=13); hit(c,crash,24,[0]); c.part(hn,24,'F4:4 G4:4 F#4:4 G#4:4 B4:4 A#4:4 G#4:4 F4:4',.8,-.4)
    for i in range(8): ch=['C4 Eb4 F#4 A4','Db4 E4 G4 Bb4','D4 F4 Ab4 B4','Eb4 F#4 A4 C5','E4 G4 Bb4 Db5','F4 Ab4 B4 D5','F#4 A4 C5 Eb5','G4 B4 D5 F5'][i]; b=32+i; v=.7+i*.06; c.part(vtr,b,f'[{ch}]:4',v,-.4,up=12); c.part(tbs,b,f'[{ch}]>:.5 r:1 [{ch}]>:.5 r:1 [{ch}]>:1',v,.3,up=-12); c.part(tps,b,f'r:1 [{ch}]>:.5 r:1.5 [{ch}]>:.5 r:.5',v*.9,-.2); c.part(vcs,b,'C3>:.5 G3:.5 C3:.5 G3:.5 C3>:.5 G3:.5 C3:.5 G3:.5',1.,.4,up=i%5); c.part(roll,b,'G2:4',.3+i*.07); hit(c,snl,b,[.5,1.5,2.5,3.5],.8,-.1)
    c.part(pic,38,'G6:.25 F6:.25 E6:.25 D6:.25 C6:.25 B5:.25 A5:.25 G5:.25 G6:.25 F6:.25 E6:.25 D6:.25 C6:.25 B5:.25 A5:.25 G5:.25 B5:1 D6:1 F6:1 r:1',.6,.3); swell(c,40,0,.8)
    return c

def old_gilbert():                                     # A hornpipe for something with no feet
    c=Cue(118,32); K=[0]*8+[0]*8+[3]*8+[0]*8; G='D3>:1 A3:.667 A3:.333 D3>:1 A3:1'; H2='D3>:1 Bb3:.667 Bb3:.333 C3>:1 A2:1'
    T='D4>:1 F4:.667 G4:.333 A4:1 A4:1 | Bb4:.667 A4:.333 G4:.667 F4:.333 A4:2 | D5>:1 C5:.667 A4:.333 Bb4:1 G4:1 | A4:.667 G4:.333 F4:.667 E4:.333 D4:2 | F4>:1 A4:.667 Bb4:.333 C5:1 C5:1 | D5:.667 C5:.333 Bb4:.667 A4:.333 G4:2 | Bb4>:1 G4:.667 E4:.333 C#4:1 E4:1 | D4:3 r:1'
    CH=['D3 F3 A3','G3 Bb3 D4','D3 G3 Bb3','C#3 E3 A3','F3 A3 C4','G3 Bb3 D4','E3 G3 Bb3','D3 F3 A3']
    for b in range(32):
        k=K[b]; t=G if b%2==0 else H2
        for i,u,v,p in ((vcs,0,1.05,.4),(cbs,-12,1.2,.45),(tu,-12,.95,.4),(bns,0,.8,.2)): c.part(i,b,t,v,p,up=k+u)
        hit(c,bd,b,[0,2],1.); hit(c,snl,b,[1,1.667,3] if b%4!=3 else [1,1.667,2,2.667,3,3.333,3.667],.8,-.15); c.part(timp,b,'D3>:1 r:1 A2:1 r:1',.8,up=0)
        if b%2: hit(c,anv,b,[3],.4,.55)
    hit(c,crash,0,[0]); hit(c,tam,0,[0]); c.part(tbs,0,'[D3 A3 D4]>:2 [Eb3 Bb3 Eb4]>:2 [D3 A3 D4]>:3 r:1',1.1,.3); c.part(org,0,'[D3 A3 D4 F4]:4 [D3 Bb3 D4 G4]:4',.6); c.part(bn,2,T.split('|')[4]+T.split('|')[5]+T.split('|')[6]+T.split('|')[7],1.1,.2,up=-12); c.part(bn,6,T.split('|')[2]+T.split('|')[3],1.1,.2,up=-12); c.part(fl,3,'r:3 D6:.25 Eb6:.25 D6:.25 Eb6:.25',.6,.3); c.part(pic,7,'r:3 D6:.25 Eb6:.25 D6:.25 Eb6:.25',.6,.3)
    for i,u,v,p in ((hn,0,1.1,-.4),(tb,-12,.85,.3),(vln,0,.9,-.45)): c.part(i,8,T,v,p,up=u)
    for i,ch in enumerate(CH): c.part(org,8+i,f'[{ch}]:4',.4); c.part(harp,8+i,' '.join(f'{n}:.5' for n in (ch.split()+[ch.split()[1]])*2),.5,.4,up=12)
    hit(c,crashm,8,[0])
    for i,u,v,p in ((tp,0,.95,-.2),(vln,12,1.,-.45),(hn,-12,1.,-.4),(pic,24,.3,.3),(xy,12,.6,.5)): c.part(i,16,T,v,p,up=u+3)
    for i,ch in enumerate(CH): c.part(tb,16+i,f'[{ch}]:4',.6,.35,up=3)
    c.part(th,16,'A5:4 Bb5:4 A5:4 G5:4 A5:4 Bb5:4 E5:4 D5:4',.55,up=3); hit(c,crash,16,[0]); hit(c,brake,20,[0],.7,.5)
    for i in range(8): ch=['D4 F4 Ab4 B4','Eb4 F#4 A4 C5','E4 G4 Bb4 C#5','F4 Ab4 B4 D5','F#4 A4 C5 Eb5','G4 Bb4 C#5 E5','Ab4 B4 D5 F5','A4 C#5 E5 G5'][i]; b=24+i; v=.7+i*.07; c.part(vtr,b,f'[{ch}]:4',v,-.4,up=12); c.part(tps,b,f'[{ch}]>:.667 [{ch}]:.333 [{ch}]>:1 r:1 [{ch}]>:1',v,-.2); c.part(roll,b,'A2:4',.35+i*.07); c.part(hn,b,f'[{ch}]:4',v*.8,-.35,up=-12); c.part(th,b,f'{ch.split()[-1]}:4',.75,up=12)
    hit(c,crashm,24,[0]); hit(c,tam,28,[0],.6); swell(c,32,0)
    return c

def castle_brayne():                                   # A waltz for one lady and four legs, on the family organ
    c=Cue(138,48,3); B=['C','C','F','G','Ab','F','G','C']; CH=['Eb4 G4','Eb4 G4','F4 Ab4','F4 B4','Eb4 Ab4','F4 C5','F4 B4','Eb4 G4']; OC=['C3 G3 C4 Eb4','C3 G3 C4 Eb4','F3 C4 F4 Ab4','G3 D4 F4 B4','Ab3 Eb4 Ab4 C5','F3 C4 F4 Ab4','G3 D4 F4 B4','C3 G3 C4 Eb4']
    T='G5:2 Ab5:.5 G5:.5 | F#5:1 G5:1 C6:1 | Ab5:2 G5:.5 F5:.5 | B4:1 D5:1 F5:1 | Eb5:2 F5:.5 Eb5:.5 | C5:1 Eb5:1 Ab5:1 | G5:1 F5:1 B4:1 | C5:3'
    def whirl(b,v=1.,big=False):
        for i in range(8):
            r=B[i]; o=2 if r in ('G','Ab','F') else 3; c.part(cbp,b+i,f'{r}{o}:1 r:2',1.1*v,.45); c.part(vcp,b+i,f'{r}{o}:1 r:2',.9*v,.4); c.part(vpz,b+i,f'r:1 [{CH[i]}]:1 [{CH[i]}]:1',.75*v,-.3); hit(c,wood,b+i,[1,2] if not big else [1,2,2.5],.7*v,.5)
            if big: c.part(tu,b+i,f'{r}{o}:1 r:2',.95*v,.4); c.part(tbs,b+i,f'r:1 [{CH[i]}]:.5 r:.5 [{CH[i]}]:.5 r:.5',.6*v,.3,up=-12); hit(c,bd,b+i,[0],.8*v); hit(c,snl,b+i,[1,2] if i%4!=3 else [1,1.5,2,2.5],.7*v,-.15)
    # The organ, late at night, with all the stops out
    hit(c,tam,0,[0]); c.part(org,0,'G5>:.25 F#5:.25 G5>:2.5 F5:.25 Eb5:.25 D5:.25 C5:.25 B4>:2',1.,up=0); c.part(org,0,'G4>:.25 F#4:.25 G4>:2.5 F4:.25 Eb4:.25 D4:.25 C4:.25 B3>:2',.9); c.part(org,2,'[C2 G2 C3]:1 [B2 D3 F3 Ab3]>:2 [C3 Eb3 G3 C4]>:3',.95); c.part(roll,0,'C3:6',.5); c.part(vtr,1,'[G5 B5]:3 [Ab5 B5]:3 [G5 C6]:3',.6,-.4); hit(c,crashm,2,[1])
    whirl(4); c.part(cl,4,T,1.,.2,up=-12); c.part(harp,4,' '.join(f'{x.split()[0]}:.5 {x.split()[1]}:.5 {x.split()[2]}:.5 {x.split()[3]}:.5 {x.split()[2]}:.5 {x.split()[1]}:.5' for x in OC),.55,.4,up=12); c.part(gl,4,T,.4,.5); c.part(th,8,'C5:3 C5:3 B4:3 C5:3',.5)
    whirl(12,1.05); c.part(vln,12,T,1.1,-.45,early=.03); c.part(vln,12,T,.6,-.3,up=12,early=.03); c.part(vla,12,T,.6,0,up=-12); c.part(hn,12,' '.join(f'[{x}]:3' for x in ['G3 C4','G3 Eb4','Ab3 C4','G3 B3','Ab3 C4','Ab3 C4','G3 B3','G3 C4']),.75,-.4); hit(c,crashm,12,[0]); c.part(pic,15,'r:1 B5:.25 D6:.25 F6:.25 Ab6:.25 G6:1',.4,.3); c.part(pic,19,'C6:.25 Eb6:.25 G6:.25 C7:.25 r:2',.4,.3)
    # Something on the slab sits up, a piece at a time
    for i in range(12):
        b=20+i; k=[0,0,1,1,2,2,3,3,4,4,5,5][i]; c.part(cb,b,'C3>:3' if i%2==0 else 'F#2>:3',1.1,.45,up=k-12 if i%2==0 else k); c.part(bn,b,'C3>:1 F#3:1 C3:1' if i%2==0 else 'F#3>:1 C4:1 A3:1',.95,.2,up=k); c.part(vct,b,'[C3 F#3]:3',.6,.4,up=k); hit(c,anv if i%4==0 else wood,b,[0],.6,.5); hit(c,bd,b,[0,2],.55)
        if i%2: c.part(xy,b,'C6:.25 F#6:.25 C6:.25 F#6:.25 r:2',.8,.5,up=k); c.part(vlt,b,'r:1 [C5 Eb5 F#5]:2',.7,-.1,up=k)
        if i>5: c.part(tbs,b,'[C3 F#3 A3]>:.5 r:2.5',.6+i*.04,.3,up=k)
    c.part(th,20,'F#5:4 G5:2 Ab5:4 A5:2 B5:4 C6:2 D6:3 Eb6:3 F#6:6 G6:6',.85); c.part(roll,28,'G2:12',.7); c.part(org,28,'[C3 F#3 A3 Eb4]:3 [C#3 G3 Bb3 E4]:3 [D3 G#3 B3 F4]:3 [G2 F3 B3 D4]:3',.7); swell(c,32,0)
    whirl(32,1.15,True)
    for i,u,v,p in ((org,0,.8,0),(org,-12,.7,0),(vln,0,1.1,-.45),(vln,12,.7,-.3),(tp,-12,.9,-.2),(hn,-12,1.,-.4)): c.part(i,32,T,v,p,up=u)
    hit(c,crash,32,[0]); hit(c,crashm,36,[0]); c.part(vtr,32,' '.join(f'[{x}]:3' for x in CH),.5,-.4,up=12)
    for i in range(8): ch=['C4 Eb4 F#4 A4','C#4 E4 G4 Bb4','D4 F4 Ab4 B4','Eb4 F#4 A4 C5','E4 G4 Bb4 C#5','F4 Ab4 B4 D5','G4 B4 D5 F5','G4 B4 D5 F5'][i]; b=40+i; v=.7+i*.07; c.part(vtr,b,f'[{ch}]:3',v,-.4,up=12); c.part(tps,b,f'[{ch}]>:.5 r:.5 [{ch}]:.5 r:.5 [{ch}]>:.5 r:.5',v*.9,-.2); c.part(org,b,f'[{ch}]:3',.5+i*.05,up=-12); c.part(roll,b,'G2:3',.3+i*.07); c.part(vcs,b,'C3>:.5 G3:.5 C3:.5 G3:.5 C3:.5 G3:.5',1.,.4,up=i%4); hit(c,bd,b,[0],.8)
    c.part(fall,47,'r:1 G4:1.5 r:.5',.6,.3); swell(c,48,0,.8); return c

def the_battlements():                                 # A gallop, a gale, and nothing to hold on to
    c=Cue(152,40); R='C4>:.5 C4:.25 C4:.25 Eb4:.5 C4:.25 C4:.25 G4>:.5 C4:.25 C4:.25 Ab4:.5 G4:.5'; K=[0,0,0,0,3,3,-2,-2]
    T='C5>:3 D5:.5 Eb5:.5 | G5>:3 F5:1 | Eb5:1.5 D5:.5 C5:1 Ab4:1 | G4:4 | Eb5>:3 F5:.5 G5:.5 | Bb5>:3 Ab5:1 | G5:1 F5:1 D5:1 B4:1 | C5:4'; CH=['C3 Eb3 G3','C3 Eb3 G3','Ab2 C3 Eb3','G2 B2 D3','C3 Eb3 G3','Eb3 G3 Bb3','G2 B2 F3','C3 Eb3 G3']
    def ride(b,n=8,v=1.,k=0):
        for i in range(n):
            c.part(vls,b+i,R,.8*v,.1,up=k); c.part(vcs,b+i,R,.95*v,.4,up=k-12); c.part(cbs,b+i,'C3>:1 C3:.5 C3:.5 G2>:1 Ab2:.5 G2:.5',1.*v,.45,up=k-12); hit(c,snl,b+i,[0,.5,.75,1,1.5,1.75,2,2.5,2.75,3,3.5],.6*v,-.15); hit(c,bd,b+i,[0,2],.7*v)
            if i%2==0: c.part(timp,b+i,'C3>:1 r:1 G2:1 G2:1',.8*v,up=k if abs(k)<4 else 0)
    def gust(b,v=1.,k=0): c.part(vsp,b,'C5:.25 D5:.25 Eb5:.25 F5:.25 G5:.25 Ab5:.25 B5:.25 C6:.25 D6:.25 Eb6:.25 D6:.25 B5:.25 Ab5:.25 F5:.25 D5:.25 B4:.25',.9*v,-.4,up=k); c.part(fl,b,'r:2 C6:.25 B5:.25 Bb5:.25 A5:.25 Ab5:.25 G5:.25 F#5:.25 F5:.25',.6*v,.2,up=k)
    hit(c,crash,0,[0]); hit(c,tam,0,[0]); c.part(tb,0,'[C3 G3 C4]>:4 [Db3 Ab3 Db4]>:4',1.1,.3); c.part(org,0,'[C3 Eb3 G3 C4]:4 [Db3 F3 Ab3 Db4]:4',.7); c.part(roll,0,'C3:8',.7); gust(0,1.); gust(1,1.,1); c.part(roll,2,'G2:8',.5); gust(2); gust(3)
    ride(4); c.part(hn,4,T,1.15,-.4); c.part(tb,4,T,.7,.3,up=-12); hit(c,crashm,4,[0]); gust(7,.8); gust(11,.8)
    ride(12,8,1.05); 
    for i,u,v,p in ((vln,12,1.1,-.45),(tp,0,.9,-.2),(hn,0,.8,-.4)): c.part(i,12,T,v,p,up=u)
    for i,ch in enumerate(CH): c.part(org,12+i,f'[{ch}]:4',.45,up=12); c.part(tu,12+i,f'{ch.split()[0][:-1]}{3 if ch[0]=="C" or ch[0]=="E" else 2}:4',.8,.4)
    hit(c,crash,12,[0]); gust(15,.9); swell(c,20,0,.8)
    # The eye of the storm. Bats
    for b in range(20,28):
        k=[0,0,1,1,2,2,4,4][b-20]; c.part(pic,b,'r:.5 G6:.125 Ab6:.125 G6:.125 Ab6:.125 G6:.25 r:.75 Ab6:.125 G6:.125 Ab6:.125 G6:.125 r:1.5' if b%2 else 'r:2 F6:.125 Gb6:.125 F6:.125 Gb6:.125 r:.5 F6:.125 Gb6:.125 F6:.125 Gb6:.125 r:.5',.55,.3 if b%2 else -.3,up=k-3); c.part(vlt,b,'[C5 F#5]:4',.6,-.1,up=k-12); c.part(cbp,b,'C3:1 r:1 F#2:1 r:1',1.1,.45,up=k); c.part(harp,b,'C5:.25 F#5:.25 A5:.25 C6:.25 r:1 A5:.25 F#5:.25 C5:.25 A4:.25 r:1',.6,.4,up=k); hit(c,wood,b,[0,1.5,3],.6,.5)
        if b%2==0: hit(c,tam,b,[0],.45); c.part(tbs,b,'[C3 F#3]>:.5 r:3.5',.9,.3,up=k)
    c.part(th,20,'C6:3 B5:1 C6:4 C#6:3 C6:1 F#6:4 G6:4 Ab5:4 B5:4 D6:4',.95); swell(c,28,0)
    ride(28,8,1.15,2)
    for i,u,v,p in ((vln,12,1.1,-.45),(vln,24,.6,-.3),(tp,0,1.,-.2),(hn,0,1.1,-.4),(tb,-12,.9,.3),(xy,12,.5,.5)): c.part(i,28,T,v,p,up=u+2)
    for i,ch in enumerate(CH): c.part(org,28+i,f'[{ch}]:4',.55,up=14)
    hit(c,crash,28,[0]); hit(c,crash,32,[0],.7); c.part(th,28,'D6:8 Bb5:4 A5:4 F6:8 C#6:4 D6:4',.5)
    for i in range(4): ch=['D4 F4 Ab4 B4','Eb4 F#4 A4 C5','F4 Ab4 B4 D5','G4 B4 D5 F5'][i]; b=36+i; v=.8+i*.1; c.part(vtr,b,f'[{ch}]:4',v,-.4,up=12); c.part(tps,b,f'[{ch}]>:.5 [{ch}]:.25 [{ch}]:.25 [{ch}]>:1 [{ch}]>:.5 [{ch}]:.25 [{ch}]:.25 [{ch}]>:1',v,-.2); c.part(roll,b,'G2:4',.5+i*.12); hit(c,bd,b,[0,2],1.); gust(b,.8,i); c.part(org,b,f'[{ch}]:4',.6,up=-12)
    swell(c,40,0,.9); return c

def baroness_brayne():                                 # Toccata and fugue and stamping
    c=Cue(132,34); G='C3>:1 G3:.5 C3:.5 Eb3>:1 G3:.5 F#3:.5'; H='Ab2>:1 Ab3:.5 G3:.5 G2>:1 B2:.5 D3:.5'
    S1='C5>:.5 B4:.25 C5:.25 Eb5>:.5 D5:.25 Eb5:.25 G5>:.5 F#5:.25 G5:.25 Ab5>:1 | G5:.25 F5:.25 Eb5:.25 D5:.25 Eb5>:.5 C5:.5 B4:.25 C5:.25 D5:.25 F5:.25 B4>:1 | C5>:.5 B4:.25 C5:.25 Eb5>:.5 D5:.25 Eb5:.25 C6>:.5 B5:.25 C6:.25 Ab5>:1 | G5:.5 F5:.5 D5:.5 B4:.5 C5>:2'
    S2='Eb5>:.5 D5:.25 Eb5:.25 G5>:.5 F5:.25 G5:.25 Bb5>:.5 A5:.25 Bb5:.25 C6>:1 | Bb5:.25 Ab5:.25 G5:.25 F5:.25 G5>:.5 Eb5:.5 D5:.25 Eb5:.25 F5:.25 Ab5:.25 D5>:1 | F5>:.5 E5:.25 F5:.25 Ab5>:.5 G5:.25 Ab5:.25 B5>:.5 C6:.25 D6:.25 Eb6>:1 | D6:.5 B5:.5 Ab5:.5 F5:.5 G5>:2'; T=S1+' | '+S2
    CH=['C4 Eb4 G4','G3 B3 F4','C4 Eb4 Ab4','G3 B3 D4','Eb4 G4 Bb4','Bb3 D4 F4','F4 Ab4 B4','G3 B3 F4']
    hit(c,crash,0,[0]); hit(c,tam,0,[0]); c.part(org,0,'[C2 C3 G3 C4 Eb4 G4]>:3 r:.5 [C3 C4]:.5 [Db3 Ab3 Db4 F4 Ab4]>:3 r:1',1.1); c.part(tb,0,'[C3 G3 C4]>:3 r:1 [Db3 Ab3 Db4]>:3 r:1',1.,.3); c.part(roll,0,'C3:8',.8); c.part(xy,1,'r:3 G5:.25 Ab5:.25 B5:.25 D6:.25',.8,.5)
    def stamp(b,n=8,v=1.,heavy=True):
        for i in range(n):
            t=G if i%2==0 else H
            for q,u,w,p in ((vcs,0,1.05,.4),(cbs,-12 if i%2==0 else 0,1.1,.45),(bns,0,.8,.2)): c.part(q,b+i,t,w*v,p,up=u)
            hit(c,bd,b+i,[0,2],.9*v); hit(c,snl,b+i,[1,1.5,3] if i%4!=3 else [1,1.5,2.5,3,3.25,3.5,3.75],.8*v,-.15)
            if heavy: c.part(tu,b+i,'C3>:1 r:1 G2>:1 r:1' if i%2==0 else 'Ab2>:1 r:1 G2>:1 r:1',.95*v,.4); c.part(timp,b+i,'C3>:1 r:1 G2:1 r:1',.8*v)
    stamp(2,8,.9,False); c.part(org,2,T,1.1); hit(c,crashm,2,[0]); c.part(cl,6,S2,.6,.2,up=-12)
    stamp(10,8,1.05); c.part(org,10,T,.75)
    for i,u,v,p in ((vsp,0,1.1,-.45),(vsp,12,.7,-.3),(tps,0,.7,-.2)): c.part(i,10,T,v,p,up=u)
    for i,ch in enumerate(CH): c.part(tbs,10+i,f'[{ch}]>:.5 r:1 [{ch}]:.5 r:1 [{ch}]>:.5 r:.5',.75,.3,up=-12); c.part(hn,10+i,f'[{ch}]:4',.8,-.4)
    hit(c,crash,10,[0]); c.part(th,14,'G5:4 F5:4 Ab5:4 B5:4',.6)
    # She remembers that she used to dance
    for i in range(8):
        b=18+i; r=['Ab','Ab','Db','Db','Eb','Eb','G','G'][i]; ch=['C4 Eb4','C4 Eb4','F4 Ab4','F4 Ab4','G4 Db5','G4 Bb4','F4 B4','F4 B4'][i]; o=3 if r in ('Db','Eb') else 2; c.part(cbp,b,f'{r}{o}:1.333 r:2.667',1.1,.45); c.part(vpz,b,f'r:1.333 [{ch}]:1.333 [{ch}]:1.333',.8,-.3); c.part(harp,b,f'{r}{o+1}:.667 {ch.split()[0]}:.667 {ch.split()[1]}:.667 {ch.split()[1]}:.667 {ch.split()[0]}:.667 {ch.split()[1]}:.667',.6,.4); hit(c,wood,b,[1.333,2.667],.7,.5)
    W='Eb5:2.667 F5:1.333 | Eb5:1.333 C5:1.333 Ab5:1.333 | F5:2.667 Ab5:1.333 | Db6:4 | C6:2.667 Bb5:1.333 | G5:1.333 Bb5:1.333 Eb6:1.333 | D6:1.333 B5:1.333 Ab5:1.333 | G5:4'; c.part(vln,18,W,1.1,-.45,early=.03); c.part(th,18,W,.7); c.part(ob,18,W,.5,.2,up=-12); c.part(roll,24,'G2:8',.6); swell(c,26,0)
    stamp(26,4,1.2)
    for i,u,v,p in ((org,0,.9,0),(org,-12,.7,0),(vln,0,1.,-.45),(vln,12,.7,-.3),(tps,0,.9,-.2),(xy,12,.6,.5)): c.part(i,26,S1,v,p,up=u)
    hit(c,crash,26,[0]); c.part(hn,26,'C4>:4 B3:4 C4>:4 D4:4',1.,-.4); c.part(tb,26,'[C3 G3]>:4 [B2 F3]:4 [C3 Ab3]>:4 [G2 F3]:4',.8,.3)
    for i in range(4): ch=['D4 F4 Ab4 B4','F4 Ab4 B4 D5','Ab4 B4 D5 F5','B4 D5 F5 Ab5'][i]; b=30+i; v=.85+i*.1; c.part(org,b,f'[{ch}]:4',.8,up=-12); c.part(vtr,b,f'[{ch}]:4',v,-.4,up=12); c.part(tps,b,f'r:.5 [{ch}]>:.5 [{ch}]>:1 r:.5 [{ch}]>:.5 [{ch}]>:1',v,-.2,up=-12 if i>1 else 0); c.part(roll,b,'G2:4',.6+i*.12); c.part(vcs,b,'G2>:.5 G3:.5 G2:.5 G3:.5 G2>:.5 G3:.5 G2:.5 G3:.5',1.1,.4); hit(c,bd,b,[0,1,2,3],.9); c.part(th,b,f'{ch.split()[-1]}:4',.75,up=12)
    hit(c,crashm,30,[0]); swell(c,34,0); return c

def starlite_diner():                                  # The slow dance at the end of the evening. Your partner has no bones
    c=Cue(144,36); CH=[('E','E3 G3 B3'),('E','E3 G3 B3'),('C','E3 G3 C4'),('C','E3 G3 C4'),('A','E3 A3 C4'),('A','E3 A3 C4'),('B','D#3 A3 B3'),('B','D#3 F#3 A3')]
    T='B4>:1.5 C5:.5 B4:1 G4:1 | E4>:3 G4:.5 A4:.5 | G4>:1.5 A4:.5 G4:1 E4:1 | C5>:4 | C5>:1.5 D5:.5 C5:1 A4:1 | E5>:3 D#5:.5 E5:.5 | F#5>:1 D#5:1 C5:1 A4:1 | B4>:4'
    W={'E':'E2:1 G2:1 B2:1 D3:1','C':'C3:1 E3:1 G2:1 B2:1','A':'A2:1 C3:1 E3:1 G3:1','B':'B2:1 A2:1 F#2:1 D#2:1'}
    def stroll(b,v=1.,big=False,k=0):
        for i,(r,ch) in enumerate(CH):
            c.part(cbp,b+i,W[r],1.15*v,.45,up=k); c.part(vcp,b+i,W[r],.6*v,.4,up=k+12); c.part(gtb,b+i,f'r:1 [{ch}]>:.25 r:.75 r:1 [{ch}]>:.25 r:.25 [{ch}]:.25 r:.25',.5*v,-.35,up=k+12); hit(c,snl,b+i,[1,3] if i%4!=3 else [1,2.5,3,3.33,3.66],.95*v,-.1); hit(c,bd,b+i,[0,2,2.5],.6*v); hit(c,wood,b+i,[0,.66,1,1.66,2,2.66,3,3.66],.32,.5)
            if big: c.part(tbs,b+i,f'r:1 [{ch}]>:.5 r:1.5 [{ch}]>:.5 r:.5',.8*v,.3,up=k); c.part(vln,b+i,f'[{ch}]:4',.7,-.45,up=k+24); c.part(tu,b+i,f'{r}2:2 {"B" if r=="E" else "E"}2:2',.7*v,.4,up=k)
    hit(c,tam,0,[0],.7); hit(c,crashm,0,[0]); c.part(gtr,0,shiver('E5:4|D5:2 C5:2|B4:2 A#4:2|B4:4'),1.); c.part(vlt,0,'[E4 G4 B4]:4 [E4 G4 C5]:4 [E4 G4 C#5]:4 [D#4 A4 B4]:4',.6); c.part(cb,0,'E2:4 C2:4 C#2:4 B1:4',1.,.45,up=12); swell(c,4,0,.7); c.gliss(harp,3,2,'B3','B6',2,{4,6,7,9,11,0,3})
    stroll(4); c.part(gtr,4,T,1.2,-.1); c.part(cl,7,'r:2 E5:.5 G5:.5 B5:.5 G5:.5',.6,.3); c.part(cl,11,'r:1 F#5:.5 A5:.5 C6:.5 B5:.5 A5:.5 F#5:.5',.6,.3)
    stroll(12,1.05,True); hit(c,crash,12,[0]); c.part(gtr,12,T,1.,-.1); c.part(tp,12,T,.85,-.2); c.part(vln,12,T,.8,-.4,up=12,early=.02); c.part(hn,12,'G3:4 B3:4 C4:4 E4:4 E4:4 C4:4 D#4:4 F#4:4',.8,-.4); c.part(pic,15,'r:2 E6:.25 G6:.25 B6:.25 G6:.25 E6:.5 r:.5',.45,.3)
    # Something behind the counter turns itself over
    for i in range(8):
        b=20+i; k=i//2; c.part(cb,b,'E2>:2 F2:2' if i%2==0 else 'E2>:1 G2:1 F2:1 D#2:1',1.2,.45,up=k); c.part(bn,b,'E2>:1.5 F2:.5 E2:1 A#2:1',1.,.2,up=k); c.part(vct,b,'[E3 A#3]:4',.65,.4,up=k); hit(c,bd,b,[0,1.5,3],.7); c.part(vlt,b,'[E4 G4 A#4]:4',.45+.05*i,up=k); c.part(gtr,b,'r:2 E5>:.33 D#5:.33 D5:.34 C#5:1' if i%2 else 'A#4>:3 r:1',.9,-.1,up=k)
        if i%2: c.part(fall,b,'r:2 E3:1.5 r:.5',.5,.3); hit(c,snl,b,[3,3.5],.7,-.1)
    c.part(th,20,'E5:3 F5:1 A#5:4 F#5:3 G5:1 C6:4 G#5:3 A5:1 D6:4 B5:4 D#6:4',.95); c.part(roll,26,'B2:8',.7); swell(c,28,0)
    stroll(28,1.12,True); hit(c,crash,28,[0]); hit(c,crashm,32,[0])
    for i,u,v,p in ((gtr,0,1.05,-.1),(gtr,12,.6,.1),(tp,0,.95,-.2),(vln,12,1.,-.45),(hn,-12,.9,-.4),(th,12,.4,0)): c.part(i,28,T,v,p,up=u)
    c.part(xy,35,'B5:.25 C6:.25 B5:.25 A5:.25 F#5:.25 A5:.25 B5:.25 D#6:.25 r:2',.6,.5); swell(c,36,0,.7); return c

def double_feature():                                  # A surf stampede, with nowhere to put the car
    c=Cue(176,44); CH=[('A','A3 C4 E4'),('A','A3 C4 E4'),('F','A3 C4 F4'),('F','A3 C4 F4'),('D','A3 D4 F4'),('D','A3 D4 F4'),('E','G#3 B3 E4'),('E','G#3 D4 E4')]
    M='A4:2 E5:1 D5:1|C5:3 B4:1|A4:2 F5:1 E5:1|C5:4|D5:2 A5:1 G5:1|F5:3 E5:1|E5:1 G#4:1 B4:1 D5:1|E5:4'
    def surf(b,v=1.,big=False,k=0):
        for i,(r,ch) in enumerate(CH):
            o=2 if r in 'AF' else 3 if r=='D' else 2; c.part(gtb,b+i,f'{r}{o}>:.5 {r}{o}:.5 {r}{o}:.5 {r}{o}:.5 {r}{o}>:.5 {r}{o}:.5 {r}{o}:.5 {r}{o}:.5',.8*v,.35,up=k); c.part(vcs,b+i,f'{r}{o}>:.5 {r}{o}:.5 {r}{o}:.5 {r}{o}:.5 {r}{o}>:.5 {r}{o}:.5 {r}{o}:.5 {r}{o}:.5',.9*v,.4,up=k); c.part(cbp,b+i,f'{r}{o}:1 {r}{o}:1 {r}{o}:1 {r}{o}:1',1.*v,.45,up=k)
            hit(c,sn if big else snl,b+i,[1,1.5,3] if i%4!=3 else [1,1.5,2,2.25,2.5,2.75,3,3.25,3.5,3.75],(.8 if big else 1.)*v,-.1); hit(c,bd,b+i,[0,2,2.5],.8*v); hit(c,wood,b+i,[0,.5,1,1.5,2,2.5,3,3.5],.35,.5)
            c.part(gtr,b+i,f'r:1 [{ch}]>:.25 r:.75 r:1 [{ch}]>:.25 r:.75',.5*v,-.4,up=k+12)
            if big: c.part(tbs,b+i,f'[{ch}]>:.5 r:1 [{ch}]>:.5 r:2',.85*v,.3,up=k-12); c.part(hn,b+i,f'[{ch}]:4',.8*v,-.4,up=k); c.part(timp,b+i,'A2>:1 r:1 E3:1 r:1',.7)
    hit(c,crash,0,[0]); c.part(gtr,0,shiver('E5:1 D5:1 C5:1 B4:1|A4:1 G4:1 F4:1 E4:1|D4:1 C4:1 B3:1 A3:1|G#3:4'),1.25,-.1); c.part(gtb,0,shiver('E2:4|E2:4|E2:4|E2:4',.25),.8,.3); hit(c,snr,3,[1.5],.9); hit(c,bd,0,[0]); hit(c,bd,2,[0]); swell(c,4,0,.7)
    surf(4); c.part(gtr,4,shiver(M),1.25,-.05); surf(12,1.05,True); hit(c,crash,12,[0]); c.part(gtr,12,shiver(M),1.,-.05); c.part(tp,12,M.replace('|',' | '),.9,-.2); c.part(vln,12,M.replace('|',' | '),1.05,-.45,up=12,early=.02); c.part(xy,19,'r:2 E6:.25 D6:.25 B5:.25 G#5:.25 E5:.5 r:.5',.7,.5)
    # The tarmac goes soft
    for i in range(8):
        b=20+i; k=i//2; c.part(timp,b,'A2>:1 r:.5 A2:.5 D#3>:1 r:1',1.,up=k); c.part(bns,b,'A2>:.5 r:.5 D#3:.5 r:.5 A2>:.5 C3:.5 D#3:.5 D3:.5',1.05,.2,up=k); c.part(cb,b,'A2:4',1.1,.45,up=k-12); c.part(vtr,b,'[A5 D#6]:4',.45+.06*i,-.4,up=k); hit(c,bd,b,[0,.5,1.5,2,2.5,3.5],.8); hit(c,wood,b,[0,.75,1.5,2.25,3],.6,.5); c.part(gtr,b,shiver(['A4:1 A#4:1 A4:1 G#4:1','A4:1 C5:1 D#5:2'][i%2]),1.,-.1,up=k); c.part(mute,b,'r:3 [D#4 A4]>:1' if i%2 else 'r:4',.9,-.2,up=k)
    c.part(th,20,'A5:4 D#6:3 D6:1 A#5:4 E6:3 D#6:1 B5:4 F6:3 E6:1 C6:4 F#6:4',.85); c.part(roll,26,'E3:8',.7); swell(c,28,0)
    surf(28,1.12,True,2); hit(c,crash,28,[0]); hit(c,crash,32,[0],.7)
    for i,u,v,p in ((tp,2,1.,-.2),(vln,14,1.05,-.45),(vln,2,.8,-.3),(hn,-10,1.,-.4),(pic,14,.4,.3)): c.part(i,28,M.replace('|',' | '),v,p,up=u)
    c.part(gtr,28,shiver(M),1.05,-.05,up=2)
    for i in range(8): ch=['E4 G#4 B4 D5','F4 G#4 B4 D5','F#4 A4 C5 D#5','G4 A#4 C#5 E5','G#4 B4 D5 F5','A4 C5 D#5 F#5','B4 D5 F5 G#5','B4 D5 F5 G#5'][i]; b=36+i; v=.75+i*.05; c.part(vtr,b,f'[{ch}]:4',v,-.4,up=12); c.part(gtr,b,shiver(f'{ch.split()[3]}:2 {ch.split()[2]}:1 {ch.split()[1]}:1'),1.,-.05); c.part(tbs,b,f'[{ch}]>:.5 r:1 [{ch}]>:.5 r:2',v,.3,up=-12); c.part(tps,b,f'r:2 [{ch}]>:.5 [{ch}]:.5 [{ch}]>:1',v*.8,-.2); c.part(vcs,b,'E2>:.5 E3:.5 E2:.5 E3:.5 E2>:.5 E3:.5 E2:.5 E3:.5',1.1,.4); hit(c,bd,b,[0,1,2,3],.8); hit(c,snl,b,[0,.5,1,1.5,2,2.5,3,3.25,3.5,3.75],.8,-.1); c.part(roll,b,'E3:4',.4+i*.07)
    swell(c,44,0,.9); return c

def big_dessert():                                     # A tarantella for something the shape of a sofa
    c=Cue(128,32); O='D2>:1 A2:1 D2:.5 F2:.5 A2:1'; CH=['D3 F3 A3','D3 F3 A3','D3 G3 A#3','C#3 G3 A3','D3 F3 A3','D3 F3 A#3','E3 G3 A#3','C#3 E3 A3']; R=['D','D','G','A','D','A#','E','A']
    T='D4>:.75 C#4:.25 D4:.5 F4:.5 A4>:1 G#4:1 | A4>:.75 G#4:.25 A4:.5 D5:.5 F5>:2 | D5>:.75 C#5:.25 D5:.5 A#4:.5 G4>:1 A#4:1 | A4>:3 r:1 | F4>:.75 E4:.25 F4:.5 A4:.5 D5>:1 C#5:1 | D5>:.75 C5:.25 A#4:.5 F4:.5 D5>:2 | E5>:.75 D5:.25 C#5:.5 A#4:.5 G4>:1 E4:1 | A4>:3 r:1'
    def waddle(b,v=1.,n=8,big=False):
        for i in range(n):
            r=R[i]; o=3 if r in ('D','E') else 2; c.part(tu,b+i,f'{r}{o}>:.75 r:.25 {"A2" if r!="A" else "E3"}:.75 r:.25 {r}{o}>:.75 r:.25 {"A2" if r!="A" else "E3"}:.75 r:.25',1.25*v,.4); c.part(bns,b+i,f'{r}{o}:.5 r:.5 {"A2" if r!="A" else "E3"}:.5 r:.5 {r}{o}:.5 r:.5 {"A2" if r!="A" else "E3"}:.5 r:.5',.9*v,.2); c.part(cbs,b+i,f'{r}{o}>:1 {r}{o}:1 {r}{o}>:1 {r}{o}:1',1.1*v,.45,up=-12 if o==3 else 0)
            c.part(gtb,b+i,f'r:.5 [{CH[i]}]>:.25 r:.75 [{CH[i]}]:.25 r:.75 [{CH[i]}]>:.25 r:.75 [{CH[i]}]:.25 r:.25',.6*v,-.35,up=12); hit(c,bd,b+i,[0,2],1.*v); hit(c,snl,b+i,[1,3,3.5] if i%4!=3 else [1,2,2.5,3,3.25,3.5,3.75],.8*v,-.1); hit(c,wood,b+i,[.5,1.5,2.5,3.5],.6,.5)
            if big: c.part(tbs,b+i,f'r:.5 [{CH[i]}]:.5 r:.5 [{CH[i]}]:.5 r:.5 [{CH[i]}]:.5 r:.5 [{CH[i]}]:.5',.8*v,.3); c.part(vls,b+i,f'r:.5 [{CH[i]}]:.5 r:.5 [{CH[i]}]:.5 r:.5 [{CH[i]}]:.5 r:.5 [{CH[i]}]:.5',.7*v,-.2,up=12)
    hit(c,tam,0,[0]); hit(c,crash,0,[0]); c.part(fall,0,'D4>:2 A3>:2',.9,.3); c.part(tb,0,'[D3 G#3]>:4 [D#3 A3]>:4',1.1,.3); c.part(tu,0,'D2>:4 D#2>:4',1.1,.4); c.part(gtr,0,shiver('D5:2 G#4:2|A4:2 D#4:2'),1.1); c.part(roll,0,'D3:8',.8); c.gliss(harp,1,2,'D3','D7',2,{2,3,6,8,9,11,0}); hit(c,bd,1,[0,2,3])
    waddle(2); c.part(bn,2,T,1.1,.2,up=-12); c.part(gtr,2,T,1.05,-.1); c.part(cl,5,'r:3 A5:.125 A#5:.125 A5:.125 G#5:.125 A5:.5',.6,.3); hit(c,anv,5,[3],.5,.5)
    waddle(10,1.08,8,True); hit(c,crash,10,[0])
    for i,u,v,p in ((hn,0,1.1,-.4),(tb,-12,.9,.3),(tp,0,.9,-.2),(vln,12,1.05,-.45),(gtr,0,.8,-.1)): c.part(i,10,T,v,p,up=u)
    # It quivers. It has been left out too long
    for i in range(6):
        b=18+i; k=i; c.part(vlt,b,'[D4 F4 G#4]:.5 [D#4 F#4 A4]:.5 [D4 F4 G#4]:.5 [D#4 F#4 A4]:.5 [D4 F4 G#4]:.5 [D#4 F#4 A4]:.5 [D4 F4 G#4]:1',.8,up=k); c.part(harp,b,'D5:.25 F5:.25 G#5:.25 B5:.25 D6:.25 B5:.25 G#5:.25 F5:.25 D5:.25 F5:.25 G#5:.25 B5:.25 D6:.5 r:.5',.7,.4,up=k); c.part(cb,b,'D2>:4',1.2,.45,up=k); hit(c,bd,b,[0,.5,2,2.5],.9); c.part(gtr,b,'D4>:.33 C#4:.33 C4:.34 B3:3' if i%2 else 'G#4>:4',1.1,-.1,up=k); c.part(gl,b,'r:2 B5:.25 D6:.25 F6:.25 G#6:.25 r:1',.7,.5,up=k); c.part(roll,b,'D3:4',.3+i*.08,up=min(k,4))
    c.part(th,18,'D5:4 F5:2 G#5:2 E5:4 G5:2 A#5:2 F#5:4 A5:2 C6:2',1.); swell(c,24,0)
    waddle(24,1.2,5,True); hit(c,crash,24,[0]); TT=' | '.join(T.split(' | ')[:5])
    for i,u,v,p in ((tp,0,1.05,-.2),(vln,12,1.1,-.45),(vln,24,.5,-.3),(hn,0,1.1,-.4),(tb,-12,1.,.3),(xy,24,.5,.5),(gtr,12,.7,-.1)): c.part(i,24,TT,v,p,up=u)
    for i in range(3): ch=['C#4 E4 G4 A#4','E4 G4 A#4 C#5','G4 A#4 C#5 E5'][i]; b=29+i; c.part(vtr,b,f'[{ch}]:4',1.,-.4,up=12); c.part(tps,b,f'[{ch}]>:.5 [{ch}]:.5 r:1 [{ch}]>:.5 [{ch}]:.5 r:1',1.,-.2); c.part(tbs,b,f'r:1 [{ch}]>:1 r:1 [{ch}]>:1',1.,.3,up=-12); c.part(tu,b,'A2>:1 r:1 A2>:1 r:1',1.2,.4); c.part(roll,b,'A2:4',.8); hit(c,bd,b,[0,1,2,3],1.); c.part(gtr,b,shiver(f'{ch.split()[3]}:4'),1.,-.1)
    c.part(fall,31,'r:1 A3>:2.5 r:.5',.9,.3); swell(c,32,0,.9); return c

def lost_valley():                                     # Drums in the undergrowth. Then the undergrowth
    c=Cue(120,30); O='D3>:.5 D3:.25 D3:.25 A2:.5 D3:.5 F3>:.5 E3:.5 D3:.5 C3:.5'; O2='D3>:.5 D3:.25 D3:.25 A2:.5 D3:.5 A#2>:.5 A#2:.5 A2:.5 C3:.5'
    T='A4>:1.5 G4:.5 F4:1 D4:1 | F4:.5 G4:.5 A4>:3 | C5>:1.5 A#4:.5 A4:1 F4:1 | G4>:4 | D5>:1.5 C5:.5 A4:1 F4:1 | G4:.5 A4:.5 C5>:3 | A#4:1 A4:.5 G4:.5 F4:1 E4:1 | D4>:4'; H=['D3 F3 A3','F3 A3 C4','F3 A3 C4','C3 E3 G3','D3 F3 A3','C3 E3 G3','A#2 D3 F3','D3 F3 A3']
    def drums(b,n,v=1.,big=False):
        for i in range(n):
            t=O if i%2==0 else O2; c.part(timp,b+i,'D3>:.5 D3:.25 D3:.25 A2:.5 D3:.5 D3>:.5 A2:.5 D3:.5 A2:.5',.8*v); hit(c,wood,b+i,[0,.75,1.5,2,2.75,3.5],.8*v,.5); hit(c,bd,b+i,[0,1.5,2.5],.8*v); hit(c,snl,b+i,[1,3] if i%4!=3 else [1,2,2.5,3,3.25,3.5,3.75],.6*v,-.2); c.part(bns,b+i,t,.95*v,.2); c.part(vcs,b+i,t,.9*v,.4); c.part(cbp,b+i,'D3:1 A2:1 D3:1 A2:1',1.*v,.45)
            if big: c.part(tu,b+i,'D3>:1.5 A2:.5 D3>:1 C3:1',1.*v,.4); c.part(tbs,b+i,f'r:.5 [{H[i%8]}]>:.5 r:1 [{H[i%8]}]>:.5 r:.5 [{H[i%8]}]:.5 r:.5',.85*v,.3)
    hit(c,tam,0,[0]); drums(0,4,.8); c.part(fl,0,'r:2 A5:.25 A#5:.25 A5:.25 F5:.25 D5:1',.8,.3); c.part(pic,1,'r:3 E6:.125 F6:.125 E6:.125 F6:.125 E6:.5',.5,-.4); c.part(ob,2,'D5>:.33 F5:.33 A5:.34 G#5:3',.8,.1); c.part(vtr,3,'[D5 G#5]:4',.6,-.4); swell(c,4,0,.7)
    drums(4,8); c.part(hn,4,T,1.2,-.4); c.part(xy,7,'G5:.25 A5:.25 C6:.25 D6:.25 C6:.25 A5:.25 G5:.5 r:2',.7,.5); c.part(fl,11,'D6:.25 C6:.25 A5:.25 F5:.25 D5:1 r:2',.7,.3)
    drums(12,8,1.08,True); hit(c,crash,12,[0])
    for i,u,v,p in ((vln,12,1.1,-.45),(tp,0,.95,-.2),(hn,-12,.8,-.4)): c.part(i,12,T,v,p,up=u)
    for i,ch in enumerate(H): c.part(vlt,12+i,f'[{ch}]:4',.5,up=12)
    # Something large has stopped chewing
    for i in range(6):
        b=20+i; k=[0,0,1,1,3,4][i]; c.part(cb,b,'D3>:4',1.2,.45,up=k-12); c.part(tu,b,'D2>:1 r:1 D2>:.5 r:1.5' if i%2==0 else 'D2>:1 r:1 G#2>:1 r:1',1.1,.4,up=k); hit(c,bd,b,[0,2] if i<3 else [0,1,2,3],1.1); c.part(vtr,b,'[D5 F5 G#5]:4',.5+.08*i,-.4,up=k); c.part(tbs,b,'r:3 [D3 G#3]>:1',.9,.3,up=k); c.part(bn,b,'r:1 D3:.5 D#3:.5 G#3>:2',.9,.2,up=k); c.part(roll,b,'D3:4',.3+.1*i,up=min(k,4)); hit(c,wood,b,[.5,1.5,2.5,3.5],.6,.5)
    c.part(th,20,'D5:4 G#5:4 A5:4 D#6:4 F6:4 B5:4',.85); swell(c,26,0)
    drums(26,4,1.2,True); hit(c,crash,26,[0]); TT=' | '.join(T.split(' | ')[4:])
    for i,u,v,p in ((vln,12,1.1,-.45),(tp,0,1.,-.2),(hn,0,1.1,-.4),(tb,-12,.9,.3),(xy,12,.5,.5)): c.part(i,26,TT,v,p,up=u)
    c.part(fall,29,'r:2 D4:1.5 r:.5',.6,.3); swell(c,30,0,.7); return c

def mount_overhead():                                  # A tarantella on a hot plate
    c=Cue(144,36); CH=['G3 A#3 D4','G3 A#3 D4','G3 C4 D#4','F#3 A3 D4','G3 A#3 D4','G3 A#3 D#4','A3 C4 F#4','G3 A#3 D4']; R=['G','G','C','D','G','D#','D','G']
    T='D5>:.67 D5:.33 D5:.67 D#5:.33 D5>:1 A#4:1 | G4>:.67 A#4:.33 D5:.67 G5:.33 F5>:2 | D#5>:.67 D#5:.33 D#5:.67 F5:.33 D#5>:1 C5:1 | A4>:.67 C5:.33 D#5:.67 F#5:.33 D5>:2 | G5>:.67 F#5:.33 G5:.67 A5:.33 A#5>:1 G5:1 | F5>:.67 D#5:.33 D5:.67 C5:.33 A#4>:2 | A4:.67 A#4:.33 C5:.67 D5:.33 D#5:1 F#5:1 | G5>:3 r:1'
    def gallop(b,v=1.,big=False,k=0):
        for i,ch in enumerate(CH):
            r=R[i]; o=2 if r=='G' else 3; n=ch.split(); c.part(vls,b+i,' '.join(f'[{ch}]{">" if q%2==0 else ""}:.67 [{ch}]:.33' for q in range(4)),.75*v,0,up=k); c.part(vcs,b+i,f'{r}{o}>:.67 {r}{o}:.33 {r}{o}:1 {r}{o}>:.67 {r}{o}:.33 {r}{o}:1',1.*v,.4,up=k); c.part(cbp,b+i,f'{r}{o}:1 D3:1 {r}{o}:1 D3:1',1.*v,.45,up=k); hit(c,snl,b+i,[0,.67,1,1.67,2,2.67,3,3.67],.65*v,-.15); hit(c,bd,b+i,[0,2],.8*v); hit(c,wood,b+i,[.67,1.67,2.67,3.67],.6,.5)
            if big: c.part(tbs,b+i,f'r:1 [{ch}]>:.5 r:1.5 [{ch}]>:.5 r:.5',.9*v,.3,up=k-12); c.part(tu,b+i,f'{r}{o}:2 {r}{o}:2',.9*v,.4,up=k); c.part(timp,b+i,'G2>:1 r:1 D3:1 r:1',.8)
    def spit(b,k=0): c.part(xy,b,'r:2 G5:.25 A#5:.25 C#6:.25 E6:.25 G6:.5 r:.5',.8,.5,up=k); c.part(pic,b,'r:2.5 G6:.25 E6:.25 C#6:.5 r:.5',.5,.3,up=k); hit(c,anv,b,[3],.6,.5)
    hit(c,crash,0,[0]); hit(c,tam,0,[0]); c.part(roll,0,'G2:16',.7); c.part(tb,0,'[G3 C#4]>:4 [G#3 D4]>:4 [A3 D#4]>:4 [D3 A3]>:4',1.1,.3); c.part(vsp,2,'D5:.25 D#5:.25 F#5:.25 G5:.25 A5:.25 A#5:.25 C6:.25 D6:.25 D#6:.25 D6:.25 C6:.25 A#5:.25 A5:.25 G5:.25 F#5:.25 D#5:.25',1.,-.4); spit(0); spit(1,1); spit(3,2); swell(c,4,0)
    gallop(4); c.part(cl,4,T,1.1,.2); c.part(vpz,4,T,.8,-.3); spit(7); spit(11)
    gallop(12,1.06,True); hit(c,crash,12,[0]); [c.part(i,12,T,v,p,up=u) for i,u,v,p in ((vln,12,1.1,-.45),(tp,0,.9,-.2),(hn,-12,.9,-.4))]; spit(15); spit(19)
    # It clears its throat
    for i in range(8):
        b=20+i; k=i//2; c.part(cb,b,'G2>:2 G#2:2' if i%2 else 'G2>:4',1.2,.45,up=k); c.part(tu,b,'G2>:1.5 C#3:.5 G2:2',1.1,.4,up=k); c.part(roll,b,'G2:4',.4+.07*i,up=min(k,4)); c.part(vlt,b,'[G4 A#4 C#5]:4',.5+.05*i,up=k); hit(c,bd,b,[0,.67,2,2.67],.9); c.part(tps,b,'r:3 [G4 C#5]:.33 [G4 C#5]:.33 [G4 C#5]>:.34' if i%2 else 'r:4',1.,-.2,up=k); c.part(harp,b,'G4:.25 A#4:.25 C#5:.25 E5:.25 G5:.25 A#5:.25 C#6:.25 E6:.25 r:2',.7,.4,up=k)
        if i%2: spit(b,k)
    c.part(th,20,'G5:4 C#6:4 G#5:4 D6:4 A5:4 D#6:4 A#5:4 E6:4',.85); swell(c,28,0)
    gallop(28,1.15,True); hit(c,crash,28,[0]); hit(c,crash,32,[0],.7); [c.part(i,28,T,v,p,up=u) for i,u,v,p in ((vln,12,1.1,-.45),(vln,24,.5,-.3),(tp,0,1.05,-.2),(hn,0,1.1,-.4),(tb,-12,.9,.3),(xy,12,.5,.5))]; spit(35); swell(c,36,0,.8); return c

def her_majesty():                                     # She enters in three-ton time
    c=Cue(112,28); O='C3>:1 r:.5 C3:.25 C3:.25 G2>:1 r:1'; CH=['C3 D#3 G3','C3 D#3 G3','C3 F3 G#3','B2 D3 G3','C3 D#3 G3','C#3 F3 G#3','B2 D3 F3','C3 D#3 G3']
    T='C4>:1 D#4:.5 G4:.5 C5>:1.5 B4:.5 | G#4>:1 G4:.5 F#4:.5 G4>:2 | F4>:1 G#4:.5 C5:.5 F5>:1.5 D#5:.5 | D5:.5 C5:.5 B4:.5 G#4:.5 G4>:2 | D#5>:1 C5:.5 G4:.5 D#4>:1.5 F#4:.5 | F4>:1 G#4:.5 C#5:.5 F5>:2 | D5:.5 B4:.5 G#4:.5 F4:.5 D4>:1 B3:1 | C4>:3 r:1'
    def stomp(b,n,v=1.,big=False):
        for i in range(n):
            c.part(tu,b+i,O,1.2*v,.4); c.part(cbs,b+i,O,1.1*v,.45); c.part(tb,b+i,'C3>:1 r:1 G2>:1 r:1',.8*v,.3); c.part(timp,b+i,'C3>:1 r:1 G2>:1 r:.5 G2:.5',1.*v); hit(c,bd,b+i,[0,2],1.2*v); hit(c,snl,b+i,[1,1.5,1.75,3] if i%4!=3 else [1,1.5,1.75,2,2.5,3,3.25,3.5,3.75],.8*v,-.15); hit(c,crashm if i%4==0 else wood,b+i,[0] if i%4==0 else [1,3],.6,.4)
            if big: c.part(tps,b+i,f'r:1 [{CH[i%8]}]>:.5 [{CH[i%8]}]:.5 r:1 [{CH[i%8]}]>:1',.8*v,-.2,up=12); c.part(vtr,b+i,f'[{CH[i%8]}]:4',.6,-.4,up=24)
    hit(c,tam,0,[0]); hit(c,crash,0,[0]); stomp(0,2); c.part(tbs,0,'[C3 F#3]>:2 r:2 [C#3 G3]>:2 r:2',1.2,.3); c.part(vsp,1,'G4:.25 G#4:.25 B4:.25 C5:.25 D5:.25 D#5:.25 F5:.25 G5:.25 G#5:.25 B5:.25 C6:.25 D6:.25 D#6:.5 r:.5',1.,-.4)
    stomp(2,8,.95); c.part(bn,2,T,1.1,.2,up=-12); c.part(vc,2,T,1.15,.35,up=-12); c.part(cl,5,'r:2 G5:.25 F#5:.25 G5:.25 F#5:.25 G5:1',.6,.3); hit(c,crashm,2,[0])
    stomp(10,8,1.08,True); hit(c,crash,10,[0]); [c.part(i,10,T,v,p,up=u) for i,u,v,p in ((hn,0,1.2,-.4),(tp,12,.9,-.2),(vln,12,1.1,-.45),(tb,-12,.8,.3))]
    # A moment alone with the mirror
    W='G5:1.33 G#5:.67 G5:1 D#5:1 | C5:3 D5:1 | D#5:1.33 F5:.67 D#5:1 C5:1 | B4:4'; c.part(vln,18,W,1.,-.45,early=.03); c.part(th,18,W,.6); c.part(ob,18,W,.5,.2,up=-12)
    for i in range(4): ch=['C4 D#4','C4 G4','C4 F4','B3 F4'][i]; b=18+i; c.part(harp,b,f'C3:.5 {ch.split()[0]}:.5 {ch.split()[1]}:.5 {ch.split()[0]}:.5 G3:.5 {ch.split()[0]}:.5 {ch.split()[1]}:.5 {ch.split()[0]}:.5',.8,.4); c.part(vpz,b,f'r:1 [{ch}]:1 r:1 [{ch}]:1',.8,-.3); c.part(cbp,b,'C3:2 G2:2',1.,.45)
    c.part(roll,21,'G2:4',.7); swell(c,22,0); stomp(22,4,1.25,True); hit(c,crash,22,[0]); TT=' | '.join(T.split(' | ')[:4])
    [c.part(i,22,TT,v,p,up=u) for i,u,v,p in ((hn,0,1.2,-.4),(tp,12,1.,-.2),(vln,12,1.1,-.45),(vln,24,.5,-.3),(tb,-12,1.,.3),(xy,24,.5,.5))]
    for i in range(2): ch=['D4 F4 G#4 B4','F4 G#4 B4 D5'][i]; b=26+i; c.part(vtr,b,f'[{ch}]:4',1.,-.4,up=12); c.part(tps,b,f'[{ch}]>:.5 [{ch}]:.5 r:1 [{ch}]>:.5 [{ch}]:.5 r:1',1.,-.2); c.part(tu,b,'G2>:1 G2>:1 G2>:1 G2>:1',1.3,.4); c.part(roll,b,'G2:4',.9); hit(c,bd,b,[0,1,2,3],1.2)
    c.part(fall,27,'r:1 G3>:2.5 r:.5',.9,.3); swell(c,28,0,.9); return c

def the_midway():                                      # Everybody loves a parade. This one is following you
    c=Cue(128,32); K=[0]*8+[0]*8+[5]*4+[3]*4+[0]*8; CH=['C4 Eb4 G4','C4 Eb4 G4','B3 F4 G4','C4 Eb4 G4','C4 F4 Ab4','C4 Eb4 G4','D4 F#4 C5','B3 F4 G4']; LO=['C3 G2','Eb3 G2','G2 D3','C3 G2','F2 C3','Eb3 C3','D3 Ab2','G2 B2']
    T='G5>:.5 F#5:.5 G5:.5 Ab5:.5 G5>:1 C5:1 | Eb5:.5 D5:.5 Eb5:.5 F5:.5 Eb5>:1 G4:1 | F5>:.5 E5:.5 F5:.5 Gb5:.5 F5:.5 D5:.5 B4:.5 Ab4:.5 | G4:.5 B4:.5 C5:.5 D5:.5 Eb5>:2 | Ab5>:.5 G5:.5 Ab5:.5 A5:.5 Ab5>:1 F5:1 | G5:.5 F#5:.5 G5:.5 Ab5:.5 G5>:1 Eb5:1 | D5:.5 Eb5:.5 E5:.5 F5:.5 F#5:.5 G5:.5 Ab5:.5 A5:.5 | B5>:1 G5:1 G5>:1 r:1'
    def oompah(b,n,v=1.,k=0,brass=True):
        for i in range(n):
            a,d=LO[i%8].split(); ch=CH[i%8]; c.part(cbp,b+i,f'{a}:1 r:1 {d}:1 r:1',1.1*v,.45,up=k); hit(c,bd,b+i,[0,2],.9*v); hit(c,snl,b+i,[1,3] if i%4!=3 else [1,2,2.5,3,3.5],.8*v,-.15)
            if brass: c.part(tu,b+i,f'{a}>:.6 r:1.4 {d}>:.6 r:1.4',1.1*v,.4,up=k); c.part(tbs,b+i,f'r:1 [{ch}]:.5 r:1.5 [{ch}]:.5 r:.5',.65*v,.3,up=k-12)
            else: c.part(vpz,b+i,f'r:1 [{ch}]:.5 r:1.5 [{ch}]:.5',.8*v,-.3,up=k)
            if i%2: hit(c,wood,b+i,[0,.5,1.5,2,3],.5*v,.5)
    hit(c,crash,0,[0]); hit(c,tam,0,[0],.7); c.part(steam,0,'[C4 F#4 C5 Eb5]>:2 [B3 F4 B4 D5]>:2 C6:.25 B5:.25 Bb5:.25 A5:.25 Ab5:.25 G5:.25 Gb5:.25 F5:.25 E5:.25 Eb5:.25 D5:.25 Db5:.25 C5:.25 B4:.25 Bb4:.25 A4:.25',1.1); c.part(tbs,0,'[C3 F#3]>:2 [B2 F3]>:2 r:4',1.2,.3); c.part(roll,0,'G2:8',.8)
    oompah(2,6,.9,0,False); c.part(steam,2,T.rsplit(' | ',2)[0],1.05,-.1); c.part(steam,2,T.rsplit(' | ',2)[0],.45,.2,up=-12); c.part(xy,5,'r:2 Eb6:.25 D6:.25 Eb6:.25 D6:.25 Eb6:1',.7,.5)
    oompah(8,8,1.05); [c.part(i,8,T,v,p,up=u) for i,u,v,p in ((steam,0,.8,-.1),(vln,0,1.,-.45),(pic,12,.4,.3),(xy,12,.6,.5))]; c.part(hn,8,'C4:4 Eb4:4 D4:4 G4:4 Ab4:4 G4:4 F#4:4 F4:4',1.,-.4); hit(c,crash,8,[0])
    # The trombones have been drinking
    S='F4>:1.5 E4:.5 F4:1 C4:1 | Ab4>:1.5 G4:.5 F4:2 | Bb4>:1 A4:.5 Ab4:.5 G4>:1 E4:1 | F4>:3 r:1'; oompah(16,4,1.,5); c.part(tb,16,S,1.2,.3); c.part(fall,19,'r:2.5 F4>:1.5',1.,.3); c.part(clst,16,'r:3 C6:.25 B5:.25 Bb5:.25 A5:.25 r:3 Ab5:.25 G5:.25 Gb5:.25 F5:.25 r:4 r:1 C6:.25 Db6:.25 C6:.25 Db6:.25 C6:1',.9,-.3)
    oompah(20,4,1.,3); c.part(tb,20,S,1.1,.3,up=-2); c.part(steam,20,S,.8,-.1,up=10); c.part(th,20,'G5:4 Bb5:4 Db6:4 Eb6:4',.6); swell(c,24,0,.8)
    oompah(24,8,1.15); [c.part(i,24,T,v,p,up=u) for i,u,v,p in ((steam,0,.9,-.1),(steam,12,.35,.2),(tp,0,.9,-.2),(vln,12,.9,-.45),(hn,-12,1.,-.4),(pic,12,.4,.3),(xy,12,.6,.5))]; hit(c,crash,24,[0]); hit(c,crashm,28,[0]); c.part(th,24,'G5:8 F5:4 G5:4 Ab5:4 G5:4 C6:4 B5:4',.5); swell(c,32,0,.9); return c

def hall_of_mirrors():                                 # A waltz, and the same waltz walking backwards
    c=Cue(132,44,3); import re as _r
    T='E5:1.5 F5:.5 E5:1 | A5:2 G#5:1 | B5:1 A5:1 F5:1 | E5:3 | D5:1.5 E5:.5 F5:1 | E5:1 C5:1 A4:1 | B4:1 G#4:1 D5:1 | C5:2 A4:1'; back=lambda t:' '.join(_r.findall(r'\S+:[\d.]+',t)[::-1]); B=['A','A','D','A','D','A','E','A']; CH=['C4 E4','C4 E4','D4 F4','C4 E4','D4 F4','C4 E4','B3 G#4','C4 E4']; BR,CR=B[::-1],CH[::-1]
    def turn(b,B,CH,v=1.,full=False):
        for i in range(8):
            r=B[i]; o=2 if r in 'AE' else 3; c.part(cbp,b+i,f'{r}{o}:1 r:2',1.1*v,.45); c.part(vpz,b+i,f'r:1 [{CH[i]}]:1 [{CH[i]}]:1',.75*v,-.3); c.part(harp,b+i,' '.join(f'{x}:.5' for x in (CH[i].split()*3)),.45*v,.4,up=12)
            if full: c.part(tu,b+i,f'{r}{o}:1 r:2',.8*v,.4); c.part(hn,b+i,f'[{CH[i]}]:3',.65*v,-.4); hit(c,snl,b+i,[1,2],.6*v,-.15); hit(c,bd,b+i,[0],.7*v)
    c.part(gl,0,'E6:.5 B5:.5 G#5:.5 E5:.5 G#5:.5 B5:.5 E6:3 F6:.5 C6:.5 A5:.5 F5:.5 A5:.5 C6:.5 E6:3',1.2,.5); c.part(vtr,0,'[E5 G#5 B5]:6 [F5 A5 C6]:3 [E5 G#5 B5]:3',.6,-.4); hit(c,tam,0,[0],.5)
    turn(4,B,CH,.9); c.part(gl,4,T,1.3,-.5,up=12); c.part(cl,4,T,.8,-.4)
    turn(12,BR,CR,.95); c.part(gl,12,back(T),1.3,.5,up=12); c.part(ob,12,back(T),.8,.4); c.part(th,12,'A5:6 G#5:3 A5:3 F5:3 E5:3 D5:3 E5:3',.45)
    # Both at once. It nearly fits
    turn(20,B,CH,1.05,True); c.part(vln,20,T,1.1,-.6); c.part(fl,20,back(T),.9,.6,up=12); c.part(steam,20,T,.5,-.5); c.part(steam,20,back(T),.4,.5); hit(c,crashm,20,[0])
    for i in range(8):                                 # One of the reflections is late
        b=28+i; k=[0,1,2,3,4,5,6,7][i]; c.part(vlt,b,'[D4 G#4 B4]:3',.6+i*.06,-.1,up=k-3); c.part(vct,b,'[D3 G#3]:3',.6+i*.06,.4,up=k-3); c.part(xy,b,'E6:.25 r:.75 E6:.25 r:.75 r:1',.7,-.6,up=k-3); c.part(gl,b,'r:.5 E6:.25 r:.75 E6:.25 r:1.25',.9,.6,up=k-3); c.part(cbp,b,'D3>:1 G#2:1 r:1',1.1,.45,up=k-3); hit(c,wood,b,[0,1],.6,-.6); hit(c,wood,b,[.5,1.5],.4,.6)
    c.part(th,28,'B5:3 C6:3 C#6:3 D6:3 D#6:3 E6:3 F6:3 F#6:3',.7); swell(c,36,0,.9); hit(c,crash,36,[0]); turn(36,B,CH,1.2,True); [c.part(i,36,T,v,p,up=u) for i,u,v,p in ((vln,0,1.1,-.45),(vln,12,.7,-.3),(tp,-12,.8,-.2),(steam,0,.7,.1))]; swell(c,44,0,.6); return c

def mister_grin():                                     # A galop for two performers, one of whom is alive in a manner of speaking
    c=Cue(160,40); R='C3>:.5 G3:.5 [Eb3 G3]:.5 G3:.5 G2>:.5 G3:.5 [Eb3 G3]:.5 G3:.5'; K=[0]*4+[0]*8+[1]*4+[3]*4+[0]*4+[0]*8+[0,1,2,3,4,5,6,7]
    T='C5>:.5 C5:.5 G5:.5 F#5:.5 G5>:1 Eb5:1 | F5>:.5 F5:.5 Ab5:.5 G5:.5 F5>:1 D5:1 | Eb5:.5 D5:.5 C5:.5 B4:.5 C5:.5 D5:.5 Eb5:.5 F#5:.5 | G5>:1 r:1 G4>:1 r:1 | C5>:.5 C5:.5 G5:.5 F#5:.5 G5>:1 C6:1 | B5>:.5 B5:.5 Ab5:.5 G5:.5 F5>:1 D5:1 | Eb5:.5 F5:.5 F#5:.5 G5:.5 Ab5:.5 F5:.5 D5:.5 B4:.5 | C5>:1 G4:1 C5>:1 r:1'
    HA=lambda ch:f'r:.5 [{ch}]>:.25 r:.25 [{ch}]>:.25 r:.25 [{ch}]>:.25 r:.25 [{ch}]>:.25 r:1.75'
    for b in range(2,40):
        k=K[b]; k=k-12 if k>6 else k; v=.8 if b<12 else 1.; c.part(vcs,b,R,.95*v,.4,up=k); c.part(cbs,b,'C3>:1 r:1 G2>:1 r:1',1.2*v,.45,up=k); c.part(tu,b,'C3>:.6 r:1.4 G2>:.6 r:1.4',1.1*v,.4,up=k); hit(c,bd,b,[0,2],1.*v); hit(c,snl,b,[.5,1,1.5,2.5,3,3.5] if b%4!=3 else [0,.5,1,1.5,2,2.25,2.5,2.75,3,3.25,3.5,3.75],.8*v,-.15); c.part(bns,b,'r:.5 [Eb4 G4]:.5 r:.5 [Eb4 G4]:.5 r:.5 [Eb4 G4]:.5 r:.5 [Eb4 G4]:.5',.7*v,.2,up=k)
    hit(c,tam,0,[0]); hit(c,crash,0,[0]); zorv='[C4 F#4 Bb4 Eb5]'; c.part(steam,0,f'{zorv}>:3 r:1 '+HA('C5 F#5'),1.1); c.part(tbs,0,'[C3 F#3 Bb3]>:3 r:1',1.3,.3); c.part(tps,1,HA('Eb5 F#5'),.9,-.2)
    c.part(steam,4,T,1.1,-.1); c.part(cl,4,T,.7,-.3); c.part(tps,7,'r:2 '+HA('G4 B4')[4:],.6,-.2); hit(c,crashm,4,[0])
    for q,k in ((12,1),(16,3)):                        # Drink a glass of water while you listen to this
        c.part(bn,q,'C3>:1 Eb3:.5 F3:.5 F#3>:1 F3:1 | Eb3:.5 F3:.5 Eb3:.5 C3:.5 B2>:2',1.3,.3,up=k); c.part(pic,q+2,'C6>:1 Eb6:.5 F6:.5 F#6>:1 F6:1 | Eb6:.5 F6:.5 Eb6:.5 C6:.5 B5>:2',.8,-.3,up=k); c.part(vlt,q,'[C4 F#4]:16',.6,-.1,up=k); c.part(xy,q+1,'r:2 B5:.25 C6:.25 B5:.25 C6:.25 r:1',.8,.5,up=k); c.part(th,q,'G5:8 Ab5:8',.5,up=k); hit(c,wood,q,[0,1.5,3],.8,.5); hit(c,wood,q+2,[0,1.5,3],.8,.5)
    for i in range(4): ch=['C4 F#4 A4','Db4 G4 Bb4','D4 Ab4 B4','F4 G4 B4'][i]; c.part(tps,20+i,HA(ch),1.1,-.2); c.part(tbs,20+i,HA(ch),1.1,.3,up=-12); c.part(steam,20+i,f'[{ch}]>:1.5 r:2.5',.8,up=12); c.part(roll,20+i,'G2:4',.4+i*.15); hit(c,crashm,20+i,[0],.8)
    swell(c,24,0); hit(c,crash,24,[0]); [c.part(i,24,T,v,p,up=u) for i,u,v,p in ((steam,0,.8,-.1),(vln,12,1.1,-.45),(tp,0,1.,-.2),(hn,-12,1.1,-.4),(tb,-12,.8,.3),(xy,12,.6,.5),(pic,12,.4,.3))]; c.part(vtr,24,'[Eb5 G5]:4 [F5 Ab5]:4 [Eb5 G5]:4 [D5 G5]:4 [Eb5 G5]:4 [F5 B5]:4 [Eb5 Ab5]:4 [Eb5 G5]:4',.5,-.4)
    for i in range(8): ch=['C4 Eb4 F#4 A4','Db4 E4 G4 Bb4','D4 F4 Ab4 B4','Eb4 F#4 A4 C5','E4 G4 Bb4 Db5','F4 Ab4 B4 D5','F#4 A4 C5 Eb5','G4 B4 D5 F5'][i]; b=32+i; v=.7+i*.07; c.part(vtr,b,f'[{ch}]:4',v,-.4,up=12); c.part(tps,b,f'[{ch}]>:.5 r:.5 [{ch}]:.5 [{ch}]:.5 [{ch}]>:.5 r:1.5',v,-.2); c.part(steam,b,' '.join(f'{x}:.25' for x in ch.split()*4),v*.8,up=12); c.part(roll,b,'G2:4',.3+i*.08); c.part(hn,b,f'[{ch}]:4',v*.8,-.35,up=-12)
    c.part(fall,39,'r:2 G4>:1.7 r:.3',1.,.3); hit(c,crashm,32,[0]); swell(c,40,0); return c

def the_chase():                                       # Brass up front, strings underneath, brakes nowhere
    c=Cue(172,44); CH=[('D','D3 F3 A3'),('D','D3 F3 A3'),('Bb','D3 F3 Bb3'),('C','C3 E3 G3'),('D','D3 F3 A3'),('G','D3 G3 Bb3'),('A','C#3 E3 A3'),('D','D3 F3 A3')]
    GAL='{0}4>:.5 {0}4:.25 {0}4:.25 {1}4>:.5 {1}4:.25 {1}4:.25 {0}4>:.5 {0}4:.25 {0}4:.25 {2}4>:.5 {1}4:.25 {1}4:.25'
    def drive(b,k=0,v=1.,big=False):
        for i,(r,ch) in enumerate(CH):
            n=[x[:-1] for x in ch.split()]; o=3 if r in ('D','C') else 2; c.part(vls,b+i,GAL.format(*n),.85*v,0,up=k); c.part(vsp,b+i,GAL.format(*n),.7*v,-.4,up=k+12); c.part(vcs,b+i,f'{r}{o}>:.5 {r}{o}:.5 {r}{o}:.5 {r}{o}:.5 {r}{o}>:.5 {r}{o}:.5 {r}{o}:.5 {r}{o}:.5',1.*v,.4,up=k); c.part(cbs,b+i,f'{r}{o}:1 {r}{o}:1 {r}{o}:1 {r}{o}:1',1.1*v,.45,up=k-12 if o==3 else k)
            hit(c,snl,b+i,[0,.5,.75,1,1.5,1.75,2,2.5,2.75,3,3.5,3.75] if i%4!=3 else [0,.25,.5,.75,1,1.25,1.5,1.75,2,2.25,2.5,2.75,3,3.25,3.5,3.75],.7*v,-.1); hit(c,bd,b+i,[0,2],.7*v); hit(c,wood,b+i,[0,.75,1,1.75,2,2.75,3,3.75],.5,.5)
            if big: c.part(tbs,b+i,f'r:.5 [{ch}]:.5 r:.5 [{ch}]:.5 r:.5 [{ch}]:.5 r:.5 [{ch}]:.5',.65*v,.3,up=k); c.part(tu,b+i,f'{r}{o}:2 {r}{o}:2',.8*v,.4,up=k); c.part(timp,b+i,'D3>:1 r:1 A2:1 r:1',.8)
    M='D5>:1.5 A4:.5 D5:1 F5:1 | A5>:3 G5:.5 F5:.5 | F5>:1.5 D5:.5 F5:1 Bb5:1 | G5>:3 E5:1 | F5>:1.5 E5:.5 D5:1 A5:1 | Bb5>:2 A5:1 G5:1 | A5:1 E5:1 C#5:1 E5:1 | D5>:3 r:1'
    zorvane(c,0,1.,1.5); hit(c,crash,0,[0]); c.part(vls,0,GAL.format('D','F','Ab'),.8); c.part(vls,1,GAL.format('D','F','A'),.9); hit(c,snr,1,[2],.8); c.part(vcs,0,'D3:.5 D3:.5 D3:.5 D3:.5 D3:.5 D3:.5 D3:.5 D3:.5 D3:.5 D3:.5 D3:.5 D3:.5 D3:.5 D3:.5 D3:.5 D3:.5',1.,.4); swell(c,2,0,.7)
    drive(2); c.part(hn,2,M,1.1,-.4,up=-12); c.part(xy,5,'r:2 E6:.25 G6:.25 E6:.25 G6:.25 E6:.5 r:.5',.8,.5); c.part(pic,9,'r:2 D6:.25 F6:.25 A6:.25 F6:.25 D6:.5 r:.5',.5,.3)
    drive(10,0,1.05,True); hit(c,crash,10,[0]); c.part(tp,10,M,.95,-.2); c.part(vln,10,M,1.05,-.45,early=.02); c.part(vln,10,M,.6,-.3,up=12); c.part(hn,10,'A4:4 F4>:2 E4:2 D4:4 C4>:2 E4:2 D4:4 G4:4 E4:2 G4:2 F4:3 r:1',.8,-.4)
    # Look down. Do not look down
    for i in range(8):
        b=18+i; k=i; c.part(vlt,b,'[D4 F4 Ab4 B4]:4',.6+.05*i,up=k); c.part(vtr,b,'[D5 Ab5]:4',.5+.06*i,-.4,up=k); c.part(vcs,b,'D3>:.5 Ab3:.5 D3:.5 Ab3:.5 D3>:.5 Ab3:.5 F3:.5 B3:.5',1.,.4,up=k%6); c.part(tps,b,'r:3 [D4 Ab4 B4]>:.25 [D4 Ab4 B4]:.25 [D4 Ab4 B4]>:.5' if i%2 else 'r:4',1.,-.2,up=k); c.part(tbs,b,'[D3 Ab3]>:.5 r:1 [D3 Ab3]>:.5 r:2',.95,.3,up=k); hit(c,snl,b,[0,.5,1,1.5,2,2.5,3,3.5],.7,-.1); hit(c,bd,b,[0,1.5],.8); hit(c,brake,b,[2],.6,.5); c.part(cb,b,'D3:4',1.1,.45,up=(k%6)-12)
        c.part(xy,b,' '.join(f'{n}:.25' for n in ['D5','F5','Ab5','B5','D6','B5','Ab5','F5']*2),.45,.5,up=k)
    c.part(th,18,'D5:4 Eb5:4 E5:4 F5:4 F#5:4 G5:4 Ab5:4 A5:4',.9,up=12); swell(c,26,0)
    drive(26,3,1.1,True); hit(c,crash,26,[0]); hit(c,tam,26,[0],.6)
    for i,u,v,p in ((tp,3,1.,-.2),(vln,3,1.1,-.45),(vln,15,.6,-.3),(hn,-9,1.,-.4),(tb,-9,.7,.3)): c.part(i,26,M,v,p,up=u)
    c.part(pic,26,'A6:4 r:4 F6:4 r:4 A6:4 r:4 E6:4 D6:4',.35,.3,up=3); hit(c,crashm,30,[0],.8)
    for i in range(8):                                 # The bridge is out, and so is everyone else
        ch=['D4 F4 Ab4 B4','Eb4 F#4 A4 C5','E4 G4 Bb4 C#5','F4 Ab4 B4 D5','F#4 A4 C5 Eb5','G4 Bb4 C#5 E5','Ab4 B4 D5 F5','A4 C#5 E5 G5'][i]; b=34+i; v=.75+i*.06; n=ch.split(); c.part(vtr,b,f'[{ch}]:4',v,-.4,up=12); c.part(tps,b,f'[{ch}]>:.5 [{ch}]:.25 [{ch}]:.25 [{ch}]>:.5 r:.5 [{ch}]>:.5 [{ch}]:.25 [{ch}]:.25 [{ch}]>:1',v,-.2); c.part(tbs,b,f'[{ch}]>:1 r:1 [{ch}]>:1 r:1',v,.3,up=-12); c.part(hn,b,f'[{ch}]:4',v*.8,-.35,up=-12); c.part(roll,b,'A2:4',.4+i*.07); hit(c,snl,b,[0,.5,.75,1,1.5,1.75,2,2.5,2.75,3,3.5,3.75],.8,-.1); hit(c,bd,b,[0,2],.8); c.part(vcs,b,f'{n[0][:-1]}3>:.5 {n[0][:-1]}3:.5 {n[1][:-1]}3:.5 {n[1][:-1]}3:.5 {n[0][:-1]}3>:.5 {n[0][:-1]}3:.5 {n[2][:-1]}3:.5 {n[2][:-1]}3:.5',1.,.4)
    zorvane(c,42,.9,3.); c.part(vln,42,'A4:.25 Bb4:.25 B4:.25 C5:.25 C#5:.25 D5:.25 Eb5:.25 E5:.25 F5:.25 F#5:.25 G5:.25 G#5:.25 A5:.25 Bb5:.25 B5:.25 C6:.25 C#6>:3 r:1',1.05,-.4); c.part(roll,42,'A2:8',.9); hit(c,snr,43,[0],1.); swell(c,44,0,.9)
    return c

def the_store():                                       # Shopping music. It has been playing since before the shop
    c=Cue(112,28); CH=['A3 C4 E4','A3 C4 F4','G#3 B3 E4','A3 C4 E4','A3 D4 F4','G3 C4 E4','F3 A3 D#4','G#3 B3 E4']; LO=['A2 E3','F3 C3','E3 B2','A2 E3','D3 A2','C3 G2','B2 F3','E3 B2']
    T='E5:1.5 F5:.5 E5:1 C5:1 | A5>:3 G#5:.5 A5:.5 | B5:1.5 A5:.5 G#5:1 E5:1 | C5>:4 | F5:1.5 G5:.5 F5:1 D5:1 | E5>:3 D5:.5 E5:.5 | D#5:1 F5:1 A5:1 B5:1 | G#5>:4'
    def stroll(b,n,v=1.,band=False):
        for i in range(n):
            a,d=LO[i%8].split(); ch=CH[i%8]; c.part(cbp,b+i,f'{a}:1 r:1 {d}:1 r:1',1.15*v,.45); c.part(vpz,b+i,f'r:1 [{ch}]:.5 r:1.5 [{ch}]:.5 r:.5',.85*v,-.3); hit(c,wood,b+i,[0,1.5,2,3.5],.5*v,.5); hit(c,snl,b+i,[1,3],.45*v,-.15)
            if band: c.part(hn,b+i,f'[{ch}]:4',.6*v,-.4); c.part(tu,b+i,f'{a}:.7 r:1.3 {d}:.7 r:1.3',.85*v,.4); hit(c,bd,b+i,[0,2],.6*v)
    c.part(gl,0,'E6:1 C6:1 D6:1 G5:1 | G5:1 D6:1 E6:1 C6:1',1.4,.4); c.part(harp,0,'A3:.5 E4:.5 A4:.5 C5:.5 E5:.5 C5:.5 A4:.5 E4:.5 E3:.5 B3:.5 E4:.5 G#4:.5 B4:.5 G#4:.5 E4:.5 B3:.5',.8,.4); hit(c,tam,1,[3],.35)
    stroll(2,8,.9); c.part(cl,2,T,1.05,-.2); c.part(gl,2,T,.55,.4,up=12); c.part(vlt,4,'[E4 G#4]:4 r:12 [A3 D#4 F4]:4 [G#3 E4]:4',.5,-.1)
    # Something behind you has stopped as well
    for b,k in ((10,0),(12,1),(14,2)): c.part(xy,b,'E6:.25 r:.25 F6:.25 r:.25 E6:.25 r:2.75',1.1,.6,up=k); c.part(vtr,b+1,'[E5 F5 B5]:3 r:1',.75+.1*k,-.4,up=k); c.part(vcp,b,'E3:.5 r:1 E3:.5 r:2',1.1,.4,up=k); c.part(bns,b+1,'r:3 F3:.5 E3:.5',1.1,.2,up=k); hit(c,wood,b,[0,.5,1],.8,.6); hit(c,tam,b,[0],.3)
    c.part(th,10,'B5:8 C6:8 C#6:6 r:2',.7); c.part(tps,15,'r:3 [E4 G#4 C5 D#5]>:.5 r:.5',1.2,-.2); hit(c,crashm,15,[3],.9); c.part(tbs,15,'r:3 [E3 A#3]>:.5 r:.5',1.2,.3)
    stroll(16,8,1.05,True); c.part(vln,16,T,1.1,-.45,early=.03); c.part(cl,16,T,.6,.2,up=-12); c.part(steam,16,T,.25,.3,up=12); c.part(fl,19,'r:1 E6:.25 D6:.25 C6:.25 B5:.25 A5:2',.6,.3); hit(c,crashm,16,[0],.6); c.part(mute,17,'r:3 E5:.33 F5:.33 E5:.34',.8,-.2); c.part(mute,21,'r:3 G5:.33 A5:.33 G5:.34',.8,-.2)
    for i in range(4): ch=['A4 C5 D#5 F#5','A#4 C#5 E5 G5','B4 D5 F5 G#5','C5 D#5 F#5 A5'][i]; b=24+i; v=.6+i*.12; c.part(vtr,b,f'[{ch}]:4',v,-.4); c.part(vcp,b,'A2:1 D#3:1 A2:1 D#3:1',1.1,.4,up=i); c.part(xy,b,' '.join(f'{x}:.25' for x in ch.split()*4),.5+.1*i,.5,up=12); c.part(roll,b,'E3:4',.3+i*.14); hit(c,wood,b,[0,.5,1,1.5,2,2.5,3,3.5],.4+.1*i,.5)
    c.part(th,24,'F#5:4 G5:4 G#5:4 A5:3 r:1',.6,up=12); swell(c,28,0,.6); return c

def fur_vault():                                       # Four thousand years of stock, and all of it breathing
    c=Cue(100,25); M='E4>:1.5 F4:.25 E4:.25 G#4:1 F4:1 | E4:.5 F4:.5 D4:.5 C#4:.5 E4>:2 | A4>:1.5 Bb4:.25 A4:.25 C#5:1 Bb4:1 | A4:.5 G#4:.5 F4:.5 D4:.5 E4>:2 | E5>:1.5 F5:.25 E5:.25 D5:1 C#5:1 | Bb4:.5 C#5:.5 Bb4:.5 A4:.5 G#4>:2 | F4:.5 G#4:.5 A4:.5 Bb4:.5 A4:.5 G#4:.5 F4:.5 D4:.5 | E4>:3 r:1'
    def caravan(b,n,v=1.,big=False):
        for i in range(n):
            c.part(vcs,b+i,'E3>:.5 r:.5 E3:.25 E3:.25 B3:.5 E3>:.5 r:.5 F3:.5 E3:.5',1.1*v,.4); c.part(cbs,b+i,'E3>:1 r:1 E3>:1 r:.5 F3:.5',1.2*v,.45,up=-12); c.part(timp,b+i,'E3>:.5 r:.5 E3:.25 E3:.25 r:.5 E3>:.5 r:.5 B2:.5 r:.5',.9*v); hit(c,bd,b+i,[0,2],.8*v); hit(c,snl,b+i,[.5,1,1.25,2.5,3,3.5],.5*v,-.15)
            if big: c.part(tb,b+i,'[E3 B3]:4' if i%4!=3 else '[F3 C4]:2 [E3 B3]:2',.8*v,.3); hit(c,crashm if i%2==0 else wood,b+i,[0],.6*v)
    hit(c,tam,0,[0],1.); c.part(tbs,0,'[E3 B3 E4]>:3 [F3 C4 F4]>:1 [E3 B3 E4]>:4',1.2,.3); c.part(roll,0,'E3:8',.7); c.gliss(harp,1,0,'E3','E6',3,{4,5,8,9,11,1,2})
    caravan(2,8,.9); c.part(ob,2,M,1.2,.2); c.part(cl,2,M,.7,-.3,up=-12); c.part(harp,2,' '.join(['E4:.5 B4:.5 E5:.5 B4:.5']*8),.45,.4)
    caravan(10,8,1.1,True); hit(c,crash,10,[0]); [c.part(i,10,M,v,p,up=u) for i,u,v,p in ((hn,0,1.2,-.4),(vln,12,1.1,-.45),(tp,0,.9,-.2),(pic,24,.35,.3))]; c.part(vtr,10,'[E5 G#5]:16 [D5 F5]:8 [E5 G#5]:8',.5,-.4)
    for i in range(6): b=18+i; c.part(vlt,b,'[E4 F4 B4]:4',.55+.07*i,-.1,up=i); c.part(vcp,b,'E2:1 r:.5 F2:.5 E2:1 r:1',1.2,.4,up=i); c.part(xy,b,'r:1 E6:.25 F6:.25 E6:.25 r:1.25 F6:.25 E6:.25 r:.5',.9,.6 if i%2 else -.6,up=i); hit(c,wood,b,[0,.75,1.5,2,2.75,3.5],.6,.5); hit(c,tam,b,[0],.25+.08*i)
    c.part(th,18,'B5:4 C6:4 C#6:4 D6:4 D#6:4 E6:4',.85); c.part(tps,24,'[E4 G#4 B4]>:.5 r:.5 [F4 A4 C5]>:.5 r:.5 [E4 G#4 B4]>:2',1.1,-.2); c.part(tbs,24,'[E3 B3]>:.5 r:.5 [F3 C4]>:.5 r:.5 [E3 B3]>:2',1.2,.3); c.part(roll,24,'E3:4',.9); swell(c,25,0,.9); return c

def floor_manager():                                   # A habanera for a man who has not sat down since the Middle Kingdom
    c=Cue(144,36); H='E3>:.75 E3:.25 B3:.5 G#3:.5 E3>:.75 E3:.25 B3:.5 G#3:.5'; K=[0]*4+[0]*8+[5]*4+[3]*4+[0]*8+[0,1,2,3,4,5,6,7]
    T='E5>:1.5 F5:.5 E5:.5 D5:.5 C5:1 | B4:.5 C5:.5 D5:.5 B4:.5 G#4>:2 | A4>:1.5 B4:.5 C5:.5 D5:.5 E5:1 | F5>:1 E5:.5 D5:.5 E5>:2 | A5>:1.5 B5:.5 A5:.5 G5:.5 F5:1 | E5:.5 F5:.5 G5:.5 E5:.5 C5>:2 | B4:.5 C5:.5 D#5:.5 F5:.5 A5:.5 F5:.5 D#5:.5 B4:.5 | E5>:1 r:1 E5>:1 r:1'
    for b in range(2,36):
        k=K[b]; k=k-12 if k>6 else k; v=.85 if b<12 else 1.05; c.part(vcs,b,H,1.05*v,.4,up=k); c.part(cbs,b,'E3>:1.5 B2:.5 E3>:1.5 B2:.5',1.2*v,.45,up=k-12); c.part(tu,b,'E3>:.7 r:.8 B2:.5 E3>:.7 r:.8 B2:.5',1.05*v,.4,up=k-12); hit(c,bd,b,[0,1.5,2,3.5],.95*v); hit(c,snl,b,[.75,1,1.5,2.75,3,3.5] if b%4!=3 else [0,.5,.75,1,1.5,1.75,2,2.25,2.5,2.75,3,3.25,3.5,3.75],.75*v,-.15); hit(c,wood,b,[0,.75,1.5,2,2.75,3.5],.5,.5); c.part(vpz,b,'r:.5 [G#4 B4]:.5 r:.5 [G#4 B4]:.5 r:.5 [G#4 B4]:.5 r:.5 [G#4 B4]:.5',.7*v,-.3,up=k)
    hit(c,tam,0,[0]); hit(c,crash,0,[0]); c.part(gl,0,'B5>:.5 r:.5 B5>:.5 r:2.5',1.8,.4); c.part(tbs,0,'[E3 A#3 E4]>:2 [F3 B3 F4]>:2 [E3 A#3 E4]>:3 r:1',1.3,.3); c.part(org,0,'[E3 G#3 B3 F4]:8',.7); c.part(roll,0,'E3:8',.8)
    c.part(bn,4,T,1.2,.2,up=-12); c.part(ob,4,T,1.,-.2); hit(c,crashm,4,[0])
    S='E5>:.5 r:.5 E5:.25 F5:.25 E5:.5 D5>:1 C5:1 | D5>:.5 r:.5 D5:.25 E5:.25 D5:.5 C5>:1 B4:1 | C5:.5 D5:.5 E5:.5 F5:.5 E5:.5 D5:.5 C5:.5 B4:.5 | A4>:1 B4:1 G#4>:2'; c.part(tp,12,S,1.05,-.2,up=5); c.part(tb,12,S,.9,.3,up=-7); c.part(hn,16,S,1.1,-.4,up=3); c.part(vln,16,S,1.,-.45,up=15); c.part(gl,15,'r:2 B5>:.5 r:.5 B5>:.5 r:.5',1.6,.4)
    swell(c,20,0); hit(c,crash,20,[0]); [c.part(i,20,T,v,p,up=u) for i,u,v,p in ((vln,12,1.15,-.45),(tp,0,1.,-.2),(hn,-12,1.1,-.4),(tb,-12,.9,.3),(xy,12,.5,.5),(pic,24,.3,.3))]; c.part(vtr,20,'[E5 G#5]:8 [E5 A5]:8 [F5 A5]:4 [E5 G5]:4 [D#5 A5]:4 [E5 G#5]:4',.5,-.4); c.part(th,20,'B5:8 C6:8 A5:8 B5:8',.45)
    for i in range(8): ch=['E4 G4 A#4 C#5','F4 G#4 B4 D5','F#4 A4 C5 D#5','G4 A#4 C#5 E5','G#4 B4 D5 F5','A4 C5 D#5 F#5','A#4 C#5 E5 G5','B4 D5 F5 G#5'][i]; b=28+i; v=.7+i*.07; c.part(vtr,b,f'[{ch}]:4',v,-.4,up=12); c.part(tps,b,f'[{ch}]>:.75 [{ch}]:.25 [{ch}]:.5 r:.5 [{ch}]>:.75 [{ch}]:.25 [{ch}]:.5 r:.5',v,-.2); c.part(tbs,b,f'[{ch}]>:1.5 r:.5 [{ch}]>:1.5 r:.5',v,.3,up=-12); c.part(roll,b,'E3:4',.3+i*.08); c.part(hn,b,f'[{ch}]:4',v*.8,-.35,up=-12); c.part(th,b,f'{ch.split()[-1]}:4',.7,up=12)
    hit(c,crashm,28,[0]); hit(c,crashm,32,[0]); swell(c,36,0); return c

def the_moon():                                        # Very little gravity, a good deal of theremin
    c=Cue(120,30); CH=['D4 F#4 A4 E5','E4 G#4 B4 D5','G4 B4 D5 F#5','F4 A4 C5 E5']; LO=['D2','E2','G2','F2']
    M='A4:1.5 D5:.5 E5>:2 | F#5:1 E5:.5 D5:.5 G#5>:2 | F#5:1.5 E5:.5 D5:1 B4:1 | C5:1 E5:1 A5>:2 | D6>:2 C#6:.5 B5:.5 A5:1 | G#5:1.5 F#5:.5 E5:1 B4:1 | D5:1.5 E5:.5 F#5:1 B5:1 | A5>:3 r:1'
    def drift(b,n,v=1.,band=False):
        for i in range(n):
            ch=CH[i%4]; a=ch.split(); c.part(harp,b+i,' '.join(f'{x}:.5' for x in a+a[::-1]),.75*v,.4,up=0); c.part(cbp,b+i,f'{LO[i%4]}:1.5 {LO[i%4]}:.5 {LO[i%4]}:2',1.2*v,.45,up=12); c.part(vtr,b+i,f'[{ch}]:4',.45*v,-.4); hit(c,wood,b+i,[0,1.5,3],.5*v,.5); hit(c,tam,b+i,[0],.12) if i%4==0 else None
            if band: hit(c,snl,b+i,[1,2.5,3],.5*v,-.15); hit(c,bd,b+i,[0,1.5,2],.7*v); c.part(hn,b+i,f'[{ch}]:4',.65*v,-.35,up=-12); c.part(tu,b+i,f'{LO[i%4]}:1.2 r:.3 {LO[i%4]}:.5 {LO[i%4]}:1.5 r:.5',.9*v,.4)
    c.part(gl,0,'E6:.5 r:.5 B6:.5 r:.5 F#6:.5 r:1.5 | r:1 A6:.5 r:.5 E6:.5 r:.5 D6:.5 r:.5',1.5,.4); c.part(vtr,0,'[D5 E5 A5]:8',.5,-.4); c.gliss(harp,1,2,'D4','D7',2,{0,2,4,6,7,9,11}); hit(c,tam,0,[0],.5)
    drift(2,8,.85); c.part(th,2,M,.95); c.part(fl,2,M,.35,.3,up=12); c.part(xy,5,'r:2 A6:.25 E6:.25 C6:.25 A5:.25 r:1',.7,.6); c.part(xy,9,'r:3 A5:.25 C6:.25 E6:.25 A6:.25',.7,.6)
    # Something with a moustache is marching about
    P='D4>:.5 r:.25 D4:.25 F#4:.5 A4:.5 D5>:1 r:1'
    for i in range(6): b=10+i; k=[0,2,0,2,5,3][i]; c.part(tp,b,P,.95,-.2,up=k); c.part(tb,b,'D3>:.5 r:.5 A3:.5 r:.5 D3>:.5 r:.5 A3:.5 r:.5',1.,.3,up=k); c.part(tu,b,'D2>:.5 r:.5 A2:.5 r:.5 D2>:.5 r:.5 A2:.5 r:.5',1.,.4,up=k+12); hit(c,snl,b,[0,.75,1,1.5,2,2.75,3,3.25,3.5,3.75],.8,-.15); hit(c,bd,b,[0,1,2,3],.7); c.part(pic,b,'r:2 A5:.25 B5:.25 A5:.25 F#5:.25 D5>:1',.55,.3,up=k)
    c.part(th,14,'D6:4 Eb6:4',.8); c.part(bns,15,'r:2 A2>:.5 Ab2>:.5 G2>:1',1.2,.2); swell(c,16,0,.8)
    hit(c,crash,16,[0]); drift(16,8,1.05,True); [c.part(i,16,M,v,p_,up=u) for i,u,v,p_ in ((vln,12,1.1,-.45),(th,0,.75,0),(hn,0,.9,-.4),(gl,12,.5,.4))]
    for i in range(6): b=24+i; c.part(vlt,b,'[D4 E4 G#4 A#4]:4',.6+.08*i,-.1,up=i); c.part(vcp,b,'D2:.5 r:.5 D2:.5 D2:.5 r:.5 D2:.5 r:1',1.1,.4,up=i+12); c.part(xy,b,'E6:.25 D6:.25 G#5:.25 r:.25 E6:.25 D6:.25 G#5:.25 r:2.25',.8,.6 if i%2 else -.6,up=i); hit(c,wood,b,[0,.5,1.25,2,2.5,3.25],.6,.5); c.part(roll,b,'E3:4',.25+.1*i)
    c.part(th,24,'G#5:4 A5:4 Bb5:4 B5:4 C6:4 C#6:3 r:1',.9); c.part(tbs,28,'[D3 G#3]>:4 [Eb3 A3]>:4',1.1,.3); swell(c,30,0,.8); return c

def silk_works():                                      # A tarantella, as danced by the tarantula
    c=Cue(180,60,3); CH=['A3 C4 E4']*2+['D4 F4 A4']+['A3 C4 E4']+['E4 G#4 B4']*2+['A3 C4 E4']*2; LO=['A2','A2','D3','A2','E2','E2','A2','A2']
    T='E5>:1 F5:.5 E5:.5 D#5:.5 E5:.5 | C6>:1 B5:.5 A5:.5 G#5:.5 A5:.5 | F5>:1 G5:.5 F5:.5 E5:.5 D5:.5 | E5>:2 A4:1 | B4>:1 C5:.5 D5:.5 E5:.5 F5:.5 | G#5>:1 F5:.5 E5:.5 D5:.5 B4:.5 | C5:.5 D5:.5 E5:.5 F5:.5 G#5:.5 B5:.5 | A5>:2 r:1'
    def reel(b,n,v=1.,k=0,big=False):
        for i in range(n):
            q=i%8; c.part(cbp,b+i,f'{LO[q]}:1 r:2',1.2*v,.45,up=k); c.part(vpz,b+i,f'r:1 [{CH[q]}]:.5 r:.5 [{CH[q]}]:.5 r:.5',.9*v,-.3,up=k); hit(c,wood,b+i,[0,1,1.5,2,2.5],.45*v,.5); hit(c,snl,b+i,[0,1,2,2.5] if big else [1,2],.55*v,-.15)
            if big: hit(c,bd,b+i,[0],.9*v); c.part(tu,b+i,f'{LO[q]}:.8 r:2.2',.9*v,.4,up=k); c.part(hn,b+i,f'r:1 [{CH[q]}]:.5 r:.5 [{CH[q]}]:.5 r:.5',.75*v,-.35,up=k)
    c.part(vcp,0,'A2:.5 r:1 A2:.5 r:1 | A2:.5 r:1 E2:.5 r:1 | A2:.5 r:1 A2:.5 r:1 | A2:.5 r:1 E2:.5 r:1',1.3,.4,up=12); c.part(xy,1,'r:1 E6:.25 F6:.25 E6:.25 D#6:.25 E6:1 | r:3 | r:1 A5:.25 C6:.25 E6:.25 G#6:.25 A6:1',.9,.6); hit(c,wood,0,[0,1.5],.8)
    reel(4,16,.85); c.part(cl,4,T,1.1,-.2); c.part(gl,12,T,.7,.4,up=0); c.part(cl,12,T,.8,-.2); c.part(bn,12,T,.7,.2,up=-24)
    for i in range(12): b=20+i; k=i//4; c.part(vtr,b,'[A4 D#5 E5]:3',.7+.03*i,-.4,up=k); c.part(vcp,b,'A2:.5 A2:.5 r:.5 A2:.5 D#3:.5 E3:.5',1.1,.4,up=k); c.part(harp,b,'A5:.5 G#5:.5 E5:.5 D#5:.5 C5:.5 A4:.5' if i%2 else 'A4:.5 C5:.5 D#5:.5 E5:.5 G#5:.5 A5:.5',.8,.4,up=k); hit(c,wood,b,[0,.5,1.5,2,2.5],.6,.5)
    c.part(th,20,'E5:6 F5:6 F#5:6 G5:6 G#5:6 A5:4 r:2',.85,up=12); c.part(ob,24,'r:1 E5:.5 F5:.5 D#5:1 | E5>:3 | r:1 F5:.5 F#5:.5 E5:1 | F5>:3',1.,.2)
    c.part(tps,31,'[E4 G#4 B4 D5]>:.5 r:.5 [E4 G#4 B4 D5]>:.5 r:1.5',1.1,-.2); hit(c,crashm,31,[0]); swell(c,32,0,.8)
    reel(32,16,1.05,0,True); [c.part(i,32,T+' | '+T,v,p_,up=u) for i,u,v,p_ in ((vln,12,1.1,-.45),(tp,0,.85,-.2),(xy,12,.6,.5))]; c.part(tb,40,'A3>:3 C4>:3 D4>:3 C4>:3 B3>:3 G#3>:3 E3>:3 A3>:2 r:1',1.,.3); hit(c,crash,32,[0]); hit(c,crashm,40,[0])
    for i in range(12): b=48+i; c.part(vlt,b,'[E4 G#4 B4 F5]:3',.6+.05*i,-.1,up=i//2); c.part(vcs,b,'E3>:.5 F3:.5 E3:.5 D#3:.5 E3:.5 B2:.5',1.,.4,up=i//2); c.part(roll,b,'E3:3',.2+.06*i); hit(c,snl,b,[0,.5,1,1.5,2,2.5],.35+.05*i,-.15); hit(c,bd,b,[0],.8)
    c.part(th,48,'B5:6 C6:6 C#6:6 D6:6 D#6:6 E6:5 r:1',.8); c.part(tbs,56,'[E3 B3]>:3 [F3 C4]>:3 [E3 B3]>:3 [D#3 A3]>:3',1.1,.3); swell(c,60,0,.9); return c

def queen_selenia():                                   # May she have this waltz. It was not a question
    c=Cue(198,66,3); CH=['Bb3 D4 G4','Bb3 D4 G4','C4 Eb4 G4','C4 Eb4 A4','A3 C4 F#4','A3 C4 D4','Bb3 D4 G4','Bb3 D4 G4','Eb4 G4 Bb4','Eb4 G4 Bb4','D4 F4 Bb4','D4 F4 Bb4','C4 Eb4 A4','C4 Eb4 F#4','A3 C4 F#4','D4 F#4 C5']; LO=['G2','D2','C3','G2','D3','A2','G2','D2','Eb3','Bb2','Bb2','F2','C3','A2','D3','D2']
    T='D5>:3 G5>:2 A5:1 Bb5>:3 A5:1 G5:1 Eb5:1 F#5>:3 A5:1 G5:1 F#5:1 G5>:3 D5:2 r:1 Eb5>:3 Bb5>:2 C6:1 D6>:3 Bb5:1 A5:1 F5:1 Eb5:1 G5:1 C6:1 Bb5>:2 A5:1 F#5:1 G5:1 A5:1 D5>:2 r:1'
    def waltz(b,n,v=1.,k=0,big=False):
        for i in range(n):
            q=i%16; ch=CH[q]; c.part(cbs,b+i,f'{LO[q]}>:1 r:2',1.25*v,.45,up=k); c.part(vlt,b+i,f'r:1 [{ch}]:.7 r:.3 [{ch}]:.7 r:.3',.85*v,-.1,up=k); c.part(tu,b+i,f'{LO[q]}>:.9 r:2.1',1.05*v,.4,up=k); hit(c,bd,b+i,[0],.95*v); hit(c,snl,b+i,[1,2],.6*v,-.15)
            if big: c.part(hn,b+i,f'r:1 [{ch}]:.7 r:.3 [{ch}]:.7 r:.3',.95*v,-.35,up=k); hit(c,crashm,b+i,[0],.5*v) if i%4==0 else None; c.part(vcs,b+i,f'{LO[q]}>:1 r:2',1.1*v,.4,up=k+12)
    hit(c,tam,0,[0]); hit(c,crash,0,[0]); c.part(tbs,0,'[G3 Bb3 C#4]>:3 [F#3 A3 C4]>:3 [G3 Bb3 C#4]>:5 r:1',1.3,.3); c.part(org,0,'[G3 Bb3 C#4 E4]:12',.7); c.part(roll,0,'E3:12',.8); c.gliss(harp,3,0,'D4','G6',3,{0,2,3,5,6,7,9,10})
    waltz(4,16,.95); c.part(vln,4,T,1.1,-.45); c.part(cl,4,T,.6,.2,up=-12); c.part(fl,8,'r:1 D6:.5 Eb6:.5 D6:1 | r:6 | r:1 F6:.5 D6:.5 Bb5:1',.6,.3)
    # The knitting
    for i in range(12): b=20+i; k=[0,0,1,1,2,2,3,3,4,4,5,5][i]; c.part(xy,b,'G5:.5 Bb5:.5 C#6:.5 E6:.5 C#6:.5 Bb5:.5',.8,.5 if i%2 else -.5,up=k); c.part(vcp,b,'G2:1 C#3:.5 r:.5 G2:.5 r:.5',1.2,.4,up=k+12); c.part(vtr,b,'[G4 Bb4 C#5 E5]:3',.6+.04*i,-.4,up=k); hit(c,wood,b,[0,.5,1,2,2.5],.6,.5); hit(c,bd,b,[0],.7); c.part(tb,b,'[G3 C#4]>:.7 r:2.3',.9,.3,up=k)
    c.part(th,20,'C#6:6 D6:6 D#6:6 E6:6 F6:6 F#6:5 r:1',.75); swell(c,32,0)
    hit(c,crash,32,[0]); waltz(32,16,1.1,0,True); [c.part(i,32,T,v,p_,up=u) for i,u,v,p_ in ((vln,12,1.15,-.45),(tp,0,1.05,-.2),(hn,-12,1.,-.4),(gl,12,.6,.4),(pic,12,.3,.3))]; c.part(th,32,'D6:6 G6:6 F#6:6 G6:6 Bb6:6 D7:6 C7:6 A6:5 r:1',.4)
    waltz(48,8,1.15,3,True); c.part(tp,48,' '.join(T.split()[:15]),1.1,-.2,up=3); c.part(tb,48,' '.join(T.split()[:15]),1.,.3,up=-9); c.part(vln,48,' '.join(T.split()[:15]),1.1,-.45,up=15); c.part(steam,48,' '.join(T.split()[:15]),.35,.2,up=15)
    for i in range(10): b=56+i; ch=['F#4 A4 C5 Eb5','G4 Bb4 C#5 E5','G#4 B4 D5 F5','A4 C5 Eb5 F#5','Bb4 C#5 E5 G5'][i//2]; v=.7+i*.05; c.part(vtr,b,f'[{ch}]:3',v,-.4,up=12); c.part(tps,b,f'[{ch}]>:.7 r:.3 [{ch}]:.4 [{ch}]:.4 [{ch}]>:.7 r:.5',v,-.2); c.part(tbs,b,f'[{ch}]>:2.5 r:.5',v,.3,up=-12); c.part(roll,b,'E3:3',.3+i*.07); hit(c,bd,b,[0,1.5],.9); hit(c,snl,b,[0,.5,1,1.5,2,2.5],.4+.05*i,-.15)
    c.part(th,56,'Eb6:6 E6:6 F6:6 F#6:6 G6:5 r:1',.8); hit(c,crashm,56,[0]); hit(c,crashm,62,[0]); swell(c,66,0); return c

def polar_station():                                   # Sleigh bells, a long way off, and nobody on the sleigh
    c=Cue(104,26); CH=['A3 C4 E4','A3 C4 F4','G3 B3 E4','G#3 B3 E4','A3 D4 F4','A3 C4 E4','F3 A3 D#4','G#3 B3 E4']; LO=['A2','F2','E2','E2','D2','A2','F2','E2']
    T='A4>:3 E5:.5 D5:.5 | C5>:2 A4:2 | B4:1 E5:1 G5>:1.5 F#5:.5 | E5>:4 | F5>:1.5 E5:.5 D5:1 A5:1 | E5>:2 C5:1 A4:1 | D#5:1.5 C5:.5 A4:1 F4:1 | G#4>:3 r:1'
    def trek(b,n,v=1.,big=False):
        for i in range(n):
            q=i%8; ch=CH[q]; c.part(cbp,b+i,f'{LO[q]}:1.5 {LO[q]}:.5 {LO[q]}:2',1.15*v,.45,up=12); hit(c,tam,b+i,[0,1,2,3],.09); c.part(gl,b+i,' '.join(f'{x}:.5' for x in (ch.split()*3)[:8]),.42*v,.5,up=24); c.part(vtr,b+i,f'[{ch}]:4',.42*v,-.4); hit(c,wood,b+i,[0,.75,1.5,2,2.75,3.5],.4*v,.5); hit(c,snl,b+i,[1,3],.3*v,-.15)
            if big: c.part(hn,b+i,f'[{ch}]:4',.75*v,-.35); c.part(tu,b+i,f'{LO[q]}:1.4 r:.1 {LO[q]}:.5 {LO[q]}:1.6 r:.4',.95*v,.4,up=0); hit(c,bd,b+i,[0,1.5,2],.75*v); c.part(vcs,b+i,f'{LO[q]}:.5 {LO[q]}:.5 {LO[q]}:.5 {LO[q]}:.5 {LO[q]}:.5 {LO[q]}:.5 {LO[q]}:.5 {LO[q]}:.5',.8*v,.4,up=12)
    c.part(th,0,'E6:4 F6:2 E6:2',.6); c.part(vtr,0,'[A4 B4 E5]:8',.45,-.4); c.part(cbs,0,'A2:8',.8,.45); c.part(gl,0,'E6:.5 r:1 B5:.5 r:2 | A5:.5 r:1 E6:.5 r:2',1.2,.4)
    trek(2,8,.85); c.part(ob,2,T,1.05,-.2); c.part(cl,2,T,.5,.25,up=-12); c.part(xy,5,'r:2 E6:.25 G#6:.25 B6:.25 E7:.25 r:1',.6,.6)
    for i in range(6): b=10+i; k=i//2; c.part(vcp,b,'A2:.5 r:.5 A2:.25 A2:.25 C3:.5 D#3>:.5 r:.5 A2:.5 r:.5',1.2,.4,up=k*2); c.part(tbs,b,'r:2 [A3 D#4]>:.5 r:1.5' if i%2 else '[A3 E4]>:1.5 r:2.5',.95,.3,up=k*2); c.part(vtr,b,'[A4 C5 D#5]:4',.6+.05*i,-.4,up=k*2); hit(c,bd,b,[0,1,2,3],.6); hit(c,snl,b,[0,.5,.75,1.5,2,2.5,2.75,3.5],.5+.04*i,-.15); c.part(pic,b,'r:1 A5:.25 C6:.25 D#6:.25 F#6:.25 A6>:1 r:1',.5,.3,up=k*2)
    c.part(th,10,'A5:8 B5:8 C#6:6 r:2',.75); swell(c,16,0,.8); hit(c,crash,16,[0])
    trek(16,8,1.05,True); [c.part(i,16,T,v,p_,up=u) for i,u,v,p_ in ((vln,12,1.1,-.45),(hn,0,1.,-.4),(tp,0,.6,-.2),(th,12,.4,0))]; c.part(fl,17,'r:2 A5:.25 C6:.25 E6:.25 A6:.25 r:1',.6,.3); c.part(fl,21,'r:2 E6:.25 C6:.25 A5:.25 E5:.25 r:1',.6,.3)
    c.part(vtr,24,'[G#4 B4 D5 F5]:8',.8,-.4); c.part(roll,24,'E3:8',.6); c.part(tbs,24,'[E3 B3]>:4 [F3 C4]>:4',1.,.3); c.part(th,24,'B5:4 G#5:3 r:1',.7); swell(c,26,0,.7); return c

def the_greenhouse():                                  # Everything in here is listening, and most of it is in leaf
    c=Cue(132,44,3); CH=['G3 B3 E4','G3 C4 E4','F#3 A3 D#4','G3 B3 E4','A3 C4 F#4','G3 A#3 E4','F#3 A3 D#4','G3 B3 E4']; LO=['E2','C3','B2','E2','A2','A#2','B2','E2']
    T='B4:1.5 C5:.5 B4:1 | G4>:2 E4:1 | F#4:1 A4:.5 G4:.5 F#4:1 | E4>:3 | C5:1.5 D#5:.5 E5:1 | C#5>:2 A#4:1 | B4:.5 A4:.5 F#4:.5 D#4:.5 F#4:1 | E4>:2 r:1'
    def creep(b,n,v=1.,k=0,big=False):
        for i in range(n):
            q=i%8; c.part(cbp,b+i,f'{LO[q]}:1 r:2',1.2*v,.45,up=k+12); c.part(vpz,b+i,f'r:1 [{CH[q]}]:.5 r:.5 [{CH[q]}]:.5 r:.5',.85*v,-.3,up=k); hit(c,wood,b+i,[0,1.5,2.5],.4*v,.5)
            if big: c.part(hn,b+i,f'[{CH[q]}]:3',.65*v,-.35,up=k); hit(c,bd,b+i,[0],.7*v); hit(c,snl,b+i,[1,2,2.5],.45*v,-.15); c.part(tu,b+i,f'{LO[q]}:.9 r:2.1',.9*v,.4,up=k)
    c.part(harp,0,'E4:.5 G4:.5 B4:.5 E5:.5 G5:.5 B5:.5 | C4:.5 E4:.5 G4:.5 C5:.5 E5:.5 G5:.5 | F#4:.5 A4:.5 D#5:.5 F#5:.5 A5:.5 D#6:.5 | E4:.5 B4:.5 E5:.5 G5:.5 B5:.5 E6:.5',.75,.4); c.part(bns,1,'r:2 E3:.25 F3:.25 E3:.5 | r:3 | r:1 B2:.5 C3:.5 B2:1',1.,.2)
    creep(4,8,.85); c.part(bn,4,T,1.2,.2); c.part(cl,8,'r:2 E5:.25 F5:.25 E5:.5',.6,-.2); creep(12,8,.95); c.part(cl,12,T,1.,-.2,up=12); c.part(bn,12,T,.6,.2); c.part(gl,12,T,.6,.4,up=24)
    # Growing
    for i in range(8): b=20+i; c.part(vlt,b,'[E4 G4 A#4 C#5]:3',.55+.05*i,-.1,up=i); c.part(cl,b,'E4:.25 F4:.25 G4:.25 A#4:.25 C#5:.25 E5:.25 C#5:.25 A#4:.25 G4:.25 F4:.25 E4:.5',.7,.3 if i%2 else -.3,up=i); c.part(vcp,b,'E2:1 A#2:.5 r:.5 E2:.5 r:.5',1.1,.4,up=i+12); hit(c,wood,b,[0,.5,1,1.5,2,2.5],.3+.04*i,.5); c.part(roll,b,'E3:3',.15+.07*i)
    c.part(th,20,'A#5:6 B5:6 C#6:6 D6:5 r:1',.8); swell(c,28,0); hit(c,crash,28,[0]); hit(c,tam,28,[0],.6)
    creep(28,8,1.1,0,True); [c.part(i,28,T,v,p_,up=u) for i,u,v,p_ in ((vln,12,1.1,-.45),(vcs,0,1.,.4),(ob,12,.7,.2),(th,12,.4,0))]
    creep(36,6,1.,0,True); c.part(tbs,36,'[E3 B3]>:3 [E3 C4]>:3 [D#3 B3]>:3 [E3 B3]>:3 [F#3 C4]>:3 [G3 C#4]>:3',1.,.3); c.part(fl,36,'r:1 E6:.25 D#6:.25 E6:.25 B5:.25 G5:1 | r:3 | r:1 F#6:.25 E6:.25 D#6:.25 C6:.25 A5:1 | r:3 | r:1 G6:.25 F#6:.25 E6:.25 C6:.25 A5:1 | r:3',.6,.3); c.part(vtr,42,'[F#4 A4 D#5 F#5]:6',.9,-.4); c.part(roll,42,'E3:6',.6); swell(c,44,0,.7); return c

def the_understudy():                                  # One tune. Whatever plays it is copied a bar later by something that has nearly got it
    c=Cue(144,36); CH=['D4 F4 A4','D4 F4 A4','G3 A#3 D4','A3 C#4 E4']; LO=['D3','D3','G2','A2']
    T=['D5>:.5 r:.5 A4:.5 D5:.5 F5>:1 E5:.5 D5:.5','C#5>:.5 r:.5 E5:.5 G5:.5 F5>:1 D5:1','G5>:.5 r:.5 F5:.5 D5:.5 A#4>:1 D5:.5 G5:.5','F5:.5 E5:.5 D5:.5 C#5:.5 E5>:1 A4:1']
    def march(b,n,v=1.,k=0,big=True):
        for i in range(n):
            q=i%4; lo=LO[q]; c.part(cbs,b+i,f'{lo}>:.5 r:.5 {lo}:.5 r:.5 {lo}>:.5 r:.5 {lo}:.5 r:.5',1.15*v,.45,up=k); c.part(vlt,b+i,f'r:.5 [{CH[q]}]:.5 r:.5 [{CH[q]}]:.5 r:.5 [{CH[q]}]:.5 r:.5 [{CH[q]}]:.5',.8*v,-.1,up=k); hit(c,bd,b+i,[0,2],.9*v); hit(c,snl,b+i,[1,1.75,3,3.5] if i%2 else [1,3],.7*v,-.15)
            if big: c.part(tu,b+i,f'{lo}>:.7 r:1.3 {lo}>:.7 r:1.3',1.05*v,.4,up=k); hit(c,crashm,b+i,[0],.45*v) if q==0 else None
    def canon(b,n,lead,copy,v=1.,k=0,sour=1):                    # the copy is a bar late, on the other side of the stage, and a shade off
        for i in range(n): [c.part(ins,b+i,T[i%4],w*v,-.5,up=u+k) for ins,u,w in lead]
        for i in range(1,n): [c.part(ins,b+i,T[(i-1)%4],w*v,.55,up=u+k+(sour if (i-1)%4==3 else 0)) for ins,u,w in copy]
    c.part(tps,0,'[D4 F4 A4]>:.5 r:3.5',1.2,-.5); c.part(mute,0,'r:2 [D4 F4 A#4]>:.5 r:1.5',1.1,.5); c.part(tps,1,'[E4 G4 C#5]>:.5 r:3.5',1.2,-.5); c.part(mute,1,'r:2 [E4 G4 C5]>:.5 r:1.5',1.1,.5); c.part(roll,0,'E3:8',.6); hit(c,crash,0,[0])
    march(2,8,.9,0,False); canon(2,8,[(vln,12,1.1)],[(bn,-12,1.1),(cl,0,.6)])
    march(10,8,1.); canon(10,8,[(tp,0,1.05),(vln,12,.8)],[(tb,-12,1.),(steam,12,.45)])
    # Which one of you is it?
    for i in range(8): b=18+i; c.part(xy,b,'D6:.25 r:.75 F6:.25 r:.75 G#6:.25 r:.75 B6:.25 r:.75',.9,(-.7,.7,-.3,.3)[i%4],up=-(i%3)); c.part(vtr,b,'[D5 F5 G#5 B5]:4',.5+.06*i,-.4); c.part(vcp,b,'D3:.5 r:.5 G#2:.5 r:.5 D3:.5 r:.5 G#2:.5 r:.5',1.2,.4); hit(c,wood,b,[0,1,2,3],.8,(-.6,.6)[i%2]); hit(c,snl,b,[3.5,3.75],.3+.06*i,-.15); c.part(roll,b,'E3:4',.15+.08*i)
    c.part(th,18,'G#5:8 A5:8 B5:8 D6:7 r:1',.85); swell(c,26,0); hit(c,crash,26,[0]); hit(c,tam,26,[0])
    march(26,8,1.12,2); canon(26,8,[(vln,12,1.15),(tp,0,1.),(pic,12,.3)],[(hn,0,1.1),(tb,-12,1.),(steam,12,.4)],1.,2)
    for i in range(2): c.part(tps,34+i,'[C#4 E4 G4 A#4]>:.5 r:.5 [C#4 E4 G4 A#4]>:.5 r:.5 [C#4 E4 G4 A#4]>:1 r:1',1.1,-.2,up=i); c.part(tbs,34+i,'r:1 [C#3 G3]>:.5 r:.5 [C#3 G3]>:.5 r:.5 [C#3 G3]>:1',1.2,.3,up=i); c.part(roll,34+i,'E3:4',.7+.2*i); c.part(vtr,34+i,'[C#5 E5 G5 A#5]:4',.9,-.4,up=i)
    swell(c,36,0); return c

def down_town():                                       # Rush hour in a city one inch tall. You are the thing it is rushing from
    c=Cue(128,32); CH=['F4 A4 C5 D5','F#4 A4 C5 D5','F4 G4 Bb4 D5','E4 G4 Bb4 C5','F4 A4 C5 Eb5','F4 Bb4 D5','F4 Ab4 B4 Db5','E4 G4 Bb4 C5']; LO=[('F2','C3'),('D3','A2'),('G2','D3'),('C3','G2'),('F2','A2'),('Bb2','D3'),('Db3','B2'),('C3','G2')]
    T='C5:.5 r:.25 C5:.25 D5>:.5 F5:.5 A5>:1 G5:.5 F5:.5 | F#5>:1.5 D5:.5 A4>:2 | Bb4:.5 r:.25 Bb4:.25 D5>:.5 G5:.5 Bb5>:1 A5:.5 G5:.5 | E5>:1.5 G5:.5 C5>:2 | A5>:.75 G5:.25 F5:.5 Eb5:.5 C5>:1 Eb5:.5 E5:.5 | F5>:1 D5:.5 Bb4:.5 D5>:1.5 F5:.5 | Ab5>:.75 F5:.25 Db5:.5 B4:.5 Ab4>:1 B4:.5 Db5:.5 | C5>:1 E5:.5 G5:.5 C6>:1 r:1'
    def walk(b,n,v=1.,big=False):
        for i in range(n):
            q=i%8; a,z=LO[q]; c.part(cbp,b+i,f'{a}>:1 {z}:1 {a}:1 {z}:1',1.2*v,.45); c.part(vls,b+i,f'r:.5 [{CH[q]}]:.5 r:.5 [{CH[q]}]:.5 r:.5 [{CH[q]}]:.5 r:.5 [{CH[q]}]:.5',.62*v,-.1,up=-12); hit(c,snl,b+i,[1,1.75,3,3.75],.5*v,-.15); hit(c,wood,b+i,[.5,2.5],.45*v,.5)
            if big: c.part(tu,b+i,f'{a}>:.8 r:1.2 {z}:.8 r:1.2',.95*v,.4); hit(c,bd,b+i,[0,2],.7*v); c.part(hn,b+i,f'[{CH[q]}]:4',.55*v,-.35,up=-12)
    def taxi(b,beats,k=0,v=1.):                              # horns, of the kind with a rubber bulb
        for x in beats: c.part(mute,b+x/4,['[A4 Bb4]>:.25','[F#4 G4]>:.25','[C5 Db5]>:.25'][k%3],1.15*v,.55 if k%2 else -.55); c.part(clst,b+x/4,['[A4 Bb4]:.25','[F#4 G4]:.25','[C5 Db5]:.25'][k%3],.8*v,.55 if k%2 else -.55); k+=1
    hit(c,crash,0,[0]); c.part(tps,0,'[F4 A4 C5]>:.25 [F4 A4 C5]:.25 [F4 A4 D5]>:.5 r:.5 [F4 A4 C5]>:.5 r:2 | [Db4 F4 Ab4]>:.25 [Db4 F4 Ab4]:.25 [Db4 F4 B4]>:.5 r:.5 [C4 E4 Bb4]>:.5 r:2',1.05,-.2); taxi(0,[2.5,3,3.5]); taxi(1,[2.5,3,3.25],1); c.part(cbs,0,'F2>:.5 r:3.5 | Db3>:.5 r:1 C3>:.5 r:2',1.1,.45)
    walk(2,8,.9); c.part(clst,2,T,1.1,-.2); c.part(xy,2,T,.75,.35,up=12); taxi(5,[2.5,3]); taxi(9,[2.5,2.75,3],2)
    c.part(pic,3,'r:2 A6:.25 D7:.25 A6:.25 F#6:.25 r:1',.7,.4); c.part(fl,7,'r:2 D6:.25 F6:.25 Bb6:.25 F6:.25 D6:1',.7,.4)
    # Overhead, something with an elastic band in it
    for i in range(6): b=10+i; k=i//2; c.part(vtr,b,'[F5 Ab5 B5]:4',.5+.06*i,-.4,up=k); c.part(vcs,b,'F2:.5 F2:.5 Ab2:.5 F2:.5 B2:.5 F2:.5 Ab2:.5 F2:.5',1.,.4,up=k); c.part(tb,b,'r:1 F4:1.5 E4:.5 Eb4:1' if i%2 else 'r:1 D4>:2 r:1',.85,.3,up=k); hit(c,sn,b,[0,.75,1.5,2,2.75,3.5],.4+.04*i,-.15); hit(c,bd,b,[0,2],.7)
    c.part(th,10,'C6:3 B5:1 D6:3 C#6:1 E6:3 Eb6:1 F6:4 G6:5 r:3',.7); swell(c,16,0,.9)
    walk(16,8,1.08,True); hit(c,crash,16,[0]); [c.part(i,16,T,v,p,up=u) for i,u,v,p in ((vln,12,1.05,-.45),(tp,0,.95,-.2),(xy,12,.5,.35),(hn,0,.7,-.4))]; taxi(19,[2.5,3]); taxi(23,[2.5,2.75,3,3.25],1)
    walk(24,6,1.,True); c.part(tbs,24,'[F3 C4]>:.5 r:.5 [F3 C4]:.5 r:.5 [G3 D4]>:1 r:1 | [F#3 D4]>:2 [A3 D4]>:2 | [G3 D4]>:.5 r:.5 [G3 D4]:.5 r:.5 [Bb3 D4]>:1 r:1 | [E3 C4]>:2 [G3 C4]>:2 | [A3 Eb4]>:4 | [Bb3 D4]>:4',1.,.3); c.part(vln,24,'F6:4 F#6:4 G6:3 A6:1 Bb6:4 A6:2 C7:2 Bb6:4',.85,-.45)
    c.part(tps,30,'[Db4 F4 B4]>:.5 r:.5 [Db4 F4 B4]>:.5 r:.5 [Db4 F4 B4]>:1 r:1 | [C4 E4 Bb4]>:.5 r:.5 [C4 E4 Bb4]>:.5 r:.5 r:2',1.05,-.2); c.part(roll,30,'C3:8',.6); taxi(31,[2,2.5,2.75,3,3.25,3.5],0,1.1); c.part(cbs,30,'Db3>:1 Db3>:1 Db3>:1 r:1 | C3>:1 C3>:1 r:2',1.1,.45); swell(c,32,0,.7); return c

def the_electric():                                    # Do not touch. It is singing to itself, and it is happy
    c=Cue(140,35); CH=['D4 F4 A4','D4 F4 Bb4','C#4 E4 A4','D4 F4 A4','Eb4 G4 Bb4','D4 G4 Bb4','C#4 E4 G4 A4','D4 F4 A4']; LO=['D2','Bb2','A2','D2','Eb2','G2','A2','D2']; HUM=['D5 A4 F5 A4','D5 Bb4 F5 Bb4','C#5 A4 E5 A4','D5 A4 F5 A4','Eb5 Bb4 G5 Bb4','D5 Bb4 G5 Bb4','C#5 A4 G5 A4','D5 A4 F5 A4']
    T='D5>:3 E5:.5 F5:.5 | G5>:2 F5:1 D5:1 | E5>:3 C#5:1 | A5>:4 | Bb5>:2 G5:1 Eb5:1 | D5>:1.5 Eb5:.5 G5:2 | A5>:1.5 G5:.5 E5:1 C#5:1 | D5>:3 r:1'
    def hum(b,n,v=1.,big=False,k=0):
        for i in range(n):
            q=i%8; w=HUM[q].split(); c.part(vsp,b+i,' '.join(f'{x}{">" if j%4==0 else ""}:.25' for j,x in enumerate(w*4)),.62*v,-.45,up=k); c.part(xy,b+i,f'{w[0]}:.25 r:.75 {w[2]}:.25 r:1.25 {w[2]}:.25 r:1.25',.55*v,.4,up=k+12); c.part(vcs,b+i,f'{LO[q]}>:.5 {LO[q]}:.5 r:.5 {LO[q]}:.5 {LO[q]}>:.5 r:.5 {LO[q]}:.5 {LO[q]}:.5',1.05*v,.4,up=k+(12 if LO[q]<'E' else 0)); c.part(cbp,b+i,f'{LO[q]}>:1.5 {LO[q]}:.5 {LO[q]}:2',1.1*v,.45,up=k+12); hit(c,snl,b+i,[.5,1.5,2.5,3.5],.35*v,-.15)
            if big: c.part(hn,b+i,f'[{CH[q]}]:4',.7*v,-.35,up=k); c.part(tbs,b+i,f'[{CH[q]}]>:.5 r:1 [{CH[q]}]>:.5 r:2',.9*v,.3,up=k-12); c.part(tu,b+i,f'{LO[q]}:1.8 r:.2 {LO[q]}:1.8 r:.2',.9*v,.4,up=k); hit(c,bd,b+i,[0,1.5,2],.75*v); hit(c,anv,b+i,[3],.28*v,.5)
    def zap(b,x,k=0): c.part(pic,b,f'r:{x} D6:.125 F6:.125 G#6:.125 B6:.125 D7:.125 B6:.125 G#6:.125 F6:.125'+(f' r:{3-x}' if x<3 else ''),.75,.5-k,up=k); c.part(gl,b,f'r:{x} D6:.25 G#6:.25 B6:.25 D7:.25'+(f' r:{3-x}' if x<3 else ''),1.,-.5)
    c.part(th,0,'D5:1 F5:1 G#5:2 | B5:3 A5:1 | G#5:4',.75); c.part(vtr,0,'[D4 G#4]:4 [D4 F4 B4]:4 [C#4 G4 A4]:4',.55,-.4); c.part(cbs,0,'D2:.5 r:1 D2:.5 D2:.5 r:1.5 | D2:.5 r:1 D2:.5 D2:.5 r:1.5 | A2>:1 r:1 A2>:1 r:1',1.1,.45,up=12); zap(0,2); zap(1,1); zap(2,2)
    hum(3,8,.85); c.part(ob,3,T,.95,-.2); c.part(th,3,T,.4); zap(6,2); zap(10,2)
    for i in range(6): b=11+i; c.part(tps,b,'[D4 G#4 B4]>:.25 [D4 G#4 B4]:.25 r:.5 [D4 G#4 B4]>:.5 r:.5 r:2' if i%2==0 else 'r:2 [Eb4 A4 C5]>:.25 [Eb4 A4 C5]:.25 r:.5 [Eb4 A4 C5]>:.5 r:.5',.95,-.2,up=i//2); c.part(vlt,b,'[F4 G#4 B4 D5]:4',.55+.05*i,-.1,up=i//2); c.part(vcs,b,'D2:.5 D2:.5 G#2:.5 D2:.5 B2:.5 D2:.5 G#2:.5 D2:.5',1.05,.4,up=12+i//2); hit(c,bd,b,[0,2.5],.8); zap(b,2 if i%2==0 else 0,i//2)
    c.part(th,11,'B5:4 C6:4 C#6:4 D6:4 Eb6:4 E6:3 r:1',.75); swell(c,17,0,.9); hit(c,crash,17,[0]); hit(c,tam,17,[0],.6)
    hum(17,8,1.05,True); [c.part(i,17,T,v,p,up=u) for i,u,v,p in ((vln,12,1.1,-.45),(tp,0,.9,-.2),(hn,0,.9,-.4),(th,12,.4,0))]; zap(20,2); zap(24,2)
    hum(25,8,1.1,True,2); [c.part(i,25,T,v,p,up=u+2) for i,u,v,p in ((vln,12,1.1,-.45),(tp,0,1.,-.2),(pic,12,.3,.3),(tb,-12,.8,.3))]; zap(28,2,2); hit(c,crash,25,[0])
    c.part(vtr,33,'[C#5 E5 G5 Bb5]:8',.8,-.4); c.part(tbs,33,'[A3 Eb4]>:2 [A3 Eb4]>:2 [A3 E4]>:1 [A3 E4]>:1 r:2',1.05,.3); c.part(roll,33,'A2:8',.65); zap(33,1); zap(34,2); swell(c,35,0,.7); return c

def miss_devane():                                     # A torch song for somebody the height of a bridge. She takes one step every bar
    c=Cue(88,22); K=['C','C','F','C','Ab','G']; RT=dict(C=('C2','[C3 G3 Bb3 Eb4]','C'),F=('F2','[C3 Eb3 A3 D4]','F'),Ab=('Ab2','[C3 Eb3 Gb3 C4]','Ab'),G=('G2','[B2 F3 Ab3 Eb4]','G'))
    T='r:.667 G4:.333 Bb4:.667 B4:.333 C5>:1.667 Bb4:.333 | G4:.667 F#4:.333 F4:.667 Eb4:.333 C4>:2 | r:.667 C5:.333 Eb5:.667 E5:.333 F5>:1.667 Eb5:.333 | C5:.667 Bb4:.333 G4:.667 F#4:.333 G4>:2 | Eb5>:1 C5:.667 Ab4:.333 Gb4:1 Ab4:.667 C5:.333 | B4>:1 D5:.667 F5:.333 Ab5>:1 G5:1'
    def bump(b,n,v=1.,big=False):
        for i in range(n):
            lo,ch,_=RT[K[i%6]]; c.part(cbp,b+i,f'{lo}>:1.667 {lo}:.333 {lo}:1 r:1',1.25*v,.45,up=12); c.part(vcp,b+i,f'{lo}>:1.667 {lo}:.333 {lo}:1 r:1',1.1*v,.4,up=12); hit(c,bd,b+i,[0,1.667,2],1.05*v); hit(c,sn,b+i,[1,3],.5*v,-.15); hit(c,snl,b+i,[1.667,3.333,3.667],.5*v,-.15); c.part(vla,b+i,f'{ch}:4',.4*v,-.1); hit(c,crashm,b+i,[3],.3*v)
            c.part(tbs,b+i,f'r:1 {ch}>:.333 r:1.334 {ch}:.333 {ch}>:.333 r:.667',.85*v,.3)   # and grind
            if big: c.part(tu,b+i,f'{lo}>:1.5 r:.167 {lo}:.333 {lo}>:1.5 r:.5',1.1*v,.4); c.part(timp,b+i,f'{lo}>:2 {lo}:2',.9*v,up=12); hit(c,tam,b+i,[0],.35*v) if i%2==0 else None
    # Two footsteps, a long way apart
    for b in (0,1): c.part(cbs,b,'C2>:1 r:3',1.4,.45,up=12); c.part(tu,b,'C2>:1.5 r:2.5',1.3,.4); hit(c,bd,b,[0],1.4); hit(c,tam,b,[0],.8); c.part(timp,b,'C3>:4',1.1)
    c.part(vtr,0,'r:1 [C4 Eb4 Gb4 A4]:3 | r:1 [Db4 E4 G4 Bb4]:3',.55,-.4); c.part(mute,1,'r:2 G4:.667 F#4:.333 G4:1',1.2,-.2)
    bump(2,6,.92); c.part(mute,2,T,1.35,-.25); c.part(clst,3,'r:2 r:.667 G5:.333 Bb5:.667 G5:.333',.7,.3); c.part(gl,5,'r:2 C6:.333 Eb6:.333 G6:.334 C7:1',1.,.4); c.part(harp,7,'r:2 G4:.25 B4:.25 D5:.25 F5:.25 Ab5:.25 B5:.25 D6:.25 F6:.25',.8,.4)
    bump(8,6,1.05,True); [c.part(i,8,T,v,p,up=u) for i,u,v,p in ((vln,12,1.15,-.45),(tp,0,.95,-.2),(hn,-12,.9,-.4),(tb,-12,.8,.3))]; hit(c,crash,8,[0]); c.part(fl,9,'r:2 C6:.333 Bb5:.333 G5:.334 F#5:.333 F5:.333 Eb5:.334',.7,.3); c.part(fl,11,'r:2 G5:.333 Bb5:.333 C6:.334 Eb6:1',.7,.3)
    # Her cheque, and the lateness of it
    for i in range(4): b=14+i; c.part(tbs,b,'[C3 F#3]>:.333 r:.334 [C3 F#3]:.333 [C3 G3]>:1 r:1 [Db3 G3]>:1',1.05,.3,up=i); c.part(vtr,b,'[C5 Eb5 Gb5 A5]:4',.6+.08*i,-.4,up=i); c.part(cbs,b,'C2>:.667 C2:.333 C2>:1 C2>:.667 C2:.333 C2>:1',1.2,.45,up=12+i); hit(c,bd,b,[0,.667,1,2,2.667,3],.8); c.part(xy,b,'r:3 C6:.167 Eb6:.167 Gb6:.166 A6:.167 C7:.167 Eb7:.166',.7,.4,up=i)
    c.part(th,14,'C6:4 C#6:4 D6:4 Eb6:3 r:1',.75); swell(c,18,0); hit(c,crash,18,[0]); hit(c,tam,18,[0],.7)
    bump(18,3,1.1,True); [c.part(i,18,' | '.join(T.split(' | ')[:3]),v,p,up=u) for i,u,v,p in ((vln,12,1.15,-.45),(tp,0,1.05,-.2),(tb,-12,1.,.3),(hn,0,.8,-.4))]
    c.part(tps,21,'[G3 B3 F4 Ab4]>:1 r:.667 [G3 B3 F4 Ab4]:.333 [G3 B3 F4 Ab4]>:1 r:1',1.05,-.2); c.part(tu,21,'G2>:1 r:.667 G2:.333 G2>:1 r:1',1.1,.4); hit(c,bd,21,[0,1.667,2],1.); c.part(roll,21,'G2:4',.6); c.part(mute,21,'r:3 G4:.333 Ab4:.333 A4:.334',1.1,-.25); swell(c,22,0,.7); return c

def runaway_wheel():                                   # The Midway again, at a speed the Midway was never tested at
    c=Cue(176,44); CH=['C4 Eb4 G4','C4 Eb4 G4','B3 F4 G4','C4 Eb4 G4','C4 F4 Ab4','C4 Eb4 G4','D4 F#4 C5','B3 F4 G4']; LO=['C3 G2','Eb3 G2','G2 D3','C3 G2','F2 C3','Eb3 C3','D3 Ab2','G2 B2']
    T='G5>:.5 F#5:.5 G5:.5 Ab5:.5 G5>:1 C5:1 | Eb5:.5 D5:.5 Eb5:.5 F5:.5 Eb5>:1 G4:1 | F5>:.5 E5:.5 F5:.5 Gb5:.5 F5:.5 D5:.5 B4:.5 Ab4:.5 | G4:.5 B4:.5 C5:.5 D5:.5 Eb5>:2 | Ab5>:.5 G5:.5 Ab5:.5 A5:.5 Ab5>:1 F5:1 | G5:.5 F#5:.5 G5:.5 Ab5:.5 G5>:1 Eb5:1 | D5:.5 Eb5:.5 E5:.5 F5:.5 F#5:.5 G5:.5 Ab5:.5 A5:.5 | B5>:1 G5:1 G5>:1 r:1'
    BR='C5>:2 G4:1 C5:1 | Eb5>:3 D5:1 | B4>:2 D5:1 F5:1 | Eb5>:4 | F5>:2 Ab5:1 F5:1 | G5>:3 Eb5:1 | C5:1 D5:1 F#5:1 A5:1 | G5>:4'
    def gallop(b,n,v=1.,k=0,big=False):
        for i in range(n):
            a,d=LO[i%8].split(); ch=CH[i%8]; m=ch.split(); G=f'{m[0]}>:.5 {m[1]}:.25 {m[1]}:.25 {m[2]}>:.5 {m[1]}:.25 {m[1]}:.25 '*2; c.part(vls,b+i,G,.85*v,.1,up=k); c.part(vcs,b+i,f'{a}>:.5 {a}:.5 {d}:.5 {a}:.5 {a}>:.5 {a}:.5 {d}:.5 {a}:.5',1.*v,.4,up=k); c.part(cbs,b+i,f'{a}>:1 {d}:1 {a}>:1 {d}:1',1.15*v,.45,up=k); hit(c,snl,b+i,[0,.5,.75,1,1.5,1.75,2,2.5,2.75,3,3.5,3.75] if i%4!=3 else [0,.25,.5,.75,1,1.25,1.5,1.75,2,2.25,2.5,2.75,3,3.25,3.5,3.75],.7*v,-.1); hit(c,bd,b+i,[0,2],.8*v); hit(c,wood,b+i,[0,.75,1,1.75,2,2.75,3,3.75],.55,.5)
            if big: c.part(tbs,b+i,f'r:.5 [{ch}]:.5 r:.5 [{ch}]:.5 r:.5 [{ch}]:.5 r:.5 [{ch}]:.5',.65*v,.3,up=k-12); c.part(tu,b+i,f'{a}>:1 r:1 {d}>:1 r:1',1.*v,.4,up=k)
    # One bolt
    hit(c,anv,0,[0],1.); c.part(tbs,0,'r:1 [C3 F#3 B3]>:3',1.2,.3); c.part(steam,0,'r:1 [C4 F#4 B4 Eb5]>:3 C6:.25 B5:.25 Bb5:.25 A5:.25 Ab5:.25 G5:.25 Gb5:.25 F5:.25 E5:.25 Eb5:.25 D5:.25 Db5:.25 C5:.25 B4:.25 Bb4:.25 A4:.25',1.1); hit(c,tam,0,[1]); c.part(roll,0,'G2:8',.8); hit(c,snr,1,[1],1.)
    gallop(2,8,.95); c.part(steam,2,T,1.,-.1); c.part(xy,2,T,.5,.5,up=12); hit(c,crash,2,[0])
    gallop(10,8,1.05,0,True); c.part(tp,10,BR,1.,-.2); c.part(hn,10,BR,1.,-.4,up=-12); c.part(vln,10,T,.9,-.45,up=12); c.part(pic,10,T,.35,.3,up=12); hit(c,crash,10,[0])
    # Round and round, and each time a little higher
    for i in range(8):
        b=18+i; k=i; c.part(steam,b,' '.join(f'{n}:.25' for n in ['C5','Eb5','F#5','A5','C6','A5','F#5','Eb5']*2),.6+.03*i,-.1 if i%2 else .1,up=k); c.part(vlt,b,'[C4 Eb4 F#4 A4]:4',.6+.05*i,up=k); c.part(vcs,b,'C3>:.5 F#3:.5 C3:.5 F#3:.5 C3>:.5 F#3:.5 Eb3:.5 A3:.5',1.,.4,up=k); c.part(tbs,b,'[C3 F#3]>:.5 r:1 [C3 F#3]>:.5 r:2',1.,.3,up=k); c.part(tps,b,'r:3 [C4 F#4 A4]>:.25 [C4 F#4 A4]:.25 [C4 F#4 A4]>:.5',1.,-.2,up=k); hit(c,snl,b,[0,.5,1,1.5,2,2.5,3,3.5],.7,-.1); hit(c,bd,b,[0,1.5],.85); c.part(cb,b,'C3:4',1.1,.45,up=k-12)
    c.part(th,18,'C6:4 C#6:4 D6:4 Eb6:4 E6:4 F6:4 F#6:4 G6:4',.7); swell(c,26,0)
    gallop(26,8,1.12,3,True); hit(c,crash,26,[0]); hit(c,tam,26,[0],.6); [c.part(i,26,BR,v,p,up=u+3) for i,u,v,p in ((tp,0,1.,-.2),(vln,12,1.1,-.45),(hn,-12,1.,-.4),(tb,-12,.8,.3))]; c.part(steam,26,T,.6,.1,up=3); c.part(xy,26,T,.5,.5,up=15); hit(c,crashm,30,[0],.8)
    for i in range(8): ch=['C4 Eb4 F#4 A4','Db4 E4 G4 Bb4','D4 F4 Ab4 B4','Eb4 F#4 A4 C5','E4 G4 Bb4 Db5','F4 Ab4 B4 D5','F#4 A4 C5 Eb5','G4 B4 D5 F5'][i]; b=34+i; v=.75+i*.06; n=ch.split(); c.part(vtr,b,f'[{ch}]:4',v,-.4,up=12); c.part(tps,b,f'[{ch}]>:.5 [{ch}]:.25 [{ch}]:.25 [{ch}]>:.5 r:.5 [{ch}]>:.5 [{ch}]:.25 [{ch}]:.25 [{ch}]>:1',v,-.2); c.part(tbs,b,f'[{ch}]>:1 r:1 [{ch}]>:1 r:1',v,.3,up=-12); c.part(steam,b,' '.join(f'{x}:.25' for x in n*4),v*.7,up=12); c.part(roll,b,'G2:4',.4+i*.07); hit(c,snl,b,[0,.5,.75,1,1.5,1.75,2,2.5,2.75,3,3.5,3.75],.8,-.1); hit(c,bd,b,[0,2],.9); c.part(vcs,b,f'{n[0][:-1]}3>:.5 {n[0][:-1]}3:.5 {n[1][:-1]}3:.5 {n[1][:-1]}3:.5 '*2,1.,.4)
    zorvane(c,42,.9,3.); c.part(roll,42,'G2:8',.9); c.part(steam,43,'G4:.25 Ab4:.25 A4:.25 Bb4:.25 B4:.25 C5:.25 Db5:.25 D5:.25 Eb5:.25 E5:.25 F5:.25 Gb5:.25 G5:.25 Ab5:.25 A5:.25 B5:.25',1.); hit(c,snr,43,[0],1.); swell(c,44,0,.9); return c

def the_final_cut():                                   # Zorvane's four notes at a gallop, with pieces missing
    c=Cue(176,44); CH=['D4 F4 A4','D4 F4 A4','C#4 G4 A4','D4 F4 A4','D4 G4 Bb4','D4 F4 A4','E4 G#4 D5','C#4 G4 A4']; LO=['D3 A2','F3 A2','A2 E3','D3 A2','G2 D3','F3 D3','E3 Bb2','A2 C#3']
    T='D5>:.5 D5:.5 A5>:1 G#5:.5 A5:.5 F5:.5 D5:.5 | E5>:.5 F5:.5 G5:.5 F5:.5 E5>:1 D5:1 | C#5>:.5 C#5:.5 G5>:1 F5:.5 E5:.5 C#5:.5 A4:.5 | D5>:1.5 E5:.5 F5>:2 | G5>:.5 G5:.5 D6>:1 C6:.5 Bb5:.5 A5:.5 G5:.5 | F5>:.5 G5:.5 A5:.5 Bb5:.5 A5>:1 F5:1 | E5>:.5 G#5:.5 B5:.5 D6:.5 C6:.5 B5:.5 G#5:.5 E5:.5 | A5>:3 r:1'
    BR='D4>:.5 D4:.5 A4>:1 G#4:.5 D5>:1.5 | r:4 | C#4>:.5 C#4:.5 G4>:1 F4:.5 C#5>:1.5 | r:4 | G4>:.5 G4:.5 D5>:1 C#5:.5 G5>:1.5 | r:2 F5:1 D5:1 | E5>:2 G#5:1 B5:1 | A5>:3 r:1'
    def gallop(b,n,v=1.,k=0,big=False):
        for i in range(n):
            a,d=LO[i%8].split(); ch=CH[i%8]; m=ch.split(); G=f'{m[0]}>:.5 {m[1]}:.25 {m[1]}:.25 {m[2]}>:.5 {m[1]}:.25 {m[1]}:.25 '*2; c.part(vls,b+i,G,.85*v,.1,up=k); c.part(vcs,b+i,f'{a}>:.5 {a}:.25 {a}:.25 {d}:.5 {a}:.25 {a}:.25 '*2,1.1*v,.4,up=k); c.part(cbs,b+i,f'{a}>:1 {d}:1 {a}>:1 {d}:1',1.1*v,.45,up=k); hit(c,snl,b+i,[.5,.75,1.5,1.75,2.5,2.75,3.5,3.75],.55*v,-.1); hit(c,sn,b+i,[1,3],.5*v,-.1); hit(c,bd,b+i,[0,2],.75*v)
            if big: c.part(tbs,b+i,f'[{ch}]>:.5 r:1 [{ch}]:.5 [{ch}]>:.5 r:1.5',.7*v,.3,up=k-12); c.part(tu,b+i,f'{a}>:1 r:1 {d}>:1 r:1',1.*v,.4,up=k); c.part(timp,b+i,f'{a}>:.5 {a}:.5 r:1 {d}>:1 r:1',.7*v,up=k)
    def snip(b,beat,v=1.): hit(c,anv,b,[beat],.75*v,.2); c.part(pic,b,f'r:{beat} A6:.125 E7:.25' if beat else 'A6:.125 E7:.25',.7*v,.3); hit(c,crashm,b,[beat],.6*v)
    # Snip. Snip.
    c.part(tbs,0,'[D3 G#3 D4]>:1 r:3',1.25,.3); hit(c,bd,0,[0],1.2); snip(0,1); c.part(vtr,0,'r:1 [D5 G#5 D6]:3',.6,-.4); c.part(tbs,1,'[Eb3 A3 Eb4]>:1 r:3',1.25,.3); hit(c,bd,1,[0],1.2); snip(1,1); c.part(vln,1,'r:2 A4:.25 Bb4:.25 B4:.25 C5:.25 C#5:.25 D5:.25 E5:.25 G5:.25',1.,-.4); c.part(roll,1,'r:1 A2:3',.8)
    gallop(2,8,.95); c.part(tp,2,T,.95,-.2); c.part(xy,2,T,.45,.5,up=12); hit(c,crash,2,[0]); snip(5,3,.8)
    gallop(10,8,1.05,0,True); c.part(vln,10,T,1.1,-.45,up=12); c.part(tp,10,T,.55,-.2); c.part(hn,10,BR,1.05,-.4); c.part(tb,10,BR,.95,.3); c.part(pic,10,T,.3,.3,up=12); hit(c,crash,10,[0]); snip(13,3); snip(17,3)
    # Off the edge of the world. No floor, so no drums. Popcorn
    S='A5:3 G#5:1 | A5:2 D6:2 | C6:3 B5:1 | C6:2 F5:2 | Bb5:3 A5:1 | Bb5:2 G6:2 | F6:1.5 E6:.5 D6:1 C#6:1 | A5:4'; H=['D4 F4 A4 E5','D4 F4 A4 E5','F4 Ab4 C5 G5','F4 Ab4 C5 G5','Bb3 D4 G4 A4','Bb3 D4 G4 A4','E4 G#4 Bb4 D5','C#4 G4 A4 E5']; R=['D','D','F','F','G','G','E','A']
    c.part(th,18,S,.95); c.part(vln,18,S,.6,-.45,early=.03)
    for i in range(8):
        n=H[i].split(); b=18+i; c.part(harp,b,' '.join(f'{x}:.5' for x in n+n[::-1]),.8,.4); c.part(vlt,b,f'[{H[i]}]:4',.4); c.part(vc,b,f'{R[i]}3:4',.75,.4); c.part(cb,b,f'{R[i]}2:4',.8,.45); c.part(gl,b,f'r:1.5 {n[3]}:.5 r:1 {n[2]}:.5 {n[3]}:.5',.8,.4,up=12); c.part(xy,b,f'r:{.5+i%3*.5} {n[1]}:.25 {n[2]}:.25 {n[3]}:.25 r:.75 {n[2]}:.25 {n[3]}:.25',.7,.5,up=12); hit(c,snl,b,[1+i%3*.5,1.25+i%3*.5,3.5],.35,.4)
        if i>3: c.part(hn,b,f'[{n[0]} {n[2]}]:4',.55+.06*i,-.4); c.part(roll,b,'A2:4',.2+.07*(i-3))
    swell(c,26,0)
    # Chords, with bits cut out of them
    for i in range(8):
        b=26+i; ch=['D4 F4 G#4 B4','Eb4 F#4 A4 C5','E4 G4 Bb4 C#5','F4 G#4 B4 D5','F#4 A4 C5 Eb5','G4 Bb4 C#5 E5','G#4 B4 D5 F5','A4 C#5 E5 G5'][i]; n=ch.split(); v=.8+i*.05; at=[[0,.5],[0,1.5],[0,.5,1],[0,1]][i%4]; cut=[1.5,2.5,2,2][i%4]
        for ins,u,p in ((tps,0,-.2),(tbs,-12,.3)):
            for q in at: c.part(ins,b,(f'r:{q} ' if q else '')+f'[{ch}]>:.4',1.05*v,p,up=u)
        hit(c,bd,b,at,1.*v); c.part(tu,b,f'{n[0][:-1]}2>:.5',1.1*v,.4); snip(b,cut,v); run=' '.join(f'{x}:.25' for x in (n*3)[:int((4-cut-.5)*4)]); c.part(vln,b,f'r:{cut+.5} {run}',v,-.45,up=12); c.part(vls,b,f'r:{cut+.5} {run}',v,.1); c.part(vcs,b,f'r:{cut+.5} {run}',v,.4,up=-12)
    c.part(th,30,'D5:4 F5:4 G#5:4 A5:4',.7); c.part(roll,32,'A2:8',.7); swell(c,34,0)
    gallop(34,8,1.12,2,True); hit(c,crash,34,[0]); hit(c,tam,34,[0],.6); [c.part(i,34,T,v,p,up=u+2) for i,u,v,p in ((vln,12,1.15,-.45),(tp,0,1.,-.2),(xy,12,.45,.5),(pic,12,.3,.3))]; [c.part(i,34,BR,v,p,up=u+2) for i,u,v,p in ((hn,0,1.1,-.4),(tb,-12,1.,.3))]; hit(c,crashm,38,[0],.8); snip(37,3); snip(41,3)
    zorvane(c,42,1.,3.); hit(c,bd,42,[0,1,2.5],1.1); hit(c,tam,42,[2.5],.6); c.part(roll,42,'A2:8',.9); c.part(vln,43,'A4:.25 Bb4:.25 B4:.25 C5:.25 C#5:.25 D5:.25 Eb5:.25 E5:.25 F5:.25 F#5:.25 G5:.25 G#5:.25 A5:.25 Bb5:.25 B5:.25 C#6:.25',1.05,-.4); hit(c,snr,43,[0],1.); snip(43,3.5); swell(c,44,0,.9); return c

def the_palace():                                      # A march for one man, commissioned by the same man
    c=Cue(112,28); T='D5>:1.5 D5:.5 A5>:1.5 G#5:.5 | A5>:2 F5:1 D5:1 | Bb5>:1.5 A5:.5 G5:1 E5:1 | C#5>:3 A4:.5 C#5:.5 | D5>:1.5 E5:.5 F5>:1.5 G5:.5 | A5>:1 D6:2 C6:1 | Bb5>:1 A5:.5 G5:.5 E5:1 C#5:1 | D5>:3 r:1'
    H=[('D','D4 F4 A4'),('D','D4 F4 A4'),('G','D4 G4 Bb4'),('A','C#4 E4 A4'),('D','D4 F4 A4'),('F','C4 F4 A4'),('A','C#4 G4 Bb4'),('D','D4 F4 A4')]
    def march(b,n,v=1.,k=0,big=False):
        for i in range(n):
            r,ch=H[i%8]; f={'D':'A','G':'D','A':'E','F':'C'}[r]; lo=3 if r in 'DF' else 2; c.part(vcs,b+i,f'{r}{lo}>:1 {f}3:1 {r}{lo}>:1 {f}3:1',1.*v,.4,up=k); c.part(cbs,b+i,f'{r}{lo}>:1 r:1 {r}{lo}>:1 r:1',1.1*v,.45,up=k); c.part(vls,b+i,f'r:.5 [{ch}]:.5 r:.5 [{ch}]:.25 [{ch}]:.25 r:.5 [{ch}]:.5 r:.5 [{ch}]:.5',.6*v,.1,up=k); hit(c,snl,b+i,[0,.5,.75,1,1.5,2,2.5,2.75,3,3.25,3.5,3.75],.5*v,-.1); hit(c,bd,b+i,[0,2],.75*v)
            if big: c.part(tbs,b+i,f'[{ch}]>:.75 r:.25 [{ch}]:.5 [{ch}]:.5 [{ch}]>:.75 r:1.25',.85*v,.3,up=k-12); c.part(tu,b+i,f'{r}{lo}>:1 r:1 {f}3>:1 r:1',.95*v,.4,up=k); c.part(timp,b+i,f'{r}3>:1 r:1 A2>:1 r:1',.7*v,up=k)
    for b,ch in ((0,'D4 F4 A4 D5'),(1,'Eb4 G4 Bb4 Eb5')): c.part(tps,b,f'[{ch}]>:.5 [{ch}]:.167 [{ch}]:.167 [{ch}]:.166 [{ch}]>:1 r:2',1.1,-.2); c.part(hn,b,f'r:2 [{ch}]:2',.8,-.4,up=-12); c.part(org,b,f'[{ch}]:4',.5); hit(c,crash,b,[0],.8); hit(c,bd,b,[0,1],1.); c.part(roll,b,'A2:4',.6)
    march(2,8,.85); c.part(tp,2,T,1.,-.2); c.part(gl,2,T,.4,.4,up=12); march(10,8,1.05,0,True); [c.part(i,10,T,v,p,up=u) for i,u,v,p in ((vln,12,1.1,-.45),(hn,0,1.,-.4),(tb,-12,.8,.3),(pic,12,.3,.3))]; hit(c,crash,10,[0]); c.part(org,10,' | '.join(f'[{ch}]:4' for _,ch in H),.35)
    # The staff, tiptoeing past with a tray
    U='A5:.5 r:.5 G#5:.5 A5:.5 F5:.5 r:.5 D5:.5 r:.5 | E5:.5 F5:.5 E5:.5 C#5:.5 A4:.5 r:1.5 | Bb5:.5 r:.5 A5:.5 Bb5:.5 G5:.5 r:.5 E5:.5 r:.5 | F5:.5 G5:.5 F5:.5 D5:.5 A4:.5 r:1.5'
    c.part(clst,18,U,1.,.3); c.part(vpz,18,U,.6,-.3); c.part(xy,20,U.split(' | ')[2]+' | '+U.split(' | ')[3],.5,.5,up=12); [c.part(bns,18+i,f'{a}:1 {d}:1 {a}:1 {d}:1',.9,.3) for i,(a,d) in enumerate((('D3','A2'),('A2','E3'),('G2','D3'),('D3','A2')))]; c.part(th,20,'A5:3 G#5:1 | A5:4',.5)
    zorvane(c,22,1.,1.5); hit(c,tam,22,[2.5],.5); c.part(vtr,23,'[C#5 E5 G5 Bb5]:4',.8,-.4,up=12); c.part(roll,22,'A2:8',.7); march(24,3,1.1,0,True); [c.part(i,24,' | '.join(T.split(' | ')[4:7]),v,p,up=u) for i,u,v,p in ((vln,12,1.15,-.45),(tp,0,1.,-.2),(hn,-12,1.,-.4),(tb,-12,.9,.3))]; hit(c,crash,24,[0])
    c.part(tps,27,'[D4 F4 A4 D5]>:1 r:1 [C#4 E4 G4 A4]>:.5 [C#4 E4 G4 A4]:.5 [C#4 E4 G4 A4]>:1',1.1,-.2); c.part(tu,27,'D3>:1 r:1 A2>:1 A2:1',1.,.4); hit(c,bd,27,[0,2,3],.9); swell(c,28,0,.7); return c

def the_jammed():                                      # Four pictures in one projector. It cannot settle on any of them
    c=Cue(144,36); snap=lambda b: (hit(c,anv,b,[0,.333,.667],.45,.2), hit(c,snl,b,[i/6 for i in range(6)],.6,.3), hit(c,crashm,b,[1],.5))
    def factory(b,n,k=0):
        for i in range(n): c.part(tbs,b+i,'[D3 G#3 C4]>:.5 r:.5 [D3 G#3 C4]:.5 r:.5 [Eb3 A3 Db4]>:.5 r:.5 [D3 G#3 C4]:1',1.,.3,up=k); c.part(cbs,b+i,'D3>:.5 D3:.5 D3:.5 D3:.5 Eb3>:.5 Eb3:.5 D3:.5 C#3:.5',1.2,.45,up=k); c.part(vcs,b+i,'D3>:.5 D3:.5 D3:.5 D3:.5 Eb3>:.5 Eb3:.5 D3:.5 C#3:.5',1.1,.4,up=k); hit(c,anv,b+i,[1,3],.7,.2); hit(c,bd,b+i,[0,2],.9); c.part(tp,b+i,['D5>:1.5 Eb5:.5 D5:1 A4:1','G#4>:2 A4:2'][i%2],.9,-.2,up=k)
    def ice(b,n,k=0):
        for i in range(n): c.part(vtr,b+i,'[E6 B5]:2 [Eb6 Bb5]:2',.6,-.4,up=k); c.part(gl,b+i,'E6:.25 B6:.25 G6:.25 E6:.25 Eb6:.25 Bb6:.25 F#6:.25 Eb6:.25 E6:.25 B6:.25 G6:.25 E6:.25 D6:.25 A6:.25 F#6:.25 D6:.25',.8,.4,up=k); c.part(vpz,b+i,'E4:.5 r:.5 G4:.5 r:.5 F#4:.5 r:.5 Eb4:.5 r:.5',.9,.1,up=k); c.part(cbp,b+i,'E3:1 r:1 B2:1 r:1',1.1,.45,up=k); c.part(fl,b+i,['B5:1 A5:.5 G5:.5 F#5:1 E5:1','G5:.5 F#5:.5 E5:1 Eb5:2'][i%2],.9,.2,up=k)
    def moon(b,n,k=0):
        for i in range(n): c.part(th,b+i,['A5:2 C6:2','B5:1 G#5:1 E5:2'][i%2],.95,up=k); c.part(harp,b+i,'A3:.5 E4:.5 C5:.5 E5:.5 G#4:.5 E5:.5 C5:.5 E4:.5',.9,.4,up=k); c.part(vlt,b+i,'[A4 C5 E5 G#5]:4',.45,up=k); c.part(cb,b+i,'A2:4',.9,.45,up=k); c.part(vc,b+i,'A3:4',.7,.4,up=k); hit(c,snl,b+i,[1.5,3.5],.3,.4)
    def city(b,n,k=0):
        for i in range(n): c.part(mute,b+i,['G5>:.667 F#5:.333 F5:.667 Eb5:.333 C5>:1 Eb5:1','F5:.667 F#5:.333 G5:.667 Bb5:.333 G5>:2'][i%2],1.2,-.25,up=k); c.part(cbp,b+i,'C3:1 Eb3:1 F3:1 F#3:1',1.2,.45,up=k); c.part(vcp,b+i,'C3:1 Eb3:1 F3:1 F#3:1',1.,.4,up=k); c.part(tbs,b+i,'r:1 [E3 Bb3 Eb4]>:.333 r:1.334 [E3 Bb3 Eb4]:.333 [F3 A3 Eb4]>:1',.8,.3,up=k); hit(c,sn,b+i,[1,3],.5,-.1); hit(c,snl,b+i,[0,.667,1,1.667,2,2.667,3,3.667],.4,-.1); c.part(xy,b+i,'r:3 G5:.333 Bb5:.333 C6:.334',.6,.4,up=k)
    snap(0); factory(1,3); snap(4); ice(5,3); snap(8); moon(9,3); snap(12); city(13,3); c.part(roll,12,'G2:4',.4)
    # And now the splices come faster
    for i,(f,k) in enumerate(((factory,0),(city,2),(ice,0),(moon,2),(factory,2),(ice,2),(city,4),(moon,4))): b=16+i*2; f(b,2,k) if i<4 else (f(b,1,k),[ice,moon,factory,city][i-4](b+1,1,k)); hit(c,snl,b,[3.5,3.667,3.833],.7,.3); hit(c,crashm,b,[0],.6)
    for i in range(3): b=32+i; ch=['D4 G#4 C5 Eb5','E4 A4 C#5 F5','F#4 C5 Eb5 G5'][i]; c.part(tps,b,f'[{ch}]>:.5 r:.5 [{ch}]>:.5 r:.5 [{ch}]>:.25 [{ch}]:.25 [{ch}]:.25 [{ch}]:.25 [{ch}]>:1',1.,-.2); c.part(tbs,b,f'[{ch}]>:.5 r:.5 [{ch}]>:.5 r:.5 [{ch}]>:2',1.,.3,up=-12); c.part(vtr,b,f'[{ch}]:4',.8,-.4,up=12); hit(c,bd,b,[0,1,2],.9); hit(c,anv,b,[2,2.25,2.5,2.75],.6,.2); c.part(roll,b,'G2:4',.5+.15*i)
    c.part(vln,35,' '.join(f'{n}:.25' for n in ['C6','B5','Bb5','A5','G#5','G5','F#5','F5','E5','Eb5','D5','C#5','C5','B4','Bb4','A4']),1.1,-.4); c.part(th,35,'A5:4',.6); hit(c,snr,35,[0],1.); swell(c,36,0,.7); return c

def the_emperor():                                     # Everything he has been humming since Reel 1, at last with the whole orchestra, an organ and no restraint
    c=Cue(152,38); CH=['D4 F4 A4','Bb3 D4 F4','G3 Bb3 E4','A3 C#4 G4','D4 F4 A4','F4 Ab4 C5','E4 G4 Bb4','A3 C#4 G4']; LO=['D3 A2','Bb2 F3','G2 D3','A2 E3','D3 A2','F3 C3','E3 Bb2','A2 E3']
    T='D5>:.5 D5:.5 A5>:1 G#5:.5 D6>:1.5 | C6:.5 Bb5:.5 A5:.5 G5:.5 F5>:2 | E5>:.5 E5:.5 Bb5>:1 A5:.5 E6>:1.5 | D6:.5 C#6:.5 Bb5:.5 G5:.5 E5>:2 | F5>:.5 F5:.5 D6>:1 C#6:.5 F6>:1.5 | Eb6:.5 C6:.5 Ab5:.5 F5:.5 C6>:2 | Bb5>:1 G5:1 E6>:1 C#6:1 | A5>:1 G5:.5 F5:.5 E5:1 C#5:1'
    def drive(b,n,v=1.,k=0,big=False):
        for i in range(n):
            a,d=LO[i%8].split(); ch=CH[i%8]; m=ch.split(); c.part(vls,b+i,f'{m[0]}>:.25 {m[1]}:.25 {m[2]}:.25 {m[1]}:.25 '*4,.75*v,.1,up=k); c.part(vcs,b+i,f'{a}>:.5 {a}:.5 {d}:.5 {a}:.5 {a}>:.5 {a}:.5 {d}:.5 {a}:.5',1.1*v,.4,up=k); c.part(cbs,b+i,f'{a}>:1 {d}:1 {a}>:1 {d}:1',1.1*v,.45,up=k); hit(c,bd,b+i,[0,1.5,2],.8*v); hit(c,sn,b+i,[1,3],.5*v,-.1); hit(c,snl,b+i,[.5,.75,1.5,2.5,2.75,3.5],.5*v,-.1)
            if big: c.part(tbs,b+i,f'[{ch}]>:.5 r:1 [{ch}]:.5 [{ch}]>:.5 r:.5 [{ch}]:1',.9*v,.3,up=k-12 if m[0][-1]=='4' else k); c.part(tu,b+i,f'{a}>:1.5 r:.5 {d}>:1 r:1',1.*v,.4,up=k); c.part(timp,b+i,f'{a}>:.5 {a}:.5 r:.5 {a}:.5 {d}>:1 r:1',.8*v,up=k); c.part(org,b+i,f'[{ch}]:4',.42*v,up=k)
    zorvane(c,0,1.15,1.5); zorvane(c,1,1.15,1.5); c.part(org,0,'[D3 A3 D4 F4]:4 | [Eb3 Bb3 Eb4 F#4]:4',.8); hit(c,bd,0,[0,1,2.5]); hit(c,bd,1,[0,1,2.5]); hit(c,tam,0,[2.5],.7); hit(c,crash,1,[2.5]); c.part(roll,0,'A2:8',.9)
    drive(2,8,.95); c.part(hn,2,T,1.1,-.4,up=-12); c.part(tb,2,T,.7,.3,up=-12); hit(c,crash,2,[0])
    drive(10,8,1.05,0,True); [c.part(i,10,T,v,p,up=u) for i,u,v,p in ((vln,0,1.15,-.45),(tp,-12,1.05,-.2),(pic,0,.3,.3),(xy,0,.35,.5))]; hit(c,crash,10,[0]); hit(c,crashm,14,[0],.7)
    # He is tiny. Two bars of bassoon. Then he is not
    N='D3:.5 A3:.5 G#3:.5 D4:.5 C#4:.5 Bb3:.5 A3:.5 F3:.5'; c.part(bns,18,N+' | '+N,1.2,.3); c.part(clst,18,N+' | '+N,.7,-.2,up=24); c.part(pic,19,'r:2 D6:.25 Eb6:.25 E6:.25 F6:.25 F#6:.25 G6:.25 G#6:.25 A6:.25',.8,.3); c.part(vpz,18,'D4:1 A4:1 D4:1 A4:1 | D4:1 A4:1 D4:1 r:1',.8,.1)
    for i in range(4): b=20+i; c.part(tu,b,['D2>:2 D2>:2','Eb2>:2 Eb2>:2','E2>:2 E2>:2','F2>:1 F2>:1 F#2>:1 G2>:1'][i],1.4,.4); c.part(tbs,b,['[D2 A2 D3]>:1 r:1 [D2 A2 D3]>:1 r:1','[Eb2 Bb2 Eb3]>:1 r:1 [Eb2 Bb2 Eb3]>:1 r:1','[E2 B2 E3]>:1 r:1 [E2 B2 E3]>:1 r:1','[F2 C3 F3]>:1 [F2 C3 F3]>:1 [F#2 C#3 F#3]>:1 [G2 D3 G3]>:1'][i],1.2,.3); hit(c,bd,b,[0,2] if i<3 else [0,1,2,3],1.3); hit(c,tam,b,[0],.4) if i%2==0 else None; c.part(vtr,b,['[D5 F5 G#5 B5]:4','[Eb5 F#5 A5 C6]:4','[E5 G5 Bb5 C#6]:4','[F5 G#5 B5 D6]:4'][i],.6+.12*i,-.4); c.part(th,b,['D6:4','Eb6:4','E6:4','F6:2 G6:2'][i],.6); c.part(org,b,['[D3 G#3 B3]:4','[Eb3 A3 C4]:4','[E3 Bb3 C#4]:4','[F3 B3 D4]:4'][i],.6)
    swell(c,24,0); drive(24,8,1.12,2,True); hit(c,crash,24,[0]); hit(c,tam,24,[0],.6); [c.part(i,24,T,v,p,up=u+2) for i,u,v,p in ((vln,0,1.2,-.45),(tp,-12,1.1,-.2),(hn,-12,1.1,-.4),(tb,-24,1.,.3),(pic,0,.3,.3))]; hit(c,crashm,28,[0],.8)
    for i in range(4): ch=['C4 Eb4 F#4 A4','C#4 E4 G4 Bb4','D4 F4 G#4 B4','Eb4 F#4 A4 C5'][i]; b=32+i; c.part(tps,b,f'[{ch}]>:.5 [{ch}]:.25 [{ch}]:.25 [{ch}]>:.5 [{ch}]:.25 [{ch}]:.25 [{ch}]>:.5 [{ch}]:.25 [{ch}]:.25 [{ch}]>:1',.9+.06*i,-.2); c.part(tbs,b,f'[{ch}]>:1 r:1 [{ch}]>:1 r:1',1.,.3,up=-12); c.part(vtr,b,f'[{ch}]:4',.7+.1*i,-.4,up=12); c.part(org,b,f'[{ch}]:4',.5+.08*i); hit(c,bd,b,[0,1,2,3],.8); c.part(roll,b,'A2:4',.5+.12*i); hit(c,snl,b,[0,.5,.75,1,1.5,1.75,2,2.5,2.75,3,3.25,3.5,3.75],.7,-.1)
    zorvane(c,36,1.2,1.5); c.part(org,36,'[D3 A3 D4 F4]:4 | [C#3 G3 A3 E4]:4',.9); hit(c,crash,36,[0]); hit(c,bd,36,[0,1,2.5]); c.part(vln,37,'A4:.25 Bb4:.25 B4:.25 C5:.25 C#5:.25 D5:.25 Eb5:.25 E5:.25 F5:.25 F#5:.25 G5:.25 G#5:.25 A5:.25 Bb5:.25 B5:.25 C#6:.25',1.15,-.4); c.part(roll,36,'A2:8',1.); hit(c,snr,37,[0],1.); swell(c,38,0,.9); return c

def credits():                                         # The melodrama, now a slightly drunk waltz in D major
    c=Cue(150,32,3); T='A4:2 D5:1 | F#5:3 | E5:1 D5:1 E5:1 | B4:3 | G4:2 B4:1 | E5:3 | D5:1 C#5:1 B4:1 | A4:3 | A4:2 D5:1 | F#5:3 | A5:1 G5:1 F#5:1 | B5:3 | Bb5:2 G5:1 | F#5:2 D5:1 | E5:1 F#5:1 E5:1 | D5:3'
    B=['D','D','G','G','E','E','A','A','D','D','B','G','G','D','A','D']; CH=['F#4 A4','F#4 A4','B4 D5','B4 D5','G4 B4','G4 B4','G4 C#5','G4 C#5','F#4 A4','F#4 A4','A4 D#5','B4 D5','Bb4 D5','F#4 A4','G4 C#5','F#4 A4']
    for r in (0,16):
        c.part(vln if r else cl,r,T,1.05,-.4,early=.03 if r else 0); c.part(vln if r else fl,r,T,.7,-.2,up=12); 
        if r: c.part(vc,r,T,.7,.4,up=-12); c.part(th,r,T,.4,up=12); c.part(gl,r,T,.7,.5,up=12)
        for i in range(16): c.part(cbp,r+i,f'{B[i]}{3 if B[i] in "DE" else 2}:3',1.,.4,up=-12 if B[i] in 'DE' else 0); c.part(vpz,r+i,f'r:1 [{CH[i]}]:1 [{CH[i]}]:1',.6,-.3); c.part(vls,r+i,f'r:1 [{CH[i]}]:1 [{CH[i]}]:1',.45,.1,up=-12); 
        hit(c,tri,r+3,[1,2]); hit(c,tri,r+11,[1,2]); c.part(bns,r+7,'A3:1 G3:1 E3:1',.9,.2); c.part(bns,r+15,'D3:1 r:1 r:1',.9,.2)
    c.part(hn,16,'[F#3 A3]:6 [G3 B3]:6 [G3 B3]:6 [G3 C#4]:6 [F#3 A3]:6 [A3 D#4]:3 [B3 D4]:3 [Bb3 D4]:3 [A3 D4]:3 [G3 C#4]:3 [F#3 A3]:3',.5,-.35); c.gliss(harp,15,0,'A3','A6',3,{9,11,1,2,4,6,7}); c.part(fall,31,'r:2 A3:1',.6,.3)
    return c

def sting(kind):
    c=Cue(96,2,4,3.2)
    if kind=='zorvane': zorvane(c,0,1.1,2.5); c.part(org,0,'r:2.5 [D3 A3 D4 F4 G#4]:3',.9); hit(c,bd,0,[0,1,2.5]); hit(c,tam,0,[2.5],.8); c.part(vtr,0,'r:2.5 [D6 G#5]:3',.8,-.4); c.part(timp,0,'D3>:.5 D3:.5 A2>:1.5 D3>:2',1.1)
    if kind=='cut': c.part(vtr,0,' '.join(f'[{a} {b}]:.25' for a,b in (('D6','G#5'),('C#6','G5'),('C6','F#5'),('B5','F5'),('Bb5','E5'),('A5','Eb5'),('G#5','D5'),('G5','C#5'),('F#5','C5'),('F5','B4')))+' r:.5',1.,-.4); c.part(fall,0,'r:1.5 A3>:1',1.2,.3); c.part(tbs,0,'r:3 [D2 G#2 D3]>:1',1.2,.3); hit(c,tam,0,[3]); hit(c,bd,0,[3],1.2); c.part(timp,0,'r:3 D3>:1',1.2); c.part(vct,0,'r:3 [D2 A2]:2',.8)
    if kind=='clear': c.part(tp,0,'[A4 D5 F#5]>:.5 [A4 D5 F#5]:.25 [A4 D5 F#5]:.25 [B4 D5 G5]>:1 [A4 C#5 E5]:1 [A4 D5 F#5]>:3',1.05,-.2); c.part(hn,0,'[D4 F#4]>:.5 [D4 F#4]:.5 [D4 G4]:1 [C#4 A3]:1 [D4 F#4 A3]:3',.9,-.4); c.part(tb,0,'[D3 A3]>:1 G3:1 A3:1 [D3 A3]:3',1.,.3); c.part(tu,0,'D3:1 G2:1 A2:1 D2:3',1.,.4); c.part(vln,0,'r:2 A5:.25 B5:.25 C#6:.25 D6:.25 F#6:3',1.,-.4); c.gliss(harp,0,1.4,'D3','D7',1.7,{2,4,6,7,9,11,1}); hit(c,crash,0,[3]); hit(c,bd,0,[0,3]); c.part(timp,0,'D3>:1 r:1 A2:.5 A2:.5 D3>:2',1.); swell(c,0,3,.8)
    if kind.startswith('panel'):
        i=int(kind[-1]); ch=['D3 F3 G#3 B3','Eb3 F#3 A3 C4','F3 G#3 B3 D4 E4'][i]; v=.95+i*.12
        for ins,u,p in ((tbs,0,.3),(tps,12,-.2),(hn,0,-.4)): c.part(ins,0,f'[{ch}]>:{.6+i*.5}',v,p,up=u)
        c.part(vtr,0,f'[{ch}]:{1.2+i}',.8*v,-.4,up=24); c.part(tu,0,f'{["D2","Eb2","F2"][i]}>:{.8+i*.5}',v,.4); c.part(timp,0,'D3>:1',1.2); hit(c,bd,0,[0]); hit(c,crashm if i<2 else crash,0,[0],.9)
    return c
CUES=dict(title=main_title,bay=loading_bay,line=assembly_line,foreman=the_foreman,maple=maple_street,rooftops=over_the_rooftops,mothership=the_mothership,doomtown=doom_town,anthill=up_the_anthill,queen=queen_megatherma,lagoon=lagoon_nine,showboat=the_showboat,gilbert=old_gilbert,castle=castle_brayne,battlements=the_battlements,brayne=baroness_brayne,diner=starlite_diner,drivein=double_feature,dessert=big_dessert,valley=lost_valley,volcano=mount_overhead,regina=her_majesty,midway=the_midway,mirrors=hall_of_mirrors,grin=mister_grin,chase=the_chase,runaway=runaway_wheel,finalcut=the_final_cut,palace=the_palace,jammed=the_jammed,emperor=the_emperor,store=the_store,vault=fur_vault,manager=floor_manager,moon=the_moon,silk=silk_works,selenia=queen_selenia,polar=polar_station,greenhouse=the_greenhouse,understudy=the_understudy,downtown=down_town,electric=the_electric,dolores=miss_devane,credits=credits); STINGS=['zorvane','cut','clear','panel0','panel1','panel2']
def save(name,x,kbps): sf.write(f'{name}.wav',x.T,SR); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{name}.wav','-c:a','libmp3lame','-b:a',f'{kbps}k',f'{name}.mp3'],check=True)
if __name__=='__main__':
    for n in sys.argv[1:] or [*CUES,*STINGS]:
        if n in CUES:
            c=CUES[n](); x=c.mix(); L_=int(round(c.len*SR)); loop=x[:,:L_].copy(); t=x[:,L_:]; loop[:,:t.shape[1]]+=t; loop=np.clip(loop,-.95,.95); p=int(.5*SR); save(n,np.concatenate([loop[:,-p:],loop,loop[:,:p]],1),112); print(n,'loop',round(c.len,4),'s peak %.2f rms %.3f'%(np.abs(loop).max(),np.sqrt((loop**2).mean())),os.path.getsize(n+'.mp3')//1024,'KB',flush=True)
        else:
            c=sting(n); x=c.mix(); e=np.abs(x).max(0); q=np.where(e>.006)[0][-1]; x=x[:,:min(x.shape[1],q+2000)]; f=int(.8*SR); x[:,-f:]*=np.linspace(1,0,f); save(n,x,112); print(n,round(x.shape[1]/SR,2),'s',os.path.getsize(n+'.mp3')//1024,'KB',flush=True)
