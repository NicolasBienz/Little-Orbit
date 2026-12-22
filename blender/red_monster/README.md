# The Red Monster (the Maze's boss)

- `red_monster_source.glb`: the user's model as given (Tripo, 127 loose parts: a gem-shaped head with eight eyes, teeth, a lumpy
  red body under it, 28 hands with arms reaching back to the body, two thin arcs).
- `prep.py`: `/tmp/bl/bin/python prep.py -- red_monster_source.glb out.glb`, then `node ../../tools/pack_textured.mjs out.glb ../../models/redboss.glb`.
  It drops the arms (the tubes behind the wrists), the balls and shards that came with them, the lumpy body and base (the
  game draws real clouds there) and the eyeballs (the game draws its own: they turn to look and have lids; their centres,
  sizes and facing are saved on the head as extras). The source's hands had four, five or six digits, so they go too: the
  hands are the user's four-finger cartoon gloves from `models/hands` (open, spread, grab, fist, point), turned flat and
  centred; the game paints them red and makes as many as the staircase needs. Head (1024 px) and teeth (256 px) keep their
  textures; the arcs and drool are plain.
- In the game: `src/js/13i-maze-boss.js` (and his hall in `13h-maze.js`).
