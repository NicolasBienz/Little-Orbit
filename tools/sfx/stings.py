"""Short tunes, each place's own band, arranged out of single notes that real players recorded: brass and kettledrums for the Maze (mz-*), brass and snare for Sparta (war-*), a fairground organ for Mecharis (mec-*),
muted trumpet, plucked bass and an old piano for Inkwell (ink-*), marimba and log drum for Pip's farm (pip-*). And a few things as they are: a church bell, an anvil, breaking glass (glass-smash-*).
All of them from the VSCO 2 Community Edition, CC0 1.0 (https://github.com/sgossner/VSCO-2-CE, its LICENSE read on 29 December 2026). Nothing is synthesised but the room around them.
  git clone --filter=blob:none --no-checkout https://github.com/sgossner/VSCO-2-CE <folder> && cd <folder>
  git sparse-checkout set --no-cone '/Brass/**' '/Percussion/**' '/Keys/**' '/Strings/Solo Contrabass/Pizz/**' '/Woodwinds/Piccolo/**' '/Miscellania Raw/Misc 1/glass_break*' && git read-tree -mu HEAD
                                                                                                     (the files' names are an octave lower than they sound: C3 = middle C; only the piano's are right)
  python3 tools/sfx/stings.py <folder> sounds [name ...]                                             the scores stand at the end, one function each
Who plays them: the block of cues in src/js/10d-cues-fights.js."""
import sys,os,re,glob,subprocess,tempfile
import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve,resample,resample_poly
VS,OUT=sys.argv[1:3];ONLY=sys.argv[3:];FS=44100;rng=np.random.default_rng(30)
NN={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11};MEM={}
def rd(p):
    if p not in MEM:
        x,f=sf.read(p);x=x if x.ndim==1 else x.mean(1);MEM[p]=x if f==FS else resample_poly(x,FS,f)
    return MEM[p]
def flt(x,f,kind,n=2):return sosfilt(butter(n,f,kind,fs=FS,output='sos'),x)
def on(x,th=.03):e=np.abs(x);return x[max(0,int(np.argmax(e>th*e.max()))-int(.003*FS)):]
def rms(x,w=.08):k=int(w*FS);return np.sqrt(np.convolve(x*x,np.ones(k)/k,'same').max())
def fade(x,a=.002,b=.05):
    x=x.copy();i,j=max(1,int(a*FS)),min(len(x),max(1,int(b*FS)));x[:i]*=np.linspace(0,1,i);x[-j:]*=np.linspace(1,0,j)**1.6;return x
def pitch(x,k):return resample(x,int(len(x)/k))
def f0of(x,m):
    """the note as it was played, within a semitone and a half of what the file says"""
    s=x[int(.06*FS):int(.06*FS)+16384];s=np.pad(s,(0,16384-len(s)));F=np.abs(np.fft.rfft(s*np.hanning(16384),65536));d=FS/65536;b=(0,m)
    for q in np.arange(m-1.5,m+1.5,.02):
        f=440*2**((q-69)/12);g=sum(F[i-1:i+2].max()/h**.35 for h in range(1,9) for i in[int(round(f*h/d))] if i<len(F)-2)
        if g>b[0]:b=(g,q)
    return b[1]
DIR={'tb':'Tenor Trombone','tu':'Tuba','hn':'F Horn','tp':'Trumpet','mu':'Trumpet'};TAB={}
def table(i,kind,v):
    if i=='mu':kind='harmonM-sus'                  # the trumpet with a mute in it
    k=(i,kind,v)
    if k not in TAB:
        TAB[k]=[]
        for p in sorted(glob.glob(f'{VS}/Brass/{DIR[i]}/{kind}/*_v{v}_*.wav')):
            n,o=re.search(r'_([A-G]#?)(\d)_v',p).groups();TAB[k].append((12*(int(o)+2)+NN[n],p))
    return TAB[k]
def note(i,m,dur=None,v=3,shape=None,rel=.16):
    """one player: a short note as he played it, or a long one held for dur seconds; every note equally loud"""
    if i=='mu':dur,rel=dur or .09,min(rel,.2)
    T=table(i,'sus' if dur else 'stac',v) or table(i,'sus' if dur else 'stac',2);d=min(abs(q-m) for q,_ in T);C=[p for q,p in T if abs(q-m)==d];p=C[int(rng.integers(len(C)))];q=[a for a,b in T if b==p][0]
    x=on(rd(p));x=pitch(x[:int(((dur or .6)+.5)*FS)],2**((m-f0of(x,q)+rng.normal(0,.03))/12))
    if dur:
        x=x[:int((dur+rel)*FS)];x=fade(x,.002,rel)
        if shape:n=len(x);x=x*np.interp(np.arange(n)/n,*zip(*shape))
    else:x=fade(x[:int(.5*FS)],.001,.06)
    k=int(.01*FS);e=np.sqrt(np.convolve(x*x,np.ones(k)/k,'same'));return x/rms(x),int(np.argmax(e>.45*e.max()))      # how long he takes to sound: he starts that much earlier
