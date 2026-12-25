# cloud.py SAVE.json [PORT]   the same save in a browser and in a Claude account (a stand-in, kept in the page's own storage under 'fake-cloud'), one of them earlier or later than the other: who wins?
# SAVE.json comes from old.sh. Every case: load, wait for the account, press Play, look who won (marked by the planet's name) and whether everything is there.
import json,sys,urllib.request,copy,os,time
SAVE=sys.argv[1];PORT=sys.argv[2] if len(sys.argv)>2 else os.environ.get('UP_PORT','8771');ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def post(p,b,t=280):return urllib.request.urlopen(urllib.request.Request(f'http://localhost:{PORT}/{p}',data=b.encode()),timeout=t).read().decode()
S0=json.load(open(SAVE));KEEP=('neon-orbit-profile','neon-orbit-worlds-v1','neon-orbit-newhome-v1');S0={k:v for k,v in S0.items() if not k.endswith('-settings')}
FAKE=r"""(()=>{const K='fake-cloud',rd=()=>{try{return JSON.parse(localStorage.getItem(K)||'{}');}catch(e){return{};}},wr=o=>localStorage.setItem(K,JSON.stringify(o)),L=[];
const snap=path=>({docs:Object.entries(rd()).filter(([k])=>k.startsWith(path+'/')&&!k.slice(path.length+1).includes('/')).map(([k,v])=>({id:k.slice(path.length+1),data:()=>JSON.parse(JSON.stringify(v))})),metadata:{fromCache:false}});
const tell=p=>L.forEach(l=>{if(p.startsWith(l.p+'/'))setTimeout(()=>l.f(snap(l.p)),30);});
const col=p=>({onSnapshot:(f)=>{const l={p,f};L.push(l);setTimeout(()=>f(snap(p)),window.__late||60);return()=>L.splice(L.indexOf(l),1);},doc:i=>doc(p+'/'+i),get:async()=>snap(p),where(){return this;},orderBy(){return this;},limit(){return this;}});
const doc=p=>({set:async d=>{const o=rd();o[p]=JSON.parse(JSON.stringify(d));wr(o);(window.__sets=window.__sets||[]).push(p);tell(p);},delete:async()=>{const o=rd();delete o[p];wr(o);tell(p);},get:async()=>{const d=rd()[p];return{exists:!!d,id:p.split('/').pop(),data:()=>d};},onSnapshot:f=>{setTimeout(()=>{const d=rd()[p];f({exists:!!d,data:()=>d});},60);return()=>{};}});
const s0=Storage.prototype.setItem;window.__tr=[];Storage.prototype.setItem=function(k,v){if(/profile$|newhome/.test(k)&&window.__tr.length<14&&this===localStorage){const m=/"savedAt":(\d+)/.exec(v);window.__tr.push(k.slice(-14)+' age h '+(m?((Date.now()-m[1])/36e5).toFixed(2):'?')+' t '+performance.now().toFixed(0)+' '+(new Error().stack||'').split('\n').slice(2,9).map(l=>l.trim().split(' ')[1]).join('<'));}return s0.call(this,k,v);};
window.claude={use:async n=>n==='db'?{collection:col,doc}:n==='user'?{id:async()=>'u1',profiles:async()=>({})}:null};})();"""
def game(name,at,rs=None,save=None,gid='g1'):
    """the save with this name on its planet and this date"""
    s=copy.deepcopy(save or S0);n=json.loads(s[KEEP[2]]);n['name']=name;n['savedAt']=at;s[KEEP[2]]=json.dumps(n);p=json.loads(s[KEEP[0]]);p['savedAt']=at;p['diaryNotes']={'nhome':name};p['gid']=gid
    if rs:p['rs']=rs
    s[KEEP[0]]=json.dumps(p);w=json.loads(s[KEEP[1]])
    for x in w['worlds'].values():x['savedAt']=at
    s[KEEP[1]]=json.dumps(w);return s
def account(s):
    out={};pay=lambda st:dict(name=st.get('name','World'),size=st['size'],theme=st.get('theme','earth'),credits=0,savedAt=st['savedAt'],data=json.dumps(st))
    for k,w in json.loads(s[KEEP[1]])['worlds'].items():out[f'data/users/u1/w{k}']=pay(w)
    out['data/users/u1/nhome']=pay(json.loads(s[KEEP[2]]));p=json.loads(s[KEEP[0]]);out['data/users/u1/profile']=dict(p=s[KEEP[0]],savedAt=p['savedAt']);return out
