#!/bin/sh
# every test, one line each (what's wrong below it). Reloads the test browser first; about a minute and a half. all.sh hand | run: only the ones by mouse, or only the running ones
cd "$(dirname "$0")/../.."
sh tools/items/up.sh reload | tail -1; sh tools/belts/init.sh >/dev/null; sh tools/items/r.sh file tools/belts/fuzz.js >/dev/null
H="1-lay 2-heights 3-back 4-machines 5-joins 6-menus 7-move 8-old 10-storey 12-mixed 28-angle 30-sections 25-first 26-short 27-insert 27-side 31-grow 32-splice";R="13-undo-money 14-hubs 15-chains 16-worlds 17-ground 18-walk 19-walkway 21-steep 23-crash 24-among"
case "$1" in hand)R=;;run)H=;;esac
for t in $H $R; do o=$(timeout 100 sh tools/items/r.sh file tools/belts/t$t.js); echo "$t: $(echo "$o" | tail -1 | cut -c1-200)"; echo "$o" | grep "WRONG" | cut -c1-300; done
[ -z "$1$H" ] || { sh tools/items/r.sh file tools/belts/scene.js >/dev/null; echo "20-smooth: $(sh tools/items/r.sh file tools/belts/t20-smooth.js | tail -1)"; }
sh tools/items/r.sh errs | grep -v 404
