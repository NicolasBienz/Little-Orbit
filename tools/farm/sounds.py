"""The farm animals' voices (src/js/12v6-farm-animals.js) -> sounds/an-*.mp3
PYTHONPATH=<numpy scipy soundfile> python3 tools/farm/sounds.py <folder with the ESC-50 clips> sounds
Every source is a clip of ESC-50 (github.com/karolpiczak/ESC-50, audio/<name>.wav) whose freesound original is CC0 by ESC-50's own LICENSE file:
 3-163727-A-3  Cow mooing in south of France, felix.blume      -> an-moo
 5-202795-A-3  Bulls and cows in a field in Missouri, felix.blume -> an-moo2
 1-202111-A-3  Two bulls singing in the desert of Arizona, felix.blume -> an-bull
 4-232495-A-6  Polish hen cackling, eksaa                       -> an-gobble (no turkey with a clear licence was at hand: a real hen, lower and shaken into a gobble), an-peep
 5-195518-A-7  Foley Bluebottle Fly, jamesrodavidson            -> an-bees (one fly, three times over at slightly different pitches)"""
import sys,os,subprocess,tempfile
import numpy as np,soundfile as sf
from scipy.signal import butter,sosfiltfilt,resample
SR=32000;src,out=sys.argv[1:3]
def clip(n,a,b):
    x,s=sf.read(os.path.join(src,n+'.wav'));x=x if x.ndim==1 else x.mean(1);x=x[int(a*s):int(b*s)];return resample(x,int(len(x)*SR/s))
def band(x,lo,hi):return sosfiltfilt(butter(3,[lo,hi],'band',fs=SR,output='sos'),x)
def rate(x,r):return np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
def fade(x,a=.03,b=.15):
    n,m=int(a*SR),int(b*SR);x=x.copy();x[:n]*=np.linspace(0,1,n)**.5;x[-m:]*=np.linspace(1,0,m)**1.5;return x
def save(n,x,pk=.8):
    x=x/np.abs(x).max()*pk;t=tempfile.mktemp('.wav');sf.write(t,x,SR);subprocess.run(['ffmpeg','-v','error','-y','-i',t,'-ac','1','-b:a','56k',os.path.join(out,n+'.mp3')],check=True);os.remove(t);print(n,round(len(x)/SR,2),'s')
save('an-moo',fade(band(clip('3-163727-A-3',0,2.02),90,6000),.04,.22))
save('an-moo2',fade(band(clip('5-202795-A-3',2.95,4.1),110,5000),.06,.2))
save('an-bull',fade(rate(band(clip('1-202111-A-3',.52,2.02),90,4200),.86),.05,.2))
h=band(clip('4-232495-A-6',.95,1.75),350,8000);h=rate(h,np.float64(.80));t=np.arange(len(h))/SR
f=11.5-2.5*t/t[-1];g=.5+.5*np.sin(2*np.pi*np.cumsum(f)/SR-1.5);save('an-gobble',fade(h*(.06+.94*g**1.3)*np.minimum(1,t*12),.01,.18))
save('an-peep',fade(rate(band(clip('4-232495-A-6',1.02,1.22),500,9000),1.75),.008,.05),.6)
b=band(clip('5-195518-A-7',.05,3.75),150,4200);env=np.sqrt(sosfiltfilt(butter(2,3,fs=SR,output='sos'),b*b).clip(1e-9));b=b/(env+.25*env.mean())     # evened out
n=int(3.2*SR);m=sum(np.resize(np.roll(rate(b,r),k*17011),n+SR//2)*w for k,(r,w) in enumerate(((1,.9),(1.12,.6),(.9,.6))));f=SR//2;L=m[:n].copy();w=np.linspace(0,1,f);L[:f]=L[:f]*w**.5+m[n:n+f]*(1-w)**.5   # its end runs into its start
save('an-bees',L,.6)
