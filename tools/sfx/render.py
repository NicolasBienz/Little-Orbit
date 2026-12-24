import asyncio,base64,json,os,subprocess,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from catalogue import CAT
from playwright.async_api import async_playwright
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sound-effects')
SETUP=r"""(async()=>{document.body.classList.add('quit');SET.vol=SET.vol||80;audio();smpAll();await Promise.all(Object.values(SMP.wait));
 window.__rend=async(steps,dur)=>{const off=new OfflineAudioContext(2,Math.ceil(44100*dur),44100);const sv={a:actx,g:sfxGain,n:npcGain,f:foeGain,r:rckGain,w:wxGain,m:musGain,v:typeof MMU!=='undefined'?MMU.rv:null};actx=off;sfxGain=off.createGain();sfxGain.connect(off.destination);npcGain=foeGain=rckGain=wxGain=musGain=sfxGain;if(typeof MMU!=='undefined')MMU.rv=null;RENG.n=null;RENG.stopT=null;
   try{for(const[t,c]of steps){if(t<=0)eval(c);else off.suspend(t).then(()=>{try{eval(c);}catch(e){console.error('sfx',c,e);}off.resume();});}
     const b=await off.startRendering();const L=b.getChannelData(0),Rr=b.getChannelData(1),n=b.length;let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(Rr[i]));const k=pk>1e-5?.89/pk:1;
     const buf=new ArrayBuffer(44+n*4),v=new DataView(buf),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};w(0,'RIFF');v.setUint32(4,36+n*4,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,44100,true);v.setUint32(28,44100*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*4,true);
     for(let i=0;i<n;i++){v.setInt16(44+i*4,Math.max(-1,Math.min(1,L[i]*k))*32767,true);v.setInt16(46+i*4,Math.max(-1,Math.min(1,Rr[i]*k))*32767,true);}
     let s='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return [btoa(s),pk];}
   finally{actx=sv.a;sfxGain=sv.g;npcGain=sv.n;foeGain=sv.f;rckGain=sv.r;wxGain=sv.w;musGain=sv.m;if(typeof MMU!=='undefined')MMU.rv=sv.v;RENG.n=null;}};
 window.__tune=()=>{const st=[];let t=.1;for(const[n,b]of AT_TUNE){const d=b*AT_BEAT;if(n!=null)st.push([t,`whistle(${(783.99*Math.pow(2,n/12)).toFixed(2)},${(d*.92).toFixed(3)},.1)`]);t+=d;}return st;};
 return Object.keys(SMP.buf).length;})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=next((x for x in('/opt/pw-browsers/chromium',)if os.path.exists(x)),None),args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and 'icon ' not in m.text and errs.append(m.text[:200]))
    await pg.goto(os.environ.get('SFX_URL','http://localhost:8765')+'/index.html');await pg.wait_for_timeout(3000)
    print('samples decoded',await pg.evaluate("__t.evalT("+json.dumps(SETUP)+")"))
    os.makedirs('/tmp/sfx/wav',exist_ok=True);done=[]
    for folder,name,when,dur,steps in CAT:
      if os.environ.get('SFX_ONLY') and name not in os.environ['SFX_ONLY'].split(','):continue
      if steps is None:steps=await pg.evaluate("__t.evalT('__tune()')")
      r=await pg.evaluate("([s,d])=>__t.evalT('__rend')(s,d)",[steps,dur])
      wav=f'/tmp/sfx/wav/{folder}__{name}.wav';open(wav,'wb').write(base64.b64decode(r[0]))
      os.makedirs(f'{OUT}/{folder}',exist_ok=True);mp3=f'{OUT}/{folder}/{name}.mp3'
      subprocess.run(['ffmpeg','-y','-loglevel','error','-i',wav,'-codec:a','libmp3lame','-b:a','128k',mp3],check=True)
      done.append((folder,name,when,r[1]));print(folder,name,'peak %.3f'%r[1],flush=True)
    json.dump(done,open('/tmp/sfx/done.json','w'));print(errs[:5]);await b.close()
asyncio.run(main())
