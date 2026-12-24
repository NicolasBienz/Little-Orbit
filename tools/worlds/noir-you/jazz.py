#!/usr/bin/env python3
# jazz.py [song,song]   renders the musician's tunes (13s9) offline through the game's own mNote: loudness of everything, of the band alone and of the melody alone, for band level 0 and 4 (test browser running)
import sys,urllib.request,base64,numpy as np,os
def ev(js):return urllib.request.urlopen(urllib.request.Request('http://localhost:%s/eval'%os.environ.get('UP_PORT','8771'),data=js.encode()),timeout=250).read().decode()
print(ev("""(async()=>{const A=audio();for(const n of ['lum-notes',...INST.pno.s.map(q=>q[0])])if(!SMP.buf[n])SMP.buf[n]=await A.decodeAudioData((await ASSET.load('snd/'+n)).slice(0));
window.JZ=async(id,lv,part,lead)=>{const S=INRJ.parse(id),sp=60/S.bpm,L=Math.min(26,S.len*sp),C=new OfflineAudioContext(1,Math.ceil(L*32000),32000),s=[actx,musGain];actx=C;musGain=C.createGain();musGain.connect(C.destination);const g=C.createGain(),q=C.createDynamicsCompressor();q.threshold.value=-14;q.ratio.value=4;g.gain.value=1.35;g.connect(q);q.connect(musGain);
if(part!=='mel')for(const e of INRJ.band(id,lv))if(e[0]*sp<L)mNote(e[1],e[2],{t:e[0]*sp+.05,d:e[3]*sp,v:e[4]*1.2,to:g});if(part!=='band')for(const n of S.N)if(n.t*sp<L)mNote(lead,n.m,{t:n.t*sp+.05,d:n.d*sp*.9,v:INRJ.LV[lead],to:g});
const b=await C.startRendering();[actx,musGain]=s;const x=b.getChannelData(0),o=new Int16Array(x.length);let pk=0;for(let i=0;i<x.length;i++){pk=Math.max(pk,Math.abs(x[i]));o[i]=Math.max(-32767,Math.min(32767,x[i]*16383));}const u=new Uint8Array(o.buffer);let r='';for(let i=0;i<u.length;i+=32768)r+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return pk.toFixed(2)+'|'+btoa(r);};return 'ready';})()"""))
def db(x):
    f=np.fft.rfft(x*1.0);w=np.fft.rfftfreq(len(x),1/32000.);a=(12194**2*w**4)/((w**2+20.6**2)*np.sqrt((w**2+107.7**2)*(w**2+737.9**2))*(w**2+12194**2)+1e-9)*1.2589
    y=np.fft.irfft(f*a,len(x));return 10*np.log10(np.mean(y**2)+1e-12)
for id in (sys.argv[1] if len(sys.argv)>1 else 'rain,slim').split(','):
    for lv,lead in ((0,'pno'),(4,'pno'),(4,'clr'),(4,'trm'),(4,'vln')):
        row=[]
        for part in ('all','band','mel'):
            pk,b=ev("JZ('%s',%d,'%s','%s')"%(id,lv,part,lead)).strip().strip('"').split('|',1);x=np.frombuffer(base64.b64decode(b),np.int16)/16383.;row.append('%s %.1f dB(A) pk %s'%(part,db(x),pk))
        print(id,'band',lv,lead,' · '.join(row))
