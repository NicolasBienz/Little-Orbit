"""sound-effects/: every sound of the game as an mp3 to listen to, all turned up to the same loudness, and its README.
UP_PORT=8775 python3 tools/sfx/render.py [folder number or name …]     with a test browser open (tools/items/README.md); without a name only the README is written anew
UP_PORT=8775 python3 tools/sfx/render.py 1 2 3 4 5                    the small sounds (catalogue.py reads them from the tables in src/js)"""
import sys,json,subprocess,base64,os,re,glob
H=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(H,'..','..');OUT=os.path.join(ROOT,'sound-effects')
sys.path.insert(0,H);from catalogue import CAT,TITLES
JS=r"""(async()=>{SET.vol=80;audio();smpAll();if(typeof cuesReady==='function')cuesReady();await Promise.all(Object.values(SMP.wait));const out=[];
for(const[c,dur,steps]of LIST){const off=new OfflineAudioContext(2,44100*(dur+.4),44100),sv=[actx,sfxGain,npcGain,foeGain,rckGain,wxGain,musGain],mr=typeof MMU!=='undefined'?MMU.rv:null;actx=off;sfxGain=off.createGain();sfxGain.connect(off.destination);npcGain=foeGain=rckGain=wxGain=musGain=sfxGain;if(typeof MMU!=='undefined')MMU.rv=null;RENG.n=null;RENG.stopT=null;let b;
 try{for(const[t,s]of steps){if(t<=0)eval(s);else off.suspend(t).then(()=>{try{eval(s);}catch(e){console.error('sfx',s,e);}off.resume();});}await new Promise(r=>setTimeout(r,10));/* a tune starts a moment later (10d-cues-fights) */b=await off.startRendering();}
 finally{[actx,sfxGain,npcGain,foeGain,rckGain,wxGain,musGain]=sv;if(typeof MMU!=='undefined')MMU.rv=mr;RENG.n=null;}
 const L=b.getChannelData(0),R=b.getChannelData(1);let pk=0,e=L.length-1;for(let i=0;i<L.length;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));while(e>0&&Math.abs(L[e])<pk*.004&&Math.abs(R[e])<pk*.004)e--;
 const n=Math.min(L.length,e+6600),k=pk>1e-5?.89/pk:1,I=new Int16Array(n*2);for(let i=0;i<n;i++){I[i*2]=Math.max(-1,Math.min(1,L[i]*k))*32767;I[i*2+1]=Math.max(-1,Math.min(1,R[i]*k))*32767;}
 let s='';const u=new Uint8Array(I.buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));out.push(c+' '+pk.toFixed(3)+' '+btoa(s));}
return out.join('\n');})()"""
def render(L):
  i=0
  while i<len(L):
    P=[];t=0
    while i<len(L) and (not P or t+L[i][3]<45):P.append(L[i]);t+=L[i][3];i+=1
    f='/tmp/sfx_%d.js'%os.getpid();open(f,'w').write(JS.replace('LIST',json.dumps([[c[0]+'/'+c[1],c[3],c[4]] for c in P if c[4]])))
    o=subprocess.run(['sh','tools/items/r.sh','file',f],capture_output=True,text=True,cwd=ROOT).stdout;n=0;os.remove(f)
    for l in o.split('\n'):
      m=re.match(r'"?([\w-]+)/([\w-]+) ([\d.]+) ([A-Za-z0-9+/=]+)',l)
      if not m:continue
      os.makedirs(f'{OUT}/{m[1]}',exist_ok=True);n+=1
      subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar','44100','-ac','2','-i','-','-codec:a','libmp3lame','-b:a','96k',f'{OUT}/{m[1]}/{m[2]}.mp3'],input=base64.b64decode(m[4]),check=True)
      if float(m[3])<.01:print('SILENT',m[1],m[2],flush=True)
    if n<len(P):print('MISSING',len(P)-n,o[:300],flush=True)
def readme():
  w={(c[0],c[1]):c for c in CAT};old=open(OUT+'/README.md',encoding='utf8').read() if os.path.exists(OUT+'/README.md') else ''
  was=dict(re.findall(r'\]\((\d+-[\w-]+/[\w-]+\.mp3)\)[^|]*\| (.*?) \|',old))
  T=["# Little Orbit's sound effects\n","Every sound effect in the game, one file each, sorted by where you hear it. On GitHub, open a file and press *View raw* (or the download button) to listen.\n",
     "Each one was recorded straight out of the game, so it's exactly what plays there, except that every file is turned up to the same loudness so you can hear the quiet ones too (in the game some are much softer than others).\n",
     "The recordings themselves are in [`../sounds`](../sounds), with where they come from. To make these files again after the sounds change: `tools/sfx/render.py`.\n"]
  for d in sorted(os.listdir(OUT),key=lambda d:int(d.split('-')[0]) if d[0].isdigit() else 99):
    if not os.path.isdir(OUT+'/'+d):continue
    n=d.split('-')[0];T.append(f"\n## {n} · {TITLES.get(d,d.split('-',1)[1].replace('-',' ').capitalize())}\n");part=None;have={os.path.basename(f)[:-4] for f in glob.glob(f'{OUT}/{d}/*.mp3')}
    L=[c for c in CAT if c[0]==d and c[1] in have]+[(d,k,was.get(f'{d}/{k}.mp3',''),0,None) for k in sorted(have) if (d,k) not in w]
    if not L:continue
    for c in L:
      p=c[5] if len(c)>5 else ''
      if p!=part:T.append((f"\n**{p[:1].upper()+p[1:]}**\n" if p else '')+"\n| File | When it plays |\n|---|---|");part=p
      T.append(f"| [`{c[1]}.mp3`]({d}/{c[1]}.mp3) | {c[2].replace('|','/')} |")
  open(OUT+'/README.md','w',encoding='utf8').write('\n'.join(T)+'\n')
A=sys.argv[1:];render([c for c in CAT if c[4] and (c[0] in A or c[0].split('-')[0] in A)]);readme();print('SFXDONE',flush=True)
