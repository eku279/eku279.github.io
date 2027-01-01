"""Give every reading an address of its own: chapters/john-3/ and sections/john-3-1/, each in Ukrainian and (…/en/) in English.

    python3 tools/readings.py            write the pages that are new or have changed
    python3 tools/readings.py --check    change nothing; end with an error if a page is missing or out of date

The words come from chapters/data and sections/data, the links under "More on this chapter" from bible/passages.json, the topics from
topics/topics.json. Never edit chapters/<book>-<number>/ or sections/<book>-…/ by hand: this script writes them again.
The look is in chapters/read.css, so that a change of style doesn't touch thousands of files.
GitHub runs it after every change (.github/workflows/readings.yml).
"""
import html
import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HOME = "https://eku279.github.io"
esc = lambda s: html.escape(s, quote=True)   # noqa: E731
read = lambda p: json.loads((ROOT / p).read_text(encoding="utf-8"))   # noqa: E731

# What stands under "More on this chapter": the kinds of passages.json, the most useful first. Words, language lessons and other readings are left to /bible/.
KIND = {"lesson": ("Рости у Христі", "Growing in Christ"), "study": ("Рости у Христі", "Growing in Christ"), "doctrine": ("У що вірять християни", "What Christians believe"),
        "talk": ("Розмова на кухні", "Kitchen Talk"), "counsel": ("Одягнути нове", "Put on the new"), "grief": ("Коли болить", "When it hurts"),
        "tulip": ("Благодать від початку до кінця", "Grace from first to last"), "answer": ("Готові відповісти", "Ready to answer"), "practice": ("Як вивчати Біблію", "How to study the Bible"),
        "game": ("Гра", "A game"), "start": ("Перші кроки з Христом", "First steps with Christ"), "catw": ("Вестмінстерський катехизис", "Westminster Shorter Catechism"), "catb": ("Баптистський катехизис", "Baptist Catechism")}
ORDER = list(KIND)
FAMILY = {"study": "lesson", "catb": "catw"}

FOOT = {
    "uk": ["<b>Потрібна допомога просто зараз?</b> Якщо ти в небезпеці, дзвони 112. «Людина в біді»: 0&nbsp;800&nbsp;210&nbsp;160, цілодобово, безкоштовно.",
           "Якщо тобі немає 18, спершу скажи батькам або опікунам, що хочеш написати.",
           "Українські вірші: переклад Огієнка. Англійські: Berean Standard Bible, суспільне надбання. Ці тексти створено за допомогою ШІ. Читай їх з відкритою Біблією і разом зі своєю церквою.",
           '<a href="/">Усі безкоштовні сторінки</a>'],
    "en": ["<b>Need help right now?</b> If you are in danger, call your local emergency number. In Ukraine, call 112, or «Людина в біді» for support at any hour: 0&nbsp;800&nbsp;210&nbsp;160, free.",
           "If you are under 18, tell a parent or guardian before you write.",
           "English verses: Berean Standard Bible, public domain. Ukrainian verses: Огієнко. AI helped to write these texts. Read them with an open Bible and alongside your church.",
           '<a href="/#en">All free pages</a>'],
}
T = {
    "uk": dict(lang="Мова / Language", read="Прочитай", ver="переклад Огієнка", main="Головне", gos="Що це означає для тебе", ask="Подумай", step="Один крок на сьогодні", pray="Помолися", next="Далі", all="Усі книги",
               topics="Теми:", parts="Читати коротшими уривками", req="Про що помолитися за тебе?", reqp="Напиши в Instagram. Твоє прохання не з’явиться на цій сторінці.", reqb="Написати @edi2730"),
    "en": dict(lang="Мова / Language", read="Read", ver="Berean Standard Bible", main="The main point", gos="What this means for you", ask="Think about it", step="One step for today", pray="Pray", next="Next", all="All books",
               topics="Topics:", parts="Read in shorter passages", req="How can we pray for you?", reqp="Write on Instagram. Your request will not appear on this page.", reqb="Message @edi2730"),
}
OWN = {   # what differs between the two sets
    "chapters": {"uk": dict(name="Біблія, розділ за розділом", whole="Прочитай увесь розділ у своїй Біблії або", web="онлайн на Bible.com", prev="Попередній розділ", nextb="Наступний розділ", more="Ще про цей розділ"),
                 "en": dict(name="The Bible, chapter by chapter", whole="Read the whole chapter in your own Bible or", web="online at Bible.com", prev="Previous chapter", nextb="Next chapter", more="More on this chapter")},
    "sections": {"uk": dict(name="Біблія, уривок за уривком", whole="Прочитай увесь уривок у своїй Біблії.", prev="Попередній уривок", nextb="Наступний уривок", more="Ще про цей уривок", full="Весь розділ"),
                 "en": dict(name="The Bible, passage by passage", whole="Read the whole passage in your own Bible.", prev="Previous passage", nextb="Next passage", more="More on this passage", full="The whole chapter")},
}

