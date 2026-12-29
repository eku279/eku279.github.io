"""Collect every Bible passage the site uses, chapter by chapter, for bible/index.html.

    python3 tools/passages.py            writes bible/passages.json (needs bible/chapters.json from tools/connect.py)

Verse numbers follow English Bibles. "entries" holds each page once: [kind, Ukrainian title, English title, address].
"chapters" is {"43.3": [[entry, first verse, last verse, 1 if it is the main reading], ...]}: book 43 is John.
"""
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EN = "Genesis,Exodus,Leviticus,Numbers,Deuteronomy,Joshua,Judges,Ruth,1 Samuel,2 Samuel,1 Kings,2 Kings,1 Chronicles,2 Chronicles,Ezra,Nehemiah,Esther,Job,Psalm,Proverbs,Ecclesiastes,Song of Songs,Isaiah,Jeremiah,Lamentations,Ezekiel,Daniel,Hosea,Joel,Amos,Obadiah,Jonah,Micah,Nahum,Habakkuk,Zephaniah,Haggai,Zechariah,Malachi,Matthew,Mark,Luke,John,Acts,Romans,1 Corinthians,2 Corinthians,Galatians,Ephesians,Philippians,Colossians,1 Thessalonians,2 Thessalonians,1 Timothy,2 Timothy,Titus,Philemon,Hebrews,James,1 Peter,2 Peter,1 John,2 John,3 John,Jude,Revelation".split(",")
OSIS = "Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev".split()
UK = "Буття,Вихід,Левит,Числа,Повторення Закону,Ісуса Навина,Суддів,Рут,1 Самуїла,2 Самуїла,1 Царів,2 Царів,1 Хроніки,2 Хроніки,Ездри,Неемії,Естер,Йова,Псалом,Приповісті,Екклезіяста,Пісня над піснями,Ісаї,Єремії,Плач Єремії,Єзекіїля,Даниїла,Осії,Йоіла,Амоса,Овдія,Йони,Михея,Наума,Авакума,Софонії,Огія,Захарія,Малахії,Матвія,Марка,Луки,Івана,Дії,Римлян,1 Коринтян,2 Коринтян,Галатів,Ефесян,Филип’ян,Колосян,1 Солунян,2 Солунян,1 Тимофія,2 Тимофія,Тита,Филимона,Євреїв,Якова,1 Петра,2 Петра,1 Івана,2 Івана,3 Івана,Юди,Об’явлення".split(",")
BOOK = {n.replace(" ", ""): i for names in (EN, OSIS, UK) for i, n in enumerate(names, 1)}
BOOK.update({"Psalms": 19, "SongofSolomon": 22})
NAME = "|".join(sorted((re.escape(n) for n in [*EN, "Psalms", "Song of Solomon", *UK]), key=len, reverse=True))
RANGE = r"(\d+):(\d+)(?:[–-](?:(\d+):)?(\d+))?"
REF = re.compile(rf"(?<![\w])({NAME})\s({RANGE}(?:; {RANGE})*)")
entries, chapters, missed = [], {}, []


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def text(markup):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", markup))).strip()


def refs(s):
    """[(book, first chapter, first verse, last chapter, last verse)]"""
    out = []
    for m in REF.finditer(re.sub(r"[\u00a0\s]+", " ", s)):
        for c, v, c2, v2 in re.findall(RANGE, m[2]):
            out.append((BOOK[m[1].replace(" ", "")], int(c), int(v), int(c2 or c), int(v2 or v)))
    return out


def add(kind, uk, en, url, found, main=()):
    n = len(entries)
    entries.append([kind, uk, en, url])
    if not found and not main:
        missed.append(url)
    best = {}
    for ref in [*main, *found]:
        b, c, v, c2, v2 = ref
        for ch in range(c, c2 + 1):
            row = [v if ch == c else 1, v2 if ch == c2 else 999, int(ref in main)]
            old = best.get((b, ch))
            if old:
                row = old if old[2] else [min(old[0], row[0]), old[1] if old[1] == row[1] else max(old[1], row[1]), 0]
            best[b, ch] = row
    for (b, ch), row in best.items():
        chapters.setdefault((b, ch), []).append([n, *row])


