"""The boss fight song: instrumental hard rock in E minor, 152 bpm. The beat is the boss himself, slapping the stone floor of his hall with his two
hands (the user's wish): 4 bars of slaps alone, 4 with one electric guitar over them, then bass, kit and the solo join, and that part loops.
SLAPS below is the only place where the beat is written: the slaps are played from it, the kit may only hit where a slap is, and the game's hands move by the
table made from it (src/js/13k9-boss-score.js, written at the end; never edit that file). Every sound is a recorded instrument
(CC0, Karoryfer Samples on GitHub): Black And Green Guitars (two real electric guitars, recorded dry), Growlybass (a jazz bass, dry), Big Rusty Drums
(a rock kit with its separate microphones). The guitars are played note by note here (pick, hammer-on, slide, bend, vibrato, palm mute, pinch
harmonic), re-amped through a tube-amp and speaker-cabinet model, then mixed and mastered like a record.
usage: boss_rock.py <samples folder> <out.wav>. See README.md. Intro INTRO bars, then a LOOP-bar loop; loop points are printed."""
import sys,os,re,glob,random,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,sosfiltfilt,resample_poly,fftconvolve,lfilter,iirpeak
from numba import njit
SRC,OUT=sys.argv[1],sys.argv[2];SOLO=sys.argv[3] if len(sys.argv)>3 else ''
FS=44100;BPM=152.;S16=60/BPM/4;BAR=16*S16;INTRO,LOOP=8,36;OVER=2.2;ENDB=INTRO+LOOP+5;TOT=int((ENDB+5)*BAR*FS)   # ENDB: the bar where the separate ending starts
PRE=.05
rnd=random.Random(7);rng=np.random.default_rng(7)
import hashlib;_src=open(__file__).read();_perf=hashlib.md5(_src[:_src.index('# ---------- mix'+'ing ----------')].encode()).hexdigest()[:10];CACHE='/tmp/boss_cache';os.makedirs(CACHE,exist_ok=True)
def keep(name,fn,extra=''):
    """finished tracks are kept on disk, so only what changed is played again"""
    p=f'{CACHE}/{name}-{_perf}-{hashlib.md5(str(extra).encode()).hexdigest()[:8]}.npy'
    if os.path.exists(p):return np.load(p)
    x=np.asarray(fn(),np.float32);np.save(p,x);return x
db=lambda d:10**(d/20)
# ---------- samples ----------
NN={'c':0,'db':1,'d':2,'eb':3,'e':4,'f':5,'gb':6,'g':7,'ab':8,'a':9,'bb':10,'b':11}
_c={}
def load(p):
    if p not in _c:x,fs=sf.read(p);assert fs==FS;_c[p]=x.astype(np.float32)
    return _c[p]
def f0of(x):
    m=x[int(.18*FS):int(.75*FS)].astype(np.float64);m-=m.mean();n=len(m);F=np.fft.rfft(m,2*n);a=np.fft.irfft(F*np.conj(F))[:n]
    return a,n
_t={}
def tuned(p,midi):
    """how far (in semitones) the recording is off its note"""
    if p in _t:return _t[p]
    x=load(p);f=440*2**((midi-69)/12);m=x[int(.15*FS):int(.8*FS)].astype(np.float64)
    if len(m)<.3*FS:_t[p]=0.;return 0.
    m*=np.hanning(len(m));F=np.abs(np.fft.rfft(m,1<<18));best=0;bv=-1
    for c in np.arange(-1.4,1.401,.01):     # wide: a few recordings are labelled a semitone off
        ff=f*2**(c/12);v=sum(F[int(round(ff*h*(1<<18)/FS))]**.5 for h in(1,2,3,4))
        if v>bv:bv=v;best=c
    _t[p]=float(best);return _t[p]
_on={}
def onset(p):
    """seconds from the start of a recording to the pick hitting the string"""
    if p not in _on:x=np.abs(load(p));k=x[:int(.12*FS)].max();_on[p]=max(0.,np.argmax(x>k*.12)/FS-.0022)
    return _on[p]
class Gtr:
    def __init__(s,col):
        s.o={};s.st={};s.h={}
        for f in glob.glob(f'{SRC}/black-and-green-guitars/Samples/{col}/ord/twang_*_f_rr*.wav'):n,o=re.match(r'twang_([a-g]b?)(\d)_f',os.path.basename(f)).groups();s.o.setdefault(NN[n]+12*(int(o)+1)-12,[]).append(f)
        for f in glob.glob(f'{SRC}/black-and-green-guitars/Samples/{col}/stac/staccato_*.wav'):n,o=re.match(r'staccato_([a-g]b?)(\d)',os.path.basename(f)).groups();s.st.setdefault(NN[n]+12*(int(o)+1)-12,[]).append(f)
        for f in glob.glob(f'{SRC}/black-and-green-guitars/Samples/green/hammer/hammer_*.wav'):n,o=re.match(r'hammer_([a-g]b?)(\d)',os.path.basename(f)).groups();s.h.setdefault(NN[n]+12*(int(o)+1)-12,[]).append(f)
        s.last={}
    def pick(s,B,m):
        k=min(B,key=lambda q:(abs(q-m),q));L=sorted(B[k]);i=(s.last.get((id(B),k),rnd.randrange(9))+1)%len(L);s.last[(id(B),k)]=i;return L[i],k
@njit(cache=True)
def warp(x,pos):
    """read x at fractional positions (4-point Hermite)"""
    n=len(x);o=np.zeros(len(pos),np.float32)
    for i in range(len(pos)):
        p=pos[i];k=int(p)
        if k<1 or k+2>=n:continue
        f=p-k;a,b,c,d=x[k-1],x[k],x[k+1],x[k+2];c1=.5*(c-a);c2=a-2.5*b+2*c-.5*d;c3=.5*(d-a)+1.5*(b-c);o[i]=((c3*f+c2)*f+c1)*f+b
    return o
