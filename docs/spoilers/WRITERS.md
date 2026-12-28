# Shared agreements for chapter authors (SPOILERS)

Read in order: BIBLE.md (REVISION 2 and your contract row win over everything earlier), CRITIQUE.md, this file, ../CHAPTERS.md, then `tale/ch1.js`, `tale/ch1-view.js`, `tale/ch2.js`, `tale/ch2-view.js` as the standard of quality, density and voice.

## Bar
- FUN first. With every line of text skipped the chapter must still be an outstanding 8 to 14 minutes of toys, chases, jokes and surprises. No "walk right, wave, walk right, wave". Never two similar beats in a row. Fights are short, have a gimmick from the place, and change the place.
- 7 to 11 beats. Each beat introduces, twists or pays off something. At least three moments a player would describe to a friend. One wordless gag. One quiet minute with something small to touch. One hidden thing. At least five "what if I try this" replies (use spots, things that react to hits, silk, sitting, waiting, going back).
- World lives without the player: people in the background doing their job.
- Every trap is announced. A player who does nothing is shown the gesture (t.cue/t.goal/arrow) and the scene moves on by itself or gently repeats. Failure is short and funny. No soft locks: anything required must be repeatable.
- Dialogue: natural spoken Polish, dry, specific, short, each person unmistakable. No mottos, no theme said aloud, no narrator. Banned: wolność, miłość, przeznaczenie, "pozwolić odejść". Funny because people are exact and serious about small things.
- Feminine forms for Iga. Address people as in the existing chapters (pan/pani; Olek, Pipa, Bronia informal).
- Bubbles <= 90 characters, max 8 lines per key. Keep `say` (walking) over `talk` (stops the world) about 3:1.
- Two players must work: use t.all where it matters, never assume one hero.
- Views: rich, hand-made, consistent with ch1/ch2 views and the painter's sky. Reuse `Props` and `World.paint`. No placeholder rectangles. Everything readable on 844x390 and on 1280x720. Text drawn in pictures goes through Lang.t.
- Presentation calm mode (v.calm): nothing may depend on motion only.

## Flags (exact names)
door 1 let go (they have the door) · 2 taken back (they hang a blanket) [corrected] | zofia 1 tea finished | letter 1 got (readable once glasses=1) | dyszel 1 race won | bec 6, later 8, 10 | wed 1 pulled him · 2 pulled her · 3 held both | under 1 hid them · 0 not | told 1 town knows · 0 kept | glasses 1 | offer 1 (open palm learned) | light 1 (light ahead seen) | supper 1 | olek 1 the catch is his · 0 yours | kl9 caught/let/offered | side stone/bridge | pipa 1 lantern given | goose 1 made friends (s1). Planks: `find.p1`..`find.p8`.
Never read a flag without a default; every combination must play well.
hab: catches, lost, kl (array of delays in ticks, -1 = Olek caught), spins, turns, moves{}, kos.

## The planks (one per chapter, a stranger's hand on old wood)
p1 ch1 „JEST TAM KTO?” · p2 ch2 „JESTEM. A PAN KTO?” · p3 ch3 „NIE PAN. HALINA. LUBI PAN ZUPĘ?” · p4 ch4 „LUBIĘ. TEODOR. OGÓRKOWĄ.” · p5 ch5 „OGÓRKOWA TO KWAŚNA WODA.” · p6 ch6 „PRZEPRASZAM. MOŻE BYĆ POMIDOROWA. JESTEM NA 604.” · p7 ch7 „JA TEŻ NA 604. OD KTÓREJ STRONY?” · p8 s2 „OD TWOJEJ. PUKAM.”
Separate: ch3 also has a very old plank „SPÓŹNIONA I KRZYWO” (never explained).

## Continuity
- Travel party from 2 on: Iga, Bronia, Olek, Kluska (as exhibit); Pipa turns up with maps when it suits her. The journey takes a season. Bronia sits, claps, sings badly; Olek is always one second late.
- Kluska: ninth ch1, tenth ch2, eleventh ch4. Always white shoes, suitcase, pear tree Bożena (hold:'tree', shoes:1, luggage:1). Polite, exact, late "…Dziękuję."
- Low stars drawn by the chapter view with v.stars(n): ch3 9, ch4 8 (visible only through gaps), ch5 8, ch6 8, ch7 7. Blurred until glasses (handled by sharp:s.world.f.glasses — check what ch1-view does).
- Stone below the deck is drawn as spray until glasses=1, sharp afterwards, also in replays.
- Loose things roll left a bit more each chapter from 2 to 5.
- Równia is at the Front's service, counts stars under her breath, ("Komary."). Does not lie well.
- Addresses: town of ch3 = 900-ish days, ch5 about 400, ch6 about 150; written in huge digits (World.address).
- Bęc: ch2 6/10; ch4 menu hangs upside down, no match; ch6 the storm shelter, truce, soup; ch9 the last match 10/10.

## Files and manners
Own only `tale/<id>.js`, `tale/<id>-view.js`, `tale/<id>-en.js` (index.html already lists them). Do not edit the engine; if something is missing, work around it, and if truly impossible write the need in the scratch file named in your prompt. Never commit. No story content in messages, file names or test logs. Comments in code: short English, neutral.

## Definition of done
1. `TALE=<id> node tests/saga.cjs` and `node tests/saga.cjs` pass. 2. A key-only run (tests/play.cjs) finishes the chapter from its start and from every checkpoint, with text skipped, once fighting, once avoiding, once doing nothing for 40 s in every beat, and with each choice. No throw, no stuck, no accidental death loop on normal. 3. Contact sheets (tests/film.cjs) looked at by you, for 1280x720 and 844x390 --touch, at least twice, defects fixed: overlaps, floating things, unreadable text, empty frames, people standing in objects. 4. Complete English file (written, not translated literally; same length limits). 5. Second pass: play it as an impatient stranger, delete the weakest beat or make it the best one.
