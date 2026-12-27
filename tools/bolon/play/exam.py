# the exams of the hotel and the store, alone, with a real mouse and keys: exam.py hoexam|stexam [seconds to think, each time]
from hot import *
A=sys.argv[1:]+['']*2;ID=A[0] or 'hoexam';TH=float(A[1] or .5);H=ID=='hoexam';AT='hotel' if H else 'store'
begin(AT,'night alone' if H else 'day alone',340);do([['move',640,300]]);step(2)
G='JSON.stringify(Object.fromEntries([...document.querySelectorAll("#brcGame [data-g]")].map(b=>{const r=b.getBoundingClientRect();return[b.dataset.g,[r.x+r.width/2,r.y+r.height/2]]})))'
# what he'd choose, from what he can see and was told
Q='''JSON.stringify((()=>{const S=BRC.on;if(!S||!S.on)return{end:1};const x=S.x,up=%s?BHF.isUp():0;if(x.at){const N=x.cur;if(!N||N.done)return{desk:0,rest:%s?0:!BHM.tl.Q().L.length};if(%s){const f=BHF.rooms.filter(r=>!x.who[r.n]).sort((a,c)=>N.ask.filter(t=>c.tags.includes(t.t)).length-N.ask.filter(t=>a.tags.includes(t.t)).length);return{key:f[0]&&f[0].n};}
 if(N.tst==="pack"){const j=N.gs.map((g,j)=>[g.w,j]).filter(q=>!N.bag.includes(q[1])).sort((a,b)=>b[0]-a[0])[0];return{pack:j?j[1]+1:0};}const d=N.pay-BHM.tl.sum(N)-N.chg;return{coin:[20,10,5,2,1].find(c=>c<=d)||0};}
 if(x.pk){const need=x.A.find(a=>a.st==="told"&&a.g.d===x.pk&&!x.H.includes(a.g));let g=need&&need.g;if(!g&&x.th)g=BHM.goods.find(g=>g.d===x.pk&&g.t.includes(x.th[x.ti%%6][0])&&!x.D.some(d=>d.g===g)&&!x.H.includes(g));return{pick:g?"g:"+g.k:"x"};}
 const M=BRC.marks().map((m,i)=>[m,i]),inR=up?bhfIn(...bhfXZ(BHS.me())):null;const bag=x.B&&BHF.bag.mine(S).find(b=>!b.dn);
 let C=M.filter(([m])=>{if(!m.a)return %s&&up&&/^Room/.test(m.t)&&m.edge&&(!inR||inR.n!=m.t.slice(5));if(m.lift!=null)return m.edge;if(m.down)return true;if(m.ad&&m.a==="What was it again?")return false;if(m.ad&&m.a==="Hand it over")return x.H.includes(m.ad.g);if(m.back||m.rm&&m.t==="Umbrella")return false;if(m.d&&m.d.d&&BHM.q[m.d.d]>=3)return false;if(m.shelf)return x.A.some(a=>a.st==="told"&&a.g.d===m.shelf&&!x.H.includes(a.g))||x.th&&x.ph===2&&x.H.length<1&&BHM.goods.some(g=>g.d===m.shelf&&g.t.includes(x.th[x.ti%%6][0])&&!x.D.some(d=>d.g===g));if(m.pod)return x.H.length;if(m.lin)return x.tw<1&&x.Q.some(j=>!j.r.st.towel);if(m.k==="towel")return x.tw>0;return true;});
 const tr=x.Od&&x.Od.find(o=>o.st==="me");if(tr&&up&&!bag){const c=C.filter(([m])=>m.rm===tr.r);C=c.length?c:[[{t:"Room "+tr.r.n,a:""},-1]];}
 if(bag&&up){const c=C.filter(([m])=>m.rm===bag.r);C=c.length?c:[[{t:"Room "+bag.r.n,a:""},-1]];}
 C=C.map(([m,i])=>({i,t:m.t,a:m.a||"",r:/^Room (\\d+)/.test(m.t)&&!m.a?+m.t.slice(5):0,d:m.p?PA(m.p)[1]:5,k:m.lift!=null?60:m.till?20:0}));C.sort((a,b)=>a.d+a.k-b.d-b.k);return{up,m:C[0]||null};})())'''%(('1','1','1','1') if H else ('0','0','0','0'))
