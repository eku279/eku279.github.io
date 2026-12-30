// Sources by line in MAINTAINING.md. Punctuation follows the quoted passages.
const verses = [
  [
    "Буття 1:27",
    "Genesis 1:27",
    "І Бог на Свій образ людину створив, на образ Божий її Він створив, як чоловіка та жінку створив їх.",
    "God created man in His own image, in the image of God He created him; male and female He created them."
  ],
  [
    "Римлян 6:23",
    "Romans 6:23",
    "Бо заплата за гріх смерть, а дар Божий вічне життя в Христі Ісусі, Господі нашім!",
    "For the wages of sin is death, but the free gift of God is eternal life in Christ Jesus our Lord."
  ],
  [
    "1 Коринтян 15:3–4",
    "1 Corinthians 15:3–4",
    "…Христос був умер ради наших гріхів за Писанням, і що Він був похований, і що третього дня Він воскрес за Писанням",
    "…Christ died for our sins according to the Scriptures, and that He was buried, and that He was raised on the third day according to the Scriptures"
  ],
  [
    "Івана 3:16",
    "John 3:16",
    "Так бо Бог полюбив світ, що дав Сина Свого Однородженого, щоб кожен, хто вірує в Нього, не згинув, але мав життя вічне.",
    "For God so loved the world, that He gave His only begotten Son, that whoever believes in Him shall not perish, but have eternal life."
  ]
];

