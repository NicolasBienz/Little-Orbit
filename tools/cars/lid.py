# every way out of the car's engine view, with real keys and mouse: python3 tools/cars/lid.py PORT [shot.jpg]   (New Home, a car is put down)
import sys,json,urllib.request as U
P=sys.argv[1]
def q(path,b):return U.urlopen(U.Request(f'http://localhost:{P}/{path}',data=b.encode(),method='POST'),timeout=200).read()
ev=lambda s:q('eval',s).decode()
print(ev("""(()=>{if(CAR.on)carDrop();if(!fp)enterFP(Object.values(state.lots)[0]?new V3(...Object.values(state.lots)[0].c).normalize():camera.position.clone().normalize(),null);
for(const k in state.items)if(state.items[k].type==='beetle'){removeObj('items',k);delete state.items[k];}
const d0=fp.p.clone(),ax=new V3(0,1,0).cross(d0).normalize();let d=null;for(let a=0;a<60&&!d;a++){const e=d0.clone().applyAxisAngle(ax,(8+a)/R).normalize();if(!Object.values(state.items).some(i=>i.p&&new V3(...i.p).normalize().distanceTo(e)*R<5)&&![...LF.values()].some(F=>insideLot(F,e,3)))d=e;}
const f=new V3(0,1,0).cross(d).normalize();state.items.lidt={type:'beetle',p:d.toArray(),f:f.toArray()};addObj('items','lidt',state.items.lidt);ITMV++;return 'car '+!!d;})()"""))
for i in range(4):ev("styWork(60);finRun(1e3);NODRAW(2,.03);1")
ways=[('Esc',['key','Escape']),('E',['key','e']),('Space',['key','Space']),('left click',['click',640,300]),('right click',None),('Close button',None),('left click while it opens',['click',640,300])]
bad=0
for n,a in ways:
    r=ev("""(()=>{if(fp.hs)hsStop();const o=objs.items.get('lidt');const p=o.localToWorld(new V3(0,0,-2.6));fp.p.copy(p).normalize();fp.y=p.length()-R;return carLid('lidt','lid')+' ';})()""").strip()
    ev("NODRAW(%d,.05);1"%(8 if 'while' in n else 60))
    s=ev("(()=>{const b=document.getElementById('lidB');return (fp.hs&&fp.hs.ph)+' bar '+(!!b&&!b.hidden&&b.getBoundingClientRect().width>0);})()").strip()
    if n=='Esc' and len(sys.argv)>2:
        ev("STEP(1,.03);1");open(sys.argv[2],'wb').write(q('shot',''))
        ev("1");q('do',json.dumps([['key','r']]));print('R revs:',ev("''+(fp.hs.rev>0)").strip())
    if n=='right click':a=[['move',640,300,1],['down','right'],['up','right']]
    elif n=='Close button':
        x,y=json.loads(ev("(()=>{const r=document.querySelector('#lidB [data-x]').getBoundingClientRect();return JSON.stringify([r.x+r.width/2,r.y+r.height/2]);})()"));a=[['click',x,y]]
    else:a=[a]
    q('do',json.dumps(a));ev("NODRAW(110,.05);1");e=ev("(()=>[!fp.hs,!document.body.classList.contains('diving'),!document.getElementById('menuWrap')||document.getElementById('menuWrap').hidden].join())()").strip()
    ok=e=='true,true,true';bad+=not ok;print('ok ' if ok else 'BAD',n,'|',r,s,'|',e)
print('errors:',q('errs','').decode()[-300:]);print('ALL OUT' if not bad else f'{bad} BAD')
