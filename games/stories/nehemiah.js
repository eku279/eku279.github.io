/* Nehemiah 2-6. The enemies are only shapes on the far hill and are never fought. Ukrainian verse numbers in chapter 4 are six lower than in English Bibles. */
GAMES.push({
  id: 'nehemiah', chapter: 'nehemiah-4', tune: 'stand', ref: ['Nehemiah 2–6', 'Неемії 2–6'], title: ['The wall and the watch', 'Мур і сторожа'],
  line: ['Rebuild a ruined wall, stone by stone, and keep watch while you work.', 'Відбудуй зруйнований мур, камінь за каменем, і пильнуй під час праці.'],
  intro: ['Nehemiah serves the king of Persia, far from his homeland. He hears that the wall of Jerusalem lies in ruins. He weeps, prays, and asks the king to let him go and rebuild it. Now he has been in the city for three days, and nobody knows yet why he came.', 'Неемія служить перському цареві далеко від батьківщини. Він дізнається, що мур Єрусалима лежить у руїнах. Він плаче, молиться й просить царя відпустити його на відбудову. Він у місті вже три дні, і ніхто ще не знає навіщо.'],
  note: ['which families stand at which gap, the number of stones, the riders on the hill, and most of the spoken words, which retell the book in simple language. Words from the Bible have a reference under them.', 'яка родина стоїть біля якого пролому, кількість каменів, вершники на пагорбі й більшість реплік: вони переказують книгу простими словами. Під словами з Біблії стоїть посилання.'],
  verse: Q('So we prayed to our God and posted a guard against them day and night.', 'І ми молилися до нашого Бога, і поставили проти них сторожу вдень та вночі', 'Nehemiah 4:9', 'Неемії 4:3'),
  take: ['They prayed and worked, and even their enemies saw that God had helped them (Nehemiah 6:16). But a wall can’t change a heart: by the end of the book the people have broken their promises again. We need more than a wall. Christ died for sinners and rose again, and He gives forgiveness and a new heart to all who turn from sin and trust in Him.', 'Вони молилися й працювали, і навіть вороги побачили, що допоміг Бог (Неемії 6:16). Але мур не змінює серця: наприкінці книги люди знову порушують свої обіцянки. Нам потрібно більше, ніж мур. Христос помер за грішників і воскрес. Він дає прощення й нове серце кожному, хто відвертається від гріха й довіряється Йому.'],
  sky(c, cam, W, L) {
    const n = L.night ?? 0; c.fillStyle = Art.grad(c, [[0, mix('#79b7cf', '#101b33', n)], [.7, mix('#f0e3b6', '#2c3f5e', n)], [1, mix('#f6e2a4', '#3a4c66', n)]]); c.fillRect(0, 0, W, H);
    if (n > .02) { for (let i = 0; i < 40; i++) { c.globalAlpha = n * (.4 + hash(i) * .6); c.fillStyle = '#fff6df'; c.beginPath(); c.arc((hash(i * 3) * 1300 - cam * .02 + 1300) % 1300, hash(i * 7) * 150, .8 + hash(i + 1), 0, 7); c.fill(); } c.globalAlpha = n; c.fillStyle = '#f7efd3'; c.beginPath(); c.arc(W * .78, 66, 22, 0, 7); c.fill(); c.globalAlpha = 1; }
    if (n < .6) { c.globalAlpha = 1 - n; Art.sun(c, W * .22, 62, 22, '#fff6cf', 'rgba(255,246,207,.35)'); c.globalAlpha = 1; }
    Art.hills(c, cam, W, 6, 206, 26, 260, mix('#b9b98a', '#25354f', n), .08);
    /* riders far off on the ridge */
    const r = L.threat || 0; if (r > 0) { c.globalAlpha = clamp(r * 3, 0, 1); for (let i = 0; i < 5; i++) { const x = W * .5 + (i - 2) * 46 * (1 + r * .5), y = 196 + r * 16, s = .5 + r * .35; c.save(); c.translate(x, y); c.scale(s, s); Art.horse(c, 0, 0, CALM ? 0 : T * 6 + i, '#3a3040', 1); c.fillStyle = '#3a3040'; c.fillRect(-6, -84, 13, 32); c.beginPath(); c.arc(1, -91, 8, 0, 7); c.fill(); c.fillRect(12, -128, 3, 74); c.restore(); } c.globalAlpha = 1; }
    Art.hills(c, cam, W, 1, 238, 14, 210, mix('#c7b67c', '#22334a', n), .16);
    Art.each(cam, W, .3, 92, (x, i) => Art.house(c, x, 262, 58 + hash(i) * 34, 44 + hash(i + 5) * 50, mix(['#e4cf9f', '#d9bd8c', '#ead9b2'][((i % 3) + 3) % 3], '#34435d', n), { win: [[12, 34 + hash(i + 5) * 40, 10, 14]], glow: mix('#7a5a3a', '#ffd98a', n) }));
  },
  land(c, L, cam, W) { const n = L.night ?? 0; if (L.wallArt) L.wallArt(c); Art.land(c, L, cam, W, mix('#cdb67c', '#3b4a5c', n), mix('#a58a5a', '#2c384a', n), mix('#7d6644', '#1f2937', n), Art.blades(mix('#a7a262', '#4d6470', n))); },
  build() {
    P.look = LOOK.nehemiah; L.w = 3300; L.night = 1; L.land = [[0, 326], [3300, 326]]; L.threat = 0; L.fear = 0;
    const N = ['Nehemiah', 'Неемія'], X = [560, 1120, 1680, 2240, 2800], WIDE = 300, STONES = 3, wallLook = '#cbb58c';
    const FAM = [
      { who: ['A goldsmith and a perfume-maker', 'Золотар і парфумер'], say: ['We usually hold small tools. But we can lift stones too (Nehemiah 3:8).', 'Ми звикли до дрібних інструментів. Але й каміння піднімемо (Неемії 3:8).'], a: 'man', b: 'girl' },
      { who: ['The priests', 'Священники'], say: Q('each of the priests made repairs in front of his own house', 'направляли священики, кожен навпроти дому свого', 'Nehemiah 3:28', 'Неемії 3:28'), a: 'boaz', b: 'man2' },
      { who: ['People from Tekoa', 'Люди з Текоа'], say: ['Our nobles refused to work. We came without them (Nehemiah 3:5).', 'Наші вельможі відмовилися працювати. Ми прийшли без них (Неемії 3:5).'], a: 'man2', b: 'man' },
      { who: ['A tired builder', 'Стомлений будівничий'], say: ['We have no strength left, and there is still so much rubble (Nehemiah 4:10). But with you we’ll go on.', 'Сили вже немає, а уламків ще стільки (Неемії 4:4). Але з тобою працюватимемо далі.'], a: 'man', b: 'man2' },
      { who: ['The merchants', 'Купці'], say: ['Our shops can wait (Nehemiah 3:32).', 'Крамниці зачекають (Неемії 3:32).'], a: 'girl', b: 'man' }];
    const S = L.secs = X.map((x, i) => ({ x, i, n: 0, h: .16 + hash(i + 2) * .1, up: 0, done: false, open: false })); let carry = false, now = 0;
    L.wallArt = c => {
      const n = L.night, k = mix(wallLook, '#4a5468', n);
      for (let i = -1; i < 5; i++) { const a = i < 0 ? 330 : X[i] + WIDE / 2, b = X[i + 1] ? X[i + 1] - WIDE / 2 : 3300; Art.wall(c, { x: a, y: 226, w: b - a, h: 100, col: k }); for (let q = a + 4; q < b - 16; q += 30) { c.fillStyle = Art.dark(k, .86); c.fillRect(q, 213, 18, 15); } }
      for (const s of S) { const h = Math.max(s.h, s.up); Art.wall(c, { x: s.x - WIDE / 2, y: 326 - 100 * h, w: WIDE, h: 100 * h, col: mix(wallLook, n > .5 ? '#4a5468' : '#e2cfa4', n > .5 ? n : s.done ? .5 : 0) }); if (s.done) for (let q = s.x - WIDE / 2 + 4; q < s.x + WIDE / 2 - 16; q += 30) { c.fillStyle = Art.dark(k, .92); c.fillRect(q, 213, 18, 15); }
        if (!s.done) for (let q = 0; q < 7 - s.n; q++) Art.rock(c, s.x - 122 + (q % 4) * 19 + (q > 3 ? 10 : 0), 328 - (q > 3 ? 14 : 0), 13, mix('#a8987a', '#4d586c', n)); }
    };
    L.under = c => { const s = S[now]; if (s && s.open && !P.lock) Art.mark(c, carry ? s.x + 70 : s.x - 95, carry ? 206 : 262, T, Math.abs(P.x - (carry ? s.x + 70 : s.x - 95)) < 40); };
    L.over = c => { if (carry) Art.rock(c, P.x + P.face * 14, P.y - 24, 13, '#b9a987'); if (P.hold) { c.strokeStyle = '#6a3d22'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(P.x + P.face * 16, P.y); c.lineTo(P.x + P.face * 16, P.y - 92); c.stroke(); c.fillStyle = '#dfe5e6'; c.beginPath(); c.moveTo(P.x + P.face * 16 - 5, P.y - 90); c.lineTo(P.x + P.face * 16, P.y - 108); c.lineTo(P.x + P.face * 16 + 5, P.y - 90); c.fill(); } };
    /* the ride at night */
    const donkey = folk(40, {}, { draw: (c, x, y, o) => { c.save(); c.translate(x, y); c.scale(.62, .62); Art.horse(c, 0, 0, o.walk || 0, '#8d8378', o.face); c.restore(); } }); join(donkey); let seen = 0;
    const LOOKS = [['The stones are scattered. The gates are burned.', 'Каміння розкидане. Брами спалені.'], ['There is so much rubble here that the animal can’t get through (Nehemiah 2:14).', 'Тут стільки уламків, що тварина не може пройти (Неемії 2:14).'], ['Now Nehemiah has seen how bad it is. He tells no one yet.', 'Тепер Неемія знає, наскільки все погано. Він ще нікому нічого не каже.']];
    [560, 1120, 1680].forEach((x, i) => spot(x, ['Look', 'Оглянути'], function* () {
      yield* say(null, LOOKS[i]); if (++seen < 3) return; goal(null); L.tail = []; for (let t = 0; t < 2;) { t += yield; L.night = 1 - clamp(t / 2, 0, 1); } donkey.hide = true; const a = folk(P.x + 90, LOOK.man, { face: -1 }), b = folk(P.x + 130, LOOK.girl, { face: -1 }), d = folk(P.x + 168, LOOK.boaz, { face: -1 });
      yield* say(N, ['You see the trouble we are in.', 'Ви бачите, у якій ми біді.'], Q('Come, let us rebuild the wall of Jerusalem', 'Ідіть, і збудуйте мура Єрусалиму', 'Nehemiah 2:17', 'Неемії 2:17')); yield* say(N, ['God has been good to me, and the king has allowed us to build.', 'Бог був добрий до мене, і цар дозволив будувати.']); yield* say(['The people', 'Люди'], Q('Let us start rebuilding', 'Станемо й збудуємо!', 'Nehemiah 2:18', 'Неемії 2:18'));
      yield* fade(1, .6); for (const f of [a, b, d]) f.hide = true; P.x = 330; P.face = 1; cam.x = 60; L.w = X[0] + 260; S[0].open = true; yield* fade(0, .6); L.act = work; goal(['Take a stone and carry it to the gap', 'Візьми камінь і віднеси до пролому']);
    }));
    const work = () => {
      const s = S[now]; if (!s || !s.open || P.lock) return;
      if (!carry && Math.abs(P.x - (s.x - 95)) < 56) { carry = true; P.pose = 'carry'; snd('page'); L.actName = ['Lay it', 'Покласти']; padWas = ''; }
      else if (carry && Math.abs(P.x - (s.x + 70)) < 70) { carry = false; P.pose = null; L.actName = ['Take', 'Взяти']; s.n++; snd('block'); puff(P.x + 14, 300, '#d9c7a0', 10); if (s.n === 1) run(helpers(s)); else if (s.n >= STONES) run(built(s)); }
      else toast(carry ? ['Carry the stone to the gap in the wall.', 'Віднеси камінь до пролому в мурі.'] : ['Take a stone from the heap.', 'Візьми камінь із купи.']);
    };
    L.actName = ['Take', 'Взяти'];
    const crew = [];
    function* helpers(s) { const f = FAM[s.i], a = folk(s.x + 200, LOOK[f.a], { face: -1 }), b = folk(s.x + 240, LOOK[f.b], { face: -1 }); crew.push([a, b]); const g = walkTo(b, s.x + 30, 190); let g1 = false, g2 = false; const h = walkTo(a, s.x - 10, 190); while (!g1 || !g2) { const dt = yield; if (!g1) g1 = h.next(dt).done; if (!g2) g2 = g.next(dt).done; } yield* say(f.who, f.say); a.pose = b.pose = 'reach'; if (s.i > 0) L.next = 2.5; }
    function* built(s) {
      for (let t = 0; t < 1.3;) { t += yield; s.up = lerp(s.h, 1, clamp(t / 1.3, 0, 1)); } s.done = true; s.open = false; snd('gate', .6); for (const f of crew.at(-1)) f.pose = null; L.threat = 0; L.hold = null; L.next = 0; now++; const last = now > 4;
      if (last) { yield* end(); return; } L.w = X[now] + 260; S[now].open = true; toast(['This part stands. The next gap is ahead.', 'Ця частина стоїть. Попереду наступний пролом.']); goal(['On to the next gap', 'До наступного пролому']);
      if (now === 1) yield* mock(); if (now === 3) yield* letter();
    }
    function* mock() {
      yield* say(['Tobiah, an enemy', 'Товійя, ворог'], ['If a fox climbed up on that wall, it would fall down!', 'Якщо на той мур вилізе лисиця, він завалиться!']); yield* say(null, ['Mocking comes first, then threats. The enemies plan to attack while the people are working.', 'Спершу насмішки, потім погрози. Вороги задумали напасти, поки люди працюють.']);
      yield* ask(null, ['What does Nehemiah do?', 'Що робить Неемія?'], [
        [['He prays and posts a guard.', 'Молиться й ставить сторожу.']],
        [['He prays and leaves the wall unguarded.', 'Молиться, а мур лишає без сторожі.'], ['He does pray. And then he does what he can.', 'Він справді молиться. А потім робить те, що може.']],
        [['He takes weapons and forgets to pray.', 'Береться за зброю і забуває про молитву.'], ['The first thing he does is pray.', 'Насамперед він молиться.']]]);
      yield* say(null, Q('So we prayed to our God and posted a guard against them day and night.', 'І ми молилися до нашого Бога, і поставили проти них сторожу вдень та вночі', 'Nehemiah 4:9', 'Неемії 4:3'), ['When you see riders on the hill, stop working and hold “Watch” until they leave.', 'Коли на пагорбі з’являться вершники, облиш роботу й тримай «Пильнуй», доки вони не підуть.']);
    }
    function* letter() {
      yield* say(['A messenger', 'Посланець'], ['Sanballat invites you to a meeting in the valley. Come down and let us talk.', 'Санваллат кличе тебе на зустріч у долині. Зійди, поговорімо.']);
      yield* ask(null, ['Nehemiah knows that they want to harm him. What does he answer?', 'Неемія знає, що йому хочуть зробити зло. Що він відповідає?'], [
        [Q('I am doing a great work and cannot come down.', 'Я роблю велику працю, і не можу прийти.', 'Nehemiah 6:3', 'Неемії 6:3')],
        [['“I’ll come. It would be rude to refuse.”', '«Прийду. Відмовити якось незручно».'], ['It is a trap (Nehemiah 6:2). Try again.', 'Це пастка (Неемії 6:2). Спробуй ще раз.']],
        [['“We’ll stop the work and finish it later.”', '«Зупинимо роботу, доробимо потім».'], ['That is just what his enemies want. Try again.', 'Саме цього й хочуть вороги. Спробуй ще раз.']]]);
      yield* say(null, ['They send the same message four times. Four times they get the same answer.', 'Чотири рази вони передають те саме. Чотири рази чують ту саму відповідь.']);
    }
    function* end() {
      goal(null); L.act = null; L.w = 3300; yield* wait(.5); snd('bell'); yield* say(null, Q('So the wall was completed in fifty-two days', 'І був закінчений мур двадцятого й п’ятого дня місяця елула, за п’ятдесят і два дні.', 'Nehemiah 6:15', 'Неемії 6:15'), ['Their enemies hear about it and lose heart. They see that God helped with this work.', 'Вороги чують про це й занепадають духом. Вони бачать, що в цій праці допоміг Бог.']); finish();
    }
    /* the watch: riders appear while people work; holding the button sends them away */
    L.next = 0; let held = 0;
    L.update = dt => {
      if (P.lock) return; const s = S[now]; if (!s || !s.open || L.night > 0) return;
      if (L.next > 0 && !L.hold) { L.next -= dt; if (L.next <= 0) { L.hold = ['Watch', 'Пильнуй']; L.holdSlow = true; L.threat = .02; held = 0; snd('hurt', .5, .6); goal(['The trumpet! Hold “Watch”', 'Сурма! Тримай «Пильнуй»']); L.meters = [{ t: ['Riders', 'Вершники'], v: () => L.threat }]; } }
      else if (L.hold) {
        if (P.hold) { held += dt; L.threat = Math.max(0, L.threat - dt * .5); } else L.threat = Math.min(1, L.threat + dt * .11);
        if (held > .4 && L.threat <= 0) { L.hold = null; L.meters = []; $('#meters').innerHTML = ''; metWas = ''; snd('pick'); toast(['They see that the wall is guarded, and turn back.', 'Вони бачать, що мур стережуть, і повертають назад.']); goal(['Go on building', 'Будуй далі']); }
        else if (L.threat >= 1) { L.threat = .55; if (s.n > 1) { s.n--; snd('fall', .6); } toast(['The builders are frightened and drop a stone. Hold “Watch”.', 'Будівничі лякаються, і камінь випадає в них із рук. Тримай «Пильнуй».']); }
      }
    };
  },
  *start() { yield* say(null, ['Night. Nehemiah goes out with a few men to look at the wall.', 'Ніч. Неемія з кількома людьми виходить оглянути мур.']); goal(['Look at the ruined wall', 'Оглянь зруйнований мур']); },
  poster(c) { this.sky(c, 300, 800, { night: 0 }); L = level({ w: 900, night: 0, land: [[0, 330], [900, 330]] }); Art.wall(c, { x: -10, y: 206, w: 300, h: 126, col: '#cbb58c' }); for (let q = 0; q < 280; q += 34) { c.fillStyle = '#b8a27a'; c.fillRect(q, 192, 21, 16); } Art.wall(c, { x: 290, y: 292, w: 230, h: 40, col: '#cbb58c' }); Art.wall(c, { x: 520, y: 220, w: 300, h: 112, col: '#cbb58c' }); cam.x = 0; Art.land(c, L, 0, 800, '#cdb67c', '#a58a5a', '#7d6644', Art.blades('#a7a262')); for (const [x, y, r] of [[560, 334, 26], [604, 334, 22], [582, 312, 20]]) Art.rock(c, x, y, r, '#a8987a'); c.save(); c.translate(370, 332); c.scale(2.6, 2.6); Art.person(c, 0, 0, { look: LOOK.nehemiah, face: 1, pose: 'carry' }, 0); Art.rock(c, 16, -24, 13, '#b9a987'); c.restore(); }
});
