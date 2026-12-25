# Rules for the planet sessions

About seventeen Claude sessions work on Little Orbit at the same time, each on its own planet (or a part of one) and its own branch. The lead session (`session_019CYbhQqrRaGYzTB4W2g7ia`) checks each branch, merges it and puts it online.

What the user asked for, in their words: "use agents to perfect the game's mechanics in each planet. remember each planet is a playstyle so they should work by themselves. perfect features in the mining, fabric and restaurant worlds.
use as many agents as you want." ("fabric" = factory.) And: "put the work into different agents if it helps. there is a lot of usage left". The user is away: no questions to them, decide yourself and note what you decided.

## What "a planet works by itself" means

Somebody picks a profession when they start (Miner, Automator, Manager, Killer, Wizard, Explorer, Roleplayer, Builder...) and only ever wants to play on that profession's planet. They must find a whole game there. Check your planet against this list:

1. **The first five minutes**: you land, you see at once what this place is and what to do, and you do something fun with your hands within a minute. No wall of text.
2. **The loop**: something you do again and again that feels good by itself (sound, weight, juice, a little skill), pays, and gets better as you do. Something to decide, not only something to click.
3. **Growth for hours**: a career of about 10 ranks, tools and upgrades you feel at once, new areas, rarer finds, harder and better paid work. The first rank takes about 5 minutes, the last one is reached after some 6 to 10 hours; after that stars without an end.
4. **Money in and out**: it earns credits and has good things to spend them on, here.
5. **Goals**: a short one (this contract), a middle one (the next rank or upgrade), a long one (something big you see from the landing on and will finish at the end).
6. **Living there**: a place to sleep, eat, drink, wash and rest (`profile.needs`, 12q6/12q61), so you never have to fly home.
7. **Surprise**: things that happen by themselves, secrets, collections, people with something to say, reasons to come back tomorrow.
8. **It's alive**: it looks and sounds like a place where things go on when you're not doing anything.

First play your planet as it is, as somebody new to it, for a good while (a bot helps: `tools/headless/pt.js`). Write down what there is, what's missing from the list above, and the loop you'll build: `tools/worlds/<your planet>/PLAN.md`, one page. Then build in the order of what the player gets most out of,
one finished, tested piece after the other, saving after each. At the end play it again from a fresh save as a stranger, and fix what bothers you. Depth over breadth: six things that work and feel great beat twenty thin ones.

## The user's rules (all of them count)

- Right click = use/talk/take (the game sends it as `fpInteract('key')`); left click = act with what's in your hand. In texts write `<kbd class="rc" aria-label="Right click"></kbd>`, never "press E". WASD to walk, never click to walk.
- Menus show numbers and short labels, **no descriptions** (stats only). The user writes the planets' descriptions (`WORLD_DESC`): leave them empty. People may talk: short, funny, one or two sentences at a time.
- Nothing is given for free in normal play: no starting gifts, no free credits. The test copy has endless credits, all skills and all worlds (`DEV_BUILD`); test as a player too: `DEV=0 python3 tools/test_build.py . /tmp/t3`. Creative mode (04c) = everything free and open; it must work there as well (`have`, `needPay`, `CREATIVE`).
- Real things sound like recordings: use the sounds in `sounds/` (`sample(name,{g,rate,at,off,dur})`, `busIn('npc'|'foe'|'wx',fn)`), pitched and layered. Never beeps for real things.
- No emojis as icons, no gradients-and-glass look: drawn icons (`ICON[...]`, inline SVG with an ink outline) and the cartoon panels the kit gives you. Text in a panel at least 14 px, buttons at least 36 px high.
- A 1930s rubber-hose cartoon look with rich detail. Look at 13n* (Bolon), 13o* (Lumbra), 13m* (Atlantis) for the level the user likes. Nothing goes through walls, nothing floats, nobody walks through things.
- The user's own creature models (Cool Ass Monkey, the green alien helper, the marmot, Little, the roadrunner, the purple monster, the Red Monster) keep their shape and colours; you may add animations. The first style of the stretchy sofa is never touched. The rifle statue and the flags aren't yours.
- Skills: every skill costs 1 point; don't add, move or rename skills in the tree (tell the lead if your planet needs it). In the texts a branch is called a "skill". A profession gives its whole skill.
- Family friendly: cartoon fights with a water gun, no blood, no real people, no brands.
- Saves: never rename a save key; old saves keep working; everything new goes into `PW.S('<world>')` (see the kit) or into your world's own state. A world that is saved today and changes its ground or places needs a careful upgrade that keeps what the player built or owns.

