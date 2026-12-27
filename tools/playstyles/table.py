"""table.py [minutes ...]: every /tmp/ps/*.json (PACE.raw) side by side: money (cash in + goods), level, best rank at those minutes, and the longest stretch of one thing."""
import json,glob,sys
M=[int(x) for x in sys.argv[1:]] or [15,30,45,60,90]
for f in sorted(glob.glob('/tmp/ps/*.json')):
    try:R=json.load(open(f))
    except Exception as e:print(f,e);continue
    if isinstance(R,str):R=json.loads(R)
    if 'S' not in R:continue
    o=[]
    for m in M:
        S=[s for s in R['S'] if s['m']<=m]
        if not S or R['t']/60<m-3:o.append(f'{"-":>16}');continue
        s=S[-1];v=s['in']+s['goods']-R['g0'];o.append(f"{v:>8}₵ L{s['L']:<2} r{max([1,*s['ranks'].values()]):<2}")
    b=R['best'];print(f"{R['style']:<13}{R['how'][:34]:<35}"+' '.join(o)+f"  same thing {b['n']/60:.0f} min ({b['d']})")
