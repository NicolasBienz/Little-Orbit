# play.py PORT out.jpg steps... : one decision of somebody playing. Real keys and clicks, every call costs 250 ms of game time first (reaction).
#   w:2 / a:1 / shift+w:3 / space:2 / c:1  hold keys for so many seconds      look:40,-10  turn right, up/down in degrees      use  right click      hit  left click
#   to:shell  to:weed  to:mark  to:[u,v,h]|{stop:2}  swims there if he can see it (hand.js)    doit  right click on what's in reach    air  up to breathe    js:CODE
#   key:KeyJ  a tap      css:SELECTOR  click on the page with the free mouse      pickn:2  the second answer of a dialog      wait:3
# First `play.py PORT out.jpg start` once a page (after GOTO). Prints the time played, air, depth, money, points and new messages; the picture is what the player sees.
import sys,json,urllib.request
P,OUT=sys.argv[1:3]
def post(path,b):
    try:return urllib.request.urlopen(urllib.request.Request('http://localhost:%s%s'%(P,path),data=b.encode()),timeout=110).read()
    except Exception as e:return ('ERR '+str(e)).encode()
do=lambda L:post('/do',json.dumps(L)).decode()
ev=lambda c:post('/eval',c).decode()
run=lambda s:['js','PLAYT+=%f;NODRAW(%d,.04);0'%(s,max(1,round(s/.04)))]
K={'w':'KeyW','a':'KeyA','s':'KeyS','d':'KeyD','space':'Space','c':'KeyC','shift':'ShiftLeft'}
if sys.argv[3]=='start':
    for f in('tools/headless/vclock.js','tools/headless/plock.js','tools/worlds/atlantis/hand.js','tools/worlds/atlantis/hut.js'):print(ev(open(f).read()))
    print(ev('window.PLAYT=0;window.TLN=TL.length;window.__r0=renderer.render;1'));sys.argv[3:]=['wait:.5']
ev('if(!window.__rr){window.__rr=renderer.render;renderer.render=(s,c)=>{s.updateMatrixWorld();if(c&&!c.parent)c.updateMatrixWorld();};}1')
do([run(.25)])
for a in sys.argv[3:]:
    k,_,v=a.partition(':')
    if k=='look':
        x,y=[float(q) for q in v.split(',')];n=max(1,int(max(abs(x),abs(y))/8))
        r=ev("(()=>{const s=SET.sens/100;for(let i=0;i<%d;i++){document.dispatchEvent(new MouseEvent('mousemove',{movementX:%f/s,movementY:%f/s,bubbles:true}));PLAYT+=.04;NODRAW(1,.04);}return ''})()"%(n,x/n/57.3/.0025,-y/n/57.3/.0025))
        if r.startswith('EXC'):print(r[:200])
    elif k=='use':do([['down','right'],run(.08),['up','right'],run(.2)])
    elif k=='hit':do([['down','left'],run(.08),['up','left'],run(.2)])
    elif k=='key':do([['key',v],run(.2)])
    elif k=='wait':do([run(float(v))])
    elif k=='js':print(ev(v))
    elif k=='to':q=v.split('|');print(ev('hGO(%s,%s)'%(q[0] if q[0][0]=='[' else json.dumps(q[0]),q[1] if len(q)>1 else '{}')))
    elif k=='air':print(ev('hAIR()'))
    elif k=='doit':print(ev('hDO()'))
    elif k=='pickn':print(ev("(()=>{const b=[...document.querySelectorAll('#dlg button')].filter(b=>b.offsetWidth);return b.map(x=>x.textContent.trim()).join(' | ')})()"));post('/hand',json.dumps([['press','#dlg button:nth-of-type(%s)'%v]]))
    elif k=='css':
        r=post('/hand',json.dumps([['press',v]])).decode()
        if r!='ok':print(r[:200])
    else:
        L=[K.get(q,q) for q in k.split('+')];do([['hold',q] for q in L]+[run(float(v or 1))]+[['let',q] for q in reversed(L)])
print(ev("(()=>{if(window.__rr){renderer.render=window.__rr;window.__rr=null;}STEP(1,.02);const S=PW.S('atlantis'),n=TL.slice(TLN);TLN=TL.length;const q=(ATX.q||{});return JSON.stringify({t:+PLAYT.toFixed(0),air:+OX.l.toFixed(0),tank:+OX.t.toFixed(0),deep:+(-(fp.y+0)).toFixed(1),uv:atlUV(fp.p).map(x=>+x.toFixed(0)),cr:state.credits,rank:PW.rank('atlantis'),pts:S.k&&S.k.p,hp:profile.hp,aim:q.t||'',toast:n,dlg:dlg?dlg.lines[dlg.i]:''})})()"))
open(OUT,'wb').write(post('/shot',''))
