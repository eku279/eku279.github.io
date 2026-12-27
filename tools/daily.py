"""Write daily.json: what the home page shows behind the open door.

The reading is the newest day of today/index.html. The games are the cards of games/index.html, without the word games of
the language courses (class "en" and "zh") and the games with no lesson ("cart" and "silly"), and without those in WORDY. The questions are the talks of
pytannia/index.html that exist in both Ukrainian and English. The page itself picks one game and one question by the date in Kyiv.

GitHub runs this after a change in one of those pages (.github/workflows/readings.yml) and every Monday.
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
read = lambda name: (ROOT / name).read_text(encoding="utf-8")
# The pictures of these games are full of Ukrainian words, which an English reader could not use. With new pictures they can come out of here.
WORDY = {"road", "timeline", "promise", "catechism"}
STRING = r"'((?:[^'\\]|\\.)*)'"


def plain(text):
    """The words alone, without tags and codes such as &nbsp;."""
    return html.unescape(re.sub(r"<[^>]+>", "", text)).replace("\\'", "’").strip()


def both(text):
    """Ukrainian and English from <span lang="uk">…</span><span lang="en">…</span>."""
    found = {lang: plain(words) for lang, words in re.findall(r'<span lang="(uk|en)">(.*?)</span>', text, re.S)}
    return [found["uk"], found["en"]] if len(found) == 2 else None


def reading():
    page = read("today/index.html")
    days = [(int(m[1]), m.start()) for m in re.finditer(r"\{n:(\d+),art:", page)]
    number, start = max(days)
    out = {"n": number}
    for name, key in (("ua", "uk"), ("en", "en")):
        part = page[page.index(f"\n{name}:{{ref:", start):]
        ref, first, title = re.match(rf"\n\w+:\{{ref:{STRING},(?:from:(\d+),)?title:{STRING}", part).groups()
        verse = re.search(rf"verses:\[{STRING}", part)[1]
        chapter = re.match(r".*?\d+(?=:)", ref)[0]
        out[key] = {"ref": plain(ref), "title": plain(title), "verse": plain(verse), "at": f"{chapter}:{first or 1}"}
    return out


def games():
    out = []
    for kind, link, picture, body in re.findall(r'<a class="game([^"]*)" href="([^"]+)"><img src="([^"]+)"(.*?)</a>', read("games/index.html"), re.S):
        if not {"en", "zh", "cart", "silly"} & set(kind.split()) and Path(picture).stem not in WORDY:
            out.append({"href": link, "img": f"/games/{picture}", "name": both(re.search(r"<h3>(.*?)</h3>", body, re.S)[1]), "text": both(re.search(r"<p>(.*?)</p>", body, re.S)[1])})
    return out


def questions():
    out = []
    for name, body in re.findall(r'<article id="([\w-]+)" class="talk"[^>]*>(.*?)</article>', read("pytannia/index.html"), re.S):
        words = both(re.search(r"<h2[^>]*>(.*?)</h2>", body, re.S)[1])
        if words:
            # Somebody's words stand in quotation marks, so that an objection never looks like our own claim.
            words = [words[0] if words[0].endswith("?") else f"«{words[0]}»", words[1] if words[1].endswith("?") else f"“{words[1]}”"]
            out.append({"href": f"/pytannia/#{name}", "text": words})
    return out


data = {"today": reading(), "games": games(), "asks": questions()}
# If one of the pages has been rebuilt, stop here: the home page then keeps yesterday's list instead of an empty one.
assert len(data["games"]) >= 8 and len(data["asks"]) >= 10, "Too few games or questions found: has a page changed its shape?"
assert all(g["name"] and g["text"] and (ROOT / g["img"].lstrip("/")).is_file() for g in data["games"]), "A game has no name, text or picture"
(ROOT / "daily.json").write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(f"daily.json: day {data['today']['n']} ({data['today']['en']['ref']}), {len(data['games'])} games, {len(data['asks'])} questions")
