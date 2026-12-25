"""The submarine's own sounds (13m9q), every one made from recordings the game already has (sounds/; where they come from: tools/guns/sounds.md, tools/bolon/sounds.py): no synthesised beeps.
python3 tools/atlantis/sub_sounds.py [out folder]     loops: sub-motor (the electric motor, a real one far slowed down) · sub-wash (water along the hull and the propeller beating it): the file holds .2 s, the loop (LEN), .2 s: 13m9q's LOOP must say the same
sub-creak1..4: the hull groans under the weight of the sea · sub-tank: water rushing into or out of the tanks"""
import os,subprocess,sys,tempfile,numpy as np
H=os.path.dirname(os.path.abspath(__file__));SRC=os.path.join(H,'..','..','sounds');OUT=sys.argv[1] if len(sys.argv)>1 else SRC;FS=44100;rng=np.random.default_rng(11);LEN=3.2;PRE=.2
def rd(n):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{SRC}/{n}.mp3','-f','f32le','-ac','1','-ar',str(FS),'-'],capture_output=True,check=True).stdout,'<f4').astype(float);return x/np.abs(x).max()
def pitch(x,k):return np.interp(np.arange(0,len(x)-1,k),np.arange(len(x)),x)
def filt(x,lo=0,hi=1e9,s=.5):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/FS)+1e-3;g=np.ones(len(f))
    if lo>0:g*=1/(1+(lo/f)**(2/s))
    if hi<1e8:g*=1/(1+(f/hi)**(2/s))
    return np.fft.irfft(X*g,len(x))
rms=lambda x:x/np.sqrt(np.mean(x*x))
def ring(x,n,g=.35):
    """x laid over and over itself with long cross-fades onto a ring of n samples"""
    y=np.zeros(n);k=int(g*len(x));w=np.ones(len(x));w[:k]=np.sin(np.linspace(0,np.pi/2,k));w[-k:]=np.cos(np.linspace(0,np.pi/2,k));m=max(1,round(n/(len(x)-k)));st=n/m
    for i in range(m):np.add.at(y,(int(i*st)+np.arange(len(x)))%n,x*w)
    return y
def room(x,t=.9,mix=.4,hi=900):
    """the inside of an iron ball"""
    n=int(t*FS);h=rng.standard_normal(n)*np.exp(-np.arange(n)/FS*5.2/t);h=filt(h,90,hi);h/=np.sqrt(np.sum(h*h));m=len(x)+n;N=2**int(np.ceil(np.log2(m)));w=np.fft.irfft(np.fft.rfft(x,N)*np.fft.rfft(h,N),N)[:m];return np.concatenate([x,np.zeros(n)])*(1-mix)+w*mix*1.6
def save(n,x,peak=.8,rate='64k'):
    x=x/np.abs(x).max()*peak
    with tempfile.NamedTemporaryFile(suffix='.raw') as t:
        t.write(x.astype('<f4').tobytes());t.flush();p=f'{OUT}/{n}.mp3';subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(FS),'-ac','1','-i',t.name,'-ar','32000','-ac','1','-b:a',rate,p],check=True)
    print(n,round(len(x)/FS,2),'s',os.path.getsize(p),'rms',round(20*np.log10(np.sqrt(np.mean(x*x))),1),'dB')
def loop(n,y):p=int(PRE*FS);save(n,np.concatenate([y[-p:],y,y[:p]]))
N=int(LEN*FS);t=np.arange(N)/LEN/FS
mo=rd('gd-motor');a=rms(filt(ring(pitch(mo,.42),N),70,1500));b=rms(filt(ring(pitch(mo,.21),N),40,420));loop('sub-motor',a*.75+b*.8)
wa=rd('bol-water');w=rms(filt(ring(pitch(wa,.62),N),120,2600));d=rms(filt(ring(pitch(wa,.33),N),50,500));beat=.5+.5*np.cos(2*np.pi*16*t);loop('sub-wash',w*.45*(.7+.3*beat)+d*.9*(.35+.65*beat**2))
c=rd('lum-creak')
for i,(k,k2,h) in enumerate([(.42,.30,700),(.33,.50,560),(.55,.24,820),(.25,.36,480)]):
    x=pitch(c,k);y=pitch(c[::-1] if i&1 else c,k2);n=max(len(x),int(.25*FS)+len(y));m=np.zeros(n);m[:len(x)]+=x;m[int(.25*FS):int(.25*FS)+len(y)]+=.6*y;m=filt(m,60,h);f=int(.05*FS);m[:f]*=np.linspace(0,1,f);m[-f:]*=np.linspace(1,0,f);save(f'sub-creak{i+1}',room(m,1.1,.5))
x=rms(filt(ring(pitch(wa,.8),int(1.7*FS)),200,3200));e=np.minimum(1,np.linspace(0,8,len(x)))*np.linspace(1,0,len(x))**1.3;p=np.zeros(len(x));q=rd('pop-large-bubble')
for i in range(13):
    z=pitch(q,rng.uniform(.5,1.1));j=int(rng.uniform(.05,1.2)*FS);p[j:j+len(z)]+=z[:len(p)-j]*rng.uniform(.3,1)
save('sub-tank',room(filt(x*e*.35+p*.5,0,2600),.5,.3,1500))