def note(path,k,semi,dur,start=0.,fi=.0008,fo=.012):
    """one note: the recording at pitch curve semi (array, midi numbers) for dur seconds"""
    x=load(path);n=int(dur*FS);s=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(semi)),semi) if len(semi)!=n else semi
    y=warp(x,(start+onset(path))*FS+1+np.cumsum(2.**((s-k-tuned(path,k))/12))-1);a=int(fi*FS);b=min(n//2,int(fo*FS));y[:a]*=np.linspace(0,1,a);y[-b:]*=np.linspace(1,0,b)**1.5;return y
def put(T,t,y,g=1.):
    i=int(round((t+PRE)*FS));j=min(len(T),i+len(y))
    if j>i:T[i:j]+=y[:j-i]*g
# ---------- amp, speaker, effects ----------
@njit(cache=True)
def follow(x,at,rl):
    e=0.;o=np.zeros(len(x),np.float64);a=np.exp(-1/(at*FS));r=np.exp(-1/(rl*FS))
    for i in range(len(x)):
        v=abs(x[i]);c=a if v>e else r;e=c*e+(1-c)*v;o[i]=e
    return o
def comp(x,th,ratio,at,rl,make=0.,knee=6.):
    m=np.abs(x) if x.ndim==1 else np.abs(x).max(1);L=20*np.log10(follow(m,at,rl)+1e-9)-th;g=np.where(L<-knee/2,0,np.where(L>knee/2,L,(L+knee/2)**2/(2*knee)))*(1/ratio-1);g=db(g+make);return x*(g if x.ndim==1 else g[:,None])
def hp(x,f,o=2,fs=FS):return sosfilt(butter(o,f,'high',fs=fs,output='sos'),x,axis=0)
def lp(x,f,o=2,fs=FS):return sosfilt(butter(o,f,'low',fs=fs,output='sos'),x,axis=0)
def peq(x,f,g,q=1.,fs=FS):
    A=10**(g/40);w=2*np.pi*f/fs;al=np.sin(w)/2/q;c=np.cos(w);b=np.array([1+al*A,-2*c,1-al*A]);a=np.array([1+al/A,-2*c,1-al/A]);return lfilter(b/a[0],a/a[0],x,axis=0)
def shelf(x,f,g,hi=True,fs=FS):
    A=10**(g/40);w=2*np.pi*f/fs;c=np.cos(w);al=np.sin(w)/2*np.sqrt(2);s=2*np.sqrt(A)*al;k=1 if hi else -1
    b=np.array([A*((A+1)+k*(A-1)*c+s),-2*k*A*((A-1)+k*(A+1)*c),A*((A+1)+k*(A-1)*c-s)]);a=np.array([(A+1)-k*(A-1)*c+s,2*k*((A-1)-k*(A+1)*c),(A+1)-k*(A-1)*c-s]);return lfilter(b/a[0],a/a[0],x,axis=0)
def cab(kind,seed):
    """a 4x12 with a dynamic microphone up close: its response as a minimum-phase impulse"""
    P={'r':[(20,-40),(50,-16),(75,-4),(105,3),(150,3),(230,0),(380,-4),(600,-5),(850,-3),(1300,0),(1900,3),(2600,5.5),(3300,5.5),(4100,3.5),(4800,0),(5400,-7),(6300,-15),(7600,-22),(10000,-32),(14000,-46),(22050,-70)],
       'l':[(20,-46),(70,-14),(110,-2),(170,1),(280,0),(450,-1),(700,1),(1000,3),(1500,4),(2200,5),(2900,4.5),(3600,2.5),(4400,0),(5100,-6),(6000,-13),(7500,-22),(10000,-34),(14000,-48),(22050,-70)],
       'b':[(20,-30),(45,-3),(70,2),(110,2),(200,0),(400,-3),(800,-1),(1400,2),(2200,2),(3000,-1),(4200,-8),(6000,-18),(9000,-32),(22050,-70)]}[kind]
    n=8192;f=np.arange(n//2+1)*FS/n;q=np.random.default_rng(seed);r=np.interp(np.log2(np.maximum(f,20)),np.arange(4,15,1/7.),q.standard_normal(len(np.arange(4,15,1/7.)))*1.35)*np.clip((f-250)/600,0,1)
    m=np.interp(np.log(np.maximum(f,20)),np.log([p[0] for p in P]),[p[1] for p in P])+r;L=np.log(db(m));c=np.fft.irfft(L,n);w=np.zeros(n);w[0]=1;w[1:n//2]=2;w[n//2]=1;h=np.fft.irfft(np.exp(np.fft.rfft(c*w)),n)[:2048];h*=np.hanning(4096)[2048:]
    return h
def tube(x,bias=.18):x=x+bias;return np.where(x>0,np.tanh(x),np.tanh(x*.82)/.82*.92)-np.tanh(bias)
def amp(x,drive,kind,seed,boost=.7,tight=110,low=0,mid=0,high=0):
    """pedal → three tube gain stages → tone stack → power amp → speaker"""
    U=4;fs=FS*U;y=resample_poly(x.astype(np.float64),U,1);y=hp(y,tight,2,fs)
    od=np.tanh(hp(y,620,1,fs)*9*boost)*.5;y=y*(1-.45*boost)+lp(od,4200,1,fs)*boost
    y=tube(y*drive);y=lp(hp(y,95,1,fs),9500,1,fs);y=tube(y*3.4,.25);y=lp(hp(y,70,1,fs),8500,1,fs);y=tube(y*2.1,.12)
    y=resample_poly(y,1,U);y=peq(y,110,low,.8);y=peq(y,750,mid,.7);y=shelf(y,2600,high);y=np.tanh(y*.9)*1.05
    return fftconvolve(y,cab(kind,seed))[:len(x)]
def plate(sec,pre,bright,seed,lo=220):
    n=int((sec*1.6+pre)*FS);q=np.random.default_rng(seed);t=np.arange(n)/FS;ir=np.zeros((n,2))
    for a,b,k in((lo,900,1.),(900,2800,.92),(2800,6500,.66*bright),(6500,12000,.42*bright)):
        z=sosfilt(butter(2,[a,b],'band',fs=FS,output='sos'),q.standard_normal((n,2)),axis=0);ir+=z*np.exp(-6.9*t/(sec*k+1e-3))[:,None]*(1. if a<2800 else bright)
    ir*=(1-np.exp(-t/.004))[:,None];ir/=np.sqrt((ir**2).sum(0));p=int(pre*FS);return np.vstack([np.zeros((p,2)),ir[:n-p]])
def verb(x,ir):
    x=np.column_stack([x,x]) if x.ndim==1 else x;return np.column_stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)])
def pan(x,p):a=(p+1)*np.pi/4;return np.column_stack([x*np.cos(a),x*np.sin(a)])*np.sqrt(2)*.7071
# ---------- the arrangement: bars → what each player does ----------
E,G,A,Bb,B,C,D=40,43,45,46,47,48,50;SEC=[]     # power chord roots
def riffA(b):
    if b==6:return[(0,6,C,'x'),(6,2,C,'x'),(8,6,D,'x'),(14,2,D,'x')]
    if b==7:return[(0,3,E,'x'),(3,3,E,'x'),(6,2,E,'x'),(8,2,E,'m'),(10,1,E,'m'),(11,1,E,'m'),(12,2,G,'x'),(14,2,A,'x')]
    L=[(0,2,E,'x'),(2,1,E,'m'),(3,1,E,'m'),(4,2,E,'m'),(6,1,E,'m'),(7,1,E,'m')]
    return L+([(8,3,G,'x'),(11,1,E,'m'),(12,4,A,'x')] if b%2==0 else [(8,2,Bb,'x'),(10,2,A,'x'),(12,2,G,'x'),(14,2,D,'x')])
def riffB(b):r=[E,C,G,D,E,C,D,B][b];return[(0,3,r,'x'),(3,3,r,'x')]+[(k,2,r,'x') for k in range(6,16,2)]
def riffC(b):
    r=[E,E,G,A,C,C,D,B][b];L=[]
    for q in range(4):L+=[(q*4,2,r,'x' if q==0 else 'm'),(q*4+2,1,r,'m'),(q*4+3,1,r,'m')]
    return L