class Mix:
    def __init__(s,L):s.o=np.zeros(int((L+1)*FS));s.pre=.09
    def put(s,t,x,g=1,early=0):i=int((t+s.pre)*FS)-early;a=max(0,-i);i=max(0,i);n=min(len(x)-a,len(s.o)-i);s.o[i:i+n]+=g*x[a:a+n]
    def ch(s,t,chord,dur=None,g=1,v=3,shape=None,rel=.16):
        """a chord 'tu38 tb50 tb57 tp74': the low ones carry it, the trumpets only shine on top"""
        for w in chord.split():
            i,m=w[:2],int(w[2:]);x,e=note(i,m,dur,v,shape,rel);s.put(t+rng.normal(0,.004),x,g*{'tu':.9,'tb':.8,'hn':.75,'tp':.5,'mu':.8}[i]*10**(rng.normal(0,.6)/20),e)
    def big(s,t,chord,dur,g=1,v=3,rel=.3):
        """the chord it all leads to: struck short and hard, then held softer and let go"""
        s.ch(t,chord,g=g*1.05,v=v);s.ch(t,chord,dur,g*.62,v,[(0,1),(.10,.74),(.45,.86),(.75,.66),(1,.34)],rel)
    def timp(s,t,m,g=1,v=4):
        """a kettledrum, tuned to the note (how they stand: 2 = 46.8, 3 = 49.6, 4 = 52.5)"""
        k,b=min(((2,46.8),(3,49.6),(4,52.5)),key=lambda q:abs(q[1]-m));x=on(rd(f'{VS}/Percussion/Timpani/Timpani{k}_Hit_v{v}_rr{int(rng.integers(1,3))}_Sum.wav'));x=fade(pitch(x[:int(1.4*FS)],2**((m-b)/12)),.0005,.5);s.put(t,x/rms(x),g)
    def roll(s,t,dur,m,a=.1,b=1,g=1,f='Timpani/Rolls/Timpani3_Roll_v5_rr1_Sum',base=49.9,rel=.12,start=1.):
        """a drum roll that grows from a to b"""
        x=on(rd(f'{VS}/Percussion/{f}.wav'))[int(start*FS):];x=pitch(x[:int((dur+.6)*1.5*FS)],2**((m-base)/12)) if m else x;x=x[:int((dur+rel)*FS)]/rms(x[:int((dur+rel)*FS)]);n=int(dur*FS);e=np.concatenate([a*(b/a)**np.linspace(0,1,n),np.full(max(0,len(x)-n),b)]);s.put(t,fade(x*e[:len(x)],.01,rel),g)
    def snare(s,t,g=1,v=7):x=on(rd(f'{VS}/Percussion/Snare2-HitSN_v{v}_rr{int(rng.integers(1,3))}_Sum.wav'));s.put(t,fade(x[:int(.4*FS)],.0002,.2)/rms(x,.03),g)
    def bd(s,t,g=1,v=6):x=on(rd(f'{VS}/Percussion/BDrumNewhit_v{v}_rr1_Sum.wav'));s.put(t,fade(x[:int(.9*FS)],.0005,.5)/rms(x),g)
    def hit(s,t,f,g=1,L=2.,rel=1.2,low=0,rate=1):
        x=on(rd(f'{VS}/Percussion/{f}.wav'))[:int(L*FS)];x=pitch(x,rate) if rate!=1 else x;x=flt(x,low,'low') if low else x;s.put(t,fade(x,.0005,min(rel,len(x)/FS*.9))/rms(x),g)
    def swell(s,t,dur,g=1,f='susCymb1-cresc-Short_v1',peak=1.0):
        """a cymbal rolled up to the beat: its loudest spot lands on t+dur"""
        x=rd(f'{VS}/Percussion/{f}.wav');k=int(.05*FS);e=np.sqrt(np.convolve(x*x,np.ones(k)/k,'same'));i=int(e.argmax());y=x[max(0,i-int(dur*FS)):i+int(.25*FS)];s.put(t,fade(y,.08,.25)/rms(y),g)
    def beat(s,t,g=1):
        """one beat of a heart: lub-dub"""
        for d,q,r in((0,1,1.5),(.20,.8,1.75)):x=on(rd(f'{VS}/Percussion/BDrumNewhit_v5_rr1_Sum.wav'));x=pitch(x[:int(.5*FS)],r);x=flt(x,650,'low');s.put(t+d,fade(x,.003,.16)/rms(x),g*q)
    def wood(s,t,m,g=1,i='m',L=.85):
        """one bar of the marimba (m) or the xylophone (x), the nearest one, tuned"""
        T=[(41,'F1'),(48,'C2'),(55,'G2'),(59,'B2'),(65,'F3'),(72,'C4'),(79,'G4'),(83,'B4'),(89,'F5'),(96,'C6')] if i=='m' else [(67.1,'G3'),(72.1,'C4'),(79.1,'G4'),(84.15,'C5'),(91.15,'G5'),(96.15,'C6')]
        b,n=min(T,key=lambda q:abs(q[0]-m));x=on(rd(VS+'/Percussion/'+('Marimba/Marimba_hit_Outrigger_%s_loud_01.wav'%n if i=='m' else 'Xylo/Xylo_Medium_%s_ff_01_far.wav'%n)));x=fade(pitch(x[:int(1.2*FS)],2**((m-b)/12))[:int(L*FS)],.0004,L*.6);s.put(t+rng.normal(0,.003),x/rms(x),g*10**(rng.normal(0,.5)/20))
    def wah(s,t,m,dur,g=1,op=((0,0),(.35,1),(1,.3))):
        """the muted trumpet with a hand over the bell: shut (0) dull, open (1) bright"""
        x,e=note('mu',m,dur,rel=.12);n=len(x);o=np.interp(np.arange(n)/n,*zip(*op));y=flt(x,600,'low')*(1-o)+flt(x,[600,1500],'band',1)*3*o*(1-o)+x*o;s.put(t,y/rms(y),g*.8,e)
    def near(s,t,T,m,g,L,rel,early=.0):
        """one note of an instrument whose recorded notes are T = [(which note it is, file)]"""
        b,p=min(T,key=lambda q:abs(q[0]-m));x=on(rd(f'{VS}/{p}.wav'))[:int(4*FS)];x=pitch(x,2**((m-b)/12))[:int((L+rel)*FS)];x=fade(x,.0008,rel);s.put(t+rng.normal(0,.003)-early,x/rms(x),g*10**(rng.normal(0,.5)/20))
    def pluck(s,t,m,g=1,L=.4):
        """the double bass, plucked"""
        s.near(t,[(12*(o+2)+NN[n],f'Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_{n}{o}_v1_rr1') for n,o in(('F#',0),('G',0),('A#',0),('C',1),('D',1),('E',1),('F#',1),('G#',1),('A',1),('C#',2),('E',2))],m,g,L,.12)
    def pno(s,t,chord,g=1,L=.4):
        """the old upright piano"""
        for m in chord:s.near(t,[(12*(o+1)+NN[n],f'Keys/Upright Nr1/UR1_{n}{o}_mf_RR1') for n in'CG' for o in(2,3,4,5)],m,g,L,.14)
    def org(s,t,chord,dur,g=1):
        """the pipes of an organ, played as at a fair: quick, with the octave on top"""
        for m in chord:
            for d,k in((0,1),(12,.42)):s.near(t,[(35+n,f'Keys/Organ/Loud/Rode_Man3Open_{n:02d}') for n in range(13,62,3)],m+d,g*k,dur,.06,.012)
    def tok(s,t,g=1,hi=1,m=0):x=on(rd(f'{VS}/Percussion/LogDrum{"Hi" if hi else "Lo"}_MedM_v3_rr{int(rng.integers(1,3))}_Sum.wav'));x=pitch(x,2**(m/12));s.put(t,fade(x[:int(.4*FS)],.0003,.2)/rms(x),g)
    def clave(s,t,g=1):s.hit(t,f'Claves1_Hit_v3_rr{int(rng.integers(1,3))}_Sum',g,.2,.1)
