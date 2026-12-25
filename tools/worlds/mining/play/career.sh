# sh career.sh : a whole career by the bot, log in $S/career.log
cd /home/user/Little-Orbit; S=${S:-/tmp/mplay}; NOB=1 sh $S/lifego.sh > $S/career.log 2>&1
for i in $(seq 40); do timeout 270 sh tools/items/r.sh file $S/more.js >> $S/career.log 2>&1; [ "$(sh tools/items/r.sh eval "PW.rank('mining')")" = 10 ] && break; done; echo END >> $S/career.log; sh tools/items/r.sh errs | grep -v 404 | tail -3 >> $S/career.log
