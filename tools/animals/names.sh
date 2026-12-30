# names.sh file...   top-level names of these files that another file has too
cd "$(dirname "$0")/../.." || exit 1
for f in "$@"; do python3 - "$f" <<'P'
import re,sys,glob
f=sys.argv[1];t=open(f).read();N=set(re.findall(r'^function\*? (\w+)',t,re.M))
for l in re.findall(r'^(?:const|let|var) (.*)$',t,re.M):
    d=0;s='';
    for c in re.sub(r"'[^']*'|`[^`]*`|//.*",'""',l):
        if c in'([{':d+=1
        elif c in')]}':d-=1
        elif d==0:s+=c
    for x in re.split(r',',s.split(';')[0]):
        m=re.match(r'\s*(\w+)\s*(=|$)',x)
        if m and not re.match(r'\d',m[1]):N.add(m[1])
for g in glob.glob('src/js/*.js'):
    if g==f or g.endswith(f):continue
    s=open(g).read()
    for n in N:
        if re.search(r'^(?:const|let|var|function\*?)\b[^\n]*?(?:\b|,)'+n+r'\s*(?:=[^=>]|\(|,|;)',s,re.M) and re.search(r'^(?:function\*? '+n+r'\b|(?:const|let|var) (?:[^\n(]*,)?'+n+r'\b\s*[=,;])',s,re.M):print(f,n,g)
P
done