def room(x,rt,wet,dark):
    """a hall: a handful of early echoes, then a tail that loses its brightness first"""
    n=int(rt*FS);t=np.arange(n)/FS;h=flt(rng.standard_normal(n)*np.exp(-6.9*t/rt),dark,'low')*.6+flt(rng.standard_normal(n)*np.exp(-6.9*t/(rt*.45)),[dark,min(9000,dark*3)],'band')*.5
    h[:int(.02*FS)]*=np.linspace(0,1,int(.02*FS));h/=np.sqrt((h*h).sum());w=fftconvolve(x,h)[:len(x)]
    for d,g in((.013,.32),(.021,.26),(.034,.22),(.047,.16)):k=int(d*rt**.5*FS);w[k:]+=g*x[:-k]
    return x+wet*w
def lufs(p):
    r=subprocess.run(['ffmpeg','-hide_banner','-i',p,'-af','apad=pad_dur=1,ebur128','-f','null','-'],capture_output=True,text=True).stderr;return max([float(a) for a in re.findall(r'M:\s*(-?[\d.]+)',r)] or [-99])
def save(name,M,L,rt=1.6,wet=.42,dark=2400,squeeze=.10):
    x=room(M.o,rt,wet,dark);x=flt(x,42,'high',2);k=int(.05*FS);e=np.sqrt(np.convolve(x*x,np.ones(k)/k,'same')+1e-12);x=x/(e/e.max()+.08)**squeeze      # a little tighter, as on a record
    i=int(np.argmax(np.abs(x)>.02*np.abs(x).max()));x=fade(x[max(0,i-60):][:int(L*FS)],.0008,min(.7,L*.35));t=tempfile.mktemp('.wav');sf.write(t,x/np.abs(x).max()*.5,FS);x=x/np.abs(x).max()*.5*10**((-24-lufs(t))/20);p=np.abs(x).max()
    if p>.8:x=np.tanh(x/p*1.25)/np.tanh(1.25)*.8
    sf.write(t,x,FS);o=os.path.join(OUT,name+'.mp3');subprocess.run(['ffmpeg','-v','error','-y','-i',t,'-ac','1','-b:a','64k',o],check=True);os.remove(t);print('%-14s %.2f s  peak %.2f  %6d bytes'%(name,len(x)/FS,np.abs(x).max(),os.path.getsize(o)))
