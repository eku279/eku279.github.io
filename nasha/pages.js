/* The pages a church can choose from. [code, address, colour, light colour, question uk, question en, name uk, name en, what it is uk, what it is en]
   A code stands in links and printed QR codes: never change it, never give an old one to another page, never delete a line that people may have printed. */
window.SHELF = [
  [['Про віру', 'About faith'], [
    ['ne', '/nedilia/', '#24698a', '#fff3c4', 'Уперше в церкві?', 'First time in church?', 'Моя перша неділя', 'My first Sunday', 'Що буває на служінні та як розпізнати здорову церкву', 'What happens in a service, and how to recognize a healthy church'],
    ['st', '/start/', '#1f5a3f', '#f4c443', 'З чого почати читати Біблію?', 'Where to start reading the Bible?', 'З чого почати', 'Where to start', 'Короткі шляхи для тих, хто відкриває її вперше', 'Short paths for people opening it for the first time'],
    ['py', '/pytannia/', '#146463', '#f6cf35', 'Є питання до Бога?', 'Questions for God?', 'Розмова на кухні', 'Kitchen Talk', '12 чесних запитань про війну, науку, церкву та Ісуса', '12 honest questions about war, science, the church and Jesus'],
    ['gr', '/growing/', '#1d6338', '#f4c443', 'Віра в Христа для тебе нова?', 'Is faith in Christ new to you?', 'Рости у Христі', 'Growing in Christ', '12 коротких уроків для тих, хто щойно повірив', '12 short lessons for new believers'],
    ['td', '/today/', '#7a4a1e', '#ffe2a8', 'Маєш п’ять хвилин на Біблію?', 'Five minutes for the Bible?', 'Слово на сьогодні', 'Today’s reading', 'Невеликий уривок з Євангелія від Івана й молитви на кожен день', 'A short passage from the Gospel of John and prayers for each day'],
    ['tp', '/topics/', '#3f3a8c', '#ffd98a', 'Що Біблія каже про це?', 'What does the Bible say about it?', 'Знайти за темою', 'Find by topic', '39 тем: що прочитати, уроки, запитання й відео', '39 topics: readings, lessons, questions and videos'],
    ['ro', '/rodyna/', '#a24a2a', '#ffe0c2', 'Рідні не розуміють твоєї віри?', 'Does your family not understand your faith?', 'Нова віра, та сама родина', 'New faith, same family', 'Спокійні відповіді на те, що кажуть удома', 'Calm replies to what people say at home'],
    ['do', '/doctrines/', '#28456b', '#ffe08a', 'У що вірять християни?', 'What do Christians believe?', 'У що вірять християни', 'What Christians believe', '30 вчень Біблії простими словами', '30 teachings of the Bible in plain words'],
    ['wo', '/workbook/', '#6b2f52', '#ffd3e0', 'Як розібрати уривок самостійно?', 'How do you study a passage yourself?', 'Як читати уривок Біблії', 'How to read a Bible passage', 'Шість кроків на трьох прикладах', 'Six steps, with three examples'],
    ['ap', '/apologetics/', '#7b2d26', '#ffd9a0', 'Питають, чому ти віриш?', 'Do people ask why you believe?', 'Готові відповісти', 'Ready to answer', '21 розмова для тренування', '21 conversations to practise'],
    ['da', '/dary/', '#0f5f57', '#ffe29a', 'Де мені послужити?', 'Where can I serve?', 'Твій дар для церкви', 'Your gift for the church', '18 тверджень, порада друзів і одна справа на місяць', '18 statements, advice from friends and one task for a month'],
    ['ca', '/catechism/', '#4a3a78', '#f1d58c', 'Шукаєш катехизис українською?', 'Looking for a Reformed catechism?', 'Реформатські катехизиси', 'Two Reformed catechisms', 'Короткі запитання й відповіді з місцями з Біблії', 'Short questions and answers with Bible references'],
    ['tu', '/tulip/', '#8a5a12', '#fff0c4', 'Чи спасіння повністю від благодаті?', 'Is salvation all of grace?', 'Благодать від початку до кінця', 'Grace from first to last', 'П’ять пунктів кальвінізму й 32 складні вірші', 'The five points of Calvinism and 32 disputed verses']]],
  [['Коли важко', 'When life is hard'], [
    ['ko', '/koly/', '#96394a', '#f7d8bf', 'Важко на душі?', 'Heavy heart?', 'Коли болить', 'When it hurts', 'Втрата, самотність, безсоння, страх: прості поради й слова молитви', 'Loss, loneliness, sleepless nights and fear: simple advice and words to pray'],
    ['wf', '/vira/', '#0f3342', '#f3e3b8', 'Важко вірити?', 'Is it hard to believe?', 'Коли віра хитається', 'When faith wavers', 'Вісім причин, для кожної уривок, молитва й один крок', 'Eight reasons, each with a passage, a prayer and one step'],
    ['co', '/counsel/', '#365a8c', '#ffe6b0', 'Гнів, тривога, провина?', 'Anger, worry, guilt?', 'Одягнути нове', 'Put on the new', '27 коротких біблійних уроків', '27 short Bible lessons'],
    ['vi', '/vilni/', '#1f5a6e', '#ffd9a0', 'Не можеш зупинитися?', 'Can’t stop?', 'Справді вільні', 'Free indeed', 'Залежність: кроки на важку хвилину, план і допомога рідним', 'Addiction: steps for a hard minute, a plan and help for families'],
    ['dy', '/dytyna/', '#5b5a9c', '#ffe3b8', 'Поруч сумує дитина?', 'Is a child near you grieving?', 'Коли дитина сумує', 'When a child grieves', 'Для батьків і вчителів недільної школи', 'For parents and Sunday school teachers']]],
  [['Щоденна допомога', 'Everyday help'], [
    ['dp', '/dopomoha/', '#0f5f57', '#bfe6dc', 'Не вистачає грошей?', 'Short of money?', 'Яка допомога мені належить?', 'What help am I entitled to?', 'Які виплати можуть підійти, куди дзвонити і що сказати', 'Which payments may fit, where to call and what to say'],
    ['zu', '/zuby-ochi/', '#17488f', '#dfe9f8', 'Болить зуб? Погано бачиш?', 'Toothache? Poor sight?', 'Зуби й очі', 'Teeth and eyes', 'Що безоплатно і що робити, якщо просять гроші', 'What is free, and what to do if you are asked to pay'],
    ['rz', '/rezume/', '#5a4a1c', '#ffe9a8', 'Потрібна робота?', 'Need a job?', 'Резюме разом', 'A résumé, together', 'Скласти резюме й підготуватися до співбесіди', 'Write a résumé and get ready for the interview'],
    ['dn', '/den/', '#a5472d', '#ffdf94', 'Вимикають світло?', 'Power cuts?', 'План дня за світлом', 'Plan your day around the power', 'Коли заряджати, готувати, прати й набирати воду', 'When to charge, cook, wash and fill water bottles'],
    ['sh', '/shahrai/', '#44306b', '#ffd6e4', 'Дзвонять «з банку»?', 'A call “from the bank”?', 'Це шахраї?', 'Is this a scam?', 'Десять повідомлень і дзвінків для тренування', 'Ten practice messages and calls'],
    ['ob', '/oblik/', '#3c4a34', '#e9e6b0', 'Скоро 18 чи 25?', 'Nearly 18 or 25?', 'Скоро 18, скоро 25', 'Nearly 18, nearly 25', 'Військовий облік по порядку', 'Military registration, step by step'],
    ['vo', '/voda/', '#0c5d86', '#c9ecf7', 'Де в Одесі набрати води?', 'Where to get water in Odesa?', 'Питна вода в Одесі', 'Drinking water in Odesa', 'Міські бювети й запас води вдома', 'City pump rooms and water to keep at home'],
    ['o3', '/odesa/30/', '#8a4b2a', '#ffe4b5', 'Щойно евакуювалися в Одесу?', 'Just evacuated to Odesa?', 'Перші 30 днів в Одесі', 'Your first 30 days in Odesa', 'Що зробити спершу, а що може почекати', 'What to do first, and what can wait'],
    ['am', '/odesa/103/', '#a8141b', '#ffd83d', 'Швидка, а ви не говорите українською?', 'Need an ambulance but no Ukrainian?', 'Як викликати швидку', 'Calling an ambulance', 'Фрази для іноземців, також китайською', 'Words for foreigners, in Chinese too'],
    ['za', '/odesa/deposit/', '#0c5559', '#fffdf4', 'Власник не повертає заставу?', 'Landlord keeping your deposit?', 'Поверніть свою заставу', 'Get your deposit back', 'Для студентів-іноземців в Одесі, також китайською', 'For foreign students in Odesa, in Chinese too']]],
  [['Діти, навчання, молодь', 'Children, learning, young people'], [
    ['bk', '/books/', '#92550f', '#fff1c9', 'Що почитати малечі?', 'What to read to little ones?', 'Біблійні книжки з малюнками', 'Bible picture books', 'Біблійні історії для дітей 4–7 років', 'Bible stories for ages 4 to 7'],
    ['uk', '/ukryttia/', '#2b3f73', '#ffe08a', 'Чим зайняти дітей в укритті?', 'What can children do in the shelter?', 'Ігри в укритті', 'Games for the shelter', 'Тихі ігри на 10, 20 чи 40 хвилин', 'Quiet games for 10, 20 or 40 minutes'],
    ['fw', '/simia/', '#48291c', '#f3dbac', 'Як молитися з дітьми?', 'How can we pray with our children?', 'Сімейне богослужіння', 'Family worship', 'Чотирнадцять вечорів з Євангелієм від Луки', 'Fourteen evenings in Luke’s Gospel'],
    ['sl', '/shliakh/', '#241748', '#ffc933', 'Думаєш про навчання вдома?', 'Thinking about homeschooling?', 'Від колиски до вісімнадцяти', 'From the cradle to eighteen', 'Чого вчити рік за роком, від народження до 18', 'What to teach year by year, from birth to 18'],
    ['cy', '/chytannia/', '#b23c22', '#ffe9d6', 'Важко вчитатися в текст?', 'Hard to follow a text?', 'Вчитайся', 'Read closely', 'Тренажер читання для підлітків', 'Reading practice for teenagers'],
    ['en', '/english/', '#1d5fa8', '#ffe36e', 'Потрібна англійська?', 'Need English?', 'Англійська з нуля', 'English from zero', 'Курс від A0 до C2 з поясненнями українською', 'A course from A0 to C2 for Ukrainian speakers'],
    ['na', '/napriam/', '#184a45', '#ffd37a', 'Ким бути, коли є ШІ?', 'What to become in the age of AI?', 'Свій напрям', 'Find your direction', 'Для студентів: 15 напрямів і план на місяць', 'For students: 15 fields and a plan for a month'],
    ['ds', '/dorosle/', '#6a3d7d', '#ffe0a3', 'Вперше живеш самостійно?', 'Living on your own for the first time?', 'Доросле життя', 'Adult life', 'Гроші, житло, перша робота, здоров’я', 'Money, housing, a first job, health']]],
  [['Для служителів', 'For those who serve'], [
    ['nr', '/narody/', '#2b3a78', '#f6d27a', 'За який народ помолитися?', 'Which people can we pray for?', 'Народи, які ще не чули', 'Peoples who haven’t heard', 'Чотирнадцять недосягнутих народів, по одному на день', 'Fourteen unreached peoples, one for each day'],
    ['ch', '/church/', '#8f1f27', '#f4b93a', 'Готуєш урок чи оголошення?', 'Preparing a lesson or an announcement?', 'ШІ-помічник для церкви', 'AI helper for your church', 'Готові запити до ШІ й перевірка перед показом', 'Ready-made AI prompts and a check before you share'],
    ['ud', '/udvoh/', '#14482c', '#f4c443', 'Зустрічаєшся з новим вірянином?', 'Meeting with a new believer?', 'Удвох над Біблією', 'Two people, one Bible', 'Дванадцять зустрічей: уривок, запитання, крок, молитва', 'Twelve meetings: a passage, questions, a step, a prayer'],
    ['in', '/interpreter/', '#3f5f8a', '#ffd8c7', 'Перекладаєш проповідь?', 'Interpreting a sermon?', 'Помічник перекладача проповіді', 'Sermon interpreter’s helper', 'Вірші й церковні слова двома мовами', 'Verses and church words in two languages'],
    ['dz', '/dzvinok/', '#2340a8', '#ffe08a', 'Хто подзвонить самотнім?', 'Who will call the lonely?', 'Дзвінок щочетверга', 'A call every Thursday', 'Усе для щотижневих дзвінків літнім людям', 'All you need for weekly calls to older people'],
    ['ve', '/veteran/', '#43264f', '#ffd35c', 'Як зустріти ветерана?', 'How do you welcome a veteran?', 'Місце для ветерана', 'A seat for a veteran', 'Перші хвилини, слова, зала, план на місяць', 'The first minutes, words, the building, a month’s plan'],
    ['di', '/dity/', '#14264a', '#ffc52e', 'Починаєте дитяче служіння?', 'Starting a children’s ministry?', 'Дитяче служіння з нуля', 'Children’s ministry from scratch', 'Безпека, помічники, година з дітьми, аркуші для друку', 'Safety, helpers, an hour with the children, sheets to print'],
    ['sv', '/svitlo/', '#371d3c', '#ffe3a3', 'Служіння без світла?', 'A service without power?', 'Церква без світла', 'Church without power', 'План на випадок відключення', 'A plan for power cuts']]]
];
window.SETS = [
  [['Для гостей', 'For visitors'], ['ne', 'py', 'st', 'ko', 'td']],
  [['Для нових вірян', 'For new believers'], ['gr', 'td', 'wo', 'ro', 'do', 'da']],
  [['Допомога людям поруч', 'Help for neighbours'], ['ko', 'dp', 'zu', 'rz', 'dn', 'sh']],
  [['Для родин', 'For families'], ['bk', 'uk', 'dy', 'sl', 'fw', 'en', 'ko']]
];
