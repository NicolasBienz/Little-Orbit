#!/bin/sh
# mine.sh regex times swings
python3 - "$1" "$2" "$3" <<'P'
import sys,json,subprocess
L=[]
for i in range(int(sys.argv[2])):
    L.append(["js","GONEAR(/%s/,1.9,.4);1"%sys.argv[1]])
    for j in range(int(sys.argv[3])):L+= [["down","left"],["js","STEP(2);1"],["up","left"],["js","STEP(11,.06);1"]]
subprocess.run(["sh","tools/items/r.sh","do",json.dumps(L)],stdout=subprocess.DEVNULL)
P
sh tools/items/r.sh eval 'JSON.stringify([(VC.t/60000).toFixed(2),profile.xp,profile.res.stone,profile.res.wood])'
