import sys;import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bm import *
def S(q='BMS.st()'):return js(q)
def pic(name):
    if PICS:ev('BMS.draw(true)');open('/tmp/bm/%s.jpg'%name,'wb').write(req('shot',''));ev('BMS.draw(false)')
PICS=1
def item(room,key,spot=(5,4),spot2=(8,4),osp=(5,13),wall=False,out=True,upstairs=False):
    kind,id=key.split(':');bad=[];say=bad.append
    hand(["step",1]);req("do","[[\"up\"],[\"up\",\"right\"]]")
    ev("(()=>{setTool('look');selDefault=true;setTool('pick');closePop();CUZ.on=false;for(const k in state.items)if(k!=='car1')removeObj('items',k);state.items={};state.doors={};state.windows={};state.storage={};state.credits=1e6;rebuild();commit();setView('%s');undoStack.length=redoStack.length=0;TL.length=0;BMS.cam(%s,%s);return 1})()"%('up' if wall else 'down',spot[0]+1,spot[1]+2.2))
    n0=js('BMS.sig()');price=js("(ITEM_BY['%s']||{}).price||0"%id);keys=lambda:js("BMS.keys('%s')"%id)
    c=js("BMS.card('%s','%s')"%(room,key))
    if not c:say('no card');return bad
    hand(['click',c[0],c[1]]);s=S()
    if s['tool']!='item' or s['it']!=id:say('card click: tool %s %s %s'%(s['tool'],s['it'],s['toast']))
    ev("(()=>{const t=performance.now();while(!styReady({...styNew(ITEM_BY['%s']),type:'%s'},0)&&performance.now()-t<20000)STEP(1);return 1})()"%(id,id))
    p=lambda q:js("BMS.lot(%s,%s,%s)"%(q[0],q[1],q[2] if len(q)>2 else 0))
    a=p(spot);hand(['move',a[0]+6,a[1]+6],['step',3],['move',a[0],a[1]],['step',4]);h=S()['hov'];hand(['click',a[0],a[1]],['step',2]);s=S()
    if s['n']!=1:say('not placed: hover %s toast %s'%(h,s['toast']));return bad
    if s['cr']!=1e6-price:say('price %s, paid %s'%(price,1e6-s['cr']))
    cr=s['cr'];hand(['key','Escape'],['step',2]);s=S()
    if s['tool'] not in('pick','look'):say('Esc leaves tool '+s['tool'])
    k=keys()[0];
    def select(k):
        m=js("BMS.mid('%s')"%k);hand(['click',m[0],m[1]],['step',2]);s=S()
        if s['sel']!=k:say('select: got %s at %s %s'%(s['sel'],m,s['toast']));return None
        return m
    m=select(k);hand(['step',3]);pic(id)
    o=js('BMS.over()')
    if o:say('panels: %s'%o)
    if m and not wall:
        r0=js("JSON.stringify([state.items['%s'].rot,state.items['%s'].f])"%(k,k))
        ev("0");req('do',json.dumps([['move',m[0],m[1]],['down','right'],['move',m[0]+30,m[1],2],['move',m[0]+75,m[1],3],['up','right']]));hand(['step',2]);k2=keys()
        s=S();k=k2[0] if k2 else k
        if js("JSON.stringify([state.items['%s'].rot,state.items['%s'].f])"%(k,k))==r0:say('not turned %s'%s['toast'])
        if s['sel']!=k:say('after turning not selected: %s'%s['sel']);select(k)
    # copy
    e=js("!!document.querySelector('#objIcons [data-p=copy]')")
    if e and js('!!popSel'):
        r=hand(['press','#objIcons [data-p=copy]'],['step',2])
        if r!='ok':say('copy icon: '+r)
        b=p(spot2);hand(['move',b[0]+5,b[1]+4],['step',3],['click',b[0],b[1]],['step',2]);s=S()
        if s['n']!=2:say('copy not placed: %s %s'%(s['hov'],s['toast']))
        elif s['cr']!=cr-price:say('copy paid %s of %s'%(cr-s['cr'],price))
        else:
            q=js("BMS.keys('%s').map(k=>{const r={...state.items[k]};for(const f of COPY_NO)delete r[f];return JSON.stringify(r)})"%id)
            if len(q)==2 and q[0]!=q[1]:say('copy differs %s'%q)
            cr=s['cr']
        hand(['key','Escape'],['step',2])
    elif not e:say('(no copy icon)')
    # store + place from storage
    ks=keys();k=ks[0]
    if select(k):
        r=hand(['press','#objIcons [data-p=store]'],['step',2]);s=S()
        if r!='ok':say('store icon: '+r)
        if s['sto'].get(id)!=1 or s['cr']!=cr:say('store: %s money %s'%(s['sto'],s['cr']-cr))
        n1=s['n'];c=js("(()=>{BMN.set('belt');BELT.cat='storage';BELT.view='cat';BELT.room=null;renderTray();for(let i=0;i<30;i++){beltLast=performance.now()-50;beltLoop();}const s=BELT.slots.find(q=>q.e.act==='%s');if(!s)return null;const p=s.pick.getWorldPosition(new V3()).project(BELT.G.cam),r=BELT.G.cv.getBoundingClientRect();return[Math.round(r.left+(p.x+1)/2*r.width),Math.round(r.top+(1-p.y)/2*r.height)]})()"%key)
        if not c:say('no card in storage')
        else:
            hand(['click',c[0],c[1]],['step',2],['move',a[0]+6,a[1]+6],['step',3],['click',a[0],a[1]],['step',2]);s=S()
            if s['n']!=n1+1 or s['sto'].get(id) or s['cr']!=cr:say('back from storage: n %s sto %s money %s hov %s %s'%(s['n']-n1,s['sto'],s['cr']-cr,s['hov'],s['toast']))
            hand(['key','Escape'],['step',2])
    # sell
    ks=keys()
    if ks and select(ks[-1]):
        t=js("document.querySelector('#objIcons .sell').title");r=hand(['press','#objIcons [data-p=sell]'],['step',2]);s=S()
        if r!='ok':say('sell icon: '+r)
        if s['cr']!=cr+price//2:say('sold for %s, price %s, icon %s'%(s['cr']-cr,price,t))
    # undo all, redo all
    end=js('BMS.sig()');n=S()['un'];hand(*([['key','Control+z']]*n),['step',2])
    if js('BMS.sig()')!=n0:say('undo x%s is not the start: %s'%(n,js('BMS.st()')))
    hand(*([['key','Control+y']]*n),['step',2])
    if js('BMS.sig()')!=end:say('redo x%s is not the end'%n)
    # outside
    if out:
        ev("(()=>{setTool('look');closePop();state.items={};rebuild();commit();for(const k of [...objs.items.keys()])removeObj('items',k);TL.length=0;const d=L_(%s,%s,0).normalize();BMS.cam(%s,%s);return 1})()"%(osp[0],osp[1],osp[0],osp[1]+2.5))
        cr=S()['cr'];c=js("BMS.card('%s','%s')"%(room,key));hand(['click',c[0],c[1]],['step',2]);a=js('BMS.out(%s,%s)'%osp)
        hand(['move',a[0]+6,a[1]+6],['step',3],['click',a[0],a[1]],['step',2]);s=S()
        if s['n']!=1:say('OUTSIDE not placed: %s %s'%(s['hov'],s['toast']))
        else:
            if s['cr']!=cr-price:say('outside paid %s'%(cr-s['cr']))
            hand(['key','Escape'],['step',2]);k=keys()[0];m=select(k);hand(['step',2]);pic(id+'_o')
            if m:
                f0=js("state.items['%s'].f"%k);req('do',json.dumps([['move',m[0],m[1]],['down','right'],['move',m[0]+30,m[1],2],['move',m[0]+75,m[1],3],['up','right']]));hand(['step',2])
                if js("state.items['%s']&&state.items['%s'].f"%(k,k))==f0:say('outside not turned %s'%S()['toast'])
                if js('popSel&&popSel.key')!=k:select(k)
                hand(['press','#objIcons [data-p=sell]'],['step',2]);s=S()
                if s['n'] or s['cr']!=cr-price+price//2:say('outside sell: n %s money %s'%(s['n'],s['cr']-cr))
        hand(['key','Escape'])
    # customize: one button of every row
    ev("(()=>{setTool('look');closePop();for(const k of[...objs.items.keys()])removeObj('items',k);state.items={};rebuild();commit();BMS.cam(%s,%s);return 1})()"%(spot[0]+1,spot[1]+2.2));c=js("BMS.card('%s','%s')"%(room,key));a=p(spot)
    hand(['click',c[0],c[1]],['step',2],['move',a[0]+6,a[1]+6],['step',3],['click',a[0],a[1]],['step',2],['key','Escape'],['step',2]);ks=keys()
    if ks:
        k=ks[0];m=js("BMS.mid('%s')"%k);hand(['press','#bCust'],['step',2],['click',m[0],m[1]],['step',3]);s=S();rows=js('BMS.rows()')
        o=js('BMS.over()')
        o=[x for x in o if 'pop x #dock' not in x]
        if o:say('customize panels: %s'%o)
        if s['sel']!=k and 'Nothing to customize' not in str(s['toast']):say('customize: not open %s'%s['toast'])
        pic(id+'_c');dead=[]
        for n in range(len(rows or [])):
            rw=js('BMS.rows()')
            if not isinstance(rw,list) or n>=len(rw):break
            r=rw[n];q0=js("JSON.stringify(state.items['%s'])"%k)
            if r[1]=='INPUT':ev("(()=>{const e=document.querySelector('[data-bm=\"%s\"]');if(e){e.value=+e.min+(+e.max-e.min)*.3;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}return 1})()"%r[0]);hand(['step',2])
            else:
                g=hand(['press','#pop [data-bm="%s"]'%r[0]],['step',6])
                if g!='ok':say('row %s: %s'%(r[2],g))
            ev("(()=>{const t=performance.now();while(STY.pick&&performance.now()-t<15000)STEP(1);return 1})()")
            ks=keys()
            if not ks:say('gone after pressing %s'%r[2]);break
            k=ks[0]
            if js("JSON.stringify(state.items['%s'])"%k)==q0:dead.append(r[2])
        if dead:say('rows without effect: %s %s'%(dead,js('TL.splice(0).slice(-3)')))
        ev('CUZ.on=false;cuzMark();1') 
    er=[l for l in req('errs','').decode().split('\n') if l and l!='none' and '404' not in l]
    if er:say('ERR %s'%er[-3:])
    return bad
if __name__=='__main__':
    room=sys.argv[1];BIG=dict(spot=(2.5,3),spot2=(7.5,3),osp=(5,14))
    L=sys.argv[2].split(',') if len(sys.argv)>2 else js("beltRooms('house').find(r=>r.id==='%s').list.map(e=>e.x.id)"%room)
    for i in L:
        t=time.time()
        w=js("!!ITEM_BY['%s'].wall"%i)
        try:b=item(room,'item:'+i,wall=w,**(dict(spot=(4,.06,1.4),spot2=(7,.06,1.4),out=False) if w else BIG if i in('ftplaza','ftdance','ftdry','fttier','gplanter','coop') else {}))
        except Exception as e:import traceback;b=['HARNESS '+' < '.join(traceback.format_exc().split(chr(10))[-6:]),str(js('BMS.st()'))]
        print(i,'ok' if not b else '\n   '+'\n   '.join(b),'%ds'%(time.time()-t),flush=True)