S={}
def score(f):S[f.__name__.replace('_','-')]=f;return f
# ---------- the Maze: low, dark, in a stone hall ----------
@score
def mz_relic():
    """a relic out of a chest: a dark chord (E flat) that opens into D major"""
    M=Mix(2.6);M.roll(0,.36,45,.10,.6,.35);M.swell(.05,.35,.09);M.ch(0,'tu39 tb51 tb58 hn63 tp67 tp75',g=1);M.big(.40,'tu38 tb50 tb57 hn62 tb66 tp69 tp74',.95);M.timp(0,46,.45);M.timp(.40,50,.95);M.hit(.40,'gongHit_p',.22,2.2,1.6);save('mz-relic',M,2.3)
@score
def mz_hall():
    """a hall is empty of monsters: two strokes, one short open fifth"""
    M=Mix(1.6);M.timp(0,45,.7);M.timp(.15,50,1);M.ch(.15,'tu38 tb50 tb57 hn62',g=.75);save('mz-hall',M,1.15,1.3)
@score
def mz_floor():
    """a whole floor is done: B flat, C, D major"""
    M=Mix(2.8);M.ch(0,'tu46 tb53 tb58 hn62 tp70',g=1);M.ch(.21,'tu48 tb55 tb60 hn64 tp72',g=1.05);M.big(.42,'tu38 tb50 tb57 hn62 tb66 tp74 tp78',.95,1.1)
    M.timp(0,46,.5);M.timp(.21,48,.5);M.timp(.42,50,1);M.timp(.64,45,.4);M.timp(.84,50,.55);M.hit(.42,'cymbal-crash1_mf_rr1',.24,1.4,1.0);save('mz-floor',M,2.2)
@score
def mz_heart():
    """the Heart of the Maze: it beats twice, then the whole brass, G minor into D major, with the great gong"""
    M=Mix(5.2);M.beat(0,1.15);M.beat(.80,1.35);M.roll(1.15,.68,45,.06,.7,.42);M.swell(1.1,.74,.13)
    M.big(1.86,'tu43 tb50 tb55 tb58 hn62 tp67 tp70',.46,1.0,rel=.1);M.big(2.42,'tu38 tb50 tb57 tb66 hn62 hn57 tp69 tp74 tp78',1.55,1.25,rel=.5)
    M.timp(1.86,43,.8);M.timp(2.42,50,1.2);M.hit(1.86,'gongHit_mf',.30,2.6,1.9);M.hit(2.42,'cymbal-crash1_ff_rr2',.26,1.8,1.3);save('mz-heart',M,4.5,2.1,.5)
@score
def mz_life():
    """a heart mended, a life to spare: one beat, and horns"""
    M=Mix(2.2);M.beat(0,1.1);M.ch(.26,'hn53 hn57 hn60 tb65',.8,g=.62,v=2,shape=[(0,.5),(.35,1),(1,.55)],rel=.35);save('mz-life',M,1.7,1.5)
@score
def mz_good():
    """a good omen at the monolith: a horn calls, F and up to C, others join in"""
    M=Mix(3);M.ch(0,'hn53',.34,g=1.1,rel=.08);M.ch(.40,'hn60',.36,g=1.1,rel=.1);M.roll(.5,.36,53,.06,.5,.26,f='Timpani/Rolls/Timpani4_Roll_v5_rr1_Sum',base=52.6);M.ch(.86,'tu41 tb53 hn57 hn60 tb65 tp69',1.0,g=.72,shape=[(0,.85),(.35,1),(1,.5)],rel=.4);M.timp(.86,53,.5);save('mz-good',M,2.6,1.9,.5)
@score
def mz_bad():
    """a bad omen: the gong, and four trombones that slide down from a diminished chord (recorded falls)"""
    M=Mix(3);M.hit(0,'gongHit_mf',.45,3,2.2,rate=.9);M.timp(0,46,.75);M.ch(0,'tu39',.7,g=.6,rel=.3)
    for f,g in(('D2_1',.72),('F2_1',.7),('G#2_1',.65),('B2_1',.6)):x=on(rd(f'{VS}/Brass/OldTrombone/Fall/Trombone_Fall_{f}.wav'));y=pitch(x,.88);M.put(.10+rng.normal(0,.006),fade(y,.002,.1)/rms(y),g)
    save('mz-bad',M,2.4,2.0,.5)
