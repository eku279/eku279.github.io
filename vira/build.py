"""Build vira/index.html from content.json, template.html and the site Bible.

Edit content.json (the texts) or template.html (the layout and the other parts), then run
python3 vira/build.py and python3 vira/tests/test_page.py. Never edit index.html by hand.
"""
from functools import cache
from html import escape, unescape
from math import atan2, degrees, hypot
from pathlib import Path
import json
import re

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
GOSPELS = ("MAT", "MRK", "LUK", "JHN")
NAMES = {"PSA": ("Псалом", "Psalm"), "MAT": ("Матвія", "Matthew"), "MRK": ("Марка", "Mark"), "LUK": ("Луки", "Luke"),
         "JHN": ("Івана", "John"), "ROM": ("Римлян", "Romans"), "HEB": ("Євреїв", "Hebrews"), "1JN": ("1 Івана", "1 John")}


def pair(uk, en):
    return f'<span lang="uk">{escape(uk, quote=False)}</span><span lang="en">{escape(en, quote=False)}</span>'


@cache
def source(lang, book):
    part = "psalms" if book == "PSA" else "gospels" if book in GOSPELS else "letters"
    return json.loads((ROOT / "interpreter/bible" / f"{lang}-{part}.json").read_text("utf-8"))[book]


def verse(lang, book, chapter, number):
    text = source(lang, book)["v"][str(chapter)][str(number)]
    if not text.strip():
        raise ValueError(f"Empty verse {lang} {book} {chapter}:{number}")
    return text


def numbers(lang, book, chapter, start, end):
    """The verses of an English reference in this language. The Ukrainian psalms have their own numbers."""
    out = []
    for n in range(start, end + 1):
        c, v = chapter, n
        if lang == "uk" and book == "PSA":
            c, v = map(int, source("uk", "PSA")["map"][f"{chapter}:{n}"][0].split(":"))
        if (c, v) not in out:
            out.append((c, v))
    return out


def reference(lang, passages):
    parts, last = [], None
    for book, chapter, start, end in passages:
        vs = numbers(lang, book, chapter, start, end)
        c, a, z = vs[0][0], vs[0][1], vs[-1][1]
        span = f"{a}–{z}" if z != a else str(a)
        name = NAMES[book][lang == "en"]
        if (book, c) == last:
            parts.append(f"{span}")
        elif last and last[0] == book:
            parts.append(f"{c}:{span}")
        else:
            parts.append(f"{name} {c}:{span}")
        last = (book, c)
    text = parts[0] + "".join(("; " if ":" in p or not p[0].isdigit() else ", ") + p for p in parts[1:])
    return text


def both(passages):
    return pair(reference("uk", passages), reference("en", passages))


def scripture(passages):
    blocks = []
    for lang in ("uk", "en"):
        rows, last = [], None
        for book, chapter, start, end in passages:
            for c, n in numbers(lang, book, chapter, start, end):
                gap = ' class="gap"' if last and last != (book, c, n - 1) else ""
                rows.append(f'<p{gap}><sup>{n}</sup><span data-verse="{lang} {book} {c}:{n}">{escape(verse(lang, book, c, n), quote=False)}</span></p>')
                last = (book, c, n)
        note = ""
        if lang == "uk" and passages[0][0] == "PSA":
            note = f'<p class="note">У перекладі Огієнка й багатьох інших це Псалом {passages[0][1]}.</p>'
        blocks.append(f'<div class="bible" lang="{lang}"><p class="ref">{reference(lang, passages)}</p>{"".join(rows)}{note}</div>')
    return "".join(blocks)


def quote(lang, book, chapter, number, words):
    """A part of a verse: refuse to build if the words are not in the source."""
    if words not in verse(lang, book, chapter, number):
        raise ValueError(f"Not in {lang} {book} {chapter}:{number}: {words}")
    return escape(words, quote=False)


def check_links(html):
    for href in set(re.findall(r'<a [^>]*?href="(/[^"]*)"', html)):
        path, _, mark = href.partition("#")
        file = ROOT / path.split("?")[0].lstrip("/") / "index.html"
        if not file.exists():
            raise ValueError(f"No page for {href}")
        if mark and mark != "en" and f'id="{mark}"' not in file.read_text("utf-8") and f'"id":"{mark}"' not in file.read_text("utf-8"):
            raise ValueError(f"No #{mark} in {path}")


def links(rows):
    return '<ul class="more">' + "".join(
        f'<li><a lang="uk" href="{uk}">{escape(a, quote=False)}</a><a lang="en" href="{en}">{escape(b, quote=False)}</a></li>'
        for uk, en, a, b in rows) + "</ul>"


def ps(rows):
    return "".join(f"<p>{pair(*r)}</p>" for r in rows)


def care(d):
    return f'<p class="care"><a href="#bilshe">{pair(*d["care"])}</a></p>\n' if "care" in d else ""


