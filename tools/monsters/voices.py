"""The purple monster's voice (src/js/13h1c-monster-voices.js) and the sea hunters' (atl-*) -> sounds/pm-*.mp3, sounds/atl-*.mp3
   python3 tools/monsters/voices.py <folder with the ESC-50 clips> <folder with Kenney's Impact Sounds> <out folder> [names,by,comma]     (needs numpy, scipy, soundfile, ffmpeg with rubberband)
   Our own creature: a wet, hissing screech over a deep chest roar. Everything is a real recording, slowed down, laid over each other and shaken; nothing comes from a film or a game.
   Sources (all CC0). ESC-50 clips, github.com/karolpiczak/ESC-50, audio/<name>.wav; its LICENSE file names title, author and [CC0] for each one used here: C below.
   Steps: Kenney, Impact Sounds (kenney.nl, CC0): impactMining_00n.ogg, footstep_concrete_00n.ogg (also in github.com/lavenderdotpet/CC0-Public-Domain-Sounds)."""
import sys,os,subprocess,tempfile,numpy as np,soundfile as sf
from scipy.signal import butter,sosfiltfilt,resample_poly,stft,istft
from scipy.interpolate import PchipInterpolator
ESC,KEN,OUT=sys.argv[1:4];ONLY=set(sys.argv[4].split(',')) if len(sys.argv)>4 else None;FS=32000
C=dict(bull='1-202111-A-3',      # Two bulls singing in the desert of Arizona, felix.blume
 cow='5-194899-B-3',             # Distressed Mother Cow and Calves
 hog='2-158746-A-2',hog2='2-158746-B-2',   # A pig grunting, grumbling and falling asleep
 dog='5-234145-A-28',            # Dog Snores
 scream='3-233151-A-2',          # Pig - Scream 5
 sq='1-260640-A-2',sq2='1-260640-B-2',sq3='1-260640-C-2',   # Pig Squealing
 cat='3-146972-A-5',             # catAttack
 mad='4-133047-C-5',madb='4-133047-B-5',   # MAD CAT !
 hinge='1-51805-A-33',           # door hinge squeak creak
 creak='4-107120-A-33',          # CrDr_005
 can='5-244327-A-34',            # can open
 snort='3-257858-A-2',           # Pig_Grunts_Snorts_Breathing_Hackney_City_Farm
 screws='2-123712-A-33',         # creaking-wood-screws
 snore='5-233312-A-28',snore2='5-236288-A-28',   # Man Snoring; human snore
 saw='3-96606-A-49',            # Wood saw
 fear='3-112557-A-23')           # Frightened Breathing
_c={}
def raw(p):
    x,s=sf.read(p);x=x if x.ndim==1 else x.mean(1);return resample_poly(x,FS,s) if s!=FS else x
def clip(n,a,b,rmsd=1):
    if n not in _c:_c[n]=raw(f'{ESC}/{C[n]}.wav')
    x=_c[n][int(a*FS):int(b*FS)].copy();k=int(.008*FS);x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);return x/np.sqrt((x**2).mean())*.1
def var(x,k):return np.interp(np.arange(0,len(x)-1,k),np.arange(len(x)),lp(x,FS*.45/k) if k>1 else x)      # speed and pitch together: a bigger throat
def rb(x,pitch=1,tempo=1):
    r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(FS),'-ac','1','-i','-','-af',f'rubberband=pitch={pitch}:tempo={tempo}:transients=smooth','-f','f32le','-'],input=x.astype('<f4').tobytes(),capture_output=True,check=True).stdout;return np.frombuffer(r,'<f4').astype(float)
def filt(x,b,f,n=2):return sosfiltfilt(butter(n,np.array(f)/(FS/2) if np.ndim(f) else min(f,FS*.49)/(FS/2),b,output='sos'),x)
lp=lambda x,f,n=2:filt(x,'low',f,n)
hp=lambda x,f,n=2:filt(x,'high',f,n)
bp=lambda x,a,b,n=2:filt(x,'band',[a,b],n)
def env(x,w=.03):return np.sqrt(np.maximum(lp(x*x,1/w/2,1),1e-12))
def level(x,w=.06,a=.7):e=env(x,w);return x/(e+.12*e.max())**a
def rms(x):return x/np.sqrt((x**2).mean()+1e-12)
def fit(x,T):n=int(T*FS);return x[:n] if len(x)>=n else np.pad(x,(0,n-len(x)))
def at(x,pts):
    """loudness along the sound: (second, gain)"""
    t=np.arange(len(x))/FS;p=np.array(pts,float);return x*np.clip(PchipInterpolator(p[:,0],p[:,1],extrapolate=False)(np.clip(t,p[0,0],p[-1,0])),0,None)
