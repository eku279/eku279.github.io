#!/usr/bin/env python3
"""Builds the course site from map.txt, the lesson files a0.txt … c2.txt and mistakes.txt.

A level from map.txt counts as ready when its lesson file exists. The course is written twice:
in Ukrainian here, and in English under en/ with the explanations from en.json (see en_texts.py).
In the templates below, ⟦українською¦in English⟧ is the wording of the two versions.

    python3 course/build.py

Needs only Python 3.9+. After adding new words or a new verse, run fetch.py first
(see the README): it fills words-ipa.json and verses.json.
"""
import html, json, re, sys, pathlib
import en_texts

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
SITE, HOME = "https://eku279.github.io", "/english/"
LANG = "uk"
ERR = []
if __name__ == "__main__":   # when everything is written: the story shelf and the links to it
    import atexit, subprocess
    atexit.register(lambda: ERR or subprocess.run([sys.executable, str(HERE / "stories.py")], check=True))

LEVELS = {
    "a0": ("З нуля", "Прочитаєш прості слова, привітаєшся, розкажеш про себе й купиш щось у магазині."),
    "a1": ("Перші розмови", "Розкажеш про свій день, дім і плани, зорієнтуєшся в місті, зробиш замовлення в кафе й розповіси, що сталося вчора."),
}
for _l in (HERE / "map.txt").read_text(encoding="utf-8").splitlines():
    if _l.startswith("@ "):
        _c, _n, _g = (x.strip() for x in _l[2:].split("|"))
        if (HERE / f"{_c.lower()}.txt").exists(): LEVELS[_c.lower()] = (_n, _g)
LEVELS_EN = {
    "a0": ("From zero", "You’ll read simple words, say hello, talk about yourself and buy something in a shop."),
    "a1": ("First chats", "You’ll talk about your day, your home and your plans, find your way in a city, order in a café and tell what happened yesterday."),
    "a2": ("A confident start", "You’ll talk about experiences and plans, give advice, and manage on a trip, at the doctor’s and at the post office."),
    "b1": ("On your own", "You’ll keep up a conversation on familiar topics, explain your opinion and understand the main point of news and films."),
    "b2": ("Free conversation", "You’ll talk freely with native speakers, argue your point and read articles and books."),
    "c1": ("Advanced", "You’ll speak flexibly and precisely at work and in your studies, and understand long texts and hidden meaning."),
    "c2": ("Mastery", "You’ll understand almost everything, express the finest shades of meaning and write in different styles."),
}
def level(lv): return (LEVELS_EN if LANG == "en" else LEVELS)[lv]
def out(): return ROOT / "en" if LANG == "en" else ROOT
def ui(s):
    """⟦українською¦in English⟧ -> the wording of this version."""
    return re.sub("⟦(.*?)¦(.*?)⟧", lambda m: m[2 if LANG == "en" else 1], s, flags=re.S)
COUNT = {"урок": "lesson lessons", "слово": "word words", "завдання": "exercise exercises", "помилка": "mistake mistakes"}
KEYS = {"goal", "say", "v", "d", "mc", "gap", "ord", "lis", "read", "r", "verse", "write", "model", "culture", "idiom"}


# ---------- text ----------
def many(n, one, few, lots):
    """1 урок, 3 уроки, 28 уроків"""
    if LANG == "en": return f"{n:,} {COUNT[one].split()[n != 1]}"
    a, b = n % 10, n % 100
    return f"{n} " + (one if a == 1 and b != 11 else few if 2 <= a <= 4 and not 12 <= b <= 14 else lots)

def ready():
    ls = [x.upper() for x in LEVELS]
    return f"{ls[0]} ⟦і¦and⟧ {ls[1]}" if len(ls) == 2 else f"⟦від¦⟧ {ls[0]} ⟦до¦to⟧ {ls[-1]}"

def esc(s):
    return html.escape(s, quote=False)

def rich(s):
    """*english*, **bold**, /ipa/ -> HTML, always correctly nested."""
    out, stack, i = [], [], 0
    s = esc(s)
    tag = {"b": ("<b>", "</b>"), "i": ('<i lang="en">', "</i>")}
    def toggle(t):
        if t in stack:
            if stack[-1] != t: ERR.append(f"bad * nesting: {s}")
            stack.remove(t); out.append(tag[t][1])
        else:
            stack.append(t); out.append(tag[t][0])
    while i < len(s):
        if s.startswith("***", i):
            for t in (("b", "i") if stack else ("i", "b")): toggle(t)
            i += 3
        elif s.startswith("**", i): toggle("b"); i += 2
        elif s[i] == "*": toggle("i"); i += 1
        else: out.append(s[i]); i += 1
    if stack: ERR.append(f"unclosed *: {s}")
    t = "".join(out)
    return re.sub(r"(?<![\w<])/(?=[^\s/])([^/\n<]{1,40}?)(?<=\S)/(?!\w)", r'<span class="ipa">/\1/</span>', t)

def cells(s, n=None, where=""):
    c = [x.strip() for x in s.split("|")]
    if n and len(c) != n: ERR.append(f"{where}: expected {n} parts, got {len(c)}: {s}")
    return c


