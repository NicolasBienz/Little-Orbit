"""Takes things of the build menu through everything a player does with them, with the real mouse:
   python3 tools/build/bm.py PORT id,id,...      (page prepared with: r.sh file lot.js, sun.js, tools/lead/fast.js, tools/build/bm.js; then BMU())
place on the lot (what hangs: on a wall), select, turn with the right button, move with the left one, copy icon, undo and redo, Customize (every button), storage and back, sell, outside, destroy. Prints a line a thing: ok, or what was wrong."""
import sys,json,urllib.request
P=sys.argv[1]
def post(path,b,t=300):
    try:return urllib.request.urlopen(urllib.request.Request('http://localhost:%s%s'%(P,path),data=b.encode()),timeout=t).read().decode()
    except Exception as e:return 'ERR '+str(e)
ev=lambda c:post('/eval',c)
do=lambda *L:post('/do',json.dumps(list(L)))
J=lambda c:(lambda r:json.loads(r) if r and r[0] in'[{"0123456789ntf-' and r!='none' else None if r in('null','None') else r)(ev(c))
def click(x,y,b='left'):do(['move',x,y],['down',b],['up',b])
def info():return J('STEP(1);BMI()')
def wait(note):# the shape of a thing in hand is made bit by bit: the ghost comes when it's ready
    n=int(float(ev('(()=>{let n=0;for(;n<400&&!hover;n++)STEP(1,.016);return n;})()') or 0));n>60 and note.append('ghost after %d frames'%n);return info()
