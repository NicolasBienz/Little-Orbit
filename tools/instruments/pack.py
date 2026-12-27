"""The instruments' recordings (13zx-music-0-sound.js): every note of an instrument in one small mono mp3, with the table of where each lies (MUSN, printed at the end: paste it into that file).
All sources are CC0 1.0. In an empty folder D (nothing in it is ever run, files are only read out of git):
  git clone --depth 1 --filter=blob:none --no-checkout https://github.com/sgossner/VCSL.git vcsl                                (Versilian Community Sample Library: Steinway B grand, brake drums, cowbell, woodblock, claps)
  git clone ... https://github.com/sfzinstruments/karoryfer.shinyguitar.git shiny                                              (an archtop guitar, D. Smolken)
  git clone ... https://github.com/sfzinstruments/karoryfer.black-and-green-guitars.git black-and-green-guitars                 (a green Gretsch Anniversary, Brian Wood)
  git clone ... https://github.com/sfzinstruments/karoryfer.big-rusty-drums.git big-rusty-drums                                 (a drum kit)
python3 -I tools/instruments/pack.py D OUT [names]      needs numpy, scipy, soundfile, ffmpeg. Files start with a click (mShift, 13oh): browsers put the front of an mp3 a little off."""
import sys,os,io,json,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample,resample_poly
D,OUT=sys.argv[1:3];ONLY=set(sys.argv[3].split(',')) if len(sys.argv)>3 else None;FS=44100;TAB={}
def rd(r,p):
    b=subprocess.run(['git','-C',f'{D}/{r}','cat-file','blob',f'HEAD:{p}'],check=True,capture_output=True).stdout;x,f=sf.read(io.BytesIO(b));x=x if x.ndim==1 else x.mean(1);return x if f==FS else resample_poly(x,FS,f)
def hp(x,f):return sosfilt(butter(2,f,'high',fs=FS,output='sos'),x)
def onset(x,th=.03,pre=.002):e=np.abs(x);i=int(np.argmax(e>th*e.max()));return x[max(0,i-int(pre*FS)):]
def fade(x,a=.0008,b=.25):
    x=x.copy();i,j=max(1,int(a*FS)),max(1,int(b*FS));x[:i]*=np.linspace(0,1,i);x[-j:]*=np.linspace(1,0,j)**1.6;return x
def f0of(x,want):
    """the pitch near where it should be (within a semitone and a half), octave-proof because the name says which note it is"""
    s=x[int(.10*FS):int(.10*FS)+32768];s=s*np.hanning(len(s));F=np.abs(np.fft.rfft(s,len(s)*4));fr=FS/(len(s)*4);best=(-1,want)
    for f in want*2**(np.arange(-1.5,1.5,.01)/12):
        g=sum(F[int(round(f*h/fr))-1:int(round(f*h/fr))+2].max()/h**.35 for h in range(1,9) if f*h<16000)
        if g>best[0]:best=(g,f)
    return best[1]
class Pack:
    def __init__(s,name):s.n=name;t=np.arange(int(.006*FS))/FS;s.x=[np.zeros(int(.1*FS)),.95*np.sign(np.sin(2*np.pi*1000*t))*.9,np.zeros(int(.25*FS)-len(t))];s.t=[];s.at=sum(map(len,s.x))
    def add(s,key,x,g,ls=0,le=0):
        k=int(.06*FS);e=np.sqrt(np.convolve(x*x,np.ones(k)/k,'same').max());x=x*g/e;m=np.abs(x).max();x=x*min(1,.93/m);s.t.append([key,round(s.at/FS,3),round(len(x)/FS,3)]+([round(ls,4),round(le,4)] if le else []));gap=np.zeros(int(.06*FS));s.x+=[x,gap];s.at+=len(x)+len(gap)
    def save(s,rate,sr):
        w=f'{OUT}/{s.n}.wav';sf.write(w,np.concatenate(s.x),FS);p=f'{OUT}/{s.n}.mp3';subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-ac','1','-ar',str(sr),'-b:a',rate,'-map_metadata','-1',p],check=True);os.remove(w);TAB[s.n]=s.t;print(s.n,round(s.at/FS,1),'s',os.path.getsize(p))
