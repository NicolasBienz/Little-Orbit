# every thing up close against its shapes for further off (tools/items/farcmp.js): UP_PORT=.. sh tools/items/farcmp.sh OUTDIR [from] [to] [round]
# writes OUTDIR/list.txt and OUTDIR/worst.jpg; all 2,050 looks take some minutes, so give several browsers a part each
# as on a 1080p screen with the best graphics (STY.ms: the light shapes are made faster than in the game)
O=$1; i=${2:-0}; T=${3:-99999}; S=${4:-30}; R="sh tools/items/r.sh"; mkdir -p $O; N=$($R file tools/items/farcmp.js | tail -1); [ $T -gt $N ] && T=$N
$R size 1920,1080 | tail -1; $R eval "SET.gfx='high';STY.ms=90;1" | tail -1
while [ $i -lt $T ]; do $R eval "FCA($i,$S)" | tail -1; for k in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do J=$($R eval "NODRAW(12,.05);FCJ()" | tail -1); [ "$J" = "0" ] && break; done; echo "$i jobs left $J · $($R eval "FCB()" | tail -1)"; i=$((i+S)); done
$R eval "FCTOP(5000)" > $O/list.txt; sh tools/items/pic.sh "FCSH(0,36,3)" $O/worst.jpg | tail -1; sh tools/items/pic.sh "FCSH(36,36,3)" $O/worst2.jpg | tail -1; echo FARCMPDONE