def today():
    for n, uk, en in re.findall(r"\{n:(\d+),.*?\nua:\{ref:'([^']+)'.*?\nen:\{ref:'([^']+)'", read("today/index.html"), re.S):
        titles = [re.search(rf"ref:'{re.escape(r)}',(?:from:\d+,)?title:'((?:[^'\\]|\\.)*)'", read("today/index.html"))[1].replace("\\'", "’") for r in (uk, en)]
        add("today", *titles, f"/today/#day-{n}", [], refs(en))


def by_chapter():
    for path in sorted((ROOT / "chapters/data").glob("*.json")):
        if path.stem == "index":
            continue
        b = json.loads(path.read_text(encoding="utf-8"))
        for c in b["ch"]:
            add("chapter", c["uk"]["title"], c["en"]["title"], f"/chapters/{b['id']}-{c['c']}/", refs(json.dumps(c["en"], ensure_ascii=False)), [(b["n"], c["c"], 1, c["c"], 999)])


def by_passage():
    """Only the passage itself, not the verses it cites: the chapter pages already have those, and there are more than 1,600 passages."""
    where = {int(b): {f"{p[0]}-{p[1]}": p for p in rows} for b, rows in json.loads(read("sections/list.json")).items()}
    for path in sorted((ROOT / "sections/data").glob("*.json")):
        if path.stem == "index":
            continue
        b = json.loads(path.read_text(encoding="utf-8"))
        for s in b["ch"]:
            c, v, c2, v2 = where[b["n"]][s["id"]][:4]
            add("passage", s["uk"]["title"], s["en"]["title"], f"/sections/{b['id']}-{s['id']}/", [], [(b["n"], c, v, c2, v2)])


def growing():
    page = read("growing/index.html")
    data, _ = json.JSONDecoder().raw_decode(page[page.index("const D=") + 8:])
    for i, l in enumerate(data["L"], 1):
        add("lesson", l["ua"]["t"], l["en"]["t"], f"/growing/#lesson-{i}", refs(json.dumps(l["en"], ensure_ascii=False)), refs(l["en"]["read"][l["m"]][1]))
    for i, g in enumerate(data["G"], 1):
        add("study", g["ua"][0], g["en"][0], f"/growing/#study-{i}", refs(json.dumps([g["en"], g["n"]["also"][0], g["n"]["en"]], ensure_ascii=False)), refs(g["n"]["main"][2]))


def talks():
    for name, attrs, body in re.findall(r'<article id="([\w-]+)" class="talk"([^>]*)>(.*?)</article>', read("pytannia/index.html"), re.S):
        if "lang=" in attrs:   # the Chinese set has its own twin of each question
            continue
        title = re.search(r"<h2[^>]*>(.*?)</h2>", body, re.S)[1]
        uk, en = (text(re.search(rf'<span lang="{l}">(.*?)</span>', title, re.S)[1]) for l in ("uk", "en"))
        add("talk", uk, en, f"/pytannia/#{name}", refs(" ".join(text(p) for p in re.findall(r'<(?:p|cite|span)[^>]* lang="en"[^>]*>(.*?)</(?:p|cite|span)>', body, re.S))))


def first_steps():
    """The four pages for new believers. Their English references are links: <a class="ref" lang="en">, and plain ones stand in the English text."""
    en = lambda s: refs(" ".join(text(x) for x in re.findall(r'<(?:p|a|span)[^>]* lang="en"[^>]*>(.*?)</(?:p|a|span)>', s, re.S)))
    for name, uk, eng in (("rodyna", "Нова віра, та сама родина", "New faith, same family"), ("udvoh", "Удвох над Біблією", "Two people, one Bible")):
        for i, body in re.findall(r'<details id="(\w+)"[^>]*>(.*?)</details>', read(f"{name}/index.html"), re.S):
            title = re.search(r"<summary>(.*?)</summary>", body, re.S)[1]
            u, e = (text(re.search(rf'<span lang="{l}">(.*?)</span>', title, re.S)[1]) for l in ("uk", "en"))
            main = re.search(r'<p class="pas">(.*?)</p>', body, re.S)
            add("start", f"{uk}: {u}", f"{eng}: {e}", f"/{name}/#{i}", en(body), en(main[1]) if main else ())
    add("start", "Моя перша неділя", "My first Sunday", "/nedilia/", en(read("nedilia/index.html")))
    add("start", "Твій дар для церкви", "Your gift for the church", "/dary/", refs(read("dary/data.js")) + en(read("dary/index.html")))
    add("start", "Справді вільні: допомога в залежності", "Free indeed: help with addiction", "/vilni/", en(read("vilni/index.html")))
    add("start", "Моя історія", "My story", "/istoria/", en(read("istoria/index.html")))


