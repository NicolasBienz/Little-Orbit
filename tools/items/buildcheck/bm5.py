# moving everything by dragging: once by the mouse, money stays the same, undo brings it back
import sys;import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bm1 import *
ev("setView('up');setLvl(0,true);1")
for room in sys.argv[1:]:
    only=room.split(':')[1].split(',') if ':' in room else None;room=room.split(':')[0]
    for id in js("beltRooms('house').find(r=>r.id==='%s').list.filter(e=>e.kind==='item'&&!['rkpark','plwater'].includes(e.x.id)).map(e=>e.x.id)"%room):
        if only and id not in only:continue
        try:
            w=js("!!ITEM_BY['%s'].wall"%id);bad=[]
            ev("""(()=>{setTool('look');selDefault=true;setTool('pick');closePop();for(const k of[...objs.items.keys()])removeObj('items',k);state.items={};state.credits=1e6;const D=ITEM_BY['%s'],w=%d,r={type:D.id,lot:'tst',l:0,i:4,j:w?0:3,gx:4.5,gy:w?0:3.5,rot:0,...(D.sty?styNew(D):{})};if(D.cat==='wild')r.placed=1;if(D.grow)r.t0=Date.now()-9e9;if(SEED_T[D.id])dnaOf(r);if(!w)state.items[itemKeyFor(r)]=r;rebuild();commit();undoStack.length=redoStack.length=0;TL.length=0;const t=performance.now();while(!styReady(r,0)&&performance.now()-t<20000)STEP(1);BMS.cam(6,%s);STEP(3);return 1})()"""%(id,1 if w else 0,'3.4' if w else '6.2'))
            if w:
                c=js("BMS.card('%s','item:%s')"%(room,id));hand(['click',c[0],c[1]]);a=js("BMS.lot(4,.06,1.4)");hand(['move',a[0]+6,a[1]+6],['step',3],['move',*a],['step',3],['click',*a],['step',2],['key','Escape'],['step',2]);ev("state.credits=1e6;undoStack.length=redoStack.length=0;1")
            k=js("Object.keys(state.items)[0]");n0=js('BMS.sig()');m=js("BMS.mid('%s')"%k);b=js("BMS.lot(7,.06,1.4)" if w else "BMS.lot(7,5,0)")
            hand(['drag',m[0],m[1],b[0],b[1]],['step',3]);s=S();ks=js("Object.keys(state.items)")
            if len(ks)!=1 or ks[0]==k:bad.append('not moved: %s %s'%(ks,s['toast']))
            if s['mv']:bad.append('still in the hand %s %s'%(s['hov'],s['toast']));hand(['key','Escape'],['step',2])
            if s['cr']!=1e6:bad.append('money %s'%(s['cr']-1e6))
            u=S()['un'];hand(*([['key','Control+z']]*u))
            if js('BMS.sig()')!=n0:bad.append('undo differs')
            print('move',id,'ok' if not bad else '\n   '+'\n   '.join(bad),flush=True)
        except Exception as e:print('move',id,'HARNESS',repr(e)[:200],flush=True)
print('MOVEDONE')