# ---------- parser ----------
def question(kind, body, where):
    body, _, why = body.partition("//")
    c = cells(body.strip())
    q = {"t": kind, "w": why.strip()}
    if kind in ("mc", "lis"):
        q["q"], opts = c[0], c[1:]
        right = [k for k, o in enumerate(opts) if o.endswith("*")]
        if len(right) != 1 or len(opts) < 2: ERR.append(f"{where}: one right answer needed: {body}")
        q["o"] = [o.rstrip("*").strip() for o in opts]
        q["a"] = right[0] if right else 0
        if len(set(q["o"])) != len(q["o"]): ERR.append(f"{where}: repeated option: {body}")
        if kind == "lis" and q["q"] != q["o"][q["a"]]: ERR.append(f"{where}: spoken text is not the right option: {body}")
    elif kind == "gap":
        if len(c) != 2: ERR.append(f"{where}: gap needs 2 parts: {body}")
        q["q"], q["a"] = c[0], [x.strip() for x in c[1].split(" / ")]
    else:
        if len(c) != 2: ERR.append(f"{where}: ord needs 2 parts: {body}")
        ways = [x.strip() for x in c[0].split(" / ")]
        q["a"], q["q"] = ways[0], c[1]
        if len(ways) > 1:
            q["b"] = ways[1:]
            if any(sorted(w.lower().split()) != sorted(ways[0].lower().split()) for w in ways): ERR.append(f"{where}: ord variants use different words")
    return q

def parse(level):
    units, cur = [], None
    for n, line in enumerate((HERE / f"{level}.txt").read_text(encoding="utf-8").splitlines(), 1):
        line = line.strip(); where = f"{level}.txt:{n}"
        if not line: continue
        if line.startswith("=== "):
            num, en, ua = cells(line[4:], 3, where)
            units.append({"n": int(num), "en": en, "ua": ua, "lessons": [], "wrap": None}); continue
        if line.startswith("== "):
            en, ua = cells(line[3:], 2, where)
            cur = {"en": en, "ua": ua, "body": [], "v": [], "d": [], "q": [], "say": "", "goal": ""}
            units[-1]["lessons"].append(cur); continue
        if line == "--- wrap":
            cur = units[-1]["wrap"] = {"r": [], "v": [], "q": [], "idiom": []}; continue
        k, _, rest = line.partition(":")
        if k in KEYS and not line.startswith("|"):
            rest = rest.strip()
            if k in ("mc", "gap", "ord", "lis"): cur["q"].append(question(k, rest, where))
            elif k in ("v", "d"): cur[k].append(cells(rest, 3, where))
            elif k == "idiom": cur["idiom"].append(cells(rest, 3, where))
            elif k == "r": cur["r"].append(rest)
            elif k in ("read", "culture"): cur[k] = cells(rest, 2, where)
            else: cur[k] = rest
        elif line.startswith("# "): cur["body"].append(("h", line[2:]))
        elif line.startswith("| "): cur["body"].append(("row", [x.strip() for x in line.strip().strip("|").split("|")]))
        elif line.startswith("+ "): cur["body"].append(("ex", cells(line[2:], 2, where)))
        elif line.startswith("x "): cur["body"].append(("bad", cells(line[2:], 3, where)))
        else: cur["body"].append(("p", line))
    i = 0
    for u in units:
        for l in u["lessons"]:
            i += 1; l["i"] = i; l["id"] = f"{level}-{i:02d}"
            for need in ("goal", "say", "v", "d", "q"):
                if not l[need]: ERR.append(f"{l['id']}: no {need}")
            if len(l["q"]) < 7: ERR.append(f"{l['id']}: only {len(l['q'])} exercises")
            if not any(b[0] == "bad" for b in l["body"]): ERR.append(f"{l['id']}: no typical mistake")
        for need in ("read", "verse", "write", "model", "culture", "idiom"):
            if not u["wrap"] or not u["wrap"].get(need): ERR.append(f"{level} unit {u['n']}: no {need}")
    return units

def parse_map():
    lv = []
    for line in (HERE / "map.txt").read_text(encoding="utf-8").splitlines():
        if line.startswith("@ "):
            c, name, can = cells(line[2:], 3, "map"); lv.append((c.lower(), name, can, []))
        elif line.startswith("= "):
            en, ua = cells(line[2:], 2, "map"); lv[-1][3].append((en, ua, []))
        elif line.startswith("- "): lv[-1][3][-1][2].append(cells(line[2:], 2, "map"))
    return lv

def placement(course):
    """placement.txt names lesson exercises by how they begin; the exercises stay in the level files."""
    out, lv = {}, None
    for n, line in enumerate((HERE / "placement.txt").read_text(encoding="utf-8").splitlines(), 1):
        line = line.strip()
        if not line or line.startswith("#"): continue
        if line.startswith("@ "): lv = line[2:]; out[lv] = []; continue
        hits = [q for u in course[lv] for l in u["lessons"] for q in l["q"] if q["t"] == "mc" and q["q"].startswith(line)]
        if len(hits) != 1: ERR.append(f"placement.txt:{n}: {len(hits)} exercises begin with: {line}")
        else: out[lv].append({k: hits[0][k] for k in ("q", "o", "a", "w")})
    for lv in course:
        if len(out.get(lv, [])) < 8: ERR.append(f"placement.txt: {lv} needs at least 8 questions")
    return out

def mistakes(course):
    """mistakes.txt: common mistakes by theme. Returns [{id, name, p, x, f, p}] with the lesson of each pair checked."""
    names = {l["id"]: l["ua"] for us in course.values() for u in us for l in u["lessons"]}
    out, size = [], {"x": (3, 4), "f": (4, 4), "p": (4, 5)}
    for n, line in enumerate((HERE / "mistakes.txt").read_text(encoding="utf-8").splitlines(), 1):
        line = line.strip(); where = f"mistakes.txt:{n}"
        if not line or line.startswith("#"): continue
        if line.startswith("@ "):
            i, name = cells(line[2:], 2, where); out.append({"id": i, "name": name, "text": [], "x": [], "f": [], "p": []}); continue
        k = line[0] if line[1:2] == " " else ""
        if k not in size: out[-1]["text"].append(line); continue
        c, (lo, hi) = cells(line[2:]), size[k]
        if not lo <= len(c) <= hi: ERR.append(f"{where}: expected {lo} to {hi} parts: {line}"); continue
        if k != "f" and len(c) == hi: c[-1] = re.sub(r"-(\d)$", r"-0\1", c[-1])
        if k != "f" and len(c) == hi and c[-1] not in names: ERR.append(f"{where}: no lesson {c[-1]}")
        if (c[0] == c[1]) if k != "p" else (c[1] == c[2]): ERR.append(f"{where}: wrong and right are the same")
        out[-1][k].append(c + [""] * (hi - len(c)))
    if len({t["id"] for t in out}) != len(out): ERR.append("mistakes.txt: repeated theme id")
    return out, names


