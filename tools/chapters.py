"""Turn a written draft into chapters/data/<book>.json, with every verse copied from its source.

    python3 tools/chapters.py draft.txt "<folder Bible Text of the Obsidian vault>"   build the chapters in the draft, then check them
    python3 tools/chapters.py --index                                                 only rebuild chapters/data/index.json

How to write a draft: chapters/GUIDE.md. The texts are not in this repository, because Ohienko's translation may not be free to republish whole.
"""
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from passages import EN, OSIS, UK, refs   # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "chapters/data"
HEAD = "Буття,Вихід,Левит,Числа,Повторення Закону,Книга Ісуса Навина,Книга Суддів,Книга Рут,1 Самуїла,2 Самуїла,1 Царів,2 Царів,1 Хроніки,2 Хроніки,Книга Ездри,Книга Неемії,Книга Естер,Книга Йова,Псалми,Приповісті,Екклезіяст,Пісня над піснями,Книга Ісаї,Книга Єремії,Плач Єремії,Книга Єзекіїля,Книга Даниїла,Книга Осії,Книга Йоіла,Книга Амоса,Книга Овдія,Книга Йони,Книга Михея,Книга Наума,Книга Авакума,Книга Софонії,Книга Огія,Книга Захарія,Книга Малахії,Євангеліє від Матвія,Євангеліє від Марка,Євангеліє від Луки,Євангеліє від Івана,Дії апостолів,Послання до римлян,1 послання до коринтян,2 послання до коринтян,Послання до галатів,Послання до ефесян,Послання до филип’ян,Послання до колосян,1 послання до солунян,2 послання до солунян,1 послання до Тимофія,2 послання до Тимофія,Послання до Тита,Послання до Филимона,Послання до євреїв,Послання Якова,1 послання Петра,2 послання Петра,1 послання Івана,2 послання Івана,3 послання Івана,Послання Юди,Об’явлення".split(",")
CODE = "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split()
# Dashes that the online copies of Ohienko lost and that printed quotations have.
DASH = {"PHP 1:21": ("життя то Христос, а смерть то надбання", "життя — то Христос, а смерть — то надбання"), "RUT 1:16": ("а Бог твій мій Бог", "а Бог твій — мій Бог")}
FIELDS = dict(t="title", s="story", m="main", g="gospel", d="step", r="prayer")
slug = lambda n: ("Psalms" if n == 19 else EN[n - 1]).lower().replace(" ", "-")
flat = lambda s: re.sub(r"\s+", " ", re.sub(r"[—–\-]", " ", s.replace("'", "’"))).strip(" .,;:…!?“”‘").lower()


def psalm(p, v, own):
    """English psalm and verse -> Ohienko's. `own` is his verse number where the source gives one (he counts the heading)."""
    if p == 10:
        return 9, v + 21
    if p == 115:
        return 113, v + 8
    if p == 116:
        return (114, v) if v < 10 else (115, v - 9)
    if p == 147:
        return (146, v) if v < 12 else (147, v - 11)
    return (p if p < 10 or p > 147 else p - 1), own


def source(folder, n, c):
    book = "Psalms" if n == 19 else EN[n - 1]
    s = (Path(folder) / book / f"{'Psalm' if n == 19 else book} {c} (text).md").read_text(encoding="utf-8")
    out = {}
    for block in re.split(r"\n(?=\*\*\d+\*\* )", s)[1:]:
        v = int(re.match(r"\*\*(\d+)\*\*", block)[1])
        lines = [x.strip() for x in block.split("\n")[1:]]
        en = next((x[6:].strip() for x in lines if x.startswith("*BSB:*") and len(x) > 9), "")
        uk = next((x for x in lines if re.search("[а-яіїєґ]", x) and not x.startswith("*")), "")
        own = re.match(r"\((\d+)-(\d+)\)\s*", uk)
        uc, uv = (int(own[1]), int(own[2])) if own else (c, v)
        uk = uk[own.end():] if own else uk
        a, b = DASH.get(f"{CODE[n - 1]} {c}:{v}", ("", ""))
        if n == 19:
            uc, uv = psalm(c, v, uv)
        out[v] = (en, uk.replace(a, b).replace("'", "’") if a else uk.replace("'", "’"), uc, uv)
    if n == 19 and c == 65 and out[1][1].endswith("покликуйте Богові:"):   # in the source Ohienko's text of Psalm 65 stands one verse too low
        first, last = re.split(r"\s*\(65-14\)\s*", out[13][1])
        text = [out[v][1] for v in range(2, 13)] + [first, last]
        out = {v: (out[v][0], text[v - 1], out[v][2], v + 1) for v in range(1, 14)}
    return out


def bsb():
    return {b: d["v"] for f in (ROOT / "interpreter/bible").glob("en-*.json") for b, d in json.loads(f.read_text(encoding="utf-8")).items()}