const gospel = [
  ['Бог створив нас, щоб ми були з Ним.', 'God made us to be with Him.'],
  ['Ми відвернулися від Бога й згрішили. Гріх веде до смерті та Божого суду.', 'We turned away from God and sinned. Sin leads to death and God’s judgment.'],
  ['Ісус, Син Божий, став людиною, жив без гріха, помер замість нас і воскрес.', 'Jesus, the Son of God, became human, lived without sin, died in our place and rose again.'],
  ['Бог кличе нас відвернутися від гріха й довіритися Ісусові. Прощення Він дає даром.', 'God calls us to turn from sin and trust in Jesus. He gives forgiveness as a free gift.']
];
const questions = [
  [['Що зараз дає вам сили?', 'What gives you strength these days?'],
   ['Рідні та друзі','Family and friends'], ['Віра в Бога','Faith in God'], ['Робота чи навчання','Work or study'], ['Гумор і кава','Humor and coffee'], ['Важко сказати','Hard to say']],
  [['Як ви думаєте, Бог є?', 'Do you think God exists?'],
   ['Так','Yes'], ['Мабуть, так','Probably'], ['Не знаю','I don’t know'], ['Мабуть, ні','Probably not'], ['Ні','No']],
  [['Ким ви вважаєте Ісуса?', 'Who do you think Jesus is?'],
   ['Сином Божим','The Son of God'], ['Пророком або добрим учителем','A prophet or a good teacher'], ['Звичайною людиною','An ordinary person'], ['Вигаданим персонажем','A fictional character'], ['Важко сказати','Hard to say']],
  [['Якби ви могли поставити Богові одне запитання, яке б обрали?', 'What one question would you ask God?'],
   ['Чому Ти допускаєш війну?','Why do You allow the war?'], ['Чи Ти справді є?','Do You really exist?'], ['Що буде після смерті?','What happens after death?'], ['Чи можеш Ти мені пробачити?','Can You forgive me?'], ['Маю своє запитання','I have my own question']]
];
const whyThis = ['Якщо хочете, розкажіть, чому саме це запитання.', 'If you like, tell me why you chose this question.'];
const more = ['Розкажете трохи більше?', 'Would you like to say a little more?'];
const why = ['Чому ви так думаєте?', 'What makes you think so?'];
const follow = [
  [ ['Як вони вас підтримують?', 'How do they support you?'], ['Що для вас означає віра?', 'What does faith mean to you?'],
    ['Що вам у цьому найбільше подобається?', 'What do you enjoy most about it?'], ['Що вас останнім часом розсмішило?', 'What made you laugh recently?'], more ],
  [why,why,more,why,why],
  [why,why,why,why,more],
  [whyThis,whyThis,whyThis,whyThis,['Про що б ви запитали?', 'What would you ask?']]
];
const words = [
  ['полуни́ця','poh-loo-NY-tsyah','strawberry'],
  ['нісені́тниця','nee-seh-NEET-ny-tsyah','nonsense'],
  ['Укрзалізни́ця','ookr-zah-leez-NY-tsyah','Ukrainian Railways'],
  ['дзьоб','DZYOB','beak'],
  ['перепро́шую','peh-reh-PROH-shoo-yoo','excuse me']
];
const ratings = [['Майже без акценту!', 'Almost no accent!'], ['Непогано','Not bad'], ['Треба ще повчитися','Keep practicing']];
const replies = [['Оце так! Дякую!', 'Wow, thank you!'], ['Дякую! Уже краще!', 'Thanks! I’m getting there!'], ['Ще потренуюся. Дякую!', 'I’ll keep practicing. Thanks!']];
const phrases = [
  ['Мені дуже шкода.', "I'm so sorry."],
  ['Говоріть, будь ласка, у телефон, він перекладе.', 'Please speak into the phone, it will translate.'],
  ['Трохи повільніше, будь ласка.', 'A little slower, please.'],
  ['Я нічого не продаю і не збираю грошей.', "I'm not selling anything and I don't collect money."],
  ['Можна, я зараз помолюся за вас? Англійською.', 'May I pray for you now? In English.'],
  ['Дякую за розмову. Бережіть себе!', 'Thank you for talking. Take care!'],
  ['Тривога! Ходімо в укриття. Ви знаєте, де найближче?', "Air alert! Let's go to a shelter. Do you know where the nearest one is?"],
  ['Мені дуже шкода. Тут тиха сторінка для тих, хто втратив близьку людину.', 'I’m so sorry. This is a quiet page for people who have lost someone they love.']
];
const lines = [
  ['Віта́ю! Ви гово́рите англі́йською?', 'vee-TAH-yoo! vy hoh-VOH-ry-teh ahn-HLEEY-sko-yoo?', 'Hi! Do you speak English?'],
  ['Мене́ зва́ти Е́дісон.', 'meh-NEH ZVAH-ty EH-dee-sohn.', 'My name is Edison.'],
  ['Ма́єте дві хвили́ни?', 'MAH-yeh-teh dvee khvy-LY-ny?', 'Do you have two minutes?'],
  ['Мо́жна поста́вити вам кі́лька запита́нь?', 'MOZH-nah poh-STAH-vy-ty vahm KEEL-kah zah-py-TAHN?', 'May I ask you a few questions?'],
  ['Дя́кую! Га́рного дня!', 'DYAH-koo-yoo! HAR-noh-hoh dnyah!', 'Thank you! Have a good day!'],
  ['Мо́жна, я за вас помолю́ся?', 'MOZH-nah, yah zah vahs poh-moh-LYOO-syah?', 'May I pray for you?']
];
const rules = [
  ['Запитайте один раз. Якщо людина відмовляється, попрощайтеся.', 'Ask once. Take a no as a no.'],
  ['Якщо на вигляд людині немає 18 років, лише привітайтеся. Продовжуйте тільки тоді, коли поруч є хтось із батьків чи опікунів і не заперечує.', 'If someone looks under 18, just say hello unless a parent or guardian is there and agrees.'],
  ['Не фотографуйте й не робіть записів.', 'No photos or recordings.'],
  ['Не починайте розмов біля військових об’єктів, блокпостів чи ТЦК.', 'Stay away from military sites, checkpoints and recruitment offices.'],
  ['Під час повітряної тривоги припиніть розмову й ідіть в укриття.', 'In an air alert, stop and go to a shelter.'],
  ['Більше слухайте, менше говоріть.', 'Listen more than you talk.']
];

