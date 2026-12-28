"""What each monster says when you hit it, and the last thing it ever says. Only the ones that were sharing a noise."""
from fx import *
from voice import voice, room
Z=lambda s: np.zeros(int(s*SR))
def v(s,p,m,l=((0,0),(.06,1),(.6,.8),(1,0)),**k): return voice(s,p,m,list(l),**k)
def tin(x,f=97,mix=.6): return band(dirt(x*(1-mix)+mix*ring(x,f)*1.4,2.2),260,5200)
def rundown(x,to=.25):
    """The power goes, and the tape goes with it."""
    n=len(x); r=np.linspace(1,to,int(n*1.6)); i=np.cumsum(r); i=i[i<n-1]; return np.interp(i,np.arange(n),x)
def wet(x,rate=23,seed=0): t=np.arange(len(x))/SR; return x*(.45+.55*np.abs(np.sin(tau*(rate+7*np.sin(tau*2.3*t+seed))*t)))
def bits(n,s,seed): return rubble(n,s,.9,2.1,seed=seed)
def fadeout(x): return x*np.linspace(1,0,len(x))
HIT={}; DIE={}
# ---- Reel 1: machines with jobs
HIT['robot']=lambda k: mixd((raw(M+'metal_hit*',k,1.25+.1*k,s=.2),.9,0),(tin(v(.2,[(0,260+30*k),(1,180)],[(0,'o'),(1,'e')],wobble=0,throat=.8,seed=k),83),.9,.02))
DIE['robot']=lambda k: mixd((thud(.5,70,5),.9,0),(rundown(tin(v(.8,[(0,310),(.3,240),(1,120)],[(0,'e'),(.4,'a'),(1,'u')],wobble=0,throat=.8,seed=9+k),71),.22),1,.03),(bits(7,.6,k),.6,.1),(boing(.5,240,13,.4),.4,.7))
HIT['trolley']=lambda k: mixd((china(.35,5,20+k),1,0),(raw(M+'metal_hit*',k,1.7,s=.15),.5,0))
DIE['trolley']=lambda k: mixd((china(1.2,26,30+k),1,0),(kettle(1.,1900,500)*env(1.,.02,.5),.55,.05),(thud(.4,95,4),.7,0),(china(.5,4,40+k),.7,1.0))
HIT['drone']=lambda k: mixd((osc(curve(.18,(0,1500+140*k),(.5,2300),(1,1200)),fm=.9)*env(.18,.003,.07),1,0),(glass(.05,2,50+k),.5,0))
DIE['drone']=lambda k: mixd((osc(curve(.9,(0,1900),(.2,2500),(1,140))*(1+.08*np.sin(tau*21*T(.9))),fm=1.1)*env(.9,.01,.6),1,0),(glass(.4,10,60+k),.8,.55),(thud(.3,100),.6,.72))
# ---- Reel 2: gnomes and garden tools
HIT['greebly']=lambda k: v(.17,[(0,620+60*k),(.4,1000),(1,700)],[(0,'i'),(1,'a')],throat=1.75,strain=.2,seed=70+k)
DIE['greebly']=lambda k: mixd((v(.55,[(0,900+80*k),(.25,1150),(1,330)],[(0,'i'),(.4,'a'),(1,'u')],throat=1.75,strain=.25,shake=(13,.06),seed=74+k),1,0),(squelch(.3,k),.8,.4))
HIT['mower']=lambda k: mixd((raw(M+'metal_hit*',k+2,1.1,s=.2),.9,0),(motor(.25,95+12*k)*env(.25,.004,.1),.8,.02))
DIE['mower']=lambda k: mixd(*[(motor(.16,120-16*i)*env(.16,.004,.07),1-.12*i,.02+i*(.13+.03*i)) for i in range(5)],(v(.6,[(0,190),(1,70)],[(0,'r'),(1,'u')],throat=.7,strain=.5,seed=80+k),.6,.2),(thud(.5,60,6),1.1,1.15),(bits(8,.5,82+k),.7,1.15))
HIT['scout']=lambda k: osc(curve(.22,(0,880+90*k),(.5,1320),(1,990))*(1+.03*np.sin(tau*14*T(.22))),fm=.35)*env(.22,.01,.12)
DIE['scout']=lambda k: mixd((osc(curve(1.1,(0,1250),(.15,1700),(1,160))*(1+.07*np.sin(tau*(7+9*T(1.1))*T(1.1))),fm=.4)*env(1.1,.02,.8),1,0),(raw(M+'metal_hit*',k,.8,s=.5),.8,.95),(bits(5,.4,86+k),.5,1.))
# ---- Reel 3: legs
HIT['ant']=lambda k: mixd((ticks(.16,60,2600+300*k,90+k),1,0),(shriek(.14,91+k,1900),.55,.01))
DIE['ant']=lambda k: mixd((shriek(.55,94+k,2300),.9,0),(squelch(.35,k),.9,.22),(fadeout(ticks(.6,26,1700,96+k)),.6,.45))
HIT['scorpion']=lambda k: mixd((ticks(.2,90,900+120*k,98+k),1,0),(beast(.2,170,240,100+k),.6,0))
DIE['scorpion']=lambda k: mixd((beast(.8,260,420,102+k,29,.9),1,0),(ticks(.7,44,800,104+k),.8,.1),(thud(.5,58,5),1,.7),(squelch(.4,k),.7,.72))
# ---- Reel 4: damp
HIT['gill']=lambda k: wet(v(.26,[(0,170+20*k),(1,120)],[(0,'o'),(1,'u')],throat=.8,strain=.5,seed=110+k),31,k)
DIE['gill']=lambda k: mixd((wet(v(.9,[(0,260),(.2,320),(1,70)],[(0,'a'),(.4,'o'),(1,'u')],throat=.78,strain=.6,sub=.5,seed=114+k),17,k),1,0),(np.pad(drops(.7,9,116+k),(0,10)),.7,.45),(slosh(.5,300,1100,240),.7,.7))
HIT['lily']=lambda k: mixd((squelch(.2,k),1,0),(v(.2,[(0,420),(1,300+30*k)],[(0,'m'),(1,'m')],throat=1.3,strain=.2,seed=118+k),.8,0))
DIE['lily']=lambda k: mixd((v(.75,[(0,520),(.3,610),(1,150)],[(0,'a'),(.5,'o'),(1,'m')],throat=1.25,strain=.3,shake=(5,.05),seed=122+k),1,0),(balloonrub(.6,700,180,124+k),.35,.2),(squelch(.4,k+1),.8,.55))
# ---- Reel 5
HIT['bat']=lambda k: shriek(.1,130+k,3300)
DIE['bat']=lambda k: mixd((shriek(.45,134+k,3900),1,0),*[(sweep(hiss(.07),curve(.07,(0,500),(1,1200)),3)*env(.07,.02,.03),.5,.12+.07*i) for i in range(5)],(thud(.2,170),.7,.52))
# ---- Reel 6: too cool to be hit
HIT['greaser']=lambda k: v(.28,[(0,150+16*k),(.3,230),(1,150)],[(0,'a'),(1,'w')],throat=1.02,strain=.06,breath=.2,seed=140+k)
DIE['greaser']=lambda k: mixd((v(1.0,[(0,170),(.25,300),(.5,240),(1,105)],[(0,'a'),(.35,'a'),(.7,'o'),(1,'m')],((0,0),(.08,1),(.5,.9),(1,0)),throat=1.02,strain=.08,breath=.15,seed=144+k),1,0),(china(.4,3,146+k),.35,.85))
# ---- Reel 7: teeth
HIT['raptor']=lambda k: mixd((beast(.24,420+40*k,640,150+k,26,.8),1,0),(v(.2,[(0,520),(1,380)],[(0,'a'),(1,'i')],throat=1.2,strain=.6,seed=150+k),.6,0))
DIE['raptor']=lambda k: mixd((beast(.95,520,980,154+k,31,.9),1,0),(v(.9,[(0,700),(.2,1150),(1,240)],[(0,'i'),(.3,'a'),(1,'o')],throat=1.15,strain=.6,sub=[(0,0),(.5,.6),(1,.6)],seed=156+k),.9,.02),(thud(.4,75,5),1,.85))
HIT['ptero']=lambda k: v(.2,[(0,900+90*k),(.3,1400),(1,1050)],[(0,'a'),(1,'e')],throat=1.45,strain=.55,seed=160+k)
DIE['ptero']=lambda k: mixd((v(1.1,[(0,1100),(.15,1750),(1,420)],[(0,'a'),(.6,'e'),(1,'o')],((0,0),(.04,1),(.5,.7),(1,.1)),throat=1.4,strain=.5,sub=.35,shake=(9,.05),seed=164+k),1,0),(thud(.4,90,5),.9,1.05),(china(.2,1,166+k),.2,1.1))
# ---- Reel 8, 10: a clockwork horse, and a great many knees
HIT['horse']=lambda k: mixd((klok(k,.9),1,0),(whinny(.22,620+50*k,170+k),.6,.01))
DIE['horse']=lambda k: mixd((rundown(whinny(1.,760,174+k),.18),1,0),(rundown(pipes(.8,[523,659,784],6),.2),.5,.1),(klok(1,.5),.9,1.25),(bits(6,.5,176+k),.6,1.27))
HIT['spider']=lambda k: mixd((sweep(hiss(.18),curve(.18,(0,5200),(1,2600)),3)*env(.18,.004,.08),1,0),(ticks(.15,70,1500+150*k,180+k),.7,0))
DIE['spider']=lambda k: mixd((sweep(hiss(.8),curve(.8,(0,2600),(.2,6200),(1,900)),3)*env(.8,.02,.4),1,0),(v(.6,[(0,480),(1,190)],[(0,'i'),(1,'r')],throat=1.6,strain=.7,breath=.4,seed=184+k),.7,.05),(squelch(.35,k),.9,.4),*[(klok(i,2.2),.3,.6+.06*i) for i in range(8)])
# ---- Reel 12, 13: very small artillery, and staff
HIT['tread']=lambda k: mixd((raw(M+'metal_hit*',k,2.6,s=.09),1,0),(osc(curve(.09,(0,900),(1,1300+100*k)),'square',fm=.6)*env(.09,.004,.05),.35,.01))
DIE['tread']=lambda k: mixd((thud(.22,190,4),1,0),(osc(curve(.5,(0,2300),(1,480)),fm=.3)*env(.5,.02,.35),.6,.03),(bits(4,.25,190+k),.7,.06),(v(.3,[(0,900),(1,620)],[(0,'o'),(1,'u')],throat=2.1,seed=192+k),.6,.3))
HIT['usher']=lambda k: v(.2,[(0,430+40*k),(.3,640),(1,470)],[(0,'e'),(1,'i')],throat=1.35,strain=.1,seed=196+k)
DIE['usher']=lambda k: mixd((v(.85,[(0,560),(.2,900),(1,260)],[(0,'i'),(.3,'a'),(1,'o')],throat=1.32,strain=.15,shake=(7,.05),seed=200+k),1,0),(china(.6,8,202+k),.5,.35),(pipes(.35,[1980,2110],27)*env(.35,.02,.2),.4,.8))
# ---- Second go at three of them. Less buzz, more throat
def neigh(s,f,seed,**q): t=T(s); x=voice(s,[(0,f*.9),(.16,f*1.55),(.5,f*1.15),(1,f*.6)],[(0,'i'),(.3,'e'),(1,'a')],[(0,0),(.07,1),(.6,.75),(1,0)],throat=.82,breath=[(0,.15),(1,.5)],strain=.12,shake=(11,.09),seed=seed,**q); return x*(.72+.28*np.sin(tau*11*t))
def musicbox(notes,gaps,seed=0): return mixd(*[(osc(np.full(int(.5*SR),f))*env(.5,.002,.16)+.4*osc(np.full(int(.5*SR),f*3.01))*env(.5,.001,.05),1,sum(gaps[:i])) for i,f in enumerate(notes)])
def cork(k=0): return mixd((osc(curve(.06,(0,380),(1,900+80*k)))*env(.06,.001,.03),1,0),(band(hiss(.02),900,5000)*env(.02,.0005,.006),.6,0))
TAKE=dict(a=({},{}),b=({},{})); H,D=TAKE['a']
# a: a big throat with a rasp in it, then nothing but the rasp
H['raptor']=lambda k: mixd((v(.2,[(0,330+30*k),(.25,470),(1,260)],[(0,'a'),(1,'o')],((0,0),(.05,1),(.5,.6),(1,0)),throat=.86,strain=.4,sub=.5,press=.8,seed=400+k),1,0),(band(hiss(.16),1200,4200)*env(.16,.004,.05),.22,0))
D['raptor']=lambda k: mixd((v(.75,[(0,480),(.12,760),(.5,430),(1,190)],[(0,'e'),(.3,'a'),(1,'o')],((0,0),(.05,1),(.6,.7),(1,0)),throat=.86,strain=.35,sub=[(0,.1),(.4,.6),(1,.8)],press=.8,seed=404+k),1,0),(v(.6,[(0,46),(1,24)],[(0,'o'),(1,'u')],((0,0),(.1,.6),(1,0)),throat=.7,press=.95,strain=.1,seed=406+k),.7,.62),(thud(.4,64,4),.9,1.0))
H['horse']=lambda k: mixd((klok(k,.8),.9,0),(neigh(.24,430+40*k,410+k),.8,.015))
D['horse']=lambda k: mixd((neigh(.7,500,414+k),1,0),(klok(1,.55),.9,.62),(klok(2,.7),.7,.74),(klok(0,.45),1.,.9),(musicbox([1047,880,659],[0,.17,.24]),.45,.85))
H['tread']=lambda k: mixd((raw(M+'metal_hit*',k+1,2.1+.2*k,s=.1),1,0),(thud(.08,260),.7,0))
D['tread']=lambda k: mixd((thud(.35,95,5),1.1,0),(band(hiss(.3),180,1800)*env(.3,.002,.09),.8,0),(cork(),1,.2),(osc(curve(.42,(0,700),(.45,1500),(1,900)))*env(.42,.04,.3),.3,.22),(raw(M+'metal_hit*',4,1.5,s=.3),.9,.62),(raw(M+'metal_hit*',2,2.,s=.2),.45,.78))
# b: bird, toy, and a very small brave man inside
H,D=TAKE['b']
H['raptor']=lambda k: v(.22,[(0,620+50*k),(.3,900),(1,560)],[(0,'e'),(1,'a')],((0,0),(.05,1),(.5,.7),(1,0)),throat=1.05,strain=.25,sub=.35,shake=(31,.05),seed=420+k)
D['raptor']=lambda k: mixd((v(.32,[(0,700),(.2,1150),(1,800)],[(0,'e'),(1,'a')],throat=1.05,strain=.25,sub=.3,shake=(29,.05),seed=424+k),1,0),(v(.55,[(0,900),(.15,1050),(1,300)],[(0,'a'),(1,'o')],((0,0),(.06,.85),(.5,.6),(1,0)),throat=1.0,strain=.3,sub=[(0,.2),(1,.8)],shake=(24,.05),seed=426+k),.9,.36),(thud(.35,72,4),.9,.9))
H['horse']=lambda k: mixd((klok(k,.75),1,0),(boing(.2,340+40*k,16,.2),.45,.01))
D['horse']=lambda k: mixd((boing(.6,260,9,.4),.7,0),(klok(1,.5),1.,.02),(musicbox([1319,1175,1047,880,784],[0,.11,.14,.2,.3]),.8,.15),(klok(0,.4),1.1,1.1),(thud(.25,110),.8,1.1))
H['tread']=lambda k: mixd((raw(M+'metal_hit*',k+3,2.4,s=.07),.8,0),(v(.1,[(0,520+60*k),(1,640)],[(0,'o'),(1,'a')],throat=1.6,seed=430+k),.8,.015))
D['tread']=lambda k: mixd((thud(.25,120,4),1,0),(band(hiss(.2),250,2400)*env(.2,.002,.06),.6,0),(v(.6,[(0,560),(.2,820),(1,330)],[(0,'a'),(1,'o')],throat=1.6,breath=.2,seed=434+k),.8,.16),(cork(1),.8,.78),(raw(M+'metal_hit*',4,1.7,s=.25),.7,.8))
HIT.update(TAKE['a'][0]); DIE.update(TAKE['a'][1])
for d in (HIT,DIE,*TAKE['b']):
    for n in list(d): d[n]=(lambda f: lambda k: room(np.asarray(f(k),float),.1))(d[n])
