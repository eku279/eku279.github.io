/* Shared by every page of the site: <script src="/next.js" data-page="today" defer></script>
   1. Adds "Where to go next" to the top of the footer. To change a page's links, edit NEXT below.
   2. Remembers the language the reader picked on one page (localStorage "site-lang": uk, en or zh), so the next page opens in it.
      Each page reads that key itself, before it draws.
   3. Fills <p data-verse="John 3:16" hidden></p> with links to the reading on that chapter, to videos and to /bible/, and on the chapter pages also to the song on that chapter. bible/chapters.json is written by tools/connect.py.
   4. Fills <p data-topic="/counsel/#anger" hidden></p> with links to the topic pages (topics/map.json, from tools/topics.py).
   5. Loads /count.js, the visit counter without cookies.
   6. Loads /music.js on the pages in TUNED: a switch for quiet music.
   Not on /rezume/, /dokazy/, /dopomoha/ and /zuby-ochi/: they promise to store nothing, so their links are in their own HTML and their language comes in the address (?l=en). */
{
const LIB = '/reformed-library/#lang=', lib = q => l => LIB + (l === 'uk' ? 'uk' : 'en') + '&' + q;
const JOHN = ['Невеликий уривок з Євангелія від Івана й молитви на кожен день', 'A short passage from the Gospel of John and prayers for each day'];
const CHAPTERS = ['Коротке читання на кожен розділ: вірші, головна думка, запитання й молитва', 'A short reading for each chapter: verses, the main point, questions and a prayer'];
const SERMON = ['Вірші двома мовами, церковні слова й ідіоми поруч із планом проповіді', 'Verses in two languages, church words and idioms beside a sermon outline', '帮助翻译讲道：经文、教会用词和习语（英文、乌克兰文）'];
const ASK = ['12 чесних запитань про Бога, війну та церкву', '12 honest questions about God, war and the church', '十二个关于信仰的真实问题'];
const FIND = ['Уроки, запитання, слова й відео про будь-який розділ Біблії', 'Lessons, questions, words and videos on any Bible chapter'];
const TOPIC = ['39 тем: що прочитати в Біблії, уроки, запитання, слова й відео', '39 topics: what to read in the Bible, lessons, questions, words and videos'];
const SECTIONS = ['Для кожного уривка Біблії: вірші, головна думка, запитання й молитва', 'For each passage of the Bible: verses, the main point, questions and a prayer'];
const WALK = ['Дев’ять коротких ігор за уривками Біблії', 'Nine short games on Bible passages'];
const LEVEL = ['Перевір свою англійську чи китайську приблизно за 10 хвилин', 'Check your English or Chinese in about 10 minutes', '大约 10 分钟，测测你的英语或中文水平'];
const WATER = ['Де в Одесі набрати безоплатну воду і скільки тримати вдома', 'Where to get free water in Odesa, and how much to keep at home'];
const HOMESCHOOL = ['Готові уроки з відповідями для дітей 3–18 років', 'Ready lessons with answers for ages 3 to 18'];
const PILGRIM = ['Гра за книгою Джона Буньяна: дванадцять етапів від міста Загибелі до Небесного Міста', 'A game from John Bunyan’s book: twelve stages from the City of Destruction to the Celestial City'];
const START = ['Короткі шляхи для тих, хто вперше відкриває Біблію', 'Short reading paths for people who are new to the Bible'];
const ARK = ['Обійди шість країв, збери тварин парами й добудуй ковчег', 'Walk through six lands, gather the animals in pairs and finish the ark'];
const NAME = {
  bible: ['/bible/', 'Знайти за уривком Біблії', 'Find by Bible passage'],
  topics: ['/topics/', 'Знайти за темою', 'Find by topic'],
  today: ['/today/', 'Слово на сьогодні', 'Today’s reading'],
  start: ['/start/', 'З чого почати читати Біблію', 'Where to start reading the Bible'],
  chapters: ['/chapters/', 'Біблія, розділ за розділом', 'The Bible, chapter by chapter'],
  sections: ['/sections/', 'Біблія, уривок за уривком', 'The Bible, passage by passage'],
  growing: ['/growing/', 'Рости у Христі', 'Growing in Christ', '在基督里成长'],
  rodyna: ['/rodyna/', 'Нова віра, та сама родина', 'New faith, same family'],
  nedilia: ['/nedilia/', 'Моя перша неділя', 'My first Sunday'],
  udvoh: ['/udvoh/', 'Удвох над Біблією', 'Two people, one Bible'],
  istoria: ['/istoria/', 'Моя історія', 'My story'],
  dary: ['/dary/', 'Твій дар для церкви', 'Your gift for the church'],
  workbook: ['/workbook/', 'Як читати уривок Біблії', 'How to read a Bible passage'],
  line: ['/line/', 'Залишайся на лінії', 'Stay on the line'],
  pytannia: ['/pytannia/', 'Розмова на кухні', 'Kitchen Talk', '餐桌上的真心话'],
  apologetics: ['/apologetics/', 'Готові відповісти', 'Ready to answer'],
  counsel: ['/counsel/', 'Одягнути нове', 'Put on the new'],
  vilni: ['/vilni/', 'Справді вільні', 'Free indeed'],
  koly: ['/koly/', 'Коли болить', 'When it hurts'],
  library: ['', 'Реформатська бібліотека', 'Reformed Library'],
  catechism: ['/catechism/', 'Катехизиси українською', 'Two Reformed catechisms'],
  doctrines: ['/doctrines/', 'У що вірять християни', 'What Christians believe'],
  tulip: ['/tulip/', 'Благодать від початку до кінця', 'Grace from first to last'],
  arminianism: ['/arminianism/', 'Непомітні небезпеки армініанства у служінні', 'The subtle dangers of Arminianism in ministry'],
  church: ['/church/', 'ШІ-помічник для церкви', 'AI helper for your church'],
  styles: ['/styles/', 'Меню стилів', 'Style menu'],
  pilgrim: ['/pilgrim/', 'Подорож Пілігрима: гра', 'The Pilgrim’s Progress: a game'],
  holywar: ['/games/holy-war/', 'Духовна війна: гра', 'The Holy War: a game'],
  glossary: ['/glossary/', 'Церковний словник', 'Church glossary', '教会词汇表'],
  interpreter: ['/interpreter/', 'Помічник перекладача проповіді', 'Sermon interpreter’s helper', '讲道翻译助手'],
  english: ['/english/', 'Англійська з нуля', 'English from zero'],
  chinese: ['/chinese/', 'Китайська з нуля', 'Chinese from zero'],
  level: ['/level/', 'Який у мене рівень?', 'What’s my level?', '我是什么水平？'],
  games: ['/games/', 'Усі ігри', 'All games'],
  walk: ['/games/bible/', 'Пройди уривок: ігри', 'Walk the passage: games'],
  ark: ['/games/two-by-two/', 'По двоє: гра про Ноя', 'Two by Two: a game about Noah'],
  silly: ['/silly/', 'Кумедні ігри', 'Silly games', '搞笑小游戏'],
  road: ['/games/road/', 'Світло на дорозі', 'Light on the road'],
  stories: ['/games/stories/', 'Біблійні історії: ігри', 'Bible stories: games'],
  paul: ['/games/paul/', 'Дорогами Павла: гра', 'Paul’s journeys: a game'],
  voyage: ['/games/voyage/', 'Усі дісталися берега: гра', 'All Safe to Land: a game'],
  timeline: ['/games/timeline/', 'Що за чим? Гра', 'What came when? A game'],
  promise: ['/games/promise/', 'Обіцяно і сповнено: гра', 'Promise and fulfilment: a game'],
  christiana: ['/games/christiana/', 'Подорож Християни: гра', 'Christiana’s journey: a game'],
  pairs: ['/games/catechism/', 'Запитання й відповіді: гра', 'Questions and answers: a game'],
  nehemiahwall: ['/games/nehemiah/', 'Мур Неемії: гра', 'Nehemiah’s Wall: a game'],
  sevenyears: ['/games/joseph/', 'Йосип: сім років', 'Joseph: Seven Years'],
  tyndalegame: ['/games/tyndale/', 'Контрабандисти Тіндейла: гра', 'Tyndale’s Smugglers: a game'],
  rezume: ['/rezume/', 'Резюме разом', 'A résumé, together'],
  dokazy: ['/dokazy/', 'Папка доказів', 'Evidence folder'],
  dopomoha: ['/dopomoha/', 'Яка допомога мені належить?', 'What help am I entitled to?'],
  zuby: ['/zuby-ochi/', 'Зуби й очі: що безоплатно?', 'Teeth and eyes: what is free?'],
  books: ['/books/', 'Книжки з малюнками за Біблією', 'Bible picture books'],
  doma: ['/doma/', 'Школа вдома', 'School at home'],
  dorosle: ['/dorosle/', 'Доросле життя', 'Adult life'],
  napriam: ['/napriam/', 'Свій напрям', 'Find your direction'],
  chytannia: ['/chytannia/', 'Вчитайся', 'Read closely'],
  klub: ['/klub/', 'Після уроків', 'After class'],
  uroky: ['/uroky/', 'Чверть години', 'A quarter of an hour'],
  svitlo: ['/svitlo/', 'Церква без світла', 'Church without power'],
  den: ['/den/', 'План дня за світлом', 'Plan your day around the power'],
  susidy: ['/susidy/', 'Подбаймо про сусідів', 'Neighbour check-in sheets'],
  shahrai: ['/shahrai/', 'Це шахраї?', 'Is this a scam?'],
  plakaty: ['/plakaty/', 'Плакати з QR-кодами', 'Posters with QR codes'],
  voda: ['/voda/', 'Питна вода в Одесі', 'Drinking water in Odesa'],
  odesa30: ['/odesa/30/', 'Перші 30 днів в Одесі', 'Your first 30 days in Odesa'],
  ukryttia: ['/ukryttia/', 'Ігри в укритті', 'Games for the shelter'],
  detse: ['/de-tse/', 'Де це?', 'Where is that?'],
  kit: ['/ne-naodyntsi/', 'Не наодинці', 'Not alone'],
  dytyna: ['/dytyna/', 'Коли дитина сумує', 'When a child grieves'],
  club: ['/club/', 'Після заняття', 'After class', '课后'],
  dzvinok: ['/dzvinok/', 'Дзвінок щочетверга', 'A call every Thursday'],
  students: ['/odesa/', '', '', '敖德萨音乐留学生指南'],
};
/* page: [where, Ukrainian, English, Chinese, another address]. A line shows only in the languages it has. */
const NEXT = {
  topics: [['bible', ...FIND], ['start', ...START], ['growing', '12 коротких уроків про віру в Ісуса', '12 short lessons about faith in Jesus'], ['library', 'Майже 10 000 відео й випусків подкасту', 'Almost 10,000 videos and podcast episodes', '', lib('')]],
  today: [['chapters', ...CHAPTERS], ['topics', ...TOPIC], ['pytannia', ...ASK], ['library', 'Усі відео на Євангеліє від Івана', 'All videos and episodes on the Gospel of John', '', lib('book=43')], ['bible', ...FIND], ['koly', 'Якщо зараз важко: прості поради й слова, які можна сказати Богові', 'If life is hard right now: simple advice and words to pray, in Ukrainian'], ['sections', ...SECTIONS]],
  chapters: [['road', 'Засвіти лампу за прочитаний розділ. І короткі ігри до книг Біблії', 'Light a lamp for each chapter you read, and play short games on every book'], ['topics', ...TOPIC], ['sections', ...SECTIONS], ['stories', 'Йосип, Рут, Ілля, Йона, Даниїл, Естер і Неемія: сім ігор', 'Joseph, Ruth, Elijah, Jonah, Daniel, Esther and Nehemiah: seven games'], ['today', ...JOHN], ['growing', '12 коротких уроків про віру в Ісуса', '12 short lessons about faith in Jesus'], ['workbook', 'Як самостійно розібрати уривок, крок за кроком', 'How to study a passage yourself, step by step'], ['bible', ...FIND]],
  sections: [['topics', ...TOPIC], ['today', ...JOHN], ['growing', '12 коротких уроків про віру в Ісуса', '12 short lessons about faith in Jesus'], ['workbook', 'Як самостійно розібрати уривок, крок за кроком', 'How to study a passage yourself, step by step'], ['bible', ...FIND], ['counsel', 'Коротка допомога з Біблії: тривога, гнів, прощення, шлюб, діти, звички', 'Short Bible lessons on worry, anger, forgiveness, marriage, children and habits']],
  start: [['growing', '12 коротких уроків про віру в Ісуса', '12 short lessons about faith in Jesus'], ['pytannia', ...ASK], ['today', ...JOHN], ['koly', 'Якщо зараз важко: прості поради й слова, які можна сказати Богові', 'If life is hard right now: simple advice and words to pray, in Ukrainian']],
  growing: [['doctrines', '30 вчень Біблії простими словами: від Писання до нового творіння', '30 teachings of the Bible in plain words, from Scripture to the new creation'], ['topics', ...TOPIC], ['line', 'Вісім навичок вивчення Біблії з вправами й відповіддю одразу', 'Eight Bible study skills, with exercises that answer you at once'], ['apologetics', 'Потренуйся відповідати тим, хто питає, чому ти віриш', 'Practice answering people who ask why you believe'], ['counsel', 'Коротка допомога з Біблії: тривога, гнів, прощення, шлюб, діти, звички', 'Short Bible lessons on worry, anger, forgiveness, marriage, children and habits'], ['dary', 'Де послужити в церкві: 18 тверджень, порада тих, хто тебе знає, і одна справа на місяць', 'Where to serve in church: 18 statements, advice from people who know you, and one task for a month'], ['walk', ...WALK], ['nedilia', 'Що буває на служінні і як відрізнити здорову церкву від небезпечної', 'What happens in a service, and how to tell a healthy church from a harmful one'], ['rodyna', 'Спокійні відповіді рідним, які не розуміють твоєї віри', 'Calm replies for a family that doesn’t understand your faith'], ['istoria', 'П’ять запитань допоможуть розповісти, як Христос змінює твоє життя', 'Five questions to help you tell how Christ is changing your life'], ['udvoh', 'Дванадцять зустрічей для нового й зрілого вірянина', 'Twelve meetings for a new believer and a mature one'], ['today', ...JOHN], ['bible', ...FIND], ['holywar', 'Захисти місто Мансоул і його п’ять брам. За книжкою Джона Буньяна', 'Defend the town of Mansoul and its five gates. After John Bunyan’s book'], ['koly', 'Якщо зараз важко: прості поради й слова, які можна сказати Богові', 'If life is hard right now: simple advice and words to pray, in Ukrainian'], ['church', 'Готові запити до ШІ, якщо ти ведеш групу або навчаєш інших', 'Ready-made AI prompts if you lead a group or teach others'], ['pilgrim', ...PILGRIM]],
  rodyna: [['vilni', 'Коли не можеш зупинитися: кроки на хвилину спокуси, безпечна відмова, план і допомога рідним', 'When you can’t stop: steps for the hard minute, quitting safely, a plan and help for families'], ['istoria', 'П’ять запитань допоможуть розповісти, як Христос змінює твоє життя', 'Five questions to help you tell how Christ is changing your life'], ['nedilia', 'Що буває на служінні і як відрізнити здорову церкву від небезпечної', 'What happens in a service, and how to tell a healthy church from a harmful one'], ['growing', '12 коротких уроків для тих, хто щойно повірив', '12 short lessons for new believers'], ['pytannia', ...ASK], ['koly', 'Якщо зараз важко: прості поради й слова, які можна сказати Богові', 'If life is hard right now: simple advice and words to pray, in Ukrainian']],
  nedilia: [['growing', '12 коротких уроків для тих, хто щойно повірив', '12 short lessons for new believers'], ['rodyna', 'Спокійні відповіді рідним, які не розуміють твоєї віри', 'Calm replies for a family that doesn’t understand your faith'], ['udvoh', 'Дванадцять зустрічей для нового й зрілого вірянина', 'Twelve meetings for a new believer and a mature one'], ['dary', 'Де послужити в церкві: 18 тверджень, порада тих, хто тебе знає, і одна справа на місяць', 'Where to serve in church: 18 statements, advice from people who know you, and one task for a month'], ['pytannia', 'А ви не секта? Церква — це бізнес? Чесні відповіді', 'Are you a sect? Is the church a business? Honest answers', '', '/pytannia/#sect']],
  arminianism: [['tulip', 'П’ять пунктів кальвінізму і відповіді на 32 складні вірші', 'The five points of Calvinism, with answers on 32 disputed verses'], ['topics', ...TOPIC], ['growing', '12 коротких уроків для тих, хто щойно повірив', '12 short lessons for new believers'], ['workbook', 'Як самостійно розібрати уривок, крок за кроком', 'How to study a passage yourself, step by step'], ['catechism', 'Короткі відповіді про основи віри', 'Short answers about the basics of the faith'], ['bible', ...FIND]],
  udvoh: [['growing', '12 коротких уроків для тих, хто щойно повірив', '12 short lessons for new believers'], ['line', 'Вісім навичок вивчення Біблії з вправами й відповіддю одразу', 'Eight Bible study skills, with exercises that answer you at once'], ['workbook', 'Як самостійно розібрати уривок, крок за кроком', 'How to study a passage yourself, step by step'], ['istoria', 'П’ять запитань допоможуть розповісти, як Христос змінює твоє життя', 'Five questions to help you tell how Christ is changing your life'], ['dary', 'Де послужити в церкві: 18 тверджень, порада тих, хто тебе знає, і одна справа на місяць', 'Where to serve in church: 18 statements, advice from people who know you, and one task for a month'], ['nedilia', 'Що буває на служінні і як відрізнити здорову церкву від небезпечної', 'What happens in a service, and how to tell a healthy church from a harmful one'], ['church', 'Готові запити до ШІ, якщо ти ведеш групу або навчаєш інших', 'Ready-made AI prompts if you lead a group or teach others'], ['counsel', 'Коротка допомога з Біблії: тривога, гнів, прощення, шлюб, діти, звички', 'Short Bible lessons on worry, anger, forgiveness, marriage, children and habits']],
  istoria: [['growing', '12 коротких уроків для тих, хто щойно повірив', '12 short lessons for new believers'], ['rodyna', 'Спокійні відповіді рідним, які не розуміють твоєї віри', 'Calm replies for a family that doesn’t understand your faith'], ['udvoh', 'Дванадцять зустрічей для нового й зрілого вірянина', 'Twelve meetings for a new believer and a mature one'], ['dary', 'Де послужити в церкві: 18 тверджень, порада тих, хто тебе знає, і одна справа на місяць', 'Where to serve in church: 18 statements, advice from people who know you, and one task for a month'], ['bible', ...FIND]],
  dary: [['udvoh', 'Дванадцять зустрічей для нового й зрілого вірянина', 'Twelve meetings for a new believer and a mature one'], ['walk', 'Одне тіло: гра за 1 Коринтян 12', 'One body: a game on 1 Corinthians 12', '', '/games/bible/#body'], ['counsel', 'Для чого мені час і здібності? Короткий урок', 'What are my time and gifts for? A short lesson', '', '/counsel/#serve'], ['library', 'Відео про дари Духа', 'Videos on the gifts of the Spirit', '', lib('topic=gifts')], ['church', 'Готові запити до ШІ для уроку, вікторини чи оголошення', 'Ready-made AI prompts for a lesson, a quiz or an announcement'], ['bible', ...FIND]],
  walk: [['growing', '12 коротких уроків про віру в Ісуса', '12 short lessons about faith in Jesus'], ['workbook', 'Як самостійно розібрати уривок, крок за кроком', 'How to study a passage yourself, step by step'], ['bible', ...FIND]],
  road: [['chapters', ...CHAPTERS], ['stories', 'Йосип, Рут, Ілля, Йона, Даниїл, Естер і Неемія: сім ігор', 'Joseph, Ruth, Elijah, Jonah, Daniel, Esther and Nehemiah: seven games'], ['ark', ...ARK], ['growing', '12 коротких уроків про віру в Ісуса', '12 short lessons about faith in Jesus'], ['bible', ...FIND], ['walk', ...WALK]],
  stories: [['chapters', ...CHAPTERS], ['ark', ...ARK], ['road', 'Засвіти лампу за прочитаний розділ. І короткі ігри до книг Біблії', 'Light a lamp for each chapter you read, and play short games on every book'], ['growing', '12 коротких уроків про віру в Ісуса', '12 short lessons about faith in Jesus'], ['walk', ...WALK], ['sevenyears', 'Збережи зерно для голодних років: Буття 37–50', 'Store grain for the years of famine: Genesis 37–50'], ['nehemiahwall', 'Відбудуй мур Єрусалима: Неемії 1–6', 'Rebuild the wall of Jerusalem: Nehemiah 1–6']],
  paul: [['voyage', 'Проведи корабель Павла крізь бурю: гра за Діями 27', 'Guide Paul’s ship through the storm: a game on Acts 27'], ['timeline', 'Розстав події Біблії по порядку', 'Put the events of the Bible in order'], ['chapters', ...CHAPTERS], ['bible', ...FIND]],
  promise: [['timeline', 'Розстав події Біблії по порядку', 'Put the events of the Bible in order'], ['chapters', ...CHAPTERS], ['pytannia', ...ASK], ['growing', '12 коротких уроків про віру в Ісуса', '12 short lessons about faith in Jesus']],
  christiana: [['pilgrim', 'Перша частина: дорога Християнина до Небесного Міста', 'The first part: Christian’s road to the Celestial City'], ['koly', 'Коротка підтримка для тих, хто втратив близьку людину', 'Short help for those who have lost someone'], ['growing', '12 коротких уроків про віру в Ісуса', '12 short lessons about faith in Jesus'], ['bible', ...FIND]],
  timeline: [['promise', 'Знайди, де Новий Заповіт повертається до обітниці', 'Find where the New Testament takes up a promise'], ['paul', 'Чотири подорожі Павла на карті', 'Paul’s four journeys on a map'], ['road', 'Засвіти лампу за прочитаний розділ. І короткі ігри до книг Біблії', 'Light a lamp for each chapter you read, and play short games on every book'], ['ark', ...ARK], ['growing', '12 коротких уроків про віру в Ісуса', '12 short lessons about faith in Jesus'], ['tyndalegame', 'Як у трюмах кораблів везли перший друкований Новий Заповіт англійською', 'How ships carried the first printed English New Testament']],
  pairs: [['catechism', 'Обидва катехизиси повністю, з місцями з Біблії', 'Both catechisms in full, with their Bible references'], ['growing', '12 коротких уроків про віру в Ісуса', '12 short lessons about faith in Jesus'], ['bible', ...FIND]],
  pilgrim: [['christiana', 'Друга частина: дружина й сини вирушають слідом', 'The second part: his wife and sons follow him'], ['growing', '12 коротких уроків про віру в Ісуса', '12 short lessons about faith in Jesus'], ['pytannia', 'Мертві не воскресають? І ще 11 чесних запитань', 'Dead people don’t rise? And 11 more honest questions', '', '/pytannia/#risen'], ['bible', ...FIND], ['games', 'Ще одна гра за Буньяном і короткі ігри для тих, хто вчить англійську чи китайську', 'Another game after Bunyan, and short games for learners of English and Chinese'], ['walk', ...WALK], ['tyndalegame', 'Як у трюмах кораблів везли перший друкований Новий Заповіт англійською', 'How ships carried the first printed English New Testament']],
  vilni: [['counsel', '27 коротких біблійних уроків: звички, гнів, тривога, шлюб', '27 short Bible lessons on habits, anger, worry and marriage'], ['growing', '12 коротких уроків про віру в Ісуса', '12 short lessons about faith in Jesus'], ['koly', 'Якщо за цим стоїть горе: прості поради й слова, які можна сказати Богові', 'If grief stands behind it: simple advice and words to pray'], ['nedilia', 'Що буває на служінні і як відрізнити здорову церкву від небезпечної', 'What happens in a service, and how to tell a healthy church from a harmful one'], ['pytannia', ...ASK], ['library', 'Відео про боротьбу зі спокусою', 'Videos on fighting temptation', '', lib('topic=warfare')], ['topics', ...TOPIC]],
  counsel: [['vilni', 'Коли не можеш зупинитися: кроки на хвилину спокуси, безпечна відмова, план і допомога рідним', 'When you can’t stop: steps for the hard minute, quitting safely, a plan and help for families'], ['topics', ...TOPIC], ['growing', '12 коротких уроків про віру в Ісуса', '12 short lessons about faith in Jesus'], ['dary', 'Де послужити в церкві: 18 тверджень, порада тих, хто тебе знає, і одна справа на місяць', 'Where to serve in church: 18 statements, advice from people who know you, and one task for a month'], ['koly', 'Якщо в тебе горе: прості поради й слова, які можна сказати Богові', 'If you are grieving: simple advice and words to pray, in Ukrainian'], ['today', ...JOHN], ['bible', ...FIND]],
  line: [['workbook', 'Як самостійно розібрати уривок, крок за кроком', 'How to study a passage yourself, step by step'], ['growing', '12 коротких уроків для тих, хто щойно повірив', '12 short lessons for new believers'], ['udvoh', 'Дванадцять зустрічей для нового й зрілого вірянина', 'Twelve meetings for a new believer and a mature one'], ['dary', 'Де послужити в церкві: 18 тверджень, порада тих, хто тебе знає, і одна справа на місяць', 'Where to serve in church: 18 statements, advice from people who know you, and one task for a month'], ['today', ...JOHN], ['bible', ...FIND], ['sections', ...SECTIONS]],
  workbook: [['line', 'Вісім навичок вивчення Біблії з вправами й відповіддю одразу', 'Eight Bible study skills, with exercises that answer you at once'], ['topics', ...TOPIC], ['growing', '12 коротких уроків для тих, хто щойно повірив', '12 short lessons for new believers'], ['udvoh', 'Дванадцять зустрічей для нового й зрілого вірянина', 'Twelve meetings for a new believer and a mature one'], ['walk', ...WALK], ['today', ...JOHN], ['bible', ...FIND], ['sections', ...SECTIONS]],
  pytannia: [['start', ...START], ['apologetics', 'Уже віриш? Потренуйся відповідати на такі запитання', 'Already believe? Practice answering questions like these'], ['topics', ...TOPIC], ['bible', ...FIND], ['library', 'Відео про те, хто такий Ісус', 'Videos on who Jesus is', '', lib('topic=christ')], ['catechism', 'Короткі відповіді про основи віри', 'Short answers about the basics of the faith'], ['students', '', '', '签证、住房、安全和学习'], ['glossary', '', '', '四百个教会常用词，中文、英文、乌克兰文对照'], ['pilgrim', ...PILGRIM]],
  koly: [['vilni', 'Коли не можеш зупинитися: кроки на хвилину спокуси, безпечна відмова, план і допомога рідним', 'When you can’t stop: steps for the hard minute, quitting safely, a plan and help for families'], 
    ['dytyna', 'Для дорослих, поруч із якими сумує дитина. Дитячий психолог цих порад ще не перевіряв', 'For adults beside a grieving child. No child psychologist has checked it yet'],
    ['pytannia', 'Якщо Бог є, чому йде війна? Ще 11 чесних запитань', 'If God exists, why is there war? And 11 more honest questions', '', '/pytannia/#war'], ['library', 'Відео про страждання', 'Videos about suffering', '', lib('topic=suffering')], ['dokazy', 'Якщо війна пошкодила чи забрала дім', 'If the war damaged or took your home'], ['dopomoha', 'Якщо не вистачає грошей на життя', 'If there isn’t enough to live on'], ['rezume', 'Якщо потрібна робота', 'If you need work']],
  catechism: [['pairs', 'Гра: добери відповідь до запитання', 'A game: match the question with its answer'], ['topics', ...TOPIC], ['tulip', 'П’ять пунктів кальвінізму і відповіді на 32 складні вірші', 'The five points of Calvinism, with answers on 32 disputed verses'], ['doctrines', '30 вчень Біблії простими словами: від Писання до нового творіння', '30 teachings of the Bible in plain words, from Scripture to the new creation'], ['bible', ...FIND], ['today', ...JOHN], ['rodyna', 'Спокійні відповіді рідним, які не розуміють твоєї віри', 'Calm replies for a family that doesn’t understand your faith'], ['church', 'Готові запити до ШІ для уроку, вікторини чи оголошення', 'Ready-made AI prompts for a lesson, a quiz or an announcement']],
  plakaty: [['church', 'Готові запити до ШІ для уроку, вікторини чи оголошення', 'Ready-made AI prompts for a lesson, a quiz or an announcement'], ['susidy', 'Аркуші для друку: як навідувати сусідів, коли довго немає світла', 'Printable sheets for looking in on neighbours in long power cuts'], ['svitlo', 'План для церкви: що підготувати й що живити спочатку', 'A plan for a church: what to prepare and what to power first'], ['styles', 'Ідеї оформлення для біблійних відео, слайдів і обкладинок', 'Looks for Bible videos, slides and covers']],
  apologetics: [['pytannia', 'Чесні відповіді, які можна надіслати другові', 'Honest answers you can send to a friend'], ['topics', ...TOPIC], ['rodyna', 'Спокійні відповіді рідним, які не розуміють твоєї віри', 'Calm replies for a family that doesn’t understand your faith'], ['doctrines', '30 вчень Біблії простими словами: від Писання до нового творіння', '30 teachings of the Bible in plain words, from Scripture to the new creation'], ['istoria', 'П’ять запитань допоможуть розповісти, як Христос змінює твоє життя', 'Five questions to help you tell how Christ is changing your life'], ['growing', '12 коротких уроків про віру в Ісуса', '12 short lessons about faith in Jesus'], ['bible', ...FIND]],
  tulip: [['arminianism', 'Як погляд на благодать змінює проповідь, молитву й опіку про людей', 'How a view of grace changes preaching, prayer and care for people'], ['doctrines', '30 вчень Біблії простими словами: від Писання до нового творіння', '30 teachings of the Bible in plain words, from Scripture to the new creation'], ['workbook', 'Як самостійно розібрати уривок, крок за кроком', 'How to study a passage yourself, step by step'], ['catechism', 'Короткі відповіді про основи віри', 'Short answers about the basics of the faith'], ['bible', ...FIND]],
  doctrines: [['topics', ...TOPIC], ['tulip', 'П’ять пунктів кальвінізму і відповіді на 32 складні вірші', 'The five points of Calvinism, with answers on 32 disputed verses'], ['arminianism', 'Як погляд на благодать змінює проповідь, молитву й опіку про людей', 'How a view of grace changes preaching, prayer and care for people'], ['growing', '12 коротких уроків про віру в Ісуса', '12 short lessons about faith in Jesus'], ['catechism', 'Запитання й відповіді про основи віри, з віршами', 'Questions and answers on the basics of the faith, with verses'], ['glossary', '400 церковних слів українською, англійською та китайською', '400 church words in English, Ukrainian and Chinese'], ['dary', 'Де послужити в церкві: 18 тверджень, порада тих, хто тебе знає, і одна справа на місяць', 'Where to serve in church: 18 statements, advice from people who know you, and one task for a month'], ['pytannia', ...ASK], ['bible', ...FIND]],
  styles: [['church', 'Готові запити до ШІ для уроку, вікторини чи оголошення', 'Ready-made AI prompts for a lesson, a quiz or an announcement'], ['bible', ...FIND], ['plakaty', 'Одна потреба, один код: для дошки в церкві, укритті чи гуртожитку', 'One need, one code: for a board in a church, a shelter or a dorm']],
  church: [['styles', 'Ідеї оформлення для біблійних відео, слайдів і обкладинок', 'Looks for Bible videos, slides and covers'], ['bible', ...FIND], ['topics', ...TOPIC], ['plakaty', 'Одна потреба, один код: для дошки в церкві, укритті чи гуртожитку', 'One need, one code: for a board in a church, a shelter or a dorm'], ['dary', 'Де послужити в церкві: 18 тверджень, порада тих, хто тебе знає, і одна справа на місяць', 'Where to serve in church: 18 statements, advice from people who know you, and one task for a month'], ['svitlo', 'План на випадок відключення світла: що підготувати й що живити спочатку', 'A blackout plan: what to prepare and what to power first'], ['interpreter', ...SERMON], ['arminianism', 'Як погляд на благодать змінює проповідь, молитву й опіку про людей', 'How a view of grace changes preaching, prayer and care for people'], ['growing', '12 коротких уроків для тих, хто щойно повірив', '12 short lessons for new believers'], ['udvoh', 'Дванадцять зустрічей для нового й зрілого вірянина', 'Twelve meetings for a new believer and a mature one'], ['nedilia', 'Надішліть це гостям, які прийдуть уперше', 'Send this to guests who are coming for the first time', '', '/nedilia/#tserkvam'], ['rezume', 'Для людей у вашій церкві, які шукають роботу', 'For people in your church who are looking for work'], ['dopomoha', 'Для людей у вашій церкві, яким не вистачає грошей', 'For people in your church who are short of money'], ['susidy', 'Аркуші для друку: як навідувати сусідів, коли довго немає світла', 'Printable sheets for looking in on neighbours in long power cuts'], ['dzvinok', 'Набір для церкви: щотижневі дзвінки самотнім літнім людям', 'A kit for a church: weekly calls to lonely older people'], ['odesa30', 'Календар для тих, хто щойно приїхав, і для церкви, яка приймає родину', 'A calendar for people who have just arrived, and for a church welcoming a family'], ['doma', ...HOMESCHOOL]],
  svitlo: [['susidy', 'Аркуші для друку: як навідувати сусідів, коли довго немає світла', 'Printable sheets for looking in on neighbours in long power cuts'], ['den', 'Для родин: коли заряджати, готувати й прати, якщо світло вимикають за графіком', 'For families: when to charge, cook and wash clothes around the cuts'], ['church', 'Готові запити до ШІ для уроку, вікторини чи оголошення', 'Ready-made AI prompts for a lesson, a quiz or an announcement'], ['dopomoha', 'Для людей у вашій церкві, яким не вистачає грошей', 'For people in your church who are short of money'], ['interpreter', ...SERMON], ['voda', ...WATER]],
  den: [['susidy', 'Аркуші для друку: як навідувати сусідів, коли довго немає світла', 'Printable sheets for looking in on neighbours in long power cuts'], ['dopomoha', 'Виплати й субсидії, якщо вдома не вистачає грошей', 'Payments and subsidies if your family is short of money'], ['svitlo', 'План для церкви: що підготувати й що живити спочатку', 'A plan for a church: what to prepare and what to power first'], ['koly', 'Якщо зараз важко: прості поради й слова, які можна сказати Богові', 'If life is hard right now: simple advice and words to pray, in Ukrainian'], ['voda', ...WATER]],
  shahrai: [['dopomoha', 'Справжні виплати й субсидії: що може підійти й куди дзвонити', 'Genuine payments and subsidies: what may fit and where to call'], ['susidy', 'Аркуші для друку: як навідувати сусідів, коли довго немає світла', 'Printable sheets for looking in on neighbours in long power cuts'], ['dorosle', 'Гроші, житло й перша робота: інструкція для студентів', 'Money, housing and a first job: a manual for students']],
  susidy: [['dzvinok', 'Набір для церкви: щотижневі дзвінки самотнім літнім людям', 'A kit for a church: weekly calls to lonely older people'], ['den', 'Для родин: коли заряджати, готувати й прати, якщо світло вимикають за графіком', 'For families: when to charge, cook and wash clothes around the cuts'], ['svitlo', 'План для церкви: що підготувати й що живити спочатку', 'A plan for a church: what to prepare and what to power first'], ['dopomoha', 'Виплати й субсидії для сусідів, яким не вистачає грошей', 'Payments and subsidies for neighbours who are short of money'], ['zuby', 'Аркуш на стіну: коли стоматолог, окуліст та операція при катаракті безоплатні', 'A sheet for the wall: when the dentist, the eye doctor and cataract surgery are free'], ['voda', ...WATER]],
  odesa30: [['dopomoha', 'Виплати й субсидії, якщо вдома не вистачає грошей', 'Payments and subsidies if your family is short of money'], ['zuby', 'Болить зуб або загубилися окуляри: що безоплатно й куди йти в Одесі', 'Toothache or lost glasses: what is free and where to go in Odesa'], ['ukryttia', 'Тихі ігри на 10, 20 чи 40 хвилин для дітей від 3 років', 'Quiet games for 10, 20 or 40 minutes, for children from 3 up'], ['den', 'Для родин: коли заряджати, готувати й прати, якщо світло вимикають за графіком', 'For families: when to charge, cook and wash clothes around the cuts'], ['rezume', 'Допоможе скласти резюме й підготуватися до співбесіди', 'Helps you write a résumé and prepare for the interview'], ['voda', ...WATER]],
  detse: [['ukryttia', 'Тихі ігри на 10, 20 чи 40 хвилин для дітей від 3 років', 'Quiet games for 10, 20 or 40 minutes, for children from 3 up'], ['den', 'Для родин: коли заряджати, готувати й прати, якщо світло вимикають за графіком', 'For families: when to charge, cook and wash clothes around the cuts'], ['susidy', 'Аркуші для друку: як навідувати сусідів, коли довго немає світла', 'Printable sheets for looking in on neighbours in long power cuts']],
  ukryttia: [['detse', 'Які місця Одещини названо в повідомленні про тривогу й скільки до них від вас', 'Which places an Odesa alert post names, and how far they are from you'], ['den', 'Для родин: коли заряджати, готувати й прати, якщо світло вимикають за графіком', 'For families: when to charge, cook and wash clothes around the cuts'], ['odesa30', 'Календар для тих, хто щойно приїхав, і для церкви, яка приймає родину', 'A calendar for people who have just arrived, and for a church welcoming a family'], ['susidy', 'Аркуші для друку: як навідувати сусідів, коли довго немає світла', 'Printable sheets for looking in on neighbours in long power cuts']],
  kit: [['dytyna', 'Для дорослих, поруч із якими сумує дитина', 'For adults beside a grieving child'], ['dopomoha', 'Виплати для родини після смерті близької людини', 'Payments for a family after a death']],
  dytyna: [['kit', 'Для церкви: план групи підтримки для дорослих у горі', 'For a church: a plan for a support group for grieving adults'], ['dopomoha', 'Виплати для родини після смерті близької людини', 'Payments for a family after a death']],
  dzvinok: [['susidy', 'Аркуші для друку: як навідувати сусідів, коли довго немає світла', 'Printable sheets for looking in on neighbours in long power cuts'], ['shahrai', 'Десять повідомлень і дзвінків для вправи: які справжні, а які від шахраїв', 'Ten messages and calls to practise on: which are genuine and which are scams'], ['dopomoha', 'Виплати й субсидії для людей, яким не вистачає грошей', 'Payments and subsidies for people who are short of money'], ['zuby', 'Катаракта, протези, зубний біль: що безоплатно для літньої людини', 'Cataracts, dentures, toothache: what is free for an older person'], ['dary', 'Де послужити в церкві: 18 тверджень, порада тих, хто тебе знає, і одна справа на місяць', 'Where to serve in church: 18 statements, advice from people who know you, and one task for a month']],
  voda: [['susidy', 'Аркуші для друку: як навідувати сусідів, коли довго немає світла', 'Printable sheets for looking in on neighbours in long power cuts'], ['den', 'Для родин: коли заряджати, готувати й прати, якщо світло вимикають за графіком', 'For families: when to charge, cook and wash clothes around the cuts'], ['dopomoha', 'Виплати й субсидії, якщо вдома не вистачає грошей', 'Payments and subsidies if your family is short of money']],
  glossary: [['doctrines', '30 вчень Біблії простими словами: від Писання до нового творіння', '30 teachings of the Bible in plain words, from Scripture to the new creation'], ['topics', ...TOPIC], ['interpreter', ...SERMON], ['bible', ...FIND], ['growing', 'Короткі уроки, де пояснено 42 із цих слів', '42 of these words, explained inside short lessons', '', '/growing/#words'], ['chinese', 'Безкоштовний курс китайської', 'A free Chinese course'], ['pytannia', '', '', ASK[2]]],
  interpreter: [['bible', ...FIND], ['library', 'Відео на будь-який уривок Біблії українською та англійською', 'Videos on any Bible passage, in Ukrainian and English', '', lib('')], ['catechism', 'Основи віри українською та англійською', 'The basics of the faith in Ukrainian and English'], ['church', 'Готові запити до ШІ для уроку, вікторини чи оголошення', 'Ready-made AI prompts for a lesson, a quiz or an announcement'], ['svitlo', 'План на випадок відключення світла: що підготувати й що живити спочатку', 'A blackout plan: what to prepare and what to power first'], ['styles', 'Ідеї оформлення для біблійних відео, слайдів і обкладинок', 'Looks for Bible videos, slides and covers']],
  napriam: [ // practical pages only
    ['dorosle', 'Гроші, житло й перша робота: інструкція для студентів', 'Money, housing and a first job: a manual for students'], ['rezume', 'Допоможе скласти резюме й підготуватися до співбесіди', 'Helps you write a résumé and prepare for an interview'], ['english', 'Безкоштовний курс англійської від A0 до C2', 'A free English course for Ukrainian speakers'], ['chytannia', 'Шість коротких текстів, щоб читати уважніше', 'Six short texts to practise careful reading'], ['dopomoha', 'Якщо не вистачає грошей на життя', 'If there isn’t enough to live on']],
  chytannia: [ // practical pages only, here and in the next two
    ['uroky', 'Для вчителів: тихі заняття по 15 хвилин без інтернету', 'For teachers: quiet 15-minute lessons without internet'], ['klub', 'Для церкви: шість готових занять, щоб допомагати дітям з уроками', 'For a church: six ready sessions for a homework club'], ['shahrai', 'Десять повідомлень і дзвінків: які з них шахрайські?', 'Ten messages and calls: which ones are scams?'], ['napriam', 'Студентам: які завдання бере на себе ШІ й куди рухатися далі', 'For students: which tasks AI takes on, and where to go from there'], ['dorosle', 'Гроші, житло й перша робота: інструкція для студентів', 'Money, housing and a first job: a manual for students'], ['english', 'Безкоштовний курс англійської від A0 до C2', 'A free English course for Ukrainian speakers']],
  klub: [['chytannia', 'Для 7–11 класу: шість коротких текстів, щоб читати уважніше', 'For teenagers: six short texts to practise careful reading'], ['uroky', 'Для вчителів: тихі заняття по 15 хвилин без інтернету', 'For teachers: quiet 15-minute lessons without internet'], ['svitlo', 'План на випадок відключення світла: що підготувати й що живити спочатку', 'A blackout plan: what to prepare and what to power first']],
  uroky: [['chytannia', 'Для 7–11 класу: шість коротких текстів, щоб читати уважніше', 'For teenagers: six short texts to practise careful reading'], ['klub', 'Для церкви: шість готових занять, щоб допомагати дітям з уроками', 'For a church: six ready sessions for a homework club'], ['ukryttia', 'Тихі ігри на 10, 20 чи 40 хвилин для дітей від 3 років', 'Quiet games for 10, 20 or 40 minutes, from age 3'], ['den', 'Для родин: коли заряджати, готувати й прати, якщо світло вимикають за графіком', 'For families: when to charge, cook and wash clothes around the cuts']],
  bible: [['topics', ...TOPIC], ['doctrines', '30 вчень Біблії простими словами: від Писання до нового творіння', '30 teachings of the Bible in plain words, from Scripture to the new creation'], ['tulip', 'П’ять пунктів кальвінізму і відповіді на 32 складні вірші', 'The five points of Calvinism, with answers on 32 disputed verses'], ['library', 'Відео на будь-який уривок Біблії українською та англійською', 'Videos on any Bible passage, in Ukrainian and English', '', lib('')], ['growing', '12 коротких уроків для тих, хто щойно повірив', '12 short lessons for new believers'], ['today', ...JOHN]],
  dorosle: [['napriam', 'Які завдання твоєї професії бере на себе ШІ й куди рухатися далі', 'Which tasks in your field AI takes on, and where to go from there'], ['chytannia', 'Оголошення про оренду, підозріле SMS і ще чотири тексти, щоб читати уважніше', 'A rental ad, a suspicious text message and four more texts for careful reading'], ['silly', 'Перерва: гра про угоду, яку ніхто не читає', 'Take a break: a game about the agreement nobody reads', '', l => '/silly/terms-and-conditions-the-game/' + (l === 'uk' ? 'uk/' : '')], ['rezume', 'Допоможе скласти резюме й підготуватися до співбесіди', 'Helps you write a résumé and prepare for the interview'], ['dopomoha', 'Виплати й субсидії, якщо вдома не вистачає грошей', 'Payments and subsidies if your family is short of money'], ['zuby', 'Стоматолог і окуліст: за що студентові не треба платити', 'Dentist and eye doctor: what a student doesn’t have to pay for'], ['koly', 'Якщо зараз важко: прості поради й слова, які можна сказати Богові', 'If life is hard right now: simple advice and words to pray, in Ukrainian'], ['english', 'Безкоштовний курс англійської від A0 до C2', 'A free English course for Ukrainian speakers']],
  doma: [['books', 'Безкоштовні книжки для читання вголос', 'Free books for reading aloud'], ['english', 'Безкоштовний курс англійської від A0 до C2', 'A free English course for Ukrainian speakers'], ['games', 'Ігри зі словами та за уривками Біблії', 'Word games and games on Bible passages'], ['ark', ...ARK], ['chapters', ...CHAPTERS]],
  library: [['bible', ...FIND], ['growing', '12 коротких уроків для тих, хто щойно повірив', '12 short lessons for new believers'], ['today', ...JOHN], ['pytannia', ...ASK], ['topics', ...TOPIC], ['counsel', 'Коротка допомога з Біблії: тривога, гнів, прощення, шлюб, діти, звички', 'Short Bible lessons on worry, anger, forgiveness, marriage, children and habits']],
  books: [['today', ...JOHN], ['ark', ...ARK], ['english', 'Безкоштовний курс англійської від A0 до C2', 'A free English course for Ukrainian speakers'], ['doma', ...HOMESCHOOL]],
  english: [['today', 'Короткий уривок з Біблії на кожен день українською та англійською', ''], ['level', ...LEVEL], ['silly', 'Тридцять жартівливих ігор англійською, у яких немає жодного сенсу', '', '', '/silly/?l=en'], ['chinese', 'Безкоштовний курс китайської з поясненнями українською', ''], ['rezume', 'Допоможе скласти резюме й підготуватися до співбесіди', ''], ['dorosle', 'Гроші, житло й перша робота: інструкція для студентів', ''], ['napriam', 'Студентам: які завдання бере на себе ШІ й куди рухатися далі', ''], ['games', 'Дві пригоди за книжками Джона Буньяна й ігри зі словами', '']],
  tv: [['games', 'Для одного гравця: слова, загадки й пригоди просто в браузері', 'For one player: words, puzzles and adventures in your browser'], ['level', ...LEVEL]],
  games: [['growing', '12 коротких уроків для тих, хто щойно повірив', '12 short lessons for new believers'], ['pytannia', ...ASK], ['english', 'Безкоштовний курс англійської від A0 до C2', 'A free English course for Ukrainian speakers'], ['chinese', 'Безкоштовний курс китайської від A0 до C2', 'A free Chinese course from A0 to C2'], ['level', ...LEVEL], ['doma', ...HOMESCHOOL]],
  'chinese-club': [['chinese', 'Безкоштовний курс китайської від A0 до C2', 'A free Chinese course from A0 to C2'], ['games', 'Слова, загадки й пригоди просто в браузері', 'Word games, puzzles and adventures in your browser']],
  skinia: [['english', 'Безкоштовний курс англійської від A0 до C2', 'A free English course for Ukrainian speakers'], ['games', 'Слова, загадки й пригоди просто в браузері', 'Word games, puzzles and adventures in your browser']],
  club: [['level', ...LEVEL], ['silly', 'Три жартівливі гри простою англійською, щоб розговоритися разом', 'Three joke games in simple English, to get a group talking', '三个简单的英语小游戏，适合大家一起开口说英语', '/silly/?l=en#group'], ['pytannia', ...ASK], ['start', ...START], ['english', 'Безкоштовний курс англійської від A0 до C2', 'A free English course for Ukrainian speakers'], ['students', '', '', '签证、住房、安全和学习']],
  level: [['english', 'Безкоштовний курс англійської від A0 до C2', 'A free English course for Ukrainian speakers'], ['chinese', 'Безкоштовний курс китайської від A0 до C2', 'A free Chinese course from A0 to C2']],
  chinese: [['english', 'Безкоштовний курс англійської від A0 до C2', 'A free English course for Ukrainian speakers'], ['glossary', '400 церковних слів українською, англійською та китайською', '400 church words in English, Ukrainian and Chinese'], ['today', ...JOHN], ['games', 'Дві пригоди за книжками Джона Буньяна й ігри зі словами', 'Two adventures after John Bunyan’s books, and word games'], ['level', ...LEVEL]],
};
const HEAD = { uk: 'Куди далі', en: 'Where to go next', zh: '接下来' }, AT = { uk: 0, en: 1, zh: 2 };
// These have a page for each language (tools/twins.mjs, topics.py, english/course/build.py): English under en/, or Ukrainian under uk/
const EN_AT = ['topics', 'koly', 'catechism', 'chytannia', 'klub', 'uroky', 'english'], UK_AT = ['books', 'styles'];
const page = document.currentScript.dataset.page, R = document.documentElement;
const lang = () => (/^zh/.test(R.lang) ? 'zh' : R.lang === 'uk' ? 'uk' : 'en');
const keep = l => { try { localStorage.setItem('site-lang', l); } catch {} };

/* ---------- language ---------- */
{
  let before;
  document.addEventListener('click', e => {
    before = lang();
    const a = e.target.closest?.('a[href]');
    if (a && a.origin === location.origin && /^\/(rezume|dokazy|dopomoha|zuby-ochi)\/$/.test(a.pathname)) a.search = before === 'uk' ? '' : '?l=en';
    // Leaving for another page: take the language along. Ukrainian is the default, so it only counts if the browser is Ukrainian too.
    if (a && a.origin === location.origin && a.pathname !== location.pathname && (before !== 'uk' || /^(uk|ru)/i.test(navigator.language))) keep(before);
  }, true);
  document.addEventListener('click', () => setTimeout(() => { if (lang() !== before) keep(lang()); }));
}

/* ---------- where to go next ---------- */
const foot = document.querySelector('footer') || document.querySelector('[data-next]');
if (NEXT[page] && foot) {
  const css = document.createElement('style');
  css.textContent = '.nextstep{margin-bottom:30px}.nextstep h2{margin:0 0 6px}.nextstep ul{list-style:none!important;margin:0!important;padding:0!important;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:4px 32px}.nextstep summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:600}.nextstep li{margin:0!important;padding:8px 0!important;max-width:none}.nextstep a{color:inherit;font-weight:600;text-decoration:underline;text-underline-offset:4px;display:inline-block;padding:4px 0}.nextstep span{display:block}@media print{.nextstep{display:none}}';
  document.head.append(css);
  const nav = document.createElement('nav'), box = ['in', 'wrap'].find(c => foot.querySelector(':scope>.' + c));
  const draw = () => {
    const l = lang(), i = AT[l];
    nav.setAttribute('aria-label', HEAD[l]);
    const all = NEXT[page].filter(x => x[1 + i]).map(x => {
      const n = NAME[x[0]], to = (typeof x[4] === 'function' ? x[4](l) : x[4] || n[0]) + (l !== 'uk' && EN_AT.includes(x[0]) ? 'en/' : l === 'uk' && UK_AT.includes(x[0]) ? 'uk/' : '');
      return `<li><a href="${to.replace(/&$/, '')}">${n[1 + i] || n[2]}</a><span>${x[1 + i]}</span></li>`;
    }), few = all.length > 7 ? 6 : all.length;   // a long list shows six; the others open with a tap
    nav.innerHTML = `<div class="${box || ''}" style="display:block"><h2>${HEAD[l]}</h2><ul>${all.slice(0, few).join('')}</ul>${all.length > few ? `<details><summary>${{ uk: 'Показати ще', en: 'Show more', zh: '更多' }[l]} (${all.length - few})</summary><ul>${all.slice(few).join('')}</ul></details>` : ''}</div>`;
  };
  nav.className = 'nextstep';
  draw();
  foot.prepend(nav);
  new MutationObserver(draw).observe(R, { attributes: true, attributeFilter: ['lang'] });
}

/* ---------- videos on a Bible chapter ---------- */
const BOOKS = 'Genesis,Exodus,Leviticus,Numbers,Deuteronomy,Joshua,Judges,Ruth,1 Samuel,2 Samuel,1 Kings,2 Kings,1 Chronicles,2 Chronicles,Ezra,Nehemiah,Esther,Job,Psalm,Proverbs,Ecclesiastes,Song of Solomon,Isaiah,Jeremiah,Lamentations,Ezekiel,Daniel,Hosea,Joel,Amos,Obadiah,Jonah,Micah,Nahum,Habakkuk,Zephaniah,Haggai,Zechariah,Malachi,Matthew,Mark,Luke,John,Acts,Romans,1 Corinthians,2 Corinthians,Galatians,Ephesians,Philippians,Colossians,1 Thessalonians,2 Thessalonians,1 Timothy,2 Timothy,Titus,Philemon,Hebrews,James,1 Peter,2 Peter,1 John,2 John,3 John,Jude,Revelation'.split(',');
let chapters;
window.siteVideos = async () => {
  window.siteTopics?.();
  const all = [...document.querySelectorAll('[data-verse]:empty')];
  if (!all.length) return;
  try { chapters ||= await fetch('/bible/chapters.json').then(r => (r.ok ? r.json() : {})); } catch { return; }
  for (const el of all) {
    const m = el.dataset.verse.match(/^(.+) (\d+):/), b = m ? BOOKS.indexOf(m[1].replace('Psalms', 'Psalm').replace('Song of Songs', 'Song of Solomon')) + 1 : 0, n = b && (chapters[b + '.' + m[2]] || [0, 0]);
    if (!n || el.firstChild) continue;
    const uk = lang() === 'uk', link = (l, k, t) => (n[k] ? [`<a href="${LIB}${l}&book=${b}&ch=${m[2]}" style="color:inherit">${t}</a> (${n[k]})`] : []);
    const videos = n[0] + n[1] ? (uk ? 'Відео й подкасти про цей розділ Біблії: ' : 'Videos and podcasts on this Bible chapter: ') + [...link('uk', 0, uk ? 'українською' : 'in Ukrainian'), ...link('en', 1, uk ? 'англійською' : 'in English')].join(', ') + '. ' : '';
    const song = page === 'chapters' && n[2] ? `${uk ? 'Пісня за цим розділом (англійською)' : 'A song on this chapter'}: <a href="https://youtu.be/${n[2][0]}" target="_blank" rel="noopener" style="color:inherit">${uk ? '«' : '“'}${n[2][1].replace(/&/g, '&amp;').replace(/</g, '&lt;')}${uk ? '»' : '”'}</a>.<br>` : '';
    const at = `${BOOKS[b - 1].replace('Psalm', 'Psalms').replace('Solomon', 'Songs').toLowerCase().replace(/ /g, '-')}-${m[2]}`;
    const read = page === 'chapters' || page === 'sections' ? '' : `<a href="/chapters/${at}/${uk ? '' : 'en/'}" style="color:inherit">${uk ? 'Коротке читання на цей розділ' : 'A short reading on this chapter'}</a>. `;
    el.innerHTML = song + read + videos + `<a href="/bible/#${at}" style="color:inherit">${uk ? 'Усе про цей розділ' : 'Everything on this chapter'}</a>`;
    el.hidden = false;
  }
};
window.siteVideos();

/* ---------- the topics of a lesson, a question or a doctrine ---------- */
// <p data-topic="/counsel/#anger" hidden></p> becomes "Topic: Anger and words", from topics/map.json (written by tools/topics.py).
// On the pages in TALKS every article gets such a line at its end by itself.
const TALKS = { pytannia: 'article.talk', apologetics: 'article.talk', koly: 'article.room' };
let topics;
window.siteTopics = async () => {
  for (const a of document.querySelectorAll(TALKS[page] || '[data-none]')) {
    if (!a.id || a.querySelector('[data-topic]')) continue;
    const p = Object.assign(document.createElement('p'), { className: 'in', hidden: true });
    p.dataset.topic = `/${page}/#${a.id}`; p.style.paddingBlock = '14px';
    a.append(p);
  }
  const all = [...document.querySelectorAll('[data-topic]')], l = lang();
  if (!all.length) return;
  try { topics ||= await fetch('/topics/map.json').then(r => (r.ok ? r.json() : Promise.reject())); } catch { return; }
  for (const el of all) {
    const ids = (l === 'zh' ? 0 : topics.at[el.dataset.topic]) || [];   // the topic pages are in Ukrainian and English
    el.hidden = !ids.length;
    el.innerHTML = ids.length ? (l === 'uk' ? 'Більше на тему: ' : 'More on this topic: ') + ids.map(i => `<a href="/topics/${i}/${l === 'uk' ? '' : 'en/'}" style="color:inherit">${topics.names[i][AT[l]]}</a>`).join(', ') : '';
  }
};
window.siteTopics();
new MutationObserver(() => window.siteTopics()).observe(R, { attributes: true, attributeFilter: ['lang'] });

/* ---------- music ---------- */
// A switch for quiet music. The tunes are in /music.js and /audio; a page in this list needs a line there too.
const TUNED = ['home', 'today', 'chapters', 'sections', 'road', 'paul', 'timeline', 'pairs'];
if (TUNED.includes(page)) { const s = Object.assign(document.createElement('script'), { src: '/music.js' }); s.dataset.page = page; document.head.append(s); }

/* ---------- visits ---------- */
// Only after the page has opened, so that a slow connection never keeps anyone waiting for it (the blackout pages above all).
const visits = () => setTimeout(() => document.head.append(Object.assign(document.createElement('script'), { src: '/count.js' })));
document.readyState === 'complete' ? visits() : addEventListener('load', visits);
}
