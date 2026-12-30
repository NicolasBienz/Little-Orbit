CLOTHES: what holds for everybody who works on them (the base: clothes-base.md; the designers: cl-tops, cl-coats, cl-bottoms, cl-shoes, cl-outfits, cl-extras)

THE USER'S WORDS (29 Dec): "add clothes. armour should only appear as a wearable option in the class selection in the enemy world. In the normal worlds, you choose clothes. Add a ton of different clothes and styles. All highly detailed. Really take your time in this"
What the lead promised them: a big wardrobe with lots of highly detailed pieces in many styles: tops, trousers, jackets, dresses, shoes, hats and accessories, all fitted to his body and moving with him.

HE is Little (12s-little): the user's own model, round head, bendy limbs, white gloves, red shoes, always in the same bones-free vertex shader (LITTLE_LEG/LITTLE_GLSL, uniforms T.U). Anything worn is drawn in his rest pose (1 tall, facing +z), every corner says what it rides on (aPart 1/2 shoes, 3/4 gloves, 5/6 arms, 7 head, 8 chest, 0 with aSide ±1 a leg, 0/0 his body), and goes through the same shader. That way it bends, swings, breathes, sits, swims and wall-rides with him.
There is a good kit already: 13zx-tools7 (`TGL.sk`: skin() = a piece cut from his own body and pushed out, surf() = a thick sheet from a function, plate, pipe, sole; frames chest, arm(t), leg, shoe, glove, head), 12s4, 13zx-tools9b-suits (three suits), 13m8b `OG_SUIT` (a second skin cut by a pattern). Read their headers.

A GARMENT IS GOOD WHEN
- You know at a glance what it is, from the front, the side, behind and from 10 m away: a silhouette of its own (hem, flare, collar, cuffs, how wide the leg is), drawn like a cartoon of the 1930s with today's fine detail.
- Close up it's rich: real thickness at every edge, turned hems, seams with stitches, button plackets with buttons and holes, zips with teeth and a pull, pockets with flaps, belt loops, labels, lining in another colour where you look inside, ribbed cuffs, laces through eyelets; folds where cloth really folds (elbows, armpits, waist, behind the knee, over the shoe), and a fabric you can name by looking at it (cotton, denim, wool knit, tweed, corduroy, leather, silk, velvet, canvas, fleece, straw, felt, rubber ...).
- It fits him: no skin poking through in any pose, no gaps at neck and wrist, no floating; under a jacket the shirt shows only where it should. Loose things hang and swing with a little delay (skirts, coat tails, scarf ends, ties, earflaps, bags).
- Every garment has 5 to 8 styles that really differ (cut, pattern, trim, decoration, fabric, not only colour) and its main colours can be chosen. The first style is the plainest classic.
- Decent, for all ages: nothing sexual, no lingerie, no brand names or logos, no real person's face, no flags or signs of parties or religions.
- Names and nothing else as text (no descriptions, no emojis).
- Cheap: a garment is one mesh and one ink shell; at most about 9,000 corners, a whole outfit about 35,000; built in under 25 ms; only code (no models, no pictures: the page online has almost no room left; about 90 KB of source for each designer); nothing worked out per frame in JS but a few uniforms.

HOW TO CHECK: the close-up viewer (tools/items/little.js + ltl.py, a picture in 3 s; the base adds poses and contact sheets to it): every style from 4 sides and in these poses: standing, walking (2 phases), running, sitting, crouching, arms up, carrying, swimming; skins black, yellow, white. Look at EVERY picture strictly; a stylist and a tailor stand behind you. Fix, look again.
