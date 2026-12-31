"""cost.py PORT [top N]: what the others cost a frame (work of the page's own thread, ms; other programs don't count): nobody plays together, somebody does but nobody is near, 7 others in view who stand, walk, chop.
The test browser on PORT (tools/items/serve.py) is loaded again. Only one page may be open in it."""
import json,os,sys,urllib.request
H=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));A=sys.argv[1:];P=A.pop(0);TOP=int(A[1]) if A[:1]==['top'] else 0
src=open(os.path.join(H,'tools/perf/busy.py')).read().split('for p in A:\n    post(')[0].split('\n');k=[i for i,l in enumerate(src) if l.startswith('def post')][0]
exec('\n'.join(src[k:]))
print(post('reload','640,360'))
for f in['tools/headless/vclock.js','tools/headless/plock.js','tools/headless/pt.js','tools/worlds/go.js','tools/items/lot.js','tools/items/sun.js','tools/items/bench.js','tools/friends/mirror.js','tools/perf/busy.js','tools/friends/crowd.js']:ev(rd(f))
ev('document.body.classList.remove("title");fp.tp=true;state.dayless=1;DONE();TPME(L_(3,5).clone().normalize(),{at:L_(3,9,1)});profile.res.axe=1;profile.hot[0]="axe";profile.hotSel=0;renderHot();COP.on(false);COP.out=null;STEP(30,.05);1')
def run(n,label):
    print(label.ljust(34),cost(200,4),ev('BUSY.d()'))
    if TOP:print('   ',prof(TOP))
run(0,'nobody plays together')
ev('CROWD.on(0);STEP(20,.05);1');run(0,'one is there, nobody seen')
print(ev('CROWD.on(7);STEP(90,.05);CROWD.see()'));run(7,'7 stand in front of him')
ev('window.__go=setInterval;keys.add("KeyW");1');print('walking'.ljust(34),cost(200,3,'w'));ev('keys.delete("KeyW");STEP(20,.05);1')
ev('window.S0=STEP;let k=0;window.STEP=(a,b)=>{if(!AXE.chop&&k++%8===0&&typeof axeSwing==="function")axeSwing();S0(a,b);};1');ev('TPME(L_(3,5).clone().normalize(),{at:L_(3,9,1)});STEP(40,.05);1')
ev('TPME(L_(3,5).clone().normalize(),{at:L_(3,1,1)});STEP(30,.05);1');print(ev('CROWD.see()'));run(7,'7 behind him')
e=[l for l in post('errs','').split('\n') if '404' not in l and l!='none'];print('errors',e[:4])
