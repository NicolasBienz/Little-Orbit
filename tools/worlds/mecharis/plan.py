# what the player of play.py does, in this order (run inside play.py). Places are tiles of the works (a machine is one tile); plot 7 = 8..16 × 16..24, plot 8 = 16..24 × 16..24
RIV="mcrFolk.rivett.p.clone().normalize()"
def dep(g):return f"(()=>{{let b=null,q=9;for(const k in MCFD)if(MCFD[k].g==='{g}'&&!mcfS().ex[k]){{const d=mcfDir(MCFD[k]),a=d.angleTo(mcfPlotD(7))-(MCFD[k].k==='r'?.05:0);if(a<q){{q=a;b=d;}}}}return b;}})()"
def mach(i,j):return f"(()=>{{const H=N=>Math.hypot(itemC(N.rec)[0]-{i},itemC(N.rec)[1]-{j}),o=[...FAC.nodes.values()].filter(N=>N.lot==='mcw'&&N.mach&&H(N)<.6).sort((a,b)=>H(a)-H(b))[0];return o?objs.items.get(o.k).position.clone().normalize():null;}})()"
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
    last_ord=T;build(False);did('orders')
    if not at(RIV,'talk',2.2):return
    wait(.5);talk('orders');wait(1);k=0
    while k<8:
        k+=1;q=json.loads(ev("(()=>{const B=PW.S('mecharis').k.b,f=c=>({id:c.id,t:c.t,need:c.need||null,in:c.in||{},room:c.need?Object.fromEntries(Object.keys(c.need).map(k=>[k,mcrRoom(c,k)])):{},rate:c.rate||0,g:c.g,pay:c.pay,left:c.left});return JSON.stringify({got:B.got.map(f),off:B.off.map(f),bag:profile.res});})()"))
        h=next((c for c in q['got'] if c['need'] and any(q['bag'].get(g,0)>0 and c['room'].get(g,0)>0 for g in c['need'])),None)
        if h:css(f"#pwPan [data-f=\"pw-in:{h['id']}\"]");note('hands in for '+h['t']);wait(1);continue
        c=next((c for c in q['off'] if (c['need'] and all(g in STORED for g in c['need'])) or (c['rate'] and c['g'] in MADE and ev(f"mcfRate('{c['g']}')")>=c['rate']*.9)),None) if len(q['got'])<3 else None
        if c:css(f"#pwPan [data-f=\"pw-take:{c['id']}\"]");note(f"takes {c['t']} {json.dumps(c['pay'])}");wait(1);continue
        break
    note(f"orders: has {[c['t'] for c in q['got']]}, could not take {[c['t'] for c in q['off']]}");css('#pwPan [data-f="pw-x"]');wait(.5)
def due():
    """an order that can be handed in now"""
    return ev("PW.S('mecharis').k.b.got.some(c=>{if(!c.need)return false;const q=PW.prog('mecharis',c);return q[0]>=q[1];})")
def clock():
    """what the Great Clockwork wants"""
    build(False);at("mcrHatches()[0].g.clone().normalize()",'hand it|give|what it wants',2.4);wait(2)
    if ev('mcrFull()'):at("CLK.lv.getWorldPosition(new THREE.Vector3()).normalize()",'lever',2);wait(3)
def plot(n):
    build(False);d=ev(f"(()=>{{const s=PW.W.mecharis.spots.map((s,i)=>[i,s]).filter(q=>{{try{{return /plot/i.test((typeof q[1].t==='function'?q[1].t():q[1].t)||'')&&q[1].at().clone().normalize().angleTo(mcfPlotD({n}))*R<12}}catch(e){{return 0}}}})[0];return s?s[0]:-1;}})()")
    if d<0:note('no sign for plot '+str(n));return False
    at(f"PW.W.mecharis.spots[{d}].at().clone().normalize()",'buy|plot',2.4);wait(1);return ev(f'mcfS().own.includes({n})')
