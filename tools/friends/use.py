"""Everything of 13zy-co-5use with two pages: python3 tools/friends/use.py [PORT] [part ...]     (python3 -u tools/friends/serve.py WEB PORT runs already; DEV=0 python3 tools/test_build.py . /tmp/t before)
Parts: join (both pages from the start; needed first; again: only the visit) · click (one of each thing, by the guest, then by the host) · doors · seats · music · play (instruments) · hostile · more (a cassette, the lift, the host away) · late (the guest goes and comes again) · bad (from now on 150 ms and a third of the quick ones lost), good again"""
import sys,time,json,urllib.request,os
A=sys.argv[1:];PORT=A.pop(0) if A and A[0].isdigit() else '8771';HERE=os.path.dirname(os.path.abspath(__file__))
def post(w,p,b=''):return urllib.request.urlopen(urllib.request.Request('http://localhost:%s%s/%s'%(PORT,'/b' if w=='b' else '',p),b.encode() if isinstance(b,str) else b,method='POST'),timeout=120).read().decode()
def ev(w,js):
    r=post(w,'eval',js)
    if r.startswith('EXC'):print('   !!',w,js[:70],r[:130].replace('\n',' '))
    return r
def fl(w,f):return ev(w,open(os.path.join(HERE,'..',f)).read())
bad=0
def ok(n,c,x=''):
    global bad;bad+=not c;print(('  ok  ' if c else '  NO  ')+n+('' if c and not x else '   '+str(x)[:420]),flush=True)
def same(n,wait=.9):
    """both pages agree on everything within a few seconds"""
    for i in range(6):
        time.sleep(wait);a,b=[json.loads(ev(w,'USEsum()')) for w in 'ab'];D={k:(a[k],b[k]) for k in a if a[k]!=b[k]}
        if not D:break
    ok(n+' · both the same',not D,{k:([x for x in p if x not in q],[x for x in q if x not in p]) for k,(p,q) in D.items()} if D else '')
def join(first=True):
    if first:
        post('a','reload','1280,720');post('b','open')
        for f in ['items/lot.js','party/two.js','friends/world.js','friends/use.js']:fl('a',f)
        ev('a','USEhouse()');ev('a','(()=>{ROCKET();SET.vol=.6;LIVE(1);CO.open();return 1})()')
        for f in ['party/two.js','friends/world.js','friends/use.js']:fl('b',f)
    code=ev('a','CO.see().code');ev('b','LIVE(1);CO.visit("%s")'%code)
    for i in range(30):
        time.sleep(.7)
        if i%6==5:ev('b','if(!CO.role)CO.visit("%s");1'%code)# the host's page was still busy with its first pictures
        if '"st":"there"' in ev('b','(()=>{if(LND.on)landFinish();return FRDnow()})()'):break
    else:print('NOT THERE',ev('b','FRDnow()')[:500]);sys.exit(1)
    print('there',ev('b','USEout()'),ev('b','USEkeys()&&1'),ev('a','USEkeys()&&1'));time.sleep(1)
#  thing, where he stands, how high up he looks, what changes
ONLY=os.environ.get('THINGS','').split()
THINGS=[('mlampf',2.4,7.2,.85,'sw'),('tvset',1.5,2.6,.5,'tv'),('robovac',7.9,7.8,.5,'off'),('xscreen',4.5,2.2,.6,'lk'),('nightstand',8.4,7.6,.75,'f'),('cupboard',8.3,3.6,.4,'f'),('lubells',4.5,7.4,.6,'poke'),('ftplaza',5,14.9,.3,'lk'),('jukebox',3.5,6.95,.5,'m'),('radio',5.5,7.2,.5,'m'),('fridge',3,2.1,.5,None)]
def click():
    for me,ot in [('b','a'),('a','b')]:
        ev(ot,'USEat(5,6,5,9)')
        for t,x,y,f,w in [q for q in THINGS if not ONLY or q[0] in ONLY]:
            if w is None and me=='a':continue
            ev(me,'USEvac()' if t=='robovac' else 'USEo(K_.%s,%s,%s,%s)'%(t,x,y,f));time.sleep(.7);tip=ev(me,'USEtip()');b0=ev(ot,'JSON.stringify([state.items[K_.%s],COU.stat().T.length])'%t);ev(ot,'SND.length=0');A=ev(me,'USErc()');time.sleep(.9)
            b1=ev(ot,'JSON.stringify([state.items[K_.%s],COU.stat().T.length])'%t);s=ev(ot,'JSON.stringify(SND.filter(q=>q[1]>.001&&!/whirr|rattle|impact-light/.test(q[0])).map(q=>q[0]).slice(0,4))')
            if w is None:ok('%s by %s: no sign, nothing'%(t,me),not tip and b0==b1,tip+A)
            elif w=='poke':ok('%s by %s'%(t,me),bool(tip) and 'gb-bell' in s,tip+' '+s)
            else:ok('%s by %s'%(t,me),bool(tip) and (b0!=b1 or w=='m'),'%s · %s · heard %s'%(tip[:60],A,s))
        same('after the clicks of '+me)
