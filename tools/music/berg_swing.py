"""The party tune on the flipped iceberg (13c2): electro swing in A minor, 124 bpm, 32 bars that loop. Played from the recorded notes already in the
game (sounds/lum-notes.mp3: clarinet, trombone, violins, plucked bass, glockenspiel, drums; sounds/pno-*.mp3: piano; all CC0), over a dance drum kit made here.
python3 tools/music/berg_swing.py /tmp/berg.wav && ffmpeg -y -i /tmp/berg.wav -ac 1 -ar 44100 -b:a 80k sounds/music-berg.mp3"""
import sys,os,re,json,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
OUT=sys.argv[1];HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(HERE,'..','..');FS=44100;rng=np.random.default_rng(5)
BPM=124;B=60/BPM;BARS=32;N=int(BARS*4*B*FS);TAIL=FS*3
def dec(n):
    r=subprocess.run(['ffmpeg','-loglevel','error','-i',f'{ROOT}/sounds/{n}.mp3','-f','f32le','-ac','1','-ar',str(FS),'-'],capture_output=True,check=True);return np.frombuffer(r.stdout,np.float32).astype(float)
def flt(x,f,k,n=2):return sosfilt(butter(n,f,k,fs=FS,output='sos'),x)
LUM=dec('lum-notes');MNT=json.loads(re.search(r'const MNT=(\{.*?\]\]\});',open(f'{ROOT}/src/js/13oh-magic-sound.js').read()).group(1))
# the sync click near the start says how far off the decoder is (.1 s in)
c=int(np.argmax(np.abs(LUM[:int(.3*FS)])>.5));SH=c/FS-.1 if c else 0
PNO={m:dec('pno-'+k) for k,m in dict(c2=36,g2=43,c3=48,g3=55,c4=60,g4=67,c5=72,g5=79,c6=84).items()}
def note(inst,m):
    if inst=='pno':z=min(PNO,key=lambda q:abs(q-m));x=PNO[z]
    else:
        q=min(MNT[inst],key=lambda q:abs(q[0]-m));z=q[0];a=int((q[1]+SH)*FS);x=LUM[a:a+int(q[2]*FS)]
    k=2**((m-z)/12);n=int(len(x)/k);return np.interp(np.arange(n)*k,np.arange(len(x)),x)
def empty():return np.zeros(N+TAIL)
def put(bus,t,x,g=1.):
    i=int(t*FS)
    if i<0 or i>=N:return
    e=min(len(bus),i+len(x));bus[i:e]+=x[:e-i]*g
def cut(x,d,rel=.04):
    n=int(d*FS);r=int(rel*FS)
    if len(x)<=n+r:return x
    x=x[:n+r].copy();x[n:]*=np.linspace(1,0,r)**1.5;return x
SW=.64
def bt(bar,b):
    """beat b (in quarters, eighths swung) of a bar, in seconds"""
    w=int(np.floor(b));f=b-w;f=f/.5*SW if f<=.5 else SW+(f-.5)/.5*(1-SW);return(bar*4+w+f)*B
# ---- drums ----
t=np.arange(int(.34*FS))/FS;KICK=np.sin(2*np.pi*(46*t+ (150-46)/38*(1-np.exp(-38*t))))*np.exp(-t*9.5)+.25*rng.standard_normal(len(t))*np.exp(-t*420);KICK=np.tanh(KICK*1.9)*.8
def noise(d,k,f,typ):n=int(d*FS);return flt(rng.standard_normal(n)*np.exp(-np.arange(n)/FS*k),f,typ)
HATC=noise(.06,75,7500,'high');HATO=noise(.22,17,7000,'high');SHK=noise(.07,45,[5000,11000],'band')
CL=sum(np.pad(noise(.16,26,[900,3600],'band'),(int(o*FS),int(.03*FS)-int(o*FS))) for o in(0,.011,.021));CL=CL/np.abs(CL).max()
SN=note('snr',60);CY=note('cym',60)
drum=empty();hat=empty();kt=[]
for b in range(BARS):
    brk=b in(15,31)
    for q in range(4):
        if not(brk and q>=2):put(drum,bt(b,q),KICK,.95);kt.append(bt(b,q))
        if q%2 and b>=4:put(drum,bt(b,q),CL,.42);put(drum,bt(b,q),SN/np.abs(SN).max(),.20)
        put(hat,bt(b,q+.5),HATO,.20 if b>=8 else .13);put(hat,bt(b,q),HATC,.08)
        if b>=8:put(hat,bt(b,q+.5),SHK,.16)
    if brk:
        for k in range(8):put(drum,bt(b,2)+k*B/4,SN/np.abs(SN).max(),.10+.05*k)
for b in(0,8,16,24):put(hat,bt(b,0),CY/np.abs(CY).max(),.34)
# ---- the band ----
A='Am Am Dm Dm E7 E7 Am E7'.split();D='F C E7 Am Dm Am B7 E7'.split();CH=A+A+D+A
def ch(c):
    r={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}[c[0]];q=c[1:];return r,[0,3 if q=='m' else 4,7]+([10] if q=='7' else [9] if q=='m' else [9])
