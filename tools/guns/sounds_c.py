"""Shotguns, marksman and sniper rifles: their shots and every click -> sounds/gc-*.mp3 and the table in src/js/13zx-guns-c7.js
<python with numpy scipy soundfile> tools/guns/sounds_c.py <sfx-kit/sounds> <ESC-50 audio> sounds src/js/13zx-guns-c7.js     sources and licences: tools/guns/sounds.md
A shot = crack + body + tail, each cut out of a real recording (fireworks, thunder, a slammed door), played slower or faster and filtered. Nothing is a synthesized tone."""
import sys,os,glob,subprocess,tempfile,re
import numpy as np,soundfile as sf
from scipy.signal import butter,sosfiltfilt,resample_poly
SR=44100;kit,esc,out,js=sys.argv[1:5]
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
# echoes: the fireworks over the houses, after their bang
q4=E('2-117616-A-48',.80,1.9)
save('gc-boom',shot(1.25,c4,.80,.9,hv,.72,.9,.12,q4,.72,.42,.36,.07,11000,2.2,-20))
save('gc-thump',shot(.95,c1,1.0,1,hv,.9,.9,.08,q4,.95,.34,.24,.05,12000,2.0,-21))
save('gc-blun',shot(1.7,c3,.62,.8,slam,1.0,.8,.18,q4,.55,.50,.50,.10,8000,2.4,-20))
save('gc-crack',shot(1.15,c2,1.25,1.1,hv,1.2,.5,.06,q4,.90,.40,.30,.035,15000,1.8,-21))
save('gc-snap',shot(.80,c3,1.7,1.1,hv,1.6,.3,.035,q4,1.15,.28,.20,.025,16000,1.6,-23))
save('gc-snipe',shot(2.0,c2,.95,1.1,hv,.85,.8,.11,q4,.55,.50,.60,.05,14000,2.2,-19.5))
save('gc-huge',shot(2.5,c4,.62,1,slam,.9,1,.22,q4,.42,.60,.80,.09,11000,2.8,-18.5))
save('gc-hush',loud(end(mix(.45,(n1(lp(dec(rate(c2,.62),.045),1300)),1,0),(n1(lp(dec(hv,.05),700)),.8,0),(n1(hp(dec(q4,.10),1500)),.10,.01)),.2),-27))  # the quiet one
fz=E('2-117615-C-48',3.42,4.2);save('gc-flint',loud(end(mix(.22,(n1(K('click-snap-firm')),.8,0),(n1(hp(fz,2500))*.5,.7,.02)),.12),-28))
# ---- the clicks, one after the other in one file
can=E('2-144031-A-34',.24,.42);knock=E('1-103999-A-30',.255,.42);tk=n1(K('click-snap-firm'));cl=n1(K('click-clip-firm'));lt=n1(K('click-latch-firm'))
LH=n1(K('mechanical-latch-heavy'));LL=n1(K('mechanical-latch-light'));KH=n1(K('mechanical-lock-heavy'));SH=n1(K('mechanical-switch-heavy'));SL=n1(K('mechanical-slider-light'));SHh=n1(K('mechanical-slider-heavy'));RA=n1(K('mechanical-ratchet-heavy'));RL=n1(K('mechanical-ratchet-light'));SU=n1(K('mechanical-shutter-heavy'))
coin=n1(K('money-coin-drop'));spin=n1(K('money-coin-spin'));met=n1(K('cinematic-metal-big'));fw=n1(K('foley-wood-slide'));fp=n1(K('foley-plastic-slide'));wt=n1(K('foley-wood-touch'));pt=n1(K('foley-plastic-touch'));pour=n1(K('money-coins-pour'));fb=n1(K('foley-fabric-slide'));pg=n1(K('foley-paper-slide'));im=n1(K('impact-medium-hard'));il=n1(K('impact-light-hard'))
ring=lambda r,t,a=.0:dec(hp(rate(met,r),900),t)
P={}
P['tick']=(mix(.06,(lt,1,0)),.45)
P['latch']=(mix(.16,(rate(LL,1.1),1,0),(cl,.5,.05)),.6)
P['open']=(mix(.24,(LH,1,0),(n1(ring(1.7,.05)),.25,.07)),.8)
P['shut']=(mix(.26,(im,.7,0),(rate(LH[int(.06*SR):],1.05),1,0),(n1(ring(2.0,.06)),.4,.003)),1)
P['pop']=(mix(.14,(n1(knock),.6,0),(rate(SH,1.5),.8,0)),.6)
P['shellin']=(mix(.20,(rate(fp,1.7)[:int(.09*SR)],.35,0),(rate(LL,.95)[int(.03*SR):],1,.06),(rate(pt,1.0),.4,.07)),.7)
P['pumpb']=(mix(.22,(rate(SL,1.8)[int(.08*SR):],.9,0),(SH,1,.10),(n1(ring(1.9,.03)),.25,.10)),.95)
P['pumpf']=(mix(.24,(rate(SL,1.8)[int(.10*SR):],.8,0),(rate(LH[int(.06*SR):],.95),1.1,.08),(n1(ring(1.5,.04)),.3,.085)),1)
P['levo']=(mix(.22,(rate(RL,1.2)[:int(.10*SR)],.6,0),(rate(SH,1.2),1,.10),(cl,.5,.10)),.8)
P['levc']=(mix(.22,(rate(SL,2.2)[int(.06*SR):],.5,0),(rate(LH[int(.06*SR):],1.2),1,.06),(n1(ring(2.4,.05)),.35,.06)),.9)
P['boltu']=(mix(.12,(rate(LL,1.35)[int(.03*SR):],1,0),(tk,.5,.012)),.6)
P['boltb']=(mix(.20,(rate(SL,2.0)[int(.10*SR):],1,0),(rate(SH,1.35),.9,.08),(n1(ring(2.6,.03)),.2,.08)),.8)
P['boltf']=(mix(.24,(rate(SL,2.4)[int(.09*SR):],.7,0),(rate(LH[int(.06*SR):],1.3),1,.05),(im,.35,.05),(n1(ring(2.3,.05)),.35,.052)),.95)
P['boltd']=(mix(.12,(rate(LH[int(.05*SR):],1.55),1,0),(lt,.6,.0)),.7)
P['magout']=(mix(.26,(rate(SH,1.6),.7,0),(rate(fp,1.5)[:int(.16*SR)],.7,.03)),.65)
P['magin']=(mix(.24,(rate(fp,1.9)[:int(.07*SR)],.6,0),(rate(LH[int(.05*SR):],.9),1,.05),(il,.5,.06)),.95)
P['slap']=(mix(.16,(n1(lp(knock,2600)),1,0),(rate(LL,1.0)[int(.04*SR):],.5,.0)),.8)
P['slam']=(mix(.34,(im,1,0),(rate(LH[int(.05*SR):],.7),1,0),(n1(ring(1.1,.09)),.45,0)),1)
P['clank']=(mix(.36,(il,.6,0),(n1(ring(1.35,.12)),.6,0),(rate(LL,.8),.5,.01)),.7)
P['cock']=(mix(.16,(rate(RL,1.0)[:int(.05*SR)],.6,0),(rate(LL,1.15)[int(.04*SR):],1,.05),(cl,.6,.055)),.75)
P['case']=(end(mix(.55,(rate(coin,1.05),1,0)),.2),.35)
P['shell']=(end(mix(.40,(rate(pt,.9),1,0),(rate(pt,1.1),.6,.12),(rate(pt,1.3),.35,.20)),.15),.4)
P['ping']=(end(mix(.85,(cl,.9,0),(n1(hp(rate(spin,1.25),1800)),.7,0),(n1(dec(hp(rate(met,3.6),2500),.30)),.8,0)),.5),.75)
P['drop']=(mix(.16,(rate(pt,.8),1,0),(rate(LL,1.0)[int(.04*SR):],.6,.01)),.6)
P['wind']=(mix(.24,(rate(RA,1.55)[:int(.22*SR)],1,0)),.7)
P['ram']=(mix(.26,(rate(fw,1.6)[:int(.12*SR)],.5,0),(n1(lp(knock,1400)),1,.10)),.8)
P['rod']=(end(mix(.34,(rate(fw,1.2),.8,0),(n1(ring(3.0,.05)),.15,.05)),.1),.6)
P['pour']=(end(mix(.40,(n1(hp(rate(pg,1.5),2500)),1,0)),.2),.5)
P['squeak']=(end(mix(.30,(n1(hp(rate(E('5-160614-E-48',1.0,1.0+.9),3.0),1500)),.0,0),(n1(rate(K('foley-glass-slide'),1.35)),1,0)),.12),.55)
P['junk']=(end(mix(.42,(rate(coin,.75),.8,0),(n1(ring(1.8,.10)),.6,.0)),.2),.6)
P['blow']=(end(mix(.55,(n1(lp(hp(rate(fb,.8),300),2600)),1,0)),.3),.45)
P['leaves']=(end(mix(.40,(n1(hp(pg,1800)),1,0)),.15),.4)
P['rub']=(end(mix(.30,(n1(hp(fb,600)),1,0)),.15),.4)
P['trig']=(mix(.05,(n1(tk),1,0)),.55)
o=[];t=.05;T={}
buf=[np.zeros(int(.05*SR))]
for k,(x,g) in P.items():
    e=np.nonzero(np.abs(x)>.004)[0];x=x[:e[-1]+1] if len(e) else x;x=end(loud(n1(x),-33+20*np.log10(g/.7)),.012);T[k]=[round(t,3),round(len(x)/SR+.01,3)];buf+= [x,np.zeros(int(.07*SR))];t+=len(x)/SR+int(.07*SR)/SR
save('gc-mech',np.concatenate(buf))
s=open(js).read();tab=','.join(f"{k}:[{a},{b}]" for k,(a,b) in T.items());s=re.sub(r'/\*TAB\*/.*?/\*END\*/',lambda m:'/*TAB*/'+tab+'/*END*/',s,flags=re.S);open(js,'w').write(s)
