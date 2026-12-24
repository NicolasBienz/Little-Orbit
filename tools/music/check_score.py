"""Does the song hit when the table says so? check_score.py <music-boss.mp3 or .wav> [end]: reads src/js/13k9-boss-score.js, finds each attack in the sound
near every slap (where the level of the band 1.5-9 kHz and of the lows jumps most) and prints how far off they are."""
import sys,re,os,subprocess,numpy as np
from scipy.signal import butter,sosfiltfilt
f=sys.argv[1];key='end' if len(sys.argv)>2 else 's';FS=44100
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(FS),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
js=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/js/13k9-boss-score.js')).read()
T=[(float(a),h,int(k)) for a,h,k in re.findall(r'([\d.]+)([LRB])(\d)',re.search(r"\n "+key+r":'([^']*)'",js)[1])]
def jump(lo,hi,w):      # log level after minus before, every sample
    y=sosfiltfilt(butter(3,[lo,hi],'band',fs=FS,output='sos'),x)**2;c=np.concatenate([[0],np.cumsum(y)]);n=int(w*FS);i=np.arange(n,len(x)-n);o=np.zeros(len(x));o[i]=np.log((c[i+n]-c[i]+1e-6)/(c[i]-c[i-n]+1e-6));return o
J=jump(1200,9000,.004)+.6*jump(300,1200,.007);off=[];mask=[];weak=0
for t,h,k in T:
    a=int((t-.02)*FS);b=min(len(J),int((t+.02)*FS));a=max(a,0);p=a+int(np.argmax(J[a:b]));c=int((t-.005)*FS);c=max(c,0);n=c+int(np.argmax(J[c:int((t+.005)*FS)]));mask.append((round(t,3),h+str(k),round((p/FS-t)*1000,1),round(J[n]/J[p],2),round(float(J[n]),1))) if abs(p/FS-t)>.005 else 0;off.append(p/FS-t);weak+=J[p]<.5
off=np.array(off)*1000;print(len(T),'slaps; off by ms: median %.2f, 95%% within %.2f, worst %.2f; faint attacks %d'%(np.median(off),np.percentile(abs(off),95),abs(off).max(),weak))
print('a sharper attack than his more than 5 ms off (time, hand, ms, his own as a share of it, his own):',mask)