bass=empty();pno=empty();brs=empty();lead=empty();spk=empty();strg=empty()
for b,c in enumerate(CH):
    r,iv=ch(c);nx=ch(CH[(b+1)%BARS])[0];lo=28+(r-4)%12
    walk=[lo,lo+iv[1],lo+7,None];tn=28+(nx-4)%12;walk[3]=tn+(1 if tn<lo+4 else -1)
    for q,m in enumerate(walk):x=note('pzb',m+12 if m<33 else m);put(bass,bt(b,q),cut(x,B*.9),.9);put(bass,bt(b,q),flt(cut(x,B*.9),300,'low'),.8)
    V=sorted((r+i)%12+60 if (r+i)%12>=3 else (r+i)%12+72 for i in iv)
    for q in range(4):
        for m in V:put(pno,bt(b,q+.5)+rng.random()*.006,cut(note('pno',m),.10),.42 if q%2 else .34)
    if b%8 in(3,7) or b>=24:
        for q in((0,1.5) if b%2==0 else(0,1.5,2.5)):
            for m in(V[0]-12,V[1]-12,V[2]-12):put(brs,bt(b,q),cut(note('tbn',m),.17),.34)
    if 16<=b<24:
        for m in V[:3]:put(strg,bt(b,0),cut(note('vln',m+12),B*3.8,.15),.20)
# the tune: note:beats, bar by bar ('-' rest)
P1='E5:.5 A5:.5 C6:1 B5:.5 A5:.5 E5:1|F5:.5 E5:.5 D#5:.5 E5:1.5 -:1|D5:.5 F5:.5 A5:1 G5:.5 F5:.5 D5:1|E5:.5 F5:.5 E5:.5 D5:1.5 -:1|B4:.5 E5:.5 G#5:1 B5:.5 A5:.5 G#5:1|F5:.5 E5:.5 D5:.5 B4:1.5 -:1|C5:.5 B4:.5 A4:.5 C5:.5 E5:1 A5:1|G#5:.5 A5:.5 B5:1 -:2'
P2='A5:1.5 F5:.5 C6:1 A5:1|G5:1.5 E5:.5 C5:2|B4:.5 D5:.5 G#5:.5 B5:.5 D6:1 B5:1|C6:1.5 B5:.5 A5:2|F5:.5 A5:.5 D6:1 C6:.5 A5:.5 F5:1|E5:.5 A5:.5 C6:1 B5:.5 A5:.5 E5:1|D#5:.5 F#5:.5 A5:.5 B5:1.5 A5:1|G#5:.5 B5:.5 E6:1.5 -:1.5'
KN={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def mel(s,b0,inst,g,tr=0,bus=lead,st=.92):
    for i,l in enumerate(s.split('|')):
        q=0
        for w in l.split():
            n,d=w.split(':');d=float(d)
            if n!='-':m=12*(int(n[-1])+1)+KN[n[0]]+(1 if '#' in n else 0)+tr;x=bt(b0+i,q+d)-bt(b0+i,q);put(bus,bt(b0+i,q),cut(note(inst,m),x*st if d>=1 else x*.72,.05),g*(1.1 if q%1 else 1))
            q+=d
mel(P1,0,'clr',.62);mel(P1,8,'clr',.60);mel(P1,8,'glk',.16,12,spk);mel(P2,16,'clr',.62);mel(P1,24,'clr',.60);mel(P1,24,'flt',.34,12);mel(P1,24,'glk',.13,12,spk);mel(P1,8,'tbn',.20,-24,brs)
# ---- mix: the band ducks under the kick, a little room, everything folded round so the loop has no seam ----
duck=np.ones(N+TAIL);n=int(.24*FS);sh=1-.55*np.exp(-np.arange(n)/FS*13)
for k in kt:i=int(k*FS);duck[i:i+n]=np.minimum(duck[i:i+n],sh)
def nrm(x):return x/(np.sqrt((x[np.abs(x)>1e-4]**2).mean())+1e-9)
def verb(x,rt,w):n=int(rt*FS);h=flt(rng.standard_normal(n)*np.exp(-6.9*np.arange(n)/n),4200,'low');h/=np.sqrt((h**2).sum());return x+w*fftconvolve(x,h)[:len(x)]
lead=np.tanh(flt(nrm(lead),260,'high')*.5)
mix=.52*drum/np.abs(drum).max()*1.5+.9*hat+duck*(.135*nrm(bass)+.070*flt(nrm(pno),220,'high')+verb(.23*lead,1.1,.22)+.085*flt(nrm(brs),160,'high')+verb(.050*nrm(spk),1.4,.35)+verb(.055*nrm(strg),1.6,.3))
mix[:TAIL]+=mix[N:N+TAIL];mix=mix[:N];mix=np.tanh(mix*1.35);mix*=.86/np.abs(mix).max()
print('loop',round(N/FS,4),'s, rms',round(float(np.sqrt((mix**2).mean())),3),'levels',[round(float(np.sqrt((x[:N]**2).mean())),3) for x in(drum,hat,bass,pno,lead,brs)])
L_=int(.3*FS)  # a bit of the end in front and of the start behind: the game loops .3 s .. .3 s + 61.935 s
sf.write(OUT,np.concatenate([mix[-L_:],mix,mix[:L_]]),FS)