def psalm(b, c, v, c2, v2):
    """Ohienko's psalm numbers to English ones. The verse can be one off because he counts the heading, so only the chapter is kept."""
    if b != 19 or c < 10 or c > 146:
        return b, c, v, c2, v2
    return b, c + 1, 0, c + 1, 0


def grief():
    english = dict(re.findall(r'<article id="(\w+)" class="room">.*?<h2[^>]*>(.*?)</h2>', read("koly/en/index.html"), re.S))
    for name, body in re.findall(r'<article id="(\w+)" class="room">(.*?)</article>', read("koly/index.html"), re.S):
        add("grief", text(re.search(r"<h2[^>]*>(.*?)</h2>", body, re.S)[1]), text(english[name]), f"/koly/#{name}", [psalm(*r) for r in refs(text(body))])


def answers():
    from apologetics import parse
    for t in parse():
        said = " ".join([t["en"]["w"], *t["en"]["p"], *t["en"]["g"], *(t["en"][a + k] for a in "12" for k in "+~-")])
        add("answer", t["uk"]["t"], t["en"]["t"], f"/apologetics/#{t['id']}", refs(f"{t['read']}. {said}"), refs(t["v"]))


def counsel():
    for l in json.loads(read("counsel/lessons.json")):
        said = " ".join([l["lead"]["en"], *(p["en"] if "ref" not in p else p["ref"]["en"] for p in l["body"]), *(w["en"] for w in l["week"])])
        add("counsel", l["t"]["uk"], l["t"]["en"], f"/counsel/#{l['id']}", refs(said))


def catechisms():
    for letter, file in (("w", "westminster-shorter-catechism"), ("b", "baptist-catechism-1695")):
        for q in json.loads(read(f"catechism/{file}.uk.json"))["questions"]:
            if q.get("same_as_wsc"):
                continue
            found = []
            for proof in (p["osis"] for s in q["segments"] for p in s["proofs"]):
                a, _, z = proof.partition("-")
                b, c, v = (a.split(".") + ["1", "0"])[:3]
                _, c2, v2 = (z.split(".") + ["1", "0"])[:3] if z else (b, c, v)
                found.append((BOOK[b], int(c), int(v), int(c2), int(v2)))
            add("cat" + letter, f"{q['number']}. {q['question']}", f"{q['number']}. {q['question_en']}", f"/catechism/#{letter}{q['number']}", found)


def teachings():
    for d in json.loads(read("doctrines/doctrines.json"))["doctrines"]:
        en = d["en"]
        add("doctrine", d["uk"]["title"], en["title"], f"/doctrines/#{d['id']}", refs("; ".join([*en["read"], *en["text"], en["why"], *en["misunderstanding"]])), refs(en["key"]))


def grace():
    """The five points page: each point with its proofs, then each disputed verse."""
    for block in re.split(r"^=== ", read("tulip/texts.txt"), flags=re.M)[1:]:
        kind, *rest = block.split("\n", 1)[0].split()
        if kind == "point":
            uk, en = re.search(r"^name: (.*?) \|\| (.*)$", block, re.M).groups()
            add("tulip", uk, en, f"/tulip/#{rest[0]}", refs("; ".join(re.findall(r"^proof: ([^|]+?) \|\|", block, re.M))))
        elif kind == "verse":
            uk, en = re.search(r"^claim: (.*?) \|\| (.*)$", block, re.M).groups()
            verse = re.search(r"^read: (.*)$", block, re.M)[1]
            add("tulip", uk, en, f"/tulip/#{rest[1]}", refs(verse), refs(verse))


