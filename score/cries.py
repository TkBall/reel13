"""One reel of tape for every voice in the picture: heroes, and monsters when hit and when finished. Run after changing voice.py or monsters.py."""
from monsters import *
from voice import say, HERO
TAKES=dict(jump=3,special=2,hurt=4,fall=2,down=2,cheer=2)
C={}
for w in ('jet','rosa','arjun','chip','eight'):
    for q,n in TAKES.items(): C[f'{w}-{q}']=(-11,[say(w,q,k) for k in range(n)])
for n in HIT: C[f'{n}-hit']=(-13,[HIT[n](k) for k in range(3)]); C[f'{n}-die']=(-9.5,[DIE[n](k) for k in range(2)])
GAP=int(.12*SR); reel=[np.zeros(SR//4)]; reel[0][SR//8]=.95; at=SR//4; index={}
for n,(db,v_) in C.items():
    clips=[]
    for x in v_:
        x=high(np.asarray(x,float),45); lim=np.where(np.abs(x)>np.abs(x).max()*.004)[0]; x=x[max(0,lim[0]-20):lim[-1]+300]; f=min(len(x)//4,int(.05*SR)); x[-f:]*=np.linspace(1,0,f); x=x*10**((db-loudness(x))/20); pk=np.abs(x).max()
        if pk>.9: x=np.tanh(x/.9*1.05)*.9
        assert np.isfinite(x).all(),n; clips.append([round(at/SR,5),round(len(x)/SR,5)]); reel+=[x,np.zeros(GAP)]; at+=len(x)+GAP
    index[n]=clips
y=np.concatenate(reel); sf.write('voices.wav',y,SR); subprocess.run(['ffmpeg','-y','-loglevel','error','-i','voices.wav','-ac','1','-c:a','libmp3lame','-b:a','96k','voices.mp3'],check=True); json.dump(index,open('voices.json','w'),separators=(',',':'))
print(len(index),'voices',sum(map(len,index.values())),'takes, reel %.0fs'%(len(y)/SR),os.path.getsize('voices.mp3')//1024,'KB')
