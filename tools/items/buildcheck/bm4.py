import sys;import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bm1 import *
def pt(d):return js("(()=>{const v=new V3(...%s).multiplyScalar(R-.3).project(camera);return[(v.x+1)*640,(1-v.y)*360]})()"%json.dumps(d))
def clear(cam):ev("(()=>{setTool('look');for(const k of[...objs.items.keys()])removeObj('items',k);state.items={};state.storage={};state.credits=1e6;rebuild();commit();undoStack.length=redoStack.length=0;TL.length=0;%s;return 1})()"%cam)
def round_(room,id,a,b):
    bad=[];c=js("BMS.card('%s','item:%s')"%(room,id));hand(['click',c[0],c[1]],['step',4],['move',a[0]+5,a[1]+5],['step',4],['move',a[0],a[1]],['step',3]);h=S();hand(['click',a[0],a[1]],['step',2],['key','Escape'],['step',2]);s=S()
    if s['n']!=1:return ['not placed %s %s'%(h.get('hov'),s['toast'])]
    paid=1e6-s['cr'];pr=js("ITEM_BY['%s'].price"%id);
    if paid!=pr:bad.append('price %s paid %s'%(pr,paid))
    k=js("Object.keys(state.items)[0]");m=js("BMS.mid('%s')"%k);hand(['drag',m[0],m[1],b[0],b[1]],['step',4]);s=S();k2=js("Object.keys(state.items)[0]")
    if s['n']!=1 or k2==k or s['mv']:bad.append('drag: %s same key %s moving %s %s'%(s['n'],k2==k,s['mv'],s['toast']))
    if s['mv']:hand(['key','Escape'])
    pic(id+'_w');k=js("Object.keys(state.items)[0]");hand(['key','Escape'],['step',1]);m=js("BMS.mid('%s')"%k);hand(['click',m[0],m[1]],['step',2])
    if js('popSel&&popSel.key')!=k:bad.append('not selected')
    else:
        hand(['press','#objIcons [data-p=store]'],['step',2]);s=S()
        if s['n'] or s['sto'].get(id)!=1:bad.append('store %s'%s['sto'])
        hand(['key','Control+z'],['step',2]);m=js("BMS.mid(Object.keys(state.items)[0])");hand(['click',m[0],m[1]],['step',2],['press','#objIcons [data-p=sell]'],['step',2]);s=S()
        if s['n']:bad.append('not sold %s'%s['toast'])
        elif s['cr']!=1e6-pr+pr//2:bad.append('sold for %s'%(s['cr']-1e6+pr))
    return bad

ev("""(()=>{const F=LF.get('tst'),d=lp(F,5,24,0).normalize();window.WD=d;state.water={lakes:[[d.x,d.y,d.z,5]],rivers:[]};rebuild();commit();window.CAMW=()=>{const t=new V3(0,1,0);t.addScaledVector(WD,-t.dot(WD)).normalize();cam.f.copy(WD);cam.t.copy(t);cam.dist=15;cam.pitch=.9;STEP(8);};window.WP=(a,b)=>{const t=cam.t,r=new V3().crossVectors(cam.t,cam.f).normalize();return WD.clone().multiplyScalar(R).addScaledVector(r,a).addScaledVector(t,b).normalize().toArray();};return waterDist(WD)})()""")
clear("setView('down');CAMW()")
print('plwater in a lake',round_('gardenplants','plwater',pt(js('WP(-1.6,1.5)')),pt(js('WP(1.8,1.2)'))) or 'ok',flush=True)
ev("(()=>{state.water={lakes:[],rivers:[]};rebuild();commit();return 1})()")
clear("CAMW();cam.dist=22;STEP(6)")
print('rkpark',round_('rockets','rkpark',pt(js('WP(-2,3)')),pt(js('WP(1,2)'))) or 'ok',flush=True)
# a filled pool on the lot
ev("(()=>{const L=state.lots.tst;L.wt=L.wt||{};for(let i=3;i<8;i++)for(let j=3;j<8;j++){L.lv=L.lv||{};}return 1})()")
print(ev("JSON.stringify([Object.keys(state.lots.tst),typeof lvH,typeof LEVEL])"))