# ---------- HTML ----------
ICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect x='4' y='2' width='24' height='28' rx='3' "
        "fill='%232b5bb5'/%3E%3Crect x='9' y='7' width='14' height='9' rx='1' fill='%23fff'/%3E%3Cpath d='M11 10h10M11 13h7' stroke='%23c8283a' stroke-width='1.4'/%3E%3C/svg%3E")

def page(path, title, desc, body, level="", data=None):
    up = "../" * path.count("/")
    tail = "" if path == "index.html" else path
    here, other = HOME + ("en/" if LANG == "en" else "") + tail, HOME + ("" if LANG == "en" else "en/") + tail
    canon, to = SITE + here, "uk" if LANG == "en" else "en"
    css = up + ("../" if LANG == "en" else "") + "assets/"
    both = {LANG: here, to: other}
    twin = "".join(f'<link rel="alternate" hreflang="{l}" href="{SITE}{both[l]}">' for l in ("uk", "en")) + f'<script src="/twin.js" data-lang="{LANG}" data-other="{other}"></script>'
    title, desc = " ".join(ui(title).split()), " ".join(ui(desc).split())
    d = f'<script type="application/json" id="data">{json.dumps(data, ensure_ascii=False).replace("</", "<\\/")}</script>' if data else ""
    # Links to the other free pages and to videos on the unit's Bible chapter; a single lesson stays free of them.
    nxt = "" if re.search(r"/\d+\.html$", path) else '<script src="/next.js" data-page="english" defer></script>'
    doc = f"""<!DOCTYPE html>
<html lang="{LANG}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title><meta name="description" content="{html.escape(desc)}">
{twin}
<link rel="canonical" href="{canon}"><link rel="icon" href="{ICON}">
<meta property="og:type" content="website"><meta property="og:url" content="{canon}"><meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}"><meta property="og:image" content="{SITE}{HOME}share.png">
<link rel="stylesheet" href="/fonts/caveat.css"><link rel="stylesheet" href="/fonts/gentium-book-plus.css"><link rel="stylesheet" href="/fonts/golos-text.css"><link rel="stylesheet" href="/fonts/literata.css">
<link rel="stylesheet" href="{css}style.css"></head>
<body data-up="{up}" data-level="{level}">
<a class="skip" href="#main">⟦До уроку¦To the lesson⟧</a>
<header class="top"><a class="brand" href="{up}index.html">⟦Англійська¦English⟧ A0–C2</a>
<nav><a href="{up}index.html#levels">⟦Рівні¦Levels⟧</a><a href="{up}words.html">⟦Слова¦Words⟧</a><a href="{up}games.html">⟦Ігри¦Games⟧</a><a class="twin" href="{other}" lang="{to}" hreflang="{to}">⟦English¦Українська⟧</a></nav></header>
<main id="main">{body}</main>
<footer class="foot"><p>⟦Безкоштовний відкритий курс Едісона Ву.¦A free, open course by Edison Wu.⟧ <a href="https://eku279.github.io/">⟦Інші безкоштовні сторінки¦Other free pages⟧</a>. <a href="https://github.com/eku279/eku279.github.io/tree/main/english">⟦Код і тексти на GitHub¦Code and texts on GitHub⟧</a></p>
<p>⟦Уроки написано за допомогою ШІ, тож помилки можливі. Якщо помітиш, напиши в¦The lessons were written with the help of AI, so mistakes are possible. If you notice one, write on⟧ <a href="https://www.instagram.com/edi2730/">Instagram @edi2730</a>.</p></footer>
{d}<script src="{css}app.js"></script>{nxt}</body></html>
"""
    f = out() / path; f.parent.mkdir(exist_ok=True, parents=True); f.write_text(ui(doc), encoding="utf-8")

def say_btn(text):
    return f'<button class="say" type="button" data-say="{html.escape(text)}" aria-label="⟦Послухати¦Listen⟧: {html.escape(text)}"></button>'

def clean(en):
    """What the voice should read: no Ukrainian notes in brackets."""
    return re.sub(r"\([^)]*[а-яіїєґ][^)]*\)", "", en).strip()

def body_html(body):
    out, k = [], 0
    while k < len(body):
        t, x = body[k]
        if t == "h": out.append(f"<h2>{rich(x)}</h2>")
        elif t == "p": out.append(f"<p>{rich(x)}</p>")
        else:
            grp = []
            while k < len(body) and body[k][0] == t: grp.append(body[k][1]); k += 1
            if t == "row":
                n = max(map(len, grp)); grp = [r + [""] * (n - len(r)) for r in grp]
                head = "".join(f"<th>{rich(c)}</th>" for c in grp[0])
                rows = "".join("<tr>" + "".join(f"<td>{rich(c)}</td>" for c in r) + "</tr>" for r in grp[1:])
                out.append(f'<div class="tbl"><table><thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table></div>')
            elif t == "ex":
                out.append('<ul class="ex">' + "".join(f'<li>{say_btn(clean((s or [a])[0]))}<span lang="en">{rich(a)}</span><span class="ua">{esc(b)}</span></li>' for a, b, *s in grp) + "</ul>")
            else:
                out.append('<div class="bad"><h3>⟦Типова помилка¦A common mistake⟧</h3>' + "".join(
                    f'<p><del lang="en">{esc(a)}</del> <ins lang="en">{esc(b)}</ins><span>{rich(c)}</span></p>' for a, b, c in grp) + "</div>")
            continue
        k += 1
    return "\n".join(out)

