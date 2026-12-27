"""Write level/questions.json, everything the level check asks.

    python3 tools/level.py

The questions live in the two courses, so a correction there reaches the level check too:
- choice questions: english/course/placement.txt and chinese/lessons/placement.txt choose them;
- typed questions (English) and word-order questions (Chinese): level/source/exercises.txt chooses them;
- listening: level/source/listening-*.txt, recorded by tools/level_voices.py.
Run this after either course or one of these files changes, or leave it to the Monday check. It stops when something doesn't fit.
An English question written in Ukrainian needs an English and a Chinese version in OTHER below.
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "english/course"))
import build, en_texts  # the course's own reader

LV = ["a0", "a1", "a2", "b1", "b2", "c1", "c2"]
OTHER = {
    "Книжки поруч: ___ are my books.": ["The books are right here: ___ are my books.", "书就在这儿：___ are my books."],
    "Ти йдеш спати. Що ти скажеш?": ["You are going to bed. What do you say?", "你要去睡觉了，你说什么？"],
    "Хочеш звернутися до незнайомої людини:": ["You want to speak to a stranger. You say:", "你想跟一个陌生人说话，先说："],
    "Синонім start для офіційної церемонії:": ["A formal synonym of “start”, for an official ceremony:", "“start” 的正式说法，用于正式典礼："],
    "Good night кажуть, коли прощаються на ніч.": ["We say “Good night” when we part for the night.", "晚上睡觉前告别时说 Good night。"],
}
UA = re.compile("[а-яіїєґ]", re.I)


def stop(text):
    raise SystemExit(f"tools/level.py: {text}")


def words(t):
    """one wording for everybody, or [Ukrainian, English, Chinese]"""
    if not UA.search(t):
        return t
    if t not in OTHER:
        stop(f"add an English and a Chinese version to OTHER for: {t}")
    return [t, *OTHER[t]]


def lines(name):
    """(level, line) of a source file"""
    lv = None
    for line in (ROOT / name).read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line.startswith("@ "):
            lv = line[2:].lower()
        elif line and line[0] not in "#=":
            yield lv, line


chosen = {"english": {}, "chinese": {}}
lang = None
for line in (ROOT / "level/source/exercises.txt").read_text(encoding="utf-8").splitlines():
    if line.startswith("= "): lang = line[2:]
    elif line.startswith("@ "): lv = line[2:]; chosen[lang][lv] = []
    elif line and line[0] != "#": chosen[lang][lv].append(line)

# ---------- English ----------
course = {lv: build.parse(lv) for lv in LV}
if build.ERR: stop("; ".join(build.ERR[:5]))
lessons = [(lv, l) for lv in LV for u in course[lv] for l in u["lessons"]]


def find(lv, kind, start):
    hits = [(l, q) for v, l in lessons if v == lv for q in l["q"] if q["t"] == kind and q["q"].startswith(start)]
    if len(hits) != 1: stop(f"{len(hits)} exercises in {lv} begin with: {start}")
    l, q = hits[0]
    return {"l": l["id"], "n": [l["ua"], l["en"]]}, q  # the lesson and its name, for "start with these lessons"


english = {"pick": [[] for _ in LV], "own": [[] for _ in LV], "hear": [[] for _ in LV]}
for lv, start in lines("english/course/placement.txt"):
    i, q = find(lv, "mc", start)
    english["pick"][LV.index(lv)].append({"q": words(q["q"]), "o": [q["o"][q["a"]]] + [o for k, o in enumerate(q["o"]) if k != q["a"]],
                                          **({"t": words(q["w"])} if q["w"] and (q["w"] in OTHER or not UA.search(q["w"])) else {}), **i})
for lv in LV:
    for line in chosen["english"][lv]:
        start, _, more = line.partition(" + ")
        i, q = find(lv, "gap", start)
        if UA.search(q["q"]): stop(f"this typed question has a Ukrainian hint: {q['q']}")
        english["own"][LV.index(lv)].append({"q": q["q"], "a": q["a"] + [x.strip() for x in more.split(" / ") if x], **i})

# ---------- Chinese ----------
index = json.loads((ROOT / "chinese/data/index.json").read_text(encoding="utf-8"))
body = {}
for lv in LV: body.update(json.loads((ROOT / f"chinese/data/{lv}.json").read_text(encoding="utf-8")))
plain = lambda t: re.sub(r"\{([^|}]*)\|[^}]*\}", r"\1", t)


def topic(i, text):
    """the lesson, named by the grammar rule that is in this text, or else by its own title"""
    for r in body[i]["r"]:
        marks = re.findall(r"[\u4e00-\u9fff]+", plain(r["t"][1]))
        if marks and all(m in text for m in marks): return {"l": i, "n": [plain(x) for x in r["t"]]}
    name = next(l for l in index if l["id"] == i)
    return {"l": i, "n": [f"{name['zh']} ({name['uk']})", f"{name['zh']} ({name['en']})"]}


chinese = {"pick": [[] for _ in LV], "own": [[] for _ in LV], "hear": [[] for _ in LV]}
for line in (ROOT / "chinese/lessons/placement.txt").read_text(encoding="utf-8").splitlines():
    if line.startswith("#") or not line.strip(): continue
    i, a = line.strip().split("|"); hits = [f for f in body[i]["f"] if f["a"] == a]
    if len(hits) != 1: stop(f"{len(hits)} questions in {i} with the answer {a}")
    x = hits[0]; q = x["q"][0] if x["q"][0] == x["q"][1] else x["q"]
    chinese["pick"][LV.index(i[:2])].append({"q": q, "o": [a] + x["w"], **({} if x["q"][0].startswith("«") else {"t": x["t"]}), **topic(i, a)})
for lv in LV:
    for line in chosen["chinese"][lv]:
        want, *ways = [x.strip() for x in line.split(" / ")]
        hits = [(i, o) for i in body if i[:2] == lv for o in body[i]["o"] if "".join(o[0]).rstrip("。！？") == want]
        if len(hits) != 1: stop(f"{len(hits)} word-order lines in {lv} for: {want}")
        i, o = hits[0]; tiles = []
        for w in o[0]:  # a comma stays with the word before it; the closing mark is shown after the row
            if w == "，": tiles[-1] += w
            elif w not in "。！？": tiles.append(w)
        for w in ways:
            if sorted(w.replace("，", "")) != sorted("".join(tiles).replace("，", "")): stop(f"other characters in: {w}")
        chinese["own"][LV.index(lv)].append({"q": o[1:3], "w": tiles, "e": o[0][-1], **({"b": ways} if ways else {}), **topic(i, want)})

# ---------- listening ----------
curl = lambda x: re.sub(r"(?<=\w)'(?=\w)", "’", x)
for lang, bank in (("english", english), ("chinese", chinese)):
    for lv, line in lines(f"level/source/listening-{lang}.txt"):
        i, _, text, q, *o = [x.strip() for x in line.split("|")]
        if len(o) != 4 or len(set(o)) != 4: stop(f"{lang} {i}: four different answers needed")
        if not (ROOT / f"level/audio/{lang}/{i}.mp3").exists(): stop(f"no recording for {lang} {i}: run tools/level_voices.py")
        def split(x):
            v = [curl(y.strip()) for y in x.split(" ~ ")]
            return v[0] if len(v) == 1 else [v[1], v[0], *v[2:]]
        bank["hear"][LV.index(lv)].append({"id": i, "s": curl(text), "q": split(q), "o": [split(x) for x in o]})
    for n, lv in enumerate(LV):
        if len(bank["pick"][n]) < 5 or len(bank["own"][n]) < 4 or len(bank["hear"][n]) < 5: stop(f"{lang} {lv}: at least 5 choice, 4 own-answer and 5 listening questions needed")
        if any(len(set(x["o"])) != 3 for x in bank["pick"][n]): stop(f"{lang} {lv}: every choice question needs 3 different answers")

dump = lambda x: json.dumps(x, ensure_ascii=False)
parts = []
for name, bank in (("english", english), ("chinese", chinese)):
    kinds = ",\n".join(f'"{k}": [\n' + ",\n".join("[\n" + ",\n".join(map(dump, lv)) + "\n]" for lv in v) + "\n]" for k, v in bank.items())
    parts.append(f'"{name}": {{\n{kinds}\n}}')
(ROOT / "level/questions.json").write_text("{\n" + ",\n".join(parts) + "\n}\n", encoding="utf-8")
for name, bank in (("english", english), ("chinese", chinese)):
    print(name, *(f"{k} {sum(map(len, v))}" for k, v in bank.items()))
