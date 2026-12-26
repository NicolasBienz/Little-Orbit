"""How long until each gun: times.py run.txt [table.json]   run.txt = a play with earn.js; table.json = what GTAB() of earn.js says (another price table than the run's).
   Half of all he earns (and of the credits he starts with) goes into guns. bought: rank and price. made: rank, ore found, parts at what they're worth (his own factory), the workbench. A gun's time = the sooner of the two."""
import sys,json
L=open(sys.argv[1]).read().split('\n');E=[json.loads(l[5:]) for l in L if l.startswith('EARN {')];T=[json.loads(l[5:]) for l in L if l.startswith('GUNS {')]
T=json.load(open(sys.argv[2])) if len(sys.argv)>2 else T[0]
SHARE,START=.5,4000;V=T['v'];PARTS={'sframe','mplate','hydcyl','pscreen','chips','glass','plastic'};FREE={'wood','leaves','stone','coal','rope'}
def first(f):
    for i,e in enumerate(E):
        if f(e):return e['t']
    # further than the run: as fast as in its last hour
    a,b=E[max(0,len(E)-61)],E[-1];d=max(1,b['t']-a['t']);n=[k for k in b if k!='t']
    for m in range(1,3000):
        if f({k:b[k]+(b[k]-a.get(k,0))*m/d if k not in('rank','mz') else b[k] for k in n}):return b['t']+m
    return 9999
def buy(r,p):return first(lambda e:e['rank']>=r and SHARE*(START+e['cr'])>=p)
def make(r,n,s):
    c=sum(V[k]*q for k,q in n.items() if k in PARTS);return first(lambda e:e['rank']>=r and SHARE*(START+e['cr'])>=c and all(e.get(k,0)>=q for k,q in n.items() if k not in PARTS|FREE))+s/60
h=lambda m:'  -   ' if m>=9999 else f'{int(m)//60}:{int(m)%60:02d}'
rk={}
for e in E:rk.setdefault(e['rank'],e['t'])
print('ranks',{k:h(v) for k,v in rk.items()})
for i in range(0,len(E),30):print(h(E[i]['t']),{k:v for k,v in E[i].items() if k!='t'})
print(h(E[-1]['t']),E[-1])
for id,c,r,p,n,s,w in sorted(T['g'],key=lambda g:(g[2],g[3])):
    b,m=buy(r,p),make(r,n,s);print(f'{id:10}{c:9}r{r:<3}₵{p:<7}{h(min(b,m))}   bought {h(b)} made {h(m)}  worth {w}  {n}')
print()
for id,n,s,w in T['w']:print(f'{id:10}{h(make(1,n,s))}  worth {w} {n}')