last=-1;idle=0;miss=0;bad={};HI=[];ok0=(0,0)
for i in range(1200):
    s=st()
    if not s.get('id'):break
    if s['t']//15!=last:last=s['t']//15;print(s['t'],'ok',s['ok'],'bad',s['bad'],'stars',s['st'],'earned',s['earn'],'idle',round(idle,1),'missed',miss)
    if s.get('ask'):step(24);key(str(max(range(1,len(s['ask'])),key=lambda j:float(s['ask'][j].split('=')[-1]))));step(4);continue
    if s.get('vb'):verb();continue
    raw=ev(Q)
    try:q=json.loads(raw)
    except Exception:print('!!',raw[:300]);break
    if q.get('end'):break
    HI=(HI+[[q['m']['t'],q['m']['a']] if q.get('m') else {k:v for k,v in q.items() if k!='up'}])[-8:]
    if s['ok']!=ok0[0]:ok0=(s['ok'],s['t'])
    elif s['t']-ok0[1]>25:print('  25 s with nothing done:',HI,ev('JSON.stringify([window.BL&&BL.slice(-6),BRC.sel&&[BRC.sel.t,BRC.sel.a],(BRC.on.x.C||[]).map(c=>[c.d,c.st,c.bad?1:0,c.s]),BHM.q])'));ok0=(s['ok'],s['t'])
    if 'desk' in q:
        if q.get('rest'):key('Escape') if 0 else do([['click',*json.loads(ev(G)).get('x',[640,300])]]);step(4)
        else:idle+=.3;step(6)
        continue
    if 'key' in q or 'pick' in q or 'pack' in q or 'coin' in q:
        if 'pack' in q or 'coin' in q:
            step(int(TH*8));b=json.loads(ev(G))
            if 'pack' in q:key(str(q['pack'])) if q['pack'] else None
            else:
                c=[k for k in b if k.split(':')[-1]==str(q['coin'])]
                if c:do([['click',*b[c[0]]]])
            step(3);continue
        step(int(TH*30));b=json.loads(ev(G))
        if 'key' in q:
            c=[k for k in b if k.split(':')[-1]==str(q['key'])]
            if c:do([['click',*b[c[0]]]])
            else:print('no button',q,list(b)[:12])
        elif q['pick'] in b:do([['click',*b[q['pick']]]])
        step(6);do([['move',640,300]]);continue
    m=q['m']
    if not m:
        idle+=.3;step(6)
        if int(idle/9)!=int((idle-.3)/9):print('  nothing to do, but',ev('JSON.stringify((()=>{const x=BRC.on.x;return{marks:BRC.marks().map(m=>[m.t,m.a||"",m.shelf||0,m.st||0]),C:(x.C||[]).map(c=>[c.d,c.st,c.bad?1:0]),H:(x.H||[]).map(g=>g.k),A:(x.A||[]).map(a=>[a.nm,a.st,a.g.k,a.g.d]),q:H_?0:BHM.q}})())'.replace('H_','1' if H else '0')))
        continue
    step(int(TH*20))
    if m['r']:to('BHF.rooms.find(r=>r.n===%d).p.di.p'%m['r'],.5);step(2);continue
    try:d,T=to('((BRC.on&&BRC.marks().find(m=>m.t===%s&&(m.a||"")===%s))||{}).p'%(json.dumps(m['t']),json.dumps(m['a'])),1.1)
    except Exception as e:print('?',m,str(e)[:80]);step(5);continue
    y=ev('JSON.stringify((()=>{const m=BRC.on&&BRC.marks().find(m=>m.t===%s&&(m.a||"")===%s);return m?PA(m.m||m.p):null})())'%(json.dumps(m['t']),json.dumps(m['a'])))
    if y[:1]=='[':turn(json.loads(y)[0]);step(2)
    s2=st()
    if s2.get('sel'):rc();step(5 if 'rooms' not in m['a'] and 'lobby' not in m['a'] else 22)
    else:
        miss+=1;step(6)
        if miss%6==1:print('  nothing to use at',m,'took',round(T,1),s2.get('reach'))
print('idle',round(idle,1),'missed',miss);print(st())