def riffK(b):
    if b==3:return[(k,1,E,'m') for k in range(0,12)]+[(12,4,B,'x')]
    return[(0,3,[E,G,E][b],'x'),(3,3,[E,G,Bb][b],'x'),(6,2,[E,A,A][b],'x')]
def riffD(b):
    r=[C,D,E,E,C,D,B,B][b]
    if b==7:return[(0,2,B,'x'),(2,2,B,'x'),(4,2,B,'x'),(6,2,B,'x')]+[(k,1,B,'m') for k in range(8,14)]+[(14,2,D,'x')]
    return[(0,4,r,'x'),(4,2,r,'x'),(6,2,r,'x'),(8,4,r,'x'),(12,2,r,'x'),(14,1,r,'m'),(15,1,r,'m')]
def riffG(b):     # the guitar's entry, over the slaps
    if b==3:return[(0,8,E,'x'),(8,7,D,'x')]
    if b==1:return[(0,3,E,'x'),(3,2,E,'m'),(6,2,D,'x'),(8,3,E,'x'),(11,1,E,'m'),(12,2,Bb,'x'),(14,2,A,'x')]
    return[(0,3,E,'x'),(3,2,E,'m'),(6,2,G,'x'),(8,2,E,'x'),(10,2,E,'m'),(12,4,C if b==2 else A,'x')]
FORM=[('S',4),('G',4),('A',8),('B',8),('C',8),('K',4),('D',8)]
def riffZ(b):return[(0,3,E,'x'),(3,3,G,'x'),(6,2,A,'x'),(8,26,E,'x')] if b==0 else []
RF=dict(N=lambda b:[],S=lambda b:[],Z=riffZ,G=riffG,A=riffA,B=riffB,C=riffC,K=riffK,D=riffD);BARS=[(s,b) for s,n in FORM for b in range(n)];BARS+=[('A',0),('A',1),('A',2),('N',0),('N',1),('Z',0),('Z',1),('Z',2)]
# ---------- the beat: his hands ----------
# per bar: (step, how) with A accent (arm's length high), n normal, r a small quick one in a roll (they swell), B both hands at once. A hand needs two steps
# between its slaps, so a roll that runs into a B stops on step 14
def roll(a,z=15):return[(k,'r') for k in range(a,z)]
def slapbar(s,b):
    X=lambda acc,nrm:sorted([(k,'A') for k in acc]+[(k,'n') for k in nrm])
    if s in'SG':
        L=X((0,8),(3,6,10))+roll(12) if s=='S' and b==3 else X((0,),(3,6))+roll(8) if b==3 else X((0,8,12),(3,6,10)) if b%2==0 else X((0,8,12),(3,6,11,14))
    elif s=='A':L=X((0,3,6),())+roll(8) if b==7 else X((0,4,8,12),(3,6,10)) if b%2==0 else X((0,4,8,12),(3,6,10,14))
    elif s=='B':L=X((0,4),(3,6))+roll(8) if b==7 else X((0,4,8,12),(3,6,10)) if b!=3 else X((0,4,8),(3,6,10))+roll(12)
    elif s=='C':L=X((0,4,8),(2,6,10))+roll(12) if b==7 else X((0,4,8,12),(2,6,10,14)) if b%2==0 else X((0,4,8,12),(2,6,10,14,15))
    elif s=='K':L=roll(0) if b==3 else [(0,'B'),(3,'B'),(6,'B'),(12,'n')]
    elif s=='D':L=X((0,4),())+roll(8) if b==7 else X((0,4,8),(6,))+roll(12) if b==3 else X((0,4,8,12),(6,14))
    elif s=='Z':L=[(0,'B'),(3,'B'),(6,'B'),(8,'B')] if b==0 else []
    else:L=[]
    if L and b==0 and s!='S':L[0]=(0,'B')
    return L
SLAPS=[];_h=1      # (bar, step, hand -1 left 1 right 0 both, kind 1 roll 2 normal 3 accent, how hard 0..1)
for _bar,(_s,_b) in enumerate(BARS):
    _L=slapbar(_s,_b);_r=[k for k,q in _L if q=='r']
    for _k,_q in _L:
        if _q=='B':_o=0;_h=1
        else:_h=-_h;_o=_h
        SLAPS.append((_bar,_k,_o,dict(r=1,n=2,A=3,B=3)[_q],1. if _q in'AB' else .74 if _q=='n' else .5+.34*(_r.index(_k)+1)/len(_r)))
