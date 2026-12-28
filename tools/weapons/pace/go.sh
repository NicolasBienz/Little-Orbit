# how fast weapon points come: go.sh '["snub"]' sparta|maze (UP_PORT set, test build made with DEV=0), then r.sh eval 'DRV(60)' again and again, ALV() = levels and where the points came from
R=tools/items/r.sh; H=tools/weapons/pace
for f in tools/headless/vclock.js tools/headless/plock.js tools/worlds/go.js $H/log.js $H/drv.js; do sh $R file $f; done
sh $R eval "window.W0=$1;window.GW='$2';$(cat $H/spset.js)"
sh $R file tools/worlds/$2/person.js