@score
def mz_rank():
    """a new rank in the Maze: D, C, D in open fifths, long, short, long"""
    M=Mix(2.8);M.big(0,'tu38 tb50 tb57 hn62 tp69',.22,.9,rel=.06);M.ch(.36,'tu48 tb55 tb60 hn60 tp67',g=1);M.big(.52,'tu38 tb50 tb57 hn62 tp69 tp74',.9,1.1)
    M.timp(0,50,.7);M.timp(.36,48,.5);M.timp(.52,50,1);M.snare(.36,.08,5);M.snare(.52,.12,5);M.hit(.52,'cymbal-crash1_mp_rr1',.18,1.4,1.0);save('mz-rank',M,2.2)
@score
def mz_big():
    """a prize of the Maze: G minor, A, D major"""
    M=Mix(2.8);M.big(0,'tu43 tb50 tb55 hn58 tp67 tp70',.28,.95,rel=.06);M.ch(.36,'tu45 tb52 tb57 hn61 tp69 tp73',g=1);M.big(.56,'tu38 tb50 tb57 hn62 tb66 tp69 tp74',.95,1.12)
    M.timp(0,43,.6);M.timp(.36,45,.6);M.timp(.56,50,1);M.hit(.56,'cymbal-crash1_mf_rr2',.2,1.4,1.0);save('mz-big',M,2.1)
@score
def mz_beat():
    """a heart, two beats"""
    M=Mix(1.6);M.beat(0,1);M.beat(.50,.85);save('mz-beat',M,.95,.8,.2,2000)
@score
def mz_bell():
    """one stroke on a tubular bell (the riddle with the four bells plays it at four speeds)"""
    M=Mix(3);M.hit(0,'TB_hit_G4_v4_rr1',1,2.6,1.8,low=6500,rate=2/3);save('mz-bell',M,2.0,1.6,.25,2600,0)
@score
def mz_anvil():
    """the hammer on the anvil"""
    M=Mix(1.6);M.hit(0,'Anvil_Hit1_v3_Sum',1,1.2,.8,rate=.9);save('mz-anvil',M,.9,.5,.1,5000,0)
def smash(k,f):
    """glass goes to pieces, with some body under the splinters"""
    M=Mix(1.2);p='../Miscellania Raw/Misc 1/glass_break'+f;M.hit(0,p,1,.8,.3,rate=.85);M.hit(0,p,.6,.8,.3,low=4200,rate=.45);save('glass-smash-%d'%k,M,.6,.25,.08,6000,0)
@score
def glass_smash_1():smash(1,'5')
@score
def glass_smash_2():smash(2,'7')
@score
def glass_smash_3():smash(3,'')
# ---------- Sparta: out in the open, trumpets and drums ----------
OPEN=dict(rt=.8,wet=.26,dark=3600)
@score
def war_place():
    """a place is yours: three short, one long, B flat"""
    M=Mix(2.2)
    for k in range(3):M.ch(.125*k,'tp65 tb58 tb53',g=1);M.snare(.125*k,.10+.02*k,5)
    M.big(.375,'tu46 tb53 tb58 hn62 tp70 tp74',.8,1.15,rel=.22);M.bd(.375,.6);M.timp(.375,46,.6);M.snare(.375,.16,7);M.hit(.375,'cymbal-crash1_mf_rr1',.24,1.2,.9);save('war-place',M,1.75,**OPEN)
@score
def war_rank():
    """a new rank in the army: B flat, E flat, B flat with a roll of the snare drum in front"""
    M=Mix(2.4);M.roll(0,.30,None,.35,1,.95,'Snare2-rollSN_v5_rr1_Sum',rel=.03);M.big(.33,'tu46 tb53 tb58 hn65 tp70 tp74',.24,1,rel=.07);M.ch(.71,'tu39 tb55 tb58 hn63 tp70 tp75',g=1.1);M.big(.87,'tu46 tb53 tb58 hn62 tp74 tp77',.8,1.15,rel=.22)
    M.bd(.33,.5);M.bd(.87,.6);M.snare(.33,.15);M.snare(.71,.10,5);M.snare(.87,.16);M.timp(.71,51,.4);M.timp(.87,46,.7);M.hit(.87,'cymbal-crash1_mf_rr2',.22,1.2,.9);save('war-rank',M,2.2,**OPEN)
@score
def war_wave():
    """a wave beaten back: a flourish on the drum, one stab"""
    M=Mix(1.4);M.roll(0,.17,None,.5,1,1.0,'Snare2-rollSN_v5_rr1_Sum',rel=.02,start=2.);M.ch(.21,'tu46 tb53 tb58 hn65 tp70 tp77',g=1.05);M.bd(.21,.7);M.snare(.21,.2);M.hit(.21,'cymbal-crashshort_v1',.18,.5,.3);save('war-wave',M,.95,**OPEN)