# Where the whole chapter can be read: Ohienko (186) and the Berean Standard Bible (3034) on Bible.com, with its short names of the 66 books.
USFM = ("GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL "
        "MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV").split()


def online(b, c, lang):
    """Links to the whole chapter on Bible.com. Ohienko counts most psalms one lower, joins or divides a few, and has four chapters in Joel."""
    n = [c[0]]
    if lang == "uk" and len(c) > 3:   # "10", "9:22–39", "114–115": his own numbers from index.json
        n = [int(x) for x in c[3].split(":")[0].split("–")]
    elif lang == "uk" and b["id"] == "joel" and c[0] > 1:
        n = {2: [2, 3], 3: [4]}[c[0]]
    code = USFM[b["n"] - 1]
    link = lambda x, words: f'<a href="https://www.bible.com/bible/{"186/%s.%d.UBIO" % (code, x) if lang == "uk" else "3034/%s.%d.BSB" % (code, x)}" target="_blank" rel="noopener">{words}</a>'   # noqa: E731
    web = OWN["chapters"][lang]["web"]
    return link(n[0], web) if len(n) == 1 else f"{web}: " + " і ".join(link(x, f"{b['uk']}&nbsp;{x}") for x in n)


def said(kind, url, title, en):
    """Many titles are what somebody says ("Dead people don't rise"), and the page answers it. Quotation marks show that it isn't our own claim."""
    theirs = kind in ("talk", "answer") or kind == "tulip" and len(url.split("#")[1]) > 1
    return title if not theirs or title.endswith("?") or title[0] in "«“" else f"“{title}”" if en else f"«{title}»"


def keep(s):
    """Keeps a Bible reference such as «Матвія 1:5» on one line."""
    s = re.sub(r" (?=\d+:\d)", "&nbsp;", s)
    return re.sub(r"\d+:\d+(?:[–-]\d+(?::\d+)?)?[).,;]*", lambda m: f'<span class="nb">{m[0]}</span>', s)


def address(kind, book, part, lang="uk"):
    return f"/{kind}/{book}-{part}/{'' if lang == 'uk' else 'en/'}"


