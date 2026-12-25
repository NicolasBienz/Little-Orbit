cd /home/user/Little-Orbit; S=${S:-/tmp/mplay}
python3 build.py >/dev/null && cp game.js $S/chk.mjs && node --check $S/chk.mjs 2>&1 | head -8 | cut -c1-300 | tee $S/chk.txt; [ -s $S/chk.txt ] && exit 1
sh tools/items/up.sh reload | tail -1; sh tools/items/r.sh file tools/worlds/go.js >/dev/null; sh tools/items/r.sh file $S/cam.js>/dev/null
sh tools/items/r.sh eval "GOTO('mining',{fresh:1})+' done '+MC.done"; sh tools/items/r.sh errs | grep -v 404 | sort | uniq -c | head