def index():
    books = sorted((json.loads(p.read_text(encoding="utf-8")) for p in DATA.glob("*.json") if p.stem != "index"), key=lambda b: b["n"])
    keep = ("id", "n", "en", "uk", "titleEn", "titleUk", "introEn", "introUk")
    rows = [{**{k: b[k] for k in keep}, "ch": [[c["c"], c["uk"]["title"], c["en"]["title"], *([c["lu"]] if "lu" in c else [])] for c in b["ch"]]} for b in books]
    (DATA / "index.json").write_text(json.dumps(rows, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print("index:", sum(len(b["ch"]) for b in books), "chapters in", len(books), "books")


def build(draft, folder):
    errors, notes, review, bible = [], [], [], bsb()
    text = Path(draft).read_text(encoding="utf-8")
    for part in re.split(r"^### ", text, flags=re.M)[1:]:
        name, rest = part.split("\n", 1)
        name = name.strip().replace("Psalms", "Psalm")
        n = EN.index(name) + 1
        path = DATA / f"{slug(n)}.json"
        head, *chapters = re.split(r"^=== ", rest, flags=re.M)
        intro = dict(re.findall(r"^(EN|UA) (.+)$", head, flags=re.M))
        book = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {"ch": []}
        book = {"id": slug(n), "n": n, "en": EN[n - 1], "uk": UK[n - 1], "titleEn": "Psalms" if n == 19 else EN[n - 1], "titleUk": HEAD[n - 1],
                "introEn": intro.get("EN") or book.get("introEn", ""), "introUk": (intro.get("UA") or book.get("introUk", "")).replace("'", "’"), "ch": book["ch"]}
        if not book["introEn"] or not book["introUk"]:
            errors.append(f"{name}: no EN/UA line that introduces the book")
        for ch in chapters:
            top, body = ch.split("\n", 1)
            num, verses = [x.strip() for x in top.split("|")][:2]
            c, vs, where = int(num), [int(v) for v in verses.split(",")], f"{name} {num}"
            src = source(folder, n, c)
            out = {"c": c}
            if n == 19:
                cu = psalm(c, 1, 1)[0]
                lu = {9: "9:1–21", 10: "9:22–39", 114: "113:1–8", 115: "113:9–26", 116: "114–115", 147: "146–147"}.get(c, str(cu))
                if lu != str(c):
                    out["lu"] = lu
            m = re.search(r"^EN\n(.*?)^UA\n(.*)", body, flags=re.S | re.M)
            if not m:
                errors.append(f"{where}: EN or UA part missing"); continue
            for L, t, col in (("en", m[1], 0), ("uk", m[2], 1)):
                t = t.replace("'", "’")
                got = lambda k: [x.strip() for x in re.findall(rf"^{k}: (.+)$", t, flags=re.M)]
                d = {full: (got(k) or [""])[0] for k, full in FIELDS.items()}
                d["points"] = [[x.strip() for x in p.split("|", 1)] for p in got("p")]
                d["ask"] = [x.strip() for x in (got("a") or [""])[0].split("|")]
                missing = [k for k in FIELDS.values() if not d[k]]
                if missing or len(d["points"]) != 2 or any(len(p) != 2 for p in d["points"]) or len(d["ask"]) != 2:
                    errors.append(f"{where} {L}: needs {missing or 'exactly two points (heading | text) and two questions'}")
                d["v"] = []
                for v in vs:
                    if v not in src or not src[v][0] or not src[v][1]:
                        errors.append(f"{where}:{v} is not in the source"); continue
                    en, uk, uc, uv = src[v]
                    mark = v if L == "en" else uv if (uc == c or n == 19 and c not in (116, 147)) else f"{uc}:{uv}"
                    d["v"].append([mark, src[v][col]])
                out[L] = d
                whole = flat(" ".join(x[col] for x in src.values()))
                for q in re.findall("“([^”]+)”" if L == "en" else "«([^»]+)»", t):
                    if flat(q) not in whole:
                        notes.append(f"{where} {L}: not in this chapter: {q}")
                if L == "uk":
                    for w in set(re.findall(r"\w*[а-яіїєґ][a-z]\w*|\w*[a-z][а-яіїєґ]\w*", t, flags=re.I)):
                        errors.append(f"{where}: Latin and Cyrillic letters mixed in «{w}»")
                    if t.count("—") > 6:
                        notes.append(f"{where} uk: {t.count('—')} dashes")
                    for w in re.findall(r"\b\w+(?:в|ла) (?:чи|або) \w+ла\b|не просто [^.]{0,40}, а (?!й)|\bявляється\b|\bслідуюч\w+|\bна протязі\b", t):
                        notes.append(f"{where} uk: look at «{w}»")
                if len(t.split()) > 420:
                    notes.append(f"{where} {L}: long ({len(t.split())} words)")
            found = {L: sorted(set(refs(json.dumps(out[L], ensure_ascii=False)))) for L in ("en", "uk")}
            if n != 19 and not any(r[0] == 19 for r in found["en"]) and [r[:3] for r in found["en"]] != [r[:3] for r in found["uk"]]:
                notes.append(f"{where}: the two languages cite different passages")
            for b, cc, v, c2, v2 in found["en"]:
                last = v2 if c2 == cc else v + 2
                for x in range(v, min(last, v + 5) + 1):
                    verse = bible[CODE[b - 1]].get(str(cc), {}).get(str(x))
                    (review if verse else errors).append(f"{where} cites {EN[b - 1]} {cc}:{x}: {verse or 'NO SUCH VERSE'}")
            book["ch"] = sorted([x for x in book["ch"] if x["c"] != c] + [out], key=lambda x: x["c"])
        path.write_text(json.dumps(book, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    index()
    print("\nVERSES CITED (read them: does each one say what the sentence claims?)", *review, sep="\n  ")
    print("\nLOOK AT (quotations from elsewhere, long texts)", *notes, sep="\n  ")
    print("\nMUST FIX" if errors else "\nNo errors.", *errors, sep="\n  ")
    sys.exit(bool(errors))


if __name__ == "__main__":
    DATA.mkdir(parents=True, exist_ok=True)
    if sys.argv[1:] == ["--index"]:
        index()
    elif len(sys.argv) == 3:
        build(sys.argv[1], sys.argv[2])
    else:
        sys.exit(__doc__)
