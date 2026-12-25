#!/bin/sh
# after a merge: each planet's own test player does a short piece of its work on the build that is loaded.   sh tools/lead/bots.sh PORT id ...   (ids below; no id = all of them; a line each: ok / BAD and what happened)
#   run it with setsid in the background for all of them (about a minute each), on two browsers side by side
P=$1; shift; cd "$(dirname "$0")/../.."; export UP_PORT=$P; W="$*"; [ -z "$W" ] && W="noir bolon maze sparta atlantis mecharis store mining magic pip home"
f(){ for q in "$@"; do timeout 60 sh tools/items/r.sh file $q >/dev/null 2>&1; done; }
e(){ timeout ${2:-110} sh tools/items/r.sh eval "(()=>{window.__e&&(__e.length=0);let r;try{r=(()=>{$1})();}catch(x){r='THREW '+String(x.stack).slice(0,300);}const E=[...new Set(window.__e||[])].filter(x=>!/404/.test(x)).slice(0,3);if(typeof r!=='string')r=JSON.stringify(r);return r+(E.length?' ERRORS '+JSON.stringify(E):'');})()" | tail -1 | cut -c1-900; }
sh tools/items/r.sh eval 'window.__e=window.__e||[];if(!window.__ce){window.addEventListener("error",e=>__e.push(String(e.message)));window.__ce=console.error;console.error=(...a)=>{__e.push(a.map(String).join(" ").slice(0,300));__ce(...a);};}1;' >/dev/null
f tools/worlds/go.js tools/headless/pt.js
g(){ e "GOTO('$1');try{if(CIN.on)cinSkip();}catch(x){}const r=renderer.render;renderer.render=()=>{};for(let i=0;i<20;i++)STEP(1,.05);renderer.render=r;return here();" 60 >/dev/null; }
D=tools/worlds
for w in $W; do case $w in
 noir) g noir; f $D/noir-you/playcase.js; echo "noir cases: $(e 'return PLAYCS(6,3);')"; echo "noir case rank 7: $(e 'return PLAYCS(2,7);')";;
 bolon) g bolon; f $D/bolon/bot.js $D/bolon/bot-hotel.js; for s in dish cook; do echo "bolon $s: $(e "return BSHIFT('$s',{lv:0,sk:0,skill:.9});")"; done; echo "bolon hotel porter: $(e "return BSHIFT('hoport',{lv:0,sk:0,skill:.9});")";;
 maze) g maze; f $D/maze/bot.js; echo "maze depth 1: $(e "return RUN({d:1,to:1,secs:150,god:1});")";;
 sparta) g sparta; f $D/sparta/war.js $D/sparta/bot.js; echo "sparta 60 s: $(e "return WBOT(60,{god:1});")";;
 atlantis) g atlantis; f $D/atlantis/solve.js; echo "atlantis machine: $(e "return SOLVE('market');")"; f $D/atlantis/career.js; echo "atlantis career: $(e "return ATCAR();")";;
 mecharis) g mecharis; f $D/mecharis/go.js $D/mecharis/fac.js; echo "mecharis recipes: $(timeout 100 sh tools/items/r.sh file $D/mecharis/recipes.js | tail -4 | cut -c1-600)";;
 store) g store; f $D/store/sim.js; echo "store: $(e "const a=NREAD();const b=NSIM(40,{h:9});return (a||'an empty district').slice(0,300)+' · '+NCP.L.length+' people';")";;
 mining) g mining; echo "mining: $(e "return JSON.stringify(PW.S('mining')).slice(0,300);")";;
 magic) g magic; echo "magic: $(e "return JSON.stringify(PW.S('magic')).slice(0,300);")";;
 pip) g pip; echo "pip: $(e "return JSON.stringify(PW.S('pip')).slice(0,300);")";;
 home) g home; echo "home: $(e "return Object.keys(state.items).length+' things';")";;
esac; done; echo "BOTS DONE $P"