# the solo. (step, length in 16ths, note, how[, extra]) how: p pick, h hammer/pull/legato, s slide in, bN bend up N semitones into it, v wide vibrato, P pinch harmonic
def L16(st,ns,how=None):return[(st+i,1,n,(how[i%len(how)] if how else 'p')) for i,n in enumerate(ns)]
LEAD={
'Z':{0:L16(0,[83,86,83,86,88,86,83,86],'phhphhph')+[(8,25,88,'b2vP')]},
'G':{3:[(0,10,88,'b2vP')]+L16(10,[86,83,81,79,76,74],'phhphh')},
'A':{0:[(0,3,76,'p'),(3,3,79,'p'),(6,2,81,'p'),(8,6,83,'b2v'),(14,2,81,'h')],1:[(0,2,79,'p'),(2,2,81,'h'),(4,2,79,'h'),(6,4,76,'pv'),(10,2,74,'p'),(12,4,76,'sv')],
  2:[(0,3,76,'p'),(3,3,79,'p'),(6,2,81,'p'),(8,4,83,'b2'),(12,4,86,'pv')],3:[(0,8,83,'sv'),(8,2,81,'p'),(10,2,79,'h'),(12,2,76,'p'),(14,2,74,'h')],
  4:[(0,3,76,'p'),(3,3,79,'p'),(6,2,81,'p'),(8,4,83,'b2'),(12,4,88,'sv')],5:[(0,2,86,'p'),(2,2,83,'h'),(4,2,81,'p'),(6,6,83,'b2vP')]+L16(12,[81,79,76,74],'phhp'),
  6:[(0,2,76,'p'),(2,2,79,'h'),(4,6,84,'b1v'),(10,2,83,'h'),(12,2,81,'p'),(14,2,78,'h')],7:[(0,3,79,'p'),(3,3,78,'p'),(6,2,76,'p')]+L16(8,[76,78,79,81,83,84,86,87],'phhphhph')},
'B':{0:[(0,8,88,'pv'),(8,2,86,'h'),(10,2,83,'h'),(12,4,86,'pv')],1:[(0,6,84,'pv'),(6,2,83,'h'),(8,6,79,'pv'),(14,2,81,'h')],2:[(0,8,83,'pv'),(8,2,81,'h'),(10,2,79,'h'),(12,4,83,'pv')],
  3:[(0,6,81,'pv'),(6,2,78,'h'),(8,4,74,'pv')]+L16(12,[76,78,79,81],'phhp'),4:[(0,4,83,'p'),(4,8,88,'sv'),(12,2,86,'p'),(14,2,88,'h')],5:[(0,4,84,'pv'),(4,4,88,'p'),(8,4,86,'pv'),(12,2,84,'p'),(14,2,83,'h')],
  6:[(0,3,81,'p'),(3,3,83,'p'),(6,2,84,'p'),(8,8,86,'pv')],7:[(0,8,87,'pv')]+L16(8,[83,81,78,75,78,81,83,87],'phhpphhp')},
'C':{0:L16(0,[88,83,79]*5+[88],'phh'),1:L16(0,[86,83,79]*5+[86],'phh'),2:L16(0,[86,83,79]*2+[91-12,83,86]*3+[83],'phh'),3:L16(0,[88,84,81]*5+[88],'phh'),
  4:L16(0,[64,66,67,66,67,69,67,69,71,69,71,72,71,72,74,72],'p'),5:L16(0,[74,76,74,76,78,76,78,79,78,79,81,79,81,83,81,83],'p'),6:L16(0,[86,84,83,81,83,81,79,78,81,79,78,76,79,78,76,74],'p'),
  7:L16(0,[75,78,81,83,84,83,81,78,75,78,81,84,87,84,81,78],'pphp')},
'K':{0:[(8,2,83,'b2P')]+L16(10,[79,76,74,76,79,76],'phpphh'),1:[(8,4,88,'b2vP')]+L16(12,[86,83,81,79],'phph'),2:L16(8,[82,81,79,76,79,76,74,71],'phhpphhp'),3:L16(0,[79]*4+[80]*4+[81]*4+[82]*4,'p')},
'D':{0:[(0,12,88,'b2vP'),(12,2,86,'p'),(14,2,84,'h')],1:[(0,8,86,'pv'),(8,2,81,'p'),(10,2,83,'h'),(12,2,84,'p'),(14,2,86,'h')],2:[(0,4,88,'pv'),(4,2,83,'p'),(6,2,79,'h'),(8,4,88,'b2v')]+L16(12,[86,83,79,76],'phph'),
  3:[(0,2,79,'p'),(2,2,81,'h'),(4,12,83,'b2vP')],4:L16(0,[84,79,76,84,79,76,84,79,88,84,79,88,84,79,88,84],'phhphhphphhphhph'),5:L16(0,[86,81,78,86,81,78,86,81,86,81,78,86,81,78,86,88],'phhphhphphhphhpp'),
  6:[(0,8,87,'pv'),(8,2,83,'p'),(10,2,84,'h'),(12,2,87,'p'),(14,2,88,'h')],7:L16(0,[87,88]*4+[83,81,79,78,76,78,75,71],'phhhhhhhphhpphpp')}}
HARM={'B':range(8),'D':(4,5,7),'C':(3,7)}      # bars where a second lead plays along in thirds
SCALE=[0,2,3,5,7,8,10];SC=[40+o*12+s for o in range(6) for s in SCALE]
def third(n,sec,b):
    if sec in'BD' and b==7 or sec=='C' and b==7:c=[63,66,69,71,72,75,78,81,83,84,87];return max([q for q in c if q<=n-3] or [n-4])
    k=min(range(len(SC)),key=lambda i:(abs(SC[i]-n),i));return SC[k-2]
T0=lambda bar,st:bar*BAR+st*S16
@njit(cache=True)
def wah(x,fc,q):
    """a rocking wah pedal: a resonant band-pass that moves with fc (Hz per sample)"""
    lo=0.;bd=0.;o=np.zeros(len(x))
    for i in range(len(x)):
        f=2*np.sin(np.pi*min(fc[i],7000.)/FS);hi=x[i]-lo-bd/q;bd+=f*hi;lo+=f*bd;o[i]=bd
    return o
# ---------- playing: rhythm guitars ----------
def rhythm(col,seed,gains=(1,.92,.7)):
    global rnd;rnd=random.Random(seed);g=Gtr(col);T=np.zeros(TOT,np.float32)
    for bar,(s,b) in enumerate(BARS):
        if s=='G' and b<2 and seed!=11:continue      # one guitar on its own, the others join two bars later
        for st,ln,r,k in RF[s](b):
            t=T0(bar,st)+rnd.gauss(0,.0025);v=(1. if st%4==0 else .9)*(1+rnd.uniform(-.06,.06))
            if k=='x':
                d=ln*S16-.012
                for q,(iv,gg) in enumerate(zip((0,7,12),gains)):
                    p,kk=g.pick(g.o,r+iv);x=note(p,kk,np.array([r+iv+.16,r+iv+.02,r+iv,r+iv]),max(.06,d-q*.004),fo=.02);put(T,t+q*.0045,x,gg*v)
            else:
                for iv,gg in((0,1.05),(7,.5)):p,kk=g.pick(g.st,r+iv);x=note(p,kk,np.array([r+iv+.1,r+iv]),min(.16,ln*S16*.98),fo=.02);put(T,t,lp(x,2600,1),gg*v*1.25)
    return T
# ---------- playing: lead ----------
def lead(col,seed,harm=False,det=0.):
    global rnd;rnd=random.Random(seed);g=Gtr(col);T=np.zeros(TOT,np.float32);prev=None
    for bar,(s,b) in enumerate(BARS):
        if harm and b not in HARM.get(s,()):continue
        ev=LEAD.get(s,{}).get(b,[])
        for q,(st,ln,n,how) in enumerate(ev):
            if harm:n=third(n,s,b)
            t=T0(bar,st)+rnd.gauss(0,.003)-(.004 if ln>2 else 0);d=ln*S16;leg='h' in how
            # ring over into the next note a hair, so lines sing
            nx=ev[q+1] if q+1<len(ev) else None;d+=.004 if nx and nx[0]==st+ln else -.02
            m=int(d*FS);tt=np.arange(m)/FS;c=np.full(m,float(n)+det)
            bd=re.search(r'b(\d)',how);sl='s' in how
            if bd:N=int(bd[1]);r=.075+.04*N*(1 if ln>3 else .5);z=np.clip((tt-.018)/r,0,1);c+=-N+N*(z*z*(3-2*z))*1.0+.10*np.exp(-((tt-r-.03)/.03)**2)
            elif sl and prev:z=np.clip(tt/.07,0,1);c+=np.clip(prev-n,-7,7)*(1-z)**1.2
            else:c+=.13*np.exp(-tt/.012)*(0 if leg else 1)
            wide=.34 if 'v' in how else .10 if ln>=4 else 0
            if wide:rate=5.7+.35*np.sin(tt*2.1+q);on=np.clip((tt-(.20 if bd else .14))/.28,0,1);c+=wide*on*(np.sin(2*np.pi*np.cumsum(rate)/FS))
            if ln>=6 and nx is None or ln>=8:c-=np.clip((tt-(d-.07))/.07,0,1)**2*1.6
            B=g.h if leg else g.o;p,k=g.pick(B if len(B) else g.o,n);x=note(p,k,c,d,start=(.004 if leg else 0),fi=(.003 if leg else .0006),fo=.0045 if nx and nx[0]==st+ln else .014)
            x=x/ (np.abs(x[:int(.3*FS)]).max()+1e-6)*.5*(.78 if leg else 1.)*(1.12 if st%4==0 else 1.)
            put(T,t,x)
            if 'P' in how:
                # pinch harmonic: the thumb catches the string and a high partial screams out over the note
                p2,k2=g.pick(g.o,min(98,n+24-12));h=note(p2,min(k2,98),c+(12 if n+12<98 else 0),min(d,1.5),fo=.05);h=hp(h,1400,2);h=h/(np.abs(h).max()+1e-6)*.42*np.exp(-np.arange(len(h))/FS/.9);put(T,t,h.astype(np.float32))
            if ln>=8:
                # held notes bloom into feedback: the octave slowly comes up
                ph=2*np.pi*np.cumsum(440*2**((c+12-69)/12))/FS;put(T,t,(np.sin(ph)*.05*np.clip((tt-.5)/.8,0,1)*np.clip((d-tt)/.05,0,1)).astype(np.float32))
            prev=n
    return T
