"""How loud every gun is at your ear, in dB(A), loudest eighth of a second (steps, tools and birds: -31 to -45, thunder -22).
   guns.json = the answer of the test browser to JSON.stringify(Object.values(GUN.L).map(d=>({id:d.id,cls:d.cls,rate:d.rate,snd:d.snd})))
   python3 tools/guns/loud.py guns.json"""
import json,subprocess,sys,numpy as np
SR=44100;C={}
def load(n):
    if n not in C:C[n]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'sounds/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
    return C[n]
def aw(x):
    x=np.pad(x,(0,SR//4));X=np.fft.rfft(x);f2=(np.fft.rfftfreq(len(x),1/SR)+1e-9)**2;A=12194**2*f2*f2/((f2+20.6**2)*np.sqrt((f2+107.7**2)*(f2+737.9**2))*(f2+12194**2))*1.259
    y=np.fft.irfft(X*A,len(x));w=int(.125*SR);c=np.cumsum(np.r_[0,y*y]);return 10*np.log10((c[w:]-c[:-w]).max()/w+1e-12)
def mix(L):
    out=np.zeros(SR*8)
    for q in L:
        q=list(q)+[None]*6;n,v,r,d,off,dur=q[:6];r=r or 1;x=load(n)[int((off or 0)*SR):]
        if dur:x=x[:int(dur*SR)]
        m=int(len(x)/r);x=np.interp(np.arange(m)*r,np.arange(len(x)),x)*(1 if v is None else v);i=int((d or 0)*SR);m=min(m,len(out)-i);out[i:i+m]+=x[:m]
    return out
if __name__=='__main__':
    R=[]
    for g in json.load(open(sys.argv[1])):
        one=mix(g['snd'].get('shot') or [['gc-snap',.6,1.2]]);held=np.zeros(len(one)+SR*3)
        for i in range(max(1,int(2*min(g['rate'],25)))):k=int(i*SR/g['rate']);held[k:k+len(one)]+=one[:len(held)-k]
        o={k:aw(mix(v)) for k,v in g['snd'].items() if k!='shot' and v};R.append((g['cls'],aw(one),aw(held),g['id'],o,np.abs(held).max()))
    for c,a,h,i,o,p in sorted(R,key=lambda r:(r[0],r[1])):print(f'{c:9s}{i:10s} shot {a:6.1f} held {h:6.1f} peak {p:4.2f}  '+' '.join(f'{k} {v:.0f}' for k,v in o.items()))
