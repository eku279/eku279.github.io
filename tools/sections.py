"""Devotionals by passage (sections/): the same texts and rules as chapters/, but one for each headed passage of the Bible.

    python3 tools/sections.py draft.txt "<folder Bible Text>"   build the passages in the draft, then check them
    python3 tools/sections.py --index                           only rebuild sections/data/index.json
    python3 tools/sections.py --todo "Genesis"                  the passages of a book that still have to be written

sections/list.json holds where each passage begins and ends: {"1": [[1, 1, 1, 31], ...]} = book 1, chapter 1 verse 1 to chapter 1 verse 31.
A passage that is exactly one chapter is not written again: the list links to chapters/. How to write: chapters/GUIDE.md and sections/GUIDE.md.
"""
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import chapters as C   # noqa: E402
from passages import EN, UK, refs   # noqa: E402

DATA = C.ROOT / "sections/data"
LIST = {int(k): v for k, v in json.loads((C.ROOT / "sections/list.json").read_text(encoding="utf-8")).items()}


def span(a, b):
    """(3, 1), (3, 24) -> 3:1–24"""
    return f"{a[0]}:{a[1]}" if a == b else f"{a[0]}:{a[1]}–{b[1]}" if a[0] == b[0] else f"{a[0]}:{a[1]}–{b[0]}:{b[1]}"


def load(folder, n):
    path = folder / f"{C.slug(n)}.json"
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else None


