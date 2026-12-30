/* Every word of the game, English first, Ukrainian second. Lines marked “…” in English are Bunyan's own words (The Holy War, 1682). */
const UI = {
  title: ['The Holy War', 'Духовна війна'],
  sub: ['The town of Mansoul has five gates. None of them can be forced from outside.', 'У місті Мансоул п’ять брам. Жодної з них не взяти силою ззовні.'],
  after: ['After John Bunyan’s book of 1682', 'За книжкою Джона Буньяна 1682 року'],
  start: ['Begin', 'Почати'], cont: ['Continue', 'Продовжити'], again: ['Play from the start', 'Грати спочатку'], battles: ['Battles', 'Битви'], verses: ['Verses', 'Вірші'], back: ['Back', 'Назад'],
  easyOn: ['Difficulty: gentle', 'Складність: легша'], easyOff: ['Difficulty: normal', 'Складність: звичайна'], soundOn: ['Sound: on', 'Звук: увімкнено'], soundOff: ['Sound: off', 'Звук: вимкнено'], other: ['Українською', 'In English'],
  next: ['Next', 'Далі'], skip: ['Skip', 'Пропустити'], fight: ['To the wall', 'На мур'], pause: ['Pause', 'Пауза'], paused: ['The battle waits', 'Битва чекає'], resume: ['Go on', 'Далі'], retry: ['Try again', 'Спробувати ще раз'], quit: ['Leave the battle', 'Вийти з битви'], gentle: ['Try the gentle setting', 'Спробувати легший рівень'],
  bread: ['Bread', 'Хліб'], pet: ['Petition', 'Прохання'], petWait: ['No answer yet', 'Відповіді ще немає'], up: ['Strengthen', 'Посилити'], full: ['At full strength', 'На повну силу'], recall: ['Recall', 'Відкликати'], close: ['Close', 'Закрити'],
  lost: ['has fallen', 'впала'], lostCastle: ['The castle has fallen', 'Замок упав'], lostCamp: ['The camp is broken', 'Табір розбито'], lostT: ['Bunyan’s town had to learn to watch, too. Set your captains again.', 'Буньянове місто теж мусило навчитися пильнувати. Розстав капітанів знову.'],
  won: ['The wall holds', 'Мур вистояв'], wonCamp: ['The camp holds', 'Табір вистояв'], wonDawn: ['The third day', 'Третій день'], wave: ['Attack', 'Наступ'], of: ['of', 'з'], sunrise: ['Until sunrise', 'До світанку'], taken: ['Taken alive', 'Узято живим'], takenS: ['Taken', 'Узято'],
  noBread: ['Not enough bread yet', 'Поки що мало хліба'], here: ['Choose a square on the road', 'Вибери місце на дорозі'], wait: ['They are still gathering', 'Вони ще збираються'], one: ['There is only one Captain Resistance', 'Капітан Опір лише один'], loyal: ['is loyal. Let him go!', '— вірний. Відпусти!'], caught: ['was really', '— це насправді'], opened: ['{a} unbarred {g}', '{g}: засув відімкнуто. Це {a}.'], petUsed: ['The petition goes up. The enemy is thrown back.', 'Прохання надіслано. Ворога відкинуто.'], brought: ['brought bread', 'приніс хліба'],
  end: ['Hold fast', 'Тримайтеся'], endT: ['Mansoul’s story is the story of a human soul: lost by its own choice, won back by Jesus Christ, and still learning to trust him.', 'Історія Мансоула — це історія людської душі. Вона загинула з власного вибору, її відвоював Ісус Христос, і вона досі вчиться Йому довіряти.'],
  l1: ['Honest questions about God', 'Чесні запитання про Бога'], l2: ['Twelve lessons for new believers', 'Дванадцять уроків для тих, хто повірив'], l3: ['More about the Bible verses', 'Більше про ці біблійні уривки'],
  credit: ['Story: John Bunyan, The Holy War (1682), retold and shortened. English Bible: Berean Standard Bible, public domain. Music made with AI (Gemini). Sound effects: CC0. No voice recordings.', 'Історія: Джон Буньян, «Духовна війна» (1682), переказано скорочено. Біблія: переклад Івана Огієнка. Музику створено за допомогою ШІ (Gemini). Звукові ефекти: CC0. Без озвучення.'],
  keys: ['Keys: 1 to 6 choose, arrows move, Enter places, picks up bread or stops someone in the street, Space sends the petition, P pauses.', 'Клавіші: 1–6 вибір, стрілки рух, Enter поставити, підібрати хліб або зупинити когось на вулиці, пробіл прохання, P пауза.'],
  speed: ['Speed', 'Швидкість'], locked: ['Not reached yet', 'Ще не відкрито'], verseNone: ['Win a battle and its verse will wait for you here.', 'Виграй битву, і тут з’явиться її вірш.'],
};
const GATES = [['Nose-gate', 'Брама Нюху'], ['Eye-gate', 'Брама Ока'], ['Ear-gate', 'Брама Вуха'], ['Mouth-gate', 'Брама Уст'], ['Feel-gate', 'Брама Дотику']];
/* who: name, and one line on what they do */
const WHO = {
  sling: [['Slingers', 'Пращники'], ['Cheap. They strike the first enemy on their road.', 'Дешеві. Б’ють першого ворога на своїй дорозі.']],
  resi: [['Captain Resistance', 'Капітан Опір'], ['The town’s one man of war. Strong at close quarters.', 'Єдиний воїн міста. Сильний у ближньому бою.']],
  barr: [['Barricade', 'Барикада'], ['Holds the enemy in place while others strike.', 'Стримує ворога, поки інші б’ють.']],
  conv: [['Captain Conviction', 'Капітан Викриття'], ['Strikes one enemy hard and leaves him easier to hurt.', 'Сильно б’є одного ворога й робить його вразливішим.']],
  boan: [['Captain Boanerges', 'Капітан Воанергес'], ['Thunder that hits a whole group and slows it.', 'Грім, що вражає цілий гурт і сповільнює його.']],
  judg: [['Captain Judgment', 'Капітан Суд'], ['Fire on everyone close ahead of him.', 'Вогонь по всіх, хто близько перед ним.']],
  exec: [['Captain Execution', 'Капітан Вирок'], ['Stands in the road and fights with an axe.', 'Стає на дорозі й б’ється сокирою.']],
  cred: [['Captain Credence', 'Капітан Віра'], ['His name means faith. A shield in front, and a long reach.', 'Щит попереду й далекий удар.']],
  pati: [['Captain Patience', 'Капітан Терпіння'], ['Does not strike. He stands, and his wounds close.', 'Не б’є. Він стоїть, і його рани гояться.']],
  hope: [['Captain Good-Hope', 'Капітан Добра Надія'], ['His anchors slow the enemy. Doubt and drums can’t stop his road.', 'Його якорі сповільнюють ворога. На його дорозі сумнів і барабан безсилі.']],
  char: [['Captain Charity', 'Капітан Любов'], ['Heals the companies beside him and mends his gate.', 'Лікує загони поруч і лагодить свою браму.']],
  self: [['Captain Self-Denial', 'Капітан Самозречення'], ['A young townsman. Quick, fierce, close to the enemy.', 'Молодий містянин. Швидкий і завзятий у ближньому бою.']],
};
/* walkers in the street: [shown name, real name if he is a traitor] */
const LOYAL = [['Mr. Good-Work', 'пан Добре Діло'], ['Mr. Zeal-for-God', 'пан Ревність за Бога'], ['Mr. Humble', 'пан Смиренний'], ['Mr. Thankful', 'пан Вдячний'], ['Mr. Heavenly-Mind', 'пан Небесні Думки'], ['Mr. Godly-Fear', 'пан Страх Божий']];
const FALSE = [[['Prudent-Thrifty', 'Розважна Ощадність'], ['Covetousness', 'Жадібність']], [['Harmless-Mirth', 'Безневинна Втіха'], ['Lasciviousness', 'Розпуста']], [['Good-Zeal', 'Добра Ревність'], ['Anger', 'Гнів']], [['Honest-Inquiry', 'Чесне Запитання'], ['Evil-Questioning', 'Лукаве Запитання']]];
const VERSES = [
  { ref: ['Romans 5:12', 'Римлян 5:12'], t: ['Therefore, just as sin entered the world through one man, and death through sin, so also death was passed on to all men, because all sinned.', 'Тому то, як через одного чоловіка ввійшов до світу гріх, а гріхом смерть, так прийшла й смерть у всіх людей через те, що всі згрішили.'] },
  { ref: ['Romans 10:17', 'Римлян 10:17'], t: ['Consequently, faith comes by hearing, and hearing by the word of Christ.', 'Тож віра від слухання, а слухання через Слово Христове.'] },
  { ref: ['1 Corinthians 10:12', '1 Коринтян 10:12'], t: ['So the one who thinks he is standing firm should be careful not to fall.', 'Тому то, хто думає, ніби стоїть він, нехай стережеться, щоб не впасти!'] },
  { ref: ['Ephesians 6:16', 'Ефесян 6:16'], t: ['In addition to all this, take up the shield of faith, with which you can extinguish all the flaming arrows of the evil one.', 'А найбільш над усе візьміть щита віри, яким зможете погасити всі огненні стріли лукавого.'] },
  { ref: ['Romans 8:37', 'Римлян 8:37'], t: ['No, in all these things we are more than conquerors through Him who loved us.', 'Але в цьому всьому ми перемагаємо Тим, Хто нас полюбив.'] },
  { ref: ['Revelation 2:25', 'Об’явлення 2:25'], t: ['Nevertheless, hold fast to what you have until I come.', '…тільки те, що ви маєте, тримайте, аж поки прийду.'] },
];
const GRACE = { ref: ['Ephesians 2:8', 'Ефесян 2:8'], t: ['For it is by grace you have been saved through faith, and this not from yourselves; it is the gift of God …', 'Бо спасені ви благодаттю через віру, а це не від вас, то дар Божий…'] };

