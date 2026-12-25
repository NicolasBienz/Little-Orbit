# sh career.sh : a whole career by the bot, log in $S/career.log, a save at every rank in $S/saves/rN.json
cd /home/user/Little-Orbit; S=/tmp/claude-0/s/860317054440/scratchpad; NOB=1 sh $S/lifego.sh > $S/career.log 2>&1
keep(){ for r in 2 3 4 5 6 7 8 9 10; do [ -s $S/saves/r$r.json ] || { sh tools/items/r.sh eval "window.RSAVE&&RSAVE[$r]?JSON.stringify(RSAVE[$r]):''" > $S/saves/t; grep -q '^{' $S/saves/t && mv $S/saves/t $S/saves/r$r.json; }; done; }
for i in $(seq 40); do timeout 270 sh tools/items/r.sh file $S/more.js >> $S/career.log 2>&1; keep; [ "$(sh tools/items/r.sh eval "PW.rank('mining')")" = 10 ] && break; done; echo END >> $S/career.log; sh tools/items/r.sh errs | grep -v 404 | tail -3 >> $S/career.log
