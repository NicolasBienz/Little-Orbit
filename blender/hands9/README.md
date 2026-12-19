# Nine cartoon hands

Your sheet of nine cartoon glove hands (`cartoon_hands_source.glb`), split into one model per hand for later
animations. The models are in `models/hands/`:

| Top row | Middle row | Bottom row |
|---|---|---|
| `open.glb` | `fist.glb` | `grab.glb` |
| `point.glb` | `spread.glb` | `thumbs_up.glb` |
| `peace.glb` | `finger_gun.glb` | `crossed_fingers.glb` |

![The nine hands](preview.png)

- Each hand is centred on its own origin, facing the same way and at the same size as on the sheet (about 0.3 units
  across, Blender -Y = forward, Z up).
- Plain glTF with the texture as a 2048 px JPEG (about 0.9 MB each), so they open in Blender and load in three.js.
  They aren't embedded in the game yet; to use one there, pack it (`node tools/pack_textured.mjs`) and add it to
  `models/ORDER`.
- `split_hands.py` makes them from the source again; `contact_sheet.py` renders `preview.png`.
