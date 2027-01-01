"""Home things with two pages (towel rail, rubbish bin, coffee machine, extractor hood, bookshelf): python3 tools/friends/home.py PORT     (python3 -u tools/friends/serve.py WEB PORT runs already; DEV=0 python3 tools/test_build.py . /tmp/t before)
Each is used by the guest and by the host; the other one must see it. The last line says how many were wrong."""
import sys,os,json,time
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'use.py')).read();i=src.index('def click():')
exec(compile(src[:i],'use.py','exec'))
H="""USEhouse();for(const k in state.items)if(/^(piano|tvset|sofa2|chair|cupboard|xscreen|robovac)$/.test(state.items[k].type)){delete state.items[k];removeObj('items',k);}
Object.assign(K_,{towel:PUT('towelrail',1.5,2.2,0),bin:PUT('rubbishbin',3.5,2.2,0),cof:PUT('coffeemaker',5.5,2.2,0),hood:PUT('hood',7.5,2.2,0),shelf:PUT('bookshelf',8.6,2.2,0)});PUT('fcoalgen',13,13,0);DONE();profile.res.coal=9;1"""
if __name__=='__main__':
    import re
    fl0=ev
    def ev(w,js):return fl0(w,'(()=>{%s;return 1})()'%H if js=='USEhouse()' else js)
    join()
    for w in 'ab':
        for x in (1.5,3.5,5.5,7.5):ev(w,'USEat(%s,3.3,%s,2.2,.5)'%(x,x));time.sleep(1.5)# the shapes come when he is near
    for me,ot in [('b','a'),('a','b')]:
        ev(ot,'USEat(5,7,5,2)');ev(me,'profile.res.fcoffee=3;profile.res.wood=5;profile.hot[0]="wood";profile.hotSel=0;hotSig="";renderHot();needs().rest=30;1')
        T={t:json.loads(ev('a','JSON.stringify(Object.keys(state.items).find(k=>state.items[k].type=="%s"))'%t)) for t in ['towelrail','rubbishbin','coffeemaker','hood','bookshelf']}
        who="JSON.stringify([...CO.P.keys()].map(i=>{const a=COP.at(i);return a?1:0}))"
        for t,x,f,see in [('towelrail',1.5,.6,'0'),('rubbishbin',3.5,.5,'BIN.on.size'),('coffeemaker',5.5,.9,'JSON.stringify([state.items["%s"].cup||0,CFM.on.size])'),('hood',7.5,1,'String(state.items["%s"].sw||0)')]:
            ev(me,'USEat(%s,3.3,%s,2.2,%s)'%(x,x,1.75 if t=='hood' else f));tip='';n0=time.time()
            while not tip and time.time()-n0<35:time.sleep(.6);tip=ev(me,'USEtip()')# its shape is there first
            q=see%T[t] if '%s' in see else see;b0=ev(ot,q);A=ev(me,'USErc()');time.sleep(1.2);b1=ev(ot,q)
            if t=='towelrail':ok('%s by %s: he dries himself'%(t,me),ev(me,'DRY.on?1:0')=='1',tip[:80]);sees=ev(ot,'[...COP.P.values()].some(X=>X.T&&X.T.hdry&&X.T.hdry.g.visible)?1:0');ok('   and the other sees it',sees=='1',sees);time.sleep(4.5)
            elif t=='rubbishbin':
                ok('%s by %s'%(t,me),b1!=b0 or b1!='0','%s · %s > %s'%(tip[:80],b0,b1));qa=ev(me,'BIN.ask?1:0')+ev(ot,'BIN.ask?1:0');ok('   only he is asked',qa=='10',qa);w=ev(ot,'profile.res.wood||0');ev(me,'$("bnO").click();1');time.sleep(1);ok('   his wood goes, not the other one\'s',ev(me,'profile.res.wood')=='4' and ev(ot,'profile.res.wood||0')==w,ev(me,'profile.res.wood'))
            else:ok('%s by %s'%(t,me),b0!=b1,'%s · %s > %s'%(tip[:80],b0,b1))
            if t=='coffeemaker':
                time.sleep(2);ev(me,'(()=>{const r=renderer.render;renderer.render=()=>{};try{STEP(140,.05);}finally{renderer.render=r;}return 1})()');ev(me,'USErc()');b2='';n0=time.time()
                while not b2.startswith('[0') and time.time()-n0<8:time.sleep(.7);b2=ev(ot,q)
                ok('   and drunk',b2.startswith('[0') ,b2+' '+ev(me,'VIT.use&&VIT.use.k'));time.sleep(1)
        ev('a','for(const r of Object.values(state.items))if(r.type=="hood")r.sw=1;1');time.sleep(1.5)
    for w in 'ab':print(w,'errors',post(w,'errs')[:600])
    print('wrong:',bad)
