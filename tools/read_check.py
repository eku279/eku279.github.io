#!/usr/bin/env python3
"""python3 tools/read_check.py saved-report.txt

Needs the same Playwright Chromium as the page tests. Render *only* the trusted
checkout offline to verify the whole block, even past character 120. No report
text, note, URL, code or filename is passed into the browser. No server needed.
"""
import argparse
import html
import json
from pathlib import Path
import re
from functools import lru_cache
import unicodedata
from collections import defaultdict

ROOT = Path(__file__).resolve().parents[1]
PAGES = {'ne-naodyntsi', 'dytyna', 'veteran', 'glossary', 'catechism', 'dokazy', 'doma', 'nedilia', 'rodyna', 'udvoh',
         'tulip', 'odesa/30'}
BOOKS = {'w': 'catechism/westminster-shorter-catechism.uk.json',
         'b': 'catechism/baptist-catechism-1695.uk.json'}
BEGIN = '--- BEGIN PEREVIRKA JSON ---'
END = '--- END PEREVIRKA JSON ---'


def read_report(path):
    if path.stat().st_size > 64 * 1024 * 1024:
        raise ValueError('Report too large')
    lines = path.read_text('utf-8-sig').rstrip().rsplit('\n', 3)
    if len(lines) != 4 or lines[1] != BEGIN or lines[3] != END:
        raise ValueError('Missing JSON markers')
    data = json.loads(lines[2])
    if not isinstance(data, dict) or data.get('version') != 1:
        raise ValueError('Unknown report format')
    page, lang, points = data.get('page'), data.get('lang'), data.get('points')
    if not isinstance(page, str) or page not in PAGES or lang not in ('uk', 'en', 'zh'):
        raise ValueError('Unknown page or language')
    if (lang == 'zh' and page != 'glossary') or not isinstance(points, list) or len(points) > 10000:
        raise ValueError('Invalid report')
    for p in points:
        if (not isinstance(p, dict) or p.get('kind') not in ('wrong', 'unsure')
                or not isinstance(p.get('fingerprint'), str)
                or not re.fullmatch('[0-9a-f]{16}', p['fingerprint'])
                or not isinstance(p.get('excerpt'), str) or not 0 < len(p['excerpt']) <= 120):
            raise ValueError('Invalid point')
    return page, lang, points


def inventory(page, lang):
    from playwright.sync_api import sync_playwright
    # Only these local routes can be fulfilled. The allowlisted strings select
    # repository constants. Notes are not interpreted or even printed.
    path = '/' + page + ('/en/' if page == 'catechism' and lang == 'en' else '/')
    origin = 'http://review.invalid'
    files = {path: path.strip('/') + '/index.html',
             '/frame.js': 'perevirka/frame.js', '/words.js': 'perevirka/words.js',
             '/doma/lessons.js': 'doma/lessons.js'}

    def local(route):
        url = route.request.url
        if url == origin + '/':
            return route.fulfill(body='<iframe></iframe>', content_type='text/html')
        for suffix, filename in files.items():
            if url == origin + suffix:
                return route.fulfill(path=ROOT / filename,
                                     content_type=('text/javascript' if suffix.endswith('.js') else 'text/html') + '; charset=utf-8')
        route.abort()

    with sync_playwright() as p:
        browser = p.chromium.launch()
        try:
            context = browser.new_context(offline=True, service_workers='block')
            context.route('**/*', local)
            tab = context.new_page()
            tab.goto(origin + '/')
            return tab.evaluate("""async ([page, lang]) => {
              const {loadFrame} = await import('/frame.js');
              const {translate} = await import('/words.js');
              const {blocks} = await loadFrame(document.querySelector('iframe'), page, lang, translate(lang));
              return blocks.map(b => ({
                text:b.text, title:b.title, hash:b.hash, tag:b.el.tagName,
                entry:b.el.closest('article.q,details[id]')?.id || '',
                field:b.el.matches('.also') ? b.el.parentElement.lang.split('-')[0] + '_also'
                    : b.el.matches('.facts p') ? 'facts' : '',
                proof:b.el.matches('article.q details li') ?
                    [...b.el.parentElement.children].indexOf(b.el) : -1
              }));
            }""", [page, lang])
        finally:
            browser.close()


def normalize(s, lang):
    other = 'u-a' if lang == 'en' else 'e-n'
    s = re.sub(r'<title>.*?</title>', '', s)
    s = re.sub(f'<{other}>.*?</{other}>', '', s)
    s = re.sub(r'<(?:br|small|cite|div|p|/(?:td|th|b|s|small|cite|button|div|p))\b[^>]*>', ' ', s)
    s = re.sub(r'</?[a-zA-Z0-9][^<>]*>', '', s)
    s = html.unescape(s).replace(r"\'", "'").replace(r'\"', '"').replace(r'\n', ' ')
    s = ' '.join(unicodedata.normalize('NFC', s).split())
    return re.sub(r' ([,.;!?»])', r'\1', s)


