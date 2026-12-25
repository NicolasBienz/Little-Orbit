"""A run in the Depths left with the page closed and opened again (real pages, the browser's own save):  reopen.py WEBPORT [case]
   cases: closed in the middle of a floor; closed at a hatch with the choice open; a run from an older version (no order of places, no twist, no floor start kept); closed while fainting."""
import sys,json,os
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));R=H+'/../../..';WEB=sys.argv[1]
P=sync_playwright().start();B=P.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);C=B.new_context(viewport={'width':640,'height':360})
C.add_init_script("if(location.protocol==='http:'&&!localStorage.getItem('neon-orbit-save-v3-settings'))localStorage.setItem('neon-orbit-save-v3-settings',JSON.stringify({gfx:'low'}));window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),400)")
ERR=[]
def page():
    G=C.new_page();G.on('pageerror',lambda e:ERR.append(str(e)[:300]));G.on('console',lambda m:m.type=='error' and '404' not in m.text and ERR.append(m.text[:300]))
    G.goto(f'http://localhost:{WEB}/index.html',timeout=180000,wait_until='domcontentloaded');G.wait_for_function('window.__t&&!window.modelsPending',timeout=170000)
    ev=lambda s:G.evaluate('__t.evalT('+json.dumps(s)+')')
    ev("window.requestAnimationFrame=()=>0;window.__mc=miniContent;miniContent=function*(){};SET.vol=0;window.ND=n=>{const r=renderer.render,c=composer.render;renderer.render=composer.render=()=>{};try{for(let i=0;i<n;i++){clock.getDelta=()=>.05;clock.elapsedTime+=.05;frame();}}finally{renderer.render=r;composer.render=c;}};window.STEP=(n,dt=.05)=>{for(let i=0;i<n;i++){clock.getDelta=()=>dt;clock.elapsedTime+=dt;frame();}};0")
    for f in['tools/headless/vclock.js','tools/headless/plock.js','tools/worlds/go.js']:ev(open(R+'/'+f).read())
    ev("profile.homeBoom=1;(profile.visited||(profile.visited={})).nhome=1;GOTO('maze')")
    return G,ev
IN="ND(3);MZRN.S().best=4;MZRN.start({d:2});for(let i=0;i<90&&(MZRD.tr||!MZRD.F||i<5);i++)ND(1);const r=MZRD.run;"
ST="const q=MZRN.S().run;JSON.stringify({on:MZRD.on,saved:q&&{d:q.d,bag:q.bag,b0:q.b0&&q.b0.bag,rel:q.rel,dead:q.dead||0,offer:!!q.offer,ord:q.ord&&q.ord.join('')},look:MZRD.F&&MZRD.F.look,cr:state.credits,amber:profile.res.mzamber||0})"
ON="(()=>{ND(8);const a=MZRN.S().run;if(!a)return 'no run · '+(document.getElementById('pwCard')?.innerText||'').replace(/\\s+/g,' ');MZRN.gate();const t=document.getElementById('mzrPan').innerText.replace(/\\s+/g,' ');document.querySelector('#mzrPan [data-f=on]').click();for(let i=0;i<90&&(MZRD.tr||!MZRD.F||i<5);i++)ND(1);ND(30);return t+' panel: '+(MZRN.shown()?document.getElementById('mzrPan').innerText.replace(/\\s+/g,' ').slice(0,90):'none')+' >>> '+JSON.stringify({on:MZRD.on,d:MZRD.run&&MZRD.run.d,bag:MZRD.run&&MZRD.run.bag,rel:MZRD.run&&MZRD.run.rel,look:MZRD.F&&MZRD.F.look,mons:MZ.mons.length,pen:mazePen(fp.p,.3).toFixed(2)});})()"
CASES={'middle of a floor':"r.b0.bag={credits:300,mzamber:4};r.b0.rel={spring:1};r.bag={credits:900,mzamber:9};r.rel={spring:1};MZRN.save();ND(4);",
 'at the hatch':"r.bag={credits:700,mzamber:7};MZRN.hatch();ND(4);",
 'old version':"r.bag={credits:500};r.rel={spring:1};for(const k of['ord','tw','b0','n'])delete r[k];delete MZRN.S().nx;delete MZRN.S().ls;MZRN.save();ND(2);",
 'fainting':"r.bag={credits:800,mzamber:6};VIT.inv=0;profile.hp=1;hurt(50);ND(8);"}
for n,js in CASES.items():
    if len(sys.argv)>2 and sys.argv[2] not in n:continue
    G,ev=page();print('==',n);print('  left   ',ev('{'+IN+js+ST+'}'));G.goto('about:blank');G.close()
    G,ev=page();print('  back   ',ev('{'+ST+'}'));print('  goes on',ev(ON));G.wait_for_timeout(1500);ev('ND(30)');G.wait_for_timeout(1200);print('  card   ',ev("(document.getElementById('pwCard')?.innerText||'none').replace(/\\s+/g,' ')"));ev("MZRD.on&&MZRN.park();MZRN.S().run=null;saveProfile()");G.goto('about:blank');G.close()
print('errors',ERR[:6]);B.close();P.stop()
