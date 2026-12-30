"""Every sound of the table CUE (src/js/10c-cues.js) in numbers, as the game plays it: when it starts, how long it is, its peak and how loud it is (the loudest .4 s, dB).
UP_PORT=8775 python3 tools/sfx/cue.py [name …]    with a test browser open (tools/items/README.md)"""
import subprocess,sys,json,os
JS=r"""(async()=>{SET.vol=80;audio();cuesReady();await Promise.all(Object.values(SMP.wait));const out=[],W=17640;
 for(const k of NAMES||Object.keys(CUE)){const off=new OfflineAudioContext(1,44100*3.2,44100),sv=[actx,sfxGain,npcGain];actx=off;sfxGain=off.createGain();sfxGain.connect(off.destination);npcGain=off.createGain();npcGain.connect(off.destination);delete CUET[k];
  let b;try{cue(k);await new Promise(r=>setTimeout(r,8));/* a tune starts a moment later (10d-cues-fights) */b=await off.startRendering();}finally{[actx,sfxGain,npcGain]=sv;}const d=b.getChannelData(0);let pk=0,on=-1,end=0,m=0,s=0;for(let i=0;i<d.length;i++)pk=Math.max(pk,Math.abs(d[i]));for(let i=0;i<d.length;i++){if(Math.abs(d[i])>pk*.05){if(on<0)on=i;end=i;}s+=d[i]*d[i];if(i>=W)s-=d[i-W]*d[i-W];m=Math.max(m,s);}
  const L=10*Math.log10(m/W+1e-12);out.push(k.padEnd(14)+' starts '+(on/44.1).toFixed(1).padStart(5)+' ms  lasts '+((end-on)/44100).toFixed(2)+' s  peak '+pk.toFixed(2)+(pk>.8?' TOO LOUD':'')+'  '+L.toFixed(1)+' dB'+(pk<.01?' SILENT':''));}
 return out.join('\n');})()"""
f='/tmp/cue_%d.js'%os.getpid();open(f,'w').write(JS.replace('NAMES',json.dumps(sys.argv[1:] or None)));print(subprocess.run(['sh','tools/items/r.sh','file',f],capture_output=True,text=True).stdout);os.remove(f)
