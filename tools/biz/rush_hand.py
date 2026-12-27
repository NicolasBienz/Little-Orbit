# a group of the day and the supplier, by real keys and mouse: UP_PORT=.. python3 tools/biz/rush_hand.py rst|hotel|zoo|store|park [0|1 which group] [out prefix for pictures]
# THIRD=hello = what the third task is; HIDE=1 = hides the four flags, HELLO=1 = the group comes at once and is greeted
# needs tools/headless/vclock.js, plock.js, tools/playstyles/quiet.js, lot.js, biz.js, ladder.js (and house.js as window.HOUSE), tools/bolon/play/pl.js in the browser
import sys,os,json
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'../bolon/play'))
from pd import *
import base64
K=sys.argv[1];I=sys.argv[2] if len(sys.argv)>2 else '0';OUT=sys.argv[3] if len(sys.argv)>3 else '/tmp/rush'
def pic(n):
    ev('BL(0);window.QUIET&&QUIET(0);STEP(1);1')
    import subprocess;subprocess.run(['sh',os.path.join(os.path.dirname(__file__),'../items/r.sh'),'shot',OUT+n+'.jpg']);ev('BL(1);window.QUIET&&QUIET(1);1')
def look(js):
    a=json.loads(ev('''JSON.stringify((()=>{const m=%s,u=fp.p,e=camera.position,v=m.clone().sub(e),h=v.dot(u),f=v.clone().addScaledVector(u,-h),d=f.length();f.normalize();const r=new THREE.Vector3().crossVectors(fp.f,u);const c=camera.getWorldDirection(new THREE.Vector3());return[Math.atan2(f.dot(r),f.dot(fp.f))*57.3,(Math.asin(c.dot(u))-Math.atan2(h,d))*57.3]})())'''%js));turn(a[0],a[1]);step(1)
print(ev("LSET('%s')"%K)[:120]);ev("BL(0);fp.tp=false;fp.y=fp.y||0;PUT('phone',%s,0);DONE();LRUN(2);1"%('8.6,8.6' if K in('rst','store') else '9.5,12.5'));do([['move',640,300],['down'],['up']]);ev('document.pointerLockElement||lockPointer();1');step(3)
TH=os.environ.get('THIRD');print(ev("LRUSH('%s',%s)"%(K,I)) if not TH else ev("BZV.rushStart('%s',%s,[...BZV.PTY['%s'][%s].j,'%s']);LRUN(.6);JSON.stringify(profile.bzg.r)"%(K,I,K,I,TH)));ev("{const g=profile.bzg.r.g;if(typeof profile.res[g]==='number'||g==='sticks')profile.res[g]=(profile.res[g]||0)+20;}1");step(30);pic('1')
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
# hiding flags (13n5fd1b): walks to corners of the lot, looks round, right click where the tip offers it. HIDE=1
if os.environ.get('HIDE'):
    for i in range(14):
        if ev("(profile.bzg.r.s.hide||[]).length")=='4':break
        a=i*2.4;walk("(()=>{const V=BZV.B[0],F=LF.get(V.lot),u=F.c,x=new THREE.Vector3(0,1,0).cross(u).normalize(),z=new THREE.Vector3().crossVectors(u,x);return u.clone().multiplyScalar(R).addScaledVector(x,%f).addScaledVector(z,%f).normalize().multiplyScalar(R+fp.y);})()"%(4.2*__import__('math').cos(a),4.2*__import__('math').sin(a)),.7,7)
        turn(40*(i%3),-20);step(9)
        for z in range(8):
            if 'in sight' not in ev("$('bpTip').innerText"):break
            turn(45,0);step(9)
        tip=ev("$('bpTip').innerText.replace(/\\s+/g,' ')");n0=ev("(profile.bzg.r.s.hide||[]).length");rc();step(3);print('flag',tip,n0,'->',ev("(profile.bzg.r.s.hide||[]).length"),ev("TL.slice(-1)+''"),flush=True)
        if i==1:pic('h')
# greeting them as they get off the bus: they come now, he runs from one to the next. HELLO=1
if os.environ.get('HELLO'):
    ev('profile.bzg.r.t=1.5;LRUN(2);1');HL="LTODO().filter(o=>o.k==='hello').sort((a,b)=>a.p.distanceTo(fp.p.clone().multiplyScalar(R))-b.p.distanceTo(fp.p.clone().multiplyScalar(R)))[0]";t=0;pp=0
    while t<90:
        if ev("!!(%s)"%HL).lower()!='true':
            step(10);t+=.5
            if ev("!profile.bzg.r||profile.bzg.r.st==='out'").lower()=='true':break
            continue
        W_=ev("JSON.stringify((RWAY((%s).p)||[]).slice(0,3))"%HL)
        try:W_=json.loads(W_)
        except Exception:W_=[]
        for q in W_[:-1]:walk('new THREE.Vector3(%f,%f,%f).multiplyScalar(R+fp.y)'%tuple(q),.6,3,True);t+=1
        if len(W_)<3:walk("((%s)||{}).p"%HL,1.9,3,True);t+=1
        if ev("!!(%s)"%HL).lower()!='true':continue
        look('((%s)||{m:fp.p.clone().multiplyScalar(R+1.5)}).m'%HL);tip=ev("$('bpTip').innerText.replace(/\\s+/g,' ')");
        if not pp:pp=1;pic('b')
        n0=ev("profile.bzg.r.s.hi||0");rc();step(2);print('hello',tip,n0,'->',ev("profile.bzg.r.s.hi||0"),flush=True)
    print(ev('JSON.stringify(profile.bzg.r)'));pic('o')
