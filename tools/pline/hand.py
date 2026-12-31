"""The tool by real mouse and keys (after lot.js, sun.js): lays a line with a corner, chooses, drags, deletes a section, undo, restyles, Esc. Prints what's in state.plines after each step."""
import json,subprocess,sys,os
P=os.environ.get('UP_PORT','8771')
def post(p,b):return subprocess.run(['curl','-s','-m','100','-X','POST','--data-binary','@-','localhost:%s/%s'%(P,p)],input=b,capture_output=True,text=True).stdout
ev=lambda js:post('eval',js)
def hand(L):
    r=post('hand',json.dumps(L))
    if r.strip()!='ok':print('  hand:',r[:300])
xy=lambda x,y,h=0:json.loads(ev('JSON.stringify(HXY(%s,%s,%s))'%(x,y,h)))
def say(t):print(t.ljust(22),ev("(()=>{const L=PLINE.all();return Object.keys(L).map(k=>L[k].s+(L[k].a?L[k].a.k:'-')+L[k].n.length+(L[k].b?L[k].b.k:'-')+' ₵'+L[k].pd).join(' | ')+'  drawn '+PLINE.E.size+'  tool '+tool+'  nets '+[...PLINE.nets().N.values()].map(n=>n.lots.length+'L'+n.lines.length+'P'+n.K.length+'K').join()+'  panel '+(($('plPan')&&!$('plPan').hidden)?$('plPan').innerText.replace(/\\s+/g,' '):'-')+'  '+(window.TL||[]).slice(-1)})()"))
ev(open('tools/pline/lines.js').read());ev(open('tools/pline/up.js').read())
D=float(ev('window.PLD||16'))+10
ev('TL.length=0;setTool("item");itemType="plwood";renderTray();0')
m,g,l=xy(D,4,1),xy(18,-5),xy(7,0)
hand([['click',*m],['move',*g],['step',2]]);say('start');hand([['click',*g],['move',*l],['step',2]]);say('corner');hand([['click',*l],['step',3]]);say('laid')
hand([['key','Escape']]);say('Esc, tool away')
pole=lambda i,h=2:json.loads(ev("(()=>{const k=Object.keys(PLINE.all())[0],E=PLINE.E.get(k),p=E.P.filter(q=>q[0]!=='b')[%d][5],v=p.clone().multiplyScalar(1+%s/p.length()).project(camera),r=cvRect();return JSON.stringify([Math.round(r.left+(v.x+1)/2*r.width),Math.round(r.top+(1-v.y)/2*r.height)])})()"%(i,h)))
hand([['click',*pole(0)],['step',2]]);say('click a pole');
if len(sys.argv)>1:open(sys.argv[1],'wb').write(subprocess.run(['curl','-s','-X','POST','localhost:%s/shot'%P],capture_output=True).stdout)
p=pole(0);hand([['drag',p[0],p[1],p[0]+50,p[1]-10],['step',2]]);say('drag it')
hand([['press','#plPan [data-del]'],['step',2]]);say('delete the section')
ev('undo();0');say('undo');ev('undo();0');say('undo the drag');ev('redo();0');say('redo')
hand([['click',*pole(0)],['press','#plPan [data-all]'],['press','#plPan [data-cu]'],['step',2]]);say('whole, Customize');hand([['press','#plPan [data-s="u"]'],['step',3]]);say('underground')
hand([['key','Escape'],['step',2]]);say('Esc')
print(post('errs',''))
