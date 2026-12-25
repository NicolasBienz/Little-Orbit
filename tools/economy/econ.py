import math,re
tgt=[100*10**(r/9) for r in range(10)]
print('target/h',[round(t*60,-2) for t in tgt])
RH=[0,.15,.5,1,1.7,2.5,3.5,4.6,5.9,7.4]
rank=lambda h:max(i for i,x in enumerate(RH) if h>=x)
def work(h):
    r=rank(h); f=0 if r==9 else (h-RH[r])/(RH[r+1]-RH[r]); return 100*10**((r+f)/9)
def sim(g,hands=.5,base=600,e=20,H=20,ladders=1,maxpb=1e9,own=1):
    m=4000;n=[0]*ladders;out=[];tot=0;dt=1/60
    for i in range(int(H*60)+1):
        h=i/60
        inc=sum(n)*e+work(h)*hands*own
        if i in [0,30,60,120,180,300,450,600,900,1200]: out.append((h,sum(n),round(inc*60),round(sum(n)*e*60),round(base*g**min(n)),round(base*g**min(n)/e)))
        m+=inc
        while True:
            j=n.index(min(n));p=base*g**n[j]
            if p<=m and p/e<=maxpb: m-=p;n[j]+=1
            else:break
    return out
for name,kw in [('today-like flat',dict(g=1.0,H=4)),('g1.05',dict(g=1.05)),('g1.08',dict(g=1.08)),('g1.10',dict(g=1.10)),('g1.12',dict(g=1.12)),('g1.15',dict(g=1.15)),('g1.10 five ladders',dict(g=1.10,ladders=5)),('g1.12 five ladders',dict(g=1.12,ladders=5)),('g1.12 hands off entirely',dict(g=1.12,own=0)),('g1.12 miner full work+units',dict(g=1.12,hands=1))]:
    print(name)
    for o in sim(**kw): print('  h%.1f units %d total/h %d passive/h %d next %d payback %d min'%o)
t=open('/home/user/Little-Orbit/src/js/13zw-parts.js').read()
pm=dict((a,int(b)) for a,b in re.findall(r'(\w+):(\d+)',re.search(r'PMK=\{(.*?)\},prtLow',t,re.S).group(1)))
print('market cap/min',sum(pm.values()),'per hour',sum(pm.values())*60)
