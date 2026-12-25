"""Moves things by dragging them with the mouse:  python3 tools/build/move.py PORT id,id,...     same thing, another place, money the same, undo and redo exact"""
import sys,json,os
B=os.path.dirname(os.path.abspath(__file__));A=sys.argv[:];sys.argv=['bm',A[1],'']
exec(open(B+'/bm.py').read().split("for id in sys.argv[2]")[0])
KEY="Object.keys(state.items).find(k=>state.items[k].lot==='tst')"
def one(id):
    ev("setTool('look');BMR();BMV(5,5,{d:18});{const r={type:'%s',lot:'tst',l:0,i:4,j:4,gx:4.5,gy:4.5,rot:0};if(ITEM_BY[r.type].grow)r.t0=Date.now();if(ITEM_BY[r.type].stairs){delete r.gx;delete r.gy;}state.items[itemKeyFor(r)]=r;}rebuild();commit();for(let i=0;i<40;i++){styWork(30);STEP(1,.016);}setTool('pick');STEP(2);BMT();BMK('a');1"%id)
    q=J("JSON.stringify(BMO(%s))"%KEY)
    if not q:return'BAD '+id+' nowhere to grab it'
    c=J("state.credits");k0=ev(KEY);do(['move',*q],['down'],['move',q[0]+30,q[1]+10,3],['move',q[0]+110,q[1]-40,5]);wait([]);do(['up']);ev('STEP(2)');k1=ev(KEY);n=J("Object.values(state.items).filter(r=>r.lot==='tst').length");t=ev('BMT()');bad=[]
    if n!=1:bad.append('%s of them'%n)
    if k1==k0:bad.append('did not move')
    d=(J("state.credits") or 0)-c
    if d and not J("!!ITEM_BY['%s'].grow"%id):bad.append('money %s'%d)
    ev("BMK('b');1");do(['key','Control+z']);r=ev("BMQ('a')")
    if r!='same':bad.append('undo '+r[:160])
    do(['key','Control+y']);r=ev("BMQ('b')")
    if r!='same':bad.append('redo '+r[:160])
    return('BAD ' if bad else 'ok  ')+id+' '+'; '.join(bad)+(' · '+t[:120] if bad else '')
for id in A[2].split(','):
    try:print(one(id),flush=True)
    except Exception as e:print('CRASH',id,repr(e)[:200],flush=True)