# ---------- playing: bass ----------
def bass():
    global rnd;rnd=random.Random(21);O={};K={}
    for f in glob.glob(f'{SRC}/growlybass/sustain/*_ff_rr*.wav'):n,o=re.match(r'([a-g]b?)(\d)',os.path.basename(f)).groups();O.setdefault(NN[n]+12*(int(o)+1)-12,[]).append(f)
    T=np.zeros(TOT,np.float32);i=0
    for bar,(s,b) in enumerate(BARS):
        if s=='G':continue
        for st,ln,r,k in RF[s](b):
            n=r-12;kk=min(O,key=lambda q:abs(q-n));L=sorted(O[kk]);i+=1;x=note(L[i%len(L)],kk,np.array([n+.12,n,n]),ln*S16-.006,fo=.012);x=x/(np.abs(x).max()+1e-6)*.7;put(T,T0(bar,st)+rnd.gauss(0,.0025),x,1. if k=='x' else .86)
    return T
# ---------- playing: drums (every microphone on its own track) ----------
KIT={'k':('kick_24/kick',dict(kick='kick',oh='oh'),'k',14),'s':('snare_14/rimshot',dict(top='top',btm='btm',oh='oh'),'sn_rims',6),'g':('snare_14/center',dict(top='top',btm='btm',oh='oh'),'sn_center',10),
 't1':('tom_14/center',dict(tom='cl',oh='oh'),'t14',6),'t2':('tom_15/center',dict(tom='cl',oh='oh'),'t15',7),'t3':('tom_18/center',dict(tom='cl',oh='oh'),'t18',8),
 'h':('hihat_14/lc',dict(oh='oh'),'ht_lc',6),'o':('hihat_14/open',dict(oh='oh'),'ht_open',6),'c':('crash_17/cr',dict(oh='oh'),'cr',5),'z':('crash_sizzle_17/cr',dict(oh='oh'),'crs',6),'n':('china_18/cn',dict(oh='oh'),'cn',5),'b':('ride_22/bl',dict(oh='oh'),'rd_bl',4)}
def drums():
    global rnd;rnd=random.Random(5);T={k:np.zeros((TOT,2) if k in('oh','cym') else TOT,np.float32) for k in('kick','top','btm','tom1','tom2','tom3','oh','cym')};rr={}
    root=f'{SRC}/big-rusty-drums/Samples/'
    def hit(w,t,v=1.):
        d,mics,pre,nv=KIT[w];vl=max(1,min(nv,int(round(nv*(.55+.45*v)))));i=rr[w]=(rr.get(w,0)+1)%4;t+=rnd.gauss(0,.0005)     # as good as on the slap, or it would sound like two hits
       
        for tr,m in mics.items():
            fs=sorted(glob.glob(f'{root}{d}/{m}/{pre}_vl{vl}_rr*'));x=load(fs[i%len(fs)]);g=v**.8
            key=('tom'+w[1]) if tr=='tom' else ('cym' if w in'hoczbn' else 'oh') if tr=='oh' else tr;Y=T[key];x=x if Y.ndim==1 else (x if x.ndim==2 else np.column_stack([x,x]));x=x[:int(5*FS)]
            a=int((t+PRE)*FS);e=min(len(Y),a+len(x))
            if e>a:Y[a:e]+=x[:e-a]*g
    P=lambda bar,L:[hit(w,T0(bar,st),v) for w,st,v in L]
    for bar,(s,b) in enumerate(BARS):
        L=[];last=0
        if s=='A':
            kk=[0,2,3,6,7,8,10,12] if b%2==0 else [0,2,3,6,8,10,14]
            if b==7:L+=[('k',0,1),('c',0,1),('s',0,.8),('k',3,1),('z',3,.9),('s',3,.8),('k',6,1),('c',6,.9),('s',6,.9)]+[('s',8,.8),('s',9,.7),('t1',10,.9),('t1',11,.9),('t2',12,.95),('t2',13,.95),('t3',14,1),('t3',15,1),('k',12,.9),('k',14,.9)]
            else:L+=[('k',k,1 if k%4==0 else .85) for k in kk]+[('s',4,1),('s',12,1)]+[('o',k,.95 if k%4==0 else .7) for k in range(0,16,2)]+([('c',0,1)] if b%4==0 else [])+([('g',15,.35),('g',7,.25)] if b%2 else [])
        elif s=='B':
            L+=[('k',k,1 if k in(0,8) else .85) for k in(0,3,6,8,10)]+[('s',4,1),('s',12,1)]+[('z' if b%2 else 'c',k,.72 if k%8 else .95) for k in range(0,16,4)]+[('b',k,.6) for k in range(2,16,4)]
            if b==3:L+=[('t1',14,.8),('t2',15,.9)]
            if b==7:L=[x for x in L if x[1]<8]+[('s',8,.8),('s',9,.8),('s',10,.85),('t1',11,.9),('t1',12,.9),('t2',13,.95),('t3',14,1),('t3',15,1),('k',8,1),('k',10,.9),('k',12,1),('k',14,1)]
        elif s=='C':
            L+=[('k',k,.95 if k%4==0 else .78) for k in range(16)]+[('s',4,1),('s',12,1)]+[('b',k,.95) for k in range(0,16,4)]+([('c',0,1)] if b in(0,4) else [('n',0,.8)] if b in(2,6) else [])
            if b==7:L=[x for x in L if x[1]<12 or x[0]=='k']+[('s',k,.85+.04*(k-12)) for k in range(12,16)]+[('t3',12,.8),('t3',14,.9)]
        elif s=='K':
            if b<3:L+=[(w,k,1) for k in(0,3,6) for w in('k','s')]+[('c',0,1),('z',3,1),('c',6,1)]+[('h',8,.6),('h',12,.6)]+([('t1',14,.7),('t2',15,.8)] if b==2 else [])
            else:L+=[('k',k,.8) for k in range(0,16,2)]+[('s',k,.45+.55*k/15) for k in range(16)]+[('t3',k,.5+.5*k/15) for k in range(0,16,4)]
        elif s=='Z':
            if b==0:L+=[(w,k,1) for k in(0,3,6,8) for w in('k','s')]+[('c',0,1),('z',3,1),('c',6,1),('z',8,1),('c',8,1),('n',8,.9)]+[('t3',8,1)]
        elif s=='D':
            L+=[('k',k,1 if k%4==0 else .85) for k in(0,2,4,6,8,10,11,14,15)]+[('s',4,1),('s',12,1)]+[('c' if k%8==0 else 'z',k,.95 if k==0 else .75) for k in range(0,16,4)]
            if b==3:L+=[('t1',13,.85),('t2',14,.9),('t3',15,1)]
            if b==7:L=[x for x in L if x[1]<8 and x[0] in'kscz']+[('t1',8,.9),('t1',9,.9),('s',10,.95),('t2',11,.95),('t2',12,.95),('s',13,1),('t3',14,1),('t3',15,1),('k',8,1),('k',10,1),('k',12,1),('k',14,1)]
        # the beat is his hands: the kit only plays where a slap is, and a slap in the band's part always has a kick or a snare under it
        Q=[q[1] for q in SLAPS if q[0]==bar];L=[x for x in L if x[1] in Q]
        if s not in'SGN':L+=[('k',q,.75) for q in Q if not any(x[1]==q and x[0] in('k','s','t1','t2','t3') for x in L)]
        P(bar,L)
    return T
