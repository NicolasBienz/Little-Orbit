# the player's diner by hand, alone or with a few workers (real mouse and keys, player's browser at 8772): python3 hand.py [seconds] [staff json] [bag]
# PLAN=1: from a bare room and ₵1,000 to five stars, buying what he can pay for (plan.js); MAXT = real seconds at most
# KEEP=1: the diner as it stands in the save, nothing stocked or opened for him (after tools/worlds/new/bhand.py)
# needs a new game at home with tools/items/lot.js and house.js loaded, then tools/bolon/play/pl.js, start.js. Looks where the marks are, walks round things as the guests do, right click, picks Cook in the menu, plays on.
import sys,os,json,time
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'../../bolon/play'))
from pd import *
SECS=float(sys.argv[1]) if len(sys.argv)>1 else 300;STAFF=sys.argv[2] if len(sys.argv)>2 else '{}';BAG=sys.argv[3] if len(sys.argv)>3 else '30'
do([['move',640,300]])
if os.environ.get('KEEP') is None:print(ev('START(%s,{food:%s,bag:%s})'%(STAFF,'60' if 'cook' in STAFF else '0',BAG)))
print(ev('''fp.tp=false;window.DNW=q=>{const V=RSL.V,p=q.q||q.p,w=V.way({p:fp.p.clone().multiplyScalar(R+fp.y)},{p});return w.map(a=>a[0].toArray())};
window.DNT=()=>{const P=['serve','give','calm','order','fetch','cook','clear','wash','greet','talk'],L=(RSL.todo||[]).slice().sort((a,b)=>P.indexOf(a.k)-P.indexOf(b.k));return L};
window.DNS=()=>{const o=rslReach(),t=$('bpTip');return JSON.stringify({act:!!RSL.act,car:RSL.carry&&RSL.carry.k,hs:fp.hs&&fp.hs.k,dlg:!!dlg,inv:mousePanel(),r:o&&o.k,L:DNT().map(o=>[o.k,o.id||'']),d:rslSave().day,s:rslStars(),cr:state.credits,t:t&&t.classList.contains('on')?t.innerText.replace(/\\n+/g,' · '):''})};1'''))
if os.environ.get('KEEP') is None:ev('fp.p.copy(L_(5,6.4).normalize());fp.y=RSL.V.floor(fp.p);lastP.copy(fp.p);lockPointer();1');step(4);print('mouse',ev('!!document.pointerLockElement'));step(4)
T=0;log=[];did={};miss={};t0=time.time()
def adv(s):
    global T;step(int(s/.05));T+=s
def S():
    r=ev('DNS()')
    if 'EXC' in r:sys.exit(r[:400])
    try:return json.loads(r)
    except Exception:sys.exit('!! '+r[:300])
def goto(i):
    global T
    w=json.loads(ev('JSON.stringify(DNW(DNT()[%d]))'%i) or '[]')
    for k,q in enumerate(w):
        a=walk('new THREE.Vector3(%f,%f,%f).multiplyScalar(R+fp.y)'%tuple(q),.45 if k<len(w)-1 else .7,7,True);T+=a[1]
def look(js):
    a=json.loads(ev('''JSON.stringify((()=>{const m=%s,u=fp.p,e=camera.position,v=m.clone().sub(e),h=v.dot(u),f=v.clone().addScaledVector(u,-h),d=f.length();f.normalize();const r=new THREE.Vector3().crossVectors(fp.f,u);const c=camera.getWorldDirection(new THREE.Vector3());return[Math.atan2(f.dot(r),f.dot(fp.f))*57.3,(Math.asin(c.dot(u))-Math.atan2(h,d))*57.3]})())'''%js));turn(a[0],a[1]);step(1)
def lock():
    if ev('!document.pointerLockElement&&!mousePanel()&&!dlg')=='true':do([['move',640,300],['down'],['up']]);ev('document.pointerLockElement||lockPointer();1');step(1)
PLAN=os.environ.get('PLAN')
if PLAN:print(ev(open(os.path.join(os.path.dirname(__file__),'plan.js')).read()),flush=True)
MAXT=float(os.environ.get('MAXT','1500'))
while T<SECS and time.time()-t0<MAXT:
    if PLAN:
        o=ev('PLANNER(%g)'%T)
        if o.strip():print(o,flush=True)
        if o.startswith('FIVE') or 'EXC' in o[:9]:break
    s=S()
    if s.get('dlg'):did['dlg']=did.get('dlg',0)+1;rc();adv(.4);continue
    if s.get('hs'):adv(1);did['film s']=did.get('film s',0)+1;continue
    if s.get('act'):adv(.3);continue
    if s.get('inv'):
        b=json.loads(ev('''JSON.stringify([...document.querySelectorAll('#invItem button')].filter(e=>e.offsetWidth&&/Cook|Craft|Make/.test(e.innerText)).map(e=>{const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2,e.innerText,e.disabled]}))''') or '[]')
        if b and not b[0][3]:do([['click',b[0][0],b[0][1]]]);did['cook']=did.get('cook',0)+1;print(round(T),'cooks',s['L'][:1],b[0][2]);adv(.5)
        else:print(round(T),'no button',b);did['nobtn']=did.get('nobtn',0)+1;do([['key','Escape']]);adv(.4)
        do([['move',640,300]]);
        if S().get('inv'):do([['key','Escape']]);adv(.4)
        lock()
        continue
    if not s['L']:adv(.5);did['idle .5s']=did.get('idle .5s',0)+1;continue
    lock();i=0;k=s['L'][0][0]
    goto(i);look('(DNT()[0]||{m:fp.p.clone().multiplyScalar(R+1.5)}).m');q=S()
    if os.environ.get('V'):print(round(T),k,ev('RSL.V?fp.p.clone().multiplyScalar(R+fp.y).distanceTo((DNT()[0]||{p:fp.p}).p).toFixed(1)+" "+DNT().map(o=>o.k).join():""'),q.get('t'),q.get('r'))
    if q.get('r')!=k:
        miss[k+'>'+str(q.get('r'))]=miss.get(k+'>'+str(q.get('r')),0)+1
        if q.get('r') is None or q.get('r')=='till':adv(.3);continue
    rc();adv(.25);did[k]=did.get(k,0)+1
    if len(log)<400:log.append((round(T),k,q.get('t')))
s=S();print('T',round(T),'did',did,'missed',miss);print(json.dumps(s['d']),s['s'],s['cr'])
for l in log[:int(os.environ.get('LOG','14'))]:print(l)
print(ev('(window.__err||[]).slice(-3)+""'))
if PLAN:
    import base64
    for i in range(int(ev('PICS.length'))):
        n,d=json.loads(ev('JSON.stringify(PICS[%d])'%i));open('/tmp/diner-%d-%s.jpg'%(i,n.replace(' ','-')),'wb').write(base64.b64decode(d.split(',')[1]));print('picture',i,n)
