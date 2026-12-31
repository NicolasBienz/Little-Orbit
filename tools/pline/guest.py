"""A friend on a planet with a power line: he sees it, may read the meter (real mouse), can't change anything.   python3 -u tools/friends/serve.py WEB PORT &   python3 -u tools/pline/guest.py PORT [picture.jpg]"""
import sys,os,json,time
H=os.path.dirname(os.path.abspath(__file__));P=sys.argv[1];PIC=sys.argv[2] if len(sys.argv)>2 else None
sys.argv=[sys.argv[0],P];g={'__name__':'visit','__file__':os.path.join(H,'../friends/visit.py')};src=open(g['__file__']).read().split('\n@case')[0]
g['__file__']=os.path.abspath(g['__file__']);exec(compile(src,'visit.py','exec'),g);a,b,post,until,visit,out=[g[k] for k in('a','b','post','until','visit','out')]
F=lambda n:open(os.path.join(H,n),encoding='utf-8').read();bad=[]
def ok(n,c,more=''):
    print('ok  ' if c else 'FAIL',n,more,flush=True)
    if not c:bad.append(n)
g['setup']();a(F('../items/lot.js'));print('host',a('window.PLS="w";window.PLD=12;1'),a(F('lines.js'))[-200:]);a('PUT("fridge",3,3,0);rebuild();commit();1')
k=a('PK');ok('host has a line',a('PLINE.own()&&!!PLINE.all()[PK]')=='true');g['live']();ok('the guest is there',visit());out();a('FRDlive(1)')
q='JSON.stringify(state.plines)';ok('same lines',a(q)==b(q));ok('he sees them',b('PLINE.see()&&!PLINE.own()&&PLINE.E.size===1')=='true',b('[PLINE.see(),PLINE.own(),PLINE.E.size].join()'))
b('FRDlive(0)');foot=F('foot.js').split('out.push(\'meter sign')[0]+"out.push('at the meter');}}catch(e){out.push(e.stack)}finally{composer.render=r0;}return out.join();})()"
print(b('window.PK=%s;if(CUZ.on)cuzSet(false);1'%json.dumps(k)),b(foot)[:400]);time.sleep(.3);tip=b('STEP(3,.05);frTip().replace(/<[^>]+>/g," ")');ok('the sign',tip.strip().startswith('Meter'),tip)
def hand(L):return post('/b/hand',json.dumps(L))
post('/b/size','1600,900');hand([['step',4]]);size=json.loads(b('JSON.stringify([innerWidth,innerHeight])'));hand([['right',size[0]//2,size[1]//2],['step',5]]);time.sleep(1)
t=b('const e=$("plMet");e&&!e.hidden?e.textContent:"closed"');ok('right click opens the panel','made an hour' in t,t);n=b('$("plMet")?[...$("plMet").querySelectorAll("button,input")].map(x=>x.getAttribute("aria-label")).join():""');ok('nothing in it but Close',n=='Close',n)
if PIC:
    import urllib.request;open(PIC,'wb').write(urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}/b/shot',data=b'',method='POST')).read())
hand([['key','Escape'],['step',2]]);ok('Esc closes it',b('$("plMet")?.hidden')=='true')
r=b('(()=>{const p=PLINE.plan({s:"m",a:{k:"l",l:"tst"},b:{k:"g",p:AT0()}});return [p.ok,p.why,typeof SKE.click].join()})()'.replace('AT0()','fp.p.clone()'));print('     a plan of his:',r)
time.sleep(2);ok('nothing changed on either side',a(q)==b(q) and k in a(q));ok('no errors',g['errs']());print('ALL GOOD' if not bad else 'BAD: '+', '.join(bad))
