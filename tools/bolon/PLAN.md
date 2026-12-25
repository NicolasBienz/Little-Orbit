# Bolon round two: who does what, and what the parts agree on

The user's words: "the bolon world needs a lot of work. some stores are going through walls. it needs better NPC animations and models. It needs a
working restaurant system, where npcs actually order, pay, sit down and eat, leave tips if it was a good service, leave the establishment, the plate is
dirty after they leave. this way the player can actually play as the restaurant owner. but in the bolon world it will be an npc who works as the owner.
just add the features so i can add them later to the player's planet."

Everybody works on a branch of their own, merges `claude/elegant-bardeen-b8wglg` first, edits only the files that are theirs (below), and pushes early.
Need a change in a file that isn't yours? Wrap the function from your own file, or tell the lead what to change.

| part | files that are yours |
|---|---|
| people: bodies, faces, clothes, poses, walking | `13n5a-bolon-bodies.js`, `13n5-bolon-people.js`, new `13n5a2-*.js`... |
| restaurant: the engine, Bolon's restaurant run by Doña Meche | new `13n5c-restaurant.js`, `13n5d-restaurant-bolon.js`; `bolFood()` in `13n2`; the food parts of `13n5b` and `13n6` (`dayFood`, `staffWaiter`, food in `bolStaff`, `BJOBS.food`) |
| dishes: plates, drinks, dirty plates, tips, trays, tubs | new `13n5e-dishes.js` |
| town: plaza, hotel, store, the kit | `13n1-kit.js`, `13n2-bolon-town.js` without `bolFood()` |
| parks: zoo, theme park, the wild, roads, landmarks | `13n-bolon.js`, `13n3`, `13n4`, `13n7` |
| days: what visitors and staff do outside the restaurant | `13n5b-bolon-days.js` without the food parts |
| own planet: the same restaurant on a lot of the player's, with the player as owner (hidden for now) | new `13n5f-restaurant-lot.js`, new `src/css/z-restaurant.css` |

## Limits for everybody

- **Size**: the published game is at 62.2 of 64 MiB. No new models, pictures or sounds: draw everything in code, reuse the sounds in `sounds/` (recorded ones, never beeps).
- Speed: a visitor on a normal computer keeps 60 fps. One draw for many of a kind (instancing or merging), detail by distance, nothing built while you look on (build during the flight there: `bolWork`).
- Style: 1930s rubber hose cartoon, ink outlines, Ecuador / Guayaquil. Texts in the game: short, numbers rather than descriptions, no emojis. The user calls using a thing "Interact" (right click).
- Never edit `index.html`/`game.js` by hand; when merging and they conflict, take either and rebuild. Names at the top level are shared by every file: grep before you use one.
- Don't touch CLAUDE.md: lines for whoever comes next go at the end of notes/bolon.md.

## People (N = a person, made by `pplNew(o)`, looks by `pplLook(N)`)

`N.p` world point of the feet, `N.f` facing (unit, along the ground), `N.v` speed, `N.pose`, `N.item` what the right hand holds, `N.hat/hair/fl/cols/sc/kid/fem`, `N.on` shown, `N.at` place, `N.g` the script (generator) he's running.
Scripts yield commands to `pplStep` (13n5): `{go:spot,run}` · `{wait:s,pose,f,each}` · `{until:fn,pose}` · `{sit:spot,wait,pose,each}` · `{hop:point|Object3D}`; a spot is `{p,f,at,k}`.

New, from the people part (anyone may use these names right away: an unknown pose falls back to `stand`, or `sit` when seated):