# ---- the steps: [rank, credits, {in the bag}, what, how]
def s_second():
    build();put('Works','Smelter',13.5,17.5);belt((10.5,18.4),(13.5,17.5));put('In & out','Storage box',15.5,17.5);belt((13.5,17.5),(15.5,17.5));build(False);STORED.add('ibar')
def s_press():
    build();put('Works','Press',13.5,21.9);put('In & out','Storage box',15.5,21.9);belt((13.5,21.9),(15.5,21.9));build(False);MADE.add('plate');STORED.add('plate')
def s_copper():
    ore('copper',8.5,17.5);build();put('Works','Smelter',8.5,19.5);belt((8.5,17.5),(8.5,19.5));put('Works','Press',8.5,21.2);belt((8.5,19.5),(8.5,21.2));put('In & out','Sell box',8.5,23.17);belt((8.5,21.2),(8.5,23.1));build(False);recipe(8.5,21.2,'wire');MADE.add('wire')
def s_coal():
    ore('coal',10.5,16.5);build();put('Power','Steam engine',12.17,16.5);belt((10.5,16.5),(12.17,16.5));build(False)
def s_bolts():
    build();put('Works','Press',14.5,19.2);build(False)
STEPS=[[1,850,{},'second smelter, bars kept',s_second],[2,1050,{},'Press: plates',s_press],[2,2300,{},'copper line',s_copper],[2,2600,{},'coal and Steam engine',s_coal]]
# ---- from rank 3 on: cells. A maker with a loader for each thing it needs (out of the bag) on its left and a Storage box (into the bag) on its right; eight to a plot
KIND={'smelt':('Smelter',400),'press':('Press',700),'assem':('Assembler',1800),'refine':('Refinery',3200),'bench':("Clockmaker’s bench",12000)};ORES={'iron','copper','coal','sand','oil','quartz'}
REC=None;SLOTS=[];CELLS=[];RAW=set();SOLD=set();fails=0
def slots(n):
    x,y=(n%3)*8,(n//3)*8;return [(x+c,y+r) for r in(1.167,3.167,5.167,7.167) for c in(1.833,5.833)]
def recs():
    return json.loads(ev("JSON.stringify(Object.entries(MCF_REC).flatMap(([k,L])=>L.filter(r=>r.ok()&&!r.alt).map(r=>({k,id:r.id,g:facGood(r),need:r.need,out:mcfPer(r),t:MCF_GOODS[facGood(r)].tier,r:r.r,w:FAC_GOODS[facGood(r)].w}))))"))
def loader(i,j,g,keep=0):
    """clicked in the build view: its menu has a list of goods"""
    build();K.press('Escape');wait(.3)
    res=lambda:ev(f"(()=>{{const N=[...FAC.nodes.values()].find(N=>N.kind==='loader'&&Math.hypot(itemC(N.rec)[0]-{i},itemC(N.rec)[1]-{j})<.3);return N?N.rec.res||'':'?';}})()")
    for y in(10,4,18):
        a,b=px(i,j);click(a,b-y);wait(.5);e=G.query_selector('#popB select[data-q="res"]')
        if e and e.is_visible():
            try:e.select_option(g,timeout=2000)
            except Exception as x:note('no '+g+' in the list')
            wait(.8);ok=res()==g
            if keep:
                try:G.query_selector('#popB select[data-q="kp"]').select_option(str(keep),timeout=2000);wait(.5)
                except Exception as x:note('could not set what the loader leaves')
            K.press('Escape');wait(.3)
            if ok:return True
    note(f'COULD NOT SET the loader at {i:.2f},{j:.2f} to {g} (is {res()})');shot(f'load{int(T)}');return False
def cell(kind,rid,need,g):
    global fails
    i,j=SLOTS.pop(0);name=ev(f"MCM['m'+'{ {'smelt':'smelt','press':'press','assem':'assem','refine':'refine','bench':'bench'}[kind] }'].n");t0=T;L=list(need)
    build()
    if not put('Works',name,i,j):fails+=1;return
    P=[(i-1.333,j+d) for d in {1:(0,),2:(-.333,.333),3:(-.333,0,.333),4:(-.333,0,.333)}[len(L)]]+([(i,j-1)] if len(L)==4 else [])
    for(x,y) in P:put('In & out','Loader',x,y)
    for(x,y) in P:belt((x,y),(i,y) if y>j-.9 else (i,j-.4))
    put('In & out','Storage box',i+1.667,j);belt((i,j),(i+1.667,j))
    for q,(x,y) in zip(L,P):loader(x,y,q)
    if ev(f"facRec('{kind}',([...FAC.nodes.values()].filter(N=>N.kind==='{kind}').sort((a,b)=>Math.hypot(itemC(a.rec)[0]-{i},itemC(a.rec)[1]-{j})-Math.hypot(itemC(b.rec)[0]-{i},itemC(b.rec)[1]-{j}))[0]||{{rec:{{}}}}).rec).id")!=rid:recipe(i,j,rid)
    CELLS.append((g,i,j));STORED.add(g);MADE.add(g);note(f'cell {g} ({(T-t0):.0f} s to build)')
def power():
    i,j=SLOTS.pop(0);build();put('Power','Steam engine',i,j);put('In & out','Loader',i-1.333,j);belt((i-1.333,j),(i,j));loader(i-1.333,j,'coal');note('a Steam engine more')
def raw(g):
    """an ore into the bag"""
    i,j=SLOTS.pop(0)
    if not ore(g,i-1,j):SLOTS.insert(0,(i,j));note('no '+g+' to be had');RAW.add(g);return
    build();put('In & out','Storage box',i+1,j);belt((i-1,j),(i+1,j));build(False);RAW.add(g);STORED.add(g)
def outlet(g):
    i,j=SLOTS[0];SOUT.append(g);k=len(SOUT)-1
    if k%6==0:OUTS.append(SLOTS.pop(0))
    i,j=OUTS[-1];x=i-1.333+(k%2)*2;y=j+((k%6)//2-1)*.667
    build();put('In & out','Loader',x,y);put('In & out','Sell box',x+1,y);belt((x,y),(x+1,y));loader(x,y,g,100);SOLD.add(g);note('sells '+g)
SOUT=[];OUTS=[];MORE={}
def grow():
    """what a sensible player builds next, when there's money for it; None = nothing now"""
    R=recs();by={r['g']:r for r in R};c=cr();have={r['g'] for r in R if any(x[0]==r['g'] for x in CELLS)}|{g for g in STORED}
    if not SLOTS:
        q=json.loads(ev("JSON.stringify([mcfNextPlot(),[8,6,4,5,3,1,2,0].find(n=>!mcfS().own.includes(n)&&mcfBeside(n))])"));(price,need),n=(q[0]+[{}])[:2],q[1]
        if n is None:return None
        if c>=price and all(bag(g)>=k for g,k in (need or {}).items()):
            if plot(n):SLOTS.extend(slots(n));return 'plot '+str(n+1)
        for g in (need or {}):
            r=by.get(g);old=[x for x in CELLS if r and by[x[0]]['k']==r['k'] and by[x[0]]['need'].keys()==r['need'].keys() and x[0] not in need]
            if g not in STORED and old:x=old[0];CELLS.remove(x);recipe(x[1],x[2],r['id']);CELLS.append((g,x[1],x[2]));STORED.add(g);MADE.add(g);return f'{x[0]} becomes {g}'
        return None
    pw=json.loads(ev('JSON.stringify([MCFX.pw.have,MCFX.pw.need])'))
    if pw[1]+2>pw[0] and c>=2400:
        if 'coal' not in RAW:raw('coal');return 'ore coal'
        power();return 'power'
    into={k for r in R for k in r['need']}  # what goes into something else is kept, unless there's far too much of it
    for g in sorted(STORED,key=lambda g:-ev(f"FAC_GOODS['{g}'].w")):
        if g not in SOLD and g not in ORES and bag(g)>(300 if g in into else 80) and c>=300 and (SOUT and len(SOUT)%6 or len(SLOTS)>1):outlet(g);return 'outlet '+g
    want=[]
    for r in sorted(R,key=lambda r:(r['r'],r['t'])):
        if r['g'] not in have:want.append((0,r))
    use={}
    for g,i,j in CELLS:
        for k,n in by[g]['need'].items():use[k]=use.get(k,0)+n
    for r in R:
        if r['g'] in have and use.get(r['g']) and bag(r['g'])<8:want.append((1,r))
    for o in ORES:
        if ((use.get(o) or any(o in r['need'] for _,r in want)) and o not in RAW) or (use.get(o) and bag(o)<5 and o in RAW and T-MORE.get(o,-999)>600 and len(SLOTS)>2):
            if c>=1300 and ev(f"mcfOpen(MCF_GOODS['{o}'].r)"):MORE[o]=T;raw(o);return 'ore '+o
    nx=json.loads(ev('JSON.stringify(mcfNextPlot()[1]||{})'));want.sort(key=lambda q:0 if q[1]['g'] in nx and q[1]['g'] not in have else 1)
    if len(SLOTS)<3 and any(g not in have for g in nx):want=[q for q in want if q[1]['g'] in nx]or want
    for p,r in want:
        miss=[k for k in r['need'] if k not in have and k not in RAW]
        if miss:continue
        if c>=KIND[r['k']][1]+150*len(r['need'])+520:cell(r['k'],r['id'],r['need'],r['g']);return 'cell '+r['g']
        return None
    r=max((r for r in R),key=lambda r:r['w'],default=None)
    if r and c>=4*KIND[r['k']][1]+2000:cell(r['k'],r['id'],r['need'],r['g']);return 'more '+r['g']
    return None
def begin():
    while ev('mcrS().st|0')<2 and T<600:
        if ev('dlg?1:0')==1:talk('build|visit');continue
        if go({'d':RIV,'stop':3.2,'flat':1},20)=='there':wait(1)
    note('at the works')
    if ev('mcfS().own.length')==0:at('mcfPlotD(7)','plot|yours|take',3)
    at(dep('iron'),'extractor',3.4);wait(2)
    walk('mcfPlotD(7)',4,flat=1);build();put('Works','Intake',10.5,18.5);build(False)
    at("mcfDir(MCFD[Object.keys(mcfS().ex)[0]])",'belt',3.4);at(mach(10.5,18.5),'ends here',2.4)
    build();put('Power','Mainspring motor',10.5,22.2);SPR.append((10.5,22.2));build(False);at(mach(10.5,22.2),'wind',2.2)
    build();put('Works','Smelter',13.5,20.5);belt((10.5,18.4),(13.5,20.4));put('In & out','Sell box',13.5,23.17);belt((13.5,20.4),(13.5,23.1));build(False);shot('line');MADE.add('ibar');note('first line stands')
def main():
    wait(3)
    if not SAVE:begin()
    idle=0;LC=[0]
    while True:
        wind();s=STEPS[0] if STEPS else None
        if s and rank()>=s[0] and cr()>=s[1] and all(bag(g)>=n for g,n in s[2].items()):
            note(f'>> {s[3]} (waited {idle:.0f} s)');idle=0;STEPS.pop(0);s[4]();note(f'<< {s[3]} · ₵{cr():.0f}');shot(re.sub(r'\W+','_',s[3]));continue
        if due() or T-last_ord>240:orders();continue
        if (ev('mcrS().phase|0')==0 and bag('ibar')>=60 and T-last_ord<200):note('feeds the Clockwork');clock();continue
        if not STEPS and rank()>=3:
            t=T;g=grow()
            if g:note(f'== {g} · ₵{cr():.0f} · {len(SLOTS)} places left (waited {idle:.0f} s)');idle=0;continue
        w=ev("(()=>{const f=PW.W.mecharis;return mcrFull()?1:0})()")
        if w:clock();continue
        need=json.loads(ev("JSON.stringify(typeof mcrWant==='function'?mcrWant('clock'):{})")or'{}')
        if need and T-LC[0]>200 and any(bag(g)>=25 for g in need if need[g]>0):LC[0]=T;clock();continue
        wait(8);idle+=8
