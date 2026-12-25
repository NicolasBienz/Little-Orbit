# bm2.py up|table ids|rooms : everything once upstairs, or on a table
import sys;import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bm1;from bm1 import *
def reset(lv,j=2.2):
    hand(["step",1]);req("do",'[["up"],["up","right"]]')
    ev("""(()=>{setTool('look');selDefault=true;setTool('pick');closePop();CUZ.on=false;for(const k of[...objs.items.keys()])removeObj('items',k);state.items={};state.storage={};state.credits=1e6;
    for(let i=0;i<10;i++)for(let j=0;j<10;j++){const k=fk('tst',i,j,1);if(%d)state.floors[k]={lot:'tst',i,j,l:1,style:'oak'};else delete state.floors[k];}for(const j of[0,9])for(let i=0;i<10;i++){if(j)state.walls[wk('tst',i,10,0,0)]={lot:'tst',i,j:10,d:0,l:0,style:'plaster'};const k=wk('tst',i,0,0,1);if(%d)state.walls[k]={lot:'tst',i,j:0,d:0,l:1,style:'plaster'};else delete state.walls[k];}
    rebuild();commit();setLvl(%d,true);undoStack.length=redoStack.length=0;TL.length=0;BMS.cam(6,4+%s);return 1})()"""%(lv,lv,lv,j))
def place(room,id,q):
    c=js("BMS.card('%s','item:%s')"%(room,id));hand(['click',c[0],c[1]])
    ev("(()=>{const t=performance.now();while(!styReady({...styNew(ITEM_BY['%s']),type:'%s'},0)&&performance.now()-t<20000)STEP(1);return 1})()"%(id,id))
    a=js("BMS.lot(%s,%s,%s)"%q);hand(['move',a[0]+6,a[1]+6],['step',3],['move',a[0],a[1]],['step',3]);h=S();hand(['click',a[0],a[1]],['step',2],['key','Escape'],['step',2]);return h
def grab(k):
    m=js("BMS.mid('%s')"%k);hand(['click',m[0],m[1]],['step',2]);return m if js('popSel&&popSel.key')==k else None
def up(room,id,wall):
    bad=[];reset(1);n0=js('BMS.sig()');h=place(room,id,(4,.06,js('WALL_H')+1.4) if wall else (5,4,js('WALL_H')));s=S()
    if s['n']!=1:return ['not placed: %s %s'%(h['hov'],s['toast'])]
    r=js("Object.values(state.items)[0]")
    if r.get('l')!=1:bad.append('level %s'%r.get('l'))
    k=js("Object.keys(state.items)[0]");y=js("(()=>{const o=objs.items.get('%s');o.updateMatrixWorld(true);const b=new THREE.Box3();const inv=new THREE.Matrix4().copy(o.matrixWorld).invert();o.traverse(m=>{if(m.isMesh&&m.visible&&m.geometry&&!m.isInstancedMesh){m.geometry.boundingBox||m.geometry.computeBoundingBox();b.union(m.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld)));}});return[+b.min.y.toFixed(2),+b.max.y.toFixed(2)]})()"%k)
    m=grab(k)
    if not m:bad.append('not selected')
    pic(id+'_u')
    if m:
        hand(['press','#objIcons [data-p=sell]'],['step',2])
        if S()['n']:bad.append('not sold')
    n=S()['un'];hand(*([['key','Control+z']]*n))
    if js('BMS.sig()')!=n0:bad.append('undo differs')
    if y[0]<-.35:bad.append('(reaches %s below the floor)'%y[0])
    return bad
def table(room,id):
    bad=[];reset(0);place('kitchen','table',(5,4,0));t=js("Object.keys(state.items)[0]");top=js("styTopOf(state.items['%s'])"%t);n0=js('BMS.sig()');h=place(room,id,(5,4,top));s=S()
    if s['n']!=2:return ['not placed: %s %s'%(h['hov'],s['toast'])]
    k=js("Object.keys(state.items).find(k=>k!=='%s')"%t);r=js("state.items['%s']"%k)
    if not r.get('y'):bad.append('not on the table')
    m=grab(k)
    if not m:bad.append('not selected on the table: %s'%js('popSel'))
    pic(id+'_t')
    if m:
        f0=r.get('rot');req('do',json.dumps([['move',m[0],m[1]],['down','right'],['move',m[0]+30,m[1],2],['move',m[0]+75,m[1],3],['up','right']]));hand(['step',2]);q=js("state.items['%s']"%k)
        if not q or q.get('rot')==f0:bad.append('not turned: %s'%S()['toast'])
    ev("closePop();1");m=js("BMS.mid('%s')"%t);b=js("BMS.lot(8,5,0)");hand(['drag',m[0],m[1],b[0],b[1]],['step',3]);s=S();L=js("Object.values(state.items).map(r=>[r.type,r.gx,r.gy,r.y||0])")
    if len(L)!=2 or L[0][1:3]!=L[1][1:3] or L[0][1]==5:bad.append('moved the table: %s %s %s'%(L,s['mv'],s['toast']))
    if s['mv']:hand(['key','Escape'])
    t=js("Object.keys(state.items).find(k=>state.items[k].type==='table')");c0=S()['cr']
    if grab(t):
        hand(['press','#objIcons [data-p=store]'],['step',2]);s=S()
        if s['n'] or s['sto'].get(id)!=1 or s['sto'].get('table')!=1 or s['cr']!=c0:bad.append('table stored: %s %s'%(s['n'],s['sto']))
    else:bad.append('table not selected')
    return bad
def main():
    mode=sys.argv[1]
    for room in sys.argv[2:]:
        for i in js("beltRooms('house').find(r=>r.id==='%s').list.filter(e=>e.kind==='item'%s).map(e=>e.x.id)"%(room,"&&onTopOk(e.x.id,lookSz(e.x.id))" if mode=='table' else '')):
            try:b=up(room,i,js("!!ITEM_BY['%s'].wall"%i)) if mode=='up' else table(room,i)
            except Exception as e:
                import traceback;b=['HARNESS '+' < '.join(traceback.format_exc().split('\n')[-5:])]
            print(mode,i,'ok' if not b else '\n   '+'\n   '.join(b),flush=True)
if __name__=='__main__':main()
