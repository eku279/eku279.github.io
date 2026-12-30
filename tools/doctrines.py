"""Build the doctrines page from its text file.

    python3 tools/doctrines.py            checks doctrines/doctrines.txt, then writes the data files and the page
    python3 tools/doctrines.py --check    only checks

doctrines/doctrines.txt   the texts: change this file, not the page
doctrines/verses.json     the one key verse of each doctrine, word for word: NASB 1995 and Ohienko
doctrines/template.html   the page without its data

Written by this script: doctrines.json and doctrines.csv (open data, references only, no Bible text) and index.html.
"""
import csv
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HERE = ROOT / "doctrines"
CODES = "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split()
sys.path.insert(0, str(ROOT / "tools"))
from passages import EN, UK, OSIS  # noqa: E402  the site's own book names

LEVELS = ("all", "prot", "ref", "diff")
FIELDS = {"t": 1, "s": 1, "x": (1, 3), "m": 1, "y": 1, "d": (0, 1), "a": 1}
SEE = {"lesson": 12, "talk": None, "page": None}
bad = []


def ref(code, cv, lang):
    b = CODES.index(code)
    cv = cv.replace("-", "–")
    if lang == "uk" and code == "PSA":
        cv = ohienko_psalm(cv)
    return f"{(UK if lang == 'uk' else EN)[b]} {cv}"


def ohienko_psalm(cv):
    """Ohienko counts most psalms one lower, and counts a long heading as verse 1."""
    m = json.loads((ROOT / "interpreter/bible/uk-psalms.json").read_text(encoding="utf-8"))["PSA"]
    book, own = m["map"], m["oh"]
    c, v = cv.split(":")
    ends = [f"{c}:{x}" for x in v.split("–")]
    new = [own.get(e) or book[e][0 if i == 0 else -1] for i, e in enumerate(ends)]
    return new[0] + ("–" + new[1].split(":")[1] if len(new) > 1 else "")


def read():
    groups, item, lang = [], None, None
    for n, line in enumerate((HERE / "doctrines.txt").read_text(encoding="utf-8").splitlines(), 1):
        line = line.strip()
        if not line or line.startswith("#!"):
            continue
        if line.startswith("## "):
            groups.append({"id": line[3:], "en": None, "uk": None, "items": []})
            item = None
        elif line.startswith("=== "):
            name, level, key, *rest = [x.strip() for x in line[4:].split("|")]
            more = {k.strip(): v.strip() for k, _, v in (x.partition(":") for x in rest)}
            item = {"id": name, "level": level, "key": key.split(), "read": [x.split() for x in more["read"].split(";")],
                    "on": more["on"].split(), "w": [int(x) for x in more["w"].split()], "b": [int(x) for x in more["b"].split()],
                    "words": more["words"].split(), "see": [x.split() for x in more["see"].split(",") if x.strip()], "en": {}, "uk": {}}
            groups[-1]["items"].append(item)
        elif item is None and line[:3] in ("EN ", "UA "):
            groups[-1]["en" if line[0] == "E" else "uk"] = [x.strip() for x in line[3:].split(" | ")]
        elif line in ("EN", "UA"):
            lang = "en" if line == "EN" else "uk"
        elif re.match(r"[tsxmyda]: ", line):
            k, text = line[0], line[3:].replace("'", "’")
            item[lang].setdefault(k, []).append([x.strip() for x in text.split(" | ")] if k in "ma" else text)
        else:
            bad.append(f"line {n}: can't read “{line[:60]}”")
    return groups


def check(groups, verses):
    items = [i for g in groups for i in g["items"]]
    ids = [i["id"] for i in items]
    words = {t["id"] for t in json.loads((ROOT / "glossary/glossary.json").read_text(encoding="utf-8"))["terms"]}
    talks = set(re.findall(r'<article id="([\w-]+)" class="talk"', (ROOT / "pytannia/index.html").read_text(encoding="utf-8")))
    seen = set()
    for i in items:
        say = lambda t, i=i: bad.append(f"{i['id']}: {t}")
        if i["level"] not in LEVELS:
            say("unknown label")
        for o in i["on"]:
            if o not in ids:
                say(f"rests on “{o}”, which does not exist")
            elif o not in seen and o != "resurrection" and ids.index(o) > ids.index(i["id"]):
                say(f"rests on “{o}”, which stands above it")
        seen.add(i["id"])
        for w in i["words"]:
            if w not in words:
                say(f"“{w}” is not in the glossary")
        for kind, *what in i["see"]:
            if kind not in SEE or kind == "talk" and what[0] not in talks or kind == "page" and not (ROOT / what[0] / "index.html").exists():
                say(f"link {kind} {what}")
        for r in [i["key"], *i["read"]]:
            if len(r) != 2 or r[0] not in CODES or not re.fullmatch(r"\d+:\d+(-\d+)?", r[1]):
                say(f"reference {r}")
        for lang in ("en", "uk"):
            t = i[lang]
            for k, want in FIELDS.items():
                lo, hi = want if isinstance(want, tuple) else (want, want)
                if not lo <= len(t.get(k, [])) <= hi:
                    say(f"{lang}: {len(t.get(k, []))} × “{k}:”")
            if len(t["m"][0]) != 2 or len(t["a"][0]) != 2:
                say(f"{lang}: “m:” and “a:” need two parts")
            flat = json.dumps(t, ensure_ascii=False)
            if lang == "uk" and re.search(r"[A-Za-z]", re.sub(r'"[tsxmyda]"|\b[XVI]+\b', "", flat).replace("\\", "")):
                say("Latin letters in the Ukrainian text")
            if lang == "en" and re.search(r"[А-Яа-яіїєґ]", flat):
                say("Cyrillic letters in the English text")
        if len(i["en"]["x"]) != len(i["uk"]["x"]) or bool(i["en"].get("d")) != bool(i["uk"].get("d")):
            say("the two languages do not have the same parts")
        if i["level"] == "diff" and not i["en"].get("d"):
            say("labelled as disputed, but nothing says who differs")
        if " ".join(i["key"]) not in verses:
            say("no key verse in verses.json")
    if len(set(ids)) != len(ids):
        bad.append("two doctrines have the same id")
    return items


