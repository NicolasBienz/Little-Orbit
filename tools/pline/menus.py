"""A line by real mouse out of the workbench and out of the conveyor belt (after lot.js, sun.js, lines.js, up.js; page 1280 x 720): open Supply, take the card, click maker and lot. argv[1] = folder for a picture of each"""
import json,subprocess,sys,os,time
P=os.environ.get('UP_PORT','8771');D=sys.argv[1]
def post(p,b=''):return subprocess.run(['curl','-s','-m','60','-X','POST','--data-binary','@-','localhost:%s/%s'%(P,p)],input=b.encode(),capture_output=True).stdout
ev=lambda js:post('eval',js).decode().strip()
def hand(L):
    r=post('hand',json.dumps(L)).decode().strip()
    if r!='ok':print('  hand:',r[:300])
def lay(n):
    m=json.loads(ev('JSON.stringify(HXY((window.PLD||16)+10,4,1))'));l=json.loads(ev('JSON.stringify(HXY(7,0,0))'))
    print(n,'in hand:',ev('tool+" "+itemType'));hand([['move',*m],['step',2],['click',*m],['move',l[0]+4,l[1]],['step',3]]);open(D+'/menu-'+n+'.jpg','wb').write(post('shot'));hand([['click',*l],['step',4]])
    r=ev('(()=>{const L=Object.values(PLINE.all());return (L.length===1&&PLINE.power(PLINE.lotNet("tst")).have>0)+" "+L.map(r=>r.s+" ₵"+r.pd)+" "+TL.slice(-1)})()');print('ok  ' if r.startswith('true') else 'FAIL',n,r);hand([['key','Escape'],['step',2]])
ev('window.TL=window.TL||[];1')
# the workbench: Works, scroll to the card
ev('delete state.plines;PLINE.redo();BMN.set("desk");renderTray();for(let i=0;i<9;i++)BMN.tick();1');hand([['click',1071,115],['key','Control+a'],['type','wooden poles'],['step',4]]);time.sleep(.6);ev('for(let i=0;i<30;i++)BMN.tick();1')
b=ev('(()=>{const e=[...document.querySelectorAll(".bmB,.bmC")].find(c=>c.offsetParent&&c.textContent.includes("Wooden poles"));if(!e)return "none";const r=e.getBoundingClientRect();return JSON.stringify([r.left+r.width/2|0,r.top+r.height/2|0])})()')
if b[0]=='[':hand([['click',*json.loads(b)],['step',4]]);lay('desk')
else:print('FAIL desk: no card')
# the belt: Supply, slide right until the card is there, click it
ev('delete state.plines;PLINE.redo();BMN.set("belt");renderTray();1');hand([['click',864,474],['step',4]]);time.sleep(2)
def slide(t):
    pos='(()=>{const s=BELT.slots.find(s=>/%s/.test(s.lab.textContent));if(!s)return "gone "+BELT.slots.map(s=>s.lab.textContent).join("|");const r=s.lab.getBoundingClientRect();return r.width&&r.left>190&&r.right<1090?JSON.stringify([r.left+r.width/2|0,r.top+r.height/2|0]):"none"})()'%t
    for i in range(12):
        b=ev(pos)
        if b[0]=="[":time.sleep(4);b=ev(pos)
        if b[0]=='[':hand([['click',*json.loads(b)],['step',4]]);time.sleep(2);return True
        x=json.loads(ev('(()=>{const r=$("beltR").getBoundingClientRect();return JSON.stringify([r.left+r.width/2|0,r.top+r.height/2|0])})()'))
        if x[0]:hand([['click',*x]])
        time.sleep(1.5)
    print('FAIL belt',t,b);return False
if slide('Power lines') and slide('Clean'):lay('belt')