# ---------- mixing ----------
def norm(x,p=1.):return x/(np.abs(x).max()+1e-9)*p
def rms(x):return 20*np.log10(np.sqrt((x**2).mean())+1e-9)
def level(x,d):return x*db(d-rms(x))
# --- drums
print('drums');_d=[]
def drk(k):
    if not _d:_d.append(drums())
    return _d[0][k]
Dr={k:keep('dr_'+k,lambda:drk(k)) for k in('kick','top','btm','tom1','tom2','tom3','oh','cym')}
# --- his hands on the stone floor: big soft-mallet and kick booms, brushes flat on the skins for the palm, rim and stick clicks slowed down for the stone and
# sped up, scattered, for the gravel hopping afterwards. Every layer is lined up on its own attack, so each slap is one hit
print('slaps');SR=random.Random(41);_z={}
def lay(pat,semi,lo,hi,ln):
    """the loudest takes of a recording, moved by semi semitones, filtered, cut to ln seconds, starting right at the attack"""
    if (pat,semi) not in _z:
        F=sorted(glob.glob(f'{SRC}/big-rusty-drums/Samples/{pat}'),key=lambda f:int(re.search(r'_vl(\d+)',f)[1]))[-6:];o=[];assert F,pat
        for f in F:
            x=load(f);x=x if x.ndim==1 else x.mean(1);x=warp(x,1+np.arange(int(min(ln*FS,(len(x)-4)/2**(semi/12))))*2**(semi/12)).astype(np.float64);x=sosfiltfilt(butter(2,[lo,hi],'band',fs=FS,output='sos'),x)
            a=np.abs(x);i=max(0,int(np.argmax(a>a.max()*.3))-int(.0012*FS));x=x[i:];n=int(.0008*FS);x[:n]*=np.linspace(0,1,n);x*=np.exp(-np.maximum(0,np.arange(len(x))/FS-ln*.45)*7/ln);o.append(norm(x))
        _z[(pat,semi)]=o
    return _z[(pat,semi)]
def slaps():
    T=np.zeros((TOT,2),np.float32)
    def add(x,t,g,p):
        i=int(round((t+PRE)*FS));j=min(TOT,i+len(x));T[i:j]+=pan(x[:j-i],p)*g
    for bar,st,hand,kind,v in SLAPS:
        t=T0(bar,st)
        for h in((-1,1) if hand==0 else (hand,)):
            q=.8 if hand==0 else 1.;pn=.34*h;d=-.6*h;big={3:1.,2:.72,1:.36}[kind]*q;c=SR.choice
            add(c(lay('tom_22/mallet/cl/*',-3+d,34,900,1.1)),t,.95*big*v,pn*.3);add(c(lay('kick_24/kick/kick/*',-1+d,38,5200,.5)),t,.62*big*v,pn*.3)
            add(c(lay('tom_22/brush/cl/*',-2+d,260,6500,.4)),t,.95*q*v,pn);add(c(lay('snare_14/brush/top/*',-5+d,420,8000,.3)),t,.80*q*v,pn)
            add(c(lay('tom_18/sc/cl/*',-9+d,300,7000,.3)),t,.50*q*v*(1. if kind>1 else .7),pn)
            for k in range({3:13,2:7,1:3}[kind]):
                e=.035+.36*SR.random()**1.6;add(c(lay('tom_14/sc/cl/*',9+(k%4)*3,2200,13000,.05)),t+e,.055*v*(1-e*1.7)*SR.uniform(.4,1),max(-1,min(1,pn+SR.uniform(-.5,.5))))
    return T
k=norm(Dr['kick']);k=hp(k,30);k=peq(k,68,6,1.);k=peq(k,320,-11,.8);k=peq(k,620,-4,1.);k=peq(k,3800,8,.8);k=shelf(k,7500,3);k=comp(k,-18,4.5,.006,.07,6);k=np.tanh(k*1.3)
sn=norm(Dr['top'])+norm(Dr['btm'])*-.55;sn=hp(sn,110);sn=peq(sn,205,4.5,1.2);sn=peq(sn,330,-6,1.4);sn=peq(sn,620,-3,1.);sn=peq(sn,3800,3.5,.7);sn=shelf(sn,8500,3);sn=comp(sn,-17,4,.008,.09,6);sn=np.tanh(sn*1.4)
tm=np.zeros((TOT,2))
for i,(p,f) in enumerate(((-.45,118),(.05,94),(.5,72))):
    x=norm(Dr[f'tom{i+1}']);x=hp(x,55);e=follow(x,.002,.16);x=x*np.clip((e/(e.max()+1e-9)-.02)*14,0,1);x=peq(x,f,5,1.2);x=peq(x,380,-9,.8);x=peq(x,4200,6,.8);x=comp(x,-18,4,.008,.1,5);tm+=pan(np.tanh(x*1.2),p)
