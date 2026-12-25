"""Everything a goal, contract or quest counts must be counted somewhere:  python3 tools/worlds/check/counters.py   → counters read but never counted, a planet at a time"""
import re,glob,collections
S={f:open(f).read() for f in glob.glob('src/js/*.js')};W='store|sparta|mining|maze|atlantis|bolon|mecharis|pip|magic|noir|nhome'
rd=collections.defaultdict(set);ct=collections.defaultdict(set);loose=set()
for f,s in S.items():
    for m in re.finditer(r"PW\.n\(\s*'(%s)'\s*,\s*'([\w-]+)'"%W,s):rd[m[1]].add((m[2],f[7:]))
    for m in re.finditer(r"(?:PW\.count|(?:atxP)\(\s*'count')[\(,]\s*'(%s)'\s*,\s*(?:'([\w-]+)'|([^,)]+))"%W,s):
        (ct[m[1]].add(m[2]) if m[2] else loose.add((m[1],m[3].strip()[:40],f[7:])))
bad=0
for w in sorted(rd):
    b=sorted((k,f) for k,f in rd[w] if k not in ct[w])
    print(w,'read',len({k for k,_ in rd[w]}),'counted',len(ct[w]),'| read, not counted by name:',b or 'none');bad+=len(b)
print('counted with a name worked out (look by hand):');[print('  ',*l) for l in sorted(loose)]
