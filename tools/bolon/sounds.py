"""Bolon's sounds, cut and shaped from recordings (all CC0): ESC-50 clips whose originals on freesound.org are CC0 (listed in sounds/README.md) and the VSCO 2 Community Edition piano and organ.
python3 tools/bolon/sounds.py <folder with the ESC-50 wavs> <VSCO-2-CE folder> <out folder>"""
import sys,os,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve,resample,resample_poly
ESC,VS,OUT=sys.argv[1],sys.argv[2],sys.argv[3];ONLY=set(sys.argv[4].split(',')) if len(sys.argv)>4 else None;FS=44100;rng=np.random.default_rng(5)
def lp(x,f,n=4):return sosfilt(butter(n,min(f,FS*.49),'low',fs=FS,output='sos'),x)
def hp(x,f,n=2):return sosfilt(butter(n,f,'high',fs=FS,output='sos'),x)
def bp(x,a,b,n=2):return sosfilt(butter(n,[a,b],'band',fs=FS,output='sos'),x)
def rd(p):x,f=sf.read(p);x=x if x.ndim==1 else x.mean(1);return x if f==FS else resample_poly(x,FS,f)
def esc(n,a=0,b=5):x=rd(f'{ESC}/{n}.wav');return x[int(a*FS):int(b*FS)]
def pitch(x,k):return resample(x,int(len(x)/k))
def loop(x,xf=.5):
    """its end melts into its beginning"""
    k=int(xf*FS);n=len(x)-k;y=x[:n].copy();r=np.linspace(0,1,k);y[:k]=y[:k]*np.sqrt(r)+x[n:]*np.sqrt(1-r);return y
def fade(x,a=.004,b=.05):
    x=x.copy();i,j=int(a*FS),int(b*FS);x[:i]*=np.linspace(0,1,i);x[-j:]*=np.linspace(1,0,j)**1.5;return x
def verb(x,rt=1.2,wet=.25,dark=3500):
    n=int(rt*FS);h=lp(rng.standard_normal(n)*np.exp(-6.9*np.arange(n)/n),dark,2);h/=np.sqrt((h**2).sum());y=np.concatenate([x,np.zeros(n-1)]);return y+wet*fftconvolve(x,h)
def level(x,w=.05,amt=.6):
    """evens out loud and quiet passages"""
    k=int(w*FS);e=np.sqrt(np.convolve(x*x,np.ones(k)/k,'same')+1e-9);return x/(e/e.max()+.05)**amt
def save(name,x,peak=.8,rate='48k',sr=32000):
    if ONLY and name not in ONLY:return
    x=x/np.abs(x).max()*peak;w=f'/tmp/snd/{name}.wav';sf.write(w,x,FS);p=f'{OUT}/{name}.mp3';subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-ac','1','-ar',str(sr),'-b:a',rate,p],check=True);print(name,round(len(x)/FS,2),'s',os.path.getsize(p))
# ---- the kitchen: oil hissing and spitting
n=int(5*FS);cr=hp(esc('4-182368-A-12'),900)[:n];st=hp(esc('5-213802-A-12'),1100)[:n];c2=hp(esc('3-158476-A-12'),1400)[:n];hs=bp(rng.standard_normal(n),2600,9000);t=np.arange(n)/FS
hs*=.55+.2*np.sin(2*np.pi*.6*t)+.25*lp(np.abs(cr)/np.abs(cr).max(),9,2)*8;f=cr/np.abs(cr).max()*.9+st/st.std()*.05+c2/np.abs(c2).max()*.6+hs/hs.std()*.055
save('bol-fry',loop(np.tanh(f*1.3),.8),.6)
# ---- people talking all at once: many voices, no words
def voice(sec,f0,sz):
    n=int(sec*FS);t=np.arange(n)/FS;V=[(730,1090,2440),(570,840,2410),(300,870,2240),(530,1840,2480),(270,2290,3010),(660,1720,2410),(490,1350,1690)];k=int(sec*4.6);tt=np.sort(rng.uniform(0,sec,k));F=np.zeros((3,n));A=np.zeros(n)
    kn=np.linspace(0,sec,k+1);seq=[V[i] for i in rng.integers(0,7,k+1)];from numpy import interp
    for i in range(3):F[i]=interp(t,kn,[s[i]*sz for s in seq])
    amp=rng.uniform(.25,1,k+1);
    for i in range(0,k,int(rng.integers(7,12))):amp[i]=0;amp[min(k,i+1)]=0
    A=interp(t,kn,amp)*(.45+.55*np.abs(np.sin(np.pi*4.6*t+rng.uniform(0,3))));p=f0*interp(t,kn,1+.22*rng.standard_normal(k+1).clip(-1.5,1.5));ph=2*np.pi*np.cumsum(p)/FS;y=np.zeros(n)
    for h in range(1,24):
        fh=p*h;g=sum(a/(1+((fh-F[i])/(w*sz))**2) for i,(w,a) in enumerate(((90,1.),(120,.6),(170,.3))));y+=np.sin(ph*h)*g/h**.35*(fh<5200)
    y+=.10*bp(rng.standard_normal(n),2500,7000)*(rng.uniform(size=n)<.5);return y*A
L=11;m=np.zeros(int(L*FS))
for i in range(15):
    v=voice(L,rng.choice([105,118,130,190,205,225,260]),1.0 if i%2 else 1.13);v=v/v.std();m+=lp(v,rng.uniform(1100,3000),2)*rng.uniform(.4,1)
