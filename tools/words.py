"""Keep one word list. glossary/glossary.json is the source; everything else follows it.

    python3 tools/words.py            update the files that copy the glossary
    python3 tools/words.py --check    change nothing, only report (GitHub runs this every Monday)

Updated:  glossary/index.html, glossary.csv, glossary.xlsx (needs `pip install openpyxl`) and the words in interpreter/words.json.
The tips in interpreter/words.json are written for the English and Ukrainian page alone, so they stay as they are.
Checked:  every word explained in growing/index.html names its glossary entry ("g") and uses a Ukrainian word from that entry.
"""
import csv
import io
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHECK = "--check" in sys.argv
# Lesson words that are another form of the glossary word (righteous, righteousness).
OTHER_FORM = {"righteous", "repent", "confess", "oldself", "christ"}
said = []


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def write(name, new, old):
    if new != old:
        said.append(f"{name} does not match the glossary" if CHECK else f"updated {name}")
        if not CHECK:
            (ROOT / name).write_bytes(new.encode("utf-8"))


def tight(data):
    return json.dumps(data, ensure_ascii=False, separators=(",", ":"))


def parts(text):
    return re.findall(r"[\w'-]+", re.sub(r"\([^)]*\)", "", text.lower().replace("’", "'").replace("ʼ", "'")))


def cell(term, field, groups):
    value = groups[term["group"]] if field == "group" else term[field]
    return "; ".join(value) if isinstance(value, list) else value


def page(terms):
    old = read("glossary/index.html")
    write("glossary/index.html", re.sub(r"(?m)^const D=\[.*\];$", lambda _: f"const D={tight(terms)};", old, count=1), old)


def table(terms, groups):
    old = (ROOT / "glossary/glossary.csv").read_bytes().decode("utf-8")
    fields = old.lstrip("\ufeff").split("\r\n")[0].split(",")
    out = io.StringIO(newline="")
    rows = csv.writer(out)
    rows.writerow(fields)
    rows.writerows([cell(t, f, groups) for f in fields] for t in terms)
    write("glossary/glossary.csv", "\ufeff" + out.getvalue(), old)


def excel(terms, groups):
    fields = "en uk zh uk_also zh_also meaning_en meaning_uk meaning_zh verse verse_ohienko words_ohienko words_cuv note_en question_uk group".split()
    try:
        import openpyxl
    except ImportError:
        return print("glossary.xlsx was skipped: it needs `pip install openpyxl`")
    path = ROOT / "glossary/glossary.xlsx"
    book = openpyxl.load_workbook(path)
    sheet, changed = book["Glossary"], False
    for row, t in enumerate(terms, 2):
        for col, f in enumerate(fields, 1):
            new = cell(t, f, groups) or None
            if (sheet.cell(row, col).value or None) != new:
                sheet.cell(row, col).value, changed = new, True
    if changed:
        said.append("glossary/glossary.xlsx does not match the glossary" if CHECK else "updated glossary/glossary.xlsx")
        if not CHECK:
            book.save(path)


def interpreter(terms):
    old = read("interpreter/words.json")
    data = json.loads(old)
    mine = {t["i"]: t for t in data["terms"]}
    for t in terms:
        if t["id"] not in mine:
            said.append(f"interpreter/words.json has no entry for “{t['en']}”: add it by hand")
            continue
        m = mine[t["id"]]
        if (m["u"], m["a"]) != (t["uk"], t["uk_also"]):
            m["u"], m["a"] = t["uk"], t["uk_also"]
            m["w"] = [parts(x) for x in [t["uk"], *t["uk_also"]]]
            for word in {w for ws in m["w"] for w in ws} - data["forms"].keys():
                said.append(f"interpreter/words.json: add the case forms of «{word}» to \"forms\"")
    write("interpreter/words.json", tight(data) + old[len(old.rstrip()):], old)


def lessons(terms):
    by_id = {t["id"]: t for t in terms}
    text = read("growing/index.html")
    block = text[text.index("const WD="):text.index("const TW=")]
    for line in block.splitlines():
        m = re.search(r'\{"i":"([^"]+)"(?:,"g":"([^"]+)")?.*?"ua":\["([^"]+)"', line)
        if not m:
            continue
        name, entry, word = m.groups()
        t = by_id.get(entry)
        if not t:
            said.append(f"growing/index.html: “{name}” needs the id of a glossary entry in \"g\"")
        elif name not in OTHER_FORM and re.sub(r" \(.*", "", word).lower() not in [x.lower() for x in [t["uk"], *t["uk_also"]]]:
            said.append(f"growing/index.html: «{word}» is not among the glossary's words for “{t['en']}”")


def main():
    data = json.loads(read("glossary/glossary.json"))
    terms, groups = data["terms"], data["groups"]
    page(terms)
    table(terms, groups)
    excel(terms, groups)
    interpreter(terms)
    lessons(terms)
    print(f"{len(terms)} words. " + ("\n".join(said) or "Everything matches."))
    if CHECK and said:
        for s in said:
            print(f"::error::{s}")
        sys.exit(1)


if __name__ == "__main__":
    main()
