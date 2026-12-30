"""hot.py file.js...   puts changed jobs (SEAH.name={...}) and SLV.K / LAKE tables into the open test browser without loading it again (what is a const or a function of its own needs re.sh)"""
import sys,re,urllib.request
for f in sys.argv[1:]:
    t=open(f).read();out=[]
    for m in re.finditer(r'^SEAH\.\w+=\{.*?(?=^(?:SEAH\.|const |let |var |function|/\*|\{|SLV\.|fshHunt|LIV\.|$(?![\s\S])))',t,re.M|re.S):out.append(m[0])
    m=re.search(r'^\{const hunt=.*?^ lantern:.*?$',t,re.M|re.S)
    if m:out.append(m[0])
    print(f,len(out),urllib.request.urlopen(urllib.request.Request('http://localhost:8771/eval',data=('\n'.join(out)+'\n;0').encode()),timeout=60).read().decode()[:300])
