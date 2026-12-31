"""Flying out together (src/js/13zy-co-9out-*), case by case, in the two pages of serve.py: A the host on 'Pebble', B his guest from 'Cobble'. Built like visit.py and uses its tools.
   python3 -u tools/friends/serve.py WEB PORT &      python3 -u tools/friends/out.py PORT [setup] [trip stay ...]      no names: all"""
import os,sys
_d=os.path.dirname(os.path.abspath(__file__));_s=open(os.path.join(_d,'visit.py'),encoding='utf-8').read();_n="if 'setup' in NAMES:setup()";assert _s.count(_n)==1
_head,_tail=_s.split(_n);__file__=os.path.join(_d,'visit.py');exec(compile(_head,'visit.py','exec'))
C.clear()
ST="JSON.stringify([CO.st,here(),flight?flight.dest+' '+flight.t.toFixed(2):'-',LND.on,!!rkInside,STORE.lock,COV.on,COT.stat()])"
def pic(p,js,f):
    import base64
    t=(post if p=='a' else lambda q,d:post('/b'+q,d))('/eval',js)
    if 'base64,' in t:open(f,'wb').write(base64.b64decode(t.split('base64,')[1].strip().strip('"')))
    else:say('   no picture:',t[:200])
STORY="storyGot().includes('sparta')||(profile.story=[...storyGot(),'sparta'],saveProfile());1"
def launch(to='sparta'):
    """the host picks the world from the pilot's chair"""
    until(a,"!flight&&!LND.on&&!!fp&&!fp.dive",'true',40);a("if(!rkInside)enterRocketNow();RI.tr=null;RI.deck=0;RI.seat='pilot';1");r=a(f"launchTo('{to}');1");return r
def host_go():a("const b=$('clsPan').querySelector('[data-a=go]');b.click();1")
def launch_alone():launch();host_go();until(a,"here()==='sparta'&&!LND.on&&!flight",'true',100)
def card(secs=10):return until(b,"!!$('coOut')&&!$('coOut').hidden",'true',secs)
def along():
    """the big word, then Go on the class screen"""
    b("$('coOut').querySelector('.oy').click();1");ok=until(b,"!!$('clsPan')&&!$('clsPan').hidden",'true',5);b("$('clsPan').querySelector('[data-a=go]').click();1");return ok
def arrived(f,secs=100):return until(f,"COT.in()&&!LND.on",'true',secs)
def host_home():a("if(!rkInside)enterRocketNow();RI.tr=null;RI.deck=0;RI.seat='pilot';if(!minis.get('nhome'))refreshMini();launchTo('nhome');1")
def trip_out():
    a(STORY);ok=visit();out();launch();ok=card()and ok;ok=along()and ok;host_go();ok=arrived(a)and ok;ok=arrived(b)and ok;return ok
same=lambda:(lambda x,y:(x==y,x[:60],y[:60]))(*[f("(()=>{const s=JSON.stringify(COT.W.sparta.pack(state)),t=JSON.stringify(sppPlace(state).map(o=>[o.k,...o.d.toArray().map(x=>+x.toFixed(4))]));let h=7;for(const c of s+t)h=Math.imul(h,31)+c.charCodeAt(0)|0;return s.length+' '+t.length+' '+h;})()")for f in(a,b)])
def back_home(secs=140):
    """the host flies home, his guest after him; both stand on the host's planet"""
    host_home();ok=until(b,"CO.st==='there'&&!LND.on&&!flight",'true',secs);return until(a,"here()==='nhome'&&!flight&&!LND.on",'true',60)and ok
