/* Writes the second-language copy ("twin") of pages that are written in one language: /klub/ (Ukrainian) -> /klub/en/, /silly/goose-lawyer/ (English) -> /silly/goose-lawyer/uk/.

    npm install --no-save acorn acorn-walk
    node tools/twins.mjs                 write all twins again; stops if a sentence has no translation yet
    node tools/twins.mjs --todo klub     list what still needs a translation, with numbers
    node tools/twins.mjs --add klub file add translations: lines "number|text", with the numbers of --todo

   The pages and what belongs to them are in tools/twins/config.json; the translations in tools/twins/<id>.json, {"original": "translation"}.
   Never edit a twin by hand: change the original page or its .json, and run this file.
   In a text, <1>…</1> stands for the first tag inside the sentence and {1} for the first piece of code. A translation may leave out a {n} (an English plural -s, for example).
   {1:гра|гри|ігор} writes the Ukrainian plural form that fits the number {1}. An empty string "" as translation means: keep the original (a name, a key, code). */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const need = m => { for (const b of [ROOT + '/', process.cwd() + '/', process.env.TWINS_MODULES || '/']) try { return createRequire(b)(m); } catch {} throw Error(`npm install --no-save ${m}`); };
const acorn = need('acorn'), walk = need('acorn-walk');
const CONFIG = JSON.parse(fs.readFileSync(ROOT + '/tools/twins/config.json', 'utf8'));
const CYR = /[\u0400-\u04ff]/, HOME = 'https://eku279.github.io';

const INLINE = /^\/?(a|b|i|em|strong|span|q|br|small|u|sup|sub|code|mark|s|kbd|wbr|var|abbr|cite|tspan)$/i;
const ATTR = /(\s(?:aria-label|title|alt|placeholder|content|aria-description|data-label|label)\s*=\s*)("[^"]*"|'[^']*')/gi;
// what a reader could see, in the language of the original
const DRAW = /^\s*(?:(?:(?:translate|rotate|scale|skew|matrix|rgba?|hsla?|cubic-bezier|url|calc|blur|brightness)(?:[XYZ]|3d)?\([^)]*\)|[a-z-]+="[^"]*"|[a-z-]+:[^;]*;)[\s,;]*)+$/;   // drawing commands and attributes
const wanted = (t, from) => !DRAW.test(t) && (from === 'uk' ? CYR.test(t) : /[A-Za-z]{2}/.test(t.replace(/<\/?\d+>|\{\d+\}|&[a-z]+;/g, '')) || /^[^A-Za-z]*\b[AI]\b/.test(t));

