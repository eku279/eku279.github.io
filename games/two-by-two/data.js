'use strict';
/* Every word, animal and move of Two by Two.
   The ring: each home ground is strong against the next one. */
const RING = ['River', 'Desert', 'Wood', 'Sky', 'Field', 'Mountain'];
const TONE = { River: '#3f8fd0', Desert: '#d08a30', Wood: '#3f8a4c', Sky: '#7a8fd8', Field: '#7aa82e', Mountain: '#8a7a98', Any: '#8a7f86' };
const versus = (a, d) => { if (a === 'Any') return 1; const k = (RING.indexOf(d) - RING.indexOf(a) + 6) % 6; return k === 1 ? 2 : k === 5 ? .5 : 1; };

/* name, ground, power, accuracy, uses, what else it does, words shown when choosing */
const MOVES = {
  nudge: ['Nudge', 'Any', 40, 100, 35, 0, 'A friendly shove.'],
  stamp: ['Stamp', 'Any', 58, 95, 20, 0, 'A heavy foot comes down.'],
  pounce: ['Pounce', 'Any', 68, 95, 15, 0, 'A long, quick leap.'],
  charge: ['Charge', 'Any', 90, 90, 10, 'recoil', 'Very strong, but tiring.'],
  graze: ['Graze', 'Any', 0, 0, 8, 'heal', 'Eat something. Regains strength.'],
  huddle: ['Huddle', 'Any', 0, 0, 15, 'def+', 'Raises its own guard.'],
  howl: ['Howl', 'Any', 0, 0, 15, 'atk+', 'Raises its own force.'],
  roar: ['Roar', 'Any', 0, 100, 20, 'atk-', 'Lowers the other\'s force.'],
  stare: ['Stare', 'Any', 0, 100, 20, 'def-', 'Lowers the other\'s guard.'],
  lull: ['Lull', 'Any', 0, 70, 10, 'sleep', 'A soft call. The other may fall asleep.'],
  trample: ['Trample', 'Field', 50, 100, 20, 0, 'Quick hooves on open ground.'],
  stampede: ['Stampede', 'Field', 82, 90, 10, 0, 'The whole meadow shakes.'],
  rustle: ['Rustle', 'Wood', 48, 100, 20, 0, 'A surprise out of the leaves.'],
  thicket: ['Thicket', 'Wood', 80, 90, 10, 0, 'Branches from every side.'],
  splash: ['Splash', 'River', 48, 100, 20, 0, 'Cold water in the face.'],
  torrent: ['Torrent', 'River', 82, 90, 10, 0, 'A rushing wall of water.'],
  kicksand: ['Kick sand', 'Desert', 42, 100, 20, 'acc-', 'Also makes it harder to aim.'],
  duststorm: ['Dust storm', 'Desert', 80, 90, 10, 0, 'The horizon disappears.'],
  rockfall: ['Rockfall', 'Mountain', 50, 95, 20, 0, 'Loose stones come rolling.'],
  headbutt: ['Headbutt', 'Mountain', 82, 90, 10, 0, 'Horns first.'],
  peck: ['Peck', 'Sky', 45, 100, 25, 0, 'Small, sharp and fast.'],
  dive: ['Dive', 'Sky', 80, 90, 10, 0, 'Straight down out of the sun.']
};
const M = Object.fromEntries(Object.entries(MOVES).map(([k, a]) => [k, { id: k, n: a[0], t: a[1], p: a[2], acc: a[3], pp: a[4], fx: a[5], d: a[6] }]));
const LOW = { River: 'splash', Desert: 'kicksand', Wood: 'rustle', Sky: 'peck', Field: 'trample', Mountain: 'rockfall' };
const TOP = { River: 'torrent', Desert: 'duststorm', Wood: 'thicket', Sky: 'dive', Field: 'stampede', Mountain: 'headbutt' };

