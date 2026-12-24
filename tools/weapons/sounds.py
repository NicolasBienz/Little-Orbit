"""Sounds of the weapons that crackle and crack (13zx-weapons-c*) -> sounds/wp-*.mp3        python3 tools/weapons/sounds.py [name ...]
A stun gun is a row of small sparks, a whip a tiny sonic boom: both are made here the way they come about (one short burst of air a spark, with the body of the thing and a room behind it); no tones."""
import numpy as np,soundfile as sf,subprocess,tempfile,os,sys
from scipy.signal import butter,sosfilt,fftconvolve
SR=44100;out='sounds';rg=np.random.default_rng(5)
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,min(b,SR*.49)],'band',fs=SR,output='sos'),x)
def room(x,T=.35,w=.2,lo=300,hi=7000,seed=1):
    r=np.random.default_rng(seed);n=int(T*SR);h=bp(r.normal(size=n)*np.exp(-np.arange(n)/SR*6.9/T),lo,hi);h/=np.sqrt((h**2).sum());y=fftconvolve(np.r_[x,np.zeros(n)],h);y=y[:len(x)+n];y[:len(x)]+=0;return np.r_[x,np.zeros(n)]+w*y
def spark(k=1):
    n=int(.022*SR);t=np.arange(n)/SR;e=np.exp(-t/.0007)+.18*np.exp(-t/.005);x=rg.normal(size=n)*e;x=bp(x,900,15000)+.7*bp(x,2200,5200);x[:3]+=np.array([1.6,-1.9,.9])*k;return x*k
def zap(T,rate,rise=.0,fall=.05):
    x=np.zeros(int((T+.05)*SR));t=0.
    while t<T:
        k=rg.uniform(.55,1.1)*(min(1,.35+t/rise) if rise else 1)*(min(1,(T-t)/fall));s=spark(k);i=int(t*SR);x[i:i+len(s)]+=s[:len(x)-i]
        if rg.random()<.35:
            s=spark(k*.5);j=i+int(rg.uniform(.002,.007)*SR);x[j:j+len(s)]+=s[:max(0,len(x)-j)]
        t+=rg.normal(1,.16)/rate
    return x
def body(x):return x+.55*bp(x,1100,1900,1)+.35*bp(x,320,700,1)
def zap1():return room(body(zap(.30,58)),.22,.16)
def zap2():return room(body(zap(1.25,38,.05,.12)),.25,.16,seed=2)
def zapbig():
    x=zap(.55,70,0,.3);n=int(.12*SR);t=np.arange(n)/SR;x[:n]+=bp(rg.normal(size=n)*np.exp(-t/.018),120,9000)*3.2;return room(body(x),.5,.3,seed=3)
def crack(k,seed):
    r=np.random.default_rng(seed);n=int(.09*SR);x=np.zeros(n);w=int(.00042*SR*k);x[:w]=np.linspace(1,-1,w)*5;t=np.arange(n)/SR;x+=bp(r.normal(size=n)*np.exp(-t/.0035),1200,14000)*1.6
    pre=int(.10*SR);u=np.linspace(0,1,pre);wh=bp(r.normal(size=pre),700,6500)*u**3*.10;y=room(np.r_[wh,x],.55,.42,350,6500,seed);e=int(.055*SR);y[e:]+=.20*y[:-e];return y
S={'wp-zap':(zap1,.75),'wp-zap-long':(zap2,.7),'wp-zap-big':(zapbig,.85),'wp-whip1':(lambda:crack(1,11),.9),'wp-whip2':(lambda:crack(1.35,12),.9)}
for n,(f,pk) in S.items():
    if sys.argv[1:] and n not in sys.argv[1:]:continue
    x=f();x=x/np.abs(x).max();x=np.tanh(x*2.2)/np.tanh(2.2)*pk;m=int(.03*SR);x[-m:]*=np.linspace(1,0,m);t=tempfile.mktemp('.wav');sf.write(t,x,SR);subprocess.run(['ffmpeg','-v','error','-y','-i',t,'-ac','1','-b:a','64k',os.path.join(out,n+'.mp3')],check=True);os.remove(t);print(n,round(len(x)/SR,2),'s',os.path.getsize(out+'/'+n+'.mp3'))
