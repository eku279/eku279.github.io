"""python3 narody/build.py writes index.html from template.html, peoples.json and the site's Bible files.
The woven bands are drawn here by simple rules. They are invented, not the folk patterns of any people."""
from html import escape, unescape
from pathlib import Path
from urllib.parse import quote
import json
import re

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
FILE = {'PSA': 'psalms', 'MAT': 'gospels', 'LUK': 'gospels', 'JHN': 'gospels', 'ACT': 'gospels'}
BOOK = {'MAT': ('Матвія', 'Matthew'), 'LUK': ('Луки', 'Luke'), 'JHN': ('Івана', 'John'), 'ACT': ('Дії', 'Acts'),
        'ROM': ('Римлян', 'Romans'), '2CO': ('2 Коринтян', '2 Corinthians'), 'GAL': ('Галатів', 'Galatians'),
        'COL': ('Колосян', 'Colossians'), '2TH': ('2 Солунян', '2 Thessalonians'), '1TI': ('1 Тимофію', '1 Timothy'),
        'HEB': ('Євреїв', 'Hebrews'), 'REV': ('Об’явлення', 'Revelation')}
INDIGO, RED, GOLD, WOOL, GREEN, BROWN = '#2b3a78', '#a5302c', '#e0a526', '#efe9db', '#2f6e5b', '#54301f'


def pair(uk, en):
    uk, en = (re.sub(r'(\d) (?=\d|мільйон)', '\\1\u00a0', t) for t in (uk, en))   # numbers stay on one line
    return f'<span lang="uk">{escape(uk, False)}</span><span lang="en">{escape(en, False)}</span>'


def verses(l, book, c, a, z):
    data = json.loads((ROOT / 'interpreter/bible' / f'{l}-{FILE.get(book, "letters")}.json').read_text('utf-8'))[book]['v'][str(c)]
    return [data[str(n)] for n in range(a, z + 1)]


def ref(book, c, a, z):
    return pair(*(f'{n} {c}:{a}' + (f'–{z}' if z > a else '') for n in BOOK[book]))


def scripture(book, c, a, z):
    """Whole verses, unchanged; only line breaks become spaces."""
    out = ''
    for l in ('uk', 'en'):
        text = ' '.join(f'<span data-v="{l} {book} {c}:{a + i}">{escape(" ".join(t.split()), False)}</span>'
                        for i, t in enumerate(verses(l, book, c, a, z)))
        out += f'<span lang="{l}">{text}</span>'
    return f'<blockquote><p>{out}</p><cite>{ref(book, c, a, z)}</cite></blockquote>'


# One rule for each band: (width, height, ground, rule that gives the colour of a stitch).
def dia(x, y, w, h):
    return abs(x - (w - 1) / 2) + abs(y - (h - 1) / 2)