def practice():
    """The passages on which the workbook and Stay on the line let people practise."""
    page = read("workbook/index.html")
    sheets, _ = json.JSONDecoder().raw_decode(page[page.index("const W=") + 8:])
    for w in sheets:
        if w.get("main"):
            add("practice", f"Як читати уривок Біблії. {w['t'][1]}", f"How to read a Bible passage. {w['t'][0]}", f"/workbook/#{w['id']}-start", [], refs(w["main"][0]) or refs(w["main"][0] + ":1"))
    page = read("line/data.js")
    for part in re.split(r"\n\{ id: ", page[page.index("const S = ["):])[1:]:
        name, en, uk = re.match(r"'(\w+)', n: \['([^']+)', '([^']+)'\]", part).groups()
        own = refs(" ".join(re.findall(r"\bown: \[\['((?:[^'\\]|\\.)*)'", part)))
        if own:
            add("practice", uk if name == "line" else f"Залишайся на лінії. {uk}", en if name == "line" else f"Stay on the line. {en}", f"/line/#{name}", [], own)
    add("practice", "Залишайся на лінії. Усі вісім навичок", "Stay on the line. All eight skills", "/line/#whole", [], refs("Luke 18:9–14"))


def words():
    for t in json.loads(read("glossary/glossary.json"))["terms"]:
        if t["verse"]:
            b, _, cv = t["verse"].rpartition(" ")
            c, v = map(int, re.match(r"(\d+):(\d+)", cv).groups())
            add("word", t["uk"], t["en"], f"/glossary/#{t['id']}", [(BOOK[b.replace(" ", "")], c, v, c, v)])


def courses():
    verses = json.loads(read("english/course/verses.json"))
    for level in "a0 a1 a2 b1 b2 c1 c2".split():
        path = ROOT / f"english/course/{level}.txt"
        unit = title = ""
        for line in path.read_text(encoding="utf-8").splitlines() if path.exists() else []:
            if line.startswith("=== "):
                unit = line[4:].split("|")[0].strip()
            elif line.startswith("read:"):
                title = [x.strip() for x in line[5:].split("|")]
            elif line.startswith("verse:"):
                add("english", f"{title[1]} ({level.upper()})", f"{title[0]} ({level.upper()})", f"/english/{level}/unit-{unit}.html", refs(verses[line[6:].strip()]["en_ref"]))
    for l in json.loads(read("chinese/data/index.json")):
        body = json.loads(read(f"chinese/data/{l['lv'].lower()}.json"))[l["id"]]
        add("chinese", f"{l['uk']} ({l['lv']})", f"{l['en']} ({l['lv']})", f"/chinese/#{l['id']}", refs(body["b"]["re"]))


def pilgrim():
    """The promises lying in each stage of the game. The Ukrainian titles are in its dictionary, UK."""
    page = read("pilgrim/index.html")
    promises = page[page.index("const VERSES = {"):]
    for n, (name, title) in enumerate(re.findall(r"\bid: '(\w+)', title: '([^']+)'", page), 1):
        block = re.search(rf"\b{name}: \[\n(.*?\])\]", promises, re.S)[1]
        uk = json.loads(re.search(rf"^  {re.escape(json.dumps(title))}: (\".*\"),?$", page, re.M)[1])
        found = refs("; ".join(re.findall(r"'([^']+ \d+:\d+)'\]", block)))
        add("game", f"Подорож Пілігрима: {uk}", f"The Pilgrim’s Progress: {title}", f"/pilgrim/#stage-{n}", found)