## Git (this replaces what CLAUDE.md says about pushing and the artifact)

- Work on your own branch only (it's in your prompt). Never push to `main` or `claude/elegant-bardeen-b8wglg`, open no pull request, never update the game on claude.ai: the lead does that.
- `sh tools/items/save.sh "message"` commits and pushes your branch without the generated `game.js` and `index.html`. Save after every finished piece, the first time within half an hour: your machine can disappear.
- `sh tools/items/sync.sh` brings in the lead's newest work: when you start, when the lead says so, and before your last test.
- Don't edit CLAUDE.md. What the next person must know goes in the header comment of your files, and a line or two at the end of your topic's file in `notes/` (they merge by themselves).

## Your code

- New files of your own, with the prefix from your prompt. Everything in src/js shares one scope: wrap helpers in a block `{ … }`, give top-level names your own prefix, grep before you use a name. In files that exist only one-line hooks; others are working in them too.
- **Size: the online game has very little room.** Code only, compact, about 150 KB of source for your whole part (your prompt says if it's more). No new models, pictures or music; new sounds only if nothing in `sounds/` can do it, at most 60 KB in all, CC0, and say where from.
- **Speed**: your planet's code costs nothing on other planets (first line of a tick: am I on it?). Shapes are made during the flight there, a few ms a frame (see `atlWork`, `bolWork`, `magWork`, `mineWork` and how 13pa calls them), shared and instanced; aim at the frame time the planet has now, no more than 15% above it. No garbage per frame.
  People and animals far away do less. Lit materials; nothing recompiles shaders in play (the number of lights never changes: `lampPool`, ALIEN_PL).
- Drawing things in code: Bolon's building kit 13n1 (`bkExt`, `K.pw`, signs `BK_ART`), Lumbra's 13o1, the furniture kit 12w8b, creatures 13zx-creatures (`CRK`), the machine kit 13zx-0machkit, glow 13zx-glow, people 13n5a (`pplGeo`, poses, looks). Use them, in this order of preference: what exists on your planet, a kit, something new.

## The planet kit: `src/js/12zw-planet-kit.js` (its header is the manual)

So that all planets feel like one game, these come from the kit, in your planet's colour. It's in the lead's branch now (`sync.sh`); its header lists everything, also what came later: `PW.fair(w,minutes)` (what work is worth at the player's rank), `PW.pick` (choose one of up to four cards), `PW.hud` (a strip at the top for something running, with a clock), `PW.give`, `PW.post`, result cards with rows and stars, and ranks that ask for something besides points (`ok`, `needs`). To see it all on any planet: `r.sh file tools/worlds/kit.js`, then `r.sh eval 'PWDEMO()'`.

    PW.def('mining',{job:'Miner',acc:'#ff8a3c',ranks:[{n:'Trainee'},{n:'Digger',at:150,gets:['Steel pick','Level −1']},…],star:3000,board:{…},shop:{…},ups:[…],album:[…],tabs:[…]})
    PW.S(w)                your planet's saved object (yours to fill; the kit keeps its own things in it under k)      PW.save()   after a change worth keeping
    PW.pts(w,n,p)          career points (p: a world point where "+n" floats up) → rank ups with a card and a fanfare      PW.rank(w) 1…      PW.star(w)
    PW.count(w,key,n=1)    lifetime counters ("felled", "guests"): contracts and goals look at them      PW.n(w,key) reads one
    PW.open(w,tab)         the planet's panel: Contracts · Career · Shop · Workshop · Collection · your own tabs.  PW.close()
      contracts            board:{who:'Foreman',slots:4,take:3,tpl:[{id,r:1,to:9,w:1,make(rnd,rank)=>({t:'40 iron ore',ic:'iron',need:{iron:40}  or  key:'felled',n:12,  pay:{cr:300,pts:40,res:{coal:5},item:{bed:1}},secs:600})},…]}   offers come by themselves, scaled to the rank
      shop                 shop:{sell:[{k:'iron',p:12},…],buy:[{k:'rope',n:5,p:120,r:2,need:{…}},{item:'mlantern',p:900},…]}   selling prices go up and down by the day
      ups                  [{id:'pack',n:'Backpack',ic:svg,lv:[{t:'30 ore'},{t:'60 ore',cr:400,need:{iron:20},r:2},…]}]   PW.up(w,'pack') → 0…  what level you have
      album                [{id:'ammonite',n:'Ammonite',ic:svg,g:'Fossils'},…]   PW.found(w,id) → true the first time (with a card)
      tabs                 [{id:'smelt',n:'Smelter',html(S){…},click(f,arg,S){…}}]   buttons in your html carry data-f="name:arg"
    PW.spot(w,{at:()=>worldPoint,r:2,t:'Smelter',a:'Open',on:()=>true,use(){…}})   something you can right click: finds the nearest you look at, shows its name and what the click does     returns a handle with .off()
    PW.say(id,name,lines,[[text,fn],…],{pitch})   somebody talks (the cartoon speech box), with up to four answers
    PW.mark(w,()=>[{at:worldPoint,ic:svg,c:'#ffd84a',edge:1,far:200},…])   round marks over places or people; edge: also shown at the screen's edge, pointing there (for what you're after now, one or two at most)
    PW.goal(w,[{id,t:'Chop 10 wood',s:'short how',done:()=>…,n:()=>[have,need],on:()=>…},…])   quests under the map while you're on that planet, one after the other
    PW.float(p,'+₵40')   a number going up at a place      PW.card({t:'Rank 4',n:'Digger',gets:[…]})   the big card      PW.every(w,key,secs)   true once every so many real seconds (kept in the save)      PW.day()   number of today      PW.rnd(seed) → ()=>0..1