def main():
    groups = read()
    verses = json.loads((HERE / "verses.json").read_text(encoding="utf-8"))
    items = check(groups, verses)
    if bad:
        sys.exit("MUST FIX\n" + "\n".join(bad))
    print(f"{len(items)} doctrines in {len(groups)} groups, no problems")
    if "--check" in sys.argv:
        return
    open_data, page = [], []
    for g in groups:
        page.append({"id": g["id"], "en": g["en"], "uk": g["uk"], "items": []})
        for i in g["items"]:
            both = {}
            for lang in ("en", "uk"):
                t = i[lang]
                both[lang] = {"title": t["t"][0], "summary": t["s"][0], "text": t["x"], "misunderstanding": t["m"][0], "why": t["y"][0],
                              "differ": (t.get("d") or [""])[0], "ask": t["a"][0], "key": ref(*i["key"], lang), "read": [ref(*r, lang) for r in i["read"]]}
            osis = lambda r: f"{OSIS[CODES.index(r[0])]}.{r[1].replace(':', '.')}"
            open_data.append({"id": i["id"], "group": g["id"], "label": i["level"], "rests_on": i["on"], "key_verse": osis(i["key"]), "read": [osis(r) for r in i["read"]],
                              "westminster_shorter": i["w"], "baptist_1695": i["b"], "glossary": i["words"], **both})
            page[-1]["items"].append({k: i[k] for k in ("id", "level", "on", "w", "b", "words", "see")} | {"v": f"{ref(*i['key'], 'en')}", **{
                lang: {**both[lang], "verse": verses[" ".join(i["key"])][lang]} for lang in ("en", "uk")}})
    terms = {t["id"]: [t["en"], t["uk"]] for t in json.loads((ROOT / "glossary/glossary.json").read_text(encoding="utf-8"))["terms"]}
    used = {w: terms[w] for i in items for w in i["words"]}
    meta = {"title": "Християнські вчення / Christian doctrines", "status": "written by AI, reviewed by a second AI, not yet checked by a pastor or native speaker",
            "license": "CC0-1.0", "numbering": "key_verse and read use English verse numbers; the uk references use Ohienko’s",
            "labels": {"all": "shared by the historic churches", "prot": "Protestant", "ref": "Reformed", "diff": "Christians who trust the Bible differ"}, "doctrines": open_data}
    (HERE / "doctrines.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    with open(HERE / "doctrines.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["id", "group", "label", "title_uk", "title_en", "summary_uk", "summary_en", "text_uk", "text_en", "differ_uk", "differ_en", "key_verse", "read", "westminster_shorter", "baptist_1695"])
        for d in open_data:
            u, e = d["uk"], d["en"]
            w.writerow([d["id"], d["group"], d["label"], u["title"], e["title"], u["summary"], e["summary"], "\n".join(u["text"]), "\n".join(e["text"]), u["differ"], e["differ"],
                        d["key_verse"], "; ".join(d["read"]), " ".join(map(str, d["westminster_shorter"])), " ".join(map(str, d["baptist_1695"]))])
    template = (HERE / "template.html").read_text(encoding="utf-8")
    line = lambda x: json.dumps(x, ensure_ascii=False).replace("</", "<\\/")
    data = "[\n" + ",\n".join(line({**g, "items": []})[:-3] + "[\n" + ",\n".join(line(i) for i in g["items"]) + "\n]}" for g in page) + "\n]"
    (HERE / "index.html").write_text(template.replace("/*GROUPS*/[]", data).replace("/*WORDS*/{}", line(used)), encoding="utf-8")
    print("wrote doctrines.json, doctrines.csv and index.html")
    subprocess.run([sys.executable, str(ROOT / "tools/plain_text.py")], check=True)


if __name__ == "__main__":
    main()
