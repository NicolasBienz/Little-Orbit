S=${S:-/tmp/mplay}; cd /home/user/Little-Orbit
curl -s -m 100 -X POST --data '1280,720' localhost:8771/reload; for f in tools/worlds/go.js tools/headless/vclock.js tools/headless/plock.js tools/headless/pt.js; do sh tools/items/r.sh file $f >/dev/null; done
sh tools/items/r.sh file $S/pl0.js
