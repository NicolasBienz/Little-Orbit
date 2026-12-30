#!/usr/bin/env python3
"""Berry bushes on a big planet, where the cells (12p5) make and take away the plants: pick with the real mouse, walk off, come back, save and load, grow back.
   python3 tools/items/berries-big.py [200]     (test browser running: tools/items/up.sh; UP_PORT for another one)"""
import json,os,subprocess,sys,time,urllib.request
P=os.environ.get('UP_PORT','8771');H='http://localhost:'+P;SZ=int(sys.argv[1]) if len(sys.argv)>1 else 200;bad=0
def post(p,d):return urllib.request.urlopen(urllib.request.Request(H+'/'+p,d.encode(),method='POST'),timeout=110).read().decode()
def sh(*a):return subprocess.run(['sh','tools/items/r.sh',*a],capture_output=True,text=True,env={**os.environ,'UP_PORT':P}).stdout.strip()
def ev(j):return sh('eval',j)
def J(j):
    r=ev('JSON.stringify(%s)'%j)
    try:return json.loads(r)
    except Exception:raise SystemExit('no answer to '+j[:90]+': '+r[:300])
def ok(n,c,d=''):
    global bad
    bad+=not c;print('OK ' if c else 'BAD',n,d,flush=True)
def load():
    for f in('tools/worlds/go.js','tools/items/wild.js','tools/items/berries.js'):sh('file',f)
    ev("BYT.gl(0);BYT.enemies();1")
def click():
    post('size','960,540');post('do',json.dumps([['move',480,300]]))
    if not J('!!document.pointerLockElement'):
        ev('lockPointer();1');time.sleep(.5)
    post('do',json.dumps([['down','right'],['up','right']]));ev('STEP(30,.05);1')
AWAY="(()=>{const a=fp.p.clone();window.BK=a;TPME(a.clone().applyAxisAngle(new THREE.Vector3(.3,.5,.8).cross(a).normalize(),110/R));NODRAW(60);return !!state.items[K1]})()"
BACK="(()=>{TPME(new THREE.Vector3(...P1));NODRAW(60);return !!state.items[K1]&&!!objs.items.get(K1)})()"
load();ev("WT.make(%d,10)"%SZ);ev("seasonDev('summer');BRY.fresh();NODRAW(60);BYT.enemies();fp.tp=false;BYT.hold(null);1")
print(J("[state.size,!!state.wild,Object.values(state.items).filter(r=>r.wzq).length]"))
d=J("(()=>{for(let i=0;i<16;i++){for(let j=0;j<8;j++){const k=BYT.find('good');if(!k)break;if(state.items[k].wzq&&brGives(k)&&brGives(k).b===1){window.K1=k;window.P1=state.items[k].p.slice();return[k,NAT.plantPick(state.items[k]).id,NAT.plantPick(state.items[k]).va];}BYT.used[k]=1;}TPME(fp.p.clone().applyAxisAngle(new THREE.Vector3(1,.2,.4).cross(fp.p).normalize(),20/R));NODRAW(40);}return null})()")
if not d:raise SystemExit('no good berry bush of the cells found')
k=d[0];who="(r=>r?[NAT.plantPick(r).id,NAT.plantPick(r).va]:null)(state.items[K1])";ev("BYT.go(K1);window.B0=BYT.bag();TL.length=0;1");click()
g=J("(()=>{const b=BYT.bag();return[b.leaves-B0.leaves,b.fberry-B0.fberry]})()");ok('picked with the mouse',g[0]>0 and g[1]>0,[d,g])
ok('empty now, drawn as itself',J("[brWhen(state.items[K1]),!!state.items[K1].bt]")==['',True])
ok('110 m away it is kept',J(AWAY));ok('back: the same bush, still empty',J(BACK) and J("brWhen(state.items[K1])")=='' and J(who)==d[1:],J(who))
ok('only this plant is in the save',J("(()=>{const s=JSON.parse(snapState());return[!!s.items[K1],Object.values(s.items).filter(r=>r.type==='wplant'&&(r.bt||r.lt)).length]})()")==[True,1])
P1=J('P1');ev('save();saveProfile();1');post('again','');load()
ev("window.K1=%s;window.P1=%s;GOTO('nhome')"%(json.dumps(k),json.dumps(P1)));ok('saved and loaded: there, still empty',J(BACK) and J("brWhen(state.items[K1])")=='' and J(who)==d[1:],J("[state.size,state.items[K1]&&state.items[K1].bt]"))
ev("seasonDev('summer');BRY.fresh();1");w=lambda s:J("(()=>{state.items[K1].bt-=%d*1000;NODRAW(8);return brWhen(state.items[K1])})()"%s);q=[w(301),w(420),w(481)];ok('grows back in steps',q==['g','h','r'],q)
ev("BYT.go(K1);window.B0=BYT.bag();1");click();ok('picked again',J("BYT.bag().fberry-B0.fberry")>0)
ev("state.items[K1].bt-=3700e3;state.items[K1].lt-=3700e3;1");ok('after an hour, out of reach: not kept any more',not J(AWAY));ok('and back: as new, the same bush, ripe',J(BACK) and J("[state.items[K1].bt||0,brWhen(state.items[K1])]")==[0,'r'] and J(who)==d[1:])
print('bad:',bad);print(sh('errs'));sys.exit(bad>0)
