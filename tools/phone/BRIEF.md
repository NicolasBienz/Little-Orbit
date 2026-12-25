# The telephone: picking it up, holding it to the ear, hanging it up

The user's words: "Add this telephone to the game. it needs to have an animation to pick up the phone and hold it on your ear, and to leave the phone back."
It's their newest wish: the look of these three movements is what they'll judge. High detail, cartoony, smooth, both views.

There already (don't change the model or its colours): `src/js/13zx-telephone.js` (its header is the manual), item `phone`, model `models/deco/phone.glb`, .5 m tall at size 1 (`rec.sz` .7 to 1.5), on the floor, on tables, nightstands, worktops.
`phoneOf(o)` gives C with everything that moves: `C.recv` (the receiver), `C.place(P,Q)` puts it anywhere in the world, `C.home()`, `C.hook(k)` the hooks, `C.ear/mouth/grip(v)`, `C.key(i,k)`, `C.keyAt(i,v)`, `C.dial(k)` (not made yet: do it if you use it), `C.cord(dt)` every frame while the
receiver is off (coiled cord, swings, stretches; `C.pull` 0..1), `C.busy` = who is using it, `C.det(0)` = the full model while in use.

Yours: `src/js/13zy-phone-use.js` (and 13zy-phone-hands.js or so if it gets long), sounds, `tools/phone/`. Branch claude/items-kitchen2.

## What it must do
1. **Right click** on the phone within reach (about 1.7 m, looked at or nearest; like the jukebox, wrap `fpInteract`, `how!=='click'`; tip through `updateBpTip0`: name + `<kbd class="rc" aria-label="Right click"></kbd>` "Pick up" / "Hang up"). Works on every planet, on lots and in the open, in first person, third person and the lot camera (12x2).
2. **Picking up** (about 1.3 s): he turns to it and takes the half step he needs, reaches with the right hand (a phone on the floor: he crouches or bends at the knees; on a table he leans in a little), the glove really closes round the handle, lifts it off the hooks (hooks spring up, click, the
   phone gives a tiny jolt), a loop through the air with overlap (wrist leads, cord trails and swings), the ear cup lands on his ear with a small squash, he straightens up.
3. **Holding it on the ear**: ear cup on the ear, mouth cup before his mouth, elbow out, the cord hanging and following. He is alive: weight from foot to foot, nods, "uh-huh" head tilts, looks about, free hand gesturing, twirling the cord, on the hip; now and then a laugh (mouth). Breathing. No two seconds alike, no jumps between them.
   You can look around freely, and walk a few steps as far as the cord allows (`PHN.reach`, 2.6 m: it stretches, he's stopped, one more pull and the phone answers with a hop); keep the receiver on the ear while walking.
4. **Hanging up** (about 1.1 s): right click again (or walking off with a full pull, or Esc): looks at the phone, brings the receiver back the same believable way, sets it down on the hooks exactly (no snapping: ease `C.place` into `PHN.rest`), hooks go down, a small settle and clack, hand lets go and drops.
5. **First person**: his own right glove and arm come up from below right, take the handle, bring the receiver past the view to the right ear; while holding, the edge of the receiver and the glove stay visible at the right border, moving a little with breath and steps, cord running down out of view; hanging up the same way back, seen fully.
   Gloves and arms in the player's colours (`fpArmCol()`, see 12m and 12z4, 13zx-guns-0kit's posable hand `gunHand` is the best one we have: real fingers that close). Nothing pops in or out of the picture.
6. Sounds: recorded ones (CC0) for receiver off, cradle click, set down, cord creak; the dial tone (350 + 440 Hz, quiet, only near the ear, stops after a few seconds → soft crackle). After a moment somebody answers: a cartoon gibberish voice through a telephone band-pass, he answers with nods (use a voice the game has: `magVoice`, 13o9..., or tools/lumbra/sounds.py's method). Buses: `busIn('npc',…)`.
   The user hates beeps for real things; a dial tone is a real tone, keep it soft.
7. If there's time after that: before the voice, the left hand taps 3 to 7 keys on the dial (`C.key`, real touch-tones quietly).
8. Broken off cleanly at any moment: hit, water, flight, build mode, the phone sold, moved or resized while in use, planet left, save and reload (never saved as "off the hook": nothing about it goes into the save). Other hands' business (held tool, armour gloves, drinks) puts itself away and comes back.
   Meditating/pausing: he simply keeps holding it. Other players' avatars: `st.ph` = {k 0..1 how far up, t} is enough to draw him with a receiver at his ear.

Little is the only player character (12s littleAnim, arms 12s1: `laReach`, `laPut`; what the drill 12f2/12s7 and the weapons 13zx-weapons-0 do with both arms is the best example). His ear: he has no ears drawn; the cup sits on the side of his head (head centre (-.046,.80,-.077), radius .203, model units, 1 tall), under the hat's brim if he wears one (check cap, helmet, hats).
Third person sizes: his glove is bigger than the handle is thick at size 1: let the fingers wrap, and if the receiver looks tiny against his head, scale the receiver up smoothly on the way (at most 1.25×) and back down.

## How to work
- Read the header of 13zx-telephone.js, then 12z4 / 13zx-guns-1.js (first person), 12s1 / 12s7 (third person). Test it on a table and on the floor, sizes .7, 1, 1.5, both views, lot camera, and with real mouse clicks in the test browser (tools/items/README.md; `r.sh hand`).
- Look at film strips of every movement in both views, at least 12 pictures each, before you call it done; look again after each change. The hand must never go through the figure, the receiver never through his head, no pops at the seams between the phases.
- First version early (within about 30 minutes): the three movements in both views; push, send me a message; then make it richer.
- Test DEV=0 too. Lint `sh tools/lead/lint.sh` ("declared twice: 0"). Don't touch CLAUDE.md or the artifact; lines for whoever comes next go in notes/items.md. Report what you checked and what not.
