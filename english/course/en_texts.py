"""The English version of the course (/english/en/): finds the explanations written in Ukrainian and puts the English ones from en.json in their place.

    python3 course/en_texts.py --todo a1 > list.txt      the explanations of one level that have no English yet, with numbers (also: mistakes)
    python3 course/en_texts.py --add list.txt en.txt      lines "number|English"; "number|=" keeps the Ukrainian, for a gloss

Translations of words, examples, dialogues and idioms stay in Ukrainian: the course is for people who speak it.
"""
import json, pathlib, re, sys

HERE = pathlib.Path(__file__).resolve().parent
FILE = HERE / "en.json"
CYR = re.compile("[а-яіїєґА-ЯІЇЄҐ]")
EN = json.loads(FILE.read_text(encoding="utf-8")) if FILE.exists() else {}
MISSING = {}


def tr(s):
    if not CYR.search(s): return s
    if s not in EN: MISSING.setdefault(s, len(MISSING) + 1); return s
    return EN[s]


def units(us):
    """One parsed level, with every explanation in English."""
    for u in us:
        u["ua"] = u["en"]
        for l in u["lessons"] + [u["wrap"]]:
            if "ua" in l: l["ua"] = l["en"]
            for k in ("goal", "say", "write"):
                if l.get(k): l[k] = tr(l[k])
            if "culture" in l: l["culture"] = [tr(x) for x in l["culture"]]; l["read"] = [l["read"][0], l["read"][0]]
            body = []
            for t, x in l.get("body", []):
                if t in ("h", "p"): x = tr(x)
                elif t == "row": x = [tr(c) for c in x]
                elif t == "bad": x = [tr(x[0]), tr(x[1]), tr(x[2])]
                else: x = [tr(x[0]), x[1], x[0]]   # the voice reads the first text, without its note in Ukrainian
                body.append((t, x))
            if body: l["body"] = body
            for q in l["q"]:
                q["w"] = tr(q["w"])
                if q["t"] in ("mc", "gap"): q["q"] = tr(q["q"])
                if "o" in q: q["o"] = [tr(o) for o in q["o"]]
    return us


def themes(ts):
    for t in ts:
        t["name"] = tr(t["name"]); t["text"] = [tr(x) for x in t["text"]]
        t["x"] = [[tr(a), tr(b), tr(c), l] for a, b, c, l in t["x"]]
        t["f"] = [[w, m, no, en] for w, m, no, en in t["f"]]
        t["p"] = [[w, a, b, tr(c), l] for w, a, b, c, l in t["p"]]
    return ts


def place(ps):
    for qs in ps.values():
        for q in qs: q["q"], q["w"], q["o"] = tr(q["q"]), tr(q["w"]), [tr(o) for o in q["o"]]


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "--todo":
        import build
        what = sys.argv[2]
        if what == "mistakes": themes(build.mistakes({lv: build.parse(lv) for lv in build.LEVELS})[0])
        else: units(build.parse(what))
        for s, n in MISSING.items(): print(f"{n}|{s}")
    else:   # --add list.txt english.txt: the numbers are those of the list, however old it is
        read = lambda f: dict(x.split("|", 1) for x in pathlib.Path(f).read_text(encoding="utf-8").splitlines() if "|" in x)
        by, new = read(sys.argv[2]), read(sys.argv[3])
        for n, t in new.items():
            if n not in by: print("no such number:", n); continue
            if t.count("*") % 2: print("odd number of *:", n, t[:80])
            EN[by[n]] = by[n] if t == "=" else t
        FILE.write_text(json.dumps(EN, ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
        left = [n for n, s in by.items() if s not in EN]
        print(len(EN), "saved,", len(left), "left:", " ".join(left[:20]))
