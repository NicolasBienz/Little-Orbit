# load the helpers and go to Atlantis in the open test browser
for f in tools/worlds/go.js tools/worlds/atlantis/av.js tools/worlds/atlantis/map.js; do sh tools/items/r.sh file $f >/dev/null; done
sh tools/items/r.sh eval 'GOTO("atlantis")'; for i in 1 2 3 4 5 6; do sh tools/items/r.sh eval 'seaWork(1e9);SEAC.done&&atxWork(1e9);ATX.made' | grep -q true && break; sleep 1; done; sh tools/items/r.sh eval 'JSON.stringify([ATX.made,ATX.dead,ATX.L.length,ATL.done])'; sh tools/items/r.sh errs | tail -5
sh tools/items/r.sh eval 'NOON(P(10,-50))'
