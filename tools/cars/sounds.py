"""The car's sounds -> sounds/car-*.mp3 (mono, 64 kbps). python3 tools/cars/sounds.py [name ...]
The engine is worked out from what an air-cooled flat four does: a push of gas for every firing (four in two turns, no two cylinders quite alike), ringing in the exhaust; a rush of air whistling in the two thin
tailpipes; eight valves ticking without a water jacket round them; the cooling fan. Everything goes round in a ring (made with an FFT over exactly N cycles), so a loop has no seam. A loop's file holds a bit more than one round:
the game (13zy-car-sound, CARS.L) loops from .06 s for exactly its length, printed here and kept in the table at the bottom of this run (LEN) -> paste into CARS.L when a length changes."""
import numpy as np,subprocess,sys,os
FS=44100;OUT=os.path.join(os.path.dirname(__file__),'../../sounds');rng=np.random.default_rng(1974);want=sys.argv[1:]
def save(n,x,peak=.82,rms=None,kb='64k'):
    if want and not any(n.startswith(w) for w in want):return
    x=x-np.mean(x)
    if rms:x=x/np.sqrt(np.mean(x**2))*rms;m=np.max(np.abs(x));x=x if m<.95 else np.tanh(x/.8)*.8
    else:x=x/np.max(np.abs(x))*peak
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(FS),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',kb,f'{OUT}/car-{n}.mp3'],input=x.astype('<f4').tobytes(),check=True);print(n,f'{len(x)/FS:.3f}s')
def ring(n,x,**k):save(n,np.concatenate([x,x[:int(.16*FS)]]),**k);print("   LEN",n,f"{len(x)/FS:.6f}")
def mode(f,d,L=.12,a=1.,ph=0.):t=np.arange(int(L*FS))/FS;return a*np.exp(-t/d)*np.sin(2*np.pi*f*t+ph)
def add(*K):n=max(map(len,K));o=np.zeros(n);[o.__setitem__(slice(0,len(k)),o[:len(k)]+k) for k in K];return o
def cconv(x,k):
    n=len(x);kk=np.zeros(n)
    for i in range(0,len(k),n):s=k[i:i+n];kk[:len(s)]+=s
    return np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(kk),n)
def band(x,lo,hi,sl=2.):  # smooth band on a ring
    n=len(x);f=np.fft.rfftfreq(n,1/FS)+1e-6;H=1/np.sqrt(1+(lo/f)**(2*sl))/np.sqrt(1+(f/hi)**(2*sl));return np.fft.irfft(np.fft.rfft(x)*H,n)
def noise(n):return rng.standard_normal(n)
def put(b,t,a):i=t*FS;j=int(np.floor(i));f=i-j;n=len(b);b[j%n]+=a*(1-f);b[(j+1)%n]+=a*f
CYL=[1.,.80,.95,.70];OFF=[0,.012,-.008,.018]
EXH=add(mode(72,.026,a=.30,ph=.3),mode(131,.019,a=.62),mode(216,.014,a=.95),mode(372,.010,a=1.05),mode(640,.0062,a=.95),mode(1010,.0042,a=.70),mode(1560,.0028,a=.42))
VAL=add(mode(2350,.0022,.03,.8),mode(3700,.0016,.03,.7),mode(5400,.0011,.03,.45),mode(900,.003,.03,.35))
def engine(rpm,load,sec=1.7,rough=.10):
    cyc=120/rpm;N=max(4,round(sec/cyc));n=int(round(N*cyc*FS));T=n/FS;c=T/N;P=np.zeros(n);W=np.zeros(n);V=np.zeros(n)
    for i in range(N):
        for k in range(4):
            miss=1.
            if load<.3 and rng.random()<.16:miss=.15
            a=CYL[k]*(1+rng.normal()*rough)*miss;t=(i+k/4+OFF[k]*.5+rng.normal()*.004*(900/rpm)**.5)*c;put(P,t%T,a*(.45+.55*load));w=.0060*(1500/rpm)**.35  # the push, then the rush behind it
            m=int(w*6*FS);e=np.exp(-np.arange(m)/FS/w)*(1-np.exp(-np.arange(m)/FS/.0006));j=int((t+.0015)%T*FS);idx=(j+np.arange(m))%n;np.add.at(W,idx,a*e*(.4+.6*load))
        for k in range(8):put(V,((i+(k+.37)/8+rng.normal()*.0015)*c)%T,(.55+.45*((k*5)%8)/7)*(1+rng.normal()*.12))
    push=np.maximum(0,cconv(P,(lambda t:(t/.0006)*np.exp(1-t/.0006))(np.arange(int(.02*FS))/FS)));ex=cconv(push,EXH);ex/=np.std(ex)
    rush=noise(n)*W;ru=band(rush,350,2600,1.5);ru/=np.std(ru);wh=band(noise(n)*W,1500,1900,5)+.8*band(noise(n)*W,2250,2600,6);wh/=np.std(wh)
    va=cconv(V,VAL);va/=np.std(va);fan=band(noise(n),420,1500,1.6);fan/=np.std(fan);t=np.arange(n)/FS;bl=round(rpm*1.8*28/60*T)/T;fan=fan+.25*np.sin(2*np.pi*bl*t+.4*np.sin(2*np.pi*round(rpm/60*T)/T*t))
    r=rpm/4600;gr=band(noise(n)*(.5+np.maximum(0,ex)),120,700,1.5);gr/=np.std(gr)
    x=ex*1.0+ru*(.16+.20*load)+wh*(.05+.10*load+.05*r)+va*(.17+.05*r)*(1.25-.3*load)+fan*(.05+.26*r**1.5)+gr*(.12+.25*load*r)
    return np.tanh(x*(.38+.22*load))
