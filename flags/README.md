# Flag pictures

Put a `.png` in this folder and it becomes a picture the player can choose for any flag, American or Ecuadorian (menu of the flag → Picture).

- The file's name is the name in the game: `space-cat.png` → "Space cat". Keep the name once it's in the game, or flags that use it lose their picture.
- A see-through background looks best: only the drawing sits on the flag's colours. Empty edges are cut off by themselves, then it's put exactly in the middle.
- Any size works; about 1000 pixels is plenty.
- New pictures appear after the next build of the game (`python3 build.py`, needs Pillow), not by themselves.
- A picture on one plain colour (white, for example) works too: the colour around the drawing is taken out by itself. Bits of it that are closed in, like between legs, need a point each in `holes.json`.
