#!/usr/bin/env python3
# white.py OLD.json WHITE.json [PORT]   the one-time repair of brown plank houses that turned white (12wa6). OLD = a save with plank walls (old.sh a5f76af), WHITE = the same after 06b15ad (FROM=OLD.json old.sh 06b15ad WHITE.json).
# Cases: the account keeps an older copy · it keeps none · the copy is another game's. Each: open, Play, count, load the page again. A few walls that were never planks are painted white first: they must stay white
import json,sys,os,time
OLD,WHITE=sys.argv[1:3];PORT=sys.argv[3] if len(sys.argv)>3 else os.environ.get('UP_PORT','8771');sys.argv=['cloud.py',WHITE,PORT];os.environ['CASE']='none'
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cloud.py')).read().split("want=os.environ")[0])
old=json.load(open(OLD));N=KEEP[2];on=json.loads(old[N]);wn=json.loads(S0[N]);plank=[k for k,w in on['walls'].items() if w['style']=='plank'];own=[k for k,w in wn['walls'].items() if w['style']=='wship' and k not in plank]
other=[k for k,w in wn['walls'].items() if w['style'] not in('wship',)][:5]
for k in other:wn['walls'][k]['style']='wship'
roofs=[k for k,r in wn['items'].items() if r['type']=='roof'][:2]
for i,k in enumerate(roofs):
    wn['items'][k]['wl']='wship'
    if i==0 and k in on['items']:on['items'][k]['wl']='plank'
fl=list(wn.get('fills',{}))[:2]
for i,k in enumerate(fl):
    wn['fills'][k]['wall']='wship';on['fills'][k]['wall']='plank' if i==0 else 'log'
S0[N]=json.dumps(wn);old[N]=json.dumps(on);print(len(plank),'plank walls once,',len([w for w in wn['walls'].values() if w['style']=='wship']),'white now,',len(other),'of them the player\'s own; roofs',roofs,'connectors',fl)
SEE="JSON.stringify({white:Object.values(state.walls).filter(w=>w.style==='wship').length,brown:Object.values(state.walls).filter(w=>w.style==='wplnk').length,plank:Object.values(state.walls).filter(w=>w.style==='plank').length,own:%s.filter(k=>state.walls[k].style==='wship').length,roofs:%s.map(k=>state.items[k].wl),fills:%s.map(k=>state.fills[k].wall),drawn:objs.walls.size,walls:Object.keys(state.walls).length,items:Object.keys(state.items).length,mark:state.wplk,n:WPK.n})"%(json.dumps(other),json.dumps(roofs),json.dumps(fl))
def run(d,title,want):
    if os.environ.get('ONLY') and os.environ['ONLY'] not in title:return True
    f=f'/tmp/cloudcase{PORT}.json';open(f,'w').write(json.dumps(d));post('restore',f);post('eval',open(ROOT+'/tools/worlds/go.js').read());post('eval',open(ROOT+'/tools/saves/check.js').read());a=json.loads(post('eval',SEE));time.sleep(1)
    post('eval','(()=>{const f=wpkRun;WPK.max=0;wpkRun=function(...a){const g=f(...a),n=g.next.bind(g);return{next(){const t=performance.now(),r=n();WPK.max=Math.max(WPK.max,performance.now()-t);return r;}};};return 1})()')
    post('eval','SVPLAY()')
    for i in range(30):post('eval','NODRAW(3)');time.sleep(.4)
    w=float(post('eval','WPK.max'))
    q=json.loads(post('eval',SEE));ok=all(q[k]==v for k,v in want.items()) and q['drawn']==a['drawn'];print('ok   ' if ok else 'WRONG',title,'|',json.dumps(q),'| longest step %.1f ms'%w);return ok
t0=now-20*H;bro=game('X',now-1*H);acc=account(game('X',now-1*H))
def bak(gid,s,day):
    o=copy.deepcopy(s);p=json.loads(o[KEEP[0]]);p['gid']=gid;o[KEEP[0]]=json.dumps(p);return{k.replace('u1/','u1/bak-%d-'%day):{**v,'daily':1} for k,v in account(o).items()}
base={'neon-orbit-settings':'{}'}
R=[]
cl=dict(acc,**bak('g1',game('X',t0,save=old),t0));R.append(run({'__init':FAKE,**bro,'fake-cloud':json.dumps(cl)},'an older copy in the account: brown again',dict(brown=len(plank),white=len(other)+len(own),own=len(other),roofs=['wplnk','wship'][:len(roofs)],fills=['wplnk','wship'][:len(fl)],mark=1)))
n=len([w for w in wn['walls'].values() if w['style']=='wship'])
R.append(run({'__init':FAKE,**bro,'fake-cloud':json.dumps(acc)},'no older copy: as it was',dict(brown=0,white=n,mark=1)))
R.append(run({'__init':FAKE,**bro,'fake-cloud':json.dumps(dict(acc,**bak('g2',game('X',t0,save=old),t0)))},"another game's copy: as it was",dict(brown=0,white=n,mark=1)))
s2=game('X',now-1*H);w=json.loads(s2[N]);w['wplk']=1;s2[N]=json.dumps(w);R.append(run({'__init':FAKE,**s2,'fake-cloud':json.dumps(dict(account(s2),**bak('g1',game('X',t0,save=old),t0)))},'already done once: never again',dict(brown=0,white=n,mark=1)))
print('ALL OK' if all(R) else 'WRONG')
