"""Lumbra's orchestra and noises (all CC0): one mp3 with every note of every instrument (lum-notes, with the table MNT for src/js/13oh-magic-sound.js), one with bits of a real voice for people who talk (lum-voice), and noises.
python3 tools/lumbra/sounds.py <VSCO-2-CE folder> <folder with ESC-50 wavs> <out folder> [names]
VSCO 2 Community Edition: git sparse checkout of the folders named in NOTES below; the choir is synthesised here."""
import sys,os,json,subprocess,glob,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve,resample,resample_poly
VS,ESC,OUT=sys.argv[1:4];ONLY=set(sys.argv[4].split(',')) if len(sys.argv)>4 else None;FS=44100;rng=np.random.default_rng(11);HERE=os.path.dirname(os.path.abspath(__file__));SND=os.path.join(HERE,'..','..','sounds')
def lp(x,f,n=4):return sosfilt(butter(n,min(f,FS*.49),'low',fs=FS,output='sos'),x)
def hp(x,f,n=2):return sosfilt(butter(n,f,'high',fs=FS,output='sos'),x)
def bp(x,a,b,n=2):return sosfilt(butter(n,[a,b],'band',fs=FS,output='sos'),x)
def rd(p):x,f=sf.read(p);x=x if x.ndim==1 else x.mean(1);return x if f==FS else resample_poly(x,FS,f)
def esc(n,a=0,b=5):x=rd(f'{ESC}/{n}.wav');return x[int(a*FS):int(b*FS)]
def pitch(x,k):return resample(x,int(len(x)/k))
def fade(x,a=.002,b=.05):
    x=x.copy();i,j=max(1,int(a*FS)),max(1,int(b*FS));x[:i]*=np.linspace(0,1,i);x[-j:]*=np.linspace(1,0,j)**1.5;return x
def loop(x,xf=.5):k=int(xf*FS);n=len(x)-k;y=x[:n].copy();r=np.linspace(0,1,k);y[:k]=y[:k]*np.sqrt(r)+x[n:]*np.sqrt(1-r);return y
def verb(x,rt=1.2,wet=.25,dark=3500):n=int(rt*FS);h=lp(rng.standard_normal(n)*np.exp(-6.9*np.arange(n)/n),dark,2);h/=np.sqrt((h**2).sum());y=np.concatenate([x,np.zeros(n-1)]);return y+wet*fftconvolve(x,h)
def level(x,w=.05,amt=.6):k=int(w*FS);e=np.sqrt(np.convolve(x*x,np.ones(k)/k,'same')+1e-9);return x/(e/e.max()+.05)**amt
def mp3(name,x,rate='48k',sr=32000):w=f'/tmp/snd/{name}.wav';sf.write(w,x,FS);p=f'{OUT}/{name}.mp3';subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-ac','1','-ar',str(sr),'-b:a',rate,p],check=True);print(name,round(len(x)/FS,2),'s',os.path.getsize(p))
def save(name,x,peak=.8,rate='48k',sr=32000):
    if ONLY and name not in ONLY:return
    mp3(name,x/np.abs(x).max()*peak,rate,sr)
def onset(x,th=.02):e=np.abs(x);i=np.argmax(e>th*e.max());return x[max(0,i-int(.003*FS)):]
def f0of(x,lo=30,hi=3200):
    """the pitch, by the best peak of the autocorrelation"""
    s=x[int(.12*FS):int(.12*FS)+16384*2];s=s*np.hanning(len(s));F=np.fft.rfft(s,len(s)*4);m=np.abs(F);fr=np.fft.rfftfreq(len(s)*4,1/FS);best=(0,0)
    for f in np.exp(np.arange(np.log(lo),np.log(hi),.0012)):
        g=0
        for h in range(1,9):
            i=int(round(f*h/fr[1]));g+=m[i-1:i+2].max()/h**.35 if i<len(m)-2 else 0
        for h in(.5,1.5,2.5):
            i=int(round(f*h/fr[1]));g-=.55*m[i-1:i+2].max()
        if g>best[0]:best=(g,f)
    return best[1]
NOTES=[];SPR=[]
def add(inst,midi,x,ls=0,le=0,g=.21):
    """every note equally loud: by its loudest 60 ms, not by its highest peak"""
    k=int(.06*FS);e=np.sqrt(np.convolve(x*x,np.ones(k)/k,'same').max());x=x*g/e;m=np.abs(x).max();SPR.append((inst,midi,x*min(1,.92/m),ls,le))
