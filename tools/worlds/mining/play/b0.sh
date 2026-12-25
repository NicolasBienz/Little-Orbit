cd /home/user/Little-Orbit; S=${S:-/tmp/mplay}; python3 build.py | tail -1; DEV=0 python3 tools/test_build.py . /tmp/t >/dev/null; node --check /tmp/m.mjs; sh $S/new.sh; sh tools/items/r.sh file $S/pl1.js
sh tools/items/r.sh file $S/pl2.js