/* One run of text and tags -> pieces. visit(text) gives the translation or null. */
function markup(src, from, visit, plain) {
  const parts = src.split(/(<!--[\s\S]*?-->|<![A-Za-z][^>]*>|<\/?[A-Za-z][^<>]*?>)/);
  let out = '', run = [];
  const flush = () => {
    if (!run.length) return;
    // tags at the edges stay outside the sentence
    let a = 0, z = run.length;
    const blank = x => x.tag || !x.t.trim();
    while (a < z && blank(run[a])) a++;
    while (z > a && blank(run[z - 1])) z--;
    // unless their partner is inside
    const depth = (l, r) => { let d = 0, low = 0; for (let i = l; i < r; i++) if (run[i].tag) { const n = run[i].t; if (/^<(br|wbr)|\/>$/.test(n)) continue; d += n[1] === '/' ? -1 : 1; low = Math.min(low, d); } return [d, low]; };
    for (let [d, low] = depth(a, z); low < 0 && a > 0; [d, low] = depth(a, z)) a--;
    for (let [d] = depth(a, z); d > 0 && z < run.length; [d] = depth(a, z)) z++;
    const raw = run.slice(a, z), tags = [], open = [];
    let key = '';
    for (const x of raw) {
      if (!x.tag) { key += x.t; continue; }
      if (x.t[1] === '/') { const n = open.pop(); key += n ? `</${n}>` : `<${tags.push(x.t)}>`; if (n) tags['c' + n] = x.t; }
      else { const n = tags.push(x.t); key += `<${n}>`; if (!/^<(br|wbr)|\/>$/.test(x.t)) open.push(n); }
    }
    const lead = key.match(/^\s*/)[0], tail = key.trim() ? key.match(/\s*$/)[0] : '';
    const core = key.trim();
    let res = null;
    if (core && wanted(core, from)) res = visit(core);
    const back = t => t.replace(/<(\/?)(\d+)>/g, (m, c, n) => (c ? tags['c' + n] : tags[n - 1]) ?? m);
    out += run.slice(0, a).map(x => x.t).join('') + (res == null ? raw.map(x => x.t).join('') : lead + back(res) + tail) + run.slice(z).map(x => x.t).join('');
    run = [];
  };
  for (const p of parts) {
    if (!p) continue;
    const tag = p.match(/^<(\/?[A-Za-z][\w-]*)/);
    if (p.startsWith("<!")) { flush(); out += p; continue; }
    if (tag && !plain) {
      const t = p.replace(ATTR, (m, k, v) => { const q = v[0], x = v.slice(1, -1); if (!x.trim() || !wanted(x, from) || /^(https?:|width=|summary_large|website$|noindex|#)/.test(x)) return m; const r = visit(x); return r == null ? m : k + q + r.replaceAll(q, q === '"' ? '&quot;' : '&#39;') + q; });
      if (INLINE.test(tag[1])) run.push({ tag: 1, t }); else { flush(); out += t; }
    } else run.push({ t: p });
  }
  flush();
  return out;
}

// places where a string is a key or a command, never a text
const words = new Set();   // single small English words: often code, sometimes text. --todo shows them; the ones that are text go into "also" in config.json
const SILENT = new Set(['getElementById', 'querySelector', 'querySelectorAll', 'closest', 'matches', 'addEventListener', 'removeEventListener', 'getContext', 'getItem', 'setItem', 'removeItem', 'createElement', 'createElementNS', 'setProperty', 'getPropertyValue', 'toggle', 'contains', 'matchMedia', 'getAttribute', 'removeAttribute', 'hasAttribute', 'createOscillator', 'dispatchEvent', 'require', 'RegExp', 'Path2D', 'split', 'localeCompare', 'Error']);
const CODE = /^(#[0-9a-f]{3,8}|[a-z][\w.#:-]*|[-\w.]+\/[-\w./]*|use strict|(?:[\d.,%-]+\s+)*[\d.-]*\d(?:px|rem|em|vh|vw|deg|ms|s)\b[\s\S]*|[\w-]+\s[\d.]+m?s\b[\s\S]*|[.kwrpmyegbnltvohcdsiazux⏎\n]+|(rgb|hsl)a?\(.*|M\s*-?[\d.][\d .,a-zA-Z-]*|[A-Z]?[a-z]*(Key|Arrow)\w*|Arrow\w+|Escape|Enter|Tab|Space|Backspace|Digit\d|Key[A-Z])$/;

function script(src, from, visit, where, c) {
  const all = c.all, still = new Set(c.data || []), also = new Set(c.also || []);   // c.data: constants that stay as they are
  let ast;
  try { ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true }); } catch (e) { throw Error(`${where}: ${e.message}`); }
  const edits = [], used = new Set();
  const quiet = anc => {
    if (still.size && anc.some(a => a.type === 'VariableDeclarator' && still.has(a.id.name))) return true;
    const n = anc[anc.length - 1], p = anc[anc.length - 2], g = anc[anc.length - 3];
    if (!p) return true;
    if (p.type === 'ExpressionStatement') return true;
    if (p.type === 'BinaryExpression' && /^(===?|!==?|in)$/.test(p.operator)) return true;
    if (p.type === 'SwitchCase' && p.test === n) return true;
    if (p.type === 'MemberExpression' && p.property === n) return true;
    if (p.type === 'Property' && p.key === n) return true;
    if (p.type === 'AssignmentExpression' && p.left.type === 'MemberExpression' && /^(className|id|type|font|fillStyle|strokeStyle|textAlign|textBaseline|cssText|lineCap|lineJoin|src|href|cursor|display|lang)$/.test(p.left.property.name || '')) return true;
    if (p.type === 'CallExpression' || p.type === 'NewExpression') {
      const f = p.callee.property?.name || p.callee.name;
      if (SILENT.has(f)) return true;
      if (f === 'setAttribute' && p.arguments[0] === n) return true;
      if ((f === 'add' || f === 'remove') && p.callee.object?.property?.name === 'classList') return true;
    }
    return false;
  };
  const visitJs = (text, holes) => {   // text with {n} for code
    const r = markup(text, from, visit, false);
    return r;
  };
  walk.fullAncestor(ast, (n, _s, anc) => {
    if (n.type === 'Literal' && typeof n.value === 'string') {
      if (used.has(n.start) || quiet(anc)) return; used.add(n.start);
      if (from === 'en' && !all && CODE.test(n.value) && !also.has(n.value)) { if (/^[a-z]{3,}$/.test(n.value)) words.add(n.value); return; }
      if (!wanted(n.value, from)) return;
      const r = markup(n.value, from, visit);
      if (r !== n.value) edits.push([n.start, n.end, quote(r)]);
    } else if (n.type === 'TemplateLiteral') {
      if (used.has(n.start)) return; used.add(n.start);
      const p = anc[anc.length - 2]; if (p?.type === 'TaggedTemplateExpression' || quiet(anc)) return;
      let text = ''; n.quasis.forEach((q, i) => { text += q.value.cooked.replace(/\{(\d+)/g, '\u0001$1') + (i < n.expressions.length ? `{${i + 1}}` : ''); });
      if (!wanted(text, from)) return;
      if (from === 'en' && !all && !n.expressions.length && CODE.test(text) && !also.has(text)) return;
      const r = markup(text, from, visit);
      if (r === text) return;
      edits.push([n.start, n.end, { r, n }]);
    }
  });
  let plural = false;
  const render = (l, r) => {   // source between l and r with the edits inside it
    let out = '', at = l;
    for (const [a, b, x] of edits.filter(e => e[0] >= l && e[1] <= r).sort((x, y) => x[0] - y[0] || y[1] - x[1])) {
      if (a < at) continue;
      out += src.slice(at, a) + (typeof x === 'string' ? x : tpl(x)); at = b;
    }
    return out + src.slice(at, r);
  };
  const tpl = ({ r, n }) => '`' + r.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${').replace(/\{(\d+)(?::([^{}]*))?\}/g, (m, i, f) => {
    const e = n.expressions[i - 1]; if (!e) return m;
    const code = render(e.start, e.end);
    if (f === undefined) return '${' + code + '}';
    plural = true; return '${plural_(' + code + ',' + quote(f) + ')}';
  }).replace(/\u0001/g, '{') + '`';
  const out = render(0, src.length);
  return plural ? `function plural_(n,f){f=f.split('|');n=Math.abs(+n);return n%1?f[3]||f[1]:n%10===1&&n%100!==11?f[0]:n%10>1&&n%10<5&&(n%100<11||n%100>14)?f[1]:f[2]}\n${out}` : out;
}
const quote = t => "'" + t.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'";

function page(html, c, from, visit, where) {
  const parts = html.split(/(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>)/i);
  return parts.map(p => {
    if (/^<style/i.test(p)) return p;
    const s = p.match(/^(<script\b[^>]*>)([\s\S]*?)(<\/script>)$/i);
    if (!s) return markup(p, from, visit);
    if (!s[2].trim() || /type="(?!text\/javascript|module)/.test(s[1])) return p;
    return s[1] + script(s[2], from, visit, where, c) + s[3];
  }).join('');
}

// Fonts without Ukrainian letters -> the nearest one that has them, for pages with "fonts": true in config.json
const FONTS = {
  'Kalam': ['Caveat', 'wght@400;700'], 'Courier Prime': ['Cousine', 'ital,wght@0,400;0,700;1,400'], 'Besley': ['Roboto Slab', 'wght@700;800;900'], 'Atkinson Hyperlegible': ['Golos Text', 'wght@400;700'],
  'Barlow Semi Condensed': ['Fira Sans Condensed', 'wght@600;700'], 'Barlow Condensed': ['Sofia Sans Condensed', 'ital,wght@0,600;0,700;0,800;1,700;1,800'], 'Barlow': ['Fira Sans', 'ital,wght@0,400;0,500;0,600;0,700;1,400'],
  'Figtree': ['Onest', 'wght@400;500;600;700;800'], 'Gloock': ['Yeseva One', ''], 'Archivo': ['Golos Text', 'wght@400;500;600;700;800;900'], 'Limelight': ['Yeseva One', ''], 'Caprasimo': ['Rubik', 'wght@900'],
  'Bodoni Moda': ['Playfair Display', 'ital,wght@0,500;0,700;0,900;1,700'], 'Libre Caslon Text': ['Lora', 'ital,wght@0,400;0,700;1,400'], 'Instrument Sans': ['Golos Text', 'wght@400;600;700'], 'Alfa Slab One': ['Roboto Slab', 'wght@900'],
  'Architects Daughter': ['Neucha', ''], 'Schibsted Grotesk': ['Onest', 'wght@400;500;700'], 'Zilla Slab': ['Roboto Slab', 'wght@500;700'], 'Marcellus': ['Forum', ''], 'Young Serif': ['Yeseva One', ''], 'UnifrakturCook': ['Ruslan Display', ''],
  'Newsreader': ['Literata', 'ital,opsz,wght@0,7..72,400;0,7..72,500;0,7..72,600;1,7..72,400;1,7..72,500'], 'IM Fell English': ['Old Standard TT', 'ital@0;1'], 'Bowlby One': ['Seymour One', ''], 'Bricolage Grotesque': ['Unbounded', 'wght@500;700;800'],
};
const fonts = t => t.replace(/family=([A-Za-z+]+)(:[^&"']*)?/g, (m, n) => { const f = FONTS[n.replaceAll('+', ' ')]; return f ? `family=${f[0].replaceAll(' ', '+')}${f[1] && ':' + f[1]}` : m; })
  .replace(new RegExp(`(?<=["':,\\s])(${Object.keys(FONTS).sort((a, b) => b.length - a.length).join('|')})(?=["']|\\s*[,;}])`, 'g'), (m, n) => FONTS[n][0]);

function build(c, mode) {
  const from = c.from, to = from === 'uk' ? 'en' : 'uk', file = `${ROOT}/tools/twins/${c.map || c.id}.json`;
  const read = f => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}), own = read(file);
  const map = c.base ? { ...read(`${ROOT}/tools/twins/${c.base}.json`), ...own } : own, skip = new Set(c.skip || []), todo = new Map(), seen = new Set();
  const visit = t => {
    seen.add(t);
    if (skip.has(t)) return null;
    if (t in map) return map[t] === '' ? null : map[t];
    if (!todo.has(t)) todo.set(t, todo.size + 1);
    return null;
  };
  const files = [];
  for (const p of c.pages) {   // [original, twin] from the root
    let [a, b] = p, s = fs.readFileSync(`${ROOT}/${a}`, 'utf8');
    if (a.endsWith('.js')) { for (const [x, y] of c.replace || []) s = s.replaceAll(x, y); files.push([b, script(s, from, visit, a, c)]); continue; }
    const deep = path.posix.relative(path.posix.dirname(b), path.posix.dirname(a)) + '/', mine = new Set(c.pages.filter(x => x[0] !== a).map(x => path.posix.relative(path.posix.dirname(a), x[0])));
    let out = page(s, c, from, visit, a);
    // files that belong to the original: one folder up, unless the twin has its own
    out = out.replace(/(\s(?:src|href|srcset|poster)=)(["']?)([^"'\s>]+)/g, (m, k, q, u) => ((!q && !/^[\w./-]+\.\w+$/.test(u)) || /^([a-z]+:|\/|#|\{|\$)/i.test(u) || mine.has(u.replace(/[?#].*/, '')) ? m : k + q + deep + u));
    const A = '/' + a.replace(/index\.html$/, ''), B = '/' + b.replace(/index\.html$/, '');
    out = out.replace(/<html([^>]*?)\slang="[^"]*"/, `<html$1 lang="${to}"`).replaceAll(`"${HOME}${A}"`, `"${HOME}${B}"`)
      .replace(/<!--twin-->[\s\S]*?<!--\/twin-->/g, m => m.replace(/data-lang="\w+"/, `data-lang="${to}"`).replace(/data-other="[^"]*"/, `data-other="${A}"`).replace(new RegExp(`(hreflang="${from}" href=")[^"]*`), `$1${HOME}${A}`))
      .replace(/<a class="twin"([^>]*)>[^<]*<\/a>/g, (m, x) => `<a class="twin"${x.replace(/href="[^"]*"/, `href="${A}"`).replace(/lang="\w+"/g, `lang="${from}"`)}>${from === 'uk' ? 'Українська' : 'English'}</a>`);
    if (c.fonts) out = fonts(out).replace(/“|\\u201c/g, '«').replace(/”|\\u201d/g, '»');   // quotation marks around a piece of code
    for (const [x, y] of c.replace || []) { if (!out.includes(x) && c.pages.length === 1) console.warn(`${c.id}: nothing to replace: ${x.slice(0, 60)}`); out = out.replaceAll(x, y); }
    files.push([b, out]);
  }
  if (mode === 'todo') { for (const [t, n] of todo) console.log(`${n}|${t.replace(/\n/g, '⏎')}`); if (words.size) console.log('# single words left out: ' + [...words].join(' ')); return todo; }
  if (mode === 'add') return { map: own, all: map, todo, file };
  for (const [b, s] of files) { fs.mkdirSync(path.dirname(`${ROOT}/${b}`), { recursive: true }); fs.writeFileSync(`${ROOT}/${b}`, s); }
  const old = Object.keys(own).filter(k => !seen.has(k));
  if (todo.size || old.length) console.log(`${c.id}: ${todo.size} without a translation, ${old.length} translations no longer used`);
  return todo;
}

const [mode, id, input] = process.argv.slice(2);
if (mode === '--todo') build(CONFIG.find(c => c.id === id), 'todo');
else if (mode === '--add') {
  const { map, all, todo, file } = build(CONFIG.find(c => c.id === id), 'add'), by = new Map([...todo].map(([t, n]) => [String(n), t]));
  let bad = 0;
  const tags = t => (t.match(/<\/?\d+>/g) || []).sort().join(), holes = t => new Set((t.match(/\{\d+/g) || []));
  for (const line of fs.readFileSync(input, 'utf8').split('\n')) {
    const m = line.match(/^(\d+)\|(.*)$/); if (!m) { if (line.trim()) { console.log('not understood: ' + line.slice(0, 80)); bad++; } continue; }
    const src = by.get(m[1]); if (src === undefined) { console.log('no such number: ' + m[1]); bad++; continue; }
    const text = m[2].replace(/⏎/g, '\n');
    if (text && tags(text) !== tags(src)) { console.log(`tags differ, ${m[1]}: ${src.slice(0, 100)} => ${text.slice(0, 100)}`); bad++; }
    if (text) { const h = holes(text); for (const x of h) if (!holes(src).has(x)) { console.log(`unknown ${x}}, ${m[1]}`); bad++; } for (const x of holes(src)) if (!h.has(x)) console.log(`left out ${x}} in ${m[1]}: ${src.slice(0, 90)}`); }
    map[src] = text;
  }
  // "." for every number not mentioned: those stay as they are
  const left = [...todo].filter(([t]) => !(t in map) && !(t in all));
  if (process.argv.includes('--rest-same')) for (const [t] of left) map[t] = '';
  fs.writeFileSync(file, JSON.stringify(map, null, 0).replace(/","/g, '",\n"') + '\n');
  console.log(`${Object.keys(map).length} translations saved, ${process.argv.includes('--rest-same') ? 0 : left.length} left, ${bad} problems`);
  if (left.length && left.length < 25 && !process.argv.includes('--rest-same')) for (const [t, n] of left) console.log(`left ${n}|${t.slice(0, 80)}`);
} else {
  let open = 0;
  for (const c of CONFIG) if (!mode || c.id === mode) open += build(c).size;
  if (open) process.exit(3);   // only this: a sentence waits for its translation. A crash ends with 1
}
