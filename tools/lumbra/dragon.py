"""Farolito's voice (13ol-magic-dragon.js): python3 tools/lumbra/dragon.py <folder with ESC-50 wavs> <out folder>
A real dog, a real snore and a real sneeze (clips of ESC-50 whose originals on freesound.org are CC0), slowed down until they're eighteen metres long, with a body under them."""
import sys,os,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve,resample,resample_poly
ESC,OUT=sys.argv[1:3];FS=44100;rng=np.random.default_rng(5);os.makedirs('/tmp/snd',exist_ok=True)
def f_(x,f,k,n=2):return sosfilt(butter(n,f,k,fs=FS,output='sos'),x)
def rd(n,a,b):x,f=sf.read(f'{ESC}/{n}.wav');x=x if x.ndim==1 else x.mean(1);x=x if f==FS else resample_poly(x,FS,f);return x[int(a*FS):int(b*FS)]
def pitch(x,k):return resample(x,int(len(x)/k))
def glide(x,k0,k1):
    """slower and slower, or quicker: the speed goes from k0 to k1"""
    n=len(x);p=[0.]
    while p[-1]<n-2:p.append(p[-1]+k0+(k1-k0)*p[-1]/n)
    return np.interp(np.array(p[:-1]),np.arange(n),x)
def fade(x,a=.004,b=.08):
    x=x.copy();i,j=max(1,int(a*FS)),max(1,int(b*FS));x[:i]*=np.linspace(0,1,i);x[-j:]*=np.linspace(1,0,j)**1.5;return x
def verb(x,rt,wet,dark):n=int(rt*FS);h=f_(rng.standard_normal(n)*np.exp(-6.9*np.arange(n)/n),dark,'low');h/=np.sqrt((h**2).sum());y=np.concatenate([x,np.zeros(n-1)]);return y+wet*fftconvolve(x,h)
def sub(x,f=95):
    """a chest under it: the loudness of x, on a low note that drops a little"""
    k=int(.025*FS);e=np.convolve(np.abs(x),np.ones(k)/k,'same');t=np.arange(len(x))/FS;return np.sin(2*np.pi*np.cumsum(f*(1-.25*np.minimum(1,t/.4)))/FS)*e
def mix(L):n=max(int(t*FS)+len(x) for t,x in L);y=np.zeros(n);[y.__setitem__(slice(int(t*FS),int(t*FS)+len(x)),y[int(t*FS):int(t*FS)+len(x)]+x) for t,x in L];return y
def save(name,x,peak=.85,rate='48k',sr=24000):
    x=x/np.abs(x).max();x=np.tanh(x*1.5)/np.tanh(1.5);w=f'/tmp/snd/{name}.wav';sf.write(w,x*peak,FS);p=f'{OUT}/{name}.mp3';subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-ac','1','-ar',str(sr),'-b:a',rate,p],check=True);print(name,round(len(x)/FS,2),'s',os.path.getsize(p))
b1=rd('3-155312-A-0',2.42,2.86);b2=rd('3-155312-A-0',2.97,3.42)
def bark(x,k):y=f_(fade(pitch(x,k),.003,.12),60,'high');return y/np.abs(y).max()+.75*sub(y/np.abs(y).max(),88*k/.55)
save('drg-bark',fade(verb(f_(mix([(0,bark(b1,.56)),(.62,.8*bark(b2,.62))]),4200,'low'),.8,.22,2200),.002,.5)[:int(2.0*FS)])
s=f_(rd('1-20545-A-28',0,1.02),45,'high');save('drg-snore-in',fade(verb(f_(glide(s,.72,.50),2600,'low'),.35,.15,1500),.12,.25),.8,'40k',22050)
o=f_(rd('1-20545-A-28',2.66,4.5),90,'high');t=np.linspace(0,1,int(len(o)/.80));o=f_(pitch(o,.80),1500,'low');o=o[:len(t)]*(np.sin(np.pi*t**.55)**1.4)[:len(o)];fl=1+.55*np.sin(2*np.pi*13*np.arange(len(o))/FS)*np.linspace(1,.2,len(o));save('drg-snore-out',fade(o*fl,.08,.4),.55,'40k',22050)
a=f_(rd('3-144692-A-21',.05,.80),70,'high');c=f_(rd('3-144692-A-21',.93,1.85),50,'high');a=glide(a,.46,.62);c=pitch(c,.56)
save('drg-sneeze',fade(verb(f_(mix([(0,.55*fade(a,.1,.06)/np.abs(a).max()),(len(a)/FS+.10,fade(c,.004,.2)/np.abs(c).max()+.9*sub(c/np.abs(c).max(),62))]),5200,'low'),1.1,.25,2400),.05,.6));print('the sneeze comes at',round(len(a)/FS+.10,2))
# you, whistling for him through two fingers: a tone that never quite holds still, and a lot of breath round it
def whistle(P,amp=1):
    """P: [(second, hertz)]"""
    n=int(P[-1][0]*FS);t=np.arange(n)/FS;f=np.interp(t,[p[0] for p in P],[p[1] for p in P]);k=int(.02*FS);f=np.convolve(np.pad(f,(k,k),'edge'),np.hanning(2*k+1)/np.hanning(2*k+1).sum(),'valid')[:n]
    w=f_(rng.standard_normal(n+4000),9,'low')[4000:];w/=w.std();f=f*(1+.0035*w);p=2*np.pi*np.cumsum(f)/FS;m=f_(rng.standard_normal(n+4000),180,'low')[4000:];m/=m.std();q=f_(rng.standard_normal(n+4000),180,'low')[4000:];q/=q.std()
    e=np.minimum(1,np.minimum(t/.022,(t[-1]-t)/.05).clip(0))*(1+.10*w);air=f_(rng.standard_normal(n),[1200,6500],'band');air/=air.std()
    return amp*e*(np.sin(p)+.05*np.sin(2*p)+.16*(m*np.cos(p)+q*np.sin(p))+.035*air)
save('drg-whistle',fade(verb(mix([(0,whistle([(0,1250),(.05,1330),(.17,2150),(.24,2230)],.8)),(.31,whistle([(0,1600),(.06,2300),(.15,2420),(.30,1950),(.52,1380),(.58,1300)]))]),1.0,.20,5000),.002,.5)[:int(1.6*FS)],.6,'40k',24000)
