"""python3 harvest.py [minutes]: waits so long, then walks to every ripe corn and cow and takes it with a right click; prints what he was told and what he has"""
import sys;A=sys.argv[1:];import os;sys.argv=['x',os.environ.get('UP_PORT','8772')]
from first import *
blind(1)
if ev('fp?1:0')!='1':do(['key','b'])
say('walking',ev('!!fp'),ev('state.credits'))
if 'U' in A:mind('''const e=Object.entries(state.items).filter(([k,x])=>x.type==="corn"&&!x.inv).map(([k,x])=>[k,x,objs.items.get(k).getWorldPosition(new THREE.Vector3()).normalize()]).sort((a,b)=>F.D(a[2])-F.D(b[2]))[0];
if(!e){MAN.over="all corn on Inventory";return;}if(!F.walk(e[2],dt,1.5))return;F.stop();F.face(e[2].clone().multiplyScalar(R+.5),dt);if(F.once("tip"+e[0],3))MAN.ev.push(($("bpTip")||{}).innerText||"no tip");if(F.once("u"+e[0],2)&&(MAN.uu=(MAN.uu||0)+1)>1)MAN.out.push(["tap","u"]);''',200);say(quests())
n=int(float(A[0])*60) if A[0]!='0' else 0;t0=ev('MAN.t')
while n>0:ev('for(let i=0;i<40;i++)STEP(1,.25);MAN.t+=10;1');n-=10
say(ev('[...document.querySelectorAll(".toast")].map(e=>e.textContent).join(" / ")+" "+Object.values(state.items).filter(x=>["corn","cow"].includes(x.type)).map(x=>x.type+growP(x,ITEM_BY[x.type].grow).toFixed(1))+" ₵"+(state.credits|0)+" corn "+profile.res.fcorn+" milk "+profile.res.fmilk'))
mind('''const e=Object.entries(state.items).filter(([k,x])=>["corn","cow"].includes(x.type)&&growP(x,ITEM_BY[x.type].grow)>=1&&!(MAN.hb||{})[k]).map(([k,x])=>[k,x,objs.items.get(k).getWorldPosition(new THREE.Vector3()).normalize()]).sort((a,b)=>F.D(a[2])-F.D(b[2]))[0];
if(!e){MAN.over="nothing ripe left";return;}if(!F.walk(e[2],dt,1.5))return;F.stop();F.face(e[2].clone().multiplyScalar(R+.5),dt);if(F.once("tip"+e[0],2))MAN.ev.push(($("bpTip")||{}).innerText||"no tip");if(F.once("hv"+e[0],1.6)){F.use();const h=MAN.hn=MAN.hn||{};if((h[e[0]]=(h[e[0]]||0)+1)>4){(MAN.hb=MAN.hb||{})[e[0]]=1;MAN.ev.push("gives up on "+e[1].type);}}''',240)
say('corn',ev('profile.res.fcorn'),'milk',ev('profile.res.fmilk'),'₵',ev('state.credits|0'),quests())
