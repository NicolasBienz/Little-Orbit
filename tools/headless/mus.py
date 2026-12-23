#!/usr/bin/env python3
# mus.py id[,id] [solo instrument] : renders a score of Lumbra through the game's own mNote into a wav, prints how loud each instrument is
import sys,urllib.request,base64,numpy as np,soundfile as sf,json
def ev(js,tm=900):return urllib.request.urlopen(urllib.request.Request('http://localhost:8770/page',data=js.encode()),timeout=tm).read().decode()
SETUP="""(async()=>{const T=__t.evalT;await T(`(async()=>{const A=audio();if(!SMP.raw)SMP.raw={};for(const n of ['lum-notes',...INST.pno.s.map(q=>q[0])]){const el=document.getElementById('snd-'+n);const s=atob(el.textContent.trim()),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);SMP.buf[n]=await A.decodeAudioData(u.buffer);}window.OFR=async(id,solo,sec,lay)=>{const U=MSC[id],N=mNotes(id),sp=60/U.bpm,L=Math.min(sec||999,U.len*sp+2.5),C=new OfflineAudioContext(1,Math.ceil(L*32000),32000),s={a:actx,m:musGain,r:MMU.rv};actx=C;musGain=C.createGain();musGain.connect(C.destination);MMU.rv=null;const g=C.createGain();g.gain.value=U.vol||1.4;const cq=C.createDynamicsCompressor();cq.threshold.value=-13;cq.knee.value=8;cq.ratio.value=5;cq.attack.value=.006;cq.release.value=.22;g.connect(cq);cq.connect(musGain);const w=C.createGain();w.gain.value=.5;g.connect(w);w.connect(mRoom());for(const n of N){if(solo&&n[1]!==solo)continue;if(lay!=null&&n[5]>lay)continue;if(n[0]*sp>L)continue;mNote(n[1],n[2],{t:n[0]*sp+.05,d:n[3]*sp,v:n[4],to:g});}const b=await C.startRendering();actx=s.a;musGain=s.m;MMU.rv=s.r;const x=b.getChannelData(0),o=new Int16Array(x.length);let pk=0;for(let i=0;i<x.length;i++){pk=Math.max(pk,Math.abs(x[i]));o[i]=Math.max(-32767,Math.min(32767,x[i]*16383));}const q=new Uint8Array(o.buffer);let r='';for(let i=0;i<q.length;i+=32768)r+=String.fromCharCode.apply(null,q.subarray(i,i+32768));return pk.toFixed(3)+'|'+btoa(r);};return 'ok';})()`);return 'setup';})()"""
if __name__=='__main__':
    import pyloudnorm as pl
    print(ev(SETUP)[:200])
    for id in sys.argv[1].split(','):
        ins=json.loads(ev("__t.evalT(`JSON.stringify([...new Set(mNotes('%s').map(n=>n[1]))])`)"%id))
        solo=[None]+(ins if len(sys.argv)<3 else sys.argv[2].split(','))
        for s in solo:
            r=ev("__t.evalT(`OFR('%s',%s)`)"%(id,'null' if s is None else "'"+s+"'"))
            if '|' not in r:print(id,s,r[:300]);continue
            pk,b=r.split('|',1);x=np.frombuffer(base64.b64decode(b),np.int16)/16383.
            if s is None:sf.write(f'/tmp/snd/mus_{id}.wav',x,32000)
            m=pl.Meter(32000);l=m.integrated_loudness(x) if len(x)>32000 else 0
            print(id,(s or 'ALL').ljust(4),'peak',pk,'LUFS',round(l,1),'len',round(len(x)/32000,1))