def two(a, b, before="", after=""):
    """The second name, unless it is the same: the English version has only one."""
    return "" if a == b else before + esc(b) + after

def pairs(ps):
    return "".join(f'<p><del lang="en">{esc(a)}</del> <ins lang="en">{esc(b)}</ins><span>{rich(c)}</span></p>' for a, b, c in ps)

def mistakes_page(themes, names, course):
    plain, note = (lambda s: s.replace("*", "")), re.compile("[а-яіїєґ(]", re.I)
    def more(l):
        lv, i = l.split("-") if l else ("", "")
        return f'<a class="more" href="{lv}/{i}.html">⟦Урок¦Lesson⟧ {lv.upper()}: {esc(names[l])}</a>' if l else ""
    menu, body, drill = "", "", {}
    for t in themes:
        rows = "".join(f'<li><del lang="en">{esc(a)}</del><ins lang="en">{esc(b)}</ins><span>{rich(c)}</span>{more(l)}</li>' for a, b, c, l in t["x"])
        inner = f'<ul class="fix">{rows}</ul>' if rows else ""
        if t["f"]:
            inner += '<div class="tbl"><table class="false"><thead><tr><th>⟦Слово¦Word⟧</th><th>⟦Що означає¦What it means⟧</th><th>⟦З чим плутають¦Confused with⟧</th></tr></thead><tbody>' + "".join(
                f'<tr><td lang="en"><b>{esc(w)}</b></td><td>{esc(m)}</td><td><del>{esc(no)}</del><span>⟦англійською:¦in English:⟧ {rich(re.sub(r"([a-z][a-z,& -]*[a-z])", r"*\1*", en))}</span></td></tr>' for w, m, no, en in t["f"]) + "</tbody></table></div>"
        if t["p"]:
            inner += '<ul class="fix snd">' + "".join(
                f'<li>{say_btn(w)}<div><b lang="en">{esc(w)}</b> <del class="ipa">/{a}/</del> <ins class="ipa">/{b}/</ins><span>{rich(c)}</span>{more(l)}</div></li>' for w, a, b, c, l in t["p"]) + "</ul>"
        qs = [{"t": "mc", "q": "", "o": [a, b], "a": 1, "w": plain(c)} for a, b, c, _ in t["x"] if not note.search(a + b)]
        qs += [{"t": "mc", "q": ui(f"⟦Що означає {w}?¦What does {w} mean?⟧"), "o": [m, no], "a": 0, "w": ui(f"⟦А «{no}» англійською: {en}.¦And «{no}» in English: {en}.⟧")} for w, m, no, en in t["f"]]
        if qs:
            drill[t["id"]] = qs
            inner += f'<div class="drill"><button type="button" class="btn ghost" data-drill="{t["id"]}">⟦Перевірити себе¦Check yourself⟧</button></div>'
        menu += f'<li><a href="#{t["id"]}">{esc(t["name"])}</a></li>'
        body += f'<section id="{t["id"]}"><h2>{esc(t["name"])}</h2>{"".join(f"<p>{rich(x)}</p>" for x in t["text"])}{inner}</section>'
    every, total = "", 0
    for lv, units in course.items():
        k, part = 0, ""
        for l in (l for u in units for l in u["lessons"]):
            bad = [b[1] for b in l["body"] if b[0] == "bad"]; k += len(bad)
            part += f'<div class="bad"><h3><a href="{lv}/{l["i"]:02d}.html">{l["i"]}. {esc(l["ua"])}</a></h3>{pairs(bad)}</div>'
        total += k
        every += f'<details id="{lv}"><summary>⟦Рівень¦Level⟧ {lv.upper()}: {many(k, "помилка", "помилки", "помилок")}</summary>{part}</details>'
    n = sum(len(t[k]) for t in themes for k in "xfp")
    page("mistakes.html", "⟦Типові помилки в англійській | Англійська¦Common mistakes in English | English⟧ A0–C2",
         f"{many(n, 'помилка', 'помилки', 'помилок')}⟦, яких часто припускаються українці: артиклі, часи, прийменники, порядок слів, фальшиві друзі, вимова. З поясненнями й вправами.¦ that Ukrainian speakers often make: articles, tenses, prepositions, word order, false friends, pronunciation. With explanations and exercises.⟧", f"""
<div class="sheet mist"><h1>⟦Типові помилки в англійській¦Common mistakes in English⟧</h1>
<p class="goal">{many(n, 'помилка', 'помилки', 'помилок')}⟦, яких легко припуститися, коли думаєш українською. Вони розкладені за темами, і до кожної є правильний варіант і коротке пояснення.¦ that are easy to make when you think in Ukrainian. They are sorted by topic, and each has the right version and a short explanation.⟧</p>
<nav class="themes" aria-label="⟦Теми¦Topics⟧"><ol>{menu}</ol></nav>
<section id="mix"><h2>⟦Перевір себе¦Check yourself⟧</h2><p>⟦Десять завдань з усіх тем. Щоразу вони інші.¦Ten exercises from all the topics. They are different every time.⟧</p><div class="drill"><button type="button" class="btn" data-drill="">⟦Почати¦Start⟧</button></div></section>
{body}
<section id="all"><h2>⟦Усі помилки з уроків¦All the mistakes from the lessons⟧</h2><p>⟦У кожному уроці курсу є типові помилки до його теми. Тут вони зібрані разом: {total}. Знайди слово або відкрий свій рівень.¦Every lesson of the course has the common mistakes for its topic. Here they are together: {total}. Look for a word or open your level.⟧</p>
<label class="find">⟦Знайти помилку¦Find a mistake⟧<input id="mfind" type="search" placeholder="⟦наприклад: since, артикль, make¦for example: since, article, make⟧"></label><p class="note" id="mnone" aria-live="polite" hidden>⟦Нічого не знайдено. Спробуй інше слово.¦Nothing found. Try another word.⟧</p>
{every}</section></div>""", data=drill)
    return n