def doors():
    ev('a','USEat(5,8,5,9)');ev('b','USEat(5,8.6,5,9)');ev('a','USEshut()');time.sleep(1)
    for me in 'ba':
        for k,x,y in [('tst|0|2|5|0',2.5,6.3),('tst|0|8|10|0',8.6,8.2),('tst|0|6|5|0',6.5,6.3)]:
            ev(me,'USEdoor("%s",%s,%s)'%(k,x,y));time.sleep(.4);a=ev('ab'.replace(me,''),'USEopen("%s")'%k);tip=ev(me,'USEtip()');ev(me,'USErc()');same('door %s clicked by %s'%(k,me),.6);b=ev('ab'.replace(me,''),'USEopen("%s")'%k);ok('   it changed at the other',a!=b,(a,b,tip))
    k='tst|0|2|5|0';ev('a','USEdoor("%s",2.5,3.7)'%k);ev('b','USEdoor("%s",2.6,6.3)'%k);time.sleep(.5)
    for i in range(4):
        for w in 'ab':ev(w,'setTimeout(()=>clickDoor(doorObj("%s")),Math.max(0,%d-CO.now()));1'%(k,int(time.time()*1000)+250))
        same('both click it at once, %d'%i,.8)
    ev('a','USEat(5,8,5,9)');ev('b','USEat(5,8.6,5,9)');time.sleep(.5)
    ev('a','USEshut()')
    time.sleep(1);k='tst|0|4|10|0';ev('b','USEat(4.5,9.6,4.5,12)');time.sleep(1);ok('one that opens by itself, for the guest, at the host',ev('a','openDoors.has("%s")+""'%k)=='true');ev('b','USEat(5,8,5,9)');time.sleep(1.2);ok('and shuts',ev('a','openDoors.has("%s")+""'%k)=='false')
    k='tst|1|0|7|0';ev('a','USEat(.7,7.5,-2,7.5)');time.sleep(1);ok('the glass one, for the host, at the guest',ev('b','openDoors.has("%s")+""'%k)=='true');ev('a','USEat(5,8,5,9)')
    ev('b','(()=>{const k=Object.keys(state.windows)[0];USEat(1.5,8.6,1.5,10,1.4);return 1})()');time.sleep(.5);tip=ev('b','USEtip()');ev('b','USErc()');time.sleep(1);ok('a window by the guest',ev('a','Object.values(state.windows).map(q=>q.op||0).join()')!='0,0',tip+' '+ev('a','Object.values(state.windows).map(q=>q.op||0).join()'));same('doors and windows')
def seats():
    ev('b','USEo(K_.sofa2,1.2,2.3,.6)');ev('a','USEo(K_.sofa2,1.2,2.3,.6)');time.sleep(.5);print('   ',ev('b','USEtip()'));ev('b','USErc()');time.sleep(.8);t=ev('a','COU.stat().T.filter(q=>q[0]=="s").join()');ok('the guest sits, the host knows',t.endswith('"%s"'%ev('b','CO.id')),t)
    s=ev('a','(()=>{const s=sofaSeatAt();return s&&s.k!=null?s.key+"|"+s.k:""})()');ok('that seat is not offered to the host',s not in t or not s,s)
    ev('b','sofaStand();1');time.sleep(.7);ok('up again: free',ev('a','COU.stat().T.filter(q=>q[0]=="s").length+""')=='0')
    for w,x in (('a',4.1),('b',5)):ev(w,'USEo(K_.chair,%s,4.5,.6)'%x)
    time.sleep(.5);t=int(time.time()*1000)+400
    for w in 'ab':ev(w,'setTimeout(()=>{const s=sofaSeatAt();if(s)sofaSit(s);},Math.max(0,%d-CO.now()));1'%t)
    time.sleep(1.6);r=[ev(w,'JSON.stringify([!!fp.sit,COU.stat().T.filter(q=>q[0]=="s"),TOASTS.slice(-1)])') for w in 'ab'];ok('both at the same moment: one sits',r[0].startswith('[true')!=r[1].startswith('[true'),r)
    for w in 'ab':ev(w,'if(fp.sit)sofaStand();1')
    ev('b','USEo(K_.bathtub,6.9,7.1,.6)');time.sleep(.5);tip=ev('b','USEtip()');ev('b','USErc()');time.sleep(1);ok('the bath is taken',ev('a','COU.taken(K_.bathtub,0)+""')=='true',tip+ev('b','JSON.stringify([!!fp.hs,TOASTS.slice(-2)])'));ev('b','if(fp.hs)hsStop();if(fp.sit)sofaStand();1');time.sleep(.8);ok('and free',ev('a','COU.taken(K_.bathtub,0)+""')=='false')