class Site:
    def __init__(self):
        self.ch, self.se = read("chapters/data/index.json"), read("sections/data/index.json")
        p = read("bible/passages.json")
        self.entries, self.rows = p["entries"], p["chapters"]
        path = ROOT / "topics/topics.json"
        self.topics = {}
        for t in read("topics/topics.json")["topics"] if path.exists() else []:
            for r in t["read"]:
                self.topics.setdefault(r, []).append(t)

    def related(self, n, first, last, lang):
        """Up to three pages on the same verses, each from another part of the site: those with this passage as their main one first."""
        found = {}
        for c in range(first[0], last[0] + 1):
            a, z = first[1] if c == first[0] else 1, last[1] if c == last[0] else 999
            for i, v, v2, main in self.rows.get(f"{n}.{c}", []):
                kind, uk, en, url = self.entries[i]
                if kind not in KIND or (lang == "en" and not en) or (not v and (a, z) != (1, 999)) or (v and (v > z or v2 < a)):
                    continue
                found[url] = max(found.get(url, (0,)), (main, -ORDER.index(kind), -i))
        out, seen = [], set()
        for url, (_, _, i) in sorted(found.items(), key=lambda x: x[1], reverse=True):
            kind, uk, en, _ = self.entries[-i]
            family = FAMILY.get(kind, kind)
            if family not in seen:
                seen.add(family)
                out.append((KIND[kind][lang == "en"], said(kind, url, (uk, en)[lang == "en"], lang == "en"), url))
        return out[:3]


def crumbs(way):
    """The way to a page (home page, list, reading) for search engines, which may show it above the title."""
    way = [("Edison Wu", HOME + "/"), *way]
    data = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i, "name": html.unescape(n), "item": u} for i, (n, u) in enumerate(way, 1)]}
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + "</script>"


