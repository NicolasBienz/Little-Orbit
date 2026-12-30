"""Take finished sounds out of the free packs into the game: python3 tools/sfx/add.py <packs folder> name [name …]     (from the repo root)
<packs folder> holds, as cloned from GitHub (all CC0, read their LICENSE):  git clone --depth 1 https://github.com/<repo> <folder>
  wyzowl                               wyzowl/sfx-kit                                names as they are: click-button-medium
  kenney-interface-sounds              Calinou/kenney-interface-sounds               kn-click_001
  kenney-music-jingles-for-godot       Boyquotes/kenney-music-jingles-for-godot      kn-jingles_pizzi_10
  kenney-rpg-audio-for-godot           Boyquotes/kenney-rpg-audio-for-godot          kn-chop
  kenney-impact-sounds-for-godot       Boyquotes/kenney-impact-sounds-for-godot      kn-impact_wood_light_000
Writes sounds/<name>.mp3 (64 kbps, mono, _ becomes -), cuts silence off the end, and brings Kenney's (all as loud as they can be) to the kit's loudness. --list [text] shows what there is. Which cue plays what: CUE in src/js/10c-cues.js.
--check: every file CUE names is there, and every cue somebody calls has an entry."""
import sys,os,re,glob,json,subprocess,tempfile
def packs(src):
    D={}
    for s in json.load(open(os.path.join(src,'wyzowl','sounds.json')))['sounds']:D[s['id']]=(glob.glob(os.path.join(src,'wyzowl','**',s['id']+'.wav'),recursive=True)[0],'%.2fs  %s'%(s['duration'],s['description']))
    for f in glob.glob(os.path.join(src,'kenney-*','**','*'),recursive=True):
        n,e=os.path.splitext(os.path.basename(f))
        if e in('.wav','.ogg'):D['kn-'+n.replace(' ','_')]=(f,f.split(os.sep+'kenney-')[1].split(os.sep)[0])
    return D
def lufs(p):
    r=subprocess.run(['ffmpeg','-hide_banner','-i',p,'-af','apad=pad_dur=1,ebur128','-f','null','-'],capture_output=True,text=True).stderr
    return max([float(a) for a in re.findall(r'M:\s*(-?[\d.]+)',r)] or [-99])
def add(f,name,out='sounds'):
    import numpy as np,soundfile as sf
    x,s=sf.read(f);x=x if x.ndim==1 else x.mean(1);pk=np.abs(x).max();a=np.flatnonzero(np.abs(x)>pk*.004);x=x[max(0,a[0]-int(.001*s)):min(len(x),a[-1]+int(.01*s))].copy();m=min(len(x)//3,int(.006*s));x[-m:]*=np.linspace(1,0,m)
    t=tempfile.mktemp('.wav');sf.write(t,x,s)
    if name.startswith('kn-'):
        g=10**((-24-lufs(t))/20);x*=min(g,.85/np.abs(x).max());sf.write(t,x,s)
    o=os.path.join(out,name.replace('_','-')+'.mp3');subprocess.run(['ffmpeg','-v','error','-y','-i',t,'-ac','1','-b:a','64k',o],check=True);os.remove(t);print('%-34s %.2f s %6d bytes'%(os.path.basename(o),len(x)/s,os.path.getsize(o)))
def check():
    src={os.path.basename(f):open(f,encoding='utf8').read() for f in sorted(glob.glob('src/js/*.js'))};have={os.path.basename(f)[:-4] for f in glob.glob('sounds/*.mp3')};bad=0;C={}
    for f,t in src.items():
        for m in re.finditer(r"/\*cues\*/(.*?)/\*end\*/",t,re.S):
            for k,v in re.findall(r"^\s*'?([\w-]+)'?:'([^']*)'",m[1],re.M):
                if k in C:print('twice:',k);bad+=1
                C[k]=v
                for layer in v.split(' + '):
                    for n in layer.split()[0].split('|'):
                        if n not in have:print('no file:',k,n);bad+=1
    used=set()
    for f,t in src.items():
        for k in re.findall(r"\b(?:cue|sfx)\('([\w-]+)'",t):
            used.add(k)
            if k not in C:print('no such cue:',k,f);bad+=1
    print(len(C),'cues ·',bad,'wrong · never called by name:',' '.join(sorted(set(C)-used)) or 'none')
if __name__=='__main__':
    a=sys.argv[1:]
    if a[0]=='--check':check();sys.exit()
    D=packs(a[0])
    if a[1]=='--list':
        for n,(f,d) in sorted(D.items()):
            if len(a)<3 or a[2] in n+d:print('%-40s %s'%(n,d))
        sys.exit()
    for n in a[1:]:
        if n not in D:print('NO SUCH SOUND',n);continue
        add(D[n][0],n)
