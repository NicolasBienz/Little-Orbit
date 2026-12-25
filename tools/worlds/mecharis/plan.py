# what the player of play.py does, in this order (run inside play.py). Places are tiles of the works (a machine is one tile); plot 7 = 8..16 × 16..24, plot 8 = 16..24 × 16..24
RIV="mcrFolk.rivett.p.clone().normalize()"
def dep(g):return f"(()=>{{let b=null,q=9;for(const k in MCFD)if(MCFD[k].g==='{g}'&&!mcfS().ex[k]){{const d=mcfDir(MCFD[k]),a=d.angleTo(mcfPlotD(7))-(MCFD[k].k==='r'?.05:0);if(a<q){{q=a;b=d;}}}}return b;}})()"
def mach(i,j):return f"(()=>{{const o=[...FAC.nodes.values()].find(N=>N.lot==='mcw'&&N.mach&&Math.hypot(itemC(N.rec)[0]-{i},itemC(N.rec)[1]-{j})<.6);return o?objs.items.get(o.k).position.clone().normalize():null;}})()"
cr=lambda:ev('state.credits');rank=lambda:ev("PW.rank('mecharis')");bag=lambda g:ev(f"profile.res['{g}']||0");note=lambda s:say(f'{T/60:5.1f}m {s}')
SPR=[];STORED=set();MADE=set();last_ord=-999
def wind(force=False):
    """a motor that is about to run down, unless there's electricity enough without it"""
    for i,j in SPR:
        left=ev(f"(()=>{{const N=[...FAC.nodes.values()].find(N=>N.kind==='spr'&&Math.hypot(itemC(N.rec)[0]-{i},itemC(N.rec)[1]-{j})<.6);return N?((N.rec.wu||0)-Date.now())/1000:999;}})()")
        if left<45 and (left<1 or ev('MCFX.pw.have-6<MCFX.pw.need')==True) and ev('MCFX.pw.have-(MCFX.pw.need)<6')==True:build(False);at(mach(i,j),'wind',2.2)
def ore(g,i,j):
    """extractor, Intake, long belt"""
    build(False);n=ev('Object.keys(mcfS().ex).length');at(dep(g),'extractor',3.4);wait(1.5)
    if ev('Object.keys(mcfS().ex).length')==n:return False
    walk('mcfPlotD(7)',5,flat=1);build();put('Works','Intake',i,j);build(False)
    at(f"mcfDir(MCFD[Object.keys(mcfS().ex).filter(k=>MCFD[k].g==='{g}'&&!mcfLn(k))[0]])",'belt',3.4);at(mach(i,j),'ends here',2.4);wait(1);note('lines: '+ev('mcfS().ln.map(l=>l.n+">"+l.to[0]).join()'));return True
def recipe(i,j,r):
    build(False)
    if at(mach(i,j),'open',2.2):wait(1);css(f'#facPanel [data-m="rc:{r}"]');wait(.5);css('#facPanel [data-x="1"]');note(f'sets {r}')
def orders():
    global last_ord
    last_ord=T;build(False)
    if not at(RIV,'talk',2.2):return
    wait(.5);talk('orders');wait(1);k=0
    while k<8:
        k+=1;q=json.loads(ev("(()=>{const B=PW.S('mecharis').k.b,f=c=>({id:c.id,t:c.t,need:c.need||null,in:c.in||{},rate:c.rate||0,g:c.g,pay:c.pay,left:c.left});return JSON.stringify({got:B.got.map(f),off:B.off.map(f),bag:profile.res});})()"))
        h=next((c for c in q['got'] if c['need'] and any(q['bag'].get(g,0)>0 and c['in'].get(g,0)<n for g,n in c['need'].items())),None)
        if h:css(f"#pwPan [data-f=\"pw-in:{h['id']}\"]");note('hands in for '+h['t']);wait(1);continue
        c=next((c for c in q['off'] if (c['need'] and all(g in STORED for g in c['need'])) or (c['rate'] and c['g'] in MADE and ev(f"mcfRate('{c['g']}')")>=c['rate']*.9)),None) if len(q['got'])<3 else None
        if c:css(f"#pwPan [data-f=\"pw-take:{c['id']}\"]");note(f"takes {c['t']} {json.dumps(c['pay'])}");wait(1);continue
        break
    note(f"orders: has {[c['t'] for c in q['got']]}, could not take {[c['t'] for c in q['off']]}");css('#pwPan [data-f="pw-x"]');wait(.5)