- `N.mood` -1 (angry) .. 0 .. 1 (delighted): the face shows it. `N.look3` a world point the head and eyes turn to, or null. `N.open=t+s` mouth moving (talking).
- `pplHand(N,'r'|'l',v,q)` → world point (and turn) of that glove, `pplHead(N,v)` → middle of the head: for things others put in his hands. `N.hold='tray'|'tub'|'plates'|'pad'|'menu'|'cup'` = how the arms carry it, walking too (the thing itself is drawn by whoever hands it over).
- standing: `stand walk hips wave talk point look photo reach pay cook wipe serve sweep` (as now) + `order` (reads the board, points) `greet` (one arm wide, shows the way) `bow` `note` (writes on a pad) `put` (sets something down on a table) `take` (picks it up) `wash` `chop` `stir` `flip` (a pan) `count` (money) `wait` (hands behind the back, rocks) `cross` (arms crossed, taps a foot) `laugh` `clap` `think` `brow` (wipes the forehead)
- seated: `sit lounge eat piano ride cheer` (as now) + `menu` (reads it) `call` (a hand up for the waiter) `cut` `drink` `chat` (talks with the hands) `full` (leans back, pats the belly) `napkin` `tip` (lays coins down) `drum` (fingers on the table, looks about, annoyed)
- Getting on and off a chair, picking up, putting down, starting, stopping and turning are movements of their own, not slides. `eat` lifts a bite every ~2.4 s; `N.bite` counts them.
- `pplInit(root)` draws into any group; `N.V` = the place on another planet he belongs to: `{R, way(N,spot)→[[unit vector,at]...], floor(d)→height over R, free(d)→bool}` (see `pplStep`).

## Restaurant (engine, 13n5c): works for any place V

```
V={ id, R, root,                       // planet radius, the group plates and people hang in
    seats:[{p,f,t,tp}],                // a chair: seat point, way he looks, table number, where his plate goes
    till:{p,f}, queue:[{p,f}...],      // who serves stands at till, the guests' line starts at queue[0]
    hatch:{p,f,put:[points]},          // where finished dishes wait, and where a waiter stands to take them
    cook:[{p,f,st}], sink:{p,f}, rest:[{p,f}...], door:{p,f}, owner:{p,f},
    menu:[ids], open:()=>bool, way/floor/free }   // the last three only off Bolon
rstNew(V) · rstTick(V,dt,t) · rstEnd(V)
function*rstVisit(V,N)                 // a guest's whole visit, for his script: line, choose, order, pay, find a table, wait, eat, tip or not, leave
rstHire(V,N,role)                      // role 'owner'|'cashier'|'waiter'|'cook'|'dish': N works there from now on
V.jobs                                 // what is to be done now: {k:'greet'|'order'|'cook'|'serve'|'clear'|'wash', p, for, dish, t0, who}
rstTake(V,who,job) · rstDone(V,who,job)// staff and the PLAYER ({me:1}) take the same jobs, so the player can be the owner, the waiter, the cook
V.st                                   // today: guests, served, lost, takings, tips, stars (0..5, from the last guests), clean plates left
```

Rules: a guest pays when ordering; how happy he is comes from the wait in line, the wait for the food, a clean table, the right dish, a greeting; a good visit leaves a tip on the table, a bad one none, a very bad one makes him leave
without eating (money back). The dirty plate (and the tip beside it) stays until somebody clears it; a table that isn't cleared is a table nobody likes to sit at; plates run out if nobody washes up.

## Dishes (13n5e)

```
RSP.menu                    // [{id,name,price,secs,st:'stove'|'grill'|'cold'|'bar',kind:'dish'|'drink'|'dessert'}]: Bolon's card
RSP.own(id)                 // the same row for one of the game's own dishes (PLATES, 12v4), for a player's restaurant
h=RSP.put(id,p,f,root)      // a served plate with its cutlery and napkin at world point p, the guest looking along f → handle (instanced: many plates, few draws)
h.k=0..1                    // how much is eaten: 0 just served (steams), 1 = the dirty plate with smears, crumbs, bones, a crumpled napkin
h.at(p,f) · h.vis(bool) · h.free()
other ids: 'glass' 'cup' 'tip' (k = how much) 'bill' 'menu' 'pad' 'tray' 'tub' (k = how full of dirty plates) 'stack' (clean plates, k = how many) 'suds' (the sink)
RSP.pic(id) → a small picture (data address) of a dish, for bubbles and cards
```

## Looking at it

`sh tools/items/r.sh file x.js` with, in this order, `tools/headless/start.js vclock.js plock.js pt.js bol0.js` → you're on Bolon; then `ptime.js` and `BTIME(.3)` (the visitors have had their morning), `W3(eye,at,w,h,fov)`/`WGRID([[eye,at,name],...])` pictures,
`BP(place,x,z,h)` a point there, `PEOPLE('food')`. Look at your work close up, from where a player stands, and in motion (film strips), not only from above.