def click():
    """a blip to find: the front of a decoded mp3 lies a little off, differently in every browser (mShift)"""
    t=np.arange(int(.006*FS))/FS;return[np.zeros(int(.1*FS)),.95*np.sign(np.sin(2*np.pi*1000*t))*.9,np.zeros(int(.25*FS)-len(t))]
def tuned(p,want=None):
    """a sample, resampled to stand exactly on a semitone"""
    x=onset(rd(p));f=f0of(x);m=69+12*np.log2(f/440);k=int(round(m)) if want is None else want;return pitch(x,2**((k-m)/12)) if abs(k-m)<.8 else x,k
def shots(inst,files,sec,rel=.12,dark=None,want=None):
    for i,p in enumerate(files):
        x,k=tuned(f'{VS}/{p}',want[i] if want else None);x=x[:int(sec*FS)]
        if dark:x=lp(x,dark,2)
        add(inst,k,fade(x,.001,rel));print(inst,k,p.split('/')[-1])
def sustain(inst,files,atk=.5,L=1.5,xf=.3,want=None):
    for i,p in enumerate(files):
        x,k=tuned(f'{VS}/{p}',want[i] if want else None);X=int(xf*FS);s=int(atk*FS);best=(-9,0)
        for e in range(s+int((L-.12)*FS),s+int((L+.12)*FS),7):
            a,b=x[s-X:s:3],x[e-X:e:3];c=float((a*b).sum()/np.sqrt((a*a).sum()*(b*b).sum()+1e-9))
            if c>best[0]:best=(c,e)
        c,e=best;y=x[:e+int(.12*FS)].copy();r=np.linspace(0,1,X)
        w0,w1=(1-r,r) if c>.6 else (np.sqrt(1-r),np.sqrt(r));y[e-X:e]=x[e-X:e]*w0+x[s-X:s]*w1;y[e:e+int(.1*FS)]=y[s:s+int(.1*FS)];y=y[:e+int(.1*FS)];add(inst,k,y,s/FS,e/FS);print(inst,k,p.split('/')[-1],'loop',round((e-s)/FS,2),'corr',round(c,2))
def choir(midi,sec=2.6):
    n=int((sec+.6)*FS);t=np.arange(n)/FS;y=np.zeros(n);f=440*2**((midi-69)/12)
    for v in range(9):
        d=2**(rng.normal(0,7)/1200);vb=1+.0042*np.sin(2*np.pi*rng.uniform(4.6,5.9)*t+rng.uniform(0,6))*np.minimum(1,t/.5)+.0016*lp(rng.standard_normal(n),3,1)*40;p=np.cumsum(f*d*vb)/FS+rng.uniform();sz=rng.uniform(.94,1.12);F=[(430*sz,90,1.),(900*sz,130,.42),(2600*sz,240,.10),(3400*sz,300,.05)]
        for h in range(1,26):
            fh=f*h
            if fh>7000:break
            g=sum(a/(1+((fh-c)/w)**2) for c,w,a in F)+.012/h;y+=np.sin(2*np.pi*p*h+rng.uniform(0,6))*g/h**.25
    y+=.05*y.std()*bp(rng.standard_normal(n),900,5200)*3;y*=np.minimum(1,t/.30)**1.3;s,e,X=int(.75*FS),int((.75+1.7)*FS),int(.45*FS);z=y[:e+int(.1*FS)].copy();r=np.linspace(0,1,X);z[e-X:e]=y[e-X:e]*np.sqrt(1-r)+y[s-X:s]*np.sqrt(r);z[e:e+int(.1*FS)]=z[s:s+int(.1*FS)];add('cho',midi,z,s/FS,e/FS)
