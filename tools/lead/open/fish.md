# Fish in the hand (branch claude/items-fish)
Code: src/js/13zy-fish-hand.js (header = manual), pictures images/ic_wf_*.webp, notes/home-food-farm.md. ic_ffish.webp was redrawn: the old one had a mouth.
Check: tools/items/up.sh, then spear a fish (or `fishCatch(fishes[0])`), put it in the hotbar, both views; right click at a lake, at a fridge, into the air.
Tests: `r.sh file tools/items/fish.js` (kinds, slots, old stack, fridge, storage, full bag, what the diner sees, shop price) on a fresh test browser with the game started.
Missing: other players' avatars don't exist in the game yet; the hold works for any avatar that gets `st.held` = the fish's key. No aquarium in the build menu takes a fish. The car boot and the rocket's storage take it in their panels, not by a right click with the fish in hand.
