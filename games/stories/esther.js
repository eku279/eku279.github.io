/* Esther 4-8. The gallows and the fighting of chapter 9 are not shown; the chapter pages tell of them. */
GAMES.push({
  id: 'esther', chapter: 'esther-4', tune: 'fold', ref: ['Esther 4–8', 'Естер 4–8'], title: ['For such a time', 'На такий час'],
  line: ['A queen has to choose: keep silent or speak up for her people.', 'Цариця мусить вирішити: мовчати чи заступитися за свій народ.'],
  intro: ['Esther is a Jewish orphan who has become queen of Persia. Nobody in the palace knows who her people are. Haman, the king’s most powerful official, has sent out an order in the king’s name to destroy all the Jews.', 'Естер — юдейська сирота, яка стала царицею Персії. У палаці ніхто не знає, з якого вона народу. Гаман, наймогутніший урядник царя, від імені царя розіслав наказ знищити всіх юдеїв.'],
  note: ['the choices, the lamps, the shelves of scrolls, and most of the spoken words, which retell the book in simple language. Words from the Bible have a reference under them.', 'вибір відповідей, світильники, полиці із сувоями й більшість реплік: вони переказують книгу простими словами. Під словами з Біблії стоїть посилання.'],
  verse: Q('And who knows if perhaps you have come to the kingdom for such a time as this?', 'А хто знає, чи не на час, як оцей, досягла ти царства!', 'Esther 4:14', 'Естер 4:14'),
  take: ['The book of Esther never mentions God by name, yet His people are saved. God had promised a Savior from this people, and He keeps His promises. Esther risked her life. Jesus knew that He would die, and He gave His life for sinners and rose again. Whoever turns from sin and trusts in Him is saved.', 'У книзі Естер Бога жодного разу не названо, але Його народ урятовано. Саме з цього народу Бог обіцяв послати Спасителя, а Він дотримує обіцянок. Естер ризикувала життям. Ісус знав, що помре: Він віддав Своє життя за грішників і воскрес. Хто відвертається від гріха й довіряється Йому, той буде спасений.'],
  sky(c, cam, W, L) {
    const p = L.place || 'court', n = L.eve || 0;
    if (p === 'court') { heaven(c, cam, W, n); Art.hills(c, cam, W, 3, 250, 26, 240, mix('#9fb58a', '#22334a', n), .08); room2(c, cam, W, n); return; }
    if (p === 'ride') { heaven(c, cam, W, 0); Art.hills(c, cam, W, 5, 250, 40, 250, '#c3bd86', .08); Art.hills(c, cam, W, 2, 292, 26, 170, '#d3b775', .24); return; }
    room(c, cam, W, p === 'archive' ? '#3a2f45' : '#7d5a4a', p === 'archive' ? '#5a4a63' : '#d9b98a', p === 'archive' ? '#2f5f6a' : '#2f6f8a');
  },
  land(c, L, cam, W) { L.place === 'ride' ? Art.land(c, L, cam, W, '#cdb06a', '#a07f4e', '#7a5f3c', Art.blades('#a5a05a')) : Art.land(c, L, cam, W, L.place === 'archive' ? '#4d4058' : '#c9a57a', '#8f6a50', '#6b4b3a', null); },
  build() {
    P.look = LOOK.esther; L.place = 'court'; L.w = 1700; L.eve = 0; L.land = [[0, 322], [1700, 322]]; const E = ['Esther', 'Естер'], K = ['The king', 'Цар'], M = ['A messenger from Mordecai', 'Посланець Мордехая'];
    for (const x of [260, 900, 1500]) deco(x, c => Art.cypress(c, 0, 4, 1.15, mix('#4f7a48', '#1f3340', L.eve)));
    folk(460, LOOK.man, { face: -1 }); let lit = 0; const on = {};
    const lamps = [820, 1060, 1300].map((x, i) => { deco(x, c => lampStand(c, on[x])); return spot(x, ['Light it', 'Засвітити'], function* () { on[x] = 1; lit++; snd('pray', .6); P.pose = 'kneel'; const a = L.eve; for (let t = 0; t < 1.6;) { t += yield; L.eve = lerp(a, lit * .33, clamp(t / 1.6, 0, 1)); } yield* say(null, [['The first day. Esther and her maids fast, and so do all the Jews in the city.', 'Перший день. Естер зі служницями постить, а з ними всі юдеї в місті.'], ['The second day. Esther goes on fasting with her people.', 'Другий день. Естер далі постить разом зі своїм народом.'], ['The third day. It is time to go.', 'Третій день. Пора йти.']][i]); P.pose = null; if (lamps[i + 1]) { lamps[i + 1].on = true; return; } for (let t = 0; t < 2;) { t += yield; L.eve = lerp(.99, 0, clamp(t / 2, 0, 1)); } goal(['Go in to the king', 'Іди до царя']); }, { on: false, up: 112 }); });
    zone(400, function* () {
      yield* say(M, ['Mordecai, the cousin who brought you up, asks you to go to the king and beg for your people.', 'Мордехай, твій двоюрідний брат, який тебе виховав, просить: іди до царя й благай за свій народ.']);
      yield* say(E, ['Anyone who comes to the king without being called may be put to death. He hasn’t called me for thirty days.', 'Кожного, хто прийде до царя без виклику, можуть стратити. Мене не кликали вже тридцять днів.']);
      yield* say(M, ['Mordecai answers:', 'Мордехай відповідає:'], Q('For if you remain silent at this time, relief and deliverance for the Jews will arise from another place', 'Бо якщо справді будеш ти мовчати цього часу, то полегшення та врятування прийде для юдеїв з іншого місця', 'Esther 4:14', 'Естер 4:14'), Q('And who knows if perhaps you have come to the kingdom for such a time as this?', 'А хто знає, чи не на час, як оцей, досягла ти царства!', 'Esther 4:14', 'Естер 4:14'));
      yield* ask(null, ['What does Esther decide?', 'Що вирішує Естер?'], [
        [['“Fast for me for three days. Then I will go to the king.”', '«Постіть за мене три дні. А потім я піду до царя».']],
        [['“I am safe here. I’ll keep silent.”', '«Тут я в безпеці. Краще промовчу».'], ['Mordecai says that the palace won’t protect her either (Esther 4:13). Try again.', 'Мордехай каже, що й палац її не захистить (Естер 4:13). Спробуй ще раз.']],
        [['“I’ll run to him right now, alone.”', '«Побіжу до нього просто зараз, сама».'], ['She is brave, but first she asks everyone to fast with her. Try again.', 'Вона смілива, але спершу просить усіх постити разом із нею. Спробуй ще раз.']]]);
      lamps[0].on = true; goal(['Fast for three days: light the lamps', 'Три дні посту: засвіти світильники']);
    });
    zone(1560, function* () { if (lit < 3) { L.zones.find(z => z.x === 1560).hit = false; yield* say(E, ['Not yet. First the three days.', 'Ще рано. Спершу три дні.']); yield* walkTo(P, 1420); return; } yield* place('hall', hall, 90); goal(['Walk to the throne', 'Іди до трону']); });

    function hall() {
      L.w = 1500; L.speed = 105; L.land = [[0, 322], [1500, 322]]; L.rod = 0; for (const x of [330, 560, 790, 1020]) folk(x, LOOK.guard, { face: -1, item: (c, x, y) => { c.strokeStyle = '#6a3d22'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -92); c.stroke(); c.fillStyle = '#dfe5e6'; c.beginPath(); c.moveTo(x - 4, -90); c.lineTo(x, -106); c.lineTo(x + 4, -90); c.fill(); } });
      deco(1330, c => { c.fillStyle = '#8f3a2a'; c.fillRect(-64, -16, 150, 18); c.fillStyle = '#c9a24a'; c.beginPath(); c.roundRect(4, -110, 46, 96, 8); c.fill(); c.fillStyle = '#a8432a'; c.beginPath(); c.roundRect(10, -100, 34, 80, 6); c.fill(); });
      folk(1346, LOOK.king, { face: -1, fixed: true, y: 306, pose: 'sit' }); L.over = c => { c.strokeStyle = '#f4c443'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(1332, 280); c.lineTo(lerp(1326, 1276, L.rod), lerp(236, 276, L.rod)); c.stroke(); c.fillStyle = '#f4c443'; c.beginPath(); c.arc(lerp(1326, 1274, L.rod), lerp(236, 276, L.rod), 6, 0, 7); c.fill(); };
      zone(420, function* () { yield* say(null, ['Nobody called her. The guards look at one another. Only the king can save her now, by holding out his gold scepter.', 'Її ніхто не кликав. Вартові перезираються. Врятувати її може тільки цар, якщо простягне золоте берло.']); });
      zone(1180, function* () {
        goal(null); yield* wait(1.4); for (let t = 0; t < 1.2;) { t += yield; L.rod = clamp(t / 1.2, 0, 1); } snd('bell', .6);
        yield* say(null, Q('she found favor in his sight', 'знайшла вона ласку в очах його', 'Esther 5:2', 'Естер 5:2')); yield* say(K, Q('What is it, Queen Esther?', 'Що тобі, царице Естер?', 'Esther 5:3', 'Естер 5:3'), ['Ask for anything, up to half of my kingdom.', 'Проси що завгодно, аж до половини царства.']);
        yield* say(E, ['Come to a banquet today, you and Haman.', 'Прийди сьогодні на гостину, ти й Гаман.']); yield* say(null, ['At the banquet the king asks her again. She invites them both once more, for the next day. Then she will tell him.', 'На гостині цар питає її знову. Вона кличе обох іще раз, на завтра. Тоді вона й скаже.']);
        P.look = LOOK.man2; yield* place('archive', archive, 80); yield* say(null, ['That night the king can’t sleep. He has the book of records read to him. Now you are his servant.', 'Тієї ночі цареві не спиться. Він велить читати йому літопис. Тепер ти його слуга.']); goal(['Find the right scroll', 'Знайди потрібний сувій']);
      });
    }
    function archive() {
      L.w = 1000; L.land = [[0, 322], [1000, 322]]; for (const x of [260, 500, 740]) deco(x, c => { c.fillStyle = '#6b4a2e'; c.fillRect(-56, -120, 112, 122); for (let r = 0; r < 3; r++) { c.fillStyle = '#4a3320'; c.fillRect(-50, -114 + r * 39, 100, 32); for (let k = 0; k < 5; k++) { c.fillStyle = Art.dark('#e9d8ae', .8 + hash(x + r * 7 + k) * .3); c.beginPath(); c.arc(-39 + k * 19.5, -90 + r * 39, 8, 0, 7); c.fill(); c.fillStyle = '#8a6a3a'; c.beginPath(); c.arc(-39 + k * 19.5, -90 + r * 39, 2.6, 0, 7); c.fill(); } } });
      const read = [['The harvest in the hundred and twenty-seven provinces…', 'Урожай у ста двадцяти семи округах…'], ['Mordecai reported a plot by two guards and saved the king’s life.', 'Мордехай викрив змову двох вартових і врятував цареві життя.'], ['Gifts for the king’s officials…', 'Дарунки для царських урядників…']];
      [260, 500, 740].forEach((x, i) => spot(x, ['Read', 'Читати'], function* () {
        yield* say(null, read[i]); if (i !== 1) { toast(['The king is still awake. Try another shelf.', 'Цар і далі не спить. Спробуй іншу полицю.']); return; }
        for (const s of L.spots) s.on = false; goal(null); yield* say(K, ['How was Mordecai rewarded for this?', 'Як Мордехая за це вшанували?']); yield* say(['The servants', 'Слуги'], Q('Nothing has been done for him', 'Нічого йому не зроблено', 'Esther 6:3', 'Естер 6:3'));
        yield* say(null, ['In the morning Haman comes to ask for Mordecai’s death. Before he can ask for it, the king orders him to lead Mordecai through the city on the king’s horse, with honor.', 'Уранці Гаман приходить просити для Мордехая смерті. Та перш ніж він устигає про це сказати, цар велить йому з пошаною провести Мордехая містом на царському коні.']);
        P.look = LOOK.esther; yield* place('feast', feast, 120); goal(['Speak to the king', 'Поговори з царем']);
      }, { up: 146 }));
    }
    function feast() {
      L.w = 1000; L.land = [[0, 322], [1000, 322]]; deco(560, c => { c.fillStyle = '#6b4224'; c.fillRect(-130, -42, 260, 10); c.fillRect(-112, -34, 10, 36); c.fillRect(102, -34, 10, 36); c.fillStyle = '#e9c98a'; for (const x of [-80, -20, 60]) { c.beginPath(); c.ellipse(x, -46, 16, 6, 0, 0, 7); c.fill(); } c.fillStyle = '#c9a24a'; for (const x of [-50, 20, 96]) { c.fillRect(x - 5, -62, 10, 16); } }, true);
      folk(520, LOOK.king, { face: -1 }); const h = folk(650, LOOK.haman, { face: -1 });
      zone(330, function* () {
        yield* say(K, ['Now tell me, Esther. What is your request?', 'Тепер скажи, Естер. Яке твоє прохання?']);
        yield* ask(null, ['The moment has come. What does Esther say?', 'Настала та мить. Що каже Естер?'], [
          [Q('grant me my life as my petition, and the lives of my people as my request', 'нехай буде дане мені життя моє на жадання моє, а народ мій на прохання моє!', 'Esther 7:3', 'Естер 7:3')],
          [['“Nothing important. The food was good.”', '«Нічого важливого. Смачна вечеря».'], ['Her people have no one else in this room. Try again.', 'У цій кімнаті за її народ більше нема кому заступитися. Спробуй ще раз.']],
          [['“Save me. I’ll ask for nothing else.”', '«Врятуй мене. Більше нічого не прошу».'], ['She asks for her people too. Try again.', 'Вона просить і за свій народ. Спробуй ще раз.']]]);
        yield* say(K, ['Who dares to do this?', 'Хто посмів таке задумати?']); yield* say(E, Q('The adversary and enemy is this wicked man—Haman!', 'Ненависник та ворог це злий Гаман!', 'Esther 7:6', 'Естер 7:6')); h.face = 1; yield* walkTo(h, 960, 150); h.hide = true;
        yield* say(null, ['Haman is judged that same day. But his order has already gone out, and a king’s order can’t be taken back. So a new one is written: the Jews may defend themselves.', 'Гамана засуджують того самого дня. Але той наказ уже розіслано, а царського наказу скасувати не можна. Тож пишуть новий: юдеї можуть захищатися.']);
        P.look = LOOK.guard; yield* place('ride', ride, 90); yield* say(null, ['Riders on fast royal horses take the letters to every province. Now you are one of them.', 'Вершники на прудких царських конях везуть листи до всіх округ. Тепер ти один із них.']); goal(['Deliver the letters', 'Розвези листи']);
      });
    }
    function ride() {
      L.w = 3300; L.speed = 330; L.land = [[0, 322], [900, 312], [1700, 326], [2500, 312], [3300, 322]]; P.hide = true; let n = 0; const T4 = [700, 1350, 2050, 2750], got = {};
      L.over = c => { c.save(); c.translate(P.x, P.y); c.scale(.8, .8); Art.horse(c, 0, 0, P.walk * .8, '#7a4a28', P.face); c.restore(); Art.person(c, P.x - P.face * 4, P.y - 32, { look: LOOK.guard, face: P.face, pose: 'sit', noShade: true }, T); };
      for (const x of T4) { deco(x, c => { Art.house(c, -90, 6, 76, 60, '#e4cf9f', { door: 20 }); Art.house(c, 20, 6, 90, 78, '#d9bd8c', { door: 34, win: [[12, 62, 14, 18]] }); if (got[x]) { c.fillStyle = 'rgba(244,196,67,.25)'; c.beginPath(); c.arc(8, -50, 80, 0, 7); c.fill(); } }, false, 260); folk(x - 6, x % 100 ? LOOK.girl : LOOK.man, { face: -1 }); spot(x, ['Give', 'Віддати'], function* () { got[x] = 1; snd('pick'); puff(x, 280, '#ffe08a', 12); if (++n < 4) { toast(['Good news has arrived here.', 'Сюди дійшла добра новина.']); return; } goal(null); yield* say(null, Q('For the Jews it was a time of light and gladness, of joy and honor.', 'Юдеям було тоді світло, і радість, і веселість, і честь!', 'Esther 8:16', 'Естер 8:16')); P.hide = false; finish(); }, { r: 70 }); }
    }
  },
  *start() { goal(['Someone is waiting in the garden', 'У саду хтось чекає']); },
  poster(c) { room(c, 0, 800, '#7d5a4a', '#d9b98a', '#2f6f8a'); L = level({ w: 900, land: [[0, 326], [900, 326]] }); cam.x = 0; Art.land(c, L, 0, 800, '#c9a57a', '#8f6a50', '#6b4b3a', null); c.save(); c.translate(560, 326); c.scale(2.3, 2.3); c.fillStyle = '#c9a24a'; c.beginPath(); c.roundRect(-20, -84, 46, 84, 8); c.fill(); Art.person(c, 0, -8, { look: LOOK.king, face: -1, pose: 'sit' }, 0); c.strokeStyle = '#f4c443'; c.lineWidth = 4; c.beginPath(); c.moveTo(-14, -36); c.lineTo(-52, -40); c.stroke(); c.restore(); c.save(); c.translate(280, 326); c.scale(2.6, 2.6); Art.person(c, 0, 0, { look: LOOK.esther, face: 1 }, 0); c.restore(); }
});
function room2(c, cam, W, n) { const k = mix('#d9b98a', '#3a4560', n); c.fillStyle = k; c.fillRect(0, 210, W, 120); c.fillStyle = mix('#2f6f8a', '#1f3f55', n); c.fillRect(0, 210, W, 14); for (let i = Math.floor(cam * .4 / 120) - 1; i * 120 - cam * .4 < W + 120; i++) { const x = i * 120 - cam * .4 + 30; c.fillStyle = Art.dark(k.length === 7 ? k : '#d9b98a', .72); c.beginPath(); c.roundRect(x, 244, 54, 90, [27, 27, 0, 0]); c.fill(); } }
