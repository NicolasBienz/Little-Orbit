"""Loudness of every stroke and hit in dB(A): python3 tools/weapons/loud.py calls.json
calls.json = {"ksword c0 hit": [[sample, gain, rate, at, dur, t], ...]}, what WPN.snd was called with (tools/weapons/loud.js writes it).
The loudest 125 ms of all its sounds together. In the game steps, tools and birds lie between -31 and -45, the menu music at -17."""
import json,sys,subprocess,functools,numpy as np
SR=32000
@functools.lru_cache(None)
def load(n):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'sounds/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True)
    return np.frombuffer(r.stdout,np.float32)
def aw(x):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR)**2+1e-9
    A=12194**2*f**2/((f+20.6**2)*np.sqrt((f+107.7**2)*(f+737.9**2))*(f+12194**2))*10**.1
    return np.fft.irfft(X*A,len(x))
def level(L):
    if not L:return -99
    t0=min(c[5] for c in L);y=np.zeros(SR*4)
    for n,g,r,at,dur,t in L:
        s=load(n)
        if not len(s):print('?',n);continue
        m=int(len(s)/r);z=np.interp(np.arange(m)*r,np.arange(len(s)),s)*g
        if dur:z=z[:int(dur*SR)]
        i=int((t-t0+at)*SR);z=z[:max(0,len(y)-i)];y[i:i+len(z)]+=z
    p=aw(y)**2;w=SR//8;c=np.cumsum(np.r_[0,p]);return 10*np.log10((c[w:]-c[:-w]).max()/w+1e-10)
if __name__=='__main__':
    s=open(sys.argv[1]).read().strip();d=json.loads(s[s.index('{'):s.rindex('}')+1]);k={}
    for q,L in d.items():
        i,kd,m=q.split();k.setdefault(i,{})[kd+' '+m]=level(L)
    C=['c0 miss','c0 hit','heavy miss','heavy hit'];print(' '*11,*[c.rjust(11) for c in C])
    for i,v in k.items():print(i.ljust(11),*[f'{v[c]:11.1f}' for c in C])