/* id, name, name when young, ground, strength/force/guard/speed, level it grows up, how easily it trusts you, first trick, second trick, other ground, verse, note */
const KINDS = [
  ['sheep', 'sheep', 'lamb', 'Field', [62, 52, 58, 50], 12, 190, 'huddle', 'charge', 'Wood', 'Genesis 4:4', 'Abel kept sheep and brought the best of his flock to the Lord. Long after, John called Jesus the Lamb of God (John 1:29).'],
  ['dove', 'dove', 0, 'Sky', [50, 46, 46, 78], 0, 200, 'lull', 'graze', 'Field', 'Genesis 8:11', 'She will come back to Noah in the evening with a fresh olive leaf.'],
  ['sparrow', 'sparrow', 0, 'Sky', [42, 50, 40, 74], 0, 230, 'stare', 'pounce', 'Wood', 'Matthew 10:29', 'Two are sold for a penny, Jesus said, yet not one falls to the ground apart from the Father.'],
  ['donkey', 'donkey', 'foal', 'Field', [70, 60, 60, 46], 13, 170, 'stamp', 'charge', 'Mountain', 'Zechariah 9:9', 'Zechariah saw the King coming, humble, and riding on a donkey.'],
  ['ox', 'ox', 'calf', 'Field', [82, 76, 70, 32], 16, 130, 'stare', 'charge', 'Mountain', 'Isaiah 1:3', 'The ox knows its owner, Isaiah says. God\'s own people did not know Him.'],
  ['quail', 'quail', 0, 'Field', [48, 50, 48, 66], 0, 210, 'huddle', 'kicksand', 'Sky', 'Exodus 16:13', 'One evening quail will cover the camp of hungry Israel.'],
  ['raven', 'raven', 0, 'Sky', [56, 62, 50, 68], 0, 160, 'stare', 'pounce', 'Wood', '1 Kings 17:6', 'Ravens will bring Elijah bread and meat by the brook, morning and evening.'],
  ['horse', 'horse', 'colt', 'Field', [70, 72, 56, 84], 20, 110, 'stamp', 'charge', 'Desert', 'Job 39:19', '"Do you give strength to the horse?" God asks Job.'],
  ['deer', 'deer', 'fawn', 'Wood', [60, 58, 50, 80], 14, 160, 'stare', 'headbutt', 'Field', 'Psalm 42:1', 'As the deer pants for streams of water, so the psalmist longs for God.'],
  ['fox', 'fox', 0, 'Wood', [54, 62, 48, 78], 0, 140, 'stare', 'pounce', 'Desert', 'Luke 9:58', 'Foxes have dens, Jesus said, but the Son of Man has no place to lay His head.'],
  ['bear', 'bear', 'bear cub', 'Wood', [88, 82, 66, 42], 20, 90, 'roar', 'charge', 'Mountain', '1 Samuel 17:37', 'The Lord will rescue David from the lion and from the bear.'],
  ['owl', 'owl', 0, 'Wood', [62, 58, 56, 62], 0, 130, 'lull', 'dive', 'Sky', 'Psalm 102:6', 'A lonely man in Psalm 102 says he is like an owl among the ruins. You will only meet it at night.'],
  ['frog', 'frog', 0, 'River', [52, 50, 50, 66], 0, 200, 'lull', 'pounce', 'Wood', 'Exodus 8:3', 'Frogs will fill Pharaoh\'s palace, his bed and his ovens.'],
  ['stork', 'stork', 0, 'River', [64, 60, 54, 74], 0, 130, 'stare', 'dive', 'Sky', 'Jeremiah 8:7', 'The stork knows her seasons, Jeremiah says. God\'s people did not know what He requires.'],
  ['camel', 'camel', 'camel calf', 'Desert', [86, 64, 72, 50], 20, 110, 'graze', 'stampede', 'Field', 'Genesis 24:10-19', 'Rebekah will draw water for ten thirsty camels, and so the servant finds a wife for Isaac.'],
  ['ostrich', 'ostrich', 0, 'Desert', [66, 64, 52, 92], 0, 110, 'stamp', 'charge', 'Field', 'Job 39:14-18', 'She leaves her eggs on the ground and forgets that a foot may crush them. Yet she laughs at the horse and its rider.'],
  ['lion', 'lion', 'lion cub', 'Desert', [76, 84, 62, 68], 18, 70, 'roar', 'pounce', 'Field', 'Daniel 6:22', 'God will send His angel and shut the mouths of the lions, and Daniel will not be hurt.'],
  ['lizard', 'lizard', 0, 'Desert', [46, 54, 48, 80], 0, 200, 'stare', 'pounce', 'Mountain', 'Proverbs 30:28', 'You can catch it in your hands, yet it lives in the palaces of kings.'],
  ['goat', 'mountain goat', 'kid', 'Mountain', [66, 68, 62, 64], 20, 130, 'stamp', 'charge', 'Field', 'Psalm 104:18', 'The high mountains are for the wild goats.'],
  ['badger', 'rock badger', 0, 'Mountain', [60, 48, 76, 50], 0, 180, 'huddle', 'pounce', 'Desert', 'Proverbs 30:26', 'A creature of little power that makes its home in the rocks, and is wise to do it.'],
  ['leopard', 'leopard', 0, 'Mountain', [70, 80, 56, 90], 0, 70, 'roar', 'pounce', 'Wood', 'Jeremiah 13:23', 'It cannot change its spots. No more can people who are used to evil start doing good, Jeremiah says.'],
  ['wolf', 'wolf', 'wolf pup', 'Mountain', [68, 74, 58, 74], 20, 90, 'howl', 'pounce', 'Wood', 'Isaiah 11:6', 'One day the wolf will live with the lamb. You will only meet it at night.'],
  ['eagle', 'eagle', 'eaglet', 'Sky', [66, 76, 58, 82], 18, 80, 'stare', 'pounce', 'Mountain', 'Isaiah 40:31', 'Those who wait on the Lord will mount up with wings like eagles.'],
  ['behemoth', 'behemoth', 0, 'River', [118, 96, 92, 40], 0, 45, 'roar', 'charge', 'Field', 'Job 40:15-21', 'God Himself points Job to it: it eats grass like an ox and lies hidden among the reeds.']
];
const K = {}; KINDS.forEach((a, i) => { K[a[0]] = { id: a[0], no: i + 1, n: a[1], y: a[2], t: a[3], b: a[4], grow: a[5], trust: a[6], learn: [[1, 'nudge'], [1, a[7]], [4, LOW[a[3]]], [13, LOW[a[9]]], [19, a[8]], [24, TOP[a[3]]], [30, TOP[a[9]]]], ref: a[10], note: a[11] }; });
K.behemoth.learn = [[1, 'stamp'], [1, 'roar'], [1, 'splash'], [1, 'charge'], [30, 'torrent'], [34, 'stampede']];