BANDS = [
    (18, 9, INDIGO, lambda x, y: RED if dia(x, y, 17, 9) < 3 else WOOL if dia(x, y, 17, 9) < 5 else GOLD if dia(x, y, 17, 9) in (7, 8) else None),
    (8, 9, RED, lambda x, y: WOOL if abs(x - 4) == y % 5 else GOLD if y in (4,) and x == 0 else None),
    (12, 9, GREEN, lambda x, y: GOLD if y // 2 == min(x, 11 - x) // 1 - 1 else WOOL if y > 6 and x in (5, 6) else None),
    (16, 9, WOOL, lambda x, y: INDIGO if (x + y) % 8 in (0, 1) or (x - y) % 8 in (0, 1) else None),
    (10, 9, GOLD, lambda x, y: RED if x < 5 and 2 <= y <= 6 and dia(x, y - 2, 5, 5) < 3 else BROWN if x > 6 and y % 2 else None),
    (14, 9, INDIGO, lambda x, y: GOLD if y == abs(x - 7) + 1 else WOOL if y == abs(x - 7) + 3 else None),
    (12, 9, BROWN, lambda x, y: GOLD if x < 9 and dia(x, y, 9, 9) == 4 else RED if x < 9 and dia(x, y, 9, 9) < 2 else None),
    (16, 9, RED, lambda x, y: WOOL if y in (1, 7) and x % 4 < 2 else GOLD if x < 11 and 2 <= y <= 6 and dia(x, y - 2, 11, 5) < 4 else None),
    (12, 9, WOOL, lambda x, y: GREEN if (x // 3 + y // 3) % 2 else RED if x % 3 == 1 and y % 3 == 1 else None),
    (14, 9, GOLD, lambda x, y: INDIGO if dia(x, y, 13, 9) in (3, 6) else RED if dia(x, y, 13, 9) < 2 else None),
    (10, 9, GREEN, lambda x, y: WOOL if x == 9 - y or x == y else GOLD if y == 4 and x in (0, 9) else None),
    (20, 9, INDIGO, lambda x, y: WOOL if (y == 2 and x < 12) or (x == 11 and 2 <= y <= 6) or (y == 6 and 6 <= x <= 11) or (x == 6 and 4 <= y <= 6) else GOLD if x == 15 and 3 <= y <= 5 else None),
    (8, 9, WOOL, lambda x, y: RED if (y + (x // 2)) % 4 == 0 else None),
    (18, 9, BROWN, lambda x, y: WOOL if dia(x, y, 17, 9) in (4,) else GOLD if dia(x, y, 17, 9) < 3 else RED if dia(x, y, 17, 9) > 9 else None),
]


def band(i):
    w, h, ground, rule = BANDS[i]
    S, H = 8, h + 2                       # a plain line of weft above and below
    runs = {}
    for y in range(h):
        x = 0
        while x < w:
            c, n = rule(x, y), 1
            while x + n < w and rule(x + n, y) == c:
                n += 1
            if c:
                runs.setdefault(c, []).append(f'M{x * S} {(y + 1) * S}h{n * S}v{S}H{x * S}z')
            x += n
    body = ''.join(f'<path fill="{c}" d="{"".join(d)}"/>' for c, d in runs.items())
    # The thread: a fine dark line between rows, and a finer one between stitches.
    weave = (f'<path stroke="#0b0d1c" stroke-opacity=".26" d="{"".join(f"M0 {y * S}.5H{w * S}" for y in range(H))}"/>'
             f'<path stroke="#fff" stroke-opacity=".13" stroke-width="2" d="{"".join(f"M{x * S + 4} 0V{H * S}" for x in range(w))}"/>')
    edge = GOLD if ground != GOLD else RED
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w * S} {H * S}" width="{w * S}" height="{H * S}" shape-rendering="crispEdges">'
           f'<path fill="{ground}" d="M0 0h{w * S}v{H * S}H0z"/><path fill="{edge}" d="M0 0h{w * S}v3H0z"/>{body}{weave}</svg>')
    return f'.b{i + 1}{{background-image:url("data:image/svg+xml,{quote(svg, safe=" =:/;,()#".replace("#", ""))}")}}'


def people(i, p):
    n = i + 1
    return f'''<details class="people" id="{p['id']}" name="people">
<summary><i class="band b{n}"></i><span class="sum"><b>{pair(*p['name'])}</b><span class="own" lang="{p['ol']}" dir="auto">{p['own']}</span><span class="count">{pair(*p['count'])}</span></span></summary>
<div class="card">
<p class="fact">{pair(*p['fact'])}</p>
<dl><div><dt>{pair('Віра більшості', 'Main religion')}</dt><dd>{pair(*p['faith'])}</dd></div>
<div><dt>{pair('Біблія', 'Bible')}</dt><dd>{pair(*p['bible'])}</dd></div></dl>
<h4>{pair('Молитва', 'Prayer')}</h4>
<p class="prayer">{pair(*p['prayer'])}</p>
{scripture(*p['verse'])}
<p class="src"><a href="{p['src']}">{pair('Дані Joshua Project (англійською)', 'Joshua Project data')}</a>{' · <a href="https://www.ohchr.org/en/documents/country-reports/ohchr-assessment-human-rights-concerns-xinjiang-uyghur-autonomous-region">' + pair('Звіт ООН (англійською)', 'UN report') + '</a>' if p['id'] == 'uihury' else ''}</p>
</div></details>'''


def build():
    items = json.loads((HERE / 'peoples.json').read_text('utf-8'))
    assert len(items) == len(BANDS) == 14
    notice = (ROOT / 'interpreter/README.md').read_text('utf-8').split('- Ukrainian Bible: ', 1)[1].split(' The wording is unchanged', 1)[0]
    notice = re.sub(r'\[([^]]+)\]\(([^)]+)\)', r'<a href="\2">\1</a>', escape(notice, False))
    put = {
        'bands': '\n'.join(band(i) for i in range(14)),
        'cloth': ''.join(f'<i class="band b{i + 1}"></i>' for i in range(14)),
        'near': '\n'.join(people(i, p) for i, p in enumerate(items) if p['near']),
        'far': '\n'.join(people(i, p) for i, p in enumerate(items) if not p['near']),
        'sheet': ''.join(f'<li><b>{pair(*p["name"])}</b>, {pair(*p["count"])}. {ref(*p["verse"])}</li>' for p in items),
        'notice': notice,
    }
    html = (HERE / 'template.html').read_text('utf-8')
    html = re.sub(r'\[\[(\w+) (\d+):(\d+)(?:-(\d+))?\]\]', lambda m: scripture(m[1], int(m[2]), int(m[3]), int(m[4] or m[3])), html)
    html = re.sub(r'{{([^{}|]+)\|([^{}|]+)}}', lambda m: f'<span lang="uk">{m[1]}</span><span lang="en">{m[2]}</span>', html)
    html = re.sub(r'(\d) (?=\d{3}\b)', '\\1\u00a0', html)
    html = re.sub(r'{{(\w+)}}', lambda m: put[m[1]], html)
    if '{{' in html or '[[' in html:
        raise ValueError('Unfilled place in the template')
    for key, got in re.findall(r'<span data-v="([^"]+)">([^<]*)</span>', html):
        l, book, cv = key.split()
        c, v = map(int, cv.split(':'))
        if unescape(got) != ' '.join(verses(l, book, c, v, v)[0].split()):
            raise ValueError('Scripture changed: ' + key)
    (HERE / 'index.html').write_text(html, 'utf-8')


if __name__ == '__main__':
    build()
