# what the player of play.py does, in this order (run inside play.py)
RIV="mcrFolk.rivett.p.clone().normalize()"
def dep(g):return f"(()=>{{let b=null,q=9;for(const k in MCFD)if(MCFD[k].g==='{g}'&&!mcfS().ex[k]){{const d=mcfDir(MCFD[k]),a=d.angleTo(fp.p)-(MCFD[k].k==='r'?.05:0);if(a<q){{q=a;b=d;}}}}return b;}})()"
def mach(t,n=0):return f"(()=>{{const L=[...FAC.nodes.values()].filter(N=>N.rec.type==='{t}'),o=L[{n}]&&objs.items.get(L[{n}].k);return o?o.position.clone().normalize():null;}})()"
def main():
    wait(3)
    while ev('mcrS().st|0')<2 and T<600:
        if ev('dlg?1:0')==1:talk('build|visit');continue
        if go({'d':RIV,'stop':3.2,'flat':1},20)=='there':wait(1)
    say(f'{T/60:5.1f}m at the works')
    if ev('mcfS().own.length')==0:at('mcfPlotD(7)','plot|yours|take',3)
    at(dep('iron'),'extractor',3.4);wait(2)
    K.up('w');walk('mcfPlotD(7)',4,flat=1);build();shot('b0')
    put('Works','Intake',10.5,18.5);build(False)
    line('iron',0)
    build();put('Electricity','Mainspring motor',10.5,22.2);build(False);wind()
    build();put('Works','Smelter',13.5,20.5);belt((10.5,18.4),(13.5,20.4));put('Belts and boxes','Sell box',13.5,23.17);belt((13.5,20.4),(13.5,23.1));build(False);shot('line')
    wait(120)
def wind():
    for n in range(int(ev("[...FAC.nodes.values()].filter(N=>N.kind==='spr').length"))):at(mach('mspring',n),'wind',2.2)
def line(g,n):
    ex=f"mcfDir(MCFD[Object.keys(mcfS().ex).filter(k=>MCFD[k].g==='{g}'&&!mcfLn(k))[0]])"
    at(ex,'belt',3.4);at(mach('mgate',n),'.',2.4);wait(1);say(f'{T/60:5.1f}m line: '+ev('mcfS().ln.map(l=>l.n+">"+l.to[0]).join()'))
