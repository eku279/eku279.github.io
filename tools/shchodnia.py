"""Puts Edison's daily Ukrainian lessons on /shchodnia/.

    python3 tools/shchodnia.py lessons.json words.txt      a list of lessons, or one lesson; and the words that must not appear

Takes only what the page shows (title, grammar, drill and the meanings of the words in them) and writes shchodnia/lessons/<number>.json
and shchodnia/lessons/index.json. Everything else in a lesson, such as its theme, stays private: this repository is public.
words.txt has one word, or the beginning of one, on each line. It is never kept in this repository.
Stops without writing anything if that file is missing or empty, if a lesson isn't complete, or if it holds one of the words or a phone number.
"""
import json
import re
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "shchodnia" / "lessons"
WORD = re.compile(r"[\u0400-\u04FF\u0301]+(?:['ʼ’\-][\u0400-\u04FF\u0301]+)*")
PHONE = r"\+?380\d"


def private(path):
    path = Path(path).resolve()
    assert OUT.parent.parent not in path.parents, "keep the word list outside this repository"
    words = [w.strip() for w in path.read_text(encoding="utf-8").splitlines() if w.strip()]
    assert words, "the word list is empty"
    return re.compile("|".join([*map(re.escape, words), PHONE]), re.I)


def key(word):
    return re.sub("[ʼ’]", "'", word.replace("\u0301", "").lower())


def public(les, stop):
    g = les["grammar"]
    new = {"day": les["day"], "date": les["date"], "slot": les.get("slot", "morning"), "title": les["title"],
           "grammar": {k: g[k] for k in ("title", "intro", "table", "tips")}
           | {"drill": [{k: q[k] for k in ("q", "opts", "a", "en")} for q in g["drill"]]}}
    text = json.dumps(new, ensure_ascii=False)
    words = {key(w) for w in WORD.findall(text)}
    gloss = {key(k): v for k, v in les["gloss"].items()}
    # the meanings hold Ukrainian words too, and those can be tapped as well
    new["gloss"] = {w: gloss[w] for w in sorted(words) if w in gloss}
    where = f"lesson {les['day']}"
    assert re.fullmatch(r"\d{4}-\d\d-\d\d", les["date"]), f"{where}: date"
    assert g["drill"] and all(len(r) == 3 for r in g["table"]), f"{where}: grammar"
    for q in g["drill"]:
        assert q["a"] in q["opts"] and len(set(q["opts"])) == len(q["opts"]) <= 10, f"{where}: {q['q']}"
    assert not (missing := words - gloss.keys()), f"{where}: no meaning for {sorted(missing)}"
    hit = stop.search(json.dumps(new, ensure_ascii=False))
    assert not hit, f"{where}: private detail: {hit and hit[0]}"
    return new


def main():
    if len(sys.argv) != 3:
        sys.exit("needs two files: the lessons, and the private word list (Daily Ukrainian log, PRIVATE WORDS)")
    stop = private(sys.argv[2])
    data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    done = [public(x, stop) for x in (data if isinstance(data, list) else [data])]
    OUT.mkdir(parents=True, exist_ok=True)
    for x in done:
        (OUT / f"{x['day']}.json").write_text(json.dumps(x, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    menu = [json.loads(p.read_text(encoding="utf-8")) for p in OUT.glob("[0-9]*.json")]
    menu = [{"day": x["day"], "date": x["date"], "slot": x["slot"], "title": x["title"], "n": len(x["grammar"]["drill"])} for x in sorted(menu, key=lambda x: x["day"])]
    (OUT / "index.json").write_text("[\n" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in menu) + "\n]\n", encoding="utf-8")
    print(f"wrote {len(done)}, {len(menu)} lessons on the page, newest: {menu[-1]['day']}")


main()