for rpm in(850,1300,1900,2700,3600,4600):ring(f'on{rpm}',engine(rpm,.35 if rpm==850 else .75+.25*rpm/4600,rough=.17 if rpm==850 else .08),rms=.17)
for rpm in(1300,2300,3700):ring(f'off{rpm}',engine(rpm,.08,rough=.22),rms=.15)
def env(n,a,d):t=np.arange(n)/FS;return np.minimum(1,t/a)*np.exp(-np.maximum(0,t-a)/d)
def lin(x,h):return np.convolve(x,h)[:len(x)]
# ---- starter: the little motor's gear whirring, slowing down at every compression, then engaged and off
def starter(sec=.60):
    n=int(sec*FS);t=np.arange(n)/FS;w=1-.26*np.maximum(0,np.sin(2*np.pi*8.5*t))**2;w*=np.minimum(1,.35+t/.06);ph=2*np.pi*np.cumsum(w)/FS
    x=sum(a*np.sin(ph*f+p) for f,a,p in((178,.5,0),(356,.45,.4),(712,.5,1.),(1068,.30,2.),(1424,.34,.3),(2136,.14,1.7)));x*=1+.35*np.sin(ph*89);g=band(noise(n),500,3800,1.2);x+=g/np.std(g)*.38*w
    lump=np.maximum(0,np.sin(2*np.pi*8.5*t-.6))**3;b=band(noise(n),50,220,2);x+=b/np.std(b)*lump*1.0;x+=np.sin(2*np.pi*62*t)*lump*.9;x*=np.minimum(1,t/.008)*np.minimum(1,(sec-t)/.03);k=lin(np.r_[1.,np.zeros(n-1)],add(mode(1450,.006,.05),mode(620,.010,.05)));return np.tanh((x+k*2.2)*.6)
save('starter',starter())
def rev(prof,sec,load=1.,rough=.15):  # an engine whose speed changes: prof(t) -> rpm
    n=int((sec+.25)*FS);P=np.zeros(n);W=np.zeros(n);V=np.zeros(n);t=.012;k=0
    while t<sec:
        r=max(60,prof(t));a=CYL[k%4]*(1+rng.normal()*rough)*min(1,.35+r/1200);put(P,t,a);w=.006;m=int(.036*FS);e=np.exp(-np.arange(m)/FS/w);j=int(t*FS);s=min(m,n-j);W[j:j+s]+=a*e[:s]
        for q in(0,.5):put(V,min(t+q*30/r,sec),.6+.4*rng.random())
        t+=30/r;k+=1
    push=lin(P,(lambda t:(t/.0006)*np.exp(1-t/.0006))(np.arange(int(.02*FS))/FS));ex=lin(push,EXH);ex/=np.std(ex);ru=band(noise(n)*W,350,2600,1.5);ru/=np.std(ru);va=lin(V,VAL);va/=np.std(va);return np.tanh((ex+ru*.38*load+va*.2)*.5)
save('catch',rev(lambda t:500+2300*min(1,t/.16)*np.exp(-max(0,t-.2)/.35)+480*min(1,t/.2),.95)*np.minimum(1,np.arange(int(1.2*FS))/FS/.004)*np.clip((1.05-np.arange(int(1.2*FS))/FS)/.4,0,1))
save('off',rev(lambda t:820*max(.08,1-t/.55),.62,.4,.3)*np.clip((.8-np.arange(int(.87*FS))/FS)/.15,0,1),.6)
# ---- a back-fire in the pipe
for i in(1,2):
    n=int(.35*FS);x=lin(np.r_[1.,np.zeros(n-1)],add(mode(92+i*17,.040,.3),mode(210,.018,.3,.8),mode(480,.010,.3,.5)));b=band(noise(n),200,3000,1.2);x=x/np.max(abs(x))+b/np.std(b)*.5*env(n,.001,.022);save(f'pop{i}',np.tanh(x*1.4))
# ---- the horn: two steel discs a third apart, each struck by its magnet once a round (buzz), ringing in its own trumpet
def hornv(f,n,T,sd):
    t=np.arange(n)/FS;f=round(f*T)/T;x=np.zeros(n)
    for h in range(1,26):
        fr=f*h;g=1/h**.55*(1/(1+((fr-1650)/900)**2)+.55/(1+((fr-2900)/700)**2)+.40/(1+((fr-620)/420)**2));x+=g*np.sin(2*np.pi*fr*t+sd*h*h*.37)
    return x
