/* Lesson 1. The Idol Keeper: Acts 17:16-34. The idols are made-up shapes, not real gods. God is never drawn. */
GAMES.push({
  id: 'idols', tune: 'body', lesson: 1, pass: 'Acts 17:16-34', ref: ['Acts 17:16–34', 'Дії 17:16–34'], title: ['The Idol Keeper', 'Доглядач ідолів'],
  line: ['Keep four idols on their feet. Then hear about a God who needs nothing.', 'Не дай упасти чотирьом ідолам. А тоді почуй про Бога, Якому нічого не потрібно.'],
  intro: ['You look after idols in Athens, a city full of them. They can’t stand, eat or shoo a bird without you. Run to each one before it falls.', 'Ти доглядаєш ідолів в Афінах, а їх там повно. Без тебе вони не можуть ні встояти, ні поїсти, ні прогнати птаха. Підбігай до кожного, поки він не впав.'],
  note: ['you, your job, the four idols and the walk up the hill. Paul’s speech, the altar “to an unknown god” and the answers of the crowd are in Acts 17.', 'тебе, твою роботу, чотирьох ідолів і шлях на пагорб. Промова Павла, жертовник «незнаному Богові» і відповіді натовпу є в Діях 17.'],
  verse: { q: ['nor is He served by human hands, as though He needed anything, since He Himself gives to all people life and breath and all things', 'і Він не вимагає служіння рук людських, ніби в чомусь Він мав би потребу, бо Сам дає всім і життя, і дихання, і все'], r: ['Acts 17:25', 'Дії 17:25'] },
  take: ['Today an idol can be work, money or what people think of you: anything you trust or love more than God. It always needs more from you. What are you tired of holding up? Turn from it to the living God, who gives you every breath.', 'Сьогодні ідолом може бути робота, гроші чи думка людей: усе, чому ти довіряєш або що любиш більше за Бога. Ідолові завжди мало. Що тобі вже несила тримати? Відвернися від цього до живого Бога, Який дає тобі кожен подих.'],
  sky(c, cam, W) {
    c.fillStyle = Art.grad(c, [[0, '#3f8fb0'], [.6, '#bfe0dc'], [.9, '#fdf0cf']]); c.fillRect(0, 0, W, H); Art.sun(c, W * .76, 58, 22, '#fffbe6', '#fffbe655');
    Art.each(cam, W, .04, 280, (x, i) => Art.cloud(c, x, 70 + hash(i) * 50, .7 + hash(i + 2) * .6, '#ffffffc8'));
    Art.hills(c, cam, W, 4, 268, 40, 230, '#9dbba8', .1);
    const m = W * .62 - cam * .13; c.fillStyle = '#c9bd9a'; c.beginPath(); c.moveTo(m - 150, 300); c.lineTo(m - 92, 214); c.lineTo(m + 96, 208); c.lineTo(m + 160, 300); c.fill();
    c.fillStyle = '#efe3c4'; c.fillRect(m - 62, 206, 130, 6); for (let i = 0; i < 8; i++) c.fillRect(m - 58 + i * 16.6, 172, 7, 36); c.fillRect(m - 66, 164, 138, 9); c.beginPath(); c.moveTo(m - 68, 165); c.lineTo(m + 3, 144); c.lineTo(m + 74, 165); c.fill();
    Art.hills(c, cam, W, 8, 306, 16, 170, '#b5b07a', .26);
  },
  land(c, L, cam, W) { Art.land(c, L, cam, W, '#dccfa6', '#b79a6c', '#8f7248', (c, x, y, i) => { if (x > 1180 && hash(i) < .55) Art.blades('#8f9a56')(c, x, y, i + 1); }); },
  /* one idol: shape 0 to 3, standing on y = 0 */
  idol(c, kind) {
    const g = ['#d2a63c', '#b9bfc2', '#b8623a', '#cfc3a4'][kind], d = Art.dark(g, .76); c.fillStyle = g;
    if (kind === 0) { c.beginPath(); c.roundRect(-15, -44, 30, 44, 8); c.fill(); c.beginPath(); c.ellipse(0, -52, 15, 13, 0, 0, 7); c.fill(); c.strokeStyle = g; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-11, -58); c.quadraticCurveTo(-24, -64, -19, -77); c.moveTo(11, -58); c.quadraticCurveTo(24, -64, 19, -77); c.stroke(); c.fillStyle = d; c.beginPath(); c.ellipse(0, -46, 8, 5, 0, 0, 7); c.fill(); c.fillRect(-15, -22, 30, 4); }
    if (kind === 1) { c.beginPath(); c.moveTo(-18, 0); c.quadraticCurveTo(-24, -50, -13, -68); c.lineTo(-8, -60); c.lineTo(8, -60); c.lineTo(13, -68); c.quadraticCurveTo(24, -50, 18, 0); c.fill(); c.fillStyle = d; for (const x of [-7, 7]) { c.beginPath(); c.arc(x, -48, 6.4, 0, 7); c.fill(); } for (let r = 0; r < 3; r++) for (let k = -1; k < 2; k++) { c.beginPath(); c.arc(k * 9, -27 + r * 9, 3.4, 0, Math.PI); c.fill(); } }
    if (kind === 2) { c.beginPath(); c.moveTo(-10, 0); c.quadraticCurveTo(-26, -34, 0, -62); c.quadraticCurveTo(26, -34, 10, 0); c.fill(); c.beginPath(); c.moveTo(0, -58); c.lineTo(-16, -76); c.lineTo(16, -76); c.fill(); c.fillStyle = d; c.fillRect(-15, -38, 30, 3.4); c.fillRect(-14, -27, 28, 3.4); c.beginPath(); c.arc(-6, -14, 3, 0, 7); c.arc(6, -14, 3, 0, 7); c.fill(); }
    if (kind === 3) { c.beginPath(); c.roundRect(-13, -52, 26, 52, 3); c.fill(); c.fillRect(-19, -60, 38, 9); c.beginPath(); c.arc(0, -62, 11, Math.PI, 0); c.fill(); c.fillStyle = d; c.fillRect(-7, -42, 4, 6); c.fillRect(4, -42, 4, 6); c.fillRect(-6, -29, 13, 3.4); c.fillRect(-13, -14, 26, 3); }
    if (kind !== 0) return; c.fillStyle = '#5a4218'; c.beginPath(); c.arc(-6, -56, 2, 0, 7); c.arc(6, -56, 2, 0, 7); c.fill();
  },
  build() {
    const me = this, XS = [200, 305, 410, 515];
    L.w = 3300; P.x = 252; L.speed = 215; P.look = { skin: '#c08a5e', hair: '#2f2017', robe: '#3f7f8f', trim: '#f0dfb0' };
    L.land = [[0, 324], [1250, 324], [1480, 296], [1760, 258], [2060, 258], [2300, 232], [2520, 214], [3300, 214]];
    L.served = L.falls = L.clock = 0; L.shift = false; L.room = true; L.camAt = 357;
    const NEED = { tilt: [['Prop up', 'Підперти'], 1], dust: [['Wipe', 'Витерти'], 1.15], bird: [['Shoo', 'Прогнати'], 1], food: [['Feed', 'Дати їсти'], 1.15], down: [['Lift', 'Підняти'], 99] };
    /* the hall */
    deco(60, c => { c.fillStyle = '#e9dcb8'; c.fillRect(-60, -206, 660, 26); c.fillStyle = '#d3c294'; c.fillRect(-60, -184, 660, 6); c.fillStyle = '#ead9ac66'; c.fillRect(-60, -178, 660, 184); for (let i = 0; i < 6; i++) { const x = 28 + i * 105; c.fillStyle = '#efe4c6'; c.fillRect(x, -178, 22, 184); c.fillStyle = '#d6c79e'; c.fillRect(x + 15, -178, 7, 184); c.fillStyle = '#e2d2a6'; c.fillRect(x - 5, -180, 32, 9); c.fillRect(x - 5, -6, 32, 10); } }, false, 800);
    const ids = XS.map((x, i) => { const d = { x, i, need: null, lean: 0 }; d.spot = spot(x, NEED.tilt[0], () => me.serve(d), { once: false, r: 52, mark: false, on: false }); return d; });
    L.ids = ids; const give = (d, k) => { const t = NEED[k][1] * (L.clock < 12 ? 6.4 : L.clock < 25 ? 4.4 : 2.1); d.need = { k, t, max: t }; d.spot.label = NEED[k][0]; d.spot.on = true; };
    L.give = give; L.count = () => goal([`Idols served: ${L.served}`, `Допомога ідолам: ${L.served}`]);
    let cd = 0, step = 0;
    L.update = dt => {
      if (L.room) P.x = clamp(P.x, 140, 575);
      for (const d of ids) { const to = !d.need ? 0 : d.need.k === 'tilt' ? (1 - d.need.t / d.need.max) * .5 : d.need.k === 'down' ? 1.5 : 0; d.lean = lerp(d.lean, to, 1 - Math.pow(d.need && d.need.k === 'down' ? .0005 : .004, dt)); }
      if (!L.shift || P.lock) return;
      L.clock += dt; cd -= dt;
      if (cd <= 0) { const free = ids.filter(d => !d.need); if (free.length) { const k = ['tilt', 'dust', 'bird', 'food'], n = step++; give(free[Math.floor(hash(n * 3.1 + 2) * free.length)], n < 4 ? k[n] : k[Math.floor(hash(n * 7.7) * 4)]); } cd = L.clock < 12 ? 2.7 : L.clock < 25 ? 1.4 : .3; }
      for (const d of ids) if (d.need && d.need.k !== 'down' && (d.need.t -= dt) <= 0) { give(d, 'down'); L.falls++; snd('hit', .8); puff(d.x, 270, '#e9dcb8', 12); if (L.falls === 1) toast(['It fell. Your god needs you to pick it up.', 'Упав. Твого бога треба підняти.']); }
      if (L.clock > 39 || ids.every(d => d.need && d.need.k === 'down')) { L.shift = false; run(me.evening()); }
    };
    /* the altar, then the hill */
    deco(800, c => { Art.wall(c, { x: -38, y: -62, w: 76, h: 66, col: '#cfc3a4' }); c.fillStyle = '#e2d6b6'; c.fillRect(-44, -70, 88, 11); c.fillStyle = '#5b4a2e'; c.textAlign = 'center'; c.font = '600 11px Geologica, sans-serif'; c.fillText(tr(['TO AN', 'НЕЗНАНОМУ']), 0, -38); c.fillText(tr(['UNKNOWN GOD', 'БОГОВІ']), 0, -23); });
    spot(800, ['Read', 'Читати'], function* () { yield* say(null, ['An altar with nothing on it but words: “To an unknown god.” Athens has so many idols that people were afraid they had missed one.', 'Жертовник, а на ньому тільки напис: «Незнаному Богові». В Афінах стільки ідолів, що люди боялися когось пропустити.'], ['At least this one doesn’t need dusting. People are going up the hill to hear a man called Paul. Go too.', 'Принаймні тут не треба витирати пилу. Люди йдуть на пагорб послухати чоловіка на ім’я Павло. Іди й ти.']); goal(['Go up the hill', 'Іди на пагорб']); }, { up: 100 });
    for (const [x, s] of [[980, 1.1], [1330, .9], [1560, 1.2], [2180, .8], [2420, 1]]) deco(x, c => (x === 1330 || x === 2420 ? Art.cypress(c, 0, 4, s, '#5b7d57') : Art.olive(c, 0, 4, s)));
    L.gifts = 0; const gift = (x, label, lines, o) => spot(x, label, function* () { L.gifts++; snd('pick', .8); yield* say(null, ...lines); }, o);
    deco(1130, c => { Art.rock(c, 0, 4, 34, '#a59b84'); c.strokeStyle = '#7fc1d6'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(12, -18); c.quadraticCurveTo(26, -14, 28, 0); c.stroke(); c.fillStyle = '#7fc1d6'; c.beginPath(); c.ellipse(34, 2, 20, 4, 0, 0, 7); c.fill(); });
    gift(1160, ['Drink', 'Напитися'], [['Cold water out of the rock. You didn’t carry it here.', 'Холодна вода просто зі скелі. Її сюди ніхто не носив.']]);
    deco(1700, c => { Art.tree(c, 0, 4, 1.25, '#6d9150'); c.fillStyle = '#6a3d6a'; for (const [x, y] of [[-20, -84], [4, -76], [22, -96], [-4, -112]]) { c.beginPath(); c.arc(x, y, 4.6, 0, 7); c.fill(); } });
    gift(1700, ['Eat a fig', 'З’їсти інжир'], [['Ripe and sweet. All day you brought food to idols that can’t eat, and here is food for you.', 'Стиглий і солодкий. Увесь день ти носиш їжу ідолам, які не їдять, а тут їжа для тебе.']], { up: 130 });
    deco(2000, c => { c.fillStyle = '#b9ab8a'; c.beginPath(); c.roundRect(-34, -20, 68, 9, 3); c.fill(); c.fillRect(-26, -12, 8, 14); c.fillRect(18, -12, 8, 14); });
    gift(2000, ['Rest', 'Сісти'], [['You sit down and breathe out. Nobody had to remind your lungs all day long.', 'Ти сідаєш і видихаєш. Увесь день легені працюють самі, без нагадувань.']]);
    const robe = ['#8a5a7a', '#5f7a48', '#c98a3a', '#5f86a0', '#a8432a'];
    [2600, 2645, 2690, 2905, 2950].forEach((x, i) => folk(x, { skin: ['#c98d5a', '#e0b088', '#a8714a'][i % 3], hair: ['#3a2618', '#d9d2c2', '#2a1a12'][i % 3], robe: robe[i], beard: i % 2 === 1, scarf: i === 2 ? '#f1e2bd' : null }, { face: x < 2800 ? 1 : -1 }));
    folk(2800, { skin: '#c08a5e', hair: '#6d5a48', beard: true, robe: '#e7dcc0', trim: '#7a5a3a' }, { face: -1, pose: 'reach' }); deco(2800, c => Art.rock(c, 0, 5, 34, '#a59b84'));
    zone(2560, function* () { yield* walkTo(P, 2725, 130); P.face = 1; yield* me.speech(); });
    /* the idols stand in front of the hall, behind the player; the signs above them say what they need */
    L.behind = (c, T) => { for (const d of L.ids) { c.save(); c.translate(d.x, 324); c.fillStyle = '#efe4c6'; c.fillRect(-25, -34, 50, 38); c.fillStyle = '#d6c79e'; c.fillRect(13, -34, 12, 38); c.fillStyle = '#e2d2a6'; c.fillRect(-29, -39, 58, 8); const s = d.i % 2 ? 1 : -1, fell = d.need && d.need.k === 'down'; c.translate(fell ? s * 30 : 0, fell ? -lerp(39, 8, clamp(d.lean / 1.4, 0, 1)) : -39); c.translate(s * 14, 0); c.rotate(d.lean * s); c.translate(-s * 14, 0); me.idol(c, d.i);
        if (d.need && d.need.k === 'dust') { c.fillStyle = '#8a7a58cc'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc((hash(i + d.i) - .5) * 30, -8 - hash(i * 3) * 50, 3 + hash(i * 5) * 3, 0, 7); c.fill(); } }
        if (d.need && d.need.k === 'bird') { c.fillStyle = '#4a5a66'; c.beginPath(); c.ellipse(0, -84, 11, 7, -.2, 0, 7); c.fill(); c.beginPath(); c.arc(9, -91, 5, 0, 7); c.fill(); c.fillStyle = '#d98a2a'; c.beginPath(); c.moveTo(13, -92); c.lineTo(20, -90); c.lineTo(13, -88); c.fill(); } c.restore(); } };
    L.over = (c, T) => {
      if (L.bird && L.bird.t < 1.4) { const q = L.bird; q.t += 1 / 60; const x = q.x + q.t * 120, y = q.y - q.t * 130, w = Math.sin(q.t * 22) * 8; c.strokeStyle = '#4a5a66'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 12, y - w); c.lineTo(x, y); c.lineTo(x + 12, y - w); c.stroke(); }
      for (const d of L.ids) if (d.need) { const y = 172, k = d.need.k, hot = d.need.t < d.need.max * .35; c.fillStyle = '#13281b'; c.beginPath(); c.arc(d.x, y, 21, 0, 7); c.fill(); c.fillStyle = '#fffdf2'; c.beginPath(); c.arc(d.x, y, 16.5, 0, 7); c.fill(); if (k !== 'down') { c.strokeStyle = hot ? '#e0512f' : '#f4c443'; c.lineWidth = 4.4; c.beginPath(); c.arc(d.x, y, 18.7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(d.need.t / d.need.max, 0, 1)); c.stroke(); }
        c.save(); c.translate(d.x, y); c.strokeStyle = c.fillStyle = '#13281b'; c.lineWidth = 2.8; c.lineCap = 'round'; c.beginPath();
        if (k === 'tilt') { c.moveTo(-6, 8); c.lineTo(5, -7); c.moveTo(-9, 8); c.lineTo(8, 8); c.stroke(); } else if (k === 'dust') { for (const [a, b] of [[-6, -3], [1, -6], [6, 1], [-2, 4], [4, 7], [-7, 5]]) { c.moveTo(a + 2, b); c.arc(a, b, 2, 0, 7); } c.fill(); } else if (k === 'bird') { c.moveTo(-9, -3); c.quadraticCurveTo(-4, -8, 0, 0); c.quadraticCurveTo(4, -8, 9, -3); c.stroke(); } else if (k === 'food') { c.arc(0, 0, 9, 0, Math.PI); c.fill(); c.beginPath(); c.arc(-3, -3, 3, 0, 7); c.arc(4, -3, 3, 0, 7); c.fill(); } else { c.moveTo(0, 8); c.lineTo(0, -7); c.moveTo(-6, -1); c.lineTo(0, -8); c.lineTo(6, -1); c.stroke(); } c.restore(); }
    };
  },
  raz(n) { const a = n % 10, b = n % 100; return `${n} ${a > 1 && a < 5 && (b < 12 || b > 14) ? 'рази' : a === 1 && b !== 11 ? 'раз' : 'разів'}`; },
  *start() { yield* say(null, { q: ['his spirit was being provoked within him as he was observing the city full of idols', 'у ньому кипів його дух, як бачив це місто, повне ідолів'], r: ['Acts 17:16', 'Дії 17:16'] }, ['That was the apostle Paul, one of the first to tell the world about Jesus. You haven’t met him yet. You have work to do: watch the signs above the idols and run to the one that needs you.', 'Це сказано про апостола Павла, одного з перших, хто розповідав світові про Ісуса. Ви ще не знайомі. А в тебе робота: стеж за знаками над ідолами й біжи до того, який тебе потребує.']); L.shift = true; L.count(); },
  *serve(d) {
    if (!d.need) return; const k = d.need.k; P.face = P.x > d.x ? -1 : 1; if (k === 'down') { P.pose = 'reach'; snd('gate', .5); yield* wait(.75); P.pose = null; } else if (k === 'bird') L.bird = { x: d.x, y: 200, t: 0 };
    snd(k === 'food' ? 'pick' : 'block', .5, 1.2); puff(d.x, 250, k === 'dust' ? '#cdbb8a' : '#f4c443', 7); d.need = null; d.spot.on = false; L.served++; L.count();
  },
  *evening() {
    P.pose = 'kneel'; snd('fall', .6); yield* wait(.8);
    yield* say(['The owner', 'Господар'], ['Is that all you can do? Pick them up. Tomorrow is a feast day, and they’ll need twice as much.', 'І це все, що ти можеш? Піднімай їх. Завтра свято, їм треба буде вдвічі більше.']);
    const br = Math.max(5, Math.round(L.clock * 16 / 60)); L.breaths = br;
    yield* say(null, [`You served the idols ${L.served} times, and ${L.falls ? 'they still fell' : 'they still want more'}. Not one of them has done anything for you.`, `Ідолам знадобилася твоя допомога: ${this.raz(L.served)}. А вони ${L.falls ? 'все одно падають' : 'хочуть ще'}. Для тебе жоден із них нічого не зробив.`]);
    for (const d of L.ids) { d.need = null; d.spot.on = false; } P.pose = null; L.room = false; L.camAt = null; L.speed = 170; goal(['Leave the hall and walk to the right', 'Вийди із зали й іди праворуч']);
  },
  *speech() {
    const a = (n, en, uk) => ({ q: [en, uk], r: ['Acts 17:' + n, 'Дії 17:' + n] }), paul = ['Paul', 'Павло']; goal(['Listen to Paul', 'Слухай Павла']);
    yield* say(paul, a(23, 'Therefore what you worship in ignorance, this I proclaim to you.', 'Ось Того, Кого навмання ви шануєте, Того я проповідую вам.'), a(24, 'The God who made the world and all things in it, since He is Lord of heaven and earth, does not dwell in temples made with hands', 'Бог, що створив світ і все, що в ньому, бувши Господом неба й землі, проживає не в храмах, рукою збудованих'), G.verse);
    yield* ask(null, [`You served your idols ${L.served} times today. How often does this God need you to hold Him up?`, `Сьогодні ідолам знадобилася твоя допомога: ${this.raz(L.served)}. А чи часто треба підтримувати цього Бога?`], [
      [['Never. He holds me up.', 'Ніколи. Це Він тримає мене.'], [`Right. During your work in the hall you took about ${L.breaths} breaths. ${L.gifts ? 'Then you found good things along the way. ' : ''}All of it came from Him.`, `Так. Поки тривала робота в залі, твої легені вдихнули приблизно ${this.raz(L.breaths)}. ${L.gifts ? 'А потім дорогою на тебе чекали добрі дари. ' : ''}Усе це від Нього.`]],
      [['Only on feast days', 'Лише у свята'], ['An idol gets hungry on schedule. The God who made the world is never in need. Listen again.', 'Це ідолам носять їжу за розкладом. А Бог, Який створив світ, не має потреб. Послухай ще раз.']],
      [['When people stop believing in Him', 'Коли люди перестають у Нього вірити'], ['He was God before there were any people. He doesn’t live on our faith. We live because of Him.', 'Він був Богом ще до появи людей. Він не живе нашою вірою. Це ми живемо завдяки Йому.']]], 0);
    yield* say(paul, a(27, 'He is not far from each one of us', 'Він недалеко від кожного з нас'), a(30, 'God is now declaring to men that all people everywhere should repent', 'ось тепер усім людям наказує, щоб скрізь каялися'));
    yield* ask(null, ['To repent is to turn from sin to God. What does that mean for your four idols?', 'Покаятися означає відвернутися від гріха до Бога. Що це означає для твоїх чотирьох ідолів?'], [
      [['Leave them and turn to the living God', 'Лишити їх і навернутися до живого Бога'], ['Yes. And Paul says why it can’t wait.', 'Так. І Павло каже, чому це не можна відкладати.']],
      [['Add a fifth statue, for Him', 'Додати п’яту статую, для Нього'], ['Then He would be one more thing for you to carry. He won’t stand in a row with idols.', 'Тоді це був би ще один вантаж на тобі. Він не стане в один ряд з ідолами.']],
      [['Look after them better', 'Краще їх доглядати'], ['You’ve tried that all day. Try another answer.', 'На це й пішов цілий день. Обери іншу відповідь.']]], 0);
    yield* say(paul, a(31, 'He has fixed a day in which He will judge the world in righteousness through a Man whom He has appointed, having furnished proof to all men by raising Him from the dead.', 'Він визначив день, коли хоче судити поправді ввесь світ через Мужа, що Його наперед Він поставив, і Він подав доказа всім, із мертвих Його воскресивши.'));
    yield* say(null, ['That Man is Jesus. He is the Judge, and He is also the Savior: everyone who believes in Him receives forgiveness (Acts 10:42–43).', 'Цей Муж — Ісус. Він Суддя, і Він же Спаситель: кожен, хто вірить у Нього, отримує прощення (Дії 10:42–43).'], a(32, 'some began to sneer, but others said, “We shall hear you again concerning this.”', 'одні насміхатися стали, а інші казали: Про це будемо слухати тебе іншим разом'), a(34, 'But some men joined him and believed', 'А деякі мужі пристали до нього й увірували'));
    finish();
  },
  poster(c) { this.sky(c, 60, 800, {}); L = level({ w: 900, land: [[0, 336], [900, 336]] }); Art.land(c, L, 0, 800, '#dccfa6', '#b79a6c', '#8f7248'); [[150, 0, 0], [300, 1, .3], [560, 2, -.22], [690, 3, 0]].forEach(([x, k, r]) => { c.fillStyle = '#efe4c6'; c.fillRect(x - 40, 284, 80, 56); c.fillStyle = '#d3c294'; c.fillRect(x - 46, 278, 92, 10); c.save(); c.translate(x + r * 60, 280 - Math.abs(r) * 20); c.rotate(r); c.scale(1.7, 1.7); this.idol(c, k); c.restore(); }); c.save(); c.translate(425, 338); c.scale(2.1, 2.1); Art.person(c, 0, 0, { face: -1, walk: 1.1, pose: 'reach', look: { skin: '#c08a5e', hair: '#2f2017', robe: '#3f7f8f', trim: '#f0dfb0' } }, 0); c.restore(); }
});