if not ONLY or 'lum-notes' in ONLY:
    P='Percussion/';S='Strings/';W='Woodwinds/'
    shots('glk',[P+f'Glock/glock_medium_{n}.wav' for n in('G4','C5','G5','C6')],1.5,.5)
    shots('hrp',[S+f'Harp/KSHarp_{n}_mf.wav' for n in('D2','A2','E3','B3','F4','C5','G5')],1.7,.5)
    sustain('vln',[S+f'Violin Section/susVib/VlnEns_susVib_{n}_v1.wav' for n in('D3','A3','E4','B4')])
    sustain('vcl',[S+f'Cello Section/susvib/susvib_{n}_v1_1.wav' for n in('C1','G1','D2','A2','E3')])
    shots('pzv',[S+f'Violin Section/Pizz/VlnEns_Pizz_{n}_v2_rr1.wav' for n in('A2','D3','A3','E4','B4')],.7,.25)
    shots('pzb',[S+f'Solo Contrabass/Pizz/BKCtbss_Pizz_{n}_v1_rr1.wav' for n in('E1','A1','E2')],1.0,.35)
    sustain('flt',[W+f'Flute/susvib/LDFlute_susvib_{n}_v1_1.wav' for n in('E3','C4','A4','E5')],.5,1.2)
    sustain('clr',[W+f'Clarinet/susLong/DCClar_susLong_{n}_v2_rr1_sum.wav' for n in('F2','D3','A#3','F4')],.4,.9,.2)
    shots('bsn',[W+f'Bassoon/stac/PSBassoon_{n}_v2_rr1.wav' for n in('F1','C2','G2','E3')],.45,.10)
    sustain('hrn',[f'Brass/F Horn/sus/MOHorn_sus_{n}_v2_1.wav' for n in('D2','A2','C3')],.5,1.3)
    shots('tbn',[f'Brass/Tenor Trombone/stac/tenortbn_stac_{n}_v3_rr1.wav' for n in('F1','A#1','F2','D3')],.55,.15)
    sustain('trm',[S+f'Violin Section/Trem/VlnEns_Trem_{n}_v2.wav' for n in('D3','A3','E4')],.4,1.3)
    shots('spc',[S+f'Cello Section/spic/spic_{n}_v2_RR1.wav' for n in('C1','G1','D2','A2','E3')],.42,.12,None,(36,43,50,57,64))
    shots('tim',[P+f'Timpani/Timpani{n}_Hit_v3_rr1_Sum.wav' for n in(2,4)],1.5,.6,None,(35,47))
    shots('tub',[P+f'TB_hit_{n}.wav' for n in('C4_v4_rr1','G4_v4_rr1')],2.6,.9,None,(72,79))
    for k,p,s,r in(('bdr','BDrumNewhit_v5_rr1_Sum.wav',.9,.4),('cym','cymbal-crash1_mf_rr1.wav',2.3,1.4),('swl','susCymb1-cresc-Median_v1.wav',2.9,.25),('gng','gongHit_mf.wav',3.2,1.6),('tri','Triangle3-Hit_v1_rr1_Sum.wav',.9,.5),('snr','Snare2-HitSN_v5_rr1_Sum.wav',.30,.12)):
        x=onset(rd(f'{VS}/Percussion/{p}'));add(k,60,fade(x[:int(s*FS)],.001,r))
    for m in(48,55,60,67,72):choir(m)
    T=[];y=click();at=sum(map(len,y))
    for inst,k,x,ls,le in SPR:T.append([inst,k,round(at/FS,4),round(len(x)/FS,3),round(ls,4),round(le,4)]);y+=[x,np.zeros(int(.07*FS))];at+=len(x)+int(.07*FS)
    y=np.concatenate(y);mp3('lum-notes',y,'48k',32000);D={}
    for i,k,a,l,ls,le in T:D.setdefault(i,[]).append([k,a,l]+([ls,le] if le else []))
    open('/tmp/snd/mnt.json','w').write(json.dumps(D,separators=(',',':')));print(json.dumps(D,separators=(',',':')))
