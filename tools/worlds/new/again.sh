# again.sh : new build, same save, standing again
cd /home/user/Little-Orbit; export UP_PORT=8772; R="timeout 100 sh tools/items/r.sh"; T=$($R eval 'MAN.t')
$R eval 'save();saveProfile();try{saveNow&&saveNow()}catch(e){};1' >/dev/null; sleep 1
python3 build.py >/dev/null && DEV=0 python3 tools/test_build.py . /tmp/t3 >/dev/null && echo BUILT
curl -s -m 280 -X POST localhost:8772/again | head -c 200; echo
for f in tools/headless/vclock.js tools/headless/plock.js tools/lead/newgame.js; do $R file $f >/dev/null; done
for i in 1 2 3; do o=$($R eval 'NEWGAME(56000)'); case "$o" in *stands*) echo "$o" | tail -c 260;break;; esac; done
$R file tools/worlds/new/person.js; $R eval "MAN.t=$T;here()+' '+JSON.stringify([state.credits,profile.res.stone,profile.res.wood,profile.level,profile.newHome&&1])"; $R errs | grep -v 404 | tail -3
