"""The fireplace's sounds (13zx-fireplace), from real recordings of fires (rec/, all CC0, see rec/README.md).
python3 tools/fireplace/sounds.py [out folder]     fp-fire: a wood fire, a loop without a seam · fp-log: a log laid on, and the fire catching it"""
import os,subprocess,sys,tempfile,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));SRC=os.path.join(HERE,'..','..','sounds');OUT=sys.argv[1] if len(sys.argv)>1 else SRC;FS=44100
def dec(p):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(FS),'-'],capture_output=True,check=True).stdout,'<f4').astype(float)
def band(x,lo,hi=1e9,s=.35):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/FS)+1e-3;return np.fft.irfft(X/(1+(lo/f)**(2/s))/(1+(f/hi)**(2/s)),len(x))
def soft(x,k):
    """the loudest cracks rounded off, so none makes you jump"""
    return np.tanh(x/k)*k
def save(n,x,peak):
    x=x/np.abs(x).max()*peak
    with tempfile.NamedTemporaryFile(suffix='.raw') as t:
        t.write(x.astype('<f4').tobytes());t.flush();p=f'{OUT}/{n}.mp3';subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(FS),'-ac','1','-i',t.name,'-ar','32000','-ac','1','-b:a','64k',p],check=True)
    print(n,round(len(x)/FS,2),'s',os.path.getsize(p))
def clip(n):
    x=band(dec(f'{HERE}/rec/{n}.ogg'),130,13000);x=x[int(.05*FS):int(4.95*FS)];x=x/np.sqrt(np.mean(np.clip(x,-3*x.std(),3*x.std())**2));return soft(x,7)
C=[clip(n) for n in('fire-hearth1','fire-foc','fire-hearth2','fire-crackling')]
# on a ring: what runs over the end comes in at the beginning
X=int(.7*FS);n=sum(len(c)-X for c in C);y=np.zeros(n);at=0
for c in C:
    c=c.copy();w=np.linspace(0,np.pi/2,X);c[:X]*=np.sin(w);c[-X:]*=np.cos(w);np.add.at(y,(at+np.arange(len(c)))%n,c);at+=len(c)-X
save('fp-fire',y,.8)
# the log: wood on wood, then the cracks of a fire that catches, thinning out
wood=dec(f'{SRC}/car-wood.mp3');wood=wood/np.abs(wood).max();c=C[3]/np.abs(C[3]).max();d=C[0]/np.abs(C[0]).max();L=int(2.2*FS);z=np.zeros(L);t=np.arange(L)/FS
for a,g,k in((0,.9,.82),(.13,.5,.95)):
    q=np.interp(np.arange(0,len(wood)-1,k),np.arange(len(wood)),wood);i=int(a*FS);q=q[:L-i];z[i:i+len(q)]+=q*g
z+=(c[:L]*1.1+d[:L]*.8)*np.clip(t/.25,0,1)*np.exp(-np.clip(t-.4,0,9)*1.9);z[-2000:]*=np.linspace(1,0,2000);save('fp-log',z,.8)
