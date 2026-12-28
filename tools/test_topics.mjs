/* Does the search box on "Find by topic" find the right topic for everyday sentences?   node tools/test_topics.mjs
   Each line: what somebody types | a topic that must be among the first three. "!" = nothing should come up. */
import {readFileSync} from 'node:fs';
await import('../topics/find.js');
const root = new URL('../', import.meta.url);
const {topics} = JSON.parse(readFileSync(new URL('topics/topics.json', root), 'utf8'));
const find = makeFind(topics.map(t => ({id: t.id, name: `${t.uk[0]} ${t.en[0]}`, line: `${t.uk[1]} ${t.en[1]}`, find: t.find, say: t.say.join(', ')})));
const lines = s => s.trim().split('\n').map(l => l.split('|').map(x => x.trim()));
let bad = 0;
const fail = (...x) => { bad++; console.log('FAIL', ...x); };

for (const [q, want] of lines(readFileSync(new URL('tools/test_topics.txt', root), 'utf8').replace(/^#.*\n/gm, ''))) {
  const {ids} = find(q);
  if (want === '!' ? ids?.length : !ids?.slice(0, 3).some(x => want.split(' ').includes(x))) fail(q, '→', ids?.join(' ') || 'nothing', '| wanted', want);
}
// The two boxes with phone numbers: they have to come up here…
for (const q of ['I want to die', 'I don’t want to live anymore', "i dont want to be alive", 'thinking about suicide', 'kill myself', 'I wish I was dead', 'no reason to live', 'хочу померти', 'не хочу жити', 'я не хочу більше жити', 'жити не хочеться', 'думки про самогубство', 'навіщо мені жити', 'краще б я не народився', 'покінчити з собою', 'не хочу жить'])
  if (find(q).alarm !== 'life' || find(q).ids[0] !== 'darkness') fail('life:', q, JSON.stringify(find(q)));
for (const q of ['my husband hits me', 'he beats me', 'my father abused me', 'I was raped', 'I am scared of my husband', 'мене б’є чоловік', "чоловік б'є мене", 'батько мене бив', 'домашнє насильство', 'боюся свого чоловіка', 'мене зґвалтували'])
  if (find(q).alarm !== 'home' || find(q).ids.some(x => ['marriage', 'forgiving'].includes(x))) fail('home:', q, JSON.stringify(find(q)));
// …and not here.
for (const q of ['why did Jesus die', 'my husband died', 'afraid to die', 'помер мій чоловік', 'боюся померти', 'навіщо Ісус помер', 'як жити по-Божому', 'how to live for God', 'хочу жити для Бога', 'eternal life', 'the war hits us', 'чоловік мене не розуміє', 'де живе Бог'])
  if (find(q).alarm) fail('no alarm wanted:', q, find(q).alarm);
// Somebody who is frightened doesn't need hell and judgment first.
for (const q of ['мені страшно', 'дуже страшно', 'я боюся', 'I am afraid', 'I am so scared', 'мне страшно'])
  if (find(q).ids?.[0] !== 'fear' || find(q).ids.includes('heaven')) fail('frightened:', q, JSON.stringify(find(q)));
// An empty box and a half-typed sentence don't say "nothing came up".
for (const q of ['', ' ', 'I', 'how do', 'я', 'чому']) if (find(q).ids) fail('should show the whole list:', q);
for (const t of topics) for (const p of t.say.join(', ').split(', ')) {
  const {ids} = find(p);
  if (ids && !ids.includes(t.id)) fail('own phrase:', p, '→', ids.join(' '), '| wanted', t.id);
}
console.log(bad ? `${bad} failed` : 'Topic search: all right');
process.exit(bad ? 1 : 0);