const ITEMS = {
  figs: { n: 'Figs', cost: 12, d: 'Offer some to a tired wild animal.', give: 1 },
  honey: { n: 'Honeycomb', cost: 45, d: 'Like figs, but it works much better.', give: 2 },
  barley: { n: 'Barley cake', cost: 15, d: 'One animal regains 40 strength.', heal: 40 },
  balm: { n: 'Balm', cost: 50, d: 'Full strength, even for a worn out animal.', heal: 999, wake: 1 }
};
const PARTS = [
  { n: 'Food', ref: 'Genesis 6:21', d: 'Sacks of every kind of food, for the family and for the animals.' },
  { n: 'Gopher wood', ref: 'Genesis 6:14', d: 'Long, straight beams for the hull and the rooms.' },
  { n: 'Pitch', ref: 'Genesis 6:14', d: 'To coat the ark inside and out.' },
  { n: 'Door', ref: 'Genesis 6:16', d: 'One door, set in the side of the ark.' },
  { n: 'Roof', ref: 'Genesis 6:16', d: 'It covers the lower, middle and upper decks.' }
];
/* Berean Standard Bible */
const V = {
  g65: 'Then the LORD saw that the wickedness of man was great upon the earth, and that every inclination of the thoughts of his heart was altogether evil all the time.',
  g68: 'Noah, however, found favor in the eyes of the LORD.',
  g614: 'Make for yourself an ark of gopher wood; make rooms in the ark and coat it with pitch inside and out.',
  g620: 'Two of every kind of bird and animal and crawling creature will come to you to be kept alive.',
  g622: 'So Noah did everything precisely as God had commanded him.',
  g716: 'And they entered, the male and female of every living thing, as God had commanded Noah. Then the LORD shut him in.',
  g712: 'And the rain fell upon the earth for forty days and forty nights.',
  g81: 'But God remembered Noah and all the animals and livestock that were with him in the ark. And God sent a wind over the earth, and the waters began to subside.',
  g811: 'And behold, the dove returned to him in the evening with a freshly plucked olive leaf in her beak. So Noah knew that the waters had receded from the earth.',
  g913: 'I have set My rainbow in the clouds, and it will be a sign of the covenant between Me and the earth.',
  h117: 'By faith Noah, when warned about things not yet seen, in godly fear built an ark to save his family.',
  j109: 'I am the gate. If anyone enters through Me, he will be saved.'
};

const LOOKS = {
  Shem: { h: '#c4553a', r: '#3f7fb5' }, Ham: { h: '#e0a83a', r: '#8a4a30' }, Japheth: { h: '#3f8a5c', r: '#d8c08a', b: '#8a5a30' },
  "Shem's wife": { h: '#f0e2c8', r: '#b5456a' }, "Ham's wife": { h: '#e88a4a', r: '#4a8a8a' }, "Japheth's wife": { h: '#8ab8d8', r: '#8a5aa8' },
  noah: { h: '#efe6d4', r: '#7a5ab0', w: '#f4f0ea', b: '#e8d08a' }, wife: { h: '#d8c8e8', r: '#a86a7a', b: '#f0dca8' },
  zakar: { h: '#2c2838', r: '#b0303a', b: '#e8c84a' }, trader: { h: '#e8c84a', r: '#4a8a5a', w: '#4a3428' },
  a: { h: '#8a6a4a', r: '#a8a05a' }, b: { h: '#5a6a8a', r: '#c87a4a' }, c: { h: '#b8a8a0', r: '#5a8a6a', w: '#8a7a70' }, d: { h: '#7a4a5a', r: '#d8a85a' }, e: { h: '#4a7a8a', r: '#8a5a7a', w: '#3a2a2a' }, k: { h: '#f4d06a', r: '#8a3a5a', b: '#f4d06a', w: '#5a4030' }
};