NN={'c':0,'c#':1,'db':1,'d':2,'eb':3,'e':4,'f':5,'f#':6,'gb':6,'g':7,'ab':8,'a':9,'bb':10,'b':11}
def midi(n,o=0):return NN[n[:-1].lower()]+12*(int(n[-1])+1)+12*o
def note(P,r,p,m,sec,g,rel=.35,cut=0):
    x=onset(rd(r,p));f=f0of(x,440*2**((m-69)/12));c=1200*np.log2(f/(440*2**((m-69)/12)));x=resample(x,int(len(x)*2**(c/1200)));x=hp(x,max(25,.6*440*2**((m-69)/12)));x=x[:int(sec*FS)];P.add(m,fade(x,b=min(rel,sec*.4)),g);print(' ',m,p.split('/')[-1],f'{c:+.0f} cents',round(len(x)/FS,2),'s')
want=lambda n:not ONLY or n in ONLY
OCT=0
if want('ins-grand'):
    P=Pack('ins-grand')
    for n in 'C2 F#2 C3 F#3 C4 F#4 C5 F#5 C6 F#6 C7'.split():m=midi(n);note(P,'vcsl',f'Chordophones/Zithers/Grand Piano, Steinway B/Sus/JHPiano_Sus_Close_{n}_vl3_rr1.wav',m,4.3-2.7*(m-36)/60,.17,rel=.9)
    P.save('56k',32000)
