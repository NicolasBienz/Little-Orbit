THE USER'S WORDS (29 Dec): "when you put a label on a lot there should ba a way to remove the  label"
What the lead promised them: a clear "Remove label" button in the lot's own panel (restaurant, store, hotel, zoo, theme park). It takes only the label off; everything that was built stays.

Your branch: claude/items-label. New file src/js/13n5fb1b-label-off.js; css in src/css/z-restaurant.css (or z-biz.css).

HOW IT WORKS TODAY
- src/js/13n5f0-rooms.js: `rmLabel(lot,on)` (restaurant: `state.lots[id].rs`, its name `.rn`, old room labels `m.d`), `rmLot()`, `rmPaint` draws #rmPan (the lot's panel, 244 px wide): a button `data-r="label"` "Restaurant" that is a hidden switch: green when on, clicking it again takes the label off. Nobody finds that. Then `if(RSL.pan)h+=RSL.pan.html(P,S,m,L);`; the click handler asks `RSL.pan.click(k,b,P)` first; `tags()` makes the floating names (`#rmTags div`, keys `${id}|rs`, `${id}|bz`, `${id}|i`, pointer-events none).
- src/js/13n5fb1-biz-panel.js: `RSL.pan.html` ('' on a restaurant's lot; `.bzG` = the kinds to choose from; when one is on, its heading `data-r="bz"` is the hidden switch), `RSL.pan.click`; `bzLabel(lot,kind|null)` (13n5fb0; takes off `.bz` and `.bn`); the label cards in the build menus `bzl:<kind>` with `BZV.arm`, and an openPop wrapper that would call bzLabel; 13n5f8-lot-label: card 'rlabel', `RLB.arm`. All three build menus use `beltList`/`doAct`, so a card added there shows in all of them. The party label (13zx-party-2-host) goes away by itself: leave it out.
- Another helper is changing the sound calls in the click lines of 13n5f0 and 13n5fb1 right now: keep your changes in those two files small.

WHAT TO BUILD
1. At the bottom of the lot's panel, for every label: a red button with a crossed-out tag icon (flat fill, one ink line) and the words "Remove label" (`data-r="unlabel"`, class rmU), for a restaurant (`rmLot()===P.lot`) and for L.bz. One click removes it: `rmLabel(lot,false)` or `bzLabel(lot,null)`, a sound (`cue`, 10c), the panel redrawn with the choice of labels, a short toast "Label removed" with the kind's name; Ctrl+Z brings it back.
2. The green row at the top is then a plain heading with the kind's name and icon, no hidden switch any more.
3. In the build menus, next to the label cards: a card "Remove label" (only while a lot on this planet has one): pick it, click the lot. The pointer shows which lots have a label (their floating names light up).
4. A click on the floating name over a lot opens that lot's panel.
5. What must happen when a label goes: everything built stays where it is, with its looks; guests finish the bite and leave by the door, staff stops and goes home (hired people stay yours, for the next label), orders, bookings and queues are cleared, no more income, the opening sign and the floating name go; put the same label back and all of it works again with the same name, stars, staff and stock. Nothing may be lost: say in your report what is kept where.
6. On own lots at home, on the city lot in the Corner Store city, for lots with several floors, with labels from old saves (`rs`, `bz`, old room labels `m.d`), Private rooms.
Update the tests that switch a label off by clicking it again: tools/restaurant/lot/build.py (`[data-r=label]`), tools/biz/build.py (`[data-r=bz]`).

TESTS: real mouse clicks (tools/items/README.md, `hand`): all five kinds x (panel button, card in each of the three build menus), undo, put back, save and load between; a busy restaurant and a busy hotel while the label goes. A line in notes/home-food-farm.md. Pictures of the panel and the cards in tools/lead/open/label/ on your branch for the lead to look at.
