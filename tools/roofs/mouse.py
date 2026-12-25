# the roof's panel by a real mouse, the walk by real keys: python3 tools/roofs/mouse.py PORT OUT.jpg   (page reloaded with DEV=0, lot.js and set.js loaded)
import json,urllib.request,sys,time
P,OUT=sys.argv[1],sys.argv[2]
def do(*st,path='do'):
    return urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}/{path}',json.dumps(list(st)).encode()),timeout=200).read().decode()
def js(c):return do(['js',c])
Q="window.RQ=(gi,gj,h)=>{const p=lp(LF.get('tst'),gi,gj,h).project(camera);return[(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight];};renderer.__r=renderer.__r||renderer.render;1"
print(js(Q))
print(js("closePop();RCLR();RHOUSE([[3,3,7,7]],{shape:'gable',ht:2.4});if(fp)exitFP();const F_=LF.get('tst');cam.f.copy(lp(F_,5,5,0)).normalize();cam.t.copy(F_.ez).negate();cam.dist=16;cam.pitch=.7;setLvl(1,true);CUZ.on=false;const rr=renderer.render;renderer.render=()=>{};for(let i=0;i<90;i++)STEP(1,.05);renderer.render=rr;STEP(2,.03);[fp==null,tool,innerWidth,innerHeight]+''"))
# the camera's glide out of walking runs on real time, and a panel closes when the camera moves
time.sleep(2.5);do(['js','STEP(3,.03)'])
b=json.loads(js("JSON.stringify((r=>[r.x+r.width/2,r.y+r.height/2])($('bCust').getBoundingClientRect()))"));do(['click',*b])
x,y=json.loads(js("JSON.stringify(RQ(5,4,3.9))"));do(['click',x,y],['js','STEP(2,.03)'])
print(js("JSON.stringify([CUZ.on,popSel,$('pop').hidden,$('popT').textContent,[...document.querySelectorAll('#rfWal button')].map(b=>b.title||b.textContent)])"))
c=js("(()=>{const b=[...document.querySelectorAll('#rfWal button')].find(b=>b.title==='Whitewashed shiplap')||document.querySelectorAll('#rfWal button')[2];b.scrollIntoView({block:'nearest'});const r=b.getBoundingClientRect();return JSON.stringify([r.x+r.width/2,r.y+r.height/2]);})()");do(['click',*json.loads(c)])
print(js("JSON.stringify([Object.values(state.items).find(r=>r.type==='roof').wl,document.querySelector('#rfWal .on').title])"))
do(['key','Control+z'],['js','STEP(2,.03)']);print('undo',js("JSON.stringify([Object.values(state.items).find(r=>r.type==='roof').wl,document.querySelector('#rfWal .on')?.textContent])"))
do(['key','Control+y'],['js','STEP(2,.03)']);print('redo',js("Object.values(state.items).find(r=>r.type==='roof').wl"))
time.sleep(3);do(['js','STEP(2,.03)'])
open(OUT,'wb').write(urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}/shot',b''),timeout=100).read())
# walking: from the attic toward the gable, from outside at the same height on the hoverboard's height, up from the room
W="""(()=>{const r=renderer.render;renderer.render=()=>{};const F=LF.get('tst');for(let i=3;i<7;i++)for(let j=3;j<7;j++)state.floors[fk('tst',i,j,1)]={lot:'tst',i,j,l:1,style:'planks'};rebuild();commit();window.WK_=(a,b,h,ta,tb)=>{const p=lp(F,a,b,h);if(!fp)enterFP(p.clone(),lp(F,ta,tb,h));fp.p.copy(p).normalize();fp.y=p.length()-R;fp.vy=0;const f=lp(F,ta,tb,h).sub(p);fp.f.copy(f).addScaledVector(fp.p,-f.dot(fp.p)).normalize();};window.WH_=()=>{const q=lotAt(F,fp.p,fp.y);return[(q.X/T+5).toFixed(2),(q.Z/T+5).toFixed(2),q.H.toFixed(2)].join();};window.WR_=n=>{const r=renderer.render;renderer.render=()=>{};for(let i=0;i<n;i++)STEP(1,.03);renderer.render=r;return WH_();};renderer.render=r;return 1;})()"""
print(js(W))
for name,a in [('attic to the gable','5,5,3.1,5,0'),('attic to the eave','5,5,3.1,0,5'),('room under the roof','5,5,.1,5,0')]:
    print(name,js(f'WK_({a});STEP(1,.03);1'));do(['hold','w']);print('   walks to',js('WR_(90)'));do(['hold',' '],['js','STEP(2,.03)'],['let',' ']);print('   jumps, ends at',js('WR_(40)'));do(['let','w'])
