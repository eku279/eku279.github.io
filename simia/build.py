"""Build simia/index.html from the bilingual template, evenings and site Bible."""
from functools import cache
from hashlib import sha256
from html import escape, unescape
from pathlib import Path
import json
import re

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
LANG = ("uk", "en")
FILES = {"LUK": "gospels", "PSA": "psalms", "EPH": "letters", "COL": "letters", "2TI": "letters"}
# Fingerprint of the ordered (language, reference, verse text) list at editorial review.
# Compare changes against interpreter/bible before updating this value.
DIGEST = "a1794155571f8a24cf7ca36ecb2c3b3a21ae0bae854eaf3398eab6de2366e32c"


def pair(uk, en):
    return f'<span lang="uk">{escape(uk)}</span><span lang="en">{escape(en)}</span>'


def links(url, uk, en):
    return (f'<a lang="uk" href="{url}">{escape(uk)}</a>'
            f'<a lang="en" href="{url}en/">{escape(en)}</a>')


@cache
def source(lang, file):
    return json.loads((ROOT / "interpreter/bible" / f"{lang}-{file}.json").read_text("utf-8"))


def verse(lang, book, chapter, number):
    key = f"{lang} {book} {chapter}:{number}"
    try:
        text = source(lang, FILES[book])[book]["v"][str(chapter)][str(number)]
    except KeyError:
        raise ValueError(f"Missing verse {key}") from None
    if not isinstance(text, str) or not text.strip():
        raise ValueError(f"Empty verse {key}")
    return key, text


def scripture(book, chapters, start, end):
    blocks = []
    for lang, chapter in zip(LANG, chapters):
        lines = []
        for n in range(start, end + 1):
            key, text = verse(lang, book, chapter, n)
            lines.append(f'<p><sup>{n}</sup><span data-verse-key="{key}">{escape(text)}</span></p>')
        blocks.append(f'<div lang="{lang}" class="bible">' + '\n'.join(lines) + '</div>')
    return ''.join(blocks)


def verify(html):
    # Compare the actual HTML, including line breaks and dialogue punctuation.
    rows = re.findall(r'<span data-verse-key="([^"]+)">([^<]*)</span>', html)
    verses = []
    for key, raw in rows:
        lang, book, ref = key.split()
        expected = verse(lang, book, *map(int, ref.split(':')))
        if (key, unescape(raw)) != expected:
            raise ValueError(f"Scripture changed in HTML: {key}")
        verses.append(expected)
    digest = sha256(json.dumps(verses, ensure_ascii=False).encode()).hexdigest()
    if digest != DIGEST:
        raise ValueError(f"Scripture changed or missing. Check references and sources. {digest}")


def evening(n, item):
    c, a, b = item['passage']
    url = f"/sections/{item['section']}/"
    for suffix in ('', 'en/'):
        if not (ROOT / url[1:] / suffix / 'index.html').exists():
            raise ValueError(url + suffix)
    def field(name):
        return pair(*item[name])
    ref = f"{c}:{a}–{b}"
    citation = pair(f"Луки {ref}", f"Luke {ref}")
    name = pair(f"Вечір {n}", f"Evening {n}")
    note = f'<aside>{field("note")}</aside>' if "note" in item else ''
    passage = scripture("LUK", (c, c), a, b)
    questions = ''.join(f'<dt>{pair(*labels)}</dt><dd class="{key}">{field(key)}</dd>'
                        for key, labels in [('small', ('До 6 років', 'Under 6')),
                                            ('older', ('6–11 років', 'Ages 6–11')),
                                            ('adult', ('Підліткам і дорослим', 'Teens and adults'))])
    details = f"""
<div class="row">
<details class="evening" id="vechir-{n}">
<summary><span><small>{name} · <span class="ref">{citation}</span></small>{field("title")}</span></summary>
<div class="reading">
<a href="#sohodni" class="use primary js">{pair('Взяти на сьогодні', 'Use tonight')} ↑</a>
{note}<div class="passage">{passage}</div>
<h3>{pair('Головне', 'Main point')}</h3><p class="point">{field('point')}</p>
<h3>{pair('Одне запитання на вибір', 'Choose one question')}</h3><dl>{questions}</dl>
<h3>{pair('Молитва', 'Prayer')}</h3><p class="prayer">{field('prayer')}</p>
{links(url, 'Читати більше →', 'Longer reading →')}
</div></details>
<label class="tick js"><input type="checkbox" value="{n}"><span class="sr">{pair('Прочитали', 'Finished')} · {name}</span></label>
</div>"""
    return details, f'<li><b>{citation}</b> {field("title")}</li>'