@score
def war_champion():
    """the champion lies there: triads that march down and up again, B flat, A flat, G flat, A flat, B flat"""
    M=Mix(4.4);M.roll(0,.34,None,.3,1,.95,'Snare2-rollSN_v5_rr1_Sum',rel=.03);q=.25;t=.38
    for k,(c,m) in enumerate((('tu46 tb53 tb58 hn62 tp70 tp74',46),('tu44 tb51 tb56 hn60 tp68 tp72',44),('tu42 tb49 tb54 hn58 tp66 tp70',42),('tu44 tb51 tb56 hn60 tp68 tp72',44))):M.big(t+q*k,c,.13,1.05,rel=.05);M.snare(t+q*k,.12,5);M.timp(t+q*k,m,.5)
    u=t+q*4;M.big(u,'tu34 tu46 tb53 tb58 hn62 hn65 tp74 tp77',1.35,1.25,rel=.35);M.bd(u,.8);M.timp(u,46,.9);M.snare(u,.18);M.hit(u,'cymbal-crash1_ff_rr1',.28,1.8,1.3);M.roll(u+.4,.70,46,.15,.6,.32,'Timpani/Rolls/Timpani2_Roll_v5_rr1_Sum',47.6);M.ch(u+1.2,'tu46 tb53 tb58 hn62 tp74 tp77',g=.9);M.bd(u+1.2,.6);M.timp(u+1.2,46,.7);save('war-champion',M,3.5,**OPEN)
@score
def war_good():
    """well done, soldier: a flam and one chord"""
    M=Mix(1.4);M.snare(0,.09,5);M.snare(.08,.17);M.ch(.08,'tu46 tb53 tb58 hn62 tp70',g=1);M.bd(.08,.5);save('war-good',M,.75,**OPEN)
@score
def war_best():
    """a prize of the army, a new best: F, B flat, short and long"""
    M=Mix(2);M.ch(0,'tu41 tb53 tb57 hn60 tp69',g=1.05);M.snare(0,.14,5);M.big(.19,'tu46 tb53 tb58 hn62 tp70 tp77',.62,1.1,rel=.2);M.bd(.19,.6);M.timp(.19,46,.7);M.snare(.19,.18);M.hit(.19,'cymbal-crash1_mp_rr2',.2,1.0,.8);save('war-best',M,1.35,**OPEN)
@score
def war_peace():
    """peace: a slow hymn of the horns and trombones, B flat, E flat, F, B flat"""
    M=Mix(5.4);q=.60
    for k,c in enumerate(('tu46 tb53 tb58 hn62 hn65','tu39 tb55 tb58 hn63 tp67','tu41 tb53 tb57 hn60 tp69')):M.ch(q*k,c,q-.02,g=.8,shape=[(0,.8),(.4,1),(1,.8)],rel=.14)
    M.roll(q*2.2,q*.8,46,.05,.6,.35,'Timpani/Rolls/Timpani2_Roll_v5_rr1_Sum',47.6);M.swell(q*2.1,q*.9,.10);M.ch(q*3,'tu34 tu46 tb53 tb58 hn62 hn65 tp70 tp74',1.7,g=.95,shape=[(0,.95),(.3,.9),(.6,.7),(1,.35)],rel=.6);M.timp(q*3,46,.7);M.bd(q*3,.4);M.hit(q*3,'cymbal-crash1_mp_rr1',.22,1.6,1.2);save('war-peace',M,4.3,1.4,.34,3000)
@score
def war_gong():
    """the gong of the arena: it begins"""
    M=Mix(3);M.hit(0,'gongHit_f',1,2.6,1.9);M.bd(0,.35);save('war-gong',M,2.2,.8,.15,3600,0)
# ---------- Mecharis: the organ of a merry-go-round, with its drum ----------
FAIR=dict(rt=.6,wet=.2,dark=4200,squeeze=.06)
@score
def mec_good():
    """a job done: G seventh, C"""
    M=Mix(1.5);M.org(0,(59,65,67,74),.09,.7);M.org(.16,(60,64,67,76),.36,.8);M.org(.16,(48,),.36,.6);M.snare(0,.10,5);M.bd(.16,.4);M.snare(.16,.10,5);save('mec-good',M,.8,**FAIR)
@score
def mec_rank():
    """a new rank: C, F, G, C, oom-pah"""
    M=Mix(2.6);q=.21
    for k,(c,b) in enumerate((((60,64,67,72),48),((60,65,69,77),53),((59,62,67,74),43))):M.org(q*k,c,.12,.75);M.org(q*k,(b,),.12,.6);M.snare(q*k+q/2,.10,5);M.bd(q*k,.35)
    M.org(q*3,(60,64,67,72,76),.85,.8);M.org(q*3,(48,55),.85,.5);M.bd(q*3,.5);M.hit(q*3,'cymbal-crash1_mp_rr1',.15,1.2,.9);M.snare(q*3,.12);save('mec-rank',M,1.75,**FAIR)
