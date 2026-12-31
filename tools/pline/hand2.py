"""More by real mouse (after lot.js, sun.js, with PLD 16): every style laid, a line from a pole, right click and Esc stop, the Delete tool."""
import json,subprocess,os
P=os.environ.get('UP_PORT','8771')
def post(p,b):return subprocess.run(['curl','-s','-m','100','-X','POST','--data-binary','@-','localhost:%s/%s'%(P,p)],input=b,capture_output=True,text=True).stdout.strip()
ev=lambda js:post('eval',js)
def hand(L):
    r=post('hand',json.dumps(L))
    if r!='ok':print('  hand:',r[:300])
xy=lambda x,y,h=0:json.loads(ev('JSON.stringify(HXY(%s,%s,%s))'%(x,y,h)))
def ck(n,js):r=ev(js);print(('ok   ' if r.startswith('true') else 'FAIL ')+n+'  '+r)
ev(open('tools/pline/lines.js').read());ev(open('tools/pline/up.js').read());ev('window.R0=composer.render;composer.render=()=>{};1');n='Object.keys(PLINE.all()).length';D=float(ev('window.PLD||16'))+10;m=xy(D,4,1);l=xy(7,0)
pick=lambda t:ev('setTool("item");itemType="%s";renderTray();0'%t)
for t in('plmess','plwood','plclean','plunder','pltower'):
    ev('delete state.plines;PLINE.redo();0');pick(t);hand([['click',*m],['move',l[0]+4,l[1]],['step',2],['click',*l],['step',4]]);ck(t+' laid','('+n+'===1&&PLINE.power(PLINE.lotNet("tst")).have>0)+" ₵"+Object.values(PLINE.all())[0]?.pd')
ev('delete state.plines;PLINE.redo();0');pick('plwood');g=xy(18,-5);hand([['click',*m],['move',*g],['step',2],['right',*g],['step',2]]);ck('right click stops, nothing laid','('+n+'===0)+" tool "+tool')
pick('plwood');hand([['click',*m],['move',*g],['step',2],['key','Escape'],['step',2]]);ck('Esc stops, nothing laid','('+n+'===0)+" tool "+tool')
pick('plwood');hand([['click',*m],['move',l[0]+4,l[1]],['step',2],['click',*l],['step',3]])
p=json.loads(ev('(()=>{const E=PLINE.E.values().next().value,p=E.P.find(q=>q[0]==="w")[5],v=p.clone().multiplyScalar(1+2.4/p.length()).project(camera),r=cvRect();return JSON.stringify([Math.round(r.left+(v.x+1)/2*r.width),Math.round(r.top+(1-v.y)/2*r.height)])})()'))
pick('plmess');h=xy(20,-9);hand([['click',*p],['move',*h],['step',2],['click',*h],['step',2]]);ck('a corner from a pole','('+n+'===1)+" lines"');hand([['click',*h],['step',3]]);ev('0');ck('second click there','true+" "+'+n+'+" lines "+TL.slice(-1)')
hand([['key','Escape'],['step',2],['key','Escape'],['step',2]]);b=ev('Object.values(PLINE.all()).map(r=>r.pd).join()');ev('setTool("delete");0');ck('Delete tool there','(tool==="delete")+" "+tool');hand([['move',*p],['step',2],['click',*p],['step',4]]);ck('Delete tool takes a line','(Object.values(PLINE.all()).map(r=>r.pd).join()!=="'+b+'")+" "+'+n+'+" "+TL.slice(-1)')
ev('composer.render=R0;1');print(post('errs','')[-200:])