def index():
    rows, done = [], 0
    for n, parts in sorted(LIST.items()):
        mine, whole = load(DATA, n), load(C.DATA, n)
        have = {s["id"]: s for s in mine["ch"]} if mine else {}
        chap = {c["c"]: c for c in whole["ch"]} if whole else {}
        out = []
        for c, v, c2, v2, same in parts:
            s = have.get(f"{c}-{v}")
            if s:
                out.append([s["id"], s["ru"], s["r"], s["uk"]["title"], s["en"]["title"]])
            elif same and c in chap:
                x = chap[c]
                out.append([str(c), x.get("lu", str(c)), str(c), x["uk"]["title"], x["en"]["title"], 1])
        done += len(out)
        if out:
            b = mine or whole
            rows.append({**{k: b[k] for k in ("id", "n", "en", "uk", "titleEn", "titleUk", "introEn", "introUk")}, "all": len(parts), "ch": out})
    (DATA / "index.json").write_text(json.dumps(rows, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print("index:", done, "of", sum(map(len, LIST.values())), "passages")


def todo(name):
    n = EN.index(name.replace("Psalms", "Psalm")) + 1
    have = {s["id"] for s in (load(DATA, n) or {"ch": []})["ch"]}
    left = [p for p in LIST[n] if not p[4] and f"{p[0]}-{p[1]}" not in have]
    print(f"{name}: {len(left)} to write")
    print("\n".join("  " + span((p[0], p[1]), (p[2], p[3])) for p in left))


def build(draft, folder):
    errors, notes, review, bible = [], [], [], C.bsb()
    for part in re.split(r"^### ", Path(draft).read_text(encoding="utf-8"), flags=re.M)[1:]:
        name, rest = part.split("\n", 1)
        name = name.strip()
        n = EN.index(name) + 1
        path = DATA / f"{C.slug(n)}.json"
        head, *parts = re.split(r"^=== ", rest, flags=re.M)
        intro, old = dict(re.findall(r"^(EN|UA) (.+)$", head, flags=re.M)), load(DATA, n) or load(C.DATA, n) or {}
        book = {"id": C.slug(n), "n": n, "en": EN[n - 1], "uk": UK[n - 1], "titleEn": EN[n - 1], "titleUk": C.HEAD[n - 1],
                "introEn": intro.get("EN") or old.get("introEn", ""), "introUk": (intro.get("UA") or old.get("introUk", "")).replace("'", "’"),
                "ch": (load(DATA, n) or {"ch": []})["ch"]}
        if not book["introEn"] or not book["introUk"]:
            errors.append(f"{name}: no EN/UA line that introduces the book")
        cache = {}
        src = lambda c: cache.setdefault(c, C.source(folder, n, c))   # noqa: E731
        for ch in parts:
            top, body = ch.split("\n", 1)
            ref, verses = [x.strip() for x in top.split("|")][:2]
            m = re.match(r"(\d+):(\d+)", ref)
            where = f"{name} {ref}"
            p = next((p for p in LIST[n] if m and (p[0], p[1]) == (int(m[1]), int(m[2]))), None)
            if not p:
                errors.append(f"{where}: no passage in sections/list.json begins here"); continue
            a, b = (p[0], p[1]), (p[2], p[3])
            if ref.replace("-", "–") != span(a, b):
                errors.append(f"{where}: the passage in the list is {span(a, b)}"); continue
            inside = {(c, v): x for c in range(a[0], b[0] + 1) for v, x in src(c).items() if a <= (c, v) <= b}
            u = lambda k: inside[k][2:4]   # noqa: E731
            have = [k for k in sorted(inside) if inside[k][1]]
            out = {"id": f"{a[0]}-{a[1]}", "r": span(a, b), "ru": span(u(have[0]), u(have[-1]))}
            m = re.search(r"^EN\n(.*?)^UA\n(.*)", body, flags=re.S | re.M)
            if not m:
                errors.append(f"{where}: EN or UA part missing"); continue
            keys, c = [], a[0]
            for x in verses.split(","):
                y = x.strip().split(":")
                c = int(y[0]) if len(y) == 2 else c
                keys.append((c, int(y[-1])))
            for L, t, col in (("en", m[1], 0), ("uk", m[2], 1)):
                t = t.replace("'", "’")
                got = lambda k: [x.strip() for x in re.findall(rf"^{k}: (.+)$", t, flags=re.M)]   # noqa: E731
                d = {full: (got(k) or [""])[0] for k, full in C.FIELDS.items()}
                d["points"] = [[x.strip() for x in q.split("|", 1)] for q in got("p")]
                d["ask"] = [x.strip() for x in (got("a") or [""])[0].split("|")]
                missing = [k for k in C.FIELDS.values() if not d[k]]
                if missing or len(d["points"]) != 2 or any(len(q) != 2 for q in d["points"]) or len(d["ask"]) != 2:
                    errors.append(f"{where} {L}: needs {missing or 'exactly two points (heading | text) and two questions'}")
                d["v"], many = [], a[0] != b[0]
                for k in keys:
                    if k not in inside or not inside[k][0] or not inside[k][1]:
                        errors.append(f"{where}: verse {k[0]}:{k[1]} is not in this passage or not in the source"); continue
                    q = k if L == "en" else u(k)
                    d["v"].append([f"{q[0]}:{q[1]}" if many or q[0] != a[0] else q[1], inside[k][col]])
                out[L] = d
                whole = C.flat(" ".join(x[col] for x in inside.values()))
                for q in re.findall("“([^”]+)”" if L == "en" else "«([^»]+)»", t):
                    if C.flat(q) not in whole:
                        notes.append(f"{where} {L}: not in this passage: {q}")
                if L == "uk":
                    for w in set(re.findall(r"\w*[а-яіїєґ][a-z]\w*|\w*[a-z][а-яіїєґ]\w*", t, flags=re.I)):
                        errors.append(f"{where}: Latin and Cyrillic letters mixed in «{w}»")
                    if t.count("—") > 6:
                        notes.append(f"{where} uk: {t.count('—')} dashes")
                    for w in re.findall(r"\b\w+(?:в|ла) (?:чи|або) \w+ла\b|не просто [^.]{0,40}, а (?!й)|\bявляється\b|\bслідуюч\w+|\bна протязі\b", t):
                        notes.append(f"{where} uk: look at «{w}»")
                if len(t.split()) > 380:
                    notes.append(f"{where} {L}: long ({len(t.split())} words)")
            found = {L: sorted(set(refs(json.dumps(out[L], ensure_ascii=False)))) for L in ("en", "uk")}
            if not any(r[0] == 19 for r in found["en"]) and [r[:3] for r in found["en"]] != [r[:3] for r in found["uk"]]:
                notes.append(f"{where}: the two languages cite different passages")
            for bk, cc, v, c2, v2 in found["en"]:
                last = v2 if c2 == cc else v + 2
                for x in range(v, min(last, v + 5) + 1):
                    verse = bible[C.CODE[bk - 1]].get(str(cc), {}).get(str(x))
                    (review if verse else errors).append(f"{where} cites {EN[bk - 1]} {cc}:{x}: {verse or 'NO SUCH VERSE'}")
            chap = next((x for x in (load(C.DATA, n) or {"ch": []})["ch"] if x["c"] == a[0]), None)
            if chap and any(chap[L]["title"] == out[L]["title"] or chap[L]["prayer"] == out[L]["prayer"] for L in ("en", "uk")):
                errors.append(f"{where}: same title or prayer as the page on chapter {a[0]}")
            order = lambda s: tuple(map(int, s["id"].split("-")))   # noqa: E731
            book["ch"] = sorted([x for x in book["ch"] if x["id"] != out["id"]] + [out], key=order)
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
    elif sys.argv[1:2] == ["--todo"] and len(sys.argv) == 3:
        todo(sys.argv[2])
    elif len(sys.argv) == 3:
        build(sys.argv[1], sys.argv[2])
    else:
        sys.exit(__doc__)
