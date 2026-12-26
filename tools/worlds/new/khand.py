"""the kitchen and the till by hand: python3 khand.py mid at=microwave,.7 rc 'css=.cIcon[data-c="f_popcorn"]' 'css=#invItemCraft' step=20 pic (at=<item type>,<height aimed at>; key= step= js=)"""
import sys;A=sys.argv[1:];sys.argv=['x',__import__('os').environ.get('UP_PORT','8772')]
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from first import *
blind(1);do(*[['let',k] for k in ['w','a','s','d','Shift']]);ev('MAN.goal=()=>{};MAN.keys={};1')
for a in A:
    c,_,v=a.partition('=')
    if c=='js':say(ev(v))
    elif c=='mid':do(['move',640,300])
    elif c=='at':say(ev('''(()=>{const k=Object.keys(state.items).find(k=>state.items[k].type===%s||k===window[%s]),o=objs.items.get(k);o.updateWorldMatrix(true,true);const c=o.getWorldPosition(new THREE.Vector3()),p=o.localToWorld(new THREE.Vector3(0,0,1.35));fp.p.copy(p).normalize();fp.y=RSL.V?RSL.V.floor(fp.p):null;fp.vy=0;lastP&&lastP.copy(fp.p);STEP(5,.05);const T=c.clone().normalize().multiplyScalar(c.length()+%s);for(let i=0;i<8;i++){const u=fp.p,v=T.clone().sub(camera.position),h=v.dot(u);v.addScaledVector(u,-h);fp.f.copy(v).normalize();fp.pitch=Math.atan2(h,v.length());STEP(4,.05);}return $("bpTip").innerText.replace(/\\n+/g," / ")+" | "+(useAim()||{}).k})()'''%(json.dumps(v.split(',')[0]),json.dumps(v.split(',')[0]),(v.split(',')+['.8'])[1])))
    elif c=='rc':do(['down','right'],['up','right']);ev('STEP(10,.05);1')
    elif c=='key':do(['key',v]);ev('STEP(10,.05);1')
    elif c=='css':
        q=J("(()=>{const e=[...document.querySelectorAll(%s)].filter(e=>e.offsetWidth)[0];if(!e)return 0;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return JSON.stringify([r.x+r.width/2,r.y+r.height/2,e.innerText])})()"%json.dumps(v));say(v,q)
        if q:say(do(['move',q[0],q[1],3],['down'],['up'])[:200]);ev('STEP(10,.05);1')
    elif c=='step':ev('STEP(%d,.05);1'%(float(v)*20))
    elif c=='pic':blind(0);pic('k')
    say(' ',a[:40],'→',ev('[...document.querySelectorAll(".toast")].map(e=>e.textContent).join(" / ")+" · act "+!!RSL.act+" hs "+(fp&&fp.hs&&fp.hs.k)+" carry "+(RSL.carry&&RSL.carry.k)+" bag "+JSON.stringify(Object.fromEntries(Object.entries(profile.res).filter(([k,v])=>v&&/^f/.test(k))))+" ₵"+(state.credits|0)'))
