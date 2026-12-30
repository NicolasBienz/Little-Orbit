"""The zoo's own voices (13zx-biz-zoo-2live: cues zoTrump, zoSheep, zoGoat) out of real recordings, all CC0:   python3 tools/biz/zoo_voices.py <folder with the sources>
  zo-trump   an elephant, as a cartoon band of the thirties played it: a trumpet's long note of the VSCO 2 Community Edition (https://github.com/sgossner/VSCO-2-CE, CC0): bent up and down, with a flutter of the lips and a second one a little beside it
  zo-sheep   a sheep: ESC-50 clip 1-121951-A (https://github.com/karolpiczak/ESC-50, its LICENSE says CC0: sheep pasture.wav by odilonmarcenaro on freesound.org), the hiss of the meadow taken out
Sources: trumpet.wav = Brass/Trumpet/straightM-sus/Sum_SHTrumpet_straightM-sus_D4_v3_rr1.wav, 1-121951-A-8.wav. Writes sounds/zo-*.mp3 (mono, 64 kbps)."""
import sys,os,subprocess,tempfile,wave,numpy as np
src=sys.argv[1];OUT=os.path.join(os.path.dirname(__file__),'..','..','sounds')
def rd(f):
    t=tempfile.mktemp('.wav');subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-ac','1','-ar','44100','-c:a','pcm_s16le',t],check=True);w=wave.open(t);x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float)/32768;os.remove(t);return x
def wr(x,n,peak=.8,flt=None):
    x=x/np.abs(x).max()*peak;t=tempfile.mktemp('.wav');w=wave.open(t,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(44100);w.writeframes((x*32767).astype(np.int16).tobytes());w.close()
    o=os.path.join(OUT,n+'.mp3');subprocess.run(['ffmpeg','-v','error','-y','-i',t]+(['-af',flt] if flt else [])+['-ac','1','-b:a','64k',o],check=True);os.remove(t);print(n,'%.2f s'%(len(x)/44100),os.path.getsize(o),'bytes')
S=44100
def trump():
    x=rd(os.path.join(src,'trumpet.wav'));e=np.abs(x);a=np.flatnonzero(e>e.max()*.25)[0];x=x[a+int(.05*S):];T=1.25;n=int(T*S);t=np.arange(n)/S
    def voice(k,ph):
        # speed: a quick scoop up, held with a shiver, down at the end
        r=k*np.interp(t,[0,.10,.28,.62,.95,T],[.50,.70,.86,.90,.76,.48])*(1+.022*np.sin(2*np.pi*23*t+ph)+.012*np.sin(2*np.pi*7.3*t))
        p=np.cumsum(r);p=p%(len(x)-2) if p[-1]>len(x)-2 else p;i=p.astype(int);f=p-i;return x[i]*(1-f)+x[i+1]*f
    y=voice(1.0,0)+.55*voice(1.017,2)+.30*voice(1.5,1);y*=1+.38*np.sin(2*np.pi*27*t)+.12*np.sin(2*np.pi*54*t+1);y=np.tanh(y/np.abs(y).max()*2.6)
    y*=np.interp(t,[0,.03,.12,.75,1.05,T],[0,.55,1,.95,.45,0]);wr(y,'zo-trump',.8,'highpass=f=160,lowpass=f=2600,lowpass=f=4200')
def sheep():
    f=os.path.join(src,'1-121951-A-8.wav');t=tempfile.mktemp('.wav');subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af','highpass=f=140,afftdn=nr=18:nf=-38:tn=1',t],check=True);x=rd(t);os.remove(t);x=x[int(.99*S):int(1.72*S)];n=len(x);w=np.ones(n);a=int(.02*S);b=int(.10*S);w[:a]=np.linspace(0,1,a);w[-b:]=np.linspace(1,0,b);wr(x*w,'zo-sheep',.8,'lowpass=f=3200')
trump();sheep()
