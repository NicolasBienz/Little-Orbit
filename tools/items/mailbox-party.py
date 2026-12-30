"""An invitation from another player, from the toast to the letter in the mailbox and the ticket. Two players in one browser: python3 -u tools/party/serve.py 8765 8772, then UP_PORT=8772 python3 tools/items/mailbox-party.py [picture.jpg]"""
import os,sys,time,urllib.request,json
P=os.environ.get('UP_PORT','8772');bad=0
def post(path,body='',t=200):return urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}{path}',body.encode() if isinstance(body,str) else body),timeout=t).read()
def ev(js,b=''):return post(b+'/eval',js).decode()
def fil(f,b=''):return ev(open(f).read(),b)
def ok(n,r):
    global bad;bad+=not r;print('ok' if r else 'NOT','',n)
for f in('tools/items/lot.js','tools/biz/biz.js','tools/party/party.js','tools/party/two.js'):fil(f)
print('host',ev('PSET(0)')[:200]);post('/b/open')
for f in('tools/items/lot.js','tools/items/sun.js','tools/party/two.js','tools/items/mailbox-play.js'):fil(f,'/b')
print('guest',ev('DONE&&DONE();state.credits=5000;ROCKET();STEP(20,.05);JSON.stringify([MBX.key(),MBX.has()])','/b'))
ev("PTY.data().box=[];MAIL.badge();window._ts=[];{const t0=toast;toast=function(t,...a){_ts.push(t);return t0(t,...a);}}1",'/b')
print('sent',ev('PGO({fee:40,len:10,inv:1})'));ev('LIVE(1)');ev('LIVE(1)','/b')
for i in range(30):
    n=ev('MAIL.live().length','/b')
    if n=='1':break
    time.sleep(1)
ok('the invitation is there',n=='1');time.sleep(2);ok('toast says where',"An invitation is in your mailbox" in ev('_ts.join("|")','/b'));ev('LIVE(0)','/b')
ev('MBGO(0,1.2);STEP(40,.05);1','/b');s=ev('JSON.stringify([MBX.now.un,MBX.now.flag,$("bpTip").innerText])','/b');print(s);ok('flag up, one letter',json.loads(s)[0]==1 and json.loads(s)[1]>.9)
ev('fpInteract("key");STEP(26,.05);1','/b');time.sleep(1.2);s=ev('$("mbPage").innerText','/b');print(repr(s[:300]));ok('the page shows it with its ticket','40' in s and 'Pay' in s or 'Buy' in s or 'party' in s)
if len(sys.argv)>1:open(sys.argv[1],'wb').write(post('/b/shot'))
r=ev('(()=>{const b=$("mbPage").querySelector("[data-m=act]");if(!b)return"no button "+$("mbPage").innerHTML.slice(-900);b.click();STEP(8,.05);return JSON.stringify([MBX.pg.on,$("pwPick")&&!$("pwPick").hidden,$("pwPick")&&$("pwPick").innerText])})()','/b');print(r)
ok('the ticket asks for the pay, the page is shut',r.startswith('[false,true'))
if r.startswith('[false,true'):
    ev('$("pwPick").querySelector("button").click();LIVE(1);1','/b')
    for i in range(30):
        q=ev('JSON.stringify([!!flight,here(),PAV.on,state.credits,Object.keys(PTY.data().my).length])','/b')
        if json.loads(q)[0] or json.loads(q)[2]:break
        time.sleep(1)
    print(q);ok('paid and on the way',(json.loads(q)[0] or json.loads(q)[2]) and json.loads(q)[4]==1)
for b in('','/b'):
    ev('LIVE(0)',b);e=[x for x in post(b+'/errs').decode().split('\n') if '404' not in x and x!='none'];ok('no page errors '+(b or '/a'),not e);e and print(e)
print('ALL OK' if not bad else f'{bad} WRONG')