@score
def mec_big():
    """something great: up the chord, a turn, and all the stops"""
    M=Mix(3)
    for t,m,d in((0,67,.09),(.13,72,.09),(.26,76,.09),(.39,79,.20),(.65,76,.09)):M.org(t,(m,m-12),d,.8)
    M.org(.39,(60,64,67),.20,.55);M.org(.65,(59,62,67),.09,.55);M.org(.78,(60,64,67,72,79,84),1.0,.75);M.org(.39,(48,),.2,.6);M.org(.65,(43,),.09,.6);M.org(.78,(48,55),1.0,.5)
    M.roll(0,.36,None,.25,.8,.35,'Snare2-rollSN_v5_rr1_Sum',rel=.02);M.bd(.39,.45);M.snare(.52,.10,5);M.snare(.65,.10,5);M.bd(.78,.6);M.snare(.78,.14);M.hit(.78,'cymbal-crash1_mf_rr1',.2,1.3,1.0);save('mec-big',M,2.1,**FAIR)
@score
def mec_gold():
    """the golden one caught: a run up the pipes"""
    M=Mix(1.7)
    for k,m in enumerate((72,74,76,77,79,81,83)):M.org(.045*k,(m,),.035,.8)
    M.org(.32,(64,67,72,76,84),.38,.75);M.bd(.32,.4);M.hit(.32,'cymbal-crashshort_v1',.12,.5,.3);save('mec-gold',M,1.0,**FAIR)
# ---------- Inkwell: a small band in a smoky club ----------
CLUB=dict(rt=.7,wet=.24,dark=3000,squeeze=.08)
@score
def ink_tada():
    """a trick came off: ta-daa, C seventh, F"""
    M=Mix(1.9);M.ch(0,'mu69 mu72',.08,1);M.pno(0,(52,58,64),.4,.10);M.pluck(0,36,.6,.14);M.ch(.17,'mu72 mu77',.52,1.05,rel=.16);M.pno(.17,(53,57,60,65),.45,.7);M.pluck(.17,41,.8,.6);M.hit(.17,'susCymb1-hitstick_mp_rr1',.14,.9,.6);save('ink-tada',M,1.1,**CLUB)
@score
def ink_pay():
    """paid: three quick notes"""
    M=Mix(1.3);M.ch(0,'mu77',.07,.9);M.ch(.11,'mu74',.07,.8);M.ch(.22,'mu77',.17,1);M.pno(.22,(57,60,65),.4,.3);M.pluck(.22,41,.7,.35);save('ink-pay',M,.75,**CLUB)
@score
def ink_find():
    """something lost turns up: the bass walks there, the trumpet says wah-waah over C seventh with a sharp ninth"""
    M=Mix(2.6);e=.17
    for k,m in enumerate((41,44,46,47)):M.pluck(e*k,m,.8,.2)
    for k in(1,3):M.hit(e*k,'susCymb1-hitstick_pp_rr1',.07,.2,.12)
    M.pluck(e*4,36,1,.8);M.pno(e*4,(52,58,63),.4,.9);M.wah(e*4,75,.24,.9);M.wah(e*4+.30,75,.62,1,((0,0),(.3,1),(1,.1)));save('ink-find',M,1.8,**CLUB)
@score
def ink_rank():
    """a new rank in town: a swinging line up to the ninth"""
    M=Mix(2.9)
    for t,m,d in((0,72,.20),(.235,75,.09),(.353,77,.20),(.588,75,.09),(.706,80,.28),(1.06,81,.80)):M.ch(t,f'mu{m}',d,1)
    M.ch(1.06,'mu77 mu72',.80,.55)
    for t,m in((0,41),(.353,45),(.706,48),(1.06,41)):M.pluck(t,m,.8,.3 if t<1 else .8)
    for t in(.235,.588):M.pno(t,(57,63,67),.35,.09)
    M.pno(1.06,(57,63,67,72),.4,.9)
    for t in(0,.353,.588,.706):M.hit(t,'susCymb1-hitstick_pp_rr1',.07,.25,.15)
    M.hit(1.06,'susCymb1-hitstick_mp_rr1',.14,1.2,.9);save('ink-rank',M,2.1,**CLUB)
@score
def ink_big():
    """The End: the last bars of every old cartoon, and the button on them"""
    M=Mix(3.8)
    for t,m,d in((0,76,.14),(.22,77,.07),(.33,76,.07),(.44,74,.14),(.66,72,.14),(.88,77,1.0)):M.ch(t,f'mu{m}',d,1)
    M.ch(.88,'mu72 mu69',1.0,.58)
    for t,c,b,L in((0,(52,58,64),36,.12),(.44,(53,59,65),43,.12),(.66,(52,58,64),36,.12),(.88,(53,57,62,67,72),41,1.0)):M.pno(t,c,.42,L);M.pluck(t,b,.8,max(.2,L))
    M.swell(.40,.48,.09);M.hit(.88,'cymbal-crash1_mp_rr1',.15,1.2,.9);M.pno(2.12,(41,53,57,65),.5,.12);M.pluck(2.12,41,.9,.3);M.bd(2.12,.35);save('ink-big',M,2.7,**CLUB)
