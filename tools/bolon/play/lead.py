from start import *
# the shift leader: stand in the room, look at what wants doing, right click sends the nearest; R = a break for the most tired one
import sys
SLOW=float(sys.argv[1]) if len(sys.argv)>1 else 0   # seconds he takes to see and decide, each time (about 1.3 for a person)
LV=int(sys.argv[2]) if len(sys.argv)>2 else 200;SK=int(sys.argv[3]) if len(sys.argv)>3 else 0   # points at the restaurant, points in this shift
LAZY=len(sys.argv)>4# lets the food stand and goes to talk to the angry ones himself
ev('(BRC.S().sk=BRC.S().sk||{}).lead=%d;1'%SK);begin('food','Shift leader',LV);log=dict(sent=0,late=0,busy=0,talk=0,brk=0);sh=0;print(go('BRR&&BOL.spots.food?PM()[0]&&PM()[0].p:null','food',4))
Q='''JSON.stringify((()=>{const S=BRC.on;if(!S||!S.x||!S.x.W)return null;const x=S.x;return{j:x.J.map((j,i)=>({i,k:j.k,w:j.w?j.w.d.n:0,t:+j.t.toFixed(1)})),w:x.W.map(w=>[w.d.n,w.job?w.job.k:w.rest?'rest':'free',+w.en.toFixed(2)]),g:x.G.map(g=>g.st+(g.up>.5?'!':'')),sel:BRC.sel&&BRC.sel.d&&BRC.sel.d.j?x.J.indexOf(BRC.sel.d.j):-1}})())'''
for i in range(900):
    s=st()
    if not s.get('id'):break
    if s.get('ask'):b=max(range(1,len(s['ask'])),key=lambda j:float(s['ask'][j].split('=')[-1]));print('ask',s['ask'][0],'->',s['ask'][b]);step(16);key(str(b));step(4);continue
    try:q=json.loads(ev(Q))
    except Exception as e:print('!!',e);step(5);continue
    if i%25==0:print(s['t'],'ok',s['ok'],'bad',s['bad'],'stars',s['st'],'earned',s['earn'],q['g'],[(j['k'],j['w'],j['t']) for j in q['j']],q['w'],flush=True)
    fr=[w for w in q['w'] if w[1]=='free'];op=[j for j in q['j'] if not j['w']]
    if sh<3 and s['t']>(20,70,130)[sh]:shot('l%d'%sh);sh+=1
    if fr and min(w[2] for w in fr)<.3 and len(op)<3:key('r');log['brk']+=1;step(3);continue
    if not op or not fr:log['busy']+=1 if op else 0;step(5);continue
    if LAZY:
        c=[j for j in q['j'] if j['k']=='calm' and not j['w']]
        if c:
            P='((BRC.on&&BRC.on.x.J.find(j=>j.k==="calm"&&!j.w))||{g:{}}).g.p'
            try:print('to the angry ones',go(P,'food',1.9),st()['m'][:3])
            except TypeError:continue
            y=ev('JSON.stringify((()=>{const m=PM().find(m=>m.a==="Talk to them");return m?PA(m.m||m.p):null})())')
            if y[:1]=='[':
                a=json.loads(y);pt=float(ev('(()=>{const m=PM().find(m=>m.a==="Talk to them"),v=(m.m||m.p).clone().sub(camera.position),u=camera.position.clone().normalize(),y=v.dot(u),d=camera.getWorldDirection(new THREE.Vector3()).dot(u);return (Math.asin(d)-Math.atan2(y,Math.sqrt(Math.max(0,v.lengthSq()-y*y))))*57.3})()'));turn(a[0],pt);step(2);s2=st();print('  sees',s2['sel'],s2['reach'])
                if log['talk']==0:shot('c0')
                rc();step(5);s3=st()
                if s3.get('ask'):
                    log['talk']+=1;step(20);shot('c%d'%(1+log['talk']%2));b=max(range(1,len(s3['ask'])),key=lambda j:float(s3['ask'][j].split('=')[-1]));key(str(b));step(6);print('  said',s3['ask'][b],[j['k'] for j in json.loads(ev(Q))['j']])
            continue
        op=[j for j in op if j['t']>(44 if j['k'] in('serve','order') else 3)]
        if not op:step(5);continue
    j=max(op,key=lambda j:(j['k']=='calm',j['t']))
    a=json.loads(ev('JSON.stringify((()=>{const m=PM().find(m=>m.d&&m.d.j===BRC.on.x.J[%d]);return m?[...PA(m.p),m.h||0]:null})())'%j['i']))
    if not a:step(3);continue
    if SLOW:step(int(SLOW/.05))
    a=json.loads(ev('JSON.stringify((()=>{const m=PM().find(m=>m.d&&m.d.j===BRC.on.x.J[%d]);return m?[...PA(m.p),m.h||0]:null})())'%j['i']))
    if not a:step(2);continue
    turn(a[0]);step(2);q2=json.loads(ev(Q)) or q
    rc();step(3);q3=json.loads(ev(Q)) or q2;got=[x for x in q3['j'] if x['w']]
    if len([x for x in q2['j'] if x['w']])<len(got):log['sent']+=1
    else:log['late']+=1;(log['late']<8) and print('no send: wanted',j,'looked at',q2['sel'],q2['j'],s.get('reach'))
print(log);print(st());step(20);shot('l9')