def page(kind, lang, b, part, d, name, nav, more, tags, parts, scene, verse, web=""):
    """One reading. nav = (previous, next): each (address, name, title) or None. web = links to the whole chapter."""
    t, o = T[lang], OWN[kind][lang]
    slug = f"{b['id']}-{part}"
    here, title = HOME + address(kind, b["id"], part, lang), f"{name}: {d['title']}"
    a, z = nav
    full = address("chapters", b["id"], part.split("-")[0], lang) if kind == "sections" else ""
    links = "".join(f'<li><a href="{u}"><small>{esc(k)}</small><b>{esc(x)}</b></a></li>' for k, x, u in more)
    tag = f'<p class="tags"><b>{t["topics"]}</b>' + "".join(f'<a href="{u}">{esc(x)}</a>' for x, u in tags) + "</p>" if tags else ""
    short = f'<h3>{t["parts"]}</h3><ul>' + "".join(f'<li><a href="{u}"><small>{x}</small><b>{esc(y)}</b></a></li>' for u, x, y in parts) + "</ul>" if parts else ""
    if short and not links and not tag:
        short = short.replace("<h3>", "<h2>", 1).replace("</h3>", "</h2>", 1)
    extra = f'<section class="more"><div class="in">{f"<h2>{o['more']}</h2>" if links or tag else ""}{f"<ul>{links}</ul>" if links else ""}{tag}{short}</div></section>\n' if links or tag or short else ""
    lights = kind == "chapters"
    return f"""<!DOCTYPE html>
<html lang="{lang}"><head><meta charset="utf-8"><title>{esc(title)}</title>
<meta name="description" content="{esc(d['story'])}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="{here}">
<link rel="alternate" hreflang="uk" href="{HOME}{address(kind, b['id'], part)}"><link rel="alternate" hreflang="en" href="{HOME}{address(kind, b['id'], part, 'en')}"><link rel="alternate" hreflang="x-default" href="{HOME}{address(kind, b['id'], part)}">
<meta property="og:type" content="article"><meta property="og:url" content="{here}"><meta property="og:locale" content="{'uk_UA' if lang == 'uk' else 'en_US'}"><meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(d['story'])}"><meta property="og:image" content="{HOME}/scenes/share/{scene}-{lang}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/chapters/read.css">
{crumbs([(o["name"], f"{HOME}/{kind}/"), (name, here)])}
</head><body>
<!-- Written by tools/readings.py from {kind}/data/{b['id']}.json. Change the text there, not here. -->
<header class="hero">
<div class="in bar"><a href="/{kind}/">{o['name']}</a><nav class="lang" aria-label="{t['lang']}"><a href="{address(kind, b['id'], part)}" lang="uk"{' aria-current="page"' if lang == 'uk' else ''}>Українська</a><a href="{address(kind, b['id'], part, 'en')}" lang="en"{' aria-current="page"' if lang == 'en' else ''}>English</a></nav></div>
<div class="in head"><p data-way hidden></p><p class="day" id="day">{name}</p><h1 id="title">{d['title']}</h1><p>{keep(d['story'])}</p><a href="#pick" data-topick hidden></a></div>
<img class="art" data-scene="{scene}" alt="">
</header>
<main>
<section class="vs"><div class="in"><h2>{t['read']}</h2>{''.join(f'<p><sup>{n}</sup>{x}</p>' for n, x in d['v'])}<p class="ref">{keep(f"{name}, {t['ver']}. {o['whole']}")}{f" {web}." if web else ""}</p>{f'<div data-remember="{b["id"]} {part}"></div>' if lights else ''}</div></section>
<section class="main"><div class="in"><h2>{t['main']}</h2><p>{keep(d['main'])}</p></div></section>
<section class="pts"><div class="in">{''.join(f'<article><h3>{keep(h)}</h3><p>{keep(p)}</p></article>' for h, p in d['points'])}<article><h3>{t['gos']}</h3><p>{keep(d['gospel'])}</p></article>
<div class="do"><h3>{t['ask']}</h3><ol>{''.join(f'<li>{keep(q)}</li>' for q in d['ask'])}</ol><div class="step"><h3>{t['step']}</h3><p>{keep(d['step'])}</p></div></div></div></section>
<section class="pray"><div class="in"><h2>{t['pray']}</h2><p>{keep(d['prayer'])}</p></div></section>
{f'<section><div class="in"><div data-lamp="{b["id"]} {part}"></div></div></section>{chr(10)}' if lights else ''}{extra}<section class="choose"><div class="in"><div data-pick="{b['id']} {part}"></div></div></section>
<section class="end"><div class="in"><div class="nx">{f'<h3>{t["next"]}: {keep(z[1])}</h3><p>{esc(z[2])}</p>' if z else ''}<div class="nav">{f'<a class="btn" href="{z[0]}">{o["nextb"]}</a>' if z else ''}{f'<a href="{a[0]}">{o["prev"]}</a>' if a else ''}{f'<a href="{full}">{o["full"]}</a>' if full else ''}<a href="/{kind}/">{t['all']}</a></div></div>
<div data-share></div>
<p data-verse="{verse}" hidden></p>
<div class="nx"><h3>{t['req']}</h3><p>{t['reqp']}</p><a class="btn" href="https://www.instagram.com/edi2730/" target="_blank" rel="noopener">{t['reqb']}</a></div></div></section>
</main>
<footer><div class="in">{''.join(f'<p>{x}</p>' for x in FOOT[lang])}</div></footer>
<script src="/chapters/read.js" defer></script><script src="/pick.js" defer></script>{'<script src="/chapters/games.js" defer></script>' if lights else ''}<script src="/report.js" defer></script><script src="/next.js" data-page="{kind}" defer></script>
</body></html>
"""


