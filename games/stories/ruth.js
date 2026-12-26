/* Ruth 2. The day passes as Ruth walks, never by the clock: nobody can be too late. */
GAMES.push({
  id: 'ruth', chapter: 'ruth-2', tune: 'fold', ref: ['Ruth 2', 'Рут 2'], title: ['Grain before evening', 'Колоски до вечора'],
  line: ['Gather what the harvesters leave behind in the field of Boaz.', 'Збирай колоски, які женці лишають на полі Боаза.'],
  intro: ['Ruth is a widow from Moab, a foreign country. She has come to Bethlehem with Naomi, her mother-in-law. They have nothing to live on. The barley harvest has just begun.', 'Рут — вдова з чужого краю, Моаву. Вона прийшла до Віфлеєма з Ноомі, своєю свекрухою. Їм немає з чого жити. Саме почалися жнива ячменю.'],
  note: ['the choices and most of the spoken words, which retell the chapter in simple language. Words from the Bible have a reference under them.', 'вибір відповідей і більшість реплік: вони переказують розділ простими словами. Під словами з Біблії стоїть посилання.'],
  verse: Q('May the LORD repay your work, and may you receive a rich reward from the LORD, the God of Israel, under whose wings you have taken refuge.', 'Нехай Господь заплатить за чин твій, і нехай буде нагорода твоя повна від Господа, Бога Ізраїлевого, що ти прийшла сховатися під крильми Його!', 'Ruth 2:12', 'Рут 2:12'),
  take: ['Ruth came to the field with empty hands and worked hard. Boaz saw to it that she gathered more than she could have found by herself, and she went home with about an ephah of barley. The Bible calls undeserved kindness grace. God showed it most clearly in Jesus, who died for sinners and rose again. Whoever turns from sin and trusts in Him is received by God, whatever nation they come from.', 'Рут прийшла на поле з порожніми руками й багато працювала. А Боаз подбав, щоб вона назбирала більше, ніж могла сама, і додому вона понесла близько ефи ячменю. Незаслужену доброту Біблія називає благодаттю. Найясніше Бог показав її в Ісусі, Який помер за грішників і воскрес. Кожного, хто відвертається від гріха й довіряється Йому, Бог приймає, хоч би з якого народу була ця людина.'],
  sky(c, cam, W, L) {
    const d = L.day || 0, e = clamp((d - .55) / .45, 0, 1); c.fillStyle = Art.grad(c, [[0, mix('#8cc7d6', '#4b4a7a', e)], [.55, mix('#e3eecb', '#e08a55', e)], [1, mix('#f4e3a6', '#f0b766', e)]]); c.fillRect(0, 0, W, H);
    Art.sun(c, lerp(W * .2, W * .8, d), 210 - Math.sin(Math.PI * clamp(d, .06, .97)) * 140, 24, mix('#fff3b8', '#ffcf7a', e), 'rgba(255,240,180,.3)');
    if (e < .8) { Art.cloud(c, W * .7 - cam * .03, 70, .9, 'rgba(255,255,255,.55)'); Art.cloud(c, W * .25 - cam * .02, 110, .6, 'rgba(255,255,255,.45)'); }
    Art.hills(c, cam, W, 3, 250, 40, 240, mix('#a9bd86', '#7a5a72', e), .08);
    if (L.place !== 'home') { c.save(); c.translate(W * .62 - cam * .1, 0); for (const [x, w, h] of [[0, 44, 30], [38, 34, 44], [70, 52, 26], [118, 38, 36]]) Art.house(c, x, 238, w, h, mix('#e6d6ac', '#a87a6a', e)); c.restore(); }
    Art.hills(c, cam, W, 8, 292, 22, 190, mix('#dcb558', '#b4763f', e), .22);
  },
  land(c, L, cam, W) { const e = clamp(((L.day || 0) - .6) / .4, 0, 1); Art.land(c, L, cam, W, mix('#c9a046', '#9a6b38', e), '#7a5a34', '#5d432a', L.place === 'home' ? null : (c, x, y, i) => { if (x > 330 && x < 3400 && i % 2) { c.strokeStyle = mix('#e2c069', '#bb8447', e); c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 1); c.lineTo(x + 1, y - 6 - hash(i) * 4); c.stroke(); } }); },
  build() {
    P.look = LOOK.ruth; L.w = 3900; L.land = [[0, 322], [420, 326], [1300, 318], [2300, 326], [3300, 320], [3900, 322]]; L.day = 0; L.grain = 0; L.noSafe = false;
    const NEED = 18, F = ['The foreman', 'Наглядач'], B = ['Boaz', 'Боаз'], R = ['Ruth', 'Рут']; L.need = NEED;
    L.meters = [{ t: ['Grain', 'Зерно'], v: () => L.grain / NEED }];
    /* Bethlehem behind her, then the standing barley at the far edge of the field */
    deco(40, c => { Art.house(c, -60, 6, 120, 92, '#dcc797', { door: 66, win: [[14, 74]] }); });
    for (const x of [330, 1960, 3420]) deco(x, c => Art.olive(c, 0, 4, 1));
    for (let x = 470; x < 3300; x += 74) deco(x, c => { for (let i = 0; i < 4; i++) Art.wheat(c, i * 17 - 26, 0, x + i * 13); }, false, 80);
    /* what lies on the ground: fallen stalks, and later the handfuls left on purpose */
    L.ears = [600, 700, 790, 905, 1010, 1110, 1220, 1330, 1620, 1730, 1840, 1940].map(x => ({ x, n: 1 }));
    L.sheaves = [660, 960, 1270, 1680, 2330, 2520, 2710, 2900, 3090].map(x => ({ x }));
    L.under = c => { for (const s of L.sheaves) sheaf(c, s.x, ground(s.x) + 2, 1.15); for (const e of L.ears) if (!e.got) { stalk(c, e.x, ground(e.x), e.n); if (Math.abs(e.x - P.x) < 34) { c.strokeStyle = '#fff6d8'; c.lineWidth = 2; c.beginPath(); c.ellipse(e.x, ground(e.x) - 3, 26, 9, 0, 0, 7); c.stroke(); } } };
    /* the armful she carries grows with the grain */
    L.over = c => { const k = L.grain / NEED; if (k > .05 && L.carry !== false) { c.save(); c.translate(P.x + P.face * 10, P.y - 34); c.rotate(P.face * .5); c.scale(.5 + k * .5, .5 + k * .5); sheaf(c, 0, 22, .8); c.restore(); } };
    L.actName = ['Gather', 'Зібрати'];
    const take = () => {
      if (L.thresh) return L.thresh();
      const e = L.ears.find(e => !e.got && Math.abs(e.x - P.x) < 34); if (e) { e.got = true; L.grain = Math.min(NEED, L.grain + e.n); snd('pick', .8, .9 + hash(e.x) * .3); puff(e.x, ground(e.x) - 8, '#ffe08a', 5); return; }
      if (L.sheaves.some(s => Math.abs(s.x - P.x) < 26)) toast(L.free ? ['The young men have already pulled stalks out for you. Gather what lies beside the sheaf.', 'Женці вже витягли для тебе колоски. Збери те, що лежить біля снопа.'] : ['The sheaves belong to the owner. Gather what has fallen on the ground.', 'Снопи належать господареві. Збирай те, що впало на землю.']);
    };
    const men = [[760, LOOK.man], [1060, LOOK.man2], [1390, LOOK.man]].map(([x, k]) => folk(x, k, { pose: 'reach', face: 1, item: (c, x, y) => { c.strokeStyle = '#dfe5e6'; c.lineWidth = 3; c.beginPath(); c.arc(x + 7, y - 2, 9, Math.PI * .9, Math.PI * 1.9); c.stroke(); } }));
    spot(505, ['Ask', 'Запитати'], function* () {
      yield* ask(F, ['This field belongs to Boaz. What do you want here?', 'Це поле Боаза. Чого ти тут хочеш?'], [
        [['“Please let me gather behind the harvesters.”', '«Дозволь мені збирати колоски за женцями».']],
        [['“Give me one of the sheaves.”', '«Дай мені один сніп».'], ['The sheaves belong to the owner. God’s law leaves the edges of the field and the fallen stalks for the poor and the foreigner (Leviticus 19:9–10).', 'Снопи належать господареві. Божий закон лишає бідним і чужинцям край поля й те, що впало (Левит 19:9–10).']],
        [['“Nothing. I am a foreigner, so I’ll go.”', '«Нічого. Я чужинка, тож піду».'], ['The law was written for foreigners too (Leviticus 19:10). Ask.', 'Цей закон дано і для чужинців (Левит 19:10). Запитай.']]]);
      yield* say(F, ['Go ahead. Walk behind them and pick up what they drop.', 'Іди. Збирай за ними все, що впаде.']); L.act = take; goal(['Gather the fallen stalks', 'Збирай колоски, що впали']);
    }, { up: 96 });
    folk(540, LOOK.man2, { face: -1 });
    zone(395, function* () { yield* say(null, Q('And she happened to come to the part of the field belonging to Boaz', 'А припадок навів її на ділянку поля Боаза', 'Ruth 2:3', 'Рут 2:3'), ['To Ruth it looked like chance. God was leading her.', 'Рут здавалося, що так просто вийшло. А її вів Бог.']); goal(['Ask the foreman', 'Запитай наглядача']); });
    zone(620, function* () { if (L.act) return; yield* say(F, ['Wait! Ask first.', 'Стривай! Спершу запитай.']); yield* walkTo(P, 510); L.zones.find(z => z.x === 620).hit = false; });
    const boaz = folk(1800, LOOK.boaz, { hide: true });
    zone(1440, function* () {
      boaz.hide = false; yield* walkTo(boaz, P.x + 95, 170); yield* say(null, ['Boaz, the owner, comes from Bethlehem. He greets the harvesters in the name of the LORD. Then he asks the foreman who this young woman is.', 'З Віфлеєма приходить господар, Боаз. Він вітає женців Господнім ім’ям, а тоді питає наглядача, хто ця молода жінка.']);
      yield* say(B, ['Stay in my field, close to my servant girls. I have told the young men not to touch you. When you are thirsty, drink from our jars.', 'Залишайся на моєму полі, біля моїх служниць. Хлопцям наказано тебе не чіпати. Захочеш пити — пий із наших глеків.']);
      yield* say(R, ['Why are you so kind to me? I am a foreigner.', 'Чому ти до мене такий добрий? Я ж чужинка.']);
      yield* say(B, Q('May the LORD repay your work, and may you receive a rich reward from the LORD, the God of Israel, under whose wings you have taken refuge.', 'Нехай Господь заплатить за чин твій, і нехай буде нагорода твоя повна від Господа, Бога Ізраїлевого, що ти прийшла сховатися під крильми Його!', 'Ruth 2:12', 'Рут 2:12'));
      yield* ask(null, ['Why does Boaz notice Ruth?', 'Чому Боаз звертає увагу на Рут?'], [
        [['He has heard what she did for Naomi, and that she has come to the God of Israel for shelter.', 'Він чув, що вона зробила для Ноомі, і знає, що вона прийшла під захист Бога Ізраїля.']],
        [['She has gathered more than anyone else.', 'Вона назбирала більше за всіх.'], ['Boaz says nothing about that. Read his words in Ruth 2:11–12.', 'Про це Боаз не каже. Прочитай його слова в Біблії (Рут 2:11–12).']],
        [['He owes her something.', 'Він їй щось винен.'], ['He doesn’t. Ruth herself is surprised by his kindness.', 'Ні. Рут сама дивується його доброті.']]]);
      goal(['Go on gathering. The jars are ahead', 'Збирай далі. Попереду глеки з водою']); const g = walkTo(boaz, 2230, 170); L.walkers = dt => { if (g.next(dt).done) L.walkers = null; };
    });
    deco(1545, c => { Art.jar(c, -14, 0, 1.05); Art.jar(c, 14, 0, .9, '#a8543a'); });
    spot(1545, ['Drink', 'Напитися'], function* () { snd('page'); yield* wait(.4); toast(['Cool water. Someone else drew it for you.', 'Холодна вода. Її набрав для тебе хтось інший.']); });
    deco(2130, c => { c.fillStyle = '#6b4a26'; for (const x of [-78, 78]) c.fillRect(x - 3, -92, 6, 94); c.fillStyle = '#b08a44'; c.beginPath(); c.moveTo(-96, -88); c.lineTo(0, -116); c.lineTo(96, -88); c.lineTo(96, -80); c.lineTo(-96, -80); c.fill(); c.fillStyle = '#8a5a34'; c.fillRect(-34, -20, 68, 6); c.fillRect(-28, -14, 5, 16); c.fillRect(23, -14, 5, 16); c.fillStyle = '#e9c98a'; for (const x of [-16, 2, 18]) { c.beginPath(); c.ellipse(x, -23, 8, 4, 0, 0, 7); c.fill(); } });
    folk(2080, LOOK.girl, { pose: 'sit', face: 1 }); folk(2190, LOOK.man, { pose: 'sit', face: -1 });
    spot(2130, ['Eat', 'Поїсти'], function* () { yield* say(B, ['Come here. Have some bread and dip it in the vinegar sauce.', 'Підійди сюди. Візьми хліба, вмочай його у винний оцет.']); L.saved = true; yield* say(null, ['Boaz gives her roasted grain. Ruth eats until she is full, and there is still some left. She keeps it for Naomi.', 'Боаз подає їй смаженого зерна. Рут їсть досхочу, і ще лишається. Решту вона приберігає для Ноомі.']); });
    zone(2235, function* () {
      if (!L.saved) { L.zones.find(z => z.x === 2235).hit = false; yield* say(B, ['Don’t go yet. Eat with us first.', 'Не поспішай. Спершу поїж із нами.']); yield* walkTo(P, 2140); return; }
      yield* say(B, ['Let her gather even among the sheaves. Pull some stalks out of the bundles and leave them for her. And don’t say a harsh word to her.', 'Нехай збирає і між снопами. Витягайте для неї колоски зі снопів і лишайте на землі. І жодного лихого слова.']);
      L.free = true; for (const s of L.sheaves) if (s.x > 2300) L.ears.push({ x: s.x + 44, n: 3 }); L.ears.push({ x: 2450, n: 2 }, { x: 2830, n: 2 }, { x: 3190, n: 3 }); goal(['Gather what they left for you', 'Збирай те, що лишили для тебе']);
    });
    folk(2420, LOOK.man2, { pose: 'reach', face: 1 }); folk(2800, LOOK.girl, { face: -1 }); folk(3010, LOOK.man, { pose: 'reach', face: 1 });
    deco(3530, c => { c.fillStyle = '#d8bf84'; c.beginPath(); c.ellipse(0, 3, 90, 9, 0, 0, 7); c.fill(); c.fillStyle = '#c4a463'; c.beginPath(); c.ellipse(0, 3, 62, 5, 0, 0, 7); c.fill(); });
    zone(3480, function* () {
      if (L.grain < NEED) { L.zones.find(z => z.x === 3480).hit = false; L.ears.forEach(e => { if (e.x > 2300 && e.got && !e.back) { e.got = false; e.back = true; e.n = 3; } }); yield* say(null, ['There is still light, and the young men have left more for you. Go back a little.', 'Ще видно, і женці лишили для тебе ще. Повернися трохи назад.']); yield* walkTo(P, 3330); return; }
      yield* walkTo(P, 3520); yield* say(null, ['Evening. Now the grain has to be beaten out of the stalks.', 'Вечір. Тепер треба вибити зерно з колосків.']); let n = 0; L.carry = false; goal(['Beat out the grain', 'Вимолоти зерно']); L.actName = ['Beat', 'Бити'];
      L.thresh = () => { if (P.lock) return; n++; snd('block', .7, .9 + n * .04); puff(P.x + 14 * P.face, P.y - 4, '#ffe08a', 12); if (n > 5) { L.act = null; run(home()); } };
    });
    L.update = dt => { L.day = Math.max(L.day, clamp((P.x - 300) / 3250, 0, 1)); if (L.walkers) L.walkers(dt); };
    function* home() {
      yield* say(null, ['It comes to about an ephah of barley: some 22 liters. That is a lot for one day.', 'Вийшло близько ефи ячменю, приблизно 22 літри. Для одного дня це дуже багато.']);
      const saved = L.saved; yield* place('home', () => {
        L.w = 900; L.day = 1; L.land = [[0, 322], [900, 322]]; deco(560, c => Art.house(c, -40, 6, 190, 120, '#c9a27a', { door: 60, win: [[22, 86], [128, 86]], glow: '#ffd98a' })); deco(150, c => Art.olive(c, 0, 4, 1.1)); deco(820, c => Art.cypress(c, 0, 4, 1.1, '#3f4f45'));
        L.over = c => { if (!L.given) { c.fillStyle = '#b89a66'; c.beginPath(); c.ellipse(P.x + P.face * 11, P.y - 28, 11, 14, 0, 0, 7); c.fill(); c.fillStyle = '#7a5a34'; c.fillRect(P.x + P.face * 11 - 6, P.y - 44, 12, 4); } else { c.fillStyle = '#b89a66'; c.beginPath(); c.ellipse(690, 306, 18, 17, 0, 0, 7); c.fill(); } };
        folk(640, LOOK.naomi, { face: -1 }); goal(['Take the grain to Naomi', 'Віднеси зерно Ноомі']);
        const N = ['Naomi', 'Ноомі'];
        zone(570, function* () {
          L.given = true; snd('pick'); if (saved) yield* say(null, ['Ruth puts down the grain, and then takes out the food she saved at midday.', 'Рут ставить зерно, а тоді дістає їжу, яку приберегла вдень.']);
          yield* ask(N, ['So much! Where did you gather today? Who noticed you?', 'Так багато! Де ти сьогодні збирала? Хто звернув на тебе увагу?'], [
            [['“The man’s name is Boaz.”', '«Того чоловіка звуть Боаз».']],
            [['“Nobody. I found it all myself.”', '«Ніхто. Усе це я знайшла сама».'], ['Ruth worked hard, but others left stalks for her on purpose. Try again.', 'Рут багато працювала, але колоски для неї лишали навмисне. Спробуй ще раз.']]]);
          yield* say(N, ['May the LORD bless him! He is a close relative of ours, one of those who may redeem us.', 'Нехай Господь благословить його! Він наш близький родич, один із тих, хто може нас викупити.']);
          yield* say(null, ['In Israel a close relative could buy back the land a family had lost. He was called a redeemer. How it ends is told in Ruth 3 and 4.', 'В Ізраїлі близький родич міг викупити землю, яку втратила родина. Його називали викупителем. Що було далі, читай у книзі Рут, розділи 3 і 4.']); finish();
        });
      }, 90);
    }
  },
  *start() { yield* say(['Ruth', 'Рут'], ['Mother, let me go to the fields. Perhaps someone will let me gather behind the harvesters.', 'Мамо, піду я в поле. Може, хтось дозволить мені збирати колоски за женцями.']); yield* say(['Naomi', 'Ноомі'], ['Go, my daughter.', 'Іди, доню.']); goal(['Go to the field', 'Іди в поле']); },
  poster(c) { const l = { day: .74 }; this.sky(c, 700, 800, l); L = level({ w: 900, day: .74, land: [[0, 322], [900, 326]] }); cam.x = 0; Art.land(c, L, 0, 800, '#c0923f', '#7a5a34', '#5d432a'); for (let i = 0; i < 46; i++) Art.wheat(c, 430 + i * 9, 326, i); sheaf(c, 110, 326, 2.3); sheaf(c, 200, 330, 1.9); c.save(); c.translate(330, 326); c.scale(2.7, 2.7); Art.person(c, 0, 0, { look: LOOK.ruth, face: 1, pose: 'carry' }, 0); sheaf(c, 15, -14, .62); c.restore(); }
});