const main = document.querySelector('main'), header = document.querySelector('header');
const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
function save(key,value) {
  try { localStorage.setItem(key,value); return true; } catch { return false; }
}
const nameKey = 'two-minutes-name', totalKey = 'two-minutes-totals';
const requested = new URLSearchParams(location.search).get('l') || read('site-lang');
let host = requested === 'uk' ? 0 : 1, guest = 0;
let myName = (read(nameKey) || '').trim().slice(0,24);
let current = {page:'home'}, trail = [], counted = null;
// Short: who Jesus is and one question for God. Longer: the word game and all four questions.
let long = false;
const order = () => long ? [0,1,2,3] : [2,3];
const totals = () => {
  let rows;
  try { rows = JSON.parse(read(totalKey)); } catch {}
  return questions.map((q,i) => q.slice(1).map((_,j) => {
    const n = rows?.[i]?.[j];
    return Number.isSafeInteger(n) && n > 0 ? n : 0;
  }));
};
// Only the finished aggregate reaches storage. Revisiting goodbye replaces this
// conversation's contribution, even when Back changed or skipped an answer.
function finish(answers) {
  const rows = totals();
  rows.forEach((row,i) => {
    if (counted?.[i] != null && row[counted[i]]) row[counted[i]]--;
    if (answers[i] != null) row[answers[i]]++;
  });
  if (save(totalKey, JSON.stringify(rows))) counted = answers;
}
const lang = i => i ? 'en' : 'uk';
const me = (uk,en) => host ? en : uk;
const pick = pair => pair[guest];
const unmark = s => s.replaceAll('́','');
const escapeText = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const hint = text => guest ? '' : `<span class="hint" lang="en">${text}</span>`;
const both = pair => pick(pair) + hint(pair[1]);
const ask = pair => `<div><h1>${pick(pair)}</h1>${hint(pair[1])}</div>`;
const btn = (id,label,cls='btn') => `<button class="${cls}" data-do="${id}">${label}</button>`;
const link = (url,label,cls='btn') => `<a class="${cls}" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const paths = {
  back:'M20 12H4m7-7-7 7 7 7', next:'M4 12h16m-7-7 7 7-7 7',
  practice:'M3 9v6m4-9v12m5-15v18m5-15v12m4-9v6',
  phrases:'M20 5Q23 6 22 13Q22 17 17 17H10L5 21V17Q2 17 2 13V8Q2 5 6 5Z M7 11h.2m4.7 0h.2m4.7 0h.2',
  totals:'M4 20V11h4v9zm6 0V4h4v16zm6 0v-6h4v6z',
  home:'M3 11.5 12 4l9 7.5M6 10v10h12V10',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9c0-4 7-4 6 0-.5 2-3 2-3 5m0 3v.3'
};
const icon = key => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[key]}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const stickers = `<svg class="art" viewBox="0 0 340 100" preserveAspectRatio="none" aria-hidden="true" fill="#FAACCC" stroke="#1E4527" stroke-width="2.6" stroke-linejoin="round">
 <path d="M16 12Q24 29 39 25Q23 35 31 52Q20 38 4 43Q17 30 16 12Z"/>
 <circle cx="41" cy="73" r="5"/><circle cx="311" cy="21" r="4"/>
 <path d="M307 93Q305 54 291 54Q281 74 307 88Q299 48 335 44Q336 71 307 88Z"/>
 <path d="M307 87Q312 65 326 57" fill="none" stroke-linecap="round"/>
