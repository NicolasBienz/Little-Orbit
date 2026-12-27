import sys,json;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));A=sys.argv[1:];sys.argv=['x',__import__('os').environ.get('UP_PORT','8772')]
from first import *
ev("window.RR=window.RR||renderer.render;1")
def belt(n=40):ev("const q_=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;try{for(let i=0;i<%d;i++){beltLast=performance.now()-50;beltLoop();}}finally{window.requestAnimationFrame=q_;}STEP(3,.05);1"%min(n,30))
def st():return ev("'₵'+(state.credits|0)+' stone '+profile.res.stone+' wood '+profile.res.wood+' '+tool+' · lots '+Object.keys(state.lots).length+' walls '+Object.keys(state.walls).length+' doors '+Object.keys(state.doors||{}).length+' floors '+Object.keys(state.floors).length+' items '+Object.values(state.items).filter(x=>x.lot).map(x=>x.type)+' | '+MAN.ev.splice(0).map(e=>e.slice(0,150)).join(' / ')")
def lab(t):
    belt(60)
    q=J("(()=>{const L=[...document.querySelectorAll('button,.bl,[data-act],#dock *')].filter(e=>e.offsetWidth&&e.textContent.trim().startsWith(%s)&&e.offsetWidth<260&&getComputedStyle(e).visibility!=='hidden').sort((a,b)=>a.textContent.length-b.textContent.length);if(!L.length)return'null';const r=L[0].getBoundingClientRect();return JSON.stringify([r.x+r.width/2,r.y+r.height/2,L[0].tagName+'.'+L[0].className]);})()"%json.dumps(t))
    if not q:say('no label',t,'·',ev("[...document.querySelectorAll('#dock *')].filter(e=>e.offsetWidth&&!e.children.length).map(e=>e.textContent.trim()).filter(Boolean).join('|').slice(0,500)"));return
    do(['move',q[0],q[1],2],['down'],['up']);belt();return q
blind(1)
for a in A:
    c,_,v=a.partition('=')
    if c=='at':x,y=map(float,v.split(','));do(['move',x-20,y],['move',x,y,4]);belt(2);do(['down'],['up']);belt(2)
    elif c=='mv':x,y=map(float,v.split(','));do(['move',x-20,y],['move',x,y,4]);belt(4)
    elif c=='drag':
        x,y,X,Y=map(float,v.split(','));do(['move',x,y,3]);belt(1);do(['down'],['move',(x+X)/2,(y+Y)/2,4],['move',X,Y,4]);belt(1);do(['up']);belt(2)
    elif c=='rdrag':
        x,y,X,Y=map(float,v.split(','));do(['move',x,y,3],['down','right'],['move',X,Y,8],['up','right']);belt(2)
    elif c=='wheel':do(['wheel',float(v)]);belt(10)
    elif c=='key':do(['key',v]);belt()
    elif c=='js':say(ev(v))
    elif c=='css':click(v);belt()
    elif c=='tile':# lot tile coordinates i,j → click
        i,j=v.split(',')[:2];p=J("(()=>{camera.updateMatrixWorld();const F=[...LF.values()][0],w=lp(F,%s,%s,.05).clone().project(camera);return JSON.stringify([(w.x+1)/2*innerWidth,(1-w.y)/2*innerHeight]);})()"%(i,j));say('  tile',p);do(['move',p[0]-15,p[1]],['move',p[0],p[1],4]);belt(3);say('   hover',ev("hover?JSON.stringify({bad:hover.bad,why:hover.why}):'none'"));do(['down'],['up']);belt(3)
    elif c=='tdrag':
        q=[float(z) for z in v.split(',')];P=[J("(()=>{camera.updateMatrixWorld();const F=[...LF.values()][0],w=lp(F,%s,%s,.05).clone().project(camera);return JSON.stringify([(w.x+1)/2*innerWidth,(1-w.y)/2*innerHeight]);})()"%z) for z in[(q[0],q[1]),(q[2],q[3])]];say('  ',P);do(['move',*P[0],3]);belt(1);do(['down'],['move',(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2,5],['move',*P[1],5]);belt(1);do(['up']);belt(2)
    else:lab(a)
    say(a,'→',st())
ev('const L_=VC.raf.filter(r=>r.f!==beltLoop),b_=VC.raf.find(r=>r.f===beltLoop);VC.raf.length=0;VC.raf.push(...L_);b_&&VC.raf.push(b_);1')
blind(0);ev('beltLast=performance.now()-50;const q_=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;try{beltLoop();}finally{window.requestAnimationFrame=q_;}1');pic('b')
