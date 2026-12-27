"""Build /tulip/ from its words.

    python3 tools/tulip.py

tulip/texts.txt      all the words, Ukrainian || English
tulip/verses.json    the Bible verses it quotes: NASB 1995 and Огієнко
tulip/template.html  the page around them
The script stops if a line has only one language or a quoted verse is missing, and lists every quotation it can't find in verses.json.
"""
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HERE = ROOT / "tulip"
sys.path.insert(0, str(ROOT / "tools"))
from passages import BOOK, EN as BOOKS_EN, UK as BOOKS_UK  # noqa: E402  (the same book names as the passage finder)

V = json.loads((HERE / "verses.json").read_text(encoding="utf-8"))
CHAPTER = {b["n"]: b for b in json.loads((ROOT / "chapters/data/index.json").read_text(encoding="utf-8"))}
esc = lambda s: html.escape(s, quote=False)
problems = []


def load():
    points, verses, questions, cur = [], [], [], None
    for n, line in enumerate((HERE / "texts.txt").read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip() or line.startswith("#"):
            continue
        if line.startswith("=== "):
            kind, *rest = line[4:].split()
            cur = {"kind": kind}
            if kind == "point":
                cur["id"] = rest[0]
                points.append(cur)
            elif kind == "verse":
                cur["point"], cur["id"] = rest
                verses.append(cur)
            else:
                questions.append(cur)
            continue
        key, value = line.split(": ", 1)
        parts = [p.strip() for p in value.split(" || ")]
        if key in ("read", "habit", "cat", "id", "hard"):
            cur[key] = parts[0]
        elif key in ("proof", "ans", "a"):
            cur.setdefault(key, []).append(parts)
        else:
            cur[key] = parts
        if key not in ("read", "habit", "cat", "id", "hard") and len(parts) < 2:
            sys.exit(f"texts.txt line {n}: one language is missing")
    return points, verses, questions


def both(pair, tag="span", cls=""):
    c = f' class="{cls}"' if cls else ""
    return f'<{tag} lang="uk"{c}>{esc(pair[0])}</{tag}><{tag} lang="en"{c}>{esc(pair[1])}</{tag}>'


def split(ref):
    book, cv = ref.rsplit(" ", 1)
    chapter, verses = cv.split(":")
    return book, int(chapter), verses


def shown(ref, lang):
    book, c, v = split(ref)
    name = book if lang == "en" else BOOKS_UK[BOOKS_EN.index(book)]
    return f"{name}\u00a0{c}:{v.replace('-', '–').replace(',', ', ')}"


def passage(ref, lang):
    book, c, v = split(ref)
    out = []
    for part in v.split(","):
        a, _, z = part.partition("-")
        try:
            words = " ".join(V[lang][f"{book} {c}:{i}"] for i in range(int(a), int(z or a) + 1))
        except KeyError as e:
            sys.exit(f"verses.json has no {e} ({lang})")
        out.append(words)
    text = " … ".join(out)
    if lang == "uk":
        return "«" + text + "»"
    # Quotation marks that open or close outside the quoted verses are dropped, and speech inside is set in single marks.
    if text.count("“") != text.count("”"):
        text = text.replace("“", "").replace("”", "")
    return "“" + text.replace("“", "‘").replace("”", "’") + "”"


def link(ref, lang):
    book, c, v = split(ref)
    ver = "NASB1995" if lang == "en" else "UKR"
    q = f"{book} {c}:{v}".replace(" ", "+").replace(":", "%3A").replace(",", "%2C")
    return f'<a class="ref" lang="{lang}" href="https://www.biblegateway.com/passage/?search={q}&amp;version={ver}">{shown(ref, lang)}</a>'


def quote(ref):
    return f'<blockquote><p lang="uk">{esc(passage(ref, "uk"))}</p><p lang="en">{esc(passage(ref, "en"))}</p><cite>{link(ref, "uk")}{link(ref, "en")}</cite></blockquote>'


def check(texts):
    """Every quotation should stand in verses.json word for word. The few that don't are names and everyday phrases: read the list."""
    plain = lambda s: re.sub(r"[^\w]+", " ", s.lower().replace("'", "’").replace("’", "")).strip()
    for lang, marks in (("uk", r"«([^»]+)»"), ("en", r"“([^”]+)”")):
        pool = " ".join(plain(" ".join(V[lang].values())).split())
        for t in texts[lang]:
            for q in re.findall(marks, t):
                for piece in re.split(r"\.\.\.|…", q):
                    if plain(piece) and plain(piece) not in pool:
                        problems.append(f"{lang}: {q}")


def main():
    points, verses, questions = load()
    said = {"uk": [], "en": []}
    for block in points + verses + questions:
        for key, val in block.items():
            for pair in (val if key in ("proof", "ans", "a") else [val] if isinstance(val, list) else []):
                pair = pair[1:] if key == "proof" else pair
                said["uk"].append(pair[0]); said["en"].append(pair[1])
    check(said)

    body = []
    for p in points:
        i = p["id"]
        proofs = "".join(f'<li>{quote(r)}<div class="note">{both([uk, en], "p")}</div></li>' for r, uk, en in p["proof"])
        rows = []
        for v in (v for v in verses if v["point"] == i):
            habits = "".join(f'<a href="#habit-{h}">{HABIT[int(h) - 1]}</a>' for h in v["habit"].split())
            hard = '<p class="hard"><span lang="uk">Це один із найважчих віршів для цього пункту.</span><span lang="en">This is one of the hardest verses for this point.</span></p>' if v.get("hard") else ""
            rows.append(f'''<details id="{v['id']}"><summary><span class="t"><b><span lang="uk">{shown(v['read'], 'uk')}</span><span lang="en">{shown(v['read'], 'en')}</span></b><span class="claim">{both(v['claim'])}</span></span></summary>
<div class="case"><div class="left">{quote(v['read'])}<p data-verse="{split(v['read'])[0]} {split(v['read'])[1]}:1" hidden></p></div>
<div class="right">{hard}<h4><span lang="uk">Що кажуть</span><span lang="en">What people say</span></h4>{both(v['says'], 'p')}
<div class="look"><h4><span lang="uk">Спершу подивись у Біблію</span><span lang="en">First look in your Bible</span></h4>{both(v['look'], 'p')}</div>
<h4><span lang="uk">Що видно з уривка</span><span lang="en">What the passage shows</span></h4>{"".join(both(a, "p") for a in v["ans"])}
<p class="tags"><span lang="uk">Допомогло правило:</span><span lang="en">Reading habit used:</span> {habits}</p>
<p class="copy"><button type="button" data-copy="{v['id']}"><span lang="uk">Копіювати посилання на цю відповідь</span><span lang="en">Copy a link to this answer</span></button> <span role="status"></span></p></div></div></details>''')
        n = len(rows)
        count = {"T": "чотири", "U": "сім", "L": "вісім", "I": "три", "P": "дев’ять"}
        creed = p["creed"]
        body.append(f'''<section class="point p{i}" id="{i}"><div class="band"><div class="in"><span class="letter" aria-hidden="true">{i}</span><div><h2>{both(p['name'])}</h2><p class="also">{both(p['also'])}</p>{both(p['says'], 'p', 'says')}</div></div></div>
<div class="in body"><div class="two"><div><h3><span lang="uk">Чого це не означає</span><span lang="en">What it does not mean</span></h3>{both(p['not'], 'p')}</div><div><h3><span lang="uk">Що це дає тобі</span><span lang="en">What it gives you</span></h3>{both(p['why'], 'p')}</div></div>
<h3 class="big"><span lang="uk">Де це в Біблії</span><span lang="en">Where the Bible says it</span></h3><ul class="proofs">{proofs}</ul>
<p class="creed">{both(creed[:2])} <small>{both(creed[2:])}. <a href="/catechism/#w{p['cat']}"><span lang="uk">Коротко в катехизисі</span><span lang="en">Short answer in the catechism (in Ukrainian)</span></a></small></p>
<h3 class="big"><span lang="uk">Що наводять проти цього пункту</span><span lang="en">Verses raised against this point</span></h3>{"".join(rows)}</div></section>''')

    order = sorted(verses, key=lambda v: (BOOK[split(v["read"])[0].replace(" ", "")], split(v["read"])[1], int(re.match(r"\d+", split(v["read"])[2])[0])))
    finder = "".join(f'<a class="p{v["point"]}" href="#{v["id"]}"><span lang="uk">{shown(v["read"], "uk")}</span><span lang="en">{shown(v["read"], "en")}</span></a>' for v in order)
    qs = "".join(f'<details id="{q["id"]}"><summary><span class="t"><b>{both(q["q"])}</b></span></summary><div class="answer">{"".join(both(a, "p") for a in q["a"])}</div></details>' for q in questions)
    page = (HERE / "template.html").read_text(encoding="utf-8")
    for mark, value in (("FINDER", finder), ("POINTS", "\n".join(body)), ("QUESTIONS", qs), ("COUNT", str(len(verses)))):
        page = page.replace("{{" + mark + "}}", value)
    (HERE / "index.html").write_text(page, encoding="utf-8")
    print(len(points), "points,", len(verses), "verses,", len(questions), "questions,", len(page) // 1024, "KB")
    print("Quotation marks around words that are not in verses.json:", *problems, sep="\n  ")


HABIT = [both(x) for x in (("Хто такі «всі»?", "Who is “all”?"), ("Наказ і сила", "Command and ability"), ("Хто вірує і чому", "Who believes, and why"), ("Застереження береже", "Warnings keep us"), ("Читай довкола", "Read around it"))]

if __name__ == "__main__":
    main()