const P = {
  n: null, resi: ['Captain Resistance', 'Капітан Опір'], ill: ['Mr. Ill-Pause', 'Пан Лихомов'], town: ['The town', 'Містяни'], boan: ['Captain Boanerges', 'Капітан Воанергес'], conv: ['Captain Conviction', 'Капітан Викриття'], des: ['Mr. Desires-Awake', 'Пан Жадання'], her: ['The Prince’s herald', 'Оповісник Принца'],
  carn: ['Mr. Carnal-Security', 'Пан Безпечність'], fear: ['Mr. Godly-Fear', 'Пан Страх Божий'], pry: ['Mr. Prywell', 'Пан Пильний'], cred: ['Captain Credence', 'Капітан Віра'], diab: ['Diabolus', 'Діаболус'],
};
/* A scene is a list: {bg, cast} changes the picture; [who, English, Ukrainian] is a line; {ask, opts} is a choice. */
const SCENES = {
  intro1: [
    { bg: 'peace' },
    ['n', 'Mansoul is a fair town on the edge of the world. Its name means what it says: man’s soul.', 'На краю світу стоїть гарне місто Мансоул. Ця назва складена з англійських слів «людина» й «душа».'],
    ['n', 'The great King Shaddai built it, with a castle in the middle for his own delight. (Shaddai is a Bible name for God, the Almighty.)', 'Його збудував великий Цар Шаддай, а посередині поставив замок собі на радість. (Шаддай — біблійне ім’я Бога, Всемогутній.)'],
    ['n', 'It has five gates: Ear-gate, Eye-gate, Mouth-gate, Nose-gate and Feel-gate. No enemy can force them. They open only from inside.', 'У місті п’ять брам: Вуха, Ока, Уст, Нюху й Дотику. Жоден ворог не відчинить їх силою. Вони відчиняються тільки зсередини.'],
    { bg: 'siege', cast: [['resi', 92, 1], ['slinger', 128, -1], ['slinger', 152, -1]] },
    ['resi', 'The giant Diabolus is at Ear-gate with an army behind him. He rebelled against our King once. Now he wants our town. Slingers, to the wall!', 'Велетень Діаболус стоїть біля Брами Вуха, а за ним ціле військо. Колись він повстав проти нашого Царя. Тепер хоче забрати наше місто. Пращники, на мур!'],
  ],
  out1: [
    { bg: 'siege', cast: [['resi', 84, 1], ['town1', 128, -1], ['town2', 150, -1]] },
    ['resi', 'They are falling back! The wall never shook.', 'Вони відступають! Мур навіть не здригнувся.'],
    ['n', 'So Diabolus stops fighting and sends a man to talk.', 'Тоді Діаболус перестає воювати й посилає чоловіка поговорити.'],
    { bg: 'siege', cast: [['resi', 74, 1], ['town1', 100, 1], ['ill', 158, -1]] },
    ['ill', 'Friends, why the slings? My master only wants you to know more. Look at the fruit your King has forbidden. Does it look like death to you?', 'Друзі, навіщо пращі? Мій пан лише хоче, щоб ви більше знали. Гляньте на плід, який заборонив ваш Цар. Хіба він схожий на смерть?'],
    { ask: ['You stand at Ear-gate. What do you do?', 'Ти стоїш біля Брами Вуха. Що робиш?'], opts: [
      { t: ['Stop my ears', 'Затулити вуха'], then: [['resi', 'Well done! Don’t listen, any of you. The King has said—', 'Молодець! Не слухайте його, ніхто! Цар сказав…']] },
      { t: ['Hear him out', 'Вислухати його'], then: [['ill', 'You see? A sensible town. You know so little, and this is the way to know more.', 'Бачите? Розумне місто. Ви знаєте так мало, а це шлях, щоб знати більше.'], ['resi', 'Shut the gate! The King has said—', 'Зачиніть браму! Цар сказав…']] }] },
    { bg: 'siege', cast: [['town1', 88, 1], ['town2', 112, 1], ['ill', 158, -1]] },
    ['n', 'An arrow from the giant’s camp strikes Captain Resistance, and he falls from the wall. Lord Innocency sinks down beside the gate and dies.', 'Стріла з табору велетня влучає в капітана Опору, і він падає з муру. Пан Невинність опускається біля брами й помирає.'],
    ['n', 'The town looks at the fruit, takes it, and eats.', 'Місто дивиться на плід, бере його і їсть.'],
    { bg: 'fallen', cast: [['town1', 84, 1], ['town2', 106, 1], ['diab', 168, -1]] },
    ['town', '“Do thou reign over us.”', '«Царюй над нами».'],
    ['n', 'You won every fight at the wall, and still the town was lost. Mansoul opened Ear-gate and Eye-gate with its own hands.', 'Ти виграв кожен бій на мурі, а місто все одно загинуло. Мансоул сам, власними руками відчинив Браму Вуха і Браму Ока.'],
    ['n', 'Bunyan is retelling the oldest story in the Bible: how Adam and Eve listened, looked and ate, and how sin and death came to us all.', 'Буньян переказує найдавнішу історію Біблії: як Адам і Єва послухали, подивилися і з’їли, і як гріх та смерть прийшли до всіх нас.'],
  ],
  intro2: [
    { bg: 'fallen', cast: [['town1', 92, 1], ['town2', 134, -1]] },
    ['n', 'Diabolus rules Mansoul now. The mayor, Lord Understanding, sits in the dark. Mr. Conscience has lost his post. Nobody asks the King for help.', 'Тепер у Мансоулі править Діаболус. Міський голова, пан Розум, сидить у темряві. Пана Сумління звільнили з посади. Ніхто не просить Царя про допомогу.'],
    { bg: 'camp', cast: [['boan', 72, 1], ['conv', 104, 1], ['judg', 138, -1], ['exec', 168, -1]] },
    ['n', 'The King moves first. Before the town sends him a single word, he sends four captains to win it back.', 'Цар робить перший крок. Місто ще не сказало йому ні слова, а він уже посилає чотирьох капітанів, щоб його повернути.'],
    ['boan', 'Three times I sounded the trumpet at Ear-gate. They will not listen.', 'Тричі я сурмив біля Брами Вуха. Вони не хочуть слухати.'],
    ['conv', 'Then we stay until they do. They are coming out to drive us off. Hold the camp!', 'Тоді ми залишимося, доки не почують. Вони виходять, щоб нас прогнати. Тримайте табір!'],
  ],
  out2: [
    { bg: 'camp', cast: [['boan', 80, 1], ['conv', 118, 1], ['exec', 158, -1]] },
    ['conv', 'We can show the town its guilt. We cannot make it love the King.', 'Ми можемо показати місту його провину. Але ми не можемо змусити його полюбити Царя.'],
    ['n', 'So the captains write to the King. His own Son, Prince Emmanuel, carries the letter in to him, and then comes himself.', 'Тож капітани пишуть Цареві. Лист заносить до нього його Син, Принц Еммануїл. А тоді приходить сам.'],
    { bg: 'banner', cast: [['herald', 76, 1], ['cred', 112, 1], ['pati', 150, -1]] },
    ['n', 'His battering rams break Ear-gate open. Diabolus is bound in chains and led out of the town. Mansoul is free, and terrified. It fought for the wrong king.', 'Його тарани вибивають Браму Вуха. Діаболуса заковують у ланцюги й виводять з міста. Мансоул вільний і дуже наляканий. Він воював за чужого царя.'],
    { bg: 'fallen', cast: [['des', 98, 1], ['wet', 138, -1]], quiet: 1 },
    ['des', 'I will carry your petition to the Prince. My neighbour Mr. Wet-Eyes will come with me. What shall I write?', 'Я віднесу Принцові ваше прохання. Зі мною піде мій сусід, пан Заплакані Очі. Що мені написати?'],
    { ask: ['What should Mansoul write?', 'Що має написати Мансоул?'], loop: 1, opts: [
      { t: ['“Give us time. We will mend ourselves first.”', '«Дай нам час. Спершу ми самі виправимося».'], no: 1, then: [['des', 'I can’t carry that. We have been slaves here for years. Which of us could mend this?', 'Такого я нести не можу. Ми роками були тут рабами. Хто з нас міг би це виправити?']] },
      { t: ['“We were deceived. It was not our fault.”', '«Нас обманули. Ми не винні».'], no: 1, then: [['des', 'Deceived, yes. But we opened the gate ourselves.', 'Обманули, так. Але браму ми відчинили самі.']] },
      { t: ['“We chose him ourselves. We have nothing to bring. Have mercy.”', '«Ми самі його вибрали. Нам нічого принести. Змилуйся».'], then: [['des', 'Yes. That one I can carry.', 'Так. Оце я віднесу.']] }] },
    { bg: 'banner', cast: [['pris', 84, 1], ['pris', 108, 1], ['pris', 132, 1], ['herald', 168, -1]] },
    ['n', 'Three men go down to the Prince’s camp with ropes on their own heads. They expect to die.', 'Троє чоловіків ідуть до табору Принца з мотузками на головах. Вони чекають смерті.'],
    ['her', '“The sins … that you, with the whole town of Mansoul, have from time to time committed against my Father and me, I have power and commandment from my Father to forgive … and do forgive you accordingly.”', '«Гріхи… що їх ви з усім містом Мансоулом чинили проти мого Отця й мене, я маю від Отця мого владу й наказ простити… і прощаю вам».'],
    ['n', 'The ropes come off. The Prince had already paid what the town owed, with his own blood. The pardon was free to them and cost him his life.', 'Мотузки знімають. Борг міста Принц уже заплатив власною кров’ю. Їм прощення дісталося даром, а йому коштувало життя.'],
    ['n', 'Emmanuel means “God with us”. Bunyan is writing about Jesus Christ, who died for sinners and rose again. He still forgives everyone who turns from sin and trusts him.', 'Еммануїл означає «з нами Бог». Буньян пише про Ісуса Христа, Який помер за грішників і воскрес. Він і сьогодні прощає кожному, хто відвертається від гріха й довіряє Йому.'],
    { verse: 'grace' },
  ],
  intro3: [
    { bg: 'home', cast: [['carn', 86, 1], ['town1', 122, -1], ['town2', 146, -1]] },
    ['n', 'The Prince lives in the castle, and Mansoul is glad. Then Mr. Carnal-Security gives a feast. His name means feeling safe without God.', 'Принц живе в замку, і Мансоул радіє. Аж ось пан Безпечність влаштовує бенкет. Він із тих, хто почувається в безпеці й без Бога.'],
    ['carn', 'Look at our walls! Look at our captains! Who could hurt us now? Eat, friends. You can visit the Prince another day.', 'Гляньте на наші мури! Гляньте на наших капітанів! Хто нам тепер зашкодить? Їжте, друзі. До Принца зайдете іншим разом.'],
    ['n', 'So they stop visiting him, and then they stop listening to him. Grieved, he leaves the castle, and nobody notices.', 'Вони перестають до нього приходити, а потім і слухати його. Засмучений, він залишає замок, і ніхто цього не помічає.'],
    { bg: 'homegone', cast: [['fear', 82, 1], ['pry', 118, 1], ['town1', 152, -1]] },
    ['fear', '“Where is the Prince Emmanuel? When did a man or woman in Mansoul see him?”', '«Де Принц Еммануїл? Коли хто в Мансоулі бачив його?»'],
    ['pry', 'There is worse. The enemy’s men are inside, under good names. Prudent-Thrifty is Covetousness. Harmless-Mirth is Lasciviousness. Good-Zeal is Anger. Watch the street as well as the wall!', 'Є й гірше. Вороги вже всередині, і в них гарні імена. Розважна Ощадність — це Жадібність. Безневинна Втіха — це Розпуста. Добра Ревність — це Гнів. Пильнуйте не лише мур, а й вулицю!'],
  ],
  out3: [
    { bg: 'homegone', cast: [['fear', 86, 1], ['pry', 122, 1], ['town2', 156, -1]] },
    ['pry', 'The street is quiet. We have them.', 'На вулиці тихо. Ми їх упіймали.'],
    ['fear', 'Now write to the Prince. Tell him the truth: we grew proud, and we forgot him.', 'А тепер пишіть Принцові. Скажіть йому правду: ми загордилися й забули про нього.'],
    ['n', 'They write, and no answer comes. They write again. The Prince still loves the town. He is teaching it to need him.', 'Вони пишуть, а відповіді немає. Пишуть знову. Принц і далі любить це місто. Він учить місто не обходитися без нього.'],
  ],
  intro4: [
    { bg: 'night', cast: [['pry', 82, 1], ['cred', 120, -1], ['hope', 156, -1]] },
    ['pry', 'I have been to the land of Doubting. Diabolus is beating his drum there, and thousands are marching behind it.', 'Я був у краї Сумнівів. Діаболус б’є там у барабан, і за ним ідуть тисячі.'],
    ['cred', 'Doubts are loudest at night. Keep Captain Good-Hope near you. And my shield is no work of mine. It is what the Prince has promised.', 'Уночі сумніви найгучніші. Тримайте поруч капітана Добру Надію. А цей щит я зробив не сам. Це те, що обіцяв Принц.'],
    ['n', 'That evening Mansoul writes once more. This time the King’s own Secretary helps them find the words. (In Bunyan’s story he is the Holy Spirit.)', 'Того вечора Мансоул пише ще раз. Тепер знайти слова їм допомагає сам Секретар Царя. (В історії Буньяна це Святий Дух.)'],
    ['n', 'You can send the petition now. When the enemy is close and your strength is gone, use it.', 'Тепер ти можеш надсилати прохання. Коли ворог близько, а сили скінчилися, скористайся ним.'],
  ],
  out4: [
    { bg: 'night', cast: [['cred', 96, 1], ['pati', 134, -1]] },
    ['n', 'The attack is beaten back. But late that night the whole army falls on Feel-gate. It was always the weakest, and it bursts.', 'Наступ відбито. Та пізно вночі все військо кидається на Браму Дотику. Вона завжди була найслабша, і вона не витримує.'],
    ['cred', 'They have the streets. They do not have the castle. We hold it for the Prince.', 'Вулиці в них. Замок — ні. Ми тримаємо його для Принца.'],
    ['n', 'Then a letter reaches the captain. It is from Emmanuel. On the third day he will meet them in the field.', 'І тут капітанові приносять листа. Він від Еммануїла. На третій день він зустріне їх у полі.'],
  ],
  intro5: [
    { bg: 'castle', cast: [['herald', 84, 1], ['cred', 120, -1], ['diab', 176, -1]] },
    ['n', 'The King’s trumpeters climb to the top of the castle and play for joy.', 'Царські сурмачі піднімаються на верх замку й грають від радості.'],
    ['diab', 'What are they so glad about? They are beaten!', 'Чого це вони такі раді? Їх же розбито!'],
    ['cred', 'Our Prince is coming at sunrise. We don’t have to beat the giant. We have to be standing when the Prince arrives.', 'На світанку прийде наш Принц. Нам не треба перемагати велетня. Нам треба вистояти, доки прийде Принц.'],
    ['cred', 'Remember tonight’s watchword: “The sword of the Prince Emmanuel, and the shield of Captain Credence!” The word of God, and faith.', 'Пам’ятайте наше гасло: «Меч Принца Еммануїла і щит капітана Віри!» Слово Боже і віра.'],
  ],
  out5: [
    { bg: 'dawn', cast: [['herald', 78, 1], ['cred', 114, 1], ['hope', 148, -1], ['char', 176, -1]] },
    ['n', 'He comes with colours flying and trumpets sounding. The army of Doubters is caught between the Prince and Captain Credence, and Diabolus runs.', 'Він приходить з розгорнутими прапорами, і лунають сурми. Військо Сумнівів опиняється між Принцом і капітаном Вірою, а Діаболус тікає.'],
    ['n', 'The whole town goes out to meet him. The castle is his home again.', 'Усе місто виходить йому назустріч. Замок знову його дім.'],
  ],
  intro6: [
    { bg: 'home', cast: [['pry', 80, 1], ['self', 116, -1], ['cred', 152, -1]] },
    ['pry', 'Diabolus has one army left: the Bloodmen. They don’t want Mansoul to give in. They want Mansoul gone.', 'У Діаболуса лишилося ще одне військо: Кровожерні. Їм не треба, щоб Мансоул здався. Їм треба, щоб Мансоула не стало.'],
    ['town', '“Lord, save Mansoul from bloody men!”', '«Господи, врятуй Мансоул від людей кровожерних!»'],
    { bg: 'home', cast: [['herald', 84, 1], ['self', 120, -1], ['cred', 154, -1]] },
    ['her', 'The Prince’s order: fight the Doubters to the end. But of the Bloodmen he says: “slay them not, but take them alive.”', 'Наказ Принца: із Сумнівами бийтеся до кінця. А Кровожерних «не вбивайте, а беріть живими».'],
  ],
  out6: [
    { bg: 'dawn', cast: [['blood', 80, 1], ['blood', 104, 1], ['herald', 156, -1]] },
    ['n', 'The Bloodmen are brought before the Prince. Some of them see whom they were fighting, and tremble, and ask for mercy. They receive it.', 'Кровожерних приводять до Принца. Дехто з них бачить, проти кого воював, тремтить і просить милості. І отримує її.'],
    { bg: 'dawn', cast: [['town1', 76, 1], ['cred', 104, 1], ['town2', 130, 1], ['herald', 168, -1]] },
    ['n', 'Then the Prince calls the town together. He has not removed every enemy from the streets. He tells them why: so that they will watch, and pray, and stay near him.', 'Потім Принц скликає місто. Він не прибрав з вулиць усіх ворогів і пояснює чому: щоб вони пильнували, молилися й трималися біля нього.'],
    ['her', '“Now I command thee to believe that my love is constant to thee.”', '«Тепер наказую тобі вірити, що любов моя до тебе незмінна».'],
    ['her', '“Watch. Behold, I lay none other burden upon thee, than what thou hast already. Hold fast, till I come.”', '«Пильнуй. Ось, не кладу на тебе іншого тягаря, крім того, що вже маєш. Тримайся, доки прийду».'],
  ],
};
const HINTS = {
  1: ['Tap a card, then a square on the road. Slingers behind, Captain Resistance in front.', 'Торкнися картки, а тоді місця на дорозі. Пращників став позаду, капітана Опору попереду.'],
  1.1: ['Tap the bread when you see it on the road.', 'Побачиш хліб на дорозі — торкнися його.'],
  1.2: ['Tap a company to strengthen it or call it back.', 'Торкнися загону, щоб посилити його або відкликати.'],
  2: ['Boanerges hits groups. Execution stands in the road. All five roads are open now.', 'Воанергес б’є по гурту. Вирок стає на дорозі. Тепер відкриті всі п’ять доріг.'],
  3: ['Watch the street behind the wall. Tap a traitor before he unbars a gate. Leave honest men alone.', 'Стеж за вулицею за муром. Торкнися зрадника, поки він не відімкнув браму. Чесних не чіпай.'],
  4: ['Drummers dishearten your men. Doubters silence whoever they reach. Good-Hope breaks both. Feel-gate is weak.', 'Барабан забирає в людей мужність. Сумнів спиняє кожного, до кого дійде. Добра Надія долає обох. Брама Дотику слабка.'],
  5: ['Diabolus can’t be killed. Throw him back with the petition, and hold until sunrise.', 'Діаболуса не вбити. Відкидай його проханням і тримайся до світанку.'],
  6: ['A beaten Bloodman kneels and is taken alive. Watch the street too: Honest-Inquiry is Evil-Questioning.', 'Переможений Кровожерний стає на коліна, і його беруть живим. Стеж і за вулицею: Чесне Запитання — це Лукаве Запитання.'],
};
const LEVELNAMES = [['The siege of Ear-gate', 'Облога Брами Вуха'], ['The King’s four captains', 'Чотири капітани Царя'], ['Mr. Carnal-Security’s feast', 'Бенкет пана Безпечності'], ['The night of the Doubters', 'Ніч Сумнівів'], ['The third day', 'Третій день'], ['The Bloodmen', 'Кровожерні']];
