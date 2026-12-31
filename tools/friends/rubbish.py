"""Rubbish over the line (tools/friends/rubbish.js has the records): a real guest on a real visit gets them one by one, then the parcel again and again, then he himself floods the host.
   python3 -u tools/friends/serve.py WEB PORT &        python3 -u tools/friends/rubbish.py PORT [setup]        ends 'ALL OK' or 'WRONG'"""
import sys
ARG=sys.argv[2:];src=open(__file__.replace('rubbish.py','visit.py'),encoding='utf-8').read();sys.argv=[__file__,sys.argv[1],'none'];exec(compile(src[:src.index('@case')],'visit.py','exec'))
RUB=open(f'{ROOT}/tools/friends/rubbish.js',encoding='utf-8').read();ok=[]
if'setup'in ARG:setup()
a(RUB);b(RUB);a("window._l0=FRDlot(fp.p.clone().applyAxisAngle(fp.f.clone().cross(fp.p).normalize(),14/R).toArray());1");live();B=before();ok.append(visit());out()
L=a("Object.keys(state.lots).find(k=>state.lots[k])");say('   the lot the rubbish goes on:',L,b(f"!!state.lots['{L}']"))
b("""window.FEED=(t,k,r)=>{const K=CO.K.ch,E=[],e0=console.error;console.error=(...q)=>E.push(q.map(x=>x&&x.message||x&&x.type||String(x)).join(' ').slice(0,160));FRDlive(0);let ms=0,got='refused';
 try{const d=K.clean(JSON.parse(JSON.stringify({n:COW.next,c:[[t,k,r]]})));got=d&&d.c.length?'taken':'refused';if(d){const n=COW.next;K.do(d);renderer.render=()=>{};for(let i=0;i<14;i++){const t0=performance.now();STEP(1,.05);ms=Math.max(ms,performance.now()-t0);}COW.next=n;}}catch(e){E.push('THROWN '+e.message);}finally{renderer.render=window.LIVE_R||renderer.render;console.error=e0;}return JSON.stringify([got,Math.round(ms),E.slice(0,3)]);};1""")
N=int(b('RUB.nasty.length'));worst=0
for i in range(N):
    q=json.loads(b(f"(()=>{{const [t,k0,r0,why]=RUB.nasty[{i}],fit=v=>JSON.parse(JSON.stringify(v).replaceAll('\"r1\"','\"{L}\"')),k=t==='*'?k0:k0.replace('r1','{L}');window._u=[t,k];window._was=JSON.stringify(t==='*'?state[k]:(state[t]||{{}})[k]);return FEED(t,k,fit(r0)).slice(0,-1)+','+JSON.stringify(why)+']'}})()"))
    back=json.loads(b("FEED(_u[0],_u[1],_was===undefined?null:JSON.parse(_was))"));good=q[1]<1500 and not[e for e in q[2]+back[2]if'THROWN'in e]and b('CO.st')=='there';ok.append(good);worst=max(worst,q[1]);say('  ' if good else '   WRONG',q[3],'·',q[0],q[1],'ms',q[2]or'',back[2]or'')
live();time.sleep(1.5);a('FRDsend();1');time.sleep(.6);d=b('FRDdiff()').strip("'");say('   taken back again, differences:',repr(d[:400]),'· slowest frame',worst,'ms');ok.append(not d)
# the parcel, five more times: not even looked at
a("window._pl=COW.pack();for(let i=0;i<5;i++)CO.send('pl',_pl,{to:'1'});1");b("window._op=0;{const f=COW.open;COW.open=(...q)=>{window._op++;return f(...q)}}1");a("for(let i=0;i<5;i++)CO.send('pl',_pl,{to:'1'});1");time.sleep(2);q=b("[_op,CO.st,here(),COV.on].join(' ')");say('   ten more parcels: opened',q);ok.append(q=='0 there friend true')
# a guest who floods: the host does each kind now and then, and the last one counts
a("window._c={};for(const k of['look','here','rk','want']){const K=CO.K[k],f=K.do;K.do=(...q)=>{_c[k]=(_c[k]||0)+1;return f(...q)};}window._pk=0;{const f=COW.pack;COW.pack=(...q)=>{window._pk++;return f(...q)}}1")
b("{const l=COP.myLook?COP.myLook():{};for(let i=0;i<60;i++){CO.send('look',{...l,q:i});CO.send('here',1);CO.send('want',1);CO.send('rk',{rk:{p:RUB.d(),f:[0,0,1],v:3,l:null}});}window._rk=RUB.d();CO.send('rk',{rk:{p:_rk,f:[0,0,1],v:4,l:null}});}1")
time.sleep(4);q=a("JSON.stringify([_c,_pk,CO.P.get('1')&&CO.P.get('1').rk])");r=json.loads(q);want=json.loads(b('JSON.stringify(_rk)'));say('   sixty of each at once: done',q,'· the last rocket place was',want);ok+=[r[0].get('look',0)<=14,r[0].get('here',0)<=20,r[0].get('want',0)<=2,r[2]is not None and max(abs(x-y)for x,y in zip(r[2]['p'],want))<1e-3]
# texts and names
b("CO.send('look',{model:'\\u0001https://example.invalid/x',skin:'red;background:url(//x)'});CO.send('say','<img src=x onerror=alert(1)> //example.invalid');1");time.sleep(1.5);say('   at the host:',a("JSON.stringify([CO.P.get('1').l,CO.log.slice(-1)])")[:300]);h=a("document.body.innerHTML.includes('example.invalid/x')||!!document.querySelector('img[src=\"x\"]')");ok.append(h!='true')
b('CO.home()');r=after(B);a('undo();1');r=errs()and r;still();say('ALL OK' if r and all(ok) else 'WRONG '+str([i for i,x in enumerate(ok)if not x])+str(r))