class Sources:
    """Prefer editable sources. Also index the embedded data for assembled rows."""
    def __init__(self, page, lang):
        self.page, self.lang = page, lang
        self.lines = {}
        self.entries = {}
        names = []
        if page == 'dokazy':
            names.extend(['dokazy/rules.json', 'dokazy/template.html'])
        if page == 'glossary':
            names.append('glossary/glossary.json')
        if page == 'catechism':
            if lang == 'en':
                names.append('tools/twins/catechism.json')
        if page == 'doma':
            names.append('doma/lessons.js')
        names.append(page + '/index.html')
        if page == 'catechism' and lang == 'en':
            names.append('catechism/en/index.html')
        if page == 'catechism':
            names.extend(BOOKS.values())
        for filename in names:
            lines = (ROOT / filename).read_text('utf-8').splitlines()
            self.lines[filename] = [normalize(s, lang) for s in lines]
            if filename in BOOKS.values() or filename == 'glossary/glossary.json':
                start = last = None
                prefix = next((k for k, v in BOOKS.items() if v == filename), '')
                for n, s in enumerate(lines):
                    m = re.match(r'\s+"(?:number|id)": "?([\w-]+)', s)
                    if not m or (prefix and not m[1].isdigit()):
                        continue
                    if start is not None:
                        self.entries[last] = (filename, start, n)
                    last, start = prefix + m[1], n
                if start is not None:
                    self.entries[last] = (filename, start, len(lines))

    def find(self, block):
        return self.search(block['text'], block['entry'], block['tag'], block['field'], block['proof'])

    @lru_cache(maxsize=4096)
    def search(self, text, entry, tag, field, proof):
        if self.page == 'dokazy' and tag == 'SMALL':
            return [f'dokazy/template.html:{i} (template)'
                    for i, s in enumerate(self.lines['dokazy/template.html'], 1)
                    if 'g.cats.filter' in s and text.partition(':')[0] in s]
        record = self.entries.get(entry)
        if record and not (self.page == 'catechism' and tag == 'SUMMARY'):
            filename, first, end = record
            lines = self.lines[filename]
            if self.page == 'glossary':
                if tag == 'SUMMARY':
                    field = self.lang
                if field == 'facts':
                    field = 'verse'
                    for i in range(first, end):
                        for key in ('note_en', 'question_uk'):
                            if lines[i].startswith(f'"{key}": "'):
                                value = lines[i].split('"', 3)[3].rstrip(',"')
                                if value and text.endswith(value):
                                    return [f'{filename}:{i+1}']
                if field:
                    for i in range(first, end):
                        if lines[i].startswith(f'"{field}":'):
                            return [f'{filename}:{i+1} (field)']
            if proof >= 0:
                # Reading mode omits segments whose list of proofs is empty.
                rows = [i for i in range(first, end) if lines[i] == '"proofs": [']
                if proof < len(rows):
                    return [f'{filename}:{rows[proof]+1} (references)']
            for i in range(first, end):
                if text in lines[i]:
                    return [f'{filename}:{i+1}']
            # Fallback for assembled blocks whose fields have moved.
            return [f'{filename}:{first+1} (entry)']
        if self.page == 'glossary' and tag == 'H1':
            for i, line in enumerate(self.lines['glossary/index.html'], 1):
                if 'h1:' in line and text in line:
                    return [f'glossary/index.html:{i}']
        for filename, lines in self.lines.items():
            matches = [f'{filename}:{i}' for i, line in enumerate(lines, 1)
                       if text in line]
            if matches:
                # Prefer a complete literal over mentions in e.g. a footer.
                exact = [f'{filename}:{i}' for i, line in enumerate(lines, 1)
                         if (f'"{text}"' in line or f"'{text}'" in line or line == text)]
                return exact or matches
        # The renderer has already confirmed every character. In templates the
        # two cells or the fields of a card can live in separate string literals.
        words = text.split()
        for size in (10, 6, 4, 3, 2, 1):
            if len(words) < size:
                continue
            chunks = [' '.join(words[i:i+size]) for i in range(len(words)-size+1)]
            for chunk in sorted(chunks, key=len, reverse=True):
                if len(chunk) < 6:
                    break
                for filename, lines in self.lines.items():
                    matches = [i for i, line in enumerate(lines, 1) if chunk in line]
                    if len(matches) == 1:
                        return [f'{filename}:{matches[0]} (part of block)']
        return []


def locate(page, lang, points):
    if not points:
        return
    lookup = defaultdict(list)
    for block in inventory(page, lang):
        lookup[block['hash'], block['text'][:120]].append(block)
    sources = Sources(page, lang)
    for i, point in enumerate(points, 1):
        matches = lookup[point['fingerprint'], point['excerpt']]
        same_heading = [b for b in matches if b['title'] == point.get('heading')]
        matches = same_heading or matches
        results = set()
        for b in matches:
            results.update(sources.find(b))
        where = ', '.join(sorted(results)) or (
            f'{page}/index.html (on the page, put together by its script: no single line)' if matches
            else 'text has changed')
        print(f"{i}. {point['kind']}  {where}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('report', type=Path)
    args = parser.parse_args()
    try:
        locate(*read_report(args.report))
    except (ValueError, OSError, ImportError, RecursionError) as exc:
        parser.error(str(exc))


if __name__ == '__main__':
    main()
