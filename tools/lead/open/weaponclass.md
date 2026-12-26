# weaponclass: weapon room, "Edit your class", item wheel, grenade

## FINISHED (branch claude/items-weaponclass)
- Weapon room (13zy-class-0room): War Zone skill "Weapon room" (first of its tree, 1 point like every skill), then in the build menu under House for 0. Holds weapons, ammunition, grenades, spray, potions, bandages. Four styles.
- "Edit your class" (13zy-class-1edit): comes up when he picks War Zone or The Maze in the rocket. Three weapons, six kinds of items, five classes with names, Go and Back. Also opens from the weapon room.
- There (13zy-class-2play): hotbar with three weapons, wheel or 1 2 3, wheel pressed = item wheel, no inventory. Crafting (E) still opens. H in the Depths still heals out of the run's bag.
- Controls: section "Weapon classes", six bindings, keys, mouse buttons 3 to 5 and both wheel directions.
- Grenade (13zy-class-3grenade): there was none in the game, so it is new. Gadgets, 2 iron + 2 coal = 2.
- Closing the page, fainting, dying in a run or flying home: nothing is lost.

## DECISIONS THE USER MAY WANT OTHERWISE
- No weapon in the room at all: one weapon out of the bag comes along (the one in his hand first), else the finger gun. The screen says which.
- Axe, pickaxe and drill are no weapons and stay at home: no trees or boulders there with a class. No quest there needs them.
- Weapons found there fill an empty place of the class; with three in it they go into the bag at home.
- At most 5 of a potion or healing item, 8 grenades, 2 sprays, 30 throwing knives. All rounds that fit the guns come along.
- A grenade: 15 damage, 4.2 m, 2 s fuse, hurts him too when he is near.

## NOT DONE, NOT CHECKED
- Friends see a grenade in his hand, but not in the air.
- Not tried with two players, nor on claude.ai with an account's cloud save (tools/saves/cloud.py not run).
- The big fights (Champion, Red Monster) not played through with a class.

## HOW TO CHECK
War Zone or Maze open, some weapons in the room, rocket, pick War Zone, choose, Go. Then wheel, 1 2 3, wheel pressed (hold and point, or tap and click), I (stays shut), Esc > Controls. Fly home: all is in the room again.
In the test browser: notes/fights.md, "Weapon room and classes".