oh=hp(Dr['oh'],300);oh=peq(oh,450,-4,1.);oh=comp(norm(oh),-22,3,.004,.12,4);cy=hp(norm(Dr['cym']),480);cy=peq(cy,3200,-3,.8);cy=shelf(cy,11000,-2);cy=comp(cy,-24,2.5,.01,.2,4)
SL=np.asarray(keep('slaps',slaps,('v1',str(SLAPS))),np.float64);SL=peq(SL,70,2.5,.9);SL=peq(SL,330,-4,1.);SL=peq(SL,1500,4.5,.8);SL=np.column_stack([comp(SL[:,c],-14,3,.006,.09,3) for c in(0,1)]);SL=np.tanh(SL/np.abs(SL).max()*1.7)
# the hall: a long, dark room, wide open while he plays alone, further back once the band is in
tb=np.arange(TOT)/FS-PRE;wet=np.interp(tb,[T0(INTRO-4,0),T0(INTRO-1,8),T0(INTRO,0),T0(ENDB,0),T0(ENDB,6)],[1.,.8,.42,.42,1.])[:,None]
hs=verb(SL,plate(2.5,.024,.55,55,110));hs=hs*(np.abs(SL).max()/np.abs(hs).max());sl=SL+hs*wet*.42
room=plate(.95,.014,.7,31,150);rs=verb(level(sn,-20)*1.+level(tm.mean(1),-24)+level(k,-36),room);rs=peq(comp(hp(rs,170),-34,6,.002,.10,8),330,-4,1.);rs=lp(rs,9000,1)
dr=pan(level(k,-17.2),0)+pan(level(sn,-19.),0)+level(tm,-26.)+level(oh,-32)+level(cy,-30.)+level(rs,-28.)
par=comp(dr,-34,10,.001,.12,16);par=peq(par,350,-4,1.);dr=dr+level(par,rms(dr)-7.5);dr=np.tanh(dr*1.12)/1.04
mute=np.interp(tb,[T0(INTRO,0)-.02,T0(INTRO,0)-.012],[0,1.])[:,None];dr=dr*mute
# --- bass: clean lows held steady, a driven top half for the growl
print('bass');bd=keep('bass',bass);bl=lp(bd,165,2);bl=peq(bl,82,3,1.);bl=comp(norm(bl),-24,8,.008,.14,8)
bh=keep('bass_amp',lambda:amp(norm(bd)*.9,3.2,'b',50,.45,130,0,2,1),'v2');bh=hp(bh,190);bs=level(bl,-19.)+level(bh,-26.);bs=comp(bs,-20,3,.012,.1,2);bs=peq(bs,142,-3.5,1.6);bs=peq(bs,260,-2,1.)
kd=follow(k/np.abs(k).max(),.002,.09);bs=bs*(1-.30*np.clip(kd*1.6,0,1))
# --- four rhythm guitars, two a side, different guitars and settings
print('rhythm guitars');R=np.zeros((TOT,2))
for col,seed,p,dv,g in(('black',11,-1.,4.6,0.),('green',12,1.,5.,0.),('green',13,-.78,3.2,-4.5),('black',14,.78,3.0,-4.5)):
    x=keep(f'rh{seed}',lambda:amp(norm(rhythm(col,seed))*.9,dv,'r',seed*7,.62,95,2.5,-.5,.5),(col,dv,'v2'));x=hp(x,72);x=peq(x,125,2.5,.9);x=peq(x,190,1.5,1.);x=peq(x,1000,-1.5,1.);R+=pan(level(x,-22+g),np.interp(tb,[T0(INTRO-2,0)-.05,T0(INTRO-2,0)-.02],[-.12,p]) if seed==11 else p)
lo=lp(R,190,2);R=R-lo+comp(lo,-31,4,.012,.1,3)
# --- the solo and its two harmony players
print('lead')
def wahmap():
    f=np.full(TOT,900.);on=np.zeros(TOT);t=np.arange(TOT)/FS-PRE
    for bar,(s_,b) in enumerate(BARS):
        if s_!='K' or b==3:continue
        a,z=int((T0(bar,7.5)+PRE)*FS),int((T0(bar+1,0)+PRE)*FS);on[a:z]=1;u=(t[a:z]-T0(bar,8))/(4*S16);f[a:z]=520*2**(2.15*(.5-.5*np.cos(2*np.pi*np.clip(u,0,9))))
    return f,np.convolve(on,np.ones(400)/400,'same')
def leadamp(x,seed,dv=8.,w=False):
    x=norm(x);e=follow(x,.004,.22);x=x*np.minimum(9.,.30/(e+.012));x=np.clip(x,-1.2,1.2)
    if w:f,on=wahmap();x=x*(1-on)+on*np.clip(wah(x,f,3.2)*1.25+x*.12,-1.2,1.2)
    y=amp(x*.95,dv,'l',seed,.72,130,1,1.5,1.);gate=np.clip((follow(x,.003,.05)-.004)*60,0,1);return hp(y*gate,120)
l1=keep('ld1',lambda:leadamp(lead('black',31),101,w=True),'v3');l2=keep('ld2',lambda:leadamp(lead('green',32,True,.03),102,7.),'v3');l3=keep('ld3',lambda:leadamp(lead('green',33,False,-.05),103,7.),'v3')
def ldeq(x):return shelf(peq(peq(peq(x,240,1.5,.8),1050,-3.5,1.),2700,1.5,.9),6500,-1.5)
l1,l2,l3=ldeq(l1),ldeq(l2),ldeq(l3)
def echo(x,t,cut,fb=.42,n=5):
    o=np.zeros((len(x),2));y=x
    for i in range(n):
        d=int(t*(i+1)*FS);y=lp(hp(y,280),cut);o[d:,i%2]+=y[:-d]*fb**i*.95;o[d:,1-i%2]+=y[:-d]*fb**i*.35
    return o
