from pd import *
def begin(at,name,lv):
    ev('BRC.on&&BRC.stop(1);fp.tp=false;for(const i of["food","hotel","store","zoo","park"])bolM(i).st=2;BRC.close();BRC.S().lv.%s=%d;BRC.pick("%s");1'%(at,lv,at));step(3)
    Q='JSON.stringify([...document.querySelectorAll("#brcPan .sw")].filter(e=>e.textContent.includes("%s")).slice(0,1).map(e=>{e.scrollIntoView({block:"nearest"});const b=e.querySelector("button").getBoundingClientRect();return [e.innerText,b.x+b.width/2,b.y+b.height/2]})[0])'%name
    q=json.loads(ev(Q));print(q)
    if 'Start' in q[0]:do([['click',q[1],q[2]]]);step(4)
    if not st().get('id'):# go there first
        print('go there',st());ev('BRC.close();(()=>{const M=MGR.find(m=>m.mgr==="%s");fp.p.copy(M.p).addScaledVector(M.f0,1.6).normalize();fp.y=M.p.length()-R;lastP.copy(fp.p);})();BRC.pick("%s");1'%(at,at));step(3);q=json.loads(ev(Q));print(q);do([['click',q[1],q[2]]]);step(4)
    while st().get('pre'):step(10)
    s=st();print(s);return s
