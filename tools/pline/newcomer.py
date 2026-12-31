"""A newcomer's first line, all by mouse and keys, in the build players get (UP_PORT; lot.js and sun.js first): Little windmill in the open, fridge on the lot, what it says, the line, food in it. Prints a line a step; pictures into argv[1]."""
import json,subprocess,sys,os,time
P=os.environ.get('UP_PORT','8771');D=sys.argv[1]
def post(p,b,raw=0):r=subprocess.run(['curl','-s','-m','100','-X','POST','--data-binary','@-','localhost:%s/%s'%(P,p)],input=b.encode(),capture_output=True).stdout;return r if raw else r.decode()
ev=lambda js:post('eval',js).strip()
def hand(L):
    r=post('hand',json.dumps(L)).strip()
    if r!='ok':print('  hand:',r[:300])
xy=lambda x,y,h=0:json.loads(ev('JSON.stringify(HXY(%s,%s,%s))'%(x,y,h)))
def pic(n):open(D+'/'+n+'.jpg','wb').write(post('shot','',1))
def say(t):print(t.ljust(26),ev("'₵'+crHave()+'  '+Object.values(state.items).filter(r=>['hmill','fridge'].includes(r.type)).map(r=>r.type+' '+JSON.stringify(powerAt(r))).join('  ')+'  lines '+Object.keys(PLINE.all()).length+'  said: '+TL.slice(-2).join(' / ')"))
def card(q,name):
    ev("BMN.set('house');renderTray();1");hand([['click',1062,490],['key','Control+a'],['type',q],['step',4]]);ev('for(let i=0;i<40;i++)BMN.tick();1');time.sleep(.5);ev('for(let i=0;i<40;i++)BMN.tick();1')
    b=ev("(()=>{const e=[...document.querySelectorAll('.bmC')].find(c=>c.offsetParent&&c.textContent.includes(%s));if(!e)return 'none '+[...document.querySelectorAll('.bmC')].map(c=>c.textContent).join('|').slice(0,200);const r=e.getBoundingClientRect();return JSON.stringify([Math.round(r.left+r.width/2),Math.round(r.top+r.height/2)])})()"%json.dumps(name))
    if b[0]!='[':print('no card',name,b);sys.exit(1)
    hand([['click',*json.loads(b)],['step',4]])
ev("window.TL=window.TL||[];if(!window.TLW){window.TLW=1;const t0=toast;toast=m=>{TL.push(String(m));return t0(m);};}state.credits=900;delete state.plines;state.plv=1;for(const k in state.items)if(['hmill','fridge','fwind'].includes(state.items[k].type))delete state.items[k];window.UPX=5;rebuild();commit();1")
ev(open('tools/pline/lines.js').read().split("delete state.plines")[0]+"}catch(x){}return'ok'})()");ev("window.AT_||(()=>{const c=new V3(...state.lots.tst.c),e=basisAt(c);window.AT_=(x,y)=>c.clone().addScaledVector(e[0],x/R).addScaledVector(e[1],y/R).normalize();})();1");ev(open('tools/pline/up.js').read());say('start')
card('little windmill','Little windmill');m=xy(24,3);hand([['move',m[0]-20,m[1]],['move',*m],['step',30],['click',*m],['step',6]]);say('windmill put down')
card('fridge','Fridge');f=xy(4,0);hand([['move',f[0]-10,f[1]],['move',*f],['step',40],['click',*f],['step',10]]);say('fridge put down')
card('power line','Messy cables');q=xy(24,3,1);g=xy(7,2);hand([['move',*q],['step',2],['click',*q],['step',2],['move',*g],['step',3]]);pic('n1');print('tag:',ev("$('plTag')?.innerText.replace(/\\n/g,' · ')"));hand([['click',*g],['step',10]]);say('line laid');pic('n2')
hand([['key','Escape'],['step',20]]);say('a second later')
print(post('errs','').strip()[-300:])