m=lp(verb(m,.9,.6,2600)[:int(L*FS)],2600,2);save('bol-crowd',loop(m,1.0),.6,'40k',24000)
# ---- laughter, a cheer, a wheee
save('bol-laugh1',fade(esc('1-72695-A-26',0,2.05)),.8);save('bol-laugh2',fade(esc('4-164243-A-26',0,2.7),.01,.4),.8);save('bol-laugh3',fade(esc('3-118487-A-26',0,2.45)),.8)
save('bol-cheer',fade(esc('5-221567-A-22',0,3.3),.05,1.2),.8)
# ---- the chiva: its diesel, and a horn that knows a tune (one real car horn, played at seven pitches)
save('bol-engine',loop(level(hp(esc('3-128160-A-44',0,4.2),45),.2,.3),.5),.7)
H=esc('2-125520-A-43',1.05,2.35);H=H/np.abs(H).max();a=np.fft.rfft(H*np.hanning(len(H)));fr=np.fft.rfftfreq(len(H),1/FS);b=(fr>180)&(fr<900);f0=fr[b][np.abs(a[b]).argmax()];print('horn',f0)
def hn(midi,sec):
    k=440*2**((midi-69)/12)/f0;s=H[int(.05*FS):];y=pitch(s,k);n=int(sec*FS)
    while len(y)<n+4000:y=np.concatenate([y[:-3000],y[-3000:]*np.linspace(1,0,3000)+y[2000:5000]*np.linspace(0,1,3000),y[5000:]])
    return fade(y[:n],.006,.03)
Q=.19;tune=[(67,1),(67,1),(67,1),(72,1.6),(76,1.2),(67,1),(67,1),(67,1),(72,1.6),(76,2.2),(72,1.5),(72,.6),(71,.6),(71,.6),(69,.6),(69,.6),(67,2.4)];x=np.zeros(int(6*FS));at=0
for i,(p,d) in enumerate(tune[:10]):
    y=hn(p-5,d*Q*.92)+.6*hn(p-5-12,d*Q*.92);j=int(at*FS);x[j:j+len(y)]+=y;at+=d*Q
save('bol-horn',lp(verb(x[:int((at+.1)*FS)],.5,.2),6500,2),.8)
# ---- the roller coaster: wheels over the joints of a track
save('bol-track',loop(level(hp(esc('4-165791-A-45',0,5),70),.12,.35),.6),.75)
# ---- the zoo
save('bol-birds',loop(hp(esc('4-223127-A-14'),1300,4),.7),.6);c=esc('1-75162-A-9',0,1.9);save('bol-squawk',fade(pitch(hp(c,500),1.55),.01,.2),.75);c=esc('4-138344-A-9',0,1.3);save('bol-squawk2',fade(pitch(hp(c,500),1.35),.01,.2),.75)
c=esc('4-164243-A-26',.1,1.9);y=pitch(c,1.75);save('bol-monkey',fade(y*(.6+.4*np.sign(np.sin(2*np.pi*6.5*np.arange(len(y))/FS))*.5+.2),.01,.1),.75)
c=esc('1-121951-A-8',.75,1.95);save('bol-llama',fade(pitch(hp(c,150),.86),.03,.2),.75)
# ---- water in the fountain, a sip, crickets after dark, fireworks
w=np.concatenate([esc('3-108451-A-17',1.05,2.45),esc('3-108451-A-17',4.0,5.0)]);save('bol-water',loop(level(hp(w,350),.15,.5),.5),.6)
save('bol-sip',fade(esc('4-194808-A-29',.2,2.0),.01,.15),.8);save('bol-cricket',loop(hp(esc('3-155766-A-13'),1500,4),.8),.6);save('bol-boom1',fade(esc('2-117616-A-48',0,2.6),.002,.5),.85,'48k');save('bol-boom2',fade(esc('2-117615-A-48',1.0,4.0),.01,.4),.85,'48k')
# ---- an upright piano and an organ, a few notes of each: the game plays its tunes on them (13n9)
def f0of(x):
    s=x[int(.12*FS):int(.12*FS)+32768]*np.hanning(32768);a=np.abs(np.fft.rfft(s,131072));fr=np.fft.rfftfreq(131072,1/FS);best=(0,0)
    for m in np.arange(24,109):
        f=440*2**((m-69)/12);v=sum(a[int(round(f*h*131072/FS))-3:int(round(f*h*131072/FS))+4].max()/h**.4 for h in range(1,7) if f*h<FS/2)-.8*sum(a[int(round(f*(h+.5)*131072/FS))-3:int(round(f*(h+.5)*131072/FS))+4].max() for h in range(1,5) if f*(h+.5)<FS/2)
        if v>best[0]:best=(v,m)
    return best[1]
for nm in('C2','G2','C3','G3','C4','G4','C5','G5','C6'):
    x=rd(f'{VS}/Keys/Upright Nr1/UR1_{nm}_mf_RR1.wav');i=np.argmax(np.abs(x)>.08*np.abs(x).max());x=x[max(0,i-60):];d={'2':3.0,'3':2.8,'4':2.4,'5':1.9,'6':1.3}[nm[1]];x=fade(x[:int(d*FS)],.001,d*.45);print('piano',nm,'midi',f0of(x));save('pno-'+nm.lower(),x,.8,'40k',32000)
for i in(13,25,37,49):
    x=rd(f'{VS}/Keys/Organ/Loud/Rode_Man3Open_{i:02d}.wav');j=np.argmax(np.abs(x)>.15*np.abs(x).max());y=x[max(0,j-400):][:int(1.6*FS)];print('organ',i,'midi',f0of(x[j+8000:]));save(f'org-{i}',y,.7,'48k',32000)
