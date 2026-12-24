"""The running belt: sounds/belt-run.mp3, a 4 s loop. python3 tools/belts/sounds.py (needs numpy and ffmpeg)
Made only from recordings that are in the game already (all CC0, see tools/kitchen/sounds.py and the SFX Kit by Wyzowl):
  ck-hum (a washing machine) slowed down -> the motor and the rubber · mechanical-latch-light, very soft -> the seams of the rubber going over the rollers · mechanical-slider-heavy, slowed -> rollers"""
import numpy as np,subprocess,os
SR=32000;D=os.path.join(os.path.dirname(__file__),'../../sounds/');rng=np.random.default_rng(3);L=4*SR
def rd(n):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',D+n+'.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).astype(float)
def rate(x,r):return np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
def band(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(F/(1+(np.maximum(lo,1)/np.maximum(f,1e-3))**4)/(1+(f/hi)**4),len(x))
def nz(x):return x/np.abs(x).max()
def loop(x):# grains of the recording laid over each other round the ring: no seam anywhere
    o=np.zeros(L);n=int(.8*SR);w=np.hanning(n)
    for i in range(0,L,n//2):
        a=rng.integers(0,len(x)-n);o[(i+np.arange(n))%L]+=x[a:a+n]*w
    return nz(o)
h=rd('ck-hum');h=h[int(.15*SR):-int(.15*SR)]
o=.55*loop(band(rate(h,.62),70,900))+.16*loop(band(rate(h,1.5),900,4200))
def put(t,g,x):
    i=int(t*SR);k=(i+np.arange(len(x)))%L;np.add.at(o,k,g*x)
s=nz(band(rate(rd('mechanical-slider-heavy'),.8),200,2600));c=nz(band(rate(rd('mechanical-latch-light'),.6),250,3400))
for k in range(16):put(k*.25+rng.normal(0,.006),.10+.05*(k%4==0)+rng.random()*.03,c*np.linspace(1,0,len(c)))
for k in range(4):put(k+.12,.07,s*np.hanning(len(s)))
o=nz(o)*.6
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','64k',D+'belt-run.mp3'],input=o.astype(np.float32).tobytes(),check=True)
print('rms',np.sqrt((o*o).mean()),'seam',abs(o[0]-o[-1]))
