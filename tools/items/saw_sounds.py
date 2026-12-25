# The chainsaw's sounds (sounds/cs-*.mp3) from ESC-50 clips of the ESC-10 part, only those whose freesound original is CC0:
#   3-118972 esperri, Chainsaw.wav (rev, saw, off) · 2-68391 Ohrwurm, Chainsaw - Tree cases.WAV (idle) · 4-149294 Vocalphobic, chainsaw_cutting01.wav (cut)
# python3 -I tools/items/saw_sounds.py <folder with the wav files from github.com/karolpiczak/ESC-50/audio> (needs numpy, ffmpeg)
# The three loops hold one seamless round of LOOP seconds from .1 on, and a bit more: SAW.LOOP in 13zy-ptool-chainsaw.js says how long.
import glob,wave,sys,subprocess,os,numpy as np
D=sys.argv[1];OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../sounds');SR=44100
def rd(f):
    w=wave.open(glob.glob(f'{D}/*{f}-*.wav')[0]);return np.frombuffer(w.readframes(-1),np.int16).astype(float)/32768
def cut(f,a,b):return rd(f)[int(a*SR):int(b*SR)].copy()
def loop(f,a,L,x=.25):
    s=cut(f,a,a+L+x);n=int(L*SR);m=len(s)-n;k=np.linspace(0,np.pi/2,m);r=s[:n].copy();r[:m]=s[:m]*np.sin(k)+s[n:n+m]*np.cos(k);return np.concatenate([r,r[:int(.3*SR)]])
def fade(s,a,b):
    n,m=int(a*SR),int(b*SR);s[:n]*=np.linspace(0,1,n);s[-m:]*=np.linspace(1,0,m)**1.5;return s
def out(name,s,db):
    s=s-s.mean();s*=10**(db/20)/np.sqrt((s**2).mean());s=np.tanh(s*1.1)/1.1;p='/tmp/_cs.wav';w=wave.open(p,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(s,-1,1)*32767).astype(np.int16).tobytes());w.close()
    subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-ac','1','-b:a','64k',f'{OUT}/{name}.mp3'],check=True);print(name,round(len(s)/SR,2),os.path.getsize(f'{OUT}/{name}.mp3'))
out('cs-idle',loop('2-68391-B',.6,1.8),-20)
out('cs-saw',loop('3-118972-B',.3,1.2),-15)
out('cs-cut',loop('4-149294-B',.5,2.0),-14)
out('cs-rev',fade(cut('3-118972-A',.30,1.15),.02,.25),-16)
out('cs-off',fade(cut('3-118972-B',2.35,4.5),.02,.9),-20)
# the jetpack (13zy-ptool-jetpack.js): 5-235956 mffm, Airliner Flyby.wav, one and a half times as fast, its hiss brought up
def shelf(s,f,db):
    q=np.fft.rfftfreq(len(s),1/SR);k=1/(1+np.exp(-(np.log2(np.maximum(q,1)/f))*3));return np.fft.irfft(np.fft.rfft(s)*10**(db*k/20),len(s))
def fast(s,r):return np.interp(np.arange(0,len(s)-1,r),np.arange(len(s)),s)
_r=rd;_j=shelf(shelf(fast(_r('5-235956-A').copy(),1.5),220,14),2500,8);rd=lambda f:_j
out('jp-loop',loop('jet',.4,2.0,.4),-15)
