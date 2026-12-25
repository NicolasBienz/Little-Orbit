# sh lifego.sh [b1.js]  builds in normal play and lets the bot live
S=${S:-/tmp/mplay}; [ -n "$NOB" ] || { python3 build.py | tail -1; DEV=0 python3 tools/test_build.py . /tmp/t >/dev/null; }
curl -s -m 100 -X POST --data '1280,720' localhost:8771/reload; for f in tools/worlds/go.js $S/cam.js $S/games.js $S/life.js; do sh tools/items/r.sh file $f >/dev/null; done; sh tools/items/r.sh file $S/${1:-b1.js}