def door(d):
    return f'''<details class="door" id="{d["id"]}">
<summary><h3>{pair(*d["title"])}</h3></summary>
<div class="in">
<p class="heard">{pair(*d["heard"])}</p>
{scripture(d["read"])}
<h4>{pair("Що тут видно", "What this shows")}</h4>
{ps(d["shows"])}
<h4>{pair("Молитва", "A prayer")}</h4>
<p class="pray">{pair(*d["pray"])}</p>
<h4>{pair("Один крок на сьогодні", "One step for today")}</h4>
<p>{pair(*d["step"])}</p>
{care(d)}<h4>{pair("Далі", "Go on")}</h4>
{links(d["links"])}
</div>
</details>'''


def person(p):
    return f'''<details class="row"><summary><h3>{pair(*p["name"])}</h3></summary><div class="in">{scripture(p["read"])}<p>{pair(*p["text"])}</p></div></details>'''


def day(n, d):
    return f'''<details class="row"><summary><h3><small>{pair(f"День {n}", f"Day {n}")} · {both(d["read"])}</small>{pair(*d["title"])}</h3></summary><div class="in">{scripture(d["read"])}<h4>{pair("Подумай", "Think")}</h4><p>{pair(*d["ask"])}</p><h4>{pair("Помолися", "Pray")}</h4><p class="pray">{pair(*d["pray"])}</p></div></details>'''


# The chain. One link seen from the front and one from the side, again and again.
FRONT = '<ellipse rx="5.6" ry="9.5" fill="none" stroke="var(--chain)" stroke-width="3.1"/>'
SIDE = '<path d="M0-7.5V7.5" stroke="var(--chain)" stroke-width="3.6" stroke-linecap="round"/>'


def along(points, step=13.0):
    """Links set one after another along a curve given as points."""
    out, left, i = [], step / 2, 0
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        d = hypot(x1 - x0, y1 - y0)
        while left <= d:
            t = left / d
            a = degrees(atan2(y1 - y0, x1 - x0)) - 90
            out.append(f'<g transform="translate({x0 + (x1 - x0) * t:.1f} {y0 + (y1 - y0) * t:.1f}) rotate({a:.1f})">{(FRONT, SIDE)[i % 2]}</g>')
            left, i = left + step, i + 1
        left -= d
    return "".join(out)


def bezier(p0, p1, p2, p3, n=60):
    return [tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d for a, b, c, d in zip(p0, p1, p2, p3))
            for t in (k / n for k in range(n + 1))]


def build():
    c = json.loads((HERE / "content.json").read_text("utf-8"))
    if (len(c["doors"]), len(c["people"]), len(c["days"])) != (8, 5, 7):
        raise ValueError("Expected eight doors, five people and seven days")
    f = c["friend"]
    ul = lambda rows: "<ul>" + "".join(f"<li>{pair(*r)}</li>" for r in rows) + "</ul>"
    notice = (ROOT / "interpreter/README.md").read_text("utf-8").split("- Ukrainian Bible: ", 1)[1].splitlines()[0]
    notice = re.sub(r"\[([^]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', escape(notice, quote=False))
    notice = re.sub(r"`([^`]+)`", r"<code>\1</code>", notice)
    fill = {
        "father": f'<span lang="uk">«{quote("uk", "MRK", 9, 24, "Вірую! Допоможи моєму невірству.")[:-1]}»</span><span lang="en">{quote("en", "MRK", 9, 24, "“I do believe; help my unbelief!”")}</span>',
        "anchorverse": f'<span lang="uk">«{quote("uk", "HEB", 6, 19, "Ця надія – немов якір для душі, тверда й непорушна.")[:-1]}»</span><span lang="en">“{quote("en", "HEB", 6, 19, "We have this hope as an anchor for the soul, firm and secure.")}”</span>',
        "minuteverse": scripture([["PSA", 73, 26, 26]]),
        "doors": "\n".join(map(door, c["doors"])),
        "three": "".join(f'<div><h3>{pair(*t["name"])}</h3><p class="says">{pair(*t["says"])}</p><p>{pair(*t["about"])}</p></div>' for t in c["three"]),
        "people": "\n".join(map(person, c["people"])),
        "days": "\n".join(day(n, d) for n, d in enumerate(c["days"], 1)),
        "helps": ul(f["helps"]), "hurts": ul(f["hurts"]), "say": ul(f["say"]), "message": pair(*f["message"]),
        "links": along(bezier((13, 0), (13, 70), (70, 118), (168, 121))),
        "notice": notice,
    }
    html = (HERE / "template.html").read_text("utf-8")
    html = re.sub(r"{{([^{}|]+)\|([^{}|]+)}}", lambda m: pair(*m.groups()), html)
    html = re.sub(r"{{(\w+)}}", lambda m: fill[m[1]], html)
    if "{{" in html:
        raise ValueError("Unfilled template")
    check_links(html)
    (HERE / "index.html").write_text(html, encoding="utf-8")


if __name__ == "__main__":
    build()