def due():
    """an order that can be handed in now"""
    return ev("PW.S('mecharis').k.b.got.some(c=>c.need&&Object.keys(c.need).every(g=>(profile.res[g]||0)+(c.in&&c.in[g]||0)>=c.need[g]))")
def clock():
    """what the Great Clockwork wants"""
    build(False);at("mcrHatches()[0].g.clone().normalize()",'hand it',2.4);wait(2)
    if ev('mcrFull()'):at("CLK.lv.getWorldPosition(new THREE.Vector3()).normalize()",'lever',2);wait(3)
def plot(n):
    build(False);d=ev(f"(()=>{{const s=PW.W.mecharis.spots.map((s,i)=>[i,s]).filter(q=>{{try{{return /plot/i.test((typeof q[1].t==='function'?q[1].t():q[1].t)||'')&&q[1].at().clone().normalize().angleTo(mcfPlotD({n}))*R<12}}catch(e){{return 0}}}})[0];return s?s[0]:-1;}})()")
    if d<0:note('no sign for plot '+str(n));return False
    at(f"PW.W.mecharis.spots[{d}].at().clone().normalize()",'buy|plot',2.4);wait(1);return ev(f'mcfS().own.includes({n})')
# ---- the steps: [rank, credits, {in the bag}, what, how]
def s_second():
    build();put('Works','Smelter',13.5,17.5);belt((10.5,18.4),(13.5,17.5));put('Machines on belts','Storage box',15.5,17.5);belt((13.5,17.5),(15.5,17.5));build(False);STORED.add('ibar')
def s_press():
    build();put('Works','Press',13.5,21.9);put('Machines on belts','Storage box',15.5,21.9);belt((13.5,21.9),(15.5,21.9));build(False);MADE.add('plate');STORED.add('plate')
def s_copper():
    ore('copper',8.5,17.5);build();put('Works','Smelter',8.5,19.5);belt((8.5,17.5),(8.5,19.5));put('Works','Press',8.5,21.2);belt((8.5,19.5),(8.5,21.2));put('Machines on belts','Sell box',8.5,23.17);belt((8.5,21.2),(8.5,23.1));build(False);recipe(8.5,21.2,'wire');MADE.add('wire')
def s_coal():
    ore('coal',10.5,16.5);build();put('Power','Steam engine',12.17,16.5);belt((10.5,16.5),(12.17,16.5));build(False)
def s_bolts():
    build();put('Works','Press',14.5,19.2);build(False)
STEPS=[[1,850,{},'second smelter, bars kept',s_second],[2,1050,{},'Press: plates',s_press],[2,2300,{},'copper line',s_copper],[2,2600,{},'coal and Steam engine',s_coal]]
def main():
    global STEPS
    wait(3)
    while ev('mcrS().st|0')<2 and T<600:
        if ev('dlg?1:0')==1:talk('build|visit');continue
        if go({'d':RIV,'stop':3.2,'flat':1},20)=='there':wait(1)
    note('at the works')
    if ev('mcfS().own.length')==0:at('mcfPlotD(7)','plot|yours|take',3)
    at(dep('iron'),'extractor',3.4);wait(2)
    walk('mcfPlotD(7)',4,flat=1);build();put('Works','Intake',10.5,18.5);build(False)
    at("mcfDir(MCFD[Object.keys(mcfS().ex)[0]])",'belt',3.4);at(mach(10.5,18.5),'ends here',2.4)
    build();put('Power','Mainspring motor',10.5,22.2);SPR.append((10.5,22.2));build(False);at(mach(10.5,22.2),'wind',2.2)
    build();put('Works','Smelter',13.5,20.5);belt((10.5,18.4),(13.5,20.4));put('Machines on belts','Sell box',13.5,23.17);belt((13.5,20.4),(13.5,23.1));build(False);shot('line');MADE.add('ibar');note('first line stands')
    idle=0
    while True:
        wind();s=STEPS[0] if STEPS else None
        if s and rank()>=s[0] and cr()>=s[1] and all(bag(g)>=n for g,n in s[2].items()):
            note(f'>> {s[3]} (waited {idle:.0f} s)');idle=0;STEPS.pop(0);s[4]();note(f'<< {s[3]} · ₵{cr():.0f}');shot(re.sub(r'\W+','_',s[3]));continue
        if due() or T-last_ord>240:orders();continue
        if (ev('mcrS().phase|0')==0 and bag('ibar')>=60 and T-last_ord<200):note('feeds the Clockwork');clock();continue
        wait(8);idle+=8
