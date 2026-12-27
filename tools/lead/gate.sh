#!/bin/sh
# before every update of the artifact: lands on every planet with the build that is loaded, two browsers at once, and walks 2 seconds there; any error = don't update.
#   sh tools/lead/gate.sh TESTPORT PLAYERPORT        (both pages freshly reloaded; about a minute)      last line: GATE OK or GATE FAILED
A=$1; B=$2; cd "$(dirname "$0")/../.."; T=$(mktemp -d)
one(){ P=$1; shift; export UP_PORT=$P; sh tools/items/r.sh file tools/worlds/go.js >/dev/null
sh tools/items/r.sh eval 'window.__e=[];if(!window.__ce){window.addEventListener("error",e=>__e.push(String(e.message)));window.__ce=console.error;console.error=(...a)=>{__e.push(a.map(String).join(" ").slice(0,300));__ce(...a);};}1;' >/dev/null
for w in "$@"; do timeout 100 sh tools/items/r.sh eval "(()=>{__e.length=0;const r=renderer.render;let a='',t=performance.now();try{if('$w'==='nhome'&&!WORLDS.nhome){profile.homeBoom=1;createNewHome({name:'New Home',size:50,water:20});registerNewHome();}a=GOTO('$w');try{if(CIN.on)cinSkip();}catch(e){__e.push('film '+e.message);}renderer.render=()=>{};keys.add('KeyW');for(let k=0;k<40;k++)STEP(1,.05);keys.clear();}catch(e){__e.push('THREW '+String(e.stack).slice(0,260));}finally{renderer.render=r;}let d='';try{STEP(1,.03);}catch(e){__e.push('DRAW '+String(e.stack).slice(0,260));}const E=[...new Set(__e)].filter(x=>!/404/.test(x)).slice(0,4);return (E.length?'BAD ':'ok  ')+'$w '+a+' · '+((performance.now()-t)/1000).toFixed(1)+' s '+(E.length?JSON.stringify(E):'');})()" | tail -1 | cut -c1-900; done; }
# (and back to planets that were left before: their shapes were put away, 13pb)
(one $A sparta maze mining bolon home nhome sparta bolon | tee $T/a) & (one $B noir mecharis atlantis magic pip trading store noir atlantis | tee $T/b) & wait
# and no name that one file gives to window while another declares it itself (shadow.sh)
sh=$(sh tools/lead/shadow.sh $B); echo "names: $sh"
n=$(cat $T/a $T/b | grep -c "^ok"); [ $n -ge 17 ] && [ "$sh" = ok ] && echo "GATE OK" || echo "GATE FAILED ($n of 17, names $sh)"; rm -rf $T