def pages(site):
    """{path: text} for every reading in both languages."""
    out = {}
    spans = {int(n): {f"{p[0]}-{p[1]}": p for p in rows} for n, rows in read("sections/list.json").items()}
    books = {b["id"]: b for b in site.se}
    quiet = read("scenes/quiet.json")
    known = {"chapters": {f"{b['id']}-{c[0]}" for b in site.ch for c in b["ch"]}, "sections": {f"{b['id']}-{s[0]}" for b in site.se for s in b["ch"] if len(s) < 6}}
    for kind, names in known.items():
        if set(quiet[kind]) - names:
            sys.exit(f"scenes/quiet.json: no such {kind}: {sorted(set(quiet[kind]) - names)}")
    scene = lambda kind, b, part: "quiet" if f"{b['id']}-{part}" in quiet[kind] else b["id"]   # noqa: E731
    for lang in ("uk", "en"):
        en = lang == "en"
        tags = lambda r: [(t[lang][0], f"/topics/{t['id']}/{'en/' if en else ''}") for t in site.topics.get(r, [])][:3]   # noqa: E731
        flat = [(b, c) for b in site.ch for c in b["ch"]]
        label = lambda b, c: f"{b[lang]} {c[0] if en or len(c) < 4 else c[3]}"   # noqa: E731
        step = lambda x: (address("chapters", x[0]["id"], x[1][0], lang), label(*x), x[1][2 if en else 1])   # noqa: E731
        i = 0
        for b in site.ch:
            data = {c["c"]: c for c in read(f"chapters/data/{b['id']}.json")["ch"]}
            for c in b["ch"]:
                n = c[0]
                nav = (step(flat[i - 1]) if i else None, step(flat[i + 1]) if i + 1 < len(flat) else None)
                parts = [(address("sections", b["id"], s[0], lang), s[2 if en else 1], s[4 if en else 3]) for s in books.get(b["id"], {"ch": []})["ch"] if len(s) < 6 and int(s[0].split("-")[0]) == n]
                more = site.related(b["n"], (n, 1), (n, 999), lang)
                out[f"chapters/{b['id']}-{n}/{'en/' if en else ''}index.html"] = page("chapters", lang, b, str(n), data[n][lang], label(b, c), nav, more, tags(f"{b['id']} {n}"), parts, scene("chapters", b, n), f"{b['en']} {n}:1", online(b, c, lang))
                i += 1
        flat = [(b, s) for b in site.se for s in b["ch"]]
        label = lambda b, s: f"{b[lang]} {s[2 if en else 1]}"   # noqa: E731
        step = lambda x: (address("chapters" if len(x[1]) > 5 else "sections", x[0]["id"], x[1][0], lang), label(*x), x[1][4 if en else 3])   # noqa: E731
        i = 0
        for b in site.se:
            path = ROOT / f"sections/data/{b['id']}.json"
            data = {s["id"]: s for s in json.loads(path.read_text(encoding="utf-8"))["ch"]} if path.exists() else {}
            for s in b["ch"]:
                if len(s) < 6:
                    nav = (step(flat[i - 1]) if i else None, step(flat[i + 1]) if i + 1 < len(flat) else None)
                    c, v, c2, v2 = spans[b["n"]][s[0]][:4]
                    out[f"sections/{b['id']}-{s[0]}/{'en/' if en else ''}index.html"] = page("sections", lang, b, s[0], data[s[0]][lang], label(b, s), nav, site.related(b["n"], (c, v), (c2, v2), lang), tags(f"{b['id']} {s[0]}"), [], scene("sections", b, s[0]), f"{b['en']} {s[0].replace('-', ':')}")
                i += 1
    return out


def main():
    check = sys.argv[1:] == ["--check"]
    want = pages(Site())
    if len(want) < 5000:
        sys.exit(f"Only {len(want)} pages came out, so something is wrong with the lists. Nothing was changed.")
    old = {p.relative_to(ROOT).as_posix() for k in ("chapters", "sections") for p in (ROOT / k).glob("*-*/**/index.html")}
    changed = [p for p, text in want.items() if p not in old or (ROOT / p).read_text(encoding="utf-8") != text]
    gone = sorted(old - want.keys())
    if check:
        for p in (changed + gone)[:10]:
            print("::error::Out of date:", p)
        print(len(want), "pages,", len(changed) + len(gone), "out of date")
        sys.exit(bool(changed or gone))
    for p in changed:
        (ROOT / p).parent.mkdir(parents=True, exist_ok=True)
        (ROOT / p).write_text(want[p], encoding="utf-8")
    for p in gone:
        (ROOT / p).unlink()
        if not any(x.is_file() for x in (ROOT / p).parent.rglob("*")):
            shutil.rmtree((ROOT / p).parent)
    print(len(want), "pages:", len(changed), "written,", len(gone), "removed")


if __name__ == "__main__":
    main()