def test(id):
    bad=[];note=[]
    D=J("(()=>{const x=ITEM_BY['%s'];return JSON.stringify({n:x.name,p:x.price||0,wall:!!x.wall,free:!!(x.freeOnly||x.bridge),wet:!!x.wet,av:!!avail(x),line:!!x.line,pipe:!!x.pipe,sbelt:!!x.sbelt,fac:x.fac||'',st:!!x.stairs,sty:x.sty?x.sty.styles.length:0,one:!!x.onePerPlanet,grow:!!x.grow})})()"%id)
    if not isinstance(D,dict):return id+' NO SUCH THING '+str(D)
    if not D['av']:return id+' LOCKED'
    ev("BMR();BMV();document.body.classList.remove('title');STEP(3);TL.length=0;1");p0=D['p']
    def exp(what,ok,extra=''):
        if not ok:bad.append(what+(' ('+str(extra)+')' if extra!='' else ''))
        return ok
    def same(n,what):
        q=ev("BMQ('%s')"%n);exp(what,q=='same',q[:330])
    # ---- on the lot (what hangs on walls: on the walls of a house without a roof, seen lowered)
    W=D['wall'];AT=(3.5,2.2,.2) if W else (5.5,5.5,.05);TO=((6.5,2.2,.2),(1.2,5.5,.2),(8.8,5.5,.2),(3.5,7.8,.2)) if W else ((2.5,2.5,.05),(7.5,2.5,.05),(5.5,1.5,.05),(8.5,4,.05))
    ev("BMH(%d);1"%(1 if W else 0))
    if W:ev("NODRAW(30,.05);1") # the walls' shapes: right after a fresh page they aren't there yet
    if not D['free'] and not D['wet']:
        ev("BMK('a');doAct('item:%s');renderTray();STEP(2);1"%id)
        x,y=J("JSON.stringify(BMP(%s,%s,%s))"%AT);do(['move',x-30,y],['move',x,y]);i=wait(note)
        if exp('no hover on the lot',i['hov'] and not i['hov']['bad'],i['hov']):
            c0=i['cr'];n0=i['n'];click(x,y);i=info()
            if exp('not placed',i['n']==n0+1,i['t']):
                exp('price',c0-i['cr']==p0,'%s, paid %s'%(p0,c0-i['cr']))
                k=ev("BMK('b');Object.keys(state.items).find(k=>!JSON.parse(BMSN.a)[0][k]&&!isWild(state.items[k]))")
                do(['key','Control+z']);same('a','undo of placing');do(['key','Control+y']);same('b','redo of placing')
                ev("setTool('pick');STEP(2);1");q=J("JSON.stringify(BMO(%s))"%json.dumps(k))
                if not q:ev("BMV(5,5,{d:9});STEP(12);1");q=J("JSON.stringify(BMO(%s))"%json.dumps(k))# small: from nearer
                if exp('nowhere to click it',q):
                    click(*q);i=info();exp('click does not select',i['pop']==k,i['pop'])
                    # turn: right button held
                    q=J("JSON.stringify(BMO(%s))"%json.dumps(k)) or q
                    do(['move',*q],['down','right'],['move',q[0]+40,q[1],3],['move',q[0]+90,q[1],3],['up','right']);i=info()
                    ch=ev("BMQ('b')")
                    if ch=='same':note.append('no turn: '+(i['t'] or 'nothing said'))
                    else:
                        exp('turning changed money',i['cr']==c0-p0 or D['grow']);do(['key','Control+z']);same('b','undo of turning')
                    ev("setTool('pick');closePop();STEP(1);1")
                    # taken along with the left button held, let go somewhere else
                    k=ev("Object.keys(state.items).find(k=>!JSON.parse(BMSN.a)[0][k]&&!isWild(state.items[k]))");q=J("JSON.stringify(BMO(%s))"%json.dumps(k)) or q;ok=0
                    for A in TO[:2]:
                        X=J("JSON.stringify(BMP(%s,%s,%s))"%A);do(['move',*q],['down','left'],['move',q[0]+(X[0]-q[0])//3,q[1]+(X[1]-q[1])//3,4],['move',X[0]-14,X[1],4],['move',*X]);i=wait(note)
                        if i['hov'] and not i['hov']['bad']:ok=1
                        do(['up','left']);i=info()
                        if ok:break
                        do(['key','Escape']);info()
                    if exp('moving fits nowhere',ok,i):
                        ch=ev("BMQ('b')");exp('not moved',ch!='same',i['t']);exp('moving changed money',i['cr']==c0-p0 or D['grow'],i['cr']-c0+p0);exp('moving: how many',i['n']==n0+1,i['n']-n0);do(['key','Control+z']);same('b','undo of moving')
                    ev("setTool('pick');closePop();STEP(1);1")
                    # copy
                    k=ev("Object.keys(state.items).find(k=>!JSON.parse(BMSN.a)[0][k]&&!isWild(state.items[k]))");q=J("JSON.stringify(BMO(%s))"%json.dumps(k)) or q;click(*q);B=J('STEP(1);BMB()') or []
                    cp=next((b for b in B if b['id']=='objIcons' and 'p:copy' in b['d']),None)
                    for b in B:
                        if b['ok'] and b['id']=='objIcons':bad.append('covered/off: '+b['l']+' by '+b['ok'])
                    if cp:
                        click(cp['x'],cp['y']);ok=0
                        for A in TO:
                            X=J("JSON.stringify(BMP(%s,%s,%s))"%A);do(['move',X[0]-20,X[1]],['move',*X]);i=wait(note)
                            if i['hov'] and not i['hov']['bad']:ok=1;break
                        if exp('copy fits nowhere',ok,i):
                            c1=i['cr'];click(*X);i=info();exp('copy: price',c1-i['cr']==p0,'%s, paid %s %s'%(p0,c1-i['cr'],i['t']));exp('copy not placed',i['n']==n0+2)
                            do(['key','Control+z']);same('b','undo of the copy')
                    else:note.append('no copy icon')
                    ev("setTool('pick');closePop();STEP(1);1")
                    # Customize
                    ev("cuzSet(true);STEP(1);1");q=J("JSON.stringify(BMO(%s))"%json.dumps(k)) or q;click(*q);i=info();exp('Customize: no menu',i['pop'] and i['vis'],i['t']);B=[b for b in(J('STEP(2);BMB()') or [])if b['id']=='pop'];B=B if isinstance(B,list) else []
                    seen=set();dead=[];done=0
                    for r in range(int(sys.argv[3]) if len(sys.argv)>3 else 60):
                        t=next((b for b in B if b['d'] and b['d'] not in seen and 'p:' not in b['d'][:2]),None)
                        if not t:break
                        seen.add(t['d']);g=J("BMGO(%s)"%json.dumps(t['d']))
                        if not g:continue
                        t.update(g)
                        if t['ok']:
                            bad.append('customize covered: '+t['l']+' by '+t['ok'])
                            continue
                        ev("BMK('c');1");click(t['x'],t['y']);ch=ev("BMQ('c')");done+=1
                        if ch=='same' and not t['on']:
                            B2=J('STEP(1);BMB()') or []
                            if [b['d'] for b in B2]==[b['d'] for b in B] and [b['on'] for b in B2]==[b['on'] for b in B]:dead.append(t['l']+' '+t['d'])
                        elif 'credits' in ch and not D['grow']:bad.append('customize changed money: '+t['l']+' '+ch[:80])
                        if not J('STEP(1);BMI()')['pop']:
                            q=J("JSON.stringify(BMO(Object.keys(state.items).find(k=>!JSON.parse(BMSN.a)[0][k]&&!isWild(state.items[k]))))")
                            if q:click(*q)
                        B=[b for b in(J('BMB()') or [])if b['id']=='pop']
                    if dead:bad.append('buttons that do nothing: '+', '.join(dead[:6]))
                    note.append('%d looks'%done);ev("cuzSet(false);setTool('pick');closePop();STEP(1);1")
                    # storage and back
                    def icon(p):
                        k=ev("Object.keys(state.items).find(k=>!JSON.parse(BMSN.a)[0][k]&&!isWild(state.items[k]))");q=J("JSON.stringify(BMO(%s))"%json.dumps(k))
                        if not q:return None
                        click(*q);B=J('STEP(1);BMB()') or [];return next((b for b in B if b['id']=='objIcons' and b['d']=='p:'+p),None)
                    b=icon('store');
                    if exp('no storage icon',b):
                        c1=info()['cr'];ev("window.BMW=JSON.stringify(Object.entries(state.items).find(q=>!JSON.parse(BMSN.a)[0][q[0]]&&!isWild(q[1]))[1]);BMK('d');1");click(b['x'],b['y']);i=info();exp('storage: money',i['cr']==c1,i['cr']-c1);exp('not in storage',i['sto']==1,i['sto'])
                        do(['key','Control+z']);same('d','undo of storing');b=icon('store');b and click(b['x'],b['y']);info()
                        ev("BMN.set('belt');BELT.cat='storage';BELT.view='cat';BELT.room=null;renderTray();{const e=beltList()[0];e&&beltPick({e});}STEP(2);1");do(['move',x-30,y],['move',x,y]);wait(note);click(x,y);i=info()
                        if exp('not back from storage',i['n']==n0+1,i['t']):
                            exp('back from storage: money',i['cr']==c1 or D['grow'] and 0<i['cr']-c1<400,i['cr']-c1);exp('still in storage',i['sto']==0,i['sto'])
                            q=ev("(()=>{const a=JSON.parse(BMW),b=Object.entries(state.items).find(q=>!JSON.parse(BMSN.a)[0][q[0]]&&!isWild(q[1]))[1],o=[];for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if(!['i','j','gx','gy','rot','t0','p','f','l','lot','yt','off','hy','ps','pz'/* how far off the wall: another place, another board */].includes(k)&&JSON.stringify(a[k])!==JSON.stringify(b[k]))!(k==='sz'&&(a[k]||1)===(b[k]||1))&&o.push(k+' '+JSON.stringify(a[k])+'→'+JSON.stringify(b[k]));return o.join(', ')})()")
                            exp('storage forgot',q=='',q[:200])
                        ev("setTool('pick');STEP(1);1")
                        b=icon('sell')
                        if exp('no sell icon',b):
                            c1=info()['cr'];click(b['x'],b['y']);i=info();exp('sale',i['cr']-c1==p0//2,'%s, got %s'%(p0//2,i['cr']-c1));exp('sold but still there',i['n']==n0)
    # ---- outside
    if not D['wall']:
        ev("BMR();BMV(5,5,{off:%s,d:24});STEP(4);TL.length=0;BMK('a');doAct('item:%s');renderTray();STEP(2);1"%(26,id));i=None
        for(x,y)in((640,280),(500,260),(780,260),(640,200),(420,330),(860,330)):
            do(['move',x-20,y],['move',x,y]);i=wait(note)
            if i['hov'] and not i['hov']['bad'] and i['hov']['free']:break
        if i['hov'] and not i['hov']['bad'] and i['hov']['free']:
            c1=i['cr'];n1=i['n'];click(x,y);i=info()
            if exp('outside: not placed',i['n']==n1+1 or D['one'],i['t']):
                exp('outside: price',c1-i['cr']==p0,'%s, paid %s'%(p0,c1-i['cr']));k=ev("Object.keys(state.items).find(k=>!JSON.parse(BMSN.a)[0][k]&&!isWild(state.items[k]))");ev("BMK('b');1")
                ev("setTool('delete');STEP(2);1");q=J("JSON.stringify(BMO(%s))"%json.dumps(k))
                if exp('outside: nowhere to click',q):
                    click(*q);i=info();exp('destroy: still there',ev("''+!state.items[%s]"%json.dumps(k))=='true',i['t']);exp('destroy: not stored',i['sto']==1,i['sto'])
                    do(['key','Control+z']);same('b','undo of destroy')
                    ev("setTool('pick');STEP(1);1");click(*q);i=info();exp('outside: click does not select',i['pop']==k)
                    do(['move',*q],['down','right'],['move',q[0]+40,q[1],3],['move',q[0]+90,q[1],3],['up','right'])
                    if ev("BMQ('b')")=='same':note.append('outside no turn: '+info()['t'])
                    else:do(['key','Control+z']);same('b','outside: undo of turning')
        else:
            click(x,y);note.append('not outside: '+(info()['t'] or 'NOTHING SAID'))
    e=post('/errs','');E=[l for l in e.split('\n') if l and '404' not in l and l!='none'];
    if E:bad.append('ERRORS '+' / '.join(E)[:300])
    return ('BAD ' if bad else 'ok  ')+id+' · '+D['n']+' ₵%d'%p0+' · '+'; '.join(bad+['['+n+']' for n in note])
for id in sys.argv[2].split(','):
    try:print(test(id),flush=True)
    except Exception as e:print('CRASH',id,repr(e)[:300],flush=True)
