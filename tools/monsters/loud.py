"""How loud every sound is on its way to the speakers: python3 tools/monsters/loud.py   (from the repo root; a few minutes)
LUFS (momentary, loudest) of each file in sounds/ + the gain it is played with in src/js (sample() makes it 1.5 times louder): the loudest 40, the middle of all calls, and the monsters' voices from PV.K (13h1c)."""
import re,glob,math,os,subprocess
from concurrent.futures import ThreadPoolExecutor
def lufs(p):
    r=subprocess.run(['ffmpeg','-hide_banner','-i',p,'-af','apad=pad_dur=1,ebur128','-f','null','-'],capture_output=True,text=True).stderr
    return os.path.basename(p)[:-4],max([float(a) for a in re.findall(r'M:\s*(-?[\d.]+)',r)] or [-99])
with ThreadPoolExecutor(3) as e:L=dict(e.map(lufs,glob.glob('sounds/*.mp3')))
db=lambda n,g:L[n]+20*math.log10(1.5*g);R={};src=''.join(open(f).read() for f in glob.glob('src/js/*.js'))
for m in re.finditer(r"(?:sample|snd)\('([\w-]+)',\{[^{}]*?\bg:([\d.]+)(?![\d.]*[*+-])",src):
    if m[1] in L and float(m[2])>0:R.setdefault(m[1],[]).append(db(m[1],float(m[2])))
for a,n in sorted(((max(x),n) for n,x in R.items()),reverse=True)[:40]:print('%-24s %6.1f'%(n,a))
al=sorted(x for y in R.values() for x in y);print('all calls: middle %.1f, loudest tenth over %.1f'%(al[len(al)//2],al[int(len(al)*.9)]))
for k,g in re.findall(r"(\w+):\[([\d.]+),",src[src.index('K:{roar'):][:700]):
    q=[db(n,float(g)) for n in L if re.fullmatch('pm-'+k+r'\d',n)]
    if q:print('voice %-9s %6.1f'%(k,sum(q)/len(q)))