WAR=r"\.wr\b|\.pw\.sparta|\.(res|inv|hot|bag|cl|clOn|hotSel|storage|wrm|ach|stats|got|kn|sum|dxp|diary)\b|\.credits|\.xp\b|\.lv\b|sparta"
@case
def trip():
    """the whole way: card, class, flight, both in the same world and in sight of each other, home with the host, and home alone"""
    B=before();ok=[trip_out()];say('   ',b(ST));s=same();say('   the same world:',s);ok.append(s[0]);time.sleep(1);ok+=[a("!!COT.same('1')&&COP.at?1:0")=='1'];a('if(rkInside)exitRocket();1');out();time.sleep(2)
    say('   seen:',a("!!COP.at('1')"),b("!!COP.at('h')"),'· saves on:',b('!STORE.lock'),'· his profile:',b("[COV.on,profile.level,!!profile.clOn].join(' ')"));ok+=[a("!!COP.at('1')")=='true',b("!!COP.at('h')")=='true',b('!STORE.lock&&!COV.on')=='true']
    ok.append(back_home());say('   ',b(ST));ok+=[b('COV.on&&STORE.lock&&!profile.clOn')=='true'];b('CO.home()');return after(B,new=WAR)and all(ok)
@case
def stay():
    """he stays; then the host cancels a second try; then he says nothing and is taken along; the line breaks and comes back out there; he flies home to his own planet by himself"""
    a(STORY);B=before();ok=[visit()];out();launch();ok.append(card());ok.append(b("$('coOut').querySelector('.os').textContent")!='');b("$('coOut').querySelector('.ox').click();1");time.sleep(1.5)
    say('   stays:',b(ST),b("$('coOut').hidden"),a("$('coOutS').innerHTML"));ok.append(b("$('coOut').hidden&&COV.there()&&STORE.lock")=='true')
    a("$('clsPan').querySelector('.wrX').click();1");ok.append(until(a,'!COT.T','true',6)and until(b,'!COT.T','true',6))
    launch();ok.append(card());ok.append(until(b,"COT.stat().A&&COT.stat().A.a===1",'true',20));say('   said nothing:',b("$('coOut').hidden"),b("$('coOutS').textContent"));host_go();ok.append(arrived(a)and arrived(b));out()
    b('LINE_WIRE.cut(5000);1');ok.append(until(b,'CO.st','lost',12));ok.append(until(b,'CO.st','out',20));time.sleep(1.5);ok.append(b("!!COP.at('h')")=='true'or a('!!rkInside')=='true');say('   the line is back:',b(ST))
    b("CO.home();1");r=after(B,new=WAR);say('   at the host:',a(ST),a('CO.P.size'));ok.append(a('COT.in()&&CO.P.size===0')=='true');host_home();ok.append(until(a,"here()==='nhome'&&!flight&&!LND.on",'true',90));return r and all(ok)
@case
def closed():
    """the host closes in the middle of it: told, 20 seconds, home with what he earned"""
    a(STORY);B=before();ok=[trip_out()];b("profile.credits+=77;PW.xp('sparta',5);saveProfile();1");k=b('profile.credits');a('CO.shut()');ok.append(until(b,'COT.stat().lost>0','true',10));say('   ',b('TL.slice(-1)[0]'))
    r=after(B,new=WAR);ok.append(b('profile.credits')==k);say('   his coins:',k,b('profile.credits'));host_home();ok.append(until(a,"here()==='nhome'&&!flight&&!LND.on",'true',90));return r and all(ok)
@case
def late():
    """he comes to visit while the host is out there, and flies after him; the host closes while he's on his way"""
    a(STORY);B=before();a("CO.role||CO.open();1");launch_alone();ok=[visit()];ok.append(card(20));ok.append(b("$('coOut').querySelector('.os').textContent")=='');ok.append(along());ok.append(until(b,"!!flight&&flight.dest==='sparta'",'true',60));ok.append(arrived(b));say('   ',b(ST));ok.append(same()[0])
    a('CO.shut()');r=after(B,new=WAR);host_home();ok.append(until(a,"here()==='nhome'&&!flight&&!LND.on",'true',90));return r and all(ok)
"""the rest of visit.py: what was asked for, one after the other"""
exec(compile(_n+_tail,'visit.py','exec'))
