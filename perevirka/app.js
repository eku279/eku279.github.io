import {pages, roles, languages, questions, translate} from './words.js';
import {loadFrame, markers} from './frame.js';

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const page = params.get('p'), role = params.get('r') ?? 'general';
const requested = params.get('l') ?? 'uk';
const lang = Object.hasOwn(languages, requested) ? requested : 'uk';
const t = translate(lang);
const localized = list => list && t(list);
const signs = {right:'✓', wrong:'✕', unsure:'?'};
const excerpt = s => [...s].slice(0,120).join('');
const shareOrCopy = (source, status) => {
  const copy = async (message = 'copied') => {
    try {
      await navigator.clipboard.writeText(source.value);
      status.textContent = t(message);
      return true;
    } catch {
      source.focus();
      source.select();
      status.textContent = t('manual');
      return false;
    }
  };
  const share = async () => {
    status.textContent = '';
    try { await navigator.share({text:source.value}); }
    catch (e) { if (e.name !== 'AbortError') status.textContent = t('noShare'); }
  };
  return {copy,share};
};

function maker() {
  $('maker').hidden = false;
  const options = (id, rows, selected) => {
    $(id).replaceChildren(...rows.map(([key,label]) => new Option(label,key,false,key===selected)));
  };
  options('page', [...pages].filter(([,names]) => t(names)).map(([key,names]) => [key,t(names)]),
    lang === 'zh' ? 'glossary' : null);
  function update() {
    const p = $('page').value, l = $('language').value || lang;
    const supported = Object.entries(languages).filter(([code]) => translate(code)(pages.get(p)));
    options('language', supported, l);
    const forReview = translate($('language').value);
    const choices = [...roles].filter(([,names]) => forReview(names));
    options('role', choices.map(([key,names]) => [key,t(names) || forReview(names)]), $('role').value || role);
    const url = new URL('/perevirka/', location.origin);
    url.search = new URLSearchParams({p,r:$('role').value,l:$('language').value});
    $('link').value = url.href;
    $('feedback').textContent = '';
  }
  update();
  for (const id of ['page','role','language']) $(id).onchange = update;
  const {copy,share} = shareOrCopy($('link'), $('feedback'));
  $('copyLink').onclick = () => copy();
  $('shareLink').onclick = share;
}

function fail(key) {
  $('intro').hidden = $('maker').hidden = $('review').hidden = true;
  $('error').hidden = false;
  $('message').textContent = t(key);
  $('retry').hidden = key !== 'failure';
  $('retry').onclick = () => location.reload();
  $('message').focus();
}

const storageKey = ['perevirka',page,lang,role].join(':');
const marks = new Map(), seen = new Set();
let last = '', persist = true;
function storageError() {
  $('storage').textContent = t('unavailable');
  $('privacy').hidden = true;
}
function restore(blocks) {
  let raw;
  try { raw = localStorage.getItem(storageKey); }
  catch { storageError(); return; }
  if (raw === null) return;
  const keys = new Set(blocks.map(b => b.key));
  try {
    const data = JSON.parse(raw);
    if (data?.version !== 1 || !Array.isArray(data.seen) || !Array.isArray(data.marks) ||
        typeof data.answer !== 'string' || typeof data.consent !== 'boolean' ||
        data.answer.length > 5000) throw Error('Invalid check');
    let damaged = false, changed = false;
    for (const id of data.seen) if (keys.has(id)) seen.add(id);
    for (const m of data.marks) {
      if (!m || typeof m.key !== 'string' || typeof m.kind !== 'string' ||
          !Object.hasOwn(signs,m.kind) || typeof m.note !== 'string' || m.note.length > 5000) {
        damaged = true;
      } else if (keys.has(m.key)) {
        marks.set(m.key,{kind:m.kind, note:m.kind === 'right' ? '' : m.note});
        seen.add(m.key);
      } else changed = true;
    }
    last = keys.has(data.last) ? data.last : '';
    $('answer').value = data.answer;
    $('consent').checked = data.consent;
    if (damaged || changed) $('restore').textContent = t(damaged ? 'broken' : 'changed');
  } catch { $('restore').textContent = t('broken'); }
}
function save() {
  if (!persist) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      version:1, last, seen:[...seen], marks:[...marks].map(([key,m]) => ({key,...m})),
      answer:$('answer').value, consent:$('consent').checked
    }));
  } catch { storageError(); }
}

