"""the shark spray's sounds, cut from real recordings (CC0, see spray_sounds.md):  python3 spray_sounds.py FOLDER_WITH_THE_WAVS OUT_FOLDER   (needs numpy, ffmpeg)
   spr-hiss: a steady spray (loops): grains of the hiss of drinks cans being opened, laid over each other · spr-psst: the valve opening · spr-rattle: the ball in the tin, one shake (three knocks) · spr-gasp: the last of it, coughing"""
import subprocess,sys,numpy as np
SR=44100;src,out=sys.argv[1:3];rng=np.random.default_rng(7)
def rd(n):return np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',f'{src}/{n}.wav','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
def band(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);g=1/(1+(lo/np.maximum(f,1))**6)*1/(1+(f/hi)**6);return np.fft.irfft(F*g,len(x))
def cut(x,a,b,i=.004,o=.02):
    y=x[int(a*SR):int(b*SR)].copy();n,m=int(i*SR),int(o*SR);y[:n]*=np.linspace(0,1,n);y[-m:]*=np.linspace(1,0,m);return y
def wr(n,x,peak,br='96k'):
    x=x/np.abs(x).max()*peak;subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a',br,f'{out}/{n}.mp3'],input=x.astype(np.float32).tobytes(),check=True);print(n,round(len(x)/SR,2),'s',round(20*np.log10(np.sqrt((x**2).mean())),1),'dB')
H=[(rd('5-244327-A'),.72,.98),(rd('2-144031-A'),.22,.40),(rd('3-166546-A'),1.12,1.27),(rd('3-147342-A'),.01,.12)]
def grain(d):
    x,a,b=H[rng.choice(len(H),p=[.55,.25,.12,.08])];d=min(d,b-a-.002);s=a+rng.random()*(b-a-d);y=x[int(s*SR):int((s+d)*SR)].copy();y/=np.sqrt((y**2).mean())+1e-9;return y*np.hanning(len(y))*(-1 if rng.random()<.5 else 1)
def hiss(T):
    n=int(T*SR);y=np.zeros(n);t=0
    while t<T:
        g=grain(.07+.05*rng.random());i=int(t*SR);ix=(np.arange(len(g))+i)%n;y[ix]+=g*(.9+.2*rng.random());t+=.009
    e=np.sqrt(np.convolve(np.r_[y,y,y]**2,np.hanning(4410)/2205,'same'))[n:2*n];return y/e**.75   # steadier
h=hiss(2.6)
b=band(h,350,6500)+.55*band(h,250,900)          # under water: less of the top, more body
wr('spr-hiss',b,.72)
p=cut(rd('2-144031-A'),.17,.52,.002,.12);wr('spr-psst',band(p,200,8000),.8)
K=rd('4-215635-A');k=[cut(K,.09,.17,.001,.03),cut(K,1.50,1.58,.001,.03),cut(K,2.20,2.27,.001,.03)]
r=np.zeros(int(.24*SR))
for i,(q,at,g) in enumerate(zip(k,(0,.055,.125),(1,.75,.45))):
    q=q/np.abs(q).max();q=np.interp(np.arange(0,len(q),1.18),np.arange(len(q)),q);a=int(at*SR);r[a:a+len(q)]+=q*g
wr('spr-rattle',band(r,500,11000),.8)
g=np.zeros(int(.62*SR))
for at,d,v in((0,.09,1),(.13,.07,.8),(.25,.10,.6),(.42,.05,.4),(.52,.04,.25)):
    e=cut(b,.3+at,.3+at+d,.004,d*.6);a=int(at*SR);g[a:a+len(e)]+=e*v
wr('spr-gasp',g,.7)