</svg>`;
const title = text => `<div class="title">${stickers}<h1 class="pill">${text}</h1></div>`;
function code(key) {
  const [url,n,path] = codes[key];
  return `<div class="qr"><svg role="img" aria-label="QR · ${url}" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path fill="#1E4527" d="${path}"/></svg></div>`;
}
const menu = {
  practice:['Мої репліки','Practice my lines'], phrases:['Швидкі фрази','Quick phrases'],
  totals:['Підсумки','Totals'], help:['Як користуватися','How to use this']
};
const names = ['Едісон','Edison'];
const menuTitle = key => menu[key][host];
const voice = () => window.speechSynthesis?.getVoices().find(v => v.localService && /^uk(-|$)/i.test(v.lang));
function checkVoice() {
  const have = !!voice();
  for (const b of main.querySelectorAll('[data-do^="say:"]')) b.disabled = !have;
  const note = document.querySelector('#voice');
  if (note) note.textContent = have ? '' : me('На пристрої немає українського голосу.','No local Ukrainian voice is available on this device.');
}
window.speechSynthesis?.addEventListener('voiceschanged',checkVoice);
function hostPage(page) {
  if (page === 'home') {
    document.querySelector('#notice').textContent = me('Сторінку створено за допомогою ШІ (ChatGPT). Її перевірили ще два ШІ (Google Antigravity і Claude). Носій української мови сторінку ще не перевіряв.', 'Built by AI (ChatGPT). Two other AIs (Google Antigravity and Claude) reviewed it. A native Ukrainian speaker hasn’t checked this page yet.');
    return title(me('Дві хвилини','Two Minutes')) +
      btn('hello',me('Коротка розмова','Short conversation') + icon('next'),'btn primary') +
      btn('long',me('Довша: гра зі словами й 4 запитання','Longer: word game and 4 questions')) +
      '<div class="grid">' + Object.keys(menu).map(k => btn(k,icon(k)+menuTitle(k))).join('') + '</div>' +
      `<label>${me('Ваше ім’я','Your name')}<input id="name" maxlength="24" autocomplete="off" spellcheck="false" placeholder="${names[host]}" value="${escapeText(myName || names[host])}"></label>
      <small id="saved">${me('Ім’я залишається на цьому телефоні.','Your name stays on this phone.')}</small>`;
  }
  const top = title(menuTitle(page));
  if (page === 'help') return top + '<ul class="help">' + rules.map(r => `<li>${r[host]}</li>`).join('') + '</ul>' +
    link('/istoria/',me('Моя історія','My story')) + link('/apologetics/',me('Готові відповісти','Ready to answer')) +
    link(me('/topics/witness/','/topics/witness/en/'),me('Розповідати про Христа','Telling others about Christ'));
  if (page === 'phrases') return top + phrases.map((pair,i) => btn('phrase:'+i,i===7 ? me('Для тих, хто сумує за близькою людиною','For someone who is grieving') : pair[host])).join('') + btn('club',me('Запросити до англійського клубу','Invite to the English Club'));
  if (page === 'practice') return top + `<p>${me('Великими літерами позначено наголос. «y» перед голосною читайте як «й», в інших місцях як «и», а «kh» як «х».','Capitals mark the stress. Say y as in “yes” before a vowel, otherwise like the i in “bit”. Say kh like the ch in “loch”.')}</p><p id="voice" role="status"></p>` +
    lines.map(([uk,sound,en],i) => `<section class="entry"><h2 lang="uk">${uk}</h2><p lang="en">${sound}</p><p lang="en">${en}</p>${btn('say:'+i,icon('practice')+me('Послухати','Listen'))}</section>`).join('');
  const rows = totals();
  return top + `<div id="results">${questions.map(([q,...options],i) =>
    `<section class="entry"><h2>${q[host]}</h2>${options.map((a,j) => `<div class="row"><span>${a[host]}</span> <b>${rows[i][j]}</b></div>`).join('')}</section>`).join('')}</div>` +
    btn('copy',me('Копіювати як текст','Copy as text')) + btn('delete',me('Видалити підсумки','Delete totals')) + '<p role="status" id="status"></p>';
}

const skip = ['Пропустити','Skip'];
const next = (action,label=['Далі','Next']) => btn(action,both(label));
const labelled = (id,label) => `<button data-do="${id}" class="only" aria-label="${label}">${icon(id)}</button>`;
const progress = (i,n=4) => `<div class="progress${document.body.classList.contains('calm') ? '' : ' pill'}">${i+1} ${pick(['з','of'])} ${n}</div>`;
const step = i => progress(order().indexOf(i),order().length);
const choices = (id,pairs) => '<div class="actions">' + pairs.map((pair,i) => btn(id+':'+i,both(pair))).join('') + '</div>';
const codesForAnswers = ['war','proof','death','forgive','front'];
// The one place with the club's time and address. They must match /skinia/.
const club = {
  name:['Англійський клуб','English Club'],
  text:['Хочете попрактикувати англійську? Приходьте до нашого клубу!','Want to practice your English? Come to our club!'],
  when:['Щосуботи, 13:00–14:00. Безкоштовно, підійде будь-який рівень.','Saturdays, 1–2 pm. Free, any level is fine.'],
  where:['Церква «Скинія», пров. Футуристів, 7. Граємо в Kahoot, розмовляємо й читаємо коротку історію з Біблії. Скануйте, щоб записатися.','Skinia Church, 7 Futurystiv Lane. We play Kahoot, talk and read a short story from the Bible. Scan to sign up.'],
  soon:['Починаємо 9 січня.','We start on January 9.'], starts:new Date(2027,0,9,14)
};
const write = ['Написати Едісону','Write to Edison'], sunday = ['Моя перша неділя','My first Sunday'];
function card({page,i,answers}) {
  switch (page) {
    case 'hello': {
      const name = escapeText(myName);
      return ask([`Вітаю! Мене звати ${name || names[0]}. Я з євангельської церкви у США, живу в Одесі та вчу українську. Запитую людей, у що вони вірять. Маєте ${long ? 'п’ять хвилин' : 'дві хвилини'}?`,
        `Hi! My name is ${name || names[1]}. I'm from an evangelical church in the US, I live in Odesa and I'm learning Ukrainian. I ask people what they believe. Do you have ${long ? 'five' : 'two'} minutes?`]) +
        '<div class="note">'+both(['Якщо захочете щось сказати, скористаємося перекладачем у телефоні.', 'If you want to say something, we can use the translator on my phone.'])+'</div>' +
        '<div class="row">'+next(long ? 'ice' : 'question:2',['Так, маю','Yes, I do'])+next('no',['Ні, дякую','No, thanks'])+'</div>';
    }
    case 'no':
    case 'thanks': return '<div class="center">'+ask(page==='no' ? ['Дякую, що зупинилися. Гарного дня!','Thanks for stopping. Have a good day!'] : ['Дякую за розмову! Бережіть себе!','Thank you for talking! Take care!'])+'</div>'+next('home',['Готово','Done']);
    case 'ice': return ask(['Спочатку перевірте мою українську! Оберіть слово, а я спробую його вимовити.', 'First, test my Ukrainian! Pick a word and I’ll try to say it.']) +
      '<div class="actions words">'+[0,3,1,2,4].map(j => {
        const [word,,meaning] = words[j];
        return btn('word:'+j,`<span lang="uk">${unmark(word)}</span>` + hint(meaning)); }).join('')+'</div>' +
      next('question:0',['Одразу до запитань','Go straight to the questions']);
    case 'word': {
      const [word,sound,meaning] = words[i];
      return `<div class="wordbox"><div class="word" lang="uk">${word.replace(/(.)\u0301/,'<u>$1</u>')}</div><div class="note" lang="en">${sound} · ${meaning}</div></div>` +
        '<div class="center"><div class="pill">'+pick(['Ну як?', 'How did I do?'])+'</div>'+hint('How did I do?')+'</div>'+choices('reply',ratings);
    }
    case 'reply': return '<div class="center">'+stickers+ask(replies[i])+'</div>'+next('question:0');
    case 'question':
      return step(i) + ask(questions[i][0]) + choices('answer',questions[i].slice(1)) +
        (i===order()[0] ? '<div class="note">'+both(['Анонімно: телефон лише рахує відповіді, розмова не записується.', 'Anonymous. The phone only counts answers and records nothing.'])+'</div>' : '');
    case 'follow': {
      const j = answers[i], row = totals()[i];
      if (counted?.[i] != null) row[counted[i]]--;   // people before this one only
      const n = row.reduce((a,b)=>a+b,0);
      const same = i===3 && j<4 && n>=20 && row[j]>0 ? '<div class="note">'+both([`До вас це обрали ${row[j]} із ${n}`,`${row[j]} out of ${n} people before you chose this too.`])+'</div>' : '';
      return step(i) + '<div class="center">'+ask(follow[i][j])+'</div>'+same+next('advance');
    }
    case 'permission':
      return ask(['Дякую! Можна коротко розповісти, у що вірю я?', 'Thank you! May I briefly tell you what I believe?']) +
        '<div class="actions">'+next('gospel:0',['Так, цікаво','Yes, I’d like to hear']) + next('thanks',['Іншим разом','Another time'])+'</div>';
    case 'gospel': {
      const v = verses[i];
      return `<div class="row">${progress(i)}<cite>${v[guest]} · ${pick(['Огієнко','NASB 1995'])}</cite></div>` + ask(gospel[i]) + `<blockquote class="verse">${v[guest+2]}${hint(v[3])}</blockquote>` +
        next(i===3?'thoughts':'gospel:'+(i+1));
    }
    case 'thoughts':
      return ask(['Що ви про це думаєте?','What do you think about this?']) +
        '<div class="actions">'+link('https://translate.google.com/?sl=uk&tl=en&op=translate',both(['Перекладач Google','Google Translate'])) + next('bye',['Завершити','Finish'])+'</div>';
    case 'bye':
      return ask(['Дякую за розмову! Якщо захочете подумати про це пізніше, відскануйте код.', 'Thank you for talking! If you’d like to think about this later, scan the code.']) +
        code(codesForAnswers[answers[3]] || 'front') +
        '<div class="row">'+btn('club',both(club.name),'btn minor')+btn('extra:0',both(write),'btn minor')+btn('extra:1',both(sunday),'btn minor')+'</div>';
    case 'extra': return ask(i ? sunday : write) + '<div class="note">'+both(i ? ['Що відбувається в церкві, якщо прийти вперше.','What happens at church the first time you go.'] : ['Instagram, @edi2730. Якщо вам немає 18, спершу скажіть батькам або опікунам.','Instagram, @edi2730. If you are under 18, tell a parent or guardian first.'])+'</div>' + code(i ? 'nedilia':'write');
    case 'club': {
      const soon = new Date() < club.starts, line = k => (soon ? club.soon[k]+' ' : '') + club.when[k];
      return ask(club.text) + '<div class="note">'+both([line(0),line(1)])+'</div><div class="note">'+both(club.where)+'</div>' + code('club');
    }
    case 'phrase':
      return '<div class="center">'+ask(phrases[i])+'</div>' +
        (i===7 ? code(guest ? 'kolyEn':'koly') + link(guest?'/koly/en/':'/koly/',both(['Відкрити сторінку','Open the page'])) : '');
  }
}

function fit() {
  if (!document.body.classList.contains('card')) return;
  const word = document.querySelector('.word');
  if (word) {
    word.style.fontSize = '';
    word.style.fontSize = Math.min(112, Math.floor(112*(main.clientWidth-6)/word.getBoundingClientRect().width))+'px';
  }
  document.body.classList.remove('dense','tight');
  for (const level of ['dense','tight']) {
    if (main.offsetHeight + header.offsetHeight > innerHeight) document.body.classList.add(level);
  }
}
function render() {
  const {page,i,answers} = current, home = page === 'home', visitor = !home && !(page in menu);
  const calm = ['gospel','thoughts'].includes(page) ||
    (['question','follow'].includes(page) && i===3) || page==='permission' ||
    (['thanks','bye','extra','club'].includes(page) && [0,2,3].includes(answers?.[3])) ||
    (page==='phrase' && [0,4,6,7].includes(i));
  document.body.className = home ? 'home' : visitor ? 'card'+(calm?' calm':'') : '';
  document.body.dataset.page = page;
  document.querySelector('meta[name=theme-color]').content = calm ? '#1E4527':'#DDFB49';
  const language = visitor ? guest : host;
  document.documentElement.lang = lang(language);
  document.title = language ? 'Two Minutes' : 'Дві хвилини';
  const nav = (uk,en) => language ? en : uk;
  header.innerHTML = (home ? '<b>'+icon('phrases')+'</b>' : btn('back',icon('back')+nav('Назад','Back'),'')) +
    (visitor || trail.length>1 ? labelled('home',nav('На початок','Back to start')) : '') +
    (visitor && page!=='phrase' ? labelled('phrases',nav('Швидкі фрази','Quick phrases')) : '') +
    (['question','follow'].includes(page) ? btn(page==='question'?'skip':'advance',pick(skip),'') : '') +
    btn('language',`<span lang="${lang(1-language)}">${language ? (visitor?'УКР':'Українська') : (visitor?'EN':'English')}</span>`,'switch');
  main.innerHTML = visitor ? card(current) : hostPage(page);
  if (page==='practice') checkVoice();
  fit();
  document.fonts.ready.then(fit);
  window.scrollTo(0,0);
  main.focus({preventScroll:true});
}
window.addEventListener('resize',fit);
function go(page,i,answers=current.answers) {
  trail.push(current);
  current = {page,i,answers};
  if (['permission','thanks','bye'].includes(page)) finish(answers);
  if (!inside) { history.pushState(null,''); inside = true; }
  render();
}
function back() {
  if (trail.length<=1) return start();
  current = trail.pop();
  // Back at hello after the answers were counted: the next person starts here.
  if (current.page==='hello' && counted) { counted = null; guest = 0; }
  render();
}
// The phone's own Back, or a swipe, goes one card back instead of leaving the page.
// One extra history entry is enough for that, however many cards were opened.
let inside = false;
window.addEventListener('popstate',() => {
  inside = false;
  if (current.page === 'home') return;
  back();
  if (current.page !== 'home') { history.pushState(null,''); inside = true; }
});
// What was answered before question i; questions that were not asked stay empty.
const earlier = (answers,i) => Array.from({length:i},(_,k) => answers[k] ?? null);
function start() {
  current = {page:'home'};
  trail = [];
  counted = null;
  guest = 0;
  render();
}
main.addEventListener('input',e => {
  if (e.target.id !== 'name') return;
  const input = e.target.value.trim();
  myName = names.includes(input) ? '' : input;
  if (!save(nameKey,myName)) document.querySelector('#saved').textContent = me('Не вдалося зберегти ім’я.','Couldn’t save this name.');
});
document.addEventListener('click',async e => {
  const button = e.target.closest('[data-do]');
  if (!button) return;
  const [action,arg] = button.dataset.do.split(':'), index = Number(arg);
  const {page,i,answers} = current;
  if (page === 'practice') window.speechSynthesis?.cancel();
  switch(action) {
    case 'language':
      if (document.body.classList.contains('card')) guest = 1-guest;
      else { host = 1-host; save('site-lang',lang(host)); }
      return render();
    case 'home': return start();
    case 'back': return back();
    case 'hello':
    case 'long': long = action==='long'; return go('hello',0,[]);
    case 'answer': {
      const updated = [...earlier(answers,i),index];
      // The short conversation goes straight from the first question to the second.
      return !long && i===2 ? go('question',3,updated) : go('follow',i,updated);
    }
    case 'skip':
    case 'advance': {
      const updated = action==='skip' ? [...earlier(answers,i),null] : answers;
      return go(i===3?'permission':'question',i+1,updated);
    }
    case 'say': {
      const local = voice();
      if (!local) return checkVoice();
      const line = new SpeechSynthesisUtterance(unmark(lines[index][0]));
      line.voice = local; line.lang = local.lang; line.rate = .82;
      speechSynthesis.speak(line);
      return;
    }
    case 'copy': {
      const results = document.querySelector('#results'), status = document.querySelector('#status');
      try {
        await navigator.clipboard.writeText(results.innerText);
        status.textContent = me('Скопійовано.','Copied.');
      } catch {
        window.getSelection().selectAllChildren(results);
        status.textContent = me('Текст виділено. Виберіть «Копіювати».','Text selected. Choose Copy.');
      }
      return;
    }
    case 'delete':
      button.dataset.do='confirm';
      button.textContent=me('Ще раз, щоб видалити все','Tap again to delete all totals');
      return;
    case 'confirm':
      try { localStorage.removeItem(totalKey); render(); }
      catch { document.querySelector('#status').textContent=me('Не вдалося видалити.','Couldn’t delete totals.'); }
      return;
    default: go(action,index);
  }
});
let lock;
async function wake() {
  if (!navigator.wakeLock || document.hidden || (lock && !lock.released)) return;
  try { lock = await navigator.wakeLock.request('screen'); } catch {}
}
document.addEventListener('visibilitychange',wake);
window.addEventListener('pageshow',e => { if(e.persisted) start(); wake(); });
render();