function report(blocks) {
  const counts = {total:blocks.length, seen:seen.size, right:0, wrong:0, unsure:0,
    skipped:seen.size-marks.size, missed:blocks.length-seen.size};
  const points = [];
  for (const b of blocks) {
    const mark = marks.get(b.key);
    if (!mark) continue;
    counts[mark.kind]++;
    if (mark.kind !== 'right') points.push({
      kind:mark.kind, heading:b.title, excerpt:excerpt(b.text), fingerprint:b.hash, note:mark.note
    });
  }
  const now = new Date();
  const date = new Date(now - now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  const answer = $('answer').value, consent = $('consent').checked;
  let limits = t('limits');
  if (['dokazy','catechism','doma','odesa/30'].includes(page)) limits += '. ' + t(page);
  const data = {version:1, page, lang, role, date, counts, points, answer, consent, limits};
  const lines = [t('report'), t('page') + ': ' + t(pages.get(page)) + ' (/' + page + '/)',
    t('language') + ': ' + languages[lang], t('role') + ': ' + t(roles.get(role)), t('date') + ': ' + date,
    '', ...Object.entries(counts).map(([k,n]) => t(k) + ': ' + n), '', t('except') + ': ' + limits + '.'];
  points.forEach((point,i) => {
    lines.push('', (i+1) + '. ' + signs[point.kind] + ' ' + t(point.kind) + ' · ' + point.heading,
      point.excerpt, t('note') + ' ' + (point.note || '—'), '#' + point.fingerprint);
  });
  lines.push('', t(questions[role]), answer || '—', '', $('permission').textContent + ' ' + t(consent ? 'yes' : 'no'),
    '', '--- BEGIN PEREVIRKA JSON ---', JSON.stringify(data), '--- END PEREVIRKA JSON ---');
  $('report').value = lines.join('\n');
}

function review(blocks, reveal) {
  const markerMap = new Map();
  let selected;
  function paint(b) {
    const kind = marks.get(b.key)?.kind;
    const label = kind ? signs[kind] + ' ' + t(kind) : t('mark');
    b.marker.textContent = kind ? label : '+';
    if (kind) b.marker.dataset.value = kind;
    else delete b.marker.dataset.value;
    b.marker.setAttribute('aria-label', label + ' · ' + excerpt(b.text));
    b.marker.title = label;
  }
  function progress() {
    $('progress').textContent = t('progress',{n:marks.size,total:blocks.length});
    $('next').disabled = marks.size === blocks.length;
  }
  function change(b, kind, note = '') {
    if (kind) marks.set(b.key,{kind,note});
    else marks.delete(b.key);
    seen.add(b.key);
    last = b.key;
    paint(b);
  }
  function jump(b) {
    reveal(b);
    last = b.key;
    b.marker.focus({preventScroll:true});
    b.marker.scrollIntoView({block:'center',behavior:'instant'});
  }
  function close() {
    $('editor').hidden = true;
    $('bar').hidden = false;
    selected.marker.classList.remove('selected');
    selected.marker.focus({preventScroll:true});
    $('note').value = '';
    selected = null;
  }
  function editing() {
    const m = marks.get(selected.key);
    for (const choice of $('choices').children) choice.setAttribute('aria-pressed',m?.kind === choice.dataset.value);
    $('unmark').hidden = !m;
    $('writing').hidden = $('done').hidden = !m || m.kind === 'right';
    $('note').value = m?.note || '';
  }
  function open(b) {
    if (selected) selected.marker.classList.remove('selected');
    selected = b;
    seen.add(b.key);
    last = b.key;
    save();
    $('bar').hidden = true;
    $('editor').hidden = false;
    $('quote').textContent = excerpt(b.text);
    b.marker.classList.add('selected');
    editing();
    $('choices').firstElementChild.focus();
    b.marker.scrollIntoView({block:'center',behavior:'instant'});
  }
  function approve(group) {
    if (selected) close();
    // Never overwrite a correction, a doubt or its note with a bulk action.
    for (const b of group) if (!marks.has(b.key)) change(b,'right');
    progress();
    save();
  }
  markers(blocks, t, open, approve);
  for (const b of blocks) { paint(b); markerMap.set(b.marker,b); }
  progress();
  $('note').oninput = () => {
    marks.get(selected.key).note = $('note').value;
    save();
  };
  $('unmark').onclick = () => { change(selected); progress(); save(); close(); };
  for (const button of $('choices').children) button.onclick = () => {
    const kind = button.dataset.value;
    change(selected,kind,kind === 'right' ? '' : $('note').value);
    progress();
    save();
    if (kind === 'right') close();
    else {
      editing();
      $('note').focus();
      selected.marker.scrollIntoView({block:'center',behavior:'instant'});
    }
  };
  $('done').onclick = $('close').onclick = close;
  function escape(e) { if (e.key === 'Escape' && selected) close(); }
  document.addEventListener('keydown',escape);
  $('frame').contentDocument.addEventListener('keydown', escape);
  $('next').onclick = () => {
    const current = blocks.findIndex(b => b.key === last);
    for (let n=1; n<=blocks.length; n++) {
      const b = blocks[(current+n)%blocks.length];
      if (!marks.has(b.key)) { jump(b); save(); break; }
    }
  };

  // Count markers reaching the viewport, never an entire opened tab.
  const observe = entries => {
    if ($('review').hidden) return;
    const previous = seen.size;
    for (const entry of entries) {
      if (entry.isIntersecting && entry.intersectionRatio >= .5) seen.add(markerMap.get(entry.target).key);
    }
    if (previous !== seen.size) save();
  };
  const tracker = new IntersectionObserver(observe, {threshold:.5});
  function showReview() {
    persist = true;
    $('paper').hidden = true;
    $('review').hidden = false;
    $('frame').focus();
    const previous = blocks.find(b => b.key === last);
    if (previous) jump(previous);
    for (const b of blocks) tracker.observe(b.marker);
  }
  $('back').onclick = $('start').onclick = showReview;
  const resetConfirmation = () => {
    $('cancel').hidden = true;
    $('remove').textContent = t('remove');
  };
  $('finish').onclick = () => {
    observe(tracker.takeRecords());
    tracker.disconnect();
    $('review').hidden = $('intro').hidden = true;
    $('paper').hidden = $('end').hidden = false;
    resetConfirmation();
    $('sent').textContent = '';
    report(blocks);
    $('question').focus();
    window.scrollTo(0,0);
  };
  $('answer').oninput = $('consent').onchange = () => {
    persist = true;
    $('sent').textContent = '';
    save();
    report(blocks);
  };
  $('cancel').onclick = () => { resetConfirmation(); $('remove').focus(); };
  $('remove').onclick = () => {
    if ($('cancel').hidden) {
      $('cancel').hidden = false;
      $('remove').textContent = t('confirm');
      return;
    }
    resetConfirmation();
    persist = false;
    let removed = true;
    try { localStorage.removeItem(storageKey); } catch { removed = false; }
    marks.clear();
    seen.clear();
    last = $('answer').value = $('note').value = '';
    $('consent').checked = false;
    for (const b of blocks) paint(b);
    progress();
    report(blocks);
    $('sent').textContent = t(removed ? 'deleted' : 'deleteFail');
  };
  const {copy,share} = shareOrCopy($('report'), $('sent'));
  $('copy').onclick = () => copy();
  $('share').onclick = share;
  $('ig').onclick = async () => {
    if (await copy('paste')) window.open('https://ig.me/m/edi2730','_blank','noopener,noreferrer');
  };
  $('save').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([$('report').value],{type:'text/plain;charset=utf-8'}));
    a.download = 'check-' + page.replaceAll('/','-') + '-' + lang + '.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href),60000);
  };
}

