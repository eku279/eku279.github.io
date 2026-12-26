"""Write level/questions.json, the questions of the level check, from the placement tests of the two courses.

    python3 tools/level.py

The questions live in the courses: english/course/placement.txt and chinese/lessons/placement.txt choose them.
Run this after either test changes, or leave it to the Monday check.
An English question written in Ukrainian needs an English version in EN below; the script stops if one is missing.
"""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EN = {
    "Книжки поруч: ___ are my books.": "The books are right here: ___ are my books.",
    "Ти йдеш спати. Що ти скажеш?": "You are going to bed. What do you say?",
    "Хочеш звернутися до незнайомої людини:": "You want to speak to a stranger. You say:",
    "Синонім start для офіційної церемонії:": "A formal synonym of “start”, for an official ceremony:",
    "Good night кажуть, коли прощаються на ніч.": "We say “Good night” when we part for the night.",
}
UA = re.compile("[а-яіїєґ]", re.I)


def both(t):
    if not UA.search(t):
        return [t, t]
    if t not in EN:
        raise SystemExit(f"tools/level.py: add an English version to EN for: {t}")
    return [t, EN[t]]


html = (ROOT / "english/placement.html").read_text(encoding="utf-8")
bank = json.loads(re.search(r'<script type="application/json" id="data">(.*?)</script>', html, re.S)[1])
# each question: q [Ukrainian, English], o the answers with the right one first, t a note or translation shown in the review
english = [[{"q": both(x["q"]), "o": [x["o"][x["a"]]] + [o for k, o in enumerate(x["o"]) if k != x["a"]],
             **({"t": both(x["w"])} if x["w"] else {})} for x in bank["q"][lv[0]]] for lv in bank["levels"]]
zh = json.loads((ROOT / "chinese/data/placement.json").read_text(encoding="utf-8"))
chinese = [[{"q": x["q"], "o": [x["a"]] + x["w"], **({} if x["q"][0].startswith("«") else {"t": x["t"]})} for x in lv] for lv in zh.values()]
for name, levels in (("english", english), ("chinese", chinese)):
    assert len(levels) == 7 and all(len(lv) >= 5 for lv in levels), f"{name}: every level needs at least 5 questions"
    assert all(len(set(x["o"])) == 3 for lv in levels for x in lv), f"{name}: every question needs 3 different answers"
rows = lambda ls: "[\n" + ",\n".join("[\n" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in lv) + "\n]" for lv in ls) + "\n]"
(ROOT / "level/questions.json").write_text('{"english": ' + rows(english) + ',\n"chinese": ' + rows(chinese) + "}\n", encoding="utf-8")
print(sum(map(len, english)), "English and", sum(map(len, chinese)), "Chinese questions in level/questions.json")
