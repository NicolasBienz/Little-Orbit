import math
exec(open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'econ.py')).read().split("for name,kw in")[0].replace("print(","(lambda *a:None)("))
def run(base,e,g,own=.5,ladders=1,H=20,start=4000,stop=1e9):
    m=start;n=[0]*ladders;S=[];cum=0;spent=0
    for i in range(int(H*60)+1):
        inc=sum(n)*e+work(i/60)*own;S.append((sum(n),inc*60,sum(n)*e*60,base*g**min(n),cum));m+=inc;cum+=inc
        while True:
            j=n.index(min(n));p=base*g**n[j]
            if p<=m and p/e<=stop:m-=p;n[j]+=1
            else:break
    return S
act=[work(i/60)*60 for i in range(1201)]
best=[]
for base in [400,500,600,800,1000,1200,1500,2000]:
  for e in [8,10,12,15,20]:
    for gi in range(4,31):
      g=1+gi/100;S=run(base,e,g,H=10)
      err=sum(abs(math.log(S[int(h*60)][1]/act[int(h*60)])) for h in [.25,.5,1,1.7,2.5,3.5,4.6,5.9,7.4,10])/10
      best.append((err,base,e,g))
best.sort();print(best[:12])
for err,b,e,g in best[:1]+[x for x in best if x[1]==1000 and x[2]==10][:1]+[x for x in best if x[1]==1000 and x[2]==15][:1]:
    print('\nPICK',b,e,g,round(err,3))
    for nm,kw in [('business',{}),('hands off',dict(own=0)),('miner+business',dict(own=1)),('5 ladders',dict(ladders=5))]:
        S=run(b,e,g,**kw);print(nm)
        for h in [0,.5,1,1.7,2.5,3.5,4.6,5.9,7.4,10,15,20]:
            s=S[int(h*60)];print('  h%4.1f active %6d | units %3d total %6d idle %6d next %7d back %5dmin'%(h,act[int(h*60)],s[0],s[1],s[2],s[3],s[3]/e))