/* Maps. r = [tile, x, y, w, h] fills, in order; d = single tiles. */
const MAPS = {
  camp: { name: "Noah's camp", land: 'camp', w: 24, h: 20, edge: 'T', music: 'camp',
    r: [[':', 3, 0, 2, 17], [':', 3, 9, 13, 2], [':', 14, 9, 2, 8], [':', 14, 11, 10, 2], [':', 3, 15, 13, 2], ['~', 10, 17, 5, 2]],
    d: [',', '7,13 9,8 18,14 20,9 6,12 1,4 21,17 8,18 1,12 19,18', 'w', '9,13', 'F', '18,15 19,15', 'T', '1,1 1,2 22,1 21,1 1,17 1,18', 'O', '6,3'],
    objs: [{ k: 'ark', x: 9, y: 3, w: 10, h: 4, up: 28 }, { k: 'tent', x: 5, y: 12, w: 3, h: 2, c: ['#c4553a', '#efdcb4'], door: 'home' }, { k: 'tent', x: 10, y: 12, w: 3, h: 2, c: ['#4a7ab0', '#efdcb4'] }, { k: 'tent', x: 18, y: 7, w: 3, h: 2, c: ['#5a8a4a', '#efdcb4'] }],
    exits: [[3, 0, 'heights', 10, 26], [4, 0, 'heights', 11, 26], [23, 11, 'meadow', 1, 10], [23, 12, 'meadow', 1, 11]],
    signs: { '16,10': "Noah's camp. The ark stands to the north. The meadow is to the east." },
    npcs: [
      { id: 'noah', look: 'noah', x: 13, y: 8, dir: 'down', name: 'Noah', do: 'noah' },
      { id: 'mother', look: 'wife', x: 8, y: 14, dir: 'down', name: "Noah's wife", do: 'mother' },
      { id: 'Shem', look: 'Shem', x: 17, y: 9, dir: 'left', name: 'Shem', do: 'fold', self: 'Shem' },
      { id: 'Ham', look: 'Ham', x: 8, y: 7, dir: 'up', name: 'Ham', self: 'Ham', say: s => s.parts < 2 ? ['Three decks, Father says. I have counted our beams. We have enough for a goat shed.'] : s.parts < 5 ? ['Listen to that hammer! Every board you bring in, we use the same day.'] : ['Look up. That is a finished roof. I did not think I would live to say it.'] },
      { id: 'Japheth', look: 'Japheth', x: 19, y: 13, dir: 'left', name: 'Japheth', self: 'Japheth', say: s => ['Each home ground is strong against the next one, all the way round a ring.', 'River, Desert, Wood, Sky, Field, Mountain, and back to River. You can see it in the menu, under Help.'] },
      { id: 'jw', look: "Japheth's wife", x: 12, y: 15, dir: 'up', name: "Japheth's wife", self: "Japheth's wife", say: s => ['Some animals only come out at night. If you are not sleepy, you can rest at the red tent until evening, or until morning.'] },
      { id: 'trader1', look: 'trader', x: 21, y: 9, dir: 'down', name: 'Trader', do: 'shop' },
      { id: 'g_heights', look: 'c', x: 3, y: 1, dir: 'down', wide: 1, name: 'Old traveler', gone: s => s.parts >= 4, say: s => ['The path to the Heights is steep, and the animals up there are strong.', 'Your father still needs a door. When the ark has its door, I will let you by.'] },
      { id: 'zakar3', look: 'zakar', x: 16, y: 8, dir: 'left', name: 'Zakar', show: s => s.parts >= 5, gone: s => s.beat.zakar3, team: 'rival', lv: 29, size: 4, silver: 900,
        say: s => ['So it has a roof now. A great wooden box, a hundred days from any sea.', 'My grandfather laughed at Noah. My father laughed at Noah. Come on. One last time, so I can laugh too.'],
        lose: ['...', 'Noah preached to us all my life, and I thought there would always be another evening to think about it.'], after: [] }
    ] },
  meadow: { name: 'Fold Meadow', land: 'meadow', w: 28, h: 22, edge: 'T', music: 'road',
    r: [['"', 2, 2, 8, 6], ['"', 16, 2, 9, 5], ['"', 3, 14, 8, 6], ['"', 13, 13, 4, 6], ['"', 22, 14, 4, 6], [':', 0, 10, 23, 2], [':', 12, 0, 2, 11], [':', 19, 11, 2, 11], ['T', 10, 2, 1, 6], ['f', 22, 8, 1, 2], ['f', 22, 12, 5, 1], ['~', 5, 16, 3, 2]],
    d: [',', '4,9 8,12 15,8 17,12 11,14 20,8 26,7 2,12 18,18 21,20 12,20', 'T', '15,1 15,3 1,13 11,13 18,13 18,16 21,15', 'w', '16,8', 'F', '9,9 10,9', 'O', '15,5 11,16'],
    objs: [{ k: 'tent', x: 23, y: 7, w: 3, h: 2, c: ['#d8a83a', '#f4e6c0'] }],
    exits: [[0, 10, 'camp', 22, 11], [0, 11, 'camp', 22, 12], [12, 0, 'wood', 11, 24], [13, 0, 'wood', 12, 24], [19, 21, 'river', 19, 1], [20, 21, 'river', 20, 1]],
    signs: { '14,9': 'North: Cedar Wood. South: Reed River. West: Noah\'s camp.' },
    wild: { rate: .13, day: [['sheep', 3, 5, 26], ['sparrow', 3, 5, 26], ['donkey', 4, 6, 18], ['dove', 3, 5, 16], ['quail', 3, 5, 14]], night: [['sheep', 3, 5, 18], ['quail', 3, 6, 28], ['ox', 5, 7, 20], ['dove', 3, 5, 14], ['raven', 4, 6, 20]] },
    npcs: [
      { id: 'zakar1', look: 'zakar', x: 7, y: 9, dir: 'down', sight: 3, name: 'Zakar', team: 'rival', lv: 4, size: 1, silver: 80, 
        say: s => ["Well, if it isn't Noah's household, out picking animals like flowers!", 'I have an animal too. Let us see whose is worth more.'], lose: ['Beginner\'s luck. A flood! Out here!'], after: ['Go on, then. Build your boat on dry land.'] },
      { id: 'm1', look: 'a', x: 11, y: 8, dir: 'right', sight: 3, name: 'Shepherd Adan', team: [['sheep', 5], ['quail', 5]], silver: 60, say: s => ['Halt! Nobody crosses my grazing land without a contest.'], lose: ['My flock follows you with its eyes. Strange.'], after: ['Your father told me what is coming. I told him I would think about it.'] },
      { id: 'm2', look: 'd', x: 21, y: 13, dir: 'left', sight: 2, name: 'Herder Mehal', team: [['donkey', 6], ['sparrow', 6]], silver: 72, say: s => ['We eat, we drink, we marry. Life goes on. Why so serious?'], lose: ['All right, you win. Life goes on, though.'], after: ['There is a wedding in town tomorrow. And another the day after.'] },
      { id: 'k1', look: 'k', x: 24, y: 9, dir: 'down', name: 'Barn keeper Harun', keeper: 0, team: [['donkey', 7], ['sheep', 7], ['ox', 9]], silver: 220,
        say: s => ['Food for how many animals? For how long? Noah has lost his mind, but his silver is good.', 'My barns go to whoever beats my herd. Field animals, all of them. Ready?'], lose: ['Steady old oxen, and you wore them out. A bargain is a bargain.'], after: ['Forty sacks gone, and my barn still looks full. Noah says he will send me word when the rain starts. I told him not to wake me.'] },
      { id: 'g_wood', look: 'c', x: 12, y: 1, dir: 'down', wide: 1, name: 'Old traveler', gone: s => s.parts >= 1, say: s => ['Cedar Wood is no place for a beginner.', 'See Harun, by the yellow tent in the east. When he gives you his food stores, I will know that you are ready.'] },
      { id: 'g_river', look: 'c', x: 19, y: 20, dir: 'up', wide: 1, name: 'Old traveler', gone: s => s.parts >= 2, say: s => ['The river path is for people who have been through the wood.', 'Bring your father his gopher wood first.'] }
    ] },
  wood: { name: 'Cedar Wood', land: 'wood', w: 24, h: 26, edge: 'C', music: 'road',
    r: [[':', 11, 16, 2, 10], [':', 2, 17, 10, 2], [':', 2, 12, 2, 6], [':', 2, 12, 20, 2], [':', 20, 7, 2, 6], [':', 2, 7, 19, 2], [':', 2, 3, 2, 5], [':', 2, 3, 14, 2], ['C', 1, 20, 9, 1], ['C', 14, 20, 9, 1], ['C', 5, 15, 18, 1], ['C', 1, 10, 18, 1], ['C', 5, 6, 18, 1], ['"', 2, 21, 8, 4], ['"', 14, 21, 8, 4], ['"', 14, 16, 8, 4], ['"', 5, 14, 9, 1], ['"', 10, 13, 6, 1], ['"', 9, 9, 8, 1], ['"', 5, 5, 6, 1], [':', 12, 15, 0, 0]],
    d: [',', '10,22 13,19 5,19 8,19 17,11 9,11 14,2 7,2 19,4 21,3 13,23', 'C', '6,22 17,23 18,17 21,18 21,1 20,1', 'w', '5,20 14,13', 'O', '9,19 16,11'],
    objs: [{ k: 'tent', x: 18, y: 2, w: 3, h: 2, c: ['#6a8a4a', '#d8c8a0'] }],
    exits: [[11, 25, 'meadow', 12, 1], [12, 25, 'meadow', 13, 1]],
    signs: { '10,24': 'Cedar Wood. The woodcutters live at the far end of the path.' },
    wild: { rate: .13, day: [['deer', 8, 11, 30], ['bear', 9, 11, 16], ['raven', 8, 10, 24], ['fox', 9, 11, 14], ['ox', 8, 10, 16]], night: [['owl', 9, 12, 32], ['fox', 8, 11, 30], ['raven', 8, 10, 18], ['bear', 9, 12, 20]] },
    npcs: [
      { id: 'w1', look: 'b', x: 9, y: 16, dir: 'down', sight: 2, name: 'Berry picker Sela', team: [['fox', 9], ['sparrow', 9]], silver: 100, say: s => ['Oh! You frightened me. A contest will settle my nerves.'], lose: ['They are settled now. Into the ground.'], after: ['Noah\'s wife brought me bread last winter. Nobody else did.'] },
      { id: 'w2', look: 'e', x: 1, y: 14, dir: 'right', sight: 3, name: 'Trapper Gomar', team: [['raven', 9], ['bear', 10]], silver: 110, say: s => ['I take what I want in this wood. That is how the whole world works now.'], lose: ['Hmph. Take your victory, then.'], after: ['Everybody takes. Everybody hits back. You think anyone up there is watching?'] },
      { id: 'w3', look: 'a', x: 13, y: 11, dir: 'down', sight: 3, name: 'Woodcutter Bera', team: [['deer', 10], ['owl', 11]], silver: 120, say: s => ['Your father buys whole trees from us. Whole trees! Show me what they are for.'], lose: ['So the animals really do come to you.'], after: ['I cut the planks for that ark. I know how good it is. No, no, I am not getting in it.'] },
      { id: 'k2', look: 'k', x: 16, y: 3, dir: 'left', name: 'Master woodcutter Tirza', keeper: 1, team: [['fox', 12], ['deer', 13], ['bear', 15]], silver: 360,
        say: s => ['Gopher wood, straight as a spear. I have been saving it for someone who will not waste it.', 'My animals know every root in this forest. Do yours?'], lose: ['You did not waste a step. Take the wood, all of it.'], after: ['Animals from the desert dry a forest out. That is all the advice you get from me.'] }
    ] },
  river: { name: 'Reed River', land: 'river', w: 28, h: 24, edge: 'T', music: 'road',
    r: [['"', 3, 3, 7, 6], ['"', 21, 13, 6, 8], ['"', 2, 16, 9, 6], ['"', 23, 2, 4, 5], [':', 19, 0, 2, 13], [':', 4, 12, 17, 2], [':', 19, 8, 9, 2], ['~', 12, 1, 4, 22], ['=', 12, 12, 4, 2], ['~', 5, 18, 3, 2], ['~', 17, 17, 3, 3], [':', 4, 10, 2, 3]],
    d: [',', '17,3 22,11 10,10 8,14 17,10 18,21 2,10 11,15 24,10', 'T', '17,1 11,2 11,8 16,6 16,16 21,3 2,14 22,22', 'w', '18,11', 'F', '16,10 16,9', 'O', '10,15 21,11'],
    objs: [{ k: 'tent', x: 6, y: 9, w: 3, h: 2, c: ['#4a4a5a', '#b8a890'] }],
    exits: [[19, 0, 'meadow', 19, 20], [20, 0, 'meadow', 20, 20], [27, 8, 'dunes', 1, 8], [27, 9, 'dunes', 1, 9]],
    signs: { '21,7': 'East: the Dunes. West, over the bridge: the pitch pits.', '3,15': 'Marsh. Something very large has been lying in the reeds here.' },
    wild: { rate: .13, day: [['frog', 13, 16, 32], ['stork', 13, 16, 26], ['quail', 13, 15, 12], ['horse', 14, 17, 18], ['donkey', 13, 15, 12]], night: [['frog', 13, 16, 42], ['owl', 14, 16, 20], ['ox', 14, 16, 18], ['fox', 14, 16, 20]] },
    npcs: [
      { id: 'zakar2', look: 'zakar', x: 18, y: 6, dir: 'right', sight: 2, name: 'Zakar', team: 'rival', lv: 15, size: 3, silver: 300, say: s => ['Still collecting? Everyone in town is talking about your father. They are not saying kind things.', 'Let me give them a better story: how I beat you by the river.'], lose: ['Twice! I will say the sun was in my eyes.'], after: ['Does it not bother you, being the only house in the world that believes this?'] },
      { id: 'r1', look: 'b', x: 17, y: 11, dir: 'down', sight: 2, name: 'Reed cutter Ilan', team: [['frog', 14], ['frog', 14], ['stork', 15]], silver: 160, say: s => ['Careful, the bank is slippery! So are my frogs.'], lose: ['They hopped as hard as they could.'], after: ['The water has been the same height all my life. Why would it change?'] },
      { id: 'r2', look: 'd', x: 9, y: 11, dir: 'down', sight: 2, name: 'Potter Nira', team: [['horse', 16], ['stork', 15]], silver: 170, say: s => ['I make jars. I also make people sorry they walked past me.'], lose: ['Well, that is one more thing broken today.'], after: ['Noah buys my jars for the ark. He always pays, and he always asks if I would like to come.'] },
      { id: 'k3', look: 'k', x: 4, y: 9, dir: 'down', name: 'Pitch boiler Mahol', keeper: 2, team: [['frog', 16], ['stork', 17], ['frog', 18], ['stork', 19]], silver: 520,
        say: s => ['Pitch! Black, sticky, stinking pitch! Nothing gets through it. Not one drop.', 'You want to seal a whole ark, inside and out? Get past my river animals first.'], lose: ['Not one drop of strength left in them. Take the pitch, all of it.'], after: ['River animals do not care for mountains. Rocks turn a stream aside. Everyone knows that.'] },
      { id: 'behemoth', look: 'beast', x: 5, y: 20, dir: 'down', name: 'Behemoth', show: s => s.parts >= 5, gone: s => s.flags.behemoth, do: 'behemoth' },
      { id: 'g_dunes', look: 'c', x: 26, y: 8, dir: 'left', tall: 1, name: 'Old traveler', gone: s => s.parts >= 3, say: s => ['Beyond me there is nothing but sand.', 'Get the pitch from Mahol first, over the bridge to the west. A thirsty beginner is a sad sight.'] }
    ] },
  dunes: { name: 'The Dunes', land: 'dunes', w: 28, h: 24, edge: '#', music: 'road',
    r: [[':', 0, 8, 12, 2], [':', 10, 8, 2, 8], [':', 10, 14, 12, 2], [':', 20, 14, 2, 6], ['"', 3, 2, 8, 5], ['"', 14, 3, 11, 6], ['"', 2, 13, 7, 8], ['"', 13, 18, 6, 4], ['#', 13, 11, 12, 2], ['#', 4, 11, 4, 1], ['~', 23, 15, 3, 3], ['#', 12, 2, 1, 5]],
    d: [',', '7,3 13,9 9,17 12,16 25,20 3,22 18,16 1,12 22,9 26,10', 'P', '22,14 26,15 22,18 25,19 3,10', 'w', '12,10', 'O', '9,11 15,16 6,22 25,2 1,21', 'F', '24,19'],
    objs: [{ k: 'tent', x: 21, y: 19, w: 3, h: 2, c: ['#b0456a', '#f4e0b8'] }],
    exits: [[0, 8, 'river', 26, 8], [0, 9, 'river', 26, 9]],
    signs: { '9,10': 'The Dunes. Follow the pale sand to the oasis.' },
    wild: { rate: .12, day: [['camel', 18, 21, 28], ['ostrich', 18, 22, 26], ['lizard', 17, 20, 30], ['lion', 19, 22, 16]], night: [['lizard', 17, 20, 26], ['lion', 19, 23, 30], ['camel', 18, 21, 24], ['owl', 18, 21, 20]] },
    npcs: [
      { id: 'd1', look: 'b', x: 6, y: 7, dir: 'down', sight: 2, name: 'Caravan guide Oren', team: [['camel', 19], ['donkey', 19]], silver: 210, say: s => ['Lost? No? Then you have time for a contest.'], lose: ['I know every dune, and I did not see that coming.'], after: ['I have heard there will be a flood. Look around you! With what water?'] },
      { id: 'd2', look: 'e', x: 12, y: 13, dir: 'down', sight: 2, name: 'Raider Kesh', team: [['lizard', 20], ['lion', 21]], silver: 240, say: s => ['Your silver or your pride. Choose!'], lose: ['Then it is my silver and my pride. Take the silver.'], after: ['There are worse men than me out here. The earth is full of them.'] },
      { id: 'trader2', look: 'trader', x: 23, y: 13, dir: 'down', name: 'Trader', do: 'shop' },
      { id: 'k4', look: 'k', x: 20, y: 20, dir: 'up', name: 'Joiner Zera', keeper: 3, team: [['lizard', 21], ['camel', 22], ['ostrich', 23], ['lion', 24]], silver: 760,
        say: s => ['A door for the side of an ark, tall enough for a camel. I built it, and then I sat and looked at it.', 'One door. Why only one? Beat me, and take it before I think about it any longer.'], lose: ['It is yours. Heavy, isn\'t it? I hope someone comes in by it.'], after: ['One door... I keep thinking about that door.'] }
    ] },
  heights: { name: 'Eagle Heights', land: 'heights', w: 22, h: 28, edge: '#', music: 'road',
    r: [[':', 10, 20, 2, 8], [':', 10, 22, 9, 2], [':', 17, 16, 2, 7], [':', 2, 16, 16, 2], [':', 2, 10, 2, 7], [':', 2, 10, 17, 2], [':', 17, 4, 2, 7], [':', 6, 4, 12, 2], ['#', 1, 20, 15, 1], ['#', 6, 14, 15, 1], ['#', 1, 8, 15, 1], ['"', 2, 21, 7, 6], ['"', 13, 24, 7, 3], ['"', 5, 18, 9, 2], ['"', 7, 12, 11, 2], ['"', 4, 6, 9, 2], ['"', 1, 1, 4, 5]],
    d: [',', '9,25 19,18 12,25 5,15 19,12 15,2 8,2 12,3', 'O', '12,21 20,17 1,19 20,8 5,12 6,2 19,2', 'w', '15,18 15,7', 'C', '20,25 1,27 4,14 19,5'],
    objs: [{ k: 'tent', x: 9, y: 2, w: 3, h: 2, c: ['#6a6a9a', '#e8e0d0'] }],
    exits: [[10, 27, 'camp', 3, 1], [11, 27, 'camp', 4, 1]],
    signs: { '9,23': 'Eagle Heights. The path winds. Your legs will notice.' },
    wild: { rate: .12, day: [['goat', 22, 26, 34], ['badger', 21, 25, 28], ['eagle', 23, 26, 20], ['leopard', 24, 27, 18]], night: [['wolf', 22, 26, 40], ['badger', 21, 25, 18], ['leopard', 24, 27, 24], ['goat', 22, 25, 18]] },
    npcs: [
      { id: 'h1', look: 'a', x: 16, y: 22, dir: 'left', sight: 3, name: 'Goatherd Anan', team: [['goat', 25], ['badger', 25]], silver: 260, say: s => ['Hey! Up here we greet strangers properly. With horns.'], lose: ['A proper greeting. I will not forget it.'], after: ['If your flood comes, I will just climb higher.'] },
      { id: 'h2', look: 'e', x: 1, y: 13, dir: 'right', sight: 2, name: 'Hunter Tebah', team: [['wolf', 25], ['leopard', 25]], silver: 290, say: s => ['I hear you want them alive. How odd. Let us see you try.'], lose: ['They would sooner follow you. I noticed.'], after: ['Why would anyone want to keep a wolf alive?'] },
      { id: 'h3', look: 'b', x: 16, y: 9, dir: 'down', sight: 2, name: 'Stargazer Yiska', team: [['owl', 24], ['raven', 25], ['eagle', 26]], silver: 310, say: s => ['I read tomorrow in the sky. It says that you lose.'], lose: ['Then the sky does not tell everything.'], after: ['Your father says the One who made the stars spoke to him. I only ever listened to the stars.'] },
      { id: 'k5', look: 'k', x: 7, y: 5, dir: 'right', name: 'Roof builder Avner', keeper: 4, team: [['badger', 26], ['leopard', 27], ['eagle', 27], ['wolf', 28], ['goat', 29]], silver: 1000,
        say: s => ['From up here I can see your ark. Everything finished but the roof. It looks like an open hand.', 'I build roofs that stand in mountain storms. Show me that you can stand in one.'], lose: ['You stood. Take the roof. I will send my sons down with the beams.'], after: ['The clouds have been behaving strangely. Go home. Do not dawdle.'] }
    ] }
};