def vocab(vs, ipa):
    return '<ul class="voc">' + "".join(
        f'<li>{say_btn(w.replace("…", ","))}<div><b lang="en">{esc(w)}</b> <span class="ipa">/{ipa[w]}/</span> <span class="ua">{esc(u)}</span><i lang="en">{esc(e)}</i></div></li>'
        for w, u, e in vs) + "</ul>"

def wid(w): return re.sub(r"\W+", "-", w.lower()).strip("-")

def main(lang="uk"):
    global LANG
    LANG = lang
    ipa = json.loads((HERE / "words-ipa.json").read_text(encoding="utf-8"))
    verses = json.loads((HERE / "verses.json").read_text(encoding="utf-8"))
    course = {lv: parse(lv) for lv in LEVELS}
    place = placement(course)
    themes, names = mistakes(course)
    later = [l for l in parse_map() if l[0] not in LEVELS]
    if lang == "en":
        for us in course.values(): en_texts.units(us)
        en_texts.themes(themes); en_texts.place(place)
        names = {l["id"]: l["en"] for us in course.values() for u in us for l in u["lessons"]}
        if en_texts.MISSING: ERR.append("no English yet, see en_texts.py: " + " / ".join(list(en_texts.MISSING)[:20]))
        for us in course.values():
            for q in (q for u in us for x in u["lessons"] + [u["wrap"]] for q in x["q"]):
                if len(set(q.get("o", []))) != len(q.get("o", [])): ERR.append(f"en: repeated option: {q['q']} {q['o']}")
    missing = sorted({v[0] for us in course.values() for u in us for x in u["lessons"] + [u["wrap"]] for v in x["v"]} - set(ipa))
    if missing: ERR.append(f"no transcription for: {missing}")
    if ERR: print("\n".join(ERR)); sys.exit(1)

    words, tests, order = [], {}, []
    for lv, units in course.items():
        L = lv.upper()
        flat = []
        for u in units:
            flat += [(f"{lv}/{l['i']:02d}.html", f"{l['i']}. {l['ua']}") for l in u["lessons"]]
            flat += [(f"{lv}/unit-{u['n']}.html", ui(f"⟦Підсумок¦Review⟧: {u['ua']}"))]
        pos = {p: k for k, (p, _) in enumerate(flat)}
        def nextprev(p):
            k = pos[p]; a = b = ""
            if k: a = f'<a href="../{flat[k-1][0]}">⟦Назад¦Back⟧: {esc(flat[k-1][1])}</a>'
            if k + 1 < len(flat): b = f'<a class="btn" href="../{flat[k+1][0]}">⟦Далі¦Next⟧: {esc(flat[k+1][1])}</a>'
            else: b = f'<a class="btn" href="../test.html#{lv}">⟦Тест рівня {L}¦{L} level test⟧</a>'
            return f'<nav class="np">{b}{a}</nav>'
        for u in units:
            pool = []
            for l in u["lessons"]:
                p = f"{lv}/{l['i']:02d}.html"
                for w, ua, e in l["v"]: words.append([w, ipa[w], ua, e, lv, u["n"]])
                pool += l["q"]
                dlg = "".join(f'<li>{say_btn(en)}<div><b>{esc(who)}</b><span lang="en">{esc(en)}</span><span class="ua">{esc(ua)}</span></div></li>' for who, en, ua in l["d"])
                page(p, f"{l['ua']} | ⟦Англійська¦English⟧ {L}", l["goal"], f"""
<article class="sheet lesson"><p class="crumb"><a href="../{lv}.html">⟦Рівень¦Level⟧ {L}</a>, ⟦розділ¦unit⟧ {u['n']}, ⟦урок¦lesson⟧ {l['i']}</p>
<h1><span lang="en">{esc(l['en'])}</span>{two(l['en'], l['ua'], '<small>', '</small>')}</h1><p class="goal">{esc(l['goal'])}</p>
{body_html(l['body'])}
<section><h2>⟦Вимова¦Pronunciation⟧</h2><p>{rich(l['say'])}</p></section>
<section><h2>⟦Слова уроку¦Words⟧</h2>{vocab(l['v'], ipa)}<p class="tools"><a class="btn ghost" href="../words.html#{lv}-{u['n']}">⟦Повторити слова на картках¦Review the words on cards⟧</a><a class="btn ghost" href="../games.html#{lv}-{u['n']}">⟦Пограти зі словами розділу¦Play with the unit’s words⟧</a></p></section>
<section><h2>⟦Діалог¦Dialogue⟧</h2><div class="tools"><button type="button" class="btn ghost" data-play>⟦Послухати весь діалог¦Listen to the whole dialogue⟧</button><button type="button" class="btn ghost" data-hide aria-pressed="false">⟦Сховати переклад¦Hide the translation⟧</button></div><ol class="dlg">{dlg}</ol></section>
<section><h2>⟦Вправи¦Exercises⟧</h2><div class="quiz" data-id="{l['id']}"></div></section>
{nextprev(p)}</article>""", lv, l["q"])
            w = u["wrap"]; p = f"{lv}/unit-{u['n']}.html"
            for x, ua, e in w["v"]: words.append([x, ipa[x], ua, e, lv, u["n"]])
            v = verses[w["verse"]]
            first, last = u["lessons"][0]["i"], u["lessons"][-1]["i"]
            text = "".join(f"<p>{rich(x)}</p>" for x in w["r"])
            page(p, f"⟦Підсумок розділу «{u['ua']}» | Англійська¦Unit review: {u['ua']} | English⟧ {L}", f"⟦Рівень {L}, розділ «{u['ua']}»: біблійна історія «{w['read'][1]}», письмо та вислови до уроків {first}–{last}.¦Level {L}, {u['ua']}: the Bible story “{w['read'][0]}”, writing and idioms for lessons {first}–{last}.⟧", f"""
<article class="sheet lesson"><p class="crumb"><a href="../{lv}.html">⟦Рівень¦Level⟧ {L}</a>, ⟦розділ¦unit⟧ {u['n']}, ⟦після уроків¦after lessons⟧ {first}–{last}</p>
<h1><span lang="en">{esc(u['en'])}</span><small>⟦Підсумок розділу: {esc(u['ua'])}¦Unit review⟧</small></h1>
<section><h2>⟦Читання¦Reading⟧: <span lang="en">{esc(w['read'][0])}</span></h2><p class="note">⟦Біблійна історія «{esc(w['read'][1])}», переказана {'простою ' if lv in ('a0', 'a1', 'a2', 'b1') else ''}англійською. Спершу переглянь нові слова.¦A Bible story retold in {'simple ' if lv in ('a0', 'a1', 'a2', 'b1') else ''}English. Look at the new words first.⟧</p>
{vocab(w['v'], ipa)}<div class="reading" lang="en">{text}</div><button type="button" class="btn ghost" data-read>⟦Послухати текст¦Listen to the text⟧</button>
<figure class="verse"><blockquote lang="en">{esc(v['en'])}</blockquote><figcaption>{esc(v['en_ref'])}, BSB</figcaption>
<blockquote>{esc(v['uk'])}</blockquote><figcaption>{esc(v['uk_ref'])}, ⟦переклад Івана Огієнка¦Ivan Ohienko’s translation⟧</figcaption></figure><p class="note" data-verse="{html.escape(v['en_ref'])}" hidden></p></section>
<section><h2>⟦Чи все зрозуміло?¦Did you understand it?⟧</h2><div class="quiz" data-id="{lv}-u{u['n']}"></div></section>
<section><h2>⟦Письмо¦Writing⟧</h2><p>{esc(w['write'])}</p><textarea lang="en" rows="7" data-draft="{lv}-u{u['n']}" aria-label="⟦Твій текст¦Your text⟧" placeholder="Write here…"></textarea>
<p class="note">⟦Текст зберігається лише в цьому браузері.¦The text is saved only in this browser.⟧</p><details><summary>⟦Показати приклад¦Show an example⟧</summary><p lang="en">{rich(w['model'])}</p></details></section>
<section><h2>⟦Вислови¦Idioms⟧</h2><ul class="ex">{''.join(f'<li>{say_btn(a)}<span lang="en"><b>{esc(a)}</b></span><span class="ua">{esc(b)}</span><span class="egg" lang="en">{esc(c)}</span></li>' for a, b, c in w['idiom'])}</ul></section>
<section><h2>⟦Культура¦Culture⟧: {rich(w['culture'][0])}</h2><p>{rich(w['culture'][1])}</p></section>
<p class="tools"><a class="btn ghost" href="../test.html#{lv}-{u['n']}">⟦Тест розділу {u['n']}¦Unit {u['n']} test⟧</a><a class="btn ghost" href="../games.html#{lv}-{u['n']}">⟦Пограти зі словами розділу¦Play with the unit’s words⟧</a></p>{nextprev(p)}</article>""", lv, w["q"])
            tests[f"{lv}-{u['n']}"] = pool

    # level pages
    def level_page(lv, name, can, inner, extra=""):
        page(f"{lv}.html", f"⟦Рівень¦Level⟧ {lv.upper()}: {name} | ⟦Англійська¦English⟧ A0–C2", can, f"""
<div class="sheet level"><header class="lvhead cover {lv}"><div class="label"><b>{lv.upper()}</b><span>{esc(name)}</span></div><div><h1>⟦Рівень¦Level⟧ {lv.upper()}: {esc(name)}</h1><p>{esc(can)}</p>{extra}</div></header>{inner}</div>""", lv)
    for lv, units in course.items():
        inner = "".join(
            f'''<section class="unit"><h2>{u["n"]}. {esc(u["ua"])}{two(u["ua"], u["en"], '<span lang="en">', "</span>")}</h2><ol start="{u["lessons"][0]["i"]}">''' +
            "".join(f'<li data-done="{l["id"]}"><a href="{lv}/{l["i"]:02d}.html"><span lang="en">{l["i"]}. {esc(l["en"])}</span>{two(l["en"], l["ua"], "<small>", "</small>")}</a></li>' for l in u["lessons"]) +
            f'</ol><p class="after"><a data-done="{lv}-u{u["n"]}" href="{lv}/unit-{u["n"]}.html">⟦Читання «{esc(u["wrap"]["read"][1])}», письмо, вислови¦Reading “{esc(u["wrap"]["read"][1])}”, writing, idioms⟧</a><a data-done="t-{lv}-{u["n"]}" href="test.html#{lv}-{u["n"]}">⟦Тест розділу¦Unit test⟧</a></p></section>' for u in units)
        level_page(lv, *level(lv), inner, f'<p class="prog" data-prog="{lv}" data-total="{sum(len(u["lessons"]) for u in units)}"></p><a class="btn light" href="test.html#{lv}">⟦Тест рівня {lv.upper()}¦{lv.upper()} level test⟧</a> <a class="btn light" href="mistakes.html#{lv}">⟦Типові помилки¦Common mistakes⟧</a>')
    for lv, name, can, us in later:
        inner = '<p class="soon">⟦Уроки цього рівня ще готуються. Ось що в ньому буде.¦The lessons of this level are still being written. Here is what it will have.⟧</p>' + "".join(
            f'<section class="unit off"><h2>{k}. {esc(ua)}<span lang="en">{esc(en)}</span></h2><ol>' + "".join(f'<li><span><span lang="en">{esc(a)}</span><small>{esc(b)}</small></span></li>' for a, b in ls) + "</ol></section>"
            for k, (en, ua, ls) in enumerate(us, 1))
        level_page(lv, name, can, inner)

    n_bad = mistakes_page(themes, names, course)

    # home
    n_words = len({w[0] for w in words}); n_less = sum(len(u["lessons"]) for us in course.values() for u in us)
    n_ex = sum(len(x["q"]) for us in course.values() for u in us for x in u["lessons"] + [u["wrap"]])
    covers = "".join(f'<a class="book cover {lv}" href="{lv}.html"><span class="label"><small>⟦Зошит з англійської мови¦English exercise book⟧</small><b>{lv.upper()}</b><span>{esc(level(lv)[0])}</span><em data-name></em></span></a>' for lv in list(LEVELS)[:2])
    spines = "".join(f'<a class="spine cover {lv}" href="{lv}.html"><b>{lv.upper()}</b><span>{esc(name)}</span></a>' for lv, name in [(l, level(l)[0]) for l in list(LEVELS)[2:]] + [(l[0], l[1]) for l in later])
    total_later = sum(len(u[2]) for l in later for u in l[3])
    rows = "".join(f'<li class="{lv}"><a href="{lv}.html"><b>{lv.upper()}</b><span><strong>{esc(level(lv)[0])}</strong>{esc(level(lv)[1])}</span><em>{many(sum(len(u["lessons"]) for u in course[lv]), "урок", "уроки", "уроків")}</em></a></li>' for lv in LEVELS)
    rows += "".join(f'<li class="{lv} off"><a href="{lv}.html"><b>{lv.upper()}</b><span><strong>{esc(name)}</strong>{esc(can)}</span><em>⟦готується¦soon⟧</em></a></li>' for lv, name, can, _ in later)
    page("index.html", "⟦Англійська від A0 до C2: безкоштовний курс українською¦English from A0 to C2: a free course for Ukrainian speakers⟧",
         f"⟦Граматика, слова, вимова, діалоги, читання й письмо.¦Grammar, words, pronunciation, dialogues, reading and writing.⟧ {many(n_less, 'урок', 'уроки', 'уроків')}, ⟦рівні¦levels⟧ {ready()}.", f"""
<section class="hero"><div class="say-hi"><h1>⟦Англійська від першої літери до C2¦English from the first letter to C2⟧</h1>
<p>⟦Безкоштовний курс з поясненнями українською.¦A free course for people who speak Ukrainian, here with the explanations in English. Words and examples are translated into Ukrainian.⟧ {"⟦Готові рівні¦Levels ready:⟧" if later else "⟦Усі рівні¦All levels,⟧"} {ready()}: {many(n_less, "урок", "уроки", "уроків")}, {many(n_words, "слово", "слова", "слів")}, {many(n_ex, "завдання", "завдання", "завдань")}.</p>
<p class="tools"><a class="btn" id="go" href="a0/01.html">⟦Почати з першого уроку¦Start with lesson 1⟧</a><a class="btn ghost" href="placement.html">⟦Який у мене рівень?¦What’s my level?⟧</a></p>
<p class="alt">⟦Є й докладні тести кожного рівня:¦There is also a full test for each level:⟧ {", ".join(f'<a href="test.html#{l}">{l.upper()}</a>' for l in LEVELS)}. ⟦Якщо буде 80% або більше, переходь на наступний.¦If you get 80% or more, go on to the next one.⟧</p>
<label class="sign">⟦Підпиши свій зошит¦Put your name on your exercise book⟧<input id="name" maxlength="24" autocomplete="off" placeholder="⟦Ім’я¦Name⟧"></label></div>
<div class="shelf"><div class="books">{covers}</div><div class="spines">{spines}</div></div></section>
<section class="sheet how"><h2>⟦Як проходити урок¦How to do a lesson⟧</h2><p>⟦Один урок забирає 20–30 хвилин. Прочитай правило, послухай слова й діалог, повтори вголос і зроби вправи. Після кожного розділу є біблійна історія англійською твого рівня, письмо й тест. Слова повторюй на <a href="words.html">картках</a>: вони самі нагадають, що вже час згадати. А ще є <a href="games.html">ігри</a> зі словами кожного розділу.¦One lesson takes 20–30 minutes. Read the rule, listen to the words and the dialogue, repeat them aloud and do the exercises. After each unit there is a Bible story in English at your level, a writing task and a test. Review the words on <a href="words.html">cards</a>: they come back when it is time to remember them. There are also <a href="games.html">games</a> with the words of each unit.⟧</p><p>⟦Основа курсу — американська англійська. Де британці кажуть чи пишуть інакше, є примітка.¦The course teaches American English. Where the British say or write something differently, there is a note.⟧</p></section>
<section class="sheet" id="levels"><h2>⟦Сім рівнів¦Seven levels⟧</h2><ul class="levels">{rows}</ul></section>
<section class="sheet how"><h2>⟦Типові помилки¦Common mistakes⟧</h2><p><i lang="en">I am agree</i>, <i lang="en">I feel myself good</i>, <i lang="en">depends from</i>… {many(n_bad, "помилка", "помилки", "помилок")}⟦ за темами: артиклі, часи, прийменники, порядок слів, фальшиві друзі перекладача, вимова. Є пояснення, вправи й пошук.¦ of Ukrainian speakers by topic: articles, tenses, prepositions, word order, false friends, pronunciation. With explanations, exercises and a search box.⟧</p><p class="tools"><a class="btn ghost" href="mistakes.html">⟦Переглянути помилки¦See the mistakes⟧</a></p></section>
<section class="sheet how"><h2>⟦Для вчителів і клубів¦For teachers and clubs⟧</h2><p>⟦Уроки можна показувати на екрані, друкувати й роздавати учням. Кожен урок має окреме посилання. Для груп підійде план: діалог у парах, вправи разом, письмо вдома.¦You can show the lessons on a screen, print them and hand them out. Every lesson has its own link, and the switch at the top opens the same lesson with Ukrainian explanations. A plan for groups: the dialogue in pairs, the exercises together, the writing at home.⟧</p></section>""")

    page("words.html", "⟦Слова й картки | Англійська¦Words and cards | English⟧ A0–C2", f"{many(n_words, 'слово', 'слова', 'слів')} ⟦рівнів¦of levels⟧ {ready()} ⟦з вимовою, перекладом і прикладами.¦with pronunciation, Ukrainian translation and examples.⟧", f"""
<div class="sheet"><h1>⟦Слова й картки¦Words and cards⟧</h1><p>⟦Картка повертається тоді, коли слово починає забуватися: спершу щодня, потім рідше.¦A card comes back when you are about to forget the word: every day at first, then less often.⟧</p>
<div class="pick"><label>⟦Набір¦Set⟧<select id="deck"></select></label><label>⟦Напрям¦Direction⟧<select id="dir"><option value="en">⟦англійська → українська¦English → Ukrainian⟧</option><option value="ua">⟦українська → англійська¦Ukrainian → English⟧</option></select></label></div>
<div id="card" aria-live="polite"></div><h2>⟦Усі слова набору¦All the words of the set⟧</h2><label class="find">⟦Знайти слово¦Find a word⟧<input id="find" type="search" placeholder="⟦англійською чи українською¦in English or Ukrainian⟧"></label><ul class="voc" id="list"></ul></div>""")
    page("games.html", "⟦Ігри зі словами | Англійська¦Word games | English⟧ A0–C2", f"⟦Чотири гри зі словами кожного розділу, рівні¦Four games with the words of every unit, levels⟧ {ready()}: ⟦дорога до дому на горі, пари, слова з неба й правопис.¦the road to the house on the hill, pairs, words from the sky and spelling.⟧", '<div id="games"><h1>⟦Ігри зі словами¦Word games⟧</h1></div>')
    page("test.html", "⟦Тест | Англійська¦Test | English⟧ A0–C2", "⟦Перевір себе після розділу або рівня.¦Check yourself after a unit or a level.⟧", '<div class="sheet"><h1 id="tt">⟦Тест¦Test⟧</h1><p id="ti"></p><div id="test"></div></div>')
    page("placement.html", "⟦Який у мене рівень англійської? | Англійська¦What’s my level of English? | English⟧ A0–C2", "⟦Кілька запитань, і ти знатимеш, з якого рівня курсу почати.¦A few questions will show you which level of the course to start with.⟧", '<div class="sheet"><div id="place"></div></div>',
         data={"levels": [[lv, *level(lv)] for lv in course], "q": place})

    unit_verses = {f"{lv}-{u['n']}": [verses[u["wrap"]["verse"]][k] for k in ("en", "en_ref", "uk", "uk_ref")] for lv, us in course.items() for u in us}
    unit_names = {f"{lv}-{u['n']}": u["ua"] for lv, us in course.items() for u in us}
    order = [[f"{lv}-{l['i']:02d}", f"{lv}/{l['i']:02d}.html", l["ua"]] for lv, us in course.items() for u in us for l in u["lessons"]]
    dump = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    (out() / "assets").mkdir(exist_ok=True)
    (out() / "assets/data.js").write_text(f"window.WORDS={dump(words)};\nwindow.TESTS={dump(tests)};\nwindow.UNITS={dump(unit_names)};\nwindow.VERSES={dump(unit_verses)};\n", encoding="utf-8")
    (out() / "assets/order.js").write_text(f"window.ORDER={dump(order)};\n", encoding="utf-8")
    css = "../assets/" if lang == "en" else "assets/"
    app = f'<script src="{css}app.js">'
    for f, extra in (("index.html", "order.js"), ("words.html", "data.js"), ("test.html", "data.js")):
        t = (out() / f).read_text(encoding="utf-8")
        (out() / f).write_text(t.replace(app, f'<script src="assets/{extra}"></script>{app}'), encoding="utf-8")
    # the games page shares its script and styles with the Chinese course: /games/play.js and /games/play.css
    t = (out() / "games.html").read_text(encoding="utf-8").replace(f'<link rel="stylesheet" href="{css}style.css">', f'<link rel="stylesheet" href="/games/play.css"><link rel="stylesheet" href="{css}style.css">')
    (out() / "games.html").write_text(t.replace(app, f'<script src="assets/data.js"></script><script src="/games/play.js"></script>{app}'), encoding="utf-8")
    print(f"{lang}: {n_less} lessons, {n_words} words, {n_ex} exercises, {total_later} lessons planned")

if __name__ == "__main__": main("uk"); main("en")
