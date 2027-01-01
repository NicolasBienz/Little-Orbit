Sound effects from SFX Kit by Wyzowl (https://github.com/wyzowl/sfx-kit), CC0 1.0: no rights reserved.
Everything not named below is from it. Converted to 64 kbps mono MP3 (`tools/sfx/add.py`); played with sample(name) in src/js/12z-rocket-sound.js, the small ones through the table CUE in src/js/10c-cues.js (`cue(name)`).

## Kenney (kn-*)

Interface Sounds, Music Jingles, RPG Audio and Impact Sounds by Kenney (https://kenney.nl), CC0 1.0, taken from the copies at github.com/Calinou/kenney-interface-sounds and github.com/Boyquotes/kenney-*-for-godot (their LICENSE files read on 29 December 2026). `kn-` + Kenney's own file name.

## Bolon (bol-*, pno-*, org-*)

Made by `tools/bolon/sounds.py` from CC0 recordings:
- clips of ESC-50 (https://github.com/karolpiczak/ESC-50) whose originals on freesound.org are CC0: Fire Crackling 02, burning-fire-steam, fire burning, laugh5_woman, Young girl laughing uncontrollably, FemaleLaughing,
  cheering and clapping crowd 2, Diesel Truck Idling Front, car-horn, Between two wagons on a train in Argentina, general birdsong, crow (two), sheep pasture, Pouring Into Glass, Sip of coffee, Crickets and Other Insects,
  fireworks exploding 1, Fireworks - explode and fizz.
- `pno-*` upright piano and `org-*` organ (sampled by Simon Dalzell, Ivy Audio) from the VSCO 2 Community Edition (https://github.com/sgossner/VSCO-2-CE).
`atl-*` (Atlantis) are made by `tools/atlantis/voices.py`, but the hunters' voices (`atl-roar`, `atl-growl`, `atl-snarl` and their second takes `...2`) by `tools/monsters/voices.py`, below. `spr-*` (shark spray): `tools/atlantis/spray_sounds.py`, sources in `spray_sounds.md`.

## Lumbra (lum-*)

Made by `tools/lumbra/sounds.py`:
- `lum-notes` (one file holding every note the music is played from; the table is `MNT` in src/js/13oh-magic-sound.js) from the VSCO 2 Community Edition, CC0 (https://github.com/sgossner/VSCO-2-CE).
- `lum-voice`: our own yodel recordings, cut into syllables.
- `drg-*`, Farolito's voice (`tools/lumbra/dragon.py`): a dog, a snore and a sneeze slowed down, from ESC-50 clips whose originals are CC0: 3-155312, 1-20545, 3-144692. `drg-whistle` is made there from nothing.
- the rest from ESC-50 clips whose originals on freesound.org are CC0: 3-170383, 1-35687, 3-149189, 3-146972, 3-103401, 3-117504, 4-183882, 3-203377, 3-166326, 2-122763, 1-87565, 5-186924, 4-182368, 5-187201-B.

`foley-plastic-slide`, `foley-paper-slide` and `props-page-turn` are from the SFX Kit too.

## The farm animals (an-*)
Made by `tools/farm/sounds.py` from ESC-50 clips whose originals on freesound.org are CC0 (its header lists clip, title and author): 3-163727-A, 5-202795-A, 1-202111-A (cows and bulls), 4-232495-A (a hen, made into a gobble and a peep), 5-195518-A (a bluebottle, for the bees).

## Cooking (ck-*)
Made by `tools/kitchen/sounds.py` (its header lists every source, all CC0): ESC-50 clips, the SFX Kit, and VSCO 2 brass for `ck-tada`.
- `wx-*`, the weather (`tools/weather/sounds.py`): rain and thunder are real recordings, all CC0 (who made them: `tools/weather/rec/README.md`); steps in snow out of paper and cloth from the kit above; wind from shaped noise.

## The chainsaw (cs-*)
Made by `tools/items/saw_sounds.py` from clips of the ESC-10 part of ESC-50 (https://github.com/karolpiczak/ESC-50), only ones whose originals on freesound.org are CC0: 3-118972-A and -B (esperri, Chainsaw.wav), 2-68391-B (Ohrwurm, Chainsaw - Tree cases.WAV), 4-149294-B (Vocalphobic, chainsaw_cutting01.wav).

## The jetpack (jp-loop)
Same script, from ESC-50 clip 5-235956-A (mffm, Airliner Flyby.wav on freesound.org, CC0), faster and brighter.

## The instruments (ins-*)
Made by `tools/instruments/pack.py` (its header = how to fetch them), all CC0 1.0 (licence files read on 27 December 2026):
- `ins-grand` (Steinway B), `ins-organ` (Rode pipe organ), `ins-clap` and the woodblock, cowbell and brake drums in `ins-drums`: Versilian Community Sample Library (https://github.com/sgossner/VCSL).
- `ins-arch`: Shinyguitar by D. Smolken, Karoryfer (https://github.com/sfzinstruments/karoryfer.shinyguitar). `ins-elec`: Black And Green Guitars, Karoryfer (https://github.com/sfzinstruments/karoryfer.black-and-green-guitars).
- `ins-drums`: Big Rusty Drums, Karoryfer (https://github.com/sfzinstruments/karoryfer.big-rusty-drums).
- The saloon piano plays Bolon's `pno-*`.

## The places' own short tunes (mz-* the Maze, war-* Sparta, mec-* Mecharis, ink-* Inkwell, pip-* Pip's farm) and breaking glass (glass-smash-*)
Arranged by `tools/sfx/stings.py` (its header = how to fetch the notes) out of single notes that real musicians recorded, all from the VSCO 2 Community Edition, CC0 1.0 (https://github.com/sgossner/VSCO-2-CE, its LICENSE read on 29 December 2026). Only the room around them is computed.
- `mz-*`, `war-*`: trumpets, horns, trombones, tuba, kettledrums, snare and bass drum, cymbals. `mz-beat` (a heart) is the bass drum; `mz-bell` a tubular bell, `mz-anvil` an anvil, `war-gong` a gong, each one stroke.
- `mec-*`: an organ with snare and bass drum. `ink-*`: a trumpet with a mute, a plucked double bass, an upright piano. `pip-*`: a marimba and wooden drums; `pip-whistle` is a piccolo bent upwards.
- `glass-smash-1` to `-3`: glasses being broken.

## The monsters' voices (pm-* purple monsters, mini bosses, mimics; rm-* the Red Monster; atl-roar, -growl, -snarl the sea's hunters)
Made by `tools/monsters/voices.py` out of real recordings, all CC0; nothing comes from a film or a game. Check: `tools/monsters/check.py`.
- Clips of ESC-50 (https://github.com/karolpiczak/ESC-50) whose originals on freesound.org are CC0 (its LICENSE file, read on 28 December 2026): 1-202111-A (bulls), 5-194899-B (a cow), 2-158746-A and -B, 3-233151-A, 1-260640-A, -B and -C, 3-257858-A (pigs), 5-234145-A (a dog snoring), 3-146972-A, 4-133047-B and -C (angry cats), 1-51805-A, 4-107120-A (dry hinges), 5-244327-A (a drinks can), 2-123712-A (wood screws creaking), 3-96606-A (a wood saw), 5-233312-A, 5-236288-A (people snoring), 3-112557-A (frightened breathing).
- Claws: Impact Sounds by Kenney (kenney.nl), CC0: impactMining and footstep_concrete.

## Hands, body and the alien's voice (ali-*, em-*, bd-*, wa-*, tr-*)
Made by `tools/hands/sounds.py` (its header lists every source, all CC0 1.0, licence files read on 29 December 2026); `src/js/10d-cues-hands.js` says which moment plays them.
- Clips of ESC-50 whose originals on freesound.org are CC0: 2-110011-A, 5-214759-A (cats: the alien's voice), 3-103401-A (a cupboard cracking), 5-191497-A (a creaking pier), 3-94342-A (wet leaves), 3-145387-A (swallowing), 3-164592-A, 3-164593-A, 3-164594-A (water).
- The siren whistle and the small ocarina of the Versilian Community Sample Library (https://github.com/sgossner/VCSL), the trombone of the VSCO 2 Community Edition (https://github.com/sgossner/VSCO-2-CE).

## The zoo's animals (zo-*)
Made by `tools/biz/zoo_voices.py` (its header names both sources, both CC0); `src/js/13zx-biz-zoo-2live.js` says which moment plays them.
- `zo-trump`, an elephant: a trumpet's long note of the VSCO 2 Community Edition (https://github.com/sgossner/VSCO-2-CE), slowed down, bent and shivering.
- `zo-sheep`, a sheep (a little faster: a goat): ESC-50 clip 1-121951-A (https://github.com/karolpiczak/ESC-50), its original on freesound.org is CC0.

## The smoke alarm (alarm-smoke)
One beep of ESC-50 clip 5-210612-A (mefrancis13, Alarm Clock on freesound.org, CC0), played faster.
