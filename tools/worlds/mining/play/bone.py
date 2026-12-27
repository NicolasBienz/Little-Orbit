# something for the museum, dug out by real keys and mouse: UP_PORT=.. python3 tools/worlds/mining/play/bone.py /tmp/bone [take]   (take = one that lies free, by right click; after vclock.js plock.js go.js, small.js, walk.js and tools/bolon/play/pl.js, GOTO('mining',{fresh:1}))
import sys,os,json,subprocess
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+'/../../../bolon/play')
from pd import *
OUT=sys.argv[1]
def pic(n):ev('STEP(2,.05);1');subprocess.run(['sh',H+'/../../../items/pic.sh','renderer.render=window.RR0||renderer.render;VME()',OUT+n+'.jpg'])
def look(p):   # the crosshair on a world point
    for i in range(3):
        a=json.loads(ev("JSON.stringify((()=>{const m=%s,u=fp.p,e=camera.position,v=m.clone().sub(e),h=v.dot(u),f=v.clone().addScaledVector(u,-h),d=f.length();f.normalize();const r=new THREE.Vector3().crossVectors(fp.f,u);return[Math.atan2(f.dot(r),f.dot(fp.f))*57.3,(Math.atan2(h,d)-fp.pitch)*57.3];})())"%p))
        turn(a[0],-a[1])
do([['move',640,360]]);ev("mcS().met=1;profile.res.pickaxe=1;profile.hot[0]='pickaxe';profile.hotSel=0;STEP(3);ATV(1)");ev('document.pointerLockElement||lockPointer();1');print('hands',ev('JSON.stringify([profile.hot,profile.hotSel,MN.lv])'))
print(ev("(()=>{let r='';for(let i=0;i<20;i++){r=MSMALL('bone');if(!MSM.F||(MSM.F.f.g==='Bones')===%s)break;MSM.k=null;}return r+MSM.F.f.id;})()"%('false' if len(sys.argv)>2 else 'true')));step(20);pic('1');t0=float(ev('clock.elapsedTime'))
W=json.loads(ev("JSON.stringify((WAYTO(MSM.F.p,1.6)||[]).map(q=>q.d.clone().multiplyScalar(R+q.y).toArray()))"));print('way',len(W)*.6,'m')
for q in W[2::3]+W[-1:]:walk('new THREE.Vector3(%f,%f,%f)'%tuple(q),.8,5)
print('left',ev('+MSM.F.c.distanceTo(fp.p.clone().multiplyScalar(R+fp.y+.5)).toFixed(2)'));look('MSM.F.c');step(6);pic('2');F=0
ev('window.BONE=MSM.F;1')
for i in range(30):
    if ev('!!BONE.got').lower()=='true':break
    (rc if len(sys.argv)>2 else lc)();step(12);
    if i==2:pic('3')
print('blows',i,'got',ev('BONE.got+" "+BONE.f.id+" hp "+BONE.hp'),'seconds',float(ev('clock.elapsedTime'))-t0);step(10);pic('4');step(60);print(ev("JSON.stringify([window.TL.slice(-4),PW.S('mining').found||0,MSM.k])"))
