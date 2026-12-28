"""first.py PORT PART ... : the first time of everything, on a fresh page each part (first.js; test browser of tools/items/serve.py): ui (menus and screens), gun (weapons, War Zone), maze (monsters), biz (restaurant, hotel), water (a lake from inside)"""
import os,sys,urllib.request
H=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));P=sys.argv[1]
def post(k,b):
    try:return urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}/{k}',data=b.encode(),method='POST'),timeout=900).read().decode()
    except Exception as e:return 'EXC '+str(e)
rd=lambda f:open(os.path.join(H,f)).read()
K=lambda n,k:[(n,f'()=>FIRST.key("{k}")'),(n+' shut',f'()=>FIRST.key("{k}")')]
E={'ui':['H',*K('inventory','KeyI'),*K('crafting','KeyE'),*K('diary','KeyJ'),*K('skill tree','KeyK'),*K('big map','KeyM'),*K('friends','KeyF'),*K('build mode','KeyB'),('class screen','()=>{CLAS.go=null;return CLAS.ask("sparta")}'),*K('menu','Escape')],
 'gun':['W',('all weapons','()=>WGUNS()'),('a rifle in his hands','()=>WPIC?.name&&(WZG.sel="grifle",0)'),('a squad','()=>{WSQ(["rifle","sniper","heavy","medic"],12);}'),('shoot','()=>WFIRE("grifle",.6)'),('grenade','()=>{try{WZ.boom?.(WP(fp.p,0,8,.5));}catch(e){return e.message}}'),('beasts','()=>{for(const k of Object.keys(SPX||{}).slice(0,1));}')],
 'maze':['M',('monsters hunt','()=>BUSY.foes()'),('one is hit','()=>{const E=MZ.mons.find(e=>e.mode==="chase");return E?purpleVoice("hurt",E):0;}'),('attack','()=>{for(const E of MZ.mons)if(E.mode==="chase"){E.p.copy(WP(fp.p,1,2).normalize());E.mode="attack";break;}}')],
 'biz':['H',('hotel','()=>{BHOUSE("hotel",{n:4,nice:1});BSTAFF("hotel",{reception:1,maid:1});}'),('first guests','()=>{BRUN(40);}'),('later','()=>{BRUN(100);}')],
 'water':['L',('into the lake','()=>{fp.swim=true;}')]}
for part in sys.argv[2:]:
    post('reload','480,270');L=E[part][:];k=L.pop(0)
    F=['tools/worlds/go.js']
    if k=='H':F+=['tools/items/lot.js','tools/items/sun.js','tools/items/bench.js','tools/biz/biz.js']
    if k=='W':F+=['tools/headless/pt.js','tools/worlds/sparta/war.js']
    F+=['tools/perf/busy.js','tools/perf/first.js']
    for f in F:post('eval',rd(f))
    print('==',part,post('eval',{'H':'BENCH.house();fp.tp=false;1','W':'WGO()','M':'GOTO("maze")','L':'GOTO("home")'}[k])[:200],flush=True)
    post('eval','FIRST("",null,70)');print(post('eval','FIRST("nothing",null,30)'),flush=True)
    for n,f in L:print(post('eval',f'FIRST("{n}",{f},16)')[:900],flush=True)
    print(post('errs','')[:600],flush=True)
