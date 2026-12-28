"""The voices by numbers: python3 tools/monsters/check.py <folder with the mp3s> [pm-,rm-,atl-]   loudest quarter second (dB), peak (never 1), clicks (a jump far above what is around it), beeps (one pure tone holding most of the sound for a while), middle of the spectrum"""
import sys,glob,os,subprocess,numpy as np
from scipy.signal import butter,sosfiltfilt,stft
FS=32000;P=tuple((sys.argv[2] if len(sys.argv)>2 else 'pm-,rm-').split(','));bad=0
for f in sorted(glob.glob(sys.argv[1]+'/*.mp3')):
    n=os.path.basename(f)[:-4]
    if not n.startswith(P):continue
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(FS),'-f','f32le','-'],capture_output=True).stdout,'<f4').astype(float);pk=np.abs(x).max();w=min(len(x),FS//4);l=10*np.log10(np.convolve(x*x,np.ones(w)/w).max())
    h=sosfiltfilt(butter(4,6000/(FS/2),'high',output='sos'),x);e=np.sqrt(np.convolve(h*h,np.ones(32)/32,'same'));b=np.sqrt(np.convolve(h*h,np.ones(3200)/3200,'same'))+1e-3;c=int(((e/b>5)&(e>.02)).sum()>0) if not n.startswith(('pm-click','pm-step','pm-scrape')) else 0
    F,t,Z=stft(x,FS,nperseg=2048);A=np.abs(Z)**2;i=A.argmax(0);share=np.array([A[max(0,k-2):k+3,j].sum()/(A[:,j].sum()+1e-12) for j,k in enumerate(i)]);lo=A.sum(0)>A.sum(0).max()*.05;tone=np.mean((share>.85)&(F[i]>250)&lo)/max(1e-9,lo.mean());ce=(A.sum(1)*F).sum()/A.sum()
    ends=max(np.abs(x[:16]).max(),np.abs(x[-16:]).max());m=(' PEAK' if pk>=.99 else '')+(' CLICK' if c else '')+(' BEEP' if tone>.25 else '')+(' EDGE' if ends>.06 else '');bad+=bool(m)
    print(f'{n:13s}{len(x)/FS:5.2f} s  {l:6.1f} dB  peak {pk:.2f}  centre {ce:5.0f} Hz  tone {tone:.2f}{m}')
print('bad',bad)
