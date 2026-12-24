"""Submachine guns and automatic rifles: their shots -> sounds/gb-*.mp3\n<python with numpy scipy soundfile> tools/guns/sounds_b.py <sfx-kit/sounds> <ESC-50 audio> sounds     sources and licences: tools/guns/sounds.md\nA shot = crack + body + echo + what its works add, each cut out of a real recording (fireworks, a slammed door, a knock on wood). Helpers as in sounds_c.py. Nothing is a synthesized tone."""
import sys,os,glob,subprocess,tempfile,re
import numpy as np,soundfile as sf
from scipy.signal import butter,sosfiltfilt,resample_poly
SR=44100;kit,esc,out=sys.argv[1:4]
def rd(p):
    x,s=sf.read(p);x=x if x.ndim==1 else x.mean(1)
    return resample_poly(x,SR,s) if s!=SR else x
def K(n):return rd(glob.glob(os.path.join(kit,'*',n+'.wav'))[0])
def E(n,a,b):
    x=rd(os.path.join(esc,n+'.wav'))[int(a*SR):int(b*SR)].copy();m=min(60,len(x)//8);x[:m]*=np.linspace(0,1,m);return x
def lp(x,f):return sosfiltfilt(butter(2,f,'low',fs=SR,output='sos'),x)
def hp(x,f):return sosfiltfilt(butter(2,f,'high',fs=SR,output='sos'),x)
def rate(x,r):return np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
def dec(x,t):n=np.arange(len(x))/SR;return x*np.exp(-n/t)
def n1(x):return x/(np.abs(x).max()+1e-9)
def end(x,b):m=min(int(b*SR),len(x));x=x.copy();x[-m:]*=np.linspace(1,0,m)**1.6;return x
def mix(d,*L):
    o=np.zeros(int(d*SR))
    for x,g,t in L:
        i=int(t*SR);k=min(len(x),len(o)-i)
        if k>0:o[i:i+k]+=x[:k]*g
    return o
def push(x,k=1.6):return np.tanh(n1(x)*k)/np.tanh(k)
def save(n,x,br=64):
    t=tempfile.mktemp('.wav');sf.write(t,x*.9/max(np.abs(x).max(),.9),SR);f=os.path.join(out,n+'.mp3');subprocess.run(['ffmpeg','-v','error','-y','-i',t,'-ac','1','-ar','44100','-b:a',f'{br}k',f],check=True);os.remove(t);print(n,round(len(x)/SR,2),'s',os.path.getsize(f)//1024,'KB')
# ---- raw material
c1=n1(E('2-117616-A-48',.765,1.6));c2=n1(E('2-117617-A-48',.175,1.0));c3=n1(E('2-117615-D-48',.205,.60));c4=n1(E('2-117615-B-48',.325,1.2));c5=n1(E('5-160614-C-48',2.22,4.0))
def aw(x):
    """loudest eighth of a second in dB(A)"""
    X=np.fft.rfft(x);f2=(np.fft.rfftfreq(len(x),1/SR)+1e-9)**2;A=12194**2*f2*f2/((f2+20.6**2)*np.sqrt((f2+107.7**2)*(f2+737.9**2))*(f2+12194**2))*1.259
    y=np.fft.irfft(X*A,len(x));w=int(.125*SR);return 10*np.log10(np.convolve(y*y,np.ones(w)/w,'same').max()+1e-12)
def loud(x,db):
    x=x*10**((db-aw(x))/20)
    if np.abs(x).max()>.95:x=np.tanh(x/np.abs(x).max()*1.5)/np.tanh(1.5)*.95;x=x*min(1,10**((db-aw(x))/20))
    return x
slam=n1(K('cinematic-slam-big'));hv=n1(K('impact-heavy-hard'))
def shot(d,crack,cr,cg,body,br,bg,bt,tail,tr,tg,tt,ce=.05,hi=14000,drive=1.8,db=-21):
    """d s long; crack: how fast, how loud; body: same + how long; tail (the echo): same. The echo keeps its middle: no rumble under 90 Hz"""
    a=dec(rate(crack,cr),ce);b=hp(lp(dec(rate(body,br),bt),1100),45);t=rate(tail,tr);t=hp(lp(dec(t,tt),4200),90)
    front=push(lp(mix(d,(n1(hp(a,220)),cg,0),(n1(b),bg,.002)),hi),drive)
    e=n1(t)*np.minimum(1,np.arange(len(t))/(SR*.05));m=mix(d,(front,1,0),(e,tg,.012),(e,tg*.35,.012+.11*d))      # and once more, back from the hills
    return loud(end(m,d*.5),db)
q4=E('2-117616-A-48',.80,1.9);knock=n1(E('1-103999-A-30',.255,.42));cl=n1(K('click-clip-firm'));SH=n1(K('mechanical-switch-heavy'));LH=n1(K('mechanical-latch-heavy'));met=n1(K('cinematic-metal-big'));im=n1(K('impact-medium-hard'));glass=n1(K('foley-glass-slide'));sw=n1(K('whoosh-fast-soft'));bell=n1(K('props-shop-bell'))
ring=lambda r,t,f=900:n1(dec(hp(rate(met,r),f),t))
def auto(n,d,crack,cr,cg,ce,body,br,bg,bt,tg,tt,mech=(),hi=13000,drive=1.9,db=-22,tr=1.0):
    """one shot of a gun that fires many a second: short, dry, the echo quiet; mech = what its own works add: (sound, loudness, when)"""
    a=n1(hp(dec(rate(crack,cr),ce),240));b=n1(hp(lp(dec(rate(body,br),bt),1000),55));t=n1(hp(lp(dec(rate(q4,tr),tt),4200),110));t=t*np.minimum(1,np.arange(len(t))/(SR*.03))
    f=push(lp(mix(d,(a,cg,0),(b,bg,.001)),hi),drive);save('gb-'+n,loud(end(mix(d,(f,1,0),(t,tg,.01),*mech),d*.45),db))
# submachine guns: small, quick
auto('fiddler',.42,c1,1.15,.9,.035,hv,1.15,.9,.055,.22,.16,[(n1(lp(knock,3000)),.35,.018)],11000,2.0,-22)
auto('plumber',.38,c4,1.3,.55,.03,hv,1.3,.7,.05,.14,.12,[(ring(1.05,.07,500),.55,.002)],7000,1.7,-23)
auto('folder',.40,c2,1.35,.85,.03,hv,1.2,.8,.05,.20,.15,[(rate(SH,1.7),.25,.03)],10000,1.9,-22.5)
auto('burp',.26,c3,1.35,.8,.022,hv,1.5,.8,.035,.12,.08,[],9000,1.8,-24)
auto('wasp',.22,c2,1.9,.9,.018,hv,1.9,.5,.025,.10,.07,[(rate(cl,1.3),.25,.012)],14000,1.6,-24.5)
auto('comet',.34,c3,1.9,.45,.02,knock,1.5,.6,.05,.10,.10,[(n1(dec(hp(rate(sw,2.6),500),.07)),.7,.0),(ring(3.2,.05,2500),.25,.0)],15000,1.4,-24)
auto('clicker',.24,c4,1.5,.4,.02,hv,1.6,.6,.03,.06,.06,[(rate(SH,1.9),.55,.012),(cl,.35,.03)],5200,1.5,-26)
# automatic rifles: bigger, sharper
auto('harvester',.55,c4,.95,1.,.045,hv,.95,1.,.075,.30,.22,[(ring(1.5,.05),.22,.03),(rate(LH,1.7)[int(.05*SR):],.2,.035)],10500,2.2,-21)
auto('raven',.50,c2,1.15,1.1,.03,hv,1.25,.7,.05,.28,.20,[],15000,1.9,-21.5)
auto('stub',.46,c1,1.35,1.,.03,hv,1.2,.8,.05,.24,.18,[(n1(lp(knock,1800)),.25,.01)],13000,1.9,-21.5)
auto('first',.55,c4,.85,.8,.05,hv,.85,1.,.09,.28,.22,[(rate(SH,1.1),.35,.04)],7500,2.3,-21.5)
auto('slugger',.70,c1,.85,1.,.05,slam,1.15,1.,.12,.38,.30,[(n1(lp(im,900)),.5,.0)],11000,2.5,-20)
auto('mule',.65,c5,1.0,.9,.05,slam,1.3,1.,.10,.34,.28,[(ring(2.2,.06),.12,.02)],9500,2.4,-20.5)
auto('orbiter',.34,c3,2.1,.4,.018,im,1.4,.8,.05,.10,.10,[(n1(dec(hp(rate(glass,2.2),1500),.06)),.45,.0),(n1(dec(rate(sw,3.2),.05)),.5,.0)],16000,1.4,-24)
# the gangster's violin, plucked, and the mule's bell (VSCO 2 CE: pizz.wav = Strings/Solo Violin/Pizz/LLVln_Pizz_A4_f_RR1, cowbell.wav = Percussion/Cowbell1_Hit_v2_rr1_Sum, put beside the ESC-50 files)
def first(x):x=n1(x);i=int(np.argmax(np.abs(x)>.03));return x[max(0,i-60):]
save('gb-pizz',loud(end(first(E('pizz',0,3))[:int(.75*SR)],.4),-27));save('gb-bell',loud(end(first(E('cowbell',0,3))[:int(.55*SR)],.4),-30))