T=.9;n=int(T*FS);x=hornv(338,n,T,1.)+.9*hornv(422,n,T,1.7);x/=np.std(x);x*=1+.10*np.sin(2*np.pi*round(7*T)/T*np.arange(n)/FS);b=band(noise(n),900,4200,1.);x+=b/np.std(b)*.09;ring('horn',np.tanh(x*.55),rms=.20)
# ---- tyres: on a ring too
n=int(2.0*FS);t=np.arange(n)/FS
def cr(rate,f0,f1,d):
    x=np.zeros(n)
    for _ in range(int(rate*2)):
        m=int(d*5*FS);j=rng.integers(n);k=np.exp(-np.arange(m)/FS/d)*np.sin(2*np.pi*rng.uniform(f0,f1)*np.arange(m)/FS)*rng.random()**2;x[(j+np.arange(m))%n]+=k
    return x
def nz(*a):b=band(noise(n),*a);return b/np.std(b)
g=nz(120,520,1.2)+.35*nz(1800,5200,1.2)*(1+.6*band(noise(n),.1,9,3)/np.std(band(noise(n),.1,9,3)));c=cr(260,1500,5200,.0016);ring('grass',np.tanh((g+c/np.std(c)*.30)*.4),rms=.13)
c=cr(420,900,3600,.0022);h=nz(90,420,1.4);ring('stone',np.tanh((h+.5*nz(600,2200,1.)+c/np.std(c)*.55)*.4),rms=.14)
x=np.zeros(n);
for i in range(16):put(x,i/16*2+rng.normal()*.002,1+.3*rng.normal())
w=cconv(x,add(mode(118,.030,a=1.),mode(205,.018,a=.7),mode(410,.010,a=.35),mode(880,.005,a=.2)));ring('wood',np.tanh((w/np.std(w)+.45*nz(90,420,1.4)+.12*nz(900,2600,1.))*.45),rms=.14)
# ---- squealing tyres: rubber sticking and letting go, never quite the same note
wob=band(noise(n),.5,7,3);wob/=np.std(wob);wb=np.sin(2*np.pi*4*t)*.4+wob*.6
def sq(f,a):ph=2*np.pi*np.cumsum(f*(1+.035*wb))/FS;ph*=round(ph[-1]/2/np.pi)*2*np.pi/ph[-1];return a*(np.sin(ph)+.5*np.sin(2*ph+.6)+.28*np.sin(3*ph+1.)+.12*np.sin(4*ph))
am=1+.30*band(noise(n),8,40,2)/np.std(band(noise(n),8,40,2));ring('squeal',np.tanh((sq(705,.7)+sq(938,.55)+sq(1172,.28))*am*.7+nz(700,2600,1.)*.30),rms=.14)
# ---- tin and springs
def tin(n,fs_,b):return add(*[mode(f,d,n/FS,a,p) for f,d,a,p in fs_])[:n]
n=int(.55*FS);x=tin(n,[(74,.055,1.,0),(131,.040,.75,.3),(214,.030,.55,1.),(338,.024,.42,.5),(517,.018,.30,1.2),(803,.012,.22,.2),(1290,.008,.16,2.)],0);b=band(noise(n),300,3800,1.);x=x/np.max(abs(x))+b/np.std(b)*.35*env(n,.0008,.012);j=int(.021*FS);k=tin(n-j,[(1720,.008,.5,0),(2640,.006,.4,1.),(960,.012,.4,.4)],0);x[j:]+=k*.35;save('slam',np.tanh(x*1.2))
for i in(1,2):
    n=int(.5*FS);x=tin(n,[(58+9*i,.060,1.,0),(117,.040,.6,.4),(188+22*i,.032,.5,1.),(402,.020,.35,.6),(690+60*i,.016,.28,1.2),(1130,.012,.2,.1)],0);b=band(noise(n),200,3000,1.);x=x/np.max(abs(x))+b/np.std(b)*.45*env(n,.0008,.020);r=np.zeros(n)
    for q in range(9):put(r,.05+.33*(q/9)**.8+rng.random()*.01,(1-q/10)*rng.uniform(.3,1))
    x+=lin(r,add(mode(1540,.007,.05),mode(2480,.005,.05,.7),mode(770,.010,.05,.6)))*.30;save(f'bump{i}',np.tanh(x*1.2))
def creak(sec,f0,f1,seed):  # stick and slip: clicks that come faster and slower, ringing in iron
    n=int(sec*FS);r=np.zeros(n);t=.01;q=np.random.default_rng(seed)
    while t<sec-.05:u=t/sec;f=f0+(f1-f0)*np.sin(np.pi*u)**1.3;put(r,t,(.5+.5*np.sin(np.pi*u))*q.uniform(.7,1.));t+=1/f*q.uniform(.94,1.06)
    x=lin(r,add(mode(640,.006,.05,.8),mode(1180,.005,.05),mode(1930,.0035,.05,.8),mode(3050,.002,.05,.4)));return x*np.minimum(1,np.arange(n)/FS/.01)
save('hinge',creak(.36,150,410,5),.6);save('spring',creak(.24,120,300,9),.5)
