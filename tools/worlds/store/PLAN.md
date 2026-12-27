# The Corner Store for Builders: your own district

**As a newcomer today**: you land in the car park, everything glows, but there is nobody in the streets, a lot costs ₵1,900 to ₵12,000, and a house on it does nothing. Across the avenue from the car park lies a
triangle between three avenues that is nearly empty: that is where the district goes. It's what you see first when you get out of the rocket.

**The loop**: buy a plot → build with your own hands → the city *reads* the building (rooms, light, things, noise) → people move in with names, wishes and a day → rent, happiness, citizens → next plot, next stage.

1. **The Dark Quarter** (13c3). 9 plots, 4 streets, a site hut with the foreman, the Landmark's foundation opposite the car park gate. It starts dark: boarded, unlit, one lamp. Plot 1 is a small house (₵150): your own flat (bed, food,
   wash) next to an empty room, so the first tenant is there within five minutes. Plots are kept with the city; the old one-lot-each rule stays for the rest of the city, and the old lot stays as it is.
2. **Reading what you build** (13c4). All storeys: closed rooms → homes (rooms joined by doors), halls (rooms with stairs), businesses. Score 0–100 out of size, bed/bath/kitchen, comfort, beauty, light, view, quiet. Always shown as numbers
   and as what's missing ("a window", "a toilet"). What it's used for can be changed at the door.
3. **People** (13c5). Tenants with names, looks (Bolon's bodies in city clothes), two wishes each, habits, a day by the clock: work, bar, park, home, windows lit when they're in, they sit on your chairs, sleep in your beds, dance, water plants. On
   every storey, by real ways through doors and up stairs. Drawn within 58 m only; the rest is worked out from the clock.
4. **The district** (13c6). Six needs (power, water, food, fun, green, transport) as small bars, happiness, income. Services you pay for appear in the streets: lamps, trees, substation, water tower, bus stop, hover tram, four squares you choose
   the use of. Corner → Village → Borough → Skyline → Metropolis by citizens and happiness; each stage changes streets, traffic, neon, and the paper gives the quarter a nickname.
5. **Commissions** (13c7). A client, a plot of the city lent to you, a list that ticks itself off while you build. Small: fit out a shell (5 min, ₵500+). Big: a whole house (₵1,500 to ₵15,000). What you hand over stays in the city with its client in it.
   Once a year the contest: three judges, three tastes, neighbours' entries.
6. **Joy** (13c8). Tower crane while you build, tarpaulin and scaffolding that drop at the grand opening, ribbon, confetti, guests; album with before and after; copy a storey. The Landmark: every storey's shape, colour and use chosen by you, up to 24 storeys, seen from space.
7. **Career** (13c9): 10 ranks, Bricklayer to City Architect, stars after that, panel with district, homes, commissions, services, landmark, album.

**Time**: first tenant 5 min · rank 3 and Village about 1 h · Borough 3 h · Metropolis and rank 10 8 to 10 h.
**Money**: rent of a good home ₵12 a minute at the start; whole district about ₵900 a minute at the end; it waits in the letter boxes at most 20 minutes' worth (visit to collect), so nothing pays while you're away for days.
**Frame time**: nothing in the streets has its own light (they use the lamp pool), everything instanced or merged per street, people only near; six old for-sale lots with their signs go away.
**Shared files**: `storeCheck`, `storeState`, `storeMine`, `storeSignNear` (13c), one line each for ticks and right click.

## A stranger's first half hour (played by hand from an empty save)
- Lands in the car park; mark "Foreman" 34 m, Mo Mortar talks and the District panel opens. Plot 1 for ₵150 brings a house; B, Storage (bed, lamp, table) and the first tenant is in after about 4 minutes, with confetti. Rent, ribbon, contract, plot 2: always one thing to do next. About ₵100 a minute in the first quarter of an hour.
- Fixed: after plot 1 nothing pointed anywhere. Marks now, one at a time: "Rent" (the fullest letter box, `NCB.rentBox`), "Contracts" (the foreman), "Plot 2" once it can be paid. "Buy a lot for your store" (12q8) stood beside "Buy plot 1" and meant another place: it comes from rank 3 on. The window says "Buy this plot?" here.
- Fixed: a finished contract kept its mark on the lot and the client stood outside unseen: the mark goes to him now ("Gus Gasket", coin). The list says "cupboards or racks 1 / 2" when one stands there (it said 2 were missing).
- Fixed for every planet: in build mode the lamps were the 11th room of House, four pages on, though every room needs one: 5th now (12d). Marks and pins at the edge no longer lie on each other or under the goals (`hudApart`, 08).
- Checked: reload and flying back in the middle of a contract; "The lights are out"; contract "A corner shop" from talk to pay (materials back plus ₵460); all signs round plots 1 to 3.
- Open: nothing to eat is sold in the city (own stove, or a vending machine from the build menu). Plot 2 seen only up to the purchase; inspections only started ("Missing: beauty").
