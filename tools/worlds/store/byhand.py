"""A commission of the city built with the real mouse:  python3 tools/worlds/store/byhand.py PORT id:rank [id:rank ...]
Page prepared with go.js, sim.js, coms.js, byhand.js and GOTO('store',{fresh:1}). Taking it, build mode (B), walls (dragged), doors, windows, furniture, roof and handing over are clicks; which wall or thing is in hand is chosen by code (doAct), as the belt's place on the screen changes all the time; the style of a thing and a roof's tiles are set by code too (BH.looks)."""
import sys,json,urllib.request
P=sys.argv[1]
def post(path,b,t=300):
    try:return urllib.request.urlopen(urllib.request.Request('http://localhost:%s%s'%(P,path),data=b.encode()),timeout=t).read().decode()
    except Exception as e:return 'ERR '+str(e)
ev=lambda c:post('/eval',c)
do=lambda *L:post('/hand',json.dumps(list(L)))
def J(c):
    r=ev(c)
    try:return json.loads(r)
    except Exception:print('   ? ',c[:80],r[:300]);return None
def one(id,k):
    bad=[];print('==',id,ev("BH.offer('%s',%d)"%(id,k)));r=do(['press','[data-f^="pw-take"]']);ev('PW.close();STEP(3);1')
    pl=J('BH.plan()')
    if not pl:return
    print('  plan',pl['n'],pl['said'][:160]);c0=J('state.credits');ev('BH.go();STEP(3);1');do(['key','b'],['step',40]);ev('BH.view(0);STEP(20,.05);1')# the camera settles, or the first wall lands a tile off
    if ev("''+!!fp")=='true':print('  no build mode');return
    for s,l,a,b,c,d in J('BH.runs()'):
        ev("BH.view(%d);setView('down');setTool('look');if(tool!=='wall')doAct('tool:wall');doAct('wall:%s');STEP(1);1"%(l,s));p,q=J('BH.pt(%s,%s,%d)'%(a,b,l)),J('BH.pt(%s,%s,%d)'%(c,d,l))
        do(['drag',*p,*q])
    for s,l,a,b,c,d,k in J('BH.bows()') or []:
        ev("BH.view(%d);setView('down');setTool('look');if(tool!=='wall')doAct('tool:wall');doAct('wall:%s');Object.assign(WSZ,{h:1,len:1,curve:1,bend:%s});STEP(1);1"%(l,s,k));p,q=J('BH.pt(%s,%s,%d)'%(a,b,l)),J('BH.pt(%s,%s,%d)'%(c,d,l))
        n=J('BH.cnt()')[0];do(['drag',*p,*q]);print('  bow',s,k,J('BH.cnt()')[0]-n,'pieces');ev('Object.assign(WSZ,{curve:0,bend:90});1')
    print('  walls',J('BH.cnt()'))
    for kind,act in(('doors','door'),('windows','win')):
        for o in J("BH.list('%s')"%kind):
            if o['l']<0:bad.append(kind+' has no wall '+o['key']);continue
            ok=0
            for v,h in(('all',1.1),('all',1.6),('down',.12)):
                ev("BH.view(%d,.7);setView('%s');setTool('look');doAct('%s:%s');STEP(2);1"%(o['l'],v,act,o['t']));p=J('BH.pt(%s,%s,%d,%s)'%(o['x'],o['y'],o['l'],h));do(['move',p[0]-6,p[1]],['click',*p])
                if ev("''+!!state.%s['%s']"%(kind,o['key']))=='true':ok=1;break
            if not ok:bad.append(kind+' '+o['key']+' '+ev("TL.slice(-1)[0]"))
    print('  doors, windows',J('BH.cnt()'))
    L=sorted(J("BH.list('items')"),key=lambda o:(1 if o['roof'] else 0,o['l'],o['top'],-(o['ar'] or 0)))
    for o in L:
        if o['roof']:
            ev("BH.view(%d);setView('all');setTool('look');doAct('tool:roof');STEP(2);1"%o['l'])
            p=J('BH.pt(%s,%s,%d)'%(o['x'],o['y'],o['l']))
        else:
            ev("BH.view(%d);setView('down');setTool('look');doAct('item:%s');rot=0;STEP(3);1"%(o['l'],o['t']));p=J('BH.pt(%s,%s,%d)'%(o['x'],o['y'],o['l']))
        n=J('BH.cnt()')[3];ev('rot=%s;1'%o['rot']);do(['move',p[0]-9,p[1]-4],['move',*p])
        ev('(()=>{for(let i=0;i<60&&!hover;i++)STEP(1,.016);return 1})()');do(['click',*p])
        for no in range(5):# taken: somewhere else, like anybody would
            if o['roof'] or J('BH.cnt()')[3]>n:break
            q=J("BH.spot('%s',%d,%s,%s,%d)"%(o['t'],o['l'],o['x'],o['y'],no))
            if not q:break
            p=J('BH.pt(%s,%s,%d)'%(q[0],q[1],o['l']));ev('rot=%d;1'%q[2]);do(['move',p[0]-9,p[1]-4],['move',*p]);ev('(()=>{for(let i=0;i<60&&!hover;i++)STEP(1,.016);return 1})()');do(['click',*p])
        if J('BH.cnt()')[3]==n:bad.append('%s (%.1f,%.1f,%d) %s'%(o['t'],o['x'],o['y'],o['l'],ev("(hover&&(hover.why||hover.bad)||'')+' '+(TL.slice(-1)[0]||'')")))
    ev('BH.looks()')
    fl=J("PW.active('store').find(a=>a.lot===BH.lot())?.rq.find(q=>q[0]==='fl')||0")
    if fl:# tiles the client wishes for, dragged over the middle of the room
        ev("BH.view(0);setView('down');setTool('look');doAct('floor:%s');if(tool!=='floor')doAct('tool:floor');STEP(20,.05);1"%fl[1]);p,q=J('BH.pt(.5,2.5,0)'),J('BH.pt(4.5,3.5,0)');do(['drag',*p,*q]);print('  floor',ev("TL.slice(-1)[0]"))
    ev("setTool('look');STEP(4);1");c=J('BH.cnt()');print('  all in',c,'credits',c0,'>',c[5]);print('  still asked:',ev('BH.left()'));print('  not placed:',bad or 'nothing')
    if ev('BH.left()')=='[]':
        do(['key','b'],['step',4]);ev("BH.client();STEP(30,.05);BH.client();STEP(6,.05);1");print('  in front of the client:',ev("(ncbReach()||{s:()=>'nothing'}).s()"));c1=J('state.credits');do(['right',640,360],['step',8])
        for _ in range(4):
            if ev("''+!!(dlg&&dlg.ans&&document.querySelector('#dlg button'))")=='true':break
            do(['right',640,360],['step',8])
        r=do(['key','1'],['step',10]);print('  handed over',r,c1,'>',J('state.credits'),ev("(TL.slice(-2)).join(' | ')"),'lot',ev("state.lots[BH.lot()].owner"));ev('STEP(60,.05);1')
    else:print('  ',ev('BH.missing()'),ev('BH.where(9)'),[(o['t'],o['x'],o['y'],o['rot']) for o in L]);do(['key','b'],['step',4])
for a in sys.argv[2:]:
    i,k=a.split(':');one(i,int(k))
