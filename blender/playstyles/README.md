# Playstyle badges and Exploration skill pictures

Cartoon scenes built and rendered in Blender, then set into round comic badges.

- `inkkit.py`: the look (flat cel colours, ink lines with Freestyle, helpers for gloves, rubber hoses, gears, gems, stars).
- `icons.py`: one scene per picture: killer, builder, automator, wizard, miner, explorer, manager, roleplayer, completionist
  (the playstyles) and swim, run, jump, warp, scout (the Exploration skills). The gloves are the user's own hands
  (`models/hands/`).
- `all.sh`: renders them all: `PX=900 ./all.sh [names]` → `/tmp/pi/<name>.png` (about 15 s each at 480 px on a CPU).
- `badge.py`: `python3 badge.py /tmp/pi ../../images` puts each into its badge (sunburst, halftone, ink ring, the picture
  popping out at the top) → `images/ps_<id>.webp` (448 px) and `images/pk_<name>.webp` (160 px). `build.py` embeds
  `images/*.webp`; the game reads them with `imgUri('ps_killer')` (12zs).
- `sheet.py`: a contact sheet of pictures, to look at them side by side.

Don't render while the test browser is open: the workspace runs out of memory.

**27 Dec 2026, second set** (the user: "they need to be a lot higher quality. the only one that is fine is the magic logo"): `logos.py` holds the seven new scenes, `PX=720 ./logos.sh [names]` renders them to /tmp/pl2 (about 90 s each), `python3 badge.py /tmp/pl2 /tmp/pb` makes the badges, `sheet2.py` shows them large and small. The recipe is the Wizard's: one big piece of headgear plus a glove with the profession's tool. The Wizard's stays as it is (icons.py); the old seven scenes in icons.py are only history.

The Roleplayer's two masks are in `masks.py` (sculpted height field after a photo of a handmade pair, real metal and lamps, no cel shading); `logos.sh roleplayer` runs it. Killer = sword and axe crossed, Explorer = only a rocket, Manager = only the chef's hat (the user's wishes, 27 Dec).
