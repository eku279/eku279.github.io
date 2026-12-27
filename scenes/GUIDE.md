# Moving pictures for the devotional pages

One small animated picture for each book of the Bible, shown under the title on `/chapters/` and `/sections/`. `scenes/<book id>.svg` is loaded by itself: a missing file only means the still picture stays. `all.svg` belongs to the list of books. Models to copy: `ruth.svg` (landscape), `all.svg` (object).

`quiet.svg` stands on the darkest readings (killing, rape, the death of children, despair, the cross) in place of the picture of the book: bare hills before dawn, mist, a thin line of light. Which readings: `quiet.json`; after a change run `python3 tools/readings.py`.

## Rules
1. God is never pictured: not the Father, Christ or the Spirit, no angel, throne, hand, halo, dove or beam from heaven that stands for Him. People only tiny, far off and without a face, and only if the idea needs them. A cross is empty.
2. The place, plants, buildings and tools are true to the passage and its time. Read the passage (Berean Standard Bible, `interpreter/bible/en-*.json`) before drawing. Nothing on screen that the passage contradicts.
3. Many readers live with war. No fire, smoke, explosions, burning or broken homes, weapons, or things that cross the sky fast.
4. No words, letters or numbers in the picture.
5. Flat shapes and quiet gradients like the models, deep dark top (the title above stands on #0b2a1b), 3 or 4 main colours for each book. Three layers: far, middle, near. One clear subject that a stranger recognises in a second, inside x 110 to 790 (phones cut the sides). Books next to each other look different: another ground, light, colour and subject.
6. Movement: slow and gentle, from the thing itself (wind, water, a flame, breath, a rope). Three to five things move, at different speeds. Nothing flashes, blinks, jumps or shakes. `ease-in-out`, never linear. Lamp flames change shape, not brightness.
7. Every period fits into 12 s (12, 6, 4, 3, 2, 1.5, 1; with `alternate` 6, 3, 2, 1.5, 1), so that a 12 s film closes without a jump. Use negative delays.
8. All `animation:` lines stand in one `@media (prefers-reduced-motion:no-preference){` block that closes with `}` on its own line. Without it the picture must still look finished.
9. Hand-sized SVG: `viewBox="0 0 900 300" preserveAspectRatio="xMidYMax slice"`, at most 45 KB, no script, text, image, filter or outside link. First line: a comment with the passage and the idea.

Check: `python3 tools/scenes.py <id>` and look at `/tmp/sheets/<id>.jpg`.

## The ideas
| File | Picture |
|---|---|
| genesis | 15:5: a few goat-hair tents on a plain under a sky full of stars; stars brighten slowly, a tent flap moves |
| exodus | 14:21-22: a dry path between two walls of sea water, far desert hills; the water breathes and glints |
| leviticus | 23 and Exodus 27: the tabernacle's white linen hangings on posts at dawn, bronze basin; cloth sways, light on the water |
| numbers | 13:23: a great cluster of grapes on a pole, pomegranates and figs, valley of Eshcol behind; the cluster swings |
| deuteronomy | 34:1-4: the view from Nebo over the Jordan valley to far hills; cloud shadows wander, the river shines, no person |
| joshua | 4:20: twelve stones standing at Gilgal, the Jordan and reeds behind; water flows, reeds sway |
| judges | 4:5: Deborah's palm tree in the hills between Ramah and Bethel, evening; fronds move, a few birds |
| 1-samuel | 17:40: a clear brook in the valley of Elah with five smooth stones; water runs, grass bends, sheep far off |
| 2-samuel | 5:7-11: the city of David on its ridge at evening, flat roofs, cedar logs below; windows warm slowly, trees move |
| 1-kings | 18:44: from Carmel, a small cloud over the great sea; it grows and drifts, waves come in |
| 2-kings | 4:1-7: a small jar pouring oil into a row of borrowed vessels; the stream of oil, the level rises |
| 1-chronicles | 15:16: harp, lyre, cymbals and silver trumpets on a cloth; strings tremble softly |
| 2-chronicles | 3:15-17: the front of the temple with its two bronze pillars, courtyard at morning; clouds, light over the pillars, palm trees |
| ezra | 3:7-10: the first stones of the new temple, cedar beams, a stone being let down on ropes |
| nehemiah | 4 and 6:15: Jerusalem's wall being rebuilt at sunrise, a half-high course, basket on a rope, trowel |
| esther | 1:6: white and violet hangings on silver rings between marble pillars in Susa; cloth moves, a garden behind |
| job | 38:31; 39:26: Orion and the Pleiades over the desert, a hawk gliding |
| psalms | 1:3: a leafy tree planted by streams of water; leaves, fruit, water |
| proverbs | 6:6-8: ants carrying grain to their store in summer, seen from the side |
| ecclesiastes | 1:5-7: the sun goes over, wind turns the grass, a river runs into a sea that is never full |
| song-of-songs | 2:11-13: spring: vines in blossom, a turtledove (a plain bird on a branch), rain clouds leaving |
| isaiah | 35:1-6: a desert breaking into flower, a new stream |
| jeremiah | 18:3-4: a potter's wheel with a clay vessel taking shape, water bowl, workshop window |
| lamentations | 3:22-23: first light over quiet hills, dew on grass; no ruins |
| ezekiel | 47:7-10: a river through the dry valley, trees on both banks, nets spread to dry, fish |
| daniel | 6:16-23: lions lying calm in a stone den, light from the opening above falls on the floor (daylight only); breathing, a tail |
| hosea | 14:5-7: a lily, an olive tree and dew at daybreak; petals open a little |
| joel | 2:23-24: autumn rain on a field, full threshing floor and vats |
| amos | 5:24; 7:14: a strong stream between sycamore fig trees, sheep of Tekoa on the hill |
| obadiah | 1:3-4: the high red cliffs of Edom, an eagle circling its nest |
| jonah | 1 and 2: the ship on a heavy sea (keep the look of the old still picture), the great fish passing below |
| micah | 4:3-4: a plough on tilled earth, a vine and a fig tree beside a small house |
| nahum | 1:7: a fortified hill town of that time (flat roofs, a sloping stone wall, no castle), the mist clears around it |
| habakkuk | 3:17-19: a deer on the heights at dawn, a bare fig tree |
| zephaniah | 3:13: a flock lying down in an evening pasture, breathing, tall grass |
| haggai | 1:8: timber coming down from the hills on an ox cart, stacked beams |
| zechariah | 4:2-3: a golden lampstand with seven lamps between two olive trees, oil running down |
| malachi | 4:2: the sun comes up over a stall and calves skip out to the meadow; the sun has no face or rays with a figure |
| matthew | 2:1-10: a star over the small houses of Bethlehem, three tiny camels far off on the hill (the number of men isn't told: show several riders or none) |
| mark | 1:16-20: boats and hanging nets on the shore of the Sea of Galilee, early morning |
| luke | 15:8-10: a clay lamp, a broom and a silver coin on a stone floor in a dark room |
| john | 4:6-14: Jacob's well at noon, jar, rope and water, Mount Gerizim behind |
| acts | 13:4; 16:11: sails leaving a harbour for far coasts, calm sea |
| romans | 1:15; 28 of Acts: a Roman road with stone pines and an aqueduct, the city far off |
| 1-corinthians | 10:16-17; 13: one loaf and a cup on a table, a small lamp |
| 2-corinthians | 4:6-7: clay jars on a shelf at night, light shines through the cracks of one |
| galatians | 5:1, 22: a wooden yoke lying open on the grass under a branch with ripening fruit |
| ephesians | 2:14, 19: an open gap in a courtyard wall, two paths become one that leads to a lit house |
| philippians | 1:13; 4:4: a quiet cell with a barred window, a letter, ink and quill reed; clouds pass the moon |
| colossians | 2:7: a tree with deep roots, cut through the ground; roots reach further |
| 1-thessalonians | 5:5-8: Thessalonica's bay at daybreak, Olympus across the water |
| 2-thessalonians | 3:8-12: a loom and tent cloth, a loaf; the threads and shuttle move |
| 1-timothy | 3:15: the open courtyard of a house where a church meets, pillar, lamp, curtain |
| 2-timothy | 4:13, 21: a cloak on a hook, scrolls and parchments, rain at a window |
| titus | 1:5: the hills and a small harbour of Crete, olive trees, goats |
| philemon | 1:15-22: evening road to a house in Colossae, the door open and lit |
| hebrews | 6:19: an anchor holding under the water, its rope up to a hull, sunlight in the water |
| james | 5:7: rain over furrows and young shoots (keep the look of the old still picture) |
| 1-peter | 1:24-25: meadow flowers, petals fall, the hills stand |
| 2-peter | 1:19: a lamp in a dark room, through the window the day dawns and the morning star is up |
| 1-john | 1:5-7: morning light moves over a valley and the shadow draws back |
| 2-john | 1:12: papyrus and ink on a table, two cups, an open window |
| 3-john | 1:5-8: staff, sandals and travel bag by an open, lit door |
| jude | 1:24: a steep mountain path with a safe wall beside it at dawn |
| revelation | 21:21-25; 22:1-2: open pearl gates in a bright wall, the river and the tree with fruit; no throne |