ORG={n:f'Aerophones/Edge-blown Aerophones/Pipe Organ/Loud/Rode_Man3Open_{n[:-1]+str(int(n[-1])+OCT)}.wav' for n in 'C2 F#2 C3 F#3 C4 F#4 C5 F#5 C6'.split()}
if want('ins-organ'):
    # held notes: from .5 s on they go round, the place where the end fits the start best, melted together over a quarter of a second
    P=Pack('ins-organ')
    for n in 'C2 F#2 C3 F#3 C4 F#4 C5 F#5 C6'.split():
        m=midi(n);p=ORG[n];x=onset(rd('vcsl',p));f=f0of(x,440*2**((m-69)/12));x=resample(x,int(len(x)*f/(440*2**((m-69)/12))));X=int(.25*FS);a=int(.5*FS);best=(-9,0)
        for e in range(a+int(1.0*FS),min(len(x)-FS//5,a+int(1.35*FS)),5):
            u,v=x[a-X:a:3],x[e-X:e:3];c=float((u*v).sum()/np.sqrt((u*u).sum()*(v*v).sum()+1e-9))
            if c>best[0]:best=(c,e)
        c,e=best;y=x[:e+int(.05*FS)].copy();r=np.linspace(0,1,X);w0,w1=(1-r,r) if c>.6 else (np.sqrt(1-r),np.sqrt(r));y[e-X:e]=x[e-X:e]*w0+x[a-X:a]*w1;y[e:]=x[a:a+len(y)-e];P.add(m,fade(y,.004,.02),.13,a/FS,e/FS);print(' ',m,p.split('/')[-1],'loop',round((e-a)/FS,2),'corr',round(c,2))
    P.save('48k',24000)
if want('ins-arch'):
    P=Pack('ins-arch')
    for n in 'e2 gb2 a2 c3 eb3 gb3 a3 c4 eb4 gb4 a4 c5 eb5 gb5'.split():m=midi(n);note(P,'shiny',f'Samples/acoustic/{n}_vl3_rr1_1.wav',m,2.7-1.2*(m-40)/38,.17,rel=.7)
    x=fade(onset(rd('shiny','Samples/acoustic/mute_strings4_rr3_1.wav'))[:int(.22*FS)],b=.1);P.add('chk',x,.10);P.save('56k',32000)
if want('ins-elec'):
    P=Pack('ins-elec')
    for n in 'e3 ab3 c4 e4 ab4 c5 e5 ab5 c6 e6'.split():m=midi(n,-1);note(P,'black-and-green-guitars',f'Samples/green/ord/twang_{n}_mf_rr1.wav',m,3.0-1.2*(m-40)/36,.17,rel=.7)
    P.save('48k',24000)
if want('ins-drums'):
    P=Pack('ins-drums');B='big-rusty-drums';V='vcsl'
    def mix(*L):
        X=[(rd(r,p),g) for r,p,g in L];n=min(len(x) for x,_ in X);return sum(x[:n]*g for x,g in X)
    def hit(key,x,sec,g,rel=.15):P.add(key,fade(onset(x,.05)[:int(sec*FS)],b=rel),g)
    S='Samples/'
    hit('kick',mix((B,S+'kick_24/kick/kick/k_vl8_rr4.flac',1),(B,S+'kick_24/kick/oh/k_vl8_rr2.flac',.8)),.55,.26)
    hit('snr',mix((B,S+'snare_14/tcenter/top/sn_tall_vl4_rr4.flac',1),(B,S+'snare_14/tcenter/oh/sn_tall_vl4_rr4.flac',1)),.42,.20)
    hit('sft',mix((B,S+'snare_14/tcenter/top/sn_tall_vl2_rr3.flac',1),(B,S+'snare_14/tcenter/oh/sn_tall_vl2_rr3.flac',1)),.34,.13)
    hit('rim',rd(V,'Idiophones/Struck Idiophones/Woodblock/wood_click_f_rr1.wav'),.18,.10,.08)
    hit('hh',rd(B,S+'hihat_14/tc/oh/ht_tc_vl6_rr3.flac'),.20,.10,.1)
    hit('hp',rd(B,S+'hihat_14/chik/oh/ht_chik_vl3_rr3.flac'),.20,.08,.1)
    hit('ho',rd(B,S+'hihat_14/open/oh/ht_open_vl5_rr1.flac'),1.0,.11,.5)
    hit('t1',mix((B,S+'tom_14/center/cl/t14_vl5_rr3.flac',1),(B,S+'tom_14/center/oh/t14_vl5_rr3.flac',1)),.80,.20,.4)
    hit('t2',mix((B,S+'tom_18/center/cl/t18_vl6_rr2.flac',1),(B,S+'tom_18/center/oh/t18_vl6_rr2.flac',1)),1.0,.22,.5)
    hit('cr',rd(B,S+'crash_17/cr/oh/cr_vl4_rr1.flac'),2.4,.15,1.6)
    hit('rd',rd(B,S+'ride_22/rd/oh/rd_vl6_rr1.flac'),1.7,.09,1.1)
    hit('rb',rd(B,S+'ride_22/bl/oh/rd_bl_vl2_rr2.flac'),1.3,.10,.9)
    hit('bd1',rd(V,'Idiophones/Struck Idiophones/Brake Drum/BrakeDrum1_Hammer_v2_rr1_Mid.wav'),1.3,.12,.9)
    hit('bd2',rd(V,'Idiophones/Struck Idiophones/Brake Drum/BrakeDrum2_Hammer1_v2_rr1_Mid.wav'),.8,.12,.5)
    hit('cow',rd(V,'Idiophones/Struck Idiophones/Cowbells/Cowbell1_Normal_v3_rr1_Mid.wav'),.5,.12,.3)
    P.save('64k',32000)
if want('ins-clap'):
    P=Pack('ins-clap')
    for i in(1,2,3):P.add('c%d'%i,fade(onset(rd('vcsl',f'Idiophones/Struck Idiophones/Claps/Clap_rr{i}.wav'),.05)[:int(.32*FS)],b=.15),.10)
    for i in(2,3):P.add('s%d'%i,fade(onset(rd('vcsl',f'Idiophones/Struck Idiophones/Claps/SoloClap_vl{i}.wav'),.05)[:int(.22*FS)],b=.1),.10)
    P.add('tick',fade(onset(rd('vcsl','Idiophones/Struck Idiophones/Woodblock/wood_click_mp.wav'),.05)[:int(.14*FS)],b=.07),.10);P.save('56k',32000)
print('const MUSN='+json.dumps(TAB,separators=(',',':'))+';')
