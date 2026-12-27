from score import *
def spec(x):
    s=x*np.hanning(len(x)); n=1<<18; return np.abs(np.fft.rfft(s,n)),SR/n
def cents(y,m):
    """Error against the written note: best comb fit over +-14 semitones, then fine."""
    a=int(.1*SR); S,d=spec(y[a:a+int(.55*SR)]); best=None
    for q in np.arange(m-14,m+14.01,.1):
        f=440*2**((q-69)/12); v=0
        for h in range(1,8):
            i=int(f*h/d); w=max(2,int(i*.004)); j=int(f*(h-.5)/d)
            if i+w<len(S): v+=np.log1p(S[i-w:i+w+1].max()/S.max()*50)/h**.4-.5*np.log1p(S[j-w:j+w+1].max()/S.max()*50)/h**.4
        if best is None or v>best[0]: best=(v,q)
    return (best[1]-m)*100
tests=dict(vln=(vln,[62,69,74,81,85]),vtr=(vtr,[69,77,86]),vsp=(vsp,[62,68,74]),vla=(vla,[57,62,69]),vlt=(vlt,[62,68]),vls=(vls,[57,62,67]),vc=(vc,[45,50,57]),vcs=(vcs,[45,50,56]),vcp=(vcp,[50,56]),cb=(cb,[38,45]),cbs=(cbs,[38,44]),cbp=(cbp,[38,44]),hn=(hn,[50,57,62]),tb=(tb,[45,50,57]),tbs=(tbs,[50,56]),tp=(tp,[62,69,74]),tps=(tps,[62,69,74]),tu=(tu,[38,44]),mute=(mute,[64,70]),fl=(fl,[74,81]),pic=(pic,[81,88]),cl=(cl,[62,69,74]),clst=(clst,[69]),ob=(ob,[67,73]),bn=(bn,[50,57]),bns=(bns,[50,56]),harp=(harp,[57,69,81]),xy=(xy,[81,89]),gl=(gl,[86]),org=(org,[50,57,65]))
bad=0
for n,(i,ms) in tests.items():
    e=[round(cents(i.play(m,.8),m)) for m in ms]; f=any(abs(x)>30 for x in e); bad+=f; print(('?? ' if f else 'ok ')+n,e)
print('bad',bad)
for d in range(1,6):
    p=sorted(glob.glob(LIB+f'Percussion/Timpani/Timpani{d}_Hit_v3*'))[0]; x=load(p); a=onset(x,.4)+int(.15*SR); S,df=spec(x[a:a+int(1.2*SR)]); r=[]
    for k in np.argsort(S[:int(600/df)])[::-1][:4000]:
        f=k*df
        if f>50 and all(abs(f-g)>8 for g in r): r.append(f)
        if len(r)==5: break
    print('drum',d,[(round(f,1),round(69+12*np.log2(f/440),1)) for f in r])
# Does the tune stand clear of the band?
for n,bars,T,up in (('title',(4,8),['A4','D5','G5','A#5'],0),('line',(12,14),['D5','A5'],0),('credits',(16,20),['F#5','B4'],0)):
    c=CUES[n](); x=c.mix().mean(0); s=x[int(bars[0]*c.beats*c.b*SR):int(bars[1]*c.beats*c.b*SR)]; S,df=spec(s); e=lambda lo,hi:10*np.log10((S[int(lo/df):int(hi/df)]**2).sum()); print(n,'dB low<200 %.0f | 200-500 %.0f | tune 500-1200 %.0f | 1.2-4k %.0f | 4k+ %.0f'%tuple(e(a,b)-e(60,12000) for a,b in ((60,200),(200,500),(500,1200),(1200,4000),(4000,12000))))
