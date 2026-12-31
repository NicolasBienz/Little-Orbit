"""Drives the car into a pole with the real W key (after lot.js, sun.js, and window.PLSET): speed, how far it gets, whether pole and wires shake. argv[1] a picture"""
import json,subprocess,sys
def post(p,b=''):return subprocess.run(['curl','-s','-m','90','-X','POST','--data-binary','@-','localhost:8771/%s'%p],input=b.encode(),capture_output=True).stdout
ev=lambda js:post('eval',js).decode().strip()
def hand(L):
    r=post('hand',json.dumps(L)).decode().strip()
    if r!='ok':print('  hand:',r[:300])
for s in 'mwct':
    print(ev('''(()=>{try{if(CAR.on)carDrop();for(const k in state.items)if(state.items[k].type==='beetle')delete state.items[k];window.PLS="%s";PLSET();const r=Object.values(PLINE.all())[0],p=vec_(r.n[r.n.length>2?1:0]),e=basisAt(p);let b=null;for(let a=0;a<72&&!b;a++){const d=e[0].clone().multiplyScalar(Math.cos(a*.0873)).addScaledVector(e[1],Math.sin(a*.0873)),q=p.clone().addScaledVector(d,9.5/R).normalize();let ok=1;for(let i=2;i<14;i++){const w=new V3().crossVectors(p,d);for(const u of[-1,-.5,0,.5,1]){const z=p.clone().addScaledVector(d,i*.85/R).addScaledVector(w,u/R).normalize();LIV.me=1;if(waterDist(z)<1.6||fpBlocked(z,.2)>0)ok=0;LIV.me=0;}}if(ok)b=q;}if(!b)return'no way';window.POLE=p;
const t='beetle',f=p.clone().sub(b);f.addScaledVector(b,-f.dot(b)).normalize();state.items.tcar={type:t,p:b.toArray(),f:f.toArray()};rebuild();commit();if(!fp)enterFP(b,p);fp.p.copy(b.clone().addScaledVector(new V3().crossVectors(b,f),1.5/R).normalize());window.SHK=0;return t;}catch(x){return x.stack}})()'''%s),end=' ')
    ev('STEP(6,.05);1');print(ev('carEnter("tcar")'),end=' ');ev('{const r=composer.render;composer.render=()=>{};for(let i=0;i<90&&CAR.on&&CAR.on.ph!=="drive";i++)STEP(1,.05);composer.render=r;}1')
    ev('window.VM=0;window.SHK=0;if(!window.HK){window.HK=1;const h=PLINE.hit;PLINE.hit=(...a)=>{SHK=Math.max(SHK,a[1]);return h(...a);}}window.R1=composer.render;window.TR=[];composer.render=()=>{VM=Math.max(VM,Math.abs(CAR.v));const X=new V3().crossVectors(CAR.p,CAR.f),q=POLE.clone().sub(CAR.p);TR.push([+(q.dot(X)*R).toFixed(2),+(q.dot(CAR.f)*R).toFixed(2)])};1')
    hand([['keydown','w'],['step',85],['keyup','w'],['step',2]])
    r=ev('composer.render=R1;JSON.stringify({ph:CAR.on&&CAR.on.ph,top:+VM.toFixed(1),v:+CAR.v.toFixed(2),dist:+(CAR.p.angleTo(POLE)*R).toFixed(2),hit:+SHK.toFixed(2),tr:TR.filter((a,i)=>i%8===0).join(' '),wires:+PLINE.U.uH.value.w.toFixed(2)})');q=json.loads(r);print('ok  ' if q['hit']>0 and q['dist']>.5 else 'LOOK',s,r)
    if s=='m' and len(sys.argv)>1:ev('STEP(1,.02);1');open(sys.argv[1],'wb').write(post('shot'))
ev('if(CAR.on)carDrop();delete state.items.tcar;rebuild();commit();1');print(post('errs').decode()[-160:])
