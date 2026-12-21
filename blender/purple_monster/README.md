# Purple monster: scorpion tail and hind-left leg rig
- `monster_src.glb`: the user's model as given (Tripo; fat tail; the hind left leg weighted to Root and the tail bones).
- `make_stinger.py`: `/tmp/bl/bin/python make_stinger.py -- monster_stinger.glb monster_stinger.blend` rebuilds everything:
  removes the fat tail and its bones (bone_13..15), adds a scorpion tail (5 segments, telson with venom bulb and tooth,
  curved aculeus) skinned with the body's own skin: ~90 patches cut from the body texture, evened out and quilted
  (`stinger_color.png`), with its shadows baked in Cycles (AO), a normal map from the skin's relief (`stinger_normal.png`),
  and bones `Tail_0..Tail_4`, `Telson`, `Aculeus`,
  and rigs the hind left leg with `2_Left_Limb_0..3` (hip, shin, foot, toes, parented to Root). The stray 2 m
  Icosphere in the source file is dropped.
- Irregular on purpose: per-segment size, twist and lopsided keels, lumpy surface noise, dents, uneven tubercles, a curved horn,
  a broken spine, a thorn pair, warty lumps at the root, a second small barb on the bulb, the curl leaning to one side.
- `monster_stinger.glb` / `.blend`: the result (skinned, ready to animate). `preview.jpg`: four views.
Not in the game yet.