def music():
    def two(n,wait=1.5):
        time.sleep(wait);r=[json.loads(ev(w,'USEmus()')) for w in 'ab'];p=[q['jb'] and q['jb']['at'] is not None and q['clock']-q['jb']['at']*1000 for q in r]
        ok(n,bool(p[0] and p[1]) and r[0]['key']==r[1]['key'] and r[0]['jb']['s']==r[1]['jb']['s'] and abs(p[0]-p[1])<320,'apart by %s ms, song %s %s'%(p[0] and p[1] and round(p[0]-p[1]),r[0]['jb'] and r[0]['jb']['s'],r[1]['jb'] and r[1]['jb']['s']))
    ev('a','USEo(K_.jukebox,3.6,7.2,.5)');ev('b','USEo(K_.jukebox,4,7.3,.5)');time.sleep(.5)
    for t in ['jukebox','recplayer','radio','musbox']:
        for w in 'ab':ev(w,'(()=>{const r=state.items[K_.%s];USEat(r.gx,r.gy+.9,r.gx,r.gy,.6);jbStop();return 1})()'%t)
        time.sleep(1)
        for w in ('b','a') if t!='musbox' else 'b':ev(w,'jbPick(K_.%s);1'%t);two('%s, picked by %s'%(t,w),2.4)
    ev('b','jbStop();1');time.sleep(.8);ok('the guest stops it',ev('a','(!JB.play)+""')=='true');same('music')
def play():
    for i,(t,x,y) in enumerate([('piano',7.5,3.3),('guitar',5,2.7)]):
        for me,ot in ('ba','ab'):
            ev(me,'USEo(K_.%s,%s,%s,.6)'%(t,x,y));ev(ot,'USEat(6,3.6,6,1,1)');time.sleep(.5);tip=ev(me,'USEtip()');ev(me,'MPL.start(objs.items.get(K_.%s),K_.%s);1'%(t,t));[time.sleep(.4) for q in range(12) if ev(me,'(!!MPL.on)+""')!='true'];time.sleep(1);ok('%s by %s: taken'%(t,me),ev(ot,'COU.taken(K_.%s,0)+""'%t)=='true',tip)
            ev(me,'(()=>{const n=[60,64,67,72,67,64,60,55];n.forEach((k,i)=>setTimeout(()=>{MPL.live(k,.8,"t"+i);setTimeout(()=>MPL.liveOff("t"+i),150);},i*180));setTimeout(()=>{MPL.live(0,.7,"c",{c:[0,"M"]});setTimeout(()=>MPL.liveOff("c"),500);},1600);return 1})()')
            ev(ot,'(()=>{window.HIT=[];const h0=MUS.h0||(MUS.h0=MUS.hit);MUS.hit=(i,s,k,o)=>{HIT.push([k,Math.round(CO.now())]);return h0(i,s,k,o);};return 1})()');time.sleep(2.6);h=json.loads(ev(ot,'MUS.hit=MUS.h0;JSON.stringify(HIT)'));ok('   its notes, in order',[q[0] for q in h][:8]==[60,64,67,72,67,64,60,55] and len(h)>10,h);ok('   drawn: keys or strings move',ev(ot,'COU.stat().RP.length+""')=='1',ev(ot,'USEmus()'))
            ev(me,'(()=>{const S={id:"q1",n:"Test",bpm:120,bars:4,sw:0,k:0,m:"maj",tr:[{i:MPL.on.i,s:MPL.on.s,v:.8,e:MUS.enc(MPL.on.i,[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(j=>[j*MUS.TK,60+j%5,MUS.TK*.8,3]))}]};window.SO=S;return MUS.show(S)+""})()');time.sleep(2.6);a=float(ev(me,'(MPL.on&&MPL.on.show?MPL.on.show.P.beat():-9)+"|"+CO.now()').split('|')[0]);b=json.loads(ev(ot,'JSON.stringify(COU.stat().RP)'));ok('   a whole song, together',b and b[0][4] and abs(b[0][4]-a)<1.2,(a,b));print('    ',ev(me,'MUS.unshow();MPL.leave(true);1'));time.sleep(.9);ok('   he gets up: free',ev(ot,'COU.taken(K_.%s,0)+COU.stat().RP.length+""'%t) in('false0','0'),ev(ot,'USEmus()'))
