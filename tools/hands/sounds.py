"""Sounds of what the player does and meets that no pack has (src/js/10d-cues-hands.js says which cue plays them) -> sounds/ali-*.mp3, em-*.mp3, tr-*.mp3
python3 -I tools/hands/sounds.py <folder with the ESC-50 clips> <folder with the library files> <out folder> [names,by,comma]     (needs numpy, scipy, soundfile, ffmpeg)
All made out of real recordings, all CC0 1.0 (licence files read at the source on 29 December 2026); nothing comes from a film or a game.
 ESC-50, github.com/karolpiczak/ESC-50, audio/<name>.wav; its LICENSE file names title, author and [CC0] for each one used here: C below.
 VCSL (Versilian Community Sample Library), github.com/sgossner/VCSL, and VSCO 2 Community Edition, github.com/sgossner/VSCO-2-CE: L below (file names as there, blanks and # written _ and s).
The alien helper: one little mouth for everything he says. Cats asking for something, read faster and slower so that the note goes where it has to (say): a mouth that opens and shuts (form), a purr rolled into it (roll)."""
import sys,os,subprocess,tempfile,numpy as np,soundfile as sf
from scipy.signal import butter,sosfiltfilt,resample_poly
ESC,LIB,OUT=sys.argv[1:4];ONLY=set(sys.argv[4].split(',')) if len(sys.argv)>4 else None;FS=44100
C=dict(cat='2-110011-A-5',       # cat meow, tuberatanka
 mew='5-214759-A-5',mew2='5-214759-B-5',     # Cat meowing x5, peridactyloptrix
 ask='5-177614-A-5',             # 02 Cat Miauing, aminut
 crack='3-103401-A-33',          # kast_extreem_kraken, stijnjobse (an old cupboard)
 pier='5-191497-A-33',           # Creaking pier, morosopher
 leaves='3-94342-A-25',          # Fotsteg i på våta löv, Ryding (steps in wet leaves)
 gulp='3-145387-A-29',           # SwallowingLiquid, timgormly
 wet1='3-164592-A-15',wet2='3-164593-A-15',wet3='3-164594-A-15')     # Water splash 3, 2, 1, Adam_N
L=dict(bone='Trombone_Sustain_F2_v5_1',fall='Trombone_Fall_G2_1',w1='Trombone_Fall_As2_1',      # VSCO 2 CE, OldTrombone
 up='Main_SirenWhistle-005',down='Main_SirenWhistle-002',                                       # VCSL, Siren (a siren whistle, blown)
 oca='ocarina_C5_sustain0')                                                                     # VCSL, Ocarina, Small
_c={}
def raw(p):
    x,s=sf.read(p);x=x if x.ndim==1 else x.mean(1);g=np.gcd(int(s),FS);return resample_poly(x,FS//g,int(s)//g) if s!=FS else x
def filt(x,b,f,n=2):return sosfiltfilt(butter(n,np.array(f)/(FS/2) if np.ndim(f) else min(f,FS*.49)/(FS/2),b,output='sos'),x)
lp=lambda x,f,n=2:filt(x,'low',f,n)
hp=lambda x,f,n=2:filt(x,'high',f,n)
bp=lambda x,a,b,n=2:filt(x,'band',[a,b],n)
def env(x,w=.03):return np.sqrt(np.maximum(lp(x*x,1/w/2,1),1e-12))
def clip(n,a=0,b=99,f=80):
    if n not in _c:_c[n]=raw(f'{ESC}/{C[n]}.wav') if n in C else raw(f'{LIB}/{L[n]}.wav')
    x=hp(_c[n],f)[int(a*FS):int(b*FS)].copy();k=int(.006*FS);x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);return x/np.abs(x).max()
def fade(x,a=.01,b=.05):
    n,m=max(1,int(a*FS)),max(1,int(b*FS));x=x.copy();x[:n]*=np.linspace(0,1,n)**.7;x[-m:]*=np.linspace(1,0,m)**1.3;return x
def put(n,*P):
    """P: (when, sound, how loud)"""
    y=np.zeros(int(n*FS))
    for t,x,g in P:i=int(t*FS);m=min(len(x),len(y)-i);y[i:i+m]+=x[:m]*g
    return y
