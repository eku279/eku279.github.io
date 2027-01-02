/* The search box on "Find by topic", in both languages. It understands everyday sentences ("I can't forgive my father", «мені страшно»).
   Everything happens in the browser: what people type is never stored, sent or put in the address.
   Words and phrases for each topic: "find" and "say" in topics/topics.json. Test: node tools/test_topics.mjs */
{
const fold = s => s.toLowerCase().replace(/[ʼ'`´‘]/g, '’').replace(/[^\p{L}\p{N}’]+/gu, ' ').trim();
// Words that say nothing about the topic.
const SMALL = new Set(fold(`a an the i i’m im i’ve ive i’ll me my mine you your he him his she her it its it’s we us our they them their this that these those there here
 am is are was were be been being do does did don’t dont doesn’t didn’t can can’t cant cannot could will won’t would should shall may might must have has had haven’t hasn’t not no
 to of in on at for from with by about into as than and or but if so because when while who whom which what where why how then too very really just still always ever never again also only even
 feel feeling want wants need needs get gets got getting go going know think say says said tell make let please help someone somebody something anything nothing everything everyone one person people thing much many more most some any all lot
 up out off over down back here right real actually today lately sometimes yet already around between whether both every each other another same own only such new now day days week month year time times way keep keeps keeping start stop stopped stopping put take takes come comes came look give use see seem seems find found bit kind sort okay ok maybe else instead during after before until without within under above long short big little left makes made making doing done am’t he’s she’s that’s there’s what’s who’s how’s let’s we’re they’re you’re i’d
 я мені мене мною ти тобі тебе ви вам вас він його йому вона її їй воно ми нам нас наш вони їх їм мій моя моє мої мого моєї моїм моєму свій своя свого своєї себе собі це цей ця ці цього той та те ті того там тут
 є був була було були бути буде буду не ні ані чи що щоб як коли якщо де хто чому навіщо чого чим кого кому який яка яке які якого
 в у на з із зі до від для про по за при над під між без через і й а але або бо та то ж же би б так ще вже лише тільки дуже більше просто знову завжди ніколи тепер зараз потім навіть теж також
 хочу хочеться можу можна можеш може могти треба потрібно маю має мати немає нема знаю знати думаю кажу каже казати сказати робити зробити стало скажіть допоможіть допомога щось хтось нічого ніхто усе все всі усі весь всього цього взагалі раптом нарешті сьогодні вчора завтра день дні рік року роки час часу раз разів місяць тиждень досі вже під час після перед крім окрім навколо постійно часто іноді зовсім трохи насправді реально точно правильно нормально нормальна нормальної можливо мабуть бачу бачити знайти шукаю працює говорити говорю сказав сказала роблю робиш робить робимо став стала почати почав людина люди людей людьми одна одне дуже`).split(' '));
const stem = w => w.length > 5 ? w.slice(0, -2) : w.length > 4 ? w.slice(0, -1) : w;
// The end of a word may differ (прощення, прощенням; forgive, forgiving), so its beginning has to match. Short words have to match whole.
const same = (q, d, typing) => q === d || (typing && d.startsWith(q)) || (q.length > 3 && d.startsWith(stem(q))) || (q.length > 3 && d.length > 3 && stem(q).startsWith(stem(d)));

// Someone in danger gets a phone number before anything else. Better once too often than once too few.
const LIFE = new RegExp([
  'suicid', 'kill(ing)? (myself|me)', 'end (my life|it all)', 'end it$', 'take my (own )?life', '(want|wanna|wish|going|ready) (to |i (was|were) )?(die|dead|disappear)', 'wish i (was|were|wasn’t|weren’t) (dead|alive|born)',
  '(don’t|dont|do not|not) want to (live|be alive|wake up|be here|exist)', '(no|any) (reason|point) (to|in) (live|living|life)', '(why|tired of) (should i )?(live|living|being alive)', 'better off (dead|without me)', '(hurt|cut|harm)(ing)? myself', 'self harm',
  'самогуб', 'суїцид', 'суицид', 'самоубий', '(в|у)бити себе', 'убить себя', 'накласти (на себе )?руки', 'покінчити', 'покончить', '(хочу|хочеться|хотів|хотіла|хочется|краще|лучше) ([^ ]+ ){0,2}(померти|вмерти|помру|зникнути|умереть|сдохнуть|здохнути|исчезнуть)', '(краще|лучше) б(и|ы)? ([^ ]+ ){0,2}(помер|вмер|умер|не народи|не жи)',
  '(не хочу|не хочеться|не хочется|набридло|втоми[^ ]+|устал[^ ]*|надоело) ([^ ]+ )?(жити|жить|прокидатися|просыпаться|існувати)', '(жити|жить) ([^ ]+ )?(не хочу|не хочеться|не хочется)', '(сенсу|смысла|навіщо|зачем) ([^ ]+ )?(жити|жить|життя)', '(порізати|ріжу|різати|режу|порезать) себ', 'зашкодити собі'].join('|'), 'u');
const KIN = '(husband|wife|father|dad|stepfather|stepdad|mother|mom|mum|parents|partner|boyfriend|girlfriend|brother|uncle|he|she|they|someone)';
const KIN_UK = '(чоловік|дружина|батько|тато|вітчим|мати|мама|батьки|хлопець|дівчина|брат|дядько|син|він|вона|вони|хтось|мене|нас|муж|отец|папа|отчим|парень|меня)';
const HOME = new RegExp([
  `(^| )${KIN} ([^ ]+ ){0,2}(hits?|beats?|beating|hitting|punch[^ ]*|chok[^ ]*|slaps?|threatens?|threatened|rap(es|ed)|molest[^ ]*|touches|touched) (me|us|my)`, 'abus', 'domestic violence', '(^| )raped?( |$)', 'molest', '(afraid|scared) of my (husband|wife|father|dad|stepfather|stepdad|mother|mom|partner|boyfriend|parents)',
  'насильств', 'насили[ею]', 'насилу', 'з?ґвалт', 'згвалт', 'изнасил', 'знущає', 'домагає', `(^| )${KIN_UK} ([^ ]+ ){0,2}(б’є|бє|бьет|бьёт|б’ють|бють|бив|била|били|побив|вдарив|вдарила|душить|душив|торкався|торкається|чіпав|чіпає|погрожує|погрожував|угрожает)( |$)`, '(^| )(б’є|бє|бьет|бьёт|б’ють) (мене|нас|меня)', '(боюся|боюсь) (свого |свою |своїх )?(чоловіка|батька|вітчима|матері|хлопця|мужа)'].join('|'), 'u');

// topics: [{id, name, line, find, say}] in the order of the page. Returns {ids, alarm}; ids is null as long as there is nothing to look for.
const make = topics => {
  const all = topics.map(t => {
    const w = s => [...new Set(fold(s).split(' '))].filter(x => x && !SMALL.has(x));
    return {id: t.id, fields: [[3, w(t.name)], [2, w(t.find)], [1.7, w(t.say)], [1, w(t.line)]], say: t.say.split(',').map(x => fold(x).split(' ')).filter(x => x[0])};
  });
  return text => {
    const typing = !/\s$/.test(text), q = fold(text), raw = q ? q.split(' ') : [], alarm = LIFE.test(q) ? 'life' : HOME.test(q) ? 'home' : '';
    const words = [...new Set(raw)].map(w => [w, typing && w === raw.at(-1)]).filter(([w]) => !SMALL.has(w));
    const score = all.map(() => 0);
    for (const [w, last] of words) {
      const hit = all.map(t => Math.max(0, ...t.fields.map(([n, ws]) => ws.some(d => same(w, d, last)) ? n : 0))), many = hit.filter(Boolean).length;
      hit.forEach((n, i) => { score[i] += n * Math.log(1 + all.length / (many || 1)); });
    }
    // A whole phrase from the list counts more than its single words: "can't believe" is doubt, "how to believe" is faith.
    all.forEach((t, i) => {
      let best = 0;
      for (const p of t.say) if (p.length > 1 && p.length <= raw.length && raw.some((_, k) => p.every((d, j) => raw[k + j] && same(raw[k + j], d, false)))) best = Math.max(best, p.length * 3);
      score[i] += best;
    });
    let ids = all.map((t, i) => [t.id, score[i]]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
    ids = ids.filter(x => x[1] >= ids[0][1] * (raw.length > 1 ? .5 : .3)).slice(0, words.length > 1 ? 5 : 8).map(x => x[0]);
    // To someone who doesn't want to live, or is being hurt at home, some topics would say the wrong thing first.
    if (alarm === 'life') ids = ['darkness', 'loneliness', 'suffering'];
    if (alarm === 'home') ids = ['suffering', 'fear', 'loneliness'];
    return {ids: ids.length || words.length || raw.length > 3 ? ids : null, alarm};
  };
};

globalThis.makeFind = make;   // search.js uses it too, on the home page and others
if (typeof document !== 'undefined' && document.getElementById('hits')) {
  const $ = id => document.getElementById(id), q = $('q'), rows = [...document.querySelectorAll('[data-id]')];
  const find = make(rows.map(li => ({id: li.dataset.id, name: li.dataset.name, line: li.dataset.line, find: li.dataset.find, say: li.dataset.say})));
  const look = () => {
    const {ids, alarm} = find(q.value), found = ids && ids.length;
    $('hits').hidden = !found;
    $('list').replaceChildren(...(ids || []).map(id => rows.find(li => li.dataset.id === id).cloneNode(true)));
    $('none').hidden = !ids || !!found;
    $('sos-life').hidden = alarm !== 'life';
    $('sos-home').hidden = alarm !== 'home';
  };
  q.addEventListener('input', look);
  if (q.value) look();
}
}