def diff(x,y):
    x,y=json.loads(x),json.loads(y);return{k:([q for q in x[k] if q not in y[k]],[q for q in y[k] if q not in x[k]]) for k in x if x[k]!=y[k]}
def hostile():
    ev('b','USEat(5,8,5,9)');time.sleep(.5);s0=ev('a','USEsum()');K=json.loads(ev('b','USEkeys()'))
    W=[{'k':K['fridge'],'f':{'type':'wreck'}},{'k':K['mlampf'],'f':{'sw':'<b>'}},{'k':K['mlampf'],'f':{'type':'x','lot':'y','__proto__':1}},{'k':'__proto__','f':{'sw':1}},{'k':'constructor','f':{'sw':1}},{'k':K['tvset'],'f':{'tv':99}},{'k':K['xscreen'],'f':{'lk':{'p':'a9999'}}},{'t':'windows','k':'nix','f':{'op':1}},{'t':'doors','k':'tst|0|2|5|0','f':{'type':'x'}},{'k':K['jukebox'],'f':{'song':1e9}}]
    for w in W:ev('b','CO.send("use",JSON.parse(%s));1'%json.dumps(json.dumps(w)));time.sleep(.12)
    for n,v in [('s|'+K['chair']+'|0','h'),('s|'+K['chair']+'|0','99'),('d|nix',[1,1]),('m|',{'k':K['fridge'],'s':0,'t':0}),('m|',{'k':K['jukebox'],'s':30,'t':0}),('p|'+K['piano'],{'S':{},'t':0}),('l|'+K['fridge'],[1,1]),('f|'+K['fridge']+'|0',1),('x|a',1),(5,5)]:ev('b','CO.send("us",JSON.parse(%s));1'%json.dumps(json.dumps([n,v])));time.sleep(.12)
    time.sleep(.8);s1=ev('a','USEsum()');ok('nonsense changes nothing',s1==s0,diff(s0,s1) or '');s0=s1
    ev('b','window.HOSTILE=[L_(5,8).normalize().negate(),0];fp.p.negate();fp.y=null;1');time.sleep(1.6);ev('b','CO.send("use",{k:K_.mlampf,f:{sw:state.items[K_.mlampf].sw?0:1}});CO.send("us",["d|tst|0|2|5|0",[1,1]]);1');time.sleep(.7);s1=ev('a','USEsum()');ok('nothing from far away',s1==s0,diff(s0,s1) or '');ev('b','window.HOSTILE=null;USEat(5,8,5,9)');time.sleep(1.6)
    n=ev('a','(()=>{window.NCH=0;window.NC0=window.NC1=0;const f=COW.on.mlampf;COW.on.mlampf=(...a)=>{NCH++;NC1=performance.now();NC0=NC0||NC1;return f(...a);};return 1})()');ev('b','for(let i=0;i<400;i++)CO.send("use",{k:K_.mlampf,f:{sw:i%2}});1');time.sleep(1.2);c=json.loads(ev('a','JSON.stringify([NCH,(NC1-NC0)/1000])'));ok('400 clicks at once: 15 and 10 a second',0<c[0]<=17+10*c[1],c);same('afterwards')
def late():
    ev('a','USEshut();USEdoor("tst|0|2|5|0",2.5,6.3)+USErc()');ev('a','USEo(K_.cupboard,8.3,3.6,.4);const q_=opnAt();if(q_&&!COU.T.has("f|"+K_.cupboard+"|"+q_.i))opnGo(q_);1');time.sleep(.4);ev('a','USEat(5.5,7.2,5.5,6.5,.6);jbStop();jbPick(K_.radio);1');time.sleep(1);print('   left:',ev('a','COU.stat().T.join()+!!JB.play'));ev('b','COV.straight();1');time.sleep(1.5)
    print('   home',ev('b','JSON.stringify([CO.role,here(),COU.T.size,COU.W.length])'));ok('his music stays there',ev('b','(!JB.play)+""')=='true');ok('the guest is gone: nobody in the table',ev('a','COU.stat().W.length+""')=='0');join(False);ev('b','USEat(7.5,3.6,9,3.6)');same('who comes later finds it as it is',1.2);music_late()
