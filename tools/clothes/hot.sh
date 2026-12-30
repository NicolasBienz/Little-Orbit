#!/bin/sh
# hot.sh [file.js ...] : put the clothes files into the running test browser without a build (all src/js/13zy-cl-* when none is named; a second or two). The kit first when it changed.
cd "$(dirname "$0")/../.." || exit 1
[ $# = 0 ] && set -- src/js/13zy-cl-*.js
python3 - "$@" <<'P'
import sys,urllib.request,os,re
P=os.environ.get('UP_PORT','8771')
def ev(s):return urllib.request.urlopen(urllib.request.Request('http://localhost:%s/eval'%P,data=s.encode()),timeout=120).read().decode()[:600]
for f in sys.argv[1:]:
    s=open(f).read().replace('var CLO={L:','CLO={L:',1)
    # a garment that's there already is replaced
    s="(()=>{const E=console.error,X=[];console.error=(...a)=>X.push(a.map(String).join(' ').slice(0,300));try{const A=CLO.add;if(A)CLO.add=G=>{delete CLO.L[G.id];const i=CLO.O.indexOf(G.id);if(i>=0)CLO.O.splice(i,1);for(const k of[...CLO.G.keys()])if(k.startsWith(G.id+':'))CLO.G.delete(k);return A(G);};\n"+s+"\n;if(A&&CLO.add!==A&&!/0kit/.test('"+f+"'))CLO.add=A;}catch(e){X.push(String(e.stack||e).slice(0,500));}console.error=E;return X.length?X:'ok';})()"
    print(os.path.basename(f),ev(s))
P