Lm=pan(level(l1,-18.8),.0)+pan(level(l3,-30),-.4)+pan(level(l2,-25.),.45)
mono=Lm.mean(1);hall=plate(2.3,.045,.75,77,300);Lm=Lm+level(echo(mono,S16*6,3400),-32.)+level(verb(mono,hall),-33.)
# the rhythm guitars step back a little in the solo's own range while it plays
e=follow(l1/(np.abs(l1).max()+1e-9),.01,.25);duck=1-.26*np.clip(e*3.2,0,1);md=sosfiltfilt(butter(2,[900,3600],'band',fs=FS,output='sos'),R,axis=0);R=R-md*(1-duck)[:,None]
# --- a pick scrape up to the solo, reverse cymbals into the big arrivals
fx=np.zeros((TOT,2));sc=sorted(glob.glob(f'{SRC}/growlybass/scrape/*rr1.wav'))[-1];x=amp(norm(load(sc)[:int(1.9*FS)])*.8,7,'l',9,.8,300);a=int((T0(INTRO-4,0)-1.75+PRE)*FS);fx[a:a+len(x)]+=pan(norm(x),-.5)*db(-21)
cr=load(sorted(glob.glob(f'{SRC}/big-rusty-drums/Samples/crash_17/cr/oh/cr_vl4*'))[0])[:int(BAR*FS)][::-1]*np.linspace(0,1,int(BAR*FS))[:,None]**2
for bar in(INTRO-1,INTRO+15,INTRO+27):a=int((T0(bar,0)+PRE)*FS);fx[a:a+len(cr)]+=norm(cr)*db(-18)
print('master');up=np.interp(tb,[T0(INTRO,0)-.03,T0(INTRO,0)-.01,T0(ENDB,8),T0(ENDB,9)],[1.,db(3.),db(3.),1.])[:,None]     # over the full band he has to hit harder to stay the beat
parts=dict(s=np.tanh(sl/np.abs(sl).max()*1.5*up)*.62*db(5.5),d=dr*db(-6.5),b=pan(bs,0)*db(4.6),r=R*db(2.6),l=Lm*db(.4),f=fx)
from pyloudnorm import Meter
LU=Meter(FS).integrated_loudness
if os.environ.get('LEVELS'):print({k:round(LU(v),1) for k,v in parts.items()})
mix=sum(parts[k] for k in(SOLO or'sdbrlf'));mix=mix+verb(dr*.09+R*.09,plate(1.1,.02,.6,88,350))*.9
mix=hp(mix,28);mix=peq(mix,92,1.8,.9)
if not SOLO:
    # tonal polish, as a mastering engineer would against a reference record: a broad, gentle equaliser towards a hard-rock master's balance (±3.5 dB at most)
    fc=np.array([31,40,50,63,80,100,125,160,200,250,315,400,500,630,800,1000,1250,1600,2000,2500,3150,4000,5000,6300,8000,10000,12500,16000.]);REF=np.array([-9,-2,3,6.5,7.5,7,5.5,4.5,3.5,2.8,2.2,1.6,1.2,.8,.3,-.2,-.6,-1,-1.2,-1.3,-1.6,-2.6,-4.2,-6,-8,-10.5,-13.5,-19])
    n=8192;w=np.hanning(n);PW=np.zeros(n//2+1);m2=mix.mean(1)
    for i in range(0,len(m2)-n,n//2):PW+=np.abs(np.fft.rfft(mix[i:i+n,0]*w))**2+np.abs(np.fft.rfft(mix[i:i+n,1]*w))**2
    fr=np.arange(n//2+1)*FS/n;Bd=np.array([10*np.log10(PW[(fr>=c/2**(1/6))&(fr<c*2**(1/6))].sum()+1e-9) for c in fc]);df=(REF-REF[8:22].mean())-(Bd-Bd[8:22].mean());df=np.convolve(np.pad(df,2,'edge'),[.1,.2,.4,.2,.1],'valid');cor=np.clip(df*.75,-3.5,3.5)
    if os.environ.get('LEVELS'):print('polish',np.round(cor,1))
    N=16384;fa=np.arange(N//2+1)*FS/N;mg=np.interp(np.log(np.maximum(fa,20)),np.log(fc),cor);h=np.fft.irfft(db(mg),N);h=np.roll(h,2048)[:4096]*np.hanning(4096);mix=np.column_stack([fftconvolve(mix[:,c],h)[2048:2048+len(mix)] for c in(0,1)])
    # low end in the middle, a touch of width above
    M,S=(mix[:,0]+mix[:,1])/2,(mix[:,0]-mix[:,1])/2;S=hp(S,130);S=shelf(S,3500,1.);mix=np.column_stack([M+S,M-S])
mix=comp(mix,-15,2.,.025,.16,1.5)
@njit(cache=True)
def limit(x,th,look,rel):
    n=len(x);g=np.ones(n);c=1.;r=np.exp(-1/(rel*FS));m=np.zeros(n)
    for i in range(n):m[i]=max(abs(x[i,0]),abs(x[i,1]))
    dq=np.zeros(n,np.int64);h=0;t=0
    for i in range(n+look):
        if i<n:
            while t>h and m[dq[t-1]]<=m[i]:t-=1
            dq[t]=i;t+=1
        j=i-look
        if j>=0:
            while dq[h]<j:h+=1
            need=min(1.,th/(m[dq[h]]+1e-9));c=need if need<c else min(need,1-(1-c)*r);g[j]=c
    return g
mix=mix*db(-9.-LU(mix));mix=np.tanh(mix*.95)/.95
g=limit(mix,db(-1.),int(.004*FS),.08);w=np.hanning(int(.004*FS)|1);g=np.convolve(g,w/w.sum(),'same');mix=np.clip(mix*np.minimum(g,1.)[:,None],-db(-.8),db(-.8))
# the loop jumps back right on a snare hit; the 70 ms before it are blended into the same moment one time round earlier, so there's no seam
ls,le=T0(INTRO+1,4)+PRE-.004,T0(INTRO+LOOP+1,4)+PRE-.004;a,z,X=int(ls*FS),int(ls*FS)+int(round(LOOP*BAR*FS)),int(.07*FS);u=np.linspace(0,1,X)[:,None]
ea=int((T0(ENDB,0)+PRE-.012)*FS);en=mix[ea:ea+int(6.1*FS)].copy();en[:200]*=np.linspace(0,1,200)[:,None];q=int(1.6*FS);en[-q:]*=(np.linspace(1,0,q)**1.6)[:,None];sf.write(OUT.replace('.wav','-end.wav'),en.astype(np.float32),FS,subtype='PCM_24')
mix[z-X:z]=mix[z-X:z]*np.cos(u*np.pi/2)+mix[a-X:a]*np.sin(u*np.pi/2);T_=min(int(.12*FS),len(mix)-z);mix[z:z+T_]=mix[a:a+T_];mix=mix[:z+T_]
sf.write(OUT,mix.astype(np.float32),FS,subtype='PCM_24')
print('length',round(len(mix)/FS,3),'LUFS',round(LU(mix),1),'peak',round(20*np.log10(np.abs(mix).max()),2),'LOOP',round(a/FS,5),round(z/FS,5))

# ---------- the score for the game ----------
def score(bars,off):return [(round(T0(bar,st)+off,4),hand,kind) for bar,st,hand,kind,v in SLAPS if bar in bars]
fmt=lambda L:' '.join(f"{t:g}{'LBR'[h+1]}{k}" for t,h,k in L)
_m=np.abs(mix[:int(.3*FS)]).max(1);ON=int(np.argmax(_m>_m.max()*.3))/FS      # where the first slap crosses 30 % of its peak: a browser's mp3 decoder may shift the file, the game measures the same and corrects
S_=[q for q in score(range(ENDB),PRE) if q[0]<z/FS-.001];JS=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/js/13k9-boss-score.js')
if not SOLO:open(JS,'w').write(f"""/* ---------- The boss song's score (13k9): WRITTEN BY tools/music/boss_rock.py, never by hand ----------
   Every slap of his hands in sounds/music-boss.mp3 (s) and music-boss-end.mp3 (end): seconds in the file, which hand (L, R, B both), how strong
   (3 accent, 2 normal, 1 a small one in a roll). beat: seconds a beat, b0: the first one, bar: beats a bar, loop: the part that repeats, on: where the first slap reaches 30 % of its peak,
   guitar and band: when the guitar and then the bass and kit come in. Read by 13l and 13l2. */
var BSCORE={{beat:{60/BPM:.6f},b0:{PRE},bar:4,loop:[{a/FS:.5f},{z/FS:.5f}],on:{ON:.5f},guitar:{T0(INTRO-4,0)+PRE:.4f},band:{T0(INTRO,0)+PRE:.4f},
 s:'{fmt(S_)}',
 end:'{fmt([(round(T0(b_-ENDB,st)+.012,4),h_,k_) for b_,st,h_,k_,v in SLAPS if b_==ENDB])}'}};
""")
