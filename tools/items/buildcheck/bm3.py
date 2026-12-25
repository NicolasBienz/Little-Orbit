# bm3.py rooms.. : right click on everything once, in the first person
import sys;import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bm1 import *
def st():return js("({sit:!!fp?.sit,hs:!!fp?.hs,scope:!!scope,dlg:!!dlg,ph:!!PHU.X,car:!!CAR.on,pan:MOUSE_PANELS.filter(i=>{const e=$(i);return e&&!e.hidden&&getComputedStyle(e).display!=='none'}),toast:TL.splice(0).slice(-3),tip:($('bpTip').classList.contains('on')?$('bpTip').textContent:''),lock:!!document.pointerLockElement})")
def one(id):
    wall=js("!!ITEM_BY['%s'].wall"%id);bad=[]
    r=ev("""(()=>{if(CAR.on)carDrop();if(fp&&(fp.sit||fp.hs)){fp.sit=null;}for(const i of MOUSE_PANELS)if($(i))$(i).hidden=true;for(const k of[...objs.items.keys()])removeObj('items',k);state.items={};
    const r={type:'%s',lot:'tst',l:0,i:4,j:3,gx:4.5,gy:3.5,rot:0};if(%d){r.gy=0;r.j=0;r.rot=0;}if(ITEM_BY[r.type].grow)r.t0=Date.now()-9e9;Object.assign(r,ITEM_BY[r.type].sty?styNew(ITEM_BY[r.type]):{});if(SEED_T[r.type])dnaOf(r);const k=itemKeyFor(r);state.items[k]=r;rebuild();commit();
    const t=performance.now();while(!styReady(r,0)&&performance.now()-t<20000)STEP(1);if(!fp)enterFP(lp(LF.get('tst'),4.5,6,0),null);fp.tp=false;profile.needs&&Object.keys(profile.needs).forEach(q=>profile.needs[q]=40);TL.length=0;return k})()"""%(id,1 if wall else 0))
    tip='';hit=None
    for d in (.55,.45,.7,.9,1.3,1.8):
        ev("""(()=>{const F=LF.get('tst'),p=lp(F,4.5,%s,0).normalize(),o=objs.items.get(BMS.keys('%s')[0]);if(!o)return;const b=new THREE.Box3().setFromObject(o),c=b.getCenter(new V3());fp.p.copy(p);fp.y=fpGround(p,.3,.6);const e=p.clone().multiplyScalar(R+fp.y+1.05),v=c.sub(e);const up=p;const h=v.dot(up)+(window.AIMD||0);v.addScaledVector(up,-h);fp.pitch=Math.max(-1.2,Math.min(1,Math.atan2(h,v.length())));fp.f.copy(v.normalize());STEP(4);return 1})()"""%((0 if wall else 3.5)+d,id))
        s=st()
        if s['tip']:tip=s['tip']
        hand(['right',640,360],['step',6]);s=st()
        if s['sit'] or s['hs'] or s['scope'] or s['dlg'] or s['ph'] or s['car'] or s['pan'] or s['toast'] or not js("BMS.keys('%s').length"%id):hit=(d,s);break
    if hit:
        hand(['step',24])
        open('/tmp/bm/%s_use.jpg'%id,'wb').write((ev('BMS.draw(true)'),req('shot',''),ev('BMS.draw(false)'))[1])
        s2=st();out=[]
        for k in('Escape','Escape',' ','w'):
            s3=st()
            if not(s3['sit'] or s3['hs'] or s3['scope'] or s3['dlg'] or s3['ph'] or s3['car'] or s3['pan']):break
            out.append(k);hand(['keydown',k],['step',3],['keyup',k],['step',60])
        s3=st()
        if s3['sit'] or s3['hs'] or s3['scope'] or s3['dlg'] or s3['ph'] or s3['car'] or s3['pan']:bad.append('STUCK after %s: %s'%(out,{k:v for k,v in s3.items() if v}))
        print(id,'| tip:',tip,'| at',hit[0],{k:v for k,v in {**hit[1],**{'then':{k:v for k,v in s2.items() if v}}}.items() if v and k not in('lock','tip')},'out:',out,*bad,flush=True)
    else:print(id,'| tip:',tip,'| nothing',flush=True)
    er=[l for l in req('errs','').decode().split('\n') if l and l!='none' and '404' not in l]
    if er:print('   ERR',er[-3:],flush=True)
ev("(()=>{if(!fp)enterFP(lp(LF.get('tst'),4.5,6,0),null);STEP(40);TL.length=0;return 1})()")
for room in sys.argv[1:]:
    L=js("beltRooms('house').find(r=>r.id==='%s').list.filter(e=>e.kind==='item').map(e=>e.x.id)"%room) if ':' not in room else room.split(':')[1].split(',')
    for i in L:
        try:one(i)
        except Exception as e:
            import traceback;print(i,'HARNESS',' < '.join(traceback.format_exc().split('\n')[-5:]),ev('1')[:200],flush=True)
print('USEDONE')
