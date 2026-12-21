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

## Animations (`animate.py`)
`/tmp/bl/bin/python animate.py -- monster_animated.glb monster_animated.blend` adds a hinged lower jaw (bone `Jaw` under the
head) and seven animations, 30 fps, baked to plain bone keys (legs were driven by IK so the feet stay planted):
Idle (3 s loop), Walk (1 s loop, in place: move the model -X at .25 units/s), Crawl (1.6 s loop for walls and ceilings:
pressed flat, legs splayed, wave gait; turn the model so its belly faces the surface; .1 units/s), Sting (1.4 s),
Bite (1.2 s), Jump (1.6 s, leaps 0.9 units forward as root motion on `tripo::Root`), JumpBite (the leap with a bite at
the top of the arc). `animations.jpg` shows four frames of each. The monster faces -X and is about 1 unit long.
