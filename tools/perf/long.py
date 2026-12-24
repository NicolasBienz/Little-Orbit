"""long.py prof.json prof.txt [depth] : the long frames of a flight, each as a tree of calls (long.sh runs it)"""
import json,sys
P=json.load(open(sys.argv[1]));m,S,r=json.loads(open(sys.argv[2]).read());D=int(sys.argv[3]) if len(sys.argv)>3 else 60;print(r)
N={n['id']:n for n in P['nodes']};up={c:n['id'] for n in P['nodes'] for c in n.get('children',[])}
t=P['startTime'];T=[]
for s,d in zip(P['samples'],P['timeDeltas']):t+=d;T.append((t/1000,s))
def names(i):
    o=[]
    while i in N:
        o.append(N[i]['callFrame']['functionName'] or '(anon)');i=up.get(i)
    return o[::-1]
m0=next(a for a,s in T if any('pmark' in z for z in names(s)));off=m0-m
for a,b,l in S:
    tree={}
    x=[(q,s) for q,s in T if a+off<=q<=b+off]
    for k,(q,s) in enumerate(x):
        d=(x[k+1][0] if k+1<len(x) else b+off)-q;c=tree
        for n in names(s)[1:]:
            e=c.setdefault(n,[0,{}]);e[0]+=d;c=e[1]
    print('  %s: %.0f ms'%(l,b-a))
    def show(c,ind,path):
        L=[(n,e) for n,e in sorted(c.items(),key=lambda z:-z[1][0]) if e[0]>=max(12,(b-a)*.12)]
        if len(L)==1 and L[0][1][1] and ind<D:   # a chain of calls on one line
            n,e=L[0];show(e[1],ind,path+[(n,e[0])]) if any(z[0]>=max(12,(b-a)*.12) for z in e[1].values()) else print('    '+'  '*ind+' < '.join(p for p,_ in (path+[(n,e[0])])[-9:])+' %.0f'%e[0]);return
        if path:print('    '+'  '*ind+' < '.join(p for p,_ in path[-9:])+' %.0f'%path[-1][1])
        for n,e in L:show(e[1],ind+1,[(n,e[0])]) if any(z[0]>=max(12,(b-a)*.12) for z in e[1].values()) else print('    '+'  '*(ind+1)+n+' %.0f'%e[0])
    show(tree,0,[])
