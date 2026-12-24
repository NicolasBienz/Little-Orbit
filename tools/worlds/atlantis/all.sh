# every machine played by somebody who knows the answer
for i in ${*:-stair gate2 avenue acro market arena obs hill baths palace heart aqua wall light tombs ships abyss}; do sh tools/items/r.sh eval "SOLVE('$i')" | head -c 300; echo; done; sh tools/items/r.sh errs | grep -v 404 | head -12 | cut -c1-260