async function init() {
  document.documentElement.lang = lang;
  document.title = t('title');
  document.querySelectorAll('[data-t]').forEach(el => el.textContent = t(el.dataset.t));
  $('paper').hidden = false;
  $('locale').textContent = languages[lang];
  if (lang !== requested || ['p','r','l'].some(k => params.getAll(k).length > 1)) return fail('invalid');
  if (page === null) return maker();
  if (!localized(pages.get(page)) || !localized(roles.get(role))) return fail('invalid');
  const name = t(pages.get(page));
  $('name').textContent = $('frame').title = name;
  $('job').textContent = t(roles.get(role));
  $('question').textContent = t(questions[role]);
  $('permission').textContent = t('consent',{role:t(roles.get(role)).toLowerCase()});
  $('close').setAttribute('aria-label', t('close'));
  $('next').setAttribute('aria-label', t('jump'));
  $('intro').hidden = false;
  $('estimate').textContent = t('loading');
  $('start').textContent = t('start');
  $('answer').value = '';
  $('consent').checked = false;
  try {
    const {blocks, reveal} = await loadFrame($('frame'), page, lang, t);
    restore(blocks);
    review(blocks, reveal);
    const text = blocks.map(b => b.text).join('\n');
    let words = 0;
    if (Intl.Segmenter) {
      const segmenter = new Intl.Segmenter(lang,{granularity:'word'});
      for (const word of segmenter.segment(text)) if (word.isWordLike) words++;
    } else {
      words = text.match(/\p{Script=Han}|[\p{L}\d]+/gu)?.length || 1;
    }
    const unit = {one:'слово', few:'слова', many:'слів'}[new Intl.PluralRules('uk').select(words)];
    $('estimate').textContent = t('estimate',{min:Math.ceil(words/180), n:words.toLocaleString(lang), unit});
    if (marks.size || last || $('answer').value) $('start').textContent = t('resume');
    $('start').disabled = false;
  } catch (error) {
    console.error(error);
    fail('failure');
  }
}
init();