# ---- somebody's voice, cut into syllables: vowels of the yodeller (a real voice), each brought to 220 Hz, with a soft start
if not ONLY or 'lum-voice' in ONLY:
    Y=[];
    for f in('yodel-1','yodel-2','yodel-3'):
        x=rd(f'{SND}/{f}.mp3');n=int(.16*FS);i=int(.05*FS)
        while i+n<len(x):
            s=x[i:i+n];r=np.sqrt((s*s).mean())
            if r>.05:
                p=f0of(np.concatenate([np.zeros(int(.12*FS)),s,np.zeros(FS)]),90,900);c=np.abs(np.fft.rfft(s*np.hanning(n)));fr=np.fft.rfftfreq(n,1/FS);cen=(c*fr).sum()/c.sum();a,b=s[:n//2],s[n//2:];st=min(np.sqrt((a*a).mean()),np.sqrt((b*b).mean()))/r;Y.append((st,p,cen,s))
            i+=int(.05*FS)
    Y=[q for q in Y if q[0]>.8 and 120<q[1]<800];Y.sort(key=lambda q:q[2]);pick=[Y[int(k*(len(Y)-1)/9)] for k in range(10)];out=click()
    for st,p,cen,s in pick:
        k=220/p;z=resample(s,int(len(s)/k)) if .3<k<3 else s;z=z[:int(.17*FS)];
        if len(z)<int(.17*FS):z=np.pad(z,(0,int(.17*FS)-len(z)))
        z=fade(z,.018,.05);out+=[z/np.abs(z).max()*.85,np.zeros(int(.03*FS))]
    print('syllables',[(round(q[1]),round(q[2])) for q in pick]);mp3('lum-voice',np.concatenate(out),'56k',32000)
# ---- noises
x=esc('3-170383-A-38',4.05,4.95);save('lum-cuckoo',fade(hp(x,250),.01,.15),.8)
save('lum-tick',fade(hp(esc('1-35687-A-38',0,2.0),120),.01,.05),.7,'40k')
save('lum-rooster',fade(hp(esc('3-149189-A-1',1.8,3.95),200),.08,.25),.75)
save('lum-hiss',fade(hp(esc('3-146972-A-5',.05,.85),200),.01,.15),.8)
save('lum-creak',fade(hp(esc('3-103401-A-33',2.0,2.75),90),.02,.10),.8)
save('lum-wind',loop(lp(level(hp(esc('3-117504-A-16'),60),.3,.3),2600,2),1.0),.6,'32k',22050)
g=esc('2-122763-A-29',.0,.9);n=int(3.4*FS);z=np.zeros(n+FS)
for i in range(30):
    k=rng.uniform(.55,1.5);s=pitch(esc('3-166326-A-15',.45,.75) if i%3 else g[int(.12*FS):int(.5*FS)],k);s=fade(s/np.abs(s).max(),.004,.08);j=rng.integers(0,n);z[j:j+len(s)]+=s*rng.uniform(.2,1)
save('lum-gurgle',loop(lp(z[:n],1800,2),.4),.7,'40k',24000)
save('lum-frog',fade(hp(esc('5-187201-B-4',2.98,3.42),150),.01,.08),.8,'40k')
save('lum-gulp',fade(esc('1-87565-A-29',1.15,1.75),.01,.08),.8)
save('lum-snore',fade(lp(esc('4-183882-A-28',.1,2.2),3000),.1,.3),.7,'40k',24000)
save('lum-glass',fade(esc('3-203377-A-39',0,.9),.001,.3),.8)
# a match struck, and fire catching
n=int(.55*FS);t=np.arange(n)/FS;st=hp(rng.standard_normal(n),1800)*np.minimum(1,t/.02)*np.exp(-t*7)*(1+.6*np.sign(np.sin(2*np.pi*(90-60*t)*t)));fl=hp(esc('4-182368-A-12',0,1.6),300);fl=fl/np.abs(fl).max();m=np.zeros(int(1.6*FS));m[:n]+=st*.35;u=np.arange(len(m)-int(.12*FS))/FS;wh=bp(rng.standard_normal(len(u)),140,1400)*np.minimum(1,u/.05)*np.exp(-u*3.6);m[int(.12*FS):]+=wh*.55+fl[:len(u)]*.5*np.exp(-u*1.2)
save('lum-strike',fade(m,.001,.4),.85)
n=int(2.4*FS);u=np.arange(n)/FS;fl=hp(esc('5-186924-A-12',0,2.4),120);fl=level(fl/np.abs(fl).max(),.1,.4);wh=lp(rng.standard_normal(n),700,2)*np.minimum(1,u/.10)*np.exp(-u*1.9);y=wh/wh.std()*.22+fl/np.abs(fl).max()*.6*np.minimum(1,u/.4)*np.exp(-u*.9);save('lum-ignite',fade(verb(y,.9,.25)[:int(2.9*FS)],.001,.6),.9)
# a glockenspiel run up, for wishes and good news
g=onset(rd(sorted(glob.glob(f'{VS}/Miscellania Raw/Misc 2/glock_glisses/glock_fx_up_pentatonic_med_01.wav'))[0]));save('lum-gliss',fade(g[:int(1.9*FS)],.001,.6),.7)
g=onset(rd(sorted(glob.glob(f'{VS}/Miscellania Raw/Misc 2/glock_glisses/glock_fx_down_pentatonic_med_01.wav'))[0]));save('lum-glissd',fade(g[:int(1.9*FS)],.001,.6),.7)