def rasp(x,by,d=.6,w=.006):
    """x shaken by the beat of another throat"""
    e=env(ring(by,len(x)/FS)[:len(x)],w);e=e/lp(e,3,1).clip(1e-6);return x*(1-d+d*np.clip(e,0,2.2))
def mouth(x,pts,q=.35,dry=.35):
    """the mouth opens and closes: resonances that move. pts: (second, first, second resonance, how bright 0..1)"""
    f,t,Z=stft(x,FS,nperseg=1024,noverlap=768);p=np.array(pts,float);g=np.zeros(Z.shape);v=[np.interp(t,p[:,0],p[:,i]) for i in(1,2,3)]
    for j in range(len(t)):
        a=np.exp(-(np.log((f+20)/v[0][j])/q)**2)+.7*np.exp(-(np.log((f+20)/v[1][j])/q)**2);g[:,j]=dry*(1/(1+(f/(900+6500*v[2][j]))**2))+a
    return fit(istft(Z*g,FS,nperseg=1024,noverlap=768)[1],len(x)/FS)
def mix(T,*L):
    """(sound, at which second, how loud)"""
    y=np.zeros(int(T*FS))
    for x,s,g in L:
        i=int(s*FS);n=min(len(x),len(y)-i)
        if n>0:z=rms(x)[:n]*g;k=min(n//3,int(.012*FS));z[-k:]*=np.linspace(1,0,k);y[i:i+n]+=z
    return y
def glide(x,pts):
    """its pitch bends along the way: (0..1, times higher)"""
    p=np.array(pts,float);k=PchipInterpolator(p[:,0],p[:,1])(np.linspace(0,1,len(x)));q=np.cumsum(k);q*=(len(x)-2)/q[-1];return np.interp(q,np.arange(len(x)),x)
def ring(x,T,g=.25):
    """x as long as you like, its end melting into its beginning"""
    k=int(g*len(x));y=x[k:].copy();w=np.linspace(0,1,k);y[-k:]=y[-k:]*np.sqrt(1-w)+x[:k]*np.sqrt(w);return np.resize(y,int(T*FS))
rng=np.random.default_rng(3)
def cave(x,rt=.45,wet=.18):
    n=int(rt*FS);h=lp(rng.standard_normal(n)*np.exp(-6.9*np.arange(n)/n),2600,1);h/=np.sqrt((h**2).sum());m=len(x)+n;W=np.fft.irfft(np.fft.rfft(x,2*m)*np.fft.rfft(h,2*m))[:m];return np.pad(x,(0,n))+wet*W
def sat(x,k=1.6):x=x/np.abs(x).max();return np.tanh(k*x)/np.tanh(k)
def tame(x,f=3200,g=.6):return x-(1-g)*bp(x,f*.75,f*1.35)          # takes the sting out of the ear's own resonance
SIZE=0
def save(n,x,loud=-15,pk=.86,br=64,a=.004,b=.06):
    """loud: how loud its loudest quarter second is (dB); never over pk"""
    global SIZE
    if ONLY and n not in ONLY:return
    x=hp(x,38);e=env(x,.02);k=np.nonzero(e>e.max()*.004)[0];x=x[max(0,k[0]-int(.004*FS)):k[-1]+1];i,j=int(a*FS),int(min(b,len(x)/FS*.4)*FS);x[:i]*=np.linspace(0,1,i)**2;x[-j:]*=np.linspace(1,0,j)**1.5
    w=int(.25*FS);l=np.sqrt(np.convolve(x*x,np.ones(w)/w).max());x=x*10**(loud/20)/l;p=np.abs(x).max()
    if p>pk:x=np.where(np.abs(x)>.6*pk,np.sign(x)*(.6*pk+.4*pk*np.tanh((np.abs(x)-.6*pk)/(.4*pk))),x)
    t=tempfile.mktemp('.wav');sf.write(t,x,FS,subtype='FLOAT');o=f'{OUT}/{n}.mp3';subprocess.run(['ffmpeg','-y','-v','error','-i',t,'-ac','1','-ar',str(FS),'-b:a',f'{br}k',o],check=True);os.remove(t);SIZE+=os.path.getsize(o);print(f'{n:14s}{len(x)/FS:5.2f} s {os.path.getsize(o):6d}')

# ---------- the parts of the voice ----------
# chests: slow, deep, broad
hog=lambda a,b,k:var(clip('hog',a,b),k)
CH=[level(hog(0,2.1,.62)),level(var(clip('bull',.52,1.98),.62)),level(var(clip('cow',.15,2.5),.66)),level(var(clip('bull',3.02,4.28),.58))]
RA=[hog(2.55,3.5,.42),hog(.1,1.9,.36),var(clip('hog2',1.9,3.2),.4),var(clip('dog',2.3,3.25),.5)]          # throats that rattle: only their beat is used
SC=[level(var(clip('scream',.02,1.45),.60),a=.5),level(var(clip('sq3',.62,2.62),.70),a=.5),level(var(clip('sq3',3.02,4.95),.74),a=.5),level(var(clip('sq',.02,1.85),.72),a=.5)]          # screeches: pigs, slowed
CT=[var(clip('cat',.03,1.3),.62),var(clip('mad',1.2,2.35),.66),var(clip('mad',4.0,4.85),.62),var(clip('madb',2.35,3.15),.62)]
HI=[var(clip('hinge',.62,1.84),.60),var(clip('hinge',2.95,4.7),.72),var(clip('creak',.05,1.95),.66)]          # the hollow ring of a dry hinge
def hiss(T,k=.8,s=0):
    """steady air: grains of a drinks can's first quarter second, laid over each other"""
    c=clip('can',.745,.90);L=int(.06*FS);n=int(T*FS);y=np.zeros(n+3*L);w=np.hanning(L)
    for i in range(0,n+L,L//5):
        a=int(rng.integers(0,len(c)-L*k-2));y[i:i+L]+=np.interp(a+np.arange(L)*k,np.arange(len(c)),c)*w*(.8+.4*rng.random())*(-1 if rng.random()<.5 else 1)
    return level(y,.04,.7)[L:L+n]
snap=lambda k,o=0:var(clip('screws',.0+o,.52+o),k)
def chest(i,T,pts,m,j=None,d=.55,g=((0,.86),(.25,1.12),(.6,1.04),(1,.76))):x=glide(fit(rb(CH[i],1,min(1,len(CH[i])/FS/T)),T),g);return mouth(at(rasp(x,RA[(i if j is None else j)%4],d),pts),m)
def shriek(x,T,pts,j=0,d=.45,hi=6500,g=((0,.80),(.18,1.10),(.45,1.20),(.75,.98),(1,.70))):x=rb(x,1,len(x)/FS/T) if abs(len(x)/FS/T-1)>.03 else x;return bp(at(rasp(glide(fit(x,T),g),RA[j],d,.004),pts),420,hi)

if __name__=='__main__':
    # ---------- roar: it breathes in, the chest opens, the screech breaks out over it and dies away in the throat
    for n,(i,s,h,T) in enumerate(((0,SC[0],HI[0],2.1),(1,SC[1],HI[1],2.4),(2,SC[2],CT[0],2.2),(3,SC[3],HI[2],1.55))):
        c=chest(i,T,[(0,0),(.10,.9),(.35,1),(T*.6,.85),(T*.85,.35),(T,0)],[(0,260,700,.1),(.3,520,1250,.7),(T*.6,480,1150,.5),(T,240,650,.05)])
        u=hp(fit(rb(CH[(i+1)%4],.5,1),T),40);u=lp(at(u,[(0,0),(.15,1),(T*.6,.8),(T,0)]),190)
        k=T*.72;a=shriek(s,k,[(0,0),(.12,.55),(.32,1),(k*.6,.8),(k,0)],n);b=shriek(h,k*.8,[(0,0),(.2,.7),(k*.45,1),(k*.8,0)],(n+1)%4,.5,5200);w=hp(at(hiss(T,.75),[(0,.7),(.12,.25),(.5,.5),(T*.75,.7),(T,0)]),1800)
        x=mix(T,(c,.05,1),(u,.05,.55),(a,.13,.62),(b,.2,.20),(w,0,.07))
        if n==3:          # like a lion: and two grunts after it
            for t,g,l in((1.62,.55,.42),(2.12,.36,.46)):x=np.pad(x,(0,max(0,int((t+l)*FS)-len(x))));q=rms(chest(1,l,[(0,0),(.06,1),(l*.5,.7),(l,0)],[(0,320,800,.2),(l*.4,520,1200,.4),(l,240,600,0)],1,.8));z=int(t*FS);x[z:z+len(q)]+=g*q[:len(x)-z]
        save(f'pm-roar{n+1}',cave(sat(tame(x),2.0)),-12.5,.9,72,b=.2)
    # ---------- screech: the head goes up; mostly the alien
    for n,(s,h,ct,T) in enumerate(((SC[1],HI[0],CT[0],1.25),(SC[0],HI[1],CT[1],1.05),(SC[2],HI[2],CT[2],1.4),(SC[3],HI[0],CT[3],1.15))):
        a=shriek(var(s,1.18),T,[(0,0),(.05,.8),(T*.35,1),(T*.75,.7),(T,0)],n,.6,8000);b=shriek(var(h,1.25),T*.9,[(0,0),(.15,.5),(T*.4,1),(T*.9,0)],1,.35,7000);c=shriek(ct,T,[(0,0),(.07,1),(T*.5,.6),(T,0)],2,.4,6000);w=hp(at(hiss(T,.95),[(0,1),(.1,.4),(T*.7,.9),(T,0)]),2500);d=lp(chest(n,T,[(0,0),(.08,1),(T*.7,.5),(T,0)],[(0,300,900,.3),(T,260,700,.1)]),700)
        x=mix(T,(a,0,1),(b,.03,.28),(c,0,.38),(w,0,.12),(d,0,.42));save(f'pm-screech{n+1}',cave(sat(tame(x,3400,.55),1.7),.4,.16),-14,.86,72,b=.14)
    # ---------- growl: low, long, the mouth shut
    for n,(i,j,T) in enumerate(((0,1,1.7),(1,0,1.5),(2,3,1.9),(3,2,1.4))):
        c=chest(i,T,[(0,0),(.25,.7),(T*.5,1),(T*.8,.6),(T,0)],[(0,190,520,0),(T*.5,300,820,.12),(T,180,480,0)],j,.85);g=at(ring(level(RA[j]),T),[(0,0),(.2,1),(T*.7,.8),(T,0)]);w=hp(at(hiss(T,.6),[(0,.3),(T*.5,1),(T,0)]),1500)
        save(f'pm-growl{n+1}',cave(sat(mix(T,(c,0,1),(g,0,.8),(w,0,.035)),1.5),.35,.12),-15.5,.8,56,b=.2)
    # ---------- snarl: short, teeth: just before and in a blow
    for n,(i,s,T) in enumerate(((3,SC[3],.75),(0,CT[1],.62),(2,SC[0],.85),(1,SC[2],.7))):
        c=chest(i,T,[(0,0),(.04,1),(T*.5,.9),(T,0)],[(0,300,900,.2),(T*.35,620,1500,.8),(T,280,760,.1)],(i+2)%4,.85);a=shriek(var(s,.9),T,[(0,0),(.05,.5),(T*.35,1),(T*.7,.4),(T,0)],(i+1)%4,.8,5200);w=hp(at(hiss(T,.8),[(0,.4),(T*.4,1),(T,0)]),2200)
        save(f'pm-snarl{n+1}',cave(sat(tame(mix(T,(c,0,1),(a,0,.42),(w,0,.07))),2.2),.3,.12),-13.5,.86,64,b=.08)
    # ---------- sniff: two or three quick breaths through a wet nose
    S=[clip('snort',*q) for q in((.20,.44),(.72,.98),(2.70,2.98),(3.42,3.72),(4.42,4.74))]
    for n,L in enumerate((((0,0,.95),(1,.24,1.05),(0,.44,1.25)),((2,0,.85),(3,.33,.95)),((1,0,1.2),(4,.19,1.1),(2,.42,.9)))):
        T=.95;x=mix(T,*[(lp(at(var(S[q],k),[(0,0),(.06,1),(.16,.6),(.24,0)]),4200),t,1-.12*m) for m,(q,t,k) in enumerate(L)],*[(hp(at(hiss(.2,1.1,.05*m),[(0,0),(.08,1),(.2,0)]),1400),t,.35) for m,(q,t,k) in enumerate(L)]);save(f'pm-sniff{n+1}',x,-20,.7,56,b=.05)
    # ---------- hiss: air between the teeth over a rattle deep in the throat
    for n,(T,k,j,s) in enumerate(((1.05,.80,0,0),(.85,.95,3,.08),(1.3,.70,2,.03))):
        w=rasp(hiss(T,k,s),RA[j],.45,.008);w=mouth(at(w,[(0,0),(.05,.8),(T*.3,1),(T*.7,.5),(T,0)]),[(0,1500,3800,1),(T*.4,2300,5400,1),(T,1300,3000,.6)],.45,.25);g=lp(at(ring(level(RA[j]),T),[(0,0),(.12,1),(T*.6,.6),(T,0)]),700);save(f'pm-hiss{n+1}',cave(mix(T,(w,0,1),(g,0,.5)),.25,.1),-19,.7,64,b=.12)
    # ---------- click: the throat, a row of dry clicks that slows down
    for n,(k,o,gap) in enumerate(((.62,0,1.10),(.75,.02,1.16),(.52,.01,1.08))):
        s=clip('screws',0,.52);e=env(s,.002);pk=[];i=0
        while i<len(e)-200:
            j=i+int(np.argmax(e[i:i+int(.024*FS)]));pk.append(j);i=j+int(.026*FS)
        y=np.zeros(int(1.0*FS));t=.012;d=.030+.006*n;q=0
        while t<.62+.08*n:
            j=pk[(q*3+n)%len(pk)];g=s[max(0,j-60):j+int(.016*FS)]*1.;g=var(g*np.r_[np.linspace(0,1,40),np.ones(len(g)-40)]*np.linspace(1,0,len(g))**1.5,k);i=int(t*FS);y[i:i+len(g)]+=g/np.abs(g).max()*(1-.5*t/.7)*(.8+.4*rng.random());t+=d;d*=gap;q+=1
        y=mouth(y,[(0,900,2300,.7),(1,620,1700,.4)],.4,.3);save(f'pm-click{n+1}',cave(y,.22,.25),-21,.62,64,b=.05)
    # ---------- step: a claw on stone, and the toe behind it
    for n in range(5):
        m=raw(f'{KEN}/mining{n}.ogg');f=raw(f'{KEN}/con{n}.ogg');m=m[:int(.12*FS)];f=f[:int(.16*FS)];T=.17;x=mix(T,(at(hp(var(m,1.35),1100),[(0,1),(.03,.5),(.085,0)]),0,.8),(at(hp(var(m,1.7),1800),[(0,1),(.05,0)]),.022+.006*n,.35),(at(lp(var(f,.8),900),[(0,1),(.14,0)]),.004,.7));save(f'pm-step{n+1}',x,-22,.6,56,a=.001,b=.03)
    # ---------- scrape: claws drawn down a stone wall
    for n,(a,k) in enumerate(((.33,.62),(1.42,.70),(3.32,.56))):
        z=var(clip('saw',a,a+.36),k);T=len(z)/FS;z=at(bp(z,700,7500),[(0,0),(.05,1),(T*.6,.8),(T,0)]);m=raw(f'{KEN}/mining{n}.ogg')[:int(.05*FS)];save(f'pm-scrape{n+1}',cave(mix(T+.1,(z,0,1),(z,.028,.6),(at(hp(m,1200),[(0,1),(.045,0)]),.0,.35)),.2,.15),-21,.6,56,b=.06)
    # ---------- yawn: in through the nose, wide open, and out in a rattle
    for n,(i,s,T) in enumerate(((2,CT[1],2.5),(0,CT[2],2.2))):
        a=at(lp(np.resize(var(clip('snore2',2.0,3.1),.8),int(.8*FS)),3200),[(0,0),(.5,1),(.8,0)]);c=chest(i,T-.65,[(0,0),(.35,.8),(.8,1),(T-.65,0)],[(0,300,800,.05),(.6,680,1300,.5),(T-.65,230,600,0)],1,.35);b=shriek(var(s,.8),T-1,[(0,0),(.4,1),(T-1,0)],0,.3,3000);w=hp(at(hiss(T-.7,.7),[(0,.2),(.7,1),(T-.7,0)]),1500)
        save(f'pm-yawn{n+1}',cave(sat(mix(T,(a,0,.4),(c,.6,1),(b,.65,.25),(w,.6,.06)),1.3),.35,.12),-18,.75,56,b=.25)
    # ---------- hurt: a yelp that breaks
    for n,(s,h,T) in enumerate(((SC[0],CT[0],.48),(SC[3],CT[3],.42),(SC[1],CT[2],.55),(SC[2],CT[1],.45))):
        a=shriek(var(s,1.15),T,[(0,0),(.02,1),(T*.45,.7),(T,0)],n,.5,7000);b=shriek(var(h,1.1),T,[(0,0),(.03,1),(T,0)],0,.3,6000);c=lp(chest(n,T,[(0,0),(.02,1),(T*.6,.5),(T,0)],[(0,480,1300,.5),(T,280,700,.1)]),1100);save(f'pm-hurt{n+1}',cave(sat(tame(mix(T,(a,0,.8),(b,0,.45),(c,0,.7))),1.8),.3,.12),-14.5,.86,64,b=.08)
    # ---------- legoff: the joint cracks and tears, and it shrieks
    for n,(s,T) in enumerate(((SC[1],1.0),(SC[0],.9))):
        k=clip('screws',3.55+.92*n,3.80+.92*n);k=at(var(k,.55),[(0,1),(.15,.7),(.4,0)]);w=lp(at(hog(4.05,4.6,.5),[(0,1),(.3,.6),(.55,0)]),900);a=shriek(var(s,1.3),T-.1,[(0,0),(.05,1),(T*.45,.85),(T-.1,0)],n,.6,8000);b=shriek(CT[n],T-.1,[(0,0),(.06,1),(T-.1,0)],1,.4,6000);save(f'pm-legoff{n+1}',cave(sat(tame(mix(T,(k,0,.75),(w,0,.7),(a,.09,.95),(b,.09,.35))),1.8),.35,.14),-13,.9,72,b=.12)
    # ---------- death: a last roar that sinks, bubbles and lets the air out
    for n,(i,s,T) in enumerate(((1,SC[1],2.5),(2,SC[0],2.3))):
        c=chest(i,T,[(0,0),(.06,1),(.7,.8),(1.4,.4),(T,0)],[(0,560,1400,.7),(.8,420,1000,.3),(T,170,430,0)],1,.8);q=np.cumsum(np.linspace(1.15,.55,int(1.6*FS)));z=level(s,a=.4);a=np.interp(q[q<len(z)-1],np.arange(len(z)),z);a=shriek(a,len(a)/FS,[(0,0),(.05,1),(.6,.7),(len(a)/FS,0)],2,.6,6500);g=at(ring(level(RA[1]),T),[(0,0),(.9,.6),(1.6,1),(T,0)]);w=hp(at(hiss(T,.65),[(0,.2),(1.1,.5),(1.7,1),(T,0)]),1300);save(f'pm-death{n+1}',cave(sat(tame(mix(T,(c,0,1),(a,0,.6),(g,0,.5),(w,0,.07))),1.8),.5,.16),-13.5,.88,64,b=.3)
    # ---------- breath: in and out, asleep or waiting; heard only from close by
    for n,(p,q,k) in enumerate(((3.25,4.45,.72),(3.3,4.5,.62),(3.2,4.4,.80))):
        o=lp(at(var(clip('snore',p,q),k),[(0,0),(.45,1),(1.0,.5),(1.5,0)]),2600);i=lp(at(var(clip('fear',2.60+.02*n,2.97),.42+.03*n),[(0,0),(.35,1),(.8,0)]),3000);r=at(ring(level(RA[n]),1.4),[(0,0),(.5,1),(1.4,0)]);save(f'pm-breath{n+1}',mix(2.4,(i,0,.55),(o,.85,1),(r,.9,.45)),-23,.6,48,b=.3)
    # ---------- the Red Monster (13i): a mountain of a chest, hardly any screech; hurt: an eye is gone
    for n,(i,j,T) in enumerate(((1,2,3.0),(0,1,2.7))):
        g=((0,.72),(.22,1.05),(.55,1.0),(1,.62));c=glide(ring(level(var(CH[i],.72)),T),g);c=mouth(at(rasp(c,RA[j],.75,.01),[(0,0),(.18,.9),(.6,1),(T*.6,.85),(T,0)]),[(0,170,480,.1),(.6,390,980,.6),(T*.6,340,860,.4),(T,150,420,0)]);d=at(rasp(ring(level(var(CH[3-i],.55)),T),RA[1],.7,.01),[(0,0),(.25,1),(T*.6,.7),(T,0)]);h=shriek(var(HI[2],.6),T*.7,[(0,0),(.4,1),(T*.7,0)],0,.5,2400);save(f'rm-roar{n+1}',cave(sat(mix(T,(c,0,1),(lp(d,240),0,.6),(h,.15,.16)),2.3),1.1,.3),-12,.9,64,a=.02,b=.4)
    for n,(s,i,T) in enumerate(((0,2,1.7),(2,1,1.5),(1,0,1.9))):
        a=shriek(var(SC[s],.58),T,[(0,0),(.04,1),(T*.4,.8),(T,0)],n,.6,3600,((0,.9),(.12,1.35),(.4,1.05),(1,.55)));c=chest(i,T,[(0,0),(.05,1),(T*.5,.8),(T,0)],[(0,520,1300,.6),(.4,420,1000,.4),(T,170,450,0)],1,.75,((0,.8),(.12,1.15),(.45,.85),(1,.5)));save(f'rm-hurt{n+1}',cave(sat(tame(mix(T,(var(c,.8),0,1),(a,0,.7))),2.2),1.0,.28),-12,.9,64,a=.008,b=.3)
    a=chest(2,2.6,[(0,0),(.6,.6),(1.2,1),(2.6,0)],[(0,190,520,0),(1.0,470,1050,.4),(2.6,160,430,0)],1,.45,((0,.7),(.35,1.1),(1,.5)));save('rm-yawn1',cave(sat(mix(2.6,(var(a,.85),0,1)),1.4),.9,.2),-17,.75,56,b=.4)
    x=np.zeros(int(1.9*FS))
    for q in range(6):t=.02+.29*q;y=rms(chest(1,.24,[(0,0),(.03,1),(.12,.7),(.24,0)],[(0,300,800,.3),(.24,210,560,0)],1,.8,((0,1.1),(1,.75))));y=var(y,.92-.03*q);z=int(t*FS);y=y[:len(x)-z];x[z:z+len(y)]+=y*(1-.1*q)
    save('rm-laugh1',cave(sat(x,1.6),.9,.22),-17,.75,56,b=.3)
    # ---------- the sea's hunters (13m7): the same throats under water: bigger, slower, no air, long tail; two takes each
    def sea(x,f=2600,k=.45):return cave(cave(lp(x,f,1),1.4,k),.12,.3)
    for n,(i,s,v) in enumerate(((1,SC[1],.60),(2,SC[2],.66))):
        t='' if not n else '2';T=2.9;c=chest(i,T,[(0,0),(.25,.9),(.7,1),(1.7,.8),(T,0)],[(0,260,700,.1),(.6,560,1300,.7),(1.8,430,1000,.4),(T,200,560,0)],1,.7);a=shriek(var(s,v),2.0,[(0,0),(.35,.7),(.8,1),(1.4,.6),(2.0,0)],n,.55,4200);save('atl-roar'+t,sea(sat(mix(T,(c,0,1),(a,.2,.5)),2.),3000),-12.5,.88,64,a=.02,b=.5)
        T=2.3;c=chest((3,0)[n],T,[(0,0),(.4,.8),(1.1,1),(1.7,.6),(T,0)],[(0,190,500,0),(1.1,330,860,.15),(T,170,450,0)],(1,3)[n],.85);save('atl-growl'+t,sea(sat(c,1.5),1400),-14.5,.8,56,a=.02,b=.5)
        T=1.4;c=chest((0,3)[n],T,[(0,0),(.08,1),(.7,.85),(T,0)],[(0,340,950,.3),(.5,680,1650,.8),(T,280,760,.1)],(3,2)[n],.8);a=shriek(var((SC[3],SC[0])[n],.8),T,[(0,0),(.12,.6),(.5,1),(1.,.5),(T,0)],2,.7,4600);save('atl-snarl'+t,sea(sat(tame(mix(T,(c,0,1),(a,0,.5))),2.),3400,.35),-13,.86,64,a=.01,b=.4)
    print('all',SIZE)
