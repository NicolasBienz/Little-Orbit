# Rules for the item sessions

Several Claude sessions work on Little Orbit at the same time, each on its own group of things and its own branch. The lead session checks each branch and merges it.

What the user asked for, in their words: "i need you to rework every item that isn't highly detailed, and add styles to items that dont have a lot of variety. im talking stairs, objects from specific worlds,
bridges, stores, creatures, tools, natural resources, minerals, roof textures, tables, chairs, sofas, pillars, bathtubs, toilets, nightstands, showers, sinks, washstands, power sources, decorations, etc.
use as many agents as possible, high detail on all." And: "my creature models stay as they are, but you can add animations if they are lacking". No questions to the user: decide yourself, and note what you decided.

## Git (this replaces what CLAUDE.md says about pushing and the artifact)

- Work on your own branch only. Never push to `main` or `claude/elegant-bardeen-b8wglg`, open no pull request, and never update the game on claude.ai: the lead does that.
- `sh tools/items/save.sh "message"` commits and pushes your branch without the generated `game.js` and `index.html`. Save after every finished thing: your machine can disappear.
- `sh tools/items/sync.sh` brings in the lead's newest work. Do it when you start, when the lead says something new is there, and before your last test.
- Don't edit CLAUDE.md. Put what the next person must know in the header comment of your file, and the one or two lines CLAUDE.md needs in your report.

## Where your code goes

- In new files of your own, `src/js/13zx-<group>.js` (letters after it if you need more than one: `13zx-nature2.js`). They run after everything that defines the items and before 13zz and 14. Everything in src/js shares one scope:
  wrap your helpers in a block `{ … }` and give top-level names a prefix of your own; grep before you use a name.
- Take over a thing from there: `ITEM_BY[id].make=rec=>…`, or `styled(id,{…})` when it comes in styles (header of `src/js/12w8b-styles.js`). `make` gets the thing's record, or nothing at all (icons, menus).
- In files that exist, change only the small places you can't reach from outside (a one-line hook). Others are working in them too. Leave replaced code where it is and list it in your report; the lead removes it.
- Ids, prices, names, save keys and what a thing does stay as they are. Old saves must keep working: every record that exists now has to look right with the new model (old `rec.color`, sizes, rotations).
- Draw things in code (the kit, canvas textures with normal maps made from a height picture: `hgtNormal`). The game on claude.ai has very little room left: no new `.glb`, sound or picture files unless your brief says so.

## Styles: one thing, many looks

The header of `src/js/12w8b-styles.js` is the manual; `src/js/12w8c-nightstand.js` is a complete example. In short: `styled('id',{styles:[{id,name,build(K,L){…}},…],fins:[['a','Wood','W,P','oak'],…]})`. The panel while you place it, the
menu of one that stands, copying, undo, saving, pictures on the buttons, far copies, outlines and the size slider come with it. You only draw.

- How many: 6 to 12 styles for furniture and buildings, 4 to 8 for smaller things, fewer only when there really aren't more good ideas. Each has 2 to 4 rows (its main material, a second one, metal; or a choice of shape: `{none:'Nothing',…}`), so
  that a few styles give hundreds of looks. Don't offer finishes that look bad there: name the sets that fit (`'W'`, `'LIN,VEL'`), and give every style its own best-looking defaults (`d`).
- The first style is what things from before turn into: about the old size, shape and colour (its old `rec.color` picks the nearest finish of row `a`; `oldRow` for another row).
- All styles of a thing take about the same room as the old one, so that a style can be changed where it stands. If one is higher or has another top, seat or lamp, say so in its `top`, `seat`, `lamp`.
- Styles that belong to a planet: `from:'noir'` (ids: noir, store, mining, sparta, maze, atlantis, bolon, magic, pip): locked until the player has been there. Not for the first style, and at most a third of them.
- Shapes are made once per style and shared by every copy in every colour, so never put a colour in a shape: use K.a … K.h, or `K.fin('id')` for a part whose finish is always the same.
- A finish that's missing (`finAdd`) or a helper that everybody could use: put it in your own file first; tell the lead in your report.
- Look at a style in at least three finishes (light wood, dark, painted), at `TURN('id',{s:'style'})` from behind too, and at the picture on its button (56 px): you must be able to tell the styles apart there.

## What it has to look like

- A 1930s rubber-hose cartoon world, but rich: the standard is the doors (12w4/12w5), the mirrors (12w7b), the bathroom (12w7), the fridge and the crates (12zt2). Put one of those next to your thing in a picture: yours must not look poorer.
- Things are built the way the real ones are: boards with thickness and grain running along them, joints, frames and panels, hinges, screws, handles, seams, feet, stitching, welds, chamfered edges, wear where hands and feet go. Nothing floats, nothing
  pokes through, nothing flickers (two faces in one plane). Look at it from below and behind too.
- A clear shape first (readable from 10 m), then the middle-sized parts, then the small ones. Styles must differ in shape, not only in colour: another construction, another period, another idea. Each one the best version of that idea.
- Real sizes (a tile is `T` = 2 m, a storey `WALL_H`, the player about 1.75 m). Keep the size a thing has now unless it's wrong.
- No text descriptions, no emojis, no brand names, no real people.

## It has to work

- Whatever the thing does stays: sitting, sleeping, washing, using it with a right click, lamps, machines, animation, collisions (`itemPen` takes the model's outline), standing on it, things placed on tables (`TOP_H`), size sliders, placing on a lot and freely, copy and
  paste, far copies seen from another planet, icons.
- Fast: at most about 15,000 triangles and 6 draw calls for a normal thing (large showpieces up to 40,000), shapes shared by every copy, small parts only near (`K.fine`), no new materials per copy, no per-frame garbage. Things you see by the hundred (rocks, flowers, bridges' boards) much less, or instanced.
- Lit materials (MeshStandard/Toon), so day, night and lamps work. See-through parts: `depthWrite:false`.

## Check every thing before you call it done

1. Pictures of each style: alone (ONE, TURN), and standing on a lot at the player's eye height, near (1.5 m) and across the room, by day; lamps also at night. Look at them critically and fix what looks cheap, wrong or clumsy, more than once.
2. Place it on a lot and freely, turn it, change its size, use it, walk into it, load an old record of it. `r.sh errs` shows no new errors. `node --check` is part of up.sh.
3. How many triangles and draws (ONE prints them), and that ten of them don't build ten shapes.

## When you're finished

Save, then send the lead a message (`send_message`, the session id is in your prompt): what changed per thing (with its styles), hooks in existing files, code that can go, lines for CLAUDE.md, what you couldn't check. Then stay available: the lead may send corrections.
Send one also when something shared is broken or missing. Don't wait for an answer: go on with the next thing.

Trying things in the running page: load only your own files again (`sh tools/items/r.sh file src/js/13zx-….js`). Never `src/js/12w8b-styles.js` or another file of the game: they wrap functions, and a second time breaks the page (build and `sh tools/items/up.sh reload` instead).
A light that is always on (a fire, a glowing crystal) needs `auto:0` in `styled()`; other lamps switch themselves on in the dark.
