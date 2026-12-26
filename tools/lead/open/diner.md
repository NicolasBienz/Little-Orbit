# Chairs at tables, and the diner (branch claude/items-diner, 26 Dec)

## Right now
- Chairs: nine seats at the round, bistro, wide, farm, two joined and picnic table, placed with the real mouse, all tuck in with nothing through the table. A table takes its chairs along when moved or turned (also in your hand); a chair without room stays where it stood or goes to the storage. Copy, turn, storage, undo, redo, Esc, blueprint checked.
- Little: sitting down, eating at the table, getting up looked at as film strips, first and third person.
- Diner: from an empty lot to an open diner with the mouse; label, missing things, cooking, stacks, fridge, serving, money, workers, stars, critic, Gazette's evening, busy times, regulars, two diners, wall out, label off, reload in mid-service.
- Earnings with 0 to 6 workers: end of tools/economy/PLAN.md. Prices follow the level: 60 to 105, 120 to 150, 155 to 225.
- Speed: game code 1.9 to 2.8 ms a frame closed, 2.9 ms with 18 people (headless; nothing measured on a real graphics card).

- Storeys and roof terraces with tables or the kitchen, guests from the planets, phone orders, a companion on a chair, a guest sitting down on a bench: looked at as films (tools/restaurant/lot storeys, planets, phone, seat; tools/items/compsit).

## Fixed
- Seats at a picnic table's benches, at a desk's own chair, benches at joined tables and at a picnic table's ends, chairs in a kitchen counter.
- Tables left their chairs behind; copied chairs didn't turn to the table; a chair kept the table's direction after leaving it.
- Eating while seated: plate on the table, one hand beside it.
- Guests sat down through the table: they pull the chair out, sit, slide in, and back (13n5f7).

## Missing, or worth knowing
- Phone orders: only he packs, the staff doesn't. Nobody walks against the player for ever: after 2 s they squeeze past (`inw`, 13n5f2; `bl` is the blink timer). Pip's planet sends no guests.
- A chair at the back of the hacker desk touches the computer tower a little.
- Six workers were bought and measured in 8 to 15 minute runs, not in one long game. Five workers were not played by hand. The two diners were tested in memory, not built by hand.
- On another planet the diner earns half (economy plan). The user only said that it should earn there.
- Without a cashier nobody takes the money while you stand still, so a waiter and a cook alone earn nothing.
- A diner that closed because something was missing has to be opened again by hand.
