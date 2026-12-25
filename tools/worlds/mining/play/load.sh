# sh load.sh 6 : the bot's save from that rank, landed on the mining planet (browser on $UP_PORT)
S=${S:?a folder with saves/ and two/}; cd /home/user/Little-Orbit
curl -s -m 100 -X POST --data '1280,720' localhost:$UP_PORT/reload >/dev/null
python3 -I -c "
d=open('$S/saves/r$1.json').read()
print('(()=>{const D='+d+';STORE.lock=true;localStorage.clear();for(const k in D)localStorage.setItem(k,D[k]);return Object.keys(D).length;})()')" > $S/two/ld.js; sh tools/items/r.sh file $S/two/ld.js; echo
curl -s -m 200 -X POST --data '' localhost:$UP_PORT/again >/dev/null
for f in tools/worlds/go.js tools/headless/vclock.js tools/headless/plock.js tools/headless/pt.js; do sh tools/items/r.sh file $f >/dev/null; done
sed 's/GOTO("mining",{fresh:1});RUNQ(1);const r=GOTO("mining",{fresh:1})/const r=GOTO("mining")/' $S/two/pl0.js > $S/two/pl0b.js; sh tools/items/r.sh file $S/two/pl0b.js
sh tools/items/r.sh eval 'window.D_=JSON.stringify(profile),1' >/dev/null
for f in pl1 pl2 lv lv2 wet walk; do sh tools/items/r.sh file $S/two/$f.js >/dev/null; done
# lv2.js opens Level 3 for tests: the save's own repairs again
sh tools/items/r.sh eval '(()=>{const n=JSON.parse(D_).pw.mining.drill|0;mcS().drill=MN.drill=n;return"drill "+n;})()'
