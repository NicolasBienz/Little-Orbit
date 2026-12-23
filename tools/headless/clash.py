import json,sys
sys.path.insert(0,'/tmp/tests');from mus import ev
NN='C C# D Eb E F F# G Ab A Bb B'.split()
for id in sys.argv[1].split(','):
    N=json.loads(ev("__t.evalT(`JSON.stringify(mNotes('%s'))`)"%id));bar=json.loads(ev("__t.evalT(`JSON.stringify([MSC['%s'].bar,MSC['%s'].ch])`)"%(id,id)));B,ch=bar;ch=ch.split(' ')
    N=[n for n in N if n[1] not in('bdr','cym','swl','gng','tri','snr')];C={}
    ringing={'hrp','glk','pno','tub','pzv','pzb','spc','bsn','tbn','tim'}
    for i,a in enumerate(N):
        for b in N[i+1:]:
            if b[0]>=a[0]+a[3]-.01:continue
            ov=min(a[0]+a[3],b[0]+b[3])-b[0]
            d=abs(a[2]-b[2])%12
            if d in(1,11) and ov>=.75:
                k=int(b[0]//B);C.setdefault(k,set()).add(f'{a[1]}:{NN[a[2]%12]}/{b[1]}:{NN[b[2]%12]}@{b[0]%B:.1f}')
    print('==',id,len(N),'notes');
    for k in sorted(C):print('  bar',k+1,ch[k%len(ch)],'; '.join(sorted(C[k]))[:260])
    # range check
    R={}
    for n in N:R.setdefault(n[1],[]).append(n[2])
    print('  ranges',{k:(min(v),max(v)) for k,v in R.items()})