# ---------- Pip's farm: wood, small and dry ----------
BARN=dict(rt=.35,wet=.16,dark=3000,squeeze=.04)
@score
def pip_best():
    """work done as well as it can be: Shave and a haircut, two bits (1899, nobody's)"""
    M=Mix(2.8);q=.225
    for b,m,lo in((0,72,64),(1,67,0),(1.5,67,0),(2,69,65),(3,67,64),(5,71,65),(6,72,64)):
        M.wood(q*b,m,1 if b in(0,2,5,6) else .8)
        if lo:M.wood(q*b,lo,.55)
        M.wood(q*b,m+12,.20,'x',.3)
    M.tok(0,.5,0);M.tok(q*2,.45,1);M.tok(q*3,.4,0);M.tok(q*5,.6,1);M.tok(q*6,.7,0);M.wood(q*6,48,.6);M.clave(q*5,.10);M.clave(q*6,.12);save('pip-best',M,2.1,**BARN)
@score
def pip_one():
    """done, more or less"""
    M=Mix(1.4);M.wood(0,67,.9);M.wood(.17,72,1);M.wood(.17,64,.5);M.tok(0,.4,1);M.tok(.17,.5,0);save('pip-one',M,.8,**BARN)
@score
def pip_two():
    """done well: four steps up"""
    M=Mix(1.7)
    for k,m in enumerate((67,69,71,72)):M.wood(.145*k,m,.85+.05*k);M.tok(.145*k,.35,k%2)
    for m in(60,64,67):M.wood(.435,m,.5)
    M.wood(.435,84,.2,'x',.3);save('pip-two',M,1.05,**BARN)
@score
def pip_good():
    """good news on the farm: C, E, G and a knock"""
    M=Mix(1.5);M.wood(0,72,1);M.wood(0,60,.55);M.wood(.13,76,.9);M.wood(.26,79,1);M.wood(.26,64,.5);M.tok(0,.4,0);M.tok(.26,.4,0);M.tok(.42,.5,1);save('pip-good',M,.95,**BARN)
@score
def pip_rank():
    """a new rank on the farm: up to the high C, down to G and back"""
    M=Mix(2.2);q=.14
    for b,m in((0,72),(1,76),(2,79),(3,84),(5,79),(6,84)):M.wood(q*b,m,1 if b in(0,3,6) else .8);M.wood(q*b,m+12 if m<84 else m,.18,'x',.3)
    for b,c in((0,(48,64)),(3,(60,67)),(5,(55,62)),(6,(48,60,64,67))):
        for m in c:M.wood(q*b,m,.5)
    for b in(0,3,6):M.tok(q*b,.55,0)
    for b in(1,2,5):M.tok(q*b,.35,1)
    save('pip-rank',M,1.6,**BARN)
@score
def pip_big():
    """the whole farm is proud: a little march"""
    M=Mix(2.9);q=.155
    for b,m,g in((0,67,.8),(1,72,1),(2,74,.8),(3,76,.9),(4,79,1),(6,76,.85),(7,77,.8),(8,79,1),(10,84,1)):M.wood(q*b,m,g);M.wood(q*b,m+12 if m<80 else m,.18,'x',.3)
    for b,c in((1,(48,60,64)),(4,(55,64)),(6,(57,60)),(8,(55,59,65)),(10,(48,60,64,67))):
        for m in c:M.wood(q*b,m,.5)
    for b in(1,4,8,10):M.tok(q*b,.55,0)
    for b in(2,3,6,7,9):M.tok(q*b,.35,1)
    save('pip-big',M,2.3,**BARN)
@score
def pip_whistle():
    """he whistles for the dog: a piccolo, bent up into the note as lips do it"""
    M=Mix(1);x=on(rd(f'{VS}/Woodwinds/Piccolo/Sus/piccolo_G5_sustain1.wav'),.2);n=int(.34*FS);r=np.interp(np.arange(n)/FS,(0,.07,.26,.34),(.80,1.0,1.0,1.10));y=np.interp(np.cumsum(r),np.arange(len(x)),x);y=fade(y,.012,.05);M.put(0,y/rms(y),1);save('pip-whistle',M,.42,.4,.12,5000,0)
@score
def pip_birthday():
    """his birthday: the first and the last line of the song everybody knows (the tune is of 1893)"""
    M=Mix(4.6);q=.31;t=0
    for L in(((0,72),(.75,72),(1,74),(2,72),(3,77),(4,76)),((6,82),(6.75,82),(7,81),(8,77),(9,79),(10,77))):
        for b,m in L:M.wood(q*b,m,1);M.wood(q*b,m+12,.16,'x',.3)
    for b,c in((1,(53,60,65)),(2,(57,)),(3,(57,65)),(4,(48,58,64)),(5,(60,)),(7,(53,60,65)),(8,(57,)),(9,(48,58,64)),(10,(53,57,60))):
        for m in c:M.wood(q*b,m,.5)
    for b in(1,4,7,10):M.tok(q*b,.5,0)
    for b in(2,3,5,8,9):M.tok(q*b,.3,1)
    save('pip-birthday',M,3.9,**BARN)
for n,f in S.items():
    if not ONLY or n in ONLY:f()