def games():
    verses = re.findall(r"ref: \['([^']+)', '[^']+'\]", read("games/holy-war/text.js"))
    add("game", "Духовна війна", "The Holy War", "/games/holy-war/", refs(". ".join(verses)))
    for name, uk, en in (("nehemiah", "Мур Неемії", "Nehemiah’s Wall"), ("joseph", "Йосип: сім років", "Joseph: Seven Years"), ("tyndale", "Контрабандисти Тіндейла", "Tyndale’s Smugglers")):
        verses = re.findall(r"\br: \['([^']+ \d+:\d+(?:–\d+)?)', '", read(f"games/{name}/text.js"))
        add("game", uk, en, f"/games/{name}/", refs(". ".join(verses)))
    verses = re.findall(r"verse\(V\.\w+, '([^']+ \d+:\d+)'\)", read("games/two-by-two/game.js"))
    add("game", "Усі дісталися берега", "All Safe to Land", "/games/voyage/", [], refs("Acts 27:1–28:2"))
    add("game", "По двоє", "Two by Two", "/games/two-by-two/", refs(". ".join(verses)), refs("Genesis 6:5–9:17"))
    for name in ("idols", "leap", "third", "turn", "fold", "stand", "gaza", "body", "come"):
        page = read(f"games/bible/{name}.js")
        main, en, uk = re.search(r"\bref: \['([^']+)', '[^']+'\], title: \['([^']+)', '([^']+)'\]", page).groups()
        verses = re.findall(r"\br: ?\['([^']+ \d+:\d+(?:–\d+)?)'", page)
        add("game", f"Пройди уривок: {uk}", f"Walk the passage: {en}", f"/games/bible/#{name}", refs(". ".join(verses)), refs(main))

    for name in ("joseph", "ruth", "elijah", "jonah", "daniel", "esther", "nehemiah"):
        page = read(f"games/stories/{name}.js")
        en, uk = re.search(r"\btitle: \['([^']+)', '([^']+)'\]", page).groups()
        verses = re.findall(r"'((?:1 Kings|Genesis|Daniel|Esther|Ruth|Jonah|Nehemiah) \d+:\d+)'", page)
        add("game", f"Біблійні історії: {uk}", f"Bible stories: {en}", f"/games/stories/#{name}", refs(". ".join(verses)))
    page = read("games/christiana/one.js") + read("games/christiana/two.js")
    for part in re.split(r"\nstage\(\d, ", page)[1:]:
        name, en, uk = re.search(r"id: '(\w+)'.*?\btitle: \['([^']+)', '([^']+)'\]", part, re.S).groups()
        verses = re.findall(r"Q\('(?:[^'])*', '(?:[^'])*', '([^']+ \d+:\d+)'", part)
        add("game", f"Подорож Християни: {uk}", f"Christiana’s journey: {en}", f"/games/christiana/#{name}", refs(". ".join(dict.fromkeys(verses))))
    verses = re.findall(r'"r": \["([^"]+ \d+:\d+)"', read("games/promise/data.js"))
    add("game", "Обіцяно і сповнено", "Promise and fulfilment", "/games/promise/", refs(". ".join(verses)))
    add("game", "Дорогами Павла", "Paul’s journeys", "/games/paul/", refs("Acts 13:1. Acts 14:1. Acts 16:1. Acts 17:1. Acts 18:1. Acts 19:1. Acts 20:1. Acts 21:1. Acts 27:1. Acts 28:1"))


def main():
    for job in (today, by_chapter, by_passage, growing, first_steps, talks, answers, grief, counsel, catechisms, teachings, grace, practice, words, courses, games, pilgrim):
        job()
    kinds = {}
    for e in entries:
        kinds[e[0]] = kinds.get(e[0], 0) + 1
    least = dict(today=1, chapter=17, passage=1000, lesson=12, study=9, start=25, talk=12, answer=21, grief=10, counsel=20, catw=100, catb=20, doctrine=30, tulip=37, practice=9, word=300, english=40, chinese=70, game=18)
    short = [k for k, n in least.items() if kinds.get(k, 0) < n]
    if short:   # a page was rebuilt and can't be read any more
        sys.exit(f"Too few passages found for: {', '.join(short)}. Nothing was changed.")
    out = {"entries": entries, "chapters": {f"{b}.{c}": rows for (b, c), rows in sorted(chapters.items())}, "videos": json.loads(read("bible/chapters.json"))}
    (ROOT / "bible/passages.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(kinds, f"{len(chapters)} chapters")
    if missed:
        print("No passage found in:", ", ".join(missed))


if __name__ == "__main__":
    main()