def curve(P,n):
    """[(time 0..1, value), …] smooth through all"""
    t=np.linspace(0,1,n);a=np.array(P,float);k=np.interp(t,a[:,0],a[:,1]);w=max(3,int(n*.05));q=np.pad(k,w,'edge');return np.convolve(q,np.hanning(2*w+1)/np.hanning(2*w+1).sum(),'same')[w:-w]
def pitch(x,lo,hi):
    """the note at every moment (a normalised autocorrelation; gaps filled from their neighbours)"""
    W,H=1024,220;T=[];F=[];pad=np.concatenate([x,np.zeros(3*W)])
    for i in range(0,len(x),H):
        q=pad[i:i+2*W];r=np.array([np.dot(q[:W],q[k:k+W])/np.sqrt(np.dot(q[:W],q[:W])*np.dot(q[k:k+W],q[k:k+W])+1e-9) for k in range(int(FS/hi),int(FS/lo)+1)]);j=int(r.argmax());T.append(i+W//2);F.append(FS/(int(FS/hi)+j) if r[j]>.8 else np.nan)
    F=np.array(F);ok=~np.isnan(F);F=np.interp(np.arange(len(F)),np.flatnonzero(ok),F[ok]);k=np.ones(7)/7;F=np.convolve(np.pad(F,3,'edge'),k,'valid');return np.interp(np.arange(len(x)),T,F)
_p={}
_r=np.random.default_rng(7)
def say(n,a,b,notes,dur,vib=0,vf=6,lo=350,hi=1000,shake=.012):
    """a piece of a recording (a..b s) read so that it sings `notes` [(0..1, Hz), …] in dur seconds; if it is too short it is read there and back"""
    key=(n,a,b)
    if key not in _p:x=clip(n,a,b,lo*.7);_p[key]=(x/(env(x,.02)+.1*env(x,.02).max()),pitch(x,lo,hi))
    x,p=_p[key];N=int(dur*FS);t=np.arange(N)/FS;f=curve(notes,N)*(1+shake*np.interp(t,np.linspace(0,dur,int(dur*38)+2),_r.normal(size=int(dur*38)+2)))*(1+vib*np.sin(2*np.pi*vf*t)*np.minimum(1,t/dur*2));y=np.zeros(N);pos=0.;d=1;E=len(x)-3
    ps=np.zeros(N)
    for i in range(N):
        ps[i]=pos;pos+=d*f[i]/p[int(pos)]
        if pos>=E:pos=E-1;d=-1
        if pos<=0:pos=0.;d=1
    return np.interp(ps,np.arange(len(x)),x)
def form(x,F,q=2.2,mix=.75):
    """the mouth: a resonance that moves along F [(0..1, Hz), …]"""
    N=len(x);f=curve(F,N);y=np.zeros(N);l=b=0.
    g=2*np.sin(np.pi*np.minimum(f,FS/6.5)/FS);k=1/q
    for i in range(N):l+=g[i]*b;h=x[i]-l-k*b;b+=g[i]*h;y[i]=b
    return y*mix+x*(1-mix)*.5
def roll(x,hz=26,deep=.7,a=0,b=1):
    n=len(x);t=np.arange(n)/FS;w=np.clip((np.linspace(0,1,n)-a)*20,0,1)*np.clip((b-np.linspace(0,1,n))*20,0,1);return x*(1-deep*w*(.5-.5*np.cos(2*np.pi*hz*t)))
def shut(n,a=.012,b=.05,top=.85):
    """how loud through one syllable: opens in a s, holds, shuts in b s"""
    t=np.arange(n)/FS;T=n/FS;return np.minimum(1,t/a)**.7*np.minimum(1,np.maximum(0,(T-t)/b))**.8*(top+(1-top)*np.sin(np.pi*t/T))
LOW=.76                          # how big he is: everything lower by this
def syl(n,a,b,notes,dur,F,vib=0,vf=6,hiss=0,q=2.2,mix=.75,at=.012,rel=.05,rl=None,throat=.3,low=LOW,lo=350,hi=1000,shake=.012):
    f=[(t,h*low) for t,h in notes];F=[(t,h*(.9 if low<1 else 1)) for t,h in F];x=form(say(n,a,b,f,dur,vib,vf,lo,hi,shake),F,q,mix);x/=np.abs(x).max()
    if throat:y=say(n,a,b,[(t,max(300,h/2)) for t,h in f],dur,vib,vf);x+=throat*lp(y,1500)/np.abs(y).max()      # an octave under it, soft: a throat, not a whistle
    if rl:x=roll(x,*rl)
    x=x/np.abs(x).max()*shut(len(x),at,rel)
    if hiss:m=int(.045*FS);h=hp(np.random.default_rng(5).normal(size=m),4200);x[:m]+=h/np.abs(h).max()*hiss*np.hanning(m)   # the z of zib
    return x
def save(n,x,pk=.72,cut=11000):
    if ONLY and n not in ONLY:return
    x=lp(x,cut);x=x/np.abs(x).max()*pk;t=tempfile.mktemp('.wav');sf.write(t,x,FS);o=os.path.join(OUT,n+'.mp3');subprocess.run(['ffmpeg','-v','error','-y','-i',t,'-ac','1','-b:a','64k',o],check=True);os.remove(t);print('%-12s %.2f s %6d bytes'%(n,len(x)/FS,os.path.getsize(o)))
# ---- the alien helper ----
A,B=('cat',.03,.95),('mew',.04,.68)
# glad: two little hops and a rolled one that ends on a question
save('ali-glad1',put(.62,(0,syl(*B,[(0,860),(.5,1240),(1,1180)],.095,[(0,1100),(.5,2300),(1,1500)],hiss=.22),.8),(.13,syl(*B,[(0,980),(.5,1420),(1,1330)],.095,[(0,1100),(.5,2500),(1,1500)],hiss=.2),.9),(.265,syl(*A,[(0,900),(.35,1180),(.7,1620),(1,1500)],.30,[(0,900),(.4,1700),(.75,2700),(1,1900)],rl=(27,.75,0,.55),rel=.08),1)))
save('ali-glad2',put(.50,(0,syl(*A,[(0,820),(.6,1500),(1,1720)],.24,[(0,850),(.6,2200),(1,2700)],rel=.04),.95),(.275,syl(*B,[(0,1750),(.4,1980),(1,1780)],.12,[(0,1600),(.4,2900),(1,1700)],hiss=.15,rel=.05),.85)))
save('ali-glad3',put(.56,(0,syl(*B,[(0,1180),(.3,1300),(1,1050)],.12,[(0,1500),(.35,2600),(1,1100)],hiss=.3),.9),(.165,syl(*B,[(0,1320),(.3,1480),(1,1240)],.12,[(0,1500),(.35,2700),(1,1200)],hiss=.3),.95),(.34,syl(*A,[(0,1100),(.5,1240),(1,1560)],.19,[(0,900),(.6,1900),(1,2600)],rel=.06),.8)))
# sad: one long falling mew with a shake in it, and a small one after
save('ali-sad',put(1.12,(0,syl(*A,[(0,980),(.18,1220),(.5,1020),(1,640)],.70,[(0,900),(.2,1900),(.6,1200),(1,750)],vib=.03,vf=6.2,rel=.18),1),(.79,syl(*A,[(0,760),(.4,800),(1,600)],.26,[(0,800),(.4,1150),(1,700)],vib=.02,rel=.12,mix=.9),.6)))
# asking: soft, and up at the end
save('ali-ask',put(.66,(0,syl(*B,[(0,900),(.4,960),(1,820)],.16,[(0,900),(.4,1700),(1,900)]),.7),(.21,syl(*A,[(0,820),(.45,900),(1,1500)],.38,[(0,850),(.45,1500),(1,2500)],vib=.012,rel=.09),1)))
# a warning: three short rough barks, the last one higher
save('ali-warn',put(.62,*[(t,syl(*B,[(0,h*1.12),(.3,h),(1,h*.68)],d,[(0,1500),(.3,2700),(1,1300)],rl=(78,.55),at=.006,rel=.035,q=1.8),g) for t,h,d,g in((0,1420,.10,.85),(.15,1420,.10,.9),(.31,1720,.19,1))]))
# hurt: a yelp that sinks
save('ali-hurt',put(.42,(0,syl(*B,[(0,1500),(.25,2050),(1,1150)],.15,[(0,1700),(.3,3000),(1,1400)],at=.004,rel=.03),1),(.165,syl(*A,[(0,1000),(.3,960),(1,640)],.20,[(0,1300),(1,750)],rel=.09),.6)))
# busy: he hums to himself, mouth shut
save('ali-busy',lp(put(.60,(0,syl(*A,[(0,700),(.5,790),(1,740)],.13,[(0,700),(.5,950),(1,700)],mix=1),.9),(.165,syl(*A,[(0,620),(.5,680),(1,640)],.12,[(0,700),(.5,900),(1,700)],mix=1),.8),(.32,syl(*A,[(0,760),(.5,900),(1,860)],.22,[(0,700),(.6,1200),(1,800)],mix=1,rel=.08),1)),2600),.6)
# his travelling tune (12r): one long note of a small ocarina, C6; the game reads it faster or slower for each note
x=clip('oca',.0,1.35,300);save('ali-note',fade(x*np.minimum(1,.55+np.arange(len(x))/FS*3),.035,.25),.6)
# ---- the emote, falls, a blackout (13zy-moves, 12q6, 12q7) ----
# ah-OO-gah: a trombone made to bark like an old car's klaxon
def horn(k=1):
    a=syl('bone',.3,3.0,[(0,238*k),(.4,215*k),(1,170*k)],.15,[(0,700),(.4,1150),(1,600)],q=1.6,mix=.6,at=.01,rel=.03,low=1,lo=120,hi=300,throat=0)
    b=syl('bone',.3,3.0,[(0,196*k),(.32,352*k),(.75,372*k),(1,330*k)],.25,[(0,450),(.4,1000),(1,820)],q=1.6,mix=.6,at=.02,rel=.03,low=1,lo=120,hi=300,throat=0)
    c=syl('bone',.3,3.0,[(0,330*k),(.3,280*k),(1,168*k)],.17,[(0,850),(.35,1500),(1,650)],q=1.6,mix=.6,at=.008,rel=.07,low=1,lo=120,hi=300,throat=0)
    return put(.62,(0,a,.8),(.155,b,1),(.405,c,.9))
save('em-ahooga',horn(),.75,7000)
# something shoots up / something drops: a siren whistle, blown (its hiss under 200 Hz cut)
u=clip('up',.02,.46,230);save('em-up',fade(u/(env(u,.05)+.25),.015,.12),.6)
d=say('down',.55,2.45,[(0,1250),(.12,1330),(1,330)],.56,lo=390,hi=1600,shake=0);save('em-down',fade(hp(d,250),.012,.07),.6)
# wah, wah, wah, waaah
def wah(f,dur,g,end=.93,vib=0):return syl('bone',.3,3.2,[(0,f*.97),(.12,f),(.6,f),(1,f*end)],dur,[(0,420),(.35,1250),(1,430)],vib=vib,vf=6.4,q=1.5,mix=.7,at=.02,rel=.05,low=1,lo=120,hi=300,throat=0,shake=.002)*g
save('em-wah',put(1.62,(0,wah(233,.17,.8),1),(.20,wah(220,.17,.82),1),(.40,wah(208,.17,.85),1),(.60,wah(196,.92,1,.80,.022),1)),.72,6500)
# a mouthful of medicine: three gulps
g=[clip('gulp',a,a+.19,130) for a in(1.67,3.03,4.38)];save('bd-gulps',put(.62,(0,fade(g[0],.004,.03),1),(.14,fade(np.interp(np.arange(0,len(g[1])-1,1.12),np.arange(len(g[1])),g[1]),.004,.03),.95),(.28,fade(np.interp(np.arange(0,len(g[2])-1,.92),np.arange(len(g[2])),g[2]),.004,.05),1)),.75)
# ---- water that hits something (12y) ----
for i,(n,a,b,k) in enumerate((('wet1',.095,.50,.40),('wet2',.108,.62,.72),('wet3',.138,.60,.56))):save('wa-splat%d'%(i+1),fade(clip(n,a,b,130),.003,.08),k)
# ---- a tree (12c): it gives way, groans over and comes down with everything on it ----
def slow(x,r):return np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
def wash(n,seed):x=hp(np.concatenate([clip('leaves',.3,2.6),clip('leaves',2.7,4.9)]),900);x=x/(env(x,.08)+.1);i=int((seed*.61%1)*(len(x)-int(n*FS)-1));return x[i:i+int(n*FS)]/8
n=1.34;t=np.arange(int(n*FS))/FS
save('tr-fall',put(n,(0,fade(slow(clip('crack',1.98,2.52,150),.72),.004,.1),.95),(.42,fade(slow(clip('pier',3.18,4.02,120),.86),.12,.08),.85),(.70,fade(slow(clip('crack',3.62,4.12,150),.82),.05,.1),.8))+wash(n,.3)*np.clip((t-.35)/.95,0,1)**1.6*.9,.72,9000)