now=int(time.time()*1000);H=3600e3
CASES=[('a new browser, the save only in the account',{},game('ACC',now-5*H),'ACC'),('the browser is later',game('BRO',now-1*H),game('ACC',now-30*H),'BRO'),('the account is later',game('BRO',now-30*H),game('ACC',now-1*H),'ACC'),
 ('the account was brought back from an older save (rs), its date is earlier',game('BRO',now-1*H),game('ACC',now-30*H,now-2*H),'ACC'),('another game in the account, played later: it comes in, the one here is kept',game('BRO',now-30*H,gid='g2'),game('ACC',now-1*H),'ACC'),
 ('the account is empty',game('BRO',now-1*H),None,'BRO')]
want=os.environ.get('CASE');bad=0
SEE="""(()=>{const c=JSON.parse(localStorage.getItem('fake-cloud')||'{}'),h=JSON.parse(localStorage.getItem('neon-orbit-newhome-v1')||'{}');let a=null;try{a=JSON.parse(c['data/users/u1/nhome'].data);}catch(e){}return JSON.stringify({here:here(),name:state.name,note:(profile.diaryNotes||{}).nhome,lots:Object.keys(state.lots).length,walls:Object.keys(state.walls).length,items:Object.keys(state.items).length,old:Object.values(state.walls).filter(w=>['plank','stone','tudor'].includes(w.style)).length,skills:Object.keys(profile.skills||{}).length,credits:profile.credits,browser:h.name,account:a&&a.name,accItems:a&&Object.keys(a.items).length,ready:cloudReady,docs:Object.keys(c).map(k=>k.split('/').pop()).join(' ')});})()"""
for i,(n,bro,acc,win) in enumerate(CASES):
    if want and str(i) not in want:continue
    d={'__init':FAKE,**bro}
    if acc:d['fake-cloud']=json.dumps(account(acc))
    f=f'/tmp/cloudcase{PORT}.json';open(f,'w').write(json.dumps(d));r=post('restore',f)
    if os.environ.get('TRACE'):print(r,post('page','JSON.stringify(window.__tr)'));continue
    if 'ready' not in r:print(n,r);bad+=1;continue
    post('eval',open(ROOT+'/tools/worlds/go.js').read());post('eval',open(ROOT+'/tools/saves/check.js').read());post('eval','NODRAW(60)');time.sleep(1.5);pl=post('eval','SVPLAY()');post('eval','NODRAW(100)');time.sleep(4);post('eval','save();saveProfile();NODRAW(40)');time.sleep(4);q=json.loads(post('eval',SEE))
    ok=q['name']==win and q['note']==win and q['walls']>400 and q['old']==0 and q['browser']==win and q['account']==win and q['items']==q['accItems'] and (not n.startswith('another game') or sum('bak-' in x for x in q['docs'].split())>=3);bad+=not ok;print('ok   ' if ok else 'WRONG',n,'|',pl,'|',json.dumps(q),flush=True)
if not want or 'T' in want:
    f=f'/tmp/cloudcase{PORT}.json';open(f,'w').write(json.dumps({'__init':FAKE,**game('BRO',now-5*H),'fake-cloud':json.dumps(account(game('BRO',now-5*H)))}));post('restore',f)
    post('eval',open(ROOT+'/tools/worlds/go.js').read());post('eval',open(ROOT+'/tools/saves/check.js').read());post('eval','NODRAW(60)');time.sleep(3)
    # the other computer saves something newer
    post('page','window.__new='+json.dumps(json.dumps(account(game('NEW',int(time.time()*1000)+6*60000))))+';1')
    post('page',"(async()=>{const D=JSON.parse(window.__new),db=await claude.use('db');for(const k in D)await db.doc(k).set(D[k]);return 1})()");time.sleep(1.5)
    post('eval','NODRAW(60);saveProfile();save();commit()');time.sleep(4);mid=json.loads(post('eval',SEE));pl=post('eval','SVPLAY()');post('eval','NODRAW(60)');time.sleep(4);q=json.loads(post('eval',SEE));ok=mid['account']=='NEW' and q['name']=='NEW' and q['browser']=='NEW' and q['account']=='NEW' and q['note']=='NEW';bad+=not ok
    print('ok   ' if ok else 'WRONG','left on the title while the game goes on elsewhere |',pl,'|',json.dumps(q))
print('ALL OK' if not bad else f'{bad} WRONG')
