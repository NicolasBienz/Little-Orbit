# a group of the day and the supplier, by real keys and mouse: UP_PORT=.. python3 tools/biz/rush_hand.py rst|hotel|zoo|store|park [0|1 which group] [out prefix for pictures]
# needs lot.js, biz.js, ladder.js (and house.js as window.HOUSE), tools/bolon/play/pl.js in the browser
import sys,os,json
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'../bolon/play'))
from pd import *
import base64
K=sys.argv[1];I=sys.argv[2] if len(sys.argv)>2 else '0';OUT=sys.argv[3] if len(sys.argv)>3 else '/tmp/rush'
def pic(n):
    ev('BL(0);STEP(1);1')
    import subprocess;subprocess.run(['sh',os.path.join(os.path.dirname(__file__),'../items/r.sh'),'shot',OUT+n+'.jpg']);ev('BL(1);1')
def look(js):
    a=json.loads(ev('''JSON.stringify((()=>{const m=%s,u=fp.p,e=camera.position,v=m.clone().sub(e),h=v.dot(u),f=v.clone().addScaledVector(u,-h),d=f.length();f.normalize();const r=new THREE.Vector3().crossVectors(fp.f,u);const c=camera.getWorldDirection(new THREE.Vector3());return[Math.atan2(f.dot(r),f.dot(fp.f))*57.3,(Math.asin(c.dot(u))-Math.atan2(h,d))*57.3]})())'''%js));turn(a[0],a[1]);step(1)
print(ev("LSET('%s')"%K)[:120]);ev("BL(0);fp.tp=false;fp.y=fp.y||0;PUT('phone',%s,0);DONE();LRUN(2);1"%('8.6,8.6' if K in('rst','store') else '9.5,12.5'));do([['move',640,300],['down'],['up']]);ev('document.pointerLockElement||lockPointer();1');step(3)
print(ev("LRUSH('%s',%s)"%(K,I)));step(30);pic('1')
W='''window.HM=()=>NEXT(LTODO().filter(o=>['ask','put','box','sup','pile','set','quiz','tag','pump'].includes(o.k)||/^bell|^eye/.test(o.k)));window.NEXT=L=>{const P=BZV.partyP&&BZV.partyP();if(!P)return L;const D=P.tu,B=L.filter(o=>/^bell/.test(o.k)),A=L.filter(o=>!/^bell/.test(o.k));/* one after the other as he should: bells in their order, tags from the cheapest, a balloon until it's tied, bags before the next pile */if(B.length){if(D.st!=='you'||!D.q)return[{k:'wait',p:B[0].p,m:B[1].m,name:'bells',tx:'Listen'}];return[B[D.q[D.i]]];}const o=A.find(o=>o.k==='pump'&&o.pr!=null)||A.find(o=>o.k==='tag'&&P.so.every(q=>q.d||q.p>=P.so.find(z=>nameOf(z.k)===o.name).p-1e-6))||A.find(o=>o.k==='quiz'&&(m=>m&&m.n===o.name)(BZV.B[0].sh.find(m=>BZV.head(m.p,2.2).distanceTo(o.m)<.1)))||A.find(o=>o.k==='set')||A[0];return o?[o]:[];};window.RWAY=(p,q)=>{const V=RSL.on&&RSL.V||BZV.B[0],w=V.way({p:fp.p.clone().multiplyScalar(R+fp.y)},{p});return (w||[]).map(a=>a[0].toArray())};1'''
ev(W+";$('menuWrap').hidden=true;document.pointerLockElement||lockPointer();1");step(2);n=0;done=[]
while n<110:
    n+=1;L=json.loads(ev('JSON.stringify(HM().map(o=>[o.k,o.name,o.tx]))'))
    if not L:break
    w=json.loads(ev('JSON.stringify(RWAY(HM()[0].p))'))
    for i,q in enumerate(w):walk('new THREE.Vector3(%f,%f,%f).multiplyScalar(R+fp.y)'%tuple(q),.5 if i<len(w)-1 else .8,8) if ev('fp.p.clone().multiplyScalar(R+fp.y).distanceTo(HM()[0].p)>1').lower()=='true' else 0
    if ev('fp.p.clone().multiplyScalar(R+fp.y).distanceTo(HM()[0].p)>1.6').lower()=='true':print('stuck, put there');ev('fp.p.copy(HM()[0].p).normalize();fp.y=BZV.B[0]?BZV.B[0].floor(fp.p):fp.y;lastP.copy(fp.p);1');step(2)
    look('(HM()[0]||{m:fp.p.clone().multiplyScalar(R+1.5)}).m');tip=ev("$('bpTip').innerText.replace(/\\s+/g,' ')")
    if n==2:pic('3')
    if L[0][0]=='wait' or L[0][2]=='Not full yet' or L[0][0]=='eyec':
        step(6);continue
    rc();step(2 if L[0][0][:4] in('bell','pump') else 6)
    if ev("!$('pwPick')||$('pwPick').hidden").lower()=='false':
        pic('2');step(8);do([['key','1']]);step(8)
        ev('document.pointerLockElement||lockPointer();1')
    done.append((L[0],tip));print(L[0],tip,flush=True)
print(ev('JSON.stringify(profile.bzg.r)'));pic('4')
