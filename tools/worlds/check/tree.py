"""tree.py PORT [styles, e.g. killer,wizard]   the skill tree with a real mouse (test browser with DEV=0, a save with Play pressed): empty tree, enough levels, K, then every node clicked in order.
Says what didn't unlock, wrong points, tooltips cut off. Then K closes, and again for what a click on a shut node says."""
import sys,json,urllib.request as U
P=sys.argv[1];ST=[s for s in (sys.argv[2] if len(sys.argv)>2 else '').split(',') if s]
def post(p,b):return U.urlopen(U.Request('http://localhost:%s/%s'%(P,p),data=b.encode()),timeout=280).read().decode()
ev=lambda j:post('eval',j);hand=lambda L:post('hand',json.dumps(L))
print(ev("profile.skills={};profile.psUsed={};profile.skillFree={};profile.skV=2;psSet(%s);{let t=0;for(let L=1;L<60;L++)t+=xpNeed(L);profile.xp=t;}xpLevel(profile.xp).L+' points '+skillPoints()+' free '+psFreeTotal()"%json.dumps(ST)))
print('K:',hand([['key','k'],['step',4]]),'open',ev("!skEl().hidden"))
ids=json.loads(ev("JSON.stringify(SKILL_TREES.flatMap(T=>T.nodes.map(n=>n.id)))"));left=ids[:];rnd=0;bad=[]
hand([['move',480,270]]+[['wheel',300]]*6)
while left and rnd<6:
    rnd+=1;nxt=[]
    for i in left:
        if ev("skillHas('%s')"%i)=='True':continue
        if ev("skOpenN(SKILL_BY['%s'])"%i)!='True':nxt.append(i);continue
        q=json.loads(ev("JSON.stringify([skillPoints(),psFreeTotal(),SKILL_BY['%s'].cost])"%i));r=hand([['press','[data-sk="%s"]'%i]])
        a=json.loads(ev("JSON.stringify([skillPoints(),psFreeTotal(),skillHas('%s'),(()=>{const r=$('skTip').getBoundingClientRect();return[$('skTip').hidden,r.left,r.top,r.right-innerWidth,r.bottom-innerHeight].map(x=>typeof x==='number'?Math.round(x):x);})()])"%i))
        spent=q[0]-a[0]+q[1]-a[1];w=[]
        if not a[2]:w.append('NOT UNLOCKED')
        if spent!=q[2]:w.append('cost %d points, says %d'%(spent,q[2]))
        if a[3][0]:w.append('no tooltip')
        elif a[3][1]<0 or a[3][2]<0 or a[3][3]>0 or a[3][4]>0:w.append('tooltip off the screen %s'%a[3])
        if r!='ok':w.append(r)
        if w:bad.append(i+': '+', '.join(w))
    if nxt==left:break
    left=nxt
print('unlocked',ev("SKILL_TREES.flatMap(T=>T.nodes).filter(n=>skillHas(n.id)).length"),'of',len(ids),'| left',left,'| wrong:',bad or 'none')
print('K:',hand([['key','k'],['step',3]]),'open',ev("!skEl().hidden"),ev("JSON.stringify({pts:skillPoints(),free:psFreeTotal(),used:profile.psUsed})"))