def build():
    items = json.loads((HERE / "evenings.json").read_text('utf-8'))
    if len(items) != 14:
        raise ValueError("Expected fourteen evenings")
    rows, sheet = zip(*(evening(n, t) for n, t in enumerate(items, 1)))
    rodyna = (ROOT / 'rodyna/index.html').read_text("utf-8")
    safety = rodyna.split('id="bezpeka"', 1)[1].split('<ul>', 1)[1].split('</ul>', 1)[0]
    contact = rodyna.split('<footer>', 1)[1].splitlines()
    # This page says «ви»; the borrowed lines say «ти». The numbers stay as they are.
    def polite(s):
        for a, b in [('Якщо тобі немає 18, спершу скажи', 'Якщо вам немає 18, спершу скажіть'),
                     ('Якщо ти в небезпеці, дзвони 112', 'Якщо ви в небезпеці, дзвоніть 112'),
                     ('уночі дзвони 102', 'уночі дзвоніть 102')]:
            s = s.replace(a, b)
        return s.replace('0 800 210 160', '<span style="white-space:nowrap">0 800 210 160</span>')
    notice = (ROOT / 'interpreter/README.md').read_text('utf-8').split('- Ukrainian Bible: ', 1)[1].splitlines()[0]
    notice = re.sub(r'\[([^]]+)\]\(([^)]+)\)', r'<a href="\2">\1</a>', escape(notice))
    notice = notice.replace('`bible/uk-*.json`', '<code>bible/uk-*.json</code>')
    # With scripting off, show the prompts for the visible language's native select.
    fallback = []
    for selector, lang in (("html:not(:has(#english:checked))", "uk"), ("html:has(#english:checked)", "en")):
        for i in range(6):
            fallback.append(f'{selector} #sohodni:has(#who-{lang} option:nth-child({i+1}):checked) '
                            f'[data-who="{i}"]{{display:block}}')
    inserts = {
        "fallback": '\n'.join(fallback),
        "evenings": ''.join(rows), "sheet": '\n'.join(sheet),
        "safety": polite(safety), "contact": polite('\n'.join(contact[2:4])), "notice": notice,
        "psalm": scripture('PSA', (116, 117), 1, 2),
        "why": ''.join('<h3>'+pair(uk, en)+'</h3>'+scripture(book, (uc, ec), n, n)
                       for uk, en, book, uc, ec, n in [
                           ('Псалом 77:4', 'Psalm 78:4', 'PSA', 77, 78, 4),
                           ('Ефесян 6:4', 'Ephesians 6:4', 'EPH', 6, 6, 4),
                           ('2 Тимофію 1:5', '2 Timothy 1:5', '2TI', 1, 1, 5),
                           ('2 Тимофію 3:15', '2 Timothy 3:15', '2TI', 3, 3, 15),
                           ('Колосян 3:16', 'Colossians 3:16', 'COL', 3, 3, 16)])
    }
    html = (HERE / 'template.html').read_text("utf-8")
    html = re.sub(r'{{([^{}|]+)\|([^{}|]+)}}', lambda m: pair(*m.groups()), html)
    html = re.sub(r'{{(\w+)}}', lambda m: inserts[m[1]], html)
    if '{{' in html or 'data-report' not in html or '0 800 210 160' not in inserts['contact']:
        raise ValueError("Unfilled template or missing helpline")
    verify(html)
    (HERE / 'index.html').write_text(html, encoding='utf-8')


if __name__ == '__main__':
    build()