def music_late():
    r=[json.loads(ev(w,'USEmus()')) for w in 'ab'];ok('and the song where it is',bool(r[0]['jb'] and r[1]['jb'] and abs((r[0]['clock']-r[0]['jb']['at']*1000)-(r[1]['clock']-r[1]['jb']['at']*1000))<320) ,r)
def more():
    # a cassette: only the host has its song
    ev('a','(()=>{MUS.data().cas.c1={n:"Mine",c:"#ff8800",p:"note",by:"x",song:{id:"c1",n:"Mine",bpm:120,bars:4,sw:0,k:0,m:"maj",tr:[{i:"pno",s:"grand",v:.8,e:MUS.enc("pno",[...Array(16).keys()].map(j=>[j*MUS.TK,60+j%5,MUS.TK*.8,3]))}]}};const r=state.items[K_.jukebox];r.tapes=[["c1","t1"]];r.song=5;jbStop();changed();USEat(3.5,6.95,3.5,6.2,.6);return 1})()')
    ev('b','USEat(3.6,7,3.5,6.2,.6)');time.sleep(1.5);ev('b','jbPick(K_.jukebox);if(state.items[K_.jukebox].song<6)jbPick(K_.jukebox);1');time.sleep(2.2);r=[json.loads(ev(w,'USEmus()')) for w in 'ab'];p=[q['jb'] and q['jb']['at'] is not None and q['clock']-q['jb']['at']*1000 for q in r];ok('a cassette, picked by the guest',bool(p[0] and p[1]) and r[0]['jb']['s']==r[1]['jb']['s']==6 and abs(p[0]-p[1])<320,[p[0] and p[1] and round(p[0]-p[1]),r[0]['jb'],r[1]['jb']])
    ev('a','jbStop();const q_=state.items[K_.jukebox];delete q_.tapes;q_.song=0;changed();1')
    # the lift
    ev('a','(()=>{for(let i=0;i<10;i++)for(let j=5;j<10;j++)state.floors[fk("tst",i,j,1)]={lot:"tst",i,j,l:1,style:Object.keys(FLOOR_BY)[0]};K_.lift=PUT("elevator",5.5,8.5,2);return DONE()})()');time.sleep(3);ev('b','USEkeys();1');ev('a','USEkeys();1')
    print('   ',ev('b','JSON.stringify([state.items[K_.elevator],ELV.plan(state.items[K_.elevator]).stop])'));ev('b','USEat(5.5,7.2,5.5,8.5,1)');time.sleep(.6);ev('b','ELV.press(state.items[K_.elevator],1);1');
    for i in range(14):
        time.sleep(1);r=[ev(w,'JSON.stringify([...ELV.C.values()].map(c=>[c.m,c.ph]))') for w in 'ab']
        if r[0]==r[1] and '[[1,"still"' in r[0]:break
    ok('the lift, called by the guest',r[0]==r[1] and '[[1' in r[0],r)
    # nobody at home
    ev('b','USEo(K_.mlampf,2.4,7.2,.85)');time.sleep(.7);r=json.loads(ev('b','(()=>{const h=CO.P.get("h"),x=h.here,a=J1_();h.here=0;USErc();h.here=x;return JSON.stringify([a,J1_(),TOASTS.slice(-1)[0]])})()'.replace('J1_()','JSON.stringify(state.items[K_.mlampf])')));ok('the host is away: nothing changes, he is told',r[0]==r[1] and 'is away' in (r[2] or ''),r)
    ok('the fountain asks a guest for no coin','Coin' not in ev('b','USEo(K_.ftplaza,5,14.9,.3);USEtip()'));same('more')
def line(ms,jit,loss):
    for w in 'ab':ev(w,'LINE_WIRE.ms=%s;LINE_WIRE.jit=%s;LINE_WIRE.loss=%s;1'%(ms,jit,loss))
if __name__=='__main__':
    P=dict(join=join,again=lambda:join(False),click=click,doors=doors,seats=seats,music=music,play=play,hostile=hostile,late=late,more=more,bad=lambda:line(150,60,.33),good=lambda:line(30,10,0))
    for p in A or ['join','click','doors','seats','music','play','hostile','more','late','bad','click','doors','seats','music','play','good']:t=time.time();print('==',p,flush=True);P[p]();print('   %.0f s'%(time.time()-t),flush=True)
    for w in 'ab':print(w,[e for e in post(w,'errs').split('\n') if '404' not in e],ev(w,'JSON.stringify(COW.stat())')[:260])
    print('ALL WELL' if not bad else '%d WRONG'%bad)