The planet's own mechanics are yours to invent; careers, contracts, shops, workshop upgrades, collections, talk, marks and quests go through the kit. If something is missing in it, tell the lead what you need.

Money (the user's plan, tools/economy/PLAN.md): every way of playing brings the same an hour, cash and what its goods sell for together: ₵100 a minute at rank 1, ×1.29 a rank, 1,000 at rank 10 (`ecoGoal(rank)`, 13zz9). Measure it with a test player, don't only reckon it. Upgrades cost 300 to 1,000 at first, 3,000 to 10,000 in the middle, 25,000 to 80,000 at the end.
Finished contracts also give skill points' XP (`xpGain`, the kit does it).

## Testing (tools/items/README.md: the test browser that stays open)

    NOBL=1 sh tools/setup.sh                    once in a fresh workspace
    sh tools/items/up.sh                        build, check, start; wait for "ready" in /tmp/serve8771.log            up.sh reload after a change in src/
    sh tools/items/r.sh file tools/worlds/go.js        then   r.sh eval 'GOTO("mining")'      its header lists the helpers: WP, TPME, SUNUP, NODRAW, VW, VME
    sh tools/items/pic.sh 'VW(state.landing,[0,-12,4],[0,0,1],55)' /tmp/a.jpg       pictures; look at them, critically, often
    sh tools/items/r.sh errs                    the page's errors (two 404 lines are normal)

Load `tools/headless/vclock.js`, `plock.js`, `pt.js` for a bot with a clock of its own (`RUNQ(secs)`, `GO(dir)`, `TAP('Use')`, `CLICK()`), and `r.sh hand '[…]'` for real mouse and keys (panels). Every feature: played by the bot from start to end; looked at in pictures by day and night, near and far, first and third person; saved, page loaded again (`/again`), still right;
left by rocket and come back (a real flight: `tools/lead/rfly.sh`); with a fresh save as a player (DEV=0); in Creative. After changes in shared functions also look at one other planet. `tools/lead/lint.sh` finds names that don't exist (`npm i -g eslint` first).

## Reporting (`send_message` to the lead)

1. After your plan: five lines, what you'll build. Don't wait for an answer.
2. Each time a big piece is finished, tested and saved: what it does, so the lead can merge it. The lead merges often: keep your branch working at every save.
3. At the end: what the player can do now from landing to the last rank, hooks in shared files, what you couldn't check, ideas left over. Then stay available for corrections.

Save and report often: the account's weekly limit can stop every session at any moment (until Monday 17:00 UTC), and what isn't on your branch then isn't in the game. So always finish one thing a player can use before you begin the next, the most fun first.

Also when something shared is broken. Answers from the lead arrive as messages.
